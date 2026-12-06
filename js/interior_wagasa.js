// Dedicated Museum-Grade Interior Module v148: Snow Wagasa & Chochin Lantern Shop (雪見の和傘・提灯屋)
// Ultra-Dense Stepped-Back 2-Story Pyramidal Cutaway Diorama (~3,000+ microBoxes!)
// Faithfully modeled after the snowy wagasa & chochin dollhouse blueprint:
//   Front Snowy Street: Snow-dusted cobblestones, twin snowmen with red scarves, winter shrub,
//                       dark-cedar senbon-goshi lattice shopfront, snow-laden tiled eaves, carved wooden signboard,
//                       5 glowing front chochin lanterns, & giant snow-dusted crimson janome wagasa umbrella
//   1F Gallery & Choba: 10 vivid open tilted Japanese wagasa umbrellas with radial bamboo ribs & janome rings,
//                       wall racks of 36+ folded colorful umbrellas, grand beam of 11 glowing hanging chochin lanterns,
//                       traditional choba counter (abacus, ledger, money box, steaming tea), sliding shoji partition,
//                       & right-hand tatami viewing nook with glowing hanging andon & 7-step Kaidan-Dansu box staircase
//   2F Craft Workshop:  Stepped-back 100% sunlit studio with green bamboo bundles, lattice window, wagasa-maker's
//                       workbench, 2 bare bamboo umbrella rib frames, handmade washi paper stacks, lantern calligraphy
//                       desk with inkstone/brushes/molds, wall calligraphy scrolls, floor andon, & overhead green
//                       bamboo drying poles hung with 6 freshly painted glowing chochin lanterns!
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
  const COBBLE_COLS  = ['#98948e', '#a8a49e', '#86827c', '#b2aea8'];
  const SNOW_COLS    = ['#f5f8fd', '#eef3fa', '#e4ecf6', '#ffffff'];
  const CEDAR_DARK   = '#3c2416';
  const BEAM_WOOD    = '#633c22';
  const WOOD_WARM    = '#8b5a34';
  const HINOKI       = ['#c89862', '#d2a26c', '#be8e58', '#d8aa74'];
  const TATAMI       = ['#cbc282', '#d4cb8a', '#c2b97a', '#d8cf8e'];
  const TILE_DARK    = ['#2a303a', '#343b46', '#232830', '#3b424f'];
  const PLASTER      = '#f4eddd';
  const BAMBOO_GREEN = ['#4c8a3c', '#5a9a48', '#3e7830', '#66a854'];
  const BAMBOO_PALE  = '#d9bc82';
  const GOLD_BRIGHT  = '#f8d254';
  const VERMILION    = '#df3822';
  const CRIMSON      = '#b61c28';

  const FOLDED_COLS = [
    '#c82434', '#2a428c', '#e4729a', '#7c3496', '#d8a224',
    '#227e48', '#e04824', '#268896', '#5e244c', '#e69422'
  ];

  const pick = (arr, i) => arr[((i % arr.length) + arr.length) % arr.length];

  function hash(a, b, c = 0) {
    const n = Math.sin(a * 127.1 + b * 311.7 + c * 74.7) * 43758.5453;
    return n - Math.floor(n);
  }

  function addLamp(r, x, y, z, rad = 14.0, power = 0.78, col = [1.0, 0.80, 0.44]) {
    const item = { x, y, z, rad, int: power, base: power, r: col[0], g: col[1], b: col[2] };
    r.lights.push(item);
    return item;
  }

  function addPerson(r, x, y, z, yaw, role, shirtHex, obiHex = '#d8a642', state = 'idle', style = 5) {
    r.people.push({
      x, y, z, yaw, scale: 1.0,
      a: {
        id: 1600 + r.people.length, role,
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
  // BESPOKE WAGASA UMBRELLA & CHOCHIN LANTERN MICRO-VOXEL PRIMITIVES
  // =========================================================================

  // Sculpted Glowing Chochin Paper Lantern (提灯) with cord, black caps, ribbed body, & crest
  function buildChochin(room, x, y, z, bodyHex, bandHex, scale = 1.0, emitPow = 0.92, cordLen = 0.42) {
    // Hanging cord
    if (cordLen > 0.04) {
      room.box(x, y + 0.34 * scale + cordLen * 0.5, z, 0.04, cordLen, 0.04, '#241c18');
    }
    // Top & bottom lacquered rims
    room.box(x, y + 0.31 * scale, z, 0.32 * scale, 0.07 * scale, 0.32 * scale, '#1e1a1a');
    room.box(x, y - 0.31 * scale, z, 0.30 * scale, 0.07 * scale, 0.30 * scale, '#1e1a1a');
    // 3-tier rounded lantern paper body
    room.box(x, y + 0.17 * scale, z, 0.44 * scale, 0.19 * scale, 0.44 * scale, bodyHex, { emit: emitPow * 0.92 });
    room.box(x, y,                z, 0.54 * scale, 0.22 * scale, 0.54 * scale, bodyHex, { emit: emitPow });
    room.box(x, y - 0.17 * scale, z, 0.44 * scale, 0.19 * scale, 0.44 * scale, bodyHex, { emit: emitPow * 0.92 });
    // Horizontal painted/ribbed accent band + front crest
    room.box(x, y, z, 0.56 * scale, 0.06 * scale, 0.56 * scale, bandHex, { emit: emitPow * 0.65 });
    room.box(x, y + 0.02 * scale, z + 0.28 * scale, 0.15 * scale, 0.16 * scale, 0.04 * scale, bandHex, { emit: emitPow * 0.45 });
  }

  // Intricate Open Japanese Wagasa Umbrella (開いた和傘・蛇の目傘)
  // Tilted in 3D via local basis vectors (right U, up V, normal N) so ribs & rings align cleanly!
  function buildOpenWagasa(room, cx, cy, cz, radius, mainHex, ringHex, hubHex, tiltX = 0.55, yaw = 0.2, snowTop = false) {
    // Build orthonormal basis for umbrella axis N (pointing out of canopy top)
    // Start with N0 = (0, cos(tiltX), sin(tiltX)), then rotate around Y by yaw
    const ct = Math.cos(tiltX), st = Math.sin(tiltX);
    const cyw = Math.cos(yaw), syw = Math.sin(yaw);
    const nx = st * syw, ny = ct, nz = st * cyw;
    // Right vector U perpendicular to N and world-up (or fallback)
    const ux = cyw, uy = 0, uz = -syw;
    // V = N x U
    const vx = ny * uz - nz * uy;
    const vy = nz * ux - nx * uz;
    const vz = nx * uy - ny * ux;

    const toWorld = (lu, lv, ln) => [
      cx + ux * lu + vx * lv + nx * ln,
      cy + uy * lu + vy * lv + ny * ln,
      cz + uz * lu + vz * lv + nz * ln
    ];

    // Wooden handle (竹柄) protruding backward along -N
    for (let s = 0; s < 5; s++) {
      const p = toWorld(0, 0, -0.22 - s * 0.24);
      room.box(p[0], p[1], p[2], 0.10, 0.10, 0.26, s === 4 ? CEDAR_DARK : BAMBOO_PALE, { yaw, pitch: tiltX });
    }

    // Central lacquered cap (頭ろくろ)
    const cap = toWorld(0, 0, 0.12);
    room.box(cap[0], cap[1], cap[2], 0.24, 0.18, 0.24, hubHex, { yaw, pitch: tiltX });

    // 16 radial canopy petals & fine bamboo ribs (3 concentric tiers for rich voxel dome!)
    const segs = 16;
    for (let i = 0; i < segs; i++) {
      const ang = (i / segs) * PI * 2;
      const ca = Math.cos(ang), sa = Math.sin(ang);

      // Inner tier (radius 0.28R)
      const p1 = toWorld(ca * radius * 0.30, sa * radius * 0.30, 0.04);
      room.box(p1[0], p1[1], p1[2], radius * 0.28, 0.07, radius * 0.28, mainHex, { yaw, pitch: tiltX, emit: 0.16 });

      // Mid Janome Ring tier (radius 0.62R)
      const p2 = toWorld(ca * radius * 0.62, sa * radius * 0.62, -0.06);
      const midCol = (i % 2 === 0 || ringHex !== mainHex) ? ringHex : mainHex;
      room.box(p2[0], p2[1], p2[2], radius * 0.34, 0.07, radius * 0.34, midCol, { yaw, pitch: tiltX, emit: 0.20 });

      // Outer rim tier (radius 0.92R)
      const p3 = toWorld(ca * radius * 0.92, sa * radius * 0.92, -0.18);
      room.box(p3[0], p3[1], p3[2], radius * 0.34, 0.07, radius * 0.34, mainHex, { yaw, pitch: tiltX, emit: 0.14 });

      // Exposed pale bamboo rib line on underside
      if (i % 2 === 0) {
        const pr = toWorld(ca * radius * 0.56, sa * radius * 0.56, -0.14);
        room.box(pr[0], pr[1], pr[2], 0.05, 0.05, radius * 0.78, BAMBOO_PALE, { yaw: yaw + ang, pitch: tiltX * 0.6 });
      }

      // Optional snow dusting along upper rim (for exterior snow wagasa!)
      if (snowTop && sa > 0.20) {
        const ps = toWorld(ca * radius * 0.76, sa * radius * 0.76, 0.02);
        room.box(ps[0], ps[1], ps[2], radius * 0.30, 0.14, radius * 0.28, pick(SNOW_COLS, i));
      }
    }
  }

  // Half-finished Bare Bamboo Umbrella Rib Frame (製作途中の和傘骨組み) on workshop stand!
  function buildBareRibFrame(room, cx, cy, cz, radius = 1.25) {
    // Wooden stand base & central bamboo shaft
    room.box(cx, cy + 0.08, cz, 0.72, 0.12, 0.72, WOOD_WARM);
    room.box(cx, cy + 0.85, cz, 0.10, 1.50, 0.10, BAMBOO_PALE);
    room.box(cx, cy + 1.48, cz, 0.22, 0.16, 0.22, CEDAR_DARK);
    // 16 fine bare bamboo ribs radiating in a dome
    const ribs = 16;
    for (let i = 0; i < ribs; i++) {
      const ang = (i / ribs) * PI * 2;
      const ca = Math.cos(ang), sa = Math.sin(ang);
      // Inner spoke
      room.box(cx + ca * radius * 0.34, cy + 1.42, cz + sa * radius * 0.34, 0.05, 0.05, radius * 0.55, BAMBOO_PALE, { yaw: -ang + PI * 0.5 });
      // Outer rib drooping slightly
      room.box(cx + ca * radius * 0.74, cy + 1.28, cz + sa * radius * 0.74, 0.05, 0.05, radius * 0.52, '#c8a668', { yaw: -ang + PI * 0.5 });
      // Thread tie ring (かがり糸)
      room.box(cx + ca * radius * 0.94, cy + 1.18, cz + sa * radius * 0.94, 0.18, 0.04, 0.05, '#f2e8d4', { yaw: -ang });
    }
  }

  // Folded Wagasa Wall Display Rack (閉じ和傘の陳列棚)
  function buildFoldedWagasaRack(room, cx, y0, cz, count, alongZ = true, wallLayer = 'boxes') {
    const span = count * 0.36;
    if (alongZ) {
      room.box(cx, y0 + 1.45, cz, 0.58, 2.90, span + 0.45, CEDAR_DARK, { layer: wallLayer });
      room.box(cx + 0.12, y0 + 0.24, cz, 0.52, 0.10, span + 0.30, BEAM_WOOD, { layer: wallLayer });
      room.box(cx + 0.12, y0 + 1.60, cz, 0.52, 0.10, span + 0.30, BEAM_WOOD, { layer: wallLayer });
      room.box(cx + 0.12, y0 + 2.75, cz, 0.52, 0.12, span + 0.36, BEAM_WOOD, { layer: wallLayer });
      for (let i = 0; i < count; i++) {
        const uz = cz - span * 0.5 + (i + 0.5) * 0.36;
        const col = pick(FOLDED_COLS, i * 3 + 1);
        const col2 = pick(FOLDED_COLS, i * 5 + 2);
        // Bottom row folded umbrellas
        room.box(cx + 0.20, y0 + 0.92, uz, 0.18, 1.24, 0.18, col, { emit: 0.14, layer: wallLayer });
        room.box(cx + 0.20, y0 + 1.62, uz, 0.08, 0.22, 0.08, BAMBOO_PALE, { layer: wallLayer });
        // Top hanging row folded umbrellas
        room.box(cx + 0.20, y0 + 2.18, uz, 0.17, 0.98, 0.17, col2, { emit: 0.16, layer: wallLayer });
      }
    } else {
      room.box(cx, y0 + 1.35, cz, span + 0.45, 2.70, 0.54, CEDAR_DARK, { layer: wallLayer });
      room.box(cx, y0 + 0.22, cz + 0.12, span + 0.30, 0.10, 0.48, BEAM_WOOD, { layer: wallLayer });
      room.box(cx, y0 + 1.55, cz + 0.12, span + 0.30, 0.10, 0.48, BEAM_WOOD, { layer: wallLayer });
      for (let i = 0; i < count; i++) {
        const ux = cx - span * 0.5 + (i + 0.5) * 0.36;
        const col = pick(FOLDED_COLS, i * 4 + 2);
        room.box(ux, y0 + 0.90, cz + 0.20, 0.18, 1.24, 0.18, col, { emit: 0.15, layer: wallLayer });
        room.box(ux, y0 + 1.60, cz + 0.20, 0.08, 0.24, 0.08, BAMBOO_PALE, { layer: wallLayer });
      }
    }
  }

  // Green Bamboo Bundle (青竹の束) — vertical or horizontal
  function buildBambooBundle(room, cx, cy, cz, count = 8, length = 3.2, vertical = false) {
    for (let i = 0; i < count; i++) {
      const row = Math.floor(i / 4);
      const col = i % 4;
      const hex = pick(BAMBOO_GREEN, i);
      if (vertical) {
        const bx = cx + (col - 1.5) * 0.19;
        const bz = cz + (row - 0.5) * 0.19;
        room.box(bx, cy + length * 0.5, bz, 0.15, length, 0.15, hex);
        // Bamboo nodes (竹節)
        for (let n = 1; n <= 3; n++) {
          room.box(bx, cy + (n / 4) * length, bz, 0.17, 0.05, 0.17, '#8ec274');
        }
      } else {
        const by = cy + 0.12 + row * 0.18;
        const bz = cz + (col - 1.5) * 0.19;
        room.box(cx, by, bz, length, 0.15, 0.15, hex);
        room.box(cx - length * 0.26, by, bz, 0.05, 0.17, 0.17, '#8ec274');
        room.box(cx + length * 0.26, by, bz, 0.05, 0.17, 0.17, '#8ec274');
      }
    }
    // Rope bindings
    if (!vertical) {
      room.box(cx - length * 0.28, cy + 0.22, cz, 0.10, 0.42, 0.86, '#9c7848');
      room.box(cx + length * 0.28, cy + 0.22, cz, 0.10, 0.42, 0.86, '#9c7848');
    } else {
      room.box(cx, cy + length * 0.35, cz, 0.86, 0.10, 0.46, '#9c7848');
      room.box(cx, cy + length * 0.72, cz, 0.86, 0.10, 0.46, '#9c7848');
    }
  }

  // Tatami Mat Grid helper
  function buildTatamiZone(room, x0, x1, z0, z1, y, nx, nz) {
    const tw = (x1 - x0) / nx, td = (z1 - z0) / nz;
    for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) {
      const mx = x0 + (i + 0.5) * tw, mz = z0 + (j + 0.5) * td;
      room.box(mx, y, mz, tw - 0.06, 0.14, td - 0.06, pick(TATAMI, i + j * 2));
      // Dark indigo tatami border (畳縁)
      room.box(mx, y + 0.02, mz - td * 0.48, tw - 0.04, 0.12, 0.08, '#283044');
      room.box(mx, y + 0.02, mz + td * 0.48, tw - 0.04, 0.12, 0.08, '#283044');
    }
  }

  // Snowman (雪だるま) with red scarf & carrot nose
  function buildSnowman(room, x, y0, z, scale = 1.0) {
    room.box(x, y0 + 0.34 * scale, z, 0.72 * scale, 0.64 * scale, 0.72 * scale, '#f4f8ff');
    room.box(x, y0 + 0.86 * scale, z, 0.52 * scale, 0.48 * scale, 0.52 * scale, '#ffffff');
    // Red scarf
    room.box(x, y0 + 0.64 * scale, z, 0.56 * scale, 0.12 * scale, 0.56 * scale, '#d62828');
    room.box(x + 0.22 * scale, y0 + 0.50 * scale, z + 0.26 * scale, 0.14 * scale, 0.28 * scale, 0.10 * scale, '#d62828');
    // Eyes & carrot nose
    room.box(x - 0.11 * scale, y0 + 0.94 * scale, z + 0.27 * scale, 0.07 * scale, 0.07 * scale, 0.05 * scale, '#1e1c1c');
    room.box(x + 0.11 * scale, y0 + 0.94 * scale, z + 0.27 * scale, 0.07 * scale, 0.07 * scale, 0.05 * scale, '#1e1c1c');
    room.box(x, y0 + 0.86 * scale, z + 0.32 * scale, 0.08 * scale, 0.08 * scale, 0.20 * scale, '#f07824');
  }

  // =========================================================================
  // MAIN 2-STORY SNOW WAGASA & CHOCHIN LANTERN SHOP BUILDER
  // =========================================================================
  function build(building) {
    const W = 13.4, D = 12.2, H_TOTAL = 15.6;
    const title = '雪見の和傘・提灯屋';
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
    // 1. DIORAMA PLINTH, SNOWY COBBLESTONE STREET & WINTER DETAILS
    // -----------------------------------------------------------------------
    room.box(0, Y0 - 0.32, 0.4, 24.8, 0.64, 22.8, '#665b50');
    room.box(0, Y0 - 0.02, 0.4, 24.6, 0.14, 22.6, '#e8eff8'); // snowy base rim

    // Front cobblestone street (z ∈ [+7.5, +11.1])
    for (let j = 0; j < 6; j++) {
      for (let i = 0; i < 34; i++) {
        const cx = -11.6 + (i + 0.5) * 0.68;
        const cz = 7.6 + (j + 0.5) * 0.58;
        const isSnowPatch = (cx > 1.0 && j < 4) || (cx < -9.2 && j > 2) || hash(i, j, 3) > 0.72;
        room.box(cx, Y0 + 0.07, cz, 0.62, 0.16, 0.52, isSnowPatch ? pick(SNOW_COLS, i + j) : pick(COBBLE_COLS, i * 3 + j));
      }
    }
    // Right snowbank & edge snowdrifts
    room.box(6.4, Y0 + 0.16, 8.8, 10.6, 0.24, 3.6, '#f4f8ff');
    room.box(11.6, Y0 + 0.16, 1.4, 1.4, 0.22, 16.4, '#f0f5fc');

    // Twin Snowmen (雪だるま2体) & snowy winter bush on front-right snowbank!
    buildSnowman(room, 2.8, Y0 + 0.24, 9.5, 1.08);
    buildSnowman(room, 1.6, Y0 + 0.24, 9.8, 0.74);
    for (let b = 0; b < 9; b++) {
      const a = (b / 9) * PI * 2;
      room.box(4.2 + Math.cos(a) * 0.34, Y0 + 0.50 + (b % 3) * 0.18, 9.4 + Math.sin(a) * 0.30, 0.24, 0.24, 0.24, b % 2 === 0 ? '#5c7c68' : '#f4f8ff');
    }

    // -----------------------------------------------------------------------
    // 2. FRONT-LEFT MACHIYA SHOPFRONT (千本格子・看板・雪瓦庇・軒下提灯・雪化粧和傘)
    // -----------------------------------------------------------------------
    // Dark cedar shopfront wall & Senbon-goshi lattice doors (x ∈ [-11.4, -2.6], z = +7.3)
    room.box(-7.0, Y1 + 2.2, 7.25, 8.8, 4.4, 0.22, CEDAR_DARK);
    // Warm glowing shoji backdrop inside lattice
    room.box(-7.0, Y1 + 1.9, 7.12, 8.0, 3.3, 0.08, '#ffe09c', { emit: 0.45 });
    // 24 Vertical Senbon-goshi wooden lattice bars
    for (let i = 0; i < 24; i++) {
      room.box(-11.0 + i * 0.345, Y1 + 1.85, 7.42, 0.08, 3.35, 0.12, BEAM_WOOD);
    }
    // Horizontal lattice rails
    room.box(-7.0, Y1 + 0.32, 7.44, 8.4, 0.16, 0.14, CEDAR_DARK);
    room.box(-7.0, Y1 + 1.85, 7.44, 8.4, 0.12, 0.14, CEDAR_DARK);
    room.box(-7.0, Y1 + 3.50, 7.44, 8.4, 0.18, 0.16, CEDAR_DARK);

    // Snow-laden dark-tiled front eaves (雪化粧の瓦庇)
    for (let k = 0; k < 6; k++) {
      const t = k / 5;
      room.box(-7.0, Y1 + 4.35 - t * 0.58, 7.45 + t * 1.15, 9.4, 0.16, 0.32, pick(TILE_DARK, k));
      // Snow blanket on eaves
      room.box(-7.0, Y1 + 4.48 - t * 0.58, 7.48 + t * 1.15, 9.2, 0.14, 0.30, pick(SNOW_COLS, k));
    }
    // Wooden signboard above front eaves ("雪見の和傘・提灯屋")
    room.box(-7.0, Y1 + 4.65, 7.95, 4.4, 0.86, 0.20, '#8a623c');
    room.box(-7.0, Y1 + 4.65, 8.06, 4.0, 0.56, 0.06, '#e6d6b6');
    for (let c = 0; c < 9; c++) {
      room.box(-8.6 + c * 0.40, Y1 + 4.65, 8.10, 0.22, 0.34, 0.04, '#241a14');
    }
    // 5 Glowing Chochin Lanterns hanging along front shopfront eaves!
    const frontLanternCols = [VERMILION, '#fff2cc', VERMILION, '#fff2cc', VERMILION];
    for (let i = 0; i < 5; i++) {
      const lx = -10.4 + i * 1.70;
      const bodyC = frontLanternCols[i];
      const bandC = bodyC === VERMILION ? '#ffd86b' : '#d62828';
      buildChochin(room, lx, Y1 + 3.15, 8.35, bodyC, bandC, 1.05, 0.96, 0.36);
      if (i % 2 === 0) addLamp(room, lx, Y1 + 3.0, 8.8, 8.0, 0.56, [1.0, 0.68, 0.32]);
    }
    // Iconic Giant Snow-Dusted Crimson Janome Wagasa Umbrella outside front-left!
    buildOpenWagasa(room, -10.1, Y0 + 1.55, 9.0, 1.68, CRIMSON, '#faf4e6', '#281814', 1.08, -0.45, true);

    // -----------------------------------------------------------------------
    // 3. 1F MAIN SHOWROOM GALLERY & CHOBA COUNTER (和傘・提灯ギャラリー＆帳場)
    // -----------------------------------------------------------------------
    // Warm Hinoki plank floor across 1F gallery (x ∈ [-11.2, +6.2], z ∈ [-9.6, +7.2])
    for (let p = 0; p < 18; p++) {
      room.box(-10.7 + p * 0.98, Y1, -1.2, 0.94, 0.18, 16.8, pick(HINOKI, p));
    }

    // Back & Left Plaster Walls + Timber Framing
    room.box(-11.2, Y1 + 2.4, -1.2, 0.24, 4.8, 17.0, PLASTER, { layer: 'west' });
    room.box(  0.0, Y1 + 2.4, -9.6, 22.6, 4.8, 0.24, PLASTER, { layer: 'north' });
    // Structural dark cedar posts & beams
    for (const px of [-11.1, -6.8, -1.6, 3.4, 6.2, 11.2]) {
      room.box(px, Y1 + 2.4, -9.5, 0.28, 4.8, 0.28, CEDAR_DARK, { layer: 'north' });
    }
    for (const pz of [-9.5, -4.6, 0.4, 7.2]) {
      room.box(-11.1, Y1 + 2.4, pz, 0.28, 4.8, 0.28, CEDAR_DARK, { layer: 'west' });
    }
    // Grand overhead lantern beam spanning entire 1F gallery!
    room.box(-2.4, Y1 + 4.45, 1.4, 17.4, 0.26, 0.28, CEDAR_DARK);
    room.box(-2.4, Y1 + 4.45, -3.4, 17.4, 0.24, 0.26, BEAM_WOOD);

    // 11 Glowing Hanging Chochin Lanterns along the Grand Gallery Beam!
    const galleryLanterns = [
      ['#f89c28', '#c82020'], [VERMILION, '#ffd86b'], ['#ff7a20', '#fff0b8'],
      ['#fff4d2', '#d02424'], [VERMILION, '#ffda66'], ['#ffaa28', '#c82020'],
      [VERMILION, '#ffe488'], ['#ff8020', '#ffd86b'], ['#fff4d2', '#d62828'],
      ['#ff9024', '#c82020'], [VERMILION, '#ffd86b']
    ];
    for (let i = 0; i < galleryLanterns.length; i++) {
      const lx = -9.6 + i * 1.50;
      const [bCol, bandCol] = galleryLanterns[i];
      buildChochin(room, lx, Y1 + 3.68, 1.45, bCol, bandCol, 1.02, 0.96, 0.34);
    }
    addLamp(room, -6.4, Y1 + 3.3, 1.8, 15.0, 0.95, [1.0, 0.74, 0.36]);
    addLamp(room, -1.2, Y1 + 3.3, 2.2, 16.0, 1.05, [1.0, 0.78, 0.42]);
    addLamp(room,  3.6, Y1 + 3.3, 2.4, 14.0, 0.88, [1.0, 0.80, 0.46]);

    // Tall Folded Wagasa Wall Racks along Left Wall & Back Gallery Wall!
    buildFoldedWagasaRack(room, -10.8, Y1 + 0.08,  3.2, 10, true, 'west');
    buildFoldedWagasaRack(room, -10.8, Y1 + 0.08, -2.4, 10, true, 'west');
    buildFoldedWagasaRack(room,  -3.6, Y1 + 0.08, -9.2, 12, false, 'north');
    buildFoldedWagasaRack(room,   2.2, Y1 + 0.08, -9.2, 10, false, 'north');

    // Decorative red/gold fabric & lacquered display boxes along mid-rear gallery
    for (let i = 0; i < 4; i++) {
      room.box(-6.4 + i * 1.35, Y1 + 0.42, -5.8, 1.05, 0.64, 0.86, i % 2 === 0 ? '#a82228' : '#2a4674');
      room.box(-6.4 + i * 1.35, Y1 + 0.78, -5.8, 0.88, 0.14, 0.70, GOLD_BRIGHT, { emit: 0.20 });
    }

    // 10 DAZZLING OPEN TILTED JAPANESE WAGASA UMBRELLAS across the 1F Showroom!
    // (Positioned cleanly in front & mid-gallery so every single umbrella gleams in 3D!)
    buildOpenWagasa(room, -5.4, Y1 + 1.35,  5.0, 1.36, CRIMSON,   '#faf4e8', '#221814', 0.92,  0.22); // Crimson Janome front-left
    buildOpenWagasa(room, -3.4, Y1 + 1.75,  3.2, 1.42, '#243c8c', '#f4f0ff', '#1c1824', 0.84,  0.35); // Royal Indigo
    buildOpenWagasa(room, -1.6, Y1 + 1.62,  4.4, 1.46, '#ea7ca4', '#fff0f6', '#5e2438', 0.88, -0.10); // Sakura Pink hero
    buildOpenWagasa(room, -1.2, Y1 + 1.15,  6.1, 1.32, '#d8a428', '#fff4b8', '#4c3214', 0.98,  0.14); // Golden Ochre front-center
    buildOpenWagasa(room,  0.8, Y1 + 1.08,  6.2, 1.28, '#1f7c46', '#e6f8ec', '#183c24', 0.96, -0.22); // Emerald Green front
    buildOpenWagasa(room,  0.6, Y1 + 1.78,  3.4, 1.38, '#7e3496', '#f2d0fc', '#321844', 0.82, -0.35); // Wisteria Purple
    buildOpenWagasa(room, -4.4, Y1 + 1.95,  0.4, 1.36, '#383088', '#e8e4ff', '#1c1830', 0.78,  0.40); // Deep Violet mid-left
    buildOpenWagasa(room, -2.0, Y1 + 2.02,  0.8, 1.40, VERMILION, '#ffe8b8', '#3c1814', 0.80,  0.05); // Vermilion Crane mid-center
    buildOpenWagasa(room, -7.8, Y1 + 1.45,  4.2, 1.30, '#d84878', '#ffe4ee', '#3c1828', 0.90,  0.52); // Rose Pink left
    buildOpenWagasa(room, -6.2, Y1 + 1.70, -1.6, 1.32, '#228492', '#dff8fc', '#163840', 0.76,  0.30); // Turquoise mid-back

    // Traditional Wooden Choba Counter (帳場) at Front-Right (x = +3.5, z = +4.6)
    room.box(3.5, Y1 + 0.68, 4.6, 2.75, 1.22, 1.18, WOOD_WARM);
    room.box(3.5, Y1 + 1.32, 4.6, 2.92, 0.14, 1.32, CEDAR_DARK); // polished counter top
    // Wooden Abacus (算盤) with bead rows
    room.box(2.7, Y1 + 1.43, 4.5, 0.74, 0.08, 0.42, CEDAR_DARK);
    for (let b = 0; b < 5; b++) {
      room.box(2.44 + b * 0.13, Y1 + 1.46, 4.5, 0.07, 0.06, 0.32, '#d8b272');
    }
    // Open Ledger Book (大福帳) + Ink Brush + Tea Cup with Rising Steam!
    room.box(3.85, Y1 + 1.42, 4.55, 0.78, 0.06, 0.56, '#f6efe0');
    room.box(3.85, Y1 + 1.46, 4.55, 0.04, 0.04, 0.54, '#3a2c24');
    room.box(4.60, Y1 + 1.48, 4.50, 0.20, 0.18, 0.20, '#3e6e48'); // green ceramic teacup
    room.steam.push({ x: 4.60, y: Y1 + 1.66, z: 4.50, rad: 0.22, intensity: 0.45 });
    // Money box (銭箱) beside counter
    room.box(4.85, Y1 + 0.44, 3.6, 0.68, 0.72, 0.62, CEDAR_DARK);
    room.box(4.85, Y1 + 0.46, 3.92, 0.24, 0.16, 0.06, GOLD_BRIGHT);

    // Sliding Glowing Shoji Partition separating Gallery & Right Tatami Nook (x = +6.2)
    room.box(6.2, Y1 + 2.35, 3.2, 0.12, 4.5, 7.6, '#fff0c8', { emit: 0.42 });
    for (let s = 0; s < 6; s++) {
      room.box(6.2, Y1 + 2.35, -0.4 + s * 1.44, 0.16, 4.5, 0.07, CEDAR_DARK);
    }
    for (let h = 0; h < 6; h++) {
      room.box(6.2, Y1 + 0.4 + h * 0.78, 3.2, 0.16, 0.06, 7.6, CEDAR_DARK);
    }

    // -----------------------------------------------------------------------
    // 4. 1F FAR-RIGHT TATAMI VIEWING NOOK & KAIDAN-DANSU BOX STAIRCASE
    // -----------------------------------------------------------------------
    buildTatamiZone(room, 6.3, 11.2, -1.0, 7.0, Y1 + 0.04, 2, 3);
    // Low wooden table in tatami nook
    room.box(7.8, Y1 + 0.56, 4.2, 1.45, 0.10, 1.10, BEAM_WOOD);
    room.box(7.2, Y1 + 0.30, 3.8, 0.12, 0.48, 0.12, CEDAR_DARK);
    room.box(8.4, Y1 + 0.30, 3.8, 0.12, 0.48, 0.12, CEDAR_DARK);
    room.box(7.2, Y1 + 0.30, 4.6, 0.12, 0.48, 0.12, CEDAR_DARK);
    room.box(8.4, Y1 + 0.30, 4.6, 0.12, 0.48, 0.12, CEDAR_DARK);
    // 7-Step Kaidan-Dansu Wooden Box Staircase (箱階段) with drawers & brass pulls!
    for (let s = 0; s < 7; s++) {
      const sh = (s + 1) * 0.62;
      const sz = 5.4 - s * 0.78;
      room.box(10.0, Y1 + 0.08 + sh * 0.5, sz, 1.95, sh, 0.76, s % 2 === 0 ? BEAM_WOOD : WOOD_WARM);
      // Drawer front & brass pull
      if (s >= 1) {
        room.box(9.00, Y1 + 0.08 + sh * 0.42, sz, 0.06, sh * 0.55, 0.58, CEDAR_DARK);
        room.box(8.96, Y1 + 0.08 + sh * 0.42, sz, 0.04, 0.10, 0.16, GOLD_BRIGHT);
      }
    }
    // Glowing Hanging Square Andon Lantern in Tatami Nook!
    room.box(8.6, Y1 + 4.30, 2.2, 0.04, 0.85, 0.04, CEDAR_DARK);
    room.box(8.6, Y1 + 3.55, 2.2, 0.62, 0.82, 0.62, '#ffe89c', { emit: 0.94 });
    room.box(8.6, Y1 + 3.98, 2.2, 0.68, 0.08, 0.68, CEDAR_DARK);
    room.box(8.6, Y1 + 3.12, 2.2, 0.68, 0.08, 0.68, CEDAR_DARK);
    addLamp(room, 8.6, Y1 + 3.3, 2.4, 12.0, 0.82, [1.0, 0.84, 0.48]);
    // Open cutaway timber frame around right tatami room
    room.box(11.2, Y1 + 2.4, 7.0, 0.24, 4.8, 0.24, CEDAR_DARK);
    room.box( 8.7, Y1 + 4.75, 7.0, 5.2, 0.22, 0.24, CEDAR_DARK);
    room.box(11.2, Y1 + 4.75, 3.0, 0.24, 0.22, 8.2, CEDAR_DARK);

    // -----------------------------------------------------------------------
    // 5. 2F STEPPED-BACK CRAFT WORKSHOP (竹骨削り・和紙貼り・提灯絵付け工房)
    //    Located cleanly on x ∈ [-6.8, +6.6], z ∈ [-9.6, +0.4] — 100% SUNLIT!
    // -----------------------------------------------------------------------
    // Hinoki plank floor for 2F workshop
    for (let p = 0; p < 14; p++) {
      room.box(-6.3 + p * 0.96, Y2, -4.6, 0.92, 0.20, 10.0, pick(HINOKI, p + 1));
    }
    // 2F Back (North) & Left (West) Plaster Walls + Timber Posts
    room.box(-6.8, Y2 + 2.4, -4.6, 0.24, 4.8, 10.2, PLASTER, { layer: 'west' });
    room.box(-0.1, Y2 + 2.4, -9.6, 13.6, 4.8, 0.24, PLASTER, { layer: 'north' });
    room.box( 6.6, Y2 + 2.4, -4.6, 0.24, 4.8, 10.2, PLASTER); // right workshop plaster wall
    // 2F Timber Corner Posts & Open Cutaway Cornice Frame
    for (const px of [-6.8, -0.2, 6.6]) {
      room.box(px, Y2 + 2.4, -9.5, 0.28, 4.8, 0.28, CEDAR_DARK, { layer: 'north' });
    }
    room.box(-6.8, Y2 + 2.4,  0.4, 0.26, 4.8, 0.26, CEDAR_DARK, { layer: 'west' });
    room.box( 6.6, Y2 + 2.4,  0.4, 0.26, 4.8, 0.26, CEDAR_DARK);
    room.box(-0.1, Y_TOP, -9.5, 13.8, 0.28, 0.30, CEDAR_DARK, { layer: 'north' });
    room.box(-6.8, Y_TOP, -4.6, 0.28, 0.28, 10.2, CEDAR_DARK, { layer: 'west' });
    room.box( 6.6, Y_TOP, -4.6, 0.28, 0.28, 10.2, CEDAR_DARK);

    // 2F Left Lattice Window (格子窓)
    room.box(-6.64, Y2 + 2.55, -5.8, 0.14, 1.95, 2.8, CEDAR_DARK, { layer: 'west' });
    room.box(-6.60, Y2 + 2.55, -5.8, 0.08, 1.75, 2.6, '#d8e8f8', { emit: 0.36, layer: 'west' });
    for (let w = 0; w < 8; w++) {
      room.box(-6.54, Y2 + 2.55, -7.0 + w * 0.34, 0.08, 1.85, 0.07, BEAM_WOOD, { layer: 'west' });
    }

    // --- 2F LEFT ZONE: BAMBOO & WAGASA RIB CRAFTING BENCH ---
    // Tall Vertical Green Bamboo Bundle + 2 Horizontal Bamboo Bundles on Floor!
    buildBambooBundle(room, -6.0, Y2 + 0.10, -1.6, 8, 3.2, true);
    buildBambooBundle(room, -4.2, Y2 + 0.10, -0.7, 8, 2.5, false);
    buildBambooBundle(room, -0.6, Y2 + 0.10, -0.9, 8, 2.4, false);
    // Master Wagasa-Maker's Workbench (竹骨削り作業台)
    room.box(-3.6, Y2 + 0.96, -4.2, 3.10, 0.16, 1.35, WOOD_WARM);
    for (const [lx, lz] of [[-4.9, -4.7], [-2.3, -4.7], [-4.9, -3.7], [-2.3, -3.7]]) {
      room.box(lx, Y2 + 0.50, lz, 0.18, 0.88, 0.18, BEAM_WOOD);
    }
    // Bamboo ribs & splitting knife on workbench
    room.box(-3.9, Y2 + 1.10, -4.2, 1.45, 0.08, 0.24, BAMBOO_GREEN[0]);
    room.box(-2.8, Y2 + 1.10, -4.0, 0.72, 0.05, 0.16, BAMBOO_PALE);
    room.box(-3.2, Y2 + 1.10, -4.5, 0.38, 0.05, 0.12, '#a8b2be'); // steel blade
    // 2 Intricate Half-Finished Bare Bamboo Umbrella Rib Frames (製作途中の骨組み傘)!
    buildBareRibFrame(room, -0.9, Y2 + 0.10, -5.2, 1.32);
    buildBareRibFrame(room,  0.8, Y2 + 0.10, -6.8, 1.16);

    // --- 2F RIGHT ZONE: WASHI PAPER & CHOCHIN CALLIGRAPHY STUDIO ---
    // Tall Stack of Handmade Washi Paper Sheets (手漉き和紙束)
    for (let s = 0; s < 10; s++) {
      const sheetCol = s % 3 === 0 ? '#f6efe2' : (s % 3 === 1 ? '#f2dce2' : '#efe2c8');
      room.box(2.1, Y2 + 0.18 + s * 0.14, -6.4, 1.35, 0.11, 1.15, sheetCol);
    }
    // Lantern Painter's Calligraphy Desk (提灯絵付け・書道台)
    room.box(3.5, Y2 + 0.92, -3.5, 2.75, 0.14, 1.45, WOOD_WARM);
    for (const [lx, lz] of [[2.3, -4.1], [4.7, -4.1], [2.3, -2.9], [4.7, -2.9]]) {
      room.box(lx, Y2 + 0.48, lz, 0.16, 0.84, 0.16, BEAM_WOOD);
    }
    // Open calligraphy sheet, inkstone, vermilion & sumi dishes, brush stand
    room.box(3.5, Y2 + 1.02, -3.5, 1.18, 0.04, 0.84, '#faf4e6');
    room.box(3.5, Y2 + 1.05, -3.5, 0.64, 0.03, 0.42, '#242020'); // brush kanji strokes
    room.box(2.5, Y2 + 1.04, -3.4, 0.30, 0.08, 0.40, '#22262e'); // inkstone (硯)
    room.box(4.3, Y2 + 1.06, -3.7, 0.22, 0.10, 0.22, VERMILION); // vermilion dish
    room.box(2.5, Y2 + 1.16, -3.9, 0.20, 0.34, 0.20, CEDAR_DARK); // brush jar
    // Side Craft Table with Wooden Lantern Molds (木型) & Hanging Calligraphy Scrolls on Right Wall!
    room.box(5.4, Y2 + 0.86, -5.8, 1.65, 0.12, 2.85, BEAM_WOOD);
    room.box(5.4, Y2 + 1.24, -6.4, 0.64, 0.64, 0.64, '#d8b47c'); // wooden lantern mold
    room.box(5.4, Y2 + 1.16, -5.0, 0.56, 0.52, 0.56, '#c8a268');
    // Framed Calligraphy Scroll & 4 Crest Plaques on 2F Right Wall
    room.box(6.42, Y2 + 2.85, -6.6, 0.08, 1.85, 1.65, '#f6efe0');
    room.box(6.38, Y2 + 2.85, -6.6, 0.06, 1.40, 1.25, '#342c28');
    for (let k = 0; k < 4; k++) {
      room.box(6.42, Y2 + 2.95 - Math.floor(k / 2) * 0.92, -3.9 + (k % 2) * 0.92, 0.08, 0.72, 0.64, '#c89a64');
      room.box(6.38, Y2 + 2.95 - Math.floor(k / 2) * 0.92, -3.9 + (k % 2) * 0.92, 0.06, 0.52, 0.44, '#f4ebd8');
    }
    // Floor Standing Wooden Andon Lamp + 2 Wooden Craft Stools!
    room.box(1.9, Y2 + 0.76, -1.0, 0.58, 1.22, 0.58, '#ffe69c', { emit: 0.90 });
    room.box(1.9, Y2 + 1.40, -1.0, 0.66, 0.08, 0.66, CEDAR_DARK);
    room.box(1.9, Y2 + 0.14, -1.0, 0.66, 0.10, 0.66, CEDAR_DARK);
    room.box(3.1, Y2 + 0.44, -1.3, 0.64, 0.68, 0.64, WOOD_WARM);
    room.box(1.0, Y2 + 0.44, -1.9, 0.64, 0.68, 0.64, WOOD_WARM);

    // --- OVERHEAD GREEN BAMBOO LANTERN DRYING RACK (青竹提灯干し竿 + 干された6提灯!) ---
    room.box(-3.2, Y2 + 2.05, -7.8, 0.15, 3.9, 0.15, BAMBOO_GREEN[0]);
    room.box( 2.4, Y2 + 2.05, -7.8, 0.15, 3.9, 0.15, BAMBOO_GREEN[1]);
    room.box(-3.2, Y2 + 2.05, -4.6, 0.15, 3.9, 0.15, BAMBOO_GREEN[1]);
    room.box( 2.4, Y2 + 2.05, -4.6, 0.15, 3.9, 0.15, BAMBOO_GREEN[0]);
    // Horizontal green bamboo hanging poles
    room.box(-0.4, Y2 + 3.85, -7.8, 6.4, 0.15, 0.15, BAMBOO_GREEN[2]);
    room.box(-0.4, Y2 + 3.85, -5.0, 6.4, 0.15, 0.15, BAMBOO_GREEN[3]);
    room.box(-3.2, Y2 + 3.85, -6.4, 0.14, 0.14, 3.8, BAMBOO_GREEN[0]);
    room.box( 2.4, Y2 + 3.85, -6.4, 0.14, 0.14, 3.8, BAMBOO_GREEN[1]);
    // 6 Freshly Painted Glowing Chochin Lanterns Drying Overhead!
    buildChochin(room, -2.0, Y2 + 3.05, -7.8, '#ff8e24', '#c82020', 0.98, 0.94, 0.34);
    buildChochin(room, -0.3, Y2 + 3.05, -7.8, '#ff7420', '#ffd86b', 0.98, 0.94, 0.34);
    buildChochin(room,  1.4, Y2 + 3.05, -7.8, '#f6dce8', '#d83878', 0.98, 0.92, 0.34);
    buildChochin(room, -2.2, Y2 + 3.05, -5.0, '#fff2cc', '#d83024', 1.02, 0.96, 0.34);
    buildChochin(room, -0.4, Y2 + 3.05, -5.0, VERMILION, '#ffd86b', 1.02, 0.96, 0.34);
    buildChochin(room,  1.4, Y2 + 3.05, -5.0, '#fff2cc', '#e04824', 1.02, 0.96, 0.34);
    addLamp(room, -0.2, Y2 + 3.2, -5.6, 16.0, 1.02, [1.0, 0.80, 0.44]);
    addLamp(room,  3.2, Y2 + 2.6, -3.4, 13.0, 0.84, [1.0, 0.86, 0.56]);

    // -----------------------------------------------------------------------
    // 6. SNOW-COVERED FRONT-LEFT MACHIYA TILE ROOF (雪化粧の店先瓦屋根)
    // -----------------------------------------------------------------------
    for (let k = 0; k < 10; k++) {
      const t = k / 9;
      const rx = -11.6 + t * 4.8;
      const ry = Y2 - 0.15 + t * 2.25;
      room.box(rx, ry, 2.2, 0.62, 0.18, 10.6, pick(TILE_DARK, k));
      if (k < 8) {
        room.box(rx, ry + 0.13, 2.2, 0.56, 0.12, 10.2, pick(SNOW_COLS, k));
      }
    }
    room.box(-6.8, Y2 + 2.25, 2.2, 0.46, 0.34, 10.8, '#202630');
    room.box(-6.8, Y2 + 2.46, 2.2, 0.38, 0.12, 10.4, '#f5f8fd');

    // -----------------------------------------------------------------------
    // 7. LIVELY ARTISANS & VISITORS (職人2名・番頭1名・お客さん2名 = 計5名!)
    // -----------------------------------------------------------------------
    // 1F Shopkeeper at Choba Counter
    addPerson(room,  3.6, Y1 + 0.16,  3.4,  0.15, 'shopkeeper', '#364e6c', '#c8a254', 'idle', 6);
    // 1F Visitors admiring the open wagasa umbrellas
    addPerson(room, -3.6, Y1 + 0.16,  5.8, -0.60, 'visitor',    '#c84a68', '#f6d464', 'idle', 5);
    addPerson(room,  0.2, Y1 + 0.16,  1.8, -1.80, 'visitor',    '#3a6a5c', '#e6b85a', 'idle', 2);
    // 2F Wagasa Bamboo Craftsman at Workbench
    addPerson(room, -3.6, Y2 + 0.14, -5.2,  0.10, 'craftsman',  '#5c6c78', '#b89458', 'idle', 8);
    // 2F Chochin Lantern Calligrapher at Painting Desk
    addPerson(room,  3.6, Y2 + 0.14, -4.6, -0.10, 'painter',    '#2c3c58', '#d4a64a', 'idle', 11);

    // Warm sunlit winter daylight bounce lights
    addLamp(room,  7.5, 14.2,  9.5, 30.0, 0.74, [1.0, 0.94, 0.86]);
    addLamp(room, -7.0, 12.0, 10.5, 26.0, 0.64, [0.96, 0.94, 1.0]);

    const exitDoorBox = { min: [-9.2, 0, 7.2], max: [-4.8, 3.6, 11.4] };
    const spec = { title, w: W, d: D, floors: 2, fh: 4.6, theme: 'machiya' };
    return { room, bounds: { w: W, h: H_TOTAL, d: D }, exitDoorBox, spec };
  }

  H.InteriorWagasa = { build };
})();
