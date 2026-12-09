import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import {
  EMOTE_META,
  type EmoteId,
  type RemoteAnimState,
  type RoomStateSnapshot,
} from '../shared/multiplayerProtocol';
import {
  LIVE_MULTIPLAYER_STATE,
  multiplayerClient,
  type ConnectionStatus,
} from '../multiplayer/multiplayerClient';
import { playParcelSound, playUiSound } from '../systems/audio';
import { useGameStore } from './gameStore';

interface MultiplayerContextValue {
  readonly connectionStatus: ConnectionStatus;
  readonly statusMessage: string;
  readonly localPlayerId: string | null;
  readonly room: RoomStateSnapshot | null;
  readonly playerName: string;
  readonly setPlayerName: (name: string) => void;
  readonly serverUrl: string;
  readonly setServerUrl: (url: string) => void;
  readonly isMultiplayerModalOpen: boolean;
  readonly openMultiplayerModal: () => void;
  readonly closeMultiplayerModal: () => void;
  readonly isSharedCarromOpen: boolean;
  readonly openSharedCarrom: () => void;
  readonly closeSharedCarrom: () => void;
  readonly createRoom: () => Promise<void>;
  readonly joinRoom: (roomCode: string) => Promise<void>;
  readonly leaveRoom: () => void;
  readonly disconnectServer: () => void;
  readonly sendEmote: (emote: EmoteId) => void;
  readonly interactCoopParcel: () => void;
  readonly dropCoopParcel: () => void;
  readonly resetCoopParcel: () => void;
  readonly joinCarromSeat: () => void;
  readonly leaveCarromSeat: () => void;
  readonly updateCarromAim: (strikerX: number, aimAngle: number, power: number) => void;
  readonly shootCarrom: (strikerX: number, aimAngle: number, power: number) => void;
  readonly resetSharedCarrom: () => void;
  readonly syncLocalPlayer: (payload: {
    x: number;
    y: number;
    z: number;
    yaw: number;
    vx: number;
    vz: number;
    anim: RemoteAnimState;
    isSprinting: boolean;
  }) => void;
}

const MultiplayerContext = createContext<MultiplayerContextValue | null>(null);

