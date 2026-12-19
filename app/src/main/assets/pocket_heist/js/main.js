/**
 * POCKET HEIST — Stage 1 Main Game Bootstrap & Loop
 * Coordinates world, player physics, input, renderer, audio, and UI modules.
 */
(function (global) {
  'use strict';

  const config = global.PHConfig;
  const world = global.PHWorld;
  const sprites = global.PHSprites;
  const audio = global.PHAudio;

  const canvas = document.getElementById('game-canvas');
  const player = global.PHPlayer.createPlayer(config, world);
  const renderer = global.PHRenderer.createRenderer(canvas, config, world, sprites);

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
  });

  input = global.PHInput.createInput({
    joystickZone: document.getElementById('joystick-zone'),
    joystickKnob: document.getElementById('joystick-knob'),
    interactBtn: document.getElementById('interact-btn'),
    onInteract: triggerInteract,
    onCancel: () => ui.closeAllModals(false),
    onFirstMove: () => ui.hideMoveHint(),
  });

  // Also allow tapping directly near the floating prompt in the canvas on mobile/desktop
  canvas.addEventListener('pointerdown', (e) => {
    if (ui.isModalOpen() || !player.nearestInteractable) return;
    const rect = canvas.getBoundingClientRect();
    const sx = e.clientX - rect.left;
    const sy = e.clientY - rect.top;
    const cam = renderer.camera;
    const wx = (sx - cam.viewW / 2) / cam.zoom + cam.x;
    const wy = (sy - cam.viewH / 2) / cam.zoom + cam.y;
    const target = player.nearestInteractable;
    if (Math.hypot(wx - target.x, wy - (target.y - 48)) < 96) {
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
  syncResponsiveLayout();
  renderer.recenter(player);

  let rafId = 0;
  let lastTime = performance.now();
  let elapsed = 0;
  let lastNearbyId = null;

  function frame(now) {
    const dt = Math.min((now - lastTime) / 1000, 0.05);
    lastTime = now;
    elapsed += dt;

    const frozen = ui.isModalOpen();
    player.update(dt, input.getVector(), frozen);

    const nearbyId = player.nearestInteractable ? player.nearestInteractable.id : null;
    if (nearbyId !== lastNearbyId) {
      lastNearbyId = nearbyId;
      ui.setNearbyTarget(player.nearestInteractable);
    }

    renderer.render(dt, elapsed, player, input.shouldShowTouchControls());
    rafId = requestAnimationFrame(frame);
  }

  // Keep simulation smooth when switching tabs / backgrounding Android app
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      input.clearKeys();
      cancelAnimationFrame(rafId);
    } else {
      lastTime = performance.now();
      rafId = requestAnimationFrame(frame);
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

  rafId = requestAnimationFrame(frame);
})(window);
