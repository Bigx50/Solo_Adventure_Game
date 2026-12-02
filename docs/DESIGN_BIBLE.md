# Chia's Solo Adventure — Design Bible (`DESIGN_BIBLE.md`)

> **Project:** Chia's Solo Adventure (3D Family Action-Adventure)
> **Art Reference:** `docs/references/Solo Adventure.jpg` (`CFA v3 r2 | Direction A: Refined`)
> **Engine Stack:** Vite + React + TypeScript + Three.js (`@react-three/fiber`, `@react-three/drei`) + Zustand
> **Target Audience:** Chia, Long, Owen, Luka, and extended family (accessible, forgiving, joyful)

---

## 1. Core Concept & Story Beats

1. **Act I — Beaver Lake Park (Maplewood / Saint Paul, MN):**
   - Starts at Beaver Lake Park near the wooden fishing dock.
   - A mischievous **Cloud Monster** swoops down, steals Chia's car keys, and retreats deeper into the park, stranding the family.
   - Chia (carrying Luka) fights her way around the park alongside Long and Owen (riding his balance bike), defeats the Cloud Monster boss, and recovers her keys.
2. **Interlude — Getting in the Car (Cinematic):**
   - Automated 3D cutscene of the family returning to the parking lot, loading Owen's balance bike, buckling Owen and Luka into their car seats, and pulling out onto the road.
3. **Act II — The Drive Home (Arcade Driving):**
   - 3D driving sequence from Beaver Lake back to the family's house.
   - Chia steers around Minnesota road obstacles (construction cones, puddles, fallen branches, crossing Canada geese, slow traffic) while a distance-to-home bar fills up.
4. **Finale — Surprise Birthday Party (Cinematic + Interactive):**
   - The family arrives home to a dark, quiet house.
   - When Chia opens the door, the lights snap on, confetti bursts, and **all of Chia's siblings** jump out for a surprise birthday party.
   - Interactive climax: Chia blows out the candle on her birthday cake. Banner displays: **"Happy Birthday Mom!"**

---

## 2. Art Direction & Visual Rules

All 3D assets, materials, and proportions must adhere strictly to `docs/references/Solo Adventure.jpg` (`CFA v3 r2`).

### 2.1 Scale & Proportions
- **World Unit:** `1.0 Three.js unit = 1.0 meter`
- **Reference Grid:** `0.5 m` vertical/horizontal grid for lineup verification.
- **Stylized Proportions:** Adults are **3.2–3.5 heads tall** with warm, rounded storybook shapes.

| Character | Role | Exact Height | Outfit & Key Visual Details | Gameplay / Scene Notes |
| :--- | :--- | :--- | :--- | :--- |
| **Chia** | Mom (Player) | `1.60 m` | Long dark wavy hair, forest-green long-sleeve top, medium-blue jeans, white sneakers. **Wedding ring on LEFT ring finger.** Brown backpack/carrier. | Carries **Luka** in Act I. Controls the car in Act II. Blows out cake candle in Finale. |
| **Long** | Dad (Companion) | `1.85 m` | Navy cap with tan brim, grey half-zip pullover, dark blue jeans, dark grey sneakers. | Follows Chia in Act I, tosses morale/coffee boosts, loads Owen's bike in Interlude. |
| **Owen** | Son (3 yrs) | `1.05 m` | Charcoal hoodie & pushed-back cap (`#2E3038`), **eyes clear of brim**, teal pants, blue/white sneakers. | Rides a **balance bike** in Act I. Switches to **cap-off variant** for the Birthday Party Finale. |
| **Luka** | Son (18 mos) | `0.70 m` | Navy-and-white striped onesie, dark teal/blue shoes. | Carried by Chia in Act I, buckled in car seat in Act II, clapping/cheering in Finale. |
| **Siblings** | Relatives (10) | `1.55 m – 1.85 m` | Casual party outfits, **one distinct hue per sibling** from the Relatives palette. | Appear in the Birthday Party Finale behind furniture, then gather around the cake. |

