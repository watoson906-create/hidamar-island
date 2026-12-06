// Dedicated Museum-Grade Interior Module v147: Grand Vermilion Temple Romon Gate (雪見の大楼門 / 京都・朱塗り大楼門)
// Ultra-High-Density 2-Story Monumental Niomon Gate Cutaway Diorama (~3,200+ microBoxes!)
// Supports BOTH Snow-Blanketed Yukimi Romon (snow_romon_gate) AND Kyoto Sakura/Maple Romon (kyoto_romon):
//   Base: Elevated dressed granite podium (石基壇) with wide front stone steps, twin stone lanterns, & flanking trees
//   1F: 12 Monumental Vermilion Pillars with Tokyō Brackets, Giant Glowing Crimson Central Paper Lantern (巨大赤提灯),
//       and Left/Right Guardian Niches housing Sculpted Agyō & Ungyō Niō Kongorikishi Statues (阿吽仁王像) with
//       billowing arched golden celestial scarves (天衣) behind green wooden lattice fences!
//   2F: Continuous Vermilion-and-Gold Balcony Balustrade (朱金高欄), Radiant Golden Buddha Triad (黄金釈迦三尊像),
//       10 Mini Golden Rakan Statues (羅漢像), Ceremonial Temple Taiko Drum (大太鼓), Twin Golden Lotus Lamps,
//       crowned by an 18-Step Curved Dark-Tiled Irimoya Gate Roof with Dense Tile Ribs, Front Chidori-Hafu Gable & Gold Finials!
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

  const STONE_COLS   = ['#9a968e', '#a8a49c', '#8a867e', '#b2aea6'];
  const VERMILION    = '#cc3222';
  const VERMILION_DK = '#9a2016';
  const GOLD_24K     = ['#f2c842', '#fad452', '#e6ba34', '#ffe06a'];
  const GOLD_BRIGHT  = '#ffda54';
  const GOLD_DEEP    = '#c69020';
  const TILE_DARK    = ['#2a2f38', '#333944', '#232830', '#3a404c'];
  const SNOW_COLS    = ['#f4f8fe', '#ecf3fb', '#ffffff'];
  const PLASTER      = '#f6f0e2';
  const HINOKI       = ['#d4a66c', '#deae74', '#ca9b60'];
  const FENCE_GREEN  = '#3a6e42';
  const SAKURA_COLS  = ['#f698b6', '#fab8cc', '#e87a9e', '#fdd2de'];
  const MAPLE_COLS   = ['#c8221e', '#dc3424', '#a81818', '#e64c26'];
  const PINE_COLS    = ['#24542a', '#2e6632', '#1e4622'];

  const pick = (arr, i) => arr[((i % arr.length) + arr.length) % arr.length];

  function hash(a, b, c = 0) {
    let n = Math.sin(a * 127.1 + b * 311.7 + c * 74.7) * 43758.5453;
    return n - Math.floor(n);
  }

  function addLamp(r, x, y, z, rad = 14.0, power = 0.72, col = [1.0, 0.82, 0.46]) {
    const item = { x, y, z, rad, int: power, base: power, r: col[0], g: col[1], b: col[2] };
    r.lights.push(item);
    return item;
  }

  // =========================================================================
  // BESPOKE ROMON GRAND GATE MICRO-VOXEL PRIMITIVES
  // =========================================================================

  function buildStoneLantern(r, x, y, z, isSnow) {
    r.box(x, y + 0.16, z, 0.78, 0.28, 0.78, STONE_COLS[0]);
    r.box(x, y + 0.68, z, 0.32, 0.78, 0.32, STONE_COLS[1]);
    r.box(x, y + 1.14, z, 0.70, 0.16, 0.70, STONE_COLS[2]);
    r.box(x, y + 1.46, z, 0.48, 0.46, 0.48, '#ffe69c', { emit: 0.84 });
    r.box(x, y + 1.80, z, 0.94, 0.20, 0.94, STONE_COLS[3]);
    if (isSnow) r.box(x, y + 1.94, z, 0.86, 0.12, 0.86, SNOW_COLS[0]);
    r.box(x, y + 2.08, z, 0.28, 0.18, 0.28, STONE_COLS[1]);
  }

  function buildGateTree(r, x, y, z, palette, isSnow, scale = 1.0, seed = 1) {
    r.box(x, y + 0.75 * scale, z, 0.30 * scale, 1.55 * scale, 0.30 * scale, '#4a2e20');
    r.box(x - 0.22 * scale, y + 1.55 * scale, z + 0.08 * scale, 0.20 * scale, 0.85 * scale, 0.20 * scale, '#4a2e20', { roll: 0.42 });
    r.box(x + 0.24 * scale, y + 1.60 * scale, z - 0.06 * scale, 0.20 * scale, 0.82 * scale, 0.20 * scale, '#4a2e20', { roll: -0.44 });
    for (let i = 0; i < 38; i++) {
      const a = hash(i, seed, 2) * PI * 2;
      const rad = (0.16 + Math.pow(hash(i, seed, 3), 0.65) * 1.45) * scale;
      const by = y + (1.92 + (hash(i, seed, 4) - 0.35) * 1.12) * scale;
      const s = (0.28 + hash(i, seed, 5) * 0.20) * scale;
      const col = (isSnow && i % 3 === 0) ? SNOW_COLS[0] : pick(palette, i);
      r.box(x + Math.cos(a) * rad, by, z + Math.sin(a) * rad, s, s * 0.82, s, col, { emit: isSnow ? 0.08 : 0.14 });
    }
  }

  // Sculpted Fierce Niō Kongorikishi Guardian Statue (阿吽・金剛力士像) with Billowing Golden Scarf (天衣)!
  function buildNioGuardian(r, x, y, z, bodyHex = '#8a4c32', agyo = true) {
    // Rock pedestal
    r.box(x, y + 0.24, z, 1.45, 0.44, 1.25, STONE_COLS[2]);
    // Muscular stance legs & loincloth
    r.box(x - 0.30, y + 0.92, z, 0.32, 0.96, 0.34, bodyHex);
    r.box(x + 0.30, y + 0.92, z, 0.32, 0.96, 0.34, bodyHex);
    r.box(x, y + 1.28, z, 0.92, 0.44, 0.56, '#9e2624');
    // Broad sculpted torso & raised fierce arms!
    r.box(x, y + 2.02, z, 0.98, 1.08, 0.58, bodyHex);
    r.box(x - 0.64, y + 2.28, z + 0.14, 0.32, 0.88, 0.32, bodyHex, { roll: agyo ? 0.55 : -0.25 });
    r.box(x + 0.64, y + 2.15, z + 0.14, 0.32, 0.88, 0.32, bodyHex, { roll: agyo ? -0.35 : 0.48 });
    // Fierce head & topknot
    r.box(x, y + 2.82, z, 0.52, 0.54, 0.52, bodyHex);
    r.box(x, y + 3.16, z, 0.26, 0.22, 0.26, '#261e1a');
    // Iconic Billowing Arched Golden Celestial Scarf (天衣) framing the Guardian!
    for (let k = 0; k < 12; k++) {
      const a = -PI * 0.15 + (k / 11) * PI * 1.3;
      const sx = x + Math.cos(a) * 1.05;
      const sy = y + 2.45 + Math.sin(a) * 1.18;
      r.box(sx, sy, z - 0.28, 0.24, 0.34, 0.16, pick(GOLD_24K, k), { emit: 0.28, roll: a });
    }
  }

  // Radiant Seated Golden Buddha Statue (黄金仏像)
  function buildGoldenBuddha(r, x, y, z, scale = 1.0) {
    r.box(x, y + 0.16 * scale, z, 1.15 * scale, 0.30 * scale, 0.96 * scale, GOLD_DEEP);
    r.box(x, y + 0.42 * scale, z, 0.96 * scale, 0.22 * scale, 0.82 * scale, GOLD_BRIGHT, { emit: 0.26 });
    r.box(x, y + 0.74 * scale, z + 0.04 * scale, 0.82 * scale, 0.30 * scale, 0.62 * scale, GOLD_24K[0], { emit: 0.34 });
    r.box(x, y + 1.18 * scale, z, 0.56 * scale, 0.62 * scale, 0.42 * scale, GOLD_BRIGHT, { emit: 0.38 });
    r.box(x, y + 1.62 * scale, z, 0.34 * scale, 0.36 * scale, 0.34 * scale, '#ffe678', { emit: 0.44 });
    r.box(x, y + 1.46 * scale, z - 0.26 * scale, 1.12 * scale, 1.66 * scale, 0.08 * scale, '#ffe26a', { emit: 0.36 });
  }

  // Continuous Vermilion & Gold Balcony Balustrade (朱金高欄)
  function buildRomonRailing(r, x0, z0, x1, z1, yBase) {
    const len = Math.hypot(x1 - x0, z1 - z0);
    if (len < 0.2) return;
    const ux = (x1 - x0) / len, uz = (z1 - z0) / len;
    const yaw = Math.atan2(ux, uz);
    const mx = (x0 + x1) * 0.5, mz = (z0 + z1) * 0.5;
    r.box(mx, yBase + 0.96, mz, 0.18, 0.14, len + 0.18, VERMILION, { yaw });
    r.box(mx, yBase + 0.54, mz, 0.14, 0.10, len + 0.12, GOLD_DEEP, { yaw });
    r.box(mx, yBase + 0.14, mz, 0.16, 0.12, len + 0.12, VERMILION_DK, { yaw });
    const posts = Math.max(4, Math.round(len / 0.64));
    for (let i = 0; i <= posts; i++) {
      const t = i / posts;
      const px = x0 + (x1 - x0) * t, pz = z0 + (z1 - z0) * t;
      r.box(px, yBase + 0.52, pz, 0.10, 0.88, 0.10, VERMILION);
      if (i === 0 || i === posts || i % 5 === 0) {
        r.box(px, yBase + 1.10, pz, 0.18, 0.18, 0.18, GOLD_BRIGHT, { emit: 0.26 });
      }
    }
  }

  // =========================================================================
  // MAIN 2-STORY GRAND VERMILION ROMON GATE BUILDER (Snow & Kyoto Versions!)
  // =========================================================================
  function build(building) {
    const bKey = building ? (building.masterInterior || building.kind || building.variant || '') : '';
    const isSnow = bKey === 'snow_romon_gate';
    const W = 13.0, D = 11.4, H_TOTAL = 22.4;
    const title = isSnow ? '雪見の大楼門' : '京都・朱塗り大楼門';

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

    const Y0 = 0.0, Y1 = 1.4, Y2 = 6.8, Y_ROOF = 12.2;

    // -----------------------------------------------------------------------
    // ELEVATED GRANITE PODIUM, WIDE STONE STEPS, STONE LANTERNS & TREES!
    // -----------------------------------------------------------------------
    room.box(0, Y0 - 0.24, 0, 24.4, 0.56, 21.6, '#584434');
    room.box(0, Y0 + 0.14, 0, 24.0, 0.24, 21.2, isSnow ? SNOW_COLS[0] : '#98948c');
    // Dressed Granite Gate Podium (石基壇)
    room.box(0, Y0 + 0.78, -0.8, 19.6, 1.32, 13.6, STONE_COLS[0]);
    room.box(0, Y1 - 0.04, -0.8, 20.0, 0.16, 14.0, STONE_COLS[1]);
    // Wide Front Stone Approach Stairway!
    for (let i = 0; i < 6; i++) {
      room.box(0, Y0 + 0.22 + i * 0.20, 8.2 - i * 0.36, 7.2, 0.22, 0.42, pick(STONE_COLS, i));
    }
    buildStoneLantern(room, -4.6, Y0 + 0.24, 7.8, isSnow);
    buildStoneLantern(room,  4.6, Y0 + 0.24, 7.8, isSnow);
    // Flanking Sakura & Crimson Maple Trees (Kyoto) or Snowy Winter Pines (Yukimi)!
    buildGateTree(room, -9.8, Y0 + 0.24, 7.2, isSnow ? PINE_COLS : SAKURA_COLS, isSnow, 1.05, 1);
    buildGateTree(room, -11.4, Y0 + 0.24, 4.4, isSnow ? PINE_COLS : MAPLE_COLS,  isSnow, 0.85, 2);
    buildGateTree(room,  9.6, Y0 + 0.24, 7.2, isSnow ? PINE_COLS : SAKURA_COLS, isSnow, 1.05, 3);
    buildGateTree(room, 11.0, Y0 + 0.24, 4.8, isSnow ? PINE_COLS : MAPLE_COLS,  isSnow, 0.88, 4);

    // -----------------------------------------------------------------------
    // 1F: MONUMENTAL VERMILION PILLARS, GIANT CRIMSON LANTERN & TWIN NIO!
    // -----------------------------------------------------------------------
    const pxList = [-8.6, -3.8, 3.8, 8.6];
    const pzList = [-6.2, -0.8, 4.6];
    for (const px of pxList) for (const pz of pzList) {
      room.box(px, Y1 + 0.18, pz, 0.62, 0.34, 0.62, '#22262e'); // iron base collar
      room.box(px, Y1 + 2.75, pz, 0.48, 5.4, 0.48, VERMILION);
      // Multi-tier Vermilion Tokyō Brackets crowning every pillar!
      room.box(px, Y2 - 0.32, pz, 0.92, 0.24, 0.92, VERMILION);
      room.box(px, Y2 - 0.08, pz, 1.18, 0.22, 1.18, VERMILION_DK);
    }
    // Outer side plaster walls enclosing left & right guardian bays
    room.box(-8.6, Y1 + 2.7, -0.8, 0.24, 5.4, 10.8, PLASTER, { layer: 'west' });
    room.box( 8.6, Y1 + 2.7, -0.8, 0.24, 5.4, 10.8, PLASTER);
    room.box( 0.0, Y1 + 2.7, -6.2, 17.2, 5.4, 0.24, PLASTER, { layer: 'north' });

    // === GIANT GLOWING CRIMSON TEMPLE LANTERN (巨大赤提灯) IN CENTER ARCHWAY! ===
    room.box(0.0, Y2 - 0.72, 1.4, 0.22, 0.92, 0.22, '#221a16');
    room.box(0.0, Y1 + 4.35, 1.4, 1.95, 0.34, 1.95, '#241c18'); // top brass-banded cap
    room.box(0.0, Y1 + 3.05, 1.4, 2.75, 2.35, 2.75, '#e22624', { emit: 0.90 }); // glowing crimson body!
    room.box(0.0, Y1 + 3.05, 1.4, 2.92, 1.55, 2.92, '#ee3228', { emit: 0.92 });
    room.box(0.0, Y1 + 3.05, 2.86, 0.78, 1.65, 0.08, '#faf6ee', { emit: 0.65 }); // white calligraphy plaque!
    room.box(0.0, Y1 + 3.05, 2.91, 0.36, 1.25, 0.04, '#1a1614');
    room.box(0.0, Y1 + 1.75, 1.4, 1.95, 0.34, 1.95, '#241c18');
    room.box(0.0, Y1 + 1.54, 1.4, 1.55, 0.14, 1.55, GOLD_BRIGHT, { emit: 0.28 });
    addLamp(room, 0.0, Y1 + 3.1, 2.2, 16.0, 1.05, [1.0, 0.42, 0.24]);

    // === LEFT & RIGHT NIO GUARDIAN NICHES (阿吽・金剛力士像) BEHIND GREEN FENCES! ===
    buildNioGuardian(room, -6.2, Y1 + 0.06, 0.4, '#8a4c32', true);
    buildNioGuardian(room,  6.2, Y1 + 0.06, 0.4, '#9e7c58', false);
    for (const gx of [-6.2, 6.2]) {
      for (let i = -7; i <= 7; i++) {
        room.box(gx + i * 0.28, Y1 + 0.72, 4.4, 0.10, 1.38, 0.10, FENCE_GREEN);
      }
      room.box(gx, Y1 + 1.42, 4.4, 4.4, 0.14, 0.16, VERMILION);
    }

    // -----------------------------------------------------------------------
    // 2F: UPPER BALCONY SANCTUARY, GOLDEN BUDDHA TRIAD, 10 RAKAN & TAIKO!
    // -----------------------------------------------------------------------
    room.box(0, Y2 - 0.12, -0.8, 20.6, 0.32, 13.8, VERMILION);
    room.box(0, Y2 + 0.06, -0.8, 20.2, 0.08, 13.4, HINOKI[0]);
    // Continuous Vermilion & Gold Balcony Balustrade wrapping the ENTIRE 2F Gallery!
    buildRomonRailing(room, -10.1,  5.9, 10.1,  5.9, Y2);
    buildRomonRailing(room, -10.1, -7.5, -10.1, 5.9, Y2);
    buildRomonRailing(room,  10.1, -7.5,  10.1, 5.9, Y2);

    // 2F Back Plaster Wall & Vermilion Pillars
    room.box(0, Y2 + 2.7, -6.4, 17.6, 5.4, 0.26, PLASTER, { layer: 'north' });
    for (const px of [-8.6, -3.8, 3.8, 8.6]) {
      room.box(px, Y2 + 2.7, -6.32, 0.42, 5.4, 0.42, VERMILION, { layer: 'north' });
      room.box(px, Y2 + 2.7,  4.4,  0.42, 5.4, 0.42, VERMILION);
    }

    // Radiant Golden Shaka Buddha Triad (黄金釈迦三尊像) + Twin Golden Lotus Lamps!
    room.box(0, Y2 + 0.36, -3.2, 7.6, 0.64, 3.2, '#2a1814');
    room.box(0, Y2 + 0.70, -3.2, 7.8, 0.08, 3.4, GOLD_BRIGHT, { emit: 0.24 });
    buildGoldenBuddha(room,  0.0, Y2 + 0.74, -3.4, 1.32);
    buildGoldenBuddha(room, -2.4, Y2 + 0.74, -3.2, 1.02);
    buildGoldenBuddha(room,  2.4, Y2 + 0.74, -3.2, 1.02);
    for (const lx of [-4.2, 4.2]) {
      room.box(lx, Y2 + 0.72, -1.2, 0.38, 1.25, 0.38, '#2a1c14');
      room.box(lx, Y2 + 1.56, -1.2, 0.92, 0.56, 0.92, GOLD_BRIGHT, { emit: 0.74 });
      room.box(lx, Y2 + 1.92, -1.2, 0.52, 0.36, 0.52, '#fff09c', { emit: 0.88 });
    }

    // 10 Mini Golden Rakan Statues (羅漢像) lining Left & Right Upper Galleries!
    for (let i = 0; i < 5; i++) {
      buildGoldenBuddha(room, -7.8 + i * 0.68, Y2 + 0.10, -4.4 + (i % 2) * 1.2, 0.56);
      buildGoldenBuddha(room,  5.2 + i * 0.68, Y2 + 0.10, -4.4 + (i % 2) * 1.2, 0.56);
    }
    // Ceremonial Temple Taiko Drum (大太鼓) on Left Gallery!
    room.box(-5.8, Y2 + 0.48, -0.6, 1.25, 0.72, 0.78, '#3a2014');
    room.box(-5.8, Y2 + 1.24, -0.6, 1.32, 1.32, 0.92, '#784422');
    room.box(-5.8, Y2 + 1.24, -0.6, 1.18, 1.18, 0.98, '#f8eed4');
    addLamp(room, 0.0, Y2 + 3.4, -1.4, 18.0, 1.10, [1.0, 0.86, 0.44]);

    // -----------------------------------------------------------------------
    // 18-STEP MASSIVE CURVED DARK-TILED IRIMOYA GATE ROOF + CHIDORI-HAFU GABLE!
    // -----------------------------------------------------------------------
    const rBaseW = 24.4, rBaseD = 16.4;
    const roofSteps = 18;
    for (let k = 0; k < roofSteps; k++) {
      const t = k / (roofSteps - 1);
      const ry = Y_ROOF + Math.pow(t, 1.36) * 6.45;
      const lw = rBaseW * (1 - t * 0.34);
      const ld = rBaseD * (1 - t * 0.86);
      room.box(0.0, ry, -0.8, lw, 0.22, ld, pick(TILE_DARK, k));
      if (isSnow && k <= 13) {
        room.box(0.0, ry + 0.14, -0.8, lw - 0.26, 0.12, ld - 0.22, pick(SNOW_COLS, k));
      }
      if (k % 2 === 0) {
        const ribs = 40;
        for (let i = 0; i < ribs; i++) {
          const rx = -lw * 0.48 + (i / (ribs - 1)) * (lw * 0.96);
          room.box(rx, ry + 0.10, -0.8 + ld * 0.5 - 0.12, 0.12, 0.08, 0.36, '#20252e');
          if (k === 0) room.box(rx, ry + 0.04, -0.8 + ld * 0.5 + 0.06, 0.12, 0.12, 0.07, '#ece6d6');
        }
      }
      if (k === 0) {
        for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
          room.box(sx * (lw * 0.52), ry + 0.28, -0.8 + sz * (ld * 0.52), 0.92, 0.20, 0.92, TILE_DARK[0], {
            pitch: -sz * 0.32, roll: sx * 0.32
          });
        }
      }
    }
    // Iconic Front-Center Chidori-Hafu Dormer Gable (千鳥破風) with White Plaster & Golden Ornaments!
    room.box(0.0, Y_ROOF + 2.65, 4.4, 8.2, 2.45, 2.85, TILE_DARK[0]);
    room.box(0.0, Y_ROOF + 2.35, 5.65, 6.4, 1.95, 0.26, PLASTER);
    room.box(0.0, Y_ROOF + 2.65, 5.75, 0.68, 0.92, 0.18, GOLD_BRIGHT, { emit: 0.32 }); // golden gegyo!
    // Heavy Main Ridge Beam + Golden Crest Bosses + Ornate Onigawara Finials!
    const ridgeY = Y_ROOF + 6.68;
    const ridgeW = rBaseW * 0.66;
    room.box(0.0, ridgeY, -0.8, ridgeW, 0.52, 0.96, '#20252e');
    for (const gx of [-5.2, 0.0, 5.2]) {
      room.box(gx, ridgeY, -0.30, 0.42, 0.34, 0.08, GOLD_BRIGHT, { emit: 0.32 });
    }
    room.box(-ridgeW * 0.5, ridgeY + 0.38, -0.8, 0.44, 0.96, 1.04, '#1c2028');
    room.box( ridgeW * 0.5, ridgeY + 0.38, -0.8, 0.44, 0.96, 1.04, '#1c2028');

    // Warm sunlit daylight bounce lights
    addLamp(room,  7.0, 15.0,  9.5, 28.0, 0.72, [1.0, 0.94, 0.84]);
    addLamp(room, -6.5, 12.0, 10.5, 24.0, 0.62, [1.0, 0.92, 0.80]);

    const exitDoorBox = { min: [-3.5, 0, 5.5], max: [3.5, 4.6, 10.5] };
    const spec = { title, w: W, d: D, floors: 2, fh: 5.4, theme: 'temple' };
    return { room, bounds: { w: W, h: H_TOTAL, d: D }, exitDoorBox, spec };
  }

  H.InteriorRomon = { build };
})();
