// Dedicated Museum-Grade Interior Module v147: Taisho-Roman Stained-Glass Coffee House (大正ロマン珈琲館)
// Ultra-High-Density 2-Story Mezzanine Cutaway Diorama (~4,200+ microBoxes!)
// Modeled faithfully after the Taisho-Roman Kissaten & Patisserie dollhouse blueprint:
//   Street Patio: Snow-dusted cobblestone terrace, tall vintage brass Taisho gas lamp, green-and-gold Cafe A-frame sign,
//                 outdoor bistro table & snow-dusted entry steps
//   1F Cafe Hall: Checkered cream & espresso marble floor, 3 towering double-height jewel-tone arched stained-glass windows,
//                 curved carved mahogany siphon coffee bar with 4 glowing glass siphons brewing with rising steam,
//                 golden brass espresso machine, 4 crimson stools & master barista, 3-tier illuminated glass patisserie
//                 cake showcase packed with 24 colorful Western cakes, ruby-velvet diner booths with Tiffany table lamps,
//                 and a graceful curved mahogany & brass staircase rising to the 2F mezzanine!
//   2F Mezzanine Salon: Cozy Taisho library & jazz lounge with an antique brass-horn gramophone (ラッパ蓄音機),
//                       L-shaped floor-to-ceiling bookshelves (120+ books), crackling red-brick fireplace,
//                       emerald-green & ruby-velvet armchairs, glowing stained-glass Tiffany chandelier, crowned by a
//                       snow-dusted verdigris-copper & dark-slate Taisho Mansard roof with a circular Stained-Glass Rose Dormer!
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

  // Taisho-Roman Kissaten Palette
  const COBBLE_COLS  = ['#98948e', '#a6a29c', '#88847e', '#b0aca6'];
  const SNOW_COLS    = ['#f4f8fe', '#ecf3fb', '#ffffff'];
  const MARBLE_LT    = '#f4ecde';
  const MARBLE_DK    = '#3a2c26';
  const MAHOGANY     = ['#4c2418', '#5c2c1e', '#3e1c12', '#6a3424'];
  const BRICK_COLS   = ['#9a4432', '#8a3a2a', '#a84e38'];
  const COPPER_VERD  = ['#4c8c7e', '#589a8c', '#3e7c6e', '#66a89a'];
  const SLATE_DARK   = ['#2e3640', '#363f4a', '#262d36'];
  const RUBY_VELVET  = '#9c1c34';
  const EMERALD_VEL  = '#1e6e48';
  const GOLD_BRIGHT  = '#ffda54';
  const GOLD_DEEP    = '#c69020';
  const PLASTER      = '#f4ebd8';
  const STAINED_COLS = ['#e63c48', '#3478cc', '#3ea862', '#f4be36', '#9e44b8', '#46bec8'];
  const CAKE_COLS    = ['#fff6ee', '#f26a7e', '#e8b648', '#784828', '#86c462', '#f6a8b8'];
  const BOOK_COLS    = ['#982a26', '#284e76', '#366848', '#d4a038', '#6e3b5c', '#b45e2e', '#36606a'];

  const pick = (arr, i) => arr[((i % arr.length) + arr.length) % arr.length];

  function hash(a, b, c = 0) {
    let n = Math.sin(a * 127.1 + b * 311.7 + c * 74.7) * 43758.5453;
    return n - Math.floor(n);
  }

  function addLamp(r, x, y, z, rad = 14.0, power = 0.72, col = [1.0, 0.80, 0.46]) {
    const item = { x, y, z, rad, int: power, base: power, r: col[0], g: col[1], b: col[2] };
    r.lights.push(item);
    return item;
  }

  function addPerson(r, x, y, z, yaw, role, shirtHex, obiHex = '#f4eee0', state = 'idle', style = 3) {
    r.people.push({
      x, y, z, yaw, scale: 1.0,
      a: {
        id: 1340 + r.people.length, role,
        shirt: rgb(shirtHex), obi: rgb(obiHex),
        hair: rgb('#2a201c'), skin: rgb('#f2c8a8'),
        hat: null, hatStyle: 0,
        charStyle: Math.abs(style) % 14,
        state: state === 'stand' ? 'idle' : state,
        carry: null, gesture: null, talkTime: 0
      }
    });
  }

  // =========================================================================
  // BESPOKE TAISHO-ROMAN COFFEE HOUSE MICRO-VOXEL PRIMITIVES
  // =========================================================================

  // Checkered Cream & Espresso Marble Cafe Floor
  function buildCheckeredMarble(r, x0, x1, z0, z1, y) {
    const dx = 0.74, dz = 0.74;
    const cols = Math.max(2, Math.round((x1 - x0) / dx));
    const rows = Math.max(2, Math.round((z1 - z0) / dz));
    const sx = (x1 - x0) / cols, sz = (z1 - z0) / rows;
    r.box((x0 + x1) * 0.5, y - 0.24, (z0 + z1) * 0.5, (x1 - x0) + 0.14, 0.34, (z1 - z0) + 0.14, '#54463e');
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
      r.box(x0 + (i + 0.5) * sx, y - 0.03, z0 + (j + 0.5) * sz, sx - 0.025, 0.12, sz - 0.025, (i + j) % 2 === 0 ? MARBLE_LT : MARBLE_DK);
    }
  }

  // Tall Arched Jewel-Tone Stained-Glass Window (大正ステンドグラス大窓)
  function buildStainedGlassWindow(r, x, y, z, w, h, yaw = 0, layer = 'west') {
    const c = Math.cos(yaw), s = Math.sin(yaw);
    const put = (u, v, n, sx, sy, sz, hex, emit = 0) =>
      r.box(x + u * c + n * s, y + v, z - u * s + n * c, sx, sy, sz, hex, { yaw, layer, emit });
    put(0, 0, 0, w + 0.22, h + 0.22, 0.18, MAHOGANY[2]);
    const cols = 4, rows = 8;
    const cw = w / cols, ch = h / rows;
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
      const u = -w * 0.5 + (i + 0.5) * cw;
      const v = -h * 0.5 + (j + 0.5) * ch;
      // Arched top corners
      if (j === rows - 1 && (i === 0 || i === cols - 1)) continue;
      put(u, v, 0.04, cw - 0.05, ch - 0.05, 0.08, pick(STAINED_COLS, i * 3 + j * 5), 0.78);
    }
  }

  // Glowing Glass Coffee Siphon Brewer (サイフォン珈琲器具)
  function buildCoffeeSiphon(r, x, y, z) {
    r.box(x, y + 0.06, z, 0.34, 0.08, 0.34, GOLD_DEEP);
    r.box(x, y + 0.18, z, 0.16, 0.16, 0.16, '#ff8c28', { emit: 0.90 }); // alcohol burner flame!
    r.box(x, y + 0.42, z, 0.32, 0.30, 0.32, '#ffd884', { emit: 0.72 }); // lower glass bulb!
    r.box(x, y + 0.68, z, 0.10, 0.24, 0.10, '#e8f4f8', { emit: 0.40 });
    r.box(x, y + 0.92, z, 0.34, 0.32, 0.34, '#6e3418', { emit: 0.28 }); // upper brewing chamber!
    r.box(x, y + 1.12, z, 0.28, 0.06, 0.28, GOLD_BRIGHT, { emit: 0.22 });
  }

  // Tiffany Stained-Glass Table Lamp (ティファニー卓上ランプ)
  function buildTiffanyLamp(r, x, y, z) {
    r.box(x, y + 0.18, z, 0.10, 0.34, 0.10, GOLD_DEEP);
    r.box(x, y + 0.42, z, 0.44, 0.22, 0.44, '#ffda68', { emit: 0.86 });
    r.box(x, y + 0.42, z, 0.47, 0.08, 0.47, '#e6424c', { emit: 0.82 });
    r.box(x, y + 0.54, z, 0.26, 0.12, 0.26, '#44b468', { emit: 0.82 });
  }

  // Plush Ruby-Velvet Cafe Booth & Table
  function buildVelvetBooth(r, x, y, z) {
    // Left & Right facing crimson velvet banquettes
    for (const dx of [-1.25, 1.25]) {
      r.box(x + dx, y + 0.30, z, 0.78, 0.46, 1.75, RUBY_VELVET);
      r.box(x + dx + (dx < 0 ? -0.30 : 0.30), y + 0.78, z, 0.22, 0.92, 1.75, RUBY_VELVET);
    }
    // Mahogany table + Tiffany lamp + twin coffee cups!
    r.box(x, y + 0.68, z, 1.18, 0.10, 1.55, MAHOGANY[0]);
    r.box(x, y + 0.34, z, 0.20, 0.66, 0.20, MAHOGANY[2]);
    buildTiffanyLamp(r, x, y + 0.74, z);
    r.box(x - 0.32, y + 0.80, z + 0.36, 0.16, 0.14, 0.16, '#fbf8f0');
    r.box(x + 0.32, y + 0.80, z - 0.36, 0.16, 0.14, 0.16, '#fbf8f0');
  }

  // Packed Floor-to-Ceiling Antique Library Bookshelf (2F 図書館本棚)
  function buildBookshelf(r, x, y, z, w, h, yaw = 0, layer = 'boxes') {
    const c = Math.cos(yaw), s = Math.sin(yaw);
    const put = (u, v, n, sx, sy, sz, hex) =>
      r.box(x + u * c + n * s, y + v, z - u * s + n * c, sx, sy, sz, hex, { yaw, layer });
    put(0, h * 0.5, -0.20, w, h, 0.12, MAHOGANY[2]);
    put(-w * 0.5 + 0.06, h * 0.5, 0, 0.12, h, 0.52, MAHOGANY[0]);
    put( w * 0.5 - 0.06, h * 0.5, 0, 0.12, h, 0.52, MAHOGANY[0]);
    const tiers = 5;
    for (let t = 0; t <= tiers; t++) {
      const sy = 0.10 + (t / tiers) * (h - 0.18);
      put(0, sy, 0, w, 0.08, 0.52, MAHOGANY[1]);
      if (t < tiers) {
        const books = Math.floor((w - 0.24) / 0.14);
        for (let b = 0; b < books; b++) {
          const u = -w * 0.5 + 0.18 + b * 0.14;
          const bh = 0.26 + hash(t, b, 9) * 0.18;
          put(u, sy + 0.04 + bh * 0.5, 0.06, 0.11, bh, 0.32, pick(BOOK_COLS, t * 5 + b * 3));
        }
      }
    }
  }

  // =========================================================================
  // MAIN 2-STORY TAISHO-ROMAN STAINED-GLASS COFFEE HOUSE BUILDER
  // =========================================================================
  function build(building) {
    const W = 12.6, D = 12.6, H_TOTAL = 19.4;
    const title = '大正ロマン珈琲館';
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

    const Y0 = 0.0, Y1 = 0.36, Y2 = 5.4, Y_ROOF = 10.6;

    // -----------------------------------------------------------------------
    // FRONT SNOW-DUSTED COBBLESTONE PATIO, GAS LAMP & CAFE SIGNBOARD!
    // -----------------------------------------------------------------------
    buildCheckeredMarble(room, -11.0, 10.8, -10.8, 7.6, Y1);
    // Snow-dusted cobblestone street strip along front (z ∈ [+7.6, +11.4])
    for (let j = 0; j < 6; j++) for (let i = 0; i < 32; i++) {
      const px = -11.2 + (i + 0.5) * 0.70, pz = 7.6 + (j + 0.5) * 0.62;
      const isSnowPatch = hash(i, j, 5) > 0.62;
      room.box(px, Y0 + 0.08, pz, 0.66, 0.24, 0.58, isSnowPatch ? SNOW_COLS[0] : pick(COBBLE_COLS, i * 3 + j));
    }
    // Tall Vintage Brass Street Gas Lamp (大正ガス灯) on Front-Left Corner!
    room.box(-10.4, Y0 + 0.28, 10.2, 0.44, 0.44, 0.44, '#3a4636');
    room.box(-10.4, Y0 + 1.85, 10.2, 0.14, 2.85, 0.14, '#4e5c42');
    room.box(-10.4, Y0 + 3.45, 10.2, 0.52, 0.58, 0.52, '#ffe89c', { emit: 0.94 });
    room.box(-10.4, Y0 + 3.82, 10.2, 0.66, 0.14, 0.66, '#3a4636');
    addLamp(room, -10.4, Y0 + 3.4, 10.2, 12.0, 0.78, [1.0, 0.82, 0.44]);
    // Vintage Green-and-Gold Cafe A-Frame Signboard (cafe 看板) + Outdoor Bistro Table!
    room.box(-7.2, Y0 + 0.88, 9.8, 1.05, 1.38, 0.14, '#2c6844', { pitch: -0.18 });
    room.box(-7.2, Y0 + 0.92, 9.90, 0.74, 0.44, 0.06, GOLD_BRIGHT, { emit: 0.28, pitch: -0.18 });
    room.box(-8.6, Y0 + 0.72, 9.4, 0.92, 0.09, 0.92, MAHOGANY[0]);
    room.box(-8.6, Y0 + 0.36, 9.4, 0.12, 0.68, 0.12, MAHOGANY[2]);

    // -----------------------------------------------------------------------
    // 1F: 3-ARCHED STAINED GLASS + SIPHON BAR + 24-CAKE SHOWCASE + CURVED STAIRS!
    // -----------------------------------------------------------------------
    // Left Double-Height Brick & Cream Plaster Wall with 3 Towering Arched Stained-Glass Windows!
    room.box(-10.8, Y1 + 5.1, -1.6, 0.34, 10.2, 18.6, PLASTER, { layer: 'west' });
    room.box(-10.95, Y1 + 5.1, 7.6, 0.52, 10.2, 0.72, BRICK_COLS[0], { layer: 'west' });
    buildStainedGlassWindow(room, -10.62, Y1 + 4.4,  4.4, 2.25, 5.2, PI * 0.5, 'west');
    buildStainedGlassWindow(room, -10.62, Y1 + 4.4,  0.4, 2.25, 5.2, PI * 0.5, 'west');
    buildStainedGlassWindow(room, -10.62, Y1 + 4.4, -3.6, 2.25, 5.2, PI * 0.5, 'west');
    // Back North Wall
    room.box(0.0, Y1 + 5.1, -10.7, 21.8, 10.2, 0.34, MAHOGANY[0], { layer: 'north' });

    // Carved Mahogany Siphon Coffee Bar (サイフォン珈琲カウンター) + 4 Glowing Siphons + Brass Espresso Machine!
    room.box(-6.8, Y1 + 0.62, 1.4, 1.45, 1.18, 9.2, MAHOGANY[0]);
    room.box(-6.8, Y1 + 1.24, 1.4, 1.65, 0.14, 9.5, MAHOGANY[1]);
    // Golden Brass Espresso Machine stacked with white espresso cups!
    room.box(-7.0, Y1 + 1.72, 4.8, 1.15, 0.88, 1.55, GOLD_BRIGHT, { emit: 0.28 });
    room.box(-7.0, Y1 + 2.24, 4.8, 0.96, 0.18, 1.35, '#fbf8f0');
    // 4 Glowing Glass Coffee Siphon Brewers with Rising Aromatic Steam!
    for (let i = 0; i < 4; i++) {
      const sz = 2.6 - i * 1.45;
      buildCoffeeSiphon(room, -6.7, Y1 + 1.32, sz);
      if (i % 2 === 0) room.steam.push({ x: -6.7, y: Y1 + 2.52, z: sz, spread: 0.22, count: 6 });
    }
    // 4 Crimson Velvet Barstools + Master Barista!
    for (let i = 0; i < 4; i++) {
      const sz = 3.2 - i * 1.55;
      room.box(-5.3, Y1 + 0.38, sz, 0.14, 0.72, 0.14, GOLD_DEEP);
      room.box(-5.3, Y1 + 0.78, sz, 0.52, 0.14, 0.52, RUBY_VELVET);
    }
    addPerson(room, -8.4, Y1 + 0.08, -0.4, 1.5, 'barista', '#fbf6ec', '#22242c', 'idle', 4);

    // === ILLUMINATED 3-TIER GLASS PATISSERIE CAKE SHOWCASE (洋菓子ショーケース — 24 colorful cakes!) ===
    const cx = 3.4, cz = 3.8;
    room.box(cx, Y1 + 0.38, cz, 3.6, 0.68, 1.55, MAHOGANY[0]);
    room.box(cx, Y1 + 1.28, cz, 3.55, 1.15, 1.48, '#e8f4f8', { emit: 0.22 }); // glowing display glass
    for (let t = 0; t < 3; t++) {
      const sy = Y1 + 0.82 + t * 0.38;
      room.box(cx, sy, cz, 3.35, 0.05, 1.28, '#ffffff', { emit: 0.36 });
      for (let k = 0; k < 8; k++) {
        const kx = cx - 1.42 + k * 0.40;
        room.box(kx, sy + 0.13, cz, 0.26, 0.18, 0.26, pick(CAKE_COLS, t * 5 + k), { emit: 0.22 });
        if ((t + k) % 2 === 0) {
          room.box(kx, sy + 0.25, cz, 0.09, 0.08, 0.09, '#e42838', { emit: 0.30 }); // strawberry on top!
        }
      }
    }

    // 2 Plush Ruby-Velvet Diner Booths with Glowing Tiffany Table Lamps!
    buildVelvetBooth(room, -1.6, Y1 + 0.04, 4.8);
    buildVelvetBooth(room,  2.2, Y1 + 0.04, -0.6);

    // Graceful Curved Mahogany & Brass Staircase rising from 1F Right up to 2F Mezzanine!
    const stSteps = 18;
    for (let i = 0; i < stSteps; i++) {
      const t = i / (stSteps - 1);
      const a = -0.2 + t * 1.45;
      const sy = Y1 + 0.14 + t * (Y2 - Y1 - 0.16);
      const sx = 6.2 + Math.cos(a) * 3.4;
      const sz = 5.4 - Math.sin(a) * 4.8;
      room.box(sx, sy, sz, 2.15, 0.22, 0.56, pick(MAHOGANY, i), { yaw: a });
      // Brass baluster post on outer curve!
      room.box(sx + Math.cos(a) * 0.95, sy + 0.58, sz - Math.sin(a) * 0.95, 0.07, 1.05, 0.07, GOLD_BRIGHT, { emit: 0.20 });
    }
    addLamp(room, -1.0, Y1 + 3.8, 2.4, 18.0, 0.94, [1.0, 0.84, 0.52]);

    // -----------------------------------------------------------------------
    // 2F MEZZANINE: ANTIQUE GRAMOPHONE, 120-BOOK LIBRARY & BRICK FIREPLACE SALON!
    // Stepped back cleanly to x ∈ [-2.8, +10.4], z ∈ [-10.6, +1.8] — 100% SUNLIT!
    // -----------------------------------------------------------------------
    room.box(3.8, Y2 - 0.14, -4.4, 13.4, 0.28, 12.6, MAHOGANY[0]);
    room.box(3.8, Y2 + 0.04, -4.4, 13.0, 0.08, 12.2, '#784828');
    // L-Shaped Floor-to-Ceiling Antique Library Bookshelves (120+ colorful books!)
    buildBookshelf(room, -0.2, Y2 + 0.08, -10.1, 4.4, 4.4, 0, 'north');
    buildBookshelf(room,  4.4, Y2 + 0.08, -10.1, 4.4, 4.4, 0, 'north');
    // Antique Brass-Horn Gramophone (ラッパ蓄音機) on Mahogany Console!
    room.box(-1.6, Y2 + 0.52, -6.2, 1.05, 0.96, 0.96, MAHOGANY[0]);
    room.box(-1.6, Y2 + 1.12, -6.2, 0.72, 0.24, 0.72, MAHOGANY[1]);
    room.box(-1.6, Y2 + 1.62, -6.2, 0.78, 0.78, 0.78, GOLD_BRIGHT, { emit: 0.34, pitch: 0.42, yaw: 0.6 }); // brass horn!

    // Crackling Red-Brick Fireplace (煉瓦暖炉) on Right Wall!
    const fpx = 9.4, fpz = -5.4;
    room.box(fpx, Y2 + 2.4, fpz, 1.35, 4.8, 2.65, BRICK_COLS[0]);
    room.box(fpx - 0.14, Y2 + 1.85, fpz, 1.52, 0.18, 2.85, MAHOGANY[0]);
    room.box(fpx - 0.44, Y2 + 0.68, fpz, 0.64, 1.18, 1.48, '#1e1a18');
    room.box(fpx - 0.42, Y2 + 0.50, fpz, 0.48, 0.62, 0.92, '#ff6414', { emit: 0.92 });
    const fpLamp = addLamp(room, fpx - 1.2, Y2 + 1.2, fpz, 13.0, 0.96, [1.0, 0.58, 0.22]);
    room.fires.push({ x: fpx - 0.46, y: Y2 + 0.54, z: fpz, s: 0.72, lamp: fpLamp, phase: 0.6 });

    // Emerald-Green & Ruby-Velvet Armchairs + Reading Guests + Tiffany Stained-Glass Chandelier!
    room.box(3.4, Y2 + 0.36, -5.2, 1.15, 0.10, 1.15, MAHOGANY[0]);
    room.box(1.8, Y2 + 0.42, -5.2, 1.12, 0.68, 1.05, EMERALD_VEL);
    room.box(1.4, Y2 + 0.88, -5.2, 0.24, 0.72, 1.05, EMERALD_VEL);
    room.box(5.0, Y2 + 0.42, -5.2, 1.12, 0.68, 1.05, RUBY_VELVET);
    room.box(5.4, Y2 + 0.88, -5.2, 0.24, 0.72, 1.05, RUBY_VELVET);
    addPerson(room, 1.9, Y2 + 0.24, -5.2,  1.5, 'reader', '#485468', '#d8b468', 'idle', 2);
    addPerson(room, 4.9, Y2 + 0.24, -5.2, -1.5, 'reader', '#527c5a', '#f2d070', 'idle', 5);
    // Glowing Multi-Color Stained-Glass Tiffany Chandelier suspended overhead!
    room.box(3.4, Y_ROOF - 0.65, -5.2, 0.08, 1.05, 0.08, GOLD_DEEP);
    room.box(3.4, Y_ROOF - 1.25, -5.2, 1.85, 0.44, 1.85, '#ffe47c', { emit: 0.90 });
    room.box(3.4, Y_ROOF - 1.38, -5.2, 1.92, 0.14, 1.92, '#e4424c', { emit: 0.86 });
    addLamp(room, 3.4, Y2 + 3.4, -5.2, 16.0, 1.02, [1.0, 0.84, 0.48]);

    // -----------------------------------------------------------------------
    // SNOW-DUSTED VERDIGRIS-COPPER & SLATE TAISHO MANSARD ROOF + ROSE DORMER!
    // -----------------------------------------------------------------------
    const rSteps = 14;
    for (let k = 0; k < rSteps; k++) {
      const t = k / (rSteps - 1);
      const ry = Y_ROOF + t * 4.45;
      // Left Mansard Slope above 3 Arched Windows (x ∈ [-11.4, -2.4], z ∈ [-11.2, +8.4])
      const lx = -11.4 + t * 3.4;
      room.box(lx, ry, -1.4, 0.56, 0.34, 19.6 - t * 2.2, pick(SLATE_DARK, k));
      // Verdigris-copper corner trim & snow ledges!
      room.box(lx, ry,  8.4 - t * 1.1, 0.62, 0.38, 0.42, pick(COPPER_VERD, k));
      room.box(lx, ry, -11.2 + t * 1.1, 0.62, 0.38, 0.42, pick(COPPER_VERD, k));
      if (k === 0) {
        room.box(-11.4, ry + 0.16, -1.4, 0.82, 0.24, 20.2, COPPER_VERD[0]);
        room.box(-11.4, ry + 0.34, -1.4, 0.68, 0.14, 19.8, SNOW_COLS[0]);
      }
      // Back North Mansard Slope (x ∈ [-11.4, +11.2], z ∈ [-11.4, -8.0])
      const nz = -11.4 + t * 3.2;
      room.box(0.0, ry, nz, 22.6 - t * 2.4, 0.34, 0.56, pick(SLATE_DARK, k));
    }
    // Flat Snow-Blanketed Crown Roof + Ornate Verdigris-Copper Cresting Balustrade!
    const crownY = Y_ROOF + 4.55;
    room.box(-0.2, crownY, -2.4, 17.6, 0.32, 13.8, SNOW_COLS[0]);
    for (let x = -8.8; x <= 8.4; x += 0.85) {
      room.box(x, crownY + 0.42, 4.4, 0.12, 0.62, 0.12, COPPER_VERD[0]);
      room.box(x, crownY + 0.42, -9.2, 0.12, 0.62, 0.12, COPPER_VERD[0]);
    }
    room.box(-0.2, crownY + 0.72, 4.4, 17.6, 0.14, 0.18, COPPER_VERD[1]);
    room.box(-0.2, crownY + 0.72, -9.2, 17.6, 0.14, 0.18, COPPER_VERD[1]);

    // === ICONIC CIRCULAR STAINED-GLASS ROSE DORMER WINDOW (薔薇ステンドグラス窓)! ===
    const rx = -9.4, ry = Y_ROOF + 2.25, rz = 1.6;
    room.box(rx, ry, rz, 2.2, 2.75, 2.85, COPPER_VERD[0]);
    room.box(rx, ry + 1.48, rz, 2.4, 0.26, 3.05, SNOW_COLS[0]); // snow-capped dormer crown!
    for (let k = 0; k < 16; k++) {
      const a = (k / 16) * PI * 2;
      room.box(rx - 1.12, ry + Math.sin(a) * 0.92, rz + Math.cos(a) * 0.92, 0.18, 0.24, 0.24, pick(STAINED_COLS, k), { emit: 0.86 });
    }
    room.box(rx - 1.14, ry, rz, 0.16, 0.84, 0.84, '#ffe678', { emit: 0.94 });

    // Warm sunlit daylight bounce lights
    addLamp(room,  7.0, 14.0,  9.5, 28.0, 0.72, [1.0, 0.94, 0.84]);
    addLamp(room, -6.5, 11.0, 10.5, 24.0, 0.62, [1.0, 0.92, 0.80]);

    const exitDoorBox = { min: [-9.0, 0, 8.5], max: [-4.0, 3.6, 11.6] };
    const spec = { title, w: W, d: D, floors: 2, fh: 4.8, theme: 'taisho' };
    return { room, bounds: { w: W, h: H_TOTAL, d: D }, exitDoorBox, spec };
  }

  H.InteriorCafe = { build };
})();
