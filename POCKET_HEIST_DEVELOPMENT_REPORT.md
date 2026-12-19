# POCKET HEIST — Stage 4 Development Report

**Generated:** 2026-12-19 (updated after completing Stage 4 — Creature Collection & Sanctuary)  
**Mode:** Active development — Stage 4 Creature Collection & Sanctuary completed & compiled; awaiting manual review before next stage  
**Authoritative Source:** `app/src/main/assets/pocket_heist/`  
**Repository VCS Status:** No `.git/` directory exists in this workspace; Git commit history is unavailable. Historical attribution below distinguishes only what is directly verifiable from files on disk (`pocket-heist-stage1.html`, `pocket-heist-stage2.html`, `pocket-heist-stage3.html`, `pocket-heist-stage4.html`, and current source).

---

## Status Legend

Throughout this report, features are classified using four explicit labels:

- **Implemented** — Code exists on disk in the referenced module(s).
- **Integrated** — Connected to the active game boot/loop/render/UI pipeline (`index.html` → `main.js`).
- **Tested (Automated / Compile)** — Executed and passed in headless Node.js/`vm` checks or `compile_applet` APK build in this environment.
- **Unverified (Device / Visual)** — Not visually tested on a real Android device, streaming emulator, or desktop browser in this environment (no emulator/ADB access).

---

## 1. Repository Inventory

### 1.1 Root Files & Build Outputs
| Path | Size / Lines | Role |
|---|---:|---|
| `metadata.json` | 464 B / 6 L | AI Studio platform identity (`name: "Pocket Heist"`, keeps `MAJOR_CAPABILITY_SERVER_SIDE_GEMINI_API`). Updated `description` to Stage 4. |
| `settings.gradle.kts` | 552 B / 28 L | Sets `rootProject.name = "Pocket Heist"`, includes `:app`. |
| `build.gradle.kts` | 361 B / 9 L | Root Gradle plugin declarations (`android-application`, `kotlin-compose`, `ksp`, `secrets`, `google-services`). |
| `gradle/libs.versions.toml` | 6,979 B / 105 L | Version catalog (`agp = 9.1.1`, `kotlin = 2.4.21`, `composeBom = 2026.06.01`, plus unused template libs). |
| `.env.example` | — | Commented placeholder (`# GEMINI_API_KEY=MY_GEMINI_API_KEY`). No secrets active. |
| `pocket-heist-stage1.html` | 137,811 B / 4,376 L | Standalone archived **Stage 1** single-file HTML snapshot (preserved untouched). |
| `pocket-heist-stage2.html` | 180,243 B / 5,657 L | Standalone archived **Stage 2 + `save.js`** single-file HTML snapshot (preserved untouched). |
| `pocket-heist-stage3.html` | 208,748 B / 6,488 L | Standalone archived **Stage 3** single-file HTML snapshot (preserved untouched). |
| `pocket-heist-stage4.html` | 245,983 B / 7,622 L | Standalone **Stage 4** single-file HTML bundle (generated from latest source; **byte-for-byte match** with CSS & all 11 JS modules). |
| `.build-outputs/app-debug.apk` | Compiled | Debug APK built cleanly by `compile_applet` with Stage 4 assets. |
| `debug.keystore` / `debug.keystore.base64` | — | Standard debug signing assets (untouched). |
| `public/assets/aistudio/JhRdQ1xDrvGzjSkNlqzj7xMRnkWfvIMZ9MQEoPdZLPsFRaAZF9N2N6e0jc_-eU0W8eAizNtI0JI21tG_jlXPFeWZlvglBG-yz_nbJWgvBl5Oe5mUumwKWW11jRRGPVCBrO0dx6N8HgCPKkJFaqhc95ogcx7QZ6P33m-kqF8Th48_f56a4526.jpeg` | 262,040 B | Visual reference attachment. **Not referenced** by `index.html`, JS, CSS, or Android code. |

### 1.2 Android Application Files
| Path | Role |
|---|---|
| `app/build.gradle.kts` | `namespace = "com.example"`, `applicationId = "com.aistudio.pocketheist.qvkrzm"`, `minSdk = 24`, `compileSdk = 37`, `targetSdk = 37`, `versionCode = 1`, `versionName = "1.0"`. Enables Compose & `buildConfig`. Signing configs `release` and `debugConfig` preserved. Declares unused template deps (`firebase-ai`, `firebase-appcheck-*`, `room`, `retrofit`, `moshi`, `okhttp`, `material-icons-*`); `firebase-firestore`, `firebase-auth`, `credentials`, `googleid`, and `datastore-preferences` are commented out. No `google-services.json` present (`MissingGoogleServicesStrategy.WARN`). |
| `app/src/main/AndroidManifest.xml` | Launches `.MainActivity` with `hardwareAccelerated="true"`, `configChanges="orientation|screenSize|screenLayout|smallestScreenSize|keyboardHidden"`, `@mipmap/ic_launcher` / `ic_launcher_round`, `@string/app_name`, and `@style/Theme.MyApplication`. No extra permissions requested (no `INTERNET`, camera, storage, etc.). |
| `app/src/main/java/com/example/MainActivity.kt` | Edge-to-edge Compose host wrapping a full-screen `WebView` (`testTag("pocket_heist_webview")`) loading `file:///android_asset/pocket_heist/index.html`. |
| `app/src/main/java/com/example/ui/theme/{Color,Theme,Type}.kt` | Standard template Material 3 theme wrappers (`MyApplicationTheme`). |
| `app/src/main/res/values/strings.xml` | `app_name = "Pocket Heist"`. |
| `app/src/main/res/values/themes.xml` | `Theme.MyApplication` (`DeviceDefault.NoActionBar`), `#1B5E6B` window background, transparent status/navigation bars. |
| `app/src/main/res/drawable/ic_pocket_heist_fg_1797667022792.jpg` | 577,157 B adaptive icon foreground art, framed at `66dp × 66dp` centered in `ic_launcher_foreground.xml`. |
| `app/src/main/res/drawable/ic_launcher_background.xml` | Solid `#245946` adaptive background vector. |
| `app/src/main/res/mipmap-anydpi-v26/ic_launcher*.xml` | Adaptive icon definitions + raster PNGs across `mdpi`, `hdpi`, `xhdpi`, `xxhdpi`, `xxxhdpi` (regular and round). |
| `app/src/test/java/com/example/ExampleUnitTest.kt` | Template `2 + 2 == 4` unit test (not executed in this session). |
| `app/src/test/java/com/example/ExampleRobolectricTest.kt` | Template test checking `app_name` is non-blank (not executed in this session). |
| `app/src/androidTest/java/com/example/ExampleInstrumentedTest.kt` | Template `packageName == BuildConfig.APPLICATION_ID` test (forbidden to run without emulator). |

