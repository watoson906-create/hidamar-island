// Dedicated Museum-Grade Interior Module v147: Kyoto Kiyomizu-dera Grand Main Temple (京都・清水寺大本堂)
// Iconic Kakezukuri Overhanging Timber Stage + Otowa-no-Taki 3-Stream Waterfall + Golden Thousand-Armed Kannon Sanctuary!
// Modeled faithfully after the Kiyomizu-dera dollhouse blueprint:
//   Lower Level: Dramatic Mossy Granite Cliffside, 6-Tier Interlocking Dark-Zelkova Kakezukuri Timber Scaffolding
//                (30+ massive vertical pillars + crossbeams on stone piers), Otowa-no-Taki 3 Sacred Waterfall Streams
//                pouring into an Emerald Stone Basin with Rising Mist & Stone Lanterns, Crimson Autumn Maples & Pink Sakura
//   Upper Level: Projecting Grand Hinoki Timber Kiyomizu Stage with Carved Railings, Bronze Incense Burner (常香炉)
//                with Rising Smoke, Grand Offering Box (大賽銭箱), Flanking Wing Pavilions, and Open-Cutaway Main Sanctuary
//                housing the Black-and-Gold Lacquer Zushi Shrine, Sculpted Golden Thousand-Armed Kannon (千手観音),
//                Twin Golden Lotus Lamps & Glowing Crimson Temple Lanterns, crowned by a Sweeping Curved Hinoki-Bark Roof!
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

  // Kyoto Kiyomizu-dera Weathered Zelkova, Autumn Maple, Sakura & Otowa Waterfall Palette
  const CLIFF_ROCK   = ['#747872', '#828680', '#646862', '#8e928c'];
  const MOSS_COLS    = ['#4a7a34', '#588a40', '#3c682a', '#649848'];
  const ZELKOVA      = ['#583620', '#664026', '#4a2c1a', '#70482c'];
  const HINOKI       = ['#cfa268', '#d9ac72', '#c4965c', '#deb47a'];
  const BARK_ROOF    = ['#3c2a1e', '#463224', '#322218', '#4e3828'];
  const GOLD_24K     = ['#f2c842', '#fad452', '#e6ba34', '#ffe06a'];
  const GOLD_BRIGHT  = '#ffda54';
  const GOLD_DEEP    = '#c89220';
  const LACQUER_BLK  = '#1a1716';
  const PLASTER      = '#f4eee0';
  const CRIMSON_LAMP = '#dc2c2c';
  const MAPLE_COLS   = ['#c8221e', '#dc3424', '#a81818', '#e84c28', '#b81e1c'];
  const SAKURA_COLS  = ['#f69cb6', '#fab9cc', '#ea7fa0', '#fdd2de'];
  const WATER_COLS   = ['#42b8a8', '#56ccc0', '#38a698', '#7ce6dc'];

  const pick = (arr, i) => arr[((i % arr.length) + arr.length) % arr.length];

  function hash(a, b, c = 0) {
    let n = Math.sin(a * 127.1 + b * 311.7 + c * 74.7) * 43758.5453;
    return n - Math.floor(n);
  }

  function addLamp(r, x, y, z, rad = 14.0, power = 0.72, col = [1.0, 0.84, 0.50]) {
    const item = { x, y, z, rad, int: power, base: power, r: col[0], g: col[1], b: col[2] };
    r.lights.push(item);
    return item;
  }

  function addPerson(r, x, y, z, yaw, role, shirtHex, obiHex = '#e6c278', state = 'idle', style = 3) {
    r.people.push({
      x, y, z, yaw, scale: 0.98,
      a: {
        id: 1100 + r.people.length, role,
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
  // BESPOKE KYOTO KIYOMIZU-DERA MICRO-VOXEL PRIMITIVES
  // =========================================================================

  // Sculpted Autumn Crimson Maple or Blooming Pink Sakura Tree
  function buildSeasonalTree(r, x, y, z, palette, scale = 1.0, seed = 1) {
    r.box(x, y + 0.75 * scale, z, 0.30 * scale, 1.55 * scale, 0.30 * scale, '#482e20');
    r.box(x - 0.24 * scale, y + 1.55 * scale, z + 0.08 * scale, 0.20 * scale, 0.88 * scale, 0.20 * scale, '#482e20', { roll: 0.42 });
    r.box(x + 0.26 * scale, y + 1.60 * scale, z - 0.06 * scale, 0.20 * scale, 0.85 * scale, 0.20 * scale, '#482e20', { roll: -0.45 });
    for (let i = 0; i < 42; i++) {
      const a = hash(i, seed, 4) * PI * 2;
      const rad = (0.18 + Math.pow(hash(i, seed, 5), 0.65) * 1.48) * scale;
      const by = y + (1.85 + (hash(i, seed, 6) - 0.35) * 1.15) * scale;
      const s = (0.30 + hash(i, seed, 7) * 0.24) * scale;
      r.box(x + Math.cos(a) * rad, by, z + Math.sin(a) * rad * 0.9, s, s * 0.82, s, pick(palette, i), { emit: 0.14 });
    }
  }

  // Stone Temple Lantern (石灯籠)
  function buildStoneLantern(r, x, y, z) {
    r.box(x, y + 0.14, z, 0.68, 0.24, 0.68, CLIFF_ROCK[0]);
    r.box(x, y + 0.58, z, 0.28, 0.70, 0.28, CLIFF_ROCK[1]);
    r.box(x, y + 1.00, z, 0.62, 0.16, 0.62, CLIFF_ROCK[2]);
    r.box(x, y + 1.28, z, 0.44, 0.40, 0.44, '#ffe49c', { emit: 0.78 });
    r.box(x, y + 1.58, z, 0.82, 0.18, 0.82, CLIFF_ROCK[3]);
    r.box(x, y + 1.78, z, 0.36, 0.20, 0.36, CLIFF_ROCK[1]);
  }

  // Timber Stage Railing (清水の舞台・高欄)
  function buildTimberRailing(r, x0, z0, x1, z1, yBase) {
    const len = Math.hypot(x1 - x0, z1 - z0);
    if (len < 0.2) return;
    const ux = (x1 - x0) / len, uz = (z1 - z0) / len;
    const yaw = Math.atan2(ux, uz);
    const mx = (x0 + x1) * 0.5, mz = (z0 + z1) * 0.5;
    r.box(mx, yBase + 0.94, mz, 0.16, 0.12, len + 0.18, HINOKI[0], { yaw });
    r.box(mx, yBase + 0.54, mz, 0.12, 0.08, len + 0.10, HINOKI[2], { yaw });
    r.box(mx, yBase + 0.14, mz, 0.14, 0.10, len + 0.10, ZELKOVA[0], { yaw });
    const posts = Math.max(3, Math.round(len / 0.76));
    for (let i = 0; i <= posts; i++) {
      const t = i / posts;
      r.box(x0 + (x1 - x0) * t, yBase + 0.52, z0 + (z1 - z0) * t, 0.10, 0.88, 0.10, HINOKI[1]);
    }
  }

  // Glowing Crimson Standing Temple Lantern (朱提灯)
  function buildCrimsonLantern(r, x, y, z) {
    r.box(x, y + 0.08, z, 0.52, 0.14, 0.52, ZELKOVA[2]);
    r.box(x, y + 0.78, z, 0.14, 1.32, 0.14, ZELKOVA[2]);
    r.box(x, y + 1.68, z, 0.54, 0.68, 0.54, CRIMSON_LAMP, { emit: 0.88 });
    r.box(x, y + 1.68, z, 0.58, 0.18, 0.58, '#ffae48', { emit: 0.92 });
    r.box(x, y + 2.08, z, 0.68, 0.12, 0.68, ZELKOVA[2]);
    addLamp(r, x, y + 1.7, z, 10.0, 0.64, [1.0, 0.42, 0.24]);
  }

  // Sculpted Golden Thousand-Armed Kannon Statue (十一面千手観音像) inside Zushi Shrine!
  function buildThousandArmedKannon(r, x, y, z) {
    // Black-and-Gold Lacquer Zushi Altar & Shrine Canopy
    r.box(x, y + 0.42, z, 4.4, 0.84, 2.2, LACQUER_BLK);
    r.box(x, y + 0.88, z, 4.6, 0.10, 2.35, GOLD_BRIGHT, { emit: 0.26 });
    r.box(x, y + 0.10, z, 4.7, 0.16, 2.45, GOLD_DEEP);
    // Tall Black-and-Gold Shrine Backdrop & Roof
    r.box(x, y + 2.85, z - 0.78, 3.4, 4.05, 0.28, LACQUER_BLK);
    for (const sx of [-1.62, 1.62]) {
      r.box(x + sx, y + 2.85, z + 0.22, 0.22, 4.05, 0.22, GOLD_BRIGHT, { emit: 0.26 });
    }
    r.box(x, y + 4.92, z - 0.28, 3.85, 0.28, 1.55, LACQUER_BLK);
    r.box(x, y + 4.76, z - 0.28, 3.95, 0.10, 1.62, GOLD_BRIGHT, { emit: 0.34 });
    // Radiant Golden Halo & Radiating Thousand Arms (千手光背)!
    for (let k = 0; k < 12; k++) {
      const a = -PI * 0.75 + (k / 11) * PI * 1.5;
      r.box(x + Math.cos(a) * 0.88, y + 2.75 + Math.sin(a) * 0.88, z - 0.34, 0.78, 0.12, 0.10, pick(GOLD_24K, k), {
        emit: 0.42, roll: a
      });
    }
    // Lotus Pedestal + Standing Golden Kannon Body & 11-Faced Crown!
    r.box(x, y + 1.12, z - 0.12, 1.35, 0.34, 1.15, GOLD_DEEP, { emit: 0.24 });
    r.box(x, y + 1.38, z - 0.12, 1.08, 0.22, 0.92, GOLD_BRIGHT, { emit: 0.34 });
    r.box(x, y + 2.45, z - 0.12, 0.68, 1.95, 0.54, GOLD_BRIGHT, { emit: 0.46 });
    r.box(x, y + 3.62, z - 0.12, 0.42, 0.46, 0.42, '#ffe678', { emit: 0.52 });
    r.box(x, y + 4.02, z - 0.12, 0.52, 0.36, 0.36, '#fff098', { emit: 0.56 }); // 11-faced golden crown!
    // Twin Glowing Golden Lotus Lamps (常花・黄金蓮華灯) flanking the Altar!
    for (const sx of [-1.85, 1.85]) {
      r.box(x + sx, y + 1.24, z + 0.38, 0.38, 0.62, 0.38, GOLD_DEEP);
      r.box(x + sx, y + 1.72, z + 0.38, 0.78, 0.48, 0.78, GOLD_BRIGHT, { emit: 0.68 });
      r.box(x + sx, y + 2.04, z + 0.38, 0.46, 0.34, 0.46, '#fff09c', { emit: 0.82 });
    }
    addLamp(r, x, y + 2.8, z + 0.8, 16.0, 1.15, [1.0, 0.86, 0.44]);
  }

  // Sweeping Curved Hinoki-Bark Wing Roof (左右翼廊の檜皮葺き屋根)
  function buildBarkWingRoof(r, cx, cz, w, d, yBase) {
    const steps = 9;
    for (let k = 0; k < steps; k++) {
      const t = k / (steps - 1);
      const ry = yBase + Math.pow(t, 1.32) * 2.45;
      const lw = w * (1 - t * 0.36);
      const ld = d * (1 - t * 0.82);
      r.box(cx, ry, cz, lw, 0.18, ld, pick(BARK_ROOF, k));
    }
    r.box(cx, yBase + 2.62, cz, w * 0.66, 0.28, 0.46, '#281e18');
  }

  // =========================================================================
  // MAIN KYOTO KIYOMIZU-DERA GRAND MAIN TEMPLE BUILDER
  // =========================================================================
  function build(building) {
    const W = 13.0, D = 13.0, H_TOTAL = 24.4;
    const title = '京都・清水寺大本堂';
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

    const Y_BASE = 0.0, Y_STAGE = 9.4, Y_ROOF = 15.8;

    // -----------------------------------------------------------------------
    // LOWER LEVEL: MOSSY CLIFFSIDE, 6-TIER KAKEZUKURI STILTS & OTOWA WATERFALL!
    // -----------------------------------------------------------------------
    // Diorama ground plinth & front pilgrim footpath
    room.box(0, Y_BASE - 0.38, 0, 24.4, 0.68, 24.4, '#4e3826');
    room.box(-2.0, Y_BASE + 0.06, 10.2, 16.5, 0.22, 3.2, '#b8a888'); // sandy footpath
    room.box(-10.0, Y_BASE + 0.08, 10.2, 4.0, 0.26, 3.2, MOSS_COLS[0]);

    // Dramatic Stepped Mossy Granite Cliffside rising toward the rear (-Z) and left (-X)!
    for (let tier = 0; tier < 8; tier++) {
      const ty = Y_BASE + 0.55 + tier * 1.12;
      const cz = -11.4 + (7 - tier) * 1.18;
      // Back mountain cliff mass under Main Hall
      room.box(-1.5, ty, -6.5 - tier * 0.45, 20.5, 1.24, 10.0 - tier * 0.55, pick(CLIFF_ROCK, tier));
      // Steep left mossy cliff flank under left wing pavilion
      room.box(-10.2, ty, 3.2 - tier * 0.72, 3.4, 1.24, 11.4 - tier * 1.15, pick(CLIFF_ROCK, tier + 1));
      room.box(-10.2, ty + 0.64, 3.2 - tier * 0.72, 3.2, 0.16, 11.2 - tier * 1.15, pick(MOSS_COLS, tier));
      // Right sloping hillside beside Otowa Waterfall
      if (tier < 6) {
        room.box(9.6, ty, -2.5 - tier * 1.25, 4.4, 1.24, 9.2 - tier * 1.1, pick(CLIFF_ROCK, tier + 2));
        room.box(9.6, ty + 0.64, -2.5 - tier * 1.25, 4.2, 0.18, 9.0 - tier * 1.1, pick(MOSS_COLS, tier + 1));
      }
    }

    // === ICONIC 6-TIER INTERLOCKING KAKEZUKURI TIMBER SCAFFOLDING (懸造り大木組み)! ===
    const colXs = [-7.8, -5.4, -3.0, -0.6, 1.8, 4.2];
    const colZs = [2.2, 4.6, 7.0, 9.0];
    // 24 Massive Vertical Zelkova Pillars planted on Granite Foundation Stones!
    for (let xi = 0; xi < colXs.length; xi++) {
      for (let zi = 0; zi < colZs.length; zi++) {
        const px = colXs[xi], pz = colZs[zi];
        room.box(px, Y_BASE + 0.24, pz, 0.64, 0.44, 0.64, CLIFF_ROCK[1]); // granite soseki stone
        room.box(px, Y_BASE + Y_STAGE * 0.5, pz, 0.40, Y_STAGE, 0.40, pick(ZELKOVA, xi + zi));
      }
    }
    // 6 Horizontal Tiers of Interlocking Mortise-and-Tenon Crossbeams (貫)!
    for (let t = 0; t < 6; t++) {
      const by = Y_BASE + 1.45 + t * 1.42;
      // Beams running along X across all 4 depth rows
      for (const pz of colZs) {
        room.box(-1.8, by, pz, 12.6, 0.26, 0.26, pick(ZELKOVA, t));
      }
      // Beams running along Z across all 6 column rows
      for (const px of colXs) {
        room.box(px, by + 0.22, 5.6, 0.26, 0.26, 7.4, pick(ZELKOVA, t + 1));
      }
    }
    // Extra supporting stilts under right wing pavilion
    for (const px of [6.6, 9.2]) for (const pz of [-1.2, 1.6]) {
      room.box(px, Y_BASE + Y_STAGE * 0.5, pz, 0.38, Y_STAGE, 0.38, ZELKOVA[0]);
    }

    // === OTOWA-NO-TAKI SACRED 3-STREAM WATERFALL (音羽の滝) & EMERALD BASIN! ===
    const wfX = 7.8, wfZ = 6.8;
    // Upper stone waterfall ledge & emerald pool
    room.box(wfX, Y_BASE + 3.6, wfZ - 2.6, 4.6, 0.65, 2.6, CLIFF_ROCK[0]);
    room.box(wfX, Y_BASE + 3.92, wfZ - 2.6, 4.0, 0.16, 2.0, WATER_COLS[0], { emit: 0.36 });
    // 3 Iconic Vertical Sparkling Waterfall Streams (延命長寿・恋愛成就・学業成就)!
    for (const ox of [-1.25, 0.0, 1.25]) {
      room.box(wfX + ox, Y_BASE + 2.25, wfZ - 1.15, 0.42, 3.45, 0.28, WATER_COLS[3], { emit: 0.58 });
      room.box(wfX + ox, Y_BASE + 0.65, wfZ - 0.95, 0.86, 0.22, 0.72, '#eafcfc', { emit: 0.62 }); // white splash foam!
      room.steam.push({ x: wfX + ox, y: Y_BASE + 0.88, z: wfZ - 0.8, spread: 0.48, count: 7 });
    }
    // Lower Emerald Stone Plunge Basin + Flanking Stone Lanterns!
    room.box(wfX, Y_BASE + 0.28, wfZ + 1.4, 5.2, 0.56, 4.4, CLIFF_ROCK[1]);
    room.box(wfX, Y_BASE + 0.48, wfZ + 1.4, 4.5, 0.20, 3.7, WATER_COLS[1], { emit: 0.42 });
    buildStoneLantern(room, wfX - 2.8, Y_BASE + 0.06, wfZ + 2.6);
    buildStoneLantern(room, wfX + 2.8, Y_BASE + 0.06, wfZ + 2.6);
    addLamp(room, wfX, Y_BASE + 2.2, wfZ + 0.4, 12.0, 0.78, [0.46, 0.94, 0.92]);

    // Lush Crimson Autumn Maples (紅葉) & Blooming Pink Sakura (桜) on the Right Cliffside!
    buildSeasonalTree(room,  5.2, Y_BASE + 1.8,  4.8, MAPLE_COLS, 1.15, 1);
    buildSeasonalTree(room, 10.0, Y_BASE + 2.6,  3.2, MAPLE_COLS, 1.18, 2);
    buildSeasonalTree(room, 10.6, Y_BASE + 1.6,  6.2, SAKURA_COLS, 0.95, 3);
    buildSeasonalTree(room, 10.4, Y_BASE + 4.8, -0.4, SAKURA_COLS, 1.05, 4);
    buildSeasonalTree(room, 10.6, Y_BASE + 6.4, -4.6, SAKURA_COLS, 1.12, 5);

    // Lower pilgrims admiring the towering wooden stilts
    addPerson(room, -6.2, Y_BASE + 0.18, 10.4, 0.3, 'pilgrim', '#d44658', '#f2d070', 'idle', 5);
    addPerson(room, -3.4, Y_BASE + 0.18, 10.6, -0.4, 'pilgrim', '#345878', '#e6c478', 'idle', 2);

    // -----------------------------------------------------------------------
    // UPPER LEVEL: GRAND KIYOMIZU WOODEN STAGE & GOLDEN KANNON SANCTUARY!
    // -----------------------------------------------------------------------
    // Grand Projecting Hinoki Timber Stage (清水の舞台) + Wing Decks!
    room.box(-1.8, Y_STAGE - 0.16, 5.4, 13.4, 0.36, 8.2, HINOKI[0]);
    room.box(-1.8, Y_STAGE + 0.05, 5.4, 13.0, 0.08, 7.8, HINOKI[1]);
    // Main Sanctuary Floor behind Stage (x ∈ [-7.6, +6.6], z ∈ [-9.6, +1.5])
    room.box(-0.5, Y_STAGE - 0.16, -4.0, 14.6, 0.36, 11.4, HINOKI[2]);
    // Left & Right Wing Pavilion Decks
    room.box(-9.6, Y_STAGE - 0.16, 0.4, 4.2, 0.36, 9.6, HINOKI[1]);
    room.box( 8.6, Y_STAGE - 0.16, -1.6, 4.6, 0.36, 9.6, HINOKI[1]);

    // Continuous Carved Timber Railings (高欄) wrapping the overhanging Kiyomizu Stage!
    buildTimberRailing(room, -8.3, 9.3,  4.7, 9.3, Y_STAGE);
    buildTimberRailing(room, -8.3, 5.2, -8.3, 9.3, Y_STAGE);
    buildTimberRailing(room,  4.7, 3.2,  4.7, 9.3, Y_STAGE);
    buildTimberRailing(room, -11.5, 5.0, -8.3, 5.0, Y_STAGE);
    buildTimberRailing(room,   4.7, 3.0, 10.8, 3.0, Y_STAGE);

    // Bronze Temple Incense Burner (常香炉) with Rising Smoke + Grand Wooden Offering Box (大賽銭箱)!
    room.box(-1.8, Y_STAGE + 0.56, 6.2, 1.15, 0.96, 1.15, '#465850');
    room.box(-1.8, Y_STAGE + 1.12, 6.2, 1.32, 0.24, 1.32, '#546a60');
    room.steam.push({ x: -1.8, y: Y_STAGE + 1.32, z: 6.2, spread: 0.32, count: 8 });
    // Grand Wooden Offering Box (大賽銭箱) with horizontal slatted grating!
    room.box(-1.0, Y_STAGE + 0.64, 3.4, 3.2, 1.18, 1.48, '#8a522a');
    for (let i = -3; i <= 3; i++) {
      room.box(-1.0 + i * 0.40, Y_STAGE + 1.26, 3.4, 0.14, 0.08, 1.36, HINOKI[0]);
    }

    // === MAIN SANCTUARY (本堂内陣): MASSIVE CEDAR PILLARS, CRIMSON LANTERNS & KANNON SHRINE! ===
    room.box(-7.5, Y_STAGE + 3.1, -4.0, 0.28, 6.2, 11.0, PLASTER, { layer: 'west' });
    room.box(-0.5, Y_STAGE + 3.1, -9.5, 14.4, 6.2, 0.28, PLASTER, { layer: 'north' });
    // Massive Cylindrical Dark-Cedar Temple Columns framing the open cutaway!
    for (const [cx, cz] of [[-5.6, 1.2], [-3.2, 1.2], [2.4, 1.2], [5.4, 1.2], [-5.6, -4.8], [5.4, -4.8]]) {
      room.box(cx, Y_STAGE + 3.2, cz, 0.68, 6.4, 0.68, ZELKOVA[0]);
      room.box(cx, Y_STAGE + 0.18, cz, 0.82, 0.28, 0.82, ZELKOVA[2]);
    }
    // 4 Glowing Crimson Standing Temple Lanterns (朱提灯)
    buildCrimsonLantern(room, -6.2, Y_STAGE + 0.06, 2.2);
    buildCrimsonLantern(room, -4.2, Y_STAGE + 0.06, -2.4);
    buildCrimsonLantern(room,  3.8, Y_STAGE + 0.06, 2.2);
    buildCrimsonLantern(room,  3.6, Y_STAGE + 0.06, -2.4);

    // Centerpiece Golden Thousand-Armed Kannon Shrine (十一面千手観音厨子)!
    buildThousandArmedKannon(room, -0.8, Y_STAGE + 0.06, -5.8);

    // Pilgrims admiring the view & praying on the Kiyomizu Stage!
    addPerson(room, -5.8, Y_STAGE + 0.10, 8.2, 0.2, 'visitor', '#345882', '#e8c474', 'idle', 1);
    addPerson(room, -4.6, Y_STAGE + 0.10, 8.2, 0.1, 'visitor', '#d64860', '#f6d884', 'idle', 5);
    addPerson(room,  0.8, Y_STAGE + 0.10, 8.0, -0.2, 'visitor', '#3a6c52', '#e4c278', 'idle', 7);
    addPerson(room, -2.6, Y_STAGE + 0.10, 5.2, 3.0, 'worshipper', '#6a3c74', '#e8c678', 'idle', 10);

    // Flanking Wing Pavilion Pillars & Curved Hinoki-Bark Wing Roofs!
    for (const [wx, wz] of [[-11.2, 4.6], [-8.4, 4.6], [-11.2, -3.6], [6.6, 2.6], [10.4, 2.6], [10.4, -5.8]]) {
      room.box(wx, Y_STAGE + 2.4, wz, 0.34, 4.8, 0.34, ZELKOVA[0]);
    }
    buildBarkWingRoof(room, -9.6,  0.4, 5.4, 10.6, Y_STAGE + 4.75);
    buildBarkWingRoof(room,  8.6, -1.6, 5.8, 10.6, Y_STAGE + 4.75);

    // -----------------------------------------------------------------------
    // SWEEPING MASSIVE CURVED HINOKI-BARK MAIN ROOF (檜皮葺き入母屋大屋根)!
    // -----------------------------------------------------------------------
    const rX = -0.5, rZ = -4.2, rBaseW = 19.2, rBaseD = 14.8;
    const roofSteps = 18;
    for (let k = 0; k < roofSteps; k++) {
      const t = k / (roofSteps - 1);
      const ry = Y_ROOF + Math.pow(t, 1.32) * 5.65;
      const lw = rBaseW * (1 - t * 0.44);
      const ld = rBaseD * (1 - t * 0.86);
      // Cut away front-lower roof edge (k < 6) slightly backward so Kannon Sanctuary stays 100% sunlit!
      const zShift = k < 6 ? -(6 - k) * 0.42 : 0;
      const cutD = k < 6 ? ld - (6 - k) * 0.84 : ld;
      room.box(rX, ry, rZ + zShift, lw, 0.24, Math.max(1.2, cutD), pick(BARK_ROOF, k));
    }
    // Heavy Main Ridge Beam (大棟) with Onigawara End Finials
    const ridgeY = Y_ROOF + 5.82;
    const ridgeW = rBaseW * 0.56;
    room.box(rX, ridgeY, rZ, ridgeW, 0.46, 0.86, '#281e18');
    room.box(rX - ridgeW * 0.5, ridgeY + 0.22, rZ, 0.36, 0.68, 0.96, '#221a14');
    room.box(rX + ridgeW * 0.5, ridgeY + 0.22, rZ, 0.36, 0.68, 0.96, '#221a14');

    // Warm sunlit daylight bounce lights
    addLamp(room,  6.5, 16.0,  9.5, 28.0, 0.72, [1.0, 0.94, 0.84]);
    addLamp(room, -6.5, 13.0, 11.0, 24.0, 0.60, [1.0, 0.92, 0.80]);

    const exitDoorBox = { min: [-6.0, 0, 9.0], max: [2.0, 3.6, 12.6] };
    const spec = { title, w: W, d: D, floors: 2, fh: 6.2, theme: 'temple' };
    return { room, bounds: { w: W, h: H_TOTAL, d: D }, exitDoorBox, spec };
  }

  H.InteriorKiyomizu = { build };
})();
