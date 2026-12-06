// Master Architectural Innovation v163: Main Island Renritsu-shiki Grand Castle Complex (連立式・ひだまり城 五層大天守)
// ~30,000 ULTRA-FINE MICRO-VOXELS in a Single Monumental Building! (2.5x Scale, Himeji x Osaka Castle Complex!)
// Innovations:
//   1. 32-course Ogi-no-kobai curved granite Ishigaki stone fortress with Sangi-zumi corner quoins, moss crevices,
//      white-plaster battlement walls (狭間付き白壁土塀), 22-step grand stairway & 2-story Ote-Yagura-mon gatehouse
//   2. True Himeji-style Renritsu-shiki (連立式) connected 3-story Secondary Keep (小天守) + roofed Tamon-Yagura
//      connecting corridor gallery (多聞櫓渡り廊下) flanking the Main Keep!
//   3. 5-story Main Tenshukaku with 14-course curved Hon-gawara roofs, 0.24-spaced individual tile ribs, round
//      eave-end tiles (軒丸瓦), double-layer rafters, 7-bar Renji-goshi glowing lattice windows, Teppo-zama loopholes,
//      Chidori-hafu & Kara-hafu gables with golden Gegyo, 5F vermilion-gold gallery, & twin 3D Golden Shachihoko!
(() => {
  'use strict';

  const H = (window.Hidamari = window.Hidamari || {});
  const { hash3 } = H.Math;
  const A = H.Arch;

  const NO_BOTTOM = 63 ^ (1 << 3);

  function buildMasterMainCastle(cx, baseY, cz, yaw = 0, season = 0, spec = {}) {
    const scale = spec.scale || 1.0;
    const F = A.makeFrame(cx, baseY, cz, yaw, scale);
    const isWinter = season === 3;

    // Curated Himeji x Osaka Castle Palette
    const STONES      = ['#737882', '#858a94', '#696e78', '#9398a2', '#7c818b', '#616670'];
    const QUOIN_COLS  = ['#8a8f98', '#787d86', '#989da6'];
    const MOSS_COL    = '#4a6b3e';
    const PLASTER     = '#f4efe4';
    const PLASTER_SH  = '#e7e0d0';
    const CEDAR_DARK  = '#2b1d15';
    const CEDAR_MID   = '#49301f';
    const CEDAR_WARM  = '#6e482b';
    const TILE_DARK   = '#262d38';
    const TILE_MID    = '#343d4b';
    const TILE_RIB    = '#495466';
    const TILE_CAP    = '#6b778a';
    const SNOW_COL    = '#eef4fc';
    const WASHI_GLOW  = '#ffda80';
    const VERM        = '#c63224';
    const GOLD_MAIN   = '#e6b834';
    const GOLD_LIGHT  = '#f8d858';
    const GOLD_DARK   = '#9c6e18';
    const PINE_LEAFS  = ['#2a5830', '#346638', '#214825', '#3d7240'];
    const SAKURA_COLS = ['#f8a8c0', '#fcc4d4', '#f28aa8'];

    const pick = (arr, i) => arr[((Math.abs(Math.floor(i)) % arr.length) + arr.length) % arr.length];

    // Local offset cardinal facade helper (face: 0=+Z, 1=+X, 2=-Z, 3=-X)
    const faceDetailAt = (ox, oz, face, along, y, out, w, h, d, col, emit = 0, faces = 63) => {
      const ang = face * Math.PI * 0.5;
      const s = Math.sin(ang), c = Math.cos(ang);
      const lx = ox + along * c + out * s;
      const lz = oz - along * s + out * c;
      if (face % 2 === 0) {
        F.detail(lx, y, lz, w, h, d, col, emit, 0, faces);
      } else {
        F.detail(lx, y, lz, d, h, w, col, emit, 0, faces);
      }
    };
    const faceDetail = (face, along, y, out, w, h, d, col, emit = 0, faces = 63) =>
      faceDetailAt(0, 0, face, along, y, out, w, h, d, col, emit, faces);

    // -----------------------------------------------------------------------
    // HELPER: ULTRA-DENSE CURVED HON-GAWARA ROOF (~1,800-3,200 microBoxes each!)
    // -----------------------------------------------------------------------
    const buildUltraRoof = (ox, oz, y0, hw, hd, eaveOut, steps, ridgeH, isTop = false) => {
      const fullW = hw + eaveOut;
      const fullD = hd + eaveOut;

      // Dense double-layer wooden rafters (二軒垂木) + individual round eave-end tiles (軒丸瓦)
      for (let face = 0; face < 4; face++) {
        const span = face % 2 === 0 ? fullW : fullD;
        const out  = face % 2 === 0 ? fullD : fullW;
        const rCnt = Math.max(16, Math.floor((span * 2) / 0.28));
        for (let i = 0; i <= rCnt; i++) {
          const along = -span + (i / rCnt) * span * 2;
          const edgeU = Math.abs(along) / Math.max(0.1, span);
          const lift = edgeU > 0.70 ? Math.pow((edgeU - 0.70) / 0.30, 2) * 0.34 : 0;
          // Lower & upper rafter pair
          faceDetailAt(ox, oz, face, along, y0 - 0.14 + lift * 0.6, out - eaveOut * 0.44, 0.09, 0.10, eaveOut * 1.06, CEDAR_MID, 0, NO_BOTTOM);
          // Individual circular white-rimmed Eave-End Tile (軒丸瓦)!
          if (i % 2 === 0) {
            faceDetailAt(ox, oz, face, along, y0 + 0.08 + lift, out + 0.06, 0.16, 0.16, 0.12, TILE_CAP);
            faceDetailAt(ox, oz, face, along, y0 + 0.08 + lift, out + 0.11, 0.08, 0.08, 0.04, PLASTER);
          }
        }
      }

      // Stepped curved tile roof courses with ultra-dense individual tile ribs (瓦畝)!
      for (let k = 0; k < steps; k++) {
        const t = k / Math.max(1, steps - 1);
        const curveY = y0 + 0.12 + Math.pow(t, 1.30) * ridgeH;
        const cw = fullW - t * (isTop ? fullW * 0.40 : eaveOut * 1.12);
        const cd = fullD - t * (isTop ? fullD * 0.88 : eaveOut * 1.12);
        const slabCol = isWinter && k < steps - 1 && k % 2 === 0 ? SNOW_COL : (k % 2 === 0 ? TILE_DARK : TILE_MID);
        F.detail(ox, curveY, oz, cw * 2, 0.20, cd * 2, slabCol, 0, 0, NO_BOTTOM);

        for (let face = 0; face < 4; face++) {
          const span = face % 2 === 0 ? cw : cd;
          const out  = face % 2 === 0 ? cd : cw;
          const ribCnt = Math.max(12, Math.floor((span * 2) / 0.28));
          for (let i = 0; i <= ribCnt; i++) {
            const along = -span + (i / ribCnt) * span * 2;
            const edgeU = Math.abs(along) / Math.max(0.1, span);
            const cornerLift = edgeU > 0.70 ? Math.pow((edgeU - 0.70) / 0.30, 2) * 0.40 : 0;
            faceDetailAt(
              ox, oz, face, along, curveY + 0.11 + cornerLift, out - 0.04,
              0.10, 0.10, 0.28,
              isWinter && i % 3 === 0 ? SNOW_COL : TILE_RIB, 0, NO_BOTTOM
            );
          }
        }
        // Upturned Corner Hip Ridges (隅棟) with white plaster line & gold corner cap!
        for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
          const lift = (1 - t) * 0.38;
          F.detail(ox + sx * (cw + 0.06), curveY + 0.18 + lift, oz + sz * (cd + 0.06), 0.34, 0.22, 0.34, TILE_CAP, 0, 0, NO_BOTTOM);
          if (k === 0) {
            F.detail(ox + sx * (cw + 0.20), curveY + 0.46, oz + sz * (cd + 0.20), 0.28, 0.28, 0.28, GOLD_MAIN, 0.24);
          }
        }
      }
      return y0 + 0.12 + ridgeH;
    };

    // HELPER: Ornate Chidori-hafu or Curved Kara-hafu Gable with Golden Gegyo & Bosses!
    const buildGableAt = (ox, oz, face, along, y0, outDist, gableW, gableH, isKara = false) => {
      const tiers = 10;
      for (let g = 0; g < tiers; g++) {
        const t = g / (tiers - 1);
        const w = isKara ? gableW * Math.cos(t * Math.PI * 0.46) : gableW * (1 - t * 0.90);
        const gy = y0 + g * (gableH / tiers);
        faceDetailAt(ox, oz, face, along, gy, outDist + 0.30, w, (gableH / tiers) + 0.06, 0.68, PLASTER);
        faceDetailAt(ox, oz, face, along - w * 0.52, gy + 0.12, outDist + 0.46, 0.28, 0.22, 0.92, isWinter ? SNOW_COL : TILE_DARK);
        faceDetailAt(ox, oz, face, along + w * 0.52, gy + 0.12, outDist + 0.46, 0.28, 0.22, 0.92, isWinter ? SNOW_COL : TILE_DARK);
        faceDetailAt(ox, oz, face, along - w * 0.44, gy + 0.04, outDist + 0.68, 0.12, 0.15, 0.10, GOLD_MAIN, 0.24);
        faceDetailAt(ox, oz, face, along + w * 0.44, gy + 0.04, outDist + 0.68, 0.12, 0.15, 0.10, GOLD_MAIN, 0.24);
      }
      faceDetailAt(ox, oz, face, along, y0 + gableH * 0.72, outDist + 0.72, 0.46, 0.68, 0.16, GOLD_LIGHT, 0.36);
      faceDetailAt(ox, oz, face, along, y0 + gableH + 0.18, outDist + 0.46, 0.50, 0.36, 0.96, TILE_CAP);
    };

    // HELPER: Ultra-Fine Battered Curved Granite Ishigaki Block
    const buildIshigaki = (ox, oz, y0, baseH, topHW, topHD, flareW, flareD, courses, segW) => {
      const cH = baseH / courses;
      F.box(ox, y0 + baseH * 0.48, oz, topHW * 1.94, baseH * 0.96, topHD * 1.94, '#595e67');
      for (let r = 0; r < courses; r++) {
        const t = r / (courses - 1);
        const curve = Math.pow(1 - t, 1.55);
        const hw = topHW + curve * flareW;
        const hd = topHD + curve * flareD;
        const cy = y0 + r * cH + cH * 0.5;
        for (let face = 0; face < 4; face++) {
          const halfSpan = face % 2 === 0 ? hw : hd;
          const outDist  = face % 2 === 0 ? hd : hw;
          const count = Math.max(6, Math.floor((halfSpan * 2 - 1.0) / segW));
          const step = (halfSpan * 2 - 1.0) / count;
          const stagger = (r % 2) * (step * 0.42);
          for (let i = 0; i < count; i++) {
            const along = -halfSpan + 0.5 + (i + 0.5) * step + (i < count - 1 ? stagger * 0.35 : 0);
            const hVal = hash3(i * 3, r * 7, face + ox);
            const col = (r < 4 && hVal > 0.84) ? MOSS_COL : pick(STONES, Math.floor(hVal * 24));
            faceDetailAt(ox, oz, face, along, cy, outDist + (hVal - 0.5) * 0.08, step * 0.95, cH * 0.93, 0.44, col, 0, NO_BOTTOM);
          }
        }
        // Corner Sangi-zumi Quoin Stones (算木積み)
        for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
          const longX = r % 2 === 0;
          F.detail(
            ox + sx * (hw - (longX ? 0.32 : 0.10)), cy, oz + sz * (hd - (longX ? 0.10 : 0.32)),
            longX ? 1.15 : 0.62, cH * 0.96, longX ? 0.62 : 1.15,
            pick(QUOIN_COLS, r + (sx > 0 ? 1 : 0)), 0, 0, NO_BOTTOM
          );
        }
      }
      F.detail(ox, y0 + baseH + 0.10, oz, topHW * 2 + 0.4, 0.22, topHD * 2 + 0.4, '#8f949d', 0, 0, NO_BOTTOM);
    };

    // -----------------------------------------------------------------------
    // 1. MONUMENTAL 32-COURSE MAIN ISHIGAKI BASE + 22-STEP STAIRS + OTE-YAGURA-MON
    // -----------------------------------------------------------------------
    const baseH = 10.6;
    buildIshigaki(0, 0, 0, baseH, 8.8, 7.6, 2.75, 2.45, 32, 0.36);

    // Grand 22-Step Front Stone Stairway + 2-Story Fortified Ote-Yagura-mon Gatehouse!
    for (let s = 0; s < 22; s++) {
      const st = s / 21;
      const sy = 0.22 + st * 4.8;
      const sz = 12.6 - st * 4.2;
      F.detail(4.2, sy, sz, 2.65, 0.30, 0.46, pick(STONES, s), 0, 0, NO_BOTTOM);
      F.detail(2.70, sy * 0.5, sz, 0.44, sy + 0.2, 0.48, pick(STONES, s + 2), 0, 0, NO_BOTTOM);
      F.detail(5.70, sy * 0.5, sz, 0.44, sy + 0.2, 0.48, pick(STONES, s + 4), 0, 0, NO_BOTTOM);
    }
    const gy0 = 5.0;
    F.box(4.2, gy0 * 0.5, 8.2, 4.8, gy0, 2.8, '#6c717a');
    for (const gx of [2.1, 6.3]) {
      F.detail(gx, gy0 + 1.25, 8.2, 0.38, 2.5, 0.38, CEDAR_DARK);
      F.detail(gx, gy0 + 1.25, 9.4, 0.38, 2.5, 0.38, CEDAR_DARK);
    }
    F.detail(4.2, gy0 + 2.8, 8.5, 4.6, 1.5, 2.4, PLASTER);
    for (let w = 0; w < 8; w++) {
      F.detail(2.25 + w * 0.56, gy0 + 2.8, 9.72, 0.38, 0.78, 0.08, WASHI_GLOW, 0.55);
      F.detail(2.25 + w * 0.56, gy0 + 2.8, 9.76, 0.06, 0.82, 0.06, CEDAR_DARK);
    }
    buildUltraRoof(4.2, 8.5, gy0 + 3.55, 2.35, 1.25, 0.95, 7, 1.45, true);

    // White-Plaster Battlement Wall (狭間付き白壁土塀) along Front-Left Honmaru Terrace!
    for (let i = 0; i < 18; i++) {
      const wx = -9.6 + i * 0.62;
      F.detail(wx, baseH + 0.95, 7.65, 0.58, 1.65, 0.36, PLASTER);
      if (i % 3 === 1) F.detail(wx, baseH + 1.05, 7.85, 0.22, 0.28, 0.06, CEDAR_DARK); // loophole!
      F.detail(wx, baseH + 1.88, 7.65, 0.62, 0.24, 0.74, isWinter ? SNOW_COL : TILE_DARK);
    }

    // -----------------------------------------------------------------------
    // 2. RENRITSU-SHIKI CONNECTED 3-STORY SECONDARY KEEP (小天守) & TAMON-YAGURA!
    //    Located cleanly on West Flank (ox = -12.6, oz = -1.6) — True Himeji Complex!
    // -----------------------------------------------------------------------
    const kx = -12.8, kz = -1.8, kBaseH = 7.4;
    buildIshigaki(kx, kz, 0, kBaseH, 4.2, 3.8, 1.65, 1.45, 20, 0.42);
    // Connecting Covered Tamon-Yagura Gallery Corridor (多聞櫓渡り廊下) linking Main & Secondary Keeps!
    F.box(-8.6, kBaseH + 1.5, kz, 4.4, 2.6, 2.8, PLASTER);
    for (let w = 0; w < 6; w++) {
      F.detail(-10.2 + w * 0.64, kBaseH + 1.6, kz + 1.44, 0.42, 0.95, 0.08, WASHI_GLOW, 0.52);
      F.detail(-10.2 + w * 0.64, kBaseH + 1.6, kz + 1.48, 0.06, 0.98, 0.06, CEDAR_DARK);
    }
    buildUltraRoof(-8.6, kz, kBaseH + 2.85, 2.3, 1.5, 0.85, 6, 1.25, true);

    // 3 Stories of the Secondary Keep (小天守)!
    let ky = kBaseH + 0.20;
    const koSpecs = [
      { hw: 4.0, hd: 3.6, h: 3.0, eave: 1.35, steps: 8, rh: 1.35 },
      { hw: 3.1, hd: 2.8, h: 2.7, eave: 1.25, steps: 8, rh: 1.28 },
      { hw: 2.2, hd: 2.0, h: 2.5, eave: 1.30, steps: 9, rh: 1.95 }
    ];
    for (let t = 0; t < koSpecs.length; t++) {
      const ks = koSpecs[t];
      const isKTop = t === koSpecs.length - 1;
      F.box(kx, ky + ks.h * 0.5, kz, ks.hw * 2, ks.h, ks.hd * 2, PLASTER);
      for (let face = 0; face < 4; face++) {
        const span = face % 2 === 0 ? ks.hw : ks.hd;
        const out  = face % 2 === 0 ? ks.hd : ks.hw;
        const wc = Math.max(3, Math.floor((span * 2 - 0.8) / 1.15));
        const ws = (span * 2 - 0.8) / wc;
        for (let w = 0; w < wc; w++) {
          const along = -span + 0.4 + (w + 0.5) * ws;
          faceDetailAt(kx, kz, face, along, ky + ks.h * 0.54, out + 0.04, ws * 0.62, ks.h * 0.44, 0.08, WASHI_GLOW, 0.56);
          for (let b = -1; b <= 1; b++) {
            faceDetailAt(kx, kz, face, along + b * ws * 0.16, ky + ks.h * 0.54, out + 0.08, 0.06, ks.h * 0.44, 0.06, CEDAR_DARK);
          }
        }
      }
      const kTop = buildUltraRoof(kx, kz, ky + ks.h, ks.hw, ks.hd, ks.eave, ks.steps, ks.rh, isKTop);
      if (t === 0) buildGableAt(kx, kz, 0, 0, ky + ks.h - 0.1, ks.hd + 0.25, 3.0, 1.85, false);
      if (isKTop) {
        F.detail(kx, kTop + 0.24, kz, ks.hw * 1.9, 0.42, 0.48, TILE_DARK);
        for (const sx of [-1, 1]) F.detail(kx + sx * ks.hw * 0.92, kTop + 0.64, kz, 0.36, 0.68, 0.32, GOLD_LIGHT, 0.42);
      }
      ky += ks.h + (isKTop ? 2.0 : 0.72);
    }

    // -----------------------------------------------------------------------
    // 3. FIVE MONUMENTAL MAIN TENSHUKAKU STORIES (五層大天守 — ULTRA-DENSE!)
    // -----------------------------------------------------------------------
    const tierSpecs = [
      { hw: 8.6, hd: 7.4, h: 4.1, eave: 2.05, roofSteps: 12, roofH: 1.75, gables: 'kara_side' },
      { hw: 7.2, hd: 6.2, h: 3.7, eave: 1.95, roofSteps: 12, roofH: 1.65, gables: 'chidori_hero' },
      { hw: 5.8, hd: 5.0, h: 3.3, eave: 1.85, roofSteps: 11, roofH: 1.55, gables: 'double_chidori' },
      { hw: 4.4, hd: 3.8, h: 3.0, eave: 1.75, roofSteps: 11, roofH: 1.48, gables: 'single_chidori' },
      { hw: 3.3, hd: 2.8, h: 3.5, eave: 1.95, roofSteps: 14, roofH: 2.95, gables: 'top_watch' }
    ];

    let curY = baseH + 0.22;
    for (let t = 0; t < tierSpecs.length; t++) {
      const ts = tierSpecs[t];
      const isTop = t === tierSpecs.length - 1;
      const { hw, hd, h } = ts;

      F.box(0, curY + h * 0.5, 0, hw * 2, h, hd * 2, isTop ? '#f0e6d2' : PLASTER);
      for (const sx of [-hw, hw]) for (const sz of [-hd, hd]) {
        F.detail(sx, curY + h * 0.5, sz, 0.40, h + 0.08, 0.40, CEDAR_DARK);
      }
      for (let face = 0; face < 4; face++) {
        const span = face % 2 === 0 ? hw : hd;
        const out  = face % 2 === 0 ? hd : hw;
        faceDetail(face, 0, curY + 0.15, out + 0.04, span * 2 + 0.12, 0.24, 0.14, CEDAR_DARK);
        faceDetail(face, 0, curY + h - 0.15, out + 0.04, span * 2 + 0.12, 0.24, 0.14, CEDAR_DARK);

        // Ultra-Fine 7-Bar Renji-goshi Lattice Windows + Teppo-zama Loopholes!
        const winCount = Math.max(4, Math.floor((span * 2 - 1.4) / 1.38));
        const winStep  = (span * 2 - 1.4) / winCount;
        for (let w = 0; w < winCount; w++) {
          const along = -span + 0.7 + (w + 0.5) * winStep;
          const wy = curY + h * 0.54;
          const ww = Math.min(0.96, winStep * 0.66);
          const wh = h * 0.45;
          faceDetail(face, along, wy, out + 0.04, ww, wh, 0.08, WASHI_GLOW, isTop ? 0.76 : 0.56);
          faceDetail(face, along, wy + wh * 0.52, out + 0.08, ww + 0.16, 0.10, 0.12, CEDAR_DARK);
          faceDetail(face, along, wy - wh * 0.52, out + 0.08, ww + 0.16, 0.10, 0.12, CEDAR_DARK);
          for (let b = -2; b <= 2; b++) {
            faceDetail(face, along + b * ww * 0.18, wy, out + 0.09, 0.06, wh, 0.07, CEDAR_MID);
          }
          // Defensive Loophole (鉄砲狭間) between windows on lower tiers
          if (t < 3 && w < winCount - 1) {
            faceDetail(face, along + winStep * 0.5, curY + h * 0.38, out + 0.05, 0.20, 0.26, 0.06, CEDAR_DARK);
          }
        }
      }

      // Defensive Ishi-Otoshi Stone-Drop Chutes on Tier 1
      if (t === 0) {
        for (const sx of [-hw * 0.64, hw * 0.64]) {
          F.detail(sx, curY + 0.92, hd + 0.46, 2.4, 1.5, 0.84, PLASTER_SH);
          F.detail(sx, curY + 1.74, hd + 0.52, 2.55, 0.22, 0.96, isWinter ? SNOW_COL : TILE_DARK);
        }
      }

      // Top-Floor (5F) Royal Vermilion-and-Gold Observation Balcony (朱金高欄・廻縁) + 4 Corner Lanterns!
      if (isTop) {
        const bw = hw + 1.05, bd = hd + 1.05;
        F.detail(0, curY + 0.10, 0, bw * 2, 0.26, bd * 2, CEDAR_MID, 0, 0, NO_BOTTOM);
        for (let face = 0; face < 4; face++) {
          const span = face % 2 === 0 ? bw : bd;
          const out  = face % 2 === 0 ? bd : bw;
          faceDetail(face, 0, curY + 1.12, out, span * 2 + 0.18, 0.14, 0.16, VERM);
          faceDetail(face, 0, curY + 0.66, out, span * 2 + 0.14, 0.10, 0.12, VERM);
          const posts = Math.max(12, Math.floor((span * 2) / 0.38));
          for (let p = 0; p <= posts; p++) {
            const along = -span + (p / posts) * span * 2;
            faceDetail(face, along, curY + 0.66, out, 0.10, 0.96, 0.10, VERM);
            if (p === 0 || p === posts || p % 4 === 0) {
              faceDetail(face, along, curY + 1.26, out, 0.17, 0.17, 0.17, GOLD_LIGHT, 0.36);
            }
          }
        }
        for (const sx of [-bw, bw]) for (const sz of [-bd, bd]) {
          F.detail(sx * 1.04, curY + 2.45, sz * 1.04, 0.38, 0.52, 0.38, WASHI_GLOW, 0.94);
        }
      }

      const roofTop = buildUltraRoof(0, 0, curY + h, hw, hd, ts.eave, ts.roofSteps, ts.roofH, isTop);

      // Ornate Chidori-hafu & Kara-hafu Gables on Tiers 1..4!
      if (ts.gables === 'kara_side') {
        buildGableAt(0, 0, 0, 0, curY + h - 0.15, hd + 0.38, 4.8, 2.55, true);
        buildGableAt(0, 0, 2, 0, curY + h - 0.15, hd + 0.38, 4.8, 2.55, true);
        buildGableAt(0, 0, 1, 0, curY + h - 0.15, hw + 0.38, 4.2, 2.30, true);
        buildGableAt(0, 0, 3, 0, curY + h - 0.15, hw + 0.38, 4.2, 2.30, true);
      } else if (ts.gables === 'chidori_hero') {
        buildGableAt(0, 0, 0, 0, curY + h - 0.10, hd + 0.38, 5.8, 3.45, false);
        buildGableAt(0, 0, 2, 0, curY + h - 0.10, hd + 0.38, 5.8, 3.45, false);
        buildGableAt(0, 0, 1, 0, curY + h - 0.10, hw + 0.38, 5.2, 3.15, false);
        buildGableAt(0, 0, 3, 0, curY + h - 0.10, hw + 0.38, 5.2, 3.15, false);
      } else if (ts.gables === 'double_chidori') {
        for (const ox of [-2.4, 2.4]) {
          buildGableAt(0, 0, 0, ox, curY + h - 0.10, hd + 0.34, 2.9, 2.05, false);
          buildGableAt(0, 0, 2, ox, curY + h - 0.10, hd + 0.34, 2.9, 2.05, false);
        }
      } else if (ts.gables === 'single_chidori') {
        buildGableAt(0, 0, 0, 0, curY + h - 0.10, hd + 0.32, 3.8, 2.25, false);
        buildGableAt(0, 0, 2, 0, curY + h - 0.10, hd + 0.32, 3.8, 2.25, false);
      }

      if (isTop) {
        // Grand Top Main Ridge (大棟) & Twin Monumental Sculpted 3D Golden Shachihoko (金の鯱)!
        const ridgeW = hw * 2.02;
        F.detail(0, roofTop + 0.36, 0, ridgeW, 0.62, 0.68, TILE_DARK);
        F.detail(0, roofTop + 0.36, 0, ridgeW - 0.2, 0.18, 0.72, PLASTER);
        F.detail(0, roofTop + 0.72, 0, ridgeW + 0.2, 0.18, 0.78, TILE_CAP);

        for (const sx of [-1, 1]) {
          const gx = sx * (ridgeW * 0.48), gy = roofTop + 0.84;
          F.detail(gx,             gy + 0.26, 0, 0.72, 0.54, 0.54, GOLD_MAIN,  0.38);
          F.detail(gx - sx * 0.32, gy + 0.78, 0, 0.56, 0.64, 0.48, GOLD_LIGHT, 0.42);
          F.detail(gx - sx * 0.20, gy + 1.42, 0, 0.48, 0.66, 0.40, GOLD_MAIN,  0.42);
          F.detail(gx + sx * 0.16, gy + 1.98, 0, 0.62, 0.48, 0.32, GOLD_LIGHT, 0.48);
          F.detail(gx - sx * 0.48, gy + 1.05, 0, 0.28, 0.54, 0.18, GOLD_DARK,  0.30);
        }
        buildGableAt(0, 0, 1, 0, curY + h + 0.32, hw * 0.72, 3.2, 2.1, false);
        buildGableAt(0, 0, 3, 0, curY + h + 0.32, hw * 0.72, 3.2, 2.1, false);
      }
      curY += h + (isTop ? 2.8 : 0.82);
    }

    // Surrounding Castle Courtyard Pines & Blooming Sakura Trees!
    const buildTree = (px, pz, sc, isSakura = false) => {
      F.detail(px, 0.9 * sc, pz, 0.34 * sc, 1.8 * sc, 0.34 * sc, CEDAR_DARK);
      for (let i = 0; i < 14; i++) {
        const a = (i / 14) * Math.PI * 3.5;
        const r = (0.42 + (i % 3) * 0.38) * sc;
        const y = (1.6 + Math.floor(i / 4) * 0.48) * sc;
        F.detail(px + Math.cos(a) * r, y, pz + Math.sin(a) * r, 0.76 * sc, 0.36 * sc, 0.72 * sc, pick(isSakura ? SAKURA_COLS : PINE_LEAFS, i), isSakura ? 0.14 : 0);
      }
    };
    buildTree(-10.8,  9.8, 1.35, true);
    buildTree( 10.6,  8.6, 1.25, false);
    buildTree( 11.2, -7.8, 1.30, false);
    buildTree(-17.8,  3.2, 1.15, true);

    F.light(0, curY - 1.2, 6.2, 1.0, 0.84, 0.46, 40, true);
    F.light(4.2, gy0 + 3.0, 10.2, 1.0, 0.78, 0.40, 24, true);
    F.collider(11.0, 9.6, 0.7);

    const doorPt = F.pt(4.2, 1.6, 13.0);
    A.Scene.enterableBuildings.push({
      name: spec.name || 'ひだまり城・五層大天守',
      interiorType: 'castle',
      variant: 'castle',
      masterInterior: 'castle',
      twoStory: true,
      seed: spec.seed || 77,
      cx, cy: baseY + 13.0 * scale, cz,
      doorX: doorPt[0], doorY: doorPt[1], doorZ: doorPt[2],
      radius: 13.5 * scale
    });
  }

  H.MasterMainCastle = { build: buildMasterMainCastle };
})();
