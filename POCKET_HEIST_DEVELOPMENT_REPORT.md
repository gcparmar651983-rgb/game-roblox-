# POCKET HEIST — Stage 11 Development Report

**Generated:** 2026-12-25 (updated after completing Stage 11 — Offline QA Hardening, Cooldown Fixes & Resume Resilience)  
**Mode:** QA-hardened offline build — Stages 1–11 completed, bundled & compiled; awaiting physical Android/Chrome manual QA & explicit opt-in before any online features / Stage 12+  
**Authoritative Source:** `app/src/main/assets/pocket_heist/`  
**Repository VCS Status:** No `.git/` directory exists in this workspace; Git commit history is unavailable. Historical attribution below distinguishes only what is directly verifiable from files on disk (`pocket-heist-stage1.html` through `pocket-heist-stage11.html`, and current source).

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
| `metadata.json` | Updated | AI Studio platform identity (`name: "Pocket Heist"`, keeps `MAJOR_CAPABILITY_SERVER_SIDE_GEMINI_API`). Updated `description` to Stage 11. |
| `settings.gradle.kts` | 552 B / 28 L | Sets `rootProject.name = "Pocket Heist"`, includes `:app`. |
| `build.gradle.kts` | 361 B / 9 L | Root Gradle plugin declarations (`android-application`, `kotlin-compose`, `ksp`, `secrets`, `google-services`). |
| `gradle/libs.versions.toml` | 6,979 B / 105 L | Version catalog (`agp = 9.1.1`, `kotlin = 2.4.21`, `composeBom = 2026.06.01`, plus unused template libs). |
| `.env.example` | — | Commented placeholder (`# GEMINI_API_KEY=MY_GEMINI_API_KEY`). No secrets active. |
| `pocket-heist-stage1.html` | 137,811 B / 4,376 L | Standalone archived **Stage 1** single-file HTML snapshot (preserved untouched). |
| `pocket-heist-stage2.html` | 180,243 B / 5,657 L | Standalone archived **Stage 2 + `save.js`** single-file HTML snapshot (preserved untouched). |
| `pocket-heist-stage3.html` | 208,748 B / 6,488 L | Standalone archived **Stage 3** single-file HTML snapshot (preserved untouched). |
| `pocket-heist-stage4.html` | 245,983 B / 7,622 L | Standalone archived **Stage 4** single-file HTML snapshot (preserved untouched). |
| `pocket-heist-stage5.html` | 304,028 B / 9,260 L | Standalone archived **Stage 5** single-file HTML snapshot (preserved untouched). |
| `pocket-heist-stage6.html` | 336,274 B / 10,134 L | Standalone archived **Stage 6** single-file HTML snapshot (preserved untouched). |
| `pocket-heist-stage7.html` | 405,922 B / 12,106 L | Standalone archived **Stage 7** single-file HTML snapshot (preserved untouched). |
| `pocket-heist-stage8.html` | 421,993 B / 12,614 L | Standalone archived **Stage 8** single-file HTML snapshot (preserved untouched). |
| `pocket-heist-stage9.html` | 440,793 B / 12,787 L | Standalone archived **Stage 9** single-file HTML snapshot (preserved untouched). |
| `pocket-heist-stage10.html` | 446,960 B / 12,960 L | Standalone archived **Stage 10** single-file HTML snapshot (preserved untouched). |
| `pocket-heist-stage11.html` | 449,706 B / 13,029 L | Standalone **Stage 11** single-file HTML bundle (generated from latest source; CSS & 15 JS modules match byte-for-byte, 4 external SVGs inlined as `data:image/svg+xml;charset=utf-8,...` URIs inside `art_pack.js`). |
| `.build-outputs/app-debug.apk` | Compiled | Debug APK built cleanly by `compile_applet` with Stage 11 assets. |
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
| `index.html` | 9,918 B / 189 L | Authoritative entry page; Stage 11 title/copy; initial `aria-hidden="true"` on closed modals; loads `css/style.css` and 16 JS scripts in dependency order. |
| `css/style.css` | 48,661 B / 2,433 L | Responsive HUD, touch controls, modals, toast, Stage 2–9 styles (including anti-spoiler mystery card styles). |
| `js/config.js` | 2,083 B / 89 L | Global constants (`PHConfig`): world size, player physics, camera tuning, palette, initial HUD defaults. |
| `js/save.js` | 30,243 B / 872 L | Client-side Save Layer (`PHSave`, `'ph_save_v1'`, schema `v1`): backward-compatible `sanctuary`, `economy`, `living`, `arena`, `session`, **Stage 11 strict numeric `sanitizeSession` & `recordPet(..., skipCooldown)`**. |
| `js/economy.js` | 11,263 B / 427 L | **Stage 5–7** (`PHEconomy`): 4 resources, 4 renewable foraging spots, shop consumables, Harvest Crate, Cottage/Incubator Lv 1–3 upgrades, 3 decor items, time modes, 6 fast-travel waypoints, rotating daily tasks including `battle_1`. |
| `js/battle.js` | 19,531 B / 531 L | **Stage 7** (`PHBattle`): offline turn-based combat engine, elemental triangle, signature moves, Bond/Level scaling, NPC Rival Islands & Sparring opponents. |
| `js/world.js` | 21,818 B / 630 L | Island geometry, pond, waterfall, paths, plaza, dock, buildings, interactables, `arena_ring`, `FORAGE_NODES`, fences, trees, props, flowers, grass tufts, collision solver, and eggs. |
| `js/creatures.js` | 11,383 B / 343 L | **Stage 2 + Stage 4** (`PHCreatures`): 3 creature definitions, idle/walk state machine, greeting, ambient motes, active companion follow AI, and `spawnLoveBurst(id)`. |
| `js/player.js` | 4,628 B / 147 L | Player movement simulation, accel/decel, dust queue, Stage 9 two-pass creature separation & collision clamp, proximity lookup (`PHPlayer`). |
| `js/audio.js` | 5,763 B / 182 L | Procedural Web Audio API SFX (`PHAudio`): hardened `try/catch`, `40ms` debounce, `scheduleTone`/`clearPending()`, and **Stage 11 `getPendingCount()`**. |
| `js/sprites.js` | 77,132 B / 2,454 L | Procedural Canvas sprite library (`PHSprites`): `hasSprite`/`drawOrFallback` supporting `HTMLImageElement` & `HTMLCanvasElement`, `flipX`, `anchorY`, `alpha`, and `getRegisteredKeys()`. |
| `js/art_pack.js` | 6,956 B / 227 L | **Stage 8 + Stage 9** (`PHArtPack`): offscreen-canvas fallbacks plus `EXTERNAL_SPRITE_MANIFEST` & atomic `onload` swap for 4 storybook SVGs (`getExternalManifest()`). |
| `js/renderer.js` | 41,615 B / 1,173 L | Offscreen terrain bake, `plaza_medallion` + `dock_compass` + `crystal_halo`, animated sea/pond/waterfall/foliage, Y-sorted draw list, cloud shadows, lantern glow pools, butterflies/fireflies, lighting wash, and **Stage 10 `setZoom`/`resetAutoZoom`/`getZoomState`** + DPR floor guard (`PHRenderer`). |
| `js/input.js` | 5,634 B / 186 L | Unified keyboard (`WASD`, Arrows, `E`, `Space`, `Enter`, `Esc`) and mobile pointer-captured virtual joystick + interact button (`PHInput`). |
| `js/panels.js` | 24,294 B / 464 L | **Stage 5–6 + Stage 10–11** (`PHPanels`): Meadow Market shop (`role="tab"`, `aria-selected`), Harvest Crate, Cottage upgrade modal (LV 2 perk copy clarified), Daily Task Board & Fast Travel waypoints. |
| `js/battle_ui.js` | 30,935 B / 696 L | **Stage 7–8 + Stage 10–11** (`PHBattleUI`): Arena hub (`role="tab"`, `aria-selected`), **in-place raid cooldown ticks & button unlock** (zero focus-dropping DOM wipe), battle stage callouts, elemental `.el-hint` badges, lunge animations, treat guard, `isBattleActive()`. |
| `js/ui.js` | 70,242 B / 1,458 L | DOM HUD sync, TalkBack `aria-label`, Mystery Sighting card, `stopModalTimers()` (including **Stage 11 `creatureTickTimer`**), live `Sniff Treasure`/`Pet` countdowns, `skipCooldown` treats, focus restoration, `setBackdropState()`, Sanctuary ARIA tabs (`PHUI`). |
| `js/main.js` | 16,333 B / 494 L | Bootstrap (`PHArtPack.init`), session restore/persist, **Stage 11 overnight daily task rollover on resume (`ensureDailyTasksSynced`)**, loop, `PocketHeistApp` bridge + **expanded read-only `getDiagnostics()`**. |
| `assets/sprites/plaza_medallion.svg` | 2,176 B / 40 L | **Stage 9** external SVG: ornate 8-point brass/gold compass medallion with azure gem inlay (`220×148`). |
| `assets/sprites/arena_crest.svg` | 2,412 B / 38 L | **Stage 9** external SVG: crimson/gold sparring ring seal with crossed steel blades (`200×120`). |
| `assets/sprites/crystal_halo.svg` | 1,099 B / 21 L | **Stage 9** external SVG: glowing azure rune halo beneath northern Crystal Shrine (`180×100`). |
| `assets/sprites/dock_compass.svg` | 915 B / 12 L | **Stage 9** external SVG: weathered brass nautical rose inlaid on Whispering Falls lookout dock (`96×64`). |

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

