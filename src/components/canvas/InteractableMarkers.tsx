import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { HOME_DECOR_PORCH_POS } from '../../data/homeDecor';
import { WORLD_COLLECTIBLES } from '../../data/rumors';
import {
  COMEDY_CHAIR_POS,
  DELIVERY_DOOR_POS,
  KAVALA_LOUDSPEAKER_POS,
  PARCEL_COUNTER_POS,
} from '../../data/worldData';
import { useGameStore } from '../../state/gameStore';
import { LIVE_DOG_POS } from '../../systems/dogPosition';
import { LIVE_PLAYER_POS } from '../../systems/playerPosition';
import { getGroundHeight } from '../../systems/terrain';

function ParcelBoxMesh() {
  return (
    <>
      <mesh castShadow>
        <boxGeometry args={[0.42, 0.34, 0.42]} />
        <meshStandardMaterial color="#b5834d" roughness={0.8} />
      </mesh>
      <mesh>
        <boxGeometry args={[0.44, 0.36, 0.06]} />
        <meshStandardMaterial color="#e7d6a6" roughness={0.7} />
      </mesh>
      <mesh>
        <boxGeometry args={[0.06, 0.36, 0.44]} />
        <meshStandardMaterial color="#e7d6a6" roughness={0.7} />
      </mesh>
    </>
  );
}

