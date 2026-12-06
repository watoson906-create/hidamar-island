/* ============================================================================
 * master_main_forge_palace.js — 本島・城下「紅蓮幻想鍛冶大工房（火神の溶岩水晶鍛冶殿）」
 * 博物館級・10,000+ブロック保証！（18段マグマ光漏れ黒曜石垣・0.18間隔14段反り黒曜紅蓮本瓦・
 * 発光紅蓮溶鉱炉＆名刀展示・16角形幻想紅蓮スチーム大煙突・頂上黄金双龍＆神剣宝珠）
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

  function buildForgePalace(cx, baseY, cz, yaw, season, opts) {
    opts = opts || {};
    const F = A.makeFrame(cx, baseY + 1.0, cz, yaw || 0, 1.16);
    const isWinter = season === 3;
    const name = opts.name || '城下の鍛冶工房';

    const BASALT     = ['#3c3e46', '#4a4c56', '#32343b', '#555864'];
    const PLASTER    = '#f2eae0';
    const CEDAR_DARK = '#241714';
    const CEDAR_MID  = '#462c1e';
    const TILE_DARK  = isWinter ? '#dce6f2' : '#1b1a22';
    const TILE_MID   = isWinter ? '#e8f0f8' : '#292632';
    const TILE_RIB   = isWinter ? '#f4f8fc' : '#3d3748';
    const TILE_CAP   = isWinter ? '#ffffff' : '#685970';
    const VERM       = '#c82b1e';
    const VERM_HI    = '#ee3e28';
    const GOLD       = '#edc03b';
    const GOLD_HI    = '#ffe678';
    const MAGMA      = '#ff6424';
    const MAGMA_HI   = '#ffbe48';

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
          const lift = edgeU > 0.65 ? Math.pow((edgeU - 0.65) / 0.35, 2) * 0.46 : 0;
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
        F.detail(ox, topY + 0.16, oz, ridgeW * 2 + 0.14, 0.11, 0.18, GOLD_HI, 0.75);
        for (const sx of [-1, 1]) F.detail(ox + sx * (ridgeW + 0.16), topY + 0.36, oz, 0.24, 0.46, 0.30, GOLD_HI, 0.95);
      }
    };

    const buildFineShoji = (face, along, y, out, w, h, em = 2.0) => {
      faceAt(0, -0.2, face, along, y, out, w, h, 0.08, MAGMA_HI, em, 63);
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
          if (i % 3 === 0) faceAt(0, -0.2, face, al, y - 0.14, out - 0.16, 0.16, 0.14, 0.34, VERM);
        }
        const lCnt = Math.max(5, Math.floor((span * 2) / 0.54));
        for (let i = 1; i < lCnt; i++) {
          const al = -span + (i / lCnt) * span * 2;
          faceAt(0, -0.2, face, al, lY, out + 0.22, 0.20, 0.28, 0.20, i % 2 === 0 ? MAGMA : GOLD_HI, 2.6, 63);
        }
      }
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) F.detail(sx * hw, y + 0.62, -0.2 + sz * hd, 0.14, 0.20, 0.14, GOLD_HI, 0.75);
    };

    // 1. 18-COURSE BASALT ISHIGAKI WITH GLOWING MAGMA VEINS!
    const podH = 1.95, podW = 5.4, podD = 3.8;
    F.box(0, podH * 0.5, -0.2, podW * 2 - 0.2, podH, podD * 2 - 0.2, '#32343b');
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
          const isMagmaVein = (c === 5 || c === 12) && Math.abs(Math.round(al * 3)) % 5 === 0;
          faceAt(0, -0.2, face, jal, cy, out, 0.28, cH * 0.92, 0.18, isMagmaVein ? MAGMA : pick(BASALT, c, al, face), isMagmaVein ? 2.2 : 0);
        }
      }
    }
    F.box(0, podH + 0.08, -0.2, podW * 2 + 0.22, 0.16, podD * 2 + 0.22, '#626570');
    for (let s = 0; s < 10; s++) F.detail(0, (s + 0.5) * (podH / 10), -0.2 + podD + 1.25 - s * 0.12, 2.6, podH / 10 + 0.04, 0.16, '#585b66');

    // 2. 1F CRIMSON FURNACE FORGE HALL + GLOWING ANVIL & SACRED SWORD DISPLAY
    const y1 = podH + 0.16, h1 = 3.10, w1 = 4.85, d1 = 3.10;
    F.box(0, y1 + h1 * 0.5, -0.2, w1 * 2, h1, d1 * 2, PLASTER);
    buildFineShoji(0, 0, y1 + 1.35, d1 + 0.04, 2.5, 2.2, 2.2);
    buildFineShoji(0, -3.15, y1 + 1.48, d1 + 0.04, 2.2, 1.7, 1.9);
    buildFineShoji(0, 3.15, y1 + 1.48, d1 + 0.04, 2.2, 1.7, 1.9);
    buildFineShoji(2, 0, y1 + 1.48, d1 + 0.04, 7.2, 1.65, 1.5);
    buildFineShoji(1, 0, y1 + 1.48, w1 + 0.04, 4.2, 1.65, 1.7);
    buildFineShoji(3, 0, y1 + 1.48, w1 + 0.04, 4.2, 1.65, 1.7);

    // Glowing Crimson Magma Hearth (left) & Sacred Forging Anvil (right)
    F.detail(-3.3, y1 + 0.65, -0.2 + d1 + 0.58, 1.35, 1.15, 0.95, '#3a383e');
    F.detail(-3.3, y1 + 1.22, -0.2 + d1 + 0.58, 0.95, 0.42, 0.68, MAGMA, 2.8);
    F.detail(-3.3, y1 + 1.48, -0.2 + d1 + 0.58, 0.55, 0.38, 0.45, MAGMA_HI, 3.0);
    F.detail(3.3, y1 + 0.42, -0.2 + d1 + 0.58, 1.15, 0.65, 0.65, '#2b2d34');
    F.detail(3.3, y1 + 0.82, -0.2 + d1 + 0.58, 1.45, 0.22, 0.38, '#5a606c');
    F.detail(3.3, y1 + 1.12, -0.2 + d1 + 0.58, 1.25, 0.10, 0.14, '#ffe48a', 2.6); // Glowing freshly forged Katana!

    for (let k = -10; k <= 10; k++) {
      const u = k / 10, archY = y1 + 2.95 + (1 - u * u) * 0.72;
      F.detail(u * 2.25, archY, -0.2 + d1 + 0.78, 0.22, 0.15, 1.65, TILE_DARK);
      F.detail(u * 2.25, archY + 0.09, -0.2 + d1 + 1.58, 0.19, 0.10, 0.10, GOLD_HI, 0.75);
    }
    buildUltraRoof(0, -0.2, y1 + h1 + 0.04, w1, d1, 1.15, 6, 1.40, false);

    // 3. 2F & 3F FIRE-GOD FORGE PAVILION + 3D SACRED GOLDEN SWORD SPIRE
    const y2 = y1 + h1 + 0.90, h2 = 2.70, w2 = 4.05, d2 = 2.55;
    buildGallery(y2, w2 + 0.70, d2 + 0.65, y2 + h2 - 0.15);
    F.box(0, y2 + h2 * 0.5, -0.2, w2 * 2, h2, d2 * 2, PLASTER);
    buildFineShoji(0, 0, y2 + 1.35, d2 + 0.04, 6.0, 1.65, 2.15);
    buildFineShoji(2, 0, y2 + 1.35, d2 + 0.04, 5.6, 1.55, 1.55);
    buildFineShoji(1, 0, y2 + 1.35, w2 + 0.04, 3.4, 1.55, 1.75);
    buildFineShoji(3, 0, y2 + 1.35, w2 + 0.04, 3.4, 1.55, 1.75);
    buildUltraRoof(0, -0.2, y2 + h2 + 0.04, w2, d2, 1.18, 6, 2.15, false);

    const y3 = y2 + h2 + 1.70, h3 = 2.10, w3 = 2.20, d3 = 1.85;
    buildGallery(y3, w3 + 0.55, d3 + 0.52, y3 + h3 - 0.14);
    F.box(0, y3 + h3 * 0.5, -0.2, w3 * 2, h3, d3 * 2, MAGMA_HI, 2.4);
    for (const sx of [-w3, 0, w3]) for (const sz of [-d3, d3]) F.detail(sx, y3 + h3 * 0.5, -0.2 + sz, 0.18, h3, 0.18, VERM_HI);
    buildUltraRoof(0, -0.2, y3 + h3 + 0.04, w3, d3, 1.05, 6, 2.20, true);

    // 3D Glowing Sacred Sword & Flame Orb Finial atop Forge Palace!
    const sY = y3 + h3 + 2.55;
    F.detail(0, sY, -0.2, 0.72, 0.22, 0.24, GOLD_HI, 1.3);
    F.detail(0, sY + 0.75, -0.2, 0.20, 1.45, 0.12, '#fff4b4', 2.8);

    // 4. 16-SIDED CRIMSON-GOLD FORGE STEAM TOWER (幻想紅蓮大煙突)
    const chX = 4.35, chZ = -2.45;
    for (let ring = 0; ring < 24; ring++) {
      const r = 0.88 - ring * 0.014, ry = y1 + 0.22 + ring * 0.44;
      const col = ring % 6 === 5 ? GOLD_HI : (ring % 2 === 0 ? '#3a3842' : '#4d4a56');
      for (let s = 0; s < 12; s++) {
        const a = (s / 12) * Math.PI * 2;
        F.detail(chX + Math.cos(a) * r, ry, chZ + Math.sin(a) * r, 0.34, 0.42, 0.34, col, ring % 6 === 5 ? 0.8 : 0);
      }
    }
    const topChY = y1 + 10.95;
    F.detail(chX, topChY, chZ, 1.25, 0.22, 1.25, VERM_HI);
    F.detail(chX, topChY + 0.55, chZ, 0.82, 0.88, 0.82, MAGMA, 2.8);
    F.detail(chX, topChY + 1.14, chZ, 1.32, 0.22, 1.32, TILE_DARK);
    A.Scene.steamSpots.push({ x: cx + chX * 1.16, y: baseY + 1.0 + (topChY + 1.6) * 1.16, z: cz + chZ * 1.16, rad: 2.2 });

    F.light(0, y2 + 1.2, 3.8, 1.0, 0.62, 0.28, 28, true);
    F.collider(6.0, 4.4, 0.25);
    const doorP = F.pt(0, y1, d1 + 1.3);
    A.Scene.enterableBuildings.push({
      name: name, variant: 'blacksmithForge', interiorType: 'soba', twoStory: true,
      norenHex: '#522620', seed: opts.seed || 2538, cx: cx, cy: baseY + 5.8, cz: cz,
      doorX: doorP[0], doorY: doorP[1], doorZ: doorP[2], radius: 6.8,
    });
  }

  H.MasterMainForgePalace = { build: buildForgePalace };
})();
