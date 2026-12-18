import { useGameStore } from '../../state/gameStore';
import { playUiSound } from '../../systems/audio';
import type { GraphicsQuality } from '../../types/game';

const GRAPHICS_OPTIONS: readonly { readonly id: GraphicsQuality; readonly label: string }[] = [
  { id: 'low', label: 'Low' },
  { id: 'medium', label: 'Medium' },
  { id: 'high', label: 'High' },
];

export function SettingsPanel() {
  const { state, setMouseSensitivity, updateSettings } = useGameStore();

  return (
    <div
      style={{
        background: 'rgba(255,255,255,0.04)',
        border: '1px solid rgba(255,255,255,0.1)',
        borderRadius: 12,
        padding: 12,
        display: 'flex',
        flexDirection: 'column',
        gap: 10,
      }}
    >
      <div style={{ fontSize: 12, color: 'var(--text-muted)', fontWeight: 700 }}>
        ⚙ Game Settings
      </div>

      {/* Graphics Quality */}
      <div>
        <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 5 }}>
          Graphics Quality
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 6 }}>
          {GRAPHICS_OPTIONS.map((opt) => {
            const active = state.settings.graphicsQuality === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => updateSettings({ graphicsQuality: opt.id })}
                style={{
                  padding: '6px 8px',
                  borderRadius: 8,
                  fontSize: 12,
                  fontWeight: 600,
                  border: active
                    ? '1px solid rgba(245, 185, 66, 0.8)'
                    : '1px solid rgba(255,255,255,0.12)',
                  background: active ? 'rgba(245, 185, 66, 0.2)' : 'rgba(255,255,255,0.05)',
                  color: active ? '#fde68a' : 'var(--text-main)',
                }}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Sound Effects Volume */}
      <div>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            fontSize: 11,
            color: 'var(--text-muted)',
            marginBottom: 4,
          }}
        >
          <span>Sound Effects &amp; Ambience</span>
          <span className="mono" style={{ color: 'var(--text-main)' }}>
            {Math.round(state.settings.soundVolume * 100)}%
          </span>
        </div>
        <input
          aria-label="Sound Effects Volume"
          type="range"
          min={0}
          max={1}
          step={0.05}
          value={state.settings.soundVolume}
          onChange={(e) => updateSettings({ soundVolume: Number(e.target.value) })}
          style={{ width: '100%', accentColor: '#f5b942' }}
        />
      </div>

      {/* Ambient Music Volume */}
      <div>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            fontSize: 11,
            color: 'var(--text-muted)',
            marginBottom: 4,
          }}
        >
          <span>Ambient Music Volume</span>
          <span className="mono" style={{ color: 'var(--text-main)' }}>
            {Math.round(state.settings.musicVolume * 100)}%
          </span>
        </div>
        <input
          aria-label="Ambient Music Volume"
          type="range"
          min={0}
          max={1}
          step={0.05}
          value={state.settings.musicVolume}
          onChange={(e) => updateSettings({ musicVolume: Number(e.target.value) })}
          style={{ width: '100%', accentColor: '#f5b942' }}
        />
      </div>

      {/* Camera Sensitivity */}
      <div>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            fontSize: 11,
            color: 'var(--text-muted)',
            marginBottom: 4,
          }}
        >
          <span>Camera Sensitivity</span>
          <span className="mono" style={{ color: 'var(--text-main)' }}>
            {state.settings.cameraSensitivity.toFixed(1)}x
          </span>
        </div>
        <input
          aria-label="Camera Sensitivity"
          type="range"
          min={0.4}
          max={2.0}
          step={0.1}
          value={state.settings.cameraSensitivity}
          onChange={(e) => {
            playUiSound('click');
            setMouseSensitivity(Number(e.target.value));
          }}
          style={{ width: '100%', accentColor: '#f5b942' }}
        />
      </div>

      {/* Rain & Controls Toggles */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
        <button
          type="button"
          onClick={() => updateSettings({ rainEffectsEnabled: !state.settings.rainEffectsEnabled })}
          style={{
            padding: '7px 6px',
            borderRadius: 8,
            fontSize: 11,
            fontWeight: 600,
            border: state.settings.rainEffectsEnabled
              ? '1px solid rgba(96, 165, 250, 0.7)'
              : '1px solid rgba(255,255,255,0.12)',
            background: state.settings.rainEffectsEnabled
              ? 'rgba(59, 130, 246, 0.22)'
              : 'rgba(255,255,255,0.05)',
            color: 'var(--text-main)',
          }}
        >
          🌧 Rain: {state.settings.rainEffectsEnabled ? 'ON' : 'OFF'}
        </button>
        <button
          type="button"
          onClick={() => updateSettings({ invertCameraY: !state.settings.invertCameraY })}
          style={{
            padding: '7px 6px',
            borderRadius: 8,
            fontSize: 11,
            fontWeight: 600,
            border: state.settings.invertCameraY
              ? '1px solid rgba(245, 185, 66, 0.75)'
              : '1px solid rgba(255,255,255,0.12)',
            background: state.settings.invertCameraY
              ? 'rgba(245, 185, 66, 0.2)'
              : 'rgba(255,255,255,0.05)',
            color: 'var(--text-main)',
          }}
        >
          ↕ Invert Y: {state.settings.invertCameraY ? 'ON' : 'OFF'}
        </button>
        <button
          type="button"
          onClick={() => updateSettings({ sprintToggle: !state.settings.sprintToggle })}
          style={{
            padding: '7px 6px',
            borderRadius: 8,
            fontSize: 11,
            fontWeight: 600,
            border: state.settings.sprintToggle
              ? '1px solid rgba(245, 185, 66, 0.75)'
              : '1px solid rgba(255,255,255,0.12)',
            background: state.settings.sprintToggle
              ? 'rgba(245, 185, 66, 0.2)'
              : 'rgba(255,255,255,0.05)',
            color: 'var(--text-main)',
          }}
        >
          🏃 Shift: {state.settings.sprintToggle ? 'Toggle' : 'Hold'}
        </button>
        <button
          type="button"
          onClick={() => {
            const cur = state.settings.touchControls ?? 'auto';
            const next = cur === 'auto' ? 'on' : cur === 'on' ? 'off' : 'auto';
            playUiSound('click');
            updateSettings({ touchControls: next });
          }}
          style={{
            padding: '7px 6px',
            borderRadius: 8,
            fontSize: 11,
            fontWeight: 600,
            border:
              state.settings.touchControls === 'on'
                ? '1px solid rgba(72, 199, 116, 0.75)'
                : '1px solid rgba(255,255,255,0.12)',
            background:
              state.settings.touchControls === 'on'
                ? 'rgba(72, 199, 116, 0.2)'
                : 'rgba(255,255,255,0.05)',
            color: 'var(--text-main)',
          }}
        >
          📱 Touch UI: {(state.settings.touchControls ?? 'auto').toUpperCase()}
        </button>
      </div>
    </div>
  );
}
