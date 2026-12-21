/**
 * POCKET HEIST — Player State & Movement Logic
 * Pure simulation logic: 8-directional normalized movement, smooth accel/decel,
 * collision sliding, dust puff emission hooks, and proximity interactable lookup.
 */
(function (global) {
  'use strict';

  function createPlayer(config, world, creatures) {
    const pCfg = config.PLAYER;
    return {
      x: pCfg.START_X,
      y: pCfg.START_Y,
      vx: 0,
      vy: 0,
      radius: pCfg.RADIUS,
      facingX: 0,
      facingY: 1,
      speed: 0,
      walkPhase: 0,
      idleTime: 0,
      stepTimer: 0,
      moving: false,
      scarfWave: 0,
      nearestInteractable: null,
      dustQueue: [],

      reset() {
        this.x = pCfg.START_X;
        this.y = pCfg.START_Y;
        this.vx = 0;
        this.vy = 0;
        this.facingX = 0;
        this.facingY = 1;
        this.speed = 0;
        this.walkPhase = 0;
        this.moving = false;
        this.dustQueue.length = 0;
        this.updateProximity();
      },

      update(dt, inputVec, frozen) {
        this.idleTime += dt;

        // Desired velocity vector (clamped magnitude to 1 so diagonal movement stays fair)
        let ix = frozen ? 0 : inputVec.x;
        let iy = frozen ? 0 : inputVec.y;
        const mag = Math.hypot(ix, iy);
        if (mag > 1) {
          ix /= mag;
          iy /= mag;
        }

        const targetVx = ix * pCfg.MAX_SPEED;
        const targetVy = iy * pCfg.MAX_SPEED;
        const rate = mag > 0.05 ? pCfg.ACCEL : pCfg.DECEL;

        const dvx = targetVx - this.vx;
        const dvy = targetVy - this.vy;
        const dvLen = Math.hypot(dvx, dvy);
        const maxDelta = rate * dt;
        if (dvLen <= maxDelta || dvLen === 0) {
          this.vx = targetVx;
          this.vy = targetVy;
        } else {
          this.vx += (dvx / dvLen) * maxDelta;
          this.vy += (dvy / dvLen) * maxDelta;
        }

        this.speed = Math.hypot(this.vx, this.vy);
        this.moving = this.speed > 14;

        if (this.moving) {
          this.facingX = this.vx / this.speed;
          this.facingY = this.vy / this.speed;
          this.walkPhase += dt * (4.8 + (this.speed / pCfg.MAX_SPEED) * 7.8);
          this.scarfWave += dt * 11;

          // Emit gentle grass dust puff signals for renderer
          this.stepTimer += dt;
          if (this.stepTimer >= 0.22) {
            this.stepTimer = 0;
            this.dustQueue.push({
              x: this.x - this.facingX * 6 + (Math.random() - 0.5) * 6,
              y: this.y + 4,
              vx: -this.facingX * 14 + (Math.random() - 0.5) * 14,
              vy: -6 - Math.random() * 10,
            });
          }
        } else {
          this.scarfWave += dt * 2.8;
          this.stepTimer = 0.14;
        }

        // Integrate and resolve collisions cleanly (two-pass clamp prevents corner pinches)
        let targetX = this.x + this.vx * dt;
        let targetY = this.y + this.vy * dt;
        if (creatures) {
          const sep = creatures.resolvePlayerSeparation(targetX, targetY, this.radius);
          targetX = sep.x;
          targetY = sep.y;
        }
        let nextPos = world.resolveCollisions(targetX, targetY, this.radius, this.x, this.y);
        if (creatures) {
          const sep2 = creatures.resolvePlayerSeparation(nextPos.x, nextPos.y, this.radius);
          if (Math.hypot(sep2.x - nextPos.x, sep2.y - nextPos.y) > 0.05) {
            nextPos = world.resolveCollisions(sep2.x, sep2.y, this.radius, nextPos.x, nextPos.y);
          }
        }
        this.x = nextPos.x;
        this.y = nextPos.y;

        this.updateProximity();
      },

      updateProximity() {
        let closest = null;
        let bestDist = Infinity;
        const targets = world.INTERACTION_TARGETS;
        for (let i = 0; i < targets.length; i++) {
          const t = targets[i];
          const d = Math.hypot(this.x - t.x, this.y - t.y);
          const triggerR = t.radius || pCfg.INTERACT_RADIUS;
          if (d <= triggerR && d < bestDist) {
            bestDist = d;
            closest = t;
          }
        }
        if (creatures) {
          const cList = creatures.getAll();
          for (let i = 0; i < cList.length; i++) {
            const c = cList[i];
            const d = Math.hypot(this.x - c.x, this.y - c.y);
            const triggerR = c.interactRadius || pCfg.INTERACT_RADIUS;
            if (d <= triggerR && d < bestDist) {
              bestDist = d;
              closest = c;
            }
          }
        }
        this.nearestInteractable = closest;
      },
    };
  }

  global.PHPlayer = { createPlayer };
})(window);
