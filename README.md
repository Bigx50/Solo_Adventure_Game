# Chia's Solo Adventure

A joyful, forgiving 3D family action-adventure built with **Vite + React + TypeScript + Three.js (`@react-three/fiber`, `@react-three/drei`) + Zustand**, following [docs/DESIGN_BIBLE.md](docs/DESIGN_BIBLE.md) and art reference `docs/references/Solo Adventure.jpg` (`CFA v3 r2 | Direction A: Refined`).

## Scenes & Story Arc

1. **Title Screen (`TITLE`)** — Beaver Lake fishing dock diorama with Chia, Luka, Long, Owen, and the mischievous Cloud Monster.
2. **Lineup Verification (`LINEUP_TEST`)** — Interactive `0.5 m` reference grid verifying exact heights (`Chia 1.60 m`, `Long 1.85 m`, `Owen 1.05 m`, `Luka 0.70 m`), silhouette-only ink outlines (no face ink), Owen's cap-off toggle, and the 10 Relatives palette hues.
3. **Act I — Beaver Lake Park (`BEAVER_LAKE`)** — Wooden dock, lakeside trail, picnic shelter, playground, wetlands, companion AI (Luka in carrier, Owen on balance bike, Long tossing coffee/heart boosts), Storm Puffs, 3-phase Cloud Monster Boss, and Car Keys recovery.
4. **Interlude — Getting in the Car (`CAR_CUTSCENE`)** — Choreographed 5-beat 3D cutscene (skippable with `Space` or `Esc`).
5. **Act II — The Drive Home (`DRIVING_HOME`)** — Forgiving 3-lane twilight neighborhood drive past cones, puddles, fallen branches, crossing Canada geese, and slow sedans.
6. **Finale — Surprise Birthday Party (`BIRTHDAY_PARTY`)** — Dark living room reveal, light snap-on, 10 siblings in distinct party hues, Owen cap-off, confetti bursts, and interactive candle blow-out leading to **"Happy Birthday Mom!"**.

## Local Development

```bash
npm install
npm run dev
```

## Controls

- **Beaver Lake Park:** `WASD` / Arrow Keys to move, `Space` to jump, `Left Click` / `J` / `Enter` for **Super Mom Wave**.
- **Drive Home:** `A`/`D` or `←`/`→` to change lanes, `W`/`↑` for a gentle boost.
- **Birthday Finale:** Hold `Space` (or Click & Hold the prompt) for 1.5 seconds to blow out the birthday candles.
- **Scene Switcher:** Use the top-right **Scenes** menu to jump directly to any scene or toggle audio.
