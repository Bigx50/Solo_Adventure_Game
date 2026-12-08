# Chia's Solo Adventure — Godot 4 Forward+ Photorealistic AAA Edition (`godot4-aaa`)

> **Branch:** `godot4-aaa` (The instant-play Three.js Storybook Web Edition remains preserved on `main`.)
> **Engine:** Godot 4.3+ Forward+ (Vulkan / D3D12) + GDScript

## Visual Direction

- **Full Photorealistic AAA World & 7-Head Humans:** Physically based ACES Filmic tone mapping, SDFGI global illumination, Volumetric Fog, SSR reflections, SSAO, SSIL, 4K soft cascaded shadows, Gerstner/Fresnel reflective Beaver Lake water (`shaders/realistic_water.gdshader`), wind-swaying Minnesota maples & pines (`shaders/foliage_wind.gdshader`), wet specular twilight asphalt, and realistic anatomical 7-head PBR rigs at exact heights (`Chia 1.60 m`, `Long 1.85 m`, `Owen 1.05 m`, `Luka 0.70 m`, and `10 Siblings`).
- **"Detective Pikachu" Playful Contrast VFX:** Tactile, fluffy volumetric storm clouds (`shaders/volumetric_cloud.gdshader`) with crackling lightning cores and shimmering golden-emerald refraction rings (`shaders/magic_shockwave.gdshader`) for Chia's Super Mom Wave.
- **In-Game Graphics Presets (`Medium` / `High` / `Ultra`):** Ships on **Ultra** by default with a top-right **GFX** toggle for smooth laptop play.
- **Zero-Friction `.glb` Drop-In Pipeline:** Plays immediately out of the box with procedural 7-head PBR rigs, and auto-loads any rigged photorealistic `.glb` models dropped into `assets/models/`. See [docs/ASSETS_GUIDE.md](docs/ASSETS_GUIDE.md).

## How to Run on Your PC

1. Install **Godot 4.3+** (Standard / Forward+ edition) from https://godotengine.org.
2. Clone/pull branch `godot4-aaa`:
   ```bash
   git checkout godot4-aaa
   ```
3. Open Godot 4 -> **Import** -> select `project.godot` -> press **F5** to play!

## Complete 6-Scene Arc

1. **Title Screen** — Golden-hour Beaver Lake fishing pier diorama.
2. **Lineup Test (`0.5 m` Grid)** — Studio PBR height verification stage with orbit camera, Owen Cap-Off toggle, and 10 Siblings toggle.
3. **Act I — Beaver Lake Park** — Opening lightning key-snatch swoop, Storm Puffs, unlockable Trail Gate, companion AI (Luka in carrier, Owen on balance bike, Long tossing coffee/heart boosts), and 3-phase volumetric Cloud Monster Boss.
4. **Interlude — Getting in the Car** — 5-beat golden-hour parking lot cinematic (skippable with `Space`/`Esc`).
5. **Act II — The Drive Home** — Twilight Maplewood 3-lane drive with wet asphalt reflections, 5 Minnesota road obstacles, Backseat Giggle stars/hearts, and zero Game Over.
6. **Finale — Surprise Birthday Party** — Dark room reveal, lights snap on, confetti cannons, all 10 colorful siblings, Owen cap-off, clapping Luka, interactive 1.5s candle blow-out, and **"Happy Birthday Mom!"** banner.
