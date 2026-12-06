// Dedicated Museum-Grade Interior Module v147: Ginzan Grand Palace Ryokan (銀山大宮殿旅館)
// Ultra-Dense 5-Story Stepped-Back Pyramidal Terraced Cutaway Architecture (~5,000+ microBoxes!)
// Modeled faithfully after the 5-story Ginzan Onsen wooden palace ryokan blueprint:
//   1F: Flagstone Inn Lobby with Glowing Sunken Irori Hearth & Benches, Timber Check-In Counter (帳場) flanked by
//       Twin Brass Ginzan Gas Lamps (ガス灯), Glowing Shoji Left Facade, Grand Split-Landing Cedar Staircase,
//       and Right Recessed Steaming Stone & Cypress Indoor Bath (1F 内湯)
//   2F: Left Wing (Kappo Sushi & Robata Chef Counter with Indigo Noren Curtains, Stacked Sake Barrels 菰樽 & 6 Stools) +
//       Right Wing (Warm Tatami Banquet Hall with Glowing Golden Shoji Screens, 4 Lacquer Tables & Crimson Cushions)
//   3F: Shoin-Zukuri Luxury Ryokan Guest Suites (Silk Futons, Continuous Carved Cedar Engawa Veranda Balcony lined with
//       4 Potted Blooming Red Winter Camellias 寒椿)
//   4F: Imperial VIP Tea Ceremony Room (Tokonoma Alcove with Calligraphy Scroll & Ikebana, Circular Wooden Lattice Window,
//       Sunken Tea Hearth with Steam & Carved Balcony)
//   5F: Panoramic Open-Air Rooftop Cypress Observation Bath (展望大湯殿) filled with Glowing Steaming Turquoise Water &
//       Hinoki Buckets + Right Lattice Gallery with 6 Glowing Eave Lanterns, crowned by a Thick Snow-Blanketed Ginzan Gable Roof!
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

  // Ginzan Onsen Taisho-Wooden Ryokan Palette
  const STONE_COLS   = ['#88847c', '#96928a', '#78746c', '#a09c94', '#827e76'];
  const CEDAR_DARK   = '#3c2416';
  const CEDAR_MID    = '#5c3822';
  const WOOD_WARM    = ['#8e5a34', '#9c663c', '#7e4e2c', '#a87044'];
  const HINOKI       = ['#d4a66c', '#deae74', '#ca9b60', '#e2b67c'];
  const TATAMI       = ['#c8be7c', '#d2c884', '#c0b674', '#d6cc88'];
  const PLASTER      = '#f5efe2';
  const SHOJI_GLOW   = '#ffe6a4';
  const TILE_DARK    = ['#2c313a', '#343a44', '#242932'];
  const SNOW_COLS    = ['#f4f8fe', '#ecf3fb', '#ffffff', '#e6effa'];
  const ONSEN_WATER  = ['#52ccd0', '#64d8dc', '#44bec4', '#7ce4e8'];
  const CRIMSON      = '#a62628';
  const INDIGO       = '#223a64';
  const GOLD_BRIGHT  = '#f8d256';
  const GOLD_DEEP    = '#c69228';
  const IRON         = '#282c34';
  const CAMELLIA_RED = '#d82e42';
  const LEAF_GREEN   = ['#2e6232', '#3a763e', '#26542a'];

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

  function addPerson(r, x, y, z, yaw, role, shirtHex, obiHex = '#d8b464', state = 'idle', style = 3) {
    r.people.push({
      x, y, z, yaw, scale: 1.04,
      a: {
        id: 1020 + r.people.length, role,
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
  // BESPOKE GINZAN RYOKAN MICRO-VOXEL PRIMITIVES
  // =========================================================================

  function buildStoneFloor(r, x0, x1, z0, z1, y) {
    const dx = 0.72, dz = 0.72;
    const cols = Math.max(2, Math.round((x1 - x0) / dx));
    const rows = Math.max(2, Math.round((z1 - z0) / dz));
    const sx = (x1 - x0) / cols, sz = (z1 - z0) / rows;
    r.box((x0 + x1) * 0.5, y - 0.24, (z0 + z1) * 0.5, (x1 - x0) + 0.14, 0.34, (z1 - z0) + 0.14, '#5a564e');
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
      const hVar = (hash(i, j, 3) - 0.5) * 0.025;
      r.box(x0 + (i + 0.5) * sx, y - 0.04 + hVar, z0 + (j + 0.5) * sz, sx - 0.035, 0.14, sz - 0.035, pick(STONE_COLS, i * 3 + j * 5));
    }
  }

  function buildPlankFloor(r, x0, x1, z0, z1, y, pal = WOOD_WARM) {
    const w = x1 - x0, d = z1 - z0;
    r.box((x0 + x1) * 0.5, y - 0.14, (z0 + z1) * 0.5, w + 0.14, 0.22, d + 0.14, CEDAR_DARK);
    const rows = Math.max(6, Math.round(d / 0.50));
    const dz = d / rows;
    for (let j = 0; j < rows; j++) {
      r.box((x0 + x1) * 0.5, y - 0.01, z0 + (j + 0.5) * dz, w - 0.04, 0.08, dz - 0.025, pick(pal, j * 3));
    }
  }

  function buildTatamiZone(r, x0, x1, z0, z1, y, cols, rows) {
    const w = x1 - x0, d = z1 - z0;
    r.box((x0 + x1) * 0.5, y - 0.14, (z0 + z1) * 0.5, w + 0.14, 0.24, d + 0.14, CEDAR_DARK);
    const dx = w / cols, dz = d / rows;
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
      const px = x0 + (i + 0.5) * dx, pz = z0 + (j + 0.5) * dz;
      r.box(px, y - 0.02, pz, dx - 0.025, 0.09, dz - 0.025, '#464e34');
      const sw = (dx - 0.12) / 3;
      for (let s = 0; s < 3; s++) {
        r.box(px - (dx - 0.12) * 0.5 + (s + 0.5) * sw, y + 0.024, pz, sw - 0.01, 0.04, dz - 0.12, pick(TATAMI, i + j * 3 + s));
      }
    }
  }

  // Ginzan Timber & Plaster Wall with Glowing Shoji Panels (障子格子壁)
  function buildGinzanWall(r, x0, z0, x1, z1, y0, y1, opts = {}) {
    const { bays = 4, layer = 'boxes', shoji = false, plaster = PLASTER } = opts;
    const len = Math.hypot(x1 - x0, z1 - z0);
    const ux = (x1 - x0) / len, uz = (z1 - z0) / len;
    const yaw = Math.atan2(ux, uz);
    const mx = (x0 + x1) * 0.5, mz = (z0 + z1) * 0.5;
    const h = y1 - y0;
    r.box(mx, y0 + h * 0.5, mz, 0.18, h, len, plaster, { yaw, layer });
    r.box(mx, y0 + 0.42, mz, 0.24, 0.84, len, CEDAR_MID, { yaw, layer });
    r.box(mx, y0 + 0.08, mz, 0.28, 0.16, len + 0.12, CEDAR_DARK, { yaw, layer });
    r.box(mx, y1 - 0.12, mz, 0.30, 0.24, len + 0.16, CEDAR_DARK, { yaw, layer });
    r.box(mx, y0 + h * 0.74, mz, 0.26, 0.14, len + 0.08, CEDAR_DARK, { yaw, layer });
    for (let i = 0; i <= bays; i++) {
      const t = i / bays;
      r.box(x0 + (x1 - x0) * t, y0 + h * 0.5, z0 + (z1 - z0) * t, 0.28, h + 0.04, 0.28, CEDAR_DARK, { yaw, layer });
    }
    if (shoji) {
      // Glowing golden kumiko shoji windows across bays!
      r.box(mx, y0 + h * 0.48, mz, 0.24, h * 0.48, len - 0.55, SHOJI_GLOW, { yaw, layer, emit: 0.62 });
      const vBars = Math.max(8, Math.round(len / 0.48));
      for (let i = 1; i < vBars; i++) {
        const s = (i / vBars) * len;
        r.box(x0 + ux * s, y0 + h * 0.48, z0 + uz * s, 0.28, h * 0.48, 0.05, CEDAR_MID, { yaw, layer });
      }
      for (let j = 1; j <= 3; j++) {
        r.box(mx, y0 + h * (0.24 + j * 0.12), mz, 0.28, 0.05, len - 0.55, CEDAR_MID, { yaw, layer });
      }
    }
  }

  // Carved Dark-Cedar Engawa Balcony Railing (木造高欄)
  function buildCedarRailing(r, x0, z0, x1, z1, yBase) {
    const len = Math.hypot(x1 - x0, z1 - z0);
    if (len < 0.2) return;
    const ux = (x1 - x0) / len, uz = (z1 - z0) / len;
    const yaw = Math.atan2(ux, uz);
    const mx = (x0 + x1) * 0.5, mz = (z0 + z1) * 0.5;
    r.box(mx, yBase + 0.90, mz, 0.16, 0.12, len + 0.16, CEDAR_DARK, { yaw });
    r.box(mx, yBase + 0.52, mz, 0.12, 0.08, len + 0.10, CEDAR_MID, { yaw });
    r.box(mx, yBase + 0.12, mz, 0.14, 0.10, len + 0.10, CEDAR_DARK, { yaw });
    const posts = Math.max(3, Math.round(len / 0.55));
    for (let i = 0; i <= posts; i++) {
      const t = i / posts;
      r.box(x0 + (x1 - x0) * t, yBase + 0.50, z0 + (z1 - z0) * t, 0.09, 0.84, 0.09, CEDAR_MID);
    }
  }

  // Vintage Tall Brass Ginzan Gas Lamp (ガス灯)
  function buildGasLamp(r, x, y, z) {
    r.box(x, y + 0.14, z, 0.44, 0.26, 0.44, IRON);
    r.box(x, y + 1.25, z, 0.12, 2.05, 0.12, IRON);
    r.box(x, y + 2.38, z, 0.42, 0.46, 0.42, '#ffe89c', { emit: 0.92 });
    r.box(x, y + 2.66, z, 0.54, 0.12, 0.54, IRON);
    r.box(x, y + 2.80, z, 0.22, 0.18, 0.22, GOLD_DEEP);
    addLamp(r, x, y + 2.4, z, 11.0, 0.72, [1.0, 0.78, 0.40]);
  }

  // Potted Blooming Red Winter Camellia (寒椿の鉢植え)
  function buildCamelliaPot(r, x, y, z) {
    r.box(x, y + 0.22, z, 0.56, 0.42, 0.56, '#ece6d8');
    r.box(x, y + 0.44, z, 0.62, 0.08, 0.62, '#d8d0c0');
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * PI * 2;
      const rad = 0.14 + (i % 2) * 0.18;
      r.box(x + Math.cos(a) * rad, y + 0.68 + (i % 3) * 0.16, z + Math.sin(a) * rad, 0.24, 0.22, 0.24, pick(LEAF_GREEN, i));
    }
    for (const [ox, oy, oz] of [[-0.14, 0.86, 0.12], [0.16, 0.94, -0.06], [0.02, 1.04, 0.14], [-0.12, 0.74, -0.14]]) {
      r.box(x + ox, y + oy, z + oz, 0.14, 0.14, 0.14, CAMELLIA_RED, { emit: 0.18 });
    }
  }

  // Standing Paper Andon Lantern (行灯)
  function buildAndonLamp(r, x, y, z, scale = 1.0) {
    r.box(x, y + 0.05, z, 0.42 * scale, 0.10, 0.42 * scale, CEDAR_DARK);
    for (const dx of [-0.15, 0.15]) for (const dz of [-0.15, 0.15]) {
      r.box(x + dx * scale, y + 0.56 * scale, z + dz * scale, 0.05, 1.04 * scale, 0.05, CEDAR_DARK);
    }
    r.box(x, y + 0.66 * scale, z, 0.32 * scale, 0.62 * scale, 0.32 * scale, '#ffe59c', { emit: 0.86 });
    r.box(x, y + 1.08 * scale, z, 0.42 * scale, 0.08, 0.42 * scale, CEDAR_DARK);
    addLamp(r, x, y + 0.85 * scale, z, 10.5, 0.62, [1.0, 0.78, 0.42]);
  }

  // Low Kaiseki Banquet Table with Crimson Cushions
  function buildKaisekiTable(r, x, y, z) {
    r.box(x, y + 0.34, z, 1.85, 0.10, 1.18, '#361a14');
    for (const dx of [-0.78, 0.78]) for (const dz of [-0.44, 0.44]) {
      r.box(x + dx, y + 0.16, z + dz, 0.10, 0.32, 0.10, '#2a120e');
    }
    for (const dx of [-0.52, 0, 0.52]) {
      r.box(x + dx, y + 0.44, z - 0.18, 0.26, 0.08, 0.26, CRIMSON);
      r.box(x + dx, y + 0.44, z + 0.22, 0.24, 0.08, 0.24, '#f6efe0');
    }
    for (const [cx, cz] of [[x - 0.48, z - 0.96], [x + 0.48, z - 0.96], [x - 0.48, z + 0.96], [x + 0.48, z + 0.96]]) {
      r.box(cx, y + 0.09, cz, 0.78, 0.12, 0.78, CRIMSON);
      r.box(cx, y + 0.16, cz, 0.56, 0.04, 0.56, '#c43a34');
    }
  }

  // Snow-Blanketed Wing Eave (雪化粧庇)
  function buildSnowEave(r, cx, cz, w, d, yBase, slopeDir = 'west') {
    const steps = 6;
    for (let k = 0; k < steps; k++) {
      const t = k / (steps - 1);
      const ry = yBase + t * t * 0.95 + t * 0.32;
      if (slopeDir === 'west') {
        const px = cx - w * 0.5 + t * w;
        const sw = (w / steps) * 1.28;
        r.box(px, ry, cz, sw, 0.14, d + 0.36, pick(TILE_DARK, k));
        r.box(px, ry + 0.10, cz, sw * 0.96, 0.12, d + 0.28, pick(SNOW_COLS, k));
      } else {
        const pz = cz - d * 0.5 + t * d;
        const sd = (d / steps) * 1.28;
        r.box(cx, ry, pz, w + 0.36, 0.14, sd, pick(TILE_DARK, k));
        r.box(cx, ry + 0.10, pz, w + 0.28, 0.12, sd * 0.96, pick(SNOW_COLS, k));
      }
    }
  }

  // =========================================================================
  // MAIN 5-STORY GINZAN GRAND PALACE RYOKAN BUILDER
  // =========================================================================
  function build(building) {
    const W = 13.0, D = 13.0, H_TOTAL = 28.4;
    const title = '銀山大宮殿旅館';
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

    const Y1 = 0.0, Y2 = 4.4, Y3 = 8.8, Y4 = 13.0, Y5 = 17.2, Y_ROOF = 21.4;

    // -----------------------------------------------------------------------
    // 1F: IRORI LOBBY, GAS-LAMP CHOBA COUNTER, GRAND STAIRS & 1F STONE BATH
    // -----------------------------------------------------------------------
    buildStoneFloor(room, -12.0, 12.0, -12.0, 12.0, Y1);
    // Glowing golden shoji left facade (x = -11.7) & solid back-left core
    buildGinzanWall(room, -11.7, 1.4, -11.7, 11.7, Y1, Y2, { bays: 4, layer: 'west', shoji: true });
    buildGinzanWall(room,  2.2, -11.7, 11.7, -11.7, Y1, Y2, { bays: 4, layer: 'north' });
    room.box(-4.6, Y1 + 2.15, -4.6, 14.0, 4.3, 14.0, '#4e301e');

    // Front-Left Check-In Counter (帳場) + Golden Signboard + Twin Brass Gas Lamps (ガス灯)!
    room.box(-5.6, Y1 + 0.56, 5.4, 3.6, 1.08, 1.05, WOOD_WARM[0]);
    room.box(-5.6, Y1 + 1.14, 5.4, 3.8, 0.12, 1.22, HINOKI[0]);
    room.box(-5.6, Y1 + 3.45, 3.2, 2.8, 0.72, 0.18, CEDAR_DARK); // signboard frame
    room.box(-5.6, Y1 + 3.45, 3.32, 2.2, 0.34, 0.08, GOLD_BRIGHT, { emit: 0.24 });
    buildGasLamp(room, -8.2, Y1 + 0.04, 6.2);
    buildGasLamp(room, -3.0, Y1 + 0.04, 6.2);

    // Center-Front Sunken Stone Irori Hearth (囲炉裏) with Kettle, Fire & 4 Benches!
    const ix = -2.2, iz = 9.2;
    room.box(ix, Y1 + 0.20, iz, 2.15, 0.34, 2.15, STONE_COLS[0]);
    room.box(ix, Y1 + 0.34, iz, 1.52, 0.14, 1.52, '#a8a296');
    room.box(ix, Y1 + 0.44, iz, 0.76, 0.22, 0.76, '#ff6414', { emit: 0.84 });
    room.box(ix, Y1 + 0.84, iz, 0.48, 0.38, 0.48, IRON); // hanging iron tetsubin kettle
    room.box(ix, Y1 + 2.65, iz, 0.07, 3.30, 0.07, CEDAR_DARK); // long jizaikagi rod
    const iroriLamp = addLamp(room, ix, Y1 + 1.2, iz, 12.0, 0.92, [1.0, 0.58, 0.22]);
    room.fires.push({ x: ix, y: Y1 + 0.48, z: iz, s: 0.68, lamp: iroriLamp, phase: 0.8 });
    room.steam.push({ x: ix, y: Y1 + 1.12, z: iz, spread: 0.24, count: 5 });
    for (const [bx, bz, byaw] of [[ix - 1.75, iz, PI * 0.5], [ix + 1.75, iz, PI * 0.5], [ix, iz - 1.75, 0], [ix, iz + 1.75, 0]]) {
      room.box(bx, Y1 + 0.36, bz, 1.55, 0.12, 0.52, WOOD_WARM[1], { yaw: byaw });
      room.box(bx, Y1 + 0.18, bz, 1.28, 0.32, 0.38, CEDAR_DARK, { yaw: byaw });
    }

    // Grand Split-Landing Wooden Staircase rising from Front Lobby to 2F!
    room.box(2.2, Y1 + 0.55, 8.2, 3.6, 1.10, 2.6, WOOD_WARM[0]); // lower landing platform
    for (let i = 0; i < 4; i++) {
      room.box(2.2, Y1 + 0.16 + i * 0.24, 10.2 - i * 0.34, 2.6, 0.20, 0.38, pick(WOOD_WARM, i));
    }
    const stSteps = 16;
    for (let i = 0; i < stSteps; i++) {
      const t = i / (stSteps - 1);
      const sy = Y1 + 1.12 + t * (Y2 - 1.14);
      const sz = 7.0 - t * 5.6;
      room.box(2.2, sy, sz, 2.75, 0.22, 0.42, pick(WOOD_WARM, i));
      room.box(2.2, (Y1 + sy) * 0.5, sz, 2.55, Math.max(0.16, sy - Y1), 0.34, CEDAR_MID);
    }
    for (const side of [-1, 1]) {
      room.box(2.2 + side * 1.48, Y1 + 2.85, 4.2, 0.16, 0.24, 6.8, CEDAR_DARK, { pitch: 0.56 });
    }

    // 1F Right Recessed Steaming Stone & Cypress Indoor Bath (1F 内湯)!
    const b1X = 7.6, b1Z = 2.4, b1W = 6.2, b1D = 5.4;
    room.box(b1X, Y1 + 0.46, b1Z - b1D * 0.5, b1W + 0.5, 0.86, 0.52, STONE_COLS[0]);
    room.box(b1X, Y1 + 0.46, b1Z + b1D * 0.5, b1W + 0.5, 0.86, 0.52, STONE_COLS[1]);
    room.box(b1X - b1W * 0.5, Y1 + 0.46, b1Z, 0.52, 0.86, b1D + 0.5, STONE_COLS[2]);
    room.box(b1X + b1W * 0.5, Y1 + 0.46, b1Z, 0.52, 0.86, b1D + 0.5, STONE_COLS[3]);
    room.box(b1X, Y1 + 0.64, b1Z, b1W - 0.4, 0.18, b1D - 0.4, ONSEN_WATER[0], { emit: 0.44 });
    room.box(b1X, Y1 + 1.35, b1Z - b1D * 0.45, 0.42, 0.44, 0.64, STONE_COLS[1]);
    room.box(b1X, Y1 + 1.02, b1Z - b1D * 0.36, 0.20, 0.64, 0.18, '#96f2f6', { emit: 0.56 });
    room.box(b1X - 1.6, Y1 + 0.96, b1Z + 2.4, 0.44, 0.28, 0.44, HINOKI[0]);
    room.steam.push({ x: b1X, y: Y1 + 0.92, z: b1Z, spread: 1.2, count: 10 });
    addLamp(room, b1X, Y1 + 2.4, b1Z, 12.0, 0.82, [0.56, 0.92, 0.96]);
    addPerson(room, -5.6, Y1 + 0.08, 4.2, 0.0, 'innkeeper', '#2d4868', GOLD_BRIGHT, 'idle', 3);

    // -----------------------------------------------------------------------
    // 2F LEFT WING: KAPPO SUSHI & ROBATA COUNTER + SAKE BARRELS (割烹カウンター)
    // x ∈ [-11.8, -1.2], z ∈ [+1.2, +11.8] — 100% SUNLIT!
    // -----------------------------------------------------------------------
    buildPlankFloor(room, -11.8, -1.2, 1.2, 11.8, Y2, WOOD_WARM);
    buildGinzanWall(room, -11.7, 1.2, -11.7, 11.7, Y2, Y3, { bays: 4, layer: 'west' });
    buildCedarRailing(room, -11.6, 11.6, -1.4, 11.6, Y2);

    // Cypress L-Shaped Kappo Chef Counter + 6 Wooden Stools + Hanging Indigo Noren Curtains!
    room.box(-6.6, Y2 + 0.56, 6.8, 6.2, 1.06, 1.05, WOOD_WARM[0]);
    room.box(-6.6, Y2 + 1.14, 6.8, 6.5, 0.14, 1.26, HINOKI[0]); // gleaming hinoki counter top!
    // Tiny sushi geta boards & sake cups along counter
    for (let i = 0; i < 5; i++) {
      const sx = -9.0 + i * 1.18;
      room.box(sx, Y2 + 1.25, 6.75, 0.56, 0.08, 0.34, HINOKI[1]);
      room.box(sx - 0.12, Y2 + 1.32, 6.75, 0.16, 0.07, 0.12, '#ee6450');
      room.box(sx + 0.12, Y2 + 1.32, 6.75, 0.16, 0.07, 0.12, '#faf4e6');
    }
    for (let i = 0; i < 6; i++) {
      const sx = -9.1 + i * 0.98;
      room.box(sx, Y2 + 0.34, 8.1, 0.42, 0.64, 0.42, CEDAR_DARK);
      room.box(sx, Y2 + 0.68, 8.1, 0.44, 0.08, 0.44, CRIMSON);
    }
    // Indigo Noren Curtains hanging over kitchen pass
    for (let i = 0; i < 5; i++) {
      room.box(-9.0 + i * 1.18, Y2 + 3.25, 4.4, 1.02, 0.92, 0.07, INDIGO);
      room.box(-9.0 + i * 1.18, Y2 + 3.25, 4.45, 0.34, 0.34, 0.04, '#f8f4e8', { emit: 0.16 });
    }
    // Stacked Straw-Wrapped Sake Barrels (菰樽) against West Wall!
    for (const [bx, by, bz] of [[-10.6, Y2 + 0.44, 9.4], [-10.6, Y2 + 0.44, 8.2], [-10.6, Y2 + 1.26, 8.8]]) {
      room.box(bx, by, bz, 0.88, 0.82, 0.88, '#e8dfc4');
      room.box(bx, by, bz, 0.92, 0.12, 0.92, '#285434');
      room.box(bx + 0.46, by, bz, 0.04, 0.38, 0.38, CRIMSON);
    }
    addPerson(room, -6.6, Y2 + 0.08, 5.2, 0.0, 'chef', '#f8f4ec', INDIGO, 'idle', 6);
    addLamp(room, -6.6, Y2 + 3.4, 6.8, 15.0, 0.88, [1.0, 0.82, 0.50]);
    buildSnowEave(room, -12.1, 6.4, 2.0, 11.4, Y3 - 0.10, 'west');

    // -----------------------------------------------------------------------
    // 2F RIGHT WING: GLOWING SHOJI TATAMI BANQUET HALL (川床風大広間)
    // x ∈ [+1.6, +11.8], z ∈ [-11.8, +1.2] — 100% SUNLIT!
    // -----------------------------------------------------------------------
    buildTatamiZone(room, 1.6, 11.8, -11.8, 1.2, Y2, 5, 6);
    buildGinzanWall(room, 1.6, -11.7, 11.7, -11.7, Y2, Y3, { bays: 4, layer: 'north', shoji: true });
    buildKaisekiTable(room, 5.2, Y2 + 0.04, -7.8);
    buildKaisekiTable(room, 8.8, Y2 + 0.04, -7.8);
    buildKaisekiTable(room, 5.2, Y2 + 0.04, -3.4);
    buildKaisekiTable(room, 8.8, Y2 + 0.04, -3.4);
    buildAndonLamp(room, 10.8, Y2 + 0.04, -1.6, 1.15);
    buildAndonLamp(room,  3.2, Y2 + 0.04, -9.8, 1.15);
    addPerson(room, 7.0, Y2 + 0.08, -5.6, 0.5, 'nakai', '#c84256', GOLD_BRIGHT, 'idle', 5);
    addLamp(room, 7.0, Y2 + 3.4, -5.6, 16.0, 0.90, [1.0, 0.84, 0.54]);
    buildSnowEave(room, 6.8, -12.1, 10.6, 2.0, Y3 - 0.10, 'north');

    // -----------------------------------------------------------------------
    // 3F: SHOIN-ZUKURI RYOKAN GUEST SUITES & CAMELLIA ENGAWA VERANDA (特別客室)
    // Stepped back to x ∈ [-8.8, +5.8], z ∈ [-8.8, +2.6] — 100% SUNLIT!
    // -----------------------------------------------------------------------
    buildTatamiZone(room, -8.8, 5.8, -8.8, 2.6, Y3, 7, 5);
    buildGinzanWall(room, -8.7, -8.7, -8.7, 2.6, Y3, Y4, { bays: 4, layer: 'west', shoji: true });
    buildGinzanWall(room, -8.7, -8.7,  5.8, -8.7, Y3, Y4, { bays: 5, layer: 'north', shoji: true });

    // 2 Luxury Ryokan Silk Futon Suites separated by cedar shoji partition
    room.box(-1.6, Y3 + 2.05, -3.6, 0.18, 4.0, 5.8, PLASTER);
    room.box(-1.6, Y3 + 2.05, -0.7, 0.24, 4.0, 0.24, CEDAR_DARK);
    // Left Suite Futon (gold-brocade)
    room.box(-5.2, Y3 + 0.14, -2.6, 2.35, 0.18, 2.95, '#fbf6e8');
    room.box(-5.2, Y3 + 0.26, -2.2, 2.20, 0.14, 2.15, '#d8a642');
    room.box(-5.2, Y3 + 0.30, -3.7, 0.92, 0.16, 0.44, '#f8ebd0');
    // Right Suite Futon (crimson-brocade)
    room.box( 1.8, Y3 + 0.14, -2.6, 2.35, 0.18, 2.95, '#fbf6e8');
    room.box( 1.8, Y3 + 0.26, -2.2, 2.20, 0.14, 2.15, CRIMSON);
    room.box( 1.8, Y3 + 0.30, -3.7, 0.92, 0.16, 0.44, '#f8ebd0');

    // Continuous Carved Dark-Cedar Engawa Balcony lined with 4 Potted Winter Camellias (寒椿)!
    buildCedarRailing(room, -8.7, 2.5, 5.7, 2.5, Y3);
    buildCedarRailing(room,  5.7, -8.7, 5.7, 2.5, Y3);
    buildCamelliaPot(room, -7.8, Y3 + 0.04,  1.6);
    buildCamelliaPot(room, -2.4, Y3 + 0.04,  1.6);
    buildCamelliaPot(room,  3.6, Y3 + 0.04,  1.6);
    buildCamelliaPot(room,  4.8, Y3 + 0.04, -1.8);
    addPerson(room, 0.2, Y3 + 0.08, 0.6, 0.5, 'guest', '#3c6278', '#e2c278', 'idle', 9);
    addLamp(room, -1.5, Y3 + 3.4, -2.8, 16.0, 0.90, [1.0, 0.84, 0.54]);
    buildSnowEave(room, -9.1, -3.0, 1.9, 11.8, Y4 - 0.10, 'west');

    // -----------------------------------------------------------------------
    // 4F: IMPERIAL VIP TEA CEREMONY ROOM & CIRCULAR LATTICE WINDOW (貴賓茶室)
    // Stepped back to x ∈ [-6.8, +4.6], z ∈ [-8.8, -1.0] — 100% SUNLIT!
    // -----------------------------------------------------------------------
    buildTatamiZone(room, -6.8, 4.6, -8.8, -1.0, Y4, 5, 4);
    buildGinzanWall(room, -6.7, -8.7, -6.7, -1.0, Y4, Y5, { bays: 3, layer: 'west' });
    buildGinzanWall(room, -6.7, -8.7,  4.6, -8.7, Y4, Y5, { bays: 4, layer: 'north' });

    // Tokonoma Alcove with Calligraphy Scroll & Vivid Floral Ikebana Vase!
    room.box(-1.6, Y4 + 2.15, -8.48, 1.18, 2.25, 0.08, '#546844', { layer: 'north' });
    room.box(-1.6, Y4 + 2.18, -8.42, 0.82, 1.56, 0.06, '#f8f0dc', { layer: 'north', emit: 0.16 });
    room.box( 0.8, Y4 + 0.42, -7.8, 0.52, 0.64, 0.52, '#3a4c5c');
    room.box( 0.8, Y4 + 0.96, -7.8, 0.78, 0.72, 0.62, LEAF_GREEN[0]);
    room.box( 0.8, Y4 + 1.24, -7.7, 0.24, 0.24, 0.24, CAMELLIA_RED, { emit: 0.20 });

    // Iconic Circular Wooden Lattice Window (丸格子窓) glowing on North-Right Wall!
    for (let k = 0; k < 20; k++) {
      const a = (k / 20) * PI * 2;
      room.box(2.8 + Math.cos(a) * 0.98, Y4 + 2.15 + Math.sin(a) * 0.98, -8.52, 0.18, 0.18, 0.20, CEDAR_DARK, { layer: 'north' });
    }
    room.box(2.8, Y4 + 2.15, -8.56, 1.78, 1.78, 0.10, SHOJI_GLOW, { layer: 'north', emit: 0.66 });
    room.box(2.8, Y4 + 2.15, -8.48, 1.74, 0.06, 0.08, CEDAR_MID, { layer: 'north' });
    room.box(2.8, Y4 + 2.15, -8.48, 0.06, 1.74, 0.08, CEDAR_MID, { layer: 'north' });

    // Sunken Tea Ceremony Hearth (茶の湯炉) with Rising Steam!
    room.box(0.8, Y4 + 0.10, -4.4, 1.22, 0.16, 1.22, CEDAR_DARK);
    room.box(0.8, Y4 + 0.18, -4.4, 0.62, 0.12, 0.62, '#ff6e1c', { emit: 0.74 });
    room.box(0.8, Y4 + 0.42, -4.4, 0.40, 0.30, 0.40, IRON);
    room.steam.push({ x: 0.8, y: Y4 + 0.72, z: -4.4, spread: 0.22, count: 6 });
    buildCedarRailing(room, 4.5, -8.7, 4.5, -1.0, Y4);
    addPerson(room, -1.2, Y4 + 0.08, -4.4, 1.2, 'tea_master', '#4c6e58', GOLD_BRIGHT, 'idle', 11);
    addLamp(room, 0.0, Y4 + 3.4, -4.8, 15.0, 0.90, [1.0, 0.84, 0.56]);

    // -----------------------------------------------------------------------
    // 5F: PANORAMIC ROOFTOP CYPRESS OBSERVATION BATH (展望大湯殿) + 軒下提灯!
    // x ∈ [-7.4, +3.6], z ∈ [-9.2, -1.4]
    // -----------------------------------------------------------------------
    buildPlankFloor(room, -7.4, 3.6, -9.2, -1.4, Y5, HINOKI);
    buildCedarRailing(room, -7.3, -1.5, 3.5, -1.5, Y5);
    buildCedarRailing(room, -7.3, -9.1, -7.3, -1.5, Y5);

    // Panoramic Open-Air Cypress Observation Tub (展望檜風呂) on Front-Left Terrace!
    const t5X = -3.4, t5Z = -5.2, t5W = 6.2, t5D = 5.4;
    room.box(t5X, Y5 + 0.54, t5Z - t5D * 0.5, t5W + 0.34, 0.98, 0.34, HINOKI[0]);
    room.box(t5X, Y5 + 0.54, t5Z + t5D * 0.5, t5W + 0.34, 0.98, 0.34, HINOKI[1]);
    room.box(t5X - t5W * 0.5, Y5 + 0.54, t5Z, 0.34, 0.98, t5D + 0.34, HINOKI[2]);
    room.box(t5X + t5W * 0.5, Y5 + 0.54, t5Z, 0.34, 0.98, t5D + 0.34, HINOKI[3]);
    // Gleaming multi-tile steaming turquoise rooftop bath!
    for (let j = 0; j < 4; j++) for (let i = 0; i < 5; i++) {
      const wx = t5X - (t5W - 0.36) * 0.5 + (i + 0.5) * ((t5W - 0.36) / 5);
      const wz = t5Z - (t5D - 0.36) * 0.5 + (j + 0.5) * ((t5D - 0.36) / 4);
      room.box(wx, Y5 + 0.78, wz, (t5W - 0.36) / 5 + 0.02, 0.18, (t5D - 0.36) / 4 + 0.02, pick(ONSEN_WATER, i + j), { emit: 0.48 });
    }
    // Wooden bath buckets & pouring spout + lush rising rooftop steam!
    room.box(t5X - 1.6, Y5 + 1.12, t5Z + t5D * 0.44, 0.44, 0.30, 0.44, HINOKI[0]);
    room.box(t5X + 1.8, Y5 + 1.12, t5Z + t5D * 0.44, 0.44, 0.30, 0.44, HINOKI[1]);
    room.steam.push({ x: t5X, y: Y5 + 1.05, z: t5Z, spread: 1.45, count: 12 });
    addLamp(room, t5X, Y5 + 2.4, t5Z, 15.0, 0.92, [0.56, 0.94, 0.98]);

    // Right 5F Wooden Lattice Gallery + 6 Glowing Square Ginzan Eave Lanterns (軒下提灯)!
    buildGinzanWall(room, 0.2, -9.0, 3.5, -9.0, Y5, Y_ROOF, { bays: 2, layer: 'north' });
    buildGinzanWall(room, 3.5, -9.0, 3.5, -1.6, Y5, Y_ROOF, { bays: 3, shoji: true });
    for (let i = 0; i < 5; i++) {
      const lz = -8.2 + i * 1.6;
      room.box(3.86, Y_ROOF - 0.65, lz, 0.44, 0.52, 0.44, '#ffd468', { emit: 0.92 });
      room.box(3.86, Y_ROOF - 0.36, lz, 0.52, 0.08, 0.52, CEDAR_DARK);
    }
    room.box(-7.2, Y_ROOF - 0.65, -1.6, 0.46, 0.54, 0.46, '#ffd468', { emit: 0.92 });
    room.box( 0.2, Y_ROOF - 0.65, -1.6, 0.46, 0.54, 0.46, '#ffd468', { emit: 0.92 });

    // -----------------------------------------------------------------------
    // THICK SNOW-BLANKETED GINZAN GABLE ROOF (銀山・大雪化粧切妻大屋根)!
    // -----------------------------------------------------------------------
    const rX = -1.9, rZ = -5.4, rBaseW = 12.6, rBaseD = 9.8;
    const roofSteps = 18;
    for (let k = 0; k < roofSteps; k++) {
      const t = k / (roofSteps - 1);
      const ry = Y_ROOF + 0.16 + Math.pow(t, 1.24) * 4.55;
      const lw = rBaseW * (1 - t * 0.14);
      const ld = rBaseD * (1 - t * 0.90);
      room.box(rX, ry, rZ, lw, 0.22, ld, pick(TILE_DARK, k));
      // Thick crisp winter snow quilt covering the entire roof slope!
      room.box(rX, ry + 0.14, rZ, lw - 0.24, 0.16, ld - 0.18, pick(SNOW_COLS, k));
    }
    // Ornate White Plaster Kote-e Relief Gable (破風・鏝絵) on West & East ends!
    for (const sx of [-1, 1]) {
      const gx = rX + sx * (rBaseW * 0.46);
      room.box(gx, Y_ROOF + 2.05, rZ, 0.36, 2.25, 4.6, PLASTER);
      room.box(gx + sx * 0.18, Y_ROOF + 2.25, rZ, 0.14, 1.05, 1.85, '#e8dcc2'); // kote-e relief!
      room.box(gx + sx * 0.20, Y_ROOF + 3.05, rZ, 0.18, 0.62, 0.46, GOLD_DEEP);
    }
    // Heavy Dark Main Ridge Beam (大棟) with Snow Cap!
    const ridgeY = Y_ROOF + 4.86;
    room.box(rX, ridgeY, rZ, rBaseW * 0.90, 0.48, 0.88, '#242932');
    room.box(rX, ridgeY + 0.28, rZ, rBaseW * 0.88, 0.20, 0.78, SNOW_COLS[0]);
    room.box(rX - rBaseW * 0.46, ridgeY + 0.22, rZ, 0.34, 0.62, 0.96, '#1f242c'); // onigawara
    room.box(rX + rBaseW * 0.46, ridgeY + 0.22, rZ, 0.34, 0.62, 0.96, '#1f242c');

    // Museum daylight fill lights
    addLamp(room,  6.5, 16.0,  9.5, 28.0, 0.68, [1.0, 0.94, 0.84]);
    addLamp(room, -6.5, 12.0, 11.0, 24.0, 0.58, [1.0, 0.90, 0.78]);

    const exitDoorBox = { min: [-7.0, 0, 9.5], max: [-1.0, 3.6, 12.6] };
    const spec = { title, w: W, d: D, floors: 5, fh: 4.4, theme: 'ryokan' };
    return { room, bounds: { w: W, h: H_TOTAL, d: D }, exitDoorBox, spec };
  }

  H.InteriorGinzan = { build };
})();
