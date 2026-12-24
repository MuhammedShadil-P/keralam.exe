import { randomBytes, randomUUID } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { createServer, type Server as HttpServer } from 'node:http';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { WebSocket, WebSocketServer } from 'ws';
import {
  AI_BASELINE_Y,
  BOARD_SIZE,
  createInitialCarromPieces,
  PLAYER_BASELINE_Y,
  stepCarromPhysics,
  type CarromPiece,
} from '../src/systems/carromPhysics.ts';
import { getGroundHeight } from '../src/systems/terrain.ts';
import {
  CARROM_REWARD_FAME,
  CARROM_REWARD_MONEY,
  CARROM_REWARD_RESPECT,
  COOP_DELIVERY_POS,
  COOP_PARCEL_SPAWN,
  COOP_REWARD_FAME,
  COOP_REWARD_MONEY,
  COOP_REWARD_RESPECT,
  MAX_ROOM_PLAYERS,
  MULTIPLAYER_DEFAULT_PORT,
  type ClientMessage,
  type CoopParcelState,
  type EmoteId,
  type PlayerSnapshot,
  type RemoteAnimState,
  type RoomStateSnapshot,
  type ServerMessage,
  type SharedCarromState,
} from '../src/shared/multiplayerProtocol.ts';
import type { EquippedCosmetics } from '../src/types/game.ts';

const ROOM_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const VILLAGE_BOUND = 53.2;
const COOP_GRAB_RADIUS = 4.2;
const COOP_DELIVER_RADIUS = 4.8;
const COOP_MAX_SEPARATION = 3.85;
const HEARTBEAT_TIMEOUT_MS = 35_000;

interface ConnectedClient {
  readonly id: string;
  readonly ws: WebSocket;
  roomCode: string | null;
  lastSeenAt: number;
  state: PlayerSnapshot;
}

interface InternalCarromState {
  matchId: number;
  status: SharedCarromState['status'];
  seatPlayerIds: [string | null, string | null];
  turnIndex: 0 | 1;
  strikerX: number;
  aimAngle: number;
  power: number;
  isMoving: boolean;
  scores: [number, number];
  pieces: CarromPiece[];
  pocketedThisShot: { white: number; black: number; queen: boolean; striker: boolean };
  statusText: string;
  rewardGranted: boolean;
}

interface InternalRoom {
  readonly roomCode: string;
  hostId: string;
  readonly players: Map<string, ConnectedClient>;
  coopParcel: CoopParcelState;
  carrom: InternalCarromState;
  cleanupTimer: ReturnType<typeof setTimeout> | null;
}

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function finite(v: unknown, fallback: number): number {
  return typeof v === 'number' && Number.isFinite(v) ? v : fallback;
}

function sanitizeName(raw: unknown): string {
  if (typeof raw !== 'string') return 'Kavala Local';
  const cleaned = raw.replace(/[^\w\s-]/g, '').trim().slice(0, 18);
  return cleaned.length > 0 ? cleaned : 'Kavala Local';
}

function sanitizeCosmetics(raw: unknown): EquippedCosmetics {
  const rec = typeof raw === 'object' && raw !== null ? (raw as Record<string, unknown>) : {};
  const str = (key: string, fallback: string) =>
    typeof rec[key] === 'string' && rec[key].startsWith('#') && rec[key].length <= 9
      ? rec[key]
      : fallback;
  return {
    munduColor: str('munduColor', '#f5f2e6'),
    kasavuColor: str('kasavuColor', '#d6a43e'),
    shirtColor: str('shirtColor', '#d97b3e'),
    thorthuColor: str('thorthuColor', '#e8e4d4'),
    hasShades: Boolean(rec.hasShades),
  };
}

function createInitialCoopParcel(runId = 1): CoopParcelState {
  return {
    runId,
    status: 'at_spawn',
    x: COOP_PARCEL_SPAWN[0],
    y: getGroundHeight(COOP_PARCEL_SPAWN[0], COOP_PARCEL_SPAWN[2]),
    z: COOP_PARCEL_SPAWN[2],
    tilt: 0,
    yaw: 0,
    carrierIds: [],
    dropReason: null,
    rewardClaimedPlayerIds: [],
  };
}

function createInitialCarrom(matchId = 1): InternalCarromState {
  return {
    matchId,
    status: 'waiting',
    seatPlayerIds: [null, null],
    turnIndex: 0,
    strikerX: BOARD_SIZE / 2,
    aimAngle: -Math.PI / 2,
    power: 65,
    isMoving: false,
    scores: [0, 0],
    pieces: createInitialCarromPieces(),
    pocketedThisShot: { white: 0, black: 0, queen: false, striker: false },
    statusText: 'Waiting for 2 players to sit at the Vayanashala Carrom board...',
    rewardGranted: false,
  };
}

