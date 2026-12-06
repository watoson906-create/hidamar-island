// Dedicated Museum-Grade Interior Module v160: Shrine Ema Hall & Revolving Sutra Library (絵馬堂・回転輪蔵)
// Ultra-Dense Open Cutaway Sacred Vermilion Shrine Hall + Octagonal Golden Rinzo Diorama
// Faithfully modeled after the snowy shrine Ema-do & revolving sutra wheel dollhouse blueprint:
//   Snowy Courtyard:   Twin snowy granite stairways, vermilion balustrade deck, exterior snow-capped ema rack,
//                      blooming pink winter plum tree (寒梅) on left, snow-laden winter pines, & a vermilion
//                      Chozuya purification water pavilion with shimmering water on front-right
//   Centerpiece Rinzo: Towering octagonal vermilion-and-gold revolving sutra wheel (回転輪蔵) on a granite
//                      pivot pedestal, lined with 48 golden-framed sutra scroll drawers, 4 wooden pushing levers,
//                      octagonal golden-ribbed roof crown, & glowing golden Hōju lotus finial
//   Ema Hall Gallery:  6 giant framed historical votive paintings (大絵馬額) along the upper vermilion beams,
//                      interior & exterior ema racks hung with 48 colorful wish plaques, 3 glowing hanging
//                      golden bronze lanterns, wooden saisen offering boxes, omikuji counter with shrine miko
//                      maidens, snow-capped dark-tiled cutaway temple eaves, & 6 lively worshippers!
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
  const STONE_COLS   = ['#82868a', '#92969a', '#72767a'];
  const VERMILION    = '#cc2c1c';
  const VERMILION_DK = '#9e1e14';
  const GOLD_BRIGHT  = '#ffda48';
  const GOLD_DEEP    = '#cc941a';
  const CEDAR_DARK   = '#3a2416';
  const BEAM_WOOD    = '#643e22';
  const HINOKI       = ['#c8985e', '#d2a268', '#be8e54'];
  const TILE_DARK    = ['#242a34', '#2e3642', '#1d222a'];
  const PLASTER      = '#f4ebd8';
  const EMA_COLS     = ['#f2dfb0', '#f6c898', '#f8e8c0', '#f4a8b8'];
  const PINE_GREEN   = ['#2a5830', '#366a3c', '#204624'];

  const pick = (arr, i) => arr[((i % arr.length) + arr.length) % arr.length];

  function addLamp(r, x, y, z, rad = 14.0, power = 0.85, col = [1.0, 0.82, 0.44]) {
    const item = { x, y, z, rad, int: power, base: power, r: col[0], g: col[1], b: col[2] };
    r.lights.push(item);
    return item;
  }

  function addPerson(r, x, y, z, yaw, role, shirtHex, obiHex = '#c82228', state = 'idle', style = 5) {
    r.people.push({
      x, y, z, yaw, scale: 1.0,
      a: {
        id: 2800 + r.people.length, role,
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
  // BESPOKE REVOLVING RINZO & EMA HALL MICRO-VOXEL PRIMITIVES
  // =========================================================================

  // Towering Octagonal Vermilion-and-Gold Revolving Sutra Wheel (回転輪蔵)!
  function buildRevolvingRinzo(room, cx, y0, cz) {
    // Octagonal Granite Pivot Pedestal
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * PI * 2;
      room.box(cx + Math.cos(a) * 1.15, y0 + 0.56, cz + Math.sin(a) * 1.15, 1.05, 1.05, 0.65, pick(STONE_COLS, i), { yaw: -a + PI * 0.5 });
    }
    // 4 Heavy Wooden Pushing Levers (押し棒) radiating at 0, 90, 180, 270 deg!
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * PI * 2 + PI * 0.25;
      room.box(cx + Math.cos(a) * 2.55, y0 + 1.48, cz + Math.sin(a) * 2.55, 1.85, 0.22, 0.22, '#c89858', { yaw: -a });
    }
    // Main Octagonal Vermilion-and-Gold Sutra Cabinet (8 sides × 6 tiers of golden drawers!)
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * PI * 2;
      const fx = cx + Math.cos(a) * 1.65;
      const fz = cz + Math.sin(a) * 1.65;
      room.box(fx, y0 + 3.45, fz, 1.38, 4.35, 0.42, VERMILION, { yaw: -a + PI * 0.5, emit: 0.14 });
      // Vertical golden corner ribs
      room.box(cx + Math.cos(a + PI / 8) * 1.82, y0 + 3.45, cz + Math.sin(a + PI / 8) * 1.82, 0.16, 4.50, 0.16, GOLD_BRIGHT, { emit: 0.36 });
      // 6 Tiers of tiny golden-trimmed sutra scroll drawers on each face!
      for (let t = 0; t < 6; t++) {
        room.box(cx + Math.cos(a) * 1.88, y0 + 1.85 + t * 0.62, cz + Math.sin(a) * 1.88, 1.08, 0.36, 0.08, GOLD_DEEP, { yaw: -a + PI * 0.5, emit: 0.24 });
      }
    }
    // Octagonal Stepped Vermilion & Gold Pagoda Roof Crown + Glowing Golden Hōju Finial!
    for (let tier = 0; tier < 4; tier++) {
      const r = 2.15 - tier * 0.48;
      const ty = y0 + 5.75 + tier * 0.38;
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * PI * 2;
        room.box(cx + Math.cos(a) * r * 0.78, ty, cz + Math.sin(a) * r * 0.78, r * 0.78, 0.24, r * 0.52, tier === 0 ? GOLD_BRIGHT : VERMILION, { yaw: -a + PI * 0.5, emit: tier === 0 ? 0.42 : 0.18 });
      }
    }
    // Glowing Golden Hōju Lotus Finial (黄金宝珠)!
    room.box(cx, y0 + 7.42, cz, 0.82, 0.32, 0.82, GOLD_DEEP,   { emit: 0.42 });
    room.box(cx, y0 + 7.86, cz, 0.68, 0.68, 0.68, GOLD_BRIGHT, { emit: 0.72 });
    room.box(cx, y0 + 8.32, cz, 0.34, 0.36, 0.34, GOLD_BRIGHT, { emit: 0.80 });
  }

  // Wooden Ema Votive-Plaque Rack hung with 24 Colorful Pentagonal Ema Tablets (絵馬掛け)
  function buildEmaRack(room, cx, y0, cz, alongZ = true, snowRoof = false) {
    if (alongZ) {
      room.box(cx, y0 + 1.55, cz, 0.22, 3.1, 4.4, BEAM_WOOD);
      room.box(cx, y0 + 3.15, cz, 0.88, 0.20, 4.7, snowRoof ? SNOW_COLS[0] : CEDAR_DARK);
      for (let r = 0; r < 4; r++) for (let c = 0; c < 6; c++) {
        const ez = cz - 1.75 + c * 0.70, ey = y0 + 0.68 + r * 0.62;
        room.box(cx + 0.16, ey, ez, 0.08, 0.42, 0.48, pick(EMA_COLS, r * 3 + c), { emit: 0.16 });
        room.box(cx + 0.20, ey + 0.18, ez, 0.04, 0.10, 0.08, VERMILION); // red wish cord
      }
    } else {
      room.box(cx, y0 + 1.55, cz, 4.4, 3.1, 0.22, BEAM_WOOD);
      room.box(cx, y0 + 3.15, cz, 4.7, 0.20, 0.88, snowRoof ? SNOW_COLS[0] : CEDAR_DARK);
      for (let r = 0; r < 4; r++) for (let c = 0; c < 6; c++) {
        const ex = cx - 1.75 + c * 0.70, ey = y0 + 0.68 + r * 0.62;
        room.box(ex, ey, cz + 0.16, 0.48, 0.42, 0.08, pick(EMA_COLS, r * 3 + c), { emit: 0.16 });
        room.box(ex, ey + 0.18, cz + 0.20, 0.08, 0.10, 0.04, VERMILION);
      }
    }
  }

  // Hanging Golden Bronze Temple Lantern (釣灯籠)
  function buildGoldenLantern(room, x, y, z) {
    room.box(x, y + 0.95, z, 0.05, 1.45, 0.05, '#2a241c');
    room.box(x, y, z, 0.68, 0.72, 0.68, '#ffe68c', { emit: 0.96 });
    room.box(x, y + 0.42, z, 0.96, 0.16, 0.96, GOLD_BRIGHT, { emit: 0.36 });
    room.box(x, y - 0.42, z, 0.78, 0.14, 0.78, GOLD_DEEP);
  }

  // =========================================================================
  // MAIN SHRINE EMA HALL & REVOLVING SUTRA LIBRARY BUILDER
  // =========================================================================
  function build(building) {
    const W = 13.4, D = 12.2, H_TOTAL = 15.0;
    const title = '絵馬堂・回転輪蔵';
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

    const Y0 = 0.0, Y1 = 1.05, Y_TOP = 9.2;

    // -----------------------------------------------------------------------
    // 1. SNOWY SHRINE COURTYARD, TWIN GRANITE STEPS, WINTER PLUM & CHOZUYA!
    // -----------------------------------------------------------------------
    room.box(0, Y0 - 0.45, 0.2, 24.8, 0.90, 22.8, '#5a4636');
    room.box(0, Y0 + 0.08, 0.2, 24.4, 0.22, 22.4, SNOW_COLS[0]);

    // Twin Snowy Granite Stairways leading up to the Elevated Vermilion Shrine Hall!
    for (let s = 0; s < 5; s++) {
      room.box(-4.2, Y0 + 0.16 + s * 0.18, 9.2 - s * 0.46, 3.8, 0.20, 0.50, pick(STONE_COLS, s));
      room.box( 4.2, Y0 + 0.16 + s * 0.18, 9.2 - s * 0.46, 3.8, 0.20, 0.50, pick(STONE_COLS, s));
    }
    // Exterior Snow-Capped Ema Wish-Plaque Rack on Front-Left!
    buildEmaRack(room, -8.8, Y0 + 0.16, 7.6, false, true);

    // Blooming Pink Winter Plum Tree (寒梅) on Far-Left!
    room.box(-10.8, Y0 + 1.45, 4.2, 0.28, 2.8, 0.28, '#4a3022', { roll: 0.14 });
    for (let b = 0; b < 14; b++) {
      const a = (b / 14) * PI * 3;
      const rad = 0.4 + (b % 3) * 0.42;
      room.box(-10.6 + Math.cos(a) * rad, Y0 + 2.3 + Math.floor(b / 4) * 0.48, 4.2 + Math.sin(a) * rad, 0.52, 0.36, 0.52, b % 2 === 0 ? '#f69eb8' : '#fce0ea', { emit: 0.24 });
    }

    // Front-Right Vermilion Chozuya Purification Water Pavilion (手水舎 + 水)!
    room.box(9.6, Y0 + 0.68, 6.2, 2.15, 1.15, 1.55, STONE_COLS[0]);
    room.box(9.6, Y0 + 1.18, 6.2, 1.65, 0.24, 1.15, '#58c4d8', { emit: 0.38 });
    room.water.push({ x: 9.6, y: Y0 + 1.30, z: 6.2, w: 1.58, d: 1.08 });
    for (const [px, pz] of [[8.4, 5.2], [10.8, 5.2], [8.4, 7.2], [10.8, 7.2]]) {
      room.box(px, Y0 + 1.85, pz, 0.20, 3.4, 0.20, VERMILION);
    }
    room.box(9.6, Y0 + 3.65, 6.2, 3.2, 0.26, 2.8, TILE_DARK[0]);
    room.box(9.6, Y0 + 3.84, 6.2, 3.0, 0.14, 2.6, SNOW_COLS[0]);

    // -----------------------------------------------------------------------
    // 2. ELEVATED SHRINE HALL FLOOR, VERMILION BALUSTRADES & CENTERPIECE RINZO!
    // -----------------------------------------------------------------------
    room.box(0.0, Y1 - 0.45, -1.2, 19.6, 0.90, 16.4, '#4c3422');
    for (let p = 0; p < 18; p++) {
      room.box(-9.2 + p * 1.08, Y1, -1.2, 1.04, 0.18, 16.0, pick(HINOKI, p));
    }
    // Front Vermilion Balustrades flanking the Twin Stone Stairways!
    for (const [bx, bw] of [[-8.0, 3.4], [0.0, 4.4], [8.0, 3.4]]) {
      room.box(bx, Y1 + 0.92, 6.8, bw, 0.14, 0.18, VERMILION);
      room.box(bx, Y1 + 0.48, 6.8, bw, 0.10, 0.14, VERMILION);
    }
    for (const px of [-9.6, -6.2, -2.2, 0.0, 2.2, 6.2, 9.6]) {
      room.box(px, Y1 + 0.56, 6.8, 0.18, 1.05, 0.18, VERMILION);
      room.box(px, Y1 + 1.12, 6.8, 0.20, 0.16, 0.20, GOLD_BRIGHT, { emit: 0.30 });
    }

    // --- CENTERPIECE: TOWERING OCTAGONAL VERMILION & GOLD REVOLVING RINZO! ---
    buildRevolvingRinzo(room, 0.0, Y1 + 0.08, -0.6);
    addLamp(room, 0.0, Y1 + 5.2, 0.6, 18.0, 1.15, [1.0, 0.84, 0.44]);

    // -----------------------------------------------------------------------
    // 3. BACK & LEFT VERMILION SHRINE WALLS, 6 GIANT O-EMA PAINTINGS & MIKO COUNTER!
    // -----------------------------------------------------------------------
    room.box(-9.6, Y1 + 4.1, -1.2, 0.28, 8.2, 16.4, PLASTER, { layer: 'west' });
    room.box( 0.0, Y1 + 4.1, -9.2, 19.6, 8.2, 0.28, PLASTER, { layer: 'north' });
    for (const pz of [-9.1, -4.0, 1.2, 6.6]) {
      room.box(-9.5, Y1 + 4.1, pz, 0.46, 8.2, 0.46, VERMILION, { layer: 'west' });
    }
    for (const px of [-9.5, -3.2, 3.2, 9.5]) {
      room.box(px, Y1 + 4.1, -9.1, 0.46, 8.2, 0.46, VERMILION, { layer: 'north' });
    }
    // Upper Vermilion Crossbeams (長押)
    room.box(-9.4, Y1 + 5.2, -1.2, 0.36, 0.42, 16.2, VERMILION, { layer: 'west' });
    room.box( 0.0, Y1 + 5.2, -9.0, 19.4, 0.42, 0.36, VERMILION, { layer: 'north' });

    // --- 6 GIANT FRAMED HISTORICAL O-EMA VOTIVE PAINTINGS (大絵馬額6面)! ---
    const paintCols = ['#5c7c48', '#d4a652', '#4c6c8c', '#c85842', '#7a8a52', '#b88446'];
    for (let i = 0; i < 3; i++) {
      const pz = -6.6 + i * 5.2;
      room.box(-9.26, Y1 + 6.7, pz, 0.14, 2.15, 3.8, CEDAR_DARK, { layer: 'west' });
      room.box(-9.20, Y1 + 6.7, pz, 0.10, 1.78, 3.4, '#ede2c4',  { layer: 'west', emit: 0.16 });
      room.box(-9.14, Y1 + 6.6, pz, 0.06, 0.96, 1.8, pick(paintCols, i), { layer: 'west' });
    }
    for (let i = 0; i < 3; i++) {
      const px = -6.3 + i * 6.3;
      room.box(px, Y1 + 6.7, -8.86, 4.4, 2.15, 0.14, CEDAR_DARK, { layer: 'north' });
      room.box(px, Y1 + 6.7, -8.80, 4.0, 1.78, 0.10, '#ede2c4',  { layer: 'north', emit: 0.16 });
      room.box(px, Y1 + 6.6, -8.74, 2.0, 0.96, 0.06, pick(paintCols, i + 3), { layer: 'north' });
    }

    // Interior Ema Wish-Plaque Rack (Left Wall) + Wooden Saisen Offering Boxes (賽銭箱)!
    buildEmaRack(room, -8.4, Y1 + 0.08, 2.2, true, false);
    for (const [sx, sz] of [[-4.2, 4.4], [4.2, -5.8]]) {
      room.box(sx, Y1 + 0.68, sz, 2.05, 1.18, 1.18, BEAM_WOOD);
      room.box(sx, Y1 + 1.30, sz, 1.95, 0.10, 1.08, CEDAR_DARK);
      room.box(sx, Y1 + 0.68, sz + 0.60, 0.38, 0.38, 0.05, GOLD_BRIGHT, { emit: 0.30 });
    }

    // Right-Side Omikuji & Amulet Counter (授与所)
    room.box(7.4, Y1 + 0.72, -1.6, 2.8, 1.32, 4.8, HINOKI[0]);
    room.box(7.4, Y1 + 1.42, -1.6, 2.95, 0.12, 4.95, HINOKI[1]);
    // Stacks of white omikuji slips & red/gold omamori charm trays!
    for (let o = 0; o < 4; o++) {
      room.box(7.2, Y1 + 1.56, -3.2 + o * 1.05, 0.72, 0.16, 0.68, o % 2 === 0 ? '#faf6ec' : VERMILION, { emit: 0.18 });
    }

    // 3 Glowing Hanging Golden Bronze Temple Lanterns (釣灯籠)!
    buildGoldenLantern(room, -6.2, Y1 + 4.8, -1.2);
    buildGoldenLantern(room,  0.0, Y1 + 5.6, -6.8);
    buildGoldenLantern(room,  6.2, Y1 + 4.8, -3.6);
    addLamp(room, -5.8, Y1 + 4.6, -1.0, 14.0, 0.90, [1.0, 0.80, 0.40]);
    addLamp(room,  6.2, Y1 + 4.6, -2.6, 14.0, 0.90, [1.0, 0.80, 0.40]);

    // Snow-Laden Dark-Tiled Cutaway Temple Roof Eaves along Back & Left Walls!
    for (let k = 0; k < 5; k++) {
      room.box(-9.8 - k * 0.32, Y_TOP + 0.65 - k * 0.24, -1.2, 0.42, 0.20, 17.6, pick(TILE_DARK, k), { layer: 'west' });
      room.box(-9.8 - k * 0.32, Y_TOP + 0.82 - k * 0.24, -1.2, 0.36, 0.14, 17.2, SNOW_COLS[0], { layer: 'west' });
      room.box( 0.0, Y_TOP + 0.65 - k * 0.24, -9.4 - k * 0.32, 21.0, 0.20, 0.42, pick(TILE_DARK, k), { layer: 'north' });
      room.box( 0.0, Y_TOP + 0.82 - k * 0.24, -9.4 - k * 0.32, 20.6, 0.14, 0.36, SNOW_COLS[0], { layer: 'north' });
    }

    // -----------------------------------------------------------------------
    // 4. LIVELY WORSHIPPERS & SHRINE MIKO MAIDENS (巫女2名・参拝客4名 = 計6名!)
    // -----------------------------------------------------------------------
    // 3 Worshippers pushing the wooden levers of the Revolving Sutra Wheel!
    addPerson(room, -2.8, Y1 + 0.16,  1.6,  0.80, 'worshipper', '#8a3438', '#d8b468', 'idle', 2);
    addPerson(room,  2.8, Y1 + 0.16,  1.6, -0.80, 'worshipper', '#4c7a48', '#f2cc68', 'idle', 5);
    addPerson(room,  2.8, Y1 + 0.16, -2.8, -2.20, 'worshipper', '#3a5482', '#d8a648', 'idle', 8);
    // 2 White-and-Crimson Shrine Miko Maidens at the Omikuji Counter!
    addPerson(room,  8.6, Y1 + 0.16, -1.6, -1.55, 'miko',       '#faf8f4', VERMILION, 'idle', 4);
    addPerson(room,  5.6, Y1 + 0.16, -1.6,  1.55, 'miko',       '#faf8f4', VERMILION, 'idle', 11);
    // 1 Visitor admiring the exterior Ema plaques!
    addPerson(room, -8.8, Y0 + 0.22,  9.2,  3.10, 'visitor',    '#c85872', '#f6d468', 'idle', 3);

    // Bright Winter Sunlit Bounce Lights
    addLamp(room,  8.5, 14.5,  9.5, 32.0, 0.78, [1.0, 0.95, 0.88]);
    addLamp(room, -8.5, 13.5, 10.5, 28.0, 0.68, [0.96, 0.95, 1.0]);

    const exitDoorBox = { min: [-6.0, 0, 6.8], max: [6.0, 3.6, 10.8] };
    const spec = { title, w: W, d: D, floors: 1, fh: 5.8, theme: 'shrine' };
    return { room, bounds: { w: W, h: H_TOTAL, d: D }, exitDoorBox, spec };
  }

  H.InteriorEmado = { build };
})();
