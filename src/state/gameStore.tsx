import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useReducer,
  type ReactNode,
} from 'react';
import { DIALOGUE_ENTRY_POINTS, DIALOGUE_NODES } from '../data/dialogue';
import { FIRST_MISSION } from '../data/missions';
import type {
  DialogueAction,
  GameNotification,
  InteractableInfo,
  InventoryItem,
  MissionStage,
  TimeOfDay,
} from '../types/game';

export interface CentralGameState {
  readonly money: number;
  readonly reputation: number;
  readonly inventory: readonly InventoryItem[];
  readonly missionStage: MissionStage;
  readonly activeDialogueNodeId: string | null;
  readonly isPaused: boolean;
  readonly isPointerLocked: boolean;
  readonly timeOfDay: TimeOfDay;
  readonly mouseSensitivity: number;
  readonly nearbyInteractable: InteractableInfo | null;
  readonly notifications: readonly GameNotification[];
  readonly nextNotificationId: number;
  readonly playerResetTick: number;
}

const INITIAL_MONEY = 40;
const INITIAL_REPUTATION = 0;

const PARCEL_ITEM: InventoryItem = {
  id: 'tea_shop_parcel',
  name: 'Mystery Parcel',
  description: 'Heavy brown-paper bundle tied with coir twine for Menon House.',
  quantity: 1,
};

const initialState: CentralGameState = {
  money: INITIAL_MONEY,
  reputation: INITIAL_REPUTATION,
  inventory: [],
  missionStage: 'not_started',
  activeDialogueNodeId: null,
  isPaused: false,
  isPointerLocked: false,
  timeOfDay: 'day',
  mouseSensitivity: 1.0,
  nearbyInteractable: null,
  notifications: [],
  nextNotificationId: 1,
  playerResetTick: 0,
};

type GameAction =
  | { type: 'OPEN_DIALOGUE'; nodeId: string }
  | { type: 'CLOSE_DIALOGUE' }
  | { type: 'APPLY_DIALOGUE_ACTION'; action: DialogueAction }
  | { type: 'PICKUP_PARCEL' }
  | { type: 'SET_PAUSED'; paused: boolean }
  | { type: 'TOGGLE_PAUSED' }
  | { type: 'SET_POINTER_LOCKED'; locked: boolean }
  | { type: 'SET_TIME_OF_DAY'; timeOfDay: TimeOfDay }
  | { type: 'TOGGLE_TIME_OF_DAY' }
  | { type: 'SET_MOUSE_SENSITIVITY'; sensitivity: number }
  | { type: 'SET_NEARBY_INTERACTABLE'; target: InteractableInfo | null }
  | { type: 'PUSH_NOTIFICATION'; text: string; tone: GameNotification['tone'] }
  | { type: 'DISMISS_NOTIFICATION'; id: number }
  | { type: 'RESET_PLAYER_POSITION' }
  | { type: 'RESET_MISSION' };

function withNotification(
  state: CentralGameState,
  text: string,
  tone: GameNotification['tone'],
): CentralGameState {
  const id = state.nextNotificationId;
  const trimmed = state.notifications.slice(-2);
  return {
    ...state,
    notifications: [...trimmed, { id, text, tone }],
    nextNotificationId: id + 1,
  };
}

