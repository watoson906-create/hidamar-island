// Master Ultra-Fine Micro-Voxel Kyoto Sakura & Spring Nature (v99)
// 4 museum-grade tree species (350-650 ultra-fine 0.20-0.36m micro-dots per tree, ZERO blocky cubes!):
// 1. buildSomeiYoshino  (古木の染井吉野: ~560 microBoxes, 5-tone cloud canopy + fallen petal carpet)
// 2. buildWeepingSakura (大しだれ桜:     ~620 microBoxes, 26 cascading blossom curtains to the ground)
// 3. buildYaezakura     (八重桜:         ~480 microBoxes, rich crimson-pink double-blossom globes)
// 4. buildGardenPine    (超微細・庭園老松: ~360 microBoxes) & buildKyotoMaple (超微細・京もみじ: ~380 microBoxes)
(() => {
  'use strict';

  const H = (window.Hidamari = window.Hidamari || {});
  const { hash3 } = H.Math;
  const A = H.Arch;

  const BARK_DARK = '#362018';
  const BARK_MID  = '#4a2e22';
  const BARK_WARM = '#583828';

  // Helper: dense spherical/oblate cloud of ultra-fine 0.22-0.34m blossom micro-dots (core -> outer gradient!)
  function addBlossomCloud(F, cx, cy, cz, rx, ry, rz, count, palette, seed, emitBase = 0.08) {
    for (let k = 0; k < count; k++) {
      const h1 = hash3(seed, k, 1), h2 = hash3(seed, k, 2), h3 = hash3(seed, k, 3);
      const u = (k + 0.5) / count;
      const phi = Math.acos(1 - 2 * u);
      const theta = Math.PI * (1 + Math.sqrt(5)) * k + seed * 0.7;
      // Layered shells: dense inner core + airy lacy outer fringe
      const shell = 0.36 + 0.64 * Math.pow(h1, 0.58);
      const ox = Math.sin(phi) * Math.cos(theta) * rx * shell;
      const oy = Math.cos(phi) * ry * shell;
      const oz = Math.sin(phi) * Math.sin(theta) * rz * shell;
      // Color gradient from deep core pink (index 0) to airy sunlit white-pink at outer top (index last)
      const rimFactor = Math.min(0.99, shell * 0.65 + (oy / Math.max(0.2, ry) + 1) * 0.18 + h2 * 0.16);
      const cIdx = Math.min(palette.length - 1, Math.floor(rimFactor * palette.length));
      const sz = (0.22 + h3 * 0.13) * (1.08 - shell * 0.18);
      const emit = (cIdx >= palette.length - 2) ? emitBase + 0.06 : emitBase;
      F.detail(cx + ox, cy + oy, cz + oz, sz, sz * 0.82, sz * 0.94, palette[cIdx], emit);
    }
  }

  // Helper: fallen pink/crimson petals carpeting the ground beneath the tree (Z-fighting safe +0.05m!)
  function addFallenPetals(F, count, maxRad, cols, seed) {
    for (let i = 0; i < count; i++) {
      const a = i * 2.39996 + seed * 0.9;
      const r = 0.85 + Math.sqrt((i + 0.5) / count) * maxRad;
      const sz = 0.16 + hash3(seed, i, 9) * 0.14;
      F.detail(Math.cos(a) * r, 0.055, Math.sin(a) * r, sz, 0.035, sz * 0.85, cols[i % cols.length], 0.06);
    }
  }

  // ===========================================================================
  // 1. 古木の染井吉野 (buildSomeiYoshino: ~560 microBoxes/tree!)
  // ===========================================================================
  function buildSomeiYoshino(cx, baseY, cz, seed = 1, scale = 1.0) {
    const F = A.makeFrame(cx, baseY, cz, (hash3(seed, 7, 13) - 0.5) * Math.PI * 2, scale);
    // 5-tone gradient: core deep sakura pink -> soft pink -> milk pink -> sakura white -> sunlit warm white-pink
    const pal = ['#e282b2', '#f2a8ce', '#f9c8e2', '#ffebf5', '#fff6f2'];

    // Buttressed gnarled roots gripping the ground + curving old-growth trunk
    for (let r = 0; r < 6; r++) {
      const a = r * (Math.PI * 2 / 6) + (seed % 5) * 0.18;
      F.box(Math.cos(a) * 0.78, 0.22, Math.sin(a) * 0.78, 0.28, 0.26, 1.32, BARK_DARK, 0, Math.PI / 2 - a, 0.26);
    }
    F.box(0.0, 1.05, 0.0, 0.76, 2.1, 0.74, BARK_MID, 0, 0, 0, -0.09);
    F.box(0.20, 2.75, 0.08, 0.58, 1.9, 0.56, BARK_DARK, 0, 0, 0, 0.10);
    F.box(0.08, 4.10, 0.04, 0.42, 1.4, 0.42, BARK_MID, 0, 0, 0, -0.05);

    // 7 wide spreading primary boughs + secondary twigs + dense overlapping cloud clusters!
    const boughs = [
      [-2.7, 4.7,  0.7, 1.85, 1.15, 1.75, 76],
      [ 2.7, 4.9, -0.6, 1.85, 1.15, 1.75, 76],
      [-0.6, 5.0,  2.6, 1.75, 1.10, 1.75, 72],
      [ 0.7, 5.1, -2.6, 1.75, 1.10, 1.75, 72],
      [-1.9, 6.1, -1.7, 1.65, 1.05, 1.65, 68],
      [ 1.9, 6.2,  1.6, 1.65, 1.05, 1.65, 68],
      [ 0.1, 7.0,  0.0, 2.05, 1.25, 1.95, 86],
    ];
    for (let i = 0; i < 6; i++) {
      const [bx, by, bz] = boughs[i];
      const len = Math.hypot(bx, bz);
      F.box(bx * 0.44, by - 0.92, bz * 0.44, 0.24, 0.22, len * 0.88, BARK_MID, 0, Math.atan2(bx, bz), -0.32);
      F.box(bx * 0.74, by - 0.42, bz * 0.74, 0.14, 0.13, len * 0.46, BARK_DARK, 0, Math.atan2(bx, bz) + 0.22, -0.18);
    }
    for (let i = 0; i < boughs.length; i++) {
      const [bx, by, bz, rx, ry, rz, cnt] = boughs[i];
      addBlossomCloud(F, bx, by, bz, rx, ry, rz, cnt, pal, seed * 31 + i * 17, 0.09);
    }
    addFallenPetals(F, 26, 3.6, ['#f9c8e2', '#ffebf5', '#f2a8ce'], seed + 99);
  }

  // ===========================================================================
  // 2. 大しだれ桜 (buildWeepingSakura: ~660 microBoxes/tree, lush wide umbrella crown + 28 arching curtains!)
  // ===========================================================================
  function buildWeepingSakura(cx, baseY, cz, seed = 1, scale = 1.0) {
    const F = A.makeFrame(cx, baseY, cz, (hash3(seed, 11, 19) - 0.5) * Math.PI * 2, scale);
    const pal = ['#e684b6', '#f4aed4', '#fcd2e8', '#ffeff7', '#fff8f4'];

    // Sculpted roots + tall graceful arching trunk & wide umbrella boughs
    for (let r = 0; r < 6; r++) {
      const a = r * (Math.PI * 2 / 6);
      F.box(Math.cos(a) * 0.82, 0.22, Math.sin(a) * 0.82, 0.28, 0.24, 1.32, BARK_DARK, 0, Math.PI / 2 - a, 0.26);
    }
    F.box(0.0, 1.35, 0.0, 0.74, 2.7, 0.72, BARK_MID, 0, 0, 0, -0.10);
    F.box(0.30, 3.65, 0.10, 0.54, 2.5, 0.52, BARK_DARK, 0, 0, 0, 0.11);
    F.box(0.20, 5.20, 0.08, 0.38, 1.4, 0.38, BARK_MID, 0, 0, 0, -0.05);

    // Sumptuous billowy wide umbrella crown (5 overlapping fluffy cloud lobes — NEVER thin/columnar!)
    const lobes = [
      [ 0.20, 6.45,  0.08, 2.75, 1.30, 2.75, 88],
      [-1.75, 5.75,  0.65, 1.85, 1.05, 1.80, 46],
      [ 2.10, 5.85, -0.55, 1.85, 1.05, 1.80, 46],
      [-0.35, 5.80,  1.95, 1.80, 1.00, 1.80, 44],
      [ 0.75, 5.90, -1.85, 1.80, 1.00, 1.80, 44],
    ];
    for (let i = 0; i < lobes.length; i++) {
      const [lx, ly, lz, rx, ry, rz, cnt] = lobes[i];
      addBlossomCloud(F, lx, ly, lz, rx, ry, rz, cnt, pal, seed * 41 + i * 13, 0.10);
    }

    // 28 gracefully flaring pink blossom curtains draping gently outward toward the ground!
    const curtains = 28;
    for (let i = 0; i < curtains; i++) {
      const a = (i / curtains) * Math.PI * 2 + (seed % 7) * 0.15;
      const ring = (i % 3);
      const rad = 1.85 + ring * 0.85 + hash3(seed, i, 4) * 0.32;
      const sx = 0.20 + Math.cos(a) * rad, sz = 0.08 + Math.sin(a) * rad;
      const topY = 5.75 - ring * 0.26 + hash3(seed, i, 5) * 0.32;
      if (i % 4 === 0) {
        F.box(0.20 + Math.cos(a) * rad * 0.5, topY - 0.32, 0.08 + Math.sin(a) * rad * 0.5, 0.16, 0.15, rad * 0.96, BARK_MID, 0, Math.atan2(sx - 0.20, sz - 0.08), -0.14);
      }
      const drops = 12 + (i % 4);
      for (let d = 0; d < drops; d++) {
        const u = d / drops;
        const dy = topY - d * 0.35;
        if (dy < 0.75) break;
        const sway = u * u * 0.78;
        const w = 0.34 - u * 0.09;
        const cIdx = Math.min(pal.length - 1, Math.floor((0.25 + u * 0.65 + (i % 2) * 0.1) * pal.length));
        F.detail(sx + Math.cos(a) * sway, dy, sz + Math.sin(a) * sway, w, 0.34, w, pal[cIdx], 0.10);
      }
    }
    addFallenPetals(F, 26, 4.2, ['#fcd2e8', '#ffeff7', '#f4aed4'], seed + 131);
  }

  // ===========================================================================
  // 3. 八重桜 (buildYaezakura: ~480 microBoxes/tree, rich crimson-pink double-blossom globes!)
  // ===========================================================================
  function buildYaezakura(cx, baseY, cz, seed = 1, scale = 1.0) {
    const F = A.makeFrame(cx, baseY, cz, (hash3(seed, 5, 17) - 0.5) * Math.PI * 2, scale);
    const pal = ['#cf568c', '#e476a8', '#f29bc2', '#f9c2dc', '#ffe6f2'];

    for (let r = 0; r < 5; r++) {
      const a = r * (Math.PI * 2 / 5);
      F.box(Math.cos(a) * 0.70, 0.20, Math.sin(a) * 0.70, 0.26, 0.24, 1.15, BARK_DARK, 0, Math.PI / 2 - a, 0.24);
    }
    F.box(0.0, 1.10, 0.0, 0.68, 2.2, 0.66, BARK_MID, 0, 0, 0, -0.06);
    F.box(0.14, 2.85, 0.06, 0.50, 2.0, 0.48, BARK_DARK, 0, 0, 0, 0.08);

    const globes = [
      [-2.1, 4.5,  0.6, 1.55, 1.25, 1.50, 74],
      [ 2.1, 4.7, -0.5, 1.55, 1.25, 1.50, 74],
      [-0.4, 4.8,  2.1, 1.50, 1.20, 1.50, 70],
      [ 0.5, 4.9, -2.1, 1.50, 1.20, 1.50, 70],
      [-1.1, 6.0, -1.0, 1.45, 1.15, 1.45, 64],
      [ 0.2, 6.6,  0.3, 1.75, 1.30, 1.75, 86],
    ];
    for (let i = 0; i < 4; i++) {
      const [bx, by, bz] = globes[i];
      F.box(bx * 0.45, by - 0.85, bz * 0.45, 0.21, 0.19, Math.hypot(bx, bz) * 0.85, BARK_MID, 0, Math.atan2(bx, bz), -0.30);
    }
    for (let i = 0; i < globes.length; i++) {
      const [bx, by, bz, rx, ry, rz, cnt] = globes[i];
      addBlossomCloud(F, bx, by, bz, rx, ry, rz, cnt, pal, seed * 29 + i * 19, 0.08);
    }
    addFallenPetals(F, 22, 3.2, ['#f29bc2', '#f9c2dc', '#e476a8'], seed + 77);
  }

  // ===========================================================================
  // 4a. 超微細・庭園老松 (buildGardenPine: ~360 microBoxes/tree!)
  // ===========================================================================
  function buildGardenPine(cx, baseY, cz, seed = 1, scale = 1.0) {
    const F = A.makeFrame(cx, baseY, cz, (hash3(seed, 5, 11) - 0.5) * Math.PI * 2, scale);
    const pCols = ['#143824', '#1d4d32', '#266340', '#317a4f'];

    for (let r = 0; r < 5; r++) {
      const a = r * (Math.PI * 2 / 5);
      F.box(Math.cos(a) * 0.85, 0.22, Math.sin(a) * 0.85, 0.30, 0.26, 1.32, BARK_DARK, 0, Math.PI / 2 - a, 0.26);
    }
    const pts = [[0, 0.6, 0, 0.80], [0.42, 1.7, 0.1, 0.66], [0.85, 2.8, 0.12, 0.54], [0.30, 3.9, 0, 0.46], [-0.22, 5.0, -0.05, 0.38], [0.12, 6.1, 0.04, 0.30]];
    for (let i = 0; i < pts.length; i++) {
      const [tx, ty, tz, tw] = pts[i];
      F.box(tx, ty, tz, tw, 1.25, tw, i % 2 ? BARK_WARM : BARK_MID, 0, 0, 0, i < 3 ? -0.22 : 0.16);
    }
    F.box(-1.4, 3.6, 0.1, 0.24, 0.20, 2.9, BARK_WARM, 0, Math.PI / 2, 0.08);
    F.box( 1.4, 4.5, -0.1, 0.22, 0.18, 2.7, BARK_WARM, 0, -Math.PI / 2, 0.06);
    const pads = [
      [-2.4, 4.0,  0.3, 1.65, 0.48, 1.35, 58],
      [-3.6, 3.7,  0.5, 1.35, 0.42, 1.15, 48],
      [ 2.3, 4.9, -0.2, 1.65, 0.48, 1.35, 58],
      [ 3.4, 4.6, -0.4, 1.35, 0.42, 1.15, 48],
      [-0.4, 6.2,  0.8, 1.55, 0.48, 1.30, 56],
      [ 0.2, 6.9, -0.1, 1.80, 0.54, 1.55, 68],
    ];
    for (let i = 0; i < pads.length; i++) {
      const [px, py, pz, rx, ry, rz, cnt] = pads[i];
      addBlossomCloud(F, px, py, pz, rx, ry, rz, cnt, pCols, seed * 23 + i * 13, 0);
    }
  }

  // ===========================================================================
  // 4b. 超微細・京もみじ (buildKyotoMaple: ~380 microBoxes/tree!)
  // ===========================================================================
  function buildKyotoMaple(cx, baseY, cz, seed = 1, scale = 1.0) {
    const F = A.makeFrame(cx, baseY, cz, (hash3(seed, 3, 17) - 0.5) * Math.PI * 2, scale);
    const reds = ['#9a1b18', '#b92620', '#d43a24', '#e6562e', '#f07838'];

    F.box(0.0, 1.15, 0.0, 0.46, 2.3, 0.46, BARK_DARK, 0, 0, 0, -0.09);
    F.box(0.18, 2.85, 0.06, 0.34, 2.0, 0.34, BARK_MID, 0, 0, 0, 0.10);
    const pads = [
      [-2.0, 3.8,  0.5, 1.45, 0.72, 1.35, 68],
      [ 2.0, 4.1, -0.4, 1.45, 0.72, 1.35, 68],
      [ 0.2, 4.4,  1.9, 1.40, 0.68, 1.35, 64],
      [-0.4, 4.5, -1.9, 1.40, 0.68, 1.35, 64],
      [ 0.1, 5.6,  0.1, 1.65, 0.85, 1.55, 84],
    ];
    for (let i = 0; i < 4; i++) {
      const [bx, by, bz] = pads[i];
      F.box(bx * 0.48, by - 0.68, bz * 0.48, 0.16, 0.14, Math.hypot(bx, bz) * 0.86, BARK_MID, 0, Math.atan2(bx, bz), -0.28);
    }
    for (let i = 0; i < pads.length; i++) {
      const [px, py, pz, rx, ry, rz, cnt] = pads[i];
      addBlossomCloud(F, px, py, pz, rx, ry, rz, cnt, reds, seed * 37 + i * 11, 0.05);
    }
    addFallenPetals(F, 20, 2.8, ['#b92620', '#d43a24', '#e6562e'], seed + 53);
  }

  H.MasterSakuraNature = {
    buildSomeiYoshino,
    buildWeepingSakura,
    buildYaezakura,
    buildGardenPine,
    buildKyotoMaple,
  };
})();
