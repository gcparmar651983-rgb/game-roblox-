/**
 * POCKET HEIST — Stage 2 Creature System
 * Defines 3 original sanctuary creatures with distinct territories, idle/walk
 * state machines, world/collision boundary enforcement, greeting behavior when
 * the player approaches, and lightweight ambient mote queues.
 */
(function (global) {
  'use strict';

  const CREATURE_DEFS = [
    {
      id: 'fernpip',
      name: 'Fernpip',
      species: 'Meadow Sproutling',
      rarity: 'Classic',
      rarityKey: 'classic',
      badge: 'CLASSIC CREATURE',
      homeX: 775,
      homeY: 765,
      wanderRadius: 38,
      radius: 17,
      speed: 38,
      interactRadius: 80,
      promptLabel: 'Meet Fernpip',
      shortKey: 'E',
      promptOffsetY: 58,
      habitat: 'Sunmeadow Wildflowers',
      personality: 'Cheerful & Curious',
      auraColor: 'rgba(164, 240, 128, 0.75)',
      moteOffsetY: 18,
      moteInterval: 1.05,
      moteRadius: 3.2,
      description:
        'A plump meadow sproutling drawn to ripe berries and dappled sunbeams. Its petal collar perks up and bounces happily whenever Scout stops by.',
      details: [
        { label: 'Category', value: 'Classic' },
        { label: 'Habitat', value: 'Southern Flower Meadow' },
        { label: 'Temperament', value: 'Gentle & Playful' },
      ],
    },
    {
      id: 'pebblepup',
      name: 'Pebblepup',
      species: 'Mossy Cairn Pup',
      rarity: 'Classic',
      rarityKey: 'classic',
      badge: 'CLASSIC CREATURE',
      homeX: 608,
      homeY: 762,
      wanderRadius: 36,
      radius: 18,
      speed: 42,
      interactRadius: 80,
      promptLabel: 'Meet Pebblepup',
      shortKey: 'E',
      promptOffsetY: 58,
      habitat: 'West Meadow Stones',
      personality: 'Steady & Affectionate',
      auraColor: 'rgba(168, 224, 178, 0.72)',
      moteOffsetY: 20,
      moteInterval: 1.0,
      moteRadius: 3.0,
      description:
        'A snuggly stone-furred pup wearing a tiny tuft of spring moss on its ears. It loves rolling warm pebbles near the Market Basket and napping in sunny patches.',
      details: [
        { label: 'Category', value: 'Classic' },
        { label: 'Habitat', value: 'West Meadow Stones' },
        { label: 'Temperament', value: 'Calm & Loyal' },
      ],
    },
    {
      id: 'bramblefox',
      name: 'Bramblefox',
      species: 'Hearth Vulpine',
      rarity: 'Rare',
      rarityKey: 'rare',
      badge: 'RARE CREATURE',
      homeX: 492,
      homeY: 584,
      wanderRadius: 40,
      radius: 20,
      speed: 52,
      interactRadius: 84,
      promptLabel: 'Greet Bramblefox',
      shortKey: 'E',
      promptOffsetY: 66,
      habitat: 'Timberveil Lawn',
      personality: 'Alert & Spirited',
      auraColor: 'rgba(255, 190, 96, 0.8)',
      moteOffsetY: 24,
      moteInterval: 0.72,
      moteRadius: 2.8,
      description:
        'A nimble hearth-fox sporting glowing amber ear tips and a fluffy flame-tipped tail. It loves trotting around the warm stones near Timberveil Cottage.',
      details: [
        { label: 'Category', value: 'Rare' },
        { label: 'Habitat', value: 'Cottage Sunlit Lawn' },
        { label: 'Temperament', value: 'Lively & Loyal' },
      ],
    },
    {
      id: 'rippleotter',
      name: 'Rippleotter',
      species: 'Springtide Otter',
      rarity: 'Rare',
      rarityKey: 'rare',
      badge: 'RARE CREATURE',
      homeX: 1260,
      homeY: 552,
      wanderRadius: 34,
      radius: 19,
      speed: 48,
      interactRadius: 84,
      promptLabel: 'Greet Rippleotter',
      shortKey: 'E',
      promptOffsetY: 64,
      habitat: 'Whispering Pond Bank',
      personality: 'Playful & Breezy',
      auraColor: 'rgba(98, 224, 246, 0.82)',
      moteOffsetY: 22,
      moteInterval: 0.74,
      moteRadius: 3.0,
      description:
        'A sleek turquoise otter that skips glossy dew-stones across the pond edge. It clutches a tiny pearl charm and greets visitors with cheerful chirps.',
      details: [
        { label: 'Category', value: 'Rare' },
        { label: 'Habitat', value: 'North Pond Shore' },
        { label: 'Temperament', value: 'Cheerful & Quick' },
      ],
    },
    {
      id: 'tempestlynx',
      name: 'Tempestlynx',
      species: 'Storm Feline',
      rarity: 'Epic',
      rarityKey: 'epic',
      badge: 'EPIC CREATURE',
      homeX: 966,
      homeY: 588,
      wanderRadius: 32,
      radius: 24,
      speed: 44,
      interactRadius: 90,
      promptLabel: 'Observe Tempestlynx',
      shortKey: 'E',
      promptOffsetY: 82,
      habitat: 'Pond & Hatchery Ridge',
      personality: 'Calm & Watchful',
      auraColor: 'rgba(116, 224, 255, 0.85)',
      moteOffsetY: 32,
      moteInterval: 0.62,
      moteRadius: 2.8,
      description:
        'A regal storm-feline drawn to the steady hum of the island crystals. From the eastern ridge, it keeps quiet watch over the pond and resting hatchery eggs.',
      details: [
        { label: 'Category', value: 'Epic' },
        { label: 'Habitat', value: 'Eastern Crystal Ridge' },
        { label: 'Temperament', value: 'Poised & Protective' },
      ],
    },
    {
      id: 'amberowl',
      name: 'Amberowl',
      species: 'Lantern Horned Owl',
      rarity: 'Epic',
      rarityKey: 'epic',
      badge: 'EPIC CREATURE',
      homeX: 598,
      homeY: 290,
      wanderRadius: 30,
      radius: 20,
      speed: 40,
      interactRadius: 88,
      promptLabel: 'Observe Amberowl',
      shortKey: 'E',
      promptOffsetY: 74,
      habitat: 'North-West Dusk Pines',
      personality: 'Wise & Warm',
      auraColor: 'rgba(255, 146, 126, 0.84)',
      moteOffsetY: 30,
      moteInterval: 0.64,
      moteRadius: 3.0,
      description:
        'A plumed dusk-owl whose crimson feathers glow softly like paper lanterns beneath the pines. It guides lost travelers back to Timberveil Cottage after sundown.',
      details: [
        { label: 'Category', value: 'Epic' },
        { label: 'Habitat', value: 'North-West Dusk Pines' },
        { label: 'Temperament', value: 'Serene & Sharp-Eyed' },
      ],
    },
    {
      id: 'solarisstag',
      name: 'Solarisstag',
      species: 'Suncrest Stag',
      rarity: 'Legendary',
      rarityKey: 'legendary',
      badge: 'LEGENDARY CREATURE',
      homeX: 1142,
      homeY: 295,
      wanderRadius: 32,
      radius: 22,
      speed: 46,
      interactRadius: 94,
      promptLabel: 'Approach Solarisstag',
      shortKey: 'E',
      promptOffsetY: 88,
      habitat: 'North-East Sunlit Clearing',
      personality: 'Noble & Radiant',
      auraColor: 'rgba(255, 224, 108, 0.92)',
      moteOffsetY: 38,
      moteInterval: 0.5,
      moteRadius: 3.3,
      description:
        'A storied sanctuary stag crowned with gilded leaf antlers that bloom wherever it pauses. Sunmeadow elders say golden clover sprouts along its morning trail.',
      details: [
        { label: 'Category', value: 'Legendary' },
        { label: 'Habitat', value: 'North-East Sunlit Clearing' },
        { label: 'Temperament', value: 'Graceful & Benevolent' },
      ],
    },
    {
      id: 'astralkirin',
      name: 'Astralkirin',
      species: 'Starfall Kirin',
      rarity: 'Legendary',
      rarityKey: 'legendary',
      badge: 'LEGENDARY CREATURE',
      homeX: 840,
      homeY: 384,
      wanderRadius: 28,
      radius: 23,
      speed: 48,
      interactRadius: 96,
      promptLabel: 'Approach Astralkirin',
      shortKey: 'E',
      promptOffsetY: 92,
      habitat: 'Crystal Grove Approach',
      personality: 'Mythic & Serene',
      auraColor: 'rgba(196, 228, 255, 0.94)',
      moteOffsetY: 40,
      moteInterval: 0.46,
      moteRadius: 3.4,
      description:
        'A celestial guardian shimmering with starlit scales and a drifting sapphire-gold mane. Drawn down from twilight skies by the resonance of the Azure Crystals.',
      details: [
        { label: 'Category', value: 'Legendary' },
        { label: 'Habitat', value: 'Crystal Grove Approach' },
        { label: 'Temperament', value: 'Majestic & Tranquil' },
      ],
    },
  ];

  function createCreatures(world) {
    const list = CREATURE_DEFS.map((def, idx) => ({
      ...def,
      isCreature: true,
      x: def.homeX,
      y: def.homeY,
      targetX: def.homeX,
      targetY: def.homeY,
      facingX: idx % 2 === 1 ? -1 : 1,
      facingY: 0.2,
      state: 'idle',
      stateTimer: 1.4 + (idx % 4) * 0.65,
      animPhase: idx * 1.7,
      moving: false,
      greeted: false,
      moteTimer: (idx % 5) * 0.3,
      moteQueue: [],
    }));

    function pickTarget(c) {
      const ang = Math.random() * Math.PI * 2;
      const dist = c.wanderRadius * (0.35 + Math.random() * 0.65);
      const rawX = c.homeX + Math.cos(ang) * dist;
      const rawY = c.homeY + Math.sin(ang) * dist;
      const safe = world.resolveCollisions(rawX, rawY, c.radius, c.x, c.y);
      c.targetX = safe.x;
      c.targetY = safe.y;
    }

    function update(dt, player, frozen, companionId) {
      for (let i = 0; i < list.length; i++) {
        const c = list[i];
        c.animPhase += dt * (c.moving ? 6.2 : 2.3);
        const isCompanion = !!companionId && c.id === companionId;
        c.isCompanion = isCompanion;

        // Ambient personality motes
        c.moteTimer += dt;
        const moteInterval = isCompanion ? 0.52 : c.moteInterval || 0.85;
        if (c.moteTimer >= moteInterval && c.moteQueue.length < 6) {
          c.moteTimer = 0;
          const ox = (Math.random() - 0.5) * 26;
          c.moteQueue.push({
            x: c.x + ox,
            y: c.y - (c.moteOffsetY || 22),
            vx: (Math.random() - 0.5) * 10,
            vy: -12 - Math.random() * 10,
            r: isCompanion ? 3.5 : c.moteRadius || 3.0,
            color: isCompanion && Math.random() < 0.35 ? 'rgba(255, 224, 112, 0.9)' : c.auraColor,
          });
        }

        if (frozen) {
          c.moving = false;
          continue;
        }

        // Active Sanctuary companion follows Scout around Sunmeadow Isle
        if (isCompanion) {
          const pdx = player.x - c.x;
          const pdy = player.y - c.y;
          const pDist = Math.hypot(pdx, pdy);

          // If player jumped far away (e.g., Return to Central Plaza), regroup cleanly nearby
          if (pDist > 260) {
            const behindX = player.x - player.facingX * 48;
            const behindY = player.y - player.facingY * 48;
            const safeWarp = world.resolveCollisions(behindX, behindY, c.radius, player.x, player.y);
            c.x = safeWarp.x;
            c.y = safeWarp.y;
            c.moving = false;
            c.greeted = true;
            continue;
          }

          if (pDist > 64) {
            const targetX = player.x - player.facingX * 36;
            const targetY = player.y - player.facingY * 36;
            const dx = targetX - c.x;
            const dy = targetY - c.y;
            const dist = Math.hypot(dx, dy);
            if (dist > 6) {
              const followSpeed = Math.max(c.speed * 2.2, pDist > 125 ? 215 : 165);
              const step = Math.min(dist, followSpeed * dt);
              const nx = c.x + (dx / dist) * step;
              const ny = c.y + (dy / dist) * step;
              const safe = world.resolveCollisions(nx, ny, c.radius, c.x, c.y);
              if (Math.hypot(safe.x - c.x, safe.y - c.y) > 0.05) {
                c.facingX = dx / dist;
                c.facingY = dy / dist;
                c.x = safe.x;
                c.y = safe.y;
                c.moving = true;
                c.greeted = false;
                continue;
              }
            }
          }

          c.moving = false;
          c.greeted = pDist < 84;
          if (pDist > 1) {
            c.facingX += (pdx / pDist - c.facingX) * Math.min(1, dt * 8);
            c.facingY += (pdy / pDist - c.facingY) * Math.min(1, dt * 8);
          }
          continue;
        }

        // If dismissed while away from habitat, gently bring back home
        const homeDist = Math.hypot(c.homeX - c.x, c.homeY - c.y);
        if (homeDist > c.wanderRadius + 85) {
          c.x = c.homeX;
          c.y = c.homeY;
          c.targetX = c.homeX;
          c.targetY = c.homeY;
          c.state = 'idle';
          c.stateTimer = 1.6;
          c.moving = false;
          continue;
        }

        // Politely pause and turn toward Scout when the player walks close
        const pdx = player.x - c.x;
        const pdy = player.y - c.y;
        const pDist = Math.hypot(pdx, pdy);
        if (pDist < c.interactRadius + 24) {
          c.moving = false;
          c.greeted = true;
          if (pDist > 1) {
            const targetFx = pdx / pDist;
            const targetFy = pdy / pDist;
            c.facingX += (targetFx - c.facingX) * Math.min(1, dt * 8);
            c.facingY += (targetFy - c.facingY) * Math.min(1, dt * 8);
          }
          continue;
        }
        c.greeted = false;

        c.stateTimer -= dt;
        if (c.state === 'idle') {
          c.moving = false;
          if (c.stateTimer <= 0) {
            pickTarget(c);
            c.state = 'walk';
            c.stateTimer = 2.4 + Math.random() * 1.8;
          }
        } else {
          const dx = c.targetX - c.x;
          const dy = c.targetY - c.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 4 || c.stateTimer <= 0) {
            c.moving = false;
            c.state = 'idle';
            c.stateTimer = 2.2 + Math.random() * 2.6;
          } else {
            const step = Math.min(dist, c.speed * dt);
            const nx = c.x + (dx / dist) * step;
            const ny = c.y + (dy / dist) * step;
            const safe = world.resolveCollisions(nx, ny, c.radius, c.x, c.y);

            // Prevent walking onto another creature
            let blocked = false;
            for (let j = 0; j < list.length; j++) {
              if (i === j) continue;
              const o = list[j];
              if (Math.hypot(safe.x - o.x, safe.y - o.y) < c.radius + o.radius + 8) {
                blocked = true;
                break;
              }
            }

            if (!blocked && Math.hypot(safe.x - c.x, safe.y - c.y) > 0.05) {
              c.facingX = dx / dist;
              c.facingY = dy / dist;
              c.x = safe.x;
              c.y = safe.y;
              c.moving = true;
            } else {
              c.moving = false;
              c.state = 'idle';
              c.stateTimer = 1.6 + Math.random() * 1.5;
            }
          }
        }
      }
    }

    // Emit cheerful sparkles when the player bonds with / pets a hatched creature
    function spawnLoveBurst(id) {
      for (let i = 0; i < list.length; i++) {
        const c = list[i];
        if (c.id !== id) continue;
        for (let k = 0; k < 5; k++) {
          const ang = (Math.PI * 2 * k) / 5 - Math.PI / 2;
          c.moteQueue.push({
            x: c.x + Math.cos(ang) * 10,
            y: c.y - 26 + Math.sin(ang) * 6,
            vx: Math.cos(ang) * 24,
            vy: -28 - Math.random() * 12,
            r: 4.0,
            color: k % 2 === 0 ? 'rgba(255, 130, 178, 0.95)' : 'rgba(255, 224, 112, 0.95)',
          });
        }
        break;
      }
    }

    // Soft separation so player walks cleanly beside creatures instead of overlapping their center
    function resolvePlayerSeparation(x, y, playerRadius) {
      let nx = x;
      let ny = y;
      for (let i = 0; i < list.length; i++) {
        const c = list[i];
        // Active companion steps gently aside so it never blocks Scout
        const scale = c.isCompanion ? 0.45 : 0.85;
        const dx = nx - c.x;
        const dy = ny - c.y;
        const minDist = playerRadius + c.radius * scale;
        const dSq = dx * dx + dy * dy;
        if (dSq < minDist * minDist) {
          if (dSq > 0.0001) {
            const d = Math.sqrt(dSq);
            nx += (dx / d) * (minDist - d);
            ny += (dy / d) * (minDist - d);
          } else {
            ny += minDist;
          }
        }
      }
      return { x: nx, y: ny };
    }

    return {
      getAll() {
        return list;
      },
      update,
      spawnLoveBurst,
      resolvePlayerSeparation,
    };
  }

  global.PHCreatures = { CREATURE_DEFS, createCreatures };
})(window);
