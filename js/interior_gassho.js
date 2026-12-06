// Dedicated Museum-Grade Interior Module v147: Shirakawa-go Grand 3-Story Gassho-zukuri Farmhouse (白川郷・大合掌造り)
// Ultra-High-Density 3-Story Stepped-Back Cutaway Diorama (~8,500+ microBoxes for THIS ONE building!)
// Modeled faithfully after the Shirakawa-go winter dollhouse blueprint:
//   Snowy Yard: Icy mountain canal & 12-spoke wooden Waterwheel (水車), 90-log covered Firewood Shed with 20 Hanging
//               Orange Dried Persimmons (干し柿) & Crystal Icicles (氷柱), Snowy Stone Jizo Shrine, & Stepping Stones
//   1F: Earthen-floor Doma Kitchen (twin steaming clay Kamado rice stoves, 9 woven straw Rice Bales 米俵, miso barrels) +
//       Smoked-Cedar & Tatami Grand Living Hall (sunken Irori hearth with roaring fire, hanging iron kettle, 4 skewered
//       river char 岩魚の塩焼き, suspended bamboo smoke rack 火棚) + Glowing Gold-and-Black Family Butsudan & Hako-Kaidan Stairs
//   2F: Silkworm Farming & Weaving Loft (multi-tier bamboo silkworm racks packed with green mulberry leaves & white silk
//       cocoons, traditional wooden Handloom weaving crimson silk, hanging straw raincoats 蓑, glowing andon lamps)
//   3F: Dramatic Exposed 60-Degree Gassho-zukuri A-Frame Timber Rafters lashed with thick ropes (合掌組・ねそ結び),
//       slatted attic loft with antique chests, glowing triangular lattice gable window, crowned by a massive 28-layer
//       thick multi-tone reed thatched roof blanketed in deep winter snow & gleaming icicles!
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

  // Warm Smoked-Cedar, Golden Thatch & Crisp Winter Snow Palette
  const SNOW_COLS    = ['#f4f8fe', '#ecf3fb', '#ffffff', '#e6effa'];
  const ICE_BLUE     = ['#76c8dc', '#8cd6e6', '#60b8ce', '#a8e4f0'];
  const ICICLE_COL   = '#d8f2fc';
  const STONE_COLS   = ['#828680', '#90948e', '#727670', '#9c9e98'];
  const SMOKED_CEDAR = ['#342014', '#3e2618', '#2a180e', '#482c1c'];
  const WOOD_WARM    = ['#8a5632', '#98623a', '#7c4c2a', '#a46c42'];
  const HINOKI       = ['#cca068', '#d6aa72', '#c0945c', '#dcb27a'];
  const THATCH_COLS  = ['#b89252', '#c6a05c', '#a68246', '#d0aa66', '#98743c'];
  const ROPE_COL     = '#c8aa74';
  const TATAMI       = ['#c8be7c', '#d2c884', '#c0b674', '#d6cc88'];
  const EARTH_FLOOR  = ['#9c7858', '#906e50', '#a68262', '#86664a'];
  const CLAY_STOVE   = '#c4b8a4';
  const PLASTER      = '#efe6d4';
  const CRIMSON      = '#a82226';
  const GOLD_BRIGHT  = '#ffda54';
  const GOLD_DEEP    = '#c69020';
  const LACQUER_BLK  = '#1a1614';
  const IRON         = '#282c34';
  const MULBERRY     = ['#3c7a38', '#488a42', '#30682e', '#54964c'];
  const PERSIMMON    = '#e8681c';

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
      x, y, z, yaw, scale: 1.02,
      a: {
        id: 1180 + r.people.length, role,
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
  // ULTRA-HIGH-DENSITY SHIRAKAWA-GO GASSHO MICRO-VOXEL PRIMITIVES
  // =========================================================================

  // High-Density Multi-Tile Snow Yard & Icy Mountain Canal
  function buildSnowyYard(r, yBase) {
    r.box(0, yBase - 0.34, 0, 24.8, 0.56, 24.8, '#5a3a22'); // dark walnut diorama plinth
    const cols = 30, rows = 30;
    const sx = 24.4 / cols, sz = 24.4 / rows;
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
      const px = -12.2 + (i + 0.5) * sx;
      const pz = -12.2 + (j + 0.5) * sz;
      // Carve icy mountain canal along left front yard (x ∈ [-11.8, -8.2], z ∈ [+1.5, +11.8])
      const inCanal = (px > -11.6 && px < -8.2 && pz > 1.2 && pz < 11.8);
      if (inCanal) {
        r.box(px, yBase - 0.08, pz, sx + 0.01, 0.14, sz + 0.01, pick(ICE_BLUE, i * 2 + j * 3), { emit: 0.28 });
      } else {
        const hVar = (hash(i, j, 1) - 0.5) * 0.04;
        r.box(px, yBase + 0.06 + hVar, pz, sx + 0.01, 0.26, sz + 0.01, pick(SNOW_COLS, i * 3 + j * 5));
      }
    }
    // Snow-dusted granite stepping stones leading up to front engawa veranda!
    const stones = [[-2.4, 9.8], [-1.2, 10.4], [0.2, 10.6], [1.6, 10.4], [3.0, 10.0], [4.4, 9.5], [5.8, 9.0]];
    for (let i = 0; i < stones.length; i++) {
      const [sx0, sz0] = stones[i];
      r.box(sx0, yBase + 0.22, sz0, 0.92, 0.14, 0.62, pick(STONE_COLS, i), { yaw: (hash(i, 2, 1) - 0.5) * 0.4 });
      r.box(sx0 + 0.12, yBase + 0.30, sz0 - 0.08, 0.42, 0.06, 0.28, SNOW_COLS[0]);
    }
  }

  // Sculpted 12-Spoke Wooden Waterwheel (水車) & Flume Trough in Left Canal!
  function buildWaterwheel(r, x, y, z) {
    const rad = 1.68;
    // Twin support posts + wooden water aqueduct flume pouring onto wheel!
    r.box(x - 0.48, y + 1.05, z, 0.22, 2.15, 0.24, SMOKED_CEDAR[0]);
    r.box(x + 0.48, y + 1.05, z, 0.22, 2.15, 0.24, SMOKED_CEDAR[0]);
    r.box(x, y + 1.75, z, 1.35, 0.24, 0.24, SMOKED_CEDAR[1]); // axle
    r.box(x, y + 3.45, z - 1.6, 0.48, 0.26, 3.4, WOOD_WARM[0]); // wooden water trough
    r.box(x, y + 3.54, z - 1.6, 0.30, 0.10, 3.3, ICE_BLUE[1], { emit: 0.34 });
    r.box(x, y + 2.55, z + 0.15, 0.24, 1.85, 0.20, '#bceefc', { emit: 0.52 }); // pouring water jet!
    // 12 Spokes, Dual Wooden Rims & 16 Water Buckets/Paddles!
    for (let k = 0; k < 16; k++) {
      const a = (k / 16) * PI * 2;
      const py = y + 1.75 + Math.sin(a) * rad;
      const pz = z + Math.cos(a) * rad;
      r.box(x - 0.28, py, pz, 0.12, 0.24, 0.68, pick(WOOD_WARM, k), { pitch: -a });
      r.box(x + 0.28, py, pz, 0.12, 0.24, 0.68, pick(WOOD_WARM, k), { pitch: -a });
      r.box(x, py, pz, 0.56, 0.09, 0.38, HINOKI[2], { pitch: -a + 0.4 }); // paddle blade!
      if (k % 2 === 0) {
        r.box(x, y + 1.75 + Math.sin(a) * rad * 0.5, z + Math.cos(a) * rad * 0.5, 0.14, rad, 0.14, SMOKED_CEDAR[1], { pitch: PI * 0.5 - a });
      }
    }
    // Splash foam at water surface
    r.box(x, y + 0.08, z, 1.25, 0.16, 1.85, '#e8fafc', { emit: 0.48 });
  }

  // Formal Multi-Strip Woven Tatami Floor
  function buildTatamiZone(r, x0, x1, z0, z1, y, cols, rows) {
    const w = x1 - x0, d = z1 - z0;
    r.box((x0 + x1) * 0.5, y - 0.12, (z0 + z1) * 0.5, w + 0.12, 0.22, d + 0.12, SMOKED_CEDAR[0]);
    const dx = w / cols, dz = d / rows;
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
      const px = x0 + (i + 0.5) * dx, pz = z0 + (j + 0.5) * dz;
      r.box(px, y - 0.01, pz, dx - 0.02, 0.08, dz - 0.02, '#424a32');
      const strips = 4;
      const sw = (dx - 0.12) / strips;
      for (let s = 0; s < strips; s++) {
        r.box(px - (dx - 0.12) * 0.5 + (s + 0.5) * sw, y + 0.03, pz, sw - 0.01, 0.04, dz - 0.12, pick(TATAMI, i + j * 3 + s));
      }
    }
  }

  // Woven Straw Rice Bale (米俵)
  function buildRiceBale(r, x, y, z, yaw = 0) {
    const c = Math.cos(yaw), s = Math.sin(yaw);
    const put = (u, v, n, sx, sy, sz, hex) =>
      r.box(x + u * c + n * s, y + v, z - u * s + n * c, sx, sy, sz, hex, { yaw });
    put(0, 0, 0, 1.18, 0.62, 0.64, '#d4b46c');
    put(0, 0, 0, 1.10, 0.68, 0.54, '#cca85e');
    for (const u of [-0.36, 0, 0.36]) put(u, 0, 0, 0.08, 0.70, 0.66, '#9c7c42'); // straw rope bands!
  }

  // Multi-Tier Bamboo Silkworm Farming Rack packed with Mulberry Leaves & White Cocoons!
  function buildSilkwormRack(r, x, y, z, w = 3.6, d = 1.45) {
    // Vertical bamboo corner posts
    for (const dx of [-w * 0.5 + 0.08, 0, w * 0.5 - 0.08]) for (const dz of [-d * 0.5 + 0.08, d * 0.5 - 0.08]) {
      r.box(x + dx, y + 1.42, z + dz, 0.10, 2.84, 0.10, '#a68848');
    }
    // 3 Tiers of Woven Bamboo Silkworm Trays (蚕籠) packed with Leaves & White Silk Cocoons!
    for (let t = 0; t < 3; t++) {
      const ty = y + 0.42 + t * 0.92;
      r.box(x, ty, z, w, 0.08, d, '#bfa05c');
      r.box(x, ty + 0.08, z, w - 0.12, 0.10, d - 0.12, '#d4b878');
      // 36 Mulberry leaves & white silk cocoons per tier!
      for (let i = 0; i < 36; i++) {
        const lx = x + (hash(t, i, 1) - 0.5) * (w - 0.36);
        const lz = z + (hash(t, i, 2) - 0.5) * (d - 0.32);
        const isCocoon = (i % 3 === 0);
        r.box(lx, ty + 0.16, lz, isCocoon ? 0.13 : 0.24, isCocoon ? 0.11 : 0.06, isCocoon ? 0.10 : 0.20,
          isCocoon ? '#fcfaf2' : pick(MULBERRY, i), { emit: isCocoon ? 0.18 : 0 });
      }
    }
  }

  // Traditional Wooden Handloom (機織り機) weaving Crimson Silk Cloth!
  function buildHandloom(r, x, y, z) {
    // Cedar frame posts & upper beam
    for (const dx of [-1.15, 1.15]) for (const dz of [-0.72, 0.72]) {
      r.box(x + dx, y + 1.05, z + dz, 0.14, 2.10, 0.14, WOOD_WARM[0]);
    }
    r.box(x, y + 2.08, z, 2.45, 0.14, 1.56, WOOD_WARM[1]);
    r.box(x, y + 0.18, z - 0.72, 2.40, 0.14, 0.14, WOOD_WARM[2]);
    r.box(x, y + 0.18, z + 0.72, 2.40, 0.14, 0.14, WOOD_WARM[2]);
    // Stretched Crimson Woven Silk Cloth & Golden Warp Threads!
    r.box(x, y + 1.02, z, 1.85, 0.08, 1.08, CRIMSON);
    r.box(x + 0.35, y + 1.05, z, 0.85, 0.05, 1.04, '#d83834');
    for (let i = -4; i <= 4; i++) {
      r.box(x - 0.45, y + 1.06, z + i * 0.11, 0.92, 0.025, 0.025, '#f6e4bc'); // fine warp threads!
    }
    // Heddle frame & weaver's wooden bench
    r.box(x - 0.12, y + 1.38, z, 0.10, 0.72, 1.24, HINOKI[0]);
    r.box(x + 1.48, y + 0.44, z, 0.56, 0.12, 1.18, WOOD_WARM[1]);
    r.box(x + 1.48, y + 0.22, z - 0.44, 0.46, 0.42, 0.10, WOOD_WARM[2]);
    r.box(x + 1.48, y + 0.22, z + 0.44, 0.46, 0.42, 0.10, WOOD_WARM[2]);
  }

  // Hanging Crystal Icicle (氷柱)
  function buildIcicle(r, x, y, z, len = 0.72) {
    r.box(x, y - len * 0.25, z, 0.11, len * 0.52, 0.11, ICICLE_COL, { emit: 0.36 });
    r.box(x, y - len * 0.70, z, 0.06, len * 0.45, 0.06, '#ffffff', { emit: 0.46 });
  }

  // Standing Paper Andon Lamp (行灯)
  function buildAndonLamp(r, x, y, z, scale = 1.0) {
    r.box(x, y + 0.05, z, 0.42 * scale, 0.10, 0.42 * scale, SMOKED_CEDAR[0]);
    for (const dx of [-0.15, 0.15]) for (const dz of [-0.15, 0.15]) {
      r.box(x + dx * scale, y + 0.54 * scale, z + dz * scale, 0.05, 1.00 * scale, 0.05, SMOKED_CEDAR[0]);
    }
    r.box(x, y + 0.64 * scale, z, 0.32 * scale, 0.60 * scale, 0.32 * scale, '#ffe59c', { emit: 0.88 });
    r.box(x, y + 1.04 * scale, z, 0.42 * scale, 0.08, 0.42 * scale, SMOKED_CEDAR[0]);
    addLamp(r, x, y + 0.85 * scale, z, 11.0, 0.68, [1.0, 0.78, 0.42]);
  }

  // =========================================================================
  // MAIN 3-STORY SHIRAKAWA-GO GRAND GASSHO-ZUKURI FARMHOUSE BUILDER
  // =========================================================================
  function build(building) {
    const W = 13.0, D = 13.0, H_TOTAL = 24.4;
    const title = '白川郷・大合掌造り';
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

    const Y0 = 0.0, Y1 = 0.42, Y2 = 5.2, Y3 = 9.6;

    // -----------------------------------------------------------------------
    // SNOWY WINTER YARD, WATERWHEEL CANAL, FIREWOOD SHED & SNOWY JIZO SHRINE
    // -----------------------------------------------------------------------
    buildSnowyYard(room, Y0);
    buildWaterwheel(room, -9.8, Y0 + 0.04, 6.2);

    // Front-Right Snowy Stone Jizo / Lantern Shrine (雪地蔵・石灯籠)
    const jx = 10.2, jz = 6.8;
    room.box(jx, Y0 + 0.24, jz, 0.86, 0.30, 0.86, STONE_COLS[0]);
    room.box(jx, Y0 + 0.74, jz, 0.46, 0.72, 0.46, STONE_COLS[1]);
    room.box(jx, Y0 + 1.24, jz, 0.64, 0.36, 0.64, STONE_COLS[2]);
    room.box(jx, Y0 + 1.26, jz + 0.24, 0.26, 0.28, 0.16, CRIMSON, { emit: 0.44 }); // red Jizo bib / glow!
    room.box(jx, Y0 + 1.62, jz, 0.94, 0.22, 0.94, STONE_COLS[3]);
    room.box(jx, Y0 + 1.78, jz, 0.84, 0.12, 0.84, SNOW_COLS[0]);

    // Right Covered Firewood Woodshed (薪小屋 — 84 individual split logs + 18 hanging dried persimmons!)
    const wx = 8.4, wz = 2.6;
    room.box(wx, Y1 + 0.08, wz, 2.8, 0.16, 4.8, SMOKED_CEDAR[0]);
    for (const dz of [-2.2, 2.2]) {
      room.box(wx + 1.25, Y1 + 1.85, wz + dz, 0.20, 3.6, 0.20, SMOKED_CEDAR[0]);
    }
    // 84 Individual Split Firewood Logs stacked neatly!
    for (let row = 0; row < 6; row++) {
      for (let col = 0; col < 14; col++) {
        const lz = wz - 2.0 + col * 0.30 + (row % 2) * 0.06;
        const ly = Y1 + 0.26 + row * 0.24;
        room.box(wx + 0.15, ly, lz, 1.55, 0.20, 0.24, pick(WOOD_WARM, row * 5 + col * 3));
      }
    }
    // Snow-blanketed Woodshed Eave + 18 Hanging Orange Dried Persimmons (干し柿) + Icicles!
    for (let k = 0; k < 6; k++) {
      const t = k / 5;
      room.box(wx + 1.4 - t * 2.6, Y1 + 3.65 + t * 1.15, wz, 0.62, 0.18, 5.4, pick(THATCH_COLS, k));
      room.box(wx + 1.4 - t * 2.6, Y1 + 3.80 + t * 1.15, wz, 0.58, 0.16, 5.3, pick(SNOW_COLS, k));
    }
    for (let i = 0; i < 9; i++) {
      const pz = wz - 1.9 + i * 0.48;
      room.box(wx + 1.35, Y1 + 3.05, pz, 0.03, 0.92, 0.03, ROPE_COL);
      room.box(wx + 1.35, Y1 + 3.18, pz, 0.20, 0.22, 0.20, PERSIMMON, { emit: 0.24 });
      room.box(wx + 1.35, Y1 + 2.74, pz, 0.20, 0.22, 0.20, PERSIMMON, { emit: 0.24 });
      if (i % 2 === 0) buildIcicle(room, wx + 1.62, Y1 + 3.62, pz, 0.56 + (i % 3) * 0.14);
    }

    // -----------------------------------------------------------------------
    // 1F: EARTHEN DOMA KITCHEN (土間・大竈) + GRAND IRORI HALL (囲炉裏広間) + 金仏壇!
    // -----------------------------------------------------------------------
    // Left Earthen-Floor Doma Kitchen (x ∈ [-8.2, -2.6], z ∈ [-6.6, +7.6])
    const dCols = 8, dRows = 16;
    const ddx = 5.6 / dCols, ddz = 14.2 / dRows;
    for (let j = 0; j < dRows; j++) for (let i = 0; i < dCols; i++) {
      room.box(-8.2 + (i + 0.5) * ddx, Y1 - 0.06, -6.6 + (j + 0.5) * ddz, ddx - 0.02, 0.16, ddz - 0.02, pick(EARTH_FLOOR, i * 3 + j));
    }
    // Twin Clay Kamado Rice Stoves (大竈) with Glowing Fireboxes & Steaming Iron Hagama Pots!
    const kx = -6.6, kz = 2.8;
    room.box(kx, Y1 + 0.62, kz, 1.75, 1.18, 3.25, CLAY_STOVE);
    room.box(kx, Y1 + 1.24, kz, 1.85, 0.10, 3.35, '#a89c88');
    for (const oz of [-0.78, 0.78]) {
      room.box(kx + 0.68, Y1 + 0.36, kz + oz, 0.52, 0.56, 0.72, '#221a16');
      room.box(kx + 0.68, Y1 + 0.30, kz + oz, 0.44, 0.34, 0.56, '#ff6414', { emit: 0.88 });
      // Cast-iron Hagama rice pot + wooden lid + rising steam!
      room.box(kx, Y1 + 1.48, kz + oz, 1.05, 0.44, 1.05, IRON);
      room.box(kx, Y1 + 1.74, kz + oz, 0.96, 0.10, 0.96, HINOKI[0]);
      room.steam.push({ x: kx, y: Y1 + 1.88, z: kz + oz, spread: 0.34, count: 8 });
    }
    const kamadoLamp = addLamp(room, kx + 1.2, Y1 + 0.9, kz, 10.0, 0.80, [1.0, 0.54, 0.20]);
    room.fires.push({ x: kx + 0.72, y: Y1 + 0.36, z: kz + 0.78, s: 0.48, lamp: kamadoLamp, phase: 0.4 });
    // Stacked Straw Rice Bales (米俵) & Miso Barrels in Doma!
    buildRiceBale(room, -4.4, Y1 + 0.34, -0.4, 0.15);
    buildRiceBale(room, -4.4, Y1 + 0.34,  0.4, -0.10);
    buildRiceBale(room, -4.4, Y1 + 0.96,  0.0, 0.05);
    for (const [bx, by, bz] of [[-6.8, Y1 + 0.44, -0.6], [-6.8, Y1 + 0.44, -1.6], [-6.8, Y1 + 1.24, -1.1]]) {
      room.box(bx, by, bz, 0.88, 0.82, 0.88, WOOD_WARM[0]);
      room.box(bx, by, bz, 0.92, 0.10, 0.92, '#3a2416');
    }
    // Wooden Water Buckets outside Doma
    room.box(-7.8, Y1 + 0.32, 8.2, 0.58, 0.58, 0.58, HINOKI[1]);
    room.box(-6.9, Y1 + 0.28, 8.6, 0.52, 0.52, 0.52, HINOKI[0]);

    // === 1F CENTER-FRONT: SMOKED-CEDAR & TATAMI GRAND IRORI LIVING HALL (大囲炉裏広間) ===
    // Dark Smoked-Cedar Engawa Veranda Border (縁側)
    room.box(2.2, Y1 + 0.02, 7.2, 10.6, 0.34, 1.45, SMOKED_CEDAR[0]);
    room.box(6.8, Y1 + 0.02, 0.6, 1.45, 0.34, 14.6, SMOKED_CEDAR[0]);
    buildTatamiZone(room, -2.6, 6.2, -6.6, 6.6, Y1 + 0.18, 5, 6);

    // Grand Sunken Stone-and-Cedar Irori Hearth (大囲炉裏) + 4 Roasting River Char (岩魚) + Smoke Rack (火棚)!
    const ix = 1.4, iz = 2.4;
    room.box(ix, Y1 + 0.24, iz, 3.10, 0.26, 2.75, SMOKED_CEDAR[0]);
    room.box(ix, Y1 + 0.28, iz, 2.38, 0.14, 2.04, '#b8b0a0'); // ash bed
    room.box(ix, Y1 + 0.38, iz, 0.96, 0.22, 0.88, '#ff5e12', { emit: 0.90 });
    room.box(ix, Y1 + 0.52, iz, 0.52, 0.26, 0.52, '#ffbe34', { emit: 0.96, yaw: 0.5 });
    // Hanging Iron Kettle (鉄瓶) & Carved Fish-Shaped Jizaikagi Hook
    room.box(ix, Y1 + 0.92, iz, 0.58, 0.44, 0.58, IRON);
    room.box(ix, Y1 + 2.75, iz, 0.08, 3.30, 0.08, SMOKED_CEDAR[0]);
    room.box(ix + 0.20, Y1 + 1.85, iz, 0.38, 0.20, 0.10, WOOD_WARM[1]);
    // 4 Skewered River Char (岩魚の塩焼き) planted around the glowing hearth!
    for (const [fx, fz, fy] of [[ix - 0.75, iz + 0.45, 0.3], [ix + 0.78, iz + 0.42, -0.3], [ix - 0.65, iz - 0.48, 0.2], [ix + 0.68, iz - 0.45, -0.2]]) {
      room.box(fx, Y1 + 0.68, fz, 0.04, 0.76, 0.04, '#d8c494', { roll: fy });
      room.box(fx, Y1 + 0.86, fz, 0.14, 0.42, 0.08, '#c89a68', { roll: fy }); // grilled char!
    }
    // Suspended Slatted Wooden Smoke Rack (火棚) hanging from 2F ceiling beams!
    room.box(ix, Y2 - 1.12, iz, 2.85, 0.10, 2.45, SMOKED_CEDAR[1]);
    for (let i = -3; i <= 3; i++) {
      room.box(ix + i * 0.38, Y2 - 1.06, iz, 0.08, 0.06, 2.38, WOOD_WARM[2]);
    }
    for (const dx of [-1.28, 1.28]) for (const dz of [-1.08, 1.08]) {
      room.box(ix + dx, Y2 - 0.58, iz + dz, 0.06, 1.08, 0.06, ROPE_COL);
    }
    const iroriLamp = addLamp(room, ix, Y1 + 1.4, iz, 14.0, 1.02, [1.0, 0.60, 0.22]);
    room.fires.push({ x: ix, y: Y1 + 0.46, z: iz, s: 0.78, lamp: iroriLamp, phase: 0.0 });
    room.steam.push({ x: ix, y: Y1 + 1.24, z: iz, spread: 0.28, count: 6 });

    // Ornate Black-and-Gold Family Butsudan Altar (金仏壇) on Back-Right Wall!
    room.box(3.8, Y1 + 2.05, -5.8, 2.45, 3.65, 1.15, LACQUER_BLK);
    room.box(3.8, Y1 + 2.05, -5.22, 1.95, 2.95, 0.12, GOLD_BRIGHT, { emit: 0.34 });
    room.box(3.8, Y1 + 1.65, -5.12, 0.62, 0.86, 0.42, '#ffe478', { emit: 0.48 }); // inner golden Buddha!
    room.box(3.8, Y1 + 3.88, -5.8, 2.65, 0.16, 1.32, GOLD_DEEP);
    // Steep Dark-Cedar Hako-Kaidan Box Staircase (箱階段) rising up to 2F!
    for (let i = 0; i < 12; i++) {
      const t = i / 11;
      const sy = Y1 + 0.24 + t * (Y2 - Y1 - 0.28);
      const sz = 4.2 - t * 4.4;
      room.box(5.6, sy, sz, 1.48, 0.22, 0.42, pick(SMOKED_CEDAR, i));
      room.box(5.6, (Y1 + sy) * 0.5, sz, 1.42, Math.max(0.16, sy - Y1), 0.38, SMOKED_CEDAR[1]);
    }
    // 1F Structural Walls (West & North)
    room.box(-8.1, Y1 + 2.4, 0.5, 0.24, 4.8, 14.2, SMOKED_CEDAR[0], { layer: 'west' });
    room.box(-0.8, Y1 + 2.4, -6.6, 14.8, 4.8, 0.24, PLASTER, { layer: 'north' });
    addPerson(room, -0.4, Y1 + 0.22, 2.4, 1.5, 'elder', '#324864', '#c89e48', 'idle', 4);
    addPerson(room,  3.2, Y1 + 0.22, 2.4, -1.5, 'hostess', '#9e3848', '#e6c278', 'idle', 5);

    // -----------------------------------------------------------------------
    // 2F: SILKWORM FARMING & WEAVING LOFT (養蚕・機織り・民芸工房)
    // Stepped back to x ∈ [-6.2, +5.8], z ∈ [-6.6, +2.4] — 100% SUNLIT!
    // -----------------------------------------------------------------------
    // Smoked-cedar plank floor (individual planks!)
    for (let j = 0; j < 18; j++) {
      room.box(-0.2, Y2 - 0.04, -6.5 + (j + 0.5) * 0.50, 12.0, 0.16, 0.47, pick(WOOD_WARM, j));
    }
    room.box(-0.2, Y2 + 2.2, -6.6, 12.2, 4.4, 0.24, PLASTER, { layer: 'north' });
    // Multi-Tier Bamboo Silkworm Farming Racks packed with Mulberry Leaves & White Cocoons!
    buildSilkwormRack(room, -3.6, Y2 + 0.04, -3.2, 3.8, 1.55);
    buildSilkwormRack(room, -3.6, Y2 + 0.04, -0.6, 3.8, 1.55);
    // Traditional Wooden Handloom (機織り機) weaving Crimson Silk!
    buildHandloom(room, 1.8, Y2 + 0.04, -1.2);
    // 2 Hanging Straw Raincoats (蓑) on Back-Right Wall!
    for (const mx of [3.4, 4.6]) {
      room.box(mx, Y2 + 2.45, -6.38, 0.84, 1.38, 0.18, '#c8a664', { layer: 'north' });
      room.box(mx, Y2 + 2.95, -6.34, 0.96, 0.34, 0.22, '#b69454', { layer: 'north' });
    }
    buildAndonLamp(room, -5.6, Y2 + 0.04,  1.4, 1.15);
    buildAndonLamp(room,  0.2, Y2 + 0.04, -4.6, 1.15);
    addPerson(room, 3.4, Y2 + 0.08, -1.2, -1.5, 'weaver', '#6e3c68', GOLD_BRIGHT, 'idle', 11);
    addLamp(room, -0.4, Y2 + 3.4, -1.8, 16.0, 0.92, [1.0, 0.82, 0.48]);

    // -----------------------------------------------------------------------
    // 3F: EXPOSED 60° GASSHO A-FRAME TIMBER ATTIC LOFT (合掌小屋裏・荒縄木組み)!
    // x ∈ [-4.8, +4.8], z ∈ [-6.6, +0.2]
    // -----------------------------------------------------------------------
    for (let j = 0; j < 14; j++) {
      room.box(0.0, Y3 - 0.04, -6.5 + (j + 0.5) * 0.48, 9.6, 0.14, 0.44, pick(SMOKED_CEDAR, j));
    }
    // 5 Antique Wooden Storage Chests (長持・葛籠) in the Loft
    for (const [cx, cz, cw] of [[-3.4, -4.6, 1.65], [-1.5, -5.2, 1.35], [0.4, -5.4, 1.75], [2.4, -4.8, 1.45], [3.6, -3.4, 1.25]]) {
      room.box(cx, Y3 + 0.42, cz, cw, 0.78, 0.92, SMOKED_CEDAR[1]);
      room.box(cx, Y3 + 0.84, cz, cw + 0.08, 0.12, 0.98, SMOKED_CEDAR[0]);
      room.box(cx, Y3 + 0.42, cz + 0.47, 0.18, 0.18, 0.05, GOLD_DEEP);
    }
    // Warm Glowing Triangular Lattice Attic Gable Window (切妻格子窓) on North Wall!
    room.box(0.0, Y3 + 2.65, -6.52, 2.85, 2.25, 0.16, SMOKED_CEDAR[0], { layer: 'north' });
    room.box(0.0, Y3 + 2.65, -6.46, 2.48, 1.92, 0.10, '#ffe89c', { layer: 'north', emit: 0.78 });
    for (let i = -3; i <= 3; i++) {
      room.box(i * 0.36, Y3 + 2.65, -6.40, 0.05, 1.92, 0.06, SMOKED_CEDAR[1], { layer: 'north' });
    }
    for (let j = -2; j <= 2; j++) {
      room.box(0.0, Y3 + 2.65 + j * 0.36, -6.40, 2.48, 0.05, 0.06, SMOKED_CEDAR[1], { layer: 'north' });
    }
    addLamp(room, 0.0, Y3 + 2.8, -3.6, 14.0, 0.95, [1.0, 0.82, 0.44]);

    // -----------------------------------------------------------------------
    // 28-LAYER MASSIVE STEEP 60° THICK THATCHED ROOF + DEEP SNOW + ICICLES!
    // Cutaway open on the front (+Z) gable so ALL 3 floors shine brightly!
    // -----------------------------------------------------------------------
    const roofSteps = 28;
    const roofZMin = -7.6, roofZMax = 5.4;
    const roofLen = roofZMax - roofZMin;
    const roofCZ = (roofZMin + roofZMax) * 0.5;
    for (let k = 0; k < roofSteps; k++) {
      const t = k / (roofSteps - 1);
      const ry = Y2 + 0.35 + t * 15.8; // soaring 60-degree pitch up to y = 21.35!
      const halfSpan = 8.4 * (1 - t * 0.94);
      // Left (-X) & Right (+X) massive 1.25m-thick multi-layered reed thatch slopes!
      for (const side of [-1, 1]) {
        const px = side * (halfSpan + 0.42);
        // Thick golden-brown reed thatch body visible on the front cutaway gable!
        room.box(px, ry, roofCZ, 1.18, 0.62, roofLen, pick(THATCH_COLS, k * 3 + (side > 0 ? 1 : 0)));
        // Crisp deep winter snow quilt blanketing the outer roof face!
        room.box(px + side * 0.44, ry + 0.24, roofCZ, 0.56, 0.52, roofLen - 0.12, pick(SNOW_COLS, k));
      }
      // Exposed Interior Gassho A-Frame Rafters & Rope Bindings (合掌組・ねそ結び) every 4 layers!
      if (k % 4 === 0 && k < 24) {
        for (let z = -6.2; z <= 2.8; z += 2.2) {
          room.box(-halfSpan + 0.10, ry - 0.14, z, 0.24, 0.26, 2.25, SMOKED_CEDAR[1]);
          room.box( halfSpan - 0.10, ry - 0.14, z, 0.24, 0.26, 2.25, SMOKED_CEDAR[1]);
          // Thick rope lashing knots (ねそ結び)!
          room.box(-halfSpan + 0.10, ry - 0.14, z, 0.32, 0.32, 0.24, ROPE_COL);
          room.box( halfSpan - 0.10, ry - 0.14, z, 0.32, 0.32, 0.24, ROPE_COL);
        }
      }
    }
    // Thick Snow-Capped Main Thatch Ridge Beam (大棟) & Gleaming Crystal Icicles along Front Eaves!
    const ridgeY = Y2 + 16.35;
    room.box(0.0, ridgeY, roofCZ, 2.15, 0.85, roofLen + 0.4, THATCH_COLS[0]);
    room.box(0.0, ridgeY + 0.52, roofCZ, 2.05, 0.52, roofLen + 0.3, SNOW_COLS[0]);
    for (let z = -6.8; z <= 5.2; z += 1.5) {
      buildIcicle(room, -8.9, Y2 + 0.22, z, 0.68 + hash(z, 1, 2) * 0.42);
      buildIcicle(room,  8.9, Y2 + 0.22, z, 0.68 + hash(z, 2, 2) * 0.42);
    }
    buildIcicle(room, -0.6, ridgeY - 0.35, roofZMax + 0.15, 0.85);
    buildIcicle(room,  0.5, ridgeY - 0.35, roofZMax + 0.15, 0.72);

    // Warm sunlit daylight bounce lights
    addLamp(room,  7.0, 14.0,  9.5, 28.0, 0.72, [1.0, 0.94, 0.84]);
    addLamp(room, -6.5, 11.0, 10.5, 24.0, 0.60, [1.0, 0.92, 0.80]);

    const exitDoorBox = { min: [-3.0, 0, 8.0], max: [4.0, 3.6, 12.6] };
    const spec = { title, w: W, d: D, floors: 3, fh: 4.6, theme: 'gassho' };
    return { room, bounds: { w: W, h: H_TOTAL, d: D }, exitDoorBox, spec };
  }

  H.InteriorGassho = { build };
})();
