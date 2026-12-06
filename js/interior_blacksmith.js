// Dedicated Museum-Grade Interior Module v151: Winter Swordsmith & Blacksmith Forge (雪国の鍛冶屋)
// Ultra-Dense Open Cutaway Forge + L-Shaped Charcoal & Kamidana Loft Diorama (~1,600+ microBoxes!)
// Faithfully modeled after the snowy Japanese swordsmith dollhouse blueprint:
//   Front Snowy Yard:  Snow-covered stepping stones, standing wooden signboard ("雪国の鍛冶屋"),
//                      snow-laden dark-tiled firewood shed stacked with 28 split firewood logs & 6 straw charcoal bales
//   Main Smithy Floor: Blazing brick-and-stone coal forge hearth with roaring fire & glowing lower ash grate,
//                      twisted straw shimenawa rope with 4 white shide zigzags, wooden box bellows (鞴),
//                      massive oak tree-stump anvil with incandescent red-hot katana blade & flying sparks,
//                      2 steaming wooden quenching water troughs (back tub + front long katana trough) with water & steam,
//                      raised hinoki platform with tall forged-iron tool rack (hammers, tongs, axes, tamahagane bars)
//                      & 3-tier lacquered katana stand holding 3 gleaming finished swords
//   Upper Timber Loft: L-shaped sunlit back loft holding a sacred wooden Kamidana shrine with sakaki branches,
//                      blackened charcoal logs, pyramid of 10 woven straw charcoal bales, & 3 tamahagane iron crates
//                      under snow-capped dark cedar cutaway roof trusses!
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
  const SNOW_COLS    = ['#f6f9fe', '#edf3fa', '#e4ecf6', '#ffffff'];
  const STONE_COLS   = ['#7e7c78', '#8e8c88', '#6e6c68', '#989692'];
  const CHARRED_WOOD = '#261c16';
  const CEDAR_DARK   = '#3a261a';
  const BEAM_WOOD    = '#5c3c24';
  const WOOD_WARM    = '#8a5c36';
  const HINOKI       = ['#c89860', '#d2a26a', '#be8e56', '#d8aa72'];
  const EARTH_FLOOR  = ['#6a4832', '#745038', '#60402c', '#7c563e'];
  const TILE_DARK    = ['#282e36', '#323842', '#20262e', '#3a424e'];
  const PLASTER      = '#ede4cf';
  const STRAW_COLS   = ['#cbb068', '#d6bc74', '#be9f58', '#dec680'];
  const IRON_DARK    = '#383e46';
  const STEEL_BRIGHT = '#cfd6e0';
  const EMBER_HOT    = '#ff6818';
  const EMBER_WHITE  = '#fff098';
  const GOLD_BRIGHT  = '#f8d250';

  const pick = (arr, i) => arr[((i % arr.length) + arr.length) % arr.length];

  function hash(a, b, c = 0) {
    const n = Math.sin(a * 127.1 + b * 311.7 + c * 74.7) * 43758.5453;
    return n - Math.floor(n);
  }

  function addLamp(r, x, y, z, rad = 14.0, power = 0.85, col = [1.0, 0.62, 0.24]) {
    const item = { x, y, z, rad, int: power, base: power, r: col[0], g: col[1], b: col[2] };
    r.lights.push(item);
    return item;
  }

  function addPerson(r, x, y, z, yaw, role, shirtHex, obiHex = '#5c4632', state = 'idle', style = 5) {
    r.people.push({
      x, y, z, yaw, scale: 1.0,
      a: {
        id: 1900 + r.people.length, role,
        shirt: rgb(shirtHex), obi: rgb(obiHex),
        hair: rgb('#1d1818'), skin: rgb('#f4d2bc'),
        hat: null, hatStyle: 0,
        charStyle: Math.abs(style) % 14,
        state: state === 'stand' ? 'idle' : state,
        carry: null, gesture: null, talkTime: 0
      }
    });
  }

  // =========================================================================
  // BESPOKE WINTER SWORDSMITH & FORGE MICRO-VOXEL PRIMITIVES
  // =========================================================================

  // Woven Straw Charcoal Bale (炭俵) with twin rope ties
  function buildStrawBale(room, x, y, z, yaw = 0, scale = 1.0) {
    room.box(x, y, z, 0.72 * scale, 0.64 * scale, 1.24 * scale, pick(STRAW_COLS, Math.round(x * 3 + z * 5)), { yaw });
    room.box(x, y, z, 0.76 * scale, 0.66 * scale, 0.12 * scale, '#7c5c32', { yaw }); // center tie
    room.box(x, y, z + 0.34 * scale * Math.cos(yaw), 0.75 * scale, 0.66 * scale, 0.10 * scale, '#7c5c32', { yaw });
    room.box(x, y, z - 0.34 * scale * Math.cos(yaw), 0.75 * scale, 0.66 * scale, 0.10 * scale, '#7c5c32', { yaw });
  }

  // Sculpted Finished Japanese Katana on Display Rack (日本刀)
  function buildKatana(room, cx, cy, cz, len = 2.45, hiltHex = '#b82828', glowing = false) {
    // Gleaming steel blade (or incandescent forged steel!)
    room.box(cx - 0.25, cy, cz, len * 0.74, 0.09, 0.05, glowing ? '#ff8828' : STEEL_BRIGHT, { emit: glowing ? 0.98 : 0.32 });
    if (glowing) {
      room.box(cx - 0.45, cy, cz, len * 0.44, 0.06, 0.06, EMBER_WHITE, { emit: 1.0 });
    }
    // Gold tsuba guard (鍔)
    room.box(cx + len * 0.14, cy, cz, 0.06, 0.24, 0.16, GOLD_BRIGHT, { emit: 0.26 });
    // Silk-wrapped tsuka hilt (柄)
    room.box(cx + len * 0.32, cy, cz, len * 0.28, 0.11, 0.08, hiltHex);
    room.box(cx + len * 0.46, cy, cz, 0.07, 0.12, 0.09, GOLD_BRIGHT);
  }

  // Hanging Forged Iron Tool (Hammer / Tongs / Axe)
  function buildWallTool(room, x, y, z, type) {
    if (type === 'hammer') {
      room.box(x, y, z, 0.10, 1.10, 0.08, WOOD_WARM);
      room.box(x, y + 0.48, z, 0.48, 0.22, 0.18, IRON_DARK);
    } else if (type === 'tongs') {
      room.box(x - 0.06, y, z, 0.06, 1.35, 0.06, IRON_DARK, { roll: 0.06 });
      room.box(x + 0.06, y, z, 0.06, 1.35, 0.06, IRON_DARK, { roll: -0.06 });
      room.box(x, y + 0.34, z, 0.16, 0.12, 0.08, '#58606a');
    } else {
      // Axe / Hatchet
      room.box(x, y, z, 0.10, 1.15, 0.08, WOOD_WARM);
      room.box(x + 0.18, y + 0.42, z, 0.38, 0.34, 0.10, IRON_DARK);
      room.box(x + 0.36, y + 0.42, z, 0.08, 0.36, 0.06, STEEL_BRIGHT, { emit: 0.20 });
    }
  }

  // =========================================================================
  // MAIN WINTER SWORDSMITH & BLACKSMITH FORGE BUILDER
  // =========================================================================
  function build(building) {
    const W = 13.4, D = 12.2, H_TOTAL = 15.2;
    const title = '雪国の鍛冶屋';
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

    const Y0 = 0.0, Y1 = 0.36, Y_LOFT = 5.4, Y_TOP = 9.8;

    // -----------------------------------------------------------------------
    // 1. DIORAMA PLINTH, SNOWY STEPPING-STONE PATH & WOODEN SIGNBOARD
    // -----------------------------------------------------------------------
    room.box(0, Y0 - 0.32, 0.2, 24.8, 0.64, 22.8, '#968c82');
    // Thick white snow carpet across front yard (z ∈ [+6.8, +11.2])
    room.box(0, Y0 + 0.08, 9.0, 24.4, 0.22, 4.6, SNOW_COLS[0]);
    // Irregular granite stepping-stone slabs peeking through front snow!
    for (let j = 0; j < 4; j++) {
      for (let i = 0; i < 16; i++) {
        const sx = -10.8 + i * 1.12 + (j % 2) * 0.36;
        const sz = 7.4 + j * 0.94;
        if (hash(i, j, 5) > 0.22) {
          room.box(sx, Y0 + 0.16, sz, 0.78 + hash(i, j, 1) * 0.22, 0.12, 0.64 + hash(i, j, 2) * 0.18, pick(STONE_COLS, i + j));
        }
      }
    }
    // Standing Wooden Signboard ("雪国の鍛冶屋") with snow cap on top!
    room.box(-0.6, Y0 + 0.85, 8.8, 0.14, 1.55, 0.14, CEDAR_DARK);
    room.box( 1.0, Y0 + 0.85, 8.8, 0.14, 1.55, 0.14, CEDAR_DARK);
    room.box( 0.2, Y0 + 1.48, 8.8, 2.05, 1.35, 0.18, '#8a623c');
    room.box( 0.2, Y0 + 1.48, 8.90, 1.78, 1.06, 0.06, '#e2cea6');
    for (let r = 0; r < 2; r++) for (let c = 0; c < 3; c++) {
      room.box(-0.36 + c * 0.56, Y0 + 1.72 - r * 0.44, 8.95, 0.28, 0.28, 0.04, '#1e1612');
    }
    room.box(0.2, Y0 + 2.22, 8.82, 2.15, 0.14, 0.28, SNOW_COLS[0]);

    // -----------------------------------------------------------------------
    // 2. FRONT-LEFT SNOW-LADEN FIREWOOD & CHARCOAL SHED (薪・炭小屋)
    // -----------------------------------------------------------------------
    // Dark charred cedar posts & rear lattice
    for (const [px, pz] of [[-11.2, 6.8], [-6.6, 6.8], [-11.2, 1.2], [-6.6, 1.2]]) {
      room.box(px, Y1 + 2.1, pz, 0.26, 4.2, 0.26, CHARRED_WOOD);
    }
    room.box(-11.2, Y1 + 2.1, 4.0, 0.22, 4.2, 5.8, CHARRED_WOOD, { layer: 'west' });
    // Snow-blanketed sloped dark-tiled lean-to shed roof!
    for (let k = 0; k < 8; k++) {
      const t = k / 7;
      room.box(-8.9, Y1 + 4.95 - t * 1.15, 1.4 + t * 5.8, 5.2, 0.18, 0.82, pick(TILE_DARK, k));
      room.box(-8.9, Y1 + 5.10 - t * 1.15, 1.4 + t * 5.8, 5.0, 0.16, 0.78, pick(SNOW_COLS, k));
    }
    // Stacked Pyramid of 28 Split Firewood Logs (薪積み) under shed!
    let logCount = 0;
    for (let row = 0; row < 6; row++) {
      const cols = 7 - row;
      for (let c = 0; c < cols; c++) {
        const lx = -10.5 + row * 0.22 + c * 0.42;
        const ly = Y1 + 0.18 + row * 0.30;
        room.box(lx, ly, 4.4, 0.34, 0.26, 1.85, (logCount++ % 2 === 0) ? BEAM_WOOD : WOOD_WARM);
        room.box(lx, ly, 5.34, 0.26, 0.20, 0.05, '#dfc08c'); // bright cut wood end!
      }
    }
    // 5 Woven Straw Charcoal Bales stacked outside shed in snow!
    buildStrawBale(room, -6.2, Y0 + 0.46, 6.4, 0.15, 0.96);
    buildStrawBale(room, -5.4, Y0 + 0.46, 6.6, 0.10, 0.96);
    buildStrawBale(room, -5.8, Y0 + 1.08, 6.5, 0.12, 0.94);
    buildStrawBale(room, -7.8, Y0 + 0.46, 6.8, -0.20, 0.90);
    buildStrawBale(room, -7.1, Y0 + 0.46, 6.9, -0.15, 0.90);

    // -----------------------------------------------------------------------
    // 3. MAIN FORGE WORKSHOP: PACKED EARTH FLOOR, BLAZING HEARTH, BELLOWS & ANVIL
    // -----------------------------------------------------------------------
    // Packed-earth smithy floor (土間: x ∈ [-6.6, +3.6], z ∈ [-9.2, +6.8])
    for (let i = 0; i < 8; i++) {
      for (let j = 0; j < 10; j++) {
        room.box(-6.0 + i * 1.28, Y1, -8.4 + j * 1.56, 1.26, 0.18, 1.54, pick(EARTH_FLOOR, i * 3 + j));
      }
    }
    // Left (West) & Back (North) Dark Charred Cedar & Cream Plaster Smithy Walls
    room.box(-6.6, Y1 + 4.8, -1.2, 0.26, 9.6, 16.4, CHARRED_WOOD, { layer: 'west' });
    room.box( 2.0, Y1 + 4.8, -9.4, 17.6, 9.6, 0.26, PLASTER,      { layer: 'north' });
    room.box(10.6, Y1 + 4.8, -1.2, 0.26, 9.6, 16.4, PLASTER); // right wall
    for (const px of [-6.5, -1.2, 4.4, 10.5]) {
      room.box(px, Y1 + 4.8, -9.3, 0.30, 9.6, 0.30, CHARRED_WOOD, { layer: 'north' });
    }

    // --- MASSIVE BLAZING STONE-AND-BRICK COAL FORGE HEARTH (紅蓮の石組み火床!) ---
    // Individual layered masonry stones around x = -4.6, z = -1.6
    for (let r = 0; r < 4; r++) {
      const sy = Y1 + 0.26 + r * 0.36;
      for (let k = 0; k < 6; k++) {
        room.box(-6.2 + k * 0.62, sy, -3.4, 0.58, 0.32, 0.56, pick(STONE_COLS, r * 3 + k));
        room.box(-6.2 + k * 0.62, sy,  0.2, 0.58, 0.32, 0.56, pick(STONE_COLS, r * 5 + k));
      }
      for (let k = 0; k < 5; k++) {
        room.box(-2.9, sy, -2.8 + k * 0.62, 0.56, 0.32, 0.58, pick(STONE_COLS, r * 2 + k));
      }
    }
    // Lower glowing ash-grate opening at front of forge
    room.box(-2.85, Y1 + 0.44, -1.6, 0.48, 0.54, 1.15, EMBER_HOT, { emit: 0.94 });
    room.box(-2.45, Y1 + 0.16, -1.6, 1.45, 0.16, 2.85, STONE_COLS[0]); // stone hearth apron
    // Glowing Bed of Black & Incandescent Coal Embers + ROARING FORGE FIRE!
    room.box(-4.6, Y1 + 1.56, -1.6, 2.85, 0.34, 2.85, '#1e1a1a');
    for (let e = 0; e < 24; e++) {
      const a = (e / 24) * PI * 4;
      const rad = 0.25 + (e % 4) * 0.30;
      room.box(-4.6 + Math.cos(a) * rad, Y1 + 1.80 + (e % 2) * 0.10, -1.6 + Math.sin(a) * rad, 0.34, 0.22, 0.34, e % 3 === 0 ? EMBER_WHITE : EMBER_HOT, { emit: 0.98 });
    }
    room.fires.push({ x: -4.6, y: Y1 + 2.05, z: -1.6, scale: 1.35 });
    room.fires.push({ x: -4.3, y: Y1 + 1.95, z: -1.2, scale: 0.95 });
    room.steam.push({ x: -4.6, y: Y1 + 3.60, z: -1.6, rad: 0.55, intensity: 0.52 });
    addLamp(room, -3.6, Y1 + 2.8, -1.4, 18.0, 1.45, [1.0, 0.56, 0.16]);
    addLamp(room, -1.4, Y1 + 2.2,  0.4, 14.0, 0.92, [1.0, 0.64, 0.22]);

    // Dark Charred Timber Chimney Hood + Sacred Twisted Straw Shimenawa Rope (注連縄 & 紙垂4枚)!
    for (let k = 0; k < 5; k++) {
      const t = k / 4;
      room.box(-4.6, Y1 + 3.85 + t * 1.45, -1.6, 3.6 - t * 1.1, 0.36, 3.6 - t * 1.1, CHARRED_WOOD);
    }
    // Draped Shimenawa Rope (14 woven straw segments in a gentle catenary)
    for (let s = 0; s < 14; s++) {
      const t = s / 13;
      const sag = Math.sin(t * PI) * 0.42;
      const sx = -6.2 + t * 3.8;
      const sy = Y1 + 4.45 - sag;
      const sz = 0.32 - t * 0.55;
      const thick = 0.24 + Math.sin(t * PI) * 0.16;
      room.box(sx, sy, sz, 0.34, thick, thick, pick(STRAW_COLS, s));
    }
    // 4 Crisp White Paper Shide Zigzags (紙垂) hanging from the Shimenawa!
    for (let z = 0; z < 4; z++) {
      const zx = -5.4 + z * 0.86;
      for (let seg = 0; seg < 4; seg++) {
        room.box(zx + (seg % 2 === 0 ? -0.06 : 0.06), Y1 + 3.92 - seg * 0.22, 0.24 - z * 0.14, 0.20, 0.22, 0.05, '#fcfaf4', { emit: 0.24 });
      }
    }

    // Traditional Japanese Wooden Box Bellows (鞴 / Fuigo) beside the Forge!
    room.box(-2.4, Y1 + 0.82, -4.4, 1.45, 1.35, 2.25, WOOD_WARM, { roll: -0.18 });
    room.box(-2.4, Y1 + 1.54, -4.4, 1.52, 0.12, 2.32, BEAM_WOOD, { roll: -0.18 });
    room.box(-1.6, Y1 + 0.96, -3.4, 0.12, 0.12, 1.35, '#d8b478'); // wooden push-pull piston rod!

    // --- MASSIVE OAK TREE-STUMP ANVIL BLOCK, INCANDESCENT KATANA & FLYING SPARKS! ---
    // Sculpted gnarled oak stump (大木切り株) at center (x = +0.6, z = +1.4)
    for (let ring = 0; ring < 12; ring++) {
      const a = (ring / 12) * PI * 2;
      const rad = 0.86 + (ring % 3) * 0.08;
      room.box(0.6 + Math.cos(a) * rad * 0.62, Y1 + 0.72, 1.4 + Math.sin(a) * rad * 0.62, 0.56, 1.42, 0.56, ring % 2 === 0 ? CEDAR_DARK : BEAM_WOOD, { yaw: -a });
    }
    room.box(0.6, Y1 + 1.46, 1.4, 1.52, 0.10, 1.52, '#d8b47a'); // bright cut stump top
    // Heavy Forged Iron Anvil (金床)
    room.box(0.6, Y1 + 1.66, 1.4, 0.96, 0.28, 0.68, IRON_DARK);
    room.box(0.6, Y1 + 1.96, 1.4, 1.38, 0.34, 0.62, '#2c323a');
    room.box(-0.22, Y1 + 2.02, 1.4, 0.44, 0.20, 0.34, '#363c46'); // anvil horn
    // INCANDESCENT RED-HOT KATANA BLADE ON ANVIL + 14 FLYING GOLDEN SPARKS!
    buildKatana(room, 0.7, Y1 + 2.20, 1.4, 2.15, IRON_DARK, true);
    for (let sp = 0; sp < 14; sp++) {
      const a = (sp / 14) * PI * 2;
      const r = 0.25 + hash(sp, 3) * 1.15;
      const sy = Y1 + 2.38 + hash(sp, 7) * 0.85;
      room.box(0.6 + Math.cos(a) * r, sy, 1.4 + Math.sin(a) * r, 0.08, 0.08, 0.08, sp % 2 === 0 ? EMBER_WHITE : GOLD_BRIGHT, { emit: 1.0 });
    }

    // --- 2 STEAMING WOODEN QUENCHING WATER TROUGHS (焼き入れ水槽2基 + 水 + 湯気!) ---
    // Back Large Square Quenching Tub (x = -1.6, z = -7.0)
    room.box(-1.6, Y1 + 0.72, -7.0, 2.85, 1.32, 2.25, BEAM_WOOD);
    room.box(-1.6, Y1 + 1.18, -7.0, 2.45, 0.38, 1.85, '#467486', { emit: 0.22 });
    room.water.push({ x: -1.6, y: Y1 + 1.38, z: -7.0, w: 2.38, d: 1.78 });
    room.steam.push({ x: -1.6, y: Y1 + 1.56, z: -7.0, rad: 0.72, intensity: 0.82 });
    // Front Long Narrow Katana Quenching Trough (長水槽: x = +0.6, z = +5.4)
    room.box(0.6, Y1 + 0.56, 5.4, 3.25, 0.96, 1.18, WOOD_WARM);
    room.box(0.6, Y1 + 0.88, 5.4, 2.92, 0.28, 0.86, '#548496', { emit: 0.24 });
    room.water.push({ x: 0.6, y: Y1 + 1.04, z: 5.4, w: 2.86, d: 0.80 });
    room.steam.push({ x: 0.6, y: Y1 + 1.22, z: 5.4, rad: 0.58, intensity: 0.75 });

    // -----------------------------------------------------------------------
    // 4. RIGHT RAISED TIMBER GALLERY: FORGED IRON TOOL RACK & 3-TIER KATANA STAND
    // -----------------------------------------------------------------------
    // Raised hinoki plank gallery (x ∈ [+3.6, +10.4], z ∈ [-9.2, +6.6])
    for (let p = 0; p < 8; p++) {
      room.box(4.1 + p * 0.86, Y1 + 0.42, -1.3, 0.82, 0.24, 15.8, pick(HINOKI, p));
    }
    // 2 Wide Timber Steps connecting dirt floor to raised gallery
    room.box(3.4, Y1 + 0.20, 2.4, 0.62, 0.24, 9.2, HINOKI[2]);

    // Tall Wooden Blacksmith Tool Rack (鍛冶道具掛け) along back-right!
    room.box(5.6, Y1 + 2.65, -4.4, 4.4, 0.22, 0.22, BEAM_WOOD);
    room.box(5.6, Y1 + 4.15, -4.4, 4.4, 0.22, 0.22, BEAM_WOOD);
    room.box(3.5, Y1 + 2.45, -4.4, 0.24, 4.2, 0.28, CEDAR_DARK);
    room.box(7.7, Y1 + 2.45, -4.4, 0.24, 4.2, 0.28, CEDAR_DARK);
    const toolTypes = ['hammer', 'hammer', 'tongs', 'tongs', 'axe', 'hammer', 'tongs', 'axe'];
    for (let t = 0; t < toolTypes.length; t++) {
      buildWallTool(room, 4.0 + t * 0.48, Y1 + 3.25, -4.25, toolTypes[t]);
    }
    // Stacked Raw Tamahagane Steel Ingots (玉鋼延べ棒) on shelf below tools!
    room.box(5.6, Y1 + 1.02, -4.2, 4.2, 0.14, 0.96, WOOD_WARM);
    for (let b = 0; b < 10; b++) {
      room.box(4.0 + (b % 5) * 0.78, Y1 + 1.18 + Math.floor(b / 5) * 0.18, -4.2, 0.64, 0.14, 0.28, b % 2 === 0 ? IRON_DARK : '#58626e');
    }

    // 3-Tier Lacquered Katana Display Stand (刀掛け) with 3 Gleaming Finished Swords!
    room.box(8.4, Y1 + 0.66, 0.6, 2.15, 0.16, 0.76, BEAM_WOOD);
    room.box(7.5, Y1 + 1.75, 0.6, 0.16, 2.15, 0.18, CEDAR_DARK);
    room.box(9.3, Y1 + 1.75, 0.6, 0.16, 2.15, 0.18, CEDAR_DARK);
    buildKatana(room, 8.4, Y1 + 1.32, 0.6, 2.55, '#b82428', false);
    buildKatana(room, 8.4, Y1 + 1.98, 0.6, 2.65, '#263c78', false);
    buildKatana(room, 8.4, Y1 + 2.64, 0.6, 2.75, '#1e1c20', false);

    // -----------------------------------------------------------------------
    // 5. L-SHAPED UPPER CHARCOAL & KAMIDANA LOFT (屋根裏炭俵ロフト＆神棚) — 100% OPEN!
    // -----------------------------------------------------------------------
    // Back-Left Kamidana Shelf (x ∈ [-6.4, +0.2], z ∈ [-9.2, -6.2], y = Y_LOFT)
    room.box(-3.1, Y_LOFT, -7.7, 6.6, 0.22, 3.0, CEDAR_DARK);
    // Sacred Shinto Kamidana Shrine (鍛冶場の神棚) with twin Sakaki green branches!
    room.box(-4.2, Y_LOFT + 0.78, -8.2, 1.75, 1.15, 1.15, '#c69a5c');
    room.box(-4.2, Y_LOFT + 1.48, -8.2, 2.15, 0.22, 1.45, BEAM_WOOD);
    room.box(-4.2, Y_LOFT + 0.82, -7.60, 0.34, 0.34, 0.06, GOLD_BRIGHT, { emit: 0.42 }); // sacred gold mirror
    for (const sx of [-5.2, -3.2]) {
      room.box(sx, Y_LOFT + 0.34, -7.6, 0.20, 0.32, 0.20, '#f4f0e8');
      room.box(sx, Y_LOFT + 0.68, -7.6, 0.36, 0.44, 0.26, '#3e8438'); // green sakaki
    }
    // Stacked Black Charcoal Logs beside Kamidana
    for (let c = 0; c < 12; c++) {
      room.box(-1.6 + (c % 4) * 0.38, Y_LOFT + 0.28 + Math.floor(c / 4) * 0.26, -7.8, 0.30, 0.22, 1.55, '#222020');
    }

    // Back-Right Charcoal Bale Pyramid & 3 Tamahagane Iron Ore Crates (x ∈ [+0.2, +10.4], z ∈ [-9.2, -5.6])
    room.box(5.3, Y_LOFT, -7.4, 10.2, 0.22, 3.6, CEDAR_DARK);
    // Pyramid of 9 Woven Straw Charcoal Bales (炭俵の山!)
    for (let i = 0; i < 4; i++) buildStrawBale(room, 1.2 + i * 0.86, Y_LOFT + 0.46, -7.4, 0.0, 0.96);
    for (let i = 0; i < 3; i++) buildStrawBale(room, 1.6 + i * 0.86, Y_LOFT + 1.08, -7.4, 0.0, 0.94);
    for (let i = 0; i < 2; i++) buildStrawBale(room, 2.0 + i * 0.86, Y_LOFT + 1.70, -7.4, 0.0, 0.92);
    // 3 Wooden Crates filled with Raw Tamahagane Iron Ore & Forged Steel Bars!
    for (let k = 0; k < 3; k++) {
      const kx = 5.8 + k * 1.85;
      room.box(kx, Y_LOFT + 0.62, -7.2, 1.55, 1.05, 1.45, WOOD_WARM);
      for (let ore = 0; ore < 6; ore++) {
        room.box(kx - 0.38 + (ore % 3) * 0.38, Y_LOFT + 1.24 + Math.floor(ore / 3) * 0.16, -7.2 + (ore % 2) * 0.28, 0.34, 0.22, 0.34, ore % 2 === 0 ? IRON_DARK : '#5a6470');
      }
    }

    // -----------------------------------------------------------------------
    // 6. SNOW-CAPPED DARK TIMBER CUTAWAY ROOF RIM (雪化粧の切妻小屋組み)
    // -----------------------------------------------------------------------
    room.box(2.0, Y_TOP + 0.85, -9.4, 17.8, 0.38, 0.56, CHARRED_WOOD, { layer: 'north' });
    room.box(2.0, Y_TOP + 1.12, -9.4, 17.6, 0.16, 0.48, SNOW_COLS[0], { layer: 'north' });
    // Exposed roof trusses along left & right walls
    for (const rz of [-9.0, -5.8, -2.6, 0.6, 3.8, 6.4]) {
      room.box(-6.6, Y_TOP + 0.35, rz, 0.42, 0.26, 0.30, CHARRED_WOOD, { layer: 'west' });
      room.box(10.5, Y_TOP + 0.35, rz, 0.42, 0.26, 0.30, CHARRED_WOOD);
    }
    room.box(-6.6, Y_TOP + 0.62, -1.2, 0.54, 0.20, 16.6, TILE_DARK[0], { layer: 'west' });
    room.box(-6.6, Y_TOP + 0.78, -1.2, 0.48, 0.14, 16.4, SNOW_COLS[0], { layer: 'west' });
    room.box(10.5, Y_TOP + 0.62, -1.2, 0.54, 0.20, 16.6, TILE_DARK[0]);
    room.box(10.5, Y_TOP + 0.78, -1.2, 0.48, 0.14, 16.4, SNOW_COLS[0]);

    // -----------------------------------------------------------------------
    // 7. LIVELY CHARACTERS (刀匠・鞴の弟子・雪国の侍客 = 計3名!)
    // -----------------------------------------------------------------------
    // Master Swordsmith hammering glowing katana at the anvil
    addPerson(room,  2.2, Y1 + 0.16,  0.4, -1.20, 'swordsmith', '#2c2a32', '#b89458', 'idle', 8);
    // Apprentice pumping the wooden Fuigo bellows
    addPerson(room, -0.8, Y1 + 0.16, -2.6, -1.45, 'apprentice', '#3e4c5a', '#7c6244', 'idle', 2);
    // Winter Traveler / Samurai admiring the smithy & katanas
    addPerson(room,  5.0, Y1 + 0.58,  2.6, -1.90, 'samurai',    '#5a5442', '#2c3c52', 'idle', 6);

    // -----------------------------------------------------------------------
    // 8. ULTRA-DENSE SMITHY MICRO-VOXEL DETAILS (焼杉板・瓦畝＆つらら・備長炭山・砥石台・和小屋組!)
    // -----------------------------------------------------------------------
    // A) Charred Cedar Vertical Clapboard Battens (焼杉板張り) along Left Wall & Firewood Shed
    for (let i = 0; i < 30; i++) {
      const bz = -9.0 + i * 0.54;
      room.box(-6.76, Y1 + 4.8, bz, 0.08, 9.4, 0.14, '#1c1410', { layer: 'west' });
    }
    for (let i = 0; i < 12; i++) {
      room.box(-11.34, Y1 + 2.1, 1.4 + i * 0.48, 0.08, 4.0, 0.14, '#1c1410', { layer: 'west' });
    }

    // B) Individual Kawara Tile Ribs & Shimmering Winter Icicles (軒下つらら) on Firewood Shed & Upper Rim!
    for (let r = 0; r < 14; r++) {
      const rx = -11.3 + r * 0.37;
      room.box(rx, Y1 + 4.42, 4.3, 0.12, 0.12, 5.9, '#1e242c', { pitch: 0.20 });
      if (r % 2 === 0) {
        room.box(rx, Y1 + 3.55 - (r % 3) * 0.14, 7.25, 0.07, 0.48 + (r % 3) * 0.24, 0.07, '#d8f0ff', { emit: 0.34 });
      }
    }
    for (let r = 0; r < 24; r++) {
      const rz = -9.0 + r * 0.68;
      room.box(-6.6, Y_TOP + 0.50, rz, 0.58, 0.12, 0.14, '#1e242c', { layer: 'west' });
      room.box(10.5, Y_TOP + 0.50, rz, 0.58, 0.12, 0.14, '#1e242c');
    }

    // C) 48 Individual Glowing & Black Charcoal Lumps + Iron Grate Bars + Hood Ribs on the Forge!
    for (let c = 0; c < 48; c++) {
      const a = (c / 48) * PI * 6;
      const rad = 0.15 + (c % 6) * 0.22;
      const cy = Y1 + 1.72 + (1.0 - rad / 1.4) * 0.48 + (c % 2) * 0.06;
      const col = c % 4 === 0 ? EMBER_WHITE : (c % 2 === 0 ? EMBER_HOT : '#1a1616');
      room.box(-4.6 + Math.cos(a) * rad, cy, -1.6 + Math.sin(a) * rad, 0.20, 0.16, 0.20, col, { emit: col === '#1a1616' ? 0 : 0.96 });
    }
    for (let g = 0; g < 6; g++) {
      room.box(-2.68, Y1 + 0.44, -2.1 + g * 0.20, 0.06, 0.56, 0.06, IRON_DARK);
    }
    for (let h = 0; h < 8; h++) {
      room.box(-6.2 + h * 0.46, Y1 + 4.55, 0.16, 0.08, 1.35, 0.08, '#1a1410', { pitch: -0.22 });
    }

    // D) Gnarled Oak Stump Roots, Scattered Hot Slag Sparks on Floor & Katana Waterstone Polishing Bench (砥石台)!
    for (let r = 0; r < 10; r++) {
      const a = (r / 10) * PI * 2;
      room.box(0.6 + Math.cos(a) * 0.95, Y1 + 0.18, 1.4 + Math.sin(a) * 0.95, 0.34, 0.26, 0.52, CEDAR_DARK, { yaw: -a });
    }
    for (let s = 0; s < 16; s++) {
      const a = (s / 16) * PI * 2;
      const dist = 1.2 + hash(s, 9) * 1.4;
      room.box(0.6 + Math.cos(a) * dist, Y1 + 0.11, 1.4 + Math.sin(a) * dist, 0.09, 0.05, 0.09, s % 2 === 0 ? EMBER_HOT : GOLD_BRIGHT, { emit: 0.90 });
    }
    // Katana Waterstone Polishing Bench (刀研ぎ・砥石台) on Right Gallery (x = +7.8, z = +4.4)
    room.box(7.8, Y1 + 0.72, 4.4, 2.05, 0.22, 1.05, WOOD_WARM);
    for (const [dx, dz] of [[-0.82, -0.38], [0.82, -0.38], [-0.82, 0.38], [0.82, 0.38]]) {
      room.box(7.8 + dx, Y1 + 0.48, 4.4 + dz, 0.14, 0.42, 0.14, CEDAR_DARK);
    }
    room.box(7.3, Y1 + 0.92, 4.4, 0.72, 0.20, 0.34, '#c8c4b4'); // fine whetstone (砥石)
    room.box(8.3, Y1 + 0.94, 4.4, 0.46, 0.26, 0.46, BEAM_WOOD); // wooden water bucket
    room.box(8.3, Y1 + 1.06, 4.4, 0.36, 0.06, 0.36, '#5894a8', { emit: 0.25 });

    // E) Authentic Wagoya Timber Roof Trusses (和小屋組み) + 40 Binchotan Charcoal Sticks + Back Water Spout!
    for (let t = 0; t < 7; t++) {
      const tx = -5.4 + t * 2.45;
      room.box(tx, Y_TOP - 0.65, -9.2, 0.22, 2.2, 0.22, CHARRED_WOOD, { layer: 'north' });
      room.box(tx + 1.2, Y_TOP - 0.55, -9.2, 0.18, 2.1, 0.18, BEAM_WOOD, { roll: 0.48, layer: 'north' });
    }
    room.box(2.0, Y_TOP - 1.55, -9.2, 17.4, 0.24, 0.26, CHARRED_WOOD, { layer: 'north' });
    // 40 Individual Binchotan Charcoal Logs piled on the Left Loft
    for (let c = 0; c < 40; c++) {
      const row = Math.floor(c / 10);
      const col = c % 10;
      room.box(-2.4 + col * 0.24, Y_LOFT + 0.22 + row * 0.20, -7.8 + (c % 2) * 0.12, 0.18, 0.16, 1.35, c % 3 === 0 ? '#2c2a2e' : '#181618');
    }
    // Bamboo Water Spout (筧) feeding the Back Quenching Tub
    room.box(-1.6, Y1 + 1.85, -8.5, 0.18, 0.18, 1.35, '#86a256', { pitch: 0.15 });
    room.box(-1.6, Y1 + 1.55, -7.8, 0.12, 0.56, 0.12, '#78c4dc', { emit: 0.42 });

    // Warm Loft & Winter Daylight Bounce Lights
    addLamp(room,  5.6, Y1 + 4.2, -1.8, 15.0, 0.86, [1.0, 0.84, 0.54]);
    addLamp(room,  7.5, 14.0,  9.0, 30.0, 0.72, [0.96, 0.95, 1.0]);
    addLamp(room, -7.5, 12.5, 10.0, 26.0, 0.64, [1.0, 0.90, 0.78]);

    const exitDoorBox = { min: [-3.5, 0, 6.8], max: [3.0, 3.6, 11.2] };
    const spec = { title, w: W, d: D, floors: 1, fh: 5.8, theme: 'kura' };
    return { room, bounds: { w: W, h: H_TOTAL, d: D }, exitDoorBox, spec };
  }

  H.InteriorBlacksmith = { build };
})();
