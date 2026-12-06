import { useEffect } from 'react';
import { FIRST_MISSION } from '../../data/missions';
import { useGameStore } from '../../state/gameStore';

export function HudOverlay() {
  const { state, interactWith, togglePaused, toggleTimeOfDay, dismissNotification } =
    useGameStore();

  useEffect(() => {
    if (state.notifications.length === 0) return;
    const timers = state.notifications.map((note) =>
      window.setTimeout(() => dismissNotification(note.id), 4200),
    );
    return () => {
      timers.forEach((id) => window.clearTimeout(id));
    };
  }, [state.notifications, dismissNotification]);

  const currentObjective = FIRST_MISSION.stageObjectives[state.missionStage];
  const showUi = !state.isPaused && state.activeDialogueNodeId === null;

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        pointerEvents: 'none',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        padding: '16px 20px',
        zIndex: 10,
      }}
    >
      {/* Top Row: Mission & Stats */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 16 }}>
        {/* Mission & Inventory Panel */}
        <div
          style={{
            background: 'var(--panel-bg)',
            border: '1px solid var(--panel-border)',
            borderRadius: 12,
            padding: '12px 16px',
            maxWidth: 340,
            backdropFilter: 'blur(8px)',
            boxShadow: '0 8px 24px rgba(0,0,0,0.35)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
            <span
              className="mono"
              style={{
                fontSize: 11,
                fontWeight: 700,
                letterSpacing: '0.08em',
                color: '#101613',
                background: 'var(--accent-gold)',
                padding: '2px 7px',
                borderRadius: 4,
              }}
            >
              KERALAM.EXE
            </span>
            <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--accent-gold)' }}>
              {FIRST_MISSION.title}
            </span>
          </div>

          <p style={{ fontSize: 14, lineHeight: 1.4, color: 'var(--text-main)' }}>
            {currentObjective}
          </p>

          <div
            style={{
              marginTop: 10,
              paddingTop: 8,
              borderTop: '1px solid rgba(255,255,255,0.1)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              fontSize: 12,
              color: 'var(--text-muted)',
            }}
          >
            <span>Bag:</span>
            {state.inventory.length > 0 ? (
              <span style={{ color: 'var(--accent-green)', fontWeight: 600 }}>
                {state.inventory.map((item) => item.name).join(', ')}
              </span>
            ) : (
              <span>Empty</span>
            )}
          </div>
        </div>

        {/* Center Notifications */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 8,
            flex: 1,
          }}
        >
          {state.notifications.map((note) => {
            const borderColor =
              note.tone === 'success'
                ? 'rgba(72, 199, 116, 0.7)'
                : note.tone === 'comedy'
                  ? 'rgba(245, 185, 66, 0.7)'
                  : 'rgba(126, 200, 227, 0.55)';
            return (
              <div
                key={note.id}
                style={{
                  background: 'rgba(14, 22, 18, 0.92)',
                  border: `1px solid ${borderColor}`,
                  borderRadius: 10,
                  padding: '8px 14px',
                  fontSize: 13,
                  fontWeight: 500,
                  color: 'var(--text-main)',
                  boxShadow: '0 6px 18px rgba(0,0,0,0.4)',
                }}
              >
                {note.text}
              </div>
            );
          })}
        </div>

        {/* Central Stats & Action Buttons */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'flex-end',
            gap: 8,
            pointerEvents: 'auto',
          }}
        >
          <div
            style={{
              background: 'var(--panel-bg)',
              border: '1px solid var(--panel-border)',
              borderRadius: 12,
              padding: '10px 14px',
              display: 'flex',
              alignItems: 'center',
              gap: 16,
              backdropFilter: 'blur(8px)',
            }}
          >
            <div>
              <div style={{ fontSize: 10, textTransform: 'uppercase', color: 'var(--text-muted)' }}>
                Cash
              </div>
              <div className="mono" style={{ fontSize: 16, fontWeight: 700, color: 'var(--accent-gold)' }}>
                ₹{state.money}
              </div>
            </div>
            <div style={{ width: 1, height: 24, background: 'rgba(255,255,255,0.14)' }} />
            <div>
              <div style={{ fontSize: 10, textTransform: 'uppercase', color: 'var(--text-muted)' }}>
                Respect
              </div>
              <div className="mono" style={{ fontSize: 16, fontWeight: 700, color: 'var(--accent-green)' }}>
                {state.reputation}
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', gap: 8 }}>
            <button
              type="button"
              onClick={toggleTimeOfDay}
              style={{
                background: 'var(--panel-bg)',
                border: '1px solid var(--panel-border)',
                color: 'var(--text-main)',
                borderRadius: 8,
                padding: '6px 11px',
                fontSize: 12,
                fontWeight: 600,
              }}
            >
              {state.timeOfDay === 'day' ? '☀ Day [T]' : '🌇 Evening [T]'}
            </button>
            <button
              type="button"
              onClick={togglePaused}
              style={{
                background: 'var(--panel-bg)',
                border: '1px solid var(--panel-border)',
                color: 'var(--text-main)',
                borderRadius: 8,
                padding: '6px 11px',
                fontSize: 12,
                fontWeight: 600,
              }}
            >
              Pause [Esc]
            </button>
          </div>
        </div>
      </div>

      {/* Bottom Row: Interaction Prompt & Compact Controls */}
      {showUi && (
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 10,
          }}
        >
          {state.nearbyInteractable && (
            <button
              type="button"
              onClick={() => interactWith(state.nearbyInteractable!)}
              style={{
                pointerEvents: 'auto',
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                background: 'rgba(16, 28, 21, 0.94)',
                border: '2px solid var(--accent-gold)',
                borderRadius: 12,
                padding: '10px 18px',
                color: 'var(--text-main)',
                fontSize: 15,
                fontWeight: 600,
                boxShadow: '0 8px 24px rgba(0,0,0,0.45)',
              }}
            >
              <span
                className="mono"
                style={{
                  background: 'var(--accent-gold)',
                  color: '#101613',
                  padding: '2px 8px',
                  borderRadius: 6,
                  fontWeight: 700,
                  fontSize: 13,
                }}
              >
                E
              </span>
              <span>{state.nearbyInteractable.label}</span>
            </button>
          )}

          <div
            style={{
              background: 'rgba(12, 18, 15, 0.78)',
              border: '1px solid rgba(255,255,255,0.12)',
              borderRadius: 999,
              padding: '6px 16px',
              fontSize: 12,
              color: 'var(--text-muted)',
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'center',
              gap: 12,
            }}
          >
            <span>
              <strong style={{ color: 'var(--text-main)' }}>WASD</strong> Move
            </span>
            <span>
              <strong style={{ color: 'var(--text-main)' }}>Shift</strong> Sprint
            </span>
            <span>
              <strong style={{ color: 'var(--text-main)' }}>Space</strong> Jump
            </span>
            <span>
              <strong style={{ color: 'var(--text-main)' }}>
                {state.isPointerLocked ? 'Mouse' : 'Click Scene / Drag'}
              </strong>{' '}
              Camera
            </span>
            <span>
              <strong style={{ color: 'var(--text-main)' }}>E</strong> Interact
            </span>
            <span>
              <strong style={{ color: 'var(--text-main)' }}>Esc</strong> Pause
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
