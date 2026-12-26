/**
 * POCKET HEIST — Canvas Renderer
 * Pre-renders the lush static fantasy island onto an offscreen canvas for crisp
 * 60fps Android performance, then renders animated water, waterfall, Y-sorted
 * buildings/props/trees/player, particles, lighting halos, and proximity badges.
 */
(function (global) {
  'use strict';

  function drawRoundRectPath(c, x, y, w, h, radii) {
    if (typeof c.roundRect === 'function') {
      c.beginPath();
      c.roundRect(x, y, w, h, radii);
      return;
    }
    const r = Array.isArray(radii) ? radii : [radii, radii, radii, radii];
    const [tl, tr, br, bl] = r.map((v) => Math.min(v || 0, w / 2, h / 2));
    c.beginPath();
    c.moveTo(x + tl, y);
    c.lineTo(x + w - tr, y);
    c.quadraticCurveTo(x + w, y, x + w, y + tr);
    c.lineTo(x + w, y + h - br);
    c.quadraticCurveTo(x + w, y + h, x + w - br, y + h);
    c.lineTo(x + bl, y + h);
    c.quadraticCurveTo(x, y + h, x, y + h - bl);
    c.lineTo(x, y + tl);
    c.quadraticCurveTo(x, y, x + tl, y);
    c.closePath();
  }

  function createRenderer(canvas, config, world, sprites, creatures, getEggStates, getCreatureMeta, getWorldMeta) {
    const ctx = canvas.getContext('2d', { alpha: false });
    const palette = config.PALETTE;

    // Offscreen cached static island terrain layer
    const terrainCanvas = document.createElement('canvas');
    terrainCanvas.width = config.WORLD_WIDTH;
    terrainCanvas.height = config.WORLD_HEIGHT;
    const tctx = terrainCanvas.getContext('2d');

    // Camera state
    const camera = {
      x: config.PLAYER.START_X,
      y: config.PLAYER.START_Y,
      zoom: config.CAMERA.DEFAULT_ZOOM,
      targetZoom: config.CAMERA.DEFAULT_ZOOM,
      viewW: 1,
      viewH: 1,
      dpr: 1,
    };

    // Ambient particles: pollen motes, crystal sparkles, chimney smoke, footstep dust, creature aura
    const motes = [];
    const smoke = [];
    const dust = [];
    const creatureMotes = [];
    const mist = [];
    let smokeTimer = 0;

    for (let i = 0; i < 34; i++) {
      motes.push({
        x: 240 + Math.random() * 1200,
        y: 200 + Math.random() * 720,
        r: 1.8 + Math.random() * 2.4,
        phase: Math.random() * Math.PI * 2,
        speed: 8 + Math.random() * 12,
        azure: i < 9,
      });
    }

    for (let i = 0; i < 16; i++) {
      mist.push({
        x: world.POND.waterfallX + (Math.random() - 0.5) * 116,
        y: world.POND.waterfallBottomY - 12 + Math.random() * 28,
        r: 16 + Math.random() * 22,
        phase: Math.random() * Math.PI * 2,
      });
    }

    // Stage 6 ambient life: meadow butterflies (day/golden) & fireflies (golden/twilight)
    const butterflies = [];
    const bfColors = ['#FFE680', '#FFA8C8', '#9AE6FF', '#FFFFFF'];
    for (let i = 0; i < 8; i++) {
      butterflies.push({
        cx: 360 + Math.random() * 940,
        cy: 260 + Math.random() * 520,
        rx: 38 + Math.random() * 54,
        ry: 24 + Math.random() * 34,
        speed: 0.45 + Math.random() * 0.35,
        phase: Math.random() * Math.PI * 2,
        color: bfColors[i % bfColors.length],
      });
    }

    const fireflies = [];
    for (let i = 0; i < 18; i++) {
      const nearPond = i < 9;
      fireflies.push({
        x: nearPond ? world.POND.cx + (Math.random() - 0.5) * 300 : 340 + Math.random() * 960,
        y: nearPond ? world.POND.cy + (Math.random() - 0.5) * 200 : 280 + Math.random() * 520,
        phase: Math.random() * Math.PI * 2,
        speed: 0.8 + Math.random() * 0.9,
      });
    }

    function resolveTimeMood(mode, time) {
      if (mode === 'day' || mode === 'golden' || mode === 'twilight') return mode;
      // Auto cycle gently over ~180 seconds per full loop so players see every mood naturally
      const cycle = ((time || 0) % 180) / 180;
      if (cycle < 0.5) return 'day';
      if (cycle < 0.78) return 'golden';
      return 'twilight';
    }

    // ---------- BUILD STATIC OFF-SCREEN ISLAND TERRAIN ----------
    function traceIslandPath(targetCtx, offsetY) {
      const pts = world.islandPoints;
      targetCtx.beginPath();
      targetCtx.moveTo(pts[0].x, pts[0].y + offsetY);
      for (let i = 1; i < pts.length; i++) {
        targetCtx.lineTo(pts[i].x, pts[i].y + offsetY);
      }
      targetCtx.closePath();
    }

    function bakeTerrain() {
      const W = config.WORLD_WIDTH;
      const H = config.WORLD_HEIGHT;
      const rng = world.mulberry32(88317);

      tctx.clearRect(0, 0, W, H);

      // Soft submerged shelf halo around the island
      tctx.save();
      traceIslandPath(tctx, world.ISLAND.cliffDepth + 18);
      tctx.fillStyle = 'rgba(20, 68, 78, 0.35)';
      tctx.fill();
      tctx.restore();

      // Sculpted rocky cliff wall beneath the grassy top
      tctx.save();
      traceIslandPath(tctx, world.ISLAND.cliffDepth);
      const cliffGrad = tctx.createLinearGradient(0, 480, 0, 1020);
      cliffGrad.addColorStop(0, palette.cliffTop);
      cliffGrad.addColorStop(0.5, palette.cliffMid);
      cliffGrad.addColorStop(1, palette.cliffDeep);
      tctx.fillStyle = cliffGrad;
      tctx.fill();
      tctx.strokeStyle = '#3B281B';
      tctx.lineWidth = 4;
      tctx.stroke();

      // Cliff rock facets & vertical striations
      tctx.clip();
      for (let x = 140; x < 1560; x += 38) {
        const w = 22 + rng() * 24;
        tctx.fillStyle = rng() > 0.5 ? 'rgba(255, 224, 180, 0.09)' : 'rgba(30, 18, 10, 0.14)';
        tctx.fillRect(x, 480, w, 580);
      }
      tctx.restore();

      // Main grassy island top
      tctx.save();
      traceIslandPath(tctx, 0);
      const grassGrad = tctx.createRadialGradient(800, 470, 90, 840, 560, 740);
      grassGrad.addColorStop(0, palette.grassWarm);
      grassGrad.addColorStop(0.45, palette.grassLight);
      grassGrad.addColorStop(0.82, palette.grassBase);
      grassGrad.addColorStop(1, palette.grassDark);
      tctx.fillStyle = grassGrad;
      tctx.fill();

      // Clip interior grass painting details
      tctx.clip();

      // Soft painterly sunlit meadow patches
      for (let i = 0; i < 42; i++) {
        const px = 160 + rng() * 1360;
        const py = 140 + rng() * 820;
        const pr = 45 + rng() * 115;
        const g = tctx.createRadialGradient(px, py, 6, px, py, pr);
        const warm = rng() > 0.45;
        g.addColorStop(0, warm ? 'rgba(176, 226, 102, 0.28)' : 'rgba(62, 120, 46, 0.18)');
        g.addColorStop(1, 'rgba(0,0,0,0)');
        tctx.fillStyle = g;
        tctx.beginPath();
        tctx.arc(px, py, pr, 0, Math.PI * 2);
        tctx.fill();
      }

      // Fine hand-painted grass blade clusters
      tctx.lineCap = 'round';
      for (let i = 0; i < 240; i++) {
        const gx = 160 + rng() * 1360;
        const gy = 150 + rng() * 780;
        tctx.strokeStyle = rng() > 0.5 ? 'rgba(58, 108, 38, 0.35)' : 'rgba(184, 232, 118, 0.42)';
        tctx.lineWidth = 2;
        tctx.beginPath();
        tctx.moveTo(gx, gy);
        tctx.lineTo(gx - 3, gy - 7);
        tctx.moveTo(gx, gy);
        tctx.lineTo(gx + 3, gy - 8);
        tctx.stroke();
      }

      // Soft mossy edge shading near outer cliff rim
      traceIslandPath(tctx, 0);
      tctx.strokeStyle = 'rgba(52, 92, 34, 0.5)';
      tctx.lineWidth = 24;
      tctx.stroke();

      // Central mossy flagstone courtyard
      const pl = world.PLAZA;
      tctx.fillStyle = 'rgba(68, 92, 52, 0.35)';
      tctx.beginPath();
      tctx.ellipse(pl.cx, pl.cy + 4, pl.rx + 12, pl.ry + 10, 0, 0, Math.PI * 2);
      tctx.fill();

      // Outer courtyard flagstones
      const ringCount = 14;
      for (let i = 0; i < ringCount; i++) {
        const a = (i / ringCount) * Math.PI * 2;
        const sx = pl.cx + Math.cos(a) * (pl.rx - 22);
        const sy = pl.cy + Math.sin(a) * (pl.ry - 16);
        drawSteppingStone(tctx, sx, sy, 28 + rng() * 8, 20 + rng() * 6, a * 0.4, rng());
      }
      // Inner courtyard mosaic ring
      tctx.fillStyle = '#B8B49B';
      tctx.beginPath();
      tctx.ellipse(pl.cx, pl.cy, pl.rx - 40, pl.ry - 28, 0, 0, Math.PI * 2);
      tctx.fill();
      tctx.strokeStyle = '#6D715E';
      tctx.lineWidth = 3;
      tctx.stroke();
      // Carved golden compass medallion at spawn center
      tctx.strokeStyle = 'rgba(224, 178, 72, 0.72)';
      tctx.lineWidth = 3;
      tctx.beginPath();
      tctx.ellipse(pl.cx, pl.cy, 46, 31, 0, 0, Math.PI * 2);
      tctx.stroke();
      tctx.beginPath();
      tctx.moveTo(pl.cx - 32, pl.cy);
      tctx.lineTo(pl.cx + 32, pl.cy);
      tctx.moveTo(pl.cx, pl.cy - 22);
      tctx.lineTo(pl.cx, pl.cy + 22);
      tctx.stroke();

      // Curved stepping-stone paths to every landmark
      world.PATH_SEGMENTS.forEach((seg) => {
        const steps = 11;
        for (let i = 0; i <= steps; i++) {
          const t = i / steps;
          const u = 1 - t;
          const px = u * u * seg.x0 + 2 * u * t * seg.cx + t * t * seg.x1;
          const py = u * u * seg.y0 + 2 * u * t * seg.cy + t * t * seg.y1;
          drawSteppingStone(
            tctx,
            px + (rng() - 0.5) * 10,
            py + (rng() - 0.5) * 8,
            24 + rng() * 14,
            16 + rng() * 9,
            (rng() - 0.5) * 0.5,
            rng()
          );
        }
      });

      // Tiny warm mossy dirt patch under cottage and incubator for grounding
      tctx.fillStyle = 'rgba(130, 114, 76, 0.25)';
      tctx.beginPath();
      tctx.ellipse(535, 428, 128, 56, 0, 0, Math.PI * 2);
      tctx.fill();
      tctx.beginPath();
      tctx.ellipse(1145, 434, 132, 60, 0, 0, Math.PI * 2);
      tctx.fill();

      tctx.restore();

      // Crisp grassy lip overhang highlight
      tctx.save();
      traceIslandPath(tctx, 0);
      tctx.strokeStyle = '#3C6A29';
      tctx.lineWidth = 4;
      tctx.stroke();
      // Hanging moss tufts dripping gently over south cliff edge
      for (let i = 0; i < world.islandPoints.length; i++) {
        const p = world.islandPoints[i];
        if (p.y > 540 && i % 2 === 0 && Math.abs(p.x - world.POND.waterfallX) > 62) {
          tctx.fillStyle = palette.cliffMoss;
          tctx.beginPath();
          tctx.ellipse(p.x, p.y + 8, 13, 10 + rng() * 10, 0, 0, Math.PI * 2);
          tctx.fill();
        }
      }
      tctx.restore();
    }

    function drawSteppingStone(targetCtx, x, y, rx, ry, rot, seed) {
      targetCtx.save();
      targetCtx.translate(x, y);
      targetCtx.rotate(rot);
      targetCtx.fillStyle = 'rgba(40, 56, 32, 0.26)';
      targetCtx.beginPath();
      targetCtx.ellipse(2, 4, rx, ry, 0, 0, Math.PI * 2);
      targetCtx.fill();
      targetCtx.fillStyle = seed > 0.66 ? palette.pathStoneC : seed > 0.33 ? palette.pathStoneA : palette.pathStoneB;
      targetCtx.beginPath();
      targetCtx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
      targetCtx.fill();
      targetCtx.strokeStyle = palette.pathEdge;
      targetCtx.lineWidth = 1.6;
      targetCtx.stroke();
      targetCtx.fillStyle = 'rgba(255, 252, 232, 0.28)';
      targetCtx.beginPath();
      targetCtx.ellipse(-rx * 0.24, -ry * 0.25, rx * 0.45, ry * 0.32, -0.2, 0, Math.PI * 2);
      targetCtx.fill();
      targetCtx.restore();
    }

    bakeTerrain();

    // ---------- RESIZE & DPR ----------
    let userAdjustedZoom = false;

    function resize() {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.max(1, Math.min(window.devicePixelRatio || 1, config.MAX_DPR));
      camera.viewW = Math.max(1, rect.width || 1);
      camera.viewH = Math.max(1, rect.height || 1);
      camera.dpr = dpr;
      canvas.width = Math.round(camera.viewW * dpr);
      canvas.height = Math.round(camera.viewH * dpr);

      if (!userAdjustedZoom) {
        // Gentle auto-zoom so mobile portrait always shows comfortable island context
        const shortest = Math.min(camera.viewW, camera.viewH);
        if (shortest < 520) {
          camera.targetZoom = 0.86;
        } else if (shortest < 740) {
          camera.targetZoom = 0.96;
        } else {
          camera.targetZoom = 1.05;
        }
        camera.zoom = camera.targetZoom;
      }
    }

    function adjustZoom(delta) {
      userAdjustedZoom = true;
      camera.targetZoom = Math.max(
        config.CAMERA.MIN_ZOOM,
        Math.min(config.CAMERA.MAX_ZOOM, camera.targetZoom + delta)
      );
      return camera.targetZoom;
    }

    function setZoom(val) {
      const n = Number(val);
      if (!Number.isFinite(n)) return camera.targetZoom;
      userAdjustedZoom = true;
      camera.targetZoom = Math.max(config.CAMERA.MIN_ZOOM, Math.min(config.CAMERA.MAX_ZOOM, n));
      camera.zoom = camera.targetZoom;
      return camera.targetZoom;
    }

    function resetAutoZoom() {
      userAdjustedZoom = false;
      resize();
    }

    function getZoomState() {
      return {
        zoom: camera.zoom,
        targetZoom: camera.targetZoom,
        userAdjustedZoom,
      };
    }

    function recenter(player) {
      camera.x = player.x;
      camera.y = player.y;
    }

    // ---------- ANIMATED WATER, POND & WATERFALL ----------
    function drawSeaBackground(time) {
      const vw = camera.viewW;
      const vh = camera.viewH;
      const bg = ctx.createLinearGradient(0, 0, 0, vh);
      bg.addColorStop(0, '#2A909E');
      bg.addColorStop(0.5, '#1F7080');
      bg.addColorStop(1, '#144D5C');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, vw, vh);
    }

    function drawSeaRipplesAndFoam(time) {
      // Gently pulsing white foam rings hugging the cliff base
      ctx.save();
      const pulse = Math.sin(time * 1.9) * 4;
      traceIslandPath(ctx, world.ISLAND.cliffDepth + 8 + pulse * 0.4);
      ctx.strokeStyle = 'rgba(218, 252, 248, 0.38)';
      ctx.lineWidth = 10;
      ctx.stroke();

      traceIslandPath(ctx, world.ISLAND.cliffDepth + 24 - pulse * 0.3);
      ctx.strokeStyle = 'rgba(182, 242, 245, 0.2)';
      ctx.lineWidth = 5;
      ctx.stroke();

      // Shimmering open-water sunlit dashes
      ctx.strokeStyle = 'rgba(220, 252, 255, 0.22)';
      ctx.lineWidth = 3;
      ctx.lineCap = 'round';
      for (let i = 0; i < 18; i++) {
        const sx = ((i * 197 + time * 18) % (config.WORLD_WIDTH + 220)) - 110;
        const sy = 90 + ((i * 131) % (config.WORLD_HEIGHT - 120));
        if (world.isInsideIsland(sx, sy - 20, -40)) continue;
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.lineTo(sx + 28 + Math.sin(time * 2 + i) * 6, sy);
        ctx.stroke();
      }
      ctx.restore();
    }

    function drawPondAndWaterfall(time) {
      const p = world.POND;

      ctx.save();
      // Pond recessed mossy bank
      ctx.fillStyle = '#537542';
      ctx.beginPath();
      ctx.ellipse(p.cx, p.cy, p.rx + 12, p.ry + 10, 0, 0, Math.PI * 2);
      ctx.fill();

      // Animated turquoise pond water body
      ctx.beginPath();
      for (let i = 0; i <= 48; i++) {
        const a = (i / 48) * Math.PI * 2;
        const warp = 1 + 0.08 * Math.sin(a * 2 + 0.7);
        const px = p.cx + Math.cos(a) * p.rx * warp;
        const py = p.cy + Math.sin(a) * p.ry * warp;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();

      const wGrad = ctx.createRadialGradient(p.cx - 24, p.cy - 18, 12, p.cx, p.cy, p.rx);
      wGrad.addColorStop(0, palette.waterBright);
      wGrad.addColorStop(0.55, palette.waterMid);
      wGrad.addColorStop(1, palette.waterDeep);
      ctx.fillStyle = wGrad;
      ctx.fill();

      ctx.save();
      ctx.clip();
      // Shoreline inner shallow rim
      ctx.strokeStyle = 'rgba(220, 255, 250, 0.45)';
      ctx.lineWidth = 8;
      ctx.stroke();

      // Moving sunlit caustic wave ribbons
      ctx.strokeStyle = 'rgba(220, 255, 252, 0.28)';
      ctx.lineWidth = 3;
      ctx.lineCap = 'round';
      for (let i = -3; i <= 3; i++) {
        const wy = p.cy + i * 24 + Math.sin(time * 1.6 + i) * 3;
        const shift = Math.sin(time * 1.3 + i * 1.7) * 18;
        ctx.beginPath();
        ctx.moveTo(p.cx - 75 + shift, wy);
        ctx.quadraticCurveTo(p.cx - 10 + shift, wy - 6, p.cx + 58 + shift, wy);
        ctx.stroke();
      }

      // Expanding gentle water ripple ring
      const rProg = (time * 0.42) % 1;
      ctx.strokeStyle = `rgba(235, 255, 255, ${(1 - rProg) * 0.48})`;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.ellipse(p.cx - 18, p.cy + 14, 12 + rProg * 42, 7 + rProg * 24, 0, 0, Math.PI * 2);
      ctx.stroke();

      // Drifting lily pads with pink lotus flowers
      p.lilyPads.forEach((pad, idx) => {
        const bobX = Math.sin(time * 1.2 + idx * 1.9) * 2.5;
        const bobY = Math.cos(time * 1.4 + idx * 1.3) * 1.6;
        ctx.save();
        ctx.translate(pad.x + bobX, pad.y + bobY);
        ctx.rotate(pad.angle + Math.sin(time * 0.7 + idx) * 0.08);
        ctx.fillStyle = '#489F45';
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.arc(0, 0, pad.r, 0.35, Math.PI * 2 - 0.35);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = '#2A632A';
        ctx.lineWidth = 1.4;
        ctx.stroke();
        if (pad.flower) {
          ctx.fillStyle = '#FFA4C6';
          for (let f = 0; f < 5; f++) {
            const fa = (f / 5) * Math.PI * 2;
            ctx.beginPath();
            ctx.ellipse(Math.cos(fa) * 5, Math.sin(fa) * 5, 4.2, 2.5, fa, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.fillStyle = '#FFE46B';
          ctx.beginPath();
          ctx.arc(0, 0, 3, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      });

      ctx.restore();

      // Wooden Lookout Dock extending over western edge of pond
      const d = world.DOCK;
      ctx.fillStyle = 'rgba(18, 62, 72, 0.36)';
      ctx.fillRect(d.x + 6, d.y + 8, d.w, d.h);
      ctx.fillStyle = '#A8733D';
      ctx.strokeStyle = '#3E2712';
      ctx.lineWidth = 2.4;
      ctx.fillRect(d.x, d.y, d.w, d.h);
      ctx.strokeRect(d.x, d.y, d.w, d.h);
      // Dock planks
      ctx.strokeStyle = '#6A421D';
      ctx.lineWidth = 1.6;
      for (let px = d.x + 12; px < d.x + d.w; px += 12) {
        ctx.beginPath();
        ctx.moveTo(px, d.y);
        ctx.lineTo(px, d.y + d.h);
        ctx.stroke();
      }
      // Corner pilings
      [
        [d.x + d.w - 4, d.y + 4],
        [d.x + d.w - 4, d.y + d.h - 4],
      ].forEach(([cx, cy]) => {
        ctx.fillStyle = '#6E4520';
        ctx.beginPath();
        ctx.arc(cx, cy, 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#2F1C0B';
        ctx.lineWidth = 1.8;
        ctx.stroke();
      });

      // Cascading Waterfall pouring off the south cliff edge
      const wx = p.waterfallX - p.waterfallWidth / 2;
      const wy = p.waterfallLipY;
      const wh = p.waterfallBottomY - wy;

      const wfGrad = ctx.createLinearGradient(0, wy, 0, p.waterfallBottomY);
      wfGrad.addColorStop(0, '#72F0EC');
      wfGrad.addColorStop(0.28, '#2AB6C6');
      wfGrad.addColorStop(0.85, '#46CBE0');
      wfGrad.addColorStop(1, 'rgba(220, 255, 255, 0.92)');
      ctx.fillStyle = wfGrad;
      drawRoundRectPath(ctx, wx, wy, p.waterfallWidth, wh, [18, 18, 10, 10]);
      ctx.fill();

      // Animated falling water streaks
      ctx.save();
      ctx.beginPath();
      ctx.rect(wx, wy, p.waterfallWidth, wh);
      ctx.clip();
      ctx.strokeStyle = 'rgba(235, 255, 255, 0.72)';
      ctx.lineWidth = 4.5;
      ctx.lineCap = 'round';
      for (let i = 0; i < 8; i++) {
        const lx = wx + 10 + i * 12.5;
        const speed = 155 + (i % 3) * 32;
        const offset = (time * speed + i * 49) % (wh + 55);
        ctx.beginPath();
        ctx.moveTo(lx, wy - 20 + offset);
        ctx.lineTo(lx, wy + 24 + offset);
        ctx.stroke();
      }
      ctx.restore();

      // Sparkling crest foam along the waterfall lip
      ctx.fillStyle = 'rgba(240, 255, 255, 0.9)';
      for (let i = 0; i < 7; i++) {
        const fx = wx + 12 + i * 14;
        const fy = wy + 4 + Math.sin(time * 5 + i) * 2;
        ctx.beginPath();
        ctx.arc(fx, fy, 7.5 + Math.sin(time * 4 + i * 1.4) * 1.6, 0, Math.PI * 2);
        ctx.fill();
      }

      // Billowing mist clouds at waterfall splash base
      mist.forEach((m) => {
        const mx = m.x + Math.sin(time * 1.8 + m.phase) * 7;
        const my = m.y + Math.cos(time * 2.2 + m.phase) * 4;
        const mr = m.r + Math.sin(time * 3 + m.phase) * 3.5;
        ctx.fillStyle = 'rgba(232, 255, 255, 0.42)';
        ctx.beginPath();
        ctx.arc(mx, my, mr, 0, Math.PI * 2);
        ctx.fill();
      });

      ctx.restore();
    }

    // ---------- GROUND FOLIAGE (SWAYING FLOWERS & GRASS TUFTS) ----------
    function drawAnimatedFoliage(time) {
      // Swaying grass blade tufts
      ctx.strokeStyle = 'rgba(66, 128, 42, 0.56)';
      ctx.lineWidth = 2.2;
      ctx.lineCap = 'round';
      for (let i = 0; i < world.GRASS_TUFTS.length; i++) {
        const g = world.GRASS_TUFTS[i];
        const sw = Math.sin(time * 2.1 + g.phase) * 3.2;
        const h = 9 * g.scale;
        ctx.beginPath();
        ctx.moveTo(g.x - 3, g.y);
        ctx.lineTo(g.x - 5 + sw, g.y - h);
        ctx.moveTo(g.x, g.y);
        ctx.lineTo(g.x + sw * 1.15, g.y - h * 1.18);
        ctx.moveTo(g.x + 3, g.y);
        ctx.lineTo(g.x + 5 + sw, g.y - h * 0.9);
        ctx.stroke();
      }

      // Wildflower clusters
      for (let i = 0; i < world.FLOWERS.length; i++) {
        const f = world.FLOWERS[i];
        const sw = Math.sin(time * 1.9 + f.phase) * 1.8;
        for (let k = 0; k < f.count; k++) {
          const ox = (k - 1) * 8 + ((k * 13) % 5);
          const oy = (k % 2) * 5;
          ctx.fillStyle = '#4B8E38';
          ctx.beginPath();
          ctx.arc(f.x + ox, f.y + oy + 2, f.size * 0.85, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = f.color;
          ctx.beginPath();
          ctx.arc(f.x + ox + sw, f.y + oy - 1, f.size, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#FFE46B';
          ctx.beginPath();
          ctx.arc(f.x + ox + sw, f.y + oy - 1, f.size * 0.38, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    // ---------- AMBIENT & GAMEPLAY PARTICLES ----------
    function updateAndDrawParticles(dt, time, player) {
      // Drain player footstep dust queue (capped for low-end Android performance)
      while (player.dustQueue.length > 0) {
        const d = player.dustQueue.shift();
        if (dust.length >= 32) dust.shift();
        dust.push({ x: d.x, y: d.y, vx: d.vx, vy: d.vy, life: 0.42, maxLife: 0.42, r: 4.5 });
      }
      for (let i = dust.length - 1; i >= 0; i--) {
        const d = dust[i];
        d.life -= dt;
        if (d.life <= 0) {
          dust.splice(i, 1);
          continue;
        }
        d.x += d.vx * dt;
        d.y += d.vy * dt;
        const a = d.life / d.maxLife;
        ctx.fillStyle = `rgba(232, 224, 186, ${a * 0.65})`;
        ctx.beginPath();
        ctx.arc(d.x, d.y, d.r * (1.2 - a * 0.3), 0, Math.PI * 2);
        ctx.fill();
      }

      // Cottage chimney smoke wisps (capped)
      smokeTimer += dt;
      if (smokeTimer >= 0.45) {
        smokeTimer = 0;
        if (smoke.length >= 24) smoke.shift();
        smoke.push({
          x: 478,
          y: 250,
          vx: 10 + Math.random() * 8,
          vy: -24 - Math.random() * 10,
          life: 2.6,
          maxLife: 2.6,
          r: 6 + Math.random() * 3,
        });
      }
      for (let i = smoke.length - 1; i >= 0; i--) {
        const s = smoke[i];
        s.life -= dt;
        if (s.life <= 0) {
          smoke.splice(i, 1);
          continue;
        }
        s.x += s.vx * dt + Math.sin(time * 2 + i) * 4 * dt;
        s.y += s.vy * dt;
        const a = s.life / s.maxLife;
        ctx.fillStyle = `rgba(248, 246, 238, ${a * 0.55})`;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r + (1 - a) * 14, 0, Math.PI * 2);
        ctx.fill();
      }

      // Floating sunlit pollen & azure crystal sparkles
      for (let i = 0; i < motes.length; i++) {
        const m = motes[i];
        const mx = m.x + Math.sin(time * 0.9 + m.phase) * 20;
        const my = m.y + Math.cos(time * 0.7 + m.phase * 1.4) * 14;
        const alpha = 0.25 + 0.45 * (0.5 + 0.5 * Math.sin(time * 2.1 + m.phase));
        ctx.fillStyle = m.azure
          ? `rgba(128, 234, 255, ${alpha})`
          : `rgba(255, 248, 168, ${alpha})`;
        ctx.beginPath();
        ctx.arc(mx, my, m.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Creature ambient aura motes (leaves, embers, electric sparks; capped)
      if (creatures) {
        const cList = creatures.getAll();
        for (let i = 0; i < cList.length; i++) {
          const q = cList[i].moteQueue;
          while (q.length > 0) {
            const cm = q.shift();
            if (creatureMotes.length >= 24) creatureMotes.shift();
            creatureMotes.push({ ...cm, life: 1.15, maxLife: 1.15 });
          }
        }
      }
      for (let i = creatureMotes.length - 1; i >= 0; i--) {
        const cm = creatureMotes[i];
        cm.life -= dt;
        if (cm.life <= 0) {
          creatureMotes.splice(i, 1);
          continue;
        }
        cm.x += cm.vx * dt;
        cm.y += cm.vy * dt;
        ctx.globalAlpha = Math.max(0, cm.life / cm.maxLife);
        ctx.fillStyle = cm.color;
        ctx.beginPath();
        ctx.arc(cm.x, cm.y, cm.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }

    function drawAmbientLife(time, mood) {
      ctx.save();
      if (mood === 'day' || mood === 'golden') {
        for (let i = 0; i < butterflies.length; i++) {
          const b = butterflies[i];
          const a = time * b.speed + b.phase;
          const bx = b.cx + Math.cos(a) * b.rx;
          const by = b.cy + Math.sin(a * 1.4) * b.ry + Math.sin(time * 3 + b.phase) * 4;
          const flap = 0.25 + 0.75 * Math.abs(Math.sin(time * 11 + b.phase * 2));
          ctx.save();
          ctx.translate(bx, by);
          ctx.rotate(Math.atan2(Math.cos(a * 1.4) * b.ry * 1.4, -Math.sin(a) * b.rx) * 0.25);
          ctx.fillStyle = b.color;
          ctx.beginPath();
          ctx.ellipse(-3.5 * flap, -1, 4.2 * flap, 3, -0.35, 0, Math.PI * 2);
          ctx.ellipse(3.5 * flap, -1, 4.2 * flap, 3, 0.35, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }
      if (mood === 'golden' || mood === 'twilight') {
        const strength = mood === 'twilight' ? 0.92 : 0.45;
        for (let i = 0; i < fireflies.length; i++) {
          const f = fireflies[i];
          const fx = f.x + Math.sin(time * 0.7 * f.speed + f.phase) * 26;
          const fy = f.y + Math.cos(time * 0.55 * f.speed + f.phase * 1.3) * 18;
          const glow = (0.35 + 0.65 * (0.5 + 0.5 * Math.sin(time * 2.8 + f.phase))) * strength;
          ctx.fillStyle = `rgba(255, 238, 128, ${glow * 0.32})`;
          ctx.beginPath();
          ctx.arc(fx, fy, 9, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = `rgba(255, 252, 190, ${glow})`;
          ctx.beginPath();
          ctx.arc(fx, fy, 2.4, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();
    }

    // ---------- STAGE 8 ATMOSPHERE POLISH: CLOUD SHADOWS & LANTERN GLOW ----------
    const LANTERN_GLOW_SPOTS = [
      { x: 642, y: 492, r: 72 },
      { x: 1030, y: 492, r: 72 },
      { x: 785, y: 505, r: 64 },
      { x: 895, y: 505, r: 64 },
      { x: 1004, y: 704, r: 74 },
      { x: 525, y: 472, r: 96 }, // cottage porch window glow
      { x: 1145, y: 446, r: 102 }, // hatchery sanctuary glow
    ];

    const CLOUD_SHADOWS = [
      { base: 0.12, y: 310, rx: 195, ry: 82, speed: 0.0085 },
      { base: 0.56, y: 590, rx: 230, ry: 96, speed: 0.0065 },
      { base: 0.88, y: 760, rx: 175, ry: 70, speed: 0.0075 },
    ];

    function drawPlazaMedallionOverlay() {
      if (!sprites || typeof sprites.hasSprite !== 'function' || !sprites.hasSprite('plaza_medallion')) return;
      const pl = world.PLAZA;
      if (!pl) return;
      sprites.drawOrFallback(ctx, 'plaza_medallion', pl.cx, pl.cy, 118, 79, null, {
        anchorY: 0.5,
        alpha: 0.92,
      });
    }

    function drawLandmarksArtOverlays(time) {
      if (!sprites || typeof sprites.hasSprite !== 'function') return;
      if (sprites.hasSprite('dock_compass') && world.DOCK) {
        const d = world.DOCK;
        sprites.drawOrFallback(ctx, 'dock_compass', d.x + d.w * 0.44, d.y + d.h * 0.5, 42, 28, null, {
          anchorY: 0.5,
          alpha: 0.88,
        });
      }
      if (sprites.hasSprite('crystal_halo')) {
        const pulse = 0.72 + 0.24 * (0.5 + 0.5 * Math.sin(time * 2.4));
        sprites.drawOrFallback(ctx, 'crystal_halo', 840, 266, 152, 84, null, {
          anchorY: 0.5,
          alpha: pulse,
        });
      }
    }

    function drawDriftingCloudShadows(time, mood) {
      if (mood === 'twilight') return;
      const alpha = mood === 'golden' ? 0.065 : 0.075;
      ctx.save();
      traceIslandPath(ctx, 0);
      ctx.clip();
      ctx.fillStyle = mood === 'golden' ? `rgba(68, 38, 28, ${alpha})` : `rgba(24, 54, 46, ${alpha})`;
      for (let i = 0; i < CLOUD_SHADOWS.length; i++) {
        const cl = CLOUD_SHADOWS[i];
        const t = (cl.base + time * cl.speed) % 1;
        const cx = 120 + t * (config.WORLD_WIDTH - 240);
        const cy = cl.y + Math.sin(time * 0.25 + i * 2) * 18;
        ctx.beginPath();
        ctx.ellipse(cx, cy, cl.rx, cl.ry, -0.1, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    function drawLanternGlowPools(time, mood) {
      if (mood === 'day') return;
      const strength = mood === 'twilight' ? 0.42 : 0.22;
      ctx.save();
      for (let i = 0; i < LANTERN_GLOW_SPOTS.length; i++) {
        const spot = LANTERN_GLOW_SPOTS[i];
        const flicker = 0.9 + 0.1 * Math.sin(time * 4.2 + i * 1.7);
        const r = spot.r * flicker;
        const isHatchery = i === LANTERN_GLOW_SPOTS.length - 1;
        const g = ctx.createRadialGradient(spot.x, spot.y - 16, 4, spot.x, spot.y, r);
        if (isHatchery) {
          g.addColorStop(0, `rgba(128, 232, 255, ${strength * 0.92})`);
          g.addColorStop(1, 'rgba(72, 180, 235, 0)');
        } else {
          g.addColorStop(0, `rgba(255, 218, 118, ${strength})`);
          g.addColorStop(1, 'rgba(255, 162, 64, 0)');
        }
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(spot.x, spot.y - 4, r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // ---------- FLOATING PROXIMITY INDICATOR ON WORLD ----------
    function getPromptY(target) {
      if (target.promptOffsetY) return target.y - target.promptOffsetY;
      if (target.id === 'house_door') return target.y - 148;
      if (target.id === 'egg_incubator') return target.y - 178;
      return target.y - 68;
    }

    function drawProximityPrompt(target, time, isTouchMode) {
      if (!target) return;
      const bounce = Math.sin(time * 4.5) * 4;
      const px = target.x;
      const py = getPromptY(target);

      // Ground pulsing ring beneath nearby object
      const ringPulse = 0.5 + 0.5 * Math.sin(time * 4.2);
      ctx.save();
      ctx.strokeStyle = `rgba(255, 236, 130, ${0.42 + ringPulse * 0.4})`;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(target.x, target.y, 26 + ringPulse * 6, 12 + ringPulse * 3, 0, 0, Math.PI * 2);
      ctx.stroke();

      // Floating pill prompt (highlights ready-to-hatch incubator eggs)
      const eggStates = typeof getEggStates === 'function' ? getEggStates() : null;
      const eggReady =
        target.id === 'egg_incubator' &&
        eggStates &&
        (eggStates.verdant === 'ready' || eggStates.ember === 'ready' || eggStates.storm === 'ready');
      const worldMeta = typeof getWorldMeta === 'function' ? getWorldMeta() : null;
      const isForageCooling =
        target.type === 'forage_node' &&
        worldMeta &&
        worldMeta.forageReady &&
        worldMeta.forageReady[target.id] === false;
      const promptText = eggReady ? 'Hatch Egg!' : isForageCooling ? 'Regrowing...' : target.promptLabel;
      const label = isTouchMode || isForageCooling ? promptText : `[${target.shortKey}] ${promptText}`;
      ctx.font = '700 13px system-ui, -apple-system, sans-serif';
      const tw = ctx.measureText(label).width;
      const pw = tw + 24;
      const ph = 30;

      ctx.translate(px, py + bounce);
      // Drop shadow
      ctx.fillStyle = 'rgba(20, 30, 18, 0.36)';
      drawRoundRectPath(ctx, -pw / 2, -ph / 2 + 3, pw, ph, 15);
      ctx.fill();
      // Pill fill
      ctx.fillStyle = eggReady
        ? 'rgba(66, 44, 10, 0.94)'
        : isForageCooling
          ? 'rgba(42, 52, 44, 0.82)'
          : 'rgba(28, 38, 30, 0.9)';
      drawRoundRectPath(ctx, -pw / 2, -ph / 2, pw, ph, 15);
      ctx.fill();
      ctx.strokeStyle = eggReady ? '#FFE97A' : isForageCooling ? 'rgba(210, 224, 200, 0.5)' : '#F5C445';
      ctx.lineWidth = eggReady ? 2.8 : 2.2;
      ctx.stroke();

      // Little downward pointer triangle
      ctx.fillStyle = eggReady ? '#FFE97A' : '#F5C445';
      ctx.beginPath();
      ctx.moveTo(-6, ph / 2);
      ctx.lineTo(6, ph / 2);
      ctx.lineTo(0, ph / 2 + 7);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#FFF9E6';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, 0, 0.5);
      ctx.restore();
    }

    // ---------- MAIN FRAME RENDER ----------
    function render(dt, time, player, isTouchMode) {
      // Smooth camera follow with subtle directional look-ahead
      const targetX = player.x + (player.moving ? player.facingX * config.CAMERA.LOOK_AHEAD : 0);
      const targetY = player.y + (player.moving ? player.facingY * config.CAMERA.LOOK_AHEAD : 0);
      const smooth = 1 - Math.exp(-config.CAMERA.LERP * dt);
      camera.x += (targetX - camera.x) * smooth;
      camera.y += (targetY - camera.y) * smooth;
      camera.zoom += (camera.targetZoom - camera.zoom) * Math.min(1, dt * 8);

      // Clamp camera cleanly so user never drifts into empty sea void
      const halfW = camera.viewW / (2 * camera.zoom);
      const halfH = camera.viewH / (2 * camera.zoom);
      if (config.WORLD_WIDTH > halfW * 2) {
        camera.x = Math.max(halfW, Math.min(config.WORLD_WIDTH - halfW, camera.x));
      } else {
        camera.x = config.WORLD_WIDTH / 2;
      }
      if (config.WORLD_HEIGHT > halfH * 2) {
        camera.y = Math.max(halfH, Math.min(config.WORLD_HEIGHT - halfH, camera.y));
      } else {
        camera.y = config.WORLD_HEIGHT / 2;
      }

      ctx.save();
      ctx.scale(camera.dpr, camera.dpr);

      // 1. Deep turquoise sea backdrop
      drawSeaBackground(time);

      // Camera transform
      ctx.save();
      ctx.translate(camera.viewW / 2, camera.viewH / 2);
      ctx.scale(camera.zoom, camera.zoom);
      ctx.translate(-camera.x, -camera.y);

      // 2. Animated shoreline waves & foam
      drawSeaRipplesAndFoam(time);

      // 3. Cached lush island terrain layer + optional Stage 8 plaza medallion sprite
      ctx.drawImage(terrainCanvas, 0, 0);
      drawPlazaMedallionOverlay();

      // 4. Animated pond, dock, and waterfall + Stage 9 landmark sprite inlays
      drawPondAndWaterfall(time);
      drawLandmarksArtOverlays(time);

      // 5. Swaying meadow flowers & grass tufts
      drawAnimatedFoliage(time);

      // 6. Y-sorted entities (pooled array avoids per-frame closure allocations)
      const nearestId = player.nearestInteractable ? player.nearestInteractable.id : null;
      frameState.time = time;
      frameState.nearestId = nearestId;
      frameState.player = player;
      frameState.eggStates = typeof getEggStates === 'function' ? getEggStates() : null;
      frameState.creatureMeta = typeof getCreatureMeta === 'function' ? getCreatureMeta() : null;
      frameState.worldMeta = typeof getWorldMeta === 'function' ? getWorldMeta() : null;
      playerDrawEntry.y = player.y + 4;
      for (let i = 0; i < creatureDrawEntries.length; i++) {
        creatureDrawEntries[i].entry.y = creatureDrawEntries[i].ref.y + 2;
      }

      drawList.sort((a, b) => a.y - b.y);
      for (let i = 0; i < drawList.length; i++) {
        drawList[i].draw(ctx, frameState);
      }

      // 7. Particles (dust, smoke, glowing pollen & crystal sparkles)
      updateAndDrawParticles(dt, time, player);

      // 7b. Stage 6 ambient wildlife (butterflies & fireflies) & Stage 8 cloud shadows / lantern pools
      const mood = resolveTimeMood(frameState.worldMeta ? frameState.worldMeta.timeMode : 'auto', time);
      drawDriftingCloudShadows(time, mood);
      drawLanternGlowPools(time, mood);
      drawAmbientLife(time, mood);

      // 8. Floating proximity badge above active interactable
      drawProximityPrompt(player.nearestInteractable, time, isTouchMode);

      ctx.restore();

      // 9. Stage 6 readable Time-of-Day atmosphere wash & subtle framing vignette
      const sunGrad = ctx.createLinearGradient(0, 0, camera.viewW * 0.75, camera.viewH * 0.7);
      if (mood === 'golden') {
        sunGrad.addColorStop(0, 'rgba(255, 190, 96, 0.24)');
        sunGrad.addColorStop(0.55, 'rgba(255, 148, 92, 0.12)');
        sunGrad.addColorStop(1, 'rgba(98, 52, 74, 0.16)');
      } else if (mood === 'twilight') {
        sunGrad.addColorStop(0, 'rgba(84, 108, 208, 0.22)');
        sunGrad.addColorStop(0.55, 'rgba(44, 58, 132, 0.24)');
        sunGrad.addColorStop(1, 'rgba(20, 28, 72, 0.30)');
      } else {
        sunGrad.addColorStop(0, 'rgba(255, 242, 186, 0.14)');
        sunGrad.addColorStop(0.45, 'rgba(255, 242, 186, 0.03)');
        sunGrad.addColorStop(1, 'rgba(0,0,0,0)');
      }
      ctx.fillStyle = sunGrad;
      ctx.fillRect(0, 0, camera.viewW, camera.viewH);

      const vig = ctx.createRadialGradient(
        camera.viewW / 2,
        camera.viewH / 2,
        Math.min(camera.viewW, camera.viewH) * 0.38,
        camera.viewW / 2,
        camera.viewH / 2,
        Math.max(camera.viewW, camera.viewH) * 0.76
      );
      vig.addColorStop(0, 'rgba(0,0,0,0)');
      vig.addColorStop(
        1,
        mood === 'twilight'
          ? 'rgba(10, 16, 44, 0.38)'
          : mood === 'golden'
            ? 'rgba(54, 24, 14, 0.28)'
            : 'rgba(12, 32, 36, 0.28)'
      );
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, camera.viewW, camera.viewH);

      ctx.restore();
    }

    // Build reusable Y-sorted draw entries once after terrain bake
    const frameState = { time: 0, nearestId: null, player: null, eggStates: null, creatureMeta: null, worldMeta: null };
    const drawList = [];
    world.BUILDINGS.forEach((b) => {
      drawList.push({
        y: b.y,
        draw:
          b.type === 'house'
            ? (c, st) => sprites.drawHouse(c, b, st.time, st.nearestId === b.interact.id, st.worldMeta ? st.worldMeta.houseLevel : 1)
            : (c, st) => sprites.drawIncubator(c, b, st.time, st.nearestId === b.interact.id, st.eggStates, st.worldMeta ? st.worldMeta.incubatorLevel : 1),
      });
    });
    world.TREES.forEach((t) => {
      drawList.push({ y: t.y, draw: (c, st) => sprites.drawTree(c, t, st.time) });
    });
    world.FENCES.forEach((f) => {
      drawList.push({
        y: Math.max(f.y1, f.y2) + 2,
        draw: (c) => sprites.drawFenceSegment(c, f),
      });
    });
    world.PROPS.forEach((p) => {
      drawList.push({ y: p.y, draw: (c, st) => sprites.drawProp(c, p, st.time, false) });
    });
    world.INTERACTABLES.forEach((item) => {
      if (item.type === 'arena_ring' && sprites.drawArena) {
        drawList.push({
          y: item.y - 46,
          draw: (c, st) => sprites.drawArena(c, item, st.time, st.nearestId === item.id),
        });
      } else {
        drawList.push({
          y: item.y,
          draw: (c, st) => sprites.drawProp(c, item, st.time, st.nearestId === item.id),
        });
      }
    });
    if (world.FORAGE_NODES && sprites.drawForageNode) {
      world.FORAGE_NODES.forEach((node) => {
        drawList.push({
          y: node.y,
          draw: (c, st) => {
            const ready = !(st.worldMeta && st.worldMeta.forageReady && st.worldMeta.forageReady[node.id] === false);
            sprites.drawForageNode(c, node, st.time, st.nearestId === node.id, ready);
          },
        });
      });
    }
    if (global.PHEconomy && Array.isArray(global.PHEconomy.DECOR_ITEMS) && sprites.drawDecor) {
      global.PHEconomy.DECOR_ITEMS.forEach((decor) => {
        drawList.push({
          y: decor.id === 'picnic_blanket' ? decor.y - 30 : decor.y,
          draw: (c, st) => {
            if (st.worldMeta && st.worldMeta.decor && st.worldMeta.decor[decor.id]) {
              sprites.drawDecor(c, decor, st.time);
            }
          },
        });
      });
    }
    const creatureDrawEntries = [];
    if (creatures) {
      creatures.getAll().forEach((c) => {
        const entry = {
          y: c.y + 2,
          draw: (ctx2, st) =>
            sprites.drawCreature(
              ctx2,
              c,
              st.time,
              st.nearestId === c.id,
              st.creatureMeta ? st.creatureMeta[c.id] : null
            ),
        };
        creatureDrawEntries.push({ ref: c, entry });
        drawList.push(entry);
      });
    }
    const playerDrawEntry = {
      y: config.PLAYER.START_Y + 4,
      draw: (c, st) => sprites.drawPlayer(c, st.player, st.time),
    };
    drawList.push(playerDrawEntry);

    return {
      resize,
      adjustZoom,
      setZoom,
      resetAutoZoom,
      getZoomState,
      recenter,
      getPromptY,
      render,
      camera,
    };
  }

  global.PHRenderer = { createRenderer };
})(window);
