import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { NPCS } from '../../data/npcs';
import { useGameStore } from '../../state/gameStore';
import { isEventActive } from '../../systems/eventManager';
import { LIVE_NPC_POSITIONS } from '../../systems/npcPositions';
import { LIVE_PLAYER_POS } from '../../systems/playerPosition';
import { getGroundHeight } from '../../systems/terrain';
import type { EarnedEndingId, NpcDefinition } from '../../types/game';

const ENDING_GATHERING_SPOTS: Readonly<
  Record<EarnedEndingId, Readonly<Record<string, readonly [number, number]>>>
> = {
  village_legend: {
    kunjuettan: [8.4, -6.2],
    npc_chandran: [10.6, -6.2],
    npc_shibu: [6.4, -5.8],
    npc_roshith: [14.8, -32.0],
    npc_rasiya: [-12.6, -28.0],
    npc_saraswathi: [16.5, -33.5],
    npc_panchayat_member: [19.5, -33.5],
    npc_appu: [18.0, -34.8],
  },
  truth: {
    kunjuettan: [8.2, -6.2],
    npc_chandran: [11.2, -6.2],
    npc_rasiya: [-12.8, -28.0],
    npc_unniyettan: [-14.8, -28.4],
    npc_saraswathi: [13.5, 6.2],
    npc_panchayat_member: [26.2, -9.5],
  },
  homecoming: {
    kunjuettan: [7.6, -6.5],
    npc_chandran: [11.0, -6.0],
    npc_shibu: [6.3, -5.6],
    npc_roshith: [9.4, -5.2],
    npc_saraswathi: [13.2, 4.8],
  },
  forgotten: {},
};

const FLASHLIGHT_NPC_IDS = new Set([
  'kunjuettan',
  'npc_saji',
  'npc_kuttappan',
  'npc_meera',
  'npc_appu',
]);

function shortestAngleLerp(current: number, target: number, alpha: number): number {
  let diff = (target - current) % (Math.PI * 2);
  if (diff > Math.PI) diff -= Math.PI * 2;
  if (diff < -Math.PI) diff += Math.PI * 2;
  return current + diff * alpha;
}

const EVENING_TEA_SPOTS: Readonly<Record<string, readonly [number, number]>> = {
  kunjuettan: [7.6, -6.5],
  npc_meera: [9.4, -5.3],
  npc_unniyettan: [11.0, -5.5],
  npc_saji: [6.3, -5.5],
};

const FOOTBALL_SPECTATOR_SPOTS: Readonly<Record<string, readonly [number, number]>> = {
  kunjuettan: [34.4, 11.4],
  npc_appu: [36.5, 11.2],
  npc_saji: [38.6, 11.4],
};

const RAIN_SHELTER_SPOTS: Readonly<Record<string, readonly [number, number]>> = {
  npc_kuttappan: [-9.2, -5.3], // Bus stop shelter
  npc_saji: [6.8, -6.1], // Tea shop awning
  npc_appu: [-14.2, -30.4], // Vayanashala veranda
  npc_roshith: [35.0, -12.4], // Market awning
};

