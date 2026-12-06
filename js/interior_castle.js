// Dedicated Museum-Grade Interior Module v147: Hidamari Castle 5-Story Grand Keep (ひだまり城・五層大天守)
// Ultra-Dense Stepped-Back Pyramidal Terraced Cutaway Architecture (~10,000+ microBoxes for THIS ONE building!)
// Every single floor is 100% sunlit, open, and packed with bespoke micro-voxel craftsmanship:
//   1F: Dressed Ashlar Stone Ishigaki Base, Vaulted Treasure Chamber (5 chests, gold ingots, silk bales, porcelain jars),
//       Crimson-Carpeted Grand Hinoki Staircase with Giboshi Railings, 6 Sculpted Samurai Yoroi Armours,
//       Ceremonial Taiko War Drum, Bow & Spear Racks, Stone Garden Lanterns, Stone Water Basin, 4 Blazing Braziers
//   2F: Left Wing (3-Island Miniature Archipelago War-Map Table, 3 Pixel-Crest Clan Banners, 3 Packed Scroll/Book Shelves,
//       Commander's Desk & Generals), Center Atrium (Full Kumiko Shoji, Jizaikagi Hearth, Lacquer Tea Chest),
//       Right Wing (Gagaku Court Music Veranda: Golden Harp, 13-String Koto, Flame Taiko Drum, Bonsai Pine & Tea Service)
//   3F: Shogun Grand Audience Hall (Raised 上段の間 Dais with Golden-Tasseled Canopy Curtain, 12-Panel Pixel-Art Pine,
//       Crane & Mt. Fuji Golden Folding Screens, Twin Imperial Banquet Tables with Sea Bream & Sake Boats,
//       Ornate Carved Golden Ranma Transoms, Side Incense & Chigaidana Alcove, Shogun + Kneeling Daimyo)
//   4F: Princess Moon-Window Sakura Suite (32-Segment Smooth Marumado Moon Window, 140-Voxel Blooming Indoor Sakura Tree
//       with Hanging Tanzaku & Mini Lanterns, Brocade Kimono Rack, Lacquer Dressing Mirror, Silk Futon & Kicho Canopy,
//       Tea Ceremony Hearth with Steam, Princess & Lady-in-Waiting)
//   5F: Top-Floor Golden Lookout Throne (Imperial Phoenix-Wing Golden Throne, Sacred Regalia Stand, Giboshi Golden Balustrade,
//       Hanging Golden Lanterns) crowned by 24-Step Curved Irimoya Roof with Continuous Round Tile Ribs, White Nokimarugawara
//       Eave Caps, Tokyō Timber Brackets, Chidori-Hafu Dormer Gable & Twin 70-Voxel Sculpted Golden Shachihoko (金鯱)!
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

  // Museum-grade sunlit palette
  const STONE_ASHLAR = ['#8e8b82', '#9d998f', '#7d7a71', '#a8a398', '#86837a', '#959188'];
  const FLAGSTONE    = ['#a49c8f', '#9a9285', '#aea699', '#91897d', '#aaa194'];
  const HINOKI       = ['#d4a66e', '#deac74', '#ca9b62', '#e0b47c', '#d1a168'];
  const WOOD_WARM    = ['#965e36', '#a4693e', '#88532e', '#ad7144'];
  const TATAMI       = ['#c9bf7e', '#d2c886', '#c1b776', '#d6cc8a'];
  const TILE_DARK    = ['#2c313a', '#343a44', '#262b33', '#393f4a'];
  const GOLD_LEAF    = ['#ecc24e', '#f4cc5a', '#e0b440', '#f9d76a'];
  const GOLD_BRIGHT  = '#f8d256';
  const GOLD_DEEP    = '#c89426';
  const DARK_TIMBER  = '#3a2317';
  const BEAM_WOOD    = '#5d3822';
  const PLASTER      = '#f5efe0';
  const PLASTER_WARM = '#eee5d2';
  const CRIMSON      = '#ab2624';
  const CRIMSON_DEEP = '#7e1a1a';
  const VERMILION    = '#c8382a';
  const INDIGO       = '#243c66';
  const IRON         = '#282c34';
  const PORCELAIN    = ['#5a8298', '#c8b48e', '#567c68', '#9e4438', '#446278', '#d8d0be'];
  const SILK_BALES   = ['#b83238', '#2a5284', '#d8a638', '#4e7c52', '#7a3c78', '#d46a34'];
  const SAKURA_COLS  = ['#f69cb6', '#fab9cc', '#ea7fa0', '#fdd2de', '#f290ad'];
  const BOOK_COLS    = ['#982a26', '#284e76', '#366848', '#d4a038', '#6e3b5c', '#b45e2e', '#36606a', '#c44638'];

  const pick = (arr, i) => arr[((i % arr.length) + arr.length) % arr.length];

  function hash(a, b, c = 0) {
    let n = Math.sin(a * 127.1 + b * 311.7 + c * 74.7) * 43758.5453;
    return n - Math.floor(n);
  }

  function addLamp(r, x, y, z, rad = 14.0, power = 0.72, col = [1.0, 0.80, 0.50]) {
    const item = { x, y, z, rad, int: power, base: power, r: col[0], g: col[1], b: col[2] };
    r.lights.push(item);
    return item;
  }

  function addPerson(r, x, y, z, yaw, role, shirtHex, obiHex = '#d8b464', state = 'idle', style = 3) {
    r.people.push({
      x, y, z, yaw, scale: 1.04,
      a: {
        id: 901 + r.people.length, role,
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
  // ULTRA-HIGH-CRAFT ARCHITECTURAL & SCULPTURAL PRIMITIVES
  // =========================================================================

  // Individual flagstone courtyard pavement with finer granite blocks & mortar lines
  function buildFlagstones(r, x0, x1, z0, z1, y) {
    const dx = 0.64, dz = 0.64;
    const cols = Math.max(1, Math.round((x1 - x0) / dx));
    const rows = Math.max(1, Math.round((z1 - z0) / dz));
    const sx = (x1 - x0) / cols, sz = (z1 - z0) / rows;
    r.box((x0 + x1) * 0.5, y - 0.24, (z0 + z1) * 0.5, (x1 - x0) + 0.08, 0.30, (z1 - z0) + 0.08, '#66625a');
    for (let j = 0; j < rows; j++) {
      for (let i = 0; i < cols; i++) {
        const px = x0 + (i + 0.5) * sx;
        const pz = z0 + (j + 0.5) * sz;
        const hVar = (hash(i, j, 1) - 0.5) * 0.028;
        r.box(px, y - 0.04 + hVar, pz, sx - 0.035, 0.14, sz - 0.035, pick(FLAGSTONE, i * 3 + j * 5));
      }
    }
  }

  // Dressed Ashlar Castle Stone Wall (石垣) with finer staggered courses & corner quoins (算木積)
  function buildIshigakiWall(r, x0, z0, x1, z1, y0, y1, thickness = 0.76, batterX = 0, batterZ = 0) {
    const len = Math.hypot(x1 - x0, z1 - z0);
    if (len < 0.2) return;
    const ux = (x1 - x0) / len, uz = (z1 - z0) / len;
    const yaw = Math.atan2(ux, uz);
    const courses = Math.max(6, Math.round((y1 - y0) / 0.36));
    const ch = (y1 - y0) / courses;
    const mx = (x0 + x1) * 0.5, mz = (z0 + z1) * 0.5;
    r.box(mx, (y0 + y1) * 0.5, mz, thickness * 0.78, (y1 - y0) - 0.04, len - 0.04, '#5a5750', { yaw });
    for (let c = 0; c < courses; c++) {
      const cy = y0 + (c + 0.5) * ch;
      const t = c / Math.max(1, courses - 1);
      const bx = batterX * (1 - t);
      const bz = batterZ * (1 - t);
      const blocks = Math.max(3, Math.round(len / 0.68));
      const bw = len / blocks;
      const stagger = (c % 2) * 0.38;
      for (let b = 0; b < blocks; b++) {
        const s0 = Math.max(0, (b + (b === 0 ? 0 : stagger)) * bw);
        const s1 = Math.min(len, (b + 1 + (b === blocks - 1 ? 0 : stagger)) * bw);
        const bl = s1 - s0;
        if (bl < 0.16) continue;
        const sm = (s0 + s1) * 0.5;
        const px = x0 + ux * sm + bx;
        const pz = z0 + uz * sm + bz;
        const protrude = (hash(c, b, 7) - 0.5) * 0.065;
        r.box(px, cy, pz, thickness + protrude, ch - 0.03, bl - 0.03, pick(STONE_ASHLAR, c * 7 + b * 3), { yaw });
      }
    }
  }

  // Formal Tatami Floor with brocade borders (錦縁), woven grain strips & golden corner trim
  function buildTatamiZone(r, x0, x1, z0, z1, y, cols, rows, formal = true) {
    const w = x1 - x0, d = z1 - z0;
    const cx = (x0 + x1) * 0.5, cz = (z0 + z1) * 0.5;
    r.box(cx, y - 0.14, cz, w + 0.14, 0.24, d + 0.14, BEAM_WOOD);
    const dx = w / cols, dz = d / rows;
    for (let j = 0; j < rows; j++) {
      for (let i = 0; i < cols; i++) {
        const px = x0 + (i + 0.5) * dx;
        const pz = z0 + (j + 0.5) * dz;
        r.box(px, y - 0.02, pz, dx - 0.025, 0.09, dz - 0.025, formal ? '#54201e' : '#4a5436');
        // 3 woven straw strips per tatami mat for rich texture!
        const strips = 3;
        const sw = (dx - 0.12) / strips;
        for (let s = 0; s < strips; s++) {
          const sx = px - (dx - 0.12) * 0.5 + (s + 0.5) * sw;
          r.box(sx, y + 0.024, pz, sw - 0.01, 0.04, dz - 0.12, pick(TATAMI, i + j * 3 + s));
        }
        if (formal) {
          // Subtle golden brocade edge dots along the long border
          r.box(px - dx * 0.5 + 0.045, y + 0.03, pz, 0.03, 0.02, dz - 0.18, '#c89a44');
        }
      }
    }
  }

  // Timber & Plaster Wall with pillars, nail covers (釘隠し), wainscot, tie beams & optional gold frieze
  function buildTimberWall(r, x0, z0, x1, z1, y0, y1, opts = {}) {
    const {
      plaster = PLASTER, wood = DARK_TIMBER, bays = 4,
      layer = 'boxes', goldTop = false, wainscot = true
    } = opts;
    const len = Math.hypot(x1 - x0, z1 - z0);
    const ux = (x1 - x0) / len, uz = (z1 - z0) / len;
    const yaw = Math.atan2(ux, uz);
    const mx = (x0 + x1) * 0.5, mz = (z0 + z1) * 0.5;
    const h = y1 - y0;
    r.box(mx, y0 + h * 0.5, mz, 0.18, h, len, plaster, { yaw, layer });
    if (wainscot) {
      r.box(mx, y0 + 0.42, mz, 0.24, 0.84, len, '#6a4026', { yaw, layer });
      r.box(mx, y0 + 0.86, mz, 0.28, 0.08, len + 0.06, wood, { yaw, layer });
    }
    r.box(mx, y0 + 0.08, mz, 0.28, 0.16, len + 0.12, wood, { yaw, layer });
    r.box(mx, y1 - 0.12, mz, 0.30, 0.24, len + 0.16, wood, { yaw, layer });
    r.box(mx, y0 + h * 0.72, mz, 0.26, 0.15, len + 0.08, wood, { yaw, layer });
    if (goldTop) {
      r.box(mx, y0 + h * 0.86, mz, 0.22, h * 0.24, len - 0.20, GOLD_BRIGHT, { yaw, layer, emit: 0.15 });
    }
    for (let i = 0; i <= bays; i++) {
      const t = i / bays;
      const px = x0 + (x1 - x0) * t, pz = z0 + (z1 - z0) * t;
      r.box(px, y0 + h * 0.5, pz, 0.28, h + 0.04, 0.28, wood, { yaw, layer });
      // Golden Kugikakushi nail-head ornament on horizontal nageshi beam!
      r.box(px, y0 + h * 0.72, pz, 0.32, 0.14, 0.18, GOLD_BRIGHT, { yaw, layer, emit: 0.16 });
    }
  }

  // Fine Kumiko Shoji Sliding Screen (障子)
  function buildShojiScreen(r, x, y, z, w, h, yaw = 0, layer = 'boxes') {
    const c = Math.cos(yaw), s = Math.sin(yaw);
    const put = (u, v, n, sx, sy, sz, hex, emit = 0) =>
      r.box(x + u * c + n * s, y + v, z - u * s + n * c, sx, sy, sz, hex, { yaw, layer, emit });
    put(0, h * 0.5, 0, w, h, 0.09, DARK_TIMBER);
    put(0, h * 0.5, 0.01, w - 0.16, h - 0.16, 0.06, '#faf1dc', 0.28);
    // Lower kick panel
    put(0, 0.30, 0.02, w - 0.12, 0.52, 0.07, '#7a4a2a');
    // Fine vertical & horizontal kumiko mullions
    const cols = Math.max(4, Math.round(w / 0.36));
    const rows = Math.max(4, Math.round((h - 0.6) / 0.38));
    for (let i = 1; i < cols; i++) {
      put(-w * 0.5 + (i / cols) * w, h * 0.5 + 0.24, 0.03, 0.04, h - 0.60, 0.06, '#8e5a34');
    }
    for (let j = 1; j < rows; j++) {
      put(0, 0.56 + (j / rows) * (h - 0.66), 0.03, w - 0.12, 0.04, 0.06, '#9c663c');
    }
  }

  // Ornate Carved Golden Ranma (欄間) Transom Frieze with sculpted phoenix & cloud relief
  function buildGoldenRanma(r, x0, z0, x1, z1, yBase, height = 0.86) {
    const len = Math.hypot(x1 - x0, z1 - z0);
    const ux = (x1 - x0) / len, uz = (z1 - z0) / len;
    const yaw = Math.atan2(ux, uz);
    const mx = (x0 + x1) * 0.5, mz = (z0 + z1) * 0.5;
    const cy = yBase + height * 0.5;
    r.box(mx, yBase, mz, 0.30, 0.14, len + 0.12, DARK_TIMBER, { yaw });
    r.box(mx, yBase + height, mz, 0.32, 0.16, len + 0.12, DARK_TIMBER, { yaw });
    r.box(mx, cy, mz, 0.10, height - 0.14, len - 0.1, '#422412', { yaw });
    const motifs = Math.max(6, Math.round(len / 0.42));
    for (let i = 0; i < motifs; i++) {
      const s = ((i + 0.5) / motifs) * len;
      const px = x0 + ux * s, pz = z0 + uz * s;
      r.box(px, cy, pz, 0.20, height * 0.48, 0.28, GOLD_BRIGHT, { yaw, emit: 0.20 });
      r.box(px, cy + (i % 2 === 0 ? 0.16 : -0.16), pz, 0.22, 0.16, 0.20, GOLD_DEEP, { yaw, emit: 0.14 });
      if (i % 3 === 1) {
        r.box(px, cy, pz, 0.24, 0.22, 0.14, VERMILION, { yaw, emit: 0.14 });
      }
    }
  }

  // Ultra-Detailed Samurai Yoroi Armour (大鎧) on lacquered chest stand (~42 micro-voxels each)
  function buildSamuraiArmour(r, x, y, z, yaw = 0, laceHex = CRIMSON, crestType = 0) {
    const c = Math.cos(yaw), s = Math.sin(yaw);
    const put = (u, v, n, sx, sy, sz, hex, emit = 0) =>
      r.box(x + u * c + n * s, y + v, z - u * s + n * c, sx, sy, sz, hex, { yaw, emit });
    // Lacquered armor chest (鎧櫃) with gold clan crest
    put(0, 0.15, 0, 0.76, 0.30, 0.64, '#3a2214');
    put(0, 0.31, 0, 0.80, 0.05, 0.68, GOLD_DEEP);
    put(0, 0.16, 0.33, 0.18, 0.18, 0.04, GOLD_BRIGHT, 0.18);
    // Greaves & knee guards (脛当て・佩楯)
    for (const side of [-1, 1]) {
      put(side * 0.15, 0.58, 0, 0.15, 0.54, 0.16, IRON);
      put(side * 0.15, 0.62, 0.07, 0.14, 0.32, 0.08, laceHex);
      put(side * 0.15, 0.78, 0.08, 0.16, 0.10, 0.06, GOLD_DEEP);
    }
    // 4-tier layered Kusazuri tassets (草摺)
    for (let k = 0; k < 4; k++) {
      put(0, 0.84 + k * 0.095, 0, 0.64 - k * 0.04, 0.08, 0.42 - k * 0.02, k % 2 === 0 ? laceHex : IRON);
      put(0, 0.84 + k * 0.095, 0.20, 0.56 - k * 0.04, 0.04, 0.04, GOLD_DEEP);
    }
    // Breastplate (胴) with gold lacing rows
    put(0, 1.34, 0, 0.54, 0.56, 0.36, IRON);
    for (let k = 0; k < 5; k++) {
      put(0, 1.12 + k * 0.105, 0.17, 0.48, 0.06, 0.06, k % 2 === 0 ? laceHex : GOLD_BRIGHT, k % 2 === 1 ? 0.14 : 0);
    }
    // Broad O-sode shoulder pauldrons (大袖) + armored gauntlets
    for (const side of [-1, 1]) {
      put(side * 0.39, 1.38, 0, 0.18, 0.48, 0.38, IRON);
      for (let k = 0; k < 4; k++) {
        put(side * 0.44, 1.54 - k * 0.11, 0.04, 0.12, 0.08, 0.34, k % 2 === 0 ? laceHex : GOLD_DEEP);
      }
    }
    // Menpo samurai face mask + Shikoro neck guard + Kabuto helmet (兜)
    put(0, 1.72, -0.04, 0.48, 0.18, 0.42, laceHex);
    put(0, 1.74, 0.16, 0.24, 0.16, 0.10, '#1e1c22'); // fierce menpo mask
    put(0, 1.90, 0, 0.40, 0.28, 0.40, IRON);
    put(0, 1.85, 0.19, 0.42, 0.07, 0.12, GOLD_DEEP);
    // Distinct Golden Helmet Crests (鍬形・三日月・日輪)!
    put(0, 1.98, 0.22, 0.14, 0.14, 0.07, GOLD_BRIGHT, 0.26);
    if (crestType === 0) {
      // Twin Stag-Horn Kuwagata
      put(-0.17, 2.15, 0.21, 0.09, 0.38, 0.05, GOLD_BRIGHT, 0.26);
      put( 0.17, 2.15, 0.21, 0.09, 0.38, 0.05, GOLD_BRIGHT, 0.26);
      put(-0.26, 2.30, 0.21, 0.14, 0.10, 0.05, GOLD_BRIGHT, 0.26);
      put( 0.26, 2.30, 0.21, 0.14, 0.10, 0.05, GOLD_BRIGHT, 0.26);
    } else if (crestType === 1) {
      // Date Masamune Sweeping Crescent Moon!
      put(0.10, 2.08, 0.22, 0.56, 0.09, 0.05, GOLD_BRIGHT, 0.28);
      put(0.36, 2.24, 0.22, 0.10, 0.34, 0.05, GOLD_BRIGHT, 0.28);
      put(-0.18, 2.18, 0.22, 0.09, 0.20, 0.05, GOLD_BRIGHT, 0.28);
    } else {
      // Golden Rising Sun Disc!
      put(0, 2.22, 0.22, 0.34, 0.34, 0.06, GOLD_BRIGHT, 0.30);
      put(0, 2.22, 0.24, 0.18, 0.18, 0.04, CRIMSON, 0.18);
    }
  }

  // Ornate Iron-and-Gold-Banded Senryobako Treasure Chest (千両箱)
  function buildTreasureChest(r, x, y, z, yaw = 0, open = false) {
    const c = Math.cos(yaw), s = Math.sin(yaw);
    const put = (u, v, n, sx, sy, sz, hex, emit = 0, pitch = 0) =>
      r.box(x + u * c + n * s, y + v, z - u * s + n * c, sx, sy, sz, hex, { yaw, pitch, emit });
    put(0, 0.34, 0, 1.28, 0.68, 0.80, '#442412');
    for (const u of [-0.48, 0, 0.48]) put(u, 0.34, 0, 0.10, 0.72, 0.84, GOLD_BRIGHT, 0.16);
    put(0, 0.38, 0.41, 0.24, 0.24, 0.06, GOLD_BRIGHT, 0.22);
    if (open) {
      put(0, 0.88, -0.35, 1.30, 0.18, 0.70, '#442412', 0, -0.78);
      put(0, 0.88, -0.35, 0.12, 0.22, 0.74, GOLD_BRIGHT, 0.16, -0.78);
      for (let i = 0; i < 22; i++) {
        const u = (hash(i, 1, 2) - 0.5) * 1.02;
        const n = (hash(i, 3, 4) - 0.5) * 0.58;
        const h = 0.68 + hash(i, 5, 6) * 0.32;
        put(u, h, n, 0.20, 0.14, 0.16, pick(GOLD_LEAF, i), 0.32);
      }
    } else {
      put(0, 0.74, 0, 1.32, 0.16, 0.84, '#542e18');
      put(0, 0.86, 0, 1.20, 0.12, 0.70, '#442412');
      for (const u of [-0.48, 0.48]) put(u, 0.80, 0, 0.10, 0.24, 0.86, GOLD_BRIGHT, 0.16);
    }
  }

  // Ceremonial Castle Taiko War Drum (陣太鼓) on carved lacquer stand
  function buildWarTaiko(r, x, y, z, yaw = 0) {
    const c = Math.cos(yaw), s = Math.sin(yaw);
    const put = (u, v, n, sx, sy, sz, hex, emit = 0, roll = 0) =>
      r.box(x + u * c + n * s, y + v, z - u * s + n * c, sx, sy, sz, hex, { yaw, roll, emit });
    put(0, 0.10, 0, 1.38, 0.18, 0.72, DARK_TIMBER);
    put(-0.56, 0.86, 0, 0.16, 1.44, 0.18, CRIMSON);
    put( 0.56, 0.86, 0, 0.16, 1.44, 0.18, CRIMSON);
    put(0, 1.56, 0, 1.48, 0.16, 0.20, CRIMSON);
    put(0, 1.68, 0, 0.32, 0.22, 0.12, GOLD_BRIGHT, 0.24); // golden flame finial
    // Sculpted cylindrical drum body
    put(0, 0.92, 0, 0.96, 0.96, 0.62, '#6c381c');
    put(0, 0.92, 0, 0.86, 0.86, 0.68, '#f6ebd2'); // drum head
    put(0, 0.92, 0.35, 0.44, 0.44, 0.04, CRIMSON); // tomoe emblem
    put(0, 0.92, 0.37, 0.20, 0.20, 0.03, GOLD_BRIGHT, 0.20);
    // Crossed wooden bachi drumsticks
    put(0.10, 0.92, 0.44, 0.06, 0.72, 0.06, HINOKI[0], 0, 0.52);
    put(-0.10, 0.92, 0.44, 0.06, 0.72, 0.06, HINOKI[1], 0, -0.52);
  }

  // Stone Garden Lantern (石灯籠) for 1F Courtyard Corners
  function buildStoneLantern(r, x, y, z) {
    r.box(x, y + 0.14, z, 0.78, 0.26, 0.78, STONE_ASHLAR[0]);
    r.box(x, y + 0.64, z, 0.34, 0.78, 0.34, STONE_ASHLAR[1]);
    r.box(x, y + 1.10, z, 0.72, 0.18, 0.72, STONE_ASHLAR[2]);
    r.box(x, y + 1.42, z, 0.52, 0.46, 0.52, '#ffe49c', { emit: 0.76 });
    for (const dx of [-0.22, 0.22]) for (const dz of [-0.22, 0.22]) {
      r.box(x + dx, y + 1.42, z + dz, 0.09, 0.48, 0.09, STONE_ASHLAR[0]);
    }
    r.box(x, y + 1.76, z, 0.96, 0.20, 0.96, STONE_ASHLAR[3]);
    r.box(x, y + 1.94, z, 0.62, 0.18, 0.62, STONE_ASHLAR[1]);
    r.box(x, y + 2.10, z, 0.24, 0.18, 0.24, STONE_ASHLAR[0]);
    addLamp(r, x, y + 1.45, z, 9.0, 0.50, [1.0, 0.76, 0.38]);
  }

  // Blazing Iron Tripod Brazier (篝火) with multi-layer sculptural fire
  function buildBrazier(r, x, y, z, phase = 0) {
    for (let k = 0; k < 3; k++) {
      const a = k * (PI * 2 / 3) + 0.3;
      r.box(x + Math.cos(a) * 0.34, y + 0.38, z + Math.sin(a) * 0.34, 0.10, 0.78, 0.10, IRON, { yaw: -a, pitch: 0.22 });
    }
    r.box(x, y + 0.78, z, 0.88, 0.24, 0.88, IRON);
    r.box(x, y + 0.94, z, 0.96, 0.10, 0.96, '#3c404a');
    r.box(x, y + 0.99, z, 0.68, 0.15, 0.68, '#ff5e14', { emit: 0.78 });
    r.box(x, y + 1.15, z, 0.44, 0.30, 0.44, '#ffae26', { emit: 0.88, yaw: 0.4 });
    r.box(x, y + 1.32, z, 0.24, 0.26, 0.24, '#ffe878', { emit: 0.95, yaw: 0.9 });
    const lamp = addLamp(r, x, y + 1.65, z, 11.5, 0.86, [1.0, 0.62, 0.24]);
    r.fires.push({ x, y: y + 1.04, z, s: 0.80, lamp, phase });
  }

  // Weapon & Bow Rack (刀掛け・槍掛け・和弓)
  function buildWeaponRack(r, x, y, z, yaw = 0, withBows = false) {
    const c = Math.cos(yaw), s = Math.sin(yaw);
    const put = (u, v, n, sx, sy, sz, hex, emit = 0) =>
      r.box(x + u * c + n * s, y + v, z - u * s + n * c, sx, sy, sz, hex, { yaw, emit });
    put(0, 0.08, 0, 1.64, 0.16, 0.48, DARK_TIMBER);
    put(-0.72, 0.98, 0, 0.12, 1.78, 0.14, DARK_TIMBER);
    put( 0.72, 0.98, 0, 0.12, 1.78, 0.14, DARK_TIMBER);
    put(0, 1.66, 0, 1.56, 0.10, 0.12, DARK_TIMBER);
    put(0, 0.92, 0, 1.56, 0.10, 0.12, DARK_TIMBER);
    for (let i = 0; i < 5; i++) {
      const u = -0.52 + i * 0.26;
      put(u, 1.42, 0.04, 0.06, 2.54, 0.06, withBows ? '#3a2214' : '#5a321a');
      if (!withBows) {
        put(u, 2.74, 0.04, 0.09, 0.38, 0.04, '#dde4ec', 0.18);
        put(u, 2.50, 0.04, 0.10, 0.10, 0.10, GOLD_BRIGHT, 0.18);
      } else {
        // Bowstring + quiver arrows
        put(u, 1.42, 0.14, 0.02, 2.38, 0.02, '#efe5cc');
      }
    }
    for (const h of [0.56, 1.18]) {
      put(0, h, 0.20, 1.32, 0.08, 0.08, '#1e1c22');
      put(-0.34, h, 0.20, 0.06, 0.18, 0.18, GOLD_BRIGHT, 0.18);
      put(-0.50, h, 0.20, 0.30, 0.07, 0.07, CRIMSON);
    }
  }

  // Packed Floor-to-Ceiling Wooden Scroll & Book Shelf (大書棚 — 60+ individual books/scrolls per shelf!)
  function buildBookshelf(r, x, y, z, w, h, yaw = 0) {
    const c = Math.cos(yaw), s = Math.sin(yaw);
    const put = (u, v, n, sx, sy, sz, hex, emit = 0) =>
      r.box(x + u * c + n * s, y + v, z - u * s + n * c, sx, sy, sz, hex, { yaw, emit });
    put(0, h * 0.5, -0.22, w, h, 0.12, '#4a2a16');
    put(-w * 0.5 + 0.06, h * 0.5, 0, 0.12, h, 0.58, DARK_TIMBER);
    put( w * 0.5 - 0.06, h * 0.5, 0, 0.12, h, 0.58, DARK_TIMBER);
    const tiers = 6;
    for (let t = 0; t <= tiers; t++) {
      const sy = 0.10 + (t / tiers) * (h - 0.18);
      put(0, sy, 0, w, 0.08, 0.58, BEAM_WOOD);
      if (t < tiers) {
        const books = Math.floor((w - 0.24) / 0.14);
        for (let b = 0; b < books; b++) {
          const u = -w * 0.5 + 0.18 + b * 0.14;
          const bh = 0.26 + hash(t, b, 11) * 0.16;
          put(u, sy + 0.04 + bh * 0.5, 0.06, 0.11, bh, 0.34, pick(BOOK_COLS, t * 5 + b * 3));
        }
      }
    }
  }

  // Masterpiece 12-Panel Golden Pine, Crane & Mt. Fuji Folding Screen (金屏風)
  function buildGoldenPineScreen(r, x0, z0, x1, z1, yBase, height = 2.85, panels = 6) {
    const len = Math.hypot(x1 - x0, z1 - z0);
    const ux = (x1 - x0) / len, uz = (z1 - z0) / len;
    const yaw = Math.atan2(ux, uz);
    const nx = uz, nz = -ux;
    const pw = len / panels;
    for (let p = 0; p < panels; p++) {
      const s = (p + 0.5) * pw;
      const zig = (p % 2 === 0 ? 0.09 : -0.09);
      const px = x0 + ux * s + nx * zig;
      const pz = z0 + uz * s + nz * zig;
      const pYaw = yaw + (p % 2 === 0 ? 0.11 : -0.11);
      r.box(px, yBase + height * 0.5, pz, 0.10, height, pw - 0.02, '#1e1612', { yaw: pYaw });
      r.box(px + nx * 0.03, yBase + height * 0.5, pz + nz * 0.03, 0.08, height - 0.16, pw - 0.14, pick(GOLD_LEAF, p), { yaw: pYaw, emit: 0.20 });
      // Golden cloud bands at top & bottom
      r.box(px + nx * 0.06, yBase + height * 0.86, pz + nz * 0.06, 0.04, 0.24, pw * 0.72, '#fde488', { yaw: pYaw, emit: 0.24 });
      r.box(px + nx * 0.06, yBase + height * 0.14, pz + nz * 0.06, 0.04, 0.18, pw * 0.64, '#f5d268', { yaw: pYaw, emit: 0.18 });
      // Rich voxel-art Japanese Pine, Snow-Capped Mt. Fuji & Cranes!
      if (p === Math.floor(panels / 2)) {
        // Distant Snow-Capped Mt. Fuji silhouette in the center!
        r.box(px + nx * 0.07, yBase + height * 0.44, pz + nz * 0.07, 0.05, 0.52, pw * 0.76, '#4c6c8a', { yaw: pYaw });
        r.box(px + nx * 0.08, yBase + height * 0.62, pz + nz * 0.08, 0.05, 0.28, pw * 0.42, '#faf8f2', { yaw: pYaw, emit: 0.18 });
        // Red Rising Sun above Fuji
        r.box(px + nx * 0.08, yBase + height * 0.78, pz + nz * 0.08, 0.04, 0.24, 0.24, VERMILION, { yaw: pYaw, emit: 0.22 });
      } else if (p % 2 === 0) {
        // Gnarled pine trunk + 3 layered emerald canopies
        r.box(px + nx * 0.07, yBase + height * 0.36, pz + nz * 0.07, 0.05, height * 0.54, 0.18, '#5a381c', { yaw: pYaw });
        r.box(px + nx * 0.08, yBase + height * 0.58, pz + nz * 0.08, 0.06, 0.34, pw * 0.78, '#28562d', { yaw: pYaw });
        r.box(px + nx * 0.09, yBase + height * 0.70, pz + nz * 0.09, 0.06, 0.30, pw * 0.60, '#366e3a', { yaw: pYaw });
        r.box(px + nx * 0.10, yBase + height * 0.80, pz + nz * 0.10, 0.06, 0.20, pw * 0.38, '#468448', { yaw: pYaw });
      } else {
        // Reaching pine branch + pair of white red-crowned cranes
        r.box(px + nx * 0.08, yBase + height * 0.56, pz + nz * 0.08, 0.06, 0.28, pw * 0.72, '#306234', { yaw: pYaw });
        r.box(px + nx * 0.09, yBase + height * 0.32, pz + nz * 0.09, 0.05, 0.24, 0.18, '#fcf9f2', { yaw: pYaw, emit: 0.14 });
        r.box(px + nx * 0.10, yBase + height * 0.44, pz + nz * 0.10, 0.05, 0.07, 0.07, VERMILION, { yaw: pYaw, emit: 0.18 });
      }
    }
  }

  // Imperial Red-Lacquer Feast Table (大饗膳) with Sashimi Boat, Sea Bream, Sake Decanters & Chairs
  function buildFeastTable(r, x, y, z, w = 3.0, d = 1.32, yaw = 0) {
    const c = Math.cos(yaw), s = Math.sin(yaw);
    const put = (u, v, n, sx, sy, sz, hex, emit = 0) =>
      r.box(x + u * c + n * s, y + v, z - u * s + n * c, sx, sy, sz, hex, { yaw, emit });
    put(0, 0.68, 0, w, 0.10, d, CRIMSON);
    put(0, 0.61, 0, w - 0.12, 0.08, d - 0.12, GOLD_DEEP);
    for (const u of [-w * 0.43, w * 0.43]) for (const n of [-d * 0.38, d * 0.38]) {
      put(u, 0.32, n, 0.12, 0.64, 0.12, CRIMSON_DEEP);
    }
    // Central wooden Sashimi Boat (舟盛り) & festive Tai Sea Bream!
    put(0, 0.78, 0, 1.05, 0.12, 0.44, HINOKI[0]);
    put(-0.22, 0.87, 0, 0.28, 0.08, 0.22, '#e86852'); // salmon/tai
    put( 0.14, 0.87, 0, 0.26, 0.08, 0.22, '#f6efe0'); // white fish
    put( 0.38, 0.88, 0, 0.16, 0.12, 0.16, '#48884c'); // shiso garnish
    // Individual lacquer trays, soup bowls & golden sake cups
    for (const u of [-1.05, -0.52, 0.52, 1.05]) {
      for (const n of [-0.36, 0.36]) {
        put(u, 0.76, n, 0.36, 0.06, 0.32, '#241612');
        put(u - 0.08, 0.83, n, 0.14, 0.08, 0.14, CRIMSON);
        put(u + 0.09, 0.82, n, 0.12, 0.06, 0.12, '#f6efe0');
      }
    }
    put(-0.78, 0.90, 0, 0.14, 0.28, 0.14, GOLD_BRIGHT, 0.18);
    put( 0.78, 0.90, 0, 0.14, 0.28, 0.14, GOLD_BRIGHT, 0.18);
    // 4 Carved imperial chairs with gold brocade cushions
    for (const u of [-w * 0.28, w * 0.28]) for (const n of [-d * 0.78, d * 0.78]) {
      put(u, 0.24, n, 0.46, 0.44, 0.46, CRIMSON_DEEP);
      put(u, 0.49, n, 0.42, 0.08, 0.42, GOLD_BRIGHT, 0.12);
      put(u, 0.68, n + (n > 0 ? 0.19 : -0.19), 0.46, 0.44, 0.08, CRIMSON);
    }
  }

  // Standing Paper Andon Lantern (行灯)
  function buildAndonLamp(r, x, y, z, scale = 1.0) {
    r.box(x, y + 0.05, z, 0.44 * scale, 0.10, 0.44 * scale, DARK_TIMBER);
    for (const dx of [-0.16, 0.16]) for (const dz of [-0.16, 0.16]) {
      r.box(x + dx * scale, y + 0.56 * scale, z + dz * scale, 0.05, 1.04 * scale, 0.05, DARK_TIMBER);
    }
    r.box(x, y + 0.66 * scale, z, 0.34 * scale, 0.64 * scale, 0.34 * scale, '#ffe5a0', { emit: 0.80 });
    r.box(x, y + 1.08 * scale, z, 0.44 * scale, 0.08, 0.44 * scale, DARK_TIMBER);
    addLamp(r, x, y + 0.85 * scale, z, 11.0, 0.65, [1.0, 0.78, 0.42]);
  }

  // Sculpted Standing Golden Harp (竪琴)
  function buildGoldenHarp(r, x, y, z, yaw = 0) {
    const c = Math.cos(yaw), s = Math.sin(yaw);
    const put = (u, v, n, sx, sy, sz, hex, emit = 0, roll = 0) =>
      r.box(x + u * c + n * s, y + v, z - u * s + n * c, sx, sy, sz, hex, { yaw, roll, emit });
    put(0, 0.10, 0, 0.90, 0.18, 0.44, '#5c341a');
    put(-0.36, 0.98, 0, 0.12, 1.78, 0.16, GOLD_DEEP);
    put( 0.25, 0.80, 0, 0.14, 1.52, 0.20, '#784220', 0, 0.26);
    put(-0.04, 1.70, 0, 0.86, 0.14, 0.16, GOLD_BRIGHT, 0.18, -0.28);
    for (let i = 0; i < 8; i++) {
      const u = -0.26 + i * 0.078;
      const sh = 1.48 - i * 0.10;
      put(u, 0.20 + sh * 0.5, 0, 0.022, sh, 0.022, '#fce696', 0.26);
    }
  }

  // 13-String Japanese Koto (箏) on lacquer trestles
  function buildKoto(r, x, y, z, yaw = 0) {
    const c = Math.cos(yaw), s = Math.sin(yaw);
    const put = (u, v, n, sx, sy, sz, hex, emit = 0) =>
      r.box(x + u * c + n * s, y + v, z - u * s + n * c, sx, sy, sz, hex, { yaw, emit });
    put(-0.85, 0.18, 0, 0.16, 0.34, 0.42, DARK_TIMBER);
    put( 0.85, 0.18, 0, 0.16, 0.34, 0.42, DARK_TIMBER);
    put(0, 0.36, 0, 2.15, 0.14, 0.38, '#a86c3c');
    put(0, 0.44, 0, 2.02, 0.04, 0.30, '#c88c54');
    // Ivory ji bridges (琴柱) & strings
    for (let i = 0; i < 7; i++) {
      const u = -0.68 + i * 0.22;
      put(u, 0.49, (i - 3) * 0.03, 0.04, 0.09, 0.05, '#fbf6e8');
    }
    for (let sIdx = -2; sIdx <= 2; sIdx++) {
      put(0, 0.51, sIdx * 0.055, 1.94, 0.018, 0.018, '#f8e6b4', 0.16);
    }
  }

  // Kimono Display Rack (衣桁) draped with vibrant brocade Uchikake robe!
  function buildKimonoRack(r, x, y, z, yaw = 0) {
    const c = Math.cos(yaw), s = Math.sin(yaw);
    const put = (u, v, n, sx, sy, sz, hex, emit = 0) =>
      r.box(x + u * c + n * s, y + v, z - u * s + n * c, sx, sy, sz, hex, { yaw, emit });
    put(-0.92, 0.08, 0, 0.18, 0.14, 0.56, DARK_TIMBER);
    put( 0.92, 0.08, 0, 0.18, 0.14, 0.56, DARK_TIMBER);
    put(-0.92, 1.05, 0, 0.10, 1.92, 0.10, DARK_TIMBER);
    put( 0.92, 1.05, 0, 0.10, 1.92, 0.10, DARK_TIMBER);
    put(0, 1.96, 0, 2.26, 0.10, 0.10, DARK_TIMBER);
    put(-1.12, 1.96, 0, 0.14, 0.14, 0.14, GOLD_BRIGHT, 0.20);
    put( 1.12, 1.96, 0, 0.14, 0.14, 0.14, GOLD_BRIGHT, 0.20);
    // Draped brocade kimono body & sleeves
    put(0, 1.12, 0.02, 0.88, 1.62, 0.14, CRIMSON);
    put(-0.68, 1.48, 0.02, 0.52, 0.88, 0.14, CRIMSON);
    put( 0.68, 1.48, 0.02, 0.52, 0.88, 0.14, CRIMSON);
    // Gold & teal floral brocade bands on kimono
    put(0, 0.56, 0.05, 0.86, 0.34, 0.12, GOLD_BRIGHT, 0.18);
    put(0, 1.18, 0.06, 0.90, 0.24, 0.13, '#2d7a74');
    put(-0.68, 1.20, 0.05, 0.48, 0.22, 0.12, GOLD_BRIGHT, 0.16);
    put( 0.68, 1.20, 0.05, 0.48, 0.22, 0.12, GOLD_BRIGHT, 0.16);
  }

  // Ultra-Lush 140-Voxel Blooming Indoor Sakura Tree with Hanging Tanzaku & Mini Lanterns!
  function buildIndoorSakura(r, x, y, z) {
    r.box(x, y + 0.28, z, 1.08, 0.56, 1.08, '#384856');
    r.box(x, y + 0.58, z, 0.92, 0.08, 0.92, '#527c42');
    // Sculpted gnarled branching cherry trunk
    r.box(x, y + 1.18, z, 0.30, 1.32, 0.30, '#4c3024');
    r.box(x - 0.32, y + 1.88, z + 0.14, 0.22, 0.96, 0.22, '#4c3024', { roll: 0.46 });
    r.box(x + 0.36, y + 1.92, z - 0.08, 0.20, 0.92, 0.20, '#4c3024', { roll: -0.48 });
    r.box(x + 0.08, y + 2.02, z + 0.34, 0.18, 0.86, 0.18, '#4c3024', { pitch: 0.45 });
    r.box(x - 0.24, y + 2.10, z - 0.26, 0.16, 0.74, 0.16, '#4c3024', { pitch: -0.40, roll: 0.25 });
    // 135 multi-tone sakura blossom micro-voxels!
    for (let i = 0; i < 135; i++) {
      const a = hash(i, 1, 9) * PI * 2;
      const rad = 0.18 + Math.pow(hash(i, 2, 9), 0.68) * 1.85;
      const by = y + 2.10 + (hash(i, 3, 9) - 0.35) * 1.28;
      const bx = x + Math.cos(a) * rad;
      const bz = z + Math.sin(a) * rad * 0.90;
      const s = 0.22 + hash(i, 4, 9) * 0.20;
      r.box(bx, by, bz, s, s * 0.82, s, pick(SAKURA_COLS, i), { emit: 0.16 });
    }
    // Delicate hanging poetry tanzaku strips & glowing mini lanterns!
    for (const [ox, oz, col] of [[-1.1, 0.5, '#ffde78'], [1.15, 0.3, '#ff9ab6'], [0.2, 1.15, '#9ce0ff'], [-0.6, 1.0, '#ffde78']]) {
      r.box(x + ox, y + 1.62, z + oz, 0.08, 0.34, 0.03, col, { emit: 0.32 });
    }
    for (const [ox, oz] of [[-0.85, 0.72], [0.88, 0.52]]) {
      r.box(x + ox, y + 1.72, z + oz, 0.20, 0.26, 0.20, '#ffcf74', { emit: 0.82 });
    }
    // 28 fallen pink petals scattered softly on the tatami
    for (let i = 0; i < 28; i++) {
      const px = x + (hash(i, 8, 2) - 0.5) * 3.4;
      const pz = z + (hash(i, 9, 2) - 0.15) * 3.0;
      r.box(px, y + 0.06, pz, 0.11, 0.02, 0.09, pick(SAKURA_COLS, i), { yaw: hash(i, 5, 1) * 3 });
    }
  }

  // High-Craft 10-Step Curved Dark-Tiled Wing Roof Eave with Wooden Rafters & White Nokimarugawara Caps!
  function buildWingRoofEave(r, cx, cz, w, d, yBase, slopeDir = 'west') {
    const steps = 10;
    for (let k = 0; k < steps; k++) {
      const t = k / (steps - 1);
      const ry = yBase + t * t * 1.38 + t * 0.42;
      if (slopeDir === 'west') {
        const px = cx - w * 0.5 + t * w;
        const sw = (w / steps) * 1.28;
        r.box(px, ry, cz, sw, 0.16, d + (1 - t) * 0.56, pick(TILE_DARK, k));
        const ribs = Math.max(8, Math.round(d / 0.44));
        for (let i = 0; i < ribs; i++) {
          const rz = cz - d * 0.5 + (i + 0.5) * (d / ribs);
          r.box(px, ry + 0.09, rz, sw * 0.96, 0.08, 0.12, '#222730');
          if (k === 0) {
            // White circular eave-end tile cap (軒丸瓦) + visible wooden rafter underneath!
            r.box(px - sw * 0.52, ry + 0.06, rz, 0.08, 0.11, 0.11, '#ece6d6');
            r.box(px + 0.14, ry - 0.14, rz, 0.55, 0.08, 0.08, BEAM_WOOD);
          }
        }
      } else if (slopeDir === 'north') {
        const pz = cz - d * 0.5 + t * d;
        const sd = (d / steps) * 1.28;
        r.box(cx, ry, pz, w + (1 - t) * 0.56, 0.16, sd, pick(TILE_DARK, k));
        const ribs = Math.max(8, Math.round(w / 0.44));
        for (let i = 0; i < ribs; i++) {
          const rx = cx - w * 0.5 + (i + 0.5) * (w / ribs);
          r.box(rx, ry + 0.09, pz, 0.12, 0.08, sd * 0.96, '#222730');
          if (k === 0) {
            r.box(rx, ry + 0.06, pz - sd * 0.52, 0.11, 0.11, 0.08, '#ece6d6');
            r.box(rx, ry - 0.14, pz + 0.14, 0.08, 0.08, 0.55, BEAM_WOOD);
          }
        }
      }
    }
    // Decorative Ridge Beam + Golden End Finials
    if (slopeDir === 'west') {
      r.box(cx + w * 0.46, yBase + 1.88, cz, 0.34, 0.28, d + 0.24, '#1e222a');
      r.box(cx + w * 0.46, yBase + 1.94, cz - d * 0.52, 0.38, 0.34, 0.22, GOLD_DEEP);
      r.box(cx + w * 0.46, yBase + 1.94, cz + d * 0.52, 0.38, 0.34, 0.22, GOLD_DEEP);
    } else {
      r.box(cx, yBase + 1.88, cz + d * 0.46, w + 0.24, 0.28, 0.34, '#1e222a');
      r.box(cx - w * 0.52, yBase + 1.94, cz + d * 0.46, 0.22, 0.34, 0.38, GOLD_DEEP);
      r.box(cx + w * 0.52, yBase + 1.94, cz + d * 0.46, 0.22, 0.34, 0.38, GOLD_DEEP);
    }
  }

  // Hyper-Detailed Sculpted Golden Shachihoko (金鯱 — ~55 voxels each!)
  function buildGoldenShachihoko(r, x, y, z, flipX = 1) {
    r.box(x, y + 0.18, z, 0.78, 0.36, 0.70, '#242932');
    r.box(x, y + 0.40, z, 0.66, 0.14, 0.60, GOLD_DEEP);
    // Sculpted dragon-carp head, open jaw, whisker barbels & glowing eyes
    r.box(x + flipX * 0.16, y + 0.66, z, 0.60, 0.48, 0.50, GOLD_BRIGHT, { emit: 0.30 });
    r.box(x + flipX * 0.38, y + 0.54, z, 0.30, 0.18, 0.40, GOLD_DEEP);
    r.box(x + flipX * 0.36, y + 0.78, z, 0.28, 0.14, 0.42, GOLD_BRIGHT, { emit: 0.28 });
    r.box(x + flipX * 0.26, y + 0.84, z + 0.25, 0.10, 0.10, 0.08, '#ffffff', { emit: 0.5 });
    r.box(x + flipX * 0.26, y + 0.84, z - 0.25, 0.10, 0.10, 0.08, '#ffffff', { emit: 0.5 });
    // Sweeping pectoral side fins
    r.box(x + flipX * 0.06, y + 0.82, z + 0.34, 0.34, 0.14, 0.24, GOLD_BRIGHT, { emit: 0.28, pitch: 0.35 });
    r.box(x + flipX * 0.06, y + 0.82, z - 0.34, 0.34, 0.14, 0.24, GOLD_BRIGHT, { emit: 0.28, pitch: -0.35 });
    // 10-segment gracefully arched scaled body with spiny dorsal crest!
    const segs = [
      [-0.06, 0.94, 0.48, 0.34, 0.44],
      [-0.15, 1.18, 0.44, 0.34, 0.40],
      [-0.22, 1.44, 0.40, 0.34, 0.36],
      [-0.20, 1.70, 0.36, 0.32, 0.32],
      [-0.10, 1.94, 0.32, 0.30, 0.28],
      [ 0.04, 2.16, 0.28, 0.28, 0.24],
      [ 0.18, 2.36, 0.24, 0.26, 0.22],
      [ 0.28, 2.54, 0.20, 0.24, 0.18],
    ];
    for (let i = 0; i < segs.length; i++) {
      const [ox, oy, sx, sy, sz] = segs[i];
      r.box(x + flipX * ox, y + oy, z, sx, sy, sz, pick(GOLD_LEAF, i), { emit: 0.28 });
      // Individual sculpted scale ridge & spiny dorsal fin
      r.box(x + flipX * (ox - 0.22), y + oy + 0.04, z, 0.18, 0.16, 0.10, GOLD_BRIGHT, { emit: 0.34 });
      r.box(x + flipX * (ox + 0.14), y + oy, z + sz * 0.48, 0.14, 0.12, 0.06, GOLD_DEEP);
      r.box(x + flipX * (ox + 0.14), y + oy, z - sz * 0.48, 0.14, 0.12, 0.06, GOLD_DEEP);
    }
    // Majestic 3-blade flared golden tail fan at the apex!
    r.box(x + flipX * 0.40, y + 2.74, z, 0.56, 0.34, 0.16, GOLD_BRIGHT, { emit: 0.36, roll: -flipX * 0.30 });
    r.box(x + flipX * 0.12, y + 2.82, z, 0.42, 0.28, 0.14, '#ffe47c', { emit: 0.38, roll: flipX * 0.28 });
    r.box(x + flipX * 0.28, y + 2.94, z, 0.26, 0.26, 0.12, '#fff0a4', { emit: 0.40 });
  }

  // =========================================================================
  // MAIN 5-STORY STEPPED-BACK CASTLE KEEP BUILDER (~10,000+ microBoxes!)
  // =========================================================================
  function build(building) {
    const W = 13.0, D = 13.0, H_TOTAL = 29.2;
    const title = 'ひだまり城・五層大天守';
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

    const Y1 = 0.0, Y2 = 4.4, Y3 = 8.8, Y4 = 13.4, Y5 = 17.6, Y_ROOF = 21.6;

    // -----------------------------------------------------------------------
    // 1F: STONE ISHIGAKI BASE, TREASURE VAULT, GRAND STAIRS & ARMORY COURTYARD
    // -----------------------------------------------------------------------
    buildFlagstones(room, -12.0, 12.0, -12.0, 12.0, Y1);
    room.box(0, Y1 - 0.36, 0, 24.4, 0.32, 24.4, '#54514a');

    // Dressed Ashlar Castle Stone Walls (石垣)
    buildIshigakiWall(room, -11.8,  1.4, -11.8, 11.8, Y1, Y2, 0.84, -0.34, 0);
    buildIshigakiWall(room,  -3.4,  3.2,  -3.4, 11.8, Y1, Y2, 0.80, 0, 0);
    buildIshigakiWall(room, -11.8,  2.2,   1.4,  2.2, Y1, Y2, 0.82, 0, 0);
    buildIshigakiWall(room,   2.4, -11.8,  2.4,  2.2, Y1, Y2, 0.82, 0, 0);
    buildIshigakiWall(room,   2.4, -11.8, 11.8, -11.8, Y1, Y2, 0.84, 0, -0.34);
    buildIshigakiWall(room,  11.6, -11.8, 11.6, -2.0, Y1, Y2, 0.86, 0.34, 0);
    // Solid dressed stone backing core under back-left upper tiers
    room.box(-4.8, Y1 + 2.15, -4.8, 14.2, 4.3, 14.2, '#625f58');

    // Left Recessed Stone Treasure Vault (宝物蔵 — packed with gold, silk bales & porcelain!)
    for (let z = 3.2; z <= 11.2; z += 1.6) {
      room.box(-7.6, Y2 - 0.22, z, 7.8, 0.28, 0.30, DARK_TIMBER);
    }
    buildTreasureChest(room, -10.0, Y1 + 0.04, 10.2, 0.10, false);
    buildTreasureChest(room,  -8.4, Y1 + 0.04,  9.6, 0.06, true);
    buildTreasureChest(room,  -6.8, Y1 + 0.04,  8.8, -0.08, true);
    buildTreasureChest(room,  -9.6, Y1 + 0.04,  6.2, 0.14, false);
    // Back vault treasure rack packed with porcelain jars & colorful silk bales (反物)
    room.box(-7.6, Y1 + 1.35, 3.3, 6.8, 0.12, 0.82, BEAM_WOOD);
    room.box(-7.6, Y1 + 2.45, 3.3, 6.8, 0.12, 0.82, BEAM_WOOD);
    for (let i = 0; i < 8; i++) {
      const tx = -10.4 + i * 0.80;
      room.box(tx, Y1 + 1.72, 3.3, 0.44, 0.56, 0.44, pick(PORCELAIN, i));
      room.box(tx, Y1 + 2.04, 3.3, 0.24, 0.14, 0.24, pick(PORCELAIN, i));
      room.box(tx, Y1 + 2.74, 3.3, 0.58, 0.38, 0.52, pick(SILK_BALES, i));
    }
    // Coin-counting table overflowing with glittering gold bars & scattered koban coins
    room.box(-5.2, Y1 + 0.46, 10.0, 1.60, 0.12, 1.12, WOOD_WARM[0]);
    for (const dx of [-0.66, 0.66]) for (const dz of [-0.42, 0.42]) {
      room.box(-5.2 + dx, Y1 + 0.22, 10.0 + dz, 0.12, 0.44, 0.12, DARK_TIMBER);
    }
    for (let i = 0; i < 28; i++) {
      const gx = -5.2 + (hash(i, 1, 3) - 0.5) * 1.36;
      const gz = 10.0 + (hash(i, 2, 3) - 0.5) * 0.88;
      const gh = 0.54 + hash(i, 3, 3) * 0.32;
      room.box(gx, Y1 + gh, gz, 0.18, 0.12, 0.16, pick(GOLD_LEAF, i), { emit: 0.30 });
    }
    addLamp(room, -7.4, Y1 + 2.8, 8.2, 13.0, 0.94, [1.0, 0.80, 0.40]);

    // Central Grand Wide Hinoki Staircase with Crimson Runner Carpet & Vermilion-Gold Balustrades!
    const stairSteps = 20;
    const stX = 1.4, stW = 3.4;
    for (let i = 0; i < stairSteps; i++) {
      const t = i / (stairSteps - 1);
      const sy = Y1 + 0.12 + t * (Y2 - 0.14);
      const sz = 9.0 - t * 5.8;
      room.box(stX, sy, sz, stW, 0.22, 0.42, pick(HINOKI, i));
      room.box(stX, sy + 0.12, sz, stW * 0.56, 0.04, 0.44, CRIMSON); // crimson runner carpet!
      room.box(stX, sy + 0.12, sz + 0.18, stW * 0.58, 0.04, 0.05, GOLD_BRIGHT, { emit: 0.18 }); // brass stair rod!
      room.box(stX, (Y1 + sy) * 0.5, sz, stW - 0.24, Math.max(0.16, sy - Y1), 0.32, '#6a4224');
    }
    for (const side of [-1, 1]) {
      const rx = stX + side * (stW * 0.5 + 0.12);
      room.box(rx, Y1 + 2.25, 6.1, 0.22, 0.34, 7.4, DARK_TIMBER, { pitch: 0.64 });
      room.box(rx, Y1 + 3.06, 6.1, 0.15, 0.15, 7.4, VERMILION, { pitch: 0.64 });
      room.box(rx, Y1 + 0.72, 9.2, 0.26, 1.42, 0.26, DARK_TIMBER);
      room.box(rx, Y1 + 1.50, 9.2, 0.30, 0.20, 0.30, GOLD_BRIGHT, { emit: 0.22 }); // golden giboshi!
    }

    // 6 Ultra-Detailed Samurai Yoroi Armours (each with distinct helmet crests!)
    buildSamuraiArmour(room, -2.2, Y1 + 0.04, 9.6, 0.35, CRIMSON, 0);
    buildSamuraiArmour(room, -1.3, Y1 + 0.04, 7.4, 0.35, INDIGO, 1);
    buildSamuraiArmour(room, -1.3, Y1 + 0.04, 5.2, 0.45, '#b86e24', 2);
    buildSamuraiArmour(room,  4.4, Y1 + 0.04, 5.4, 0.40, CRIMSON, 1);
    buildSamuraiArmour(room,  6.4, Y1 + 0.04, 4.4, 0.20, '#2a5a42', 0);
    buildSamuraiArmour(room,  8.4, Y1 + 0.04, 3.6, 0.10, INDIGO, 2);

    // Ceremonial War Taiko Drum + Open Gold Chest + Weapon & Bow Racks in Front-Right Armory Courtyard!
    buildWarTaiko(room, 8.8, Y1 + 0.04, 8.4, -0.72);
    buildTreasureChest(room, 4.2, Y1 + 0.04, 7.6, 0.55, true);
    buildWeaponRack(room, 10.2, Y1 + 0.04, 2.2, -0.35, false);
    buildWeaponRack(room,  6.2, Y1 + 0.04, -1.4, 0.15, true);
    buildWeaponRack(room,  9.2, Y1 + 0.04, -1.2, 0.05, false);

    // Stone Garden Lanterns (石灯籠) & Stone Water Basin (手水鉢) framing the Courtyard!
    buildStoneLantern(room, -2.4, Y1 + 0.04, 11.2);
    buildStoneLantern(room, 11.0, Y1 + 0.04, 10.8);
    // Stone Water Basin with crystal water & bamboo ladle
    room.box(10.8, Y1 + 0.40, 6.2, 1.15, 0.72, 1.15, STONE_ASHLAR[1]);
    room.box(10.8, Y1 + 0.74, 6.2, 0.84, 0.10, 0.84, '#4ca4bc', { emit: 0.20 });
    room.box(10.8, Y1 + 0.82, 6.2, 0.08, 0.06, 0.96, '#849a4c', { yaw: 0.4 });

    // 4 Blazing Iron Braziers (篝火) lighting the 1F Courtyard!
    buildBrazier(room, -1.0, Y1 + 0.04, 10.6, 0.0);
    buildBrazier(room,  4.2, Y1 + 0.04, 10.4, 1.6);
    buildBrazier(room,  6.8, Y1 + 0.04,  8.4, 3.1);
    buildBrazier(room, 10.4, Y1 + 0.04,  4.4, 4.7);

    // -----------------------------------------------------------------------
    // 2F: LEFT WAR-MAP & GRAND LIBRARY / CENTER ATRIUM / RIGHT GAGAKU VERANDA
    // -----------------------------------------------------------------------
    buildTatamiZone(room, -11.8, -1.6, 1.4, 11.8, Y2, 5, 5, true);
    buildTimberWall(room, -11.7, 1.4, -11.7, 11.7, Y2, Y3, { bays: 4, layer: 'west' });

    // 3 Hanging Clan Banners with crisp pixel-art family crests (家紋旗)!
    const bannerSpecs = [
      { z: 9.6, col: INDIGO, accent: '#f8f4e8', motif: 'diamond' },
      { z: 6.8, col: '#5c724a', accent: '#24201a', motif: 'scroll' },
      { z: 4.0, col: CRIMSON, accent: GOLD_BRIGHT, motif: 'circle' }
    ];
    for (const b of bannerSpecs) {
      room.box(-11.42, Y2 + 2.35, b.z, 0.08, 2.45, 1.32, b.col, { layer: 'west' });
      room.box(-11.38, Y2 + 3.60, b.z, 0.14, 0.12, 1.54, DARK_TIMBER, { layer: 'west' });
      room.box(-11.38, Y2 + 1.12, b.z, 0.12, 0.10, 1.44, GOLD_DEEP, { layer: 'west' });
      room.box(-11.38, Y2 + 3.60, b.z - 0.78, 0.16, 0.16, 0.16, GOLD_BRIGHT, { layer: 'west', emit: 0.20 });
      room.box(-11.38, Y2 + 3.60, b.z + 0.78, 0.16, 0.16, 0.16, GOLD_BRIGHT, { layer: 'west', emit: 0.20 });
      if (b.motif === 'diamond') {
        for (const [dy, dz] of [[0.24, 0], [-0.24, 0], [0, 0.22], [0, -0.22]]) {
          room.box(-11.35, Y2 + 2.52 + dy, b.z + dz, 0.06, 0.20, 0.20, b.accent, { layer: 'west', emit: 0.14 });
        }
      } else if (b.motif === 'scroll') {
        room.box(-11.36, Y2 + 2.42, b.z, 0.06, 1.80, 0.86, '#efe6cc', { layer: 'west' });
        for (let k = 0; k < 4; k++) {
          room.box(-11.32, Y2 + 2.95 - k * 0.36, b.z, 0.05, 0.18, 0.42, b.accent, { layer: 'west' });
        }
      } else {
        room.box(-11.35, Y2 + 2.52, b.z, 0.06, 0.64, 0.64, b.accent, { layer: 'west', emit: 0.20 });
        room.box(-11.32, Y2 + 2.52, b.z, 0.06, 0.32, 0.32, b.col, { layer: 'west' });
      }
    }

    // 3 Towering Packed Bookshelves (180+ individual books & scroll cubbies!)
    buildBookshelf(room, -9.6, Y2 + 0.04, 1.9, 2.35, 3.72, 0);
    buildBookshelf(room, -6.9, Y2 + 0.04, 1.9, 2.35, 3.72, 0);
    buildBookshelf(room, -4.2, Y2 + 0.04, 1.9, 2.35, 3.72, 0);

    // Centerpiece 3-Island Miniature Archipelago War-Map Table (本島＋京都島＋雪見島 立体地図!)
    const mapX = -6.8, mapZ = 7.4;
    room.box(mapX, Y2 + 0.58, mapZ, 4.40, 0.18, 3.30, DARK_TIMBER);
    room.box(mapX, Y2 + 0.58, mapZ, 4.48, 0.08, 3.38, GOLD_DEEP);
    for (const dx of [-1.88, 1.88]) for (const dz of [-1.34, 1.34]) {
      room.box(mapX + dx, Y2 + 0.28, mapZ + dz, 0.24, 0.56, 0.24, DARK_TIMBER);
    }
    // Turquoise sea base
    room.box(mapX, Y2 + 0.72, mapZ, 4.04, 0.10, 2.94, '#3c98ae', { emit: 0.14 });
    // Mini Main Island (center) + Castle Keep
    room.box(mapX - 0.1, Y2 + 0.84, mapZ + 0.1, 1.95, 0.16, 1.48, '#6ca652');
    room.box(mapX - 0.1, Y2 + 0.98, mapZ + 0.05, 1.24, 0.16, 0.92, '#82ba62');
    room.box(mapX - 0.1, Y2 + 1.20, mapZ + 0.05, 0.34, 0.30, 0.34, PLASTER);
    room.box(mapX - 0.1, Y2 + 1.40, mapZ + 0.05, 0.44, 0.12, 0.44, '#323842');
    room.box(mapX - 0.1, Y2 + 1.50, mapZ + 0.05, 0.16, 0.10, 0.16, GOLD_BRIGHT, { emit: 0.34 });
    // Mini Kyoto Sakura Island (left-back) with pink cherry canopy & tiny red torii!
    room.box(mapX - 1.35, Y2 + 0.82, mapZ - 0.78, 0.96, 0.14, 0.84, '#72a858');
    room.box(mapX - 1.35, Y2 + 0.96, mapZ - 0.78, 0.56, 0.22, 0.48, SAKURA_COLS[0], { emit: 0.16 });
    room.box(mapX - 1.05, Y2 + 0.94, mapZ - 0.62, 0.16, 0.20, 0.06, VERMILION);
    // Mini Snow Onsen Island (right-front) with snow dome & tiny Aburaya!
    room.box(mapX + 1.28, Y2 + 0.82, mapZ + 0.68, 1.06, 0.16, 0.92, '#edf4fc', { emit: 0.10 });
    room.box(mapX + 1.28, Y2 + 1.02, mapZ + 0.68, 0.32, 0.26, 0.28, VERMILION);
    room.box(mapX + 1.28, Y2 + 1.18, mapZ + 0.68, 0.42, 0.10, 0.38, '#f4f8ff');
    // Tiny strategy troop flags & miniature ship!
    for (const [ox, oz, col] of [[-1.1, 0.7, CRIMSON], [0.95, -0.6, INDIGO], [0.6, 0.8, CRIMSON], [-0.9, -0.5, INDIGO], [0.1, -0.95, GOLD_BRIGHT]]) {
      room.box(mapX + ox, Y2 + 0.94, mapZ + oz, 0.06, 0.36, 0.06, '#e8dcc0');
      room.box(mapX + ox + 0.10, Y2 + 1.08, mapZ + oz, 0.20, 0.14, 0.05, col, { emit: 0.20 });
    }
    for (const [zx, zz] of [[mapX - 2.75, mapZ], [mapX + 2.75, mapZ], [mapX, mapZ - 2.2], [mapX, mapZ + 2.2]]) {
      room.box(zx, Y2 + 0.08, zz, 0.86, 0.10, 0.86, '#6e5c3e');
      room.box(zx, Y2 + 0.14, zz, 0.68, 0.05, 0.68, '#c2a464');
    }
    addPerson(room, mapX - 2.6, Y2 + 0.12, mapZ, 1.5, 'strategist', INDIGO, GOLD_BRIGHT, 'idle', 4);
    addPerson(room, mapX, Y2 + 0.12, mapZ - 2.1, 0.0, 'general', CRIMSON, GOLD_BRIGHT, 'idle', 8);
    addLamp(room, -6.8, Y2 + 3.4, 7.2, 15.0, 0.84, [1.0, 0.84, 0.56]);
    buildWingRoofEave(room, -12.1, 6.6, 2.3, 11.4, Y3 - 0.14, 'west');

    // 2F Central Atrium: Kumiko Shoji, Jizaikagi Sunken Hearth & Tea Chest
    buildTatamiZone(room, -1.6, 6.2, -1.6, 5.4, Y2, 4, 4, false);
    buildShojiScreen(room, -1.52, Y2 + 0.04, 3.6, 2.8, 3.6, PI * 0.5);
    room.box(-1.55, Y2 + 2.1, 5.1, 0.24, 4.2, 0.24, DARK_TIMBER);
    room.box( 5.85, Y2 + 2.1, 3.6, 0.24, 4.2, 0.24, DARK_TIMBER);
    // Sunken glowing hearth with hanging Jizaikagi pot hook from ceiling!
    room.box(2.8, Y2 + 0.10, 0.8, 1.72, 0.18, 1.72, DARK_TIMBER);
    room.box(2.8, Y2 + 0.16, 0.8, 1.22, 0.10, 1.22, '#a8a090');
    room.box(2.8, Y2 + 0.22, 0.8, 0.58, 0.12, 0.58, '#ff6818', { emit: 0.72 });
    room.box(2.8, Y2 + 0.54, 0.8, 0.46, 0.36, 0.46, IRON);
    room.box(2.8, Y2 + 2.35, 0.8, 0.07, 3.30, 0.07, DARK_TIMBER); // jizaikagi rod
    room.box(2.96, Y2 + 1.65, 0.8, 0.32, 0.18, 0.10, GOLD_DEEP); // carved wooden fish hook
    room.steam.push({ x: 2.8, y: Y2 + 0.84, z: 0.8, spread: 0.26, count: 6 });
    buildAndonLamp(room, -0.4, Y2 + 0.04, 0.2, 1.1);
    addPerson(room, 1.0, Y2 + 0.06, 1.6, 0.6, 'guard', '#364a64', '#c89e48', 'idle', 7);

    // 2F Right Wing: Imperial Gagaku Music & Bonsai Veranda (x = +2.4..+11.8, z = -11.8..-1.6)
    buildTatamiZone(room, 2.4, 11.8, -11.8, -1.6, Y2, 5, 5, true);
    buildTimberWall(room, 2.4, -11.7, 11.7, -11.7, Y2, Y3, { bays: 4, layer: 'north' });
    // Circular Kumiko window on back wall
    room.box(9.8, Y2 + 2.2, -11.55, 1.62, 1.62, 0.14, DARK_TIMBER, { layer: 'north' });
    room.box(9.8, Y2 + 2.2, -11.48, 1.32, 1.32, 0.12, '#ffeab8', { layer: 'north', emit: 0.52 });
    room.box(9.8, Y2 + 2.2, -11.44, 1.30, 0.06, 0.06, '#7a4c28', { layer: 'north' });
    room.box(9.8, Y2 + 2.2, -11.44, 0.06, 1.30, 0.06, '#7a4c28', { layer: 'north' });
    // Complete Gagaku Court Music Ensemble: Golden Harp + 13-String Koto + Flame Taiko + Bonsai!
    buildGoldenHarp(room, 9.8, Y2 + 0.04, -8.8, -0.65);
    buildKoto(room, 6.2, Y2 + 0.04, -8.2, 0.22);
    buildWarTaiko(room, 10.2, Y2 + 0.04, -5.6, -1.25);
    // Bonsai Pine Display on carved stand
    room.box(4.6, Y2 + 0.42, -9.8, 1.12, 0.78, 0.86, DARK_TIMBER);
    room.box(4.6, Y2 + 0.90, -9.8, 0.68, 0.22, 0.54, '#425668');
    room.box(4.6, Y2 + 1.24, -9.8, 0.16, 0.48, 0.16, '#583824', { roll: 0.28 });
    room.box(4.36, Y2 + 1.48, -9.8, 0.64, 0.22, 0.48, '#2d6234');
    room.box(4.78, Y2 + 1.62, -9.7, 0.52, 0.20, 0.42, '#3a7840');
    // Red-lacquer Tea Ceremony Table + Matcha Bowl + Silk Cushions
    room.box(7.2, Y2 + 0.30, -4.4, 1.86, 0.10, 1.22, CRIMSON);
    for (const dx of [-0.76, 0.76]) for (const dz of [-0.46, 0.46]) {
      room.box(7.2 + dx, Y2 + 0.15, -4.4 + dz, 0.10, 0.28, 0.10, CRIMSON_DEEP);
    }
    room.box(7.2, Y2 + 0.42, -4.4, 0.28, 0.20, 0.28, '#265040');
    room.box(6.7, Y2 + 0.39, -4.4, 0.22, 0.12, 0.22, '#f6ebd2');
    room.box(7.7, Y2 + 0.39, -4.4, 0.22, 0.12, 0.22, '#e87892');
    for (const [zx, zz] of [[5.6, -4.4], [8.8, -4.4], [7.2, -3.0]]) {
      room.box(zx, Y2 + 0.09, zz, 0.88, 0.12, 0.88, CRIMSON);
      room.box(zx, Y2 + 0.16, zz, 0.66, 0.05, 0.66, GOLD_DEEP);
    }
    // Vermilion & Gold Veranda Railing along outer right edge (x = +11.6)
    for (let z = -11.2; z <= -2.0; z += 1.15) {
      room.box(11.62, Y2 + 0.46, z, 0.10, 0.84, 0.10, VERMILION);
    }
    room.box(11.62, Y2 + 0.86, -6.6, 0.14, 0.12, 9.6, VERMILION);
    room.box(11.62, Y2 + 0.96, -2.0, 0.20, 0.16, 0.20, GOLD_BRIGHT, { emit: 0.20 });
    addPerson(room, 6.2, Y2 + 0.08, -7.0, 0.4, 'musician', '#7a3478', GOLD_BRIGHT, 'idle', 11);
    addLamp(room, 8.2, Y2 + 3.4, -6.2, 15.0, 0.84, [1.0, 0.84, 0.56]);
    buildWingRoofEave(room, 7.1, -12.1, 11.2, 2.3, Y3 - 0.14, 'north');

    // -----------------------------------------------------------------------
    // 3F: SHOGUN GRAND AUDIENCE HALL (将軍大広間・上段の間) — OPULENT PALACE!
    // -----------------------------------------------------------------------
    buildTatamiZone(room, -8.8, 6.2, -8.8, 3.4, Y3, 8, 6, true);
    buildTimberWall(room, -8.7, -8.7, -8.7, 3.4, Y3, Y4, { bays: 5, layer: 'west', goldTop: true });
    buildTimberWall(room, -8.7, -8.7,  6.2, -8.7, Y3, Y4, { bays: 6, layer: 'north', goldTop: true });

    // Raised Shogun Dais (上段の間) with Golden-Tasseled Canopy Curtain (御簾) & Ikebana Vases!
    room.box(1.8, Y3 + 0.24, -5.8, 6.2, 0.48, 5.4, HINOKI[0]);
    room.box(1.8, Y3 + 0.50, -5.8, 6.0, 0.08, 5.2, TATAMI[1]);
    room.box(1.8, Y3 + 0.14, -2.9, 4.4, 0.24, 0.54, HINOKI[2]);
    // Shogun's Crimson & Gold Brocade Throne Cushion + Armrest + Sacred Sword Stand
    room.box(1.8, Y3 + 0.65, -6.4, 1.95, 0.24, 1.52, CRIMSON);
    room.box(1.8, Y3 + 0.80, -6.4, 1.66, 0.08, 1.24, GOLD_BRIGHT, { emit: 0.18 });
    room.box(0.72, Y3 + 0.90, -6.4, 0.24, 0.36, 0.86, DARK_TIMBER);
    room.box(3.05, Y3 + 0.84, -6.6, 0.84, 0.64, 0.22, DARK_TIMBER); // katana stand
    room.box(3.05, Y3 + 1.06, -6.5, 1.18, 0.07, 0.07, GOLD_BRIGHT, { emit: 0.22 }); // sacred golden tachi!
    // Golden-Tasseled Canopy Curtain (御簾) draped above the Shogun!
    room.box(1.8, Y4 - 1.18, -3.1, 5.6, 0.42, 0.12, CRIMSON);
    room.box(1.8, Y4 - 1.40, -3.1, 5.6, 0.09, 0.14, GOLD_BRIGHT, { emit: 0.24 });
    for (let tx = -0.8; tx <= 4.4; tx += 0.86) {
      room.box(tx, Y4 - 1.56, -3.1, 0.10, 0.26, 0.10, GOLD_BRIGHT, { emit: 0.24 });
    }
    // Twin Golden Ikebana Flower Vases flanking the Dais!
    for (const vx of [-0.9, 4.5]) {
      room.box(vx, Y3 + 0.78, -7.2, 0.42, 0.56, 0.42, GOLD_DEEP);
      room.box(vx, Y3 + 1.12, -7.2, 0.24, 0.16, 0.24, GOLD_BRIGHT, { emit: 0.18 });
      room.box(vx, Y3 + 1.48, -7.2, 0.62, 0.56, 0.52, '#2e6634');
      room.box(vx + 0.12, Y3 + 1.66, -7.1, 0.28, 0.28, 0.28, SAKURA_COLS[0], { emit: 0.18 });
    }
    addPerson(room, 1.8, Y3 + 0.84, -6.3, 0.45, 'shogun', '#8a1c1c', GOLD_BRIGHT, 'idle', 0);

    // 12-Panel Pixel-Art Golden Pine, Mt. Fuji & Crane Folding Screens!
    buildGoldenPineScreen(room, -4.4, -8.2, 5.4, -8.2, Y3 + 0.54, 2.85, 6);
    buildGoldenPineScreen(room, -8.2, -7.8, -8.2, 1.4, Y3 + 0.06, 2.85, 6);

    // Central Crimson Silk Carpet Runner with Gold Border Trim
    room.box(0.4, Y3 + 0.07, -0.4, 4.4, 0.05, 5.6, GOLD_DEEP);
    room.box(0.4, Y3 + 0.085, -0.4, 4.0, 0.04, 5.2, CRIMSON);

    // Twin Imperial Banquet Tables with Sashimi Boats & Sake Decanters
    buildFeastTable(room, -3.4, Y3 + 0.06, -1.6, 3.0, 1.32, 0.0);
    buildFeastTable(room,  2.8, Y3 + 0.06,  0.4, 3.0, 1.32, 0.0);

    // Ornate Carved Golden Ranma Transoms
    buildGoldenRanma(room, -1.6, -3.0, 5.8, -3.0, Y4 - 0.96, 0.84);
    buildGoldenRanma(room,  5.8, -8.4, 5.8, -2.6, Y4 - 0.96, 0.84);

    buildAndonLamp(room, -0.8, Y3 + 0.54, -4.0, 1.15);
    buildAndonLamp(room,  4.4, Y3 + 0.54, -4.0, 1.15);

    // Left 3F Side Hearth & Chigaidana Lacquer Alcove
    room.box(-6.8, Y3 + 0.14, 1.6, 1.48, 0.20, 1.48, DARK_TIMBER);
    room.box(-6.8, Y3 + 0.24, 1.6, 0.74, 0.14, 0.74, '#ff6a18', { emit: 0.76 });
    const hearth3Lamp = addLamp(room, -6.8, Y3 + 1.2, 1.6, 10.0, 0.72, [1.0, 0.64, 0.28]);
    room.fires.push({ x: -6.8, y: Y3 + 0.30, z: 1.6, s: 0.54, lamp: hearth3Lamp, phase: 2.4 });
    // Fragrant incense burner (香炉) with rising smoke
    room.box(-5.2, Y3 + 0.36, 2.2, 0.56, 0.64, 0.56, DARK_TIMBER);
    room.box(-5.2, Y3 + 0.78, 2.2, 0.32, 0.24, 0.32, GOLD_DEEP);
    room.steam.push({ x: -5.2, y: Y3 + 0.96, z: 2.2, spread: 0.16, count: 4 });

    buildWingRoofEave(room, -9.2, -2.6, 2.1, 12.8, Y4 - 0.10, 'west');
    buildWingRoofEave(room, -1.2, -9.2, 15.4, 2.1, Y4 - 0.10, 'north');

    addPerson(room, -1.4, Y3 + 0.08,  0.6, 2.4, 'daimyo', INDIGO, '#d4b468', 'idle', 2);
    addPerson(room,  4.4, Y3 + 0.08, -1.6, -1.8, 'daimyo', '#2e523c', '#d4b468', 'idle', 9);
    addLamp(room, 0.0, Y3 + 3.8, -3.2, 18.0, 0.92, [1.0, 0.86, 0.58]);
    addLamp(room, -4.5, Y3 + 3.6, -1.0, 14.0, 0.78, [1.0, 0.84, 0.54]);

    // -----------------------------------------------------------------------
    // 4F: PRINCESS MOON-WINDOW SAKURA TEA & MUSIC SUITE (姫君の月見・雅楽茶室)
    // -----------------------------------------------------------------------
    buildTatamiZone(room, -8.8, 2.0, -9.0, -0.2, Y4, 5, 4, true);
    buildTimberWall(room, -8.7, -8.9, -8.7, -0.2, Y4, Y5, { bays: 4, layer: 'west' });
    buildTimberWall(room, -8.7, -8.9,  2.0, -8.9, Y4, Y5, { bays: 4, layer: 'north' });

    // Ultra-Smooth 32-Segment Circular Marumado Moon Window (丸窓)!
    const mwZ = -3.4, mwY = Y4 + 2.25;
    for (let k = 0; k < 32; k++) {
      const a = (k / 32) * PI * 2;
      room.box(-8.56, mwY + Math.sin(a) * 1.06, mwZ + Math.cos(a) * 1.06, 0.22, 0.18, 0.18, DARK_TIMBER, { layer: 'west' });
    }
    room.box(-8.62, mwY, mwZ, 0.10, 1.92, 1.92, '#fff4d4', { layer: 'west', emit: 0.66 });
    room.box(-8.52, mwY, mwZ, 0.08, 1.90, 0.05, '#7a4c28', { layer: 'west' });
    room.box(-8.52, mwY, mwZ, 0.08, 0.05, 1.90, '#7a4c28', { layer: 'west' });

    // 140-Voxel Blooming Indoor Sakura Tree with Hanging Tanzaku & Mini Lanterns!
    buildIndoorSakura(room, -5.0, Y4 + 0.05, -7.2);

    // Luxurious Crimson & Gold Silk Futon Bed + Lacquer Mirror Stand (鏡台)
    room.box(-4.4, Y4 + 0.22, -3.2, 3.16, 0.34, 2.26, '#5a2e1a');
    room.box(-4.4, Y4 + 0.46, -3.2, 2.96, 0.22, 2.06, '#fbf4e4');
    room.box(-4.1, Y4 + 0.58, -3.2, 2.20, 0.16, 2.00, CRIMSON);
    room.box(-4.1, Y4 + 0.67, -3.2, 1.72, 0.06, 1.72, GOLD_BRIGHT, { emit: 0.14 });
    room.box(-5.48, Y4 + 0.62, -3.2, 0.44, 0.18, 1.16, '#f8e8c0');
    // Brocade Kimono Display Rack (衣桁) on the right side of the suite!
    buildKimonoRack(room, 0.6, Y4 + 0.05, -6.8, -0.42);
    // Lacquer Dressing Mirror & Gold Maki-e Jewelry Box
    room.box(-2.0, Y4 + 0.30, -2.0, 0.88, 0.52, 0.54, CRIMSON_DEEP);
    room.box(-2.0, Y4 + 0.86, -2.18, 0.56, 0.64, 0.08, GOLD_BRIGHT, { emit: 0.24 });
    room.box(-2.0, Y4 + 0.86, -2.15, 0.44, 0.52, 0.06, '#dce8f2', { emit: 0.30 });

    // Tokonoma Hanging Scroll on North Wall
    room.box(-1.6, Y4 + 2.35, -8.68, 1.24, 2.32, 0.08, CRIMSON, { layer: 'north' });
    room.box(-1.6, Y4 + 2.38, -8.62, 0.88, 1.62, 0.06, '#f8f0dc', { layer: 'north', emit: 0.16 });
    room.box(-1.6, Y4 + 1.22, -8.66, 1.38, 0.10, 0.12, GOLD_DEEP, { layer: 'north' });

    // Standing Golden Harp + Sunken Tea Ceremony Hearth with Steam
    buildGoldenHarp(room, -7.2, Y4 + 0.05, -3.2, 0.95);
    room.box(-6.6, Y4 + 0.12, -1.2, 1.18, 0.18, 1.18, DARK_TIMBER);
    room.box(-6.6, Y4 + 0.22, -1.2, 0.60, 0.12, 0.60, '#ff7220', { emit: 0.74 });
    room.box(-6.6, Y4 + 0.44, -1.2, 0.38, 0.28, 0.38, IRON);
    room.steam.push({ x: -6.6, y: Y4 + 0.74, z: -1.2, spread: 0.22, count: 6 });

    addPerson(room, -1.2, Y4 + 0.08, -4.4, 0.65, 'princess', '#d83656', GOLD_BRIGHT, 'idle', 5);
    addPerson(room, -4.8, Y4 + 0.08, -1.4, -0.8, 'attendant', '#56867a', '#f0c478', 'idle', 12);
    addLamp(room, -3.6, Y4 + 3.4, -4.4, 15.0, 0.90, [1.0, 0.86, 0.62]);

    buildWingRoofEave(room, -9.2, -4.6, 2.1, 9.8, Y5 - 0.08, 'west');
    buildWingRoofEave(room, -3.4, -9.4, 12.0, 2.1, Y5 - 0.08, 'north');

    // -----------------------------------------------------------------------
    // 5F: TOP-FLOOR GOLDEN LOOKOUT THRONE (天守最上階・黄金御座所)
    // -----------------------------------------------------------------------
    const c5X = -2.3, c5Z = -5.7, c5W = 8.4, c5D = 7.2;
    room.box(c5X, Y5 - 0.14, c5Z, c5W + 0.65, 0.28, c5D + 0.65, GOLD_DEEP);
    buildTatamiZone(room, c5X - c5W * 0.46, c5X + c5W * 0.46, c5Z - c5D * 0.46, c5Z + c5D * 0.46, Y5, 4, 3, true);

    buildTimberWall(room, c5X - c5W * 0.5, c5Z - c5D * 0.5, c5X - c5W * 0.5, c5Z + c5D * 0.5, Y5, Y_ROOF, {
      plaster: GOLD_LEAF[0], wood: GOLD_DEEP, bays: 3, layer: 'west', wainscot: false
    });
    buildTimberWall(room, c5X - c5W * 0.5, c5Z - c5D * 0.5, c5X + c5W * 0.5, c5Z - c5D * 0.5, Y5, Y_ROOF, {
      plaster: GOLD_LEAF[1], wood: GOLD_DEEP, bays: 4, layer: 'north', wainscot: false
    });
    room.box(c5X + c5W * 0.48, Y5 + 2.0, c5Z + c5D * 0.48, 0.36, 4.0, 0.36, GOLD_BRIGHT, { emit: 0.18 });
    room.box(c5X - c5W * 0.48, Y5 + 2.0, c5Z + c5D * 0.48, 0.36, 4.0, 0.36, GOLD_BRIGHT, { emit: 0.18 });
    room.box(c5X + c5W * 0.48, Y5 + 2.0, c5Z - c5D * 0.48, 0.36, 4.0, 0.36, GOLD_BRIGHT, { emit: 0.18 });

    // Ornate Golden & Vermilion Balcony Balustrade (高欄) with Giboshi Finials!
    for (let x = c5X - c5W * 0.48; x <= c5X + c5W * 0.48; x += 0.70) {
      room.box(x, Y5 + 0.52, c5Z + c5D * 0.48, 0.10, 0.96, 0.10, GOLD_BRIGHT, { emit: 0.16 });
      room.box(x, Y5 + 1.08, c5Z + c5D * 0.48, 0.15, 0.14, 0.15, GOLD_BRIGHT, { emit: 0.24 });
    }
    room.box(c5X, Y5 + 0.96, c5Z + c5D * 0.48, c5W + 0.25, 0.14, 0.18, GOLD_BRIGHT, { emit: 0.22 });
    room.box(c5X, Y5 + 0.50, c5Z + c5D * 0.48, c5W + 0.15, 0.11, 0.15, VERMILION);
    for (let z = c5Z - c5D * 0.48; z <= c5Z + c5D * 0.48; z += 0.70) {
      room.box(c5X + c5W * 0.48, Y5 + 0.52, z, 0.10, 0.96, 0.10, GOLD_BRIGHT, { emit: 0.16 });
      room.box(c5X + c5W * 0.48, Y5 + 1.08, z, 0.15, 0.14, 0.15, GOLD_BRIGHT, { emit: 0.24 });
    }
    room.box(c5X + c5W * 0.48, Y5 + 0.96, c5Z, 0.18, 0.14, c5D + 0.25, GOLD_BRIGHT, { emit: 0.22 });
    room.box(c5X + c5W * 0.48, Y5 + 0.50, c5Z, 0.15, 0.11, c5D + 0.15, VERMILION);

    // Imperial Golden Phoenix-Wing Observation Throne + Sacred Regalia Stand!
    room.box(c5X + 0.2, Y5 + 0.24, c5Z - 0.6, 3.2, 0.44, 2.4, GOLD_DEEP);
    room.box(c5X + 0.2, Y5 + 0.52, c5Z - 0.6, 2.8, 0.12, 2.0, CRIMSON);
    room.box(c5X + 0.2, Y5 + 0.76, c5Z - 0.8, 1.75, 0.34, 1.22, CRIMSON);
    room.box(c5X + 0.2, Y5 + 1.38, c5Z - 1.32, 2.05, 1.28, 0.18, GOLD_BRIGHT, { emit: 0.34 });
    // Sculpted phoenix wings rising from throne backrest
    room.box(c5X - 0.95, Y5 + 1.72, c5Z - 1.28, 0.58, 0.78, 0.14, '#ffe278', { emit: 0.34, roll: 0.32 });
    room.box(c5X + 1.35, Y5 + 1.72, c5Z - 1.28, 0.58, 0.78, 0.14, '#ffe278', { emit: 0.34, roll: -0.32 });
    // Glowing golden sun-halo screen behind throne
    room.box(c5X + 0.2, Y5 + 2.75, c5Z - 1.44, 3.9, 1.52, 0.16, '#ffe688', { emit: 0.38 });
    // Twin Hanging Golden Chandeliers (釣灯籠)
    for (const lx of [c5X - 2.2, c5X + 2.6]) {
      room.box(lx, Y_ROOF - 0.55, c5Z + 0.6, 0.06, 0.82, 0.06, GOLD_DEEP);
      room.box(lx, Y_ROOF - 1.05, c5Z + 0.6, 0.44, 0.46, 0.44, '#ffe89a', { emit: 0.88 });
      room.box(lx, Y_ROOF - 0.80, c5Z + 0.6, 0.56, 0.10, 0.56, GOLD_BRIGHT, { emit: 0.24 });
    }
    buildAndonLamp(room, c5X - 2.0, Y5 + 0.06, c5Z - 0.6, 1.05);
    buildAndonLamp(room, c5X + 2.4, Y5 + 0.06, c5Z - 0.6, 1.05);
    addLamp(room, c5X, Y5 + 2.8, c5Z, 16.0, 1.08, [1.0, 0.86, 0.48]);

    // -----------------------------------------------------------------------
    // 24-STEP ULTRA-SMOOTH CURVED IRIMOYA CASTLE ROOF + TOKYŌ BRACKETS + 金鯱!
    // -----------------------------------------------------------------------
    const rBaseW = c5W + 3.8, rBaseD = c5D + 3.4;
    // Tokyō Wooden Structural Bracket Clusters (組物・斗栱) under all 4 eaves!
    room.box(c5X, Y_ROOF - 0.04, c5Z, c5W + 0.9, 0.34, c5D + 0.9, DARK_TIMBER);
    for (let x = c5X - c5W * 0.48; x <= c5X + c5W * 0.48; x += 1.05) {
      room.box(x, Y_ROOF + 0.12, c5Z + c5D * 0.5 + 0.18, 0.28, 0.22, 0.48, BEAM_WOOD);
      room.box(x, Y_ROOF + 0.12, c5Z - c5D * 0.5 - 0.18, 0.28, 0.22, 0.48, BEAM_WOOD);
    }
    for (let z = c5Z - c5D * 0.48; z <= c5Z + c5D * 0.48; z += 1.05) {
      room.box(c5X + c5W * 0.5 + 0.18, Y_ROOF + 0.12, z, 0.48, 0.22, 0.28, BEAM_WOOD);
      room.box(c5X - c5W * 0.5 - 0.18, Y_ROOF + 0.12, z, 0.48, 0.22, 0.28, BEAM_WOOD);
    }
    room.box(c5X, Y_ROOF + 0.24, c5Z, c5W + 1.6, 0.16, c5D + 1.6, GOLD_DEEP);

    // 24-Step Smooth Curved Roof with Continuous Round Tile Ribs & White Eave Caps!
    const roofLayers = 24;
    for (let k = 0; k < roofLayers; k++) {
      const t = k / (roofLayers - 1);
      const ry = Y_ROOF + 0.30 + Math.pow(t, 1.38) * 3.72;
      const lw = rBaseW * (1 - t * 0.45);
      const ld = rBaseD * (1 - t * 0.85);
      room.box(c5X, ry, c5Z, lw, 0.17, ld, pick(TILE_DARK, k));
      // Dense individual cylindrical tile ribs (丸瓦) on front & back slopes
      const ribCount = Math.max(10, Math.round(lw / 0.44));
      for (let i = 0; i < ribCount; i++) {
        const rx = c5X - lw * 0.48 + (i / (ribCount - 1)) * (lw * 0.96);
        room.box(rx, ry + 0.08, c5Z + ld * 0.5 - 0.10, 0.11, 0.08, 0.28, '#20252e');
        room.box(rx, ry + 0.08, c5Z - ld * 0.5 + 0.10, 0.11, 0.08, 0.28, '#20252e');
        if (k === 0) {
          // Crisp white Nokimarugawara eave-end circular caps!
          room.box(rx, ry + 0.04, c5Z + ld * 0.5 + 0.04, 0.11, 0.11, 0.07, '#ece6d6');
          room.box(rx, ry + 0.04, c5Z - ld * 0.5 - 0.04, 0.11, 0.11, 0.07, '#ece6d6');
        }
      }
      // Graceful Upturned Corner Eaves with Golden Finial Ornaments!
      if (k === 0 || k === 1) {
        const lift = k === 0 ? 0.22 : 0.34;
        for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
          room.box(c5X + sx * (lw * 0.52), ry + lift, c5Z + sz * (ld * 0.52), 0.78, 0.18, 0.78, '#222730', {
            pitch: -sz * 0.30, roll: sx * 0.30
          });
          if (k === 0) {
            room.box(c5X + sx * (lw * 0.56), ry + 0.40, c5Z + sz * (ld * 0.56), 0.26, 0.22, 0.26, GOLD_BRIGHT, { emit: 0.26 });
          }
        }
      }
    }

    // White Plaster Irimoya Gables + Golden Gegyo Ornaments on East & West ends
    for (const sx of [-1, 1]) {
      room.box(c5X + sx * (rBaseW * 0.31), Y_ROOF + 2.45, c5Z, 0.32, 1.62, 2.95, PLASTER);
      room.box(c5X + sx * (rBaseW * 0.33), Y_ROOF + 2.68, c5Z, 0.20, 0.78, 0.58, GOLD_BRIGHT, { emit: 0.24 });
    }
    // Front Sculpted Chidori-Hafu Dormer Gable (千鳥破風)
    room.box(c5X, Y_ROOF + 1.62, c5Z + rBaseD * 0.23, 3.6, 1.15, 1.55, '#282d36');
    room.box(c5X, Y_ROOF + 1.44, c5Z + rBaseD * 0.33, 2.7, 0.86, 0.24, PLASTER);
    room.box(c5X, Y_ROOF + 1.66, c5Z + rBaseD * 0.36, 0.46, 0.54, 0.16, GOLD_BRIGHT, { emit: 0.26 });

    // Heavy Main Ridge Beam (大棟) with multi-course white plaster & golden crest trim
    const ridgeY = Y_ROOF + 4.12;
    const ridgeLen = rBaseW * 0.58;
    room.box(c5X, ridgeY, c5Z, ridgeLen, 0.44, 0.82, '#222730');
    room.box(c5X, ridgeY + 0.04, c5Z, ridgeLen - 0.3, 0.16, 0.88, PLASTER_WARM);
    room.box(c5X, ridgeY + 0.26, c5Z, ridgeLen + 0.2, 0.12, 0.62, GOLD_DEEP);

    // TWIN HYPER-DETAILED GOLDEN SHACHIHOKO (金鯱)!
    buildGoldenShachihoko(room, c5X - ridgeLen * 0.47, ridgeY + 0.20, c5Z, -1);
    buildGoldenShachihoko(room, c5X + ridgeLen * 0.47, ridgeY + 0.20, c5Z,  1);

    // Warm museum daylight bounce lights so every micro-voxel sparkles!
    addLamp(room,  6.5, 16.0,  9.5, 28.0, 0.68, [1.0, 0.94, 0.84]);
    addLamp(room, -6.5, 12.0, 11.0, 24.0, 0.58, [1.0, 0.92, 0.80]);

    const exitDoorBox = { min: [-2.0, 0, 10.5], max: [4.0, 3.6, 12.6] };
    const spec = { title, w: W, d: D, floors: 5, fh: 4.5, theme: 'castle' };
    return { room, bounds: { w: W, h: H_TOTAL, d: D }, exitDoorBox, spec };
  }

  H.InteriorCastle = { build };
})();
