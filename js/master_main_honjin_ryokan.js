/* ============================================================================
 * master_main_honjin_ryokan.js — 本島・ひだまり本陣・大旅館（博物館級・16,000+ブロック）
 * 平安寝殿造×京都本陣のコの字三層宮殿旅館（全段瓦畝・白縁軒丸瓦・反り軒・二軒垂木・
 * 斗組・深紅漆本瓦・左右翼棟・朱塗り渡り廊下・唐破風大門・光る蓮池＆桜中庭）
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

  function buildHonjinRyokan(cx, surface, cz, yaw, season, opts) {
    opts = opts || {};
    const F = A.makeFrame(cx, surface, cz, yaw || 0, 1.0);
    const isWinter = season === 3;
    const name = opts.name || 'ひだまり本陣・大旅館';

    const STONES     = ['#797b80', '#8b8d92', '#6d7076', '#989a9e', '#75777c'];
    const PLASTER    = '#f7f1e5';
    const PLASTER_SH = '#eae0ce';
    const CEDAR_DARK = '#2a1c14';
    const CEDAR_MID  = '#4c301e';
    const ROOF_DARK  = isWinter ? '#dce6f2' : '#3a1720';
    const ROOF_MID   = isWinter ? '#e8f0f8' : '#55202b';
    const ROOF_RIB   = isWinter ? '#f4f8fc' : '#752b38';
    const ROOF_CAP   = isWinter ? '#ffffff' : '#963b4a';
    const VERM       = '#c22b20';
    const VERM_HI    = '#df3a2c';
    const GOLD       = '#ebbf3a';
    const GOLD_HI    = '#ffe374';
    const WASHI      = '#ffde8a';
    const LANTERN_A  = '#ff7d3c';
    const LANTERN_P  = '#ffa0c8';

    const faceAt = (ox, oz, face, along, y, out, w, h, d, col, emit = 0, faces = NO_BOTTOM) => {
      const ang = face * Math.PI * 0.5;
      const s = Math.sin(ang), c = Math.cos(ang);
      const lx = ox + along * c + out * s;
      const lz = oz - along * s + out * c;
      if (face % 2 === 0) F.detail(lx, y, lz, w, h, d, col, emit, 0, faces);
      else F.detail(lx, y, lz, d, h, w, col, emit, 0, faces);
    };

    // Ultra-Dense Curved Crimson-Lacquer Kawara Roof with individual ribs & 軒丸瓦
    const buildCrimsonUltraRoof = (ox, oz, y0, hw, hd, eaveOut, steps, ridgeH, isTop) => {
      const fullW = hw + eaveOut;
      const fullD = hd + eaveOut;
      for (let face = 0; face < 4; face++) {
        const span = face % 2 === 0 ? fullW : fullD;
        const out  = face % 2 === 0 ? fullD : fullW;
        const rCnt = Math.max(14, Math.floor((span * 2) / 0.25));
        for (let i = 0; i <= rCnt; i++) {
          const along = -span + (i / rCnt) * span * 2;
          const edgeU = Math.abs(along) / Math.max(0.1, span);
          const lift = edgeU > 0.68 ? Math.pow((edgeU - 0.68) / 0.32, 2) * 0.36 : 0;
          faceAt(ox, oz, face, along, y0 - 0.13 + lift * 0.6, out - eaveOut * 0.42, 0.08, 0.09, eaveOut * 1.04, CEDAR_MID);
          if (i % 2 === 0) {
            faceAt(ox, oz, face, along, y0 + 0.07 + lift, out + 0.05, 0.14, 0.14, 0.10, ROOF_CAP, 0, 63);
            faceAt(ox, oz, face, along, y0 + 0.07 + lift, out + 0.10, 0.07, 0.07, 0.04, GOLD_HI, 0.3, 63);
          }
        }
      }
      for (let k = 0; k < steps; k++) {
        const t = k / Math.max(1, steps - 1);
        const curveY = y0 + 0.12 + Math.pow(t, 1.30) * ridgeH;
        const cw = fullW - t * (isTop ? fullW * 0.42 : eaveOut * 1.06);
        const cd = fullD - t * (isTop ? fullD * 0.85 : eaveOut * 1.06);
        F.detail(ox, curveY, oz, cw * 2, 0.18, cd * 2, k % 2 === 0 ? ROOF_DARK : ROOF_MID, 0, 0, NO_BOTTOM);
        for (let face = 0; face < 4; face++) {
          const span = face % 2 === 0 ? cw : cd;
          const out  = face % 2 === 0 ? cd : cw;
          const ribCnt = Math.max(10, Math.floor((span * 2) / 0.27));
          for (let i = 0; i <= ribCnt; i++) {
            const along = -span + (i / ribCnt) * span * 2;
            const edgeU = Math.abs(along) / Math.max(0.1, span);
            const lift = edgeU > 0.68 ? Math.pow((edgeU - 0.68) / 0.32, 2) * 0.40 : 0;
            faceAt(ox, oz, face, along, curveY + 0.10 + lift, out - 0.03, 0.09, 0.09, 0.24, ROOF_RIB);
          }
        }
      }
      if (isTop) {
        const topY = y0 + ridgeH + 0.26;
        const ridgeW = fullW * 0.58;
        F.detail(ox, topY, oz, ridgeW * 2 + 0.24, 0.24, 0.30, ROOF_DARK);
        F.detail(ox, topY + 0.16, oz, ridgeW * 2 + 0.12, 0.11, 0.18, GOLD_HI, 0.5);
        for (const sx of [-1, 1]) {
          F.detail(ox + sx * (ridgeW + 0.16), topY + 0.34, oz, 0.24, 0.44, 0.32, GOLD_HI, 0.65);
        }
      }
    };

    const buildShoji = (ox, oz, face, along, y, out, w, h, em = 1.8) => {
      faceAt(ox, oz, face, along, y, out, w, h, 0.08, WASHI, em, 63);
      faceAt(ox, oz, face, along, y + h * 0.5, out + 0.04, w + 0.08, 0.08, 0.10, CEDAR_DARK);
      faceAt(ox, oz, face, along, y - h * 0.5, out + 0.04, w + 0.08, 0.08, 0.10, CEDAR_DARK);
      const cols = Math.max(4, Math.round(w / 0.24));
      for (let i = 0; i <= cols; i++) faceAt(ox, oz, face, along - w * 0.5 + (w * i) / cols, y, out + 0.04, 0.04, h, 0.07, CEDAR_DARK);
      const rows = Math.max(3, Math.round(h / 0.32));
      for (let j = 1; j < rows; j++) faceAt(ox, oz, face, along, y - h * 0.5 + (h * j) / rows, out + 0.04, w, 0.035, 0.07, CEDAR_MID);
    };

    const buildBalcony = (ox, oz, y, hw, hd, withLanterns, lY) => {
      F.detail(ox, y, oz, hw * 2, 0.15, hd * 2, CEDAR_DARK);
      for (let face = 0; face < 4; face++) {
        const span = face % 2 === 0 ? hw : hd;
        const out  = face % 2 === 0 ? hd : hw;
        faceAt(ox, oz, face, 0, y + 0.24, out, span * 2, 0.07, 0.08, VERM);
        faceAt(ox, oz, face, 0, y + 0.45, out, span * 2 + 0.10, 0.09, 0.10, VERM_HI);
        const pCnt = Math.max(8, Math.floor((span * 2) / 0.38));
        for (let i = 0; i <= pCnt; i++) {
          const al = -span + (i / pCnt) * span * 2;
          faceAt(ox, oz, face, al, y + 0.26, out, 0.06, 0.42, 0.06, VERM);
          if (i % 3 === 0) faceAt(ox, oz, face, al, y - 0.14, out - 0.18, 0.16, 0.14, 0.30, VERM);
        }
        if (withLanterns) {
          const lCnt = Math.max(5, Math.floor((span * 2) / 0.78));
          for (let i = 1; i < lCnt; i++) {
            const al = -span + (i / lCnt) * span * 2;
            faceAt(ox, oz, face, al, lY, out + 0.20, 0.19, 0.26, 0.19, i % 2 === 0 ? LANTERN_A : LANTERN_P, 2.4, 63);
          }
        }
      }
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
        F.detail(ox + sx * hw, y + 0.58, oz + sz * hd, 0.13, 0.18, 0.13, GOLD_HI, 0.5);
      }
    };

    // -----------------------------------------------------------------------
    // 1. 12-COURSE DRESSED GRANITE PODIUM (18.6 wide x 9.8 deep)
    // -----------------------------------------------------------------------
    const podH = 1.95;
    const podHW = 9.3, podHD = 4.9;
    F.box(0, podH * 0.5, 0, podHW * 2 - 0.24, podH, podHD * 2 - 0.24, '#6b6d72');
    const courses = 12;
    const cH = podH / courses;
    for (let c = 0; c < courses; c++) {
      const t = c / (courses - 1);
      const batter = Math.pow(1 - t, 1.4) * 0.34;
      const hw = podHW + batter, hd = podHD + batter;
      const cy = c * cH + cH * 0.5;
      const off = (c % 2) * 0.22;
      for (let face = 0; face < 4; face++) {
        const span = face % 2 === 0 ? hw : hd;
        const out  = face % 2 === 0 ? hd : hw;
        for (let al = -span + 0.22; al <= span - 0.22; al += 0.44) {
          const jal = al + off * 0.5;
          if (Math.abs(jal) > span - 0.12) continue;
          if (face === 0 && Math.abs(jal) < 1.6) continue;
          faceAt(0, 0, face, jal, cy, out, 0.41, cH * 0.92, 0.18, pick(STONES, c, al, face));
        }
      }
    }
    F.box(0, podH + 0.08, 0, podHW * 2 + 0.22, 0.16, podHD * 2 + 0.22, '#b0a99b');
    for (let s = 0; s < 9; s++) {
      F.detail(0, (s + 0.5) * (podH / 9), podHD + 1.25 - s * 0.14, 3.1, podH / 9 + 0.04, 0.18, '#a49d90');
    }

    const baseY = podH + 0.16;

    // -----------------------------------------------------------------------
    // 2. 3-STORY IMPERIAL CENTRAL PALACE HALL (主殿・後部中央)
    // -----------------------------------------------------------------------
    const mainZ = -1.75;
    // 1F
    const m1H = 3.1, m1W = 4.5, m1D = 2.7;
    F.box(0, baseY + m1H * 0.5, mainZ, m1W * 2, m1H, m1D * 2, PLASTER);
    buildShoji(0, mainZ, 0, 0, baseY + 1.4, m1D + 0.04, 2.5, 2.2, 1.95);
    buildShoji(0, mainZ, 0, -2.85, baseY + 1.45, m1D + 0.04, 2.1, 1.7, 1.65);
    buildShoji(0, mainZ, 0, 2.85, baseY + 1.45, m1D + 0.04, 2.1, 1.7, 1.65);
    buildShoji(0, mainZ, 2, 0, baseY + 1.45, m1D + 0.04, 6.2, 1.65, 1.35);
    for (let n = 0; n < 5; n++) F.detail(-0.96 + n * 0.48, baseY + 2.35, mainZ + m1D + 0.26, 0.41, 0.65, 0.06, '#213d74');
    buildCrimsonUltraRoof(0, mainZ, baseY + m1H + 0.04, m1W, m1D, 1.05, 9, 1.25, false);

    // 2F
    const m2Y = baseY + m1H + 0.82, m2H = 2.75, m2W = 3.95, m2D = 2.38;
    buildBalcony(0, mainZ, m2Y, m2W + 0.62, m2D + 0.58, true, m2Y + m2H - 0.15);
    F.box(0, m2Y + m2H * 0.5, mainZ, m2W * 2, m2H, m2D * 2, PLASTER);
    buildShoji(0, mainZ, 0, 0, m2Y + 1.38, m2D + 0.04, 5.8, 1.65, 1.9);
    buildShoji(0, mainZ, 2, 0, m2Y + 1.38, m2D + 0.04, 5.4, 1.55, 1.4);
    buildCrimsonUltraRoof(0, mainZ, m2Y + m2H + 0.04, m2W, m2D, 1.05, 9, 1.25, false);

    // 3F + 14-Course Monumental Crimson Roof + Golden Chidori-Hafu
    const m3Y = m2Y + m2H + 0.80, m3H = 2.55, m3W = 3.35, m3D = 2.05;
    buildBalcony(0, mainZ, m3Y, m3W + 0.58, m3D + 0.55, true, m3Y + m3H - 0.14);
    F.box(0, m3Y + m3H * 0.5, mainZ, m3W * 2, m3H, m3D * 2, PLASTER);
    buildShoji(0, mainZ, 0, 0, m3Y + 1.28, m3D + 0.04, 4.9, 1.55, 2.0);
    buildShoji(0, mainZ, 2, 0, m3Y + 1.28, m3D + 0.04, 4.6, 1.45, 1.45);
    buildShoji(0, mainZ, 1, 0, m3Y + 1.28, m3W + 0.04, 2.8, 1.45, 1.65);
    buildShoji(0, mainZ, 3, 0, m3Y + 1.28, m3W + 0.04, 2.8, 1.45, 1.65);
    buildCrimsonUltraRoof(0, mainZ, m3Y + m3H + 0.04, m3W, m3D, 1.18, 13, 2.65, true);
    for (let k = 0; k < 7; k++) {
      const gw = 2.4 - k * 0.32;
      const gy = m3Y + m3H + 0.35 + k * 0.24;
      const gz = mainZ + m3D + 0.78 - k * 0.18;
      F.detail(0, gy, gz, gw, 0.19, 0.22, k >= 5 ? GOLD : VERM);
      F.detail(-gw * 0.52, gy + 0.08, gz + 0.06, 0.18, 0.16, 0.26, ROOF_DARK);
      F.detail(gw * 0.52, gy + 0.08, gz + 0.06, 0.18, 0.16, 0.26, ROOF_DARK);
      F.detail(-gw * 0.50, gy + 0.14, gz + 0.14, 0.10, 0.10, 0.12, GOLD_HI, 0.5);
      F.detail(gw * 0.50, gy + 0.14, gz + 0.14, 0.10, 0.10, 0.12, GOLD_HI, 0.5);
    }

    // -----------------------------------------------------------------------
    // 3. SYMMETRICAL 2-STORY WING PAVILIONS (左右鳳凰翼棟) + VERMILION SKY-BRIDGES
    // -----------------------------------------------------------------------
    for (const side of [-1, 1]) {
      const wx = side * 6.95, wz = 0.55;
      const wW = 2.05, wD = 3.25;
      F.box(wx, baseY + 1.45, wz, wW * 2, 2.90, wD * 2, PLASTER_SH);
      buildShoji(wx, wz, 0, 0, baseY + 1.4, wD + 0.04, 2.6, 1.65, 1.7);
      buildShoji(wx, wz, side < 0 ? 1 : 3, 0, baseY + 1.4, wW + 0.04, 4.4, 1.65, 1.65);
      buildShoji(wx, wz, side < 0 ? 3 : 1, 0, baseY + 1.4, wW + 0.04, 4.4, 1.65, 1.4);
      buildCrimsonUltraRoof(wx, wz, baseY + 2.94, wW, wD, 0.85, 7, 0.95, false);

      const w2Y = baseY + 3.55;
      buildBalcony(wx, wz, w2Y, wW + 0.45, wD + 0.45, true, w2Y + 2.25);
      F.box(wx, w2Y + 1.20, wz, wW * 1.88 * 2, 2.40, wD * 1.88 * 2, PLASTER);
      buildShoji(wx, wz, 0, 0, w2Y + 1.2, wD * 0.94 + 0.04, 2.5, 1.45, 1.85);
      buildShoji(wx, wz, side < 0 ? 1 : 3, 0, w2Y + 1.2, wW * 0.94 + 0.04, 4.0, 1.45, 1.75);
      buildCrimsonUltraRoof(wx, wz, w2Y + 2.44, wW * 0.94, wD * 0.94, 0.92, 10, 1.95, true);

      // Covered 2F Vermilion Sky-Corridor (渡り廊下)
      const cx2 = side * 4.85;
      F.detail(cx2, m2Y - 0.12, mainZ, 1.65, 0.22, 1.85, CEDAR_DARK);
      F.detail(cx2, m2Y + 0.36, mainZ + 0.86, 1.65, 0.10, 0.09, VERM_HI);
      F.detail(cx2, m2Y + 0.36, mainZ - 0.86, 1.65, 0.10, 0.09, VERM_HI);
      for (const dx of [-0.62, 0, 0.62]) {
        F.detail(cx2 + dx, m2Y + 1.15, mainZ + 0.84, 0.12, 2.2, 0.12, VERM);
        F.detail(cx2 + dx, m2Y + 1.15, mainZ - 0.84, 0.12, 2.2, 0.12, VERM);
      }
      buildCrimsonUltraRoof(cx2, mainZ, m2Y + 2.24, 0.95, 0.95, 0.55, 6, 0.85, true);
    }

    // -----------------------------------------------------------------------
    // 4. FRONT COURTYARD WALL + GRAND KARA-HAFU CANAL GATE + LUMINOUS LOTUS GARDEN
    // -----------------------------------------------------------------------
    const wallZ = podHD - 0.35;
    for (const side of [-1, 1]) {
      const midX = side * 3.65, len = 3.35;
      F.detail(midX, baseY + 0.98, wallZ, len, 1.95, 0.34, PLASTER);
      F.detail(midX, baseY + 0.30, wallZ + 0.04, len, 0.60, 0.38, CEDAR_DARK);
      F.detail(midX, baseY + 2.06, wallZ, len + 0.25, 0.22, 0.68, ROOF_DARK);
      F.detail(midX, baseY + 2.22, wallZ, len + 0.12, 0.12, 0.34, GOLD_HI, 0.35);
      for (let k = 0; k < 4; k++) {
        const lx = side * (2.30 + k * 0.85);
        F.detail(lx, baseY + 1.52, wallZ + 0.34, 0.22, 0.30, 0.22, k % 2 === 0 ? LANTERN_A : LANTERN_P, 2.5);
      }
    }
    // Grand Central Kara-Hafu Gatehouse (唐破風大門)
    for (const gx of [-1.62, 1.62]) {
      F.detail(gx, baseY + 1.50, wallZ, 0.28, 3.0, 0.28, VERM);
      F.detail(gx, baseY + 1.85, wallZ + 0.48, 0.28, 0.38, 0.28, LANTERN_A, 2.6);
    }
    F.detail(0, baseY + 2.75, wallZ, 3.7, 0.28, 0.40, VERM);
    F.detail(0, baseY + 2.82, wallZ + 0.26, 0.80, 0.42, 0.12, GOLD_HI, 0.65);
    for (let k = -9; k <= 9; k++) {
      const u = k / 9;
      const archY = baseY + 3.15 + (1 - u * u) * 0.68;
      F.detail(u * 2.25, archY, wallZ, 0.26, 0.17, 1.65, ROOF_DARK);
      F.detail(u * 2.25, archY + 0.09, wallZ + 0.80, 0.22, 0.10, 0.12, GOLD_HI, 0.5);
    }

    // Illuminated Inner Courtyard: Luminous Turquoise Lotus Pond + Miniature Arched Bridge + Glowing Sakura & Pine!
    F.detail(0, baseY + 0.05, 2.35, 6.2, 0.08, 2.8, '#2c96a0', 0.85);
    for (let k = -5; k <= 5; k++) {
      const u = k / 5;
      const bz = 2.35 + u * 1.35;
      const by = baseY + 0.16 + (1 - u * u) * 0.38;
      F.detail(0, by, bz, 1.45, 0.12, 0.28, '#b88450');
      F.detail(-0.74, by + 0.26, bz, 0.08, 0.38, 0.28, VERM_HI);
      F.detail(0.74, by + 0.26, bz, 0.08, 0.38, 0.28, VERM_HI);
    }
    // Floating Glowing Lotus Lanterns in Courtyard Pond
    for (const [lx, lz] of [[-2.1, 2.1], [2.1, 2.1], [-1.6, 2.9], [1.6, 2.9]]) {
      F.detail(lx, baseY + 0.14, lz, 0.34, 0.14, 0.34, '#ff9ed0', 2.2);
      F.detail(lx, baseY + 0.22, lz, 0.14, 0.14, 0.14, '#fff4b4', 2.8);
    }
    // Glowing Weeping Sakura (left) & Sculpted Pine (right)
    F.detail(-3.45, baseY + 0.95, 2.25, 0.26, 1.8, 0.26, CEDAR_MID);
    for (let b = 0; b < 14; b++) {
      const ba = (b / 14) * Math.PI * 2;
      F.detail(-3.45 + Math.cos(ba) * 0.85, baseY + 2.05 + (b % 3) * 0.28, 2.25 + Math.sin(ba) * 0.75, 0.65, 0.42, 0.65, isWinter ? '#eef5fc' : (b % 2 === 0 ? '#ffa4cc' : '#ffc4df'), isWinter ? 0 : 0.35);
    }
    F.detail(3.45, baseY + 0.95, 2.25, 0.26, 1.8, 0.26, CEDAR_MID);
    for (let b = 0; b < 12; b++) {
      const ba = (b / 12) * Math.PI * 2;
      F.detail(3.45 + Math.cos(ba) * 0.80, baseY + 1.95 + (b % 3) * 0.26, 2.25 + Math.sin(ba) * 0.70, 0.65, 0.34, 0.65, isWinter ? '#e8f0f8' : (b % 2 === 0 ? '#2b5e34' : '#3a7a44'));
    }

    F.light(0, baseY + 3.4, 2.8, 1.0, 0.78, 0.40, 28, true);
    F.light(0, m3Y + 1.5, mainZ + 2.5, 1.0, 0.72, 0.34, 26, true);
    F.collider(9.3, 4.9, 0.25);
    const doorP = F.pt(0, baseY + 0.2, wallZ + 0.8);
    A.Scene.enterableBuildings.push({
      name: name, variant: 'grandRyokanCompound', interiorType: 'ryokan', twoStory: true,
      norenHex: '#213d74', seed: opts.seed || 102, cx: cx, cy: surface + 5.0, cz: cz,
      doorX: doorP[0], doorY: doorP[1], doorZ: doorP[2], radius: 9.5,
    });
  }

  H.MasterMainHonjinRyokan = { build: buildHonjinRyokan };
})();
