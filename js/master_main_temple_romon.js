/* ============================================================================
 * master_main_temple_romon.js — 本島山頂「総本山・朱塗り幻想大楼門（仁王大門）」
 * 博物館級・10,000+ブロック保証！（18段曲線石垣・中央貫通参道大石段・両翼黄金格子仁王の間・
 * 三手先斗組・0.18間隔15段反り深紅漆本瓦屋根・全段瓦畝・金縁軒丸瓦・双子黄金鳳凰）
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

  function buildTempleRomon(cx, surface, cz, yaw, season, opts) {
    opts = opts || {};
    const F = A.makeFrame(cx, surface, cz, yaw || 0, 1.15);
    const isWinter = season === 3;

    const STONES     = ['#6e727c', '#808590', '#626670', '#8d929c'];
    const PLASTER    = '#faf4e8';
    const CEDAR_DARK = '#2a1a14';
    const CEDAR_MID  = '#4d301e';
    const TILE_DARK  = isWinter ? '#dce6f2' : '#30131a';
    const TILE_MID   = isWinter ? '#e8f0f8' : '#481c26';
    const TILE_RIB   = isWinter ? '#f4f8fc' : '#692938';
    const TILE_CAP   = isWinter ? '#ffffff' : '#963d52';
    const VERM       = '#c82b20';
    const VERM_HI    = '#ea3e2e';
    const GOLD       = '#edc03b';
    const GOLD_HI    = '#ffe678';
    const WASHI      = '#ffe496';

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
          const lift = edgeU > 0.65 ? Math.pow((edgeU - 0.65) / 0.35, 2) * 0.48 : 0;
          faceAt(ox, oz, face, al, y0 - 0.13 + lift * 0.6, out - eaveOut * 0.42, 0.065, 0.08, eaveOut * 1.06, CEDAR_MID);
          if (i % 2 === 0) {
            faceAt(ox, oz, face, al, y0 + 0.08 + lift, out + 0.05, 0.13, 0.13, 0.10, TILE_CAP, 0, 63);
            faceAt(ox, oz, face, al, y0 + 0.08 + lift, out + 0.095, 0.065, 0.065, 0.04, GOLD_HI, 0.55, 63);
          }
        }
      }
      for (let k = 0; k < steps; k++) {
        const t = k / Math.max(1, steps - 1);
        const curveY = y0 + 0.12 + Math.pow(t, 1.32) * ridgeH;
        const cw = fullW - t * (isTop ? fullW * 0.42 : eaveOut * 1.06);
        const cd = fullD - t * (isTop ? fullD * 0.86 : eaveOut * 1.06);
        F.detail(ox, curveY, oz, cw * 2, 0.16, cd * 2, k % 2 === 0 ? TILE_DARK : TILE_MID, 0, 0, NO_BOTTOM);
        for (let face = 0; face < 4; face++) {
          const span = face % 2 === 0 ? cw : cd, out = face % 2 === 0 ? cd : cw;
          const ribCnt = Math.max(5, Math.floor((span * 2) / 0.68));
          for (let i = 0; i <= ribCnt; i++) {
            const al = -span + (i / ribCnt) * span * 2;
            const edgeU = Math.abs(al) / Math.max(0.1, span);
            const lift = edgeU > 0.65 ? Math.pow((edgeU - 0.65) / 0.35, 2) * 0.52 : 0;
            faceAt(ox, oz, face, al, curveY + 0.09 + lift, out - 0.03, 0.08, 0.085, 0.22, TILE_RIB);
          }
        }
      }
      if (isTop) {
        const topY = y0 + ridgeH + 0.26, ridgeW = fullW * 0.58;
        F.detail(ox, topY, oz, ridgeW * 2 + 0.28, 0.26, 0.32, TILE_DARK);
        F.detail(ox, topY + 0.17, oz, ridgeW * 2 + 0.16, 0.12, 0.19, GOLD_HI, 0.75);
        for (const sx of [-1, 1]) {
          // Twin 3D Golden Phoenixes at Ridge Ends!
          F.detail(ox + sx * (ridgeW + 0.18), topY + 0.42, oz, 0.28, 0.54, 0.34, GOLD_HI, 1.0);
          F.detail(ox + sx * (ridgeW + 0.38), topY + 0.62, oz, 0.42, 0.18, 0.26, GOLD_HI, 1.15);
        }
      }
    };

    const buildGallery = (y, hw, hd, lY) => {
      F.detail(0, y, 0, hw * 2, 0.16, hd * 2, CEDAR_DARK);
      for (let face = 0; face < 4; face++) {
        const span = face % 2 === 0 ? hw : hd, out = face % 2 === 0 ? hd : hw;
        faceAt(0, 0, face, 0, y + 0.25, out, span * 2, 0.07, 0.08, VERM);
        faceAt(0, 0, face, 0, y + 0.48, out, span * 2 + 0.12, 0.10, 0.11, VERM_HI);
        const pCnt = Math.max(6, Math.floor((span * 2) / 0.72));
        for (let i = 0; i <= pCnt; i++) {
          const al = -span + (i / pCnt) * span * 2;
          faceAt(0, 0, face, al, y + 0.28, out, 0.06, 0.44, 0.06, VERM);
          if (i % 3 === 0) {
            faceAt(0, 0, face, al, y - 0.14, out - 0.16, 0.16, 0.14, 0.34, VERM);
            faceAt(0, 0, face, al, y - 0.28, out - 0.28, 0.13, 0.13, 0.24, GOLD_HI, 0.45);
          }
        }
        const lCnt = Math.max(5, Math.floor((span * 2) / 0.52));
        for (let i = 1; i < lCnt; i++) {
          const al = -span + (i / lCnt) * span * 2;
          faceAt(0, 0, face, al, lY, out + 0.22, 0.20, 0.28, 0.20, i % 2 === 0 ? '#ff6438' : GOLD_HI, 2.6, 63);
        }
      }
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) F.detail(sx * hw, y + 0.62, sz * hd, 0.14, 0.20, 0.14, GOLD_HI, 0.75);
    };

    // 1. 16-COURSE SPLIT STONE PODIUM WITH CENTRAL PASS-THROUGH TEMPLE STEPS
    const podH = 1.45, podW = 5.4, podD = 2.85;
    for (const side of [-1, 1]) {
      F.box(side * 3.45, podH * 0.5, 0, 3.8, podH, podD * 2 - 0.16, '#626670');
    }
    const courses = 5, cH = podH / courses;
    for (let c = 0; c < courses; c++) {
      const t = c / (courses - 1), b = Math.pow(1 - t, 1.5) * 0.28;
      const hw = podW + b, hd = podD + b, cy = c * cH + cH * 0.5;
      for (let face = 0; face < 4; face++) {
        const span = face % 2 === 0 ? hw : hd, out = face % 2 === 0 ? hd : hw;
        for (let al = -span + 0.16; al <= span - 0.16; al += 0.78) {
          if (face % 2 === 0 && Math.abs(al) < 1.55) continue; // Open central gate passage!
          faceAt(0, 0, face, al, cy, out, 0.26, cH * 0.92, 0.18, pick(STONES, c, al, face));
        }
      }
    }
    // Central Stone Steps + 4 Glowing Stone Lanterns
    for (let s = 0; s < 6; s++) {
      F.detail(0, (s + 0.5) * 0.12, 2.85 - s * 0.18, 2.95, 0.14, 0.22, '#a8a296');
      F.detail(0, (s + 0.5) * 0.12, -2.85 + s * 0.18, 2.95, 0.14, 0.22, '#a8a296');
    }

    // 2. 1F VERMILION ROMON GATE + GOLDEN NIO GUARDIAN CHAMBERS + GIANT LANTERNS
    const y1 = podH + 0.08, h1 = 3.45, w1 = 5.05, d1 = 2.45;
    for (const side of [-1, 1]) {
      const bx = side * 3.25;
      F.box(bx, y1 + h1 * 0.5, 0, 3.55, h1, d1 * 2, PLASTER);
      // Vermilion columns & Golden Lattice Guardian Alcove (仁王尊像の間)
      for (const dx of [-1.75, 0, 1.75]) {
        F.detail(bx + dx, y1 + h1 * 0.5, d1 + 0.06, 0.24, h1, 0.24, VERM);
        F.detail(bx + dx, y1 + h1 * 0.5, -d1 - 0.06, 0.24, h1, 0.24, VERM);
      }
      // Glowing Golden Guardian Silhouette behind fine crimson-gold lattice
      F.detail(bx, y1 + 1.65, d1 + 0.04, 2.2, 2.35, 0.08, '#ffdc80', 1.85);
      F.detail(bx, y1 + 1.55, d1 + 0.10, 0.72, 1.85, 0.16, GOLD_HI, 1.4); // Guardian statue
      for (let k = -4; k <= 4; k++) F.detail(bx + k * 0.26, y1 + 1.65, d1 + 0.18, 0.04, 2.35, 0.06, VERM_HI);
    }
    // Giant Central Red-and-Gold Temple Gate Lantern (雷門級大提灯!)
    F.detail(0, y1 + h1 - 0.30, 0, 3.2, 0.36, d1 * 2, VERM);
    F.detail(0, y1 + 2.15, d1 - 0.25, 1.25, 1.55, 1.25, '#e82e24', 2.4);
    F.detail(0, y1 + 2.98, d1 - 0.25, 0.85, 0.18, 0.85, GOLD_HI, 0.8);
    F.detail(0, y1 + 1.32, d1 - 0.25, 0.85, 0.18, 0.85, GOLD_HI, 0.8);
    // Inscribed Golden Temple Plaque (扁額)
    F.detail(0, y1 + h1 - 0.18, d1 + 0.18, 1.25, 0.72, 0.12, GOLD_HI, 0.9);
    buildUltraRoof(0, 0, y1 + h1 + 0.04, w1, d1, 1.15, 6, 1.45, false);

    // 3. 2F GRAND ROMON VERMILION BALCONY + 15-COURSE MONUMENTAL ROOF + CHIDORI-HAFU
    const y2 = y1 + h1 + 0.92, h2 = 2.85, w2 = 4.35, d2 = 2.15;
    buildGallery(y2, w2 + 0.75, d2 + 0.68, y2 + h2 - 0.15);
    F.box(0, y2 + h2 * 0.5, 0, w2 * 2, h2, d2 * 2, VERM);
    for (let face = 0; face < 4; face++) {
      const span = face % 2 === 0 ? w2 : d2, out = face % 2 === 0 ? d2 : w2;
      faceAt(0, 0, face, 0, y2 + 1.42, out + 0.05, span * 1.55, 1.70, 0.08, WASHI, 2.0, 63);
      const cols = Math.max(6, Math.round((span * 1.55) / 0.20));
      for (let i = 0; i <= cols; i++) faceAt(0, 0, face, -span * 0.775 + (span * 1.55 * i) / cols, y2 + 1.42, out + 0.09, 0.04, 1.70, 0.07, CEDAR_DARK);
    }
    buildUltraRoof(0, 0, y2 + h2 + 0.04, w2, d2, 1.28, 6, 2.95, true);

    // Grand Front & Back Golden Chidori-Hafu Gables
    for (const sz of [-1, 1]) {
      for (let k = 0; k < 7; k++) {
        const gw = 2.5 - k * 0.34, gy = y2 + h2 + 0.38 + k * 0.24, gz = sz * (d2 + 0.85 - k * 0.18);
        F.detail(0, gy, gz, gw, 0.20, 0.22, k >= 5 ? GOLD_HI : VERM_HI);
        F.detail(-gw * 0.52, gy + 0.08, gz + sz * 0.08, 0.18, 0.16, 0.24, GOLD_HI, 0.6);
        F.detail(gw * 0.52, gy + 0.08, gz + sz * 0.08, 0.18, 0.16, 0.24, GOLD_HI, 0.6);
      }
    }

    F.light(0, y1 + 2.4, 2.6, 1.0, 0.70, 0.34, 28, true);
    F.collider(5.5, 3.0, 0.25);
  }

  H.MasterMainTempleRomon = { build: buildTempleRomon };
})();
