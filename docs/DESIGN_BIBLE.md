# Chia's Solo Adventure — Design Bible (`DESIGN_BIBLE.md`) — Godot 4 Forward+ AAA Edition

> **Project:** Chia's Solo Adventure (Photorealistic 3D Family Action-Adventure)
> **Branch:** `godot4-aaa` (Web Three.js Storybook Edition preserved on `main`)
> **Engine Stack:** Godot 4.3+ Forward+ (Vulkan / D3D12) + GDScript
> **Art Direction:** Full Photorealistic AAA World & 7-Head Humans + "Detective Pikachu" Playful Contrast VFX
> **Outfit & Color Reference:** `docs/references/Solo Adventure.jpg` (`CFA v3 r2`)
> **Target Audience:** Chia, Long, Owen, Luka, and extended family (accessible, forgiving, joyful)

---

## 1. Visual Overhaul Pillar: Photorealistic AAA + Playful Contrast

1. **World & Lighting (Godot 4 Forward+):**
   - Physically based **ACES Filmic** tone mapping with physical `ProceduralSkyMaterial` sun disk, **SDFGI** global illumination, **Volumetric Fog**, **SSAO**, **SSIL**, **SSR** reflections, and **4K Soft Cascaded Shadows**.
   - **In-Game Graphics Presets (`Medium` / `High` / `Ultra`):** Ships on **Ultra** by default with a one-click top-bar selector for laptops.
   - Custom `.gdshader` effects:
     - `shaders/realistic_water.gdshader`: Multi-wave Gerstner lake ripples, Fresnel reflection, depth absorption, screen refraction, and shoreline foam for Beaver Lake.
     - `shaders/foliage_wind.gdshader`: Wind-swaying Minnesota maple & pine canopies with backlit subsurface translucency.
     - `shaders/volumetric_cloud.gdshader`: Tactile, fluffy cinema-grade volumetric storm clouds with silver-lining scattering & lightning core glow ("Detective Pikachu" playful contrast!).
     - `shaders/magic_shockwave.gdshader`: Shimmering golden-emerald refractive wave for Chia's Super Mom Wave.

2. **Realistic 7-Head Human Proportions & Exact Scale (`1.0 unit = 1.0 meter`):**
   - Keeps the exact real-world heights, outfits, and color identity from `Solo Adventure.jpg`, upgraded from stylized chibi proportions to **realistic anatomical 7-head adult proportions** with PBR fabric, denim, leather, hair sheen, and subtle skin subsurface scattering (`subsurf_scatter_enabled = true`):
     - **Chia (`1.60 m`):** Long dark wavy hair, forest-green knit crewneck sweater, medium-blue denim jeans, white leather sneakers, **gold + diamond wedding ring on LEFT ring finger**, brown canvas baby carrier holding Luka in Act I.
     - **Long (`1.85 m`):** Navy cotton baseball cap with tan suede brim, heather-grey half-zip fleece pullover, dark indigo jeans, dark grey athletic sneakers.
     - **Owen (`1.05 m`):** Charcoal fleece hoodie & pushed-back cap (`#2E3038`, eyes clear of brim), teal joggers, royal-blue/white sneakers. Rides a **balance bike** in Act I; switches to **cap-off variant** in the Birthday Party Finale.
     - **Luka (`0.70 m`):** Navy-and-white striped cotton onesie, soft navy/teal baby shoes.
     - **10 Siblings (`1.56 m – 1.85 m`):** 1-to-1 distinct party outfit hues from the 10 Relatives palette.
   - **Drop-In `.glb` Pipeline (`res://assets/models/`):** Every character and hero prop automatically loads a custom rigged `.glb` if present (with Godot `Humanoid` skeleton retargeting), and seamlessly renders high-detail realistic 7-head procedural PBR rigs out of the box. See `docs/ASSETS_GUIDE.md`.

---

## 2. Complete 6-Scene Story Arc

1. **`TITLE` (`TitleScene`):** Golden-hour photoreal Beaver Lake fishing dock diorama with reflective lake water, swaying pines, family on the pier, and the fluffy volumetric Cloud Monster overhead dangling Chia's keys.
2. **`LINEUP_TEST` (`LineupTestScene`):** Photoreal studio cyclorama with a `0.5 m` precision height grid (`0.0 m – 2.0 m`), orbit camera, Owen Cap On/Off toggle, 10 Siblings toggle, and live `Medium / High / Ultra` graphics switcher.
3. **`BEAVER_LAKE` (`BeaverLakeScene` — Act I):** Realistic Beaver Lake County Park (Maplewood / Saint Paul, MN) with wooden fishing pier, shore fishing blocks, reflective lake, paved trail, picnic pavilion, playground + swing set, wetlands, rustic Trail Gate, and parking lot.
   - Opening live swoop + crackling lightning key-snatch.
   - Forgiving 5-heart health, Luka bouncing in Chia's carrier, Owen leading on his balance bike, Long tossing iced-coffee/heart boosts when health < 4.
   - Storm Puffs + Trail Gate unlock + 3-Phase Cloud Monster Boss (Raindrop Rings -> Gust Push + Minions -> Dizzy Whirlwind -> cotton-candy poof + glowing Car Keys drop).
4. **`CAR_CUTSCENE` (`CarBoardingCutscene` — Interlude):** 13-second choreographed 5-beat cinematic at the golden-hour parking lot with metallic-paint family SUV, key-fob headlight flash & chirp, Long loading Owen's balance bike into the open trunk, buckling Owen & Luka, and pulling out onto the road (skippable with `Space` / `Esc`).
5. **`DRIVING_HOME` (`DrivingHomeScene` — Act II):** Twilight Saint Paul / Maplewood 3-lane arcade drive with wet specular asphalt, warm sodium street lamps, glowing neighborhood homes, twilight moon & stars, all 5 Minnesota obstacles (orange cones, puddles, fallen branches, waddling Canada geese, slow sedans), plus floating Gold Stars & Heart Bubbles for Backseat Giggles. Zero Game Over (comical horn honk + 1.5s slowdown).
6. **`BIRTHDAY_PARTY` (`BirthdayPartyScene` — Finale):** Dusk arrival into a dark living room -> warm interior lights snap on with confetti cannons -> all 10 siblings in Relatives hues pop up behind the sofa and kitchen island shouting **"SURPRISE!!"** -> Owen cap-off & Luka clapping beside wrapped gifts -> camera dollies onto glowing multi-tier cake -> **Hold SPACE (or Click & Hold) for 1.5s** to bend & blow out the candles with rising smoke curls, second confetti cannon, and **"Happy Birthday Mom!"** banner + `Replay Adventure` / `Jump to Any Scene`.
