import { Canvas } from '@react-three/fiber';
import { InteractableMarkers } from './InteractableMarkers';
import { KsrtcBusEvent } from './KsrtcBusEvent';
import { LightingRig } from './LightingRig';
import { NpcCharacter } from './NpcCharacter';
import { PlayerController } from './PlayerController';
import { VillageWorld } from './VillageWorld';
import { WeatherSystem } from './WeatherSystem';

export function GameScene() {
  return (
    <Canvas
      shadows
      dpr={[1, 2]}
      camera={{ fov: 55, near: 0.1, far: 260, position: [0, 3.5, 18] }}
      style={{ width: '100%', height: '100%', display: 'block' }}
    >
      <LightingRig />
      <VillageWorld />
      <NpcCharacter />
      <InteractableMarkers />
      <KsrtcBusEvent />
      <WeatherSystem />
      <PlayerController />
    </Canvas>
  );
}
