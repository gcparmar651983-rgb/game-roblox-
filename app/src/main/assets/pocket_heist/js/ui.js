/**
 * POCKET HEIST — UI & HUD Manager
 * Keeps DOM/HUD updates, crisp SVG egg cards, inspection modals, and menu controls
 * cleanly isolated from game loop & physics logic.
 */
(function (global) {
  'use strict';

  const ICON_SVGS = {
    house: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V20h14V9.5"/><path d="M10 20v-6h4v6"/></svg>`,
    incubator: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3c4.2 0 7 6.2 7 11a7 7 0 0 1-14 0c0-4.8 2.8-11 7-11Z"/><path d="M8.5 14c1.2-1.4 2.4-1.4 3.5 0s2.3 1.4 3.5 0"/></svg>`,
    sign: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v18"/><path d="M5 6h12l3 2.5L17 11H5z"/><path d="M19 13H7l-3 2.5L7 18h12z"/></svg>`,
    basket: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 11h16l-1.8 8H5.8z"/><path d="M8 11l3-6"/><path d="M16 11l-3-6"/><circle cx="10" cy="11" r="1.4" fill="currentColor"/><circle cx="14" cy="10.2" r="1.4" fill="currentColor"/></svg>`,
    crystal: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2 6 9l6 13 6-13-6-7Z"/><path d="M6 9h12"/></svg>`,
    water: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 16c2 0 2-2 4-2s2 2 4 2 2-2 4-2 2 2 4 2 2-2 2-2"/><path d="M3 11c2 0 2-2 4-2s2 2 4 2 2-2 4-2 2 2 4 2"/><path d="M12 3v4"/></svg>`,
    soundOn: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 5 6 9H3v6h3l5 4V5Z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M18.8 5.2a9 9 0 0 1 0 13.6"/></svg>`,
    soundOff: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 5 6 9H3v6h3l5 4V5Z"/><path d="m16 9 5 6"/><path d="m21 9-5 6"/></svg>`,
  };

  function creatureSvg(id) {
    if (id === 'fernpip') {
      return `<svg viewBox="0 0 88 88" class="creature-portrait-svg"><defs><radialGradient id="cp_fp" cx="38%" cy="30%" r="70%"><stop offset="0%" stop-color="#EEFFAD"/><stop offset="60%" stop-color="#8FD150"/><stop offset="100%" stop-color="#4B963B"/></radialGradient></defs><g transform="translate(44,44)"><g fill="#F07BAE" stroke="#4B1F36" stroke-width="2.2"><ellipse cx="0" cy="-24" rx="9" ry="15"/><ellipse cx="17" cy="-17" rx="9" ry="15" transform="rotate(45 17 -17)"/><ellipse cx="24" cy="0" rx="9" ry="15" transform="rotate(90 24 0)"/><ellipse cx="17" cy="17" rx="9" ry="15" transform="rotate(135 17 17)"/><ellipse cx="0" cy="24" rx="9" ry="15"/><ellipse cx="-17" cy="17" rx="9" ry="15" transform="rotate(-135 -17 17)"/><ellipse cx="-24" cy="0" rx="9" ry="15" transform="rotate(90 -24 0)"/><ellipse cx="-17" cy="-17" rx="9" ry="15" transform="rotate(-45 -17 -17)"/></g><ellipse cx="-5" cy="-26" rx="9" ry="5" transform="rotate(-24 -5 -26)" fill="#6DC44A" stroke="#243C1B" stroke-width="2.4"/><circle cx="0" cy="0" r="21" fill="url(#cp_fp)" stroke="#243C1B" stroke-width="3"/><circle cx="-7" cy="-2" r="4" fill="#231D19"/><circle cx="8" cy="-2" r="4" fill="#231D19"/><circle cx="-8.2" cy="-3.5" r="1.4" fill="#FFF"/><circle cx="6.8" cy="-3.5" r="1.4" fill="#FFF"/><ellipse cx="-12" cy="5" rx="4" ry="2.4" fill="rgba(242,118,152,0.5)"/><ellipse cx="13" cy="5" rx="4" ry="2.4" fill="rgba(242,118,152,0.5)"/><path d="M-4 6Q1 11 6 6" fill="none" stroke="#2D3A1F" stroke-width="2.4" stroke-linecap="round"/></g></svg>`;
    }
    if (id === 'bramblefox') {
      return `<svg viewBox="0 0 88 88" class="creature-portrait-svg"><defs><radialGradient id="cp_bf" cx="40%" cy="30%" r="70%"><stop offset="0%" stop-color="#FFCA72"/><stop offset="60%" stop-color="#EF723C"/><stop offset="100%" stop-color="#B13B22"/></radialGradient></defs><g transform="translate(44,48)"><path d="M-19-8L-26-34L-4-16Z" fill="#D9562F" stroke="#331A12" stroke-width="2.6"/><path d="M-26-34L-21-22L-13-22Z" fill="#FFE070"/><path d="M19-8L26-34L4-16Z" fill="#D9562F" stroke="#331A12" stroke-width="2.6"/><path d="M26-34L21-22L13-22Z" fill="#FFE070"/><path d="M-4-20L-9-38M-7-29L-1-34M4-20L9-38M7-29L1-34" stroke="#E5AE58" stroke-width="3" stroke-linecap="round"/><path d="M-22 10Q0 30 22 10L16 20Q0 34-16 20Z" fill="#FFF2D6" stroke="#4B2A1A" stroke-width="2.4"/><ellipse cx="0" cy="-1" rx="22" ry="18" fill="url(#cp_bf)" stroke="#331A12" stroke-width="3"/><ellipse cx="0" cy="8" rx="13" ry="8.5" fill="#FFF2D6"/><circle cx="0" cy="6" r="4" fill="#2B1B14"/><circle cx="-9" cy="-4" r="4.4" fill="#2B1A12"/><circle cx="9" cy="-4" r="4.4" fill="#2B1A12"/><circle cx="-9" cy="-3.5" r="2.2" fill="#FFE46B"/><circle cx="9" cy="-3.5" r="2.2" fill="#FFE46B"/><circle cx="-10.2" cy="-5.2" r="1.2" fill="#FFF"/><circle cx="7.8" cy="-5.2" r="1.2" fill="#FFF"/></g></svg>`;
    }
    return `<svg viewBox="0 0 88 88" class="creature-portrait-svg"><defs><radialGradient id="cp_tl" cx="38%" cy="28%" r="70%"><stop offset="0%" stop-color="#D2D7FF"/><stop offset="55%" stop-color="#807BE8"/><stop offset="100%" stop-color="#443E94"/></radialGradient></defs><g transform="translate(44,48)"><path d="M-24 6L-32 22L-14 24L0 18L14 24L32 22L24 6Z" fill="#4B459E" stroke="#1E1B44" stroke-width="2.6"/><path d="M-20-8L-25-35L-4-16Z" fill="#6E68D8" stroke="#221E4D" stroke-width="2.6"/><path d="M-25-35L-21-22L-13-22Z" fill="#7DF0FF"/><path d="M20-8L25-35L4-16Z" fill="#6E68D8" stroke="#221E4D" stroke-width="2.6"/><path d="M25-35L21-22L13-22Z" fill="#7DF0FF"/><path d="M0-28L5-18L0-12L-5-18Z" fill="#8CF3FF" stroke="#223070" stroke-width="1.8"/><ellipse cx="0" cy="0" rx="23" ry="18.5" fill="url(#cp_tl)" stroke="#221E4D" stroke-width="3"/><ellipse cx="0" cy="8" rx="13" ry="7.8" fill="#E8EDFF"/><circle cx="0" cy="5.5" r="3.6" fill="#332C5E"/><ellipse cx="-9.5" cy="-3.5" rx="4.8" ry="3.8" transform="rotate(-10 -9.5 -3.5)" fill="#1D223C"/><ellipse cx="9.5" cy="-3.5" rx="4.8" ry="3.8" transform="rotate(10 9.5 -3.5)" fill="#1D223C"/><circle cx="-9.5" cy="-3.2" r="2.2" fill="#7AF3FF"/><circle cx="9.5" cy="-3.2" r="2.2" fill="#7AF3FF"/><circle cx="-10.8" cy="-4.8" r="1.1" fill="#FFF"/><circle cx="8.2" cy="-4.8" r="1.1" fill="#FFF"/></g></svg>`;
  }

  function eggSvg(tint) {
    if (tint === 'emerald') {
      return `<svg viewBox="0 0 48 56" class="egg-art"><defs><radialGradient id="eg1" cx="35%" cy="30%" r="70%"><stop offset="0%" stop-color="#D7FFB4"/><stop offset="55%" stop-color="#45BE77"/><stop offset="100%" stop-color="#1B6D47"/></radialGradient></defs><path d="M24 4C35 4 42 21 40 36C38 48 31 52 24 52C17 52 10 48 8 36C6 21 13 4 24 4Z" fill="url(#eg1)" stroke="#243025" stroke-width="3"/><path d="M12 30Q24 20 36 32M13 40Q24 32 35 42" fill="none" stroke="#F8E28A" stroke-width="3" stroke-linecap="round"/><ellipse cx="17" cy="18" rx="4" ry="8" transform="rotate(14 17 18)" fill="rgba(255,255,255,0.42)"/></svg>`;
    }
    if (tint === 'amber') {
      return `<svg viewBox="0 0 48 56" class="egg-art"><defs><radialGradient id="eg2" cx="35%" cy="30%" r="70%"><stop offset="0%" stop-color="#FFF2AE"/><stop offset="52%" stop-color="#F27D49"/><stop offset="100%" stop-color="#A83626"/></radialGradient></defs><path d="M24 4C35 4 42 21 40 36C38 48 31 52 24 52C17 52 10 48 8 36C6 21 13 4 24 4Z" fill="url(#eg2)" stroke="#382018" stroke-width="3"/><path d="M10 46Q17 24 24 36Q31 20 38 46Z" fill="#FFE68A"/><circle cx="24" cy="20" r="5" fill="#FFB35C"/><ellipse cx="17" cy="18" rx="4" ry="8" transform="rotate(14 17 18)" fill="rgba(255,255,255,0.4)"/></svg>`;
    }
    return `<svg viewBox="0 0 48 56" class="egg-art"><defs><radialGradient id="eg3" cx="35%" cy="30%" r="70%"><stop offset="0%" stop-color="#EDF6FF"/><stop offset="52%" stop-color="#7696F2"/><stop offset="100%" stop-color="#3E439B"/></radialGradient></defs><path d="M24 4C35 4 42 21 40 36C38 48 31 52 24 52C17 52 10 48 8 36C6 21 13 4 24 4Z" fill="url(#eg3)" stroke="#232548" stroke-width="3"/><path d="M10 26L19 32L25 20L32 29L39 24" fill="none" stroke="#BDF0FF" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><circle cx="19" cy="40" r="2.6" fill="#FFFFFF"/><circle cx="30" cy="42" r="2.2" fill="#FFFFFF"/><ellipse cx="17" cy="18" rx="4" ry="8" transform="rotate(14 17 18)" fill="rgba(255,255,255,0.45)"/></svg>`;
  }

  function createUI(config, audio, callbacks, save) {
    const hudName = document.getElementById('hud-name');
    const hudLevel = document.getElementById('hud-level');
    const hudXp = document.getElementById('hud-xp');
    const hudCoins = document.getElementById('hud-coins');

    const touchLayer = document.getElementById('touch-controls');
    const interactBtn = document.getElementById('interact-btn');
    const interactLabel = document.getElementById('interact-btn-label');
    const moveHint = document.getElementById('move-hint');

    const modalBackdrop = document.getElementById('modal-backdrop');
    const modalBadge = document.getElementById('modal-badge');
    const modalIcon = document.getElementById('modal-icon');
    const modalTitle = document.getElementById('modal-title');
    const modalSubtitle = document.getElementById('modal-subtitle');
    const modalBody = document.getElementById('modal-body');
    const modalClose = document.getElementById('modal-close');

    const menuBackdrop = document.getElementById('menu-backdrop');
    const menuBtn = document.getElementById('menu-btn');
    const menuClose = document.getElementById('menu-close');
    const soundBtn = document.getElementById('sound-btn');
    const recenterBtn = document.getElementById('recenter-btn');
    const toggleTouchBtn = document.getElementById('toggle-touch-btn');
    const toggleSoundMenuBtn = document.getElementById('toggle-sound-menu-btn');
    const zoomInBtn = document.getElementById('zoom-in-btn');
    const zoomOutBtn = document.getElementById('zoom-out-btn');
    const resetPosBtn = document.getElementById('reset-pos-btn');
    const toastEl = document.getElementById('toast');

    let activeModal = null; // 'inspect' | 'menu' | null
    let toastTimer = null;

    // Seed HUD values from save layer (falls back to config defaults)
    const initialProfile = save ? save.get().profile : config.HUD_INITIAL;
    hudName.textContent = initialProfile.playerName;
    hudLevel.textContent = `LV ${initialProfile.level}`;
    hudXp.style.width = `${initialProfile.xpPercent}%`;
    hudCoins.textContent = String(initialProfile.coins);

    function syncSoundIcons() {
      const muted = audio.isMuted();
      soundBtn.innerHTML = muted ? ICON_SVGS.soundOff : ICON_SVGS.soundOn;
      soundBtn.setAttribute('aria-label', muted ? 'Unmute sound' : 'Mute sound');
      toggleSoundMenuBtn.textContent = muted ? 'Sound: Off' : 'Sound: On';
      toggleSoundMenuBtn.classList.toggle('active-pill', !muted);
    }

    function syncTouchVisibility(visible) {
      touchLayer.classList.toggle('hidden-touch', !visible);
      toggleTouchBtn.textContent = visible ? 'Touch Pad: Shown' : 'Touch Pad: Hidden';
      toggleTouchBtn.classList.toggle('active-pill', visible);
    }

    function showToast(msg) {
      toastEl.textContent = msg;
      toastEl.classList.add('visible');
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => {
        toastEl.classList.remove('visible');
      }, 2200);
    }

    function setNearbyTarget(target) {
      if (target) {
        interactBtn.classList.add('ready');
        interactBtn.removeAttribute('disabled');
        interactLabel.textContent = target.promptLabel.toUpperCase();
      } else {
        interactBtn.classList.remove('ready');
        interactBtn.setAttribute('disabled', 'disabled');
        interactLabel.textContent = 'INTERACT';
      }
    }

    function openInspectModal(target) {
      if (!target) return;
      activeModal = 'inspect';
      menuBackdrop.classList.remove('open');

      if (target.isCreature) {
        modalBadge.textContent = `${target.rarity.toUpperCase()} • CREATURE`;
        modalBadge.className = `modal-badge rarity-${target.rarityKey}`;
        modalIcon.innerHTML = creatureSvg(target.id);
        modalIcon.className = `modal-icon-box portrait-${target.rarityKey}`;
        modalTitle.textContent = target.name;
        modalSubtitle.textContent = target.species;

        let html = `
          <div class="creature-hero hero-${target.rarityKey}">
            ${creatureSvg(target.id)}
            <div class="creature-hero-meta">
              <span class="rarity-pill pill-${target.rarityKey}">${target.rarity.toUpperCase()}</span>
              <div class="creature-personality">${target.personality}</div>
              <div class="creature-habitat">${target.habitat}</div>
            </div>
          </div>
          <p class="modal-desc">${target.description}</p>`;
        if (target.details && target.details.length > 0) {
          html += `<div class="detail-list">`;
          target.details.forEach((d) => {
            html += `<div class="detail-row"><span>${d.label}</span><strong>${d.value}</strong></div>`;
          });
          html += `</div>`;
        }
        modalBody.innerHTML = html;
        if (target.rarityKey === 'epic' || target.rarityKey === 'rare') audio.playEggChime();
        else audio.playInteract();
        modalBackdrop.classList.add('open');
        return;
      }

      modalBadge.className = 'modal-badge';
      modalIcon.className = 'modal-icon-box';
      modalBadge.textContent = target.badge || 'DISCOVERY';
      modalIcon.innerHTML = ICON_SVGS[target.icon] || ICON_SVGS.sign;
      modalTitle.textContent = target.title;
      modalSubtitle.textContent = target.subtitle || '';

      let html = `<p class="modal-desc">${target.description.replace(/\n/g, '<br>')}</p>`;

      if (target.eggs && target.eggs.length > 0) {
        html += `<div class="egg-grid">`;
        target.eggs.forEach((egg) => {
          html += `
            <div class="egg-card egg-${egg.tint}">
              ${eggSvg(egg.tint)}
              <div class="egg-name">${egg.name}</div>
              <div class="egg-note">${egg.note}</div>
            </div>`;
        });
        html += `</div>`;
        audio.playEggChime();
      } else {
        audio.playInteract();
      }

      if (target.details && target.details.length > 0) {
        html += `<div class="detail-list">`;
        target.details.forEach((d) => {
          html += `<div class="detail-row"><span>${d.label}</span><strong>${d.value}</strong></div>`;
        });
        html += `</div>`;
      }

      modalBody.innerHTML = html;
      modalBackdrop.classList.add('open');
    }

    function openMenuModal() {
      if (callbacks.onMenuOpen) callbacks.onMenuOpen();
      activeModal = 'menu';
      modalBackdrop.classList.remove('open');
      menuBackdrop.classList.add('open');
      audio.playClick();
    }

    function closeAllModals(silent) {
      if (!activeModal) return false;
      activeModal = null;
      modalBackdrop.classList.remove('open');
      menuBackdrop.classList.remove('open');
      if (!silent) audio.playClose();
      return true;
    }

    function isModalOpen() {
      return activeModal !== null;
    }

    function hideMoveHint() {
      moveHint.classList.add('faded');
    }

    // Wire buttons
    modalClose.addEventListener('click', () => closeAllModals(false));
    modalBackdrop.addEventListener('click', (e) => {
      if (e.target === modalBackdrop) closeAllModals(false);
    });

    menuBtn.addEventListener('click', () => {
      if (activeModal === 'menu') closeAllModals(false);
      else openMenuModal();
    });
    menuClose.addEventListener('click', () => closeAllModals(false));
    menuBackdrop.addEventListener('click', (e) => {
      if (e.target === menuBackdrop) closeAllModals(false);
    });

    soundBtn.addEventListener('click', () => {
      audio.toggleMute();
      syncSoundIcons();
      showToast(audio.isMuted() ? 'Sound muted' : 'Sound enabled');
    });

    toggleSoundMenuBtn.addEventListener('click', () => {
      audio.toggleMute();
      syncSoundIcons();
    });

    recenterBtn.addEventListener('click', () => {
      audio.playClick();
      callbacks.onRecenter();
      showToast('Camera centered on Scout');
    });

    toggleTouchBtn.addEventListener('click', () => {
      audio.playClick();
      callbacks.onToggleTouch();
    });

    zoomInBtn.addEventListener('click', () => {
      audio.playClick();
      callbacks.onZoom(0.14);
    });

    zoomOutBtn.addEventListener('click', () => {
      audio.playClick();
      callbacks.onZoom(-0.14);
    });

    resetPosBtn.addEventListener('click', () => {
      audio.playClick();
      callbacks.onResetPlayer();
      closeAllModals(true);
      showToast('Returned to Central Plaza');
    });

    syncSoundIcons();

    return {
      syncTouchVisibility,
      setNearbyTarget,
      openInspectModal,
      openMenuModal,
      closeAllModals,
      isModalOpen,
      hideMoveHint,
      showToast,
    };
  }

  global.PHUI = { createUI };
})(window);
