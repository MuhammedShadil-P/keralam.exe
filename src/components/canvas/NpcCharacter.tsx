import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { KUNJUETTAN_POS } from '../../data/worldData';
import { useGameStore } from '../../state/gameStore';

export function NpcCharacter() {
  const { state } = useGameStore();
  const groupRef = useRef<THREE.Group>(null);
  const badgeRef = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (groupRef.current) {
      groupRef.current.position.y = Math.sin(t * 2.2) * 0.025;
    }
    if (badgeRef.current) {
      badgeRef.current.position.y = 2.25 + Math.sin(t * 3.2) * 0.08;
      badgeRef.current.rotation.y = t * 1.4;
    }
  });

  const isQuestWaiting = state.missionStage === 'not_started';
  const isCompleted = state.missionStage === 'completed';
  const badgeColor = isQuestWaiting ? '#f5b942' : isCompleted ? '#48c774' : '#7ec8e3';

  return (
    <group position={[KUNJUETTAN_POS[0], KUNJUETTAN_POS[1], KUNJUETTAN_POS[2]]}>
      <group ref={groupRef}>
        {/* White Kerala Mundu */}
        <mesh position={[0, 0.48, 0]} castShadow>
          <cylinderGeometry args={[0.25, 0.28, 0.88, 12]} />
          <meshStandardMaterial color="#f5f2e8" roughness={0.85} />
        </mesh>
        {/* Gold kasavu border on mundu */}
        <mesh position={[0, 0.12, 0]}>
          <cylinderGeometry args={[0.278, 0.282, 0.1, 12]} />
          <meshStandardMaterial color="#d4a23d" roughness={0.6} />
        </mesh>

        {/* Shirt torso */}
        <mesh position={[0, 1.15, 0]} castShadow>
          <boxGeometry args={[0.52, 0.58, 0.32]} />
          <meshStandardMaterial color="#4e8a7c" roughness={0.8} />
        </mesh>

        {/* Draped Thorthu (shoulder towel) */}
        <mesh position={[-0.19, 1.18, 0.02]} castShadow>
          <boxGeometry args={[0.14, 0.62, 0.36]} />
          <meshStandardMaterial color="#faf7ee" roughness={0.85} />
        </mesh>

        {/* Arms */}
        <mesh position={[-0.33, 1.12, 0]} castShadow>
          <boxGeometry args={[0.14, 0.52, 0.15]} />
          <meshStandardMaterial color="#9c6644" roughness={0.75} />
        </mesh>
        <mesh position={[0.33, 1.12, 0]} castShadow>
          <boxGeometry args={[0.14, 0.52, 0.15]} />
          <meshStandardMaterial color="#9c6644" roughness={0.75} />
        </mesh>

        {/* Head */}
        <mesh position={[0, 1.62, 0]} castShadow>
          <sphereGeometry args={[0.21, 14, 14]} />
          <meshStandardMaterial color="#9c6644" roughness={0.75} />
        </mesh>
        {/* Hair & classic mustache */}
        <mesh position={[0, 1.74, -0.03]} castShadow>
          <sphereGeometry args={[0.205, 12, 12, 0, Math.PI * 2, 0, Math.PI * 0.55]} />
          <meshStandardMaterial color="#2a2a2e" roughness={0.9} />
        </mesh>
        <mesh position={[0, 1.56, 0.19]}>
          <boxGeometry args={[0.16, 0.04, 0.05]} />
          <meshStandardMaterial color="#252528" roughness={0.9} />
        </mesh>
      </group>

      {/* Floating quest status diamond */}
      <mesh ref={badgeRef} position={[0, 2.25, 0]}>
        <octahedronGeometry args={[0.16, 0]} />
        <meshStandardMaterial
          color={badgeColor}
          emissive={badgeColor}
          emissiveIntensity={0.65}
          roughness={0.3}
        />
      </mesh>
    </group>
  );
}
