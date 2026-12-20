/**
 * POCKET HEIST — Optional Procedural Sound Effects
 * Zero external audio assets; gentle warm marimba/chime feedback via Web Audio API.
 */
(function (global) {
  'use strict';

  let ctx = null;
  let muted = false;
  let lastToneAt = 0;
  let lastToneFreq = 0;

  try {
    muted = localStorage.getItem('ph_muted') === '1';
  } catch (e) {
    muted = false;
  }

  function ensureContext() {
    if (muted) return null;
    try {
      if (!ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return null;
        ctx = new AC();
      }
      if (ctx && ctx.state === 'suspended' && typeof ctx.resume === 'function') {
        const p = ctx.resume();
        if (p && typeof p.catch === 'function') p.catch(() => {});
      }
    } catch (e) {
      return null;
    }
    return ctx;
  }

  function playTone(freqStart, freqEnd, duration, gainPeak, type) {
    const ac = ensureContext();
    if (!ac) return;
    const nowMs = Date.now();
    if (nowMs - lastToneAt < 40 && Math.abs(freqStart - lastToneFreq) < 4) return;
    lastToneAt = nowMs;
    lastToneFreq = freqStart;
    try {
      const now = ac.currentTime;
      const osc = ac.createOscillator();
      const gain = ac.createGain();
      osc.type = type || 'sine';
      osc.frequency.setValueAtTime(freqStart, now);
      if (freqEnd !== freqStart) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), now + duration);
      }
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(gainPeak, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      osc.connect(gain);
      gain.connect(ac.destination);
      osc.start(now);
      osc.stop(now + duration + 0.02);
    } catch (e) {
      // Ignore transient WebView audio scheduling errors
    }
  }

  global.PHAudio = {
    isMuted() {
      return muted;
    },
    setMuted(val) {
      muted = !!val;
      try {
        localStorage.setItem('ph_muted', muted ? '1' : '0');
      } catch (e) {}
    },
    toggleMute() {
      this.setMuted(!muted);
      if (!muted) this.playClick();
      return muted;
    },
    playClick() {
      playTone(540, 680, 0.08, 0.06, 'triangle');
    },
    playInteract() {
      playTone(440, 660, 0.14, 0.075, 'triangle');
      setTimeout(() => playTone(660, 880, 0.18, 0.065, 'sine'), 55);
    },
    playClose() {
      playTone(460, 320, 0.11, 0.055, 'triangle');
    },
    playEggChime() {
      playTone(523.25, 523.25, 0.16, 0.06, 'sine');
      setTimeout(() => playTone(659.25, 659.25, 0.16, 0.06, 'sine'), 80);
      setTimeout(() => playTone(783.99, 1046.5, 0.24, 0.055, 'sine'), 160);
    },
    playHatchStart() {
      playTone(392.0, 523.25, 0.14, 0.065, 'triangle');
      setTimeout(() => playTone(587.33, 659.25, 0.16, 0.055, 'sine'), 75);
    },
    playHatchReady() {
      playTone(659.25, 783.99, 0.14, 0.06, 'sine');
      setTimeout(() => playTone(987.77, 1046.5, 0.24, 0.065, 'triangle'), 95);
    },
    playHatchFanfare() {
      playTone(523.25, 523.25, 0.14, 0.07, 'triangle');
      setTimeout(() => playTone(659.25, 659.25, 0.14, 0.07, 'triangle'), 90);
      setTimeout(() => playTone(783.99, 783.99, 0.16, 0.075, 'triangle'), 180);
      setTimeout(() => playTone(1046.5, 1318.5, 0.36, 0.08, 'sine'), 270);
    },
    playBondChime() {
      playTone(587.33, 739.99, 0.12, 0.06, 'sine');
      setTimeout(() => playTone(880.0, 987.77, 0.18, 0.055, 'triangle'), 70);
    },
    playCompanionToggle() {
      playTone(493.88, 659.25, 0.12, 0.06, 'triangle');
      setTimeout(() => playTone(783.99, 880.0, 0.15, 0.055, 'sine'), 60);
    },
    playForage() {
      playTone(587.33, 880.0, 0.1, 0.065, 'triangle');
      setTimeout(() => playTone(987.77, 1174.66, 0.14, 0.055, 'sine'), 65);
    },
    playPurchase() {
      playTone(659.25, 659.25, 0.1, 0.065, 'triangle');
      setTimeout(() => playTone(987.77, 1318.5, 0.2, 0.065, 'sine'), 75);
    },
    playUpgrade() {
      playTone(392.0, 523.25, 0.13, 0.07, 'triangle');
      setTimeout(() => playTone(659.25, 783.99, 0.15, 0.07, 'triangle'), 85);
      setTimeout(() => playTone(1046.5, 1396.9, 0.3, 0.08, 'sine'), 175);
    },
    playTaskClaim() {
      playTone(523.25, 659.25, 0.11, 0.07, 'triangle');
      setTimeout(() => playTone(783.99, 1046.5, 0.22, 0.075, 'sine'), 80);
    },
    playTravel() {
      playTone(440.0, 659.25, 0.12, 0.055, 'sine');
      setTimeout(() => playTone(880.0, 659.25, 0.14, 0.045, 'triangle'), 70);
    },
    playBattleHit() {
      playTone(220.0, 110.0, 0.09, 0.08, 'triangle');
      setTimeout(() => playTone(380.0, 260.0, 0.07, 0.04, 'sine'), 35);
    },
    playBattleCrit() {
      playTone(320.0, 150.0, 0.1, 0.085, 'triangle');
      setTimeout(() => playTone(660.0, 990.0, 0.15, 0.065, 'sine'), 40);
    },
    playBattleHeal() {
      playTone(440.0, 554.37, 0.12, 0.06, 'sine');
      setTimeout(() => playTone(659.25, 880.0, 0.18, 0.055, 'triangle'), 75);
    },
    playVictory() {
      playTone(523.25, 523.25, 0.12, 0.07, 'triangle');
      setTimeout(() => playTone(659.25, 659.25, 0.12, 0.07, 'triangle'), 85);
      setTimeout(() => playTone(783.99, 783.99, 0.14, 0.075, 'triangle'), 170);
      setTimeout(() => playTone(1046.5, 1318.5, 0.34, 0.08, 'sine'), 255);
    },
    playDefeat() {
      playTone(392.0, 349.23, 0.16, 0.06, 'triangle');
      setTimeout(() => playTone(329.63, 261.63, 0.24, 0.055, 'sine'), 110);
    },
  };
})(window);
