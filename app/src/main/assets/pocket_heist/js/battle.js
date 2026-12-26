/**
 * POCKET HEIST — Stage 7 Battles & Rival Island Raids Engine
 * Pure combat rules, elemental affinities, Bond/Level scaling, NPC rival
 * islands, turn resolution, and reward math. Zero DOM dependencies.
 */
(function (global) {
  'use strict';

  const ELEMENTS = {
    flora: { id: 'flora', name: 'Flora', strongAgainst: 'storm', weakAgainst: 'ember', color: '#4B963B' },
    ember: { id: 'ember', name: 'Ember', strongAgainst: 'flora', weakAgainst: 'storm', color: '#DC5B2F' },
    storm: { id: 'storm', name: 'Storm', strongAgainst: 'ember', weakAgainst: 'flora', color: '#5A5CE0' },
  };

  const CREATURE_COMBAT = {
    fernpip: {
      id: 'fernpip',
      name: 'Fernpip',
      element: 'flora',
      baseHp: 96,
      baseAtk: 18,
      baseDef: 11,
      baseSpd: 12,
      moves: [
        { id: 'petal_toss', name: 'Petal Toss', type: 'attack', element: 'flora', power: 1.0, energyCost: 0, energyGain: 16, desc: 'Strike & +16 EN' },
        { id: 'dewy_mend', name: 'Dewy Mend', type: 'heal', element: 'flora', healPct: 0.34, energyCost: 24, energyGain: 0, desc: 'Heal 34% HP' },
        { id: 'bramble_burst', name: 'Bramble Burst', type: 'special', element: 'flora', power: 1.55, healPct: 0.1, energyCost: 38, energyGain: 0, desc: 'Heavy Flora + small heal' },
      ],
    },
    bramblefox: {
      id: 'bramblefox',
      name: 'Bramblefox',
      element: 'ember',
      baseHp: 92,
      baseAtk: 22,
      baseDef: 10,
      baseSpd: 16,
      moves: [
        { id: 'spark_nip', name: 'Spark Nip', type: 'attack', element: 'ember', power: 1.02, energyCost: 0, energyGain: 16, desc: 'Strike & +16 EN' },
        { id: 'hearth_guard', name: 'Hearth Guard', type: 'buff', element: 'ember', guardPct: 0.45, atkBoost: 0.25, energyCost: 20, energyGain: 8, desc: 'Shield -45% & +ATK' },
        { id: 'cinder_dash', name: 'Cinder Dash', type: 'special', element: 'ember', power: 1.65, critBonus: 0.18, energyCost: 40, energyGain: 0, desc: 'High-crit Ember hit' },
      ],
    },
    tempestlynx: {
      id: 'tempestlynx',
      name: 'Tempestlynx',
      element: 'storm',
      baseHp: 108,
      baseAtk: 24,
      baseDef: 13,
      baseSpd: 18,
      moves: [
        { id: 'static_swipe', name: 'Static Swipe', type: 'attack', element: 'storm', power: 1.0, energyCost: 0, energyGain: 16, desc: 'Strike & +16 EN' },
        { id: 'gale_focus', name: 'Gale Focus', type: 'buff', element: 'storm', guardPct: 0.3, atkBoost: 0.35, energyCost: 20, energyGain: 10, desc: 'Guard -30% & +35% ATK' },
        { id: 'volt_pounce', name: 'Volt Pounce', type: 'special', element: 'storm', power: 1.72, pierce: 0.25, energyCost: 44, energyGain: 0, desc: 'Piercing Storm burst' },
      ],
    },
    pebblepup: {
      id: 'pebblepup',
      name: 'Pebblepup',
      element: 'flora',
      baseHp: 104,
      baseAtk: 17,
      baseDef: 14,
      baseSpd: 11,
      moves: [
        { id: 'pebble_boop', name: 'Pebble Boop', type: 'attack', element: 'flora', power: 0.98, energyCost: 0, energyGain: 17, desc: 'Strike & +17 EN' },
        { id: 'moss_curl', name: 'Moss Curl', type: 'buff', element: 'flora', guardPct: 0.48, atkBoost: 0.2, energyCost: 18, energyGain: 8, desc: 'Guard -48% & +ATK' },
        { id: 'cairn_tumble', name: 'Cairn Tumble', type: 'special', element: 'flora', power: 1.52, pierce: 0.2, energyCost: 38, energyGain: 0, desc: 'Sturdy Flora slam' },
      ],
    },
    rippleotter: {
      id: 'rippleotter',
      name: 'Rippleotter',
      element: 'storm',
      baseHp: 96,
      baseAtk: 21,
      baseDef: 11,
      baseSpd: 17,
      moves: [
        { id: 'splash_snap', name: 'Splash Snap', type: 'attack', element: 'storm', power: 1.0, energyCost: 0, energyGain: 17, desc: 'Strike & +17 EN' },
        { id: 'pearl_rinse', name: 'Pearl Rinse', type: 'heal', element: 'storm', healPct: 0.36, energyCost: 24, energyGain: 0, desc: 'Heal 36% HP' },
        { id: 'tide_spiral', name: 'Tide Spiral', type: 'special', element: 'storm', power: 1.62, critBonus: 0.16, energyCost: 40, energyGain: 0, desc: 'Swift Storm whirl' },
      ],
    },
    amberowl: {
      id: 'amberowl',
      name: 'Amberowl',
      element: 'ember',
      baseHp: 102,
      baseAtk: 25,
      baseDef: 12,
      baseSpd: 16,
      moves: [
        { id: 'plume_dart', name: 'Plume Dart', type: 'attack', element: 'ember', power: 1.02, energyCost: 0, energyGain: 16, desc: 'Strike & +16 EN' },
        { id: 'lantern_warmth', name: 'Lantern Glow', type: 'heal', element: 'ember', healPct: 0.38, energyCost: 24, energyGain: 0, desc: 'Heal 38% HP' },
        { id: 'dusk_flare', name: 'Dusk Flare', type: 'special', element: 'ember', power: 1.72, critBonus: 0.2, energyCost: 42, energyGain: 0, desc: 'Radiant Ember strike' },
      ],
    },
    solarisstag: {
      id: 'solarisstag',
      name: 'Solarisstag',
      element: 'flora',
      baseHp: 122,
      baseAtk: 26,
      baseDef: 15,
      baseSpd: 17,
      moves: [
        { id: 'sun_antler', name: 'Sun Antler', type: 'attack', element: 'flora', power: 1.05, energyCost: 0, energyGain: 17, desc: 'Strike & +17 EN' },
        { id: 'dawn_bloom', name: 'Dawn Bloom', type: 'heal', element: 'flora', healPct: 0.42, energyCost: 24, energyGain: 0, desc: 'Heal 42% HP' },
        { id: 'solstice_beam', name: 'Solstice Beam', type: 'special', element: 'flora', power: 1.82, healPct: 0.14, energyCost: 42, energyGain: 0, desc: 'Golden Flora + heal' },
      ],
    },
    astralkirin: {
      id: 'astralkirin',
      name: 'Astralkirin',
      element: 'storm',
      baseHp: 118,
      baseAtk: 28,
      baseDef: 14,
      baseSpd: 20,
      moves: [
        { id: 'star_hoof', name: 'Star Hoof', type: 'attack', element: 'storm', power: 1.06, energyCost: 0, energyGain: 18, desc: 'Strike & +18 EN' },
        { id: 'nebula_veil', name: 'Nebula Veil', type: 'buff', element: 'storm', guardPct: 0.42, atkBoost: 0.35, energyCost: 20, energyGain: 10, desc: 'Guard -42% & +35% ATK' },
        { id: 'starfall_surge', name: 'Starfall Surge', type: 'special', element: 'storm', power: 1.88, pierce: 0.3, energyCost: 44, energyGain: 0, desc: 'Piercing mythic burst' },
      ],
    },
  };

  const RIVAL_ISLANDS = [
    {
      id: 'mossy_hollow',
      name: 'Mossy Hollow',
      rivalName: 'NPC Scout Wren',
      difficulty: 'Easy',
      diffKey: 'easy',
      cooldownSeconds: 30,
      recommended: 'Any Hatched Creature',
      desc: 'A shaded glade guarded by a lively wild sproutling. Ideal for your first island raid.',
      squad: [{ speciesId: 'fernpip', level: 1, bondPets: 0, hpScale: 0.86, atkScale: 0.82, label: 'Wild Fernpip' }],
      rewardCoins: 45,
      rewardXp: 18,
      firstClearBonusCoins: 40,
      trophiesWin: 10,
      loot: [{ resourceId: 'berries', qty: 2 }],
    },
    {
      id: 'embercrag_cove',
      name: 'Embercrag Cove',
      rivalName: 'NPC Keeper Rowan',
      difficulty: 'Medium',
      diffKey: 'medium',
      cooldownSeconds: 45,
      recommended: 'Friendly Bond or LV 2+',
      desc: 'Warm volcanic stones where a spirited hearth-fox and meadow buddy patrol together.',
      squad: [
        { speciesId: 'bramblefox', level: 2, bondPets: 3, hpScale: 0.92, atkScale: 0.88, label: 'Cove Bramblefox' },
        { speciesId: 'fernpip', level: 2, bondPets: 2, hpScale: 0.88, atkScale: 0.84, label: 'Cove Fernpip' },
      ],
      rewardCoins: 80,
      rewardXp: 26,
      firstClearBonusCoins: 65,
      trophiesWin: 20,
      loot: [
        { resourceId: 'dew', qty: 1 },
        { resourceId: 'berries', qty: 1 },
      ],
    },
    {
      id: 'stormspire_atoll',
      name: 'Stormspire Atoll',
      rivalName: 'NPC Warden Lyra',
      difficulty: 'Hard',
      diffKey: 'hard',
      cooldownSeconds: 60,
      recommended: 'Devoted Bond or LV 3+',
      desc: 'A windswept crystal spire watched over by a fierce Stormlynx and its Ember partner.',
      squad: [
        { speciesId: 'tempestlynx', level: 3, bondPets: 6, hpScale: 1.0, atkScale: 0.92, label: 'Spire Tempestlynx' },
        { speciesId: 'bramblefox', level: 3, bondPets: 4, hpScale: 0.95, atkScale: 0.9, label: 'Spire Bramblefox' },
      ],
      rewardCoins: 135,
      rewardXp: 36,
      firstClearBonusCoins: 100,
      trophiesWin: 35,
      loot: [
        { resourceId: 'shards', qty: 2 },
        { resourceId: 'clover', qty: 1 },
      ],
    },
    {
      id: 'sunspire_sanctum',
      name: 'Sunspire Sanctum',
      rivalName: 'NPC Archon Sol',
      difficulty: 'Legendary',
      diffKey: 'hard',
      cooldownSeconds: 75,
      recommended: 'Epic or Legendary LV 4+',
      desc: 'A skyborne sanctum watched over by a legendary Solarisstag and Astralkirin.',
      squad: [
        { speciesId: 'solarisstag', level: 4, bondPets: 6, hpScale: 1.02, atkScale: 0.9, label: 'Sanctum Solarisstag' },
        { speciesId: 'astralkirin', level: 4, bondPets: 6, hpScale: 1.0, atkScale: 0.92, label: 'Sanctum Astralkirin' },
      ],
      rewardCoins: 210,
      rewardXp: 50,
      firstClearBonusCoins: 160,
      trophiesWin: 55,
      loot: [
        { resourceId: 'shards', qty: 2 },
        { resourceId: 'clover', qty: 2 },
      ],
    },
  ];

  const SPAR_OPPONENTS = [
    {
      id: 'spar_fernpip',
      name: 'Spar: Wild Fernpip',
      rivalName: 'Practice Partner',
      difficulty: 'Spar',
      diffKey: 'spar',
      cooldownSeconds: 0,
      squad: [{ speciesId: 'fernpip', level: 1, bondPets: 0, hpScale: 0.8, atkScale: 0.72, label: 'Spar Fernpip' }],
      rewardCoins: 15,
      rewardXp: 6,
      firstClearBonusCoins: 0,
      trophiesWin: 2,
      loot: [],
    },
    {
      id: 'spar_bramblefox',
      name: 'Spar: Wild Bramblefox',
      rivalName: 'Practice Partner',
      difficulty: 'Spar',
      diffKey: 'spar',
      cooldownSeconds: 0,
      squad: [{ speciesId: 'bramblefox', level: 1, bondPets: 0, hpScale: 0.82, atkScale: 0.74, label: 'Spar Bramblefox' }],
      rewardCoins: 18,
      rewardXp: 7,
      firstClearBonusCoins: 0,
      trophiesWin: 3,
      loot: [],
    },
    {
      id: 'spar_tempestlynx',
      name: 'Spar: Wild Tempestlynx',
      rivalName: 'Practice Partner',
      difficulty: 'Spar',
      diffKey: 'spar',
      cooldownSeconds: 0,
      squad: [{ speciesId: 'tempestlynx', level: 1, bondPets: 0, hpScale: 0.84, atkScale: 0.75, label: 'Spar Tempestlynx' }],
      rewardCoins: 22,
      rewardXp: 8,
      firstClearBonusCoins: 0,
      trophiesWin: 4,
      loot: [],
    },
    {
      id: 'spar_pebblepup',
      name: 'Spar: Wild Pebblepup',
      rivalName: 'Practice Partner',
      difficulty: 'Spar',
      diffKey: 'spar',
      cooldownSeconds: 0,
      squad: [{ speciesId: 'pebblepup', level: 1, bondPets: 0, hpScale: 0.82, atkScale: 0.7, label: 'Spar Pebblepup' }],
      rewardCoins: 16,
      rewardXp: 6,
      firstClearBonusCoins: 0,
      trophiesWin: 2,
      loot: [],
    },
    {
      id: 'spar_rippleotter',
      name: 'Spar: Wild Rippleotter',
      rivalName: 'Practice Partner',
      difficulty: 'Spar',
      diffKey: 'spar',
      cooldownSeconds: 0,
      squad: [{ speciesId: 'rippleotter', level: 1, bondPets: 0, hpScale: 0.82, atkScale: 0.74, label: 'Spar Rippleotter' }],
      rewardCoins: 20,
      rewardXp: 7,
      firstClearBonusCoins: 0,
      trophiesWin: 3,
      loot: [],
    },
    {
      id: 'spar_amberowl',
      name: 'Spar: Wild Amberowl',
      rivalName: 'Practice Partner',
      difficulty: 'Spar',
      diffKey: 'spar',
      cooldownSeconds: 0,
      squad: [{ speciesId: 'amberowl', level: 2, bondPets: 0, hpScale: 0.84, atkScale: 0.76, label: 'Spar Amberowl' }],
      rewardCoins: 24,
      rewardXp: 9,
      firstClearBonusCoins: 0,
      trophiesWin: 4,
      loot: [],
    },
    {
      id: 'spar_solarisstag',
      name: 'Spar: Solarisstag',
      rivalName: 'Practice Partner',
      difficulty: 'Spar',
      diffKey: 'spar',
      cooldownSeconds: 0,
      squad: [{ speciesId: 'solarisstag', level: 2, bondPets: 2, hpScale: 0.88, atkScale: 0.76, label: 'Spar Solarisstag' }],
      rewardCoins: 30,
      rewardXp: 12,
      firstClearBonusCoins: 0,
      trophiesWin: 6,
      loot: [],
    },
    {
      id: 'spar_astralkirin',
      name: 'Spar: Astralkirin',
      rivalName: 'Practice Partner',
      difficulty: 'Spar',
      diffKey: 'spar',
      cooldownSeconds: 0,
      squad: [{ speciesId: 'astralkirin', level: 2, bondPets: 2, hpScale: 0.88, atkScale: 0.78, label: 'Spar Astralkirin' }],
      rewardCoins: 32,
      rewardXp: 12,
      firstClearBonusCoins: 0,
      trophiesWin: 6,
      loot: [],
    },
  ];

  const TREAT_HEAL_PCT = 0.45;
  const TREAT_ENERGY_GAIN = 25;
  const START_ENERGY = 28;
  const MAX_ENERGY = 100;
  const LOSS_CONSOLATION_COINS = 10;
  const LOSS_CONSOLATION_XP = 5;

  function getBondTier(petCount) {
    const c = Math.max(0, petCount || 0);
    if (c >= 10) return { label: 'Soulbound', mult: 1.35 };
    if (c >= 6) return { label: 'Devoted', mult: 1.22 };
    if (c >= 3) return { label: 'Friendly', mult: 1.1 };
    return { label: 'Newborn', mult: 1.0 };
  }

  function getElementMultiplier(atkEl, defEl) {
    const a = ELEMENTS[atkEl];
    if (!a || !defEl) return { mult: 1.0, tag: '' };
    if (a.strongAgainst === defEl) return { mult: 1.25, tag: 'Super Effective!' };
    if (a.weakAgainst === defEl) return { mult: 0.85, tag: 'Resisted' };
    return { mult: 1.0, tag: '' };
  }

  function buildFighter(speciesId, opts) {
    const def = CREATURE_COMBAT[speciesId];
    if (!def) return null;
    const o = opts || {};
    const lvl = Math.max(1, Math.min(25, o.level || 1));
    const bond = getBondTier(o.bondPets || 0);
    const lvlMult = 1 + (lvl - 1) * 0.03;
    const hpScale = o.hpScale || 1.0;
    const atkScale = o.atkScale || 1.0;
    const maxHp = Math.max(30, Math.round(def.baseHp * bond.mult * lvlMult * hpScale));
    const atk = Math.max(8, Math.round(def.baseAtk * bond.mult * lvlMult * atkScale));
    const defense = Math.max(5, Math.round(def.baseDef * (1 + (bond.mult - 1) * 0.5)));
    const spd = def.baseSpd + Math.floor((lvl - 1) * 0.4);
    return {
      speciesId: def.id,
      name: o.label || def.name,
      element: def.element,
      bondTier: bond.label,
      level: lvl,
      maxHp,
      hp: maxHp,
      atk,
      def: defense,
      spd,
      energy: START_ENERGY,
      maxEnergy: MAX_ENERGY,
      guardPct: 0,
      atkBoost: 0,
      moves: def.moves,
    };
  }

  function getRivalById(id) {
    for (let i = 0; i < RIVAL_ISLANDS.length; i++) {
      if (RIVAL_ISLANDS[i].id === id) return { mode: 'raid', def: RIVAL_ISLANDS[i] };
    }
    for (let i = 0; i < SPAR_OPPONENTS.length; i++) {
      if (SPAR_OPPONENTS[i].id === id) return { mode: 'spar', def: SPAR_OPPONENTS[i] };
    }
    return null;
  }

  function createBattleSession(params) {
    const p = params || {};
    const playerRosterIds = Array.isArray(p.playerIds) ? p.playerIds.filter((id) => !!CREATURE_COMBAT[id]) : [];
    const rivalInfo = getRivalById(p.rivalId);
    if (playerRosterIds.length === 0 || !rivalInfo) return null;

    const getLevel = typeof p.getPlayerLevel === 'function' ? p.getPlayerLevel : () => 1;
    const getPets = typeof p.getPetCount === 'function' ? p.getPetCount : () => 0;
    const rng = typeof p.rng === 'function' ? p.rng : Math.random;

    const playerTeam = playerRosterIds.map((id) =>
      buildFighter(id, { level: getLevel(), bondPets: getPets(id) })
    );
    const enemyTeam = rivalInfo.def.squad.map((s) =>
      buildFighter(s.speciesId, {
        level: s.level,
        bondPets: s.bondPets,
        hpScale: s.hpScale,
        atkScale: s.atkScale,
        label: s.label,
      })
    );

    let activePlayerIdx = 0;
    if (p.leadId) {
      const idx = playerTeam.findIndex((f) => f.speciesId === p.leadId);
      if (idx !== -1) activePlayerIdx = idx;
    }

    const session = {
      mode: rivalInfo.mode,
      rival: rivalInfo.def,
      playerTeam,
      enemyTeam,
      activePlayerIdx,
      activeEnemyIdx: 0,
      turn: 1,
      status: 'active', // 'active' | 'victory' | 'defeat' | 'retreat'
      settled: false,
      lastPlayerAction: '',
      lastEnemyAction: '',
      log: [`${rivalInfo.def.name}: ${enemyTeam[0].name} enters the ring!`],
    };

    function getActivePlayer() {
      return session.playerTeam[session.activePlayerIdx];
    }
    function getActiveEnemy() {
      return session.enemyTeam[session.activeEnemyIdx];
    }
    function pushLog(msg) {
      session.log.push(msg);
      if (session.log.length > 4) session.log.shift();
    }

    function computeDamage(attacker, defender, move) {
      const el = getElementMultiplier(move.element || attacker.element, defender.element);
      const effDef = defender.def * (1 - (move.pierce || 0));
      const baseRaw = attacker.atk * (move.power || 1.0) * (1 + (attacker.atkBoost || 0));
      const mitigation = 100 / (100 + effDef * 2.2);
      const variance = 0.93 + rng() * 0.14;
      const isCrit = rng() < 0.08 + (move.critBonus || 0);
      const guardMult = 1 - (defender.guardPct || 0);
      const dmg = Math.max(4, Math.round(baseRaw * mitigation * el.mult * variance * (isCrit ? 1.38 : 1) * guardMult));
      return { dmg, isCrit, elTag: el.tag };
    }

    function applyMove(attacker, defender, move, isPlayerSide) {
      const events = [];
      attacker.energy = Math.max(0, Math.min(attacker.maxEnergy, attacker.energy - (move.energyCost || 0) + (move.energyGain || 0)));

      if (move.type === 'heal') {
        const healAmt = Math.max(8, Math.round(attacker.maxHp * (move.healPct || 0.3)));
        attacker.hp = Math.min(attacker.maxHp, attacker.hp + healAmt);
        attacker.guardPct = 0;
        const msg = `${attacker.name} cast ${move.name} (+${healAmt} HP)!`;
        pushLog(msg);
        events.push({ side: isPlayerSide ? 'player' : 'enemy', kind: 'heal', amount: healAmt, msg });
        return events;
      }

      if (move.type === 'buff') {
        attacker.guardPct = move.guardPct || 0.3;
        attacker.atkBoost = Math.max(attacker.atkBoost || 0, move.atkBoost || 0.25);
        const msg = `${attacker.name} used ${move.name} (Shield & +ATK)!`;
        pushLog(msg);
        events.push({ side: isPlayerSide ? 'player' : 'enemy', kind: 'buff', amount: 0, msg });
        return events;
      }

      const res = computeDamage(attacker, defender, move);
      defender.hp = Math.max(0, defender.hp - res.dmg);
      // Consume attacker's offensive buff and defender's single-turn guard after hit
      attacker.atkBoost = 0;
      defender.guardPct = 0;

      if (move.healPct) {
        const sHeal = Math.max(4, Math.round(attacker.maxHp * move.healPct));
        attacker.hp = Math.min(attacker.maxHp, attacker.hp + sHeal);
      }

      const tags = [];
      if (res.isCrit) tags.push('Crit!');
      if (res.elTag) tags.push(res.elTag);
      const tagStr = tags.length ? ` (${tags.join(' ')})` : '';
      const msg = `${attacker.name} used ${move.name} for ${res.dmg}${tagStr}!`;
      pushLog(msg);
      events.push({
        side: isPlayerSide ? 'player' : 'enemy',
        kind: res.isCrit ? 'crit' : 'attack',
        amount: res.dmg,
        msg,
      });
      return events;
    }

    function pickEnemyMove(enemy, player) {
      const special = enemy.moves.find((m) => m.type === 'special');
      const heal = enemy.moves.find((m) => m.type === 'heal');
      const buff = enemy.moves.find((m) => m.type === 'buff');
      const basic = enemy.moves.find((m) => m.type === 'attack') || enemy.moves[0];

      if (heal && enemy.hp <= enemy.maxHp * 0.4 && enemy.energy >= heal.energyCost && rng() < 0.6) {
        return heal;
      }
      if (special && enemy.energy >= special.energyCost && rng() < 0.65) {
        return special;
      }
      if (buff && enemy.guardPct === 0 && enemy.energy >= buff.energyCost && player.energy >= 35 && rng() < 0.45) {
        return buff;
      }
      return basic;
    }

    function checkKoOrAdvance() {
      const enemy = getActiveEnemy();
      if (enemy.hp <= 0) {
        const nextEnemy = session.enemyTeam.findIndex((f, i) => i > session.activeEnemyIdx && f.hp > 0);
        if (nextEnemy !== -1) {
          session.activeEnemyIdx = nextEnemy;
          pushLog(`${enemy.name} stepped back! ${session.enemyTeam[nextEnemy].name} enters!`);
          return false;
        }
        session.status = 'victory';
        pushLog(`Victory! ${session.rival.name} cleared!`);
        return true;
      }

      const player = getActivePlayer();
      if (player.hp <= 0) {
        const nextAlive = session.playerTeam.findIndex((f) => f.hp > 0);
        if (nextAlive !== -1) {
          session.activePlayerIdx = nextAlive;
          pushLog(`${player.name} rests! ${session.playerTeam[nextAlive].name} steps in!`);
          return false;
        }
        session.status = 'defeat';
        pushLog('Your team rested safely. Regroup and try again!');
        return true;
      }
      return false;
    }

    function performEnemyCounter(events) {
      if (session.status !== 'active') return;
      const player = getActivePlayer();
      const enemy = getActiveEnemy();
      if (enemy.hp <= 0 || player.hp <= 0) return;
      const eMove = pickEnemyMove(enemy, player);
      const eEvents = applyMove(enemy, player, eMove, false);
      session.lastEnemyAction = eEvents[0] ? eEvents[0].kind : 'attack';
      events.push(...eEvents);
      checkKoOrAdvance();
    }

    function useMove(moveId) {
      if (session.status !== 'active') return { ok: false, events: [] };
      const player = getActivePlayer();
      const enemy = getActiveEnemy();
      const move = player.moves.find((m) => m.id === moveId);
      if (!move || player.energy < (move.energyCost || 0)) return { ok: false, events: [] };

      const events = [];
      session.lastPlayerAction = '';
      session.lastEnemyAction = '';

      const pEvents = applyMove(player, enemy, move, true);
      session.lastPlayerAction = pEvents[0] ? pEvents[0].kind : 'attack';
      events.push(...pEvents);

      if (!checkKoOrAdvance() && enemy.hp > 0) {
        performEnemyCounter(events);
      }

      // Passive slight regen keeps turns lively & prevents stalled battles
      if (session.status === 'active') {
        const ap = getActivePlayer();
        const ae = getActiveEnemy();
        ap.energy = Math.min(ap.maxEnergy, ap.energy + 6);
        ae.energy = Math.min(ae.maxEnergy, ae.energy + 8);
        session.turn += 1;
      }

      return { ok: true, events, status: session.status };
    }

    function useTreat() {
      if (session.status !== 'active') return { ok: false, events: [] };
      const player = getActivePlayer();
      const healAmt = Math.max(12, Math.round(player.maxHp * TREAT_HEAL_PCT));
      player.hp = Math.min(player.maxHp, player.hp + healAmt);
      player.energy = Math.min(player.maxEnergy, player.energy + TREAT_ENERGY_GAIN);
      const msg = `${player.name} ate a Sunberry Treat (+${healAmt} HP, +${TREAT_ENERGY_GAIN} EN)!`;
      pushLog(msg);
      const events = [{ side: 'player', kind: 'heal', amount: healAmt, msg }];
      session.lastPlayerAction = 'heal';
      session.lastEnemyAction = '';
      performEnemyCounter(events);
      if (session.status === 'active') session.turn += 1;
      return { ok: true, events, status: session.status };
    }

    function switchFighter(speciesId) {
      if (session.status !== 'active') return { ok: false, events: [] };
      const nextIdx = session.playerTeam.findIndex((f) => f.speciesId === speciesId && f.hp > 0);
      if (nextIdx === -1 || nextIdx === session.activePlayerIdx) return { ok: false, events: [] };
      session.activePlayerIdx = nextIdx;
      const next = getActivePlayer();
      const msg = `Swapped in ${next.name}!`;
      pushLog(msg);
      const events = [{ side: 'player', kind: 'buff', amount: 0, msg }];
      session.lastPlayerAction = 'buff';
      session.lastEnemyAction = '';
      performEnemyCounter(events);
      if (session.status === 'active') session.turn += 1;
      return { ok: true, events, status: session.status };
    }

    function retreat() {
      if (session.status !== 'active') return false;
      session.status = 'retreat';
      pushLog('Stepped out of the sparring ring safely.');
      return true;
    }

    return {
      session,
      getActivePlayer,
      getActiveEnemy,
      useMove,
      useTreat,
      switchFighter,
      retreat,
    };
  }

  function calculateRewards(session, houseCoinMult, alreadyCleared) {
    const mult = Math.max(1, houseCoinMult || 1);
    if (session.status === 'victory') {
      const baseCoins = session.rival.rewardCoins + (!alreadyCleared ? (session.rival.firstClearBonusCoins || 0) : 0);
      const coins = Math.round(baseCoins * mult);
      const xp = session.rival.rewardXp;
      const trophies = session.rival.trophiesWin || 0;
      const loot = Array.isArray(session.rival.loot) ? session.rival.loot.map((l) => ({ ...l })) : [];
      return {
        outcome: 'victory',
        coins,
        firstClearBonus: !alreadyCleared && session.rival.firstClearBonusCoins > 0 ? session.rival.firstClearBonusCoins : 0,
        xp,
        trophiesDelta: trophies,
        loot,
      };
    }
    if (session.status === 'defeat') {
      return {
        outcome: 'defeat',
        coins: Math.round(LOSS_CONSOLATION_COINS * mult),
        firstClearBonus: 0,
        xp: LOSS_CONSOLATION_XP,
        trophiesDelta: 0,
        loot: [],
      };
    }
    return { outcome: 'retreat', coins: 0, firstClearBonus: 0, xp: 0, trophiesDelta: 0, loot: [] };
  }

  global.PHBattle = {
    ELEMENTS,
    CREATURE_COMBAT,
    RIVAL_ISLANDS,
    SPAR_OPPONENTS,
    getBondTier,
    getElementMultiplier,
    buildFighter,
    getRivalById,
    createBattleSession,
    calculateRewards,
  };
})(window);
