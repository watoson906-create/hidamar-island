// Dedicated Museum-Grade Interior Module v147: Taisho-Roman Imperial Clock Tower Hotel (大正ロマン帝国時計塔ホテル)
// Ultra-Dense 4-Story Stepped-Back Pyramidal Terraced Cutaway Architecture (~6,500+ microBoxes!)
// Modeled faithfully after the 4-story Taisho-Roman brick & verdigris-copper dollhouse blueprint:
//   1F: Checkered Cream & Obsidian Marble Grand Lobby, Carved Mahogany Reception Desk & Brass Room-Key Rack,
//       Golden Bellhop Luggage Trolley, Glossy Black Grand Piano with Open Lid & Golden Strings,
//       Ruby-Velvet Lounge Sofas, Potted Lobby Palms, Grand Crimson-Carpeted Staircase with Brass Balusters
//   2F: Left Wing (Classic Western Fine Dining Hall with 4 Glowing Arched Stained-Glass Windows, 5 White-Tablecloth
//       Tables with Brass Candelabras & Crimson Chairs) + Right Wing (Mahogany Jazz Cocktail Bar with 60+ Backlit
//       Bottles, Roaring Brick Fireplace, Framed Oil Painting & Leather Club Armchairs)
//   3F: Royal Imperial Suite (Four-Poster Crimson-and-Gold Canopy Bed, Persian Palace Carpet, Antique Writing Desk,
//       Private Steaming Porcelain Clawfoot Bathtub 猫足バスタブ)
//   4F: Apex Clockwork Belfry (5 Interlocking Sculpted Golden Brass Clockwork Gears with Individual Gear Teeth,
//       Hanging Brass Pendulum, Twin Luminous Circular Clock Faces 大時計文字盤) crowned by
//       Snow-Dusted Verdigris-Copper Mansard Dome Roof with Dormer Windows & Golden Spire!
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

  // Taisho-Roman Meiji-Victorian Palette
  const BRICK_COLS   = ['#9a4432', '#8c3b2a', '#a84d38', '#7d3324', '#92402e'];
  const LIMESTONE    = ['#e8e0cf', '#dfd6c4', '#efe8d8', '#d6ccb8'];
  const MARBLE_LT    = '#f2eadc';
  const MARBLE_DK    = '#3e3a38';
  const WALNUT       = ['#663c24', '#72442a', '#5a341e', '#7c4c30'];
  const MAHOGANY     = ['#4c2218', '#5c2a1e', '#3e1a12'];
  const COPPER_VERD  = ['#4c8a7c', '#58988a', '#3f7a6d', '#64a496'];
  const SNOW_COLS    = ['#f3f7fd', '#eaf1fa', '#ffffff', '#e4edf8'];
  const GOLD_BRIGHT  = '#f8d256';
  const GOLD_BRASS   = '#dfb23c';
  const GOLD_DEEP    = '#b88622';
  const CRIMSON      = '#9e1e26';
  const CRIMSON_DEEP = '#6e1218';
  const RUBY_VELVET  = '#8e1c34';
  const LEATHER      = '#6e3c24';
  const PLASTER      = '#f4ebd8';
  const IRON         = '#252830';
  const STAINED_COLS = ['#e44048', '#3678ca', '#42aa64', '#f2ba38', '#9c48b6', '#46bcc8'];
  const BOTTLE_COLS  = ['#d88c28', '#3c9654', '#c83438', '#e6c048', '#4888c4', '#984488', '#d46234'];
  const PALM_GREEN   = ['#346c36', '#427e42', '#2a5a2c', '#4e8e4c'];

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

  function addPerson(r, x, y, z, yaw, role, shirtHex, obiHex = '#d8b464', state = 'idle', style = 3) {
    r.people.push({
      x, y, z, yaw, scale: 1.04,
      a: {
        id: 981 + r.people.length, role,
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
  // BESPOKE TAISHO-ROMAN GRAND HOTEL MICRO-VOXEL PRIMITIVES
  // =========================================================================

  // Checkered Cream & Obsidian Marble Floor
  function buildCheckeredMarble(r, x0, x1, z0, z1, y) {
    const dx = 0.78, dz = 0.78;
    const cols = Math.max(2, Math.round((x1 - x0) / dx));
    const rows = Math.max(2, Math.round((z1 - z0) / dz));
    const sx = (x1 - x0) / cols, sz = (z1 - z0) / rows;
    r.box((x0 + x1) * 0.5, y - 0.24, (z0 + z1) * 0.5, (x1 - x0) + 0.16, 0.34, (z1 - z0) + 0.16, '#888076');
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
      const px = x0 + (i + 0.5) * sx, pz = z0 + (j + 0.5) * sz;
      r.box(px, y - 0.03, pz, sx - 0.025, 0.12, sz - 0.025, (i + j) % 2 === 0 ? MARBLE_LT : MARBLE_DK);
    }
  }

  // Warm Walnut Parquet Floor
  function buildParquetFloor(r, x0, x1, z0, z1, y) {
    const w = x1 - x0, d = z1 - z0;
    r.box((x0 + x1) * 0.5, y - 0.14, (z0 + z1) * 0.5, w + 0.14, 0.24, d + 0.14, MAHOGANY[2]);
    const rows = Math.max(6, Math.round(d / 0.52));
    const dz = d / rows;
    for (let j = 0; j < rows; j++) {
      r.box((x0 + x1) * 0.5, y - 0.01, z0 + (j + 0.5) * dz, w - 0.04, 0.08, dz - 0.025, pick(WALNUT, j * 3));
    }
  }

  // Red-Brick Meiji Wall with White Limestone Cornice & Quoins
  function buildMeijiBrickWall(r, x0, z0, x1, z1, y0, y1, opts = {}) {
    const { thickness = 0.44, layer = 'boxes', windows = 0, interiorWood = false } = opts;
    const len = Math.hypot(x1 - x0, z1 - z0);
    if (len < 0.2) return;
    const ux = (x1 - x0) / len, uz = (z1 - z0) / len;
    const yaw = Math.atan2(ux, uz);
    const mx = (x0 + x1) * 0.5, mz = (z0 + z1) * 0.5;
    const h = y1 - y0;
    r.box(mx, y0 + h * 0.5, mz, thickness, h, len, interiorWood ? MAHOGANY[0] : BRICK_COLS[0], { yaw, layer });
    // Limestone base & top cornice
    r.box(mx, y0 + 0.18, mz, thickness + 0.12, 0.34, len + 0.12, LIMESTONE[0], { yaw, layer });
    r.box(mx, y1 - 0.16, mz, thickness + 0.16, 0.28, len + 0.16, LIMESTONE[1], { yaw, layer });
    // Individual brick texture bands along wall
    const courses = Math.max(4, Math.round(h / 0.65));
    for (let c = 1; c < courses; c++) {
      const cy = y0 + (c / courses) * h;
      r.box(mx, cy, mz, thickness + 0.04, 0.10, len - 0.1, interiorWood ? MAHOGANY[1] : pick(BRICK_COLS, c), { yaw, layer });
    }
    // White limestone corner quoins
    for (const end of [0, 1]) {
      const px = x0 + (x1 - x0) * end, pz = z0 + (z1 - z0) * end;
      for (let q = 0; q < 5; q++) {
        r.box(px, y0 + 0.5 + q * ((h - 0.8) / 5), pz, thickness + 0.14, 0.32, 0.46, pick(LIMESTONE, q), { yaw, layer });
      }
    }
    // Optional arched warm windows
    if (windows > 0) {
      for (let i = 0; i < windows; i++) {
        const t = (i + 0.5) / windows;
        const wx = x0 + (x1 - x0) * t, wz = z0 + (z1 - z0) * t;
        r.box(wx, y0 + h * 0.50, wz, thickness + 0.10, h * 0.52, 1.24, LIMESTONE[0], { yaw, layer });
        r.box(wx, y0 + h * 0.50, wz, thickness + 0.14, h * 0.44, 0.98, '#ffe6a8', { yaw, layer, emit: 0.56 });
      }
    }
  }

  // Snow-Dusted White Limestone Terrace Balustrade
  function buildStoneBalustrade(r, x0, z0, x1, z1, yBase) {
    const len = Math.hypot(x1 - x0, z1 - z0);
    if (len < 0.2) return;
    const ux = (x1 - x0) / len, uz = (z1 - z0) / len;
    const yaw = Math.atan2(ux, uz);
    const mx = (x0 + x1) * 0.5, mz = (z0 + z1) * 0.5;
    r.box(mx, yBase + 0.14, mz, 0.34, 0.24, len + 0.2, LIMESTONE[1], { yaw });
    r.box(mx, yBase + 0.88, mz, 0.36, 0.16, len + 0.24, LIMESTONE[0], { yaw });
    r.box(mx, yBase + 0.99, mz, 0.32, 0.08, len + 0.14, SNOW_COLS[0], { yaw }); // soft snow cap!
    const posts = Math.max(3, Math.round(len / 0.65));
    for (let i = 0; i <= posts; i++) {
      const t = i / posts;
      r.box(x0 + (x1 - x0) * t, yBase + 0.52, z0 + (z1 - z0) * t, 0.16, 0.62, 0.16, LIMESTONE[2]);
    }
  }

  // Potted Lobby Palm (観葉植物・ヤシ)
  function buildPottedPalm(r, x, y, z) {
    r.box(x, y + 0.34, z, 0.66, 0.64, 0.66, '#7a5234');
    r.box(x, y + 0.68, z, 0.74, 0.10, 0.74, GOLD_DEEP);
    r.box(x, y + 1.05, z, 0.18, 0.72, 0.18, '#5a3a22');
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * PI * 2;
      r.box(x + Math.cos(a) * 0.44, y + 1.56 + (k % 2) * 0.14, z + Math.sin(a) * 0.44, 0.68, 0.14, 0.24, pick(PALM_GREEN, k), {
        yaw: -a, roll: -0.32
      });
    }
  }

  // Glossy Black Grand Piano (グランドピアノ) with Open Lid, Keys & Golden Harp Strings!
  function buildGrandPiano(r, x, y, z, yaw = 0.4) {
    const c = Math.cos(yaw), s = Math.sin(yaw);
    const put = (u, v, n, sx, sy, sz, hex, emit = 0, roll = 0) =>
      r.box(x + u * c + n * s, y + v, z - u * s + n * c, sx, sy, sz, hex, { yaw, roll, emit });
    // 3 tapered glossy black legs with brass casters
    for (const [u, n] of [[-0.68, 0.56], [0.68, 0.56], [0.15, -0.86]]) {
      put(u, 0.38, n, 0.14, 0.74, 0.14, '#181a20');
      put(u, 0.05, n, 0.12, 0.08, 0.12, GOLD_BRIGHT, 0.18);
    }
    // Pedal lyre
    put(0, 0.26, 0.22, 0.34, 0.48, 0.10, '#181a20');
    put(0, 0.08, 0.28, 0.28, 0.06, 0.16, GOLD_BRIGHT, 0.20);
    // Curved grand piano rim body
    put(0, 0.88, 0.12, 1.62, 0.34, 1.24, '#1b1d24');
    put(0.18, 0.88, -0.58, 1.18, 0.34, 0.92, '#1b1d24');
    // Golden internal cast-iron harp & strings!
    put(0.08, 1.06, -0.18, 1.28, 0.06, 1.48, GOLD_BRASS, 0.20);
    // Propped open glossy black grand lid!
    put(-0.18, 1.56, -0.14, 1.48, 0.08, 1.88, '#16181e', 0, 0.54);
    put( 0.56, 1.38, -0.18, 0.05, 0.74, 0.05, GOLD_BRIGHT, 0.18); // brass lid prop stick!
    // Keyboard bed + crisp ivory white & ebony black keys!
    put(0, 0.80, 0.82, 1.54, 0.14, 0.38, '#1b1d24');
    put(0, 0.89, 0.84, 1.42, 0.06, 0.28, '#faf6ec', 0.16);
    for (let k = -5; k <= 5; k++) {
      if (k === -2 || k === 2) continue;
      put(k * 0.12, 0.93, 0.78, 0.06, 0.05, 0.16, '#14161a');
    }
    // Music stand with open sheet music
    put(0, 1.14, 0.52, 0.72, 0.36, 0.05, '#fbf6e8', 0.16);
    // Tufted piano bench
    put(0, 0.28, 1.44, 0.92, 0.44, 0.44, '#1b1d24');
    put(0, 0.52, 1.44, 0.86, 0.10, 0.40, CRIMSON);
  }

  // Plush Ruby-Velvet Chesterfield Sofa
  function buildVelvetSofa(r, x, y, z, yaw = 0, w = 2.15) {
    const c = Math.cos(yaw), s = Math.sin(yaw);
    const put = (u, v, n, sx, sy, sz, hex) =>
      r.box(x + u * c + n * s, y + v, z - u * s + n * c, sx, sy, sz, hex, { yaw });
    put(0, 0.26, 0, w, 0.38, 0.88, RUBY_VELVET);
    put(0, 0.48, 0.04, w - 0.24, 0.14, 0.74, CRIMSON);
    put(0, 0.74, -0.34, w, 0.62, 0.24, RUBY_VELVET);
    put(-w * 0.5 + 0.14, 0.54, 0, 0.26, 0.44, 0.88, RUBY_VELVET);
    put( w * 0.5 - 0.14, 0.54, 0, 0.26, 0.44, 0.88, RUBY_VELVET);
  }

  // White-Tablecloth Fine Dining Table with Glowing 3-Branch Brass Candelabra & Crimson Chairs!
  function buildDiningTable(r, x, y, z, yaw = 0) {
    const c = Math.cos(yaw), s = Math.sin(yaw);
    const put = (u, v, n, sx, sy, sz, hex, emit = 0) =>
      r.box(x + u * c + n * s, y + v, z - u * s + n * c, sx, sy, sz, hex, { yaw, emit });
    put(0, 0.40, 0, 0.24, 0.76, 0.24, MAHOGANY[0]);
    put(0, 0.76, 0, 1.65, 0.24, 1.65, '#fbf7ee'); // draped white linen tablecloth!
    put(0, 0.60, 0, 1.56, 0.24, 1.56, '#efe8da');
    // Glowing Brass Candelabra centerpiece!
    put(0, 1.04, 0, 0.10, 0.34, 0.10, GOLD_BRIGHT, 0.22);
    put(0, 1.16, 0, 0.42, 0.06, 0.06, GOLD_BRIGHT, 0.22);
    for (const u of [-0.18, 0, 0.18]) {
      put(u, 1.28, 0, 0.06, 0.18, 0.06, '#fff8e0', 0.30);
      put(u, 1.40, 0, 0.08, 0.10, 0.08, '#ffbe38', 0.95);
    }
    // Plates & wine glasses
    for (const [u, n] of [[-0.48, 0], [0.48, 0], [0, -0.48], [0, 0.48]]) {
      put(u, 0.90, n, 0.30, 0.04, 0.30, '#ffffff', 0.12);
      put(u * 0.72 + 0.12, 0.96, n * 0.72, 0.08, 0.16, 0.08, '#d8eef6', 0.22);
    }
    // 4 Crimson Velvet Dining Chairs
    for (const [u, n, fy] of [[-1.02, 0, PI * 0.5], [1.02, 0, -PI * 0.5], [0, -1.02, 0], [0, 1.02, PI]]) {
      const cx = x + u * c + n * s, cz = z - u * s + n * c;
      r.box(cx, y + 0.26, cz, 0.46, 0.44, 0.46, MAHOGANY[0], { yaw: yaw + fy });
      r.box(cx, y + 0.50, cz, 0.42, 0.10, 0.42, CRIMSON, { yaw: yaw + fy });
      r.box(cx - Math.sin(yaw + fy) * 0.19, y + 0.78, cz - Math.cos(yaw + fy) * 0.19, 0.44, 0.56, 0.09, CRIMSON, { yaw: yaw + fy });
    }
  }

  // Sculpted Golden Brass Clockwork Gear (巨大黄金歯車 — spoked rim + individual teeth!)
  function buildClockworkGear(r, x, y, z, radius, teeth, yaw = 0, colHex = GOLD_BRASS) {
    const c = Math.cos(yaw), s = Math.sin(yaw);
    const put = (u, v, n, sx, sy, sz, hex, emit = 0, roll = 0) =>
      r.box(x + u * c + n * s, y + v, z - u * s + n * c, sx, sy, sz, hex, { yaw, roll, emit });
    // Center brass hub & axle
    put(0, 0, 0, radius * 0.34, radius * 0.34, 0.34, GOLD_DEEP, 0.16);
    put(0, 0, 0, radius * 0.16, radius * 0.16, 0.56, IRON);
    // 4 Spokes
    put(0, 0, 0, radius * 1.78, 0.14, 0.14, colHex, 0.20);
    put(0, 0, 0, 0.14, radius * 1.78, 0.14, colHex, 0.20);
    put(0, 0, 0, radius * 1.74, 0.12, 0.12, colHex, 0.20, PI * 0.25);
    put(0, 0, 0, radius * 1.74, 0.12, 0.12, colHex, 0.20, -PI * 0.25);
    // Outer ring segments + individual sculpted gear teeth!
    for (let i = 0; i < teeth; i++) {
      const a = (i / teeth) * PI * 2;
      const ru = Math.cos(a) * radius * 0.88;
      const rv = Math.sin(a) * radius * 0.88;
      put(ru, rv, 0, 0.26, 0.24, 0.22, colHex, 0.22, a);
      const tu = Math.cos(a) * (radius * 1.05);
      const tv = Math.sin(a) * (radius * 1.05);
      put(tu, tv, 0, 0.22, 0.18, 0.18, GOLD_BRIGHT, 0.28, a);
    }
  }

  // Luminous Circular Imperial Clock Face (大時計文字盤)
  function buildClockFace(r, x, y, z, radius = 1.42, yaw = 0) {
    const c = Math.cos(yaw), s = Math.sin(yaw);
    const put = (u, v, n, sx, sy, sz, hex, emit = 0, roll = 0) =>
      r.box(x + u * c + n * s, y + v, z - u * s + n * c, sx, sy, sz, hex, { yaw, roll, emit });
    // Golden brass bezel ring (20 segments)
    for (let k = 0; k < 20; k++) {
      const a = (k / 20) * PI * 2;
      put(Math.cos(a) * radius, Math.sin(a) * radius, 0, 0.24, 0.26, 0.26, GOLD_BRIGHT, 0.28);
    }
    // Glowing warm cream clock dial
    put(0, 0, -0.02, radius * 1.78, radius * 1.78, 0.12, '#fff4cf', 0.86);
    // 12 Roman numeral hour markers
    for (let h = 0; h < 12; h++) {
      const a = (h / 12) * PI * 2;
      put(Math.cos(a) * (radius * 0.72), Math.sin(a) * (radius * 0.72), 0.08, 0.09, 0.18, 0.05, '#26201a', 0, a - PI * 0.5);
    }
    // Hour & minute hands (classic 10:10 display!)
    put(-0.24, 0.24, 0.12, 0.10, radius * 0.56, 0.06, '#1a1816', 0, 0.65);
    put( 0.30, 0.36, 0.14, 0.08, radius * 0.76, 0.06, '#1a1816', 0, -0.58);
    put(0, 0, 0.16, 0.18, 0.18, 0.08, GOLD_DEEP, 0.24);
  }

  // =========================================================================
  // MAIN 4-STORY TAISHO-ROMAN IMPERIAL CLOCK TOWER HOTEL BUILDER
  // =========================================================================
  function build(building) {
    const W = 13.0, D = 13.0, H_TOTAL = 27.0;
    const title = '大正ロマン帝国時計塔ホテル';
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

    const Y1 = 0.0, Y2 = 4.6, Y3 = 9.2, Y4 = 13.6, Y_ROOF = 18.2;

    // -----------------------------------------------------------------------
    // 1F: CHECKERED MARBLE GRAND LOBBY, GRAND PIANO, RECEPTION & DOUBLE STAIRS
    // -----------------------------------------------------------------------
    buildCheckeredMarble(room, -12.0, 12.0, -12.0, 12.0, Y1);
    // Red-brick Meiji outer facades on West & North wings
    buildMeijiBrickWall(room, -11.7,  1.2, -11.7, 11.7, Y1, Y2, { windows: 3, layer: 'west' });
    buildMeijiBrickWall(room,   1.2, -11.7, 11.7, -11.7, Y1, Y2, { windows: 3, layer: 'north' });
    // Mahogany interior lobby backdrop walls
    buildMeijiBrickWall(room, -11.6,  1.6,  -0.8,  1.6, Y1, Y2, { interiorWood: true });
    buildMeijiBrickWall(room,   2.4, -11.6,  2.4,  1.6, Y1, Y2, { interiorWood: true });
    // Solid structural core under back-left upper floors
    room.box(-4.6, Y1 + 2.25, -4.6, 13.6, 4.5, 13.6, '#582e1e');

    // Carved Mahogany Reception Desk (帳場) + Brass Room-Key Rack Wall!
    room.box(-6.4, Y1 + 0.58, 5.4, 4.0, 1.12, 1.18, MAHOGANY[0]);
    room.box(-6.4, Y1 + 1.18, 5.4, 4.2, 0.12, 1.34, MAHOGANY[1]);
    room.box(-6.4, Y1 + 1.46, 5.2, 0.28, 0.36, 0.28, '#ffe694', { emit: 0.80 }); // warm lobby desk lamp
    // Towering Brass Room-Key Cubby Wall behind Reception!
    room.box(-6.4, Y1 + 2.15, 2.1, 4.6, 3.3, 0.42, MAHOGANY[2]);
    for (let rIdx = 0; rIdx < 5; rIdx++) for (let cIdx = 0; cIdx < 8; cIdx++) {
      room.box(-8.2 + cIdx * 0.52, Y1 + 1.05 + rIdx * 0.48, 2.34, 0.12, 0.22, 0.08, GOLD_BRIGHT, { emit: 0.22 });
    }
    // Golden Bellhop Luggage Trolley loaded with vintage leather suitcases!
    room.box(-8.6, Y1 + 0.18, 8.8, 1.35, 0.12, 0.84, GOLD_BRASS, { emit: 0.16 });
    room.box(-8.6, Y1 + 1.08, 8.8, 1.38, 1.68, 0.10, GOLD_BRIGHT, { emit: 0.18 });
    room.box(-8.7, Y1 + 0.48, 8.8, 0.84, 0.46, 0.56, '#7a4424');
    room.box(-8.5, Y1 + 0.86, 8.8, 0.64, 0.32, 0.46, '#9c5c32');

    // Centerpiece Glossy Black Grand Piano (グランドピアノ)!
    buildGrandPiano(room, 1.0, Y1 + 0.04, 8.4, 0.42);

    // Plush Ruby-Velvet Lounge Sofas on Persian Rug around Mahogany Coffee Table
    room.box(5.8, Y1 + 0.05, 6.8, 4.6, 0.04, 4.2, CRIMSON_DEEP);
    room.box(5.8, Y1 + 0.07, 6.8, 4.1, 0.03, 3.7, GOLD_DEEP);
    room.box(5.8, Y1 + 0.08, 6.8, 3.7, 0.03, 3.3, CRIMSON);
    buildVelvetSofa(room, 5.8, Y1 + 0.08, 4.9, 0.0, 2.25);
    buildVelvetSofa(room, 5.8, Y1 + 0.08, 8.6, PI, 2.25);
    room.box(5.8, Y1 + 0.38, 6.8, 1.55, 0.10, 0.92, MAHOGANY[0]);
    for (const dx of [-0.62, 0.62]) for (const dz of [-0.34, 0.34]) {
      room.box(5.8 + dx, Y1 + 0.18, 6.8 + dz, 0.10, 0.36, 0.10, MAHOGANY[2]);
    }

    // 4 Lush Potted Lobby Palms
    buildPottedPalm(room, -9.8, Y1 + 0.04, 10.2);
    buildPottedPalm(room, -2.6, Y1 + 0.04,  3.2);
    buildPottedPalm(room,  3.4, Y1 + 0.04,  4.2);
    buildPottedPalm(room,  9.4, Y1 + 0.04,  8.6);

    // Grand Crimson-Carpeted Staircase with Brass Balusters rising to 2F!
    const stSteps = 20;
    const stX = 0.8, stW = 2.9;
    for (let i = 0; i < stSteps; i++) {
      const t = i / (stSteps - 1);
      const sy = Y1 + 0.14 + t * (Y2 - 0.16);
      const sz = 5.4 - t * 5.8;
      room.box(stX, sy, sz, stW, 0.22, 0.42, MARBLE_LT);
      room.box(stX, sy + 0.12, sz, stW * 0.64, 0.04, 0.44, CRIMSON);
      room.box(stX, sy + 0.12, sz + 0.18, stW * 0.66, 0.04, 0.05, GOLD_BRIGHT, { emit: 0.22 });
      room.box(stX, (Y1 + sy) * 0.5, sz, stW - 0.20, Math.max(0.16, sy - Y1), 0.34, MAHOGANY[2]);
    }
    for (const side of [-1, 1]) {
      const rx = stX + side * (stW * 0.5 + 0.10);
      room.box(rx, Y1 + 2.38, 2.5, 0.16, 0.22, 7.6, MAHOGANY[0], { pitch: 0.62 });
      room.box(rx, Y1 + 3.12, 2.5, 0.12, 0.12, 7.6, GOLD_BRIGHT, { pitch: 0.62, emit: 0.20 });
      room.box(rx, Y1 + 0.72, 5.6, 0.24, 1.38, 0.24, MAHOGANY[0]);
      room.box(rx, Y1 + 1.48, 5.6, 0.26, 0.20, 0.26, GOLD_BRIGHT, { emit: 0.24 });
    }
    addPerson(room, -6.4, Y1 + 0.08, 4.0, 0.0, 'concierge', '#242c44', GOLD_BRIGHT, 'idle', 2);
    addPerson(room,  1.6, Y1 + 0.08, 9.8, 2.6, 'pianist', '#1e2028', '#f6f2e8', 'idle', 4);
    addLamp(room, 1.0, Y1 + 3.6, 6.5, 18.0, 0.92, [1.0, 0.86, 0.60]);

    // -----------------------------------------------------------------------
    // 2F LEFT WING: TAISHO WESTERN FINE DINING HALL + 4 ARCHED STAINED GLASS!
    // x ∈ [-11.8, -1.2], z ∈ [+1.2, +11.8] — 100% SUNLIT!
    // -----------------------------------------------------------------------
    buildParquetFloor(room, -11.8, -1.2, 1.2, 11.8, Y2);
    buildMeijiBrickWall(room, -11.7, 1.2, -11.7, 11.7, Y2, Y3, { interiorWood: true, layer: 'west' });
    buildStoneBalustrade(room, -11.7, 11.6, -1.4, 11.6, Y2);

    // 4 Tall Arched Jewel-Tone Stained-Glass Windows along the West Wall!
    for (let wIdx = 0; wIdx < 4; wIdx++) {
      const wz = 2.8 + wIdx * 2.45;
      room.box(-11.42, Y2 + 2.35, wz, 0.18, 2.75, 1.65, MAHOGANY[2], { layer: 'west' });
      for (let rIdx = 0; rIdx < 5; rIdx++) for (let cIdx = 0; cIdx < 3; cIdx++) {
        room.box(-11.36, Y2 + 1.32 + rIdx * 0.48, wz - 0.46 + cIdx * 0.46,
          0.10, 0.42, 0.40, pick(STAINED_COLS, wIdx * 2 + rIdx * 3 + cIdx), { layer: 'west', emit: 0.70 });
      }
    }
    // 5 White-Tablecloth Fine Dining Tables with Glowing Brass Candelabras!
    buildDiningTable(room, -8.8, Y2 + 0.04,  9.2, 0.0);
    buildDiningTable(room, -5.0, Y2 + 0.04,  9.2, 0.0);
    buildDiningTable(room, -8.8, Y2 + 0.04,  5.6, 0.0);
    buildDiningTable(room, -5.0, Y2 + 0.04,  5.6, 0.0);
    buildDiningTable(room, -6.8, Y2 + 0.04,  2.6, 0.0);
    addPerson(room, -3.2, Y2 + 0.08, 7.2, -1.6, 'waiter', '#20242e', '#f8f4ea', 'idle', 7);
    addLamp(room, -6.8, Y2 + 3.6, 6.4, 16.0, 0.90, [1.0, 0.84, 0.56]);

    // -----------------------------------------------------------------------
    // 2F RIGHT WING: MAHOGANY JAZZ COCKTAIL BAR & ROARING BRICK FIREPLACE!
    // x ∈ [+1.6, +11.8], z ∈ [-11.8, +1.2] — 100% SUNLIT!
    // -----------------------------------------------------------------------
    buildParquetFloor(room, 1.6, 11.8, -11.8, 1.2, Y2);
    buildMeijiBrickWall(room, 1.6, -11.7, 11.7, -11.7, Y2, Y3, { interiorWood: true, layer: 'north' });
    buildStoneBalustrade(room, 11.6, -11.6, 11.6, 1.2, Y2);

    // Backlit Towering Liquor Bottle Shelf (バックバー — 50+ jewel-colored bottles!)
    room.box(5.6, Y2 + 2.05, -11.1, 5.4, 3.6, 0.56, MAHOGANY[2], { layer: 'north' });
    for (let rIdx = 0; rIdx < 4; rIdx++) {
      const sy = Y2 + 0.92 + rIdx * 0.72;
      room.box(5.6, sy, -10.95, 5.1, 0.08, 0.44, GOLD_DEEP, { layer: 'north' });
      for (let bIdx = 0; bIdx < 13; bIdx++) {
        room.box(3.3 + bIdx * 0.38, sy + 0.24, -10.92, 0.14, 0.38, 0.14, pick(BOTTLE_COLS, rIdx * 5 + bIdx), { layer: 'north', emit: 0.46 });
      }
    }
    // Carved Mahogany Cocktail Bar Counter + 5 Crimson Barstools!
    room.box(5.6, Y2 + 0.62, -8.2, 5.2, 1.18, 0.96, MAHOGANY[0]);
    room.box(5.6, Y2 + 1.24, -8.2, 5.4, 0.12, 1.14, MAHOGANY[1]);
    room.box(5.6, Y2 + 0.22, -7.62, 5.1, 0.06, 0.06, GOLD_BRIGHT, { emit: 0.20 }); // brass footrail
    for (let i = 0; i < 5; i++) {
      const bx = 3.6 + i * 1.0;
      room.box(bx, Y2 + 0.38, -7.2, 0.12, 0.72, 0.12, GOLD_DEEP);
      room.box(bx, Y2 + 0.78, -7.2, 0.46, 0.14, 0.46, CRIMSON);
    }

    // Grand Brick Fireplace (暖炉) with Crackling Animated Fire & Oil Painting!
    const fpx = 9.8, fpz = -5.6;
    room.box(fpx, Y2 + 1.65, fpz, 1.35, 3.25, 2.55, BRICK_COLS[0]);
    room.box(fpx - 0.12, Y2 + 1.72, fpz, 1.48, 0.18, 2.75, LIMESTONE[0]); // carved mantlepiece
    room.box(fpx - 0.46, Y2 + 0.64, fpz, 0.64, 1.12, 1.45, '#1e1a18');
    room.box(fpx - 0.44, Y2 + 0.48, fpz, 0.48, 0.56, 0.92, '#ff6818', { emit: 0.86 });
    const fpLamp = addLamp(room, fpx - 1.2, Y2 + 1.1, fpz, 13.0, 0.95, [1.0, 0.58, 0.22]);
    room.fires.push({ x: fpx - 0.48, y: Y2 + 0.52, z: fpz, s: 0.72, lamp: fpLamp, phase: 1.2 });
    // Framed oil painting above fireplace
    room.box(fpx - 0.70, Y2 + 2.55, fpz, 0.10, 1.24, 1.56, GOLD_BRIGHT, { emit: 0.16 });
    room.box(fpx - 0.74, Y2 + 2.55, fpz, 0.06, 0.98, 1.30, '#3e5e78');

    // 3 Tufted Leather Club Armchairs around Cocktail Table
    room.box(6.6, Y2 + 0.36, -3.2, 1.45, 0.10, 1.05, MAHOGANY[0]);
    for (const [lx, lz, ly] of [[4.8, -3.2, 1.5], [8.2, -3.2, -1.5], [6.6, -1.6, PI]]) {
      room.box(lx, Y2 + 0.32, lz, 0.96, 0.54, 0.92, LEATHER, { yaw: ly });
      room.box(lx, Y2 + 0.72, lz, 0.94, 0.44, 0.22, LEATHER, { yaw: ly });
    }
    addPerson(room, 5.6, Y2 + 0.08, -9.6, 0.0, 'bartender', '#f6f2e8', '#222630', 'idle', 8);
    addLamp(room, 6.2, Y2 + 3.6, -6.4, 16.0, 0.88, [1.0, 0.78, 0.44]);

    // -----------------------------------------------------------------------
    // 3F: ROYAL IMPERIAL SUITE & PRIVATE CLAWFOOT BATHTUB (ロイヤルスイート)
    // Stepped back to x ∈ [-7.4, +5.4], z ∈ [-8.8, +1.8] — 100% SUNLIT!
    // -----------------------------------------------------------------------
    buildParquetFloor(room, -7.4, 5.4, -8.8, 1.8, Y3);
    buildMeijiBrickWall(room, -7.3, -8.7, -7.3, 1.8, Y3, Y4, { interiorWood: true, layer: 'west' });
    buildMeijiBrickWall(room, -7.3, -8.7,  5.4, -8.7, Y3, Y4, { interiorWood: true, layer: 'north' });
    buildStoneBalustrade(room, -7.3, 1.7, 5.3, 1.7, Y3);
    buildStoneBalustrade(room,  5.3, -8.7, 5.3, 1.7, Y3);

    // Ornate Persian Palace Carpet
    room.box(-1.0, Y3 + 0.06, -3.2, 8.6, 0.05, 6.6, GOLD_DEEP);
    room.box(-1.0, Y3 + 0.08, -3.2, 7.9, 0.04, 6.0, CRIMSON);

    // Opulent Four-Poster Crimson-and-Gold Royal Canopy Bed (天蓋付きロイヤルベッド)!
    const bx = -3.8, bz = -4.6;
    room.box(bx, Y3 + 0.34, bz, 3.2, 0.56, 3.8, MAHOGANY[0]);
    room.box(bx, Y3 + 0.72, bz, 2.95, 0.28, 3.55, '#fbf6ec'); // crisp white mattress
    room.box(bx, Y3 + 0.86, bz + 0.35, 2.90, 0.20, 2.75, CRIMSON); // crimson velvet duvet
    room.box(bx, Y3 + 0.94, bz + 0.35, 2.40, 0.06, 2.25, GOLD_BRIGHT, { emit: 0.14 });
    room.box(bx - 0.65, Y3 + 0.94, bz - 1.28, 1.05, 0.24, 0.58, '#fbf4e4');
    room.box(bx + 0.65, Y3 + 0.94, bz - 1.28, 1.05, 0.24, 0.58, '#fbf4e4');
    // 4 Towering Gilded Canopy Posts + Draped Crimson-Gold Crown Valance!
    for (const dx of [-1.52, 1.52]) for (const dz of [-1.82, 1.82]) {
      room.box(bx + dx, Y3 + 1.82, bz + dz, 0.18, 3.45, 0.18, GOLD_BRASS, { emit: 0.16 });
      room.box(bx + dx, Y3 + 3.62, bz + dz, 0.26, 0.24, 0.26, GOLD_BRIGHT, { emit: 0.26 });
    }
    room.box(bx, Y3 + 3.42, bz, 3.24, 0.34, 3.84, CRIMSON);
    room.box(bx, Y3 + 3.22, bz, 3.30, 0.09, 3.90, GOLD_BRIGHT, { emit: 0.24 });

    // Antique Mahogany Writing Desk + Brass Lamp on West Side
    room.box(-6.0, Y3 + 0.54, -0.8, 1.15, 0.96, 1.85, MAHOGANY[0]);
    room.box(-6.0, Y3 + 1.22, -0.8, 0.26, 0.38, 0.26, '#ffe694', { emit: 0.78 });

    // Private Steaming Porcelain Clawfoot Bathtub (猫足バスタブ)!
    const tubX = 2.6, tubZ = -3.4;
    room.box(tubX, Y3 + 0.48, tubZ, 2.45, 0.76, 1.38, '#f8f6f0');
    room.box(tubX, Y3 + 0.88, tubZ, 2.55, 0.10, 1.48, '#ffffff');
    room.box(tubX, Y3 + 0.76, tubZ, 2.15, 0.16, 1.10, '#62d4dc', { emit: 0.42 }); // warm bath water
    for (const dx of [-0.95, 0.95]) for (const dz of [-0.48, 0.48]) {
      room.box(tubX + dx, Y3 + 0.10, tubZ + dz, 0.18, 0.18, 0.18, GOLD_BRIGHT, { emit: 0.24 }); // golden claw feet!
    }
    room.box(tubX + 1.18, Y3 + 1.08, tubZ, 0.14, 0.44, 0.18, GOLD_BRIGHT, { emit: 0.24 }); // brass faucet!
    room.steam.push({ x: tubX, y: Y3 + 1.02, z: tubZ, spread: 0.65, count: 8 });

    addPerson(room, -0.6, Y3 + 0.08, -1.6, 0.4, 'vip', '#8e2438', GOLD_BRIGHT, 'idle', 5);
    addLamp(room, -1.0, Y3 + 3.6, -3.4, 16.0, 0.92, [1.0, 0.84, 0.54]);

    // -----------------------------------------------------------------------
    // 4F: GRAND CLOCKWORK BELFRY (巨大黄金歯車機構 + 大時計文字盤×2)
    // Stepped back to x ∈ [-5.8, +2.6], z ∈ [-8.8, -1.4]
    // -----------------------------------------------------------------------
    const c4X = -1.6, c4Z = -5.1, c4W = 8.4, c4D = 7.4;
    buildParquetFloor(room, c4X - c4W * 0.5, c4X + c4W * 0.5, c4Z - c4D * 0.5, c4Z + c4D * 0.5, Y4);
    buildMeijiBrickWall(room, c4X - c4W * 0.5, c4Z - c4D * 0.5, c4X - c4W * 0.5, c4Z + c4D * 0.5, Y4, Y_ROOF, { layer: 'west' });
    buildMeijiBrickWall(room, c4X - c4W * 0.5, c4Z - c4D * 0.5, c4X + c4W * 0.5, c4Z - c4D * 0.5, Y4, Y_ROOF, { layer: 'north' });

    // Flanking Red-Brick Clock Face Piers with TWO Glowing Circular Clock Faces!
    // Left-Front Clock Pier (facing +Z)
    room.box(c4X - 2.6, Y4 + 2.3, c4Z + c4D * 0.44, 3.2, 4.6, 0.92, BRICK_COLS[0]);
    room.box(c4X - 2.6, Y4 + 4.5, c4Z + c4D * 0.44, 3.4, 0.28, 1.12, LIMESTONE[0]);
    buildClockFace(room, c4X - 2.6, Y4 + 2.45, c4Z + c4D * 0.5 + 0.06, 1.38, 0.0);

    // Right-Front Clock Pier (facing +X)
    room.box(c4X + c4W * 0.44, Y4 + 2.3, c4Z - 2.1, 0.92, 4.6, 3.2, BRICK_COLS[0]);
    room.box(c4X + c4W * 0.44, Y4 + 4.5, c4Z - 2.1, 1.12, 0.28, 3.4, LIMESTONE[0]);
    buildClockFace(room, c4X + c4W * 0.5 + 0.06, Y4 + 2.45, c4Z - 2.1, 1.38, PI * 0.5);

    // 5 MONUMENTAL INTERLOCKING GOLDEN BRASS CLOCKWORK GEARS & PENDULUM inside Belfry!
    buildClockworkGear(room, c4X + 0.2, Y4 + 2.85, c4Z - 0.8, 1.85, 16, 0.35, GOLD_BRASS);
    buildClockworkGear(room, c4X - 1.8, Y4 + 1.95, c4Z - 1.6, 1.25, 12, 0.35, GOLD_BRIGHT);
    buildClockworkGear(room, c4X + 1.7, Y4 + 1.65, c4Z - 0.1, 1.15, 12, 0.35, GOLD_DEEP);
    buildClockworkGear(room, c4X + 0.4, Y4 + 1.55, c4Z - 2.1, 1.35, 14, -0.45, GOLD_BRASS);
    buildClockworkGear(room, c4X - 0.8, Y4 + 3.35, c4Z - 2.2, 0.95, 10, 0.15, GOLD_BRIGHT);
    // Swinging Brass Pendulum rod & heavy gleaming disc
    room.box(c4X - 2.6, Y4 + 2.45, c4Z - 0.2, 0.10, 3.10, 0.10, GOLD_BRIGHT, { emit: 0.24 });
    room.box(c4X - 2.6, Y4 + 0.92, c4Z - 0.2, 0.78, 0.78, 0.24, GOLD_BRIGHT, { emit: 0.36 });
    addLamp(room, c4X, Y4 + 2.8, c4Z, 16.0, 1.10, [1.0, 0.86, 0.46]);

    // -----------------------------------------------------------------------
    // SNOW-DUSTED VERDIGRIS-COPPER MANSARD DOME ROOF + DORMERS + GOLDEN SPIRE!
    // -----------------------------------------------------------------------
    const rBaseW = c4W + 1.8, rBaseD = c4D + 1.8;
    // White limestone cornice crown under Mansard roof
    room.box(c4X, Y_ROOF + 0.08, c4Z, rBaseW + 0.4, 0.34, rBaseD + 0.4, LIMESTONE[0]);
    room.box(c4X, Y_ROOF + 0.28, c4Z, rBaseW + 0.2, 0.12, rBaseD + 0.2, SNOW_COLS[0]);

    const mansardLayers = 18;
    for (let k = 0; k < mansardLayers; k++) {
      const t = k / (mansardLayers - 1);
      // Iconic steep-then-curved French-Meiji Mansard Dome silhouette!
      const ry = Y_ROOF + 0.34 + t * 4.45;
      const taper = t < 0.70 ? (t * 0.48) : (0.336 + ((t - 0.70) / 0.30) * 0.56);
      const lw = rBaseW * (1 - taper);
      const ld = rBaseD * (1 - taper);
      room.box(c4X, ry, c4Z, lw, 0.28, ld, pick(COPPER_VERD, k));
      // Standing vertical copper seam ribs on front & right slopes
      if (k % 2 === 0 && k < 14) {
        const ribs = Math.max(4, Math.round(lw / 1.1));
        for (let i = 0; i < ribs; i++) {
          const rx = c4X - lw * 0.46 + (i / (ribs - 1)) * (lw * 0.92);
          room.box(rx, ry, c4Z + ld * 0.5 + 0.04, 0.08, 0.30, 0.08, '#36685c');
        }
      }
      // Soft winter snow blanket resting on upper crown & shoulder!
      if (k >= 12) {
        room.box(c4X, ry + 0.14, c4Z, lw * 0.92, 0.10, ld * 0.92, pick(SNOW_COLS, k));
      }
    }

    // Twin Ornate Arched Dormer Windows (ドーマー窓) on South (+Z) & East (+X) Mansard Slopes!
    // South Dormer
    room.box(c4X - 2.4, Y_ROOF + 1.85, c4Z + rBaseD * 0.42, 1.55, 1.75, 0.95, BRICK_COLS[0]);
    room.box(c4X - 2.4, Y_ROOF + 1.85, c4Z + rBaseD * 0.48, 0.92, 1.18, 0.16, '#ffe69c', { emit: 0.68 });
    room.box(c4X - 2.4, Y_ROOF + 2.84, c4Z + rBaseD * 0.42, 1.75, 0.24, 1.15, SNOW_COLS[0]);
    // East Dormer
    room.box(c4X + rBaseW * 0.42, Y_ROOF + 1.85, c4Z - 2.0, 0.95, 1.75, 1.55, BRICK_COLS[0]);
    room.box(c4X + rBaseW * 0.48, Y_ROOF + 1.85, c4Z - 2.0, 0.16, 1.18, 0.92, '#ffe69c', { emit: 0.68 });
    room.box(c4X + rBaseW * 0.42, Y_ROOF + 2.84, c4Z - 2.0, 1.15, 0.24, 1.75, SNOW_COLS[0]);

    // Gleaming Golden Imperial Spire (黄金尖塔) crowning the Clock Tower!
    const apexY = Y_ROOF + 4.95;
    room.box(c4X, apexY, c4Z, 1.45, 0.28, 1.45, COPPER_VERD[0]);
    room.box(c4X, apexY + 0.34, c4Z, 0.88, 0.42, 0.88, GOLD_DEEP);
    room.box(c4X, apexY + 0.82, c4Z, 0.54, 0.56, 0.54, GOLD_BRIGHT, { emit: 0.44 });
    room.box(c4X, apexY + 1.68, c4Z, 0.18, 1.28, 0.18, '#ffe684', { emit: 0.64 });
    addLamp(room, c4X, apexY + 1.4, c4Z, 12.0, 0.72, [1.0, 0.88, 0.46]);

    // Museum daylight fill lights
    addLamp(room,  6.5, 15.0,  9.5, 28.0, 0.68, [1.0, 0.94, 0.84]);
    addLamp(room, -6.5, 11.0, 11.0, 24.0, 0.58, [1.0, 0.90, 0.78]);

    const exitDoorBox = { min: [-2.0, 0, 10.5], max: [4.0, 3.6, 12.6] };
    const spec = { title, w: W, d: D, floors: 4, fh: 4.6, theme: 'taisho' };
    return { room, bounds: { w: W, h: H_TOTAL, d: D }, exitDoorBox, spec };
  }

  H.InteriorClockHotel = { build };
})();
