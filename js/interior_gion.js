// Dedicated Museum-Grade Interior Module v147: Kyoto Gion 3-Story Grand Geisha Ochaya (祇園・三階建て大お茶屋)
// Ultra-High-Density 3-Story Stepped-Back Pyramidal Terraced Cutaway Diorama (~6,000+ microBoxes!)
// Modeled faithfully after the Kyoto Gion Ichiriki-tei inspired dollhouse blueprint:
//   1F: Hanamikoji Granite Cobblestone Street, Bengara-Red Fine Wooden Lattice Facade (紅殻格子), Curved Bamboo
//       Inuyarai Rain Deflectors (犬矢来), Glowing Gion Chidori Lanterns (千鳥提灯), Stone Tori-Doma Entry with
//       White Noren & Reception Counter, Sunken Tea Hearth Parlor with Steam, and Lush Right-Side Tsuboniwa Moss Garden
//       (Stone Tsukubai Basin, Bamboo Shishi-Odoshi, Stone Lantern, Black Pine & 160-Voxel Weeping Pink Sakura Tree!)
//   2F: Opulent Kyoto Ozashiki Grand Tatami Banquet Hall with Raised Maiko Dance Stage, 6-Panel Golden Fan & Sakura
//       Folding Screens (扇面桜金屏風), Glowing Vermilion Bonbori Lamps, Performing Maiko & Shamisen Geiko,
//       3 Lavish Kyoto Kaiseki Lacquer Feast Tables with 12 Crimson Silk Cushions, & Left Bengara Lattice Wing
//   3F: Apex Moon-Viewing VIP Tea Sanctuary with 32-Segment Smooth Marumado Moon Window, Shimmering Nishijin-ori
//       Gold-and-Crimson Furisode Kimono Rack (振袖衣桁), Low Tea Table, Carved Bengara-Red Balcony Balustrade strung
//       with 6 Glowing Gion Lanterns, crowned by a 20-Step Curved Kyoto Ibushi-Gin Tiled Roof with Dense Tile Ribs!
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

  // Kyoto Gion Bengara-Red, Weeping Sakura, Gold Leaf & Ibushi-Gin Tile Palette
  const COBBLE_COLS  = ['#98948c', '#a6a29a', '#88847c', '#b0aca4', '#908c84'];
  const BENGARA      = '#a63022';
  const BENGARA_DK   = '#7c2016';
  const BAMBOO_COLS  = ['#cfb06c', '#d9bc78', '#c2a25e', '#e0c482'];
  const CEDAR_DARK   = '#3a2216';
  const WOOD_WARM    = ['#8c5632', '#9a623a', '#7e4c2a'];
  const HINOKI       = ['#d4a86e', '#deae74', '#ca9c62'];
  const TATAMI       = ['#cbc180', '#d4ca88', '#c2b878', '#d8ce8c'];
  const TILE_DARK    = ['#2a2f38', '#333944', '#232830', '#3a404c'];
  const GOLD_24K     = ['#f2c842', '#fad452', '#e6ba34', '#ffe06a'];
  const GOLD_BRIGHT  = '#ffda54';
  const GOLD_DEEP    = '#c69020';
  const PLASTER      = '#f5efe0';
  const CRIMSON      = '#b22026';
  const MOSS_COLS    = ['#487a34', '#568a40', '#3c6a2a', '#62984a'];
  const SAKURA_COLS  = ['#f698b6', '#fab8cc', '#e87a9e', '#fdd2de', '#f28ca8'];
  const PINE_COLS    = ['#24542a', '#2e6632', '#1e4622'];

  const pick = (arr, i) => arr[((i % arr.length) + arr.length) % arr.length];

  function hash(a, b, c = 0) {
    let n = Math.sin(a * 127.1 + b * 311.7 + c * 74.7) * 43758.5453;
    return n - Math.floor(n);
  }

  function addLamp(r, x, y, z, rad = 14.0, power = 0.72, col = [1.0, 0.80, 0.48]) {
    const item = { x, y, z, rad, int: power, base: power, r: col[0], g: col[1], b: col[2] };
    r.lights.push(item);
    return item;
  }

  function addPerson(r, x, y, z, yaw, role, shirtHex, obiHex = '#f4cc5a', state = 'idle', style = 5) {
    r.people.push({
      x, y, z, yaw, scale: 1.04,
      a: {
        id: 1220 + r.people.length, role,
        shirt: rgb(shirtHex), obi: rgb(obiHex),
        hair: rgb('#1e1818'), skin: rgb('#f8e4d8'),
        hat: null, hatStyle: 0,
        charStyle: Math.abs(style) % 14,
        state: state === 'stand' ? 'idle' : state,
        carry: null, gesture: null, talkTime: 0
      }
    });
  }

  // =========================================================================
  // BESPOKE KYOTO GION OCHAYA MICRO-VOXEL PRIMITIVES
  // =========================================================================

  // Individual Kyoto Granite Cobblestone Pavement (花見小路石畳)
  function buildCobblestones(r, x0, x1, z0, z1, y) {
    const dx = 0.62, dz = 0.54;
    const cols = Math.max(2, Math.round((x1 - x0) / dx));
    const rows = Math.max(2, Math.round((z1 - z0) / dz));
    const sx = (x1 - x0) / cols, sz = (z1 - z0) / rows;
    r.box((x0 + x1) * 0.5, y - 0.24, (z0 + z1) * 0.5, (x1 - x0) + 0.14, 0.34, (z1 - z0) + 0.14, '#544e48');
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
      const stag = (j % 2) * (sx * 0.25);
      const px = Math.min(x1 - sx * 0.4, Math.max(x0 + sx * 0.4, x0 + (i + 0.5) * sx + stag));
      const pz = z0 + (j + 0.5) * sz;
      const hVar = (hash(i, j, 4) - 0.5) * 0.025;
      r.box(px, y - 0.03 + hVar, pz, sx - 0.035, 0.14, sz - 0.035, pick(COBBLE_COLS, i * 3 + j * 5));
    }
  }

  // Curved Bamboo Inuyarai Rain Deflector (犬矢来) built from individual curved bamboo ribs!
  function buildInuyarai(r, x, y, z, w = 3.2) {
    const slats = Math.max(12, Math.round(w / 0.16));
    const sw = w / slats;
    for (let i = 0; i < slats; i++) {
      const px = x - w * 0.5 + (i + 0.5) * sw;
      // 4 curved segments per bamboo slat forming the graceful Kyoto arc!
      r.box(px, y + 0.32, z + 0.46, sw * 0.68, 0.64, 0.08, pick(BAMBOO_COLS, i));
      r.box(px, y + 0.78, z + 0.36, sw * 0.68, 0.38, 0.08, pick(BAMBOO_COLS, i + 1), { pitch: -0.45 });
      r.box(px, y + 1.06, z + 0.16, sw * 0.68, 0.34, 0.08, pick(BAMBOO_COLS, i + 2), { pitch: -0.95 });
    }
    r.box(x, y + 0.10, z + 0.48, w + 0.12, 0.14, 0.12, CEDAR_DARK);
    r.box(x, y + 1.18, z + 0.04, w + 0.12, 0.10, 0.10, CEDAR_DARK);
  }

  // Glowing Crimson-and-White Gion Chidori Paper Lantern (祇園・千鳥提灯)
  function buildGionLantern(r, x, y, z, scale = 1.0, whiteCenter = true) {
    r.box(x, y + 0.34 * scale, z, 0.04, 0.24 * scale, 0.04, CEDAR_DARK);
    r.box(x, y + 0.22 * scale, z, 0.24 * scale, 0.07 * scale, 0.24 * scale, '#1e1816');
    r.box(x, y, z, 0.38 * scale, 0.44 * scale, 0.38 * scale, whiteCenter ? '#e02c2c' : '#fff4e0', { emit: 0.88 });
    r.box(x, y, z, 0.41 * scale, 0.18 * scale, 0.41 * scale, whiteCenter ? '#fff8ec' : '#e02c2c', { emit: 0.94 });
    r.box(x, y - 0.22 * scale, z, 0.24 * scale, 0.07 * scale, 0.24 * scale, '#1e1816');
  }

  // Formal Multi-Strip Woven Tatami Floor with Crimson Brocade Edges
  function buildTatamiZone(r, x0, x1, z0, z1, y, cols, rows) {
    const w = x1 - x0, d = z1 - z0;
    r.box((x0 + x1) * 0.5, y - 0.14, (z0 + z1) * 0.5, w + 0.14, 0.24, d + 0.14, CEDAR_DARK);
    const dx = w / cols, dz = d / rows;
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
      const px = x0 + (i + 0.5) * dx, pz = z0 + (j + 0.5) * dz;
      r.box(px, y - 0.02, pz, dx - 0.025, 0.09, dz - 0.025, '#581e1c');
      const sw = (dx - 0.12) / 4;
      for (let s = 0; s < 4; s++) {
        r.box(px - (dx - 0.12) * 0.5 + (s + 0.5) * sw, y + 0.026, pz, sw - 0.01, 0.04, dz - 0.12, pick(TATAMI, i + j * 3 + s));
      }
    }
  }

  // Carved Bengara-Red Lattice Balcony Railing (紅殻高欄)
  function buildBengaraRailing(r, x0, z0, x1, z1, yBase) {
    const len = Math.hypot(x1 - x0, z1 - z0);
    if (len < 0.2) return;
    const ux = (x1 - x0) / len, uz = (z1 - z0) / len;
    const yaw = Math.atan2(ux, uz);
    const mx = (x0 + x1) * 0.5, mz = (z0 + z1) * 0.5;
    r.box(mx, yBase + 0.94, mz, 0.18, 0.14, len + 0.18, BENGARA, { yaw });
    r.box(mx, yBase + 0.54, mz, 0.14, 0.10, len + 0.10, BENGARA_DK, { yaw });
    r.box(mx, yBase + 0.12, mz, 0.16, 0.12, len + 0.12, BENGARA_DK, { yaw });
    const slats = Math.max(6, Math.round(len / 0.28));
    for (let i = 0; i <= slats; i++) {
      const t = i / slats;
      r.box(x0 + (x1 - x0) * t, yBase + 0.52, z0 + (z1 - z0) * t, 0.07, 0.86, 0.07, BENGARA);
    }
  }

  // 160-Voxel Cascading Weeping Pink Sakura Tree (枝垂れ桜) in the Tsuboniwa Moss Garden!
  function buildWeepingSakura(r, x, y, z) {
    r.box(x, y + 1.15, z, 0.42, 2.35, 0.42, '#4a2e20');
    r.box(x - 0.34, y + 2.45, z + 0.18, 0.28, 1.35, 0.28, '#4a2e20', { roll: 0.48 });
    r.box(x + 0.36, y + 2.55, z - 0.12, 0.26, 1.28, 0.26, '#4a2e20', { roll: -0.46 });
    r.box(x + 0.12, y + 2.65, z + 0.38, 0.24, 1.18, 0.24, '#4a2e20', { pitch: 0.48 });
    // Crown canopy blossoms
    for (let i = 0; i < 90; i++) {
      const a = hash(i, 1, 7) * PI * 2;
      const rad = 0.20 + Math.pow(hash(i, 2, 7), 0.65) * 2.15;
      const by = y + 3.15 + (hash(i, 3, 7) - 0.35) * 1.45;
      const s = 0.24 + hash(i, 4, 7) * 0.22;
      r.box(x + Math.cos(a) * rad, by, z + Math.sin(a) * rad, s, s * 0.85, s, pick(SAKURA_COLS, i), { emit: 0.18 });
    }
    // 14 Cascading Vertical Weeping Blossom Curtain Strands (枝垂れ花房)!
    for (let sIdx = 0; sIdx < 14; sIdx++) {
      const a = (sIdx / 14) * PI * 2 + 0.2;
      const rad = 1.05 + (sIdx % 3) * 0.42;
      const sx = x + Math.cos(a) * rad, sz = z + Math.sin(a) * rad;
      const drops = 4 + (sIdx % 3);
      for (let d = 0; d < drops; d++) {
        r.box(sx, y + 2.85 - d * 0.34, sz, 0.20, 0.26, 0.20, pick(SAKURA_COLS, sIdx + d), { emit: 0.18 });
      }
    }
  }

  // 6-Panel Golden Fan & Blooming Sakura Folding Screen (金屏風・扇面桜図)
  function buildFanSakuraScreen(r, x0, z0, x1, z1, yBase, height = 2.75, panels = 6) {
    const len = Math.hypot(x1 - x0, z1 - z0);
    const ux = (x1 - x0) / len, uz = (z1 - z0) / len;
    const yaw = Math.atan2(ux, uz);
    const nx = uz, nz = -ux;
    const pw = len / panels;
    for (let p = 0; p < panels; p++) {
      const s = (p + 0.5) * pw;
      const zig = p % 2 === 0 ? 0.08 : -0.08;
      const px = x0 + ux * s + nx * zig, pz = z0 + uz * s + nz * zig;
      const pYaw = yaw + (p % 2 === 0 ? 0.10 : -0.10);
      r.box(px, yBase + height * 0.5, pz, 0.10, height, pw - 0.02, '#1e1612', { yaw: pYaw });
      r.box(px + nx * 0.03, yBase + height * 0.5, pz + nz * 0.03, 0.08, height - 0.16, pw - 0.14, pick(GOLD_24K, p), { yaw: pYaw, emit: 0.24 });
      // Painted Kyoto Folding Fan (扇面) & Sakura Cluster in 3D Relief!
      if (p % 2 === 0) {
        r.box(px + nx * 0.07, yBase + height * 0.52, pz + nz * 0.07, 0.05, 0.56, pw * 0.68, '#fef8ea', { yaw: pYaw, emit: 0.22 });
        r.box(px + nx * 0.09, yBase + height * 0.54, pz + nz * 0.09, 0.04, 0.34, pw * 0.42, CRIMSON, { yaw: pYaw, emit: 0.22 });
      } else {
        r.box(px + nx * 0.08, yBase + height * 0.66, pz + nz * 0.08, 0.06, 0.44, pw * 0.56, SAKURA_COLS[0], { yaw: pYaw, emit: 0.22 });
        r.box(px + nx * 0.09, yBase + height * 0.36, pz + nz * 0.09, 0.05, 0.34, pw * 0.48, SAKURA_COLS[1], { yaw: pYaw, emit: 0.22 });
      }
    }
  }

  // Glowing Vermilion Bonbori Standing Lamp (ぼんぼり)
  function buildBonbori(r, x, y, z) {
    r.box(x, y + 0.08, z, 0.44, 0.14, 0.44, BENGARA_DK);
    r.box(x, y + 0.78, z, 0.10, 1.32, 0.10, BENGARA);
    r.box(x, y + 1.56, z, 0.48, 0.52, 0.48, '#fff2cc', { emit: 0.90 });
    r.box(x, y + 1.56, z, 0.52, 0.10, 0.52, CRIMSON, { emit: 0.40 });
    addLamp(r, x, y + 1.6, z, 11.0, 0.72, [1.0, 0.82, 0.48]);
  }

  // Kyoto Kaiseki Ozashiki Feast Table (京懐石御膳) with Multi-Tiered Lacquer Bento & Sake!
  function buildKyotoFeastTable(r, x, y, z) {
    r.box(x, y + 0.42, z, 2.35, 0.10, 1.24, '#241410');
    r.box(x, y + 0.36, z, 2.25, 0.06, 1.14, GOLD_DEEP);
    for (const dx of [-1.02, 1.02]) for (const dz of [-0.46, 0.46]) {
      r.box(x + dx, y + 0.20, z + dz, 0.10, 0.38, 0.10, '#241410');
    }
    for (const dx of [-0.74, 0, 0.74]) {
      r.box(x + dx, y + 0.52, z - 0.24, 0.42, 0.12, 0.36, CRIMSON);
      r.box(x + dx, y + 0.62, z - 0.24, 0.28, 0.08, 0.24, '#f8f0dc');
      r.box(x + dx, y + 0.52, z + 0.24, 0.38, 0.10, 0.34, '#241410');
      r.box(x + dx, y + 0.60, z + 0.24, 0.22, 0.08, 0.22, '#ee6850');
    }
    r.box(x - 0.36, y + 0.62, z, 0.14, 0.26, 0.14, GOLD_BRIGHT, { emit: 0.22 });
    r.box(x + 0.36, y + 0.62, z, 0.14, 0.26, 0.14, GOLD_BRIGHT, { emit: 0.22 });
    for (const [cx, cz] of [[x - 0.68, z - 0.96], [x + 0.68, z - 0.96], [x - 0.68, z + 0.96], [x + 0.68, z + 0.96]]) {
      r.box(cx, y + 0.09, cz, 0.82, 0.12, 0.82, CRIMSON);
      r.box(cx, y + 0.16, cz, 0.62, 0.04, 0.62, GOLD_DEEP);
    }
  }

  // Ornate Nishijin-ori Furisode Kimono Display Rack (振袖衣桁)
  function buildFurisodeRack(r, x, y, z, yaw = 0) {
    const c = Math.cos(yaw), s = Math.sin(yaw);
    const put = (u, v, n, sx, sy, sz, hex, emit = 0) =>
      r.box(x + u * c + n * s, y + v, z - u * s + n * c, sx, sy, sz, hex, { yaw, emit });
    put(-0.92, 0.08, 0, 0.18, 0.14, 0.54, '#241410');
    put( 0.92, 0.08, 0, 0.18, 0.14, 0.54, '#241410');
    put(-0.92, 1.15, 0, 0.10, 2.10, 0.10, '#241410');
    put( 0.92, 1.15, 0, 0.10, 2.10, 0.10, '#241410');
    put(0, 2.18, 0, 2.28, 0.10, 0.10, '#241410');
    put(-1.14, 2.18, 0, 0.14, 0.14, 0.14, GOLD_BRIGHT, 0.24);
    put( 1.14, 2.18, 0, 0.14, 0.14, 0.14, GOLD_BRIGHT, 0.24);
    // Shimmering Gold & Crimson Nishijin-ori Furisode Body + Long Hanging Sleeves!
    put(0, 1.16, 0.02, 0.92, 1.82, 0.14, CRIMSON);
    put(-0.68, 1.38, 0.02, 0.52, 1.32, 0.14, CRIMSON);
    put( 0.68, 1.38, 0.02, 0.52, 1.32, 0.14, CRIMSON);
    put(0, 0.56, 0.06, 0.88, 0.42, 0.12, GOLD_BRIGHT, 0.28);
    put(0, 1.32, 0.06, 0.92, 0.34, 0.13, GOLD_24K[1], 0.24);
    put(-0.68, 0.96, 0.06, 0.48, 0.34, 0.12, GOLD_BRIGHT, 0.24);
    put( 0.68, 0.96, 0.06, 0.48, 0.34, 0.12, GOLD_BRIGHT, 0.24);
  }

  // High-Craft Curved Kyoto Ibushi-Gin Tiled Wing Eave with Individual Ribs & White Eave Caps!
  function buildKyotoWingEave(r, cx, cz, w, d, yBase, slopeDir = 'south') {
    const steps = 8;
    for (let k = 0; k < steps; k++) {
      const t = k / (steps - 1);
      const ry = yBase + t * t * 1.12 + t * 0.34;
      if (slopeDir === 'south') {
        const pz = cz + d * 0.5 - t * d;
        const sd = (d / steps) * 1.28;
        r.box(cx, ry, pz, w + (1 - t) * 0.42, 0.14, sd, pick(TILE_DARK, k));
        const ribs = Math.max(8, Math.round(w / 0.42));
        for (let i = 0; i < ribs; i++) {
          const rx = cx - w * 0.5 + (i + 0.5) * (w / ribs);
          r.box(rx, ry + 0.08, pz, 0.11, 0.07, sd * 0.96, '#20252e');
          if (k === 0) r.box(rx, ry + 0.04, pz + sd * 0.52, 0.11, 0.11, 0.07, '#ece6d6');
        }
      } else {
        const px = cx - w * 0.5 + t * w;
        const sw = (w / steps) * 1.28;
        r.box(px, ry, cz, sw, 0.14, d + (1 - t) * 0.42, pick(TILE_DARK, k));
        const ribs = Math.max(8, Math.round(d / 0.42));
        for (let i = 0; i < ribs; i++) {
          const rz = cz - d * 0.5 + (i + 0.5) * (d / ribs);
          r.box(px, ry + 0.08, rz, sw * 0.96, 0.07, 0.11, '#20252e');
          if (k === 0) r.box(px - sw * 0.52, ry + 0.04, rz, 0.07, 0.11, 0.11, '#ece6d6');
        }
      }
    }
  }

  // =========================================================================
  // MAIN 3-STORY KYOTO GION GRAND GEISHA OCHAYA BUILDER
  // =========================================================================
  function build(building) {
    const W = 13.0, D = 13.0, H_TOTAL = 23.6;
    const title = '祇園・三階建て大お茶屋';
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

    const Y0 = 0.0, Y1 = 0.36, Y2 = 4.8, Y3 = 9.6, Y_ROOF = 14.0;

    // -----------------------------------------------------------------------
    // 1F: HANAMIKOJI COBBLESTONE STREET, BENGARA LATTICE, ENTRY & TSUBONIWA GARDEN!
    // -----------------------------------------------------------------------
    buildCobblestones(room, -12.0, 5.2, -12.0, 12.0, Y0);
    // Solid base core under rear rooms
    room.box(-4.6, Y1 + 2.2, -4.6, 13.8, 4.4, 13.8, '#583420');

    // Iconic Bengara-Red Wooden Lattice Street Facade (紅殻格子 — 48 fine slats!) along z = +8.6!
    room.box(-5.6, Y1 + 2.2, 8.6, 11.4, 4.4, 0.24, BENGARA_DK);
    for (let i = 0; i < 48; i++) {
      const lx = -11.1 + i * 0.235;
      room.box(lx, Y1 + 1.85, 8.76, 0.09, 3.15, 0.14, BENGARA);
    }
    // Warm sunlit glow peeking behind Bengara lattice
    room.box(-5.6, Y1 + 2.0, 8.46, 10.6, 2.8, 0.08, '#ffe09c', { emit: 0.42 });
    // 2 Curved Bamboo Inuyarai Rain Deflectors (犬矢来) flanking the front door!
    buildInuyarai(room, -9.2, Y0 + 0.08, 8.9, 3.4);
    buildInuyarai(room, -2.4, Y0 + 0.08, 8.9, 3.4);
    // 4 Glowing Crimson-and-White Gion Chidori Lanterns (千鳥提灯) along Street Eave!
    for (const lx of [-10.8, -7.4, -4.2, -0.8]) {
      buildGionLantern(room, lx, Y1 + 3.45, 9.25, 1.05, true);
    }
    buildKyotoWingEave(room, -5.6, 9.4, 11.8, 1.8, Y2 - 0.12, 'south');

    // Stone Tori-Doma Entry Corridor (通り土間) + White Split Noren Curtains + Reception Counter!
    room.box(1.4, Y1 + 0.56, 7.2, 2.6, 1.08, 0.92, WOOD_WARM[0]); // reception counter
    room.box(1.4, Y1 + 1.14, 7.2, 2.8, 0.10, 1.08, HINOKI[0]);
    for (let i = 0; i < 4; i++) {
      room.box(0.6 + i * 0.62, Y1 + 3.35, 8.5, 0.54, 1.12, 0.06, '#faf6ee', { emit: 0.16 }); // crisp white noren!
    }
    // Standing wooden Kyoto street lamp (置き行灯)
    room.box(2.4, Y0 + 0.52, 10.6, 0.52, 0.96, 0.52, CEDAR_DARK);
    room.box(2.4, Y0 + 0.64, 10.6, 0.36, 0.52, 0.36, '#ffe49c', { emit: 0.86 });

    // Cozy 1F Matcha Tea Parlor (茶寮) with Sunken Tea Hearth & Rising Steam!
    buildTatamiZone(room, 0.4, 5.2, 1.6, 6.2, Y1 + 0.16, 2, 2);
    room.box(2.8, Y1 + 0.24, 3.8, 1.32, 0.18, 1.32, CEDAR_DARK);
    room.box(2.8, Y1 + 0.34, 3.8, 0.64, 0.12, 0.64, '#ff6a18', { emit: 0.74 });
    room.box(2.8, Y1 + 0.58, 3.8, 0.42, 0.32, 0.42, '#282c34');
    room.steam.push({ x: 2.8, y: Y1 + 0.88, z: 3.8, spread: 0.24, count: 7 });

    // === 1F RIGHT: LUSH INNER TSUBONIWA MOSS GARDEN (坪庭・枝垂れ桜・蹲踞・鹿威し)! ===
    const gCols = 10, gRows = 14;
    const gdx = 6.6 / gCols, gdz = 13.8 / gRows;
    for (let j = 0; j < gRows; j++) for (let i = 0; i < gCols; i++) {
      room.box(5.4 + (i + 0.5) * gdx, Y0 + 0.08, -7.2 + (j + 0.5) * gdz, gdx + 0.02, 0.32, gdz + 0.02, pick(MOSS_COLS, i * 3 + j));
    }
    // Bamboo Kenninji-gaki Garden Fence along back-right edge (x = +11.8)
    for (let z = -7.0; z <= 6.2; z += 0.26) {
      room.box(11.75, Y0 + 1.45, z, 0.14, 2.65, 0.22, pick(BAMBOO_COLS, Math.round(z * 4)));
    }
    // Stone Tsukubai Water Basin (蹲踞) + Bamboo Shishi-Odoshi (鹿威し) + Stone Lantern!
    room.box(8.4, Y0 + 0.56, 2.2, 1.35, 0.78, 1.35, COBBLE_COLS[0]);
    room.box(8.4, Y0 + 0.92, 2.2, 0.96, 0.12, 0.96, '#54c4cc', { emit: 0.38 });
    room.box(9.4, Y0 + 1.35, 2.2, 1.65, 0.14, 0.14, BAMBOO_COLS[0], { roll: 0.22 }); // shishi-odoshi bamboo tube!
    room.box(10.0, Y0 + 0.85, 2.2, 0.16, 1.35, 0.16, BAMBOO_COLS[1]);
    // Carved Stone Garden Lantern (石灯籠) in Tsuboniwa
    room.box(7.8, Y0 + 1.25, -1.2, 0.34, 1.45, 0.34, COBBLE_COLS[1]);
    room.box(7.8, Y0 + 2.15, -1.2, 0.52, 0.44, 0.52, '#ffe49c', { emit: 0.76 });
    room.box(7.8, Y0 + 2.48, -1.2, 0.86, 0.20, 0.86, COBBLE_COLS[2]);
    // 160-Voxel Cascading Weeping Pink Sakura Tree (枝垂れ桜) overhanging the Tsuboniwa Garden!
    buildWeepingSakura(room, 9.8, Y0 + 0.24, 0.4);
    addLamp(room, 8.6, Y0 + 2.8, 1.2, 12.0, 0.78, [1.0, 0.86, 0.76]);

    // -----------------------------------------------------------------------
    // 2F: OPULENT KYOTO OZASHIKI BANQUET HALL & MAIKO DANCE STAGE (舞舞台)!
    // Stepped back to x ∈ [-10.8, +8.4], z ∈ [-9.6, +6.4] — 100% SUNLIT!
    // -----------------------------------------------------------------------
    buildTatamiZone(room, -6.2, 8.2, -9.4, 5.8, Y2, 7, 7);
    // Back plaster & dark-cedar walls
    room.box(-6.1, Y2 + 2.4, -1.8, 0.24, 4.8, 15.2, PLASTER, { layer: 'west' });
    room.box( 1.0, Y2 + 2.4, -9.3, 14.4, 4.8, 0.24, PLASTER, { layer: 'north' });

    // Left 2F Bengara Lattice Wing (x ∈ [-10.8, -6.2]) crowned by Kyoto Tiled Wing Roof!
    room.box(-8.5, Y2 + 2.2, 2.2, 4.6, 4.4, 7.6, PLASTER);
    for (let i = 0; i < 16; i++) {
      room.box(-10.4 + i * 0.24, Y2 + 2.2, 6.04, 0.09, 2.25, 0.14, BENGARA);
    }
    buildKyotoWingEave(room, -8.6, 2.2, 5.8, 8.8, Y3 - 0.10, 'west');

    // Elevated Maiko Dance Stage (舞舞台) backed by 6-Panel Golden Fan & Sakura Folding Screens!
    room.box(-2.4, Y2 + 0.18, -3.6, 6.8, 0.30, 5.8, HINOKI[0]);
    buildFanSakuraScreen(room, -5.6, -6.2, -5.6, -0.8, Y2 + 0.34, 2.85, 4);
    buildFanSakuraScreen(room, -5.2, -6.4,  0.8, -6.4, Y2 + 0.34, 2.85, 4);
    // Glowing Vermilion Bonbori Standing Lamps flanking the Dance Stage!
    buildBonbori(room, -4.8, Y2 + 0.34, -0.6);
    buildBonbori(room,  0.6, Y2 + 0.34, -5.6);

    // Performing Maiko (舞妓) in dazzling Crimson-Gold Kimono holding a Golden Fan + Geiko playing Shamisen!
    addPerson(room, -2.4, Y2 + 0.38, -3.4, 0.55, 'maiko', '#d82238', GOLD_BRIGHT, 'idle', 5);
    room.box(-1.85, Y2 + 1.48, -2.95, 0.42, 0.32, 0.05, GOLD_BRIGHT, { emit: 0.34, yaw: 0.55 }); // golden dance fan!
    addPerson(room,  1.8, Y2 + 0.12, -5.4, 0.40, 'geiko', '#f082a4', GOLD_BRIGHT, 'idle', 11);
    room.box(2.1, Y2 + 0.92, -5.0, 1.05, 0.10, 0.14, '#f8f2e4', { yaw: 0.6, roll: 0.25 }); // sculpted Shamisen!

    // 3 Lavish Kyoto Kaiseki Ozashiki Feast Tables loaded with Lacquer Bento Boxes!
    buildKyotoFeastTable(room, -0.6, Y2 + 0.06,  2.6);
    buildKyotoFeastTable(room,  3.2, Y2 + 0.06,  0.8);
    buildKyotoFeastTable(room,  5.8, Y2 + 0.06, -3.2);

    // Bengara Balcony Railing along 2F front-left overlooking Hanamikoji Street!
    buildBengaraRailing(room, -6.2, 5.8, -0.6, 5.8, Y2);
    buildKyotoWingEave(room, 1.0, -10.2, 16.2, 2.2, Y3 - 0.10, 'south');
    addLamp(room, 0.0, Y2 + 3.6, -1.8, 18.0, 0.96, [1.0, 0.84, 0.52]);

    // -----------------------------------------------------------------------
    // 3F: APEX MOON-VIEWING VIP TEA SANCTUARY & 20-STEP KYOTO TILED ROOF!
    // Stepped back to x ∈ [-6.2, +2.6], z ∈ [-9.4, -1.6]
    // -----------------------------------------------------------------------
    const c3X = -1.8, c3Z = -5.5, c3W = 8.8, c3D = 7.8;
    buildTatamiZone(room, c3X - c3W * 0.46, c3X + c3W * 0.46, c3Z - c3D * 0.46, c3Z + c3D * 0.46, Y3, 4, 4);
    room.box(c3X - c3W * 0.5, Y3 + 2.2, c3Z, 0.24, 4.4, c3D, PLASTER, { layer: 'west' });
    room.box(c3X, Y3 + 2.2, c3Z - c3D * 0.5, c3W, 4.4, 0.24, PLASTER, { layer: 'north' });
    for (const [px, pz] of [[c3X + c3W * 0.48, c3Z + c3D * 0.48], [c3X - c3W * 0.48, c3Z + c3D * 0.48], [c3X + c3W * 0.48, c3Z - c3D * 0.48]]) {
      room.box(px, Y3 + 2.2, pz, 0.34, 4.4, 0.34, BENGARA);
    }

    // 32-Segment Ultra-Smooth Circular Marumado Moon Window (丸窓) on West Wall!
    const mwZ = c3Z + 0.8, mwY = Y3 + 2.25;
    for (let k = 0; k < 32; k++) {
      const a = (k / 32) * PI * 2;
      room.box(c3X - c3W * 0.5 + 0.14, mwY + Math.sin(a) * 1.05, mwZ + Math.cos(a) * 1.05, 0.20, 0.18, 0.18, CEDAR_DARK, { layer: 'west' });
    }
    room.box(c3X - c3W * 0.5 + 0.10, mwY, mwZ, 0.10, 1.90, 1.90, '#fff4d4', { layer: 'west', emit: 0.68 });

    // Shimmering Nishijin-ori Gold & Crimson Furisode Kimono Display Rack (振袖衣桁)!
    buildFurisodeRack(room, c3X + 2.0, Y3 + 0.08, c3Z - 2.4, -0.35);

    // Low Lacquer Tea Table + Matcha Bowls
    room.box(c3X - 0.6, Y3 + 0.34, c3Z + 0.4, 1.65, 0.10, 1.15, '#241410');
    room.box(c3X - 0.6, Y3 + 0.46, c3Z + 0.4, 0.28, 0.18, 0.28, '#285846');
    room.box(c3X - 1.1, Y3 + 0.44, c3Z + 0.4, 0.22, 0.12, 0.22, '#f8f0dc');

    // Continuous Carved Bengara-Red Lattice Balcony Balustrade + 6 Glowing Gion Lanterns!
    buildBengaraRailing(room, c3X - c3W * 0.48, c3Z + c3D * 0.48, c3X + c3W * 0.48, c3Z + c3D * 0.48, Y3);
    buildBengaraRailing(room, c3X + c3W * 0.48, c3Z - c3D * 0.48, c3X + c3W * 0.48, c3Z + c3D * 0.48, Y3);
    for (let i = 0; i < 4; i++) {
      buildGionLantern(room, c3X - 3.6 + i * 2.4, Y_ROOF - 0.55, c3Z + c3D * 0.5 + 0.35, 0.92, false);
    }
    for (let i = 0; i < 2; i++) {
      buildGionLantern(room, c3X + c3W * 0.5 + 0.35, Y_ROOF - 0.55, c3Z - 2.2 + i * 3.4, 0.92, false);
    }
    addLamp(room, c3X, Y3 + 3.0, c3Z, 16.0, 1.02, [1.0, 0.84, 0.48]);

    // -----------------------------------------------------------------------
    // 20-STEP SWEEPING CURVED KYOTO IBUSHI-GIN TILED GRAND ROOF (京瓦大屋根)!
    // -----------------------------------------------------------------------
    const rBaseW = c3W + 4.4, rBaseD = c3D + 4.2;
    const roofSteps = 20;
    for (let k = 0; k < roofSteps; k++) {
      const t = k / (roofSteps - 1);
      const ry = Y_ROOF + 0.16 + Math.pow(t, 1.38) * 4.45;
      const lw = rBaseW * (1 - t * 0.44);
      const ld = rBaseD * (1 - t * 0.86);
      room.box(c3X, ry, c3Z, lw, 0.18, ld, pick(TILE_DARK, k));
      // Dense individual cylindrical kawara tile ribs (丸瓦) & white Nokimarugawara eave caps!
      const ribs = Math.max(10, Math.round(lw / 0.44));
      for (let i = 0; i < ribs; i++) {
        const rx = c3X - lw * 0.48 + (i / (ribs - 1)) * (lw * 0.96);
        room.box(rx, ry + 0.08, c3Z + ld * 0.5 - 0.10, 0.11, 0.08, 0.28, '#20252e');
        room.box(rx, ry + 0.08, c3Z - ld * 0.5 + 0.10, 0.11, 0.08, 0.28, '#20252e');
        if (k === 0) {
          room.box(rx, ry + 0.04, c3Z + ld * 0.5 + 0.05, 0.11, 0.11, 0.07, '#ece6d6');
        }
      }
      // Graceful upturned corner eaves with white plaster trim
      if (k === 0) {
        for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
          room.box(c3X + sx * (lw * 0.52), ry + 0.24, c3Z + sz * (ld * 0.52), 0.78, 0.18, 0.78, TILE_DARK[0], {
            pitch: -sz * 0.30, roll: sx * 0.30
          });
        }
      }
    }
    // Bengara-Red Lattice Irimoya Gables + Heavy Ridge Beam & Ornate Onigawara Finials!
    for (const sx of [-1, 1]) {
      room.box(c3X + sx * (rBaseW * 0.31), Y_ROOF + 2.55, c3Z, 0.30, 1.75, 3.1, BENGARA_DK);
      room.box(c3X + sx * (rBaseW * 0.33), Y_ROOF + 2.65, c3Z, 0.16, 0.62, 0.48, GOLD_DEEP);
    }
    const ridgeY = Y_ROOF + 4.78;
    const ridgeLen = rBaseW * 0.58;
    room.box(c3X, ridgeY, c3Z, ridgeLen, 0.44, 0.84, '#222730');
    room.box(c3X, ridgeY + 0.04, c3Z, ridgeLen - 0.3, 0.16, 0.90, PLASTER);
    room.box(c3X - ridgeLen * 0.5, ridgeY + 0.34, c3Z, 0.38, 0.88, 0.92, '#1f242c');
    room.box(c3X + ridgeLen * 0.5, ridgeY + 0.34, c3Z, 0.38, 0.88, 0.92, '#1f242c');

    // Warm sunlit daylight bounce lights
    addLamp(room,  7.0, 14.0,  9.5, 28.0, 0.72, [1.0, 0.94, 0.84]);
    addLamp(room, -6.5, 11.0, 10.5, 24.0, 0.60, [1.0, 0.92, 0.80]);

    const exitDoorBox = { min: [-1.0, 0, 8.5], max: [4.0, 3.6, 12.6] };
    const spec = { title, w: W, d: D, floors: 3, fh: 4.5, theme: 'ryokan' };
    return { room, bounds: { w: W, h: H_TOTAL, d: D }, exitDoorBox, spec };
  }

  H.InteriorGion = { build };
})();
