// Dedicated Museum-Grade Interior Module v147: Kyoto Kinkaku-ji Golden Pavilion (京都・金閣寺 舎利殿)
// Ultra-Dense 3-Story Stepped-Back Pyramidal Terraced Cutaway Architecture floating over Mirror Pond (鏡湖池)!
// Modeled faithfully after the Kyoto Kinkaku-ji dollhouse blueprint:
//   Base: Emerald-Jade Mirror Pond (鏡湖池) with Mossy Granite Islets, 4 Sculpted Japanese Black Pines (黒松),
//         Floating Lotus Pads, 6 Blooming Pink Lotuses, 5 Swimming Nishikigoi Koi Carp (錦鯉), & Sosei Fishing Deck (漱清)
//   1F (法水院): Natural Unpainted Hinoki Cypress & White Plaster Shinden-Zukuri Hall with Seated Golden Buddha Triad
//                on Pink Lotus Pedestals, Golden Aureole Halos, Bronze Incense Burner with Rising Smoke & Hinoki Stairs
//   2F (潮音洞): Gleaming 24K Gold-Leaf Buke-Zukuri Hall with Golden Balustrades, Black-and-Gold Lacquer Zushi Shrine
//                housing Golden Kannon Statue, Golden Screens, Crimson Brocade Floor Mats & Hanging Golden Lanterns
//   3F (究竟頂): Radiant Pure Gold-Leaf Zen Sanctuary with Mirror-Black Lacquer Floor, Arched Cusped Katomado Windows (花頭窓),
//                Glowing Central Golden Reliquary Stupa (舎利塔), Sweeping Curved Hinoki-Bark Pyramid Roof (柿葺き宝形造り),
//                and Majestic Sculpted Golden Phoenix (黄金大鳳凰) with Outspread Wings at the Apex!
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

  // Kyoto Kinkaku-ji Radiant Gold, Cypress & Mirror Pond Palette
  const POND_EMERALD = ['#2c8c74', '#349c82', '#267c66', '#3ca88c', '#2e927a'];
  const MOSS_COLS    = ['#4c7a38', '#5a8a42', '#3e6a2e', '#64964a'];
  const STONE_COLS   = ['#7e827c', '#8e928a', '#6e726c', '#989c94'];
  const PINE_COLS    = ['#24542a', '#2e6632', '#1e4622', '#38763c'];
  const HINOKI       = ['#d8ad72', '#e2b87e', '#cea066', '#e6be86'];
  const CEDAR_DARK   = '#462c1c';
  const BARK_ROOF    = ['#32261e', '#3c2e24', '#2a2018', '#443428'];
  const GOLD_24K     = ['#f2c842', '#fad452', '#e6ba34', '#ffe06a'];
  const GOLD_BRIGHT  = '#ffda54';
  const GOLD_DEEP    = '#c89220';
  const LACQUER_BLK  = '#1a1716';
  const PLASTER      = '#f6f1e4';
  const CRIMSON      = '#b22226';
  const LOTUS_PINK   = ['#f482a4', '#fba6c0', '#e86890'];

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
      x, y, z, yaw, scale: 1.02,
      a: {
        id: 1060 + r.people.length, role,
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
  // BESPOKE KYOTO KINKAKU-JI MICRO-VOXEL PRIMITIVES
  // =========================================================================

  // Sculpted Japanese Black Pine Tree (黒松)
  function buildBlackPine(r, x, y, z, scale = 1.0) {
    // Gnarled curving trunk
    r.box(x, y + 0.55 * scale, z, 0.34 * scale, 1.15 * scale, 0.34 * scale, '#4e3222');
    r.box(x + 0.22 * scale, y + 1.35 * scale, z - 0.08 * scale, 0.26 * scale, 0.92 * scale, 0.26 * scale, '#4e3222', { roll: -0.34 });
    r.box(x - 0.14 * scale, y + 2.05 * scale, z + 0.06 * scale, 0.22 * scale, 0.78 * scale, 0.22 * scale, '#4e3222', { roll: 0.28 });
    // Layered cloud-pruned Japanese pine pads (玉散らし)
    const pads = [
      [-0.75, 1.45,  0.42, 1.45, 0.44, 1.18],
      [ 0.85, 1.75, -0.35, 1.55, 0.44, 1.24],
      [-0.25, 2.25, -0.58, 1.65, 0.48, 1.32],
      [ 0.52, 2.55,  0.48, 1.42, 0.42, 1.16],
      [ 0.00, 2.95,  0.00, 1.72, 0.52, 1.42],
      [ 0.00, 3.35,  0.00, 1.05, 0.38, 0.92],
    ];
    for (let i = 0; i < pads.length; i++) {
      const [ox, oy, oz, sx, sy, sz] = pads[i];
      r.box(x + ox * scale, y + oy * scale, z + oz * scale, sx * scale, sy * scale, sz * scale, pick(PINE_COLS, i));
      r.box(x + ox * scale, y + (oy + 0.18) * scale, z + oz * scale, sx * 0.76 * scale, sy * 0.65 * scale, sz * 0.76 * scale, pick(PINE_COLS, i + 1));
    }
  }

  // Swimming Nishikigoi Koi Carp (錦鯉) in Mirror Pond
  function buildKoiCarp(r, x, y, z, yaw = 0, orange = true) {
    const c = Math.cos(yaw), s = Math.sin(yaw);
    const put = (u, v, n, sx, sy, sz, hex, emit = 0) =>
      r.box(x + u * c + n * s, y + v, z - u * s + n * c, sx, sy, sz, hex, { yaw, emit });
    put(0, 0, 0, 0.20, 0.10, 0.48, '#fbf8f2', 0.28);
    put(0, 0.04, 0.08, 0.18, 0.06, 0.24, orange ? '#f05a28' : '#e63628', 0.32);
    put(0, 0, -0.30, 0.14, 0.08, 0.18, '#fbf8f2', 0.24); // tail fin
  }

  // Floating Lotus Pad & Blooming Pink Lotus Blossom (蓮)
  function buildLotus(r, x, y, z, withFlower = true) {
    r.box(x, y, z, 0.64, 0.04, 0.64, '#3e7c3e');
    r.box(x + 0.06, y + 0.01, z - 0.04, 0.48, 0.04, 0.48, '#4e8e48');
    if (withFlower) {
      r.box(x, y + 0.12, z, 0.32, 0.18, 0.32, LOTUS_PINK[0], { emit: 0.26 });
      r.box(x, y + 0.20, z, 0.20, 0.14, 0.20, LOTUS_PINK[1], { emit: 0.32, yaw: 0.78 });
      r.box(x, y + 0.24, z, 0.10, 0.08, 0.10, GOLD_BRIGHT, { emit: 0.40 });
    }
  }

  // Golden Railing / Balustrade (高欄)
  function buildRailing(r, x0, z0, x1, z1, yBase, gold = true) {
    const len = Math.hypot(x1 - x0, z1 - z0);
    if (len < 0.2) return;
    const ux = (x1 - x0) / len, uz = (z1 - z0) / len;
    const yaw = Math.atan2(ux, uz);
    const mx = (x0 + x1) * 0.5, mz = (z0 + z1) * 0.5;
    const colMain = gold ? GOLD_BRIGHT : HINOKI[0];
    const colMid  = gold ? GOLD_DEEP : HINOKI[2];
    const em = gold ? 0.24 : 0;
    r.box(mx, yBase + 0.90, mz, 0.15, 0.12, len + 0.16, colMain, { yaw, emit: em });
    r.box(mx, yBase + 0.50, mz, 0.11, 0.09, len + 0.10, colMid, { yaw, emit: em * 0.5 });
    r.box(mx, yBase + 0.12, mz, 0.14, 0.10, len + 0.10, colMid, { yaw });
    const posts = Math.max(3, Math.round(len / 0.72));
    for (let i = 0; i <= posts; i++) {
      const t = i / posts;
      const px = x0 + (x1 - x0) * t, pz = z0 + (z1 - z0) * t;
      r.box(px, yBase + 0.48, pz, 0.10, 0.86, 0.10, colMain, { emit: em * 0.8 });
      if (gold && (i === 0 || i === posts || i % 4 === 0)) {
        r.box(px, yBase + 1.04, pz, 0.18, 0.18, 0.18, GOLD_BRIGHT, { emit: 0.32 });
      }
    }
  }

  // Seated Golden Buddha Statue on Pink Lotus Pedestal with Golden Aureole Halo (釈迦三尊像)
  function buildGoldenBuddha(r, x, y, z, scale = 1.0) {
    // Carved Lotus Pedestal
    r.box(x, y + 0.16 * scale, z, 1.15 * scale, 0.30 * scale, 0.95 * scale, GOLD_DEEP);
    r.box(x, y + 0.40 * scale, z, 1.02 * scale, 0.22 * scale, 0.86 * scale, LOTUS_PINK[0], { emit: 0.16 });
    r.box(x, y + 0.52 * scale, z, 0.88 * scale, 0.14 * scale, 0.74 * scale, LOTUS_PINK[1], { emit: 0.18 });
    // Seated Cross-Legged Golden Body & Meditating Hands
    r.box(x, y + 0.74 * scale, z + 0.04 * scale, 0.82 * scale, 0.30 * scale, 0.62 * scale, GOLD_24K[0], { emit: 0.30 });
    r.box(x, y + 1.18 * scale, z, 0.54 * scale, 0.62 * scale, 0.40 * scale, GOLD_BRIGHT, { emit: 0.34 });
    r.box(x, y + 1.62 * scale, z, 0.34 * scale, 0.36 * scale, 0.34 * scale, GOLD_BRIGHT, { emit: 0.36 });
    r.box(x, y + 1.84 * scale, z, 0.18 * scale, 0.14 * scale, 0.18 * scale, GOLD_24K[1], { emit: 0.36 }); // ushnisha
    // Radiant Golden Aureole Halo (光背) behind Buddha!
    r.box(x, y + 1.44 * scale, z - 0.28 * scale, 1.12 * scale, 1.68 * scale, 0.08 * scale, GOLD_DEEP, { emit: 0.26 });
    r.box(x, y + 1.48 * scale, z - 0.24 * scale, 0.88 * scale, 1.38 * scale, 0.06 * scale, '#ffe680', { emit: 0.42 });
  }

  // Sweeping Curved Hinoki-Bark Shingle Eave (柿葺き庇)
  function buildBarkEave(r, cx, cz, w, d, yBase, slopeDir = 'west') {
    const steps = 8;
    for (let k = 0; k < steps; k++) {
      const t = k / (steps - 1);
      const ry = yBase + t * t * 1.15 + t * 0.32;
      if (slopeDir === 'west') {
        const px = cx - w * 0.5 + t * w;
        r.box(px, ry, cz, (w / steps) * 1.28, 0.14, d + (1 - t) * 0.65, pick(BARK_ROOF, k));
      } else {
        const pz = cz - d * 0.5 + t * d;
        r.box(cx, ry, pz, w + (1 - t) * 0.65, 0.14, (d / steps) * 1.28, pick(BARK_ROOF, k));
      }
    }
  }

  // Majestic Sculpted Golden Phoenix (黄金大鳳凰) with Outspread Wings crowning Kinkaku-ji!
  function buildGoldenPhoenix(r, x, y, z) {
    // Square golden roban pedestal (露盤)
    r.box(x, y + 0.16, z, 1.65, 0.30, 1.65, GOLD_DEEP, { emit: 0.22 });
    r.box(x, y + 0.38, z, 1.15, 0.20, 1.15, GOLD_BRIGHT, { emit: 0.32 });
    // Standing golden legs & proud arched body
    r.box(x - 0.14, y + 0.72, z, 0.10, 0.52, 0.10, GOLD_BRIGHT, { emit: 0.36 });
    r.box(x + 0.14, y + 0.72, z, 0.10, 0.52, 0.10, GOLD_BRIGHT, { emit: 0.36 });
    r.box(x, y + 1.18, z, 0.54, 0.66, 0.72, GOLD_BRIGHT, { emit: 0.42 });
    // Graceful S-curved neck, crested head & beak facing front-right!
    r.box(x + 0.10, y + 1.72, z + 0.22, 0.24, 0.68, 0.24, '#ffe268', { emit: 0.44, pitch: 0.22 });
    r.box(x + 0.14, y + 2.15, z + 0.34, 0.34, 0.30, 0.38, '#ffe678', { emit: 0.48 });
    r.box(x + 0.18, y + 2.12, z + 0.56, 0.14, 0.12, 0.24, GOLD_DEEP, { emit: 0.36 }); // beak
    r.box(x + 0.12, y + 2.40, z + 0.26, 0.14, 0.28, 0.22, '#fff098', { emit: 0.52 }); // crown crest
    // WIDE OUTSPREAD FEATHERED GOLDEN WINGS (left & right!)
    for (const side of [-1, 1]) {
      for (let f = 0; f < 5; f++) {
        const wx = x + side * (0.42 + f * 0.34);
        const wy = y + 1.38 + f * 0.28;
        const wz = z - f * 0.10;
        r.box(wx, wy, wz, 0.42, 0.22 + (4 - f) * 0.06, 0.16, pick(GOLD_24K, f), {
          emit: 0.42, roll: side * (0.48 + f * 0.06)
        });
      }
    }
    // Sweeping arched golden tail plumes behind
    for (let t = 0; t < 4; t++) {
      r.box(x + (t - 1.5) * 0.24, y + 1.48 + t * 0.18, z - 0.62 - t * 0.16, 0.16, 0.68, 0.14, '#ffe26e', {
        emit: 0.42, pitch: -0.52
      });
    }
    addLamp(r, x, y + 2.2, z, 14.0, 0.85, [1.0, 0.88, 0.42]);
  }

  // =========================================================================
  // MAIN 3-STORY KYOTO KINKAKU-JI GOLDEN PAVILION BUILDER
  // =========================================================================
  function build(building) {
    const W = 13.0, D = 13.0, H_TOTAL = 24.8;
    const title = '京都・金閣寺 舎利殿';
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

    const Y_POND = 0.0, Y1 = 0.9, Y2 = 5.4, Y3 = 10.0, Y_ROOF = 14.4;

    // -----------------------------------------------------------------------
    // BASE: WALNUT DIORAMA PLINTH + EMERALD MIRROR POND (鏡湖池) + PINES + KOI!
    // -----------------------------------------------------------------------
    room.box(0, Y_POND - 1.15, 0, 24.4, 0.72, 24.4, '#4e3422'); // diorama wooden base
    room.box(0, Y_POND - 0.56, 0, 23.8, 0.54, 23.8, '#285c4e'); // deep pond bed
    // Shimmering Emerald-Jade Mirror Pond Water Grid (鏡湖池)
    const pCols = 14, pRows = 14;
    const pdx = 23.6 / pCols, pdz = 23.6 / pRows;
    for (let j = 0; j < pRows; j++) for (let i = 0; i < pCols; i++) {
      const px = -11.8 + (i + 0.5) * pdx, pz = -11.8 + (j + 0.5) * pdz;
      // Leave mossy land bank on back-right & outer-left corners
      const isBackBank = (px > 7.2 && pz < 2.2) || (px < -8.2 && pz < 4.5);
      if (isBackBank) {
        room.box(px, Y_POND + 0.16, pz, pdx + 0.02, 0.58, pdz + 0.02, pick(MOSS_COLS, i * 3 + j));
      } else {
        room.box(px, Y_POND - 0.08, pz, pdx + 0.02, 0.24, pdz + 0.02, pick(POND_EMERALD, i * 2 + j * 3), { emit: 0.24 });
      }
    }

    // 2 Mossy Granite Pond Islets (葦原島・鶴島) with Bonsai Black Pines!
    for (const [ix, iz, sc] of [[-5.6, 8.8, 0.78], [4.4, 8.2, 0.88]]) {
      room.box(ix, Y_POND + 0.14, iz, 2.8, 0.48, 2.3, STONE_COLS[0]);
      room.box(ix, Y_POND + 0.36, iz, 2.4, 0.22, 1.9, MOSS_COLS[0]);
      room.box(ix - 0.9, Y_POND + 0.24, iz + 0.7, 0.72, 0.44, 0.64, STONE_COLS[2]);
      buildBlackPine(room, ix, Y_POND + 0.42, iz, sc);
    }
    // 2 Full-Size Sculpted Japanese Black Pines on Outer Garden Banks!
    buildBlackPine(room, -10.0, Y_POND + 0.44, 2.8, 1.18);
    buildBlackPine(room,   9.6, Y_POND + 0.44, -4.4, 1.24);
    // Mossy stepping stones on right garden bank
    for (let i = 0; i < 4; i++) {
      room.box(8.0 + i * 0.75, Y_POND + 0.48, 0.4 + i * 0.25, 0.58, 0.10, 0.58, STONE_COLS[1]);
    }

    // 5 Swimming Nishikigoi Koi Carp (錦鯉) + Floating Lotus Pads & 6 Pink Lotuses!
    buildKoiCarp(room, -1.8, Y_POND + 0.04,  8.6,  0.6, true);
    buildKoiCarp(room,  0.4, Y_POND + 0.04, 10.2, -0.4, false);
    buildKoiCarp(room, -0.4, Y_POND + 0.04,  6.8,  1.2, true);
    buildKoiCarp(room,  2.2, Y_POND + 0.04,  9.4, -0.8, true);
    buildKoiCarp(room, -3.4, Y_POND + 0.04, 10.6,  0.3, false);

    buildLotus(room, -3.6, Y_POND + 0.08, 7.6, true);
    buildLotus(room, -7.8, Y_POND + 0.08, 6.8, true);
    buildLotus(room,  1.8, Y_POND + 0.08, 7.2, true);
    buildLotus(room,  6.8, Y_POND + 0.08, 6.4, true);
    buildLotus(room,  2.8, Y_POND + 0.08, 10.6, true);
    buildLotus(room, -4.8, Y_POND + 0.08, 10.2, false);
    buildLotus(room,  5.8, Y_POND + 0.08, 9.2, true);

    // Projecting Sosei Fishing Pavilion (漱清) on wooden stilts over Mirror Pond (left side)!
    room.box(-8.4, Y1 - 0.12, -0.6, 3.8, 0.24, 4.4, HINOKI[1]);
    for (const dx of [-1.6, 1.6]) for (const dz of [-1.8, 1.8]) {
      room.box(-8.4 + dx, Y_POND + 0.32, -0.6 + dz, 0.24, 1.05, 0.24, CEDAR_DARK);
      room.box(-8.4 + dx, Y1 + 1.45, -0.6 + dz, 0.20, 2.8, 0.20, HINOKI[2]);
    }
    buildRailing(room, -10.2, 1.5, -6.6, 1.5, Y1, false);
    buildRailing(room, -10.2, -2.7, -10.2, 1.5, Y1, false);
    buildBarkEave(room, -8.6, -0.6, 4.4, 5.0, Y1 + 2.75, 'west');

    // -----------------------------------------------------------------------
    // 1F: HOSUI-IN (法水院 — Natural Cypress Shinden-Zukuri & Golden Buddha Triad!)
    // -----------------------------------------------------------------------
    // Natural Hinoki Veranda Deck on stone foundation piers over Mirror Pond
    room.box(0.0, Y1 - 0.14, -2.2, 14.4, 0.28, 11.8, HINOKI[1]);
    for (let x = -6.8; x <= 6.8; x += 2.2) {
      room.box(x, Y_POND + 0.34, 3.4, 0.32, 1.02, 0.32, STONE_COLS[0]);
    }
    // Natural Cypress Pillars & White Plaster Shinden Back Walls
    room.box(-6.6, Y1 + 2.25, -2.2, 0.24, 4.5, 11.2, PLASTER, { layer: 'west' });
    room.box( 0.0, Y1 + 2.25, -7.8, 13.4, 4.5, 0.24, PLASTER, { layer: 'north' });
    for (const px of [-6.6, -2.2, 2.2, 6.6]) {
      room.box(px, Y1 + 2.25, -7.75, 0.30, 4.5, 0.30, HINOKI[2], { layer: 'north' });
      room.box(px, Y1 + 2.25,  3.35, 0.28, 4.5, 0.28, HINOKI[2]);
    }
    buildRailing(room, -6.8, 3.5, 6.8, 3.5, Y1, false);
    buildRailing(room,  6.8, -7.8, 6.8, 3.5, Y1, false);

    // Seated Golden Shaka-Nyorai Buddha Triad (釈迦三尊像) on Carved Altar!
    room.box(-0.6, Y1 + 0.24, -4.6, 6.6, 0.44, 2.8, HINOKI[2]);
    buildGoldenBuddha(room, -0.6, Y1 + 0.46, -4.8, 1.18); // Central Shaka-Nyorai
    buildGoldenBuddha(room, -2.7, Y1 + 0.46, -4.6, 0.92); // Left Bodhisattva
    buildGoldenBuddha(room,  1.5, Y1 + 0.46, -4.6, 0.92); // Right Bodhisattva

    // Bronze Temple Incense Burner (香炉) with Rising Fragrant Smoke!
    room.box(-0.6, Y1 + 0.42, -1.6, 0.78, 0.68, 0.78, '#4a4640');
    room.box(-0.6, Y1 + 0.80, -1.6, 0.56, 0.14, 0.56, GOLD_DEEP);
    room.steam.push({ x: -0.6, y: Y1 + 0.96, z: -1.6, spread: 0.24, count: 8 });
    addLamp(room, -0.6, Y1 + 2.6, -2.6, 14.0, 0.92, [1.0, 0.86, 0.52]);

    // Natural Hinoki Staircase rising on the right side from 1F to 2F
    for (let i = 0; i < 14; i++) {
      const t = i / 13;
      room.box(4.8, Y1 + 0.18 + t * (Y2 - Y1 - 0.2), 1.6 - t * 4.8, 2.1, 0.22, 0.44, pick(HINOKI, i));
    }

    // -----------------------------------------------------------------------
    // 2F: CHOONDO (潮音洞 — Gleaming 24K Gold-Leaf Buke-Zukuri & Kannon Shrine!)
    // -----------------------------------------------------------------------
    // Golden Floor Platform & Balcony Railing
    room.box(0.0, Y2 - 0.14, -2.4, 14.2, 0.28, 11.2, GOLD_DEEP, { emit: 0.14 });
    room.box(0.0, Y2 + 0.04, -2.4, 13.6, 0.08, 10.6, HINOKI[0]);
    // Gleaming Gold-Leaf Back & Side Walls!
    room.box(-6.7, Y2 + 2.25, -2.4, 0.24, 4.5, 10.8, GOLD_24K[0], { layer: 'west', emit: 0.24 });
    room.box( 0.0, Y2 + 2.25, -7.8, 13.6, 4.5, 0.24, GOLD_24K[1], { layer: 'north', emit: 0.24 });
    for (const px of [-6.7, -2.2, 2.2, 6.7]) {
      room.box(px, Y2 + 2.25, -7.72, 0.30, 4.5, 0.30, GOLD_BRIGHT, { layer: 'north', emit: 0.28 });
    }
    // Ornate 24K Golden Balcony Balustrade wrapping front & sides!
    buildRailing(room, -6.9, 3.1, 6.9, 3.1, Y2, true);
    buildRailing(room,  6.9, -7.8, 6.9, 3.1, Y2, true);

    // Centerpiece Black-and-Gold Lacquer Zushi Shrine (厨子) housing Golden Iwaya Kannon!
    room.box(0.0, Y2 + 1.85, -5.8, 2.95, 3.55, 1.85, LACQUER_BLK);
    room.box(0.0, Y2 + 3.68, -5.8, 3.25, 0.18, 2.15, GOLD_BRIGHT, { emit: 0.30 });
    room.box(0.0, Y2 + 0.24, -5.4, 3.15, 0.38, 2.25, LACQUER_BLK);
    room.box(0.0, Y2 + 0.45, -5.4, 3.20, 0.06, 2.30, GOLD_BRIGHT, { emit: 0.26 });
    // Standing Golden Iwaya Kannon Statue glowing inside the dark lacquer shrine!
    room.box(0.0, Y2 + 1.55, -5.6, 0.56, 1.85, 0.48, GOLD_BRIGHT, { emit: 0.44 });
    room.box(0.0, Y2 + 2.62, -5.6, 0.36, 0.38, 0.36, '#ffe678', { emit: 0.48 });
    room.box(0.0, Y2 + 2.05, -5.88, 1.25, 2.15, 0.06, '#ffe066', { emit: 0.38 });

    // Flanking Golden Folding Screens & 4 Crimson Brocade Floor Mats (緋毛氈座)!
    for (const sx of [-3.6, 3.6]) {
      room.box(sx, Y2 + 1.45, -6.2, 3.2, 2.65, 0.12, GOLD_24K[1], { emit: 0.28 });
    }
    for (const mx of [-4.2, -1.4, 1.4, 4.2]) {
      room.box(mx, Y2 + 0.10, 0.4, 2.1, 0.08, 2.2, GOLD_DEEP);
      room.box(mx, Y2 + 0.14, 0.4, 1.88, 0.05, 1.98, CRIMSON);
    }
    // Twin Hanging Golden Temple Lanterns (釣灯籠)
    for (const lx of [-2.4, 2.4]) {
      room.box(lx, Y3 - 0.58, -3.2, 0.06, 0.85, 0.06, GOLD_DEEP);
      room.box(lx, Y3 - 1.12, -3.2, 0.46, 0.52, 0.46, '#ffe896', { emit: 0.90 });
      room.box(lx, Y3 - 0.84, -3.2, 0.58, 0.10, 0.58, GOLD_BRIGHT, { emit: 0.30 });
    }
    // Sweeping Dark Hinoki-Bark Eaves crowning 2F shoulders!
    buildBarkEave(room, -7.8, -2.4, 2.8, 12.2, Y3 - 0.12, 'west');
    buildBarkEave(room,  0.0, -8.8, 15.8, 2.8, Y3 - 0.12, 'north');
    addPerson(room, -2.8, Y2 + 0.12, -1.6, 0.6, 'monk', '#c88828', GOLD_BRIGHT, 'idle', 6);
    addLamp(room, 0.0, Y2 + 3.4, -2.4, 16.0, 0.98, [1.0, 0.86, 0.48]);

    // -----------------------------------------------------------------------
    // 3F: KUKKYOCHO (究竟頂 — Pure Radiant 24K Gold-Leaf Zen Sanctuary!)
    // Stepped back to x ∈ [-4.6, +4.6], z ∈ [-7.4, +0.6]
    // -----------------------------------------------------------------------
    const c3X = 0.0, c3Z = -3.4, c3W = 9.2, c3D = 8.0;
    // Gleaming Mirror-Black Lacquer Floor (黒漆床) framed in 24K Gold!
    room.box(c3X, Y3 - 0.14, c3Z, c3W + 0.8, 0.28, c3D + 0.8, GOLD_BRIGHT, { emit: 0.22 });
    room.box(c3X, Y3 + 0.04, c3Z, c3W - 0.2, 0.10, c3D - 0.2, LACQUER_BLK);
    // Pure Radiant 24K Gold-Leaf Zen Walls & Columns!
    room.box(c3X - c3W * 0.5, Y3 + 2.2, c3Z, 0.24, 4.4, c3D, GOLD_24K[0], { layer: 'west', emit: 0.32 });
    room.box(c3X, Y3 + 2.2, c3Z - c3D * 0.5, c3W, 4.4, 0.24, GOLD_24K[1], { layer: 'north', emit: 0.32 });
    room.box(c3X + c3W * 0.48, Y3 + 2.2, c3Z + c3D * 0.48, 0.34, 4.4, 0.34, GOLD_BRIGHT, { emit: 0.32 });
    room.box(c3X - c3W * 0.48, Y3 + 2.2, c3Z + c3D * 0.48, 0.34, 4.4, 0.34, GOLD_BRIGHT, { emit: 0.32 });
    room.box(c3X + c3W * 0.48, Y3 + 2.2, c3Z - c3D * 0.48, 0.34, 4.4, 0.34, GOLD_BRIGHT, { emit: 0.32 });

    // Iconic Arched Cusped Zen Katomado Windows (花頭窓) glowing warmly!
    room.box(c3X - c3W * 0.5 + 0.14, Y3 + 2.2, c3Z + 0.6, 0.16, 2.25, 1.75, GOLD_DEEP, { layer: 'west' });
    room.box(c3X - c3W * 0.5 + 0.18, Y3 + 2.15, c3Z + 0.6, 0.10, 1.92, 1.42, '#fff4cc', { layer: 'west', emit: 0.78 });
    room.box(c3X + 1.8, Y3 + 2.2, c3Z - c3D * 0.5 + 0.14, 1.75, 2.25, 0.16, GOLD_DEEP, { layer: 'north' });
    room.box(c3X + 1.8, Y3 + 2.15, c3Z - c3D * 0.5 + 0.18, 1.42, 1.92, 0.10, '#fff4cc', { layer: 'north', emit: 0.78 });

    // Sacred Glowing Central Golden Reliquary Stupa (黄金舎利塔)!
    room.box(c3X, Y3 + 0.24, c3Z, 2.35, 0.42, 2.35, GOLD_DEEP, { emit: 0.26 });
    room.box(c3X, Y3 + 0.56, c3Z, 1.85, 0.28, 1.85, GOLD_BRIGHT, { emit: 0.34 });
    room.box(c3X, Y3 + 1.45, c3Z, 1.15, 1.55, 1.15, '#fff09c', { emit: 0.88 }); // radiant reliquary chamber!
    room.box(c3X, Y3 + 2.38, c3Z, 1.45, 0.26, 1.45, GOLD_BRIGHT, { emit: 0.40 });
    room.box(c3X, Y3 + 2.85, c3Z, 0.72, 0.68, 0.72, '#ffe472', { emit: 0.46 });
    room.box(c3X, Y3 + 3.42, c3Z, 0.26, 0.56, 0.26, '#fff4b0', { emit: 0.62 });

    // Golden Balcony Balustrade around 3F Kukkyocho!
    buildRailing(room, c3X - c3W * 0.48, c3Z + c3D * 0.48, c3X + c3W * 0.48, c3Z + c3D * 0.48, Y3, true);
    buildRailing(room, c3X + c3W * 0.48, c3Z - c3D * 0.48, c3X + c3W * 0.48, c3Z + c3D * 0.48, Y3, true);
    addLamp(room, c3X, Y3 + 2.2, c3Z, 16.0, 1.15, [1.0, 0.88, 0.46]);

    // -----------------------------------------------------------------------
    // SWEEPING CURVED HINOKI-BARK PYRAMID ROOF (柿葺き宝形造り大屋根) + 大鳳凰!
    // -----------------------------------------------------------------------
    const rBaseW = c3W + 4.4, rBaseD = c3D + 4.2;
    room.box(c3X, Y_ROOF - 0.04, c3Z, c3W + 1.0, 0.32, c3D + 1.0, GOLD_DEEP, { emit: 0.20 });
    const roofSteps = 18;
    for (let k = 0; k < roofSteps; k++) {
      const t = k / (roofSteps - 1);
      // Graceful concave Hogyo-zukuri square pyramid curve!
      const ry = Y_ROOF + 0.16 + Math.pow(t, 1.42) * 4.75;
      const lw = rBaseW * (1 - t * 0.88);
      const ld = rBaseD * (1 - t * 0.88);
      room.box(c3X, ry, c3Z, lw, 0.20, ld, pick(BARK_ROOF, k));
      if (k === 0 || k === 1) {
        const lift = k === 0 ? 0.22 : 0.34;
        for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
          room.box(c3X + sx * (lw * 0.52), ry + lift, c3Z + sz * (ld * 0.52), 0.84, 0.16, 0.84, BARK_ROOF[0], {
            pitch: -sz * 0.30, roll: sx * 0.30
          });
          if (k === 0) {
            room.box(c3X + sx * (lw * 0.56), ry + 0.38, c3Z + sz * (ld * 0.56), 0.24, 0.18, 0.24, GOLD_BRIGHT, { emit: 0.30 });
          }
        }
      }
    }

    // MAJESTIC SCULPTED GOLDEN PHOENIX (黄金大鳳凰) CROWNING THE APEX!
    buildGoldenPhoenix(room, c3X, Y_ROOF + 5.02, c3Z);

    // Warm museum daylight bounce lights
    addLamp(room,  6.5, 14.0,  9.5, 28.0, 0.72, [1.0, 0.94, 0.84]);
    addLamp(room, -6.5, 10.0, 11.0, 24.0, 0.60, [1.0, 0.92, 0.80]);

    const exitDoorBox = { min: [-3.0, 0, 9.0], max: [3.0, 3.6, 12.6] };
    const spec = { title, w: W, d: D, floors: 3, fh: 4.6, theme: 'gold' };
    return { room, bounds: { w: W, h: H_TOTAL, d: D }, exitDoorBox, spec };
  }

  H.InteriorKinkaku = { build };
})();
