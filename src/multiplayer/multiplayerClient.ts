import {
  MULTIPLAYER_DEFAULT_PORT,
  type ClientMessage,
  type RoomStateSnapshot,
  type ServerMessage,
} from '../shared/multiplayerProtocol';

export type ConnectionStatus = 'offline' | 'connecting' | 'connected' | 'error';

export const LIVE_MULTIPLAYER_STATE: {
  room: RoomStateSnapshot | null;
  localPlayerId: string | null;
} = {
  room: null,
  localPlayerId: null,
};

export function resolveMultiplayerServerUrl(): string {
  const envUrl = (import.meta as unknown as { readonly env?: Record<string, string | undefined> })
    .env?.VITE_MULTIPLAYER_URL;
  if (envUrl && envUrl.trim().length > 0) {
    return envUrl.trim();
  }
  if (typeof window !== 'undefined' && window.location.hostname) {
    const proto = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    return `${proto}//${window.location.hostname}:${MULTIPLAYER_DEFAULT_PORT}`;
  }
  return `ws://localhost:${MULTIPLAYER_DEFAULT_PORT}`;
}

export class MultiplayerClient {
  private ws: WebSocket | null = null;
  private status: ConnectionStatus = 'offline';
  private serverUrl = resolveMultiplayerServerUrl();
  private lastSendAt = 0;
  private connectPromise: Promise<boolean> | null = null;
  private listeners = new Set<(msg: ServerMessage) => void>();
  private statusListeners = new Set<(status: ConnectionStatus, detail: string) => void>();

  getStatus(): ConnectionStatus {
    return this.status;
  }

  getServerUrl(): string {
    return this.serverUrl;
  }

  subscribe(fn: (msg: ServerMessage) => void): () => void {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  subscribeStatus(fn: (status: ConnectionStatus, detail: string) => void): () => void {
    this.statusListeners.add(fn);
    return () => this.statusListeners.delete(fn);
  }

  private setStatus(next: ConnectionStatus, detail: string): void {
    this.status = next;
    for (const fn of this.statusListeners) {
      fn(next, detail);
    }
  }

  async ensureConnected(customUrl?: string): Promise<boolean> {
    if (customUrl && customUrl.trim().length > 0) {
      this.serverUrl = customUrl.trim();
    }
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      return true;
    }
    if (this.connectPromise) {
      return this.connectPromise;
    }

    this.setStatus('connecting', `Connecting to ${this.serverUrl}...`);

    this.connectPromise = new Promise<boolean>((resolve) => {
      let settled = false;
      const finish = (ok: boolean, status: ConnectionStatus, detail: string) => {
        if (settled) return;
        settled = true;
        this.connectPromise = null;
        this.setStatus(status, detail);
        resolve(ok);
      };

      const timeoutId = window.setTimeout(() => {
        try {
          socket.close();
        } catch {
          // ignore
        }
        finish(
          false,
          'error',
          `Multiplayer server offline at ${this.serverUrl} — Single-player still works normally.`,
        );
      }, 3200);

      let socket: WebSocket;
      try {
        socket = new WebSocket(this.serverUrl);
      } catch {
        window.clearTimeout(timeoutId);
        finish(
          false,
          'error',
          'WebSocket unavailable — Single-player continues offline.',
        );
        return;
      }

      this.ws = socket;

      socket.onopen = () => {
        window.clearTimeout(timeoutId);
        finish(true, 'connected', `Connected to ${this.serverUrl}`);
      };

      socket.onerror = () => {
        window.clearTimeout(timeoutId);
        finish(
          false,
          'error',
          `Cannot reach server (${this.serverUrl}). Run "npm run server" or play solo offline.`,
        );
      };

      socket.onclose = () => {
        window.clearTimeout(timeoutId);
        if (this.ws === socket) {
          this.ws = null;
          LIVE_MULTIPLAYER_STATE.room = null;
          LIVE_MULTIPLAYER_STATE.localPlayerId = null;
        }
        if (!settled) {
          finish(false, 'error', 'Disconnected before handshake finished.');
        } else {
          this.setStatus('offline', 'Disconnected from multiplayer server.');
          for (const fn of this.listeners) {
            fn({ type: 'room_left', reason: 'Connection closed' });
          }
        }
      };

      socket.onmessage = (event) => {
        try {
          const msg = JSON.parse(String(event.data)) as ServerMessage;
          if (msg.type === 'welcome') {
            LIVE_MULTIPLAYER_STATE.localPlayerId = msg.playerId;
          } else if (msg.type === 'room_joined') {
            LIVE_MULTIPLAYER_STATE.localPlayerId = msg.playerId;
            LIVE_MULTIPLAYER_STATE.room = msg.room;
          } else if (msg.type === 'room_state') {
            LIVE_MULTIPLAYER_STATE.room = msg.room;
          } else if (msg.type === 'room_left') {
            LIVE_MULTIPLAYER_STATE.room = null;
          }
          for (const fn of this.listeners) {
            fn(msg);
          }
        } catch {
          // ignore malformed frames gracefully
        }
      };
    });

    return this.connectPromise;
  }

  send(msg: ClientMessage): boolean {
    if (!this.ws || this.ws.readyState !== WebSocket.OPEN) {
      return false;
    }
    this.ws.send(JSON.stringify(msg));
    return true;
  }

  sendThrottledPlayerState(msg: Extract<ClientMessage, { type: 'player_state' }>): void {
    const now = performance.now();
    if (now - this.lastSendAt < 48) return;
    this.lastSendAt = now;
    this.send(msg);
  }

  disconnect(): void {
    if (this.ws) {
      try {
        this.ws.close();
      } catch {
        // ignore
      }
      this.ws = null;
    }
    LIVE_MULTIPLAYER_STATE.room = null;
    LIVE_MULTIPLAYER_STATE.localPlayerId = null;
    this.setStatus('offline', 'Offline (Single-Player Ready)');
  }
}

export const multiplayerClient = new MultiplayerClient();
