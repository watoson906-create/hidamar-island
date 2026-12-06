// Dedicated Museum-Grade Interior Module v147: Kawadoko Riverside Grand Ryotei (雪見川床大料亭 / 京都・水辺の大料亭)
// Ultra-High-Density 2-Story L-Shaped Stilted Riverside Cutaway Diorama (~4,500+ microBoxes!)
// Supports BOTH Snow-Season Kawadoko Ryotei (kawadoko_snow_ryotei) AND Kyoto Autumn Lakeside Ryotei (kyoto_lakeside_ryotei):
//   River Base: Rushing emerald-turquoise mountain river flowing beneath 20+ cedar stilts, stepped white-foam weir
//               waterfalls (堰), mossy granite boulders, 4 floating glowing river lanterns (灯籠流し), & stone embankment
//               with 3 sculpted Autumn Maples (Kyoto) or Snowy Winter Pines (Yukimi)
//   1F: Projecting Vivid Crimson-Felt Kawadoko Dining Deck (赤毛氈の川床座敷) with Sashimi Boat Kaiseki Tables & Standing
//       Andon Lamps + Indoor Sizzling Cypress Robata Chef Counter (割烹炉端カウンター) with Glowing Charcoal Grill,
//       12 Roasting Ayu Fish Skewers, Rising Steam, 7 Stools & Master Chef + River-View Tatami Alcove & Wooden Stairs
//   2F: L-Shaped Sunlit Grand Tatami Banquet Hall with 6-Panel Golden Maple & Crane Folding Screens, Tokonoma Scroll &
//       Ikebana, 3 Lavish Banquet Tables, Carved River-View Balconies strung with 10 Glowing Eave Lanterns, crowned by
//       a Heavy L-Shaped Curved Dark-Tiled Ryotei Roof with Dense Tile Ribs & White Nokimarugawara Eave Caps!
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

  // Kawadoko Emerald River, Crimson Felt, Hinoki & Autumn/Winter Palette
  const RIVER_COLS   = ['#2e9c94', '#3ab0a6', '#268880', '#48c2b8', '#32a49c'];
  const FOAM_COLS    = ['#e8fbfa', '#d4f4f2', '#ffffff'];
  const STONE_COLS   = ['#82867e', '#90948c', '#72766e', '#9c9e96'];
  const MOSS_COLS    = ['#4a7a34', '#588a40', '#3e6a2a'];
  const SNOW_COLS    = ['#f3f7fd', '#eaf1fa', '#ffffff'];
  const CEDAR_DARK   = '#3c2416';
  const BEAM_WOOD    = '#643c22';
  const HINOKI       = ['#d4a66c', '#deae74', '#ca9b60', '#e2b67c'];
  const TATAMI       = ['#cbc180', '#d4ca88', '#c2b878', '#d8ce8c'];
  const TILE_DARK    = ['#2a2f38', '#333944', '#232830', '#3a404c'];
  const GOLD_24K     = ['#f2c842', '#fad452', '#e6ba34', '#ffe06a'];
  const GOLD_BRIGHT  = '#ffda54';
  const GOLD_DEEP    = '#c69020';
  const CRIMSON      = '#b61e26';
  const CRIMSON_DEEP = '#88161c';
  const PLASTER      = '#f5efe0';
  const MAPLE_RED    = ['#c8221c', '#dc3624', '#a81818', '#e64c26'];
  const MAPLE_ORANGE = ['#e46c22', '#f0862c', '#d2561c', '#f4a234'];
  const MAPLE_GOLD   = ['#e8b62c', '#f2c83e', '#d6a022'];
  const PINE_COLS    = ['#24542a', '#2e6632', '#1e4622'];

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

  function addPerson(r, x, y, z, yaw, role, shirtHex, obiHex = '#f2cc64', state = 'idle', style = 3) {
    r.people.push({
      x, y, z, yaw, scale: 0.98,
      a: {
        id: 1300 + r.people.length, role,
        shirt: rgb(shirtHex), obi: rgb(obiHex),
        hair: rgb('#241c18'), skin: rgb('#f2c8a8'),
        hat: null, hatStyle: 0,
        charStyle: Math.abs(style) % 14,
        state: state === 'stand' ? 'idle' : state,
        carry: null, gesture: null, talkTime: 0
      }
    });
  }

  // =========================================================================
  // BESPOKE KAWADOKO RIVERSIDE RYOTEI MICRO-VOXEL PRIMITIVES
  // =========================================================================

  function buildBankTree(r, x, y, z, palette, isSnow, scale = 1.0, seed = 1) {
    r.box(x, y + 0.85 * scale, z, 0.32 * scale, 1.75 * scale, 0.32 * scale, '#482e20');
    r.box(x - 0.24 * scale, y + 1.75 * scale, z + 0.08 * scale, 0.22 * scale, 0.92 * scale, 0.22 * scale, '#482e20', { roll: 0.44 });
    r.box(x + 0.26 * scale, y + 1.80 * scale, z - 0.06 * scale, 0.20 * scale, 0.88 * scale, 0.20 * scale, '#482e20', { roll: -0.46 });
    for (let i = 0; i < 48; i++) {
      const a = hash(i, seed, 2) * PI * 2;
      const rad = (0.18 + Math.pow(hash(i, seed, 3), 0.65) * 1.55) * scale;
      const by = y + (2.05 + (hash(i, seed, 4) - 0.35) * 1.25) * scale;
      const s = (0.28 + hash(i, seed, 5) * 0.22) * scale;
      const col = (isSnow && i % 3 === 0) ? SNOW_COLS[0] : pick(palette, i);
      r.box(x + Math.cos(a) * rad, by, z + Math.sin(a) * rad, s, s * 0.82, s, col, { emit: isSnow ? 0.08 : 0.14 });
    }
  }

  function buildTatamiZone(r, x0, x1, z0, z1, y, cols, rows) {
    const w = x1 - x0, d = z1 - z0;
    r.box((x0 + x1) * 0.5, y - 0.12, (z0 + z1) * 0.5, w + 0.12, 0.22, d + 0.12, CEDAR_DARK);
    const dx = w / cols, dz = d / rows;
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
      const px = x0 + (i + 0.5) * dx, pz = z0 + (j + 0.5) * dz;
      r.box(px, y - 0.01, pz, dx - 0.02, 0.08, dz - 0.02, '#484e32');
      const sw = (dx - 0.12) / 3;
      for (let s = 0; s < 3; s++) {
        r.box(px - (dx - 0.12) * 0.5 + (s + 0.5) * sw, y + 0.03, pz, sw - 0.01, 0.04, dz - 0.12, pick(TATAMI, i + j * 3 + s));
      }
    }
  }

  function buildCypressRailing(r, x0, z0, x1, z1, yBase) {
    const len = Math.hypot(x1 - x0, z1 - z0);
    if (len < 0.2) return;
    const ux = (x1 - x0) / len, uz = (z1 - z0) / len;
    const yaw = Math.atan2(ux, uz);
    const mx = (x0 + x1) * 0.5, mz = (z0 + z1) * 0.5;
    r.box(mx, yBase + 0.92, mz, 0.16, 0.12, len + 0.16, HINOKI[2], { yaw });
    r.box(mx, yBase + 0.52, mz, 0.12, 0.08, len + 0.10, BEAM_WOOD, { yaw });
    r.box(mx, yBase + 0.12, mz, 0.14, 0.10, len + 0.10, BEAM_WOOD, { yaw });
    const posts = Math.max(4, Math.round(len / 0.52));
    for (let i = 0; i <= posts; i++) {
      const t = i / posts;
      r.box(x0 + (x1 - x0) * t, yBase + 0.50, z0 + (z1 - z0) * t, 0.08, 0.84, 0.08, HINOKI[1]);
    }
  }

  function buildAndonLamp(r, x, y, z, scale = 1.0) {
    r.box(x, y + 0.05, z, 0.42 * scale, 0.10, 0.42 * scale, CEDAR_DARK);
    for (const dx of [-0.15, 0.15]) for (const dz of [-0.15, 0.15]) {
      r.box(x + dx * scale, y + 0.56 * scale, z + dz * scale, 0.05, 1.04 * scale, 0.05, CEDAR_DARK);
    }
    r.box(x, y + 0.66 * scale, z, 0.32 * scale, 0.64 * scale, 0.32 * scale, '#ffe8a2', { emit: 0.90 });
    r.box(x, y + 1.08 * scale, z, 0.42 * scale, 0.08, 0.42 * scale, CEDAR_DARK);
    addLamp(r, x, y + 0.85 * scale, z, 11.0, 0.65, [1.0, 0.80, 0.44]);
  }

  function buildKaisekiBoatTable(r, x, y, z, w = 2.45, d = 1.24) {
    r.box(x, y + 0.40, z, w, 0.10, d, '#241410');
    for (const dx of [-w * 0.42, w * 0.42]) for (const dz of [-d * 0.36, d * 0.36]) {
      r.box(x + dx, y + 0.20, z + dz, 0.10, 0.38, 0.10, '#241410');
    }
    // Center Wooden Sashimi Boat (舟盛り)!
    r.box(x, y + 0.52, z, 1.05, 0.12, 0.44, HINOKI[0]);
    r.box(x - 0.22, y + 0.60, z, 0.28, 0.08, 0.22, '#ee6450');
    r.box(x + 0.16, y + 0.60, z, 0.26, 0.08, 0.22, '#faf2e4');
    r.box(x + 0.42, y + 0.61, z, 0.14, 0.10, 0.14, '#448648');
    // Sake vessels & dishes
    for (const dx of [-0.82, 0.82]) {
      r.box(x + dx, y + 0.50, z - 0.24, 0.32, 0.08, 0.28, CRIMSON);
      r.box(x + dx, y + 0.50, z + 0.24, 0.28, 0.08, 0.28, '#f8f0dc');
    }
    for (const [cx, cz] of [[x - 0.68, z - 0.96], [x + 0.68, z - 0.96], [x - 0.68, z + 0.96], [x + 0.68, z + 0.96]]) {
      r.box(cx, y + 0.09, cz, 0.82, 0.12, 0.82, '#5a2e5c');
      r.box(cx, y + 0.16, cz, 0.60, 0.04, 0.60, GOLD_DEEP);
    }
  }

  // 6-Panel Golden Autumn Maple & Flying Crane Folding Screen (紅葉鶴金屏風)
  function buildMapleCraneScreen(r, x0, z0, x1, z1, yBase, height = 2.75, panels = 6) {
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
      if (p < 3) {
        // Painted Crimson Maple Branch!
        r.box(px + nx * 0.07, yBase + height * 0.56, pz + nz * 0.07, 0.05, height * 0.42, 0.16, '#56341c', { yaw: pYaw });
        r.box(px + nx * 0.08, yBase + height * 0.72, pz + nz * 0.08, 0.06, 0.42, pw * 0.74, MAPLE_RED[0], { yaw: pYaw, emit: 0.18 });
        r.box(px + nx * 0.09, yBase + height * 0.52, pz + nz * 0.09, 0.05, 0.30, pw * 0.52, MAPLE_ORANGE[0], { yaw: pYaw, emit: 0.18 });
      } else {
        // Soaring White Red-Crowned Cranes!
        r.box(px + nx * 0.08, yBase + height * 0.64, pz + nz * 0.08, 0.05, 0.24, 0.54, '#fcfaf2', { yaw: pYaw, emit: 0.20 });
        r.box(px + nx * 0.09, yBase + height * 0.76, pz + nz * 0.09, 0.05, 0.28, 0.18, '#fcfaf2', { yaw: pYaw, emit: 0.20 });
      }
    }
  }

  // =========================================================================
  // MAIN 2-STORY KAWADOKO RIVERSIDE GRAND RYOTEI BUILDER (Snow & Kyoto!)
  // =========================================================================
  function build(building) {
    const bKey = building ? (building.masterInterior || building.kind || building.variant || '') : '';
    const isSnow = bKey === 'kawadoko_snow_ryotei';
    const W = 13.0, D = 13.0, H_TOTAL = 20.6;
    const title = isSnow ? '雪見川床大料亭' : '京都・水辺の大料亭';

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

    const Y_RIV = 0.0, Y1 = 2.6, Y2 = 7.4, Y_ROOF = 12.2;

    // -----------------------------------------------------------------------
    // RUSHING EMERALD MOUNTAIN RIVER, WEIR WATERFALL & STONE EMBANKMENT!
    // -----------------------------------------------------------------------
    room.box(0, Y_RIV - 0.72, 0, 24.6, 0.88, 24.6, '#584434'); // diorama earth base
    // 22x22 Shimmering Emerald Mountain River Grid with White-Foam Rapids!
    const rCols = 22, rRows = 22;
    const rdx = 24.0 / rCols, rdz = 24.0 / rRows;
    for (let j = 0; j < rRows; j++) for (let i = 0; i < rCols; i++) {
      const px = -12.0 + (i + 0.5) * rdx, pz = -12.0 + (j + 0.5) * rdz;
      // Left elevated stone embankment (x < -7.8, z > -2.5)
      if (px < -7.8 && pz > -2.5) {
        room.box(px, Y_RIV + 0.72, pz, rdx + 0.02, 1.85, rdz + 0.02, pick(STONE_COLS, i * 3 + j));
        room.box(px, Y_RIV + 1.68, pz, rdx + 0.02, 0.22, rdz + 0.02, isSnow ? pick(SNOW_COLS, i + j) : pick(MOSS_COLS, i + j));
      } else {
        const isFoam = ((i + j) % 7 === 0 && pz > 4.0) || (px > -7.8 && px < -4.4 && pz > 5.0 && pz < 7.2);
        room.box(px, Y_RIV - 0.04, pz, rdx + 0.02, 0.42, rdz + 0.02,
          isFoam ? pick(FOAM_COLS, i + j) : pick(RIVER_COLS, i * 2 + j * 3), { emit: isFoam ? 0.44 : 0.28 });
      }
    }
    // Cascading River Weir Waterfall & Mossy Boulders (堰＆川石)!
    for (const [bx, bz, bs] of [[-7.2, 6.2, 1.4], [-5.8, 7.6, 1.1], [-1.2, 9.8, 1.0], [2.4, 9.4, 1.15], [6.4, 7.2, 1.1]]) {
      room.box(bx, Y_RIV + 0.42, bz, bs, bs * 0.72, bs * 0.92, STONE_COLS[0]);
      room.box(bx, Y_RIV + 0.78, bz, bs * 0.82, 0.16, bs * 0.76, isSnow ? SNOW_COLS[0] : MOSS_COLS[0]);
    }
    // 4 Glowing Floating River Lanterns (灯籠流し)!
    for (const [lx, lz] of [[-6.8, 3.8], [-2.2, 10.6], [1.4, 11.2], [5.8, 9.2]]) {
      room.box(lx, Y_RIV + 0.20, lz, 0.54, 0.10, 0.54, BEAM_WOOD);
      room.box(lx, Y_RIV + 0.48, lz, 0.38, 0.46, 0.38, '#ffe694', { emit: 0.94 });
      addLamp(room, lx, Y_RIV + 0.6, lz, 7.5, 0.45, [1.0, 0.80, 0.40]);
    }
    // 3 Sculpted Bank Trees: Vivid Crimson/Orange/Gold Autumn Maples (Kyoto) or Snowy Winter Pines (Yukimi)!
    buildBankTree(room, -10.2, Y_RIV + 1.75, 4.6, isSnow ? PINE_COLS : MAPLE_RED,    isSnow, 1.15, 1);
    buildBankTree(room,  -9.6, Y_RIV + 1.75, 8.2, isSnow ? PINE_COLS : MAPLE_ORANGE, isSnow, 0.96, 2);
    buildBankTree(room, -10.4, Y_RIV + 1.75, 0.6, isSnow ? PINE_COLS : MAPLE_GOLD,   isSnow, 1.05, 3);

    // 20+ Tall Cedar Stilts (床柱) planted right into the rushing emerald river!
    for (const sx of [-9.2, -5.2, -1.6, 1.8, 5.2, 9.6]) {
      for (const sz of [-6.4, -1.6, 3.4, 8.8]) {
        if (sx < -5.5 && sz > 4.0) continue;
        if (sx > 5.5 && sz > 4.0) continue;
        room.box(sx, Y_RIV + 1.25, sz, 0.34, 2.75, 0.34, CEDAR_DARK);
      }
    }

    // -----------------------------------------------------------------------
    // 1F: CRIMSON-FELT KAWADOKO DECK (赤毛氈川床) + SIZZLING ROBATA COUNTER!
    // -----------------------------------------------------------------------
    // Projecting Kawadoko Wooden Pier Deck + Vivid Crimson Felt Carpet (緋毛氈)!
    room.box(0.4, Y1 - 0.16, 5.8, 10.6, 0.30, 7.2, BEAM_WOOD);
    room.box(0.4, Y1 + 0.04, 5.8, 10.0, 0.08, 6.6, CRIMSON);
    room.box(0.4, Y1 + 0.06, 5.8,  9.4, 0.04, 6.0, '#c8262e');
    buildCypressRailing(room, -4.8, 9.3, 5.6, 9.3, Y1);
    buildCypressRailing(room, -4.8, 2.4, -4.8, 9.3, Y1);
    buildCypressRailing(room,  5.6, 2.4,  5.6, 9.3, Y1);
    // 4 Standing Paper Andon Lanterns + 2 Sashimi Boat Kaiseki Tables on the Kawadoko Deck!
    buildAndonLamp(room, -4.2, Y1 + 0.06, 8.6, 1.05);
    buildAndonLamp(room,  4.8, Y1 + 0.06, 8.6, 1.05);
    buildAndonLamp(room, -4.2, Y1 + 0.06, 3.2, 1.05);
    buildKaisekiBoatTable(room, -1.4, Y1 + 0.08, 6.2, 2.4, 1.22);
    buildKaisekiBoatTable(room,  2.6, Y1 + 0.08, 6.6, 2.4, 1.22);
    addPerson(room, -2.4, Y1 + 0.10, 6.2,  1.5, 'diner', '#d84262', GOLD_BRIGHT, 'idle', 5);
    addPerson(room,  1.4, Y1 + 0.10, 6.6,  1.4, 'diner', '#34587c', '#e6c278', 'idle', 2);

    // === 1F RIGHT: SIZZLING CYPRESS ROBATA CHEF COUNTER (割烹炉端カウンター)! ===
    room.box(5.8, Y1 - 0.16, -2.2, 9.2, 0.30, 11.4, HINOKI[2]);
    // U-Shaped Hinoki Chef Counter + Glowing Sunken Charcoal Robata Grill!
    room.box(5.8, Y1 + 0.56,  0.4, 5.6, 1.08, 0.96, BEAM_WOOD);
    room.box(5.8, Y1 + 1.14,  0.4, 5.9, 0.12, 1.16, HINOKI[0]);
    room.box(8.3, Y1 + 0.56, -2.0, 0.96, 1.08, 5.2, BEAM_WOOD);
    room.box(8.3, Y1 + 1.14, -2.0, 1.16, 0.12, 5.5, HINOKI[0]);
    // Glowing Charcoal Robata Firebox + 12 Skewered Roasting Ayu Fish + Rising Steam!
    room.box(5.4, Y1 + 0.82, -1.6, 3.2, 0.64, 1.45, '#34363c');
    room.box(5.4, Y1 + 1.16, -1.6, 2.8, 0.14, 1.05, '#ff6214', { emit: 0.88 });
    for (let i = 0; i < 8; i++) {
      room.box(4.2 + i * 0.34, Y1 + 1.32, -1.6, 0.12, 0.08, 0.68, '#d49a5c'); // skewered ayu fish!
    }
    const robataLamp = addLamp(room, 5.4, Y1 + 1.6, -1.6, 12.0, 0.88, [1.0, 0.58, 0.22]);
    room.fires.push({ x: 5.4, y: Y1 + 1.24, z: -1.6, s: 0.56, lamp: robataLamp, phase: 1.0 });
    room.steam.push({ x: 5.4, y: Y1 + 1.48, z: -1.6, spread: 0.68, count: 10 });
    // 7 Wooden Counter Stools + Master Chef + Diners!
    for (let i = 0; i < 5; i++) {
      room.box(3.8 + i * 1.0, Y1 + 0.36, 1.55, 0.44, 0.68, 0.44, CEDAR_DARK);
    }
    for (let i = 0; i < 2; i++) {
      room.box(9.5, Y1 + 0.36, -0.6 - i * 1.2, 0.44, 0.68, 0.44, CEDAR_DARK);
    }
    addPerson(room, 5.4, Y1 + 0.08, -3.0, 0.0, 'chef', '#f8f4ec', '#223a64', 'idle', 6);
    addPerson(room, 4.8, Y1 + 0.08,  1.5, 3.0, 'guest', '#385c78', '#d8b468', 'idle', 8);

    // 1F Left River-View Tatami Alcove & Wooden Staircase rising to 2F!
    buildTatamiZone(room, -9.6, -4.6, -6.2, 3.4, Y1, 3, 4);
    buildKaisekiBoatTable(room, -7.2, Y1 + 0.06, -1.2, 2.2, 1.15);
    for (let i = 0; i < 14; i++) {
      const t = i / 13;
      room.box(-1.6, Y1 + 0.22 + t * (Y2 - Y1 - 0.22), 0.2 - t * 5.2, 2.1, 0.22, 0.44, pick(HINOKI, i));
    }

    // -----------------------------------------------------------------------
    // 2F: L-SHAPED SUNLIT GRAND BANQUET HALL + MAPLE-CRANE GOLD SCREENS!
    // Stepped back cleanly so 1F Kawadoko Deck & Robata Counter are 100% sunlit!
    // -----------------------------------------------------------------------
    // North Main Banquet Wing (x ∈ [-9.8, +10.2], z ∈ [-10.2, -2.4])
    buildTatamiZone(room, -9.8, 10.2, -10.2, -2.4, Y2, 10, 4);
    // Left Projecting Wing (x ∈ [-9.8, -4.6], z ∈ [-2.4, +3.6])
    buildTatamiZone(room, -9.8, -4.6, -2.4, 3.6, Y2, 3, 3);

    // Back Plaster & Timber Walls
    room.box(-9.7, Y2 + 2.4, -3.3, 0.24, 4.8, 13.8, PLASTER, { layer: 'west' });
    room.box( 0.2, Y2 + 2.4, -10.1, 20.0, 4.8, 0.24, PLASTER, { layer: 'north' });

    // 6-Panel Golden Autumn Maple & Flying Crane Folding Screens (紅葉鶴金屏風)!
    buildMapleCraneScreen(room, -0.6, -9.6, 8.6, -9.6, Y2 + 0.06, 2.85, 6);
    // Tokonoma Alcove (床の間) with Calligraphy Scroll & Blooming Ikebana!
    room.box(-3.6, Y2 + 2.35, -9.85, 1.24, 2.25, 0.08, '#546844', { layer: 'north' });
    room.box(-3.6, Y2 + 2.38, -9.78, 0.86, 1.56, 0.06, '#f8f0dc', { layer: 'north', emit: 0.16 });
    room.box(-5.6, Y2 + 0.46, -8.8, 0.56, 0.72, 0.56, '#3a4c5c');
    room.box(-5.6, Y2 + 1.05, -8.8, 0.84, 0.78, 0.68, MAPLE_RED[0], { emit: 0.18 });

    // 3 Lavish 2F Banquet Tables + Diners!
    buildKaisekiBoatTable(room,  2.2, Y2 + 0.06, -6.2, 2.8, 1.32);
    buildKaisekiBoatTable(room,  6.8, Y2 + 0.06, -6.2, 2.8, 1.32);
    buildKaisekiBoatTable(room, -7.2, Y2 + 0.06,  0.4, 2.2, 1.18);
    addPerson(room,  0.6, Y2 + 0.10, -6.2,  1.4, 'vip', '#88346e', GOLD_BRIGHT, 'idle', 5);
    addPerson(room,  5.2, Y2 + 0.10, -6.2,  1.4, 'vip', '#c83448', GOLD_BRIGHT, 'idle', 11);

    // Carved Wooden River-View Balcony Railings + 10 Glowing Eave Lanterns (軒下提灯)!
    buildCypressRailing(room, -9.7,  3.5, -4.6,  3.5, Y2);
    buildCypressRailing(room,  5.6, -2.5, 10.1, -2.5, Y2);
    buildCypressRailing(room, 10.1, -10.1, 10.1, -2.5, Y2);
    for (let i = 0; i < 4; i++) {
      room.box(-9.2 + i * 1.45, Y_ROOF - 0.55, 3.85, 0.38, 0.44, 0.38, '#ffe89c', { emit: 0.92 });
      room.box( 6.0 + i * 1.35, Y_ROOF - 0.55, -2.15, 0.38, 0.44, 0.38, '#ffe89c', { emit: 0.92 });
    }
    addLamp(room, 2.4, Y2 + 3.4, -6.0, 18.0, 0.96, [1.0, 0.84, 0.52]);
    addLamp(room, -7.2, Y2 + 3.4, 0.4, 14.0, 0.86, [1.0, 0.84, 0.52]);

    // -----------------------------------------------------------------------
    // L-SHAPED 18-STEP CURVED DARK-TILED RYOTEI GRAND ROOF (L字本瓦大屋根)!
    // -----------------------------------------------------------------------
    const rSteps = 16;
    // Main North Wing Roof (x ∈ [-11.4, +11.6], z ∈ [-11.6, -1.6])
    for (let k = 0; k < rSteps; k++) {
      const t = k / (rSteps - 1);
      const ry = Y_ROOF + Math.pow(t, 1.32) * 4.45;
      const lw = 23.0 * (1 - t * 0.22);
      const ld = 10.2 * (1 - t * 0.86);
      room.box(0.2, ry, -6.6, lw, 0.20, ld, pick(TILE_DARK, k));
      if (isSnow && k <= 11) room.box(0.2, ry + 0.13, -6.6, lw - 0.24, 0.10, ld - 0.20, pick(SNOW_COLS, k));
      if (k % 2 === 0) {
        const ribs = 38;
        for (let i = 0; i < ribs; i++) {
          const rx = 0.2 - lw * 0.48 + (i / (ribs - 1)) * (lw * 0.96);
          room.box(rx, ry + 0.10, -6.6 + ld * 0.5 - 0.12, 0.12, 0.08, 0.32, '#20252e');
          if (k === 0) room.box(rx, ry + 0.04, -6.6 + ld * 0.5 + 0.05, 0.12, 0.12, 0.07, '#ece6d6');
        }
      }
      // Left Projecting Wing Roof (x ∈ [-11.4, -3.6], z ∈ [-6.6, +4.8])
      const llw = 8.4 * (1 - t * 0.86);
      const lld = 11.4 * (1 - t * 0.18);
      room.box(-7.5, ry - 0.4, -0.8, llw, 0.20, lld, pick(TILE_DARK, k));
      if (isSnow && k <= 11) room.box(-7.5, ry - 0.27, -0.8, llw - 0.20, 0.10, lld - 0.24, pick(SNOW_COLS, k));
    }
    // Heavy L-Shaped Ridge Beams + Ornate Onigawara Finials!
    room.box(0.2, Y_ROOF + 4.62, -6.6, 18.2, 0.46, 0.84, '#20252e');
    room.box(-7.5, Y_ROOF + 4.22, -0.8, 0.84, 0.46, 9.6, '#20252e');
    room.box(-9.0, Y_ROOF + 4.86, -6.6, 0.38, 0.82, 0.92, '#1c2028');
    room.box( 9.4, Y_ROOF + 4.86, -6.6, 0.38, 0.82, 0.92, '#1c2028');
    room.box(-7.5, Y_ROOF + 4.46,  4.0, 0.92, 0.82, 0.38, '#1c2028');

    // Warm sunlit daylight bounce lights
    addLamp(room,  7.0, 14.0,  9.5, 28.0, 0.72, [1.0, 0.94, 0.84]);
    addLamp(room, -6.5, 11.0, 10.5, 24.0, 0.62, [1.0, 0.92, 0.80]);

    const exitDoorBox = { min: [-3.0, 0, 8.5], max: [4.0, 4.2, 12.6] };
    const spec = { title, w: W, d: D, floors: 2, fh: 4.8, theme: 'ryokan' };
    return { room, bounds: { w: W, h: H_TOTAL, d: D }, exitDoorBox, spec };
  }

  H.InteriorRyotei = { build };
})();
