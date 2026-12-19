/**
 * POCKET HEIST — Main Game Bootstrap & Loop
 * Coordinates world, player physics, input, renderer, audio, and UI modules.
 */
(function (global) {
  'use strict';

  const config = global.PHConfig;
  const world = global.PHWorld;
  const sprites = global.PHSprites;
  const audio = global.PHAudio;
  const save = global.PHSave.createSave(config);

  const canvas = document.getElementById('game-canvas');
  const creatures = global.PHCreatures.createCreatures(world);
  const player = global.PHPlayer.createPlayer(config, world, creatures);
  const incubatorDef = world.INTERACTION_TARGETS.find((t) => t.id === 'egg_incubator');
  const notifiedReady = new Set();

  function getEggStates() {
    const out = {};
    if (!incubatorDef || !incubatorDef.eggs) return out;
    const now = Date.now();
    for (let i = 0; i < incubatorDef.eggs.length; i++) {
      const egg = incubatorDef.eggs[i];
      if (save.isCreatureHatched(egg.speciesId)) {
        out[egg.id] = 'hatched';
        continue;
      }
      const st = save.getEggState(egg.id);
      if (!st) {
        out[egg.id] = 'idle';
      } else if (st.status === 'incubating' && now >= st.hatchAt) {
        save.setEggState(egg.id, { status: 'ready', startedAt: st.startedAt, hatchAt: st.hatchAt });
        out[egg.id] = 'ready';
      } else {
        out[egg.id] = st.status;
      }
    }
    return out;
  }

  function hasReadyEgg() {
    const st = getEggStates();
    return st.verdant === 'ready' || st.ember === 'ready' || st.storm === 'ready';
  }

  function getCreatureById(id) {
    const list = creatures.getAll();
    for (let i = 0; i < list.length; i++) {
      if (list[i].id === id) return list[i];
    }
    return null;
  }

  function getCreatureMeta() {
    const out = {};
    const companionId = save.getActiveCompanion();
    const list = creatures.getAll();
    for (let i = 0; i < list.length; i++) {
      const c = list[i];
      out[c.id] = {
        isOwned: save.isCreatureHatched(c.id),
        isDiscovered: save.isCreatureDiscovered(c.id),
        isCompanion: companionId === c.id,
      };
    }
    return out;
  }

  const renderer = global.PHRenderer.createRenderer(
    canvas,
    config,
    world,
    sprites,
    creatures,
    getEggStates,
    getCreatureMeta
  );

  let ui;
  let input;
  let lastTouchShown = null;

  function triggerInteract() {
    if (ui.isModalOpen()) {
      ui.closeAllModals(false);
      return;
    }
    if (player.nearestInteractable) {
      input.clearKeys();
      if (player.nearestInteractable.isCreature) {
        save.recordDiscoveredCreature(player.nearestInteractable.id);
        ui.syncSanctuaryBadge();
      }
      ui.openInspectModal(player.nearestInteractable);
    }
  }

  ui = global.PHUI.createUI(config, audio, {
    onRecenter: () => renderer.recenter(player),
    onZoom: (delta) => renderer.adjustZoom(delta),
    onResetPlayer: () => {
      player.reset();
      renderer.recenter(player);
    },
    onToggleTouch: () => {
      const next = !input.shouldShowTouchControls();
      input.setForceTouchControls(next);
      ui.syncTouchVisibility(next);
      lastTouchShown = next;
    },
    onMenuOpen: () => {
      if (input) input.clearKeys();
    },
    getCreatureById,
    getAllCreatures: () => creatures.getAll(),
    getIncubatorTarget: () => incubatorDef || null,
    getEggStates,
    onPetCreature: (id) => {
      creatures.spawnLoveBurst(id);
    },
    onCompanionChange: () => {
      syncNearbyUi();
    },
    onEggStateChange: () => {
      syncNearbyUi();
      if (ui && ui.syncSanctuaryBadge) ui.syncSanctuaryBadge();
    },
  }, save);

  input = global.PHInput.createInput({
    joystickZone: document.getElementById('joystick-zone'),
    joystickKnob: document.getElementById('joystick-knob'),
    interactBtn: document.getElementById('interact-btn'),
    onInteract: triggerInteract,
    onCancel: () => ui.closeAllModals(false),
    onFirstMove: () => ui.hideMoveHint(),
  });

  // Allow tapping directly on either the nearby object/creature or its floating prompt badge
  canvas.addEventListener('pointerdown', (e) => {
    if (ui.isModalOpen() || !player.nearestInteractable) return;
    const rect = canvas.getBoundingClientRect();
    const sx = e.clientX - rect.left;
    const sy = e.clientY - rect.top;
    const cam = renderer.camera;
    const wx = (sx - cam.viewW / 2) / cam.zoom + cam.x;
    const wy = (sy - cam.viewH / 2) / cam.zoom + cam.y;
    const target = player.nearestInteractable;
    const promptY = renderer.getPromptY(target);
    const bodyOffset = target.isCreature ? 22 : 48;
    const nearBody = Math.hypot(wx - target.x, wy - (target.y - bodyOffset)) < (target.isCreature ? 56 : 96);
    const nearPrompt = Math.abs(wx - target.x) < 92 && Math.abs(wy - promptY) < 34;
    if (nearBody || nearPrompt) {
      triggerInteract();
    }
  });

  function syncResponsiveLayout() {
    renderer.resize();
    const showTouch = input.shouldShowTouchControls();
    if (showTouch !== lastTouchShown) {
      ui.syncTouchVisibility(showTouch);
      lastTouchShown = showTouch;
    }
  }

  window.addEventListener('resize', syncResponsiveLayout);
  window.addEventListener('orientationchange', () => {
    setTimeout(syncResponsiveLayout, 80);
  });
  syncResponsiveLayout();
  renderer.recenter(player);

  let rafId = 0;
  let lastTime = performance.now();
  let elapsed = 0;
  let lastNearbyId = null;
  let lastEggReady = false;
  let eggCheckTimer = 0;

  function syncNearbyUi() {
    const target = player.nearestInteractable;
    const readyNow = hasReadyEgg();
    lastNearbyId = target ? target.id : null;
    lastEggReady = readyNow;
    const override = target && target.id === 'egg_incubator' && readyNow ? 'Hatch Egg!' : null;
    ui.setNearbyTarget(target, override);
  }

  function checkReadyEggs(dt) {
    eggCheckTimer += dt;
    if (eggCheckTimer < 0.5) return;
    eggCheckTimer = 0;
    const st = getEggStates();
    if (!incubatorDef || !incubatorDef.eggs) return;
    for (let i = 0; i < incubatorDef.eggs.length; i++) {
      const egg = incubatorDef.eggs[i];
      if (st[egg.id] === 'ready' && !notifiedReady.has(egg.id)) {
        notifiedReady.add(egg.id);
        if (!ui.isModalOpen()) {
          audio.playHatchReady();
          ui.showToast(`${egg.name} is ready to hatch!`);
        }
      } else if (st[egg.id] !== 'ready') {
        notifiedReady.delete(egg.id);
      }
    }
    if (hasReadyEgg() !== lastEggReady) {
      syncNearbyUi();
      if (ui && ui.syncSanctuaryBadge) ui.syncSanctuaryBadge();
    }
  }

  function frame(now) {
    const dt = Math.min((now - lastTime) / 1000, 0.05);
    lastTime = now;
    elapsed += dt;

    checkReadyEggs(dt);
    const frozen = ui.isModalOpen();
    creatures.update(dt, player, frozen, save.getActiveCompanion());
    player.update(dt, input.getVector(), frozen);

    const nearbyId = player.nearestInteractable ? player.nearestInteractable.id : null;
    if (nearbyId !== lastNearbyId) {
      syncNearbyUi();
    }

    renderer.render(dt, elapsed, player, input.shouldShowTouchControls());
    rafId = requestAnimationFrame(frame);
  }

  function startLoop() {
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = 0;
    }
    lastTime = performance.now();
    rafId = requestAnimationFrame(frame);
  }

  function stopLoop() {
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = 0;
    }
  }

  // Keep simulation smooth when switching tabs / backgrounding Android app
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      input.clearKeys();
      stopLoop();
    } else {
      startLoop();
    }
  });

  // Expose safe bridge hook for Android BackHandler
  global.PocketHeistApp = {
    handleBack() {
      return ui.closeAllModals(false);
    },
    isModalOpen() {
      return ui.isModalOpen();
    },
  };

  startLoop();
})(window);