## 3.7 Stage 5 Implementation Audit (Cozy Economy, Foraging & Sanctuary Upgrades)

- **Renewable Foraging Spots (`economy.js`, `world.js`, `sprites.js`, `main.js`):** 4 collision-free spots verified inside `Sunmeadow Isle` and outside the pond (`forage_berries` `(392, 658)` `25s`, `forage_dew` `(1134, 596)` `30s`, `forage_shards` `(936, 292)` `35s`, `forage_clover` `(894, 782)` `40s`). Active companion affinity awards `+2` resources + `1.25×` coins and triggers a love burst; House Lv 2/3 multipliers apply.
- **Meadow Market & Crafting (`panels.js`, `ui.js`, `css/style.css`):** Accessible from `supply_nook` and Sanctuary/House shortcuts with 3 tabs (`Supplies`, `Decor`, `Upgrades`), 6-slot pouch strip, **Harvest Crate** order (`1` of each → `125g` + `25% XP`), sell-goods chips, and buy/craft **Sunberry Treat** (`+2` bond, `+15% XP`, bypasses pet cooldown) & **Hearth Ember** (`-20s` incubation boost).
- **Upgradable Buildings & Decor (`sprites.js`, `renderer.js`, `save.js`):** Timberveil Cottage Lv 1–3 (`+10%` / `+25%` coins, eaves bunting, flower beds, twin porch lanterns & golden crest) and Egg Incubation Station Lv 1–3 (`0.7×` / `0.5×` speed, Warm `-12s` / `-15s`, `1.25×` hatch reward, crystal sconces & gold canopy), plus 3 unlockable island decor items (`lantern_arch`, `picnic_blanket`, `wind_chimes`).
- **Stage 5 Verification Results:**
  - `vm.Script` syntax check passed on all 13 JS modules and all 13 inline scripts in `pocket-heist-stage5.html` (`304,028` B, `9,260` L).
  - All 4 forage nodes & 3 decor items verified inside island (`margin=30`), outside pond (`margin=16`), and `push=0.0` against colliders.
  - Sprite balance verified across `drawHouse` Lv 1–3, `drawIncubator` Lv 1–3, `drawForageNode` (ready/cooling × 4), and `drawDecor` (3) with `depth=0`, `badNums=0`.
  - Stage 4 save JSON backward compatibility verified (missing `economy` block loads clean defaults without losing data).
  - Full loop verified: Harvest Crate (`+125g`), sell (`+12g`), buy & craft treats (`×2`), House Lv 2→3 (`+10%` sell bonus exact: `25 → 28g`), Incubator Lv 2→3, all 3 decor unlocked, `Sunberry Treat` (`+2` bond), `Hearth Ember` (`-20s` off `ember` egg).

---

## 3.8 Stage 6 Implementation Audit (Living Island Atmosphere, Daily Tasks, Treasure Hunt & Travel)

- **Dynamic Time-of-Day & Ambient Wildlife (`renderer.js`, `economy.js`, `ui.js`, `main.js`):** 4 lighting modes (`auto`, `day`, `golden`, `twilight`) toggled via Menu (`#time-mode-btn`) and persisted in `save.living.timeMode`. Auto cycles gently over `180s`; Day/Golden render 8 fluttering meadow butterflies; Golden/Twilight render 18 pulsing fireflies around the pond & meadow. All lighting washes stay readable on mobile screens.
- **Daily Sanctuary Task Board (`panels.js`, `save.js`, `economy.js`, `ui.js`, `main.js`):** Upgraded `signpost` (`Sanctuary Trail Board`) & Menu shortcut open 3 deterministic rotating daily tasks (from 6 templates covering foraging, petting/treats, market sales/crates, `350`-step strolling, landmark visits, and treasure hunting). Includes progress bars, claimable `!` HUD badge integration, Day Streak counter (consecutive-day tracking), and free `New Daily Tasks` refresh after claiming 3/3.
- **Companion Treasure Hunt (`ui.js`, `economy.js`, `save.js`):** Owned creatures gain a **`Sniff Treasure`** fetch button (`12s` cooldown) granting `round(18 * bondMult * houseMult)` coins (`1×` / `1.25×` / `1.5×` / `2×` by Stage 4 bond tier), 1 random forage resource, `+10% XP`, love burst, and `'hunt'` task progress.
- **Fast Travel & Safe Reset (`panels.js`, `economy.js`, `ui.js`, `main.js`, `index.html`):** 5 collision-free Fast Travel waypoints (`plaza`, `cottage`, `hatchery`, `shrine`, `waterfall` adjusted to `(960, 704)` after pond-edge test catch) inside the Task Board modal, plus a two-step **`Reset Progress`** button in Menu (tap 1 arms confirmation for `4.5s`, tap 2 resets save & re-syncs fresh daily tasks).
- **Stage 6 Verification Results:**
  - `vm.Script` syntax check passed on all 13 JS modules and all 13 inline scripts in `pocket-heist-stage6.html` (`336,274` B, `10,134` L).
  - All 5 Fast Travel waypoints verified inside island (`margin=24`), outside pond (`margin=12`), and collision-free (`delta < 1.5`).
  - Stage 5 save JSON backward compatibility verified (missing `living` block loads clean defaults without data loss).
  - Daily tasks, consecutive-day streak (`1 → 2`), free refresh after `3/3`, `Sniff Treasure` scaling (`18 × 1.5 × 1.1 = 30g`) & cooldown, Task Board & Fast Travel routing, Time-of-Day toggle, and two-step Reset safety all passed.
  - Renderer verified across all 4 lighting moods (`auto`, `day`, `golden`, `twilight`) and 6 full `main.js` frames (`depth=0`, `badNums=0`).
  - `compile_applet` succeeded cleanly (`Build succeeded - the applet is compiled`).
  - **Not tested:** Visual layout/animations, audio playback, and touch ergonomics on Android emulator/device or desktop Chrome.

