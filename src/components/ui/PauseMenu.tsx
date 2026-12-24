import { useRef, useState, type ChangeEvent } from 'react';
import { KAVALA_TITLES } from '../../data/titles';
import { useGameStore } from '../../state/gameStore';
import { useMultiplayer } from '../../state/multiplayerStore';
import { playUiSound } from '../../systems/audio';
import { downloadCloudSave, uploadCloudSave } from '../../systems/cloudSave';
import { isEventActive } from '../../systems/eventManager';
import { readSaveFromStorage } from '../../systems/saveSystem';
import type { WeatherMode } from '../../types/game';
import { SettingsPanel } from './SettingsPanel';

const WEATHER_OPTIONS: readonly { readonly id: WeatherMode; readonly label: string }[] = [
  { id: 'clear', label: '🌤 Clear' },
  { id: 'light_rain', label: '🌦 Light Rain' },
  { id: 'heavy_rain', label: '⛈ Monsoon' },
];

export function PauseMenu() {
  const {
    state,
    setPaused,
    setTimeOfDay,
    setWeather,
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
    openMainMenu,
    openPhotoMode,
    openTutorial,
    openHomeDecor,
    openBusTravel,
    importSaveJson,
    triggerOpeningCinematic,
    pushNotification,
  } = useGameStore();
  const { room, serverUrl, openMultiplayerModal } = useMultiplayer();
  const [confirmingNewGame, setConfirmingNewGame] = useState(false);
  const [cloudBusy, setCloudBusy] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!state.isPaused || state.isMainMenuOpen) return null;

  const handleExportSave = () => {
    saveGameNow();
    const latest = readSaveFromStorage();
    if (latest.status !== 'ok') return;
    const blob = new Blob([JSON.stringify(latest.data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `keralam_save_day${latest.data.dayNumber}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportFile = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        importSaveJson(reader.result);
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleCloudSave = async () => {
    setCloudBusy(true);
    saveGameNow();
    const latest = readSaveFromStorage();
    if (latest.status !== 'ok') {
      setCloudBusy(false);
      return;
    }
    const res = await uploadCloudSave(serverUrl, latest.data);
    setCloudBusy(false);
    if (res.ok) {
      playUiSound('confirm');
      pushNotification('☁ Synced save backup to KERALAM.EXE server!', 'success');
    } else {
      pushNotification(`☁ ${res.error}`, 'info');
    }
  };

  const handleCloudLoad = async () => {
    setCloudBusy(true);
    const res = await downloadCloudSave(serverUrl);
    setCloudBusy(false);
    if (res.ok) {
      importSaveJson(res.rawJson);
    } else {
      pushNotification(`☁ ${res.error}`, 'info');
    }
  };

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

          {/* Portable JSON Backup */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6, marginTop: 8 }}>
            <button
              type="button"
              onClick={handleExportSave}
              style={{
                background: 'rgba(255,255,255,0.06)',
                border: '1px solid rgba(255,255,255,0.16)',
                color: '#d1fae5',
                borderRadius: 8,
                padding: '6px 8px',
                fontSize: 11,
                fontWeight: 600,
              }}
            >
              ⬇ Export Backup (.json)
            </button>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              style={{
                background: 'rgba(255,255,255,0.06)',
                border: '1px solid rgba(255,255,255,0.16)',
                color: '#dbeafe',
                borderRadius: 8,
                padding: '6px 8px',
                fontSize: 11,
                fontWeight: 600,
              }}
            >
              ⬆ Import Save (.json)
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              onChange={handleImportFile}
              style={{ display: 'none' }}
            />
          </div>

          {/* Optional Server Cloud Save Sync (when npm run server is running) */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6, marginTop: 6 }}>
            <button
              type="button"
              disabled={cloudBusy}
              onClick={handleCloudSave}
              style={{
                background: 'rgba(16, 185, 129, 0.14)',
                border: '1px solid rgba(52, 211, 153, 0.35)',
                color: '#a7f3d0',
                borderRadius: 8,
                padding: '6px 8px',
                fontSize: 11,
                fontWeight: 600,
              }}
            >
              {cloudBusy ? 'Syncing...' : '☁ Save to Server'}
            </button>
            <button
              type="button"
              disabled={cloudBusy}
              onClick={handleCloudLoad}
              style={{
                background: 'rgba(59, 130, 246, 0.14)',
                border: '1px solid rgba(96, 165, 250, 0.35)',
                color: '#bfdbfe',
                borderRadius: 8,
                padding: '6px 8px',
                fontSize: 11,
                fontWeight: 600,
              }}
            >
              {cloudBusy ? 'Loading...' : '☁ Load from Server'}
            </button>
          </div>
        </div>

        {/* Game Settings (Graphics, Audio, Rain, Camera & Controls) */}
        <SettingsPanel />

        {/* Quick Feature Shortcuts */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr', gap: 6 }}>
          <button
            type="button"
            onClick={openPhotoMode}
            style={{
              background: 'rgba(245, 185, 66, 0.14)',
              border: '1px solid rgba(245, 185, 66, 0.4)',
              color: '#fde68a',
              borderRadius: 8,
              padding: '7px 6px',
              fontSize: 11,
              fontWeight: 700,
            }}
          >
            📷 Photo [K]
          </button>
          <button
            type="button"
            onClick={openHomeDecor}
            style={{
              background: 'rgba(72, 199, 116, 0.14)',
              border: '1px solid rgba(72, 199, 116, 0.4)',
              color: '#bbf7d0',
              borderRadius: 8,
              padding: '7px 6px',
              fontSize: 11,
              fontWeight: 700,
            }}
          >
            🏡 Home Decor
          </button>
          <button
            type="button"
            onClick={openBusTravel}
            style={{
              background: 'rgba(220, 38, 38, 0.14)',
              border: '1px solid rgba(248, 113, 113, 0.4)',
              color: '#fecaca',
              borderRadius: 8,
              padding: '7px 6px',
              fontSize: 11,
              fontWeight: 700,
            }}
          >
            🚌 KSRTC Bus
          </button>
          <button
            type="button"
            onClick={openTutorial}
            style={{
              background: 'rgba(59, 130, 246, 0.14)',
              border: '1px solid rgba(147, 197, 253, 0.4)',
              color: '#dbeafe',
              borderRadius: 8,
              padding: '7px 6px',
              fontSize: 11,
              fontWeight: 700,
            }}
          >
            📖 Guide
          </button>
        </div>

        <button
          type="button"
          onClick={triggerOpeningCinematic}
          style={{
            background: 'rgba(245, 185, 66, 0.12)',
            border: '1px solid rgba(245, 185, 66, 0.35)',
            color: '#fde68a',
            borderRadius: 9,
            padding: '7px 10px',
            fontSize: 12,
            fontWeight: 700,
          }}
        >
          🎬 Watch Opening Vellimala Scene
        </button>

        {/* Multiplayer Co-op Shortcut */}
        <button
          type="button"
          onClick={() => {
            setPaused(false);
            openMultiplayerModal();
          }}
          style={{
            background: 'rgba(59, 130, 246, 0.2)',
            border: '1px solid rgba(147, 197, 253, 0.45)',
            color: '#dbeafe',
            borderRadius: 10,
            padding: '10px 12px',
            fontSize: 13,
            fontWeight: 700,
          }}
        >
          {room
            ? `🟢 Multiplayer Room ${room.roomCode} (${room.players.length}/4)`
            : '🌐 Open 2–4 Player Multiplayer Lobby [M]'}
        </button>

        {/* Real Utility Actions */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8 }}>
          <button
            type="button"
            onClick={() => {
              playUiSound('click');
              resetPlayerPosition();
            }}
            style={{
              background: 'rgba(255,255,255,0.06)',
              border: '1px solid rgba(255,255,255,0.16)',
              color: 'var(--text-main)',
              borderRadius: 10,
              padding: '9px 10px',
              fontSize: 12,
              fontWeight: 600,
            }}
          >
            Return to Junction
          </button>
          <button
            type="button"
            onClick={() => {
              playUiSound('click');
              resetMission();
            }}
            style={{
              background: 'rgba(201, 93, 55, 0.2)',
              border: '1px solid rgba(201, 93, 55, 0.5)',
              color: '#ffd6c7',
              borderRadius: 10,
              padding: '9px 10px',
              fontSize: 12,
              fontWeight: 600,
            }}
          >
            Restart Mission
          </button>
          <button
            type="button"
            onClick={openMainMenu}
            style={{
              background: 'rgba(59, 130, 246, 0.18)',
              border: '1px solid rgba(147, 197, 253, 0.4)',
              color: '#dbeafe',
              borderRadius: 10,
              padding: '9px 10px',
              fontSize: 12,
              fontWeight: 600,
            }}
          >
            🏠 Main Menu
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
