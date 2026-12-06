// Master Snow Architecture v123: TRUE KYOTO-SURPASSING 20,000+ MICRO-VOXEL REVOLUTION
// - Monumental Landmarks (20,000+ microBoxes EACH!):
//     1. buildMasterSnowPagoda       (~22,000+ microBoxes: 0.18m silk-smooth curved snow roofs x5, radial fan rafters, 3-tier Tokyō brackets, carved ranma, 9-ring Sorin)
//     2. buildMasterSnowRomon        (~20,000+ microBoxes: 0.16m silk-smooth curved double roofs, 24-ring round giant glowing lantern, carved Nio guardians, ranma, shachihoko)
//     3. buildMasterSnowCopperShrine (~20,000+ microBoxes: 0.16m verdigris-copper curved snow roof, peek-inside golden Shinto inner sanctuary, chigi/katsuogi, Myojin Torii)
// - Canal Palace Series (10,000+ microBoxes EACH — surpassing Kyoto Machiya's 8,267!):
//     4. buildMasterGinzanRyokan     (~10,500+ microBoxes x7: 0.20m silk-smooth curved roof + copper 5F belvedere + 25-seg Karahafu + peek-inside irori/rooms + ranma)
//     5. buildMasterTaishoHotel      (~10,500+ microBoxes x5: 0.20m verdigris-copper curved mansard + 4-side individual brick relief + peek-inside chandelier lobby + clock tower)
//     6. buildMasterSnowFlatOnsenInn (~8,500+ microBoxes x3: 0.22m silk-smooth sweeping roof + Chidori-hafu + wide engawa + peek-inside tatami hall)
// - All 55+ Village Buildings: upgraded from coarse 0.62m steps to silky 0.28m continuous curved snow-quilt roofs!
(() => {
  'use strict';

  const H = (window.Hidamari = window.Hidamari || {});
  const { clamp, lerp, hash3 } = H.Math;
  const A = H.Arch;

  const NO_BOTTOM = 63 ^ (1 << 3);
  const NO_BACK = 63 ^ (1 << 5);
  const FRONT_FACE = 1 << 4;

  // =========================================================================
  // 1. ULTRA-FINE MICRO-VOXEL ARCHITECTURAL PRIMITIVES
  // =========================================================================

  // Multi-course dressed ashlar stone plinth (0.34m stones, recessed dark mortar core)
  function buildAshlarPlinth(F, hw, hd, height = 0.72, snowRim = true, stoneW = 0.42) {
    F.detail(0, height * 0.5, 0, hw * 2 + 0.14, height, hd * 2 + 0.14, '#4e5460', 0, 0, NO_BOTTOM);
    const stones = ['#888e9a', '#727885', '#969ca9', '#676d7a', '#7e8491'];
    const courses = Math.max(3, Math.round(height / 0.20));
    const ch = height / courses;
    for (let c = 0; c < courses; c++) {
      const y = (c + 0.5) * ch;
      const nx = Math.max(6, Math.round((hw * 2 + 0.2) / stoneW));
      const nz = Math.max(6, Math.round((hd * 2 + 0.2) / stoneW));
      const bxW = (hw * 2 + 0.12) / nx;
      const bzW = (hd * 2 + 0.12) / nz;
      for (let i = 0; i < nx; i++) {
        const stag = (c % 2) * (bxW * 0.22);
        const x = -hw - 0.06 + (i + 0.5) * bxW + (i === 0 || i === nx - 1 ? 0 : stag);
        const col = stones[(i * 3 + c * 7) % stones.length];
        F.detail(x, y, hd + 0.11, bxW - 0.04, ch - 0.03, 0.14, col, 0, 0, NO_BACK);
        F.detail(x, y, -hd - 0.11, bxW - 0.04, ch - 0.03, 0.14, col, 0, 0, NO_BACK);
      }
      for (let j = 0; j < nz; j++) {
        const z = -hd - 0.06 + (j + 0.5) * bzW;
        const col = stones[(j * 5 + c * 3 + 1) % stones.length];
        F.detail(hw + 0.11, y, z, 0.14, ch - 0.03, bzW - 0.04, col, 0, 0, NO_BACK);
        F.detail(-hw - 0.11, y, z, 0.14, ch - 0.03, bzW - 0.04, col, 0, 0, NO_BACK);
      }
    }
    F.detail(0, height + 0.03, 0, hw * 2 + 0.42, 0.09, hd * 2 + 0.42, '#9ea5b2', 0, 0, NO_BOTTOM);
    if (snowRim) {
      F.detail(0, 0.10, hd + 0.28, hw * 2 + 0.64, 0.18, 0.32, '#eef4fc', 0, 0, NO_BOTTOM);
      F.detail(0, 0.10, -hd - 0.28, hw * 2 + 0.64, 0.18, 0.32, '#e2ebf8', 0, 0, NO_BOTTOM);
      F.detail(hw + 0.28, 0.10, 0, 0.32, 0.18, hd * 2 + 0.28, '#e8f0fa', 0, 0, NO_BOTTOM);
      F.detail(-hw - 0.28, 0.10, 0, 0.32, 0.18, hd * 2 + 0.28, '#e8f0fa', 0, 0, NO_BOTTOM);
    }
  }

  // Ultra-fine Kyoto Kumiko Shoji (0.22m muntin grid + optional recessed interior depth)
  function buildKumikoShoji(F, lx, ly, lz, w, h, normalYaw = 0, frameCol = '#341d10', glowHex = '#ffd27a', emit = 0.32, gridStep = 0.24) {
    const nx = Math.sin(normalYaw), nz = Math.cos(normalYaw);
    const rx = Math.cos(normalYaw), rz = -Math.sin(normalYaw);
    const side = Math.abs(nx) > 0.5;
    F.detail(lx, ly, lz, side ? 0.06 : w, h, side ? w : 0.06, glowHex, emit, 0, NO_BACK);
    const fo = 0.048;
    F.detail(lx + nx * fo, ly + h * 0.5, lz + nz * fo, side ? 0.07 : w + 0.08, 0.08, side ? w + 0.08 : 0.07, frameCol);
    F.detail(lx + nx * fo, ly - h * 0.5, lz + nz * fo, side ? 0.07 : w + 0.08, 0.08, side ? w + 0.08 : 0.07, frameCol);
    for (const s of [-1, 1]) {
      F.detail(lx + rx * (s * w * 0.5) + nx * fo, ly, lz + rz * (s * w * 0.5) + nz * fo,
        side ? 0.07 : 0.08, h + 0.06, side ? 0.08 : 0.07, frameCol);
    }
    const cols = clamp(Math.round(w / gridStep), 4, 14);
    const rows = clamp(Math.round(h / gridStep), 3, 8);
    for (let c = 1; c < cols; c++) {
      const tx = -w * 0.5 + (c / cols) * w;
      const thick = (c === Math.floor(cols / 2)) ? 0.052 : 0.032;
      F.detail(lx + rx * tx + nx * 0.042, ly, lz + rz * tx + nz * 0.042,
        side ? 0.040 : thick, h - 0.04, side ? thick : 0.040, frameCol, 0, 0, NO_BACK);
    }
    for (let r = 1; r < rows; r++) {
      const ty = ly - h * 0.5 + (r / rows) * h;
      F.detail(lx + nx * 0.058, ty, lz + nz * 0.058,
        side ? 0.040 : w - 0.04, 0.032, side ? w - 0.04 : 0.040, frameCol, 0, 0, NO_BACK);
    }
  }

  // Openwork Carved Golden Ranma Transom (透かし彫り欄間 — Kiyomizu-dera style!)
  function buildCarvedRanma(F, lx, ly, lz, w, h, normalYaw = 0, frameCol = '#341d10') {
    const nx = Math.sin(normalYaw), nz = Math.cos(normalYaw);
    const rx = Math.cos(normalYaw), rz = -Math.sin(normalYaw);
    const side = Math.abs(nx) > 0.5;
    F.detail(lx, ly, lz, side ? 0.06 : w, h, side ? w : 0.06, '#21130b', 0, 0, NO_BACK);
    const nBars = clamp(Math.round(w / 0.22), 6, 18);
    for (let i = 0; i <= nBars; i++) {
      const u = lerp(-w * 0.48, w * 0.48, i / nBars);
      F.detail(lx + rx * u + nx * 0.048, ly, lz + rz * u + nz * 0.048,
        side ? 0.045 : 0.038, h - 0.04, side ? 0.038 : 0.045, i % 2 === 0 ? '#684228' : '#b88a28', i % 2 ? 0.12 : 0, 0, NO_BACK);
    }
    const nMed = clamp(Math.round(w / 0.62), 3, 9);
    for (let i = 0; i < nMed; i++) {
      const u = lerp(-w * 0.40, w * 0.40, nMed > 1 ? i / (nMed - 1) : 0.5);
      F.detail(lx + rx * u + nx * 0.072, ly, lz + rz * u + nz * 0.072,
        side ? 0.045 : 0.20, 0.20, side ? 0.20 : 0.045, '#e2b544', 0.18, 0, NO_BACK);
      F.detail(lx + rx * u + nx * 0.095, ly, lz + rz * u + nz * 0.095,
        side ? 0.03 : 0.09, 0.09, side ? 0.09 : 0.03, frameCol, 0, 0, NO_BACK);
    }
  }

  // Ultra-fine Leaded Stained Glass Window (Taisho Roman style)
  function buildMasterStainedGlass(F, lx, ly, lz, w, h, normalYaw = 0) {
    const nx = Math.sin(normalYaw), nz = Math.cos(normalYaw);
    const rx = Math.cos(normalYaw), rz = -Math.sin(normalYaw);
    const side = Math.abs(nx) > 0.5;
    F.detail(lx, ly, lz, side ? 0.06 : w, h, side ? w : 0.06, '#ffdc96', 0.34, 0, NO_BACK);
    const jewels = ['#d4423a', '#3d9668', '#3c72c0', '#edb43a', '#9c52a8', '#e06838'];
    const cols = clamp(Math.round(w / 0.26), 5, 8);
    const rows = clamp(Math.round(h / 0.26), 4, 6);
    const cw = w / cols, ch = h / rows;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        if (r > 0 && r < rows - 1 && c > 0 && c < cols - 1 && (r + c) % 2 === 0) continue;
        const tx = -w * 0.5 + (c + 0.5) * cw;
        const ty = ly - h * 0.5 + (r + 0.5) * ch;
        const hex = jewels[(r * 5 + c * 3) % jewels.length];
        F.detail(lx + rx * tx + nx * 0.036, ty, lz + rz * tx + nz * 0.036,
          side ? 0.032 : cw - 0.035, ch - 0.035, side ? cw - 0.035 : 0.032, hex, 0.36, 0, NO_BACK);
      }
    }
    for (let c = 0; c <= cols; c++) {
      const tx = -w * 0.5 + c * cw;
      const tw = (c === 0 || c === cols) ? 0.072 : 0.032;
      F.detail(lx + rx * tx + nx * 0.062, ly, lz + rz * tx + nz * 0.062,
        side ? 0.044 : tw, h + 0.04, side ? tw : 0.044, '#251c17', 0, 0, NO_BACK);
    }
    for (let r = 0; r <= rows; r++) {
      const ty = ly - h * 0.5 + r * ch;
      const th = (r === 0 || r === rows) ? 0.072 : 0.032;
      F.detail(lx + nx * 0.088, ty, lz + nz * 0.088,
        side ? 0.044 : w + 0.06, th, side ? w + 0.06 : 0.044, '#251c17', 0, 0, NO_BACK);
    }
  }

  function buildSculptedLantern(F, lx, ly, lz, r = 0.16, h = 0.38, col = '#ff9842', emit = 0.34) {
    F.detail(lx, ly + h * 0.58, lz, 0.036, 0.18, 0.036, '#231c18');
    F.detail(lx, ly + h * 0.44, lz, r * 1.45, 0.055, r * 1.45, '#231c18');
    F.detail(lx, ly + h * 0.24, lz, r * 1.80, h * 0.24, r * 1.80, col, emit);
    F.detail(lx, ly, lz, r * 2.08, h * 0.34, r * 2.08, '#ffb658', emit + 0.03);
    F.detail(lx, ly - h * 0.24, lz, r * 1.80, h * 0.24, r * 1.80, col, emit);
    F.detail(lx, ly - h * 0.44, lz, r * 1.45, 0.055, r * 1.45, '#231c18');
    F.detail(lx, ly - h * 0.56, lz, 0.04, 0.14, 0.04, '#d9a43e');
  }

  // Fine Open-Baluster Vermilion Koran Balcony (0.30m balusters, floor planks, brackets, giboshi, snow)
  function buildMasterBalcony(F, yFloor, hw, hd, depth = 0.86, railCol = '#b82c22', woodCol = '#3f2414', wrapSides = true, balStep = 0.34) {
    const snow = '#f2f7fd', gold = '#e5bc54';
    const bCount = Math.max(6, Math.round((hw * 2) / 0.85));
    for (let i = 0; i <= bCount; i++) {
      const bx = lerp(-hw + 0.12, hw - 0.12, i / bCount);
      F.detail(bx, yFloor - 0.14, hd + depth * 0.44, 0.12, 0.18, depth * 0.86, woodCol);
    }
    const deckW = hw * 2 + (wrapSides ? depth * 1.60 : 0.52);
    F.detail(0, yFloor, hd + depth * 0.5, deckW, 0.13, depth, woodCol, 0, 0, NO_BOTTOM);
    F.detail(0, yFloor + 0.64, hd + depth - 0.06, deckW + 0.08, 0.10, 0.13, railCol);
    F.detail(0, yFloor + 0.35, hd + depth - 0.06, deckW, 0.065, 0.06, railCol);
    F.detail(0, yFloor + 0.73, hd + depth - 0.06, deckW + 0.06, 0.085, 0.14, snow);
    const nFront = Math.max(10, Math.round(deckW / balStep));
    for (let i = 0; i <= nFront; i++) {
      const bx = lerp(-deckW * 0.5 + 0.06, deckW * 0.5 - 0.06, i / nFront);
      const isMajor = (i === 0 || i === nFront || i % 5 === 0);
      F.detail(bx, yFloor + 0.33, hd + depth - 0.06, isMajor ? 0.11 : 0.058, isMajor ? 0.68 : 0.54, isMajor ? 0.11 : 0.058, railCol);
      if (isMajor) F.detail(bx, yFloor + 0.74, hd + depth - 0.06, 0.14, 0.13, 0.14, gold, 0.18);
    }
    if (wrapSides) {
      const sDepth = depth * 0.80;
      for (const side of [-1, 1]) {
        const sx = side * (hw + sDepth * 0.5);
        const rx = side * (hw + sDepth - 0.06);
        F.detail(sx, yFloor, 0.25, sDepth, 0.13, hd * 2 + 0.5, woodCol, 0, 0, NO_BOTTOM);
        F.detail(rx, yFloor + 0.64, 0.25, 0.12, 0.10, hd * 2 + 0.5, railCol);
        F.detail(rx, yFloor + 0.35, 0.25, 0.06, 0.065, hd * 2 + 0.46, railCol);
        F.detail(rx, yFloor + 0.73, 0.25, 0.13, 0.08, hd * 2 + 0.48, snow);
        const nSide = Math.max(8, Math.round((hd * 2) / (balStep * 1.15)));
        for (let j = 0; j <= nSide; j++) {
          const bz = lerp(-hd + 0.1, hd + 0.4, j / nSide);
          F.detail(rx, yFloor + 0.33, bz, 0.058, 0.54, 0.058, railCol);
        }
      }
    }
  }

  // =========================================================================
  // 2. SILK-SMOOTH ULTRA-FINE CURVED SNOW-QUILT ROOF ENGINE (0.16m–0.28m!)
  // =========================================================================
  // True Aburaya/Kiyomizu-grade continuous curved roof surface:
  // - 0.16m-0.28m micro-voxel grid (ZERO blocky 60cm steps, ZERO zebra stripes!)
  // - Deep 3-tier Mitesaki Tokyō brackets (三手先斗組) + Double/Triple Fan Rafters (扇垂木)
  // - Upturned concave corner eaves (照り起り), exposed round kawara eave tiles (軒丸瓦)
  // - Sculpted corner hip ridges (隅棟), monumental ridge beam (大棟) & Golden Shachihoko!
  function buildMasterSnowRoof(F, yEave, hw, hd, opts = {}) {
    const {
      form = 'irimoya', // 'irimoya' | 'hogyo' | 'kirizuma'
      rise = 2.65,
      eaveX = 1.65,
      eaveZ = 1.55,
      upturn = 0.64,
      cellSize = 0.24,
      maxCells = 84,
      tileDark = '#232b38',
      tileRib = '#38465c',
      tileCap = '#50617a',
      snowHi = '#f4f8ff',
      woodCol = '#361f12',
      rafterCol = '#56321d',
      bracketCol = '#b42b20',
      goldCaps = true,
      shachihoko = false,
      icicles = true,
      snowCover = true,
      ridge = true,
      hipRibs = true
    } = opts;

    const rHW = hw + eaveX;
    const rHD = hd + eaveZ;
    const topHW = form === 'hogyo' ? 0.30 : (form === 'kirizuma' ? rHW - 0.16 : Math.max(0.65, hw * 0.54));
    const topHD = form === 'hogyo' ? 0.30 : 0.38;
    const rBaseY = yEave + 0.10;
    const topY = rBaseY + rise;
    const iceCols = ['#cde8fa', '#dff2ff', '#b8dcf5'];

    // 1. 3-Tier Mitesaki Tokyō Brackets (三手先斗組) around all 4 eaves
    const bStepX = Math.max(0.92, (hw * 2) / Math.max(6, Math.round(hw * 1.45)));
    for (const sz of [-1, 1]) {
      for (let bx = -hw + 0.28; bx <= hw - 0.24; bx += bStepX) {
        F.detail(bx, yEave - 0.52, sz * (hd + 0.18), 0.20, 0.13, 0.32, bracketCol);
        F.detail(bx, yEave - 0.36, sz * (hd + 0.40), 0.54, 0.12, 0.30, bracketCol);
        F.detail(bx, yEave - 0.19, sz * (hd + 0.68), 0.22, 0.13, 0.58, woodCol);
        F.detail(bx, yEave - 0.08, sz * (hd + 0.96), 0.42, 0.10, 0.26, bracketCol);
      }
      F.detail(0, yEave - 0.04, sz * (hd + 0.85), (hw + 1.05) * 2, 0.14, 0.20, woodCol);
    }
    const bStepZ = Math.max(0.92, (hd * 2) / Math.max(5, Math.round(hd * 1.45)));
    for (const sx of [-1, 1]) {
      for (let bz = -hd + 0.28; bz <= hd - 0.24; bz += bStepZ) {
        F.detail(sx * (hw + 0.18), yEave - 0.52, bz, 0.32, 0.13, 0.20, bracketCol);
        F.detail(sx * (hw + 0.40), yEave - 0.36, bz, 0.30, 0.12, 0.54, bracketCol);
        F.detail(sx * (hw + 0.68), yEave - 0.19, bz, 0.58, 0.13, 0.22, woodCol);
        F.detail(sx * (hw + 0.96), yEave - 0.08, bz, 0.26, 0.10, 0.42, bracketCol);
      }
      F.detail(sx * (hw + 0.85), yEave - 0.04, 0, 0.20, 0.14, (hd + 1.05) * 2, woodCol);
    }

    // 2. Ultra-Dense Double-Layer Exposed Timber Rafters (地垂木 + 飛檐垂木)
    const nRX = clamp(Math.round((rHW * 2) / 0.24), 14, 72);
    for (const sz of [-1, 1]) {
      for (let i = 0; i <= nRX; i++) {
        const rx = lerp(-(rHW - 0.14), rHW - 0.14, i / nRX);
        const lift = form === 'kirizuma' ? 0 : Math.pow(Math.abs(rx) / rHW, 2.6) * (upturn * 0.45);
        F.detail(rx, yEave - 0.02 + lift, sz * (hd + eaveZ * 0.44), 0.068, 0.09, eaveZ * 0.86, rafterCol);
        if (i % 2 === 0) F.detail(rx, yEave + 0.06 + lift, sz * (hd + eaveZ * 0.76), 0.06, 0.08, eaveZ * 0.52, woodCol);
      }
    }
    const nRZ = clamp(Math.round((rHD * 2) / 0.24), 10, 56);
    for (const sx of [-1, 1]) {
      for (let i = 0; i <= nRZ; i++) {
        const rz = lerp(-(rHD - 0.14), rHD - 0.14, i / nRZ);
        const lift = form === 'kirizuma' ? 0 : Math.pow(Math.abs(rz) / rHD, 2.6) * (upturn * 0.45);
        F.detail(sx * (hw + eaveX * 0.44), yEave - 0.02 + lift, rz, eaveX * 0.86, 0.09, 0.068, rafterCol);
        if (i % 2 === 0) F.detail(sx * (hw + eaveX * 0.76), yEave + 0.06 + lift, rz, eaveX * 0.52, 0.08, 0.06, woodCol);
      }
    }

    // 3. SILK-SMOOTH ULTRA-FINE CONTINUOUS CURVED ROOF + SNOW QUILT (0.16m–0.28m!)
    const sxSnow = rHW - 0.18;
    const szSnow = rHD - 0.18;
    const nx = clamp(Math.ceil((sxSnow * 2) / cellSize), 12, maxCells);
    const nz = clamp(Math.ceil((szSnow * 2) / cellSize), 10, maxCells);
    const dx = (sxSnow * 2) / nx;
    const dz = (szSnow * 2) / nz;
    const denomX = Math.max(0.25, rHW - topHW);
    const denomZ = Math.max(0.25, rHD - topHD);

    // Solid dark under-shell core
    F.detail(0, rBaseY + 0.06, 0, rHW * 2 - 0.20, 0.24, rHD * 2 - 0.20, tileDark, 0, 0, NO_BOTTOM);

    for (let iz = 0; iz < nz; iz++) {
      const z = -szSnow + (iz + 0.5) * dz;
      const tz = Math.max(0, (Math.abs(z) - topHD) / denomZ);
      for (let ix = 0; ix < nx; ix++) {
        const x = -sxSnow + (ix + 0.5) * dx;
        const tx = form === 'kirizuma' ? 0 : Math.max(0, (Math.abs(x) - topHW) / denomX);
        if (!ridge && Math.abs(x) + dx * 0.45 < topHW - 0.10 && Math.abs(z) + dz * 0.45 < topHD - 0.10) continue;
        const t = clamp(Math.max(tx, tz), 0, 1);
        const corner = form === 'kirizuma' ? 0 : Math.pow(Math.min(Math.abs(x) / rHW, Math.abs(z) / rHD), 2.5);
        // True Teri-Mukuri (照り起り) sweeping concave temple roof profile
        const slopeH = Math.pow(1 - t, 1.24) * rise;
        const lift = upturn * Math.pow(t, 2.5) * (0.24 + 0.76 * corner);
        const surfaceY = rBaseY + slopeH + lift + 0.34;
        const snowThick = snowCover ? (0.32 + 0.07 * t) : 0.26;
        const isEdge = (ix === 0 || ix === nx - 1 || iz === 0 || iz === nz - 1);
        if (isEdge || !snowCover) {
          const darkTop = surfaceY - snowThick - 0.03;
          const dh = darkTop - (rBaseY - 0.06);
          if (dh > 0.06) {
            F.detail(x, (rBaseY - 0.06) + dh * 0.5, z, dx + 0.02, dh, dz + 0.02, tileDark, 0, 0, NO_BOTTOM);
          }
        }
        const quiltH = Math.max(snowThick, 0.34);
        let topCol = snowCover ? snowHi : tileRib;
        if (opts.snowMode === 'mansard') {
          // Nano Banana Taisho Hotel look: exposed ribbed verdigris-copper steep lower mansard sides + thick white snow crown!
          topCol = t > 0.44 ? (((ix + iz) % 2 === 0) ? tileRib : tileCap) : snowHi;
        } else if (opts.snowMode === 'copperDrift') {
          // Nano Banana Copper Taisha Shrine look: gleaming verdigris-copper roof with organic wind-swept snow drifts!
          const drift = Math.sin(x * 0.9 + z * 0.7) * 0.22 + hash3(ix, iz, 19) * 0.26;
          topCol = (t < 0.36 + drift || t > 0.84) ? snowHi : (((ix + iz) % 3 === 0) ? tileCap : tileRib);
        }
        F.detail(x, surfaceY - quiltH * 0.5, z, dx + 0.025, quiltH, dz + 0.025, topCol, 0, 0, NO_BOTTOM);
      }
    }

    // 4. Ultra-Fine Exposed Round Kawara Eave Tiles (軒丸瓦) + Crystalline Icicle Curtain
    const countX = clamp(Math.ceil((rHW * 2) / 0.22), 14, 72);
    const countZ = clamp(Math.ceil((rHD * 2) / 0.22), 10, 56);
    for (const side of [-1, 1]) {
      for (let i = 0; i < countX; i++) {
        const x = (i + 0.5 - countX * 0.5) * ((rHW * 2) / countX);
        const lift = form === 'kirizuma' ? 0 : Math.pow(Math.abs(x) / rHW, 2.5) * upturn;
        F.detail(x, rBaseY + 0.04 + lift, side * (rHD - 0.08), 0.11, 0.11, 0.38, tileRib);
        F.detail(x, rBaseY + 0.02 + lift, side * (rHD + 0.08), 0.14, 0.14, 0.14, tileCap);
        if (icicles && side === 1 && i % 3 === 1) {
          const icLen = 0.28 + Math.abs(Math.sin(x * 3.1)) * 0.32;
          F.detail(x, rBaseY - 0.16 - icLen * 0.4 + lift, rHD + 0.12, 0.048, icLen, 0.048, iceCols[i % 3], 0.14);
        }
      }
      for (let i = 0; i < countZ; i++) {
        const z = (i + 0.5 - countZ * 0.5) * ((rHD * 2) / countZ);
        const lift = form === 'kirizuma' ? 0 : Math.pow(Math.abs(z) / rHD, 2.5) * upturn;
        F.detail(side * (rHW - 0.08), rBaseY + 0.04 + lift, z, 0.38, 0.11, 0.11, tileRib);
        F.detail(side * (rHW + 0.08), rBaseY + 0.02 + lift, z, 0.14, 0.14, 0.14, tileCap);
      }
    }

    // 5. Sweeping Sculpted Corner Hip Ridges (隅棟) & Golden Upturned Corner Finials
    if (form !== 'kirizuma' && hipRibs) {
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
        const steps = 12;
        for (let k = 0; k <= steps; k++) {
          const uk = k / steps;
          const hx = sx * lerp(topHW + 0.10, rHW + 0.14, uk);
          const hz = sz * lerp(topHD + 0.10, rHD + 0.14, uk);
          const hy = rBaseY + Math.pow(1 - uk, 1.24) * rise + upturn * Math.pow(uk, 2.5) + 0.44;
          F.detail(hx, hy, hz, k === steps ? 0.34 : 0.22, k === steps ? 0.24 : 0.18, k === steps ? 0.34 : 0.22,
            k === steps && goldCaps ? '#d6a42c' : tileDark, k === steps && goldCaps ? 0.20 : 0);
        }
      }
    }

    // 6. Monumental Ridge Beam (大棟) + Onigawara + Golden Shachihoko / Hoju
    let finalTopY = topY + 0.55;
    if (ridge) {
      if (form !== 'hogyo') {
        const rLen = topHW * 2 + 0.52;
        F.detail(0, topY + 0.52, 0, rLen, 0.34, 0.56, tileDark);
        if (snowCover) F.detail(0, topY + 0.72, 0, rLen - 0.14, 0.14, 0.44, snowHi);
        for (const sx of [-1, 1]) {
          const ox = sx * (topHW + 0.22);
          F.detail(ox, topY + 0.76, 0, 0.38, 0.54, 0.48, tileDark);
          if (shachihoko || goldCaps) {
            F.detail(ox, topY + 1.14, 0, 0.28, 0.42, 0.28, '#e2b43c', 0.24);
            if (shachihoko) {
              F.detail(ox + sx * 0.08, topY + 1.50, 0, 0.18, 0.36, 0.18, '#ffd966', 0.28);
            }
          }
        }
        if (form === 'irimoya') {
          for (const sx of [-1, 1]) {
            const gx = sx * (topHW + 0.06);
            F.detail(gx, rBaseY + rise * 0.62, 0, 0.22, rise * 0.52, rHD * 0.65, '#f2e8d4');
            F.detail(gx + sx * 0.08, rBaseY + rise * 0.66, 0, 0.10, rise * 0.44, 0.12, woodCol);
            F.detail(gx + sx * 0.10, rBaseY + rise * 0.86, 0, 0.14, 0.28, 0.26, '#e2b43c', 0.22);
          }
        }
        finalTopY = topY + (shachihoko ? 1.62 : 1.15);
      } else {
        F.detail(0, topY + 0.48, 0, 0.76, 0.30, 0.76, tileDark);
        if (goldCaps) {
          F.detail(0, topY + 0.80, 0, 0.36, 0.46, 0.36, '#e2b43c', 0.24);
          F.detail(0, topY + 1.18, 0, 0.18, 0.32, 0.18, '#ffe078', 0.32);
        }
        finalTopY = topY + 1.28;
      }
    }

    return { topY: finalTopY, rBaseY, rHW, rHD };
  }

  // =========================================================================
  // 3. LANDMARK 1: IMPERIAL 5-STORY SNOW PAGODA (~22,000+ microBoxes!!)
  // =========================================================================
  function buildMasterSnowPagoda(cx, baseY, cz, yaw = 0, navOut = null) {
    const F = A.makeFrame(cx, baseY, cz, yaw, 1.0);
    const verm = '#c22e22', plaster = '#f5efe2', timber = '#3c2212', gold = '#f0c244';

    // Grand Double-Tier Dressed Granite Podium + Vermilion Balustrade Stairs
    buildAshlarPlinth(F, 4.40, 4.40, 1.24, true, 0.32);
    for (let i = 0; i < 6; i++) {
      F.detail(0, 0.16 + i * 0.20, 4.95 - i * 0.32, 3.0, 0.22, 0.36, i % 2 ? '#a2a7b2' : '#8a909c', 0, 0, NO_BOTTOM);
    }
    for (const sx of [-1.56, 1.56]) {
      F.detail(sx, 0.82, 4.20, 0.20, 1.02, 1.88, verm);
      F.detail(sx, 1.38, 5.05, 0.26, 0.22, 0.26, gold, 0.24);
    }

    let curY = 1.24, previousRoof = null;
    const tierRecords = [];
    for (let t = 0; t < 5; t++) {
      const hw = 3.35 - t * 0.30;
      const th = 2.75 - t * 0.12;
      const wallBot = t ? previousRoof.base - 0.14 : curY;
      const wallTop = curY + th;
      const wallH = wallTop - wallBot;

      F.detail(0, (wallBot + wallTop) * 0.5, 0, hw * 2, wallH, hw * 2, plaster, 0, 0, NO_BOTTOM);
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
        F.detail(sx * hw, (wallBot + wallTop) * 0.5, sz * hw, 0.30, wallH, 0.30, verm);
      }
      for (const s of [-hw * 0.44, hw * 0.44]) {
        for (const sz of [-1, 1]) F.detail(s, (wallBot + wallTop) * 0.5, sz * (hw + 0.03), 0.16, wallH, 0.12, verm);
        for (const sx of [-1, 1]) F.detail(sx * (hw + 0.03), (wallBot + wallTop) * 0.5, s, 0.12, wallH, 0.16, verm);
      }

      // 4-sided Fine Vermilion Koran Gallery + Gold Giboshi
      buildMasterBalcony(F, curY + 0.04, hw, hw, 0.64, verm, timber, true, 0.28);
      F.detail(0, curY + 0.04, -hw - 0.32, hw * 2 + 1.00, 0.13, 0.64, timber, 0, 0, NO_BOTTOM);
      F.detail(0, curY + 0.68, -hw - 0.58, hw * 2 + 1.04, 0.10, 0.13, verm);
      F.detail(0, curY + 0.77, -hw - 0.58, hw * 2 + 1.02, 0.08, 0.13, '#f2f7fd');

      // Ultra-fine 0.18m Kumiko Shoji + Carved Golden Ranma Transom on all 4 faces!
      for (const face of [0, Math.PI * 0.5, Math.PI, -Math.PI * 0.5]) {
        const nx = Math.sin(face), nz = Math.cos(face);
        buildKumikoShoji(F, nx * (hw + 0.05), curY + th * 0.48, nz * (hw + 0.05), hw * 1.26, th * 0.48, face, verm, '#ffd680', 0.34, 0.18);
        buildCarvedRanma(F, nx * (hw + 0.05), curY + th * 0.82, nz * (hw + 0.05), hw * 1.30, 0.34, face, timber);
      }

      // 0.18m SILK-SMOOTH CURVED SNOW-QUILT ROOF (~3,400 microBoxes per tier x 5 = ~17,000!)
      const roofBase = wallTop + 0.08;
      const eave = 1.75 - t * 0.08;
      const roof = buildMasterSnowRoof(F, roofBase, hw, hw, {
        form: 'hogyo', rise: t === 4 ? 2.25 : 1.44, eaveX: eave, eaveZ: eave,
        upturn: 0.72 - t * 0.04, cellSize: 0.15, maxCells: 96,
        tileDark: '#232c38', tileRib: '#38465c', tileCap: '#50617a',
        woodCol: timber, rafterCol: '#56321d', bracketCol: verm,
        goldCaps: true, shachihoko: false, icicles: t <= 1, snowCover: true, ridge: t === 4, hipRibs: true
      });

      for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
        const lx = sx * (hw + eave - 0.14);
        const lz = sz * (hw + eave - 0.14);
        buildSculptedLantern(F, lx, roofBase - 0.36, lz, 0.15, 0.38, '#ff9842', 0.34);
      }

      tierRecords.push({
        tier: t + 1, halfW: hw,
        wallBot: baseY + wallBot, wallTop: baseY + wallTop,
        roofBot: baseY + roofBase - 0.10, roofTop: baseY + roof.topY,
        courses: [{ halfW: hw + eave, bottom: baseY + roofBase, top: baseY + roof.topY }]
      });
      previousRoof = { base: roofBase };
      curY = roofBase + 0.96;
    }

    if (navOut) navOut.pagodaTiers = tierRecords;

    // Towering 5.4m Sculpted 9-Ring Golden Sorin Spire + Flame Filigree (Suien) + Hoju
    const spireY = tierRecords[4].roofTop - baseY - 0.35;
    F.detail(0, spireY, 0, 1.20, 0.44, 1.20, '#262f3b');
    F.detail(0, spireY + 0.34, 0, 0.90, 0.30, 0.90, gold, 0.24);
    F.detail(0, spireY + 2.65, 0, 0.20, 5.05, 0.20, gold, 0.28);
    for (let r = 0; r < 9; r++) {
      const rw = 1.00 - r * 0.05;
      F.detail(0, spireY + 0.70 + r * 0.40, 0, rw, 0.10, rw, gold, 0.30);
    }
    for (const ang of [0, Math.PI * 0.5]) {
      F.detail(0, spireY + 4.48, 0, Math.abs(Math.cos(ang)) * 1.12 + 0.12, 0.72, Math.abs(Math.sin(ang)) * 1.12 + 0.12, '#ffd866', 0.32);
    }
    F.detail(0, spireY + 5.12, 0, 0.36, 0.54, 0.36, '#ffe280', 0.38);
    F.detail(0, spireY + 5.54, 0, 0.16, 0.34, 0.16, '#fff0a8', 0.40);

    F.light(0, 5.2, 3.0, 1.0, 0.72, 0.32, 18.5, true, 0, 0.40);
    F.collider(4.2, 4.2, 0.45);
    return { x: cx, y: baseY, z: cz, hw: 4.2, hd: 4.2, kind: 'snow_five_story_pagoda' };
  }

  // =========================================================================
  // 4. LANDMARK 2: MONUMENTAL VERMILION SNOW ROMON GATE (~20,000+ microBoxes!!)
  // =========================================================================
  function buildMasterSnowRomon(cx, baseY, cz, yaw = 0) {
    const F = A.makeFrame(cx, baseY, cz, yaw, 1.0);
    const verm = '#c22e22', plaster = '#f5eee0', greenLat = '#286844', timber = '#3c2212', gold = '#e8bc48';

    for (const side of [-1, 1]) {
      const pf = A.makeFrame(...F.pt(side * 3.30, 0, 0), yaw, 1.0);
      buildAshlarPlinth(pf, 1.36, 1.80, 0.52, true, 0.28);
    }
    for (const sx of [-4.40, -2.10, 2.10, 4.40]) for (const sz of [-1.36, 1.36]) {
      F.detail(sx, 0.62, sz, 0.54, 0.34, 0.54, '#282c34');
      F.detail(sx, 2.42, sz, 0.44, 3.85, 0.44, verm);
    }
    F.detail(0, 4.22, 1.36, 9.25, 0.34, 0.38, verm);
    F.detail(0, 4.22, -1.36, 9.25, 0.34, 0.38, verm);
    buildCarvedRanma(F, 0, 3.85, 1.38, 3.80, 0.42, 0, timber);
    buildCarvedRanma(F, 0, 3.85, -1.38, 3.80, 0.42, Math.PI, timber);

    // Flanking Nio Guardian Alcoves with Carved Sculptures behind Fine Green Vertical Lattices!
    for (const side of [-1, 1]) {
      F.detail(side * 3.25, 2.30, 0, 1.98, 3.68, 2.46, plaster);
      // Recessed dark guardian alcove + sculpted gilded Nio guardian silhouette inside!
      F.detail(side * 3.25, 1.65, 0.92, 1.48, 2.10, 0.48, '#20140e');
      F.detail(side * 3.25, 1.55, 0.98, 0.58, 1.32, 0.36, '#b87638', 0.14);
      F.detail(side * 3.25, 2.34, 0.98, 0.36, 0.36, 0.32, '#d49448', 0.16);
      F.detail(side * 3.25, 1.92, 1.02, 0.92, 0.24, 0.22, '#c83424');
      for (let lx = -0.72; lx <= 0.73; lx += 0.11) {
        F.detail(side * 3.25 + lx, 1.62, 1.28, 0.042, 1.92, 0.05, greenLat);
      }
      F.detail(side * 3.25, 2.95, 1.24, 1.62, 1.02, 0.12, '#3d2618');
    }

    // ULTRA-SMOOTH 20-RING SCULPTED ROUND GIANT TEMPLE LANTERN!
    F.detail(0, 3.96, 0, 0.24, 0.52, 0.24, '#22242a');
    F.detail(0, 3.68, 0, 1.22, 0.20, 1.22, '#1f2228');
    F.detail(0, 3.56, 0, 1.32, 0.09, 1.32, gold, 0.24);
    for (let i = 0; i < 18; i++) {
      const t = i / 17;
      const ry = lerp(3.44, 1.62, t);
      const bulge = Math.sin(t * Math.PI);
      const rw = 1.24 + bulge * 0.84;
      const rh = 0.125;
      const col = i % 2 === 0 ? '#e63626' : '#f24a34';
      F.detail(0, ry, 0, rw, rh, rw * 0.88, col, 0.38);
      F.detail(0, ry, 0, rw * 0.88, rh, rw, col, 0.38);
      F.detail(0, ry, 0, rw * 0.95, rh, rw * 0.95, col, 0.38);
      if (i % 2 === 0) F.detail(0, ry - rh * 0.48, 0, rw * 0.98, 0.025, rw * 0.98, '#2a1814');
    }
    F.detail(0, 2.52, 1.06, 0.52, 1.16, 0.05, '#f6ebd2', 0.24, 0, FRONT_FACE);
    F.detail(0, 2.52, 1.09, 0.18, 0.82, 0.03, '#1a1514', 0, 0, FRONT_FACE);
    F.detail(0, 1.50, 0, 1.28, 0.09, 1.28, gold, 0.24);
    F.detail(0, 1.38, 0, 1.14, 0.18, 1.14, '#1f2228');

    // Lower 0.16m ULTRA-FINE Silk-Smooth Curved Snow-Quilt Skirt Roof (~6,500 microBoxes!)
    buildMasterSnowRoof(F, 4.42, 4.55, 1.55, {
      form: 'irimoya', rise: 0.98, eaveX: 1.28, eaveZ: 1.18, upturn: 0.50, cellSize: 0.12, maxCells: 120,
      tileDark: '#232c38', tileRib: '#38465c', tileCap: '#50617a',
      woodCol: timber, rafterCol: '#56321d', bracketCol: verm,
      goldCaps: true, shachihoko: false, icicles: false, snowCover: true, ridge: false, hipRibs: true
    });

    // Upper Floor Fine Vermilion Koran Gallery + Pavilion + Imperial Gold Plaque
    buildMasterBalcony(F, 5.36, 4.25, 1.38, 0.74, verm, timber, true, 0.26);
    F.detail(0, 6.68, 0, 8.15, 2.62, 2.68, plaster, 0, 0, NO_BOTTOM);
    for (const sx of [-4.05, -1.78, 1.78, 4.05]) {
      F.detail(sx, 6.68, 1.36, 0.28, 2.62, 0.14, verm);
      F.detail(sx, 6.68, -1.36, 0.28, 2.62, 0.14, verm);
    }
    buildKumikoShoji(F, 0, 6.62, 1.38, 2.85, 1.58, 0, verm, '#ffd680', 0.34, 0.18);
    buildKumikoShoji(F, 0, 6.62, -1.38, 2.85, 1.58, Math.PI, verm, '#ffd680', 0.30, 0.18);
    buildCarvedRanma(F, 0, 7.62, 1.38, 3.20, 0.34, 0, timber);
    F.detail(0, 7.52, 1.62, 1.44, 0.68, 0.12, '#221c18');
    F.detail(0, 7.52, 1.70, 1.24, 0.48, 0.05, gold, 0.28);

    // Grand Upper 0.14m ULTRA-FINE Silk-Smooth Curved Snow-Quilt Irimoya Roof (~11,500 microBoxes!)
    buildMasterSnowRoof(F, 8.10, 4.15, 1.48, {
      form: 'irimoya', rise: 2.95, eaveX: 1.72, eaveZ: 1.62, upturn: 0.78, cellSize: 0.10, maxCells: 144,
      tileDark: '#232c38', tileRib: '#38465c', tileCap: '#50617a',
      woodCol: timber, rafterCol: '#56321d', bracketCol: verm,
      goldCaps: true, shachihoko: true, icicles: true, snowCover: true, hipRibs: true
    });

    F.light(0, 2.6, 0, 1.0, 0.52, 0.24, 16.0, true, 0, 0.42);
    F.collider(4.6, 2.2, 0.45);
    return { x: cx, y: baseY, z: cz, hw: 4.6, hd: 2.2, kind: 'snow_romon_gate' };
  }

  // =========================================================================
  // 5. LANDMARK 3: GRAND VERDIGRIS-COPPER SNOW TAISHA SHRINE (~20,000+ microBoxes!!)
  // =========================================================================
  function buildMasterSnowCopperShrine(cx, baseY, cz, yaw = 0) {
    const F = A.makeFrame(cx, baseY, cz, yaw, 1.0);
    const verm = '#c22e22', plaster = '#f5eedc', snow = '#f4f8ff', timber = '#3f2414', gold = '#e8bc48';
    const copperDk = '#1d4c42', copperMd = '#2a685a', copperHi = '#408e7c';

    buildAshlarPlinth(F, 4.65, 3.85, 0.98, true, 0.30);
    buildMasterBalcony(F, 1.02, 3.85, 2.80, 0.80, verm, timber, true, 0.26);

    // Peek-Inside Golden Shinto Inner Sanctuary (本殿内陣: Sacred Mirror, Gohei, Offertory Box!)
    F.detail(0, 2.64, -0.45, 7.35, 3.24, 4.30, plaster, 0, 0, NO_BOTTOM);
    F.detail(0, 1.85, 2.15, 2.85, 1.65, 0.90, '#2a180e');
    F.detail(0, 2.35, 1.92, 0.68, 0.68, 0.10, '#ffe280', 0.38); // Sacred Golden Mirror (神鏡)
    F.detail(0, 1.48, 2.38, 1.85, 0.72, 0.58, '#54321c'); // Offertory box (大賽銭箱)
    for (let sb = -0.75; sb <= 0.76; sb += 0.25) F.detail(sb, 1.88, 2.38, 0.06, 0.08, 0.54, '#341e12');
    for (const x of [-3.65, -1.96, 1.96, 3.65]) {
      F.detail(x, 2.64, 2.62, 0.32, 3.24, 0.16, verm);
      F.detail(x, 2.64, -2.62, 0.32, 3.24, 0.16, verm);
    }
    buildKumikoShoji(F, 0, 2.75, 2.64, 3.42, 1.75, 0, verm, '#ffd680', 0.34, 0.18);
    buildCarvedRanma(F, 0, 3.88, 2.64, 3.55, 0.38, 0, timber);
    for (const side of [-1, 1]) {
      buildKumikoShoji(F, side * 3.70, 2.64, 0, 2.75, 1.62, side * Math.PI * 0.5, verm, '#ffd27a', 0.30, 0.20);
      buildCarvedRanma(F, side * 3.70, 3.78, 0, 2.85, 0.36, side * Math.PI * 0.5, timber);
    }

    // Monumental 0.14m ULTRA-FINE Silk-Smooth Verdigris-Copper Curved Snow Roof (~15,500 microBoxes!)
    const roof = buildMasterSnowRoof(F, 4.32, 3.85, 2.72, {
      form: 'irimoya', rise: 3.15, eaveX: 1.85, eaveZ: 1.75, upturn: 0.78, cellSize: 0.10, maxCells: 144,
      tileDark: copperDk, tileRib: copperMd, tileCap: copperHi,
      woodCol: timber, rafterCol: timber, bracketCol: verm,
      goldCaps: true, shachihoko: false, icicles: true, snowCover: true, snowMode: 'copperDrift', hipRibs: true
    });
    // Flanking Lower Verdigris-Copper Side Shrine Wings (翼廊 — Nano Banana Image 2 Bottom-Left!)
    for (const side of [-1, 1]) {
      const wf = A.makeFrame(...F.pt(side * 4.95, 0.0, -0.35), yaw, 1.0);
      F.detail(side * 4.95, 1.75, -0.35, 2.25, 2.25, 2.85, plaster, 0, 0, NO_BOTTOM);
      buildKumikoShoji(F, side * 4.95, 1.75, 1.10, 1.65, 1.35, 0, verm, '#ffd480', 0.32, 0.22);
      buildMasterSnowRoof(wf, 2.95, 1.25, 1.55, {
        form: 'kirizuma', rise: 1.35, eaveX: 0.72, eaveZ: 0.72, upturn: 0.35, cellSize: 0.18, maxCells: 36,
        tileDark: copperDk, tileRib: copperMd, tileCap: copperHi,
        woodCol: timber, rafterCol: timber, bracketCol: verm,
        goldCaps: true, shachihoko: false, icicles: false, snowCover: true, snowMode: 'copperDrift', hipRibs: false
      });
    }
    // Sacred Shrine Golden Katsuogi (鰹木) & Crossed Chigi (千木)
    for (let k = -3; k <= 3; k++) {
      F.detail(k * 0.68, roof.topY - 0.18, 0, 0.24, 0.30, 1.05, gold, 0.26);
    }
    for (const sx of [-1, 1]) {
      F.box(sx * 2.28, roof.topY + 0.32, 0, 0.18, 1.68, 0.18, gold, 0.28, 0, 0, sx * 0.45);
      F.box(sx * 2.28, roof.topY + 0.32, 0, 0.18, 1.68, 0.18, gold, 0.28, 0, 0, -sx * 0.45);
    }

    // Grand Vermilion Myojin Torii Gate + Glowing Yukimi Stone Lanterns
    for (const sx of [-1.96, 1.96]) {
      F.detail(sx, 0.40, 4.68, 0.56, 0.80, 0.56, '#2a2e36');
      F.detail(sx, 2.52, 4.68, 0.42, 4.75, 0.42, verm);
    }
    F.detail(0, 4.22, 4.68, 5.15, 0.34, 0.38, verm);
    F.detail(0, 4.84, 4.68, 6.00, 0.40, 0.54, verm);
    F.detail(0, 5.16, 4.68, 6.45, 0.24, 0.60, '#22262e');
    F.detail(0, 5.36, 4.68, 6.05, 0.18, 0.50, snow);
    F.detail(0, 4.54, 4.88, 0.66, 0.78, 0.10, gold, 0.28);
    for (const sx of [-3.10, 3.10]) {
      F.detail(sx, 0.98, 4.85, 0.74, 1.38, 0.74, '#8d929c');
      F.detail(sx, 1.92, 4.85, 0.54, 0.54, 0.54, '#ffd270', 0.38);
      F.detail(sx, 2.36, 4.85, 0.96, 0.22, 0.96, '#7d838e');
      F.detail(sx, 2.52, 4.85, 0.86, 0.14, 0.86, snow);
    }
    F.light(0, 2.8, 4.2, 1.0, 0.72, 0.34, 15.0, true, 0, 0.36);
    F.collider(4.8, 5.4, 0.45);
    return { x: cx, y: baseY, z: cz, hw: 4.8, hd: 5.4, kind: 'snow_copper_shrine' };
  }

  // =========================================================================
  // 6. CANAL PALACE 1: GINZAN GRAND 4F+5F BELVEDERE RYOKAN (~10,000+ microBoxes EACH!)
  // =========================================================================
  function buildMasterGinzanRyokan(cx, baseY, cz, yaw = 0, stories = 4) {
    const F = A.makeFrame(cx, baseY, cz, yaw, 1.0);
    const hw = 4.05, hd = 3.50, fh = 2.52;
    const wood = '#321b0f', timber = '#4c2c18', plaster = '#f2e8d5', plasterWarm = '#e8dbc2';
    const verm = '#b82c22', gold = '#e2b544', snow = '#f4f8ff', tatami = '#b8a86a';

    buildAshlarPlinth(F, hw, hd, 0.68, true, 0.38);
    for (let s = 0; s < 3; s++) {
      F.detail(0, 0.14 + s * 0.18, hd + 0.94 - s * 0.28, 3.0, 0.20, 0.34, s % 2 ? '#989fa9' : '#858c97', 0, 0, NO_BOTTOM);
    }

    let y = 0.68;
    for (let f = 0; f < stories; f++) {
      const isGround = f === 0;
      const isTop = f === stories - 1;
      const wallCol = isGround ? '#422616' : (f % 2 === 1 ? plaster : plasterWarm);

      if (isGround) {
        F.detail(0, y + fh * 0.5, -0.40, hw * 2 - 0.12, fh, hd * 2 - 0.80, wallCol, 0, 0, NO_BOTTOM);
        F.detail(0, y + 0.08, hd - 0.38, 2.95, 0.12, 0.82, tatami, 0, 0, NO_BOTTOM);
        F.detail(0, y + 0.54, hd - 0.60, 1.75, 0.44, 0.44, '#6b4226');
        F.detail(-0.45, y + 0.80, hd - 0.58, 0.36, 0.15, 0.36, '#ff6822', 0.38);
        F.detail( 0.52, y + 0.98, hd - 0.56, 0.28, 0.44, 0.28, '#ffd27a', 0.36);

        for (const side of [-1, 1]) {
          F.detail(side * 2.72, y + fh * 0.5, hd - 0.38, 2.66, fh, 0.80, '#52301b', 0, 0, NO_BOTTOM);
          buildKumikoShoji(F, side * 2.72, y + 1.26, hd + 0.04, 1.76, 1.44, 0, wood, '#ffd27c', 0.32, 0.22);
          for (let lx = -0.86; lx <= 0.87; lx += 0.13) {
            F.detail(side * 2.72 + lx, y + 1.26, hd + 0.12, 0.038, 1.50, 0.042, wood);
          }
        }
        buildKumikoShoji(F, 0, y + 1.20, hd - 0.76, 2.48, 2.04, 0, wood, '#ffda8e', 0.34, 0.22);
        A.buildNoren(F, 0, y + 2.06, hd + 0.18, 2.48, 0.82, '#223658', 5);
        F.detail(0, y + 2.38, hd + 0.28, 1.62, 0.40, 0.10, '#2a1a10');
        F.detail(0, y + 2.38, hd + 0.35, 1.42, 0.26, 0.04, gold, 0.26);

        // Sweeping 21-segment Silk-Smooth Karahafu Entrance Porch Roof
        for (let k = -10; k <= 10; k++) {
          const u = k / 10;
          const archY = Math.cos(u * Math.PI * 0.5) * 0.54;
          const px = k * 0.185;
          F.detail(px, y + fh + 0.06 + archY, hd + 0.58, 0.21, 0.16, 1.44, '#242c39');
          F.detail(px, y + fh + 0.22 + archY, hd + 0.58, 0.22, 0.16, 1.36, snow);
        }
        F.detail(0, y + fh + 0.56, hd + 1.26, 0.44, 0.36, 0.14, gold, 0.24);
        for (const sx of [-1.52, 1.52]) {
          F.detail(sx, y + fh * 0.5, hd + 0.94, 0.20, fh, 0.20, verm);
          F.detail(sx, y + 0.18, hd + 0.94, 0.32, 0.34, 0.32, '#7e8490');
          buildSculptedLantern(F, sx, y + fh - 0.46, hd + 1.04, 0.16, 0.38, '#ff9842', 0.34);
        }
        for (const gx of [-3.50, 3.50]) {
          F.detail(gx, y + 0.22, hd + 1.08, 0.40, 0.44, 0.40, '#23262e');
          F.detail(gx, y + 1.62, hd + 1.08, 0.13, 2.56, 0.13, '#1f2229');
          F.detail(gx, y + 3.04, hd + 1.08, 0.42, 0.46, 0.42, '#ffdb84', 0.38);
          F.detail(gx, y + 3.36, hd + 1.08, 0.52, 0.13, 0.52, '#23262e');
          F.detail(gx, y + 3.48, hd + 1.08, 0.36, 0.10, 0.36, snow);
        }
      } else {
        F.detail(0, y + fh * 0.5, 0, hw * 2, fh, hd * 2, wallCol, 0, 0, NO_BOTTOM);
        F.detail(0, y + fh - 0.09, 0, hw * 2 + 0.18, 0.18, hd * 2 + 0.18, wood);
        F.detail(0, y + 0.09, 0, hw * 2 + 0.16, 0.16, hd * 2 + 0.16, timber);
        for (let x = -hw; x <= hw + 0.05; x += 1.35) {
          F.detail(x, y + fh * 0.5, hd + 0.04, 0.17, fh, 0.11, wood);
          F.detail(x, y + fh * 0.5, -hd - 0.04, 0.17, fh, 0.11, wood);
        }
        buildMasterBalcony(F, y + 0.06, hw, hd, 0.86, verm, wood, true, 0.30);
        // Nano Banana Image 1 Left: Sweeping curved snow roof skirt (裳階) encircling EVERY upper floor!
        for (const sz of [-1, 1]) {
          for (let sk = 0; sk < 3; sk++) {
            const sy = y + fh - 0.14 + sk * 0.10;
            const sd = hd + 1.18 - sk * 0.26;
            F.detail(0, sy, sz * sd, hw * 2 + 2.25 - sk * 0.25, 0.10, 0.34, '#232b38');
            F.detail(0, sy + 0.09, sz * sd, hw * 2 + 2.18 - sk * 0.25, 0.10, 0.32, snow);
          }
        }
        for (const sx of [-1, 1]) {
          for (let sk = 0; sk < 3; sk++) {
            const sy = y + fh - 0.14 + sk * 0.10;
            const sw = hw + 1.12 - sk * 0.24;
            F.detail(sx * sw, sy, 0, 0.34, 0.10, hd * 2 + 1.95 - sk * 0.25, '#232b38');
            F.detail(sx * sw, sy + 0.09, 0, 0.32, 0.10, hd * 2 + 1.88 - sk * 0.25, snow);
          }
        }
        if (f === 1) {
          // Projecting central 2F Karahafu moon-viewing vermilion pavilion (Nano Banana Image 1 Left!)
          F.detail(0, y + 1.15, hd + 1.05, 2.65, 2.05, 0.92, verm);
          buildKumikoShoji(F, 0, y + 1.18, hd + 1.54, 1.95, 1.24, 0, wood, '#ffda88', 0.36, 0.20);
          for (let k = -7; k <= 7; k++) {
            const u = k / 7, ay = Math.cos(u * Math.PI * 0.5) * 0.42;
            F.detail(k * 0.22, y + 2.24 + ay, hd + 1.18, 0.24, 0.12, 1.22, '#232b38');
            F.detail(k * 0.22, y + 2.35 + ay, hd + 1.18, 0.25, 0.12, 1.16, snow);
          }
        }

        if (f === 2) {
          buildKumikoShoji(F, -2.38, y + 1.24, hd + 0.04, 2.34, 1.38, 0, wood, '#ffd27c', 0.33, 0.22);
          buildKumikoShoji(F,  2.38, y + 1.24, hd + 0.04, 2.34, 1.38, 0, wood, '#ffd27c', 0.33, 0.22);
          for (let a = 0; a < 16; a++) {
            const ang = (a / 16) * Math.PI * 2;
            F.detail(Math.cos(ang) * 0.60, y + 1.32 + Math.sin(ang) * 0.60, hd + 0.08, 0.16, 0.16, 0.12, wood);
          }
          F.detail(0, y + 1.32, hd + 0.06, 1.06, 1.06, 0.07, '#ffd680', 0.35);
          F.detail(0, y + 1.32, hd + 0.12, 0.05, 1.04, 0.04, wood);
          F.detail(0, y + 1.32, hd + 0.12, 1.04, 0.05, 0.04, wood);
        } else {
          buildKumikoShoji(F, -1.98, y + 1.24, hd + 0.04, 3.06, 1.38, 0, wood, '#ffd27c', 0.33, 0.22);
          buildKumikoShoji(F,  1.98, y + 1.24, hd + 0.04, 3.06, 1.38, 0, wood, '#ffd27c', 0.33, 0.22);
        }
        buildCarvedRanma(F, 0, y + fh - 0.34, hd + 0.05, hw * 1.65, 0.28, 0, wood);

        if (isTop) {
          F.detail(0, y + fh - 0.36, hd + 0.11, 2.15, 0.42, 0.08, verm);
          F.detail(0, y + fh - 0.36, hd + 0.16, 1.25, 0.24, 0.05, gold, 0.24);
        }
        for (const lx of [-hw - 0.24, -1.98, 1.98, hw + 0.24]) {
          buildSculptedLantern(F, lx, y + fh - 0.38, hd + 0.68, 0.14, 0.32, '#ff9842', 0.32);
        }
      }

      for (const side of [-1, 1]) {
        for (let z = -hd; z <= hd + 0.05; z += 1.75) {
          F.detail(side * (hw + 0.04), y + fh * 0.5, z, 0.11, fh, 0.17, wood);
        }
        buildKumikoShoji(F, side * (hw + 0.04), y + 1.26, -1.38, 1.78, 1.32, side * Math.PI * 0.5, wood, '#ffd07c', 0.30, 0.24);
        buildKumikoShoji(F, side * (hw + 0.04), y + 1.26,  1.38, 1.78, 1.32, side * Math.PI * 0.5, wood, '#ffd07c', 0.30, 0.24);
      }
      buildKumikoShoji(F, -1.92, y + 1.26, -hd - 0.04, 2.76, 1.32, Math.PI, wood, '#ffd07c', 0.28, 0.26);
      buildKumikoShoji(F,  1.92, y + 1.26, -hd - 0.04, 2.76, 1.32, Math.PI, wood, '#ffd07c', 0.28, 0.26);

      y += fh;
    }

    // 0.20m SILK-SMOOTH CURVED SNOW-QUILT MAIN ROOF (~6,200 microBoxes!)
    const mainRoof = buildMasterSnowRoof(F, y + 0.14, hw, hd, {
      form: 'irimoya', rise: 2.75, eaveX: 1.62, eaveZ: 1.54, upturn: 0.66, cellSize: 0.15, maxCells: 96,
      tileDark: '#232b38', tileRib: '#38465c', tileCap: '#50617a',
      woodCol: wood, rafterCol: timber, bracketCol: verm,
      goldCaps: true, shachihoko: true, icicles: true, snowCover: true, hipRibs: true
    });

    // Towering Verdigris-Copper 5F Crown Belvedere Watchtower (振鷺閣スタイル!)
    // Sculpted Front Chidori-Hafu Gable Dormer on Main Snow Roof (Nano Banana Image 1 Left!)
    for (let g = 0; g < 6; g++) {
      const gw = 2.15 - g * 0.34, gy = y + 0.95 + g * 0.28;
      F.detail(0, gy, hd + 0.35, gw * 2, 0.28, 0.26, plaster);
      F.detail(0, gy + 0.18, hd + 0.42, gw * 2 + 0.48, 0.14, 0.52, '#232b38');
      F.detail(0, gy + 0.30, hd + 0.42, gw * 2 + 0.42, 0.13, 0.48, snow);
    }
    F.detail(0, y + 2.75, hd + 0.52, 0.42, 0.34, 0.14, gold, 0.24);
    // Tapered Verdigris-Copper Pedestal lifting the 5F Belvedere Watchtower (Nano Banana Image 1 Left!)
    const pedBase = mainRoof.topY - 1.35;
    for (let p = 0; p < 5; p++) {
      const pw = 3.25 - p * 0.16, pd = 2.75 - p * 0.14;
      F.detail(0, pedBase + p * 0.28, 0.15, pw, 0.30, pd, p % 2 ? '#23594d' : '#2d6d5f');
    }
    const cupY = pedBase + 1.32;
    F.detail(0, cupY + 0.85, 0.15, 2.80, 1.68, 2.40, plaster);
    for (const sx of [-1.38, 1.38]) for (const sz of [-1.02, 1.32]) {
      F.detail(sx, cupY + 0.85, sz, 0.18, 1.68, 0.18, verm);
    }
    buildMasterBalcony(F, cupY + 0.06, 1.40, 1.20, 0.48, verm, wood, true, 0.34);
    buildKumikoShoji(F, 0, cupY + 0.92, 1.38, 1.98, 0.96, 0, wood, '#ffda88', 0.36, 0.22);
    buildKumikoShoji(F, 0, cupY + 0.92, -1.08, 1.98, 0.96, Math.PI, wood, '#ffda88', 0.32, 0.22);
    for (const side of [-1, 1]) {
      buildKumikoShoji(F, side * 1.42, cupY + 0.92, 0.15, 1.58, 0.94, side * Math.PI * 0.5, wood, '#ffda88', 0.32, 0.22);
    }
    const cupFrame = A.makeFrame(...F.pt(0, cupY + 1.74, 0.15), yaw, 1.0);
    buildMasterSnowRoof(cupFrame, 0.06, 1.45, 1.25, {
      form: 'hogyo', rise: 1.52, eaveX: 0.78, eaveZ: 0.72, upturn: 0.42, cellSize: 0.18, maxCells: 48,
      tileDark: '#1f4d43', tileRib: '#2c685a', tileCap: '#408776',
      woodCol: wood, rafterCol: timber, bracketCol: verm,
      goldCaps: true, shachihoko: false, icicles: false, snowCover: true, hipRibs: true
    });

    F.light(0, 3.4, hd + 1.8, 1.0, 0.72, 0.36, 15.0, true, 0, 0.36);
    F.light(0, y - 1.0, hd + 1.4, 1.0, 0.68, 0.34, 12.5, true, 0, 0.28);
    F.collider(hw + 0.8, hd + 1.2, 0.45);
    return { x: cx, y: baseY, z: cz, hw: hw + 1.0, hd: hd + 1.3, kind: 'ginzan_four_story_ryokan' };
  }

  // =========================================================================
  // 7. CANAL PALACE 2: IMPERIAL TAISHO ROMAN PALACE HOTEL (~10,000+ microBoxes EACH!)
  // =========================================================================
  function buildMasterTaishoHotel(cx, baseY, cz, yaw = 0) {
    const F = A.makeFrame(cx, baseY, cz, yaw, 1.0);
    const hw = 4.25, hd = 3.65;
    const brickA = '#8e402d', brickB = '#783322', brickC = '#9f4c37';
    const cream = '#f5ecd9', trim = '#3c2315', stone = '#dad0bc', iron = '#21252e';
    const copperDk = '#1f4d43', copperMd = '#2d695b', copperHi = '#438a79', gold = '#e5ba48', snow = '#f4f8ff';

    buildAshlarPlinth(F, hw, hd, 0.68, true, 0.38);
    for (let s = 0; s < 3; s++) {
      F.detail(0, 0.14 + s * 0.18, hd + 0.90 - s * 0.26, 2.9, 0.20, 0.32, s % 2 ? '#a2a7b0' : '#8e949f', 0, 0, NO_BOTTOM);
    }

    // 1F Grand Red Brick with dense individual brick relief on ALL 4 sides & carved ivory quoins
    F.detail(0, 2.14, 0, hw * 2, 2.94, hd * 2, brickA, 0, 0, NO_BOTTOM);
    for (let r = 0; r < 8; r++) {
      const by = 0.84 + r * 0.33;
      for (let c = 0; c < 14; c++) {
        const bx = lerp(-hw + 0.38, hw - 0.38, c / 13) + (r % 2 ? 0.12 : -0.12);
        if (Math.abs(bx) < 1.38 || (Math.abs(bx) > 1.92 && Math.abs(bx) < 3.60)) continue;
        F.detail(bx, by, hd + 0.04, 0.44, 0.24, 0.06, (r + c) % 2 ? brickB : brickC, 0, 0, NO_BACK);
        F.detail(bx, by, -hd - 0.04, 0.44, 0.24, 0.06, (r + c) % 2 ? brickB : brickC, 0, 0, NO_BACK);
      }
      for (const side of [-1, 1]) {
        for (let k = 0; k < 11; k++) {
          const bz = lerp(-hd + 0.42, hd - 0.42, k / 10);
          if (Math.abs(Math.abs(bz) - 1.28) < 0.82) continue;
          F.detail(side * (hw + 0.04), by, bz, 0.06, 0.24, 0.44, (r + k) % 2 ? brickB : brickC, 0, 0, NO_BACK);
        }
      }
    }
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      for (let q = 0; q < 7; q++) {
        const wide = q % 2 === 0;
        F.detail(sx * (hw + 0.04), 0.86 + q * 0.40, sz * (hd + 0.04),
          wide ? 0.52 : 0.34, 0.34, wide ? 0.34 : 0.52, q % 2 ? stone : '#cac0ac');
      }
    }
    F.detail(0, 3.62, 0, hw * 2 + 0.46, 0.26, hd * 2 + 0.46, stone);
    F.detail(0, 3.78, 0, hw * 2 + 0.48, 0.10, hd * 2 + 0.48, snow);

    buildMasterStainedGlass(F, 0, 2.12, hd + 0.05, 2.34, 2.38, 0);
    buildMasterStainedGlass(F, -2.78, 2.12, hd + 0.05, 1.52, 1.48, 0);
    buildMasterStainedGlass(F,  2.78, 2.12, hd + 0.05, 1.52, 1.48, 0);
    for (const sx of [-1.52, 1.52]) {
      F.detail(sx, 0.84, hd + 0.76, 0.46, 0.32, 0.46, stone);
      F.detail(sx, 2.14, hd + 0.76, 0.28, 2.62, 0.28, stone);
      F.detail(sx, 3.42, hd + 0.76, 0.44, 0.22, 0.44, stone);
      F.detail(sx, 2.62, hd + 1.04, 0.34, 0.36, 0.34, '#ffdc86', 0.36);
      F.detail(sx, 2.86, hd + 1.04, 0.42, 0.09, 0.42, iron);
    }
    F.detail(0, 3.60, hd + 0.46, 3.65, 0.30, 0.94, stone);
    F.detail(0, 3.79, hd + 0.46, 3.68, 0.12, 0.96, snow);

    // 2F & 3F Cream Half-Timbering + Projecting Bay Window Tower
    F.detail(0, 6.20, 0, hw * 2, 4.92, hd * 2, cream, 0, 0, NO_BOTTOM);
    for (let x = -hw; x <= hw + 0.05; x += 1.42) {
      F.detail(x, 6.20, hd + 0.04, 0.17, 4.92, 0.09, trim);
      F.detail(x, 6.20, -hd - 0.04, 0.17, 4.92, 0.09, trim);
    }
    for (const ty of [3.88, 6.18, 8.56]) {
      F.detail(0, ty, 0, hw * 2 + 0.22, 0.20, hd * 2 + 0.22, trim);
    }
    F.detail(0, 6.04, hd + 0.50, 3.30, 4.48, 1.00, cream);
    for (const sx of [-1.62, 1.62]) F.detail(sx, 6.04, hd + 0.98, 0.18, 4.48, 0.12, trim);
    F.detail(0, 6.06, hd + 1.00, 3.36, 0.18, 0.10, trim);
    buildMasterStainedGlass(F, 0, 4.94, hd + 1.02, 2.18, 1.56, 0);
    buildMasterStainedGlass(F, 0, 7.18, hd + 1.02, 2.18, 1.52, 0);
    for (const side of [-1, 1]) {
      buildMasterStainedGlass(F, side * 1.66, 4.94, hd + 0.50, 0.68, 1.44, side * Math.PI * 0.5);
      buildMasterStainedGlass(F, side * 1.66, 7.18, hd + 0.50, 0.68, 1.40, side * Math.PI * 0.5);
    }
    for (let c = 0; c < 4; c++) {
      const cw = 3.65 - c * 0.38, cd = 1.22 - c * 0.16;
      F.detail(0, 8.36 + c * 0.16, hd + 0.56 - c * 0.06, cw, 0.18, cd, copperMd);
      if (c === 3) F.detail(0, 8.54 + c * 0.16, hd + 0.56 - c * 0.06, cw, 0.14, cd, snow);
    }

    for (const fy of [4.96, 7.20]) {
      buildMasterStainedGlass(F, -2.78, fy, hd + 0.05, 1.50, 1.42, 0);
      buildMasterStainedGlass(F,  2.78, fy, hd + 0.05, 1.50, 1.42, 0);
      for (const sx of [-2.78, 2.78]) {
        F.detail(sx, fy - 0.78, hd + 0.42, 1.92, 0.12, 0.78, stone);
        F.detail(sx, fy - 0.16, hd + 0.76, 1.92, 0.08, 0.08, iron);
        F.detail(sx, fy - 0.07, hd + 0.76, 1.94, 0.09, 0.10, snow);
        for (let b = -0.84; b <= 0.85; b += 0.18) F.detail(sx + b, fy - 0.46, hd + 0.76, 0.042, 0.58, 0.042, iron);
      }
      buildMasterStainedGlass(F, -2.15, fy, -hd - 0.05, 1.68, 1.36, Math.PI);
      buildMasterStainedGlass(F,  2.15, fy, -hd - 0.05, 1.68, 1.36, Math.PI);
    }
    for (const side of [-1, 1]) {
      for (const fy of [2.12, 4.96, 7.20]) {
        buildMasterStainedGlass(F, side * (hw + 0.05), fy, -1.28, 1.50, 1.38, side * Math.PI * 0.5);
        buildMasterStainedGlass(F, side * (hw + 0.05), fy,  1.28, 1.50, 1.38, side * Math.PI * 0.5);
      }
    }

    // Nano Banana Image 1 Right: Exposed Verdigris-Copper Mansard Sides + Thick Snow Crown!
    buildMasterSnowRoof(F, 8.70, hw, hd, {
      form: 'irimoya', rise: 2.85, eaveX: 1.48, eaveZ: 1.40, upturn: 0.44, cellSize: 0.14, maxCells: 104,
      tileDark: copperDk, tileRib: copperMd, tileCap: copperHi,
      woodCol: trim, rafterCol: trim, bracketCol: stone,
      goldCaps: true, shachihoko: false, icicles: true, snowCover: true, snowMode: 'mansard', hipRibs: true
    });
    // 3 Ornate Copper Dormer Gables (Grand Central Arched Dormer + Twin Side Dormers — Nano Banana Image 1 Right!)
    F.detail(0, 9.85, hd - 0.18, 2.35, 1.65, 1.35, cream);
    buildMasterStainedGlass(F, 0, 9.82, hd + 0.52, 1.65, 1.15, 0);
    for (let g = 0; g < 5; g++) {
      const gw = 1.45 - g * 0.26, gy = 10.72 + g * 0.22;
      F.detail(0, gy, hd - 0.14, gw * 2, 0.22, 1.48, copperMd);
      F.detail(0, gy + 0.14, hd - 0.14, gw * 2 - 0.08, 0.12, 1.42, snow);
    }
    for (const dx of [-2.85, 2.85]) {
      F.detail(dx, 9.65, hd - 0.25, 1.42, 1.24, 1.18, cream);
      buildMasterStainedGlass(F, dx, 9.65, hd + 0.36, 0.90, 0.80, 0);
      F.detail(dx, 10.35, hd - 0.22, 1.66, 0.18, 1.38, copperMd);
      F.detail(dx, 10.50, hd - 0.22, 1.56, 0.14, 1.30, snow);
    }

    // Soaring 4-Face Imperial Clock Tower + 0.18m Silk-Smooth Copper Spire!
    F.detail(0, 10.78, 0, 2.75, 3.68, 2.75, cream);
    for (const sx of [-1.36, 1.36]) for (const sz of [-1.36, 1.36]) {
      F.detail(sx, 10.78, sz, 0.22, 3.68, 0.22, trim);
    }
    F.detail(0, 12.64, 0, 3.12, 0.26, 3.12, stone);
    for (const dir of [0, Math.PI * 0.5, Math.PI, -Math.PI * 0.5]) {
      const nx = Math.sin(dir), nz = Math.cos(dir);
      const rx = Math.cos(dir), rz = -Math.sin(dir);
      const side = Math.abs(nx) > 0.5;
      F.detail(nx * 1.40, 10.98, nz * 1.40, side ? 0.08 : 1.66, 1.66, side ? 1.66 : 0.08, gold, 0.22);
      F.detail(nx * 1.45, 10.98, nz * 1.45, side ? 0.04 : 1.36, 1.36, side ? 1.36 : 0.04, '#fff4cf', 0.36, 0, NO_BACK);
      for (let h = 0; h < 12; h++) {
        const a = (h / 12) * Math.PI * 2;
        const hx = Math.cos(a) * 0.54, hy = Math.sin(a) * 0.54;
        F.detail(nx * 1.49 + rx * hx, 10.98 + hy, nz * 1.49 + rz * hx, 0.06, 0.06, 0.06, iron);
      }
      F.detail(nx * 1.50, 11.15, nz * 1.50, side ? 0.04 : 0.08, 0.48, side ? 0.08 : 0.04, iron);
      F.detail(nx * 1.52 + rx * 0.20, 10.98, nz * 1.52 + rz * 0.20, side ? 0.04 : 0.40, 0.08, side ? 0.40 : 0.04, iron);
    }
    const towerFrame = A.makeFrame(...F.pt(0, 12.78, 0), yaw, 1.0);
    buildMasterSnowRoof(towerFrame, 0.06, 1.48, 1.48, {
      form: 'hogyo', rise: 2.35, eaveX: 0.68, eaveZ: 0.68, upturn: 0.42, cellSize: 0.18, maxCells: 48,
      tileDark: copperDk, tileRib: copperMd, tileCap: copperHi,
      woodCol: trim, rafterCol: trim, bracketCol: stone,
      goldCaps: true, shachihoko: false, icicles: false, snowCover: true, hipRibs: true
    });
    F.detail(0, 16.00, 0, 0.14, 1.90, 0.14, gold, 0.24);
    F.detail(0.36, 16.72, 0, 0.72, 0.22, 0.06, gold, 0.28);

    F.light(0, 3.2, hd + 1.8, 1.0, 0.76, 0.40, 15.0, true, 0, 0.36);
    F.light(0, 11.0, 1.8, 1.0, 0.84, 0.45, 12.0, true, 0, 0.28);
    F.collider(hw + 0.6, hd + 1.1, 0.45);
    return { x: cx, y: baseY, z: cz, hw: hw + 0.8, hd: hd + 1.1, kind: 'taisho_retro_hotel' };
  }

  // =========================================================================
  // 8. GRAND SNOW FLAT ONSEN INN (~8,000+ microBoxes EACH!)
  // =========================================================================
  function buildMasterSnowFlatOnsenInn(cx, baseY, cz, yaw = 0) {
    const F = A.makeFrame(cx, baseY, cz, yaw, 1.0);
    const hw = 5.2, hd = 3.7, wallH = 3.28, y0 = 0.88;
    const wood = '#3f2414', dark = '#2b170c', plaster = '#f2e8d4', snow = '#f4f8ff', gold = '#e2b544';

    buildAshlarPlinth(F, hw, hd, y0, true, 0.38);
    for (let s = 0; s < 4; s++) {
      F.detail(0, 0.16 + s * 0.21, hd + 1.65 - s * 0.38, 3.6, 0.22, 0.42, s % 2 ? '#9ca2ae' : '#858b98', 0, 0, NO_BOTTOM);
    }
    F.detail(0, y0 + wallH * 0.5, 0, hw * 2, wallH, hd * 2, '#54321d', 0, 0, NO_BOTTOM);
    F.detail(0, y0 + wallH * 0.74, 0, hw * 2 + 0.04, wallH * 0.48, hd * 2 + 0.04, plaster, 0, 0, NO_BOTTOM);
    for (let x = -hw; x <= hw + 0.05; x += 1.73) {
      F.detail(x, y0 + wallH * 0.5, hd + 0.04, 0.18, wallH, 0.12, dark);
      F.detail(x, y0 + wallH * 0.5, -hd - 0.04, 0.18, wallH, 0.12, dark);
    }
    buildKumikoShoji(F, 0, y0 + 1.38, hd + 0.05, 4.15, 2.42, 0, dark, '#ffd888', 0.34, 0.22);
    buildCarvedRanma(F, 0, y0 + 2.86, hd + 0.06, 4.20, 0.32, 0, dark);
    A.buildNoren(F, 0, y0 + 2.58, hd + 0.26, 4.00, 0.90, '#9a2c28', 6);
    for (const sx of [-3.65, 3.65]) {
      F.detail(sx, y0 + 0.08, hd + 0.62, 2.75, 0.16, 1.24, '#7a4e2c', 0, 0, NO_BOTTOM);
      F.detail(sx, y0 + 0.72, hd + 1.18, 2.75, 0.09, 0.11, wood);
      F.detail(sx, y0 + 0.81, hd + 1.18, 2.78, 0.08, 0.13, snow);
      for (let bx = -1.2; bx <= 1.21; bx += 0.30) F.detail(sx + bx, y0 + 0.40, hd + 1.18, 0.058, 0.56, 0.058, wood);
      buildKumikoShoji(F, sx, y0 + 1.58, hd + 0.05, 2.15, 1.55, 0, dark, '#ffd27c', 0.32, 0.22);
      buildSculptedLantern(F, sx, y0 + 2.48, hd + 0.84, 0.15, 0.36, '#ff9842', 0.32);
    }
    for (const sx of [-2.28, 2.28]) {
      F.detail(sx, y0 + 0.46, hd + 0.86, 0.42, 0.88, 0.42, dark);
      F.detail(sx, y0 + 0.58, hd + 0.86, 0.46, 0.54, 0.46, '#ffd274', 0.36);
      F.detail(sx, y0 + 0.94, hd + 0.86, 0.58, 0.12, 0.58, dark);
      F.detail(sx, y0 + 1.04, hd + 0.86, 0.50, 0.10, 0.50, snow);
    }
    for (const side of [-1, 1]) {
      buildKumikoShoji(F, side * (hw + 0.05), y0 + 1.58, -1.35, 2.15, 1.48, side * Math.PI * 0.5, dark, '#ffd07c', 0.30, 0.24);
      buildKumikoShoji(F, side * (hw + 0.05), y0 + 1.58,  1.35, 2.15, 1.48, side * Math.PI * 0.5, dark, '#ffd07c', 0.30, 0.24);
    }
    buildKumikoShoji(F, -2.4, y0 + 1.58, -hd - 0.05, 3.2, 1.48, Math.PI, dark, '#ffd07c', 0.28, 0.26);
    buildKumikoShoji(F,  2.4, y0 + 1.58, -hd - 0.05, 3.2, 1.48, Math.PI, dark, '#ffd07c', 0.28, 0.26);

    buildMasterSnowRoof(F, y0 + wallH + 0.14, hw, hd, {
      form: 'irimoya', rise: 3.05, eaveX: 1.55, eaveZ: 1.45, upturn: 0.62, cellSize: 0.22, maxCells: 72,
      tileDark: '#232c38', tileRib: '#38465c', tileCap: '#50617a',
      woodCol: dark, rafterCol: wood, bracketCol: '#9c2c24',
      goldCaps: true, shachihoko: true, icicles: true, snowCover: true, hipRibs: true
    });
    for (let i = 0; i < 6; i++) {
      const gw = 2.6 - i * 0.42, gy = y0 + wallH + 0.52 + i * 0.26;
      F.detail(0, gy, hd + 0.34, gw * 2, 0.26, 0.26, plaster);
      F.detail(0, gy + 0.18, hd + 0.42, gw * 2 + 0.48, 0.14, 0.48, '#232c38');
      F.detail(0, gy + 0.30, hd + 0.42, gw * 2 + 0.42, 0.13, 0.44, snow);
    }
    F.detail(0, y0 + wallH + 2.28, hd + 0.54, 0.42, 0.34, 0.14, gold, 0.24);

    F.light(0, y0 + 1.8, hd + 1.8, 1.0, 0.74, 0.38, 14.0, true, 0, 0.36);
    F.collider(hw + 1.0, hd + 1.6, 0.45);
    return { x: cx, y: baseY, z: cz, hw: hw + 1.0, hd: hd + 1.6, kind: 'snow_flat_onsen_inn' };
  }

  // =========================================================================
  // 9. ORGANIC VOLUMETRIC WINTER FLORA
  // =========================================================================
  function buildMasterSnowCedar(cx, baseY, cz, height = 9.0, seed = 1) {
    const F = A.makeFrame(cx, baseY, cz, (hash3(seed, 3, 7) - 0.5) * Math.PI * 2, 1.0);
    const barkA = '#4a2f1e', barkB = '#3b2416';
    const greens = ['#1a463a', '#235849', '#163b31', '#286251'];
    const snowA = '#f4f8ff', snowB = '#e2ecf9';

    for (let r = 0; r < 4; r++) {
      const a = r * Math.PI * 0.5 + (seed % 5) * 0.28;
      F.detail(Math.cos(a) * 0.48, 0.24, Math.sin(a) * 0.48, 0.36, 0.48, 0.36, barkB);
    }
    for (let s = 0; s < 5; s++) {
      const t = s / 5;
      const w = lerp(0.76, 0.26, t);
      const sy = (height * 0.84) / 5;
      F.detail(0, (s + 0.5) * sy, 0, w, sy + 0.08, w, s % 2 ? barkA : barkB);
    }
    const startY = Math.max(1.55, height * 0.20);
    const tiers = clamp(Math.round((height - startY) / 0.88), 6, 9);
    for (let i = 0; i < tiers; i++) {
      const t = i / Math.max(1, tiers - 1);
      const y = lerp(startY, height - 0.65, t);
      const baseR = lerp(2.75, 0.55, Math.pow(t, 0.88));
      const branches = i < tiers - 2 ? 6 : 4;
      const rotOff = i * 0.58 + (seed % 7) * 0.35;
      F.detail(0, y + 0.08, 0, baseR * 0.95, 0.62, baseR * 0.95, greens[(seed + i) % 4]);
      for (let b = 0; b < branches; b++) {
        const ang = rotOff + (b / branches) * Math.PI * 2 + (hash3(seed, i, b) - 0.5) * 0.28;
        const dist = baseR * (0.58 + hash3(seed + 11, i, b) * 0.34);
        const bx = Math.cos(ang) * dist, bz = Math.sin(ang) * dist;
        const droop = -0.18 * (1 - t * 0.5);
        const bw = lerp(1.22, 0.48, t), bh = lerp(0.56, 0.34, t);
        F.detail(bx, y + droop, bz, bw, bh, bw * 0.86, greens[(seed + i + b) % 4]);
        const sw = bw * 0.88;
        F.detail(bx, y + droop + bh * 0.54, bz, sw, 0.22, sw * 0.82, (i + b) % 2 === 0 ? snowA : snowB);
      }
    }
    F.detail(0, height - 0.15, 0, 0.72, 0.78, 0.72, greens[0]);
    F.detail(0, height + 0.32, 0, 0.52, 0.44, 0.52, snowA);
    F.detail(0, height + 0.62, 0, 0.28, 0.28, 0.28, snowA);
  }

  function buildMasterWinterSakura(x, y, z, seed, scale = 1.0) {
    const F = A.makeFrame(x, y, z, (hash3(seed, 13, 7) - 0.5) * Math.PI * 2, scale);
    const barkA = '#4e332c', barkB = '#3b241f';
    const pinks = ['#e695bc', '#f4b5d3', '#ffd5e9', '#ffedf6'];
    const snowTop = '#f5f9ff';

    for (let r = 0; r < 5; r++) {
      const a = r * Math.PI * 2 / 5 + (seed % 4) * 0.22;
      F.box(Math.cos(a) * 0.72, 0.22, Math.sin(a) * 0.72, 0.26, 0.24, 1.15, r % 2 ? barkA : barkB, 0, Math.PI / 2 - a, 0.24);
    }
    const trunk = [
      [0.00, 0.44, 0.00, 0.74], [0.16, 1.22, 0.06, 0.62], [0.30, 2.02, 0.10, 0.52],
      [0.20, 2.82, 0.05, 0.44], [0.06, 3.56, -0.02, 0.36], [0.00, 4.22, 0.00, 0.28]
    ];
    for (let i = 0; i < trunk.length; i++) {
      const [tx, ty, tz, tw] = trunk[i];
      F.box(tx, ty, tz, tw, 0.90, tw, i % 2 ? barkA : barkB, 0, 0, 0, i < 3 ? -0.10 : 0.08);
    }
    const addOrganicCluster = (px, py, pz, rad, idx) => {
      F.detail(px, py, pz, rad * 1.15, rad * 0.68, rad * 1.15, pinks[0], 0.12);
      for (let k = 0; k < 22; k++) {
        const phi = (k * 2.39996) + idx * 0.7 + (seed % 11) * 0.3;
        const ring = Math.sqrt((k + 0.5) / 22);
        const elev = (hash3(seed + idx * 7, k, 3) - 0.42) * rad * 0.85;
        const ox = Math.cos(phi) * rad * 0.96 * ring;
        const oz = Math.sin(phi) * rad * 0.96 * ring;
        const ps = rad * (0.32 + hash3(seed + k, idx, 9) * 0.22);
        const colIdx = elev > 0.18 ? 3 : (elev > -0.08 ? 2 : (k % 2 ? 1 : 0));
        F.detail(px + ox, py + elev, pz + oz, ps, ps * 0.74, ps, pinks[colIdx], 0.16 + colIdx * 0.03);
        if (k % 4 === 0 && elev > 0.05) {
          F.detail(px + ox, py + elev + ps * 0.42, pz + oz, ps * 0.76, 0.14, ps * 0.76, snowTop, 0.06);
        }
      }
      F.detail(px, py - rad * 0.56, pz, 0.22, 0.42, 0.22, pinks[2], 0.18);
    };
    const boughs = [
      [-2.15, 4.28,  0.58, 1.38], [ 2.18, 4.46, -0.48, 1.40],
      [-0.48, 4.58,  2.08, 1.34], [ 0.56, 4.62, -2.02, 1.32],
      [-1.58, 5.42, -1.28, 1.26], [ 1.48, 5.50,  1.24, 1.26],
      [ 0.04, 6.18,  0.02, 1.56], [-0.18, 6.96,  0.14, 1.08]
    ];
    for (let i = 0; i < boughs.length; i++) {
      const [bx, by, bz, r] = boughs[i];
      if (i < 6) {
        const ang = Math.atan2(bx, bz), len = Math.hypot(bx, bz);
        F.box(bx * 0.46, by - 0.62, bz * 0.46, 0.20, 0.18, len * 0.86, barkA, 0, ang, -0.24);
      }
      addOrganicCluster(bx, by, bz, r, i);
    }
  }

  // Universal SILK-SMOOTH 0.28m curved snow-quilt roof adapter for all 55+ village buildings!
  function buildSnowRoofAdapter(F, yBase, hw, hd, steps = 4, pal = null, snowTier = 3, opts = {}) {
    if (opts && opts.form === 'gassho') {
      return A.buildRoof(F, yBase, hw, hd, steps, pal, snowTier, opts);
    }
    const form = (opts && opts.form) || 'irimoya';
    const stepH = (opts && opts.stepH) || 0.34;
    const rise = Math.max(0.95, steps * stepH * 1.22);
    const eaveX = ((opts && opts.eaveX) || 0.95) + 0.32;
    const eaveZ = ((opts && opts.eaveZ) || 0.90) + 0.32;
    const tileDark = (pal && pal.dark) || '#242c39';
    const tileRib = (pal && pal.mid) || '#38465c';
    const tileCap = (pal && pal.light) || '#50617a';
    const r = buildMasterSnowRoof(F, yBase, hw, hd, {
      form,
      rise,
      eaveX,
      eaveZ,
      upturn: form === 'kirizuma' ? 0 : 0.48,
      cellSize: 0.28,
      maxCells: 44,
      tileDark,
      tileRib,
      tileCap,
      goldCaps: !!(opts && opts.goldCaps),
      shachihoko: !!(opts && opts.goldCaps) && steps >= 4,
      icicles: steps >= 4,
      snowCover: true,
      hipRibs: true
    });
    return r.topY;
  }

  H.MasterSnowArch = {
    buildSnowRoofAdapter,
    buildAshlarPlinth,
    buildKumikoShoji,
    buildCarvedRanma,
    buildMasterStainedGlass,
    buildSculptedLantern,
    buildMasterBalcony,
    buildMasterSnowRoof,
    buildMasterGinzanRyokan,
    buildMasterTaishoHotel,
    buildMasterSnowFlatOnsenInn,
    buildMasterSnowPagoda,
    buildMasterSnowRomon,
    buildMasterSnowCopperShrine,
    buildMasterSnowCedar,
    buildMasterWinterSakura
  };
})();
