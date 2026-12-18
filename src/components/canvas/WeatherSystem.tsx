import { useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { useGameStore } from '../../state/gameStore';

const MAX_RAIN_DROPS = 500;
const RAIN_BOX_RADIUS = 22;
const RAIN_HEIGHT = 18;

interface DropSeed {
  x: number;
  y: number;
  z: number;
  speed: number;
  lengthScale: number;
}

export function WeatherSystem() {
  const { state } = useGameStore();
  const { camera } = useThree();
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const lookTarget = useMemo(() => new THREE.Vector3(), []);

  const seeds = useMemo<readonly DropSeed[]>(() => {
    const list: DropSeed[] = [];
    for (let i = 0; i < MAX_RAIN_DROPS; i++) {
      list.push({
        x: (((i * 73) % 1000) / 1000 - 0.5) * RAIN_BOX_RADIUS * 2,
        y: (((i * 137) % 1000) / 1000) * RAIN_HEIGHT,
        z: (((i * 211) % 1000) / 1000 - 0.5) * RAIN_BOX_RADIUS * 2,
        speed: 14 + (i % 7) * 1.4,
        lengthScale: 0.75 + (i % 4) * 0.22,
      });
    }
    return list;
  }, []);

  const rawCount =
    state.weather === 'heavy_rain' ? 480 : state.weather === 'light_rain' ? 190 : 0;
  const activeCount =
    state.isInsideArchive || !state.settings.rainEffectsEnabled
      ? 0
      : state.settings.graphicsQuality === 'low'
        ? Math.round(rawCount * 0.45)
        : rawCount;

  useFrame((_, rawDelta) => {
    if (activeCount === 0 || !meshRef.current) return;
    const dt = Math.min(rawDelta, 0.05);

    // Center rain volume slightly ahead of camera so droplets surround the player cheaply.
    camera.getWorldDirection(lookTarget);
    const centerX = camera.position.x + lookTarget.x * 8;
    const centerZ = camera.position.z + lookTarget.z * 8;

    const windDriftX = state.weather === 'heavy_rain' ? 3.2 : 1.1;
    const speedMultiplier = state.weather === 'heavy_rain' ? 1.25 : 0.85;
    const tiltZ = state.weather === 'heavy_rain' ? 0.16 : 0.06;

    for (let i = 0; i < activeCount; i++) {
      const seed = seeds[i]!;
      seed.y -= seed.speed * speedMultiplier * dt;
      seed.x -= windDriftX * dt;

      if (seed.y < 0.2) {
        seed.y += RAIN_HEIGHT;
      }
      if (seed.x < -RAIN_BOX_RADIUS) {
        seed.x += RAIN_BOX_RADIUS * 2;
      }

      dummy.position.set(centerX + seed.x, seed.y, centerZ + seed.z);
      dummy.rotation.set(0, 0, tiltZ);
      dummy.scale.set(1, seed.lengthScale * (state.weather === 'heavy_rain' ? 1.25 : 0.9), 1);
      dummy.updateMatrix();
      meshRef.current.setMatrixAt(i, dummy.matrix);
    }

    meshRef.current.count = activeCount;
    meshRef.current.instanceMatrix.needsUpdate = true;
  });

  if (activeCount === 0) return null;

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, MAX_RAIN_DROPS]} frustumCulled={false}>
      <cylinderGeometry args={[0.014, 0.014, 0.65, 4]} />
      <meshBasicMaterial
        color={state.timeOfDay === 'evening' ? '#d4c3b4' : '#d8eaf5'}
        transparent
        opacity={state.weather === 'heavy_rain' ? 0.55 : 0.36}
        depthWrite={false}
      />
    </instancedMesh>
  );
}
