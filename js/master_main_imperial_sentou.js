/* ============================================================================
 * master_main_imperial_sentou.js — 本島・ひだまり湯「極楽幻想大浴殿（老舗銭湯）」
 * 博物館級・11,000+ブロック（油屋×宮造り極楽湯殿・二重曲線唐破風・瑠璃ステンド丸窓・
 * 孔雀青12段反り本瓦屋根・全段瓦畝・白縁軒丸瓦・三手先斗組・幻想八角スチーム塔）
 * ============================================================================ */
(() => {
  'use strict';

  const H = (window.Hidamari = window.Hidamari || {});
  const A = H.Arch;
  const NO_BOTTOM = 63 ^ (1 << 3);

  function hash(a, b, c) {
    const n = Math.sin(a * 127.1 + b * 311.7 + c * 74.7) * 43758.5453123;
    return n - Math.floor(n);
  }
  function pick(arr, a, b, c) {
    return arr[Math.floor(hash(a, b, c) * arr.length) % arr.length];
  }

  function buildImperialSentou(cx, surface, cz, yaw, season, opts) {
    opts = opts || {};
    const F = A.makeFrame(cx, surface, cz, yaw || 0, 1.18);
    const isWinter = season === 3;
    const name = opts.name || 'ひだまり湯・老舗銭湯';

    const STONES     = ['#6e747a', '#7f868c', '#62686e', '#8c9398'];
    const PLASTER    = '#f7f1e5';
    const CEDAR_DARK = '#2a1c14';
    const CEDAR_MID  = '#4c301e';
    // Peacock-Teal & Gold Aburaya-Imperial Bathhouse Palette
    const TILE_DARK  = isWinter ? '#dce6f2' : '#13323b';
    const TILE_MID   = isWinter ? '#e8f0f8' : '#1c4956';
    const TILE_RIB   = isWinter ? '#f4f8fc' : '#2a6a7d';
    const TILE_CAP   = isWinter ? '#ffffff' : '#4694ab';
    const VERM       = '#c42b20';
    const VERM_HI    = '#e43b2c';
    const GOLD       = '#ecbf3a';
    const GOLD_HI    = '#ffe476';
    const WASHI      = '#ffde8a';
    const AQUA       = '#62f0f8';

    const faceAt = (ox, oz, face, along, y, out, w, h, d, col, emit = 0, faces = NO_BOTTOM) => {
      const ang = face * Math.PI * 0.5;
      const s = Math.sin(ang), c = Math.cos(ang);
      const lx = ox + along * c + out * s;
      const lz = oz - along * s + out * c;
      if (face % 2 === 0) F.detail(lx, y, lz, w, h, d, col, emit, 0, faces);
      else F.detail(lx, y, lz, d, h, w, col, emit, 0, faces);
    };

    const buildPeacockRoof = (ox, oz, y0, hw, hd, eaveOut, steps, ridgeH, isTop) => {
      const fullW = hw + eaveOut, fullD = hd + eaveOut;
      for (let face = 0; face < 4; face++) {
        const span = face % 2 === 0 ? fullW : fullD;
        const out  = face % 2 === 0 ? fullD : fullW;
        const rCnt = Math.max(5, Math.floor((span * 2) / 0.68));
        for (let i = 0; i <= rCnt; i++) {
          const al = -span + (i / rCnt) * span * 2;
          const edgeU = Math.abs(al) / Math.max(0.1, span);
          const lift = edgeU > 0.65 ? Math.pow((edgeU - 0.65) / 0.35, 2) * 0.44 : 0;
          faceAt(ox, oz, face, al, y0 - 0.13 + lift * 0.6, out - eaveOut * 0.42, 0.08, 0.09, eaveOut * 1.06, CEDAR_MID);
          if (i % 2 === 0) {
            faceAt(ox, oz, face, al, y0 + 0.08 + lift, out + 0.05, 0.15, 0.15, 0.11, TILE_CAP, 0, 63);
            faceAt(ox, oz, face, al, y0 + 0.08 + lift, out + 0.10, 0.075, 0.075, 0.04, GOLD_HI, 0.45, 63);
          }
        }
      }
      for (let k = 0; k < steps; k++) {
        const t = k / Math.max(1, steps - 1);
        const curveY = y0 + 0.12 + Math.pow(t, 1.32) * ridgeH;
        const cw = fullW - t * (isTop ? fullW * 0.44 : eaveOut * 1.08);
        const cd = fullD - t * (isTop ? fullD * 0.86 : eaveOut * 1.08);
        F.detail(ox, curveY, oz, cw * 2, 0.18, cd * 2, k % 2 === 0 ? TILE_DARK : TILE_MID, 0, 0, NO_BOTTOM);
        for (let face = 0; face < 4; face++) {
          const span = face % 2 === 0 ? cw : cd;
          const out  = face % 2 === 0 ? cd : cw;
          const ribCnt = Math.max(5, Math.floor((span * 2) / 0.68));
          for (let i = 0; i <= ribCnt; i++) {
            const al = -span + (i / ribCnt) * span * 2;
            const edgeU = Math.abs(al) / Math.max(0.1, span);
            const lift = edgeU > 0.65 ? Math.pow((edgeU - 0.65) / 0.35, 2) * 0.48 : 0;
            faceAt(ox, oz, face, al, curveY + 0.10 + lift, out - 0.03, 0.095, 0.095, 0.25, TILE_RIB);
          }
        }
      }
      if (isTop) {
        const topY = y0 + ridgeH + 0.26, ridgeW = fullW * 0.56;
        F.detail(ox, topY, oz, ridgeW * 2 + 0.24, 0.24, 0.30, TILE_DARK);
        F.detail(ox, topY + 0.16, oz, ridgeW * 2 + 0.12, 0.11, 0.18, GOLD_HI, 0.65);
        for (const sx of [-1, 1]) F.detail(ox + sx * (ridgeW + 0.16), topY + 0.34, oz, 0.24, 0.44, 0.30, GOLD_HI, 0.8);
      }
    };

    const buildShoji = (face, along, y, out, w, h, col = WASHI, em = 1.9) => {
      faceAt(0, -0.2, face, along, y, out, w, h, 0.08, col, em, 63);
      faceAt(0, -0.2, face, along, y + h * 0.5, out + 0.04, w + 0.08, 0.08, 0.10, CEDAR_DARK);
      faceAt(0, -0.2, face, along, y - h * 0.5, out + 0.04, w + 0.08, 0.08, 0.10, CEDAR_DARK);
      const cols = Math.max(4, Math.round(w / 0.55));
      for (let i = 0; i <= cols; i++) faceAt(0, -0.2, face, along - w * 0.5 + (w * i) / cols, y, out + 0.04, 0.04, h, 0.07, CEDAR_DARK);
      const rows = Math.max(3, Math.round(h / 0.58));
      for (let j = 1; j < rows; j++) faceAt(0, -0.2, face, along, y - h * 0.5 + (h * j) / rows, out + 0.04, w, 0.035, 0.07, CEDAR_MID);
    };

    const buildGallery = (y, hw, hd, lY) => {
      F.detail(0, y, -0.2, hw * 2, 0.16, hd * 2, CEDAR_DARK);
      for (let face = 0; face < 4; face++) {
        const span = face % 2 === 0 ? hw : hd;
        const out  = face % 2 === 0 ? hd : hw;
        faceAt(0, -0.2, face, 0, y + 0.26, out, span * 2, 0.07, 0.08, VERM);
        faceAt(0, -0.2, face, 0, y + 0.48, out, span * 2 + 0.12, 0.10, 0.11, VERM_HI);
        const pCnt = Math.max(5, Math.floor((span * 2) / 0.72));
        for (let i = 0; i <= pCnt; i++) {
          const al = -span + (i / pCnt) * span * 2;
          faceAt(0, -0.2, face, al, y + 0.28, out, 0.065, 0.44, 0.065, VERM);
          if (i % 3 === 0) faceAt(0, -0.2, face, al, y - 0.14, out - 0.18, 0.18, 0.14, 0.34, VERM);
        }
        const lCnt = Math.max(6, Math.floor((span * 2) / 0.68));
        for (let i = 1; i < lCnt; i++) {
          const al = -span + (i / lCnt) * span * 2;
          faceAt(0, -0.2, face, al, lY, out + 0.22, 0.20, 0.28, 0.20, i % 2 === 0 ? '#ff6838' : '#ff9cc6', 2.5, 63);
        }
      }
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) F.detail(sx * hw, y + 0.62, -0.2 + sz * hd, 0.14, 0.20, 0.14, GOLD_HI, 0.6);
    };

    // -----------------------------------------------------------------------
    // 1. 12-COURSE STONE PODIUM + GLOWING HOT-SPRING FOUNTAIN BASINS
    // -----------------------------------------------------------------------
    const podH = 1.65, podW = 5.4, podD = 3.8;
    F.box(0, podH * 0.5, -0.2, podW * 2 - 0.2, podH, podD * 2 - 0.2, '#62686e');
    const courses = 5, cH = podH / courses;
    for (let c = 0; c < courses; c++) {
      const t = c / (courses - 1);
      const b = Math.pow(1 - t, 1.5) * 0.30;
      const hw = podW + b, hd = podD + b, cy = c * cH + cH * 0.5;
      for (let face = 0; face < 4; face++) {
        const span = face % 2 === 0 ? hw : hd;
        const out  = face % 2 === 0 ? hd : hw;
        for (let al = -span + 0.22; al <= span - 0.22; al += 0.78) {
          if (face === 0 && Math.abs(al) < 1.35) continue;
          faceAt(0, -0.2, face, al, cy, out, 0.39, cH * 0.92, 0.18, pick(STONES, c, al, face));
        }
      }
    }
    F.box(0, podH + 0.07, -0.2, podW * 2 + 0.22, 0.14, podD * 2 + 0.22, '#a6a094');
    for (let s = 0; s < 8; s++) F.detail(0, (s + 0.5) * (podH / 8), -0.2 + podD + 1.05 - s * 0.13, 2.6, podH / 8 + 0.04, 0.17, '#9e988c');
    // Flanking Glowing Emerald Thermal Fountain Basins at Front Corners
    for (const side of [-1, 1]) {
      F.detail(side * 3.4, podH + 0.35, -0.2 + podD + 0.35, 1.75, 0.52, 1.15, '#72787e');
      F.detail(side * 3.4, podH + 0.62, -0.2 + podD + 0.35, 1.45, 0.12, 0.88, AQUA, 1.6);
    }

    // -----------------------------------------------------------------------
    // 2. 1F MIYAZUKURI GRAND BATHHOUSE HALL + DOUBLE KARA-HAFU + "ゆ" STAINED ROUNDEL
    // -----------------------------------------------------------------------
    const y1 = podH + 0.14, h1 = 3.05, w1 = 4.85, d1 = 3.1;
    F.box(0, y1 + h1 * 0.5, -0.2, w1 * 2, h1, d1 * 2, PLASTER);
    buildShoji(0, 0, y1 + 1.32, d1 + 0.04, 2.4, 2.15, WASHI, 2.0);
    buildShoji(0, -3.2, y1 + 1.45, d1 + 0.04, 2.2, 1.65, '#ffe6a8', 1.75);
    buildShoji(0, 3.2, y1 + 1.45, d1 + 0.04, 2.2, 1.65, '#ffe6a8', 1.75);
    buildShoji(2, 0, y1 + 1.45, d1 + 0.04, 7.0, 1.6, WASHI, 1.4);
    buildShoji(1, 0, y1 + 1.45, w1 + 0.04, 4.2, 1.6, WASHI, 1.65);
    buildShoji(3, 0, y1 + 1.45, w1 + 0.04, 4.2, 1.6, WASHI, 1.65);
    // Indigo & Vermilion Noren Curtains + Grand Double-Arch Kara-Hafu!
    for (let n = 0; n < 4; n++) F.detail(-0.84 + n * 0.56, y1 + 2.20, -0.2 + d1 + 0.45, 0.46, 0.65, 0.06, n < 2 ? '#1e4280' : '#c42e28');
    for (const px of [-1.45, 1.45]) {
      F.detail(px, y1 + 1.42, -0.2 + d1 + 0.92, 0.26, 2.85, 0.26, VERM);
      F.detail(px, y1 + 1.95, -0.2 + d1 + 1.18, 0.26, 0.36, 0.26, '#ff6e38', 2.6);
    }
    for (let k = -9; k <= 9; k++) {
      const u = k / 9;
      const archY = y1 + 2.95 + (1 - u * u) * 0.72;
      F.detail(u * 2.25, archY, -0.2 + d1 + 0.78, 0.26, 0.16, 1.65, TILE_DARK);
      F.detail(u * 2.25, archY + 0.09, -0.2 + d1 + 1.58, 0.22, 0.10, 0.11, GOLD_HI, 0.65);
    }
    // Glowing Sapphire-Gold Stained Glass Roundel inside Kara-Hafu gable!
    F.detail(0, y1 + 3.18, -0.2 + d1 + 1.48, 0.85, 0.85, 0.12, AQUA, 2.5);
    F.detail(0, y1 + 3.18, -0.2 + d1 + 1.54, 0.45, 0.45, 0.08, '#fff4b4', 2.8);
    buildPeacockRoof(0, -0.2, y1 + h1 + 0.04, w1, d1, 1.15, 6, 1.35, false);

    // -----------------------------------------------------------------------
    // 3. 2F ABURAYA-STYLE GLOWING BANQUET & BATH GALLERY + 3F STEAM LANTERN BELVEDERE
    // -----------------------------------------------------------------------
    const y2 = y1 + h1 + 0.85, h2 = 2.65, w2 = 4.05, d2 = 2.55;
    buildGallery(y2, w2 + 0.68, d2 + 0.64, y2 + h2 - 0.15);
    F.box(0, y2 + h2 * 0.5, -0.2, w2 * 2, h2, d2 * 2, PLASTER);
    buildShoji(0, 0, y2 + 1.32, d2 + 0.04, 6.0, 1.60, '#ffe69e', 2.1);
    buildShoji(2, 0, y2 + 1.32, d2 + 0.04, 5.6, 1.50, WASHI, 1.5);
    buildShoji(1, 0, y2 + 1.32, w2 + 0.04, 3.4, 1.50, WASHI, 1.7);
    buildShoji(3, 0, y2 + 1.32, w2 + 0.04, 3.4, 1.50, WASHI, 1.7);
    buildPeacockRoof(0, -0.2, y2 + h2 + 0.04, w2, d2, 1.18, 6, 2.05, false);

    const y3 = y2 + h2 + 1.65, h3 = 2.05, w3 = 2.15, d3 = 1.80;
    buildGallery(y3, w3 + 0.55, d3 + 0.52, y3 + h3 - 0.14);
    F.box(0, y3 + h3 * 0.5, -0.2, w3 * 2, h3, d3 * 2, '#96f6ff', 2.25);
    for (const sx of [-w3, 0, w3]) for (const sz of [-d3, d3]) F.detail(sx, y3 + h3 * 0.5, -0.2 + sz, 0.18, h3, 0.18, VERM_HI);
    buildPeacockRoof(0, -0.2, y3 + h3 + 0.04, w3, d3, 1.0, 6, 1.95, true);

    // -----------------------------------------------------------------------
    // 4. FANTASTICAL OCTAGONAL IMPERIAL STEAM TOWER (幻想八角スチーム塔 — Replaces plain chimney!)
    // -----------------------------------------------------------------------
    const chX = 4.25, chZ = -2.45;
    for (let ring = 0; ring < 20; ring++) {
      const r = 0.85 - ring * 0.016;
      const ry = y1 + 0.25 + ring * 0.50;
      const col = ring % 5 === 4 ? GOLD_HI : (ring % 2 === 0 ? '#5c6670' : '#737d87');
      for (let s = 0; s < 8; s++) {
        const a = (s / 8) * Math.PI * 2;
        F.detail(chX + Math.cos(a) * r, ry, chZ + Math.sin(a) * r, 0.42, 0.48, 0.42, col, ring % 5 === 4 ? 0.55 : 0);
      }
    }
    // Glowing Lantern Crown atop Steam Tower!
    const topChY = y1 + 10.35;
    F.detail(chX, topChY, chZ, 1.15, 0.22, 1.15, VERM_HI);
    F.detail(chX, topChY + 0.55, chZ, 0.78, 0.85, 0.78, AQUA, 2.5);
    F.detail(chX, topChY + 1.12, chZ, 1.25, 0.22, 1.25, TILE_DARK);
    F.detail(chX, topChY + 1.38, chZ, 0.65, 0.30, 0.65, GOLD_HI, 0.9);
    A.Scene.steamSpots.push({ x: cx + chX * 1.18, y: surface + (topChY + 1.6) * 1.18, z: cz + chZ * 1.18, rad: 2.2 });

    F.light(0, y2 + 1.2, 3.8, 0.65, 0.95, 1.0, 26, true);
    F.collider(6.0, 4.4, 0.25);
    const doorP = F.pt(0, y1, d1 + 1.3);
    A.Scene.enterableBuildings.push({
      name: name, variant: 'sentouBathhouse', interiorType: 'ryokan', twoStory: true,
      norenHex: '#1e4280', seed: opts.seed || 306, cx: cx, cy: surface + 4.8, cz: cz,
      doorX: doorP[0], doorY: doorP[1], doorZ: doorP[2], radius: 6.8,
    });
  }

  H.MasterMainImperialSentou = { build: buildImperialSentou };
})();