function gameReducer(state: CentralGameState, action: GameAction): CentralGameState {
  switch (action.type) {
    case 'OPEN_DIALOGUE':
      return {
        ...state,
        activeDialogueNodeId: action.nodeId,
        isPaused: false,
      };

    case 'CLOSE_DIALOGUE':
      return {
        ...state,
        activeDialogueNodeId: null,
      };

    case 'APPLY_DIALOGUE_ACTION': {
      if (action.action === 'accept_parcel_mission') {
        if (state.missionStage !== 'not_started') return state;
        return withNotification(
          {
            ...state,
            missionStage: 'collect_parcel',
          },
          `Mission Started: ${FIRST_MISSION.title}`,
          'info',
        );
      }

      if (action.action === 'complete_delivery') {
        if (state.missionStage !== 'deliver_parcel') return state;
        return withNotification(
          {
            ...state,
            missionStage: 'completed',
            inventory: state.inventory.filter((item) => item.id !== 'tea_shop_parcel'),
            money: state.money + FIRST_MISSION.rewardMoney,
            reputation: state.reputation + FIRST_MISSION.rewardReputation,
          },
          `Delivered! +₹${FIRST_MISSION.rewardMoney} & +${FIRST_MISSION.rewardReputation} Village Respect`,
          'success',
        );
      }
      return state;
    }

    case 'PICKUP_PARCEL': {
      if (state.missionStage !== 'collect_parcel') return state;
      const alreadyHasParcel = state.inventory.some((item) => item.id === 'tea_shop_parcel');
      const nextInventory = alreadyHasParcel
        ? state.inventory
        : [...state.inventory, PARCEL_ITEM];
      return withNotification(
        {
          ...state,
          missionStage: 'deliver_parcel',
          inventory: nextInventory,
        },
        'Picked up Mystery Parcel! Deliver it to Menon House (SE).',
        'info',
      );
    }

    case 'SET_PAUSED':
      return {
        ...state,
        isPaused: action.paused,
      };

    case 'TOGGLE_PAUSED':
      return {
        ...state,
        isPaused: !state.isPaused,
      };

    case 'SET_POINTER_LOCKED':
      return {
        ...state,
        isPointerLocked: action.locked,
      };

    case 'SET_TIME_OF_DAY':
      return withNotification(
        {
          ...state,
          timeOfDay: action.timeOfDay,
        },
        action.timeOfDay === 'evening'
          ? 'Golden Kerala Evening — street lamps glowing!'
          : 'Bright Kerala Morning — clear skies ahead.',
        'comedy',
      );

    case 'TOGGLE_TIME_OF_DAY': {
      const nextMode: TimeOfDay = state.timeOfDay === 'day' ? 'evening' : 'day';
      return withNotification(
        {
          ...state,
          timeOfDay: nextMode,
        },
        nextMode === 'evening'
          ? 'Golden Kerala Evening — street lamps glowing!'
          : 'Bright Kerala Morning — clear skies ahead.',
        'comedy',
      );
    }

    case 'SET_MOUSE_SENSITIVITY':
      return {
        ...state,
        mouseSensitivity: Math.min(2.0, Math.max(0.3, action.sensitivity)),
      };

    case 'SET_NEARBY_INTERACTABLE': {
      const prev = state.nearbyInteractable;
      const next = action.target;
      if (
        prev?.id === next?.id &&
        prev?.kind === next?.kind &&
        prev?.label === next?.label
      ) {
        return state;
      }
      return {
        ...state,
        nearbyInteractable: next,
      };
    }

    case 'PUSH_NOTIFICATION':
      return withNotification(state, action.text, action.tone);

    case 'DISMISS_NOTIFICATION':
      return {
        ...state,
        notifications: state.notifications.filter((n) => n.id !== action.id),
      };

    case 'RESET_PLAYER_POSITION':
      return withNotification(
        {
          ...state,
          playerResetTick: state.playerResetTick + 1,
          isPaused: false,
        },
        'Returned to the Junction road.',
        'info',
      );

    case 'RESET_MISSION':
      return withNotification(
        {
          ...state,
          money: INITIAL_MONEY,
          reputation: INITIAL_REPUTATION,
          inventory: [],
          missionStage: 'not_started',
          activeDialogueNodeId: null,
          isPaused: false,
          playerResetTick: state.playerResetTick + 1,
        },
        'Mission reset. Talk to Kunjuettan at the Chaya Kada!',
        'info',
      );

    default:
      return state;
  }
}

export interface GameStoreContextValue {
  readonly state: CentralGameState;
  readonly interactWith: (target: InteractableInfo) => void;
  readonly selectDialogueChoice: (choiceIndex: number) => void;
  readonly closeDialogue: () => void;
  readonly setPaused: (paused: boolean) => void;
  readonly togglePaused: () => void;
  readonly setPointerLocked: (locked: boolean) => void;
  readonly setTimeOfDay: (mode: TimeOfDay) => void;
  readonly toggleTimeOfDay: () => void;
  readonly setMouseSensitivity: (value: number) => void;
  readonly setNearbyInteractable: (target: InteractableInfo | null) => void;
  readonly dismissNotification: (id: number) => void;
  readonly resetPlayerPosition: () => void;
  readonly resetMission: () => void;
}

const GameStoreContext = createContext<GameStoreContextValue | null>(null);

