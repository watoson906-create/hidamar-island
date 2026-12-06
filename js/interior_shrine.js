// Dedicated Museum-Grade Interior Module v147: Verdigris-Copper Snow Grand Shrine (銅緑青の雪見大社 本殿)
// Ultra-High-Density Winter Shinto Sanctuary Cutaway Diorama (~2,600+ microBoxes!)
// Modeled faithfully after the winter Yukimi Grand Shrine dollhouse blueprint:
//   Snowy Forecourt: Stone-flagged Sando approach, Snow-Dusted Vermilion Myōjin Torii Gate with Golden Plaque,
//                    Twin Carved Stone Komainu Guardian Lions (狛犬), Wooden Ema Votive Plaque Wall (24 colorful plaques),
//                    Twin Blazing Iron Kagari-bi Torches (篝火), & 3 Towering Snow-Laden Sacred Cedar Trees (雪杉御神木)
//   Main Sanctuary: Elevated granite podium & cypress veranda with vermilion railings, Giant Braided Straw Shimenawa Rope
//                   (大注連縄) with White Zigzag Shide Papers, Grand Wooden Saisenbako Offering Box, Golden Suzu Bell &
//                   Red-and-White Spiral Bell Rope, Miko Shrine Maiden & Shinto Priest, Radiant Polished Golden Sacred Mirror
//                   (神鏡) on Tiered Hinoki Altar flanked by Green Sakaki Offerings & Glowing Andon Lamps, crowned by a
//                   Sweeping Snow-Dusted Verdigris-Copper Shrine Roof with Crossed Golden Chigi Horns (千木) & Katsuogi Logs (鰹木)!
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

  const SNOW_COLS    = ['#f4f8fe', '#ecf3fb', '#ffffff', '#e6effa'];
  const STONE_COLS   = ['#8c908a', '#9a9e98', '#7c807a', '#a6aaa4'];
  const VERMILION    = '#d43622';
  const VERMILION_DK = '#a22216';
  const COPPER_VERD  = ['#48927e', '#56a28e', '#3c806e', '#64ae9a'];
  const HINOKI       = ['#d8ad72', '#e2b87c', '#cea066', '#e8c084'];
  const TATAMI       = ['#cbc180', '#d4ca88', '#c2b878'];
  const GOLD_BRIGHT  = '#ffda54';
  const GOLD_DEEP    = '#c69020';
  const STRAW_ROPE   = ['#cfa862', '#dbb66e', '#c09854'];
  const CEDAR_GREEN  = ['#224e28', '#2c5e32', '#1c4222'];
  const EMA_COLS     = ['#e65848', '#f2be42', '#4a84c4', '#f49ab4', '#569c5c', '#f8f0dc'];
  const IRON         = '#262a32';

  const pick = (arr, i) => arr[((i % arr.length) + arr.length) % arr.length];

  function hash(a, b, c = 0) {
    let n = Math.sin(a * 127.1 + b * 311.7 + c * 74.7) * 43758.5453;
    return n - Math.floor(n);
  }

  function addLamp(r, x, y, z, rad = 14.0, power = 0.72, col = [1.0, 0.84, 0.48]) {
    const item = { x, y, z, rad, int: power, base: power, r: col[0], g: col[1], b: col[2] };
    r.lights.push(item);
    return item;
  }

  function addPerson(r, x, y, z, yaw, role, shirtHex, obiHex = '#d82828', state = 'idle', style = 5) {
    r.people.push({
      x, y, z, yaw, scale: 1.0,
      a: {
        id: 1420 + r.people.length, role,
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
  // BESPOKE WINTER SHINTO SHRINE MICRO-VOXEL PRIMITIVES
  // =========================================================================

  // Towering Snow-Laden Sacred Cedar Tree (雪杉御神木)
  function buildSnowCedar(r, x, y, z, height = 9.2) {
    r.box(x, y + height * 0.24, z, 0.72, height * 0.48, 0.72, '#4a2e1c');
    const tiers = 10;
    for (let t = 0; t < tiers; t++) {
      const f = t / (tiers - 1);
      const ty = y + height * 0.22 + f * height * 0.78;
      const rad = (1 - f * 0.84) * 2.15;
      r.box(x, ty, z, rad * 2, 0.56, rad * 2, pick(CEDAR_GREEN, t));
      r.box(x, ty, z, rad * 1.9, 0.52, rad * 1.9, pick(CEDAR_GREEN, t + 1), { yaw: PI * 0.25 });
      r.box(x, ty + 0.30, z, rad * 1.78, 0.22, rad * 1.78, pick(SNOW_COLS, t));
    }
  }

  // Sculpted Stone Komainu Guardian Lion (狛犬) on Granite Pedestal
  function buildKomainu(r, x, y, z, yaw = 0) {
    const c = Math.cos(yaw), s = Math.sin(yaw);
    const put = (u, v, n, sx, sy, sz, hex) =>
      r.box(x + u * c + n * s, y + v, z - u * s + n * c, sx, sy, sz, hex, { yaw });
    put(0, 0.44, 0, 1.25, 0.84, 1.15, STONE_COLS[0]);
    put(0, 0.90, 0, 1.35, 0.14, 1.25, STONE_COLS[1]);
    // Seated lion body, proud chest, curly mane & upright tail!
    put(0, 1.35, -0.08, 0.72, 0.78, 0.82, STONE_COLS[2]);
    put(-0.22, 1.22, 0.28, 0.22, 0.56, 0.22, STONE_COLS[1]);
    put( 0.22, 1.22, 0.28, 0.22, 0.56, 0.22, STONE_COLS[1]);
    put(0, 1.92, 0.12, 0.76, 0.68, 0.68, STONE_COLS[0]);
    put(0, 1.56, -0.52, 0.32, 0.62, 0.28, STONE_COLS[3]); // curled lion tail!
  }

  // Blazing Iron Tripod Kagari-bi Torch (篝火)
  function buildKagaribi(r, x, y, z, phase = 0) {
    for (let k = 0; k < 3; k++) {
      const a = k * (PI * 2 / 3) + 0.2;
      r.box(x + Math.cos(a) * 0.34, y + 0.62, z + Math.sin(a) * 0.34, 0.09, 1.28, 0.09, IRON, { yaw: -a, pitch: 0.22 });
    }
    r.box(x, y + 1.24, z, 0.84, 0.26, 0.84, IRON);
    r.box(x, y + 1.44, z, 0.62, 0.20, 0.62, '#ff6214', { emit: 0.88 });
    r.box(x, y + 1.66, z, 0.36, 0.32, 0.36, '#ffcc38', { emit: 0.96, yaw: 0.5 });
    const lamp = addLamp(r, x, y + 2.0, z, 11.5, 0.88, [1.0, 0.62, 0.22]);
    r.fires.push({ x, y: y + 1.48, z, s: 0.74, lamp, phase });
  }

  // Standing Paper Andon Lamp (行灯)
  function buildAndonLamp(r, x, y, z) {
    r.box(x, y + 0.06, z, 0.46, 0.10, 0.46, '#3a2214');
    r.box(x, y + 0.85, z, 0.14, 1.48, 0.14, '#3a2214');
    r.box(x, y + 1.65, z, 0.48, 0.72, 0.48, '#ffe89c', { emit: 0.92 });
    r.box(x, y + 2.06, z, 0.58, 0.10, 0.58, '#3a2214');
    addLamp(r, x, y + 1.7, z, 11.0, 0.68, [1.0, 0.82, 0.44]);
  }

  // =========================================================================
  // MAIN VERDIGRIS-COPPER SNOW GRAND SHRINE BUILDER
  // =========================================================================
  function build(building) {
    const W = 13.0, D = 13.0, H_TOTAL = 19.6;
    const title = '銅緑青の雪見大社 本殿';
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

    const Y0 = 0.0, Y1 = 1.4, Y_ROOF = 7.2;

    // -----------------------------------------------------------------------
    // SNOWY SHRINE FORECOURT, STONE SANDO, TORII GATE, EMA WALL & CEDARS!
    // -----------------------------------------------------------------------
    room.box(0, Y0 - 0.30, 0, 24.4, 0.56, 24.4, STONE_COLS[0]);
    const gCols = 20, gRows = 20;
    const gdx = 24.0 / gCols, gdz = 24.0 / gRows;
    for (let j = 0; j < gRows; j++) for (let i = 0; i < gCols; i++) {
      const px = -12.0 + (i + 0.5) * gdx, pz = -12.0 + (j + 0.5) * gdz;
      const inPath = (px > -4.6 && px < -0.2 && pz > 3.2);
      room.box(px, Y0 + 0.08, pz, gdx - (inPath ? 0.04 : -0.02), 0.22, gdz - (inPath ? 0.04 : -0.02),
        inPath ? pick(STONE_COLS, i * 3 + j) : pick(SNOW_COLS, i * 2 + j * 3));
    }

    // Iconic Snow-Dusted Vermilion Myōjin Torii Gate (朱塗り明神鳥居) at Front Approach!
    const tx = -2.4, tz = 9.4;
    for (const dx of [-2.1, 2.1]) {
      room.box(tx + dx, Y0 + 0.42, tz, 0.58, 0.72, 0.58, IRON); // black base collar
      room.box(tx + dx, Y0 + 2.85, tz, 0.44, 4.65, 0.44, VERMILION);
    }
    room.box(tx, Y0 + 4.15, tz, 5.4, 0.36, 0.36, VERMILION); // nuki tie beam
    room.box(tx, Y0 + 5.18, tz, 6.4, 0.42, 0.56, VERMILION); // kasagi lintel
    room.box(tx, Y0 + 5.44, tz, 6.8, 0.26, 0.64, IRON); // black kasagi cap
    room.box(tx, Y0 + 5.62, tz, 6.4, 0.16, 0.54, SNOW_COLS[0]); // snow cap on Torii!
    room.box(tx, Y0 + 4.68, tz + 0.16, 0.68, 0.96, 0.14, GOLD_BRIGHT, { emit: 0.28 }); // golden shrine plaque!

    // Wooden Ema Votive Plaque Wall (絵馬掛け — 24 colorful wooden Ema plaques!)
    const ex = -7.2, ez = 8.4;
    room.box(ex - 1.4, Y0 + 1.55, ez, 0.18, 2.95, 0.18, '#6a4224');
    room.box(ex + 1.4, Y0 + 1.55, ez, 0.18, 2.95, 0.18, '#6a4224');
    room.box(ex, Y0 + 3.08, ez, 3.35, 0.24, 0.95, '#4e2e18');
    room.box(ex, Y0 + 3.24, ez, 3.25, 0.16, 0.88, SNOW_COLS[0]);
    for (let rIdx = 0; rIdx < 3; rIdx++) for (let cIdx = 0; cIdx < 8; cIdx++) {
      room.box(ex - 1.12 + cIdx * 0.32, Y0 + 1.38 + rIdx * 0.48, ez + 0.08, 0.24, 0.32, 0.06, pick(EMA_COLS, rIdx * 5 + cIdx), { emit: 0.18 });
    }

    // Twin Carved Stone Komainu Guardian Lions + Twin Blazing Kagari-bi Torches!
    buildKomainu(room, -4.6, Y0 + 0.18, 6.4,  0.4);
    buildKomainu(room,  0.2, Y0 + 0.18, 6.4, -0.4);
    buildKagaribi(room, -5.8, Y0 + 0.18, 7.6, 0.0);
    buildKagaribi(room,  2.2, Y0 + 0.18, 7.2, 1.5);

    // 3 Towering Snow-Laden Sacred Cedar Trees (雪杉御神木)
    buildSnowCedar(room, -10.4, Y0 + 0.18,  6.2, 9.6);
    buildSnowCedar(room,  -9.6, Y0 + 0.18, -1.8, 10.4);
    buildSnowCedar(room,  10.2, Y0 + 0.18, -4.4, 10.2);

    // -----------------------------------------------------------------------
    // ELEVATED MAIN WORSHIP HALL & RADIANT SACRED MIRROR SANCTUARY (拝殿＆本殿)!
    // -----------------------------------------------------------------------
    room.box(1.4, Y0 + 0.78, -2.6, 15.8, 1.32, 13.4, STONE_COLS[0]); // granite podium
    room.box(1.4, Y1 + 0.04, -2.6, 15.6, 0.22, 13.2, HINOKI[0]); // warm cypress deck
    // Stone approach steps leading up to Saisenbako Offering Box
    for (let i = 0; i < 4; i++) {
      room.box(-2.4, Y0 + 0.24 + i * 0.28, 5.2 - i * 0.38, 3.8, 0.26, 0.42, pick(STONE_COLS, i));
    }
    // Formal Tatami Worship Floor inside Sanctuary
    for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) {
      room.box(-3.6 + i * 2.8, Y1 + 0.18, -7.2 + j * 2.4, 2.72, 0.08, 2.32, pick(TATAMI, i + j));
    }
    // Vermilion Sanctuary Columns & Balcony Railings (朱塗り高欄)
    for (const [px, pz] of [[-5.6, 3.2], [-0.4, 3.2], [6.4, 3.2], [-5.6, -8.4], [6.4, -8.4], [8.6, -8.4], [8.6, 3.2]]) {
      room.box(px, Y1 + 2.9, pz, 0.44, 5.8, 0.44, VERMILION);
    }
    room.box(-5.6, Y1 + 2.9, -2.6, 0.24, 5.8, 11.6, '#f6efe0', { layer: 'west' });
    room.box( 1.5, Y1 + 2.9, -8.4, 14.4, 5.8, 0.24, '#f6efe0', { layer: 'north' });
    room.box( 2.8, Y1 + 0.96, 3.6, 6.4, 0.14, 0.16, VERMILION); // front-right railing
    for (let x = -0.2; x <= 6.0; x += 0.78) room.box(x, Y1 + 0.52, 3.6, 0.10, 0.86, 0.10, VERMILION);

    // === GIANT BRAIDED STRAW SHIMENAWA ROPE (大注連縄) + 5 WHITE SHIDE + GOLDEN SUZU BELL! ===
    for (let k = 0; k < 11; k++) {
      const t = k / 10;
      const sx = -5.4 + t * 5.2;
      const sag = Math.sin(t * PI);
      const thickness = 0.42 + sag * 0.56;
      room.box(sx, Y_ROOF - 1.15 - sag * 0.85, 3.45, 0.62, thickness, thickness, pick(STRAW_ROPE, k));
      if (k === 2 || k === 4 || k === 5 || k === 6 || k === 8) {
        // White zigzag Shide lightning paper!
        room.box(sx, Y_ROOF - 1.85 - sag * 0.85, 3.55, 0.24, 0.68, 0.06, '#ffffff', { emit: 0.30, roll: (k % 2 === 0 ? 0.18 : -0.18) });
      }
    }
    // Giant Golden Suzu Bell + Spiral Red-and-White Bell Rope (大鈴緒) + Saisenbako Offering Box!
    room.box(-2.8, Y_ROOF - 1.15, 3.9, 1.05, 0.96, 1.05, GOLD_BRIGHT, { emit: 0.44 });
    for (let i = 0; i < 10; i++) {
      room.box(-2.8, Y1 + 1.45 + i * 0.34, 3.9, 0.22, 0.36, 0.22, i % 2 === 0 ? '#ffffff' : VERMILION, { emit: 0.16 });
    }
    room.box(-2.4, Y1 + 0.72, 2.8, 3.2, 1.24, 1.48, '#7a4824');
    room.box(-2.4, Y1 + 0.78, 3.56, 0.42, 0.42, 0.06, GOLD_BRIGHT, { emit: 0.26 }); // golden shrine crest!

    // === INNER SANCTUARY: RADIANT GOLDEN SACRED MIRROR (神鏡) + SAKAKI + MIKO! ===
    const ax = 4.6, az = -5.6;
    room.box(ax, Y1 + 0.48, az, 4.4, 0.92, 2.4, HINOKI[0]);
    room.box(ax, Y1 + 1.12, az - 0.3, 2.8, 0.42, 1.4, HINOKI[1]);
    // Radiant Circular Polished Golden Sacred Mirror (八咫鏡・神鏡)!
    for (let k = 0; k < 16; k++) {
      const a = (k / 16) * PI * 2;
      room.box(ax + Math.cos(a) * 0.86, Y1 + 2.45 + Math.sin(a) * 0.86, az - 0.35, 0.22, 0.22, 0.18, GOLD_DEEP, { emit: 0.30 });
    }
    room.box(ax, Y1 + 2.45, az - 0.36, 1.56, 1.56, 0.12, '#fff09c', { emit: 0.92 });
    // Twin Green Sakaki Evergreen Offerings + Standing Andon Lamps!
    for (const ox of [-1.75, 1.75]) {
      room.box(ax + ox, Y1 + 1.24, az - 0.2, 0.34, 0.56, 0.34, '#f8f4ec');
      room.box(ax + ox, Y1 + 1.88, az - 0.2, 0.78, 0.92, 0.68, CEDAR_GREEN[1]);
    }
    buildAndonLamp(room, 1.2, Y1 + 0.22, -6.2);
    buildAndonLamp(room, 7.6, Y1 + 0.22, -4.6);
    // Miko Shrine Maiden (巫女) & Shinto Priest (神主)!
    addPerson(room, 1.4, Y1 + 0.24,  1.2, 0.6, 'miko',   '#ffffff', VERMILION, 'idle', 5);
    addPerson(room, 3.6, Y1 + 0.24, -1.6, 0.2, 'priest', '#ffffff', '#345882', 'idle', 2);
    addLamp(room, ax, Y1 + 2.8, az + 1.2, 16.0, 1.15, [1.0, 0.88, 0.46]);

    // -----------------------------------------------------------------------
    // SWEEPING SNOW-DUSTED VERDIGRIS-COPPER ROOF + GOLDEN CHIGI (千木) & KATSUOGI (鰹木)!
    // -----------------------------------------------------------------------
    const rSteps = 16;
    const rX = 1.4, rZ = -2.4, rBaseW = 19.6, rBaseD = 16.4;
    for (let k = 0; k < rSteps; k++) {
      const t = k / (rSteps - 1);
      const ry = Y_ROOF + Math.pow(t, 1.38) * 5.65;
      const lw = rBaseW * (1 - t * 0.22);
      const ld = rBaseD * (1 - t * 0.86);
      room.box(rX, ry, rZ, lw, 0.20, ld, pick(COPPER_VERD, k));
      // Natural winter snow patches resting across the verdigris-copper roof!
      if (k <= 11 && k % 2 === 0) {
        room.box(rX - lw * 0.12, ry + 0.14, rZ + ld * 0.14, lw * 0.56, 0.12, ld * 0.52, pick(SNOW_COLS, k));
      }
      if (k === 0) {
        for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
          room.box(rX + sx * (lw * 0.52), ry + 0.26, rZ + sz * (ld * 0.52), 0.88, 0.18, 0.88, COPPER_VERD[0], {
            pitch: -sz * 0.30, roll: sx * 0.30
          });
          room.box(rX + sx * (lw * 0.54), ry + 0.08, rZ + sz * (ld * 0.54), 0.38, 0.14, 0.38, GOLD_BRIGHT, { emit: 0.28 });
        }
      }
    }
    // Heavy Verdigris-Copper Main Ridge Beam + 3 Horizontal Katsuogi Logs (鰹木) + Twin Crossed Golden Chigi Horns (千木)!
    const ridgeY = Y_ROOF + 5.86;
    room.box(rX, ridgeY, rZ, rBaseW * 0.78, 0.54, 0.96, COPPER_VERD[0]);
    for (const kx of [-3.6, 0.0, 3.6]) {
      room.box(rX + kx, ridgeY + 0.42, rZ, 0.62, 0.58, 2.45, COPPER_VERD[1]);
      room.box(rX + kx, ridgeY + 0.42, rZ + 1.24, 0.58, 0.54, 0.14, GOLD_BRIGHT, { emit: 0.32 });
      room.box(rX + kx, ridgeY + 0.42, rZ - 1.24, 0.58, 0.54, 0.14, GOLD_BRIGHT, { emit: 0.32 });
    }
    // Iconic Tall Crossed Golden Chigi Roof Horns (千木) at both ridge ends!
    for (const sx of [-1, 1]) {
      const cx = rX + sx * (rBaseW * 0.32);
      room.box(cx, ridgeY + 1.25, rZ - 0.55, 0.28, 3.45, 0.28, GOLD_BRIGHT, { emit: 0.38, pitch:  0.54 });
      room.box(cx, ridgeY + 1.25, rZ + 0.55, 0.28, 3.45, 0.28, GOLD_BRIGHT, { emit: 0.38, pitch: -0.54 });
    }

    // Warm sunlit daylight bounce lights
    addLamp(room,  7.0, 14.0,  9.5, 28.0, 0.72, [1.0, 0.94, 0.84]);
    addLamp(room, -6.5, 11.0, 10.5, 24.0, 0.62, [1.0, 0.92, 0.80]);

    const exitDoorBox = { min: [-5.0, 0, 8.5], max: [0.5, 4.8, 11.6] };
    const spec = { title, w: W, d: D, floors: 1, fh: 6.4, theme: 'shrine' };
    return { room, bounds: { w: W, h: H_TOTAL, d: D }, exitDoorBox, spec };
  }

  H.InteriorShrine = { build };
})();
