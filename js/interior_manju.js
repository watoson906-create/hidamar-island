// Dedicated Museum-Grade Interior Module v152: Steaming Onsen Manju Bakery & Tea House (湯けむり温泉饅頭本舗)
// Ultra-Dense Stepped-Back 2-Story Pyramidal Cutaway Diorama (~1,500+ microBoxes!)
// Faithfully modeled after the snowy onsen manju bakery dollhouse blueprint:
//   Front Snowy Street: L-shaped snowy cobblestone walk, warm brown onsen-crested noren curtain, dark cedar
//                       lattice doors, snow-covered tiled eaves & sloped left roof, wooden signboard, 2 glowing
//                       chochin lanterns, steaming storefront counter with 5 tall round bamboo seiro steamers
//                       billowing sculpted white steam + animated steam, glowing corner lantern, & snowy bench
//   1F Steaming Bakery: Triple brick-and-plaster kamado stove with 2 roaring wood fires & 3 towering bamboo
//                       seiro steamer stacks under a plaster flue hood, center wooden pastry workbench with
//                       anko paste bowls, rolling pin & 3 trays of 45 glossy brown/white/matcha manju buns,
//                       illuminated 2-tier glass showcase with 36 steamed buns, rear souvenir gift-box shelves,
//                       & right-side wooden staircase
//   2F Tatami Tearoom:  Stepped-back 100% sunlit tatami salon with 4 low tables, red zabuton cushions, bamboo
//                       manju baskets & steaming teapots, glowing Kumiko shoji lattice windows, 3 glowing
//                       hanging lanterns, snow-dusted open cutaway timber gable trusses, & 6 lively characters!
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

  // Palette
  const COBBLE_COLS  = ['#94928c', '#a4a29c', '#82807a', '#aeaca6'];
  const SNOW_COLS    = ['#f6f9fe', '#edf3fa', '#e4ecf6', '#ffffff'];
  const CEDAR_DARK   = '#3a2416';
  const BEAM_WOOD    = '#643e22';
  const WOOD_WARM    = '#946236';
  const HINOKI       = ['#cf9d62', '#d8a66c', '#c5945a', '#dfae74'];
  const TATAMI       = ['#c8c07e', '#d2ca88', '#bfb776', '#d6ce8c'];
  const TILE_DARK    = ['#282e38', '#333a46', '#21262e', '#3a4250'];
  const PLASTER      = '#f4ebd8';
  const SEIRO_BAMBOO = ['#d8b26a', '#c8a058', '#e2be76'];
  const MANJU_BROWN  = '#7e4222';
  const MANJU_WHITE  = '#faf4e6';
  const MANJU_MATCHA = '#74b444';
  const ANKO_RED     = '#4c1e1c';
  const CRIMSON      = '#c82428';
  const EMBER_HOT    = '#ff6818';

  const pick = (arr, i) => arr[((i % arr.length) + arr.length) % arr.length];

  function hash(a, b, c = 0) {
    const n = Math.sin(a * 127.1 + b * 311.7 + c * 74.7) * 43758.5453;
    return n - Math.floor(n);
  }

  function addLamp(r, x, y, z, rad = 14.0, power = 0.82, col = [1.0, 0.80, 0.44]) {
    const item = { x, y, z, rad, int: power, base: power, r: col[0], g: col[1], b: col[2] };
    r.lights.push(item);
    return item;
  }

  function addPerson(r, x, y, z, yaw, role, shirtHex, obiHex = '#f2c854', state = 'idle', style = 5) {
    r.people.push({
      x, y, z, yaw, scale: 1.0,
      a: {
        id: 2000 + r.people.length, role,
        shirt: rgb(shirtHex), obi: rgb(obiHex),
        hair: rgb('#1d1818'), skin: rgb('#f6d8c4'),
        hat: null, hatStyle: 0,
        charStyle: Math.abs(style) % 14,
        state: state === 'stand' ? 'idle' : state,
        carry: null, gesture: null, talkTime: 0
      }
    });
  }

  // =========================================================================
  // BESPOKE ONSEN MANJU & BAMBOO SEIRO STEAMER MICRO-VOXEL PRIMITIVES
  // =========================================================================

  // Towering Stacked Round Bamboo Seiro Steamer (重ね大せいろ) with octagonal rings & bamboo hoops!
  function buildSeiroStack(room, cx, y0, cz, tiers = 4, radius = 0.72, lid = true, emitSteam = false) {
    const tierH = 0.34;
    for (let t = 0; t < tiers; t++) {
      const ty = y0 + 0.17 + t * tierH;
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * PI * 2;
        room.box(cx + Math.cos(a) * radius * 0.62, ty, cz + Math.sin(a) * radius * 0.62, radius * 0.68, tierH - 0.04, radius * 0.68, pick(SEIRO_BAMBOO, t + i), { yaw: -a });
      }
      // Dark woven bamboo binding hoop between tiers
      room.box(cx, ty - tierH * 0.45, cz, radius * 1.56, 0.05, radius * 1.56, BEAM_WOOD);
    }
    const topY = y0 + tiers * tierH;
    if (lid) {
      room.box(cx, topY + 0.06, cz, radius * 1.52, 0.12, radius * 1.52, SEIRO_BAMBOO[1]);
      room.box(cx, topY + 0.18, cz, 0.34, 0.12, 0.14, BEAM_WOOD); // lid handle
    } else {
      // Open top filled with freshly steamed brown & white manju buns!
      for (let b = 0; b < 5; b++) {
        const a = (b / 5) * PI * 2;
        room.box(cx + Math.cos(a) * radius * 0.40, topY + 0.06, cz + Math.sin(a) * radius * 0.40, 0.24, 0.16, 0.24, b % 2 === 0 ? MANJU_BROWN : MANJU_WHITE, { emit: 0.16 });
      }
    }
    if (emitSteam) {
      room.steam.push({ x: cx, y: topY + 0.24, z: cz, rad: 0.56, intensity: 0.85 });
      // Sculpted soft white voxel steam puffs billowing upward (matching blueprint!)
      for (let p = 0; p < 7; p++) {
        const a = (p / 7) * PI * 2;
        const r = 0.22 + (p % 3) * 0.18;
        room.box(cx + Math.cos(a) * r, topY + 0.42 + p * 0.22, cz + Math.sin(a) * r, 0.42 + (p % 2) * 0.16, 0.36, 0.42 + (p % 2) * 0.16, '#f8fbff', { emit: 0.42 });
      }
    }
  }

  // Tray of 15 Glossy Onsen Manju Buns (5×3 grid)
  function buildManjuTray(room, cx, y0, cz, bunHex) {
    room.box(cx, y0 + 0.05, cz, 1.85, 0.10, 1.25, CEDAR_DARK);
    room.box(cx, y0 + 0.10, cz, 1.72, 0.04, 1.12, '#e8cfa0');
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 5; c++) {
        room.box(cx - 0.64 + c * 0.32, y0 + 0.20, cz - 0.34 + r * 0.34, 0.22, 0.15, 0.22, bunHex, { emit: 0.18 });
      }
    }
  }

  // Glowing Oval Chochin Lantern
  function buildChochin(room, x, y, z, bodyHex = '#fff4d4', bandHex = CRIMSON, scale = 1.0) {
    room.box(x, y + 0.44 * scale, z, 0.04, 0.32 * scale, 0.04, '#221a16');
    room.box(x, y + 0.30 * scale, z, 0.28 * scale, 0.08 * scale, 0.28 * scale, '#1c1818');
    room.box(x, y - 0.30 * scale, z, 0.26 * scale, 0.08 * scale, 0.26 * scale, '#1c1818');
    room.box(x, y, z, 0.48 * scale, 0.54 * scale, 0.48 * scale, bodyHex, { emit: 0.96 });
    room.box(x, y, z + 0.25 * scale, 0.16 * scale, 0.32 * scale, 0.04, bandHex, { emit: 0.35 });
  }

  // Tatami Mat Grid helper
  function buildTatamiZone(room, x0, x1, z0, z1, y, nx, nz) {
    const tw = (x1 - x0) / nx, td = (z1 - z0) / nz;
    for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) {
      const mx = x0 + (i + 0.5) * tw, mz = z0 + (j + 0.5) * td;
      room.box(mx, y, mz, tw - 0.06, 0.14, td - 0.06, pick(TATAMI, i + j * 2));
      room.box(mx, y + 0.02, mz - td * 0.48, tw - 0.04, 0.12, 0.08, '#283444');
      room.box(mx, y + 0.02, mz + td * 0.48, tw - 0.04, 0.12, 0.08, '#283444');
    }
  }

  // =========================================================================
  // MAIN 2-STORY STEAMING ONSEN MANJU BAKERY & TEA HOUSE BUILDER
  // =========================================================================
  function build(building) {
    const W = 13.4, D = 12.2, H_TOTAL = 15.8;
    const title = '湯けむり温泉饅頭本舗';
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

    const Y0 = 0.0, Y1 = 0.36, Y2 = 5.1, Y_TOP = 9.9;

    // -----------------------------------------------------------------------
    // 1. DIORAMA PLINTH & L-SHAPED SNOWY ONSEN COBBLESTONE STREET
    // -----------------------------------------------------------------------
    room.box(0.2, Y0 - 0.30, 0.4, 24.8, 0.60, 23.0, '#6a6864');
    // Front snowy cobblestone lane (z ∈ [+7.8, +11.2])
    for (let j = 0; j < 5; j++) {
      for (let i = 0; i < 34; i++) {
        const cx = -11.6 + (i + 0.5) * 0.68;
        const cz = 7.8 + (j + 0.5) * 0.64;
        const snow = hash(i, j, 5) > 0.62 || (j === 0 && i % 2 === 0);
        room.box(cx, Y0 + 0.07, cz, 0.62, 0.16, 0.58, snow ? pick(SNOW_COLS, i + j) : pick(COBBLE_COLS, i * 3 + j));
      }
    }
    // Right snowy walk & snow-dusted wooden resting bench!
    room.box(9.8, Y0 + 0.12, 8.8, 4.6, 0.18, 2.8, SNOW_COLS[0]);
    room.box(8.8, Y0 + 0.62, 8.2, 3.6, 0.16, 0.96, WOOD_WARM);
    room.box(7.4, Y0 + 0.32, 8.2, 0.18, 0.54, 0.78, CEDAR_DARK);
    room.box(10.2, Y0 + 0.32, 8.2, 0.18, 0.54, 0.78, CEDAR_DARK);
    room.box(7.6, Y0 + 0.74, 8.2, 0.95, 0.10, 0.84, SNOW_COLS[0]);
    // Low outdoor tasting table with hot tea & manju tray + corner wooden lantern!
    room.box(4.2, Y0 + 0.56, 8.8, 2.4, 0.12, 0.88, WOOD_WARM);
    room.box(3.3, Y0 + 0.28, 8.8, 0.14, 0.48, 0.68, CEDAR_DARK);
    room.box(5.1, Y0 + 0.28, 8.8, 0.14, 0.48, 0.68, CEDAR_DARK);
    room.box(3.6, Y0 + 0.68, 8.8, 0.64, 0.06, 0.52, CEDAR_DARK);
    room.box(3.5, Y0 + 0.76, 8.8, 0.18, 0.14, 0.18, MANJU_BROWN);
    room.box(3.8, Y0 + 0.76, 8.8, 0.18, 0.14, 0.18, MANJU_MATCHA);
    room.box(4.6, Y0 + 0.74, 8.8, 0.22, 0.22, 0.22, '#4a7a42'); // teacup
    // Glowing standing wooden lantern at front corner
    room.box(1.8, Y0 + 0.76, 9.2, 0.72, 1.24, 0.72, '#ffe496', { emit: 0.94 });
    room.box(1.8, Y0 + 1.44, 9.2, 0.84, 0.14, 0.84, SNOW_COLS[0]);

    // -----------------------------------------------------------------------
    // 2. FRONT-LEFT ENTRANCE (温泉マーク暖簾・格子戸・雪瓦庇・看板・提灯) & STEAMING STALL
    // -----------------------------------------------------------------------
    room.box(-8.0, Y1 + 2.2, 7.2, 6.8, 4.4, 0.22, CEDAR_DARK);
    for (let i = 0; i < 16; i++) {
      room.box(-11.0 + i * 0.38, Y1 + 1.45, 7.36, 0.08, 2.6, 0.10, BEAM_WOOD);
    }
    // Warm Brown 3-Panel Noren Curtain with White Onsen Mark (♨)
    for (let n = 0; n < 3; n++) {
      room.box(-10.0 + n * 1.95, Y1 + 2.65, 7.50, 1.78, 1.55, 0.07, '#7c4c30');
    }
    room.box(-8.05, Y1 + 2.65, 7.56, 0.72, 0.72, 0.04, '#faf4e6', { emit: 0.25 });
    // Snow-laden front tiled eaves + carved wooden signboard ("湯けむり温泉饅頭本舗")
    for (let k = 0; k < 5; k++) {
      const t = k / 4;
      room.box(-8.0, Y1 + 4.25 - t * 0.44, 7.45 + t * 1.05, 7.6, 0.16, 0.28, pick(TILE_DARK, k));
      if (k < 4) room.box(-8.0, Y1 + 4.38 - t * 0.44, 7.48 + t * 1.05, 7.4, 0.12, 0.26, pick(SNOW_COLS, k));
    }
    room.box(-8.0, Y1 + 4.88, 7.72, 5.4, 1.02, 0.20, '#8e623a');
    room.box(-8.0, Y1 + 4.88, 7.83, 4.9, 0.72, 0.06, '#e4cba0');
    for (let c = 0; c < 9; c++) {
      room.box(-10.0 + c * 0.50, Y1 + 4.88, 7.87, 0.26, 0.42, 0.04, '#1e1612');
    }
    // 2 Glowing Chochin Lanterns flanking entrance!
    buildChochin(room, -11.2, Y1 + 3.05, 8.2, '#ff6828', '#fff4d4', 1.05);
    buildChochin(room,  -4.8, Y1 + 3.05, 8.2, '#fff4d4', CRIMSON,   1.05);
    addLamp(room, -8.0, Y1 + 3.2, 8.8, 10.0, 0.68, [1.0, 0.72, 0.36]);

    // --- FRONT-CENTER STEAMING MANJU STALL WITH 5 TALL BAMBOO SEIRO STEAMERS! ---
    room.box(-1.6, Y1 + 0.68, 7.2, 6.2, 1.32, 1.65, WOOD_WARM);
    room.box(-1.6, Y1 + 1.36, 7.2, 6.4, 0.14, 1.78, '#989a9c'); // brushed metal steamer basin top
    for (let b = 0; b < 14; b++) {
      room.box(-4.4 + b * 0.44, Y1 + 0.68, 8.05, 0.08, 1.24, 0.06, CEDAR_DARK);
    }
    buildSeiroStack(room, -3.4, Y1 + 1.44, 6.9, 3, 0.64, false, true);
    buildSeiroStack(room, -2.1, Y1 + 1.44, 7.5, 2, 0.60, false, false);
    buildSeiroStack(room, -0.4, Y1 + 1.44, 7.0, 5, 0.68, true,  true);
    buildSeiroStack(room,  0.8, Y1 + 1.44, 7.4, 4, 0.64, true,  true);
    buildSeiroStack(room,  1.9, Y1 + 1.44, 6.9, 3, 0.58, true,  false);

    // -----------------------------------------------------------------------
    // 3. 1F STEAMING BAKERY: TRIPLE KAMADO STOVE, MANJU WORKBENCH, SHOWCASE & SHELVES
    // -----------------------------------------------------------------------
    // Warm Hinoki plank floor (x ∈ [-11.0, +10.2], z ∈ [-9.6, +7.2])
    for (let p = 0; p < 20; p++) {
      room.box(-10.5 + p * 1.06, Y1, -1.2, 1.02, 0.18, 16.8, pick(HINOKI, p));
    }
    // Left & Back Walls
    room.box(-11.0, Y1 + 4.4, -1.2, 0.24, 8.8, 17.0, PLASTER, { layer: 'west' });
    room.box( -0.4, Y1 + 4.8, -9.6, 21.6, 9.6, 0.24, PLASTER, { layer: 'north' });
    room.box( 10.2, Y1 + 4.2, -1.2, 0.24, 8.4, 17.0, PLASTER);

    // --- TRIPLE BRICK-AND-PLASTER KAMADO STOVE (三連竈門 + 炎2 + 大せいろ3基!) ---
    room.box(-9.2, Y1 + 1.15, -2.0, 3.2, 2.20, 7.6, '#d6cbb8');
    room.box(-9.2, Y1 + 2.28, -2.0, 3.3, 0.16, 7.8, '#8a847c');
    // 2 Arched Brick Fireboxes with Roaring Animated Wood Fires!
    for (const fz of [-0.2, -3.4]) {
      room.box(-7.56, Y1 + 0.72, fz, 0.28, 1.18, 1.45, '#7e4838');
      room.box(-7.48, Y1 + 0.64, fz, 0.22, 0.88, 1.05, EMBER_HOT, { emit: 0.96 });
      room.fires.push({ x: -7.40, y: Y1 + 0.62, z: fz, scale: 0.62 });
    }
    // 3 Towering Bamboo Seiro Steamer Stacks on top of the Kamado Stove!
    buildSeiroStack(room, -9.2, Y1 + 2.38,  0.6, 4, 0.78, true, true);
    buildSeiroStack(room, -9.2, Y1 + 2.38, -2.0, 5, 0.82, true, true);
    buildSeiroStack(room, -9.2, Y1 + 2.38, -4.6, 5, 0.80, true, false);
    // Grey Plaster Exhaust Flue Hood overhead
    room.box(-9.2, Y1 + 5.35, -2.0, 3.0, 0.85, 7.4, '#c4beb2');
    addLamp(room, -6.2, Y1 + 2.4, -1.8, 14.0, 1.05, [1.0, 0.62, 0.24]);

    // --- CENTER PASTRY WORKBENCH WITH ANKO BOWLS & 45 FRESH MANJU BUNS! ---
    room.box(-2.2, Y1 + 1.18, -0.8, 6.2, 0.18, 2.85, WOOD_WARM);
    room.box(-2.2, Y1 + 0.44, -0.8, 5.8, 0.12, 2.45, BEAM_WOOD);
    for (const [lx, lz] of [[-5.0, -2.0], [0.6, -2.0], [-5.0, 0.4], [0.6, 0.4]]) {
      room.box(lx, Y1 + 0.62, lz, 0.20, 1.12, 0.20, CEDAR_DARK);
    }
    // 3 Lacquered Trays packed with 45 Glossy Brown-Sugar, White, & Matcha Manju Buns!
    buildManjuTray(room, -4.1, Y1 + 1.28, -0.1, MANJU_BROWN);
    buildManjuTray(room, -2.1, Y1 + 1.28, -0.1, MANJU_WHITE);
    buildManjuTray(room, -0.1, Y1 + 1.28, -0.1, MANJU_MATCHA);
    // 2 Bowls of Glossy Red-Bean Anko Paste (餡子鉢) + Wooden Rolling Pin
    for (const [ax, az] of [[-4.4, -1.5], [-0.4, -1.5]]) {
      room.box(ax, Y1 + 1.44, az, 0.72, 0.34, 0.72, '#3a2c26');
      room.box(ax, Y1 + 1.56, az, 0.56, 0.14, 0.56, ANKO_RED, { emit: 0.12 });
    }
    room.box(-2.4, Y1 + 1.38, -1.5, 1.45, 0.14, 0.14, '#e0c080', { yaw: 0.22 });

    // --- ILLUMINATED 2-TIER GLASS MANJU DISPLAY SHOWCASE (焼きたて饅頭ショーケース) ---
    room.box(3.4, Y1 + 0.66, 3.8, 4.8, 1.20, 1.75, WOOD_WARM);
    room.box(3.4, Y1 + 1.66, 3.8, 4.7, 0.96, 1.65, '#ffeaad', { emit: 0.44 });
    room.box(3.4, Y1 + 2.16, 3.8, 4.8, 0.08, 1.72, BEAM_WOOD);
    for (let tier = 0; tier < 2; tier++) {
      const ty = Y1 + 1.32 + tier * 0.36;
      const tz = 4.18 - tier * 0.68;
      for (let m = 0; m < 18; m++) {
        const mx = 1.3 + m * 0.25;
        const bCol = m < 6 ? MANJU_BROWN : (m < 12 ? MANJU_WHITE : MANJU_MATCHA);
        room.box(mx, ty + 0.08, tz, 0.18, 0.14, 0.18, bCol, { emit: 0.24 });
      }
    }

    // --- TALL REAR SOUVENIR GIFT-BOX WALL (お土産温泉饅頭木箱棚) ---
    room.box(3.6, Y1 + 2.25, -4.6, 5.4, 4.3, 0.92, WOOD_WARM);
    for (let t = 0; t < 4; t++) {
      const sy = Y1 + 0.85 + t * 0.96;
      room.box(3.6, sy, -4.5, 5.2, 0.10, 0.86, BEAM_WOOD);
      for (let b = 0; b < 6; b++) {
        const bx = 1.4 + b * 0.88;
        room.box(bx, sy + 0.32, -4.4, 0.72, 0.50, 0.60, b % 2 === 0 ? '#f0d8a8' : '#e4c288');
        room.box(bx, sy + 0.32, -4.08, 0.14, 0.50, 0.05, CRIMSON);
      }
    }

    // --- RIGHT-SIDE WOODEN STAIRCASE CLIMBING TO 2F TEAROOM ---
    for (let s = 0; s < 10; s++) {
      const t = s / 9;
      room.box(8.8, Y1 + 0.24 + t * (Y2 - Y1 - 0.18), 3.6 - t * 6.8, 2.05, 0.22, 0.62, pick(HINOKI, s));
    }
    room.box(7.72, Y1 + 2.85, 0.2, 0.14, 0.14, 7.6, CEDAR_DARK, { pitch: 0.58 });
    // Hanging Wooden Calligraphy Plaque on Right Stairwell Wall
    room.box(10.02, Y1 + 5.8, -0.4, 0.10, 1.45, 0.96, '#c89a5e');
    room.box( 9.96, Y1 + 5.8, -0.4, 0.06, 1.05, 0.66, '#f6efe0');

    addLamp(room, -1.8, Y1 + 3.4, 1.2, 16.0, 0.96, [1.0, 0.82, 0.46]);
    addLamp(room,  3.6, Y1 + 3.2, 3.8, 14.0, 0.92, [1.0, 0.84, 0.48]);

    // -----------------------------------------------------------------------
    // 4. 2F STEPPED-BACK SUNLIT TATAMI TASTING SALON (湯上がり饅頭茶寮)
    //    Located cleanly on x ∈ [-6.2, +7.2], z ∈ [-9.6, +0.2], y = Y2
    // -----------------------------------------------------------------------
    buildTatamiZone(room, -6.2, 7.2, -9.6, 0.2, Y2, 6, 4);
    // 2F Back & Left Walls with Wide Glowing Kumiko Shoji Lattice Windows!
    room.box(-6.2, Y2 + 2.4, -4.7, 0.24, 4.8, 10.0, PLASTER, { layer: 'west' });
    room.box( 7.2, Y2 + 2.4, -4.7, 0.24, 4.8, 10.0, PLASTER);
    // Glowing Back Shoji Windows (Left & Right Bays)
    for (const wx of [-3.2, 3.8]) {
      room.box(wx, Y2 + 2.55, -9.46, 4.6, 2.65, 0.12, '#fff0c4', { emit: 0.68, layer: 'north' });
      for (let v = 0; v < 8; v++) {
        room.box(wx - 2.1 + v * 0.60, Y2 + 2.55, -9.38, 0.06, 2.65, 0.06, CEDAR_DARK, { layer: 'north' });
      }
      for (let h = 0; h < 5; h++) {
        room.box(wx, Y2 + 1.40 + h * 0.56, -9.38, 4.6, 0.06, 0.06, CEDAR_DARK, { layer: 'north' });
      }
    }

    // 4 Low Wooden Tea Tables with Red Zabuton, Bamboo Manju Baskets & Steaming Teapots!
    const tables = [[-3.6, -3.4], [0.2, -6.4], [1.4, -2.2], [4.6, -4.6]];
    for (let i = 0; i < tables.length; i++) {
      const [tx, tz] = tables[i];
      room.box(tx, Y2 + 0.56, tz, 1.95, 0.12, 1.30, WOOD_WARM);
      for (const [dx, dz] of [[-0.82, -0.50], [0.82, -0.50], [-0.82, 0.50], [0.82, 0.50]]) {
        room.box(tx + dx, Y2 + 0.30, tz + dz, 0.12, 0.46, 0.12, CEDAR_DARK);
      }
      // Round bamboo manju basket + buns
      room.box(tx - 0.34, Y2 + 0.72, tz, 0.68, 0.20, 0.68, SEIRO_BAMBOO[0]);
      room.box(tx - 0.42, Y2 + 0.84, tz, 0.18, 0.14, 0.18, MANJU_BROWN);
      room.box(tx - 0.24, Y2 + 0.84, tz, 0.18, 0.14, 0.18, MANJU_WHITE);
      // Ceramic Teapot + Steam!
      room.box(tx + 0.44, Y2 + 0.74, tz, 0.34, 0.28, 0.34, '#6e6864');
      if (i % 2 === 0) room.steam.push({ x: tx + 0.44, y: Y2 + 0.94, z: tz, rad: 0.22, intensity: 0.48 });
      // Red Zabuton Cushions
      room.box(tx - 0.4, Y2 + 0.18, tz + 1.12, 0.96, 0.14, 0.96, CRIMSON);
      room.box(tx + 0.4, Y2 + 0.18, tz - 1.12, 0.96, 0.14, 0.96, CRIMSON);
    }
    // 3 Glowing Hanging Paper Lanterns in 2F Tearoom!
    buildChochin(room, -5.2, Y2 + 3.45, -1.0, '#fff4cc', CRIMSON, 0.88);
    buildChochin(room,  0.4, Y2 + 3.75, -7.2, '#fff4cc', CRIMSON, 0.88);
    buildChochin(room,  6.0, Y2 + 3.45, -1.0, '#fff4cc', CRIMSON, 0.88);
    addLamp(room,  0.4, Y2 + 3.2, -4.4, 16.0, 1.02, [1.0, 0.86, 0.52]);

    // -----------------------------------------------------------------------
    // 5. SNOW-DUSTED LEFT SLOPED ROOF & 2F OPEN CUTAWAY GABLE TRUSSES
    // -----------------------------------------------------------------------
    // Left machiya sloped roof over entrance & kamado wing
    for (let k = 0; k < 10; k++) {
      const t = k / 9;
      const rx = -11.4 + t * 5.2;
      const ry = Y2 - 0.1 + t * 2.5;
      room.box(rx, ry, 2.2, 0.62, 0.18, 10.6, pick(TILE_DARK, k));
      if (k < 8) room.box(rx, ry + 0.14, 2.2, 0.56, 0.12, 10.2, pick(SNOW_COLS, k));
    }
    // 2F Open Cutaway Timber Gable Roof Rim (100% sunlit open top!)
    room.box(0.5, Y_TOP + 1.45, -9.5, 14.0, 0.32, 0.46, CEDAR_DARK, { layer: 'north' });
    room.box(0.5, Y_TOP + 1.70, -9.5, 13.8, 0.16, 0.38, SNOW_COLS[0], { layer: 'north' });
    for (const rx of [-6.2, -1.6, 2.8, 7.2]) {
      room.box(rx, Y_TOP + 0.72, -4.7, 0.24, 0.24, 10.2, BEAM_WOOD, { pitch: 0.14 });
      room.box(rx, Y_TOP + 0.90, -4.7, 0.18, 0.10, 9.8, SNOW_COLS[0], { pitch: 0.14 });
    }
    room.box(0.5, Y_TOP + 0.05, 0.2, 13.6, 0.24, 0.24, CEDAR_DARK);

    // -----------------------------------------------------------------------
    // 6. LIVELY BAKERS & YUKATA GUESTS (職人2名・浴衣客4名 = 計6名!)
    // -----------------------------------------------------------------------
    // 1F Steamer Stall Apprentice & Master Manju Baker
    addPerson(room, -2.6, Y1 + 0.16,  5.4,  0.15, 'baker', '#ebe4d6', '#3a4658', 'idle', 8);
    addPerson(room, -0.4, Y1 + 0.16, -2.8,  0.10, 'baker', '#2c425e', '#d8b068', 'idle', 6);
    // 2F Yukata Onsen Guests enjoying Steaming Manju & Tea!
    addPerson(room, -3.6, Y2 + 0.16, -4.6,  0.20, 'guest', '#8c4896', '#f4cc58', 'idle', 5);
    addPerson(room,  0.8, Y2 + 0.16, -3.4,  0.15, 'guest', '#468452', '#e8a454', 'idle', 2);
    addPerson(room,  2.2, Y2 + 0.16, -1.2, -2.80, 'guest', '#6c5296', '#f6d468', 'idle', 4);
    addPerson(room,  4.6, Y2 + 0.16, -5.8,  0.10, 'guest', '#d4627c', '#f8dc74', 'idle', 11);

    // Warm Sunlit Winter Bounce Lights
    addLamp(room,  8.0, 14.5,  9.5, 32.0, 0.74, [1.0, 0.94, 0.86]);
    addLamp(room, -7.5, 13.0, 10.5, 28.0, 0.64, [0.96, 0.94, 1.0]);

    const exitDoorBox = { min: [-10.2, 0, 7.2], max: [-5.6, 3.6, 11.2] };
    const spec = { title, w: W, d: D, floors: 2, fh: 4.6, theme: 'machiya' };
    return { room, bounds: { w: W, h: H_TOTAL, d: D }, exitDoorBox, spec };
  }

  H.InteriorManju = { build };
})();
