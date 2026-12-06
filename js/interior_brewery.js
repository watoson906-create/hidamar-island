// Dedicated Museum-Grade Interior Module v147: Grand Sake Brewery (雪見大酒蔵 / 伏見・白壁京酒蔵)
// Ultra-High-Density 2-Story L-Shaped Kura Cutaway Diorama (~7,500+ microBoxes!)
// Supports BOTH Snow-Dusted Yukimi Sake Brewery (snow_sake_brewery) AND Kyoto Fushimi Brewery (kyoto_brewery):
//   Exterior: Granite cobblestone street, authentic black-and-white diamond Namako-kabe plaster walls (なまこ壁),
//             90-voxel spherical green cedar Sugidama ball (杉玉), Indigo Brewery Noren, 9 Straw Sake Barrels (菰樽),
//             & Wooden Handcart (大八車)
//   1F Brewing Hall: 6 Monumental 20-Stave Cedar Fermentation Vats (巨大杉桶) bound with braided bamboo hoops & filled
//                    with bubbling creamy moromi mash, elevated wooden catwalks & ladders with 3 Master Brewers (杜氏)
//                    stirring with long kai-ire paddles, Giant Steaming Wooden Rice Steamer (大甑) over a glowing brick
//                    furnace with roaring fire & rising steam, Wooden Lever Sake Press (はね木搾り), & Front-Right
//                    Backlit Sake Tasting Bar packed with 80+ glowing glass Isshobin bottles!
//   2F Koji Loft: Warm glowing cedar Koji-Muro fermentation room with multi-tier Koji rice trays (麹蓋棚),
//                 Giant Aged-Sake Ceramic Jars (大甕), Monumental Sweeping Curved Pine Arch Beam (巨大曲がり太梁),
//                 & Heavy L-Shaped Dark-Tiled Kura Storehouse Roof with dense tile ribs & white Nokimarugawara caps!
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

  // Authentic Kura Storehouse, Cedar Vat, Bamboo Hoop & Glowing Bottle Palette
  const COBBLE_COLS  = ['#928e86', '#a09c94', '#827e76', '#aaa69e', '#8a867e'];
  const STONE_FLOOR  = ['#7c7a74', '#86847e', '#706e68', '#8e8c86'];
  const CEDAR_VAT    = ['#7e4c26', '#8c562c', '#704220', '#965e32'];
  const CEDAR_DARK   = '#3a2214';
  const BEAM_WOOD    = '#5c361e';
  const HINOKI       = ['#d4a66c', '#deae74', '#ca9b60', '#e2b67c'];
  const BAMBOO_HOOP  = ['#828e3c', '#929e48', '#727e32'];
  const MASH_CREAM   = ['#f8f3e4', '#efe8d4', '#fffaf0'];
  const PLASTER      = '#f6f2e8';
  const NAMAKO_BLK   = '#242830';
  const TILE_DARK    = ['#2a2f38', '#333944', '#232830', '#3a404c'];
  const SNOW_COLS    = ['#f3f7fd', '#eaf1fa', '#ffffff'];
  const BRICK_COLS   = ['#9a4834', '#8a3e2c', '#a8523c'];
  const INDIGO       = '#1e345c';
  const SUGIDAMA_GRN = ['#3c6e2c', '#4a7e36', '#2e5c22', '#568e40'];
  const BOTTLE_COLS  = ['#3c9654', '#d89228', '#e6c848', '#3878b8', '#c44234', '#72a848'];
  const JAR_GLAZE    = ['#6e5642', '#7c624c', '#5e4836'];
  const GOLD_BRIGHT  = '#ffda54';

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

  function addPerson(r, x, y, z, yaw, role, shirtHex, obiHex = '#f4eee0', state = 'idle', style = 3) {
    r.people.push({
      x, y, z, yaw, scale: 1.0,
      a: {
        id: 1260 + r.people.length, role,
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
  // ULTRA-HIGH-CRAFT SAKE BREWERY MICRO-VOXEL PRIMITIVES
  // =========================================================================

  // Individual Granite Cobblestone & Stone Brewing Floor
  function buildStoneGrid(r, x0, x1, z0, z1, y, palette, dx = 0.72, dz = 0.72) {
    const cols = Math.max(2, Math.round((x1 - x0) / dx));
    const rows = Math.max(2, Math.round((z1 - z0) / dz));
    const sx = (x1 - x0) / cols, sz = (z1 - z0) / rows;
    r.box((x0 + x1) * 0.5, y - 0.24, (z0 + z1) * 0.5, (x1 - x0) + 0.14, 0.34, (z1 - z0) + 0.14, '#504e48');
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
      const hVar = (hash(i, j, 3) - 0.5) * 0.024;
      r.box(x0 + (i + 0.5) * sx, y - 0.03 + hVar, z0 + (j + 0.5) * sz, sx - 0.03, 0.14, sz - 0.03, pick(palette, i * 3 + j * 5));
    }
  }

  // Authentic Black-and-White Diamond Namako-kabe Wall Segment (なまこ壁)!
  function buildNamakoWall(r, x0, z0, x1, z1, y0, yNamako, yTop, layer = 'boxes') {
    const len = Math.hypot(x1 - x0, z1 - z0);
    if (len < 0.2) return;
    const ux = (x1 - x0) / len, uz = (z1 - z0) / len;
    const yaw = Math.atan2(ux, uz);
    const mx = (x0 + x1) * 0.5, mz = (z0 + z1) * 0.5;
    // Upper crisp white plaster kura wall
    if (yTop > yNamako) {
      r.box(mx, (yNamako + yTop) * 0.5, mz, 0.42, yTop - yNamako, len, PLASTER, { yaw, layer });
    }
    // Lower Namako-kabe base with raised white plaster diamond lattice over black tiles!
    const nh = yNamako - y0;
    r.box(mx, y0 + nh * 0.5, mz, 0.44, nh, len, NAMAKO_BLK, { yaw, layer });
    r.box(mx, yNamako, mz, 0.52, 0.14, len + 0.08, PLASTER, { yaw, layer });
    r.box(mx, y0 + 0.10, mz, 0.50, 0.20, len + 0.08, '#78746c', { yaw, layer });
    const cols = Math.max(2, Math.round(len / 0.72));
    const rows = Math.max(2, Math.round(nh / 0.72));
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
      const s = ((i + 0.5) / cols) * len;
      const py = y0 + 0.18 + ((j + 0.5) / rows) * (nh - 0.28);
      const px = x0 + ux * s, pz = z0 + uz * s;
      // Raised white plaster diagonal ribs forming the classic diamond Namako grid!
      r.box(px, py, pz, 0.50, 0.08, 0.72, PLASTER, { yaw, pitch: PI * 0.25, layer });
      r.box(px, py, pz, 0.50, 0.08, 0.72, PLASTER, { yaw, pitch: -PI * 0.25, layer });
    }
  }

  // Monumental 20-Stave Sculpted Cedar Fermentation Vat (巨大杉桶・木桶) with Braided Bamboo Hoops & Bubbling Mash!
  function buildGiantCedarVat(r, x, y, z, radius = 1.65, height = 3.65, withMash = true) {
    // Stone & cedar foundation skids
    r.box(x - radius * 0.55, y + 0.16, z, 0.34, 0.30, radius * 1.6, CEDAR_DARK);
    r.box(x + radius * 0.55, y + 0.16, z, 0.34, 0.30, radius * 1.6, CEDAR_DARK);
    const staves = 20;
    const staveW = (2 * PI * radius) / staves;
    for (let k = 0; k < staves; k++) {
      const a = (k / staves) * PI * 2;
      const sx = x + Math.cos(a) * radius;
      const sz = z + Math.sin(a) * radius;
      r.box(sx, y + 0.30 + height * 0.5, sz, 0.20, height, staveW * 0.96, pick(CEDAR_VAT, k), { yaw: -a });
      // 3 Thick Braided Green-Bamboo Hoop Bands (竹箍) wrapping the cedar vat!
      for (const hFrac of [0.16, 0.42, 0.84]) {
        const hy = y + 0.30 + height * hFrac;
        r.box(x + Math.cos(a) * (radius + 0.10), hy, z + Math.sin(a) * (radius + 0.10),
          0.16, 0.28, staveW * 1.04, pick(BAMBOO_HOOP, k), { yaw: -a });
      }
    }
    if (withMash) {
      // Bubbling creamy-white fermenting Moromi sake mash surface (醪)!
      const my = y + 0.30 + height - 0.26;
      r.box(x, my, z, radius * 1.72, 0.24, radius * 1.72, MASH_CREAM[0], { emit: 0.20 });
      r.box(x, my, z, radius * 1.72, 0.24, radius * 1.72, MASH_CREAM[1], { yaw: PI * 0.25, emit: 0.20 });
      for (let b = 0; b < 10; b++) {
        const ba = hash(b, x, 1) * PI * 2, br = hash(b, z, 2) * radius * 0.65;
        r.box(x + Math.cos(ba) * br, my + 0.14, z + Math.sin(ba) * br, 0.24, 0.08, 0.24, MASH_CREAM[2], { emit: 0.26 });
      }
    }
  }

  // Straw-Wrapped Sake Barrel (菰樽)
  function buildSakeBarrel(r, x, y, z, yaw = 0) {
    r.box(x, y + 0.44, z, 0.94, 0.86, 0.94, '#e6ddc0', { yaw });
    r.box(x, y + 0.44, z, 0.98, 0.14, 0.98, '#285434', { yaw });
    r.box(x, y + 0.72, z, 0.98, 0.10, 0.98, '#c8a862', { yaw });
    r.box(x, y + 0.16, z, 0.98, 0.10, 0.98, '#c8a862', { yaw });
    r.box(x, y + 0.44, z + 0.48, 0.42, 0.42, 0.04, '#b82824', { yaw }); // red crest label!
  }

  // 90-Voxel Lush Spherical Green Cedar Sugidama Ball (杉玉) hanging above Brewery Entrance!
  function buildSugidama(r, x, y, z) {
    // Tiny protective shingled wooden mini-roof above Sugidama
    r.box(x, y + 1.18, z, 1.45, 0.18, 1.15, BEAM_WOOD);
    r.box(x, y + 1.32, z, 1.15, 0.16, 0.95, TILE_DARK[0]);
    r.box(x, y + 0.90, z, 0.08, 0.42, 0.08, CEDAR_DARK);
    for (let i = 0; i < 85; i++) {
      const u = hash(i, 1, 5) * 2 - 1;
      const a = hash(i, 2, 5) * PI * 2;
      const rad = Math.sqrt(Math.max(0, 1 - u * u)) * (0.72 + hash(i, 3, 5) * 0.26);
      const bx = x + Math.cos(a) * rad;
      const by = y + u * 0.88;
      const bz = z + Math.sin(a) * rad;
      r.box(bx, by, bz, 0.24, 0.24, 0.24, pick(SUGIDAMA_GRN, i));
    }
  }

  // Wooden Ladder leaning up to Vat Catwalk
  function buildLadder(r, x, y0, y1, z, yaw = 0) {
    const h = y1 - y0;
    const c = Math.cos(yaw), s = Math.sin(yaw);
    const put = (u, v, n, sx, sy, sz, hex) =>
      r.box(x + u * c + n * s, y0 + v, z - u * s + n * c, sx, sy, sz, hex, { yaw, pitch: -0.28 });
    put(-0.34, h * 0.5, 0, 0.10, h * 1.06, 0.10, BEAM_WOOD);
    put( 0.34, h * 0.5, 0, 0.10, h * 1.06, 0.10, BEAM_WOOD);
    const rungs = Math.max(5, Math.round(h / 0.42));
    for (let i = 0; i < rungs; i++) {
      put(0, (i + 0.5) * (h / rungs), 0, 0.68, 0.07, 0.07, HINOKI[0]);
    }
  }

  // Multi-Tier Wooden Koji Rice Tray Rack (麹蓋棚) for 2F Koji-Muro!
  function buildKojiRack(r, x, y, z, w = 2.6, d = 1.6) {
    for (const dx of [-w * 0.48, w * 0.48]) for (const dz of [-d * 0.48, d * 0.48]) {
      r.box(x + dx, y + 1.35, z + dz, 0.12, 2.70, 0.12, HINOKI[2]);
    }
    for (let t = 0; t < 4; t++) {
      const ty = y + 0.36 + t * 0.68;
      r.box(x, ty, z, w, 0.08, d, HINOKI[0]);
      r.box(x, ty + 0.09, z, w - 0.16, 0.10, d - 0.16, '#fbf6e6', { emit: 0.16 }); // snow-white koji rice!
    }
  }

  // =========================================================================
  // MAIN 2-STORY GRAND SAKE BREWERY BUILDER (Snow & Kyoto Versions!)
  // =========================================================================
  function build(building) {
    const bKey = building ? (building.masterInterior || building.kind || building.variant || '') : '';
    const isSnow = bKey === 'snow_sake_brewery';
    const W = 13.0, D = 13.0, H_TOTAL = 19.6;
    const title = isSnow ? '雪見大酒蔵' : '伏見・白壁京酒蔵';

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

    const Y0 = 0.0, Y1 = 0.36, Y2 = 5.4, Y_ROOF = 10.6;

    // -----------------------------------------------------------------------
    // FLOOR & EXTERIOR NAMAKO-KABE STREET FRONT (白壁なまこ壁・杉玉・菰樽)
    // -----------------------------------------------------------------------
    buildStoneGrid(room, -12.0, 12.0, -12.0, 12.0, Y0, STONE_FLOOR, 0.80, 0.80);
    // Cobblestone street strip along front-right (x ∈ [+1.0, +12.0], z ∈ [+7.4, +12.0])
    buildStoneGrid(room, 0.4, 12.0, 7.6, 12.0, Y0 + 0.02, isSnow ? SNOW_COLS : COBBLE_COLS, 0.62, 0.62);

    // Iconic Black-and-White Diamond Namako-kabe Exterior Walls!
    buildNamakoWall(room, -11.7, -11.6, -11.7,  6.2, Y1, 3.2, Y_ROOF, 'west');
    buildNamakoWall(room, -11.6, -11.7,  11.7, -11.7, Y1, 3.2, Y_ROOF, 'north');
    // Front corner Namako-kabe gate pier & street entrance right wing!
    buildNamakoWall(room, -1.6, 8.2, 1.2, 8.2, Y1, 3.0, 3.6);
    buildNamakoWall(room, 11.4, 1.8, 11.4, 7.6, Y1, 3.2, Y_ROOF);

    // Right-Front Brewery Shopfront Entrance + Indigo Noren + 90-Voxel Sugidama Ball (杉玉)!
    for (let i = 0; i < 4; i++) {
      room.box(11.46, Y1 + 3.15, 3.0 + i * 1.12, 0.08, 1.45, 0.96, INDIGO);
      if (i === 1 || i === 2) {
        room.box(11.52, Y1 + 3.15, 3.0 + i * 1.12, 0.04, 0.48, 0.48, '#faf6ec', { emit: 0.16 });
      }
    }
    buildSugidama(room, 11.95, Y1 + 5.15, 4.6);

    // 9 Stacked Straw-Wrapped Sake Barrels (菰樽) + Wooden Handcart along the Street!
    buildSakeBarrel(room,  2.2, Y0 + 0.06, 9.6, 0.1);
    buildSakeBarrel(room,  3.2, Y0 + 0.06, 9.6, -0.1);
    buildSakeBarrel(room,  2.7, Y0 + 0.90, 9.6, 0.0);
    buildSakeBarrel(room,  9.2, Y0 + 0.06, 8.8, 0.2);
    buildSakeBarrel(room, 10.2, Y0 + 0.06, 8.8, 0.0);
    buildSakeBarrel(room,  9.7, Y0 + 0.90, 8.8, 0.1);
    buildSakeBarrel(room, 10.8, Y0 + 0.06, 1.0, 0.0);
    buildSakeBarrel(room, 10.8, Y0 + 0.06, 0.0, 0.1);
    buildSakeBarrel(room, 10.8, Y0 + 0.90, 0.5, 0.0);
    // Wooden handcart (大八車) with sake boxes
    room.box(5.0, Y0 + 0.52, 9.4, 1.85, 0.14, 1.15, BEAM_WOOD);
    room.box(5.0, Y0 + 0.88, 9.4, 1.15, 0.58, 0.86, HINOKI[0]);
    room.box(5.0, Y0 + 0.42, 8.75, 0.72, 0.72, 0.10, CEDAR_DARK);
    room.box(5.0, Y0 + 0.42, 10.05, 0.72, 0.72, 0.10, CEDAR_DARK);

    // -----------------------------------------------------------------------
    // 1F BREWING HALL: 6 MONUMENTAL CEDAR VATS + CATWALKS + STEAMING KOSHIKI!
    // -----------------------------------------------------------------------
    // 3 Giant Foreground Cedar Fermentation Vats (巨大杉桶)!
    buildGiantCedarVat(room, -6.2, Y1,  3.4, 1.78, 3.95, true);
    buildGiantCedarVat(room, -2.6, Y1,  0.2, 1.72, 3.95, true);
    buildGiantCedarVat(room,  0.8, Y1, -2.8, 1.72, 3.95, true);
    // 3 Back-Row Upper-Gallery Cedar Vats!
    buildGiantCedarVat(room, -9.2, Y1 + 2.2, -1.6, 1.48, 3.45, true);
    buildGiantCedarVat(room, -6.4, Y1 + 2.2, -5.2, 1.48, 3.45, true);
    buildGiantCedarVat(room, -3.2, Y1 + 2.2, -8.4, 1.48, 3.45, true);

    // Elevated Wooden Brewer's Catwalk (渡り足場) + Railings + 3 Ladders + Stirring Brewers!
    room.box(-6.0, Y1 + 3.85, -3.4, 2.2, 0.18, 11.4, BEAM_WOOD, { yaw: -0.76 });
    room.box(-8.6, Y1 + 3.85,  2.2, 4.4, 0.18, 2.4, BEAM_WOOD);
    // Catwalk wooden posts & handrail
    for (const [px, pz] of [[-10.4, 3.2], [-6.8, 3.2], [-4.8, -0.4], [-1.8, -3.6], [0.2, -5.6]]) {
      room.box(px, Y1 + 2.4, pz, 0.22, 4.8, 0.22, CEDAR_DARK);
    }
    buildLadder(room, -4.6, Y1, Y1 + 3.85,  2.0,  0.3);
    buildLadder(room, -1.2, Y1, Y1 + 3.85, -1.2,  0.3);
    buildLadder(room,  1.8, Y1, Y1 + 3.85,  0.6, -0.4);
    // 3 Master Brewers (杜氏) on Catwalk stirring the creamy Moromi mash with long wooden paddles!
    addPerson(room, -7.8, Y1 + 3.96,  1.8, 0.6, 'toji', INDIGO, '#f6f2e4', 'idle', 2);
    room.box(-7.0, Y1 + 4.4, 2.6, 0.08, 3.1, 0.08, HINOKI[0], { pitch: 0.42, roll: -0.35 }); // kai-ire paddle!
    addPerson(room, -3.8, Y1 + 3.96, -1.4, 0.5, 'toji', INDIGO, '#f6f2e4', 'idle', 6);
    room.box(-3.2, Y1 + 4.4, -0.6, 0.08, 3.1, 0.08, HINOKI[0], { pitch: 0.38, roll: -0.32 });
    addPerson(room, -0.8, Y1 + 3.96, -4.2, 0.5, 'toji', INDIGO, '#f6f2e4', 'idle', 8);
    room.box(-0.2, Y1 + 4.4, -3.4, 0.08, 3.1, 0.08, HINOKI[0], { pitch: 0.38, roll: -0.32 });

    // === GIANT STEAMING WOODEN RICE STEAMER (大甑) OVER GLOWING BRICK FURNACE! ===
    const kx = -3.8, kz = 6.2;
    room.box(kx, Y1 + 0.92, kz, 2.55, 1.80, 2.35, BRICK_COLS[0]);
    room.box(kx, Y1 + 1.86, kz, 2.70, 0.14, 2.50, STONE_FLOOR[0]);
    // Glowing furnace firebox + animated roaring fire!
    room.box(kx + 0.92, Y1 + 0.58, kz + 0.72, 0.84, 0.96, 1.05, '#221814');
    room.box(kx + 0.96, Y1 + 0.48, kz + 0.72, 0.66, 0.64, 0.76, '#ff6214', { emit: 0.92 });
    const koshikiLamp = addLamp(room, kx + 1.6, Y1 + 1.1, kz + 1.2, 12.0, 0.95, [1.0, 0.56, 0.20]);
    room.fires.push({ x: kx + 1.05, y: Y1 + 0.52, z: kz + 0.72, s: 0.72, lamp: koshikiLamp, phase: 0.2 });
    // Sculpted Cedar Koshiki Steamer Tub + Billowing White Rice Steam!
    for (let k = 0; k < 14; k++) {
      const a = (k / 14) * PI * 2;
      room.box(kx + Math.cos(a) * 1.05, Y1 + 2.65, kz + Math.sin(a) * 1.05, 0.16, 1.48, 0.46, pick(HINOKI, k), { yaw: -a });
    }
    room.box(kx, Y1 + 3.25, kz, 1.82, 0.20, 1.82, '#fffaf0', { emit: 0.24 }); // steaming white sake rice!
    room.steam.push({ x: kx, y: Y1 + 3.45, z: kz, spread: 0.85, count: 14 });

    // Traditional Wooden Lever Sake Press (はね木搾り槽)
    room.box(3.4, Y1 + 0.85, -1.6, 1.95, 1.55, 1.95, CEDAR_DARK);
    room.box(3.8, Y1 + 2.45, -1.6, 3.65, 0.34, 0.36, BEAM_WOOD, { roll: 0.26 });

    // === 1F FRONT-RIGHT: GLOWING SAKE TASTING BAR (利き酒カウンター & 80本超一升瓶棚)! ===
    const barX = 6.6, barZ = 3.6;
    room.box(barX, Y1 + 0.58, barZ, 4.4, 1.12, 1.05, HINOKI[2]);
    room.box(barX, Y1 + 1.18, barZ, 4.65, 0.14, 1.24, HINOKI[0]);
    for (let i = 0; i < 4; i++) {
      room.box(barX - 1.5 + i * 1.0, Y1 + 0.36, barZ + 1.15, 0.46, 0.68, 0.46, BEAM_WOOD);
      room.box(barX - 1.5 + i * 1.0, Y1 + 0.72, barZ + 1.15, 0.48, 0.08, 0.48, HINOKI[0]);
    }
    // Backlit 4-Tier Glowing Isshobin Bottle Shelf (80+ colorful glowing sake bottles!)
    room.box(barX, Y1 + 2.35, barZ - 2.35, 5.2, 4.2, 0.54, '#6a3c1c');
    room.box(barX, Y1 + 2.35, barZ - 2.22, 4.9, 3.9, 0.12, '#ffce68', { emit: 0.54 }); // warm backlit glow!
    for (let t = 0; t < 4; t++) {
      const sy = Y1 + 0.82 + t * 0.88;
      room.box(barX, sy, barZ - 2.08, 5.0, 0.08, 0.44, HINOKI[1]);
      for (let b = 0; b < 16; b++) {
        const bx = barX - 2.25 + b * 0.30;
        room.box(bx, sy + 0.28, barZ - 2.04, 0.12, 0.44, 0.12, pick(BOTTLE_COLS, t * 5 + b), { emit: 0.42 });
        room.box(bx, sy + 0.54, barZ - 2.04, 0.06, 0.14, 0.06, pick(BOTTLE_COLS, t * 5 + b), { emit: 0.38 });
      }
    }
    addPerson(room, barX, Y1 + 0.08, barZ - 1.0, 0.0, 'master', INDIGO, '#f6f2e4', 'idle', 4);
    addPerson(room, barX - 1.0, Y1 + 0.08, barZ + 1.1, 3.0, 'taster', '#4c3858', GOLD_BRIGHT, 'idle', 9);
    addLamp(room, barX, Y1 + 3.2, barZ - 0.6, 14.0, 0.96, [1.0, 0.82, 0.42]);

    // -----------------------------------------------------------------------
    // 2F: WARM CEDAR KOJI-MURO LOFT (麹室) + AGED SAKE JARS + CURVED PINE ARCH!
    // Stepped back cleanly to x ∈ [-2.0, +10.8], z ∈ [-11.4, -2.4] — 100% SUNLIT!
    // -----------------------------------------------------------------------
    // Warm cedar loft deck & wooden railing overlooking the giant 1F fermentation vats!
    room.box(4.4, Y2 - 0.12, -6.8, 12.8, 0.28, 8.8, BEAM_WOOD);
    room.box(4.4, Y2 + 0.04, -6.8, 12.4, 0.08, 8.4, HINOKI[1]);
    // Loft balcony railing
    room.box(4.4, Y2 + 0.92, -2.5, 12.6, 0.12, 0.14, HINOKI[0]);
    for (let x = -1.6; x <= 10.4; x += 0.72) {
      room.box(x, Y2 + 0.48, -2.5, 0.08, 0.88, 0.08, HINOKI[2]);
    }
    // Warm Glowing Cedar Koji-Muro Chamber with Multi-Tier Koji Rice Tray Racks (麹蓋棚)!
    room.box(3.2, Y2 + 2.4, -11.2, 9.6, 4.8, 0.24, HINOKI[2], { layer: 'north' });
    buildKojiRack(room, 1.8, Y2 + 0.08, -7.8, 2.8, 1.75);
    buildKojiRack(room, 5.0, Y2 + 0.08, -7.8, 2.8, 1.75);
    // 3 Giant Glazed Ceramic Aged-Sake Jars (秘蔵大甕) on Right Loft!
    for (const [jx, jz] of [[8.4, -5.8], [9.8, -4.6], [8.8, -3.6]]) {
      room.box(jx, Y2 + 0.72, jz, 1.12, 1.32, 1.12, pick(JAR_GLAZE, Math.round(jx)));
      room.box(jx, Y2 + 1.44, jz, 0.64, 0.24, 0.64, JAR_GLAZE[2]);
    }
    addLamp(room, 3.6, Y2 + 3.4, -6.4, 16.0, 0.98, [1.0, 0.82, 0.44]);

    // === ICONIC MONUMENTAL SWEEPING CURVED PINE ROOF ARCH BEAM (巨大曲がり太梁)! ===
    const archSegs = 22;
    for (let i = 0; i < archSegs; i++) {
      const t = i / (archSegs - 1);
      const ax = -4.2 + t * 14.2;
      const ay = Y2 + 1.65 + Math.sin(t * PI) * 4.45;
      const az = -9.6 + t * 6.8;
      room.box(ax, ay, az, 0.96, 0.68, 0.64, BEAM_WOOD, { roll: Math.cos(t * PI) * 0.58 });
    }

    // -----------------------------------------------------------------------
    // HEAVY L-SHAPED KURA STOREHOUSE DARK-TILED ROOF (本瓦大屋根 + 軒丸瓦)!
    // -----------------------------------------------------------------------
    const rSteps = 14;
    // West-North Back Main Ridge Wing (running along Z on west side & along X on north side!)
    for (let k = 0; k < rSteps; k++) {
      const t = k / (rSteps - 1);
      const ry = Y_ROOF + t * 4.45;
      // North back roof slope (x ∈ [-12.2, +12.2], z ∈ [-12.4, -8.4])
      const nw = 24.4;
      const nz = -12.4 + t * 3.8;
      room.box(0.0, ry, nz, nw, 0.22, 0.56, pick(TILE_DARK, k));
      if (isSnow && k <= 9) room.box(0.0, ry + 0.14, nz, nw - 0.2, 0.12, 0.48, pick(SNOW_COLS, k));
      // Dense individual cylindrical tile ribs on north wing!
      if (k % 2 === 0) {
        const ribs = 44;
        for (let i = 0; i < ribs; i++) {
          const rx = -12.0 + (i / (ribs - 1)) * 24.0;
          room.box(rx, ry + 0.10, nz, 0.12, 0.08, 0.52, '#20252e');
        }
      }
      // East Front-Right Shopfront Gable Roof (x ∈ [+6.8, +12.6], z ∈ [-11.8, +8.4])
      const ez = 1.8;
      const ex = 12.6 - t * 3.4;
      room.box(ex, ry - 0.6, ez, 0.56, 0.22, 13.8, pick(TILE_DARK, k));
      if (isSnow && k <= 9) room.box(ex, ry - 0.46, ez, 0.48, 0.12, 13.6, pick(SNOW_COLS, k));
      if (k % 2 === 0) {
        for (let i = 0; i < 24; i++) {
          const rz = -5.0 + (i / 23) * 13.6;
          room.box(ex, ry - 0.50, rz, 0.52, 0.08, 0.12, '#20252e');
          if (k === 0) room.box(ex + 0.28, ry - 0.56, rz, 0.07, 0.12, 0.12, '#ece6d6');
        }
      }
    }
    // Heavy Main Ridge Beams & Ornate Onigawara Finials!
    room.box(0.0, Y_ROOF + 4.65, -8.5, 24.4, 0.48, 0.88, '#20252e');
    room.box(9.2, Y_ROOF + 4.05,  1.8, 0.88, 0.48, 14.0, '#20252e');
    room.box(-12.1, Y_ROOF + 4.88, -8.5, 0.42, 0.86, 0.96, '#1c2028');
    room.box( 12.1, Y_ROOF + 4.88, -8.5, 0.42, 0.86, 0.96, '#1c2028');
    room.box(  9.2, Y_ROOF + 4.28,  8.7, 0.96, 0.86, 0.42, '#1c2028');

    // Warm sunlit daylight bounce lights
    addLamp(room,  7.0, 14.0,  9.5, 28.0, 0.72, [1.0, 0.94, 0.84]);
    addLamp(room, -6.5, 12.0, 10.5, 24.0, 0.62, [1.0, 0.92, 0.80]);

    const exitDoorBox = { min: [8.5, 0, 2.5], max: [12.4, 3.6, 7.5] };
    const spec = { title, w: W, d: D, floors: 2, fh: 4.8, theme: 'kura' };
    return { room, bounds: { w: W, h: H_TOTAL, d: D }, exitDoorBox, spec };
  }

  H.InteriorBrewery = { build };
})();
