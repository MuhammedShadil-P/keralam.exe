import { useState } from 'react';
import { EMOTE_META, type EmoteId } from '../../shared/multiplayerProtocol';
import { useMultiplayer } from '../../state/multiplayerStore';

export function MultiplayerModal() {
  const {
    connectionStatus,
    statusMessage,
    localPlayerId,
    room,
    playerName,
    setPlayerName,
    serverUrl,
    setServerUrl,
    isMultiplayerModalOpen,
    closeMultiplayerModal,
    openSharedCarrom,
    createRoom,
    joinRoom,
    leaveRoom,
    disconnectServer,
    sendEmote,
    dropCoopParcel,
    resetCoopParcel,
  } = useMultiplayer();

  const [joinCode, setJoinCode] = useState('');
  const [copied, setCopied] = useState(false);

  if (!isMultiplayerModalOpen) return null;

  const badgeColor =
    connectionStatus === 'connected'
      ? '#48c774'
      : connectionStatus === 'connecting'
        ? '#f5b942'
        : connectionStatus === 'error'
          ? '#ff8a6b'
          : '#9aa8a0';

  const handleCopyCode = async () => {
    if (!room) return;
    try {
      await navigator.clipboard.writeText(room.roomCode);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard API may be unavailable in non-HTTPS contexts
    }
  };

  const holdingCoop = Boolean(
    room && localPlayerId && room.coopParcel.carrierIds.includes(localPlayerId),
  );

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(6, 10, 8, 0.78)',
        backdropFilter: 'blur(8px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 16,
        zIndex: 50,
      }}
    >
      <div
        role="dialog"
        aria-label="Kavala Multiplayer Lobby"
        style={{
          width: '100%',
          maxWidth: 520,
          maxHeight: 'calc(100vh - 32px)',
          overflowY: 'auto',
          background: 'rgba(15, 24, 19, 0.97)',
          border: '1px solid var(--panel-border)',
          borderRadius: 18,
          padding: 20,
          boxShadow: '0 24px 64px rgba(0,0,0,0.65)',
          display: 'flex',
          flexDirection: 'column',
          gap: 12,
        }}
      >
        {/* Header + Close */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <div className="mono" style={{ fontSize: 11, color: '#86efac', fontWeight: 700 }}>
              KERALAM.EXE · 2–4 PLAYER CO-OP
            </div>
            <h2 style={{ fontSize: 20, fontWeight: 800 }}>Kavala Multiplayer Lobby</h2>
          </div>
          <button
            type="button"
            onClick={closeMultiplayerModal}
            style={{
              background: 'rgba(255,255,255,0.08)',
              border: '1px solid rgba(255,255,255,0.2)',
              color: 'var(--text-main)',
              borderRadius: 8,
              padding: '6px 12px',
              fontSize: 12,
              fontWeight: 700,
            }}
          >
            Close [Esc]
          </button>
        </div>

        {/* Live Connection Status Banner */}
        <div
          style={{
            background: 'rgba(255,255,255,0.04)',
            border: `1px solid ${badgeColor}66`,
            borderRadius: 10,
            padding: '8px 12px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 10,
            fontSize: 12,
          }}
        >
          <span style={{ color: badgeColor, fontWeight: 700 }}>
            ● {connectionStatus.toUpperCase()}
          </span>
          <span style={{ color: 'var(--text-muted)', textAlign: 'right', fontSize: 11 }}>
            {statusMessage}
          </span>
        </div>

        {!room ? (
          <>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
              <label style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                Your Name
                <input
                  type="text"
                  maxLength={18}
                  value={playerName}
                  onChange={(e) => setPlayerName(e.target.value)}
                  style={{
                    marginTop: 4,
                    width: '100%',
                    background: 'rgba(0,0,0,0.35)',
                    border: '1px solid rgba(255,255,255,0.18)',
                    borderRadius: 8,
                    padding: '8px 10px',
                    color: '#fff',
                    fontSize: 13,
                  }}
                />
              </label>
              <label style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                Server WebSocket URL
                <input
                  type="text"
                  value={serverUrl}
                  onChange={(e) => setServerUrl(e.target.value)}
                  style={{
                    marginTop: 4,
                    width: '100%',
                    background: 'rgba(0,0,0,0.35)',
                    border: '1px solid rgba(255,255,255,0.18)',
                    borderRadius: 8,
                    padding: '8px 10px',
                    color: '#fff',
                    fontSize: 12,
                  }}
                />
              </label>
            </div>

            <button
              type="button"
              onClick={() => void createRoom()}
              style={{
                background: 'linear-gradient(135deg, #2d8a4e, #1f6b3a)',
                color: '#fff',
                border: '1px solid rgba(134, 239, 172, 0.45)',
                borderRadius: 12,
                padding: '12px 14px',
                fontSize: 14,
                fontWeight: 800,
              }}
            >
              🏠 Create New Room (Up to 4 Players)
            </button>

            <div style={{ display: 'flex', gap: 8 }}>
              <input
                type="text"
                placeholder="Enter 5-char Room Code (e.g. KVL42)"
                maxLength={6}
                value={joinCode}
                onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
                style={{
                  flex: 1,
                  background: 'rgba(0,0,0,0.35)',
                  border: '1px solid rgba(255,255,255,0.2)',
                  borderRadius: 10,
                  padding: '9px 12px',
                  color: '#fff',
                  fontSize: 14,
                  fontWeight: 700,
                  letterSpacing: '0.1em',
                }}
              />
              <button
                type="button"
                onClick={() => void joinRoom(joinCode)}
                style={{
                  background: '#f5b942',
                  color: '#101613',
                  border: 'none',
                  borderRadius: 10,
                  padding: '9px 18px',
                  fontSize: 13,
                  fontWeight: 800,
                }}
              >
                Join Room
              </button>
            </div>

            <div style={{ fontSize: 11, color: 'var(--text-muted)', lineHeight: 1.45 }}>
              Run <code className="mono">npm run server</code> to host rooms locally on port 8787.
              Single-player remains 100% playable whenever the server is offline.
            </div>
          </>
        ) : (
          <>
            {/* Room Code Share Card */}
            <div
              style={{
                background: 'rgba(45, 138, 78, 0.18)',
                border: '1px solid rgba(134, 239, 172, 0.45)',
                borderRadius: 12,
                padding: 12,
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: 10,
              }}
            >
              <div>
                <div style={{ fontSize: 10, color: '#bbf7d0', fontWeight: 700 }}>
                  SHARE ROOM CODE ({room.players.length}/4 PLAYERS)
                </div>
                <div
                  className="mono"
                  style={{ fontSize: 24, fontWeight: 800, color: '#f5b942', letterSpacing: '0.14em' }}
                >
                  {room.roomCode}
                </div>
              </div>
              <div style={{ display: 'flex', gap: 6 }}>
                <button
                  type="button"
                  onClick={() => void handleCopyCode()}
                  style={{
                    background: 'rgba(255,255,255,0.12)',
                    border: '1px solid rgba(255,255,255,0.22)',
                    color: '#fff',
                    borderRadius: 8,
                    padding: '7px 12px',
                    fontSize: 12,
                    fontWeight: 700,
                  }}
                >
                  {copied ? '✓ Copied' : '📋 Copy'}
                </button>
                <button
                  type="button"
                  onClick={leaveRoom}
                  style={{
                    background: 'rgba(201, 93, 55, 0.28)',
                    border: '1px solid rgba(248, 113, 113, 0.45)',
                    color: '#ffd6c7',
                    borderRadius: 8,
                    padding: '7px 10px',
                    fontSize: 12,
                    fontWeight: 700,
                  }}
                >
                  Leave
                </button>
              </div>
            </div>

            {/* Connected Players List */}
            <div
              style={{
                background: 'rgba(255,255,255,0.04)',
                border: '1px solid rgba(255,255,255,0.1)',
                borderRadius: 12,
                padding: 10,
                display: 'flex',
                flexDirection: 'column',
                gap: 6,
              }}
            >
              <div style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 700 }}>
                Townsfolk in Room
              </div>
              {room.players.map((p) => (
                <div
                  key={p.id}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    fontSize: 12,
                    padding: '5px 8px',
                    borderRadius: 8,
                    background:
                      p.id === localPlayerId ? 'rgba(245, 185, 66, 0.14)' : 'rgba(0,0,0,0.22)',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span
                      style={{
                        width: 10,
                        height: 10,
                        borderRadius: '50%',
                        background: p.cosmetics.shirtColor,
                        display: 'inline-block',
                      }}
                    />
                    <strong>{p.name}</strong>
                    {p.id === localPlayerId && (
                      <span style={{ fontSize: 10, color: '#f5b942' }}>(You)</span>
                    )}
                    {p.id === room.hostId && (
                      <span style={{ fontSize: 10, color: '#86efac' }}>[Host]</span>
                    )}
                  </div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                    {p.emote ? EMOTE_META[p.emote].bubble : p.anim}
                  </div>
                </div>
              ))}
            </div>

            {/* Quick Emotes */}
            <div>
              <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 6 }}>
                Quick Emotes (Keys 1–4 in-world)
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr', gap: 6 }}>
                {(['wave', 'namaskaram', 'tea_cheers', 'goal_celebrate'] as EmoteId[]).map(
                  (emoteId, idx) => (
                    <button
                      key={emoteId}
                      type="button"
                      onClick={() => sendEmote(emoteId)}
                      style={{
                        background: 'rgba(255,255,255,0.07)',
                        border: '1px solid rgba(255,255,255,0.16)',
                        color: 'var(--text-main)',
                        borderRadius: 8,
                        padding: '7px 6px',
                        fontSize: 11,
                        fontWeight: 600,
                      }}
                    >
                      [{idx + 1}] {EMOTE_META[emoteId].icon} {EMOTE_META[emoteId].label}
                    </button>
                  ),
                )}
              </div>
            </div>

            {/* Co-op Parcel Mission Status */}
            <div
              style={{
                background: 'rgba(245, 185, 66, 0.08)',
                border: '1px solid rgba(245, 185, 66, 0.35)',
                borderRadius: 12,
                padding: 10,
                display: 'flex',
                flexDirection: 'column',
                gap: 6,
                fontSize: 12,
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <strong style={{ color: '#f5b942' }}>📦 Co-op Mission: Large Wedding Crate</strong>
                <span className="mono" style={{ fontSize: 10, color: '#bbf7d0' }}>
                  {room.coopParcel.status.toUpperCase()}
                </span>
              </div>
              <div style={{ color: 'var(--text-muted)', fontSize: 11, lineHeight: 1.4 }}>
                {room.coopParcel.status === 'at_spawn' &&
                  "Two players must press [E] at the Tea Shop Road crate, carry it together to Menon House, and deliver for ₹120 each!"}
                {room.coopParcel.status === 'waiting_second' &&
                  'One player is holding the crate! A second player must press [E] beside it to lift together.'}
                {room.coopParcel.status === 'carrying' &&
                  `Carrying together! Walk steadily to Menon House door (tilt: ${(
                    room.coopParcel.tilt * 57.3
                  ).toFixed(0)}°). Separating drops it cleanly.`}
                {room.coopParcel.status === 'dropped' &&
                  'Crate dropped on the road! Two players can pick it back up cleanly [E].'}
                {room.coopParcel.status === 'completed' &&
                  'Delivered together! Server rewarded both carriers (+₹120, +18 Respect, +14 Fame).'}
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                {holdingCoop && (
                  <button
                    type="button"
                    onClick={dropCoopParcel}
                    style={{
                      background: 'rgba(201, 93, 55, 0.25)',
                      border: '1px solid rgba(248, 113, 113, 0.45)',
                      color: '#ffd6c7',
                      borderRadius: 8,
                      padding: '6px 10px',
                      fontSize: 11,
                      fontWeight: 700,
                    }}
                  >
                    Set Crate Down
                  </button>
                )}
                {(room.coopParcel.status === 'completed' || room.coopParcel.status === 'dropped') && (
                  <button
                    type="button"
                    onClick={resetCoopParcel}
                    style={{
                      background: 'rgba(255,255,255,0.1)',
                      border: '1px solid rgba(255,255,255,0.2)',
                      color: '#fff',
                      borderRadius: 8,
                      padding: '6px 10px',
                      fontSize: 11,
                      fontWeight: 700,
                    }}
                  >
                    ↻ Reset Co-op Crate
                  </button>
                )}
              </div>
            </div>

            {/* Shared Mini-Game Launch + Disconnect */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: 8 }}>
              <button
                type="button"
                onClick={() => {
                  closeMultiplayerModal();
                  openSharedCarrom();
                }}
                style={{
                  background: 'rgba(59, 130, 246, 0.22)',
                  border: '1px solid rgba(147, 197, 253, 0.45)',
                  color: '#dbeafe',
                  borderRadius: 10,
                  padding: '10px 12px',
                  fontSize: 13,
                  fontWeight: 700,
                }}
              >
                🎯 Open Shared Vayanashala Carrom ({room.carrom.seatPlayerIds.filter(Boolean).length}/2 seated)
              </button>
              <button
                type="button"
                onClick={disconnectServer}
                style={{
                  background: 'rgba(255,255,255,0.06)',
                  border: '1px solid rgba(255,255,255,0.16)',
                  color: 'var(--text-muted)',
                  borderRadius: 10,
                  padding: '10px 12px',
                  fontSize: 11,
                  fontWeight: 600,
                }}
              >
                Disconnect
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