function generateRoomCode(existing: Map<string, InternalRoom>): string {
  for (let attempt = 0; attempt < 25; attempt++) {
    const bytes = randomBytes(5);
    let code = '';
    for (let i = 0; i < 5; i++) {
      code += ROOM_ALPHABET[bytes[i]! % ROOM_ALPHABET.length]!;
    }
    if (!existing.has(code)) return code;
  }
  return `K${String(Math.floor(1000 + Math.random() * 9000))}`;
}

export interface RunningMultiplayerServer {
  readonly port: number;
  readonly httpServer: HttpServer;
  readonly wss: WebSocketServer;
  readonly getRoomCount: () => number;
  readonly close: () => Promise<void>;
}

export function startMultiplayerServer(
  port: number = MULTIPLAYER_DEFAULT_PORT,
): Promise<RunningMultiplayerServer> {
  const rooms = new Map<string, InternalRoom>();
  const clients = new Map<string, ConnectedClient>();

  const send = (ws: WebSocket, msg: ServerMessage): void => {
    if (ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify(msg));
    }
  };

  const buildSnapshot = (room: InternalRoom): RoomStateSnapshot => {
    const now = Date.now();
    const players: PlayerSnapshot[] = [];
    for (const c of room.players.values()) {
      const activeEmote = c.state.emoteUntil > now ? c.state.emote : null;
      players.push({
        ...c.state,
        emote: activeEmote,
      });
    }
    return {
      roomCode: room.roomCode,
      hostId: room.hostId,
      serverTime: now,
      players,
      coopParcel: room.coopParcel,
      carrom: {
        matchId: room.carrom.matchId,
        status: room.carrom.status,
        seatPlayerIds: [...room.carrom.seatPlayerIds],
        turnIndex: room.carrom.turnIndex,
        strikerX: room.carrom.strikerX,
        aimAngle: room.carrom.aimAngle,
        power: room.carrom.power,
        isMoving: room.carrom.isMoving,
        scores: [...room.carrom.scores],
        pieces: room.carrom.pieces.map((p) => ({ ...p })),
        statusText: room.carrom.statusText,
        rewardGranted: room.carrom.rewardGranted,
      },
    };
  };

  const broadcastRoom = (room: InternalRoom): void => {
    const snap = buildSnapshot(room);
    for (const member of room.players.values()) {
      send(member.ws, { type: 'room_state', room: snap });
    }
  };

  const releasePlayerFromRoomActivities = (room: InternalRoom, playerId: string, playerName: string) => {
    // 1. Release cooperative parcel cleanly if disconnecting/leaving while holding it
    if (room.coopParcel.carrierIds.includes(playerId)) {
      if (room.coopParcel.status === 'carrying') {
        room.coopParcel = {
          ...room.coopParcel,
          status: 'dropped',
          carrierIds: [],
          tilt: 0.24,
          dropReason: `${playerName} left while carrying — parcel dropped cleanly for pickup!`,
        };
      } else if (room.coopParcel.status === 'waiting_second') {
        room.coopParcel = {
          ...room.coopParcel,
          status: 'at_spawn',
          carrierIds: [],
          tilt: 0,
          dropReason: null,
        };
      }
    }

    // 2. Vacate shared carrom seat cleanly
    const seatIdx = room.carrom.seatPlayerIds.indexOf(playerId);
    if (seatIdx !== -1) {
      room.carrom.seatPlayerIds[seatIdx] = null;
      room.carrom.isMoving = false;
      room.carrom.status = 'waiting';
      room.carrom.statusText = `${playerName} left the table. Waiting for seat ${seatIdx + 1}...`;
    }
  };

  const removeClientFromRoom = (client: ConnectedClient, reason: string): void => {
    const code = client.roomCode;
    if (!code) return;
    client.roomCode = null;
    const room = rooms.get(code);
    if (!room) return;

    releasePlayerFromRoomActivities(room, client.id, client.state.name);
    room.players.delete(client.id);
    send(client.ws, { type: 'room_left', reason });

    if (room.players.size === 0) {
      if (room.cleanupTimer) clearTimeout(room.cleanupTimer);
      room.cleanupTimer = setTimeout(() => {
        const latest = rooms.get(code);
        if (latest && latest.players.size === 0) {
          rooms.delete(code);
        }
      }, 4000);
      return;
    }

    if (room.hostId === client.id) {
      const nextHost = room.players.keys().next().value;
      if (nextHost) room.hostId = nextHost;
    }

    broadcastRoom(room);
  };

  const grantCoopDeliveryRewards = (room: InternalRoom): void => {
    if (room.coopParcel.status === 'completed') return;
    const carriers = [...room.coopParcel.carrierIds];
    const claimed = new Set(room.coopParcel.rewardClaimedPlayerIds);
    const newlyRewarded: ConnectedClient[] = [];

    for (const cid of carriers) {
      if (claimed.has(cid)) continue;
      const member = room.players.get(cid);
      if (member) {
        claimed.add(cid);
        newlyRewarded.push(member);
      }
    }

    room.coopParcel = {
      ...room.coopParcel,
      status: 'completed',
      x: COOP_DELIVERY_POS[0],
      y: getGroundHeight(COOP_DELIVERY_POS[0], COOP_DELIVERY_POS[2]),
      z: COOP_DELIVERY_POS[2],
      tilt: 0,
      carrierIds: [],
      dropReason: null,
      rewardClaimedPlayerIds: [...claimed],
    };

    const rewardId = `coop_${room.roomCode}_run_${room.coopParcel.runId}`;
    for (const member of newlyRewarded) {
      send(member.ws, {
        type: 'server_reward',
        rewardId: `${rewardId}_${member.id}`,
        source: 'coop_parcel',
        money: COOP_REWARD_MONEY,
        respect: COOP_REWARD_RESPECT,
        fame: COOP_REWARD_FAME,
        message: `Co-op Crate Delivered Together! +₹${COOP_REWARD_MONEY}, +${COOP_REWARD_RESPECT} Respect, +${COOP_REWARD_FAME} Fame`,
      });
    }
    broadcastRoom(room);
  };

  const cloudSavePath = join(dirname(fileURLToPath(import.meta.url)), '.cloud_saves.json');
  const cloudSaves = new Map<string, string>();
  try {
    if (existsSync(cloudSavePath)) {
      const parsed = JSON.parse(readFileSync(cloudSavePath, 'utf8')) as Record<string, unknown>;
      for (const [k, v] of Object.entries(parsed)) {
        if (typeof v === 'string') cloudSaves.set(k, v);
      }
    }
  } catch {
    // Start with empty cloud store if unreadable
  }

  const persistCloudSaves = () => {
    try {
      const obj: Record<string, string> = {};
      for (const [k, v] of cloudSaves.entries()) obj[k] = v;
      writeFileSync(cloudSavePath, JSON.stringify(obj), 'utf8');
    } catch {
      // Ignore write failures gracefully
    }
  };

  const httpServer = createServer((req, res) => {
    const corsHeaders = {
      'Content-Type': 'application/json',
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, PUT, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    };

    if (req.method === 'OPTIONS') {
      res.writeHead(204, corsHeaders);
      res.end();
      return;
    }

    if (req.url === '/health') {
      res.writeHead(200, corsHeaders);
      res.end(
        JSON.stringify({
          ok: true,
          rooms: rooms.size,
          players: clients.size,
          cloudSlots: cloudSaves.size,
        }),
      );
      return;
    }

    if (req.url?.startsWith('/api/cloud-save')) {
      const urlObj = new URL(req.url, 'http://localhost');
      const slotRaw = urlObj.searchParams.get('slot') ?? 'default';
      const slotId = slotRaw.replace(/[^\w-]/g, '').slice(0, 32) || 'default';

      if (req.method === 'GET') {
        const stored = cloudSaves.get(slotId);
        if (!stored) {
          res.writeHead(404, corsHeaders);
          res.end(JSON.stringify({ ok: false, error: 'No cloud save stored for this slot.' }));
          return;
        }
        res.writeHead(200, corsHeaders);
        res.end(JSON.stringify({ ok: true, slotId, payload: JSON.parse(stored) }));
        return;
      }

      if (req.method === 'PUT') {
        const chunks: Buffer[] = [];
        let totalBytes = 0;
        let aborted = false;
        req.on('data', (chunk: Buffer) => {
          totalBytes += chunk.length;
          if (totalBytes > 1_048_576) {
            aborted = true;
            res.writeHead(413, corsHeaders);
            res.end(JSON.stringify({ ok: false, error: 'Save payload too large.' }));
            req.destroy();
            return;
          }
          chunks.push(chunk);
        });
        req.on('end', () => {
          if (aborted) return;
          try {
            const rawBody = Buffer.concat(chunks).toString('utf8');
            const parsed = JSON.parse(rawBody) as { version?: unknown };
            if (typeof parsed !== 'object' || parsed === null || (parsed.version !== 1 && parsed.version !== 2)) {
              res.writeHead(400, corsHeaders);
              res.end(JSON.stringify({ ok: false, error: 'Invalid save payload.' }));
              return;
            }
            cloudSaves.set(slotId, JSON.stringify(parsed));
            persistCloudSaves();
            res.writeHead(200, corsHeaders);
            res.end(JSON.stringify({ ok: true, slotId, savedAt: new Date().toISOString() }));
          } catch {
            res.writeHead(400, corsHeaders);
            res.end(JSON.stringify({ ok: false, error: 'Malformed JSON body.' }));
          }
        });
        return;
      }
    }

    res.writeHead(200, { 'Content-Type': 'text/plain' });
    res.end('KERALAM.EXE Multiplayer & Cloud Save Server Running');
  });

  const wss = new WebSocketServer({ server: httpServer });

  wss.on('connection', (ws) => {
    const playerId = `p_${randomUUID().slice(0, 8)}`;
    const client: ConnectedClient = {
      id: playerId,
      ws,
      roomCode: null,
      lastSeenAt: Date.now(),
      state: {
        id: playerId,
        name: 'Kavala Local',
        x: 0,
        y: 0,
        z: 12,
        yaw: Math.PI,
        vx: 0,
        vz: 0,
        anim: 'idle',
        isSprinting: false,
        cosmetics: sanitizeCosmetics(null),
        emote: null,
        emoteUntil: 0,
      },
    };
    clients.set(playerId, client);
    send(ws, { type: 'welcome', playerId, protocolVersion: 1 });

    ws.on('message', (rawBuf) => {
      client.lastSeenAt = Date.now();
      let msg: ClientMessage;
      try {
        msg = JSON.parse(rawBuf.toString()) as ClientMessage;
      } catch {
        send(ws, { type: 'error', code: 'BAD_JSON', message: 'Invalid JSON packet.' });
        return;
      }

      if (!msg || typeof msg.type !== 'string') return;

      if (msg.type === 'ping') {
        send(ws, { type: 'pong', ts: finite(msg.ts, Date.now()) });
        return;
      }

      if (msg.type === 'create_room') {
        removeClientFromRoom(client, 'Switched rooms');
        client.state = {
          ...client.state,
          name: sanitizeName(msg.playerName),
          cosmetics: sanitizeCosmetics(msg.cosmetics),
        };
        const code = generateRoomCode(rooms);
        const room: InternalRoom = {
          roomCode: code,
          hostId: client.id,
          players: new Map([[client.id, client]]),
          coopParcel: createInitialCoopParcel(1),
          carrom: createInitialCarrom(1),
          cleanupTimer: null,
        };
        rooms.set(code, room);
        client.roomCode = code;
        send(ws, { type: 'room_joined', playerId: client.id, room: buildSnapshot(room) });
        return;
      }

      if (msg.type === 'join_room') {
        const cleanCode = String(msg.roomCode ?? '')
          .toUpperCase()
          .replace(/[^A-Z0-9]/g, '')
          .slice(0, 6);
        const targetRoom = rooms.get(cleanCode);
        if (!targetRoom) {
          send(ws, {
            type: 'error',
            code: 'ROOM_NOT_FOUND',
            message: `Room "${cleanCode}" not found.`,
          });
          return;
        }
        if (targetRoom.players.size >= MAX_ROOM_PLAYERS && !targetRoom.players.has(client.id)) {
          send(ws, {
            type: 'error',
            code: 'ROOM_FULL',
            message: `Room "${cleanCode}" already has ${MAX_ROOM_PLAYERS}/${MAX_ROOM_PLAYERS} players.`,
          });
          return;
        }
        if (targetRoom.cleanupTimer) {
          clearTimeout(targetRoom.cleanupTimer);
          targetRoom.cleanupTimer = null;
        }
        removeClientFromRoom(client, 'Joined new room');
        client.state = {
          ...client.state,
          name: sanitizeName(msg.playerName),
          cosmetics: sanitizeCosmetics(msg.cosmetics),
        };
        targetRoom.players.set(client.id, client);
        client.roomCode = targetRoom.roomCode;
        send(ws, {
          type: 'room_joined',
          playerId: client.id,
          room: buildSnapshot(targetRoom),
        });
        broadcastRoom(targetRoom);
        return;
      }

      if (msg.type === 'leave_room') {
        removeClientFromRoom(client, 'Left multiplayer room.');
        return;
      }

      const room = client.roomCode ? rooms.get(client.roomCode) : undefined;
      if (!room) return;

      if (msg.type === 'player_state') {
        const validAnims = new Set<RemoteAnimState>([
          'idle',
          'walk',
          'sprint',
          'jump',
          'sit',
          'slip',
          'interact',
          'carry',
        ]);
        const nextAnim = validAnims.has(msg.anim) ? msg.anim : 'idle';
        client.state = {
          ...client.state,
          x: clamp(finite(msg.x, client.state.x), -VILLAGE_BOUND, VILLAGE_BOUND),
          y: clamp(finite(msg.y, client.state.y), -1, 6),
          z: clamp(finite(msg.z, client.state.z), -VILLAGE_BOUND, VILLAGE_BOUND),
          yaw: finite(msg.yaw, client.state.yaw),
          vx: clamp(finite(msg.vx, 0), -14, 14),
          vz: clamp(finite(msg.vz, 0), -14, 14),
          anim: nextAnim,
          isSprinting: Boolean(msg.isSprinting),
          cosmetics: sanitizeCosmetics(msg.cosmetics),
        };
        return;
      }

      if (msg.type === 'emote') {
        const validEmotes = new Set<EmoteId>(['wave', 'namaskaram', 'tea_cheers', 'goal_celebrate']);
        if (!validEmotes.has(msg.emote)) return;
        client.state = {
          ...client.state,
          emote: msg.emote,
          emoteUntil: Date.now() + 3200,
        };
        broadcastRoom(room);
        return;
      }

      if (msg.type === 'coop_reset') {
        if (room.coopParcel.status === 'completed' || room.coopParcel.status === 'dropped') {
          room.coopParcel = createInitialCoopParcel(room.coopParcel.runId + 1);
          broadcastRoom(room);
        }
        return;
      }

      if (msg.type === 'coop_drop') {
        if (room.coopParcel.carrierIds.includes(client.id)) {
          room.coopParcel = {
            ...room.coopParcel,
            status: 'dropped',
            carrierIds: [],
            tilt: 0.25,
            dropReason: `${client.state.name} set the heavy parcel down! Both can pick it up again.`,
          };
          broadcastRoom(room);
        }
        return;
      }

      if (msg.type === 'coop_interact') {
        const p = client.state;
        const parcel = room.coopParcel;

        if (parcel.status === 'completed') return;

        // If already carrying together, validate delivery proximity at Menon House door!
        if (parcel.status === 'carrying' && parcel.carrierIds.length === 2) {
          if (!parcel.carrierIds.includes(client.id)) return;
          const a = room.players.get(parcel.carrierIds[0]!);
          const b = room.players.get(parcel.carrierIds[1]!);
          if (!a || !b) return;
          const da = Math.hypot(a.state.x - COOP_DELIVERY_POS[0], a.state.z - COOP_DELIVERY_POS[2]);
          const db = Math.hypot(b.state.x - COOP_DELIVERY_POS[0], b.state.z - COOP_DELIVERY_POS[2]);
          if (da <= COOP_DELIVER_RADIUS && db <= COOP_DELIVER_RADIUS) {
            grantCoopDeliveryRewards(room);
          } else {
            send(ws, {
              type: 'error',
              code: 'COOP_TOO_FAR_DELIVERY',
              message: 'Both carriers must stand near Menon House door together to deliver!',
            });
          }
          return;
        }

        const distToParcel = Math.hypot(p.x - parcel.x, p.z - parcel.z);
        if (distToParcel > COOP_GRAB_RADIUS) {
          send(ws, {
            type: 'error',
            code: 'COOP_TOO_FAR',
            message: 'Walk closer to the Co-op Cargo Parcel to lift it.',
          });
          return;
        }

        if (parcel.status === 'at_spawn' || parcel.status === 'dropped') {
          room.coopParcel = {
            ...parcel,
            status: 'waiting_second',
            carrierIds: [client.id],
            tilt: 0,
            dropReason: null,
          };
          broadcastRoom(room);
          return;
        }

        if (parcel.status === 'waiting_second') {
          if (parcel.carrierIds.includes(client.id)) {
            // Toggling off grab before second player arrives
            const isAtSpawn =
              Math.hypot(parcel.x - COOP_PARCEL_SPAWN[0], parcel.z - COOP_PARCEL_SPAWN[2]) < 0.8;
            room.coopParcel = {
              ...parcel,
              status: isAtSpawn ? 'at_spawn' : 'dropped',
              carrierIds: [],
            };
            broadcastRoom(room);
            return;
          }
          const first = room.players.get(parcel.carrierIds[0]!);
          if (!first) {
            room.coopParcel = {
              ...parcel,
              status: 'waiting_second',
              carrierIds: [client.id],
            };
            broadcastRoom(room);
            return;
          }
          room.coopParcel = {
            ...parcel,
            status: 'carrying',
            carrierIds: [first.id, client.id],
            dropReason: null,
          };
          broadcastRoom(room);
        }
        return;
      }

      if (msg.type === 'carrom_join_seat') {
        const carrom = room.carrom;
        if (carrom.seatPlayerIds.includes(client.id)) return;
        const openSeat = carrom.seatPlayerIds[0] === null ? 0 : carrom.seatPlayerIds[1] === null ? 1 : -1;
        if (openSeat === -1) {
          send(ws, {
            type: 'error',
            code: 'CARROM_FULL',
            message: 'Both Vayanashala Carrom seats are occupied!',
          });
          return;
        }
        carrom.seatPlayerIds[openSeat] = client.id;
        if (carrom.seatPlayerIds[0] && carrom.seatPlayerIds[1]) {
          carrom.pieces = createInitialCarromPieces();
          carrom.scores = [0, 0];
          carrom.turnIndex = 0;
          carrom.isMoving = false;
          carrom.rewardGranted = false;
          carrom.status = 'playing';
          carrom.strikerX = BOARD_SIZE / 2;
          carrom.aimAngle = -Math.PI / 2;
          const p0 = room.players.get(carrom.seatPlayerIds[0])?.state.name ?? 'Player 1';
          carrom.statusText = `Match started! ${p0}'s turn (White coins).`;
        } else {
          carrom.status = 'waiting';
          carrom.statusText = `${client.state.name} took Seat ${openSeat + 1}. Waiting for 2nd player...`;
        }
        broadcastRoom(room);
        return;
      }

      if (msg.type === 'carrom_leave_seat') {
        const seatIdx = room.carrom.seatPlayerIds.indexOf(client.id);
        if (seatIdx !== -1) {
          room.carrom.seatPlayerIds[seatIdx] = null;
          room.carrom.isMoving = false;
          room.carrom.status = 'waiting';
          room.carrom.statusText = `${client.state.name} left the Carrom table.`;
          broadcastRoom(room);
        }
        return;
      }

      if (msg.type === 'carrom_update_aim') {
        const carrom = room.carrom;
        if (carrom.status !== 'playing' || carrom.isMoving) return;
        if (carrom.seatPlayerIds[carrom.turnIndex] !== client.id) return;
        carrom.strikerX = clamp(finite(msg.strikerX, BOARD_SIZE / 2), 96, BOARD_SIZE - 96);
        carrom.aimAngle = finite(msg.aimAngle, carrom.turnIndex === 0 ? -Math.PI / 2 : Math.PI / 2);
        carrom.power = clamp(finite(msg.power, 65), 20, 100);
        const striker = carrom.pieces.find((p) => p.kind === 'striker');
        if (striker) {
          striker.pocketed = false;
          striker.x = carrom.strikerX;
          striker.y = carrom.turnIndex === 0 ? PLAYER_BASELINE_Y : AI_BASELINE_Y;
        }
        broadcastRoom(room);
        return;
      }

      if (msg.type === 'carrom_shoot') {
        const carrom = room.carrom;
        if (carrom.status !== 'playing' || carrom.isMoving) return;
        if (carrom.seatPlayerIds[carrom.turnIndex] !== client.id) return;

        const sx = clamp(finite(msg.strikerX, BOARD_SIZE / 2), 96, BOARD_SIZE - 96);
        const angle = finite(msg.aimAngle, carrom.turnIndex === 0 ? -Math.PI / 2 : Math.PI / 2);
        const pwr = clamp(finite(msg.power, 65), 20, 100);
        const striker = carrom.pieces.find((p) => p.kind === 'striker');
        if (!striker) return;

        const speed = 260 + (pwr / 100) * 620;
        striker.pocketed = false;
        striker.x = sx;
        striker.y = carrom.turnIndex === 0 ? PLAYER_BASELINE_Y : AI_BASELINE_Y;
        striker.vx = Math.cos(angle) * speed;
        striker.vy = Math.sin(angle) * speed;
        carrom.strikerX = sx;
        carrom.aimAngle = angle;
        carrom.power = pwr;
        carrom.isMoving = true;
        carrom.pocketedThisShot = { white: 0, black: 0, queen: false, striker: false };
        broadcastRoom(room);
        return;
      }

      if (msg.type === 'carrom_reset') {
        const carrom = room.carrom;
        if (!carrom.seatPlayerIds.includes(client.id)) return;
        const seats = [...carrom.seatPlayerIds] as [string | null, string | null];
        const nextMatchId = carrom.matchId + 1;
        room.carrom = {
          ...createInitialCarrom(nextMatchId),
          seatPlayerIds: seats,
          status: seats[0] && seats[1] ? 'playing' : 'waiting',
          statusText:
            seats[0] && seats[1]
              ? 'Rematch started! Seat 1 (White) breaks first.'
              : 'Waiting for 2 players to start rematch...',
        };
        broadcastRoom(room);
      }
    });

    ws.on('close', () => {
      clients.delete(playerId);
      removeClientFromRoom(client, 'Disconnected');
    });
  });

  // Authoritative 20 Hz simulation tick: coop parcel dynamics + delivery + shared carrom physics + broadcast
  const simTimer = setInterval(() => {
    const now = Date.now();

    for (const c of [...clients.values()]) {
      if (now - c.lastSeenAt > HEARTBEAT_TIMEOUT_MS) {
        c.ws.terminate();
      }
    }

    for (const room of rooms.values()) {
      // 1. Cooperative Large Parcel authoritative update
      const parcel = room.coopParcel;
      if (parcel.status === 'carrying' && parcel.carrierIds.length === 2) {
        const cA = room.players.get(parcel.carrierIds[0]!);
        const cB = room.players.get(parcel.carrierIds[1]!);
        if (!cA || !cB) {
          room.coopParcel = {
            ...parcel,
            status: 'dropped',
            carrierIds: [],
            tilt: 0.25,
            dropReason: 'Partner disconnected while carrying — dropped cleanly!',
          };
        } else {
          const dx = cB.state.x - cA.state.x;
          const dz = cB.state.z - cA.state.z;
          const separation = Math.hypot(dx, dz);

          if (separation > COOP_MAX_SEPARATION) {
            room.coopParcel = {
              ...parcel,
              status: 'dropped',
              carrierIds: [],
              tilt: 0.42,
              dropReason: 'Moved too far apart! Grab both sides again [E] and walk together.',
            };
          } else {
            const midX = (cA.state.x + cB.state.x) * 0.5;
            const midZ = (cA.state.z + cB.state.z) * 0.5;
            const groundY = getGroundHeight(midX, midZ);

            // Tilt reflects inconsistent movement: velocity divergence + pull stretch
            const speedA = Math.hypot(cA.state.vx, cA.state.vz);
            const speedB = Math.hypot(cB.state.vx, cB.state.vz);
            const velDiff = Math.hypot(cA.state.vx - cB.state.vx, cA.state.vz - cB.state.vz);
            const speedSkew = (speedA - speedB) * 0.04;
            const stretchFactor = Math.max(0, separation - 1.8) * 0.14;
            const targetTilt = clamp(
              speedSkew + (velDiff > 2.2 ? Math.sign(speedA - speedB || 1) * stretchFactor : 0),
              -0.46,
              0.46,
            );
            const parcelYaw = separation > 0.15 ? Math.atan2(dx, dz) : parcel.yaw;

            room.coopParcel = {
              ...parcel,
              x: Number(midX.toFixed(2)),
              y: Number(groundY.toFixed(2)),
              z: Number(midZ.toFixed(2)),
              tilt: Number((parcel.tilt + (targetTilt - parcel.tilt) * 0.35).toFixed(3)),
              yaw: Number(parcelYaw.toFixed(3)),
            };

            // Auto-complete delivery when BOTH carriers bring crate right up to Menon House door!
            const da = Math.hypot(cA.state.x - COOP_DELIVERY_POS[0], cA.state.z - COOP_DELIVERY_POS[2]);
            const db = Math.hypot(cB.state.x - COOP_DELIVERY_POS[0], cB.state.z - COOP_DELIVERY_POS[2]);
            if (da <= 3.1 && db <= 3.1) {
              grantCoopDeliveryRewards(room);
            }
          }
        }
      }

      // 2. Authoritative Shared Carrom physics step (2x substeps per 50ms tick)
      const carrom = room.carrom;
      if (carrom.status === 'playing' && carrom.isMoving) {
        let stillMoving = true;
        for (let step = 0; step < 3; step++) {
          const res = stepCarromPhysics(carrom.pieces, 1 / 60);
          for (const kind of res.pocketedThisStep) {
            if (kind === 'white') carrom.pocketedThisShot.white += 1;
            else if (kind === 'black') carrom.pocketedThisShot.black += 1;
            else if (kind === 'queen') carrom.pocketedThisShot.queen = true;
            else if (kind === 'striker') carrom.pocketedThisShot.striker = true;
          }
          stillMoving = res.anyMoving;
          if (!stillMoving) break;
        }

        if (!stillMoving) {
          carrom.isMoving = false;
          const summary = carrom.pocketedThisShot;
          const turn = carrom.turnIndex;
          carrom.scores[0] += summary.white + (summary.queen && turn === 0 ? 3 : 0);
          carrom.scores[1] += summary.black + (summary.queen && turn === 1 ? 3 : 0);

          const remWhite = carrom.pieces.filter((p) => !p.pocketed && p.kind === 'white').length;
          const remBlack = carrom.pieces.filter((p) => !p.pocketed && p.kind === 'black').length;

          if (remWhite === 0 || remBlack === 0) {
            const winnerSeat: 0 | 1 = remWhite === 0 ? 0 : 1;
            carrom.status = winnerSeat === 0 ? 'won_seat_0' : 'won_seat_1';
            const winnerId = carrom.seatPlayerIds[winnerSeat];
            const winnerName =
              (winnerId ? room.players.get(winnerId)?.state.name : undefined) ??
              `Player ${winnerSeat + 1}`;
            carrom.statusText = `${winnerName} won the Vayanashala Carrom match!`;

            if (!carrom.rewardGranted && winnerId) {
              carrom.rewardGranted = true;
              const winnerClient = room.players.get(winnerId);
              if (winnerClient) {
                send(winnerClient.ws, {
                  type: 'server_reward',
                  rewardId: `carrom_${room.roomCode}_${carrom.matchId}_${winnerId}`,
                  source: 'carrom_match',
                  money: CARROM_REWARD_MONEY,
                  respect: CARROM_REWARD_RESPECT,
                  fame: CARROM_REWARD_FAME,
                  message: `Won Shared Carrom Match! +₹${CARROM_REWARD_MONEY}, +${CARROM_REWARD_FAME} Fame`,
                });
              }
            }
          } else {
            const keepTurn =
              !summary.striker &&
              ((turn === 0 && (summary.white > 0 || summary.queen)) ||
                (turn === 1 && (summary.black > 0 || summary.queen)));
            const nextTurn: 0 | 1 = keepTurn ? turn : turn === 0 ? 1 : 0;
            carrom.turnIndex = nextTurn;
            const striker = carrom.pieces.find((p) => p.kind === 'striker');
            if (striker) {
              striker.pocketed = false;
              striker.vx = 0;
              striker.vy = 0;
              striker.x = BOARD_SIZE / 2;
              striker.y = nextTurn === 0 ? PLAYER_BASELINE_Y : AI_BASELINE_Y;
            }
            carrom.strikerX = BOARD_SIZE / 2;
            carrom.aimAngle = nextTurn === 0 ? -Math.PI / 2 : Math.PI / 2;
            const activeId = carrom.seatPlayerIds[nextTurn];
            const activeName =
              (activeId ? room.players.get(activeId)?.state.name : undefined) ??
              `Seat ${nextTurn + 1}`;
            carrom.statusText = summary.striker
              ? `Striker foul! ${activeName}'s turn.`
              : keepTurn
                ? `Nice pocket! Bonus shot for ${activeName}!`
                : `${activeName}'s turn (${nextTurn === 0 ? 'White' : 'Black'} coins).`;
          }
        }
      }

      if (room.players.size > 0) {
        broadcastRoom(room);
      }
    }
  }, 50);

  return new Promise((resolve) => {
    httpServer.listen(port, '0.0.0.0', () => {
      const addr = httpServer.address();
      const boundPort = typeof addr === 'object' && addr ? addr.port : port;
      resolve({
        port: boundPort,
        httpServer,
        wss,
        getRoomCount: () => rooms.size,
        close: async () => {
          clearInterval(simTimer);
          for (const room of rooms.values()) {
            if (room.cleanupTimer) clearTimeout(room.cleanupTimer);
          }
          for (const c of clients.values()) {
            c.ws.terminate();
          }
          await new Promise<void>((res) => wss.close(() => res()));
          httpServer.closeAllConnections?.();
          await new Promise<void>((res) => httpServer.close(() => res()));
        },
      });
    });
  });
}

const isEntryPoint =
  typeof process !== 'undefined' &&
  process.argv[1] &&
  fileURLToPath(import.meta.url) === process.argv[1];

if (isEntryPoint) {
  const port = Number(process.env.MULTIPLAYER_PORT ?? process.env.PORT ?? MULTIPLAYER_DEFAULT_PORT);
  startMultiplayerServer(port).then((srv) => {
    console.log(`[KERALAM.EXE] Authoritative WebSocket Server listening on ws://0.0.0.0:${srv.port}`);
  });
}
