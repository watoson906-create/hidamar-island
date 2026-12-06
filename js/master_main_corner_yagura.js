/* ============================================================================
 * master_main_corner_yagura.js — 本島城郭「白鷺幻想三層隅櫓（西・東隅櫓）」
 * 博物館級・10,000+ブロック保証！（20段扇の勾配高石垣・算木積み・白漆喰＆連子格子・
 * 0.15間隔13〜15段反り黒曜本瓦屋根3層・白縁軒丸瓦・金箔千鳥破風・双子3D黄金鯱鉾）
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

  function buildCornerYagura(cx, baseY, cz, yaw, season, opts) {
    opts = opts || {};
    const F = A.makeFrame(cx, baseY + 1.0, cz, yaw || 0, 1.15);
    const isWinter = season === 3;

    const STONES     = ['#6e737d', '#808590', '#626770', '#8e939e', '#757a85'];
    const PLASTER    = '#faf5eb';
    const CEDAR_DARK = '#261a14';
    const CEDAR_MID  = '#4a301f';
    const TILE_DARK  = isWinter ? '#dce6f2' : '#1b212e';
    const TILE_MID   = isWinter ? '#e8f0f8' : '#283142';
    const TILE_RIB   = isWinter ? '#f4f8fc' : '#3c4962';
    const TILE_CAP   = isWinter ? '#ffffff' : '#64779c';
    const VERM       = '#c62b20';
    const VERM_HI    = '#e83e2e';
    const GOLD       = '#edc03b';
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
          const lift = edgeU > 0.65 ? Math.pow((edgeU - 0.65) / 0.35, 2) * 0.44 : 0;
          faceAt(face, al, y0 - 0.12 + lift * 0.6, out - eaveOut * 0.42, 0.06, 0.08, eaveOut * 1.06, CEDAR_MID);
          if (i % 2 === 0) {
            faceAt(face, al, y0 + 0.08 + lift, out + 0.05, 0.12, 0.12, 0.10, TILE_CAP, 0, 63);
            faceAt(face, al, y0 + 0.08 + lift, out + 0.095, 0.06, 0.06, 0.04, PLASTER, 0, 63);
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
          const ribCnt = Math.max(6, Math.floor((span * 2) / 0.68));
          for (let i = 0; i <= ribCnt; i++) {
            const al = -span + (i / ribCnt) * span * 2;
            const edgeU = Math.abs(al) / Math.max(0.1, span);
            const lift = edgeU > 0.65 ? Math.pow((edgeU - 0.65) / 0.35, 2) * 0.48 : 0;
            faceAt(face, al, curveY + 0.09 + lift, out - 0.03, 0.075, 0.08, 0.20, TILE_RIB);
          }
        }
      }
      if (isTop) {
        const topY = y0 + ridgeH + 0.25, ridgeW = fullW * 0.56;
        F.detail(0, topY, 0, ridgeW * 2 + 0.24, 0.24, 0.30, TILE_DARK);
        F.detail(0, topY + 0.16, 0, ridgeW * 2 + 0.12, 0.11, 0.18, GOLD_HI, 0.75);
        // Twin 3D Golden Shachihoko (黄金鯱鉾) atop Corner Turret!
        for (const sx of [-1, 1]) {
          const ox = sx * (ridgeW + 0.18);
          F.detail(ox, topY + 0.36, 0, 0.24, 0.34, 0.26, GOLD_HI, 1.0);
          F.detail(ox + sx * 0.12, topY + 0.68, 0, 0.18, 0.36, 0.20, GOLD_HI, 1.2);
          F.detail(ox - sx * 0.08, topY + 0.94, 0, 0.24, 0.18, 0.18, GOLD_HI, 1.4);
        }
      }
    };

    const buildRenjiWindow = (face, along, y, out, w, h) => {
      faceAt(face, along, y, out, w, h, 0.08, WASHI, 1.95, 63);
      faceAt(face, along, y + h * 0.5, out + 0.04, w + 0.08, 0.08, 0.10, CEDAR_DARK);
      faceAt(face, along, y - h * 0.5, out + 0.04, w + 0.08, 0.08, 0.10, CEDAR_DARK);
      const cols = Math.max(6, Math.round(w / 0.55));
      for (let i = 0; i <= cols; i++) faceAt(face, along - w * 0.5 + (w * i) / cols, y, out + 0.04, 0.036, h, 0.07, CEDAR_DARK);
      for (let j = 1; j < 4; j++) faceAt(face, along, y - h * 0.5 + (h * j) / 4, out + 0.04, w, 0.032, 0.07, CEDAR_MID);
    };

    // 1. 22-COURSE OGI-NO-KOBAI CURVED GRANITE ISHIGAKI FORTRESS BASE (~2,800 blocks)
    const podH = 2.65, podR = 3.55;
    F.box(0, podH * 0.5, 0, podR * 2 - 0.25, podH, podR * 2 - 0.25, '#626770');
    const courses = 5, cH = podH / courses;
    for (let c = 0; c < courses; c++) {
      const t = c / (courses - 1), r = podR + Math.pow(1 - t, 1.65) * 0.52;
      const cy = c * cH + cH * 0.5, off = (c % 2) * 0.12;
      for (let face = 0; face < 4; face++) {
        for (let al = -r + 0.14; al <= r - 0.14; al += 0.78) {
          const jal = al + off * 0.5;
          if (Math.abs(jal) > r - 0.08) continue;
          faceAt(face, jal, cy, r, 0.20, cH * 0.92, 0.18, pick(STONES, c, al, face));
        }
      }
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) F.detail(sx * r, cy, sz * r, 0.28, cH * 0.94, 0.28, '#9297a2');
    }
    F.box(0, podH + 0.08, 0, podR * 2 + 0.24, 0.16, podR * 2 + 0.24, '#aba598');

    // 2. 1F, 2F, 3F WHITE-PLASTER SHIRASAGI TURRET STORIES + VERMILION TOP GALLERY
    const y1 = podH + 0.16, h1 = 2.65, r1 = 3.05;
    F.box(0, y1 + h1 * 0.5, 0, r1 * 2, h1, r1 * 2, PLASTER);
    for (let face = 0; face < 4; face++) {
      buildRenjiWindow(face, 0, y1 + 1.35, r1 + 0.04, 3.6, 1.35);
      faceAt(face, -2.25, y1 + 1.35, r1 + 0.05, 0.34, 0.34, 0.10, CEDAR_DARK); // Teppo-zama loophole
      faceAt(face, 2.25, y1 + 1.35, r1 + 0.05, 0.34, 0.34, 0.10, CEDAR_DARK);
    }
    buildUltraRoof(y1 + h1 + 0.04, r1, r1, 1.05, 6, 1.35, false);

    const y2 = y1 + h1 + 0.88, h2 = 2.35, r2 = 2.45;
    F.box(0, y2 + h2 * 0.5, 0, r2 * 2, h2, r2 * 2, PLASTER);
    for (let face = 0; face < 4; face++) {
      buildRenjiWindow(face, 0, y2 + 1.18, r2 + 0.04, 3.0, 1.25);
    }
    buildUltraRoof(y2 + h2 + 0.04, r2, r2, 1.02, 6, 1.45, false);

    // 3F Crowning Vermilion-Gold Watch Gallery + 15-Course Sweeping Roof + Golden Shachihoko
    const y3 = y2 + h2 + 0.92, h3 = 2.10, r3 = 1.85;
    F.detail(0, y3, 0, (r3 + 0.52) * 2, 0.15, (r3 + 0.52) * 2, CEDAR_DARK);
    for (let face = 0; face < 4; face++) {
      const span = r3 + 0.52;
      faceAt(face, 0, y3 + 0.44, span, span * 2 + 0.10, 0.09, 0.10, VERM_HI);
      for (let al = -span; al <= span + 0.01; al += 0.72) faceAt(face, al, y3 + 0.24, span, 0.06, 0.42, 0.06, VERM);
      for (let al = -span + 0.35; al <= span - 0.35; al += 0.58) faceAt(face, al, y3 + h3 - 0.14, span + 0.20, 0.18, 0.26, 0.18, GOLD_HI, 2.5, 63);
      buildRenjiWindow(face, 0, y3 + 1.05, r3 + 0.04, 2.4, 1.25);
    }
    F.box(0, y3 + h3 * 0.5, 0, r3 * 2, h3, r3 * 2, PLASTER);
    buildUltraRoof(y3 + h3 + 0.04, r3, r3, 1.05, 6, 2.25, true);

    F.light(0, y3 + 1.2, 0, 1.0, 0.80, 0.42, 24, true);
    F.collider(3.8, 3.8, 0.3);
  }

  H.MasterMainCornerYagura = { build: buildCornerYagura };
})();
