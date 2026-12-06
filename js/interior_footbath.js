// Dedicated Museum-Grade Interior Module v159: Snowy Hinoki Footbath Pavilion (雪見の檜足湯処)
// Crisp Open-Air Cutaway Hinoki Pavilion + Steaming Central Turquoise Footbath Diorama
// Faithfully modeled after the snowy hinoki footbath dollhouse blueprint:
//   Snowy Garden:     Snowy cobblestone entry path, 2 glowing stone toro lanterns, cute snowman with carrot nose,
//                     snow-laden winter evergreen pines, & green bamboo groves dusted with snow
//   Hinoki Pavilion:  L-shaped golden hinoki wood pavilion with dark cedar corner pillars, snow-laden dark-tiled
//                     cutaway roof eaves, carved wooden signboard ("雪見の檜足湯処"), & 4 glowing amber lanterns
//   Central Footbath: Large glowing turquoise steaming hinoki-rimmed footbath pool with a sculpted mossy volcanic
//                     rock & green bamboo spout pouring shimmering hot-spring water, wide golden hinoki seating
//                     benches & backrests, white folded towel rack, geta sandal rack, hot tea counter with
//                     steaming tetsubin kettle, & 4 cozy winter visitors soaking their feet!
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
  const STONE_COLS   = ['#7e8286', '#8e9296', '#6e7276'];
  const WATER_TURQ   = '#56e0dc';
  const WATER_GLOW   = '#82f6f2';
  const CEDAR_DARK   = '#3a2216';
  const BEAM_WOOD    = '#684024';
  const HINOKI       = ['#e0b46e', '#e8be78', '#d6aa64', '#ecc480'];
  const TILE_DARK    = ['#282e38', '#333a46', '#21262e'];
  const BAMBOO_GREEN = ['#4c8a3c', '#5e9e4a', '#3e7830'];
  const MOSS_GREEN   = '#4e8434';
  const PINE_GREEN   = ['#2a5830', '#366a3c', '#204624'];

  const pick = (arr, i) => arr[((i % arr.length) + arr.length) % arr.length];

  function addLamp(r, x, y, z, rad = 14.0, power = 0.85, col = [1.0, 0.80, 0.42]) {
    const item = { x, y, z, rad, int: power, base: power, r: col[0], g: col[1], b: col[2] };
    r.lights.push(item);
    return item;
  }

  function addPerson(r, x, y, z, yaw, role, shirtHex, obiHex = '#f2c854', state = 'idle', style = 5) {
    r.people.push({
      x, y, z, yaw, scale: 1.0,
      a: {
        id: 2700 + r.people.length, role,
        shirt: rgb(shirtHex), obi: rgb(obiHex),
        hair: rgb('#1d1818'), skin: rgb('#f6d8c4'),
        hat: null, hatStyle: 0,
        charStyle: Math.abs(style) % 14,
        state: state === 'stand' ? 'idle' : state,
        carry: null, gesture: null, talkTime: 0
      }
    });
  }

  // Snow-Laden Pine Tree
  function buildSnowPine(room, cx, y0, cz, scale = 1.0) {
    room.box(cx, y0 + 0.7 * scale, cz, 0.34 * scale, 1.4 * scale, 0.34 * scale, CEDAR_DARK);
    for (let t = 0; t < 4; t++) {
      const r = (1.35 - t * 0.28) * scale;
      const y = y0 + (1.35 + t * 0.78) * scale;
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * PI * 2 + t * 0.5;
        room.box(cx + Math.cos(a) * r * 0.5, y, cz + Math.sin(a) * r * 0.5, r * 0.75, 0.46 * scale, r * 0.75, pick(PINE_GREEN, t + i), { yaw: -a });
        room.box(cx + Math.cos(a) * r * 0.5, y + 0.24 * scale, cz + Math.sin(a) * r * 0.5, r * 0.65, 0.16 * scale, r * 0.65, SNOW_COLS[0], { yaw: -a });
      }
    }
  }

  // Green Winter Bamboo Grove Cluster
  function buildBambooCluster(room, cx, y0, cz, count = 6, height = 4.2) {
    for (let i = 0; i < count; i++) {
      const bx = cx + ((i % 3) - 1) * 0.46;
      const bz = cz + (Math.floor(i / 3) - 0.5) * 0.48;
      const h = height * (0.75 + (i % 3) * 0.16);
      room.box(bx, y0 + h * 0.5, bz, 0.16, h, 0.16, pick(BAMBOO_GREEN, i));
      room.box(bx + 0.22, y0 + h * 0.78, bz, 0.42, 0.14, 0.24, BAMBOO_GREEN[1]);
      room.box(bx + 0.22, y0 + h * 0.84, bz, 0.34, 0.08, 0.20, SNOW_COLS[0]);
    }
  }

  // Glowing Amber Oval Lantern
  function buildAmberLantern(room, x, y, z) {
    room.box(x, y + 0.56, z, 0.04, 0.36, 0.04, '#221a16');
    room.box(x, y + 0.38, z, 0.38, 0.10, 0.38, '#1c1818');
    room.box(x, y - 0.38, z, 0.36, 0.10, 0.36, '#1c1818');
    room.box(x, y, z, 0.68, 0.68, 0.68, '#ffda54', { emit: 0.98 });
  }

  // =========================================================================
  // MAIN SNOWY HINOKI FOOTBATH PAVILION BUILDER
  // =========================================================================
  function build(building) {
    const W = 12.2, D = 11.2, H_TOTAL = 12.0;
    const title = '雪見の檜足湯処';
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

    const Y0 = 0.0, Y1 = 0.42, Y_TOP = 6.4;

    // -----------------------------------------------------------------------
    // 1. SNOWY PLINTH, COBBLESTONE PATH, STONE LANTERNS, SNOWMAN & WINTER GARDEN
    // -----------------------------------------------------------------------
    room.box(0, Y0 - 0.30, 0.2, 22.8, 0.60, 20.8, '#6c523c');
    room.box(0, Y0 + 0.08, 0.2, 22.4, 0.22, 20.4, SNOW_COLS[0]);

    // Front-Center Snowy Cobblestone Entry Path (x ∈ [-4.2, +0.4], z ∈ [+4.4, +9.8])
    for (let j = 0; j < 7; j++) for (let i = 0; i < 6; i++) {
      room.box(-3.8 + i * 0.72, Y0 + 0.18, 4.8 + j * 0.74, 0.64, 0.12, 0.66, (i + j) % 4 === 0 ? SNOW_COLS[1] : pick(STONE_COLS, i * 3 + j));
    }
    // 2 Glowing Stone Tōrō Lanterns flanking the entry path!
    for (const [lx, lz] of [[-4.8, 6.2], [0.8, 7.6]]) {
      room.box(lx, Y0 + 0.48, lz, 0.54, 0.76, 0.54, STONE_COLS[0]);
      room.box(lx, Y0 + 1.08, lz, 0.44, 0.42, 0.44, '#ffe48e', { emit: 0.94 });
      room.box(lx, Y0 + 1.44, lz, 0.92, 0.18, 0.92, STONE_COLS[1]);
      room.box(lx, Y0 + 1.58, lz, 0.82, 0.14, 0.82, SNOW_COLS[0]);
    }
    // Cute Snowman (雪だるま) with Carrot Nose at Front-Center!
    room.box(2.4, Y0 + 0.58, 8.2, 0.92, 0.82, 0.92, SNOW_COLS[0]);
    room.box(2.4, Y0 + 1.24, 8.2, 0.68, 0.62, 0.68, '#ffffff');
    room.box(2.26, Y0 + 1.34, 8.56, 0.08, 0.08, 0.05, '#1c1818');
    room.box(2.54, Y0 + 1.34, 8.56, 0.08, 0.08, 0.05, '#1c1818');
    room.box(2.40, Y0 + 1.24, 8.64, 0.10, 0.10, 0.24, '#f07822');

    // Snowy Pines & Green Bamboo Groves framing the Pavilion!
    buildSnowPine(room, -9.4, Y0 + 0.18,  4.4, 1.15);
    buildSnowPine(room,  2.4, Y0 + 0.18, -8.4, 1.10);
    buildBambooCluster(room, -7.8, Y0 + 0.18, -4.4, 6, 4.4);
    buildBambooCluster(room,  9.2, Y0 + 0.18,  2.2, 6, 4.0);
    buildBambooCluster(room,  4.4, Y0 + 0.18,  7.4, 4, 2.2);

    // -----------------------------------------------------------------------
    // 2. CENTRAL STEAMING TURQUOISE HINOKI FOOTBATH & MOSSY ROCK WATER SPOUT!
    // -----------------------------------------------------------------------
    // Outer Hinoki Timber Curb & Wide Bench Seating wrapping the Footbath!
    room.box(0.0, Y1 + 0.42, -0.4, 12.2, 0.84, 10.6, HINOKI[0]);
    // Glowing Turquoise Steaming Footbath Water Basin!
    room.box(0.0, Y1 + 0.68, 0.0, 8.2, 0.46, 6.8, WATER_TURQ, { emit: 0.62 });
    room.box(0.0, Y1 + 0.88, 0.0, 7.6, 0.10, 6.2, WATER_GLOW, { emit: 0.48 });
    room.water.push({ x: 0.0, y: Y1 + 0.94, z: 0.0, w: 8.0, d: 6.6 });
    room.steam.push({ x: -1.6, y: Y1 + 1.24, z:  0.4, rad: 1.05, intensity: 0.90 });
    room.steam.push({ x:  1.6, y: Y1 + 1.24, z: -0.4, rad: 1.05, intensity: 0.90 });

    // Sculpted Mossy Volcanic Rock & Green Bamboo Spout in the Center of the Footbath!
    room.box(0.0, Y1 + 1.22, 0.0, 2.25, 1.25, 2.05, STONE_COLS[2]);
    room.box(0.0, Y1 + 1.72, 0.0, 1.65, 0.64, 1.55, STONE_COLS[0]);
    room.box(0.0, Y1 + 1.54, 0.0, 1.95, 0.28, 1.85, MOSS_GREEN);
    room.box(0.0, Y1 + 2.06, 0.0, 1.25, 0.22, 1.15, MOSS_GREEN);
    // Green Bamboo Hot-Spring Spout (竹湯口) pouring sparkling water into the footbath!
    room.box( 0.85, Y1 + 1.85, -0.35, 0.24, 1.85, 0.24, BAMBOO_GREEN[0]);
    room.box( 0.15, Y1 + 2.38,  0.15, 1.75, 0.22, 0.22, BAMBOO_GREEN[1], { yaw: -0.45, roll: 0.22 });
    room.box(-0.55, Y1 + 1.56,  0.55, 0.16, 1.35, 0.16, '#a6fcfc', { emit: 0.82 });

    // Polished Hinoki Wooden Backrest Railings along Back-Left & Back-Right Benches!
    room.box(-6.0, Y1 + 1.55, -0.4, 0.22, 1.45, 10.6, HINOKI[1]);
    room.box( 0.0, Y1 + 1.55, -5.6, 12.2, 1.45, 0.22, HINOKI[1]);
    for (let s = 0; s < 12; s++) {
      room.box(-5.9, Y1 + 1.45, -5.0 + s * 0.86, 0.12, 1.15, 0.14, HINOKI[2]);
      room.box(-5.2 + s * 0.96, Y1 + 1.45, -5.5, 0.14, 1.15, 0.12, HINOKI[2]);
    }
    addLamp(room, 0.0, Y1 + 2.4, 0.0, 16.0, 1.15, [0.80, 0.98, 1.0]);

    // -----------------------------------------------------------------------
    // 3. OPEN-AIR HINOKI PAVILION FRAME, 4 GLOWING LANTERNS & SNOW-LADEN EAVES!
    // -----------------------------------------------------------------------
    // 3 Heavy Dark Cedar Corner Pillars (West-Front, North-West Corner, North-East)
    for (const [px, pz] of [[-6.1, 4.6], [-6.1, -5.6], [6.1, -5.6]]) {
      room.box(px, Y1 + 3.0, pz, 0.44, 6.0, 0.44, CEDAR_DARK);
    }
    // Warm Golden Hinoki Overhead Beams
    room.box(-6.1, Y_TOP - 0.35, -0.5, 0.36, 0.44, 11.4, HINOKI[0]);
    room.box( 0.0, Y_TOP - 0.35, -5.6, 12.8, 0.44, 0.36, HINOKI[0]);
    // Carved Wooden Signboard ("雪見の檜足湯処") mounted under the West Beam!
    room.box(-6.0, Y_TOP - 0.85, -0.5, 0.22, 1.05, 4.6, '#d8b478');
    for (let c = 0; c < 7; c++) {
      room.box(-5.86, Y_TOP - 0.85, -2.2 + c * 0.56, 0.04, 0.44, 0.28, '#1e1612');
    }
    // 4 Glowing Amber Chochin Lanterns hanging from Pavilion Beams!
    buildAmberLantern(room, -5.4, Y_TOP - 1.45,  2.8);
    buildAmberLantern(room, -4.4, Y_TOP - 1.45, -4.6);
    buildAmberLantern(room, -1.0, Y_TOP - 1.45, -4.8);
    buildAmberLantern(room,  4.8, Y_TOP - 1.45, -4.8);
    addLamp(room, -4.8, Y_TOP - 1.5, -1.0, 14.0, 0.92, [1.0, 0.78, 0.36]);
    addLamp(room,  2.2, Y_TOP - 1.5, -4.2, 14.0, 0.92, [1.0, 0.78, 0.36]);

    // Snow-Laden Dark-Tiled Cutaway L-Roof Eaves (100% open sunlit center!)
    for (let k = 0; k < 4; k++) {
      room.box(-6.3 - k * 0.28, Y_TOP + 0.55 - k * 0.22, -0.5, 0.38, 0.18, 12.6, pick(TILE_DARK, k));
      room.box(-6.3 - k * 0.28, Y_TOP + 0.70 - k * 0.22, -0.5, 0.34, 0.12, 12.2, SNOW_COLS[0]);
      room.box( 0.0, Y_TOP + 0.55 - k * 0.22, -5.8 - k * 0.28, 14.2, 0.18, 0.38, pick(TILE_DARK, k));
      room.box( 0.0, Y_TOP + 0.70 - k * 0.22, -5.8 - k * 0.28, 13.8, 0.12, 0.34, SNOW_COLS[0]);
    }

    // -----------------------------------------------------------------------
    // 4. WHITE TOWEL RACK, GETA SANDAL SHELF & STEAMING HOT TEA COUNTER!
    // -----------------------------------------------------------------------
    // Front-Left 3-Tier Fluffy White Towel Rack (白タオル棚)
    room.box(-6.6, Y1 + 1.35, 5.2, 0.78, 2.55, 1.95, HINOKI[1]);
    for (let t = 0; t < 3; t++) {
      room.box(-6.5, Y1 + 0.65 + t * 0.72, 4.7, 0.64, 0.32, 0.72, '#faf8f4', { emit: 0.16 });
      room.box(-6.5, Y1 + 0.65 + t * 0.72, 5.6, 0.64, 0.32, 0.72, '#f2f0ea', { emit: 0.16 });
    }
    // Front-Right Wooden Geta Sandal Shelf (下駄箱) & Steaming Hot Tea Counter!
    room.box(5.6, Y1 + 0.92, 5.2, 3.2, 1.68, 0.92, HINOKI[2]);
    for (let g = 0; g < 6; g++) {
      const gx = 4.4 + (g % 3) * 0.92, gy = Y1 + 0.45 + Math.floor(g / 3) * 0.68;
      room.box(gx - 0.16, gy, 5.2, 0.24, 0.14, 0.54, '#e0bc80');
      room.box(gx + 0.16, gy, 5.2, 0.24, 0.14, 0.54, '#e0bc80');
      room.box(gx, gy + 0.08, 5.2, 0.48, 0.06, 0.14, g % 2 === 0 ? '#c82428' : '#2a4678'); // geta straps!
    }
    // Hot Tea Counter with Steaming Tetsubin Kettle & Green Teacups!
    room.box(7.8, Y1 + 1.15, 3.6, 1.85, 2.15, 1.45, HINOKI[0]);
    room.box(7.8, Y1 + 2.48, 3.6, 0.68, 0.52, 0.68, '#383a3e'); // cast-iron kettle
    room.steam.push({ x: 7.8, y: Y1 + 2.86, z: 3.6, rad: 0.26, intensity: 0.62 });
    room.box(7.2, Y1 + 2.34, 4.1, 0.22, 0.22, 0.22, '#4a7a42'); // teacup

    // -----------------------------------------------------------------------
    // 5. 4 COZY WINTER VISITORS SOAKING THEIR FEET IN THE HINOKI FOOTBATH!
    // -----------------------------------------------------------------------
    addPerson(room, -4.8, Y1 + 0.88,  1.2,  1.50, 'guest', '#d46284', '#f8dc74', 'idle', 5);
    addPerson(room, -4.8, Y1 + 0.88, -2.4,  1.50, 'guest', '#8c6848', '#d8b468', 'idle', 2);
    addPerson(room, -1.6, Y1 + 0.88, -4.4,  0.10, 'guest', '#b82e38', '#f6e8d4', 'idle', 4);
    addPerson(room,  2.6, Y1 + 0.88, -4.4,  0.10, 'guest', '#4e7896', '#6ab864', 'idle', 6);

    // Bright Winter Sunlit Bounce Lights
    addLamp(room,  8.5, 13.5,  9.5, 32.0, 0.78, [1.0, 0.95, 0.88]);
    addLamp(room, -8.5, 12.5, 10.5, 28.0, 0.68, [0.96, 0.95, 1.0]);

    const exitDoorBox = { min: [-4.2, 0, 4.4], max: [0.8, 3.6, 9.8] };
    const spec = { title, w: W, d: D, floors: 1, fh: 5.4, theme: 'ryokan' };
    return { room, bounds: { w: W, h: H_TOTAL, d: D }, exitDoorBox, spec };
  }

  H.InteriorFootbath = { build };
})();