---

## 4. Incomplete Work, Disconnected Hooks & Missing Features

### 4.1 Resolved Hooks & Remaining Unused Files
- **External sprite override registry (`js/sprites.js`, `js/art_pack.js`) — WIRED IN STAGE 9:** `PHArtPack.registerExternalSprites(PHSprites, map, onLoaded)` now actively loads 4 storybook SVG assets under `app/src/main/assets/pocket_heist/assets/sprites/` (`plaza_medallion.svg`, `arena_crest.svg`, `crystal_halo.svg`, `dock_compass.svg`) with atomic `onload` swap and silent fallback preservation on `onerror`. Animated procedural Canvas rigs remain active for creatures, player, buildings, and incubator.
- **Unreferenced artwork (`public/assets/aistudio/...jpeg`):** Reference JPEG exists in `public/` but is not loaded anywhere in the app or game.
- **Unused Android/Gradle dependencies (`app/build.gradle.kts`):** `firebase-ai`, `firebase-appcheck-recaptcha`, `firebase-appcheck-debug`, `androidx-room-*`, `retrofit`, `moshi`, `okhttp`, and `material-icons-*` are active dependencies in Gradle, yet `MainActivity.kt` uses none of them. No `google-services.json` is present.

### 4.2 Remaining QA Notes / Minor Limitations
- **Manual visual/audio/touch QA unverified:** No Android emulator or ADB is available in this environment; all Stage 1–11 visual animations, SVG overlays, lighting moods, Web Audio chimes, and mobile touch ergonomics require real-device/browser verification (see Stage 10/11 manual checklist in Section 6).
- **Fixed in Stage 11 — Save sanitization, cooldown timers & overnight resume (`js/save.js`, `js/ui.js`, `js/battle_ui.js`, `js/panels.js`, `js/audio.js`, `js/main.js`):**
  - `sanitizeSession` now strictly requires `typeof val === 'number' && Number.isFinite(val)` (preventing `""`/`false` from coercing to `0`).
  - `save.recordPet(id, nowMs, true)` keeps `lastPetAt` untouched when feeding a **Sunberry Treat**, preserving the free Pet (`+10g`) reward cooldown.
  - Added `creatureTickTimer` in `js/ui.js` (cleaned up in `stopModalTimers()`) so `Sniff Treasure` and `Pet` buttons update live and unlock in place without closing the modal.
  - Arena raid cooldown ticks now re-enable finished `[data-rival-id]` buttons directly in place without wiping `modalBody.innerHTML` or dropping keyboard focus.
  - Added `ensureDailyTasksSynced()` on `visibilitychange` resume so overnight sessions roll over cleanly to the next day's tasks.
  - Clarified Timberveil Cottage LV 2 perk copy (`+10% bonus coins on all activities`) and expanded read-only `PocketHeistApp.getDiagnostics()` (`stage: 11`, `pendingAudioTimers`, `taskDate`, `claimableTasks`, `hatchedCount`, `discoveredCount`, `updatedAt`).
- **Fixed in Stage 10:** Persistent collision-clamped position & zoom (`save.js`, `renderer.js`, `main.js`), `PHAudio.clearPending()` on mute/background, in-place Arena cooldown ticks, and ARIA tab/`aria-hidden` modal hygiene.
- **Fixed in Stage 9:** Corner-pinch separation order (`js/player.js`), undiscovered Sanctuary card spoiler (`js/ui.js`), and centralized `stopModalTimers()` + keyboard focus restoration (`js/ui.js`).

### 4.3 Intentionally Deferred Gameplay Systems (Stage 12+)
- **Offline Turn-Based Battles & NPC Rival Raids:** Complete as of **Stage 7** (`js/battle.js`, `js/battle_ui.js`, polished in Stages 8, 10 & 11).
- **Real-time multiplayer PvP, live player raiding, leaderboards & cloud sync:** Intentionally deferred — requires explicit opt-in for Firebase Auth/Firestore, Google Sign-In, and Android `INTERNET` permission (`AndroidManifest.xml` remains permission-free; Firestore/Auth deps remain commented out).

---

## 5. Source & Build Consistency

- **Authoritative Source:** `app/src/main/assets/pocket_heist/` (`index.html`, `css/style.css`, 16 files under `js/`, and 4 SVG assets under `assets/sprites/`).
- **HTML Module Load Order (`index.html:172-187`):** Classic `<script>` tags (works on both `file://` and `http://` without CORS/ESM issues):
  1. `js/config.js` → `PHConfig`
  2. `js/save.js` → `PHSave`
  3. `js/economy.js` → `PHEconomy`
  4. `js/battle.js` → `PHBattle`
  5. `js/world.js` → `PHWorld`
  6. `js/creatures.js` → `PHCreatures`
  7. `js/player.js` → `PHPlayer`
  8. `js/audio.js` → `PHAudio`
  9. `js/sprites.js` → `PHSprites`
  10. `js/art_pack.js` → `PHArtPack`
  11. `js/renderer.js` → `PHRenderer`
  12. `js/input.js` → `PHInput`
  13. `js/panels.js` → `PHPanels`
  14. `js/battle_ui.js` → `PHBattleUI`
  15. `js/ui.js` → `PHUI`
  16. `js/main.js` → bootstrap + `window.PocketHeistApp`
