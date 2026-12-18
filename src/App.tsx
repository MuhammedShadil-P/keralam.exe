import { useState } from 'react';
import { GameScene } from './components/canvas/GameScene';
import { CarromMiniGame } from './components/minigames/CarromMiniGame';
import { CrowDefenseOverlay } from './components/minigames/CrowDefenseOverlay';
import { FootballMiniGame } from './components/minigames/FootballMiniGame';
import { MicCheckMiniGame } from './components/minigames/MicCheckMiniGame';
import { SharedCarromModal } from './components/minigames/SharedCarromModal';
import { BlackboardModal } from './components/ui/BlackboardModal';
import { BusTravelModal } from './components/ui/BusTravelModal';
import { CinematicOverlay } from './components/ui/CinematicOverlay';
import { DialogueModal } from './components/ui/DialogueModal';
import { ErrorBoundary } from './components/ui/ErrorBoundary';
import { HomeDecorModal } from './components/ui/HomeDecorModal';
import { HudOverlay } from './components/ui/HudOverlay';
import { LoadingScreen } from './components/ui/LoadingScreen';
import { MainMenuModal } from './components/ui/MainMenuModal';
import { MissionTrackerModal } from './components/ui/MissionTrackerModal';
import { MobileTouchControls } from './components/ui/MobileTouchControls';
import { MultiplayerModal } from './components/ui/MultiplayerModal';
import { PauseMenu } from './components/ui/PauseMenu';
import { PhoneModal } from './components/ui/PhoneModal';
import { PhotoModeOverlay } from './components/ui/PhotoModeOverlay';
import { ShopModal } from './components/ui/ShopModal';
import { TeaBenchOverlay } from './components/ui/TeaBenchOverlay';
import { CompletionModal, TutorialModal } from './components/ui/TutorialModal';
import { GameStoreProvider } from './state/gameStore';
import { MultiplayerProvider } from './state/multiplayerStore';

export function App() {
  const [sceneReady, setSceneReady] = useState(false);

  return (
    <ErrorBoundary fallbackTitle="KERALAM.EXE Runtime Error">
      <GameStoreProvider>
        <MultiplayerProvider>
          <main style={{ position: 'relative', width: '100vw', height: '100vh', overflow: 'hidden' }}>
            <ErrorBoundary fallbackTitle="WebGL / 3D Renderer Error">
              <GameScene onSceneReady={() => setSceneReady(true)} />
            </ErrorBoundary>
            <HudOverlay />
            <MobileTouchControls />
            <TeaBenchOverlay />
            <BlackboardModal />
            <DialogueModal />
            <PhoneModal />
            <ShopModal />
            <MissionTrackerModal />
            <CarromMiniGame />
            <MicCheckMiniGame />
            <FootballMiniGame />
            <BusTravelModal />
            <HomeDecorModal />
            <SharedCarromModal />
            <CrowDefenseOverlay />
            <PhotoModeOverlay />
            <CinematicOverlay />
            <TutorialModal />
            <CompletionModal />
            <MultiplayerModal />
            <MainMenuModal />
            <PauseMenu />
            <LoadingScreen sceneReady={sceneReady} />
          </main>
        </MultiplayerProvider>
      </GameStoreProvider>
    </ErrorBoundary>
  );
}

export default App;
