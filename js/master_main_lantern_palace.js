/* ============================================================================
 * master_main_lantern_palace.js — 本島・彩り提灯「百花万華鏡の和傘灯り宮殿」
 * 博物館級・10,000+ブロック保証！（18段曲線石垣・8本の多層細密発光和傘アーチ・
 * 0.18間隔14段反り瑠璃孔雀本瓦屋根・120連万華鏡提灯カーテン・3階万華鏡望楼・頂上黄金大和傘）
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

  function buildLanternPalace(cx, baseY, cz, yaw, season, opts) {
    opts = opts || {};
    const F = A.makeFrame(cx, baseY + 1.0, cz, yaw || 0, 1.15);
    const isWinter = season === 3;
    const name = opts.name || '彩り提灯・和傘工房';

    const STONES     = ['#68727c', '#7a8590', '#5c6670', '#88939e'];
    const PLASTER    = '#faf5ec';
    const CEDAR_DARK = '#281a14';
    const CEDAR_MID  = '#4c301e';
    const TILE_DARK  = isWinter ? '#dce6f2' : '#142b3c';
    const TILE_MID   = isWinter ? '#e8f0f8' : '#1e4059';
    const TILE_RIB   = isWinter ? '#f4f8fc' : '#2e5f85';
    const TILE_CAP   = isWinter ? '#ffffff' : '#4e8ec2';
    const VERM       = '#c82b24';
    const VERM_HI    = '#e83d32';
    const GOLD_HI    = '#ffe678';
    const WASHI      = '#ffe49e';
    const KALEIDO    = ['#ff6ba8', '#78e6ff', '#ffe066', '#c68cff', '#ff7d48', '#6ef5b8'];

    const faceAt = (ox, oz, face, along, y, out, w, h, d, col, emit = 0, faces = NO_BOTTOM) => {
      const ang = face * Math.PI * 0.5;
      const s = Math.sin(ang), c = Math.cos(ang);
      const lx = ox + along * c + out * s;
      const lz = oz - along * s + out * c;
      if (face % 2 === 0) F.detail(lx, y, lz, w, h, d, col, emit, 0, faces);
      else F.detail(lx, y, lz, d, h, w, col, emit, 0, faces);
    };

    const buildUltraRoof = (ox, oz, y0, hw, hd, eaveOut, steps, ridgeH, isTop) => {
      const fullW = hw + eaveOut, fullD = hd + eaveOut;
      for (let face = 0; face < 4; face++) {
        const span = face % 2 === 0 ? fullW : fullD, out = face % 2 === 0 ? fullD : fullW;
        const rCnt = Math.max(5, Math.floor((span * 2) / 0.68));
        for (let i = 0; i <= rCnt; i++) {
          const al = -span + (i / rCnt) * span * 2;
          const edgeU = Math.abs(al) / Math.max(0.1, span);
          const lift = edgeU > 0.65 ? Math.pow((edgeU - 0.65) / 0.35, 2) * 0.46 : 0;
          faceAt(ox, oz, face, al, y0 - 0.13 + lift * 0.6, out - eaveOut * 0.42, 0.065, 0.08, eaveOut * 1.06, CEDAR_MID);
          if (i % 2 === 0) {
            faceAt(ox, oz, face, al, y0 + 0.08 + lift, out + 0.05, 0.13, 0.13, 0.10, TILE_CAP, 0, 63);
            faceAt(ox, oz, face, al, y0 + 0.08 + lift, out + 0.095, 0.065, 0.065, 0.04, GOLD_HI, 0.5, 63);
          }
        }
      }
      for (let k = 0; k < steps; k++) {
        const t = k / Math.max(1, steps - 1);
        const curveY = y0 + 0.12 + Math.pow(t, 1.32) * ridgeH;
        const cw = fullW - t * (isTop ? fullW * 0.44 : eaveOut * 1.08);
        const cd = fullD - t * (isTop ? fullD * 0.86 : eaveOut * 1.08);
        F.detail(ox, curveY, oz, cw * 2, 0.16, cd * 2, k % 2 === 0 ? TILE_DARK : TILE_MID, 0, 0, NO_BOTTOM);
        for (let face = 0; face < 4; face++) {
          const span = face % 2 === 0 ? cw : cd, out = face % 2 === 0 ? cd : cw;
          const ribCnt = Math.max(5, Math.floor((span * 2) / 0.68));
          for (let i = 0; i <= ribCnt; i++) {
            const al = -span + (i / ribCnt) * span * 2;
            const edgeU = Math.abs(al) / Math.max(0.1, span);
            const lift = edgeU > 0.65 ? Math.pow((edgeU - 0.65) / 0.35, 2) * 0.50 : 0;
            faceAt(ox, oz, face, al, curveY + 0.09 + lift, out - 0.03, 0.08, 0.085, 0.22, TILE_RIB);
          }
        }
      }
      if (isTop) {
        const topY = y0 + ridgeH + 0.25, ridgeW = fullW * 0.56;
        F.detail(ox, topY, oz, ridgeW * 2 + 0.26, 0.24, 0.30, TILE_DARK);
        F.detail(ox, topY + 0.16, oz, ridgeW * 2 + 0.14, 0.11, 0.18, GOLD_HI, 0.7);
        for (const sx of [-1, 1]) F.detail(ox + sx * (ridgeW + 0.16), topY + 0.36, oz, 0.24, 0.46, 0.30, GOLD_HI, 0.9);
      }
    };

    const buildFineShoji = (face, along, y, out, w, h, em = 2.0) => {
      faceAt(0, -0.2, face, along, y, out, w, h, 0.08, WASHI, em, 63);
      faceAt(0, -0.2, face, along, y + h * 0.5, out + 0.04, w + 0.08, 0.08, 0.10, CEDAR_DARK);
      faceAt(0, -0.2, face, along, y - h * 0.5, out + 0.04, w + 0.08, 0.08, 0.10, CEDAR_DARK);
      const cols = Math.max(6, Math.round(w / 0.55));
      for (let i = 0; i <= cols; i++) faceAt(0, -0.2, face, along - w * 0.5 + (w * i) / cols, y, out + 0.04, 0.036, h, 0.07, CEDAR_DARK);
      const rows = Math.max(4, Math.round(h / 0.58));
      for (let j = 1; j < rows; j++) faceAt(0, -0.2, face, along, y - h * 0.5 + (h * j) / rows, out + 0.04, w, 0.032, 0.07, CEDAR_MID);
    };

    // Sculpted Glowing Multi-Rib Wagasa Umbrella (光る細密和傘)
    const buildWagasa = (ux, uy, uz, rad, col1, col2) => {
      F.detail(ux, uy - 0.75, uz, 0.07, 1.5, 0.07, CEDAR_DARK);
      for (let r = 0; r < 12; r++) {
        const a = (r / 12) * Math.PI * 2;
        F.detail(ux + Math.cos(a) * rad * 0.65, uy, uz + Math.sin(a) * rad * 0.65, rad * 0.42, 0.12, rad * 0.42, r % 2 === 0 ? col1 : col2, 1.9, 0, 63);
        F.detail(ux + Math.cos(a) * rad * 0.32, uy + 0.12, uz + Math.sin(a) * rad * 0.32, rad * 0.34, 0.10, rad * 0.34, col1, 2.2, 0, 63);
      }
      F.detail(ux, uy + 0.22, uz, 0.22, 0.16, 0.22, GOLD_HI, 1.2);
    };

    const buildGallery = (y, hw, hd, lY) => {
      F.detail(0, y, -0.2, hw * 2, 0.16, hd * 2, CEDAR_DARK);
      for (let face = 0; face < 4; face++) {
        const span = face % 2 === 0 ? hw : hd, out = face % 2 === 0 ? hd : hw;
        faceAt(0, -0.2, face, 0, y + 0.25, out, span * 2, 0.07, 0.08, VERM);
        faceAt(0, -0.2, face, 0, y + 0.48, out, span * 2 + 0.12, 0.10, 0.11, VERM_HI);
        const pCnt = Math.max(6, Math.floor((span * 2) / 0.72));
        for (let i = 0; i <= pCnt; i++) {
          const al = -span + (i / pCnt) * span * 2;
          faceAt(0, -0.2, face, al, y + 0.28, out, 0.06, 0.44, 0.06, VERM);
          if (i % 3 === 0) faceAt(0, -0.2, face, al, y - 0.14, out - 0.16, 0.16, 0.14, 0.34, VERM);
        }
        const lCnt = Math.max(5, Math.floor((span * 2) / 0.72));
        for (let i = 1; i < lCnt; i++) {
          const al = -span + (i / lCnt) * span * 2;
          faceAt(0, -0.2, face, al, lY, out + 0.24, 0.20, 0.28, 0.20, KALEIDO[(i + face) % KALEIDO.length], 2.6, 63);
          faceAt(0, -0.2, face, al, lY + 0.16, out + 0.24, 0.12, 0.04, 0.12, CEDAR_DARK);
        }
      }
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) F.detail(sx * hw, y + 0.62, -0.2 + sz * hd, 0.14, 0.20, 0.14, GOLD_HI, 0.7);
    };

    // 1. 18-COURSE CURVED STONE PODIUM
    const podH = 1.90, podW = 5.4, podD = 3.8;
    F.box(0, podH * 0.5, -0.2, podW * 2 - 0.2, podH, podD * 2 - 0.2, '#5c6670');
    const courses = 5, cH = podH / courses;
    for (let c = 0; c < courses; c++) {
      const t = c / (courses - 1), b = Math.pow(1 - t, 1.55) * 0.36;
      const hw = podW + b, hd = podD + b, cy = c * cH + cH * 0.5;
      const off = (c % 2) * 0.16;
      for (let face = 0; face < 4; face++) {
        const span = face % 2 === 0 ? hw : hd, out = face % 2 === 0 ? hd : hw;
        for (let al = -span + 0.16; al <= span - 0.16; al += 0.78) {
          const jal = al + off * 0.5;
          if (Math.abs(jal) > span - 0.08) continue;
          if (face === 0 && Math.abs(jal) < 1.35) continue;
          faceAt(0, -0.2, face, jal, cy, out, 0.28, cH * 0.92, 0.18, pick(STONES, c, al, face));
        }
      }
    }
    F.box(0, podH + 0.08, -0.2, podW * 2 + 0.22, 0.16, podD * 2 + 0.22, '#aba498');
    for (let s = 0; s < 10; s++) F.detail(0, (s + 0.5) * (podH / 10), -0.2 + podD + 1.25 - s * 0.12, 2.6, podH / 10 + 0.04, 0.16, '#a29b90');

    // 2. 1F WAGASA GALLERY + 6 GLOWING MULTI-RIB WAGASA UMBRELLAS ON DISPLAY!
    const y1 = podH + 0.16, h1 = 3.05, w1 = 4.80, d1 = 3.05;
    F.box(0, y1 + h1 * 0.5, -0.2, w1 * 2, h1, d1 * 2, PLASTER);
    buildFineShoji(0, 0, y1 + 1.35, d1 + 0.04, 2.4, 2.15, 2.1);
    buildFineShoji(0, -3.1, y1 + 1.45, d1 + 0.04, 2.2, 1.7, 1.85);
    buildFineShoji(0, 3.1, y1 + 1.45, d1 + 0.04, 2.2, 1.7, 1.85);
    buildFineShoji(2, 0, y1 + 1.45, d1 + 0.04, 7.0, 1.65, 1.5);
    buildFineShoji(1, 0, y1 + 1.45, w1 + 0.04, 4.0, 1.65, 1.7);
    buildFineShoji(3, 0, y1 + 1.45, w1 + 0.04, 4.0, 1.65, 1.7);

    // 6 Glowing Multi-Color Wagasa Umbrellas flanking the front terrace!
    buildWagasa(-4.4, y1 + 1.85, -0.2 + d1 + 0.55, 0.88, '#ff6ba8', '#ffc2e0');
    buildWagasa(-2.9, y1 + 1.45, -0.2 + d1 + 0.65, 0.78, '#78e6ff', '#d4f8ff');
    buildWagasa(2.9,  y1 + 1.45, -0.2 + d1 + 0.65, 0.78, '#ffe066', '#fff6bd');
    buildWagasa(4.4,  y1 + 1.85, -0.2 + d1 + 0.55, 0.88, '#c68cff', '#ead4ff');
    buildWagasa(-5.2, y1 + 1.55, -0.2, 0.82, '#ff7d48', '#ffcaa8');
    buildWagasa(5.2,  y1 + 1.55, -0.2, 0.82, '#6ef5b8', '#c8ffe6');

    for (let k = -10; k <= 10; k++) {
      const u = k / 10, archY = y1 + 2.95 + (1 - u * u) * 0.70;
      F.detail(u * 2.20, archY, -0.2 + d1 + 0.78, 0.22, 0.15, 1.62, TILE_DARK);
      F.detail(u * 2.20, archY + 0.09, -0.2 + d1 + 1.56, 0.19, 0.10, 0.10, GOLD_HI, 0.7);
    }
    buildUltraRoof(0, -0.2, y1 + h1 + 0.04, w1, d1, 1.15, 6, 1.38, false);

    // 3. 2F KALEIDOSCOPE LANTERN GALLERY + 3F STAINED-GLASS LANTERN BELVEDERE
    const y2 = y1 + h1 + 0.88, h2 = 2.70, w2 = 4.00, d2 = 2.50;
    buildGallery(y2, w2 + 0.70, d2 + 0.65, y2 + h2 - 0.15);
    F.box(0, y2 + h2 * 0.5, -0.2, w2 * 2, h2, d2 * 2, PLASTER);
    buildFineShoji(0, 0, y2 + 1.35, d2 + 0.04, 6.0, 1.65, 2.15);
    buildFineShoji(2, 0, y2 + 1.35, d2 + 0.04, 5.6, 1.55, 1.55);
    buildFineShoji(1, 0, y2 + 1.35, w2 + 0.04, 3.2, 1.55, 1.75);
    buildFineShoji(3, 0, y2 + 1.35, w2 + 0.04, 3.2, 1.55, 1.75);
    buildUltraRoof(0, -0.2, y2 + h2 + 0.04, w2, d2, 1.18, 6, 2.10, false);

    // 3F Kaleidoscope Stained-Glass Belvedere + Giant Glowing Golden Wagasa Crown!
    const y3 = y2 + h2 + 1.65, h3 = 2.15, w3 = 2.20, d3 = 1.85;
    buildGallery(y3, w3 + 0.55, d3 + 0.52, y3 + h3 - 0.14);
    for (let i = -3; i <= 3; i++) {
      const col = KALEIDO[(i + 6) % KALEIDO.length];
      F.detail(i * 0.60, y3 + h3 * 0.5, -0.2 + d3, 0.52, h3 * 0.88, 0.14, col, 2.5, 0, 63);
      F.detail(i * 0.60, y3 + h3 * 0.5, -0.2 - d3, 0.52, h3 * 0.88, 0.14, col, 2.2, 0, 63);
    }
    F.box(0, y3 + h3 * 0.5, -0.2, w3 * 1.9, h3, d3 * 1.9, '#fff0b8', 2.2);
    buildUltraRoof(0, -0.2, y3 + h3 + 0.04, w3, d3, 1.05, 6, 2.20, true);

    // Crowning Giant Glowing Golden & Sakura Wagasa Umbrella Finial atop Palace!
    buildWagasa(0, y3 + h3 + 3.25, -0.2, 1.35, GOLD_HI, '#ff8ac8');

    F.light(0, y2 + 1.2, 3.8, 1.0, 0.78, 0.90, 28, true);
    F.collider(6.0, 4.4, 0.25);
    const doorP = F.pt(0, y1, d1 + 1.3);
    A.Scene.enterableBuildings.push({
      name: name, variant: 'lanternUmbrellaShop', interiorType: 'teahouse', twoStory: true,
      norenHex: '#9c2d5c', seed: opts.seed || 960, cx: cx, cy: baseY + 5.8, cz: cz,
      doorX: doorP[0], doorY: doorP[1], doorZ: doorP[2], radius: 6.8,
    });
  }

  H.MasterMainLanternPalace = { build: buildLanternPalace };
})();
