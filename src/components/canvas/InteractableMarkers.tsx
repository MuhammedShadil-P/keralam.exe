import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { DELIVERY_DOOR_POS, PARCEL_COUNTER_POS } from '../../data/worldData';
import { useGameStore } from '../../state/gameStore';

export function InteractableMarkers() {
  const { state } = useGameStore();
  const parcelHaloRef = useRef<THREE.Mesh>(null);
  const deliveryRingRef = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (parcelHaloRef.current) {
      parcelHaloRef.current.rotation.z = t * 1.8;
      const scale = 1 + Math.sin(t * 4) * 0.08;
      parcelHaloRef.current.scale.set(scale, scale, 1);
    }
    if (deliveryRingRef.current) {
      const pulse = 1 + Math.sin(t * 3.5) * 0.1;
      deliveryRingRef.current.scale.set(pulse, pulse, 1);
    }
  });

  const showParcelOnCounter =
    state.missionStage === 'not_started' || state.missionStage === 'collect_parcel';
  const highlightParcel = state.missionStage === 'collect_parcel';
  const highlightDelivery = state.missionStage === 'deliver_parcel';

  return (
    <group>
      {/* Mystery Parcel on Tea Shop Counter */}
      {showParcelOnCounter && (
        <group
          position={[PARCEL_COUNTER_POS[0], PARCEL_COUNTER_POS[1] + 0.22, PARCEL_COUNTER_POS[2]]}
        >
          <mesh castShadow>
            <boxGeometry args={[0.42, 0.34, 0.42]} />
            <meshStandardMaterial color="#b5834d" roughness={0.8} />
          </mesh>
          {/* Coir twine straps */}
          <mesh>
            <boxGeometry args={[0.44, 0.36, 0.06]} />
            <meshStandardMaterial color="#e7d6a6" roughness={0.7} />
          </mesh>
          <mesh>
            <boxGeometry args={[0.06, 0.36, 0.44]} />
            <meshStandardMaterial color="#e7d6a6" roughness={0.7} />
          </mesh>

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