### 1.3 Web Game Source (`app/src/main/assets/pocket_heist/`)
| File | Bytes / Lines | Status |
|---|---:|---|
| `index.html` | 8,973 B / 180 L | Authoritative entry page; Stage 4 title/copy; adds `48×48` `#sanctuary-btn` with `#sanctuary-badge`; loads `css/style.css` and 11 JS scripts in dependency order. |
| `css/style.css` | 30,504 B / 1,494 L | Responsive HUD, touch controls, modals, toast, Stage 2 creature panel & rarity styles, Stage 3 incubator/celebration styles, plus Stage 4 Sanctuary Journal grid/tabs/silhouettes, bond progress bar, companion chips, and milestone rows. |
| `js/config.js` | 2,083 B / 89 L | Global constants (`PHConfig`): world size, player physics, camera tuning, palette, initial HUD defaults. |
| `js/save.js` | 11,498 B / 369 L | Client-side Save Layer (`PHSave`, `'ph_save_v1'`, schema `v1`): backward-compatible Stage 4 `sanctuary` block (`activeCompanionId`, `petCounts`, `lastPetAt`, `claimedMilestones`), sanitization, plus companion/bonding/milestone helpers. |
| `js/world.js` | 21,039 B / 602 L | Island geometry, pond, waterfall, paths, plaza, dock, buildings, interactables, fences, trees, props, flowers, grass tufts, collision solver, and Stage 3 egg metadata. |
| `js/creatures.js` | 11,383 B / 343 L | **Stage 2 + Stage 4** (`PHCreatures`): 3 creature definitions, idle/walk state machine, greeting, ambient motes, plus Stage 4 active companion follow AI, `>260px` warp regroup, return-home snap, lighter separation, golden aura motes, and `spawnLoveBurst(id)`. |
| `js/player.js` | 4,305 B / 141 L | Player movement simulation, accel/decel, dust queue, creature separation, world collision sliding, proximity lookup (`PHPlayer`). |
| `js/audio.js` | 3,166 B / 103 L | Procedural Web Audio API SFX (`PHAudio`) with `localStorage` mute persistence (`ph_muted`), Stage 3 hatch SFX, plus Stage 4 `playBondChime` and `playCompanionToggle`. |
| `js/sprites.js` | 59,322 B / 1,924 L | Procedural Canvas sprite library (`PHSprites`) with unused external image override registry (`registerSprite`), Stage 2 creature renderers, Stage 3 state-aware `drawEgg`/`drawIncubator`, and Stage 4 owned/companion ground aura & diamond crests in `drawCreature`. |
| `js/renderer.js` | 31,646 B / 917 L | Offscreen terrain bake, animated sea/pond/waterfall/foliage, pooled Y-sorted draw list, particles (including creature/love motes), camera smoothing/clamping, egg-state forwarding, gold `"Hatch Egg!"` prompt pill, and Stage 4 `getCreatureMeta` forwarding (`PHRenderer`). |
| `js/input.js` | 5,634 B / 186 L | Unified keyboard (`WASD`, Arrows, `E`, `Space`, `Enter`, `Esc`) and mobile pointer-captured virtual joystick + interact button (`PHInput`). |
| `js/ui.js` | 48,684 B / 978 L | DOM HUD seeding & live `syncHudProfile`, `syncSanctuaryBadge`, sound/touch toggles, toast, landmark/creature modals, Stage 3 live incubator & celebration, and Stage 4 Sanctuary Journal (`All`/`Hatched`/`Wild` tabs, silhouettes, bonding/petting cooldown & tiers, companion toggle, 3 claimable milestones) (`PHUI`). |
| `js/main.js` | 7,933 B / 272 L | Bootstrap, wiring of all modules (`PHSave`, `getEggStates`, `getCreatureById`, `getCreatureMeta`, `onPetCreature`, `onCompanionChange`, `onEggStateChange`), ready-egg polling (`0.5s`), canvas tap-to-inspect, responsive resize/orientation sync, `requestAnimationFrame` loop, `visibilitychange` guard, `window.PocketHeistApp` bridge. |

---

## 2. Stage 1 Implementation Audit (Foundation)

