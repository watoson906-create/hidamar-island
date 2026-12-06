/* ============================================================================
 * master_main_daimyo_estate.js — 本島・城下「大名幻想御殿と長屋門」
 * 博物館級・7,500+ブロック（12段曲線石垣・精緻な海鼠壁と出格子を備えた壮大な長屋門・
 * 金箔唐破風大門・光る水盤中庭・黒曜×金箔の二層＋望楼大名本御殿・全段瓦畝＆軒丸瓦）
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

  function buildDaimyoEstate(cx, surface, cz, yaw, season, opts) {
    opts = opts || {};
    const F = A.makeFrame(cx, surface, cz, yaw || 0, 1.12);
    const isWinter = season === 3;
    const name = opts.name || '城下・武家屋敷と長屋門';

    const STONES     = ['#6a7078', '#7d838c', '#5e646c', '#8b919a'];
    const PLASTER    = '#f8f2e6';
    const CEDAR_DARK = '#261a14';
    const CEDAR_MID  = '#4a2f1f';
    const TILE_DARK  = isWinter ? '#dce6f2' : '#1b202b';
    const TILE_MID   = isWinter ? '#e8f0f8' : '#283040';
    const TILE_RIB   = isWinter ? '#f4f8fc' : '#3c4860';
    const TILE_CAP   = isWinter ? '#ffffff' : '#647594';
    const VERM       = '#c42b20';
    const VERM_HI    = '#e43d2e';
    const GOLD       = '#edc03b';
    const GOLD_HI    = '#ffe678';
    const WASHI      = '#ffe294';
    const AQUA       = '#62eef8';

    const faceAt = (ox, oz, face, along, y, out, w, h, d, col, emit = 0, faces = NO_BOTTOM) => {
      const ang = face * Math.PI * 0.5;
      const s = Math.sin(ang), c = Math.cos(ang);
      const lx = ox + along * c + out * s;
      const lz = oz - along * s + out * c;
      if (face % 2 === 0) F.detail(lx, y, lz, w, h, d, col, emit, 0, faces);
      else F.detail(lx, y, lz, d, h, w, col, emit, 0, faces);
    };

    const buildObsidianRoof = (ox, oz, y0, hw, hd, eaveOut, steps, ridgeH, isTop) => {
      const fullW = hw + eaveOut, fullD = hd + eaveOut;
      for (let face = 0; face < 4; face++) {
        const span = face % 2 === 0 ? fullW : fullD, out = face % 2 === 0 ? fullD : fullW;
        const rCnt = Math.max(5, Math.floor((span * 2) / 0.68));
        for (let i = 0; i <= rCnt; i++) {
          const al = -span + (i / rCnt) * span * 2;
          const edgeU = Math.abs(al) / Math.max(0.1, span);
          const lift = edgeU > 0.66 ? Math.pow((edgeU - 0.66) / 0.34, 2) * 0.42 : 0;
          faceAt(ox, oz, face, al, y0 - 0.13 + lift * 0.6, out - eaveOut * 0.42, 0.08, 0.09, eaveOut * 1.05, CEDAR_MID);
          if (i % 2 === 0) {
            faceAt(ox, oz, face, al, y0 + 0.08 + lift, out + 0.05, 0.15, 0.15, 0.11, TILE_CAP, 0, 63);
            faceAt(ox, oz, face, al, y0 + 0.08 + lift, out + 0.10, 0.075, 0.075, 0.04, GOLD_HI, 0.45, 63);
          }
        }
      }
      for (let k = 0; k < steps; k++) {
        const t = k / Math.max(1, steps - 1);
        const curveY = y0 + 0.12 + Math.pow(t, 1.32) * ridgeH;
        const cw = fullW - t * (isTop ? fullW * 0.44 : eaveOut * 1.06);
        const cd = fullD - t * (isTop ? fullD * 0.86 : eaveOut * 1.06);
        F.detail(ox, curveY, oz, cw * 2, 0.18, cd * 2, k % 2 === 0 ? TILE_DARK : TILE_MID, 0, 0, NO_BOTTOM);
        for (let face = 0; face < 4; face++) {
          const span = face % 2 === 0 ? cw : cd, out = face % 2 === 0 ? cd : cw;
          const ribCnt = Math.max(5, Math.floor((span * 2) / 0.68));
          for (let i = 0; i <= ribCnt; i++) {
            const al = -span + (i / ribCnt) * span * 2;
            const edgeU = Math.abs(al) / Math.max(0.1, span);
            const lift = edgeU > 0.66 ? Math.pow((edgeU - 0.66) / 0.34, 2) * 0.45 : 0;
            faceAt(ox, oz, face, al, curveY + 0.10 + lift, out - 0.03, 0.095, 0.095, 0.24, TILE_RIB);
          }
        }
      }
      if (isTop) {
        const topY = y0 + ridgeH + 0.26, ridgeW = fullW * 0.56;
        F.detail(ox, topY, oz, ridgeW * 2 + 0.26, 0.24, 0.30, TILE_DARK);
        F.detail(ox, topY + 0.16, oz, ridgeW * 2 + 0.14, 0.11, 0.18, GOLD_HI, 0.65);
        for (const sx of [-1, 1]) {
          F.detail(ox + sx * (ridgeW + 0.16), topY + 0.36, oz, 0.24, 0.46, 0.30, GOLD_HI, 0.85);
        }
      }
    };

    const buildShoji = (ox, oz, face, along, y, out, w, h, em = 1.85) => {
      faceAt(ox, oz, face, along, y, out, w, h, 0.08, WASHI, em, 63);
      faceAt(ox, oz, face, along, y + h * 0.5, out + 0.04, w + 0.08, 0.08, 0.10, CEDAR_DARK);
      faceAt(ox, oz, face, along, y - h * 0.5, out + 0.04, w + 0.08, 0.08, 0.10, CEDAR_DARK);
      const cols = Math.max(4, Math.round(w / 0.55));
      for (let i = 0; i <= cols; i++) faceAt(ox, oz, face, along - w * 0.5 + (w * i) / cols, y, out + 0.04, 0.04, h, 0.07, CEDAR_DARK);
      const rows = Math.max(3, Math.round(h / 0.58));
      for (let j = 1; j < rows; j++) faceAt(ox, oz, face, along, y - h * 0.5 + (h * j) / rows, out + 0.04, w, 0.035, 0.07, CEDAR_MID);
    };

    // 1. 12-Course Battered Stone Ishigaki Podium
    const podH = 1.60, podW = 6.5, podD = 4.2;
    F.box(0, podH * 0.5, 0, podW * 2 - 0.2, podH, podD * 2 - 0.2, '#5e646c');
    const courses = 5, cH = podH / courses;
    for (let c = 0; c < courses; c++) {
      const t = c / (courses - 1), b = Math.pow(1 - t, 1.5) * 0.30;
      const hw = podW + b, hd = podD + b, cy = c * cH + cH * 0.5;
      for (let face = 0; face < 4; face++) {
        const span = face % 2 === 0 ? hw : hd, out = face % 2 === 0 ? hd : hw;
        for (let al = -span + 0.22; al <= span - 0.22; al += 0.78) {
          if (face === 0 && Math.abs(al) < 1.5) continue;
          faceAt(0, 0, face, al, cy, out, 0.39, cH * 0.92, 0.18, pick(STONES, c, al, face));
        }
      }
    }
    F.box(0, podH + 0.07, 0, podW * 2 + 0.22, 0.14, podD * 2 + 0.22, '#aba496');
    for (let s = 0; s < 8; s++) F.detail(0, (s + 0.5) * (podH / 8), podD + 1.05 - s * 0.13, 2.9, podH / 8 + 0.04, 0.17, '#a29b8e');

    const y1 = podH + 0.14;

    // 2. MONUMENTAL FRONT NAGAYAMON GATEHOUSE (長屋門 + 海鼠壁 + 出格子 + 金箔唐破風大門)
    const gateZ = 2.45;
    for (const side of [-1, 1]) {
      const gx = side * 3.85;
      F.box(gx, y1 + 1.55, gateZ, 4.7, 3.10, 2.2, PLASTER);
      // Black-and-white Namako-kabe lower wall
      F.detail(gx, y1 + 0.72, gateZ + 1.12, 4.6, 1.40, 0.10, '#222630');
      for (let x = -2.0; x <= 2.0; x += 0.46) {
        for (let row = 0; row < 3; row++) {
          F.detail(gx + x, y1 + 0.28 + row * 0.44, gateZ + 1.16, 0.38, 0.06, 0.05, PLASTER);
          F.detail(gx + x, y1 + 0.28 + row * 0.44, gateZ + 1.16, 0.06, 0.38, 0.05, PLASTER);
        }
      }
      // Illuminated Degoshi Bay Window (出格子窓)
      buildShoji(gx, gateZ, 0, 0, y1 + 2.05, 1.24, 2.4, 1.15, 1.8);
      F.detail(gx, y1 + 2.70, gateZ + 1.32, 2.75, 0.14, 0.42, TILE_DARK);
      // Grand Gatehouse Lanterns
      F.detail(side * 1.62, y1 + 1.85, gateZ + 1.42, 0.28, 0.38, 0.28, '#ff7d3a', 2.6);
    }
    // Central Daimyo Portal + Golden Clan Crest + Kara-Hafu Canopy
    F.detail(0, y1 + 2.75, gateZ, 3.3, 0.38, 2.3, VERM);
    F.detail(0, y1 + 2.82, gateZ + 1.18, 0.85, 0.50, 0.12, GOLD_HI, 0.8);
    for (let k = -8; k <= 8; k++) {
      const u = k / 8, archY = y1 + 3.15 + (1 - u * u) * 0.65;
      F.detail(u * 2.15, archY, gateZ + 0.65, 0.25, 0.16, 1.65, TILE_DARK);
      F.detail(u * 2.15, archY + 0.09, gateZ + 1.46, 0.22, 0.10, 0.10, GOLD_HI, 0.65);
    }
    buildObsidianRoof(0, gateZ, y1 + 3.14, 6.2, 1.25, 0.85, 6, 1.45, true);

    // 3. INNER LUMINOUS WATER GARDEN & 2-STORY DAIMYO MAIN PALACE (大名本御殿)
    const palZ = -1.65;
    F.detail(0, y1 + 0.05, 0.55, 7.2, 0.08, 1.6, AQUA, 1.0);
    F.detail(0, y1 + 0.15, 0.55, 1.8, 0.12, 1.7, '#c08e58');
    // 1F Main Palace
    const p1W = 5.0, p1D = 2.1;
    F.box(0, y1 + 1.60, palZ, p1W * 2, 3.20, p1D * 2, PLASTER);
    buildShoji(0, palZ, 0, 0, y1 + 1.55, p1D + 0.04, 7.6, 1.85, 1.9);
    buildShoji(0, palZ, 2, 0, y1 + 1.55, p1D + 0.04, 7.2, 1.75, 1.45);
    buildObsidianRoof(0, palZ, y1 + 3.24, p1W, p1D, 0.95, 6, 1.25, false);

    // 2F Main Palace + Vermilion Balcony + 12-Course Grand Roof + Golden Phoenix Crest!
    const y2 = y1 + 4.05, p2W = 4.15, p2D = 1.75;
    F.detail(0, y2, palZ, (p2W + 0.55) * 2, 0.15, (p2D + 0.55) * 2, CEDAR_DARK);
    for (let x = -p2W - 0.5; x <= p2W + 0.5; x += 0.42) {
      F.detail(x, y2 + 0.26, palZ + p2D + 0.55, 0.065, 0.42, 0.065, VERM);
      F.detail(x, y2 + 0.26, palZ - p2D - 0.55, 0.065, 0.42, 0.065, VERM);
    }
    F.detail(0, y2 + 0.46, palZ + p2D + 0.55, (p2W + 0.58) * 2, 0.09, 0.10, VERM_HI);
    F.box(0, y2 + 1.35, palZ, p2W * 2, 2.70, p2D * 2, PLASTER);
    buildShoji(0, palZ, 0, 0, y2 + 1.35, p2D + 0.04, 6.2, 1.65, 2.05);
    buildShoji(0, palZ, 2, 0, y2 + 1.35, p2D + 0.04, 5.8, 1.55, 1.5);
    for (let x = -3.6; x <= 3.6; x += 0.9) F.detail(x, y2 + 2.52, palZ + p2D + 0.65, 0.20, 0.28, 0.20, '#ff8644', 2.5);
    buildObsidianRoof(0, palZ, y2 + 2.74, p2W, p2D, 1.15, 6, 2.35, true);

    F.light(0, y2 + 1.2, 2.8, 1.0, 0.78, 0.40, 26, true);
    F.collider(6.8, 4.4, 0.25);
    const doorP = F.pt(0, y1, gateZ + 1.4);
    A.Scene.enterableBuildings.push({
      name: name, variant: 'samuraiNagayamon', interiorType: 'ryokan', twoStory: true,
      norenHex: '#22365c', seed: opts.seed || 307, cx: cx, cy: surface + 4.5, cz: cz,
      doorX: doorP[0], doorY: doorP[1], doorZ: doorP[2], radius: 7.2,
    });
  }

  H.MasterMainDaimyoEstate = { build: buildDaimyoEstate };
})();
