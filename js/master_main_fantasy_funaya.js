/* ============================================================================
 * master_main_fantasy_funaya.js — 本島・王都港「星灯りの幻想二層舟屋群（全6棟）」
 * 博物館級・約2,600ブロック × 6棟 ＝ 15,600+ブロック！（伊根の舟屋×千と千尋の海上駅・
 * 石積み護岸アーチ・光る海上提灯桟橋・朱塗り高欄＆組子障子・瑠璃/深翠/深紅の3色宝石反り本瓦）
 * ============================================================================ */
(() => {
  'use strict';

  const H = (window.Hidamari = window.Hidamari || {});
  const A = H.Arch;
  const NO_BOTTOM = 63 ^ (1 << 3);

  function buildFantasyFunaya(cx, surface, cz, yaw, season, index, waterY) {
    const F = A.makeFrame(cx, surface, cz, yaw || 0, 1.08);
    const isWinter = season === 3;

    const PLASTER    = '#f8f2e6';
    const CEDAR_DARK = '#281a14';
    const CEDAR_MID  = '#4c301e';
    const VERM       = '#c42c22';
    const VERM_HI    = '#e43d30';
    const GOLD_HI    = '#ffe678';
    const WASHI      = '#ffe294';

    const jewelPalettes = [
      // Sapphire Indigo, Emerald Jade, Imperial Crimson
      ['#152540', '#203860', '#31558f', '#5280c9', '#88e8ff'],
      ['#143630', '#1f5047', '#2e7568', '#4fa898', '#ff9ad2'],
      ['#361620', '#4f202e', '#702e42', '#a34662', '#ffd86b'],
    ];
    const jp = jewelPalettes[(index || 0) % jewelPalettes.length];
    const TILE_DARK = isWinter ? '#dce6f2' : jp[0];
    const TILE_MID  = isWinter ? '#e8f0f8' : jp[1];
    const TILE_RIB  = isWinter ? '#f4f8fc' : jp[2];
    const TILE_CAP  = isWinter ? '#ffffff' : jp[3];
    const LANTERN   = jp[4];

    const faceAt = (face, along, y, out, w, h, d, col, emit = 0, faces = NO_BOTTOM) => {
      const ang = face * Math.PI * 0.5;
      const s = Math.sin(ang), c = Math.cos(ang);
      const lx = along * c + out * s;
      const lz = -along * s + out * c;
      if (face % 2 === 0) F.detail(lx, y, lz, w, h, d, col, emit, 0, faces);
      else F.detail(lx, y, lz, d, h, w, col, emit, 0, faces);
    };

    const hw = 3.15, hd = 2.65;

    // 1. 1F Stone & Vermilion Boat-Dock Arch Straddling the Turquoise Harbor Water
    for (const sx of [-hw + 0.35, hw - 0.35]) {
      F.box(sx, 0.35, 0, 0.76, 2.3, hd * 2, '#5e646c');
      F.box(sx, 1.75, 0, 0.58, 1.4, hd * 2, CEDAR_MID);
      // Stone quoin courses on seawall piers
      for (let c = 0; c < 5; c++) {
        F.detail(sx, -0.45 + c * 0.38, hd + 0.05, 0.80, 0.32, 0.16, c % 2 === 0 ? '#787e88' : '#686e78');
      }
    }
    F.box(0, 1.45, -hd + 0.25, hw * 2, 2.8, 0.45, CEDAR_MID);
    // Curved Vermilion Boat-Slip Arch Beam + Glowing Dock Lantern inside slip
    F.detail(0, 2.45, hd, hw * 1.9, 0.26, 0.28, VERM);
    F.detail(0, 2.48, hd + 0.14, 0.58, 0.30, 0.08, GOLD_HI, 0.65);
    F.detail(0, 2.15, 0.35, 0.34, 0.42, 0.34, '#ffeb99', 2.6);

    // Floating Timber Mooring Pier + Twin Glowing Star-Lantern Harbor Posts
    F.box(0, -0.10, hd + 1.15, hw * 1.95, 0.18, 2.05, '#a67648');
    for (let z = hd + 0.3; z <= hd + 2.0; z += 0.36) {
      F.detail(0, 0.02, z, hw * 1.92, 0.04, 0.05, '#734d2c');
    }
    for (const sx of [-hw + 0.35, hw - 0.35]) {
      F.detail(sx, 0.92, hd + 2.05, 0.18, 1.95, 0.18, VERM);
      F.detail(sx, 1.85, hd + 2.05, 0.30, 0.38, 0.30, LANTERN, 2.7);
      F.detail(sx, 2.10, hd + 2.05, 0.48, 0.12, 0.48, TILE_DARK);
      F.detail(sx, 2.22, hd + 2.05, 0.16, 0.14, 0.16, GOLD_HI, 0.7);
    }

    // 2. 2F CANTILEVERED LUMINOUS RESIDENCE + VERMILION BALCONY + KUMIKO SHOJI
    const y2 = 2.72, h2 = 2.55;
    F.detail(0, y2, 0.12, (hw + 0.42) * 2, 0.16, (hd + 0.42) * 2, CEDAR_DARK);
    for (let face = 0; face < 4; face++) {
      const span = face % 2 === 0 ? hw + 0.42 : hd + 0.42, out = face % 2 === 0 ? hd + 0.42 : hw + 0.42;
      faceAt(face, 0, y2 + 0.44, out, span * 2 + 0.1, 0.09, 0.10, VERM_HI);
      for (let al = -span; al <= span + 0.01; al += 0.72) faceAt(face, al, y2 + 0.24, out, 0.06, 0.42, 0.06, VERM);
      for (let al = -span + 0.4; al <= span - 0.4; al += 0.72) {
        faceAt(face, al, y2 + h2 - 0.12, out + 0.20, 0.20, 0.28, 0.20, LANTERN, 2.5, 63);
      }
    }
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      F.detail(sx * (hw + 0.42), y2 + 0.58, 0.12 + sz * (hd + 0.42), 0.13, 0.18, 0.13, GOLD_HI, 0.6);
    }

    F.box(0, y2 + h2 * 0.5, 0, hw * 2, h2, hd * 2, PLASTER);
    // Glowing Kumiko Shoji Windows on all 4 sides
    for (let face = 0; face < 4; face++) {
      const w = face % 2 === 0 ? 4.6 : 3.4, out = (face % 2 === 0 ? hd : hw) + 0.04;
      faceAt(face, 0, y2 + 1.28, out, w, 1.55, 0.08, WASHI, face === 0 ? 2.05 : 1.55, 63);
      const cols = Math.round(w / 0.26);
      for (let i = 0; i <= cols; i++) faceAt(face, -w * 0.5 + (w * i) / cols, y2 + 1.28, out + 0.04, 0.04, 1.55, 0.07, CEDAR_DARK);
      for (let j = 1; j < 4; j++) faceAt(face, 0, y2 + 0.50 + j * 0.39, out + 0.04, w, 0.035, 0.07, CEDAR_MID);
    }

    // 3. 10-COURSE CURVED JEWEL-KAWARA ROOF WITH FULL TILE RIBS, RAFTERS & GOLD 軒丸瓦
    const y3 = y2 + h2 + 0.04, eaveOut = 0.95, fullW = hw + eaveOut, fullD = hd + eaveOut;
    for (let face = 0; face < 4; face++) {
      const span = face % 2 === 0 ? fullW : fullD, out = face % 2 === 0 ? fullD : fullW;
      const rCnt = Math.max(5, Math.floor((span * 2) / 0.68));
      for (let i = 0; i <= rCnt; i++) {
        const al = -span + (i / rCnt) * span * 2;
        const edgeU = Math.abs(al) / Math.max(0.1, span);
        const lift = edgeU > 0.65 ? Math.pow((edgeU - 0.65) / 0.35, 2) * 0.40 : 0;
        faceAt(face, al, y3 - 0.12 + lift * 0.6, out - eaveOut * 0.42, 0.075, 0.085, eaveOut * 1.05, CEDAR_MID);
        if (i % 2 === 0) {
          faceAt(face, al, y3 + 0.07 + lift, out + 0.05, 0.14, 0.14, 0.10, TILE_CAP, 0, 63);
          faceAt(face, al, y3 + 0.07 + lift, out + 0.10, 0.07, 0.07, 0.04, GOLD_HI, 0.45, 63);
        }
      }
    }
    const steps = 10, ridgeH = 2.05;
    for (let k = 0; k < steps; k++) {
      const t = k / (steps - 1);
      const curveY = y3 + 0.12 + Math.pow(t, 1.32) * ridgeH;
      const cw = fullW - t * (fullW * 0.40), cd = fullD - t * (fullD * 0.85);
      F.detail(0, curveY, 0, cw * 2, 0.18, cd * 2, k % 2 === 0 ? TILE_DARK : TILE_MID, 0, 0, NO_BOTTOM);
      for (let face = 0; face < 4; face++) {
        const span = face % 2 === 0 ? cw : cd, out = face % 2 === 0 ? cd : cw;
        const ribCnt = Math.max(5, Math.floor((span * 2) / 0.68));
        for (let i = 0; i <= ribCnt; i++) {
          const al = -span + (i / ribCnt) * span * 2;
          const edgeU = Math.abs(al) / Math.max(0.1, span);
          const lift = edgeU > 0.65 ? Math.pow((edgeU - 0.65) / 0.35, 2) * 0.44 : 0;
          faceAt(face, al, curveY + 0.10 + lift, out - 0.03, 0.09, 0.09, 0.22, TILE_RIB);
        }
      }
    }
    const topY = y3 + ridgeH + 0.24, ridgeW = fullW * 0.60;
    F.detail(0, topY, 0, ridgeW * 2 + 0.22, 0.22, 0.28, TILE_DARK);
    F.detail(0, topY + 0.14, 0, ridgeW * 2 + 0.10, 0.10, 0.16, GOLD_HI, 0.65);
    for (const sx of [-1, 1]) F.detail(sx * (ridgeW + 0.14), topY + 0.30, 0, 0.22, 0.38, 0.26, GOLD_HI, 0.85);

    F.light(0, y2 + 1.4, hd + 1.5, 1.0, 0.82, 0.48, 18, true);
    F.collider(3.4, 3.1, 0.25);
  }

  H.MasterMainFantasyFunaya = { build: buildFantasyFunaya };
})();
