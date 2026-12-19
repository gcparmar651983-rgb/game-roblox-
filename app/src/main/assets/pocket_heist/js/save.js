/**
 * POCKET HEIST — Client-Side Save Layer
 * Versioned localStorage persistence for player profile (level, XP, coins),
 * discovered/hatched creature IDs, and egg incubation slot state.
 * Safe in restricted WebViews / private mode (never throws on storage errors).
 */
(function (global) {
  'use strict';

  const STORAGE_KEY = 'ph_save_v1';
  const SAVE_VERSION = 1;

  function clampNumber(val, fallback, min, max) {
    const n = Number(val);
    if (!Number.isFinite(n)) return fallback;
    if (min !== undefined && n < min) return min;
    if (max !== undefined && n > max) return max;
    return n;
  }

  function sanitizeStringList(list) {
    if (!Array.isArray(list)) return [];
    const seen = new Set();
    const out = [];
    for (let i = 0; i < list.length; i++) {
      const item = list[i];
      if (typeof item === 'string' && item.length > 0 && !seen.has(item)) {
        seen.add(item);
        out.push(item);
      }
    }
    return out;
  }

  function sanitizeEggs(rawEggs) {
    const out = {};
    if (!rawEggs || typeof rawEggs !== 'object' || Array.isArray(rawEggs)) return out;
    const keys = Object.keys(rawEggs);
    for (let i = 0; i < keys.length; i++) {
      const k = keys[i];
      const entry = rawEggs[k];
      if (!entry || typeof entry !== 'object' || Array.isArray(entry)) continue;
      const status =
        entry.status === 'incubating' || entry.status === 'ready' || entry.status === 'hatched'
          ? entry.status
          : 'idle';
      out[k] = {
        status,
        startedAt: clampNumber(entry.startedAt, 0, 0),
        hatchAt: clampNumber(entry.hatchAt, 0, 0),
      };
    }
    return out;
  }

  function buildDefaults(config) {
    const hud = (config && config.HUD_INITIAL) || {};
    return {
      version: SAVE_VERSION,
      profile: {
        playerName: typeof hud.playerName === 'string' ? hud.playerName : 'Scout',
        level: Math.floor(clampNumber(hud.level, 1, 1, 999)),
        xpPercent: clampNumber(hud.xpPercent, 0, 0, 100),
        coins: Math.floor(clampNumber(hud.coins, 0, 0, 999999999)),
      },
      discoveredCreatures: [],
      hatchedCreatures: [],
      eggs: {},
      updatedAt: 0,
    };
  }

  function sanitizeSave(raw, config) {
    const base = buildDefaults(config);
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return base;
    if (raw.version !== SAVE_VERSION) return base;

    const p = raw.profile && typeof raw.profile === 'object' ? raw.profile : {};
    return {
      version: SAVE_VERSION,
      profile: {
        playerName:
          typeof p.playerName === 'string' && p.playerName.trim()
            ? p.playerName.trim().slice(0, 24)
            : base.profile.playerName,
        level: Math.floor(clampNumber(p.level, base.profile.level, 1, 999)),
        xpPercent: clampNumber(p.xpPercent, base.profile.xpPercent, 0, 100),
        coins: Math.floor(clampNumber(p.coins, base.profile.coins, 0, 999999999)),
      },
      discoveredCreatures: sanitizeStringList(raw.discoveredCreatures),
      hatchedCreatures: sanitizeStringList(raw.hatchedCreatures),
      eggs: sanitizeEggs(raw.eggs),
      updatedAt: clampNumber(raw.updatedAt, 0, 0),
    };
  }

  function cloneState(s) {
    const eggsCopy = {};
    const eggKeys = Object.keys(s.eggs);
    for (let i = 0; i < eggKeys.length; i++) {
      const k = eggKeys[i];
      eggsCopy[k] = { ...s.eggs[k] };
    }
    return {
      version: s.version,
      profile: { ...s.profile },
      discoveredCreatures: s.discoveredCreatures.slice(),
      hatchedCreatures: s.hatchedCreatures.slice(),
      eggs: eggsCopy,
      updatedAt: s.updatedAt,
    };
  }

  function createSave(config) {
    let state = buildDefaults(config);

    function load() {
      try {
        const raw = global.localStorage && global.localStorage.getItem(STORAGE_KEY);
        if (!raw) {
          state = buildDefaults(config);
          return cloneState(state);
        }
        const parsed = JSON.parse(raw);
        state = sanitizeSave(parsed, config);
      } catch (e) {
        state = buildDefaults(config);
      }
      return cloneState(state);
    }

    function save() {
      state.updatedAt = Date.now();
      try {
        if (!global.localStorage) return false;
        global.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
        return true;
      } catch (e) {
        return false;
      }
    }

    function reset() {
      state = buildDefaults(config);
      try {
        if (global.localStorage) global.localStorage.removeItem(STORAGE_KEY);
      } catch (e) {}
      return cloneState(state);
    }

    function get() {
      return cloneState(state);
    }

    function setProfile(patch) {
      if (!patch || typeof patch !== 'object') return false;
      if (patch.playerName !== undefined && typeof patch.playerName === 'string' && patch.playerName.trim()) {
        state.profile.playerName = patch.playerName.trim().slice(0, 24);
      }
      if (patch.level !== undefined) {
        state.profile.level = Math.floor(clampNumber(patch.level, state.profile.level, 1, 999));
      }
      if (patch.xpPercent !== undefined) {
        state.profile.xpPercent = clampNumber(patch.xpPercent, state.profile.xpPercent, 0, 100);
      }
      if (patch.coins !== undefined) {
        state.profile.coins = Math.floor(clampNumber(patch.coins, state.profile.coins, 0, 999999999));
      }
      return save();
    }

    function recordDiscoveredCreature(id) {
      if (typeof id !== 'string' || !id) return false;
      if (state.discoveredCreatures.indexOf(id) !== -1) return false;
      state.discoveredCreatures.push(id);
      save();
      return true;
    }

    function isCreatureDiscovered(id) {
      return typeof id === 'string' && state.discoveredCreatures.indexOf(id) !== -1;
    }

    function recordHatchedCreature(id) {
      if (typeof id !== 'string' || !id) return false;
      if (state.hatchedCreatures.indexOf(id) !== -1) return false;
      state.hatchedCreatures.push(id);
      if (state.discoveredCreatures.indexOf(id) === -1) {
        state.discoveredCreatures.push(id);
      }
      save();
      return true;
    }

    function isCreatureHatched(id) {
      return typeof id === 'string' && state.hatchedCreatures.indexOf(id) !== -1;
    }

    function awardHatchReward(coinsGain, xpGain) {
      const cAdd = Math.max(0, Math.floor(clampNumber(coinsGain, 0, 0, 999999)));
      const xAdd = Math.max(0, clampNumber(xpGain, 0, 0, 999));
      let totalXp = state.profile.xpPercent + xAdd;
      let levelsGained = 0;
      while (totalXp >= 100 && state.profile.level + levelsGained < 999) {
        totalXp -= 100;
        levelsGained += 1;
      }
      if (state.profile.level + levelsGained >= 999) {
        totalXp = Math.min(100, totalXp);
      }
      state.profile.coins = Math.min(999999999, state.profile.coins + cAdd);
      state.profile.level += levelsGained;
      state.profile.xpPercent = Math.round(totalXp * 10) / 10;
      save();
      return {
        coinsAdded: cAdd,
        xpAdded: xAdd,
        levelsGained,
        profile: { ...state.profile },
      };
    }

    function getEggState(eggId) {
      if (typeof eggId !== 'string' || !state.eggs[eggId]) return null;
      return { ...state.eggs[eggId] };
    }

    function setEggState(eggId, data) {
      if (typeof eggId !== 'string' || !eggId) return false;
      if (data === null) {
        delete state.eggs[eggId];
        return save();
      }
      const cleaned = sanitizeEggs({ [eggId]: data })[eggId];
      if (!cleaned) return false;
      state.eggs[eggId] = cleaned;
      return save();
    }

    load();

    return {
      STORAGE_KEY,
      SAVE_VERSION,
      load,
      save,
      reset,
      get,
      setProfile,
      recordDiscoveredCreature,
      isCreatureDiscovered,
      recordHatchedCreature,
      isCreatureHatched,
      awardHatchReward,
      getEggState,
      setEggState,
    };
  }

  global.PHSave = {
    STORAGE_KEY,
    SAVE_VERSION,
    createSave,
  };
})(window);
