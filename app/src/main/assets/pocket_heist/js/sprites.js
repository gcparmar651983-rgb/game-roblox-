/**
 * POCKET HEIST — Procedural Sprite & Prop Library
 * Cleanly separated from simulation logic with a sprite registry hook so future
 * PNG/sprite-sheet assets can replace procedural drawings by key.
 */
(function (global) {
  'use strict';

  const spriteRegistry = {};

  function registerSprite(key, img) {
    spriteRegistry[key] = img;
  }

  function hasSprite(key) {
    const entry = spriteRegistry[key];
    if (!entry) return false;
    if (typeof entry.naturalWidth === 'number') {
      return entry.complete !== false && entry.naturalWidth > 0;
    }
    return typeof entry.width === 'number' && entry.width > 0 && typeof entry.height === 'number' && entry.height > 0;
  }

  function getRegisteredKeys() {
    return Object.keys(spriteRegistry).filter(hasSprite);
  }

  function drawOrFallback(ctx, key, x, y, w, h, fallbackFn, opts) {
    if (hasSprite(key)) {
      const anchorY = opts && typeof opts.anchorY === 'number' ? opts.anchorY : 1;
      const flipX = !!(opts && opts.flipX);
      const alpha = opts && typeof opts.alpha === 'number' ? opts.alpha : 1;
      ctx.save();
      if (alpha < 1) ctx.globalAlpha *= alpha;
      ctx.translate(x, y);
      if (flipX) ctx.scale(-1, 1);
      ctx.drawImage(spriteRegistry[key], -w / 2, -h * anchorY, w, h);
      ctx.restore();
      return true;
    }
    if (typeof fallbackFn === 'function') fallbackFn();
    return false;
  }

  function roundedRect(ctx, x, y, w, h, r) {
    const rr = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rr, y);
    ctx.arcTo(x + w, y, x + w, y + h, rr);
    ctx.arcTo(x + w, y + h, x, y + h, rr);
    ctx.arcTo(x, y + h, x, y, rr);
    ctx.arcTo(x, y, x + w, y, rr);
    ctx.closePath();
  }

  // ---------- DECORATIVE FANTASY EGG ----------
  function drawEgg(ctx, x, y, kind, time, phase, scale, eggStatus) {
    const s = scale || 1;
    const status = eggStatus || 'idle';
    const isIncubating = status === 'incubating';
    const isReady = status === 'ready';
    const isHatched = status === 'hatched';

    if (isHatched) {
      // Resting cracked eggshell halves inside the nest once hatched
      ctx.save();
      ctx.translate(x, y + 6);
      ctx.scale(s * 0.92, s * 0.92);

      const sparkAlpha = 0.25 + 0.35 * (0.5 + 0.5 * Math.sin(time * 3.2 + phase));
      const crestRgb = {
        emerald: '128, 255, 164',
        sage: '170, 224, 178',
        amber: '255, 200, 112',
        aqua: '112, 232, 255',
        storm: '148, 212, 255',
        violet: '148, 212, 255',
        crimson: '255, 148, 128',
        gold: '255, 232, 118',
        celestial: '196, 236, 255',
      };
      const crestColor = `rgba(${crestRgb[kind] || crestRgb.storm}, ${sparkAlpha})`;
      const hg = ctx.createRadialGradient(0, -6, 1, 0, -6, 16);
      hg.addColorStop(0, crestColor);
      hg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = hg;
      ctx.beginPath();
      ctx.arc(0, -6, 16, 0, Math.PI * 2);
      ctx.fill();

      const shellColors = {
        emerald: '#9BE8AC',
        sage: '#C2DFC6',
        amber: '#FFD4A4',
        aqua: '#AEEEF6',
        storm: '#CFDDFC',
        violet: '#CFDDFC',
        crimson: '#F8BEAE',
        gold: '#FFF0A8',
        celestial: '#D4E4FF',
      };
      const shellFill = shellColors[kind] || '#CFDDFC';
      ctx.fillStyle = shellFill;
      ctx.strokeStyle = '#2B241D';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-13, -4);
      ctx.lineTo(-7, 1);
      ctx.lineTo(-1, -5);
      ctx.lineTo(5, 1);
      ctx.lineTo(13, -4);
      ctx.bezierCurveTo(13, 6, 7, 10, 0, 10);
      ctx.bezierCurveTo(-7, 10, -13, 6, -13, -4);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Inner warm shadow
      ctx.fillStyle = 'rgba(70, 50, 30, 0.28)';
      ctx.beginPath();
      ctx.ellipse(0, -2, 8.5, 3, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      return;
    }

    const wobble = isReady
      ? Math.sin(time * 9.5 + phase) * 0.14
      : isIncubating
      ? Math.sin(time * 5.2 + phase) * 0.085
      : Math.sin(time * 2.2 + phase) * 0.055;
    const bob = isReady
      ? -Math.abs(Math.sin(time * 5.5 + phase)) * 5.2
      : Math.sin(time * (isIncubating ? 4.4 : 3.1) + phase * 1.3) * (isIncubating ? 2.6 : 1.6);

    ctx.save();
    ctx.translate(x, y + bob);
    ctx.rotate(wobble);
    ctx.scale(s, s);

    // Subtle soft glow under egg (stronger when incubating, bright golden halo when ready)
    const pulse = 0.5 + 0.5 * Math.sin(time * (isReady ? 7.2 : 4.2) + phase);
    const glowRgb = {
      emerald: '104, 240, 148',
      sage: '158, 214, 168',
      amber: '255, 174, 92',
      aqua: '98, 224, 246',
      storm: '128, 198, 255',
      violet: '128, 198, 255',
      crimson: '255, 134, 116',
      gold: '255, 222, 98',
      celestial: '188, 224, 255',
    };
    const gRgb = glowRgb[kind] || glowRgb.storm;
    const glowColor = isReady
      ? `rgba(255, 224, 96, ${0.55 + pulse * 0.35})`
      : isIncubating
      ? `rgba(${gRgb}, ${0.48 + pulse * 0.28})`
      : `rgba(${gRgb}, 0.38)`;
    const glowR = isReady ? 30 + pulse * 5 : isIncubating ? 26 : 22;
    const gRad = ctx.createRadialGradient(0, -10, 2, 0, -10, glowR);
    gRad.addColorStop(0, glowColor);
    gRad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = gRad;
    ctx.beginPath();
    ctx.arc(0, -10, glowR, 0, Math.PI * 2);
    ctx.fill();

    // Egg silhouette
    ctx.beginPath();
    ctx.moveTo(0, -28);
    ctx.bezierCurveTo(13, -28, 17, -11, 15, 0);
    ctx.bezierCurveTo(14, 9, 7, 13, 0, 13);
    ctx.bezierCurveTo(-7, 13, -14, 9, -15, 0);
    ctx.bezierCurveTo(-17, -11, -13, -28, 0, -28);
    ctx.closePath();

    const grad = ctx.createRadialGradient(-5, -15, 2, 0, -8, 24);
    if (kind === 'emerald') {
      grad.addColorStop(0, '#D4FFAE');
      grad.addColorStop(0.5, '#4CC27E');
      grad.addColorStop(1, '#1E764E');
    } else if (kind === 'sage') {
      grad.addColorStop(0, '#E8F4E2');
      grad.addColorStop(0.5, '#89B08A');
      grad.addColorStop(1, '#4C6B50');
    } else if (kind === 'amber') {
      grad.addColorStop(0, '#FFF1A8');
      grad.addColorStop(0.5, '#F4824E');
      grad.addColorStop(1, '#AE3B2B');
    } else if (kind === 'aqua') {
      grad.addColorStop(0, '#DCFAFF');
      grad.addColorStop(0.5, '#3CB8CC');
      grad.addColorStop(1, '#1A687E');
    } else if (kind === 'crimson') {
      grad.addColorStop(0, '#FFD8B8');
      grad.addColorStop(0.5, '#CF5B56');
      grad.addColorStop(1, '#6C2634');
    } else if (kind === 'gold') {
      grad.addColorStop(0, '#FFFCE0');
      grad.addColorStop(0.5, '#F2BE3B');
      grad.addColorStop(1, '#9E5E0E');
    } else if (kind === 'celestial') {
      grad.addColorStop(0, '#FFFFFF');
      grad.addColorStop(0.45, '#7BA4FF');
      grad.addColorStop(1, '#2B2B72');
    } else {
      grad.addColorStop(0, '#E7F4FF');
      grad.addColorStop(0.5, '#7898F2');
      grad.addColorStop(1, '#434A9E');
    }
    ctx.fillStyle = grad;
    ctx.fill();

    ctx.save();
    ctx.clip();
    // Original decorative motifs
    if (kind === 'emerald') {
      ctx.strokeStyle = '#F5DF86';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(-12, -4);
      ctx.quadraticCurveTo(0, -13, 12, -2);
      ctx.moveTo(-10, 5);
      ctx.quadraticCurveTo(0, -2, 11, 7);
      ctx.stroke();
      ctx.fillStyle = '#B7FF9E';
      ctx.beginPath();
      ctx.ellipse(-4, -18, 4.5, 2.2, -0.5, 0, Math.PI * 2);
      ctx.ellipse(4, -17, 4, 2, 0.5, 0, Math.PI * 2);
      ctx.fill();
    } else if (kind === 'sage') {
      ctx.fillStyle = '#5D7D5C';
      ctx.beginPath();
      ctx.ellipse(-6, -2, 4.5, 3, -0.3, 0, Math.PI * 2);
      ctx.ellipse(6, 5, 4, 2.5, 0.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#B8E89A';
      ctx.beginPath();
      ctx.ellipse(3, -15, 5, 2.5, -0.5, 0, Math.PI * 2);
      ctx.fill();
    } else if (kind === 'amber') {
      ctx.fillStyle = '#FFE48C';
      ctx.beginPath();
      ctx.moveTo(-14, 12);
      ctx.quadraticCurveTo(-7, -6, -1, 4);
      ctx.quadraticCurveTo(5, -10, 14, 12);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#FFAD5A';
      ctx.beginPath();
      ctx.arc(0, -13, 4.2, 0, Math.PI * 2);
      ctx.fill();
    } else if (kind === 'aqua') {
      ctx.strokeStyle = '#C9FAFF';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(-14, -4);
      ctx.quadraticCurveTo(-7, -10, 0, -4);
      ctx.quadraticCurveTo(7, 2, 14, -4);
      ctx.moveTo(-14, 4);
      ctx.quadraticCurveTo(-7, -2, 0, 4);
      ctx.quadraticCurveTo(7, 10, 14, 4);
      ctx.stroke();
    } else if (kind === 'crimson') {
      ctx.strokeStyle = '#FFD396';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(-10, 8);
      ctx.quadraticCurveTo(0, -8, 10, 8);
      ctx.moveTo(-8, -8);
      ctx.quadraticCurveTo(0, -18, 8, -8);
      ctx.stroke();
    } else if (kind === 'gold') {
      ctx.strokeStyle = '#FFF9D4';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.ellipse(0, -4, 11, 16, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(0, -10, 3.6, 0, Math.PI * 2);
      ctx.fill();
    } else if (kind === 'celestial') {
      ctx.strokeStyle = '#FFE48C';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(0, -4, 13, 5, -0.35, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = '#FFF8CC';
      ctx.beginPath();
      ctx.arc(-5, -14, 2, 0, Math.PI * 2);
      ctx.arc(6, 3, 2.2, 0, Math.PI * 2);
      ctx.arc(2, -19, 1.6, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.strokeStyle = '#B8ECFF';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(-12, -8);
      ctx.lineTo(-4, -3);
      ctx.lineTo(1, -13);
      ctx.lineTo(7, -5);
      ctx.lineTo(14, -10);
      ctx.stroke();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(-5, 3, 2.1, 0, Math.PI * 2);
      ctx.arc(6, 5, 1.8, 0, Math.PI * 2);
      ctx.arc(1, -19, 1.7, 0, Math.PI * 2);
      ctx.fill();
    }
    // Gloss highlight
    ctx.fillStyle = 'rgba(255,255,255,0.45)';
    ctx.beginPath();
    ctx.ellipse(-5.5, -16, 3.2, 6.2, 0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Bright golden crack hint when ready to hatch
    if (isReady) {
      ctx.strokeStyle = '#FFF9C8';
      ctx.lineWidth = 2.4;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(-7, -9);
      ctx.lineTo(-2, -13);
      ctx.lineTo(3, -8);
      ctx.lineTo(8, -12);
      ctx.stroke();
    }

    // Crisp cartoon outline
    ctx.strokeStyle = isReady ? '#FFE87A' : '#2B241D';
    ctx.lineWidth = isReady ? 2.8 : 2.2;
    ctx.stroke();
    ctx.restore();
  }

  // ---------- PLAYER HOUSE / BASE ----------
  function drawHouse(ctx, b, time, highlighted, upgradeLevel) {
    const level = upgradeLevel || 1;
    drawOrFallback(ctx, 'house', b.x, b.y, 260, 230, () => {
      const x = b.x;
      const y = b.y;

      ctx.save();
      // Ground contact shadow
      ctx.fillStyle = 'rgba(28, 48, 22, 0.3)';
      ctx.beginPath();
      ctx.ellipse(x + 12, y - 8, 126, 42, 0, 0, Math.PI * 2);
      ctx.fill();

      if (highlighted) {
        ctx.strokeStyle = 'rgba(255, 238, 140, 0.85)';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.ellipse(x, y - 4, 118, 36, 0, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Cozy wooden front porch slab
      roundedRect(ctx, x - 44, y - 16, 88, 26, 6);
      ctx.fillStyle = '#9D6C3A';
      ctx.fill();
      ctx.strokeStyle = '#3C2819';
      ctx.lineWidth = 2.5;
      ctx.stroke();
      // Plank lines
      ctx.strokeStyle = '#6E4520';
      ctx.lineWidth = 1.5;
      for (let i = -28; i <= 28; i += 14) {
        ctx.beginPath();
        ctx.moveTo(x + i, y - 16);
        ctx.lineTo(x + i, y + 10);
        ctx.stroke();
      }
      // Woven welcome mat
      roundedRect(ctx, x - 20, y - 9, 40, 14, 4);
      ctx.fillStyle = '#CE8F53';
      ctx.fill();
      ctx.strokeStyle = '#734221';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Stone foundation plinth
      roundedRect(ctx, x - 96, y - 26, 192, 22, 5);
      ctx.fillStyle = '#8F8E7F';
      ctx.fill();
      ctx.strokeStyle = '#3B3A33';
      ctx.lineWidth = 2.5;
      ctx.stroke();

      // Main warm plaster & timber wall
      roundedRect(ctx, x - 92, y - 102, 184, 78, 4);
      const wallGrad = ctx.createLinearGradient(x, y - 102, x, y - 24);
      wallGrad.addColorStop(0, '#F6EAD2');
      wallGrad.addColorStop(1, '#E2CEAA');
      ctx.fillStyle = wallGrad;
      ctx.fill();
      ctx.strokeStyle = '#3C2A1B';
      ctx.lineWidth = 2.5;
      ctx.stroke();

      // Vertical timber framing beams
      ctx.fillStyle = '#7C4F28';
      [-92, -38, 30, 82].forEach((ox) => {
        ctx.fillRect(x + ox, y - 102, 10, 78);
        ctx.strokeRect(x + ox, y - 102, 10, 78);
      });

      // Arched wooden front door
      ctx.beginPath();
      ctx.moveTo(x - 22, y - 16);
      ctx.lineTo(x - 22, y - 58);
      ctx.arc(x, y - 58, 22, Math.PI, 0);
      ctx.lineTo(x + 22, y - 16);
      ctx.closePath();
      ctx.fillStyle = '#6D3E20';
      ctx.fill();
      ctx.strokeStyle = '#2E1B10';
      ctx.lineWidth = 2.6;
      ctx.stroke();
      // Door inner bevel & brass ring
      ctx.beginPath();
      ctx.moveTo(x - 15, y - 18);
      ctx.lineTo(x - 15, y - 57);
      ctx.arc(x, y - 57, 15, Math.PI, 0);
      ctx.lineTo(x + 15, y - 18);
      ctx.strokeStyle = '#4A2813';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x, y - 72);
      ctx.lineTo(x, y - 18);
      ctx.stroke();
      ctx.fillStyle = '#F6C94E';
      ctx.beginPath();
      ctx.arc(x + 10, y - 42, 3.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#4A2E08';
      ctx.lineWidth = 1.2;
      ctx.stroke();

      // Warm glowing side bay windows
      const flicker = 0.88 + Math.sin(time * 4.5) * 0.08;
      [-64, 62].forEach((wx) => {
        // Window frame
        roundedRect(ctx, x + wx - 17, y - 76, 34, 30, 5);
        ctx.fillStyle = '#5D3920';
        ctx.fill();
        ctx.strokeStyle = '#2B1B11';
        ctx.lineWidth = 2;
        ctx.stroke();
        // Warm golden glass glow
        roundedRect(ctx, x + wx - 13, y - 72, 26, 22, 3);
        const wGrad = ctx.createRadialGradient(x + wx, y - 61, 2, x + wx, y - 61, 18);
        wGrad.addColorStop(0, `rgba(255, 240, 156, ${flicker})`);
        wGrad.addColorStop(1, '#E89B3C');
        ctx.fillStyle = wGrad;
        ctx.fill();
        // Mullions
        ctx.strokeStyle = '#5D3920';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(x + wx, y - 72);
        ctx.lineTo(x + wx, y - 50);
        ctx.moveTo(x + wx - 13, y - 61);
        ctx.lineTo(x + wx + 13, y - 61);
        ctx.stroke();
        // Window flower box
        roundedRect(ctx, x + wx - 18, y - 48, 36, 9, 2);
        ctx.fillStyle = '#8C582D';
        ctx.fill();
        ctx.strokeStyle = '#3B2412';
        ctx.lineWidth = 1.4;
        ctx.stroke();
        // Tiny foliage & blooms in box
        ctx.fillStyle = '#549E3D';
        ctx.beginPath();
        ctx.arc(x + wx - 10, y - 48, 5, 0, Math.PI * 2);
        ctx.arc(x + wx, y - 50, 6, 0, Math.PI * 2);
        ctx.arc(x + wx + 10, y - 48, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = wx < 0 ? '#FF9EB5' : '#FFE46B';
        ctx.beginPath();
        ctx.arc(x + wx - 8, y - 50, 2.5, 0, Math.PI * 2);
        ctx.arc(x + wx + 5, y - 51, 2.6, 0, Math.PI * 2);
        ctx.fill();
      });

      // Stone chimney behind left roof slope
      roundedRect(ctx, x - 72, y - 186, 28, 48, 4);
      ctx.fillStyle = '#8A897A';
      ctx.fill();
      ctx.strokeStyle = '#3A3832';
      ctx.lineWidth = 2.5;
      ctx.stroke();
      roundedRect(ctx, x - 77, y - 192, 38, 11, 3);
      ctx.fillStyle = '#A8A695';
      ctx.fill();
      ctx.stroke();

      // Main roof overhang shadow
      ctx.fillStyle = 'rgba(42, 26, 14, 0.25)';
      ctx.fillRect(x - 102, y - 102, 204, 14);

      // Sloped terracotta-coral cartoon roof with soft moss accent
      ctx.beginPath();
      ctx.moveTo(x - 118, y - 92);
      ctx.quadraticCurveTo(x - 62, y - 160, x - 4, y - 178);
      ctx.lineTo(x + 4, y - 178);
      ctx.quadraticCurveTo(x + 62, y - 160, x + 118, y - 92);
      ctx.quadraticCurveTo(x, y - 78, x - 118, y - 92);
      ctx.closePath();

      const rGrad = ctx.createLinearGradient(x - 80, y - 180, x + 60, y - 80);
      rGrad.addColorStop(0, '#E37A54');
      rGrad.addColorStop(0.55, '#C45337');
      rGrad.addColorStop(1, '#923523');
      ctx.fillStyle = rGrad;
      ctx.fill();

      // Shingle rows clipped inside roof
      ctx.save();
      ctx.clip();
      ctx.strokeStyle = 'rgba(84, 24, 16, 0.34)';
      ctx.lineWidth = 2;
      for (let ry = y - 156; ry <= y - 94; ry += 16) {
        ctx.beginPath();
        for (let rx = x - 122; rx <= x + 122; rx += 26) {
          ctx.arc(rx + ((ry / 16) % 2) * 13, ry, 13, 0, Math.PI, false);
        }
        ctx.stroke();
      }
      // Subtle lush moss patches clinging to the roof
      ctx.fillStyle = 'rgba(104, 174, 70, 0.62)';
      ctx.beginPath();
      ctx.ellipse(x - 56, y - 124, 22, 9, -0.42, 0, Math.PI * 2);
      ctx.ellipse(x - 74, y - 110, 14, 7, -0.35, 0, Math.PI * 2);
      ctx.ellipse(x + 54, y - 134, 14, 6, 0.45, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Roof outline
      ctx.strokeStyle = '#3B1E14';
      ctx.lineWidth = 3;
      ctx.stroke();

      // Ornamental ridge timber & gold finial emblem
      ctx.fillStyle = '#F2C14B';
      ctx.beginPath();
      ctx.arc(x, y - 178, 8.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#4A2C0A';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Tiny eaves awning above door + hanging porch lantern
      ctx.beginPath();
      ctx.moveTo(x - 38, y - 78);
      ctx.lineTo(x, y - 96);
      ctx.lineTo(x + 38, y - 78);
      ctx.closePath();
      ctx.fillStyle = '#AE462D';
      ctx.fill();
      ctx.strokeStyle = '#381B12';
      ctx.lineWidth = 2.2;
      ctx.stroke();

      // Porch lantern with warm glow halo
      const lx = x + 31;
      const ly = y - 62;
      const lGlow = ctx.createRadialGradient(lx, ly, 2, lx, ly, 34);
      lGlow.addColorStop(0, 'rgba(255, 224, 128, 0.55)');
      lGlow.addColorStop(1, 'rgba(255, 200, 80, 0)');
      ctx.fillStyle = lGlow;
      ctx.beginPath();
      ctx.arc(lx, ly, 34, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FFE88A';
      ctx.fillRect(lx - 4, ly - 5, 8, 10);
      ctx.strokeStyle = '#3D2715';
      ctx.lineWidth = 1.6;
      ctx.strokeRect(lx - 4, ly - 5, 8, 10);

      // Level 2+: Garden Extension — side flower beds & festive eaves bunting
      if (level >= 2) {
        [-106, 106].forEach((fx) => {
          roundedRect(ctx, x + fx - 14, y - 34, 28, 12, 4);
          ctx.fillStyle = '#7E5028';
          ctx.fill();
          ctx.strokeStyle = '#382211';
          ctx.lineWidth = 1.6;
          ctx.stroke();
          ctx.fillStyle = '#4F9E3C';
          ctx.beginPath();
          ctx.arc(x + fx - 6, y - 34, 6, 0, Math.PI * 2);
          ctx.arc(x + fx + 4, y - 35, 6.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = fx < 0 ? '#FF9EB8' : '#FFE46B';
          ctx.beginPath();
          ctx.arc(x + fx - 6, y - 36, 2.8, 0, Math.PI * 2);
          ctx.arc(x + fx + 5, y - 36, 2.8, 0, Math.PI * 2);
          ctx.fill();
        });
        ctx.strokeStyle = '#5B3418';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(x - 104, y - 92);
        ctx.quadraticCurveTo(x, y - 76, x + 104, y - 92);
        ctx.stroke();
        const flags = ['#FFE066', '#F479A8', '#7ADCF5', '#A8EE78', '#FFB35C'];
        for (let i = 0; i < 7; i++) {
          const t = (i + 1) / 8;
          const bx = x - 104 + t * 208;
          const by = (1 - t) * (1 - t) * (y - 92) + 2 * (1 - t) * t * (y - 76) + t * t * (y - 92);
          ctx.fillStyle = flags[i % flags.length];
          ctx.beginPath();
          ctx.moveTo(bx - 5, by);
          ctx.lineTo(bx + 5, by);
          ctx.lineTo(bx, by + 10);
          ctx.closePath();
          ctx.fill();
        }
      }

      // Level 3: Sunhearth Lodge — left porch lantern, warm aura & golden roof crest
      if (level >= 3) {
        const l2x = x - 31;
        const l2y = y - 62;
        const l2Glow = ctx.createRadialGradient(l2x, l2y, 2, l2x, l2y, 34);
        l2Glow.addColorStop(0, 'rgba(255, 224, 128, 0.58)');
        l2Glow.addColorStop(1, 'rgba(255, 200, 80, 0)');
        ctx.fillStyle = l2Glow;
        ctx.beginPath();
        ctx.arc(l2x, l2y, 34, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#FFE88A';
        ctx.fillRect(l2x - 4, l2y - 5, 8, 10);
        ctx.strokeStyle = '#3D2715';
        ctx.lineWidth = 1.6;
        ctx.strokeRect(l2x - 4, l2y - 5, 8, 10);

        const cPulse = 0.5 + 0.5 * Math.sin(time * 3.4);
        const crestGlow = ctx.createRadialGradient(x, y - 178, 2, x, y - 178, 28 + cPulse * 6);
        crestGlow.addColorStop(0, 'rgba(255, 236, 130, 0.65)');
        crestGlow.addColorStop(1, 'rgba(255, 200, 60, 0)');
        ctx.fillStyle = crestGlow;
        ctx.beginPath();
        ctx.arc(x, y - 178, 34, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#FFF09E';
        ctx.strokeStyle = '#6B4208';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(x, y - 196);
        ctx.lineTo(x + 6, y - 181);
        ctx.lineTo(x + 14, y - 178);
        ctx.lineTo(x + 6, y - 174);
        ctx.lineTo(x, y - 166);
        ctx.lineTo(x - 6, y - 174);
        ctx.lineTo(x - 14, y - 178);
        ctx.lineTo(x - 6, y - 181);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }

      ctx.restore();
    });
  }

  // ---------- EGG INCUBATOR STATION ----------
  function drawIncubator(ctx, b, time, highlighted, eggStates, upgradeLevel) {
    const level = upgradeLevel || 1;
    drawOrFallback(ctx, 'incubator', b.x, b.y, 270, 220, () => {
      const x = b.x;
      const y = b.y;
      const pulse = 0.5 + 0.5 * Math.sin(time * 2.6);
      const states = eggStates || {};
      const anyReady = Object.keys(states).some((k) => states[k] === 'ready');

      ctx.save();
      // Contact shadow
      ctx.fillStyle = 'rgba(28, 48, 22, 0.3)';
      ctx.beginPath();
      ctx.ellipse(x + 10, y - 6, 126, 48, 0, 0, Math.PI * 2);
      ctx.fill();

      if (highlighted) {
        ctx.strokeStyle = 'rgba(130, 232, 255, 0.9)';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.ellipse(x, y - 8, 122, 46, 0, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Carved stone circular platform
      ctx.fillStyle = '#808882';
      ctx.beginPath();
      ctx.ellipse(x, y - 14, 114, 48, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#313834';
      ctx.lineWidth = 2.6;
      ctx.stroke();

      // Platform top sunlit bevel
      ctx.fillStyle = '#B7B9A6';
      ctx.beginPath();
      ctx.ellipse(x, y - 24, 110, 44, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#4B4E44';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Recessed glowing rune ring on deck (shifts warm gold when an egg is ready!)
      ctx.strokeStyle = anyReady
        ? `rgba(255, 218, 86, ${0.65 + pulse * 0.35})`
        : `rgba(68, 214, 255, ${0.48 + pulse * 0.42})`;
      ctx.lineWidth = anyReady ? 5 : 4;
      ctx.beginPath();
      ctx.ellipse(x, y - 26, 86, 33, 0, 0, Math.PI * 2);
      ctx.stroke();

      // Woven cozy timber & straw nest bed (tactile craft echoing reference image)
      ctx.fillStyle = '#9D6733';
      ctx.beginPath();
      ctx.ellipse(x, y - 30, 74, 28, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#472B12';
      ctx.lineWidth = 2.4;
      ctx.stroke();
      // Golden soft straw center
      const strawGrad = ctx.createRadialGradient(x, y - 36, 8, x, y - 32, 66);
      strawGrad.addColorStop(0, '#FFE48E');
      strawGrad.addColorStop(0.7, '#D8A64A');
      strawGrad.addColorStop(1, '#A47128');
      ctx.fillStyle = strawGrad;
      ctx.beginPath();
      ctx.ellipse(x, y - 33, 64, 23, 0, 0, Math.PI * 2);
      ctx.fill();
      // Small woven rope lashings along rim
      ctx.strokeStyle = '#EAD7A5';
      ctx.lineWidth = 3;
      for (let i = -3; i <= 3; i++) {
        const rx = x + i * 20;
        ctx.beginPath();
        ctx.moveTo(rx - 4, y - 16);
        ctx.lineTo(rx + 4, y - 8);
        ctx.stroke();
      }

      // Back gazebo timber pillars
      ctx.fillStyle = '#7D5029';
      ctx.strokeStyle = '#331F0E';
      ctx.lineWidth = 2.2;
      [-76, 62].forEach((ox) => {
        roundedRect(ctx, x + ox, y - 122, 14, 86, 4);
        ctx.fill();
        ctx.stroke();
      });

      // Show up to 3 highest-priority eggs inside the straw nest so all 8 eggs remain readable with zero clipping
      const nestPool =
        b && b.interact && Array.isArray(b.interact.eggs) && b.interact.eggs.length > 0
          ? b.interact.eggs
          : [
              { id: 'verdant', tint: 'emerald' },
              { id: 'ember', tint: 'amber' },
              { id: 'storm', tint: 'violet' },
            ];
      const rank = { ready: 0, incubating: 1, idle: 2, hatched: 3 };
      const featured = nestPool
        .slice()
        .sort((a, bEgg) => (rank[states[a.id] || 'idle'] ?? 2) - (rank[states[bEgg.id] || 'idle'] ?? 2))
        .slice(0, 3);
      const slotCfg = [
        { ox: -34, oy: -34, phase: 0.2, scale: 1.0 },
        { ox: 0, oy: -40, phase: 2.1, scale: 1.12 },
        { ox: 34, oy: -34, phase: 4.0, scale: 1.0 },
      ];
      // Order featured so highest-priority egg sits prominently in the center slot
      const ordered = featured.length === 3 ? [featured[1], featured[0], featured[2]] : featured;
      for (let ei = 0; ei < ordered.length && ei < 3; ei++) {
        const egg = ordered[ei];
        const cfg = slotCfg[ei];
        drawEgg(ctx, x + cfg.ox, y + cfg.oy, egg.tint, time, cfg.phase, cfg.scale, states[egg.id]);
      }

      // Front low curved wooden edge posts + glowing energy filaments
      ctx.strokeStyle = `rgba(110, 232, 255, ${0.28 + pulse * 0.3})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x - 34, y - 58);
      ctx.quadraticCurveTo(x, y - 120, x, y - 134);
      ctx.moveTo(x + 34, y - 58);
      ctx.quadraticCurveTo(x, y - 120, x, y - 134);
      ctx.stroke();

      // Side glowing miniature lamp posts on front corners
      [-92, 92].forEach((ox) => {
        roundedRect(ctx, x + ox - 5, y - 48, 10, 34, 3);
        ctx.fillStyle = '#6E4623';
        ctx.fill();
        ctx.strokeStyle = '#2F1D0E';
        ctx.lineWidth = 1.8;
        ctx.stroke();
        const g = ctx.createRadialGradient(x + ox, y - 52, 2, x + ox, y - 52, 20);
        g.addColorStop(0, `rgba(130, 240, 255, ${0.7 + pulse * 0.3})`);
        g.addColorStop(1, 'rgba(50, 180, 255, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(x + ox, y - 52, 20, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#A8F2FF';
        ctx.beginPath();
        ctx.arc(x + ox, y - 52, 5.5, 0, Math.PI * 2);
        ctx.fill();
      });

      // Gazebo curved teal-slate canopy roof
      ctx.beginPath();
      ctx.moveTo(x - 102, y - 108);
      ctx.quadraticCurveTo(x - 42, y - 168, x, y - 178);
      ctx.quadraticCurveTo(x + 42, y - 168, x + 102, y - 108);
      ctx.quadraticCurveTo(x, y - 92, x - 102, y - 108);
      ctx.closePath();

      const canopyGrad = ctx.createLinearGradient(x - 60, y - 176, x + 60, y - 102);
      canopyGrad.addColorStop(0, '#46A49B');
      canopyGrad.addColorStop(0.5, '#2E787F');
      canopyGrad.addColorStop(1, '#1E505C');
      ctx.fillStyle = canopyGrad;
      ctx.fill();

      // Golden trim scallop edge
      ctx.strokeStyle = '#331E12';
      ctx.lineWidth = 3;
      ctx.stroke();

      // Decorative roof ribs
      ctx.strokeStyle = 'rgba(245, 206, 108, 0.72)';
      ctx.lineWidth = 2.6;
      [-54, -18, 18, 54].forEach((ox) => {
        ctx.beginPath();
        ctx.moveTo(x, y - 174);
        ctx.quadraticCurveTo(x + ox * 0.7, y - 140, x + ox * 1.4, y - 106);
        ctx.stroke();
      });

      // Floating azure crystal spire crowning the hatchery
      const spireY = y - 196 + Math.sin(time * 2.8) * 3.5;
      const sg = ctx.createRadialGradient(x, spireY, 2, x, spireY, 34);
      sg.addColorStop(0, 'rgba(130, 238, 255, 0.72)');
      sg.addColorStop(1, 'rgba(60, 175, 255, 0)');
      ctx.fillStyle = sg;
      ctx.beginPath();
      ctx.arc(x, spireY, 34, 0, Math.PI * 2);
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(x, spireY - 18);
      ctx.lineTo(x + 11, spireY);
      ctx.lineTo(x, spireY + 15);
      ctx.lineTo(x - 11, spireY);
      ctx.closePath();
      ctx.fillStyle = level >= 3 ? '#FFE478' : '#6BE3FF';
      ctx.fill();
      ctx.strokeStyle = level >= 3 ? '#7A4C06' : '#184A84';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Level 2+: Crystal Warmers — twin hovering crystal sconces on pillars
      if (level >= 2) {
        const hover = Math.sin(time * 3.8) * 3;
        [-70, 70].forEach((ox) => {
          const cx = x + ox;
          const cy = y - 82 + hover * (ox < 0 ? 1 : -1);
          const cg = ctx.createRadialGradient(cx, cy, 1, cx, cy, 20);
          cg.addColorStop(0, level >= 3 ? 'rgba(255, 228, 120, 0.7)' : 'rgba(130, 236, 255, 0.7)');
          cg.addColorStop(1, 'rgba(80, 200, 255, 0)');
          ctx.fillStyle = cg;
          ctx.beginPath();
          ctx.arc(cx, cy, 20, 0, Math.PI * 2);
          ctx.fill();
          ctx.beginPath();
          ctx.moveTo(cx, cy - 10);
          ctx.lineTo(cx + 6, cy);
          ctx.lineTo(cx, cy + 9);
          ctx.lineTo(cx - 6, cy);
          ctx.closePath();
          ctx.fillStyle = level >= 3 ? '#FFF09E' : '#9BF2FF';
          ctx.fill();
          ctx.strokeStyle = level >= 3 ? '#7A4C06' : '#16528A';
          ctx.lineWidth = 1.6;
          ctx.stroke();
        });
      }

      // Level 3: Sunhearth Canopy — radiant golden halo behind spire
      if (level >= 3) {
        ctx.strokeStyle = `rgba(255, 226, 110, ${0.45 + pulse * 0.4})`;
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.ellipse(x, spireY, 24 + pulse * 4, 8 + pulse * 2, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.fillStyle = 'rgba(255,255,255,0.65)';
      ctx.beginPath();
      ctx.moveTo(x, spireY - 15);
      ctx.lineTo(x - 6, spireY - 1);
      ctx.lineTo(x, spireY + 2);
      ctx.closePath();
      ctx.fill();

      ctx.restore();
    });
  }

  // ---------- LUSH CARTOON CANOPY TREE ----------
  const TREE_PALETTES = [
    { dark: '#2F6E32', mid: '#4E9B3E', light: '#81C854', hi: '#AEE16E' },
    { dark: '#356E38', mid: '#5B9D42', light: '#8FC859', hi: '#BDE478' },
    { dark: '#275E38', mid: '#3E8647', light: '#6BB85C', hi: '#9AD474' },
  ];

  function drawTree(ctx, t, time) {
    const pal = TREE_PALETTES[t.variant % TREE_PALETTES.length];
    const s = t.scale;
    const sway = Math.sin(time * 1.45 + t.x * 0.017 + t.y * 0.013) * 3.2 * s;

    ctx.save();
    ctx.translate(t.x, t.y);
    ctx.scale(s, s);

    // Soft cast shadow on ground
    ctx.fillStyle = 'rgba(28, 48, 22, 0.28)';
    ctx.beginPath();
    ctx.ellipse(14, -2, 46, 20, 0.12, 0, Math.PI * 2);
    ctx.fill();

    // Sculpted trunk
    ctx.fillStyle = '#734B2A';
    ctx.strokeStyle = '#331F10';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(-13, 2);
    ctx.quadraticCurveTo(-9, -24, -10, -48);
    ctx.lineTo(10, -48);
    ctx.quadraticCurveTo(9, -24, 15, 2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Bark highlight
    ctx.strokeStyle = '#9C6A3E';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-4, -4);
    ctx.quadraticCurveTo(-3, -24, -3, -44);
    ctx.stroke();

    // Canopy clusters with gentle breeze sway
    ctx.translate(sway, 0);

    // Deep lower shade puffs
    ctx.fillStyle = pal.dark;
    ctx.beginPath();
    ctx.arc(-28, -56, 26, 0, Math.PI * 2);
    ctx.arc(28, -54, 24, 0, Math.PI * 2);
    ctx.arc(0, -48, 30, 0, Math.PI * 2);
    ctx.fill();

    // Mid emerald crown puffs
    ctx.fillStyle = pal.mid;
    ctx.beginPath();
    ctx.arc(-24, -68, 27, 0, Math.PI * 2);
    ctx.arc(24, -66, 26, 0, Math.PI * 2);
    ctx.arc(-4, -84, 30, 0, Math.PI * 2);
    ctx.arc(10, -76, 26, 0, Math.PI * 2);
    ctx.fill();

    // Sunlit top-left leaf puffs
    ctx.fillStyle = pal.light;
    ctx.beginPath();
    ctx.arc(-18, -80, 19, 0, Math.PI * 2);
    ctx.arc(4, -92, 22, 0, Math.PI * 2);
    ctx.arc(20, -76, 15, 0, Math.PI * 2);
    ctx.fill();

    // Warm golden crown highlight flecks
    ctx.fillStyle = pal.hi;
    ctx.beginPath();
    ctx.arc(-8, -98, 9, 0, Math.PI * 2);
    ctx.arc(10, -96, 6.5, 0, Math.PI * 2);
    ctx.arc(-22, -83, 6.5, 0, Math.PI * 2);
    ctx.fill();

    // Soft dark cartoon canopy silhouette hint
    ctx.strokeStyle = 'rgba(26, 56, 24, 0.45)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(-28, -56, 26, Math.PI * 0.6, Math.PI * 1.35);
    ctx.stroke();

    ctx.restore();
  }

  // ---------- STANDALONE PROPS ----------
  function drawProp(ctx, p, time, highlighted) {
    ctx.save();
    ctx.translate(p.x, p.y);

    if (p.type === 'bush') {
      const s = p.scale || 1;
      const sway = Math.sin(time * 2.0 + p.x * 0.04) * 1.4;
      ctx.scale(s, s);
      ctx.fillStyle = 'rgba(28, 48, 22, 0.25)';
      ctx.beginPath();
      ctx.ellipse(4, 2, 24, 10, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.translate(sway, 0);
      ctx.fillStyle = '#336E31';
      ctx.beginPath();
      ctx.arc(-11, -8, 13, 0, Math.PI * 2);
      ctx.arc(11, -8, 12, 0, Math.PI * 2);
      ctx.arc(0, -14, 15, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#5CA943';
      ctx.beginPath();
      ctx.arc(-9, -12, 10, 0, Math.PI * 2);
      ctx.arc(8, -12, 9.5, 0, Math.PI * 2);
      ctx.arc(-1, -18, 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#8AD15C';
      ctx.beginPath();
      ctx.arc(-5, -21, 5.5, 0, Math.PI * 2);
      ctx.arc(5, -18, 4.5, 0, Math.PI * 2);
      ctx.fill();
      if (p.berry) {
        ctx.fillStyle = '#EA5468';
        [[-11, -11], [-3, -15], [7, -11], [2, -6], [11, -14]].forEach(([bx, by]) => {
          ctx.beginPath();
          ctx.arc(bx, by, 2.8, 0, Math.PI * 2);
          ctx.fill();
        });
      }
    } else if (p.type === 'rock_large' || p.type === 'rock_small') {
      const big = p.type === 'rock_large';
      const rw = big ? 28 : 16;
      const rh = big ? 20 : 12;
      ctx.fillStyle = 'rgba(28, 48, 22, 0.25)';
      ctx.beginPath();
      ctx.ellipse(3, 3, rw, rh * 0.65, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(-rw, 0);
      ctx.quadraticCurveTo(-rw * 0.9, -rh * 1.1, -rw * 0.2, -rh * 1.18);
      ctx.quadraticCurveTo(rw * 0.7, -rh * 1.15, rw, -rh * 0.15);
      ctx.quadraticCurveTo(rw * 0.8, rh * 0.35, -rw * 0.85, rh * 0.28);
      ctx.closePath();
      ctx.fillStyle = '#878E86';
      ctx.fill();
      ctx.strokeStyle = '#3C423D';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Sunlit stone facet
      ctx.fillStyle = '#B2B8AB';
      ctx.beginPath();
      ctx.ellipse(-rw * 0.24, -rh * 0.65, rw * 0.45, rh * 0.32, -0.3, 0, Math.PI * 2);
      ctx.fill();
      // Moss cap
      ctx.fillStyle = '#62A843';
      ctx.beginPath();
      ctx.ellipse(rw * 0.25, -rh * 0.82, rw * 0.32, rh * 0.2, 0.3, 0, Math.PI * 2);
      ctx.fill();
    } else if (p.type === 'crystal_small' || p.type === 'crystal_large') {
      const big = p.type === 'crystal_large';
      const s = big ? 1.55 : 0.85;
      const pulse = 0.55 + 0.45 * Math.sin(time * 2.9 + p.x * 0.05);
      ctx.scale(s, s);

      if (highlighted) {
        ctx.strokeStyle = 'rgba(140, 240, 255, 0.92)';
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.ellipse(0, 2, 26, 12, 0, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Ground azure glow halo
      const g = ctx.createRadialGradient(0, -10, 4, 0, -10, 40);
      g.addColorStop(0, `rgba(92, 218, 255, ${0.48 * pulse})`);
      g.addColorStop(1, 'rgba(30, 140, 255, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(0, -10, 40, 0, Math.PI * 2);
      ctx.fill();

      // Shard helper
      const shard = (ox, oy, h, w, ang, fill, hi) => {
        ctx.save();
        ctx.translate(ox, oy);
        ctx.rotate(ang);
        ctx.beginPath();
        ctx.moveTo(0, -h);
        ctx.lineTo(w, -h * 0.32);
        ctx.lineTo(w * 0.72, 2);
        ctx.lineTo(-w * 0.72, 2);
        ctx.lineTo(-w, -h * 0.32);
        ctx.closePath();
        ctx.fillStyle = fill;
        ctx.fill();
        ctx.strokeStyle = '#144075';
        ctx.lineWidth = 1.6;
        ctx.stroke();
        ctx.fillStyle = hi;
        ctx.beginPath();
        ctx.moveTo(0, -h + 2);
        ctx.lineTo(-w * 0.7, -h * 0.32);
        ctx.lineTo(0, -2);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      };

      shard(-11, 2, 26, 8, -0.35, '#2694EB', '#92E9FF');
      shard(12, 3, 23, 7, 0.38, '#1D7ED6', '#83E3FF');
      shard(0, 4, 38, 10, 0.04, '#36B2FF', '#C4F7FF');
    } else if (p.type === 'lantern_post') {
      const flicker = 0.75 + Math.sin(time * 5.2 + p.x) * 0.16;
      if (highlighted) {
        ctx.strokeStyle = 'rgba(255, 232, 132, 0.9)';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.ellipse(0, 0, 20, 9, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.fillStyle = 'rgba(28, 48, 22, 0.26)';
      ctx.beginPath();
      ctx.ellipse(4, 2, 10, 5, 0, 0, Math.PI * 2);
      ctx.fill();
      roundedRect(ctx, -4, -38, 8, 40, 2);
      ctx.fillStyle = '#734A26';
      ctx.fill();
      ctx.strokeStyle = '#311E0F';
      ctx.lineWidth = 1.8;
      ctx.stroke();
      ctx.fillStyle = '#734A26';
      ctx.fillRect(-4, -38, 15, 5);
      // Warm glow pool
      const glow = ctx.createRadialGradient(10, -28, 2, 10, -28, 36);
      glow.addColorStop(0, `rgba(255, 226, 128, ${0.52 * flicker})`);
      glow.addColorStop(1, 'rgba(255, 190, 60, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(10, -28, 36, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FFF09E';
      roundedRect(ctx, 5, -32, 10, 11, 2);
      ctx.fill();
      ctx.strokeStyle = '#3B2512';
      ctx.lineWidth = 1.6;
      ctx.stroke();
    } else if (p.type === 'signpost') {
      if (highlighted) {
        ctx.strokeStyle = 'rgba(255, 238, 140, 0.9)';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.ellipse(0, 2, 24, 10, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.fillStyle = 'rgba(28, 48, 22, 0.28)';
      ctx.beginPath();
      ctx.ellipse(5, 3, 18, 7, 0, 0, Math.PI * 2);
      ctx.fill();
      roundedRect(ctx, -5, -48, 10, 50, 3);
      ctx.fillStyle = '#7F522B';
      ctx.fill();
      ctx.strokeStyle = '#341F10';
      ctx.lineWidth = 2;
      ctx.stroke();
      // Right arrow board
      ctx.beginPath();
      ctx.moveTo(-18, -42);
      ctx.lineTo(18, -42);
      ctx.lineTo(28, -34);
      ctx.lineTo(18, -26);
      ctx.lineTo(-18, -26);
      ctx.closePath();
      ctx.fillStyle = '#C99352';
      ctx.fill();
      ctx.stroke();
      // Left arrow board
      ctx.beginPath();
      ctx.moveTo(16, -24);
      ctx.lineTo(-18, -24);
      ctx.lineTo(-28, -16);
      ctx.lineTo(-18, -8);
      ctx.lineTo(16, -8);
      ctx.closePath();
      ctx.fillStyle = '#B47D3E';
      ctx.fill();
      ctx.stroke();
    } else if (p.type === 'basket') {
      // Cozy woven harvest basket inspired by the reference image
      if (highlighted) {
        ctx.strokeStyle = 'rgba(255, 238, 140, 0.9)';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.ellipse(0, 2, 32, 16, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.fillStyle = 'rgba(28, 48, 22, 0.28)';
      ctx.beginPath();
      ctx.ellipse(4, 4, 28, 14, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#B87E3D';
      ctx.beginPath();
      ctx.ellipse(0, -6, 26, 17, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#472C12';
      ctx.lineWidth = 2.2;
      ctx.stroke();
      // Woven rim
      ctx.fillStyle = '#DFAB64';
      ctx.beginPath();
      ctx.ellipse(0, -14, 25, 13, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Lush greens & red/golden berries inside
      ctx.fillStyle = '#5CA844';
      ctx.beginPath();
      ctx.ellipse(-6, -15, 10, 6, -0.2, 0, Math.PI * 2);
      ctx.ellipse(8, -14, 9, 5.5, 0.2, 0, Math.PI * 2);
      ctx.fill();
      [
        [-8, -17, '#EB4D55'],
        [-1, -19, '#FFCF4D'],
        [6, -17, '#E0486B'],
        [2, -13, '#F27D3B'],
        [-10, -12, '#A2D958'],
      ].forEach(([bx, by, c]) => {
        ctx.fillStyle = c;
        ctx.beginPath();
        ctx.arc(bx, by, 4.6, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#402418';
        ctx.lineWidth = 1;
        ctx.stroke();
      });
    } else if (p.type === 'barrel') {
      ctx.fillStyle = 'rgba(28, 48, 22, 0.25)';
      ctx.beginPath();
      ctx.ellipse(3, 3, 15, 7, 0, 0, Math.PI * 2);
      ctx.fill();
      roundedRect(ctx, -12, -24, 24, 26, 7);
      ctx.fillStyle = '#A86E39';
      ctx.fill();
      ctx.strokeStyle = '#3B2411';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.strokeStyle = '#434A4C';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(-12, -16);
      ctx.lineTo(12, -16);
      ctx.moveTo(-12, -6);
      ctx.lineTo(12, -6);
      ctx.stroke();
      ctx.fillStyle = '#C68B50';
      ctx.beginPath();
      ctx.ellipse(0, -22, 10, 4.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#3B2411';
      ctx.lineWidth = 1.6;
      ctx.stroke();
    } else if (p.type === 'crate') {
      ctx.fillStyle = 'rgba(28, 48, 22, 0.25)';
      ctx.beginPath();
      ctx.ellipse(4, 3, 16, 8, 0, 0, Math.PI * 2);
      ctx.fill();
      roundedRect(ctx, -14, -22, 28, 24, 3);
      ctx.fillStyle = '#B88044';
      ctx.fill();
      ctx.strokeStyle = '#422811';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-14, -22);
      ctx.lineTo(14, 2);
      ctx.moveTo(14, -22);
      ctx.lineTo(-14, 2);
      ctx.strokeStyle = '#754920';
      ctx.lineWidth = 1.8;
      ctx.stroke();
    } else if (p.type === 'flower_pot') {
      ctx.fillStyle = '#C96842';
      ctx.beginPath();
      ctx.moveTo(-8, -10);
      ctx.lineTo(8, -10);
      ctx.lineTo(6, 2);
      ctx.lineTo(-6, 2);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#4B2416';
      ctx.lineWidth = 1.6;
      ctx.stroke();
      ctx.fillStyle = '#5BA843';
      ctx.beginPath();
      ctx.arc(0, -14, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FFDF66';
      ctx.beginPath();
      ctx.arc(-3, -16, 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FF94B4';
      ctx.beginPath();
      ctx.arc(4, -15, 2.8, 0, Math.PI * 2);
      ctx.fill();
    } else if (p.type === 'reeds') {
      const sway = Math.sin(time * 2.4 + p.x * 0.05) * 4;
      ctx.strokeStyle = '#3F7D3B';
      ctx.lineWidth = 2.6;
      [-7, 0, 7].forEach((ox, idx) => {
        ctx.beginPath();
        ctx.moveTo(ox, 2);
        ctx.quadraticCurveTo(ox + sway * 0.5, -14, ox + sway + idx * 1.5, -24 - (idx % 2) * 8);
        ctx.stroke();
        if (idx === 1) {
          ctx.fillStyle = '#6D4325';
          ctx.beginPath();
          ctx.ellipse(ox + sway + 1.5, -26, 3.2, 7, 0.12, 0, Math.PI * 2);
          ctx.fill();
        }
      });
    }

    ctx.restore();
  }

  // ---------- FENCE SEGMENT ----------
  function drawFenceSegment(ctx, f) {
    const dx = f.x2 - f.x1;
    const dy = f.y2 - f.y1;
    const len = Math.hypot(dx, dy);
    const posts = Math.max(2, Math.round(len / 44) + 1);

    ctx.save();
    // Rails behind posts
    ctx.strokeStyle = '#3A2312';
    ctx.lineWidth = 8;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(f.x1, f.y1 - 18);
    ctx.lineTo(f.x2, f.y2 - 18);
    ctx.moveTo(f.x1, f.y1 - 9);
    ctx.lineTo(f.x2, f.y2 - 9);
    ctx.stroke();

    ctx.strokeStyle = '#BA8349';
    ctx.lineWidth = 4.6;
    ctx.beginPath();
    ctx.moveTo(f.x1, f.y1 - 18);
    ctx.lineTo(f.x2, f.y2 - 18);
    ctx.moveTo(f.x1, f.y1 - 9);
    ctx.lineTo(f.x2, f.y2 - 9);
    ctx.stroke();

    // Posts
    for (let i = 0; i < posts; i++) {
      const t = i / (posts - 1);
      const px = f.x1 + dx * t;
      const py = f.y1 + dy * t;
      ctx.fillStyle = 'rgba(28, 48, 22, 0.22)';
      ctx.beginPath();
      ctx.ellipse(px + 2, py + 2, 7, 3.5, 0, 0, Math.PI * 2);
      ctx.fill();
      roundedRect(ctx, px - 5, py - 26, 10, 28, 3);
      ctx.fillStyle = '#8C592C';
      ctx.fill();
      ctx.strokeStyle = '#331E0E';
      ctx.lineWidth = 1.8;
      ctx.stroke();
      ctx.fillStyle = '#D5A264';
      ctx.fillRect(px - 3.5, py - 25, 7, 4);
    }
    ctx.restore();
  }

  // ---------- PLAYER CHARACTER ("SCOUT") ----------
  function drawPlayer(ctx, p, time) {
    drawOrFallback(
      ctx,
      'player',
      p.x,
      p.y,
      64,
      72,
      () => {
      const bob = p.moving
        ? Math.abs(Math.sin(p.walkPhase)) * 5.2
        : Math.sin(time * 3.1) * 1.4;
      const stride = p.moving ? Math.sin(p.walkPhase) * 6.5 : 0;
      const facingBack = p.facingY < -0.35;
      const flipX = p.facingX < -0.15 ? -1 : 1;

      ctx.save();
      ctx.translate(p.x, p.y);

      // Ground contact shadow
      ctx.fillStyle = 'rgba(24, 42, 20, 0.34)';
      ctx.beginPath();
      ctx.ellipse(0, 4, 17 - bob * 0.4, 8, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.translate(0, -bob);

      // Boots with alternating walk cycle
      ctx.fillStyle = '#5B3720';
      ctx.strokeStyle = '#25170E';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(-6, -1 + stride * 0.5, 5.5, 4.2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(6, -1 - stride * 0.5, 5.5, 4.2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Adventurer trailing coral scarf
      const scarfTailX = -p.facingX * (13 + (p.moving ? 6 : 2));
      const scarfTailY = -20 + Math.sin(p.scarfWave) * (p.moving ? 4.5 : 2);
      ctx.strokeStyle = '#C9423B';
      ctx.lineWidth = 7.5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(0, -24);
      ctx.quadraticCurveTo(scarfTailX * 0.6, scarfTailY - 4, scarfTailX, scarfTailY);
      ctx.stroke();
      ctx.strokeStyle = '#EE725C';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(0, -24);
      ctx.quadraticCurveTo(scarfTailX * 0.6, scarfTailY - 4, scarfTailX, scarfTailY);
      ctx.stroke();

      // Body tunic (deep teal explorer outfit)
      roundedRect(ctx, -12, -28, 24, 24, 9);
      ctx.fillStyle = '#237A86';
      ctx.fill();
      ctx.strokeStyle = '#182C2E';
      ctx.lineWidth = 2.2;
      ctx.stroke();

      // Leather belt & golden clasp
      ctx.fillStyle = '#6E4222';
      ctx.fillRect(-11, -13, 22, 5);
      ctx.fillStyle = '#F5C445';
      ctx.fillRect(-4, -14, 8, 7);
      ctx.strokeStyle = '#3B240E';
      ctx.lineWidth = 1.2;
      ctx.strokeRect(-4, -14, 8, 7);

      // Cute adventurer satchel slung diagonally on side/back
      if (facingBack || Math.abs(p.facingX) > 0.35) {
        ctx.fillStyle = '#B87A3C';
        roundedRect(ctx, flipX * -14, -22, 11, 13, 3);
        ctx.fill();
        ctx.strokeStyle = '#3A2310';
        ctx.lineWidth = 1.6;
        ctx.stroke();
      }

      // Head
      ctx.fillStyle = '#FBD8BC';
      ctx.beginPath();
      ctx.arc(0, -37, 13.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#2B1F16';
      ctx.lineWidth = 2.2;
      ctx.stroke();

      // Hair crown & tuft (original charming chestnut silhouette)
      ctx.fillStyle = '#4B2F23';
      ctx.beginPath();
      if (facingBack) {
        ctx.arc(0, -38, 14.2, 0, Math.PI * 2);
      } else {
        ctx.arc(0, -40, 14.2, Math.PI * 0.92, Math.PI * 2.08);
        ctx.quadraticCurveTo(8, -42, 0, -44);
        ctx.quadraticCurveTo(-8, -41, -13.5, -37);
      }
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#251711';
      ctx.lineWidth = 1.8;
      ctx.stroke();
      // Expressive top hair tuft
      ctx.fillStyle = '#6A4433';
      ctx.beginPath();
      ctx.ellipse(-2, -51, 5.5, 3.2, -0.35, 0, Math.PI * 2);
      ctx.fill();

      // Expressive face (when not facing fully away)
      if (!facingBack) {
        const eyeOffX = p.facingX * 2.8;
        const blinking = Math.sin(time * 0.85) > 0.975;
        ctx.fillStyle = '#241C16';
        if (blinking) {
          ctx.fillRect(-6 + eyeOffX, -36, 4, 1.5);
          ctx.fillRect(2 + eyeOffX, -36, 4, 1.5);
        } else {
          ctx.beginPath();
          ctx.arc(-4.5 + eyeOffX, -35.5, 2.2, 0, Math.PI * 2);
          ctx.arc(4.5 + eyeOffX, -35.5, 2.2, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#FFFFFF';
          ctx.beginPath();
          ctx.arc(-5.1 + eyeOffX, -36.3, 0.8, 0, Math.PI * 2);
          ctx.arc(3.9 + eyeOffX, -36.3, 0.8, 0, Math.PI * 2);
          ctx.fill();
        }
        // Subtle rosy cheeks
        ctx.fillStyle = 'rgba(242, 130, 128, 0.42)';
        ctx.beginPath();
        ctx.ellipse(-8.5 + eyeOffX, -32.2, 2.4, 1.4, 0, 0, Math.PI * 2);
        ctx.ellipse(8.5 + eyeOffX, -32.2, 2.4, 1.4, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      // Cozy red scarf collar
      ctx.fillStyle = '#DC4E44';
      roundedRect(ctx, -11, -27, 22, 6, 3);
      ctx.fill();
      ctx.strokeStyle = '#621F1A';
      ctx.lineWidth = 1.4;
      ctx.stroke();

      ctx.restore();
    }, { flipX: p.facingX < -0.15 });
  }

  // ---------- STAGE 2 CREATURES (ORIGINAL DESIGNS) ----------
  function drawFernpip(ctx, c, time, highlighted) {
    const dir = c.facingX < -0.1 ? -1 : 1;
    const hop = c.moving ? Math.abs(Math.sin(c.animPhase)) * 6.5 : 0;
    const breathe = Math.sin(time * 2.8 + 0.3) * 0.045;
    const tilt = c.greeted ? Math.sin(time * 4.2) * 0.08 : c.moving ? Math.sin(c.animPhase) * 0.06 : Math.sin(time * 1.9) * 0.03;

    ctx.save();
    ctx.translate(c.x, c.y);

    // Contact shadow
    ctx.fillStyle = 'rgba(24, 42, 20, 0.32)';
    ctx.beginPath();
    ctx.ellipse(0, 4, 18 - hop * 0.5, 8, 0, 0, Math.PI * 2);
    ctx.fill();

    if (highlighted) {
      ctx.strokeStyle = 'rgba(182, 255, 138, 0.92)';
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.ellipse(0, 3, 25, 11, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.translate(0, -hop);
    ctx.rotate(tilt);
    ctx.scale(dir * (1 + breathe * 0.7), 1 - breathe * 0.5);

    // Stubby emerald feet
    const step = c.moving ? Math.sin(c.animPhase) * 3.5 : 0;
    ctx.fillStyle = '#4B9A40';
    ctx.strokeStyle = '#213B1C';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(-6, -1 + step, 5.2, 3.8, -0.15, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(6, -1 - step, 5.2, 3.8, 0.15, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Plump sproutling body
    const bodyGrad = ctx.createRadialGradient(-4, -14, 2, 0, -10, 16);
    bodyGrad.addColorStop(0, '#DFF593');
    bodyGrad.addColorStop(0.65, '#89CA4E');
    bodyGrad.addColorStop(1, '#4E993C');
    ctx.fillStyle = bodyGrad;
    ctx.beginPath();
    ctx.ellipse(0, -10, 12.5, 11, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Cream belly patch
    ctx.fillStyle = '#F5F4BF';
    ctx.beginPath();
    ctx.ellipse(2, -7, 7, 5.5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Tiny waving leaf arms
    const armWave = c.greeted ? Math.sin(time * 9) * 0.35 : Math.sin(time * 2.5) * 0.12;
    ctx.save();
    ctx.translate(10, -12);
    ctx.rotate(-0.4 + armWave);
    ctx.fillStyle = '#68B848';
    ctx.beginPath();
    ctx.ellipse(4, 0, 5.5, 3, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Oversized radial pink-and-cream petal collar (distinctive silhouette!)
    const petalFlutter = Math.sin(time * 3.1) * 0.04;
    ctx.save();
    ctx.translate(0, -22);
    ctx.rotate(petalFlutter);
    const petalCount = 8;
    for (let i = 0; i < petalCount; i++) {
      const a = (i / petalCount) * Math.PI * 2;
      ctx.save();
      ctx.rotate(a);
      const pGrad = ctx.createLinearGradient(0, -6, 0, -22);
      pGrad.addColorStop(0, '#FCE4EC');
      pGrad.addColorStop(0.55, '#F07BAE');
      pGrad.addColorStop(1, '#C94B87');
      ctx.fillStyle = pGrad;
      ctx.strokeStyle = '#4B1F36';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(0, -5);
      ctx.quadraticCurveTo(8, -14, 0, -22);
      ctx.quadraticCurveTo(-8, -14, 0, -5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
    ctx.restore();

    // Round sunlit lime head centered inside flower collar
    const hGrad = ctx.createRadialGradient(-4, -27, 2, 0, -22, 14);
    hGrad.addColorStop(0, '#E8FC9E');
    hGrad.addColorStop(0.65, '#9BD456');
    hGrad.addColorStop(1, '#589E3E');
    ctx.fillStyle = hGrad;
    ctx.strokeStyle = '#243C1B';
    ctx.lineWidth = 2.1;
    ctx.beginPath();
    ctx.ellipse(0, -22, 12.2, 11, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Bouncing crown leaf sprout
    ctx.fillStyle = '#6DC44A';
    ctx.beginPath();
    ctx.ellipse(-3, -35, 5, 2.8, -0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Cheerful blinking eyes & rosy cheeks
    const blinking = Math.sin(time * 0.9 + 1.2) > 0.975;
    if (blinking) {
      ctx.strokeStyle = '#23201B';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-4, -22);
      ctx.lineTo(0, -22);
      ctx.moveTo(4, -22);
      ctx.lineTo(8, -22);
      ctx.stroke();
    } else {
      ctx.fillStyle = '#231D19';
      ctx.beginPath();
      ctx.arc(-2, -22, 2.5, 0, Math.PI * 2);
      ctx.arc(6.5, -22, 2.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(-2.8, -22.9, 0.95, 0, Math.PI * 2);
      ctx.arc(5.7, -22.9, 0.95, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = 'rgba(242, 118, 152, 0.48)';
    ctx.beginPath();
    ctx.ellipse(-6, -18.5, 2.6, 1.4, 0, 0, Math.PI * 2);
    ctx.ellipse(9.2, -18.5, 2.4, 1.3, 0, 0, Math.PI * 2);
    ctx.fill();

    // Happy tiny smile
    ctx.strokeStyle = '#2D3A1F';
    ctx.lineWidth = 1.6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(2.4, -18.8, 3, 0.15, Math.PI - 0.15);
    ctx.stroke();

    ctx.restore();
  }

  function drawBramblefox(ctx, c, time, highlighted) {
    const dir = c.facingX < -0.1 ? -1 : 1;
    const bounce = c.moving ? Math.abs(Math.sin(c.animPhase)) * 3.8 : Math.sin(time * 2.6 + 1.1) * 1.1;
    const stride = c.moving ? Math.sin(c.animPhase) * 5.2 : 0;
    const tailWave = Math.sin(time * (c.greeted ? 6.5 : 3.2)) * 5.5;

    ctx.save();
    ctx.translate(c.x, c.y);

    // Ground shadow
    ctx.fillStyle = 'rgba(24, 42, 20, 0.34)';
    ctx.beginPath();
    ctx.ellipse(0, 4, 24, 9.5, 0, 0, Math.PI * 2);
    ctx.fill();

    if (highlighted) {
      ctx.strokeStyle = 'rgba(255, 212, 118, 0.94)';
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.ellipse(0, 3, 30, 13, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.translate(0, -bounce);
    ctx.scale(dir, 1);

    // Plush fiery sweeping tail with glowing amber tip
    ctx.save();
    ctx.translate(-14, -14);
    const tailGrad = ctx.createLinearGradient(0, 0, -24, -22 + tailWave);
    tailGrad.addColorStop(0, '#B94225');
    tailGrad.addColorStop(0.55, '#F27D3D');
    tailGrad.addColorStop(1, '#FFE478');
    ctx.fillStyle = tailGrad;
    ctx.strokeStyle = '#381C13';
    ctx.lineWidth = 2.1;
    ctx.beginPath();
    ctx.moveTo(0, 2);
    ctx.quadraticCurveTo(-18, 4 + tailWave * 0.4, -25, -14 + tailWave);
    ctx.quadraticCurveTo(-28, -28 + tailWave, -15, -24 + tailWave * 0.8);
    ctx.quadraticCurveTo(-8, -10, 4, -6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Back legs
    ctx.fillStyle = '#3F271E';
    ctx.strokeStyle = '#24140F';
    ctx.lineWidth = 1.9;
    ctx.beginPath();
    ctx.roundRect ? ctx.roundRect(-13 - stride * 0.6, -12, 6, 13, 3) : ctx.rect(-13 - stride * 0.6, -12, 6, 13);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.roundRect ? ctx.roundRect(7 + stride * 0.6, -12, 6, 13, 3) : ctx.rect(7 + stride * 0.6, -12, 6, 13);
    ctx.fill();
    ctx.stroke();

    // Sleek coral-orange vulpine torso
    const tGrad = ctx.createLinearGradient(-16, -24, 18, -8);
    tGrad.addColorStop(0, '#C94C29');
    tGrad.addColorStop(0.55, '#F0753F');
    tGrad.addColorStop(1, '#FFAC54');
    ctx.fillStyle = tGrad;
    ctx.strokeStyle = '#341A12';
    ctx.lineWidth = 2.1;
    ctx.beginPath();
    ctx.ellipse(0, -14, 16.5, 9.5, -0.05, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Front legs
    ctx.fillStyle = '#4B2F23';
    ctx.beginPath();
    ctx.roundRect ? ctx.roundRect(-9 + stride * 0.6, -10, 6, 12, 3) : ctx.rect(-9 + stride * 0.6, -10, 6, 12);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.roundRect ? ctx.roundRect(9 - stride * 0.6, -10, 6, 12, 3) : ctx.rect(9 - stride * 0.6, -10, 6, 12);
    ctx.fill();
    ctx.stroke();

    // Fluffy cream chest ruff collar
    ctx.fillStyle = '#FFF1D2';
    ctx.strokeStyle = '#4B2A1A';
    ctx.lineWidth = 1.9;
    ctx.beginPath();
    ctx.moveTo(4, -22);
    ctx.lineTo(15, -24);
    ctx.lineTo(19, -14);
    ctx.lineTo(13, -7);
    ctx.lineTo(5, -11);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Head with subtle alert tilt
    const headTilt = c.greeted ? Math.sin(time * 4.5) * 0.08 : 0;
    ctx.save();
    ctx.translate(12, -26);
    ctx.rotate(headTilt);

    // Swept-back twin antlered ears with amber glow tips
    const drawEar = (ox, oy, ang) => {
      ctx.save();
      ctx.translate(ox, oy);
      ctx.rotate(ang);
      ctx.fillStyle = '#D65630';
      ctx.strokeStyle = '#331A12';
      ctx.lineWidth = 1.9;
      ctx.beginPath();
      ctx.moveTo(-4, 2);
      ctx.lineTo(-2, -16);
      ctx.lineTo(5, -3);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#FFD25E';
      ctx.beginPath();
      ctx.moveTo(-2, -16);
      ctx.lineTo(1, -10);
      ctx.lineTo(-3, -8);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    };
    drawEar(-5, -6, -0.45);
    // Tiny warm branching twig-antler crest
    ctx.strokeStyle = '#E5AE58';
    ctx.lineWidth = 2.2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-1, -10);
    ctx.lineTo(-3, -22);
    ctx.moveTo(-2, -16);
    ctx.lineTo(3, -19);
    ctx.stroke();

    // Fox head oval + cream cheek tufts
    const hGrad = ctx.createRadialGradient(-2, -5, 2, 0, -2, 14);
    hGrad.addColorStop(0, '#FFB55E');
    hGrad.addColorStop(0.65, '#EC6E3A');
    hGrad.addColorStop(1, '#B84224');
    ctx.fillStyle = hGrad;
    ctx.strokeStyle = '#341A12';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(0, -1, 11.5, 9.2, 0.08, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Cream cheek blaze & muzzle
    ctx.fillStyle = '#FFF2D6';
    ctx.beginPath();
    ctx.ellipse(6, 2, 6.5, 4.4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#2B1B14';
    ctx.beginPath();
    ctx.arc(11.5, 1, 2.3, 0, Math.PI * 2);
    ctx.fill();

    // Front ear
    drawEar(-1, -7, -0.2);

    // Bright amber expressive eye
    const blink = Math.sin(time * 0.8 + 2.4) > 0.975;
    if (blink) {
      ctx.strokeStyle = '#2B1B14';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(2, -2);
      ctx.lineTo(6, -2);
      ctx.stroke();
    } else {
      ctx.fillStyle = '#2B1A12';
      ctx.beginPath();
      ctx.arc(4.2, -2.5, 2.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FFE46B';
      ctx.beginPath();
      ctx.arc(4.2, -2.3, 1.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(3.5, -3.5, 0.95, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
    ctx.restore();
  }

  function drawTempestlynx(ctx, c, time, highlighted) {
    const dir = c.facingX < -0.1 ? -1 : 1;
    const prowl = c.moving ? Math.abs(Math.sin(c.animPhase)) * 3.2 : Math.sin(time * 2.1 + 0.6) * 1.2;
    const stride = c.moving ? Math.sin(c.animPhase) * 6 : 0;
    const tailSweep = Math.sin(time * 2.4) * 6.5;
    const pulse = 0.55 + 0.45 * Math.sin(time * 3.4);

    ctx.save();
    ctx.translate(c.x, c.y);

    // Grounded shadow
    ctx.fillStyle = 'rgba(22, 34, 30, 0.36)';
    ctx.beginPath();
    ctx.ellipse(0, 5, 32, 12, 0, 0, Math.PI * 2);
    ctx.fill();

    if (highlighted) {
      ctx.strokeStyle = 'rgba(116, 232, 255, 0.94)';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.ellipse(0, 4, 38, 15.5, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.translate(0, -prowl);
    ctx.scale(dir, 1);

    // Sweeping royal tail ending in luminous cyan crystal tuft
    ctx.save();
    ctx.translate(-22, -20);
    ctx.strokeStyle = '#332C6E';
    ctx.lineWidth = 9;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, 4);
    ctx.bezierCurveTo(-18, 2, -32, -16 + tailSweep * 0.5, -24, -30 + tailSweep);
    ctx.stroke();
    ctx.strokeStyle = '#7E79EA';
    ctx.lineWidth = 5.4;
    ctx.beginPath();
    ctx.moveTo(0, 4);
    ctx.bezierCurveTo(-18, 2, -32, -16 + tailSweep * 0.5, -24, -30 + tailSweep);
    ctx.stroke();

    // Glowing tail crystal bulb
    const tx = -24;
    const ty = -30 + tailSweep;
    const tGlow = ctx.createRadialGradient(tx, ty, 2, tx, ty, 16);
    tGlow.addColorStop(0, `rgba(118, 240, 255, ${0.75 * pulse})`);
    tGlow.addColorStop(1, 'rgba(70, 160, 255, 0)');
    ctx.fillStyle = tGlow;
    ctx.beginPath();
    ctx.arc(tx, ty, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#9CF3FF';
    ctx.strokeStyle = '#2A3A82';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(tx, ty - 7);
    ctx.lineTo(tx + 5.5, ty);
    ctx.lineTo(tx, ty + 6);
    ctx.lineTo(tx - 5.5, ty);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Back broad paws & muscular legs
    ctx.fillStyle = '#534EAB';
    ctx.strokeStyle = '#23204F';
    ctx.lineWidth = 2.1;
    ctx.beginPath();
    ctx.roundRect ? ctx.roundRect(-20 - stride * 0.6, -18, 8.5, 20, 4) : ctx.rect(-20 - stride * 0.6, -18, 8.5, 20);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.roundRect ? ctx.roundRect(10 + stride * 0.6, -18, 8.5, 20, 4) : ctx.rect(10 + stride * 0.6, -18, 8.5, 20);
    ctx.fill();
    ctx.stroke();

    // Elongated sleek storm-feline body
    const bGrad = ctx.createLinearGradient(-24, -30, 24, -10);
    bGrad.addColorStop(0, '#5B56BA');
    bGrad.addColorStop(0.55, '#8A87F0');
    bGrad.addColorStop(1, '#BCC4FF');
    ctx.fillStyle = bGrad;
    ctx.strokeStyle = '#242052';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.ellipse(0, -21, 24, 12.5, -0.04, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Frost-lavender underside highlight
    ctx.fillStyle = 'rgba(228, 234, 255, 0.72)';
    ctx.beginPath();
    ctx.ellipse(2, -13, 16, 5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Front legs with frost-white paw pads
    ctx.fillStyle = '#6D6AD1';
    ctx.beginPath();
    ctx.roundRect ? ctx.roundRect(-13 + stride * 0.6, -15, 8.5, 18, 4) : ctx.rect(-13 + stride * 0.6, -15, 8.5, 18);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.roundRect ? ctx.roundRect(14 - stride * 0.6, -15, 8.5, 18, 4) : ctx.rect(14 - stride * 0.6, -15, 8.5, 18);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#E8EDFF';
    ctx.beginPath();
    ctx.ellipse(18.5 - stride * 0.6, 2, 5.5, 3, 0, 0, Math.PI * 2);
    ctx.fill();

    // Layered regal indigo storm mane around shoulders
    ctx.fillStyle = '#4B459E';
    ctx.strokeStyle = '#1E1B44';
    ctx.lineWidth = 2.1;
    ctx.beginPath();
    ctx.moveTo(2, -34);
    ctx.lineTo(14, -40);
    ctx.lineTo(24, -30);
    ctx.lineTo(26, -18);
    ctx.lineTo(16, -11);
    ctx.lineTo(8, -16);
    ctx.lineTo(2, -23);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Luminous dorsal shoulder crystal accent
    ctx.fillStyle = '#79EAFF';
    ctx.beginPath();
    ctx.moveTo(-4, -34);
    ctx.lineTo(2, -41);
    ctx.lineTo(6, -32);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Regal lynx head
    const headTilt = c.greeted ? 0.06 : Math.sin(time * 1.8) * 0.03;
    ctx.save();
    ctx.translate(18, -36);
    ctx.rotate(headTilt);

    // Sharp lynx-tufted ears with electric cyan tips
    const drawLynxEar = (ox, oy, ang) => {
      ctx.save();
      ctx.translate(ox, oy);
      ctx.rotate(ang);
      ctx.fillStyle = '#6E68D8';
      ctx.strokeStyle = '#221E4D';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-5, 2);
      ctx.lineTo(-1, -17);
      ctx.lineTo(6, -2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#7DF0FF';
      ctx.beginPath();
      ctx.moveTo(-1, -17);
      ctx.lineTo(2, -10);
      ctx.lineTo(-3, -9);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    };
    drawLynxEar(-6, -6, -0.35);

    const hGrad = ctx.createRadialGradient(-2, -6, 2, 0, -2, 16);
    hGrad.addColorStop(0, '#C5CBFF');
    hGrad.addColorStop(0.6, '#7C77E6');
    hGrad.addColorStop(1, '#484299');
    ctx.fillStyle = hGrad;
    ctx.strokeStyle = '#221E4D';
    ctx.lineWidth = 2.1;
    ctx.beginPath();
    ctx.ellipse(0, -1, 13.5, 10.5, 0.05, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Frost-lavender muzzle & whisker cheeks
    ctx.fillStyle = '#E8EDFF';
    ctx.beginPath();
    ctx.ellipse(7, 3, 7, 4.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#332C5E';
    ctx.beginPath();
    ctx.arc(12.5, 2, 2.2, 0, Math.PI * 2);
    ctx.fill();

    drawLynxEar(-1, -7, -0.15);

    // Glowing teal-gold feline eye
    const blink = Math.sin(time * 0.72 + 4.1) > 0.978;
    if (blink) {
      ctx.strokeStyle = '#1E1B3A';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(2, -2.5);
      ctx.lineTo(7, -2.5);
      ctx.stroke();
    } else {
      ctx.fillStyle = '#1D223C';
      ctx.beginPath();
      ctx.ellipse(5, -2.8, 3.2, 2.6, -0.12, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#7AF3FF';
      ctx.beginPath();
      ctx.ellipse(5.2, -2.7, 1.8, 1.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(4.2, -3.7, 0.9, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
    ctx.restore();
  }

  function drawPebblepup(ctx, c, time, highlighted) {
    const dir = c.facingX < -0.1 ? -1 : 1;
    const hop = c.moving ? Math.abs(Math.sin(c.animPhase)) * 5.5 : 0;
    const breathe = Math.sin(time * 2.6 + 1.0) * 0.04;
    const wag = Math.sin(time * (c.greeted ? 9.5 : 3.8)) * 0.22;

    ctx.save();
    ctx.translate(c.x, c.y);

    ctx.fillStyle = 'rgba(24, 38, 22, 0.32)';
    ctx.beginPath();
    ctx.ellipse(0, 4, 20 - hop * 0.4, 8.5, 0, 0, Math.PI * 2);
    ctx.fill();

    if (highlighted) {
      ctx.strokeStyle = 'rgba(182, 238, 178, 0.92)';
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.ellipse(0, 3, 27, 11.5, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.translate(0, -hop);
    ctx.scale(dir * (1 + breathe * 0.6), 1 - breathe * 0.4);

    // Mossy tail wag
    ctx.save();
    ctx.translate(-14, -14);
    ctx.rotate(wag - 0.5);
    ctx.fillStyle = '#8FA095';
    ctx.strokeStyle = '#2B352E';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(-6, -4, 7.5, 4.5, -0.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#73B962';
    ctx.beginPath();
    ctx.arc(-11, -6, 3.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Rounded stone paws
    const step = c.moving ? Math.sin(c.animPhase) * 3.5 : 0;
    ctx.fillStyle = '#6E7F74';
    ctx.strokeStyle = '#263029';
    ctx.lineWidth = 2;
    [-8, 8].forEach((px, idx) => {
      ctx.beginPath();
      ctx.ellipse(px, -2 + (idx === 0 ? step : -step), 5.8, 4.2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    });

    // Chubby pebble body
    const bg = ctx.createRadialGradient(-4, -22, 3, 0, -15, 22);
    bg.addColorStop(0, '#CFD9CF');
    bg.addColorStop(0.65, '#91A397');
    bg.addColorStop(1, '#5D6E64');
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.ellipse(0, -16, 17, 14, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Belly patch
    ctx.fillStyle = '#EAEFE4';
    ctx.beginPath();
    ctx.ellipse(4, -11, 9, 7, 0.1, 0, Math.PI * 2);
    ctx.fill();

    // Head
    const hg = ctx.createRadialGradient(-2, -32, 3, 2, -28, 17);
    hg.addColorStop(0, '#DCE4DA');
    hg.addColorStop(0.7, '#99AA9E');
    hg.addColorStop(1, '#63756A');
    ctx.fillStyle = hg;
    ctx.beginPath();
    ctx.ellipse(4, -27, 15.5, 13.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Floppy ears with moss tufts
    ctx.fillStyle = '#73857A';
    ctx.beginPath();
    ctx.ellipse(-8, -28, 6, 10, 0.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#76C260';
    ctx.beginPath();
    ctx.ellipse(0, -39, 6.2, 3.6, -0.3, 0, Math.PI * 2);
    ctx.ellipse(8, -38, 4.8, 3, 0.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Face
    ctx.fillStyle = '#242A24';
    ctx.beginPath();
    ctx.arc(0, -28, 3.1, 0, Math.PI * 2);
    ctx.arc(11, -28, 3.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(-1, -29.2, 1.1, 0, Math.PI * 2);
    ctx.arc(10, -29.2, 1.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#313831';
    ctx.beginPath();
    ctx.ellipse(6.5, -23.5, 3.2, 2.2, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  function drawRippleotter(ctx, c, time, highlighted) {
    const dir = c.facingX < -0.1 ? -1 : 1;
    const hop = c.moving ? Math.abs(Math.sin(c.animPhase)) * 6 : 0;
    const sway = Math.sin(time * 3.4 + 0.7) * 0.06;

    ctx.save();
    ctx.translate(c.x, c.y);

    ctx.fillStyle = 'rgba(20, 48, 56, 0.32)';
    ctx.beginPath();
    ctx.ellipse(0, 4, 21 - hop * 0.4, 8.5, 0, 0, Math.PI * 2);
    ctx.fill();

    if (highlighted) {
      ctx.strokeStyle = 'rgba(116, 240, 255, 0.92)';
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.ellipse(0, 3, 28, 12, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.translate(0, -hop);
    ctx.rotate(sway);
    ctx.scale(dir, 1);

    // Sleek curling otter tail
    ctx.fillStyle = '#2B8DA1';
    ctx.strokeStyle = '#153F4B';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(-10, -10);
    ctx.quadraticCurveTo(-28, -4, -30, -16);
    ctx.quadraticCurveTo(-22, -22, -10, -18);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Paws
    const step = c.moving ? Math.sin(c.animPhase) * 4 : 0;
    ctx.fillStyle = '#247B8E';
    [-7, 8].forEach((px, idx) => {
      ctx.beginPath();
      ctx.ellipse(px, -2 + (idx === 0 ? step : -step), 5.4, 3.6, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    });

    // Body
    const bg = ctx.createRadialGradient(-2, -20, 3, 0, -14, 22);
    bg.addColorStop(0, '#80E7F5');
    bg.addColorStop(0.6, '#39AFC2');
    bg.addColorStop(1, '#1F6D7F');
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.ellipse(0, -17, 15.5, 16.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Cream belly + glowing pearl charm
    ctx.fillStyle = '#E8FCFF';
    ctx.beginPath();
    ctx.ellipse(4, -15, 9, 10.5, 0.08, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FFF7D6';
    ctx.strokeStyle = '#3B6F84';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(6, -15, 4.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Head
    ctx.fillStyle = bg;
    ctx.strokeStyle = '#153F4B';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.ellipse(3, -34, 15, 12.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Round ears & ribbon fin
    ctx.fillStyle = '#2A899C';
    ctx.beginPath();
    ctx.arc(-8, -42, 4.5, 0, Math.PI * 2);
    ctx.arc(12, -42, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#E6FBFF';
    ctx.beginPath();
    ctx.ellipse(5, -31, 10, 6.5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Eyes & nose
    ctx.fillStyle = '#172930';
    ctx.beginPath();
    ctx.arc(-1, -35, 3, 0, Math.PI * 2);
    ctx.arc(10, -35, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(-2, -36.2, 1.1, 0, Math.PI * 2);
    ctx.arc(9, -36.2, 1.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1C414E';
    ctx.beginPath();
    ctx.ellipse(5.5, -31.5, 2.8, 2, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  function drawAmberowl(ctx, c, time, highlighted) {
    const dir = c.facingX < -0.1 ? -1 : 1;
    const hover = Math.sin(time * 3.1 + 1.4) * 3.5 + (c.moving ? Math.abs(Math.sin(c.animPhase)) * 5 : 0);
    const flap = Math.sin(time * (c.moving ? 11 : 3.2)) * 0.18;

    ctx.save();
    ctx.translate(c.x, c.y);

    ctx.fillStyle = 'rgba(38, 22, 24, 0.3)';
    ctx.beginPath();
    ctx.ellipse(0, 4, 18 - hover * 0.25, 7.5, 0, 0, Math.PI * 2);
    ctx.fill();

    if (highlighted) {
      ctx.strokeStyle = 'rgba(255, 178, 134, 0.94)';
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.ellipse(0, 3, 27, 11.5, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.translate(0, -hover);
    ctx.scale(dir, 1);

    // Back wing
    ctx.save();
    ctx.translate(-12, -24);
    ctx.rotate(-0.2 - flap);
    ctx.fillStyle = '#8F313E';
    ctx.strokeStyle = '#38131E';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.ellipse(-6, 4, 12, 7.5, -0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Plumed body
    const bg = ctx.createRadialGradient(-3, -30, 3, 0, -24, 24);
    bg.addColorStop(0, '#FFA878');
    bg.addColorStop(0.55, '#CF534E');
    bg.addColorStop(1, '#6D2332');
    ctx.fillStyle = bg;
    ctx.strokeStyle = '#38131E';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.ellipse(0, -24, 18, 20, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Glowing lantern belly
    ctx.fillStyle = '#FFECC4';
    ctx.beginPath();
    ctx.ellipse(3, -19, 11, 12, 0, 0, Math.PI * 2);
    ctx.fill();

    // Horned ear tufts
    ctx.fillStyle = '#FFBF6B';
    ctx.beginPath();
    ctx.moveTo(-10, -39);
    ctx.lineTo(-17, -54);
    ctx.lineTo(-2, -43);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(4, -41);
    ctx.lineTo(13, -55);
    ctx.lineTo(13, -39);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Eyes & golden beak
    ctx.fillStyle = '#2B151A';
    ctx.beginPath();
    ctx.arc(-4, -32, 4.4, 0, Math.PI * 2);
    ctx.arc(9, -32, 4.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FFE06E';
    ctx.beginPath();
    ctx.arc(-4, -32, 2.5, 0, Math.PI * 2);
    ctx.arc(9, -32, 2.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#F29C32';
    ctx.beginPath();
    ctx.moveTo(1, -28);
    ctx.lineTo(6, -24);
    ctx.lineTo(3, -22);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Front wing with ember tip
    ctx.save();
    ctx.translate(10, -23);
    ctx.rotate(0.2 + flap);
    ctx.fillStyle = '#A83B40';
    ctx.beginPath();
    ctx.ellipse(5, 5, 11, 6.8, 0.45, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#FFD97A';
    ctx.beginPath();
    ctx.arc(12, 9, 3.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.restore();
  }

  function drawSolarisstag(ctx, c, time, highlighted) {
    const dir = c.facingX < -0.1 ? -1 : 1;
    const hop = c.moving ? Math.abs(Math.sin(c.animPhase)) * 5.5 : 0;
    const pulse = 0.5 + 0.5 * Math.sin(time * 3.0);

    ctx.save();
    ctx.translate(c.x, c.y);

    // Radiant legendary ground aura
    const ag = ctx.createRadialGradient(0, 2, 4, 0, 2, 34);
    ag.addColorStop(0, `rgba(255, 228, 112, ${0.32 + pulse * 0.2})`);
    ag.addColorStop(1, 'rgba(255, 200, 70, 0)');
    ctx.fillStyle = ag;
    ctx.beginPath();
    ctx.ellipse(0, 2, 34, 15, 0, 0, Math.PI * 2);
    ctx.fill();

    if (highlighted) {
      ctx.strokeStyle = 'rgba(255, 232, 112, 0.96)';
      ctx.lineWidth = 3.4;
      ctx.beginPath();
      ctx.ellipse(0, 3, 30, 13, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.translate(0, -hop);
    ctx.scale(dir, 1);

    // Slender gilded hooves
    const step = c.moving ? Math.sin(c.animPhase) * 4.5 : 0;
    ctx.strokeStyle = '#6B420D';
    ctx.lineWidth = 4.6;
    ctx.lineCap = 'round';
    [[-12, step], [-4, -step], [6, -step], [13, step]].forEach(([lx, dy]) => {
      ctx.beginPath();
      ctx.moveTo(lx, -18);
      ctx.lineTo(lx + (dy * 0.3), -1);
      ctx.stroke();
    });

    // Regal body
    const bg = ctx.createRadialGradient(-2, -30, 4, 0, -24, 28);
    bg.addColorStop(0, '#FFF6C8');
    bg.addColorStop(0.55, '#F0B642');
    bg.addColorStop(1, '#9E6114');
    ctx.fillStyle = bg;
    ctx.strokeStyle = '#523009';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.ellipse(0, -24, 21, 13, -0.05, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Leaf collar mane
    ctx.fillStyle = '#7FD964';
    ctx.beginPath();
    ctx.ellipse(10, -34, 11, 8, -0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Neck & head
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.ellipse(12, -37, 8, 13, 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(16, -47, 11.5, 9, -0.08, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Gilded branching antlers
    ctx.strokeStyle = '#FFE880';
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(11, -54);
    ctx.lineTo(4, -69);
    ctx.moveTo(7, -62);
    ctx.lineTo(-2, -66);
    ctx.moveTo(17, -54);
    ctx.lineTo(22, -70);
    ctx.moveTo(20, -62);
    ctx.lineTo(28, -66);
    ctx.stroke();

    // Glowing sun gem between antlers
    ctx.fillStyle = '#FFF9C8';
    ctx.beginPath();
    ctx.arc(13, -64, 4.4, 0, Math.PI * 2);
    ctx.fill();

    // Eye & nose
    ctx.fillStyle = '#382208';
    ctx.beginPath();
    ctx.arc(18, -48, 2.5, 0, Math.PI * 2);
    ctx.arc(26, -45, 2.2, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  function drawAstralkirin(ctx, c, time, highlighted) {
    const dir = c.facingX < -0.1 ? -1 : 1;
    const hover = Math.sin(time * 2.8 + 0.5) * 3.8 + (c.moving ? Math.abs(Math.sin(c.animPhase)) * 5 : 0);
    const pulse = 0.5 + 0.5 * Math.sin(time * 3.6);

    ctx.save();
    ctx.translate(c.x, c.y);

    // Celestial starlight aura
    const ag = ctx.createRadialGradient(0, 2, 4, 0, 2, 36);
    ag.addColorStop(0, `rgba(148, 208, 255, ${0.34 + pulse * 0.22})`);
    ag.addColorStop(1, 'rgba(92, 118, 255, 0)');
    ctx.fillStyle = ag;
    ctx.beginPath();
    ctx.ellipse(0, 2, 36, 15, 0, 0, Math.PI * 2);
    ctx.fill();

    if (highlighted) {
      ctx.strokeStyle = 'rgba(202, 234, 255, 0.96)';
      ctx.lineWidth = 3.4;
      ctx.beginPath();
      ctx.ellipse(0, 3, 31, 13, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.translate(0, -hover);
    ctx.scale(dir, 1);

    // Flowing cosmic tail
    ctx.fillStyle = '#7AA8FF';
    ctx.strokeStyle = '#1E2460';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(-16, -24);
    ctx.quadraticCurveTo(-36, -34, -34, -14);
    ctx.quadraticCurveTo(-24, -10, -14, -18);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Starlit legs
    const step = c.moving ? Math.sin(c.animPhase) * 4.2 : 0;
    ctx.strokeStyle = '#29347A';
    ctx.lineWidth = 4.6;
    ctx.lineCap = 'round';
    [[-12, step], [-4, -step], [6, -step], [13, step]].forEach(([lx, dy]) => {
      ctx.beginPath();
      ctx.moveTo(lx, -18);
      ctx.lineTo(lx + dy * 0.3, -2);
      ctx.stroke();
    });

    // Body
    const bg = ctx.createRadialGradient(-2, -32, 4, 0, -25, 28);
    bg.addColorStop(0, '#FFFFFF');
    bg.addColorStop(0.5, '#9EC0FF');
    bg.addColorStop(1, '#3A46A8');
    ctx.fillStyle = bg;
    ctx.strokeStyle = '#1C2258';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.ellipse(0, -25, 21, 13, -0.04, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Radiant mane cloud
    ctx.fillStyle = '#FFE48C';
    ctx.beginPath();
    ctx.arc(8, -36, 9, 0, Math.PI * 2);
    ctx.arc(4, -46, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Head & crystal horn
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.ellipse(15, -46, 12, 9.5, -0.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#FFF4B8';
    ctx.beginPath();
    ctx.moveTo(15, -54);
    ctx.lineTo(25, -72);
    ctx.lineTo(22, -52);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Floating halo ring
    ctx.strokeStyle = `rgba(255, 232, 132, ${0.7 + pulse * 0.3})`;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.ellipse(12, -62, 15, 4.5, -0.15, 0, Math.PI * 2);
    ctx.stroke();

    // Eye
    ctx.fillStyle = '#1D2252';
    ctx.beginPath();
    ctx.arc(19, -47, 2.7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#8CF6FF';
    ctx.beginPath();
    ctx.arc(19, -47, 1.3, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  function drawCreature(ctx, c, time, highlighted, meta) {
    const isOwned = !!(meta && meta.isOwned);
    const isCompanion = !!(meta && meta.isCompanion);

    if (isCompanion) {
      const pulse = 0.5 + 0.5 * Math.sin(time * 3.8);
      ctx.save();
      ctx.strokeStyle = `rgba(255, 224, 102, ${0.38 + pulse * 0.34})`;
      ctx.fillStyle = `rgba(255, 236, 148, ${0.12 + pulse * 0.08})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(c.x, c.y + 2, c.radius + 9 + pulse * 3, (c.radius + 9) * 0.44, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    drawOrFallback(
      ctx,
      `creature_${c.id}`,
      c.x,
      c.y,
      88,
      88,
      () => {
        if (c.id === 'fernpip') {
          drawFernpip(ctx, c, time, highlighted);
        } else if (c.id === 'pebblepup') {
          drawPebblepup(ctx, c, time, highlighted);
        } else if (c.id === 'bramblefox') {
          drawBramblefox(ctx, c, time, highlighted);
        } else if (c.id === 'rippleotter') {
          drawRippleotter(ctx, c, time, highlighted);
        } else if (c.id === 'amberowl') {
          drawAmberowl(ctx, c, time, highlighted);
        } else if (c.id === 'solarisstag') {
          drawSolarisstag(ctx, c, time, highlighted);
        } else if (c.id === 'astralkirin') {
          drawAstralkirin(ctx, c, time, highlighted);
        } else {
          drawTempestlynx(ctx, c, time, highlighted);
        }
      },
      { flipX: c.facingX < -0.15 }
    );

    if (isOwned || isCompanion) {
      const bob = Math.sin(time * 3.6 + (c.animPhase || 0) * 0.3) * 2.2;
      const crestOffsets = {
        fernpip: [15, 38],
        pebblepup: [15, 42],
        bramblefox: [15, 44],
        rippleotter: [15, 48],
        tempestlynx: [18, 54],
        amberowl: [16, 56],
        solarisstag: [19, 72],
        astralkirin: [19, 74],
      };
      const off = crestOffsets[c.id] || [16, 48];
      const crestX = c.x + off[0];
      const crestY = c.y - off[1] + bob;
      ctx.save();
      ctx.translate(crestX, crestY);
      ctx.fillStyle = isCompanion ? '#FFE26A' : '#8CF09E';
      ctx.strokeStyle = isCompanion ? '#6E450A' : '#1E4D2B';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(0, -5.5);
      ctx.lineTo(4.5, 0);
      ctx.lineTo(0, 5.5);
      ctx.lineTo(-4.5, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
  }

  // ---------- STAGE 5 FORAGING NODES ----------
  function drawForageNode(ctx, node, time, highlighted, isReady) {
    const x = node.x;
    const y = node.y;
    const pulse = 0.5 + 0.5 * Math.sin(time * 3.8 + x * 0.02);
    ctx.save();

    // Soft ground shadow
    ctx.fillStyle = 'rgba(26, 44, 20, 0.24)';
    ctx.beginPath();
    ctx.ellipse(x, y + 2, 22, 9, 0, 0, Math.PI * 2);
    ctx.fill();

    if (isReady) {
      const glowColor =
        node.resourceId === 'berries'
          ? 'rgba(244, 114, 142,'
          : node.resourceId === 'dew'
            ? 'rgba(98, 224, 255,'
            : node.resourceId === 'shards'
              ? 'rgba(130, 186, 255,'
              : 'rgba(255, 224, 102,';
      const g = ctx.createRadialGradient(x, y - 10, 2, x, y - 10, 28 + pulse * 6);
      g.addColorStop(0, `${glowColor} ${0.42 + pulse * 0.22})`);
      g.addColorStop(1, `${glowColor} 0)`);
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(x, y - 10, 34, 0, Math.PI * 2);
      ctx.fill();
    }

    if (highlighted) {
      ctx.strokeStyle = isReady ? 'rgba(255, 238, 128, 0.92)' : 'rgba(220, 226, 208, 0.65)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(x, y + 1, 24, 10, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    if (node.resourceId === 'berries') {
      ctx.fillStyle = isReady ? '#4B963B' : '#4E7342';
      ctx.strokeStyle = '#213B19';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(x - 10, y - 8, 10, 0, Math.PI * 2);
      ctx.arc(x + 10, y - 7, 9, 0, Math.PI * 2);
      ctx.arc(x, y - 14, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      if (isReady) {
        ctx.fillStyle = '#E6496C';
        [[-7, -11], [6, -13], [1, -6], [-2, -19], [10, -7]].forEach(([ox, oy]) => {
          ctx.beginPath();
          ctx.arc(x + ox, y + oy, 3.6, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#FFACC0';
          ctx.beginPath();
          ctx.arc(x + ox - 1, y + oy - 1, 1.1, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#E6496C';
        });
      }
    } else if (node.resourceId === 'dew') {
      ctx.fillStyle = '#8B9A94';
      ctx.strokeStyle = '#33403C';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(x, y - 3, 18, 9, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = isReady ? '#45C8F5' : '#356E80';
      ctx.beginPath();
      ctx.ellipse(x, y - 5, 13, 6, 0, 0, Math.PI * 2);
      ctx.fill();
      if (isReady) {
        const dropY = y - 16 + Math.sin(time * 4.2) * 3;
        ctx.fillStyle = '#9BF0FF';
        ctx.strokeStyle = '#1B5E7A';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(x, dropY - 9);
        ctx.quadraticCurveTo(x + 7, dropY + 1, x, dropY + 6);
        ctx.quadraticCurveTo(x - 7, dropY + 1, x, dropY - 9);
        ctx.fill();
        ctx.stroke();
      }
    } else if (node.resourceId === 'shards') {
      ctx.fillStyle = '#757B84';
      ctx.strokeStyle = '#2F3238';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(x, y - 2, 16, 7, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      const sH = isReady ? 1 : 0.45;
      ctx.fillStyle = isReady ? '#78C8FF' : '#537394';
      ctx.strokeStyle = '#1B3F72';
      ctx.beginPath();
      ctx.moveTo(x - 6, y - 4);
      ctx.lineTo(x - 10, y - 19 * sH);
      ctx.lineTo(x - 1, y - 24 * sH);
      ctx.lineTo(x + 5, y - 4);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = isReady ? '#BDF0FF' : '#6A8AA8';
      ctx.beginPath();
      ctx.moveTo(x + 1, y - 3);
      ctx.lineTo(x + 7, y - 18 * sH);
      ctx.lineTo(x + 13, y - 12 * sH);
      ctx.lineTo(x + 10, y - 3);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else {
      ctx.fillStyle = isReady ? '#F5C445' : '#69994A';
      ctx.strokeStyle = '#3B5C1A';
      ctx.lineWidth = 1.6;
      const sc = isReady ? 1 + pulse * 0.1 : 0.58;
      for (let i = 0; i < 4; i++) {
        const ang = (i * Math.PI) / 2 + 0.4;
        ctx.beginPath();
        ctx.arc(x + Math.cos(ang) * 7 * sc, y - 8 + Math.sin(ang) * 5 * sc, 5.8 * sc, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      ctx.fillStyle = isReady ? '#FFF4A8' : '#85B362';
      ctx.beginPath();
      ctx.arc(x, y - 8, 2.8 * sc, 0, Math.PI * 2);
      ctx.fill();
    }

    if (isReady) {
      const sy = y - 28 + Math.sin(time * 4.5 + x) * 2.5;
      ctx.fillStyle = '#FFF6B8';
      ctx.beginPath();
      ctx.arc(x + 12, sy, 2.6, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // ---------- STAGE 5 UNLOCKABLE ISLAND DECOR ----------
  function drawDecor(ctx, decor, time) {
    const x = decor.x;
    const y = decor.y;
    const pulse = 0.5 + 0.5 * Math.sin(time * 3.0 + x * 0.01);
    ctx.save();

    if (decor.id === 'lantern_arch') {
      // Warm fairy lantern posts & string glow across northern plaza edge
      const posts = [
        [x - 74, y + 6],
        [x + 74, y + 6],
      ];
      ctx.strokeStyle = '#4E3118';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(posts[0][0], posts[0][1] - 32);
      ctx.quadraticCurveTo(x, y - 42, posts[1][0], posts[1][1] - 32);
      ctx.stroke();
      for (let i = 0; i < 5; i++) {
        const t = (i + 1) / 6;
        const lx = posts[0][0] + t * (posts[1][0] - posts[0][0]);
        const ly = (1 - t) * (1 - t) * (posts[0][1] - 32) + 2 * (1 - t) * t * (y - 42) + t * t * (posts[1][1] - 32);
        const lg = ctx.createRadialGradient(lx, ly, 1, lx, ly, 14 + pulse * 3);
        lg.addColorStop(0, 'rgba(255, 232, 128, 0.7)');
        lg.addColorStop(1, 'rgba(255, 195, 65, 0)');
        ctx.fillStyle = lg;
        ctx.beginPath();
        ctx.arc(lx, ly, 17, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#FFE88A';
        ctx.beginPath();
        ctx.arc(lx, ly + 2, 3.6, 0, Math.PI * 2);
        ctx.fill();
      }
      posts.forEach(([px, py]) => {
        ctx.fillStyle = '#734824';
        ctx.strokeStyle = '#331F0E';
        ctx.lineWidth = 1.8;
        roundedRect(ctx, px - 4, py - 36, 8, 38, 2);
        ctx.fill();
        ctx.stroke();
      });
    } else if (decor.id === 'picnic_blanket') {
      // Checkered woven blanket + teapot + berry bowl
      ctx.translate(x, y);
      ctx.fillStyle = 'rgba(28, 48, 22, 0.18)';
      roundedRect(ctx, -34, -18, 68, 38, 6);
      ctx.fill();
      ctx.fillStyle = '#FAF2DE';
      ctx.strokeStyle = '#7E2E2B';
      ctx.lineWidth = 2;
      roundedRect(ctx, -32, -20, 64, 36, 5);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = 'rgba(218, 78, 86, 0.72)';
      ctx.fillRect(-30, -10, 60, 8);
      ctx.fillRect(-18, -18, 12, 32);
      ctx.fillRect(8, -18, 12, 32);
      // Teapot & berries
      ctx.fillStyle = '#F0FAFF';
      ctx.strokeStyle = '#2B5E75';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(-8, -4, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#E0526F';
      ctx.beginPath();
      ctx.arc(10, 0, 3.5, 0, Math.PI * 2);
      ctx.arc(15, -2, 3.2, 0, Math.PI * 2);
      ctx.arc(12, 4, 3.0, 0, Math.PI * 2);
      ctx.fill();
    } else if (decor.id === 'wind_chimes') {
      // Shimmering azure crystal chimes arch beside dock
      const sway = Math.sin(time * 2.6) * 2.5;
      ctx.fillStyle = '#734824';
      ctx.strokeStyle = '#311E0F';
      ctx.lineWidth = 1.8;
      roundedRect(ctx, x - 20, y - 46, 6, 48, 2);
      ctx.fill();
      ctx.stroke();
      roundedRect(ctx, x + 14, y - 46, 6, 48, 2);
      ctx.fill();
      ctx.stroke();
      roundedRect(ctx, x - 24, y - 48, 48, 7, 3);
      ctx.fill();
      ctx.stroke();
      [-10, 0, 10].forEach((ox, i) => {
        const len = i === 1 ? 22 : 17;
        const cg = ctx.createRadialGradient(x + ox + sway, y - 40 + len, 1, x + ox + sway, y - 40 + len, 12);
        cg.addColorStop(0, `rgba(128, 238, 255, ${0.45 + pulse * 0.3})`);
        cg.addColorStop(1, 'rgba(90, 210, 255, 0)');
        ctx.fillStyle = cg;
        ctx.beginPath();
        ctx.arc(x + ox + sway, y - 40 + len, 12, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#8BEBFF';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(x + ox, y - 41);
        ctx.lineTo(x + ox + sway, y - 41 + len);
        ctx.stroke();
        ctx.fillStyle = '#C9F8FF';
        ctx.beginPath();
        ctx.arc(x + ox + sway, y - 40 + len, 3.2, 0, Math.PI * 2);
        ctx.fill();
      });
    }
    ctx.restore();
  }

  // ---------- STAGE 7 SPARRING ARENA & RAID ARCH ----------
  function drawArena(ctx, item, time, highlighted) {
    const x = item.x;
    const y = item.y;
    const pulse = 0.5 + 0.5 * Math.sin(time * 2.8);
    const sway = Math.sin(time * 2.4) * 3.5;

    ctx.save();
    // Ground stone ring shadow & base
    ctx.fillStyle = 'rgba(34, 52, 26, 0.24)';
    ctx.beginPath();
    ctx.ellipse(x, y + 6, 72, 42, 0, 0, Math.PI * 2);
    ctx.fill();

    // Carved outer flagstone rim
    ctx.fillStyle = '#B8B194';
    ctx.strokeStyle = highlighted ? '#FFE97A' : '#5E5844';
    ctx.lineWidth = highlighted ? 3.5 : 2.8;
    ctx.beginPath();
    ctx.ellipse(x, y, 68, 39, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Inner warm sand sparring circle
    const ringGrad = ctx.createRadialGradient(x, y - 6, 6, x, y, 56);
    ringGrad.addColorStop(0, '#F0DCA8');
    ringGrad.addColorStop(0.75, '#D7BA7A');
    ringGrad.addColorStop(1, '#BC9A58');
    ctx.fillStyle = ringGrad;
    ctx.beginPath();
    ctx.ellipse(x, y, 54, 30, 0, 0, Math.PI * 2);
    ctx.fill();

    // Subtle painted crimson/gold crossed sparring emblem in center (uses registered crest if present)
    drawOrFallback(
      ctx,
      'arena_crest',
      x,
      y,
      82,
      46,
      () => {
        ctx.strokeStyle = highlighted ? `rgba(235, 98, 62, ${0.72 + pulse * 0.25})` : 'rgba(184, 78, 46, 0.52)';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.ellipse(x, y, 28, 15, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(x - 16, y - 9);
        ctx.lineTo(x + 16, y + 9);
        ctx.moveTo(x + 16, y - 9);
        ctx.lineTo(x - 16, y + 9);
        ctx.stroke();
      },
      { anchorY: 0.5, alpha: highlighted ? 0.96 : 0.78 }
    );

    // Twin wooden banner posts framing the northern rim
    const posts = [
      { px: x - 52, py: y - 16, flip: -1, color: '#D44A3D' },
      { px: x + 52, py: y - 16, flip: 1, color: '#3A79C6' },
    ];
    posts.forEach((p) => {
      // Post shadow
      ctx.fillStyle = 'rgba(28, 42, 20, 0.26)';
      ctx.beginPath();
      ctx.ellipse(p.px, p.py + 2, 9, 4.5, 0, 0, Math.PI * 2);
      ctx.fill();

      // Timber pillar
      ctx.fillStyle = '#7A4E27';
      ctx.strokeStyle = '#331E0E';
      ctx.lineWidth = 2;
      roundedRect(ctx, p.px - 4.5, p.py - 56, 9, 58, 3);
      ctx.fill();
      ctx.stroke();

      // Fluttering triangular pennant banner
      ctx.fillStyle = p.color;
      ctx.strokeStyle = '#2B1B12';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(p.px + p.flip * 3, p.py - 52);
      ctx.lineTo(p.px + p.flip * (28 + sway * 0.8), p.py - 44 + sway * 0.35);
      ctx.lineTo(p.px + p.flip * 3, p.py - 32);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Gold trim stripe
      ctx.strokeStyle = '#FFE17A';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(p.px + p.flip * 5, p.py - 43);
      ctx.lineTo(p.px + p.flip * (18 + sway * 0.45), p.py - 42 + sway * 0.2);
      ctx.stroke();

      // Warm glowing brazier finial atop each post
      const glow = ctx.createRadialGradient(p.px, p.py - 59, 1, p.px, p.py - 59, 16 + pulse * 4);
      glow.addColorStop(0, 'rgba(255, 224, 118, 0.75)');
      glow.addColorStop(1, 'rgba(255, 148, 48, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(p.px, p.py - 59, 20, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#FFE680';
      ctx.beginPath();
      ctx.arc(p.px, p.py - 59, 4.6 + pulse * 0.6, 0, Math.PI * 2);
      ctx.fill();
    });

    ctx.restore();
  }

  global.PHSprites = {
    registerSprite,
    hasSprite,
    getRegisteredKeys,
    drawOrFallback,
    drawHouse,
    drawIncubator,
    drawTree,
    drawProp,
    drawFenceSegment,
    drawPlayer,
    drawCreature,
    drawForageNode,
    drawDecor,
    drawArena,
  };
})(window);