export function InteractableMarkers() {
  const { state } = useGameStore();
  const parcelHaloRef = useRef<THREE.Mesh>(null);
  const droppedHaloRef = useRef<THREE.Mesh>(null);
  const deliveryRingRef = useRef<THREE.Mesh>(null);
  const speakerRingRef = useRef<THREE.Mesh>(null);
  const crowGroupRef = useRef<THREE.Group>(null);
  const leftWingRef = useRef<THREE.Mesh>(null);
  const rightWingRef = useRef<THREE.Mesh>(null);
  const dogGroupRef = useRef<THREE.Group>(null);
  const dogTailRef = useRef<THREE.Mesh>(null);
  const dogFollowRef = useRef(0);
  const dogCooldownRef = useRef(0);

  useFrame(({ clock }, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    const t = clock.getElapsedTime();
    if (parcelHaloRef.current) {
      parcelHaloRef.current.rotation.z = t * 1.8;
      const scale = 1 + Math.sin(t * 4) * 0.08;
      parcelHaloRef.current.scale.set(scale, scale, 1);
    }
    if (droppedHaloRef.current) {
      droppedHaloRef.current.rotation.z = -t * 2.2;
      const scale = 1 + Math.sin(t * 5) * 0.12;
      droppedHaloRef.current.scale.set(scale, scale, 1);
    }
    if (deliveryRingRef.current) {
      const pulse = 1 + Math.sin(t * 3.5) * 0.1;
      deliveryRingRef.current.scale.set(pulse, pulse, 1);
    }
    if (speakerRingRef.current) {
      const pulse = 1 + Math.sin(t * 4) * 0.12;
      speakerRingRef.current.scale.set(pulse, pulse, 1);
    }
    if (crowGroupRef.current && state.crowAttackActive) {
      const orbitAngle = t * 4.6;
      crowGroupRef.current.position.set(
        LIVE_PLAYER_POS.x + Math.cos(orbitAngle) * 0.72,
        LIVE_PLAYER_POS.y + 2.25 + Math.sin(t * 7.5) * 0.22,
        LIVE_PLAYER_POS.z + Math.sin(orbitAngle) * 0.72,
      );
      crowGroupRef.current.rotation.y = -orbitAngle;
      const flap = Math.sin(t * 18) * 0.68;
      if (leftWingRef.current) leftWingRef.current.rotation.z = flap;
      if (rightWingRef.current) rightWingRef.current.rotation.z = -flap;
    }

    // Pappu the Stray Dog friendly short follow loop
    if (dogGroupRef.current && !state.isPaused) {
      dogCooldownRef.current = Math.max(0, dogCooldownRef.current - dt);
      const dx = LIVE_PLAYER_POS.x - LIVE_DOG_POS.x;
      const dz = LIVE_PLAYER_POS.z - LIVE_DOG_POS.z;
      const dist = Math.hypot(dx, dz);

      if (dogFollowRef.current <= 0 && dogCooldownRef.current <= 0 && dist < 4.8) {
        dogFollowRef.current = 9.5;
      }

      if (dogFollowRef.current > 0) {
        dogFollowRef.current -= dt;
        if (dogFollowRef.current <= 0) {
          dogCooldownRef.current = 15.0;
        } else if (dist > 1.85) {
          const step = Math.min(dist - 1.75, 4.4 * dt);
          LIVE_DOG_POS.x += (dx / dist) * step;
          LIVE_DOG_POS.z += (dz / dist) * step;
          dogGroupRef.current.rotation.y = Math.atan2(dx, dz);
        }
      }
      LIVE_DOG_POS.y = getGroundHeight(LIVE_DOG_POS.x, LIVE_DOG_POS.z);
      const trotting = dogFollowRef.current > 0 && dist > 1.9;
      const bounce = trotting ? Math.abs(Math.sin(t * 14)) * 0.06 : 0;
      dogGroupRef.current.position.set(LIVE_DOG_POS.x, LIVE_DOG_POS.y + bounce, LIVE_DOG_POS.z);
      if (dogTailRef.current) {
        dogTailRef.current.rotation.z = Math.sin(t * (trotting ? 16 : 6)) * 0.45;
      }
    }
  });

  const showParcelOnCounter =
    state.missionStage === 'not_started' || state.missionStage === 'collect_parcel';
  const highlightParcel = state.missionStage === 'collect_parcel';
  const droppedPos = state.droppedParcelPosition;
  const droppedSnackPos = state.droppedSnackPosition;
  const highlightDelivery = state.missionStage === 'deliver_parcel' && droppedPos === null;
  const highlightSpeaker = state.damageControlStage === 'investigate_speaker';

  return (
    <group>
      {/* Mystery Parcel on Tea Shop Counter */}
      {showParcelOnCounter && (
        <group
          position={[PARCEL_COUNTER_POS[0], PARCEL_COUNTER_POS[1] + 0.22, PARCEL_COUNTER_POS[2]]}
        >
          <ParcelBoxMesh />

          {highlightParcel && (
            <mesh ref={parcelHaloRef} position={[0, 0.45, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.32, 0.035, 8, 24]} />
              <meshStandardMaterial
                color="#ffd15c"
                emissive="#ffae2b"
                emissiveIntensity={1.2}
              />
            </mesh>
          )}
        </group>
      )}

      {/* Dropped Mystery Parcel (Recoverable after wet moss slip or crow startle) */}
      {droppedPos && (
        <group position={[droppedPos[0], droppedPos[1] + 0.18, droppedPos[2]]} rotation={[0, 0.45, 0]}>
          <ParcelBoxMesh />
          <mesh ref={droppedHaloRef} position={[0, 0.55, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.38, 0.045, 8, 24]} />
            <meshStandardMaterial
              color="#ffd15c"
              emissive="#ffae2b"
              emissiveIntensity={1.5}
            />
          </mesh>
          <mesh position={[0, -0.15, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[0.55, 0.72, 24]} />
            <meshStandardMaterial
              color="#ffd15c"
              emissive="#ffae2b"
              emissiveIntensity={1.1}
              side={THREE.DoubleSide}
            />
          </mesh>
        </group>
      )}

      {/* Dropped Pazhampori & Fish Snack Parcel (Recoverable after crow swoop) */}
      {droppedSnackPos && (
        <group
          position={[droppedSnackPos[0], droppedSnackPos[1] + 0.14, droppedSnackPos[2]]}
          rotation={[0, -0.35, 0]}
        >
          <mesh castShadow>
            <boxGeometry args={[0.46, 0.18, 0.34]} />
            <meshStandardMaterial color="#3c7a36" roughness={0.75} />
          </mesh>
          <mesh position={[0, 0.11, 0]}>
            <boxGeometry args={[0.32, 0.08, 0.24]} />
            <meshStandardMaterial color="#e09a2b" roughness={0.6} />
          </mesh>
          <mesh position={[0, -0.11, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[0.48, 0.65, 24]} />
            <meshStandardMaterial
              color="#7ee8a6"
              emissive="#48c774"
              emissiveIntensity={1.2}
              side={THREE.DoubleSide}
            />
          </mesh>
        </group>
      )}

      {/* Swooping Black Crow above player during Crow Defense mini-game */}
      {state.crowAttackActive && (
        <group ref={crowGroupRef}>
          <mesh castShadow>
            <capsuleGeometry args={[0.14, 0.24, 6, 10]} />
            <meshStandardMaterial color="#14161a" roughness={0.65} />
          </mesh>
          <mesh position={[0, 0.08, 0.18]}>
            <sphereGeometry args={[0.1, 8, 8]} />
            <meshStandardMaterial color="#111317" roughness={0.6} />
          </mesh>
          <mesh position={[0, 0.06, 0.31]} rotation={[Math.PI / 2, 0, 0]}>
            <coneGeometry args={[0.045, 0.14, 6]} />
            <meshStandardMaterial color="#423e36" roughness={0.5} />
          </mesh>
          <mesh ref={leftWingRef} position={[-0.26, 0.05, 0]}>
            <boxGeometry args={[0.42, 0.04, 0.22]} />
            <meshStandardMaterial color="#1a1d24" roughness={0.7} />
          </mesh>
          <mesh ref={rightWingRef} position={[0.26, 0.05, 0]}>
            <boxGeometry args={[0.42, 0.04, 0.22]} />
            <meshStandardMaterial color="#1a1d24" roughness={0.7} />
          </mesh>
        </group>
      )}

      {/* Squeaky White Plastic Veranda Chair (moves & squeaks on [E]) */}
      <group
        position={[
          COMEDY_CHAIR_POS[0] + (state.chairNudgeCount % 2) * 0.45,
          COMEDY_CHAIR_POS[1],
          COMEDY_CHAIR_POS[2],
        ]}
        rotation={[0, state.chairNudgeCount * 0.35, 0]}
      >
        <mesh position={[0, 0.42, 0]} castShadow>
          <boxGeometry args={[0.48, 0.06, 0.48]} />
          <meshStandardMaterial color="#f2f4f7" roughness={0.55} />
        </mesh>
        <mesh position={[0, 0.74, -0.21]} castShadow>
          <boxGeometry args={[0.48, 0.58, 0.06]} />
          <meshStandardMaterial color="#f2f4f7" roughness={0.55} />
        </mesh>
        {(
          [
            [-0.19, -0.19],
            [0.19, -0.19],
            [-0.19, 0.19],
            [0.19, 0.19],
          ] as const
        ).map(([lx, lz], li) => (
          <mesh key={li} position={[lx, 0.21, lz]} castShadow>
            <cylinderGeometry args={[0.028, 0.022, 0.42, 6]} />
            <meshStandardMaterial color="#e3e7ed" roughness={0.6} />
          </mesh>
        ))}
      </group>

      {/* Pappu the Friendly Kerala Indie Dog */}
      <group ref={dogGroupRef} position={[LIVE_DOG_POS.x, LIVE_DOG_POS.y, LIVE_DOG_POS.z]}>
        <mesh position={[0, 0.26, 0]} castShadow>
          <capsuleGeometry args={[0.14, 0.34, 6, 10]} />
          <meshStandardMaterial color="#b5773c" roughness={0.85} />
        </mesh>
        <mesh position={[0, 0.38, 0.24]} castShadow>
          <sphereGeometry args={[0.13, 10, 10]} />
          <meshStandardMaterial color="#b5773c" roughness={0.85} />
        </mesh>
        <mesh position={[0, 0.35, 0.36]}>
          <boxGeometry args={[0.09, 0.07, 0.1]} />
          <meshStandardMaterial color="#2b2119" roughness={0.7} />
        </mesh>
        <mesh position={[-0.08, 0.48, 0.22]} rotation={[0.2, 0, 0.25]}>
          <boxGeometry args={[0.05, 0.1, 0.06]} />
          <meshStandardMaterial color="#6e421d" roughness={0.85} />
        </mesh>
        <mesh position={[0.08, 0.48, 0.22]} rotation={[0.2, 0, -0.25]}>
          <boxGeometry args={[0.05, 0.1, 0.06]} />
          <meshStandardMaterial color="#6e421d" roughness={0.85} />
        </mesh>
        <mesh ref={dogTailRef} position={[0, 0.36, -0.24]} rotation={[-0.7, 0, 0]}>
          <cylinderGeometry args={[0.025, 0.02, 0.22, 6]} />
          <meshStandardMaterial color="#faf3e3" roughness={0.85} />
        </mesh>
        {(
          [
            [-0.08, 0.14],
            [0.08, 0.14],
            [-0.08, -0.14],
            [0.08, -0.14],
          ] as const
        ).map(([px, pz], pi) => (
          <mesh key={pi} position={[px, 0.11, pz]} castShadow>
            <cylinderGeometry args={[0.032, 0.028, 0.22, 6]} />
            <meshStandardMaterial color="#f5e6cc" roughness={0.85} />
          </mesh>
        ))}
      </group>

      {/* Hidden Collectibles (Bus Tickets, Vintage Coins, Football Cards, Festival Badges, Phone Accessories & Striker) */}
      {WORLD_COLLECTIBLES.map((item) => {
        if (state.collectedItemIds.includes(item.id)) return null;
        const clueDiscovered =
          item.requiredClueId === '' || state.discoveredClueIds.includes(item.requiredClueId);
        return (
          <group
            key={item.id}
            position={[item.position[0], item.position[1] + 0.2, item.position[2]]}
          >
            {item.id === 'carrom_striker' ? (
              <mesh castShadow>
                <cylinderGeometry args={[0.18, 0.18, 0.07, 16]} />
                <meshStandardMaterial
                  color="#fff8dc"
                  emissive="#f5d77f"
                  emissiveIntensity={clueDiscovered ? 0.9 : 0.25}
                />
              </mesh>
            ) : item.id === 'collectible_bus_ticket' ? (
              <mesh rotation={[0.3, 0.4, 0]} castShadow>
                <boxGeometry args={[0.26, 0.03, 0.14]} />
                <meshStandardMaterial
                  color="#f472b6"
                  emissive="#db2777"
                  emissiveIntensity={0.45}
                />
              </mesh>
            ) : item.id === 'collectible_vintage_coin' ? (
              <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
                <cylinderGeometry args={[0.16, 0.16, 0.04, 14]} />
                <meshStandardMaterial
                  color="#d9a13b"
                  metalness={0.85}
                  roughness={0.22}
                  emissive="#f59e0b"
                  emissiveIntensity={0.4}
                />
              </mesh>
            ) : item.id === 'collectible_football_card' ? (
              <mesh rotation={[0.45, 0.25, 0]} castShadow>
                <boxGeometry args={[0.2, 0.025, 0.28]} />
                <meshStandardMaterial
                  color="#f8fafc"
                  emissive="#48c774"
                  emissiveIntensity={0.35}
                />
              </mesh>
            ) : item.id === 'collectible_phone_charm' ? (
              <mesh rotation={[0.2, 0.6, 0]} castShadow>
                <torusGeometry args={[0.13, 0.035, 8, 16]} />
                <meshStandardMaterial
                  color="#f5b942"
                  emissive="#f59e0b"
                  emissiveIntensity={0.55}
                />
              </mesh>
            ) : (
              <mesh castShadow>
                <octahedronGeometry args={[0.2, 0]} />
                <meshStandardMaterial
                  color="#f0b638"
                  metalness={0.75}
                  roughness={0.25}
                  emissive="#ffa826"
                  emissiveIntensity={clueDiscovered ? 0.9 : 0.25}
                />
              </mesh>
            )}
            {clueDiscovered && (
              <mesh position={[0, -0.16, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                <ringGeometry args={[0.3, 0.42, 20]} />
                <meshStandardMaterial
                  color="#7ee8a6"
                  emissive="#48c774"
                  emissiveIntensity={0.9}
                  side={THREE.DoubleSide}
                />
              </mesh>
            )}
          </group>
        );
      })}

      {/* Kavala Loudspeaker Investigation Ring (Damage Control) */}
      {highlightSpeaker && (
        <mesh
          ref={speakerRingRef}
          position={[KAVALA_LOUDSPEAKER_POS[0], 0.05, KAVALA_LOUDSPEAKER_POS[2]]}
          rotation={[-Math.PI / 2, 0, 0]}
        >
          <ringGeometry args={[0.8, 1.05, 24]} />
          <meshStandardMaterial
            color="#ff7854"
            emissive="#ff5233"
            emissiveIntensity={1.2}
            side={THREE.DoubleSide}
          />
        </mesh>
      )}

      {/* Home Porch Decor Beacon beside Kuttan Tharavadu */}
      <mesh position={[HOME_DECOR_PORCH_POS[0], 0.04, HOME_DECOR_PORCH_POS[2]]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.72, 0.94, 24]} />
        <meshStandardMaterial
          color="#fbbf24"
          emissive="#f59e0b"
          emissiveIntensity={0.8}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Delivery Doorstep Mat & Beacon at Menon House */}
      <group position={[DELIVERY_DOOR_POS[0], 0.03, DELIVERY_DOOR_POS[2]]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[1.4, 0.9]} />
          <meshStandardMaterial color="#8f3d28" roughness={0.95} />
        </mesh>

        {highlightDelivery && (
          <mesh ref={deliveryRingRef} position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[0.95, 1.2, 32]} />
            <meshStandardMaterial
              color="#55e082"
              emissive="#39c969"
              emissiveIntensity={1.1}
              side={THREE.DoubleSide}
            />
          </mesh>
        )}
      </group>
    </group>
  );
}
