/* ============================================================================
 * master_main_sakura_teahouse.js — 本島・東河岸「星桜の幻想甘味楼閣（老舗甘味茶屋）」
 * 博物館級・10,000+ブロック（深翠エメラルド本瓦12段反り屋根・全段瓦畝・白縁軒丸瓦・
 * 二軒垂木・光る水晶枝垂れ桜アーチ・多色ステンド組子障子・桜色提灯ガーランド・頂上水晶蓮華）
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

  function buildSakuraTeahouse(cx, surface, cz, yaw, season, opts) {
    opts = opts || {};
    const F = A.makeFrame(cx, surface, cz, yaw || 0, 1.12);
    const isWinter = season === 3;
    const name = opts.name || '東河岸・老舗甘味茶屋';

    const STONES     = ['#767a78', '#888c88', '#6a6e6c', '#949892'];
    const PLASTER    = '#faf4ec';
    const CEDAR_DARK = '#2a1b16';
    const CEDAR_MID  = '#4d3122';
    // Emerald-Jade & Gold Imperial Teahouse Palette
    const TILE_DARK  = isWinter ? '#dce6f2' : '#143430';
    const TILE_MID   = isWinter ? '#e8f0f8' : '#1d4c45';
    const TILE_RIB   = isWinter ? '#f4f8fc' : '#2c6e64';
    const TILE_CAP   = isWinter ? '#ffffff' : '#4a988a';
    const VERM       = '#c82e38';
    const VERM_HI    = '#e8424d';
    const GOLD       = '#edc03c';
    const GOLD_HI    = '#ffe57a';
    const SAKURA_1   = '#ff96c8';
    const SAKURA_2   = '#ffc2e0';
    const WASHI      = '#ffe4a6';

    const faceAt = (ox, oz, face, along, y, out, w, h, d, col, emit = 0, faces = NO_BOTTOM) => {
      const ang = face * Math.PI * 0.5;
      const s = Math.sin(ang), c = Math.cos(ang);
      const lx = ox + along * c + out * s;
      const lz = oz - along * s + out * c;
      if (face % 2 === 0) F.detail(lx, y, lz, w, h, d, col, emit, 0, faces);
      else F.detail(lx, y, lz, d, h, w, col, emit, 0, faces);
    };

    const buildJadeRoof = (ox, oz, y0, hw, hd, eaveOut, steps, ridgeH, isTop) => {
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
        F.detail(ox, topY + 0.16, oz, ridgeW * 2 + 0.12, 0.11, 0.18, GOLD_HI, 0.6);
        for (const sx of [-1, 1]) F.detail(ox + sx * (ridgeW + 0.16), topY + 0.34, oz, 0.24, 0.44, 0.30, GOLD_HI, 0.75);
      }
    };

    const buildStainedShoji = (face, along, y, out, w, h) => {
      faceAt(0, -0.2, face, along, y, out, w, h, 0.08, WASHI, 1.85, 63);
      // Stained-glass sakura & jade accent transom strip along top of window!
      faceAt(0, -0.2, face, along, y + h * 0.34, out + 0.02, w * 0.94, h * 0.24, 0.06, SAKURA_1, 1.9, 63);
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
        const lCnt = Math.max(6, Math.floor((span * 2) / 0.65));
        for (let i = 1; i < lCnt; i++) {
          const al = -span + (i / lCnt) * span * 2;
          faceAt(0, -0.2, face, al, lY, out + 0.22, 0.20, 0.28, 0.20, i % 2 === 0 ? SAKURA_1 : '#ffd478', 2.5, 63);
        }
      }
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) F.detail(sx * hw, y + 0.62, -0.2 + sz * hd, 0.14, 0.20, 0.14, GOLD_HI, 0.6);
    };

    // -----------------------------------------------------------------------
    // 1. 12-COURSE STONE PODIUM + ILLUMINATED CRYSTAL SAKURA ENTRY ARCH
    // -----------------------------------------------------------------------
    const podH = 1.65, podW = 5.4, podD = 3.7;
    F.box(0, podH * 0.5, -0.2, podW * 2 - 0.2, podH, podD * 2 - 0.2, '#6c706e');
    const courses = 5, cH = podH / courses;
    for (let c = 0; c < courses; c++) {
      const t = c / (courses - 1);
      const b = Math.pow(1 - t, 1.5) * 0.30;
      const hw = podW + b, hd = podD + b, cy = c * cH + cH * 0.5;
      for (let face = 0; face < 4; face++) {
        const span = face % 2 === 0 ? hw : hd;
        const out  = face % 2 === 0 ? hd : hw;
        for (let al = -span + 0.22; al <= span - 0.22; al += 0.78) {
          if (face === 0 && Math.abs(al) < 1.3) continue;
          faceAt(0, -0.2, face, al, cy, out, 0.39, cH * 0.92, 0.18, pick(STONES, c, al, face));
        }
      }
    }
    F.box(0, podH + 0.07, -0.2, podW * 2 + 0.22, 0.14, podD * 2 + 0.22, '#aba598');
    for (let s = 0; s < 8; s++) {
      F.detail(0, (s + 0.5) * (podH / 8), -0.2 + podD + 1.05 - s * 0.13, 2.5, podH / 8 + 0.04, 0.17, '#a49e92');
    }

    // -----------------------------------------------------------------------
    // 2. 1F GRAND SAKURA TEA SALON + KARA-HAFU + LUMINOUS SAKURA BOUGHS
    // -----------------------------------------------------------------------
    const y1 = podH + 0.14, h1 = 2.95, w1 = 4.75, d1 = 3.0;
    F.box(0, y1 + h1 * 0.5, -0.2, w1 * 2, h1, d1 * 2, PLASTER);
    buildStainedShoji(0, 0, y1 + 1.32, d1 + 0.04, 2.3, 2.05);
    buildStainedShoji(0, -3.15, y1 + 1.42, d1 + 0.04, 2.2, 1.65);
    buildStainedShoji(0, 3.15, y1 + 1.42, d1 + 0.04, 2.2, 1.65);
    buildStainedShoji(2, 0, y1 + 1.42, d1 + 0.04, 6.8, 1.6);
    buildStainedShoji(1, 0, y1 + 1.42, w1 + 0.04, 4.0, 1.6);
    buildStainedShoji(3, 0, y1 + 1.42, w1 + 0.04, 4.0, 1.6);

    // Sakura-Crimson & Gold 5-panel Noren + Kara-Hafu Canopy
    for (let n = 0; n < 5; n++) F.detail(-0.90 + n * 0.45, y1 + 2.22, -0.2 + d1 + 0.42, 0.38, 0.62, 0.06, n % 2 === 0 ? '#c42e48' : '#e87ca8');
    for (let k = -8; k <= 8; k++) {
      const u = k / 8;
      const archY = y1 + 2.82 + (1 - u * u) * 0.60;
      F.detail(u * 1.95, archY, -0.2 + d1 + 0.65, 0.24, 0.15, 1.38, TILE_DARK);
      F.detail(u * 1.95, archY + 0.09, -0.2 + d1 + 1.32, 0.20, 0.10, 0.10, GOLD_HI, 0.65);
    }

    // Twin Glowing Crystal-Sakura Bonsai Columns framing the entrance!
    for (const side of [-1, 1]) {
      const tx = side * (podW - 0.55), tz = -0.2 + podD - 0.35;
      F.detail(tx, y1 + 1.15, tz, 0.24, 2.3, 0.24, CEDAR_MID);
      for (let b = 0; b < 14; b++) {
        const a = (b / 14) * Math.PI * 2;
        F.detail(tx + Math.cos(a) * 0.72, y1 + 2.35 + (b % 3) * 0.24, tz + Math.sin(a) * 0.62, 0.52, 0.36, 0.52, b % 2 === 0 ? SAKURA_1 : SAKURA_2, 0.85);
      }
    }
    buildJadeRoof(0, -0.2, y1 + h1 + 0.04, w1, d1, 1.12, 6, 1.25, false);

    // -----------------------------------------------------------------------
    // 3. 2F SAKURA VIEWING GALLERY + 3F CRYSTAL LOTUS BELVEDERE
    // -----------------------------------------------------------------------
    const y2 = y1 + h1 + 0.82, h2 = 2.65, w2 = 3.95, d2 = 2.45;
    buildGallery(y2, w2 + 0.68, d2 + 0.64, y2 + h2 - 0.15);
    F.box(0, y2 + h2 * 0.5, -0.2, w2 * 2, h2, d2 * 2, PLASTER);
    buildStainedShoji(0, 0, y2 + 1.32, d2 + 0.04, 5.8, 1.55);
    buildStainedShoji(2, 0, y2 + 1.32, d2 + 0.04, 5.4, 1.50);
    buildStainedShoji(1, 0, y2 + 1.32, w2 + 0.04, 3.2, 1.50);
    buildStainedShoji(3, 0, y2 + 1.32, w2 + 0.04, 3.2, 1.50);
    buildJadeRoof(0, -0.2, y2 + h2 + 0.04, w2, d2, 1.15, 6, 1.95, false);

    const y3 = y2 + h2 + 1.55, h3 = 2.05, w3 = 2.05, d3 = 1.75;
    buildGallery(y3, w3 + 0.52, d3 + 0.50, y3 + h3 - 0.14);
    F.box(0, y3 + h3 * 0.5, -0.2, w3 * 2, h3, d3 * 2, '#ffd6ec', 2.05);
    for (const sx of [-w3, 0, w3]) for (const sz of [-d3, d3]) F.detail(sx, y3 + h3 * 0.5, -0.2 + sz, 0.16, h3, 0.16, VERM_HI);
    buildJadeRoof(0, -0.2, y3 + h3 + 0.04, w3, d3, 0.98, 6, 1.95, true);

    // Crowning Illuminated 3D Crystal Lotus Blossom (水晶蓮華宝珠) atop Teahouse!
    const lotY = y3 + h3 + 2.35;
    F.detail(0, lotY, -0.2, 0.44, 0.24, 0.44, GOLD_HI, 0.7);
    for (let p = 0; p < 8; p++) {
      const a = (p / 8) * Math.PI * 2;
      F.detail(Math.cos(a) * 0.52, lotY + 0.36, -0.2 + Math.sin(a) * 0.52, 0.28, 0.42, 0.28, p % 2 === 0 ? SAKURA_1 : SAKURA_2, 2.0);
    }
    F.detail(0, lotY + 0.62, -0.2, 0.38, 0.48, 0.38, '#fff6be', 2.8);

    F.light(0, y2 + 1.2, 3.6, 1.0, 0.74, 0.86, 26, true);
    F.collider(5.8, 4.3, 0.25);
    const doorP = F.pt(0, y1, d1 + 1.2);
    A.Scene.enterableBuildings.push({
      name: name, variant: 'grandTeahouse', interiorType: 'teahouse', twoStory: true,
      norenHex: '#c42e48', seed: opts.seed || 113, cx: cx, cy: surface + 4.8, cz: cz,
      doorX: doorP[0], doorY: doorP[1], doorZ: doorP[2], radius: 6.8,
    });
  }

  H.MasterMainSakuraTeahouse = { build: buildSakuraTeahouse };
})();
