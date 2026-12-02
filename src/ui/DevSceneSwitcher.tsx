import React, { useState } from 'react';
import { ChevronDown, ChevronUp, Layers, Volume2, VolumeX } from 'lucide-react';
import { GameScene, useGameStore } from '../store/gameStore';

const SCENE_OPTIONS: Array<{ id: GameScene; label: string; tag: string }> = [
  { id: 'TITLE', label: 'Title Screen', tag: 'Intro' },
  { id: 'LINEUP_TEST', label: 'Lineup Test (0.5m Grid)', tag: 'Dev' },
  { id: 'BEAVER_LAKE', label: 'Act I: Beaver Lake Park', tag: 'Act I' },
  { id: 'CAR_CUTSCENE', label: 'Interlude: Car Boarding', tag: 'Cutscene' },
  { id: 'DRIVING_HOME', label: 'Act II: The Drive Home', tag: 'Act II' },
  { id: 'BIRTHDAY_PARTY', label: 'Finale: Surprise Party', tag: 'Finale' },
];

export const DevSceneSwitcher: React.FC = () => {
  const [open, setOpen] = useState(false);
  const currentScene = useGameStore((s) => s.currentScene);
  const devMode = useGameStore((s) => s.devMode);
  const soundEnabled = useGameStore((s) => s.soundEnabled);
  const setScene = useGameStore((s) => s.setScene);
  const toggleSound = useGameStore((s) => s.toggleSound);

  if (!devMode) return null;

  return (
    <div className="dev-switcher" id="dev-scene-switcher">
      <div className="dev-switcher-bar">
        <button
          id="toggle-sound-btn"
          type="button"
          className="dev-toggle-btn"
          onClick={toggleSound}
          title={soundEnabled ? 'Mute Audio' : 'Enable Audio'}
          aria-label={soundEnabled ? 'Mute Audio' : 'Enable Audio'}
        >
          {soundEnabled ? <Volume2 size={16} /> : <VolumeX size={16} />}
        </button>

        <button
          id="scene-switcher-toggle"
          type="button"
          className="dev-toggle-btn"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
        >
          <Layers size={15} />
          <span>Scenes</span>
          {open ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
        </button>
      </div>

      {open && (
        <div className="dev-switcher-menu" role="menu">
          <div className="dev-switcher-label">Jump to Scene</div>
          {SCENE_OPTIONS.map((opt) => (
            <button
              key={opt.id}
              id={`scene-btn-${opt.id.toLowerCase()}`}
              type="button"
              role="menuitem"
              className={`dev-scene-btn ${currentScene === opt.id ? 'active' : ''}`}
              onClick={() => {
                setScene(opt.id);
                setOpen(false);
              }}
            >
              <span>{opt.label}</span>
              <span style={{ opacity: 0.72, fontSize: '0.72rem' }}>{opt.tag}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
