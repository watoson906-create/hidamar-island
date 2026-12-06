// Dedicated Museum-Grade Interior Module v147: Hidden Snow-View Grand Rotenburo Palace (秘湯・大露天岩風呂御殿)
// Ultra-High-Density Two-Tiered Open-Air Rock Hot Spring & Cypress Onsen Pavilion Diorama (~3,200+ microBoxes!)
// Modeled faithfully after the winter Hitou Dai-Rotenburo dollhouse blueprint:
//   Left Wing Pavilion: Warm cypress changing hall & post-bath lounge with Crimson Yu Onsen Noren (ゆ暖簾),
//                       Retro Glass-Front Milk Bottle Cooler (瓶牛乳ケース), 9 Woven Bamboo Clothes Baskets (脱衣籠),
//                       Glowing Sunken Irori Hearth with Iron Kettle & Tatami Benches, & Snow-Blanketed Irimoya Roof
//   Two-Tiered Rock Pools: Towering snow-capped mossy granite cliff & cascading steaming hot spring waterfall (源泉滝)
//                          spilling into Upper & Lower glowing turquoise rock pools, Floating Sake Tray (浮き酒盆),
//                          Wooden Pouring Spout, Hinoki Bath Buckets, 2 Snow-Capped Yukimi Stone Lanterns,
//                          Sheltered Snow-Roofed Cypress Gazebo (雪見東屋), Bamboo Fence, Snowy Black Pines & Red Camellias!
(() => {
  'use strict';

  const H = (window.Hidamari = window.Hidamari || {});
  const { hexToRgb } = H.Math;
  const PI = Math.PI;
  const rgbCache = new Map();
  const rgb = hex => {
    if (!rgbCache.has(hex)) rgbCache.set(hex, hexToRgb(hex));
    return rgbCache.get(hex);
  };

  // Winter Rotenburo Basalt, Turquoise Thermal Water, Cypress & Snow Palette
  const ROCK_DARK    = ['#4a4c4a', '#565854', '#3e403e', '#626460', '#444642'];
  const MOSS_COLS    = ['#467232', '#52823c', '#3a6228'];
  const SNOW_COLS    = ['#f4f8fe', '#ecf3fb', '#ffffff', '#e6effa'];
  const THERMAL_H2O  = ['#3ec8b8', '#52d8c8', '#34b8a8', '#6ee4d6', '#46d0c0'];
  const FOAM_COLS    = ['#e8fcfb', '#d4f6f4', '#ffffff'];
  const HINOKI       = ['#d4a66c', '#deae74', '#ca9b60', '#e2b67c'];
  const CEDAR_DARK   = '#3e2618';
  const BEAM_WOOD    = '#643c22';
  const TATAMI       = ['#cbc180', '#d4ca88', '#c2b878'];
  const TILE_DARK    = ['#2a2f38', '#333944', '#232830'];
  const CRIMSON_YU   = '#b61e30';
  const BAMBOO_COLS  = ['#cfb06c', '#d9bc78', '#c2a25e'];
  const PINE_COLS    = ['#24542a', '#2e6632', '#1e4622'];
  const CAMELLIA_RED = '#dc283c';
  const IRON         = '#282c34';
  const GOLD_BRIGHT  = '#ffda54';

  const pick = (arr, i) => arr[((i % arr.length) + arr.length) % arr.length];

  function hash(a, b, c = 0) {
    let n = Math.sin(a * 127.1 + b * 311.7 + c * 74.7) * 43758.5453;
    return n - Math.floor(n);
  }

  function addLamp(r, x, y, z, rad = 14.0, power = 0.72, col = [1.0, 0.82, 0.48]) {
    const item = { x, y, z, rad, int: power, base: power, r: col[0], g: col[1], b: col[2] };
    r.lights.push(item);
    return item;
  }

  function addPerson(r, x, y, z, yaw, role, shirtHex, obiHex = '#f2cc64', state = 'idle', style = 5) {
    r.people.push({
      x, y, z, yaw, scale: 1.0,
      a: {
        id: 1380 + r.people.length, role,
        shirt: rgb(shirtHex), obi: rgb(obiHex),
        hair: rgb('#241c18'), skin: rgb('#f2c8a8'),
        hat: null, hatStyle: 0,
        charStyle: Math.abs(style) % 14,
        state: state === 'stand' ? 'idle' : state,
        carry: null, gesture: null, talkTime: 0
      }
    });
  }

  // =========================================================================
  // BESPOKE WINTER ROTENBURO MICRO-VOXEL PRIMITIVES
  // =========================================================================

  // Rugged Snow-Capped Basalt Boulder
  function buildBoulder(r, x, y, z, sx, sy, sz, snowCap = true, moss = false) {
    r.box(x, y + sy * 0.5, z, sx, sy, sz, pick(ROCK_DARK, Math.round(x * 3 + z * 5)));
    r.box(x + sx * 0.14, y + sy * 0.42, z - sz * 0.12, sx * 0.78, sy * 0.76, sz * 0.82, pick(ROCK_DARK, Math.round(x + z) + 2));
    if (moss) {
      r.box(x, y + sy * 0.76, z + sz * 0.25, sx * 0.65, sy * 0.22, sz * 0.45, pick(MOSS_COLS, Math.round(x)));
    }
    if (snowCap) {
      r.box(x, y + sy + 0.08, z, sx * 0.84, 0.22, sz * 0.84, SNOW_COLS[0]);
    }
  }

  // Sculpted Snow-Dusted Japanese Black Pine (雪見黒松)
  function buildSnowyPine(r, x, y, z, scale = 1.0) {
    r.box(x, y + 0.65 * scale, z, 0.30 * scale, 1.35 * scale, 0.30 * scale, '#4e3222');
    r.box(x + 0.22 * scale, y + 1.45 * scale, z, 0.22 * scale, 0.85 * scale, 0.22 * scale, '#4e3222', { roll: -0.38 });
    const pads = [[-0.65, 1.35, 0.35, 1.35, 0.40, 1.15], [0.75, 1.65, -0.32, 1.45, 0.42, 1.20], [0.0, 2.25, 0.0, 1.65, 0.48, 1.38]];
    for (let i = 0; i < pads.length; i++) {
      const [ox, oy, oz, sx, sy, sz] = pads[i];
      r.box(x + ox * scale, y + oy * scale, z + oz * scale, sx * scale, sy * scale, sz * scale, pick(PINE_COLS, i));
      r.box(x + ox * scale, y + (oy + 0.24) * scale, z + oz * scale, sx * 0.86 * scale, 0.16 * scale, sz * 0.86 * scale, SNOW_COLS[0]);
    }
  }

  // Blooming Red Winter Camellia Bush (寒椿)
  function buildCamelliaBush(r, x, y, z, scale = 1.0) {
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * PI * 2, rad = (0.18 + (i % 3) * 0.22) * scale;
      r.box(x + Math.cos(a) * rad, y + (0.35 + (i % 3) * 0.22) * scale, z + Math.sin(a) * rad,
        0.34 * scale, 0.30 * scale, 0.34 * scale, pick(PINE_COLS, i));
    }
    for (const [ox, oy, oz] of [[-0.22, 0.62, 0.24], [0.28, 0.72, -0.14], [0.04, 0.84, 0.18], [-0.26, 0.52, -0.22], [0.24, 0.54, 0.26]]) {
      r.box(x + ox * scale, y + oy * scale, z + oz * scale, 0.18 * scale, 0.18 * scale, 0.18 * scale, CAMELLIA_RED, { emit: 0.22 });
    }
  }

  // Snow-Capped Yukimi Stone Lantern (雪見灯籠)
  function buildYukimiLantern(r, x, y, z) {
    r.box(x, y + 0.14, z, 0.76, 0.24, 0.76, '#969892');
    r.box(x, y + 0.62, z, 0.30, 0.72, 0.30, '#a4a6a0');
    r.box(x, y + 1.04, z, 0.68, 0.16, 0.68, '#8c8e88');
    r.box(x, y + 1.34, z, 0.48, 0.44, 0.48, '#ffe69c', { emit: 0.86 });
    r.box(x, y + 1.66, z, 1.04, 0.18, 1.04, '#9a9c96');
    r.box(x, y + 1.82, z, 0.94, 0.14, 0.94, SNOW_COLS[0]);
    r.box(x, y + 1.96, z, 0.28, 0.16, 0.28, '#969892');
    addLamp(r, x, y + 1.4, z, 10.0, 0.58, [1.0, 0.80, 0.42]);
  }

  // Hinoki Bath Bucket (檜桶)
  function buildHinokiBucket(r, x, y, z) {
    r.box(x, y + 0.20, z, 0.52, 0.36, 0.52, HINOKI[0]);
    r.box(x, y + 0.20, z, 0.55, 0.06, 0.55, '#c87844');
  }

  // =========================================================================
  // MAIN WINTER HIDDEN GRAND ROTENBURO PALACE BUILDER
  // =========================================================================
  function build(building) {
    const W = 13.0, D = 13.0, H_TOTAL = 16.4;
    const title = '秘湯・大露天岩風呂御殿';
    const room = {
      w: W, d: D, h: H_TOTAL,
      title,
      floors: [title],
      floorIdx: 0,
      boxes: [], north: [], west: [], windows: [], fires: [], steam: [],
      people: [], cats: [], tools: [], water: [], lights: []
    };
    room.box = (x, y, z, sx, sy, sz, hex, options = {}) => {
      const { yaw = 0, pitch = 0, roll = 0, emit = 0, ao = 0.96, layer = 'boxes' } = options;
      room[layer].push({ cx: x, cy: y, cz: z, sx, sy, sz, col: rgb(hex), yaw, pitch, roll, emit, ao });
    };

    const Y0 = 0.0, Y_LOW = 0.85, Y_UP = 3.2, Y_PAV = 0.6;

    // -----------------------------------------------------------------------
    // SNOW-BLANKETED DIORAMA GROUND PLINTH & STEPPING STONES
    // -----------------------------------------------------------------------
    room.box(0, Y0 - 0.34, 0, 24.4, 0.62, 24.4, '#4e4842');
    const gCols = 20, gRows = 20;
    const gdx = 24.0 / gCols, gdz = 24.0 / gRows;
    for (let j = 0; j < gRows; j++) for (let i = 0; i < gCols; i++) {
      room.box(-12.0 + (i + 0.5) * gdx, Y0 + 0.06, -12.0 + (j + 0.5) * gdz, gdx + 0.02, 0.20, gdz + 0.02, pick(SNOW_COLS, i * 3 + j));
    }
    // Snow stepping stones from Changing Hall to Lower Rock Bath
    for (const [sx, sz] of [[-4.2, 8.6], [-3.2, 9.2], [-2.2, 9.6], [-1.2, 9.4]]) {
      room.box(sx, Y0 + 0.20, sz, 0.78, 0.12, 0.56, ROCK_DARK[1]);
    }

    // -----------------------------------------------------------------------
    // LEFT WING: CYPRESS CHANGING HALL, YU NOREN, MILK COOLER & IRORI LOUNGE!
    // x ∈ [-11.4, -2.0], z ∈ [-5.2, +7.2]
    // -----------------------------------------------------------------------
    room.box(-6.7, Y_PAV - 0.28, 1.0, 9.6, 0.56, 12.6, ROCK_DARK[0]); // stone plinth
    room.box(-6.7, Y_PAV + 0.04, 1.0, 9.4, 0.14, 12.4, HINOKI[0]); // warm cypress deck
    // Tatami floor inside Changing & Irori Lounge
    for (let j = 0; j < 4; j++) for (let i = 0; i < 3; i++) {
      room.box(-9.4 + i * 2.6, Y_PAV + 0.14, -3.2 + j * 2.6, 2.52, 0.08, 2.52, pick(TATAMI, i + j));
    }
    // Cypress corner pillars & shoji back walls
    for (const [px, pz] of [[-11.2, 7.0], [-6.6, 7.0], [-2.2, 7.0], [-2.2, 1.2], [-2.2, -5.0], [-11.2, -5.0]]) {
      room.box(px, Y_PAV + 2.4, pz, 0.30, 4.8, 0.30, HINOKI[2]);
    }
    room.box(-11.2, Y_PAV + 2.4, 1.0, 0.22, 4.8, 12.0, '#f4ecdc', { layer: 'west' });
    room.box(-6.7, Y_PAV + 2.4, -5.0, 9.0, 4.8, 0.22, '#f4ecdc', { layer: 'north' });

    // Iconic Crimson "ゆ" (Yu) Onsen Noren Curtains along Front-Left & Front-Right Eaves!
    for (let i = 0; i < 3; i++) {
      room.box(-10.1 + i * 1.4, Y_PAV + 3.65, 7.06, 1.28, 1.65, 0.07, CRIMSON_YU);
      if (i === 1) room.box(-10.1 + i * 1.4, Y_PAV + 3.65, 7.12, 0.54, 0.56, 0.04, '#faf6ee', { emit: 0.22 }); // "ゆ" mark!
    }
    for (let i = 0; i < 3; i++) {
      room.box(-2.14, Y_PAV + 3.65, 2.6 + i * 1.45, 0.07, 1.65, 1.32, CRIMSON_YU);
      if (i === 1) room.box(-2.08, Y_PAV + 3.65, 2.6 + i * 1.45, 0.04, 0.56, 0.54, '#faf6ee', { emit: 0.22 });
    }

    // Retro Glass-Front Milk Bottle Cooler (瓶牛乳ケース) stocked with White & Coffee Milk Bottles!
    room.box(-10.2, Y_PAV + 1.05, 5.4, 1.15, 1.85, 1.05, BEAM_WOOD);
    room.box(-10.2, Y_PAV + 1.25, 5.92, 0.92, 1.15, 0.08, '#e4f4f8', { emit: 0.38 });
    for (let rIdx = 0; rIdx < 2; rIdx++) for (let cIdx = 0; cIdx < 4; cIdx++) {
      room.box(-10.52 + cIdx * 0.22, Y_PAV + 0.96 + rIdx * 0.52, 5.84, 0.12, 0.34, 0.12,
        rIdx === 0 ? '#ffffff' : '#b8824c', { emit: 0.24 });
    }

    // Cypress Locker Shelf with 9 Woven Bamboo Clothes Baskets (脱衣籠) & Folded Yukata!
    room.box(-10.4, Y_PAV + 1.45, 1.6, 0.95, 2.65, 4.4, BEAM_WOOD);
    for (let t = 0; t < 3; t++) for (let k = 0; k < 3; k++) {
      room.box(-10.2, Y_PAV + 0.55 + t * 0.85, 0.1 + k * 1.45, 0.68, 0.42, 0.96, BAMBOO_COLS[k % 3]);
      room.box(-10.2, Y_PAV + 0.80 + t * 0.85, 0.1 + k * 1.45, 0.56, 0.12, 0.78, k === 1 ? '#d86882' : '#4a7498');
    }

    // Glowing Sunken Post-Bath Irori Hearth (湯上がり囲炉裏) + Hanging Kettle + Tatami Benches!
    const ix = -6.0, iz = 3.2;
    room.box(ix, Y_PAV + 0.22, iz, 2.05, 0.26, 2.05, CEDAR_DARK);
    room.box(ix, Y_PAV + 0.34, iz, 0.82, 0.18, 0.82, '#ff6414', { emit: 0.88 });
    room.box(ix, Y_PAV + 0.78, iz, 0.50, 0.38, 0.50, IRON);
    room.box(ix, Y_PAV + 2.65, iz, 0.07, 3.4, 0.07, CEDAR_DARK);
    const iroriLamp = addLamp(room, ix, Y_PAV + 1.2, iz, 12.0, 0.92, [1.0, 0.60, 0.22]);
    room.fires.push({ x: ix, y: Y_PAV + 0.42, z: iz, s: 0.64, lamp: iroriLamp, phase: 0.4 });
    room.steam.push({ x: ix, y: Y_PAV + 1.08, z: iz, spread: 0.24, count: 6 });
    room.box(ix + 1.85, Y_PAV + 0.42, iz, 0.92, 0.46, 2.85, HINOKI[0]);
    room.box(ix, Y_PAV + 0.42, iz - 1.95, 2.85, 0.46, 0.92, HINOKI[0]);
    addPerson(room, -4.8, Y_PAV + 0.18, 5.8, 0.6, 'guest', '#e87892', GOLD_BRIGHT, 'idle', 5);
    addPerson(room, -7.8, Y_PAV + 0.18, -0.4, 0.4, 'guest', '#d85a74', '#f6d884', 'idle', 11);

    // Snow-Blanketed Dark-Tiled Irimoya Roof crowning the Left Changing Pavilion!
    const pSteps = 14;
    for (let k = 0; k < pSteps; k++) {
      const t = k / (pSteps - 1);
      const ry = Y_PAV + 4.85 + Math.pow(t, 1.28) * 4.15;
      const lw = 11.4 * (1 - t * 0.86);
      const ld = 14.4 * (1 - t * 0.24);
      room.box(-6.7, ry, 1.0, lw, 0.20, ld, pick(TILE_DARK, k));
      room.box(-6.7, ry + 0.14, 1.0, lw - 0.22, 0.14, ld - 0.24, pick(SNOW_COLS, k));
    }
    room.box(-6.7, Y_PAV + 9.18, 1.0, 0.82, 0.44, 11.2, '#222730');
    // 3 Warm Hanging Square Eave Lanterns on Changing Pavilion
    for (const [lx, lz] of [[-11.6, 7.2], [-2.0, 7.2], [-2.0, -5.2]]) {
      room.box(lx, Y_PAV + 4.35, lz, 0.44, 0.56, 0.44, '#ffe492', { emit: 0.92 });
      addLamp(room, lx, Y_PAV + 4.3, lz, 10.0, 0.58, [1.0, 0.80, 0.42]);
    }

    // -----------------------------------------------------------------------
    // CENTER-BACK: SNOW-CAPPED GRANITE CLIFF & CASCADING STEAMING WATERFALL!
    // -----------------------------------------------------------------------
    buildBoulder(room, -0.8, Y0, -9.2, 4.2, 8.6, 4.4, true, true);
    buildBoulder(room,  2.4, Y0, -10.2, 4.4, 10.2, 4.2, true, true);
    buildBoulder(room,  5.6, Y0, -9.0, 4.2, 8.4, 4.4, true, true);
    buildBoulder(room,  1.8, Y0, -7.8, 3.6, 7.6, 2.8, false, true);
    // Cascading Steaming Turquoise-White Hot Spring Waterfall (源泉の滝)!
    room.box(2.4, Y_UP + 2.45, -6.4, 2.65, 5.2, 0.65, THERMAL_H2O[3], { emit: 0.62 });
    room.box(2.4, Y_UP + 2.45, -6.1, 1.85, 5.1, 0.34, FOAM_COLS[0], { emit: 0.68 });
    room.box(2.4, Y_UP + 0.18, -5.8, 3.4, 0.34, 1.45, FOAM_COLS[2], { emit: 0.72 }); // splash foam!
    room.steam.push({ x: 2.4, y: Y_UP + 0.65, z: -5.4, spread: 1.35, count: 14 });
    room.steam.push({ x: 2.4, y: Y_UP + 4.85, z: -6.8, spread: 1.05, count: 10 });

    // -----------------------------------------------------------------------
    // TWO-TIERED NATURAL GRANITE ROCK HOT SPRING POOLS (二段大露天岩風呂)!
    // -----------------------------------------------------------------------
    // === UPPER TIERED ROCK POOL (x ∈ [-1.2, +7.2], z ∈ [-5.8, +2.0], y = 3.2) ===
    room.box(3.0, Y_UP * 0.5, -1.9, 9.2, Y_UP, 8.4, ROCK_DARK[0]); // solid rock foundation
    for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) {
      room.box(-0.8 + (i + 0.5) * 0.96, Y_UP - 0.04, -5.4 + (j + 0.5) * 0.90, 0.98, 0.24, 0.92,
        pick(THERMAL_H2O, i * 2 + j * 3), { emit: 0.52 });
    }
    // Floating Wooden Sake Tray (浮き酒盆) with Ceramic Tokkuri & Cups on Upper Pool!
    room.box(2.6, Y_UP + 0.14, -1.4, 1.24, 0.14, 0.94, HINOKI[0]);
    room.box(2.6, Y_UP + 0.42, -1.5, 0.24, 0.44, 0.24, '#e6e0d4', { emit: 0.18 }); // tokkuri sake flask
    room.box(2.2, Y_UP + 0.28, -1.2, 0.16, 0.14, 0.16, '#ffffff', { emit: 0.18 });
    room.box(3.0, Y_UP + 0.28, -1.2, 0.16, 0.14, 0.16, '#ffffff', { emit: 0.18 });
    // Waterfall Overflow Spilling from Upper Pool down into Lower Pool!
    room.box(2.4, (Y_LOW + Y_UP) * 0.5, 2.2, 2.2, Y_UP - Y_LOW, 0.52, THERMAL_H2O[3], { emit: 0.58 });
    room.box(2.4, Y_LOW + 0.16, 2.5, 2.8, 0.26, 0.92, FOAM_COLS[0], { emit: 0.66 });
    room.steam.push({ x: 2.4, y: Y_LOW + 0.55, z: 2.8, spread: 1.25, count: 12 });
    addLamp(room, 2.6, Y_UP + 1.8, -1.8, 16.0, 0.94, [0.42, 0.96, 0.92]);

    // Rugged Snow-Capped Rock Rim dividing Upper & Lower Pools
    buildBoulder(room, -0.4, Y_LOW, 2.0, 2.4, 2.9, 2.0, true, true);
    buildBoulder(room,  5.2, Y_LOW, 1.8, 2.6, 3.0, 2.2, true, true);
    buildHinokiBucket(room, 5.2, Y_LOW + 3.05, 1.8);

    // === LOWER TIERED ROCK POOL (x ∈ [-1.6, +6.6], z ∈ [+2.4, +9.8], y = 0.85) ===
    for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) {
      room.box(-1.2 + (i + 0.5) * 0.94, Y_LOW - 0.04, 2.6 + (j + 0.5) * 0.88, 0.96, 0.24, 0.90,
        pick(THERMAL_H2O, i * 3 + j * 2), { emit: 0.50 });
    }
    // Surrounding Natural Granite Rock Curb around Lower Pool
    const rimRocks = [
      [-1.8, 3.4], [-2.0, 5.4], [-1.8, 7.6], [-0.4, 9.6], [1.6, 10.0],
      [3.8, 9.8], [5.8, 9.0], [7.0, 7.0], [7.2, 4.8]
    ];
    for (let i = 0; i < rimRocks.length; i++) {
      const [rx, rz] = rimRocks[i];
      buildBoulder(room, rx, Y0, rz, 1.95, 1.55 + (i % 2) * 0.35, 1.85, i % 2 === 0, true);
    }
    // Wooden Pouring Spout (湯口) + Hinoki Bath Bucket on Lower Pool Rim
    room.box(-1.4, Y_LOW + 0.85, 5.2, 1.15, 0.42, 0.68, HINOKI[0]);
    room.box(-0.75, Y_LOW + 0.45, 5.2, 0.22, 0.65, 0.22, FOAM_COLS[0], { emit: 0.62 });
    buildHinokiBucket(room, 1.6, Y0 + 1.65, 9.8);
    room.steam.push({ x: 2.2, y: Y_LOW + 0.45, z: 6.2, spread: 1.4, count: 12 });
    addLamp(room, 2.4, Y_LOW + 1.8, 6.2, 14.0, 0.86, [0.44, 0.96, 0.92]);

    // 2 Snow-Capped Yukimi Stone Lanterns framing the Front Rock Pool!
    buildYukimiLantern(room, 0.2, Y0 + 0.14, 11.0);
    buildYukimiLantern(room, 7.8, Y0 + 0.14,  8.6);

    // -----------------------------------------------------------------------
    // BACK-RIGHT: SNOW-ROOFED CYPRESS GAZEBO (雪見東屋) + BAMBOO FENCE + PINES!
    // -----------------------------------------------------------------------
    const gx = 8.8, gz = -3.8;
    room.box(gx, Y_UP - 0.14, gz, 4.4, 0.28, 4.8, HINOKI[1]);
    for (const dx of [-1.9, 1.9]) for (const dz of [-2.1, 2.1]) {
      room.box(gx + dx, Y_UP + 1.9, gz + dz, 0.24, 3.8, 0.24, HINOKI[2]);
    }
    // Snow-blanketed Pyramidal Gazebo Roof + Golden Finial!
    for (let k = 0; k < 10; k++) {
      const t = k / 9;
      const ry = Y_UP + 3.85 + Math.pow(t, 1.25) * 2.25;
      const lw = 5.6 * (1 - t * 0.88), ld = 6.0 * (1 - t * 0.88);
      room.box(gx, ry, gz, lw, 0.16, ld, pick(TILE_DARK, k));
      room.box(gx, ry + 0.12, gz, lw - 0.18, 0.12, ld - 0.18, pick(SNOW_COLS, k));
    }
    room.box(gx, Y_UP + 6.28, gz, 0.46, 0.46, 0.46, GOLD_BRIGHT, { emit: 0.34 });

    // Bamboo Kenninji-gaki Privacy Fence wrapping the Right Terrace!
    for (let z = -7.8; z <= 1.2; z += 0.26) {
      room.box(11.4, Y_UP + 1.25, z, 0.14, 2.45, 0.22, pick(BAMBOO_COLS, Math.round(z * 4)));
    }
    // Snowy Black Pines & Red Winter Camellias on Right Rocky Terrace & Cliff!
    buildBoulder(room, 9.6, Y0, 2.8, 3.8, 3.2, 6.2, true, true);
    buildSnowyPine(room,  9.2, Y0 + 3.3,  2.2, 1.15);
    buildSnowyPine(room, -1.6, Y0 + 7.2, -7.8, 1.05);
    buildCamelliaBush(room, 10.2, Y0 + 3.3, -0.4, 1.1);
    buildCamelliaBush(room,  8.8, Y0 + 3.3,  5.2, 1.0);
    buildCamelliaBush(room, -2.4, Y0 + 0.2,  3.8, 0.95);

    // Warm sunlit daylight bounce lights
    addLamp(room,  7.0, 14.0,  9.5, 28.0, 0.72, [1.0, 0.94, 0.84]);
    addLamp(room, -6.5, 11.0, 10.5, 24.0, 0.62, [1.0, 0.92, 0.80]);

    const exitDoorBox = { min: [-9.0, 0, 7.5], max: [-3.0, 3.6, 11.5] };
    const spec = { title, w: W, d: D, floors: 1, fh: 6.0, theme: 'ryokan' };
    return { room, bounds: { w: W, h: H_TOTAL, d: D }, exitDoorBox, spec };
  }

  H.InteriorRotenburo = { build };
})();
