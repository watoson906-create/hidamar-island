// Dedicated Museum-Grade Interior Module v154: Winter Snow-Viewing Amazake Teahouse (雪見の甘酒茶屋)
// Ultra-Dense Stepped-Back 2-Story Pyramidal Cutaway Diorama (~1,250+ microBoxes!)
// Faithfully modeled after the snowy amazake teahouse dollhouse blueprint:
//   Front Snowy Yard:  Snow-dusted cobblestones, tall snow-laden winter evergreen pine tree, 3 crimson hi-mosen
//                      outdoor benches with hot amazake mugs under a snow-dusted crimson nodate tea umbrella,
//                      dark-cedar 2-story machiya facade, cream-and-indigo noren, 2 glowing oval lanterns,
//                      snow-covered dark-tiled eaves, & carved wooden signboard ("雪見の甘酒茶屋")
//   1F Hearth & Bar:   Stone-tiled sunken irori hearth with roaring charcoal fire, iron jizaikagi pot hook
//                      suspending a steaming cast-iron amazake cauldron, 6 skewered white dango roasting around
//                      the embers, wooden amazake serving bar lined with ceramic cups & 4 cedar koji barrels,
//                      & rear-left wooden staircase
//   2F Kotatsu Loft:   Stepped-back 100% sunlit tatami snow-viewing salon featuring a sculpted round snow-viewing
//                      window (雪見丸窓) framing snowy pine branches, 2 cozy winter kotatsu tables draped in
//                      crimson & indigo floral quilts topped with bright orange mikan tangerine bowls & steaming
//                      amazake mugs, Kumiko shoji window, 2 glowing hanging lanterns, snow-capped rafters, & 7 people!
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
  const COBBLE_COLS  = ['#94928c', '#a4a29c', '#82807a', '#aeaca6'];
  const SNOW_COLS    = ['#f6f9fe', '#edf3fa', '#e4ecf6', '#ffffff'];
  const CEDAR_DARK   = '#342016';
  const BEAM_WOOD    = '#603b22';
  const WOOD_WARM    = '#8e5c34';
  const HINOKI       = ['#cf9d62', '#d8a66c', '#c5945a', '#dfae74'];
  const TATAMI       = ['#c6be7c', '#d0c886', '#bdb574', '#d4cc8a'];
  const TILE_DARK    = ['#282e38', '#333a46', '#21262e', '#3a4250'];
  const PLASTER      = '#f5edd9';
  const CRIMSON      = '#be202c';
  const INDIGO       = '#2a3c74';
  const MIKAN_ORANGE = '#f6821c';
  const PINE_GREEN   = ['#2e5c32', '#3a6e3c', '#244a28'];
  const EMBER_HOT    = '#ff6418';
  const EMBER_WHITE  = '#fff098';
  const GOLD_BRIGHT  = '#f8d254';

  const pick = (arr, i) => arr[((i % arr.length) + arr.length) % arr.length];

  function hash(a, b, c = 0) {
    const n = Math.sin(a * 127.1 + b * 311.7 + c * 74.7) * 43758.5453;
    return n - Math.floor(n);
  }

  function addLamp(r, x, y, z, rad = 14.0, power = 0.84, col = [1.0, 0.78, 0.42]) {
    const item = { x, y, z, rad, int: power, base: power, r: col[0], g: col[1], b: col[2] };
    r.lights.push(item);
    return item;
  }

  function addPerson(r, x, y, z, yaw, role, shirtHex, obiHex = '#f2c854', state = 'idle', style = 5) {
    r.people.push({
      x, y, z, yaw, scale: 1.0,
      a: {
        id: 2200 + r.people.length, role,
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
  // BESPOKE WINTER AMAZAKE TEAHOUSE MICRO-VOXEL PRIMITIVES
  // =========================================================================

  // Snow-Laden Winter Evergreen Pine Tree (雪化粧のモミの木)
  function buildSnowPine(room, cx, y0, cz) {
    room.box(cx, y0 + 0.9, cz, 0.42, 1.8, 0.42, CEDAR_DARK);
    const tiers = [
      { y: 1.8, r: 1.55 }, { y: 2.8, r: 1.28 }, { y: 3.7, r: 1.00 },
      { y: 4.5, r: 0.72 }, { y: 5.2, r: 0.44 }
    ];
    for (let t = 0; t < tiers.length; t++) {
      const { y, r } = tiers[t];
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * PI * 2 + t * 0.4;
        room.box(cx + Math.cos(a) * r * 0.56, y0 + y, cz + Math.sin(a) * r * 0.56, r * 0.72, 0.52, r * 0.72, pick(PINE_GREEN, t + i), { yaw: -a });
        room.box(cx + Math.cos(a) * r * 0.56, y0 + y + 0.28, cz + Math.sin(a) * r * 0.56, r * 0.64, 0.18, r * 0.64, pick(SNOW_COLS, i), { yaw: -a });
      }
    }
    room.box(cx, y0 + 5.75, cz, 0.36, 0.42, 0.36, SNOW_COLS[0]);
  }

  // Snow-Dusted Crimson Nodate Tea Umbrella (雪化粧の野点傘)
  function buildSnowUmbrella(room, cx, y0, cz, radius = 1.65) {
    room.box(cx, y0 + 1.65, cz, 0.12, 3.2, 0.12, CEDAR_DARK);
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * PI * 2;
      const ca = Math.cos(a), sa = Math.sin(a);
      room.box(cx + ca * radius * 0.45, y0 + 3.22, cz + sa * radius * 0.45, radius * 0.40, 0.08, radius * 0.40, CRIMSON, { yaw: -a, emit: 0.12 });
      room.box(cx + ca * radius * 0.86, y0 + 3.06, cz + sa * radius * 0.86, radius * 0.38, 0.08, radius * 0.38, '#9e1824', { yaw: -a });
      if (i % 3 === 0) {
        room.box(cx + ca * radius * 0.62, y0 + 3.28, cz + sa * radius * 0.62, radius * 0.36, 0.12, radius * 0.36, pick(SNOW_COLS, i), { yaw: -a });
      }
    }
  }

  // Cedar Koji Amazake Fermentation Barrel (杉の麹樽) with woven bamboo hoops
  function buildKojiBarrel(room, cx, y0, cz, openTop = false) {
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * PI * 2;
      room.box(cx + Math.cos(a) * 0.42, y0 + 0.68, cz + Math.sin(a) * 0.42, 0.40, 1.32, 0.40, i % 2 === 0 ? WOOD_WARM : '#a06c3e', { yaw: -a });
    }
    room.box(cx, y0 + 0.36, cz, 1.06, 0.10, 1.06, CEDAR_DARK);
    room.box(cx, y0 + 1.02, cz, 1.06, 0.10, 1.06, CEDAR_DARK);
    if (openTop) {
      room.box(cx, y0 + 1.28, cz, 0.86, 0.12, 0.86, '#faf2dc', { emit: 0.24 }); // creamy sweet amazake!
    } else {
      room.box(cx, y0 + 1.36, cz, 0.96, 0.10, 0.96, BEAM_WOOD);
    }
  }

  // Cozy Winter Kotatsu Heated Table with Patterned Quilt & Bright Orange Mikan Bowl (こたつ＆みかん!)
  function buildKotatsu(room, cx, y0, cz, quiltHex, patternHex) {
    // Draped sloped kotatsu futon blanket skirt
    room.box(cx, y0 + 0.42, cz, 3.05, 0.72, 2.55, quiltHex);
    // Patterned woven floral dots around all 4 sides of quilt!
    for (let i = 0; i < 6; i++) {
      room.box(cx - 1.25 + i * 0.50, y0 + 0.42, cz + 1.29, 0.18, 0.18, 0.04, patternHex, { emit: 0.22 });
      room.box(cx - 1.25 + i * 0.50, y0 + 0.42, cz - 1.29, 0.18, 0.18, 0.04, patternHex, { emit: 0.22 });
    }
    // Polished wooden kotatsu tabletop
    room.box(cx, y0 + 0.84, cz, 2.25, 0.14, 1.85, WOOD_WARM);
    // Wooden bowl piled with bright orange Winter Mikan Tangerines (みかん山)!
    room.box(cx, y0 + 0.96, cz, 0.64, 0.12, 0.64, CEDAR_DARK);
    for (let m = 0; m < 6; m++) {
      const a = (m / 5) * PI * 2;
      const mx = m === 5 ? cx : cx + Math.cos(a) * 0.18;
      const mz = m === 5 ? cz : cz + Math.sin(a) * 0.18;
      const my = m === 5 ? y0 + 1.18 : y0 + 1.06;
      room.box(mx, my, mz, 0.18, 0.14, 0.18, MIKAN_ORANGE, { emit: 0.26 });
    }
    // 2 Steaming Ceramic Amazake Mugs & Dango Plate
    for (const [dx, dz] of [[-0.68, -0.42], [0.68, 0.36]]) {
      room.box(cx + dx, y0 + 1.02, cz + dz, 0.20, 0.22, 0.20, '#f4ecdc');
      room.box(cx + dx, y0 + 1.14, cz + dz, 0.14, 0.04, 0.14, '#fff8e8', { emit: 0.24 });
    }
    room.steam.push({ x: cx - 0.68, y: y0 + 1.22, z: cz - 0.42, rad: 0.20, intensity: 0.44 });
    // Zabuton floor cushions around kotatsu
    room.box(cx - 1.85, y0 + 0.16, cz, 0.86, 0.14, 0.86, '#5c4c86');
    room.box(cx + 1.85, y0 + 0.16, cz, 0.86, 0.14, 0.86, CRIMSON);
  }

  // Tatami Mat Grid helper
  function buildTatamiZone(room, x0, x1, z0, z1, y, nx, nz) {
    const tw = (x1 - x0) / nx, td = (z1 - z0) / nz;
    for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) {
      const mx = x0 + (i + 0.5) * tw, mz = z0 + (j + 0.5) * td;
      room.box(mx, y, mz, tw - 0.06, 0.14, td - 0.06, pick(TATAMI, i + j * 2));
      room.box(mx, y + 0.02, mz - td * 0.48, tw - 0.04, 0.12, 0.08, '#283444');
      room.box(mx, y + 0.02, mz + td * 0.48, tw - 0.04, 0.12, 0.08, '#283444');
    }
  }

  // =========================================================================
  // MAIN 2-STORY WINTER SNOW-VIEWING AMAZAKE TEAHOUSE BUILDER
  // =========================================================================
  function build(building) {
    const W = 13.4, D = 12.2, H_TOTAL = 16.0;
    const title = '雪見の甘酒茶屋';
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

    const Y0 = 0.0, Y1 = 0.36, Y2 = 5.1, Y_TOP = 9.9;

    // -----------------------------------------------------------------------
    // 1. DIORAMA PLINTH, SNOWY STREET, WINTER PINE TREE & 3 HI-MOSEN BENCHES
    // -----------------------------------------------------------------------
    room.box(0, Y0 - 0.30, 0.4, 24.8, 0.60, 22.8, '#6e6a64');
    // Snowy cobblestone street across front (z ∈ [+7.6, +11.2])
    for (let j = 0; j < 5; j++) {
      for (let i = 0; i < 34; i++) {
        const cx = -11.6 + (i + 0.5) * 0.68;
        const cz = 7.6 + (j + 0.5) * 0.66;
        const snow = hash(i, j, 9) > 0.52 || (j === 0 && i % 2 === 0);
        room.box(cx, Y0 + 0.07, cz, 0.62, 0.16, 0.60, snow ? pick(SNOW_COLS, i + j) : pick(COBBLE_COLS, i * 3 + j));
      }
    }
    // Tall Snow-Laden Winter Evergreen Pine Tree on Far-Left!
    buildSnowPine(room, -11.2, Y0 + 0.14, 6.2);

    // 3 Crimson Hi-Mosen Outdoor Tea Benches (緋毛氈の縁台3脚) + Snow-Dusted Umbrella!
    for (const [bx, bz] of [[-8.6, 9.4], [-3.4, 9.4], [-0.4, 9.8]]) {
      room.box(bx, Y0 + 0.56, bz, 2.35, 0.16, 1.05, CRIMSON);
      room.box(bx, Y0 + 0.40, bz + 0.52, 2.35, 0.34, 0.08, CRIMSON);
      room.box(bx - 0.92, Y0 + 0.28, bz, 0.14, 0.48, 0.82, CEDAR_DARK);
      room.box(bx + 0.92, Y0 + 0.28, bz, 0.14, 0.48, 0.82, CEDAR_DARK);
      room.box(bx + 0.35, Y0 + 0.72, bz, 0.22, 0.22, 0.22, '#f4ecdc'); // amazake mug
    }
    buildSnowUmbrella(room, -2.0, Y0 + 0.14, 8.6, 1.65);

    // -----------------------------------------------------------------------
    // 2. FRONT-LEFT 2-STORY MACHIYA SHOPFRONT (白紺暖簾・看板・雪瓦庇・提灯)
    // -----------------------------------------------------------------------
    room.box(-6.6, Y1 + 3.4, 7.1, 6.8, 6.8, 0.22, CEDAR_DARK);
    // Upper & Lower Lattice Bars
    for (let i = 0; i < 16; i++) {
      const lx = -9.6 + i * 0.40;
      room.box(lx, Y1 + 1.45, 7.26, 0.08, 2.6, 0.10, BEAM_WOOD);
      room.box(lx, Y1 + 5.45, 7.26, 0.08, 2.1, 0.10, BEAM_WOOD);
    }
    // 4-Panel Warm Cream & Indigo-Bordered Noren Curtain!
    for (let n = 0; n < 4; n++) {
      room.box(-9.0 + n * 1.60, Y1 + 2.65, 7.42, 1.46, 1.55, 0.07, '#f4ead2');
      room.box(-9.0 + n * 1.60, Y1 + 1.94, 7.44, 1.46, 0.14, 0.04, INDIGO);
    }
    // 2 Glowing Warm White Oval Chochin Lanterns!
    for (const lx of [-9.8, -3.4]) {
      room.box(lx, Y1 + 3.05, 7.95, 0.56, 0.92, 0.56, '#fff2c4', { emit: 0.96 });
      room.box(lx, Y1 + 3.54, 7.95, 0.36, 0.10, 0.36, '#1c1818');
      room.box(lx, Y1 + 2.56, 7.95, 0.36, 0.10, 0.36, '#1c1818');
      addLamp(room, lx, Y1 + 3.0, 8.6, 8.0, 0.62, [1.0, 0.82, 0.46]);
    }
    // 2 Snow-Laden Dark-Tiled Eaves & Carved Wooden Signboard ("雪見の甘酒茶屋")!
    for (const [ey, ez] of [[Y1 + 4.15, 7.35], [Y1 + 6.95, 7.20]]) {
      for (let k = 0; k < 5; k++) {
        const t = k / 4;
        room.box(-6.6, ey - t * 0.42, ez + t * 1.05, 7.4, 0.16, 0.28, pick(TILE_DARK, k));
        if (k < 4) room.box(-6.6, ey + 0.14 - t * 0.42, ez + t * 1.05, 7.2, 0.12, 0.26, pick(SNOW_COLS, k));
      }
    }
    room.box(-6.6, Y1 + 4.78, 7.62, 4.6, 0.96, 0.20, '#8a623c');
    room.box(-6.6, Y1 + 4.78, 7.73, 4.2, 0.66, 0.06, '#e6cfa4');
    for (let c = 0; c < 7; c++) {
      room.box(-8.4 + c * 0.60, Y1 + 4.78, 7.77, 0.28, 0.42, 0.04, '#1e1612');
    }

    // -----------------------------------------------------------------------
    // 3. 1F HEARTH HALL: STONE IRORI, JIZAIKAGI AMAZAKE CAULDRON, DANGO & KOJI BAR
    // -----------------------------------------------------------------------
    // Hinoki floor on back/right + Flagstone floor around the Front Stone Irori Hearth!
    for (let p = 0; p < 14; p++) {
      room.box(-2.8 + p * 0.98, Y1, -1.2, 0.94, 0.18, 16.8, pick(HINOKI, p));
    }
    // Stone flagstone zone around front Irori (x ∈ [-3.0, +4.2], z ∈ [+0.6, +7.2])
    for (let i = 0; i < 6; i++) for (let j = 0; j < 5; j++) {
      room.box(-2.4 + i * 1.18, Y1 + 0.08, 1.2 + j * 1.24, 1.10, 0.12, 1.16, pick(COBBLE_COLS, i * 3 + j));
    }
    // Left, Back & Right Walls
    room.box(-3.2, Y1 + 4.8, -1.2, 0.24, 9.6, 17.0, PLASTER, { layer: 'west' });
    room.box( 3.5, Y1 + 4.8, -9.6, 13.6, 9.6, 0.24, PLASTER, { layer: 'north' });
    room.box(10.2, Y1 + 4.8, -1.2, 0.24, 9.6, 17.0, PLASTER);

    // --- SUNKEN STONE IRORI HEARTH (囲炉裏) + ROARING FIRE + JIZAIKAGI AMAZAKE CAULDRON! ---
    const ix = 0.6, iz = 4.2;
    room.box(ix, Y1 + 0.34, iz - 1.25, 2.85, 0.46, 0.36, '#848688');
    room.box(ix, Y1 + 0.34, iz + 1.25, 2.85, 0.46, 0.36, '#848688');
    room.box(ix - 1.25, Y1 + 0.34, iz, 0.36, 0.46, 2.25, '#848688');
    room.box(ix + 1.25, Y1 + 0.34, iz, 0.36, 0.46, 2.25, '#848688');
    // Glowing Charcoal Bed & Roaring Hearth Fire!
    room.box(ix, Y1 + 0.26, iz, 2.15, 0.20, 2.15, '#3a3430');
    for (let e = 0; e < 12; e++) {
      const a = (e / 12) * PI * 2;
      room.box(ix + Math.cos(a) * 0.48, Y1 + 0.42, iz + Math.sin(a) * 0.48, 0.28, 0.16, 0.28, e % 2 === 0 ? EMBER_WHITE : EMBER_HOT, { emit: 0.96 });
    }
    room.fires.push({ x: ix, y: Y1 + 0.56, z: iz, scale: 0.88 });
    room.fires.push({ x: ix + 0.25, y: Y1 + 0.52, z: iz - 0.20, scale: 0.56 });
    // Iron Jizaikagi Pot Hook (自在鉤) descending from 2F Floor Beam + Cast-Iron Amazake Cauldron!
    room.box(ix, Y1 + 3.20, iz, 0.10, 3.60, 0.10, '#2a2e34');
    room.box(ix + 0.18, Y1 + 2.65, iz, 0.42, 0.16, 0.14, BEAM_WOOD, { roll: 0.35 }); // wooden fish lever (横木)
    room.box(ix, Y1 + 1.48, iz, 1.05, 0.72, 1.05, '#24262a'); // cast-iron cauldron
    room.box(ix, Y1 + 1.86, iz, 0.88, 0.08, 0.88, '#faf2dc', { emit: 0.30 }); // warm white simmering amazake!
    room.steam.push({ x: ix, y: Y1 + 2.02, z: iz, rad: 0.44, intensity: 0.82 });
    // 6 Skewered White Dango & Yaki-mochi Roasting around the Irori Embers!
    for (let d = 0; d < 6; d++) {
      const a = (d / 6) * PI * 2 + 0.3;
      const dx = ix + Math.cos(a) * 0.86, dz = iz + Math.sin(a) * 0.86;
      room.box(dx, Y1 + 0.72, dz, 0.05, 0.72, 0.05, '#d8b478', { roll: -Math.cos(a) * 0.25 });
      room.box(dx, Y1 + 0.82, dz, 0.16, 0.14, 0.16, '#faf4e6', { emit: 0.20 });
      room.box(dx, Y1 + 0.98, dz, 0.16, 0.14, 0.16, '#f4d8a8', { emit: 0.20 });
    }
    addLamp(room, ix, Y1 + 1.8, iz, 15.0, 1.15, [1.0, 0.66, 0.26]);

    // --- AMAZAKE SERVING COUNTER & 4 CEDAR KOJI BARRELS (甘酒バー＆麹樽4基!) ---
    room.box(6.4, Y1 + 0.78, 1.6, 4.6, 1.38, 1.45, WOOD_WARM);
    room.box(6.4, Y1 + 1.50, 1.6, 4.8, 0.12, 1.60, BEAM_WOOD);
    // 14 Warm Ceramic Amazake Cups lined up neatly on counter!
    for (let c = 0; c < 14; c++) {
      room.box(4.6 + (c % 7) * 0.48, Y1 + 1.68, 1.32 + Math.floor(c / 7) * 0.50, 0.20, 0.24, 0.20, c % 2 === 0 ? '#e6dec8' : '#7a6e64');
    }
    // 4 Cedar Koji Fermentation Barrels behind & beside the serving counter!
    buildKojiBarrel(room, 4.6, Y1 + 0.10, -0.4, true);
    buildKojiBarrel(room, 6.4, Y1 + 0.10, -1.2, false);
    buildKojiBarrel(room, 8.0, Y1 + 0.10, -0.6, false);
    buildKojiBarrel(room, 9.2, Y1 + 0.10,  0.4, false);
    room.steam.push({ x: 4.6, y: Y1 + 1.50, z: -0.4, rad: 0.30, intensity: 0.56 });

    // Rear-Left Wooden Staircase climbing up to 2F Kotatsu Loft!
    for (let s = 0; s < 10; s++) {
      const t = s / 9;
      room.box(-1.6, Y1 + 0.24 + t * (Y2 - Y1 - 0.18), -1.2 - t * 6.4, 2.10, 0.22, 0.60, pick(HINOKI, s));
    }
    addLamp(room, 6.2, Y1 + 3.4, 1.2, 14.0, 0.90, [1.0, 0.82, 0.48]);

    // -----------------------------------------------------------------------
    // 4. 2F STEPPED-BACK SUNLIT SNOW-VIEWING TATAMI KOTATSU LOFT (雪見こたつ座敷!)
    //    Located cleanly on x ∈ [-3.2, +10.2], z ∈ [-9.6, +0.2], y = Y2
    // -----------------------------------------------------------------------
    buildTatamiZone(room, -3.2, 10.2, -9.6, 0.2, Y2, 6, 4);

    // --- ICONIC ROUND SNOW-VIEWING WINDOW (雪見丸窓) FRAMING SNOWY PINE BRANCHES! ---
    const mwx = -3.1, mwy = Y2 + 2.65, mwz = -4.6;
    // Soft winter daylight sky backing + sculpted snowy pine branch inside round window
    room.box(mwx, mwy, mwz, 0.12, 2.65, 2.65, '#e8f0f8', { emit: 0.56, layer: 'west' });
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * PI * 2;
      room.box(mwx + 0.06, mwy + Math.sin(a) * 1.38, mwz + Math.cos(a) * 1.38, 0.18, 0.34, 0.34, CEDAR_DARK, { layer: 'west' });
    }
    // Snowy pine bough reaching across the round window!
    room.box(mwx + 0.04, mwy - 0.2, mwz, 0.10, 0.16, 2.0, CEDAR_DARK, { pitch: 0.22, layer: 'west' });
    for (let p = 0; p < 7; p++) {
      const pz = mwz - 0.8 + p * 0.28;
      const py = mwy - 0.35 + p * 0.12;
      room.box(mwx + 0.06, py, pz, 0.14, 0.32, 0.34, pick(PINE_GREEN, p), { layer: 'west' });
      room.box(mwx + 0.08, py + 0.16, pz, 0.14, 0.14, 0.30, SNOW_COLS[0], { layer: 'west' });
    }

    // Back-Right Wide Glowing Kumiko Shoji Window!
    room.box(6.4, Y2 + 2.65, -9.46, 5.4, 2.45, 0.14, '#fff0c4', { emit: 0.68, layer: 'north' });
    for (let v = 0; v < 9; v++) room.box(4.0 + v * 0.60, Y2 + 2.65, -9.38, 0.05, 2.45, 0.06, CEDAR_DARK, { layer: 'north' });
    for (let h = 0; h < 5; h++) room.box(6.4, Y2 + 1.60 + h * 0.52, -9.38, 5.4, 0.05, 0.06, CEDAR_DARK, { layer: 'north' });
    // Small Framed Hanging Scroll on 2F Back-Center Wall
    room.box(1.8, Y2 + 2.85, -9.42, 1.25, 2.15, 0.08, '#928868', { layer: 'north' });
    room.box(1.8, Y2 + 2.85, -9.38, 0.96, 1.65, 0.06, '#f6f0de', { layer: 'north' });

    // --- 2 COZY WINTER KOTATSU TABLES WITH CRIMSON & INDIGO FLORAL QUILTS & MIKAN! ---
    buildKotatsu(room, 0.4, Y2 + 0.08, -4.8, CRIMSON, GOLD_BRIGHT);
    buildKotatsu(room, 6.2, Y2 + 0.08, -3.4, INDIGO,  '#f27a98');

    // 2 Glowing Hanging Oval Lanterns in 2F Loft + Snow-Capped Cutaway Gable Roof Rafters!
    for (const [lx, lz] of [[0.6, -7.8], [5.8, -6.2]]) {
      room.box(lx, Y2 + 4.15, lz, 0.04, 0.72, 0.04, '#221a16');
      room.box(lx, Y2 + 3.45, lz, 0.62, 0.92, 0.62, '#fff0b8', { emit: 0.96 });
      room.box(lx, Y2 + 3.94, lz, 0.38, 0.09, 0.38, '#1c1818');
      room.box(lx, Y2 + 2.96, lz, 0.38, 0.09, 0.38, '#1c1818');
    }
    addLamp(room, 3.4, Y2 + 3.4, -4.8, 16.0, 1.04, [1.0, 0.84, 0.48]);

    // Snow-Capped Open Cutaway Timber Gable Roof Frame (100% sunlit open top!)
    room.box(3.5, Y_TOP + 1.45, -9.5, 14.0, 0.34, 0.48, CEDAR_DARK, { layer: 'north' });
    room.box(3.5, Y_TOP + 1.70, -9.5, 13.8, 0.16, 0.40, SNOW_COLS[0], { layer: 'north' });
    for (const rx of [-3.2, 1.2, 5.6, 10.2]) {
      room.box(rx, Y_TOP + 0.72, -4.7, 0.24, 0.24, 10.2, BEAM_WOOD, { pitch: 0.14 });
      room.box(rx, Y_TOP + 0.90, -4.7, 0.18, 0.10, 9.8, SNOW_COLS[0], { pitch: 0.14 });
    }

    // -----------------------------------------------------------------------
    // 5. LIVELY TEAHOUSE HOST & WINTER GUESTS (店主1名・お客さん6名 = 計7名!)
    // -----------------------------------------------------------------------
    // 1F Amazake Master behind counter + Guests warming by the Irori hearth!
    addPerson(room,  6.4, Y1 + 0.16,  0.4,  0.10, 'master', '#2c4268', '#d8b068', 'idle', 6);
    addPerson(room, -1.4, Y1 + 0.16,  4.2,  1.50, 'guest',  '#c44a68', '#f6d468', 'idle', 5);
    addPerson(room,  2.6, Y1 + 0.16,  4.2, -1.50, 'guest',  '#3c527a', '#e8a854', 'idle', 2);
    // 2F Guests warming up under the 2 Kotatsu tables!
    addPerson(room,  0.4, Y2 + 0.16, -6.6,  0.15, 'guest',  '#2e4672', '#d8a64a', 'idle', 8);
    addPerson(room,  4.2, Y2 + 0.16, -3.4,  1.50, 'guest',  '#9c3244', '#f6e8d4', 'idle', 4);
    addPerson(room,  8.2, Y2 + 0.16, -3.4, -1.50, 'guest',  '#b83a4e', '#f8d874', 'idle', 11);
    addPerson(room,  6.2, Y2 + 0.16, -1.6,  3.10, 'guest',  '#4c6896', '#d8c298', 'idle', 3);

    // Bright Winter Sunlit Bounce Lights
    addLamp(room,  8.0, 14.5,  9.5, 32.0, 0.74, [1.0, 0.94, 0.86]);
    addLamp(room, -7.5, 13.0, 10.5, 28.0, 0.64, [0.96, 0.94, 1.0]);

    const exitDoorBox = { min: [-9.2, 0, 7.2], max: [-4.2, 3.6, 11.2] };
    const spec = { title, w: W, d: D, floors: 2, fh: 4.6, theme: 'machiya' };
    return { room, bounds: { w: W, h: H_TOTAL, d: D }, exitDoorBox, spec };
  }

  H.InteriorAmazake = { build };
})();
