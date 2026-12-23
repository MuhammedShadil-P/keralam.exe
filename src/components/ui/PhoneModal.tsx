import { useCallback, useEffect, useMemo, useState } from 'react';
import { INVENTORY_CATEGORY_LABELS } from '../../data/items';
import { QUEST_MAP } from '../../data/missions';
import { NPCS } from '../../data/npcs';
import { EAVESDROP_CONVERSATIONS, WORLD_COLLECTIBLES } from '../../data/rumors';
import {
  computeFestivalReadiness,
  EARNED_ENDINGS_META,
  evaluateEarnedEnding,
  getNpcFriendshipTier,
  NPC_PROFILE_MAP,
  STORY_LORE_ITEMS,
  VELLIMALA_STORY_CHAPTERS,
  VILLAGE_WITNESS_ACCOUNTS,
} from '../../data/story';
import { KAVALA_TITLES } from '../../data/titles';
import {
  BUS_STOP_POS,
  DELIVERY_DOOR_POS,
  FESTIVAL_GROUND_POS,
  FOOTBALL_GROUND_POS,
  KAVALA_LOUDSPEAKER_POS,
  MARKET_CENTER_POS,
  MENON_HOUSE_POS,
  TEA_SHOP_POS,
  VAYANASHALA_POS,
  resolveTownZone,
} from '../../data/worldData';
import { useGameStore } from '../../state/gameStore';
import { isEventActive } from '../../systems/eventManager';
import { LIVE_NPC_POSITIONS } from '../../systems/npcPositions';
import { derivePhoneMessages } from '../../systems/phoneMessages';
import { generateVillageNewspaper } from '../../systems/rumorEngine';
import { LIVE_PLAYER_POS } from '../../systems/playerPosition';
import { getSocialStandingLabel } from '../../systems/reputation';
import type { InventoryCategory, PhoneAppId } from '../../types/game';

interface AppMenuTile {
  readonly keyNum: string;
  readonly id: Exclude<PhoneAppId, 'menu'>;
  readonly title: string;
  readonly icon: string;
}

const APP_TILES: readonly AppMenuTile[] = [
  { keyNum: '1', id: 'map', title: 'Map', icon: '🗺' },
  { keyNum: '2', id: 'messages', title: 'Messages', icon: '✉' },
  { keyNum: '3', id: 'contacts', title: 'Contacts', icon: '☎' },
  { keyNum: '4', id: 'gossip', title: 'Gossip', icon: '💬' },
  { keyNum: '5', id: 'wallet', title: 'Wallet', icon: '₹' },
  { keyNum: '6', id: 'reputation', title: 'Rep/Title', icon: '★' },
  { keyNum: '7', id: 'events', title: 'Events', icon: '⚡' },
  { keyNum: '8', id: 'inventory', title: 'Bag/Items', icon: '🎒' },
  { keyNum: '9', id: 'album', title: 'Album', icon: '📷' },
];

const APP_HEADERS: Readonly<Record<PhoneAppId, string>> = {
  menu: 'KAVALA MENU',
  map: '1. TOWN MAP',
  messages: '2. MESSAGES',
  contacts: '3. CONTACTS',
  gossip: '4. GOSSIP LOG',
  wallet: '5. PATTUPETTI',
  reputation: '6. REP & TITLES',
  events: '7. LIVE EVENTS',
  inventory: '8. BAG & ITEMS',
  album: '9. PHOTO ALBUM',
};

const MAP_LANDMARKS: readonly {
  readonly id: string;
  readonly label: string;
  readonly short: string;
  readonly pos: readonly [number, number, number];
}[] = [
  { id: 'kavala', label: 'Kavala Junction', short: 'KVL', pos: [0, 0, 0] },
  { id: 'tea', label: "Chandran's Tea Shop", short: 'TEA', pos: TEA_SHOP_POS },
  { id: 'bus', label: 'KSRTC Bus Stop', short: 'BUS', pos: BUS_STOP_POS },
  { id: 'vayanashala', label: 'Vayanashala Reading Room', short: 'VYN', pos: VAYANASHALA_POS },
  { id: 'festival', label: 'Utsava Festival Ground', short: 'FST', pos: FESTIVAL_GROUND_POS },
  { id: 'market', label: 'Chanthapadi Market', short: 'MKT', pos: MARKET_CENTER_POS },
  { id: 'football', label: 'Panchayat Football Ground', short: 'FTB', pos: FOOTBALL_GROUND_POS },
  { id: 'menon', label: 'Menon House (Delivery)', short: 'MNN', pos: MENON_HOUSE_POS },
  { id: 'canal', label: 'Canal & Main Bridge', short: 'CNL', pos: [-34, 0, 0] },
];

type CategoryFilter = 'all' | InventoryCategory;

const FILTER_OPTIONS: readonly { readonly id: CategoryFilter; readonly label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'parcel', label: 'Parcels' },
  { id: 'snack', label: 'Tea/Snack' },
  { id: 'collectible', label: 'Collect' },
  { id: 'mission', label: 'Mission' },
  { id: 'festival', label: 'Festival' },
  { id: 'cosmetic', label: 'Cosmetic' },
];

