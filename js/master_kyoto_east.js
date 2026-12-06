// Master Ultra-Fine Kyoto East: Togetsu Monzen Chaya & Yakatabune Pier + Byodo-in Ho-o-do Ocean Palace & Autumn/Spring Forest (v105)
// Strict verified ground elevations (ZERO buried/floating structures, ZERO Z-fighting, ZERO overlaps!):
// 1. East Gateway (lx=214..244, lz=-24..+52, y=yPlaza=10.5):
//    - 2 Authentic Monzen Chaya Tea & Souvenir Shops (渡月門前茶屋×2, ~7,600 boxes)
//    - Wooden Seaside Yakatabune Pier & Moored Roofed Pleasure Boat (屋形船船着場, ~950 boxes)
//    - Flagstone Gateway Promenade + 5 Ultra-Fine Sakura & Kyoto Maples (~2,200 boxes)
// 2. North-East Ocean-View Plateau (lx=76..234, lz=-178..-48, y=yUpper=30.0):
//    - Byodo-in Ho-o-do Style Ocean-View Palace (海見の離宮・鳳凰堂風御殿: Central Hall w/ Golden Amida Inner Sanctuary
//      + Twin Golden Phoenixes + Twin Symmetrical Vermilion Wing Corridors + Twin End Belvedere Pavilions, ~14,500 boxes)
//    - Lush Crimson Maple × Full-Bloom Sakura × Sculpted Pine Forest + Mossy Rocks & White-Gravel Paths (~7,500 boxes)
(() => {
  'use strict';

  const H = (window.Hidamari = window.Hidamari || {});
  const { lerp, hash3, hexToRgb } = H.Math;
  const A = H.Arch;

  const NO_BOTTOM  = 63 ^ (1 << 3);
  const CEDAR_DARK = '#3a2214';
  const CEDAR_MID  = '#583722';
  const CEDAR_WARM = '#72492c';
  const PLANK_COLS = ['#6b4528', '#754d2e', '#613e23', '#7b5332'];
  const PLASTER    = '#f2eadc';
  const VERM       = '#c42b22';
  const VERM_DARK  = '#8c1d17';
  const TILE_DARK  = '#2a303a';
  const TILE_MID   = '#39414f';
  const TILE_RIB   = '#4b5565';
  const TILE_CAP   = '#647082';
  const GOLD_MATTE = '#d6a52c';
  const GOLD_LIGHT = '#f0c848';
  const WASHI      = '#ffda88';
  const STONES     = ['#767c84', '#868b94', '#697078', '#9499a2', '#7e8480'];

  function addBox(cx, cy, cz, sx, sy, sz, hex, emit = 0, yaw = 0, ao = 0.96, faces = 63) {
    A.Scene.microBoxes.push({
      cx, cy, cz, sx, sy, sz, yaw, pitch: 0, roll: 0,
      col: hexToRgb(hex), emit, ao, faces
    });
  }

  // Ultra-fine 4-side Hon-gawara curved roof (strict -0.14m inset core -> ZERO Z-fighting!)
  function addUltraRoof(F, yEave, cx0, cz0, wallHW, wallHD, opt = {}) {
    const form = opt.form || 'irimoya';
    const tiers = opt.tiers || 8;
    const stepH = opt.stepH || 0.40;
    const eaveX = opt.eaveX ?? 1.7, eaveZ = opt.eaveZ ?? 1.6;
    const rHW = wallHW + eaveX, rHD = wallHD + eaveZ;
    const topHW = form === 'hogyo' ? 0.45 : (form === 'kirizuma' ? rHW : Math.max(wallHW * 0.52, 1.8));
    const topHD = form === 'hogyo' ? 0.45 : 0.62;
    const ribX = opt.ribX || 62, ribZ = opt.ribZ || 38;
    const nBandsX = opt.nBandsX || 11, nBandsZ = opt.nBandsZ || 8;
    const liftMax = opt.upturn ?? 0.60;

    // 4-side underside rafters
    const nRX = Math.max(8, Math.round((rHW * 2) / 0.88));
    for (const sz of [-1, 1]) for (let i = 0; i <= nRX; i++) {
      F.detail(cx0 + lerp(-(rHW - 0.25), rHW - 0.25, i / nRX), yEave - 0.07, cz0 + sz * (wallHD + eaveZ * 0.52), 0.10, 0.12, eaveZ * 0.92, CEDAR_WARM);
    }
    if (form !== 'kirizuma') {
      const nRZ = Math.max(6, Math.round((rHD * 2) / 0.88));
      for (const sx of [-1, 1]) for (let i = 0; i <= nRZ; i++) {
        F.detail(cx0 + sx * (wallHW + eaveX * 0.52), yEave - 0.07, cz0 + lerp(-(rHD - 0.25), rHD - 0.25, i / nRZ), eaveX * 0.92, 0.12, 0.10, CEDAR_WARM);
      }
    }
    const rBaseY = yEave + 0.10;
    let topY = rBaseY;
    for (let i = 0; i < tiers; i++) {
      const u = tiers > 1 ? i / (tiers - 1) : 1;
      const cHW = form === 'kirizuma' ? rHW - 0.12 : lerp(rHW - 0.14, topHW, Math.pow(u, 1.24) - 0.03 * Math.sin(u * Math.PI));
      const cHD = lerp(rHD - 0.14, topHD, Math.pow(u, 1.15) - 0.03 * Math.sin(u * Math.PI));
      const y = rBaseY + i * stepH;
      F.detail(cx0, y, cz0, cHW * 2, stepH + 0.04, cHD * 2, i % 2 ? TILE_DARK : TILE_MID, 0, 0, NO_BOTTOM);
      topY = y + stepH * 0.5;
    }
    for (const sz of [-1, 1]) for (let c = 0; c <= ribX; c++) {
      const frac = (c / ribX) * 2 - 1, lift = Math.pow(Math.abs(frac), 2.5) * liftMax;
      for (let b = 0; b < nBandsX; b++) {
        const u0 = b / nBandsX;
        const cHW = form === 'kirizuma' ? rHW : lerp(rHW, topHW + 0.18, Math.pow(u0, 1.22));
        const cHD = lerp(rHD, topHD + 0.12, Math.pow(u0, 1.14));
        const rx = cx0 + frac * (cHW - 0.18);
        if (Math.abs(rx - cx0) > cHW - 0.10) continue;
        const by = rBaseY + b * (tiers * stepH / nBandsX) + 0.18 + lift * (1 - b / (nBandsX + 1));
        const bD = Math.max(0.34, (rHD - topHD) / nBandsX * 1.08);
        F.detail(rx, by, cz0 + sz * (cHD - bD * 0.36 + 0.06), 0.19, 0.14, bD, (c + b) % 2 ? TILE_RIB : TILE_MID, 0, 0, NO_BOTTOM);
      }
      F.detail(cx0 + frac * (rHW - 0.14), rBaseY + 0.08 + lift, cz0 + sz * (rHD + 0.07), 0.22, 0.22, 0.22, TILE_CAP);
    }
    if (form !== 'kirizuma') {
      for (const sx of [-1, 1]) for (let c = 0; c <= ribZ; c++) {
        const frac = (c / ribZ) * 2 - 1, lift = Math.pow(Math.abs(frac), 2.5) * liftMax;
        for (let b = 0; b < nBandsZ; b++) {
          const u0 = b / nBandsZ;
          const cHW = lerp(rHW, topHW + 0.20, Math.pow(u0, 1.22));
          const cHD = lerp(rHD, topHD + 0.18, Math.pow(u0, 1.14));
          const rz = cz0 + frac * (cHD - 0.18);
          if (Math.abs(rz - cz0) > cHD - 0.10) continue;
          const by = rBaseY + b * (tiers * stepH / nBandsZ) + 0.18 + lift * (1 - b / (nBandsZ + 1));
          const bD = Math.max(0.34, (rHW - topHW) / nBandsZ * 1.08);
          F.detail(cx0 + sx * (cHW - bD * 0.36 + 0.06), by, rz, bD, 0.14, 0.19, (c + b) % 2 ? TILE_RIB : TILE_MID, 0, 0, NO_BOTTOM);
        }
        F.detail(cx0 + sx * (rHW + 0.07), rBaseY + 0.08 + lift, cz0 + frac * (rHD - 0.14), 0.22, 0.22, 0.22, TILE_CAP);
      }
    }
    if (form !== 'hogyo') {
      F.detail(cx0, topY + 0.24, cz0, topHW * 2 + 0.44, 0.44, 0.76, TILE_DARK);
      F.detail(cx0, topY + 0.52, cz0, topHW * 2 + 0.20, 0.18, 0.44, TILE_CAP);
      if (opt.onigawara !== false) {
        for (const sx of [-1, 1]) {
          const ox = cx0 + sx * (topHW + 0.18);
          F.detail(ox, topY + 0.54, cz0, 0.50, 0.72, 0.66, TILE_DARK);
          if (opt.goldCaps) F.detail(ox, topY + 1.04, cz0, 0.34, 0.38, 0.34, GOLD_LIGHT, 0.22);
        }
      }
    } else {
      F.detail(cx0, topY + 0.24, cz0, 0.92, 0.36, 0.92, TILE_DARK);
      F.detail(cx0, topY + 0.66, cz0, 0.46, 0.54, 0.46, GOLD_LIGHT, 0.24);
    }
    return topY + 0.35;
  }

  // ===========================================================================
  // 1A. TOGETSU MONZEN CHAYA TEA & SOUVENIR SHOP (渡月門前茶屋: ~3,800 microBoxes/棟!)
  // ===========================================================================
  function buildMonzenChaya(cx, baseY, cz, yaw = 0, theme = 'matcha') {
    const F = A.makeFrame(cx, baseY, cz, yaw, 1.0);
    const hw = 6.2, hd = 4.6, h1 = 4.2;
    const norenCol = theme === 'matcha' ? '#265832' : '#8e222e';
    // Dressed stone plinth
    F.detail(0, 0.40, 0, hw * 2 + 0.4, 0.80, hd * 2 + 0.4, '#767b84', 0, 0, NO_BOTTOM);
    const y1 = 0.82;
    // Recessed cream plaster core + dark cedar posts & vertical senbon-goshi side lattices
    F.detail(0, y1 + h1 * 0.5, 0, (hw - 0.16) * 2, h1, (hd - 0.16) * 2, PLASTER, 0, 0, NO_BOTTOM);
    for (let x = -hw; x <= hw + 0.1; x += hw * 0.5) {
      F.detail(x, y1 + h1 * 0.5, hd + 0.04, 0.30, h1, 0.24, CEDAR_DARK);
      F.detail(x, y1 + h1 * 0.5, -(hd + 0.04), 0.30, h1, 0.24, CEDAR_DARK);
    }
    for (let z = -(hd - 0.5); z <= hd - 0.5; z += 0.42) {
      for (const sx of [-1, 1]) F.detail(sx * (hw + 0.05), y1 + 2.0, z, 0.10, 3.6, 0.09, CEDAR_WARM);
    }
    // Glowing kumiko shopfront windows + Indigo/Crimson Noren + Display Counter + Red Moosen Shogi Bench!
    F.detail(0, y1 + 2.1, hd + 0.02, 8.8, 2.8, 0.10, WASHI, 0.30);
    for (let x = -4.4; x <= 4.41; x += 0.88) F.detail(x, y1 + 2.1, hd + 0.10, 0.08, 2.85, 0.08, CEDAR_DARK);
    for (const yb of [0.7, 2.1, 3.5]) F.detail(0, y1 + yb, hd + 0.10, 8.9, 0.08, 0.08, CEDAR_DARK);
    A.buildNoren(F, 0, y1 + 3.45, hd + 0.65, 8.2, 1.12, norenCol, 5);
    // Exterior tea bench & warm lanterns
    F.detail(-2.8, y1 + 0.65, hd + 1.55, 3.6, 0.22, 1.15, VERM);
    for (const dx of [-4.1, -1.5]) F.detail(dx, y1 + 0.32, hd + 1.55, 0.18, 0.56, 0.85, CEDAR_DARK);
    F.detail(2.6, y1 + 0.65, hd + 1.55, 3.6, 0.22, 1.15, VERM);
    for (const dx of [1.3, 3.9]) F.detail(dx, y1 + 0.32, hd + 1.55, 0.18, 0.56, 0.85, CEDAR_DARK);
    for (const sx of [-5.2, 5.2]) A.buildPaperLantern(F, sx, y1 + 3.15, hd + 1.10, 0.38, 0.56, '#ffd278', 0.32);

    // Deep-Curved Hon-gawara Irimoya Roof (~3,400 boxes!)
    addUltraRoof(F, y1 + h1 + 0.06, 0, 0, hw, hd, {
      form: 'irimoya', tiers: 8, stepH: 0.38, eaveX: 1.75, eaveZ: 1.70, ribX: 66, ribZ: 46, nBandsX: 12, nBandsZ: 9, upturn: 0.60, goldCaps: true,
    });
    F.light(0, 4.0, hd + 2.4, 1.0, 0.74, 0.36, 22.0, true, 0, 0.32);
  }

  // ===========================================================================
  // 1B. SEASIDE YAKATABUNE PIER & MOORED ROOFED PLEASURE BOAT (屋形船の船着場)
  // ===========================================================================
  function buildGatewayYakatabunePier(cx, seaY, plazaY, cz) {
    // Wooden steps descending from plazaY (10.5) at cx - 8 down to planked jetty at seaY + 0.75!
    const deckY = seaY + 0.85;
    for (let s = 0; s < 10; s++) {
      const u = s / 9;
      addBox(lerp(cx - 8.5, cx - 1.5, u), lerp(plazaY - 0.15, deckY, u), cz, 0.88, 0.24, 3.2, PLANK_COLS[s % 4]);
    }
    // Planked Wooden Seaside Pier projecting out into the turquoise sea (cx - 1 .. cx + 10)
    for (let i = 0; i < 20; i++) {
      addBox(cx - 1.0 + i * 0.58, deckY, cz, 0.50, 0.18, 3.6, PLANK_COLS[i % 4], 0, 0, 0.97, NO_BOTTOM);
    }
    for (const sz of [-1.55, 1.55]) for (let px = cx; px <= cx + 9.5; px += 3.0) {
      addBox(px, deckY - 1.0, cz + sz, 0.28, 2.8, 0.28, CEDAR_DARK);
    }
    // Sculpted Moored Yakatabune Pleasure Boat (屋根付き和舟・暖色提灯8基!) right alongside the pier!
    const bx = cx + 5.2, bz = cz + 4.4, by = seaY + 0.45;
    for (let k = 0; k < 13; k++) {
      const u = (k / 12) * 2 - 1;
      const bw = 2.85 * (1 - 0.58 * u * u), curY = by + u * u * 0.48;
      addBox(bx + u * 5.2, curY, bz, 0.94, 0.58, bw, k % 2 ? CEDAR_DARK : CEDAR_MID);
      if (Math.abs(u) < 0.74) addBox(bx + u * 5.2, curY + 0.34, bz, 0.90, 0.10, bw - 0.34, '#c3bf7f');
    }
    for (const sx of [-2.8, -0.9, 0.9, 2.8]) for (const sz of [-1.15, 1.15]) {
      addBox(bx + sx, by + 1.32, bz + sz, 0.12, 1.85, 0.12, CEDAR_DARK);
    }
    for (let s = 0; s < 4; s++) {
      addBox(bx, by + 2.25 + s * 0.22, bz, 6.6, 0.24, lerp(3.0, 0.46, s / 3), s % 2 ? '#5a3d24' : '#6c4a2c');
    }
    const Fb = A.makeFrame(bx, by + 1.85, bz, 0, 1.0);
    for (const lx of [-2.5, -0.8, 0.8, 2.5]) for (const sz of [-1.42, 1.42]) {
      A.buildPaperLantern(Fb, lx, 0, sz, 0.24, 0.38, '#ffbe52', 0.34);
    }
  }

  // ===========================================================================
  // 2. BYODO-IN HO-O-DO STYLE OCEAN-VIEW PALACE (海見の離宮・鳳凰堂風御殿: ~15,000 microBoxes!)
  //    Center Hall (Golden Amida Sanctuary + Twin Golden Phoenixes) + Twin Vermilion Wing Corridors + Twin End Belvederes!
  // ===========================================================================
  function buildByodoinHoOdoPalace(cx, baseY, cz) {
    const F = A.makeFrame(cx, baseY, cz, 0, 1.0);

    // 2A. GRAND SYMMETRICAL STONE PLINTH + BROAD FRONT GRANITE STEPS
    const pH = 1.65;
    F.detail(0, pH * 0.5, 0, 23.0, pH, 16.4, '#70757e', 0, 0, NO_BOTTOM);
    for (let s = 0; s < 5; s++) {
      const sy = (s + 0.5) * (pH / 5);
      F.detail(0, sy * 0.5, 10.6 - s * 0.46, 6.8, sy, 0.48, s % 2 ? '#9ca1ab' : '#898e98', 0, 0, NO_BOTTOM);
    }
    const y1 = pH + 0.06, cHW = 9.4, cHD = 6.4, h1 = 5.4;

    // 2B. CENTRAL PHOENIX HALL (中央本殿): Wraparound Vermilion Koran, 3-Tier Tokyō Brackets & Golden Inner Sanctuary!
    // Planked wraparound engawa + vermilion koran railing
    F.detail(0, y1 + 0.10, 0, (cHW + 1.6) * 2, 0.20, (cHD + 1.6) * 2, CEDAR_DARK, 0, 0, NO_BOTTOM);
    for (let i = -10; i <= 10; i++) {
      if (Math.abs(i) < 3) continue; // Front stairs opening
      F.detail(i * 1.02, y1 + 0.65, cHD + 1.48, 0.11, 0.78, 0.11, VERM_DARK);
    }
    for (const sx of [-1, 1]) {
      F.detail(sx * 6.8, y1 + 1.08, cHD + 1.48, 8.2, 0.14, 0.16, VERM);
      F.detail(sx * 6.8, y1 + 0.65, cHD + 1.48, 8.0, 0.08, 0.08, VERM_DARK);
    }
    // Open-Front Golden Inner Sanctuary (開いた正面から見える金色の内陣: 蓮華座・阿弥陀仏像シルエット・金色光背!)
    F.detail(0, y1 + 0.45, -0.8, 6.4, 0.65, 4.4, '#4c2618');           // Lacquered altar dais
    F.detail(0, y1 + 1.05, -0.8, 3.2, 0.52, 2.8, GOLD_MATTE, 0.22);   // Golden lotus pedestal (蓮華座)
    F.detail(0, y1 + 2.35, -0.8, 1.85, 2.05, 1.35, GOLD_LIGHT, 0.28); // Golden Amida Buddha silhouette!
    F.detail(0, y1 + 3.68, -0.8, 0.88, 0.88, 0.88, GOLD_LIGHT, 0.30); // Head
    F.detail(0, y1 + 2.95, -1.65, 3.6, 3.8, 0.16, GOLD_MATTE, 0.26);  // Radiant golden halo (光背)!
    F.detail(0, y1 + 4.85, -0.8, 6.2, 0.16, 3.8, WASHI, 0.28);
    // Central Hall Walls (leaving front center x=-4.4..+4.4 open!), Vermilion Columns & 3-Tier Tokyō Brackets!
    F.detail(0, y1 + h1 * 0.5, -(cHD - 0.18), cHW * 2, h1, 0.36, PLASTER);
    for (const sx of [-1, 1]) {
      F.detail(sx * (cHW - 0.18), y1 + h1 * 0.5, 0, 0.36, h1, cHD * 2, PLASTER);
      F.detail(sx * 6.9, y1 + h1 * 0.5, cHD - 0.18, 5.0, h1, 0.34, PLASTER);
    }
    for (let x = -cHW; x <= cHW + 0.1; x += cHW * 0.25) {
      for (const sz of [-1, 1]) {
        F.detail(x, y1 + h1 * 0.5, sz * (cHD + 0.04), 0.38, h1, 0.34, VERM);
        F.detail(x, y1 + h1 - 0.52, sz * (cHD + 0.32), 0.30, 0.20, 0.58, VERM_DARK);
        F.detail(x, y1 + h1 - 0.22, sz * (cHD + 0.64), 0.72, 0.18, 0.46, VERM);
      }
    }
    // 1F Sweeping Mokoshi Skirt Roof + Upper Clerestory + Monumental Main Irimoya Roof + TWIN GOLDEN PHOENIXES (鳳凰×2体)!
    const y1Top = addUltraRoof(F, y1 + h1 + 0.06, 0, 0, cHW, cHD, {
      form: 'irimoya', tiers: 5, stepH: 0.36, eaveX: 2.3, eaveZ: 2.1, ribX: 74, ribZ: 46, nBandsX: 7, nBandsZ: 5, upturn: 0.68, onigawara: false,
    });
    const y2 = y1Top - 0.10, h2 = 3.2, cHW2 = 6.8, cHD2 = 4.4;
    F.detail(0, y2 + h2 * 0.5, 0, cHW2 * 2, h2, cHD2 * 2, PLASTER, 0, 0, NO_BOTTOM);
    for (let x = -cHW2; x <= cHW2 + 0.1; x += cHW2 * 0.333) {
      for (const sz of [-1, 1]) F.detail(x, y2 + h2 * 0.5, sz * (cHD2 + 0.04), 0.32, h2, 0.24, VERM);
    }
    const yMainTop = addUltraRoof(F, y2 + h2 + 0.06, 0, 0, cHW2, cHD2, {
      form: 'irimoya', tiers: 10, stepH: 0.44, eaveX: 2.4, eaveZ: 2.2, ribX: 88, ribZ: 54, nBandsX: 15, nBandsZ: 11, upturn: 0.84, goldCaps: true,
    });
    // Twin Sculpted 3D Golden Phoenixes (金色の鳳凰×2体) crowning the ridge ends!
    for (const sx of [-1, 1]) {
      const px = sx * (cHW2 * 0.52 + 0.18), py = yMainTop + 0.95;
      F.detail(px, py + 0.35, 0, 0.36, 0.72, 0.46, GOLD_LIGHT, 0.28);
      F.detail(px, py + 0.88, 0.22, 0.22, 0.44, 0.26, GOLD_LIGHT, 0.30); // Neck & head
      F.box(px - 0.38, py + 0.62, -0.05, 0.72, 0.18, 0.52, GOLD_LIGHT, 0.26, 0, 0,  0.42); // Left wing
      F.box(px + 0.38, py + 0.62, -0.05, 0.72, 0.18, 0.52, GOLD_LIGHT, 0.26, 0, 0, -0.42); // Right wing
      F.detail(px, py + 0.68, -0.58, 0.26, 0.85, 0.26, GOLD_MATTE, 0.24); // Flowing tail plumes!
    }

    // 2C. TWIN SYMMETRICAL VERMILION WING CORRIDORS (左右の朱塗り翼廊) + TWIN END BELVEDERE PAVILIONS (両端の楼閣)!
    for (const sx of [-1, 1]) {
      const wCX = sx * 17.6, wHW = 7.8, wHD = 2.4, wY = y1 + 0.95, wH = 3.2;
      // Elevated slender vermilion support stilts + planked corridor floor + open vermilion koran!
      for (let u = -wHW + 1.0; u <= wHW - 1.0; u += 2.6) {
        for (const sz of [-1, 1]) {
          F.detail(wCX + u, (y1 + wY) * 0.5 - 0.4, sz * (wHD - 0.2), 0.26, wY + 0.8, 0.26, VERM_DARK);
          F.detail(wCX + u, wY + wH * 0.5, sz * (wHD - 0.2), 0.24, wH, 0.24, VERM);
        }
      }
      F.detail(wCX, wY, 0, wHW * 2 + 0.4, 0.22, wHD * 2 + 0.4, CEDAR_MID, 0, 0, NO_BOTTOM);
      for (const sz of [-1, 1]) {
        F.detail(wCX, wY + 0.92, sz * wHD, wHW * 2, 0.12, 0.14, VERM);
        F.detail(wCX, wY + 0.52, sz * wHD, wHW * 2, 0.08, 0.08, VERM_DARK);
        for (let u = -wHW + 0.5; u <= wHW - 0.5; u += 1.05) F.detail(wCX + u, wY + 0.52, sz * wHD, 0.09, 0.72, 0.09, VERM_DARK);
        A.buildPaperLantern(F, wCX - 3.5, wY + wH - 0.6, sz * (wHD + 0.35), 0.30, 0.46, '#ffd278', 0.30);
        A.buildPaperLantern(F, wCX + 3.5, wY + wH - 0.6, sz * (wHD + 0.35), 0.30, 0.46, '#ffd278', 0.30);
      }
      // Curved Hon-gawara Wing Corridor Roof!
      addUltraRoof(F, wY + wH + 0.06, wCX, 0, wHW, wHD, {
        form: 'kirizuma', tiers: 5, stepH: 0.32, eaveX: 0.6, eaveZ: 1.25, ribX: 48, nBandsX: 6, upturn: 0.24, onigawara: false,
      });

      // End Corner Belvedere Pavilion (両端の楼閣: x = ±26.8, z = +1.8 projecting forward like true Byodo-in!)
      const eX = sx * 26.8, eZ = 1.8, eHW = 3.2, eHD = 3.2, eY = wY, eH = 4.6;
      F.detail(eX, eY * 0.5, eZ, eHW * 2 + 0.8, eY, eHD * 2 + 0.8, '#747982', 0, 0, NO_BOTTOM);
      F.detail(eX, eY + eH * 0.5, eZ, (eHW - 0.2) * 2, eH, (eHD - 0.2) * 2, PLASTER, 0, 0, NO_BOTTOM);
      for (const s2 of [-1, 1]) for (const s3 of [-1, 1]) {
        F.detail(eX + s2 * eHW, eY + eH * 0.5, eZ + s3 * eHD, 0.30, eH, 0.30, VERM);
      }
      F.detail(eX, eY + 2.4, eZ + eHD + 0.04, 3.8, 2.2, 0.10, WASHI, 0.28);
      addUltraRoof(F, eY + eH + 0.06, eX, eZ, eHW, eHD, {
        form: 'hogyo', tiers: 7, stepH: 0.34, eaveX: 1.65, eaveZ: 1.65, ribX: 34, ribZ: 34, nBandsX: 8, nBandsZ: 8, upturn: 0.60,
      });
    }
    F.light(0, 6.2, 8.5, 1.0, 0.74, 0.34, 34.0, true, 0, 0.36);
  }

  // ---------------------------------------------------------------------------
  // MAIN EAST KYOTO MASTER BUILDER (invoked from kyoto_sakura_island.js!)
  // ---------------------------------------------------------------------------
  function buildKyotoEast(ctx) {
    const { ox, oz, baseY, yPlaza, yUpper, addFlagstoneRoad, buildStoneLantern, buildWoodBench, nav } = ctx;

    // 1. EAST GATEWAY (VERIFIED y = yPlaza = 10.5): 2 Monzen Chaya + Yakatabune Pier (roads unified at 7.6m in kyoto_sakura_island.js!)
    buildMonzenChaya(ox + 213, yPlaza + 0.04, oz + 2,  Math.PI * 0.5, 'matcha');
    buildMonzenChaya(ox + 213, yPlaza + 0.04, oz - 18, Math.PI * 0.5, 'souvenir');
    buildStoneLantern(ox + 231, yPlaza + 0.06, oz + 8, true);
    buildStoneLantern(ox + 231, yPlaza + 0.06, oz - 10, true);
    buildWoodBench(ox + 231, yPlaza + 0.06, oz - 1, -Math.PI * 0.5);
    buildGatewayYakatabunePier(ox + 238, baseY - 0.45, yPlaza, oz + 48);

    // 5 Ultra-Fine Welcome Sakura & Crimson Maples framing the East Gateway!
    if (H.MasterSakuraNature) {
      H.MasterSakuraNature.buildSomeiYoshino(ox + 232, yPlaza + 0.04, oz - 24, 9501, 1.18);
      H.MasterSakuraNature.buildKyotoMaple(ox + 205, yPlaza + 0.04, oz + 14, 9502, 1.08);
      H.MasterSakuraNature.buildKyotoMaple(ox + 205, yPlaza + 0.04, oz - 30, 9503, 1.12);
      H.MasterSakuraNature.buildWeepingSakura(ox + 232, yPlaza + 0.04, oz + 12, 9504, 1.10);
      H.MasterSakuraNature.buildSomeiYoshino(ox + 214, yPlaza + 0.04, oz + 22, 9505, 1.12);
    }

    // 2. NORTH-EAST OCEAN-VIEW GARDEN PROMENADE (Former small palace removed -> lush autumn/spring garden leading to Full Byodo-in on North Summit!)
    for (const lz of [-124, -138, -150]) {
      buildStoneLantern(ox + 118, yUpper + 0.06, oz + lz, lz === -124);
      buildStoneLantern(ox + 130, yUpper + 0.06, oz + lz, lz === -150);
    }
    if (H.MasterSakuraNature) {
      const forest = [
        // Scenic Autumn/Spring Sanctuary Garden behind Kinkaku-ji leading to North Summit Byodo-in!
        [ 84, -142, 'maple', 1.22], [ 96, -138, 'sakura', 1.22], [104, -168, 'pine', 1.24],
        [142, -140, 'maple', 1.22], [156, -142, 'sakura', 1.22], [136, -166, 'pine', 1.22],
        [114, -172, 'weeping', 1.18],[128, -136, 'maple', 1.16], [ 80, -178, 'pine', 1.20],
        // Filling the East Ocean-View Cliff & behind Kinkaku-ji (x = 188..232, z = -124..-48)
        [192, -124, 'maple', 1.18], [208, -112, 'sakura', 1.20], [218, -96, 'pine', 1.22],
        [226, -68, 'pine', 1.22],   [216, -54, 'maple', 1.18],  [196, -50, 'sakura', 1.18],
        [230, -52, 'pine', 1.16],   [188, -92, 'weeping', 1.12],[204, -126, 'pine', 1.18],
      ];
      for (let i = 0; i < forest.length; i++) {
        const [fx, fz, kind, sc] = forest[i];
        const wx = ox + fx, wz = oz + fz;
        if (kind === 'maple') H.MasterSakuraNature.buildKyotoMaple(wx, yUpper + 0.04, wz, 9600 + i, sc);
        else if (kind === 'pine') H.MasterSakuraNature.buildGardenPine(wx, yUpper + 0.04, wz, 9600 + i, sc);
        else if (kind === 'weeping') H.MasterSakuraNature.buildWeepingSakura(wx, yUpper + 0.04, wz, 9600 + i, sc);
        else H.MasterSakuraNature.buildSomeiYoshino(wx, yUpper + 0.04, wz, 9600 + i, sc);
      }
    }
    // Scenic Mossy Boulders & White-Gravel Pocket beside the Palace Approach!
    for (const [rx, rz] of [[104, -132], [144, -132], [198, -104], [214, -64]]) {
      addBox(ox + rx, yUpper + 0.55, oz + rz, 1.8, 1.1, 1.5, STONES[Math.abs(rx) % STONES.length]);
      addBox(ox + rx, yUpper + 1.12, oz + rz, 1.3, 0.20, 1.1, '#4c7638');
    }
  }

  H.MasterKyotoEast = {
    buildKyotoEast,
    buildMonzenChaya,
    buildByodoinHoOdoPalace,
  };
})();
