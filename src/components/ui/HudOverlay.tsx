import { useEffect } from 'react';
import { FIRST_MISSION, QUEST_CATEGORY_LABELS, QUEST_MAP } from '../../data/missions';
import { CHAPTER_MAP, computeFestivalReadiness } from '../../data/story';
import { KAVALA_TITLE_MAP } from '../../data/titles';
import { useGameStore } from '../../state/gameStore';
import { useMultiplayer } from '../../state/multiplayerStore';
import { EMOTE_META, type EmoteId } from '../../shared/multiplayerProtocol';
import { isEventActive } from '../../systems/eventManager';
import { derivePhoneMessages } from '../../systems/phoneMessages';
import { getSocialStandingLabel } from '../../systems/reputation';
import type { TimeOfDay, WeatherMode } from '../../types/game';

const TIME_BUTTON_LABELS: Readonly<Record<TimeOfDay, string>> = {
  day: '☀ Day [T]',
  evening: '🌇 Evening [T]',
  night: '🌙 Night [T]',
};

const WEATHER_BUTTON_LABELS: Readonly<Record<WeatherMode, string>> = {
  clear: '🌤 Clear [R]',
  light_rain: '🌦 Light Rain [R]',
  heavy_rain: '⛈ Monsoon [R]',
};

export function HudOverlay() {
  const {
    state,
    interactWith,
    openPhone,
    openMissionsModal,
    openPhotoMode,
    openTutorial,
    toggleBicycle,
    dismissComedyCall,
    togglePaused,
    toggleTimeOfDay,
    cycleWeather,
    dismissNotification,
    dismissReputationPopup,
  } = useGameStore();
  const {
    room,
    connectionStatus,
    isMultiplayerModalOpen,
    isSharedCarromOpen,
    openMultiplayerModal,
    openSharedCarrom,
    interactCoopParcel,
    sendEmote,
  } = useMultiplayer();

  useEffect(() => {
    if (!state.incomingComedyCall) return;
    const id = window.setTimeout(() => dismissComedyCall(), 5500);
    return () => window.clearTimeout(id);
  }, [state.incomingComedyCall, dismissComedyCall]);

  useEffect(() => {
    if (state.notifications.length === 0) return;
    const timers = state.notifications.map((note) =>
      window.setTimeout(() => dismissNotification(note.id), 4200),
    );
    return () => {
      timers.forEach((id) => window.clearTimeout(id));
    };
  }, [state.notifications, dismissNotification]);

  useEffect(() => {
    if (state.reputationPopups.length === 0) return;
    const timers = state.reputationPopups.map((popup) =>
      window.setTimeout(() => dismissReputationPopup(popup.id), 2600),
    );
    return () => {
      timers.forEach((id) => window.clearTimeout(id));
    };
  }, [state.reputationPopups, dismissReputationPopup]);

  const trackedQuest =
    state.trackedQuestId && state.questStates[state.trackedQuestId]?.status === 'active'
      ? QUEST_MAP[state.trackedQuestId] ?? null
      : null;

  const activeMissionTitle = trackedQuest
    ? `${trackedQuest.title} (${QUEST_CATEGORY_LABELS[trackedQuest.category]})`
    : FIRST_MISSION.title;

  const currentObjective =
    state.damageControlStage === 'investigate_speaker'
      ? 'Damage Control: Inspect the Kavala Junction loudspeaker pole [E] to prove your innocence!'
      : state.damageControlStage === 'prove_innocence'
        ? 'Damage Control: Show the crow-feather evidence to Kuttappan or Kunjuettan [E]!'
        : state.missionStage === 'deliver_parcel' && state.droppedParcelPosition !== null
          ? 'Whoops! Pick up your dropped Mystery Parcel nearby [E], then deliver it to Menon House.'
          : state.droppedSnackPosition !== null
            ? 'Ayyo! Kaka dropped your Pazhampori & Fish Parcel nearby — pick it up [E]!'
            : trackedQuest && trackedQuest.id !== 'tea_shop_parcel'
              ? trackedQuest.objective
              : FIRST_MISSION.stageObjectives[state.missionStage];
  const showUi =
    !state.isPaused &&
    !state.isMainMenuOpen &&
    !isMultiplayerModalOpen &&
    !isSharedCarromOpen &&
    state.activeDialogueNodeId === null &&
    !state.isBlackboardOpen &&
    !state.isSittingAtBench &&
    state.activeMiniGame === null &&
    !state.isPhoneOpen &&
    !state.isMissionModalOpen &&
    state.activeShopId === null &&
    !state.isPhotoModeOpen &&
    !state.isTutorialOpen &&
    !state.isCompletionOpen &&
    state.activeCinematic === null;

  if (
    state.isMainMenuOpen ||
    state.isPhotoModeOpen ||
    state.isTutorialOpen ||
    state.isCompletionOpen ||
    state.activeCinematic !== null
  ) {
    return null;
  }

  const activeTitle = state.activeTitleId ? KAVALA_TITLE_MAP[state.activeTitleId] : null;
  const standingLabel = getSocialStandingLabel({
    reputation: state.reputation,
    fame: state.fame,
    gossip: state.gossip,
  });

  const busRemaining = Math.ceil(state.eventManager.activeEvents.ksrtc_bus ?? 0);
  const powerCutRemaining = Math.ceil(state.eventManager.activeEvents.power_cut ?? 0);
  const isBusActive = isEventActive(state.eventManager, 'ksrtc_bus');
  const isPowerCutActive = isEventActive(state.eventManager, 'power_cut');
  const isWet = state.playerWetSeconds > 0;
  const phoneMsgCount = derivePhoneMessages({
    dayNumber: state.dayNumber,
    timeOfDay: state.timeOfDay,
    weather: state.weather,
    missionStage: state.missionStage,
    damageControlStage: state.damageControlStage,
    hasDroppedParcel: state.droppedParcelPosition !== null,
    hasDroppedSnack: state.droppedSnackPosition !== null,
    outstandingCredit: state.wallet.outstandingCredit,
    unpaidTeaCount: state.unpaidTeaCount,
    footballGoalsScored: state.footballGoalsScored,
    gossip: state.gossip,
    morningHeadlines: state.morningHeadlines,
    activeEvents: state.eventManager.activeEvents,
    storyChapter: state.worldMemory.storyChapter,
    readingRoomUnlocked: state.worldMemory.readingRoomUnlocked,
  }).length;
  const activeChapterDef = CHAPTER_MAP[state.worldMemory.storyChapter];
  const festivalReadiness = computeFestivalReadiness({
    questStates: state.questStates,
    discoveredLoreCount: state.worldMemory.discoveredLoreIds.length,
    festivalTasksCompleted: state.festivalTasksCompleted,
    carromWins: state.carromWins,
    footballGoalsScored: state.footballGoalsScored,
  });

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
      {/* Top Row: Mission, Location & Unified Social Reputation */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 16 }}>
        {/* Mission, Zone & Inventory Panel */}
        <div
          style={{
            background: 'var(--panel-bg)',
            border: '1px solid var(--panel-border)',
            borderRadius: 12,
            padding: '10px 14px',
            maxWidth: 'min(360px, 31vw)',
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
              VELLIMALA • CH {activeChapterDef.id}
            </span>
            <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--accent-gold)' }}>
              {activeMissionTitle}
            </span>
          </div>
          <div style={{ fontSize: 11, color: '#86efac', fontWeight: 600, marginBottom: 4 }}>
            {activeChapterDef.title} · Archive {state.worldMemory.discoveredLoreIds.length}/4 · Utsava {festivalReadiness}%
          </div>

          <p style={{ fontSize: 14, lineHeight: 1.4, color: 'var(--text-main)' }}>
            {currentObjective}
          </p>

          <div
            style={{
              marginTop: 8,
              paddingTop: 8,
              borderTop: '1px solid rgba(255,255,255,0.1)',
              fontSize: 12,
              color: '#9ad4b0',
              fontWeight: 600,
            }}
          >
            📍 {state.currentZoneName}
          </div>

          <div
            style={{
              marginTop: 6,
              paddingTop: 6,
              borderTop: '1px solid rgba(255,255,255,0.08)',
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

          {(isBusActive || isPowerCutActive || isWet) && (
            <div
              style={{
                marginTop: 8,
                paddingTop: 8,
                borderTop: '1px solid rgba(255,255,255,0.08)',
                display: 'flex',
                flexWrap: 'wrap',
                gap: 6,
                fontSize: 11,
                fontWeight: 700,
              }}
            >
              {isBusActive && (
                <span
                  style={{
                    background: 'rgba(184, 34, 30, 0.28)',
                    border: '1px solid rgba(242, 226, 179, 0.45)',
                    color: '#ffe8b8',
                    padding: '2px 8px',
                    borderRadius: 6,
                  }}
                >
                  🚌 KSRTC Bus ({busRemaining}s)
                </span>
              )}
              {isPowerCutActive && (
                <span
                  style={{
                    background: 'rgba(255, 157, 59, 0.2)',
                    border: '1px solid rgba(255, 157, 59, 0.55)',
                    color: '#ffd194',
                    padding: '2px 8px',
                    borderRadius: 6,
                  }}
                >
                  ⚡ Power Cut ({powerCutRemaining}s)
                </span>
              )}
              {isWet && (
                <span
                  style={{
                    background: 'rgba(111, 179, 210, 0.2)',
                    border: '1px solid rgba(111, 179, 210, 0.55)',
                    color: '#bde7ff',
                    padding: '2px 8px',
                    borderRadius: 6,
                  }}
                >
                  💧 Splashed ({Math.ceil(state.playerWetSeconds)}s)
                </span>
              )}
            </div>
          )}
        </div>

        {/* Center Notifications & Animated Reputation Feedback */}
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

          {state.reputationPopups.map((popup) => (
            <div
              key={popup.id}
              className="rep-pop"
              style={{
                background: 'rgba(18, 30, 23, 0.94)',
                border: '1px solid rgba(245, 185, 66, 0.55)',
                borderRadius: 999,
                padding: '5px 14px',
                fontSize: 12,
                fontWeight: 700,
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                boxShadow: '0 6px 16px rgba(0,0,0,0.4)',
              }}
            >
              <span style={{ color: 'var(--text-muted)' }}>{popup.label}:</span>
              {popup.respectDelta !== 0 && (
                <span style={{ color: popup.respectDelta > 0 ? '#5ce089' : '#ff8a6b' }}>
                  {popup.respectDelta > 0 ? '+' : ''}
                  {popup.respectDelta} Respect
                </span>
              )}
              {popup.fameDelta !== 0 && (
                <span style={{ color: '#ffd257' }}>
                  {popup.fameDelta > 0 ? '+' : ''}
                  {popup.fameDelta} Fame
                </span>
              )}
              {popup.gossipDelta !== 0 && (
                <span style={{ color: popup.gossipDelta > 0 ? '#ff7c5c' : '#80d4ff' }}>
                  {popup.gossipDelta > 0 ? '+' : ''}
                  {popup.gossipDelta} Gossip
                </span>
              )}
            </div>
          ))}
        </div>

        {/* Central Stats, Social Reputation Meters & Action Buttons */}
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
              backdropFilter: 'blur(8px)',
              minWidth: 256,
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
              <div>
                <div style={{ fontSize: 10, textTransform: 'uppercase', color: 'var(--text-muted)' }}>
                  Pattupetti Cash
                </div>
                <div style={{ display: 'flex', alignItems: 'baseline', gap: 6 }}>
                  <div className="mono" style={{ fontSize: 16, fontWeight: 700, color: 'var(--accent-gold)' }}>
                    ₹{state.wallet.currentMoney}
                  </div>
                  {state.wallet.outstandingCredit > 0 && (
                    <span className="mono" style={{ fontSize: 11, fontWeight: 700, color: '#ff8b6e' }}>
                      (Kadam ₹{state.wallet.outstandingCredit})
                    </span>
                  )}
                </div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontSize: 10, textTransform: 'uppercase', color: 'var(--text-muted)' }}>
                  Standing
                </div>
                <div style={{ fontSize: 12, fontWeight: 700, color: '#d7ebe0' }}>
                  {activeTitle ? `★ ${activeTitle.label}` : standingLabel}
                </div>
              </div>
            </div>

            {/* Respect / Fame / Gossip Progress Meters */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8 }}>
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 10 }}>
                  <span style={{ color: 'var(--text-muted)' }}>Respect</span>
                  <span className="mono" style={{ color: 'var(--accent-green)', fontWeight: 700 }}>
                    {state.reputation}
                  </span>
                </div>
                <div style={{ height: 4, background: 'rgba(255,255,255,0.1)', borderRadius: 2, marginTop: 3 }}>
                  <div
                    style={{
                      height: '100%',
                      width: `${state.reputation}%`,
                      background: '#48c774',
                      borderRadius: 2,
                      transition: 'width 350ms ease',
                    }}
                  />
                </div>
              </div>

              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 10 }}>
                  <span style={{ color: 'var(--text-muted)' }}>Fame</span>
                  <span className="mono" style={{ color: '#ffd257', fontWeight: 700 }}>
                    {state.fame}
                  </span>
                </div>
                <div style={{ height: 4, background: 'rgba(255,255,255,0.1)', borderRadius: 2, marginTop: 3 }}>
                  <div
                    style={{
                      height: '100%',
                      width: `${state.fame}%`,
                      background: '#f5b942',
                      borderRadius: 2,
                      transition: 'width 350ms ease',
                    }}
                  />
                </div>
              </div>

              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 10 }}>
                  <span style={{ color: 'var(--text-muted)' }}>Gossip</span>
                  <span
                    className="mono"
                    style={{
                      color: state.gossip >= 35 ? '#ff7c5c' : '#8fd3f4',
                      fontWeight: 700,
                    }}
                  >
                    {state.gossip}%
                  </span>
                </div>
                <div style={{ height: 4, background: 'rgba(255,255,255,0.1)', borderRadius: 2, marginTop: 3 }}>
                  <div
                    style={{
                      height: '100%',
                      width: `${state.gossip}%`,
                      background: state.gossip >= 35 ? '#ff7c5c' : '#6fb3d2',
                      borderRadius: 2,
                      transition: 'width 350ms ease',
                    }}
                  />
                </div>
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'flex-end', gap: 6 }}>
            <button
              type="button"
              onClick={() => openPhone('menu')}
              style={{
                background: 'var(--panel-bg)',
                border: '1px solid rgba(245, 185, 66, 0.5)',
                color: '#ffd56b',
                borderRadius: 8,
                padding: '6px 10px',
                fontSize: 12,
                fontWeight: 700,
                display: 'flex',
                alignItems: 'center',
                gap: 6,
              }}
            >
              <span>📱 Phone [P]</span>
              {phoneMsgCount > 0 && (
                <span
                  style={{
                    background: '#c9332b',
                    color: '#fff',
                    borderRadius: 999,
                    padding: '0 5px',
                    fontSize: 10,
                    fontWeight: 800,
                  }}
                >
                  {phoneMsgCount}
                </span>
              )}
            </button>
            <button
              type="button"
              onClick={openMissionsModal}
              style={{
                background: 'var(--panel-bg)',
                border: '1px solid rgba(126, 200, 227, 0.5)',
                color: '#bfe8ff',
                borderRadius: 8,
                padding: '6px 10px',
                fontSize: 12,
                fontWeight: 700,
              }}
            >
              📜 Quests [Q]
            </button>
            <button
              type="button"
              onClick={() => openPhone('inventory')}
              style={{
                background: 'var(--panel-bg)',
                border: '1px solid var(--panel-border)',
                color: '#bfe8cf',
                borderRadius: 8,
                padding: '6px 10px',
                fontSize: 12,
                fontWeight: 700,
              }}
            >
              🎒 Bag [I]
            </button>
            <button
              type="button"
              onClick={openPhotoMode}
              style={{
                background: 'var(--panel-bg)',
                border: '1px solid var(--panel-border)',
                color: '#fde68a',
                borderRadius: 8,
                padding: '6px 10px',
                fontSize: 12,
                fontWeight: 700,
              }}
            >
              📷 [K]
            </button>
            <button
              type="button"
              onClick={openTutorial}
              style={{
                background: 'var(--panel-bg)',
                border: '1px solid var(--panel-border)',
                color: '#dbeafe',
                borderRadius: 8,
                padding: '6px 9px',
                fontSize: 12,
                fontWeight: 700,
              }}
            >
              ❓
            </button>
            {state.worldMemory.hasBicycle && (
              <button
                type="button"
                onClick={toggleBicycle}
                style={{
                  background: state.isRidingBicycle ? 'rgba(45, 138, 78, 0.85)' : 'var(--panel-bg)',
                  border: '1px solid rgba(134, 239, 172, 0.5)',
                  color: '#ecfdf5',
                  borderRadius: 8,
                  padding: '6px 9px',
                  fontSize: 12,
                  fontWeight: 700,
                }}
              >
                {state.isRidingBicycle ? '🚲 Riding [B]' : '🚲 Cycle [B]'}
              </button>
            )}
            <button
              type="button"
              onClick={toggleTimeOfDay}
              style={{
                background: 'var(--panel-bg)',
                border: '1px solid var(--panel-border)',
                color: 'var(--text-main)',
                borderRadius: 8,
                padding: '6px 10px',
                fontSize: 12,
                fontWeight: 600,
              }}
            >
              {TIME_BUTTON_LABELS[state.timeOfDay]}
            </button>
            <button
              type="button"
              onClick={cycleWeather}
              style={{
                background: 'var(--panel-bg)',
                border: '1px solid var(--panel-border)',
                color: 'var(--text-main)',
                borderRadius: 8,
                padding: '6px 10px',
                fontSize: 12,
                fontWeight: 600,
              }}
            >
              {WEATHER_BUTTON_LABELS[state.weather]}
            </button>
            <button
              type="button"
              onClick={openMultiplayerModal}
              style={{
                background: 'var(--panel-bg)',
                border:
                  connectionStatus === 'connected'
                    ? '1px solid rgba(72, 199, 116, 0.7)'
                    : '1px solid rgba(147, 197, 253, 0.45)',
                color: connectionStatus === 'connected' ? '#86efac' : '#dbeafe',
                borderRadius: 8,
                padding: '6px 10px',
                fontSize: 12,
                fontWeight: 700,
              }}
            >
              {room
                ? `🟢 Co-op ${room.roomCode} (${room.players.length}/4) [M]`
                : '🌐 Multi [M]'}
            </button>
            <button
              type="button"
              onClick={togglePaused}
              style={{
                background: 'var(--panel-bg)',
                border: '1px solid var(--panel-border)',
                color: 'var(--text-main)',
                borderRadius: 8,
                padding: '6px 10px',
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
          {room && (
            <div
              style={{
                pointerEvents: 'auto',
                display: 'flex',
                alignItems: 'center',
                gap: 6,
                background: 'rgba(14, 24, 18, 0.86)',
                border: '1px solid rgba(134, 239, 172, 0.35)',
                borderRadius: 999,
                padding: '4px 10px',
                fontSize: 11,
              }}
            >
              <span style={{ color: '#86efac', fontWeight: 700 }}>Emotes:</span>
              {(['wave', 'namaskaram', 'tea_cheers', 'goal_celebrate'] as EmoteId[]).map(
                (eid, idx) => (
                  <button
                    key={eid}
                    type="button"
                    onClick={() => sendEmote(eid)}
                    style={{
                      background: 'rgba(255,255,255,0.08)',
                      border: '1px solid rgba(255,255,255,0.14)',
                      color: '#f6f3e8',
                      borderRadius: 999,
                      padding: '2px 8px',
                      fontSize: 11,
                    }}
                  >
                    {idx + 1} {EMOTE_META[eid].icon}
                  </button>
                ),
              )}
              {room.coopParcel.status === 'carrying' && (
                <span style={{ color: '#f5b942', fontWeight: 700, marginLeft: 4 }}>
                  📦 Crate Tilt {(room.coopParcel.tilt * 57.3).toFixed(0)}°
                </span>
              )}
            </div>
          )}

          {state.nearbyInteractable && (
            <button
              type="button"
              onClick={() => {
                const target = state.nearbyInteractable!;
                if (target.kind === 'coop_parcel' || target.kind === 'coop_delivery') {
                  interactCoopParcel();
                } else if (target.kind === 'carrom_board' && room) {
                  openSharedCarrom();
                } else {
                  interactWith(target);
                }
              }}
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
              padding: '6px 14px',
              fontSize: 12,
              color: 'var(--text-muted)',
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'center',
              maxWidth: 'calc(100vw - 40px)',
              gap: '6px 12px',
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
              <strong style={{ color: 'var(--text-main)' }}>T</strong> Day/Evening
            </span>
            <span>
              <strong style={{ color: 'var(--text-main)' }}>R</strong> Rain
            </span>
            <span>
              <strong style={{ color: 'var(--text-main)' }}>P/I</strong> Phone &amp; Bag
            </span>
          </div>
        </div>
      )}

      {/* Untimely Friend Call Non-Blocking Popup */}
      {state.incomingComedyCall && (
        <div
          style={{
            position: 'fixed',
            right: 20,
            bottom: 84,
            maxWidth: 320,
            background: 'rgba(20, 34, 24, 0.96)',
            border: '2px solid #48c774',
            borderRadius: 14,
            padding: '10px 14px',
            boxShadow: '0 14px 36px rgba(0,0,0,0.55)',
            pointerEvents: 'auto',
            zIndex: 25,
            display: 'flex',
            flexDirection: 'column',
            gap: 4,
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: 12, fontWeight: 800, color: '#7ee8a6' }}>
              📞 Incoming Call: {state.incomingComedyCall.caller}
            </span>
            <button
              type="button"
              onClick={dismissComedyCall}
              style={{
                background: 'rgba(255,255,255,0.1)',
                border: 'none',
                color: '#fff',
                borderRadius: 6,
                padding: '2px 7px',
                fontSize: 10,
              }}
            >
              Dismiss
            </button>
          </div>
          <div style={{ fontSize: 12, color: '#e6f5ec', lineHeight: 1.35 }}>
            {state.incomingComedyCall.message}
          </div>
        </div>
      )}
    </div>
  );
}
