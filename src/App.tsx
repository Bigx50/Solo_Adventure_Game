import React, { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { useGameStore } from './store/gameStore';
import { TitleScene } from './scenes/TitleScene';
import { LineupTestScene } from './scenes/LineupTestScene';
import { BeaverLakeScene } from './scenes/BeaverLakeScene';
import { CarBoardingCutscene } from './scenes/CarBoardingCutscene';
import { DrivingHomeScene } from './scenes/DrivingHomeScene';
import { BirthdayPartyScene } from './scenes/BirthdayPartyScene';
import { HUD } from './ui/HUD';
import { DevSceneSwitcher } from './ui/DevSceneSwitcher';

const ActiveScene: React.FC = () => {
  const currentScene = useGameStore((s) => s.currentScene);

  switch (currentScene) {
    case 'TITLE':
      return <TitleScene />;
    case 'LINEUP_TEST':
      return <LineupTestScene />;
    case 'BEAVER_LAKE':
      return <BeaverLakeScene />;
    case 'CAR_CUTSCENE':
      return <CarBoardingCutscene />;
    case 'DRIVING_HOME':
      return <DrivingHomeScene />;
    case 'BIRTHDAY_PARTY':
      return <BirthdayPartyScene />;
    default:
      return <TitleScene />;
  }
};

export const App: React.FC = () => {
  const currentScene = useGameStore((s) => s.currentScene);

  return (
    <main className="app-root">
      <div className="canvas-layer">
        <Canvas
          shadows
          dpr={[1, 2]}
          camera={{ position: [0, 1.6, 5.2], fov: 44, near: 0.1, far: 140 }}
          gl={{ antialias: true, preserveDrawingBuffer: true }}
        >
          <Suspense fallback={null}>
            <ActiveScene key={currentScene} />
          </Suspense>
        </Canvas>
      </div>

      <HUD />
      <DevSceneSwitcher />
    </main>
  );
};

export default App;