export function GameStoreProvider({ children }: { readonly children: ReactNode }) {
  const [state, dispatch] = useReducer(gameReducer, initialState);

  const interactWith = useCallback(
    (target: InteractableInfo) => {
      if (state.isPaused || state.activeDialogueNodeId !== null) return;

      if (target.kind === 'npc' && target.id === 'kunjuettan') {
        const entryMap: Record<MissionStage, string> = {
          not_started: DIALOGUE_ENTRY_POINTS.kunjuettan_intro,
          collect_parcel: DIALOGUE_ENTRY_POINTS.kunjuettan_waiting_pickup,
          deliver_parcel: DIALOGUE_ENTRY_POINTS.kunjuettan_carrying_parcel,
          completed: DIALOGUE_ENTRY_POINTS.kunjuettan_after_delivery,
        };
        dispatch({ type: 'OPEN_DIALOGUE', nodeId: entryMap[state.missionStage] });
        return;
      }

      if (target.kind === 'parcel') {
        if (state.missionStage === 'collect_parcel') {
          dispatch({ type: 'PICKUP_PARCEL' });
        } else if (state.missionStage === 'not_started') {
          dispatch({
            type: 'PUSH_NOTIFICATION',
            text: 'Talk to Kunjuettan first before taking parcels off his counter!',
            tone: 'comedy',
          });
        }
        return;
      }

      if (target.kind === 'delivery_door') {
        if (state.missionStage === 'deliver_parcel') {
          dispatch({
            type: 'OPEN_DIALOGUE',
            nodeId: DIALOGUE_ENTRY_POINTS.delivery_house_complete,
          });
        } else if (state.missionStage === 'completed') {
          dispatch({
            type: 'PUSH_NOTIFICATION',
            text: 'Saraswathi Teacher already received the parcel!',
            tone: 'info',
          });
        } else {
          dispatch({
            type: 'PUSH_NOTIFICATION',
            text: 'Menon House — nothing to deliver here yet.',
            tone: 'info',
          });
        }
      }
    },
    [state.isPaused, state.activeDialogueNodeId, state.missionStage],
  );

  const selectDialogueChoice = useCallback(
    (choiceIndex: number) => {
      if (!state.activeDialogueNodeId) return;
      const node = DIALOGUE_NODES[state.activeDialogueNodeId];
      if (!node) {
        dispatch({ type: 'CLOSE_DIALOGUE' });
        return;
      }
      const choice = node.choices[choiceIndex];
      if (!choice) return;

      if (choice.action) {
        dispatch({ type: 'APPLY_DIALOGUE_ACTION', action: choice.action });
      }
      if (choice.nextNodeId) {
        dispatch({ type: 'OPEN_DIALOGUE', nodeId: choice.nextNodeId });
      } else {
        dispatch({ type: 'CLOSE_DIALOGUE' });
      }
    },
    [state.activeDialogueNodeId],
  );

  const closeDialogue = useCallback(() => dispatch({ type: 'CLOSE_DIALOGUE' }), []);
  const setPaused = useCallback((paused: boolean) => dispatch({ type: 'SET_PAUSED', paused }), []);
  const togglePaused = useCallback(() => dispatch({ type: 'TOGGLE_PAUSED' }), []);
  const setPointerLocked = useCallback(
    (locked: boolean) => dispatch({ type: 'SET_POINTER_LOCKED', locked }),
    [],
  );
  const setTimeOfDay = useCallback(
    (timeOfDay: TimeOfDay) => dispatch({ type: 'SET_TIME_OF_DAY', timeOfDay }),
    [],
  );
  const toggleTimeOfDay = useCallback(() => dispatch({ type: 'TOGGLE_TIME_OF_DAY' }), []);
  const setMouseSensitivity = useCallback(
    (sensitivity: number) => dispatch({ type: 'SET_MOUSE_SENSITIVITY', sensitivity }),
    [],
  );
  const setNearbyInteractable = useCallback(
    (target: InteractableInfo | null) => dispatch({ type: 'SET_NEARBY_INTERACTABLE', target }),
    [],
  );
  const dismissNotification = useCallback(
    (id: number) => dispatch({ type: 'DISMISS_NOTIFICATION', id }),
    [],
  );
  const resetPlayerPosition = useCallback(() => dispatch({ type: 'RESET_PLAYER_POSITION' }), []);
  const resetMission = useCallback(() => dispatch({ type: 'RESET_MISSION' }), []);

  const value = useMemo<GameStoreContextValue>(
    () => ({
      state,
      interactWith,
      selectDialogueChoice,
      closeDialogue,
      setPaused,
      togglePaused,
      setPointerLocked,
      setTimeOfDay,
      toggleTimeOfDay,
      setMouseSensitivity,
      setNearbyInteractable,
      dismissNotification,
      resetPlayerPosition,
      resetMission,
    }),
    [
      state,
      interactWith,
      selectDialogueChoice,
      closeDialogue,
      setPaused,
      togglePaused,
      setPointerLocked,
      setTimeOfDay,
      toggleTimeOfDay,
      setMouseSensitivity,
      setNearbyInteractable,
      dismissNotification,
      resetPlayerPosition,
      resetMission,
    ],
  );

  return <GameStoreContext.Provider value={value}>{children}</GameStoreContext.Provider>;
}

export function useGameStore(): GameStoreContextValue {
  const ctx = useContext(GameStoreContext);
  if (!ctx) {
    throw new Error('useGameStore must be used inside GameStoreProvider');
  }
  return ctx;
}