- **External SVG Assets (`app/src/main/assets/pocket_heist/assets/sprites/`):** `plaza_medallion.svg`, `arena_crest.svg`, `crystal_halo.svg`, `dock_compass.svg` (loaded via `PHArtPack.EXTERNAL_SPRITE_MANIFEST` in Android WebView; inlined as `data:image/svg+xml;charset=utf-8,...` URIs inside `pocket-heist-stage9.html`).
- **Android Loading Mechanism:** `MainActivity.kt` loads `file:///android_asset/pocket_heist/index.html` directly from APK assets. It does **not** load any root standalone HTML file.
- **Standalone Bundle Comparison (verified byte-for-byte):**
  - `pocket-heist-stage1.html` (137,811 B, 4,376 lines): **ARCHIVED** — preserved untouched.
  - `pocket-heist-stage2.html` (180,243 B, 5,657 lines): **ARCHIVED** — preserved untouched (Stage 2 + `js/save.js`).
  - `pocket-heist-stage3.html` (208,748 B, 6,488 lines): **ARCHIVED** — preserved untouched (Stage 3 Egg Hatching Flow).
  - `pocket-heist-stage4.html` (245,983 B, 7,622 lines): **ARCHIVED** — preserved untouched (Stage 4 Creature Collection & Sanctuary).
  - `pocket-heist-stage5.html` (304,028 B, 9,260 lines): **ARCHIVED** — preserved untouched (Stage 5 Economy, Foraging & Upgrades).
  - `pocket-heist-stage6.html` (336,274 B, 10,134 lines): **ARCHIVED** — preserved untouched.
  - `pocket-heist-stage7.html` (405,922 B, 12,106 lines): **ARCHIVED** — preserved untouched.
  - `pocket-heist-stage8.html` (421,993 B, 12,614 lines): **ARCHIVED** — preserved untouched.
  - `pocket-heist-stage9.html` (440,793 B, 12,787 lines): **ARCHIVED** — preserved untouched.
  - `pocket-heist-stage10.html` (446,960 B, 12,960 lines): **ARCHIVED** — preserved untouched.
  - `pocket-heist-stage11.html` (449,706 B, 13,029 lines): **CURRENT** — generated from latest Stage 11 source; CSS and 15 JS modules match byte-for-byte, `art_pack.js` contains 4 external SVGs inlined as `data:image/svg+xml;charset=utf-8,...` URIs, zero leftover external `css/`/`js/` links or quoted `assets/sprites/*.svg` references, and all 16 inline `<script>` blocks pass `vm.Script` syntax checks.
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
  - **Standalone build generated:** `pocket-heist-stage4.html` (`245,983` B, `7,622` lines; `stage1`–`stage3` preserved untouched).
- **Completed in Stage 5 — Economy, Foraging & Sanctuary Upgrades (verified via headless Node/vm suite, bundle check):**
  - **Created (2):** `app/src/main/assets/pocket_heist/js/economy.js`, `js/panels.js`.
  - **Modified (9):** `index.html`, `css/style.css`, `js/save.js`, `js/audio.js`, `js/world.js`, `js/sprites.js`, `js/renderer.js`, `js/ui.js`, `js/main.js`.
  - **Standalone build generated:** `pocket-heist-stage5.html` (`304,028` B, `9,260` lines; `stage1`–`stage4` preserved untouched).
- **Completed in Stage 6 — Living Island Atmosphere, Daily Tasks, Treasure Hunt & Travel (verified via headless Node/vm suite, bundle check, and `compile_applet`):**
  - **Modified (10):** `metadata.json`, `app/src/main/assets/pocket_heist/index.html`, `css/style.css`, `js/economy.js`, `js/save.js`, `js/audio.js`, `js/renderer.js`, `js/panels.js`, `js/ui.js`, `js/main.js` (fixed `waterfall` fast-travel waypoint to `(960, 704)` off pond edge).
  - **Standalone build generated:** `pocket-heist-stage6.html` (`336,274` B, `10,134` lines; `stage1`–`stage5` preserved untouched).
  - **Build check:** `compile_applet` succeeded cleanly.
- **Completed in Stage 7 — Sunmeadow Sparring Arena & NPC Rival Island Raids (verified via 7-part Node/vm suite, bundle check, and `compile_applet`):**
  - **Created (2):** `app/src/main/assets/pocket_heist/js/battle.js` (`19,531` B, `531` L), `js/battle_ui.js` (`27,139` B, `614` L).
  - **Modified (10):** `metadata.json`, `app/src/main/assets/pocket_heist/index.html` (`9,557` B, `188` L), `css/style.css` (`45,501` B, `2,293` L), `js/audio.js` (`4,975` B, `146` L), `js/economy.js` (`11,263` B, `427` L), `js/save.js` (`28,540` B, `823` L), `js/world.js` (`21,826` B, `630` L), `js/sprites.js` (`75,925` B, `2,406` L), `js/renderer.js` (`37,328` B, `1,054` L), `js/ui.js` (`64,041` B, `1,327` L).
  - **What was implemented:**
    - **World Landmark & Travel:** Added walkable `arena_ring` at `(700, 415)` (`collider: null`, `drawArena` with carved stone ring, crossed emblem, twin fluttering banners & glowing finials) and `arena` Fast Travel waypoint at `(700, 428)` (collision-checked clear of cottage trim fence).
    - **Offline Turn-Based Battle Engine (`PHBattle`):** Uses player's actual hatched creatures (shows guided empty-state linking to Hatchery if 0 hatched). Elemental triangle (`Flora > Storm > Ember > Flora`: `1.25×` / `0.85×`), 3 signature moves per creature (Basic + Energy gain, Heal/Guard/Buff, Special), Stage 4 Bond Tier stat multipliers (`1.0×` / `1.10×` / `1.22×` / `1.35×`), Player Level scaling (`+3%`/LV), mid-battle Sunberry Treat healing (`+45% HP`, `+25 EN`), squad swapping, safe retreat, and atomic single-settlement reward guard.
    - **Solo NPC Rival Raids & Sparring (`PHBattleUI`):** 3 offline NPC rival islands (*Mossy Hollow*, *Embercrag Cove*, *Stormspire Atoll*) with difficulty tiers, first-clear coin bonuses, cooldown timers (`30s`/`45s`/`60s`), resource loot, Trophies, and Cottage coin multiplier scaling — plus zero-cooldown Friendly Sparring duels. All opponents are honestly labeled as NPC/practice rivals (zero fake multiplayer).
    - **Persistence (`save.js`, `SAVE_VERSION = 1`):** Backward-compatible `arena` block (`wins`, `losses`, `raidsCleared`, `trophies`, `streak`, `bestStreak`, `selectedFighterId`, `clearedRivalIds`, `rivalCooldowns`, `history` capped at 8). Unhatched `selectedFighterId` sanitized on load.
    - **Integration:** Added `battle_1` (*Arena Challenger*) daily task template in `economy.js`, `Sparring Arena` menu button, and 5 procedural Web Audio SFX (`playBattleHit`, `playBattleCrit`, `playBattleHeal`, `playVictory`, `playDefeat`). `MainActivity.kt` and `AndroidManifest.xml` untouched (no new permissions).
  - **Verification:**
    - `PASS 1`: All 15 JS modules parsed cleanly via `vm.Script`.
    - `PASS 2`: `arena_ring` & all 6 Fast Travel waypoints verified inside island, outside pond, and `resolveCollisions` push `0` (caught & fixed initial `arena` waypoint `(700, 452)` fence touch → `(700, 428)`).
    - `PASS 3`: `drawArena` & full renderer balanced (`depth === 0`, `badNums === 0`) across `day`, `golden`, and `twilight`.
    - `PASS 4`: Stage 4, 5, and 6 save JSONs migrated cleanly with zero data loss; unhatched `selectedFighterId` cleared.
    - `PASS 5`: `PHBattle` elemental triangle, Bond scaling, squad swap, treat, victory/first-clear/retreat reward math verified.
    - `PASS 6`: `PHBattleUI` end-to-end raid flow, duplicate-claim guard, cooldown timestamp, match history, empty roster state, and `battle_1` daily task verified.
    - `PASS 7`: `main.js` booted & rendered 12 frames cleanly with `window.PocketHeistApp.handleBack` intact.
    - **Standalone build generated:** `pocket-heist-stage7.html` (`405,922` B, `12,106` lines via `wc -lc`; 15 inline scripts & CSS verified byte-for-byte; `stage1`–`stage6` preserved untouched).
    - **Build check:** `compile_applet` succeeded (`Build succeeded - the applet is compiled`).
