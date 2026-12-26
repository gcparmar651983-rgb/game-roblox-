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
    sanctuary: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2Z"/><path d="M12 8.5c1.1-1.3 3-.8 3 .8 0 1.4-3 3.2-3 3.2s-3-1.8-3-3.2c0-1.6 1.9-2.1 3-.8Z" fill="currentColor" stroke="none"/></svg>`,
    arena: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14.5 17.5 3 6V3h3l11.5 11.5"/><path d="M13 19l6-6"/><path d="M16 16l4 4"/><path d="M19 21l2-2"/><path d="M14.5 6.5 18 3h3v3l-3.5 3.5"/><path d="M5 14l4 4"/><path d="M7 17l-3 3"/><path d="M3 19l2 2"/></svg>`,
  };

  const PET_COOLDOWN_MS = 10000;
  const PET_REWARD_COINS = 10;
  const PET_REWARD_XP = 8;

  const SANCTUARY_MILESTONES = [
    {
      id: 'first_friend',
      title: 'First Friend',
      desc: 'Hatch your first sanctuary creature',
      coins: 30,
      xp: 15,
      check: (stats) => ({ done: stats.hatched >= 1, cur: Math.min(1, stats.hatched), target: 1 }),
    },
    {
      id: 'legendary_keeper',
      title: 'Legend Keeper',
      desc: 'Hatch any Legendary creature',
      coins: 120,
      xp: 45,
      check: (stats) => ({
        done: (stats.legendaryHatched || 0) >= 1,
        cur: Math.min(1, stats.legendaryHatched || 0),
        target: 1,
      }),
    },
    {
      id: 'island_explorer',
      title: 'Island Explorer',
      desc: 'Discover all wild creatures on the island',
      coins: 80,
      xp: 35,
      check: (stats) => ({ done: stats.discovered >= stats.total, cur: Math.min(stats.total, stats.discovered), target: stats.total }),
    },
    {
      id: 'full_sanctuary',
      title: 'Full Sanctuary',
      desc: 'Hatch every Sunmeadow creature',
      coins: 250,
      xp: 80,
      check: (stats) => ({ done: stats.hatched >= stats.total, cur: Math.min(stats.total, stats.hatched), target: stats.total }),
    },
  ];

  const CATEGORY_TABS = [
    { id: 'all', label: 'All' },
    { id: 'classic', label: 'Classic' },
    { id: 'rare', label: 'Rare' },
    { id: 'epic', label: 'Epic' },
    { id: 'legendary', label: 'Legendary' },
  ];

  function matchesCategory(creature, catId) {
    if (!catId || catId === 'all') return true;
    const key = (creature && creature.rarityKey) || '';
    if (catId === 'classic') return key === 'classic' || key === 'common';
    return key === catId;
  }

  function getBondInfo(petCount) {
    const count = Math.max(0, petCount || 0);
    if (count >= 10) return { tier: 'Soulbound', pct: 100, next: null };
    if (count >= 6) return { tier: 'Devoted', pct: ((count - 6) / 4) * 100, next: 10 };
    if (count >= 3) return { tier: 'Friendly', pct: ((count - 3) / 3) * 100, next: 6 };
    return { tier: 'Newborn', pct: (count / 3) * 100, next: 3 };
  }

  function creatureSvg(id) {
    if (id === 'fernpip') {
      return `<svg viewBox="0 0 88 88" class="creature-portrait-svg"><defs><radialGradient id="cp_fp" cx="38%" cy="30%" r="70%"><stop offset="0%" stop-color="#EEFFAD"/><stop offset="60%" stop-color="#8FD150"/><stop offset="100%" stop-color="#4B963B"/></radialGradient></defs><g transform="translate(44,44)"><g fill="#F07BAE" stroke="#4B1F36" stroke-width="2.2"><ellipse cx="0" cy="-24" rx="9" ry="15"/><ellipse cx="17" cy="-17" rx="9" ry="15" transform="rotate(45 17 -17)"/><ellipse cx="24" cy="0" rx="9" ry="15" transform="rotate(90 24 0)"/><ellipse cx="17" cy="17" rx="9" ry="15" transform="rotate(135 17 17)"/><ellipse cx="0" cy="24" rx="9" ry="15"/><ellipse cx="-17" cy="17" rx="9" ry="15" transform="rotate(-135 -17 17)"/><ellipse cx="-24" cy="0" rx="9" ry="15" transform="rotate(90 -24 0)"/><ellipse cx="-17" cy="-17" rx="9" ry="15" transform="rotate(-45 -17 -17)"/></g><ellipse cx="-5" cy="-26" rx="9" ry="5" transform="rotate(-24 -5 -26)" fill="#6DC44A" stroke="#243C1B" stroke-width="2.4"/><circle cx="0" cy="0" r="21" fill="url(#cp_fp)" stroke="#243C1B" stroke-width="3"/><circle cx="-7" cy="-2" r="4" fill="#231D19"/><circle cx="8" cy="-2" r="4" fill="#231D19"/><circle cx="-8.2" cy="-3.5" r="1.4" fill="#FFF"/><circle cx="6.8" cy="-3.5" r="1.4" fill="#FFF"/><ellipse cx="-12" cy="5" rx="4" ry="2.4" fill="rgba(242,118,152,0.5)"/><ellipse cx="13" cy="5" rx="4" ry="2.4" fill="rgba(242,118,152,0.5)"/><path d="M-4 6Q1 11 6 6" fill="none" stroke="#2D3A1F" stroke-width="2.4" stroke-linecap="round"/></g></svg>`;
    }
    if (id === 'pebblepup') {
      return `<svg viewBox="0 0 88 88" class="creature-portrait-svg"><defs><radialGradient id="cp_pp" cx="38%" cy="30%" r="70%"><stop offset="0%" stop-color="#E4ECE2"/><stop offset="65%" stop-color="#98AA9D"/><stop offset="100%" stop-color="#5E7065"/></radialGradient></defs><g transform="translate(44,48)"><ellipse cx="-22" cy="0" rx="10" ry="16" transform="rotate(20 -22 0)" fill="#708276" stroke="#26312A" stroke-width="2.6"/><ellipse cx="22" cy="0" rx="10" ry="16" transform="rotate(-20 22 0)" fill="#708276" stroke="#26312A" stroke-width="2.6"/><ellipse cx="0" cy="-2" rx="22" ry="19" fill="url(#cp_pp)" stroke="#26312A" stroke-width="3"/><ellipse cx="-6" cy="-21" rx="9" ry="5" transform="rotate(-20 -6 -21)" fill="#73BE5E" stroke="#243C1B" stroke-width="2.2"/><ellipse cx="7" cy="-20" rx="7" ry="4.5" transform="rotate(22 7 -20)" fill="#8AD170" stroke="#243C1B" stroke-width="2.2"/><ellipse cx="0" cy="8" rx="12" ry="7.5" fill="#EDF2E8"/><circle cx="-8.5" cy="-3" r="4.2" fill="#232924"/><circle cx="8.5" cy="-3" r="4.2" fill="#232924"/><circle cx="-9.8" cy="-4.5" r="1.4" fill="#FFF"/><circle cx="7.2" cy="-4.5" r="1.4" fill="#FFF"/><ellipse cx="0" cy="5.5" rx="4.5" ry="3.2" fill="#303830"/></g></svg>`;
    }
    if (id === 'bramblefox') {
      return `<svg viewBox="0 0 88 88" class="creature-portrait-svg"><defs><radialGradient id="cp_bf" cx="40%" cy="30%" r="70%"><stop offset="0%" stop-color="#FFCA72"/><stop offset="60%" stop-color="#EF723C"/><stop offset="100%" stop-color="#B13B22"/></radialGradient></defs><g transform="translate(44,48)"><path d="M-19-8L-26-34L-4-16Z" fill="#D9562F" stroke="#331A12" stroke-width="2.6"/><path d="M-26-34L-21-22L-13-22Z" fill="#FFE070"/><path d="M19-8L26-34L4-16Z" fill="#D9562F" stroke="#331A12" stroke-width="2.6"/><path d="M26-34L21-22L13-22Z" fill="#FFE070"/><path d="M-4-20L-9-38M-7-29L-1-34M4-20L9-38M7-29L1-34" stroke="#E5AE58" stroke-width="3" stroke-linecap="round"/><path d="M-22 10Q0 30 22 10L16 20Q0 34-16 20Z" fill="#FFF2D6" stroke="#4B2A1A" stroke-width="2.4"/><ellipse cx="0" cy="-1" rx="22" ry="18" fill="url(#cp_bf)" stroke="#331A12" stroke-width="3"/><ellipse cx="0" cy="8" rx="13" ry="8.5" fill="#FFF2D6"/><circle cx="0" cy="6" r="4" fill="#2B1B14"/><circle cx="-9" cy="-4" r="4.4" fill="#2B1A12"/><circle cx="9" cy="-4" r="4.4" fill="#2B1A12"/><circle cx="-9" cy="-3.5" r="2.2" fill="#FFE46B"/><circle cx="9" cy="-3.5" r="2.2" fill="#FFE46B"/><circle cx="-10.2" cy="-5.2" r="1.2" fill="#FFF"/><circle cx="7.8" cy="-5.2" r="1.2" fill="#FFF"/></g></svg>`;
    }
    if (id === 'rippleotter') {
      return `<svg viewBox="0 0 88 88" class="creature-portrait-svg"><defs><radialGradient id="cp_ro" cx="38%" cy="28%" r="70%"><stop offset="0%" stop-color="#B0F8FF"/><stop offset="55%" stop-color="#3DB3C6"/><stop offset="100%" stop-color="#1D677B"/></radialGradient></defs><g transform="translate(44,48)"><circle cx="-19" cy="-16" r="7.5" fill="#2A8A9D" stroke="#153E49" stroke-width="2.6"/><circle cx="19" cy="-16" r="7.5" fill="#2A8A9D" stroke="#153E49" stroke-width="2.6"/><ellipse cx="0" cy="0" rx="23" ry="18.5" fill="url(#cp_ro)" stroke="#153E49" stroke-width="3"/><ellipse cx="0" cy="7.5" rx="14.5" ry="9" fill="#E8FCFF"/><circle cx="0" cy="24" r="6" fill="#FFF7D6" stroke="#366E84" stroke-width="2.2"/><circle cx="-9" cy="-4" r="4" fill="#172A32"/><circle cx="9" cy="-4" r="4" fill="#172A32"/><circle cx="-10.2" cy="-5.5" r="1.3" fill="#FFF"/><circle cx="7.8" cy="-5.5" r="1.3" fill="#FFF"/><ellipse cx="0" cy="4.5" rx="4.2" ry="3" fill="#1D4452"/><path d="M-4 9Q0 12 4 9" fill="none" stroke="#1D4452" stroke-width="2.1" stroke-linecap="round"/></g></svg>`;
    }
    if (id === 'amberowl') {
      return `<svg viewBox="0 0 88 88" class="creature-portrait-svg"><defs><radialGradient id="cp_ao" cx="38%" cy="28%" r="70%"><stop offset="0%" stop-color="#FFC28A"/><stop offset="55%" stop-color="#D45750"/><stop offset="100%" stop-color="#6B2230"/></radialGradient></defs><g transform="translate(44,48)"><path d="M-19-8L-26-34L-5-18Z" fill="#FFC46E" stroke="#38131E" stroke-width="2.6"/><path d="M19-8L26-34L5-18Z" fill="#FFC46E" stroke="#38131E" stroke-width="2.6"/><ellipse cx="0" cy="2" rx="22" ry="20" fill="url(#cp_ao)" stroke="#38131E" stroke-width="3"/><ellipse cx="-8" cy="-2" rx="9" ry="9.5" fill="#FFECC8" stroke="#8C362E" stroke-width="1.8"/><ellipse cx="8" cy="-2" rx="9" ry="9.5" fill="#FFECC8" stroke="#8C362E" stroke-width="1.8"/><circle cx="-8" cy="-2" r="4.6" fill="#2A1419"/><circle cx="8" cy="-2" r="4.6" fill="#2A1419"/><circle cx="-8" cy="-2" r="2.2" fill="#FFDC62"/><circle cx="8" cy="-2" r="2.2" fill="#FFDC62"/><path d="M-4 4L4 4L0 11Z" fill="#F2982E" stroke="#4D240B" stroke-width="1.8"/></g></svg>`;
    }
    if (id === 'solarisstag') {
      return `<svg viewBox="0 0 88 88" class="creature-portrait-svg"><defs><radialGradient id="cp_ss" cx="40%" cy="28%" r="72%"><stop offset="0%" stop-color="#FFFCE0"/><stop offset="55%" stop-color="#F2B83E"/><stop offset="100%" stop-color="#9A5B10"/></radialGradient></defs><g transform="translate(44,50)"><path d="M-11-16L-20-38M-15-26L-26-30M-16-28L-9-36M11-16L20-38M15-26L26-30M16-28L9-36" stroke="#FFE478" stroke-width="4" stroke-linecap="round"/><circle cx="0" cy="-29" r="6" fill="#FFF9C8" stroke="#9A610C" stroke-width="2"/><ellipse cx="-19" cy="-10" rx="8" ry="4.5" transform="rotate(-24 -19 -10)" fill="#7AD462" stroke="#2D4A1E" stroke-width="2"/><ellipse cx="19" cy="-10" rx="8" ry="4.5" transform="rotate(24 19 -10)" fill="#7AD462" stroke="#2D4A1E" stroke-width="2"/><ellipse cx="0" cy="-1" rx="20" ry="18" fill="url(#cp_ss)" stroke="#523009" stroke-width="3"/><ellipse cx="0" cy="8" rx="11" ry="7" fill="#FFF6D6"/><circle cx="-7.5" cy="-3" r="3.6" fill="#362008"/><circle cx="7.5" cy="-3" r="3.6" fill="#362008"/><circle cx="-8.6" cy="-4.3" r="1.3" fill="#FFF"/><circle cx="6.4" cy="-4.3" r="1.3" fill="#FFF"/><ellipse cx="0" cy="6" rx="3.4" ry="2.4" fill="#4A2A0A"/></g></svg>`;
    }
    if (id === 'astralkirin') {
      return `<svg viewBox="0 0 88 88" class="creature-portrait-svg"><defs><radialGradient id="cp_ak" cx="38%" cy="26%" r="72%"><stop offset="0%" stop-color="#FFFFFF"/><stop offset="48%" stop-color="#96BCFF"/><stop offset="100%" stop-color="#3540A6"/></radialGradient></defs><g transform="translate(44,50)"><ellipse cx="0" cy="-29" rx="20" ry="5.5" fill="none" stroke="#FFE488" stroke-width="3"/><path d="M-4-16L0-40L6-16Z" fill="#FFF4B8" stroke="#6E5212" stroke-width="2"/><circle cx="-16" cy="-10" r="8" fill="#FFE68C" stroke="#5A3E0C" stroke-width="2"/><circle cx="16" cy="-10" r="8" fill="#FFE68C" stroke="#5A3E0C" stroke-width="2"/><ellipse cx="0" cy="0" rx="21" ry="18" fill="url(#cp_ak)" stroke="#1D235C" stroke-width="3"/><ellipse cx="0" cy="8" rx="12" ry="7" fill="#EDF3FF"/><circle cx="-8" cy="-3" r="4" fill="#1C2254"/><circle cx="8" cy="-3" r="4" fill="#1C2254"/><circle cx="-8" cy="-3" r="2" fill="#8CF6FF"/><circle cx="8" cy="-3" r="2" fill="#8CF6FF"/><circle cx="-9.2" cy="-4.4" r="1.1" fill="#FFF"/><circle cx="6.8" cy="-4.4" r="1.1" fill="#FFF"/></g></svg>`;
    }
    return `<svg viewBox="0 0 88 88" class="creature-portrait-svg"><defs><radialGradient id="cp_tl" cx="38%" cy="28%" r="70%"><stop offset="0%" stop-color="#D2D7FF"/><stop offset="55%" stop-color="#807BE8"/><stop offset="100%" stop-color="#443E94"/></radialGradient></defs><g transform="translate(44,48)"><path d="M-24 6L-32 22L-14 24L0 18L14 24L32 22L24 6Z" fill="#4B459E" stroke="#1E1B44" stroke-width="2.6"/><path d="M-20-8L-25-35L-4-16Z" fill="#6E68D8" stroke="#221E4D" stroke-width="2.6"/><path d="M-25-35L-21-22L-13-22Z" fill="#7DF0FF"/><path d="M20-8L25-35L4-16Z" fill="#6E68D8" stroke="#221E4D" stroke-width="2.6"/><path d="M25-35L21-22L13-22Z" fill="#7DF0FF"/><path d="M0-28L5-18L0-12L-5-18Z" fill="#8CF3FF" stroke="#223070" stroke-width="1.8"/><ellipse cx="0" cy="0" rx="23" ry="18.5" fill="url(#cp_tl)" stroke="#221E4D" stroke-width="3"/><ellipse cx="0" cy="8" rx="13" ry="7.8" fill="#E8EDFF"/><circle cx="0" cy="5.5" r="3.6" fill="#332C5E"/><ellipse cx="-9.5" cy="-3.5" rx="4.8" ry="3.8" transform="rotate(-10 -9.5 -3.5)" fill="#1D223C"/><ellipse cx="9.5" cy="-3.5" rx="4.8" ry="3.8" transform="rotate(10 9.5 -3.5)" fill="#1D223C"/><circle cx="-9.5" cy="-3.2" r="2.2" fill="#7AF3FF"/><circle cx="9.5" cy="-3.2" r="2.2" fill="#7AF3FF"/><circle cx="-10.8" cy="-4.8" r="1.1" fill="#FFF"/><circle cx="8.2" cy="-4.8" r="1.1" fill="#FFF"/></g></svg>`;
  }

  function eggSvg(tint) {
    if (tint === 'emerald') {
      return `<svg viewBox="0 0 48 56" class="egg-art"><defs><radialGradient id="eg_em" cx="35%" cy="30%" r="70%"><stop offset="0%" stop-color="#D7FFB4"/><stop offset="55%" stop-color="#45BE77"/><stop offset="100%" stop-color="#1B6D47"/></radialGradient></defs><path d="M24 4C35 4 42 21 40 36C38 48 31 52 24 52C17 52 10 48 8 36C6 21 13 4 24 4Z" fill="url(#eg_em)" stroke="#243025" stroke-width="3"/><path d="M12 30Q24 20 36 32M13 40Q24 32 35 42" fill="none" stroke="#F8E28A" stroke-width="3" stroke-linecap="round"/><ellipse cx="17" cy="18" rx="4" ry="8" transform="rotate(14 17 18)" fill="rgba(255,255,255,0.42)"/></svg>`;
    }
    if (tint === 'sage') {
      return `<svg viewBox="0 0 48 56" class="egg-art"><defs><radialGradient id="eg_sg" cx="35%" cy="30%" r="70%"><stop offset="0%" stop-color="#EAF5E4"/><stop offset="55%" stop-color="#87AD88"/><stop offset="100%" stop-color="#48664C"/></radialGradient></defs><path d="M24 4C35 4 42 21 40 36C38 48 31 52 24 52C17 52 10 48 8 36C6 21 13 4 24 4Z" fill="url(#eg_sg)" stroke="#2A342B" stroke-width="3"/><ellipse cx="18" cy="30" rx="5.5" ry="3.8" fill="#5D7D5C"/><ellipse cx="30" cy="39" rx="5" ry="3.2" fill="#5D7D5C"/><ellipse cx="26" cy="16" rx="6" ry="3" transform="rotate(-24 26 16)" fill="#B8E89A"/></svg>`;
    }
    if (tint === 'amber') {
      return `<svg viewBox="0 0 48 56" class="egg-art"><defs><radialGradient id="eg_am" cx="35%" cy="30%" r="70%"><stop offset="0%" stop-color="#FFF2AE"/><stop offset="52%" stop-color="#F27D49"/><stop offset="100%" stop-color="#A83626"/></radialGradient></defs><path d="M24 4C35 4 42 21 40 36C38 48 31 52 24 52C17 52 10 48 8 36C6 21 13 4 24 4Z" fill="url(#eg_am)" stroke="#382018" stroke-width="3"/><path d="M10 46Q17 24 24 36Q31 20 38 46Z" fill="#FFE68A"/><circle cx="24" cy="20" r="5" fill="#FFB35C"/><ellipse cx="17" cy="18" rx="4" ry="8" transform="rotate(14 17 18)" fill="rgba(255,255,255,0.4)"/></svg>`;
    }
    if (tint === 'aqua') {
      return `<svg viewBox="0 0 48 56" class="egg-art"><defs><radialGradient id="eg_aq" cx="35%" cy="30%" r="70%"><stop offset="0%" stop-color="#DCFAFF"/><stop offset="52%" stop-color="#3BB5C9"/><stop offset="100%" stop-color="#19647A"/></radialGradient></defs><path d="M24 4C35 4 42 21 40 36C38 48 31 52 24 52C17 52 10 48 8 36C6 21 13 4 24 4Z" fill="url(#eg_aq)" stroke="#173842" stroke-width="3"/><path d="M9 30Q16 23 24 30T39 30M10 40Q17 33 24 40T38 40" fill="none" stroke="#C9FAFF" stroke-width="2.8" stroke-linecap="round"/><ellipse cx="17" cy="18" rx="4" ry="8" transform="rotate(14 17 18)" fill="rgba(255,255,255,0.42)"/></svg>`;
    }
    if (tint === 'crimson') {
      return `<svg viewBox="0 0 48 56" class="egg-art"><defs><radialGradient id="eg_cr" cx="35%" cy="30%" r="70%"><stop offset="0%" stop-color="#FFD8B8"/><stop offset="52%" stop-color="#CF5B56"/><stop offset="100%" stop-color="#6A2434"/></radialGradient></defs><path d="M24 4C35 4 42 21 40 36C38 48 31 52 24 52C17 52 10 48 8 36C6 21 13 4 24 4Z" fill="url(#eg_cr)" stroke="#381622" stroke-width="3"/><path d="M12 40Q24 22 36 40M14 24Q24 14 34 24" fill="none" stroke="#FFD396" stroke-width="2.8" stroke-linecap="round"/><ellipse cx="17" cy="18" rx="4" ry="8" transform="rotate(14 17 18)" fill="rgba(255,255,255,0.38)"/></svg>`;
    }
    if (tint === 'gold') {
      return `<svg viewBox="0 0 48 56" class="egg-art"><defs><radialGradient id="eg_gd" cx="35%" cy="30%" r="70%"><stop offset="0%" stop-color="#FFFCE0"/><stop offset="52%" stop-color="#F2BC38"/><stop offset="100%" stop-color="#9A5C0C"/></radialGradient></defs><path d="M24 4C35 4 42 21 40 36C38 48 31 52 24 52C17 52 10 48 8 36C6 21 13 4 24 4Z" fill="url(#eg_gd)" stroke="#543208" stroke-width="3"/><ellipse cx="24" cy="30" rx="11" ry="15" fill="none" stroke="#FFF9D4" stroke-width="2.8"/><circle cx="24" cy="23" r="4.5" fill="#FFFFFF"/><ellipse cx="16" cy="17" rx="3.8" ry="7.5" transform="rotate(14 16 17)" fill="rgba(255,255,255,0.48)"/></svg>`;
    }
    if (tint === 'celestial') {
      return `<svg viewBox="0 0 48 56" class="egg-art"><defs><radialGradient id="eg_cl" cx="35%" cy="30%" r="70%"><stop offset="0%" stop-color="#FFFFFF"/><stop offset="48%" stop-color="#7BA4FF"/><stop offset="100%" stop-color="#282870"/></radialGradient></defs><path d="M24 4C35 4 42 21 40 36C38 48 31 52 24 52C17 52 10 48 8 36C6 21 13 4 24 4Z" fill="url(#eg_cl)" stroke="#1D2056" stroke-width="3"/><ellipse cx="24" cy="30" rx="14" ry="5.5" transform="rotate(-18 24 30)" fill="none" stroke="#FFE488" stroke-width="2.4"/><circle cx="17" cy="21" r="2.2" fill="#FFF8CC"/><circle cx="30" cy="37" r="2.4" fill="#FFF8CC"/><circle cx="25" cy="14" r="1.8" fill="#FFFFFF"/></svg>`;
    }
    return `<svg viewBox="0 0 48 56" class="egg-art"><defs><radialGradient id="eg_vi" cx="35%" cy="30%" r="70%"><stop offset="0%" stop-color="#EDF6FF"/><stop offset="52%" stop-color="#7696F2"/><stop offset="100%" stop-color="#3E439B"/></radialGradient></defs><path d="M24 4C35 4 42 21 40 36C38 48 31 52 24 52C17 52 10 48 8 36C6 21 13 4 24 4Z" fill="url(#eg_vi)" stroke="#232548" stroke-width="3"/><path d="M10 26L19 32L25 20L32 29L39 24" fill="none" stroke="#BDF0FF" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><circle cx="19" cy="40" r="2.6" fill="#FFFFFF"/><circle cx="30" cy="42" r="2.2" fill="#FFFFFF"/><ellipse cx="17" cy="18" rx="4" ry="8" transform="rotate(14 17 18)" fill="rgba(255,255,255,0.45)"/></svg>`;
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
    const sanctuaryBtn = document.getElementById('sanctuary-btn');
    const sanctuaryBadge = document.getElementById('sanctuary-badge');
    const menuClose = document.getElementById('menu-close');
    const soundBtn = document.getElementById('sound-btn');
    const recenterBtn = document.getElementById('recenter-btn');
    const toggleTouchBtn = document.getElementById('toggle-touch-btn');
    const toggleSoundMenuBtn = document.getElementById('toggle-sound-menu-btn');
    const zoomInBtn = document.getElementById('zoom-in-btn');
    const zoomOutBtn = document.getElementById('zoom-out-btn');
    const resetPosBtn = document.getElementById('reset-pos-btn');
    const timeModeBtn = document.getElementById('time-mode-btn');
    const openTasksBtn = document.getElementById('open-tasks-btn');
    const openArenaBtn = document.getElementById('open-arena-btn');
    const resetSaveBtn = document.getElementById('reset-save-btn');
    const toastEl = document.getElementById('toast');

    let activeModal = null; // 'inspect' | 'menu' | 'sanctuary' | 'shop' | 'house' | 'tasks' | 'arena' | null
    let lastFocusedEl = null;
    let toastTimer = null;
    let eggTickTimer = null;
    let creatureTickTimer = null;
    let hatchRevealTimer = null;
    let resetConfirmTimer = null;
    let resetConfirmArmed = false;
    let activeIncubatorTarget = null;
    let activeCreatureTarget = null;
    let lastOpenedFromSanctuary = false;
    let sanctuaryFilter = 'all';
    let sanctuaryCategory = 'all';
    let lastRenderedEggKey = '';

    const economy = global.PHEconomy || null;
    const panels = global.PHPanels && economy ? global.PHPanels.createPanels(economy, save, audio) : null;
    const battle = global.PHBattle || null;
    const battleUI = global.PHBattleUI && battle ? global.PHBattleUI.createBattleUI(battle, economy, save, audio) : null;

    function getIncStats() {
      const lv = save && save.getUpgradeLevel ? save.getUpgradeLevel('incubator') : 1;
      return economy ? economy.getIncubatorStats(lv) : { speedMult: 1.0, warmSeconds: 10, hatchBonusMult: 1.0 };
    }

    function getEggDurationMs(egg) {
      return Math.max(4000, Math.round(egg.hatchSeconds * 1000 * getIncStats().speedMult));
    }

    function stopEggTimers() {
      if (eggTickTimer) {
        clearInterval(eggTickTimer);
        eggTickTimer = null;
      }
      if (hatchRevealTimer) {
        clearTimeout(hatchRevealTimer);
        hatchRevealTimer = null;
      }
    }

    function syncHudProfile() {
      const profile = save ? save.get().profile : config.HUD_INITIAL;
      hudName.textContent = profile.playerName;
      hudLevel.textContent = `LV ${profile.level}`;
      hudXp.style.width = `${Math.max(0, Math.min(100, profile.xpPercent))}%`;
      hudCoins.textContent = String(profile.coins);
    }

    function getEffectiveEggState(egg, nowMs) {
      if (!save) return { status: 'idle', startedAt: 0, hatchAt: 0 };
      if (save.isCreatureHatched && save.isCreatureHatched(egg.speciesId)) {
        return { status: 'hatched', startedAt: 0, hatchAt: 0 };
      }
      const st = save.getEggState(egg.id);
      if (!st) return { status: 'idle', startedAt: 0, hatchAt: 0 };
      if (st.status === 'incubating' && nowMs >= st.hatchAt) {
        const promoted = { status: 'ready', startedAt: st.startedAt, hatchAt: st.hatchAt };
        save.setEggState(egg.id, promoted);
        return promoted;
      }
      return st;
    }

    function formatRemaining(ms) {
      const secs = Math.max(0, Math.ceil(ms / 1000));
      if (secs >= 60) {
        const m = Math.floor(secs / 60);
        const s = secs % 60;
        return `${m}m ${s < 10 ? '0' : ''}${s}s`;
      }
      return `${secs}s`;
    }

    function getSanctuaryStats() {
      const list = callbacks.getAllCreatures ? callbacks.getAllCreatures() : [];
      const total = list.length || 8;
      let hatched = 0;
      let discovered = 0;
      let legendaryHatched = 0;
      for (let i = 0; i < list.length; i++) {
        const c = list[i];
        const isHatched = !!(save && save.isCreatureHatched && save.isCreatureHatched(c.id));
        if (isHatched) {
          hatched += 1;
          if (c.rarityKey === 'legendary') legendaryHatched += 1;
        }
        if (save && save.isCreatureDiscovered && save.isCreatureDiscovered(c.id)) discovered += 1;
      }
      const stats = { hatched, discovered, total, legendaryHatched };
      let claimable = 0;
      for (let i = 0; i < SANCTUARY_MILESTONES.length; i++) {
        const m = SANCTUARY_MILESTONES[i];
        const claimed = save && save.hasClaimedMilestone && save.hasClaimedMilestone(m.id);
        if (!claimed && m.check(stats).done) claimable += 1;
      }
      const eggStates = callbacks.getEggStates ? callbacks.getEggStates() : null;
      const eggsReady = eggStates
        ? Object.keys(eggStates).filter((k) => eggStates[k] === 'ready').length
        : 0;
      return { hatched, discovered, total, legendaryHatched, claimable, eggsReady };
    }

    function syncSanctuaryBadge() {
      if (!sanctuaryBadge) return;
      const stats = getSanctuaryStats();
      const taskAlerts =
        save && save.getClaimableTaskCount && economy && economy.DAILY_TASKS
          ? save.getClaimableTaskCount(economy.DAILY_TASKS)
          : 0;
      const alerts = stats.claimable + stats.eggsReady + taskAlerts;
      if (alerts > 0) {
        sanctuaryBadge.textContent = '!';
        sanctuaryBadge.classList.add('has-alert');
      } else {
        sanctuaryBadge.textContent = `${stats.hatched}/${stats.total}`;
        sanctuaryBadge.classList.remove('has-alert');
      }
    }

    function syncTimeModeButton() {
      if (!timeModeBtn || !save || !save.getTimeMode || !economy) return;
      const mode = save.getTimeMode();
      const label = (economy.TIME_MODE_LABELS && economy.TIME_MODE_LABELS[mode]) || 'Auto';
      timeModeBtn.textContent = `Time: ${label}`;
    }

    function disarmResetButton() {
      resetConfirmArmed = false;
      if (resetConfirmTimer) {
        clearTimeout(resetConfirmTimer);
        resetConfirmTimer = null;
      }
      if (resetSaveBtn) {
        resetSaveBtn.textContent = 'Reset Progress';
        resetSaveBtn.classList.remove('is-confirm');
      }
    }

    syncHudProfile();
    syncSanctuaryBadge();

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

    function setNearbyTarget(target, overrideLabel) {
      if (target) {
        const displayLabel = overrideLabel || target.promptLabel || 'Interact';
        interactBtn.classList.add('ready');
        interactBtn.removeAttribute('disabled');
        interactLabel.textContent = displayLabel.toUpperCase();
        interactBtn.setAttribute('aria-label', displayLabel);
      } else {
        interactBtn.classList.remove('ready');
        interactBtn.setAttribute('disabled', 'disabled');
        interactLabel.textContent = 'INTERACT';
        interactBtn.setAttribute('aria-label', 'Interact with nearby object');
      }
    }

    function renderIncubatorView(target, silent) {
      activeIncubatorTarget = target;
      const now = Date.now();
      const states = target.eggs.map((egg) => getEffectiveEggState(egg, now));
      const hatchedCount = states.filter((s) => s.status === 'hatched').length;
      const readyCount = states.filter((s) => s.status === 'ready').length;

      const incLv = save && save.getUpgradeLevel ? save.getUpgradeLevel('incubator') : 1;
      const incStats = getIncStats();
      const embers = save && save.getResourceCount ? save.getResourceCount('hearth_ember') : 0;

      modalBadge.className = readyCount > 0 ? 'modal-badge badge-ready' : 'modal-badge';
      modalIcon.className = 'modal-icon-box';
      modalBadge.textContent =
        readyCount > 0 ? `${readyCount} EGG${readyCount > 1 ? 'S' : ''} READY!` : `${hatchedCount} / ${target.eggs.length} HATCHED • LV ${incLv}`;
      modalIcon.innerHTML = ICON_SVGS[target.icon] || ICON_SVGS.incubator;
      modalTitle.textContent = target.title;
      modalSubtitle.textContent = target.subtitle || '';

      let html = `<p class="modal-desc">${target.description.replace(/\n/g, '<br>')}</p><div class="egg-grid">`;
      target.eggs.forEach((egg, idx) => {
        const st = states[idx];
        const status = st.status;
        const scaledSecs = Math.round(getEggDurationMs(egg) / 1000);
        const scaledCoins = Math.round(egg.rewardCoins * incStats.hatchBonusMult);
        const scaledXp = Math.round(egg.rewardXp * incStats.hatchBonusMult);
        if (status === 'hatched') {
          const creature = callbacks.getCreatureById ? callbacks.getCreatureById(egg.speciesId) : null;
          const speciesName = creature ? creature.name : egg.name;
          html += `
            <div class="egg-card egg-${egg.tint} is-hatched">
              <div class="egg-card-art">${creatureSvg(egg.speciesId)}</div>
              <span class="egg-status-pill status-hatched">HATCHED</span>
              <div class="egg-name">${speciesName}</div>
              <div class="egg-note">${egg.rarity}</div>
              <button class="egg-action-btn btn-meet" type="button" data-egg-action="meet" data-egg-id="${egg.id}">Meet</button>
            </div>`;
        } else if (status === 'ready') {
          html += `
            <div class="egg-card egg-${egg.tint} is-ready">
              <div class="egg-card-art egg-wobble-fast">${eggSvg(egg.tint)}</div>
              <span class="egg-status-pill status-ready">READY!</span>
              <div class="egg-name">${egg.name}</div>
              <div class="egg-note">+${scaledCoins}g • +${scaledXp}% XP</div>
              <button class="egg-action-btn btn-hatch" type="button" data-egg-action="hatch" data-egg-id="${egg.id}">Hatch!</button>
            </div>`;
        } else if (status === 'incubating') {
          const totalMs = Math.max(1000, getEggDurationMs(egg));
          const remMs = Math.max(0, st.hatchAt - now);
          const pct = Math.max(0, Math.min(100, ((totalMs - remMs) / totalMs) * 100));
          html += `
            <div class="egg-card egg-${egg.tint} is-incubating">
              <div class="egg-card-art egg-wobble-slow">${eggSvg(egg.tint)}</div>
              <span class="egg-status-pill status-incubating" data-egg-timer="${egg.id}">${formatRemaining(remMs)}</span>
              <div class="egg-name">${egg.name}</div>
              <div class="egg-progress"><div class="egg-progress-fill fill-${egg.tint}" data-egg-bar="${egg.id}" style="width:${pct.toFixed(1)}%"></div></div>
              <button class="egg-action-btn btn-warm" type="button" data-egg-action="warm" data-egg-id="${egg.id}">Warm -${incStats.warmSeconds}s</button>
              ${embers > 0 ? `<button class="egg-action-btn btn-ember" type="button" data-egg-action="ember" data-egg-id="${egg.id}">Ember -20s (${embers})</button>` : ''}
            </div>`;
        } else {
          html += `
            <div class="egg-card egg-${egg.tint}">
              <div class="egg-card-art">${eggSvg(egg.tint)}</div>
              <span class="egg-status-pill status-idle">${scaledSecs}s</span>
              <div class="egg-name">${egg.name}</div>
              <div class="egg-note">${egg.rarity}</div>
              <button class="egg-action-btn btn-incubate" type="button" data-egg-action="incubate" data-egg-id="${egg.id}">Incubate</button>
            </div>`;
        }
      });
      html += `</div>`;
      html += `<div class="detail-list">
        <div class="detail-row"><span>Sanctuary Progress</span><strong>${hatchedCount} of ${target.eggs.length} Eggs Hatched</strong></div>
        <div class="detail-row"><span>Hatchery Speed</span><strong>${incStats.speedMult < 1 ? `${Math.round((1 - incStats.speedMult) * 100)}% Faster (LV ${incLv})` : 'Standard (LV 1)'}</strong></div>
      </div>`;
      if (panels) {
        html += `<div class="sanctuary-footer" style="margin-top:10px">
          <button class="menu-action-btn" type="button" data-panel-action="open-shop" data-tab="upgrades">Upgrade Hatchery</button>
          <button class="menu-action-btn" type="button" data-sanctuary-action="open-sanctuary">Sanctuary</button>
        </div>`;
      }

      modalBody.innerHTML = html;
      lastRenderedEggKey = states.map((s) => s.status).join('|');
      if (!silent) audio.playEggChime();

      if (eggTickTimer) clearInterval(eggTickTimer);
      const anyIncubating = states.some((s) => s.status === 'incubating');
      if (anyIncubating) {
        eggTickTimer = setInterval(() => {
          if (activeModal !== 'inspect' || !activeIncubatorTarget) {
            stopEggTimers();
            return;
          }
          const tNow = Date.now();
          let changed = false;
          for (let i = 0; i < target.eggs.length; i++) {
            const egg = target.eggs[i];
            const st = getEffectiveEggState(egg, tNow);
            if (st.status === 'incubating') {
              const totalMs = Math.max(1000, getEggDurationMs(egg));
              const remMs = Math.max(0, st.hatchAt - tNow);
              const pct = Math.max(0, Math.min(100, ((totalMs - remMs) / totalMs) * 100));
              const timerEl = modalBody.querySelector(`[data-egg-timer="${egg.id}"]`);
              const barEl = modalBody.querySelector(`[data-egg-bar="${egg.id}"]`);
              if (timerEl) timerEl.textContent = formatRemaining(remMs);
              if (barEl) barEl.style.width = `${pct.toFixed(1)}%`;
            } else {
              changed = true;
            }
          }
          const nextKey = target.eggs.map((e) => getEffectiveEggState(e, tNow).status).join('|');
          if (changed || nextKey !== lastRenderedEggKey) {
            if (callbacks.onEggStateChange) callbacks.onEggStateChange();
            renderIncubatorView(target, true);
          }
        }, 250);
      }
    }

    function openHatchCelebration(egg, target) {
      stopEggTimers();
      const creature = callbacks.getCreatureById ? callbacks.getCreatureById(egg.speciesId) : null;
      const speciesName = creature ? creature.name : egg.name;

      // Persist immediately so closing mid-animation never loses or duplicates rewards
      const newlyHatched = save ? save.recordHatchedCreature(egg.speciesId) : true;
      if (save) {
        save.setEggState(egg.id, { status: 'hatched', startedAt: 0, hatchAt: Date.now() });
      }
      const incStats = getIncStats();
      const hatchCoins = Math.round(egg.rewardCoins * incStats.hatchBonusMult);
      const hatchXp = Math.round(egg.rewardXp * incStats.hatchBonusMult);
      const reward =
        save && newlyHatched
          ? save.awardHatchReward(hatchCoins, hatchXp)
          : { coinsAdded: 0, xpAdded: 0, levelsGained: 0 };
      syncHudProfile();
      syncSanctuaryBadge();
      if (callbacks.onEggStateChange) callbacks.onEggStateChange();

      modalBadge.className = `modal-badge rarity-${egg.rarityKey}`;
      modalIcon.className = `modal-icon-box portrait-${egg.rarityKey}`;
      modalIcon.innerHTML = ICON_SVGS.incubator;
      modalBadge.textContent = 'HATCHING...';
      modalTitle.textContent = egg.name;
      modalSubtitle.textContent = 'Something is stirring inside!';

      modalBody.innerHTML = `
        <div class="hatch-stage">
          <div class="hatch-glow glow-${egg.rarityKey}"></div>
          <div class="hatch-egg-shake">${eggSvg(egg.tint)}</div>
          <p class="hatch-caption">Cracking open...</p>
        </div>`;
      audio.playHatchStart();

      hatchRevealTimer = setTimeout(() => {
        hatchRevealTimer = null;
        if (activeModal !== 'inspect') return;
        audio.playHatchFanfare();
        modalBadge.textContent = `${egg.rarity.toUpperCase()} • NEW HATCH!`;
        modalIcon.innerHTML = creatureSvg(egg.speciesId);
        modalTitle.textContent = speciesName;
        modalSubtitle.textContent = creature ? creature.species : 'Sanctuary Creature';

        const levelBanner =
          reward.levelsGained > 0
            ? `<div class="level-up-chip">LEVEL UP! LV ${save ? save.get().profile.level : ''}</div>`
            : '';

        modalBody.innerHTML = `
          <div class="hatch-stage hatch-revealed">
            <div class="hatch-confetti" aria-hidden="true">
              <span></span><span></span><span></span><span></span><span></span><span></span><span></span><span></span>
            </div>
            <div class="hatch-glow glow-${egg.rarityKey}"></div>
            <div class="hatch-reveal-art">${creatureSvg(egg.speciesId)}</div>
            <span class="rarity-pill pill-${egg.rarityKey}">${egg.rarity.toUpperCase()}</span>
            <p class="hatch-caption"><strong>${speciesName}</strong> joined your Sunmeadow journal!</p>
            ${levelBanner}
            <div class="reward-row">
              <span class="reward-chip">+${reward.coinsAdded} Coins</span>
              <span class="reward-chip reward-xp">+${reward.xpAdded}% XP</span>
            </div>
            <div class="hatch-actions">
              <button class="menu-action-btn" type="button" data-egg-action="back-nest">Back to Nest</button>
              <button class="menu-action-btn primary" type="button" data-egg-action="meet" data-egg-id="${egg.id}">Meet ${speciesName}</button>
            </div>
          </div>`;

        showToast(
          reward.levelsGained > 0
            ? `${speciesName} hatched! Level Up!`
            : `${speciesName} hatched! +${reward.coinsAdded} coins`
        );
      }, 620);
    }

    function getEggStatusForSpecies(speciesId) {
      const inc = callbacks.getIncubatorTarget ? callbacks.getIncubatorTarget() : null;
      const states = callbacks.getEggStates ? callbacks.getEggStates() : null;
      if (!inc || !inc.eggs || !states) return null;
      const egg = inc.eggs.find((item) => item.speciesId === speciesId);
      if (!egg) return null;
      return { egg, status: states[egg.id] || 'idle' };
    }

    function stopCreatureTimer() {
      if (creatureTickTimer) {
        clearInterval(creatureTickTimer);
        creatureTickTimer = null;
      }
    }

    function stopModalTimers() {
      stopEggTimers();
      stopCreatureTimer();
      if (battleUI && typeof battleUI.stopTimers === 'function') {
        battleUI.stopTimers();
      }
    }

    function captureFocusTrigger() {
      if (typeof document !== 'undefined' && document.activeElement && document.activeElement.tagName === 'BUTTON') {
        lastFocusedEl = document.activeElement;
      }
    }

    function restoreFocusTrigger() {
      const el = lastFocusedEl;
      lastFocusedEl = null;
      if (el && el.isConnected && typeof el.focus === 'function') {
        try {
          el.focus();
        } catch (e) {}
      }
    }

    function setBackdropState(mainOpen, menuOpen) {
      modalBackdrop.classList.toggle('open', !!mainOpen);
      modalBackdrop.setAttribute('aria-hidden', mainOpen ? 'false' : 'true');
      menuBackdrop.classList.toggle('open', !!menuOpen);
      menuBackdrop.setAttribute('aria-hidden', menuOpen ? 'false' : 'true');
    }

    function renderCreatureDetail(target, fromSanctuary) {
      stopModalTimers();
      activeIncubatorTarget = null;
      activeCreatureTarget = target;
      lastOpenedFromSanctuary = !!fromSanctuary;
      activeModal = 'inspect';
      setBackdropState(true, false);

      const isOwned = !!(save && save.isCreatureHatched && save.isCreatureHatched(target.id));
      const isDiscovered = isOwned || !!(save && save.isCreatureDiscovered && save.isCreatureDiscovered(target.id));

      // Stage 9 spoiler fix: keep undiscovered Sanctuary entries mysterious until seen or hatched
      if (!isOwned && !isDiscovered) {
        const eggInfo = getEggStatusForSpecies(target.id);
        const eggBtnLabel =
          eggInfo && eggInfo.status === 'ready'
            ? 'Hatch Ready Egg!'
            : eggInfo && eggInfo.status === 'incubating'
              ? 'Check Incubating Egg'
              : 'Visit Egg Hatchery';
        modalBadge.textContent = 'WILD SIGHTING';
        modalBadge.className = 'modal-badge';
        modalIcon.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M9.5 9.2a2.6 2.6 0 0 1 5 1c0 1.8-2.5 2.1-2.5 3.6"/><circle cx="12" cy="17.2" r="1" fill="currentColor" stroke="none"/></svg>`;
        modalIcon.className = 'modal-icon-box icon-mystery';
        modalTitle.textContent = 'Undiscovered Creature';
        modalSubtitle.textContent = 'Explore Sunmeadow Isle to reveal';

        const mysteryHtml = `
          <div class="creature-hero hero-mystery">
            <div class="sanctuary-card-art mystery-art">
              ${creatureSvg(target.id)}
              <span class="mystery-qmark" aria-hidden="true">?</span>
            </div>
            <div class="creature-hero-meta">
              <div class="creature-ownership-row">
                <span class="rarity-pill pill-mystery">UNKNOWN</span>
                <span class="sanctuary-state-pill">WILD</span>
              </div>
              <div class="creature-personality">Temperament Hidden</div>
              <div class="creature-habitat">Clue: ${target.habitat}</div>
            </div>
          </div>
          <p class="modal-desc">Approach this shy creature around <strong>${target.habitat}</strong> to record it in your Sanctuary Journal, or hatch a matching egg at the Egg Incubation Station.</p>
          <div class="creature-back-row">
            <button class="menu-action-btn primary" type="button" data-sanctuary-action="open-hatchery">${eggBtnLabel}</button>
          </div>
          <div class="creature-back-row">
            <button class="menu-action-btn" type="button" data-sanctuary-action="open-sanctuary">Sanctuary Journal</button>
          </div>`;
        modalBody.innerHTML = mysteryHtml;
        setBackdropState(true, false);
        return;
      }

      const isCompanion = !!(save && save.getActiveCompanion && save.getActiveCompanion() === target.id);
      const petCount = save && save.getPetCount ? save.getPetCount(target.id) : 0;
      const lastPetAt = save && save.getLastPetAt ? save.getLastPetAt(target.id) : 0;
      const onCooldown = Date.now() - lastPetAt < PET_COOLDOWN_MS;
      const bond = getBondInfo(petCount);

      modalBadge.textContent = isCompanion
        ? `${target.rarity.toUpperCase()} • COMPANION`
        : isOwned
          ? `${target.rarity.toUpperCase()} • OWNED`
          : `${target.rarity.toUpperCase()} • WILD`;
      modalBadge.className = `modal-badge rarity-${target.rarityKey}`;
      modalIcon.innerHTML = creatureSvg(target.id);
      modalIcon.className = `modal-icon-box portrait-${target.rarityKey}`;
      modalTitle.textContent = target.name;
      modalSubtitle.textContent = target.species;

      const ownershipChip = isCompanion
        ? `<span class="sanctuary-state-pill state-companion">FOLLOWING</span>`
        : isOwned
          ? `<span class="sanctuary-state-pill state-owned">HATCHED</span>`
          : isDiscovered
            ? `<span class="sanctuary-state-pill state-discovered">DISCOVERED</span>`
            : `<span class="sanctuary-state-pill">WILD</span>`;

      let html = `
        <div class="creature-hero hero-${target.rarityKey}">
          ${creatureSvg(target.id)}
          <div class="creature-hero-meta">
            <div class="creature-ownership-row">
              <span class="rarity-pill pill-${target.rarityKey}">${target.rarity.toUpperCase()}</span>
              ${ownershipChip}
            </div>
            <div class="creature-personality">${target.personality}</div>
            <div class="creature-habitat">${target.habitat}</div>
          </div>
        </div>`;

      if (isOwned) {
        const nextLabel = bond.next ? `${petCount} / ${bond.next}` : `${petCount} Pets`;
        html += `
          <div class="bond-panel">
            <div class="bond-header">
              <span>Bond: <strong>${bond.tier}</strong></span>
              <span>${nextLabel}</span>
            </div>
            <div class="bond-bar-track"><div class="bond-bar-fill" style="width:${bond.pct.toFixed(0)}%"></div></div>
          </div>`;
      }

      html += `<p class="modal-desc">${target.description}</p>`;
      if (target.details && target.details.length > 0) {
        html += `<div class="detail-list">`;
        target.details.forEach((d) => {
          html += `<div class="detail-row"><span>${d.label}</span><strong>${d.value}</strong></div>`;
        });
        html += `</div>`;
      }

      if (isOwned) {
        const petLabel = onCooldown ? `Pet ${target.name}` : `Pet (+${PET_REWARD_COINS}g)`;
        const compLabel = isCompanion ? 'Rest at Habitat' : 'Follow Me';
        const treats = save && save.getResourceCount ? save.getResourceCount('sunberry_treat') : 0;
        const huntCdMs = economy ? economy.TREASURE_HUNT_COOLDOWN_MS || 12000 : 12000;
        const lastHunt = save && save.getLastHuntAt ? save.getLastHuntAt() : 0;
        const huntRem = Math.max(0, Math.ceil((lastHunt + huntCdMs - Date.now()) / 1000));
        const huntMult = economy && economy.getBondHuntMultiplier ? economy.getBondHuntMultiplier(petCount) : 1;
        const huntLabel = huntRem > 0 ? `Sniffing (${huntRem}s)` : `Sniff Treasure (${huntMult}×)`;
        html += `
          <div class="creature-action-row">
            <button class="menu-action-btn btn-pet" type="button" data-sanctuary-action="pet" data-creature-id="${target.id}">${petLabel}</button>
            <button class="menu-action-btn ${isCompanion ? 'btn-companion-active' : 'primary'}" type="button" data-sanctuary-action="toggle-companion" data-creature-id="${target.id}">${compLabel}</button>
          </div>
          <div class="creature-back-row">
            <button class="menu-action-btn btn-hunt" type="button" data-sanctuary-action="hunt" data-creature-id="${target.id}" ${huntRem > 0 ? 'disabled' : ''}>${huntLabel}</button>
          </div>`;
        if (treats > 0) {
          html += `
            <div class="creature-back-row">
              <button class="menu-action-btn btn-treat" type="button" data-sanctuary-action="feed-treat" data-creature-id="${target.id}">Feed Sunberry Treat (+2 Bond • ${treats})</button>
            </div>`;
        }
      } else {
        const eggInfo = getEggStatusForSpecies(target.id);
        const eggBtnLabel =
          eggInfo && eggInfo.status === 'ready'
            ? 'Hatch Egg Now!'
            : eggInfo && eggInfo.status === 'incubating'
              ? 'Check Incubating Egg'
              : 'Find Egg at Hatchery';
        html += `
          <div class="creature-back-row">
            <button class="menu-action-btn primary" type="button" data-sanctuary-action="open-hatchery">${eggBtnLabel}</button>
          </div>`;
      }

      html += `
        <div class="creature-back-row">
          <button class="menu-action-btn" type="button" data-sanctuary-action="open-sanctuary">Sanctuary Journal</button>
        </div>`;

      modalBody.innerHTML = html;
      setBackdropState(true, false);

      if (isOwned) {
        const huntCdMs = economy ? economy.TREASURE_HUNT_COOLDOWN_MS || 12000 : 12000;
        const initNow = Date.now();
        const initPetRem = PET_COOLDOWN_MS - (initNow - lastPetAt);
        const initHuntRem = (save && save.getLastHuntAt ? save.getLastHuntAt() : 0) + huntCdMs - initNow;
        if (initPetRem > 0 || initHuntRem > 0) {
          creatureTickTimer = setInterval(() => {
            if (activeModal !== 'inspect' || !activeCreatureTarget || activeCreatureTarget.id !== target.id) {
              stopCreatureTimer();
              return;
            }
            const tNow = Date.now();
            const petBtn = modalBody.querySelector ? modalBody.querySelector('[data-sanctuary-action="pet"]') : null;
            const huntBtn = modalBody.querySelector ? modalBody.querySelector('[data-sanctuary-action="hunt"]') : null;
            const pRem = PET_COOLDOWN_MS - (tNow - (save && save.getLastPetAt ? save.getLastPetAt(target.id) : 0));
            const hRem = Math.max(0, Math.ceil(((save && save.getLastHuntAt ? save.getLastHuntAt() : 0) + huntCdMs - tNow) / 1000));
            const curMult =
              economy && economy.getBondHuntMultiplier && save
                ? economy.getBondHuntMultiplier(save.getPetCount(target.id))
                : 1;
            if (petBtn) {
              petBtn.textContent = pRem > 0 ? `Pet ${target.name}` : `Pet (+${PET_REWARD_COINS}g)`;
            }
            if (huntBtn) {
              if (hRem > 0) {
                huntBtn.textContent = `Sniffing (${hRem}s)`;
                huntBtn.disabled = true;
              } else {
                huntBtn.textContent = `Sniff Treasure (${curMult}×)`;
                huntBtn.disabled = false;
              }
            }
            if (pRem <= 0 && hRem <= 0) {
              stopCreatureTimer();
            }
          }, 500);
        }
      }
    }

    function openSanctuaryModal(silent) {
      if (!activeModal) captureFocusTrigger();
      stopModalTimers();
      activeIncubatorTarget = null;
      activeCreatureTarget = null;
      lastOpenedFromSanctuary = false;
      activeModal = 'sanctuary';
      setBackdropState(true, false);

      const list = callbacks.getAllCreatures ? callbacks.getAllCreatures() : [];
      const stats = getSanctuaryStats();
      const companionId = save && save.getActiveCompanion ? save.getActiveCompanion() : null;
      const companionCreature = companionId ? list.find((c) => c.id === companionId) : null;
      const pct = stats.total > 0 ? (stats.hatched / stats.total) * 100 : 0;

      modalBadge.className = 'modal-badge badge-sanctuary';
      modalIcon.className = 'modal-icon-box icon-sanctuary';
      modalIcon.innerHTML = ICON_SVGS.sanctuary;
      modalBadge.textContent = `${stats.hatched} / ${stats.total} OWNED`;
      modalTitle.textContent = 'Sanctuary Journal';
      modalSubtitle.textContent = 'Sunmeadow Isle Creature Collection';

      const categoryPool = list.filter((c) => matchesCategory(c, sanctuaryCategory));
      const catTotal = categoryPool.length;
      const catHatched = categoryPool.filter((c) => !!(save && save.isCreatureHatched && save.isCreatureHatched(c.id))).length;
      const catWild = catTotal - catHatched;

      let html = `
        <div class="sanctuary-summary">
          <div class="sanctuary-stats">
            <span>${stats.hatched}/${stats.total} Hatched • ${stats.discovered}/${stats.total} Discovered</span>
            <span class="sanctuary-companion-chip">${companionCreature ? companionCreature.name : 'No Companion'}</span>
          </div>
          <div class="sanctuary-progress-track">
            <div class="sanctuary-progress-fill" style="width:${pct.toFixed(0)}%"></div>
          </div>
        </div>
        <div class="sanctuary-cat-tabs" role="tablist" aria-label="Filter creatures by category">`;

      CATEGORY_TABS.forEach((cat) => {
        const count = list.filter((c) => matchesCategory(c, cat.id)).length;
        const active = sanctuaryCategory === cat.id;
        html += `<button class="sanctuary-cat-tab cat-${cat.id} ${active ? 'active' : ''}" type="button" role="tab" aria-selected="${active}" data-sanctuary-action="category" data-category="${cat.id}">${cat.label} (${count})</button>`;
      });

      html += `</div>
        <div class="sanctuary-tabs" role="tablist" aria-label="Filter creatures by status">
          <button class="sanctuary-tab ${sanctuaryFilter === 'all' ? 'active' : ''}" type="button" role="tab" aria-selected="${sanctuaryFilter === 'all'}" data-sanctuary-action="filter" data-filter="all">All (${catTotal})</button>
          <button class="sanctuary-tab ${sanctuaryFilter === 'hatched' ? 'active' : ''}" type="button" role="tab" aria-selected="${sanctuaryFilter === 'hatched'}" data-sanctuary-action="filter" data-filter="hatched">Hatched (${catHatched})</button>
          <button class="sanctuary-tab ${sanctuaryFilter === 'wild' ? 'active' : ''}" type="button" role="tab" aria-selected="${sanctuaryFilter === 'wild'}" data-sanctuary-action="filter" data-filter="wild">Wild (${catWild})</button>
        </div>
        <div class="sanctuary-grid">`;

      const filtered = categoryPool.filter((c) => {
        const owned = !!(save && save.isCreatureHatched && save.isCreatureHatched(c.id));
        if (sanctuaryFilter === 'hatched') return owned;
        if (sanctuaryFilter === 'wild') return !owned;
        return true;
      });

      if (filtered.length === 0) {
        const catLabel = (CATEGORY_TABS.find((t) => t.id === sanctuaryCategory) || { label: 'All' }).label;
        html += `<div class="sanctuary-empty">${
          sanctuaryFilter === 'hatched'
            ? `No ${catLabel === 'All' ? '' : `${catLabel} `}creatures hatched yet — visit the Egg Hatchery to hatch one!`
            : `Every ${catLabel === 'All' ? 'Sunmeadow' : catLabel} creature has hatched and joined your Sanctuary!`
        }</div>`;
      } else {
        filtered.forEach((c) => {
          const isOwned = !!(save && save.isCreatureHatched && save.isCreatureHatched(c.id));
          const isDiscovered = isOwned || !!(save && save.isCreatureDiscovered && save.isCreatureDiscovered(c.id));
          const isCompanion = companionId === c.id;
          const bond = getBondInfo(save && save.getPetCount ? save.getPetCount(c.id) : 0);
          const eggInfo = !isOwned ? getEggStatusForSpecies(c.id) : null;
          const stateLabel = isCompanion
            ? 'FOLLOWING'
            : isOwned
              ? 'OWNED'
              : eggInfo && eggInfo.status === 'ready'
                ? 'EGG READY'
                : isDiscovered
                  ? 'SEEN'
                  : 'WILD';
          const stateCls = isCompanion
            ? 'state-companion'
            : isOwned
              ? 'state-owned'
              : isDiscovered
                ? 'state-discovered'
                : '';
          const cardCls = isCompanion
            ? `sanctuary-card is-companion rarity-border-${c.rarityKey}`
            : isOwned
              ? `sanctuary-card is-owned rarity-border-${c.rarityKey}`
              : !isDiscovered
                ? 'sanctuary-card is-wild'
                : `sanctuary-card rarity-border-${c.rarityKey}`;

          html += `
            <button class="${cardCls}" type="button" data-sanctuary-action="inspect-creature" data-creature-id="${c.id}">
              <div class="sanctuary-card-art">
                ${creatureSvg(c.id)}
                ${!isDiscovered ? '<span class="sanctuary-qmark">?</span>' : ''}
              </div>
              <span class="sanctuary-state-pill ${stateCls}">${stateLabel}</span>
              <div class="sanctuary-card-name">${isDiscovered ? c.name : 'Unknown'}</div>
              ${
                isDiscovered
                  ? `<span class="rarity-pill pill-${c.rarityKey} sanctuary-mini-rarity">${c.rarity.toUpperCase()}</span>`
                  : `<div class="sanctuary-card-meta">${c.habitat}</div>`
              }
              ${isOwned ? `<div class="bond-mini-track" aria-hidden="true"><div class="bond-mini-fill" style="width:${bond.pct.toFixed(0)}%"></div></div>` : ''}
            </button>`;
        });
      }

      html += `</div><div class="milestone-section"><div class="milestone-heading">Collection Milestones</div>`;
      SANCTUARY_MILESTONES.forEach((m) => {
        const claimed = !!(save && save.hasClaimedMilestone && save.hasClaimedMilestone(m.id));
        const prog = m.check(stats);
        const ready = !claimed && prog.done;
        html += `
          <div class="milestone-row ${ready ? 'is-ready' : claimed ? 'is-claimed' : ''}">
            <div class="milestone-info">
              <div class="milestone-title">${m.title}</div>
              <div class="milestone-desc">${m.desc} • +${m.coins}g • +${m.xp}% XP</div>
            </div>
            ${
              claimed
                ? `<span class="milestone-status">CLAIMED</span>`
                : `<button class="milestone-btn" type="button" data-sanctuary-action="claim-milestone" data-milestone-id="${m.id}" ${ready ? '' : 'disabled'}>${ready ? 'Claim!' : `${prog.cur}/${prog.target}`}</button>`
            }
          </div>`;
      });

      html += `</div>
        <div class="sanctuary-footer">
          <button class="menu-action-btn primary" type="button" data-sanctuary-action="open-hatchery">${
            stats.eggsReady > 0 ? `Hatchery (${stats.eggsReady} Ready!)` : 'Egg Hatchery'
          }</button>
          ${panels ? `<button class="menu-action-btn" type="button" data-panel-action="open-shop">Island Shop</button>` : ''}
        </div>`;

      modalBody.innerHTML = html;
      setBackdropState(true, false);
      syncSanctuaryBadge();
      if (!silent) audio.playClick();
    }

    function getPanelCtx() {
      return {
        icons: ICON_SVGS,
        get activeModalType() {
          return activeModal;
        },
        openShop: (silent) => openShopModal(silent),
        openTasks: (silent) => openTasksModal(silent),
        openHouse: () => {
          const h = callbacks.getHouseTarget ? callbacks.getHouseTarget() : null;
          if (h) openInspectModal(h);
        },
        openHatchery: () => {
          const inc = callbacks.getIncubatorTarget ? callbacks.getIncubatorTarget() : null;
          if (inc) openInspectModal(inc);
        },
        onTaskEvent: (evtType, amount) => {
          if (callbacks.onTaskEvent) callbacks.onTaskEvent(evtType, amount);
        },
        onTravelTo: (spot) => {
          if (callbacks.onTravelTo) callbacks.onTravelTo(spot);
          closeAllModals(true);
          if (audio.playTravel) audio.playTravel();
          showToast(`Traveled to ${spot.name}!`);
        },
        syncAll: () => {
          syncHudProfile();
          syncSanctuaryBadge();
          syncTimeModeButton();
          if (callbacks.onEggStateChange) callbacks.onEggStateChange();
        },
        showToast,
      };
    }

    function openShopModal(silent) {
      if (!panels) return;
      if (!activeModal) captureFocusTrigger();
      stopModalTimers();
      activeIncubatorTarget = null;
      activeCreatureTarget = null;
      lastOpenedFromSanctuary = false;
      activeModal = 'shop';
      setBackdropState(true, false);
      panels.renderShopView({ modalBadge, modalIcon, modalTitle, modalSubtitle, modalBody }, getPanelCtx());
      if (!silent) audio.playInteract();
    }

    function openTasksModal(silent) {
      if (!panels || !panels.renderTaskBoardView) return;
      if (!activeModal) captureFocusTrigger();
      stopModalTimers();
      activeIncubatorTarget = null;
      activeCreatureTarget = null;
      lastOpenedFromSanctuary = false;
      activeModal = 'tasks';
      setBackdropState(true, false);
      const target = callbacks.getSignpostTarget ? callbacks.getSignpostTarget() : null;
      panels.renderTaskBoardView(target, { modalBadge, modalIcon, modalTitle, modalSubtitle, modalBody }, getPanelCtx());
      if (!silent) audio.playInteract();
    }

    function getBattleCtx() {
      return {
        creatureSvg,
        get activeModalType() {
          return activeModal;
        },
        openHatchery: () => {
          const inc = callbacks.getIncubatorTarget ? callbacks.getIncubatorTarget() : null;
          if (inc) openInspectModal(inc);
        },
        closeModal: () => closeAllModals(false),
        onTaskEvent: (evtType, amount) => {
          if (callbacks.onTaskEvent) callbacks.onTaskEvent(evtType, amount);
        },
        syncAll: () => {
          syncHudProfile();
          syncSanctuaryBadge();
          syncTimeModeButton();
        },
        showToast,
      };
    }

    function openArenaModal(silent) {
      if (!battleUI) return;
      if (!activeModal) captureFocusTrigger();
      stopModalTimers();
      activeIncubatorTarget = null;
      activeCreatureTarget = null;
      lastOpenedFromSanctuary = false;
      activeModal = 'arena';
      setBackdropState(true, false);
      battleUI.renderHub({ modalBadge, modalIcon, modalTitle, modalSubtitle, modalBody }, getBattleCtx());
      if (!silent) audio.playInteract();
    }

    function openInspectModal(target) {
      if (!target) return;
      if (!activeModal) captureFocusTrigger();
      stopModalTimers();
      activeIncubatorTarget = null;
      activeCreatureTarget = null;
      lastOpenedFromSanctuary = false;
      activeModal = 'inspect';
      setBackdropState(true, false);

      if (target.isCreature) {
        if (callbacks.onVisitLandmark) callbacks.onVisitLandmark(target.id);
        renderCreatureDetail(target, false);
        if (target.rarityKey === 'legendary' || target.rarityKey === 'epic' || target.rarityKey === 'rare') audio.playEggChime();
        else audio.playInteract();
        return;
      }

      if (target.id === 'supply_nook' && panels) {
        openShopModal(false);
        return;
      }

      if (target.id === 'signpost' && panels && panels.renderTaskBoardView) {
        openTasksModal(false);
        return;
      }

      if (target.id === 'arena_ring' && battleUI) {
        if (callbacks.onVisitLandmark) callbacks.onVisitLandmark(target.id);
        openArenaModal(false);
        return;
      }

      if (target.id === 'house_door' && panels) {
        if (callbacks.onVisitLandmark) callbacks.onVisitLandmark(target.id);
        activeModal = 'house';
        panels.renderHouseUpgradeView(target, { modalBadge, modalIcon, modalTitle, modalSubtitle, modalBody }, getPanelCtx());
        setBackdropState(true, false);
        audio.playInteract();
        return;
      }

      if (callbacks.onVisitLandmark && target.id) {
        callbacks.onVisitLandmark(target.id);
      }

      if (target.eggs && target.eggs.length > 0) {
        renderIncubatorView(target, false);
        setBackdropState(true, false);
        return;
      }

      modalBadge.className = 'modal-badge';
      modalIcon.className = 'modal-icon-box';
      modalBadge.textContent = target.badge || 'DISCOVERY';
      modalIcon.innerHTML = ICON_SVGS[target.icon] || ICON_SVGS.sign;
      modalTitle.textContent = target.title;
      modalSubtitle.textContent = target.subtitle || '';

      let html = `<p class="modal-desc">${target.description.replace(/\n/g, '<br>')}</p>`;
      audio.playInteract();

      if (target.details && target.details.length > 0) {
        html += `<div class="detail-list">`;
        target.details.forEach((d) => {
          html += `<div class="detail-row"><span>${d.label}</span><strong>${d.value}</strong></div>`;
        });
        html += `</div>`;
      }

      modalBody.innerHTML = html;
      setBackdropState(true, false);
    }

    function openMenuModal() {
      if (!activeModal) captureFocusTrigger();
      stopModalTimers();
      disarmResetButton();
      syncTimeModeButton();
      activeIncubatorTarget = null;
      activeCreatureTarget = null;
      lastOpenedFromSanctuary = false;
      if (callbacks.onMenuOpen) callbacks.onMenuOpen();
      activeModal = 'menu';
      setBackdropState(false, true);
      audio.playClick();
    }

    function closeAllModals(silent) {
      stopModalTimers();
      disarmResetButton();
      activeIncubatorTarget = null;
      activeCreatureTarget = null;
      lastOpenedFromSanctuary = false;
      if (!activeModal) return false;
      activeModal = null;
      setBackdropState(false, false);
      if (!silent) audio.playClose();
      restoreFocusTrigger();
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

    if (sanctuaryBtn) {
      sanctuaryBtn.addEventListener('click', () => {
        if (activeModal === 'sanctuary') closeAllModals(false);
        else {
          if (callbacks.onMenuOpen) callbacks.onMenuOpen();
          openSanctuaryModal(false);
        }
      });
    }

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

    if (timeModeBtn) {
      timeModeBtn.addEventListener('click', () => {
        if (callbacks.onCycleTimeMode) callbacks.onCycleTimeMode();
        syncTimeModeButton();
        audio.playClick();
      });
    }

    if (openTasksBtn) {
      openTasksBtn.addEventListener('click', () => {
        openTasksModal(false);
      });
    }

    if (openArenaBtn) {
      openArenaBtn.addEventListener('click', () => {
        openArenaModal(false);
      });
    }

    if (resetSaveBtn) {
      resetSaveBtn.addEventListener('click', () => {
        if (!resetConfirmArmed) {
          resetConfirmArmed = true;
          resetSaveBtn.textContent = 'Tap Again to Confirm Reset';
          resetSaveBtn.classList.add('is-confirm');
          audio.playClick();
          if (resetConfirmTimer) clearTimeout(resetConfirmTimer);
          resetConfirmTimer = setTimeout(disarmResetButton, 4500);
          return;
        }
        disarmResetButton();
        if (callbacks.onResetSave) callbacks.onResetSave();
        syncHudProfile();
        syncSanctuaryBadge();
        syncTimeModeButton();
        closeAllModals(true);
        audio.playClose();
        showToast('Progress reset — welcome back to Sunmeadow!');
      });
    }

    // Wire delegated Stage 3 egg incubator, Stage 4 Sanctuary, Stage 5 Shop/Upgrade & Stage 7 Arena buttons
    modalBody.addEventListener('click', (e) => {
      const aBtn = e.target && e.target.closest ? e.target.closest('[data-arena-action]') : null;
      if (aBtn && battleUI) {
        if (battleUI.handleAction(aBtn, { modalBadge, modalIcon, modalTitle, modalSubtitle, modalBody }, getBattleCtx())) return;
      }

      const pBtn = e.target && e.target.closest ? e.target.closest('[data-panel-action]') : null;
      if (pBtn && panels) {
        if (panels.handleAction(pBtn, getPanelCtx())) return;
      }

      const sBtn = e.target && e.target.closest ? e.target.closest('[data-sanctuary-action]') : null;
      if (sBtn) {
        const sAction = sBtn.getAttribute('data-sanctuary-action');
        if (sAction === 'category') {
          sanctuaryCategory = sBtn.getAttribute('data-category') || 'all';
          openSanctuaryModal(false);
          return;
        }
        if (sAction === 'filter') {
          sanctuaryFilter = sBtn.getAttribute('data-filter') || 'all';
          openSanctuaryModal(false);
          return;
        }
        if (sAction === 'open-sanctuary') {
          openSanctuaryModal(false);
          return;
        }
        if (sAction === 'open-hatchery') {
          const inc = callbacks.getIncubatorTarget ? callbacks.getIncubatorTarget() : null;
          if (inc) openInspectModal(inc);
          return;
        }
        if (sAction === 'inspect-creature') {
          const cId = sBtn.getAttribute('data-creature-id');
          const creature = callbacks.getCreatureById ? callbacks.getCreatureById(cId) : null;
          if (creature) {
            const known =
              save &&
              ((save.isCreatureHatched && save.isCreatureHatched(cId)) ||
                (save.isCreatureDiscovered && save.isCreatureDiscovered(cId)));
            renderCreatureDetail(creature, true);
            if (!known) audio.playClick();
            else if (creature.rarityKey === 'legendary' || creature.rarityKey === 'epic' || creature.rarityKey === 'rare') audio.playEggChime();
            else audio.playInteract();
          }
          return;
        }
        if (sAction === 'pet' && save) {
          const cId = sBtn.getAttribute('data-creature-id');
          const creature = callbacks.getCreatureById ? callbacks.getCreatureById(cId) : null;
          if (!creature || !save.isCreatureHatched(cId)) return;
          const nowMs = Date.now();
          const lastPet = save.getLastPetAt(cId);
          const earnsReward = nowMs - lastPet >= PET_COOLDOWN_MS;
          const prevTier = getBondInfo(save.getPetCount(cId)).tier;
          const nextCount = save.recordPet(cId, nowMs);
          const nextTier = getBondInfo(nextCount).tier;
          if (earnsReward) {
            const reward = save.awardHatchReward(PET_REWARD_COINS, PET_REWARD_XP);
            syncHudProfile();
            showToast(
              reward.levelsGained > 0
                ? `${creature.name} loved that! Level Up!`
                : nextTier !== prevTier
                  ? `${creature.name} is now ${nextTier}! +${PET_REWARD_COINS}g`
                  : `${creature.name} perked up! +${PET_REWARD_COINS}g • +${PET_REWARD_XP}% XP`
            );
          } else {
            showToast(
              nextTier !== prevTier
                ? `${creature.name} is now ${nextTier}!`
                : `${creature.name} nuzzles happily!`
            );
          }
          if (callbacks.onPetCreature) callbacks.onPetCreature(cId);
          if (callbacks.onTaskEvent) callbacks.onTaskEvent('pet', 1);
          audio.playBondChime();
          renderCreatureDetail(creature, lastOpenedFromSanctuary);
          return;
        }
        if (sAction === 'hunt' && save && economy) {
          const cId = sBtn.getAttribute('data-creature-id');
          const creature = callbacks.getCreatureById ? callbacks.getCreatureById(cId) : null;
          if (!creature || !save.isCreatureHatched(cId)) return;
          const nowMs = Date.now();
          const cd = economy.TREASURE_HUNT_COOLDOWN_MS || 12000;
          if (nowMs - save.getLastHuntAt() < cd) {
            const left = Math.max(1, Math.ceil((save.getLastHuntAt() + cd - nowMs) / 1000));
            showToast(`${creature.name} is resting (${left}s left)`);
            return;
          }
          save.setLastHuntAt(nowMs);
          const bondMult = economy.getBondHuntMultiplier(save.getPetCount(cId));
          const houseMult = economy.getHouseCoinMultiplier(save.getUpgradeLevel('house'));
          const coins = Math.round(18 * bondMult * houseMult);
          const resList = economy.RESOURCE_LIST || ['berries'];
          const foundResId = resList[Math.floor(Math.random() * resList.length)];
          const foundRes = economy.RESOURCES[foundResId];
          save.addResource(foundResId, 1);
          const rw = save.awardHatchReward(coins, 10);
          if (callbacks.onPetCreature) callbacks.onPetCreature(cId);
          if (callbacks.onTaskEvent) callbacks.onTaskEvent('hunt', 1);
          syncHudProfile();
          syncSanctuaryBadge();
          audio.playForage();
          showToast(
            rw.levelsGained > 0
              ? `${creature.name} found +${coins}g & 1 ${foundRes ? foundRes.shortName : 'item'}! Level Up!`
              : `${creature.name} found +${coins}g & 1 ${foundRes ? foundRes.shortName : 'item'}!`
          );
          renderCreatureDetail(creature, lastOpenedFromSanctuary);
          return;
        }
        if (sAction === 'feed-treat' && save) {
          const cId = sBtn.getAttribute('data-creature-id');
          const creature = callbacks.getCreatureById ? callbacks.getCreatureById(cId) : null;
          if (!creature || !save.isCreatureHatched(cId) || save.getResourceCount('sunberry_treat') <= 0) return;
          save.addResource('sunberry_treat', -1);
          const prevTier = getBondInfo(save.getPetCount(cId)).tier;
          const nowMs = Date.now();
          save.recordPet(cId, nowMs, true);
          const nextCount = save.recordPet(cId, nowMs, true);
          const nextTier = getBondInfo(nextCount).tier;
          const rw = save.awardHatchReward(0, 15);
          syncHudProfile();
          if (callbacks.onPetCreature) callbacks.onPetCreature(cId);
          if (callbacks.onTaskEvent) callbacks.onTaskEvent('pet', 1);
          audio.playUpgrade();
          showToast(
            rw.levelsGained > 0
              ? `${creature.name} devoured the treat! Level Up!`
              : nextTier !== prevTier
                ? `${creature.name} is now ${nextTier}! (+2 Bond)`
                : `${creature.name} loved the treat! +2 Bond • +15% XP`
          );
          renderCreatureDetail(creature, lastOpenedFromSanctuary);
          return;
        }
        if (sAction === 'toggle-companion' && save) {
          const cId = sBtn.getAttribute('data-creature-id');
          const creature = callbacks.getCreatureById ? callbacks.getCreatureById(cId) : null;
          if (!creature || !save.isCreatureHatched(cId)) return;
          const current = save.getActiveCompanion();
          const nextId = current === cId ? null : cId;
          save.setActiveCompanion(nextId);
          audio.playCompanionToggle();
          syncSanctuaryBadge();
          if (callbacks.onCompanionChange) callbacks.onCompanionChange(nextId);
          showToast(
            nextId
              ? `${creature.name} is now following you!`
              : `${creature.name} returned to ${creature.habitat}.`
          );
          renderCreatureDetail(creature, lastOpenedFromSanctuary);
          return;
        }
        if (sAction === 'claim-milestone' && save) {
          const mId = sBtn.getAttribute('data-milestone-id');
          const milestone = SANCTUARY_MILESTONES.find((m) => m.id === mId);
          if (!milestone) return;
          const stats = getSanctuaryStats();
          if (save.hasClaimedMilestone(mId) || !milestone.check(stats).done) return;
          if (save.claimMilestone(mId)) {
            const reward = save.awardHatchReward(milestone.coins, milestone.xp);
            syncHudProfile();
            syncSanctuaryBadge();
            audio.playHatchFanfare();
            showToast(
              reward.levelsGained > 0
                ? `${milestone.title} claimed! Level Up!`
                : `${milestone.title} claimed! +${milestone.coins}g • +${milestone.xp}% XP`
            );
            openSanctuaryModal(true);
          }
          return;
        }
      }

      const btn = e.target && e.target.closest ? e.target.closest('[data-egg-action]') : null;
      if (!btn || !activeIncubatorTarget) return;
      const action = btn.getAttribute('data-egg-action');
      const eggId = btn.getAttribute('data-egg-id');
      const target = activeIncubatorTarget;

      if (action === 'back-nest') {
        audio.playClick();
        renderIncubatorView(target, true);
        return;
      }
      const egg = target.eggs.find((item) => item.id === eggId);
      if (!egg) return;

      if (action === 'incubate' && save) {
        const now = Date.now();
        save.setEggState(egg.id, {
          status: 'incubating',
          startedAt: now,
          hatchAt: now + getEggDurationMs(egg),
        });
        audio.playHatchStart();
        showToast(`${egg.name} is incubating!`);
        if (callbacks.onEggStateChange) callbacks.onEggStateChange();
        renderIncubatorView(target, true);
      } else if (action === 'warm' && save) {
        const st = getEffectiveEggState(egg, Date.now());
        if (st.status !== 'incubating') {
          renderIncubatorView(target, true);
          return;
        }
        const now = Date.now();
        const boostMs = getIncStats().warmSeconds * 1000;
        const nextHatchAt = st.hatchAt - boostMs;
        if (nextHatchAt <= now) {
          save.setEggState(egg.id, { status: 'ready', startedAt: st.startedAt, hatchAt: now });
          audio.playHatchReady();
          showToast(`${egg.name} is ready to hatch!`);
        } else {
          save.setEggState(egg.id, { status: 'incubating', startedAt: st.startedAt, hatchAt: nextHatchAt });
          audio.playClick();
        }
        if (callbacks.onEggStateChange) callbacks.onEggStateChange();
        renderIncubatorView(target, true);
      } else if (action === 'ember' && save) {
        if (save.getResourceCount('hearth_ember') <= 0) return;
        const st = getEffectiveEggState(egg, Date.now());
        if (st.status !== 'incubating') {
          renderIncubatorView(target, true);
          return;
        }
        save.addResource('hearth_ember', -1);
        const now = Date.now();
        const nextHatchAt = st.hatchAt - 20000;
        if (nextHatchAt <= now) {
          save.setEggState(egg.id, { status: 'ready', startedAt: st.startedAt, hatchAt: now });
          audio.playHatchReady();
          showToast(`Hearth Ember readied ${egg.name}!`);
        } else {
          save.setEggState(egg.id, { status: 'incubating', startedAt: st.startedAt, hatchAt: nextHatchAt });
          audio.playHatchStart();
          showToast(`Hearth Ember warmed ${egg.name} (-20s)!`);
        }
        if (callbacks.onEggStateChange) callbacks.onEggStateChange();
        renderIncubatorView(target, true);
      } else if (action === 'hatch') {
        const st = getEffectiveEggState(egg, Date.now());
        if (st.status !== 'ready') {
          renderIncubatorView(target, true);
          return;
        }
        openHatchCelebration(egg, target);
      } else if (action === 'meet') {
        const creature = callbacks.getCreatureById ? callbacks.getCreatureById(egg.speciesId) : null;
        if (creature) {
          openInspectModal(creature);
        }
      }
    });

    syncSoundIcons();
    syncTimeModeButton();

    return {
      syncTouchVisibility,
      syncHudProfile,
      syncSanctuaryBadge,
      syncTimeModeButton,
      setNearbyTarget,
      openInspectModal,
      openSanctuaryModal,
      openShopModal,
      openTasksModal,
      openArenaModal,
      openMenuModal,
      closeAllModals,
      isModalOpen,
      isBattleActive: () => !!(battleUI && battleUI.isBattleActive && battleUI.isBattleActive()),
      hideMoveHint,
      showToast,
    };
  }

  global.PHUI = { createUI };
})(window);
