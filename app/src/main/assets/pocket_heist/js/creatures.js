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
      rarity: 'Common',
      rarityKey: 'common',
      badge: 'COMMON CREATURE',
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
      description:
        'A plump meadow sproutling drawn to ripe berries and dappled sunbeams. Its petal collar perks up and bounces happily whenever Scout stops by.',
      details: [
        { label: 'Rarity', value: 'Common' },
        { label: 'Habitat', value: 'Southern Flower Meadow' },
        { label: 'Temperament', value: 'Gentle & Playful' },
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
      description:
        'A nimble hearth-fox sporting glowing amber ear tips and a fluffy flame-tipped tail. It loves trotting around the warm stones near Timberveil Cottage.',
      details: [
        { label: 'Rarity', value: 'Rare' },
        { label: 'Habitat', value: 'Cottage Sunlit Lawn' },
        { label: 'Temperament', value: 'Lively & Loyal' },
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
      description:
        'A regal storm-feline drawn to the steady hum of the island crystals. From the eastern ridge, it keeps quiet watch over the pond and resting hatchery eggs.',
      details: [
        { label: 'Rarity', value: 'Epic' },
        { label: 'Habitat', value: 'Eastern Crystal Ridge' },
        { label: 'Temperament', value: 'Poised & Protective' },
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
      facingX: idx === 2 ? -1 : 1,
      facingY: 0.2,
      state: 'idle',
      stateTimer: 1.4 + idx * 0.9,
      animPhase: idx * 2.1,
      moving: false,
      greeted: false,
      moteTimer: idx * 0.45,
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

    function update(dt, player, frozen) {
      for (let i = 0; i < list.length; i++) {
        const c = list[i];
        c.animPhase += dt * (c.moving ? 6.2 : 2.3);

        // Ambient personality motes (pollen leaf, hearth ember, cyan spark)
        c.moteTimer += dt;
        const moteInterval = c.id === 'tempestlynx' ? 0.62 : c.id === 'bramblefox' ? 0.72 : 1.05;
        if (c.moteTimer >= moteInterval && c.moteQueue.length < 4) {
          c.moteTimer = 0;
          const ox = (Math.random() - 0.5) * 26;
          c.moteQueue.push({
            x: c.x + ox,
            y: c.y - (c.id === 'tempestlynx' ? 32 : c.id === 'bramblefox' ? 24 : 18),
            vx: (Math.random() - 0.5) * 10,
            vy: -12 - Math.random() * 10,
            r: c.id === 'fernpip' ? 3.2 : 2.8,
            color: c.auraColor,
          });
        }

        if (frozen) {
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

    // Soft separation so player walks cleanly beside creatures instead of overlapping their center
    function resolvePlayerSeparation(x, y, playerRadius) {
      let nx = x;
      let ny = y;
      for (let i = 0; i < list.length; i++) {
        const c = list[i];
        const dx = nx - c.x;
        const dy = ny - c.y;
        const minDist = playerRadius + c.radius * 0.85;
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
      resolvePlayerSeparation,
    };
  }

  global.PHCreatures = { CREATURE_DEFS, createCreatures };
})(window);
