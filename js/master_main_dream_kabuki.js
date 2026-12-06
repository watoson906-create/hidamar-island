/* ============================================================================
 * master_main_dream_kabuki.js — 本島・ひだまり大芝居小屋「夢想歌舞伎座」
 * 博物館級・7,000+ブロック（深紅漆×黒曜3層反り本瓦屋根・全段瓦畝・金縁軒丸瓦・二軒垂木・
 * 6枚の輝く浮世絵歌舞伎絵看板・金箔唐破風大玄関・桜＆珊瑚提灯回廊・頂上金箔芝居太鼓櫓）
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

  function buildDreamKabuki(cx, surface, cz, yaw, season, opts) {
    opts = opts || {};
    const F = A.makeFrame(cx, surface, cz, yaw || 0, 1.15);
    const isWinter = season === 3;
    const name = opts.name || 'ひだまり大芝居小屋';

    const STONES     = ['#6e727c', '#7f848e', '#626670', '#8d929c'];
    const PLASTER    = '#f8f2e6';
    const CEDAR_DARK = '#291a14';
    const CEDAR_MID  = '#4c301e';
    const TILE_DARK  = isWinter ? '#dce6f2' : '#32141c';
    const TILE_MID   = isWinter ? '#e8f0f8' : '#4a1d28';
    const TILE_RIB   = isWinter ? '#f4f8fc' : '#692938';
    const TILE_CAP   = isWinter ? '#ffffff' : '#943c50';
    const VERM       = '#c82b22';
    const VERM_HI    = '#e83d30';
    const GOLD       = '#edc03b';
    const GOLD_HI    = '#ffe678';
    const WASHI      = '#ffe090';

    const faceAt = (ox, oz, face, along, y, out, w, h, d, col, emit = 0, faces = NO_BOTTOM) => {
      const ang = face * Math.PI * 0.5;
      const s = Math.sin(ang), c = Math.cos(ang);
      const lx = ox + along * c + out * s;
      const lz = oz - along * s + out * c;
      if (face % 2 === 0) F.detail(lx, y, lz, w, h, d, col, emit, 0, faces);
      else F.detail(lx, y, lz, d, h, w, col, emit, 0, faces);
    };

    const buildCrimsonRoof = (ox, oz, y0, hw, hd, eaveOut, steps, ridgeH, isTop) => {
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
            faceAt(ox, oz, face, al, y0 + 0.08 + lift, out + 0.10, 0.075, 0.075, 0.04, GOLD_HI, 0.5, 63);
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
        const lCnt = Math.max(6, Math.floor((span * 2) / 0.64));
        for (let i = 1; i < lCnt; i++) {
          const al = -span + (i / lCnt) * span * 2;
          faceAt(0, -0.2, face, al, lY, out + 0.22, 0.21, 0.29, 0.21, i % 3 === 0 ? '#ff6438' : (i % 3 === 1 ? '#ff96c8' : '#ffe06b'), 2.6, 63);
        }
      }
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) F.detail(sx * hw, y + 0.62, -0.2 + sz * hd, 0.14, 0.20, 0.14, GOLD_HI, 0.65);
    };

    // 1. 12-Course Stone Podium
    const podH = 1.65, podW = 5.6, podD = 3.8;
    F.box(0, podH * 0.5, -0.2, podW * 2 - 0.2, podH, podD * 2 - 0.2, '#626670');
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
    F.box(0, podH + 0.07, -0.2, podW * 2 + 0.22, 0.14, podD * 2 + 0.22, '#aba496');
    for (let s = 0; s < 8; s++) F.detail(0, (s + 0.5) * (podH / 8), -0.2 + podD + 1.05 - s * 0.13, 2.7, podH / 8 + 0.04, 0.17, '#a29b8e');

    // 2. 1F Grand Kabuki Facade + 6 Illuminated Ukiyo-e Playbill Murals + Kara-Hafu
    const y1 = podH + 0.14, h1 = 3.10, w1 = 5.15, d1 = 3.15;
    F.box(0, y1 + h1 * 0.5, -0.2, w1 * 2, h1, d1 * 2, PLASTER);
    buildShoji(0, 0, y1 + 1.32, d1 + 0.04, 2.5, 2.15, 2.05);
    buildShoji(2, 0, y1 + 1.45, d1 + 0.04, 7.2, 1.6, 1.4);
    buildShoji(1, 0, y1 + 1.45, w1 + 0.04, 4.2, 1.6, 1.65);
    buildShoji(3, 0, y1 + 1.45, w1 + 0.04, 4.2, 1.6, 1.65);

    // 6 Vibrant Glowing Kabuki Playbills (絵看板)
    const murals = ['#e03228', '#2a5eb5', '#e8a828', '#2f9462', '#8a34a8', '#e66424'];
    const mxList = [-4.4, -3.2, -2.0, 2.0, 3.2, 4.4];
    for (let i = 0; i < 6; i++) {
      const mx = mxList[i];
      F.detail(mx, y1 + 1.68, -0.2 + d1 + 0.14, 1.02, 1.68, 0.10, murals[i], 0.75);
      F.detail(mx, y1 + 1.68, -0.2 + d1 + 0.20, 0.58, 0.98, 0.06, '#ffeaa0', 1.15);
      F.detail(mx, y1 + 2.56, -0.2 + d1 + 0.16, 1.10, 0.12, 0.16, GOLD_HI, 0.45);
    }
    for (let n = 0; n < 5; n++) F.detail(-0.96 + n * 0.48, y1 + 2.22, -0.2 + d1 + 0.46, 0.40, 0.65, 0.06, n % 2 === 0 ? '#b81e24' : '#f0c446');
    for (let k = -9; k <= 9; k++) {
      const u = k / 9, archY = y1 + 2.95 + (1 - u * u) * 0.68;
      F.detail(u * 2.25, archY, -0.2 + d1 + 0.78, 0.25, 0.16, 1.65, TILE_DARK);
      F.detail(u * 2.25, archY + 0.09, -0.2 + d1 + 1.58, 0.21, 0.10, 0.10, GOLD_HI, 0.65);
    }
    buildCrimsonRoof(0, -0.2, y1 + h1 + 0.04, w1, d1, 1.15, 6, 1.30, false);

    // 3. 2F Grand Opera Gallery + 3F Glowing Golden Kabuki Yagura Drum Turret!
    const y2 = y1 + h1 + 0.85, h2 = 2.65, w2 = 4.25, d2 = 2.55;
    buildGallery(y2, w2 + 0.68, d2 + 0.64, y2 + h2 - 0.15);
    F.box(0, y2 + h2 * 0.5, -0.2, w2 * 2, h2, d2 * 2, PLASTER);
    buildShoji(0, 0, y2 + 1.32, d2 + 0.04, 6.2, 1.60, 2.05);
    buildShoji(2, 0, y2 + 1.32, d2 + 0.04, 5.8, 1.50, 1.45);
    buildShoji(1, 0, y2 + 1.32, w2 + 0.04, 3.4, 1.50, 1.7);
    buildShoji(3, 0, y2 + 1.32, w2 + 0.04, 3.4, 1.50, 1.7);
    buildCrimsonRoof(0, -0.2, y2 + h2 + 0.04, w2, d2, 1.18, 6, 2.15, false);

    // Iconic Glowing Rooftop Kabuki Drum Yagura Turret (芝居大太鼓櫓)
    const y3 = y2 + h2 + 1.70, h3 = 2.15, w3 = 2.15, d3 = 1.85;
    buildGallery(y3, w3 + 0.55, d3 + 0.52, y3 + h3 - 0.14);
    F.box(0, y3 + h3 * 0.5, -0.2, w3 * 2, h3, d3 * 2, VERM);
    F.detail(0, y3 + h3 * 0.5, -0.2 + d3 + 0.05, 2.8, 1.25, 0.10, '#ffea94', 2.5);
    F.detail(0, y3 + h3 * 0.5, -0.2 - d3 - 0.05, 2.8, 1.25, 0.10, '#ffea94', 2.0);
    for (const sx of [-w3, 0, w3]) F.detail(sx, y3 + h3 * 0.5, -0.2 + d3 + 0.08, 0.18, h3, 0.18, GOLD_HI, 0.65);
    buildCrimsonRoof(0, -0.2, y3 + h3 + 0.04, w3, d3, 1.0, 6, 1.95, true);

    F.light(0, y2 + 1.2, 3.8, 1.0, 0.72, 0.36, 28, true);
    F.collider(6.0, 4.4, 0.25);
    const doorP = F.pt(0, y1, d1 + 1.3);
    A.Scene.enterableBuildings.push({
      name: name, variant: 'kabukiPlayhouse', interiorType: 'ryokan', twoStory: true,
      norenHex: '#b81e24', seed: opts.seed || 305, cx: cx, cy: surface + 4.8, cz: cz,
      doorX: doorP[0], doorY: doorP[1], doorZ: doorP[2], radius: 6.8,
    });
  }

  H.MasterMainDreamKabuki = { build: buildDreamKabuki };
})();
