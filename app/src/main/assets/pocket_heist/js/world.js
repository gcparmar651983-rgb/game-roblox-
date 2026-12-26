/**
 * POCKET HEIST — Pure World Data & Geometry
 * Contains island shape, water/waterfall zones, paths, buildings, props,
 * interactive objects, and collision geometry. No rendering logic here.
 */
(function (global) {
  'use strict';

  function mulberry32(seed) {
    let a = seed >>> 0;
    return function () {
      a |= 0;
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  // Smooth scalloped organic island center & radii
  const ISLAND = {
    cx: 840,
    cy: 540,
    rx: 690,
    ry: 405,
    cliffDepth: 68,
    // Returns radius scale around angle to give the island an organic hand-crafted contour
    radiusScale(angle) {
      return (
        1 +
        0.045 * Math.sin(angle * 3 + 0.5) +
        0.032 * Math.cos(angle * 5 - 0.8) +
        0.02 * Math.sin(angle * 7 + 1.4)
      );
    },
  };

  // Sample polygon points of the island top perimeter
  const islandPoints = [];
  const sampleCount = 72;
  for (let i = 0; i < sampleCount; i++) {
    const a = (i / sampleCount) * Math.PI * 2;
    const s = ISLAND.radiusScale(a);
    islandPoints.push({
      x: ISLAND.cx + Math.cos(a) * ISLAND.rx * s,
      y: ISLAND.cy + Math.sin(a) * ISLAND.ry * s,
    });
  }

  // Walkable island containment test (inset margin keeps player from stepping off cliff)
  function isInsideIsland(x, y, margin) {
    const dx = x - ISLAND.cx;
    const dy = y - ISLAND.cy;
    const angle = Math.atan2(dy, dx);
    const s = ISLAND.radiusScale(angle);
    const rx = ISLAND.rx * s - margin;
    const ry = ISLAND.ry * s - margin;
    if (rx <= 0 || ry <= 0) return false;
    return (dx * dx) / (rx * rx) + (dy * dy) / (ry * ry) <= 1;
  }

  // Push a point back smoothly inside the island cliff edge
  function clampToIsland(x, y, margin) {
    const dx = x - ISLAND.cx;
    const dy = y - ISLAND.cy;
    const angle = Math.atan2(dy, dx);
    const s = ISLAND.radiusScale(angle);
    const rx = ISLAND.rx * s - margin;
    const ry = ISLAND.ry * s - margin;
    const norm = Math.sqrt((dx * dx) / (rx * rx) + (dy * dy) / (ry * ry));
    if (norm <= 1) return { x, y };
    return {
      x: ISLAND.cx + dx / norm,
      y: ISLAND.cy + dy / norm,
    };
  }

  // Curved tranquil pond on the south-east side feeding the southern waterfall
  const POND = {
    cx: 1175,
    cy: 735,
    rx: 158,
    ry: 96,
    waterfallX: 1175,
    waterfallWidth: 108,
    waterfallLipY: 816,
    waterfallBottomY: 1015,
    lilyPads: [
      { x: 1122, y: 716, r: 17, angle: 0.5, flower: true },
      { x: 1218, y: 695, r: 14, angle: 2.3, flower: false },
      { x: 1255, y: 748, r: 18, angle: 4.1, flower: true },
      { x: 1148, y: 775, r: 13, angle: 1.2, flower: false },
    ],
  };

  function isInsidePond(x, y, pad) {
    const dx = x - POND.cx;
    const dy = y - POND.cy;
    const rx = POND.rx + (pad || 0);
    const ry = POND.ry + (pad || 0);
    // Slight organic kidney curve
    const warp = 1 + 0.08 * Math.sin(Math.atan2(dy, dx) * 2 + 0.7);
    return (dx * dx) / (rx * rx * warp * warp) + (dy * dy) / (ry * ry * warp * warp) <= 1;
  }

  // Stepping-stone curved paths linking central plaza to each landmark
  const PATH_SEGMENTS = [
    // Central Plaza -> Player House
    { x0: 800, y0: 550, cx: 660, cy: 560, x1: 545, y1: 495, width: 54 },
    // Central Plaza -> Egg Incubator
    { x0: 880, y0: 550, cx: 1020, cy: 560, x1: 1140, y1: 495, width: 54 },
    // Central Plaza -> Signpost & Supply Nook
    { x0: 810, y0: 615, cx: 685, cy: 690, x1: 545, y1: 735, width: 46 },
    // Central Plaza -> Pond Lookout Dock
    { x0: 878, y0: 610, cx: 970, cy: 680, x1: 1042, y1: 720, width: 44 },
    // Central Plaza -> Northern Crystal Overlook
    { x0: 840, y0: 505, cx: 830, cy: 385, x1: 840, y1: 280, width: 44 },
  ];

  const PLAZA = { cx: 840, cy: 560, rx: 118, ry: 82 };

  // Major landmarks / buildings
  const BUILDINGS = [
    {
      id: 'house',
      type: 'house',
      x: 535,
      y: 442, // visual ground baseline
      collider: { type: 'rect', x: 432, y: 312, w: 206, h: 126 },
      interact: {
        id: 'house_door',
        x: 535,
        y: 462,
        promptLabel: 'Inspect Cottage',
        shortKey: 'E',
        radius: 88,
        title: 'Timberveil Cottage',
        subtitle: 'Home Base & Sanctuary Upgrades',
        badge: 'HOME BASE',
        icon: 'house',
        description:
          'Your cozy hillside retreat overlooking Sunmeadow Isle. Upgrade your cottage to unlock warm visual flourishes and permanent coin bonuses across the island.',
        details: [
          { label: 'Status', value: 'Resting Safely' },
          { label: 'Style', value: 'Timber & Moss Slate' },
          { label: 'Lantern', value: 'Lit at Dusk' },
        ],
      },
    },
    {
      id: 'incubator',
      type: 'incubator',
      x: 1145,
      y: 448,
      collider: { type: 'rect', x: 1030, y: 325, w: 230, h: 116 },
      interact: {
        id: 'egg_incubator',
        x: 1145,
        y: 472,
        promptLabel: 'View Eggs',
        shortKey: 'E',
        radius: 92,
        title: 'Egg Incubation Station',
        subtitle: 'Sanctuary Hatchery',
        badge: 'EGG NEST',
        icon: 'incubator',
        description:
          'A rune-carved timber gazebo radiating gentle azure warmth. Start incubating any resting egg, tap Warm to speed it along, and hatch each one to welcome its creature and earn rewards.',
        eggs: [
          {
            id: 'verdant',
            name: 'Mossleaf Egg',
            tint: 'emerald',
            speciesId: 'fernpip',
            rarity: 'Classic',
            rarityKey: 'classic',
            hatchSeconds: 15,
            rewardCoins: 40,
            rewardXp: 25,
            note: 'Cool jade shell patterned with golden leaf veins.',
          },
          {
            id: 'pebble',
            name: 'Cairnpup Egg',
            tint: 'sage',
            speciesId: 'pebblepup',
            rarity: 'Classic',
            rarityKey: 'classic',
            hatchSeconds: 18,
            rewardCoins: 48,
            rewardXp: 28,
            note: 'Smooth river-stone shell tucked with tiny clover tufts.',
          },
          {
            id: 'ember',
            name: 'Cinderfox Egg',
            tint: 'amber',
            speciesId: 'bramblefox',
            rarity: 'Rare',
            rarityKey: 'rare',
            hatchSeconds: 25,
            rewardCoins: 75,
            rewardXp: 40,
            note: 'Warm coral-amber shell that hums faintly with cozy heat.',
          },
          {
            id: 'ripple',
            name: 'Springtide Egg',
            tint: 'aqua',
            speciesId: 'rippleotter',
            rarity: 'Rare',
            rarityKey: 'rare',
            hatchSeconds: 28,
            rewardCoins: 85,
            rewardXp: 44,
            note: 'Sea-glass shell ringed with shimmering pond ripples.',
          },
          {
            id: 'storm',
            name: 'Stormlynx Egg',
            tint: 'violet',
            speciesId: 'tempestlynx',
            rarity: 'Epic',
            rarityKey: 'epic',
            hatchSeconds: 35,
            rewardCoins: 120,
            rewardXp: 60,
            note: 'Cool periwinkle shell speckled with tiny starlight sparks.',
          },
          {
            id: 'lantern',
            name: 'Duskplume Egg',
            tint: 'crimson',
            speciesId: 'amberowl',
            rarity: 'Epic',
            rarityKey: 'epic',
            hatchSeconds: 40,
            rewardCoins: 140,
            rewardXp: 68,
            note: 'Glowing plum-ember shell etched with warm feathered swirls.',
          },
          {
            id: 'solaris',
            name: 'Suncrest Egg',
            tint: 'gold',
            speciesId: 'solarisstag',
            rarity: 'Legendary',
            rarityKey: 'legendary',
            hatchSeconds: 50,
            rewardCoins: 200,
            rewardXp: 90,
            note: 'Radiant gilded shell wrapped in blooming sun-leaf filigree.',
          },
          {
            id: 'astral',
            name: 'Starfall Egg',
            tint: 'celestial',
            speciesId: 'astralkirin',
            rarity: 'Legendary',
            rarityKey: 'legendary',
            hatchSeconds: 55,
            rewardCoins: 240,
            rewardXp: 100,
            note: 'Iridescent twilight shell orbiting with tiny crystal motes.',
          },
        ],
      },
    },
  ];

  // Wooden lookout pier extending slightly over the pond's western edge
  const DOCK = {
    x: 992,
    y: 696,
    w: 96,
    h: 52,
  };

  // Interactive standalone props
  const INTERACTABLES = [
    {
      id: 'signpost',
      type: 'signpost',
      x: 685,
      y: 682,
      collider: { type: 'circle', x: 685, y: 682, r: 16 },
      promptLabel: 'Read Sign',
      shortKey: 'E',
      radius: 76,
      title: 'Sanctuary Trail Board',
      subtitle: 'Wayfinding Marker',
      badge: 'MAP NOTE',
      icon: 'sign',
      description:
        'Carved oak arrows point across your starting island:\n• West — Timberveil Cottage\n• East — Egg Incubation Station\n• South-East — Whispering Pond & Falls\n• North — Azure Crystal Grove',
      details: [
        { label: 'Island', value: 'Sunmeadow Isle' },
        { label: 'Edition', value: 'Sunmeadow Sanctuary' },
      ],
    },
    {
      id: 'supply_nook',
      type: 'basket',
      x: 522,
      y: 742,
      collider: { type: 'circle', x: 522, y: 742, r: 24 },
      promptLabel: 'Open Shop',
      shortKey: 'E',
      radius: 82,
      title: 'Meadow Market Basket',
      subtitle: 'Supplies, Crates & Decor',
      badge: 'ISLAND SHOP',
      icon: 'basket',
      description:
        'Trade foraged goods for coins, fill Harvest Crates, craft Sunberry Treats & Hearth Embers, or unlock cozy decor for Sunmeadow Isle.',
      details: [
        { label: 'Stock', value: 'Treats, Embers & Decor' },
        { label: 'Orders', value: 'Harvest Crate Active' },
      ],
    },
    {
      id: 'crystal_shrine',
      type: 'crystal_large',
      x: 840,
      y: 266,
      collider: { type: 'circle', x: 840, y: 262, r: 30 },
      promptLabel: 'Inspect Crystals',
      shortKey: 'E',
      radius: 86,
      title: 'Azure Crystal Cluster',
      subtitle: 'Ancient Island Formation',
      badge: 'LORE',
      icon: 'crystal',
      description:
        'Luminous blue shards hum gently beneath the mossy canopy. Rumor says their warm resonance keeps the incubator eggs tranquil through the night.',
      details: [
        { label: 'Glow', value: 'Steady Azure Pulse' },
        { label: 'Origin', value: 'Sunmeadow Ridge' },
      ],
    },
    {
      id: 'waterfall_lookout',
      type: 'lantern_post',
      x: 1004,
      y: 704,
      collider: { type: 'circle', x: 1004, y: 704, r: 10 },
      promptLabel: 'View Falls',
      shortKey: 'E',
      radius: 106,
      title: 'Whispering Falls Lookout',
      subtitle: 'Scenic Pond Dock',
      badge: 'SCENIC SPOT',
      icon: 'water',
      description:
        'Cool mist rises from the turquoise cascade plunging off the southern cliff edge. Pink lily blossoms drift peacefully across the shaded ripples.',
      details: [
        { label: 'Water', value: 'Spring-Fed Cascade' },
        { label: 'Breeze', value: 'Mild & Refreshing' },
      ],
    },
    {
      id: 'arena_ring',
      type: 'arena_ring',
      x: 700,
      y: 415,
      collider: null,
      promptLabel: 'Enter Arena',
      shortKey: 'E',
      promptOffsetY: 96,
      radius: 92,
      title: 'Sunmeadow Arena',
      subtitle: 'Sparring & NPC Rival Raids',
      badge: 'ARENA',
      icon: 'arena',
      description:
        'Challenge friendly wild sparring partners or launch solo raids against nearby NPC rival islands to win coins, resources, and Arena Trophies.',
      details: [
        { label: 'Mode', value: 'Offline Turn-Based Battles' },
        { label: 'Bonus', value: 'Bond & Cottage Multipliers' },
      ],
    },
  ];

  // Decorative wooden fence runs
  const FENCES = [
    // Cottage left garden fence
    { x1: 356, y1: 422, x2: 356, y2: 530 },
    { x1: 356, y1: 530, x2: 432, y2: 530 },
    // Cottage right trim fence
    { x1: 646, y1: 468, x2: 714, y2: 468 },
    // Hatchery trim fence
    { x1: 966, y1: 468, x2: 1022, y2: 468 },
    { x1: 1268, y1: 468, x2: 1330, y2: 468 },
    { x1: 1330, y1: 468, x2: 1330, y2: 548 },
    // South-west meadow cliff guard rail
    { x1: 625, y1: 868, x2: 790, y2: 882 },
    { x1: 790, y1: 882, x2: 945, y2: 874 },
  ];

  // Lush canopy trees surrounding the island rim (keep plaza & paths completely clear!)
  const TREES = [
    // North forest arc
    { x: 355, y: 315, scale: 1.12, variant: 0 },
    { x: 455, y: 245, scale: 1.0, variant: 1 },
    { x: 645, y: 222, scale: 1.18, variant: 0 },
    { x: 742, y: 215, scale: 0.94, variant: 2 },
    { x: 940, y: 212, scale: 1.08, variant: 0 },
    { x: 1045, y: 228, scale: 1.14, variant: 1 },
    { x: 1235, y: 255, scale: 1.04, variant: 2 },
    { x: 1335, y: 325, scale: 1.16, variant: 0 },
    // West flank
    { x: 268, y: 465, scale: 1.1, variant: 1 },
    { x: 255, y: 612, scale: 1.02, variant: 0 },
    { x: 335, y: 740, scale: 1.08, variant: 2 },
    // East flank
    { x: 1412, y: 485, scale: 1.06, variant: 1 },
    { x: 1425, y: 640, scale: 1.1, variant: 0 },
    { x: 1368, y: 775, scale: 0.96, variant: 2 },
    // South framing trees
    { x: 432, y: 845, scale: 0.94, variant: 1 },
    { x: 958, y: 842, scale: 0.88, variant: 0 },
  ];

  // Decorative rocks, bushes, crystal clusters, lanterns, wooden props
  const PROPS = [
    // Lantern posts for warm evening glow pools
    { type: 'lantern_post', x: 642, y: 492, collideR: 10 },
    { type: 'lantern_post', x: 1030, y: 492, collideR: 10 },
    { type: 'lantern_post', x: 785, y: 505, collideR: 10 },
    { type: 'lantern_post', x: 895, y: 505, collideR: 10 },

    // Cottage cozy yard props
    { type: 'barrel', x: 412, y: 448, collideR: 15 },
    { type: 'crate', x: 425, y: 478, collideR: 16 },
    { type: 'flower_pot', x: 486, y: 454, collideR: 0 },
    { type: 'flower_pot', x: 584, y: 454, collideR: 0 },

    // Incubator yard props
    { type: 'crate', x: 1278, y: 442, collideR: 15 },
    { type: 'crystal_small', x: 1018, y: 412, collideR: 12 },
    { type: 'crystal_small', x: 1286, y: 392, collideR: 12 },
    { type: 'crystal_small', x: 785, y: 248, collideR: 12 },
    { type: 'crystal_small', x: 902, y: 242, collideR: 12 },

    // Pond edge boulders & reeds
    { type: 'rock_large', x: 1072, y: 635, collideR: 22 },
    { type: 'rock_small', x: 1114, y: 626, collideR: 12 },
    { type: 'rock_large', x: 1318, y: 658, collideR: 24 },
    { type: 'rock_small', x: 1054, y: 794, collideR: 14 },
    { type: 'rock_large', x: 1296, y: 804, collideR: 22 },
    { type: 'rock_small', x: 735, y: 295, collideR: 14 },
    { type: 'rock_small', x: 588, y: 622, collideR: 12 },
    { type: 'rock_small', x: 950, y: 348, collideR: 13 },

    // Lush bushes & berry shrubs
    { type: 'bush', x: 405, y: 378, berry: false, scale: 1.05, collideR: 16 },
    { type: 'bush', x: 668, y: 382, berry: true, scale: 0.96, collideR: 15 },
    { type: 'bush', x: 720, y: 355, berry: false, scale: 0.85, collideR: 13 },
    { type: 'bush', x: 985, y: 372, berry: true, scale: 1.0, collideR: 15 },
    { type: 'bush', x: 1312, y: 585, berry: false, scale: 1.02, collideR: 16 },
    { type: 'bush', x: 446, y: 685, berry: true, scale: 1.08, collideR: 17 },
    { type: 'bush', x: 402, y: 605, berry: false, scale: 0.92, collideR: 15 },
    { type: 'bush', x: 605, y: 810, berry: false, scale: 0.95, collideR: 14 },
    { type: 'bush', x: 855, y: 822, berry: true, scale: 0.88, collideR: 13 },
    { type: 'bush', x: 1188, y: 585, berry: false, scale: 0.92, collideR: 14 },
    { type: 'bush', x: 1264, y: 608, berry: true, scale: 0.86, collideR: 12 },

    // Reeds swaying by water
    { type: 'reeds', x: 1038, y: 668, collideR: 0 },
    { type: 'reeds', x: 1295, y: 718, collideR: 0 },
    { type: 'reeds', x: 1084, y: 818, collideR: 0 },
  ];

  // Scattered wildflower clusters (deterministic, non-colliding, animated sway)
  const rng = mulberry32(42077);
  const FLOWERS = [];
  const flowerColors = ['#FFFFFF', '#FFE680', '#F7A8C4', '#C4E4FF', '#FFBE8F'];
  for (let i = 0; i < 62; i++) {
    const angle = rng() * Math.PI * 2;
    const dist = 0.2 + Math.pow(rng(), 0.72) * 0.68;
    const fx = ISLAND.cx + Math.cos(angle) * ISLAND.rx * dist * ISLAND.radiusScale(angle);
    const fy = ISLAND.cy + Math.sin(angle) * ISLAND.ry * dist * ISLAND.radiusScale(angle);
    // Keep away from plaza center, pond, and building footprints
    const pdx = fx - PLAZA.cx;
    const pdy = fy - PLAZA.cy;
    if ((pdx * pdx) / (110 * 110) + (pdy * pdy) / (78 * 78) < 1) continue;
    if (isInsidePond(fx, fy, 26)) continue;
    if (fx > 410 && fx < 660 && fy > 290 && fy < 475) continue;
    if (fx > 1015 && fx < 1275 && fy > 305 && fy < 475) continue;
    FLOWERS.push({
      x: fx,
      y: fy,
      color: flowerColors[Math.floor(rng() * flowerColors.length)],
      count: 2 + Math.floor(rng() * 3),
      phase: rng() * Math.PI * 2,
      size: 3.2 + rng() * 2.2,
    });
  }

  // Deterministic grass blade tufts for animated breeze motion
  const GRASS_TUFTS = [];
  for (let i = 0; i < 70; i++) {
    const angle = rng() * Math.PI * 2;
    const dist = 0.24 + Math.pow(rng(), 0.78) * 0.64;
    const gx = ISLAND.cx + Math.cos(angle) * ISLAND.rx * dist * ISLAND.radiusScale(angle);
    const gy = ISLAND.cy + Math.sin(angle) * ISLAND.ry * dist * ISLAND.radiusScale(angle);
    if (isInsidePond(gx, gy, 24)) continue;
    const pdx = gx - PLAZA.cx;
    const pdy = gy - PLAZA.cy;
    if ((pdx * pdx) / (108 * 108) + (pdy * pdy) / (74 * 74) < 1) continue;
    if (gx > 420 && gx < 650 && gy > 300 && gy < 460) continue;
    if (gx > 1020 && gx < 1265 && gy > 315 && gy < 460) continue;
    GRASS_TUFTS.push({
      x: gx,
      y: gy,
      phase: rng() * Math.PI * 2,
      scale: 0.8 + rng() * 0.55,
    });
  }

  // Aggregate all static collision shapes
  const COLLIDERS = [];
  BUILDINGS.forEach((b) => COLLIDERS.push(b.collider));
  TREES.forEach((t) => COLLIDERS.push({ type: 'circle', x: t.x, y: t.y - 6, r: 22 * t.scale }));
  PROPS.forEach((p) => {
    if (p.collideR > 0) {
      COLLIDERS.push({ type: 'circle', x: p.x, y: p.y - 4, r: p.collideR });
    }
  });
  INTERACTABLES.forEach((item) => {
    if (item.collider) COLLIDERS.push(item.collider);
  });
  FENCES.forEach((f) => {
    COLLIDERS.push({ type: 'segment', x1: f.x1, y1: f.y1, x2: f.x2, y2: f.y2, r: 8 });
  });

  const FORAGE_NODES =
    global.PHEconomy && Array.isArray(global.PHEconomy.FORAGE_NODES)
      ? global.PHEconomy.FORAGE_NODES
      : [];

  // Aggregate all interactive targets for proximity checking
  const INTERACTION_TARGETS = [
    ...BUILDINGS.map((b) => b.interact),
    ...INTERACTABLES,
    ...FORAGE_NODES,
  ];

  // Circle collision resolver against all world obstacles + pond + cliff edge
  function resolveCollisions(x, y, radius, prevX, prevY) {
    let nx = x;
    let ny = y;
    const wasOnDock =
      prevX !== undefined &&
      prevY !== undefined &&
      prevX >= DOCK.x - 4 &&
      prevX <= DOCK.x + DOCK.w + 4 &&
      prevY >= DOCK.y - 4 &&
      prevY <= DOCK.y + DOCK.h + 4;

    // 1. Obstacles
    for (let i = 0; i < COLLIDERS.length; i++) {
      const c = COLLIDERS[i];
      if (c.type === 'circle') {
        const dx = nx - c.x;
        const dy = ny - c.y;
        const minDist = radius + c.r;
        const dSq = dx * dx + dy * dy;
        if (dSq < minDist * minDist) {
          if (dSq > 0.0001) {
            const d = Math.sqrt(dSq);
            const push = minDist - d;
            nx += (dx / d) * push;
            ny += (dy / d) * push;
          } else {
            nx += minDist;
          }
        }
      } else if (c.type === 'rect') {
        const closestX = Math.max(c.x, Math.min(nx, c.x + c.w));
        const closestY = Math.max(c.y, Math.min(ny, c.y + c.h));
        const dx = nx - closestX;
        const dy = ny - closestY;
        const dSq = dx * dx + dy * dy;
        if (dSq < radius * radius) {
          if (dSq > 0.0001) {
            const d = Math.sqrt(dSq);
            const push = radius - d;
            nx += (dx / d) * push;
            ny += (dy / d) * push;
          } else {
            // Inside rect fallback: push toward nearest edge
            const left = Math.abs(nx - c.x);
            const right = Math.abs(c.x + c.w - nx);
            const top = Math.abs(ny - c.y);
            const bottom = Math.abs(c.y + c.h - ny);
            const m = Math.min(left, right, top, bottom);
            if (m === left) nx = c.x - radius;
            else if (m === right) nx = c.x + c.w + radius;
            else if (m === top) ny = c.y - radius;
            else ny = c.y + c.h + radius;
          }
        }
      } else if (c.type === 'segment') {
        const vx = c.x2 - c.x1;
        const vy = c.y2 - c.y1;
        const lenSq = vx * vx + vy * vy || 1;
        const t = Math.max(0, Math.min(1, ((nx - c.x1) * vx + (ny - c.y1) * vy) / lenSq));
        const cx = c.x1 + t * vx;
        const cy = c.y1 + t * vy;
        const dx = nx - cx;
        const dy = ny - cy;
        const minDist = radius + c.r;
        const dSq = dx * dx + dy * dy;
        if (dSq < minDist * minDist) {
          if (dSq > 0.0001) {
            const d = Math.sqrt(dSq);
            nx += (dx / d) * (minDist - d);
            ny += (dy / d) * (minDist - d);
          } else {
            // Exact overlap fallback: push along segment perpendicular normal
            const segLen = Math.sqrt(lenSq) || 1;
            nx += (-vy / segLen) * minDist;
            ny += (vx / segLen) * minDist;
          }
        }
      }
    }

    // 2. Pond water barrier (allow smooth walking onto & along the wooden lookout dock)
    if (wasOnDock) {
      // Keep east end clamped at pier railing so walking off never teleports across the pond
      if (nx > DOCK.x + DOCK.w - 4) {
        nx = DOCK.x + DOCK.w - 4;
      }
      // Once out past the shore edge, clamp north/south rails while letting player exit west freely
      if (nx > DOCK.x + 12) {
        ny = Math.max(DOCK.y + 4, Math.min(ny, DOCK.y + DOCK.h - 4));
      }
    }

    const onDock =
      nx >= DOCK.x - 4 &&
      nx <= DOCK.x + DOCK.w + 4 &&
      ny >= DOCK.y - 4 &&
      ny <= DOCK.y + DOCK.h + 4;
    if (!onDock && isInsidePond(nx, ny, radius * 0.55)) {
      const dx = nx - POND.cx;
      const dy = ny - POND.cy;
      const angle = Math.atan2(dy, dx);
      const warp = 1 + 0.08 * Math.sin(angle * 2 + 0.7);
      const rx = (POND.rx + radius * 0.58) * warp;
      const ry = (POND.ry + radius * 0.58) * warp;
      const norm = Math.sqrt((dx * dx) / (rx * rx) + (dy * dy) / (ry * ry)) || 1;
      nx = POND.cx + dx / norm;
      ny = POND.cy + dy / norm;
    }

    // 3. Keep player safely inside island cliff edge
    if (!isInsideIsland(nx, ny, radius + 24)) {
      const clamped = clampToIsland(nx, ny, radius + 24);
      nx = clamped.x;
      ny = clamped.y;
    }

    return { x: nx, y: ny };
  }

  global.PHWorld = {
    mulberry32,
    ISLAND,
    islandPoints,
    POND,
    PLAZA,
    DOCK,
    PATH_SEGMENTS,
    BUILDINGS,
    INTERACTABLES,
    FORAGE_NODES,
    INTERACTION_TARGETS,
    FENCES,
    TREES,
    PROPS,
    FLOWERS,
    GRASS_TUFTS,
    isInsideIsland,
    isInsidePond,
    resolveCollisions,
  };
})(window);