- **Completed in Stage 8 — QA Polish, Accessibility, Battle Feedback & Art Pack (verified via 8-part Node/vm suite, bundle check, and `compile_applet`):**
  - **Created (1):** `app/src/main/assets/pocket_heist/js/art_pack.js` (`5,800` B, `201` L).
  - **Modified (10):** `metadata.json`, `app/src/main/assets/pocket_heist/index.html` (`9,752` B, `189` L), `css/style.css` (`47,718` B, `2,388` L), `js/audio.js` (`5,497` B, `161` L), `js/battle_ui.js` (`29,860` B, `674` L), `js/main.js` (`13,287` B, `420` L), `js/renderer.js` (`40,223` B, `1,128` L), `js/sprites.js` (`77,132` B, `2,454` L), `js/ui.js` (`64,335` B, `1,331` L), `js/world.js` (`21,818` B, `630` L).
  - **What was implemented:**
    - **Sprite Pipeline & Cohesive Art Pack (`sprites.js`, `art_pack.js`):** Upgraded `PHSprites.hasSprite` & `drawOrFallback` to accept both `HTMLImageElement` and `HTMLCanvasElement` assets with `flipX`, `anchorY`, and `alpha` options, and exposed `hasSprite`, `getRegisteredKeys`, and `drawOrFallback`. Added `PHArtPack` pre-rendering crisp offscreen-canvas storybook emblems (`plaza_medallion` and `arena_crest`) registered via `PHSprites.registerSprite`, plus `registerExternalSprites(sprites, map)` for future external PNG/WebP swaps without editing rendering code. Preserved full procedural animated rigs for creatures/player/buildings/incubator (avoiding static opaque JPG cutouts and chroma-key halos).
    - **Atmosphere Polish (`renderer.js`):** Added subtle drifting cloud shadows clipped to the island contour (day/golden), warm flickering lantern/window ground glow pools around plaza lamps, cottage porch, waterfall lookout, and hatchery (golden/twilight), and rendered the registered `plaza_medallion` overlay centered on `world.PLAZA`.
    - **QA Bug Fixes & Audio Hardening (`main.js`, `battle_ui.js`, `world.js`, `audio.js`):**
      - Guarded `triggerInteract()` in `main.js` so pressing `E`/interact during an active battle displays `'Use Retreat or Esc to leave battle.'` instead of silently discarding the battle.
      - Fixed `use-treat` spending order in `battle_ui.js` to verify `activeSession.session.status === 'active'` and `res.ok` *before* consuming a Sunberry Treat.
      - Removed stale `Stage 3` (`egg_incubator` subtitle) and `Stage 2 World` (`signpost` detail) strings in `world.js` and updated `index.html` labels to Stage 8.
      - Wrapped `AudioContext` creation/resume and oscillator scheduling in `try/catch` inside `audio.js` with a `40ms` same-tone debounce guard to prevent WebView clipping on rapid taps.
    - **Battle Readability & Accessibility (`battle_ui.js`, `ui.js`, `css/style.css`):** Added floating turn callout pills (`.battle-pop` for damage, crits, heals, and Guard), elemental matchup hints (`↑ 1.25×` / `↓ 0.85×`) inside move buttons, and attacker lunge keyframes (`phLungeUp` / `phLungeDown`). Raised `.shop-mini-btn` to `min-height: 44px` and `.raid-go-btn` to `min-height: 48px`, added dynamic TalkBack `aria-label` updates on `#interact-btn`, added `@media (max-width: 420px)` narrow-phone tuning, and added `@media (prefers-reduced-motion: reduce)`.
    - **Android Host & Deferrals Preserved:** `MainActivity.kt`, `AndroidManifest.xml`, `SAVE_VERSION = 1`, and `pocket-heist-stage1.html`–`pocket-heist-stage7.html` untouched. Online multiplayer PvP, live player raiding, and cloud sync remain deferred.
  - **Verification:**
    - `PASS 1`: All 16 JS modules parsed cleanly via `vm.Script`.
    - `PASS 2`: All 6 Fast Travel waypoints verified collision-free (`push < 1`); `PHAudio` safely handles throwing `AudioContext`.
    - `PASS 3`: `PHSprites` & `PHArtPack` verified for canvas sprites, image sprites, `flipX`, `anchorY`, `depth === 0`, and procedural fallback.
    - `PASS 4`: Full `renderer.render()` balanced (`depth === 0`, `badNums === 0`) across `day`, `golden`, and `twilight`.
    - `PASS 5`: Backward compatibility verified across Stage 4, 5, 6, and 7 saves (`SAVE_VERSION = 1`).
    - `PASS 6`: Battle QA verified (`isBattleActive()` transitions, treat inactive guard, `.battle-pop` callouts, strong/weak `.el-hint` badges, duplicate-reward guard).
    - `PASS 7`: Full `main.js` boot + 12 frames + `PHArtPack` initialization + `window.PocketHeistApp` bridge + canvas balance verified.
    - `PASS 8`: Zero stale `Stage 2`/`3`/`6`/`7` UI labels remain in `index.html` or `world.js`.
    - **Standalone build generated:** `pocket-heist-stage8.html` (`421,993` B, `12,614` lines via `wc -lc`; CSS & all 16 inline scripts verified byte-for-byte; `stage1`–`stage7` preserved untouched).
    - **Build check:** `compile_applet` succeeded (`Build succeeded - the applet is compiled`).
- **Remaining limitations / pending manual review:**
  - Real Android streaming emulator, physical device, and desktop browser visual, touch, and audio QA cannot be run in this headless container (no emulator/ADB access).
  - Real-time multiplayer PvP, live player raiding, leaderboards, and cloud save sync remain deferred (require explicit opt-in for Firebase Auth/Firestore, Google Sign-In, and Android `INTERNET` permission).

