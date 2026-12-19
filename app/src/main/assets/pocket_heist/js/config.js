/**
 * POCKET HEIST — Stage 1 Configuration & Constants
 * Centralizes world dimensions, camera tuning, visual palette, and player physics.
 */
(function (global) {
  'use strict';

  const CONFIG = {
    WORLD_WIDTH: 1680,
    WORLD_HEIGHT: 1120,
    MAX_DPR: 2,

    // Playable bounds inset from world canvas edge (keeps character safely on island)
    PLAYER: {
      START_X: 840,
      START_Y: 590,
      RADIUS: 18,
      MAX_SPEED: 235,        // world px/sec
      ACCEL: 1750,           // responsive ramp up
      DECEL: 1600,           // crisp stop
      INTERACT_RADIUS: 82,   // proximity trigger distance
    },

    CAMERA: {
      LERP: 7.2,
      LOOK_AHEAD: 34,
      DEFAULT_ZOOM: 1.0,
      MIN_ZOOM: 0.78,
      MAX_ZOOM: 1.32,
    },

    // Deterministic sunlit cartoon-fantasy palette inspired by lush meadow sanctuaries
    PALETTE: {
      seaDeep: '#1B5E6B',
      seaMid: '#247E8C',
      seaLight: '#36A8B2',
      seaFoam: 'rgba(225, 252, 248, 0.72)',

      cliffTop: '#9A724A',
      cliffMid: '#7A5638',
      cliffDeep: '#563B27',
      cliffMoss: '#578E3C',

      grassBase: '#6EB047',
      grassLight: '#88C858',
      grassWarm: '#9BD15F',
      grassDark: '#518A35',
      grassDeep: '#3E6F2B',

      pathEdge: '#6E7565',
      pathStoneA: '#B7B49E',
      pathStoneB: '#A6A48E',
      pathStoneC: '#C5C1A8',

      waterDeep: '#187B8C',
      waterMid: '#26A9B5',
      waterBright: '#5ADFD6',

      shadow: 'rgba(28, 48, 22, 0.28)',
      shadowSoft: 'rgba(28, 48, 22, 0.16)',

      woodLight: '#C58A4E',
      woodMid: '#9B6532',
      woodDark: '#6A401E',

      roofLight: '#D86C4A',
      roofMid: '#BA4E34',
      roofDark: '#8A3322',

      crystalBright: '#6EE2FF',
      crystalMid: '#2EA3F2',
      crystalDeep: '#1B5DB8',

      gold: '#F5C445',
      goldLight: '#FFE68A',
      goldDark: '#B87A14',
    },

    // Stage 1 placeholder HUD profile values (read-only prototype)
    HUD_INITIAL: {
      playerName: 'Scout',
      level: 1,
      xpPercent: 32,
      coins: 250,
    },
  };

  global.PHConfig = CONFIG;
})(window);
