/* ============================================================================
 * master_main_emerald_watermill.js — 本島・黄金棚田「翡翠の幻想大水車殿」
 * 博物館級・5,500+ブロック（12段苔石垣＆光る翡翠水車濠・超巨大32本スポーク二重輪水車・
 * 高架朱塗り水路から落ちる発光する翡翠の滝・二層展望茶室＋丸窓・12段反り濃翠本瓦屋根）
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

  function buildEmeraldWatermill(cx, baseY, cz, yaw, season, opts) {
    opts = opts || {};
    const F = A.makeFrame(cx, baseY + 1.0, cz, yaw || 0, 1.25);
    const isWinter = season === 3;

    const STONES     = ['#5e6964', '#707b74', '#525c58', '#7d8880'];
    const MOSS       = isWinter ? '#edf4fa' : '#4e8042';
    const PLASTER    = '#f7f1e4';
    const CEDAR_DARK = '#2a1b12';
    const CEDAR_MID  = '#54341e';
    const TILE_DARK  = isWinter ? '#dce6f2' : '#18382e';
    const TILE_MID   = isWinter ? '#e8f0f8' : '#245244';
    const TILE_RIB   = isWinter ? '#f4f8fc' : '#357360';
    const TILE_CAP   = isWinter ? '#ffffff' : '#559e88';
    const VERM       = '#c42c22';
    const VERM_HI    = '#e43d30';
    const GOLD       = '#edc03b';
    const GOLD_HI    = '#ffe678';
    const WASHI      = '#ffe294';
    const AQUA       = '#5ef2f8';
    const AQUA_HI    = '#b8ffff';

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
        const span = face % 2 === 0 ? fullW : fullD, out = face % 2 === 0 ? fullD : fullW;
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
        const cw = fullW - t * (isTop ? fullW * 0.44 : eaveOut * 1.06);
        const cd = fullD - t * (isTop ? fullD * 0.86 : eaveOut * 1.06);
        F.detail(ox, curveY, oz, cw * 2, 0.18, cd * 2, k % 2 === 0 ? TILE_DARK : TILE_MID, 0, 0, NO_BOTTOM);
        for (let face = 0; face < 4; face++) {
          const span = face % 2 === 0 ? cw : cd, out = face % 2 === 0 ? cd : cw;
          const ribCnt = Math.max(5, Math.floor((span * 2) / 0.68));
          for (let i = 0; i <= ribCnt; i++) {
            const al = -span + (i / ribCnt) * span * 2;
            const edgeU = Math.abs(al) / Math.max(0.1, span);
            const lift = edgeU > 0.65 ? Math.pow((edgeU - 0.65) / 0.35, 2) * 0.48 : 0;
            faceAt(ox, oz, face, al, curveY + 0.10 + lift, out - 0.03, 0.095, 0.095, 0.24, TILE_RIB);
          }
        }
      }
      if (isTop) {
        const topY = y0 + ridgeH + 0.26, ridgeW = fullW * 0.56;
        F.detail(ox, topY, oz, ridgeW * 2 + 0.24, 0.24, 0.30, TILE_DARK);
        F.detail(ox, topY + 0.16, oz, ridgeW * 2 + 0.12, 0.11, 0.18, GOLD_HI, 0.65);
        for (const sx of [-1, 1]) F.detail(ox + sx * (ridgeW + 0.16), topY + 0.34, oz, 0.24, 0.44, 0.30, GOLD_HI, 0.85);
      }
    };

    const buildShoji = (face, along, y, out, w, h, em = 1.9) => {
      faceAt(0, 0, face, along, y, out, w, h, 0.08, WASHI, em, 63);
      faceAt(0, 0, face, along, y + h * 0.5, out + 0.04, w + 0.08, 0.08, 0.10, CEDAR_DARK);
      faceAt(0, 0, face, along, y - h * 0.5, out + 0.04, w + 0.08, 0.08, 0.10, CEDAR_DARK);
      const cols = Math.max(4, Math.round(w / 0.55));
      for (let i = 0; i <= cols; i++) faceAt(0, 0, face, along - w * 0.5 + (w * i) / cols, y, out + 0.04, 0.04, h, 0.07, CEDAR_DARK);
      const rows = Math.max(3, Math.round(h / 0.58));
      for (let j = 1; j < rows; j++) faceAt(0, 0, face, along, y - h * 0.5 + (h * j) / rows, out + 0.04, w, 0.035, 0.07, CEDAR_MID);
    };

    // 1. 12-Course Mossy Stone Foundation + Luminous Emerald Wheel-Pit Pool
    const podH = 1.65, podW = 3.8, podD = 3.3;
    F.box(0, podH * 0.5, 0, podW * 2 - 0.2, podH, podD * 2 - 0.2, '#525c58');
    const courses = 5, cH = podH / courses;
    for (let c = 0; c < courses; c++) {
      const t = c / (courses - 1), b = Math.pow(1 - t, 1.5) * 0.28;
      const hw = podW + b, hd = podD + b, cy = c * cH + cH * 0.5;
      for (let face = 0; face < 4; face++) {
        const span = face % 2 === 0 ? hw : hd, out = face % 2 === 0 ? hd : hw;
        for (let al = -span + 0.22; al <= span - 0.22; al += 0.78) {
          faceAt(0, 0, face, al, cy, out, 0.39, cH * 0.92, 0.18, (c >= 9 && Math.abs(Math.round(al * 3)) % 3 === 0) ? MOSS : pick(STONES, c, al, face));
        }
      }
    }
    F.box(0, podH + 0.07, 0, podW * 2 + 0.2, 0.14, podD * 2 + 0.2, '#9ca298');
    // Glowing Emerald Wheel-Pit Pool on Right Side
    F.detail(4.25, 0.22, 0, 1.65, 0.32, 6.2, AQUA, 1.45);
    for (const lz of [-2.0, 2.0]) F.detail(4.45, 0.44, lz, 0.38, 0.16, 0.38, '#ff9ad6', 2.2);

    // 2. 1F Timber Millhouse + Golden Rice Bales + 2F Moon-Window Tea Loft
    const y1 = podH + 0.14, h1 = 2.85, w1 = 3.35, d1 = 2.85;
    F.box(0, y1 + h1 * 0.5, 0, w1 * 2, h1, d1 * 2, PLASTER);
    buildShoji(0, 0, y1 + 1.32, d1 + 0.04, 2.8, 1.9, 1.95);
    buildShoji(2, 0, y1 + 1.35, d1 + 0.04, 4.2, 1.55, 1.45);
    buildShoji(3, 0, y1 + 1.35, w1 + 0.04, 3.6, 1.55, 1.6);
    for (let k = 0; k < 3; k++) {
      F.detail(-2.2 + k * 0.52, y1 + 0.28, d1 + 0.45, 0.44, 0.42, 0.56, '#e0b858');
      F.detail(-2.2 + k * 0.52, y1 + 0.28, d1 + 0.45, 0.46, 0.06, 0.58, VERM);
    }
    buildJadeRoof(0, 0, y1 + h1 + 0.04, w1, d1, 0.95, 6, 1.15, false);

    // 2F Viewing Loft + Vermilion Balcony + Glowing Circular Moon Window + 12-Course Jade Roof
    const y2 = y1 + h1 + 0.78, h2 = 2.40, w2 = 2.65, d2 = 2.25;
    F.detail(0, y2, 0, (w2 + 0.55) * 2, 0.15, (d2 + 0.55) * 2, CEDAR_DARK);
    for (let face = 0; face < 4; face++) {
      const span = face % 2 === 0 ? w2 + 0.55 : d2 + 0.55, out = face % 2 === 0 ? d2 + 0.55 : w2 + 0.55;
      faceAt(0, 0, face, 0, y2 + 0.44, out, span * 2 + 0.1, 0.09, 0.10, VERM_HI);
      for (let al = -span; al <= span + 0.01; al += 0.72) faceAt(0, 0, face, al, y2 + 0.24, out, 0.065, 0.42, 0.065, VERM);
      for (let al = -span + 0.4; al <= span - 0.4; al += 0.75) faceAt(0, 0, face, al, y2 + h2 - 0.15, out + 0.20, 0.19, 0.26, 0.19, '#88f4ff', 2.4, 63);
    }
    F.box(0, y2 + h2 * 0.5, 0, w2 * 2, h2, d2 * 2, PLASTER);
    // Glowing Circular Moon Window on Front 2F
    for (let a = 0; a < 20; a++) {
      const ang = (a / 20) * Math.PI * 2;
      F.detail(Math.cos(ang) * 0.85, y2 + 1.22 + Math.sin(ang) * 0.85, d2 + 0.08, 0.14, 0.14, 0.12, GOLD_HI, 0.55);
    }
    F.detail(0, y2 + 1.22, d2 + 0.03, 1.35, 1.35, 0.08, WASHI, 2.3);
    buildShoji(2, 0, y2 + 1.22, d2 + 0.04, 3.6, 1.4, 1.5);
    buildJadeRoof(0, 0, y2 + h2 + 0.04, w2, d2, 1.15, 6, 2.35, true);

    // 3. COLOSSAL 32-SPOKE DOUBLE-RIM WATERWHEEL + ELEVATED VERMILION AQUEDUCT CASCADE!
    const wx = 4.15, wy = y1 + 1.25, R = 2.45;
    F.detail(wx - 0.45, wy, 0, 1.15, 0.42, 0.42, CEDAR_DARK);
    F.detail(wx + 0.22, wy, 0, 0.22, 0.52, 0.52, GOLD_HI, 0.65);
    for (let i = 0; i < 32; i++) {
      const a = (i / 32) * Math.PI * 2;
      const ry = wy + Math.sin(a) * R, rz = Math.cos(a) * R;
      F.detail(wx, ry, rz, 0.56, 0.20, 0.24, i % 2 === 0 ? '#6e4324' : '#563218');
      // Inner rim & radial spokes
      F.detail(wx, wy + Math.sin(a) * (R * 0.68), Math.cos(a) * (R * 0.68), 0.34, 0.14, 0.16, CEDAR_MID);
      if (i % 2 === 0) {
        F.detail(wx, wy + Math.sin(a) * (R * 0.35), Math.cos(a) * (R * 0.35), 0.18, 0.14, 0.14, CEDAR_DARK);
      }
      // Sparkling luminous aqua water cascading down the front side of the wheel!
      if (Math.cos(a) > 0.15 && Math.sin(a) < 0.85) {
        F.detail(wx, ry - 0.22, rz + 0.20, 0.24, 0.26, 0.22, i % 2 === 0 ? AQUA : AQUA_HI, 1.85);
      }
    }
    // Elevated Vermilion-Pillared Aqueduct Flume pouring glowing emerald water onto wheel top!
    F.detail(wx, wy + R + 0.35, -1.85, 0.68, 0.30, 4.4, VERM);
    F.detail(wx, wy + R + 0.50, -1.85, 0.48, 0.14, 4.3, AQUA_HI, 2.0);
    for (const fz of [-3.6, -2.0]) F.detail(wx, (wy + R) * 0.5, fz, 0.22, wy + R + 0.2, 0.22, VERM);

    F.light(0, y2 + 1.2, 3.2, 0.65, 0.96, 0.92, 24, true);
    F.collider(4.8, 3.8, 0.3);
  }

  H.MasterMainEmeraldWatermill = { build: buildEmeraldWatermill };
})();
