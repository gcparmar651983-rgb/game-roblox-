/**
 * POCKET HEIST — Main Game Bootstrap & Loop
 * Coordinates world, player physics, input, renderer, audio, and UI modules.
 */
(function (global) {
  'use strict';

  const config = global.PHConfig;
  const economy = global.PHEconomy;
  const world = global.PHWorld;
  const sprites = global.PHSprites;
  const audio = global.PHAudio;
  if (global.PHArtPack && typeof global.PHArtPack.init === 'function') {
    global.PHArtPack.init(sprites);
  }
  const save = global.PHSave.createSave(config);

  const canvas = document.getElementById('game-canvas');
  const creatures = global.PHCreatures.createCreatures(world);
  const player = global.PHPlayer.createPlayer(config, world, creatures);
  const incubatorDef = world.INTERACTION_TARGETS.find((t) => t.id === 'egg_incubator');
  const houseDef = world.INTERACTION_TARGETS.find((t) => t.id === 'house_door');
  const signpostDef = world.INTERACTION_TARGETS.find((t) => t.id === 'signpost');
  const notifiedReady = new Set();

  // Stage 6/11: Ensure today's 3 rotating daily tasks are initialized (also re-checked on resume)
  function ensureDailyTasksSynced() {
    if (!economy || !economy.getTodayKey || !economy.pickDailyTasks || !save.syncDailyTasks) return false;
    const todayKey = economy.getTodayKey();
    return save.syncDailyTasks(todayKey, economy.pickDailyTasks(todayKey, 0));
  }
  ensureDailyTasksSynced();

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
    const keys = Object.keys(st);
    for (let i = 0; i < keys.length; i++) {
      if (st[keys[i]] === 'ready') return true;
    }
    return false;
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

  function getWorldMeta() {
    const forageReady = {};
    const now = Date.now();
    if (world.FORAGE_NODES) {
      for (let i = 0; i < world.FORAGE_NODES.length; i++) {
        const node = world.FORAGE_NODES[i];
        forageReady[node.id] = now >= save.getForageReadyAt(node.id);
      }
    }
    const decor = {};
    if (economy && economy.DECOR_ITEMS) {
      for (let i = 0; i < economy.DECOR_ITEMS.length; i++) {
        const id = economy.DECOR_ITEMS[i].id;
        decor[id] = save.hasDecor(id);
      }
    }
    return {
      houseLevel: save.getUpgradeLevel('house'),
      incubatorLevel: save.getUpgradeLevel('incubator'),
      timeMode: save.getTimeMode ? save.getTimeMode() : 'auto',
      forageReady,
      decor,
    };
  }

  const renderer = global.PHRenderer.createRenderer(
    canvas,
    config,
    world,
    sprites,
    creatures,
    getEggStates,
    getCreatureMeta,
    getWorldMeta
  );

  let ui;
  let input;
  let lastTouchShown = null;

  function harvestForageNode(node) {
    const now = Date.now();
    const readyAt = save.getForageReadyAt(node.id);
    if (now < readyAt) {
      const secs = Math.max(1, Math.ceil((readyAt - now) / 1000));
      audio.playClick();
      ui.showToast(`${node.title} is regrowing (${secs}s left)`);
      return;
    }
    const res = economy ? economy.RESOURCES[node.resourceId] : null;
    if (!res) return;
    const companionId = save.getActiveCompanion();
    const matched = companionId && res.affinity && res.affinity.indexOf(companionId) !== -1;
    const qty = matched ? 2 : 1;
    save.addResource(node.resourceId, qty);
    save.setForageReadyAt(node.id, now + node.respawnSeconds * 1000);
    const mult = economy.getHouseCoinMultiplier(save.getUpgradeLevel('house'));
    const coins = Math.round(node.baseCoins * mult * (companionId ? 1.25 : 1));
    const rw = save.awardHatchReward(coins, node.baseXp);
    ui.syncHudProfile();
    recordTaskEvent('forage', 1);
    audio.playForage();
    if (companionId) creatures.spawnLoveBurst(companionId);
    const bonusNote = matched ? ' (Companion Bonus!)' : '';
    ui.showToast(
      rw.levelsGained > 0
        ? `+${qty} ${res.shortName}, +${coins}g • Level Up!`
        : `+${qty} ${res.shortName}, +${coins}g${bonusNote}`
    );
    syncNearbyUi();
  }

  function recordTaskEvent(eventType, amount) {
    if (!economy || !economy.DAILY_TASKS || !save.addTaskProgress) return;
    const completed = save.addTaskProgress(eventType, amount, economy.DAILY_TASKS);
    if (completed.length > 0 && ui) {
      ui.syncSanctuaryBadge();
      if (!ui.isModalOpen()) {
        if (audio.playTaskClaim) audio.playTaskClaim();
        ui.showToast(`Task Complete: ${completed[0].title}! Visit Trail Board.`);
      }
    }
  }

  function triggerInteract() {
    if (ui.isModalOpen()) {
      if (ui.isBattleActive && ui.isBattleActive()) {
        audio.playClick();
        ui.showToast('Use Retreat or Esc to leave battle.');
        return;
      }
      ui.closeAllModals(false);
      return;
    }
    if (player.nearestInteractable) {
      input.clearKeys();
      if (player.nearestInteractable.type === 'forage_node') {
        harvestForageNode(player.nearestInteractable);
        return;
      }
      if (player.nearestInteractable.isCreature) {
        save.recordDiscoveredCreature(player.nearestInteractable.id);
        ui.syncSanctuaryBadge();
      }
      ui.openInspectModal(player.nearestInteractable);
    }
  }

  function persistSession() {
    if (!save || !save.setSession) return;
    const zState = renderer.getZoomState ? renderer.getZoomState() : { targetZoom: null, userAdjustedZoom: false };
    save.setSession({
      lastX: Math.round(player.x * 10) / 10,
      lastY: Math.round(player.y * 10) / 10,
      zoom: zState.userAdjustedZoom ? Math.round(zState.targetZoom * 1000) / 1000 : null,
    });
  }

  ui = global.PHUI.createUI(config, audio, {
    onRecenter: () => renderer.recenter(player),
    onZoom: (delta) => {
      renderer.adjustZoom(delta);
      persistSession();
    },
    onResetPlayer: () => {
      player.reset();
      renderer.recenter(player);
      persistSession();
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
    getHouseTarget: () => houseDef || null,
    getSignpostTarget: () => signpostDef || null,
    getEggStates,
    onPetCreature: (id) => {
      creatures.spawnLoveBurst(id);
    },
    onTaskEvent: (eventType, amount) => {
      recordTaskEvent(eventType, amount);
    },
    onVisitLandmark: (landmarkId) => {
      if (save.recordVisitedLandmark && save.recordVisitedLandmark(landmarkId)) {
        recordTaskEvent('visit', 1);
      }
    },
    onTravelTo: (spot) => {
      if (!spot) return;
      player.x = spot.x;
      player.y = spot.y;
      renderer.recenter(player);
      persistSession();
      syncNearbyUi();
    },
    onCycleTimeMode: () => {
      if (!economy || !economy.TIME_MODES || !save.getTimeMode || !save.setTimeMode) return;
      const modes = economy.TIME_MODES;
      const idx = modes.indexOf(save.getTimeMode());
      const next = modes[(idx + 1) % modes.length];
      save.setTimeMode(next);
      const label = (economy.TIME_MODE_LABELS && economy.TIME_MODE_LABELS[next]) || next;
      ui.showToast(`Island lighting: ${label}`);
    },
    onResetSave: () => {
      save.reset();
      if (economy && economy.getTodayKey && economy.pickDailyTasks) {
        const todayKey = economy.getTodayKey();
        save.syncDailyTasks(todayKey, economy.pickDailyTasks(todayKey, 0));
      }
      notifiedReady.clear();
      player.reset();
      if (renderer.resetAutoZoom) renderer.resetAutoZoom();
      renderer.recenter(player);
      syncNearbyUi();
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
  // Stage 10: Restore last safe position & manual zoom from PHSave
  if (save && save.getSession) {
    const sess = save.getSession();
    if (sess.lastX !== null && sess.lastY !== null) {
      const safeStart = world.resolveCollisions(
        sess.lastX,
        sess.lastY,
        player.radius,
        config.PLAYER.START_X,
        config.PLAYER.START_Y
      );
      player.x = safeStart.x;
      player.y = safeStart.y;
      player.updateProximity();
    }
    if (sess.zoom !== null && renderer.setZoom) {
      renderer.setZoom(sess.zoom);
    }
  }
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
    let override = null;
    if (target && target.id === 'egg_incubator' && readyNow) {
      override = 'Hatch Egg!';
    } else if (target && target.type === 'forage_node' && Date.now() < save.getForageReadyAt(target.id)) {
      override = 'Regrowing';
    }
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

  let walkAccum = 0;

  function frame(now) {
    const dt = Math.min((now - lastTime) / 1000, 0.05);
    lastTime = now;
    elapsed += dt;

    checkReadyEggs(dt);
    const frozen = ui.isModalOpen();
    creatures.update(dt, player, frozen, save.getActiveCompanion());
    const prevX = player.x;
    const prevY = player.y;
    player.update(dt, input.getVector(), frozen);
    if (!frozen) {
      const moved = Math.hypot(player.x - prevX, player.y - prevY);
      if (moved > 0.1 && moved < 80) {
        walkAccum += moved;
        if (walkAccum >= 25) {
          const chunk = Math.floor(walkAccum);
          walkAccum -= chunk;
          recordTaskEvent('walk', chunk);
        }
      }
    }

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

  // Keep simulation smooth and persist position when switching tabs / backgrounding Android app
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      input.clearKeys();
      persistSession();
      if (audio && audio.clearPending) audio.clearPending();
      stopLoop();
    } else {
      if (ensureDailyTasksSynced() && ui && ui.syncSanctuaryBadge) {
        ui.syncSanctuaryBadge();
      }
      startLoop();
    }
  });
  window.addEventListener('pagehide', () => {
    persistSession();
    if (audio && audio.clearPending) audio.clearPending();
  });

  // Expose safe bridge hook for Android BackHandler and read-only QA diagnostics
  global.PocketHeistApp = {
    handleBack() {
      return ui.closeAllModals(false);
    },
    isModalOpen() {
      return ui.isModalOpen();
    },
    getDiagnostics() {
      const zState = renderer.getZoomState ? renderer.getZoomState() : { zoom: 1, targetZoom: 1, userAdjustedZoom: false };
      const snap = save.get();
      const claimableTasks =
        save.getClaimableTaskCount && economy && economy.DAILY_TASKS
          ? save.getClaimableTaskCount(economy.DAILY_TASKS)
          : 0;
      return {
        stage: 11,
        saveVersion: save.SAVE_VERSION,
        modalOpen: ui.isModalOpen(),
        battleActive: !!(ui.isBattleActive && ui.isBattleActive()),
        spriteKeys: sprites && sprites.getRegisteredKeys ? sprites.getRegisteredKeys() : [],
        lastX: Math.round(player.x * 10) / 10,
        lastY: Math.round(player.y * 10) / 10,
        zoom: Math.round(zState.zoom * 1000) / 1000,
        targetZoom: Math.round(zState.targetZoom * 1000) / 1000,
        userAdjustedZoom: zState.userAdjustedZoom,
        touchShown: input.shouldShowTouchControls(),
        muted: !!(audio && audio.isMuted && audio.isMuted()),
        pendingAudioTimers: audio && audio.getPendingCount ? audio.getPendingCount() : 0,
        taskDate: snap.living ? snap.living.taskDate : '',
        claimableTasks,
        hatchedCount: Array.isArray(snap.hatchedCreatures) ? snap.hatchedCreatures.length : 0,
        discoveredCount: Array.isArray(snap.discoveredCreatures) ? snap.discoveredCreatures.length : 0,
        updatedAt: snap.updatedAt || 0,
      };
    },
  };

  startLoop();
})(window);
