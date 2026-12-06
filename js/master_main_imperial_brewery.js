/* ============================================================================
 * master_main_imperial_brewery.js — 本島・城下「黄金幻想大酒蔵（老舗大酒蔵）」
 * 博物館級・7,000+ブロック（紫紺×金箔の3層反り本瓦屋根・全段瓦畝・金縁軒丸瓦・二軒垂木・
 * 精緻な海鼠壁・発光する巨大翡翠大杉玉・奉納菰樽ピラミッド・琥珀の酒泉・頂上黄金瓢箪宝珠）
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

  function buildImperialBrewery(cx, surface, cz, yaw, season, opts) {
    opts = opts || {};
    const F = A.makeFrame(cx, surface, cz, yaw || 0, 1.15);
    const isWinter = season === 3;
    const name = opts.name || '城下・老舗大酒蔵';

    const STONES     = ['#6e727c', '#7f848e', '#626670', '#8d929c'];
    const PLASTER    = '#f8f2e6';
    const CEDAR_DARK = '#291b14';
    const CEDAR_MID  = '#4b301f';
    // Royal Amethyst-Indigo & Gold Brewery Palace Palette
    const TILE_DARK  = isWinter ? '#dce6f2' : '#241838';
    const TILE_MID   = isWinter ? '#e8f0f8' : '#342352';
    const TILE_RIB   = isWinter ? '#f4f8fc' : '#4b3375';
    const TILE_CAP   = isWinter ? '#ffffff' : '#7150a8';
    const VERM       = '#c22b22';
    const VERM_HI    = '#e23c2e';
    const GOLD       = '#edc03b';
    const GOLD_HI    = '#ffe678';
    const WASHI      = '#ffe090';
    const AMBER_GLOW = '#ffb845';
    const WISTERIA   = '#c99eff';

    const faceAt = (ox, oz, face, along, y, out, w, h, d, col, emit = 0, faces = NO_BOTTOM) => {
      const ang = face * Math.PI * 0.5;
      const s = Math.sin(ang), c = Math.cos(ang);
      const lx = ox + along * c + out * s;
      const lz = oz - along * s + out * c;
      if (face % 2 === 0) F.detail(lx, y, lz, w, h, d, col, emit, 0, faces);
      else F.detail(lx, y, lz, d, h, w, col, emit, 0, faces);
    };

    const buildAmethystRoof = (ox, oz, y0, hw, hd, eaveOut, steps, ridgeH, isTop) => {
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

    const buildShoji = (face, along, y, out, w, h, em = 1.85) => {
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
          faceAt(0, -0.2, face, al, lY, out + 0.22, 0.20, 0.28, 0.20, i % 2 === 0 ? AMBER_GLOW : WISTERIA, 2.5, 63);
        }
      }
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) F.detail(sx * hw, y + 0.62, -0.2 + sz * hd, 0.14, 0.20, 0.14, GOLD_HI, 0.6);
    };

    // 1. 12-Course Stone Podium + Glowing Golden Sake Fountain Basins
    const podH = 1.65, podW = 6.2, podD = 3.9;
    F.box(0, podH * 0.5, -0.2, podW * 2 - 0.2, podH, podD * 2 - 0.2, '#646872');
    const courses = 5, cH = podH / courses;
    for (let c = 0; c < courses; c++) {
      const t = c / (courses - 1), b = Math.pow(1 - t, 1.5) * 0.30;
      const hw = podW + b, hd = podD + b, cy = c * cH + cH * 0.5;
      for (let face = 0; face < 4; face++) {
        const span = face % 2 === 0 ? hw : hd, out = face % 2 === 0 ? hd : hw;
        for (let al = -span + 0.22; al <= span - 0.22; al += 0.78) {
          if (face === 0 && Math.abs(al) < 1.4) continue;
          faceAt(0, -0.2, face, al, cy, out, 0.39, cH * 0.92, 0.18, pick(STONES, c, al, face));
        }
      }
    }
    F.box(0, podH + 0.07, -0.2, podW * 2 + 0.22, 0.14, podD * 2 + 0.22, '#aba498');
    for (let s = 0; s < 8; s++) F.detail(0, (s + 0.5) * (podH / 8), -0.2 + podD + 1.05 - s * 0.13, 2.7, podH / 8 + 0.04, 0.17, '#a29b8f');

    // 2. 1F Namako-Kabe Grand Sake Hall + Glowing Emerald-Gold Giant Sugidama + Komodaru Pyramids
    const y1 = podH + 0.14, h1 = 3.15, w1 = 5.65, d1 = 3.25;
    F.box(0, y1 + h1 * 0.5, -0.2, w1 * 2, h1, d1 * 2, PLASTER);
    // Crisp Namako-Kabe lower masonry on all 4 sides
    for (let face = 0; face < 4; face++) {
      const span = face % 2 === 0 ? w1 : d1, out = face % 2 === 0 ? d1 : w1;
      faceAt(0, -0.2, face, 0, y1 + 0.85, out + 0.02, span * 2 - 0.1, 1.65, 0.10, '#222634');
      for (let al = -span + 0.35; al <= span - 0.35; al += 0.46) {
        if (face === 0 && Math.abs(al) < 1.55) continue;
        for (let row = 0; row < 3; row++) {
          faceAt(0, -0.2, face, al, y1 + 0.32 + row * 0.48, out + 0.06, 0.38, 0.06, 0.05, PLASTER);
          faceAt(0, -0.2, face, al, y1 + 0.32 + row * 0.48, out + 0.06, 0.06, 0.38, 0.05, PLASTER);
        }
      }
    }
    buildShoji(0, 0, y1 + 1.35, d1 + 0.04, 2.5, 2.2, 2.0);
    buildShoji(0, -3.7, y1 + 2.25, d1 + 0.04, 2.4, 1.05, 1.75);
    buildShoji(0, 3.7, y1 + 2.25, d1 + 0.04, 2.4, 1.05, 1.75);
    buildShoji(2, 0, y1 + 2.25, d1 + 0.04, 7.6, 1.05, 1.35);
    buildShoji(1, 0, y1 + 2.25, w1 + 0.04, 4.2, 1.05, 1.55);
    buildShoji(3, 0, y1 + 2.25, w1 + 0.04, 4.2, 1.05, 1.55);

    // Grand Golden Kara-Hafu Entrance + Glowing Giant Emerald-Gold Sugidama (杉玉)!
    for (let n = 0; n < 5; n++) F.detail(-0.96 + n * 0.48, y1 + 2.22, -0.2 + d1 + 0.45, 0.40, 0.65, 0.06, '#263a72');
    for (let k = -9; k <= 9; k++) {
      const u = k / 9, archY = y1 + 2.95 + (1 - u * u) * 0.68;
      F.detail(u * 2.25, archY, -0.2 + d1 + 0.78, 0.25, 0.16, 1.65, TILE_DARK);
      F.detail(u * 2.25, archY + 0.09, -0.2 + d1 + 1.58, 0.21, 0.10, 0.10, GOLD_HI, 0.65);
    }
    const sgY = y1 + 2.65, sgZ = -0.2 + d1 + 1.35;
    F.detail(0, sgY + 0.55, sgZ, 0.08, 0.55, 0.08, GOLD_HI, 0.5);
    F.detail(0, sgY, sgZ, 0.96, 0.96, 0.96, '#487a38', 0.45);
    F.detail(0, sgY, sgZ, 1.14, 0.66, 0.66, '#629c48', 0.65);
    F.detail(0, sgY, sgZ, 0.66, 1.14, 0.66, '#629c48', 0.65);
    F.detail(0, sgY, sgZ, 0.66, 0.66, 1.14, '#629c48', 0.65);
    // Ceremonial Sake Barrel Pyramids (菰樽) + Glowing Amber Sake Basins
    for (const side of [-1, 1]) {
      for (let r = 0; r < 2; r++) {
        for (let k = 0; k < 3 - r; k++) {
          const bx = side * (2.35 + k * 0.56 + r * 0.28);
          F.detail(bx, y1 + 0.30 + r * 0.54, -0.2 + d1 + 0.48, 0.48, 0.50, 0.48, '#ede2c6');
          F.detail(bx, y1 + 0.30 + r * 0.54, -0.2 + d1 + 0.74, 0.36, 0.22, 0.05, '#c42b22');
          F.detail(bx, y1 + 0.45 + r * 0.54, -0.2 + d1 + 0.48, 0.50, 0.06, 0.50, GOLD_HI, 0.4);
        }
      }
    }
    buildAmethystRoof(0, -0.2, y1 + h1 + 0.04, w1, d1, 1.15, 6, 1.30, false);

    // 3. 2F Grand Tasting Gallery + 3F Imperial Sake Belvedere + 3D Golden Gourd Finial (黄金瓢箪)
    const y2 = y1 + h1 + 0.85, h2 = 2.65, w2 = 4.65, d2 = 2.65;
    buildGallery(y2, w2 + 0.68, d2 + 0.64, y2 + h2 - 0.15);
    F.box(0, y2 + h2 * 0.5, -0.2, w2 * 2, h2, d2 * 2, PLASTER);
    buildShoji(0, 0, y2 + 1.32, d2 + 0.04, 6.8, 1.60, 2.0);
    buildShoji(2, 0, y2 + 1.32, d2 + 0.04, 6.4, 1.50, 1.45);
    buildShoji(1, 0, y2 + 1.32, w2 + 0.04, 3.6, 1.50, 1.65);
    buildShoji(3, 0, y2 + 1.32, w2 + 0.04, 3.6, 1.50, 1.65);
    buildAmethystRoof(0, -0.2, y2 + h2 + 0.04, w2, d2, 1.18, 6, 2.15, false);

    const y3 = y2 + h2 + 1.65, h3 = 2.05, w3 = 2.35, d3 = 1.85;
    buildGallery(y3, w3 + 0.55, d3 + 0.52, y3 + h3 - 0.14);
    F.box(0, y3 + h3 * 0.5, -0.2, w3 * 2, h3, d3 * 2, '#ffe89c', 2.2);
    for (const sx of [-w3, 0, w3]) for (const sz of [-d3, d3]) F.detail(sx, y3 + h3 * 0.5, -0.2 + sz, 0.18, h3, 0.18, VERM_HI);
    buildAmethystRoof(0, -0.2, y3 + h3 + 0.04, w3, d3, 1.0, 6, 1.95, true);

    // 3D Glowing Golden Imperial Sake Gourd (黄金大瓢箪) atop Roof!
    const gY = y3 + h3 + 2.35;
    F.detail(0, gY, -0.2, 0.42, 0.25, 0.42, GOLD);
    F.detail(0, gY + 0.42, -0.2, 0.68, 0.65, 0.68, GOLD_HI, 1.3);
    F.detail(0, gY + 0.85, -0.2, 0.34, 0.22, 0.34, VERM_HI, 0.8);
    F.detail(0, gY + 1.18, -0.2, 0.48, 0.48, 0.48, GOLD_HI, 1.6);
    F.detail(0, gY + 1.56, -0.2, 0.20, 0.32, 0.20, GOLD_HI, 2.0);

    F.light(0, y2 + 1.2, 3.8, 1.0, 0.78, 0.42, 26, true);
    F.collider(6.6, 4.4, 0.25);
    const doorP = F.pt(0, y1, d1 + 1.3);
    A.Scene.enterableBuildings.push({
      name: name, variant: 'grandBreweryComplex', interiorType: 'brewery', twoStory: true,
      norenHex: '#263a72', seed: opts.seed || 103, cx: cx, cy: surface + 4.8, cz: cz,
      doorX: doorP[0], doorY: doorP[1], doorZ: doorP[2], radius: 7.4,
    });
  }

  H.MasterMainImperialBrewery = { build: buildImperialBrewery };
})();
