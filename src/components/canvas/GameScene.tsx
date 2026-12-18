import { Canvas } from '@react-three/fiber';
import { useGameStore } from '../../state/gameStore';
import { AmbienceAudioController } from './AmbienceAudioController';
import { InteractableMarkers } from './InteractableMarkers';
import { KsrtcBusEvent } from './KsrtcBusEvent';
import { LightingRig } from './LightingRig';
import { NpcCharacter } from './NpcCharacter';
import { PlayerController } from './PlayerController';
import { RemotePlayersLayer } from './RemotePlayersLayer';
import { VayanashalaInterior } from './VayanashalaInterior';
import { VillageWorld } from './VillageWorld';
import { WeatherSystem } from './WeatherSystem';

export function GameScene({ onSceneReady }: { readonly onSceneReady?: () => void }) {
  const { state } = useGameStore();
  const quality = state.settings.graphicsQuality;
  const dpr: number | [number, number] =
    quality === 'high' ? [1, 2] : quality === 'medium' ? [1, 1.5] : 1;
  const shouldPause3dLoop =
    state.isMainMenuOpen ||
    state.isPaused ||
    state.isPhoneOpen ||
    state.activeMiniGame !== null ||
    state.activeShopId !== null;

  return (
    <Canvas
      frameloop={shouldPause3dLoop ? 'demand' : 'always'}
      shadows={quality !== 'low'}
      dpr={dpr}
      resize={{ debounce: 0 }}
      gl={{
        preserveDrawingBuffer: true,
        antialias: quality !== 'low',
        powerPreference: 'high-performance',
      }}
      camera={{ fov: 55, near: 0.1, far: 260, position: [0, 3.5, 18] }}
      style={{ width: '100%', height: '100%', display: 'block' }}
      onCreated={() => onSceneReady?.()}
    >
      <LightingRig />
      <VillageWorld />
      <VayanashalaInterior />
      <NpcCharacter />
      <RemotePlayersLayer />
      <InteractableMarkers />
      <KsrtcBusEvent />
      <WeatherSystem />
      <AmbienceAudioController />
      <PlayerController />
    </Canvas>
  );
}
