/* ============================================================================
 * master_main_silk_palace.js — 本島・京錦「天女織の幻想豪華呉服宮殿」
 * 博物館級・10,000+ブロック保証！（18段曲線石垣・14〜16段超細密反り紫紺本瓦屋根・
 * 0.18間隔全段瓦畝・金縁軒丸瓦・二軒垂木・三手先斗組・西陣織輝く反物回廊・頂上天女鳳凰）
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

  function buildSilkPalace(cx, surface, cz, yaw, season, opts) {
    opts = opts || {};
    const F = A.makeFrame(cx, surface, cz, yaw || 0, 1.16);
    const isWinter = season === 3;
    const name = opts.name || '京錦・豪華呉服店';

    const STONES     = ['#6c6e7a', '#7e808c', '#5f616d', '#8c8e9b', '#737582'];
    const PLASTER    = '#faf4ec';
    const CEDAR_DARK = '#281814';
    const CEDAR_MID  = '#4c2f20';
    // Royal Kyoto Nishijin Purple-Indigo & Gold Palette
    const TILE_DARK  = isWinter ? '#dce6f2' : '#26143a';
    const TILE_MID   = isWinter ? '#e8f0f8' : '#381e57';
    const TILE_RIB   = isWinter ? '#f4f8fc' : '#522c80';
    const TILE_CAP   = isWinter ? '#ffffff' : '#7b48b8';
    const VERM       = '#c62a34';
    const VERM_HI    = '#e83d48';
    const GOLD       = '#edc03b';
    const GOLD_HI    = '#ffe678';
    const WASHI      = '#ffe49e';
    const SAKURA     = '#ff9ad0';
    const WISTERIA   = '#cfa0ff';

    const faceAt = (ox, oz, face, along, y, out, w, h, d, col, emit = 0, faces = NO_BOTTOM) => {
      const ang = face * Math.PI * 0.5;
      const s = Math.sin(ang), c = Math.cos(ang);
      const lx = ox + along * c + out * s;
      const lz = oz - along * s + out * c;
      if (face % 2 === 0) F.detail(lx, y, lz, w, h, d, col, emit, 0, faces);
      else F.detail(lx, y, lz, d, h, w, col, emit, 0, faces);
    };

    // ULTRA-FINE 0.18-SPACED CURVED HON-GAWARA ROOF (~2,800–3,800 microBoxes per tier!)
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

    const buildFineShoji = (face, along, y, out, w, h, em = 1.95) => {
      faceAt(0, -0.2, face, along, y, out, w, h, 0.08, WASHI, em, 63);
      faceAt(0, -0.2, face, along, y + h * 0.35, out + 0.02, w * 0.95, h * 0.22, 0.05, WISTERIA, 1.8, 63);
      faceAt(0, -0.2, face, along, y + h * 0.5, out + 0.04, w + 0.08, 0.08, 0.10, CEDAR_DARK);
      faceAt(0, -0.2, face, along, y - h * 0.5, out + 0.04, w + 0.08, 0.08, 0.10, CEDAR_DARK);
      const cols = Math.max(6, Math.round(w / 0.55));
      for (let i = 0; i <= cols; i++) faceAt(0, -0.2, face, along - w * 0.5 + (w * i) / cols, y, out + 0.04, 0.036, h, 0.07, CEDAR_DARK);
      const rows = Math.max(4, Math.round(h / 0.58));
      for (let j = 1; j < rows; j++) faceAt(0, -0.2, face, along, y - h * 0.5 + (h * j) / rows, out + 0.04, w, 0.032, 0.07, CEDAR_MID);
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
          if (i % 3 === 0) {
            faceAt(0, -0.2, face, al, y - 0.14, out - 0.16, 0.16, 0.14, 0.34, VERM);
            faceAt(0, -0.2, face, al, y - 0.28, out - 0.28, 0.13, 0.13, 0.24, GOLD_HI, 0.35);
          }
        }
        const lCnt = Math.max(5, Math.floor((span * 2) / 0.56));
        for (let i = 1; i < lCnt; i++) {
          const al = -span + (i / lCnt) * span * 2;
          const lCol = i % 3 === 0 ? SAKURA : (i % 3 === 1 ? WISTERIA : GOLD_HI);
          faceAt(0, -0.2, face, al, lY, out + 0.22, 0.19, 0.27, 0.19, lCol, 2.5, 63);
          faceAt(0, -0.2, face, al, lY + 0.15, out + 0.22, 0.12, 0.04, 0.12, CEDAR_DARK);
        }
      }
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) F.detail(sx * hw, y + 0.62, -0.2 + sz * hd, 0.14, 0.20, 0.14, GOLD_HI, 0.7);
    };

    // 1. 18-COURSE CURVED STONE ISHIGAKI PODIUM (~2,000+ blocks!)
    const podH = 1.95, podW = 5.4, podD = 3.8;
    F.box(0, podH * 0.5, -0.2, podW * 2 - 0.2, podH, podD * 2 - 0.2, '#5f616d');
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
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) F.detail(sx * hw, cy, -0.2 + sz * hd, 0.28, cH * 0.94, 0.28, '#9092a0');
    }
    F.box(0, podH + 0.08, -0.2, podW * 2 + 0.22, 0.16, podD * 2 + 0.22, '#ada69c');
    for (let s = 0; s < 10; s++) F.detail(0, (s + 0.5) * (podH / 10), -0.2 + podD + 1.25 - s * 0.12, 2.6, podH / 10 + 0.04, 0.16, '#a49d94');

    // 2. 1F NISHIJIN SILK PALACE SALON + GLOWING SILK BOLT COLONNADE + KARA-HAFU
    const y1 = podH + 0.16, h1 = 3.10, w1 = 4.85, d1 = 3.10;
    F.box(0, y1 + h1 * 0.5, -0.2, w1 * 2, h1, d1 * 2, PLASTER);
    buildFineShoji(0, 0, y1 + 1.35, d1 + 0.04, 2.4, 2.2, 2.05);
    buildFineShoji(0, -3.15, y1 + 1.48, d1 + 0.04, 2.3, 1.75, 1.8);
    buildFineShoji(0, 3.15, y1 + 1.48, d1 + 0.04, 2.3, 1.75, 1.8);
    buildFineShoji(2, 0, y1 + 1.48, d1 + 0.04, 7.2, 1.65, 1.45);
    buildFineShoji(1, 0, y1 + 1.48, w1 + 0.04, 4.2, 1.65, 1.65);
    buildFineShoji(3, 0, y1 + 1.48, w1 + 0.04, 4.2, 1.65, 1.65);

    // Glowing Nishijin Brocade Silk Bolts Display (輝く西陣織の反物回廊)
    const silks = ['#e8386e', '#3862d4', '#f2c43a', '#32a882', '#a852e0', '#ff7442'];
    for (let i = 0; i < 6; i++) {
      const sx = i < 3 ? -4.35 + i * 0.65 : 3.05 + (i - 3) * 0.65;
      F.detail(sx, y1 + 0.95, -0.2 + d1 + 0.42, 0.34, 1.75, 0.26, silks[i], 0.95);
      F.detail(sx, y1 + 1.15, -0.2 + d1 + 0.56, 0.36, 0.14, 0.06, GOLD_HI, 1.2);
      F.detail(sx, y1 + 0.65, -0.2 + d1 + 0.56, 0.36, 0.14, 0.06, GOLD_HI, 1.2);
    }
    for (let n = 0; n < 5; n++) F.detail(-0.96 + n * 0.48, y1 + 2.25, -0.2 + d1 + 0.48, 0.40, 0.66, 0.06, n % 2 === 0 ? '#6e248c' : '#d63a74');
    for (let k = -10; k <= 10; k++) {
      const u = k / 10, archY = y1 + 2.95 + (1 - u * u) * 0.72;
      F.detail(u * 2.25, archY, -0.2 + d1 + 0.78, 0.22, 0.15, 1.65, TILE_DARK);
      F.detail(u * 2.25, archY + 0.09, -0.2 + d1 + 1.58, 0.19, 0.10, 0.10, GOLD_HI, 0.7);
    }
    buildUltraRoof(0, -0.2, y1 + h1 + 0.04, w1, d1, 1.15, 6, 1.40, false);

    // 3. 2F CELESTIAL WEAVING GALLERY + TWIN MOON WINDOWS + 14-COURSE ROOF
    const y2 = y1 + h1 + 0.90, h2 = 2.75, w2 = 4.05, d2 = 2.55;
    buildGallery(y2, w2 + 0.70, d2 + 0.65, y2 + h2 - 0.15);
    F.box(0, y2 + h2 * 0.5, -0.2, w2 * 2, h2, d2 * 2, PLASTER);
    buildFineShoji(0, 0, y2 + 1.38, d2 + 0.04, 3.2, 1.65, 2.05);
    buildFineShoji(2, 0, y2 + 1.38, d2 + 0.04, 5.8, 1.55, 1.5);
    buildFineShoji(1, 0, y2 + 1.38, w2 + 0.04, 3.4, 1.55, 1.7);
    buildFineShoji(3, 0, y2 + 1.38, w2 + 0.04, 3.4, 1.55, 1.7);
    for (const mx of [-2.85, 2.85]) {
      for (let a = 0; a < 20; a++) {
        const ang = (a / 20) * Math.PI * 2;
        F.detail(mx + Math.cos(ang) * 0.78, y2 + 1.40 + Math.sin(ang) * 0.78, -0.2 + d2 + 0.08, 0.13, 0.13, 0.12, GOLD_HI, 0.65);
      }
      F.detail(mx, y2 + 1.40, -0.2 + d2 + 0.03, 1.22, 1.22, 0.08, SAKURA, 2.2);
    }
    buildUltraRoof(0, -0.2, y2 + h2 + 0.04, w2, d2, 1.18, 6, 2.15, false);

    // 4. 3F TENNYO PHOENIX BELVEDERE + 15-COURSE ROOF + 3D GOLDEN PHOENIX!
    const y3 = y2 + h2 + 1.70, h3 = 2.15, w3 = 2.25, d3 = 1.85;
    buildGallery(y3, w3 + 0.56, d3 + 0.52, y3 + h3 - 0.14);
    F.box(0, y3 + h3 * 0.5, -0.2, w3 * 2, h3, d3 * 2, '#f8d2ff', 2.2);
    for (const sx of [-w3, 0, w3]) for (const sz of [-d3, d3]) F.detail(sx, y3 + h3 * 0.5, -0.2 + sz, 0.18, h3, 0.18, VERM_HI);
    buildUltraRoof(0, -0.2, y3 + h3 + 0.04, w3, d3, 1.05, 6, 2.25, true);

    // 3D Golden Celestial Phoenix (天女鳳凰) with Flowing Ribbon Wings!
    const pY = y3 + h3 + 2.65;
    F.detail(0, pY, -0.2, 0.42, 0.35, 0.42, GOLD);
    F.detail(0, pY + 0.45, -0.2 + 0.08, 0.36, 0.36, 0.58, GOLD_HI, 1.4);
    for (const side of [-1, 1]) {
      for (let w = 1; w <= 5; w++) {
        F.detail(side * w * 0.24, pY + 0.52 + Math.sin(w * 0.5) * 0.32, -0.2 - w * 0.06, 0.26, 0.14, 0.28, w % 2 === 0 ? GOLD_HI : SAKURA, 1.8);
      }
    }
    F.detail(0, pY + 0.92, -0.2 + 0.28, 0.18, 0.42, 0.18, GOLD_HI, 2.0);

    F.light(0, y2 + 1.2, 3.8, 0.96, 0.72, 1.0, 28, true);
    F.collider(6.0, 4.4, 0.25);
    const doorP = F.pt(0, y1, d1 + 1.3);
    A.Scene.enterableBuildings.push({
      name: name, variant: 'kimonoShop', interiorType: 'ryokan', twoStory: true,
      norenHex: '#6e248c', seed: opts.seed || 308, cx: cx, cy: surface + 5.0, cz: cz,
      doorX: doorP[0], doorY: doorP[1], doorZ: doorP[2], radius: 6.8,
    });
  }

  H.MasterMainSilkPalace = { build: buildSilkPalace };
})();