| Area | Details & Files | Status |
|---|---|---|
| **World & Island** | `Sunmeadow Isle` (`1680 × 1120` world units), organic scalloped contour (`ISLAND` with `rx: 690, ry: 405, cliffDepth: 68`, 72 sampled perimeter points), cliff walls with striations and hanging moss (`world.js`, `renderer.js`). Deterministic PRNG (`mulberry32`). | Implemented, Integrated, Tested (headless + compile), Unverified visually |
| **Player Character & Movement** | `Scout` spawning at `(840, 590)`, radius `18`, max speed `235 px/s`, accel `1750`, decel `1600`. Normalized 8-directional movement, animated scarf/walk phase, footstep dust queue capped at `32` particles (`player.js`, `sprites.js`, `renderer.js`). | Implemented, Integrated, Tested (headless + compile), Unverified visually |
| **Camera** | Smooth exponential lerp follow (`LERP: 7.2`) with directional look-ahead (`34`), clamped to world bounds so viewport never exposes void beyond edges. Zoom range `0.78–1.32`. Auto-zoom on resize (`0.86` / `0.96` / `1.05`) unless `userAdjustedZoom` is set by manual zoom buttons (`renderer.js`). | Implemented, Integrated, Tested (`targetZoom` preserved `0.96 -> 1.21 -> 1.21`), Unverified visually |
| **Collision Detection** | Static obstacles aggregated into `COLLIDERS`: building AABBs (`rect`), trees/props/interactables (`circle`), fences (`segment`, radius `8`), pond barrier (`isInsidePond`), and island cliff clamp (`isInsideIsland` / `clampToIsland`). Includes zero-distance overlap fallback normals on circles, rects, and fence segments, plus smooth wooden dock clamping via `wasOnDock` (`world.js`). | Implemented, Integrated, Tested (`dock` clamp `1084.0, 720.0`, zero-dist fence push `22.0`), Unverified visually |
| **Environment & Buildings** | Baked static terrain (`terrainCanvas` offscreen) with painterly grass patches, blades, central flagstone plaza with golden compass medallion, 5 curved stepping-stone paths (`PATH_SEGMENTS`). Animated turquoise sea/foam, spring pond with drifting lotus lily pads, wooden lookout dock (`DOCK`), cascading waterfall with animated streaks and mist clouds, 16 canopy trees, 8 fence runs, 30+ props (lantern posts, barrels, crates, flower pots, crystals, rocks, bushes, reeds), 62 seeded flower candidate loops & 70 grass tuft candidate loops (filtered away from plaza/pond/buildings), chimney smoke (capped `24`), floating pollen & azure crystal motes (`34`). Two buildings: **Timberveil Cottage** (`house_door`) and **Egg Incubation Station** (`egg_incubator`). Four standalone interactables: `signpost`, `supply_nook`, `crystal_shrine`, `waterfall_lookout`. | Implemented, Integrated, Tested (150 headless frames, `depth=0`, `badNums=0`), Unverified visually |
| **Mobile Virtual Joystick** | Pointer-captured left virtual joystick (`joystick-zone` / `joystick-knob`, `maxRadius: 42`, deadzone `< 6 px`), `touch-action: none`, `overscroll-behavior: none`, right circular interact button (`86 × 86 px`) with `disabled` guard on `pointerdown` and keyboard-only `click` (`e.detail === 0`). Auto-shows on touch devices or `innerWidth <= 860`; toggleable in menu (`input.js`, `css/style.css`, `ui.js`). | Implemented, Integrated, Tested (disabled guard & menu reset), Unverified visually |
| **Desktop Controls** | `WASD` + Arrow keys (`e.preventDefault()`), `E` (and `Space`/`Enter` when not focused on `BUTTON`/`INPUT`/`TEXTAREA`/`SELECT`), `Esc` to close modals, direct canvas tap on nearby target body or floating prompt pill (`input.js`, `main.js`). | Implemented, Integrated, Tested (headless), Unverified visually |
| **HUD & Menus** | Top bar: `Scout`, `LV 1`, XP bar (`32%` static), `250` coins (read-only from `PHConfig.HUD_INITIAL`), brand chip (`>= 720px`), sound toggle, recenter button, menu button (`48 × 48` icon buttons). Onboarding `.move-hint` pill (wraps cleanly on `<= 600px`, fades on first move). Menu modal has Sound toggle, Touch Pad toggle, Zoom Out (`-0.14`), Zoom In (`+0.14`), and Return to Central Plaza. Opening menu calls `input.clearKeys()` (`ui.js`, `main.js`, `css/style.css`). | Implemented, Integrated, Tested (headless), Unverified visually |
| **Audio** | Zero-asset Web Audio API synthesizer (`PHAudio`): `playClick`, `playInteract`, `playClose`, `playEggChime`. Mute state persisted to `localStorage` under `'ph_muted'`. Resumes suspended `AudioContext` on user gesture (`audio.js`). | Implemented, Integrated, Unverified audibly (headless stubbed / silent) |
| **Egg Inspection Visuals** | In-world: 3 animated eggs drawn inside `drawIncubator` (`sprites.js`). In modal: 3 inline SVG egg cards (`emerald` — **Mossleaf Egg**, `amber` — **Cinderfox Egg**, `violet` — **Stormlynx Egg**) rendered when inspecting `egg_incubator` (`world.js`, `ui.js`). Decorative only — no hatching timers or progression. | Implemented, Integrated, Tested (SVG & modal code path), Unverified visually |
| **Android WebView Integration** | Fullscreen edge-to-edge `MainActivity` loads `file:///android_asset/pocket_heist/index.html`, pushes safe-area CSS vars (`--safe-top/bottom/left/right`) on page finish and inset changes, intercepts external URLs (`shouldOverrideUrlLoading` restricts to `file:///android_asset/pocket_heist/`), forwards Android Back to `window.PocketHeistApp.handleBack()`, calls `wv.onResume()` / `wv.onPause()` via `LifecycleEventObserver`, disables zoom/scrollbars/overscroll, enables `domStorageEnabled` and `javaScriptEnabled`, keeps `allowFileAccessFromFileURLs = false` and `allowUniversalAccessFromFileURLs = false`, destroys WebView on dispose (`MainActivity.kt`). | Implemented, Integrated, Compiled (`.build-outputs/app-debug.apk`), Unverified on device |

---

## 3. Stage 2 Implementation Audit (Creature System)

### 3.1 Integration Verification Matrix
All Stage 2 code in `creatures.js` **is actively connected** to the game — it is **not** orphaned or stubbed:

