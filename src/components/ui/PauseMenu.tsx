import { useGameStore } from '../../state/gameStore';

export function PauseMenu() {
  const {
    state,
    setPaused,
    setTimeOfDay,
    setMouseSensitivity,
    resetPlayerPosition,
    resetMission,
  } = useGameStore();

  if (!state.isPaused) return null;

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(8, 12, 10, 0.72)',
        backdropFilter: 'blur(8px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 20,
        zIndex: 30,
      }}
    >
      <div
        role="dialog"
        aria-label="Pause Menu"
        style={{
          width: '100%',
          maxWidth: 440,
          background: 'rgba(17, 27, 21, 0.96)',
          border: '1px solid var(--panel-border)',
          borderRadius: 18,
          padding: 24,
          boxShadow: '0 24px 60px rgba(0,0,0,0.6)',
          display: 'flex',
          flexDirection: 'column',
          gap: 16,
        }}
      >
        <div>
          <div
            className="mono"
            style={{ fontSize: 11, color: 'var(--accent-gold)', letterSpacing: '0.1em' }}
          >
            PAUSED
          </div>
          <h2 style={{ fontSize: 22, fontWeight: 800, marginTop: 2 }}>
            KERALAM.EXE — The Last Local
          </h2>
        </div>

        <button
          type="button"
          onClick={() => setPaused(false)}
          style={{
            background: 'var(--accent-gold)',
            color: '#101613',
            border: 'none',
            borderRadius: 10,
            padding: '11px 16px',
            fontSize: 15,
            fontWeight: 700,
          }}
        >
          Resume Village Walk
        </button>

        {/* Lighting Preset */}
        <div
          style={{
            background: 'rgba(255,255,255,0.04)',
            border: '1px solid rgba(255,255,255,0.1)',
            borderRadius: 12,
            padding: 12,
          }}
        >
          <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 8 }}>
            Lighting / Time of Day
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
            <button
              type="button"
              onClick={() => setTimeOfDay('day')}
              style={{
                padding: '8px 10px',
                borderRadius: 8,
                border:
                  state.timeOfDay === 'day'
                    ? '1px solid var(--accent-gold)'
                    : '1px solid rgba(255,255,255,0.14)',
                background:
                  state.timeOfDay === 'day' ? 'rgba(245, 185, 66, 0.2)' : 'transparent',
                color: 'var(--text-main)',
                fontSize: 13,
                fontWeight: 600,
              }}
            >
              ☀ Kerala Morning
            </button>
            <button
              type="button"
              onClick={() => setTimeOfDay('evening')}
              style={{
                padding: '8px 10px',
                borderRadius: 8,
                border:
                  state.timeOfDay === 'evening'
                    ? '1px solid var(--accent-gold)'
                    : '1px solid rgba(255,255,255,0.14)',
                background:
                  state.timeOfDay === 'evening' ? 'rgba(245, 185, 66, 0.2)' : 'transparent',
                color: 'var(--text-main)',
                fontSize: 13,
                fontWeight: 600,
              }}
            >
              🌇 Golden Evening
            </button>
          </div>
        </div>

        {/* Mouse Sensitivity */}
        <div
          style={{
            background: 'rgba(255,255,255,0.04)',
            border: '1px solid rgba(255,255,255,0.1)',
            borderRadius: 12,
            padding: 12,
          }}
        >
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              fontSize: 12,
              color: 'var(--text-muted)',
              marginBottom: 8,
            }}
          >
            <span>Mouse Camera Sensitivity</span>
            <span className="mono" style={{ color: 'var(--text-main)' }}>
              {state.mouseSensitivity.toFixed(1)}x
            </span>
          </div>
          <input
            type="range"
            min={0.4}
            max={2.0}
            step={0.1}
            value={state.mouseSensitivity}
            onChange={(e) => setMouseSensitivity(Number(e.target.value))}
            style={{ width: '100%', accentColor: '#f5b942' }}
          />
        </div>

        {/* Real Utility Actions */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
          <button
            type="button"
            onClick={resetPlayerPosition}
            style={{
              background: 'rgba(255,255,255,0.06)',
              border: '1px solid rgba(255,255,255,0.16)',
              color: 'var(--text-main)',
              borderRadius: 10,
              padding: '9px 12px',
              fontSize: 13,
              fontWeight: 600,
            }}
          >
            Return to Junction
          </button>
          <button
            type="button"
            onClick={resetMission}
            style={{
              background: 'rgba(201, 93, 55, 0.2)',
              border: '1px solid rgba(201, 93, 55, 0.5)',
              color: '#ffd6c7',
              borderRadius: 10,
              padding: '9px 12px',
              fontSize: 13,
              fontWeight: 600,
            }}
          >
            Restart Mission
          </button>
        </div>

        <div
          style={{
            fontSize: 12,
            color: 'var(--text-muted)',
            lineHeight: 1.5,
            borderTop: '1px solid rgba(255,255,255,0.1)',
            paddingTop: 10,
          }}
        >
          Controls: <strong>WASD</strong> Move · <strong>Shift</strong> Sprint ·{' '}
          <strong>Space</strong> Jump · <strong>Mouse</strong> Orbit Camera · <strong>E</strong>{' '}
          Interact · <strong>T</strong> Day/Evening
        </div>
      </div>
    </div>
  );
}
