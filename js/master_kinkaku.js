// Master Ultra-Fine Micro-Voxel Kinkaku-ji Golden Pavilion (超微細・金閣 v92)
// Standalone dedicated masterpiece (~8,500 - 11,500 crisp, non-coplanar microBoxes, ZERO Z-fighting!):
// - 1.25x monumental scale set on a multi-tone dressed ashlar stone lake island plinth in the Mirror Lake
// - 1F (法水院 Shinden-zukuri): open front interior revealing woven tatami mats, golden Amida altar & warm lanterns,
//   bright white plaster walls, proud dark cedar columns, plank-by-plank wooden engawa, open-baluster koran,
//   plus left overhanging roofed fishing pavilion "Sosei" (漱清) & scenic lake-viewing stone bridge approach
// - 2F (潮音洞) & 3F (究竟頂): individual multi-tone gold-leaf wall panels (emit 0.09..0.13, ZERO blowout!),
//   open-baluster golden koran railings, and 12 sculpted arched Kato-mado (花頭窓) cusped windows with warm interior glow
// - 3-story Kokera-buki (こけら葺き) deeply upturned curved roofs with ultra-dense shingle courses,
//   full-perimeter 3-tier Mitesaki Tokyou brackets & double-layer rafters, hanging golden windbells (風鐸),
//   and a finely sculpted 3D Golden Phoenix (鳳凰) at the apex
// - Mirror Lake garden演出: 2 Ashiharajima-style mossy rock islets with miniature sculpted Japanese garden pines
(() => {
  'use strict';

  const H = (window.Hidamari = window.Hidamari || {});
  const { lerp, hash3 } = H.Math;
  const A = H.Arch;

  const NO_BOTTOM = 63 ^ (1 << 3);

  function buildMasterKinkakuPavilion(cx, baseY, cz, yaw = 0) {
    const F = A.makeFrame(cx, baseY, cz, yaw, 1.0);

    // Curated Kyoto Kinkaku-ji palette (strictly balanced, zero blowout!)
    const GOLD_TILES = ['#d4a228', '#dfb034', '#ca9820', '#e5b83c', '#d9a92d', '#c7931c'];
    const GOLD_RAIL  = '#dfb032';
    const GOLD_LIGHT = '#ecc34a';
    const GOLD_TRIM  = '#7e5612';
    const GOLD_DARK  = '#62410c';
    const PLASTER    = '#f3ece0';
    const CEDAR_DARK = '#361f12';
    const CEDAR_MID  = '#4d301d';
    const CEDAR_WARM = '#694329';
    const PLANK_COLS = ['#6c4628', '#764e2e', '#623f24', '#7d5433'];
    const KOKERA     = ['#3f2a1b', '#4a3220', '#362316', '#543925', '#442e1d'];
    const KOKERA_TOP = '#2b1b11';
    const TATAMI_A   = '#b8b474';
    const TATAMI_B   = '#c2be7e';
    const TATAMI_RIM = '#352f28';
    const WASHI      = '#ffda88';
    const BRONZE     = '#595040';
    const STONES     = ['#757a84', '#878c96', '#6b707a', '#959aa4', '#7e838d'];
    const MOSS_ROCK  = ['#626e64', '#727e74', '#58645a', '#7c847e'];
    const PINE_LEAFS = ['#2c5830', '#356638', '#244a28', '#3e7240'];

    // 1.25x Monumental Scale!
    const hw = 20.5, hd = 16.0;

    // Cardinal facade helper (face: 0=+Z, 1=+X, 2=-Z, 3=-X)
    const faceBox = (face, along, y, out, w, h, d, col, emit = 0, faces = 63) => {
      const ang = face * Math.PI * 0.5;
      const s = Math.sin(ang), c = Math.cos(ang);
      const lx = along * c + out * s;
      const lz = -along * s + out * c;
      const sx = Math.abs(s) > 0.5 ? d : w;
      const sz = Math.abs(s) > 0.5 ? w : d;
      F.detail(lx, y, lz, sx, h, sz, col, emit, 0, faces);
    };

    // Fine non-coplanar kumiko shoji (mullions +0.08m proud of washi!)
    const addKumiko = (face, along, y, out, w, h, emit = 0.30, frameCol = CEDAR_DARK) => {
      faceBox(face, along, y, out, w, h, 0.10, WASHI, emit);
      const cols = Math.max(3, Math.round(w / 1.15));
      const rows = Math.max(3, Math.round(h / 1.15));
      for (let i = 0; i <= cols; i++) {
        const u = lerp(-w * 0.5, w * 0.5, i / cols);
        faceBox(face, along + u, y, out + 0.08, (i === 0 || i === cols) ? 0.14 : 0.07, h + 0.08, 0.09, frameCol);
      }
      for (let j = 0; j <= rows; j++) {
        const v = lerp(-h * 0.5, h * 0.5, j / rows);
        faceBox(face, along, y + v, out + 0.08, w + 0.08, (j === 0 || j === rows) ? 0.14 : 0.07, 0.09, frameCol);
      }
    };

    // Sculpted arched Kato-mado (花頭窓) cusped Zen window on 3F!
    const addKatoMado = (face, along, yBot, out, w, h) => {
      // Recessed warm glowing inner lattice
      faceBox(face, along, yBot + h * 0.46, out - 0.04, w * 0.86, h * 0.82, 0.10, WASHI, 0.32);
      // Fine vertical & horizontal kumiko mullions inside the arched window
      for (let i = -2; i <= 2; i++) {
        faceBox(face, along + i * (w * 0.17), yBot + h * 0.44, out + 0.04, 0.07, h * 0.78, 0.08, GOLD_DARK);
      }
      for (let j = 1; j <= 3; j++) {
        faceBox(face, along, yBot + h * (j * 0.20), out + 0.04, w * 0.84, 0.07, 0.08, GOLD_DARK);
      }
      // Side jambs & sill
      faceBox(face, along - w * 0.48, yBot + h * 0.36, out + 0.08, 0.18, h * 0.72, 0.16, GOLD_TRIM);
      faceBox(face, along + w * 0.48, yBot + h * 0.36, out + 0.08, 0.18, h * 0.72, 0.16, GOLD_TRIM);
      faceBox(face, along, yBot - 0.06, out + 0.08, w + 0.24, 0.18, 0.20, GOLD_TRIM);
      // Iconic 7-step bell-curve cusped arch crown (花頭曲線!)
      const archSegs = 7;
      for (let k = 0; k < archSegs; k++) {
        const u = k / (archSegs - 1); // 0=base of arch, 1=pointed cusp apex
        const span = lerp(w * 0.96, 0.24, Math.pow(u, 0.85));
        const ay = yBot + h * 0.70 + u * (h * 0.36);
        faceBox(face, along - span * 0.5, ay, out + 0.09, 0.24, 0.20, 0.16, GOLD_TRIM);
        faceBox(face, along + span * 0.5, ay, out + 0.09, 0.24, 0.20, 0.16, GOLD_TRIM);
      }
      faceBox(face, along, yBot + h * 1.12, out + 0.10, 0.34, 0.26, 0.18, GOLD_LIGHT, 0.14);
    };

    // Full-perimeter open-baluster Koran railing helper (strictly non-coplanar!)
    const addOpenKoran = (yFloor, rHW, rHD, railCol, postCol, capCol, capEmit = 0.14) => {
      for (let f = 0; f < 4; f++) {
        const span = (f % 2 === 0) ? rHW : rHD;
        const out = (f % 2 === 0) ? rHD : rHW;
        // Upper hokogi top rail, mid hirageta rail, lower jifuku sill
        faceBox(f, 0, yFloor + 0.96, out, span * 2 + 0.32, 0.15, 0.18, railCol, capEmit * 0.5);
        faceBox(f, 0, yFloor + 0.54, out, span * 2 - 0.14, 0.09, 0.09, postCol);
        faceBox(f, 0, yFloor + 0.14, out, span * 2 + 0.12, 0.14, 0.16, postCol);
        const nP = Math.max(8, Math.round((span * 2) / 1.35));
        for (let i = 0; i <= nP; i++) {
          const u = lerp(-(span - 0.12), span - 0.12, i / nP);
          faceBox(f, u, yFloor + 0.54, out, 0.11, 0.76, 0.11, postCol);
        }
      }
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
        F.detail(sx * rHW, yFloor + 1.12, sz * rHD, 0.24, 0.18, 0.24, capCol, capEmit);
        F.detail(sx * rHW, yFloor + 1.28, sz * rHD, 0.14, 0.14, 0.14, GOLD_LIGHT, capEmit + 0.04);
      }
    };

    // Individual multi-tone Gold-Leaf Wall Paneling helper (strictly proud of inner dark-bronze seam core!)
    const addGoldLeafWalls = (yBot, h, wHW, wHD, emitBase, seedBase) => {
      // Recessed dark-bronze seam backing (-0.12m inset)
      F.detail(0, yBot + h * 0.5, 0, (wHW - 0.12) * 2, h - 0.04, (wHD - 0.12) * 2, GOLD_DARK, 0, 0, NO_BOTTOM);
      const rows = Math.max(4, Math.round(h / 1.25));
      const rh = (h - 0.18) / rows;
      for (let f = 0; f < 4; f++) {
        const span = (f % 2 === 0) ? wHW : wHD;
        const out = (f % 2 === 0) ? wHD : wHW;
        const cols = Math.max(8, Math.round((span * 2) / 1.45));
        const cw = (span * 2 - 0.36) / cols;
        for (let r = 0; r < rows; r++) {
          const py = yBot + 0.09 + (r + 0.5) * rh;
          for (let c = 0; c < cols; c++) {
            const px = -(span - 0.18) + (c + 0.5) * cw;
            const hv = hash3(seedBase + f * 37 + r * 13, c * 11, 5);
            const gCol = GOLD_TILES[Math.floor(hv * GOLD_TILES.length)];
            const eVal = emitBase + (hv - 0.5) * 0.03;
            faceBox(f, px, py, out - 0.02, cw - 0.06, rh - 0.06, 0.14, gCol, eVal);
          }
        }
        // Proud bronze-gold corner & bay columns (+0.08m clear of gold-leaf panels!)
        const nCol = f % 2 === 0 ? 4 : 3;
        for (let i = 0; i <= nCol; i++) {
          const px = lerp(-span, span, i / nCol);
          faceBox(f, px, yBot + h * 0.5, out + 0.06, 0.34, h, 0.24, GOLD_TRIM);
        }
      }
    };

    // Full-perimeter 3-tier Mitesaki Tokyou brackets + double-layer underside rafters (垂木) + Kokera-buki curved roof!
    const addKokeraTierRoof = (yEave, wallHW, wallHD, eaveX, eaveZ, tiers, stepH, form, ribDensityX, ribDensityZ, withWindbells = true) => {
      const rHW = wallHW + eaveX, rHD = wallHD + eaveZ;
      // 1) 3-tier Mitesaki Tokyou brackets + double-layer underside rafters around ALL 4 sides
      for (let f = 0; f < 4; f++) {
        const span = (f % 2 === 0) ? wallHW : wallHD;
        const out = (f % 2 === 0) ? wallHD : wallHW;
        const eave = (f % 2 === 0) ? eaveZ : eaveX;
        const oSpan = (f % 2 === 0) ? rHW : rHD;
        const nB = Math.max(4, Math.round((span * 2) / 5.0));
        for (let i = 0; i <= nB; i++) {
          const bx = lerp(-(span - 0.6), span - 0.6, i / nB);
          faceBox(f, bx, yEave - 0.66, out + 0.32, 0.34, 0.22, 0.58, CEDAR_DARK);
          faceBox(f, bx, yEave - 0.42, out + 0.78, 1.04, 0.16, 0.50, CEDAR_MID);
          faceBox(f, bx, yEave - 0.18, out + 1.26, 0.34, 0.22, 0.76, CEDAR_DARK);
        }
        faceBox(f, 0, yEave - 0.02, out + 1.54, (span + 1.6) * 2, 0.22, 0.26, CEDAR_DARK);
        // Double-layer underside rafters (地垂木 + 飛檐垂木)
        const nRaf = Math.max(18, Math.round((oSpan * 2) / 0.95));
        for (let r = 0; r <= nRaf; r++) {
          const rx = lerp(-(oSpan - 0.45), oSpan - 0.45, r / nRaf);
          faceBox(f, rx, yEave + 0.10, out + eave * 0.42, 0.12, 0.13, eave * 0.78, CEDAR_MID);
          faceBox(f, rx, yEave + 0.22, out + eave * 0.66, 0.11, 0.12, eave * 0.70, CEDAR_WARM);
        }
      }

      // 2) Inner solid dark kokera-buki pitched core (strictly inset -0.14m from surface shingle ribs!)
      const rBaseY = yEave + 0.34;
      const topHW = form === 'hogyo' ? 0.65 : Math.max(wallHW * 0.55, 3.2);
      const topHD = form === 'hogyo' ? 0.65 : 0.95;
      let rTopY = rBaseY;
      for (let i = 0; i < tiers; i++) {
        const u = tiers > 1 ? i / (tiers - 1) : 1;
        const curve = Math.pow(u, 1.28) - 0.05 * Math.sin(u * Math.PI);
        const cHW = lerp(rHW - 0.14, topHW, curve);
        const cHD = lerp(rHD - 0.14, topHD, Math.pow(u, 1.18) - 0.04 * Math.sin(u * Math.PI));
        const y = rBaseY + i * stepH;
        F.detail(0, y, 0, cHW * 2, stepH + 0.04, cHD * 2, KOKERA[i % KOKERA.length], 0, 0, NO_BOTTOM);
        rTopY = y + stepH * 0.5;
      }

      // 3) Ultra-dense Kokera-buki wood-shingle ribs & gracefully upturned eave lips on ALL 4 slopes!
      const nBands = form === 'hogyo' ? 12 : 8;
      for (let f = 0; f < 4; f++) {
        const isZ = (f % 2 === 0);
        const ribCols = isZ ? ribDensityX : ribDensityZ;
        const curSpan0 = isZ ? rHW : rHD;
        const curOut0  = isZ ? rHD : rHW;
        const curSpan1 = isZ ? topHW : topHD;
        const curOut1  = isZ ? topHD : topHW;
        for (let c = 0; c <= ribCols; c++) {
          const frac = (c / ribCols) * 2 - 1;
          const absF = Math.abs(frac);
          const cornerLift = Math.pow(absF, 2.6) * (form === 'hogyo' ? 1.35 : 1.05);
          for (let b = 0; b < nBands; b++) {
            const u0 = b / nBands;
            const curve = Math.pow(u0, 1.25) - 0.05 * Math.sin(u0 * Math.PI);
            const cSpan = lerp(curSpan0, curSpan1 + 0.35, curve);
            const cOut  = lerp(curOut0,  curOut1 + 0.25,  Math.pow(u0, 1.16));
            const along = frac * (cSpan - 0.26);
            if (Math.abs(along) > cSpan - 0.14) continue;
            const by = rBaseY + b * (tiers * stepH / nBands) + 0.22 + cornerLift * (1.0 - b / (nBands + 1));
            const bDepth = Math.max(0.55, (curOut0 - curOut1) / nBands * 1.15);
            const col = KOKERA[(c + b + f) % KOKERA.length];
            faceBox(f, along, by, cOut - bDepth * 0.36 + 0.06, 0.26, 0.16, bDepth, col, 0, NO_BOTTOM);
          }
          // Thick curved eave edge
          faceBox(f, frac * (curSpan0 - 0.16), rBaseY + 0.12 + cornerLift, curOut0 + 0.08, 0.48, 0.32, 0.38, KOKERA_TOP);
        }
      }

      // 4) 4 Sweeping Curved Corner Hip Ridges (隅棟) + Upturned Tips + Golden Windbells (風鐸)!
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
        const hipSegs = form === 'hogyo' ? 9 : 6;
        for (let k = 0; k < hipSegs; k++) {
          const uk = k / (hipSegs - 1);
          const hx = sx * lerp(topHW + 0.2, rHW + 0.26, uk);
          const hz = sz * lerp(topHD + 0.2, rHD + 0.26, uk);
          const lift = Math.pow(uk, 2.4) * (form === 'hogyo' ? 1.55 : 1.15);
          const hy = lerp(rTopY + 0.10, rBaseY + 0.20, uk) + lift;
          F.detail(hx, hy, hz, 0.62, 0.36, 0.62, k === hipSegs - 1 ? GOLD_DARK : KOKERA_TOP);
        }
        F.detail(sx * (rHW + 0.30), rBaseY + (form === 'hogyo' ? 1.98 : 1.52), sz * (rHD + 0.30), 0.38, 0.38, 0.38, GOLD_RAIL, 0.14);
        if (withWindbells) {
          const bx = sx * (rHW - 0.12), bz = sz * (rHD - 0.12), by = rBaseY + 0.22;
          F.detail(bx, by - 0.22, bz, 0.07, 0.40, 0.07, BRONZE);
          F.detail(bx, by - 0.58, bz, 0.26, 0.44, 0.26, GOLD_RAIL, 0.12);
          F.detail(bx, by - 0.84, bz, 0.32, 0.12, 0.32, GOLD_DARK);
          F.detail(bx, by - 1.14, bz, 0.15, 0.34, 0.05, GOLD_LIGHT, 0.16);
        }
      }
      return rTopY + 0.25;
    };

    // =========================================================================
    // 1. MULTI-TONE DRESSED ASHLAR LAKE FOUNDATION (鏡池の切石積み基壇)
    // =========================================================================
    const pHW = hw + 1.4, pHD = hd + 1.4, pH = 2.5;
    F.detail(0, pH * 0.5, 0, (pHW - 0.18) * 2, pH - 0.04, (pHD - 0.18) * 2, '#5a6069', 0, 0, NO_BOTTOM);
    const pCourses = 4, pCh = (pH - 0.26) / pCourses;
    for (let f = 0; f < 4; f++) {
      const span = (f % 2 === 0) ? pHW : pHD;
      const out = (f % 2 === 0) ? pHD : pHW;
      for (let c = 0; c < pCourses; c++) {
        const y = 0.14 + (c + 0.5) * pCh;
        const off = (c % 2) * 1.25;
        for (let u = -span + 0.10 + off; u < span - 0.20; u += 2.50) {
          const seg = Math.min(2.40, span - 0.10 - u);
          if (seg < 0.35) continue;
          const col = STONES[Math.floor(hash3(f * 29 + c * 13, Math.round(u * 10), 11) * STONES.length)];
          faceBox(f, u + seg * 0.5, y, out - 0.02, seg, pCh - 0.07, 0.34, col);
        }
      }
      faceBox(f, 0, pH - 0.10, out + 0.16, span * 2 + 0.56, 0.24, 0.52, '#a2a7b1', 0, NO_BOTTOM);
    }
    F.detail(0, pH - 0.02, 0, pHW * 2 + 0.16, 0.14, pHD * 2 + 0.16, '#90959f', 0, 0, NO_BOTTOM);

    // =========================================================================
    // 2. 1F (法水院 SHINDEN-ZUKURI) + OPEN INTERIOR (畳・金色仏壇・灯り) + SOSEI (漱清)!
    // =========================================================================
    const y1 = pH + 0.08, h1 = 7.6;
    const hw1 = hw * 0.90, hd1 = hd * 0.88; // 18.45 x 14.08

    // Plank-by-plank wooden engawa veranda deck around 1F!
    const engHW = hw1 + 2.0, engHD = hd1 + 2.0;
    F.detail(0, y1 + 0.08, 0, engHW * 2, 0.18, engHD * 2, CEDAR_DARK, 0, 0, NO_BOTTOM);
    const nEng = 44, engPW = (engHW * 2) / nEng;
    for (let i = 0; i < nEng; i++) {
      const px = -engHW + (i + 0.5) * engPW;
      F.detail(px, y1 + 0.24, 0, engPW - 0.06, 0.16, engHD * 2 - 0.12, PLANK_COLS[i % PLANK_COLS.length], 0, 0, NO_BOTTOM);
    }
    addOpenKoran(y1 + 0.32, engHW - 0.08, engHD - 0.08, CEDAR_DARK, CEDAR_MID, GOLD_RAIL, 0.12);

    // 1F OPEN INTERIOR (中まで覗ける法水院: 畳敷き・金色仏壇・柱・ほのかな灯り!)
    const floor1Y = y1 + 0.36;
    // Woven Tatami Mats (畳敷き with crisp dark cloth borders!)
    for (let tx = -14; tx <= 14; tx += 4.0) {
      for (let tz = -8; tz <= 10; tz += 3.2) {
        const alt = (Math.round(tx / 4) + Math.round(tz / 3.2)) % 2 === 0;
        F.detail(tx, floor1Y + 0.06, tz, 3.82, 0.12, 3.02, alt ? TATAMI_A : TATAMI_B, 0, 0, NO_BOTTOM);
        F.detail(tx, floor1Y + 0.08, tz + 1.54, 3.96, 0.10, 0.12, TATAMI_RIM, 0, 0, NO_BOTTOM);
      }
    }
    // Interior Golden Altar Shrine (金色仏壇) + Amida Triptych + Gold Folding Screen + Warm Candlesticks!
    F.detail(0, floor1Y + 0.95, -4.2, 8.8, 1.9, 3.4, CEDAR_DARK);
    F.detail(0, floor1Y + 2.02, -4.2, 7.6, 0.26, 2.8, GOLD_TRIM);
    F.detail(0, floor1Y + 3.4, -5.4, 10.6, 4.6, 0.20, GOLD_TILES[1], 0.12); // Golden byobu screen behind altar
    F.detail(0, floor1Y + 3.5, -4.2, 1.9, 2.6, 1.1, GOLD_LIGHT, 0.28);     // Central Amida Buddha statue
    F.detail(0, floor1Y + 5.1, -4.2, 1.0, 1.1, 0.9, GOLD_LIGHT, 0.30);
    for (const sx of [-1, 1]) {
      F.detail(sx * 2.4, floor1Y + 3.2, -4.0, 1.0, 2.2, 0.8, GOLD_RAIL, 0.24); // Flanking Bodhisattvas
      // Warm glowing interior sanctuary candle stands (emit = 0.34!)
      F.detail(sx * 4.8, floor1Y + 1.2, 1.2, 0.24, 2.4, 0.24, CEDAR_DARK);
      F.detail(sx * 4.8, floor1Y + 2.6, 1.2, 0.58, 0.68, 0.58, WASHI, 0.34);
    }
    // Interior cedar pillars
    for (const ix of [-9.5, -4.8, 4.8, 9.5]) {
      F.detail(ix, floor1Y + h1 * 0.5, 4.2, 0.42, h1, 0.42, CEDAR_MID);
    }

    // 1F Outer White Plaster Walls (leaving central front x=-9.5..+9.5 OPEN to peek inside!)
    // Rear (-Z) & Side (±X) full plaster walls
    F.detail(0, floor1Y + h1 * 0.5, -(hd1 - 0.14), (hw1 - 0.14) * 2, h1, 0.28, PLASTER);
    for (const sx of [-1, 1]) {
      F.detail(sx * (hw1 - 0.14), floor1Y + h1 * 0.5, 0, 0.28, h1, (hd1 - 0.14) * 2, PLASTER);
      // Front flanking white plaster walls (x = ±14.0, leaving center open!)
      F.detail(sx * 14.0, floor1Y + h1 * 0.5, hd1 - 0.14, 8.8, h1, 0.28, PLASTER);
      // Front upper plaster transom spanning across the open center bay!
      F.detail(0, floor1Y + h1 - 1.15, hd1 - 0.14, 19.2, 2.1, 0.26, PLASTER);
      // Flanking front Kumiko Shoji windows (emit = 0.30)
      addKumiko(0, sx * 14.0, floor1Y + 3.4, hd1 + 0.04, 5.4, 4.2, 0.30, CEDAR_DARK);
      addKumiko(sx > 0 ? 1 : 3, 0, floor1Y + 3.4, hw1 + 0.04, 11.2, 4.0, 0.28, CEDAR_DARK);
    }
    addKumiko(2, 0, floor1Y + 3.4, hd1 + 0.04, 14.5, 4.0, 0.28, CEDAR_DARK);
    // 1F Proud Dark Cedar Columns & Horizontal Nageshi Beams (strictly proud of plaster!)
    for (let f = 0; f < 4; f++) {
      const span = (f % 2 === 0) ? hw1 : hd1;
      const out = (f % 2 === 0) ? hd1 : hw1;
      const nC = (f % 2 === 0) ? 8 : 6;
      for (let i = 0; i <= nC; i++) {
        const px = lerp(-span, span, i / nC);
        faceBox(f, px, floor1Y + h1 * 0.5, out + 0.08, 0.42, h1, 0.30, CEDAR_DARK);
      }
      faceBox(f, 0, floor1Y + h1 - 0.20, out + 0.06, span * 2 + 0.26, 0.30, 0.22, CEDAR_DARK);
      faceBox(f, 0, floor1Y + h1 - 2.25, out + 0.06, span * 2 + 0.16, 0.22, 0.20, CEDAR_MID);
    }

    // LEFT OVERHANGING ROOFED FISHING PAVILION "SOSEI" (漱清) over the Mirror Lake!
    const sx0 = -hw - 5.6, sz0 = 4.2, sHW = 5.4, sHD = 5.8;
    // Lake stilts & granite footings
    for (const px of [-4.6, 0, 4.6]) for (const pz of [-5.0, 0, 5.0]) {
      F.detail(sx0 + px, 0.26, sz0 + pz, 0.96, 0.52, 0.96, STONES[0], 0, 0, NO_BOTTOM);
      F.detail(sx0 + px, y1 * 0.5, sz0 + pz, 0.42, y1, 0.42, CEDAR_DARK);
    }
    // Plank deck + open-baluster wooden railing + 6 posts + curved Kokera gable roof!
    for (let i = 0; i < 14; i++) {
      const px = sx0 - sHW + (i + 0.5) * ((sHW * 2) / 14);
      F.detail(px, y1 + 0.22, sz0, ((sHW * 2) / 14) - 0.06, 0.20, sHD * 2, PLANK_COLS[i % PLANK_COLS.length], 0, 0, NO_BOTTOM);
    }
    for (const px of [-4.8, 4.8]) for (const pz of [-5.2, 0, 5.2]) {
      F.detail(sx0 + px, y1 + 3.1, sz0 + pz, 0.36, 5.6, 0.36, CEDAR_DARK);
    }
    // Open railing on 3 sides of Sosei
    for (const sz of [-5.5, 5.5]) {
      F.detail(sx0, y1 + 1.15, sz0 + sz, sHW * 2, 0.14, 0.16, CEDAR_DARK);
      F.detail(sx0, y1 + 0.72, sz0 + sz, sHW * 2 - 0.2, 0.09, 0.09, CEDAR_MID);
      for (let rx = -4.8; rx <= 4.8; rx += 1.2) F.detail(sx0 + rx, y1 + 0.72, sz0 + sz, 0.10, 0.76, 0.10, CEDAR_DARK);
    }
    F.detail(sx0 - sHW + 0.12, y1 + 1.15, sz0, 0.16, 0.14, sHD * 2, CEDAR_DARK);
    F.detail(sx0 - sHW + 0.12, y1 + 0.72, sz0, 0.09, 0.09, sHD * 2 - 0.2, CEDAR_MID);
    for (let rz = -4.8; rz <= 4.8; rz += 1.2) F.detail(sx0 - sHW + 0.12, y1 + 0.72, sz0 + rz, 0.10, 0.76, 0.10, CEDAR_DARK);
    // Sosei underside rafters & curved Kokera roof
    const sRoofY = y1 + 5.95;
    for (let i = -8; i <= 8; i++) {
      F.detail(sx0 + (i / 8) * (sHW + 1.2), sRoofY - 0.12, sz0, 0.12, 0.14, (sHD + 1.6) * 2, CEDAR_WARM);
    }
    for (let k = 0; k < 5; k++) {
      const u = k / 4;
      const curW = lerp(sHW + 1.7, 0.55, Math.pow(u, 1.15));
      F.detail(sx0, sRoofY + k * 0.44, sz0, curW * 2, 0.48, (sHD + 1.8) * 2, KOKERA[k % KOKERA.length], 0, 0, NO_BOTTOM);
    }
    F.detail(sx0, sRoofY + 2.08, sz0, 0.58, 0.34, (sHD + 1.9) * 2, KOKERA_TOP);

    // 1F Grand Sweeping Kokera-buki Roof!
    const yRoof1Top = addKokeraTierRoof(floor1Y + h1 + 0.08, hw1, hd1, 3.8, 3.4, 5, 0.56, 'irimoya', 64, 48, true);

    // =========================================================================
    // 3. 2F (潮音洞): MULTI-TONE GOLD-LEAF PANELS + OPEN GOLDEN KORAN + KOKERA ROOF
    // =========================================================================
    const y2 = yRoof1Top - 0.10, h2 = 6.8;
    const hw2 = hw * 0.76, hd2 = hd * 0.74; // 15.58 x 11.84
    const eng2HW = hw2 + 1.65, eng2HD = hd2 + 1.65;
    F.detail(0, y2 + 0.10, 0, eng2HW * 2, 0.22, eng2HD * 2, GOLD_DARK, 0, 0, NO_BOTTOM);
    addOpenKoran(y2 + 0.22, eng2HW - 0.08, eng2HD - 0.08, GOLD_RAIL, GOLD_TRIM, GOLD_LIGHT, 0.14);
    addGoldLeafWalls(y2 + 0.22, h2, hw2, hd2, 0.10, 100);
    // 2F Front & Side warm lattice windows (emit = 0.30)
    addKumiko(0, 0, y2 + 3.5, hd2 + 0.06, 15.6, 3.6, 0.30, GOLD_TRIM);
    addKumiko(2, 0, y2 + 3.5, hd2 + 0.06, 12.8, 3.4, 0.28, GOLD_TRIM);
    addKumiko(1, 0, y2 + 3.5, hw2 + 0.06, 9.6, 3.4, 0.28, GOLD_TRIM);
    addKumiko(3, 0, y2 + 3.5, hw2 + 0.06, 9.6, 3.4, 0.28, GOLD_TRIM);

    const yRoof2Top = addKokeraTierRoof(y2 + 0.22 + h2 + 0.06, hw2, hd2, 3.5, 3.1, 5, 0.56, 'irimoya', 56, 42, true);

    // =========================================================================
    // 4. 3F (究竟頂): GOLD-LEAF ZEN HALL + 12 SCULPTED KATO-MADO ARCHED WINDOWS + HOGYO ROOF!
    // =========================================================================
    const y3 = yRoof2Top - 0.10, h3 = 6.4;
    const hw3 = hw * 0.54, hd3 = hd * 0.52; // 11.07 x 8.32
    const eng3HW = hw3 + 1.45, eng3HD = hd3 + 1.45;
    F.detail(0, y3 + 0.10, 0, eng3HW * 2, 0.22, eng3HD * 2, GOLD_DARK, 0, 0, NO_BOTTOM);
    addOpenKoran(y3 + 0.22, eng3HW - 0.08, eng3HD - 0.08, GOLD_RAIL, GOLD_TRIM, GOLD_LIGHT, 0.16);
    addGoldLeafWalls(y3 + 0.22, h3, hw3, hd3, 0.12, 300);

    // 12 Sculpted Arched Kato-mado Windows (花頭窓) wrapping ALL 4 facades of 3F!
    for (let f = 0; f < 4; f++) {
      const span = (f % 2 === 0) ? hw3 : hd3;
      const out  = (f % 2 === 0) ? hd3 : hw3;
      const step = span * 0.54;
      for (const u of [-step, 0, step]) {
        addKatoMado(f, u, y3 + 1.25, out + 0.08, 2.8, 3.8);
      }
    }

    // Grand Sweeping Pyramidal Hogyo Kokera-buki Roof (宝形造大屋根)!
    const apexY = addKokeraTierRoof(y3 + 0.22 + h3 + 0.06, hw3, hd3, 4.0, 3.8, 12, 0.62, 'hogyo', 52, 46, true);

    // =========================================================================
    // 5. FINELY SCULPTED 3D GOLDEN PHOENIX (超精細・立体彫刻の金色鳳凰!)
    // =========================================================================
    // Stepped golden lotus pedestal (露盤・宝珠台)
    F.detail(0, apexY + 0.30, 0, 2.35, 0.56, 2.35, GOLD_DARK);
    F.detail(0, apexY + 0.72, 0, 1.80, 0.34, 1.80, GOLD_TRIM);
    F.detail(0, apexY + 1.08, 0, 1.32, 0.40, 1.32, GOLD_RAIL, 0.16);
    F.detail(0, apexY + 1.48, 0, 0.68, 0.48, 0.68, GOLD_LIGHT, 0.18);
    // Phoenix legs & sculpted torso
    for (const sx of [-0.28, 0.28]) F.detail(sx, apexY + 1.98, 0.05, 0.16, 0.65, 0.16, GOLD_TRIM);
    F.detail(0, apexY + 2.55, 0.15, 1.05, 1.02, 2.05, GOLD_LIGHT, 0.20);
    F.detail(0, apexY + 2.75, 0.95, 0.78, 0.85, 0.92, GOLD_LIGHT, 0.20); // Proud chest
    // Curved neck, head, sharp beak & 3-plume head crest (頭冠)
    F.detail(0, apexY + 3.45, 1.25, 0.42, 0.95, 0.46, GOLD_LIGHT, 0.22);
    F.detail(0, apexY + 4.08, 1.48, 0.52, 0.54, 0.68, GOLD_LIGHT, 0.22);
    F.detail(0, apexY + 4.02, 1.95, 0.20, 0.20, 0.52, GOLD_RAIL, 0.22);  // Sharp beak
    for (let cr = 0; cr < 3; cr++) {
      F.detail(0, apexY + 4.46 + cr * 0.14, 1.32 - cr * 0.22, 0.14, 0.34, 0.22, GOLD_LIGHT, 0.24); // 3-plume crest!
    }
    // Layered outstretched wings (primary & secondary feathers sweeping upward!)
    for (const sx of [-1, 1]) {
      F.box(sx * 1.15, apexY + 2.85, 0.10, 1.65, 0.34, 0.95, GOLD_LIGHT, 0.20, 0, 0, sx * 0.34);
      F.box(sx * 2.25, apexY + 3.35, -0.05, 1.60, 0.26, 0.78, GOLD_LIGHT, 0.22, 0, 0, sx * 0.52);
      F.box(sx * 3.15, apexY + 3.92, -0.22, 1.15, 0.20, 0.54, GOLD_LIGHT, 0.22, 0, 0, sx * 0.68);
      // Individual trailing wingtip feathers
      for (let wf = 0; wf < 3; wf++) {
        F.box(sx * (1.8 + wf * 0.65), apexY + 2.90 + wf * 0.36, -0.52 - wf * 0.12, 0.52, 0.14, 0.68, GOLD_RAIL, 0.18, 0, 0, sx * 0.46);
      }
    }
    // Flowing 5-plume fanned tail feathers (尾羽)
    for (let tf = -2; tf <= 2; tf++) {
      const spread = tf * 0.34;
      const lift = (2 - Math.abs(tf)) * 0.32;
      F.box(spread, apexY + 3.05 + lift, -1.55, 0.22, 0.24, 1.45, GOLD_LIGHT, 0.20, spread * 0.35, -0.55, 0);
      F.box(spread * 1.4, apexY + 3.65 + lift, -2.45, 0.20, 0.20, 0.95, GOLD_RAIL, 0.22, spread * 0.45, -0.72, 0);
    }

    // =========================================================================
    // 6. MIRROR LAKE GARDEN ACCENTS: 2 ASHIHARAJIMA ROCK ISLETS + MINI PINES + VIEWING BRIDGE!
    // =========================================================================
    const buildRockIslet = (ix, iz, sc, seed) => {
      // Sculpted mossy boulder mound emerging from Mirror Lake
      F.detail(ix, 0.45, iz, 5.4 * sc, 1.1, 4.4 * sc, MOSS_ROCK[0], 0, 0, NO_BOTTOM);
      for (let k = 0; k < 8; k++) {
        const a = (k / 8) * Math.PI * 2;
        const r = (1.5 + (k % 3) * 0.45) * sc;
        F.detail(ix + Math.cos(a) * r, 0.72 + (k % 2) * 0.36, iz + Math.sin(a) * r * 0.85,
          1.8 * sc, 1.25 * sc, 1.6 * sc, MOSS_ROCK[(k + seed) % MOSS_ROCK.length]);
      }
      F.detail(ix, 1.35 * sc, iz, 2.8 * sc, 1.1 * sc, 2.4 * sc, MOSS_ROCK[1]);
      // Sculpted miniature Japanese black pine (庭園松) on the islet
      F.detail(ix, 2.6 * sc, iz, 0.48 * sc, 2.4 * sc, 0.48 * sc, CEDAR_DARK);
      F.box(ix + 0.55 * sc, 3.6 * sc, iz + 0.2 * sc, 0.36 * sc, 1.8 * sc, 0.36 * sc, CEDAR_MID, 0, 0, 0, -0.45);
      for (const [px, py, pz, pw, pd] of [
        [0, 4.4, 0, 3.2, 2.8], [1.4, 3.8, 0.5, 2.6, 2.2], [-1.2, 3.4, -0.6, 2.2, 2.0], [0.4, 5.1, -0.2, 2.0, 1.8],
      ]) {
        F.detail(ix + px * sc, py * sc, iz + pz * sc, pw * sc, 0.62 * sc, pd * sc, PINE_LEAFS[(Math.abs(Math.round(px * 3)) + seed) % PINE_LEAFS.length]);
        F.detail(ix + px * sc, (py + 0.36) * sc, iz + pz * sc, pw * 0.72 * sc, 0.38 * sc, pd * 0.72 * sc, PINE_LEAFS[1]);
      }
    };
    buildRockIslet(-32.0, 22.0, 1.15, 3);
    buildRockIslet( 29.0, 19.0, 0.95, 7);

    // Scenic low stone-and-timber Mirror Lake Viewing Bridge connecting South Lake Promenade (z = +53) DIRECTLY to Kinkaku plinth (z = +17.2, ZERO gap!)
    const brX = -16.0;
    const brSegs = 18;
    for (let s = 0; s < brSegs; s++) {
      const u = (s + 0.5) / brSegs;
      const bz = lerp(17.2, 53.0, u);
      const arch = Math.sin(u * Math.PI) * 1.15;
      F.detail(brX, 0.74 + arch, bz, 3.6, 0.28, 2.05, PLANK_COLS[s % PLANK_COLS.length], 0, 0, NO_BOTTOM);
      for (const side of [-1, 1]) {
        F.detail(brX + side * 1.68, 1.50 + arch, bz, 0.14, 0.14, 2.08, CEDAR_DARK);
        if (s % 2 === 0) F.detail(brX + side * 1.68, 1.12 + arch, bz, 0.12, 0.72, 0.12, CEDAR_MID);
      }
      if (s % 4 === 2) {
        for (const side of [-1.4, 1.4]) F.detail(brX + side, 0.36, bz, 0.36, 0.92 + arch, 0.36, CEDAR_DARK);
      }
    }
    // Stone abutment step cleanly joining the bridge end right into Kinkaku's stone plinth!
    F.detail(brX, 0.56, 17.4, 4.1, 1.12, 1.2, STONES[1], 0, 0, NO_BOTTOM);

    // Warm architectural lighting & collider
    F.light(0, 16.0, hd + 6.0, 1.0, 0.82, 0.34, 40.0, true, 0, 0.40);
    F.light(0, 26.0, 0.0,      1.0, 0.84, 0.36, 32.0, true, 0, 0.34);
    F.light(0, 5.5,  3.0,      1.0, 0.78, 0.34, 24.0, true, 0, 0.28);
    F.collider(hw + 2.4, hd + 2.4, 0.5);

    return {
      x: cx, y: baseY, z: cz, hw: hw + 2.8, hd: hd + 2.6,
      kind: 'kinkaku_pavilion',
    };
  }

  H.MasterKinkaku = { build: buildMasterKinkakuPavilion };
})();
