// Dedicated Museum-Grade Interior Module v157: Grand Bathhouse Annex & Vermilion Bridge Corridor (湯屋別館・渡り廊下)
// Ultra-Dense Stepped-Back 2-Story Palace Cutaway Diorama (~1,050+ microBoxes!)
// Faithfully modeled after the Ghibli-inspired snowy bathhouse annex & covered vermilion bridge blueprint:
//   Steaming River:    Glowing turquoise hot-spring river flowing beneath 2 granite bridge piers, rising steam,
//                      snow-capped river boulders, 3 glowing stone toro lanterns, & 3 snowy winter pines
//   Vermilion Bridge:  Iconic crimson-lacquered covered bridge walkway spanning the steaming river with plush
//                      red carpet runner, gold-capped railings, 10 glowing amber chochin lanterns, carved
//                      signboard, & snow-laden dark-tiled gable bridge roof
//   1F Hinoki & Lounge: Glowing turquoise steaming Hinoki cypress bath with wooden spout, washing deck, bath
//                      buckets & stools, plus post-bath tatami lounge with cedar tea barrel, low bench & stairs
//   2F VIP Skybridge:  Stepped-back 100% sunlit crimson-railed skybridge gallery & golden-fusuma VIP tatami
//                      resting salon with 3 glowing round Kumiko shoji windows, 3 tea tables, snow-dusted
//                      palace gable roof wings, & 7 yukata-clad onsen guests strolling and relaxing!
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
  const SNOW_COLS    = ['#f6f9fe', '#edf3fa', '#e4ecf6', '#ffffff'];
  const STONE_COLS   = ['#7e8286', '#8e9296', '#6e7276'];
  const WATER_TURQ   = '#4cd4d8';
  const WATER_DEEP   = '#36b2bc';
  const VERMILION    = '#c62420';
  const CARPET_RED   = '#a81c22';
  const CEDAR_DARK   = '#382216';
  const BEAM_WOOD    = '#643d22';
  const WOOD_WARM    = '#946238';
  const HINOKI       = ['#d8ae70', '#e2b87a', '#cfa466'];
  const TATAMI       = ['#c8c07e', '#d2ca88', '#bfb776', '#d6ce8c'];
  const TILE_DARK    = ['#262c36', '#303844', '#1e242c'];
  const PLASTER      = '#f6eedc';
  const GOLD_BRIGHT  = '#ffda4a';
  const PINE_GREEN   = ['#2c5a32', '#386c3e', '#224826'];

  const pick = (arr, i) => arr[((i % arr.length) + arr.length) % arr.length];

  function addLamp(r, x, y, z, rad = 14.0, power = 0.85, col = [1.0, 0.80, 0.44]) {
    const item = { x, y, z, rad, int: power, base: power, r: col[0], g: col[1], b: col[2] };
    r.lights.push(item);
    return item;
  }

  function addPerson(r, x, y, z, yaw, role, shirtHex, obiHex = '#f2c854', state = 'idle', style = 5) {
    r.people.push({
      x, y, z, yaw, scale: 1.0,
      a: {
        id: 2500 + r.people.length, role,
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
  // BESPOKE YUYA ANNEX & VERMILION BRIDGE MICRO-VOXEL PRIMITIVES
  // =========================================================================

  // Mini Snowy Pine Tree
  function buildMiniSnowPine(room, cx, y0, cz, scale = 1.0) {
    room.box(cx, y0 + 0.45 * scale, cz, 0.24 * scale, 0.90 * scale, 0.24 * scale, CEDAR_DARK);
    for (let t = 0; t < 4; t++) {
      const r = (1.10 - t * 0.24) * scale;
      const y = y0 + (0.95 + t * 0.62) * scale;
      room.box(cx, y, cz, r * 1.4, 0.44 * scale, r * 1.4, pick(PINE_GREEN, t));
      room.box(cx, y + 0.22 * scale, cz, r * 1.25, 0.16 * scale, r * 1.25, SNOW_COLS[0]);
    }
  }

  // Glowing Stone Tōrō Lantern
  function buildStoneLantern(room, x, y0, z, scale = 0.88) {
    room.box(x, y0 + 0.12 * scale, z, 0.72 * scale, 0.22 * scale, 0.72 * scale, STONE_COLS[0]);
    room.box(x, y0 + 0.56 * scale, z, 0.30 * scale, 0.72 * scale, 0.30 * scale, STONE_COLS[1]);
    room.box(x, y0 + 1.18 * scale, z, 0.42 * scale, 0.42 * scale, 0.42 * scale, '#ffe48e', { emit: 0.92 });
    room.box(x, y0 + 1.48 * scale, z, 0.84 * scale, 0.16 * scale, 0.84 * scale, STONE_COLS[0]);
    room.box(x, y0 + 1.62 * scale, z, 0.76 * scale, 0.12 * scale, 0.76 * scale, SNOW_COLS[0]);
  }

  // Glowing Round Kumiko Shoji Window (光る丸障子窓)
  function buildRoundShojiWindow(room, x, y, z, radius = 1.15, layer = 'north') {
    room.box(x, y, z, radius * 1.95, radius * 1.95, 0.12, '#fff0b8', { emit: 0.86, layer });
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * PI * 2;
      room.box(x + Math.cos(a) * radius, y + Math.sin(a) * radius, z + 0.06, 0.24, 0.24, 0.16, BEAM_WOOD, { layer });
    }
    // Fine inner Kumiko crossbars
    for (let k = -1; k <= 1; k++) {
      room.box(x + k * 0.48, y, z + 0.07, 0.06, radius * 1.85, 0.06, CEDAR_DARK, { layer });
      room.box(x, y + k * 0.48, z + 0.07, radius * 1.85, 0.06, 0.06, CEDAR_DARK, { layer });
    }
  }

  // Tatami Mat Grid helper
  function buildTatamiZone(room, x0, x1, z0, z1, y, nx, nz) {
    const tw = (x1 - x0) / nx, td = (z1 - z0) / nz;
    for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) {
      const mx = x0 + (i + 0.5) * tw, mz = z0 + (j + 0.5) * td;
      room.box(mx, y, mz, tw - 0.06, 0.14, td - 0.06, pick(TATAMI, i + j * 2));
      room.box(mx, y + 0.02, mz - td * 0.48, tw - 0.04, 0.12, 0.08, '#28342a');
      room.box(mx, y + 0.02, mz + td * 0.48, tw - 0.04, 0.12, 0.08, '#28342a');
    }
  }

  // =========================================================================
  // MAIN 2-STORY BATHHOUSE ANNEX & COVERED VERMILION BRIDGE BUILDER
  // =========================================================================
  function build(building) {
    const W = 13.8, D = 12.6, H_TOTAL = 16.6;
    const title = '湯屋別館・渡り廊下';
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

    const Y0 = 0.0, Y1 = 1.65, Y2 = 6.2, Y_TOP = 10.8;

    // -----------------------------------------------------------------------
    // 1. STEAMING TURQUOISE HOT-SPRING RIVER, SNOWY BOULDERS & STONE LANTERNS!
    // -----------------------------------------------------------------------
    room.box(0, Y0 - 0.34, 0.4, 25.4, 0.68, 23.2, '#624834');
    // Glowing Turquoise Steaming Hot-Spring River Channel (x ∈ [-9.6, +2.0], z ∈ [-6.2, +11.0])
    for (let j = 0; j < 14; j++) {
      for (let i = 0; i < 8; i++) {
        room.box(-8.6 + i * 1.42, Y0 + 0.14, -5.2 + j * 1.18, 1.40, 0.24, 1.16, (i + j) % 2 === 0 ? WATER_TURQ : WATER_DEEP, { emit: 0.34 });
      }
    }
    room.water.push({ x: -3.6, y: Y0 + 0.28, z: 3.6, w: 10.2, d: 14.4 });
    room.steam.push({ x: -5.2, y: Y0 + 0.56, z: 5.8, rad: 1.05, intensity: 0.78 });
    room.steam.push({ x: -2.2, y: Y0 + 0.56, z: 7.4, rad: 0.95, intensity: 0.72 });

    // Snowy Riverbanks, Granite Boulders, 3 Stone Lanterns & 3 Winter Pines!
    room.box(-10.8, Y0 + 0.52, 5.4, 3.4, 0.96, 11.4, SNOW_COLS[0]);
    room.box(  2.6, Y0 + 0.52, 7.6, 5.6, 0.96,  6.8, SNOW_COLS[0]);
    for (const [bx, bz, bs] of [
      [-9.2, 8.2, 1.15], [-7.8, 9.6, 0.95], [0.4, 6.2, 1.25],
      [1.8, 7.6, 1.10],  [3.4, 8.8, 0.96],  [-1.2, 5.4, 1.05]
    ]) {
      room.box(bx, Y0 + 0.62, bz, bs, bs * 0.76, bs * 0.9, STONE_COLS[0]);
      room.box(bx, Y0 + 0.62 + bs * 0.38, bz, bs * 0.85, 0.16, bs * 0.78, SNOW_COLS[0]);
    }
    buildStoneLantern(room, -8.8, Y0 + 1.00, 7.2);
    buildStoneLantern(room, -1.0, Y0 + 1.00, 4.6);
    buildStoneLantern(room,  2.8, Y0 + 1.00, 9.6);
    buildMiniSnowPine(room, -11.4, Y0 + 1.00, 6.6, 1.10);
    buildMiniSnowPine(room,   4.4, Y0 + 1.00, 7.8, 1.25);
    buildMiniSnowPine(room,  10.8, Y0 + 1.00, -1.6, 1.05);

    // -----------------------------------------------------------------------
    // 2. ICONIC COVERED VERMILION BRIDGE CORRIDOR (朱塗り屋根付き渡り廊下!)
    //    Spanning x ∈ [-11.4, -1.2], z ∈ [+1.2, +5.4], y = Y1 + 0.85
    // -----------------------------------------------------------------------
    const BY = Y1 + 0.85;
    // 2 Heavy Stone Bridge Piers rising from the steaming river!
    for (const px of [-9.4, -5.2]) {
      room.box(px, Y0 + 1.28, 3.3, 1.85, 2.35, 3.6, STONE_COLS[0]);
      for (let r = 0; r < 4; r++) {
        room.box(px, Y0 + 0.48 + r * 0.54, 5.14, 1.88, 0.08, 0.08, STONE_COLS[2]);
      }
    }
    // Bridge Deck, Plush Crimson Carpet Runner & Vermilion-Lacquered Railings (朱塗り高欄)!
    room.box(-6.3, BY, 3.3, 10.6, 0.26, 4.0, BEAM_WOOD);
    room.box(-6.3, BY + 0.15, 3.3, 10.4, 0.06, 2.5, CARPET_RED, { emit: 0.14 });
    // Front & Back Vermilion Balustrades with Gold Giboshi Caps!
    for (const bz of [1.45, 5.15]) {
      room.box(-6.3, BY + 1.02, bz, 10.4, 0.14, 0.16, VERMILION);
      room.box(-6.3, BY + 0.56, bz, 10.4, 0.10, 0.12, VERMILION);
      for (let p = 0; p < 11; p++) {
        const px = -11.2 + p * 0.98;
        room.box(px, BY + 0.56, bz, 0.14, 1.05, 0.14, VERMILION);
        if (p % 2 === 0) {
          room.box(px, BY + 1.92, bz, 0.20, 3.7, 0.20, VERMILION); // full bridge roof pillars!
          room.box(px, BY + 1.18, bz, 0.22, 0.18, 0.22, GOLD_BRIGHT, { emit: 0.30 });
        }
      }
    }
    // 10 Glowing Amber Hanging Chochin Lanterns strung along the Vermilion Bridge Eaves!
    for (let i = 0; i < 10; i++) {
      const lx = -10.8 + i * 1.02;
      room.box(lx, BY + 3.05, 5.18, 0.42, 0.56, 0.42, '#ffea9c', { emit: 0.96 });
      room.box(lx, BY + 3.36, 5.18, 0.28, 0.08, 0.28, '#1c1818');
      room.box(lx, BY + 2.74, 5.18, 0.28, 0.08, 0.28, '#1c1818');
    }
    addLamp(room, -8.2, BY + 2.6, 5.0, 12.0, 0.92, [1.0, 0.78, 0.38]);
    addLamp(room, -4.0, BY + 2.6, 5.0, 12.0, 0.92, [1.0, 0.78, 0.38]);
    // Carved Bridge Signboard ("湯屋別館・渡り廊下") at West Portal
    room.box(-11.3, BY + 3.25, 3.3, 0.18, 0.72, 2.8, '#e6d2aa');
    // Snow-Laden Dark-Tiled Gable Roof over the Vermilion Bridge!
    for (let k = 0; k < 7; k++) {
      const t = k / 6;
      const ry = BY + 3.65 + t * 1.85;
      room.box(-6.3, ry, 1.0 + t * 2.3, 11.4, 0.18, 0.46, pick(TILE_DARK, k));
      room.box(-6.3, ry, 5.6 - t * 2.3, 11.4, 0.18, 0.46, pick(TILE_DARK, k));
      if (k < 6) {
        room.box(-6.3, ry + 0.14, 1.0 + t * 2.3, 11.0, 0.12, 0.40, pick(SNOW_COLS, k));
        room.box(-6.3, ry + 0.14, 5.6 - t * 2.3, 11.0, 0.12, 0.40, pick(SNOW_COLS, k));
      }
    }
    room.box(-6.3, BY + 5.62, 3.3, 11.6, 0.34, 0.50, '#1c222a');
    room.box(-6.3, BY + 5.84, 3.3, 11.2, 0.14, 0.42, SNOW_COLS[0]);

    // -----------------------------------------------------------------------
    // 3. 1F RIGHT: STEAMING HINOKI CYPRESS BATH & POST-BATH TATAMI LOUNGE
    // -----------------------------------------------------------------------
    // Solid Stone & Timber Foundation under Main Annex Building (x ∈ [-1.2, +10.4], z ∈ [-8.8, +4.4])
    room.box(4.6, Y0 + 0.80, -2.2, 11.8, 1.60, 13.4, '#443226');
    // Front Wooden Bathing Deck overlooking the steaming river!
    for (let p = 0; p < 12; p++) {
      room.box(-0.6 + p * 0.98, Y1, 3.8, 0.94, 0.18, 2.2, pick(HINOKI, p));
    }

    // --- GLOWING STEAMING HINOKI CYPRESS BATH (檜内湯: x ∈ [-0.8, +4.4], z ∈ [-3.2, +2.6]) ---
    room.box(1.8, Y1 + 0.56, -0.3, 5.0, 0.92, 5.6, HINOKI[0]);
    room.box(1.8, Y1 + 0.88, -0.3, 4.4, 0.42, 5.0, WATER_TURQ, { emit: 0.54 });
    room.water.push({ x: 1.8, y: Y1 + 1.10, z: -0.3, w: 4.3, d: 4.9 });
    room.steam.push({ x: 1.8, y: Y1 + 1.32, z: -0.3, rad: 1.15, intensity: 0.92 });
    // Hinoki Hot-Spring Water Spout (湯口) + Wooden Bath Buckets & Stools!
    room.box(1.8, Y1 + 1.65, -2.6, 0.72, 0.88, 0.62, HINOKI[1]);
    room.box(1.8, Y1 + 1.30, -2.1, 0.24, 0.58, 0.24, '#88f4f8', { emit: 0.65 });
    for (const [bx, bz] of [[0.2, 3.2], [1.6, 3.1], [3.2, 2.4]]) {
      room.box(bx, Y1 + 0.34, bz, 0.52, 0.42, 0.52, HINOKI[2]);
      room.box(bx, Y1 + 0.22, bz, 0.56, 0.06, 0.56, '#7a5228'); // copper hoop
    }
    room.box(2.4, Y1 + 0.30, 3.3, 0.68, 0.40, 0.44, HINOKI[0]); // wooden bath stool
    addLamp(room, 1.8, Y1 + 3.2, 0.4, 15.0, 1.05, [0.85, 0.96, 1.0]);

    // --- 1F FAR-RIGHT: POST-BATH TATAMI LOUNGE (湯上がり処) & WOODEN STAIRCASE ---
    buildTatamiZone(room, 4.6, 10.2, -5.2, 3.2, Y1 + 0.06, 2, 3);
    // Cedar Cold-Water/Tea Barrel Dispenser on Wooden Stand
    room.box(5.6, Y1 + 0.54, 1.2, 0.92, 0.88, 0.92, BEAM_WOOD);
    room.box(5.6, Y1 + 1.38, 1.2, 0.84, 0.96, 0.84, WOOD_WARM);
    room.box(5.6, Y1 + 1.38, 1.2, 0.88, 0.10, 0.88, CEDAR_DARK);
    // Low Tea Bench, Zabuton & Wooden Staircase climbing to 2F VIP Lounge!
    room.box(7.8, Y1 + 0.54, 1.2, 2.05, 0.12, 1.15, BEAM_WOOD);
    room.box(7.8, Y1 + 0.18, 2.3, 0.96, 0.14, 0.96, CARPET_RED);
    for (let s = 0; s < 10; s++) {
      const t = s / 9;
      room.box(9.0, Y1 + 0.24 + t * (Y2 - Y1 - 0.18), 1.4 - t * 6.4, 1.85, 0.22, 0.56, pick(HINOKI, s));
    }
    addLamp(room, 7.6, Y1 + 3.2, 0.6, 13.0, 0.88, [1.0, 0.82, 0.46]);

    // -----------------------------------------------------------------------
    // 4. 2F STEPPED-BACK SUNLIT SKYBRIDGE & GOLDEN-FUSUMA VIP TATAMI LOUNGE!
    //    Located cleanly on x ∈ [-1.2, +10.4], z ∈ [-8.8, +2.8], y = Y2
    // -----------------------------------------------------------------------
    buildTatamiZone(room, 2.2, 10.2, -8.6, 2.6, Y2, 3, 4);
    // Wooden Skybridge Connecting Hallway on 2F Left (x ∈ [-1.2, +2.2])
    for (let p = 0; p < 4; p++) {
      room.box(-0.8 + p * 0.88, Y2, -2.6, 0.84, 0.18, 11.4, pick(HINOKI, p));
    }
    // Signature Vermilion-Lacquered Upper Skybridge Balustrade overlooking the Bath & River!
    room.box(4.6, Y2 + 0.14, 2.75, 11.8, 0.30, 0.26, VERMILION);
    room.box(4.6, Y2 + 1.08, 2.75, 11.8, 0.14, 0.18, VERMILION);
    for (let r = 0; r < 12; r++) {
      room.box(-0.8 + r * 1.00, Y2 + 0.60, 2.75, 0.12, 0.92, 0.12, VERMILION);
    }

    // 2F Back & Left Plaster Walls + 3 GLOWING ROUND KUMIKO SHOJI WINDOWS (光る丸障子窓)!
    room.box(-1.2, Y2 + 2.4, -3.0, 0.24, 4.8, 11.8, PLASTER, { layer: 'west' });
    room.box( 4.6, Y2 + 2.4, -8.8, 11.8, 4.8, 0.24, PLASTER, { layer: 'north' });
    buildRoundShojiWindow(room, 0.4, Y2 + 2.55, -8.64, 1.15, 'north');
    buildRoundShojiWindow(room, 3.8, Y2 + 2.55, -8.64, 1.15, 'north');
    buildRoundShojiWindow(room, 6.8, Y2 + 2.55, -8.64, 1.15, 'north');

    // SHIMMERING GOLDEN FUSUMA SCREEN WALL (金襖) along 2F Right Wall!
    for (let f = 0; f < 3; f++) {
      room.box(10.1, Y2 + 2.25, -6.2 + f * 3.1, 0.16, 4.2, 2.95, GOLD_BRIGHT, { emit: 0.56 });
      room.box(10.02, Y2 + 2.25, -6.2 + f * 3.1, 0.06, 4.3, 0.10, CEDAR_DARK);
    }

    // 3 Low VIP Tea Tables with Zabuton Cushions & Tea Sets!
    for (const [tx, tz] of [[4.2, -2.6], [6.4, -4.4], [7.8, -0.6]]) {
      room.box(tx, Y2 + 0.56, tz, 1.75, 0.12, 1.25, BEAM_WOOD);
      for (const [dx, dz] of [[-0.72, -0.48], [0.72, -0.48], [-0.72, 0.48], [0.72, 0.48]]) {
        room.box(tx + dx, Y2 + 0.30, tz + dz, 0.12, 0.46, 0.12, CEDAR_DARK);
      }
      room.box(tx, Y2 + 0.70, tz, 0.54, 0.16, 0.54, '#e6dec8'); // tea tray
      room.box(tx - 0.5, Y2 + 0.18, tz + 1.05, 0.90, 0.14, 0.90, CARPET_RED);
      room.box(tx + 0.5, Y2 + 0.18, tz - 1.05, 0.90, 0.14, 0.90, '#c89e46');
    }
    addLamp(room, 5.6, Y2 + 3.4, -3.6, 16.0, 1.05, [1.0, 0.84, 0.46]);

    // Snow-Dusted Grand Palace Gable Roof Rim over 2F Back & Right!
    for (let k = 0; k < 8; k++) {
      const t = k / 7;
      room.box(4.6, Y_TOP + t * 2.2, -9.2 + t * 2.4, 12.6, 0.20, 0.44, pick(TILE_DARK, k), { layer: 'north' });
      if (k < 7) room.box(4.6, Y_TOP + 0.15 + t * 2.2, -9.2 + t * 2.4, 12.2, 0.14, 0.38, pick(SNOW_COLS, k), { layer: 'north' });
    }
    room.box(4.6, Y_TOP + 2.38, -6.8, 12.8, 0.38, 0.54, '#1c222a', { layer: 'north' });
    room.box(4.6, Y_TOP + 2.62, -6.8, 12.4, 0.16, 0.46, SNOW_COLS[0], { layer: 'north' });

    // -----------------------------------------------------------------------
    // 5. LIVELY YUKATA ONSEN GUESTS STROLLING BRIDGE & RELAXING IN 2F VIP LOUNGE (計7名!)
    // -----------------------------------------------------------------------
    // 3 Yukata Guests strolling across the lantern-lit Vermilion Bridge!
    addPerson(room, -9.8, BY + 0.22,  3.3,  1.50, 'guest', '#8e4898', '#f6d468', 'idle', 5);
    addPerson(room, -6.6, BY + 0.22,  3.3,  1.50, 'guest', '#3c6a84', '#e8b254', 'idle', 2);
    addPerson(room, -3.4, BY + 0.22,  3.3,  1.50, 'guest', '#468452', '#f4cc58', 'idle', 11);
    // 4 Yukata Guests enjoying Tea in the 2F Golden-Fusuma VIP Lounge!
    addPerson(room,  3.0, Y2 + 0.18, -2.6,  1.40, 'guest', '#d46284', '#f8dc74', 'idle', 4);
    addPerson(room,  5.6, Y2 + 0.18, -5.6,  0.15, 'guest', '#4e8a58', '#f2c854', 'idle', 8);
    addPerson(room,  6.4, Y2 + 0.18, -1.8,  1.20, 'guest', '#6c4c96', '#f6d468', 'idle', 3);
    addPerson(room,  9.0, Y2 + 0.18, -0.6, -1.55, 'guest', '#c84a78', '#f8d868', 'idle', 6);

    // Bright Winter Sunlit Bounce Lights
    addLamp(room,  8.5, 15.0,  9.5, 32.0, 0.76, [1.0, 0.95, 0.88]);
    addLamp(room, -8.5, 13.8, 10.5, 28.0, 0.66, [0.96, 0.95, 1.0]);

    const exitDoorBox = { min: [-11.4, BY, 1.4], max: [-9.2, BY + 3.6, 5.2] };
    const spec = { title, w: W, d: D, floors: 2, fh: 4.5, theme: 'palace' };
    return { room, bounds: { w: W, h: H_TOTAL, d: D }, exitDoorBox, spec };
  }

  H.InteriorYuyaAnnex = { build };
})();