function NpcAgent({ npc }: { readonly npc: NpcDefinition }) {
  const { state } = useGameStore();
  const rootRef = useRef<THREE.Group>(null);
  const leftLegRef = useRef<THREE.Mesh>(null);
  const rightLegRef = useRef<THREE.Mesh>(null);
  const leftArmRef = useRef<THREE.Mesh>(null);
  const rightArmRef = useRef<THREE.Mesh>(null);
  const badgeRef = useRef<THREE.Mesh>(null);

  const initialPos = npc.dayRoute[0] ?? [0, 0, 0];
  const posRef = useRef({ x: initialPos[0], y: initialPos[1], z: initialPos[2] });
  const yawRef = useRef(0);
  const waypointIdxRef = useRef(npc.dayRoute.length > 1 ? 1 : 0);
  const waitTimerRef = useRef(1.5);
  const walkPhaseRef = useRef(0);
  const moveBlendRef = useRef(0);

  const stateRef = useRef(state);
  stateRef.current = state;

  useFrame(({ clock }, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    const current = stateRef.current;
    const isTalkingToMe = current.activeNpcId === npc.id && current.activeDialogueNodeId !== null;
    const isFrozen = current.isPaused || current.isMainMenuOpen || isTalkingToMe;

    let isMoving = false;

    if (!isFrozen) {
      let targetX = posRef.current.x;
      let targetZ = posRef.current.z;

      const isFootballMatch =
        current.questStates.parambu_messi_final?.status === 'active' ||
        (current.timeOfDay === 'evening' && current.footballGoalsScored > 0);
      const earnedEnding = current.worldMemory.earnedEnding;
      const endingSpot =
        earnedEnding && earnedEnding !== 'forgotten'
          ? ENDING_GATHERING_SPOTS[earnedEnding]?.[npc.id]
          : undefined;
      const footballSpot = isFootballMatch ? FOOTBALL_SPECTATOR_SPOTS[npc.id] : undefined;
      const rainShelterSpot =
        current.weather === 'heavy_rain' ? RAIN_SHELTER_SPOTS[npc.id] : undefined;
      const eveningTeaSpot =
        current.timeOfDay === 'evening' ? EVENING_TEA_SPOTS[npc.id] : undefined;

      if (rainShelterSpot) {
        targetX = rainShelterSpot[0];
        targetZ = rainShelterSpot[1];
      } else if (earnedEnding === 'forgotten') {
        targetX = npc.nightSpot[0];
        targetZ = npc.nightSpot[2];
      } else if (endingSpot) {
        targetX = endingSpot[0];
        targetZ = endingSpot[1];
      } else if (footballSpot) {
        targetX = footballSpot[0];
        targetZ = footballSpot[1];
      } else if (eveningTeaSpot) {
        targetX = eveningTeaSpot[0];
        targetZ = eveningTeaSpot[1];
      } else if (current.timeOfDay === 'day') {
        const wp = npc.dayRoute[waypointIdxRef.current] ?? initialPos;
        targetX = wp[0];
        targetZ = wp[2];
      } else if (current.timeOfDay === 'evening') {
        targetX = npc.eveningSpot[0];
        targetZ = npc.eveningSpot[2];
      } else {
        targetX = npc.nightSpot[0];
        targetZ = npc.nightSpot[2];
      }

      const dx = targetX - posRef.current.x;
      const dz = targetZ - posRef.current.z;
      const dist = Math.hypot(dx, dz);
      const rainPaceMultiplier = current.weather !== 'clear' ? 1.25 : 1.0;

      if (dist > 0.25) {
        if (
          !footballSpot &&
          !rainShelterSpot &&
          current.timeOfDay === 'day' &&
          waitTimerRef.current > 0
        ) {
          waitTimerRef.current = Math.max(0, waitTimerRef.current - dt);
        } else {
          isMoving = true;
          const step = Math.min(dist, npc.walkSpeed * rainPaceMultiplier * dt);
          posRef.current.x += (dx / dist) * step;
          posRef.current.z += (dz / dist) * step;
          const desiredYaw = Math.atan2(dx, dz);
          yawRef.current = shortestAngleLerp(yawRef.current, desiredYaw, Math.min(1, dt * 8));
        }
      } else if (
        !footballSpot &&
        !rainShelterSpot &&
        !eveningTeaSpot &&
        current.timeOfDay === 'day' &&
        npc.dayRoute.length > 1
      ) {
        waypointIdxRef.current = (waypointIdxRef.current + 1) % npc.dayRoute.length;
        waitTimerRef.current = 3.2;
      }
    } else if (isTalkingToMe) {
      // Smoothly turn to face the player during character-focused dialogue framing
      const dxP = LIVE_PLAYER_POS.x - posRef.current.x;
      const dzP = LIVE_PLAYER_POS.z - posRef.current.z;
      if (Math.hypot(dxP, dzP) > 0.1) {
        yawRef.current = shortestAngleLerp(
          yawRef.current,
          Math.atan2(dxP, dzP),
          Math.min(1, dt * 8),
        );
      }
    }

    posRef.current.y = getGroundHeight(posRef.current.x, posRef.current.z);
    LIVE_NPC_POSITIONS.set(npc.id, {
      x: posRef.current.x,
      y: posRef.current.y,
      z: posRef.current.z,
    });

    const targetBlend = isMoving ? 1 : 0;
    moveBlendRef.current += (targetBlend - moveBlendRef.current) * Math.min(1, dt * 8.5);
    const blend = moveBlendRef.current;

    if (rootRef.current) {
      const elapsed = clock.getElapsedTime();
      const bob =
        Math.abs(Math.sin(walkPhaseRef.current)) * 0.04 * blend +
        Math.sin(elapsed * 2.0) * 0.014 * (1 - blend);
      rootRef.current.position.set(posRef.current.x, posRef.current.y + bob, posRef.current.z);
      rootRef.current.rotation.y = yawRef.current;
    }

    if (blend > 0.02) {
      walkPhaseRef.current += dt * (4.5 + 3.2 * blend);
    }
    const swing = Math.sin(walkPhaseRef.current) * 0.46 * blend;
    const talkGesture = isTalkingToMe ? Math.sin(clock.getElapsedTime() * 4.8) * 0.28 - 0.35 : 0;

    if (leftLegRef.current && rightLegRef.current) {
      leftLegRef.current.rotation.x = swing;
      rightLegRef.current.rotation.x = -swing;
    }
    if (leftArmRef.current && rightArmRef.current) {
      const targetLeftX = -swing * 0.7;
      const targetRightX = isTalkingToMe ? talkGesture : swing * 0.7;
      const armLerp = Math.min(1, dt * 10);
      leftArmRef.current.rotation.x += (targetLeftX - leftArmRef.current.rotation.x) * armLerp;
      rightArmRef.current.rotation.x += (targetRightX - rightArmRef.current.rotation.x) * armLerp;
    }

    if (badgeRef.current) {
      badgeRef.current.position.y = 2.25 + Math.sin(clock.getElapsedTime() * 3.0) * 0.07;
      badgeRef.current.rotation.y = clock.getElapsedTime() * 1.4;
    }
  });

  const { appearance } = npc;
  const isMissionNpc =
    (npc.id === 'kunjuettan' && state.missionStage === 'not_started') ||
    (npc.id === 'npc_saraswathi' && state.missionStage === 'deliver_parcel');
  const badgeColor = isMissionNpc ? '#f5b942' : '#7ec8e3';
  const isPowerCut = isEventActive(state.eventManager, 'power_cut');
  const usePhoneFlashlight = isPowerCut && FLASHLIGHT_NPC_IDS.has(npc.id);

  return (
    <group ref={rootRef} position={[initialPos[0], initialPos[1], initialPos[2]]}>
      {/* Lower body: Mundu, Sari, or Pants */}
      {appearance.lowerStyle === 'pants' ? (
        <>
          <mesh ref={leftLegRef} position={[-0.12, 0.42, 0]} castShadow>
            <boxGeometry args={[0.16, 0.78, 0.17]} />
            <meshStandardMaterial color={appearance.lowerColor} roughness={0.85} />
          </mesh>
          <mesh ref={rightLegRef} position={[0.12, 0.42, 0]} castShadow>
            <boxGeometry args={[0.16, 0.78, 0.17]} />
            <meshStandardMaterial color={appearance.lowerColor} roughness={0.85} />
          </mesh>
        </>
      ) : (
        <>
          <mesh position={[0, 0.48, 0]} castShadow>
            <cylinderGeometry args={[0.25, 0.28, 0.88, 12]} />
            <meshStandardMaterial color={appearance.lowerColor} roughness={0.85} />
          </mesh>
          {appearance.kasavuColor && (
            <mesh position={[0, 0.12, 0]}>
              <cylinderGeometry args={[0.278, 0.282, 0.1, 12]} />
              <meshStandardMaterial color={appearance.kasavuColor} roughness={0.6} />
            </mesh>
          )}
          <mesh ref={leftLegRef} position={[-0.1, 0.12, 0]}>
            <boxGeometry args={[0.12, 0.16, 0.18]} />
            <meshStandardMaterial color={appearance.skinColor} roughness={0.8} />
          </mesh>
          <mesh ref={rightLegRef} position={[0.1, 0.12, 0]}>
            <boxGeometry args={[0.12, 0.16, 0.18]} />
            <meshStandardMaterial color={appearance.skinColor} roughness={0.8} />
          </mesh>
        </>
      )}

      {/* Torso */}
      <mesh position={[0, 1.15, 0]} castShadow>
        <boxGeometry args={[0.5, 0.58, 0.3]} />
        <meshStandardMaterial color={appearance.shirtColor} roughness={0.8} />
      </mesh>

      {/* Optional Thorthu shoulder towel */}
      {appearance.thorthuColor && (
        <mesh position={[-0.19, 1.18, 0.02]} castShadow>
          <boxGeometry args={[0.13, 0.6, 0.34]} />
          <meshStandardMaterial color={appearance.thorthuColor} roughness={0.85} />
        </mesh>
      )}

      {/* Arms */}
      <mesh ref={leftArmRef} position={[-0.32, 1.12, 0]} castShadow>
        <boxGeometry args={[0.13, 0.5, 0.14]} />
        <meshStandardMaterial color={appearance.skinColor} roughness={0.75} />
      </mesh>
      <mesh ref={rightArmRef} position={[0.32, 1.12, 0]} castShadow>
        <boxGeometry args={[0.13, 0.5, 0.14]} />
        <meshStandardMaterial color={appearance.skinColor} roughness={0.75} />
      </mesh>

      {/* Optional Held Prop */}
      {appearance.prop === 'clipboard' && (
        <mesh position={[0.34, 0.94, 0.18]} rotation={[0.4, 0, 0]} castShadow>
          <boxGeometry args={[0.24, 0.32, 0.04]} />
          <meshStandardMaterial color="#8c6239" roughness={0.8} />
        </mesh>
      )}
      {appearance.prop === 'book' && (
        <mesh position={[-0.34, 0.94, 0.16]} rotation={[0.25, 0, 0]} castShadow>
          <boxGeometry args={[0.22, 0.28, 0.06]} />
          <meshStandardMaterial color="#2f6690" roughness={0.75} />
        </mesh>
      )}
      {appearance.prop === 'tea_glass' && (
        <mesh position={[0.32, 0.92, 0.16]} castShadow>
          <cylinderGeometry args={[0.06, 0.05, 0.14, 8]} />
          <meshStandardMaterial color="#d98e3b" roughness={0.35} />
        </mesh>
      )}
      {appearance.prop === 'football' && (
        <mesh position={[0.34, 0.9, 0.16]} castShadow>
          <sphereGeometry args={[0.15, 10, 10]} />
          <meshStandardMaterial color="#f5f5ef" roughness={0.5} />
        </mesh>
      )}

      {/* Handheld Phone Flashlight during Evening Power Cut */}
      {isPowerCut && (
        <group position={[-0.33, 1.04, 0.24]}>
          <mesh rotation={[0.5, 0, 0]}>
            <boxGeometry args={[0.08, 0.14, 0.025]} />
            <meshStandardMaterial
              color="#d8f3ff"
              emissive="#cceeff"
              emissiveIntensity={2.6}
            />
          </mesh>
          {usePhoneFlashlight && (
            <pointLight position={[0, 0.05, 0.45]} color="#d8f0ff" intensity={1.6} distance={7.5} />
          )}
        </group>
      )}

      {/* Head, Hair & Mustache */}
      <mesh position={[0, 1.62, 0]} castShadow>
        <sphereGeometry args={[0.2, 12, 12]} />
        <meshStandardMaterial color={appearance.skinColor} roughness={0.75} />
      </mesh>
      <mesh position={[0, 1.73, -0.02]} castShadow>
        <sphereGeometry args={[0.198, 10, 10, 0, Math.PI * 2, 0, Math.PI * 0.55]} />
        <meshStandardMaterial color={appearance.hairColor} roughness={0.9} />
      </mesh>
      {appearance.hasMustache && (
        <mesh position={[0, 1.56, 0.19]}>
          <boxGeometry args={[0.15, 0.04, 0.04]} />
          <meshStandardMaterial color={appearance.hairColor} roughness={0.9} />
        </mesh>
      )}

      {/* Quest or Conversation Badge */}
      <mesh ref={badgeRef} position={[0, 2.25, 0]}>
        <octahedronGeometry args={[isMissionNpc ? 0.16 : 0.11, 0]} />
        <meshStandardMaterial
          color={badgeColor}
          emissive={badgeColor}
          emissiveIntensity={isMissionNpc ? 0.75 : 0.35}
          roughness={0.3}
        />
      </mesh>
    </group>
  );
}

export function NpcCharacter() {
  return (
    <group>
      {NPCS.map((npc) => (
        <NpcAgent key={npc.id} npc={npc} />
      ))}
    </group>
  );
}