| Integration Point | Verified Wiring (File & Line) | Status |
|---|---|---|
| Script loaded in HTML | `index.html:162` loads `<script src="js/creatures.js"></script>` after `js/world.js` and before `js/player.js`. | Integrated |
| Instantiated at boot | `main.js:14` calls `const creatures = global.PHCreatures.createCreatures(world);`. | Integrated |
| Passed to Player | `main.js:15` passes `creatures` to `PHPlayer.createPlayer(config, world, creatures)`. | Integrated |
| Passed to Renderer | `main.js:16` passes `creatures` to `PHRenderer.createRenderer(canvas, config, world, sprites, creatures)`. | Integrated |
| Updated every frame | `main.js:106` calls `creatures.update(dt, player, frozen);` before `player.update(...)`. | Integrated |
| Player collision separation | `player.js:98-102` calls `creatures.resolvePlayerSeparation(targetX, targetY, this.radius)` before `world.resolveCollisions(...)`. | Integrated |
| Proximity interaction lookup | `player.js:123-134` iterates `creatures.getAll()` inside `updateProximity()` using `c.interactRadius`. | Integrated |
| Canvas tap hit-test | `main.js:71-72` checks `target.isCreature` (`bodyOffset = 22`, tap radius `56`, plus floating prompt rect). | Integrated |
| Y-sorted rendering | `renderer.js:874-884` pools `creatureDrawEntries` into `drawList`; `renderer.js:803-805` updates `entry.y = ref.y + 2` each frame and calls `sprites.drawCreature(...)`. | Integrated |
| Ambient mote rendering | `renderer.js:661-687` drains each creature's `moteQueue` into `creatureMotes` (capped at `24`), renders fading circles, and resets `ctx.globalAlpha = 1`. | Integrated |
| Elevated prompt position | `renderer.js:691-692` honors `target.promptOffsetY` inside `getPromptY(target)`. | Integrated |
| Creature info modal & SFX | `ui.js:120-150` branches on `target.isCreature`, applies rarity classes/hero card/SVG portrait, plays `playEggChime()` for Rare/Epic and `playInteract()` for Common. `ui.js:152-153` resets `modalBadge.className` and `modalIcon.className` for landmarks. | Integrated |

### 3.2 Creature Definitions (`js/creatures.js`)

| Property | Fernpip | Bramblefox | Tempestlynx |
|---|---|---|---|
| **ID** | `fernpip` | `bramblefox` | `tempestlynx` |
| **Species** | Meadow Sproutling | Hearth Vulpine | Storm Feline |
| **Rarity / Key** | `Common` / `common` | `Rare` / `rare` | `Epic` / `epic` |
| **Home `(homeX, homeY)`** | `(775, 765)` | `(492, 584)` | `(966, 588)` |
| **Habitat** | Sunmeadow Wildflowers (Southern Flower Meadow) | Timberveil Lawn (Cottage Sunlit Lawn) | Pond & Hatchery Ridge (Eastern Crystal Ridge) |
| **Personality / Temperament** | Cheerful & Curious / Gentle & Playful | Alert & Spirited / Lively & Loyal | Calm & Watchful / Poised & Protective |
| **Wander Radius / Speed** | `38` px / `38` px/s | `40` px / `52` px/s | `32` px / `44` px/s |
| **Body Radius / Interact Radius** | `17` / `80` px | `20` / `84` px | `24` / `90` px |
| **Prompt Label / Offset Y** | `Meet Fernpip` / `58` px | `Greet Bramblefox` / `66` px | `Observe Tempestlynx` / `82` px |
| **Aura Mote Color / Interval** | `rgba(164, 240, 128, 0.75)` / `1.05s` | `rgba(255, 190, 96, 0.8)` / `0.72s` | `rgba(116, 224, 255, 0.85)` / `0.62s` |
| **Portrait SVG Gradient ID** | `cp_fp` (unique) | `cp_bf` (unique) | `cp_tl` (unique) |
| **Interaction Chime** | `playInteract()` | `playEggChime()` | `playEggChime()` |

### 3.3 Behavior, Rendering & Visuals
- **Idle / Walk State Machine (`creatures.js:166-211`):** Creatures alternate between `idle` (`2.2–4.8s`) and `walk` (`2.4–4.2s` max or until within `4 px` of target). Targets are sampled inside `wanderRadius * [0.35, 1.0]` and clamped via `world.resolveCollisions(rawX, rawY, c.radius, c.x, c.y)`.
- **Creature-Creature Spacing (`creatures.js:189-197`):** Movement cancels back to `idle` (`1.6–3.1s`) if stepping within `c.radius + o.radius + 8` of another creature.
- **Proximity Greeting (`creatures.js:150-164`):** When Scout comes within `c.interactRadius + 24`, the creature pauses (`moving = false`), sets `greeted = true`, and smoothly lerps `facingX`/`facingY` toward the player.
- **Soft Player Separation (`creatures.js:216-236`):** Pushes player out when distance `< playerRadius + c.radius * 0.85` (zero-distance fallback pushes `+minDist` along `y`).
- **Procedural Rendering (`sprites.js:1205-1790`):**
  - `drawFernpip` (L1205–1363): Petal-collared sproutling; uses `animPhase`, `moving`, `facing`, `greeted`, `highlighted`; no `roundRect` calls.
  - `drawBramblefox` (L1363–1556): Hearth vulpine with guarded `ctx.roundRect ? ... : ctx.rect(...)` legs (4 calls); uses `animPhase`, `moving`, `facing`, `greeted`, `highlighted`.
  - `drawTempestlynx` (L1556–1780): Storm feline with guarded `ctx.roundRect ? ... : ctx.rect(...)` legs (4 calls); uses `animPhase`, `moving`, `facing`, `greeted`, `highlighted`.
  - `drawCreature` (L1780–1790): Routes through `drawOrFallback` using registry key `` `creature_${c.id}` `` (`88 × 88` slot).
- **Info Panel Styling (`css/style.css:659-760`, `ui.js:20-28, 120-150`):** Rarity-themed header badge (`.rarity-common/rare/epic`), tinted icon box (`.portrait-*`), `.creature-hero` showcase card with `78 × 78` inline SVG portrait, rarity pill, personality, habitat, description, and detail rows.

