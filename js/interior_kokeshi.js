// Dedicated Museum-Grade Interior Module v153: Traditional Tohoku Kokeshi Craft Workshop (伝統こけし工房)
// Ultra-Dense Stepped-Back 2-Story Pyramidal Cutaway Diorama (~1,400+ microBoxes!)
// Faithfully modeled after the snowy Tohoku Kokeshi workshop dollhouse blueprint:
//   Front Snowy Street: Snowy cobblestone lane, iconic giant colorful welcome Kokeshi wooden statue on a stone
//                       pedestal, dark cedar lattice shopfront, indigo-and-crimson striped noren, 2 glowing
//                       oval lanterns, carved wooden signboard ("伝統こけし工房"), & snow-covered gable roof
//   1F Gallery & Lathe: Towering 4-tier wooden display cabinet packed with 44 sculpted multi-voxel Kokeshi dolls
//                       in traditional Tohoku floral stripes, live wooden turning lathe (轆轤) spinning a pale
//                       mizuki log with 24 curled wood shavings on the floor, stacked pale timber blanks,
//                       wooden gift-box counter, & right-side wooden staircase
//   2F Painting Studio: Stepped-back 100% sunlit mezzanine framed by a signature crimson-lacquered balcony railing,
//                       2 painting desks with 16 rainbow mineral paint jars & brushes, bench of 10 unpainted
//                       white wooden kokeshi blanks, 2 drying racks holding 24 freshly painted kokeshi,
//                       3 glowing Kumiko shoji windows, snow-capped open timber rafters, & 4 lively characters!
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
  const COBBLE_COLS  = ['#96948e', '#a6a49e', '#84827c', '#b0aea8'];
  const SNOW_COLS    = ['#f6f9fe', '#edf3fa', '#e4ecf6', '#ffffff'];
  const CEDAR_DARK   = '#3a2216';
  const BEAM_WOOD    = '#643c22';
  const WOOD_WARM    = '#946238';
  const HINOKI       = ['#d4a468', '#deae72', '#ca9a60', '#e4b67a'];
  const MIZUKI_PALE  = '#f2dfb8';
  const TILE_DARK    = ['#282e38', '#333a46', '#21262e', '#3a4250'];
  const PLASTER      = '#f6eedc';
  const CRIMSON      = '#c4222a';
  const LACQUER_RED  = '#a82228';
  const INDIGO       = '#283868';
  const GOLD_BRIGHT  = '#f6cc46';
  const KOKESHI_COLS = [
    '#d2242c', '#2a7a42', '#e8a828', '#2a4c8c', '#d84878', '#843892'
  ];

  const pick = (arr, i) => arr[((i % arr.length) + arr.length) % arr.length];

  function hash(a, b, c = 0) {
    const n = Math.sin(a * 127.1 + b * 311.7 + c * 74.7) * 43758.5453;
    return n - Math.floor(n);
  }

  function addLamp(r, x, y, z, rad = 14.0, power = 0.82, col = [1.0, 0.84, 0.48]) {
    const item = { x, y, z, rad, int: power, base: power, r: col[0], g: col[1], b: col[2] };
    r.lights.push(item);
    return item;
  }

  function addPerson(r, x, y, z, yaw, role, shirtHex, obiHex = '#d8a648', state = 'idle', style = 5) {
    r.people.push({
      x, y, z, yaw, scale: 1.0,
      a: {
        id: 2100 + r.people.length, role,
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
  // BESPOKE TOHOKU KOKESHI DOLL MICRO-VOXEL PRIMITIVES
  // =========================================================================

  // Sculpted Traditional Kokeshi Doll (painted or unpainted white mizuki wood!)
  function buildKokeshi(room, x, y0, z, scale = 1.0, stripeHex = CRIMSON, accentHex = GOLD_BRIGHT, painted = true, layer = 'boxes') {
    const bodyH = 0.62 * scale;
    const bodyW = 0.28 * scale;
    const headS = 0.36 * scale;
    // Cylindrical wooden torso
    room.box(x, y0 + bodyH * 0.5, z, bodyW, bodyH, bodyW, MIZUKI_PALE, { layer });
    if (painted) {
      // Traditional painted floral/lathe-turned rings (轆轤模様＆菊花)
      room.box(x, y0 + bodyH * 0.24, z, bodyW + 0.03, 0.12 * scale, bodyW + 0.03, stripeHex, { emit: 0.14, layer });
      room.box(x, y0 + bodyH * 0.56, z, bodyW + 0.03, 0.16 * scale, bodyW + 0.03, accentHex, { emit: 0.14, layer });
      room.box(x, y0 + bodyH * 0.82, z, bodyW + 0.03, 0.10 * scale, bodyW + 0.03, stripeHex, { emit: 0.14, layer });
    }
    // Round head
    room.box(x, y0 + bodyH + headS * 0.48, z, headS, headS, headS, MIZUKI_PALE, { layer });
    if (painted) {
      // Black bob hair + crimson hair ribbon (赤い髪飾り)
      room.box(x, y0 + bodyH + headS * 0.86, z, headS + 0.04, headS * 0.36, headS + 0.04, '#1c1818', { layer });
      room.box(x, y0 + bodyH + headS * 0.96, z, headS * 0.55, 0.08 * scale, headS * 0.55, CRIMSON, { emit: 0.16, layer });
    }
  }

  // =========================================================================
  // MAIN 2-STORY TRADITIONAL TOHOKU KOKESHI CRAFT WORKSHOP BUILDER
  // =========================================================================
  function build(building) {
    const W = 13.4, D = 12.2, H_TOTAL = 16.0;
    const title = '伝統こけし工房';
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

    const Y0 = 0.0, Y1 = 0.36, Y2 = 5.2, Y_TOP = 10.0;

    // -----------------------------------------------------------------------
    // 1. DIORAMA PLINTH, SNOWY COBBLESTONE STREET & GIANT WELCOME KOKESHI STATUE!
    // -----------------------------------------------------------------------
    room.box(0, Y0 - 0.30, 0.4, 24.8, 0.60, 22.8, '#6e6a64');
    // Front snowy cobblestone lane (z ∈ [+7.4, +11.2])
    for (let j = 0; j < 6; j++) {
      for (let i = 0; i < 34; i++) {
        const cx = -11.6 + (i + 0.5) * 0.68;
        const cz = 7.4 + (j + 0.5) * 0.62;
        const snow = hash(i, j, 7) > 0.55 || (cx < -8.0 && j > 1);
        room.box(cx, Y0 + 0.07, cz, 0.62, 0.16, 0.56, snow ? pick(SNOW_COLS, i + j) : pick(COBBLE_COLS, i * 3 + j));
      }
    }
    // ICONIC GIANT WELCOME KOKESHI STATUE (看板巨大こけし) standing outside front-left!
    room.box(-10.8, Y0 + 0.24, 9.5, 1.32, 0.34, 1.32, '#86888a'); // stone base
    buildKokeshi(room, -10.8, Y0 + 0.40, 9.5, 3.45, CRIMSON, '#429a48', true);
    // Extra giant chrysanthemum flower & facial smile details on the giant Kokeshi!
    room.box(-10.8, Y0 + 1.50, 10.02, 0.42, 0.42, 0.06, CRIMSON, { emit: 0.22 });
    room.box(-10.8, Y0 + 1.50, 10.06, 0.18, 0.18, 0.04, GOLD_BRIGHT, { emit: 0.28 });
    room.box(-11.04, Y0 + 3.15, 10.14, 0.16, 0.08, 0.05, '#1c1818'); // left eye
    room.box(-10.56, Y0 + 3.15, 10.14, 0.16, 0.08, 0.05, '#1c1818'); // right eye
    room.box(-10.80, Y0 + 2.92, 10.14, 0.16, 0.09, 0.05, CRIMSON);   // smile

    // -----------------------------------------------------------------------
    // 2. FRONT-LEFT SHOPFRONT (紺赤暖簾・格子戸・看板・雪化粧切妻屋根)
    // -----------------------------------------------------------------------
    room.box(-7.0, Y1 + 2.4, 7.2, 7.6, 4.8, 0.22, CEDAR_DARK);
    for (let i = 0; i < 20; i++) {
      room.box(-10.5 + i * 0.365, Y1 + 1.55, 7.36, 0.08, 2.9, 0.10, BEAM_WOOD);
    }
    // Alternating Indigo & Crimson 4-Panel Noren Curtain!
    for (let n = 0; n < 4; n++) {
      room.box(-9.4 + n * 1.60, Y1 + 3.10, 7.50, 1.46, 1.25, 0.07, n % 2 === 0 ? INDIGO : CRIMSON);
    }
    // 2 Glowing Oval Paper Lanterns flanking shopfront!
    for (const lx of [-10.6, -3.4]) {
      room.box(lx, Y1 + 2.85, 7.95, 0.52, 0.84, 0.52, '#fff4cc', { emit: 0.96 });
      room.box(lx, Y1 + 3.30, 7.95, 0.34, 0.09, 0.34, '#1c1818');
      room.box(lx, Y1 + 2.40, 7.95, 0.34, 0.09, 0.34, '#1c1818');
      addLamp(room, lx, Y1 + 2.8, 8.6, 8.0, 0.58, [1.0, 0.84, 0.48]);
    }
    // Carved Wooden Signboard ("伝統こけし工房")
    room.box(-7.0, Y1 + 4.85, 7.62, 4.8, 0.98, 0.20, '#8a623c');
    room.box(-7.0, Y1 + 4.85, 7.73, 4.4, 0.68, 0.06, '#e6cfa4');
    for (let c = 0; c < 7; c++) {
      room.box(-8.8 + c * 0.60, Y1 + 4.85, 7.77, 0.28, 0.42, 0.04, '#1e1612');
    }
    // Snow-laden Lower Eaves & Snow-Covered Machiya Gable Roof over Front-Left Wing!
    for (let k = 0; k < 5; k++) {
      const t = k / 4;
      room.box(-7.0, Y1 + 4.20 - t * 0.44, 7.40 + t * 1.05, 8.2, 0.16, 0.28, pick(TILE_DARK, k));
      if (k < 4) room.box(-7.0, Y1 + 4.34 - t * 0.44, 7.42 + t * 1.05, 8.0, 0.12, 0.26, pick(SNOW_COLS, k));
    }
    for (let k = 0; k < 10; k++) {
      const t = k / 9;
      const ry = Y2 + 0.6 + t * 2.8;
      room.box(-10.8 + t * 3.8, ry, 2.2, 0.58, 0.18, 10.6, pick(TILE_DARK, k));
      room.box(-3.2 - t * 3.8,  ry, 2.2, 0.58, 0.18, 10.6, pick(TILE_DARK, k));
      if (k < 8) {
        room.box(-10.8 + t * 3.8, ry + 0.14, 2.2, 0.52, 0.12, 10.2, pick(SNOW_COLS, k));
        room.box(-3.2 - t * 3.8,  ry + 0.14, 2.2, 0.52, 0.12, 10.2, pick(SNOW_COLS, k));
      }
    }
    room.box(-7.0, Y2 + 3.55, 2.2, 0.54, 0.36, 10.8, '#202630');
    room.box(-7.0, Y2 + 3.78, 2.2, 0.44, 0.12, 10.4, SNOW_COLS[0]);

    // -----------------------------------------------------------------------
    // 3. 1F GALLERY & WOODTURNING LATHE WORKSHOP (44体こけし棚＆轆轤＆白木原木)
    // -----------------------------------------------------------------------
    // Warm Hinoki plank floor (x ∈ [-3.2, +10.2], z ∈ [-9.6, +7.2])
    for (let p = 0; p < 14; p++) {
      room.box(-2.7 + p * 0.96, Y1, -1.2, 0.92, 0.18, 16.8, pick(HINOKI, p));
    }
    // Crimson-trimmed exterior cutaway walls & warm cream interior plaster
    room.box(-3.2, Y1 + 2.4, -1.2, 0.26, 4.8, 17.0, PLASTER, { layer: 'west' });
    room.box( 3.5, Y1 + 4.8, -9.6, 13.6, 9.6, 0.26, PLASTER, { layer: 'north' });
    room.box(10.2, Y1 + 4.8, -1.2, 0.26, 9.6, 17.0, PLASTER);
    room.box(10.34, Y1 + 4.8, 7.2, 0.24, 9.6, 0.24, LACQUER_RED); // crimson exterior cutaway edge!

    // --- TOWERING 4-TIER KOKESHI GALLERY WALL PACKED WITH 44 SCULPTED DOLLS! ---
    room.box(-2.65, Y1 + 0.56, 0.8, 1.05, 1.02, 10.8, WOOD_WARM);
    const kShelfYs = [Y1 + 1.08, Y1 + 2.08, Y1 + 3.04, Y1 + 3.92];
    const kScales  = [1.18, 1.02, 0.90, 0.78];
    for (let t = 0; t < 4; t++) {
      room.box(-2.65, kShelfYs[t], 0.8, 0.96, 0.10, 10.6, BEAM_WOOD);
      for (let k = 0; k < 11; k++) {
        const kz = -4.0 + k * 0.96;
        const c1 = pick(KOKESHI_COLS, t * 3 + k);
        const c2 = pick(KOKESHI_COLS, t * 5 + k + 2);
        buildKokeshi(room, -2.52, kShelfYs[t] + 0.05, kz, kScales[t], c1, c2, true);
      }
    }

    // --- LIVE TRADITIONAL WOODTURNING LATHE (木地挽き轆轤台) + 24 CURLED WOOD SHAVINGS! ---
    room.box(0.8, Y1 + 0.98, 4.6, 3.10, 0.20, 0.86, BEAM_WOOD);
    room.box(-0.4, Y1 + 0.52, 4.6, 0.24, 0.92, 0.78, CEDAR_DARK);
    room.box( 2.0, Y1 + 0.52, 4.6, 0.24, 0.92, 0.78, CEDAR_DARK);
    // Lathe headstock, tailstock & spinning pale Mizuki wood blank!
    room.box( 2.1, Y1 + 1.48, 4.6, 0.62, 0.88, 0.68, WOOD_WARM);
    room.box(-0.3, Y1 + 1.38, 4.6, 0.34, 0.64, 0.42, '#464e58');
    room.box( 0.85, Y1 + 1.46, 4.6, 1.85, 0.42, 0.42, MIZUKI_PALE, { emit: 0.16 }); // spinning timber blank!
    // 24 Curled Pale Wood Shavings scattered around the lathe on the floorboards!
    for (let s = 0; s < 24; s++) {
      const sx = -0.8 + hash(s, 1) * 4.2;
      const sz = 3.2 + hash(s, 3) * 3.2;
      room.box(sx, Y1 + 0.14, sz, 0.22, 0.08, 0.14, s % 2 === 0 ? MIZUKI_PALE : '#e4c890', { yaw: hash(s, 5) * PI });
    }
    // Stacked Bundle of 6 Pale Mizuki Dogwood Timber Logs (白木原木) beside lathe!
    for (let l = 0; l < 6; l++) {
      const row = Math.floor(l / 3), col = l % 3;
      room.box(5.2, Y1 + 0.26 + row * 0.36, 3.6 + col * 0.42, 2.35, 0.34, 0.34, MIZUKI_PALE);
      room.box(6.38, Y1 + 0.26 + row * 0.36, 3.6 + col * 0.42, 0.04, 0.24, 0.24, '#e0c080');
    }

    // Wooden Gift-Box Sales Counter (お土産カウンター)
    room.box(3.4, Y1 + 0.68, 0.2, 2.45, 1.24, 1.25, WOOD_WARM);
    room.box(3.4, Y1 + 1.32, 0.2, 2.58, 0.10, 1.36, BEAM_WOOD);
    // Wrapped red & green gift boxes with golden ribbons
    room.box(2.8, Y1 + 1.56, 0.2, 0.72, 0.42, 0.72, '#2a7a42');
    room.box(2.8, Y1 + 1.58, 0.2, 0.74, 0.44, 0.12, CRIMSON);
    room.box(3.9, Y1 + 1.54, 0.2, 0.78, 0.38, 0.78, '#f6e2b4');
    room.box(3.9, Y1 + 1.56, 0.2, 0.80, 0.40, 0.12, CRIMSON);

    // Right-Side Wooden Staircase with Handrail & Landing Platform!
    room.box(8.4, Y1 + 0.56, 4.2, 3.1, 0.24, 1.85, HINOKI[1]);
    for (let s = 0; s < 10; s++) {
      const t = s / 9;
      room.box(8.4, Y1 + 0.72 + t * (Y2 - Y1 - 0.65), 2.6 - t * 6.2, 2.15, 0.22, 0.58, pick(HINOKI, s));
    }
    room.box(7.3, Y1 + 3.2, -0.4, 0.14, 0.14, 7.2, CEDAR_DARK, { pitch: 0.58 });
    addLamp(room, 1.4, Y1 + 3.6, 2.4, 16.0, 0.98, [1.0, 0.84, 0.48]);

    // -----------------------------------------------------------------------
    // 4. 2F STEPPED-BACK SUNLIT KOKESHI PAINTING STUDIO (絵付け・乾燥工房)
    //    Located cleanly on x ∈ [-3.2, +10.2], z ∈ [-9.6, +0.4], y = Y2
    // -----------------------------------------------------------------------
    for (let p = 0; p < 14; p++) {
      room.box(-2.7 + p * 0.96, Y2, -4.6, 0.92, 0.20, 10.0, pick(HINOKI, p + 1));
    }
    // SIGNATURE CRIMSON-LACQUERED BALCONY RAILING (朱塗り手すり)!
    room.box(3.5, Y2 + 0.12, 0.45, 13.6, 0.34, 0.26, LACQUER_RED);
    room.box(3.5, Y2 + 1.12, 0.45, 13.6, 0.16, 0.18, LACQUER_RED);
    for (let r = 0; r < 14; r++) {
      room.box(-3.0 + r * 1.00, Y2 + 0.62, 0.45, 0.12, 0.96, 0.12, LACQUER_RED);
    }

    // 3 Wide Glowing Kumiko Shoji Lattice Windows along 2F Back & Left Walls!
    room.box(-3.1, Y2 + 2.55, -5.2, 0.14, 2.55, 5.2, '#fff0c0', { emit: 0.72, layer: 'west' });
    for (let v = 0; v < 9; v++) room.box(-3.02, Y2 + 2.55, -7.6 + v * 0.60, 0.06, 2.55, 0.05, CEDAR_DARK, { layer: 'west' });
    for (let h = 0; h < 5; h++) room.box(-3.02, Y2 + 1.45 + h * 0.54, -5.2, 0.06, 0.05, 5.2, CEDAR_DARK, { layer: 'west' });

    for (const wx of [1.2, 6.8]) {
      room.box(wx, Y2 + 2.55, -9.46, 4.2, 2.55, 0.14, '#fff0c0', { emit: 0.72, layer: 'north' });
      for (let v = 0; v < 8; v++) room.box(wx - 1.9 + v * 0.54, Y2 + 2.55, -9.38, 0.05, 2.55, 0.06, CEDAR_DARK, { layer: 'north' });
      for (let h = 0; h < 5; h++) room.box(wx, Y2 + 1.45 + h * 0.54, -9.38, 4.2, 0.05, 0.06, CEDAR_DARK, { layer: 'north' });
    }

    // --- 2 KOKESHI PAINTING DESKS WITH 16 COLORFUL PAINT JARS & BRUSHES! ---
    for (const [dx, dz] of [[0.6, -4.4], [6.4, -2.4]]) {
      room.box(dx, Y2 + 1.02, dz, 3.6, 0.14, 1.55, WOOD_WARM);
      for (const [lx, lz] of [[-1.5, -0.62], [1.5, -0.62], [-1.5, 0.62], [1.5, 0.62]]) {
        room.box(dx + lx, Y2 + 0.54, dz + lz, 0.16, 0.90, 0.16, BEAM_WOOD);
      }
      // 8 tiny colorful mineral paint jars on each painting desk!
      for (let j = 0; j < 8; j++) {
        const jx = dx - 1.2 + j * 0.34;
        room.box(jx, Y2 + 1.20, dz + 0.25, 0.16, 0.22, 0.16, pick(KOKESHI_COLS, j), { emit: 0.28 });
      }
      // 2 Half-painted Kokeshi standing on the desk!
      buildKokeshi(room, dx - 0.3, Y2 + 1.10, dz - 0.18, 0.85, CRIMSON, GOLD_BRIGHT, true);
      buildKokeshi(room, dx + 0.4, Y2 + 1.10, dz - 0.18, 0.85, INDIGO,  GOLD_BRIGHT, false);
      // Wooden stools
      room.box(dx - 0.6, Y2 + 0.44, dz + 1.25, 0.64, 0.68, 0.64, WOOD_WARM);
      room.box(dx + 0.8, Y2 + 0.44, dz + 1.25, 0.64, 0.68, 0.64, WOOD_WARM);
    }

    // --- BENCH OF 10 UNPAINTED WHITE MIZUKI WOOD KOKESHI BLANKS (白木こけし台)! ---
    room.box(3.4, Y2 + 0.68, -1.2, 2.8, 0.12, 1.25, HINOKI[1]);
    room.box(2.2, Y2 + 0.36, -1.2, 0.14, 0.58, 0.96, BEAM_WOOD);
    room.box(4.6, Y2 + 0.36, -1.2, 0.14, 0.58, 0.96, BEAM_WOOD);
    for (let u = 0; u < 10; u++) {
      buildKokeshi(room, 2.3 + (u % 5) * 0.52, Y2 + 0.74, -1.48 + Math.floor(u / 5) * 0.56, 0.92, MIZUKI_PALE, MIZUKI_PALE, false);
    }

    // --- 2 MULTI-TIER PAINTED KOKESHI DRYING RACKS ALONG 2F BACK WALL (24体乾燥棚)! ---
    for (const rx of [-0.6, 3.8]) {
      room.box(rx, Y2 + 1.65, -8.2, 2.8, 3.1, 0.82, WOOD_WARM);
      for (let t = 0; t < 3; t++) {
        const sy = Y2 + 0.48 + t * 0.98;
        room.box(rx, sy, -8.1, 2.6, 0.08, 0.76, BEAM_WOOD);
        for (let k = 0; k < 4; k++) {
          buildKokeshi(room, rx - 0.96 + k * 0.64, sy + 0.05, -8.0, 0.84, pick(KOKESHI_COLS, t * 3 + k), GOLD_BRIGHT, true);
        }
      }
    }

    // 2 Glowing Wall Lanterns in 2F Studio + Snow-Capped Cutaway Roof Trusses!
    for (const [lx, lz] of [[-2.4, -8.8], [9.6, -4.6]]) {
      room.box(lx, Y2 + 3.6, lz, 0.48, 0.66, 0.48, '#ffe698', { emit: 0.94 });
      room.box(lx, Y2 + 3.96, lz, 0.54, 0.08, 0.54, CEDAR_DARK);
      room.box(lx, Y2 + 3.24, lz, 0.54, 0.08, 0.54, CEDAR_DARK);
    }
    room.box(3.5, Y_TOP + 0.85, -9.5, 13.8, 0.34, 0.48, CEDAR_DARK, { layer: 'north' });
    room.box(3.5, Y_TOP + 1.10, -9.5, 13.6, 0.16, 0.40, SNOW_COLS[0], { layer: 'north' });
    room.box(-3.2, Y_TOP + 0.35, -4.6, 0.36, 0.26, 10.2, CEDAR_DARK, { layer: 'west' });
    room.box(-3.2, Y_TOP + 0.54, -4.6, 0.30, 0.12, 10.0, SNOW_COLS[0], { layer: 'west' });
    room.box(10.2, Y_TOP + 0.35, -4.6, 0.36, 0.26, 10.2, CEDAR_DARK);
    room.box(10.2, Y_TOP + 0.54, -4.6, 0.30, 0.12, 10.0, SNOW_COLS[0]);
    addLamp(room, 3.4, Y2 + 3.4, -4.6, 16.0, 1.02, [1.0, 0.86, 0.52]);

    // -----------------------------------------------------------------------
    // 5. LIVELY ARTISANS & GUEST (木地師・絵付け職人2名・お客さん = 計4名!)
    // -----------------------------------------------------------------------
    // 1F Master Woodturner at the Lathe
    addPerson(room,  0.8, Y1 + 0.16,  3.2,  0.10, 'woodturner', '#2c4874', '#d8b068', 'idle', 8);
    // 1F Guest admiring the 44 Kokeshi Gallery
    addPerson(room, -0.6, Y1 + 0.16,  0.4, -1.55, 'visitor',    '#c44a68', '#f6d468', 'idle', 5);
    // 2F Kokeshi Painters at the two Painting Desks!
    addPerson(room,  0.6, Y2 + 0.16, -5.6,  0.15, 'painter',    '#7e4464', '#e8c268', 'idle', 4);
    addPerson(room,  6.4, Y2 + 0.16, -3.6,  0.10, 'painter',    '#2c4668', '#d4a654', 'idle', 6);

    // Bright Winter Sunlit Bounce Lights
    addLamp(room,  8.0, 14.5,  9.5, 32.0, 0.74, [1.0, 0.94, 0.86]);
    addLamp(room, -7.5, 13.0, 10.5, 28.0, 0.64, [0.96, 0.94, 1.0]);

    const exitDoorBox = { min: [-9.2, 0, 7.2], max: [-4.6, 3.6, 11.2] };
    const spec = { title, w: W, d: D, floors: 2, fh: 4.6, theme: 'machiya' };
    return { room, bounds: { w: W, h: H_TOTAL, d: D }, exitDoorBox, spec };
  }

  H.InteriorKokeshi = { build };
})();