- **Completed in Stage 9 — External SVG Sprite Pack & Final QA (verified via 7-part Node/vm suite, bundle check, and `compile_applet`):**
  - **Created (4 external SVG assets under `app/src/main/assets/pocket_heist/assets/sprites/`):** `plaza_medallion.svg` (`2,176` B, `40` L), `arena_crest.svg` (`2,412` B, `38` L), `crystal_halo.svg` (`1,099` B, `21` L), `dock_compass.svg` (`915` B, `12` L).
  - **Modified (8):** `metadata.json`, `POCKET_HEIST_DEVELOPMENT_REPORT.md`, `app/src/main/assets/pocket_heist/index.html` (`9,861` B, `189` L), `css/style.css` (`48,661` B, `2,433` L), `js/art_pack.js` (`6,956` B, `227` L), `js/player.js` (`4,628` B, `147` L), `js/renderer.js` (`40,945` B, `1,147` L), `js/ui.js` (`67,921` B, `1,408` L).
  - **What was implemented:**
    - **External SVG Sprite Pipeline (`art_pack.js`, `renderer.js`, `assets/sprites/*.svg`):** Added `EXTERNAL_SPRITE_MANIFEST` pointing to 4 crisp storybook SVGs (`plaza_medallion`, `arena_crest`, `crystal_halo`, `dock_compass`) and `getExternalManifest()`. Upgraded `registerExternalSprites(sprites, map, onLoaded)` for atomic `onload` swap (Stage 8 canvas fallbacks remain active until `img.complete && img.naturalWidth > 0`; `onerror` silently keeps fallback). Added `drawLandmarksArtOverlays(time)` in `renderer.js` rendering `dock_compass` on `world.DOCK` and pulsing `crystal_halo` beneath `crystal_shrine` via `PHSprites.drawOrFallback`.
    - **Final Section 4.2 QA Fixes (`player.js`, `ui.js`, `css/style.css`):**
      - Two-pass corner-pinch collision stability in `player.js` (second `creatures.resolvePlayerSeparation` + final `world.resolveCollisions` clamp only when moved `> 0.05px`).
      - Anti-spoiler **Mystery Sighting** card in `ui.js` & `css/style.css` for undiscovered Sanctuary entries (`WILD SIGHTING`, dark `?` silhouette, `Undiscovered Creature`, `UNKNOWN`, habitat clue, Hatchery + Sanctuary shortcuts, neutral `playClick()` instead of rarity-spoiling `playEggChime()`).
      - Centralized `stopModalTimers()` owning both `stopEggTimers()` and `battleUI.stopTimers()`, removing duplicate cleanup inside `stopEggTimers()`.
      - Keyboard focus restoration via `captureFocusTrigger()` / `restoreFocusTrigger()` across `openSanctuaryModal`, `openShopModal`, `openTasksModal`, `openArenaModal`, `openInspectModal`, `openMenuModal`, and `closeAllModals`.
    - **Stage 9 Copy & Android Host Integrity:** Updated `index.html` title, brand subtitle, menu badge, and scope description to Stage 9. Preserved `MainActivity.kt`, `AndroidManifest.xml`, `SAVE_VERSION = 1`, and `pocket-heist-stage1.html`–`pocket-heist-stage8.html` untouched. Online multiplayer, live player raiding, and cloud sync remain deferred.
  - **Verification:**
    - `PASS 1`: All 16 JS modules parsed cleanly via `vm.Script`.
    - `PASS 2`: All 4 external SVG files valid with `viewBox`; atomic `PHArtPack` swap verified (fallback kept before `onload` and on `onerror`, external sprite swapped on `onload`).
    - `PASS 3`: Renderer balanced across `day`, `golden`, and `twilight` with all 4 Stage 9 sprites registered (`draws=15`, `depth=0`, `badNums=0`).
    - `PASS 4`: Two-pass corner-pinch collision stability verified against Timberveil Cottage wall + creature (finite coords, no overlap).
    - `PASS 5`: Anti-spoiler Mystery Sighting card & keyboard focus restoration verified (no name/species leak, `hero-mystery`, focus restored on `closeAllModals`, full reveal after `recordDiscoveredCreature`).
    - `PASS 6`: Full `main.js` boot + 12 frames + `PocketHeistApp.handleBack` + balanced canvas + zero stale `Stage 2`/`3`/`6`/`7`/`8` labels in `index.html` or `world.js`.
    - `PASS 7`: Save schema `v1` backward compatibility verified (`coins=950`, `trophies=45`, `selectedFighterId='fernpip'`).
    - **Standalone build generated:** `pocket-heist-stage9.html` (`440,793` B, `12,787` lines via `wc -lc`; CSS & 15 JS modules match byte-for-byte, `art_pack.js` contains 4 `data:image/svg+xml;charset=utf-8,` URIs, zero leftover external `css/`/`js/` links or quoted `assets/sprites/*.svg` paths; `stage1`–`stage8` byte counts verified untouched).
    - **Build check:** `compile_applet` succeeded (`Build succeeded - the applet is compiled`).
- **Remaining limitations / pending manual review:**
  - Real Android streaming emulator, physical device, and desktop browser visual, touch, and audio QA cannot be run in this headless container (no emulator/ADB access).
  - Real-time multiplayer PvP, live player raiding, leaderboards, and cloud save sync remain deferred (require explicit opt-in for Firebase Auth/Firestore, Google Sign-In, and Android `INTERNET` permission).

