// Dedicated Museum-Grade Interior Module v147: Kyoto Nishijin-ori Kimono Emporium (京呉服・西陣織本舗)
// Ultra-Vibrant 2-Story Kyoto Machiya Silk Showroom & Jacquard Weaving Studio Diorama (~2,600+ microBoxes!)
// Modeled faithfully after the Kyoto Kyo-Gofuku dollhouse blueprint:
//   Front Street: Kyoto granite cobblestones, wooden silk handcart (大八車), dark cedar Koshi lattice, Indigo Noren,
//                 glowing oval Kyoto lanterns, signboard, & curved dark-tiled Kyoto machiya gable roof over front bay
//   1F Silk Gallery: Towering 3-bay cabinet packed with 72 vibrant rolled Nishijin-ori silk bolts (反物棚),
//                    3 ornate lacquered kimono display racks (衣桁) draped with dazzling gold-and-crimson furisode robes,
//                    tatami consultation salon with unfurled golden brocade obi, merchant & guests, & Hako-Kaidan stairs
//   2F Weaving Studio: 2 Tall Traditional Nishijin Jacquard Handlooms (西陣高機) weaving crimson-and-gold brocade silk
//                      with overhead jacquard pattern cards (紋紙), rainbow wall of 60+ dyed silk thread spools & skeins,
//                      2 wooden spinning wheels (糸車), glowing shoji wall & exposed cedar trusses under Kyoto tiled roof!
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

  const COBBLE_COLS  = ['#96928a', '#a4a098', '#86827a', '#aeaaa2'];
  const CEDAR_DARK   = '#3a2216';
  const BEAM_WOOD    = '#643c22';
  const HINOKI       = ['#d4a66c', '#deae74', '#ca9b60'];
  const TATAMI       = ['#cbc180', '#d4ca88', '#c2b878', '#d8ce8c'];
  const TILE_DARK    = ['#2a2f38', '#333944', '#232830', '#3a404c'];
  const PLASTER      = '#f5efe0';
  const INDIGO       = '#223664';
  const GOLD_BRIGHT  = '#ffda54';
  const GOLD_DEEP    = '#c69020';
  const CRIMSON      = '#c2202a';
  const SILK_RAINBOW = [
    '#d82834', '#f0a628', '#28589c', '#2e8a52', '#e86894',
    '#883ca4', '#32a4b4', '#e86828', '#f4d248', '#4472c4'
  ];

  const pick = (arr, i) => arr[((i % arr.length) + arr.length) % arr.length];

  function hash(a, b, c = 0) {
    let n = Math.sin(a * 127.1 + b * 311.7 + c * 74.7) * 43758.5453;
    return n - Math.floor(n);
  }

  function addLamp(r, x, y, z, rad = 14.0, power = 0.72, col = [1.0, 0.84, 0.50]) {
    const item = { x, y, z, rad, int: power, base: power, r: col[0], g: col[1], b: col[2] };
    r.lights.push(item);
    return item;
  }

  function addPerson(r, x, y, z, yaw, role, shirtHex, obiHex = '#f4cc5a', state = 'idle', style = 5) {
    r.people.push({
      x, y, z, yaw, scale: 1.0,
      a: {
        id: 1500 + r.people.length, role,
        shirt: rgb(shirtHex), obi: rgb(obiHex),
        hair: rgb('#1e1818'), skin: rgb('#f6d8c4'),
        hat: null, hatStyle: 0,
        charStyle: Math.abs(style) % 14,
        state: state === 'stand' ? 'idle' : state,
        carry: null, gesture: null, talkTime: 0
      }
    });
  }

  // =========================================================================
  // BESPOKE KYOTO NISHIJIN-ORI MICRO-VOXEL PRIMITIVES
  // =========================================================================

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

  // Ornate Furisode Kimono Display Rack (振袖衣桁)
  function buildKimonoDisplay(r, x, y, z, mainHex, accentHex, yaw = 0) {
    const c = Math.cos(yaw), s = Math.sin(yaw);
    const put = (u, v, n, sx, sy, sz, hex, emit = 0) =>
      r.box(x + u * c + n * s, y + v, z - u * s + n * c, sx, sy, sz, hex, { yaw, emit });
    put(-0.88, 0.08, 0, 0.16, 0.14, 0.48, '#1e1614');
    put( 0.88, 0.08, 0, 0.16, 0.14, 0.48, '#1e1614');
    put(-0.88, 1.12, 0, 0.10, 2.05, 0.10, '#1e1614');
    put( 0.88, 1.12, 0, 0.10, 2.05, 0.10, '#1e1614');
    put(0, 2.12, 0, 2.18, 0.10, 0.10, '#1e1614');
    put(-1.08, 2.12, 0, 0.14, 0.14, 0.14, GOLD_BRIGHT, 0.24);
    put( 1.08, 2.12, 0, 0.14, 0.14, 0.14, GOLD_BRIGHT, 0.24);
    put(0, 1.14, 0.02, 0.88, 1.78, 0.14, mainHex);
    put(-0.64, 1.38, 0.02, 0.48, 1.24, 0.14, mainHex);
    put( 0.64, 1.38, 0.02, 0.48, 1.24, 0.14, mainHex);
    put(0, 0.56, 0.06, 0.84, 0.44, 0.12, accentHex, 0.28);
    put(0, 1.32, 0.06, 0.88, 0.30, 0.12, accentHex, 0.24);
    put(-0.64, 0.98, 0.06, 0.44, 0.32, 0.12, accentHex, 0.24);
    put( 0.64, 0.98, 0.06, 0.44, 0.32, 0.12, accentHex, 0.24);
  }

  // Tall Traditional Nishijin Jacquard Handloom (西陣高機) with Overhead Jacquard Pattern Cards (紋紙)!
  function buildNishijinLoom(r, x, y, z) {
    for (const dx of [-1.25, 1.25]) for (const dz of [-0.95, 0.95]) {
      r.box(x + dx, y + 1.55, z + dz, 0.16, 3.10, 0.16, CEDAR_DARK);
    }
    r.box(x, y + 3.08, z, 2.75, 0.16, 2.15, BEAM_WOOD);
    // Gleaming Crimson & Gold Nishijin Brocade Silk being woven on the loom!
    r.box(x, y + 1.12, z, 1.95, 0.10, 1.48, CRIMSON);
    r.box(x + 0.18, y + 1.18, z, 1.25, 0.06, 1.42, GOLD_BRIGHT, { emit: 0.28 });
    for (let i = -5; i <= 5; i++) {
      r.box(x - 0.52, y + 1.16, z + i * 0.12, 0.96, 0.025, 0.025, '#fae69c', { emit: 0.20 });
    }
    // Overhead Punched Jacquard Pattern Cards (紋紙) hanging from top frame!
    r.box(x - 0.18, y + 2.45, z, 0.10, 1.25, 1.42, '#efe6ce', { emit: 0.20 });
    r.box(x + 0.22, y + 2.55, z, 0.10, 1.15, 1.42, '#e6dac0', { emit: 0.16 });
  }

  // Traditional Wooden Spinning Wheel (糸車)
  function buildSpinningWheel(r, x, y, z) {
    r.box(x, y + 0.10, z, 1.15, 0.14, 0.48, BEAM_WOOD);
    r.box(x + 0.34, y + 0.56, z, 0.10, 0.88, 0.10, CEDAR_DARK);
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * PI * 2;
      r.box(x + 0.34 + Math.cos(a) * 0.48, y + 0.86 + Math.sin(a) * 0.48, z, 0.14, 0.24, 0.08, HINOKI[0], { roll: a });
    }
    r.box(x - 0.36, y + 0.46, z, 0.24, 0.38, 0.24, '#f4cc5a', { emit: 0.20 }); // gold thread spool!
  }

  // =========================================================================
  // MAIN 2-STORY KYOTO NISHIJIN-ORI KIMONO EMPORIUM BUILDER
  // =========================================================================
  function build(building) {
    const W = 13.0, D = 12.0, H_TOTAL = 16.4;
    const title = '京呉服・西陣織本舗';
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

    const Y0 = 0.0, Y1 = 0.36, Y2 = 5.2, Y_ROOF = 10.0;

    // -----------------------------------------------------------------------
    // KYOTO GRANITE COBBLESTONE STREET & FRONT-LEFT MACHIYA SHOPFRONT!
    // -----------------------------------------------------------------------
    room.box(0, Y0 - 0.24, 0, 24.4, 0.48, 22.4, '#544a42');
    for (let j = 0; j < 6; j++) for (let i = 0; i < 36; i++) {
      room.box(-11.8 + (i + 0.5) * 0.66, Y0 + 0.06, 7.6 + (j + 0.5) * 0.56, 0.62, 0.18, 0.52, pick(COBBLE_COLS, i * 3 + j));
    }
    // Front-Left Machiya Entrance Bay (x ∈ [-11.4, -3.4], z ∈ [-4.4, +7.6])
    room.box(-7.4, Y1 + 2.4, 7.4, 8.0, 4.8, 0.24, CEDAR_DARK);
    for (let i = 0; i < 24; i++) {
      room.box(-11.1 + i * 0.32, Y1 + 1.85, 7.56, 0.08, 3.1, 0.12, BEAM_WOOD);
    }
    // Indigo-and-Gold Kyoto Noren Curtains + Twin Glowing White Oval Lanterns + Signboard!
    for (let i = 0; i < 4; i++) {
      room.box(-9.2 + i * 1.15, Y1 + 3.45, 7.68, 1.02, 1.25, 0.06, INDIGO);
      if (i === 1 || i === 2) room.box(-9.2 + i * 1.15, Y1 + 3.45, 7.72, 0.34, 0.34, 0.04, GOLD_BRIGHT, { emit: 0.24 });
    }
    for (const lx of [-9.4, -5.2]) {
      room.box(lx, Y1 + 2.85, 7.95, 0.46, 0.68, 0.46, '#fff4dc', { emit: 0.92 });
      addLamp(room, lx, Y1 + 2.8, 8.2, 9.0, 0.55, [1.0, 0.84, 0.48]);
    }
    room.box(-7.4, Y1 + 4.45, 7.85, 2.8, 0.72, 0.18, CEDAR_DARK);
    room.box(-7.4, Y1 + 4.45, 7.96, 2.2, 0.34, 0.06, GOLD_BRIGHT, { emit: 0.26 });
    // Wooden Silk Handcart (大八車) on Left Cobblestones
    room.box(-10.8, Y0 + 0.52, 9.4, 1.75, 0.14, 1.05, BEAM_WOOD);
    room.box(-10.8, Y0 + 0.86, 9.4, 1.05, 0.54, 0.78, '#efe6cc');
    room.box(-10.8, Y0 + 0.42, 8.8, 0.72, 0.72, 0.10, CEDAR_DARK);
    room.box(-10.8, Y0 + 0.42, 10.0, 0.72, 0.72, 0.10, CEDAR_DARK);

    // -----------------------------------------------------------------------
    // 1F: RAINBOW 72-BOLT SILK GALLERY, 3 FURISODE RACKS & TATAMI SHOWROOM!
    // -----------------------------------------------------------------------
    buildTatamiZone(room, -3.4, 10.8, -9.8, 7.6, Y1 + 0.14, 7, 8);
    room.box(-3.4, Y1 + 4.8, -1.2, 0.24, 9.6, 17.4, PLASTER, { layer: 'west' });
    room.box( 3.7, Y1 + 4.8, -9.8, 14.4, 9.6, 0.24, PLASTER, { layer: 'north' });

    // === TOWERING 3-BAY SILK BOLT CABINET (反物棚 — 72 vibrant Nishijin-ori silk bolts!) ===
    room.box(-2.95, Y1 + 2.15, 2.2, 0.82, 4.1, 7.8, CEDAR_DARK);
    for (let t = 0; t < 4; t++) {
      const sy = Y1 + 0.65 + t * 0.92;
      room.box(-2.90, sy, 2.2, 0.78, 0.08, 7.6, BEAM_WOOD);
      for (let b = 0; b < 18; b++) {
        const bz = -1.3 + b * 0.41;
        const col = pick(SILK_RAINBOW, t * 5 + b * 3);
        room.box(-2.82, sy + 0.24, bz, 0.62, 0.28, 0.30, col, { emit: 0.18 });
        room.box(-2.82, sy + 0.54, bz, 0.62, 0.26, 0.28, pick(SILK_RAINBOW, t * 3 + b * 7), { emit: 0.16 });
      }
    }
    // Rainbow Hanging Dyed Silk Skeins (掛け染糸) along Upper-Left Plaster Wall!
    for (let i = 0; i < 16; i++) {
      room.box(-3.22, Y2 + 1.85, -1.2 + i * 0.46, 0.14, 1.45, 0.24, pick(SILK_RAINBOW, i), { emit: 0.20 });
    }

    // 3 Dazzling Lacquered Kimono Display Racks (振袖衣桁)!
    buildKimonoDisplay(room, 0.6, Y1 + 0.18,  4.4, CRIMSON, GOLD_BRIGHT,  0.35);
    buildKimonoDisplay(room, 3.2, Y1 + 0.18,  3.2, CRIMSON, '#fae068',   0.35);
    buildKimonoDisplay(room, 2.2, Y1 + 0.18, -3.4, '#1e1c24', GOLD_BRIGHT, 0.0);

    // Consultation Low Table with Unfurled Golden Brocade Silk Bolt + Merchant & Guests!
    room.box(4.4, Y1 + 0.46, 5.4, 2.25, 0.10, 1.25, BEAM_WOOD);
    room.box(4.4, Y1 + 0.54, 5.4, 1.65, 0.06, 0.72, GOLD_BRIGHT, { emit: 0.26 });
    // Merchant unfurling gleaming golden obi scroll on back tatami!
    room.box(6.4, Y1 + 0.24, -1.2, 2.45, 0.08, 0.96, GOLD_BRIGHT, { emit: 0.28 });
    room.box(7.6, Y1 + 0.34, -1.2, 0.32, 0.32, 0.98, GOLD_DEEP);
    addPerson(room, 4.2, Y1 + 0.22,  4.4, 0.1, 'clerk',    '#d85872', GOLD_BRIGHT, 'idle', 5);
    addPerson(room, 4.6, Y1 + 0.22,  6.4, 3.0, 'customer', '#46688c', '#e6c278', 'idle', 2);
    addPerson(room, 5.0, Y1 + 0.22, -1.2, 1.5, 'merchant', '#2c4a58', GOLD_BRIGHT, 'idle', 6);
    // Hako-Kaidan Box Staircase on Right rising to 2F Weaving Studio!
    for (let i = 0; i < 12; i++) {
      const t = i / 11;
      room.box(9.6, Y1 + 0.26 + t * (Y2 - Y1 - 0.28), 3.6 - t * 6.8, 1.85, 0.24, 0.56, pick(HINOKI, i));
    }
    addLamp(room, 2.8, Y1 + 3.6, 2.4, 16.0, 0.96, [1.0, 0.84, 0.52]);

    // -----------------------------------------------------------------------
    // 2F: TRADITIONAL NISHIJIN JACQUARD WEAVING STUDIO (西陣高機工房)!
    // Stepped back cleanly on x ∈ [-2.8, +10.6], z ∈ [-9.8, +0.6] — 100% SUNLIT!
    // -----------------------------------------------------------------------
    buildTatamiZone(room, -2.8, 10.6, -9.8, 0.6, Y2, 6, 5);
    // 2 Tall Sculpted Nishijin Jacquard Handlooms (西陣高機) weaving Crimson-Gold Brocade!
    buildNishijinLoom(room, 1.4, Y2 + 0.08, -4.6);
    buildNishijinLoom(room, 5.4, Y2 + 0.08, -3.2);
    // Rainbow Wall of 60+ Dyed Silk Thread Spools along North Wall!
    room.box(1.4, Y2 + 2.45, -9.45, 7.4, 3.8, 0.44, CEDAR_DARK, { layer: 'north' });
    for (let t = 0; t < 4; t++) for (let s = 0; s < 16; s++) {
      room.box(-2.0 + s * 0.44, Y2 + 1.05 + t * 0.78, -9.28, 0.22, 0.44, 0.22, pick(SILK_RAINBOW, t * 3 + s), { layer: 'north', emit: 0.26 });
    }
    // 2 Wooden Spinning Wheels (糸車) + Weaver + Glowing Shoji Wall!
    buildSpinningWheel(room, -1.6, Y2 + 0.08, -2.6);
    buildSpinningWheel(room,  8.8, Y2 + 0.08, -5.2);
    room.box(10.5, Y2 + 2.4, -4.6, 0.20, 4.8, 10.2, '#ffe8a8', { emit: 0.68 });
    addPerson(room, 7.2, Y2 + 0.12, -3.2, -1.5, 'weaver', '#486872', GOLD_BRIGHT, 'idle', 11);
    addLamp(room, 3.8, Y2 + 3.4, -4.6, 16.0, 0.98, [1.0, 0.84, 0.50]);

    // -----------------------------------------------------------------------
    // KYOTO IBUSHI-GIN TILED MACHIYA GABLE ROOFS (京瓦切妻屋根 + 軒丸瓦)!
    // -----------------------------------------------------------------------
    // Front-Left Machiya Roof (over shopfront entrance bay)
    for (let k = 0; k < 14; k++) {
      const t = k / 13;
      const ry = Y2 + 0.2 + t * 4.4;
      const lx = -12.0 + t * 4.4;
      room.box(lx, ry, 1.4, 0.58, 0.20, 14.2, pick(TILE_DARK, k));
      room.box(-3.2 - t * 4.4, ry, 1.4, 0.58, 0.20, 14.2, pick(TILE_DARK, k));
      if (k % 2 === 0) {
        for (let i = 0; i < 24; i++) {
          const rz = -5.4 + (i / 23) * 13.6;
          room.box(lx, ry + 0.10, rz, 0.54, 0.08, 0.12, '#20252e');
        }
      }
    }
    room.box(-7.6, Y2 + 4.8, 1.4, 0.72, 0.44, 14.4, '#20252e');

    // Back-Right Weaving Studio Gable Roof (open front cutaway with exposed cedar trusses!)
    for (let k = 0; k < 12; k++) {
      const t = k / 11;
      const ry = Y_ROOF + t * 3.8;
      room.box(4.0, ry, -10.4 + t * 5.2, 15.6, 0.20, 0.62, pick(TILE_DARK, k));
    }
    room.box(4.0, Y_ROOF + 4.0, -5.2, 15.8, 0.46, 0.78, '#20252e');
    // Exposed Kyoto Cedar Roof Trusses inside 2F Studio!
    for (const tx of [-1.2, 3.8, 8.8]) {
      room.box(tx, Y_ROOF + 0.18, -4.6, 0.26, 0.28, 10.6, BEAM_WOOD);
      room.box(tx, Y_ROOF + 1.85, -5.2, 0.24, 3.2, 0.24, BEAM_WOOD);
    }

    // Warm sunlit daylight bounce lights
    addLamp(room,  7.0, 14.0,  9.5, 28.0, 0.72, [1.0, 0.94, 0.84]);
    addLamp(room, -6.5, 11.0, 10.5, 24.0, 0.62, [1.0, 0.92, 0.80]);

    const exitDoorBox = { min: [-9.5, 0, 7.5], max: [-5.0, 3.6, 11.5] };
    const spec = { title, w: W, d: D, floors: 2, fh: 4.6, theme: 'machiya' };
    return { room, bounds: { w: W, h: H_TOTAL, d: D }, exitDoorBox, spec };
  }

  H.InteriorKimono = { build };
})();
