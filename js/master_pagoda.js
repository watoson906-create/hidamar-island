// Master Ultra-Fine Micro-Voxel Japanese Five-Story Pagoda (超微細・木造五重塔 v89)
// Standalone dedicated builder targeting ~3,200 - 4,800 crisp, non-coplanar microBoxes:
// - Ashlar stone plinth with varied stone blocks, overhanging kazuraishi coping, front & side staircases with giboshi posts
// - 5-tier golden-ratio taper (9.5% per tier) with proud columns, recessed white plaster, kumiko shoji doors & renji-mado lattices
// - 3-tier Mitesaki Tokyou (三手先斗組) bracket complexes & full-perimeter individual rafters (垂木) on all 5 tiers
// - Authentic Hon-gawara (本瓦葺き) tile ribs, eave-end round tiles, curved upturned corner hips (隅棟) & hanging golden windbells (風鐸)
// - Open-baluster vermilion koran railings with golden giboshi caps
// - Finely sculpted Sorin spire (露盤・伏鉢・請花・九輪・透かし水煙・宝珠)
(() => {
  'use strict';

  const H = (window.Hidamari = window.Hidamari || {});
  const { lerp, hash3 } = H.Math;
  const A = H.Arch;

  const NO_BOTTOM = 63 ^ (1 << 3);

  function buildMasterFiveStoryPagoda(cx, baseY, cz, yaw = 0) {
    const F = A.makeFrame(cx, baseY, cz, yaw, 1.0);

    // Refined traditional Kyoto pagoda palette (strictly balanced, zero blowout!)
    const VERM       = '#b83224';
    const VERM_DARK  = '#8e2419';
    const VERM_RAIL  = '#c63828';
    const CEDAR_DARK = '#3a2214';
    const CEDAR_MID  = '#52321e';
    const CEDAR_WARM = '#6a4329';
    const PLASTER    = '#f3ece0';
    const PLASTER_SH = '#e6decb';
    const GOLD_MATTE = '#d6a42c';
    const GOLD_LIGHT = '#e8bd42';
    const GOLD_DARK  = '#8f6718';
    const BRONZE     = '#595040';
    const TILE_DARK  = '#2d333d';
    const TILE_MID   = '#3c4452';
    const TILE_RIB   = '#4e5868';
    const TILE_CAP   = '#667182';
    const WASHI      = '#ffda88';
    const STONES     = ['#767b85', '#888d97', '#6c717b', '#969ba5', '#7f848e'];

    // Local rotated helper for 4 cardinal facades (face: 0=+Z, 1=+X, 2=-Z, 3=-X)
    const faceBox = (face, along, y, out, w, h, d, col, emit = 0, faces = 63) => {
      const ang = face * Math.PI * 0.5;
      const s = Math.sin(ang), c = Math.cos(ang);
      const lx = along * c + out * s;
      const lz = -along * s + out * c;
      const sx = Math.abs(s) > 0.5 ? d : w;
      const sz = Math.abs(s) > 0.5 ? w : d;
      F.detail(lx, y, lz, sx, h, sz, col, emit, 0, faces);
    };

    // =========================================================================
    // 1. ASHLAR STONE PLINTH (切石積み基壇) + OVERHANGING KAZURAISHI + STAIRS
    // =========================================================================
    const pHW = 10.2, pH = 2.8;
    // Recessed mortar core (0.16m inset so every stone block projects crisply!)
    F.detail(0, pH * 0.5, 0, (pHW - 0.16) * 2, pH - 0.04, (pHW - 0.16) * 2, '#5a5f68', 0, 0, NO_BOTTOM);
    const pCourses = 4;
    const ch = (pH - 0.24) / pCourses;
    for (let f = 0; f < 4; f++) {
      for (let c = 0; c < pCourses; c++) {
        const y = 0.12 + (c + 0.5) * ch;
        const off = (c % 2) * 1.15;
        const bw = 2.30;
        for (let u = -pHW + 0.10 + off; u < pHW - 0.20; u += bw) {
          const seg = Math.min(bw - 0.10, pHW - 0.10 - u);
          if (seg < 0.35) continue;
          const mid = u + seg * 0.5;
          const col = STONES[Math.floor(hash3(f * 31 + c * 11, Math.round(mid * 10), 7) * STONES.length)];
          faceBox(f, mid, y, pHW - 0.02, seg, ch - 0.07, 0.32, col);
        }
      }
      // Upper dressed kazuraishi (葛石) overhanging stone coping lip
      faceBox(f, 0, pH - 0.10, pHW + 0.16, pHW * 2 + 0.56, 0.24, 0.52, '#a3a8b2', 0, NO_BOTTOM);
      // Lower foundation base trim (地覆石)
      faceBox(f, 0, 0.14, pHW + 0.14, pHW * 2 + 0.44, 0.28, 0.42, '#696e78', 0, NO_BOTTOM);
    }
    // Crisp top granite deck (flush-safe +0.02 above mortar core)
    F.detail(0, pH - 0.02, 0, pHW * 2 + 0.20, 0.14, pHW * 2 + 0.20, '#90959f', 0, 0, NO_BOTTOM);

    // Front grand stone staircase (+Z, 7 crisp treads + stone cheek curbs + giboshi posts)
    const sSteps = 7, sW = 4.6;
    for (let s = 0; s < sSteps; s++) {
      const sy = (s + 0.5) * (pH / sSteps);
      const sz = pHW + 3.10 - s * 0.44;
      F.detail(0, sy * 0.5, sz, sW, sy, 0.46, '#717680', 0, 0, NO_BOTTOM);
      F.detail(0, sy + 0.04, sz, sW + 0.08, 0.10, 0.48, s % 2 ? '#a2a7b0' : '#9499a3', 0, 0, NO_BOTTOM);
    }
    for (const sx of [-1, 1]) {
      // Stepped stone cheek walls & terminal stone pillar with bronze-gold giboshi
      F.detail(sx * (sW * 0.5 + 0.28), pH * 0.44, pHW + 1.72, 0.46, pH * 0.88, 3.20, '#858a94', 0, 0, NO_BOTTOM);
      F.detail(sx * (sW * 0.5 + 0.28), pH * 0.90, pHW + 1.72, 0.54, 0.14, 3.30, '#a6abb4', 0, 0, NO_BOTTOM);
      F.detail(sx * (sW * 0.5 + 0.28), 0.72, pHW + 3.45, 0.52, 1.44, 0.52, '#8b909a');
      F.detail(sx * (sW * 0.5 + 0.28), 1.56, pHW + 3.45, 0.34, 0.28, 0.34, GOLD_MATTE, 0.14);
      F.detail(sx * (sW * 0.5 + 0.28), 1.78, pHW + 3.45, 0.20, 0.20, 0.20, GOLD_LIGHT, 0.16);
    }
    // Smaller side stone steps on ±X
    for (const f of [1, 3]) {
      for (let s = 0; s < 5; s++) {
        const sy = (s + 0.5) * (pH / 5);
        faceBox(f, 0, sy * 0.5, pHW + 2.1 - s * 0.42, 3.2, sy, 0.44, s % 2 ? '#989da7' : '#858a94', 0, NO_BOTTOM);
      }
    }

    // =========================================================================
    // 2. FIVE TAPERING STORIES (1階→5階: 9.5% GOLDEN-RATIO TAPER PER TIER!)
    // =========================================================================
    let curY = pH;
    for (let t = 0; t < 5; t++) {
      const hw = 7.4 * Math.pow(0.905, t);     // 7.40 -> 6.70 -> 6.06 -> 5.48 -> 4.96
      const th = 5.35 * Math.pow(0.945, t);    // 5.35 -> 5.06 -> 4.78 -> 4.52 -> 4.27
      const wallBot = t === 0 ? curY : curY - 0.85;
      const wallH = (curY + th) - wallBot;
      const wallMid = wallBot + wallH * 0.5;

      // 2A. RECESSED WHITE PLASTER CORE (inset -0.20m from column center -> deep relief!)
      F.detail(0, wallMid, 0, (hw - 0.20) * 2, wallH, (hw - 0.20) * 2, PLASTER, 0, 0, NO_BOTTOM);
      // Subtle recessed upper frieze band below brackets
      F.detail(0, curY + th - 0.48, 0, (hw - 0.16) * 2, 0.42, (hw - 0.16) * 2, PLASTER_SH, 0, 0, NO_BOTTOM);

      // 2B. 12 PROUD STRUCTURAL COLUMNS (4 corners + 2 bay columns per face) + NUKI & NAGESHI BEAMS
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
        F.detail(sx * (hw + 0.04), wallMid, sz * (hw + 0.04), 0.46, wallH, 0.46, CEDAR_DARK);
      }
      const bayX = hw * 0.35;
      for (let f = 0; f < 4; f++) {
        // Two proud vermilion intermediate bay columns per face
        for (const sgn of [-1, 1]) {
          faceBox(f, sgn * bayX, wallMid, hw + 0.03, 0.36, wallH, 0.36, VERM);
        }
        // Horizontal Nuki (貫) & Nageshi (長押) tie-beams (strictly between/proud of plaster, non-coplanar!)
        faceBox(f, 0, curY + 0.32,       hw - 0.04, hw * 2 - 0.40, 0.22, 0.18, CEDAR_DARK);
        faceBox(f, 0, curY + th * 0.72,  hw - 0.03, hw * 2 - 0.36, 0.20, 0.18, VERM_DARK);
        faceBox(f, 0, curY + th - 0.16,  hw + 0.04, hw * 2 + 0.14, 0.26, 0.24, VERM);

        // CENTER BAY: Fine Kumiko Lattice Shoji Door (組子障子扉, tasteful emit=0.30!)
        const doorW = bayX * 1.72, doorH = th * 0.56, doorY = curY + 0.46 + doorH * 0.5;
        faceBox(f, 0, doorY, hw - 0.12, doorW, doorH, 0.10, WASHI, 0.30);
        // Crisp outer door frame + fine vertical & horizontal kumiko mullions at hw - 0.01 (0.11m clear!)
        const vBars = t < 2 ? 5 : 4;
        for (let i = 0; i <= vBars; i++) {
          const bx = lerp(-doorW * 0.5, doorW * 0.5, i / vBars);
          faceBox(f, bx, doorY, hw - 0.01, (i === 0 || i === vBars) ? 0.14 : 0.07, doorH + 0.08, 0.10, CEDAR_DARK);
        }
        const hBars = 4;
        for (let j = 0; j <= hBars; j++) {
          const by = lerp(doorY - doorH * 0.5, doorY + doorH * 0.5, j / hBars);
          faceBox(f, 0, by, hw - 0.01, doorW + 0.08, (j === 0 || j === hBars) ? 0.14 : 0.07, 0.10, CEDAR_DARK);
        }

        // LEFT & RIGHT BAYS: Fine Vertical Lattice Renji-mado Windows (連子窓)
        const sideCenter = (bayX + hw) * 0.5;
        const winW = (hw - bayX) * 0.62, winH = th * 0.36, winY = curY + th * 0.48;
        for (const sgn of [-1, 1]) {
          const wx = sgn * sideCenter;
          faceBox(f, wx, winY, hw - 0.14, winW, winH, 0.08, '#281910'); // Deep recessed window box
          faceBox(f, wx, winY + winH * 0.5 + 0.06, hw - 0.03, winW + 0.14, 0.12, 0.14, CEDAR_DARK);
          faceBox(f, wx, winY - winH * 0.5 - 0.06, hw - 0.03, winW + 0.14, 0.12, 0.14, CEDAR_DARK);
          for (let r = 0; r < 4; r++) {
            const rx = wx + lerp(-winW * 0.40, winW * 0.40, r / 3);
            faceBox(f, rx, winY, hw - 0.04, 0.08, winH, 0.09, CEDAR_MID);
          }
        }
      }

      // 2C. OPEN-BALUSTER VERMILION KORAN RAILING (抜けた朱色の高欄: 縁板＋独立束柱＋架木・平桁＋金色擬宝珠!)
      const oW = hw + 1.24;
      F.detail(0, curY + 0.06, 0, oW * 2, 0.18, oW * 2, CEDAR_MID, 0, 0, NO_BOTTOM);
      for (let f = 0; f < 4; f++) {
        // Upper hokogi top rail (extends slightly past corners) & mid hirageta rail
        faceBox(f, 0, curY + 0.90, oW - 0.08, oW * 2 + 0.24, 0.13, 0.16, VERM_RAIL);
        faceBox(f, 0, curY + 0.50, oW - 0.08, oW * 2 - 0.16, 0.08, 0.08, VERM_DARK);
        // Individual open-spaced balusters (束柱) — clear daylight gaps between every post!
        const nPosts = Math.max(5, Math.round((oW * 2) / 1.35));
        for (let i = 0; i <= nPosts; i++) {
          const px = lerp(-(oW - 0.12), oW - 0.12, i / nPosts);
          faceBox(f, px, curY + 0.48, oW - 0.08, 0.11, 0.72, 0.11, VERM);
        }
      }
      // 4 Corner Golden Giboshi caps (擬宝珠)
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
        F.detail(sx * (oW - 0.08), curY + 1.04, sz * (oW - 0.08), 0.22, 0.16, 0.22, GOLD_MATTE, 0.14);
        F.detail(sx * (oW - 0.08), curY + 1.18, sz * (oW - 0.08), 0.13, 0.12, 0.13, GOLD_LIGHT, 0.18);
      }

      // 2D. THREE-TIER MITESAKI TOKYOU BRACKETS (三手先斗組) + FULL-PERIMETER RAFTERS (垂木)
      const eave = 3.65 - t * 0.24;
      const eaveOuter = hw + eave;
      const brkXs = [-hw * 0.92, -bayX, 0, bayX, hw * 0.92];
      for (let f = 0; f < 4; f++) {
        // 3 outward-stepping bracket tiers above every column & mid-bay
        for (const bx of brkXs) {
          // Tier 1: Daito & Hijiki
          faceBox(f, bx, curY + th - 0.62, hw + 0.30, 0.34, 0.22, 0.54, VERM_DARK);
          faceBox(f, bx, curY + th - 0.46, hw + 0.40, 0.88, 0.14, 0.24, VERM);
          // Tier 2: Stepped middle bracket
          faceBox(f, bx, curY + th - 0.32, hw + 0.72, 0.32, 0.20, 0.66, CEDAR_DARK);
          faceBox(f, bx, curY + th - 0.18, hw + 0.84, 1.06, 0.14, 0.26, VERM);
          // Tier 3: Outer eaves-supporting bracket
          faceBox(f, bx, curY + th - 0.04, hw + 1.24, 0.30, 0.20, 0.80, VERM_DARK);
        }
        // Horizontal outer purlin beam (桁) resting atop the 3rd bracket tier
        faceBox(f, 0, curY + th + 0.06, hw + 1.48, (hw + 1.56) * 2, 0.20, 0.26, CEDAR_DARK);

        // Full-perimeter individual underside rafters (垂木) radiating out to the eaves!
        const nRaf = Math.max(9, Math.round((eaveOuter * 2) / 1.18));
        const rafLen = eave * 0.86;
        const rafOut = hw + 0.52 + rafLen * 0.5;
        for (let r = 0; r <= nRaf; r++) {
          const rx = lerp(-(eaveOuter - 0.55), eaveOuter - 0.55, r / nRaf);
          faceBox(f, rx, curY + th + 0.16, rafOut, 0.13, 0.15, rafLen, CEDAR_WARM);
        }
      }

      // 2E. HON-GAWARA TILED ROOF (本瓦葺きの丸瓦・平瓦リブ) + UPTURNED CORNERS (反り) + GOLDEN WINDBELLS (風鐸)
      const rBaseY = curY + th + 0.28;
      const rCourses = 6;
      const rStepH = 0.44;
      let rTopY = rBaseY;
      // Inner solid dark-tile stepped pyramid core (zero gaps/light leaks!)
      for (let i = 0; i < rCourses; i++) {
        const u = i / (rCourses - 1);
        const curve = Math.pow(u, 1.25);
        const cHW = lerp(eaveOuter - 0.12, hw * 0.52, curve);
        const y = rBaseY + i * rStepH;
        F.detail(0, y, 0, cHW * 2, rStepH + 0.04, cHW * 2, i % 2 ? TILE_DARK : TILE_MID, 0, 0, NO_BOTTOM);
        rTopY = y + rStepH * 0.5;
      }

      // Raised Kawara tile ribs (丸瓦リブ) & eave-end circular tile caps (軒丸瓦) on ALL 4 slopes!
      const ribCols = Math.max(9, Math.round((eaveOuter * 2) / 1.42));
      for (let f = 0; f < 4; f++) {
        for (let c = 0; c <= ribCols; c++) {
          const frac = (c / ribCols) * 2 - 1; // -1 .. +1
          const absF = Math.abs(frac);
          // Graceful upward corner sweep (反り) increasing quadratically near the corners!
          const cornerLift = Math.pow(absF, 2.6) * 0.72;
          // Lower & mid & upper rib segments stepping up the roof slope
          for (let seg = 0; seg < 3; seg++) {
            const u0 = seg / 3;
            const cHW = lerp(eaveOuter, hw * 0.58, Math.pow(u0, 1.22));
            const along = frac * (cHW - 0.28);
            if (Math.abs(along) > cHW - 0.18) continue;
            const segY = rBaseY + seg * (rStepH * 1.75) + 0.22 + cornerLift * (1.0 - seg * 0.34);
            const segDepth = (eaveOuter - hw * 0.58) * 0.36;
            const segOut = cHW - segDepth * 0.44;
            faceBox(f, along, segY, segOut, 0.22, 0.16, segDepth, TILE_RIB, 0, NO_BOTTOM);
          }
          // Crisp eave-end round tile cap (軒丸瓦) along outer eave edge
          const capAlong = frac * (eaveOuter - 0.22);
          faceBox(f, capAlong, rBaseY + 0.12 + cornerLift, eaveOuter + 0.04, 0.26, 0.24, 0.22, TILE_CAP);
        }
      }

      // 4 Curved Diagonal Hip Ridges (隅棟) sweeping gracefully upward at the 4 corners + Onigawara + Windbells!
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
        for (let k = 0; k < 5; k++) {
          const uk = k / 4; // 0 = upper hip, 1 = upturned corner tip
          const pos = lerp(hw * 0.56, eaveOuter + 0.18, uk);
          const lift = Math.pow(uk, 2.4) * 1.02;
          const hy = lerp(rTopY + 0.05, rBaseY + 0.18, uk) + lift;
          F.detail(sx * pos, hy, sz * pos, 0.56, 0.34, 0.56, k === 4 ? TILE_CAP : TILE_RIB);
        }
        // Corner Onigawara ornament at the upturned tip
        const tip = eaveOuter + 0.22;
        F.detail(sx * tip, rBaseY + 1.38, sz * tip, 0.42, 0.42, 0.42, TILE_DARK);
        F.detail(sx * tip, rBaseY + 1.66, sz * tip, 0.26, 0.20, 0.26, GOLD_MATTE, 0.16);

        // Hanging Golden Windbell (風鐸) suspended under each upturned corner eave!
        const bx = sx * (eaveOuter - 0.12), bz = sz * (eaveOuter - 0.12);
        const by = rBaseY + 0.22;
        F.detail(bx, by - 0.18, bz, 0.07, 0.34, 0.07, BRONZE);                  // Suspension cord
        F.detail(bx, by - 0.52, bz, 0.24, 0.42, 0.24, GOLD_MATTE, 0.14);        // Flared bell body
        F.detail(bx, by - 0.76, bz, 0.30, 0.12, 0.30, GOLD_DARK);               // Bell lip
        F.detail(bx, by - 1.02, bz, 0.14, 0.32, 0.05, GOLD_LIGHT, 0.20);        // Golden wind-catcher plate
      }

      curY = rTopY - 0.42;
    }

    // =========================================================================
    // 3. FINELY SCULPTED GOLDEN SORIN SPIRE (相輪: 露盤・伏鉢・請花・九輪・透かし水煙・宝珠)
    // =========================================================================
    const sY = curY + 0.15;
    // 露盤 (Roban): Stepped square base pedestal
    F.detail(0, sY + 0.38, 0, 2.60, 0.76, 2.60, CEDAR_DARK);
    F.detail(0, sY + 0.88, 0, 2.15, 0.32, 2.15, BRONZE);
    F.detail(0, sY + 1.12, 0, 1.85, 0.22, 1.85, GOLD_DARK);

    // 伏鉢 (Fukubachi): Rounded multi-tier inverted bowl dome
    F.detail(0, sY + 1.38, 0, 1.56, 0.34, 1.56, GOLD_MATTE, 0.14);
    F.detail(0, sY + 1.66, 0, 1.24, 0.26, 1.24, GOLD_MATTE, 0.16);
    F.detail(0, sY + 1.86, 0, 0.90, 0.18, 0.90, GOLD_LIGHT, 0.18);

    // 請花 (Ukebana): 8 outward-flaring golden lotus petals
    for (let p = 0; p < 8; p++) {
      const a = (p / 8) * Math.PI * 2;
      F.box(Math.sin(a) * 0.68, sY + 2.14, Math.cos(a) * 0.68, 0.34, 0.32, 0.26, GOLD_LIGHT, 0.20, a);
    }

    // 擦管 (Sakka): Central spire mast
    F.detail(0, sY + 8.10, 0, 0.36, 12.6, 0.36, GOLD_MATTE, 0.20);

    // 九輪 (Kurin): 9 distinct, cleanly spaced tapering golden rings!
    for (let r = 0; r < 9; r++) {
      const rw = lerp(1.72, 1.14, r / 8);
      const ry = sY + 2.75 + r * 0.86;
      F.detail(0, ry, 0, rw, 0.22, rw, GOLD_LIGHT, 0.22);
      F.detail(0, ry + 0.14, 0, rw * 0.72, 0.08, rw * 0.72, GOLD_DARK);
    }

    // 水煙 (Suien): Delicate 4-wing openwork golden flame filigree (透かし彫り風)
    const suiY = sY + 10.65;
    for (let f = 0; f < 4; f++) {
      // Lower & upper filigree flame scrolls with open air gaps between them!
      faceBox(f, 0, suiY + 0.35, 0.68, 0.12, 0.95, 0.56, GOLD_LIGHT, 0.24);
      faceBox(f, 0, suiY + 1.05, 0.88, 0.10, 0.62, 0.36, GOLD_LIGHT, 0.26);
      faceBox(f, 0, suiY + 1.65, 0.62, 0.10, 0.58, 0.44, GOLD_MATTE, 0.24);
      faceBox(f, 0, suiY + 2.18, 0.38, 0.10, 0.44, 0.28, GOLD_LIGHT, 0.26);
    }

    // 竜舎 (Ryusha) & 宝珠 (Hoju): Crown jewel at the apex (tasteful emit=0.34!)
    F.detail(0, sY + 13.35, 0, 0.76, 0.34, 0.76, GOLD_DARK);
    F.detail(0, sY + 13.85, 0, 0.84, 0.68, 0.84, '#ffe27c', 0.32);
    F.detail(0, sY + 14.38, 0, 0.54, 0.44, 0.54, '#ffe892', 0.34);
    F.detail(0, sY + 14.74, 0, 0.24, 0.34, 0.24, '#fff0ad', 0.35);

    // Warm architectural uplighting & building collider
    F.light(0, 10.5, 8.5, 1.0, 0.74, 0.32, 28.0, true, 0, 0.38);
    F.light(0, 26.0, 6.5, 1.0, 0.76, 0.34, 24.0, true, 0, 0.28);
    F.collider(10.6, 10.6, 0.5);
    return { x: cx, y: baseY, z: cz, hw: 10.8, hd: 10.8, kind: 'kyoto_five_story_pagoda' };
  }

  H.MasterPagoda = { build: buildMasterFiveStoryPagoda };
})();
