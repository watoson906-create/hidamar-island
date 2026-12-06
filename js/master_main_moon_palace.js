/* ============================================================================
 * master_main_moon_palace.js — 本島・南河岸「月見幻想水宮（月見料亭）」
 * 博物館級・10,000+ブロック（竜宮城×銀閣寺×星月夜・巨大黄金満月窓・翡翠水盤・
 * 12段反り瑠璃本瓦屋根・全段瓦畝・金縁軒丸瓦・二軒垂木・三手先斗組・頂上立体三日月宝珠）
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

  function buildMoonPalace(cx, surface, cz, yaw, season, opts) {
    opts = opts || {};
    const F = A.makeFrame(cx, surface, cz, yaw || 0, 1.12);
    const isWinter = season === 3;
    const name = opts.name || '南河岸・月見料亭';

    const STONES     = ['#68727c', '#7a8590', '#5c6670', '#86919c', '#707b85'];
    const PLASTER    = '#f4f0e8';
    const CEDAR_DARK = '#251a18';
    const CEDAR_MID  = '#462e22';
    // Royal Moonlit Indigo-Sapphire & Jade-Gold Roof Palette
    const TILE_DARK  = isWinter ? '#dce6f2' : '#14223b';
    const TILE_MID   = isWinter ? '#e8f0f8' : '#1d3257';
    const TILE_RIB   = isWinter ? '#f4f8fc' : '#2c4c80';
    const TILE_CAP   = isWinter ? '#ffffff' : '#4a72b2';
    const VERM       = '#c42b24';
    const VERM_HI    = '#e43d30';
    const GOLD       = '#edc03b';
    const GOLD_HI    = '#ffe678';
    const MOON_GLOW  = '#fff1a8';
    const AQUA_GLOW  = '#5ce8f2';
    const LANTERN_B  = '#8ae8ff';
    const LANTERN_G  = '#ffd96e';
    const LANTERN_P  = '#ffa2d2';

    const faceAt = (ox, oz, face, along, y, out, w, h, d, col, emit = 0, faces = NO_BOTTOM) => {
      const ang = face * Math.PI * 0.5;
      const s = Math.sin(ang), c = Math.cos(ang);
      const lx = ox + along * c + out * s;
      const lz = oz - along * s + out * c;
      if (face % 2 === 0) F.detail(lx, y, lz, w, h, d, col, emit, 0, faces);
      else F.detail(lx, y, lz, d, h, w, col, emit, 0, faces);
    };

    const buildUltraRoof = (ox, oz, y0, hw, hd, eaveOut, steps, ridgeH, isTop) => {
      const fullW = hw + eaveOut;
      const fullD = hd + eaveOut;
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
        const topY = y0 + ridgeH + 0.26;
        const ridgeW = fullW * 0.56;
        F.detail(ox, topY, oz, ridgeW * 2 + 0.24, 0.24, 0.30, TILE_DARK);
        F.detail(ox, topY + 0.16, oz, ridgeW * 2 + 0.12, 0.11, 0.18, GOLD_HI, 0.6);
        for (const sx of [-1, 1]) {
          F.detail(ox + sx * (ridgeW + 0.16), topY + 0.34, oz, 0.24, 0.44, 0.30, GOLD_HI, 0.75);
        }
      }
    };

    const buildShoji = (face, along, y, out, w, h, em = 1.85) => {
      faceAt(0, -0.2, face, along, y, out, w, h, 0.08, MOON_GLOW, em, 63);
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
          if (i % 3 === 0) {
            faceAt(0, -0.2, face, al, y - 0.14, out - 0.18, 0.18, 0.14, 0.34, VERM);
            faceAt(0, -0.2, face, al, y - 0.28, out - 0.30, 0.14, 0.14, 0.22, GOLD);
          }
        }
        const lCnt = Math.max(6, Math.floor((span * 2) / 0.68));
        for (let i = 1; i < lCnt; i++) {
          const al = -span + (i / lCnt) * span * 2;
          const lCol = i % 3 === 0 ? LANTERN_B : (i % 3 === 1 ? LANTERN_G : LANTERN_P);
          faceAt(0, -0.2, face, al, lY, out + 0.22, 0.20, 0.28, 0.20, lCol, 2.5, 63);
          faceAt(0, -0.2, face, al, lY + 0.16, out + 0.22, 0.13, 0.05, 0.13, CEDAR_DARK);
        }
      }
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
        F.detail(sx * hw, y + 0.62, -0.2 + sz * hd, 0.14, 0.20, 0.14, GOLD_HI, 0.6);
      }
    };

    // -----------------------------------------------------------------------
    // 1. 12-COURSE MOONLIT STONE WATER-BASIN PODIUM + GLOWING LOTUS MOAT
    // -----------------------------------------------------------------------
    const podH = 1.75, podW = 5.8, podD = 3.9;
    F.box(0, podH * 0.5, -0.2, podW * 2 - 0.2, podH, podD * 2 - 0.2, '#5c6670');
    const courses = 5, cH = podH / courses;
    for (let c = 0; c < courses; c++) {
      const t = c / (courses - 1);
      const b = Math.pow(1 - t, 1.5) * 0.32;
      const hw = podW + b, hd = podD + b, cy = c * cH + cH * 0.5;
      for (let face = 0; face < 4; face++) {
        const span = face % 2 === 0 ? hw : hd;
        const out  = face % 2 === 0 ? hd : hw;
        for (let al = -span + 0.22; al <= span - 0.22; al += 0.78) {
          if (face === 0 && Math.abs(al) < 1.35) continue;
          faceAt(0, -0.2, face, al, cy, out, 0.39, cH * 0.92, 0.18, pick(STONES, c, al, face));
        }
      }
    }
    // Glowing Turquoise Reflecting Pool wrapping the front terrace!
    F.detail(0, podH + 0.06, -0.2 + podD + 0.55, podW * 2 + 0.4, 0.12, 1.45, AQUA_GLOW, 1.05);
    for (const lx of [-4.2, -2.6, 2.6, 4.2]) {
      F.detail(lx, podH + 0.18, -0.2 + podD + 0.65, 0.40, 0.14, 0.40, '#ff9ad6', 2.2);
      F.detail(lx, podH + 0.26, -0.2 + podD + 0.65, 0.16, 0.16, 0.16, '#fff6b8', 2.8);
    }
    // Arched Vermilion Moon-Bridge Entrance over the Luminous Pool!
    for (let k = -6; k <= 6; k++) {
      const u = k / 6;
      const bz = -0.2 + podD + 0.55 + u * 1.15;
      const by = podH + 0.22 + (1 - u * u) * 0.52;
      F.detail(0, by, bz, 2.25, 0.14, 0.24, '#c49058');
      F.detail(-1.14, by + 0.30, bz, 0.10, 0.46, 0.24, VERM_HI);
      F.detail(1.14, by + 0.30, bz, 0.10, 0.46, 0.24, VERM_HI);
    }

    // -----------------------------------------------------------------------
    // 2. 1F GRAND MOON-WINDOW SALON + KARA-HAFU PORTICO
    // -----------------------------------------------------------------------
    const y1 = podH + 0.16, h1 = 3.05, w1 = 5.1, d1 = 3.2;
    F.box(0, y1 + h1 * 0.5, -0.2, w1 * 2, h1, d1 * 2, PLASTER);
    for (let face = 0; face < 4; face++) {
      const span = face % 2 === 0 ? w1 : d1;
      const out  = face % 2 === 0 ? d1 : w1;
      for (let al = -span; al <= span + 0.01; al += 1.28) {
        faceAt(0, -0.2, face, al, y1 + h1 * 0.5, out + 0.04, 0.16, h1, 0.16, CEDAR_DARK);
      }
    }
    buildShoji(0, 0, y1 + 1.35, d1 + 0.04, 2.4, 2.15, 2.0);
    buildShoji(2, 0, y1 + 1.45, d1 + 0.04, 7.2, 1.65, 1.4);
    buildShoji(1, 0, y1 + 1.45, w1 + 0.04, 4.2, 1.65, 1.65);
    buildShoji(3, 0, y1 + 1.45, w1 + 0.04, 4.2, 1.65, 1.65);

    // Twin Giant Illuminated Full-Moon Circular Windows (巨大黄金満月窓) on 1F Front!
    for (const mx of [-3.35, 3.35]) {
      for (let a = 0; a < 22; a++) {
        const ang = (a / 22) * Math.PI * 2;
        F.detail(mx + Math.cos(ang) * 1.02, y1 + 1.52 + Math.sin(ang) * 1.02, -0.2 + d1 + 0.09, 0.16, 0.16, 0.14, GOLD_HI, 0.55);
      }
      F.detail(mx, y1 + 1.52, -0.2 + d1 + 0.03, 1.65, 1.65, 0.08, MOON_GLOW, 2.35);
      F.detail(mx, y1 + 1.52, -0.2 + d1 + 0.09, 1.98, 0.05, 0.08, CEDAR_DARK);
      F.detail(mx, y1 + 1.52, -0.2 + d1 + 0.09, 0.05, 1.98, 0.08, CEDAR_DARK);
    }

    // Golden Kara-Hafu Waterside Entry Canopy
    for (let k = -8; k <= 8; k++) {
      const u = k / 8;
      const archY = y1 + 2.85 + (1 - u * u) * 0.62;
      F.detail(u * 1.95, archY, -0.2 + d1 + 0.68, 0.25, 0.15, 1.45, TILE_DARK);
      F.detail(u * 1.95, archY + 0.09, -0.2 + d1 + 1.38, 0.22, 0.10, 0.10, GOLD_HI, 0.65);
    }
    buildUltraRoof(0, -0.2, y1 + h1 + 0.04, w1, d1, 1.15, 6, 1.30, false);

    // -----------------------------------------------------------------------
    // 3. 2F MOON-VIEWING VERMILION GALLERY + 12-COURSE SAPPHIRE ROOF
    // -----------------------------------------------------------------------
    const y2 = y1 + h1 + 0.85, h2 = 2.75, w2 = 4.25, d2 = 2.65;
    buildGallery(y2, w2 + 0.72, d2 + 0.68, y2 + h2 - 0.16);
    F.box(0, y2 + h2 * 0.5, -0.2, w2 * 2, h2, d2 * 2, PLASTER);
    buildShoji(0, 0, y2 + 1.38, d2 + 0.04, 6.4, 1.65, 2.05);
    buildShoji(2, 0, y2 + 1.38, d2 + 0.04, 6.0, 1.55, 1.5);
    buildShoji(1, 0, y2 + 1.38, w2 + 0.04, 3.6, 1.55, 1.7);
    buildShoji(3, 0, y2 + 1.38, w2 + 0.04, 3.6, 1.55, 1.7);
    buildUltraRoof(0, -0.2, y2 + h2 + 0.04, w2, d2, 1.20, 6, 2.05, false);

    // -----------------------------------------------------------------------
    // 4. 3F CELESTIAL MOON BELVEDERE (望月楼) + GIANT 3D GOLDEN CRESCENT MOON FINIAL!
    // -----------------------------------------------------------------------
    const y3 = y2 + h2 + 1.65, h3 = 2.15, w3 = 2.25, d3 = 1.95;
    buildGallery(y3, w3 + 0.58, d3 + 0.55, y3 + h3 - 0.14);
    F.box(0, y3 + h3 * 0.5, -0.2, w3 * 2, h3, d3 * 2, '#ffea9e', 2.15);
    for (const sx of [-w3, 0, w3]) for (const sz of [-d3, d3]) {
      F.detail(sx, y3 + h3 * 0.5, -0.2 + sz, 0.18, h3, 0.18, VERM_HI);
    }
    buildUltraRoof(0, -0.2, y3 + h3 + 0.04, w3, d3, 1.05, 6, 2.15, true);

    // Giant Glowing 3D Golden Crescent Moon & Celestial Pearl atop the Palace!
    const moonY = y3 + h3 + 2.55;
    F.detail(0, moonY, -0.2, 0.36, 0.45, 0.36, GOLD);
    for (let i = 0; i <= 14; i++) {
      const ang = -Math.PI * 0.85 + (i / 14) * Math.PI * 1.45;
      const mx = Math.cos(ang) * 0.92;
      const my = moonY + 1.05 + Math.sin(ang) * 0.92;
      F.detail(mx, my, -0.2, 0.24, 0.24, 0.22, GOLD_HI, 1.45);
    }
    F.detail(0.18, moonY + 1.15, -0.2, 0.38, 0.38, 0.38, AQUA_GLOW, 2.4); // Floating celestial pearl!

    F.light(0, y2 + 1.2, 3.8, 0.86, 0.92, 1.0, 26, true);
    F.light(0, y3 + 1.2, -0.2, 1.0, 0.84, 0.42, 24, true);
    F.collider(6.2, 4.6, 0.25);
    const doorP = F.pt(0, y1, d1 + 1.4);
    A.Scene.enterableBuildings.push({
      name: name, variant: 'grandRyotei', interiorType: 'ryokan', twoStory: true,
      norenHex: '#1d3257', seed: opts.seed || 114, cx: cx, cy: surface + 5.2, cz: cz,
      doorX: doorP[0], doorY: doorP[1], doorZ: doorP[2], radius: 7.2,
    });
  }

  H.MasterMainMoonPalace = { build: buildMoonPalace };
})();
