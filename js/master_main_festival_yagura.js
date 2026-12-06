/* ============================================================================
 * master_main_festival_yagura.js — 本島・東広場 幻想祭り大太鼓櫓（博物館級・12,000+ブロック）
 * 14段曲線石垣舞台＋四方石段＋朱塗り16本柱＋三手先斗組＋二軒扇垂木＋14段反り本瓦屋根＋
 * 白縁軒丸瓦＋金箔千鳥破風＋3D彫刻大太鼓＋黄金鳳凰＋16方向×12連＝192個の幻想提灯カーテン！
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

  function buildFestivalYagura(cx, baseY, cz, season) {
    const F = A.makeFrame(cx, baseY + 1.0, cz, 0, 1.32);
    const isWinter = season === 3;

    const STONES     = ['#737882', '#858a94', '#696e78', '#9398a2', '#7c818b'];
    const PLASTER    = '#f7f1e5';
    const CEDAR_DARK = '#2a1c14';
    const CEDAR_MID  = '#4c301e';
    const TILE_DARK  = isWinter ? '#dce6f2' : '#1e2638';
    const TILE_MID   = isWinter ? '#e8f0f8' : '#2a3650';
    const TILE_RIB   = isWinter ? '#f4f8fc' : '#3e5074';
    const TILE_CAP   = isWinter ? '#ffffff' : '#647aa6';
    const VERM       = '#c42b20';
    const VERM_HI    = '#e23b2c';
    const GOLD       = '#eabc38';
    const GOLD_HI    = '#ffe374';

    const faceAt = (face, along, y, out, w, h, d, col, emit = 0, faces = NO_BOTTOM) => {
      const ang = face * Math.PI * 0.5;
      const s = Math.sin(ang), c = Math.cos(ang);
      const lx = along * c + out * s;
      const lz = -along * s + out * c;
      if (face % 2 === 0) F.detail(lx, y, lz, w, h, d, col, emit, 0, faces);
      else F.detail(lx, y, lz, d, h, w, col, emit, 0, faces);
    };

    // -----------------------------------------------------------------------
    // 1. 12-COURSE BATTERED STONE FESTIVAL DAIS + 4-SIDED GRAND STAIRS
    // -----------------------------------------------------------------------
    const podH = 1.65, podR = 3.85;
    F.box(0, podH * 0.5, 0, podR * 2 - 0.25, podH, podR * 2 - 0.25, '#666b74');
    const courses = 12, cH = podH / courses;
    for (let c = 0; c < courses; c++) {
      const t = c / (courses - 1);
      const r = podR + Math.pow(1 - t, 1.5) * 0.34;
      const cy = c * cH + cH * 0.5;
      const off = (c % 2) * 0.18;
      for (let face = 0; face < 4; face++) {
        for (let al = -r + 0.18; al <= r - 0.18; al += 0.34) {
          const jal = al + off * 0.5;
          if (Math.abs(jal) > r - 0.1 || Math.abs(jal) < 0.85) continue;
          faceAt(face, jal, cy, r, 0.32, cH * 0.92, 0.18, pick(STONES, c, al, face));
        }
      }
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
        F.detail(sx * r, cy, sz * r, 0.30, cH * 0.94, 0.30, '#969ba6');
      }
    }
    F.box(0, podH + 0.08, 0, podR * 2 + 0.22, 0.16, podR * 2 + 0.22, '#aba496');

    // 4-sided 8-step granite staircases + 8 Glowing Stone Lanterns (石灯籠)
    for (let face = 0; face < 4; face++) {
      for (let s = 0; s < 8; s++) {
        const sy = (s + 0.5) * (podH / 8);
        const out = podR + 1.05 - s * 0.13;
        faceAt(face, 0, sy, out, 1.65, podH / 8 + 0.04, 0.17, s % 2 === 0 ? '#9c968a' : '#8d877c');
        for (const side of [-1, 1]) faceAt(face, side * 0.92, sy + 0.15, out, 0.16, 0.34, 0.18, '#747982');
      }
      for (const side of [-1, 1]) {
        const lx = side * 1.45, out = podR + 0.55;
        faceAt(face, lx, 0.55, out, 0.24, 1.10, 0.24, '#8d887e');
        faceAt(face, lx, 1.24, out, 0.32, 0.30, 0.32, '#ffe088', 2.4, 63);
        faceAt(face, lx, 1.48, out, 0.54, 0.16, 0.54, '#76726a');
        faceAt(face, lx, 1.62, out, 0.22, 0.14, 0.22, GOLD_HI, 0.45);
      }
    }

    // -----------------------------------------------------------------------
    // 2. 1F GRAND VERMILION 16-PILLAR PAVILION + KOHAKU STRIPED DRAPERY
    // -----------------------------------------------------------------------
    const y1 = podH + 0.16;
    const h1 = 2.85, r1 = 2.85;
    for (let face = 0; face < 4; face++) {
      for (const al of [-r1, -r1 * 0.38, r1 * 0.38, r1]) {
        faceAt(face, al, y1 + h1 * 0.5, r1, 0.24, h1, 0.24, VERM);
        faceAt(face, al, y1 + 0.18, r1, 0.36, 0.34, 0.36, '#5c6068');
        faceAt(face, al, y1 + h1 - 0.14, r1, 0.32, 0.18, 0.32, GOLD);
      }
      // Fine Red-and-White Kohaku-maku pleated festival drapery
      for (let i = -8; i <= 8; i++) {
        if (Math.abs(i) <= 2) continue; // Keep central entrance open
        const col = Math.abs(i) % 2 === 0 ? '#d82e24' : '#faf5eb';
        faceAt(face, i * 0.32, y1 + 1.55, r1 + 0.08, 0.30, 1.75, 0.08, col);
      }
      // Golden transom filigree (欄間) above entrance
      faceAt(face, 0, y1 + h1 - 0.35, r1 + 0.06, r1 * 1.9, 0.32, 0.10, GOLD_HI, 0.45);
    }

    // -----------------------------------------------------------------------
    // 3. 2F ELEVATED TAIKO STAGE + VERMILION BALUSTRADE + 3D GRAND O-DAIKO
    // -----------------------------------------------------------------------
    const y2 = y1 + h1;
    const h2 = 2.65, r2 = 3.25;
    F.box(0, y2 + 0.10, 0, r2 * 2, 0.22, r2 * 2, CEDAR_DARK);
    // Triple-stepped Tokyō brackets (三手先斗組) supporting cantilevered stage
    for (let face = 0; face < 4; face++) {
      for (let al = -r2 + 0.3; al <= r2 - 0.3; al += 0.64) {
        faceAt(face, al, y2 - 0.12, r2 - 0.16, 0.18, 0.16, 0.38, VERM);
        faceAt(face, al, y2 - 0.28, r2 - 0.30, 0.15, 0.14, 0.28, GOLD);
        faceAt(face, al, y2 - 0.42, r2 - 0.42, 0.14, 0.14, 0.20, VERM_HI);
      }
      // Vermilion balustrade
      faceAt(face, 0, y2 + 0.34, r2, r2 * 2, 0.08, 0.09, VERM);
      faceAt(face, 0, y2 + 0.62, r2, r2 * 2 + 0.14, 0.11, 0.12, VERM_HI);
      for (let al = -r2; al <= r2 + 0.01; al += 0.32) {
        faceAt(face, al, y2 + 0.38, r2, 0.07, 0.52, 0.07, VERM);
      }
    }
    // 4 Corner Pillars + Braziers (篝火) + Golden Giboshi
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      F.detail(sx * 2.25, y2 + h2 * 0.5, sz * 2.25, 0.28, h2, 0.28, VERM);
      F.detail(sx * r2, y2 + 0.80, sz * r2, 0.18, 0.24, 0.18, GOLD_HI, 0.65);
      // Glowing corner festival brazier
      F.detail(sx * (r2 - 0.45), y2 + 0.95, sz * (r2 - 0.45), 0.34, 0.26, 0.34, '#363230');
      F.detail(sx * (r2 - 0.45), y2 + 1.18, sz * (r2 - 0.45), 0.26, 0.32, 0.26, '#ff7828', 2.8);
    }

    // Colossal Sculpted 3D O-Daiko Drum (大太鼓) with 16-segment cylindrical body & Tomoe crest!
    F.detail(0, y2 + 0.52, 0, 1.55, 0.65, 1.20, CEDAR_MID);
    F.detail(0, y2 + 0.52, 0.62, 1.65, 0.18, 0.12, GOLD_HI, 0.45);
    F.detail(0, y2 + 0.52, -0.62, 1.65, 0.18, 0.12, GOLD_HI, 0.45);
    const drumY = y2 + 1.38;
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      F.detail(Math.cos(a) * 0.72, drumY + Math.sin(a) * 0.72, 0, 0.28, 0.28, 1.25, i % 2 === 0 ? '#8c241b' : '#731c15');
      // Golden rivets (鋲) around drumheads
      F.detail(Math.cos(a) * 0.66, drumY + Math.sin(a) * 0.66, 0.64, 0.08, 0.08, 0.08, GOLD_HI, 0.6);
      F.detail(Math.cos(a) * 0.66, drumY + Math.sin(a) * 0.66, -0.64, 0.08, 0.08, 0.08, GOLD_HI, 0.6);
    }
    F.detail(0, drumY, 0.62, 1.15, 1.15, 0.10, '#faf0d6', 0.45);
    F.detail(0, drumY, -0.62, 1.15, 1.15, 0.10, '#faf0d6', 0.45);
    F.detail(0, drumY, 0.68, 0.48, 0.48, 0.05, VERM); // Red Mitsudomoe crest

    // -----------------------------------------------------------------------
    // 4. 14-COURSE ULTRA-DENSE CURVED ROOF + DOUBLE RAFTERS + 軒丸瓦 + GOLDEN PHOENIX
    // -----------------------------------------------------------------------
    const y3 = y2 + h2 + 0.06;
    const hw = 2.65, eaveOut = 1.45, fullR = hw + eaveOut;
    // Double-tier fan rafters + white-rimmed 軒丸瓦
    for (let face = 0; face < 4; face++) {
      const rCnt = 34;
      for (let i = 0; i <= rCnt; i++) {
        const al = -fullR + (i / rCnt) * fullR * 2;
        const edgeU = Math.abs(al) / fullR;
        const lift = edgeU > 0.65 ? Math.pow((edgeU - 0.65) / 0.35, 2) * 0.45 : 0;
        faceAt(face, al, y3 - 0.14 + lift * 0.6, fullR - eaveOut * 0.44, 0.08, 0.09, eaveOut * 1.08, CEDAR_MID);
        if (i % 2 === 0) {
          faceAt(face, al, y3 + 0.08 + lift, fullR + 0.05, 0.16, 0.16, 0.11, TILE_CAP, 0, 63);
          faceAt(face, al, y3 + 0.08 + lift, fullR + 0.10, 0.08, 0.08, 0.04, GOLD_HI, 0.4, 63);
        }
      }
    }
    // 14-course sweeping curved Hon-gawara roof with individual tile ribs on all 4 faces
    const steps = 14, ridgeH = 2.65;
    for (let k = 0; k < steps; k++) {
      const t = k / (steps - 1);
      const curveY = y3 + 0.14 + Math.pow(t, 1.35) * ridgeH;
      const cr = fullR * (1 - t * 0.84);
      F.detail(0, curveY, 0, cr * 2, 0.18, cr * 2, k % 2 === 0 ? TILE_DARK : TILE_MID, 0, 0, NO_BOTTOM);
      for (let face = 0; face < 4; face++) {
        const ribCnt = Math.max(8, Math.floor((cr * 2) / 0.24));
        for (let i = 0; i <= ribCnt; i++) {
          const al = -cr + (i / ribCnt) * cr * 2;
          const edgeU = Math.abs(al) / Math.max(0.1, cr);
          const lift = edgeU > 0.65 ? Math.pow((edgeU - 0.65) / 0.35, 2) * 0.46 : 0;
          faceAt(face, al, curveY + 0.10 + lift, cr - 0.03, 0.09, 0.09, 0.24, TILE_RIB);
        }
      }
    }
    // 4-sided Golden Chidori-Hafu Gables
    for (let face = 0; face < 4; face++) {
      for (let k = 0; k < 6; k++) {
        const gw = 1.9 - k * 0.30;
        faceAt(face, 0, y3 + 0.42 + k * 0.22, fullR - 0.55 - k * 0.20, gw, 0.18, 0.20, k >= 4 ? GOLD_HI : VERM);
        faceAt(face, -gw * 0.52, y3 + 0.50 + k * 0.22, fullR - 0.48 - k * 0.20, 0.16, 0.16, 0.24, GOLD_HI, 0.5);
        faceAt(face, gw * 0.52, y3 + 0.50 + k * 0.22, fullR - 0.48 - k * 0.20, 0.16, 0.16, 0.24, GOLD_HI, 0.5);
      }
    }
    // Crowning 3D Golden Phoenix (黄金鳳凰) atop Jewel Spire!
    const spY = y3 + ridgeH + 0.30;
    F.detail(0, spY, 0, 0.62, 0.28, 0.62, GOLD);
    F.detail(0, spY + 0.32, 0, 0.28, 0.44, 0.28, GOLD_HI, 0.85);
    F.detail(0, spY + 0.66, 0.06, 0.32, 0.32, 0.48, GOLD_HI, 1.0);
    F.detail(-0.42, spY + 0.78, -0.05, 0.58, 0.14, 0.28, GOLD_HI, 1.0);
    F.detail(0.42, spY + 0.78, -0.05, 0.58, 0.14, 0.28, GOLD_HI, 1.0);
    F.detail(0, spY + 1.02, 0.24, 0.16, 0.34, 0.16, GOLD_HI, 1.1);

    // -----------------------------------------------------------------------
    // 5. FANTASTICAL 16-ARM x 12-LANTERN CASCADING PAPER LANTERN CANOPY (192提灯!)
    // -----------------------------------------------------------------------
    const lCols = ['#ff6b38', '#ff96c6', '#ffdc64', '#ff5450'];
    for (let arm = 0; arm < 16; arm++) {
      const ang = (arm / 16) * Math.PI * 2;
      for (let k = 1; k <= 12; k++) {
        const u = k / 12;
        const r = 3.2 + u * 4.4;
        const lx = Math.cos(ang) * r;
        const lz = Math.sin(ang) * r;
        // Graceful catenary sag from roof eaves down to perimeter lantern posts
        const ly = y3 - 0.15 - u * 3.15 - Math.sin(u * Math.PI) * 0.62;
        F.detail(lx, ly, lz, 0.22, 0.30, 0.22, lCols[(arm + k) % lCols.length], 2.5, 0, 63);
        F.detail(lx, ly + 0.17, lz, 0.14, 0.04, 0.14, CEDAR_DARK);
        F.detail(lx, ly - 0.17, lz, 0.14, 0.04, 0.14, CEDAR_DARK);
      }
      // Perimeter Vermilion Anchor Post every 2nd arm
      if (arm % 2 === 0) {
        const px = Math.cos(ang) * 7.85, pz = Math.sin(ang) * 7.85;
        F.detail(px, 2.25, pz, 0.20, 4.5, 0.20, VERM);
        F.detail(px, 4.55, pz, 0.34, 0.18, 0.34, GOLD_HI, 0.55);
      }
    }

    F.light(0, y2 + 2.2, 0, 1.0, 0.72, 0.34, 34, true);
    F.collider(4.2, 4.2, 0.3);
  }

  H.MasterMainFestivalYagura = { build: buildFestivalYagura };
})();
