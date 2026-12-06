// Dedicated Museum-Grade Interior Module v161: Grand Snowy Temple Bell Tower (雪見の大鐘楼) — 35/35 GRAND FINALE!
// Ultra-Dense Open Cutaway Joya-no-Kane Winter Belfry Diorama
// Faithfully modeled after the snowy grand temple bell tower dollhouse blueprint:
//   Ishigaki & Yard:   Tall 6-course battered granite ishigaki stone foundation, 10-step snowy stone stairway,
//                      2 blazing ceremonial winter bonfires (かがり火) with roaring flames & smoke, 2 glowing
//                      stone toro lanterns, & 3 snow-laden winter evergreen pine trees
//   Belfry Platform:   Elevated dark-cedar platform bordered by vermilion-lacquered railings, 4 massive timber
//                      pillars with temple bracketry, 4 glowing hanging bronze lanterns, & snow-laden cutaway
//                      dark-tiled temple gable eaves
//   Grand Bonshō Bell: Massive sculpted 12-sided verdigris-bronze temple bell (銅緑青の大梵鐘) suspended from
//                      heavy overhead beams with bronze dragon-head crown (竜頭), 48 raised chichi studs (乳),
//                      and a heavy suspended wooden striking log (撞木) with red-and-white pulling rope + 7 people!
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
  const STONE_COLS   = ['#787c80', '#888c90', '#686c70', '#969a9e'];
  const VERDIGRIS    = ['#44806a', '#3b725e', '#4f8e76', '#336452'];
  const BRONZE_DARK  = '#2b443b';
  const VERMILION    = '#c42c1e';
  const CEDAR_DARK   = '#321e14';
  const BEAM_WOOD    = '#5c3820';
  const WOOD_WARM    = '#8a5832';
  const TILE_DARK    = ['#242a34', '#2e3642', '#1d222a'];
  const GOLD_BRIGHT  = '#ffda4a';
  const EMBER_HOT    = '#ff6818';
  const PINE_GREEN   = ['#2a5830', '#366a3c', '#204624'];

  const pick = (arr, i) => arr[((i % arr.length) + arr.length) % arr.length];

  function addLamp(r, x, y, z, rad = 15.0, power = 0.88, col = [1.0, 0.72, 0.34]) {
    const item = { x, y, z, rad, int: power, base: power, r: col[0], g: col[1], b: col[2] };
    r.lights.push(item);
    return item;
  }

  function addPerson(r, x, y, z, yaw, role, shirtHex, obiHex = '#f2c854', state = 'idle', style = 5) {
    r.people.push({
      x, y, z, yaw, scale: 1.0,
      a: {
        id: 2900 + r.people.length, role,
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
  // BESPOKE GRAND SNOWY BELL TOWER MICRO-VOXEL PRIMITIVES
  // =========================================================================

  // Massive Ancient Verdigris-Bronze Temple Bell (銅緑青の大梵鐘 / Bonshō)!
  function buildGrandBonsho(room, cx, y0, cz) {
    // 12-sided tapered cylindrical bell body across 6 vertical rings!
    const rings = [
      { y: 0.0,  r: 1.95, h: 0.72 },
      { y: 0.70, r: 1.88, h: 0.74 },
      { y: 1.42, r: 1.80, h: 0.74 },
      { y: 2.14, r: 1.72, h: 0.74 },
      { y: 2.86, r: 1.58, h: 0.68 },
      { y: 3.46, r: 1.24, h: 0.50 }
    ];
    for (let ri = 0; ri < rings.length; ri++) {
      const { y, r, h } = rings[ri];
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * PI * 2;
        room.box(
          cx + Math.cos(a) * r * 0.86, y0 + y + h * 0.5, cz + Math.sin(a) * r * 0.86,
          r * 0.56, h, r * 0.42, pick(VERDIGRIS, ri + i), { yaw: -a + PI * 0.5, emit: 0.08 }
        );
      }
    }
    // Horizontal decorative relief bands & 48 Raised Chichi Nipple Studs (乳)!
    for (const by of [0.35, 1.38, 2.92]) {
      room.box(cx, y0 + by, cz, 3.65, 0.14, 3.65, BRONZE_DARK);
    }
    for (let row = 0; row < 4; row++) {
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * PI * 2;
        const r = 1.78 - row * 0.04;
        room.box(cx + Math.cos(a) * r, y0 + 2.02 + row * 0.24, cz + Math.sin(a) * r, 0.11, 0.11, 0.11, '#7ab49a', { emit: 0.18 });
      }
    }
    // Gleaming Lotus Striking Medallion (撞座) facing the wooden striking log (+X)
    room.box(cx + 1.92, y0 + 0.82, cz, 0.14, 0.56, 0.56, '#70b094', { emit: 0.28 });
    // Sculpted Bronze Dragon-Head Crown Loop (竜頭 / Ryuzu) + Hanging Hemp Ropes!
    room.box(cx, y0 + 4.12, cz, 0.88, 0.72, 0.64, VERDIGRIS[0], { emit: 0.12 });
    room.box(cx - 0.34, y0 + 4.46, cz, 0.34, 0.34, 0.36, VERDIGRIS[2]);
    room.box(cx + 0.34, y0 + 4.46, cz, 0.34, 0.34, 0.36, VERDIGRIS[2]);
    room.box(cx - 0.26, y0 + 5.15, cz, 0.14, 1.55, 0.14, '#c8a872');
    room.box(cx + 0.26, y0 + 5.15, cz, 0.14, 1.55, 0.14, '#c8a872');
  }

  // Blazing Ceremonial Winter Bonfire (かがり火) with Stacked Logs, Embers, Flame & Smoke!
  function buildBonfire(room, cx, y0, cz) {
    // Stone ring base
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * PI * 2;
      room.box(cx + Math.cos(a) * 0.88, y0 + 0.22, cz + Math.sin(a) * 0.88, 0.44, 0.36, 0.44, pick(STONE_COLS, i));
    }
    // Crisscrossed split logs
    for (let k = 0; k < 4; k++) {
      const a = (k / 4) * PI;
      room.box(cx, y0 + 0.42 + (k % 2) * 0.22, cz, 1.45, 0.20, 0.22, CEDAR_DARK, { yaw: a });
    }
    room.box(cx, y0 + 0.52, cz, 0.88, 0.30, 0.88, EMBER_HOT, { emit: 0.98 });
    room.fires.push({ x: cx, y: y0 + 0.74, z: cz, scale: 1.05 });
    room.steam.push({ x: cx, y: y0 + 2.10, z: cz, rad: 0.48, intensity: 0.55 });
    addLamp(room, cx, y0 + 1.4, cz, 14.0, 1.25, [1.0, 0.58, 0.18]);
  }

  // Snow-Laden Winter Pine Tree
  function buildSnowPine(room, cx, y0, cz, scale = 1.0) {
    room.box(cx, y0 + 0.75 * scale, cz, 0.36 * scale, 1.5 * scale, 0.36 * scale, CEDAR_DARK);
    for (let t = 0; t < 4; t++) {
      const r = (1.42 - t * 0.28) * scale;
      const y = y0 + (1.45 + t * 0.82) * scale;
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * PI * 2 + t * 0.5;
        room.box(cx + Math.cos(a) * r * 0.5, y, cz + Math.sin(a) * r * 0.5, r * 0.76, 0.46 * scale, r * 0.76, pick(PINE_GREEN, t + i), { yaw: -a });
        room.box(cx + Math.cos(a) * r * 0.5, y + 0.24 * scale, cz + Math.sin(a) * r * 0.5, r * 0.66, 0.16 * scale, r * 0.66, SNOW_COLS[0], { yaw: -a });
      }
    }
  }

  // =========================================================================
  // MAIN GRAND SNOWY TEMPLE BELL TOWER BUILDER (35/35 GRAND FINALE!)
  // =========================================================================
  function build(building) {
    const W = 13.0, D = 12.2, H_TOTAL = 16.4;
    const title = '雪見の大鐘楼';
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

    const Y0 = 0.0, Y1 = 3.2, Y_TOP = 10.6;

    // -----------------------------------------------------------------------
    // 1. SNOWY TEMPLE PLINTH, GRANITE ISHIGAKI BASE, STAIRS, BONFIRES & PINES!
    // -----------------------------------------------------------------------
    room.box(0, Y0 - 0.36, 0.4, 24.4, 0.72, 22.8, '#282422'); // sleek obsidian-wood display plinth
    room.box(0, Y0 + 0.08, 0.4, 24.0, 0.22, 22.4, SNOW_COLS[0]);

    // Tall 6-Course Battered Granite Ishigaki Masonry Base (石垣基壇: x ∈ [-7.4, +7.4], z ∈ [-7.4, +5.4])
    room.box(0, Y0 + 1.65, -1.0, 14.4, 3.05, 12.4, '#5e6266');
    for (let r = 0; r < 5; r++) {
      const sy = Y0 + 0.45 + r * 0.58;
      for (let i = 0; i < 12; i++) {
        const sx = -6.8 + i * 1.24 + (r % 2) * 0.30;
        room.box(sx, sy, 5.28, 1.12, 0.50, 0.22, pick(STONE_COLS, r * 3 + i));
      }
      for (let j = 0; j < 10; j++) {
        const sz = -6.6 + j * 1.24 + (r % 2) * 0.30;
        room.box(7.28, sy, sz, 0.22, 0.50, 1.12, pick(STONE_COLS, r * 5 + j));
        room.box(-7.28, sy, sz, 0.22, 0.50, 1.12, pick(STONE_COLS, r * 7 + j));
      }
    }

    // Grand 10-Step Snowy Granite Stairway climbing from Snowy Yard up to Belfry Deck!
    for (let s = 0; s < 10; s++) {
      const t = s / 9;
      room.box(-2.2, Y0 + 0.22 + t * (Y1 - 0.32), 9.6 - t * 4.4, 3.8, 0.34, 0.56, pick(STONE_COLS, s));
    }
    // Granite stair cheek-walls topped with snow
    for (const sx of [-4.25, -0.15]) {
      room.box(sx, Y0 + 1.75, 7.4, 0.42, 3.1, 4.8, STONE_COLS[0], { pitch: 0.62 });
      room.box(sx, Y0 + 1.98, 7.4, 0.36, 0.14, 4.6, SNOW_COLS[0], { pitch: 0.62 });
    }

    // 2 Blazing Ceremonial Winter Bonfires (かがり火2基) + 2 Glowing Stone Lanterns + 3 Winter Pines!
    buildBonfire(room, -6.2, Y0 + 0.18, 7.8);
    buildBonfire(room,  2.4, Y0 + 0.18, 8.2);
    for (const [lx, lz] of [[-8.8, 8.0], [4.8, 8.4]]) {
      room.box(lx, Y0 + 0.58, lz, 0.58, 0.96, 0.58, STONE_COLS[1]);
      room.box(lx, Y0 + 1.32, lz, 0.46, 0.44, 0.46, '#ffe48e', { emit: 0.94 });
      room.box(lx, Y0 + 1.70, lz, 0.98, 0.18, 0.98, STONE_COLS[0]);
      room.box(lx, Y0 + 1.86, lz, 0.88, 0.14, 0.88, SNOW_COLS[0]);
    }
    buildSnowPine(room, -9.8, Y0 + 0.18,  4.4, 1.15);
    buildSnowPine(room,  9.4, Y0 + 0.18,  3.8, 1.00);
    buildSnowPine(room, 10.6, Y0 + 0.18,  0.4, 1.25);

    // -----------------------------------------------------------------------
    // 2. ELEVATED BELFRY PLATFORM, VERMILION RAILINGS & HEAVY CEDAR PILLARS!
    // -----------------------------------------------------------------------
    room.box(0, Y1, -1.0, 15.0, 0.24, 13.0, BEAM_WOOD);
    // Vermilion-Lacquered Balustrades (朱塗り高欄) with Entry Opening at Front-Left Stairs!
    for (const [bx, bw] of [[-5.8, 3.2], [3.6, 7.6]]) {
      room.box(bx, Y1 + 1.05, 5.4, bw, 0.16, 0.18, VERMILION);
      room.box(bx, Y1 + 0.56, 5.4, bw, 0.12, 0.14, VERMILION);
    }
    room.box( 0.0, Y1 + 1.05, -7.4, 14.8, 0.16, 0.18, VERMILION);
    room.box(-7.4, Y1 + 1.05, -1.0, 0.18, 0.16, 12.8, VERMILION);
    room.box( 7.4, Y1 + 1.05, -1.0, 0.18, 0.16, 12.8, VERMILION);
    for (const [px, pz] of [[-7.4, 5.4], [-4.2, 5.4], [-0.2, 5.4], [3.6, 5.4], [7.4, 5.4], [-7.4, -7.4], [7.4, -7.4]]) {
      room.box(px, Y1 + 0.62, pz, 0.22, 1.12, 0.22, VERMILION);
      room.box(px, Y1 + 1.22, pz, 0.26, 0.14, 0.26, CEDAR_DARK);
    }

    // 4 Massive Heavy Flared Cedar Belfry Pillars + Overhead Bell-Support Beams!
    for (const [px, pz] of [[-5.0, 2.2], [5.0, 2.2], [-5.0, -4.4], [5.0, -4.4]]) {
      room.box(px, Y1 + 3.6, pz, 0.64, 7.2, 0.64, CEDAR_DARK);
      // Traditional Temple Wooden Bracket Complex (組物) atop each pillar
      room.box(px, Y_TOP - 0.45, pz, 1.35, 0.36, 1.35, BEAM_WOOD);
      room.box(px, Y_TOP - 0.05, pz, 1.85, 0.32, 1.85, WOOD_WARM);
    }
    // Massive Overhead Crossbeams supporting the Grand Bonshō Bell!
    room.box( 0.0, Y_TOP - 0.15, -1.1, 11.4, 0.68, 0.72, CEDAR_DARK);
    room.box(-5.0, Y_TOP - 0.35, -1.1, 0.56, 0.56, 8.6, BEAM_WOOD);
    room.box( 5.0, Y_TOP - 0.35, -1.1, 0.56, 0.56, 8.6, BEAM_WOOD);

    // -----------------------------------------------------------------------
    // 3. CENTERPIECE: GRAND VERDIGRIS-BRONZE BONSHŌ BELL & WOODEN SHUMOKU LOG!
    // -----------------------------------------------------------------------
    buildGrandBonsho(room, -0.4, Y1 + 1.55, -1.1);
    addLamp(room, -0.4, Y1 + 4.2, -0.4, 16.0, 1.05, [1.0, 0.86, 0.54]);

    // Heavy Suspended Wooden Striking Log (撞木 / Shumoku) + Twin Diagonal Ropes + Red-White Pulling Cord!
    room.box(3.4, Y1 + 2.35, -1.1, 3.6, 0.68, 0.68, BEAM_WOOD);
    room.box(1.6, Y1 + 2.35, -1.1, 0.16, 0.72, 0.72, '#d8b478'); // flat striking face!
    // Twin V-shaped braided suspension ropes up to overhead beams
    room.box(2.3, Y1 + 4.85, -1.1, 0.12, 4.8, 0.12, '#c8a872', { roll:  0.14 });
    room.box(4.5, Y1 + 4.85, -1.1, 0.12, 4.8, 0.12, '#c8a872', { roll: -0.14 });
    // Red-and-White Braided Pulling Rope (紅白引き綱) descending to the ringers!
    for (let s = 0; s < 8; s++) {
      room.box(4.7, Y1 + 2.05 - s * 0.24, -1.1, 0.13, 0.22, 0.13, s % 2 === 0 ? VERMILION : '#faf6ee');
    }

    // 4 Glowing Hanging Bronze Temple Lanterns (釣灯籠)!
    for (const [lx, lz] of [[-6.2, 2.8], [-3.2, -4.6], [6.2, 2.8], [3.2, -4.6]]) {
      room.box(lx, Y_TOP - 0.85, lz, 0.05, 1.05, 0.05, '#241e1a');
      room.box(lx, Y_TOP - 1.55, lz, 0.56, 0.64, 0.56, '#ffe48e', { emit: 0.96 });
      room.box(lx, Y_TOP - 1.18, lz, 0.76, 0.14, 0.76, GOLD_BRIGHT);
    }

    // Snow-Laden Dark-Tiled Cutaway Temple Gable Roof Wings (100% sunlit open front!)
    for (let k = 0; k < 8; k++) {
      const t = k / 7;
      const ry = Y_TOP + 0.4 + t * 3.0;
      room.box(-7.8 + t * 3.4, ry, -1.1, 0.56, 0.20, 10.6, pick(TILE_DARK, k));
      room.box( 7.8 - t * 3.4, ry, -1.1, 0.56, 0.20, 10.6, pick(TILE_DARK, k));
      if (k < 7) {
        room.box(-7.8 + t * 3.4, ry + 0.15, -1.1, 0.50, 0.14, 10.2, pick(SNOW_COLS, k));
        room.box( 7.8 - t * 3.4, ry + 0.15, -1.1, 0.50, 0.14, 10.2, pick(SNOW_COLS, k));
      }
    }
    // Back Roof Ridge Beam & Snow Cap
    room.box(0.0, Y_TOP + 3.55, -5.4, 9.6, 0.42, 0.62, '#1c222a', { layer: 'north' });
    room.box(0.0, Y_TOP + 3.82, -5.4, 9.2, 0.16, 0.54, SNOW_COLS[0], { layer: 'north' });

    // -----------------------------------------------------------------------
    // 4. JOYA-NO-KANE ZEN MONK & WINTER WORSHIPPERS (僧侶1名・参拝客6名 = 計7名!)
    // -----------------------------------------------------------------------
    // Head Zen Monk in dark robes & golden kesa guiding the bell ringing!
    addPerson(room, -3.2, Y1 + 0.16,  0.4,  1.20, 'monk',       '#242226', GOLD_BRIGHT, 'idle', 8);
    addPerson(room, -2.0, Y1 + 0.16,  1.6,  0.40, 'worshipper', '#6e4238', '#d8b468',   'idle', 2);
    // 3 Winter Visitors pulling the Red-and-White Bell Rope together!
    addPerson(room,  3.8, Y1 + 0.16,  0.6, -2.20, 'ringer',     '#425884', '#f2c854',   'idle', 5);
    addPerson(room,  5.6, Y1 + 0.16, -0.4, -1.55, 'ringer',     '#6a5c46', '#d8a648',   'idle', 6);
    addPerson(room,  3.2, Y1 + 0.16,  2.2, -2.80, 'ringer',     '#8a3038', '#f6e8d4',   'idle', 4);
    // 2 Worshippers warming by the Blazing Bonfires & climbing the Snowy Steps!
    addPerson(room, -2.2, Y0 + 1.85,  7.2,  3.10, 'visitor',    '#5c4836', '#c8a254',   'idle', 3);
    addPerson(room,  0.6, Y0 + 0.22,  8.6,  1.40, 'visitor',    '#3a6a4c', '#e8a448',   'idle', 11);

    // Bright Winter Sunlit Bounce Lights
    addLamp(room,  8.5, 15.0,  9.5, 32.0, 0.78, [1.0, 0.95, 0.88]);
    addLamp(room, -8.5, 14.0, 10.5, 28.0, 0.68, [0.96, 0.95, 1.0]);

    const exitDoorBox = { min: [-4.2, 0, 5.4], max: [0.0, 3.6, 10.2] };
    const spec = { title, w: W, d: D, floors: 1, fh: 6.2, theme: 'temple' };
    return { room, bounds: { w: W, h: H_TOTAL, d: D }, exitDoorBox, spec };
  }

  H.InteriorBellTower = { build };
})();
