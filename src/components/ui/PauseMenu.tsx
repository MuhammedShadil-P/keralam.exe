import { useState } from 'react';
import { KAVALA_TITLES } from '../../data/titles';
import { useGameStore } from '../../state/gameStore';
import { isEventActive } from '../../systems/eventManager';
import type { GraphicsQuality, WeatherMode } from '../../types/game';

const WEATHER_OPTIONS: readonly { readonly id: WeatherMode; readonly label: string }[] = [
  { id: 'clear', label: '🌤 Clear' },
  { id: 'light_rain', label: '🌦 Light Rain' },
  { id: 'heavy_rain', label: '⛈ Monsoon' },
];

const GRAPHICS_OPTIONS: readonly { readonly id: GraphicsQuality; readonly label: string }[] = [
  { id: 'low', label: 'Low' },
  { id: 'medium', label: 'Medium' },
  { id: 'high', label: 'High' },
];

export function PauseMenu() {
  const {
    state,
    setPaused,
    setTimeOfDay,
    setWeather,
    setMouseSensitivity,
    setActiveTitle,
    setShowTitleAbovePlayer,
    triggerEventDebug,
    stopEventDebug,
    toggleAutoEvents,
    triggerCrowAttack,
    resetPlayerPosition,
    resetMission,
    saveGameNow,
    continueSavedGame,
    startNewGame,
    updateSettings,
  } = useGameStore();
  const [confirmingNewGame, setConfirmingNewGame] = useState(false);

  if (!state.isPaused) return null;

  const isPowerCutActive = isEventActive(state.eventManager, 'power_cut');
  const isBusActive = isEventActive(state.eventManager, 'ksrtc_bus');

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
          maxWidth: 480,
          maxHeight: '90vh',
          overflowY: 'auto',
          background: 'rgba(17, 27, 21, 0.96)',
          border: '1px solid var(--panel-border)',
          borderRadius: 18,
          padding: 22,
          boxShadow: '0 24px 60px rgba(0,0,0,0.6)',
          display: 'flex',
          flexDirection: 'column',
          gap: 12,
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
            KERALAM.EXE — Kavala Town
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
          Resume Town Walk
        </button>

        {/* Kavala Titles Selector */}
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
              alignItems: 'center',
              marginBottom: 8,
            }}
          >
            <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>
              Kavala Titles ({state.unlockedTitleIds.length}/{KAVALA_TITLES.length})
            </span>
            <button
              type="button"
              onClick={() => setShowTitleAbovePlayer(!state.showTitleAbovePlayer)}
              style={{
                background: 'rgba(255,255,255,0.06)',
                border: '1px solid rgba(255,255,255,0.16)',
                color: 'var(--text-main)',
                borderRadius: 6,
                padding: '3px 8px',
                fontSize: 11,
              }}
            >
              Overhead Badge: {state.showTitleAbovePlayer ? 'ON' : 'OFF'}
            </button>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
            {KAVALA_TITLES.map((title) => {
              const unlocked = state.unlockedTitleIds.includes(title.id);
              const selected = state.activeTitleId === title.id;
              return (
                <button
                  key={title.id}
                  type="button"
                  disabled={!unlocked}
                  title={title.requirementText}
                  onClick={() => setActiveTitle(selected ? null : title.id)}
                  style={{
                    padding: '6px 8px',
                    borderRadius: 8,
                    textAlign: 'left',
                    border: selected
                      ? '1px solid var(--accent-gold)'
                      : '1px solid rgba(255,255,255,0.12)',
                    background: selected
                      ? 'rgba(245, 185, 66, 0.2)'
                      : unlocked
                        ? 'rgba(72, 199, 116, 0.1)'
                        : 'rgba(255,255,255,0.02)',
                    color: unlocked ? 'var(--text-main)' : 'rgba(255,255,255,0.35)',
                    fontSize: 12,
                    cursor: unlocked ? 'pointer' : 'not-allowed',
                  }}
                >
                  <div style={{ fontWeight: 700 }}>
                    {unlocked ? '★ ' : '🔒 '}
                    {title.label}
                  </div>
                  <div style={{ fontSize: 10, opacity: 0.78 }}>{title.requirementText}</div>
                </button>
              );
            })}
          </div>
        </div>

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
            Lighting / Time of Day [T]
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8 }}>
            <button
              type="button"
              onClick={() => setTimeOfDay('day')}
              style={{
                padding: '8px 6px',
                borderRadius: 8,
                border:
                  state.timeOfDay === 'day'
                    ? '1px solid var(--accent-gold)'
                    : '1px solid rgba(255,255,255,0.14)',
                background:
                  state.timeOfDay === 'day' ? 'rgba(245, 185, 66, 0.2)' : 'transparent',
                color: 'var(--text-main)',
                fontSize: 12,
                fontWeight: 600,
              }}
            >
              ☀ Morning
            </button>
            <button
              type="button"
              onClick={() => setTimeOfDay('evening')}
              style={{
                padding: '8px 6px',
                borderRadius: 8,
                border:
                  state.timeOfDay === 'evening'
                    ? '1px solid var(--accent-gold)'
                    : '1px solid rgba(255,255,255,0.14)',
                background:
                  state.timeOfDay === 'evening' ? 'rgba(245, 185, 66, 0.2)' : 'transparent',
                color: 'var(--text-main)',
                fontSize: 12,
                fontWeight: 600,
              }}
            >
              🌇 Evening
            </button>
            <button
              type="button"
              onClick={() => setTimeOfDay('night')}
              style={{
                padding: '8px 6px',
                borderRadius: 8,
                border:
                  state.timeOfDay === 'night'
                    ? '1px solid var(--accent-gold)'
                    : '1px solid rgba(255,255,255,0.14)',
                background:
                  state.timeOfDay === 'night' ? 'rgba(245, 185, 66, 0.2)' : 'transparent',
                color: 'var(--text-main)',
                fontSize: 12,
                fontWeight: 600,
              }}
            >
              🌙 Night
            </button>
          </div>
        </div>

        {/* Weather Preset */}
        <div
          style={{
            background: 'rgba(255,255,255,0.04)',
            border: '1px solid rgba(255,255,255,0.1)',
            borderRadius: 12,
            padding: 12,
          }}
        >
          <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 8 }}>
            Kerala Weather [R]
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8 }}>
            {WEATHER_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setWeather(opt.id)}
                style={{
                  padding: '8px 6px',
                  borderRadius: 8,
                  border:
                    state.weather === opt.id
                      ? '1px solid var(--accent-gold)'
                      : '1px solid rgba(255,255,255,0.14)',
                  background:
                    state.weather === opt.id ? 'rgba(245, 185, 66, 0.2)' : 'transparent',
                  color: 'var(--text-main)',
                  fontSize: 12,
                  fontWeight: 600,
                }}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {/* Environmental Events (Debug Triggers) */}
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
              alignItems: 'center',
              marginBottom: 8,
            }}
          >
            <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>
              Environmental Events (Debug)
            </span>
            <button
              type="button"
              onClick={toggleAutoEvents}
              style={{
                background: 'rgba(255,255,255,0.06)',
                border: '1px solid rgba(255,255,255,0.16)',
                color: 'var(--text-main)',
                borderRadius: 6,
                padding: '3px 8px',
                fontSize: 11,
              }}
            >
              Auto-Events: {state.eventManager.autoEventsEnabled ? 'ON' : 'OFF'}
            </button>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
            <button
              type="button"
              onClick={() => triggerEventDebug('ksrtc_bus')}
              style={{
                padding: '8px 10px',
                borderRadius: 8,
                border: '1px solid rgba(245, 185, 66, 0.38)',
                background: isBusActive ? 'rgba(184, 34, 30, 0.3)' : 'rgba(255,255,255,0.05)',
                color: 'var(--text-main)',
                fontSize: 12,
                fontWeight: 600,
              }}
            >
              {isBusActive ? '🚌 Restart KSRTC Bus' : '🚌 Trigger KSRTC Bus'}
            </button>
            <button
              type="button"
              onClick={() =>
                isPowerCutActive
                  ? stopEventDebug('power_cut')
                  : triggerEventDebug('power_cut')
              }
              style={{
                padding: '8px 10px',
                borderRadius: 8,
                border: '1px solid rgba(255, 157, 59, 0.45)',
                background: isPowerCutActive
                  ? 'rgba(72, 199, 116, 0.22)'
                  : 'rgba(255, 157, 59, 0.16)',
                color: 'var(--text-main)',
                fontSize: 12,
                fontWeight: 600,
              }}
            >
              {isPowerCutActive ? '💡 Restore Electricity' : '⚡ Trigger Power Cut'}
            </button>
          </div>
          <button
            type="button"
            onClick={() => triggerCrowAttack(true)}
            style={{
              marginTop: 8,
              width: '100%',
              padding: '8px 10px',
              borderRadius: 8,
              border: '1px solid rgba(196, 181, 253, 0.4)',
              background: 'rgba(139, 92, 246, 0.16)',
              color: 'var(--text-main)',
              fontSize: 12,
              fontWeight: 600,
            }}
          >
            🐦 Trigger Crow Swoop (Snack Defense Test)
          </button>
        </div>

        {/* Local Save System (Browser localStorage) */}
        <div
          style={{
            background: 'rgba(255,255,255,0.04)',
            border: '1px solid rgba(134, 239, 172, 0.25)',
            borderRadius: 12,
            padding: 12,
          }}
        >
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: 8,
            }}
          >
            <div style={{ fontSize: 12, fontWeight: 700, color: '#bbf7d0' }}>
              💾 Local Save (Browser Storage)
            </div>
            <div style={{ fontSize: 10, color: 'var(--text-muted)' }}>
              {state.lastSavedAt
                ? `${state.lastSaveReason === 'manual' ? 'Manual' : 'Checkpoint'} · ${new Date(
                    state.lastSavedAt,
                  ).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`
                : 'No save yet'}
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 6 }}>
            <button
              type="button"
              onClick={saveGameNow}
              style={{
                background: 'rgba(45, 138, 78, 0.28)',
                border: '1px solid rgba(134, 239, 172, 0.5)',
                color: '#ecfdf5',
                borderRadius: 8,
                padding: '8px 8px',
                fontSize: 12,
                fontWeight: 700,
              }}
            >
              💾 Save Game
            </button>
            <button
              type="button"
              disabled={!state.savedGameSummary}
              onClick={continueSavedGame}
              style={{
                background: state.savedGameSummary
                  ? 'rgba(59, 130, 246, 0.22)'
                  : 'rgba(255,255,255,0.03)',
                border: '1px solid rgba(147, 197, 253, 0.35)',
                color: state.savedGameSummary ? '#dbeafe' : 'var(--text-muted)',
                borderRadius: 8,
                padding: '8px 8px',
                fontSize: 12,
                fontWeight: 700,
                opacity: state.savedGameSummary ? 1 : 0.5,
              }}
            >
              ▶ Load Save
            </button>
            <button
              type="button"
              onClick={() => setConfirmingNewGame((prev) => !prev)}
              style={{
                background: 'rgba(201, 93, 55, 0.2)',
                border: '1px solid rgba(201, 93, 55, 0.45)',
                color: '#ffd6c7',
                borderRadius: 8,
                padding: '8px 8px',
                fontSize: 12,
                fontWeight: 700,
              }}
            >
              ✨ New Game
            </button>
          </div>

          {confirmingNewGame && (
            <div
              style={{
                marginTop: 8,
                padding: 10,
                borderRadius: 8,
                background: 'rgba(185, 28, 28, 0.2)',
                border: '1px solid rgba(248, 113, 113, 0.45)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 8,
                fontSize: 11,
              }}
            >
              <span>Erase local save and restart Day 1?</span>
              <div style={{ display: 'flex', gap: 6 }}>
                <button
                  type="button"
                  onClick={() => {
                    setConfirmingNewGame(false);
                    startNewGame();
                  }}
                  style={{
                    background: '#b91c1c',
                    color: '#fff',
                    borderRadius: 6,
                    padding: '4px 8px',
                    fontWeight: 700,
                    fontSize: 11,
                  }}
                >
                  Confirm
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmingNewGame(false)}
                  style={{
                    background: 'rgba(255,255,255,0.1)',
                    color: '#fff',
                    borderRadius: 6,
                    padding: '4px 8px',
                    fontSize: 11,
                  }}
                >
                  Cancel
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Game Settings (Graphics, Audio, Rain, Camera & Controls) */}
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

          {/* Sound Volume */}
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
              <span>Sound Effects Volume</span>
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

          {/* Music Volume */}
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
              onChange={(e) => setMouseSensitivity(Number(e.target.value))}
              style={{ width: '100%', accentColor: '#f5b942' }}
            />
          </div>

          {/* Rain Effects & Controls Toggles */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 6 }}>
            <button
              type="button"
              onClick={() =>
                updateSettings({ rainEffectsEnabled: !state.settings.rainEffectsEnabled })
              }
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
          </div>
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
          Controls: <strong>WASD</strong> Move · <strong>Shift</strong> Sprint (
          {state.settings.sprintToggle ? 'Toggle' : 'Hold'}) · <strong>Space</strong> Jump ·{' '}
          <strong>Mouse</strong> Orbit · <strong>E</strong> Interact · <strong>P</strong> Phone ·{' '}
          <strong>I</strong> Bag · <strong>Q</strong> Quests · <strong>T</strong> Lighting ·{' '}
          <strong>R</strong> Rain
        </div>
      </div>
    </div>
  );
}