### 2.2 Shader & Rendering Rules
- **Toon / Cel Shading:** Soft 2-band or 3-band stylized lighting with warm sunlight and cool ambient shadows.
- **Outline Rule (STRICT):** **Ink silhouette only — NO ink lines on faces.**
  - Implement via inverted-hull back-face extrusion (`THREE.BackSide`) on body, hair, and clothing meshes, excluding facial feature planes/decals.
- **Color Palettes:**
  - **Skin:** 3 warm, harmonious skin tones matching the model sheet.
  - **Family Core:** Forest green (Chia), heather grey (Long), charcoal (`#2E3038`, Owen), teal & navy accents (Owen/Luka).
  - **Relatives (10 Hues):** Distinct bright party colors (navy, lavender, coral-red, sky blue, goldenrod, purple, rose-pink, slate-blue, mint-green, warm-orange) assigned 1-to-1 across Chia's siblings.

---

## 3. State Machine & Scene Architecture

Global state is managed in `src/store/gameStore.ts` using **Zustand**.

```ts
export type GameScene =
  | 'TITLE'
  | 'LINEUP_TEST'      // Dev verification scene (0.5m grid)
  | 'BEAVER_LAKE'      // Act I: Park exploration + Cloud Monster boss
  | 'CAR_CUTSCENE'     // Interlude: Getting into the car
  | 'DRIVING_HOME'     // Act II: Obstacle driving sequence
  | 'BIRTHDAY_PARTY';  // Finale: Surprise party & candle blow-out
```

### Core Store Fields
- `currentScene: GameScene`
- `chiaHealth: number` (max 5, forgiving regeneration/boosts from Long)
- `bossPhase: 1 | 2 | 3` and `bossHealth: number`
- `hasKeys: boolean`
- `driveProgress: number` (0 to 100)
- `candleLit: boolean`
- `devMode: boolean` (enables top-corner Scene Switcher for testing & family replay)

---

## 4. Detailed Scene Specifications

### 4.1 Act I: Beaver Lake Park (`BeaverLakeScene.tsx`)
- **Environment Landmarks:**
  - Wooden fishing dock extending over stylized Beaver Lake water.
  - Paved lakeside walking trail looping past a picnic shelter, playground, wetlands, and parking lot.
- **Controls (Accessible & Forgiving):**
  - Move: `WASD` or Arrow Keys
  - Jump / Dodge: `Space`
  - Attack (Super Mom Wave): `Left Click` or `J` / `Enter`
- **Enemies:**
  - **Storm Puffs:** Small floating dark-grey clouds that hop and puff wind. Defeated in 2 hits; poof into sparkles.
  - **Cloud Monster Boss (3 Phases):**
    - **Phase 1 (Raindrop Rings):** Telegraphed glowing puddle rings on the ground; jump over, then strike while the boss lowers.
    - **Phase 2 (Gust Push + Minions):** Pushes Chia gently backward along the clearing and summons 2 Storm Puffs.
    - **Phase 3 (Dizzy Whirlwind):** Spins rapidly, becomes dizzy for 4 seconds, allowing Chia to land the finishing combo. Drops the glowing Car Keys.
- **Companion AI:**
  - **Luka** is parented to Chia's carrier/arms with bounce physics and giggle particles on combos.
  - **Owen** patrols nearby along the paved path on his balance bike, ringing his bell and pointing toward the next zone.
  - **Long** follows at a safe distance and periodically drops a floating heart/coffee pickup if Chia's health dips below 4.

### 4.2 Interlude: Getting in the Car (`CarBoardingCutscene.tsx`)
- **Duration:** ~12–15 seconds (skippable with `Esc` or `Space`).
- **Beat Sheet:**
  1. Wide shot of Beaver Lake parking lot; family walks toward the family car.
  2. Chia clicks the key fob (*chirp-chirp!*, headlights flash).
  3. Long lifts Owen's balance bike into the open trunk.
  4. Chia and Long buckle Owen and Luka into the back seats; doors close.
  5. Camera sweeps behind the car; engine starts; car pulls out onto the road and fades into `DRIVING_HOME`.

