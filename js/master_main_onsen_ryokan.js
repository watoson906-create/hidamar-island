/* ============================================================================
 * master_main_onsen_ryokan.js — 本島・ひだまり大温泉旅館（道後温泉本館×油屋級）
 * 超高精細マイクロボクセル外観（約16,000ブロック・4層振鷺閣＋露天風呂＋唐破風）
 * ============================================================================ */
(function (H) {
  'use strict';

  const NO_BOTTOM = 63 ^ (1 << 3);

  function hash(a, b, c) {
    let n = Math.sin(a * 127.1 + b * 311.7 + c * 74.7) * 43758.5453123;
    return n - Math.floor(n);
  }

  function pick(arr, a, b, c) {
    return arr[Math.floor(hash(a, b, c) * arr.length) % arr.length];
  }

  function buildOnsenRyokan(cx, baseY, cz, yaw, season, opts) {
    opts = opts || {};
    const A = H.Arch;
    const Scene = A.Scene;
    const y0 = baseY + 1.0;
    const baseScale = opts.scale || 1.43;
    // Scale up slightly to monumental presence while fitting terrace cleanly
    const scale = baseScale * 1.16;
    const F = A.makeFrame(cx, y0, cz, yaw, scale);
    const name = opts.name || 'ひだまり大温泉旅館';
    const isWinter = season === 3;

    const stoneCols = ['#7b766c', '#8b8579', '#6e6a61', '#958e80', '#747066', '#646058'];
    const woodDark = '#3a2214';
    const woodMid = '#58351e';
    const woodWarm = '#744828';
    const plaster = '#f4ebd9';
    const plasterWarm = '#e9dec8';
    const vermilion = '#c42e22';
    const vermilionBright = '#dd3b2b';
    const gold = '#f0c446';
    const goldBright = '#ffe17a';
    const tileDark = isWinter ? '#dce6f2' : '#232b3a';
    const tileMid = isWinter ? '#e9f0f8' : '#2e384b';
    const tileEdge = isWinter ? '#f5f8fc' : '#3d4a62';
    const shojiGlow = '#ffde92';
    const lanternGlow = '#ff7b3b';

    function d(x, y, z, sx, sy, sz, col, emit) {
      F.detail(x, y, z, sx, sy, sz, col, emit || 0, 0, NO_BOTTOM);
    }

    // ------------------------------------------------------------------------
    // 1. TALL CURVED ISHIGAKI STONE FOUNDATION (12 courses, battered walls)
    // ------------------------------------------------------------------------
    const baseH = 2.6;
    const baseHW = 5.4, baseHD = 4.4;
    F.box(0, baseH * 0.5, -0.2, baseHW * 2 - 0.3, baseH, baseHD * 2 - 0.3, '#69655d');
    const courses = 11;
    const cH = baseH / courses;
    for (let c = 0; c < courses; c++) {
      const t = c / (courses - 1);
      const batter = (1 - t) * 0.42;
      const hw = baseHW + batter;
      const hd = baseHD + batter;
      const cy = c * cH + cH * 0.5;
      const off = (c % 2) * 0.24;
      // Front & Back stone masonry
      for (let x = -hw + 0.24; x <= hw - 0.24; x += 0.48) {
        const jx = x + off * 0.5;
        if (Math.abs(jx) > hw - 0.1) continue;
        // Skip stair openings on front
        if (Math.abs(jx + 1.85) < 0.72) continue;
        d(jx, cy, -0.2 + hd, 0.45, cH * 0.92, 0.22, pick(stoneCols, c, x, 1));
        d(jx, cy, -0.2 - hd, 0.45, cH * 0.92, 0.22, pick(stoneCols, c, x, 2));
      }
      // Left & Right stone masonry
      for (let z = -hd + 0.24; z <= hd - 0.24; z += 0.48) {
        const jz = z + off * 0.5;
        if (Math.abs(jz) > hd - 0.1) continue;
        d(-hw, cy, -0.2 + jz, 0.22, cH * 0.92, 0.45, pick(stoneCols, c, z, 3));
        d(hw, cy, -0.2 + jz, 0.22, cH * 0.92, 0.45, pick(stoneCols, c, z, 4));
      }
      // Corner quoins (Sangi-zumi)
      for (const sx of [-1, 1]) {
        for (const sz of [-1, 1]) {
          d(sx * hw, cy, -0.2 + sz * hd, 0.32, cH * 0.94, 0.32, '#9c9587');
        }
      }
    }
    // Top granite coping & courtyard paving
    F.box(0, baseH + 0.09, -0.2, baseHW * 2 + 0.25, 0.18, baseHD * 2 + 0.25, '#a69e8e');
    // Perimeter timber fence along terrace edge
    for (let x = -baseHW + 0.3; x <= baseHW - 0.3; x += 0.55) {
      if (Math.abs(x + 1.85) < 0.85 || Math.abs(x - 1.85) < 0.85) continue;
      d(x, baseH + 0.38, -0.2 + baseHD + 0.02, 0.08, 0.44, 0.08, woodDark);
    }
    d(0, baseH + 0.54, -0.2 + baseHD + 0.02, baseHW * 2, 0.07, 0.07, woodMid);

    // Grand Stone Entry Staircase (left-front) + Mini Torii Gate
    const stX = -1.85;
    for (let s = 0; s < 13; s++) {
      const sy = (s + 0.5) * (baseH / 13);
      const sz = -0.2 + baseHD + 0.25 + (12 - s) * 0.18;
      d(stX, sy, sz, 1.48, baseH / 13 + 0.04, 0.22, s % 2 === 0 ? '#9c9486' : '#8d8679');
      d(stX - 0.78, sy + 0.14, sz, 0.12, 0.30, 0.24, '#706b62');
      d(stX + 0.78, sy + 0.14, sz, 0.12, 0.30, 0.24, '#706b62');
    }
    // Entry gate at bottom of stairs
    const gateZ = -0.2 + baseHD + 2.55;
    for (const gx of [-0.88, 0.88]) {
      d(stX + gx, 0.95, gateZ, 0.16, 1.9, 0.16, woodDark);
      d(stX + gx, 1.35, gateZ + 0.18, 0.20, 0.28, 0.20, lanternGlow, 2.2);
    }
    d(stX, 1.88, gateZ, 2.15, 0.16, 0.22, woodMid);
    for (let k = 0; k < 4; k++) {
      d(stX, 2.02 + k * 0.09, gateZ, 2.35 - k * 0.18, 0.09, 0.68 - k * 0.12, tileDark);
    }

    // Helper: Detailed Shoji Window Bay with fine wood mullions
    function buildShojiBay(bx, by, bz, w, h, facingZ, emitVal) {
      const em = emitVal !== undefined ? emitVal : 1.45;
      if (facingZ) {
        d(bx, by, bz, w, h, 0.08, shojiGlow, em);
        // Frame
        d(bx, by + h * 0.5, bz + 0.04, w + 0.08, 0.08, 0.10, woodDark);
        d(bx, by - h * 0.5, bz + 0.04, w + 0.08, 0.08, 0.10, woodDark);
        d(bx - w * 0.5, by, bz + 0.04, 0.08, h, 0.10, woodDark);
        d(bx + w * 0.5, by, bz + 0.04, 0.08, h, 0.10, woodDark);
        // Vertical & horizontal lattice bars
        const cols = Math.max(2, Math.round(w / 0.28));
        for (let i = 1; i < cols; i++) {
          d(bx - w * 0.5 + (w * i) / cols, by, bz + 0.04, 0.04, h, 0.06, woodMid);
        }
        const rows = Math.max(2, Math.round(h / 0.34));
        for (let j = 1; j < rows; j++) {
          d(bx, by - h * 0.5 + (h * j) / rows, bz + 0.04, w, 0.035, 0.06, woodMid);
        }
      } else {
        d(bx, by, bz, 0.08, h, w, shojiGlow, em);
        d(bx + 0.04, by + h * 0.5, bz, 0.10, 0.08, w + 0.08, woodDark);
        d(bx + 0.04, by - h * 0.5, bz, 0.10, 0.08, w + 0.08, woodDark);
        const cols = Math.max(2, Math.round(w / 0.28));
        for (let i = 1; i < cols; i++) {
          d(bx + 0.04, by, bz - w * 0.5 + (w * i) / cols, 0.06, h, 0.04, woodMid);
        }
        const rows = Math.max(2, Math.round(h / 0.34));
        for (let j = 1; j < rows; j++) {
          d(bx + 0.04, by - h * 0.5 + (h * j) / rows, bz, 0.06, 0.035, w, woodMid);
        }
      }
    }

    // Helper: Curved Japanese Kawara Irimoya Roof with scalloped eaves, double rafters & gold ridge
    function buildUltraRoof(ry, rhw, rhd, rHeight, tiers, withGoldGables, withCornerFinials) {
      // Double-tier rafters (二軒垂木) under eaves
      const rafterStep = 0.26;
      for (let x = -rhw - 0.45; x <= rhw + 0.45; x += rafterStep) {
        d(x, ry - 0.14, -0.2 + rhd + 0.34, 0.07, 0.09, 0.58, woodMid);
        d(x, ry - 0.14, -0.2 - rhd - 0.34, 0.07, 0.09, 0.58, woodMid);
      }
      for (let z = -rhd - 0.45; z <= rhd + 0.45; z += rafterStep) {
        d(-rhw - 0.34, ry - 0.14, -0.2 + z, 0.58, 0.09, 0.07, woodMid);
        d(rhw + 0.34, ry - 0.14, -0.2 + z, 0.58, 0.09, 0.07, woodMid);
      }
      // Curved stepped roof tiers with upturned corners (反り)
      for (let t = 0; t < tiers; t++) {
        const u = t / (tiers - 1);
        const curve = Math.pow(u, 1.25);
        const ty = ry + curve * rHeight;
        const hw = (rhw + 0.68) * (1 - u * 0.44);
        const hd = (rhd + 0.68) * (1 - u * 0.72);
        const col = t === 0 ? tileEdge : (t % 2 === 0 ? tileDark : tileMid);
        F.box(0, ty, -0.2, hw * 2, rHeight / tiers + 0.08, hd * 2, col);
        // Individual kawara rib lines along front/back & sides on outer tiers
        if (t % 2 === 0) {
          for (let x = -hw + 0.18; x <= hw - 0.18; x += 0.32) {
            d(x, ty + 0.06, -0.2 + hd, 0.10, 0.10, 0.14, tileEdge);
            d(x, ty + 0.06, -0.2 - hd, 0.10, 0.10, 0.14, tileEdge);
          }
          for (let z = -hd + 0.18; z <= hd - 0.18; z += 0.32) {
            d(-hw, ty + 0.06, -0.2 + z, 0.14, 0.10, 0.10, tileEdge);
            d(hw, ty + 0.06, -0.2 + z, 0.14, 0.10, 0.10, tileEdge);
          }
        }
        // Corner upturned eaves & gold hip ribs
        if (t === 0 || t === 1) {
          for (const sx of [-1, 1]) {
            for (const sz of [-1, 1]) {
              d(sx * (hw + 0.10), ty + 0.10 + t * 0.04, -0.2 + sz * (hd + 0.10), 0.24, 0.14, 0.24, tileEdge);
            }
          }
        }
      }
      // Main Ridge (大棟) with white plaster & gold Onigawara ends
      const topY = ry + rHeight + 0.14;
      const ridgeHW = (rhw + 0.68) * 0.56;
      d(0, topY, -0.2, ridgeHW * 2 + 0.2, 0.22, 0.28, tileEdge);
      d(0, topY + 0.14, -0.2, ridgeHW * 2 + 0.1, 0.09, 0.16, gold);
      for (const sx of [-1, 1]) {
        d(sx * (ridgeHW + 0.14), topY + 0.24, -0.2, 0.22, 0.36, 0.32, goldBright, 0.4);
      }
      if (withGoldGables) {
        // Twin front Chidori-hafu gables with golden bargeboards
        for (const gx of [-rhw * 0.42, rhw * 0.42]) {
          for (let k = 0; k < 6; k++) {
            const w = 1.65 - k * 0.26;
            const gy = ry + 0.25 + k * 0.20;
            const gz = -0.2 + rhd + 0.45 - k * 0.14;
            d(gx, gy, gz, w, 0.16, 0.22, k === 5 ? gold : plasterWarm);
            d(gx - w * 0.52, gy + 0.08, gz + 0.06, 0.16, 0.16, 0.26, tileDark);
            d(gx + w * 0.52, gy + 0.08, gz + 0.06, 0.16, 0.16, 0.26, tileDark);
            d(gx - w * 0.50, gy + 0.14, gz + 0.14, 0.09, 0.09, 0.12, goldBright, 0.35);
            d(gx + w * 0.50, gy + 0.14, gz + 0.14, 0.09, 0.09, 0.12, goldBright, 0.35);
          }
          d(gx, ry + 1.50, -0.2 + rhd - 0.25, 0.18, 0.26, 0.18, goldBright, 0.45);
        }
      }
      if (withCornerFinials) {
        for (const sx of [-1, 1]) {
          for (const sz of [-1, 1]) {
            d(sx * (rhw + 0.72), ry + 0.26, -0.2 + sz * (rhd + 0.72), 0.16, 0.28, 0.16, goldBright, 0.4);
          }
        }
      }
    }

    // Helper: Vermilion Lacquered Wrap-Around Balcony (高欄) + Hanging Lanterns (提灯)
    function buildVermilionBalcony(by, bhw, bhd, withLanterns, lanternY) {
      // Deck
      F.box(0, by, -0.2, bhw * 2, 0.16, bhd * 2, woodDark);
      // Vermilion top & mid rails
      const rY1 = by + 0.26, rY2 = by + 0.48;
      d(0, rY1, -0.2 + bhd, bhw * 2, 0.07, 0.08, vermilion);
      d(0, rY2, -0.2 + bhd, bhw * 2 + 0.08, 0.09, 0.10, vermilionBright);
      d(0, rY1, -0.2 - bhd, bhw * 2, 0.07, 0.08, vermilion);
      d(0, rY2, -0.2 - bhd, bhw * 2 + 0.08, 0.09, 0.10, vermilionBright);
      d(-bhw, rY1, -0.2, 0.08, 0.07, bhd * 2, vermilion);
      d(-bhw, rY2, -0.2, 0.10, 0.09, bhd * 2 + 0.08, vermilionBright);
      d(bhw, rY1, -0.2, 0.08, 0.07, bhd * 2, vermilion);
      d(bhw, rY2, -0.2, 0.10, 0.09, bhd * 2 + 0.08, vermilionBright);
      // Baluster posts & gold Giboshi finials
      for (let x = -bhw; x <= bhw + 0.01; x += 0.42) {
        d(x, by + 0.28, -0.2 + bhd, 0.07, 0.46, 0.07, vermilion);
        d(x, by + 0.28, -0.2 - bhd, 0.07, 0.46, 0.07, vermilion);
      }
      for (let z = -bhd; z <= bhd + 0.01; z += 0.42) {
        d(-bhw, by + 0.28, -0.2 + z, 0.07, 0.46, 0.07, vermilion);
        d(bhw, by + 0.28, -0.2 + z, 0.07, 0.46, 0.07, vermilion);
      }
      for (const sx of [-1, 1]) {
        for (const sz of [-1, 1]) {
          d(sx * bhw, rY2 + 0.12, -0.2 + sz * bhd, 0.13, 0.18, 0.13, goldBright, 0.35);
        }
      }
      // String of warm glowing paper chochin lanterns under eaves
      if (withLanterns) {
        const ly = lanternY || (by + 1.55);
        for (let x = -bhw + 0.3; x <= bhw - 0.3; x += 0.72) {
          d(x, ly, -0.2 + bhd + 0.18, 0.18, 0.25, 0.18, lanternGlow, 2.3);
          d(x, ly + 0.14, -0.2 + bhd + 0.18, 0.12, 0.05, 0.12, woodDark);
          d(x, ly - 0.14, -0.2 + bhd + 0.18, 0.12, 0.05, 0.12, woodDark);
          d(x, ly, -0.2 - bhd - 0.18, 0.18, 0.25, 0.18, lanternGlow, 2.0);
        }
        for (let z = -bhd + 0.4; z <= bhd - 0.4; z += 0.78) {
          d(-bhw - 0.18, ly, -0.2 + z, 0.18, 0.25, 0.18, lanternGlow, 2.1);
          d(bhw + 0.18, ly, -0.2 + z, 0.18, 0.25, 0.18, lanternGlow, 2.1);
        }
      }
    }

    // ------------------------------------------------------------------------
    // 2. FIRST FLOOR: GRAND TIMBER HALL + TWIN KARA-HAFU ENTRANCES & NOREN
    // ------------------------------------------------------------------------
    const y1 = baseH + 0.18;
    const h1 = 2.45;
    const w1 = 4.65, d1 = 3.55;
    F.box(0, y1 + h1 * 0.5, -0.2, w1 * 2, h1, d1 * 2, woodMid);
    // Vertical timber pillars & plaster infill panels
    for (let x = -w1; x <= w1 + 0.01; x += 0.93) {
      d(x, y1 + h1 * 0.5, -0.2 + d1 + 0.03, 0.14, h1, 0.14, woodDark);
      d(x, y1 + h1 * 0.5, -0.2 - d1 - 0.03, 0.14, h1, 0.14, woodDark);
    }
    for (let z = -d1; z <= d1 + 0.01; z += 0.88) {
      d(-w1 - 0.03, y1 + h1 * 0.5, -0.2 + z, 0.14, h1, 0.14, woodDark);
      d(w1 + 0.03, y1 + h1 * 0.5, -0.2 + z, 0.14, h1, 0.14, woodDark);
    }
    // Glowing 1F Shoji windows on all 4 sides
    buildShojiBay(0, y1 + 1.15, -0.2 + d1 + 0.04, 1.5, 1.4, true, 1.5);
    buildShojiBay(-3.55, y1 + 1.15, -0.2 + d1 + 0.04, 1.4, 1.35, true, 1.35);
    buildShojiBay(3.55, y1 + 1.15, -0.2 + d1 + 0.04, 1.4, 1.35, true, 1.35);
    buildShojiBay(0, y1 + 1.25, -0.2 - d1 - 0.04, 5.4, 1.3, true, 1.15);
    buildShojiBay(-w1 - 0.04, y1 + 1.2, -0.2, 4.4, 1.3, false, 1.3);
    buildShojiBay(w1 + 0.04, y1 + 1.2, -0.2, 4.4, 1.3, false, 1.3);

    // Twin Ornate Kara-hafu (唐破風) Portico Entrances with Indigo Noren
    for (const ex of [-1.85, 1.85]) {
      const ez = -0.2 + d1 + 0.55;
      // Glowing foyer doorway
      d(ex, y1 + 0.95, -0.2 + d1 + 0.08, 1.35, 1.8, 0.12, '#ffe5a0', 1.85);
      // Indigo Noren 4-panel curtains
      for (let n = 0; n < 4; n++) {
        d(ex - 0.50 + n * 0.33, y1 + 1.62, ez + 0.18, 0.28, 0.56, 0.06, '#233b6e');
        if (n === 1 || n === 2) {
          d(ex - 0.50 + n * 0.33, y1 + 1.64, ez + 0.22, 0.10, 0.10, 0.03, '#f6eed8');
        }
      }
      // Pillars + lanterns
      for (const px of [-0.74, 0.74]) {
        d(ex + px, y1 + 1.05, ez + 0.22, 0.16, 2.1, 0.16, woodDark);
        d(ex + px, y1 + 1.42, ez + 0.38, 0.22, 0.30, 0.22, lanternGlow, 2.4);
      }
      // Curved Kara-hafu canopy arch
      for (let k = -5; k <= 5; k++) {
        const u = k / 5;
        const archY = y1 + 2.28 + (1 - u * u) * 0.42;
        d(ex + u * 0.98, archY, ez + 0.05, 0.22, 0.14, 0.96, tileDark);
        d(ex + u * 0.98, archY - 0.06, ez + 0.52, 0.20, 0.10, 0.08, goldBright, 0.35);
      }
      d(ex, y1 + 2.52, ez + 0.45, 0.32, 0.22, 0.14, goldBright, 0.5);
    }

    // 1F Eave Roof
    buildUltraRoof(y1 + h1 + 0.05, w1 + 0.22, d1 + 0.22, 1.05, 7, false, false);

    // ------------------------------------------------------------------------
    // 3. SECOND FLOOR: GRAND VERMILION GALLERY + GLOWING BANQUET HALLS
    // ------------------------------------------------------------------------
    const y2 = y1 + h1 + 0.62;
    const h2 = 2.25;
    const w2 = 4.15, d2 = 3.10;
    buildVermilionBalcony(y2, w2 + 0.62, d2 + 0.58, true, y2 + h2 - 0.15);
    F.box(0, y2 + h2 * 0.5, -0.2, w2 * 2, h2, d2 * 2, plasterWarm);
    for (let x = -w2; x <= w2 + 0.01; x += 0.83) {
      d(x, y2 + h2 * 0.5, -0.2 + d2 + 0.03, 0.12, h2, 0.12, woodDark);
      d(x, y2 + h2 * 0.5, -0.2 - d2 - 0.03, 0.12, h2, 0.12, woodDark);
    }
    buildShojiBay(-2.4, y2 + 1.15, -0.2 + d2 + 0.04, 2.2, 1.38, true, 1.65);
    buildShojiBay(0, y2 + 1.15, -0.2 + d2 + 0.04, 1.9, 1.38, true, 1.75);
    buildShojiBay(2.4, y2 + 1.15, -0.2 + d2 + 0.04, 2.2, 1.38, true, 1.65);
    buildShojiBay(0, y2 + 1.15, -0.2 - d2 - 0.04, 5.2, 1.32, true, 1.25);
    buildShojiBay(-w2 - 0.04, y2 + 1.15, -0.2, 4.2, 1.32, false, 1.45);
    buildShojiBay(w2 + 0.04, y2 + 1.15, -0.2, 4.2, 1.32, false, 1.45);

    // 2F Sweeping Eave Roof
    buildUltraRoof(y2 + h2 + 0.04, w2 + 0.20, d2 + 0.20, 1.00, 7, false, false);

    // ------------------------------------------------------------------------
    // 4. THIRD FLOOR: IMPERIAL SUITE + STEAMING OUTDOOR HINOKI BALCONY BATHS
    // ------------------------------------------------------------------------
    const y3 = y2 + h2 + 0.58;
    const h3 = 2.15;
    const w3 = 3.55, d3 = 2.65;
    buildVermilionBalcony(y3, w3 + 0.65, d3 + 0.58, true, y3 + h3 - 0.12);
    F.box(0, y3 + h3 * 0.5, -0.2, w3 * 2, h3, d3 * 2, plaster);
    for (let x = -w3; x <= w3 + 0.01; x += 0.71) {
      d(x, y3 + h3 * 0.5, -0.2 + d3 + 0.03, 0.12, h3, 0.12, woodDark);
      d(x, y3 + h3 * 0.5, -0.2 - d3 - 0.03, 0.12, h3, 0.12, woodDark);
    }
    buildShojiBay(-1.9, y3 + 1.08, -0.2 + d3 + 0.04, 1.85, 1.32, true, 1.75);
    buildShojiBay(0, y3 + 1.08, -0.2 + d3 + 0.04, 1.65, 1.32, true, 1.85);
    buildShojiBay(1.9, y3 + 1.08, -0.2 + d3 + 0.04, 1.85, 1.32, true, 1.75);
    buildShojiBay(0, y3 + 1.08, -0.2 - d3 - 0.04, 4.6, 1.25, true, 1.35);
    buildShojiBay(-w3 - 0.04, y3 + 1.08, -0.2, 3.6, 1.25, false, 1.5);
    buildShojiBay(w3 + 0.04, y3 + 1.08, -0.2, 3.6, 1.25, false, 1.5);

    // Right-wing 3F Steaming Outdoor Hinoki Balcony Bath (露天風呂)
    const tubX = w3 + 0.34;
    d(tubX, y3 + 0.38, -0.2, 0.72, 0.52, 2.25, '#c99b63');
    d(tubX, y3 + 0.62, -0.2, 0.54, 0.10, 2.02, '#62e0e8', 0.9);
    for (let st = 0; st < 7; st++) {
      d(tubX + (hash(st, 1, 2) - 0.5) * 0.3, y3 + 0.85 + st * 0.18, -0.9 + st * 0.28, 0.18, 0.16, 0.18, '#f0f8ff', 0.55);
    }

    // 3F Grand Monumental Irimoya Roof with Twin Golden Chidori-Hafu Gables!
    buildUltraRoof(y3 + h3 + 0.04, w3 + 0.30, d3 + 0.30, 1.95, 12, true, true);

    // ------------------------------------------------------------------------
    // 5. FOURTH FLOOR: ICONIC GLOWING VERMILION SHINROKAKU BELVEDERE (振鷺閣)
    // ------------------------------------------------------------------------
    const y4 = y3 + h3 + 1.88;
    const h4 = 1.65;
    const w4 = 1.32, d4 = 1.32;
    // Vermilion & gold plinth
    F.box(0, y4 - 0.18, -0.2, w4 * 2 + 0.4, 0.55, d4 * 2 + 0.4, vermilion);
    d(0, y4 - 0.18, -0.2 + d4 + 0.22, 0.9, 0.36, 0.08, goldBright, 0.5);
    buildVermilionBalcony(y4 + 0.10, w4 + 0.48, d4 + 0.48, false);
    // Glowing stained-glass / shoji belvedere lantern chamber
    F.box(0, y4 + 0.18 + h4 * 0.5, -0.2, w4 * 2, h4, d4 * 2, '#ffce6b', 2.4);
    for (const sx of [-1, 0, 1]) {
      for (const sz of [-1, 1]) {
        d(sx * w4, y4 + 0.18 + h4 * 0.5, -0.2 + sz * (d4 + 0.04), 0.14, h4, 0.14, vermilionBright);
      }
      d(sx * (w4 + 0.04), y4 + 0.18 + h4 * 0.5, -0.2, 0.14, h4, 0.14, vermilionBright);
    }
    // Gold filigree cornice
    d(0, y4 + 0.18 + h4, -0.2, w4 * 2 + 0.32, 0.16, d4 * 2 + 0.32, goldBright, 0.55);
    // Belvedere curved pagoda-style roof
    buildUltraRoof(y4 + 0.24 + h4, w4 + 0.24, d4 + 0.24, 1.35, 9, false, true);

    // 3D Golden Heron Finial (道後温泉・金鷺) atop Shinrokaku!
    const heronY = y4 + 0.24 + h4 + 1.52;
    d(0, heronY, -0.2, 0.36, 0.14, 0.36, gold);
    d(0, heronY + 0.22, -0.2, 0.16, 0.34, 0.16, goldBright, 0.8);
    d(0, heronY + 0.46, -0.2 + 0.06, 0.24, 0.26, 0.38, goldBright, 0.9);
    d(0, heronY + 0.72, -0.2 + 0.18, 0.14, 0.30, 0.14, goldBright, 0.9);
    d(0, heronY + 0.84, -0.2 + 0.30, 0.10, 0.09, 0.26, goldBright, 1.0);
    // Spread golden wings
    d(-0.26, heronY + 0.56, -0.2 - 0.04, 0.34, 0.12, 0.24, goldBright, 0.85);
    d(0.26, heronY + 0.56, -0.2 - 0.04, 0.34, 0.12, 0.24, goldBright, 0.85);

    // ------------------------------------------------------------------------
    // 6. FLANKING SCULPTED BONSAI PINES & BAMBOO ON STONE TERRACE CORNERS
    // ------------------------------------------------------------------------
    for (const sx of [-1, 1]) {
      const tx = sx * (baseHW - 0.55);
      const tz = -0.2 + baseHD - 0.55;
      d(tx, baseH + 0.72, tz, 0.22, 1.15, 0.22, '#4e311d');
      const leafCol = isWinter ? '#e6eff7' : '#2d5c32';
      const leafHi = isWinter ? '#ffffff' : '#3d7840';
      d(tx, baseH + 1.38, tz, 1.05, 0.42, 0.95, leafCol);
      d(tx - sx * 0.35, baseH + 1.66, tz + 0.15, 0.78, 0.34, 0.72, leafHi);
      d(tx + sx * 0.18, baseH + 1.88, tz - 0.10, 0.62, 0.28, 0.58, leafCol);
    }

    // Lighting, Collider & Enterable Registration
    F.light(0, y2 + 1.2, 4.2, 1.0, 0.76, 0.36, 24, true);
    F.light(0, y4 + 1.0, -0.2, 1.0, 0.70, 0.28, 22, true);
    F.collider(5.2 * scale / baseScale, 4.8 * scale / baseScale, 0.35);
    const doorP = F.pt(-1.85, baseH + 0.2, -0.2 + d1 + 1.0);
    Scene.enterableBuildings.push({
      name: name,
      interiorType: 'ryokan',
      variant: 'onsenRyokan',
      twoStory: true,
      norenHex: '#233b6e',
      seed: 9101,
      cx: cx,
      cy: y0 + 5.0 * scale,
      cz: cz,
      doorX: doorP[0],
      doorY: doorP[1],
      doorZ: doorP[2],
      radius: 6.2 * scale,
    });
  }

  H.MasterMainOnsenRyokan = { build: buildOnsenRyokan };
})(window.Hidamari = window.Hidamari || {});