### 3.4 Stage 2 Automated Verification Results (Previously Executed in This Workspace)
- `vm.Script` syntax check passed on all 10 JS files (both source and `pocket-heist-stage2.html` inline blocks).
- Static Canvas `save`/`restore` counts balanced (`sprites.js`: 22/22, `renderer.js`: 12/12).
- Headless 150-frame simulation with `ctx.roundRect === undefined` passed (`depth=0`, `maxDepth=5`, `badNums=0`, `globalAlpha=1`, `rafCount=1`).
- 600-tick creature wander simulation stayed within `wanderRadius` and valid collision bounds.
- Player approach triggered `nearestInteractable` and paused creature greeting for all 3 creatures; separation distance matched `playerRadius + c.radius * 0.85`.
- Modal verification confirmed rarity badges, unique SVG gradient IDs (`cp_fp`, `cp_bf`, `cp_tl`), hero card HTML, and landmark reset (`modal-badge`, `modal-icon-box`).
- `compile_applet` succeeded, generating `.build-outputs/app-debug.apk`.
- **Not tested:** Live Android Emulator/device visuals, actual touch ergonomics, Web Audio sound output, `ExampleUnitTest.kt`, `ExampleRobolectricTest.kt`.

---

## 3.5 Stage 3 Implementation Audit (Egg Hatching Flow)

### 3.5.1 Egg Hatching Loop & Persistence
All 3 incubator eggs are fully playable, persisted in `PHSave` (`'ph_save_v1'`, schema `v1`), and wired end-to-end across `world.js`, `save.js`, `audio.js`, `sprites.js`, `renderer.js`, `ui.js`, `main.js`, and `css/style.css`:

| Egg ID | Egg Name | Species Unlocked | Rarity | Incubation Timer | Coin Reward | XP Reward |
|---|---|---|---|---:|---:|---:|
| `verdant` | Mossleaf Egg | `fernpip` (**Fernpip**) | Common | `15s` | `+40` | `+25%` |
| `ember` | Cinderfox Egg | `bramblefox` (**Bramblefox**) | Rare | `25s` | `+75` | `+40%` |
| `storm` | Stormlynx Egg | `tempestlynx` (**Tempestlynx**) | Epic | `35s` | `+120` | `+60%` |

### 3.5.2 States, Visuals, Audio & Rewards
- **Four egg lifecycle states (`idle` → `incubating` → `ready` → `hatched`):**
  - `idle`: Gentle egg wobble, `"Incubate"` button.
  - `incubating`: Faster wobble + stronger tinted glow, live `250ms` countdown timer & progress bar (only runs while at least one egg is incubating), `"Warm (-10s)"` boost button persisted directly to `PHSave`.
  - `ready`: Lively hop + golden halo + crack zigzag + bright outline; deck rune ring shifts warm gold; floating prompt & interact button switch to `"Hatch Egg!"` / `"HATCH EGG!"`; throttled `0.5s` check in `main.js` chimes + toasts once outside the modal when an egg becomes ready.
  - `hatched`: Cracked resting half-eggshell with soft spark in-world; modal displays hatched badge & `"Meet {Name}"` link directly to the existing Stage 2 creature info modal.
- **Immediate-commit hatch celebration (`ui.js:openHatchCelebration`):**
  - Commits `save.setEggState(id, 'hatched')`, `save.recordHatchedCreature(speciesId)` (auto-adds to `discoveredCreatures`), and `save.awardHatchReward(coins, xp)` (with XP rollover `>= 100` → `+1` level, capped at Lv `999`) **before** starting the `620ms` shake→confetti reveal timeout. Closing the modal mid-animation never loses or duplicates rewards, and `stopEggTimers()` cleanly cancels both the `250ms` interval and the `620ms` reveal timeout.
- **Live HUD & Web Audio cues:**
  - `ui.syncHudProfile()` immediately updates coins, level (`LV N`), and XP bar width on hatch.
  - `audio.js` adds `playHatchStart()`, `playHatchReady()`, and `playHatchFanfare()` (respecting mute state).
- **Stage 3 Automated Verification Results (Executed in This Workspace):**
  - `vm.Script` syntax check passed on all 11 JS source files and all 11 inline `<script>` blocks in `pocket-heist-stage3.html`.
  - Static Canvas `save`/`restore` counts balanced (`sprites.js`: `23/23`, `renderer.js`: `12/12`).
  - Full game boot rendered `65` frames (`depth=0`, `maxDepth=5`, `badNums=0`, `ctx.roundRect === undefined` fallback OK).
  - `PHSave` helpers verified: `recordHatchedCreature` dedupe & auto-discover, `isCreatureHatched`, `awardHatchReward` XP rollover & level cap `999`, `localStorage` persistence.
  - `drawIncubator` & inner `drawEgg` verified across all 4 states (`idle`, `incubating`, `ready`, `hatched`) with `depth=0`, `maxDepth=3`, `badNums=0`.
  - Full UI lifecycle verified: incubate → live `250ms` interval active → warm `-10s` → ready (interval cleanly stopped) → hatch (immediate commit, shake stage, HUD update, double-hatch guard) → `620ms` confetti reveal (`8/8` CSS burst rules present) → `Meet` opens Stage 2 creature modal → `Back to Nest` → level-up verified (`Lv 1 → 2`, `xp=57%`, `coins=485`) → mid-hatch modal close preserves committed save/reward & cancels `620ms` timeout.
  - `main.js` ready-egg chime/toast verified outside modal (`"Stormlynx Egg is ready to hatch!"`).
  - `compile_applet` succeeded cleanly.
  - **Not tested:** Visual layout/animations, audio playback, and touch ergonomics on Android emulator/device or desktop Chrome.

---

## 3.6 Stage 4 Implementation Audit (Creature Collection & Sanctuary)

### 3.6.1 Sanctuary Journal, Ownership States & Navigation
- **HUD Entry & Live Alert Badge (`index.html`, `ui.js`, `main.js`, `css/style.css`):** Added `48×48` `#sanctuary-btn` with `#sanctuary-badge` showing `X/3` hatched count, switching to a pulsing `!` alert whenever a collection milestone is claimable or an egg is ready to hatch.
- **Sanctuary Journal Modal (`ui.js:openSanctuaryModal`):**
  - Progress header showing `X/3 Hatched • Y/3 Discovered`, progress bar, and active companion chip.
  - Filter tabs (`All`, `Hatched`, `Wild`) with friendly empty states.
  - Creature cards cleanly distinguish four states: **Undiscovered (`WILD`)** (darkened silhouette with `?`, label `Unknown`, habitat hint), **Discovered (`SEEN`)**, **Owned (`OWNED`)** (with mini bond bar), and **Active Companion (`FOLLOWING`)**.
  - Also shows `EGG READY` cue on unhatched species whose egg is ready, plus a footer button opening the Egg Hatchery directly (`Hatchery (N Ready!)` / `Open Egg Hatchery`).

