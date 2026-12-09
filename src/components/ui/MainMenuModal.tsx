import { useState } from 'react';
import { KAVALA_TITLE_MAP } from '../../data/titles';
import { useGameStore } from '../../state/gameStore';
import { useMultiplayer } from '../../state/multiplayerStore';
import { playUiSound, unlockAudio } from '../../systems/audio';
import { SettingsPanel } from './SettingsPanel';

type MenuTab = 'home' | 'settings' | 'credits';

function formatSavedTime(iso: string): string {
  try {
    const dt = new Date(iso);
    if (Number.isNaN(dt.getTime())) return iso;
    return dt.toLocaleString([], {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return iso;
  }
}

export function MainMenuModal() {
  const { state, continueSavedGame, resumeFromMainMenu, startNewGame } = useGameStore();
  const { room, openMultiplayerModal } = useMultiplayer();
  const [tab, setTab] = useState<MenuTab>('home');
  const [confirmingNewGame, setConfirmingNewGame] = useState(false);

  if (!state.isMainMenuOpen) return null;

  const save = state.savedGameSummary;
  const canContinue = state.hasEnteredWorld || save !== null;
  const completedQuests = save
    ? Object.values(save.questStates).filter((q) => q.status === 'completed').length
    : 0;
  const activeTitle = save?.activeTitleId ? KAVALA_TITLE_MAP[save.activeTitleId]?.label : null;

  const handleContinue = () => {
    unlockAudio();
    playUiSound('confirm');
    if (state.hasEnteredWorld) {
      resumeFromMainMenu();
    } else if (save) {
      continueSavedGame();
    }
  };

  const handleStartNewGame = () => {
    unlockAudio();
    playUiSound('confirm');
    if (canContinue && !confirmingNewGame) {
      setConfirmingNewGame(true);
      return;
    }
    setConfirmingNewGame(false);
    startNewGame();
  };

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(6, 11, 8, 0.72)',
        backdropFilter: 'blur(8px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 16,
        zIndex: 45,
      }}
    >
      <div
        role="dialog"
        aria-label="Main Menu"
        style={{
          width: '100%',
          maxWidth: 490,
          maxHeight: 'calc(100vh - 32px)',
          overflowY: 'auto',
          background: 'rgba(15, 24, 19, 0.96)',
          border: '1px solid var(--panel-border)',
          borderRadius: 18,
          padding: 22,
          boxShadow: '0 24px 64px rgba(0, 0, 0, 0.65)',
          display: 'flex',
          flexDirection: 'column',
          gap: 14,
        }}
      >
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 }}>
          <div>
            <div
              className="mono"
              style={{
                display: 'inline-block',
                fontSize: 11,
                fontWeight: 700,
                letterSpacing: '0.12em',
                color: '#101613',
                background: 'var(--accent-gold)',
                padding: '2px 9px',
                borderRadius: 5,
              }}
            >
              KERALAM.EXE · കേരളം.exe
            </div>
            <h1 style={{ fontSize: 26, fontWeight: 800, marginTop: 6, lineHeight: 1.15 }}>
              The Last Local — Kavala
            </h1>
            <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 3 }}>
              Original Kerala village slice-of-life adventure · Browser Local Storage saves
            </p>
          </div>
          {tab !== 'home' && (
            <button
              type="button"
              onClick={() => {
                playUiSound('close');
                setTab('home');
              }}
              style={{
                background: 'rgba(255,255,255,0.08)',
                border: '1px solid rgba(255,255,255,0.18)',
                color: 'var(--text-main)',
                borderRadius: 8,
                padding: '6px 12px',
                fontSize: 12,
                fontWeight: 700,
              }}
            >
              ← Back
            </button>
          )}
        </div>

        {tab === 'home' && (
          <>
            {save && (
              <div
                style={{
                  background: 'rgba(255,255,255,0.04)',
                  border: '1px solid rgba(134, 239, 172, 0.28)',
                  borderRadius: 12,
                  padding: 12,
                  display: 'grid',
                  gridTemplateColumns: '1fr 1fr',
                  gap: 6,
                  fontSize: 12,
                }}
              >
                <div style={{ gridColumn: '1 / -1', fontSize: 10, color: '#86efac', fontWeight: 700 }}>
                  LOCAL SAVE (v{save.version}) · {formatSavedTime(save.savedAt)}
                </div>
                <div>
                  <span style={{ color: 'var(--text-muted)' }}>Day &amp; Time:</span>{' '}
                  <strong>
                    Day {save.dayNumber} · {save.timeOfDay}
                  </strong>
                </div>
                <div>
                  <span style={{ color: 'var(--text-muted)' }}>Pattupetti Cash:</span>{' '}
                  <strong style={{ color: '#f5b942' }}>₹{save.wallet.currentMoney}</strong>
                </div>
                <div>
                  <span style={{ color: 'var(--text-muted)' }}>Standing:</span>{' '}
                  <strong>
                    R {save.reputation} / F {save.fame} / G {save.gossip}
                  </strong>
                </div>
                <div>
                  <span style={{ color: 'var(--text-muted)' }}>Quests / Clues:</span>{' '}
                  <strong>
                    {completedQuests} / {save.discoveredClueIds.length}
                  </strong>
                </div>
                {activeTitle && (
                  <div style={{ gridColumn: '1 / -1', color: '#fde68a', fontSize: 11 }}>
                    Title: ★ {activeTitle}
                  </div>
                )}
              </div>
            )}

            <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
              <button
                type="button"
                disabled={!canContinue}
                onClick={handleContinue}
                style={{
                  background: canContinue
                    ? 'linear-gradient(135deg, #2d8a4e, #1f6b3a)'
                    : 'rgba(255,255,255,0.05)',
                  color: canContinue ? '#fff' : 'var(--text-muted)',
                  borderRadius: 12,
                  padding: '13px 16px',
                  fontWeight: 800,
                  fontSize: 15,
                  border: canContinue
                    ? '1px solid rgba(134, 239, 172, 0.45)'
                    : '1px solid rgba(255,255,255,0.1)',
                  opacity: canContinue ? 1 : 0.55,
                  cursor: canContinue ? 'pointer' : 'not-allowed',
                }}
              >
                {state.hasEnteredWorld
                  ? '▶ Continue Current Walk'
                  : save
                    ? '▶ Continue Saved Game'
                    : '▶ Continue (No Local Save)'}
              </button>

              {!confirmingNewGame ? (
                <button
                  type="button"
                  onClick={handleStartNewGame}
                  style={{
                    background: !canContinue
                      ? 'linear-gradient(135deg, #f5b942, #e09624)'
                      : 'rgba(201, 93, 55, 0.2)',
                    border: !canContinue
                      ? '1px solid rgba(255, 224, 150, 0.6)'
                      : '1px solid rgba(201, 93, 55, 0.48)',
                    color: !canContinue ? '#111914' : '#ffd6c7',
                    borderRadius: 12,
                    padding: '12px 16px',
                    fontWeight: 800,
                    fontSize: 14,
                  }}
                >
                  ✨ New Game
                </button>
              ) : (
                <div
                  style={{
                    background: 'rgba(185, 28, 28, 0.22)',
                    border: '1px solid rgba(248, 113, 113, 0.5)',
                    borderRadius: 12,
                    padding: 12,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 8,
                  }}
                >
                  <div style={{ fontSize: 12, color: '#fee2e2', lineHeight: 1.45 }}>
                    Start fresh Day 1? This clears your current local browser save.
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                    <button
                      type="button"
                      onClick={handleStartNewGame}
                      style={{
                        background: '#b91c1c',
                        color: '#fff',
                        borderRadius: 8,
                        padding: '8px 10px',
                        fontSize: 12,
                        fontWeight: 700,
                      }}
                    >
                      Confirm New Game
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        playUiSound('close');
                        setConfirmingNewGame(false);
                      }}
                      style={{
                        background: 'rgba(255,255,255,0.08)',
                        color: 'var(--text-main)',
                        borderRadius: 8,
                        padding: '8px 10px',
                        fontSize: 12,
                        fontWeight: 600,
                      }}
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 9 }}>
                <button
                  type="button"
                  onClick={() => {
                    unlockAudio();
                    playUiSound('open');
                    setTab('settings');
                  }}
                  style={{
                    background: 'rgba(255,255,255,0.07)',
                    border: '1px solid rgba(255,255,255,0.16)',
                    color: 'var(--text-main)',
                    borderRadius: 12,
                    padding: '11px 14px',
                    fontSize: 13,
                    fontWeight: 700,
                  }}
                >
                  ⚙ Settings
                </button>
                <button
                  type="button"
                  onClick={() => {
                    unlockAudio();
                    playUiSound('open');
                    setTab('credits');
                  }}
                  style={{
                    background: 'rgba(255,255,255,0.07)',
                    border: '1px solid rgba(255,255,255,0.16)',
                    color: 'var(--text-main)',
                    borderRadius: 12,
                    padding: '11px 14px',
                    fontSize: 13,
                    fontWeight: 700,
                  }}
                >
                  📜 Credits
                </button>
              </div>

              <button
                type="button"
                onClick={() => {
                  unlockAudio();
                  openMultiplayerModal();
                }}
                style={{
                  background: 'rgba(59, 130, 246, 0.2)',
                  border: '1px solid rgba(147, 197, 253, 0.45)',
                  color: '#dbeafe',
                  borderRadius: 12,
                  padding: '11px 14px',
                  fontSize: 13,
                  fontWeight: 700,
                }}
              >
                {room
                  ? `🟢 Multiplayer Room: ${room.roomCode} (${room.players.length}/4)`
                  : '🌐 Multiplayer Lobby (2–4 Players Co-op)'}
              </button>
            </div>
          </>
        )}

        {tab === 'settings' && <SettingsPanel />}

        {tab === 'credits' && (
          <div
            style={{
              background: 'rgba(255,255,255,0.04)',
              border: '1px solid rgba(255,255,255,0.1)',
              borderRadius: 12,
              padding: 14,
              display: 'flex',
              flexDirection: 'column',
              gap: 10,
              fontSize: 12,
              lineHeight: 1.5,
            }}
          >
            <div>
              <div style={{ fontWeight: 800, color: '#f5b942', marginBottom: 2 }}>
                KERALAM.EXE — Original Prototype Credits
              </div>
              <div style={{ color: 'var(--text-muted)' }}>
                An original fictional slice-of-life experience set in Kavala Junction.
              </div>
            </div>
            <div>
              <strong>World, Characters &amp; Writing:</strong> Original fictional Kavala townsfolk,
              Malayalam dialogues, Chaya-Kada rumor blackboard, and 10 quests.
            </div>
            <div>
              <strong>Audio Engine:</strong> 100% original procedural Web Audio API synthesis
              (monsoon rain, thunder, tanpura drone, tea-shop kettle, carrom clacks, KSRTC bus horn,
              footsteps &amp; UI chimes).
            </div>
            <div>
              <strong>3D Engine &amp; UI Stack:</strong> React, TypeScript, Three.js, React Three
              Fiber &amp; Drei.
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
