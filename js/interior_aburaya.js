// Dedicated Museum-Grade Interior Module v147: Aburaya Grand Bathhouse Palace (巨大湯屋・油屋本館)
// Ultra-Dense 4-Story Stepped-Back Pyramidal Terraced Cutaway Architecture (~9,500+ microBoxes!)
// Modeled faithfully after the 4-story Aburaya dollhouse blueprint:
//   1F: Left Recessed Brick Boiler & Herbal Pharmacy Room (roaring brick furnace, copper steam pipes, firewood,
//       48-drawer wooden herbal medicine cabinet 薬箪笥) + Center-Front Grand Steaming Onsen Bath Hall
//       (glowing turquoise hot spring pool, 3 pouring water spouts, hinoki bath buckets & stools, crimson-carpeted
//       vermilion grand staircase, glowing palace side entry)
//   2F: Left Wing (Vermilion Bandai Reception Counter, Bath-Token Rack, 10 Glowing Red Lanterns, Meiji Tea Lounge) +
//       Right Wing (Opulent Vermilion Grand Banquet Hall with Crimson Carpets, Golden Folding Screens, 3 Lavish Feast Tables)
//   3F: Luxury VIP Tatami Suite (Silk Futons, Carved Golden Ranma Transoms, Blooming Sakura & Pine Bonsai,
//       Private Steaming Cypress Soaking Tub 個室檜風呂, Vermilion Veranda Balustrade)
//   4F: Apex Victorian-Meiji Executive Study (Crimson Velvet Carpet, Carved Mahogany Desk with Green Banker's Lamp,
//       Golden Chandelier, Twin Jewel-Tone Stained-Glass Windows, Floor-to-Ceiling Antique Bookshelves)
//       crowned by 22-Step Snow-Dusted Curved Palace Roof, Vermilion-Gold Chidori-Hafu Gables & Glowing Golden Spire (宝珠)!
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

  // Rich Aburaya warm vermilion, cypress, turquoise onsen, copper & winter snow palette
  const STONE_BASE   = ['#8f8a80', '#9e998e', '#7e7970', '#a8a397', '#868178'];
  const BRICK_COLS   = ['#9a4834', '#8b3e2c', '#a8523c', '#7c3626', '#924330'];
  const HINOKI       = ['#d4a66c', '#deae74', '#ca9b60', '#e2b67c', '#d0a066'];
  const WOOD_WARM    = ['#8e5832', '#9c623a', '#7e4d2a', '#a66b42'];
  const MAHOGANY     = ['#5a2a1c', '#683222', '#4c2216'];
  const TATAMI       = ['#cbc180', '#d4ca88', '#c2b878', '#d8ce8c'];
  const TILE_DARK    = ['#2d323c', '#353b46', '#262b34', '#3a404c'];
  const SNOW_COLS    = ['#f3f7fd', '#eaf1fa', '#ffffff', '#e4edf8'];
  const GOLD_LEAF    = ['#ecc24e', '#f5cd5a', '#e0b440', '#fae072'];
  const GOLD_BRIGHT  = '#f8d256';
  const GOLD_DEEP    = '#c89426';
  const COPPER       = ['#c87444', '#d88250', '#b46438'];
  const DARK_TIMBER  = '#3b2316';
  const BEAM_WOOD    = '#5e3822';
  const PLASTER      = '#f6f0e2';
  const VERMILION    = '#cc3626';
  const VERMILION_DK = '#9e241c';
  const CRIMSON      = '#a62022';
  const CRIMSON_DEEP = '#78161a';
  const ONSEN_WATER  = ['#48c6cc', '#5cd4da', '#3eb8be', '#74e0e4'];
  const INDIGO       = '#243c66';
  const IRON         = '#2a2e36';
  const SAKURA_COLS  = ['#f69cb6', '#fab9cc', '#ea7fa0', '#fdd2de'];
  const BOOK_COLS    = ['#962a26', '#284e76', '#346646', '#d4a038', '#6e3b5c', '#b45e2e', '#36606a'];
  const STAINED_COLS = ['#e04248', '#3878c8', '#44a862', '#f0b838', '#9848b0', '#48b8c8'];

  const pick = (arr, i) => arr[((i % arr.length) + arr.length) % arr.length];

  function hash(a, b, c = 0) {
    let n = Math.sin(a * 127.1 + b * 311.7 + c * 74.7) * 43758.5453;
    return n - Math.floor(n);
  }

  function addLamp(r, x, y, z, rad = 14.0, power = 0.72, col = [1.0, 0.78, 0.46]) {
    const item = { x, y, z, rad, int: power, base: power, r: col[0], g: col[1], b: col[2] };
    r.lights.push(item);
    return item;
  }

  function addPerson(r, x, y, z, yaw, role, shirtHex, obiHex = '#e6c278', state = 'idle', style = 3) {
    r.people.push({
      x, y, z, yaw, scale: 1.04,
      a: {
        id: 951 + r.people.length, role,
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
  // BESPOKE ABURAYA MICRO-VOXEL ARCHITECTURAL COMPONENTS
  // =========================================================================

  // Stone Base Foundation Apron (石敷き床)
  function buildStoneFloor(r, x0, x1, z0, z1, y) {
    const dx = 0.68, dz = 0.68;
    const cols = Math.max(1, Math.round((x1 - x0) / dx));
    const rows = Math.max(1, Math.round((z1 - z0) / dz));
    const sx = (x1 - x0) / cols, sz = (z1 - z0) / rows;
    r.box((x0 + x1) * 0.5, y - 0.28, (z0 + z1) * 0.5, (x1 - x0) + 0.14, 0.36, (z1 - z0) + 0.14, '#5e5a52');
    for (let j = 0; j < rows; j++) {
      for (let i = 0; i < cols; i++) {
        const px = x0 + (i + 0.5) * sx;
        const pz = z0 + (j + 0.5) * sz;
        const hVar = (hash(i, j, 2) - 0.5) * 0.025;
        r.box(px, y - 0.05 + hVar, pz, sx - 0.035, 0.16, sz - 0.035, pick(STONE_BASE, i * 3 + j * 5));
      }
    }
  }

  // Individual Staggered Brick Wall for 1F Boiler Room (レンガ積壁)
  function buildBrickWall(r, x0, z0, x1, z1, y0, y1, thickness = 0.44) {
    const len = Math.hypot(x1 - x0, z1 - z0);
    if (len < 0.2) return;
    const ux = (x1 - x0) / len, uz = (z1 - z0) / len;
    const yaw = Math.atan2(ux, uz);
    const courses = Math.max(8, Math.round((y1 - y0) / 0.28));
    const ch = (y1 - y0) / courses;
    r.box((x0 + x1) * 0.5, (y0 + y1) * 0.5, (z0 + z1) * 0.5, thickness * 0.72, y1 - y0, len, '#6a3c2e', { yaw });
    for (let c = 0; c < courses; c++) {
      const cy = y0 + (c + 0.5) * ch;
      const blocks = Math.max(4, Math.round(len / 0.56));
      const bw = len / blocks;
      const stag = (c % 2) * 0.4;
      for (let b = 0; b < blocks; b++) {
        const s0 = Math.max(0, (b + (b === 0 ? 0 : stag)) * bw);
        const s1 = Math.min(len, (b + 1 + (b === blocks - 1 ? 0 : stag)) * bw);
        const bl = s1 - s0;
        if (bl < 0.14) continue;
        const sm = (s0 + s1) * 0.5;
        r.box(x0 + ux * sm, cy, z0 + uz * sm, thickness, ch - 0.025, bl - 0.025, pick(BRICK_COLS, c * 5 + b * 3), { yaw });
      }
    }
  }

  // Warm Cypress Plank Floor (檜板張り床)
  function buildCypressFloor(r, x0, x1, z0, z1, y, pal = HINOKI) {
    const w = x1 - x0, d = z1 - z0;
    r.box((x0 + x1) * 0.5, y - 0.14, (z0 + z1) * 0.5, w + 0.12, 0.22, d + 0.12, BEAM_WOOD);
    const rows = Math.max(6, Math.round(d / 0.48));
    const dz = d / rows;
    for (let j = 0; j < rows; j++) {
      const pz = z0 + (j + 0.5) * dz;
      r.box((x0 + x1) * 0.5, y - 0.01, pz, w - 0.04, 0.08, dz - 0.025, pick(pal, j * 3));
    }
  }

  // Formal Tatami Floor with woven strips & crimson-gold brocade edges
  function buildTatamiZone(r, x0, x1, z0, z1, y, cols, rows) {
    const w = x1 - x0, d = z1 - z0;
    r.box((x0 + x1) * 0.5, y - 0.14, (z0 + z1) * 0.5, w + 0.14, 0.24, d + 0.14, BEAM_WOOD);
    const dx = w / cols, dz = d / rows;
    for (let j = 0; j < rows; j++) {
      for (let i = 0; i < cols; i++) {
        const px = x0 + (i + 0.5) * dx, pz = z0 + (j + 0.5) * dz;
        r.box(px, y - 0.02, pz, dx - 0.025, 0.09, dz - 0.025, '#5a1e1c');
        const sw = (dx - 0.12) / 3;
        for (let s = 0; s < 3; s++) {
          r.box(px - (dx - 0.12) * 0.5 + (s + 0.5) * sw, y + 0.024, pz, sw - 0.01, 0.04, dz - 0.12, pick(TATAMI, i + j * 3 + s));
        }
      }
    }
  }

  // Vermilion-Pillared Aburaya Palace Wall with Gold Nail-Covers & Wainscot
  function buildAburayaWall(r, x0, z0, x1, z1, y0, y1, opts = {}) {
    const { plaster = PLASTER, wood = VERMILION, bays = 4, layer = 'boxes', wainscot = true, goldTop = false } = opts;
    const len = Math.hypot(x1 - x0, z1 - z0);
    const ux = (x1 - x0) / len, uz = (z1 - z0) / len;
    const yaw = Math.atan2(ux, uz);
    const mx = (x0 + x1) * 0.5, mz = (z0 + z1) * 0.5;
    const h = y1 - y0;
    r.box(mx, y0 + h * 0.5, mz, 0.18, h, len, plaster, { yaw, layer });
    if (wainscot) {
      r.box(mx, y0 + 0.44, mz, 0.24, 0.88, len, '#7a4426', { yaw, layer });
      r.box(mx, y0 + 0.90, mz, 0.28, 0.08, len + 0.06, wood, { yaw, layer });
    }
    r.box(mx, y0 + 0.08, mz, 0.28, 0.16, len + 0.12, wood, { yaw, layer });
    r.box(mx, y1 - 0.12, mz, 0.30, 0.24, len + 0.16, wood, { yaw, layer });
    r.box(mx, y0 + h * 0.74, mz, 0.26, 0.14, len + 0.08, wood, { yaw, layer });
    if (goldTop) {
      r.box(mx, y0 + h * 0.87, mz, 0.22, h * 0.22, len - 0.22, GOLD_BRIGHT, { yaw, layer, emit: 0.16 });
    }
    for (let i = 0; i <= bays; i++) {
      const t = i / bays;
      const px = x0 + (x1 - x0) * t, pz = z0 + (z1 - z0) * t;
      r.box(px, y0 + h * 0.5, pz, 0.30, h + 0.04, 0.30, wood, { yaw, layer });
      r.box(px, y0 + h * 0.74, pz, 0.34, 0.14, 0.18, GOLD_BRIGHT, { yaw, layer, emit: 0.18 });
    }
  }

  // Vermilion & Gold Palace Balcony Railing (朱塗り高欄)
  function buildVermilionRailing(r, x0, z0, x1, z1, yBase) {
    const len = Math.hypot(x1 - x0, z1 - z0);
    if (len < 0.2) return;
    const ux = (x1 - x0) / len, uz = (z1 - z0) / len;
    const yaw = Math.atan2(ux, uz);
    const mx = (x0 + x1) * 0.5, mz = (z0 + z1) * 0.5;
    r.box(mx, yBase + 0.92, mz, 0.16, 0.12, len + 0.16, VERMILION, { yaw });
    r.box(mx, yBase + 0.52, mz, 0.12, 0.09, len + 0.08, VERMILION_DK, { yaw });
    r.box(mx, yBase + 0.12, mz, 0.14, 0.10, len + 0.10, DARK_TIMBER, { yaw });
    const posts = Math.max(2, Math.round(len / 0.85));
    for (let i = 0; i <= posts; i++) {
      const t = i / posts;
      const px = x0 + (x1 - x0) * t, pz = z0 + (z1 - z0) * t;
      r.box(px, yBase + 0.50, pz, 0.11, 0.88, 0.11, VERMILION);
      if (i === 0 || i === posts || i % 4 === 0) {
        r.box(px, yBase + 1.04, pz, 0.18, 0.16, 0.18, GOLD_BRIGHT, { emit: 0.22 }); // golden giboshi!
      }
    }
  }

  // Glowing Red Aburaya Paper Lantern (赤提灯)
  function buildRedLantern(r, x, y, z, scale = 1.0) {
    r.box(x, y + 0.36 * scale, z, 0.04, 0.26 * scale, 0.04, DARK_TIMBER);
    r.box(x, y + 0.22 * scale, z, 0.26 * scale, 0.07 * scale, 0.26 * scale, '#241a16');
    r.box(x, y, z, 0.38 * scale, 0.42 * scale, 0.38 * scale, '#e63a28', { emit: 0.86 });
    r.box(x, y, z, 0.40 * scale, 0.16 * scale, 0.40 * scale, '#ffae48', { emit: 0.92 });
    r.box(x, y - 0.22 * scale, z, 0.26 * scale, 0.07 * scale, 0.26 * scale, '#241a16');
  }

  // Standing Paper Andon Lantern (行灯)
  function buildAndonLamp(r, x, y, z, scale = 1.0) {
    r.box(x, y + 0.05, z, 0.44 * scale, 0.10, 0.44 * scale, DARK_TIMBER);
    for (const dx of [-0.16, 0.16]) for (const dz of [-0.16, 0.16]) {
      r.box(x + dx * scale, y + 0.56 * scale, z + dz * scale, 0.05, 1.04 * scale, 0.05, DARK_TIMBER);
    }
    r.box(x, y + 0.66 * scale, z, 0.34 * scale, 0.64 * scale, 0.34 * scale, '#ffe59c', { emit: 0.84 });
    r.box(x, y + 1.08 * scale, z, 0.44 * scale, 0.08, 0.44 * scale, DARK_TIMBER);
    addLamp(r, x, y + 0.85 * scale, z, 11.0, 0.65, [1.0, 0.78, 0.42]);
  }

  // Ornate Carved Golden Ranma Transom (黄金欄間)
  function buildGoldenRanma(r, x0, z0, x1, z1, yBase, height = 0.82) {
    const len = Math.hypot(x1 - x0, z1 - z0);
    const ux = (x1 - x0) / len, uz = (z1 - z0) / len;
    const yaw = Math.atan2(ux, uz);
    const mx = (x0 + x1) * 0.5, mz = (z0 + z1) * 0.5;
    const cy = yBase + height * 0.5;
    r.box(mx, yBase, mz, 0.28, 0.14, len + 0.1, VERMILION, { yaw });
    r.box(mx, yBase + height, mz, 0.30, 0.15, len + 0.1, VERMILION, { yaw });
    r.box(mx, cy, mz, 0.10, height - 0.14, len - 0.1, '#482214', { yaw });
    const motifs = Math.max(6, Math.round(len / 0.42));
    for (let i = 0; i < motifs; i++) {
      const s = ((i + 0.5) / motifs) * len;
      const px = x0 + ux * s, pz = z0 + uz * s;
      r.box(px, cy, pz, 0.20, height * 0.48, 0.28, GOLD_BRIGHT, { yaw, emit: 0.22 });
      r.box(px, cy + (i % 2 === 0 ? 0.16 : -0.16), pz, 0.22, 0.16, 0.20, GOLD_DEEP, { yaw, emit: 0.14 });
    }
  }

  // Lavish Aburaya Red-Lacquer Banquet Table with Steaming Hot-Pot, Sashimi Boat & Sake!
  function buildBanquetTable(r, x, y, z, w = 3.2, d = 1.38, yaw = 0) {
    const c = Math.cos(yaw), s = Math.sin(yaw);
    const put = (u, v, n, sx, sy, sz, hex, emit = 0) =>
      r.box(x + u * c + n * s, y + v, z - u * s + n * c, sx, sy, sz, hex, { yaw, emit });
    put(0, 0.68, 0, w, 0.10, d, CRIMSON);
    put(0, 0.60, 0, w - 0.12, 0.08, d - 0.12, GOLD_DEEP);
    for (const u of [-w * 0.43, w * 0.43]) for (const n of [-d * 0.38, d * 0.38]) {
      put(u, 0.32, n, 0.12, 0.64, 0.12, CRIMSON_DEEP);
    }
    // Center steaming bronze Nabe hot-pot + Sashimi platter!
    put(-0.42, 0.80, 0, 0.56, 0.22, 0.56, '#3c424a');
    put(-0.42, 0.92, 0, 0.44, 0.08, 0.44, '#e67838', 0.20);
    put( 0.46, 0.78, 0, 0.92, 0.12, 0.46, HINOKI[0]);
    put( 0.32, 0.87, 0, 0.28, 0.08, 0.24, '#ec6450');
    put( 0.64, 0.87, 0, 0.26, 0.08, 0.22, '#faf2e4');
    // Banquet bowls & golden sake flasks
    for (const u of [-1.18, -0.82, 0.98, 1.24]) for (const n of [-0.36, 0.36]) {
      put(u, 0.77, n, 0.28, 0.07, 0.28, '#261612');
      put(u, 0.84, n, 0.18, 0.07, 0.18, n > 0 ? CRIMSON : '#f8f0e0');
    }
    put(0, 0.90, -0.34, 0.15, 0.28, 0.15, GOLD_BRIGHT, 0.20);
    put(0, 0.90,  0.34, 0.15, 0.28, 0.15, GOLD_BRIGHT, 0.20);
    // 6 Carved Red-Lacquer Chairs around the banquet table
    for (const u of [-w * 0.32, 0, w * 0.32]) for (const n of [-d * 0.78, d * 0.78]) {
      put(u, 0.24, n, 0.44, 0.44, 0.44, CRIMSON_DEEP);
      put(u, 0.48, n, 0.40, 0.08, 0.40, GOLD_BRIGHT, 0.12);
      put(u, 0.66, n + (n > 0 ? 0.18 : -0.18), 0.44, 0.42, 0.08, CRIMSON);
    }
  }

  // Golden Folding Screen (金屏風)
  function buildGoldScreen(r, x0, z0, x1, z1, yBase, height = 2.65, panels = 6) {
    const len = Math.hypot(x1 - x0, z1 - z0);
    const ux = (x1 - x0) / len, uz = (z1 - z0) / len;
    const yaw = Math.atan2(ux, uz);
    const nx = uz, nz = -ux;
    const pw = len / panels;
    for (let p = 0; p < panels; p++) {
      const s = (p + 0.5) * pw;
      const zig = p % 2 === 0 ? 0.09 : -0.09;
      const px = x0 + ux * s + nx * zig, pz = z0 + uz * s + nz * zig;
      const pYaw = yaw + (p % 2 === 0 ? 0.11 : -0.11);
      r.box(px, yBase + height * 0.5, pz, 0.10, height, pw - 0.02, '#1f1612', { yaw: pYaw });
      r.box(px + nx * 0.03, yBase + height * 0.5, pz + nz * 0.03, 0.08, height - 0.16, pw - 0.14, pick(GOLD_LEAF, p), { yaw: pYaw, emit: 0.22 });
      r.box(px + nx * 0.06, yBase + height * 0.84, pz + nz * 0.06, 0.04, 0.22, pw * 0.70, '#fde68a', { yaw: pYaw, emit: 0.24 });
      if (p % 2 === 0) {
        r.box(px + nx * 0.07, yBase + height * 0.42, pz + nz * 0.07, 0.05, height * 0.46, 0.16, '#5a361a', { yaw: pYaw });
        r.box(px + nx * 0.08, yBase + height * 0.66, pz + nz * 0.08, 0.06, 0.36, pw * 0.74, '#2c6232', { yaw: pYaw });
      } else {
        r.box(px + nx * 0.08, yBase + height * 0.54, pz + nz * 0.08, 0.05, 0.26, 0.26, SAKURA_COLS[0], { yaw: pYaw, emit: 0.18 });
      }
    }
  }

  // Packed Antique Bookshelf for 4F Yubaba Executive Study
  function buildAntiqueBookshelf(r, x, y, z, w, h, yaw = 0) {
    const c = Math.cos(yaw), s = Math.sin(yaw);
    const put = (u, v, n, sx, sy, sz, hex, emit = 0) =>
      r.box(x + u * c + n * s, y + v, z - u * s + n * c, sx, sy, sz, hex, { yaw, emit });
    put(0, h * 0.5, -0.22, w, h, 0.12, MAHOGANY[2]);
    put(-w * 0.5 + 0.06, h * 0.5, 0, 0.12, h, 0.58, MAHOGANY[0]);
    put( w * 0.5 - 0.06, h * 0.5, 0, 0.12, h, 0.58, MAHOGANY[0]);
    const tiers = 5;
    for (let t = 0; t <= tiers; t++) {
      const sy = 0.10 + (t / tiers) * (h - 0.18);
      put(0, sy, 0, w, 0.09, 0.58, MAHOGANY[1]);
      if (t < tiers) {
        const books = Math.floor((w - 0.24) / 0.14);
        for (let b = 0; b < books; b++) {
          const u = -w * 0.5 + 0.18 + b * 0.14;
          const bh = 0.28 + hash(t, b, 17) * 0.18;
          put(u, sy + 0.04 + bh * 0.5, 0.06, 0.11, bh, 0.34, pick(BOOK_COLS, t * 3 + b * 5));
        }
      }
    }
  }

  // Snow-Dusted Curved Dark-Tiled Wing Eave (雪化粧翼屋根)
  function buildSnowWingEave(r, cx, cz, w, d, yBase, slopeDir = 'west') {
    const steps = 8;
    for (let k = 0; k < steps; k++) {
      const t = k / (steps - 1);
      const ry = yBase + t * t * 1.15 + t * 0.38;
      if (slopeDir === 'west') {
        const px = cx - w * 0.5 + t * w;
        const sw = (w / steps) * 1.28;
        r.box(px, ry, cz, sw, 0.16, d + (1 - t) * 0.46, pick(TILE_DARK, k));
        if (k <= 4) {
          r.box(px, ry + 0.10, cz, sw * 0.94, 0.10, d + (1 - t) * 0.32, pick(SNOW_COLS, k));
        }
      } else {
        const pz = cz - d * 0.5 + t * d;
        const sd = (d / steps) * 1.28;
        r.box(cx, ry, pz, w + (1 - t) * 0.46, 0.16, sd, pick(TILE_DARK, k));
        if (k <= 4) {
          r.box(cx, ry + 0.10, pz, w + (1 - t) * 0.32, 0.10, sd * 0.94, pick(SNOW_COLS, k));
        }
      }
    }
  }

  // =========================================================================
  // MAIN 4-STORY ABURAYA GRAND BATHHOUSE PALACE BUILDER
  // =========================================================================
  function build(building) {
    const W = 13.0, D = 13.0, H_TOTAL = 26.2;
    const title = '巨大湯屋・油屋本館';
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

    const Y1 = 0.0, Y2 = 4.6, Y3 = 9.2, Y4 = 13.6, Y_ROOF = 18.0;

    // -----------------------------------------------------------------------
    // 1F: BRICK BOILER & HERBAL PHARMACY (LEFT) + GRAND STEAMING ONSEN BATH (FRONT)
    // -----------------------------------------------------------------------
    buildStoneFloor(room, -12.0, 12.0, -12.0, 12.0, Y1);
    // Solid dressed base core under back-left upper floors
    room.box(-4.6, Y1 + 2.25, -4.6, 14.4, 4.5, 14.4, '#6e4028');
    // Rich vermilion outer palace wall on front-right supporting 2F Banquet Hall
    room.box(11.6, Y1 + 2.25, -4.4, 0.64, 4.5, 14.8, VERMILION_DK);
    room.box( 4.6, Y1 + 2.25, -11.6, 14.8, 4.5, 0.64, VERMILION_DK);

    // === 1F LEFT: KAMAJI'S BRICK BOILER ROOM & 48-DRAWER HERBAL PHARMACY ===
    // Individual brick walls enclosing x ∈ [-11.8, -3.2], z ∈ [+2.2, +11.6]
    buildBrickWall(room, -11.7, 2.2, -11.7, 11.6, Y1, Y2, 0.48);
    buildBrickWall(room, -11.7, 2.4,  -3.2,  2.4, Y1, Y2, 0.48);
    // Warm cypress partition dividing Boiler Room from Grand Bath Hall
    room.box(-3.2, Y1 + 2.25, 7.0, 0.46, 4.5, 9.2, HINOKI[2]);
    room.box(-3.2, Y1 + 4.42, 7.0, 0.56, 0.20, 9.4, DARK_TIMBER);

    // Arched Dark-Stone Furnace with Roaring Fire!
    const fx = -9.6, fz = 6.2;
    room.box(fx, Y1 + 1.15, fz, 2.35, 2.25, 2.15, '#464a52');
    room.box(fx, Y1 + 2.38, fz, 1.95, 0.42, 1.85, '#3b3f47');
    // Glowing furnace mouth + animated fire!
    room.box(fx + 0.45, Y1 + 0.72, fz + 0.85, 1.12, 1.05, 0.56, '#ff5c12', { emit: 0.86 });
    room.box(fx + 0.45, Y1 + 0.84, fz + 0.94, 0.68, 0.62, 0.36, '#ffc838', { emit: 0.96 });
    const boilerLamp = addLamp(room, fx + 0.9, Y1 + 1.4, fz + 1.6, 13.0, 1.05, [1.0, 0.54, 0.18]);
    room.fires.push({ x: fx + 0.45, y: Y1 + 0.68, z: fz + 1.05, s: 0.88, lamp: boilerLamp, phase: 0.5 });

    // Gleaming Copper Steam Pipe Network climbing up the brick walls with brass flanges!
    room.box(fx, Y1 + 3.45, fz - 0.1, 0.46, 1.85, 0.46, COPPER[0]); // main chimney stack
    room.box(fx + 1.15, Y1 + 3.82, fz - 0.1, 2.40, 0.38, 0.38, COPPER[1]);
    room.box(fx + 2.25, Y1 + 2.75, fz - 0.1, 0.34, 2.20, 0.34, COPPER[0]);
    room.box(fx + 1.15, Y1 + 3.10, fz - 1.4, 2.60, 0.24, 0.24, COPPER[2]);
    room.box(fx + 2.65, Y1 + 3.10, fz - 2.6, 0.26, 0.26, 2.60, COPPER[1]);
    for (const [px, py, pz] of [[fx, Y1 + 2.7, fz - 0.1], [fx + 1.15, Y1 + 3.82, fz - 0.1], [fx + 2.25, Y1 + 2.8, fz - 0.1]]) {
      room.box(px, py, pz, 0.54, 0.14, 0.54, GOLD_DEEP); // brass pipe flanges!
    }

    // Stacked Firewood Logs (薪の山) beside furnace
    for (let row = 0; row < 4; row++) {
      for (let col = 0; col < 5 - row; col++) {
        room.box(-10.8 + col * 0.26 + row * 0.12, Y1 + 0.16 + row * 0.22, 9.6, 0.22, 0.20, 1.10, pick(WOOD_WARM, row + col));
        room.box(-6.8 + col * 0.24 + row * 0.10, Y1 + 0.16 + row * 0.20, 10.6, 0.20, 0.18, 0.96, pick(WOOD_WARM, row + col + 2));
      }
    }

    // Towering 48-Drawer Wooden Herbal Medicine Cabinet (薬箪笥 — Kamaji's iconic herb wall!)
    const herbX = -6.0, herbZ = 3.1;
    room.box(herbX, Y1 + 2.05, herbZ, 4.65, 3.85, 0.86, '#5c361c');
    for (let rIdx = 0; rIdx < 6; rIdx++) {
      for (let cIdx = 0; cIdx < 8; cIdx++) {
        const dx = herbX - 2.04 + cIdx * 0.58;
        const dy = Y1 + 0.52 + rIdx * 0.56;
        room.box(dx, dy, herbZ + 0.42, 0.50, 0.48, 0.12, pick(WOOD_WARM, rIdx + cIdx));
        room.box(dx, dy, herbZ + 0.50, 0.10, 0.08, 0.06, GOLD_BRIGHT, { emit: 0.16 }); // brass drawer pull!
      }
    }
    // Herbal Workbench + Boiler Master
    room.box(-5.6, Y1 + 0.62, 8.2, 2.40, 0.16, 1.05, WOOD_WARM[1]);
    for (const dx of [-1.0, 1.0]) for (const dz of [-0.38, 0.38]) {
      room.box(-5.6 + dx, Y1 + 0.30, 8.2 + dz, 0.14, 0.60, 0.14, DARK_TIMBER);
    }
    addPerson(room, -6.2, Y1 + 0.06, 6.2, 0.8, 'boiler_master', '#3c4854', '#c88844', 'idle', 6);

    // === 1F CENTER-FRONT: GRAND STEAMING ONSEN BATH HALL (大浴場・源泉大湯殿) ===
    const poolX = 1.6, poolZ = 7.4, poolW = 7.4, poolD = 5.4;
    // Dressed Granite Bath Curb framing the huge glowing turquoise onsen pool
    room.box(poolX, Y1 + 0.44, poolZ - poolD * 0.5, poolW + 0.6, 0.82, 0.56, STONE_BASE[0]);
    room.box(poolX, Y1 + 0.44, poolZ + poolD * 0.5, poolW + 0.6, 0.82, 0.56, STONE_BASE[1]);
    room.box(poolX - poolW * 0.5, Y1 + 0.44, poolZ, 0.56, 0.82, poolD + 0.6, STONE_BASE[2]);
    room.box(poolX + poolW * 0.5, Y1 + 0.44, poolZ, 0.56, 0.82, poolD + 0.6, STONE_BASE[3]);
    // Luminous multi-tile turquoise hot spring water surface!
    const wCols = 8, wRows = 6;
    const wdx = (poolW - 0.5) / wCols, wdz = (poolD - 0.5) / wRows;
    for (let j = 0; j < wRows; j++) for (let i = 0; i < wCols; i++) {
      const wx = poolX - (poolW - 0.5) * 0.5 + (i + 0.5) * wdx;
      const wz = poolZ - (poolD - 0.5) * 0.5 + (j + 0.5) * wdz;
      room.box(wx, Y1 + 0.62, wz, wdx + 0.02, 0.18, wdz + 0.02, pick(ONSEN_WATER, i + j * 2), { emit: 0.36 });
    }
    addLamp(room, poolX, Y1 + 1.8, poolZ, 13.0, 0.82, [0.46, 0.92, 0.96]);

    // Cypress slatted back wall behind the bath + 3 Carved Stone Water Spouts (湯口) pouring waterfalls!
    room.box(poolX, Y1 + 2.35, 3.6, 8.6, 4.4, 0.34, HINOKI[1]);
    for (let x = -2.4; x <= 5.6; x += 0.44) {
      room.box(x, Y1 + 2.35, 3.80, 0.08, 4.2, 0.08, BEAM_WOOD);
    }
    for (const sx of [-0.6, 1.6, 3.8]) {
      room.box(sx, Y1 + 1.55, 4.35, 0.72, 0.68, 0.82, STONE_BASE[2]);
      room.box(sx, Y1 + 1.62, 4.82, 0.34, 0.24, 0.46, STONE_BASE[0]);
      // Sparkling pouring water stream + splash foam + rising steam!
      room.box(sx, Y1 + 1.12, 5.10, 0.24, 0.94, 0.20, '#8cf0f4', { emit: 0.56 });
      room.box(sx, Y1 + 0.72, 5.16, 0.58, 0.14, 0.48, '#e8fbfc', { emit: 0.50 });
      room.steam.push({ x: sx, y: Y1 + 0.92, z: 5.5, spread: 0.55, count: 8 });
    }
    room.steam.push({ x: poolX, y: Y1 + 0.88, z: poolZ + 0.4, spread: 1.4, count: 10 });

    // Wooden Hinoki Bath Buckets (檜桶) & Washing Stools (風呂椅子) along the bath edge!
    for (const [bx, bz] of [[-0.4, 10.1], [2.4, 10.1], [3.6, 10.1]]) {
      room.box(bx, Y1 + 0.96, bz, 0.44, 0.30, 0.44, HINOKI[0]);
      room.box(bx, Y1 + 0.96, bz, 0.47, 0.06, 0.47, COPPER[0]); // copper bucket hoop!
    }
    for (const [sx, sz] of [[0.4, 10.9], [2.2, 10.9], [3.8, 10.9]]) {
      room.box(sx, Y1 + 0.34, sz, 0.54, 0.10, 0.38, HINOKI[2]);
      room.box(sx - 0.20, Y1 + 0.16, sz, 0.08, 0.32, 0.34, HINOKI[3]);
      room.box(sx + 0.20, Y1 + 0.16, sz, 0.08, 0.32, 0.34, HINOKI[3]);
    }
    // Tall cypress bath barrel beside the bath
    room.box(4.8, Y1 + 0.42, 4.8, 0.78, 0.78, 0.78, HINOKI[1]);
    room.box(4.8, Y1 + 0.28, 4.8, 0.82, 0.07, 0.82, COPPER[0]);
    room.box(4.8, Y1 + 0.56, 4.8, 0.82, 0.07, 0.82, COPPER[0]);

    // === GRAND VERMILION STAIRCASE (朱塗り大階段) rising from 1F Bath Hall up to 2F! ===
    const stSteps = 20;
    const stX = 7.2, stW = 2.55;
    for (let i = 0; i < stSteps; i++) {
      const t = i / (stSteps - 1);
      const sy = Y1 + 0.14 + t * (Y2 - 0.16);
      const sz = 9.4 - t * 6.8;
      room.box(stX, sy, sz, stW, 0.22, 0.44, VERMILION);
      room.box(stX, sy + 0.12, sz, stW * 0.62, 0.04, 0.46, CRIMSON); // crimson stair carpet!
      room.box(stX, sy + 0.12, sz + 0.18, stW * 0.64, 0.04, 0.05, GOLD_BRIGHT, { emit: 0.18 });
      room.box(stX, (Y1 + sy) * 0.5, sz, stW - 0.20, Math.max(0.16, sy - Y1), 0.34, VERMILION_DK);
    }
    for (const side of [-1, 1]) {
      const rx = stX + side * (stW * 0.5 + 0.10);
      room.box(rx, Y1 + 2.38, 6.0, 0.18, 0.28, 8.2, VERMILION, { pitch: 0.58 });
      room.box(rx, Y1 + 3.16, 6.0, 0.14, 0.14, 8.2, VERMILION, { pitch: 0.58 });
      room.box(rx, Y1 + 0.72, 9.6, 0.24, 1.38, 0.24, VERMILION);
      room.box(rx, Y1 + 1.48, 9.6, 0.28, 0.18, 0.28, GOLD_BRIGHT, { emit: 0.22 });
    }
    // Glowing Palace Side Entrance Portal beside the grand staircase
    room.box(10.0, Y1 + 2.25, 3.4, 3.2, 4.4, 0.42, HINOKI[1]);
    room.box(10.0, Y1 + 1.48, 3.45, 1.65, 2.85, 0.52, '#3a1412');
    room.box(10.0, Y1 + 1.48, 3.20, 1.42, 2.65, 0.16, '#ff9842', { emit: 0.68 });
    buildAndonLamp(room, 11.1, Y1 + 0.04, 5.2, 1.15);

    // -----------------------------------------------------------------------
    // 2F: LEFT RECEPTION BANDAI & RED LANTERN LOUNGE / RIGHT GRAND BANQUET HALL
    // -----------------------------------------------------------------------
    // 2F Left Wing: Warm Cypress Lounge & Vermilion Bandai Reception (x ∈ [-11.8, +2.4], z ∈ [-1.6, +11.6])
    buildCypressFloor(room, -11.8, 2.4, -1.6, 11.6, Y2, HINOKI);
    buildAburayaWall(room, -11.7, -1.6, -11.7, 11.6, Y2, Y3, { bays: 4, layer: 'west' });

    // Vermilion & Gold Bathhouse Reception Counter (番台) + Bath-Token Rack (薬札棚)
    room.box(-8.6, Y2 + 0.58, 7.2, 1.35, 1.12, 4.8, VERMILION_DK);
    room.box(-8.6, Y2 + 1.18, 7.2, 1.52, 0.12, 5.0, HINOKI[0]);
    room.box(-10.8, Y2 + 2.05, 7.2, 0.62, 3.55, 5.4, '#4c2816');
    for (let rIdx = 0; rIdx < 5; rIdx++) for (let cIdx = 0; cIdx < 8; cIdx++) {
      room.box(-10.48, Y2 + 0.72 + rIdx * 0.56, 5.0 + cIdx * 0.62, 0.08, 0.36, 0.24, pick(HINOKI, rIdx + cIdx));
    }
    // Row of 10 Glowing Red Aburaya Paper Lanterns (赤提灯) strung across the 2F Reception & Lounge!
    for (let i = 0; i < 6; i++) {
      buildRedLantern(room, -7.8, Y2 + 3.45, 4.6 + i * 1.12, 1.05);
    }
    for (let i = 0; i < 5; i++) {
      buildRedLantern(room, -5.8 + i * 1.45, Y2 + 3.45, 10.6, 1.05);
    }
    addLamp(room, -7.0, Y2 + 3.2, 7.6, 15.0, 0.92, [1.0, 0.66, 0.34]);

    // Cozy Meiji Tea Lounge (4 plush armchairs + low cypress coffee table + tea set)
    room.box(-4.2, Y2 + 0.36, 6.2, 1.80, 0.12, 1.15, DARK_TIMBER);
    for (const dx of [-0.72, 0.72]) for (const dz of [-0.42, 0.42]) {
      room.box(-4.2 + dx, Y2 + 0.18, 6.2 + dz, 0.10, 0.34, 0.10, DARK_TIMBER);
    }
    room.box(-4.2, Y2 + 0.48, 6.2, 0.28, 0.18, 0.28, '#2c5c4c'); // teapot
    for (const [ax, az, ay] of [[-5.6, 5.6, 0.4], [-5.6, 7.0, -0.4], [-2.8, 5.6, -2.6], [-2.8, 7.0, 2.6]]) {
      room.box(ax, Y2 + 0.26, az, 0.92, 0.44, 0.86, '#58341c', { yaw: ay });
      room.box(ax, Y2 + 0.48, az, 0.76, 0.16, 0.72, '#f2e8d4', { yaw: ay });
      room.box(ax, Y2 + 0.72, az, 0.78, 0.44, 0.18, '#efe3cc', { yaw: ay });
    }
    // Vermilion Front Balcony Railing overlooking the 1F Grand Onsen Bath!
    buildVermilionRailing(room, -3.0, 11.4, 5.6, 11.4, Y2);
    addPerson(room, -9.6, Y2 + 0.08, 7.2, 1.5, 'banto', INDIGO, GOLD_BRIGHT, 'idle', 3);
    addPerson(room, -7.2, Y2 + 0.08, 7.2, -1.5, 'nakai', '#d44258', '#f2d070', 'idle', 5);
    buildSnowWingEave(room, -12.1, 5.2, 2.2, 13.4, Y3 - 0.12, 'west');

    // === 2F RIGHT WING: OPULENT VERMILION GRAND BANQUET HALL (朱塗り大宴会場) ===
    // x ∈ [+2.2, +11.8], z ∈ [-11.8, +2.0] — 100% SUNLIT!
    buildCypressFloor(room, 2.2, 11.8, -11.8, 2.0, Y2, WOOD_WARM);
    buildAburayaWall(room, 2.2, -11.7, 11.7, -11.7, Y2, Y3, { bays: 4, layer: 'north', goldTop: true });
    // Deep Crimson Velvet Banquet Carpets with Golden Borders!
    room.box(7.2, Y2 + 0.06, -4.8, 8.8, 0.05, 12.2, GOLD_DEEP);
    room.box(7.2, Y2 + 0.08, -4.8, 8.3, 0.04, 11.7, CRIMSON);
    // Twin Opulent Golden Folding Screens (金屏風) framing the Banquet Hall!
    buildGoldScreen(room, 3.2, -11.0, 8.2, -11.0, Y2 + 0.08, 2.75, 5);
    buildGoldScreen(room, 8.8, -11.0, 11.2, -7.6, Y2 + 0.08, 2.75, 4);
    // 3 Lavish Imperial Red-Lacquer Banquet Tables loaded with steaming Nabe & Sashimi Boats!
    buildBanquetTable(room, 6.2, Y2 + 0.08, -7.2, 3.2, 1.38, 0.0);
    buildBanquetTable(room, 8.6, Y2 + 0.08, -3.4, 3.2, 1.38, 0.0);
    buildBanquetTable(room, 6.0, Y2 + 0.08, -0.6, 3.0, 1.34, 0.0);
    // Vermilion structural palace pillars along banquet hall edge
    for (const pz of [-10.8, -6.2, -1.6, 1.6]) {
      room.box(11.55, Y2 + 2.2, pz, 0.34, 4.4, 0.34, VERMILION);
    }
    addPerson(room, 4.2, Y2 + 0.08, -4.2, 0.6, 'guest', '#385c78', '#d8b468', 'idle', 2);
    addPerson(room, 10.2, Y2 + 0.08, -5.2, -1.8, 'nakai', '#d84258', GOLD_BRIGHT, 'idle', 10);
    addLamp(room, 7.6, Y2 + 3.6, -5.2, 16.0, 0.90, [1.0, 0.80, 0.46]);
    buildSnowWingEave(room, 7.0, -12.1, 10.2, 2.2, Y3 - 0.12, 'north');

    // -----------------------------------------------------------------------
    // 3F: LUXURY VIP TATAMI SUITE & PRIVATE STEAMING CYPRESS BATH (個室檜露天)
    // Stepped back to x ∈ [-8.8, +6.4], z ∈ [-9.2, +1.8] — 100% SUNLIT!
    // -----------------------------------------------------------------------
    buildTatamiZone(room, -8.6, 1.6, -9.0, 1.6, Y3, 5, 5);
    buildCypressFloor(room, 1.6, 6.4, -9.0, 1.6, Y3, HINOKI);
    buildAburayaWall(room, -8.6, -9.0, -8.6, 1.6, Y3, Y4, { bays: 4, layer: 'west', goldTop: true });
    buildAburayaWall(room, -8.6, -9.0,  6.4, -9.0, Y3, Y4, { bays: 5, layer: 'north', goldTop: true });

    // Ornate Carved Golden Ranma Transoms across the VIP Suite!
    buildGoldenRanma(room, -8.4, 1.4, 1.4, 1.4, Y4 - 0.92, 0.80);
    buildGoldenRanma(room,  1.4, -8.8, 1.4, 1.4, Y4 - 0.92, 0.80);

    // Twin Luxurious Silk Futons (blush-pink & cream-gold brocade) in VIP Suite
    for (const [fx3, col] of [[-4.8, '#e87892'], [-2.0, '#d8a642']]) {
      room.box(fx3, Y3 + 0.14, -4.6, 2.10, 0.18, 2.75, '#fbf5e6');
      room.box(fx3, Y3 + 0.26, -4.2, 1.98, 0.14, 2.05, col);
      room.box(fx3, Y3 + 0.34, -4.2, 1.56, 0.05, 1.65, GOLD_BRIGHT, { emit: 0.12 });
      room.box(fx3, Y3 + 0.30, -5.65, 0.88, 0.16, 0.42, '#f8e6be');
    }

    // Circular Moon Window + Green Pine Bonsai on Left 3F Veranda
    room.box(-8.46, Y3 + 2.2, -1.0, 0.16, 1.65, 1.65, DARK_TIMBER, { layer: 'west' });
    room.box(-8.40, Y3 + 2.2, -1.0, 0.10, 1.38, 1.38, '#fff0c4', { layer: 'west', emit: 0.56 });
    room.box(-7.2, Y3 + 0.36, 0.2, 0.96, 0.62, 0.78, DARK_TIMBER);
    room.box(-7.2, Y3 + 0.84, 0.2, 0.58, 0.24, 0.48, '#3d5264');
    room.box(-7.2, Y3 + 1.24, 0.2, 0.74, 0.46, 0.58, '#2e6834');

    // Blooming Pink Sakura Bonsai on Front Veranda!
    room.box(-0.6, Y3 + 0.34, 0.4, 0.92, 0.56, 0.74, DARK_TIMBER);
    room.box(-0.6, Y3 + 0.76, 0.4, 0.52, 0.22, 0.44, '#3e4c58');
    room.box(-0.6, Y3 + 1.12, 0.4, 0.16, 0.52, 0.16, '#4c3024');
    for (let i = 0; i < 24; i++) {
      const a = hash(i, 2, 7) * PI * 2, rad = 0.12 + hash(i, 3, 7) * 0.64;
      room.box(-0.6 + Math.cos(a) * rad, Y3 + 1.48 + (hash(i, 4, 7) - 0.4) * 0.46, 0.4 + Math.sin(a) * rad, 0.20, 0.18, 0.20, pick(SAKURA_COLS, i), { emit: 0.16 });
    }

    // === 3F RIGHT: PRIVATE STEAMING CYPRESS SOAKING TUB (個室檜露天風呂) ===
    const tubX = 4.0, tubZ = -5.4, tubW = 3.6, tubD = 4.2;
    room.box(tubX, Y3 + 0.52, tubZ - tubD * 0.5, tubW + 0.3, 0.96, 0.32, HINOKI[0]);
    room.box(tubX, Y3 + 0.52, tubZ + tubD * 0.5, tubW + 0.3, 0.96, 0.32, HINOKI[1]);
    room.box(tubX - tubW * 0.5, Y3 + 0.52, tubZ, 0.32, 0.96, tubD + 0.3, HINOKI[2]);
    room.box(tubX + tubW * 0.5, Y3 + 0.52, tubZ, 0.32, 0.96, tubD + 0.3, HINOKI[3]);
    room.box(tubX, Y3 + 0.78, tubZ, tubW - 0.24, 0.18, tubD - 0.24, ONSEN_WATER[1], { emit: 0.44 });
    // Bamboo spout pouring steaming water into private tub!
    room.box(tubX, Y3 + 1.48, tubZ - tubD * 0.48, 0.22, 0.22, 0.72, '#7c9646');
    room.box(tubX, Y3 + 1.12, tubZ - tubD * 0.30, 0.16, 0.64, 0.16, '#8cf0f4', { emit: 0.56 });
    room.steam.push({ x: tubX, y: Y3 + 1.05, z: tubZ, spread: 0.82, count: 9 });
    addLamp(room, tubX, Y3 + 2.2, tubZ, 10.0, 0.72, [0.55, 0.92, 0.96]);

    // Standing Andon Lanterns + Vermilion Balcony Balustrade + Snow Wing Eaves
    buildAndonLamp(room, -6.4, Y3 + 0.06, -0.6, 1.1);
    buildAndonLamp(room,  1.2, Y3 + 0.06, -1.6, 1.1);
    buildVermilionRailing(room, -8.6, 1.6, 6.2, 1.6, Y3);
    buildVermilionRailing(room,  6.2, -8.8, 6.2, 1.6, Y3);
    addPerson(room, -0.4, Y3 + 0.08, -2.2, 0.5, 'vip_guest', '#7a3478', GOLD_BRIGHT, 'idle', 11);
    addLamp(room, -2.8, Y3 + 3.4, -3.6, 16.0, 0.90, [1.0, 0.84, 0.54]);
    buildSnowWingEave(room, -9.1, -3.6, 2.0, 11.4, Y4 - 0.10, 'west');
    buildSnowWingEave(room, -1.2, -9.4, 15.6, 2.0, Y4 - 0.10, 'north');

    // -----------------------------------------------------------------------
    // 4F: APEX VICTORIAN-MEIJI EXECUTIVE STUDY (最上階・和洋折衷 豪華執務室)
    // Stepped back to x ∈ [-6.0, +2.4], z ∈ [-9.2, -2.0]
    // -----------------------------------------------------------------------
    const c4X = -1.8, c4Z = -5.6, c4W = 8.4, c4D = 7.2;
    // Rich Crimson Velvet Carpet + Vermilion Balcony Deck
    room.box(c4X, Y4 - 0.14, c4Z, c4W + 0.7, 0.28, c4D + 0.7, VERMILION_DK);
    room.box(c4X, Y4 + 0.04, c4Z, c4W - 0.2, 0.10, c4D - 0.2, CRIMSON);
    room.box(c4X, Y4 + 0.06, c4Z, c4W - 0.8, 0.06, c4D - 0.8, '#b82428');

    buildAburayaWall(room, c4X - c4W * 0.5, c4Z - c4D * 0.5, c4X - c4W * 0.5, c4Z + c4D * 0.5, Y4, Y_ROOF, {
      plaster: '#f2e6cc', wood: VERMILION, bays: 3, layer: 'west'
    });
    buildAburayaWall(room, c4X - c4W * 0.5, c4Z - c4D * 0.5, c4X + c4W * 0.5, c4Z - c4D * 0.5, Y4, Y_ROOF, {
      plaster: '#f2e6cc', wood: VERMILION, bays: 4, layer: 'north'
    });
    // Vermilion corner palace columns framing the open penthouse
    room.box(c4X + c4W * 0.48, Y4 + 2.2, c4Z + c4D * 0.48, 0.36, 4.4, 0.36, VERMILION);
    room.box(c4X - c4W * 0.48, Y4 + 2.2, c4Z + c4D * 0.48, 0.36, 4.4, 0.36, VERMILION);
    room.box(c4X + c4W * 0.48, Y4 + 2.2, c4Z - c4D * 0.48, 0.36, 4.4, 0.36, VERMILION);

    // Twin Jewel-Tone Stained-Glass Windows (大正ステンドグラス窓) on West Wall!
    for (const wz of [c4Z - 1.6, c4Z + 1.4]) {
      room.box(c4X - c4W * 0.5 + 0.14, Y4 + 2.35, wz, 0.16, 1.95, 1.55, DARK_TIMBER, { layer: 'west' });
      for (let rIdx = 0; rIdx < 4; rIdx++) for (let cIdx = 0; cIdx < 3; cIdx++) {
        room.box(c4X - c4W * 0.5 + 0.18, Y4 + 1.68 + rIdx * 0.44, wz - 0.44 + cIdx * 0.44,
          0.10, 0.38, 0.38, pick(STAINED_COLS, rIdx * 3 + cIdx), { layer: 'west', emit: 0.62 });
      }
    }

    // Floor-to-Ceiling Antique Mahogany Bookshelves along North Wall!
    buildAntiqueBookshelf(room, c4X - 1.6, Y4 + 0.08, c4Z - c4D * 0.5 + 0.44, 2.8, 3.75, 0);
    buildAntiqueBookshelf(room, c4X + 1.5, Y4 + 0.08, c4Z - c4D * 0.5 + 0.44, 2.8, 3.75, 0);

    // Ornate Carved Mahogany Executive Desk + Green-Shaded Meiji Banker's Lamp + Velvet Throne Chair!
    room.box(c4X, Y4 + 0.54, c4Z + 0.2, 2.75, 0.96, 1.38, MAHOGANY[0]);
    room.box(c4X, Y4 + 1.06, c4Z + 0.2, 2.95, 0.12, 1.54, MAHOGANY[1]);
    room.box(c4X, Y4 + 0.54, c4Z + 0.90, 2.45, 0.68, 0.08, GOLD_DEEP); // gold inlaid desk front!
    // Glowing Green-Shaded Banker's Lamp + Ledger Book
    room.box(c4X - 0.85, Y4 + 1.24, c4Z + 0.1, 0.18, 0.28, 0.18, GOLD_BRIGHT, { emit: 0.20 });
    room.box(c4X - 0.85, Y4 + 1.44, c4Z + 0.1, 0.42, 0.18, 0.26, '#288a48', { emit: 0.72 });
    room.box(c4X + 0.32, Y4 + 1.15, c4Z + 0.22, 0.68, 0.08, 0.52, '#f8f0dc'); // open ledger!
    // Crimson Velvet High-Back Executive Chair
    room.box(c4X, Y4 + 0.42, c4Z - 1.05, 1.05, 0.64, 0.92, CRIMSON_DEEP);
    room.box(c4X, Y4 + 1.12, c4Z - 1.42, 1.05, 1.24, 0.22, CRIMSON);
    room.box(c4X, Y4 + 1.78, c4Z - 1.42, 1.12, 0.16, 0.26, GOLD_BRIGHT, { emit: 0.22 });

    // Sparkling Golden Crystal Chandelier (黄金シャンデリア) hanging from ceiling!
    room.box(c4X, Y_ROOF - 0.55, c4Z + 0.2, 0.10, 0.92, 0.10, GOLD_DEEP);
    room.box(c4X, Y_ROOF - 1.04, c4Z + 0.2, 1.85, 0.14, 1.85, GOLD_BRIGHT, { emit: 0.32 });
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * PI * 2;
      room.box(c4X + Math.cos(a) * 0.86, Y_ROOF - 0.90, c4Z + 0.2 + Math.sin(a) * 0.86, 0.16, 0.26, 0.16, '#fff0a8', { emit: 0.92 });
    }
    addLamp(room, c4X, Y4 + 2.9, c4Z + 0.2, 16.0, 1.08, [1.0, 0.84, 0.48]);

    // Vermilion & Gold Penthouse Balcony Railing
    buildVermilionRailing(room, c4X - c4W * 0.48, c4Z + c4D * 0.48, c4X + c4W * 0.48, c4Z + c4D * 0.48, Y4);
    buildVermilionRailing(room, c4X + c4W * 0.48, c4Z - c4D * 0.48, c4X + c4W * 0.48, c4Z + c4D * 0.48, Y4);
    addPerson(room, c4X, Y4 + 0.12, c4Z - 0.95, 0.2, 'proprietress', '#2e3c68', GOLD_BRIGHT, 'idle', 1);

    // -----------------------------------------------------------------------
    // 22-STEP SNOW-DUSTED CURVED ABURAYA PALACE ROOF + GOLDEN GABLES + 黄金宝珠!
    // -----------------------------------------------------------------------
    const rBaseW = c4W + 4.0, rBaseD = c4D + 3.6;
    // Vermilion & Gold Tokyō Structural Bracket Clusters under all eaves!
    room.box(c4X, Y_ROOF - 0.04, c4Z, c4W + 0.9, 0.34, c4D + 0.9, VERMILION);
    for (let x = c4X - c4W * 0.48; x <= c4X + c4W * 0.48; x += 1.02) {
      room.box(x, Y_ROOF + 0.12, c4Z + c4D * 0.5 + 0.18, 0.28, 0.22, 0.48, VERMILION);
      room.box(x, Y_ROOF + 0.12, c4Z - c4D * 0.5 - 0.18, 0.28, 0.22, 0.48, VERMILION);
    }
    for (let z = c4Z - c4D * 0.48; z <= c4Z + c4D * 0.48; z += 1.02) {
      room.box(c4X + c4W * 0.5 + 0.18, Y_ROOF + 0.12, z, 0.48, 0.22, 0.28, VERMILION);
      room.box(c4X - c4W * 0.5 - 0.18, Y_ROOF + 0.12, z, 0.48, 0.22, 0.28, VERMILION);
    }
    room.box(c4X, Y_ROOF + 0.24, c4Z, c4W + 1.6, 0.16, c4D + 1.6, GOLD_DEEP);

    const roofLayers = 22;
    for (let k = 0; k < roofLayers; k++) {
      const t = k / (roofLayers - 1);
      const ry = Y_ROOF + 0.30 + Math.pow(t, 1.36) * 4.35;
      const lw = rBaseW * (1 - t * 0.84);
      const ld = rBaseD * (1 - t * 0.84);
      room.box(c4X, ry, c4Z, lw, 0.20, ld, pick(TILE_DARK, k));
      // Sculpted soft winter snow blanket resting on upper & corner slopes!
      if (k <= 16) {
        const snowW = lw * (k < 4 ? 0.96 : 0.72);
        const snowD = ld * (k < 4 ? 0.96 : 0.72);
        room.box(c4X, ry + 0.11, c4Z, snowW, 0.08, snowD, pick(SNOW_COLS, k));
      }
      // Dense cylindrical kawara tile ribs along front & right slopes
      const ribCount = Math.max(6, Math.round(lw / 0.48));
      for (let i = 0; i < ribCount; i++) {
        const rx = c4X - lw * 0.48 + (i / (ribCount - 1)) * (lw * 0.96);
        room.box(rx, ry + 0.10, c4Z + ld * 0.5 - 0.10, 0.11, 0.08, 0.26, '#222730');
        if (k === 0) room.box(rx, ry + 0.04, c4Z + ld * 0.5 + 0.05, 0.12, 0.12, 0.07, '#ece6d6');
      }
      // Graceful Upturned Corner Eaves with Copper-Gold Finials!
      if (k === 0 || k === 1) {
        const lift = k === 0 ? 0.24 : 0.36;
        for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
          room.box(c4X + sx * (lw * 0.52), ry + lift, c4Z + sz * (ld * 0.52), 0.84, 0.18, 0.84, '#242932', {
            pitch: -sz * 0.32, roll: sx * 0.32
          });
          if (k === 0) {
            room.box(c4X + sx * (lw * 0.56), ry + 0.42, c4Z + sz * (ld * 0.56), 0.26, 0.22, 0.26, GOLD_BRIGHT, { emit: 0.26 });
          }
        }
      }
    }

    // Twin Ornate Vermilion-and-Gold Chidori-Hafu Gables (千鳥破風) on South (+Z) & East (+X) roof faces!
    // South Gable (+Z)
    room.box(c4X, Y_ROOF + 1.85, c4Z + rBaseD * 0.26, 4.2, 1.45, 1.65, '#282d36');
    room.box(c4X, Y_ROOF + 1.72, c4Z + rBaseD * 0.36, 3.2, 1.12, 0.24, VERMILION);
    room.box(c4X, Y_ROOF + 1.78, c4Z + rBaseD * 0.38, 2.2, 0.72, 0.18, GOLD_BRIGHT, { emit: 0.28 });
    // East Gable (+X)
    room.box(c4X + rBaseW * 0.26, Y_ROOF + 1.85, c4Z, 1.65, 1.45, 4.2, '#282d36');
    room.box(c4X + rBaseW * 0.36, Y_ROOF + 1.72, c4Z, 0.24, 1.12, 3.2, VERMILION);
    room.box(c4X + rBaseW * 0.38, Y_ROOF + 1.78, c4Z, 0.18, 0.72, 2.2, GOLD_BRIGHT, { emit: 0.28 });

    // Glowing Golden Roof Finial Spire (黄金宝珠・露盤) crowning the Apex!
    const apexY = Y_ROOF + 4.78;
    room.box(c4X, apexY, c4Z, 1.85, 0.32, 1.85, '#262b34');
    room.box(c4X, apexY + 0.28, c4Z, 1.35, 0.24, 1.35, GOLD_DEEP);
    room.box(c4X, apexY + 0.64, c4Z, 0.86, 0.52, 0.86, GOLD_BRIGHT, { emit: 0.42 });
    room.box(c4X, apexY + 1.18, c4Z, 0.56, 0.62, 0.56, '#ffe478', { emit: 0.58 });
    room.box(c4X, apexY + 1.72, c4Z, 0.28, 0.58, 0.28, '#fff4b0', { emit: 0.72 });
    addLamp(room, c4X, apexY + 1.4, c4Z, 12.0, 0.75, [1.0, 0.88, 0.44]);

    // Warm museum daylight bounce lights across all 4 stories
    addLamp(room,  6.5, 15.0,  9.5, 28.0, 0.68, [1.0, 0.94, 0.84]);
    addLamp(room, -6.5, 11.0, 11.0, 24.0, 0.58, [1.0, 0.90, 0.78]);

    const exitDoorBox = { min: [8.5, 0, 2.5], max: [11.5, 3.6, 5.0] };
    const spec = { title, w: W, d: D, floors: 4, fh: 4.6, theme: 'palace' };
    return { room, bounds: { w: W, h: H_TOTAL, d: D }, exitDoorBox, spec };
  }

  H.InteriorAburaya = { build };
})();
