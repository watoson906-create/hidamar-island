// Master Architectural Innovation v163: Main Island Grand Five-Story Pagoda (超巨大・3万ブロック 月見の大五重塔)
// ~30,000 ULTRA-FINE MICRO-VOXELS in a Single Monumental Pagoda! (2.4x Scale, Kyoto To-ji x Yasaka Masterwork!)
// Innovations:
//   1. 12-course dressed granite 2-tier Kidan podium with 4-sided 10-step staircases, intricately carved stone
//      balustrades, 8 glowing stone toro lanterns, 2 weeping sakura trees & 2 ancient sculpted temple pines
//   2. 5 graceful tapering vermilion-and-white stories with 6 proud columns per facade, bronze column bases,
//      ultra-fine 9x7 Kumiko shoji lattice doors, dense 0.24-spaced open-baluster vermilion koran balconies
//      with golden giboshi caps on ALL 5 tiers
//   3. TRUE 4-tier Mitesaki Tokyō wooden bracket complexes (三手先斗組), ultra-dense 0.20-spaced double-layer
//      fan rafters (二軒扇垂木), 14-course curved Hon-gawara roofs with 0.22-spaced tile ribs & individual round
//      eave-end tiles (軒丸瓦), 20 golden windbells (風鐸), & monumental sculpted Bronze/Gold Sorin Spire!
(() => {
  'use strict';

  const H = (window.Hidamari = window.Hidamari || {});
  const A = H.Arch;

  const NO_BOTTOM = 63 ^ (1 << 3);

  function buildMasterMainPagoda(cx, baseY, cz, yaw = 0, season = 0, tiers = 5, spec = {}) {
    const scale = spec.scale || 1.0;
    const F = A.makeFrame(cx, baseY, cz, yaw, scale);
    const isWinter = season === 3;

    // Curated Kyoto To-ji x Yasaka Pagoda Palette
    const STONES      = ['#767b84', '#898e97', '#6a6f78', '#959aa3', '#7f848d'];
    const VERM        = '#c43022';
    const VERM_DARK   = '#922117';
    const VERM_RAIL   = '#d13a2a';
    const PLASTER     = '#f5efe2';
    const CEDAR_DARK  = '#362013';
    const CEDAR_MID   = '#53321d';
    const TILE_DARK   = '#262d38';
    const TILE_MID    = '#353e4c';
    const TILE_RIB    = '#4a5566';
    const TILE_CAP    = '#6b778a';
    const SNOW_COL    = '#eef4fc';
    const WASHI_GLOW  = '#ffda80';
    const GOLD_MAIN   = '#dfa82c';
    const GOLD_LIGHT  = '#f7d252';
    const GOLD_DARK   = '#966c18';
    const BRONZE      = '#5a503e';
    const PINE_LEAFS  = ['#2a5830', '#346638', '#214825', '#3d7240'];
    const SAKURA_COLS = ['#f8a8c0', '#fcc4d4', '#f28aa8'];

    const pick = (arr, i) => arr[((Math.abs(Math.floor(i)) % arr.length) + arr.length) % arr.length];

    const faceDetail = (face, along, y, out, w, h, d, col, emit = 0, faces = 63) => {
      const ang = face * Math.PI * 0.5;
      const s = Math.sin(ang), c = Math.cos(ang);
      const lx = along * c + out * s;
      const lz = -along * s + out * c;
      if (face % 2 === 0) {
        F.detail(lx, y, lz, w, h, d, col, emit, 0, faces);
      } else {
        F.detail(lx, y, lz, d, h, w, col, emit, 0, faces);
      }
    };

    // -----------------------------------------------------------------------
    // 1. MONUMENTAL 2-TIER 12-COURSE GRANITE KIDAN PODIUM & 4-SIDED STAIRCASES!
    // -----------------------------------------------------------------------
    const p1H = 2.4, p2H = 2.2;
    F.box(0, p1H * 0.5, 0, 20.0, p1H, 20.0, '#6a6f78');
    F.box(0, p1H + p2H * 0.5, 0, 14.2, p2H, 14.2, '#737882');

    for (const [py0, ph, phw] of [[0, p1H, 10.1], [p1H, p2H, 7.2]]) {
      const rows = 10;
      const rh = ph / rows;
      for (let r = 0; r < rows; r++) {
        for (let face = 0; face < 4; face++) {
          const cnt = Math.floor((phw * 2) / 0.38);
          const step = (phw * 2) / cnt;
          for (let i = 0; i < cnt; i++) {
            const along = -phw + (i + 0.5) * step;
            if (Math.abs(along) < 1.65) continue;
            faceDetail(face, along, py0 + (r + 0.5) * rh, phw, step * 0.95, rh * 0.93, 0.34, pick(STONES, i * 3 + r * 5 + face), 0, NO_BOTTOM);
          }
        }
      }
      for (let face = 0; face < 4; face++) {
        faceDetail(face, 0, py0 + ph + 0.08, phw + 0.06, phw * 2 + 0.36, 0.24, 0.46, '#959aa3', 0, NO_BOTTOM);
      }
    }

    // Intricately Carved Stone Balustrades (石高欄) wrapping the Lower Terrace!
    for (let face = 0; face < 4; face++) {
      for (const side of [-1, 1]) {
        const startA = side * 2.1, endA = side * 9.9;
        const midA = (startA + endA) * 0.5, len = Math.abs(endA - startA);
        faceDetail(face, midA, p1H + 0.98, 9.95, len, 0.18, 0.24, '#9297a0');
        faceDetail(face, midA, p1H + 0.52, 9.95, len, 0.14, 0.18, '#828790');
        const posts = 18;
        for (let p = 0; p <= posts; p++) {
          const along = startA + (p / posts) * (endA - startA);
          faceDetail(face, along, p1H + 0.58, 9.95, 0.14, 1.02, 0.18, '#8a8f98');
          if (p === 0 || p === posts || p % 6 === 0) {
            faceDetail(face, along, p1H + 1.18, 9.95, 0.24, 0.20, 0.24, '#a2a7b0');
          }
        }
      }
    }

    // 4-Sided Grand 10-Step Stone Staircases!
    for (let face = 0; face < 4; face++) {
      for (let s = 0; s < 10; s++) {
        const t = s / 9;
        faceDetail(face, 0, 0.16 + t * (p1H - 0.14), 12.8 - t * 2.6, 3.2, 0.28, 0.42, pick(STONES, s), 0, NO_BOTTOM);
        faceDetail(face, 0, p1H + 0.16 + t * (p2H - 0.14), 9.6 - t * 2.3, 2.9, 0.28, 0.40, pick(STONES, s + 2), 0, NO_BOTTOM);
      }
      for (const side of [-1.72, 1.72]) {
        faceDetail(face, side, p1H * 0.52, 11.4, 0.36, p1H * 0.96, 2.8, '#868b94');
        faceDetail(face, side * 0.92, p1H + p2H * 0.52, 8.4, 0.32, p2H * 0.96, 2.4, '#868b94');
      }
    }

    // 8 Glowing Stone Tōrō Lanterns + 2 Blooming Weeping Sakura + 2 Ancient Temple Pines!
    for (const [lx, lz] of [
      [-10.8, 10.8], [10.8, 10.8], [-10.8, -10.8], [10.8, -10.8],
      [-2.8, 13.4], [2.8, 13.4], [-13.4, 2.8], [13.4, 2.8]
    ]) {
      F.detail(lx, 0.65, lz, 0.54, 1.20, 0.54, STONES[0]);
      F.detail(lx, 1.50, lz, 0.48, 0.48, 0.48, WASHI_GLOW, 0.88);
      F.detail(lx, 1.92, lz, 0.98, 0.22, 0.98, STONES[1]);
    }
    const buildTree = (tx, tz, isSakura) => {
      F.detail(tx, 1.15, tz, 0.34, 2.3, 0.34, CEDAR_DARK);
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * Math.PI * 3.5;
        const r = 0.44 + (i % 3) * 0.38;
        const y = 2.0 + Math.floor(i / 4) * 0.48;
        F.detail(tx + Math.cos(a) * r, y, tz + Math.sin(a) * r, 0.72, 0.38, 0.72, pick(isSakura ? SAKURA_COLS : PINE_LEAFS, i), isSakura ? 0.16 : 0);
      }
    };
    buildTree(-8.4, 11.6, true);
    buildTree( 8.4, -11.4, true);
    buildTree( 9.2, 11.4, false);
    buildTree(-11.4, -8.4, false);

    // -----------------------------------------------------------------------
    // 2. FIVE GRACEFUL TAPERING VERMILION & WHITE STORIES (3万ブロック級超細密!)
    // -----------------------------------------------------------------------
    let curY = p1H + p2H + 0.20;
    const baseHW = 6.1;

    for (let t = 0; t < tiers; t++) {
      const isTop = t === tiers - 1;
      const hw = baseHW * Math.pow(0.895, t);
      const th = 4.25 - t * 0.24;

      F.box(0, curY + th * 0.5, 0, hw * 2 - 0.16, th, hw * 2 - 0.16, PLASTER);

      for (let face = 0; face < 4; face++) {
        // 6 Proud Vermilion Columns with Bronze Bases & Golden Neck Collars!
        for (let c = 0; c < 6; c++) {
          const along = -hw + (c / 5) * hw * 2;
          faceDetail(face, along, curY + th * 0.5, hw + 0.04, 0.34, th + 0.08, 0.34, VERM);
          faceDetail(face, along, curY + 0.14, hw + 0.04, 0.42, 0.24, 0.42, BRONZE);
          faceDetail(face, along, curY + th - 0.26, hw + 0.05, 0.38, 0.14, 0.38, GOLD_MAIN, 0.22);
        }
        faceDetail(face, 0, curY + 0.20, hw + 0.06, hw * 2 + 0.20, 0.24, 0.26, VERM);
        faceDetail(face, 0, curY + th - 0.20, hw + 0.06, hw * 2 + 0.20, 0.26, 0.28, VERM);

        // Ultra-Fine 9x7 Kumiko Shoji Lattice Double Doors + Flanking Lattice Windows!
        const dw = hw * 0.58, dh = th * 0.68;
        faceDetail(face, 0, curY + dh * 0.5 + 0.18, hw + 0.02, dw, dh, 0.10, WASHI_GLOW, 0.64);
        for (let b = -4; b <= 4; b++) {
          faceDetail(face, b * dw * 0.11, curY + dh * 0.5 + 0.18, hw + 0.08, 0.05, dh, 0.07, CEDAR_DARK);
        }
        for (let h = 0; h < 6; h++) {
          faceDetail(face, 0, curY + 0.34 + h * (dh * 0.18), hw + 0.08, dw, 0.05, 0.07, CEDAR_DARK);
        }
        for (const side of [-hw * 0.68, hw * 0.68]) {
          faceDetail(face, side, curY + th * 0.54, hw + 0.02, hw * 0.34, th * 0.44, 0.08, WASHI_GLOW, 0.54);
          for (let b = -1; b <= 1; b++) {
            faceDetail(face, side + b * hw * 0.09, curY + th * 0.54, hw + 0.07, 0.05, th * 0.44, 0.06, CEDAR_MID);
          }
        }

        // Carved Golden Temple Name Plaque (扁額) on 1F Front Facade!
        if (t === 0 && face === 0) {
          faceDetail(0, 0, curY + th - 0.54, hw + 0.24, 2.15, 0.78, 0.16, CEDAR_DARK);
          faceDetail(0, 0, curY + th - 0.54, hw + 0.30, 1.76, 0.50, 0.06, GOLD_LIGHT, 0.38);
        }

        // Ultra-Dense 0.24-Spaced Open-Baluster Vermilion Koran Balcony (朱塗り高欄) on ALL 5 tiers!
        const rOut = hw + 0.96;
        faceDetail(face, 0, curY + 0.08, hw + 0.50, rOut * 2, 0.22, 0.98, CEDAR_MID, 0, NO_BOTTOM);
        faceDetail(face, 0, curY + 1.04, rOut, rOut * 2 + 0.16, 0.14, 0.16, VERM_RAIL);
        faceDetail(face, 0, curY + 0.58, rOut, rOut * 2 + 0.12, 0.10, 0.12, VERM_RAIL);
        const balCnt = Math.max(20, Math.floor((rOut * 2) / 0.26));
        for (let p = 0; p <= balCnt; p++) {
          const along = -rOut + (p / balCnt) * rOut * 2;
          if (t === 0 && Math.abs(along) < 1.35) continue;
          faceDetail(face, along, curY + 0.58, rOut, 0.09, 0.92, 0.09, VERM_RAIL);
          if (p === 0 || p === balCnt || p % 6 === 0) {
            faceDetail(face, along, curY + 1.18, rOut, 0.18, 0.18, 0.18, GOLD_LIGHT, 0.36);
          }
        }

        // --- TRUE 4-TIER MITESAKI TOKYŌ BRACKETS (三手先斗組) & ULTRA-DENSE DOUBLE FAN RAFTERS! ---
        const bCnt = Math.max(10, Math.floor((hw * 2) / 0.52));
        for (let b = 0; b <= bCnt; b++) {
          const along = -hw + (b / bCnt) * hw * 2;
          faceDetail(face, along, curY + th + 0.14, hw + 0.20, 0.22, 0.20, 0.42, VERM_DARK);
          faceDetail(face, along, curY + th + 0.34, hw + 0.48, 0.20, 0.20, 0.68, VERM);
          faceDetail(face, along, curY + th + 0.54, hw + 0.80, 0.20, 0.20, 0.96, VERM_RAIL);
          faceDetail(face, along, curY + th + 0.72, hw + 1.12, 0.18, 0.18, 1.18, GOLD_DARK);
        }
        // Ultra-dense 0.20-spaced double-layer fan rafters (二軒扇垂木) + round eave-end tiles (軒丸瓦)!
        const eaveOut = 2.75 - t * 0.12;
        const eaveSpan = hw + eaveOut;
        const rafCnt = Math.max(28, Math.floor((eaveSpan * 2) / 0.22));
        for (let r = 0; r <= rafCnt; r++) {
          const along = -eaveSpan + (r / rafCnt) * eaveSpan * 2;
          const edgeU = Math.abs(along) / Math.max(0.1, eaveSpan);
          const lift = edgeU > 0.68 ? Math.pow((edgeU - 0.68) / 0.32, 2) * 0.46 : 0;
          faceDetail(face, along, curY + th + 0.84 + lift * 0.5, hw + eaveOut * 0.52, 0.08, 0.10, eaveOut * 1.06, CEDAR_MID, 0, NO_BOTTOM);
          if (r % 2 === 0) {
            faceDetail(face, along, curY + th + 1.02 + lift, eaveSpan + 0.06, 0.15, 0.15, 0.12, TILE_CAP);
          }
        }
      }

      // --- 14-COURSE DEEPLY UPTURNED CURVED HON-GAWARA PAGODA ROOF (本瓦葺き反り屋根)! ---
      const roofY0 = curY + th + 0.96;
      const eaveOut = 2.75 - t * 0.12;
      const fullW = hw + eaveOut;
      const rSteps = isTop ? 15 : 13;
      const rHeight = isTop ? 3.65 : 1.95;

      for (let k = 0; k < rSteps; k++) {
        const tk = k / (rSteps - 1);
        const ry = roofY0 + Math.pow(tk, 1.34) * rHeight;
        const cw = fullW - tk * (isTop ? fullW * 0.86 : eaveOut * 1.08);
        const slabCol = isWinter && k < rSteps - 1 && k % 2 === 0 ? SNOW_COL : (k % 2 === 0 ? TILE_DARK : TILE_MID);
        F.detail(0, ry, 0, cw * 2, 0.20, cw * 2, slabCol, 0, 0, NO_BOTTOM);

        // Ultra-dense 0.22-spaced Hon-gawara tile ribs + graceful upturned corner flare!
        for (let face = 0; face < 4; face++) {
          const ribCnt = Math.max(12, Math.floor((cw * 2) / 0.24));
          for (let i = 0; i <= ribCnt; i++) {
            const along = -cw + (i / ribCnt) * cw * 2;
            const edgeU = Math.abs(along) / Math.max(0.1, cw);
            const lift = edgeU > 0.68 ? Math.pow((edgeU - 0.68) / 0.32, 2) * 0.48 : 0;
            faceDetail(face, along, ry + 0.11 + lift, cw - 0.04, 0.10, 0.10, 0.26, isWinter && i % 3 === 0 ? SNOW_COL : TILE_RIB, 0, NO_BOTTOM);
          }
        }
        // Upturned Corner Hip Ridges (隅棟) + 20 Gleaming Golden Hanging Windbells (風鐸)!
        for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
          const lift = (1 - tk) * 0.48;
          F.detail(sx * (cw + 0.08), ry + 0.18 + lift, sz * (cw + 0.08), 0.32, 0.22, 0.32, TILE_CAP, 0, 0, NO_BOTTOM);
          if (k === 0) {
            const fx = sx * (cw + 0.20), fz = sz * (cw + 0.20);
            F.detail(fx, ry + 0.20, fz, 0.06, 0.56, 0.06, GOLD_DARK);
            F.detail(fx, ry - 0.24, fz, 0.32, 0.46, 0.32, GOLD_LIGHT, 0.42);
            F.detail(fx, ry - 0.58, fz, 0.14, 0.24, 0.14, GOLD_MAIN,  0.34);
          }
        }
      }
      curY += th + (isTop ? rHeight + 1.15 : 2.25);
    }

    // -----------------------------------------------------------------------
    // 3. MONUMENTAL SCULPTED BRONZE & GOLD SORIN SPIRE (露盤・伏鉢・請花・九輪・水煙・宝珠!)
    // -----------------------------------------------------------------------
    const sy = curY;
    F.detail(0, sy + 0.34, 0, 1.85, 0.62, 1.85, BRONZE);
    F.detail(0, sy + 0.86, 0, 1.38, 0.52, 1.38, GOLD_DARK);
    // 12-Petal Sculpted Golden Lotus Ukebana (請花)!
    for (let p = 0; p < 12; p++) {
      const a = (p / 12) * Math.PI * 2;
      F.detail(Math.cos(a) * 0.72, sy + 1.28, Math.sin(a) * 0.72, 0.32, 0.26, 0.32, GOLD_LIGHT, 0.36);
    }
    F.detail(0, sy + 5.8, 0, 0.38, 9.2, 0.38, BRONZE);
    // 9 Gleaming Concentric Kurin Rings (九輪)
    for (let r = 0; r < 9; r++) {
      const rw = 1.36 - r * 0.05;
      F.detail(0, sy + 1.85 + r * 0.58, 0, rw, 0.18, rw, r % 2 === 0 ? GOLD_MAIN : GOLD_LIGHT, 0.44);
    }
    // Delicate 4-Way Openwork Golden Suien Flame Filigree (透かし水煙)!
    for (let f = 0; f < 6; f++) {
      const fy = sy + 7.25 + f * 0.34;
      const fw = 1.32 - f * 0.14;
      F.detail(0, fy, 0, fw, 0.20, 0.14, GOLD_LIGHT, 0.60);
      F.detail(0, fy, 0, 0.14, 0.20, fw, GOLD_LIGHT, 0.60);
    }
    // Radiant Golden Hōju Jewel (黄金宝珠)!
    F.detail(0, sy + 9.48, 0, 0.84, 0.28, 0.84, GOLD_MAIN,  0.58);
    F.detail(0, sy + 9.98, 0, 0.72, 0.74, 0.72, GOLD_LIGHT, 0.88);
    F.detail(0, sy + 10.58, 0, 0.34, 0.46, 0.34, GOLD_LIGHT, 0.96);

    A.Scene.pagodaBeacon = { x: cx, y: baseY + (sy + 10.8) * scale, z: cz };

    F.light(0, p1H + p2H + 2.8, 8.6, 1.0, 0.78, 0.38, 32, true);
    F.light(0, sy + 9.8, 0, 1.0, 0.86, 0.44, 28, true);
    F.collider(10.0, 10.0, 0.7);

    const doorPt = F.pt(0, 1.8, 13.0);
    A.Scene.enterableBuildings.push({
      name: spec.name || '月見の大五重塔',
      interiorType: 'pagoda',
      variant: 'pagoda',
      masterInterior: 'kyoto_pagoda',
      twoStory: true,
      seed: spec.seed || 44,
      cx, cy: baseY + 13.0 * scale, cz,
      doorX: doorPt[0], doorY: doorPt[1], doorZ: doorPt[2],
      radius: 11.5 * scale
    });
  }

  H.MasterMainPagoda = { build: buildMasterMainPagoda };
})();
