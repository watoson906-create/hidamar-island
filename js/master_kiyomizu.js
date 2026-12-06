// Master Ultra-Fine Micro-Voxel Kiyomizu-dera Grand Temple & Walkable Stage (超微細・清水の舞台 v107)
// Double-density museum-grade monumental landmark (~24,000 - 28,000 crisp, non-coplanar microBoxes):
// - Sculptural Teri-Mukuri (照り起り) grand Irimoya roof with 180-col x 28-band ultra-fine vertical hinoki-bark wave ribs,
//   sweeping upturned hip ridges (隅棟), golden onigawara, 3-tier Mitesaki Tokyō brackets (三手先斗組),
//   3-tier radial fan rafters (扇垂木), and corner golden wind bells (金色風鐸) & paper lanterns
// - Twin Grand Chidori-hafu front gable wings with deep curved bargeboards, sculpted Gegyo (懸魚), fine gable lattices,
//   ultra-fine Kumiko Shoji, and openwork carved Ranma transoms (透かし彫り欄間)
// - Breathtaking Peek-Inside Main Inner Sanctuary (本堂大内陣): Standing Golden 11-Headed Thousand-Armed Kannon
//   (十一面千手観音風本尊) on 16-petal lotus pedestal w/ 20-ray golden halo (光背), 2 flanking Bodhisattva attendants,
//   ornate hanging golden canopy (天蓋) & 6 silk banners (幢幡), vermilion grand offertory box (大賽銭箱),
//   incense burner, stout round columns, hanging lanterns (emit 0.28..0.36) & rolled-up bamboo sudare
// - Double-density Kakezukuri timber lattice (75 pillars on 3-tier dressed granite soseki, 8 tiers of nuki + wedges,
//   double diagonal bracing, dense floor joists), 136-plank staggered Hinoki stage deck, open-baluster koran + golden giboshi
// - Doubled-detail Covered Climbing Gallery (屋根付き登り回廊) + Karahafu Gate + Otowa-no-Taki (音羽の滝)
(() => {
  'use strict';

  const H = (window.Hidamari = window.Hidamari || {});
  const { lerp, hash3 } = H.Math;
  const A = H.Arch;

  const NO_BOTTOM = 63 ^ (1 << 3);

  function buildMasterKiyomizuStage(cx, baseY, cz, yaw = 0) {
    const F = A.makeFrame(cx, baseY, cz, yaw, 1.0);

    // Rich Kyoto Kiyomizu-dera palette (strictly balanced, tasteful emit <= 0.36 -> ZERO blowout!)
    const CEDAR_COLS = ['#361f12', '#3f2516', '#482b19', '#311c10'];
    const CEDAR_DARK = '#321c10';
    const CEDAR_MID  = '#4c2f1c';
    const CEDAR_WARM = '#684228';
    const VERM       = '#b63022';
    const VERM_DARK  = '#8a2218';
    const PLANK_COLS = ['#6d4729', '#774f2f', '#634024', '#7e5534', '#6a4427'];
    const HINOKI     = ['#472e1c', '#533622', '#3d2617', '#5d3d26', '#432a1a', '#4e331f'];
    const HINOKI_TOP = '#301e12';
    const HINOKI_RIB = '#63432b';
    const PLASTER    = '#f1e9d8';
    const GOLD_MATTE = '#d6a52e';
    const GOLD_LIGHT = '#e9bf44';
    const GOLD_DARK  = '#8e6516';
    const BRONZE     = '#595040';
    const WASHI      = '#ffda88';
    const SUDARE     = '#c29e63';
    const SILK_RED   = '#b83228';
    const SILK_GOLD  = '#dcb44a';
    const STONES     = ['#757a84', '#878c96', '#6b707a', '#959aa4', '#7e838d'];
    const MOSS_STONE = ['#637064', '#6f7c6f', '#5a665b', '#767f78'];
    const WATER_COL  = '#a6d8ee';
    const FOAM_COL   = '#e2f4fc';

    // 1.38x Grand Scale Dimensions (exact footprint preserved!)
    const hw = 42.5, hd = 26.0, stageH = 26.5;

    // Ultra-fine non-coplanar Kumiko Shoji helper (0.72m muntin grid, mullions +0.08m proud -> ZERO Z-fighting!)
    const addKumikoShoji = (lx, ly, lz, w, h, rotY = 0, emit = 0.30) => {
      const c = Math.cos(rotY), s = Math.sin(rotY);
      const pt = (u, out) => [lx + u * c + out * s, lz - u * s + out * c];
      const [wx, wz] = pt(0, 0);
      F.box(wx, ly, wz, w, h, 0.12, WASHI, emit, rotY);
      const cols = Math.max(5, Math.round(w / 0.72));
      const rows = Math.max(5, Math.round(h / 0.78));
      for (let i = 0; i <= cols; i++) {
        const u = lerp(-w * 0.5, w * 0.5, i / cols);
        const [bx, bz] = pt(u, 0.09);
        const isEdge = (i === 0 || i === cols);
        F.box(bx, ly, bz, isEdge ? 0.16 : 0.065, h + 0.08, 0.09, CEDAR_DARK, 0, rotY);
      }
      for (let j = 0; j <= rows; j++) {
        const v = lerp(-h * 0.5, h * 0.5, j / rows);
        const [bx, bz] = pt(0, 0.09);
        const isEdge = (j === 0 || j === rows);
        F.box(bx, ly + v, bz, w + 0.08, isEdge ? 0.16 : 0.065, 0.09, CEDAR_DARK, 0, rotY);
      }
    };

    // Openwork Carved Ranma Transom helper (透かし彫り欄間: delicate geometric diamond + vertical fretwork!)
    const addCarvedRanma = (lx, ly, lz, w, h, rotY = 0) => {
      const c = Math.cos(rotY), s = Math.sin(rotY);
      const pt = (u, out) => [lx + u * c + out * s, lz - u * s + out * c];
      const [fx, fz] = pt(0, 0);
      F.box(fx, ly, fz, w, h, 0.08, '#23140c', 0, rotY); // Dark shadow backing behind openwork
      // Outer carved frame
      for (const sv of [-1, 1]) {
        const [bx, bz] = pt(0, 0.08);
        F.box(bx, ly + sv * (h * 0.46), bz, w + 0.06, 0.12, 0.10, CEDAR_DARK, 0, rotY);
      }
      const nBars = Math.max(6, Math.round(w / 0.46));
      for (let i = 0; i <= nBars; i++) {
        const u = lerp(-w * 0.48, w * 0.48, i / nBars);
        const [bx, bz] = pt(u, 0.08);
        F.box(bx, ly, bz, 0.06, h - 0.06, 0.08, (i % 2 === 0) ? CEDAR_WARM : GOLD_DARK, 0, rotY);
      }
      // Mid-line diamond medallions (菱格子の彫り物)
      const nMed = Math.max(3, Math.round(w / 1.10));
      for (let i = 0; i < nMed; i++) {
        const u = lerp(-w * 0.38, w * 0.38, nMed > 1 ? i / (nMed - 1) : 0.5);
        const [bx, bz] = pt(u, 0.12);
        F.box(bx, ly, bz, 0.34, 0.34, 0.08, GOLD_MATTE, 0.10, rotY);
        F.box(bx, ly, bz, 0.18, 0.18, 0.11, CEDAR_DARK, 0, rotY);
      }
    };

    // =========================================================================
    // 1. MULTI-TONE DRESSED ASHLAR REAR CLIFF ABUTMENT (22段切石積み基壇)
    // =========================================================================
    const cliffZ0 = -25.4, cliffZ1 = -4.6, cliffZC = (cliffZ0 + cliffZ1) * 0.5, cliffD = cliffZ1 - cliffZ0;
    const cliffHW = 40.0;
    F.detail(0, stageH * 0.5, cliffZC, (cliffHW - 0.22) * 2, stageH - 0.06, cliffD - 0.40, '#585d66', 0, 0, NO_BOTTOM);
    const cCourses = 22;
    const cCh = (stageH - 0.38) / cCourses;
    for (let c = 0; c < cCourses; c++) {
      const y = 0.19 + (c + 0.5) * cCh;
      const off = (c % 2) * 1.05;
      for (let x = -cliffHW + off; x < cliffHW - 0.25; x += 2.10) {
        const seg = Math.min(2.00, cliffHW - x);
        if (seg < 0.35) continue;
        const mx = x + seg * 0.5;
        const colF = STONES[Math.floor(hash3(c * 19, Math.round(mx * 10), 3) * STONES.length)];
        const colB = STONES[Math.floor(hash3(c * 23, Math.round(mx * 10), 9) * STONES.length)];
        F.detail(mx, y, cliffZ1 - 0.02, seg, cCh - 0.06, 0.34, colF);
        F.detail(mx, y, cliffZ0 + 0.02, seg, cCh - 0.06, 0.34, colB);
      }
      for (let z = cliffZ0 + off * 0.85; z < cliffZ1 - 0.25; z += 1.95) {
        const seg = Math.min(1.85, cliffZ1 - z);
        if (seg < 0.35) continue;
        const mz = z + seg * 0.5;
        for (const sx of [-1, 1]) {
          const colS = STONES[Math.floor(hash3(c * 17 + (sx > 0 ? 5 : 1), Math.round(mz * 10), 13) * STONES.length)];
          F.detail(sx * (cliffHW - 0.02), y, mz, 0.34, cCh - 0.06, seg, colS);
        }
      }
    }
    // Segmented dressed granite coping stones along the abutment crest
    for (let x = -cliffHW; x < cliffHW; x += 2.5) {
      const seg = Math.min(2.42, cliffHW - x);
      F.detail(x + seg * 0.5, stageH - 0.12, cliffZC, seg, 0.28, cliffD + 0.44, (Math.round(x) % 2) ? '#9ca1ab' : '#8f949e', 0, 0, NO_BOTTOM);
    }

    // =========================================================================
    // 2. OTOWA-NO-TAKI (音羽の滝: 倍密度の苔石垣・筧の庇・三筋の霊水・水盤・柄杓台・雪見灯籠!)
    // =========================================================================
    const ox0 = -36.5, oz0 = 10.5;
    // Fine mossy stone cliff grotto behind the 3 sacred water spouts (12 courses x 11 stones!)
    for (let c = 0; c < 12; c++) {
      const gy = 0.45 + c * 0.88;
      for (let k = -5; k <= 5; k++) {
        const col = MOSS_STONE[Math.floor(hash3(c * 13, k * 7, 29) * MOSS_STONE.length)];
        const jut = ((c + k) % 3) * 0.08;
        F.detail(ox0 - 5.2 + (c % 2) * 0.24 + jut, gy, oz0 + k * 0.94, 2.2 - c * 0.09, 0.84, 0.90, col);
      }
    }
    // Overhanging pitched Hinoki pavilion canopy (筧の庇) with exposed rafters & ridge
    for (let rt = 0; rt < 5; rt++) {
      F.detail(ox0 - 3.0 + rt * 0.16, 10.1 + rt * 0.24, oz0, 4.8 - rt * 0.72, 0.26, 10.8 - rt * 0.22, HINOKI[rt % HINOKI.length]);
    }
    F.detail(ox0 - 2.3, 11.34, oz0, 0.52, 0.30, 10.6, HINOKI_TOP);
    for (let rz = -4.8; rz <= 4.8; rz += 0.65) {
      F.detail(ox0 - 2.6, 9.88, oz0 + rz, 4.2, 0.12, 0.10, CEDAR_WARM);
    }
    for (const dz of [-4.4, 0, 4.4]) {
      F.detail(ox0 - 1.15, 5.0, oz0 + dz, 0.40, 10.0, 0.40, CEDAR_DARK);
      F.detail(ox0 - 1.15, 0.26, oz0 + dz, 0.80, 0.52, 0.80, STONES[0], 0, 0, NO_BOTTOM);
    }
    // Three distinct sacred water spouts (三筋の霊水: 延命・恋愛・学業) w/ 24-segment shimmering streams + splash mist!
    for (const dz of [-2.4, 0.0, 2.4]) {
      // Carved stone/bamboo spout (筧) + support bracket
      F.detail(ox0 - 3.6, 8.65, oz0 + dz, 2.6, 0.20, 0.32, '#6e7b4a');
      F.detail(ox0 - 3.6, 8.80, oz0 + dz, 2.5, 0.08, 0.18, WATER_COL, 0.14);
      F.detail(ox0 - 3.9, 8.35, oz0 + dz, 0.32, 0.45, 0.28, CEDAR_DARK);
      for (let s = 0; s < 24; s++) {
        const sy = 1.02 + s * 0.32;
        const arch = (23 - s) * 0.025 + Math.sin(s * 0.4) * 0.03;
        const w = 0.16 + (s % 3 === 0 ? 0.06 : 0.02);
        F.detail(ox0 - 2.32 + arch, sy, oz0 + dz, w, 0.34, w, (s % 3 === 0) ? FOAM_COL : WATER_COL, 0.18);
      }
      // Concentric splash foam rings in the catch basin
      F.detail(ox0 - 1.75, 0.94, oz0 + dz, 0.65, 0.14, 0.65, FOAM_COL, 0.22);
      F.detail(ox0 - 1.75, 0.90, oz0 + dz, 1.25, 0.08, 1.25, WATER_COL, 0.16);
    }
    // Multi-block dressed stone catch basin (水盤) & mossy rock rim
    F.detail(ox0 - 1.8, 0.44, oz0, 4.4, 0.88, 10.6, '#6a727b', 0, 0, NO_BOTTOM);
    F.detail(ox0 - 1.8, 0.86, oz0, 3.6, 0.10, 9.6, '#5898b4', 0.12, 0, NO_BOTTOM);
    for (let k = -8; k <= 8; k++) {
      F.detail(ox0 + 0.40, 0.68, oz0 + k * 0.60, 0.62, 0.56, 0.54, MOSS_STONE[Math.abs(k) % MOSS_STONE.length]);
    }
    // Wooden ladle rack (柄杓台) + 6 long-handled bamboo ladles + 2 fine stone lanterns
    F.detail(ox0 + 2.4, 1.10, oz0 + 5.6, 0.38, 2.2, 3.4, CEDAR_MID);
    F.detail(ox0 + 2.4, 2.18, oz0 + 5.6, 0.52, 0.20, 3.6, CEDAR_DARK);
    for (let li = -2; li <= 2; li++) {
      const ldz = li * 0.55;
      F.detail(ox0 + 2.58, 1.38, oz0 + 5.6 + ldz, 0.07, 1.65, 0.07, '#8a9c54');
      F.detail(ox0 + 2.58, 2.18, oz0 + 5.6 + ldz, 0.22, 0.22, 0.22, '#b8a060');
    }
    for (const dz of [-6.0, 7.6]) {
      const lx = ox0 + 2.0, lz = oz0 + dz;
      F.detail(lx, 0.22, lz, 1.45, 0.44, 1.45, '#767b85');
      F.detail(lx, 0.56, lz, 1.05, 0.28, 1.05, '#8a8f99');
      F.detail(lx, 1.24, lz, 0.48, 1.14, 0.48, '#9297a0');
      F.detail(lx, 1.88, lz, 1.05, 0.18, 1.05, '#7e838d');
      F.detail(lx, 2.34, lz, 0.78, 0.72, 0.78, WASHI, 0.34);
      for (const cx2 of [-0.40, 0.40]) for (const cz2 of [-0.40, 0.40]) {
        F.detail(lx + cx2, 2.34, lz + cz2, 0.10, 0.76, 0.10, '#6e737c');
      }
      F.detail(lx, 2.86, lz, 1.64, 0.26, 1.64, '#858a94');
      F.detail(lx, 3.12, lz, 0.96, 0.24, 0.96, '#767b85');
      F.detail(lx, 3.38, lz, 0.32, 0.30, 0.32, '#9ca1ab');
    }

    // =========================================================================
    // 3. DOUBLE-DENSITY KAKEZUKURI TIMBER STILT MATRIX (75柱・3段礎石・8段貫・全楔・二重筋交い)
    // =========================================================================
    const colXs = [];
    for (let i = 0; i < 15; i++) colXs.push(lerp(-39.6, 39.6, i / 14));
    const colZs = [-3.4, 3.8, 11.0, 18.2, 25.2];

    for (let xi = 0; xi < colXs.length; xi++) {
      for (let zi = 0; zi < colZs.length; zi++) {
        const x = colXs[xi], z = colZs[zi];
        const cCol = CEDAR_COLS[(xi * 3 + zi) % CEDAR_COLS.length];
        const sCol1 = STONES[(xi * 5 + zi * 7) % STONES.length];
        const sCol2 = STONES[(xi * 3 + zi * 11 + 2) % STONES.length];
        const sCol3 = STONES[(xi * 7 + zi * 5 + 1) % STONES.length];
        // 3-tier dressed granite soseki foundation stone (礎石) under every single pillar
        F.detail(x, 0.24, z, 1.94, 0.48, 1.94, sCol1, 0, 0, NO_BOTTOM);
        F.detail(x, 0.64, z, 1.52, 0.36, 1.52, sCol2, 0, 0, NO_BOTTOM);
        F.detail(x, 0.94, z, 1.18, 0.26, 1.18, sCol3, 0, 0, NO_BOTTOM);
        // Chamfered round-feel stout cedar vertical column (octagonal cross-section via 2 crossed timbers!)
        const colH = stageH - 1.06;
        const colCY = 1.06 + colH * 0.5;
        F.detail(x, colCY, z, 0.88, colH, 0.88, cCol);
        F.detail(x, colCY, z, 1.02, colH, 0.54, cCol);
        F.detail(x, colCY, z, 0.54, colH, 1.02, cCol);
      }
    }

    // 8 Tiers of non-coplanar X/Z Nuki tie-beams + protruding tenon wedges (楔・木鼻) at EVERY intersection!
    for (let tier = 1; tier <= 8; tier++) {
      const ty = tier * (stageH / 8.45);
      for (let zi = 0; zi < colZs.length; zi++) {
        F.detail(0, ty, colZs[zi], 81.2, 0.44, 0.46, CEDAR_MID);
      }
      for (let xi = 0; xi < colXs.length; xi++) {
        F.detail(colXs[xi], ty + 0.46, 10.9, 0.46, 0.42, 30.4, CEDAR_WARM);
      }
      for (let xi = 0; xi < colXs.length; xi++) {
        for (let zi = 0; zi < colZs.length; zi++) {
          // Protruding tenon wedges on both +Z and -Z faces
          F.detail(colXs[xi], ty + 0.46, colZs[zi] + 0.60, 0.24, 0.24, 0.26, CEDAR_DARK);
          F.detail(colXs[xi], ty + 0.46, colZs[zi] - 0.60, 0.24, 0.24, 0.26, CEDAR_DARK);
          if (xi === 0 || xi === colXs.length - 1 || zi === 4) {
            const sx = xi === 0 ? -1 : 1;
            F.detail(colXs[xi] + sx * 0.60, ty, colZs[zi], 0.26, 0.24, 0.24, CEDAR_DARK);
          }
        }
      }
    }

    // Double X-bracing diagonal structural struts (二重斜め筋交い) on front, rear-open & flanks!
    for (let i = 0; i < 14; i++) {
      const bx = (colXs[i] + colXs[i + 1]) * 0.5;
      const dir = (i % 2 === 0) ? 1 : -1;
      for (const ty of [5.0, 12.6, 20.2]) {
        F.box(bx, ty, colZs[4], 5.5, 0.28, 0.28, CEDAR_DARK, 0, 0, 0, dir * 0.54);
        if (i % 2 === 0) {
          F.box(bx, ty, colZs[3], 5.5, 0.26, 0.26, CEDAR_MID, 0, 0, 0, -dir * 0.54);
        }
      }
    }
    for (const sx of [-1, 1]) {
      for (const bz of [0.2, 7.4, 14.6, 21.7]) {
        for (const ty of [6.8, 16.4]) {
          F.box(sx * 39.6, ty, bz, 0.28, 0.28, 6.8, CEDAR_DARK, 0, 0, sx * 0.50, 0);
        }
      }
    }

    // Dense under-deck floor joists (大引・根太) spanning cleanly over the open stilt zone
    for (let x = -41.8; x <= 41.9; x += 1.25) {
      F.detail(x, stageH - 0.22, 12.2, 0.26, 0.34, 32.8, CEDAR_DARK);
    }
    for (let z = -3.4; z <= 27.6; z += 2.2) {
      F.detail(0, stageH - 0.48, z, 83.6, 0.22, 0.26, CEDAR_MID);
    }

    // =========================================================================
    // 4. GRAND 136-PLANK STAGGERED HINOKI STAGE DECK + DENSE OPEN KORAN + 6 LANTERNS
    // =========================================================================
    const deckY = stageH + 0.38;
    const deckZ0 = -16.8, deckZ1 = 29.0, deckZC = (deckZ0 + deckZ1) * 0.5, deckD = deckZ1 - deckZ0;
    F.detail(0, deckY - 0.14, deckZC, hw * 2 + 0.5, 0.24, deckD, CEDAR_DARK, 0, 0, NO_BOTTOM);
    const nPlanks = 136;
    const plankW = (hw * 2 + 0.2) / nPlanks;
    const nRunSegs = 3;
    const segLen = (deckD - 0.16) / nRunSegs;
    for (let i = 0; i < nPlanks; i++) {
      const px = -(hw + 0.1) + (i + 0.5) * plankW;
      for (let rs = 0; rs < nRunSegs; rs++) {
        const pz = deckZ0 + 0.08 + (rs + 0.5) * segLen;
        const pCol = PLANK_COLS[Math.floor(hash3(i * 13 + rs * 17, 7, 3) * PLANK_COLS.length)];
        F.detail(px, deckY + 0.14, pz, plankW - 0.045, 0.26, segLen - 0.05, pCol, 0, 0, NO_BOTTOM);
      }
    }

    // 3-Sided Dense Open-Baluster Wooden Koran Railing (preserving clean East Wing entrance gap at z = -16.5..-10.5!)
    const rY = deckY + 0.27;
    const rFrontZ = deckZ1 - 0.20;
    const rSideX = hw + 0.12;
    // Front railing (+Z)
    F.detail(0, rY + 0.12, rFrontZ, rSideX * 2 + 0.38, 0.18, 0.24, CEDAR_DARK);
    F.detail(0, rY + 0.44, rFrontZ, rSideX * 2 + 0.14, 0.10, 0.12, CEDAR_MID);
    F.detail(0, rY + 0.74, rFrontZ, rSideX * 2 + 0.14, 0.10, 0.12, CEDAR_MID);
    F.detail(0, rY + 1.06, rFrontZ, rSideX * 2 + 0.72, 0.18, 0.28, CEDAR_DARK);
    const frontPosts = 104;
    for (let i = 0; i <= frontPosts; i++) {
      const px = lerp(-rSideX, rSideX, i / frontPosts);
      const isMajor = (i % 13 === 0);
      F.detail(px, rY + 0.60, rFrontZ, isMajor ? 0.22 : 0.10, 0.88, isMajor ? 0.22 : 0.10, CEDAR_DARK);
      if (isMajor) {
        // Multi-tier sculpted golden Giboshi finial (擬宝珠)
        F.detail(px, rY + 1.20, rFrontZ, 0.30, 0.14, 0.30, GOLD_DARK);
        F.detail(px, rY + 1.34, rFrontZ, 0.24, 0.16, 0.24, GOLD_MATTE, 0.14);
        F.detail(px, rY + 1.48, rFrontZ, 0.15, 0.14, 0.15, GOLD_LIGHT, 0.18);
        F.detail(px, rY + 1.59, rFrontZ, 0.08, 0.10, 0.08, GOLD_LIGHT, 0.20);
      }
    }
    // Left side railing (-X full length)
    F.detail(-rSideX, rY + 0.12, deckZC, 0.24, 0.18, deckD - 0.18, CEDAR_DARK);
    F.detail(-rSideX, rY + 0.44, deckZC, 0.12, 0.10, deckD - 0.28, CEDAR_MID);
    F.detail(-rSideX, rY + 0.74, deckZC, 0.12, 0.10, deckD - 0.28, CEDAR_MID);
    F.detail(-rSideX, rY + 1.06, deckZC, 0.28, 0.18, deckD + 0.16, CEDAR_DARK);
    for (let i = 1; i < 56; i++) {
      const pz = lerp(deckZ0 + 0.4, rFrontZ - 0.4, i / 56);
      const isMajor = (i % 14 === 0);
      F.detail(-rSideX, rY + 0.60, pz, isMajor ? 0.22 : 0.10, 0.88, isMajor ? 0.22 : 0.10, CEDAR_DARK);
      if (isMajor) {
        F.detail(-rSideX, rY + 1.24, pz, 0.28, 0.20, 0.28, GOLD_MATTE, 0.14);
        F.detail(-rSideX, rY + 1.42, pz, 0.14, 0.16, 0.14, GOLD_LIGHT, 0.18);
      }
    }
    // Right side (+X) split cleanly around East Covered Climbing Gallery portal (opening z = -11.5..-5.5!)
    // Rear-east railing segment: z = deckZ0 (-16.8) .. -11.5
    const eastRearZ0 = deckZ0, eastRearZ1 = -11.5, eastRearZC = (eastRearZ0 + eastRearZ1) * 0.5, eastRearL = eastRearZ1 - eastRearZ0;
    F.detail(rSideX, rY + 0.12, eastRearZC, 0.24, 0.18, eastRearL, CEDAR_DARK);
    F.detail(rSideX, rY + 0.44, eastRearZC, 0.12, 0.10, eastRearL - 0.10, CEDAR_MID);
    F.detail(rSideX, rY + 0.74, eastRearZC, 0.12, 0.10, eastRearL - 0.10, CEDAR_MID);
    F.detail(rSideX, rY + 1.06, eastRearZC, 0.28, 0.18, eastRearL + 0.14, CEDAR_DARK);
    for (let i = 0; i <= 7; i++) {
      const pz = lerp(eastRearZ0 + 0.2, eastRearZ1, i / 7);
      const isGatePost = (i === 7);
      F.detail(rSideX, rY + 0.60, pz, isGatePost ? 0.24 : 0.10, 0.88, isGatePost ? 0.24 : 0.10, CEDAR_DARK);
      if (isGatePost) {
        F.detail(rSideX, rY + 1.24, pz, 0.30, 0.20, 0.30, GOLD_MATTE, 0.16);
        F.detail(rSideX, rY + 1.42, pz, 0.16, 0.16, 0.16, GOLD_LIGHT, 0.20);
      }
    }
    // Front-east railing segment: z = -5.5 .. rFrontZ (+28.8)
    const eastRailZ0 = -5.5, eastRailZC = (eastRailZ0 + rFrontZ) * 0.5, eastRailL = rFrontZ - eastRailZ0;
    F.detail(rSideX, rY + 0.12, eastRailZC, 0.24, 0.18, eastRailL, CEDAR_DARK);
    F.detail(rSideX, rY + 0.44, eastRailZC, 0.12, 0.10, eastRailL - 0.10, CEDAR_MID);
    F.detail(rSideX, rY + 0.74, eastRailZC, 0.12, 0.10, eastRailL - 0.10, CEDAR_MID);
    F.detail(rSideX, rY + 1.06, eastRailZC, 0.28, 0.18, eastRailL + 0.14, CEDAR_DARK);
    for (let i = 0; i < 42; i++) {
      const pz = lerp(eastRailZ0, rFrontZ - 0.4, i / 42);
      const isMajor = (i === 0 || i % 10 === 0);
      F.detail(rSideX, rY + 0.60, pz, isMajor ? 0.24 : 0.10, 0.88, isMajor ? 0.24 : 0.10, CEDAR_DARK);
      if (isMajor) {
        F.detail(rSideX, rY + 1.24, pz, 0.30, 0.20, 0.30, GOLD_MATTE, 0.16);
        F.detail(rSideX, rY + 1.42, pz, 0.16, 0.16, 0.16, GOLD_LIGHT, 0.20);
      }
    }

    // 6 Fine Standing Wooden Stage Lanterns (木製置灯籠)
    for (const [lx, lz] of [[-39.2, 26.8], [-23.0, 26.8], [-9.0, 26.8], [9.0, 26.8], [23.0, 26.8], [39.2, 26.8]]) {
      F.detail(lx, rY + 0.16, lz, 1.06, 0.32, 1.06, CEDAR_DARK);
      F.detail(lx, rY + 0.42, lz, 0.72, 0.22, 0.72, CEDAR_MID);
      F.detail(lx, rY + 1.24, lz, 0.28, 1.54, 0.28, CEDAR_MID);
      F.detail(lx, rY + 2.02, lz, 0.96, 0.16, 0.96, CEDAR_DARK);
      F.detail(lx, rY + 2.42, lz, 0.72, 0.70, 0.72, WASHI, 0.32);
      for (const cx2 of [-0.39, 0.39]) for (const cz2 of [-0.39, 0.39]) {
        F.detail(lx + cx2, rY + 2.42, lz + cz2, 0.08, 0.76, 0.08, CEDAR_DARK);
      }
      F.detail(lx, rY + 2.86, lz, 1.32, 0.18, 1.32, HINOKI[0]);
      F.detail(lx, rY + 3.04, lz, 0.86, 0.18, 0.86, HINOKI_TOP);
      F.detail(lx, rY + 3.22, lz, 0.26, 0.20, 0.26, GOLD_MATTE, 0.18);
    }

    // =========================================================================
    // 5. DOUBLED-DETAIL COVERED CLIMBING GALLERY (屋根付き登り回廊) + KARAHAFU GATE (唐破風玄関門)
    // =========================================================================
    const galX = 46.5, galW = 4.6, galHW = galW * 0.5;
    // Multi-tone cut-stone approach boardwalk from central stairs (x=14, z=34) -> Karahafu Gate (x=46.5, z=34)
    F.detail(30.2, 0.16, 34.0, 34.8, 0.32, 5.4, '#8d929c', 0, 0, NO_BOTTOM);
    for (let x = 14.5; x <= 45.5; x += 1.65) {
      for (const sz of [-1.25, 0, 1.25]) {
        const sc = STONES[Math.floor(hash3(Math.round(x * 10), Math.round(sz * 10), 41) * STONES.length)];
        F.detail(x, 0.36, 34.0 + sz, 1.54, 0.08, 1.16, sc, 0, 0, NO_BOTTOM);
      }
    }
    for (const sz of [-1, 1]) {
      F.detail(30.2, 0.44, 34.0 + sz * 2.58, 34.8, 0.52, 0.36, '#767b85');
    }

    // ORNATE CURVED KARAHAFU ENTRANCE GATE (唐破風玄関門) at (galX=46.5, z=34.0, y=0)
    const gateZ = 34.0;
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      F.detail(galX + sx * 2.4, 0.20, gateZ + sz * 1.8, 1.05, 0.40, 1.05, STONES[0]);
      F.detail(galX + sx * 2.4, 0.52, gateZ + sz * 1.8, 0.78, 0.24, 0.78, STONES[2]);
      F.detail(galX + sx * 2.4, 3.65, gateZ + sz * 1.8, 0.46, 6.1, 0.46, CEDAR_DARK);
      // Gate Tokyō bracket capitals
      F.detail(galX + sx * 2.4, 6.45, gateZ + sz * 1.8, 0.88, 0.24, 0.88, CEDAR_MID);
      F.detail(galX + sx * 2.4, 6.72, gateZ + sz * 1.8, 1.24, 0.22, 1.24, CEDAR_DARK);
    }
    F.detail(galX, 6.48, gateZ, 5.8, 0.38, 4.2, CEDAR_MID);
    addCarvedRanma(galX, 5.95, gateZ + 1.85, 4.2, 0.78, 0);
    // 25-segment ultra-smooth undulating Karahafu arch roof w/ wave ribs & gold eave trim
    const kSegs = 25;
    for (let i = 0; i < kSegs; i++) {
      const u = (i - (kSegs - 1) * 0.5) / ((kSegs - 1) * 0.5);
      const arch = Math.cos(u * Math.PI * 0.5);
      const kx = galX + u * 4.0;
      const ky = 7.05 + arch * arch * 1.75;
      F.detail(kx, ky, gateZ, 0.38, 0.30, 5.4, HINOKI[i % HINOKI.length]);
      F.detail(kx, ky + 0.16, gateZ + 2.74, 0.34, 0.24, 0.26, HINOKI_TOP);
      F.detail(kx, ky - 0.12, gateZ + 2.80, 0.30, 0.12, 0.12, GOLD_MATTE, 0.18);
      if (i % 2 === 0) {
        F.detail(kx, ky - 0.22, gateZ + 2.35, 0.10, 0.14, 0.90, CEDAR_WARM);
      }
    }
    F.detail(galX, 9.05, gateZ, 0.64, 0.46, 5.5, HINOKI_TOP);
    F.detail(galX, 9.48, gateZ + 2.74, 0.50, 0.56, 0.50, GOLD_LIGHT, 0.24);
    F.detail(galX, 7.68, gateZ + 2.74, 0.92, 1.05, 0.22, GOLD_MATTE, 0.20);
    F.detail(galX, 7.05, gateZ + 2.76, 0.42, 0.48, 0.18, GOLD_LIGHT, 0.22);
    for (const sx of [-1, 1]) {
      A.buildPaperLantern(F, galX + sx * 2.4, 5.2, gateZ + 2.38, 0.48, 0.72, '#ffae44', 0.28);
    }

    // COVERED WOODEN CLIMBING GALLERY (36+36 steps, fine balusters, rafters, wave-ribbed roof & stilt bracing!)
    const buildGalleryFlight = (zStart, yStart, zEnd, yEnd, nSteps) => {
      const dz = zEnd - zStart;
      const stepD = Math.abs(dz) / nSteps;
      for (let s = 0; s < nSteps; s++) {
        const u = (s + 0.5) / nSteps;
        const sz = lerp(zStart, zEnd, u), sy = lerp(yStart, yEnd, u);
        // Wooden stair tread + riser + stringers
        F.detail(galX, sy - 0.16, sz, galW, 0.30, stepD + 0.12, CEDAR_MID);
        F.detail(galX, sy + 0.04, sz, galW - 0.22, 0.09, stepD * 0.88, PLANK_COLS[s % PLANK_COLS.length], 0, 0, NO_BOTTOM);
        // Open-baluster vermilion handrails + mid-rail + dense balusters
        for (const side of [-1, 1]) {
          const rx = galX + side * (galHW - 0.14);
          F.detail(rx, sy + 0.96, sz, 0.18, 0.14, stepD + 0.14, VERM);
          F.detail(rx, sy + 0.54, sz, 0.10, 0.09, stepD + 0.10, CEDAR_MID);
          F.detail(rx, sy + 0.50, sz, 0.10, 0.82, 0.10, CEDAR_DARK);
        }
        // Layered pitched Hinoki gallery roof + exposed rafters + ridge cap!
        const ry = sy + 4.45;
        F.detail(galX, ry - 0.16, sz, galW + 1.5, 0.10, 0.12, CEDAR_WARM);
        F.detail(galX, ry, sz, galW + 2.0, 0.24, stepD + 0.20, HINOKI[s % HINOKI.length], 0, 0, NO_BOTTOM);
        F.detail(galX, ry + 0.26, sz, galW * 0.68, 0.24, stepD + 0.18, HINOKI[(s + 2) % HINOKI.length], 0, 0, NO_BOTTOM);
        F.detail(galX, ry + 0.50, sz, galW * 0.34, 0.22, stepD + 0.16, HINOKI[(s + 4) % HINOKI.length], 0, 0, NO_BOTTOM);
        F.detail(galX, ry + 0.68, sz, 0.56, 0.24, stepD + 0.20, HINOKI_TOP);
        if (s % 5 === 0) {
          for (const side of [-1, 1]) {
            const px = galX + side * (galHW - 0.12);
            if (sy > 0.8) {
              F.detail(px, sy * 0.5, sz, 0.48, sy, 0.48, CEDAR_DARK);
              F.detail(px, 0.26, sz, 0.96, 0.52, 0.96, STONES[s % STONES.length], 0, 0, NO_BOTTOM);
            }
            F.detail(px, sy + 2.25, sz, 0.30, 4.4, 0.30, CEDAR_DARK);
            F.detail(px, sy + 4.22, sz, 0.62, 0.22, 0.62, CEDAR_MID);
          }
          // Cross tie-beam & warm hanging corridor lantern
          if (sy > 4.0) F.detail(galX, sy * 0.52, sz, galW, 0.28, 0.28, CEDAR_MID);
          F.detail(galX, sy + 3.65, sz, 0.42, 0.52, 0.42, WASHI, 0.32);
          F.detail(galX, sy + 3.96, sz, 0.56, 0.10, 0.56, GOLD_DARK);
        }
      }
    };
    buildGalleryFlight(32.0, 0.14, 16.0, 13.6, 32);
    // Mid Scenic Landing Pavilion (z = 16 -> 12, y = 13.6)
    F.detail(galX, 13.45, 14.0, galW + 1.2, 0.34, 4.4, CEDAR_WARM);
    for (let lt = 0; lt < 4; lt++) {
      F.detail(galX, 18.18 + lt * 0.28, 14.0, galW + 3.0 - lt * 1.1, 0.28, 6.0 - lt * 1.0, HINOKI[lt % HINOKI.length]);
    }
    F.detail(galX, 19.34, 14.0, 0.72, 0.34, 3.2, HINOKI_TOP);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      F.detail(galX + sx * (galHW + 0.2), 6.8, 14.0 + sz * 1.9, 0.52, 13.6, 0.52, CEDAR_DARK);
      F.detail(galX + sx * (galHW + 0.2), 15.8, 14.0 + sz * 1.9, 0.34, 4.6, 0.34, CEDAR_DARK);
    }
    // Upper flight: z = 12.0 -> -5.5, y = 13.6 -> rY (EXACT flush arrival at stage deck floor y = rY = 27.15!)
    buildGalleryFlight(12.0, 13.6, -5.5, rY, 36);
    // Top covered entry landing bridge (z = -11.5..-5.5, x = 42.5..48.8): strictly INSIDE deckZ0 (-16.8), EXACT flush top = rY!
    const topBridgeZ = -8.5;
    F.detail(45.6, rY - 0.17, topBridgeZ, 6.4, 0.34, 6.2, CEDAR_WARM, 0, 0, NO_BOTTOM);
    for (let lt = 0; lt < 4; lt++) {
      F.detail(45.6, rY + 4.28 + lt * 0.26, topBridgeZ, 7.2 - lt * 1.0, 0.26, 7.4 - lt * 0.9, HINOKI[lt % HINOKI.length]);
    }
    F.detail(45.6, rY + 5.36, topBridgeZ, 3.8, 0.30, 0.76, HINOKI_TOP);
    for (const sz of [-11.4, -5.6]) {
      F.detail(48.6, rY * 0.5, sz, 0.52, rY, 0.52, CEDAR_DARK);
      F.detail(48.6, rY + 2.15, sz, 0.34, 4.3, 0.34, CEDAR_DARK);
      F.detail(45.6, rY + 1.02, sz, 6.0, 0.18, 0.18, VERM);
    }
    // Back protective vermilion railing on the outer (+X) edge of the top landing
    F.detail(48.6, rY + 1.02, topBridgeZ, 0.18, 0.18, 5.8, VERM);
    F.detail(48.6, rY + 0.54, topBridgeZ, 0.10, 0.10, 5.6, CEDAR_MID);

    // =========================================================================
    // 6. MAIN HALL (本堂) & BREATHTAKING PEEK-INSIDE INNER SANCTUARY (本堂大内陣)
    // =========================================================================
    const hallY = rY, hallH = 15.2;
    const hallHW = 37.2, hallZ0 = -20.2, hallZ1 = 10.2, hallZC = (hallZ0 + hallZ1) * 0.5, hallD = hallZ1 - hallZ0;

    // Back hall mass (z = -20.2 .. +2.16) leaving a DEEP 8m central Inner Sanctuary alcove (strictly non-coplanar!)
    F.detail(0, hallY + hallH * 0.5, -9.02, hallHW * 2 - 0.48, hallH, 22.36, CEDAR_DARK, 0, 0, NO_BOTTOM);
    // Flanking front hall wings (front wall core recessed to z = 9.94 so plaster/wainscot/shoji/ranma sit cleanly proud!)
    for (const sx of [-1, 1]) {
      F.detail(sx * 24.8, hallY + hallH * 0.5, 6.06, 24.4, hallH, 7.76, CEDAR_DARK, 0, 0, NO_BOTTOM);
      F.detail(sx * 24.8, hallY + hallH - 1.85, 10.02, 24.0, 2.3, 0.12, PLASTER);
      F.detail(sx * 24.8, hallY + 1.20, 10.10, 24.0, 2.4, 0.12, CEDAR_MID);
    }

    // -------------------------------------------------------------------------
    // 6A. GRAND PEEK-INSIDE INNER SANCTUARY (本堂大内陣: 十一面千手観音・脇侍・天蓋・幢幡・大賽銭箱・すだれ!)
    // -------------------------------------------------------------------------
    F.detail(0, hallY + hallH - 1.9, 2.34, 25.2, 2.5, 0.12, PLASTER);
    F.detail(0, hallY + 5.8, 2.26, 24.0, 9.2, 0.12, '#3a2212'); // Rich dark lacquer sanctuary backdrop
    // Coffered gilded sanctuary ceiling (格天井)
    for (let cx0 = -10.5; cx0 <= 10.5; cx0 += 3.5) {
      F.detail(cx0, hallY + 12.6, 6.2, 0.22, 0.22, 7.6, GOLD_DARK);
    }
    for (let cz0 = 3.0; cz0 <= 9.4; cz0 += 1.6) {
      F.detail(0, hallY + 12.6, cz0, 23.0, 0.22, 0.22, GOLD_DARK);
    }

    // Multi-tiered Shumidan Sanctuary Altar (須弥壇) w/ gilded moldings
    F.detail(0, hallY + 0.55, 4.4, 11.4, 1.10, 4.4, CEDAR_DARK);
    F.detail(0, hallY + 1.25, 4.4, 10.2, 0.34, 3.8, VERM_DARK);
    F.detail(0, hallY + 1.82, 4.4, 9.4, 0.82, 3.4, CEDAR_DARK);
    F.detail(0, hallY + 2.34, 4.4, 9.8, 0.22, 3.6, GOLD_DARK);
    for (let ax = -4.0; ax <= 4.0; ax += 1.6) {
      F.detail(ax, hallY + 1.82, 6.14, 1.15, 0.56, 0.08, GOLD_MATTE, 0.16);
    }

    // STANDING GOLDEN 11-HEADED THOUSAND-ARMED KANNON (十一面千手観音風の本尊)
    const kZ = 4.4;
    // 16-Petal Radial Golden Lotus Pedestal (蓮華座)
    F.detail(0, hallY + 2.66, kZ, 3.6, 0.42, 2.6, GOLD_DARK);
    for (let p = 0; p < 16; p++) {
      const ang = (p / 16) * Math.PI * 2;
      F.box(Math.cos(ang) * 1.55, hallY + 3.04, kZ + Math.sin(ang) * 1.15, 0.52, 0.46, 0.22, p % 2 ? GOLD_LIGHT : GOLD_MATTE, 0.24, -ang + Math.PI * 0.5);
    }
    F.detail(0, hallY + 3.24, kZ, 2.4, 0.26, 1.8, GOLD_LIGHT, 0.26);
    // 20-Ray Radiant Golden Mandorla Halo (光背, graceful emit 0.30..0.36 -> luminous, ZERO whiteout!)
    F.detail(0, hallY + 6.45, kZ - 0.86, 4.8, 6.2, 0.16, GOLD_MATTE, 0.26);
    F.detail(0, hallY + 6.45, kZ - 0.74, 3.6, 4.9, 0.14, GOLD_LIGHT, 0.32);
    for (let r = 0; r < 20; r++) {
      const ang = (r / 20) * Math.PI * 2;
      F.box(Math.cos(ang) * 2.55, hallY + 6.55 + Math.sin(ang) * 3.15, kZ - 0.78, 1.25, 0.11, 0.11, GOLD_LIGHT, 0.34, 0, 0, ang);
    }
    // 24 Radiating Golden Thousand-Arms (千手の放射状光輪!) fanned symmetrically behind torso
    for (let a = 0; a < 12; a++) {
      const ang = lerp(-1.15, 1.15, a / 11);
      for (const sx of [-1, 1]) {
        const ax = sx * (1.25 + Math.cos(ang) * 1.25);
        const ay = hallY + 6.05 + Math.sin(ang) * 1.85;
        F.box(ax, ay, kZ - 0.34, 1.45, 0.14, 0.14, GOLD_LIGHT, 0.30, 0, 0, sx * ang);
        F.detail(sx * (1.25 + Math.cos(ang) * 1.92), hallY + 6.05 + Math.sin(ang) * 2.55, kZ - 0.30, 0.22, 0.22, 0.14, GOLD_MATTE, 0.26);
      }
    }
    // Draped Golden Robe, Torso, Shoulders, Head & 11-Headed Crown (十一面宝冠)
    F.detail(0, hallY + 4.55, kZ, 1.75, 2.35, 1.05, GOLD_MATTE, 0.28);
    F.detail(0, hallY + 6.25, kZ, 1.50, 1.45, 0.95, GOLD_LIGHT, 0.32);
    F.detail(0, hallY + 6.72, kZ, 2.05, 0.48, 0.88, GOLD_LIGHT, 0.30);
    F.detail(0, hallY + 7.55, kZ, 0.96, 1.12, 0.92, GOLD_LIGHT, 0.34);
    F.detail(0, hallY + 8.32, kZ, 1.16, 0.42, 1.02, GOLD_MATTE, 0.32); // 11-headed crown ring
    for (let ch = -2; ch <= 2; ch++) {
      F.detail(ch * 0.22, hallY + 8.64, kZ + 0.18, 0.16, 0.26, 0.16, GOLD_LIGHT, 0.36);
    }
    F.detail(0, hallY + 8.95, kZ, 0.24, 0.34, 0.24, GOLD_LIGHT, 0.36);

    // 2 FLANKING ATTENDANT BODHISATTVA STATUES (脇侍像: 毘沙門天・地蔵菩薩風)
    for (const sx of [-1, 1]) {
      const fx = sx * 3.65, fz = 4.65;
      F.detail(fx, hallY + 2.68, fz, 1.75, 0.44, 1.55, GOLD_DARK);
      F.detail(fx, hallY + 3.04, fz, 1.42, 0.32, 1.32, GOLD_MATTE, 0.24);
      F.detail(fx, hallY + 5.15, fz - 0.46, 1.95, 3.45, 0.14, GOLD_MATTE, 0.28); // Attendant halo
      F.detail(fx, hallY + 4.35, fz, 1.08, 2.15, 0.82, GOLD_MATTE, 0.26);
      F.detail(fx, hallY + 5.75, fz, 0.72, 0.84, 0.70, GOLD_LIGHT, 0.30);
      F.detail(fx, hallY + 6.32, fz, 0.48, 0.36, 0.48, GOLD_LIGHT, 0.32);
    }

    // ORNATE HANGING GOLDEN CANOPY (天蓋) & 6 SILK TEMPLE BANNERS (幢幡)
    F.detail(0, hallY + 11.4, kZ + 0.2, 0.14, 2.2, 0.14, BRONZE);
    F.detail(0, hallY + 10.25, kZ + 0.2, 4.6, 0.32, 3.6, GOLD_DARK);
    F.detail(0, hallY + 9.95, kZ + 0.2, 5.2, 0.28, 4.2, GOLD_MATTE, 0.22);
    for (let tx = -2.2; tx <= 2.2; tx += 0.55) {
      F.detail(tx, hallY + 9.52, kZ + 2.25, 0.12, 0.56, 0.12, GOLD_LIGHT, 0.26);
    }
    for (const bx of [-7.6, -5.6, -3.2, 3.2, 5.6, 7.6]) {
      const bz = Math.abs(bx) > 6.0 ? 7.2 : 5.8;
      F.detail(bx, hallY + 11.1, bz, 0.08, 2.4, 0.08, BRONZE);
      F.detail(bx, hallY + 9.8, bz, 0.76, 0.24, 0.22, GOLD_MATTE, 0.22);
      F.detail(bx, hallY + 8.35, bz, 0.58, 2.55, 0.10, SILK_RED);
      F.detail(bx, hallY + 8.35, bz + 0.06, 0.36, 2.25, 0.08, SILK_GOLD, 0.16);
      F.detail(bx, hallY + 6.85, bz, 0.18, 0.52, 0.10, GOLD_LIGHT, 0.22);
    }

    // 8 Stout Round-Chamfered Inner Temple Columns (太い円柱群)
    for (const ix of [-9.4, -4.9, 4.9, 9.4]) {
      for (const iz of [4.8, 8.2]) {
        F.detail(ix, hallY + hallH * 0.5, iz, 0.80, hallH, 0.80, CEDAR_MID);
        F.detail(ix, hallY + hallH * 0.5, iz, 0.96, hallH, 0.52, CEDAR_MID);
        F.detail(ix, hallY + hallH * 0.5, iz, 0.52, hallH, 0.96, CEDAR_MID);
        F.detail(ix, hallY + 0.30, iz, 1.24, 0.60, 1.24, GOLD_DARK);
      }
    }

    // 5 Hanging Golden Sanctuary Lanterns (内陣の吊り灯籠, tasteful emit = 0.34!)
    for (const lx of [-8.0, -4.0, 0, 4.0, 8.0]) {
      const lz = lx === 0 ? 8.0 : 7.6;
      F.detail(lx, hallY + 10.8, lz, 0.08, 2.6, 0.08, BRONZE);
      F.detail(lx, hallY + 9.56, lz, 1.12, 0.18, 1.12, GOLD_MATTE, 0.18);
      F.detail(lx, hallY + 9.02, lz, 0.78, 0.88, 0.78, WASHI, 0.34);
      for (const sx2 of [-0.41, 0.41]) for (const sz2 of [-0.41, 0.41]) {
        F.detail(lx + sx2, hallY + 9.02, lz + sz2, 0.08, 0.92, 0.08, GOLD_DARK);
      }
      F.detail(lx, hallY + 8.48, lz, 0.98, 0.16, 0.98, GOLD_DARK);
    }

    // Rolled-Up Bamboo Sudare Blinds (巻き上げたすだれ) w/ fine slat ribs & crimson silk hems along sanctuary opening!
    for (let sx = -10.8; sx <= 10.8; sx += 3.6) {
      F.detail(sx, hallY + 10.45, 9.92, 3.25, 2.15, 0.10, SUDARE);
      for (let sr = 0; sr < 6; sr++) {
        F.detail(sx, hallY + 9.55 + sr * 0.34, 9.99, 3.22, 0.07, 0.06, '#a68248');
      }
      // Rolled bamboo bolster cylinder at bottom of sudare + crimson silk trim & tassels!
      F.detail(sx, hallY + 9.28, 10.04, 3.28, 0.28, 0.28, SUDARE);
      F.detail(sx, hallY + 9.28, 10.16, 3.30, 0.16, 0.10, VERM_DARK);
      for (const tx of [-1.2, 1.2]) {
        F.detail(sx + tx, hallY + 8.85, 10.12, 0.14, 0.62, 0.14, SILK_RED);
      }
    }

    // Vermilion Grand Offertory Box (赤い大賽銭箱) + Bronze Incense Burner (大香炉)!
    F.detail(0, hallY + 0.95, 10.65, 4.8, 1.55, 1.65, VERM);
    F.detail(0, hallY + 0.24, 10.65, 5.1, 0.34, 1.95, CEDAR_DARK);
    F.detail(0, hallY + 1.05, 11.50, 2.2, 0.44, 0.08, GOLD_MATTE, 0.18); // Front gilded plaque
    for (const sx of [-2.35, 2.35]) {
      F.detail(sx, hallY + 0.95, 11.48, 0.20, 1.48, 0.12, GOLD_DARK);
    }
    for (let gx = -2.0; gx <= 2.0; gx += 0.32) {
      F.detail(gx, hallY + 1.80, 10.65, 0.10, 0.12, 1.50, CEDAR_DARK);
    }
    // Bronze Incense Burner right beside offertory box
    F.detail(-4.4, hallY + 0.40, 11.2, 1.25, 0.80, 1.25, STONES[0]);
    F.detail(-4.4, hallY + 1.15, 11.2, 1.48, 0.72, 1.48, BRONZE);
    F.detail(-4.4, hallY + 1.56, 11.2, 1.20, 0.14, 1.20, '#9fa5ae');

    // -------------------------------------------------------------------------
    // 6B. PROUD OUTER MAIN-HALL COLUMNS, ULTRA-FINE KUMIKO SHOJI & CARVED RANMA TRANSOMS!
    // -------------------------------------------------------------------------
    const hallColXs = [];
    for (let i = 0; i < 15; i++) hallColXs.push(lerp(-36.8, 36.8, i / 14));
    for (const x of hallColXs) {
      F.detail(x, hallY + hallH * 0.5, hallZ1 + 0.16, 0.66, hallH, 0.66, CEDAR_MID);
      F.detail(x, hallY + hallH * 0.5, hallZ0 - 0.16, 0.66, hallH, 0.66, CEDAR_MID);
    }
    F.detail(0, hallY + hallH - 3.35, hallZ1 + 0.16, hallHW * 2 + 0.26, 0.32, 0.24, CEDAR_DARK);
    F.detail(0, hallY + hallH - 1.95, hallZ1 + 0.16, hallHW * 2 + 0.26, 0.26, 0.22, CEDAR_MID);
    F.detail(0, hallY + hallH - 0.24, hallZ1 + 0.16, hallHW * 2 + 0.32, 0.38, 0.28, CEDAR_MID);
    for (let i = 0; i < hallColXs.length - 1; i++) {
      const mx = (hallColXs[i] + hallColXs[i + 1]) * 0.5;
      // Openwork carved Ranma transom across ALL 14 front bays (even above the sanctuary!)
      addCarvedRanma(mx, hallY + hallH - 2.65, hallZ1 + 0.08, 4.35, 1.05, 0);
      if (Math.abs(mx) < 12.6) continue; // Keep central sanctuary wide open!
      addKumikoShoji(mx, hallY + 6.0, hallZ1 + 0.04, 4.35, 6.9, 0, 0.30);
    }
    // Side facades (±X): proud columns, recessed plaster transoms, carved Ranma, ultra-fine Kumiko Shoji & Renji-mado!
    for (const sx of [-1, 1]) {
      const fx = sx * (hallHW + 0.14);
      F.detail(sx * (hallHW - 0.12), hallY + hallH - 1.9, hallZC, 0.14, 2.5, hallD - 0.8, PLASTER);
      for (let z = hallZ0 + 0.8; z <= hallZ1 - 0.4; z += 5.0) {
        F.detail(fx, hallY + hallH * 0.5, z, 0.58, hallH, 0.58, CEDAR_MID);
      }
      addCarvedRanma(sx * (hallHW + 0.08), hallY + hallH - 2.65, -1.5, 10.2, 1.05, sx * Math.PI * 0.5);
      addKumikoShoji(sx * (hallHW + 0.08), hallY + 6.0, -1.5, 10.4, 6.6, sx * Math.PI * 0.5, 0.28);
      // Fine vertical Renji-mado lattice on rear side bay
      F.detail(sx * (hallHW - 0.10), hallY + 6.0, -13.2, 0.12, 5.4, 8.8, '#24150d');
      for (let rz = -17.2; rz <= -9.2; rz += 0.34) {
        F.detail(sx * (hallHW + 0.08), hallY + 6.0, rz, 0.10, 5.4, 0.10, CEDAR_WARM);
      }
    }

    // -------------------------------------------------------------------------
    // 6C. ULTRA-FINE 3-TIER MITESAKI TOKYŌ BRACKETS (三手先斗組) + 3-TIER RADIAL FAN RAFTERS (扇垂木) ON ALL 4 EAVES!
    // -------------------------------------------------------------------------
    const eaveX = 6.2, eaveZ = 5.4;
    const roofHW = hallHW + eaveX, roofHD = hallD * 0.5 + eaveZ;
    // Intermediate + column Tokyō bracket spacing (29 along front/rear!)
    const brkXs = [];
    for (let i = 0; i <= 28; i++) brkXs.push(lerp(-36.8, 36.8, i / 28));
    for (const sz of [-1, 1]) {
      const wallZ = sz > 0 ? hallZ1 : hallZ0;
      for (const bx of brkXs) {
        // Tier 1: Daito & Hijiki
        F.detail(bx, hallY + hallH - 1.04, wallZ + sz * 0.42, 0.46, 0.24, 0.68, CEDAR_DARK);
        F.detail(bx, hallY + hallH - 0.80, wallZ + sz * 0.72, 1.18, 0.20, 0.58, CEDAR_MID);
        // Tier 2: Makito & Second Bracket Arm
        F.detail(bx, hallY + hallH - 0.54, wallZ + sz * 1.18, 0.42, 0.24, 0.92, CEDAR_DARK);
        F.detail(bx, hallY + hallH - 0.30, wallZ + sz * 1.56, 1.44, 0.20, 0.64, CEDAR_WARM);
        // Tier 3: O-daruki tail-rafter cantilever
        F.detail(bx, hallY + hallH - 0.04, wallZ + sz * 2.08, 0.38, 0.24, 1.18, CEDAR_DARK);
      }
      F.detail(0, hallY + hallH + 0.06, wallZ + sz * 2.42, (hallHW + 2.8) * 2, 0.28, 0.34, CEDAR_DARK);
      // 3-Tier Radial Fan Rafters (地垂木 + 飛檐垂木 + 隅扇垂木!)
      const nRafX = 148;
      for (let i = 0; i <= nRafX; i++) {
        const frac = (i / nRafX) * 2 - 1;
        const rx = frac * (roofHW - 0.45);
        const fanYaw = Math.pow(Math.abs(frac), 2.4) * Math.sign(frac) * sz * 0.26;
        F.box(rx, hallY + hallH + 0.10, wallZ + sz * (eaveZ * 0.38), 0.11, 0.14, eaveZ * 0.78, CEDAR_MID, 0, fanYaw);
        F.box(rx, hallY + hallH + 0.24, wallZ + sz * (eaveZ * 0.64), 0.10, 0.12, eaveZ * 0.72, CEDAR_WARM, 0, fanYaw);
        if (i % 2 === 0) {
          F.box(rx, hallY + hallH + 0.34, wallZ + sz * (eaveZ * 0.84), 0.09, 0.10, eaveZ * 0.40, CEDAR_DARK, 0, fanYaw);
        }
      }
    }
    for (const sx of [-1, 1]) {
      for (let bz = hallZ0 + 0.6; bz <= hallZ1 - 0.2; bz += 2.6) {
        F.detail(sx * (hallHW + 0.42), hallY + hallH - 1.04, bz, 0.68, 0.24, 0.46, CEDAR_DARK);
        F.detail(sx * (hallHW + 0.72), hallY + hallH - 0.80, bz, 0.58, 0.20, 1.18, CEDAR_MID);
        F.detail(sx * (hallHW + 1.18), hallY + hallH - 0.54, bz, 0.92, 0.24, 0.42, CEDAR_DARK);
        F.detail(sx * (hallHW + 1.56), hallY + hallH - 0.30, bz, 0.64, 0.20, 1.44, CEDAR_WARM);
        F.detail(sx * (hallHW + 2.08), hallY + hallH - 0.04, bz, 1.18, 0.24, 0.38, CEDAR_DARK);
      }
      F.detail(sx * (hallHW + 2.42), hallY + hallH + 0.06, hallZC, 0.34, 0.28, hallD + 5.0, CEDAR_DARK);
      const nRafZ = 76;
      for (let i = 0; i <= nRafZ; i++) {
        const frac = (i / nRafZ) * 2 - 1;
        const rz = hallZC + frac * (roofHD - 0.45);
        const fanYaw = -Math.pow(Math.abs(frac), 2.4) * Math.sign(frac) * sx * 0.26;
        F.box(sx * (hallHW + eaveX * 0.38), hallY + hallH + 0.10, rz, eaveX * 0.78, 0.14, 0.11, CEDAR_MID, 0, fanYaw);
        F.box(sx * (hallHW + eaveX * 0.64), hallY + hallH + 0.24, rz, eaveX * 0.72, 0.12, 0.10, CEDAR_WARM, 0, fanYaw);
        if (i % 2 === 0) {
          F.box(sx * (hallHW + eaveX * 0.84), hallY + hallH + 0.34, rz, eaveX * 0.40, 0.10, 0.09, CEDAR_DARK, 0, fanYaw);
        }
      }
    }

    // =========================================================================
    // 7. SCULPTURAL REVOLUTION: ULTRA-FINE TERI-MUKURI CURVED IRIMOYA GRAND ROOF
    //    (180列×28段の超微細縦檜皮葺き波紋 + 隅棟 + 金色鬼瓦 + 金色風鐸 + 軒下提灯!)
    // =========================================================================
    const rBaseY = hallY + hallH + 0.38;
    const rTiers = 24, rStepH = 0.64;
    const ridgeHW = hallHW * 0.54;
    let rTopY = rBaseY;

    // Smooth Teri-Mukuri (照り起り) profile: gentle convex upper swell sweeping into concave upturned eaves
    const teriX = u => Math.pow(u, 1.32) - 0.08 * Math.sin(u * Math.PI);
    const teriZ = u => Math.pow(u, 1.14) - 0.055 * Math.sin(u * Math.PI);

    // Strictly inset dark waterproof core (recessed -0.34m so outer fine vertical ribs dominate with ZERO blocky horizontal stripes!)
    for (let i = 0; i < rTiers; i++) {
      const u = i / (rTiers - 1);
      const cHW = lerp(roofHW - 0.36, ridgeHW - 0.06, teriX(u));
      const cHD = lerp(roofHD - 0.36, 0.92, teriZ(u));
      const y = rBaseY + i * rStepH;
      F.detail(0, y, hallZC, cHW * 2, rStepH + 0.06, cHD * 2, HINOKI_TOP, 0, 0, NO_BOTTOM);
      rTopY = y + rStepH * 0.5;
    }
    const roofTotalH = rTopY - rBaseY;

    // ULTRA-FINE VERTICAL HINOKI-BARK / KAWARA WAVE RIBS (180 columns x 28 bands on Front & Rear!)
    const ribColsX = 180, ribBandsX = 28;
    for (const sz of [-1, 1]) {
      for (let c = 0; c <= ribColsX; c++) {
        const frac = (c / ribColsX) * 2 - 1;
        const absF = Math.abs(frac);
        const cornerLift = Math.pow(absF, 2.7) * 1.78;
        for (let b = 0; b < ribBandsX; b++) {
          const u0 = (b + 0.5) / ribBandsX;
          const cHW = lerp(roofHW, ridgeHW + 0.32, teriX(u0));
          const cHD = lerp(roofHD, 1.10, teriZ(u0));
          const rx = frac * (cHW - 0.20);
          if (Math.abs(rx) > cHW - 0.12) continue;
          const by = rBaseY + u0 * roofTotalH + 0.16 + cornerLift * Math.pow(1.0 - u0, 1.15);
          const bDepth = (roofHD - 1.10) / ribBandsX * 1.32;
          const bz = hallZC + sz * (cHD - bDepth * 0.34 + 0.06);
          const col = (c % 2 === 0) ? HINOKI[(c + b) % HINOKI.length] : HINOKI_RIB;
          F.detail(rx, by, bz, 0.16, 0.15, bDepth, col, 0, 0, NO_BOTTOM);
        }
        // Multi-layered sweeping eave lip (軒先の厚い檜皮層)
        const ex = frac * (roofHW - 0.14);
        F.detail(ex, rBaseY + 0.12 + cornerLift, hallZC + sz * (roofHD + 0.08), 0.30, 0.34, 0.36, HINOKI_TOP);
        if (c % 3 === 0) {
          F.detail(ex, rBaseY - 0.04 + cornerLift, hallZC + sz * (roofHD + 0.18), 0.18, 0.14, 0.16, GOLD_DARK);
        }
      }
    }

    // ULTRA-FINE SIDE SLOPE WAVE RIBS (84 columns x 18 bands on ±X!)
    const ribColsZ = 84, ribBandsZ = 18;
    for (const sx of [-1, 1]) {
      for (let c = 0; c <= ribColsZ; c++) {
        const frac = (c / ribColsZ) * 2 - 1;
        const absF = Math.abs(frac);
        const cornerLift = Math.pow(absF, 2.6) * 1.62;
        for (let b = 0; b < ribBandsZ; b++) {
          const u0 = (b + 0.5) / ribBandsZ;
          const cHW = lerp(roofHW, ridgeHW + 0.72, teriX(u0));
          const cHD = lerp(roofHD, 1.85, teriZ(u0));
          const rz = hallZC + frac * (cHD - 0.22);
          if (Math.abs(rz - hallZC) > cHD - 0.12) continue;
          const by = rBaseY + u0 * roofTotalH + 0.16 + cornerLift * Math.pow(1.0 - u0, 1.15);
          const bSpan = (roofHW - ridgeHW) / ribBandsZ * 1.32;
          const col = (c % 2 === 0) ? HINOKI[(c + b + 1) % HINOKI.length] : HINOKI_RIB;
          F.detail(sx * (cHW - bSpan * 0.34 + 0.06), by, rz, bSpan, 0.15, 0.16, col, 0, 0, NO_BOTTOM);
        }
        F.detail(sx * (roofHW + 0.08), rBaseY + 0.12 + cornerLift, hallZC + frac * (roofHD - 0.14), 0.36, 0.34, 0.30, HINOKI_TOP);
      }
    }

    // 4 Sweeping Curved Hip Ridges (隅棟・降り棟: 24 sculpted segments each) + Golden Corner Finials + Windbells (風鐸) + Corner Lanterns!
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      for (let k = 0; k < 24; k++) {
        const uk = k / 23;
        const hx = sx * lerp(ridgeHW + 0.25, roofHW + 0.38, uk);
        const hz = hallZC + sz * lerp(0.95, roofHD + 0.36, uk);
        const lift = Math.pow(uk, 2.45) * 2.02;
        const hy = lerp(rTopY + 0.16, rBaseY + 0.24, uk) + lift;
        const isTip = (k >= 22);
        F.detail(hx, hy, hz, isTip ? 0.68 : 0.78, isTip ? 0.44 : 0.42, isTip ? 0.68 : 0.78, isTip ? GOLD_DARK : HINOKI_TOP);
        if (k % 4 === 0 && k < 20) {
          F.detail(hx, hy + 0.28, hz, 0.36, 0.16, 0.36, GOLD_MATTE, 0.16);
        }
      }
      const tipX = sx * (roofHW + 0.42), tipZ = hallZC + sz * (roofHD + 0.40);
      F.detail(tipX, rBaseY + 2.46, tipZ, 0.62, 0.56, 0.62, GOLD_MATTE, 0.20);
      F.detail(tipX, rBaseY + 2.92, tipZ, 0.34, 0.38, 0.34, GOLD_LIGHT, 0.24);
      // Hanging Golden Windbell (金色風鐸) under every grand roof corner
      const bx = sx * (roofHW - 0.10), bz = hallZC + sz * (roofHD - 0.10), by = rBaseY + 0.48;
      F.detail(bx, by - 0.28, bz, 0.08, 0.52, 0.08, BRONZE);
      F.detail(bx, by - 0.78, bz, 0.32, 0.56, 0.32, GOLD_MATTE, 0.18);
      F.detail(bx, by - 1.10, bz, 0.40, 0.14, 0.40, GOLD_DARK);
      F.detail(bx, by - 1.48, bz, 0.20, 0.48, 0.06, GOLD_LIGHT, 0.24);
      // Warm hanging corner eave lantern (軒下提灯)
      A.buildPaperLantern(F, sx * (roofHW - 1.9), rBaseY - 1.35, hallZC + sz * (roofHD - 1.6), 0.58, 0.86, '#ffae44', 0.30);
    }

    // Grand Main Ridge (大棟) with Layered Ridge Tiles, Golden Medallions & Multi-Part Sculpted Golden Onigawara!
    F.detail(0, rTopY + 0.36, hallZC, ridgeHW * 2 + 1.4, 0.64, 1.56, HINOKI_TOP);
    F.detail(0, rTopY + 0.82, hallZC, ridgeHW * 2 + 0.9, 0.34, 1.12, '#22140c');
    F.detail(0, rTopY + 1.08, hallZC, ridgeHW * 2 + 0.5, 0.22, 0.76, HINOKI_TOP);
    for (let x = -ridgeHW + 2.0; x <= ridgeHW - 2.0; x += 2.6) {
      F.detail(x, rTopY + 1.32, hallZC, 0.48, 0.32, 0.48, GOLD_MATTE, 0.20);
      F.detail(x, rTopY + 0.82, hallZC + 0.58, 0.34, 0.24, 0.08, GOLD_DARK);
      F.detail(x, rTopY + 0.82, hallZC - 0.58, 0.34, 0.24, 0.08, GOLD_DARK);
    }
    for (const sx of [-1, 1]) {
      const ox = sx * (ridgeHW + 0.48);
      F.detail(ox, rTopY + 0.96, hallZC, 1.12, 1.38, 1.24, HINOKI_TOP);
      F.detail(ox, rTopY + 1.88, hallZC, 0.86, 0.96, 0.86, GOLD_MATTE, 0.24);
      F.detail(ox, rTopY + 2.60, hallZC, 0.46, 0.62, 0.46, GOLD_LIGHT, 0.28);
      F.detail(ox, rTopY + 3.04, hallZC, 0.20, 0.34, 0.20, GOLD_LIGHT, 0.30);
    }

    // =========================================================================
    // 8. GRAND TWIN SYMMETRICAL CHIDORI-HAFU FRONT GABLE WINGS (倍密度・左右大千鳥破風)
    // =========================================================================
    for (const sx of [-1, 1]) {
      const wx = sx * 27.6, wz = 15.2, wHW = 7.6, wHD = 5.6, wH = 10.2;
      F.detail(wx, hallY + wH * 0.5, wz, wHW * 2 - 0.36, wH, wHD * 2 - 0.36, CEDAR_MID, 0, 0, NO_BOTTOM);
      for (const px of [-1, 1]) for (const pz of [-1, 1]) {
        F.detail(wx + px * wHW, hallY + wH * 0.5, wz + pz * wHD, 0.56, wH, 0.56, CEDAR_DARK);
      }
      F.detail(wx, hallY + wH - 1.45, wz + wHD - 0.04, wHW * 2 - 0.8, 1.75, 0.14, PLASTER);
      addCarvedRanma(wx, hallY + wH - 2.35, wz + wHD + 0.08, 9.6, 0.95, 0);
      addKumikoShoji(wx, hallY + 4.35, wz + wHD + 0.05, 9.6, 5.4, 0, 0.30);

      // Wing underside double-layer rafters & Tokyō brackets
      const wRoofY = hallY + wH + 0.26;
      const wEaveX = wHW + 2.9, wEaveZ = wHD + 2.6;
      for (let i = -20; i <= 20; i++) {
        const rx = wx + (i / 20) * (wEaveX - 0.3);
        F.detail(rx, wRoofY - 0.14, wz + wEaveZ * 0.68, 0.11, 0.14, 3.2, CEDAR_MID);
        F.detail(rx, wRoofY - 0.02, wz + wEaveZ * 0.82, 0.10, 0.12, 2.2, CEDAR_WARM);
      }

      // 20-step ultra-fine curved Chidori-hafu pediment (slab recessed -0.26m -> ZERO Z-fighting!)
      const gSteps = 20;
      for (let s = 0; s < gSteps; s++) {
        const u = s / (gSteps - 1);
        const curW = lerp(wEaveX, 0.42, Math.pow(u, 0.88) - 0.04 * Math.sin(u * Math.PI));
        const gy = wRoofY + s * 0.39;
        F.detail(wx, gy, wz - 0.16, curW * 2, 0.41, (wEaveZ - 0.22) * 2, HINOKI[s % HINOKI.length], 0, 0, NO_BOTTOM);
        // Sculpted curved bargeboards (破風板) & golden Rokuyo nail covers (六葉)
        for (const side of [-1, 1]) {
          F.detail(wx + side * curW, gy + 0.12, wz + wEaveZ + 0.24, 0.46, 0.42, 0.48, HINOKI_TOP);
          F.detail(wx + side * (curW - 0.18), gy - 0.08, wz + wEaveZ + 0.38, 0.22, 0.18, 0.12, GOLD_MATTE, 0.20);
          // Fine vertical roof wave ribs along wing slopes
          for (let rz = -wEaveZ + 0.6; rz <= wEaveZ - 0.6; rz += 1.05) {
            F.detail(wx + side * (curW + 0.06), gy + 0.10, wz + rz, 0.20, 0.16, 0.22, HINOKI_RIB);
          }
        }
        if (s > 0 && s < gSteps - 1) {
          const innerW = Math.max(0.45, (curW - 0.52) * 2);
          F.detail(wx, gy, wz + wEaveZ - 0.06, innerW, 0.38, 0.14, PLASTER);
          // Fine vertical wooden gable lattice struts (妻格子) strictly +0.12m proud of plaster!
          if (s < gSteps - 2) {
            const nL = Math.max(1, Math.floor(innerW / 0.92));
            for (let li = -nL; li <= nL; li++) {
              F.detail(wx + li * 0.48, gy, wz + wEaveZ + 0.08, 0.08, 0.38, 0.09, CEDAR_DARK);
            }
          }
        }
      }
      const apexY = wRoofY + (gSteps - 1) * 0.39;
      F.detail(wx, apexY + 0.42, wz, 0.94, 0.58, wEaveZ * 2 + 0.8, HINOKI_TOP);
      F.detail(wx, apexY + 0.98, wz + wEaveZ + 0.24, 0.70, 0.82, 0.70, GOLD_MATTE, 0.24);
      F.detail(wx, apexY + 1.54, wz + wEaveZ + 0.24, 0.34, 0.42, 0.34, GOLD_LIGHT, 0.28);
      // Multi-part sculpted Golden Gegyo pendant (懸魚)
      F.detail(wx, apexY - 0.58, wz + wEaveZ + 0.26, 1.24, 1.48, 0.28, GOLD_MATTE, 0.22);
      F.detail(wx, apexY - 1.55, wz + wEaveZ + 0.26, 0.64, 0.74, 0.24, GOLD_LIGHT, 0.24);
      F.detail(wx, apexY - 2.15, wz + wEaveZ + 0.26, 0.28, 0.42, 0.20, GOLD_LIGHT, 0.26);
      for (const side of [-1, 1]) {
        F.detail(wx + side * 0.68, apexY - 0.95, wz + wEaveZ + 0.24, 0.26, 0.72, 0.18, GOLD_DARK);
      }

      A.buildPaperLantern(F, sx * 20.6, hallY + 7.6, 21.2, 0.74, 1.06, '#ffae44', 0.30);
    }

    // Warm architectural uplighting & collider (unchanged exact bounds!)
    F.light(0, hallY + 7.0, 18.0, 1.0, 0.74, 0.32, 46.0, true, 0, 0.42);
    F.light(-27, hallY + 6.5, 22.0, 1.0, 0.72, 0.30, 34.0, true, 0, 0.34);
    F.light( 27, hallY + 6.5, 22.0, 1.0, 0.72, 0.30, 34.0, true, 0, 0.34);
    F.light(galX, 15.0, 12.0, 1.0, 0.74, 0.34, 24.0, true, 0, 0.28);
    F.collider(hw + 1.8, hd + 3.5, 0.6);

    // Export exact walkable navigation paths (approach -> Karahafu Gate -> Covered Climbing Gallery -> Open Stage Deck ONLY!)
    // STRICTLY clear of Main Hall (z<=10.2), both Chidori-hafu Wings (x=±20..±35.2, z=9.6..20.8) & Offertory Box!
    const stageDeckY = baseY + rY;       // Exact Hinoki stage deck top surface = baseY + 27.15!
    const galleryTopY = baseY + rY;      // Exact Top Entry Bridge floor surface = baseY + 27.15 (deltaY = 0.000m!)
    const sy = stageDeckY + 0.14;
    const gy0 = baseY + 0.14;
    const gm = baseY + 13.6 + 0.14;
    const navPaths = [
      // 1. Summit Approach -> Karahafu Entrance Gate
      [[cx + 14.0, gy0, cz + 34.0], [cx + 46.5, gy0, cz + 34.0]],
      // 2. Lower Covered Climbing Gallery (smoothly interpolated 1 step at a time!)
      [[cx + 46.5, gy0, cz + 34.0], [cx + 46.5, gm, cz + 16.0]],
      // 3. Mid Scenic Landing Pavilion
      [[cx + 46.5, gm, cz + 16.0], [cx + 46.5, gm, cz + 12.0]],
      // 4. Upper Covered Climbing Gallery -> Top Entry Landing (flush with stage deck!)
      [[cx + 46.5, gm, cz + 12.0], [cx + 46.5, sy, cz - 8.5]],
      // 5. East Stage Entrance Portal (through open railing z = -11.5..-5.5!)
      [[cx + 46.5, sy, cz - 8.5], [cx + 40.0, sy, cz - 8.5]],
      // 6. Open East Side Walkway (x = +40.0, strictly outside Main Hall x=37.2 & Right Wing x=35.2!)
      [[cx + 40.0, sy, cz - 8.5], [cx + 40.0, sy, cz + 24.5]],
      // 7. Grand Open Front Stage Promenade (z = +24.5, strictly in front of both Chidori-hafu Wings z=20.8!)
      [[cx + 40.0, sy, cz + 24.5], [cx + 14.0, sy, cz + 24.5]],
      [[cx + 14.0, sy, cz + 24.5], [cx - 14.0, sy, cz + 24.5]],
      [[cx - 14.0, sy, cz + 24.5], [cx - 38.5, sy, cz + 24.5]],
      // 8. Open Central Sanctuary Offering Courtyard (x = -14..+14, z = 15.0..24.5, clear of wings & offertory box!)
      [[cx + 14.0, sy, cz + 24.5], [cx + 14.0, sy, cz + 15.5]],
      [[cx + 14.0, sy, cz + 15.5], [cx - 14.0, sy, cz + 15.5]],
      [[cx - 14.0, sy, cz + 15.5], [cx - 14.0, sy, cz + 24.5]],
    ];
    // Strict 3D forbidden zones preventing ANY resident from ever clipping into Main Hall, Chidori-hafu wings, or stilts!
    const blockedZones = [
      // Main Hall solid core (z = -20.8 .. +10.8, x = -37.5 .. +37.5)
      { name: 'main_hall',  minX: cx - 37.5, maxX: cx + 37.5, minZ: cz - 20.8, maxZ: cz + 10.8, minY: baseY - 1.0, maxY: baseY + 80.0 },
      // Left & Right Chidori-hafu Front Gable Wings (x = ±19.6 .. ±35.6, z = +9.4 .. +21.2)
      { name: 'left_wing',  minX: cx - 35.6, maxX: cx - 19.6, minZ: cz + 9.4,  maxZ: cz + 21.2, minY: baseY - 1.0, maxY: baseY + 80.0 },
      { name: 'right_wing', minX: cx + 19.6, maxX: cx + 35.6, minZ: cz + 9.4,  maxZ: cz + 21.2, minY: baseY - 1.0, maxY: baseY + 80.0 },
      // Offertory Box & Bronze Incense Burner
      { name: 'offertory',  minX: cx - 5.5,  maxX: cx + 3.0,  minZ: cz + 9.5,  maxZ: cz + 12.2, minY: baseY + 25.0, maxY: baseY + 35.0 },
      // Ground-level Kakezukuri stilt forest & rear stone cliff (blocks ground walkers while allowing elevated stage walkers!)
      { name: 'kakezukuri', minX: cx - 42.5, maxX: cx + 42.5, minZ: cz - 26.0, maxZ: cz + 28.0, minY: baseY - 1.0, maxY: baseY + 26.5 },
    ];
    const elevatedDecks = [
      { minX: cx - 42.5, maxX: cx + 49.5, minZ: cz - 16.8, maxZ: cz + 36.5, minY: baseY + 0.05 },
      { minX: cx + 10.0, maxX: cx + 50.0, minZ: cz + 29.0, maxZ: cz + 39.0, minY: baseY - 1.0 },
    ];

    return {
      x: cx, y: baseY, z: cz, hw: hw + 2.0, hd: hd + 4.0,
      kind: 'kiyomizu_stage',
      stageY: sy,
      navPaths,
      elevatedDecks,
      blockedZones,
      audit: {
        stageDeckY: +stageDeckY.toFixed(3),
        galleryTopY: +galleryTopY.toFixed(3),
        deltaY: +Math.abs(galleryTopY - stageDeckY).toFixed(3),
        portalZRange: [cz - 11.5, cz - 5.5],
      },
    };
  }

  H.MasterKiyomizu = { build: buildMasterKiyomizuStage };
})();
