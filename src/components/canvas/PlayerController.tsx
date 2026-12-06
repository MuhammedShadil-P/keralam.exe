import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import {
  BOX_COLLIDERS,
  CYLINDER_COLLIDERS,
  DELIVERY_DOOR_POS,
  KUNJUETTAN_POS,
  PARCEL_INTERACT_POS,
  PLAYER_SPAWN_POSITION,
  VILLAGE_HALF_SIZE,
} from '../../data/worldData';
import { useGameStore } from '../../state/gameStore';
import { resolveCameraObstruction, resolvePlayerMovement } from '../../systems/collision';
import type { InteractableInfo } from '../../types/game';

const PLAYER_RADIUS = 0.42;
const WALK_SPEED = 5.4;
const SPRINT_SPEED = 9.0;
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
    setNearbyInteractable,
    setPointerLocked,
    setPaused,
    togglePaused,
    closeDialogue,
    toggleTimeOfDay,
  } = useGameStore();

  const playerGroupRef = useRef<THREE.Group>(null);
  const leftLegRef = useRef<THREE.Mesh>(null);
  const rightLegRef = useRef<THREE.Mesh>(null);
  const leftArmRef = useRef<THREE.Mesh>(null);
  const rightArmRef = useRef<THREE.Mesh>(null);

  const posRef = useRef({
    x: PLAYER_SPAWN_POSITION[0],
    y: PLAYER_SPAWN_POSITION[1],
    z: PLAYER_SPAWN_POSITION[2],
  });
  const velYRef = useRef(0);
  const groundedRef = useRef(true);
  const playerYawRef = useRef(Math.PI);
  const cameraYawRef = useRef(0);
  const cameraPitchRef = useRef(0.32);
  const keysRef = useRef<Set<string>>(new Set());
  const isDraggingRef = useRef(false);
  const wasLockedRef = useRef(false);
  const walkCycleRef = useRef(0);

  // Keep latest state accessible in DOM event handlers without re-binding every frame
  const stateRef = useRef(state);
  stateRef.current = state;

  const actionsRef = useRef({
    interactWith,
    setNearbyInteractable,
    setPointerLocked,
    setPaused,
    togglePaused,
    closeDialogue,
    toggleTimeOfDay,
  });
  actionsRef.current = {
    interactWith,
    setNearbyInteractable,
    setPointerLocked,
    setPaused,
    togglePaused,
    closeDialogue,
    toggleTimeOfDay,
  };

  // Reset player position when triggered from Pause Menu
  useEffect(() => {
    if (state.playerResetTick === 0) return;
    posRef.current = {
      x: PLAYER_SPAWN_POSITION[0],
      y: PLAYER_SPAWN_POSITION[1],
      z: PLAYER_SPAWN_POSITION[2],
    };
    velYRef.current = 0;
    groundedRef.current = true;
    playerYawRef.current = Math.PI;
    cameraYawRef.current = 0;
    cameraPitchRef.current = 0.32;
  }, [state.playerResetTick]);

  // Release pointer lock when opening dialogue or pause menu
  useEffect(() => {
    if ((state.isPaused || state.activeDialogueNodeId !== null) && document.pointerLockElement) {
      document.exitPointerLock();
    }
  }, [state.isPaused, state.activeDialogueNodeId]);

  useEffect(() => {
    const canvas = gl.domElement;

    const handleKeyDown = (e: KeyboardEvent) => {
      const code = e.code;
      keysRef.current.add(code);

      if (code === 'Escape') {
        if (stateRef.current.activeDialogueNodeId !== null) {
          actionsRef.current.closeDialogue();
        } else {
          actionsRef.current.togglePaused();
        }
        return;
      }

      if (stateRef.current.isPaused || stateRef.current.activeDialogueNodeId !== null) {
        return;
      }

      if (code === 'Space' && groundedRef.current) {
        e.preventDefault();
        velYRef.current = JUMP_VELOCITY;
        groundedRef.current = false;
      }

      if (code === 'KeyE') {
        const target = stateRef.current.nearbyInteractable;
        if (target) {
          actionsRef.current.interactWith(target);
        }
      }

      if (code === 'KeyT') {
        actionsRef.current.toggleTimeOfDay();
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
      if (stateRef.current.isPaused || stateRef.current.activeDialogueNodeId !== null) {
        return;
      }
      if (e.button === 0) {
        isDraggingRef.current = true;
        if (document.pointerLockElement !== canvas && canvas.requestPointerLock) {
          try {
            const maybePromise = canvas.requestPointerLock() as unknown as Promise<void> | undefined;
            if (maybePromise && typeof maybePromise.catch === 'function') {
              maybePromise.catch(() => {
                // Pointer lock can be declined in embedded previews; drag fallback still works.
              });
            }
          } catch {
            // Fallback drag camera remains available.
          }
        }
      }
    };

    const handleMouseUp = () => {
      isDraggingRef.current = false;
    };

    const handleMouseMove = (e: MouseEvent) => {
      if (stateRef.current.isPaused || stateRef.current.activeDialogueNodeId !== null) {
        return;
      }
      const locked = document.pointerLockElement === canvas;
      if (!locked && !isDraggingRef.current) return;

      const sens = stateRef.current.mouseSensitivity;
      cameraYawRef.current -= e.movementX * 0.0024 * sens;
      cameraPitchRef.current = Math.max(
        0.08,
        Math.min(1.05, cameraPitchRef.current + e.movementY * 0.002 * sens),
      );
    };

    const handlePointerLockChange = () => {
      const locked = document.pointerLockElement === canvas;
      actionsRef.current.setPointerLocked(locked);
      if (
        wasLockedRef.current &&
        !locked &&
        !stateRef.current.isPaused &&
        stateRef.current.activeDialogueNodeId === null
      ) {
        // Exiting pointer lock via Esc pauses cleanly even if browser swallows Escape keydown.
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

  useFrame((_, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    const currentState = stateRef.current;
    const controlsFrozen = currentState.isPaused || currentState.activeDialogueNodeId !== null;

    let moveMag = 0;
    let isSprinting = false;

    if (!controlsFrozen) {
      const keys = keysRef.current;
      let inputForward = 0;
      let inputRight = 0;

      if (keys.has('KeyW') || keys.has('ArrowUp')) inputForward += 1;
      if (keys.has('KeyS') || keys.has('ArrowDown')) inputForward -= 1;
      if (keys.has('KeyD') || keys.has('ArrowRight')) inputRight += 1;
      if (keys.has('KeyA') || keys.has('ArrowLeft')) inputRight -= 1;

      const camYaw = cameraYawRef.current;
      const forwardX = -Math.sin(camYaw);
      const forwardZ = -Math.cos(camYaw);
      const rightX = Math.cos(camYaw);
      const rightZ = -Math.sin(camYaw);

      let moveX = forwardX * inputForward + rightX * inputRight;
      let moveZ = forwardZ * inputForward + rightZ * inputRight;
      moveMag = Math.hypot(moveX, moveZ);

      if (moveMag > 0.001) {
        moveX /= moveMag;
        moveZ /= moveMag;
        isSprinting = keys.has('ShiftLeft') || keys.has('ShiftRight');
        const speed = isSprinting ? SPRINT_SPEED : WALK_SPEED;

        const targetX = posRef.current.x + moveX * speed * dt;
        const targetZ = posRef.current.z + moveZ * speed * dt;
        const resolved = resolvePlayerMovement(
          targetX,
          targetZ,
          PLAYER_RADIUS,
          BOX_COLLIDERS,
          CYLINDER_COLLIDERS,
          VILLAGE_HALF_SIZE,
        );
        posRef.current.x = resolved.x;
        posRef.current.z = resolved.z;

        const desiredYaw = Math.atan2(moveX, moveZ);
        playerYawRef.current = shortestAngleLerp(
          playerYawRef.current,
          desiredYaw,
          Math.min(1, dt * 12),
        );
      }

      // Gravity & jump integration
      velYRef.current -= GRAVITY * dt;
      posRef.current.y += velYRef.current * dt;
      if (posRef.current.y <= 0) {
        posRef.current.y = 0;
        velYRef.current = 0;
        groundedRef.current = true;
      }

      // Evaluate nearest interactable
      const candidates: InteractableInfo[] = [
        {
          id: 'kunjuettan',
          kind: 'npc',
          label: 'Talk to Kunjuettan',
          position: KUNJUETTAN_POS,
          radius: 3.1,
        },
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
    }

    // Update character transform & limb animation
    if (playerGroupRef.current) {
      playerGroupRef.current.position.set(posRef.current.x, posRef.current.y, posRef.current.z);
      playerGroupRef.current.rotation.y = playerYawRef.current;
    }

    const isMoving = !controlsFrozen && moveMag > 0.01 && groundedRef.current;
    if (isMoving) {
      walkCycleRef.current += dt * (isSprinting ? 14 : 9.5);
    } else {
      walkCycleRef.current = 0;
    }

    const swing = isMoving ? Math.sin(walkCycleRef.current) * 0.65 : 0;
    if (leftLegRef.current && rightLegRef.current) {
      leftLegRef.current.rotation.x = groundedRef.current ? swing : 0.35;
      rightLegRef.current.rotation.x = groundedRef.current ? -swing : -0.35;
    }
    if (leftArmRef.current && rightArmRef.current) {
      if (hasParcel) {
        leftArmRef.current.rotation.x = -0.85;
        rightArmRef.current.rotation.x = -0.85;
      } else {
        leftArmRef.current.rotation.x = -swing * 0.75;
        rightArmRef.current.rotation.x = swing * 0.75;
      }
    }

    // Smooth third-person orbit camera follow with building obstruction check
    const camYaw = cameraYawRef.current;
    const camPitch = cameraPitchRef.current;
    const pivotX = posRef.current.x;
    const pivotY = posRef.current.y + 1.45;
    const pivotZ = posRef.current.z;

    const rawCamX = pivotX + Math.sin(camYaw) * Math.cos(camPitch) * CAMERA_DISTANCE;
    const rawCamY = Math.max(0.65, pivotY + Math.sin(camPitch) * CAMERA_DISTANCE);
    const rawCamZ = pivotZ + Math.cos(camYaw) * Math.cos(camPitch) * CAMERA_DISTANCE;

    const safeCam = resolveCameraObstruction(
      pivotX,
      pivotY,
      pivotZ,
      rawCamX,
      rawCamY,
      rawCamZ,
      BOX_COLLIDERS,
    );

    camera.position.lerp(
      new THREE.Vector3(safeCam.x, safeCam.y, safeCam.z),
      Math.min(1, dt * 14),
    );
    camera.lookAt(posRef.current.x, posRef.current.y + 1.35, posRef.current.z);
  });

  return (
    <group
      ref={playerGroupRef}
      position={[PLAYER_SPAWN_POSITION[0], PLAYER_SPAWN_POSITION[1], PLAYER_SPAWN_POSITION[2]]}
      rotation={[0, Math.PI, 0]}
    >
      {/* Left & Right Legs */}
      <mesh ref={leftLegRef} position={[-0.13, 0.42, 0]} castShadow>
        <boxGeometry args={[0.16, 0.56, 0.18]} />
        <meshStandardMaterial color="#2f3f4f" roughness={0.85} />
      </mesh>
      <mesh ref={rightLegRef} position={[0.13, 0.42, 0]} castShadow>
        <boxGeometry args={[0.16, 0.56, 0.18]} />
        <meshStandardMaterial color="#2f3f4f" roughness={0.85} />
      </mesh>

      {/* Casual Shirt Torso */}
      <mesh position={[0, 1.0, 0]} castShadow>
        <boxGeometry args={[0.48, 0.62, 0.28]} />
        <meshStandardMaterial color="#e09f3e" roughness={0.78} />
      </mesh>

      {/* Arms */}
      <mesh ref={leftArmRef} position={[-0.32, 0.98, 0]} castShadow>
        <boxGeometry args={[0.14, 0.52, 0.15]} />
        <meshStandardMaterial color="#a9714b" roughness={0.75} />
      </mesh>
      <mesh ref={rightArmRef} position={[0.32, 0.98, 0]} castShadow>
        <boxGeometry args={[0.14, 0.52, 0.15]} />
        <meshStandardMaterial color="#a9714b" roughness={0.75} />
      </mesh>

      {/* Head & Hair */}
      <mesh position={[0, 1.5, 0]} castShadow>
        <sphereGeometry args={[0.2, 14, 14]} />
        <meshStandardMaterial color="#a9714b" roughness={0.75} />
      </mesh>
      <mesh position={[0, 1.61, -0.02]} castShadow>
        <sphereGeometry args={[0.198, 12, 12, 0, Math.PI * 2, 0, Math.PI * 0.55]} />
        <meshStandardMaterial color="#1f2024" roughness={0.9} />
      </mesh>

      {/* Held Parcel Visual (when carrying) */}
      {hasParcel && (
        <group position={[0, 1.04, 0.34]}>
          <mesh castShadow>
            <boxGeometry args={[0.34, 0.28, 0.34]} />
            <meshStandardMaterial color="#b5834d" roughness={0.8} />
          </mesh>
          <mesh>
            <boxGeometry args={[0.36, 0.3, 0.05]} />
            <meshStandardMaterial color="#e7d6a6" roughness={0.7} />
          </mesh>
        </group>
      )}
    </group>
  );
}