### 4.3 Act II: The Drive Home (`DrivingHomeScene.tsx`)
- **Gameplay:** 3-lane arcade driving along a stylized Saint Paul / Maplewood neighborhood road (trees, houses, street lamps, twilight sky).
- **Controls:** `A`/`D` or `Left`/`Right` arrows to change lanes smoothly; optional `W`/`Up` for a gentle speed boost.
- **Obstacles:**
  - Orange Minnesota construction cones
  - Lingering storm puddles (splash effect + brief slowdown)
  - Fallen tree branches
  - Waddling line of Canada geese crossing the road
  - Slow neighborhood sedans
- **Fail-Safe Rule:** No "Game Over" screen. Colliding with an obstacle triggers a comical horn honk, brief wobble, and 1.5-second slowdown, ensuring Chia always reaches home.
- **Completion:** At `driveProgress === 100`, the car turns into the driveway and transitions to `BIRTHDAY_PARTY`.

### 4.4 Finale: Surprise Birthday Party (`BirthdayPartyScene.tsx`)
- **Opening Cutscene:**
  - Dusk exterior shot of the house; front door opens; Chia, Long, Owen (cap-off variant), and Luka step into a dimly lit living room.
  - After 2 seconds, lights snap on! Confetti cannons fire.
  - All 10 siblings (in their 10 Relatives palette hues) pop up from behind the sofa, table, and kitchen island shouting **"SURPRISE!"**
- **Interactive Climax:**
  - Camera dollies in on the dining table with a glowing birthday cake and flickering candle(s).
  - UI prompt: *"Hold SPACE (or Click & Hold) to Blow Out the Candle!"*
  - Holding for 1.5 seconds bends the flame, extinguishes it with a gentle smoke curl, triggers a cheering sound effect + second confetti burst, and displays the celebratory banner:
    - **"Happy Birthday Mom!"**
  - Post-finale buttons: `Replay Adventure` | `Scene Select`.

---

## 5. Folder Structure

```text
chia-adventure/
├── docs/
│   ├── DESIGN_BIBLE.md
│   └── references/
│       └── Solo Adventure.jpg
├── src/
│   ├── main.tsx
│   ├── App.tsx
│   ├── store/
│   │   └── gameStore.ts
│   ├── shaders/
│   │   └── toonOutline.ts
│   ├── entities/
│   │   ├── characters/
│   │   │   ├── Chia.tsx
│   │   │   ├── Long.tsx
│   │   │   ├── Owen.tsx
│   │   │   ├── Luka.tsx
│   │   │   └── Sibling.tsx
│   │   └── enemies/
│   │       ├── StormPuff.tsx
│   │       └── CloudMonsterBoss.tsx
│   ├── scenes/
│   │   ├── TitleScene.tsx
│   │   ├── LineupTestScene.tsx
│   │   ├── BeaverLakeScene.tsx
│   │   ├── CarBoardingCutscene.tsx
│   │   ├── DrivingHomeScene.tsx
│   │   └── BirthdayPartyScene.tsx
│   ├── audio/
│   │   └── soundManager.ts
│   └── ui/
│       ├── HUD.tsx
│       └── DevSceneSwitcher.tsx
└── package.json
```

---

## 6. Antigravity Verification Checklist

Every milestone must be verified in Antigravity's built-in browser with a screenshot or video Artifact before advancing:

- [x] **Milestone 0 (Scaffold):** App boots cleanly; `LineupTestScene` renders a 0.5 m grid and `DevSceneSwitcher` works.
- [x] **Milestone 1 (Characters & Shader):** Chia (`1.60 m`), Long (`1.85 m`), Owen (`1.05 m`, `#2E3038`, cap-off toggle), and Luka (`0.70 m`) match `Solo Adventure.jpg` proportions with silhouette-only outlines (no face ink).
- [x] **Milestone 2 (Act I — Beaver Lake):** Dock, trail, Storm Puffs, companion AI, 3-phase Cloud Monster boss, and key pickup all function end-to-end.
- [x] **Milestone 3 (Car Cutscene & Act II Drive):** Smooth transition from parking lot cutscene to 3-lane obstacle driving and driveway arrival.
- [x] **Milestone 4 (Finale & Audio):** Surprise reveal with 10 colorful siblings, Owen cap-off, interactive candle blow-out, "Happy Birthday Mom!" banner, and audio cues.
