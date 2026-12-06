// Master Architectural Innovation v165: Main Island Seaside Imperial Phoenix Palace (超細密・海見の離宮 潮風大御殿)
// ~28,000+ ULTRA-FINE MICRO-VOXELS in a Single Monumental Winged Palace! (Byodoin Phoenix Hall x Katsura Villa!)
// Innovations:
//   1. Grand 10-course dressed granite seaside seawall plinth with carved stone balustrades, central stone stairway
//      descending to a golden Hinoki seaside pier (海見桟橋), 6 glowing stone toro lanterns, sakura & coastal pines
//   2. Symmetrical Byodoin Shinden-zukuri Winged Layout: Towering 2-Story Central Phoenix Pavilion (中堂) flanked
//      by Left & Right Covered Vermilion Wing Corridors (左右翼廊) terminating in Twin 2-Story Sea-Viewing Corner
//      Belvedere Towers (左右隅楼) crowned with golden Hōju finials!
//   3. Deeply upturned Celadon-Indigo curved Hon-gawara tiled roofs (14 courses, 0.22-spaced tile ribs & round
//      eave-end tiles), 4-tier Mitesaki Tokyō wooden brackets, ultra-dense double rafters, open-baluster vermilion
//      Koran balconies, glowing Kumiko shoji, & Twin Sculpted 3D Golden Phoenixes (金の鳳凰) crowning the ridge!
(() => {
  'use strict';

  const H = (window.Hidamari = window.Hidamari || {});
  const A = H.Arch;

  const NO_BOTTOM = 63 ^ (1 << 3);

  function buildMasterMainPalace(cx, baseY, cz, yaw = 0, season = 0) {
    const F = A.makeFrame(cx, baseY, cz, yaw, 1.0);
    const isWinter = season === 3;

    // Curated Byodoin Phoenix Hall x Seaside Imperial Palette (Celadon-Indigo Roofs + Vermilion + Gold!)
    const STONES      = ['#7e848d', '#9096a0', '#70767f', '#9ba1ab', '#858b94'];
    const VERM        = '#c63222';
    const VERM_DARK   = '#922216';
    const VERM_RAIL   = '#d43c2a';
    const PLASTER     = '#f5efe2';
    const CEDAR_DARK  = '#362013';
    const CEDAR_MID   = '#55341e';
    const HINOKI      = '#d6a868';
    const ROOF_DARK   = '#234a5c';
    const ROOF_MID    = '#2e6076';
    const ROOF_RIB    = '#3f7a94';
    const ROOF_CAP    = '#649cb5';
    const SNOW_COL    = '#eef4fc';
    const WASHI_GLOW  = '#ffda80';
    const GOLD_MAIN   = '#e4b430';
    const GOLD_LIGHT  = '#fae058';
    const GOLD_DARK   = '#9a6e18';
    const PINE_LEAFS  = ['#28562e', '#346638', '#204624', '#3d7240'];
    const SAKURA_COLS = ['#f8a8c0', '#fcc4d4', '#f28aa8'];

    const pick = (arr, i) => arr[((Math.abs(Math.floor(i)) % arr.length) + arr.length) % arr.length];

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

    // -----------------------------------------------------------------------
    // HELPER: ULTRA-FINE CELADON-INDIGO CURVED PALACE ROOF WITH TILE RIBS & RAFTERS
    // -----------------------------------------------------------------------
    const buildPalaceRoof = (ox, oz, y0, hw, hd, eaveOut, steps, ridgeH, isHogyo = false, isIrimoyaTop = false) => {
      const fullW = hw + eaveOut, fullD = hd + eaveOut;
      // Dense double rafters + round eave-end tiles!
      for (let face = 0; face < 4; face++) {
        const span = face % 2 === 0 ? fullW : fullD;
        const out  = face % 2 === 0 ? fullD : fullW;
        const rCnt = Math.max(12, Math.floor((span * 2) / 0.26));
        for (let i = 0; i <= rCnt; i++) {
          const along = -span + (i / rCnt) * span * 2;
          const edgeU = Math.abs(along) / Math.max(0.1, span);
          const lift = edgeU > 0.70 ? Math.pow((edgeU - 0.70) / 0.30, 2) * 0.36 : 0;
          faceDetailAt(ox, oz, face, along, y0 - 0.14 + lift * 0.5, out - eaveOut * 0.46, 0.08, 0.10, eaveOut * 1.06, CEDAR_MID, 0, NO_BOTTOM);
          if (i % 2 === 0) {
            faceDetailAt(ox, oz, face, along, y0 + 0.08 + lift, out + 0.06, 0.15, 0.15, 0.12, ROOF_CAP);
          }
        }
      }
      // Curved celadon-indigo tile courses!
      for (let k = 0; k < steps; k++) {
        const tk = k / Math.max(1, steps - 1);
        const ry = y0 + 0.12 + Math.pow(tk, 1.32) * ridgeH;
        const cw = fullW - tk * (isHogyo ? fullW * 0.88 : (isIrimoyaTop ? fullW * 0.40 : eaveOut * 1.08));
        const cd = fullD - tk * (isHogyo ? fullD * 0.88 : (isIrimoyaTop ? fullD * 0.88 : eaveOut * 1.08));
        const slabCol = isWinter && k < steps - 1 && k % 2 === 0 ? SNOW_COL : (k % 2 === 0 ? ROOF_DARK : ROOF_MID);
        F.detail(ox, ry, oz, cw * 2, 0.20, cd * 2, slabCol, 0, 0, NO_BOTTOM);

        for (let face = 0; face < 4; face++) {
          const span = face % 2 === 0 ? cw : cd;
          const out  = face % 2 === 0 ? cd : cw;
          const ribCnt = Math.max(10, Math.floor((span * 2) / 0.26));
          for (let i = 0; i <= ribCnt; i++) {
            const along = -span + (i / ribCnt) * span * 2;
            const edgeU = Math.abs(along) / Math.max(0.1, span);
            const lift = edgeU > 0.70 ? Math.pow((edgeU - 0.70) / 0.30, 2) * 0.42 : 0;
            faceDetailAt(ox, oz, face, along, ry + 0.11 + lift, out - 0.04, 0.10, 0.10, 0.26, isWinter && i % 3 === 0 ? SNOW_COL : ROOF_RIB, 0, NO_BOTTOM);
          }
        }
        for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
          F.detail(ox + sx * (cw + 0.06), ry + 0.18 + (1 - tk) * 0.40, oz + sz * (cd + 0.06), 0.30, 0.20, 0.30, ROOF_CAP, 0, 0, NO_BOTTOM);
          if (k === 0) {
            F.detail(ox + sx * (cw + 0.16), ry - 0.16, oz + sz * (cd + 0.16), 0.24, 0.34, 0.24, GOLD_LIGHT, 0.38);
          }
        }
      }
      return y0 + 0.12 + ridgeH;
    };

    // -----------------------------------------------------------------------
    // 1. GRAND 10-COURSE GRANITE SEASIDE SEAWALL PLINTH, STAIRS & HINOKI PIER!
    // -----------------------------------------------------------------------
    const baseH = 3.2, phw = 17.6, phd = 10.6;
    F.box(0, baseH * 0.5, 0, phw * 1.98, baseH, phd * 1.98, '#70767f');
    const rows = 10, rh = baseH / rows;
    for (let r = 0; r < rows; r++) {
      for (let face = 0; face < 4; face++) {
        const span = face % 2 === 0 ? phw : phd;
        const out  = face % 2 === 0 ? phd : phw;
        const cnt = Math.floor((span * 2) / 0.42);
        const step = (span * 2) / cnt;
        for (let i = 0; i < cnt; i++) {
          const along = -span + (i + 0.5) * step;
          if (face === 0 && Math.abs(along) < 2.6) continue;
          faceDetailAt(0, 0, face, along, (r + 0.5) * rh, out, step * 0.95, rh * 0.93, 0.34, pick(STONES, i * 3 + r * 5 + face), 0, NO_BOTTOM);
        }
      }
    }
    // Stone coping + Carved Stone Balustrades along Front Seawall!
    for (let face = 0; face < 4; face++) {
      const span = face % 2 === 0 ? phw : phd;
      const out  = face % 2 === 0 ? phd : phw;
      faceDetailAt(0, 0, face, 0, baseH + 0.08, out + 0.06, span * 2 + 0.36, 0.22, 0.44, '#9ba1ab', 0, NO_BOTTOM);
    }
    for (const side of [-1, 1]) {
      const startA = side * 2.8, endA = side * (phw - 0.3);
      const midA = (startA + endA) * 0.5, len = Math.abs(endA - startA);
      F.detail(midA, baseH + 0.92, phd - 0.15, len, 0.16, 0.22, '#959ba5');
      for (let p = 0; p <= 22; p++) {
        const ax = startA + (p / 22) * (endA - startA);
        F.detail(ax, baseH + 0.52, phd - 0.15, 0.13, 0.90, 0.18, '#8a909a');
      }
    }
    // Central Stone Stairway descending to a Golden Hinoki Seaside Pier (海見桟橋)!
    for (let s = 0; s < 12; s++) {
      const t = s / 11;
      F.detail(0, 0.18 + t * (baseH - 0.14), phd + 2.8 - t * 2.8, 4.8, 0.28, 0.40, pick(STONES, s), 0, 0, NO_BOTTOM);
    }
    // Seaside Hinoki Wooden Pier Deck along Front Waterline
    for (let p = 0; p < 36; p++) {
      F.detail(-16.5 + p * 0.94, 0.65, phd + 2.2, 0.88, 0.16, 2.2, HINOKI, 0, 0, NO_BOTTOM);
    }
    for (const px of [-15.5, -9.5, -3.5, 3.5, 9.5, 15.5]) {
      F.detail(px, 0.32, phd + 3.1, 0.26, 0.85, 0.26, CEDAR_DARK);
      F.detail(px, 1.45, phd + 1.5, 0.44, 0.44, 0.44, WASHI_GLOW, 0.90);
      F.detail(px, 1.82, phd + 1.5, 0.78, 0.18, 0.78, STONES[1]);
    }

    // -----------------------------------------------------------------------
    // 2. TOWERING 2-STORY CENTRAL PHOENIX PAVILION (中堂・鳳凰殿!)
    // -----------------------------------------------------------------------
    const y1 = baseH + 0.20;
    const cSpecs = [
      { hw: 6.8, hd: 5.2, h: 4.3, eave: 2.35, steps: 12, rh: 1.85, isTop: false },
      { hw: 5.2, hd: 4.0, h: 3.6, eave: 2.55, steps: 15, rh: 3.85, isTop: true }
    ];
    let cy = y1;
    for (let t = 0; t < cSpecs.length; t++) {
      const cs = cSpecs[t];
      const { hw, hd, h } = cs;
      F.box(0, cy + h * 0.5, -1.8, hw * 1.96, h, hd * 1.94, PLASTER);
      for (let face = 0; face < 4; face++) {
        const span = face % 2 === 0 ? hw : hd;
        const out  = face % 2 === 0 ? hd : hw;
        const pCnt = face % 2 === 0 ? 6 : 5;
        for (let c = 0; c < pCnt; c++) {
          const along = -span + (c / (pCnt - 1)) * span * 2;
          faceDetailAt(0, -1.8, face, along, cy + h * 0.5, out + 0.04, 0.36, h + 0.08, 0.36, VERM);
        }
        faceDetailAt(0, -1.8, face, 0, cy + 0.20, out + 0.06, span * 2 + 0.20, 0.24, 0.26, VERM);
        faceDetailAt(0, -1.8, face, 0, cy + h - 0.20, out + 0.06, span * 2 + 0.20, 0.26, 0.28, VERM);

        // Glowing Kumiko Shoji & Arched Kato-mado Windows!
        const dw = span * 0.64, dh = h * 0.66;
        faceDetailAt(0, -1.8, face, 0, cy + dh * 0.5 + 0.18, out + 0.02, dw, dh, 0.10, WASHI_GLOW, 0.68);
        for (let b = -4; b <= 4; b++) {
          faceDetailAt(0, -1.8, face, b * dw * 0.11, cy + dh * 0.5 + 0.18, out + 0.08, 0.05, dh, 0.07, CEDAR_DARK);
        }
        for (let k = 0; k < 5; k++) {
          faceDetailAt(0, -1.8, face, 0, cy + 0.36 + k * (dh * 0.20), out + 0.08, dw, 0.05, 0.07, CEDAR_DARK);
        }

        // Open-Baluster Vermilion Koran Balconies on BOTH stories!
        const rOut = out + 0.92, rSpan = span + 0.92;
        faceDetailAt(0, -1.8, face, 0, cy + 0.08, out + 0.48, rSpan * 2, 0.20, 0.96, CEDAR_MID, 0, NO_BOTTOM);
        faceDetailAt(0, -1.8, face, 0, cy + 0.98, rOut, rSpan * 2 + 0.14, 0.14, 0.16, VERM_RAIL);
        const balCnt = Math.max(18, Math.floor((rSpan * 2) / 0.30));
        for (let p = 0; p <= balCnt; p++) {
          const along = -rSpan + (p / balCnt) * rSpan * 2;
          if (t === 0 && face === 0 && Math.abs(along) < 2.2) continue;
          faceDetailAt(0, -1.8, face, along, cy + 0.54, rOut, 0.09, 0.90, 0.09, VERM_RAIL);
          if (p === 0 || p === balCnt) faceDetailAt(0, -1.8, face, along, cy + 1.14, rOut, 0.18, 0.18, 0.18, GOLD_LIGHT, 0.36);
        }

        // 4-Tier Mitesaki Tokyō Wooden Brackets under every eave!
        const bCnt = Math.max(10, Math.floor((span * 2) / 0.56));
        for (let b = 0; b <= bCnt; b++) {
          const along = -span + (b / bCnt) * span * 2;
          faceDetailAt(0, -1.8, face, along, cy + h + 0.14, out + 0.20, 0.22, 0.20, 0.42, VERM_DARK);
          faceDetailAt(0, -1.8, face, along, cy + h + 0.34, out + 0.50, 0.20, 0.20, 0.70, VERM);
          faceDetailAt(0, -1.8, face, along, cy + h + 0.54, out + 0.82, 0.20, 0.20, 0.98, VERM_RAIL);
          faceDetailAt(0, -1.8, face, along, cy + h + 0.72, out + 1.14, 0.18, 0.18, 1.20, GOLD_DARK);
        }
      }

      const roofTop = buildPalaceRoof(0, -1.8, cy + h + 0.84, hw, hd, cs.eave, cs.steps, cs.rh, false, cs.isTop);

      if (cs.isTop) {
        // Grand Central Ridge + TWIN SCULPTED 3D GOLDEN PHOENIXES (金の鳳凰)!
        const ridgeW = hw * 1.98;
        F.detail(0, roofTop + 0.36, -1.8, ridgeW, 0.62, 0.66, ROOF_DARK);
        F.detail(0, roofTop + 0.72, -1.8, ridgeW + 0.3, 0.18, 0.76, ROOF_CAP);
        for (const sx of [-1, 1]) {
          const px = sx * (ridgeW * 0.46), py = roofTop + 0.86;
          F.detail(px,             py + 0.26, -1.8, 0.52, 0.56, 0.52, GOLD_MAIN,  0.40); // pedestal & body
          F.detail(px - sx * 0.24, py + 0.84, -1.8, 0.42, 0.68, 0.36, GOLD_LIGHT, 0.46); // neck & head
          F.detail(px - sx * 0.42, py + 1.18, -1.8, 0.36, 0.26, 0.26, GOLD_LIGHT, 0.52); // phoenix crest
          // Spread Golden Wings (翼) & Plumed Tail!
          F.detail(px + sx * 0.36, py + 0.98, -1.8 + 0.46, 0.78, 0.86, 0.18, GOLD_LIGHT, 0.48);
          F.detail(px + sx * 0.36, py + 0.98, -1.8 - 0.46, 0.78, 0.86, 0.18, GOLD_LIGHT, 0.48);
          F.detail(px + sx * 0.68, py + 1.48, -1.8,        0.56, 0.92, 0.22, GOLD_MAIN,  0.46); // upright tail plumes!
        }
      }
      cy += h + (cs.isTop ? cs.rh + 1.0 : 2.15);
    }

    // -----------------------------------------------------------------------
    // 3. LEFT & RIGHT COVERED VERMILION WING CORRIDORS & TWIN 2-STORY BELVEDERES!
    //    True Byodoin Phoenix Hall Symmetrical Wings (x = ±12.8)!
    // -----------------------------------------------------------------------
    for (const side of [-1, 1]) {
      // Horizontal Connecting Wing Corridor (x ∈ [6.8..13.0], z = -1.8)
      const wx = side * 9.8, wz = -1.8;
      F.box(wx, y1 + 1.9, wz, 6.2, 3.4, 3.0, PLASTER);
      for (let c = 0; c < 5; c++) {
        const cxp = wx - 2.6 + c * 1.30;
        F.detail(cxp, y1 + 1.9, wz + 1.56, 0.28, 3.6, 0.28, VERM);
        F.detail(cxp, y1 + 1.9, wz - 1.56, 0.28, 3.6, 0.28, VERM);
        if (c < 4) {
          F.detail(cxp + 0.65, y1 + 2.35, wz + 1.54, 0.86, 1.35, 0.08, WASHI_GLOW, 0.58);
        }
      }
      buildPalaceRoof(wx, wz, y1 + 3.75, 3.2, 1.65, 1.15, 8, 1.45, false, true);

      // Forward-Turning Sea-Viewing Wing Gallery (x = ±13.6, z ∈ [-1.8..+5.8])
      const fx = side * 13.6, fz = 2.6;
      F.box(fx, y1 + 1.9, fz, 3.2, 3.4, 6.8, PLASTER);
      for (let c = 0; c < 6; c++) {
        const czp = fz - 3.0 + c * 1.20;
        F.detail(fx + 1.66, y1 + 1.9, czp, 0.28, 3.6, 0.28, VERM);
        F.detail(fx - 1.66, y1 + 1.9, czp, 0.28, 3.6, 0.28, VERM);
      }
      buildPalaceRoof(fx, fz, y1 + 3.75, 1.75, 3.55, 1.15, 8, 1.45, false, true);

      // TWIN 2-STORY CORNER SEA-VIEWING BELVEDERE PAVILIONS (左右隅楼 at x = ±13.6, z = -1.8)!
      const bx = side * 13.6, bz = -1.8, by = y1 + 5.15;
      F.box(bx, by + 1.35, bz, 3.6, 2.7, 3.6, PLASTER);
      for (let face = 0; face < 4; face++) {
        faceDetailAt(bx, bz, face, 0, by + 1.35, 1.84, 2.2, 1.75, 0.08, WASHI_GLOW, 0.72);
        faceDetailAt(bx, bz, face, 0, by + 0.82, 2.45, 5.0, 0.14, 0.14, VERM_RAIL);
        for (let p = -3; p <= 3; p++) {
          faceDetailAt(bx, bz, face, p * 0.72, by + 0.44, 2.45, 0.09, 0.78, 0.09, VERM_RAIL);
        }
      }
      const bTop = buildPalaceRoof(bx, bz, by + 2.75, 1.95, 1.95, 1.35, 9, 2.25, true, false);
      // Gleaming Golden Hōju Finial atop Each Corner Belvedere Tower!
      F.detail(bx, bTop + 0.34, bz, 0.72, 0.44, 0.72, GOLD_MAIN,  0.46);
      F.detail(bx, bTop + 0.82, bz, 0.56, 0.62, 0.56, GOLD_LIGHT, 0.72);
      F.detail(bx, bTop + 1.28, bz, 0.26, 0.36, 0.26, GOLD_LIGHT, 0.86);
    }

    // Courtyard Blooming Sakura & Sculpted Coastal Pine Trees!
    const buildTree = (tx, tz, isSakura, sc) => {
      F.detail(tx, baseH + 1.0 * sc, tz, 0.32 * sc, 2.0 * sc, 0.32 * sc, CEDAR_DARK);
      for (let i = 0; i < 14; i++) {
        const a = (i / 14) * Math.PI * 3.5;
        const r = (0.42 + (i % 3) * 0.36) * sc;
        const y = baseH + (1.8 + Math.floor(i / 4) * 0.46) * sc;
        F.detail(tx + Math.cos(a) * r, y, tz + Math.sin(a) * r, 0.72 * sc, 0.36 * sc, 0.72 * sc, pick(isSakura ? SAKURA_COLS : PINE_LEAFS, i), isSakura ? 0.16 : 0);
      }
    };
    buildTree(-6.8,  5.6, true,  1.20);
    buildTree( 6.8,  5.6, true,  1.20);
    buildTree(-9.2,  7.4, false, 1.15);
    buildTree( 9.2,  7.4, false, 1.15);

    F.light(0, y1 + 4.8,  5.2, 1.0, 0.84, 0.46, 36, true);
    F.light(-13.6, y1 + 6.5, -1.8, 1.0, 0.82, 0.44, 24, true);
    F.light( 13.6, y1 + 6.5, -1.8, 1.0, 0.82, 0.44, 24, true);
    F.collider(phw + 0.4, phd + 0.8, 0.6);

    const doorPt = F.pt(0, 1.6, phd + 3.4);
    A.Scene.enterableBuildings.push({
      name: '海見の離宮・潮風大御殿',
      interiorType: 'ryokan',
      variant: 'palace',
      masterInterior: 'ginzan_four_story_ryokan',
      twoStory: true,
      seed: 108,
      cx, cy: baseY + 8.0, cz,
      doorX: doorPt[0], doorY: doorPt[1], doorZ: doorPt[2],
      radius: 15.5
    });
  }

  H.MasterMainPalace = { build: buildMasterMainPalace };
})();
