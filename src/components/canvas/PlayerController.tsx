import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import {
  BOX_COLLIDERS,
  COMEDY_CHAIR_POS,
  CYLINDER_COLLIDERS,
  DELIVERY_DOOR_POS,
  FESTIVAL_GROUND_POS,
  FESTIVAL_MIC_POS,
  FOOTBALL_GROUND_POS,
  KAVALA_LOUDSPEAKER_POS,
  LANDMARK_INTERACTABLES,
  MARKET_SHOP_POS,
  PARCEL_INTERACT_POS,
  PLAYER_SPAWN_POSITION,
  resolveTownZone,
  SLIPPERY_MOSS_ZONES,
  TEA_BENCH_POS,
  TEA_BLACKBOARD_POS,
  TEA_SHOP_COUNTER_POS,
  VAYANASHALA_CARROM_POS,
  VILLAGE_HALF_SIZE,
  WRONG_DELIVERY_HOUSES,
} from '../../data/worldData';
import { HOME_DECOR_PORCH_POS } from '../../data/homeDecor';
import { DIALOGUE_NODES } from '../../data/dialogue';
import { isShopOpenNow } from '../../data/items';
import { NPCS } from '../../data/npcs';
import { WORLD_COLLECTIBLES } from '../../data/rumors';
import {
  ARCHIVE_EXIT_POS,
  ARCHIVE_INTERIOR_Y,
  ARCHIVE_TABLE_POS,
  computeFestivalReadiness,
  STORY_LORE_ITEMS,
  VAYANASHALA_ARCHIVE_POS,
  VILLAGE_BICYCLE_PARK_POS,
} from '../../data/story';
import { KAVALA_TITLE_MAP } from '../../data/titles';
import { useGameStore } from '../../state/gameStore';
import { useMultiplayer } from '../../state/multiplayerStore';
import {
  COOP_DELIVERY_POS,
  type RemoteAnimState,
} from '../../shared/multiplayerProtocol';
import { LIVE_MULTIPLAYER_STATE } from '../../multiplayer/multiplayerClient';
import { playFootstepSound, playJumpSound, playPaChimeSound, playSlipSound, unlockAudio } from '../../systems/audio';
import { LIVE_CINEMATIC_CAMERA } from '../../systems/cinematicCamera';
import { resolveCameraObstruction, resolvePlayerMovement } from '../../systems/collision';
import { LIVE_DOG_POS } from '../../systems/dogPosition';
import { LIVE_NPC_POSITIONS } from '../../systems/npcPositions';
import { LIVE_PLAYER_POS } from '../../systems/playerPosition';
import { findMossZoneAt, getGroundHeight } from '../../systems/terrain';
import { LIVE_TOUCH_INPUT } from '../../systems/touchInput';
import type { CylinderCollider, InteractableInfo } from '../../types/game';
import { VillageBicycleMesh } from './InteractableMarkers';

const PLAYER_RADIUS = 0.42;
const WALK_SPEED = 5.4;
const SPRINT_SPEED = 9.4;
const JUMP_VELOCITY = 7.2;
const GRAVITY = 20.0;
const CAMERA_DISTANCE = 6.2;

function shortestAngleLerp(current: number, target: number, alpha: number): number {
  let diff = (target - current) % (Math.PI * 2);
  if (diff > Math.PI) diff -= Math.PI * 2;
  if (diff < -Math.PI) diff += Math.PI * 2;
  return current + diff * alpha;
}