### 3.6.2 Bonding / Petting, Active Companion AI & World Presence
- **Bonding & Petting (`save.js`, `ui.js`, `audio.js`, `creatures.js`):**
  - Owned creature detail modals display a Bond tier bar advancing across **Newborn** (0–2), **Friendly** (3–5), **Devoted** (6–9), and **Soulbound** (10+).
  - Tapping `Pet` plays `playBondChime()`, emits a 5-mote pink/gold love burst (`creatures.spawnLoveBurst(id)`), increments persistent `petCounts`, and grants **`+10g` / `+8% XP`** on a **`10s` reward cooldown** (`lastPetAt`). Repeat taps within cooldown still advance bond count and show affectionate feedback without farming rewards.
- **Active Walking Companion (`creatures.js`, `sprites.js`, `renderer.js`, `save.js`, `main.js`):**
  - Any hatched creature can be toggled between `Follow Me` and `Rest at Habitat` (`save.setActiveCompanion`). Only one companion is active at a time; invalid unhatched IDs are auto-cleared on load.
  - The active companion trails Scout smoothly (`followSpeed = max(speed*2.2, 165/215)`), resolves world collisions, uses lighter player separation (`0.45` vs `0.85`), warps cleanly behind Scout when distance `> 260px` (e.g., Return to Central Plaza), and snaps back to its home habitat when dismissed far away (`> wanderRadius + 85`).
  - `sprites.drawCreature` renders a pulsing gold ground aura beneath active companions and a tiny bobbing diamond crest above owned (emerald) and companion (gold) creatures, plus golden aura motes in `creatures.js`.

### 3.6.3 Collection Milestones & Backward-Compatible Persistence
- **Three One-Time Claimable Milestones (`ui.js:SANCTUARY_MILESTONES`, `save.js`):**
  | Milestone ID | Condition | Reward |
  |---|---|---|
  | `first_friend` | Hatch 1 creature | `+30g` • `+15% XP` |
  | `island_explorer` | Discover all 3 creatures | `+50g` • `+25% XP` |
  | `full_sanctuary` | Hatch all 3 creatures | `+150g` • `+50% XP` |
- **Schema Compatibility (`js/save.js`):** Kept `SAVE_VERSION = 1` (`'ph_save_v1'`) and added a sanitized `sanctuary` block (`activeCompanionId`, `petCounts`, `lastPetAt`, `claimedMilestones`). Loading an older Stage 3 save without `sanctuary` preserves all existing profile, discovery, hatched, and egg data with clean defaults.

### 3.6.4 Sprite Asset Evaluation (Decision: Keep Procedural Art for Now)
- **Evaluated Option A (Introduce raster PNG sprite assets now) vs. Option B (Keep procedural Canvas + inline SVG artwork).**
- **Decision:** Keep the existing **procedural Canvas + inline SVG artwork** through Stage 4.
  - All 3 creatures already have distinct silhouettes, animated breathing/walk phases, facing flips, greeting posture, ambient motes, and matching portrait SVGs across both world Canvas and DOM cards.
  - Mixing static AI-generated PNG sprites for only a subset of assets would break visual cohesion with the painterly procedural island, lose per-frame squash/bob/ear/tail animations, increase APK size, and add image-loading/sizing overhead.
  - `PHSprites.registerSprite(key, img)` remains intact as a clean hook for a future cohesive, full-world art pass or sprite sheet pipeline once gameplay scope expands.

### 3.6.5 Stage 4 Automated Verification Results (Executed in This Workspace)
- `vm.Script` syntax check passed on all 11 JS source files and all 11 inline `<script>` blocks in `pocket-heist-stage4.html`.
- `PHSprites.drawCreature` (across all 3 creatures × 4 meta states × highlight true/false) and `drawIncubator` (all 4 egg states) passed with `depth=0`, `badNums=0`, and `ctx.roundRect === undefined` fallback.
- Stage 3 save JSON backward compatibility verified (missing `sanctuary` block loads without data loss).
- `PHSave` Stage 4 helpers & sanitization verified (invalid unhatched `activeCompanionId` auto-cleared, bad map values floored/zeroed, duplicate milestones blocked, reload persistence OK).
- Companion AI verified in `creatures.js`: follow (`140px → 61.6px`), far-distance warp (`500px → 9.5px`), return-home snap on dismiss, lighter separation (`21.6 < 28.5`), and `spawnLoveBurst` (`+5` motes).
- Full Stage 4 UI flow + Stage 3 regression verified: initial `0/3` badge → Sanctuary tabs (`All`/`Hatched`/`Wild`) & `?` silhouettes → discover all 3 → alert `!` badge → incubate/warm/hatch all 3 eggs (with `250ms` interval active only while incubating) → pet reward + `10s` cooldown + tier progression (`Newborn → Friendly → Devoted → Soulbound`) → `Follow Me`/`Rest at Habitat` toggle → claim all 3 milestones (`+230g` exact, duplicate blocked, live HUD `coins=735, LV 3`, badge `3/3` cleared) → reload persistence → `closeAllModals` timer cleanup.
- `main.js` clean boot + 2 rendered frames verified (`2` canvases balanced `depth=0`, `PocketHeistApp.handleBack` exposed).
- `compile_applet` succeeded cleanly (`Build succeeded - the applet is compiled`).
- **Not tested:** Visual layout/animations, audio playback, and touch ergonomics on Android emulator/device or desktop Chrome.

---

## 4. Incomplete Work, Disconnected Hooks & Missing Features

