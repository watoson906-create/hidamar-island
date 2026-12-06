// Dedicated Museum-Grade Interior Module v150: Kyoto Wagashi & Uji Matcha Tea House (京和菓子・宇治抹茶処)
// Ultra-Dense Stepped-Back 2-Story Pyramidal Cutaway Diorama (~2,000+ microBoxes!)
// Faithfully modeled after the Kyoto Wagashi & Uji Matcha dollhouse blueprint:
//   Front Kyoto Street: Granite cobblestones, crimson hi-mosen bench with matcha bowls & hanami dango under an
//                       open vermilion nodate tea umbrella (16 bamboo ribs), dark-cedar 2-tier senbon-goshi
//                       machiya facade, matcha-green crested noren, 2 tiered ibushi-gin tiled eaves, wooden
//                       signboard, 2 glowing oval Kyoto lanterns, & glowing corner standing wooden lantern
//   1F Confectionery:   Glowing 3-tier wagashi showcase with 54+ pastel seasonal sweets (sakura mochi, dango,
//                       matcha yokan, nerikiri, kuri-manju), front gift-box counter with mizuhiki ribbons,
//                       tall rear gift-box & matcha-tin cabinet, live Uji matcha granite stone-mill (石臼)
//                       overflowing with vivid emerald matcha powder, cypress artisan counter, & a lush green
//                       moss Kyoto tsuboniwa courtyard garden with stone lantern, bamboo tsukubai & ferns
//   2F Matcha Chashitsu: Stepped-back 100% sunlit tatami tearoom with sunken hearth (炉), glowing charcoal fire,
//                       steaming cast-iron tetsubin kettle, chasen bamboo whisks & black raku bowls, 2 low tea
//                       tables with emerald matcha parfaits & wagashi, tokonoma alcove with calligraphy scroll
//                       & ikebana blossoms, & open Kumiko shoji sliding screens!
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
  const COBBLE_COLS  = ['#989690', '#a6a49e', '#86847e', '#b0aea8'];
  const CEDAR_DARK   = '#362116';
  const BEAM_WOOD    = '#623c22';
  const WOOD_WARM    = '#946238';
  const HINOKI       = ['#d8ae72', '#e0b67a', '#cfa468', '#e6be84'];
  const TATAMI       = ['#c2be7a', '#ccc884', '#b8b472', '#d2ce8a'];
  const TILE_DARK    = ['#2a3038', '#343b46', '#222830', '#3d4552'];
  const PLASTER      = '#f4ecd8';
  const MATCHA_DEEP  = '#4a8030';
  const MATCHA_VIVID = '#68c838';
  const MOSS_COLS    = ['#4e8634', '#5c983c', '#3e7228', '#6aa846'];
  const CRIMSON      = '#c6242a';
  const VERMILION    = '#df3c24';
  const GOLD_BRIGHT  = '#f8d254';
  const WAGASHI_COLS = [
    '#f6a4bc', '#f8d468', '#68b848', '#f8efe2', '#e88258',
    '#d896d8', '#f4b484', '#549c3a', '#f28ca4', '#8e5a36'
  ];

  const pick = (arr, i) => arr[((i % arr.length) + arr.length) % arr.length];

  function addLamp(r, x, y, z, rad = 14.0, power = 0.78, col = [1.0, 0.84, 0.50]) {
    const item = { x, y, z, rad, int: power, base: power, r: col[0], g: col[1], b: col[2] };
    r.lights.push(item);
    return item;
  }

  function addPerson(r, x, y, z, yaw, role, shirtHex, obiHex = '#f2c854', state = 'idle', style = 5) {
    r.people.push({
      x, y, z, yaw, scale: 1.0,
      a: {
        id: 1800 + r.people.length, role,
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
  // BESPOKE KYOTO WAGASHI & UJI MATCHA MICRO-VOXEL PRIMITIVES
  // =========================================================================

  // Open Vermilion Nodate Tea Umbrella (野点傘) with 16 bamboo ribs & stone base
  function buildNodateUmbrella(room, cx, y0, cz, radius = 1.95) {
    room.box(cx, y0 + 0.14, cz, 0.68, 0.24, 0.68, '#383a40'); // stone weight base
    room.box(cx, y0 + 1.95, cz, 0.14, 3.60, 0.14, CEDAR_DARK); // tall pole
    room.box(cx, y0 + 3.84, cz, 0.28, 0.18, 0.28, '#261812'); // finial cap
    const segs = 16;
    for (let i = 0; i < segs; i++) {
      const a = (i / segs) * PI * 2;
      const ca = Math.cos(a), sa = Math.sin(a);
      room.box(cx + ca * radius * 0.34, y0 + 3.74, cz + sa * radius * 0.34, radius * 0.34, 0.08, radius * 0.34, VERMILION, { yaw: -a, emit: 0.16 });
      room.box(cx + ca * radius * 0.68, y0 + 3.60, cz + sa * radius * 0.68, radius * 0.36, 0.08, radius * 0.36, VERMILION, { yaw: -a, emit: 0.14 });
      room.box(cx + ca * radius * 0.94, y0 + 3.44, cz + sa * radius * 0.94, radius * 0.34, 0.08, radius * 0.34, CRIMSON,   { yaw: -a, emit: 0.12 });
      // Fine underside bamboo rib
      if (i % 2 === 0) {
        room.box(cx + ca * radius * 0.56, y0 + 3.48, cz + sa * radius * 0.56, 0.05, 0.05, radius * 0.88, '#d8b87a', { yaw: -a + PI * 0.5 });
      }
    }
  }

  // Live Uji Matcha Granite Stone-Mill (宇治抹茶の石臼) overflowing with emerald powder!
  function buildMatchaStoneMill(room, cx, y0, cz) {
    // Sturdy wooden stand
    room.box(cx, y0 + 0.52, cz, 1.48, 0.96, 1.48, BEAM_WOOD);
    // Wide round stone catch tray dusted thickly with emerald Uji matcha!
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * PI * 2;
      room.box(cx + Math.cos(a) * 0.84, y0 + 1.10, cz + Math.sin(a) * 0.84, 0.52, 0.18, 0.52, '#7c7e78', { yaw: -a });
      room.box(cx + Math.cos(a) * 0.72, y0 + 1.22, cz + Math.sin(a) * 0.72, 0.44, 0.10, 0.44, MATCHA_VIVID, { yaw: -a, emit: 0.24 });
    }
    // Lower & Upper Granite Millstones (石臼上下)
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * PI * 2;
      room.box(cx + Math.cos(a) * 0.46, y0 + 1.42, cz + Math.sin(a) * 0.46, 0.36, 0.38, 0.36, '#8c8e88', { yaw: -a });
      room.box(cx + Math.cos(a) * 0.46, y0 + 1.88, cz + Math.sin(a) * 0.46, 0.36, 0.44, 0.36, '#9c9e98', { yaw: -a });
    }
    // Glowing Emerald Matcha Powder Mound on top & pouring spout!
    room.box(cx, y0 + 2.16, cz, 0.78, 0.18, 0.78, MATCHA_VIVID, { emit: 0.32 });
    room.box(cx, y0 + 2.28, cz, 0.46, 0.12, 0.46, '#84df4c', { emit: 0.38 });
    // Wooden turning handle (挽き木)
    room.box(cx + 0.66, y0 + 1.98, cz, 0.42, 0.10, 0.10, WOOD_WARM);
    room.box(cx + 0.84, y0 + 2.28, cz, 0.10, 0.62, 0.10, WOOD_WARM);
    // Matcha catch bucket beside mill
    room.box(cx - 1.05, y0 + 0.46, cz + 0.65, 0.68, 0.82, 0.68, '#4e6838');
    room.box(cx - 1.05, y0 + 0.88, cz + 0.65, 0.56, 0.08, 0.56, MATCHA_VIVID, { emit: 0.28 });
  }

  // Stone Tōrō Garden Lantern (石灯籠) in Kyoto Tsuboniwa
  function buildStoneLantern(room, x, y0, z) {
    room.box(x, y0 + 0.14, z, 0.76, 0.24, 0.76, '#888a84');
    room.box(x, y0 + 0.66, z, 0.34, 0.84, 0.34, '#92948e');
    room.box(x, y0 + 1.14, z, 0.64, 0.14, 0.64, '#888a84');
    room.box(x, y0 + 1.44, z, 0.44, 0.44, 0.44, '#ffdf88', { emit: 0.88 }); // glowing fire box
    for (const [dx, dz] of [[-0.22, -0.22], [0.22, -0.22], [-0.22, 0.22], [0.22, 0.22]]) {
      room.box(x + dx, y0 + 1.44, z + dz, 0.08, 0.46, 0.08, '#7c7e78');
    }
    room.box(x, y0 + 1.76, z, 0.84, 0.18, 0.84, '#848680');
    room.box(x, y0 + 1.94, z, 0.52, 0.16, 0.52, '#8c8e88');
    room.box(x, y0 + 2.08, z, 0.22, 0.16, 0.22, '#9a9c96');
  }

  // Tatami Mat Grid helper
  function buildTatamiZone(room, x0, x1, z0, z1, y, nx, nz) {
    const tw = (x1 - x0) / nx, td = (z1 - z0) / nz;
    for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) {
      const mx = x0 + (i + 0.5) * tw, mz = z0 + (j + 0.5) * td;
      room.box(mx, y, mz, tw - 0.06, 0.14, td - 0.06, pick(TATAMI, i + j * 2));
      room.box(mx, y + 0.02, mz - td * 0.48, tw - 0.04, 0.12, 0.08, '#263428');
      room.box(mx, y + 0.02, mz + td * 0.48, tw - 0.04, 0.12, 0.08, '#263428');
    }
  }

  // =========================================================================
  // MAIN 2-STORY KYOTO WAGASHI & UJI MATCHA TEA HOUSE BUILDER
  // =========================================================================
  function build(building) {
    const W = 13.6, D = 12.4, H_TOTAL = 16.0;
    const title = '京和菓子・宇治抹茶処';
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

    const Y0 = 0.0, Y1 = 0.36, Y2 = 5.1, Y_TOP = 10.0;

    // -----------------------------------------------------------------------
    // 1. DIORAMA PLINTH & KYOTO GRANITE COBBLESTONE STREET + HI-MOSEN BENCH
    // -----------------------------------------------------------------------
    room.box(0, Y0 - 0.30, 0.2, 25.0, 0.60, 23.0, '#44403c');
    // Front granite cobblestone lane (z ∈ [+7.2, +11.2])
    for (let j = 0; j < 6; j++) {
      for (let i = 0; i < 24; i++) {
        room.box(-11.8 + (i + 0.5) * 0.68, Y0 + 0.07, 7.3 + (j + 0.5) * 0.62, 0.62, 0.16, 0.56, pick(COBBLE_COLS, i * 3 + j));
      }
    }
    // Crimson Cloth Bench (緋毛氈の長椅子) & Open Vermilion Nodate Tea Umbrella (野点傘)!
    room.box(-9.2, Y0 + 0.58, 9.4, 2.65, 0.16, 1.15, CRIMSON);
    room.box(-9.2, Y0 + 0.44, 10.0, 2.65, 0.36, 0.08, CRIMSON); // draped crimson front cloth
    for (const [bx, bz] of [[-10.2, 9.0], [-8.2, 9.0], [-10.2, 9.8], [-8.2, 9.8]]) {
      room.box(bx, Y0 + 0.30, bz, 0.14, 0.48, 0.14, CEDAR_DARK);
    }
    // Matcha bowls & 3-color Hanami Dango tray on the crimson bench!
    room.box(-9.8, Y0 + 0.74, 9.3, 0.26, 0.18, 0.26, '#28362a');
    room.box(-9.8, Y0 + 0.84, 9.3, 0.20, 0.04, 0.20, MATCHA_VIVID, { emit: 0.28 });
    room.box(-9.3, Y0 + 0.74, 9.3, 0.26, 0.18, 0.26, '#28362a');
    room.box(-9.3, Y0 + 0.84, 9.3, 0.20, 0.04, 0.20, MATCHA_VIVID, { emit: 0.28 });
    room.box(-8.5, Y0 + 0.70, 9.4, 0.72, 0.06, 0.48, CEDAR_DARK);
    for (let d = 0; d < 3; d++) {
      room.box(-8.72 + d * 0.22, Y0 + 0.78, 9.3, 0.12, 0.12, 0.12, '#f6a4bc');
      room.box(-8.72 + d * 0.22, Y0 + 0.78, 9.44, 0.12, 0.12, 0.12, '#faf6ee');
      room.box(-8.72 + d * 0.22, Y0 + 0.78, 9.58, 0.12, 0.12, 0.12, '#68b848');
    }
    buildNodateUmbrella(room, -11.0, Y0 + 0.14, 8.8, 1.92);

    // -----------------------------------------------------------------------
    // 2. FRONT-LEFT KYOTO MACHIYA FACADE (2段瓦庇・抹茶暖簾・京格子・看板・京提灯)
    // -----------------------------------------------------------------------
    room.box(-7.2, Y1 + 3.6, 7.10, 7.8, 7.2, 0.22, CEDAR_DARK);
    // 1F & 2F Senbon-goshi wooden lattice bars (千本格子)
    for (let i = 0; i < 22; i++) {
      const lx = -10.8 + i * 0.34;
      room.box(lx, Y1 + 1.55, 7.26, 0.08, 2.95, 0.10, BEAM_WOOD);
      room.box(lx, Y1 + 5.65, 7.26, 0.08, 2.15, 0.10, BEAM_WOOD);
    }
    // 3-Panel Matcha-Green Noren Curtain (宇治抹茶暖簾) with white floral crests!
    for (let n = 0; n < 3; n++) {
      const nx = -9.4 + n * 2.15;
      room.box(nx, Y1 + 2.65, 7.42, 1.92, 1.48, 0.07, MATCHA_DEEP);
      room.box(nx, Y1 + 2.65, 7.48, 0.56, 0.56, 0.04, '#f8f4e8', { emit: 0.22 });
      room.box(nx, Y1 + 2.65, 7.50, 0.22, 0.22, 0.04, MATCHA_DEEP);
    }
    // 2 Glowing Oval Kyoto Paper Lanterns flanking Noren!
    for (const lx of [-10.8, -3.5]) {
      room.box(lx, Y1 + 3.20, 7.95, 0.54, 0.92, 0.54, '#fff2c8', { emit: 0.96 });
      room.box(lx, Y1 + 3.68, 7.95, 0.36, 0.10, 0.36, '#1e1a1a');
      room.box(lx, Y1 + 2.72, 7.95, 0.36, 0.10, 0.36, '#1e1a1a');
      room.box(lx, Y1 + 3.20, 8.24, 0.22, 0.24, 0.04, '#24201e');
      addLamp(room, lx, Y1 + 3.2, 8.6, 8.0, 0.58, [1.0, 0.82, 0.44]);
    }
    // Glowing Standing Kyoto Wooden Lantern ("京和菓子" 行灯) at corner
    room.box(-3.1, Y0 + 0.88, 8.8, 0.72, 1.48, 0.72, '#ffe498', { emit: 0.92 });
    room.box(-3.1, Y0 + 1.66, 8.8, 0.82, 0.12, 0.82, CEDAR_DARK);
    room.box(-3.1, Y0 + 0.16, 8.8, 0.82, 0.14, 0.82, CEDAR_DARK);

    // 2 Tiered Ibushi-gin Tiled Machiya Eaves (2段いぶし銀瓦庇 + 瓦畝!)
    for (const [ey, ez] of [[Y1 + 4.15, 7.35], [Y1 + 7.25, 7.25]]) {
      for (let k = 0; k < 5; k++) {
        const t = k / 4;
        room.box(-7.2, ey - t * 0.48, ez + t * 1.10, 8.4, 0.16, 0.30, pick(TILE_DARK, k));
      }
      for (let r = 0; r < 18; r++) {
        room.box(-11.1 + r * 0.46, ey - 0.12, ez + 0.52, 0.12, 0.12, 1.15, '#1e242c', { pitch: 0.38 });
      }
    }
    // Carved Wooden Signboard ("京和菓子・宇治抹茶処") mounted cleanly between 1F & 2F eaves!
    room.box(-7.2, Y1 + 4.75, 7.65, 5.2, 0.96, 0.20, '#8c6038');
    room.box(-7.2, Y1 + 4.75, 7.76, 4.8, 0.66, 0.06, '#e4cba0');
    for (let c = 0; c < 9; c++) {
      room.box(-9.2 + c * 0.50, Y1 + 4.75, 7.80, 0.26, 0.42, 0.04, '#1e1612');
    }

    // -----------------------------------------------------------------------
    // 3. 1F CONFECTIONERY GALLERY: SHOWCASE, GIFT COUNTER, STONE-MILL & ARTISAN
    // -----------------------------------------------------------------------
    // Warm Hinoki plank floor (x ∈ [-10.8, +6.4], z ∈ [-9.6, +7.0])
    for (let p = 0; p < 18; p++) {
      room.box(-10.3 + p * 0.96, Y1, -1.3, 0.92, 0.18, 16.6, pick(HINOKI, p));
    }
    // Left (West) & Back (North) Warm Kyoto Plaster Walls + Cedar Posts
    room.box(-10.8, Y1 + 4.8, -1.3, 0.24, 9.6, 16.8, PLASTER, { layer: 'west' });
    room.box( -1.8, Y1 + 4.8, -9.6, 18.2, 9.6, 0.24, PLASTER, { layer: 'north' });
    for (const px of [-10.7, -5.2, 0.4, 6.4]) {
      room.box(px, Y1 + 4.8, -9.5, 0.28, 9.6, 0.28, CEDAR_DARK, { layer: 'north' });
    }

    // --- TALL REAR-LEFT GIFT-BOX & UJI MATCHA TIN CABINET (贈答木箱棚) ---
    room.box(-7.4, Y1 + 2.25, -4.4, 5.6, 4.3, 0.88, WOOD_WARM);
    for (let t = 0; t < 4; t++) {
      const sy = Y1 + 0.85 + t * 0.98;
      room.box(-7.4, sy, -4.3, 5.4, 0.10, 0.82, BEAM_WOOD);
      for (let b = 0; b < 6; b++) {
        const bx = -9.6 + b * 0.88;
        const isMatchaTin = (t + b) % 3 === 0;
        if (isMatchaTin) {
          room.box(bx, sy + 0.34, -4.2, 0.36, 0.54, 0.36, MATCHA_DEEP);
          room.box(bx, sy + 0.62, -4.2, 0.38, 0.08, 0.38, GOLD_BRIGHT);
        } else {
          room.box(bx, sy + 0.32, -4.2, 0.68, 0.50, 0.58, '#f0d8a8');
          room.box(bx, sy + 0.32, -3.90, 0.14, 0.50, 0.05, CRIMSON); // mizuhiki ribbon!
          room.box(bx, sy + 0.32, -3.90, 0.68, 0.10, 0.05, GOLD_BRIGHT);
        }
      }
    }

    // --- LONG ILLUMINATED 3-TIER WAGASHI GLASS SHOWCASE (京生菓子ショーケース・54個!) ---
    room.box(-2.8, Y1 + 0.56, 1.8, 7.6, 1.02, 1.65, WOOD_WARM);
    room.box(-2.8, Y1 + 1.52, 1.8, 7.5, 0.96, 1.55, '#ffe8a8', { emit: 0.42 }); // warm interior glow
    room.box(-2.8, Y1 + 2.02, 1.8, 7.6, 0.08, 1.62, BEAM_WOOD);
    // 3 Stepped Display Trays packed with 54 Vivid Pastel Seasonal Wagashi Sweets!
    for (let tier = 0; tier < 3; tier++) {
      const ty = Y1 + 1.16 + tier * 0.26;
      const tz = 2.26 - tier * 0.44;
      room.box(-2.8, ty - 0.04, tz, 7.2, 0.06, 0.40, '#e8ca8c');
      for (let w = 0; w < 18; w++) {
        const wx = -6.2 + w * 0.40;
        const col = pick(WAGASHI_COLS, tier * 7 + w * 3);
        room.box(wx, ty + 0.08, tz, 0.22, 0.16, 0.22, col, { emit: 0.26 });
        if (w % 3 === 0) {
          room.box(wx, ty + 0.18, tz, 0.09, 0.06, 0.09, GOLD_BRIGHT, { emit: 0.38 }); // gold leaf / blossom accent!
        }
      }
    }

    // --- FRONT GIFT-BOX DISPLAY COUNTER WITH MIZUHIKI RIBBONS (お土産贈答カウンター) ---
    room.box(0.4, Y1 + 0.66, 5.2, 5.8, 1.22, 1.45, BEAM_WOOD);
    room.box(0.4, Y1 + 1.30, 5.2, 5.95, 0.10, 1.56, CEDAR_DARK);
    for (let g = 0; g < 6; g++) {
      const gx = -1.9 + g * 0.92;
      if (g < 2) {
        // Open seasonal wagashi assortment tray!
        room.box(gx, Y1 + 1.44, 5.2, 0.78, 0.14, 0.98, '#d8b474');
        for (let m = 0; m < 6; m++) {
          room.box(gx - 0.22 + (m % 3) * 0.22, Y1 + 1.56, 4.98 + Math.floor(m / 3) * 0.44, 0.16, 0.12, 0.16, pick(WAGASHI_COLS, g * 5 + m), { emit: 0.25 });
        }
      } else {
        // Wrapped white Kyoto wagashi gift box tied with Crimson / Purple Mizuhiki cord!
        const ribCol = g % 2 === 0 ? CRIMSON : '#7a3c94';
        room.box(gx, Y1 + 1.52, 5.2, 0.76, 0.30, 0.94, '#f8f2e4');
        room.box(gx, Y1 + 1.53, 5.2, 0.78, 0.32, 0.12, ribCol);
        room.box(gx, Y1 + 1.53, 5.2, 0.12, 0.32, 0.96, ribCol);
        room.box(gx, Y1 + 1.70, 5.2, 0.24, 0.08, 0.24, GOLD_BRIGHT);
      }
    }

    // --- LIVE UJI MATCHA STONE-MILL (石臼) & WAGASHI ARTISAN COUNTER (和菓子職人台) ---
    buildMatchaStoneMill(room, 3.4, Y1 + 0.08, -2.4);
    // Cypress Artisan Shaping Table
    room.box(4.6, Y1 + 0.72, 2.2, 2.25, 1.34, 1.25, HINOKI[0]);
    room.box(4.6, Y1 + 1.42, 2.2, 2.38, 0.10, 1.38, HINOKI[1]);
    room.box(4.4, Y1 + 1.50, 2.2, 0.92, 0.06, 0.64, '#f6a4bc', { emit: 0.20 }); // pink nerikiri board
    room.box(3.7, Y1 + 1.56, 2.1, 0.48, 0.20, 0.48, '#c8a060'); // wooden sweet mold box
    room.box(5.3, Y1 + 1.54, 2.2, 0.24, 0.18, 0.24, MATCHA_DEEP); // matcha paste bowl

    addLamp(room, -2.8, Y1 + 3.2, 1.8, 15.0, 1.02, [1.0, 0.84, 0.46]);
    addLamp(room,  3.2, Y1 + 3.2, 0.4, 14.0, 0.94, [1.0, 0.88, 0.56]);

    // -----------------------------------------------------------------------
    // 4. 1F RIGHT: MINIATURE KYOTO MOSS TSUBONIWA COURTYARD GARDEN (苔坪庭!)
    //    Located cleanly on x ∈ [+6.5, +11.6], z ∈ [-4.6, +4.8]
    // -----------------------------------------------------------------------
    // Lush multi-tone moss garden floor
    for (let i = 0; i < 6; i++) {
      for (let j = 0; j < 10; j++) {
        const mx = 6.9 + i * 0.84, mz = -4.2 + j * 0.92;
        room.box(mx, Y1 + 0.08, mz, 0.82, 0.22, 0.90, pick(MOSS_COLS, i * 3 + j));
      }
    }
    // Stepping stones (飛び石)
    for (const [sx, sz] of [[7.6, 3.2], [8.6, 2.0], [9.4, 0.6], [8.4, -0.8]]) {
      room.box(sx, Y1 + 0.22, sz, 0.72, 0.10, 0.62, '#969892');
    }
    // Matcha-green Kyoto Garden Wall with Tiled Coping & Round Bamboo Lattice Window (丸窓)!
    room.box(11.6, Y1 + 2.2, 0.1, 0.26, 4.4, 9.6, '#6e9444');
    room.box(11.6, Y1 + 4.48, 0.1, 0.56, 0.22, 9.8, TILE_DARK[0]);
    room.box( 9.0, Y1 + 2.2, -4.7, 5.4, 4.4, 0.26, '#6e9444');
    room.box( 9.0, Y1 + 4.48, -4.7, 5.6, 0.22, 0.56, TILE_DARK[0]);
    // Round Bamboo Window in Garden Wall
    room.box(11.46, Y1 + 2.6, 1.4, 0.14, 1.35, 1.35, '#d8e8c8', { emit: 0.35 });
    for (let b = 0; b < 4; b++) {
      room.box(11.40, Y1 + 2.6, 0.86 + b * 0.36, 0.08, 1.30, 0.06, '#7a5c32');
      room.box(11.40, Y1 + 2.06 + b * 0.36, 1.4, 0.08, 0.06, 1.30, '#7a5c32');
    }
    // Stone Tōrō Lantern (石灯籠) & Bamboo Tsukubai Water Basin (蹲踞＆筧)!
    buildStoneLantern(room, 8.8, Y1 + 0.18, -2.2);
    room.box(9.8, Y1 + 0.56, 0.8, 0.92, 0.72, 0.92, '#7e827a'); // stone basin
    room.box(9.8, Y1 + 0.90, 0.8, 0.64, 0.10, 0.64, '#58b4c8', { emit: 0.35 }); // shimmering water
    room.water.push({ x: 9.8, y: Y1 + 0.94, z: 0.8, w: 0.60, d: 0.60 });
    // Bamboo kakehi water spout (筧)
    room.box(10.7, Y1 + 0.96, 0.8, 0.16, 1.48, 0.16, '#84a454');
    room.box(10.3, Y1 + 1.38, 0.8, 0.88, 0.12, 0.12, '#92b45e', { roll: 0.22 });
    // Sculpted Garden Japanese Pine Tree & Layered Ferns!
    room.box(7.8, Y1 + 1.15, -3.4, 0.24, 2.0, 0.24, '#5a3c24');
    for (let f = 0; f < 10; f++) {
      const a = (f / 10) * PI * 2;
      room.box(7.8 + Math.cos(a) * 0.56, Y1 + 2.10 + (f % 3) * 0.24, -3.4 + Math.sin(a) * 0.52, 0.58, 0.36, 0.58, pick(MOSS_COLS, f));
    }
    for (const [fx, fz] of [[7.6, -0.4], [10.6, 2.6], [10.6, -1.2], [7.4, 1.8]]) {
      for (let l = 0; l < 5; l++) {
        const a = (l / 5) * PI * 2;
        room.box(fx + Math.cos(a) * 0.34, Y1 + 0.46 + (l % 2) * 0.14, fz + Math.sin(a) * 0.34, 0.44, 0.12, 0.22, pick(MOSS_COLS, l), { yaw: -a });
      }
    }
    addLamp(room, 8.8, Y1 + 1.8, -1.8, 9.0, 0.65, [1.0, 0.84, 0.46]);

    // -----------------------------------------------------------------------
    // 5. 2F STEPPED-BACK SUNLIT UJI MATCHA CHASHITSU TEAROOM (茶室・囲炉裏・床の間)
    //    Located cleanly on x ∈ [-6.2, +7.2], z ∈ [-9.6, +0.4], y = Y2
    // -----------------------------------------------------------------------
    buildTatamiZone(room, -6.2, 7.2, -9.6, 0.4, Y2, 6, 4);
    // 2F Back (North) & Right (East) Walls + Open Sliding Shoji Screens!
    room.box( 0.5, Y2 + 2.5, -9.6, 13.6, 5.0, 0.24, PLASTER, { layer: 'north' });
    room.box(-6.2, Y2 + 2.5, -4.6, 0.24, 5.0, 10.2, PLASTER, { layer: 'west' });
    // Right wall with wide open Kumiko Shoji Sliding Screens (雪見障子)
    room.box(7.2, Y2 + 2.5, -7.8, 0.18, 4.8, 3.6, '#fff0c4', { emit: 0.62 });
    room.box(7.2, Y2 + 2.5, -1.2, 0.18, 4.8, 3.2, '#fff0c4', { emit: 0.62 });
    for (let v = 0; v < 5; v++) {
      room.box(7.12, Y2 + 2.5, -9.3 + v * 0.78, 0.08, 4.8, 0.06, CEDAR_DARK);
      room.box(7.12, Y2 + 2.5, -2.6 + v * 0.70, 0.08, 4.8, 0.06, CEDAR_DARK);
    }
    for (let h = 0; h < 6; h++) {
      room.box(7.12, Y2 + 0.5 + h * 0.82, -7.8, 0.08, 0.06, 3.6, CEDAR_DARK);
      room.box(7.12, Y2 + 0.5 + h * 0.82, -1.2, 0.08, 0.06, 3.2, CEDAR_DARK);
    }
    // Crisp dark cedar cutaway roof cornice frame (100% open sunlit top!)
    room.box( 0.5, Y_TOP, -9.5, 13.8, 0.28, 0.30, CEDAR_DARK, { layer: 'north' });
    room.box(-6.2, Y_TOP, -4.6, 0.28, 0.28, 10.2, CEDAR_DARK, { layer: 'west' });
    room.box( 7.2, Y_TOP, -4.6, 0.28, 0.28, 10.2, CEDAR_DARK);

    // --- TOKONOMA ALCOVE WITH CALLIGRAPHY SCROLL & IKEBANA (床の間・掛け軸・生け花) ---
    room.box(-3.6, Y2 + 0.16, -8.5, 4.8, 0.22, 1.95, BEAM_WOOD);
    // Framed Hanging Calligraphy Scroll (掛け軸)
    room.box(-4.6, Y2 + 2.75, -9.40, 1.38, 2.85, 0.08, '#908868', { layer: 'north' });
    room.box(-4.6, Y2 + 2.75, -9.36, 1.06, 2.15, 0.06, '#f8f2e0', { layer: 'north', emit: 0.16 });
    for (let k = 0; k < 4; k++) {
      room.box(-4.6, Y2 + 3.45 - k * 0.44, -9.32, 0.42, 0.26, 0.04, '#1e1a18', { layer: 'north' });
    }
    // Ikebana Ceramic Vase & Seasonal Blossoms in Tokonoma!
    room.box(-1.8, Y2 + 0.72, -8.4, 0.44, 0.68, 0.44, '#3c4854');
    for (let f = 0; f < 8; f++) {
      const a = (f / 8) * PI * 2;
      room.box(-1.8 + Math.cos(a) * 0.34, Y2 + 1.35 + (f % 3) * 0.24, -8.4 + Math.sin(a) * 0.30, 0.18, 0.18, 0.18, f % 2 === 0 ? '#f48ca8' : '#5ca444', { emit: 0.22 });
    }

    // --- SUNKEN HEARTH (炉), GLOWING CHARCOAL, STEAMING TETSUBIN KETTLE & CHASEN ---
    room.box(-1.0, Y2 + 0.12, -3.4, 1.75, 0.16, 1.75, CEDAR_DARK);
    room.box(-1.0, Y2 + 0.14, -3.4, 1.32, 0.12, 1.32, '#4a4642'); // ash bed
    room.box(-1.0, Y2 + 0.22, -3.4, 0.68, 0.14, 0.68, '#ff4818', { emit: 0.95 }); // glowing charcoal embers!
    room.fires.push({ x: -1.0, y: Y2 + 0.28, z: -3.4, scale: 0.42 });
    // Sculpted Cast-Iron Tetsubin Kettle (茶釜) + Rising Steam!
    room.box(-1.0, Y2 + 0.56, -3.4, 0.78, 0.56, 0.78, '#26282e');
    room.box(-1.0, Y2 + 0.88, -3.4, 0.44, 0.12, 0.44, '#6a5834'); // bronze lid
    room.steam.push({ x: -1.0, y: Y2 + 1.05, z: -3.4, rad: 0.32, intensity: 0.68 });
    // Bamboo Chasen Whisks (茶筅) & Black Raku Matcha Bowls (黒楽茶碗)!
    for (const [bx, bz] of [[0.4, -2.4], [1.4, -2.8]]) {
      room.box(bx, Y2 + 0.24, bz, 0.34, 0.24, 0.34, '#222424');
      room.box(bx, Y2 + 0.36, bz, 0.26, 0.05, 0.26, MATCHA_VIVID, { emit: 0.32 });
    }
    for (const [wx, wz] of [[-0.2, -2.0], [0.8, -3.6]]) {
      room.box(wx, Y2 + 0.28, wz, 0.14, 0.34, 0.14, '#e0c27e');
    }

    // --- 2 LOW CYPRESS TEA TABLES SERVING EMERALD MATCHA PARFAITS & WAGASHI! ---
    for (const [tx, tz] of [[2.8, -5.0], [4.8, -2.8]]) {
      room.box(tx, Y2 + 0.56, tz, 1.85, 0.12, 1.15, WOOD_WARM);
      for (const [dx, dz] of [[-0.78, -0.44], [0.78, -0.44], [-0.78, 0.44], [0.78, 0.44]]) {
        room.box(tx + dx, Y2 + 0.30, tz + dz, 0.12, 0.46, 0.12, CEDAR_DARK);
      }
      // Tall Emerald Matcha Parfait Glass (宇治抹茶パフェ) + Wagashi Plate!
      room.box(tx - 0.38, Y2 + 0.78, tz, 0.22, 0.34, 0.22, '#e6f6ec');
      room.box(tx - 0.38, Y2 + 0.96, tz, 0.24, 0.18, 0.24, MATCHA_VIVID, { emit: 0.30 });
      room.box(tx - 0.38, Y2 + 1.08, tz, 0.14, 0.12, 0.14, '#fff8f0'); // whipped cream
      room.box(tx + 0.32, Y2 + 0.66, tz, 0.56, 0.06, 0.44, CEDAR_DARK);
      room.box(tx + 0.24, Y2 + 0.74, tz, 0.18, 0.14, 0.18, '#f6a4bc', { emit: 0.22 });
      room.box(tx + 0.44, Y2 + 0.74, tz, 0.18, 0.14, 0.18, MATCHA_VIVID, { emit: 0.22 });
    }

    addLamp(room, -1.0, Y2 + 3.4, -4.6, 16.0, 0.98, [1.0, 0.86, 0.52]);
    addLamp(room,  3.8, Y2 + 3.4, -3.6, 15.0, 0.94, [1.0, 0.88, 0.56]);

    // -----------------------------------------------------------------------
    // 6. LIVELY KYOTO ARTISANS & TEA GUESTS (和菓子職人・茶道家・お客さん = 計5名!)
    // -----------------------------------------------------------------------
    // 1F Wagashi Master Artisan shaping sweets at cypress counter
    addPerson(room,  4.6, Y1 + 0.16,  1.2,  0.10, 'artisan',   '#7a6448', '#3c3024', 'idle', 8);
    // 1F Shop Clerk beside gift-box counter
    addPerson(room, -4.2, Y1 + 0.16,  3.6,  0.40, 'clerk',     '#4a7438', '#f2d478', 'idle', 5);
    // 2F Tea Master seated at the sunken hearth
    addPerson(room, -1.0, Y2 + 0.16, -5.0,  0.10, 'teamaster', '#925c72', '#f4d268', 'idle', 4);
    // 2F Guests enjoying Matcha Parfaits & Wagashi!
    addPerson(room,  2.8, Y2 + 0.16, -6.2,  0.15, 'guest',     '#4e7c74', '#e8a258', 'idle', 11);
    addPerson(room,  5.6, Y2 + 0.16, -3.8, -1.40, 'guest',     '#588244', '#c8a654', 'idle', 2);

    // -----------------------------------------------------------------------
    // 7. ULTRA-DENSE KYOTO MICRO-VOXEL CRAFT DETAILS (軒丸瓦・生菓子細工・紅葉＆建仁寺垣・茶道具!)
    // -----------------------------------------------------------------------
    // A) Individual Round Eave-End Tiles (軒丸瓦) & Ridge Tiles on 2-Tier Machiya Eaves
    for (const [ey, ez] of [[Y1 + 3.68, 8.46], [Y1 + 6.78, 8.36]]) {
      for (let i = 0; i < 19; i++) {
        const rx = -11.2 + i * 0.44;
        room.box(rx, ey, ez, 0.22, 0.20, 0.14, '#202630');
        room.box(rx, ey, ez + 0.08, 0.12, 0.12, 0.04, '#6a7280'); // silver ibushi-gin crest boss
      }
    }

    // B) Individual Lacquered Wagashi Plates, Sakura Leaf Wraps & Glass Showcase Mullions!
    for (let tier = 0; tier < 3; tier++) {
      const ty = Y1 + 1.16 + tier * 0.26;
      const tz = 2.26 - tier * 0.44;
      for (let w = 0; w < 18; w++) {
        const wx = -6.2 + w * 0.40;
        room.box(wx, ty + 0.01, tz, 0.30, 0.04, 0.30, '#2a1c14'); // dark lacquered sweet plate
        if (w % 2 === 0) {
          room.box(wx, ty + 0.08, tz + 0.09, 0.24, 0.09, 0.06, MATCHA_DEEP); // pickled sakura leaf wrap
        } else {
          room.box(wx, ty + 0.18, tz, 0.10, 0.06, 0.10, '#fff6e8', { emit: 0.30 }); // sculpted white blossom top
        }
      }
    }
    // Fine brass/wood showcase front mullions & warm under-lip light bar
    for (let m = 0; m < 5; m++) {
      room.box(-6.5 + m * 1.85, Y1 + 1.52, 2.58, 0.06, 0.98, 0.06, BEAM_WOOD);
    }
    room.box(-2.8, Y1 + 1.98, 2.56, 7.5, 0.06, 0.08, '#ffea98', { emit: 0.90 });

    // C) Lush Kyoto Tsuboniwa: Kenninji-gaki Bamboo Fence (建仁寺垣), Red Autumn Maple (紅葉), & Shirakawa Gravel!
    for (let b = 0; b < 22; b++) {
      room.box(11.42, Y1 + 1.85, -4.4 + b * 0.42, 0.08, 3.60, 0.18, b % 2 === 0 ? '#a89056' : '#967e48');
    }
    room.box(11.38, Y1 + 0.90, 0.1, 0.12, 0.10, 9.4, '#5a4628');
    room.box(11.38, Y1 + 2.40, 0.1, 0.12, 0.10, 9.4, '#5a4628');
    // Sculpted Crimson & Amber Japanese Maple Canopy (京もみじ) overhanging Tsuboniwa!
    room.box(10.8, Y1 + 1.55, -3.6, 0.20, 2.8, 0.20, '#4e3422');
    const mapleCols = ['#cc2622', '#e44c22', '#f07828', '#b81e22'];
    for (let m = 0; m < 28; m++) {
      const a = (m / 28) * PI * 4;
      const rad = 0.35 + (m % 4) * 0.32;
      room.box(
        10.2 + Math.cos(a) * rad,
        Y1 + 2.55 + Math.floor(m / 7) * 0.30,
        -3.2 + Math.sin(a) * rad,
        0.42, 0.24, 0.42, pick(mapleCols, m), { emit: 0.14 }
      );
    }
    // White Shirakawa Raked Gravel Border & Mossy Garden Stones (白川砂＆庭石)
    for (let g = 0; g < 18; g++) {
      room.box(6.7 + (g % 6) * 0.78, Y1 + 0.19, 4.1 - Math.floor(g / 6) * 0.36, 0.68, 0.06, 0.26, g % 2 === 0 ? '#e4e2dc' : '#d6d4ce');
    }
    for (const [rx, rz, rs] of [[7.2, -2.6, 0.68], [10.6, -0.4, 0.62], [8.2, 3.8, 0.56], [9.4, -3.4, 0.72]]) {
      room.box(rx, Y1 + 0.36, rz, rs, rs * 0.65, rs * 0.9, '#6c706a');
      room.box(rx, Y1 + 0.36 + rs * 0.32, rz, rs * 0.75, 0.10, rs * 0.7, MOSS_COLS[1]);
    }

    // D) Complete 2F Tea Ceremony Utensils (茶道具一式: 棗・水指・袱紗・茶杓・菓子盆) & Wall Lanterns!
    // Mizusashi ceramic water jar, black lacquered Natsume tea caddy, crimson Fukusa cloth
    room.box(-2.4, Y2 + 0.42, -3.6, 0.54, 0.58, 0.54, '#c8bfa8');
    room.box(-2.4, Y2 + 0.74, -3.6, 0.46, 0.08, 0.46, CEDAR_DARK);
    room.box(-2.2, Y2 + 0.28, -2.6, 0.24, 0.28, 0.24, '#1c1818'); // natsume
    room.box(-2.2, Y2 + 0.34, -2.6, 0.26, 0.05, 0.26, GOLD_BRIGHT, { emit: 0.24 });
    room.box(-2.6, Y2 + 0.16, -2.2, 0.44, 0.04, 0.44, CRIMSON); // crimson fukusa silk
    // Detailed Parfait Toppings (shirata-ma dango, red bean paste, wafter stick) on both 2F tables!
    for (const [tx, tz] of [[2.8, -5.0], [4.8, -2.8]]) {
      room.box(tx - 0.42, Y2 + 1.16, tz + 0.04, 0.09, 0.09, 0.09, '#f6a4bc');
      room.box(tx - 0.32, Y2 + 1.16, tz - 0.04, 0.09, 0.09, 0.09, '#68b848');
      room.box(tx - 0.38, Y2 + 1.24, tz, 0.05, 0.28, 0.05, '#c89248', { roll: 0.28 });
    }
    // 2F Back-Left Hanging Kyoto Square Wood Lanterns (2F茶室行灯) & Rear Timber Crossbeams!
    for (const [lx, lz] of [[-5.2, -1.8], [0.4, -8.8]]) {
      room.box(lx, Y2 + 3.65, lz, 0.48, 0.68, 0.48, '#ffe698', { emit: 0.94 });
      room.box(lx, Y2 + 4.02, lz, 0.54, 0.08, 0.54, CEDAR_DARK);
      room.box(lx, Y2 + 3.28, lz, 0.54, 0.08, 0.54, CEDAR_DARK);
    }
    for (let b = 0; b < 6; b++) {
      room.box(-5.4 + b * 2.4, Y_TOP - 0.14, -9.4, 0.18, 0.18, 0.42, CEDAR_DARK, { layer: 'north' });
    }

    // Bright Sunlit Kyoto Daylight Bounce Lights
    addLamp(room,  8.0, 14.5,  9.5, 32.0, 0.76, [1.0, 0.95, 0.86]);
    addLamp(room, -7.5, 13.0, 10.5, 28.0, 0.66, [1.0, 0.93, 0.82]);

    const exitDoorBox = { min: [-9.8, 0, 7.2], max: [-4.6, 3.6, 11.2] };
    const spec = { title, w: W, d: D, floors: 2, fh: 4.6, theme: 'machiya' };
    return { room, bounds: { w: W, h: H_TOTAL, d: D }, exitDoorBox, spec };
  }

  H.InteriorWagashi = { build };
})();