export function PlayerController() {
  const { camera, gl } = useThree();
  const {
    state,
    interactWith,
    standUpFromBench,
    closeBlackboard,
    dropParcelAt,
    notifySlipWithoutParcel,
    setNearbyInteractable,
    setPointerLocked,
    setPaused,
    togglePaused,
    closeDialogue,
    toggleTimeOfDay,
    cycleWeather,
    setCurrentZoneName,
    closeMiniGame,
    triggerCrowAttack,
    openPhone,
    closePhone,
    closeShop,
    openMissionsModal,
    closeMissionsModal,
    triggerInconvenientCall,
    openPhotoMode,
    closePhotoMode,
    closeTutorial,
    closeCompletion,
    toggleBicycle,
    dismissCinematic,
  } = useGameStore();
  const mp = useMultiplayer();

  const playerGroupRef = useRef<THREE.Group>(null);
  const bodyTiltRef = useRef<THREE.Group>(null);
  const munduRef = useRef<THREE.Group>(null);
  const munduFoldRef = useRef<THREE.Mesh>(null);
  const leftLegRef = useRef<THREE.Group>(null);
  const rightLegRef = useRef<THREE.Group>(null);
  const leftArmRef = useRef<THREE.Mesh>(null);
  const rightArmRef = useRef<THREE.Mesh>(null);

  const posRef = useRef({
    x: PLAYER_SPAWN_POSITION[0],
    y: PLAYER_SPAWN_POSITION[1],
    z: PLAYER_SPAWN_POSITION[2],
  });
  const velRef = useRef({ x: 0, y: 0, z: 0 });
  const groundedRef = useRef(true);
  const playerYawRef = useRef(Math.PI);
  const cameraYawRef = useRef(0);
  const cameraPitchRef = useRef(0.32);
  const keysRef = useRef<Set<string>>(new Set());
  const isDraggingRef = useRef(false);
  const wasLockedRef = useRef(false);
  const walkCycleRef = useRef(0);
  const lastStepHalfCycleRef = useRef(0);
  const madakkiFactorRef = useRef(0);
  const slipTimerRef = useRef(0);
  const slipCooldownRef = useRef(0);
  const crowTimerRef = useRef(0);
  const crowCooldownRef = useRef(0);
  const sprintCallTimerRef = useRef(0);
  const sprintCallCooldownRef = useRef(0);
  const sprintToggledRef = useRef(false);
  const interactAnimTimerRef = useRef(0);
  const teaSipTimerRef = useRef(0);
  const wasSittingAtBenchRef = useRef(false);
  const camTargetVecRef = useRef(new THREE.Vector3());
  const camLookTargetVecRef = useRef(new THREE.Vector3(0, 1.35, 10));
  const camLookCurrentVecRef = useRef(new THREE.Vector3(0, 1.35, 10));

  const stateRef = useRef(state);
  stateRef.current = state;

  const mpRef = useRef(mp);
  mpRef.current = mp;

  const actionsRef = useRef({
    interactWith,
    standUpFromBench,
    closeBlackboard,
    dropParcelAt,
    notifySlipWithoutParcel,
    setNearbyInteractable,
    setPointerLocked,
    setPaused,
    togglePaused,
    closeDialogue,
    toggleTimeOfDay,
    cycleWeather,
    setCurrentZoneName,
    closeMiniGame,
    triggerCrowAttack,
    openPhone,
    closePhone,
    closeShop,
    openMissionsModal,
    closeMissionsModal,
    triggerInconvenientCall,
    openPhotoMode,
    closePhotoMode,
    closeTutorial,
    closeCompletion,
    toggleBicycle,
    dismissCinematic,
  });
  actionsRef.current = {
    interactWith,
    standUpFromBench,
    closeBlackboard,
    dropParcelAt,
    notifySlipWithoutParcel,
    setNearbyInteractable,
    setPointerLocked,
    setPaused,
    togglePaused,
    closeDialogue,
    toggleTimeOfDay,
    cycleWeather,
    setCurrentZoneName,
    closeMiniGame,
    triggerCrowAttack,
    openPhone,
    closePhone,
    closeShop,
    openMissionsModal,
    closeMissionsModal,
    triggerInconvenientCall,
    openPhotoMode,
    closePhotoMode,
    closeTutorial,
    closeCompletion,
    toggleBicycle,
    dismissCinematic,
  };

  useEffect(() => {
    if (state.playerResetTick === 0) return;
    posRef.current = {
      x: PLAYER_SPAWN_POSITION[0],
      y: getGroundHeight(PLAYER_SPAWN_POSITION[0], PLAYER_SPAWN_POSITION[2]),
      z: PLAYER_SPAWN_POSITION[2],
    };
    velRef.current = { x: 0, y: 0, z: 0 };
    groundedRef.current = true;
    slipTimerRef.current = 0;
    slipCooldownRef.current = 0;
    madakkiFactorRef.current = 0;
    sprintToggledRef.current = false;
    wasSittingAtBenchRef.current = false;
    playerYawRef.current = Math.PI;
    cameraYawRef.current = 0;
    cameraPitchRef.current = 0.32;
    LIVE_PLAYER_POS.x = posRef.current.x;
    LIVE_PLAYER_POS.y = posRef.current.y;
    LIVE_PLAYER_POS.z = posRef.current.z;
    LIVE_PLAYER_POS.yaw = playerYawRef.current;
  }, [state.playerResetTick]);

  useEffect(() => {
    if (state.playerLoadTick === 0 || !state.loadedPlayerTransform) return;
    const target = state.loadedPlayerTransform;
    posRef.current = {
      x: target.x,
      y: state.isInsideArchive ? ARCHIVE_INTERIOR_Y : getGroundHeight(target.x, target.z),
      z: target.z,
    };
    velRef.current = { x: 0, y: 0, z: 0 };
    groundedRef.current = true;
    slipTimerRef.current = 0;
    slipCooldownRef.current = 0;
    madakkiFactorRef.current = 0;
    sprintToggledRef.current = false;
    wasSittingAtBenchRef.current = false;
    playerYawRef.current = target.yaw;
    cameraYawRef.current = 0;
    cameraPitchRef.current = 0.32;
    LIVE_PLAYER_POS.x = posRef.current.x;
    LIVE_PLAYER_POS.y = posRef.current.y;
    LIVE_PLAYER_POS.z = posRef.current.z;
    LIVE_PLAYER_POS.yaw = target.yaw;
  }, [state.playerLoadTick, state.loadedPlayerTransform]);

  useEffect(() => {
    if (!state.settings.sprintToggle) {
      sprintToggledRef.current = false;
    }
  }, [state.settings.sprintToggle]);

  useEffect(() => {
    if (state.interactAnimTick > 0) {
      interactAnimTimerRef.current = 0.44;
    }
  }, [state.interactAnimTick]);

  useEffect(() => {
    if (state.teaSipTick > 0) {
      teaSipTimerRef.current = 1.9;
    }
  }, [state.teaSipTick]);

  useEffect(() => {
    if (
      (state.isPaused ||
        state.isMainMenuOpen ||
        state.isContinuePromptOpen ||
        mp.isMultiplayerModalOpen ||
        mp.isSharedCarromOpen ||
        state.activeDialogueNodeId !== null ||
        state.isBlackboardOpen ||
        state.isSittingAtBench ||
        state.activeMiniGame !== null ||
        state.isPhoneOpen ||
        state.isMissionModalOpen ||
        state.activeShopId !== null ||
        state.isPhotoModeOpen ||
        state.isTutorialOpen ||
        state.isCompletionOpen ||
        state.activeCinematic !== null) &&
      document.pointerLockElement
    ) {
      document.exitPointerLock();
    }
  }, [
    state.isPaused,
    state.isMainMenuOpen,
    state.isContinuePromptOpen,
    mp.isMultiplayerModalOpen,
    mp.isSharedCarromOpen,
    state.activeDialogueNodeId,
    state.isBlackboardOpen,
    state.isSittingAtBench,
    state.activeMiniGame,
    state.isPhoneOpen,
    state.isMissionModalOpen,
    state.activeShopId,
    state.isPhotoModeOpen,
    state.isTutorialOpen,
    state.isCompletionOpen,
    state.activeCinematic,
  ]);

  useEffect(() => {
    const canvas = gl.domElement;

    const handleKeyDown = (e: KeyboardEvent) => {
      unlockAudio();
      const code = e.code;
      keysRef.current.add(code);

      if (code === 'Escape') {
        if (e.repeat) return;
        if (stateRef.current.isContinuePromptOpen || stateRef.current.isMainMenuOpen) {
          return;
        }
        if (stateRef.current.activeCinematic !== null) {
          actionsRef.current.dismissCinematic();
          return;
        }
        if (stateRef.current.isPhotoModeOpen) {
          actionsRef.current.closePhotoMode();
        } else if (stateRef.current.isCompletionOpen) {
          actionsRef.current.closeCompletion();
        } else if (stateRef.current.isTutorialOpen) {
          actionsRef.current.closeTutorial();
        } else if (mpRef.current.isSharedCarromOpen) {
          mpRef.current.closeSharedCarrom();
        } else if (mpRef.current.isMultiplayerModalOpen) {
          mpRef.current.closeMultiplayerModal();
        } else if (stateRef.current.activeShopId !== null) {
          actionsRef.current.closeShop();
        } else if (stateRef.current.isMissionModalOpen) {
          actionsRef.current.closeMissionsModal();
        } else if (stateRef.current.isPhoneOpen) {
          actionsRef.current.closePhone();
        } else if (stateRef.current.activeMiniGame !== null) {
          actionsRef.current.closeMiniGame();
        } else if (stateRef.current.isBlackboardOpen) {
          actionsRef.current.closeBlackboard();
        } else if (stateRef.current.activeDialogueNodeId !== null) {
          actionsRef.current.closeDialogue();
        } else if (stateRef.current.isSittingAtBench) {
          actionsRef.current.standUpFromBench();
        } else {
          actionsRef.current.togglePaused();
        }
        return;
      }

      if (
        stateRef.current.isPaused ||
        stateRef.current.isMainMenuOpen ||
        stateRef.current.isContinuePromptOpen ||
        mpRef.current.isSharedCarromOpen ||
        stateRef.current.activeDialogueNodeId !== null ||
        stateRef.current.isBlackboardOpen ||
        stateRef.current.activeMiniGame !== null ||
        stateRef.current.activeShopId !== null ||
        stateRef.current.isCompletionOpen ||
        stateRef.current.isTutorialOpen ||
        stateRef.current.activeCinematic !== null
      ) {
        return;
      }

      if (e.repeat) {
        return;
      }

      if (
        code === 'KeyB' &&
        !stateRef.current.isInsideArchive &&
        !mpRef.current.isMultiplayerModalOpen &&
        !stateRef.current.isPhoneOpen &&
        !stateRef.current.isMissionModalOpen &&
        !stateRef.current.isPhotoModeOpen
      ) {
        actionsRef.current.toggleBicycle();
        return;
      }

      if (code === 'KeyF' && stateRef.current.isRidingBicycle && !stateRef.current.crowAttackActive) {
        playPaChimeSound();
        return;
      }

      if (code === 'KeyK') {
        if (stateRef.current.isPhotoModeOpen) {
          actionsRef.current.closePhotoMode();
        } else {
          actionsRef.current.openPhotoMode();
        }
        return;
      }

      if (stateRef.current.isPhotoModeOpen) {
        return;
      }

      if (code === 'KeyM') {
        if (mpRef.current.isMultiplayerModalOpen) {
          mpRef.current.closeMultiplayerModal();
        } else {
          mpRef.current.openMultiplayerModal();
        }
        return;
      }

      if (mpRef.current.isMultiplayerModalOpen) {
        return;
      }

      if ((code === 'ShiftLeft' || code === 'ShiftRight') && !e.repeat) {
        if (stateRef.current.settings.sprintToggle) {
          sprintToggledRef.current = !sprintToggledRef.current;
        }
      }

      if (code === 'KeyQ') {
        if (stateRef.current.isMissionModalOpen) {
          actionsRef.current.closeMissionsModal();
        } else {
          actionsRef.current.openMissionsModal();
        }
        return;
      }

      if (stateRef.current.isMissionModalOpen) {
        return;
      }

      if (code === 'KeyP') {
        if (stateRef.current.isPhoneOpen) {
          actionsRef.current.closePhone();
        } else {
          actionsRef.current.openPhone('menu');
        }
        return;
      }

      if (code === 'KeyI') {
        if (stateRef.current.isPhoneOpen && stateRef.current.activePhoneTab === 'inventory') {
          actionsRef.current.closePhone();
        } else {
          actionsRef.current.openPhone('inventory');
        }
        return;
      }

      if (stateRef.current.isPhoneOpen) {
        return;
      }

      if (stateRef.current.isSittingAtBench) {
        if (code === 'Space') {
          e.preventDefault();
          actionsRef.current.standUpFromBench();
        }
        return;
      }

      if (code === 'Space' && groundedRef.current && slipTimerRef.current <= 0) {
        e.preventDefault();
        velRef.current.y = JUMP_VELOCITY;
        groundedRef.current = false;
        playJumpSound();
      }

      if (code === 'KeyE') {
        const target = stateRef.current.nearbyInteractable;
        if (target) {
          if (target.kind === 'coop_parcel' || target.kind === 'coop_delivery') {
            mpRef.current.interactCoopParcel();
          } else if (target.kind === 'carrom_board' && LIVE_MULTIPLAYER_STATE.room) {
            mpRef.current.openSharedCarrom();
          } else {
            actionsRef.current.interactWith(target);
          }
        }
      }

      if (LIVE_MULTIPLAYER_STATE.room) {
        if (code === 'Digit1') mpRef.current.sendEmote('wave');
        if (code === 'Digit2') mpRef.current.sendEmote('namaskaram');
        if (code === 'Digit3') mpRef.current.sendEmote('tea_cheers');
        if (code === 'Digit4') mpRef.current.sendEmote('goal_celebrate');
      }

      if (code === 'KeyT') {
        actionsRef.current.toggleTimeOfDay();
      }

      if (code === 'KeyR') {
        actionsRef.current.cycleWeather();
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      keysRef.current.delete(e.code);
    };

    const handleBlur = () => {
      keysRef.current.clear();
      isDraggingRef.current = false;
    };

    const handleMouseDown = (e: MouseEvent) => {
      unlockAudio();
      if (
        stateRef.current.isPaused ||
        stateRef.current.isMainMenuOpen ||
        stateRef.current.isContinuePromptOpen ||
        mpRef.current.isMultiplayerModalOpen ||
        mpRef.current.isSharedCarromOpen ||
        stateRef.current.activeDialogueNodeId !== null ||
        stateRef.current.isBlackboardOpen ||
        stateRef.current.isSittingAtBench ||
        stateRef.current.activeMiniGame !== null ||
        stateRef.current.isPhoneOpen ||
        stateRef.current.isMissionModalOpen ||
        stateRef.current.activeShopId !== null ||
        stateRef.current.isPhotoModeOpen ||
        stateRef.current.isTutorialOpen ||
        stateRef.current.isCompletionOpen ||
        stateRef.current.activeCinematic !== null
      ) {
        return;
      }
      if (e.button === 0) {
        isDraggingRef.current = true;
        if (document.pointerLockElement !== canvas && canvas.requestPointerLock) {
          try {
            const maybePromise = canvas.requestPointerLock() as unknown as Promise<void> | undefined;
            if (maybePromise && typeof maybePromise.catch === 'function') {
              maybePromise.catch(() => {});
            }
          } catch {
            // Drag camera fallback remains available.
          }
        }
      }
    };

    const handleMouseUp = () => {
      isDraggingRef.current = false;
    };

    const handleMouseMove = (e: MouseEvent) => {
      if (
        stateRef.current.isPaused ||
        stateRef.current.isMainMenuOpen ||
        stateRef.current.isContinuePromptOpen ||
        mpRef.current.isMultiplayerModalOpen ||
        mpRef.current.isSharedCarromOpen ||
        stateRef.current.activeDialogueNodeId !== null ||
        stateRef.current.activeMiniGame !== null ||
        stateRef.current.isPhoneOpen ||
        stateRef.current.isMissionModalOpen ||
        stateRef.current.activeShopId !== null ||
        stateRef.current.isPhotoModeOpen ||
        stateRef.current.isTutorialOpen ||
        stateRef.current.isCompletionOpen ||
        stateRef.current.activeCinematic !== null
      ) {
        return;
      }
      const locked = document.pointerLockElement === canvas;
      if (!locked && !isDraggingRef.current) return;

      const sens = stateRef.current.settings.cameraSensitivity;
      const pitchSign = stateRef.current.settings.invertCameraY ? -1 : 1;
      cameraYawRef.current -= e.movementX * 0.0024 * sens;
      cameraPitchRef.current = Math.max(
        0.08,
        Math.min(1.05, cameraPitchRef.current + e.movementY * 0.002 * sens * pitchSign),
      );
    };

    const handlePointerLockChange = () => {
      const locked = document.pointerLockElement === canvas;
      actionsRef.current.setPointerLocked(locked);
      if (
        wasLockedRef.current &&
        !locked &&
        !stateRef.current.isPaused &&
        !stateRef.current.isMainMenuOpen &&
        !stateRef.current.isContinuePromptOpen &&
        !mpRef.current.isMultiplayerModalOpen &&
        !mpRef.current.isSharedCarromOpen &&
        stateRef.current.activeDialogueNodeId === null &&
        !stateRef.current.isBlackboardOpen &&
        !stateRef.current.isSittingAtBench &&
        stateRef.current.activeMiniGame === null &&
        !stateRef.current.isPhoneOpen &&
        !stateRef.current.isMissionModalOpen &&
        stateRef.current.activeShopId === null
      ) {
        actionsRef.current.setPaused(true);
      }
      wasLockedRef.current = locked;
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    window.addEventListener('blur', handleBlur);
    window.addEventListener('mouseup', handleMouseUp);
    window.addEventListener('mousemove', handleMouseMove);
    canvas.addEventListener('mousedown', handleMouseDown);
    document.addEventListener('pointerlockchange', handlePointerLockChange);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      window.removeEventListener('blur', handleBlur);
      window.removeEventListener('mouseup', handleMouseUp);
      window.removeEventListener('mousemove', handleMouseMove);
      canvas.removeEventListener('mousedown', handleMouseDown);
      document.removeEventListener('pointerlockchange', handlePointerLockChange);
    };
  }, [gl]);

  const hasParcel = state.inventory.some((item) => item.id === 'tea_shop_parcel');
  const hasSnackParcel = state.inventory.some((item) => item.id === 'snack_parcel');
  const carryingAnyParcel = hasParcel || hasSnackParcel;

  useFrame(({ clock }, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    const currentState = stateRef.current;
    const controlsFrozen =
      currentState.isPaused ||
      currentState.isMainMenuOpen ||
      currentState.isContinuePromptOpen ||
      mpRef.current.isMultiplayerModalOpen ||
      mpRef.current.isSharedCarromOpen ||
      currentState.activeDialogueNodeId !== null ||
      currentState.isBlackboardOpen ||
      currentState.isSittingAtBench ||
      currentState.activeMiniGame !== null ||
      currentState.isPhoneOpen ||
      currentState.isMissionModalOpen ||
      currentState.activeShopId !== null ||
      currentState.isPhotoModeOpen ||
      currentState.isTutorialOpen ||
      currentState.isCompletionOpen ||
      currentState.activeCinematic !== null;
    const isWet = currentState.weather !== 'clear';

    if (slipCooldownRef.current > 0) {
      slipCooldownRef.current = Math.max(0, slipCooldownRef.current - dt);
    }
    if (crowCooldownRef.current > 0) {
      crowCooldownRef.current = Math.max(0, crowCooldownRef.current - dt);
    }
    if (sprintCallCooldownRef.current > 0) {
      sprintCallCooldownRef.current = Math.max(0, sprintCallCooldownRef.current - dt);
    }

    let wantsSprint = false;
    let horizSpeed = 0;

    if (!controlsFrozen) {
      const keys = keysRef.current;

      // Consume queued mobile touch look & jump cleanly
      if (LIVE_TOUCH_INPUT.lookDx !== 0 || LIVE_TOUCH_INPUT.lookDy !== 0) {
        const sens = 0.004 * Math.max(0.4, currentState.mouseSensitivity);
        const ySign = currentState.settings.invertCameraY ? -1 : 1;
        cameraYawRef.current -= LIVE_TOUCH_INPUT.lookDx * sens;
        cameraPitchRef.current = Math.max(
          0.08,
          Math.min(1.05, cameraPitchRef.current + LIVE_TOUCH_INPUT.lookDy * sens * ySign),
        );
        LIVE_TOUCH_INPUT.lookDx = 0;
        LIVE_TOUCH_INPUT.lookDy = 0;
      }
      if (LIVE_TOUCH_INPUT.jumpQueued) {
        LIVE_TOUCH_INPUT.jumpQueued = false;
        if (groundedRef.current && slipTimerRef.current <= 0) {
          velRef.current.y = JUMP_VELOCITY;
          groundedRef.current = false;
          playJumpSound();
        }
      }

      if (slipTimerRef.current > 0) {
        // Funny slip recovery slide (decays smoothly so player always recovers quickly)
        slipTimerRef.current = Math.max(0, slipTimerRef.current - dt);
        const drag = Math.exp(-3.4 * dt);
        velRef.current.x *= drag;
        velRef.current.z *= drag;
      } else {
        let inputForward = LIVE_TOUCH_INPUT.moveY;
        let inputRight = LIVE_TOUCH_INPUT.moveX;

        if (keys.has('KeyW') || keys.has('ArrowUp')) inputForward += 1;
        if (keys.has('KeyS') || keys.has('ArrowDown')) inputForward -= 1;
        if (keys.has('KeyD') || keys.has('ArrowRight')) inputRight += 1;
        if (keys.has('KeyA') || keys.has('ArrowLeft')) inputRight -= 1;

        const camYaw = cameraYawRef.current;
        const forwardX = -Math.sin(camYaw);
        const forwardZ = -Math.cos(camYaw);
        const rightX = Math.cos(camYaw);
        const rightZ = -Math.sin(camYaw);

        let dirX = forwardX * inputForward + rightX * inputRight;
        let dirZ = forwardZ * inputForward + rightZ * inputRight;
        const dirMag = Math.hypot(dirX, dirZ);

        if (dirMag > 0.001) {
          dirX /= dirMag;
          dirZ /= dirMag;
          wantsSprint =
            LIVE_TOUCH_INPUT.sprint ||
            (currentState.settings.sprintToggle
              ? sprintToggledRef.current
              : keys.has('ShiftLeft') || keys.has('ShiftRight'));
          const wetSpeedScale = isWet ? (wantsSprint ? 0.96 : 0.92) : 1.0;
          const liveCoop = LIVE_MULTIPLAYER_STATE.room?.coopParcel;
          const localMpId = LIVE_MULTIPLAYER_STATE.localPlayerId;
          const isCarryingCoop = Boolean(
            liveCoop?.status === 'carrying' && localMpId && liveCoop.carrierIds.includes(localMpId),
          );
          const coopSpeedScale = isCarryingCoop ? 0.72 : 1.0;
          const bikeSpeedBoost = currentState.isRidingBicycle ? 10.6 : wantsSprint ? SPRINT_SPEED : WALK_SPEED;
          const targetSpeed = bikeSpeedBoost * wetSpeedScale * coopSpeedScale;
          const accel = isWet ? 11.0 : 18.0;
          const blend = Math.min(1, dt * accel);

          velRef.current.x += (dirX * targetSpeed - velRef.current.x) * blend;
          velRef.current.z += (dirZ * targetSpeed - velRef.current.z) * blend;

          const desiredYaw = Math.atan2(dirX, dirZ);
          playerYawRef.current = shortestAngleLerp(
            playerYawRef.current,
            desiredYaw,
            Math.min(1, dt * 12),
          );
        } else {
          // Wet ground retains slightly more gentle momentum when releasing keys
          const decel = isWet ? 8.5 : 16.0;
          const blend = Math.min(1, dt * decel);
          velRef.current.x += (0 - velRef.current.x) * blend;
          velRef.current.z += (0 - velRef.current.z) * blend;
        }
      }

      horizSpeed = Math.hypot(velRef.current.x, velRef.current.z);

      if (horizSpeed > 0.02) {
        const targetX = posRef.current.x + velRef.current.x * dt;
        const targetZ = posRef.current.z + velRef.current.z * dt;

        if (currentState.isInsideArchive) {
          posRef.current.x = Math.max(-4.8, Math.min(4.8, targetX));
          posRef.current.z = Math.max(-3.0, Math.min(3.5, targetZ));
          // Keep clear of central reading table ([0, -1.1], 2.8 x 1.4)
          if (Math.abs(posRef.current.x) < 1.75 && posRef.current.z > -2.1 && posRef.current.z < -0.1) {
            if (Math.abs(posRef.current.z - -0.1) < Math.abs(posRef.current.z - -2.1)) {
              posRef.current.z = -0.1;
            } else {
              posRef.current.z = -2.1;
            }
          }
        } else {
          // Include live NPC positions so player collides cleanly with moving townsfolk
          const liveNpcColliders: CylinderCollider[] = [];
          for (const [npcId, npcPos] of LIVE_NPC_POSITIONS.entries()) {
            liveNpcColliders.push({ id: npcId, x: npcPos.x, z: npcPos.z, radius: 0.4 });
          }

          const resolved = resolvePlayerMovement(
            targetX,
            targetZ,
            PLAYER_RADIUS,
            BOX_COLLIDERS,
            [...CYLINDER_COLLIDERS, ...liveNpcColliders],
            VILLAGE_HALF_SIZE,
          );
          posRef.current.x = resolved.x;
          posRef.current.z = resolved.z;
        }
      }

      // Slope-aware vertical movement
      const wasGrounded = groundedRef.current;
      const groundY = currentState.isInsideArchive
        ? ARCHIVE_INTERIOR_Y
        : getGroundHeight(posRef.current.x, posRef.current.z);

      if (wasGrounded && velRef.current.y <= 0) {
        const heightDiff = posRef.current.y - groundY;
        if (Math.abs(heightDiff) <= 0.42) {
          // Follow upward and downward slopes smoothly without bouncing
          posRef.current.y = groundY;
          velRef.current.y = 0;
          groundedRef.current = true;
        } else {
          groundedRef.current = false;
        }
      }

      if (!groundedRef.current) {
        velRef.current.y -= GRAVITY * dt;
        posRef.current.y += velRef.current.y * dt;
        if (posRef.current.y <= groundY) {
          posRef.current.y = groundY;
          velRef.current.y = 0;
          groundedRef.current = true;
          if (horizSpeed > 0.5) {
            playFootstepSound(isWet, wantsSprint);
          }
        }
      }

      // Slippery wet laterite moss check while sprinting in outdoor rain
      if (
        !currentState.isInsideArchive &&
        isWet &&
        wantsSprint &&
        groundedRef.current &&
        slipTimerRef.current <= 0 &&
        slipCooldownRef.current <= 0 &&
        horizSpeed > 5.8
      ) {
        const moss = findMossZoneAt(posRef.current.x, posRef.current.z, SLIPPERY_MOSS_ZONES);
        if (moss) {
          slipTimerRef.current = 1.05;
          slipCooldownRef.current = 3.2;
          const slideNorm = Math.max(0.001, horizSpeed);
          velRef.current.x = (velRef.current.x / slideNorm) * 6.4;
          velRef.current.z = (velRef.current.z / slideNorm) * 6.4;
          playSlipSound();

          const carryingParcel = currentState.inventory.some(
            (item) => item.id === 'tea_shop_parcel',
          );
          if (carryingParcel) {
            // Drop parcel safely nearby outside colliders and canal
            const dropSafe = resolvePlayerMovement(
              posRef.current.x + (velRef.current.x / slideNorm) * 1.45,
              posRef.current.z + (velRef.current.z / slideNorm) * 1.45,
              0.48,
              BOX_COLLIDERS,
              CYLINDER_COLLIDERS,
              VILLAGE_HALF_SIZE,
            );
            const dropY = getGroundHeight(dropSafe.x, dropSafe.z);
            actionsRef.current.dropParcelAt([dropSafe.x, dropY, dropSafe.z]);
          } else {
            actionsRef.current.notifySlipWithoutParcel();
          }
          if (sprintCallCooldownRef.current <= 0) {
            sprintCallCooldownRef.current = 45;
            actionsRef.current.triggerInconvenientCall('slip');
          }
        }
      }

      // Friend calls right when you are mid madakki-kuthal sprint!
      if (wantsSprint && horizSpeed > 5.0 && sprintCallCooldownRef.current <= 0) {
        sprintCallTimerRef.current += dt;
        if (sprintCallTimerRef.current >= 14.0) {
          sprintCallTimerRef.current = 0;
          sprintCallCooldownRef.current = 55;
          actionsRef.current.triggerInconvenientCall('sprint');
        }
      } else {
        sprintCallTimerRef.current = Math.max(0, sprintCallTimerRef.current - dt * 0.5);
      }

      // Outdoor Crow Swoop check while carrying snacks or Mystery Parcel
      const carryingFoodOrParcel = currentState.inventory.some(
        (item) => item.id === 'snack_parcel' || item.id === 'tea_shop_parcel',
      );
      if (
        !currentState.isInsideArchive &&
        carryingFoodOrParcel &&
        !currentState.crowAttackActive &&
        crowCooldownRef.current <= 0 &&
        horizSpeed > 1.2
      ) {
        crowTimerRef.current += dt;
        if (crowTimerRef.current >= 10.5) {
          crowTimerRef.current = 0;
          crowCooldownRef.current = 22.0;
          actionsRef.current.triggerCrowAttack(false);
        }
      } else {
        crowTimerRef.current = Math.max(0, crowTimerRef.current - dt * 0.5);
      }

      // Evaluate nearest interactable (Archive Interior vs Outdoor Vellimala world)
      if (currentState.isInsideArchive) {
        const indoorCandidates: InteractableInfo[] = [
          {
            id: 'archive_exit_door',
            kind: 'exit_archive',
            label: 'Step Back Down to Vayanashala Stairs',
            position: ARCHIVE_EXIT_POS,
            radius: 2.3,
          },
          {
            id: 'archive_table_register',
            kind: 'archive_register',
            label: 'Read 1998 Committee Register Ledger',
            position: ARCHIVE_TABLE_POS,
            radius: 2.4,
          },
        ];
        let bestIndoor: InteractableInfo | null = null;
        let bestDistSq = Infinity;
        for (const candidate of indoorCandidates) {
          const dx = posRef.current.x - candidate.position[0];
          const dz = posRef.current.z - candidate.position[2];
          const distSq = dx * dx + dz * dz;
          if (distSq <= candidate.radius * candidate.radius && distSq < bestDistSq) {
            bestIndoor = candidate;
            bestDistSq = distSq;
          }
        }
        actionsRef.current.setNearbyInteractable(bestIndoor);
        actionsRef.current.setCurrentZoneName('Vayanashala Upper Archive (വായനശാല മുകൾമുറി)');
      } else {
      const candidates: InteractableInfo[] = [
        {
          id: 'delivery_door',
          kind: 'delivery_door',
          label:
            currentState.missionStage === 'deliver_parcel'
              ? 'Deliver Parcel to Menon House'
              : 'Inspect Menon House Door',
          position: DELIVERY_DOOR_POS,
          radius: 2.9,
        },
      ];

      for (const npc of NPCS) {
        const livePos = LIVE_NPC_POSITIONS.get(npc.id);
        if (!livePos) continue;
        candidates.push({
          id: npc.id,
          npcId: npc.id,
          kind: 'npc',
          label: `Talk to ${npc.name} (${npc.roleTitle})`,
          position: [livePos.x, livePos.y, livePos.z],
          radius: npc.interactionRange,
        });
      }

      if (
        currentState.missionStage === 'not_started' ||
        currentState.missionStage === 'collect_parcel'
      ) {
        candidates.push({
          id: 'tea_shop_parcel',
          kind: 'parcel',
          label: 'Pick up Mystery Parcel',
          position: PARCEL_INTERACT_POS,
          radius: 2.7,
        });
      }

      if (currentState.droppedParcelPosition) {
        candidates.push({
          id: 'dropped_parcel',
          kind: 'parcel',
          label: 'Pick up Dropped Parcel',
          position: currentState.droppedParcelPosition,
          radius: 2.8,
        });
      }

      if (currentState.droppedSnackPosition) {
        candidates.push({
          id: 'dropped_snack',
          kind: 'parcel',
          label: 'Pick up Dropped Pazhampori & Fish Parcel',
          position: currentState.droppedSnackPosition,
          radius: 2.8,
        });
      }

      for (const landmark of LANDMARK_INTERACTABLES) {
        candidates.push(landmark);
      }

      for (const lore of STORY_LORE_ITEMS) {
        const loreUnlocked =
          currentState.worldMemory.storyChapter >= lore.chapterHint ||
          currentState.worldMemory.readingRoomUnlocked;
        if (loreUnlocked && !currentState.worldMemory.discoveredLoreIds.includes(lore.id)) {
          candidates.push({
            id: lore.id,
            kind: 'story_lore',
            loreId: lore.id,
            label: `Inspect Archive Clue: ${lore.title}`,
            position: lore.position,
            radius: 2.5,
          });
        }
      }

      if (currentState.worldMemory.hasBicycle && !currentState.isRidingBicycle) {
        candidates.push({
          id: 'village_bicycle_park',
          kind: 'village_bicycle',
          label: "Ride Kunjuettan's Vintage Cycle [B]",
          position: VILLAGE_BICYCLE_PARK_POS,
          radius: 2.6,
        });
      }

      candidates.push(
        {
          id: 'vayanashala_archive_door',
          kind: 'vayanashala_archive',
          label:
            currentState.worldMemory.readingRoomUnlocked || currentState.worldMemory.storyChapter >= 3
              ? 'Inspect Upper Vayanashala Reading Archive'
              : 'Locked Upper Reading Archive Door (1998 Padlock)',
          position: VAYANASHALA_ARCHIVE_POS,
          radius: 2.8,
        },
        {
          id: 'tea_blackboard',
          kind: 'blackboard',
          label: 'Read Tea Shop Blackboard',
          position: TEA_BLACKBOARD_POS,
          radius: 2.65,
        },
        {
          id: 'tea_bench',
          kind: 'tea_bench',
          label: 'Sit on Tea Shop Bench',
          position: TEA_BENCH_POS,
          radius: 2.45,
        },
        {
          id: 'kavala_loudspeaker',
          kind: 'loudspeaker',
          label:
            currentState.damageControlStage === 'investigate_speaker'
              ? 'Investigate Junction Loudspeaker'
              : 'Inspect Junction Loudspeaker',
          position: KAVALA_LOUDSPEAKER_POS,
          radius: 3.1,
        },
        {
          id: 'vayanashala_carrom',
          kind: 'carrom_board',
          label: 'Play Carrom Match at Vayanashala',
          position: VAYANASHALA_CARROM_POS,
          radius: 2.8,
        },
        {
          id: 'football_penalty',
          kind: 'football_pitch',
          label: 'Play Penalty Shootout (Football Ground)',
          position: FOOTBALL_GROUND_POS,
          radius: 3.2,
        },
        {
          id: 'player_home_decor',
          kind: 'home_decor',
          label: 'Decorate Tharavadu Porch & Trophy Shelf',
          position: HOME_DECOR_PORCH_POS,
          radius: 2.9,
        },
        {
          id: 'festival_nilavilakku',
          kind: 'festival_lamp',
          label: 'Light Utsava Festival Lamp',
          position: FESTIVAL_GROUND_POS,
          radius: 3.1,
        },
        {
          id: 'festival_mic_check',
          kind: 'mic_check',
          label: 'Start Loudspeaker Mic Check',
          position: FESTIVAL_MIC_POS,
          radius: 3.0,
        },
        {
          id: 'shop_chaya_kada',
          kind: 'shop',
          shopId: 'chaya_kada',
          label: "Open Chandran's Tea & Snack Shop",
          position: TEA_SHOP_COUNTER_POS,
          radius: 2.25,
        },
        {
          id: 'shop_market_stall',
          kind: 'shop',
          shopId: 'market_stall',
          label: isShopOpenNow('market_stall', currentState.timeOfDay)
            ? 'Browse Chanthapadi Market & Cosmetics Shop'
            : 'Chanthapadi Market (Closed at Night)',
          position: MARKET_SHOP_POS,
          radius: 3.2,
        },
        {
          id: 'vayanashala_comedy_chair',
          kind: 'comedy_chair',
          label: 'Move White Plastic Chair',
          position: COMEDY_CHAIR_POS,
          radius: 2.3,
        },
        {
          id: 'pappu_stray_dog',
          kind: 'stray_dog',
          label: 'Pet Pappu (Kavala Indie Dog)',
          position: [LIVE_DOG_POS.x, LIVE_DOG_POS.y, LIVE_DOG_POS.z],
          radius: 2.3,
        },
      );

      const isWeddingActive = currentState.questStates.wrong_wedding_parcel?.status === 'active';
      if (
        (currentState.missionStage === 'deliver_parcel' &&
          currentState.droppedParcelPosition === null) ||
        isWeddingActive
      ) {
        for (const wrongHouse of WRONG_DELIVERY_HOUSES) {
          candidates.push({
            id: wrongHouse.id,
            kind: 'wrong_delivery_door',
            label: isWeddingActive
              ? `Deliver Wedding Parcel to ${wrongHouse.name}`
              : `Try Delivering to ${wrongHouse.name}`,
            position: wrongHouse.position,
            radius: 2.7,
            inspectionMessage: wrongHouse.name,
          });
        }
      }

      for (const item of WORLD_COLLECTIBLES) {
        if (currentState.collectedItemIds.includes(item.id)) continue;
        candidates.push({
          id: `collectible_${item.id}`,
          kind: 'collectible',
          collectibleId: item.id,
          label: `Pick up ${item.name}`,
          position: item.position,
          radius: 2.5,
        });
      }

      const liveRoom = LIVE_MULTIPLAYER_STATE.room;
      const localMpId = LIVE_MULTIPLAYER_STATE.localPlayerId;
      if (liveRoom) {
        const parcel = liveRoom.coopParcel;
        const holdingNow = Boolean(localMpId && parcel.carrierIds.includes(localMpId));
        if (parcel.status === 'carrying' && holdingNow) {
          candidates.push({
            id: 'coop_delivery',
            kind: 'coop_delivery',
            label: 'Deliver Co-op Crate Together to Menon House',
            position: COOP_DELIVERY_POS,
            radius: 4.5,
          });
        } else if (parcel.status !== 'carrying' && parcel.status !== 'completed') {
          const label =
            parcel.status === 'waiting_second'
              ? holdingNow
                ? 'Release Co-op Crate Grip (Waiting for Partner)'
                : 'Grab Other Side of Co-op Crate (Team Carry!)'
              : parcel.status === 'dropped'
                ? 'Pick up Dropped Co-op Crate'
                : 'Lift Large Co-op Crate (Needs 2 Players)';
          candidates.push({
            id: 'coop_parcel',
            kind: 'coop_parcel',
            label,
            position: [parcel.x, parcel.y, parcel.z],
            radius: 3.8,
          });
        }
      }

      const readinessNow = computeFestivalReadiness({
        questStates: currentState.questStates,
        discoveredLoreCount: currentState.worldMemory.discoveredLoreIds.length,
        festivalTasksCompleted: currentState.festivalTasksCompleted,
        carromWins: currentState.carromWins,
        footballGoalsScored: currentState.footballGoalsScored,
      });
      if (readinessNow >= 45 || currentState.worldMemory.storyChapter >= 4) {
        candidates.push({
          id: 'utsava_festival_crowd',
          kind: 'festival_applause',
          label: 'Celebrate & Applaud with Utsava Crowd',
          position: [FESTIVAL_GROUND_POS[0] - 3.6, 0.5, FESTIVAL_GROUND_POS[2] + 1.4],
          radius: 2.8,
        });
      }

      let best: InteractableInfo | null = null;
      let bestDistSq = Infinity;
      for (const candidate of candidates) {
        const dx = posRef.current.x - candidate.position[0];
        const dz = posRef.current.z - candidate.position[2];
        const distSq = dx * dx + dz * dz;
        if (distSq <= candidate.radius * candidate.radius && distSq < bestDistSq) {
          best = candidate;
          bestDistSq = distSq;
        }
      }
      actionsRef.current.setNearbyInteractable(best);
      actionsRef.current.setCurrentZoneName(resolveTownZone(posRef.current.x, posRef.current.z));
      }
    }

    // Smooth Madakki-Kuthal mundu fold transition (0 = full mundu, 1 = folded up for sprinting)
    const targetMadakki =
      !controlsFrozen && wantsSprint && horizSpeed > 2.2 && slipTimerRef.current <= 0 ? 1 : 0;
    madakkiFactorRef.current += (targetMadakki - madakkiFactorRef.current) * Math.min(1, dt * 10);
    const madakki = madakkiFactorRef.current;

    if (interactAnimTimerRef.current > 0) {
      interactAnimTimerRef.current = Math.max(0, interactAnimTimerRef.current - dt);
    }
    if (teaSipTimerRef.current > 0) {
      teaSipTimerRef.current = Math.max(0, teaSipTimerRef.current - dt);
    }

    if (munduRef.current) {
      munduRef.current.scale.set(1 + madakki * 0.09, 1 - madakki * 0.54, 1 + madakki * 0.09);
      munduRef.current.position.y = 0.44 + madakki * 0.22;
      munduRef.current.rotation.z = Math.sin(walkCycleRef.current) * 0.07 * madakki;
    }
    if (munduFoldRef.current) {
      munduFoldRef.current.scale.set(1 + madakki * 0.16, 1 + madakki * 0.72, 1 + madakki * 0.16);
    }

    // Character transform, bench sitting pose, slip tilt, limb animation & footstep triggers
    if (currentState.isSittingAtBench) {
      posRef.current.x = TEA_BENCH_POS[0];
      posRef.current.y = 0.28;
      posRef.current.z = TEA_BENCH_POS[2];
      playerYawRef.current = Math.PI; // Facing Tea Shop counter
      wasSittingAtBenchRef.current = true;
    } else if (wasSittingAtBenchRef.current) {
      // Step clear of bench plank and nearby NPC colliders so player never stands up wedged
      wasSittingAtBenchRef.current = false;
      const safeStep = resolvePlayerMovement(
        TEA_BENCH_POS[0] + 0.55,
        TEA_BENCH_POS[2] + 0.9,
        PLAYER_RADIUS,
        BOX_COLLIDERS,
        CYLINDER_COLLIDERS,
        VILLAGE_HALF_SIZE,
      );
      posRef.current.x = safeStep.x;
      posRef.current.z = safeStep.z;
      posRef.current.y = getGroundHeight(safeStep.x, safeStep.z);
      velRef.current = { x: 0, y: 0, z: 0 };
      groundedRef.current = true;
      playerYawRef.current = 0;
    }

    const elapsed = clock.getElapsedTime();
    const isMoving = !controlsFrozen && slipTimerRef.current <= 0 && horizSpeed > 0.35 && groundedRef.current;
    const walkBob = isMoving
      ? Math.abs(Math.sin(walkCycleRef.current)) * (wantsSprint ? 0.055 : 0.032)
      : Math.sin(elapsed * 2.1) * 0.012;

    if (playerGroupRef.current) {
      playerGroupRef.current.position.set(posRef.current.x, posRef.current.y + walkBob, posRef.current.z);
      playerGroupRef.current.rotation.y = playerYawRef.current;
    }

    LIVE_PLAYER_POS.x = posRef.current.x;
    LIVE_PLAYER_POS.y = posRef.current.y;
    LIVE_PLAYER_POS.z = posRef.current.z;
    LIVE_PLAYER_POS.yaw = playerYawRef.current;

    if (LIVE_MULTIPLAYER_STATE.room) {
      const liveCoop = LIVE_MULTIPLAYER_STATE.room.coopParcel;
      const localMpId = LIVE_MULTIPLAYER_STATE.localPlayerId;
      const carryingCoop = Boolean(
        liveCoop.status === 'carrying' && localMpId && liveCoop.carrierIds.includes(localMpId),
      );
      const isCurrentlyMoving =
        !controlsFrozen && slipTimerRef.current <= 0 && horizSpeed > 0.35 && groundedRef.current;
      const animState: RemoteAnimState = currentState.isSittingAtBench
        ? 'sit'
        : slipTimerRef.current > 0
          ? 'slip'
          : interactAnimTimerRef.current > 0
            ? 'interact'
            : carryingAnyParcel || carryingCoop
              ? 'carry'
              : !groundedRef.current
                ? 'jump'
                : isCurrentlyMoving
                  ? wantsSprint
                    ? 'sprint'
                    : 'walk'
                  : 'idle';

      mpRef.current.syncLocalPlayer({
        x: posRef.current.x,
        y: posRef.current.y,
        z: posRef.current.z,
        yaw: playerYawRef.current,
        vx: velRef.current.x,
        vz: velRef.current.z,
        anim: animState,
        isSprinting: isCurrentlyMoving && wantsSprint,
      });
    }

    const isSlipping = slipTimerRef.current > 0;
    const interactReach = interactAnimTimerRef.current > 0
      ? Math.sin((interactAnimTimerRef.current / 0.44) * Math.PI)
      : 0;
    if (bodyTiltRef.current) {
      if (isSlipping) {
        // Dramatic comedy backwards slip + fast stand-up recovery at end of timer
        const progress = 1 - slipTimerRef.current / 1.05;
        const arc = progress < 0.72 ? Math.sin((progress / 0.72) * Math.PI * 0.85) : (1 - progress) / 0.28;
        bodyTiltRef.current.rotation.x = -1.08 * arc;
        bodyTiltRef.current.rotation.z = Math.sin(elapsed * 14) * 0.18 * arc;
        bodyTiltRef.current.position.y = -0.24 * arc;
      } else {
        const sprintLean = isMoving && wantsSprint ? 0.12 * madakki : 0;
        const interactNod = interactReach * 0.16;
        const targetRotX = sprintLean + interactNod;
        const animLerp = Math.min(1, dt * 12);
        bodyTiltRef.current.rotation.x += (targetRotX - bodyTiltRef.current.rotation.x) * animLerp;
        bodyTiltRef.current.rotation.z += (0 - bodyTiltRef.current.rotation.z) * animLerp;
        bodyTiltRef.current.position.y += (0 - bodyTiltRef.current.position.y) * animLerp;
      }
    }

    if (isMoving) {
      const strideRate = wantsSprint ? 13.8 : 9.2;
      walkCycleRef.current += dt * strideRate;
      const halfCycle = Math.floor(walkCycleRef.current / Math.PI);
      if (halfCycle !== lastStepHalfCycleRef.current) {
        lastStepHalfCycleRef.current = halfCycle;
        playFootstepSound(isWet, wantsSprint);
      }
    } else {
      lastStepHalfCycleRef.current = 0;
    }

    const swingAmp = wantsSprint ? 0.9 : 0.6;
    const swing = isMoving ? Math.sin(walkCycleRef.current) * swingAmp : 0;
    const limbBlend = Math.min(1, dt * 14);

    if (leftLegRef.current && rightLegRef.current) {
      let targetLeftLeg = 0;
      let targetRightLeg = 0;
      if (currentState.isSittingAtBench) {
        targetLeftLeg = -1.25;
        targetRightLeg = -1.25;
      } else if (isSlipping) {
        const flail = Math.sin(elapsed * 20) * 0.5;
        targetLeftLeg = -0.75 + flail;
        targetRightLeg = -0.55 - flail;
      } else if (!groundedRef.current) {
        targetLeftLeg = 0.4;
        targetRightLeg = -0.4;
      } else {
        targetLeftLeg = swing;
        targetRightLeg = -swing;
      }
      leftLegRef.current.rotation.x += (targetLeftLeg - leftLegRef.current.rotation.x) * limbBlend;
      rightLegRef.current.rotation.x += (targetRightLeg - rightLegRef.current.rotation.x) * limbBlend;
    }

    if (leftArmRef.current && rightArmRef.current) {
      let targetLeftX = -swing * 0.78 + Math.sin(elapsed * 2.1) * 0.03;
      let targetRightX = swing * 0.78 - Math.sin(elapsed * 2.1) * 0.03;
      let targetLeftZ = wantsSprint && isMoving ? 0.12 : 0.04;
      let targetRightZ = wantsSprint && isMoving ? -0.12 : -0.04;

      if (isSlipping) {
        const wave = Math.sin(elapsed * 24) * 0.9;
        targetLeftX = -2.2 + wave;
        targetRightX = -2.2 - wave;
      } else if (teaSipTimerRef.current > 0) {
        // Tea drinking sip raise motion on right arm
        const sipWave = Math.sin((1.9 - teaSipTimerRef.current) * 3.8);
        targetRightX = -1.35 + sipWave * 0.16;
        targetRightZ = 0.28;
        if (currentState.isSittingAtBench) {
          targetLeftX = -0.35;
        }
      } else if (interactReach > 0.02) {
        // Reaching / offering / knocking interaction gesture
        targetRightX = -1.15 * interactReach;
        targetRightZ = 0.1 * interactReach;
      } else if (
        carryingAnyParcel ||
        Boolean(
          LIVE_MULTIPLAYER_STATE.room?.coopParcel.status === 'carrying' &&
            LIVE_MULTIPLAYER_STATE.localPlayerId &&
            LIVE_MULTIPLAYER_STATE.room.coopParcel.carrierIds.includes(
              LIVE_MULTIPLAYER_STATE.localPlayerId,
            ),
        )
      ) {
        const carryBob = isMoving ? Math.sin(walkCycleRef.current * 2) * 0.05 : 0;
        targetLeftX = -0.88 + carryBob;
        targetRightX = -0.88 + carryBob;
        targetLeftZ = 0.14;
        targetRightZ = -0.14;
      } else if (currentState.isSittingAtBench) {
        targetLeftX = -0.35;
        targetRightX = -0.35;
      }

      leftArmRef.current.rotation.x += (targetLeftX - leftArmRef.current.rotation.x) * limbBlend;
      rightArmRef.current.rotation.x += (targetRightX - rightArmRef.current.rotation.x) * limbBlend;
      leftArmRef.current.rotation.z += (targetLeftZ - leftArmRef.current.rotation.z) * limbBlend;
      rightArmRef.current.rotation.z += (targetRightZ - rightArmRef.current.rotation.z) * limbBlend;
    }

    // Smooth camera framing: Story Cinematic (with gentle dolly drift) -> Character-Focused Dialogue Framing -> Third-Person Orbit
    const elapsedTime = clock.getElapsedTime();
    if (currentState.activeCinematic !== null && LIVE_CINEMATIC_CAMERA.active) {
      const driftWeight = Math.sin(elapsedTime * 0.42) * 0.5 + 0.5;
      camTargetVecRef.current.set(
        LIVE_CINEMATIC_CAMERA.pos[0] + LIVE_CINEMATIC_CAMERA.drift[0] * driftWeight,
        LIVE_CINEMATIC_CAMERA.pos[1] + LIVE_CINEMATIC_CAMERA.drift[1] * driftWeight,
        LIVE_CINEMATIC_CAMERA.pos[2] + LIVE_CINEMATIC_CAMERA.drift[2] * driftWeight,
      );
      camLookTargetVecRef.current.set(
        LIVE_CINEMATIC_CAMERA.lookAt[0],
        LIVE_CINEMATIC_CAMERA.lookAt[1],
        LIVE_CINEMATIC_CAMERA.lookAt[2],
      );
      camera.position.lerp(camTargetVecRef.current, Math.min(1, dt * 3.8));
      camLookCurrentVecRef.current.lerp(camLookTargetVecRef.current, Math.min(1, dt * 4.5));
      camera.lookAt(camLookCurrentVecRef.current);
    } else if (currentState.activeDialogueNodeId !== null && currentState.activeNpcId) {
      const npcPos = LIVE_NPC_POSITIONS.get(currentState.activeNpcId);
      if (npcPos) {
        const activeNode = DIALOGUE_NODES[currentState.activeDialogueNodeId];
        const framing = activeNode?.cameraFraming ?? 'over_shoulder';
        const dx = npcPos.x - posRef.current.x;
        const dz = npcPos.z - posRef.current.z;
        const dist = Math.max(0.5, Math.hypot(dx, dz));
        const dirX = dx / dist;
        const dirZ = dz / dist;
        const perpX = -dirZ;
        const perpZ = dirX;

        if (framing === 'dramatic_closeup') {
          const focusX = posRef.current.x * 0.16 + npcPos.x * 0.84;
          const focusZ = posRef.current.z * 0.16 + npcPos.z * 0.84;
          const camX = posRef.current.x + perpX * 1.35 - dirX * 0.65;
          const camY = npcPos.y + 1.62;
          const camZ = posRef.current.z + perpZ * 1.35 - dirZ * 0.65;
          camTargetVecRef.current.set(camX, camY, camZ);
          camLookTargetVecRef.current.set(focusX, npcPos.y + 1.46, focusZ);
        } else if (framing === 'two_shot') {
          const midX = (posRef.current.x + npcPos.x) * 0.5;
          const midZ = (posRef.current.z + npcPos.z) * 0.5;
          const camX = midX + perpX * 2.8 - dirX * 1.4;
          const camY = posRef.current.y + 1.9;
          const camZ = midZ + perpZ * 2.8 - dirZ * 1.4;
          camTargetVecRef.current.set(camX, camY, camZ);
          camLookTargetVecRef.current.set(midX, posRef.current.y + 1.38, midZ);
        } else {
          // Default character-focused over-the-shoulder framing highlighting speaker
          const focusX = posRef.current.x * 0.28 + npcPos.x * 0.72;
          const focusZ = posRef.current.z * 0.28 + npcPos.z * 0.72;
          const camX = posRef.current.x + perpX * 1.75 - dirX * 1.25;
          const camY = posRef.current.y + 1.76;
          const camZ = posRef.current.z + perpZ * 1.75 - dirZ * 1.25;
          camTargetVecRef.current.set(camX, camY, camZ);
          camLookTargetVecRef.current.set(focusX, npcPos.y + 1.42, focusZ);
        }

        camera.position.lerp(camTargetVecRef.current, Math.min(1, dt * 6.5));
        camLookCurrentVecRef.current.lerp(camLookTargetVecRef.current, Math.min(1, dt * 8.0));
        camera.lookAt(camLookCurrentVecRef.current);
        playerYawRef.current = shortestAngleLerp(
          playerYawRef.current,
          Math.atan2(dx, dz),
          Math.min(1, dt * 10),
        );
      }
    } else {
      const camYaw = cameraYawRef.current;
      const camPitch = cameraPitchRef.current;
      const pivotX = posRef.current.x;
      const pivotY = posRef.current.y + 1.45;
      const pivotZ = posRef.current.z;

      const camDist = currentState.isInsideArchive ? 4.2 : CAMERA_DISTANCE;
      const rawCamX = pivotX + Math.sin(camYaw) * Math.cos(camPitch) * camDist;
      const rawCamY = currentState.isInsideArchive
        ? Math.min(ARCHIVE_INTERIOR_Y + 3.4, Math.max(ARCHIVE_INTERIOR_Y + 1.1, pivotY + Math.sin(camPitch) * camDist))
        : Math.max(0.65, pivotY + Math.sin(camPitch) * camDist);
      const rawCamZ = pivotZ + Math.cos(camYaw) * Math.cos(camPitch) * camDist;

      const safeCam = currentState.isInsideArchive
        ? {
            x: Math.max(-5.1, Math.min(5.1, rawCamX)),
            y: rawCamY,
            z: Math.max(-3.9, Math.min(3.9, rawCamZ)),
          }
        : resolveCameraObstruction(
            pivotX,
            pivotY,
            pivotZ,
            rawCamX,
            rawCamY,
            rawCamZ,
            BOX_COLLIDERS,
          );

      camTargetVecRef.current.set(safeCam.x, safeCam.y, safeCam.z);
      camLookTargetVecRef.current.set(posRef.current.x, posRef.current.y + 1.35, posRef.current.z);
      camera.position.lerp(camTargetVecRef.current, Math.min(1, dt * 14));
      camLookCurrentVecRef.current.lerp(camLookTargetVecRef.current, Math.min(1, dt * 14));
      camera.lookAt(camLookCurrentVecRef.current);
    }
  });

  const activeTitleDef = state.activeTitleId ? KAVALA_TITLE_MAP[state.activeTitleId] : null;
  const showOverheadTitle =
    activeTitleDef !== null &&
    state.showTitleAbovePlayer &&
    !state.isPaused &&
    !state.isMainMenuOpen &&
    state.activeDialogueNodeId === null &&
    !state.isBlackboardOpen &&
    !state.isSittingAtBench &&
    state.activeMiniGame === null &&
    !state.isPhoneOpen &&
    !state.isMissionModalOpen &&
    state.activeShopId === null &&
    state.activeCinematic === null;

  const titleTexture = useMemo(() => {
    if (!activeTitleDef) return null;
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 112;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.fillStyle = 'rgba(14, 24, 18, 0.92)';
      ctx.beginPath();
      ctx.roundRect(12, 12, canvas.width - 24, canvas.height - 24, 24);
      ctx.fill();

      ctx.strokeStyle = '#f5b942';
      ctx.lineWidth = 6;
      ctx.stroke();

      ctx.fillStyle = '#ffd666';
      ctx.font = 'bold 34px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`★ ${activeTitleDef.label}`, canvas.width / 2, 46);

      ctx.fillStyle = '#c8e6d2';
      ctx.font = '600 22px system-ui, sans-serif';
      ctx.fillText(activeTitleDef.malayalamSubtitle, canvas.width / 2, 82);
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    return tex;
  }, [activeTitleDef]);

  useEffect(() => {
    return () => {
      titleTexture?.dispose();
    };
  }, [titleTexture]);

  return (
    <group
      ref={playerGroupRef}
      position={[PLAYER_SPAWN_POSITION[0], PLAYER_SPAWN_POSITION[1], PLAYER_SPAWN_POSITION[2]]}
      rotation={[0, Math.PI, 0]}
    >
      {showOverheadTitle && titleTexture && (
        <sprite position={[0, 2.38, 0]} scale={[2.25, 0.5, 1]}>
          <spriteMaterial map={titleTexture} transparent depthTest={false} />
        </sprite>
      )}
      <group ref={bodyTiltRef}>
        {/* Left & Right Legs + Sandals (revealed when mundu is folded in madakki-kuthal) */}
        <group ref={leftLegRef} position={[-0.13, 0.72, 0]}>
          <mesh position={[0, -0.32, 0]} castShadow>
            <boxGeometry args={[0.14, 0.56, 0.15]} />
            <meshStandardMaterial color="#a9714b" roughness={0.78} />
          </mesh>
          <mesh position={[0, -0.66, 0.03]} castShadow>
            <boxGeometry args={[0.16, 0.08, 0.24]} />
            <meshStandardMaterial color="#59351f" roughness={0.88} />
          </mesh>
        </group>
        <group ref={rightLegRef} position={[0.13, 0.72, 0]}>
          <mesh position={[0, -0.32, 0]} castShadow>
            <boxGeometry args={[0.14, 0.56, 0.15]} />
            <meshStandardMaterial color="#a9714b" roughness={0.78} />
          </mesh>
          <mesh position={[0, -0.66, 0.03]} castShadow>
            <boxGeometry args={[0.16, 0.08, 0.24]} />
            <meshStandardMaterial color="#59351f" roughness={0.88} />
          </mesh>
        </group>

        {/* Traditional Kerala Mundu with Kasavu Gold/Equipped Border */}
        <group ref={munduRef} position={[0, 0.44, 0]}>
          <mesh castShadow>
            <cylinderGeometry args={[0.25, 0.27, 0.62, 12]} />
            <meshStandardMaterial color={state.equippedCosmetics.munduColor} roughness={0.85} />
          </mesh>
          <mesh position={[0, -0.25, 0]}>
            <cylinderGeometry args={[0.268, 0.272, 0.09, 12]} />
            <meshStandardMaterial color={state.equippedCosmetics.kasavuColor} roughness={0.55} />
          </mesh>
        </group>

        {/* Waist knot / fold band (expands on madakki-kuthal sprint) */}
        <mesh ref={munduFoldRef} position={[0, 0.74, 0]} castShadow>
          <cylinderGeometry args={[0.265, 0.265, 0.11, 12]} />
          <meshStandardMaterial color="#ece8da" roughness={0.85} />
        </mesh>

        {/* Casual Kerala Shirt + Shoulder Thorthu (Cosmetic-aware) */}
        <mesh position={[0, 1.06, 0]} castShadow>
          <boxGeometry args={[0.48, 0.58, 0.28]} />
          <meshStandardMaterial color={state.equippedCosmetics.shirtColor} roughness={0.78} />
        </mesh>
        <mesh position={[0.17, 1.09, 0.01]} castShadow>
          <boxGeometry args={[0.12, 0.56, 0.31]} />
          <meshStandardMaterial color={state.equippedCosmetics.thorthuColor} roughness={0.85} />
        </mesh>

        {/* Arms */}
        <mesh ref={leftArmRef} position={[-0.32, 1.02, 0]} castShadow>
          <boxGeometry args={[0.14, 0.5, 0.15]} />
          <meshStandardMaterial color="#a9714b" roughness={0.75} />
        </mesh>
        <mesh ref={rightArmRef} position={[0.32, 1.02, 0]} castShadow>
          <boxGeometry args={[0.14, 0.5, 0.15]} />
          <meshStandardMaterial color="#a9714b" roughness={0.75} />
        </mesh>

        {/* Head, Hair & Optional Aviator Shades Cosmetic */}
        <mesh position={[0, 1.54, 0]} castShadow>
          <sphereGeometry args={[0.2, 14, 14]} />
          <meshStandardMaterial color="#a9714b" roughness={0.75} />
        </mesh>
        <mesh position={[0, 1.65, -0.02]} castShadow>
          <sphereGeometry args={[0.198, 12, 12, 0, Math.PI * 2, 0, Math.PI * 0.55]} />
          <meshStandardMaterial color="#1f2024" roughness={0.9} />
        </mesh>
        {state.equippedCosmetics.hasShades && (
          <group position={[0, 1.56, 0.19]}>
            <mesh position={[-0.065, 0, 0]}>
              <boxGeometry args={[0.095, 0.055, 0.03]} />
              <meshStandardMaterial color="#111317" metalness={0.65} roughness={0.2} />
            </mesh>
            <mesh position={[0.065, 0, 0]}>
              <boxGeometry args={[0.095, 0.055, 0.03]} />
              <meshStandardMaterial color="#111317" metalness={0.65} roughness={0.2} />
            </mesh>
            <mesh position={[0, 0.01, 0]}>
              <boxGeometry args={[0.06, 0.015, 0.025]} />
              <meshStandardMaterial color="#d4a23d" metalness={0.8} roughness={0.25} />
            </mesh>
          </group>
        )}

        {/* Held Parcel Visual (Mystery Parcel or Snack Parcel when carrying) */}
        {carryingAnyParcel && (
          <group position={[0, 1.08, 0.34]}>
            <mesh castShadow>
              <boxGeometry args={[0.34, 0.28, 0.34]} />
              <meshStandardMaterial
                color={hasParcel ? '#b5834d' : '#c9883b'}
                roughness={0.8}
              />
            </mesh>
            <mesh>
              <boxGeometry args={[0.36, 0.3, 0.05]} />
              <meshStandardMaterial
                color={hasParcel ? '#e7d6a6' : '#528a46'}
                roughness={0.7}
              />
            </mesh>
          </group>
        )}

        {/* Steaming Glass Chaya Cup (shown when drinking tea / kattan) */}
        {state.isSittingAtBench && (
          <group position={[0.32, 0.96, 0.24]}>
            <mesh castShadow>
              <cylinderGeometry args={[0.055, 0.045, 0.13, 10]} />
              <meshStandardMaterial color="#d4893b" roughness={0.25} />
            </mesh>
            <mesh position={[0, 0.06, 0]}>
              <cylinderGeometry args={[0.05, 0.05, 0.02, 10]} />
              <meshStandardMaterial color="#6e3a1e" roughness={0.2} />
            </mesh>
          </group>
        )}
        {/* Mounted Vintage Brass-Bell Bicycle Visual */}
        {state.isRidingBicycle && (
          <group position={[0, -0.14, 0]}>
            <VillageBicycleMesh />
          </group>
        )}
      </group>
    </group>
  );
}
