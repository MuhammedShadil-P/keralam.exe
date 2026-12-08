import { useState } from 'react';
import { GameScene } from './components/canvas/GameScene';
import { CarromMiniGame } from './components/minigames/CarromMiniGame';
import { CrowDefenseOverlay } from './components/minigames/CrowDefenseOverlay';
import { MicCheckMiniGame } from './components/minigames/MicCheckMiniGame';
import { BlackboardModal } from './components/ui/BlackboardModal';
import { DialogueModal } from './components/ui/DialogueModal';
import { ErrorBoundary } from './components/ui/ErrorBoundary';
import { HudOverlay } from './components/ui/HudOverlay';
import { LoadingScreen } from './components/ui/LoadingScreen';
import { MainMenuModal } from './components/ui/MainMenuModal';
import { MissionTrackerModal } from './components/ui/MissionTrackerModal';
import { PauseMenu } from './components/ui/PauseMenu';
import { PhoneModal } from './components/ui/PhoneModal';
import { ShopModal } from './components/ui/ShopModal';
import { TeaBenchOverlay } from './components/ui/TeaBenchOverlay';
import { GameStoreProvider } from './state/gameStore';

export function App() {
  const [sceneReady, setSceneReady] = useState(false);

  return (
    <ErrorBoundary fallbackTitle="KERALAM.EXE Runtime Error">
      <GameStoreProvider>
        <main style={{ position: 'relative', width: '100vw', height: '100vh', overflow: 'hidden' }}>
          <ErrorBoundary fallbackTitle="WebGL / 3D Renderer Error">
            <GameScene onSceneReady={() => setSceneReady(true)} />
          </ErrorBoundary>
          <HudOverlay />
          <TeaBenchOverlay />
          <BlackboardModal />
          <DialogueModal />
          <PhoneModal />
          <ShopModal />
          <MissionTrackerModal />
          <CarromMiniGame />
          <MicCheckMiniGame />
          <CrowDefenseOverlay />
          <MainMenuModal />
          <PauseMenu />
          <LoadingScreen sceneReady={sceneReady} />
        </main>
      </GameStoreProvider>
    </ErrorBoundary>
  );
}

export default App;
