import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { WORLD_COLLECTIBLES } from '../../data/rumors';
import {
  DELIVERY_DOOR_POS,
  KAVALA_LOUDSPEAKER_POS,
  PARCEL_COUNTER_POS,
} from '../../data/worldData';
import { useGameStore } from '../../state/gameStore';
import { LIVE_PLAYER_POS } from '../../systems/playerPosition';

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

  useFrame(({ clock }) => {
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

      {/* Hidden Collectibles (Carrom Striker & Festival Brass Badge) */}
      {WORLD_COLLECTIBLES.map((item) => {
        if (state.collectedItemIds.includes(item.id)) return null;
        const clueDiscovered = state.discoveredClueIds.includes(item.requiredClueId);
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
                <ringGeometry args={[0.32, 0.45, 20]} />
                <meshStandardMaterial
                  color="#7ee8a6"
                  emissive="#48c774"
                  emissiveIntensity={1.0}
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
