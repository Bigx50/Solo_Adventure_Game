import React, { useState } from 'react';
import { Car, Cake, Heart, KeyRound, Play, RotateCcw, Sparkles, Star, Users } from 'lucide-react';
import { GameScene, useGameStore } from '../store/gameStore';

const JUMP_SCENES: Array<{ id: GameScene; label: string }> = [
  { id: 'TITLE', label: 'Title' },
  { id: 'LINEUP_TEST', label: '0.5m Lineup' },
  { id: 'BEAVER_LAKE', label: 'Act I: Beaver Lake' },
  { id: 'CAR_CUTSCENE', label: 'Car Cutscene' },
  { id: 'DRIVING_HOME', label: 'Act II: Drive Home' },
  { id: 'BIRTHDAY_PARTY', label: 'Birthday Finale' },
];

export const HUD: React.FC = () => {
  const [showFinaleScenePicker, setShowFinaleScenePicker] = useState(false);
  const currentScene = useGameStore((s) => s.currentScene);
  const chiaHealth = useGameStore((s) => s.chiaHealth);
  const bossActive = useGameStore((s) => s.bossActive);
  const bossPhase = useGameStore((s) => s.bossPhase);
  const bossHealth = useGameStore((s) => s.bossHealth);
  const bossMaxHealth = useGameStore((s) => s.bossMaxHealth);
  const hasKeys = useGameStore((s) => s.hasKeys);
  const act1Objective = useGameStore((s) => s.act1Objective);
  const toastMessage = useGameStore((s) => s.toastMessage);
  const driveProgress = useGameStore((s) => s.driveProgress);
  const driveGiggles = useGameStore((s) => s.driveGiggles);
  const cutsceneCaption = useGameStore((s) => s.cutsceneCaption);
  const partyPhase = useGameStore((s) => s.partyPhase);
  const candleLit = useGameStore((s) => s.candleLit);
  const blowProgress = useGameStore((s) => s.blowProgress);
  const owenCapOffPreview = useGameStore((s) => s.owenCapOffPreview);
  const showSiblingsPreview = useGameStore((s) => s.showSiblingsPreview);

  const startAdventure = useGameStore((s) => s.startAdventure);
  const replayAdventure = useGameStore((s) => s.replayAdventure);
  const setScene = useGameStore((s) => s.setScene);
  const toggleOwenCapOffPreview = useGameStore((s) => s.toggleOwenCapOffPreview);
  const toggleShowSiblingsPreview = useGameStore((s) => s.toggleShowSiblingsPreview);
  const setIsBlowing = useGameStore((s) => s.setIsBlowing);

  /* 1. TITLE SCREEN OVERLAY */
  if (currentScene === 'TITLE') {
    return (
      <div className="title-overlay">
        <header className="title-header">
          <span className="title-kicker">Beaver Lake Park • Maplewood, MN</span>
          <h1 className="title-main">Chia&apos;s Solo Adventure</h1>
          <p className="title-subtitle">
            A mischievous Cloud Monster swooped down and stole Chia&apos;s car keys! Team up with
            Long, Owen, and Luka to get them back and make it home in time for a big surprise.
          </p>
        </header>

        <div className="title-actions">
          <button
            id="start-adventure-btn"
            type="button"
            className="btn-storybook btn-primary"
            onClick={startAdventure}
          >
            <Play size={18} fill="currentColor" />
            Start Adventure
          </button>

          <button
            id="open-lineup-btn"
            type="button"
            className="btn-storybook btn-secondary"
            onClick={() => setScene('LINEUP_TEST')}
          >
            <Users size={18} />
            Family Lineup (0.5m Grid)
          </button>
        </div>
      </div>
    );
  }

  /* 2. LINEUP VERIFICATION SCENE UI */
  if (currentScene === 'LINEUP_TEST') {
    return (
      <>
        <div className="lineup-header-banner">
          <h2>CFA v3 r2 | Direction A: Refined — 3D Family Lineup</h2>
          <p>
            Grid = 0.5 m • Chia 1.60 m (left ring + off-body backpack) • Long 1.85 m • Owen 1.05 m
            (#2E3038) • Luka 0.70 m • Silhouette ink only
          </p>
        </div>

        <div className="lineup-toolbar">
          <button
            id="toggle-owen-cap-btn"
            type="button"
            className="btn-storybook btn-secondary btn-compact"
            onClick={toggleOwenCapOffPreview}
          >
            Owen Cap: {owenCapOffPreview ? 'Off (Party Variant)' : 'On (Pushed Back)'}
          </button>

          <button
            id="toggle-siblings-btn"
            type="button"
            className="btn-storybook btn-secondary btn-compact"
            onClick={toggleShowSiblingsPreview}
          >
            {showSiblingsPreview ? 'Hide 10 Siblings' : 'Show 10 Siblings'}
          </button>

          <button
            id="lineup-play-btn"
            type="button"
            className="btn-storybook btn-primary btn-compact"
            onClick={startAdventure}
          >
            <Play size={14} fill="currentColor" />
            Play Act I
          </button>
        </div>
      </>
    );
  }

  /* 3. ACT I: BEAVER LAKE PARK HUD */
  if (currentScene === 'BEAVER_LAKE') {
    return (
      <div className="hud-layer">
        <div className="hud-top">
          <div className="hud-card">
            <div className="hud-label">Chia &amp; Luka</div>
            <div className="hearts-row" aria-label={`Health ${chiaHealth} of 5`}>
              {[1, 2, 3, 4, 5].map((i) => (
                <Heart
                  key={i}
                  size={22}
                  color="#2A1E19"
                  fill={i <= chiaHealth ? '#E04C4C' : 'rgba(42,30,25,0.12)'}
                  strokeWidth={2.2}
                />
              ))}
              {hasKeys && (
                <span
                  style={{
                    marginLeft: 8,
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 4,
                    background: '#FFE47A',
                    border: '2px solid #2A1E19',
                    borderRadius: 999,
                    padding: '2px 10px',
                    fontWeight: 800,
                    fontSize: '0.8rem',
                  }}
                >
                  <KeyRound size={14} /> Keys Recovered!
                </span>
              )}
            </div>
          </div>

          <div className="hud-card" style={{ maxWidth: 420 }}>
            <div className="hud-label">Beaver Lake Park</div>
            <div className="hud-objective">{act1Objective}</div>
          </div>

          {bossActive && (
            <div className="hud-card boss-bar-wrap">
              <div className="hud-label">
                Cloud Monster Boss — Phase {bossPhase} of 3
              </div>
              <div className="progress-track">
                <div
                  className="progress-fill-boss"
                  style={{ width: `${(bossHealth / bossMaxHealth) * 100}%` }}
                />
              </div>
            </div>
          )}
        </div>

        {toastMessage && <div className="hud-toast">{toastMessage}</div>}

        <div className="hud-bottom">
          <div className="controls-pill">
            <span>
              <span className="keycap">WASD</span> / <span className="keycap">Arrows</span> Move
            </span>
            <span>
              <span className="keycap">Space</span> Jump
            </span>
            <span>
              <span className="keycap">Click</span> / <span className="keycap">J</span> Super Mom Wave
            </span>
          </div>
        </div>
      </div>
    );
  }

  /* 4. INTERLUDE: CAR BOARDING CUTSCENE */
  if (currentScene === 'CAR_CUTSCENE') {
    return (
      <div className="hud-layer">
        <div className="hud-top">
          <div className="hud-card">
            <div className="hud-label">Interlude</div>
            <div className="hud-objective">Getting in the Car</div>
          </div>
        </div>

        <div className="hud-bottom" style={{ justifyContent: 'center', flexDirection: 'column', alignItems: 'center' }}>
          {cutsceneCaption && <div className="cutscene-caption">{cutsceneCaption}</div>}
          <button
            id="skip-cutscene-btn"
            type="button"
            className="btn-storybook btn-secondary btn-compact"
            style={{ pointerEvents: 'auto' }}
            onClick={() => setScene('DRIVING_HOME')}
          >
            Skip to Drive Home (Space / Esc)
          </button>
        </div>
      </div>
    );
  }

  /* 5. ACT II: THE DRIVE HOME */
  if (currentScene === 'DRIVING_HOME') {
    return (
      <div className="hud-layer">
        <div className="hud-top">
          <div className="hud-card" style={{ minWidth: 300 }}>
            <div className="hud-label" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <Car size={14} /> Act II — Drive Home to Maplewood ({Math.round(driveProgress)}%)
            </div>
            <div className="progress-track">
              <div
                className="progress-fill-drive"
                style={{ width: `${driveProgress}%` }}
              />
            </div>
          </div>

          <div className="hud-card">
            <div className="hud-label" style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
              <Star size={14} fill="#E5A928" color="#2A1E19" /> Backseat Giggles
            </div>
            <div className="hud-objective">{driveGiggles} Stars</div>
          </div>
        </div>

        {toastMessage && <div className="hud-toast">{toastMessage}</div>}

        <div className="hud-bottom">
          <div className="controls-pill">
            <span>
              <span className="keycap">A</span> / <span className="keycap">D</span> or{' '}
              <span className="keycap">←</span> / <span className="keycap">→</span> Change Lanes
            </span>
            <span>
              <span className="keycap">W</span> / <span className="keycap">↑</span> Gentle Boost
            </span>
          </div>
        </div>
      </div>
    );
  }

  /* 6. FINALE: SURPRISE BIRTHDAY PARTY */
  return (
    <div className="hud-layer">
      <div className="hud-top">
        <div className="hud-card">
          <div className="hud-label" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <Cake size={14} /> Finale — Home Sweet Home
          </div>
          <div className="hud-objective">
            {partyPhase === 'APPROACH' && 'Pulling up to a quiet, dark house...'}
            {partyPhase === 'DARK_ROOM' && 'Stepping inside the living room...'}
            {partyPhase === 'SURPRISE' && 'All 10 siblings jump out!'}
            {partyPhase === 'CAKE' && 'Make a wish and blow out the birthday candles!'}
            {partyPhase === 'CELEBRATE' && 'Happy Birthday, Chia!'}
          </div>
        </div>
      </div>

      {partyPhase === 'SURPRISE' && <div className="surprise-pop">SURPRISE!!</div>}

      {partyPhase === 'CAKE' && candleLit && (
        <div
          id="blow-candle-prompt"
          className="candle-prompt-card"
          onPointerDown={() => setIsBlowing(true)}
          onPointerUp={() => setIsBlowing(false)}
          onPointerLeave={() => setIsBlowing(false)}
        >
          <div className="candle-prompt-title">
            <Sparkles size={18} style={{ verticalAlign: 'middle', marginRight: 6 }} />
            Hold SPACE (or Click &amp; Hold) to Blow Out the Candle!
          </div>
          <div className="progress-track">
            <div
              className="progress-fill-blow"
              style={{ width: `${Math.round(blowProgress * 100)}%` }}
            />
          </div>
        </div>
      )}

      {partyPhase === 'CELEBRATE' && (
        <div id="birthday-banner" className="birthday-banner-card">
          <h1 className="birthday-banner-title">Happy Birthday Mom!</h1>
          <p className="birthday-banner-sub">
            Love from Long, Owen, Luka, and all 10 siblings!
          </p>
          <div className="birthday-banner-actions">
            <button
              id="replay-adventure-btn"
              type="button"
              className="btn-storybook btn-primary"
              onClick={replayAdventure}
            >
              <RotateCcw size={17} />
              Replay Adventure
            </button>
            <button
              id="scene-select-btn"
              type="button"
              className="btn-storybook btn-gold"
              onClick={() => setShowFinaleScenePicker((v) => !v)}
            >
              <Users size={17} />
              Jump to Any Scene
            </button>
          </div>
          {showFinaleScenePicker && (
            <div
              style={{
                marginTop: 14,
                display: 'flex',
                flexWrap: 'wrap',
                justifyContent: 'center',
                gap: 8,
              }}
            >
              {JUMP_SCENES.map((sc) => (
                <button
                  key={sc.id}
                  type="button"
                  className="btn-storybook btn-secondary btn-compact"
                  onClick={() => {
                    setShowFinaleScenePicker(false);
                    setScene(sc.id);
                  }}
                >
                  {sc.label}
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      <div />
    </div>
  );
};
