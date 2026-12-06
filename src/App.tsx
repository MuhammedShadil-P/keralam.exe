import { GameScene } from './components/canvas/GameScene';
import { DialogueModal } from './components/ui/DialogueModal';
import { ErrorBoundary } from './components/ui/ErrorBoundary';
import { HudOverlay } from './components/ui/HudOverlay';
import { PauseMenu } from './components/ui/PauseMenu';
import { GameStoreProvider } from './state/gameStore';

export function App() {
  return (
    <ErrorBoundary fallbackTitle="KERALAM.EXE Runtime Error">
      <GameStoreProvider>
        <main style={{ position: 'relative', width: '100vw', height: '100vh', overflow: 'hidden' }}>
          <ErrorBoundary fallbackTitle="WebGL / 3D Renderer Error">
            <GameScene />
          </ErrorBoundary>
          <HudOverlay />
          <DialogueModal />
          <PauseMenu />
        </main>
      </GameStoreProvider>
    </ErrorBoundary>
  );
}

export default App;
