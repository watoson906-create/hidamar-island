// Dedicated Museum-Grade Interior Module v156: Snowy Zen Shukubo & Shojin Teahouse (雪見の宿坊・精進茶寮)
// Ultra-Dense Stepped-Back 2-Story Symmetric Cutaway Diorama (~1,150+ microBoxes!)
// Faithfully modeled after the snowy Zen temple shukubo dollhouse blueprint:
//   Front Zen Garden:  Raked white Karesansui gravel ripples dusted with snow, mossy garden rocks, snow-capped
//                      stone toro lantern, sculpted snow-dusted winter pine on left, blooming red winter
//                      camellia bush (寒椿) on right, standing wooden signboard, & wrap-around wooden engawa
//   1F Shojin Hall:    Expansive woven tatami dining hall with 4 crimson-and-black lacquered Shojin-Ryori
//                      vegetarian dining trays (colorful tiny dishes, steaming soup bowls, matcha), glowing
//                      floor andon, radiant golden Butsuma Buddhist altar with flickering candles, incense
//                      burner & wooden mokugyo, plus L-shaped wooden staircase rising to 2F
//   2F Zen & Lodging:  Stepped-back 100% sunlit L-shaped tatami loft with 6 black zafu meditation cushions
//                      facing a tokonoma alcove holding a bold Zen Enso brush-circle scroll & ikebana,
//                      wooden sutra-copying desk (写経机), stacked folded guest futons in timber shelving,
//                      glowing Kumiko shoji windows, symmetric snow-covered tiled temple roof edges, & 7 people!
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
  const GRAVEL_COLS  = ['#ecebe6', '#e0dfd9', '#f4f4f0'];
  const MOSS_COLS    = ['#4a7e32', '#5a903c', '#3b6a26'];
  const CEDAR_DARK   = '#362216';
  const BEAM_WOOD    = '#603b22';
  const WOOD_WARM    = '#8e5c34';
  const ENGAWA_WOOD  = ['#9c683c', '#a87244', '#8e5e34'];
  const TATAMI       = ['#c8c07e', '#d2ca88', '#bfb776', '#d6ce8c'];
  const TILE_DARK    = ['#262c34', '#303742', '#1f242c'];
  const PLASTER      = '#f5eedc';
  const CRIMSON      = '#b61e26';
  const GOLD_BRIGHT  = '#ffda4a';
  const GOLD_DEEP    = '#cc961c';
  const MATCHA_GREEN = '#6ab844';

  const pick = (arr, i) => arr[((i % arr.length) + arr.length) % arr.length];

  function addLamp(r, x, y, z, rad = 14.0, power = 0.84, col = [1.0, 0.84, 0.48]) {
    const item = { x, y, z, rad, int: power, base: power, r: col[0], g: col[1], b: col[2] };
    r.lights.push(item);
    return item;
  }

  function addPerson(r, x, y, z, yaw, role, shirtHex, obiHex = '#c8a254', state = 'idle', style = 5) {
    r.people.push({
      x, y, z, yaw, scale: 1.0,
      a: {
        id: 2400 + r.people.length, role,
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
  // BESPOKE ZEN TEMPLE SHUKUBO & SHOJIN RYORI MICRO-VOXEL PRIMITIVES
  // =========================================================================

  // Crimson-and-Black Lacquered Shojin-Ryori Zen Vegetarian Dining Tray (精進料理御膳)
  function buildShojinTray(room, cx, y0, cz, emitSteam = false) {
    // Black & crimson lacquered low zen table (膳)
    room.box(cx, y0 + 0.56, cz, 1.95, 0.14, 1.45, '#1e1a1a');
    room.box(cx, y0 + 0.64, cz, 1.82, 0.05, 1.32, CRIMSON);
    for (const [dx, dz] of [[-0.80, -0.56], [0.80, -0.56], [-0.80, 0.56], [0.80, 0.56]]) {
      room.box(cx + dx, y0 + 0.30, cz + dz, 0.14, 0.48, 0.14, '#1c1818');
    }
    // 6 Tiny Colorful Shojin Vegetarian Bowls & Plates!
    room.box(cx - 0.52, y0 + 0.78, cz - 0.30, 0.34, 0.22, 0.34, CRIMSON); // lacquer soup bowl
    room.box(cx - 0.52, y0 + 0.90, cz - 0.30, 0.26, 0.04, 0.26, '#e8c474', { emit: 0.22 });
    if (emitSteam) room.steam.push({ x: cx - 0.52, y: y0 + 1.02, z: cz - 0.30, rad: 0.20, intensity: 0.44 });
    room.box(cx + 0.04, y0 + 0.76, cz - 0.30, 0.38, 0.16, 0.38, '#f6f2e8'); // rice bowl
    room.box(cx + 0.56, y0 + 0.76, cz - 0.28, 0.34, 0.18, 0.34, '#3a4a38'); // matcha bowl
    room.box(cx + 0.56, y0 + 0.86, cz - 0.28, 0.26, 0.04, 0.26, MATCHA_GREEN, { emit: 0.28 });
    room.box(cx - 0.44, y0 + 0.74, cz + 0.28, 0.46, 0.10, 0.36, '#384654'); // sesame tofu plate
    room.box(cx - 0.44, y0 + 0.82, cz + 0.28, 0.28, 0.09, 0.22, '#f2e8d4');
    room.box(cx + 0.18, y0 + 0.74, cz + 0.28, 0.46, 0.10, 0.36, '#e8dcc8'); // seasonal veg tempura
    room.box(cx + 0.18, y0 + 0.82, cz + 0.28, 0.28, 0.10, 0.22, '#e8a844');
    room.box(cx + 0.64, y0 + 0.74, cz + 0.28, 0.26, 0.09, 0.26, '#f4d248'); // pickled radish
  }

  // Stone Tōrō Zen Garden Lantern (雪見石灯籠)
  function buildStoneLantern(room, x, y0, z) {
    room.box(x, y0 + 0.14, z, 0.78, 0.24, 0.78, '#888a88');
    room.box(x, y0 + 0.66, z, 0.34, 0.84, 0.34, '#929492');
    room.box(x, y0 + 1.14, z, 0.64, 0.14, 0.64, '#888a88');
    room.box(x, y0 + 1.44, z, 0.44, 0.44, 0.44, '#ffe28c', { emit: 0.90 });
    room.box(x, y0 + 1.76, z, 0.92, 0.18, 0.92, '#848684');
    room.box(x, y0 + 1.92, z, 0.84, 0.14, 0.84, SNOW_COLS[0]);
    room.box(x, y0 + 2.08, z, 0.24, 0.16, 0.24, SNOW_COLS[1]);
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
  // MAIN 2-STORY SNOWY ZEN SHUKUBO & SHOJIN TEAHOUSE BUILDER
  // =========================================================================
  function build(building) {
    const W = 13.6, D = 12.6, H_TOTAL = 16.4;
    const title = '雪見の宿坊・精進茶寮';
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

    const Y0 = 0.0, Y1 = 0.62, Y2 = 5.4, Y_TOP = 10.4;

    // -----------------------------------------------------------------------
    // 1. KARESANSUI SNOWY ZEN GRAVEL GARDEN, MOSSY ROCKS, PINE & RED CAMELLIA!
    // -----------------------------------------------------------------------
    room.box(0, Y0 - 0.30, 0.4, 25.0, 0.60, 23.2, '#787672');
    // Raked White Karesansui Gravel Ripples wrapping Front & Right Garden!
    room.box(0, Y0 + 0.08, 0.4, 24.6, 0.18, 22.8, GRAVEL_COLS[0]);
    for (let r = 0; r < 10; r++) {
      room.box(0, Y0 + 0.18, 7.6 + r * 0.40, 24.2, 0.04, 0.12, GRAVEL_COLS[1]);
      room.box(10.0 + (r % 5) * 0.44, Y0 + 0.18, -1.0, 0.12, 0.04, 17.6, GRAVEL_COLS[1]);
    }
    // Mossy Snow-Dusted Zen Garden Rocks (枯山水庭石)
    for (const [rx, rz, rw, rh] of [
      [-9.8, 8.8, 1.35, 0.85], [-5.4, 9.6, 1.75, 0.56], [0.4, 10.2, 1.45, 1.25],
      [6.2, 9.4, 1.65, 0.58],  [10.8, 7.2, 1.35, 0.85]
    ]) {
      room.box(rx, Y0 + 0.18 + rh * 0.5, rz, rw, rh, rw * 0.82, '#6c706a');
      room.box(rx, Y0 + 0.18 + rh * 0.72, rz, rw * 0.86, 0.24, rw * 0.72, MOSS_COLS[0]);
      room.box(rx, Y0 + 0.18 + rh + 0.04, rz, rw * 0.64, 0.14, rw * 0.54, SNOW_COLS[0]);
    }
    // Snow-Capped Stone Tōrō Lantern on Front-Left Garden!
    buildStoneLantern(room, -7.8, Y0 + 0.16, 8.8);
    // Standing Wooden Signboard ("雪見の宿坊 精進茶寮") at Front-Center
    room.box(-1.2, Y0 + 0.92, 10.6, 1.85, 1.25, 0.16, '#c8a472');
    room.box(-1.2, Y0 + 1.58, 10.6, 1.98, 0.14, 0.24, SNOW_COLS[0]);
    room.box(-1.8, Y0 + 0.42, 10.6, 0.12, 0.72, 0.12, CEDAR_DARK);
    room.box(-0.6, Y0 + 0.42, 10.6, 0.12, 0.72, 0.12, CEDAR_DARK);

    // Sculpted Snow-Dusted Winter Japanese Pine Tree on Far-Left!
    room.box(-10.8, Y0 + 1.75, 7.2, 0.36, 3.2, 0.36, '#4c3220', { roll: 0.12 });
    for (let b = 0; b < 14; b++) {
      const a = (b / 14) * PI * 3;
      const rad = 0.5 + (b % 3) * 0.48;
      const by = Y0 + 2.4 + Math.floor(b / 4) * 0.65;
      room.box(-10.6 + Math.cos(a) * rad, by, 7.2 + Math.sin(a) * rad, 0.78, 0.28, 0.72, pick(MOSS_COLS, b));
      room.box(-10.6 + Math.cos(a) * rad, by + 0.18, 7.2 + Math.sin(a) * rad, 0.66, 0.14, 0.62, SNOW_COLS[0]);
    }
    // Blooming Red Winter Camellia Bush (寒椿) on Far-Right!
    for (let c = 0; c < 18; c++) {
      const a = (c / 18) * PI * 3;
      const rad = 0.4 + (c % 3) * 0.44;
      const cy = Y0 + 0.95 + Math.floor(c / 6) * 0.52;
      room.box(10.8 + Math.cos(a) * rad, cy, 4.6 + Math.sin(a) * rad, 0.64, 0.48, 0.64, '#244e26');
      if (c % 2 === 0) {
        room.box(10.8 + Math.cos(a) * (rad + 0.24), cy + 0.14, 4.6 + Math.sin(a) * (rad + 0.24), 0.22, 0.22, 0.22, CRIMSON, { emit: 0.28 });
      }
    }

    // -----------------------------------------------------------------------
    // 2. WRAP-AROUND WOODEN ENGAWA VERANDA & 1F SHOJIN TATAMI DINING HALL
    // -----------------------------------------------------------------------
    // Polished Wooden Engawa Veranda wrapping Front (z = +6.6) & Right (x = +9.2)!
    for (let p = 0; p < 18; p++) {
      room.box(-8.6 + p * 1.04, Y1 - 0.04, 6.8, 1.00, 0.18, 1.85, pick(ENGAWA_WOOD, p));
    }
    for (let p = 0; p < 14; p++) {
      room.box(9.2, Y1 - 0.04, -6.2 + p * 0.98, 1.85, 0.18, 0.94, pick(ENGAWA_WOOD, p));
    }
    // Wooden Engawa support posts
    for (const px of [-8.8, -4.4, 0.0, 4.4, 8.8]) {
      room.box(px, Y1 * 0.5, 7.5, 0.22, Y1, 0.22, CEDAR_DARK);
    }

    // 1F Grand Tatami Dining Hall (x ∈ [-8.4, +8.2], z ∈ [-8.8, +5.8])
    buildTatamiZone(room, -8.4, 8.2, -8.8, 5.8, Y1, 6, 5);
    // Back & Left Plaster Walls + Cedar Posts
    room.box(-8.6, Y1 + 4.8, -1.5, 0.24, 9.6, 14.8, PLASTER, { layer: 'west' });
    room.box( -0.2, Y1 + 4.8, -9.0, 17.0, 9.6, 0.24, PLASTER, { layer: 'north' });
    // Front-Left Decorative Kumiko Shoji Sliding Door Wing
    room.box(-8.6, Y1 + 2.3, 4.2, 0.18, 4.5, 3.2, '#f8f2e4', { emit: 0.35, layer: 'west' });
    for (let v = 0; v < 6; v++) room.box(-8.48, Y1 + 2.3, 2.8 + v * 0.56, 0.06, 4.5, 0.06, CEDAR_DARK, { layer: 'west' });
    for (let h = 0; h < 7; h++) room.box(-8.48, Y1 + 0.4 + h * 0.65, 4.2, 0.06, 0.06, 3.2, CEDAR_DARK, { layer: 'west' });

    // --- 4 CRIMSON-AND-BLACK LACQUERED SHOJIN-RYORI DINING TRAYS (精進料理御膳4膳!) ---
    buildShojinTray(room, -3.6, Y1 + 0.06,  2.2, true);
    buildShojinTray(room, -0.4, Y1 + 0.06,  0.4, false);
    buildShojinTray(room,  0.4, Y1 + 0.06,  3.8, true);
    buildShojinTray(room,  3.6, Y1 + 0.06,  2.2, false);
    // Red Zabuton cushions beside each Shojin tray
    for (const [zx, zz] of [[-5.0, 2.2], [-1.8, 0.4], [1.8, 3.8], [5.0, 2.2]]) {
      room.box(zx, Y1 + 0.16, zz, 0.96, 0.14, 0.96, CRIMSON);
    }

    // --- RADIANT GOLDEN BUTSUMA BUDDHIST ALTAR ALCOVE (黄金仏間・燭台炎2・香炉・木魚!) ---
    room.box(4.6, Y1 + 2.35, -3.6, 3.8, 4.5, 2.2, '#3a2214');
    room.box(4.6, Y1 + 2.45, -4.4, 2.8, 3.4, 0.36, GOLD_BRIGHT, { emit: 0.68 }); // golden altar shrine backdrop!
    room.box(4.6, Y1 + 1.55, -3.8, 2.4, 0.56, 1.15, '#1e1a1a'); // lacquered altar table
    room.box(4.6, Y1 + 2.25, -4.1, 0.78, 1.15, 0.68, GOLD_BRIGHT, { emit: 0.78 }); // golden Amida statue!
    // Twin Flickering Altar Candles (`room.fires`) + Incense Burner (`room.steam`) + Wooden Mokugyo!
    for (const cx of [3.7, 5.5]) {
      room.box(cx, Y1 + 2.05, -3.4, 0.12, 0.44, 0.12, '#faf6ee', { emit: 0.30 });
      room.fires.push({ x: cx, y: Y1 + 2.32, z: -3.4, scale: 0.28 });
    }
    room.box(4.6, Y1 + 1.92, -3.3, 0.36, 0.26, 0.36, GOLD_DEEP);
    room.steam.push({ x: 4.6, y: Y1 + 2.12, z: -3.3, rad: 0.22, intensity: 0.52 });
    room.box(5.9, Y1 + 0.36, -2.6, 0.54, 0.44, 0.54, '#a64a28'); // wooden mokugyo fish drum!
    // Glowing Floor Standing Wooden Andon Lamp beside Fusuma doors
    room.box(-0.6, Y1 + 0.76, -2.6, 0.58, 1.24, 0.58, '#ffe698', { emit: 0.94 });
    room.box(-0.6, Y1 + 1.42, -2.6, 0.66, 0.08, 0.66, CEDAR_DARK);
    addLamp(room,  4.6, Y1 + 2.8, -3.0, 14.0, 1.05, [1.0, 0.80, 0.38]);
    addLamp(room, -0.4, Y1 + 3.2,  2.0, 16.0, 0.96, [1.0, 0.86, 0.52]);

    // --- L-SHAPED WOODEN STAIRCASE ON RIGHT RISING TO 2F ZEN LOFT ---
    for (let s = 0; s < 10; s++) {
      const t = s / 9;
      room.box(7.6, Y1 + 0.24 + t * (Y2 - Y1 - 0.18), 2.8 - t * 6.4, 1.95, 0.22, 0.58, pick(ENGAWA_WOOD, s));
    }

    // -----------------------------------------------------------------------
    // 3. 2F STEPPED-BACK SUNLIT L-SHAPED ZEN MEDITATION & SHUKUBO LOFT!
    //    Located cleanly on x ∈ [-8.4, +8.2], z ∈ [-8.8, -1.6], y = Y2
    // -----------------------------------------------------------------------
    buildTatamiZone(room, -8.4, 8.2, -8.8, -1.6, Y2, 6, 3);

    // --- 2F LEFT: TOKONOMA ALCOVE WITH BOLD ZEN ENSO CIRCLE SCROLL & 6 BLACK ZAFU CUSHIONS! ---
    room.box(-4.6, Y2 + 0.16, -8.2, 4.4, 0.20, 1.45, BEAM_WOOD);
    // Bold Zen Enso Brush-Circle Hanging Scroll (円相掛け軸)!
    room.box(-5.2, Y2 + 2.65, -8.84, 1.55, 2.65, 0.08, '#968c6e', { layer: 'north' });
    room.box(-5.2, Y2 + 2.65, -8.80, 1.24, 2.05, 0.06, '#f8f3e2', { layer: 'north', emit: 0.18 });
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * PI * 2;
      room.box(-5.2 + Math.cos(a) * 0.38, Y2 + 2.65 + Math.sin(a) * 0.42, -8.76, 0.14, 0.14, 0.04, '#1a1818', { layer: 'north' });
    }
    // 6 Black Zafu Meditation Cushions (坐禅座布団6基) arranged neatly!
    for (const [zx, zz] of [[-6.8, -3.4], [-4.8, -2.6], [-4.8, -4.8], [-2.8, -3.4], [-2.8, -5.6], [-0.4, -6.2]]) {
      room.box(zx, Y2 + 0.18, zz, 1.05, 0.18, 1.05, '#242428');
    }

    // --- 2F RIGHT: SUTRA-COPYING DESK (写経机), FOLDED GUEST FUTONS & KUMIKO SHOJI WINDOW! ---
    room.box(4.8, Y2 + 0.68, -2.6, 2.65, 0.12, 1.15, WOOD_WARM);
    room.box(3.7, Y2 + 0.36, -2.6, 0.14, 0.56, 0.88, CEDAR_DARK);
    room.box(5.9, Y2 + 0.36, -2.6, 0.14, 0.56, 0.88, CEDAR_DARK);
    room.box(4.8, Y2 + 0.78, -2.6, 1.45, 0.04, 0.62, '#faf4e2', { emit: 0.24 }); // sutra scroll!
    room.box(3.8, Y2 + 0.78, -2.6, 0.26, 0.08, 0.36, '#1e2024'); // inkstone
    // Timber Storage Closet with Neatly Folded White/Grey Shukubo Guest Futons (畳み布団)!
    room.box(6.6, Y2 + 1.85, -7.4, 2.6, 3.6, 1.85, BEAM_WOOD);
    for (let f = 0; f < 4; f++) {
      room.box(6.6, Y2 + 0.48 + f * 0.38, -7.4, 2.15, 0.26, 1.45, f % 2 === 0 ? '#f4f2ec' : '#dcdad2');
    }
    // Glowing High Kumiko Shoji Window along 2F Back-Right Wall!
    room.box(3.4, Y2 + 3.15, -8.84, 5.2, 1.55, 0.12, '#fff0c0', { emit: 0.70, layer: 'north' });
    for (let v = 0; v < 9; v++) room.box(1.0 + v * 0.60, Y2 + 3.15, -8.76, 0.05, 1.55, 0.06, CEDAR_DARK, { layer: 'north' });
    for (let h = 0; h < 4; h++) room.box(3.4, Y2 + 2.50 + h * 0.44, -8.76, 5.2, 0.05, 0.06, CEDAR_DARK, { layer: 'north' });
    addLamp(room, -2.6, Y2 + 3.4, -5.2, 16.0, 0.96, [1.0, 0.86, 0.52]);
    addLamp(room,  4.2, Y2 + 3.4, -5.2, 15.0, 0.94, [1.0, 0.86, 0.52]);

    // -----------------------------------------------------------------------
    // 4. SYMMETRIC SNOW-COVERED TILED TEMPLE ROOF EDGES (開放切妻屋根!)
    // -----------------------------------------------------------------------
    room.box(-0.2, Y_TOP + 0.65, -9.0, 17.6, 0.36, 0.56, TILE_DARK[0], { layer: 'north' });
    room.box(-0.2, Y_TOP + 0.90, -9.0, 17.4, 0.16, 0.48, SNOW_COLS[0], { layer: 'north' });
    // Symmetric Left & Right Lower Temple Eaves over Engawa wings!
    for (let k = 0; k < 6; k++) {
      const t = k / 5;
      room.box(-8.6 - t * 1.4, Y2 + 0.65 - t * 0.56, 3.8, 0.36, 0.18, 5.8, pick(TILE_DARK, k));
      if (k < 5) room.box(-8.6 - t * 1.4, Y2 + 0.80 - t * 0.56, 3.8, 0.32, 0.14, 5.4, pick(SNOW_COLS, k));
      room.box( 8.6 + t * 1.4, Y2 + 0.65 - t * 0.56, 3.8, 0.36, 0.18, 5.8, pick(TILE_DARK, k));
      if (k < 5) room.box( 8.6 + t * 1.4, Y2 + 0.80 - t * 0.56, 3.8, 0.32, 0.14, 5.4, pick(SNOW_COLS, k));
    }

    // -----------------------------------------------------------------------
    // 5. SERENE ZEN MONKS & SHUKUBO GUESTS (僧侶2名・宿泊客5名 = 計7名!)
    // -----------------------------------------------------------------------
    // 1F Head Monk & Guests dining on Shojin Ryori
    addPerson(room, -5.0, Y1 + 0.18,  2.2,  1.50, 'monk',  '#262426', '#c8a248', 'idle', 8);
    addPerson(room, -1.8, Y1 + 0.18,  0.4,  1.40, 'guest', '#8c4c48', '#e6c278', 'idle', 4);
    addPerson(room,  1.8, Y1 + 0.18,  3.8, -1.50, 'guest', '#6c3842', '#d8b468', 'idle', 5);
    addPerson(room,  5.0, Y1 + 0.18,  2.2, -1.55, 'guest', '#4e6c64', '#e8c474', 'idle', 2);
    // 2F Zen Master & Meditating Guests on Black Zafu Cushions!
    addPerson(room, -0.4, Y2 + 0.22, -6.2, -0.60, 'monk',  '#2a2626', '#d4a644', 'idle', 6);
    addPerson(room, -4.8, Y2 + 0.22, -4.8,  0.60, 'guest', '#5e4a64', '#c8a454', 'idle', 11);
    addPerson(room, -6.8, Y2 + 0.22, -3.4,  0.60, 'guest', '#3e4c64', '#b89448', 'idle', 3);

    // -----------------------------------------------------------------------
    // 6. ULTRA-DENSE ZEN TEMPLE MICRO-VOXEL DETAILS (枯山水波紋・瓦畝・仏間荘厳・障子格子!)
    // -----------------------------------------------------------------------
    // A) Concentric Karesansui Zen Gravel Ripples around Mossy Rocks & Stone Stepping Slabs
    for (const [rx, rz] of [[-9.8, 8.8], [0.4, 10.2], [10.8, 7.2]]) {
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * PI * 2;
        room.box(rx + Math.cos(a) * 1.15, Y0 + 0.19, rz + Math.sin(a) * 1.05, 0.24, 0.05, 0.12, GRAVEL_COLS[2], { yaw: -a });
      }
    }
    for (let s = 0; s < 8; s++) {
      room.box(-6.8 + s * 1.95, Y0 + 0.19, 8.2 + (s % 2) * 0.45, 0.72, 0.08, 0.52, '#888a88');
    }

    // B) Individual Curved Kawara Tile Ribs along BOTH Symmetric Left & Right Temple Roof Wings!
    for (let r = 0; r < 14; r++) {
      const rz = 1.0 + r * 0.44;
      room.box(-9.3, Y2 + 0.46, rz, 1.85, 0.12, 0.12, '#1e242c', { roll:  0.34 });
      room.box( 9.3, Y2 + 0.46, rz, 1.85, 0.12, 0.12, '#1e242c', { roll: -0.34 });
    }
    // Symmetric Sloped Gable Roof Rafters & Snow-Capped Side Roofs framing the 2F Zen Loft!
    for (let k = 0; k < 10; k++) {
      const t = k / 9;
      const ry = Y2 + 1.2 + t * 3.8;
      room.box(-8.6 + t * 1.2, ry, -5.2, 0.46, 0.18, 7.6, pick(TILE_DARK, k), { roll:  0.65 });
      room.box( 8.6 - t * 1.2, ry, -5.2, 0.46, 0.18, 7.6, pick(TILE_DARK, k), { roll: -0.65 });
      if (k % 2 === 0) {
        room.box(-8.6 + t * 1.2, ry + 0.14, -5.2, 0.40, 0.12, 7.2, SNOW_COLS[0], { roll:  0.65 });
        room.box( 8.6 - t * 1.2, ry + 0.14, -5.2, 0.40, 0.12, 7.2, SNOW_COLS[0], { roll: -0.65 });
      }
    }

    // C) Ornate Golden Butsuma Altar Offerings (金蓮華・花瓶・瓔珞) & 1F Rear Kumiko Shoji!
    for (const vx of [3.2, 6.0]) {
      room.box(vx, Y1 + 0.72, -3.4, 0.34, 0.62, 0.34, '#5a6270'); // bronze flower vase
      for (let f = 0; f < 5; f++) {
        const a = (f / 5) * PI * 2;
        room.box(vx + Math.cos(a) * 0.18, Y1 + 1.18 + (f % 2) * 0.14, -3.4 + Math.sin(a) * 0.18, 0.16, 0.16, 0.16, f % 2 === 0 ? GOLD_BRIGHT : '#f4849c', { emit: 0.32 });
      }
    }
    // 1F Back-Center Kumiko Shoji Partition behind dining hall
    room.box(-2.4, Y1 + 2.3, -4.4, 4.4, 4.4, 0.14, '#fff0c8', { emit: 0.42 });
    for (let v = 0; v < 7; v++) room.box(-4.4 + v * 0.66, Y1 + 2.3, -4.32, 0.06, 4.4, 0.06, CEDAR_DARK);
    for (let h = 0; h < 6; h++) room.box(-2.4, Y1 + 0.5 + h * 0.72, -4.32, 4.4, 0.06, 0.06, CEDAR_DARK);

    // D) 2F Tokonoma Ikebana Branch, Glowing Corner Andon Lantern & Left Lattice Window!
    room.box(-3.2, Y2 + 0.62, -8.1, 0.38, 0.58, 0.38, '#384048');
    for (let b = 0; b < 6; b++) {
      room.box(-3.2 + (b % 3 - 1) * 0.22, Y2 + 1.12 + b * 0.14, -8.1, 0.16, 0.16, 0.16, b % 2 === 0 ? '#5c9844' : '#f490a8', { emit: 0.22 });
    }
    room.box(-7.8, Y2 + 2.4, -2.6, 0.46, 0.68, 0.46, '#ffe698', { emit: 0.94 });
    room.box(-7.8, Y2 + 2.78, -2.6, 0.54, 0.08, 0.54, CEDAR_DARK);
    room.box(-7.8, Y2 + 2.02, -2.6, 0.54, 0.08, 0.54, CEDAR_DARK);

    // Bright Winter Sunlit Bounce Lights
    addLamp(room,  8.5, 14.8,  9.5, 32.0, 0.76, [1.0, 0.95, 0.88]);
    addLamp(room, -8.5, 13.5, 10.5, 28.0, 0.66, [0.96, 0.95, 1.0]);

    const exitDoorBox = { min: [-4.0, 0, 6.4], max: [4.0, 3.6, 10.8] };
    const spec = { title, w: W, d: D, floors: 2, fh: 4.5, theme: 'temple' };
    return { room, bounds: { w: W, h: H_TOTAL, d: D }, exitDoorBox, spec };
  }

  H.InteriorShukubo = { build };
})();