- **Completed in Stage 10 — Release QA Readiness, Session Persistence & Accessibility (verified via 6-part Node/vm QA suite, bundle check, and `compile_applet`):**
  - **Modified (10):** `metadata.json`, `POCKET_HEIST_DEVELOPMENT_REPORT.md`, `app/src/main/assets/pocket_heist/index.html` (`9,889` B, `189` L), `js/save.js` (`30,181` B, `870` L), `js/audio.js` (`5,697` B, `179` L), `js/renderer.js` (`41,615` B, `1,173` L), `js/battle_ui.js` (`30,949` B, `696` L), `js/panels.js` (`24,290` B, `464` L), `js/ui.js` (`68,106` B, `1,410` L), `js/main.js` (`15,485` B, `478` L).
  - **What was implemented:**
    - **Persistent Position & Camera Zoom (`save.js`, `renderer.js`, `main.js`):** Added backward-compatible `session` (`lastX`, `lastY`, `zoom`) in `PHSave` (`SAVE_VERSION = 1`). On boot, restored coordinates pass through `world.resolveCollisions(...)` so Scout can never spawn inside water/walls/cliffs. Added `setZoom`, `resetAutoZoom`, `getZoomState`, and DPR floor guard (`>= 1`) in `renderer.js`. Persists on zoom, fast travel, Return to Central Plaza, `visibilitychange` (hidden), and `pagehide`; `Reset Progress` restores default plaza & auto-zoom.
    - **Web Audio Background/Mute Cancellation (`audio.js`, `main.js`):** Routed all delayed multi-note chimes through `scheduleTone()` tracked in `pendingTimers`, and added `clearPending()` invoked automatically on `setMuted(true)`, `visibilitychange` (hidden), and `pagehide`.
    - **In-Place Arena Cooldown Ticks (`battle_ui.js`):** Replaced the 1-second full `renderHub()` DOM wipe with targeted button text updates (`[data-rival-id]`) so keyboard focus and mobile taps are never interrupted while raids cool down; re-renders once a cooldown hits `0`.
    - **ARIA Tab & Modal Hygiene (`index.html`, `ui.js`, `panels.js`, `battle_ui.js`):** Added `role="tab"` and `aria-selected` on all 3 tablists (Sanctuary, Meadow Market, Arena), initial `aria-hidden="true"` on closed dialogs, and centralized `setBackdropState(mainOpen, menuOpen)` in `ui.js` keeping `.open` and `aria-hidden` strictly in sync.
    - **Read-Only QA Diagnostics (`main.js`):** Added `window.PocketHeistApp.getDiagnostics()` returning `{ stage: 10, saveVersion, modalOpen, battleActive, spriteKeys, lastX, lastY, zoom, targetZoom, userAdjustedZoom, touchShown, muted }` for physical-device WebView/Chrome inspection without visible UI clutter.
    - **Android Host & Deferrals Preserved:** `MainActivity.kt`, `AndroidManifest.xml`, `SAVE_VERSION = 1`, and `pocket-heist-stage1.html`–`pocket-heist-stage9.html` untouched. No network services, Firebase, or `INTERNET` permission added.
  - **Verification:**
    - `PASS 1`: All 16 JS modules parsed cleanly via `vm.Script`; all 4 external SVGs valid with `viewBox`.
    - `PASS 2`: All 6 Fast Travel spots, 4 forage nodes, 3 creature homes, and 3 decor items verified inside island bounds and collision-free.
    - `PASS 3`: Stage 4–9 save JSON migration verified (`SAVE_VERSION = 1`); `session` bounds clamping, reload persistence, and `null` reset verified.
    - `PASS 4`: `PHAudio` pending timer cancellation on `setMuted(true)` and throwing `AudioContext` safety verified.
    - `PASS 5`: `PHBattleUI` ARIA tabs verified; 1s cooldown tick updates button in place with zero extra `modalBody.innerHTML` writes.
    - `PASS 6`: Full `main.js` boot (with bad pond coord clamped safely & zoom `1.18` restored), `aria-hidden` modal transitions, Sanctuary ARIA tabs, `PocketHeistApp.getDiagnostics()`, `handleBack()`, `visibilitychange` save + audio cancel, 12 balanced frames (`depth === 0`, `badNums === 0`), and zero stale `Stage 2`–`9` labels in `index.html` or `world.js`.
    - **Standalone build generated:** `pocket-heist-stage10.html` (`446,960` B, `12,960` lines via `wc -lc`; CSS & 15 JS modules match byte-for-byte, `art_pack.js` contains 4 `data:image/svg+xml;charset=utf-8,` URIs, zero leftover external `css/`/`js/` links or quoted `assets/sprites/*.svg` paths; `stage1`–`stage9` byte counts verified untouched).
    - **Build check:** `compile_applet` succeeded (`Build succeeded - the applet is compiled`).
- **Manual On-Device & Desktop Browser QA Checklist (run on physical Android hardware & Chrome):**
  1. Launch APK / `pocket-heist-stage10.html`: confirm crisp `plaza_medallion`, `arena_crest`, `crystal_halo`, and `dock_compass` SVG inlays, smooth 60fps pan, and safe-area inset spacing in portrait & landscape.
  2. Walk around cottage, pond dock, hatchery, and corners; test virtual joystick deadzone/pointer-release, interact button TalkBack labels, and narrow-phone (`<= 420px`) modal scrolling.
  3. Toggle Sound on/off mid-fanfare, background the app while walking and zoomed in, reopen app: verify audio stops cleanly, player position & zoom persist safely, and `PocketHeistApp.getDiagnostics()` shows `stage: 10`.
  4. Verify egg hatching, Sanctuary Mystery Sighting (no spoiler before discovery), bonding/treat/treasure fetch, foraging/market/upgrades/decor, Daily Task Board & Fast Travel, and Arena spar/NPC raid cooldown ticks without losing focus.
  5. Test Android Back button closing modals in order (and exiting only from world), `prefers-reduced-motion` toggle, and Day/Golden/Twilight lighting readability.
- **Remaining limitations:**
  - Physical Android device/emulator and desktop browser visual, audio, touch, and frame-rate QA cannot be run in this headless container (no emulator/ADB access).
  - Real-time multiplayer PvP, live player raiding, leaderboards, and cloud save sync remain deferred (require explicit opt-in for Firebase Auth/Firestore, Google Sign-In, and Android `INTERNET` permission).

- **Completed in Stage 11 — Offline QA Hardening, Cooldown Fixes & Resume Resilience (verified via 6-part Node/vm QA suite, bundle check, and `compile_applet`):**
  - **Roadmap Grounding:** Section 7 scoped Stage 11+ strictly to executing/supporting the Stage 10 QA checklist and keeping online multiplayer/cloud sync deferred pending explicit approval. Because this headless container has no emulator/ADB and no network permissions were approved, Stage 11 focused strictly on offline QA hardening—fixing 6 real defects/gaps uncovered during the Stage 11 source audit and expanding read-only diagnostics without inventing new gameplay or Stage 12 systems.
  - **Modified (9):** `metadata.json`, `POCKET_HEIST_DEVELOPMENT_REPORT.md`, `app/src/main/assets/pocket_heist/index.html` (`9,918` B, `189` L), `js/save.js` (`30,243` B, `872` L), `js/audio.js` (`5,763` B, `182` L), `js/battle_ui.js` (`30,935` B, `696` L), `js/panels.js` (`24,294` B, `464` L), `js/ui.js` (`70,242` B, `1,458` L), `js/main.js` (`16,333` B, `494` L).
  - **What was implemented:**
    - **Strict Session Numeric Sanitization (`save.js`):** Tightened `sanitizeSession` to require `typeof val === 'number' && Number.isFinite(val)` so malformed `""`, `false`, or `NaN` values cleanly fall back to `null` instead of coercing to `(0, 0)` or `0.78`.
    - **Non-Disruptive Sunberry Treat Bonding (`save.js`, `ui.js`):** Added optional `skipCooldown` parameter on `recordPet(id, nowMs, skipCooldown)` and passed `true` from `feed-treat`, granting `+2 Bond` without consuming or resetting the free `Pet (+10g)` cooldown timer.
    - **Live Creature Cooldown Timer (`ui.js`):** Added `creatureTickTimer` (500ms, cleaned up in `stopModalTimers()`) updating `Sniff Treasure` (`Sniffing (Ns)` → `Sniff Treasure (M×)`) and `Pet` buttons in place without wiping modal focus.
    - **In-Place Arena Raid Cooldown Unlock (`battle_ui.js`):** Updated `tickTimer` to re-enable cooled-down `[data-rival-id]` buttons directly in place (`btn.textContent = 'Raid!'; btn.disabled = false;`) and stop the interval once no islands remain cooling—eliminating focus-dropping `renderHub()` DOM wipes.
    - **Overnight Daily Task Rollover & Diagnostics (`main.js`, `audio.js`, `panels.js`, `index.html`):** Extracted `ensureDailyTasksSynced()` and invoked it on `visibilitychange` resume so overnight sessions roll over daily tasks automatically; clarified Cottage LV 2 perk copy (`+10% bonus coins on all activities`); exposed `PHAudio.getPendingCount()`; bumped `PocketHeistApp.getDiagnostics()` to `stage: 11` with `pendingAudioTimers`, `taskDate`, `claimableTasks`, `hatchedCount`, `discoveredCount`, and `updatedAt`.
    - **Android Host & Deferrals Preserved:** `MainActivity.kt`, `AndroidManifest.xml`, `SAVE_VERSION = 1`, all 4 SVG assets, and `pocket-heist-stage1.html`–`pocket-heist-stage10.html` untouched. No Firebase, network services, or extra permissions added.
  - **Verification:**
    - `PASS 1`: All 16 JS modules parsed cleanly via `vm.Script`; all 4 external SVGs valid with `viewBox`.
    - `PASS 2`: Strict `sanitizeSession` rejects `""`, `false`, `NaN`; valid coords/zoom round-trip; `recordPet(..., true)` preserves `lastPetAt`.
    - `PASS 3`: `PHAudio.getPendingCount()` accurately tracks scheduled chimes and drops to `0` on `setMuted(true)`.
    - `PASS 4`: Arena raid cooldown ticks and unlocks finished button in place with zero extra `modalBody.innerHTML` writes; interval stops when done.
    - `PASS 5`: Full `main.js` boot rolls over stale `taskDate`, `visibilitychange` resume rolls over to next day, `PocketHeistApp.getDiagnostics()` returns `stage: 11` and accurate counts, 12 rendered frames balanced (`depth=0`, `badNums=0`), zero stale `Stage 2`–`10` labels in `index.html` or `world.js`.
    - `PASS 6`: Isolated UI test confirms `feed-treat` grants `+2` Bond without setting `lastPetAt`, `hunt` starts a single live `creatureTickTimer` updating `Sniffing (7s)` → `Sniff Treasure (1.25×)`, `closeAllModals` clears all intervals, and Cottage LV 2 copy is accurate.
    - **Standalone build generated:** `pocket-heist-stage11.html` (`449,706` B, `13,029` lines via `wc -lc`; CSS & 15 JS modules match byte-for-byte, `art_pack.js` contains 4 `data:image/svg+xml;charset=utf-8,` URIs, zero leftover external `css/`/`js/` links or quoted `assets/sprites/*.svg` paths; `stage1`–`stage10` byte counts verified untouched).
    - **Build check:** `compile_applet` succeeded (`Build succeeded - the applet is compiled`).
