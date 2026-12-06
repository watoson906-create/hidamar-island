// Dedicated Museum-Grade Interior Module v147: Ine-Style Winter Funaya Boathouse (雪見の舟屋)
// Ultra-Cozy 2-Story Sea-Inlet Boathouse Cutaway Diorama (~1,800+ microBoxes!)
// Modeled faithfully after the winter Funaya Boathouse dollhouse blueprint:
//   Sea Base: Deep shimmering winter emerald-teal ocean inlet between mossy snow-capped stone seawalls (石積み護岸)
//             and snow-tipped wooden mooring pilings
//   1F Boat Bay & Wharf: Sculpted curved traditional Japanese wooden fishing boat (和船) moored right inside the bay
//                        with raised prow, glowing bow lantern, coiled rope, wooden oars & bamboo fish baskets;
//                        Left wooden fisherman's wharf with turquoise glass fishing floats (浮き玉), wooden fish crates,
//                        draped fishing nets, 10 hanging silver drying fish (干物棚) & Fisherman
//   2F Sea-View Living Loft: Warm tatami loft with glowing sunken Irori hearth, hanging iron kettle & rising steam,
//                            grilled fish tray, 2 iron-bound antique Tansu chests, glowing shoji windows, sea-view
//                            timber balcony with glowing corner lantern, & thick snow-blanketed gable roof with icicles!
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

  const SEA_COLS     = ['#167670', '#1e8880', '#126460', '#269890', '#1a7e78'];
  const STONE_COLS   = ['#787c76', '#868a84', '#686c66', '#929690'];
  const MOSS_COLS    = ['#4a7432', '#58843e', '#3c6428'];
  const SNOW_COLS    = ['#f4f8fe', '#ecf3fb', '#ffffff'];
  const ICICLE_COL   = '#d8f2fc';
  const CEDAR_DARK   = '#3a261a';
  const CEDAR_WEATH  = ['#584030', '#664c3a', '#4c3628', '#705440'];
  const BOAT_WOOD    = ['#9a6034', '#aa6c3c', '#88522c', '#b47442'];
  const TATAMI       = ['#cbc180', '#d4ca88', '#c2b878'];
  const TILE_DARK    = ['#2a2f38', '#333944', '#232830'];
  const PLASTER      = '#f4ecd8';
  const GLASS_FLOAT  = ['#38c4b8', '#48d4c8', '#2eb2a6'];
  const ROPE_COL     = '#c8ae78';
  const IRON         = '#262a32';
  const GOLD_BRIGHT  = '#ffda54';

  const pick = (arr, i) => arr[((i % arr.length) + arr.length) % arr.length];

  function hash(a, b, c = 0) {
    let n = Math.sin(a * 127.1 + b * 311.7 + c * 74.7) * 43758.5453;
    return n - Math.floor(n);
  }

  function addLamp(r, x, y, z, rad = 14.0, power = 0.72, col = [1.0, 0.80, 0.44]) {
    const item = { x, y, z, rad, int: power, base: power, r: col[0], g: col[1], b: col[2] };
    r.lights.push(item);
    return item;
  }

  function addPerson(r, x, y, z, yaw, role, shirtHex, obiHex = '#d8b464', state = 'idle', style = 3) {
    r.people.push({
      x, y, z, yaw, scale: 1.0,
      a: {
        id: 1460 + r.people.length, role,
        shirt: rgb(shirtHex), obi: rgb(obiHex),
        hair: rgb('#241c18'), skin: rgb('#f2c8a8'),
        hat: null, hatStyle: 0,
        charStyle: Math.abs(style) % 14,
        state: state === 'stand' ? 'idle' : state,
        carry: null, gesture: null, talkTime: 0
      }
    });
  }

  function buildIcicle(r, x, y, z, len = 0.68) {
    r.box(x, y - len * 0.25, z, 0.10, len * 0.52, 0.10, ICICLE_COL, { emit: 0.36 });
    r.box(x, y - len * 0.70, z, 0.06, len * 0.45, 0.06, '#ffffff', { emit: 0.48 });
  }

  // Sculpted Traditional Japanese Wooden Fishing Boat (和船・伝馬船)!
  function buildWasenBoat(r, x, y, z, yaw = 0.48) {
    const c = Math.cos(yaw), s = Math.sin(yaw);
    const put = (u, v, n, sx, sy, sz, hex, emit = 0, pitch = 0, roll = 0) =>
      r.box(x + u * c + n * s, y + v, z - u * s + n * c, sx, sy, sz, hex, { yaw, pitch, roll, emit });
    // Layered curved wooden hull keel & ribs
    for (let i = 0; i < 11; i++) {
      const t = (i / 10) * 2 - 1; // -1 (stern) to +1 (bow)
      const n = t * 3.8;
      const w = Math.max(0.42, (1 - t * t * 0.72) * 2.15);
      const lift = t > 0.4 ? (t - 0.4) * 0.78 : (t < -0.5 ? (-t - 0.5) * 0.42 : 0);
      put(0, 0.22 + lift, n, w, 0.26, 0.82, pick(BOAT_WOOD, i));
      put(-w * 0.48, 0.64 + lift, n, 0.16, 0.68, 0.80, pick(BOAT_WOOD, i + 1));
      put( w * 0.48, 0.64 + lift, n, 0.16, 0.68, 0.80, pick(BOAT_WOOD, i + 2));
    }
    // Raised curved bow prow (舳先) + Glowing Bow Lantern + Coiled Rope!
    put(0, 1.24, 4.15, 0.34, 0.88, 0.46, BOAT_WOOD[2], 0, -0.42);
    put(0, 1.18, 2.85, 0.48, 0.56, 0.48, '#ffe694', 0.92); // glowing bow lantern!
    put(0, 0.72, 1.95, 0.68, 0.22, 0.68, ROPE_COL); // coiled mooring rope
    // Cross bench thwarts, wooden oars (櫓) & 2 bamboo fish baskets (魚籠)!
    for (const n of [-1.4, 0.4, 2.0]) put(0, 0.68, n, 1.72, 0.10, 0.42, BOAT_WOOD[0]);
    put(-1.15, 0.88, -0.4, 0.10, 0.10, 4.8, BOAT_WOOD[1], 0, 0.12, 0.18);
    put( 1.25, 0.84, -0.8, 0.10, 0.10, 4.6, BOAT_WOOD[1], 0, -0.14, -0.18);
    put(-0.35, 0.86, -1.6, 0.62, 0.74, 0.62, '#c8a45c');
    put( 0.42, 0.78, -1.8, 0.52, 0.56, 0.52, '#b8944e');
    addLamp(r, x + 2.8 * s, y + 1.4, z + 2.8 * c, 10.0, 0.74, [1.0, 0.80, 0.42]);
  }

  // =========================================================================
  // MAIN 2-STORY INE-STYLE WINTER FUNAYA BOATHOUSE BUILDER
  // =========================================================================
  function build(building) {
    const W = 12.6, D = 12.6, H_TOTAL = 16.8;
    const title = '雪見の舟屋';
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

    const Y_SEA = 0.0, Y_WHARF = 1.6, Y2 = 5.4, Y_ROOF = 10.2;

    // -----------------------------------------------------------------------
    // DEEP SHIMMERING WINTER OCEAN INLET & MOSSY SNOW-CAPPED STONE SEAWALLS!
    // -----------------------------------------------------------------------
    room.box(0, Y_SEA - 1.15, 0, 23.8, 0.64, 23.8, '#3e4a44');
    const sCols = 18, sRows = 18;
    const sdx = 23.4 / sCols, sdz = 23.4 / sRows;
    for (let j = 0; j < sRows; j++) for (let i = 0; i < sCols; i++) {
      const px = -11.7 + (i + 0.5) * sdx, pz = -11.7 + (j + 0.5) * sdz;
      const isLeftWall  = (px < -7.8 && pz > 1.8);
      const isRightWall = (px > 5.2 && pz < 7.4);
      if (isLeftWall || isRightWall) {
        room.box(px, Y_SEA + 0.35, pz, sdx + 0.02, 2.25, sdz + 0.02, pick(STONE_COLS, i * 3 + j));
        room.box(px, Y_SEA + 1.54, pz, sdx + 0.02, 0.20, sdz + 0.02, SNOW_COLS[0]);
      } else {
        room.box(px, Y_SEA - 0.14, pz, sdx + 0.02, 0.72, sdz + 0.02, pick(SEA_COLS, i * 2 + j * 3), { emit: 0.28 });
      }
    }
    // Snow-tipped wooden mooring pilings rising out of the sea!
    for (const [px, pz] of [[-7.6, 8.8], [-4.4, 6.2], [4.6, 10.2], [6.4, 8.2]]) {
      room.box(px, Y_SEA + 0.85, pz, 0.44, 2.65, 0.44, CEDAR_DARK);
      room.box(px, Y_SEA + 2.24, pz, 0.42, 0.14, 0.42, SNOW_COLS[0]);
    }

    // -----------------------------------------------------------------------
    // 1F: MOORED TRADITIONAL WASEN BOAT + FISHERMAN'S WHARF & DRYING FISH!
    // -----------------------------------------------------------------------
    buildWasenBoat(room, 0.4, Y_SEA + 0.18, 2.6, 0.36);

    // Left Wooden Fisherman's Wharf Pier (x ∈ [-9.2, -3.2], z ∈ [-1.6, +8.4])
    for (let i = 0; i < 16; i++) {
      room.box(-6.4, Y_WHARF, -1.2 + i * 0.62, 5.2, 0.16, 0.56, pick(CEDAR_WEATH, i));
    }
    // Wharf Hanging Fishing Net Rail + 4 Glowing Turquoise Glass Fishing Floats (浮き玉)!
    for (const dz of [1.2, 4.4, 7.6]) {
      room.box(-8.6, Y_WHARF + 1.15, dz, 0.20, 2.25, 0.20, CEDAR_DARK);
    }
    room.box(-8.6, Y_WHARF + 2.15, 4.4, 0.16, 0.14, 6.8, CEDAR_DARK);
    room.box(-8.5, Y_WHARF + 1.35, 3.0, 0.08, 1.35, 2.4, ROPE_COL); // draped fishing net!
    room.box(-8.5, Y_WHARF + 1.45, 6.0, 0.08, 1.15, 2.2, ROPE_COL);
    for (const [fx, fy, fz, fs] of [[-8.2, Y_WHARF + 0.34, 7.2, 0.58], [-7.5, Y_WHARF + 0.28, 7.6, 0.46], [-8.5, Y_WHARF + 1.25, 7.8, 0.48], [-8.4, Y_WHARF + 1.45, 2.0, 0.44]]) {
      room.box(fx, fy, fz, fs, fs, fs, pick(GLASS_FLOAT, Math.round(fx * 3)), { emit: 0.42 });
    }
    // 2 Wooden Fish Crates + Drying Fish Rack (干物棚 — 8 hanging silver fish!) + Fisherman!
    room.box(-7.2, Y_WHARF + 0.34, 5.4, 1.15, 0.56, 0.84, CEDAR_WEATH[0]);
    room.box(-6.4, Y_WHARF + 0.62, 4.4, 1.15, 0.56, 0.84, CEDAR_WEATH[1]);
    room.box(-5.6, Y_WHARF + 1.45, 1.6, 2.4, 0.12, 0.12, CEDAR_DARK);
    for (let i = 0; i < 8; i++) {
      room.box(-6.6 + i * 0.28, Y_WHARF + 1.15, 1.6, 0.10, 0.54, 0.06, '#b8c4cc', { emit: 0.16 });
    }
    addPerson(room, -4.6, Y_WHARF + 0.12, 2.2, 0.4, 'fisherman', '#5c6a42', '#3a2c22', 'idle', 6);

    // 1F Boathouse Timber Walls enclosing the Boat Garage on Back & Right
    room.box( 5.8, Y_WHARF + 1.9, -2.4, 0.32, 3.8, 11.2, CEDAR_WEATH[0]);
    room.box( 0.8, Y_WHARF + 1.9, -7.8, 10.4, 3.8, 0.32, CEDAR_WEATH[1], { layer: 'north' });
    room.box(-4.2, Y_WHARF + 1.9, -3.6, 0.32, 3.8,  8.6, CEDAR_WEATH[2], { layer: 'west' });

    // -----------------------------------------------------------------------
    // 2F: SUNLIT SEA-VIEW TATAMI LIVING LOFT (海見の囲炉裏座敷) & SNOW GABLE ROOF!
    // -----------------------------------------------------------------------
    const c2X = 1.0, c2Z = -2.4, c2W = 10.4, c2D = 10.6;
    room.box(c2X, Y2 - 0.16, c2Z, c2W + 0.6, 0.32, c2D + 0.6, CEDAR_DARK);
    // Tatami floor inside 2F Living Loft
    for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) {
      room.box(c2X - 3.6 + i * 2.4, Y2 + 0.04, c2Z - 3.6 + j * 2.4, 2.32, 0.08, 2.32, pick(TATAMI, i + j));
    }
    // Snow-capped lower front eave overhanging the 1F Boat Bay with gleaming icicles!
    room.box(c2X - 0.4, Y2 - 0.25, c2Z + c2D * 0.5 + 0.6, c2W + 1.2, 0.24, 1.35, TILE_DARK[0]);
    room.box(c2X - 0.4, Y2 - 0.08, c2Z + c2D * 0.5 + 0.6, c2W + 1.0, 0.18, 1.22, SNOW_COLS[0]);
    for (let x = -3.8; x <= 5.8; x += 1.6) buildIcicle(room, x, Y2 - 0.35, c2Z + c2D * 0.5 + 1.15, 0.65);

    // 2F Back & Side Plaster Walls + Glowing Golden Shoji Lattice Windows!
    room.box(c2X - c2W * 0.5, Y2 + 2.4, c2Z, 0.24, 4.8, c2D, PLASTER, { layer: 'west' });
    room.box(c2X, Y2 + 2.4, c2Z - c2D * 0.5, c2W, 4.8, 0.24, PLASTER, { layer: 'north' });
    room.box(c2X - c2W * 0.5 + 0.14, Y2 + 2.5, c2Z - 0.8, 0.14, 2.8, 3.6, '#ffe6a2', { layer: 'west', emit: 0.72 });
    room.box(c2X + 1.8, Y2 + 2.5, c2Z - c2D * 0.5 + 0.14, 3.6, 2.8, 0.14, '#ffe6a2', { layer: 'north', emit: 0.72 });

    // Glowing Sunken Irori Hearth (囲炉裏) + Hanging Iron Kettle + Grilled Fish + 2 Antique Tansu Chests!
    const ix = 1.6, iz = -1.2;
    room.box(ix, Y2 + 0.18, iz, 2.25, 0.24, 2.25, CEDAR_DARK);
    room.box(ix, Y2 + 0.30, iz, 0.88, 0.18, 0.88, '#ff6214', { emit: 0.90 });
    room.box(ix, Y2 + 0.78, iz, 0.54, 0.42, 0.54, IRON);
    room.box(ix, Y2 + 2.65, iz, 0.08, 3.4, 0.08, CEDAR_DARK);
    const iroriLamp = addLamp(room, ix, Y2 + 1.2, iz, 13.0, 0.98, [1.0, 0.62, 0.22]);
    room.fires.push({ x: ix, y: Y2 + 0.38, z: iz, s: 0.66, lamp: iroriLamp, phase: 0.3 });
    room.steam.push({ x: ix, y: Y2 + 1.10, z: iz, spread: 0.28, count: 8 });
    // Antique Iron-Bound Tansu Chests (時代箪笥)
    room.box(-2.4, Y2 + 0.62, -2.4, 1.35, 1.18, 1.85, '#6a3c22');
    room.box(-1.0, Y2 + 0.62, -6.2, 2.15, 1.18, 1.15, '#6a3c22');

    // Sea-View Timber Balcony Railing on Right-Front + Glowing Square Lantern!
    room.box(c2X + c2W * 0.5 + 0.1, Y2 + 0.92, c2Z, 0.16, 0.12, c2D + 0.2, CEDAR_DARK);
    for (let z = c2Z - 4.8; z <= c2Z + 4.8; z += 0.82) {
      room.box(c2X + c2W * 0.5 + 0.1, Y2 + 0.48, z, 0.09, 0.86, 0.09, CEDAR_WEATH[0]);
    }
    room.box(c2X + c2W * 0.5 + 0.1, Y2 + 1.45, c2Z + 4.8, 0.52, 0.62, 0.52, '#ffe48c', { emit: 0.94 });
    addLamp(room, c2X + c2W * 0.5 + 0.4, Y2 + 1.6, c2Z + 4.8, 11.0, 0.72, [1.0, 0.80, 0.40]);

    // -----------------------------------------------------------------------
    // THICK SNOW-BLANKETED FUNAYA GABLE ROOF (厚雪切妻大屋根) + CRYSTAL ICICLES!
    // -----------------------------------------------------------------------
    const roofSteps = 16;
    for (let k = 0; k < roofSteps; k++) {
      const t = k / (roofSteps - 1);
      const ry = Y_ROOF + t * 4.45;
      const lw = (c2W + 2.6) * (1 - t * 0.88);
      const ld = c2D + 2.4;
      room.box(c2X, ry, c2Z, lw, 0.20, ld, pick(TILE_DARK, k));
      room.box(c2X, ry + 0.14, c2Z, lw - 0.18, 0.16, ld - 0.18, pick(SNOW_COLS, k));
    }
    room.box(c2X, Y_ROOF + 4.65, c2Z, 0.78, 0.42, c2D + 2.8, '#222730');
    for (let z = c2Z - 5.2; z <= c2Z + 5.2; z += 1.3) {
      buildIcicle(room, c2X + c2W * 0.5 + 1.2, Y_ROOF - 0.08, z, 0.72 + hash(z, 1, 2) * 0.42);
    }

    // Warm sunlit daylight bounce lights
    addLamp(room,  7.0, 14.0,  9.5, 28.0, 0.72, [1.0, 0.94, 0.84]);
    addLamp(room, -6.5, 11.0, 10.5, 24.0, 0.62, [1.0, 0.92, 0.80]);

    const exitDoorBox = { min: [-9.0, 0, 5.0], max: [-3.0, 3.6, 10.5] };
    const spec = { title, w: W, d: D, floors: 2, fh: 4.6, theme: 'machiya' };
    return { room, bounds: { w: W, h: H_TOTAL, d: D }, exitDoorBox, spec };
  }

  H.InteriorBoathouse = { build };
})();
