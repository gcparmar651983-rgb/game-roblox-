/**
 * POCKET HEIST — Stage 1 Unified Input Controller
 * Handles desktop keyboard (WASD, Arrow keys, E/Space interact, Esc close)
 * and mobile virtual joystick with pointer capture + touch interact button.
 */
(function (global) {
  'use strict';

  function createInput(options) {
    const { joystickZone, joystickKnob, interactBtn, onInteract, onCancel, onFirstMove } = options;

    const keys = Object.create(null);
    const joyVec = { x: 0, y: 0 };
    let joyPointerId = null;
    let joyOriginX = 0;
    let joyOriginY = 0;
    const maxRadius = 42;
    let movedOnce = false;

    let isTouchDevice =
      'ontouchstart' in window ||
      (navigator.maxTouchPoints && navigator.maxTouchPoints > 0) ||
      window.matchMedia('(pointer: coarse)').matches;

    let forceTouchControls = null; // null = auto, true = show, false = hide

    function shouldShowTouchControls() {
      if (forceTouchControls !== null) return forceTouchControls;
      return isTouchDevice || window.innerWidth <= 860;
    }

    function markMoved() {
      if (!movedOnce) {
        movedOnce = true;
        if (onFirstMove) onFirstMove();
      }
    }

    // ---------- KEYBOARD ----------
    function handleKeyDown(e) {
      const k = e.key.toLowerCase();
      const activeTag = document.activeElement ? document.activeElement.tagName : '';
      const onUiControl =
        activeTag === 'BUTTON' ||
        activeTag === 'INPUT' ||
        activeTag === 'TEXTAREA' ||
        activeTag === 'SELECT';

      if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', 'w', 'a', 's', 'd'].includes(k)) {
        e.preventDefault();
      }
      if (k === ' ' && !onUiControl) {
        e.preventDefault();
      }
      if (k === 'escape') {
        if (onCancel) onCancel();
        return;
      }
      if ((k === 'e' || (!onUiControl && (k === ' ' || k === 'enter'))) && !e.repeat) {
        if (onInteract) onInteract();
        return;
      }
      keys[k] = true;
      if (['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(k)) {
        markMoved();
      }
    }

    function handleKeyUp(e) {
      keys[e.key.toLowerCase()] = false;
    }

    function clearKeys() {
      for (const k in keys) keys[k] = false;
      resetJoystick();
    }

    // ---------- VIRTUAL JOYSTICK ----------
    function updateKnob(dx, dy) {
      joystickKnob.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
    }

    function resetJoystick() {
      joyPointerId = null;
      joyVec.x = 0;
      joyVec.y = 0;
      joystickZone.classList.remove('active');
      updateKnob(0, 0);
    }

    function handleJoyDown(e) {
      if (joyPointerId !== null) return;
      e.preventDefault();
      isTouchDevice = true;
      joyPointerId = e.pointerId;
      const rect = joystickZone.getBoundingClientRect();
      joyOriginX = rect.left + rect.width / 2;
      joyOriginY = rect.top + rect.height / 2;
      joystickZone.classList.add('active');
      try {
        joystickZone.setPointerCapture(e.pointerId);
      } catch (err) {}
      handleJoyMove(e);
      markMoved();
    }

    function handleJoyMove(e) {
      if (e.pointerId !== joyPointerId) return;
      e.preventDefault();
      const rawDx = e.clientX - joyOriginX;
      const rawDy = e.clientY - joyOriginY;
      const dist = Math.hypot(rawDx, rawDy);
      const clamped = Math.min(dist, maxRadius);
      const angle = dist > 0.001 ? Math.atan2(rawDy, rawDx) : 0;
      const dx = Math.cos(angle) * clamped;
      const dy = Math.sin(angle) * clamped;
      updateKnob(dx, dy);

      // Tiny deadzone keeps idle stance steady
      if (clamped < 6) {
        joyVec.x = 0;
        joyVec.y = 0;
      } else {
        joyVec.x = dx / maxRadius;
        joyVec.y = dy / maxRadius;
      }
    }

    function handleJoyUp(e) {
      if (e.pointerId !== joyPointerId) return;
      resetJoystick();
    }

    function handleInteractTap(e) {
      if (interactBtn.disabled) return;
      e.preventDefault();
      e.stopPropagation();
      if (onInteract) onInteract();
    }

    function handleInteractKeyClick(e) {
      if (interactBtn.disabled || e.detail !== 0) return;
      if (onInteract) onInteract();
    }

    window.addEventListener('keydown', handleKeyDown, { passive: false });
    window.addEventListener('keyup', handleKeyUp);
    window.addEventListener('blur', clearKeys);

    joystickZone.addEventListener('pointerdown', handleJoyDown, { passive: false });
    joystickZone.addEventListener('pointermove', handleJoyMove, { passive: false });
    joystickZone.addEventListener('pointerup', handleJoyUp);
    joystickZone.addEventListener('pointercancel', handleJoyUp);
    joystickZone.addEventListener('lostpointercapture', handleJoyUp);

    interactBtn.addEventListener('pointerdown', handleInteractTap, { passive: false });
    interactBtn.addEventListener('click', handleInteractKeyClick);

    return {
      getVector() {
        let x = joyVec.x;
        let y = joyVec.y;
        if (keys['a'] || keys['arrowleft']) x -= 1;
        if (keys['d'] || keys['arrowright']) x += 1;
        if (keys['w'] || keys['arrowup']) y -= 1;
        if (keys['s'] || keys['arrowdown']) y += 1;
        const mag = Math.hypot(x, y);
        if (mag > 1) {
          x /= mag;
          y /= mag;
        }
        return { x, y };
      },
      shouldShowTouchControls,
      setForceTouchControls(val) {
        forceTouchControls = val;
      },
      getForceTouchControls() {
        return forceTouchControls;
      },
      clearKeys,
    };
  }

  global.PHInput = { createInput };
})(window);