- **Remaining limitations:**
  - Physical Android device/emulator and desktop Chrome execution of the Stage 10/11 manual QA checklist cannot run in this headless container (no emulator/ADB access).
  - Real-time multiplayer PvP, live player raiding, leaderboards, and cloud save sync remain deferred (require explicit opt-in for Firebase Auth/Firestore, Google Sign-In, and Android `INTERNET` permission).

---

## 7. Completed Stages & Remaining Roadmap (Stage 12+)

1. ~~**Pre-Stage 3 Cleanup**~~ — **DONE**
2. ~~**Client-side Save Layer (`js/save.js`)**~~ — **DONE**
3. ~~**Stage 3 — Egg Hatching Flow**~~ — **DONE** (`pocket-heist-stage3.html`)
4. ~~**Stage 4 — Creature Collection & Sanctuary**~~ — **DONE** (`pocket-heist-stage4.html`)
5. ~~**Stage 5 — Cozy Economy, Foraging & Upgrades**~~ — **DONE** (`pocket-heist-stage5.html`)
6. ~~**Stage 6 — Living Island, Daily Tasks, Treasure Hunt & Travel**~~ — **DONE** (`pocket-heist-stage6.html`)
7. ~~**Stage 7 — Sparring Arena & NPC Rival Island Raids (Offline)**~~ — **DONE** (`pocket-heist-stage7.html`)
8. ~~**Stage 8 — QA Polish, Accessibility, Battle Feedback & Art Pack**~~ — **DONE** (`pocket-heist-stage8.html`)
9. ~~**Stage 9 — External SVG Sprite Pack & Final QA**~~ — **DONE** (`pocket-heist-stage9.html`)
10. ~~**Stage 10 — Release QA Readiness, Session Persistence & Accessibility**~~ — **DONE** (`pocket-heist-stage10.html`)
11. ~~**Stage 11 — Offline QA Hardening, Cooldown Fixes & Resume Resilience**~~ — **DONE** (`pocket-heist-stage11.html`)
12. **Pet Roster & Category Expansion (`pocket-heist-stage12.html`) — DONE:**
    - Expanded sanctuary roster from 3 to **8 creatures** (2 per category):
      - **Classic:** `Fernpip` (relabelled from Common → Classic, `rarityKey: 'classic'`), **`Pebblepup`** (*Mossy Cairn Pup*, West Meadow Stones).
      - **Rare:** `Bramblefox`, **`Rippleotter`** (*Springtide Otter*, North Pond Shore).
      - **Epic:** `Tempestlynx`, **`Amberowl`** (*Lantern Horned Owl*, North-West Dusk Pines).
      - **Legendary:** **`Solarisstag`** (*Suncrest Stag*, North-East Sunlit Clearing), **`Astralkirin`** (*Starfall Kirin*, Crystal Grove Approach).
    - **Sanctuary Category Filters (`js/ui.js`, `css/style.css`):** Added horizontally scrollable category tabs (`All`, `Classic`, `Rare`, `Epic`, `Legendary`) with live counts alongside scoped `All / Hatched / Wild` status tabs, `role="tab"`, `aria-selected`, rarity mini-pills on discovered cards, subtle Epic/Legendary border accents, and preserved Stage 9 anti-spoiler Mystery Sighting masking.
    - **Procedural Sprites, Eggs & SVG Art (`js/sprites.js`, `js/world.js`, `js/ui.js`):** Added 5 custom animated Canvas sprites, 5 matching hatchery eggs (`sage`, `aqua`, `crimson`, `gold`, `celestial`) with smart 3-slot nest prioritization (ready → incubating → idle → hatched), unique SVG portraits/eggs, and CSS progress fills/glows for Classic & Legendary tiers.
    - **Dynamic Ready Checks, Combat & Economy (`js/main.js`, `js/renderer.js`, `js/battle.js`, `js/economy.js`):** Replaced hardcoded `verdant`/`ember`/`storm` egg checks with dynamic key iteration; added resource affinities, combat stats, 3 signature moves each, 5 sparring partners, and the Legendary **`Sunspire Sanctum`** rival island; added **`Legend Keeper`** milestone and dynamic `stats.total` milestone targets.
    - **Compatibility & Verification:** `SAVE_VERSION = 1` preserved with full Stage 1–11 save compatibility; `MainActivity.kt`, `AndroidManifest.xml`, and `pocket-heist-stage1.html`–`pocket-heist-stage11.html` untouched; 6/6 headless Node/`vm` QA checks passed; `compile_applet` succeeded; standalone `pocket-heist-stage12.html` generated (`485,390` B).
13. **Deferred / Future (Stop & Review First):**
    - Physical Android hardware & desktop Chrome execution of the manual QA checklist (Section 6).
    - Real-time multiplayer PvP, live player raiding, leaderboards, and cloud sync (requires explicit opt-in for Firebase Auth/Firestore, Google Sign-In, and Android `INTERNET` permission).