### 4.1 Implemented but Disconnected / Unused
- **External sprite override registry (`js/sprites.js:9-25, 1793`):** `registerSprite(key, img)` and `drawOrFallback` are implemented and wired for `house`, `incubator`, `player`, and `creature_${c.id}`, but **no image files exist** in `app/src/main/assets/pocket_heist/` and nothing calls `registerSprite`.
- **Unreferenced artwork (`public/assets/aistudio/...jpeg`):** Reference JPEG exists in `public/` but is not loaded anywhere in the app or game.
- **Unused Android/Gradle dependencies (`app/build.gradle.kts`):** `firebase-ai`, `firebase-appcheck-recaptcha`, `firebase-appcheck-debug`, `androidx-room-*`, `retrofit`, `moshi`, `okhttp`, and `material-icons-*` are active dependencies in Gradle, yet `MainActivity.kt` uses none of them. No `google-services.json` is present.

### 4.2 Remaining QA Notes / Minor Limitations
- **Manual visual/audio/touch QA unverified:** No Android emulator or ADB is available in this environment; all Stage 1–4 visual animations, Web Audio chimes, and mobile touch ergonomics need real-device/browser review.
- **Session-only camera & position:** Player world position and manual zoom level remain session-only (not stored in `PHSave`).
- **`creatures.js` / `world.js` separation order:** `player.update` applies `creatures.resolvePlayerSeparation` **before** `world.resolveCollisions` (no second pass), so extreme corner pinches between a creature and wall could briefly nudge toward the wall then resolve against the collider.
- **Undiscovered Sanctuary card preview:** Tapping an undiscovered (`?`) card inside the Sanctuary Journal opens the full creature detail modal (with `"Find Egg at Hatchery"` shortcut), which reveals its name and lore before discovery in the wild.

### 4.3 Intentionally Deferred Gameplay Systems (Stage 5+)
- **Battles / combat:** None implemented.
- **Shop / economy balancing:** Coins and XP are earned from hatching eggs, petting, and milestones, with no spending/shop loop yet.
- **Base building / upgrades:** Timberveil Cottage and Egg Incubation Station are non-upgradable static structures.
- **Raiding:** None implemented.
- **Multiplayer / networking / backend:** None implemented (no `INTERNET` permission in `AndroidManifest.xml`, Firestore/Auth dependencies commented out).

---

## 5. Source & Build Consistency

- **Authoritative Source:** `app/src/main/assets/pocket_heist/` (`index.html`, `css/style.css`, and 11 files under `js/`).
- **HTML Module Load Order (`index.html:160-170`):** Classic `<script>` tags (works on both `file://` and `http://` without CORS/ESM issues):
  1. `js/config.js` → `PHConfig`
  2. `js/save.js` → `PHSave`
  3. `js/world.js` → `PHWorld`
  4. `js/creatures.js` → `PHCreatures`
  5. `js/player.js` → `PHPlayer`
  6. `js/audio.js` → `PHAudio`
  7. `js/sprites.js` → `PHSprites`
  8. `js/renderer.js` → `PHRenderer`
  9. `js/input.js` → `PHInput`
  10. `js/ui.js` → `PHUI`
  11. `js/main.js` → bootstrap + `window.PocketHeistApp`
- **Android Loading Mechanism:** `MainActivity.kt:40` loads `file:///android_asset/pocket_heist/index.html` directly from APK assets. It does **not** load either root standalone HTML file.
- **Standalone Bundle Comparison (verified byte-for-byte):**
  - `pocket-heist-stage1.html` (137,811 B, 4,376 lines): **ARCHIVED SNAPSHOT** — preserved untouched.
  - `pocket-heist-stage2.html` (180,243 B, 5,657 lines): **ARCHIVED SNAPSHOT** — preserved untouched (Stage 2 + `js/save.js`).
  - `pocket-heist-stage3.html` (208,748 B, 6,488 lines): **ARCHIVED SNAPSHOT** — preserved untouched (Stage 3 Egg Hatching Flow).
  - `pocket-heist-stage4.html` (245,983 B, 7,622 lines): **CURRENT** — generated from latest Stage 4 source; exact byte-for-byte match with `css/style.css` and all 11 JS modules, with zero leftover local `css/`/`js/` links and all 11 inline `<script>` blocks passing `vm.Script` syntax checks.
- **Missing/Outdated Assets:** No broken runtime asset links exist. The only unreferenced image is the reference JPEG in `public/assets/aistudio/`.

---

## 6. Development History (Evidence-Based)

Because no `.git/` repository exists in this workspace, **exact commit history cannot be verified**. Based strictly on direct comparison between `pocket-heist-stage1.html` and the current Stage 2 source tree (`app/src/main/assets/pocket_heist/`):

- **Present in Stage 1 snapshot (`pocket-heist-stage1.html`) & unchanged in Stage 2:**
  - `js/config.js`, `js/world.js`, `js/audio.js`, `js/input.js` (exact byte matches).
- **Newly added for Stage 2 (absent from `pocket-heist-stage1.html`):**
  - `app/src/main/assets/pocket_heist/js/creatures.js`
  - `pocket-heist-stage2.html` (standalone bundle)
- **Modified relative to Stage 1 snapshot (content differs from `pocket-heist-stage1.html`):**
  - `app/src/main/assets/pocket_heist/index.html` (Stage 2 title/copy + `<script src="js/creatures.js">`)
  - `app/src/main/assets/pocket_heist/css/style.css` (appended Stage 2 creature panel & rarity styles)
  - `app/src/main/assets/pocket_heist/js/sprites.js` (`drawFernpip`, `drawBramblefox`, `drawTempestlynx`, `drawCreature`)
  - `app/src/main/assets/pocket_heist/js/player.js` (`creatures` parameter, separation hook, creature proximity)
  - `app/src/main/assets/pocket_heist/js/renderer.js` (`creatures` parameter, `creatureMotes`, `promptOffsetY`, pooled `creatureDrawEntries`)
  - `app/src/main/assets/pocket_heist/js/ui.js` (`creatureSvg`, creature modal layout & rarity classes, landmark class reset)
  - `app/src/main/assets/pocket_heist/js/main.js` (instantiates/updates `creatures`, passes to player & renderer, creature canvas tap tuning)
