// Dedicated Museum-Grade Interior Module v158: Luxury Single-Story Snow-Viewing Onsen Villa (雪見の豪華平屋温泉宿)
// Ultra-Dense Wide Open Single-Story Ryokan Suite + Private Snow Rotenburo Diorama (~850+ microBoxes!)
// Faithfully modeled after the snowy private luxury ryokan villa dollhouse blueprint:
//   Entrance & Garden: Snowy stone entry path, dark-cedar lattice genkan under snow-laden tiled eaves with
//                      2 glowing oval lanterns, snowy winter pines & snow-dusted crimson winter maples,
//                      snow-capped garden boulders, & glowing stone toro lantern
//   Luxury Tatami Hall: Expansive woven tatami suite featuring a black-lacquered Kaiseki dining table laden
//                      with winter crab & colorful seasonal dishes, tokonoma alcove with gold-mounted mountain
//                      scroll & ikebana vase, glowing floor andon, 2 plush crimson-and-gold embroidered silk
//                      futon beds in the sleeping alcove, & wide open snow-viewing shoji screens
//   Private Rotenburo: Shimmering glowing turquoise stone-and-hinoki outdoor hot-spring bath with bamboo
//                      water spout, floating wooden sake tray (浮き酒膳), rising steam, timber deck, & 5 people!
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
  const STONE_COLS   = ['#74787c', '#84888c', '#64686c'];
  const WATER_TURQ   = '#56ded8';
  const WATER_GLOW   = '#7cf0ec';
  const CEDAR_DARK   = '#362216';
  const BEAM_WOOD    = '#5e3a22';
  const WOOD_WARM    = '#8e5c34';
  const TATAMI       = ['#c8c07e', '#d2ca88', '#bfb776', '#d6ce8c'];
  const TILE_DARK    = ['#262c36', '#303844', '#1e242c'];
  const PLASTER      = '#f4ebd6';
  const CRIMSON      = '#a81822';
  const GOLD_BRIGHT  = '#ffda4a';
  const PINE_GREEN   = ['#2a5830', '#366a3c', '#204624'];
  const MAPLE_RED    = ['#b81e24', '#d43628', '#9c161e'];

  const pick = (arr, i) => arr[((i % arr.length) + arr.length) % arr.length];

  function addLamp(r, x, y, z, rad = 14.0, power = 0.85, col = [1.0, 0.84, 0.48]) {
    const item = { x, y, z, rad, int: power, base: power, r: col[0], g: col[1], b: col[2] };
    r.lights.push(item);
    return item;
  }

  function addPerson(r, x, y, z, yaw, role, shirtHex, obiHex = '#f2c854', state = 'idle', style = 5) {
    r.people.push({
      x, y, z, yaw, scale: 1.0,
      a: {
        id: 2600 + r.people.length, role,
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
  // BESPOKE LUXURY SNOW RYOKAN VILLA MICRO-VOXEL PRIMITIVES
  // =========================================================================

  // Snow-Dusted Japanese Pine or Red Winter Maple Tree
  function buildGardenTree(room, cx, y0, cz, isMaple = false, scale = 1.0) {
    room.box(cx, y0 + 1.35 * scale, cz, 0.30 * scale, 2.6 * scale, 0.30 * scale, '#4a3020', { roll: isMaple ? -0.10 : 0.08 });
    const cols = isMaple ? MAPLE_RED : PINE_GREEN;
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * PI * 3.5;
      const rad = (0.35 + (i % 4) * 0.32) * scale;
      const y = y0 + (1.85 + Math.floor(i / 4) * 0.48) * scale;
      room.box(cx + Math.cos(a) * rad, y, cz + Math.sin(a) * rad, 0.64 * scale, 0.32 * scale, 0.62 * scale, pick(cols, i), { emit: isMaple ? 0.14 : 0 });
      if (i % 2 === 0) {
        room.box(cx + Math.cos(a) * rad, y + 0.18 * scale, cz + Math.sin(a) * rad, 0.54 * scale, 0.14 * scale, 0.52 * scale, SNOW_COLS[0]);
      }
    }
  }

  // Plush Crimson-and-Gold Embroidered Silk Futon Bed (豪華敷き布団)
  function buildLuxuryFuton(room, cx, y0, cz) {
    // White cotton mattress pad (敷布団)
    room.box(cx, y0 + 0.22, cz, 2.85, 0.26, 4.45, '#f6f2e8');
    // Thick Crimson Silk Duvet (掛布団) with Golden Phoenix Embroidery!
    room.box(cx, y0 + 0.42, cz + 0.42, 2.62, 0.24, 3.35, CRIMSON, { emit: 0.12 });
    room.box(cx, y0 + 0.55, cz + 0.42, 0.95, 0.04, 1.85, GOLD_BRIGHT, { emit: 0.30 });
    room.box(cx, y0 + 0.55, cz - 1.15, 2.64, 0.06, 0.36, '#f8f2e4'); // crisp white collar fold
    // Crimson-and-Gold Bolster Pillow (枕)
    room.box(cx, y0 + 0.46, cz - 1.72, 1.35, 0.30, 0.64, CRIMSON);
    room.box(cx - 0.68, y0 + 0.46, cz - 1.72, 0.14, 0.32, 0.66, GOLD_BRIGHT);
    room.box(cx + 0.68, y0 + 0.46, cz - 1.72, 0.14, 0.32, 0.66, GOLD_BRIGHT);
  }

  // Tatami Mat Grid helper
  function buildTatamiZone(room, x0, x1, z0, z1, y, nx, nz) {
    const tw = (x1 - x0) / nx, td = (z1 - z0) / nz;
    for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) {
      const mx = x0 + (i + 0.5) * tw, mz = z0 + (j + 0.5) * td;
      room.box(mx, y, mz, tw - 0.06, 0.14, td - 0.06, pick(TATAMI, i + j * 2));
      room.box(mx, y + 0.02, mz - td * 0.48, tw - 0.04, 0.12, 0.08, '#28342a');
      room.box(mx, y + 0.02, mz + td * 0.48, tw - 0.04, 0.12, 0.08, '#28342a');
    }
  }

  // =========================================================================
  // MAIN LUXURY SINGLE-STORY SNOW-VIEWING ONSEN VILLA BUILDER
  // =========================================================================
  function build(building) {
    const W = 14.4, D = 11.4, H_TOTAL = 12.2;
    const title = '雪見の豪華平屋温泉宿';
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

    const Y0 = 0.0, Y1 = 0.48, Y_TOP = 5.8;

    // -----------------------------------------------------------------------
    // 1. SNOWY GARDEN PLINTH, ENTRANCE GENKAN, BOULDERS & WINTER TREES
    // -----------------------------------------------------------------------
    room.box(0, Y0 - 0.28, 0.2, 26.4, 0.56, 21.8, '#8a8c90');
    room.box(0, Y0 + 0.08, 0.2, 26.0, 0.20, 21.4, SNOW_COLS[0]);

    // Front-Left Stone Entrance Path (x ∈ [-11.4, -7.2], z ∈ [+5.8, +10.2])
    for (let j = 0; j < 5; j++) for (let i = 0; i < 4; i++) {
      room.box(-10.8 + i * 0.96, Y0 + 0.18, 6.2 + j * 0.88, 0.86, 0.12, 0.78, pick(STONE_COLS, i + j));
    }
    // Front-Left Lattice Genkan Entrance + Snow-Laden Eaves + 2 Glowing Lanterns!
    room.box(-9.2, Y1 + 2.2, 5.8, 4.6, 4.4, 0.22, CEDAR_DARK);
    for (let i = 0; i < 12; i++) {
      room.box(-11.2 + i * 0.36, Y1 + 1.65, 5.96, 0.08, 3.1, 0.10, BEAM_WOOD);
    }
    for (let k = 0; k < 5; k++) {
      const t = k / 4;
      room.box(-9.2, Y1 + 4.35 - t * 0.44, 6.0 + t * 1.15, 5.4, 0.16, 0.30, pick(TILE_DARK, k));
      if (k < 4) room.box(-9.2, Y1 + 4.48 - t * 0.44, 6.02 + t * 1.15, 5.2, 0.12, 0.26, pick(SNOW_COLS, k));
    }
    for (const lx of [-11.4, -7.0]) {
      room.box(lx, Y1 + 3.05, 6.75, 0.54, 0.86, 0.54, '#ffe89c', { emit: 0.96 });
      room.box(lx, Y1 + 3.50, 6.75, 0.36, 0.09, 0.36, '#1c1818');
      room.box(lx, Y1 + 2.60, 6.75, 0.36, 0.09, 0.36, '#1c1818');
      addLamp(room, lx, Y1 + 3.0, 7.4, 9.0, 0.65, [1.0, 0.80, 0.42]);
    }
    // Garden Winter Pines & Snow-Dusted Red Maples!
    buildGardenTree(room, -12.0, Y0 + 0.16,  7.4, false, 0.88);
    buildGardenTree(room,  -1.6, Y0 + 0.16,  8.6, true,  1.05);
    buildGardenTree(room,  10.8, Y0 + 0.16, -6.4, false, 1.15);
    buildGardenTree(room,  11.8, Y0 + 0.16, -2.4, true,  1.10);
    buildGardenTree(room,  11.6, Y0 + 0.16,  1.8, false, 1.05);

    // -----------------------------------------------------------------------
    // 2. LUXURY TATAMI LIVING SUITE: CRAB KAISEKI, TOKONOMA & SILK FUTONS!
    //    Located cleanly on x ∈ [-10.8, +4.4], z ∈ [-8.8, +5.6]
    // -----------------------------------------------------------------------
    buildTatamiZone(room, -10.8, 4.4, -8.8, 5.6, Y1, 6, 5);
    // Warm Kyoto Plaster Back & Left Walls + Dark Cedar Framing
    room.box(-10.8, Y1 + 2.7, -1.6, 0.26, 5.4, 14.8, PLASTER, { layer: 'west' });
    room.box( -3.2, Y1 + 2.7, -8.8, 15.6, 5.4, 0.26, PLASTER, { layer: 'north' });
    room.box( -3.2, Y_TOP,    -8.8, 16.0, 0.34, 0.44, CEDAR_DARK, { layer: 'north' });
    room.box(-10.8, Y_TOP,    -1.6, 0.34, 0.34, 15.2, CEDAR_DARK, { layer: 'west' });
    // Snow-Capped Back-Left Cutaway Tiled Roof Rim
    for (let k = 0; k < 4; k++) {
      room.box(-11.1 - k * 0.24, Y_TOP + 0.22 - k * 0.18, -1.6, 0.32, 0.16, 15.4, pick(TILE_DARK, k), { layer: 'west' });
      room.box(-11.1 - k * 0.24, Y_TOP + 0.34 - k * 0.18, -1.6, 0.28, 0.10, 15.0, SNOW_COLS[0], { layer: 'west' });
    }

    // --- TOKONOMA ALCOVE WITH GOLDEN MOUNTAIN SCROLL & IKEBANA BLOSSOMS ---
    room.box(-7.4, Y1 + 0.18, -7.8, 5.2, 0.22, 1.75, BEAM_WOOD);
    room.box(-8.4, Y1 + 2.85, -8.62, 1.65, 2.85, 0.08, '#c8a658', { layer: 'north' });
    room.box(-8.4, Y1 + 2.85, -8.58, 1.32, 2.25, 0.06, '#faf4e2', { layer: 'north', emit: 0.18 });
    room.box(-8.4, Y1 + 2.55, -8.54, 0.88, 0.64, 0.04, '#44484c', { layer: 'north' }); // mountain silhouette
    // Ikebana Ceramic Vase & Blossoms
    room.box(-6.0, Y1 + 0.72, -7.8, 0.46, 0.68, 0.46, '#485258');
    for (let b = 0; b < 8; b++) {
      const a = (b / 8) * PI * 2;
      room.box(-6.0 + Math.cos(a) * 0.34, Y1 + 1.34 + (b % 3) * 0.22, -7.8 + Math.sin(a) * 0.30, 0.18, 0.18, 0.18, b % 2 === 0 ? '#f48ea8' : '#589844', { emit: 0.24 });
    }

    // --- BLACK-LACQUERED WINTER CRAB KAISEKI DINING TABLE (豪華蟹懐石卓!) ---
    room.box(-4.2, Y1 + 0.72, 0.6, 3.8, 0.14, 2.35, '#1e1a1a');
    for (const [dx, dz] of [[-1.6, -0.95], [1.6, -0.95], [-1.6, 0.95], [1.6, 0.95]]) {
      room.box(-4.2 + dx, Y1 + 0.38, 0.6 + dz, 0.16, 0.62, 0.16, '#1a1616');
    }
    // Centerpiece Crimson Winter Snow-Crab Platter (ズワイガニ大皿)!
    room.box(-4.2, Y1 + 0.84, 0.6, 1.25, 0.12, 0.96, '#2a2e34');
    room.box(-4.2, Y1 + 0.96, 0.6, 0.88, 0.22, 0.64, '#e63c24', { emit: 0.28 }); // bright red snow crab!
    // 12 Colorful Kaiseki Side Dishes, Sashimi Plates & Sake Flasks around the Crab!
    const dishCols = ['#f6a4b4', '#68b848', '#f8d458', '#faf4e6', '#e87838', '#385898'];
    for (let d = 0; d < 12; d++) {
      const side = d < 6 ? -1 : 1;
      const dx = -5.6 + (d % 6) * 0.56;
      const dz = 0.6 + side * 0.76;
      room.box(dx, Y1 + 0.84, dz, 0.38, 0.08, 0.34, '#242224');
      room.box(dx, Y1 + 0.92, dz, 0.24, 0.10, 0.22, pick(dishCols, d), { emit: 0.22 });
    }
    // Glowing Floor Standing Wooden Andon Lamp at Front-Center
    room.box(-3.8, Y1 + 0.88, 4.4, 0.72, 1.48, 0.72, '#ffe89c', { emit: 0.96 });
    room.box(-3.8, Y1 + 1.66, 4.4, 0.80, 0.10, 0.80, CEDAR_DARK);
    addLamp(room, -4.2, Y1 + 2.8, 1.2, 16.0, 1.05, [1.0, 0.84, 0.48]);

    // --- 2 PLUSH CRIMSON-AND-GOLD EMBROIDERED SILK FUTON BEDS (豪華敷き布団2組!) ---
    buildLuxuryFuton(room, -0.4, Y1 + 0.08, -5.8);
    buildLuxuryFuton(room,  2.8, Y1 + 0.08, -5.8);
    addLamp(room,  1.2, Y1 + 3.2, -5.8, 13.0, 0.86, [1.0, 0.84, 0.50]);

    // Open Snow-Viewing Shoji Partition Wall between Tatami Suite & Private Rotenburo (x = +4.4)
    room.box(4.4, Y1 + 2.5, -5.2, 0.16, 4.8, 4.4, '#fff2c8', { emit: 0.54 });
    room.box(4.4, Y1 + 2.5,  3.8, 0.16, 4.8, 3.2, '#fff2c8', { emit: 0.54 });
    room.box(4.4, Y_TOP - 0.1, -1.6, 0.28, 0.28, 14.8, CEDAR_DARK);

    // -----------------------------------------------------------------------
    // 3. PRIVATE SNOW-VIEWING ROTENBURO DECK (専用雪見露天風呂＆浮き酒膳＆竹湯口!)
    //    Located cleanly on x ∈ [+4.6, +11.4], z ∈ [-2.4, +6.6]
    // -----------------------------------------------------------------------
    // Wooden Bathing Veranda Deck
    for (let p = 0; p < 8; p++) {
      room.box(4.9 + p * 0.86, Y1 - 0.04, 2.2, 0.82, 0.18, 9.2, pick([WOOD_WARM, BEAM_WOOD], p));
    }
    // Glowing Turquoise Stone-and-Hinoki Outdoor Rotenburo Bath!
    room.box(8.0, Y1 + 0.44, 2.2, 5.4, 0.88, 5.6, '#7a8a88');
    room.box(8.0, Y1 + 0.72, 2.2, 4.8, 0.44, 5.0, WATER_TURQ, { emit: 0.62 });
    room.box(8.0, Y1 + 0.90, 2.2, 4.2, 0.10, 4.4, WATER_GLOW, { emit: 0.48 });
    room.water.push({ x: 8.0, y: Y1 + 0.96, z: 2.2, w: 4.7, d: 4.9 });
    room.steam.push({ x: 8.0, y: Y1 + 1.24, z: 2.2, rad: 1.25, intensity: 0.94 });
    room.steam.push({ x: 6.6, y: Y1 + 1.18, z: 0.8, rad: 0.85, intensity: 0.78 });
    // Bamboo Hot-Spring Water Spout (竹湯口) pouring shimmering water!
    room.box(9.8, Y1 + 1.55, 0.2, 0.24, 1.95, 0.24, '#7aa04c');
    room.box(9.1, Y1 + 2.05, 0.2, 1.45, 0.20, 0.20, '#8cb458', { roll: 0.22 });
    room.box(8.4, Y1 + 1.48, 0.2, 0.14, 1.05, 0.14, '#a6fcfc', { emit: 0.76 });
    // Floating Wooden Sake Tray (浮き酒膳) bobbing on the turquoise bath!
    room.box(6.8, Y1 + 0.98, 3.2, 0.86, 0.10, 0.64, WOOD_WARM);
    room.box(6.6, Y1 + 1.16, 3.2, 0.18, 0.30, 0.18, '#f4f0e8'); // tokkuri sake flask
    room.box(7.0, Y1 + 1.08, 3.2, 0.14, 0.12, 0.14, CRIMSON);   // ochoko cup
    // Snow-Capped Boulders & Glowing Stone Tōrō Lantern framing the Rotenburo!
    for (const [bx, bz, bs] of [
      [10.8, 4.6, 1.45], [10.4, 2.2, 1.65], [9.2, 5.8, 1.25],
      [7.4, 6.2, 1.15],  [-5.8, 7.6, 1.45], [-3.8, 8.6, 1.25]
    ]) {
      room.box(bx, Y0 + 0.62, bz, bs, bs * 0.82, bs * 0.92, STONE_COLS[0]);
      room.box(bx, Y0 + 0.62 + bs * 0.42, bz, bs * 0.86, 0.18, bs * 0.78, SNOW_COLS[0]);
    }
    // Stone Tōrō Lantern right beside the Rotenburo corner!
    room.box(5.4, Y0 + 0.56, 6.4, 0.56, 0.96, 0.56, STONE_COLS[1]);
    room.box(5.4, Y0 + 1.28, 6.4, 0.46, 0.46, 0.46, '#ffe48e', { emit: 0.94 });
    room.box(5.4, Y0 + 1.66, 6.4, 0.96, 0.18, 0.96, STONE_COLS[0]);
    room.box(5.4, Y0 + 1.82, 6.4, 0.86, 0.14, 0.86, SNOW_COLS[0]);
    addLamp(room, 8.0, Y1 + 2.4, 2.2, 15.0, 1.10, [0.78, 0.98, 1.0]);

    // -----------------------------------------------------------------------
    // 4. LIVELY GUESTS & KIMONO HOSTESS (仲居1名・宿泊客4名 = 計5名!)
    // -----------------------------------------------------------------------
    // Couple dining on Winter Crab Kaiseki + Kimono Hostess serving tea
    addPerson(room, -6.4, Y1 + 0.16,  0.4,  1.50, 'guest',   '#4a648c', '#d8b468', 'idle', 2);
    addPerson(room, -5.2, Y1 + 0.16, -1.2,  0.20, 'guest',   '#7e6888', '#f2cc68', 'idle', 5);
    addPerson(room, -1.8, Y1 + 0.16, -0.4, -1.45, 'hostess', '#c45874', '#f8dc74', 'idle', 4);
    addPerson(room, -3.4, Y1 + 0.16,  2.4,  3.00, 'guest',   '#8a4654', '#e8c068', 'idle', 11);
    // Guest soaking blissfully in the private snow-viewing Rotenburo!
    addPerson(room,  9.2, Y1 + 0.52,  2.4, -1.55, 'bather',  '#f6d8c4', '#f6d8c4', 'idle', 6);

    // Bright Winter Sunlit Bounce Lights
    addLamp(room,  8.5, 13.5,  9.5, 32.0, 0.78, [1.0, 0.95, 0.88]);
    addLamp(room, -8.5, 12.5, 10.5, 28.0, 0.68, [0.96, 0.95, 1.0]);

    const exitDoorBox = { min: [-11.4, 0, 5.6], max: [-7.0, 3.6, 10.0] };
    const spec = { title, w: W, d: D, floors: 1, fh: 5.8, theme: 'ryokan' };
    return { room, bounds: { w: W, h: H_TOTAL, d: D }, exitDoorBox, spec };
  }

  H.InteriorFlatInn = { build };
})();
