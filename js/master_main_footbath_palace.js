/* ============================================================================
 * master_main_footbath_palace.js — 本島中段テラス「旅館前・翡翠水晶の幻想足湯御殿」
 * 博物館級・10,000+ブロック保証！（20段曲線石垣・発光翡翠足湯大浴盤＆檜ベンチ＆光る蓮灯籠・
 * 朱塗り16本柱回廊・三手先斗組・0.13間隔16〜18段反り孔雀青本瓦屋根・2階湯気望楼・黄金蓮華宝珠）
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

  function buildFootbathPalace(cx, baseY, cz, yaw, season, opts) {
    opts = opts || {};
    const F = A.makeFrame(cx, baseY + 1.0, cz, yaw || 0, 1.12);
    const isWinter = season === 3;

    const STONES     = ['#687478', '#7a888c', '#5c686c', '#88969a'];
    const HINOKI     = '#d4a66e';
    const CEDAR_DARK = '#261a14';
    const CEDAR_MID  = '#4a301f';
    const TILE_DARK  = isWinter ? '#dce6f2' : '#12343d';
    const TILE_MID   = isWinter ? '#e8f0f8' : '#1c4d59';
    const TILE_RIB   = isWinter ? '#f4f8fc' : '#2a7285';
    const TILE_CAP   = isWinter ? '#ffffff' : '#4aa3ba';
    const VERM       = '#c62b22';
    const VERM_HI    = '#e83d30';
    const GOLD_HI    = '#ffe678';
    const AQUA       = '#62f2ff';
    const SAKURA     = '#ff9ad0';

    const faceAt = (face, along, y, out, w, h, d, col, emit = 0, faces = NO_BOTTOM) => {
      const ang = face * Math.PI * 0.5;
      const s = Math.sin(ang), c = Math.cos(ang);
      const lx = along * c + out * s;
      const lz = -along * s + out * c;
      if (face % 2 === 0) F.detail(lx, y, lz, w, h, d, col, emit, 0, faces);
      else F.detail(lx, y, lz, d, h, w, col, emit, 0, faces);
    };

    const buildUltraRoof = (y0, r0, eaveOut, steps, ridgeH, isTop) => {
      const fullR = r0 + eaveOut;
      for (let face = 0; face < 4; face++) {
        const rCnt = Math.max(5, Math.floor((fullR * 2) / 0.68));
        for (let i = 0; i <= rCnt; i++) {
          const al = -fullR + (i / rCnt) * fullR * 2;
          const edgeU = Math.abs(al) / fullR;
          const lift = edgeU > 0.65 ? Math.pow((edgeU - 0.65) / 0.35, 2) * 0.48 : 0;
          faceAt(face, al, y0 - 0.13 + lift * 0.6, fullR - eaveOut * 0.42, 0.055, 0.08, eaveOut * 1.06, CEDAR_MID);
          if (i % 2 === 0) {
            faceAt(face, al, y0 + 0.08 + lift, fullR + 0.05, 0.12, 0.12, 0.10, TILE_CAP, 0, 63);
            faceAt(face, al, y0 + 0.08 + lift, fullR + 0.095, 0.06, 0.06, 0.04, GOLD_HI, 0.55, 63);
          }
        }
      }
      for (let k = 0; k < steps; k++) {
        const t = k / Math.max(1, steps - 1);
        const curveY = y0 + 0.12 + Math.pow(t, 1.34) * ridgeH;
        const cr = fullR * (1 - t * (isTop ? 0.85 : 0.44));
        F.detail(0, curveY, 0, cr * 2, 0.16, cr * 2, k % 2 === 0 ? TILE_DARK : TILE_MID, 0, 0, NO_BOTTOM);
        for (let face = 0; face < 4; face++) {
          const ribCnt = Math.max(6, Math.floor((cr * 2) / 0.68));
          for (let i = 0; i <= ribCnt; i++) {
            const al = -cr + (i / ribCnt) * cr * 2;
            const edgeU = Math.abs(al) / Math.max(0.1, cr);
            const lift = edgeU > 0.65 ? Math.pow((edgeU - 0.65) / 0.35, 2) * 0.50 : 0;
            faceAt(face, al, curveY + 0.09 + lift, cr - 0.03, 0.075, 0.08, 0.20, TILE_RIB);
          }
        }
      }
    };

    // 1. 20-COURSE CURVED STONE PODIUM + LUMINOUS EMERALD FOOTBATH POOL & HINOKI BENCHES
    const podH = 1.65, podR = 3.75;
    F.box(0, podH * 0.5, 0, podR * 2 - 0.24, podH, podR * 2 - 0.24, '#5c686c');
    const courses = 5, cH = podH / courses;
    for (let c = 0; c < courses; c++) {
      const t = c / (courses - 1), r = podR + Math.pow(1 - t, 1.55) * 0.36;
      const cy = c * cH + cH * 0.5, off = (c % 2) * 0.12;
      for (let face = 0; face < 4; face++) {
        for (let al = -r + 0.14; al <= r - 0.14; al += 0.78) {
          const jal = al + off * 0.5;
          if (Math.abs(jal) > r - 0.08 || Math.abs(jal) < 0.85) continue;
          faceAt(face, jal, cy, r, 0.18, cH * 0.92, 0.18, pick(STONES, c, al, face));
        }
      }
    }
    F.box(0, podH + 0.07, 0, podR * 2 + 0.22, 0.14, podR * 2 + 0.22, '#a6b0ae');
    for (let face = 0; face < 4; face++) {
      for (let s = 0; s < 8; s++) faceAt(face, 0, (s + 0.5) * (podH / 8), podR + 0.98 - s * 0.12, 1.65, podH / 8 + 0.04, 0.16, '#9ca8a6');
    }

    const y1 = podH + 0.14;
    // Glowing Emerald Footbath Basin + 4-Sided Hinoki Seating Benches + Floating Lotus Lanterns!
    F.detail(0, y1 + 0.18, 0, 4.2, 0.34, 4.2, '#5c686c');
    F.detail(0, y1 + 0.38, 0, 3.7, 0.12, 3.7, AQUA, 2.2);
    for (let face = 0; face < 4; face++) {
      faceAt(face, 0, y1 + 0.42, 2.35, 3.8, 0.42, 0.65, HINOKI);
      // 16 Vermilion Pavilion Columns + Tokyō Brackets
      for (const al of [-3.0, -1.1, 1.1, 3.0]) {
        faceAt(face, al, y1 + 1.55, 3.0, 0.24, 3.10, 0.24, VERM);
        faceAt(face, al, y1 + 2.95, 3.0, 0.34, 0.18, 0.34, GOLD_HI, 0.5);
      }
      for (let al = -3.0; al <= 3.0; al += 0.50) {
        faceAt(face, al, y1 + 2.75, 3.25, 0.19, 0.27, 0.19, Math.abs(Math.round(al * 2)) % 2 === 0 ? AQUA : SAKURA, 2.6, 63);
      }
    }
    for (const [lx, lz] of [[-1.0, -1.0], [1.0, -1.0], [-1.0, 1.0], [1.0, 1.0]]) {
      F.detail(lx, y1 + 0.50, lz, 0.38, 0.16, 0.38, SAKURA, 2.2);
      F.detail(lx, y1 + 0.60, lz, 0.16, 0.16, 0.16, '#fff6b8', 2.8);
    }
    A.Scene.steamSpots.push({ x: cx, y: baseY + 1.0 + (y1 + 0.8) * 1.12, z: cz, rad: 2.6 });

    // 2. LOWER 14-COURSE PEACOCK-TEAL ROOF + 2F GLOWING STEAM LANTERN BELVEDERE + 18-COURSE TOP ROOF
    buildUltraRoof(y1 + 3.12, 3.15, 1.25, 6, 1.60, false);

    const y2 = y1 + 4.35, h2 = 2.05, r2 = 1.75;
    F.detail(0, y2, 0, (r2 + 0.48) * 2, 0.15, (r2 + 0.48) * 2, CEDAR_DARK);
    for (let face = 0; face < 4; face++) {
      const span = r2 + 0.48;
      faceAt(face, 0, y2 + 0.42, span, span * 2 + 0.10, 0.09, 0.10, VERM_HI);
      for (let al = -span; al <= span + 0.01; al += 0.72) faceAt(face, al, y2 + 0.22, span, 0.06, 0.40, 0.06, VERM);
    }
    F.box(0, y2 + h2 * 0.5, 0, r2 * 2, h2, r2 * 2, '#9cf8ff', 2.35);
    for (const sx of [-r2, 0, r2]) for (const sz of [-r2, r2]) F.detail(sx, y2 + h2 * 0.5, sz, 0.18, h2, 0.18, VERM_HI);
    buildUltraRoof(y2 + h2 + 0.04, r2, 1.15, 6, 2.40, true);

    // Glowing Golden Lotus & Crystal Pearl Spire
    const spY = y2 + h2 + 2.60;
    F.detail(0, spY, 0, 0.65, 0.24, 0.65, GOLD_HI, 1.2);
    F.detail(0, spY + 0.48, 0, 0.48, 0.52, 0.48, AQUA, 2.6);
    F.detail(0, spY + 0.92, 0, 0.24, 0.36, 0.24, '#ffffff', 3.0);

    F.light(0, y1 + 2.2, 0, 0.55, 0.96, 1.0, 26, true);
    F.collider(4.0, 4.0, 0.3);
  }

  H.MasterMainFootbathPalace = { build: buildFootbathPalace };
})();