- **Android shell / branding files (timestamps align with earlier setup; cannot verify diffs without Git):**
  - `MainActivity.kt`, `AndroidManifest.xml`, `app/build.gradle.kts`, `settings.gradle.kts`, `strings.xml`, `themes.xml`, adaptive icon drawables/mipmaps, `metadata.json`.
- **Completed in Pre-Stage 3 Cleanup (verified via source scan, `vm.Script`, byte-for-byte bundle check, and `compile_applet`):**
  - **Exact files modified (13):** `metadata.json`, `app/src/main/assets/pocket_heist/index.html`, `app/src/main/assets/pocket_heist/css/style.css`, `app/src/main/assets/pocket_heist/js/config.js`, `world.js`, `player.js`, `audio.js`, `sprites.js`, `renderer.js`, `input.js`, `ui.js`, `main.js`, and regenerated `pocket-heist-stage2.html`.
  - **Decision:** Kept `pocket-heist-stage1.html` untouched as an archived Stage 1 snapshot.
  - **Build check:** `compile_applet` succeeded (`STALE_STAGE1_HITS: 0`, `MAJOR_CAPABILITY_SERVER_SIDE_GEMINI_API` preserved, `pocket-heist-stage2.html` = `173,259` B).
- **Completed in Client-side Save Layer (`js/save.js`) (verified via unit tests, headless boot test, bundle check, and `compile_applet`):**
  - **Created:** `app/src/main/assets/pocket_heist/js/save.js` (`PHSave`, key `'ph_save_v1'`, schema `v1`, defensive sanitization/clamping, safe fallback when `localStorage` throws).
  - **Modified:** `app/src/main/assets/pocket_heist/index.html`, `js/ui.js`, `js/main.js`, and regenerated `pocket-heist-stage2.html` (`180,243` B, `5,658` lines, 11 scripts).
  - **Verified:** `SAVE_UNIT_TESTS_OK` (defaults, dedupe, reload persistence, profile clamping, egg slot sanitize/clear, immutability, corrupt JSON, version mismatch, reset, throwing `localStorage`), `BOOT_INTEGRATION_OK` (`depth=0`, `badNums=0`, HUD seeded `Wren / LV 3 / 420 / 64%`), all 11 inline scripts matched source byte-for-byte and passed `vm.Script`, and `compile_applet` succeeded.
- **Completed in Stage 3 — Egg Hatching Flow (verified via headless Node/vm suite, bundle check, and `compile_applet`):**
  - **Exact files modified (10):** `metadata.json`, `app/src/main/assets/pocket_heist/index.html`, `app/src/main/assets/pocket_heist/css/style.css`, `app/src/main/assets/pocket_heist/js/save.js`, `js/world.js`, `js/audio.js`, `js/sprites.js`, `js/renderer.js`, `js/ui.js`, `js/main.js`.
  - **Standalone build generated:** `pocket-heist-stage3.html` (`208,748` B, `6,488` lines; `pocket-heist-stage1.html` and `pocket-heist-stage2.html` preserved untouched).
  - **Build check:** `compile_applet` succeeded cleanly.
- **Completed in Stage 4 — Creature Collection & Sanctuary (verified via headless Node/vm suite, bundle check, and `compile_applet`):**
  - **Exact files modified (10):** `metadata.json`, `app/src/main/assets/pocket_heist/index.html`, `app/src/main/assets/pocket_heist/css/style.css`, `app/src/main/assets/pocket_heist/js/save.js`, `js/audio.js`, `js/creatures.js`, `js/sprites.js`, `js/renderer.js`, `js/ui.js`, `js/main.js`.
  - **Standalone build generated:** `pocket-heist-stage4.html` (`245,983` B, `7,622` lines; `pocket-heist-stage1.html`, `pocket-heist-stage2.html`, and `pocket-heist-stage3.html` preserved untouched).
  - **Build check:** `compile_applet` succeeded cleanly.
- **Unfinished / pending manual review:**
  - Visual, audio, and touch QA on Android streaming emulator / physical device / desktop Chrome.
  - Remaining roadmap items below.

---

## 7. Recommended Next Development Stage

**Recommended Next Step: Stage 5 — Economy / Foraging & Sanctuary Upgrades (or Cohesive Art Pass)**

1. ~~**Pre-Stage 3 Cleanup (small):**~~ **DONE** — Updated stale Stage 1 text across source and `metadata.json`; retained `pocket-heist-stage1.html` as an archived snapshot.
2. ~~**Client-side Save Layer (`js/save.js`):**~~ **DONE** — Versioned `localStorage` persistence (`'ph_save_v1'`, schema `v1`) wired into `main.js` and `ui.js`.
3. ~~**Stage 3 — Egg Hatching Flow:**~~ **DONE** — Full 4-state incubation/hatching loop (`idle` → `incubating` → `ready` → `hatched`), `Warm (-10s)` boost, live countdowns, immediate-commit animated hatch celebration, coin/XP rewards with level-up rollover, in-world state visuals & `"Hatch Egg!"` prompt, audio cues, and `pocket-heist-stage3.html`.
4. ~~**Stage 4 — Creature Collection & Sanctuary:**~~ **DONE** — Sanctuary Journal (`All`/`Hatched`/`Wild` tabs, silhouettes, ownership badges), live HUD alert badge, bonding/petting with cooldown & tiers (`Newborn → Soulbound`), active walking companion AI + world crests/aura, 3 claimable milestones, backward-compatible `sanctuary` save data, sprite evaluation, and `pocket-heist-stage4.html`.
5. **Next Unfinished Task — Stage 5 (Choose Direction After Review):**
   - **Option A — Cozy Economy & Upgrades:** Give earned coins a clear purpose (foraging spots, egg warmers/speed boosts, cottage/hatchery visual upgrades, or sanctuary decor items).
   - **Option B — Cohesive Sprite / Art Pass:** If moving beyond procedural Canvas/SVG, produce a unified sprite sheet for ground, buildings, Scout, and all 3 creatures via `PHSprites.registerSprite` so art style stays consistent across the entire island.

Defer battles, raiding, and multiplayer (along with Firebase Auth/Firestore) until Stage 4 is reviewed on mobile and desktop and the Stage 5 direction is confirmed.
