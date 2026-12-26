/**
 * POCKET HEIST — Economy, Foraging, Upgrades & Decor Catalog (Stage 5)
 * Pure data definitions and balance helpers shared by world, renderer, sprites, and UI.
 */
(function (global) {
  'use strict';

  const RESOURCES = {
    berries: {
      id: 'berries',
      name: 'Sunberries',
      shortName: 'Berries',
      color: '#E0526F',
      glow: 'rgba(244, 114, 142, 0.72)',
      sellValue: 12,
      affinity: ['fernpip', 'bramblefox', 'amberowl'],
    },
    dew: {
      id: 'dew',
      name: 'Spring Dew',
      shortName: 'Dew',
      color: '#4CC9F0',
      glow: 'rgba(116, 224, 255, 0.76)',
      sellValue: 15,
      affinity: ['tempestlynx', 'rippleotter', 'pebblepup'],
    },
    shards: {
      id: 'shards',
      name: 'Crystal Shard',
      shortName: 'Shards',
      color: '#72A8FF',
      glow: 'rgba(138, 196, 255, 0.8)',
      sellValue: 22,
      affinity: ['bramblefox', 'tempestlynx', 'astralkirin', 'amberowl'],
    },
    clover: {
      id: 'clover',
      name: 'Golden Clover',
      shortName: 'Clover',
      color: '#F5C445',
      glow: 'rgba(255, 228, 116, 0.78)',
      sellValue: 25,
      affinity: ['fernpip', 'pebblepup', 'solarisstag'],
    },
  };

  const RESOURCE_LIST = ['berries', 'dew', 'shards', 'clover'];

  const FORAGE_NODES = [
    {
      id: 'forage_berries',
      type: 'forage_node',
      resourceId: 'berries',
      x: 392,
      y: 658,
      radius: 76,
      respawnSeconds: 25,
      baseCoins: 8,
      baseXp: 6,
      promptLabel: 'Pick Berries',
      shortKey: 'E',
      title: 'Sunberry Bramble',
      subtitle: 'Foraging Spot • West Meadow',
    },
    {
      id: 'forage_dew',
      type: 'forage_node',
      resourceId: 'dew',
      x: 1134,
      y: 596,
      radius: 76,
      respawnSeconds: 30,
      baseCoins: 10,
      baseXp: 7,
      promptLabel: 'Gather Dew',
      shortKey: 'E',
      title: 'Spring Dew Stones',
      subtitle: 'Foraging Spot • Pond Shore',
    },
    {
      id: 'forage_shards',
      type: 'forage_node',
      resourceId: 'shards',
      x: 936,
      y: 292,
      radius: 78,
      respawnSeconds: 35,
      baseCoins: 14,
      baseXp: 9,
      promptLabel: 'Collect Shard',
      shortKey: 'E',
      title: 'Azure Crystal Vein',
      subtitle: 'Foraging Spot • North Grove',
    },
    {
      id: 'forage_clover',
      type: 'forage_node',
      resourceId: 'clover',
      x: 894,
      y: 782,
      radius: 76,
      respawnSeconds: 40,
      baseCoins: 16,
      baseXp: 10,
      promptLabel: 'Pluck Clover',
      shortKey: 'E',
      title: 'Sunlit Clover Patch',
      subtitle: 'Foraging Spot • South Meadow',
    },
  ];

  const SHOP_ITEMS = [
    {
      id: 'sunberry_treat',
      name: 'Sunberry Treat',
      desc: 'Feed any hatched creature for +2 Bond, +15% XP, and an instant love burst.',
      coinCost: 35,
      craftCost: { berries: 3 },
      icon: 'treat',
      accent: '#E0526F',
    },
    {
      id: 'hearth_ember',
      name: 'Hearth Ember',
      desc: 'Boost any incubating egg by -20s immediately inside the Hatchery.',
      coinCost: 45,
      craftCost: { shards: 2 },
      icon: 'ember',
      accent: '#F59F2A',
    },
  ];

  const HARVEST_CRATE = {
    id: 'harvest_crate',
    name: 'Harvest Crate Order',
    desc: 'Bundle 1 of each island resource for a big coin & XP payout.',
    cost: { berries: 1, dew: 1, shards: 1, clover: 1 },
    rewardCoins: 125,
    rewardXp: 25,
  };

  const UPGRADES = {
    house: [
      {
        level: 2,
        name: 'Garden Extension',
        desc: 'Adds roof bunting garland, lush side flower beds, and glowing blooms. Grants +10% bonus coins from foraging & sales.',
        coinCost: 150,
        resourceCost: { berries: 2 },
        coinBonusPct: 10,
      },
      {
        level: 3,
        name: 'Sunhearth Lodge',
        desc: 'Adds a golden gable crest, twin porch lanterns, and hearth sparks. Grants +25% bonus coins from all island activities.',
        coinCost: 320,
        resourceCost: { shards: 2 },
        coinBonusPct: 25,
      },
    ],
    incubator: [
      {
        level: 2,
        name: 'Crystal Warmers',
        desc: 'Adds glowing crystal pillar sconces. Incubation runs 30% faster and Warm boosts -12s.',
        coinCost: 120,
        resourceCost: { dew: 2 },
        speedMult: 0.7,
        warmSeconds: 12,
        hatchBonusPct: 0,
      },
      {
        level: 3,
        name: 'Sunhearth Canopy',
        desc: 'Adds a golden sunbeam crown & twin star lanterns. Incubation runs 50% faster with +25% hatch rewards.',
        coinCost: 260,
        resourceCost: { clover: 2 },
        speedMult: 0.5,
        warmSeconds: 15,
        hatchBonusPct: 25,
      },
    ],
  };

  const DECOR_ITEMS = [
    {
      id: 'lantern_arch',
      name: 'Golden Plaza Lanterns',
      desc: 'Warm glowing fairy lanterns framing Sunmeadow’s central stone plaza.',
      coinCost: 90,
      resourceCost: {},
      x: 840,
      y: 500,
    },
    {
      id: 'picnic_blanket',
      name: 'Meadow Picnic Nook',
      desc: 'A cozy woven blanket with teapot & fruit bowl near the southern flowers.',
      coinCost: 110,
      resourceCost: { berries: 2 },
      x: 718,
      y: 800,
    },
    {
      id: 'wind_chimes',
      name: 'Crystal Pond Chimes',
      desc: 'Shimmering azure wind chimes & lotus glow lantern beside the lookout dock.',
      coinCost: 140,
      resourceCost: { dew: 2 },
      x: 984,
      y: 652,
    },
  ];

  function getHouseCoinMultiplier(houseLevel) {
    if (houseLevel >= 3) return 1.25;
    if (houseLevel >= 2) return 1.1;
    return 1.0;
  }

  function getIncubatorStats(incubatorLevel) {
    if (incubatorLevel >= 3) return { speedMult: 0.5, warmSeconds: 15, hatchBonusMult: 1.25 };
    if (incubatorLevel >= 2) return { speedMult: 0.7, warmSeconds: 12, hatchBonusMult: 1.0 };
    return { speedMult: 1.0, warmSeconds: 10, hatchBonusMult: 1.0 };
  }

  function getNextUpgrade(buildingId, currentLevel) {
    const list = UPGRADES[buildingId];
    if (!list) return null;
    for (let i = 0; i < list.length; i++) {
      if (list[i].level > currentLevel) return list[i];
    }
    return null;
  }

  function getForageNodeById(nodeId) {
    for (let i = 0; i < FORAGE_NODES.length; i++) {
      if (FORAGE_NODES[i].id === nodeId) return FORAGE_NODES[i];
    }
    return null;
  }

  function formatCost(coinCost, resourceCost) {
    const parts = [];
    if (coinCost > 0) parts.push(`${coinCost}g`);
    if (resourceCost && typeof resourceCost === 'object') {
      const keys = Object.keys(resourceCost);
      for (let i = 0; i < keys.length; i++) {
        const k = keys[i];
        const amt = resourceCost[k];
        if (amt > 0 && RESOURCES[k]) {
          parts.push(`${amt} ${RESOURCES[k].shortName}`);
        }
      }
    }
    return parts.join(' + ');
  }

  function canAffordResources(save, resourceCost) {
    if (!resourceCost || typeof resourceCost !== 'object') return true;
    const keys = Object.keys(resourceCost);
    for (let i = 0; i < keys.length; i++) {
      const k = keys[i];
      const need = resourceCost[k] || 0;
      if (need > 0 && (!save || save.getResourceCount(k) < need)) return false;
    }
    return true;
  }

  const TIME_MODES = ['auto', 'day', 'golden', 'twilight'];
  const TIME_MODE_LABELS = {
    auto: 'Auto',
    day: 'Day',
    golden: 'Golden',
    twilight: 'Twilight',
  };

  const TREASURE_HUNT_COOLDOWN_MS = 12000;

  const FAST_TRAVEL_SPOTS = [
    { id: 'plaza', name: 'Central Plaza', x: 840, y: 540, desc: 'Spawn medallion & island hub' },
    { id: 'cottage', name: 'Timberveil Cottage', x: 535, y: 492, desc: 'Home base & upgrades' },
    { id: 'hatchery', name: 'Egg Hatchery', x: 1145, y: 500, desc: 'Incubation station' },
    { id: 'shrine', name: 'Crystal Grove', x: 840, y: 316, desc: 'North shrine & shards' },
    { id: 'arena', name: 'Sparring Arena', x: 700, y: 428, desc: 'Battles & NPC rival raids' },
    { id: 'waterfall', name: 'Whispering Falls', x: 960, y: 704, desc: 'Pond dock & dew shore' },
  ];

  const DAILY_TASKS = [
    {
      id: 'forage_2',
      event: 'forage',
      title: 'Island Forager',
      desc: 'Gather from any 2 foraging spots',
      target: 2,
      coins: 55,
      xp: 16,
      bonusResource: 'berries',
    },
    {
      id: 'pet_2',
      event: 'pet',
      title: 'Warm Companionship',
      desc: 'Pet or treat a hatched creature 2 times',
      target: 2,
      coins: 50,
      xp: 18,
      bonusResource: 'dew',
    },
    {
      id: 'market_1',
      event: 'market',
      title: 'Meadow Trader',
      desc: 'Sell a good or fill a Harvest Crate',
      target: 1,
      coins: 45,
      xp: 14,
      bonusResource: 'clover',
    },
    {
      id: 'walk_350',
      event: 'walk',
      title: 'Sunmeadow Stroll',
      desc: 'Explore 350 steps across the island',
      target: 350,
      coins: 40,
      xp: 15,
      bonusResource: 'berries',
    },
    {
      id: 'visit_2',
      event: 'visit',
      title: 'Trail Scout',
      desc: 'Inspect 2 landmarks or habitats today',
      target: 2,
      coins: 50,
      xp: 16,
      bonusResource: 'shards',
    },
    {
      id: 'hunt_1',
      event: 'hunt',
      title: 'Hidden Trinket',
      desc: 'Send a creature to Sniff Treasure once',
      target: 1,
      coins: 60,
      xp: 20,
      bonusResource: 'shards',
    },
    {
      id: 'battle_1',
      event: 'battle',
      title: 'Arena Challenger',
      desc: 'Win 1 spar or NPC rival raid',
      target: 1,
      coins: 65,
      xp: 22,
      bonusResource: 'clover',
    },
  ];

  function getTodayKey(nowMs) {
    const d = new Date(nowMs || Date.now());
    const y = d.getFullYear();
    const m = d.getMonth() + 1;
    const day = d.getDate();
    return `${y}-${m < 10 ? '0' : ''}${m}-${day < 10 ? '0' : ''}${day}`;
  }

  function getDailyTaskDef(taskId) {
    for (let i = 0; i < DAILY_TASKS.length; i++) {
      if (DAILY_TASKS[i].id === taskId) return DAILY_TASKS[i];
    }
    return null;
  }

  function getBondHuntMultiplier(petCount) {
    const c = Math.max(0, petCount || 0);
    if (c >= 10) return 2.0;
    if (c >= 6) return 1.5;
    if (c >= 3) return 1.25;
    return 1.0;
  }

  function pickDailyTasks(dateKey, seedOffset) {
    // Deterministic daily shuffle using dateKey + optional refresh offset
    let h = seedOffset ? seedOffset * 2654435761 : 0;
    const str = String(dateKey || '2026-01-01');
    for (let i = 0; i < str.length; i++) {
      h = (h * 31 + str.charCodeAt(i)) >>> 0;
    }
    const pool = DAILY_TASKS.map((t) => t.id);
    for (let i = pool.length - 1; i > 0; i--) {
      h = (h * 1664525 + 1013904223) >>> 0;
      const j = h % (i + 1);
      const tmp = pool[i];
      pool[i] = pool[j];
      pool[j] = tmp;
    }
    return pool.slice(0, 3);
  }

  global.PHEconomy = {
    RESOURCES,
    RESOURCE_LIST,
    FORAGE_NODES,
    SHOP_ITEMS,
    HARVEST_CRATE,
    UPGRADES,
    DECOR_ITEMS,
    TIME_MODES,
    TIME_MODE_LABELS,
    TREASURE_HUNT_COOLDOWN_MS,
    FAST_TRAVEL_SPOTS,
    DAILY_TASKS,
    getTodayKey,
    getDailyTaskDef,
    getBondHuntMultiplier,
    pickDailyTasks,
    getHouseCoinMultiplier,
    getIncubatorStats,
    getNextUpgrade,
    getForageNodeById,
    formatCost,
    canAffordResources,
  };
})(window);
