// Dedicated Museum-Grade Interior Module v147: 5-Story Grand Pagoda (京都・八坂の五重塔 / 雪見の大五重塔)
// Continuous Vermilion-and-Gold Sacred Heart Pillar (心柱) piercing ALL 5 sunlit tapering stories up to the 9-Ring Golden Sorin Spire!
// Supports BOTH Kyoto Sakura/Maple version (kyoto_pagoda) AND Snow-Blanketed Winter version (snow_five_story_pagoda):
//   Base: Elevated Dressed Stone Temple Podium (基壇) with Twin Stone Stairs, 4 Stone Lanterns, & Flanking Trees
//   1F: Golden Dainichi Nyorai Buddha on Pink Lotus Pedestal, Bronze Incense Burner with Rising Smoke & Hanging Lanterns
//   2F: Sutra Scripture Library (経蔵) packed with 120+ Colorful Rolled Sutra Scrolls & Reading Monk
//   3F: 4 Vibrant Pixel-Art Buddhist Mandala Tapestries (両界曼荼羅), 4 Golden Lotus Lamps & Crimson Meditation Mats
//   4F: Hanging Bronze Temple Bell (梵鐘), Twin Ceremonial Taiko Drums (法鼓) & Glowing Golden Lattice Windows
//   5F: Radiant 24K Gold-Leaf Reliquary Chamber crowned by Curved Pagoda Roof & Towering 9-Ring Golden Sorin Spire (相輪・九輪)!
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

  const STONE_COLS   = ['#9a968c', '#a8a49a', '#8a867e', '#b2aea4'];
  const HINOKI       = ['#d4a66c', '#deae74', '#ca9b60', '#e2b67c'];
  const VERMILION    = '#c83424';
  const VERMILION_DK = '#982018';
  const GOLD_24K     = ['#f2c842', '#fad452', '#e6ba34', '#ffe06a'];
  const GOLD_BRIGHT  = '#ffda54';
  const GOLD_DEEP    = '#c69020';
  const TILE_DARK    = ['#2b3038', '#333942', '#242930'];
  const SNOW_COLS    = ['#f3f7fd', '#eaf1fa', '#ffffff'];
  const PLASTER      = '#f5efe2';
  const CRIMSON      = '#a62024';
  const BRONZE       = '#3a4640';
  const SCROLL_COLS  = ['#c83834', '#2c5884', '#3a7248', '#d8a438', '#783c6c', '#d06834'];
  const MANDALA_COLS = ['#e04438', '#3276c8', '#3fa85c', '#f4c038', '#9844b4', '#48bcc4'];
  const SAKURA_COLS  = ['#f69cb6', '#fab9cc', '#ea7fa0', '#fdd2de'];
  const MAPLE_COLS   = ['#c8221e', '#dc3424', '#e84c28', '#a81818'];
  const PINE_COLS    = ['#24542a', '#2e6632', '#1e4622'];

  const pick = (arr, i) => arr[((i % arr.length) + arr.length) % arr.length];

  function hash(a, b, c = 0) {
    let n = Math.sin(a * 127.1 + b * 311.7 + c * 74.7) * 43758.5453;
    return n - Math.floor(n);
  }

  function addLamp(r, x, y, z, rad = 14.0, power = 0.72, col = [1.0, 0.84, 0.48]) {
    const item = { x, y, z, rad, int: power, base: power, r: col[0], g: col[1], b: col[2] };
    r.lights.push(item);
    return item;
  }

  function addPerson(r, x, y, z, yaw, role, shirtHex, obiHex = '#e6c278', state = 'idle', style = 3) {
    r.people.push({
      x, y, z, yaw, scale: 1.0,
      a: {
        id: 1140 + r.people.length, role,
        shirt: rgb(shirtHex), obi: rgb(obiHex),
        hair: rgb('#2b201c'), skin: rgb('#f2c8a8'),
        hat: null, hatStyle: 0,
        charStyle: Math.abs(style) % 14,
        state: state === 'stand' ? 'idle' : state,
        carry: null, gesture: null, talkTime: 0
      }
    });
  }

  // =========================================================================
  // BESPOKE 5-STORY PAGODA MICRO-VOXEL PRIMITIVES
  // =========================================================================

  function buildStoneLantern(r, x, y, z, isSnow) {
    r.box(x, y + 0.14, z, 0.72, 0.26, 0.72, STONE_COLS[0]);
    r.box(x, y + 0.62, z, 0.30, 0.72, 0.30, STONE_COLS[1]);
    r.box(x, y + 1.04, z, 0.66, 0.16, 0.66, STONE_COLS[2]);
    r.box(x, y + 1.34, z, 0.46, 0.44, 0.46, '#ffe49c', { emit: 0.78 });
    r.box(x, y + 1.66, z, 0.88, 0.18, 0.88, STONE_COLS[3]);
    if (isSnow) r.box(x, y + 1.80, z, 0.78, 0.12, 0.78, SNOW_COLS[0]);
    r.box(x, y + 1.92, z, 0.30, 0.20, 0.30, STONE_COLS[1]);
  }

  function buildCornerTree(r, x, y, z, palette, isSnow, seed) {
    r.box(x, y + 0.85, z, 0.30, 1.75, 0.30, '#4a2e20');
    r.box(x - 0.22, y + 1.72, z + 0.08, 0.20, 0.88, 0.20, '#4a2e20', { roll: 0.42 });
    r.box(x + 0.24, y + 1.78, z - 0.06, 0.20, 0.84, 0.20, '#4a2e20', { roll: -0.45 });
    for (let i = 0; i < 36; i++) {
      const a = hash(i, seed, 2) * PI * 2;
      const rad = 0.16 + Math.pow(hash(i, seed, 3), 0.65) * 1.45;
      const by = y + 2.05 + (hash(i, seed, 4) - 0.35) * 1.15;
      const s = 0.28 + hash(i, seed, 5) * 0.22;
      const col = (isSnow && i % 3 === 0) ? SNOW_COLS[0] : pick(palette, i);
      r.box(x + Math.cos(a) * rad, by, z + Math.sin(a) * rad, s, s * 0.82, s, col, { emit: isSnow ? 0.08 : 0.14 });
    }
  }

  function buildGoldenBuddha(r, x, y, z, scale = 1.0) {
    r.box(x, y + 0.16 * scale, z, 1.15 * scale, 0.30 * scale, 0.98 * scale, GOLD_DEEP);
    r.box(x, y + 0.40 * scale, z, 1.02 * scale, 0.22 * scale, 0.88 * scale, '#f282a4', { emit: 0.16 });
    r.box(x, y + 0.72 * scale, z + 0.04 * scale, 0.82 * scale, 0.30 * scale, 0.62 * scale, GOLD_24K[0], { emit: 0.34 });
    r.box(x, y + 1.16 * scale, z, 0.56 * scale, 0.62 * scale, 0.42 * scale, GOLD_BRIGHT, { emit: 0.38 });
    r.box(x, y + 1.60 * scale, z, 0.34 * scale, 0.36 * scale, 0.34 * scale, '#ffe678', { emit: 0.42 });
    r.box(x, y + 1.44 * scale, z - 0.26 * scale, 1.08 * scale, 1.62 * scale, 0.08 * scale, '#ffe26a', { emit: 0.36 });
  }

  // Colorful Sutra Scroll Shelf (経棚)
  function buildSutraShelf(r, x, y, z, w, h, yaw = 0, layer = 'boxes') {
    const c = Math.cos(yaw), s = Math.sin(yaw);
    const put = (u, v, n, sx, sy, sz, hex, emit = 0) =>
      r.box(x + u * c + n * s, y + v, z - u * s + n * c, sx, sy, sz, hex, { yaw, layer, emit });
    put(0, h * 0.5, -0.18, w, h, 0.10, '#462614');
    put(-w * 0.5 + 0.06, h * 0.5, 0, 0.12, h, 0.48, VERMILION_DK);
    put( w * 0.5 - 0.06, h * 0.5, 0, 0.12, h, 0.48, VERMILION_DK);
    const tiers = 5;
    for (let t = 0; t <= tiers; t++) {
      const sy = 0.10 + (t / tiers) * (h - 0.18);
      put(0, sy, 0, w, 0.08, 0.48, '#6c3e20');
      if (t < tiers) {
        const scrolls = Math.floor((w - 0.24) / 0.16);
        for (let b = 0; b < scrolls; b++) {
          const u = -w * 0.5 + 0.20 + b * 0.16;
          put(u, sy + 0.18, 0.06, 0.12, 0.28, 0.30, pick(SCROLL_COLS, t * 5 + b * 3), 0.12);
        }
      }
    }
  }

  // Vibrant Pixel-Art Buddhist Mandala Tapestry (両界曼荼羅)
  function buildMandala(r, x, y, z, yaw = 0, layer = 'boxes') {
    const c = Math.cos(yaw), s = Math.sin(yaw);
    const put = (u, v, n, sx, sy, sz, hex, emit = 0) =>
      r.box(x + u * c + n * s, y + v, z - u * s + n * c, sx, sy, sz, hex, { yaw, layer, emit });
    put(0, 0, 0, 1.56, 1.88, 0.08, GOLD_DEEP, 0.16);
    put(0, 0, 0.03, 1.32, 1.62, 0.06, '#222c4a');
    for (let ry = -2; ry <= 2; ry++) for (let rx = -2; rx <= 2; rx++) {
      const dist = Math.abs(rx) + Math.abs(ry);
      put(rx * 0.22, ry * 0.26, 0.07, 0.18, 0.20, 0.04, pick(MANDALA_COLS, dist), 0.34);
    }
  }

  // Curved Pagoda Wing Eave with Vermilion Tokyō Brackets & Hanging Golden Wind Bell (風鐸)!
  function buildPagodaTierEaves(r, hw, yEave, isSnow) {
    const eaveOut = 2.45;
    // Left (-X) & Back-Right (-Z) flared curved eaves (keeping front +X/+Z cutaway completely open!)
    const steps = 7;
    for (let k = 0; k < steps; k++) {
      const t = k / (steps - 1);
      const ry = yEave + Math.pow(t, 1.32) * 1.35;
      // West (-X) wing eave
      const px = -hw - eaveOut * (1 - t);
      const lenZ = (hw + eaveOut * (1 - t * 0.5)) * 2;
      r.box(px, ry, -0.6, (eaveOut / steps) * 1.35, 0.16, lenZ, pick(TILE_DARK, k));
      if (isSnow && k <= 4) r.box(px, ry + 0.11, -0.6, (eaveOut / steps) * 1.25, 0.10, lenZ - 0.16, SNOW_COLS[0]);
      // North (-Z) wing eave
      const pz = -hw - eaveOut * (1 - t);
      const lenX = (hw + eaveOut * (1 - t * 0.5)) * 2;
      r.box(-0.6, ry, pz, lenX, 0.16, (eaveOut / steps) * 1.35, pick(TILE_DARK, k));
      if (isSnow && k <= 4) r.box(-0.6, ry + 0.11, pz, lenX - 0.16, 0.10, (eaveOut / steps) * 1.25, SNOW_COLS[0]);
    }
    // Vermilion Tokyō Brackets under outer eaves + Hanging Golden Wind Bells (風鐸) at outer corners!
    for (const [bx, bz] of [[-hw - eaveOut + 0.2, hw + 0.8], [-hw - eaveOut + 0.2, -hw - eaveOut + 0.2], [hw + 0.8, -hw - eaveOut + 0.2]]) {
      r.box(bx, yEave - 0.18, bz, 0.10, 0.42, 0.10, GOLD_DEEP);
      r.box(bx, yEave - 0.46, bz, 0.24, 0.34, 0.24, GOLD_BRIGHT, { emit: 0.34 }); // wind bell!
    }
    // Vermilion Balcony Railings along outer left & back-right tiers
    r.box(-hw - 0.42, yEave - 0.6, 0, 0.14, 0.12, hw * 2, VERMILION);
    r.box(0, yEave - 0.6, -hw - 0.42, hw * 2, 0.12, 0.14, VERMILION);
  }

  // Towering Golden Sorin Spire with 9 Gleaming Rings (黄金相輪・九輪・水煙・宝珠)!
  function buildGoldenSorin(r, yBase) {
    // Roban square base + Fukubachi inverted bowl
    r.box(0, yBase + 0.22, 0, 1.85, 0.42, 1.85, GOLD_DEEP, { emit: 0.24 });
    r.box(0, yBase + 0.56, 0, 1.35, 0.30, 1.35, GOLD_BRIGHT, { emit: 0.34 });
    // Central vertical spire shaft
    r.box(0, yBase + 3.45, 0, 0.30, 5.85, 0.30, GOLD_BRIGHT, { emit: 0.38 });
    // 9 Iconic Gleaming Kurin Rings (九輪)!
    for (let i = 0; i < 9; i++) {
      const ry = yBase + 1.12 + i * 0.38;
      const rw = 1.18 - i * 0.045;
      r.box(0, ry, 0, rw, 0.14, rw, pick(GOLD_24K, i), { emit: 0.38 });
    }
    // Flame Filigree Suien (水煙) & Radiant Hōju Jewel (宝珠) at the very apex!
    r.box(0, yBase + 4.88, 0, 0.92, 0.78, 0.14, '#ffe478', { emit: 0.48 });
    r.box(0, yBase + 4.88, 0, 0.14, 0.78, 0.92, '#ffe478', { emit: 0.48 });
    r.box(0, yBase + 5.65, 0, 0.48, 0.58, 0.48, '#fff2a4', { emit: 0.66 });
    r.box(0, yBase + 6.18, 0, 0.20, 0.52, 0.20, '#ffffff', { emit: 0.78 });
    addLamp(r, 0, yBase + 4.8, 0, 16.0, 0.95, [1.0, 0.88, 0.42]);
  }

  // =========================================================================
  // MAIN 5-STORY GRAND PAGODA BUILDER (Kyoto & Snow Versions!)
  // =========================================================================
  function build(building) {
    const bKey = building ? (building.masterInterior || building.kind || building.variant || '') : '';
    const isSnow = bKey === 'snow_five_story_pagoda';
    const W = 11.4, D = 11.4, H_TOTAL = 32.2;
    const title = isSnow ? '雪見の大五重塔' : '京都・八坂の五重塔';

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

    const Y1 = 1.6, Y2 = 6.0, Y3 = 10.2, Y4 = 14.2, Y5 = 18.0, Y_ROOF = 21.8;

    // -----------------------------------------------------------------------
    // BASE: ELEVATED DRESSED STONE TEMPLE PODIUM (基壇) + TWIN STAIRS + TREES
    // -----------------------------------------------------------------------
    room.box(0, 0.04, 0, 21.8, 0.24, 21.8, isSnow ? SNOW_COLS[0] : '#768854');
    room.box(0, 0.82, 0, 17.8, 1.56, 17.8, STONE_COLS[0]);
    room.box(0, 1.56, 0, 18.2, 0.16, 18.2, STONE_COLS[1]);
    // Twin Front Stone Stairways ascending South (+Z) & East (+X) sides!
    for (let i = 0; i < 6; i++) {
      const sy = 0.16 + i * 0.24;
      const dist = 9.0 + (5 - i) * 0.34;
      room.box(0, sy, dist, 4.4, 0.24, 0.38, pick(STONE_COLS, i));
      room.box(dist, sy, 0, 0.38, 0.24, 4.4, pick(STONE_COLS, i));
    }
    // 4 Stone Temple Lanterns framing podium corners
    buildStoneLantern(room, -5.2, 1.64,  8.6, isSnow);
    buildStoneLantern(room,  5.2, 1.64,  8.6, isSnow);
    buildStoneLantern(room,  8.6, 1.64,  5.2, isSnow);
    buildStoneLantern(room,  8.6, 1.64, -5.2, isSnow);
    // Flanking Corner Trees (Sakura & Maple for Kyoto, Snowy Pines for Snow Island!)
    buildCornerTree(room, -9.4, 0.16,  8.2, isSnow ? PINE_COLS : SAKURA_COLS, isSnow, 1);
    buildCornerTree(room,  8.2, 0.16, -9.4, isSnow ? PINE_COLS : MAPLE_COLS,  isSnow, 2);

    // -----------------------------------------------------------------------
    // ICONIC CONTINUOUS VERMILION-AND-GOLD SACRED HEART PILLAR (心柱)!
    // -----------------------------------------------------------------------
    room.box(0, Y1 + 0.18, 0, 1.48, 0.34, 1.48, GOLD_DEEP, { emit: 0.22 }); // sacred foundation collar
    room.box(0, 13.0, 0, 1.02, 22.8, 1.02, VERMILION);
    for (const fy of [Y1 + 0.36, Y2, Y3, Y4, Y5, Y_ROOF]) {
      room.box(0, fy, 0, 1.24, 0.36, 1.24, GOLD_BRIGHT, { emit: 0.28 }); // golden floor collar rings!
    }

    // -----------------------------------------------------------------------
    // 1F (初層): DAINICHI NYORAI BUDDHA SANCTUARY & INCENSE BURNER
    // -----------------------------------------------------------------------
    const hw1 = 7.2;
    room.box(0, Y1 - 0.04, 0, hw1 * 2, 0.18, hw1 * 2, HINOKI[0]);
    room.box(-hw1, Y1 + 2.2, 0, 0.24, 4.4, hw1 * 2, PLASTER, { layer: 'west' });
    room.box(0, Y1 + 2.2, -hw1, hw1 * 2, 4.4, 0.24, PLASTER, { layer: 'north' });
    for (const px of [-hw1, -3.6, 3.6, hw1]) {
      room.box(px, Y1 + 2.2, -hw1, 0.34, 4.4, 0.34, VERMILION, { layer: 'north' });
      room.box(-hw1, Y1 + 2.2, px, 0.34, 4.4, 0.34, VERMILION, { layer: 'west' });
    }
    // Seated Golden Dainichi Nyorai Buddha on Pink Lotus Pedestal!
    buildGoldenBuddha(room, 2.8, Y1 + 0.08, -3.4, 1.25);
    // Bronze Incense Burner with Rising Smoke!
    room.box(-2.4, Y1 + 0.44, 2.8, 0.84, 0.72, 0.84, BRONZE);
    room.box(-2.4, Y1 + 0.84, 2.8, 0.62, 0.14, 0.62, GOLD_DEEP);
    room.steam.push({ x: -2.4, y: Y1 + 0.98, z: 2.8, spread: 0.24, count: 7 });
    // 4 Glowing Hanging Temple Lanterns
    for (const [lx, lz] of [[-4.2, 3.2], [4.2, 3.2], [3.2, -4.2], [-3.2, -4.2]]) {
      room.box(lx, Y2 - 0.82, lz, 0.38, 0.48, 0.38, '#ffe694', { emit: 0.88 });
    }
    buildPagodaTierEaves(room, hw1, Y2 - 0.08, isSnow);
    addLamp(room, 1.8, Y1 + 3.2, 1.8, 16.0, 0.92, [1.0, 0.84, 0.50]);

    // -----------------------------------------------------------------------
    // 2F (二層): SUTRA SCRIPTURE LIBRARY (大般若経蔵) & READING MONK!
    // -----------------------------------------------------------------------
    const hw2 = 6.3;
    room.box(0, Y2 - 0.08, 0, hw2 * 2, 0.22, hw2 * 2, HINOKI[1]);
    room.box(-hw2, Y2 + 2.1, 0, 0.24, 4.2, hw2 * 2, PLASTER, { layer: 'west' });
    room.box(0, Y2 + 2.1, -hw2, hw2 * 2, 4.2, 0.24, PLASTER, { layer: 'north' });
    // Packed Sutra Scroll Shelves lining BOTH West & North walls!
    buildSutraShelf(room, -hw2 + 0.44, Y2 + 0.06, -1.6, 5.2, 3.55, PI * 0.5, 'west');
    buildSutraShelf(room, -hw2 + 0.44, Y2 + 0.06,  3.2, 3.6, 3.55, PI * 0.5, 'west');
    buildSutraShelf(room, -1.6, Y2 + 0.06, -hw2 + 0.44, 5.2, 3.55, 0, 'north');
    buildSutraShelf(room,  3.2, Y2 + 0.06, -hw2 + 0.44, 3.6, 3.55, 0, 'north');
    // Reading Monk seated beside a low scripture desk
    room.box(2.6, Y2 + 0.34, -2.4, 1.25, 0.12, 0.82, VERMILION_DK);
    room.box(2.6, Y2 + 0.44, -2.4, 0.62, 0.06, 0.42, '#f8f0dc');
    addPerson(room, 2.6, Y2 + 0.08, -1.2, 2.8, 'monk', '#c87c24', GOLD_BRIGHT, 'idle', 6);
    buildPagodaTierEaves(room, hw2, Y3 - 0.08, isSnow);
    addLamp(room, 1.4, Y2 + 3.0, 1.4, 14.0, 0.88, [1.0, 0.84, 0.50]);

    // -----------------------------------------------------------------------
    // 3F (三層): VIBRANT BUDDHIST MANDALA HALL (両界曼荼羅の間) & LOTUS LAMPS!
    // -----------------------------------------------------------------------
    const hw3 = 5.4;
    room.box(0, Y3 - 0.08, 0, hw3 * 2, 0.22, hw3 * 2, HINOKI[0]);
    room.box(-hw3, Y3 + 2.0, 0, 0.24, 4.0, hw3 * 2, PLASTER, { layer: 'west' });
    room.box(0, Y3 + 2.0, -hw3, hw3 * 2, 4.0, 0.24, PLASTER, { layer: 'north' });
    // 4 Colorful Pixel-Art Mandalas!
    buildMandala(room, -hw3 + 0.22, Y3 + 2.05, -2.2, PI * 0.5, 'west');
    buildMandala(room, -hw3 + 0.22, Y3 + 2.05,  2.2, PI * 0.5, 'west');
    buildMandala(room, -2.2, Y3 + 2.05, -hw3 + 0.22, 0, 'north');
    buildMandala(room,  2.2, Y3 + 2.05, -hw3 + 0.22, 0, 'north');
    // 4 Glowing Golden Lotus Lamps & Crimson Meditation Mats!
    for (const [lx, lz] of [[-3.4, 2.6], [-3.4, -1.6], [2.6, -3.4], [-1.6, -3.4]]) {
      room.box(lx, Y3 + 0.42, lz, 0.36, 0.68, 0.36, GOLD_DEEP);
      room.box(lx, Y3 + 0.88, lz, 0.64, 0.38, 0.64, '#ffe678', { emit: 0.78 });
    }
    for (const [mx, mz] of [[2.2, 2.2], [-2.2, 2.2], [2.2, -1.2]]) {
      room.box(mx, Y3 + 0.08, mz, 1.45, 0.08, 1.45, CRIMSON);
    }
    buildPagodaTierEaves(room, hw3, Y4 - 0.08, isSnow);
    addLamp(room, 1.2, Y3 + 2.8, 1.2, 14.0, 0.90, [1.0, 0.84, 0.48]);

    // -----------------------------------------------------------------------
    // 4F (四層): HANGING BRONZE TEMPLE BELL (梵鐘) & RITUAL TAIKO DRUMS!
    // -----------------------------------------------------------------------
    const hw4 = 4.6;
    room.box(0, Y4 - 0.08, 0, hw4 * 2, 0.22, hw4 * 2, HINOKI[1]);
    room.box(-hw4, Y4 + 1.9, 0, 0.24, 3.8, hw4 * 2, PLASTER, { layer: 'west' });
    room.box(0, Y4 + 1.9, -hw4, hw4 * 2, 3.8, 0.24, PLASTER, { layer: 'north' });
    // Glowing golden lattice windows
    room.box(-hw4 + 0.16, Y4 + 2.0, 1.6, 0.14, 1.65, 1.65, '#ffe89c', { layer: 'west', emit: 0.68 });
    room.box(1.6, Y4 + 2.0, -hw4 + 0.16, 1.65, 1.65, 0.14, '#ffe89c', { layer: 'north', emit: 0.68 });
    // Suspended Bronze Temple Bell (梵鐘)
    room.box(2.1, Y4 + 3.15, -1.6, 0.18, 0.95, 0.18, BRONZE);
    room.box(2.1, Y4 + 2.15, -1.6, 1.22, 1.45, 1.22, BRONZE);
    room.box(2.1, Y4 + 1.42, -1.6, 1.38, 0.22, 1.38, '#2e3834');
    // Twin Ceremonial Temple Taiko Drums (法鼓)
    for (const [dx, dz] of [[-2.2, 1.8], [2.4, 1.4]]) {
      room.box(dx, Y4 + 0.42, dz, 0.96, 0.68, 0.56, VERMILION_DK);
      room.box(dx, Y4 + 1.08, dz, 1.05, 1.05, 0.68, '#7a4422');
      room.box(dx, Y4 + 1.08, dz, 0.92, 0.92, 0.74, '#f8eed4');
    }
    buildPagodaTierEaves(room, hw4, Y5 - 0.08, isSnow);
    addLamp(room, 1.0, Y4 + 2.6, 1.0, 13.0, 0.88, [1.0, 0.84, 0.48]);

    // -----------------------------------------------------------------------
    // 5F (五層): RADIANT 24K GOLD-LEAF RELIQUARY CHAMBER (黄金舎利殿)!
    // -----------------------------------------------------------------------
    const hw5 = 3.8;
    room.box(0, Y5 - 0.08, 0, hw5 * 2, 0.24, hw5 * 2, GOLD_DEEP, { emit: 0.20 });
    room.box(-hw5, Y5 + 1.9, 0, 0.24, 3.8, hw5 * 2, GOLD_24K[0], { layer: 'west', emit: 0.34 });
    room.box(0, Y5 + 1.9, -hw5, hw5 * 2, 3.8, 0.24, GOLD_24K[1], { layer: 'north', emit: 0.34 });
    // Golden Reliquary Buddha inside 5F!
    buildGoldenBuddha(room, 1.8, Y5 + 0.12, -1.8, 0.95);
    room.box(-1.8, Y5 + 0.62, -1.8, 1.45, 1.05, 1.45, GOLD_BRIGHT, { emit: 0.36 });
    addLamp(room, 0.8, Y5 + 2.2, 0.8, 14.0, 1.15, [1.0, 0.88, 0.44]);

    // -----------------------------------------------------------------------
    // TOP 5TH-TIER CURVED PAGODA ROOF + TOWERING 9-RING GOLDEN SORIN SPIRE!
    // -----------------------------------------------------------------------
    const rBase = hw5 * 2 + 5.6;
    const roofSteps = 14;
    for (let k = 0; k < roofSteps; k++) {
      const t = k / (roofSteps - 1);
      const ry = Y_ROOF + Math.pow(t, 1.38) * 3.55;
      const lw = rBase * (1 - t * 0.86);
      room.box(0, ry, 0, lw, 0.20, lw, pick(TILE_DARK, k));
      if (isSnow && k <= 10) {
        room.box(0, ry + 0.12, 0, lw * 0.92, 0.10, lw * 0.92, pick(SNOW_COLS, k));
      }
      if (k === 0) {
        for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
          room.box(sx * (lw * 0.52), ry + 0.24, sz * (lw * 0.52), 0.78, 0.18, 0.78, TILE_DARK[0], {
            pitch: -sz * 0.32, roll: sx * 0.32
          });
          room.box(sx * (lw * 0.54), ry - 0.32, sz * (lw * 0.54), 0.24, 0.34, 0.24, GOLD_BRIGHT, { emit: 0.34 }); // wind bells!
        }
      }
    }
    buildGoldenSorin(room, Y_ROOF + 3.65);

    // Warm museum daylight bounce lights
    addLamp(room,  7.0, 18.0,  9.5, 30.0, 0.72, [1.0, 0.94, 0.84]);
    addLamp(room, -6.5, 14.0, 10.5, 24.0, 0.58, [1.0, 0.92, 0.80]);

    const exitDoorBox = { min: [-3.0, 0, 8.5], max: [3.0, 3.6, 11.4] };
    const spec = { title, w: W, d: D, floors: 5, fh: 4.3, theme: 'temple' };
    return { room, bounds: { w: W, h: H_TOTAL, d: D }, exitDoorBox, spec };
  }

  H.InteriorPagoda = { build };
})();