export function PhoneModal() {
  const {
    state,
    closePhone,
    setPhoneTab,
    repayCredit,
    useInventoryItem,
    setActiveTitle,
    setShowTitleAbovePlayer,
    openPhotoMode,
    deletePhoto,
    replayChapterIntro,
    replayFlashback,
    solveEvidenceComparison,
  } = useGameStore();

  const [selectedMessageId, setSelectedMessageId] = useState<string | null>(null);
  const [selectedContactId, setSelectedContactId] = useState<string | null>(null);
  const [contactPingReply, setContactPingReply] = useState<string | null>(null);
  const [selectedMapPinId, setSelectedMapPinId] = useState<string>('kavala');
  const [inventoryFilter, setInventoryFilter] = useState<CategoryFilter>('all');
  const [gossipSubTab, setGossipSubTab] = useState<'rumors' | 'journal' | 'newspaper'>('journal');
  const [deduceMsg, setDeduceMsg] = useState<string | null>(null);
  const [pressedKey, setPressedKey] = useState<string | null>(null);

  const isPhoneVisible = state.isPhoneOpen && !state.isPaused && state.activeMiniGame === null;
  const activeTab = state.activePhoneTab;

  const messages = useMemo(
    () =>
      derivePhoneMessages({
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
      }),
    [
      state.dayNumber,
      state.timeOfDay,
      state.weather,
      state.missionStage,
      state.damageControlStage,
      state.droppedParcelPosition,
      state.droppedSnackPosition,
      state.wallet.outstandingCredit,
      state.unpaidTeaCount,
      state.footballGoalsScored,
      state.gossip,
      state.morningHeadlines,
      state.eventManager.activeEvents,
      state.worldMemory.storyChapter,
      state.worldMemory.readingRoomUnlocked,
    ],
  );

  const openApp = useCallback(
    (appId: PhoneAppId) => {
      setSelectedMessageId(null);
      setSelectedContactId(null);
      setContactPingReply(null);
      setPhoneTab(appId);
    },
    [setPhoneTab],
  );

  const handleBackKey = useCallback(() => {
    if (activeTab === 'messages' && selectedMessageId !== null) {
      setSelectedMessageId(null);
      return;
    }
    if (activeTab === 'contacts' && selectedContactId !== null) {
      setSelectedContactId(null);
      setContactPingReply(null);
      return;
    }
    if (activeTab !== 'menu') {
      openApp('menu');
      return;
    }
    closePhone();
  }, [activeTab, selectedMessageId, selectedContactId, openApp, closePhone]);

  const flashKey = useCallback((k: string) => {
    setPressedKey(k);
    window.setTimeout(() => setPressedKey((cur) => (cur === k ? null : cur)), 140);
  }, []);

  // Keypad keyboard shortcuts when retro phone is open
  useEffect(() => {
    if (!isPhoneVisible) return;

    const onKeyDown = (e: KeyboardEvent) => {
      const code = e.code;
      const digitMap: Readonly<Record<string, PhoneAppId>> = {
        Digit1: 'map',
        Numpad1: 'map',
        Digit2: 'messages',
        Numpad2: 'messages',
        Digit3: 'contacts',
        Numpad3: 'contacts',
        Digit4: 'gossip',
        Numpad4: 'gossip',
        Digit5: 'wallet',
        Numpad5: 'wallet',
        Digit6: 'reputation',
        Numpad6: 'reputation',
        Digit7: 'events',
        Numpad7: 'events',
        Digit8: 'inventory',
        Numpad8: 'inventory',
        Digit9: 'album',
        Numpad9: 'album',
      };

      const targetApp = digitMap[code];
      if (targetApp) {
        e.preventDefault();
        flashKey(code.replace('Digit', '').replace('Numpad', ''));
        openApp(targetApp);
        return;
      }

      if (code === 'Digit0' || code === 'Numpad0') {
        e.preventDefault();
        flashKey('0');
        openApp('menu');
        return;
      }

      if (code === 'Backspace') {
        e.preventDefault();
        flashKey('back');
        handleBackKey();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isPhoneVisible, openApp, handleBackKey, flashKey]);

  if (!isPhoneVisible) {
    return null;
  }

  const { wallet } = state;
  const isPowerCut = isEventActive(state.eventManager, 'power_cut');
  const isBusActive = isEventActive(state.eventManager, 'ksrtc_bus');
  const busRemaining = Math.ceil(state.eventManager.activeEvents.ksrtc_bus ?? 0);
  const powerRemaining = Math.ceil(state.eventManager.activeEvents.power_cut ?? 0);
  const timeWord =
    state.timeOfDay === 'day' ? 'Morning' : state.timeOfDay === 'evening' ? 'Evening' : 'Night';

  const selectedMessage = messages.find((m) => m.id === selectedMessageId) ?? null;
  const selectedContact = NPCS.find((n) => n.id === selectedContactId) ?? null;
  const selectedLandmark =
    MAP_LANDMARKS.find((l) => l.id === selectedMapPinId) ?? MAP_LANDMARKS[0]!;
  const selectedLandmarkDist = Math.round(
    Math.hypot(
      selectedLandmark.pos[0] - LIVE_PLAYER_POS.x,
      selectedLandmark.pos[2] - LIVE_PLAYER_POS.z,
    ),
  );

  // Determine objective waypoint pin for Map app
  const objectiveWaypoint: { readonly label: string; readonly pos: readonly [number, number, number] } | null =
    state.damageControlStage === 'investigate_speaker'
      ? { label: 'Loudspeaker Pole [E]', pos: KAVALA_LOUDSPEAKER_POS }
      : state.missionStage === 'deliver_parcel'
        ? state.droppedParcelPosition
          ? { label: 'Dropped Parcel [E]', pos: state.droppedParcelPosition }
          : { label: 'Menon House Gate [E]', pos: DELIVERY_DOOR_POS }
        : state.missionStage === 'collect_parcel'
          ? { label: 'Chaya Kada Parcel [E]', pos: [10.8, 0, -6.4] }
          : null;

  const filteredItems =
    inventoryFilter === 'all'
      ? state.inventory
      : state.inventory.filter((item) => item.category === inventoryFilter);

  const lcdDark = '#152210';
  const lcdMid = '#2c4220';
  const lcdBgLight = '#b1cb80';

  const triggerContactPing = (npcId: string, npcName: string) => {
    const livePos = LIVE_NPC_POSITIONS.get(npcId);
    const zone = livePos ? resolveTownZone(livePos.x, livePos.z) : 'Kavala Town';
    if (npcId === 'npc_chandran' && wallet.outstandingCredit > 0) {
      setContactPingReply(
        `Chandrettan: "Still pouring chaya! Remember your ₹${wallet.outstandingCredit} Kadam tab when you swing by ${zone}."`,
      );
      return;
    }
    if (isPowerCut) {
      setContactPingReply(
        `${npcName}: "Line's down in ${zone}! Using phone torch—meet near the tea shop lamp!"`,
      );
      return;
    }
    if (state.weather === 'heavy_rain') {
      setContactPingReply(
        `${npcName}: "Pouring cats & dogs around ${zone}! Watch the mossy patches!"`,
      );
      return;
    }
    setContactPingReply(`${npcName}: "All quiet right now near ${zone}. Catch you around Kavala!"`);
  };

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(5, 9, 7, 0.72)',
        backdropFilter: 'blur(5px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 12,
        zIndex: 34,
      }}
    >
      {/* Outer Rubberized Slate-Navy Candybar Bumper (Original Fictional Kavala 3310 Design) */}
      <div
        role="dialog"
        aria-label="Kavala Retro Keypad Phone"
        className="phone-handset-in"
        style={{
          width: '100%',
          maxWidth: 416,
          maxHeight: '95vh',
          background: 'linear-gradient(155deg, #2b3852 0%, #192234 55%, #111724 100%)',
          borderRadius: 42,
          padding: 10,
          boxShadow:
            '0 28px 70px rgba(0,0,0,0.82), inset 0 2px 3px rgba(255,255,255,0.2), inset 0 -4px 8px rgba(0,0,0,0.6)',
          border: '2px solid #3a4a6b',
          position: 'relative',
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        {/* Subtle White Lower Bumper Edge Accents (inspired by reference handset) */}
        <div
          style={{
            position: 'absolute',
            left: 5,
            bottom: 58,
            width: 4,
            height: 76,
            borderRadius: 4,
            background: 'rgba(235, 240, 248, 0.7)',
            pointerEvents: 'none',
          }}
        />
        <div
          style={{
            position: 'absolute',
            right: 5,
            bottom: 58,
            width: 4,
            height: 76,
            borderRadius: 4,
            background: 'rgba(235, 240, 248, 0.7)',
            pointerEvents: 'none',
          }}
        />

        {/* Matte Cool-Silver Inner Faceplate */}
        <div
          style={{
            background: 'linear-gradient(180deg, #e5e8ed 0%, #cfd5dd 62%, #bfc6d0 100%)',
            borderRadius: 34,
            padding: '10px 14px 12px',
            boxShadow: 'inset 0 2px 4px rgba(255,255,255,0.85), inset 0 -2px 5px rgba(0,0,0,0.2)',
            display: 'flex',
            flexDirection: 'column',
            gap: 8,
          }}
        >
          {/* 3-Slot Earpiece Grille & Original Fictional Brand */}
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
            <div style={{ display: 'flex', gap: 5 }}>
              {[0, 1, 2].map((slot) => (
                <span
                  key={slot}
                  style={{
                    width: 11,
                    height: 3.5,
                    borderRadius: 2,
                    background: '#384152',
                    boxShadow: 'inset 0 1px 1px rgba(0,0,0,0.8)',
                  }}
                />
              ))}
            </div>
            <div
              className="mono"
              style={{
                fontSize: 10,
                fontWeight: 700,
                letterSpacing: '0.24em',
                color: '#3c4657',
                textShadow: '0 1px 0 rgba(255,255,255,0.75)',
              }}
            >
              KAVALA 3310
            </div>
          </div>

          {/* Recessed Beveled Screen Frame + Dark Inner Gasket */}
          <div
            style={{
              background: '#959da9',
              padding: 4,
              borderRadius: 14,
              boxShadow: 'inset 0 2px 5px rgba(0,0,0,0.45), 0 1px 0 rgba(255,255,255,0.8)',
            }}
          >
            <div
              style={{
                background: '#222b26',
                padding: 3,
                borderRadius: 11,
              }}
            >
              {/* Backlit Olive-Lime Monochrome Dot-Matrix LCD */}
              <div
                style={{
                  backgroundImage:
                    'linear-gradient(180deg, #a7c375 0%, #92b15f 100%), repeating-linear-gradient(0deg, rgba(21,34,16,0.03) 0px, rgba(21,34,16,0.03) 1px, transparent 1px, transparent 3px)',
                  borderRadius: 8,
                  padding: '6px 8px 5px',
                  color: lcdDark,
                  boxShadow: 'inset 0 2px 8px rgba(21, 34, 16, 0.25)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 6,
                }}
              >
                {/* LCD Top Status Bar (Signal + App Title + Battery) */}
                <div
                  className="mono"
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    borderBottom: `2px solid ${lcdDark}`,
                    paddingBottom: 4,
                    fontSize: 10,
                    fontWeight: 700,
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'flex-end', gap: 1.5 }} title="Signal">
                    {[4, 6, 8, 10].map((h, i) => (
                      <span
                        key={i}
                        style={{
                          width: 2.5,
                          height: h,
                          background: isPowerCut && i > 0 ? 'rgba(21,34,16,0.22)' : lcdDark,
                        }}
                      />
                    ))}
                  </div>
                  <span style={{ letterSpacing: '0.04em' }}>{APP_HEADERS[activeTab]}</span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                    <span>D{state.dayNumber}</span>
                    <span
                      style={{
                        border: `1.5px solid ${lcdDark}`,
                        padding: '1px 2px',
                        fontSize: 8,
                        lineHeight: 1,
                      }}
                    >
                      ■■■
                    </span>
                  </div>
                </div>

                {/* Scrollable LCD Screen Body */}
                <div
                  key={`${activeTab}-${selectedMessageId ?? ''}-${selectedContactId ?? ''}`}
                  className="lcd-screen-in lcd-scroll"
                  style={{
                    height: 286,
                    overflowY: 'auto',
                    paddingRight: 2,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 6,
                  }}
                >
                  {/* HOME MENU */}
                  {activeTab === 'menu' && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                      <div
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          fontSize: 11,
                          fontWeight: 700,
                          background: 'rgba(21, 34, 16, 0.1)',
                          padding: '4px 7px',
                          borderRadius: 4,
                        }}
                      >
                        <span>
                          {timeWord} • ₹{wallet.currentMoney}
                          {wallet.outstandingCredit > 0 ? ` (Kdm ₹${wallet.outstandingCredit})` : ''}
                        </span>
                        <span>{messages.length} SMS</span>
                      </div>

                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 5 }}>
                        {APP_TILES.map((tile) => {
                          let sub = '';
                          if (tile.id === 'messages') sub = `${messages.length} msg`;
                          else if (tile.id === 'contacts') sub = `${NPCS.length} locals`;
                          else if (tile.id === 'gossip') sub = `${state.gossip}%`;
                          else if (tile.id === 'wallet') sub = `₹${wallet.currentMoney}`;
                          else if (tile.id === 'reputation') sub = `R${state.reputation} F${state.fame}`;
                          else if (tile.id === 'events')
                            sub = isPowerCut || isBusActive ? 'LIVE!' : 'Active';
                          else if (tile.id === 'inventory') sub = `${state.inventory.length} item`;
                          else if (tile.id === 'album') sub = `${state.photos.length} pic`;
                          else sub = 'Radar';

                          return (
                            <button
                              key={tile.id}
                              type="button"
                              onClick={() => openApp(tile.id)}
                              style={{
                                background: lcdBgLight,
                                border: `1.5px solid ${lcdDark}`,
                                borderRadius: 6,
                                padding: '7px 8px',
                                color: lcdDark,
                                textAlign: 'left',
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'center',
                              }}
                            >
                              <div>
                                <div style={{ fontSize: 12, fontWeight: 800 }}>
                                  {tile.icon} {tile.keyNum}.{tile.title}
                                </div>
                                <div style={{ fontSize: 10, color: lcdMid, fontWeight: 700 }}>
                                  {sub}
                                </div>
                              </div>
                              <span style={{ fontSize: 11, fontWeight: 800 }}>▸</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* APP 1: TOWN MAP */}
                  {activeTab === 'map' && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                      <svg
                        viewBox="-56 -54 112 108"
                        style={{
                          width: '100%',
                          height: 175,
                          background: lcdBgLight,
                          border: `1.5px solid ${lcdDark}`,
                          borderRadius: 6,
                        }}
                      >
                        {/* Canal Water Strip on West */}
                        <rect x={-39} y={-54} width={10} height={108} fill="rgba(21,34,16,0.2)" />
                        {/* Main Cross Roads */}
                        <line x1={-54} y1={0} x2={54} y2={0} stroke={lcdDark} strokeWidth={2.6} />
                        <line x1={0} y1={-52} x2={0} y2={52} stroke={lcdDark} strokeWidth={2.6} />
                        <line x1={23} y1={-40} x2={23} y2={34} stroke={lcdMid} strokeWidth={1.6} />
                        <line x1={-20} y1={-25} x2={36} y2={-25} stroke={lcdMid} strokeWidth={1.5} />

                        {/* 9 Town Landmarks */}
                        {MAP_LANDMARKS.map((lm) => {
                          const isSelected = lm.id === selectedMapPinId;
                          return (
                            <g
                              key={lm.id}
                              style={{ cursor: 'pointer' }}
                              onClick={() => setSelectedMapPinId(lm.id)}
                            >
                              <rect
                                x={lm.pos[0] - 4.2}
                                y={lm.pos[2] - 4.2}
                                width={8.4}
                                height={8.4}
                                rx={1.5}
                                fill={isSelected ? lcdDark : lcdBgLight}
                                stroke={lcdDark}
                                strokeWidth={1.4}
                              />
                              <text
                                x={lm.pos[0]}
                                y={lm.pos[2] - 5.6}
                                textAnchor="middle"
                                fontSize={4.8}
                                fontWeight="bold"
                                fill={lcdDark}
                              >
                                {lm.short}
                              </text>
                            </g>
                          );
                        })}

                        {/* Active Objective Beacon */}
                        {objectiveWaypoint && (
                          <g>
                            <circle
                              cx={objectiveWaypoint.pos[0]}
                              cy={objectiveWaypoint.pos[2]}
                              r={5.8}
                              fill="none"
                              stroke={lcdDark}
                              strokeWidth={1.5}
                              strokeDasharray="2 1.5"
                            />
                          </g>
                        )}

                        {/* Live NPC Dots */}
                        {NPCS.map((npc) => {
                          const p = LIVE_NPC_POSITIONS.get(npc.id);
                          if (!p) return null;
                          return (
                            <circle
                              key={npc.id}
                              cx={p.x}
                              cy={p.z}
                              r={1.7}
                              fill={lcdMid}
                            />
                          );
                        })}

                        {/* Live Player Dot */}
                        <circle
                          cx={LIVE_PLAYER_POS.x}
                          cy={LIVE_PLAYER_POS.z}
                          r={3.5}
                          fill={lcdDark}
                          stroke="#e6f2c7"
                          strokeWidth={1.3}
                        />
                      </svg>

                      <div
                        style={{
                          background: 'rgba(21, 34, 16, 0.12)',
                          borderRadius: 5,
                          padding: '5px 7px',
                          fontSize: 11,
                          lineHeight: 1.35,
                        }}
                      >
                        <div style={{ fontWeight: 800 }}>
                          Pin: {selectedLandmark.label} ({selectedLandmarkDist}m away)
                        </div>
                        <div style={{ fontSize: 10, color: lcdMid }}>
                          You ({Math.round(LIVE_PLAYER_POS.x)}, {Math.round(LIVE_PLAYER_POS.z)}) •{' '}
                          {state.currentZoneName}
                        </div>
                        {objectiveWaypoint && (
                          <div style={{ fontSize: 10, fontWeight: 700, marginTop: 2 }}>
                            ◎ Target: {objectiveWaypoint.label}
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {/* APP 2: MISSION & EVENT MESSAGES */}
                  {activeTab === 'messages' && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                      {selectedMessage ? (
                        <div
                          style={{
                            background: lcdBgLight,
                            border: `1.5px solid ${lcdDark}`,
                            borderRadius: 6,
                            padding: 8,
                            display: 'flex',
                            flexDirection: 'column',
                            gap: 6,
                          }}
                        >
                          <div
                            style={{
                              display: 'flex',
                              justifyContent: 'space-between',
                              alignItems: 'center',
                              borderBottom: `1px solid ${lcdMid}`,
                              paddingBottom: 4,
                            }}
                          >
                            <span style={{ fontSize: 12, fontWeight: 800 }}>
                              From: {selectedMessage.senderName}
                            </span>
                            <span style={{ fontSize: 10, fontWeight: 700 }}>
                              {selectedMessage.timeLabel}
                            </span>
                          </div>
                          <div style={{ fontSize: 11, fontWeight: 700 }}>
                            {selectedMessage.subject}
                          </div>
                          <p style={{ fontSize: 11.5, lineHeight: 1.4, margin: 0 }}>
                            &ldquo;{selectedMessage.body}&rdquo;
                          </p>
                          <div
                            style={{
                              fontSize: 10,
                              fontWeight: 700,
                              background: 'rgba(21,34,16,0.12)',
                              padding: '4px 6px',
                              borderRadius: 4,
                            }}
                          >
                            Tip: {selectedMessage.hint}
                          </div>
                          <button
                            type="button"
                            onClick={() => setSelectedMessageId(null)}
                            style={{
                              background: lcdDark,
                              color: lcdBgLight,
                              border: 'none',
                              borderRadius: 4,
                              padding: '5px 8px',
                              fontSize: 11,
                              fontWeight: 700,
                            }}
                          >
                            ← Back to Inbox
                          </button>
                        </div>
                      ) : (
                        <>
                          <div style={{ fontSize: 10, fontWeight: 700, color: lcdMid }}>
                            Live SMS synced to missions, credit &amp; events:
                          </div>
                          {messages.map((msg) => (
                            <button
                              key={msg.id}
                              type="button"
                              onClick={() => setSelectedMessageId(msg.id)}
                              style={{
                                background: lcdBgLight,
                                border: `1.5px solid ${lcdDark}`,
                                borderRadius: 6,
                                padding: '6px 8px',
                                textAlign: 'left',
                                color: lcdDark,
                                display: 'flex',
                                flexDirection: 'column',
                                gap: 2,
                              }}
                            >
                              <div
                                style={{
                                  display: 'flex',
                                  justifyContent: 'space-between',
                                  fontSize: 11,
                                  fontWeight: 800,
                                }}
                              >
                                <span>
                                  [{msg.categoryLabel}] {msg.senderName}
                                </span>
                                <span style={{ fontSize: 10 }}>{msg.timeLabel}</span>
                              </div>
                              <div style={{ fontSize: 11, fontWeight: 600 }}>{msg.subject}</div>
                            </button>
                          ))}
                        </>
                      )}
                    </div>
                  )}

                  {/* APP 3: CONTACTS */}
                  {activeTab === 'contacts' && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                      {selectedContact ? (
                        <div
                          style={{
                            background: lcdBgLight,
                            border: `1.5px solid ${lcdDark}`,
                            borderRadius: 6,
                            padding: 8,
                            display: 'flex',
                            flexDirection: 'column',
                            gap: 5,
                          }}
                        >
                          <div style={{ fontSize: 13, fontWeight: 800 }}>
                            ☎ {selectedContact.name}
                          </div>
                          <div style={{ fontSize: 11, fontWeight: 700, color: lcdMid }}>
                            {selectedContact.roleTitle}
                          </div>
                          <div style={{ fontSize: 11 }}>
                            <strong>Base:</strong> {selectedContact.homeLocationName}
                          </div>
                          {(() => {
                            const p = LIVE_NPC_POSITIONS.get(selectedContact.id);
                            if (!p) return null;
                            const dist = Math.round(
                              Math.hypot(p.x - LIVE_PLAYER_POS.x, p.z - LIVE_PLAYER_POS.z),
                            );
                            return (
                              <div style={{ fontSize: 11 }}>
                                <strong>Now:</strong> {resolveTownZone(p.x, p.z)} ({dist}m away)
                              </div>
                            );
                          })()}
                          <p style={{ fontSize: 11, lineHeight: 1.35, margin: 0 }}>
                            {selectedContact.personality}
                          </p>
                          {(() => {
                            const prof = NPC_PROFILE_MAP[selectedContact.id];
                            const trust = state.npcTrust[selectedContact.id] ?? prof?.initialTrust ?? 20;
                            const tier = getNpcFriendshipTier(trust);
                            const linkedQuest = prof?.sideQuestId ? QUEST_MAP[prof.sideQuestId] : null;
                            const linkedDone = prof?.sideQuestId
                              ? state.questStates[prof.sideQuestId]?.status === 'completed'
                              : false;
                            return (
                              <div
                                style={{
                                  borderTop: `1px solid ${lcdDark}`,
                                  paddingTop: 4,
                                  marginTop: 2,
                                  display: 'flex',
                                  flexDirection: 'column',
                                  gap: 3,
                                  fontSize: 10,
                                }}
                              >
                                <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 800 }}>
                                  <span>Relation: {tier}</span>
                                  <span>Trust {trust}/100</span>
                                </div>
                                <div style={{ height: 5, background: 'rgba(21,34,16,0.16)', borderRadius: 2 }}>
                                  <div style={{ width: `${trust}%`, height: '100%', background: lcdDark }} />
                                </div>
                                {prof && (
                                  <>
                                    <div><strong>Role:</strong> {prof.storyRole}</div>
                                    <div><strong>Routine:</strong> {prof.dailyRoutineSummary}</div>
                                    <div><strong>History:</strong> {prof.personalHistory}</div>
                                    <div><strong>Memory:</strong> {prof.memoryNote}</div>
                                    <div><strong>Topic:</strong> {prof.favoriteTopic}</div>
                                    <div>
                                      <strong>Secret:</strong>{' '}
                                      {trust >= (prof.secretRequiresTrust ?? 45)
                                        ? prof.hiddenSecret
                                        : `🔒 Reach ${prof.secretRequiresTrust ?? 45}+ Trust to uncover`}
                                    </div>
                                    {prof.watchedFlags &&
                                      prof.watchedFlags.some((wf) =>
                                        state.worldMemory.storyFlags.includes(wf.flag),
                                      ) && (
                                        <div
                                          style={{
                                            marginTop: 2,
                                            paddingTop: 2,
                                            borderTop: `1px dashed ${lcdDark}`,
                                          }}
                                        >
                                          <strong>Remembers Your Choices:</strong>
                                          {prof.watchedFlags
                                            .filter((wf) =>
                                              state.worldMemory.storyFlags.includes(wf.flag),
                                            )
                                            .map((wf) => (
                                              <div key={wf.flag}>• {wf.reactionNote}</div>
                                            ))}
                                        </div>
                                      )}
                                  </>
                                )}
                                {linkedQuest && (
                                  <div>
                                    <strong>Mission:</strong> {linkedQuest.title} ({linkedDone ? '✓ Done' : 'Active/Open'})
                                  </div>
                                )}
                              </div>
                            );
                          })()}
                          <div style={{ display: 'flex', gap: 5, marginTop: 2 }}>
                            <button
                              type="button"
                              onClick={() =>
                                triggerContactPing(selectedContact.id, selectedContact.name)
                              }
                              style={{
                                flex: 1,
                                background: lcdDark,
                                color: lcdBgLight,
                                border: 'none',
                                borderRadius: 4,
                                padding: '5px 8px',
                                fontSize: 11,
                                fontWeight: 700,
                              }}
                            >
                              📞 Call / Check In
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setSelectedContactId(null);
                                setContactPingReply(null);
                              }}
                              style={{
                                background: 'rgba(21,34,16,0.16)',
                                color: lcdDark,
                                border: `1px solid ${lcdDark}`,
                                borderRadius: 4,
                                padding: '5px 8px',
                                fontSize: 11,
                                fontWeight: 700,
                              }}
                            >
                              Back
                            </button>
                          </div>
                          {contactPingReply && (
                            <div
                              style={{
                                background: 'rgba(21,34,16,0.14)',
                                borderRadius: 4,
                                padding: '5px 7px',
                                fontSize: 11,
                                fontWeight: 600,
                              }}
                            >
                              {contactPingReply}
                            </div>
                          )}
                        </div>
                      ) : (
                        NPCS.map((npc) => {
                          const p = LIVE_NPC_POSITIONS.get(npc.id);
                          const dist = p
                            ? Math.round(
                                Math.hypot(p.x - LIVE_PLAYER_POS.x, p.z - LIVE_PLAYER_POS.z),
                              )
                            : null;
                            const tier = getNpcFriendshipTier(
                              state.npcTrust[npc.id] ?? NPC_PROFILE_MAP[npc.id]?.initialTrust ?? 20,
                            );
                            return (
                              <button
                                key={npc.id}
                                type="button"
                                onClick={() => {
                                  setSelectedContactId(npc.id);
                                  setContactPingReply(null);
                                }}
                                style={{
                                  background: lcdBgLight,
                                  border: `1.5px solid ${lcdDark}`,
                                  borderRadius: 5,
                                  padding: '5px 7px',
                                  textAlign: 'left',
                                  color: lcdDark,
                                  display: 'flex',
                                  justifyContent: 'space-between',
                                  alignItems: 'center',
                                }}
                              >
                                <div>
                                  <div style={{ fontSize: 11.5, fontWeight: 800 }}>{npc.name}</div>
                                  <div style={{ fontSize: 10, color: lcdMid }}>
                                    {npc.roleTitle} • {tier}
                                  </div>
                                </div>
                                <span style={{ fontSize: 10, fontWeight: 700 }}>
                                  {dist !== null ? `${dist}m` : 'Town'} ▸
                                </span>
                              </button>
                            );
                        })
                      )}
                    </div>
                  )}

                  {/* APP 4: GOSSIP UPDATES & VELLIMALA STORY JOURNAL */}
                  {activeTab === 'gossip' && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 3 }}>
                        <button
                          type="button"
                          onClick={() => setGossipSubTab('journal')}
                          style={{
                            background: gossipSubTab === 'journal' ? lcdDark : lcdBgLight,
                            color: gossipSubTab === 'journal' ? lcdBgLight : lcdDark,
                            border: `1.5px solid ${lcdDark}`,
                            borderRadius: 4,
                            padding: '4px 4px',
                            fontSize: 9.5,
                            fontWeight: 800,
                          }}
                        >
                          📖 Journal
                        </button>
                        <button
                          type="button"
                          onClick={() => setGossipSubTab('newspaper')}
                          style={{
                            background: gossipSubTab === 'newspaper' ? lcdDark : lcdBgLight,
                            color: gossipSubTab === 'newspaper' ? lcdBgLight : lcdDark,
                            border: `1.5px solid ${lcdDark}`,
                            borderRadius: 4,
                            padding: '4px 4px',
                            fontSize: 9.5,
                            fontWeight: 800,
                          }}
                        >
                          📰 Express
                        </button>
                        <button
                          type="button"
                          onClick={() => setGossipSubTab('rumors')}
                          style={{
                            background: gossipSubTab === 'rumors' ? lcdDark : lcdBgLight,
                            color: gossipSubTab === 'rumors' ? lcdBgLight : lcdDark,
                            border: `1.5px solid ${lcdDark}`,
                            borderRadius: 4,
                            padding: '4px 4px',
                            fontSize: 9.5,
                            fontWeight: 800,
                          }}
                        >
                          💬 {state.gossip}%
                        </button>
                      </div>

                      {gossipSubTab === 'newspaper' ? (
                        (() => {
                          const completedQuestsCount = Object.values(state.questStates).filter(
                            (q) => q.status === 'completed',
                          ).length;
                          const issue = generateVillageNewspaper({
                            dayNumber: state.dayNumber,
                            missionStage: state.missionStage,
                            hasDroppedParcelInRain: state.hasDroppedParcelInRain,
                            unpaidTeaCount: state.unpaidTeaCount,
                            teaPurchasedCount: state.teaPurchasedCount,
                            damageControlStage: state.damageControlStage,
                            discoveredClueIds: state.discoveredClueIds,
                            collectedItemIds: state.collectedItemIds,
                            storyChapter: state.worldMemory.storyChapter,
                            disputeResolution: state.worldMemory.disputeResolution,
                            vayanashalaPurpose: state.worldMemory.vayanashalaPurpose,
                            earnedEnding: state.worldMemory.earnedEnding,
                            witnessCount: state.worldMemory.witnessIdsRecorded.length,
                            storyFlags: state.worldMemory.storyFlags,
                            completedQuestsCount,
                          });
                          return (
                            <>
                              <div
                                style={{
                                  background: lcdBgLight,
                                  border: `1.5px solid ${lcdDark}`,
                                  borderRadius: 5,
                                  padding: 6,
                                  fontSize: 9.6,
                                }}
                              >
                                <div style={{ fontWeight: 800, borderBottom: `1px solid ${lcdDark}`, paddingBottom: 2 }}>
                                  📰 {issue.editionLabel}
                                </div>
                                <div style={{ fontWeight: 800, marginTop: 4 }}>{issue.leadHeadlineEn}</div>
                                <div style={{ marginTop: 3 }}>{issue.leadBody}</div>
                              </div>
                              {issue.columns.map((col) => (
                                <div
                                  key={col.title}
                                  style={{
                                    background: lcdBgLight,
                                    border: `1px solid ${lcdDark}`,
                                    borderRadius: 5,
                                    padding: '4px 6px',
                                    fontSize: 9.5,
                                  }}
                                >
                                  <div style={{ fontWeight: 800 }}>{col.title}</div>
                                  <div>{col.detail}</div>
                                </div>
                              ))}
                            </>
                          );
                        })()
                      ) : gossipSubTab === 'journal' ? (
                        <>
                          {(() => {
                            const readiness = computeFestivalReadiness({
                              questStates: state.questStates,
                              discoveredLoreCount: state.worldMemory.discoveredLoreIds.length,
                              festivalTasksCompleted: state.festivalTasksCompleted,
                              carromWins: state.carromWins,
                              footballGoalsScored: state.footballGoalsScored,
                            });
                            const completedQuestsCount = Object.values(state.questStates).filter(
                              (q) => q.status === 'completed',
                            ).length;
                            const activeEnding =
                              state.worldMemory.earnedEnding ??
                              evaluateEarnedEnding({
                                reputation: state.reputation,
                                readiness,
                                discoveredLoreCount: state.worldMemory.discoveredLoreIds.length,
                                storyFlags: state.worldMemory.storyFlags,
                                disputeResolution: state.worldMemory.disputeResolution,
                                npcTrust: state.npcTrust,
                                completedQuestsCount,
                              });
                            const endingMeta = EARNED_ENDINGS_META[activeEnding];
                            return (
                              <div
                                style={{
                                  background: lcdBgLight,
                                  border: `1.5px solid ${lcdDark}`,
                                  borderRadius: 5,
                                  padding: 6,
                                  fontSize: 10,
                                }}
                              >
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6 }}>
                                  <span style={{ fontWeight: 800 }}>
                                    Ch {state.worldMemory.storyChapter}/6 • Prep: {readiness}%
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() => replayChapterIntro(state.worldMemory.storyChapter)}
                                    style={{
                                      background: lcdDark,
                                      color: lcdBgLight,
                                      border: 'none',
                                      borderRadius: 3,
                                      padding: '2px 5px',
                                      fontSize: 8.8,
                                      fontWeight: 800,
                                    }}
                                  >
                                    🎬 Replay Intro
                                  </button>
                                </div>
                                {VELLIMALA_STORY_CHAPTERS.filter(
                                  (c) => c.id === state.worldMemory.storyChapter,
                                ).map((c) => (
                                  <div key={c.id} style={{ marginTop: 2 }}>
                                    <strong>{c.title}:</strong> {c.objectiveSummary}
                                  </div>
                                ))}
                                <div
                                  style={{
                                    marginTop: 4,
                                    paddingTop: 3,
                                    borderTop: `1px dashed ${lcdDark}`,
                                    fontSize: 9.4,
                                  }}
                                >
                                  <strong>
                                    {state.worldMemory.earnedEnding ? 'Unlocked Ending:' : 'Projected Ending Path:'}
                                  </strong>{' '}
                                  {endingMeta.title} ({endingMeta.malayalamTitle})
                                  <div style={{ opacity: 0.9 }}>{endingMeta.tagline}</div>
                                </div>
                              </div>
                            );
                          })()}

                          <div style={{ fontSize: 10.5, fontWeight: 800 }}>
                            Archive Records ({state.worldMemory.discoveredLoreIds.length}/
                            {STORY_LORE_ITEMS.length}):
                          </div>
                          {STORY_LORE_ITEMS.map((lore) => {
                            const found = state.worldMemory.discoveredLoreIds.includes(lore.id);
                            return (
                              <div
                                key={lore.id}
                                style={{
                                  background: lcdBgLight,
                                  border: `1px solid ${lcdDark}`,
                                  borderRadius: 5,
                                  padding: '4px 6px',
                                  fontSize: 9.8,
                                }}
                              >
                                <div style={{ fontWeight: 800 }}>
                                  {found ? `✓ ${lore.title}` : `🔒 Ch ${lore.chapterHint} Mystery Clue`}
                                </div>
                                <div>
                                  {found
                                    ? lore.fullText
                                    : lore.chapterHint > state.worldMemory.storyChapter &&
                                        !state.worldMemory.readingRoomUnlocked
                                      ? `Unlocks in Ch ${lore.chapterHint} after investigating earlier clues.`
                                      : 'Search Vayanashala, Tharavadu lane, Canal Bridge or Utsava pillars.'}
                                </div>
                              </div>
                            );
                          })}

                          <div
                            style={{
                              background: lcdBgLight,
                              border: `1px solid ${lcdDark}`,
                              borderRadius: 5,
                              padding: '4px 6px',
                              fontSize: 9.8,
                            }}
                          >
                            <div style={{ fontWeight: 800 }}>
                              Chaya Kada Revival:{' '}
                              {state.teaPurchasedCount >= 3 || state.worldMemory.endingUnlocked !== null
                                ? '✓ Thriving Again!'
                                : `Struggling (${state.teaPurchasedCount}/3 paid teas)`}
                            </div>
                            <div>
                              {state.teaPurchasedCount >= 3 || state.worldMemory.endingUnlocked !== null
                                ? 'Regulars have returned to Chandran’s benches despite bypass competition.'
                                : 'Bypass stalls hurt Chandran’s shop—order 3+ teas or clear old ’98 rumors to help.'}
                            </div>
                          </div>

                          <div style={{ fontSize: 10.5, fontWeight: 800 }}>
                            Conflicting ’98 Accounts ({state.worldMemory.witnessIdsRecorded.length}/
                            {VILLAGE_WITNESS_ACCOUNTS.length}):
                          </div>
                          {VILLAGE_WITNESS_ACCOUNTS.map((w) => {
                            const heard = state.worldMemory.witnessIdsRecorded.includes(w.id);
                            return (
                              <div
                                key={w.id}
                                style={{
                                  background: lcdBgLight,
                                  border: `1px solid ${lcdDark}`,
                                  borderRadius: 5,
                                  padding: '4px 6px',
                                  fontSize: 9.5,
                                }}
                              >
                                <div style={{ fontWeight: 800 }}>
                                  {heard ? `🗣 ${w.speakerName}: ${w.headlineClaim}` : `❓ Ask ${w.speakerName} about 1998`}
                                </div>
                                <div>
                                  {heard
                                    ? w.conflictingVersion
                                    : 'Talk to them in town and ask about the 1998 Vayanashala fallout.'}
                                </div>
                              </div>
                            );
                          })}

                          <div style={{ fontSize: 10.5, fontWeight: 800 }}>
                            🔍 Compare Evidence ({state.worldMemory.storyFlags.includes('deduced_evidence_comparison') ? 'Solved!' : 'Cross-Check'}):
                          </div>
                          <div
                            style={{
                              background: lcdBgLight,
                              border: `1.5px solid ${lcdDark}`,
                              borderRadius: 5,
                              padding: '5px 6px',
                              fontSize: 9.5,
                              display: 'flex',
                              flexDirection: 'column',
                              gap: 4,
                            }}
                          >
                            {state.worldMemory.storyFlags.includes('deduced_evidence_comparison') ? (
                              <div>
                                <strong>✓ Truth Cross-Checked:</strong> Unniyettan’s missing ₹4,200 matched
                                Teacher’s dawn roof repair—paid quietly by Madhavan & Chandrettan!
                              </div>
                            ) : state.worldMemory.witnessIdsRecorded.length >= 2 ||
                              state.worldMemory.discoveredLoreIds.length >= 2 ? (
                              <>
                                <div style={{ fontWeight: 700 }}>
                                  Compare conflicting claims: Where did the ’98 ₹4,200 actually go?
                                </div>
                                {[
                                  { id: 'wrong1', label: 'Spent on election posters', ok: false },
                                  { id: 'roof', label: 'Fixed Menon House’s flooded roof', ok: true },
                                  { id: 'wrong2', label: 'Pocketed at Chanthapadi mill', ok: false },
                                ].map((opt) => (
                                  <button
                                    key={opt.id}
                                    type="button"
                                    onClick={() => {
                                      if (opt.ok) {
                                        solveEvidenceComparison();
                                        setDeduceMsg(null);
                                      } else {
                                        setDeduceMsg(
                                          'Mismatch! Check Saraswathi Teacher & the 1998 Newspaper Clipping again.',
                                        );
                                      }
                                    }}
                                    style={{
                                      textAlign: 'left',
                                      background: lcdDark,
                                      color: lcdBgLight,
                                      border: 'none',
                                      borderRadius: 4,
                                      padding: '3px 6px',
                                      fontSize: 9.2,
                                      fontWeight: 700,
                                    }}
                                  >
                                    ▸ {opt.label}
                                  </button>
                                ))}
                                {deduceMsg && <div style={{ fontWeight: 700 }}>{deduceMsg}</div>}
                              </>
                            ) : (
                              <div>
                                Gather 2+ villager ’98 accounts or Archive lore items to unlock cross-checking.
                              </div>
                            )}
                          </div>

                          {(() => {
                            const flashbackCatalog = [
                              {
                                id: 'flashback_appan_photo' as const,
                                flag: 'flashback_appan_complete' as const,
                                label: '1998 Appan at Vayanashala (Childhood Friendship)',
                              },
                              {
                                id: 'flashback_football_turf' as const,
                                flag: 'flashback_football_complete' as const,
                                label: '2016 Parambu Turf With Roshith (Football Match)',
                              },
                              {
                                id: 'flashback_chaya_rain' as const,
                                flag: 'flashback_chaya_rain_complete' as const,
                                label: '1998 Monsoon Tea Shop Eaves (Old Tea-Shop Memory)',
                              },
                              {
                                id: 'flashback_festival_lights' as const,
                                flag: 'flashback_festival_complete' as const,
                                label: '1994 Utsava Festival Night (Village Festival)',
                              },
                              {
                                id: 'flashback_rainy_canal' as const,
                                flag: 'flashback_rainy_complete' as const,
                                label: '2008 Monsoon Canal & Boats (Rainy-Day Memory)',
                              },
                            ] as const;
                            const unlockedCount = flashbackCatalog.filter((fb) =>
                              state.worldMemory.storyFlags.includes(fb.flag),
                            ).length;
                            return (
                              <>
                                <div style={{ fontSize: 10.5, fontWeight: 800 }}>
                                  📼 Childhood Flashbacks ({unlockedCount}/{flashbackCatalog.length}):
                                </div>
                                {flashbackCatalog.map((fb) => {
                                  const unlocked = state.worldMemory.storyFlags.includes(fb.flag);
                                  return (
                                    <div
                                      key={fb.id}
                                      style={{
                                        background: lcdBgLight,
                                        border: `1px solid ${lcdDark}`,
                                        borderRadius: 4,
                                        padding: '3px 6px',
                                        fontSize: 9.5,
                                        display: 'flex',
                                        justifyContent: 'space-between',
                                        alignItems: 'center',
                                        gap: 6,
                                      }}
                                    >
                                      <span>{unlocked ? `📼 ${fb.label}` : `🔒 ${fb.label}`}</span>
                                      {unlocked && (
                                        <button
                                          type="button"
                                          onClick={() => replayFlashback(fb.id)}
                                          style={{
                                            background: lcdDark,
                                            color: lcdBgLight,
                                            border: 'none',
                                            borderRadius: 3,
                                            padding: '2px 6px',
                                            fontSize: 9,
                                            fontWeight: 800,
                                          }}
                                        >
                                          ▶ Replay
                                        </button>
                                      )}
                                    </div>
                                  );
                                })}
                              </>
                            );
                          })()}

                          <div style={{ fontSize: 10.5, fontWeight: 800 }}>
                            Town Memories ({state.worldMemory.memoriesRecorded.length}):
                          </div>
                          {state.worldMemory.memoriesRecorded.slice(0, 5).map((mem, idx) => (
                            <div key={idx} style={{ fontSize: 9.8, padding: '2px 4px', borderLeft: `2px solid ${lcdDark}` }}>
                              • {mem}
                            </div>
                          ))}
                        </>
                      ) : (
                        <>
                      <div
                        style={{
                          background: lcdBgLight,
                          border: `1.5px solid ${lcdDark}`,
                          borderRadius: 6,
                          padding: 7,
                        }}
                      >
                        <div
                          style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            fontSize: 11,
                            fontWeight: 800,
                          }}
                        >
                          <span>Town Gossip Level</span>
                          <span>{state.gossip}%</span>
                        </div>
                        <div
                          style={{
                            height: 6,
                            border: `1px solid ${lcdDark}`,
                            marginTop: 3,
                            background: 'rgba(21,34,16,0.12)',
                          }}
                        >
                          <div
                            style={{
                              height: '100%',
                              width: `${state.gossip}%`,
                              background: lcdDark,
                            }}
                          />
                        </div>
                        <div style={{ fontSize: 10, color: lcdMid, marginTop: 3 }}>
                          {state.gossip >= 35
                            ? 'HOT GOSSIP ALERT — Blackboard & NPCs reacting!'
                            : 'Calm tea-shop chatter.'}
                        </div>
                      </div>

                      <div style={{ fontSize: 10.5, fontWeight: 800 }}>
                        Morning Blackboard (Verified Events):
                      </div>
                      {state.morningHeadlines.map((h) => (
                        <div
                          key={h.id}
                          style={{
                            background: lcdBgLight,
                            border: `1px solid ${lcdDark}`,
                            borderRadius: 5,
                            padding: '5px 7px',
                            fontSize: 10.5,
                          }}
                        >
                          <div style={{ fontWeight: 700 }}>{h.englishHeadline}</div>
                          <div style={{ fontSize: 9.5, color: lcdMid }}>Source: {h.sourceEvent}</div>
                        </div>
                      ))}

                      <div style={{ fontSize: 10.5, fontWeight: 800 }}>
                        Eavesdrop Clues ({state.discoveredClueIds.length}/
                        {EAVESDROP_CONVERSATIONS.length}):
                      </div>
                      {state.discoveredClueIds.length === 0 ? (
                        <div style={{ fontSize: 10.5, color: lcdMid }}>
                          No clues yet — sit on Chandran&apos;s Tea Bench and hold [H]!
                        </div>
                      ) : (
                        EAVESDROP_CONVERSATIONS.filter((c) =>
                          state.discoveredClueIds.includes(c.clueId),
                        ).map((c) => (
                          <div
                            key={c.clueId}
                            style={{
                              background: lcdBgLight,
                              border: `1px solid ${lcdDark}`,
                              borderRadius: 5,
                              padding: '5px 7px',
                              fontSize: 10.5,
                            }}
                          >
                            <div style={{ fontWeight: 800 }}>• {c.clueTitle}</div>
                            <div style={{ fontSize: 10 }}>{c.clueDetail}</div>
                          </div>
                        ))
                      )}
                        </>
                      )}
                    </div>
                  )}

                  {/* APP 5: PATTUPETTI WALLET & KADAM CREDIT */}
                  {activeTab === 'wallet' && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 5 }}>
                        <div
                          style={{
                            background: lcdBgLight,
                            border: `1.5px solid ${lcdDark}`,
                            borderRadius: 5,
                            padding: '5px 7px',
                          }}
                        >
                          <div style={{ fontSize: 9.5, color: lcdMid }}>Current Money</div>
                          <div className="mono" style={{ fontSize: 16, fontWeight: 800 }}>
                            ₹{wallet.currentMoney}
                          </div>
                        </div>
                        <div
                          style={{
                            background:
                              wallet.outstandingCredit > 0 ? lcdDark : lcdBgLight,
                            color: wallet.outstandingCredit > 0 ? lcdBgLight : lcdDark,
                            border: `1.5px solid ${lcdDark}`,
                            borderRadius: 5,
                            padding: '5px 7px',
                          }}
                        >
                          <div style={{ fontSize: 9.5, opacity: 0.85 }}>Outstanding Kadam</div>
                          <div className="mono" style={{ fontSize: 16, fontWeight: 800 }}>
                            ₹{wallet.outstandingCredit}
                          </div>
                        </div>
                        <div
                          style={{
                            background: 'rgba(21,34,16,0.1)',
                            borderRadius: 5,
                            padding: '4px 7px',
                          }}
                        >
                          <div style={{ fontSize: 9.5, color: lcdMid }}>Money Earned</div>
                          <div className="mono" style={{ fontSize: 12, fontWeight: 700 }}>
                            +₹{wallet.moneyEarned}
                          </div>
                        </div>
                        <div
                          style={{
                            background: 'rgba(21,34,16,0.1)',
                            borderRadius: 5,
                            padding: '4px 7px',
                          }}
                        >
                          <div style={{ fontSize: 9.5, color: lcdMid }}>Money Spent</div>
                          <div className="mono" style={{ fontSize: 12, fontWeight: 700 }}>
                            -₹{wallet.moneySpent}
                          </div>
                        </div>
                      </div>

                      <div
                        style={{
                          background: lcdBgLight,
                          border: `1px solid ${lcdDark}`,
                          borderRadius: 5,
                          padding: 6,
                          display: 'flex',
                          flexDirection: 'column',
                          gap: 5,
                        }}
                      >
                        <div style={{ fontSize: 10.5, fontWeight: 800 }}>
                          Kadam Repayment (Chaya Kada):
                        </div>
                        {wallet.outstandingCredit > 0 ? (
                          <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap' }}>
                            <button
                              type="button"
                              disabled={wallet.currentMoney < wallet.outstandingCredit}
                              onClick={() => repayCredit('all')}
                              style={{
                                flex: 1,
                                background:
                                  wallet.currentMoney >= wallet.outstandingCredit
                                    ? lcdDark
                                    : 'rgba(21,34,16,0.2)',
                                color: lcdBgLight,
                                border: 'none',
                                borderRadius: 4,
                                padding: '5px 7px',
                                fontSize: 10.5,
                                fontWeight: 700,
                              }}
                            >
                              Pay Full Kadam (₹{wallet.outstandingCredit})
                            </button>
                            {wallet.outstandingCredit > 10 && (
                              <button
                                type="button"
                                disabled={wallet.currentMoney < 10}
                                onClick={() => repayCredit(10)}
                                style={{
                                  background:
                                    wallet.currentMoney >= 10 ? lcdDark : 'rgba(21,34,16,0.2)',
                                  color: lcdBgLight,
                                  border: 'none',
                                  borderRadius: 4,
                                  padding: '5px 8px',
                                  fontSize: 10.5,
                                  fontWeight: 700,
                                }}
                              >
                                Pay ₹10
                              </button>
                            )}
                          </div>
                        ) : (
                          <div style={{ fontSize: 10.5 }}>No unpaid Kadam debt!</div>
                        )}
                      </div>

                      <div style={{ fontSize: 10, fontWeight: 800 }}>Pattupetti Ledger:</div>
                      {wallet.history.slice(0, 6).map((tx) => {
                        const sign =
                          tx.kind === 'earned'
                            ? '+'
                            : tx.kind === 'credit_taken'
                              ? '+Kdm '
                              : '-';
                        return (
                          <div
                            key={tx.id}
                            style={{
                              display: 'flex',
                              justifyContent: 'space-between',
                              fontSize: 10,
                              borderBottom: '1px dashed rgba(21,34,16,0.25)',
                              paddingBottom: 2,
                            }}
                          >
                            <span>{tx.label}</span>
                            <span className="mono" style={{ fontWeight: 800 }}>
                              {sign}₹{tx.amount}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {/* APP 6: REPUTATION & TITLES */}
                  {activeTab === 'reputation' && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                      <div
                        style={{
                          background: lcdBgLight,
                          border: `1.5px solid ${lcdDark}`,
                          borderRadius: 5,
                          padding: 6,
                        }}
                      >
                        <div style={{ fontSize: 11, fontWeight: 800, marginBottom: 4 }}>
                          Standing:{' '}
                          {getSocialStandingLabel({
                            reputation: state.reputation,
                            fame: state.fame,
                            gossip: state.gossip,
                          })}
                        </div>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 4, fontSize: 10 }}>
                          <div>
                            <strong>Respect:</strong> {state.reputation}
                          </div>
                          <div>
                            <strong>Fame:</strong> {state.fame}
                          </div>
                          <div>
                            <strong>Gossip:</strong> {state.gossip}%
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => setShowTitleAbovePlayer(!state.showTitleAbovePlayer)}
                          style={{
                            marginTop: 5,
                            width: '100%',
                            background: 'rgba(21,34,16,0.14)',
                            border: `1px solid ${lcdDark}`,
                            color: lcdDark,
                            borderRadius: 4,
                            padding: '4px 6px',
                            fontSize: 10,
                            fontWeight: 700,
                          }}
                        >
                          Overhead Title Display: {state.showTitleAbovePlayer ? 'ON' : 'OFF'}
                        </button>
                      </div>

                      <div style={{ fontSize: 10.5, fontWeight: 800 }}>
                        Kavala Titles ({state.unlockedTitleIds.length}/{KAVALA_TITLES.length}):
                      </div>
                      {KAVALA_TITLES.map((t) => {
                        const unlocked = state.unlockedTitleIds.includes(t.id);
                        const equipped = state.activeTitleId === t.id;
                        return (
                          <div
                            key={t.id}
                            style={{
                              background: equipped ? lcdDark : lcdBgLight,
                              color: equipped ? lcdBgLight : lcdDark,
                              border: `1px solid ${lcdDark}`,
                              borderRadius: 5,
                              padding: '5px 7px',
                              display: 'flex',
                              justifyContent: 'space-between',
                              alignItems: 'center',
                              gap: 6,
                            }}
                          >
                            <div>
                              <div style={{ fontSize: 11, fontWeight: 800 }}>
                                {unlocked ? '★' : '🔒'} {t.label}
                              </div>
                              <div style={{ fontSize: 9.5, opacity: 0.85 }}>{t.requirementText}</div>
                            </div>
                            {unlocked && (
                              <button
                                type="button"
                                onClick={() => setActiveTitle(equipped ? null : t.id)}
                                style={{
                                  background: equipped ? lcdBgLight : lcdDark,
                                  color: equipped ? lcdDark : lcdBgLight,
                                  border: 'none',
                                  borderRadius: 4,
                                  padding: '3px 7px',
                                  fontSize: 10,
                                  fontWeight: 700,
                                }}
                              >
                                {equipped ? 'Active' : 'Equip'}
                              </button>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {/* APP 7: REAL EVENT NOTIFICATIONS */}
                  {activeTab === 'events' && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                      <div
                        style={{
                          background: isBusActive ? lcdDark : lcdBgLight,
                          color: isBusActive ? lcdBgLight : lcdDark,
                          border: `1.5px solid ${lcdDark}`,
                          borderRadius: 5,
                          padding: '6px 8px',
                        }}
                      >
                        <div style={{ fontSize: 11, fontWeight: 800 }}>
                          🚌 KSRTC Fast Passenger
                        </div>
                        <div style={{ fontSize: 10.5 }}>
                          {isBusActive
                            ? `Rolling through Kavala now (${busRemaining}s remaining)`
                            : state.eventManager.autoEventsEnabled
                              ? state.eventManager.cooldowns.ksrtc_bus > 0
                                ? `Next scheduled check in ~${Math.ceil(state.eventManager.cooldowns.ksrtc_bus)}s`
                                : 'On active route watch (Scheduled / Random)'
                              : 'Auto schedule paused (Debug controllable)'}
                        </div>
                      </div>

                      <div
                        style={{
                          background: isPowerCut ? lcdDark : lcdBgLight,
                          color: isPowerCut ? lcdBgLight : lcdDark,
                          border: `1.5px solid ${lcdDark}`,
                          borderRadius: 5,
                          padding: '6px 8px',
                        }}
                      >
                        <div style={{ fontSize: 11, fontWeight: 800 }}>
                          ⚡ KSEB Electricity Grid
                        </div>
                        <div style={{ fontSize: 10.5 }}>
                          {isPowerCut
                            ? `POWER CUT ACTIVE (${powerRemaining}s) — Tea shop on emergency lamp!`
                            : state.timeOfDay === 'day'
                              ? 'Normal daytime supply'
                              : state.eventManager.cooldowns.power_cut > 0
                                ? `Grid recovering (${Math.ceil(state.eventManager.cooldowns.power_cut)}s cooldown)`
                                : 'Grid monitored (Evening/Night outage watch)'}
                        </div>
                      </div>

                      <div
                        style={{
                          background: lcdBgLight,
                          border: `1px solid ${lcdDark}`,
                          borderRadius: 5,
                          padding: '5px 8px',
                          fontSize: 10.5,
                        }}
                      >
                        <strong>🌦 Weather &amp; Status:</strong> {state.weather.replace('_', ' ')}
                        {state.playerWetSeconds > 0
                          ? ` • Soaked (${Math.ceil(state.playerWetSeconds)}s)`
                          : ''}
                        {state.crowAttackActive ? ' • 🐦 CROW SWOOP ACTIVE!' : ''}
                      </div>

                      <div style={{ fontSize: 10, fontWeight: 800 }}>
                        Recent World Log (Live State):
                      </div>
                      {state.notifications.length === 0 ? (
                        <div style={{ fontSize: 10, color: lcdMid }}>
                          No new popups right now. Explore Kavala to trigger events!
                        </div>
                      ) : (
                        state.notifications.map((note) => (
                          <div
                            key={note.id}
                            style={{
                              background: 'rgba(21,34,16,0.1)',
                              borderRadius: 4,
                              padding: '4px 6px',
                              fontSize: 10.5,
                            }}
                          >
                            • {note.text}
                          </div>
                        ))
                      )}
                    </div>
                  )}

                  {/* APP 8: CATEGORIZED INVENTORY BAG */}
                  {activeTab === 'inventory' && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 3 }}>
                        {FILTER_OPTIONS.map((opt) => (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => setInventoryFilter(opt.id)}
                            style={{
                              padding: '2px 6px',
                              borderRadius: 4,
                              border: `1px solid ${lcdDark}`,
                              background: inventoryFilter === opt.id ? lcdDark : lcdBgLight,
                              color: inventoryFilter === opt.id ? lcdBgLight : lcdDark,
                              fontSize: 9.5,
                              fontWeight: 700,
                            }}
                          >
                            {opt.label}
                          </button>
                        ))}
                      </div>

                      <div
                        style={{
                          fontSize: 10,
                          fontWeight: 800,
                          background: 'rgba(21,34,16,0.1)',
                          padding: '3px 6px',
                          borderRadius: 4,
                          display: 'flex',
                          justifyContent: 'space-between',
                        }}
                      >
                        <span>Town Collectibles Found:</span>
                        <span>
                          {state.collectedItemIds.length}/{WORLD_COLLECTIBLES.length}
                        </span>
                      </div>

                      {inventoryFilter === 'collectible' && (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                          {WORLD_COLLECTIBLES.map((c) => {
                            const found = state.collectedItemIds.includes(c.id);
                            return (
                              <div
                                key={c.id}
                                style={{
                                  fontSize: 9.5,
                                  padding: '3px 5px',
                                  borderRadius: 4,
                                  background: found ? lcdDark : 'rgba(21,34,16,0.08)',
                                  color: found ? lcdBgLight : lcdDark,
                                }}
                              >
                                <strong>
                                  {found ? '✓' : '○'} {c.name}:
                                </strong>{' '}
                                {c.description}
                              </div>
                            );
                          })}
                        </div>
                      )}

                      {filteredItems.length === 0 ? (
                        <div
                          style={{
                            background: 'rgba(21,34,16,0.1)',
                            borderRadius: 5,
                            padding: 12,
                            textAlign: 'center',
                            fontSize: 11,
                          }}
                        >
                          No items here yet. Visit Chaya Kada or Chanthapadi Market!
                        </div>
                      ) : (
                        filteredItems.map((item) => {
                          const isEquippedCosmetic =
                            item.category === 'cosmetic' &&
                            state.equippedCosmeticIds.includes(item.id);
                          return (
                            <div
                              key={item.id}
                              style={{
                                background: lcdBgLight,
                                border: `1.5px solid ${lcdDark}`,
                                borderRadius: 5,
                                padding: 6,
                                display: 'flex',
                                flexDirection: 'column',
                                gap: 3,
                              }}
                            >
                              <div
                                style={{
                                  display: 'flex',
                                  justifyContent: 'space-between',
                                  fontSize: 11,
                                  fontWeight: 800,
                                }}
                              >
                                <span>
                                  {item.name} {item.quantity > 1 ? `×${item.quantity}` : ''}
                                </span>
                                <span style={{ fontSize: 9.5, color: lcdMid }}>
                                  {INVENTORY_CATEGORY_LABELS[item.category]}
                                </span>
                              </div>
                              <div style={{ fontSize: 10, lineHeight: 1.3 }}>
                                {item.description}
                              </div>
                              <button
                                type="button"
                                onClick={() => useInventoryItem(item.id)}
                                style={{
                                  alignSelf: 'flex-end',
                                  background: lcdDark,
                                  color: lcdBgLight,
                                  border: 'none',
                                  borderRadius: 4,
                                  padding: '3px 8px',
                                  fontSize: 10,
                                  fontWeight: 700,
                                }}
                              >
                                {item.category === 'cosmetic'
                                  ? isEquippedCosmetic
                                    ? '✓ Equipped (Unequip)'
                                    : 'Equip Outfit'
                                  : item.actionLabel ?? 'Inspect'}
                              </button>
                            </div>
                          );
                        })
                      )}
                    </div>
                  )}

                  {/* APP 9: PHOTO ALBUM */}
                  {activeTab === 'album' && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                      <button
                        type="button"
                        onClick={openPhotoMode}
                        style={{
                          background: lcdDark,
                          color: lcdBgLight,
                          border: 'none',
                          borderRadius: 5,
                          padding: '6px 8px',
                          fontSize: 11,
                          fontWeight: 800,
                        }}
                      >
                        📷 Open Kavala Camera [K]
                      </button>
                      {state.photos.length === 0 ? (
                        <div
                          style={{
                            background: lcdBgLight,
                            border: `1px solid ${lcdDark}`,
                            borderRadius: 5,
                            padding: 10,
                            fontSize: 10.5,
                            textAlign: 'center',
                          }}
                        >
                          Album empty! Press [K] in town to snap photos with filters.
                        </div>
                      ) : (
                        state.photos.map((photo) => (
                          <div
                            key={photo.id}
                            style={{
                              background: lcdBgLight,
                              border: `1.5px solid ${lcdDark}`,
                              borderRadius: 5,
                              padding: 5,
                              display: 'flex',
                              flexDirection: 'column',
                              gap: 4,
                            }}
                          >
                            <img
                              src={photo.dataUrl}
                              alt={photo.caption}
                              style={{ width: '100%', height: 92, objectFit: 'cover', borderRadius: 3 }}
                            />
                            <div style={{ fontSize: 10, fontWeight: 800 }}>{photo.caption}</div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                              <span style={{ fontSize: 9.5, color: lcdMid }}>
                                Day {photo.dayNumber} • {photo.filter}
                              </span>
                              <div style={{ display: 'flex', gap: 4 }}>
                                <a
                                  href={photo.dataUrl}
                                  download={`keralam_day${photo.dayNumber}.jpg`}
                                  style={{
                                    background: lcdDark,
                                    color: lcdBgLight,
                                    borderRadius: 3,
                                    padding: '2px 6px',
                                    fontSize: 9.5,
                                    fontWeight: 700,
                                    textDecoration: 'none',
                                  }}
                                >
                                  Save JPG
                                </a>
                                <button
                                  type="button"
                                  onClick={() => deletePhoto(photo.id)}
                                  style={{
                                    background: 'rgba(180,40,40,0.2)',
                                    border: `1px solid ${lcdDark}`,
                                    color: lcdDark,
                                    borderRadius: 3,
                                    padding: '2px 5px',
                                    fontSize: 9.5,
                                    fontWeight: 700,
                                  }}
                                >
                                  Del
                                </button>
                              </div>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  )}
                </div>

                {/* LCD Bottom Soft-Key Labels */}
                <div
                  className="mono"
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    borderTop: `1.5px solid ${lcdDark}`,
                    paddingTop: 3,
                    fontSize: 10,
                    fontWeight: 800,
                  }}
                >
                  <span>{activeTab === 'menu' ? 'Apps 1–9' : 'Home [0]'}</span>
                  <span>{activeTab === 'menu' ? 'Close [P]' : 'Back [⌫]'}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Physical Soft Keys & Oval Rocker Navigation Row (Reference Handset Style) */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1.25fr 1fr',
              gap: 8,
              alignItems: 'center',
              marginTop: 2,
            }}
          >
            {/* Left Soft Key with Orange Action Dot */}
            <button
              type="button"
              onClick={() => {
                flashKey('menu');
                openApp('menu');
              }}
              aria-label="Phone Home Menu"
              style={{
                height: 28,
                borderRadius: 999,
                border: '1px solid #9aa3b0',
                background:
                  pressedKey === 'menu'
                    ? 'linear-gradient(180deg, #b8c0cc 0%, #dce1e8 100%)'
                    : 'linear-gradient(180deg, #eff2f6 0%, #c8cfd8 100%)',
                boxShadow: '0 2px 3px rgba(0,0,0,0.22), inset 0 1px 1px #fff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 6,
                fontSize: 10,
                fontWeight: 800,
                color: '#253042',
              }}
            >
              <span
                style={{
                  width: 8,
                  height: 8,
                  borderRadius: '50%',
                  background: '#ea6c20',
                }}
              />
              <span>MENU</span>
            </button>

            {/* Center Prominent Oval Rocker / D-Pad */}
            <button
              type="button"
              onClick={() => {
                const order: PhoneAppId[] = [
                  'menu',
                  'map',
                  'messages',
                  'contacts',
                  'gossip',
                  'wallet',
                  'reputation',
                  'events',
                  'inventory',
                ];
                const nextIdx = (order.indexOf(activeTab) + 1) % order.length;
                openApp(order[nextIdx] ?? 'menu');
              }}
              aria-label="Cycle Phone Apps"
              style={{
                height: 32,
                borderRadius: 999,
                border: '1px solid #8c96a5',
                background: 'linear-gradient(180deg, #f3f5f8 0%, #c1c8d3 100%)',
                boxShadow: '0 3px 5px rgba(0,0,0,0.26), inset 0 1px 2px #fff',
                color: '#1e2738',
                fontSize: 11,
                fontWeight: 800,
              }}
            >
              ◀ — NEXT — ▶
            </button>

            {/* Right Soft Key (Back / Close) */}
            <button
              type="button"
              onClick={() => {
                flashKey('back');
                handleBackKey();
              }}
              aria-label="Phone Back or Close"
              style={{
                height: 28,
                borderRadius: 999,
                border: '1px solid #9aa3b0',
                background:
                  pressedKey === 'back'
                    ? 'linear-gradient(180deg, #b8c0cc 0%, #dce1e8 100%)'
                    : 'linear-gradient(180deg, #eff2f6 0%, #c8cfd8 100%)',
                boxShadow: '0 2px 3px rgba(0,0,0,0.22), inset 0 1px 1px #fff',
                fontSize: 10,
                fontWeight: 800,
                color: '#253042',
              }}
            >
              {activeTab === 'menu' ? 'EXIT' : 'BACK'}
            </button>
          </div>

          {/* Classic 3x4 Tactile Soft-Touch Silicone Keypad */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr 1fr',
              gap: 6,
              marginTop: 2,
            }}
          >
            {(
              [
                { k: '1', sub: 'MAP', app: 'map' as const },
                { k: '2', sub: 'SMS', app: 'messages' as const },
                { k: '3', sub: 'CNT', app: 'contacts' as const },
                { k: '4', sub: 'GOS', app: 'gossip' as const },
                { k: '5', sub: 'WAL', app: 'wallet' as const },
                { k: '6', sub: 'REP', app: 'reputation' as const },
                { k: '7', sub: 'EVT', app: 'events' as const },
                { k: '8', sub: 'BAG', app: 'inventory' as const },
                { k: '9', sub: 'CAM', app: 'album' as const },
                { k: '*', sub: '◀', app: null },
                { k: '0', sub: 'HOME', app: 'menu' as const },
                { k: '#', sub: 'OFF', app: null },
              ] as const
            ).map((btn) => {
              const isActive =
                (btn.app !== null && btn.app === activeTab) || pressedKey === btn.k;
              return (
                <button
                  key={btn.k}
                  type="button"
                  onClick={() => {
                    flashKey(btn.k);
                    if (btn.app !== null) {
                      openApp(btn.app);
                    } else if (btn.k === '*') {
                      handleBackKey();
                    } else {
                      closePhone();
                    }
                  }}
                  style={{
                    height: 30,
                    borderRadius: 10,
                    border: isActive ? '1.5px solid #2b3852' : '1px solid #a2abb8',
                    background: isActive
                      ? 'linear-gradient(180deg, #b8c2d0 0%, #dce1e9 100%)'
                      : 'linear-gradient(180deg, #eff2f5 0%, #cfd5de 100%)',
                    boxShadow: isActive
                      ? 'inset 0 2px 3px rgba(0,0,0,0.22)'
                      : '0 2px 3px rgba(0,0,0,0.2), inset 0 1px 1px rgba(255,255,255,0.9)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 5,
                    color: '#1e2736',
                  }}
                >
                  <span style={{ fontSize: 13, fontWeight: 800 }}>{btn.k}</span>
                  <span style={{ fontSize: 8.5, fontWeight: 700, color: '#4a5568' }}>
                    {btn.sub}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
