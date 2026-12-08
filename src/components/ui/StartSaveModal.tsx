import { useState } from 'react';
import { KAVALA_TITLE_MAP } from '../../data/titles';
import { useGameStore } from '../../state/gameStore';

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

export function StartSaveModal() {
  const { state, continueSavedGame, startNewGame } = useGameStore();
  const [confirmingNewGame, setConfirmingNewGame] = useState(false);

  if (!state.isContinuePromptOpen || !state.savedGameSummary) {
    return null;
  }

  const save = state.savedGameSummary;
  const completedQuests = Object.values(save.questStates).filter(
    (q) => q.status === 'completed',
  ).length;
  const activeTitle = save.activeTitleId ? KAVALA_TITLE_MAP[save.activeTitleId]?.label : null;

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(6, 11, 8, 0.78)',
        backdropFilter: 'blur(9px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 20,
        zIndex: 40,
      }}
    >
      <div
        role="dialog"
        aria-label="Continue Saved Game"
        style={{
          width: '100%',
          maxWidth: 460,
          background: 'rgba(17, 27, 21, 0.97)',
          border: '1px solid var(--panel-border)',
          borderRadius: 18,
          padding: 24,
          boxShadow: '0 24px 60px rgba(0,0,0,0.65)',
          display: 'flex',
          flexDirection: 'column',
          gap: 14,
        }}
      >
        <div>
          <div
            className="mono"
            style={{ fontSize: 11, color: 'var(--accent-gold)', letterSpacing: '0.1em' }}
          >
            LOCAL BROWSER SAVE DETECTED (v{save.version})
          </div>
          <h2 style={{ fontSize: 22, fontWeight: 800, marginTop: 4 }}>
            Welcome Back to Kavala
          </h2>
          <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>
            Stored locally in this browser (no cloud sync). Pick up from your last safe save or
            start fresh.
          </p>
        </div>

        <div
          style={{
            background: 'rgba(255,255,255,0.04)',
            border: '1px solid rgba(255,255,255,0.1)',
            borderRadius: 12,
            padding: 14,
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: 8,
            fontSize: 12,
          }}
        >
          <div>
            <span style={{ color: 'var(--text-muted)' }}>Day & Time:</span>{' '}
            <strong>
              Day {save.dayNumber} · {save.timeOfDay}
            </strong>
          </div>
          <div>
            <span style={{ color: 'var(--text-muted)' }}>Pattupetti Cash:</span>{' '}
            <strong style={{ color: '#f5b942' }}>₹{save.wallet.currentMoney}</strong>
          </div>
          <div>
            <span style={{ color: 'var(--text-muted)' }}>Reputation:</span>{' '}
            <strong>
              R {save.reputation} / F {save.fame} / G {save.gossip}
            </strong>
          </div>
          <div>
            <span style={{ color: 'var(--text-muted)' }}>Completed Missions:</span>{' '}
            <strong>{completedQuests}</strong>
          </div>
          <div>
            <span style={{ color: 'var(--text-muted)' }}>Clues / Collectibles:</span>{' '}
            <strong>
              {save.discoveredClueIds.length} / {save.collectedItemIds.length}
            </strong>
          </div>
          <div>
            <span style={{ color: 'var(--text-muted)' }}>Active Title:</span>{' '}
            <strong>{activeTitle ?? 'None'}</strong>
          </div>
          <div style={{ gridColumn: '1 / -1', color: 'var(--text-muted)', fontSize: 11 }}>
            Saved {formatSavedTime(save.savedAt)} ({save.reason === 'manual' ? 'Manual' : 'Safe Checkpoint'})
          </div>
        </div>

        <button
          type="button"
          onClick={continueSavedGame}
          style={{
            background: 'linear-gradient(135deg, #2d8a4e, #1f6b3a)',
            color: '#fff',
            borderRadius: 12,
            padding: '13px 16px',
            fontWeight: 800,
            fontSize: 15,
            border: '1px solid rgba(134, 239, 172, 0.45)',
            cursor: 'pointer',
          }}
        >
          ▶ Continue Game
        </button>

        {!confirmingNewGame ? (
          <button
            type="button"
            onClick={() => setConfirmingNewGame(true)}
            style={{
              background: 'rgba(201, 93, 55, 0.16)',
              border: '1px solid rgba(201, 93, 55, 0.48)',
              color: '#ffd6c7',
              borderRadius: 12,
              padding: '10px 14px',
              fontWeight: 700,
              fontSize: 13,
              cursor: 'pointer',
            }}
          >
            ✨ New Game
          </button>
        ) : (
          <div
            style={{
              background: 'rgba(201, 93, 55, 0.15)',
              border: '1px solid rgba(248, 113, 113, 0.5)',
              borderRadius: 12,
              padding: 12,
              display: 'flex',
              flexDirection: 'column',
              gap: 10,
            }}
          >
            <div style={{ fontSize: 12, color: '#fee2e2', lineHeight: 1.45 }}>
              Start a fresh Day 1 game? This permanently erases your local browser save.
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
              <button
                type="button"
                onClick={() => {
                  setConfirmingNewGame(false);
                  startNewGame();
                }}
                style={{
                  background: '#b91c1c',
                  color: '#fff',
                  borderRadius: 8,
                  padding: '8px 10px',
                  fontSize: 12,
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                Confirm New Game
              </button>
              <button
                type="button"
                onClick={() => setConfirmingNewGame(false)}
                style={{
                  background: 'rgba(255,255,255,0.08)',
                  color: 'var(--text-main)',
                  borderRadius: 8,
                  padding: '8px 10px',
                  fontSize: 12,
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                Cancel
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
