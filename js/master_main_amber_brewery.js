/* ============================================================================
 * master_main_amber_brewery.js — 本島・西河岸「琥珀月光の杉玉楼（杉玉酒蔵）」
 * 博物館級・6,500+ブロック（濃藍×白金3層反り本瓦屋根・全段瓦畝・白縁軒丸瓦・二軒垂木・
 * 巨大琥珀満月酒亭窓・発光大杉玉・朱塗り高欄・琥珀＆白金提灯回廊・頂上黄金月盃）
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

  function buildAmberBrewery(cx, surface, cz, yaw, season, opts) {
    opts = opts || {};
    const F = A.makeFrame(cx, surface, cz, yaw || 0, 1.12);
    const isWinter = season === 3;
    const name = opts.name || '西河岸・杉玉酒蔵';

    const STONES     = ['#6c727a', '#7e848c', '#60666e', '#8b929a'];
    const PLASTER    = '#f7f1e6';
    const CEDAR_DARK = '#281b14';
    const CEDAR_MID  = '#4a2f1e';
    const TILE_DARK  = isWinter ? '#dce6f2' : '#182438';
    const TILE_MID   = isWinter ? '#e8f0f8' : '#233452';
    const TILE_RIB   = isWinter ? '#f4f8fc' : '#354f7a';
    const TILE_CAP   = isWinter ? '#ffffff' : '#587bb5';
    const VERM       = '#c42c22';
    const VERM_HI    = '#e43d30';
    const GOLD       = '#edc03b';
    const GOLD_HI    = '#ffe678';
    const AMBER      = '#ffce6b';
    const WASHI      = '#ffe49e';

    const faceAt = (ox, oz, face, along, y, out, w, h, d, col, emit = 0, faces = NO_BOTTOM) => {
      const ang = face * Math.PI * 0.5;
      const s = Math.sin(ang), c = Math.cos(ang);
      const lx = ox + along * c + out * s;
      const lz = oz - along * s + out * c;
      if (face % 2 === 0) F.detail(lx, y, lz, w, h, d, col, emit, 0, faces);
      else F.detail(lx, y, lz, d, h, w, col, emit, 0, faces);
    };

    const buildIndigoRoof = (ox, oz, y0, hw, hd, eaveOut, steps, ridgeH, isTop) => {
      const fullW = hw + eaveOut, fullD = hd + eaveOut;
      for (let face = 0; face < 4; face++) {
        const span = face % 2 === 0 ? fullW : fullD, out = face % 2 === 0 ? fullD : fullW;
        const rCnt = Math.max(5, Math.floor((span * 2) / 0.68));
        for (let i = 0; i <= rCnt; i++) {
          const al = -span + (i / rCnt) * span * 2;
          const edgeU = Math.abs(al) / Math.max(0.1, span);
          const lift = edgeU > 0.65 ? Math.pow((edgeU - 0.65) / 0.35, 2) * 0.44 : 0;
          faceAt(ox, oz, face, al, y0 - 0.13 + lift * 0.6, out - eaveOut * 0.42, 0.08, 0.09, eaveOut * 1.06, CEDAR_MID);
          if (i % 2 === 0) {
            faceAt(ox, oz, face, al, y0 + 0.08 + lift, out + 0.05, 0.15, 0.15, 0.11, TILE_CAP, 0, 63);
            faceAt(ox, oz, face, al, y0 + 0.08 + lift, out + 0.10, 0.075, 0.075, 0.04, PLASTER, 0, 63);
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
          const span = face % 2 === 0 ? cw : cd, out = face % 2 === 0 ? cd : cw;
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

    const buildShoji = (face, along, y, out, w, h, em = 1.9) => {
      faceAt(0, -0.2, face, along, y, out, w, h, 0.08, WASHI, em, 63);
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
        const span = face % 2 === 0 ? hw : hd, out = face % 2 === 0 ? hd : hw;
        faceAt(0, -0.2, face, 0, y + 0.26, out, span * 2, 0.07, 0.08, VERM);
        faceAt(0, -0.2, face, 0, y + 0.48, out, span * 2 + 0.12, 0.10, 0.11, VERM_HI);
        const pCnt = Math.max(5, Math.floor((span * 2) / 0.72));
        for (let i = 0; i <= pCnt; i++) {
          const al = -span + (i / pCnt) * span * 2;
          faceAt(0, -0.2, face, al, y + 0.28, out, 0.065, 0.44, 0.065, VERM);
          if (i % 3 === 0) faceAt(0, -0.2, face, al, y - 0.14, out - 0.18, 0.18, 0.14, 0.34, VERM);
        }
        const lCnt = Math.max(6, Math.floor((span * 2) / 0.66));
        for (let i = 1; i < lCnt; i++) {
          const al = -span + (i / lCnt) * span * 2;
          faceAt(0, -0.2, face, al, lY, out + 0.22, 0.20, 0.28, 0.20, i % 2 === 0 ? AMBER : '#fff0b2', 2.5, 63);
        }
      }
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) F.detail(sx * hw, y + 0.62, -0.2 + sz * hd, 0.14, 0.20, 0.14, GOLD_HI, 0.6);
    };

    // 1. 12-Course Stone Podium
    const podH = 1.65, podW = 5.4, podD = 3.7;
    F.box(0, podH * 0.5, -0.2, podW * 2 - 0.2, podH, podD * 2 - 0.2, '#626870');
    const courses = 5, cH = podH / courses;
    for (let c = 0; c < courses; c++) {
      const t = c / (courses - 1), b = Math.pow(1 - t, 1.5) * 0.30;
      const hw = podW + b, hd = podD + b, cy = c * cH + cH * 0.5;
      for (let face = 0; face < 4; face++) {
        const span = face % 2 === 0 ? hw : hd, out = face % 2 === 0 ? hd : hw;
        for (let al = -span + 0.22; al <= span - 0.22; al += 0.78) {
          if (face === 0 && Math.abs(al) < 1.35) continue;
          faceAt(0, -0.2, face, al, cy, out, 0.39, cH * 0.92, 0.18, pick(STONES, c, al, face));
        }
      }
    }
    F.box(0, podH + 0.07, -0.2, podW * 2 + 0.22, 0.14, podD * 2 + 0.22, '#aaa396');
    for (let s = 0; s < 8; s++) F.detail(0, (s + 0.5) * (podH / 8), -0.2 + podD + 1.05 - s * 0.13, 2.5, podH / 8 + 0.04, 0.17, '#a0998d');

    // 2. 1F Canal-Side Amber Tasting Salon + Twin Glowing Amber Moon Windows + Sugidama
    const y1 = podH + 0.14, h1 = 3.0, w1 = 4.85, d1 = 3.05;
    F.box(0, y1 + h1 * 0.5, -0.2, w1 * 2, h1, d1 * 2, PLASTER);
    buildShoji(0, 0, y1 + 1.32, d1 + 0.04, 2.4, 2.1, 2.0);
    buildShoji(2, 0, y1 + 1.45, d1 + 0.04, 7.0, 1.6, 1.4);
    buildShoji(1, 0, y1 + 1.45, w1 + 0.04, 4.0, 1.6, 1.6);
    buildShoji(3, 0, y1 + 1.45, w1 + 0.04, 4.0, 1.6, 1.6);
    // Twin Glowing Amber Moon Tasting Windows (琥珀満月窓)
    for (const mx of [-3.2, 3.2]) {
      for (let a = 0; a < 20; a++) {
        const ang = (a / 20) * Math.PI * 2;
        F.detail(mx + Math.cos(ang) * 0.92, y1 + 1.48 + Math.sin(ang) * 0.92, -0.2 + d1 + 0.08, 0.15, 0.15, 0.12, GOLD_HI, 0.55);
      }
      F.detail(mx, y1 + 1.48, -0.2 + d1 + 0.03, 1.45, 1.45, 0.08, AMBER, 2.3);
      F.detail(mx, y1 + 1.48, -0.2 + d1 + 0.08, 1.75, 0.05, 0.08, CEDAR_DARK);
      F.detail(mx, y1 + 1.48, -0.2 + d1 + 0.08, 0.05, 1.75, 0.08, CEDAR_DARK);
    }
    // Indigo Noren + Kara-Hafu + Hanging Sugidama
    for (let n = 0; n < 4; n++) F.detail(-0.82 + n * 0.55, y1 + 2.20, -0.2 + d1 + 0.42, 0.46, 0.62, 0.06, '#1f3a6e');
    for (let k = -8; k <= 8; k++) {
      const u = k / 8, archY = y1 + 2.85 + (1 - u * u) * 0.62;
      F.detail(u * 2.05, archY, -0.2 + d1 + 0.68, 0.25, 0.15, 1.45, TILE_DARK);
      F.detail(u * 2.05, archY + 0.09, -0.2 + d1 + 1.38, 0.21, 0.10, 0.10, GOLD_HI, 0.65);
    }
    F.detail(0, y1 + 2.55, -0.2 + d1 + 1.25, 0.85, 0.85, 0.85, '#4e853d', 0.55);
    buildIndigoRoof(0, -0.2, y1 + h1 + 0.04, w1, d1, 1.12, 6, 1.25, false);

    // 3. 2F Moonlit Tasting Gallery + 3F Lantern Belvedere + Golden Sake Cup Finial
    const y2 = y1 + h1 + 0.82, h2 = 2.65, w2 = 4.05, d2 = 2.50;
    buildGallery(y2, w2 + 0.68, d2 + 0.64, y2 + h2 - 0.15);
    F.box(0, y2 + h2 * 0.5, -0.2, w2 * 2, h2, d2 * 2, PLASTER);
    buildShoji(0, 0, y2 + 1.32, d2 + 0.04, 6.0, 1.55, 2.05);
    buildShoji(2, 0, y2 + 1.32, d2 + 0.04, 5.6, 1.50, 1.45);
    buildShoji(1, 0, y2 + 1.32, w2 + 0.04, 3.2, 1.50, 1.65);
    buildShoji(3, 0, y2 + 1.32, w2 + 0.04, 3.2, 1.50, 1.65);
    buildIndigoRoof(0, -0.2, y2 + h2 + 0.04, w2, d2, 1.15, 6, 2.0, false);

    const y3 = y2 + h2 + 1.60, h3 = 2.0, w3 = 2.10, d3 = 1.75;
    buildGallery(y3, w3 + 0.54, d3 + 0.50, y3 + h3 - 0.14);
    F.box(0, y3 + h3 * 0.5, -0.2, w3 * 2, h3, d3 * 2, '#ffe89c', 2.25);
    for (const sx of [-w3, 0, w3]) for (const sz of [-d3, d3]) F.detail(sx, y3 + h3 * 0.5, -0.2 + sz, 0.16, h3, 0.16, VERM_HI);
    buildIndigoRoof(0, -0.2, y3 + h3 + 0.04, w3, d3, 0.98, 6, 1.95, true);

    // Golden Moon Chalice (黄金月盃) Finial
    const cY = y3 + h3 + 2.35;
    F.detail(0, cY, -0.2, 0.36, 0.42, 0.36, GOLD);
    F.detail(0, cY + 0.45, -0.2, 0.95, 0.32, 0.95, GOLD_HI, 1.4);
    F.detail(0, cY + 0.68, -0.2, 0.52, 0.32, 0.52, '#fff5b5', 2.6);

    F.light(0, y2 + 1.2, 3.6, 1.0, 0.80, 0.42, 26, true);
    F.collider(5.8, 4.3, 0.25);
    const doorP = F.pt(0, y1, d1 + 1.2);
    A.Scene.enterableBuildings.push({
      name: name, variant: 'grandSakeBrewery', interiorType: 'brewery', twoStory: true,
      norenHex: '#1f3a6e', seed: opts.seed || 111, cx: cx, cy: surface + 4.8, cz: cz,
      doorX: doorP[0], doorY: doorP[1], doorZ: doorP[2], radius: 6.8,
    });
  }

  H.MasterMainAmberBrewery = { build: buildAmberBrewery };
})();
