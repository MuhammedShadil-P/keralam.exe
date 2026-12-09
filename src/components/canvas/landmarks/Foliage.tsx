import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { CoconutTreeData } from '../../../data/worldData';
import { useGameStore } from '../../../state/gameStore';
import type { Vec3Tuple } from '../../../types/game';

// Shared geometries & materials across all 25+ coconut trees, banana plants & shrubs to minimize VRAM and shader switches
const UNIT_CYL_GEO = new THREE.CylinderGeometry(0.86, 1.0, 1, 7);
const UNIT_BOX_GEO = new THREE.BoxGeometry(1, 1, 1);
const UNIT_SPHERE_GEO = new THREE.SphereGeometry(1, 7, 7);
const UNIT_DODE_GEO = new THREE.DodecahedronGeometry(1, 0);

const TRUNK_MAT_A = new THREE.MeshStandardMaterial({ color: '#78593d', roughness: 0.92 });
const TRUNK_MAT_B = new THREE.MeshStandardMaterial({ color: '#684b32', roughness: 0.92 });
const COCONUT_MAT = new THREE.MeshStandardMaterial({ color: '#587b2d', roughness: 0.75 });
const FROND_MAT_INNER = new THREE.MeshStandardMaterial({ color: '#3c7c32', roughness: 0.82 });
const FROND_MAT_OUTER = new THREE.MeshStandardMaterial({ color: '#488f39', roughness: 0.82 });

const BANANA_STEM_MAT = new THREE.MeshStandardMaterial({ color: '#678a3d', roughness: 0.85 });
const BANANA_LEAF_MAT_A = new THREE.MeshStandardMaterial({ color: '#4d8c34', roughness: 0.8 });
const BANANA_LEAF_MAT_B = new THREE.MeshStandardMaterial({ color: '#5ea33d', roughness: 0.8 });

const SHRUB_MAT_A = new THREE.MeshStandardMaterial({ color: '#3a6e2b', roughness: 0.9 });
const SHRUB_MAT_B = new THREE.MeshStandardMaterial({ color: '#4a8235', roughness: 0.9 });
const FLOWER_RED_MAT = new THREE.MeshStandardMaterial({ color: '#e04856', roughness: 0.6 });
const FLOWER_GOLD_MAT = new THREE.MeshStandardMaterial({ color: '#f5b942', roughness: 0.6 });

const TRUNK_SEGMENTS = 4;
const FROND_ANGLES = Array.from({ length: 7 }, (_, i) => (i / 7) * Math.PI * 2);
const BANANA_ANGLES = [0, 1.1, 2.2, 3.4, 4.6, 5.4] as const;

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

  const segHeight = tree.height / TRUNK_SEGMENTS;

  return (
    <group position={[tree.position[0], tree.position[1], tree.position[2]]}>
      {Array.from({ length: TRUNK_SEGMENTS }).map((_, i) => {
        const frac = (i + 0.5) / TRUNK_SEGMENTS;
        const offsetX = tree.leanX * frac * frac * 2.1;
        const offsetZ = tree.leanZ * frac * frac * 2.1;
        const radius = 0.25 - i * 0.028;
        return (
          <mesh
            key={i}
            position={[offsetX, i * segHeight + segHeight * 0.5, offsetZ]}
            rotation={[tree.leanZ * frac * 0.3, 0, -tree.leanX * frac * 0.3]}
            scale={[radius, segHeight + 0.12, radius]}
            geometry={UNIT_CYL_GEO}
            material={i % 2 === 0 ? TRUNK_MAT_A : TRUNK_MAT_B}
            castShadow
            receiveShadow
          />
        );
      })}

      <group
        ref={crownRef}
        position={[tree.leanX * 2.1, tree.height, tree.leanZ * 2.1]}
        rotation={[0, tree.rotationY, 0]}
      >
        {/* Coconut cluster (no shadow cast on tiny bulbs for crisp performance) */}
        <mesh
          position={[0.24, -0.2, 0.16]}
          scale={[0.17, 0.17, 0.17]}
          geometry={UNIT_SPHERE_GEO}
          material={COCONUT_MAT}
        />
        <mesh
          position={[-0.22, -0.22, 0.14]}
          scale={[0.17, 0.17, 0.17]}
          geometry={UNIT_SPHERE_GEO}
          material={COCONUT_MAT}
        />
        <mesh
          position={[0.05, -0.25, -0.24]}
          scale={[0.17, 0.17, 0.17]}
          geometry={UNIT_SPHERE_GEO}
          material={COCONUT_MAT}
        />

        {/* Radiating palm fronds */}
        {FROND_ANGLES.map((angle, i) => (
          <group key={i} rotation={[0, angle, 0]}>
            <mesh
              position={[1.15, 0.15, 0]}
              rotation={[0, 0, -0.28]}
              scale={[2.3, 0.07, 0.55]}
              geometry={UNIT_BOX_GEO}
              material={FROND_MAT_INNER}
              castShadow
            />
            <mesh
              position={[2.35, -0.32, 0]}
              rotation={[0, 0, -0.68]}
              scale={[1.15, 0.06, 0.42]}
              geometry={UNIT_BOX_GEO}
              material={FROND_MAT_OUTER}
              castShadow
            />
          </group>
        ))}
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
      <mesh
        position={[0, 0.85, 0]}
        scale={[0.13, 1.7, 0.13]}
        geometry={UNIT_CYL_GEO}
        material={BANANA_STEM_MAT}
        castShadow
      />
      {BANANA_ANGLES.map((ang, i) => (
        <group key={i} position={[0, 1.62, 0]} rotation={[0, ang, 0]}>
          <mesh
            position={[0.68, 0.16, 0]}
            rotation={[0, 0, -0.35]}
            scale={[1.4, 0.04, 0.42]}
            geometry={UNIT_BOX_GEO}
            material={i % 2 === 0 ? BANANA_LEAF_MAT_A : BANANA_LEAF_MAT_B}
            castShadow
          />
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
      <mesh
        position={[0, 0.35, 0]}
        scale={[0.48, 0.48, 0.48]}
        geometry={UNIT_DODE_GEO}
        material={SHRUB_MAT_A}
        castShadow
      />
      <mesh
        position={[0.32, 0.25, 0.18]}
        scale={[0.34, 0.34, 0.34]}
        geometry={UNIT_DODE_GEO}
        material={SHRUB_MAT_B}
      />
      {withFlowers && (
        <>
          <mesh
            position={[0.1, 0.62, 0.25]}
            scale={[0.07, 0.07, 0.07]}
            geometry={UNIT_SPHERE_GEO}
            material={FLOWER_RED_MAT}
          />
          <mesh
            position={[-0.18, 0.56, -0.1]}
            scale={[0.06, 0.06, 0.06]}
            geometry={UNIT_SPHERE_GEO}
            material={FLOWER_GOLD_MAT}
          />
        </>
      )}
    </group>
  );
}