export function MultiplayerProvider({ children }: { readonly children: ReactNode }) {
  const { state: gameState, grantServerReward, pushNotification } = useGameStore();

  const [connectionStatus, setConnectionStatus] = useState<ConnectionStatus>('offline');
  const [statusMessage, setStatusMessage] = useState('Offline (Single-Player Ready)');
  const [localPlayerId, setLocalPlayerId] = useState<string | null>(null);
  const [room, setRoom] = useState<RoomStateSnapshot | null>(null);
  const [playerName, setPlayerName] = useState('Kavala Friend');
  const [serverUrl, setServerUrl] = useState(() => multiplayerClient.getServerUrl());
  const [isMultiplayerModalOpen, setIsMultiplayerModalOpen] = useState(false);
  const [isSharedCarromOpen, setIsSharedCarromOpen] = useState(false);

  const cosmeticsRef = useRef(gameState.equippedCosmetics);
  cosmeticsRef.current = gameState.equippedCosmetics;
  const prevDropReasonRef = useRef<string | null>(null);
  const isLeavingRoomRef = useRef(false);

  useEffect(() => {
    const unsubStatus = multiplayerClient.subscribeStatus((status, detail) => {
      setConnectionStatus(status);
      setStatusMessage(detail);
      if (status === 'offline' || status === 'error') {
        setRoom(null);
        setIsSharedCarromOpen(false);
      }
    });

    const unsubMsg = multiplayerClient.subscribe((msg) => {
      if (msg.type === 'welcome') {
        setLocalPlayerId(msg.playerId);
      } else if (msg.type === 'room_joined') {
        isLeavingRoomRef.current = false;
        setLocalPlayerId(msg.playerId);
        setRoom(msg.room);
        setStatusMessage(`Connected in Room ${msg.room.roomCode}`);
        pushNotification(
          `Joined Kavala Room ${msg.room.roomCode} (${msg.room.players.length}/4 players)!`,
          'success',
        );
      } else if (msg.type === 'room_state') {
        if (isLeavingRoomRef.current) return;
        setRoom(msg.room);
        if (
          msg.room.coopParcel.dropReason &&
          msg.room.coopParcel.dropReason !== prevDropReasonRef.current
        ) {
          prevDropReasonRef.current = msg.room.coopParcel.dropReason;
          pushNotification(msg.room.coopParcel.dropReason, 'comedy');
        } else if (!msg.room.coopParcel.dropReason) {
          prevDropReasonRef.current = null;
        }
      } else if (msg.type === 'room_left') {
        isLeavingRoomRef.current = false;
        setRoom(null);
        LIVE_MULTIPLAYER_STATE.room = null;
        setIsSharedCarromOpen(false);
        setStatusMessage(msg.reason);
      } else if (msg.type === 'server_reward') {
        grantServerReward({
          rewardId: msg.rewardId,
          source: msg.source,
          money: msg.money,
          respect: msg.respect,
          fame: msg.fame,
          message: msg.message,
        });
      } else if (msg.type === 'error') {
        setStatusMessage(msg.message);
        pushNotification(msg.message, 'comedy');
      }
    });

    return () => {
      unsubStatus();
      unsubMsg();
    };
  }, [grantServerReward, pushNotification]);

  const openMultiplayerModal = useCallback(() => {
    playUiSound('open');
    setIsMultiplayerModalOpen(true);
  }, []);

  const closeMultiplayerModal = useCallback(() => {
    playUiSound('close');
    setIsMultiplayerModalOpen(false);
  }, []);

  const openSharedCarrom = useCallback(() => {
    playUiSound('open');
    setIsSharedCarromOpen(true);
  }, []);

  const closeSharedCarrom = useCallback(() => {
    playUiSound('close');
    setIsSharedCarromOpen(false);
  }, []);

  const createRoom = useCallback(async () => {
    playUiSound('confirm');
    const ok = await multiplayerClient.ensureConnected(serverUrl);
    if (!ok) return;
    multiplayerClient.send({
      type: 'create_room',
      playerName: playerName.trim() || 'Kavala Local',
      cosmetics: cosmeticsRef.current,
    });
  }, [playerName, serverUrl]);

  const joinRoom = useCallback(
    async (roomCode: string) => {
      playUiSound('confirm');
      const clean = roomCode.trim().toUpperCase();
      if (!clean) {
        pushNotification('Enter a valid room code to join.', 'comedy');
        return;
      }
      const ok = await multiplayerClient.ensureConnected(serverUrl);
      if (!ok) return;
      multiplayerClient.send({
        type: 'join_room',
        roomCode: clean,
        playerName: playerName.trim() || 'Kavala Friend',
        cosmetics: cosmeticsRef.current,
      });
    },
    [playerName, serverUrl, pushNotification],
  );

  const leaveRoom = useCallback(() => {
    playUiSound('close');
    isLeavingRoomRef.current = true;
    multiplayerClient.send({ type: 'leave_room' });
    setRoom(null);
    LIVE_MULTIPLAYER_STATE.room = null;
    setIsSharedCarromOpen(false);
    setStatusMessage('Left multiplayer room.');
  }, []);

  const disconnectServer = useCallback(() => {
    playUiSound('close');
    multiplayerClient.disconnect();
    setRoom(null);
    setLocalPlayerId(null);
    setIsSharedCarromOpen(false);
    setStatusMessage('Disconnected from server.');
  }, []);

  const sendEmote = useCallback(
    (emote: EmoteId) => {
      if (!LIVE_MULTIPLAYER_STATE.room) return;
      playUiSound('open');
      multiplayerClient.send({ type: 'emote', emote });
      pushNotification(`Sent Emote: ${EMOTE_META[emote].bubble}`, 'info');
    },
    [pushNotification],
  );

  const interactCoopParcel = useCallback(() => {
    if (!LIVE_MULTIPLAYER_STATE.room) return;
    playParcelSound('pickup');
    multiplayerClient.send({ type: 'coop_interact' });
  }, []);

  const dropCoopParcel = useCallback(() => {
    if (!LIVE_MULTIPLAYER_STATE.room) return;
    playParcelSound('drop');
    multiplayerClient.send({ type: 'coop_drop' });
  }, []);

  const resetCoopParcel = useCallback(() => {
    if (!LIVE_MULTIPLAYER_STATE.room) return;
    playUiSound('click');
    multiplayerClient.send({ type: 'coop_reset' });
  }, []);

  const joinCarromSeat = useCallback(() => {
    playUiSound('click');
    multiplayerClient.send({ type: 'carrom_join_seat' });
  }, []);

  const leaveCarromSeat = useCallback(() => {
    playUiSound('close');
    multiplayerClient.send({ type: 'carrom_leave_seat' });
  }, []);

  const updateCarromAim = useCallback((strikerX: number, aimAngle: number, power: number) => {
    multiplayerClient.send({ type: 'carrom_update_aim', strikerX, aimAngle, power });
  }, []);

  const shootCarrom = useCallback((strikerX: number, aimAngle: number, power: number) => {
    multiplayerClient.send({ type: 'carrom_shoot', strikerX, aimAngle, power });
  }, []);

  const resetSharedCarrom = useCallback(() => {
    playUiSound('confirm');
    multiplayerClient.send({ type: 'carrom_reset' });
  }, []);

  const syncLocalPlayer = useCallback(
    (payload: {
      x: number;
      y: number;
      z: number;
      yaw: number;
      vx: number;
      vz: number;
      anim: RemoteAnimState;
      isSprinting: boolean;
    }) => {
      if (!LIVE_MULTIPLAYER_STATE.room) return;
      multiplayerClient.sendThrottledPlayerState({
        type: 'player_state',
        ...payload,
        cosmetics: cosmeticsRef.current,
      });
    },
    [],
  );

  const value = useMemo<MultiplayerContextValue>(
    () => ({
      connectionStatus,
      statusMessage,
      localPlayerId,
      room,
      playerName,
      setPlayerName,
      serverUrl,
      setServerUrl,
      isMultiplayerModalOpen,
      openMultiplayerModal,
      closeMultiplayerModal,
      isSharedCarromOpen,
      openSharedCarrom,
      closeSharedCarrom,
      createRoom,
      joinRoom,
      leaveRoom,
      disconnectServer,
      sendEmote,
      interactCoopParcel,
      dropCoopParcel,
      resetCoopParcel,
      joinCarromSeat,
      leaveCarromSeat,
      updateCarromAim,
      shootCarrom,
      resetSharedCarrom,
      syncLocalPlayer,
    }),
    [
      connectionStatus,
      statusMessage,
      localPlayerId,
      room,
      playerName,
      serverUrl,
      isMultiplayerModalOpen,
      openMultiplayerModal,
      closeMultiplayerModal,
      isSharedCarromOpen,
      openSharedCarrom,
      closeSharedCarrom,
      createRoom,
      joinRoom,
      leaveRoom,
      disconnectServer,
      sendEmote,
      interactCoopParcel,
      dropCoopParcel,
      resetCoopParcel,
      joinCarromSeat,
      leaveCarromSeat,
      updateCarromAim,
      shootCarrom,
      resetSharedCarrom,
      syncLocalPlayer,
    ],
  );

  return <MultiplayerContext.Provider value={value}>{children}</MultiplayerContext.Provider>;
}

export function useMultiplayer(): MultiplayerContextValue {
  const ctx = useContext(MultiplayerContext);
  if (!ctx) {
    throw new Error('useMultiplayer must be used inside MultiplayerProvider');
  }
  return ctx;
}
