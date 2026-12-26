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

  function sanitizePetMap(rawMap, maxVal) {
    const out = {};
    if (!rawMap || typeof rawMap !== 'object' || Array.isArray(rawMap)) return out;
    const keys = Object.keys(rawMap);
    for (let i = 0; i < keys.length; i++) {
      const k = keys[i];
      if (!k) continue;
      const n = Math.floor(clampNumber(rawMap[k], 0, 0, maxVal));
      if (n > 0) out[k] = n;
    }
    return out;
  }

  function sanitizeSanctuary(rawSanctuary) {
    const s = rawSanctuary && typeof rawSanctuary === 'object' && !Array.isArray(rawSanctuary)
      ? rawSanctuary
      : {};
    return {
      activeCompanionId:
        typeof s.activeCompanionId === 'string' && s.activeCompanionId.length > 0
          ? s.activeCompanionId
          : null,
      petCounts: sanitizePetMap(s.petCounts, 99999),
      lastPetAt: sanitizePetMap(s.lastPetAt, Number.MAX_SAFE_INTEGER),
      claimedMilestones: sanitizeStringList(s.claimedMilestones),
    };
  }

  function sanitizeEconomy(rawEconomy) {
    const e = rawEconomy && typeof rawEconomy === 'object' && !Array.isArray(rawEconomy)
      ? rawEconomy
      : {};
    const rawUp = e.upgrades && typeof e.upgrades === 'object' && !Array.isArray(e.upgrades)
      ? e.upgrades
      : {};
    return {
      inventory: sanitizePetMap(e.inventory, 99999),
      forageReadyAt: sanitizePetMap(e.forageReadyAt, Number.MAX_SAFE_INTEGER),
      upgrades: {
        house: Math.floor(clampNumber(rawUp.house, 1, 1, 3)),
        incubator: Math.floor(clampNumber(rawUp.incubator, 1, 1, 3)),
      },
      decor: sanitizeStringList(e.decor),
      totalEarned: Math.floor(clampNumber(e.totalEarned, 0, 0, 999999999)),
    };
  }

  function sanitizeLiving(rawLiving) {
    const l = rawLiving && typeof rawLiving === 'object' && !Array.isArray(rawLiving)
      ? rawLiving
      : {};
    const tm = l.timeMode;
    const validTm = tm === 'auto' || tm === 'day' || tm === 'golden' || tm === 'twilight' ? tm : 'auto';
    return {
      timeMode: validTm,
      taskDate: typeof l.taskDate === 'string' ? l.taskDate.slice(0, 16) : '',
      taskRound: Math.floor(clampNumber(l.taskRound, 0, 0, 999)),
      tasks: sanitizeStringList(l.tasks).slice(0, 3),
      taskProgress: sanitizePetMap(l.taskProgress, 99999),
      claimedTasks: sanitizeStringList(l.claimedTasks),
      streak: Math.floor(clampNumber(l.streak, 0, 0, 9999)),
      lastStreakDate: typeof l.lastStreakDate === 'string' ? l.lastStreakDate.slice(0, 16) : '',
      visitedLandmarks: sanitizeStringList(l.visitedLandmarks).slice(0, 24),
      lastHuntAt: Math.floor(clampNumber(l.lastHuntAt, 0, 0, Number.MAX_SAFE_INTEGER)),
    };
  }

  function sanitizeArena(rawArena) {
    const a = rawArena && typeof rawArena === 'object' && !Array.isArray(rawArena) ? rawArena : {};
    const rawHistory = Array.isArray(a.history) ? a.history : [];
    const history = [];
    for (let i = 0; i < rawHistory.length && history.length < 8; i++) {
      const h = rawHistory[i];
      if (!h || typeof h !== 'object') continue;
      const outcome = h.outcome === 'victory' || h.outcome === 'defeat' || h.outcome === 'retreat' ? h.outcome : 'retreat';
      history.push({
        mode: h.mode === 'raid' ? 'raid' : 'spar',
        title: typeof h.title === 'string' ? h.title.slice(0, 40) : 'Match',
        outcome,
        trophiesDelta: Math.floor(clampNumber(h.trophiesDelta, 0, 0, 9999)),
        coins: Math.floor(clampNumber(h.coins, 0, 0, 999999)),
        at: Math.floor(clampNumber(h.at, 0, 0, Number.MAX_SAFE_INTEGER)),
      });
    }
    return {
      wins: Math.floor(clampNumber(a.wins, 0, 0, 999999)),
      losses: Math.floor(clampNumber(a.losses, 0, 0, 999999)),
      raidsCleared: Math.floor(clampNumber(a.raidsCleared, 0, 0, 999999)),
      trophies: Math.floor(clampNumber(a.trophies, 0, 0, 999999)),
      streak: Math.floor(clampNumber(a.streak, 0, 0, 99999)),
      bestStreak: Math.floor(clampNumber(a.bestStreak, 0, 0, 99999)),
      selectedFighterId:
        typeof a.selectedFighterId === 'string' && a.selectedFighterId.length > 0
          ? a.selectedFighterId
          : null,
      clearedRivalIds: sanitizeStringList(a.clearedRivalIds).slice(0, 32),
      rivalCooldowns: sanitizePetMap(a.rivalCooldowns, Number.MAX_SAFE_INTEGER),
      history,
    };
  }

  function sanitizeSession(rawSession) {
    const s = rawSession && typeof rawSession === 'object' && !Array.isArray(rawSession) ? rawSession : {};
    const hasX = typeof s.lastX === 'number' && Number.isFinite(s.lastX);
    const hasY = typeof s.lastY === 'number' && Number.isFinite(s.lastY);
    const hasZ = typeof s.zoom === 'number' && Number.isFinite(s.zoom);
    return {
      lastX: hasX ? clampNumber(s.lastX, null, 0, 1680) : null,
      lastY: hasY ? clampNumber(s.lastY, null, 0, 1120) : null,
      zoom: hasZ ? clampNumber(s.zoom, null, 0.78, 1.32) : null,
    };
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
      sanctuary: {
        activeCompanionId: null,
        petCounts: {},
        lastPetAt: {},
        claimedMilestones: [],
      },
      economy: {
        inventory: {},
        forageReadyAt: {},
        upgrades: { house: 1, incubator: 1 },
        decor: [],
        totalEarned: 0,
      },
      living: {
        timeMode: 'auto',
        taskDate: '',
        taskRound: 0,
        tasks: [],
        taskProgress: {},
        claimedTasks: [],
        streak: 0,
        lastStreakDate: '',
        visitedLandmarks: [],
        lastHuntAt: 0,
      },
      arena: {
        wins: 0,
        losses: 0,
        raidsCleared: 0,
        trophies: 0,
        streak: 0,
        bestStreak: 0,
        selectedFighterId: null,
        clearedRivalIds: [],
        rivalCooldowns: {},
        history: [],
      },
      session: {
        lastX: null,
        lastY: null,
        zoom: null,
      },
      updatedAt: 0,
    };
  }

  function sanitizeSave(raw, config) {
    const base = buildDefaults(config);
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return base;
    if (raw.version !== SAVE_VERSION) return base;

    const p = raw.profile && typeof raw.profile === 'object' ? raw.profile : {};
    const hatched = sanitizeStringList(raw.hatchedCreatures);
    const sanctuary = sanitizeSanctuary(raw.sanctuary);
    // Keep activeCompanionId consistent with ownership
    if (sanctuary.activeCompanionId && hatched.indexOf(sanctuary.activeCompanionId) === -1) {
      sanctuary.activeCompanionId = null;
    }
    const arena = sanitizeArena(raw.arena);
    if (arena.selectedFighterId && hatched.indexOf(arena.selectedFighterId) === -1) {
      arena.selectedFighterId = null;
    }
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
      hatchedCreatures: hatched,
      eggs: sanitizeEggs(raw.eggs),
      sanctuary,
      economy: sanitizeEconomy(raw.economy),
      living: sanitizeLiving(raw.living),
      arena,
      session: sanitizeSession(raw.session),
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
      sanctuary: {
        activeCompanionId: s.sanctuary.activeCompanionId,
        petCounts: { ...s.sanctuary.petCounts },
        lastPetAt: { ...s.sanctuary.lastPetAt },
        claimedMilestones: s.sanctuary.claimedMilestones.slice(),
      },
      economy: {
        inventory: { ...s.economy.inventory },
        forageReadyAt: { ...s.economy.forageReadyAt },
        upgrades: { ...s.economy.upgrades },
        decor: s.economy.decor.slice(),
        totalEarned: s.economy.totalEarned,
      },
      living: {
        timeMode: s.living.timeMode,
        taskDate: s.living.taskDate,
        taskRound: s.living.taskRound,
        tasks: s.living.tasks.slice(),
        taskProgress: { ...s.living.taskProgress },
        claimedTasks: s.living.claimedTasks.slice(),
        streak: s.living.streak,
        lastStreakDate: s.living.lastStreakDate,
        visitedLandmarks: s.living.visitedLandmarks.slice(),
        lastHuntAt: s.living.lastHuntAt,
      },
      arena: {
        wins: s.arena.wins,
        losses: s.arena.losses,
        raidsCleared: s.arena.raidsCleared,
        trophies: s.arena.trophies,
        streak: s.arena.streak,
        bestStreak: s.arena.bestStreak,
        selectedFighterId: s.arena.selectedFighterId,
        clearedRivalIds: s.arena.clearedRivalIds.slice(),
        rivalCooldowns: { ...s.arena.rivalCooldowns },
        history: s.arena.history.map((h) => ({ ...h })),
      },
      session: {
        lastX: s.session.lastX,
        lastY: s.session.lastY,
        zoom: s.session.zoom,
      },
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
      state.economy.totalEarned = Math.min(999999999, (state.economy.totalEarned || 0) + cAdd);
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

    function getActiveCompanion() {
      const id = state.sanctuary.activeCompanionId;
      if (id && state.hatchedCreatures.indexOf(id) === -1) return null;
      return id;
    }

    function setActiveCompanion(id) {
      if (id === null || id === '') {
        state.sanctuary.activeCompanionId = null;
        return save();
      }
      if (typeof id !== 'string' || state.hatchedCreatures.indexOf(id) === -1) {
        return false;
      }
      state.sanctuary.activeCompanionId = id;
      return save();
    }

    function getPetCount(id) {
      if (typeof id !== 'string' || !id) return 0;
      return state.sanctuary.petCounts[id] || 0;
    }

    function getLastPetAt(id) {
      if (typeof id !== 'string' || !id) return 0;
      return state.sanctuary.lastPetAt[id] || 0;
    }

    function recordPet(id, nowMs, skipCooldown) {
      if (typeof id !== 'string' || state.hatchedCreatures.indexOf(id) === -1) return 0;
      const next = Math.min(99999, (state.sanctuary.petCounts[id] || 0) + 1);
      state.sanctuary.petCounts[id] = next;
      if (!skipCooldown) {
        const ts = clampNumber(nowMs, Date.now(), 0, Number.MAX_SAFE_INTEGER);
        state.sanctuary.lastPetAt[id] = Math.floor(ts);
      }
      save();
      return next;
    }

    function hasClaimedMilestone(key) {
      return typeof key === 'string' && state.sanctuary.claimedMilestones.indexOf(key) !== -1;
    }

    function claimMilestone(key) {
      if (typeof key !== 'string' || !key) return false;
      if (state.sanctuary.claimedMilestones.indexOf(key) !== -1) return false;
      state.sanctuary.claimedMilestones.push(key);
      save();
      return true;
    }

    function spendCoins(amount) {
      const cost = Math.floor(clampNumber(amount, 0, 0, 999999999));
      if (cost <= 0) return true;
      if (state.profile.coins < cost) return false;
      state.profile.coins -= cost;
      save();
      return true;
    }

    function getResourceCount(id) {
      if (typeof id !== 'string' || !id) return 0;
      return state.economy.inventory[id] || 0;
    }

    function addResource(id, delta) {
      if (typeof id !== 'string' || !id) return 0;
      const amt = Math.floor(clampNumber(delta, 0, -99999, 99999));
      const next = Math.max(0, Math.min(99999, (state.economy.inventory[id] || 0) + amt));
      if (next > 0) state.economy.inventory[id] = next;
      else delete state.economy.inventory[id];
      save();
      return next;
    }

    function spendResources(costMap) {
      if (!costMap || typeof costMap !== 'object') return true;
      const keys = Object.keys(costMap);
      for (let i = 0; i < keys.length; i++) {
        const k = keys[i];
        const need = Math.floor(clampNumber(costMap[k], 0, 0, 99999));
        if (need > 0 && (state.economy.inventory[k] || 0) < need) return false;
      }
      for (let i = 0; i < keys.length; i++) {
        const k = keys[i];
        const need = Math.floor(clampNumber(costMap[k], 0, 0, 99999));
        if (need <= 0) continue;
        const next = (state.economy.inventory[k] || 0) - need;
        if (next > 0) state.economy.inventory[k] = next;
        else delete state.economy.inventory[k];
      }
      save();
      return true;
    }

    function getForageReadyAt(nodeId) {
      if (typeof nodeId !== 'string' || !nodeId) return 0;
      return state.economy.forageReadyAt[nodeId] || 0;
    }

    function setForageReadyAt(nodeId, ts) {
      if (typeof nodeId !== 'string' || !nodeId) return false;
      const clean = Math.floor(clampNumber(ts, 0, 0, Number.MAX_SAFE_INTEGER));
      if (clean > 0) state.economy.forageReadyAt[nodeId] = clean;
      else delete state.economy.forageReadyAt[nodeId];
      return save();
    }

    function getUpgradeLevel(buildingId) {
      if (buildingId !== 'house' && buildingId !== 'incubator') return 1;
      return state.economy.upgrades[buildingId] || 1;
    }

    function setUpgradeLevel(buildingId, lvl) {
      if (buildingId !== 'house' && buildingId !== 'incubator') return false;
      const clean = Math.floor(clampNumber(lvl, 1, 1, 3));
      state.economy.upgrades[buildingId] = clean;
      return save();
    }

    function hasDecor(id) {
      return typeof id === 'string' && state.economy.decor.indexOf(id) !== -1;
    }

    function unlockDecor(id) {
      if (typeof id !== 'string' || !id) return false;
      if (state.economy.decor.indexOf(id) !== -1) return false;
      state.economy.decor.push(id);
      save();
      return true;
    }

    function getUnlockedDecor() {
      return state.economy.decor.slice();
    }

    function getTimeMode() {
      return state.living.timeMode || 'auto';
    }

    function setTimeMode(mode) {
      if (mode !== 'auto' && mode !== 'day' && mode !== 'golden' && mode !== 'twilight') return false;
      state.living.timeMode = mode;
      return save();
    }

    function syncDailyTasks(dateKey, pickedIds) {
      if (state.living.taskDate === dateKey && state.living.tasks.length === 3) {
        return false;
      }
      state.living.taskDate = dateKey;
      state.living.taskRound = 0;
      state.living.tasks = sanitizeStringList(pickedIds).slice(0, 3);
      state.living.taskProgress = {};
      state.living.claimedTasks = [];
      state.living.visitedLandmarks = [];
      return save();
    }

    function refreshDailyTasks(dateKey, pickFn) {
      if (state.living.claimedTasks.length < state.living.tasks.length) return false;
      const nextRound = (state.living.taskRound || 0) + 1;
      state.living.taskDate = dateKey;
      state.living.taskRound = nextRound;
      state.living.tasks = sanitizeStringList(pickFn(dateKey, nextRound)).slice(0, 3);
      state.living.taskProgress = {};
      state.living.claimedTasks = [];
      state.living.visitedLandmarks = [];
      return save();
    }

    function getTaskProgress(taskId) {
      if (typeof taskId !== 'string' || !taskId) return 0;
      return state.living.taskProgress[taskId] || 0;
    }

    function isTaskClaimed(taskId) {
      return typeof taskId === 'string' && state.living.claimedTasks.indexOf(taskId) !== -1;
    }

    function addTaskProgress(eventType, amount, taskDefs) {
      if (!eventType || !Array.isArray(taskDefs) || amount <= 0) return [];
      const newlyCompleted = [];
      let changed = false;
      for (let i = 0; i < state.living.tasks.length; i++) {
        const tid = state.living.tasks[i];
        if (state.living.claimedTasks.indexOf(tid) !== -1) continue;
        const def = taskDefs.find((d) => d.id === tid);
        if (!def || def.event !== eventType) continue;
        const prev = state.living.taskProgress[tid] || 0;
        if (prev >= def.target) continue;
        const next = Math.min(def.target, prev + amount);
        state.living.taskProgress[tid] = next;
        changed = true;
        if (prev < def.target && next >= def.target) {
          newlyCompleted.push(def);
        }
      }
      if (changed) save();
      return newlyCompleted;
    }

    function claimDailyTask(taskId, dateKey) {
      if (typeof taskId !== 'string' || !taskId) return false;
      if (state.living.tasks.indexOf(taskId) === -1) return false;
      if (state.living.claimedTasks.indexOf(taskId) !== -1) return false;
      state.living.claimedTasks.push(taskId);
      if (dateKey && state.living.claimedTasks.length === state.living.tasks.length && state.living.lastStreakDate !== dateKey) {
        // Check if yesterday continued streak
        let nextStreak = 1;
        if (state.living.lastStreakDate) {
          const prevMs = Date.parse(state.living.lastStreakDate + 'T00:00:00');
          const curMs = Date.parse(dateKey + 'T00:00:00');
          const diffDays = Math.round((curMs - prevMs) / 86400000);
          if (diffDays === 1) nextStreak = (state.living.streak || 0) + 1;
          else if (diffDays === 0) nextStreak = Math.max(1, state.living.streak || 1);
        }
        state.living.streak = Math.min(9999, nextStreak);
        state.living.lastStreakDate = dateKey;
      }
      save();
      return true;
    }

    function getStreak() {
      return state.living.streak || 0;
    }

    function recordVisitedLandmark(landmarkId) {
      if (typeof landmarkId !== 'string' || !landmarkId) return false;
      if (state.living.visitedLandmarks.indexOf(landmarkId) !== -1) return false;
      state.living.visitedLandmarks.push(landmarkId);
      save();
      return true;
    }

    function getLastHuntAt() {
      return state.living.lastHuntAt || 0;
    }

    function setLastHuntAt(ts) {
      state.living.lastHuntAt = Math.floor(clampNumber(ts, 0, 0, Number.MAX_SAFE_INTEGER));
      return save();
    }

    function getClaimableTaskCount(taskDefs) {
      if (!Array.isArray(taskDefs)) return 0;
      let count = 0;
      for (let i = 0; i < state.living.tasks.length; i++) {
        const tid = state.living.tasks[i];
        if (state.living.claimedTasks.indexOf(tid) !== -1) continue;
        const def = taskDefs.find((d) => d.id === tid);
        if (def && (state.living.taskProgress[tid] || 0) >= def.target) count += 1;
      }
      return count;
    }

    function getArenaStats() {
      return {
        wins: state.arena.wins,
        losses: state.arena.losses,
        raidsCleared: state.arena.raidsCleared,
        trophies: state.arena.trophies,
        streak: state.arena.streak,
        bestStreak: state.arena.bestStreak,
        selectedFighterId: state.arena.selectedFighterId,
        clearedRivalIds: state.arena.clearedRivalIds.slice(),
        rivalCooldowns: { ...state.arena.rivalCooldowns },
        history: state.arena.history.map((h) => ({ ...h })),
      };
    }

    function getSelectedFighter() {
      const id = state.arena.selectedFighterId;
      if (id && state.hatchedCreatures.indexOf(id) === -1) return null;
      return id;
    }

    function setSelectedFighter(id) {
      if (id === null || id === '') {
        state.arena.selectedFighterId = null;
        return save();
      }
      if (typeof id !== 'string' || state.hatchedCreatures.indexOf(id) === -1) return false;
      state.arena.selectedFighterId = id;
      return save();
    }

    function hasClearedRival(rivalId) {
      return typeof rivalId === 'string' && state.arena.clearedRivalIds.indexOf(rivalId) !== -1;
    }

    function getRivalCooldownReadyAt(rivalId) {
      if (typeof rivalId !== 'string' || !rivalId) return 0;
      return state.arena.rivalCooldowns[rivalId] || 0;
    }

    function recordBattleResult(entry) {
      if (!entry || typeof entry !== 'object') return false;
      const outcome = entry.outcome === 'victory' || entry.outcome === 'defeat' ? entry.outcome : 'retreat';
      if (outcome === 'victory') {
        state.arena.wins = Math.min(999999, state.arena.wins + 1);
        state.arena.streak = Math.min(99999, state.arena.streak + 1);
        if (state.arena.streak > state.arena.bestStreak) state.arena.bestStreak = state.arena.streak;
        state.arena.trophies = Math.min(999999, state.arena.trophies + Math.max(0, Math.floor(clampNumber(entry.trophiesDelta, 0, 0, 9999))));
        if (entry.mode === 'raid') {
          state.arena.raidsCleared = Math.min(999999, state.arena.raidsCleared + 1);
          if (typeof entry.rivalId === 'string' && entry.rivalId && state.arena.clearedRivalIds.indexOf(entry.rivalId) === -1) {
            state.arena.clearedRivalIds.push(entry.rivalId);
          }
          if (typeof entry.rivalId === 'string' && entry.rivalId && entry.cooldownReadyAt > 0) {
            state.arena.rivalCooldowns[entry.rivalId] = Math.floor(clampNumber(entry.cooldownReadyAt, 0, 0, Number.MAX_SAFE_INTEGER));
          }
        }
      } else if (outcome === 'defeat') {
        state.arena.losses = Math.min(999999, state.arena.losses + 1);
        state.arena.streak = 0;
      } else {
        state.arena.streak = 0;
      }
      state.arena.history.unshift({
        mode: entry.mode === 'raid' ? 'raid' : 'spar',
        title: typeof entry.title === 'string' ? entry.title.slice(0, 40) : 'Match',
        outcome,
        trophiesDelta: Math.floor(clampNumber(entry.trophiesDelta, 0, 0, 9999)),
        coins: Math.floor(clampNumber(entry.coins, 0, 0, 999999)),
        at: Math.floor(clampNumber(entry.at, Date.now(), 0, Number.MAX_SAFE_INTEGER)),
      });
      if (state.arena.history.length > 8) state.arena.history.length = 8;
      return save();
    }

    function getSession() {
      return {
        lastX: state.session.lastX,
        lastY: state.session.lastY,
        zoom: state.session.zoom,
      };
    }

    function setSession(patch) {
      if (!patch || typeof patch !== 'object') return false;
      if (patch.lastX !== undefined) {
        state.session.lastX = patch.lastX === null ? null : clampNumber(patch.lastX, state.session.lastX, 0, 1680);
      }
      if (patch.lastY !== undefined) {
        state.session.lastY = patch.lastY === null ? null : clampNumber(patch.lastY, state.session.lastY, 0, 1120);
      }
      if (patch.zoom !== undefined) {
        state.session.zoom = patch.zoom === null ? null : clampNumber(patch.zoom, state.session.zoom, 0.78, 1.32);
      }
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
      getActiveCompanion,
      setActiveCompanion,
      getPetCount,
      getLastPetAt,
      recordPet,
      hasClaimedMilestone,
      claimMilestone,
      spendCoins,
      getResourceCount,
      addResource,
      spendResources,
      getForageReadyAt,
      setForageReadyAt,
      getUpgradeLevel,
      setUpgradeLevel,
      hasDecor,
      unlockDecor,
      getUnlockedDecor,
      getTimeMode,
      setTimeMode,
      syncDailyTasks,
      refreshDailyTasks,
      getTaskProgress,
      isTaskClaimed,
      addTaskProgress,
      claimDailyTask,
      getStreak,
      recordVisitedLandmark,
      getLastHuntAt,
      setLastHuntAt,
      getClaimableTaskCount,
      getArenaStats,
      getSelectedFighter,
      setSelectedFighter,
      hasClearedRival,
      getRivalCooldownReadyAt,
      recordBattleResult,
      getSession,
      setSession,
    };
  }

  global.PHSave = {
    STORAGE_KEY,
    SAVE_VERSION,
    createSave,
  };
})(window);
