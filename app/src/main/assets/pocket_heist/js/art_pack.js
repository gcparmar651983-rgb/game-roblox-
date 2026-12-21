/**
 * POCKET HEIST — Stage 8 Cohesive Art Pack & Sprite Registry Loader
 * Pre-renders crisp offscreen-canvas storybook ground emblems registered through
 * PHSprites.registerSprite, and exposes a clean hook for future external
 * PNG/WebP sprite assets without editing renderer or simulation modules.
 */
(function (global) {
  'use strict';

  const registered = [];

  function makeCanvas(w, h) {
    if (typeof document === 'undefined' || !document.createElement) return null;
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const ctx = c.getContext ? c.getContext('2d') : null;
    if (!ctx) return null;
    return { canvas: c, ctx };
  }

  function buildPlazaMedallion() {
    const out = makeCanvas(220, 148);
    if (!out) return null;
    const { canvas, ctx } = out;
    const cx = 110;
    const cy = 74;

    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(1, 0.66);

    // Outer recessed bronze ring
    const ringGrad = ctx.createRadialGradient(0, -10, 12, 0, 0, 86);
    ringGrad.addColorStop(0, 'rgba(246, 224, 152, 0.36)');
    ringGrad.addColorStop(0.68, 'rgba(202, 160, 74, 0.34)');
    ringGrad.addColorStop(1, 'rgba(116, 92, 52, 0.44)');
    ctx.fillStyle = ringGrad;
    ctx.beginPath();
    ctx.arc(0, 0, 82, 0, Math.PI * 2);
    ctx.fill();

    // Crisp gold compass rim
    ctx.strokeStyle = 'rgba(222, 174, 68, 0.88)';
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.arc(0, 0, 78, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(104, 78, 42, 0.5)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, 64, 0, Math.PI * 2);
    ctx.stroke();

    // 8-point subtle compass ticks
    for (let i = 0; i < 8; i++) {
      const ang = (i * Math.PI) / 4;
      const major = i % 2 === 0;
      const rIn = major ? 20 : 44;
      const rOut = major ? 70 : 62;
      ctx.save();
      ctx.rotate(ang);
      ctx.fillStyle = major ? 'rgba(248, 212, 108, 0.78)' : 'rgba(214, 178, 92, 0.52)';
      ctx.strokeStyle = 'rgba(92, 68, 32, 0.45)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(0, -rOut);
      ctx.lineTo(major ? 10 : 5, -rIn);
      ctx.lineTo(0, -rIn + 6);
      ctx.lineTo(major ? -10 : -5, -rIn);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    // Center azure sanctuary gem inlay
    const gemGrad = ctx.createRadialGradient(-4, -5, 2, 0, 0, 20);
    gemGrad.addColorStop(0, 'rgba(210, 250, 255, 0.92)');
    gemGrad.addColorStop(0.55, 'rgba(94, 206, 224, 0.76)');
    gemGrad.addColorStop(1, 'rgba(42, 118, 146, 0.65)');
    ctx.fillStyle = gemGrad;
    ctx.strokeStyle = 'rgba(224, 178, 72, 0.92)';
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.arc(0, 0, 18, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.restore();
    return canvas;
  }

  function buildArenaCrest() {
    const out = makeCanvas(200, 120);
    if (!out) return null;
    const { canvas, ctx } = out;
    const cx = 100;
    const cy = 60;

    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(1, 0.58);

    // Painted crimson ring
    ctx.strokeStyle = 'rgba(186, 68, 42, 0.78)';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.arc(0, 0, 74, 0, Math.PI * 2);
    ctx.stroke();

    // Inner dashed gold ring
    ctx.strokeStyle = 'rgba(244, 198, 78, 0.85)';
    ctx.lineWidth = 3.5;
    if (typeof ctx.setLineDash === 'function') ctx.setLineDash([12, 8]);
    ctx.beginPath();
    ctx.arc(0, 0, 58, 0, Math.PI * 2);
    ctx.stroke();
    if (typeof ctx.setLineDash === 'function') ctx.setLineDash([]);

    // Stylized crossed sparring blades
    [-1, 1].forEach((dir) => {
      ctx.save();
      ctx.rotate(dir * 0.72);
      // Blade
      ctx.fillStyle = 'rgba(232, 238, 244, 0.82)';
      ctx.strokeStyle = 'rgba(84, 52, 34, 0.72)';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(-6, 36);
      ctx.lineTo(-4.5, -36);
      ctx.lineTo(0, -48);
      ctx.lineTo(4.5, -36);
      ctx.lineTo(6, 36);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Guard
      ctx.fillStyle = 'rgba(232, 178, 66, 0.9)';
      ctx.fillRect(-15, 22, 30, 7);
      ctx.strokeRect(-15, 22, 30, 7);
      // Handle
      ctx.fillStyle = 'rgba(120, 62, 34, 0.88)';
      ctx.fillRect(-4, 29, 8, 16);
      ctx.restore();
    });

    // Center shield seal
    ctx.fillStyle = 'rgba(218, 86, 54, 0.85)';
    ctx.strokeStyle = 'rgba(255, 226, 128, 0.95)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.restore();
    return canvas;
  }

  // Stage 9 bundled external vector sprites (inlined as data URIs in standalone builds)
  const EXTERNAL_SPRITE_MANIFEST = {
    plaza_medallion: 'assets/sprites/plaza_medallion.svg',
    arena_crest: 'assets/sprites/arena_crest.svg',
    crystal_halo: 'assets/sprites/crystal_halo.svg',
    dock_compass: 'assets/sprites/dock_compass.svg',
  };

  function registerAsset(sprites, key, asset) {
    if (!sprites || !asset) return;
    sprites.registerSprite(key, asset);
    if (registered.indexOf(key) === -1) registered.push(key);
  }

  function registerExternalSprites(sprites, map, onLoaded) {
    if (!sprites || !map || typeof map !== 'object') return [];
    const queued = [];
    Object.keys(map).forEach((key) => {
      const src = map[key];
      if (!src) return;
      if (typeof src === 'string' && typeof Image === 'function') {
        const img = new Image();
        img.onload = () => {
          // Atomic swap: only replace the working fallback once decoded cleanly
          if (img.naturalWidth > 0) {
            registerAsset(sprites, key, img);
            if (typeof onLoaded === 'function') onLoaded(key, img);
          }
        };
        img.onerror = () => {
          // Preserve existing canvas/procedural fallback silently
        };
        img.src = src;
        if (img.complete && img.naturalWidth > 0) {
          registerAsset(sprites, key, img);
        }
        queued.push(key);
      } else if (typeof src === 'object') {
        registerAsset(sprites, key, src);
        queued.push(key);
      }
    });
    return queued;
  }

  function init(sprites, overrideMap) {
    if (!sprites || typeof sprites.registerSprite !== 'function') return [];
    // Instant frame-0 canvas fallbacks before external SVGs finish decoding
    registerAsset(sprites, 'plaza_medallion', buildPlazaMedallion());
    registerAsset(sprites, 'arena_crest', buildArenaCrest());
    const manifest = overrideMap && typeof overrideMap === 'object' ? overrideMap : EXTERNAL_SPRITE_MANIFEST;
    registerExternalSprites(sprites, manifest);
    return registered.slice();
  }

  global.PHArtPack = {
    init,
    registerExternalSprites,
    getExternalManifest() {
      return Object.assign({}, EXTERNAL_SPRITE_MANIFEST);
    },
    getRegisteredKeys() {
      return registered.slice();
    },
  };
})(window);
