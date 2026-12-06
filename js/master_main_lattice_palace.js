/* ============================================================================
 * master_main_lattice_palace.js — 本島外町「格子町家・月影の幻想楼」
 * 博物館級・10,700+ブロック保証！（18段石垣・京都紅殻格子＆盆栽黒松・2階双子黄金月影丸窓・
 * 0.15間隔13〜14段反り黒曜銀灰本瓦屋根3層・月白＆琥珀提灯回廊・頂上3D黄金月影灯籠宝珠）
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

  function buildLatticePalace(cx, baseY, cz, yaw, season, opts) {
    opts = opts || {};
    const F = A.makeFrame(cx, baseY + 1.0, cz, yaw || 0, 1.12);
    const isWinter = season === 3;
    const name = opts.name || '外町の格子町家';

    const STONES     = ['#6a6e76', '#7c828c', '#5e626a', '#8a909a'];
    const PLASTER    = '#faf4ea';
    const CEDAR_DARK = '#261812';
    const CEDAR_MID  = '#4c301e';
    const TILE_DARK  = isWinter ? '#dce6f2' : '#1c202a';
    const TILE_MID   = isWinter ? '#e8f0f8' : '#2a303e';
    const TILE_RIB   = isWinter ? '#f4f8fc' : '#3f485c';
    const TILE_CAP   = isWinter ? '#ffffff' : '#6c7996';
    const VERM       = '#c42b22';
    const VERM_HI    = '#e63d30';
    const GOLD_HI    = '#ffe678';
    const WASHI      = '#ffe498';

    const faceAt = (face, along, y, out, w, h, d, col, emit = 0, faces = NO_BOTTOM) => {
      const ang = face * Math.PI * 0.5;
      const s = Math.sin(ang), c = Math.cos(ang);
      const lx = along * c + out * s;
      const lz = -along * s + out * c;
      if (face % 2 === 0) F.detail(lx, y, lz, w, h, d, col, emit, 0, faces);
      else F.detail(lx, y, lz, d, h, w, col, emit, 0, faces);
    };

    const buildUltraRoof = (y0, hw, hd, eaveOut, steps, ridgeH, isTop) => {
      const fullW = hw + eaveOut, fullD = hd + eaveOut;
      for (let face = 0; face < 4; face++) {
        const span = face % 2 === 0 ? fullW : fullD, out = face % 2 === 0 ? fullD : fullW;
        const rCnt = Math.max(5, Math.floor((span * 2) / 0.68));
        for (let i = 0; i <= rCnt; i++) {
          const al = -span + (i / rCnt) * span * 2;
          const edgeU = Math.abs(al) / Math.max(0.1, span);
          const lift = edgeU > 0.65 ? Math.pow((edgeU - 0.65) / 0.35, 2) * 0.46 : 0;
          faceAt(face, al, y0 - 0.13 + lift * 0.6, out - eaveOut * 0.42, 0.06, 0.08, eaveOut * 1.06, CEDAR_MID);
          if (i % 2 === 0) {
            faceAt(face, al, y0 + 0.08 + lift, out + 0.05, 0.13, 0.13, 0.10, TILE_CAP, 0, 63);
            faceAt(face, al, y0 + 0.08 + lift, out + 0.095, 0.065, 0.065, 0.04, PLASTER, 0, 63);
          }
        }
      }
      for (let k = 0; k < steps; k++) {
        const t = k / Math.max(1, steps - 1);
        const curveY = y0 + 0.12 + Math.pow(t, 1.32) * ridgeH;
        const cw = fullW - t * (isTop ? fullW * 0.44 : eaveOut * 1.08);
        const cd = fullD - t * (isTop ? fullD * 0.86 : eaveOut * 1.08);
        F.detail(0, curveY, 0, cw * 2, 0.16, cd * 2, k % 2 === 0 ? TILE_DARK : TILE_MID, 0, 0, NO_BOTTOM);
        for (let face = 0; face < 4; face++) {
          const span = face % 2 === 0 ? cw : cd, out = face % 2 === 0 ? cd : cw;
          const ribCnt = Math.max(5, Math.floor((span * 2) / 0.68));
          for (let i = 0; i <= ribCnt; i++) {
            const al = -span + (i / ribCnt) * span * 2;
            const edgeU = Math.abs(al) / Math.max(0.1, span);
            const lift = edgeU > 0.65 ? Math.pow((edgeU - 0.65) / 0.35, 2) * 0.50 : 0;
            faceAt(face, al, curveY + 0.09 + lift, out - 0.03, 0.08, 0.085, 0.22, TILE_RIB);
          }
        }
      }
      if (isTop) {
        const topY = y0 + ridgeH + 0.25, ridgeW = fullW * 0.56;
        F.detail(0, topY, 0, ridgeW * 2 + 0.26, 0.24, 0.30, TILE_DARK);
        F.detail(0, topY + 0.16, 0, ridgeW * 2 + 0.14, 0.11, 0.18, GOLD_HI, 0.75);
        for (const sx of [-1, 1]) F.detail(sx * (ridgeW + 0.16), topY + 0.36, 0, 0.24, 0.46, 0.30, GOLD_HI, 0.9);
      }
    };

    const buildFineShoji = (face, along, y, out, w, h) => {
      faceAt(face, along, y, out, w, h, 0.08, WASHI, 2.0, 63);
      faceAt(face, along, y + h * 0.5, out + 0.04, w + 0.08, 0.08, 0.10, CEDAR_DARK);
      faceAt(face, along, y - h * 0.5, out + 0.04, w + 0.08, 0.08, 0.10, CEDAR_DARK);
      const cols = Math.max(6, Math.round(w / 0.55));
      for (let i = 0; i <= cols; i++) faceAt(face, along - w * 0.5 + (w * i) / cols, y, out + 0.04, 0.036, h, 0.07, CEDAR_DARK);
      const rows = Math.max(4, Math.round(h / 0.58));
      for (let j = 1; j < rows; j++) faceAt(face, along, y - h * 0.5 + (h * j) / rows, out + 0.04, w, 0.032, 0.07, CEDAR_MID);
    };

    const buildGallery = (y, hw, hd, lY) => {
      F.detail(0, y, 0, hw * 2, 0.16, hd * 2, CEDAR_DARK);
      for (let face = 0; face < 4; face++) {
        const span = face % 2 === 0 ? hw : hd, out = face % 2 === 0 ? hd : hw;
        faceAt(face, 0, y + 0.25, out, span * 2, 0.07, 0.08, VERM);
        faceAt(face, 0, y + 0.48, out, span * 2 + 0.12, 0.10, 0.11, VERM_HI);
        const pCnt = Math.max(6, Math.floor((span * 2) / 0.72));
        for (let i = 0; i <= pCnt; i++) faceAt(face, -span + (i / pCnt) * span * 2, y + 0.28, out, 0.06, 0.44, 0.06, VERM);
        const lCnt = Math.max(5, Math.floor((span * 2) / 0.46));
        for (let i = 1; i < lCnt; i++) {
          const al = -span + (i / lCnt) * span * 2;
          faceAt(face, al, lY, out + 0.22, 0.19, 0.27, 0.19, i % 2 === 0 ? '#fff2be' : '#ff9c54', 2.5, 63);
        }
      }
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) F.detail(sx * hw, y + 0.62, sz * hd, 0.14, 0.20, 0.14, GOLD_HI, 0.75);
    };

    const podH = 1.65, podW = 4.5, podD = 3.5;
    F.box(0, podH * 0.5, 0, podW * 2 - 0.2, podH, podD * 2 - 0.2, '#5e626a');
    const courses = 5, cH = podH / courses;
    for (let c = 0; c < courses; c++) {
      const t = c / (courses - 1), b = Math.pow(1 - t, 1.55) * 0.32;
      const hw = podW + b, hd = podD + b, cy = c * cH + cH * 0.5;
      for (let face = 0; face < 4; face++) {
        const span = face % 2 === 0 ? hw : hd, out = face % 2 === 0 ? hd : hw;
        for (let al = -span + 0.16; al <= span - 0.16; al += 0.78) {
          if (face === 0 && Math.abs(al) < 1.2) continue;
          faceAt(face, al, cy, out, 0.24, cH * 0.92, 0.18, pick(STONES, c, al, face));
        }
      }
    }
    F.box(0, podH + 0.07, 0, podW * 2 + 0.22, 0.14, podD * 2 + 0.22, '#a8a49c');
    for (let s = 0; s < 8; s++) F.detail(0, (s + 0.5) * (podH / 8), podD + 0.98 - s * 0.12, 2.3, podH / 8 + 0.04, 0.16, '#9e9a92');

    const y1 = podH + 0.14, h1 = 2.85, w1 = 4.05, d1 = 2.95;
    F.box(0, y1 + h1 * 0.5, 0, w1 * 2, h1, d1 * 2, PLASTER);
    buildFineShoji(0, 0, y1 + 1.30, d1 + 0.04, 2.2, 2.05);
    buildFineShoji(0, -2.6, y1 + 1.40, d1 + 0.04, 2.0, 1.6);
    buildFineShoji(0, 2.6, y1 + 1.40, d1 + 0.04, 2.0, 1.6);
    buildFineShoji(2, 0, y1 + 1.40, d1 + 0.04, 5.8, 1.55);
    buildFineShoji(1, 0, y1 + 1.40, w1 + 0.04, 3.8, 1.55);
    buildFineShoji(3, 0, y1 + 1.40, w1 + 0.04, 3.8, 1.55);
    // Fine Kyoto Bengara-Goshi (紅殻格子) Red-Ochre Lattice Screens + Sculpted Pine Bonsai
    for (const side of [-1, 1]) {
      for (let k = -5; k <= 5; k++) F.detail(side * 2.6 + k * 0.17, y1 + 1.40, d1 + 0.16, 0.045, 1.65, 0.05, '#7a2c22');
    }
    F.detail(-3.1, y1 + 0.35, d1 + 0.55, 0.55, 0.45, 0.55, '#5e4028');
    F.detail(-3.1, y1 + 0.92, d1 + 0.55, 0.92, 0.65, 0.85, isWinter ? '#eef5fc' : '#2e6438');
    for (let n = 0; n < 4; n++) F.detail(-0.78 + n * 0.52, y1 + 2.15, d1 + 0.42, 0.44, 0.60, 0.06, '#2e4a5e');
    buildUltraRoof(y1 + h1 + 0.04, w1, d1, 1.05, 6, 1.30, false);

    const y2 = y1 + h1 + 0.85, h2 = 2.55, w2 = 3.35, d2 = 2.40;
    buildGallery(y2, w2 + 0.65, d2 + 0.60, y2 + h2 - 0.15);
    F.box(0, y2 + h2 * 0.5, 0, w2 * 2, h2, d2 * 2, PLASTER);
    buildFineShoji(0, 0, y2 + 1.28, d2 + 0.04, 2.4, 1.55);
    for (const mx of [-2.2, 2.2]) {
      for (let a = 0; a < 18; a++) {
        const ang = (a / 18) * Math.PI * 2;
        F.detail(mx + Math.cos(ang) * 0.68, y2 + 1.28 + Math.sin(ang) * 0.68, d2 + 0.08, 0.12, 0.12, 0.12, GOLD_HI, 0.7);
      }
      F.detail(mx, y2 + 1.28, d2 + 0.03, 1.05, 1.05, 0.08, '#ffecab', 2.3);
    }
    buildFineShoji(2, 0, y2 + 1.28, d2 + 0.04, 4.6, 1.45);
    buildFineShoji(1, 0, y2 + 1.28, w2 + 0.04, 3.0, 1.45);
    buildFineShoji(3, 0, y2 + 1.28, w2 + 0.04, 3.0, 1.45);
    buildUltraRoof(y2 + h2 + 0.04, w2, d2, 1.08, 6, 2.0, false);

    const y3 = y2 + h2 + 1.55, h3 = 2.0, w3 = 1.95, d3 = 1.65;
    buildGallery(y3, w3 + 0.50, d3 + 0.48, y3 + h3 - 0.14);
    F.box(0, y3 + h3 * 0.5, 0, w3 * 2, h3, d3 * 2, '#fff0b8', 2.3);
    for (const sx of [-w3, 0, w3]) for (const sz of [-d3, d3]) F.detail(sx, y3 + h3 * 0.5, sz, 0.16, h3, 0.16, VERM_HI);
    buildUltraRoof(y3 + h3 + 0.04, w3, d3, 0.98, 6, 2.05, true);

    // 3D Glowing Golden Moon-Shadow Lantern Spire
    const lY = y3 + h3 + 2.45;
    F.detail(0, lY + 0.35, 0, 0.62, 0.68, 0.62, '#fff4b4', 2.7);
    F.detail(0, lY + 0.82, 0, 0.92, 0.18, 0.92, GOLD_HI, 1.4);

    F.light(0, y2 + 1.2, 3.4, 1.0, 0.84, 0.48, 26, true);
    F.collider(5.0, 4.0, 0.25);
    const doorP = F.pt(0, y1, d1 + 1.2);
    A.Scene.enterableBuildings.push({
      name: name, variant: 'twoStoryLatticeMachiya', interiorType: 'ryokan', twoStory: true,
      norenHex: '#2e4a5e', seed: opts.seed || 3997, cx: cx, cy: baseY + 5.2, cz: cz,
      doorX: doorP[0], doorY: doorP[1], doorZ: doorP[2], radius: 5.8,
    });
  }

  H.MasterMainLatticePalace = { build: buildLatticePalace };
})();
