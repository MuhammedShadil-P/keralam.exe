import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { CoconutTreeData } from '../../../data/worldData';
import { useGameStore } from '../../../state/gameStore';
import type { Vec3Tuple } from '../../../types/game';

export function CoconutTree({ tree }: { readonly tree: CoconutTreeData }) {
  const { state } = useGameStore();
  const crownRef = useRef<THREE.Group>(null);
  const phase = useMemo(() => tree.rotationY * 1.7, [tree.rotationY]);

  useFrame(({ clock }) => {
    if (!crownRef.current) return;
    const t = clock.getElapsedTime();
    const isHeavy = state.weather === 'heavy_rain';
    const isRain = state.weather === 'light_rain';
    const windFreq = isHeavy ? 2.6 : isRain ? 1.75 : 1.15;
    const windAmp = isHeavy ? 0.115 : isRain ? 0.072 : 0.045;
    const gust = isHeavy ? Math.sin(t * 0.7 + phase) * 0.035 : 0;
    crownRef.current.rotation.z = Math.sin(t * windFreq + phase) * windAmp + gust;
    crownRef.current.rotation.x = Math.cos(t * (windFreq * 0.8) + phase) * (windAmp * 0.75);
  });

  const segments = 5;
  const segHeight = tree.height / segments;

  return (
    <group position={[tree.position[0], tree.position[1], tree.position[2]]}>
      {Array.from({ length: segments }).map((_, i) => {
        const frac = (i + 0.5) / segments;
        const offsetX = tree.leanX * frac * frac * 2.1;
        const offsetZ = tree.leanZ * frac * frac * 2.1;
        const topRadius = 0.22 - i * 0.024;
        const bottomRadius = 0.26 - i * 0.024;
        return (
          <mesh
            key={i}
            position={[offsetX, i * segHeight + segHeight * 0.5, offsetZ]}
            rotation={[tree.leanZ * frac * 0.3, 0, -tree.leanX * frac * 0.3]}
            castShadow
            receiveShadow
          >
            <cylinderGeometry args={[topRadius, bottomRadius, segHeight + 0.12, 7]} />
            <meshStandardMaterial color={i % 2 === 0 ? '#78593d' : '#684b32'} roughness={0.92} />
          </mesh>
        );
      })}

      <group
        ref={crownRef}
        position={[tree.leanX * 2.1, tree.height, tree.leanZ * 2.1]}
        rotation={[0, tree.rotationY, 0]}
      >
        {/* Coconut cluster */}
        {[
          [0.24, -0.2, 0.16],
          [-0.22, -0.22, 0.14],
          [0.05, -0.25, -0.24],
        ].map((cPos, idx) => (
          <mesh key={idx} position={[cPos[0]!, cPos[1]!, cPos[2]!]} castShadow>
            <sphereGeometry args={[0.17, 8, 8]} />
            <meshStandardMaterial color="#587b2d" roughness={0.75} />
          </mesh>
        ))}

        {/* Radiating palm fronds */}
        {Array.from({ length: 7 }).map((_, i) => {
          const angle = (i / 7) * Math.PI * 2;
          return (
            <group key={i} rotation={[0, angle, 0]}>
              <mesh position={[1.15, 0.15, 0]} rotation={[0, 0, -0.28]} castShadow>
                <boxGeometry args={[2.3, 0.07, 0.55]} />
                <meshStandardMaterial color="#3c7c32" roughness={0.82} />
              </mesh>
              <mesh position={[2.35, -0.32, 0]} rotation={[0, 0, -0.68]} castShadow>
                <boxGeometry args={[1.15, 0.06, 0.42]} />
                <meshStandardMaterial color="#488f39" roughness={0.82} />
              </mesh>
            </group>
          );
        })}
      </group>
    </group>
  );
}

export function BananaPlant({
  position,
  scale = 1,
}: {
  readonly position: Vec3Tuple;
  readonly scale?: number;
}) {
  return (
    <group position={[position[0], position[1], position[2]]} scale={scale}>
      <mesh position={[0, 0.85, 0]} castShadow>
        <cylinderGeometry args={[0.1, 0.14, 1.7, 7]} />
        <meshStandardMaterial color="#678a3d" roughness={0.85} />
      </mesh>
      {[0, 1.1, 2.2, 3.4, 4.6, 5.4].map((ang, i) => (
        <group key={i} position={[0, 1.62, 0]} rotation={[0, ang, 0]}>
          <mesh position={[0.68, 0.16, 0]} rotation={[0, 0, -0.35]} castShadow>
            <boxGeometry args={[1.4, 0.04, 0.42]} />
            <meshStandardMaterial color={i % 2 === 0 ? '#4d8c34' : '#5ea33d'} roughness={0.8} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

export function TropicalShrub({
  position,
  withFlowers = false,
}: {
  readonly position: Vec3Tuple;
  readonly withFlowers?: boolean;
}) {
  return (
    <group position={[position[0], position[1], position[2]]}>
      <mesh position={[0, 0.35, 0]} castShadow>
        <dodecahedronGeometry args={[0.48, 0]} />
        <meshStandardMaterial color="#3a6e2b" roughness={0.9} />
      </mesh>
      <mesh position={[0.32, 0.25, 0.18]} castShadow>
        <dodecahedronGeometry args={[0.34, 0]} />
        <meshStandardMaterial color="#4a8235" roughness={0.9} />
      </mesh>
      {withFlowers && (
        <>
          <mesh position={[0.1, 0.62, 0.25]}>
            <sphereGeometry args={[0.07, 6, 6]} />
            <meshStandardMaterial color="#e04856" roughness={0.6} />
          </mesh>
          <mesh position={[-0.18, 0.56, -0.1]}>
            <sphereGeometry args={[0.06, 6, 6]} />
            <meshStandardMaterial color="#f5b942" roughness={0.6} />
          </mesh>
        </>
      )}
    </group>
  );
}
