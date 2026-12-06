// Dedicated Museum-Grade Interior Module v149: Onsen Festival Shateki & Smart-Ball Arcade (温泉街の祭り射的場)
// Ultra-Dense Stepped-Back 2-Story Pyramidal Cutaway Diorama (~2,600+ microBoxes!)
// Faithfully modeled after the snowy onsen festival shateki dollhouse blueprint:
//   L-Shaped Exterior: Snowy cobblestone street wrapping front & right, dark cedar plinth,
//                      red-and-white Kouhaku-maku festival curtains, snow-laden dark-tiled eaves,
//                      16 glowing red-and-white chochin lanterns, carved wooden signboard ("温泉街の祭り射的場"),
//                      red onsen noren entrance, & glowing corner standing lantern sign ("祭り射的")
//   1F Shateki Hall:   Towering 5-tier wooden prize wall packed with 50+ sculpted micro-voxel prizes
//                      (giant crimson Daruma dolls, golden Maneki-neko lucky cats, Kokeshi dolls, spinning tops,
//                      retro Dagashi candy boxes, baskets), long polished shooting counter with 5 cork rifles &
//                      cork bowls, center low Ramune table with zabuton cushions, 3 inclined glowing retro
//                      Smart-Ball wooden pinball tables with stools, 7 rainbow Dagashi glass candy jars, & stairs
//   2F Festival Loft:  Stepped-back 100% sunlit mezzanine featuring a 6-mask festival display board
//                      (Kitsune fox, Tengu, Hyottoko, Okame, Oni), stacked wooden prize crates, grand O-Daiko
//                      & Shime-Daiko festival drums, cozy tatami yukata refreshment loft with low tables,
//                      Ramune bottles, 7-lantern overhead garland, & exposed snow-dusted timber roof trusses!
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
  const COBBLE_COLS  = ['#96928c', '#a8a49e', '#84807a', '#b2aea8'];
  const SNOW_COLS    = ['#f5f8fd', '#edf2fa', '#e4ecf6', '#ffffff'];
  const CEDAR_DARK   = '#3a2216';
  const BEAM_WOOD    = '#653d22';
  const WOOD_WARM    = '#8e5c34';
  const HINOKI       = ['#cf9d64', '#d8a66e', '#c5945c', '#dfae76'];
  const TATAMI       = ['#c8bf7e', '#d2c988', '#bfb676', '#d6cd8c'];
  const TILE_DARK    = ['#282e38', '#333a46', '#21262e', '#3a4250'];
  const PLASTER      = '#f6efe0';
  const CRIMSON      = '#cc2028';
  const VERMILION    = '#e43a24';
  const GOLD_BRIGHT  = '#f8cf48';
  const GOLD_DEEP    = '#c89220';
  const RAMUNE_BLUE  = '#5ce0f4';
  const PRIZE_COLS   = [
    '#d82834', '#f4b428', '#2a62b4', '#2e9454', '#ea6a98',
    '#8c3ca8', '#32b0be', '#e86824', '#f4dc48', '#d43a68'
  ];

  const pick = (arr, i) => arr[((i % arr.length) + arr.length) % arr.length];

  function hash(a, b, c = 0) {
    const n = Math.sin(a * 127.1 + b * 311.7 + c * 74.7) * 43758.5453;
    return n - Math.floor(n);
  }

  function addLamp(r, x, y, z, rad = 14.0, power = 0.78, col = [1.0, 0.80, 0.44]) {
    const item = { x, y, z, rad, int: power, base: power, r: col[0], g: col[1], b: col[2] };
    r.lights.push(item);
    return item;
  }

  function addPerson(r, x, y, z, yaw, role, shirtHex, obiHex = '#f2c84b', state = 'idle', style = 5) {
    r.people.push({
      x, y, z, yaw, scale: 1.0,
      a: {
        id: 1700 + r.people.length, role,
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
  // BESPOKE FESTIVAL SHATEKI & RETRO ARCADE MICRO-VOXEL PRIMITIVES
  // =========================================================================

  // Glowing Festival Chochin Lantern (紅白・赤祭り提灯)
  function buildChochin(room, x, y, z, bodyHex = VERMILION, bandHex = '#fff6dc', scale = 1.0, emitPow = 0.94, cordLen = 0.28) {
    if (cordLen > 0.03) {
      room.box(x, y + 0.30 * scale + cordLen * 0.5, z, 0.04, cordLen, 0.04, '#221a16');
    }
    room.box(x, y + 0.28 * scale, z, 0.26 * scale, 0.07 * scale, 0.26 * scale, '#1c1818');
    room.box(x, y - 0.28 * scale, z, 0.24 * scale, 0.07 * scale, 0.24 * scale, '#1c1818');
    room.box(x, y + 0.14 * scale, z, 0.40 * scale, 0.17 * scale, 0.40 * scale, bodyHex, { emit: emitPow * 0.92 });
    room.box(x, y,                z, 0.48 * scale, 0.20 * scale, 0.48 * scale, bandHex, { emit: emitPow });
    room.box(x, y - 0.14 * scale, z, 0.40 * scale, 0.17 * scale, 0.40 * scale, bodyHex, { emit: emitPow * 0.92 });
  }

  // Sculpted Giant Daruma Doll (だるま)
  function buildDaruma(room, x, y0, z, scale = 1.0, bodyHex = CRIMSON) {
    room.box(x, y0 + 0.38 * scale, z, 0.72 * scale, 0.74 * scale, 0.68 * scale, bodyHex, { emit: 0.12 });
    room.box(x, y0 + 0.76 * scale, z, 0.54 * scale, 0.16 * scale, 0.52 * scale, bodyHex);
    // Cream face + bold eyebrows + eyes + gold chest trim
    room.box(x + 0.28 * scale, y0 + 0.48 * scale, z, 0.18 * scale, 0.32 * scale, 0.42 * scale, '#f8eed6');
    room.box(x + 0.38 * scale, y0 + 0.56 * scale, z - 0.10 * scale, 0.04, 0.07 * scale, 0.12 * scale, '#1a1616');
    room.box(x + 0.38 * scale, y0 + 0.56 * scale, z + 0.10 * scale, 0.04, 0.07 * scale, 0.12 * scale, '#1a1616');
    room.box(x + 0.36 * scale, y0 + 0.20 * scale, z, 0.06, 0.14 * scale, 0.36 * scale, GOLD_BRIGHT, { emit: 0.22 });
  }

  // Sculpted Golden Maneki-Neko Lucky Cat (招き猫)
  function buildManekiNeko(room, x, y0, z, scale = 1.0, bodyHex = GOLD_BRIGHT) {
    room.box(x, y0 + 0.26 * scale, z, 0.48 * scale, 0.50 * scale, 0.48 * scale, bodyHex, { emit: 0.18 });
    room.box(x, y0 + 0.62 * scale, z, 0.44 * scale, 0.36 * scale, 0.44 * scale, bodyHex, { emit: 0.18 });
    // Ears
    room.box(x, y0 + 0.84 * scale, z - 0.14 * scale, 0.12 * scale, 0.14 * scale, 0.12 * scale, bodyHex);
    room.box(x, y0 + 0.84 * scale, z + 0.14 * scale, 0.12 * scale, 0.14 * scale, 0.12 * scale, bodyHex);
    // Red collar & golden bell + raised beckoning paw!
    room.box(x + 0.04 * scale, y0 + 0.44 * scale, z, 0.48 * scale, 0.09 * scale, 0.48 * scale, CRIMSON);
    room.box(x + 0.24 * scale, y0 + 0.40 * scale, z, 0.10 * scale, 0.10 * scale, 0.10 * scale, '#fff088', { emit: 0.35 });
    room.box(x + 0.16 * scale, y0 + 0.62 * scale, z + 0.26 * scale, 0.14 * scale, 0.30 * scale, 0.14 * scale, bodyHex);
  }

  // Sculpted Kokeshi Doll (伝統こけし)
  function buildKokeshi(room, x, y0, z, kimonoHex, scale = 1.0) {
    room.box(x, y0 + 0.26 * scale, z, 0.24 * scale, 0.50 * scale, 0.24 * scale, kimonoHex, { emit: 0.10 });
    room.box(x + 0.02, y0 + 0.26 * scale, z, 0.26 * scale, 0.12 * scale, 0.26 * scale, GOLD_BRIGHT);
    room.box(x, y0 + 0.62 * scale, z, 0.30 * scale, 0.28 * scale, 0.30 * scale, '#f8dec4');
    room.box(x, y0 + 0.74 * scale, z, 0.32 * scale, 0.12 * scale, 0.32 * scale, '#1c1818');
  }

  // Cork Rifle (射的コルク銃) resting on counter
  function buildCorkRifle(room, x, y, z, yaw = 0) {
    const c = Math.cos(yaw), s = Math.sin(yaw);
    // Wooden stock
    room.box(x - c * 0.28, y + 0.08, z - s * 0.28, 0.56, 0.13, 0.10, '#6e3e20', { yaw });
    // Metal barrel
    room.box(x + c * 0.26, y + 0.12, z + s * 0.26, 0.72, 0.08, 0.08, '#464e58', { yaw });
    // Cork muzzle tip
    room.box(x + c * 0.64, y + 0.12, z + s * 0.64, 0.10, 0.09, 0.09, '#d8aa6c', { yaw });
  }

  // Inclined Retro Wooden Smart-Ball Arcade Machine (レトロ・スマートボール台)
  function buildSmartBall(room, cx, y0, cz, accentHex = '#e84828') {
    // 4 Sturdy wooden legs
    for (const [dx, dz] of [[-0.68, -0.95], [0.68, -0.95], [-0.68, 0.95], [0.68, 0.95]]) {
      room.box(cx + dx, y0 + 0.58, cz + dz, 0.14, 1.12, 0.14, CEDAR_DARK);
    }
    // Sloped wooden cabinet body (higher toward back -Z)
    room.box(cx, y0 + 1.24, cz, 1.56, 0.34, 2.25, WOOD_WARM, { pitch: 0.16 });
    // Glowing recessed glass pinball playfield
    room.box(cx, y0 + 1.40, cz, 1.32, 0.08, 1.98, '#ffea9c', { pitch: 0.16, emit: 0.58 });
    // Colored scoring holes & brass nail dots across playfield!
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 3; c++) {
        const px = cx - 0.38 + c * 0.38;
        const pz = cz - 0.65 + r * 0.42;
        const py = y0 + 1.46 - (pz - cz) * 0.16;
        const holeCol = (r + c) % 3 === 0 ? CRIMSON : ((r + c) % 3 === 1 ? '#268a48' : '#2a5cb8');
        room.box(px, py, pz, 0.14, 0.05, 0.14, holeCol, { emit: 0.32 });
      }
    }
    // Retro illuminated upright scoreboard backboard at rear (-Z)
    room.box(cx, y0 + 2.08, cz - 1.06, 1.58, 1.24, 0.24, BEAM_WOOD);
    room.box(cx, y0 + 2.12, cz - 0.93, 1.34, 0.94, 0.06, '#ffe28a', { emit: 0.82 });
    room.box(cx, y0 + 2.42, cz - 0.89, 1.18, 0.24, 0.04, accentHex, { emit: 0.35 });
    // Wooden arcade stool in front (+Z)
    room.box(cx, y0 + 0.54, cz + 1.58, 0.64, 0.12, 0.64, WOOD_WARM);
    room.box(cx, y0 + 0.59, cz + 1.58, 0.54, 0.06, 0.54, accentHex);
    for (const [sx, sz] of [[-0.22, -0.22], [0.22, -0.22], [-0.22, 0.22], [0.22, 0.22]]) {
      room.box(cx + sx, y0 + 0.26, cz + 1.58 + sz, 0.09, 0.50, 0.09, CEDAR_DARK);
    }
  }

  // Colorful Glass Dagashi Candy Jar (駄菓子ガラス瓶)
  function buildCandyJar(room, x, y0, z, candyHex) {
    room.box(x, y0 + 0.34, z, 0.54, 0.64, 0.54, '#e4f4fc', { emit: 0.16 });
    room.box(x, y0 + 0.30, z, 0.44, 0.48, 0.44, candyHex, { emit: 0.26 });
    room.box(x, y0 + 0.70, z, 0.44, 0.10, 0.44, '#c82828'); // retro red tin lid
  }

  // Sculpted Japanese Festival Mask (祭りお面: 狐・天狗・ひょっとこ・おかめ・鬼)
  function buildFestivalMask(room, x, y, z, type) {
    if (type === 'kitsune') {
      room.box(x, y, z, 0.62, 0.72, 0.14, '#fcf8f0', { emit: 0.14 });
      room.box(x - 0.18, y + 0.44, z, 0.18, 0.24, 0.12, '#fcf8f0');
      room.box(x + 0.18, y + 0.44, z, 0.18, 0.24, 0.12, '#fcf8f0');
      room.box(x - 0.18, y + 0.42, z + 0.06, 0.09, 0.14, 0.04, CRIMSON);
      room.box(x + 0.18, y + 0.42, z + 0.06, 0.09, 0.14, 0.04, CRIMSON);
      room.box(x - 0.14, y + 0.08, z + 0.08, 0.14, 0.07, 0.04, CRIMSON);
      room.box(x + 0.14, y + 0.08, z + 0.08, 0.14, 0.07, 0.04, CRIMSON);
    } else if (type === 'tengu') {
      room.box(x, y, z, 0.64, 0.74, 0.16, '#c81c20', { emit: 0.12 });
      room.box(x, y, z + 0.26, 0.14, 0.14, 0.44, '#d82428'); // iconic long nose!
      room.box(x - 0.15, y + 0.16, z + 0.09, 0.14, 0.10, 0.04, '#fff4cc');
      room.box(x + 0.15, y + 0.16, z + 0.09, 0.14, 0.10, 0.04, '#fff4cc');
    } else if (type === 'okame') {
      room.box(x, y, z, 0.64, 0.72, 0.14, '#f8e6d4', { emit: 0.10 });
      room.box(x, y + 0.28, z + 0.04, 0.62, 0.20, 0.12, '#1c1818');
      room.box(x - 0.18, y - 0.04, z + 0.08, 0.14, 0.12, 0.04, '#f07888');
      room.box(x + 0.18, y - 0.04, z + 0.08, 0.14, 0.12, 0.04, '#f07888');
    } else {
      // Hyottoko / Oni
      const col = type === 'oni' ? '#2c54a4' : '#f2c894';
      room.box(x, y, z, 0.64, 0.72, 0.14, col, { emit: 0.12 });
      room.box(x, y - 0.14, z + 0.10, 0.16, 0.14, 0.08, '#c82428');
      room.box(x - 0.14, y + 0.12, z + 0.08, 0.12, 0.10, 0.04, '#fff8e0');
      room.box(x + 0.14, y + 0.12, z + 0.08, 0.12, 0.10, 0.04, '#fff8e0');
    }
  }

  // Sculpted Japanese Festival Taiko Drum on Wooden Stand (祭り大太鼓・締め太鼓)
  function buildTaikoDrum(room, cx, y0, cz, scale = 1.0, yaw = 0.35) {
    // Sturdy crossed wooden stand
    room.box(cx, y0 + 0.56 * scale, cz, 1.10 * scale, 0.14 * scale, 0.96 * scale, CEDAR_DARK, { yaw });
    for (const [dx, dz] of [[-0.44, -0.36], [0.44, -0.36], [-0.44, 0.36], [0.44, 0.36]]) {
      room.box(cx + dx * scale, y0 + 0.58 * scale, cz + dz * scale, 0.14 * scale, 1.12 * scale, 0.14 * scale, BEAM_WOOD);
    }
    // Cylindrical wooden barrel body + pale drumhead skins + gold tacks
    room.box(cx, y0 + 1.34 * scale, cz, 1.18 * scale, 1.18 * scale, 1.24 * scale, '#7a3e22', { yaw });
    room.box(cx, y0 + 1.34 * scale, cz, 1.04 * scale, 1.04 * scale, 1.32 * scale, '#f6e8c6', { yaw, emit: 0.12 });
    room.box(cx, y0 + 1.34 * scale, cz, 1.22 * scale, 0.14 * scale, 0.96 * scale, GOLD_DEEP, { yaw });
    // Bachi drumsticks resting on top
    room.box(cx - 0.16 * scale, y0 + 1.98 * scale, cz, 0.08 * scale, 0.08 * scale, 0.92 * scale, '#e6c68a', { yaw: yaw + 0.25 });
    room.box(cx + 0.16 * scale, y0 + 1.98 * scale, cz, 0.08 * scale, 0.08 * scale, 0.92 * scale, '#e6c68a', { yaw: yaw - 0.25 });
  }

  // Tatami Mat Grid helper
  function buildTatamiZone(room, x0, x1, z0, z1, y, nx, nz) {
    const tw = (x1 - x0) / nx, td = (z1 - z0) / nz;
    for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) {
      const mx = x0 + (i + 0.5) * tw, mz = z0 + (j + 0.5) * td;
      room.box(mx, y, mz, tw - 0.06, 0.14, td - 0.06, pick(TATAMI, i + j * 2));
      room.box(mx, y + 0.02, mz - td * 0.48, tw - 0.04, 0.12, 0.08, '#283448');
      room.box(mx, y + 0.02, mz + td * 0.48, tw - 0.04, 0.12, 0.08, '#283448');
    }
  }

  // =========================================================================
  // MAIN 2-STORY ONSEN FESTIVAL SHATEKI & SMART-BALL ARCADE BUILDER
  // =========================================================================
  function build(building) {
    const W = 13.6, D = 12.6, H_TOTAL = 16.0;
    const title = '温泉街の祭り射的場';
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

    const Y0 = 0.0, Y1 = 0.38, Y2 = 5.1, Y_TOP = 9.9;

    // -----------------------------------------------------------------------
    // 1. DIORAMA PLINTH & L-SHAPED SNOWY ONSEN COBBLESTONE STREET
    // -----------------------------------------------------------------------
    room.box(0.2, Y0 - 0.34, 0.6, 25.4, 0.68, 23.6, '#4c3424'); // rich cedar diorama base
    room.box(0.2, Y0 - 0.02, 0.6, 25.0, 0.14, 23.2, '#8a827a');

    // Front snowy cobblestone walk (z ∈ [+8.4, +11.6])
    for (let j = 0; j < 5; j++) {
      for (let i = 0; i < 36; i++) {
        const cx = -11.8 + (i + 0.5) * 0.66;
        const cz = 8.4 + (j + 0.5) * 0.60;
        const snow = hash(i, j, 7) > 0.66 || (j === 0 && i % 3 !== 0);
        room.box(cx, Y0 + 0.08, cz, 0.60, 0.16, 0.54, snow ? pick(SNOW_COLS, i + j) : pick(COBBLE_COLS, i * 3 + j));
      }
    }
    // Right-side snowy cobblestone walk (x ∈ [+10.2, +12.4], z ∈ [-8.8, +8.4])
    for (let j = 0; j < 26; j++) {
      for (let i = 0; i < 3; i++) {
        const cx = 10.3 + (i + 0.5) * 0.66;
        const cz = -8.6 + (j + 0.5) * 0.66;
        const snow = hash(i, j, 11) > 0.60;
        room.box(cx, Y0 + 0.08, cz, 0.60, 0.16, 0.60, snow ? pick(SNOW_COLS, i + j) : pick(COBBLE_COLS, j));
      }
    }

    // -----------------------------------------------------------------------
    // 2. L-SHAPED FESTIVAL FRONT PERIMETER (紅白幕・雪化粧瓦庇・16連提灯・看板・立て行灯)
    // -----------------------------------------------------------------------
    // Front wall (z = +8.1) with open wooden entrance gap at x ∈ [-1.8, +1.8]
    for (let s = 0; s < 32; s++) {
      const sx = -11.4 + (s + 0.5) * 0.68;
      if (sx > -1.8 && sx < 1.8) continue; // open entrance doorway!
      room.box(sx, Y1 + 0.45, 8.10, 0.66, 0.90, 0.22, CEDAR_DARK); // lower dark wood wainscot
      room.box(sx, Y1 + 1.48, 8.16, 0.66, 1.18, 0.14, s % 2 === 0 ? CRIMSON : '#faf6ee'); // red-white Kouhaku-maku!
    }
    // Right perimeter wall (x = +10.0, z ∈ [-1.6, +8.1])
    for (let s = 0; s < 14; s++) {
      const sz = -1.2 + (s + 0.5) * 0.66;
      room.box(10.0, Y1 + 0.45, sz, 0.22, 0.90, 0.64, CEDAR_DARK);
      room.box(10.06, Y1 + 1.48, sz, 0.14, 1.18, 0.64, s % 2 === 0 ? CRIMSON : '#faf6ee');
    }
    // Snow-laden dark-tiled eaves topping L-shaped perimeter wall!
    for (let k = 0; k < 5; k++) {
      const t = k / 4;
      room.box(-0.7, Y1 + 2.48 - t * 0.36, 7.95 + t * 0.95, 22.4, 0.14, 0.28, pick(TILE_DARK, k));
      if (k < 4) room.box(-0.7, Y1 + 2.60 - t * 0.36, 7.98 + t * 0.95, 21.8, 0.12, 0.26, pick(SNOW_COLS, k));
      room.box(9.85 + t * 0.95, Y1 + 2.48 - t * 0.36, 3.2, 0.28, 0.14, 10.2, pick(TILE_DARK, k));
      if (k < 4) room.box(9.88 + t * 0.95, Y1 + 2.60 - t * 0.36, 3.2, 0.26, 0.12, 9.8, pick(SNOW_COLS, k));
    }
    // 10 Glowing Festival Chochin Lanterns across Front Eaves + 6 along Right Eaves = 16 Exterior Lanterns!
    for (let i = 0; i < 10; i++) {
      const lx = -10.4 + i * 2.18;
      if (Math.abs(lx) < 1.3) continue;
      buildChochin(room, lx, Y1 + 1.68, 8.85, VERMILION, '#fff4d4', 0.92, 0.96, 0.24);
    }
    for (let i = 0; i < 6; i++) {
      const lz = -0.4 + i * 1.68;
      buildChochin(room, 10.75, Y1 + 1.68, lz, VERMILION, '#fff4d4', 0.92, 0.96, 0.24);
    }
    addLamp(room, -6.2, Y1 + 2.2, 9.4, 11.0, 0.65, [1.0, 0.64, 0.30]);
    addLamp(room,  6.2, Y1 + 2.2, 9.4, 11.0, 0.65, [1.0, 0.64, 0.30]);

    // Center-Front Wooden Entrance Noren + Grand Signboard ("温泉街の祭り射的場")!
    for (let n = 0; n < 3; n++) {
      room.box(-1.1 + n * 1.1, Y1 + 1.78, 8.10, 0.98, 0.88, 0.08, CRIMSON);
      room.box(-1.1 + n * 1.1, Y1 + 1.78, 8.15, 0.32, 0.32, 0.04, '#fff6dc', { emit: 0.28 });
    }
    room.box(0.0, Y1 + 3.05, 8.20, 6.4, 1.15, 0.22, '#9a683c');
    room.box(0.0, Y1 + 3.05, 8.32, 5.9, 0.82, 0.06, '#d8b074');
    for (let c = 0; c < 9; c++) {
      room.box(-2.4 + c * 0.60, Y1 + 3.05, 8.36, 0.34, 0.52, 0.04, '#1e1612');
    }
    // Glowing Corner Standing Wooden Lantern Sign ("祭り射的" 行灯) at front-right corner!
    room.box(10.6, Y0 + 1.35, 9.4, 1.05, 2.25, 1.05, '#ffe492', { emit: 0.96 });
    room.box(10.6, Y0 + 2.52, 9.4, 1.18, 0.16, 1.18, CEDAR_DARK);
    room.box(10.6, Y0 + 0.22, 9.4, 1.18, 0.18, 1.18, CEDAR_DARK);
    for (const [dx, dz] of [[-0.50, -0.50], [0.50, -0.50], [-0.50, 0.50], [0.50, 0.50]]) {
      room.box(10.6 + dx, Y0 + 1.35, 9.4 + dz, 0.10, 2.30, 0.10, CEDAR_DARK);
    }
    addLamp(room, 10.6, Y0 + 2.0, 9.8, 9.0, 0.72, [1.0, 0.78, 0.38]);

    // -----------------------------------------------------------------------
    // 3. 1F MAIN FLOOR: SHATEKI SHOOTING HALL & 5-TIER PRIZE WALL (大射的場)
    // -----------------------------------------------------------------------
    // Warm Hinoki plank floor across entire 1F interior (x ∈ [-11.2, +9.8], z ∈ [-9.6, +8.0])
    for (let p = 0; p < 20; p++) {
      room.box(-10.6 + p * 1.04, Y1, -0.8, 1.00, 0.18, 17.6, pick(HINOKI, p));
    }
    // Left (West) & Back (North) Plaster Walls with Cedar Timber Framing
    room.box(-11.2, Y1 + 4.4, -0.8, 0.24, 8.8, 17.8, PLASTER, { layer: 'west' });
    room.box( -0.7, Y1 + 4.8, -9.6, 21.4, 9.6, 0.24, PLASTER, { layer: 'north' });
    for (const pz of [-9.5, -4.6, 0.4, 5.4, 8.0]) {
      room.box(-11.1, Y1 + 4.4, pz, 0.28, 8.8, 0.28, CEDAR_DARK, { layer: 'west' });
    }
    for (const px of [-11.1, -5.4, 0.2, 5.2, 9.8]) {
      room.box(px, Y1 + 4.8, -9.5, 0.28, 9.6, 0.28, CEDAR_DARK, { layer: 'north' });
    }

    // --- TOWERING 5-TIER WOODEN SHATEKI PRIZE DISPLAY WALL (圧巻の5段大景品棚!) ---
    // Spanning x = -10.2, z ∈ [-6.8, +5.8]
    room.box(-10.2, Y1 + 0.72, -0.5, 1.65, 1.36, 12.8, WOOD_WARM); // base cabinet
    room.box(-10.5, Y1 + 3.25, -0.5, 1.05, 5.10, 12.8, BEAM_WOOD, { layer: 'west' }); // tall shelf backing
    const shelfYs = [Y1 + 1.44, Y1 + 2.38, Y1 + 3.32, Y1 + 4.26, Y1 + 5.20];
    for (const sy of shelfYs) {
      room.box(-10.1, sy, -0.5, 1.35, 0.12, 12.6, CEDAR_DARK);
    }
    // TOP TIER (y = shelfYs[4]): Giant Daruma Dolls, Golden Maneki-Neko Lucky Cats, & Spinning Tops!
    buildDaruma(room, -10.0, shelfYs[4] + 0.06,  4.4, 1.15, CRIMSON);
    buildDaruma(room, -10.0, shelfYs[4] + 0.06,  2.8, 0.85, GOLD_BRIGHT);
    buildDaruma(room, -10.0, shelfYs[4] + 0.06,  1.2, 1.12, CRIMSON);
    buildManekiNeko(room, -10.0, shelfYs[4] + 0.06, -0.6, 1.18, GOLD_BRIGHT);
    buildManekiNeko(room, -10.0, shelfYs[4] + 0.06, -2.1, 1.12, '#fff8e8');
    // Giant colorful wooden spinning tops (独楽)
    for (let t = 0; t < 2; t++) {
      const tz = -3.6 - t * 1.15;
      room.box(-10.0, shelfYs[4] + 0.26, tz, 0.74, 0.24, 0.74, t === 0 ? '#2a68b8' : CRIMSON);
      room.box(-10.0, shelfYs[4] + 0.44, tz, 0.44, 0.16, 0.44, GOLD_BRIGHT);
      room.box(-10.0, shelfYs[4] + 0.58, tz, 0.12, 0.18, 0.12, '#f8eed6');
    }
    buildDaruma(room, -10.0, shelfYs[4] + 0.06, -5.8, 1.16, CRIMSON);

    // TIER 4 (y = shelfYs[3]): Kokeshi Dolls & Retro Toy Boxes!
    for (let i = 0; i < 12; i++) {
      const pz = -6.0 + i * 1.02;
      if (i % 3 === 0) {
        buildKokeshi(room, -10.0, shelfYs[3] + 0.06, pz, pick(PRIZE_COLS, i), 1.0);
      } else {
        room.box(-10.0, shelfYs[3] + 0.40, pz, 0.62, 0.68, 0.72, pick(PRIZE_COLS, i * 2 + 1), { emit: 0.14 });
        room.box(-9.68, shelfYs[3] + 0.42, pz, 0.06, 0.36, 0.44, '#fff4d4', { emit: 0.20 });
      }
    }
    // TIER 3 & TIER 2: 28 Colorful Retro Dagashi Candy Boxes, Tin Canisters, & Mini Drums!
    for (const tierIdx of [2, 1]) {
      const sy = shelfYs[tierIdx] + 0.06;
      for (let i = 0; i < 14; i++) {
        const pz = -6.1 + i * 0.90;
        const col = pick(PRIZE_COLS, i * 3 + tierIdx * 5);
        room.box(-9.95, sy + 0.32, pz, 0.56, 0.56, 0.64, col, { emit: 0.15 });
        room.box(-9.65, sy + 0.34, pz, 0.05, 0.26, 0.34, i % 2 === 0 ? GOLD_BRIGHT : '#fff6e0', { emit: 0.22 });
      }
    }
    // BASE COUNTER TIER (y = shelfYs[0]): Round Candy Baskets & Toy Trays!
    for (let i = 0; i < 8; i++) {
      const pz = -5.4 + i * 1.50;
      room.box(-9.7, shelfYs[0] + 0.18, pz, 0.92, 0.24, 0.98, '#c69a5c');
      room.box(-9.7, shelfYs[0] + 0.32, pz, 0.76, 0.14, 0.82, pick(PRIZE_COLS, i * 2), { emit: 0.20 });
    }

    // --- LONG POLISHED SHATEKI SHOOTING COUNTER & 5 CORK RIFLES (大射的カウンター) ---
    room.box(-5.2, Y1 + 0.72, 0.2, 1.55, 1.32, 9.6, WOOD_WARM);
    room.box(-5.2, Y1 + 1.42, 0.2, 1.72, 0.14, 9.8, BEAM_WOOD);
    // 5 Cork Rifles (コルク銃) resting along the counter!
    for (let g = 0; g < 5; g++) {
      buildCorkRifle(room, -5.2, Y1 + 1.48, -3.4 + g * 1.75, 0.12 - (g % 2) * 0.24);
    }
    // 3 Wooden Cork Ammo Bowls (コルク弾鉢)
    for (const cz of [-2.4, 1.0, 3.8]) {
      room.box(-5.2, Y1 + 1.58, cz, 0.46, 0.18, 0.46, CEDAR_DARK);
      room.box(-5.2, Y1 + 1.66, cz, 0.34, 0.10, 0.34, '#d8aa6c');
    }

    // Center-Front Low Refreshment Table with Red Zabuton & Ramune Bottles!
    room.box(-1.0, Y1 + 0.56, 4.4, 2.20, 0.12, 1.45, BEAM_WOOD);
    for (const [dx, dz] of [[-0.9, -0.55], [0.9, -0.55], [-0.9, 0.55], [0.9, 0.55]]) {
      room.box(-1.0 + dx, Y1 + 0.28, 4.4 + dz, 0.14, 0.48, 0.14, CEDAR_DARK);
    }
    for (const [rx, rz] of [[-1.5, 4.2], [-1.1, 4.5], [-0.6, 4.3], [-0.3, 4.6]]) {
      room.box(rx, Y1 + 0.80, rz, 0.14, 0.38, 0.14, RAMUNE_BLUE, { emit: 0.45 });
    }
    // Hot amazake pot with gentle steam!
    room.box(-1.6, Y1 + 0.72, 4.7, 0.30, 0.24, 0.30, '#3a3430');
    room.steam.push({ x: -1.6, y: Y1 + 0.92, z: 4.7, rad: 0.24, intensity: 0.48 });
    // 4 Red Zabuton floor cushions
    for (const [zx, zz] of [[-1.6, 5.6], [-0.4, 5.6], [-1.6, 3.2], [-0.4, 3.2]]) {
      room.box(zx, Y1 + 0.16, zz, 0.96, 0.16, 0.96, CRIMSON);
    }

    // --- 1F RIGHT: 3 INCLINED RETRO SMART-BALL MACHINES & 7 DAGASHI CANDY JARS ---
    buildSmartBall(room, 4.0, Y1 + 0.08, 4.2, CRIMSON);
    buildSmartBall(room, 6.2, Y1 + 0.08, 4.2, '#2a68b8');
    buildSmartBall(room, 8.4, Y1 + 0.08, 4.2, '#268a48');
    // Hanging Wooden Shelf with 7 Rainbow Glass Dagashi Candy Jars (駄菓子ガラス瓶棚)!
    room.box(6.2, Y1 + 3.45, 0.6, 6.4, 0.14, 0.82, BEAM_WOOD);
    const jarCols = [CRIMSON, '#f0a424', '#46b848', '#ea6a98', '#38a8c8', '#f4dc44', '#8e44b4'];
    for (let j = 0; j < 7; j++) {
      buildCandyJar(room, 3.5 + j * 0.88, Y1 + 3.52, 0.6, jarCols[j]);
    }

    // Center-Back Wooden Staircase with Handrails climbing from 1F to 2F Mezzanine!
    for (let s = 0; s < 10; s++) {
      const t = s / 9;
      room.box(1.1, Y1 + 0.26 + t * (Y2 - Y1 - 0.20), 1.8 - t * 4.4, 2.05, 0.22, 0.52, pick(HINOKI, s));
    }
    room.box(0.05, Y1 + 2.85, -0.4, 0.14, 0.14, 5.6, CEDAR_DARK, { pitch: 0.72 });
    room.box(2.15, Y1 + 2.85, -0.4, 0.14, 0.14, 5.6, CEDAR_DARK, { pitch: 0.72 });

    // Wooden Festival Name Plaques (寄進木札) on Back Wall under 2F Mezzanine
    for (let k = 0; k < 5; k++) {
      room.box(-4.2 + k * 0.58, Y1 + 3.1, -3.0, 0.36, 1.10, 0.08, '#c6985e');
      room.box(-4.2 + k * 0.58, Y1 + 3.1, -2.95, 0.14, 0.74, 0.04, '#241c18');
    }

    // Warm 1F Interior Point Lights
    addLamp(room, -6.2, Y1 + 4.2, 0.4, 16.0, 1.05, [1.0, 0.82, 0.46]);
    addLamp(room,  0.4, Y1 + 4.0, 3.6, 15.0, 0.90, [1.0, 0.84, 0.50]);
    addLamp(room,  6.2, Y1 + 3.4, 4.4, 14.0, 0.95, [1.0, 0.82, 0.44]);

    // -----------------------------------------------------------------------
    // 4. 2F STEPPED-BACK FESTIVAL MASK, TAIKO & YUKATA TATAMI LOFT (100% SUNLIT!)
    //    Located cleanly on x ∈ [-5.4, +9.8], z ∈ [-9.6, -2.0], y = Y2
    // -----------------------------------------------------------------------
    // 2F Left Wooden Floor (Mask & Taiko Stage: x ∈ [-5.4, +2.8], z ∈ [-9.6, -2.6])
    for (let p = 0; p < 9; p++) {
      room.box(-4.9 + p * 0.92, Y2, -6.1, 0.88, 0.20, 7.0, pick(HINOKI, p));
    }
    // 2F Right Tatami Yukata Refreshment Loft (x ∈ [+2.8, +9.8], z ∈ [-9.6, -1.8])
    buildTatamiZone(room, 2.8, 9.8, -9.6, -1.8, Y2 + 0.04, 3, 3);

    // 2F Right Plaster Wall + Glowing Shoji Window + Open Timber Balcony Railing!
    room.box(9.8, Y2 + 2.4, -5.7, 0.24, 4.8, 7.8, PLASTER);
    room.box(9.66, Y2 + 2.5, -5.6, 0.12, 2.1, 3.8, '#ffeaa8', { emit: 0.62 });
    // Wooden Balcony Railing overlooking 1F Smart-Ball Arcade
    room.box(6.3, Y2 + 0.95, -1.85, 7.0, 0.12, 0.14, BEAM_WOOD);
    for (let r = 0; r < 10; r++) {
      room.box(3.0 + r * 0.72, Y2 + 0.50, -1.85, 0.08, 0.88, 0.08, BEAM_WOOD);
    }

    // --- 2F LEFT: FESTIVAL MASK BOARD (お面壁6種), PRIZE CRATES & TAIKO DRUMS! ---
    room.box(-3.0, Y2 + 2.65, -9.38, 3.6, 2.45, 0.14, '#c4965a', { layer: 'north' });
    buildFestivalMask(room, -4.1, Y2 + 3.20, -9.26, 'kitsune');
    buildFestivalMask(room, -3.0, Y2 + 3.20, -9.26, 'tengu');
    buildFestivalMask(room, -1.9, Y2 + 3.20, -9.26, 'hyottoko');
    buildFestivalMask(room, -4.1, Y2 + 2.10, -9.26, 'okame');
    buildFestivalMask(room, -3.0, Y2 + 2.10, -9.26, 'tengu');
    buildFestivalMask(room, -1.9, Y2 + 2.10, -9.26, 'oni');

    // Stacked Wooden Prize Crates (景品木箱)
    room.box(-4.2, Y2 + 0.62, -6.2, 1.35, 1.05, 1.25, '#c49252');
    room.box(-4.2, Y2 + 1.38, -6.2, 0.92, 0.52, 0.86, GOLD_BRIGHT, { emit: 0.18 });
    room.box(-2.4, Y2 + 0.52, -7.2, 1.45, 0.86, 1.25, WOOD_WARM);
    room.box(-2.6, Y2 + 1.06, -7.2, 0.54, 0.34, 0.54, CRIMSON);
    room.box(-2.0, Y2 + 1.06, -7.2, 0.54, 0.34, 0.54, '#2a62b4');
    room.box(-0.6, Y2 + 0.68, -8.4, 1.45, 1.18, 1.35, '#b88648');
    room.box(-0.6, Y2 + 1.82, -8.4, 1.35, 1.08, 1.25, '#c89656');
    room.box(-0.6, Y2 + 2.48, -8.4, 0.96, 0.24, 0.96, VERMILION);

    // Grand Festival O-Daiko Drum (大太鼓) & Shime-Daiko Drum (締め太鼓)!
    buildTaikoDrum(room,  1.4, Y2 + 0.10, -7.4, 1.12,  0.40);
    buildTaikoDrum(room, -1.4, Y2 + 0.10, -4.4, 0.72, -0.30);

    // --- 2F RIGHT: YUKATA TATAMI LOFT (2 Tables, Zabuton, Ramune, 7-Lantern Garland!) ---
    for (const [tx, tz] of [[5.2, -6.2], [7.8, -4.6]]) {
      room.box(tx, Y2 + 0.60, tz, 1.75, 0.12, 1.25, BEAM_WOOD);
      for (const [dx, dz] of [[-0.72, -0.48], [0.72, -0.48], [-0.72, 0.48], [0.72, 0.48]]) {
        room.box(tx + dx, Y2 + 0.32, tz + dz, 0.12, 0.46, 0.12, CEDAR_DARK);
      }
      // Glowing Ramune Soda Bottles on each tatami table!
      room.box(tx - 0.32, Y2 + 0.84, tz - 0.12, 0.14, 0.38, 0.14, RAMUNE_BLUE, { emit: 0.48 });
      room.box(tx + 0.28, Y2 + 0.84, tz + 0.10, 0.14, 0.38, 0.14, '#70f0a8', { emit: 0.42 });
      // Zabuton cushions
      room.box(tx - 0.5, Y2 + 0.18, tz + 1.05, 0.90, 0.14, 0.90, CRIMSON);
      room.box(tx + 0.5, Y2 + 0.18, tz - 1.05, 0.90, 0.14, 0.90, '#4a5a78');
    }

    // 7-Lantern Overhead Festival Garland spanning the 2F Loft Front Beam!
    room.box(6.3, Y_TOP - 0.12, -1.85, 7.2, 0.24, 0.24, CEDAR_DARK);
    for (let i = 0; i < 7; i++) {
      const lx = 3.4 + i * 0.96;
      buildChochin(room, lx, Y_TOP - 0.78, -1.85, VERMILION, '#fff6dc', 0.76, 0.96, 0.22);
    }
    addLamp(room, 6.2, Y2 + 3.4, -4.6, 15.0, 1.02, [1.0, 0.82, 0.46]);
    addLamp(room, -1.6, Y2 + 3.4, -6.2, 15.0, 0.94, [1.0, 0.84, 0.50]);

    // -----------------------------------------------------------------------
    // 5. EXPOSED SNOW-DUSTED TIMBER ROOF TRUSSES OVER 2F LOFT (開放小屋組み屋根)
    // -----------------------------------------------------------------------
    room.box(2.2, Y_TOP + 2.0, -9.5, 15.6, 0.34, 0.46, '#222832', { layer: 'north' }); // ridge beam
    room.box(2.2, Y_TOP + 2.24, -9.5, 15.4, 0.14, 0.38, '#f5f8fd', { layer: 'north' }); // snow on ridge
    for (let r = 0; r < 8; r++) {
      const rx = -4.6 + r * 2.02;
      // Exposed sloped cedar rafter with thin snow strip on top (100% open between rafters!)
      room.box(rx, Y_TOP + 1.0, -5.7, 0.24, 0.26, 8.2, BEAM_WOOD, { pitch: 0.25 });
      room.box(rx, Y_TOP + 1.18, -5.7, 0.20, 0.10, 7.8, pick(SNOW_COLS, r), { pitch: 0.25 });
    }
    room.box(9.8, Y_TOP + 0.05, -5.7, 0.28, 0.28, 8.0, CEDAR_DARK);
    room.box(9.8, Y_TOP + 2.4, -9.5, 0.28, 4.8, 0.28, CEDAR_DARK);

    // -----------------------------------------------------------------------
    // 6. LIVELY ONSEN FESTIVAL CHARACTERS (店主1名・浴衣客6名 = 計7名!)
    // -----------------------------------------------------------------------
    // 1F Festival Shopkeeper behind Shateki counter
    addPerson(room, -7.2, Y1 + 0.16,  0.4,  1.50, 'shopkeeper', '#243c68', '#f2c84b', 'idle', 6);
    // 1F Guests aiming cork rifles & browsing prizes
    addPerson(room, -3.4, Y1 + 0.16,  1.4, -1.55, 'guest',      '#9c3c7a', '#f8d468', 'idle', 5);
    addPerson(room, -3.4, Y1 + 0.16, -2.0, -1.50, 'guest',      '#48647c', '#d8b060', 'idle', 2);
    addPerson(room, -2.4, Y1 + 0.16,  4.4, -0.40, 'guest',      '#4c4284', '#e8a848', 'idle', 3);
    addPerson(room,  4.0, Y1 + 0.16,  5.8,  3.10, 'player',     '#c84a54', '#f8dc74', 'idle', 9);
    // 2F Yukata Guests enjoying Ramune at the Tatami Loft!
    addPerson(room,  5.2, Y2 + 0.18, -5.0,  3.05, 'guest',      '#3a6e64', '#f4c858', 'idle', 11);
    addPerson(room,  7.8, Y2 + 0.18, -5.6,  0.10, 'guest',      '#c44c72', '#f8d868', 'idle', 4);

    // -----------------------------------------------------------------------
    // 7. ULTRA-DENSE MICRO-VOXEL CRAFT DETAILS (瓦畝・釘＆玉・駄菓子粒・組子格子・太鼓鋲!)
    // -----------------------------------------------------------------------
    // A) Individual Kawara Roof Tile Ribs (瓦の畝) & Snow Pillows on Front & Right Eaves
    for (let i = 0; i < 42; i++) {
      const tx = -11.4 + i * 0.52;
      room.box(tx, Y1 + 2.52, 8.38, 0.14, 0.12, 1.05, '#1e242c', { pitch: 0.34 });
      if (i % 3 === 0) room.box(tx, Y1 + 2.66, 8.28, 0.36, 0.12, 0.56, pick(SNOW_COLS, i));
    }
    for (let i = 0; i < 20; i++) {
      const tz = -1.2 + i * 0.50;
      room.box(10.30, Y1 + 2.52, tz, 1.05, 0.12, 0.14, '#1e242c', { roll: -0.34 });
      if (i % 3 === 0) room.box(10.22, Y1 + 2.66, tz, 0.56, 0.12, 0.36, pick(SNOW_COLS, i));
    }

    // B) Vertical Cedar Wainscot Battens (腰板桟) along Front & Right Exterior Walls
    for (let i = 0; i < 32; i++) {
      const sx = -11.4 + (i + 0.5) * 0.68;
      if (sx > -1.8 && sx < 1.8) continue;
      room.box(sx, Y1 + 0.46, 8.24, 0.08, 0.88, 0.06, '#26160e');
    }
    for (let i = 0; i < 14; i++) {
      const sz = -1.2 + (i + 0.5) * 0.66;
      room.box(10.14, Y1 + 0.46, sz, 0.06, 0.88, 0.08, '#26160e');
    }

    // C) Tiny Sparkling Candy Pieces inside ALL 8 Counter Baskets & ALL 7 Dagashi Glass Jars!
    for (let i = 0; i < 8; i++) {
      const pz = -5.4 + i * 1.50;
      for (let c = 0; c < 12; c++) {
        const cx = -9.96 + (c % 4) * 0.18;
        const cz = pz - 0.24 + Math.floor(c / 4) * 0.24;
        room.box(cx, shelfYs[0] + 0.42 + (c % 2) * 0.06, cz, 0.12, 0.10, 0.12, pick(PRIZE_COLS, i * 5 + c), { emit: 0.28 });
      }
    }
    for (let j = 0; j < 7; j++) {
      const jx = 3.5 + j * 0.88;
      for (let c = 0; c < 9; c++) {
        const dx = ((c % 3) - 1) * 0.12;
        const dy = Math.floor(c / 3) * 0.14;
        room.box(jx + dx, Y1 + 3.68 + dy, 0.68 + (c % 2) * 0.08, 0.10, 0.10, 0.10, pick(PRIZE_COLS, j * 3 + c), { emit: 0.34 });
      }
    }

    // D) Fine Brass Pin Grids (30 nails + glass marbles) & Plungers on ALL 3 Smart-Ball Machines!
    for (const mx of [4.0, 6.2, 8.4]) {
      for (let r = 0; r < 6; r++) {
        for (let c = 0; c < 5; c++) {
          const px = mx - 0.48 + c * 0.24;
          const pz = 3.35 + r * 0.30;
          const py = Y1 + 1.54 - (pz - 4.2) * 0.16;
          room.box(px, py, pz, 0.04, 0.07, 0.04, GOLD_BRIGHT, { emit: 0.35 });
        }
      }
      // Rolling shiny white/cyan glass balls + spring plunger handle
      for (let b = 0; b < 5; b++) {
        const bx = mx - 0.36 + b * 0.18;
        const bz = 4.65 - (b % 3) * 0.34;
        room.box(bx, Y1 + 1.56 - (bz - 4.2) * 0.16, bz, 0.09, 0.09, 0.09, b % 2 === 0 ? '#ffffff' : RAMUNE_BLUE, { emit: 0.55 });
      }
      room.box(mx + 0.58, Y1 + 1.26, 5.42, 0.12, 0.12, 0.32, '#c8c4be');
      room.box(mx + 0.58, Y1 + 1.26, 5.60, 0.16, 0.16, 0.10, CRIMSON);
    }

    // E) Extra Multi-Color Prize Box Ribbons & Mini Toy Drums on Prize Shelves!
    for (const tierIdx of [1, 2, 3]) {
      const sy = shelfYs[tierIdx] + 0.06;
      for (let i = 0; i < 14; i++) {
        const pz = -6.1 + i * 0.90;
        room.box(-9.95, sy + 0.62, pz, 0.58, 0.06, 0.12, GOLD_BRIGHT, { emit: 0.20 });
        room.box(-9.95, sy + 0.62, pz, 0.12, 0.06, 0.66, GOLD_BRIGHT, { emit: 0.20 });
      }
    }

    // F) Fine Kumiko Shoji Lattice Muntins on 2F Right Window & 1F Right Snow-Dusted Window!
    for (let v = 0; v < 7; v++) {
      room.box(9.58, Y2 + 2.50, -7.4 + v * 0.60, 0.06, 2.10, 0.05, CEDAR_DARK);
    }
    for (let h = 0; h < 5; h++) {
      room.box(9.58, Y2 + 1.60 + h * 0.45, -5.6, 0.06, 0.05, 3.80, CEDAR_DARK);
    }
    // 1F Right Exterior Lattice Window (雪化粧の小格子窓)
    room.box(9.92, Y1 + 3.25, -4.6, 0.18, 1.85, 2.60, CEDAR_DARK);
    room.box(9.86, Y1 + 3.25, -4.6, 0.08, 1.65, 2.40, '#ffe29c', { emit: 0.52 });
    for (let b = 0; b < 9; b++) {
      room.box(10.02, Y1 + 3.25, -5.7 + b * 0.275, 0.08, 1.75, 0.07, BEAM_WOOD);
    }
    room.box(10.22, Y1 + 4.30, -4.6, 0.62, 0.16, 2.95, TILE_DARK[0]);
    room.box(10.22, Y1 + 4.44, -4.6, 0.54, 0.12, 2.85, SNOW_COLS[0]);

    // G) Brass Drumhead Tacks (太鼓の鋲) on Grand O-Daiko & Festival Hanging Banners (祭のぼり)!
    for (let t = 0; t < 12; t++) {
      const a = (t / 12) * PI * 2;
      room.box(1.4 + Math.cos(a) * 0.58, Y2 + 1.50 + Math.sin(a) * 0.58, -6.72, 0.07, 0.07, 0.07, GOLD_BRIGHT, { emit: 0.30 });
    }
    // Overhead Festival Paper Shide / Red-White Bunting Flags across 1F Shooting Hall!
    for (let f = 0; f < 16; f++) {
      const fx = -9.6 + f * 0.92;
      room.box(fx, Y1 + 5.85, 2.8, 0.42, 0.54, 0.06, f % 2 === 0 ? CRIMSON : '#fff8e8', { emit: 0.25 });
      room.box(fx, Y1 + 6.18, 2.8, 0.94, 0.05, 0.05, '#261c16');
    }

    // Bright Winter Sunlit Bounce Lights
    addLamp(room,  8.0, 14.6,  9.5, 32.0, 0.76, [1.0, 0.94, 0.86]);
    addLamp(room, -7.5, 13.0, 10.5, 28.0, 0.68, [0.96, 0.94, 1.0]);

    const exitDoorBox = { min: [-2.0, 0, 7.6], max: [2.0, 3.6, 11.4] };
    const spec = { title, w: W, d: D, floors: 2, fh: 4.6, theme: 'machiya' };
    return { room, bounds: { w: W, h: H_TOTAL, d: D }, exitDoorBox, spec };
  }

  H.InteriorShateki = { build };
})();
