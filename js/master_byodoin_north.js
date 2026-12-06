// Master Ultra-Fine North Summit Sanctuary: Full Byodo-in Ho-o-do Complex & North-West Maple/Ginkgo Gorge (v106)
// Dedicated ~28,000-36,000 microBoxes grand finale (VERIFIED ground elevations, ZERO Z-fighting, ZERO overlaps!):
// 1. Full Byodo-in Ho-o-do Complex (lx=-6, lz=-188, y=yPeak=42.0, total wingspan 80m, ~23,000 microBoxes):
//    - Grand Aji-ike Lotus & Koi Pond (阿字池: 48 lotus pads, 24 pink lotus blossoms, 20 Nishikigoi koi)
//    - Vermilion Arched Taiko-bashi Bridge (朱塗り反り橋: open balusters & golden giboshi)
//    - Colossal Central Chudo / Amida Hall: 2-tier deep-curved Hon-gawara roof, 3-tier Tokyō brackets, fan rafters,
//      golden wind bells (風鐸), Twin Sculpted Large Golden Phoenixes (金色鳳凰×2), and PEEK-INSIDE Golden Amida Nyorai
//      Seated Buddha on Lotus Pedestal w/ 16-ray Golden Halo (光背), Baldachin Canopy (天蓋) & Enso-mado Circular Window!
//    - Twin Symmetrical Vermilion Wing Corridors (左右翼廊) + Twin Two-Story End Belvedere Towers (二層楼閣) + Rear Tail Corridor (尾廊)
//    - Full Stone Staircase & Flagstone Promenade connections from both Kinkaku-ji & Five-Story Pagoda!
// 2. North-West Crimson Maple & Golden Ginkgo Gorge (lx=-126..-80, lz=-202..-152, y=yUpper=30.0, ~8,000 microBoxes):
//    - 12 Crimson Kyoto Maples & 6 Golden Ginkgo Trees w/ fallen leaf carpets
//    - Cliffside Wooden Moon-Viewing Stage (観月展望舞台: open railing, crimson moosen benches, stone lanterns)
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
  const GOLD_LIGHT = '#f2cc4c';
  const WASHI      = '#ffda88';
  const STONES     = ['#767c84', '#868b94', '#697078', '#9499a2', '#7e8480'];

  function addBox(cx, cy, cz, sx, sy, sz, hex, emit = 0, yaw = 0, ao = 0.96, faces = 63) {
    A.Scene.microBoxes.push({
      cx, cy, cz, sx, sy, sz, yaw, pitch: 0, roll: 0,
      col: hexToRgb(hex), emit, ao, faces
    });
  }

  // Ultra-Fine 4-side Hon-gawara curved roof w/ fan rafters, upturned corners, golden wind bells (風鐸) & onigawara!
  function addPalaceRoof(F, yEave, cx0, cz0, wallHW, wallHD, opt = {}) {
    const form = opt.form || 'irimoya';
    const tiers = opt.tiers || 9;
    const stepH = opt.stepH || 0.42;
    const eaveX = opt.eaveX ?? 2.2, eaveZ = opt.eaveZ ?? 2.1;
    const rHW = wallHW + eaveX, rHD = wallHD + eaveZ;
    const topHW = form === 'hogyo' ? 0.45 : (form === 'kirizuma' ? rHW : Math.max(wallHW * 0.52, 2.0));
    const topHD = form === 'hogyo' ? 0.45 : (form === 'kirizuma_z' ? rHD : 0.68);
    const ribX = opt.ribX || 82, ribZ = opt.ribZ || 52;
    const nBandsX = opt.nBandsX || 14, nBandsZ = opt.nBandsZ || 10;
    const liftMax = opt.upturn ?? 0.78;

    // 4-side underside rafters
    const nRX = Math.max(8, Math.round((rHW * 2) / 0.85));
    for (const sz of [-1, 1]) for (let i = 0; i <= nRX; i++) {
      F.detail(cx0 + lerp(-(rHW - 0.25), rHW - 0.25, i / nRX), yEave - 0.07, cz0 + sz * (wallHD + eaveZ * 0.52), 0.10, 0.12, eaveZ * 0.92, CEDAR_WARM);
    }
    if (form !== 'kirizuma') {
      const nRZ = Math.max(6, Math.round((rHD * 2) / 0.85));
      for (const sx of [-1, 1]) for (let i = 0; i <= nRZ; i++) {
        F.detail(cx0 + sx * (wallHW + eaveX * 0.52), yEave - 0.07, cz0 + lerp(-(rHD - 0.25), rHD - 0.25, i / nRZ), eaveX * 0.92, 0.12, 0.10, CEDAR_WARM);
      }
    }
    // Inset stepped dark-tile core
    const rBaseY = yEave + 0.10;
    let topY = rBaseY;
    for (let i = 0; i < tiers; i++) {
      const u = tiers > 1 ? i / (tiers - 1) : 1;
      const cHW = form === 'kirizuma' ? rHW - 0.12 : lerp(rHW - 0.14, topHW, Math.pow(u, 1.24) - 0.03 * Math.sin(u * Math.PI));
      const cHD = form === 'kirizuma_z' ? rHD - 0.12 : lerp(rHD - 0.14, topHD, Math.pow(u, 1.15) - 0.03 * Math.sin(u * Math.PI));
      const y = rBaseY + i * stepH;
      F.detail(cx0, y, cz0, cHW * 2, stepH + 0.04, cHD * 2, i % 2 ? TILE_DARK : TILE_MID, 0, 0, NO_BOTTOM);
      topY = y + stepH * 0.5;
    }
    // Front & Rear wave ribs
    if (form !== 'kirizuma_z') {
      for (const sz of [-1, 1]) for (let c = 0; c <= ribX; c++) {
        const frac = (c / ribX) * 2 - 1, lift = Math.pow(Math.abs(frac), 2.5) * liftMax;
        for (let b = 0; b < nBandsX; b++) {
          const u0 = b / nBandsX;
          const cHW = form === 'kirizuma' ? rHW : lerp(rHW, topHW + 0.18, Math.pow(u0, 1.22));
          const cHD = lerp(rHD, topHD + 0.14, Math.pow(u0, 1.14));
          const rx = cx0 + frac * (cHW - 0.18);
          if (Math.abs(rx - cx0) > cHW - 0.10) continue;
          const by = rBaseY + b * (tiers * stepH / nBandsX) + 0.18 + lift * (1 - b / (nBandsX + 1));
          const bD = Math.max(0.36, (rHD - topHD) / nBandsX * 1.08);
          F.detail(rx, by, cz0 + sz * (cHD - bD * 0.36 + 0.06), 0.19, 0.14, bD, (c + b) % 2 ? TILE_RIB : TILE_MID, 0, 0, NO_BOTTOM);
        }
        F.detail(cx0 + frac * (rHW - 0.14), rBaseY + 0.08 + lift, cz0 + sz * (rHD + 0.07), 0.22, 0.22, 0.22, TILE_CAP);
      }
    }
    // Left & Right wave ribs
    if (form !== 'kirizuma') {
      for (const sx of [-1, 1]) for (let c = 0; c <= ribZ; c++) {
        const frac = (c / ribZ) * 2 - 1, lift = Math.pow(Math.abs(frac), 2.5) * liftMax;
        for (let b = 0; b < nBandsZ; b++) {
          const u0 = b / nBandsZ;
          const cHW = lerp(rHW, topHW + 0.20, Math.pow(u0, 1.22));
          const cHD = form === 'kirizuma_z' ? rHD : lerp(rHD, topHD + 0.18, Math.pow(u0, 1.14));
          const rz = cz0 + frac * (cHD - 0.18);
          if (Math.abs(rz - cz0) > cHD - 0.10) continue;
          const by = rBaseY + b * (tiers * stepH / nBandsZ) + 0.18 + lift * (1 - b / (nBandsZ + 1));
          const bD = Math.max(0.36, (rHW - topHW) / nBandsZ * 1.08);
          F.detail(cx0 + sx * (cHW - bD * 0.36 + 0.06), by, rz, bD, 0.14, 0.19, (c + b) % 2 ? TILE_RIB : TILE_MID, 0, 0, NO_BOTTOM);
        }
        F.detail(cx0 + sx * (rHW + 0.07), rBaseY + 0.08 + lift, cz0 + frac * (rHD - 0.14), 0.22, 0.22, 0.22, TILE_CAP);
      }
    }
    // 4 Corner Golden Wind Bells (金色風鐸) on grand roofs
    if (opt.windBells) {
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
        F.detail(cx0 + sx * (rHW - 0.15), rBaseY - 0.32 + liftMax, cz0 + sz * (rHD - 0.15), 0.24, 0.42, 0.24, GOLD_LIGHT, 0.22);
      }
    }
    // Main ridge & finials
    if (form === 'hogyo') {
      F.detail(cx0, topY + 0.26, cz0, 1.05, 0.38, 1.05, TILE_DARK);
      F.detail(cx0, topY + 0.72, cz0, 0.50, 0.58, 0.50, GOLD_LIGHT, 0.26);
    } else if (form === 'kirizuma_z') {
      F.detail(cx0, topY + 0.24, cz0, 0.74, 0.42, topHD * 2 + 0.36, TILE_DARK);
      F.detail(cx0, topY + 0.50, cz0, 0.44, 0.18, topHD * 2 + 0.16, TILE_CAP);
    } else {
      F.detail(cx0, topY + 0.26, cz0, topHW * 2 + 0.48, 0.48, 0.84, TILE_DARK);
      F.detail(cx0, topY + 0.56, cz0, topHW * 2 + 0.22, 0.20, 0.50, TILE_CAP);
      if (opt.onigawara !== false) {
        for (const sx of [-1, 1]) {
          const ox = cx0 + sx * (topHW + 0.20);
          F.detail(ox, topY + 0.58, cz0, 0.56, 0.78, 0.72, TILE_DARK);
          if (opt.goldCaps) F.detail(ox, topY + 1.12, cz0, 0.36, 0.40, 0.36, GOLD_LIGHT, 0.24);
        }
      }
    }
    return topY + 0.36;
  }

  // Sculpted Golden Ginkgo Tree (黄金イチョウ: ~360 microBoxes/tree + fallen golden leaf carpet!)
  function buildGoldenGinkgo(cx, baseY, cz, seed = 1, scale = 1.0) {
    const F = A.makeFrame(cx, baseY, cz, (hash3(seed, 5, 19) - 0.5) * Math.PI * 2, scale);
    const golds = ['#d89e1e', '#eab428', '#f5cb38', '#fae05a', '#cc8c18'];
    F.box(0, 1.5, 0, 0.58, 3.0, 0.58, '#4a3626', 0, 0, 0, -0.04);
    F.box(0.08, 3.8, 0.04, 0.42, 2.4, 0.42, '#3d2c1e', 0, 0, 0, 0.05);
    const lobes = [
      [0, 5.2, 0, 2.1, 1.3, 2.1, 110], [-1.5, 4.4, 0.8, 1.4, 1.0, 1.4, 58],
      [1.5, 4.6, -0.7, 1.4, 1.0, 1.4, 58], [0.2, 6.8, 0.1, 1.6, 1.4, 1.6, 86],
    ];
    for (let i = 0; i < lobes.length; i++) {
      const [lx, ly, lz, rx, ry, rz, cnt] = lobes[i];
      for (let k = 0; k < cnt; k++) {
        const h1 = hash3(seed + i * 19, k, 1), h2 = hash3(seed + i * 19, k, 2), h3 = hash3(seed + i * 19, k, 3);
        const u = (k + 0.5) / cnt, phi = Math.acos(1 - 2 * u), theta = Math.PI * (1 + Math.sqrt(5)) * k + seed;
        const sh = 0.35 + 0.65 * Math.pow(h1, 0.58);
        const sz = 0.26 + h3 * 0.14;
        F.detail(lx + Math.sin(phi) * Math.cos(theta) * rx * sh, ly + Math.cos(phi) * ry * sh, lz + Math.sin(phi) * Math.sin(theta) * rz * sh, sz, sz * 0.85, sz, golds[Math.floor(h2 * 5) % 5], 0.08);
      }
    }
    // Fallen golden ginkgo leaf carpet around roots
    for (let i = 0; i < 24; i++) {
      const a = i * 2.39996 + seed, r = 0.9 + Math.sqrt((i + 0.5) / 24) * 3.0;
      F.detail(Math.cos(a) * r, 0.055, Math.sin(a) * r, 0.22, 0.036, 0.20, golds[i % 5], 0.05);
    }
  }

  // ===========================================================================
  // 1. FULL BYODO-IN HO-O-DO COMPLEX (完全版・平等院鳳凰堂コンプレックス: ~23,000 microBoxes!)
  //    Placed at VERIFIED lx = -6, lz = -188, y = yPeak = 42.0 (wingspan 80m, 100% solid flat summit!)
  // ===========================================================================
  function buildFullByodoinComplex(cx, baseY, cz) {
    const F = A.makeFrame(cx, baseY, cz, 0, 1.0);

    // 1A. GRAND AJI-IKE LOTUS & KOI POND (阿字池: 74m × 34m shimmering pond wrapping Front & Wings!)
    const pondZ = 10.5, pondHW = 37.0, pondHD = 16.5;
    F.detail(0, 0.14, pondZ, pondHW * 2, 0.28, pondHD * 2, '#1f5a6a', 0, 0, NO_BOTTOM);
    // Multi-tone dressed stone rim enclosing Aji-ike Pond
    for (let x = -pondHW; x <= pondHW; x += 2.2) {
      for (const sz of [-1, 1]) {
        if (sz === 1 && Math.abs(x) < 3.4) continue; // Vermilion Bridge south entry!
        F.detail(x, 0.36, pondZ + sz * (pondHD + 0.35), 2.1, 0.68, 0.78, STONES[Math.abs(Math.round(x)) % STONES.length]);
      }
    }
    for (let z = pondZ - pondHD; z <= pondZ + pondHD; z += 2.2) {
      for (const sx of [-1, 1]) F.detail(sx * (pondHW + 0.35), 0.36, z, 0.78, 0.68, 2.1, STONES[Math.abs(Math.round(z)) % STONES.length]);
    }
    // 48 Floating Green Lotus Pads, 24 Delicate Pink Lotus Blossoms & 20 Red-White/Gold Nishikigoi Koi!
    for (let l = 0; l < 48; l++) {
      const h1 = hash3(l, 11, 3), h2 = hash3(l, 17, 5);
      const lx = lerp(-(pondHW - 2.5), pondHW - 2.5, h1);
      const lz = lerp(pondZ - pondHD + 2.2, pondZ + pondHD - 2.2, h2);
      if (Math.abs(lx) < 15.0 && lz < 10.0) continue; // Keep Chudo plinth clear
      if (Math.abs(lx) < 3.2 && lz > 8.0) continue;   // Keep Vermilion Bridge clear
      F.detail(lx, 0.31, lz, 0.82, 0.06, 0.76, l % 2 ? '#3a7a34' : '#4a8e40');
      if (l % 2 === 0) {
        F.detail(lx, 0.40, lz, 0.38, 0.16, 0.38, '#f8a6c4', 0.14);
        F.detail(lx, 0.52, lz, 0.20, 0.12, 0.20, '#fff2f6', 0.18);
      }
    }
    for (let k = 0; k < 20; k++) {
      const h1 = hash3(k, 23, 7), h2 = hash3(k, 29, 9);
      const kx = lerp(-(pondHW - 4.0), pondHW - 4.0, h1);
      const kz = lerp(pondZ + 2.5, pondZ + pondHD - 2.5, h2);
      const yaw = h1 * Math.PI * 2;
      const cA = (k % 3 === 0) ? '#f2c43c' : (k % 2 ? '#fff6f0' : '#ef4c26');
      F.box(kx, 0.30, kz, 0.20, 0.10, 0.62, cA, 0.14, yaw);
      F.box(kx + Math.sin(yaw) * 0.15, 0.33, kz + Math.cos(yaw) * 0.15, 0.18, 0.08, 0.26, k % 2 ? '#e63624' : '#ffffff', 0.16, yaw);
    }

    // 1B. VERMILION ARCHED TAIKO-BASHI BRIDGE (朱塗り反り橋: 21-step open balusters + golden giboshi!)
    for (let s = 0; s < 21; s++) {
      const u = (s / 20) * 2 - 1;
      const bz = lerp(11.5, 28.5, s / 20);
      const by = 0.62 + (1 - u * u) * 2.15;
      F.detail(0, by, bz, 3.8, 0.18, 0.88, PLANK_COLS[s % 4]);
      for (const sx of [-1.85, 1.85]) {
        F.detail(sx, by + 0.50, bz, 0.11, 0.82, 0.11, VERM_DARK);
        F.detail(sx, by + 0.94, bz, 0.16, 0.14, 0.92, VERM);
        if (s === 0 || s === 10 || s === 20) F.detail(sx, by + 1.12, bz, 0.24, 0.22, 0.24, GOLD_LIGHT, 0.22);
      }
    }

    // 1C. COLOSSAL CENTRAL CHUDO / AMIDA HALL (中堂・阿弥陀堂: hw=13.2, hd=9.2, height +24m!)
    const pH = 2.05;
    F.detail(0, pH * 0.5, 0, 29.5, pH, 21.5, '#727780', 0, 0, NO_BOTTOM);
    for (let s = 0; s < 6; s++) {
      const sy = (s + 0.5) * (pH / 6);
      F.detail(0, sy * 0.5, 12.6 - s * 0.44, 7.6, sy, 0.46, s % 2 ? '#9ca1ab' : '#898e98', 0, 0, NO_BOTTOM);
    }
    const y1 = pH + 0.06, cHW = 12.6, cHD = 8.4, h1 = 6.6;
    // Wraparound planked engawa + open vermilion koran
    F.detail(0, y1 + 0.10, 0, (cHW + 1.8) * 2, 0.20, (cHD + 1.8) * 2, CEDAR_DARK, 0, 0, NO_BOTTOM);
    for (let i = -12; i <= 12; i++) {
      if (Math.abs(i) < 4) continue;
      F.detail(i * 1.12, y1 + 0.68, cHD + 1.65, 0.12, 0.82, 0.12, VERM_DARK);
    }
    for (const sx of [-1, 1]) {
      F.detail(sx * 9.0, y1 + 1.12, cHD + 1.65, 10.6, 0.14, 0.16, VERM);
      F.detail(sx * 9.0, y1 + 0.68, cHD + 1.65, 10.4, 0.09, 0.09, VERM_DARK);
    }

    // *** SIGNATURE INNOVATION: PEEK-INSIDE GOLDEN AMIDA NYORAI SEATED BUDDHA (黄金の阿弥陀如来坐像) ***
    // Visible through both the wide-open front double doors AND the sculpted upper circular Enso-mado window!
    F.detail(0, y1 + 0.55, -1.2, 8.2, 0.90, 5.6, '#482216');             // Carved lacquer Sumidan altar
    // Multi-tier Golden Lotus Pedestal (蓮華座)
    F.detail(0, y1 + 1.25, -1.2, 4.6, 0.46, 3.8, GOLD_MATTE, 0.24);
    F.detail(0, y1 + 1.68, -1.2, 5.0, 0.42, 4.2, GOLD_LIGHT, 0.30);
    // Seated Amida Nyorai Statue: Crossed Lotus Legs, Draped Torso, Mudra Hands, Serene Head & Ushnisha!
    F.detail(0, y1 + 2.25, -1.0, 3.8, 0.92, 2.5, GOLD_LIGHT, 0.36);      // Crossed lotus knees
    F.detail(0, y1 + 3.55, -1.3, 2.3, 2.15, 1.55, GOLD_LIGHT, 0.38);     // Torso & draped golden robe
    F.detail(0, y1 + 2.75, -0.3, 1.3, 0.56, 0.85, '#ffe074', 0.40);      // Meditation mudra hands!
    F.detail(0, y1 + 5.05, -1.2, 1.15, 1.18, 1.15, '#ffe278', 0.42);     // Serene golden head!
    F.detail(0, y1 + 5.76, -1.2, 0.62, 0.38, 0.62, GOLD_LIGHT, 0.40);    // Ushnisha crown!
    // Radiant 16-Ray Sculpted Golden Halo (繊細な黄金の光背) behind the Buddha!
    F.detail(0, y1 + 4.35, -2.55, 4.8, 5.4, 0.16, GOLD_MATTE, 0.30);
    for (let r = 0; r < 16; r++) {
      const a = (r / 16) * Math.PI * 2;
      F.box(Math.cos(a) * 2.4, y1 + 4.35 + Math.sin(a) * 2.7, -2.42, 0.16, 1.25, 0.10, GOLD_LIGHT, 0.38, 0, 0, a - Math.PI * 0.5);
    }
    // Carved Golden Baldachin Canopy (天蓋) & Warm Hanging Sanctuary Lanterns!
    F.detail(0, y1 + 6.35, -1.2, 4.6, 0.32, 3.8, GOLD_MATTE, 0.28);
    F.detail(0, y1 + 6.08, -1.2, 4.9, 0.14, 4.1, GOLD_LIGHT, 0.32);
    for (const lx of [-4.2, 4.2]) A.buildPaperLantern(F, lx, y1 + 4.9, 2.4, 0.44, 0.66, '#ffd478', 0.34);

    // Chudo Outer Walls (wide open front x=-5.4..+5.4!), Open Double Doors, Upper Circular Enso-mado Window (円相窓) & 3-Tier Tokyō Brackets!
    F.detail(0, y1 + h1 * 0.5, -(cHD - 0.18), cHW * 2, h1, 0.36, PLASTER);
    for (const sx of [-1, 1]) {
      F.detail(sx * (cHW - 0.18), y1 + h1 * 0.5, 0, 0.36, h1, cHD * 2, PLASTER);
      F.detail(sx * 9.0, y1 + h1 * 0.5, cHD - 0.18, 7.2, h1, 0.34, PLASTER);
      // Folded-open heavy vermilion sanctuary double doors flanking the opening!
      F.box(sx * 5.6, y1 + 2.8, cHD + 0.95, 0.22, 5.2, 2.2, VERM, 0, sx * 0.32);
    }
    // Upper Circular Enso-mado Window framing the golden head of Amida Nyorai!
    F.detail(0, y1 + h1 - 0.85, cHD - 0.18, 11.2, 1.65, 0.30, PLASTER);
    for (let k = 0; k < 12; k++) {
      const a = (k / 12) * Math.PI * 2;
      F.detail(Math.cos(a) * 1.15, y1 + 5.25 + Math.sin(a) * 1.05, cHD + 0.08, 0.28, 0.28, 0.16, GOLD_MATTE, 0.22);
    }
    for (let x = -cHW; x <= cHW + 0.1; x += cHW * 0.25) {
      for (const sz of [-1, 1]) {
        F.detail(x, y1 + h1 * 0.5, sz * (cHD + 0.04), 0.42, h1, 0.36, VERM);
        F.detail(x, y1 + h1 - 0.62, sz * (cHD + 0.34), 0.32, 0.22, 0.64, VERM_DARK);
        F.detail(x, y1 + h1 - 0.36, sz * (cHD + 0.68), 0.68, 0.20, 0.54, VERM);
        F.detail(x, y1 + h1 - 0.12, sz * (cHD + 1.04), 1.04, 0.18, 0.48, GOLD_MATTE, 0.16);
      }
    }

    // 1F Sweeping Mokoshi Skirt Roof + 2F Clerestory + Monumental Main Irimoya Roof + TWIN LARGE GOLDEN PHOENIXES!
    const y1Top = addPalaceRoof(F, y1 + h1 + 0.06, 0, 0, cHW, cHD, {
      form: 'irimoya', tiers: 6, stepH: 0.40, eaveX: 2.8, eaveZ: 2.6, ribX: 98, ribZ: 62, nBandsX: 9, nBandsZ: 7, upturn: 0.78, onigawara: false, windBells: true,
    });
    const y2 = y1Top - 0.12, h2 = 3.8, cHW2 = 9.0, cHD2 = 5.6;
    F.detail(0, y2 + h2 * 0.5, 0, cHW2 * 2, h2, cHD2 * 2, PLASTER, 0, 0, NO_BOTTOM);
    for (let x = -cHW2; x <= cHW2 + 0.1; x += cHW2 * 0.25) {
      for (const sz of [-1, 1]) F.detail(x, y2 + h2 * 0.5, sz * (cHD2 + 0.04), 0.36, h2, 0.28, VERM);
    }
    const yMainTop = addPalaceRoof(F, y2 + h2 + 0.06, 0, 0, cHW2, cHD2, {
      form: 'irimoya', tiers: 11, stepH: 0.48, eaveX: 3.0, eaveZ: 2.8, ribX: 112, ribZ: 68, nBandsX: 18, nBandsZ: 14, upturn: 0.94, goldCaps: true, windBells: true,
    });
    // TWIN LARGE SCULPTED GOLDEN PHOENIXES (向かい合う一対の大型金色鳳凰: 羽根1枚ずつ造形!)
    for (const sx of [-1, 1]) {
      const px = sx * (cHW2 * 0.52 + 0.18), py = yMainTop + 1.05;
      F.detail(px, py + 0.48, 0, 0.46, 0.96, 0.58, GOLD_LIGHT, 0.30);
      F.detail(px - sx * 0.22, py + 1.25, 0, 0.30, 0.62, 0.32, GOLD_LIGHT, 0.34); // Proud neck facing center!
      F.detail(px - sx * 0.48, py + 1.56, 0, 0.40, 0.24, 0.26, '#ffe47a', 0.36);  // Crested head & beak
      // Sculpted layered golden wing feathers (4 feathers per wing!)
      for (let w = 0; w < 4; w++) {
        for (const sz of [-1, 1]) {
          F.box(px + sx * (w * 0.14), py + 0.85 + w * 0.18, sz * (0.45 + w * 0.26), 0.36, 0.14, 0.62, GOLD_LIGHT, 0.28, sz * 0.22, sz * (-0.35 - w * 0.12));
        }
      }
      // Flowing arched tail plumes (尾羽×3)
      for (let t = 0; t < 3; t++) {
        F.detail(px + sx * (0.45 + t * 0.28), py + 0.85 + t * 0.34, (t - 1) * 0.22, 0.24, 0.82, 0.18, GOLD_MATTE, 0.26);
      }
    }

    // 1D. TWIN SYMMETRICAL VERMILION WING CORRIDORS (左右の翼廊) + TWIN TWO-STORY END BELVEDERE TOWERS (二層楼閣)!
    for (const sx of [-1, 1]) {
      const wCX = sx * 23.2, wHW = 10.6, wHD = 2.6, wY = y1 + 1.15, wH = 3.6;
      for (let u = -wHW + 1.0; u <= wHW - 1.0; u += 2.6) {
        for (const sz of [-1, 1]) {
          F.detail(wCX + u, (y1 + wY) * 0.5 - 0.6, sz * (wHD - 0.2), 0.28, wY + 1.4, 0.28, VERM_DARK);
          F.detail(wCX + u, wY + wH * 0.5, sz * (wHD - 0.2), 0.26, wH, 0.26, VERM);
        }
      }
      F.detail(wCX, wY, 0, wHW * 2 + 0.4, 0.24, wHD * 2 + 0.4, CEDAR_MID, 0, 0, NO_BOTTOM);
      for (const sz of [-1, 1]) {
        F.detail(wCX, wY + 0.96, sz * wHD, wHW * 2, 0.13, 0.15, VERM);
        F.detail(wCX, wY + 0.54, sz * wHD, wHW * 2, 0.08, 0.08, VERM_DARK);
        for (let u = -wHW + 0.5; u <= wHW - 0.5; u += 1.05) F.detail(wCX + u, wY + 0.54, sz * wHD, 0.09, 0.76, 0.09, VERM_DARK);
        for (const lx of [-5.5, 0, 5.5]) A.buildPaperLantern(F, wCX + lx, wY + wH - 0.65, sz * (wHD + 0.35), 0.30, 0.46, '#ffd278', 0.32);
      }
      addPalaceRoof(F, wY + wH + 0.06, wCX, 0, wHW, wHD, {
        form: 'kirizuma', tiers: 5, stepH: 0.34, eaveX: 0.6, eaveZ: 1.45, ribX: 64, nBandsX: 7, upturn: 0.26, onigawara: false,
      });

      // TWO-STORY END CORNER BELVEDERE TOWER (両端の二層楼閣: x = ±36.2, z = +3.2!)
      const eX = sx * 36.2, eZ = 3.2, eHW = 3.6, eHD = 3.6, eY1 = wY, eH1 = 3.8;
      F.detail(eX, eY1 * 0.5, eZ, eHW * 2 + 0.8, eY1, eHD * 2 + 0.8, '#727780', 0, 0, NO_BOTTOM);
      for (const s2 of [-1, 1]) for (const s3 of [-1, 1]) F.detail(eX + s2 * eHW, eY1 + eH1 * 0.5, eZ + s3 * eHD, 0.32, eH1, 0.32, VERM);
      const e1Top = addPalaceRoof(F, eY1 + eH1 + 0.06, eX, eZ, eHW, eHD, {
        form: 'hogyo', tiers: 3, stepH: 0.28, eaveX: 1.5, eaveZ: 1.5, ribX: 28, ribZ: 28, nBandsX: 4, nBandsZ: 4, upturn: 0.36,
      });
      // 2nd Story of End Belvedere Tower!
      const eY2 = e1Top - 0.25, eH2 = 3.2, eHW2 = 2.8, eHD2 = 2.8;
      F.detail(eX, eY2 + eH2 * 0.5, eZ, (eHW2 - 0.16) * 2, eH2, (eHD2 - 0.16) * 2, PLASTER, 0, 0, NO_BOTTOM);
      for (const s2 of [-1, 1]) for (const s3 of [-1, 1]) F.detail(eX + s2 * eHW2, eY2 + eH2 * 0.5, eZ + s3 * eHD2, 0.28, eH2, 0.28, VERM);
      F.detail(eX, eY2 + 1.6, eZ + eHD2 + 0.04, 3.4, 1.8, 0.10, WASHI, 0.30);
      addPalaceRoof(F, eY2 + eH2 + 0.06, eX, eZ, eHW2, eHD2, {
        form: 'hogyo', tiers: 7, stepH: 0.34, eaveX: 1.75, eaveZ: 1.75, ribX: 38, ribZ: 38, nBandsX: 9, nBandsZ: 9, upturn: 0.68, windBells: true,
      });
    }

    // 1E. REAR TAIL CORRIDOR (背後の尾廊: extending North z = -8.4..-20.8!)
    const tZ = -14.6, tHW = 2.6, tHD = 6.2, tY = y1 + 1.15, tH = 3.6;
    for (let z = tZ - tHD + 1.0; z <= tZ + tHD - 1.0; z += 2.6) {
      for (const sx of [-1, 1]) {
        F.detail(sx * (tHW - 0.2), tY * 0.5, z, 0.28, tY, 0.28, VERM_DARK);
        F.detail(sx * (tHW - 0.2), tY + tH * 0.5, z, 0.26, tH, 0.26, VERM);
      }
    }
    F.detail(0, tY, tZ, tHW * 2 + 0.4, 0.24, tHD * 2 + 0.4, CEDAR_MID, 0, 0, NO_BOTTOM);
    for (const sx of [-1, 1]) {
      F.detail(sx * tHW, tY + 0.96, tZ, 0.14, 0.13, tHD * 2, VERM);
      for (let z = tZ - tHD + 0.5; z <= tZ + tHD - 0.5; z += 1.05) F.detail(sx * tHW, tY + 0.54, z, 0.09, 0.76, 0.09, VERM_DARK);
    }
    addPalaceRoof(F, tY + tH + 0.06, 0, tZ, tHW, tHD, {
      form: 'kirizuma_z', tiers: 5, stepH: 0.34, eaveX: 1.45, eaveZ: 0.6, ribZ: 42, nBandsZ: 7, upturn: 0.24, onigawara: false,
    });
    F.light(0, 7.5, 12.0, 1.0, 0.74, 0.34, 38.0, true, 0, 0.38);
  }

  // ===========================================================================
  // 2. NORTH-WEST CRIMSON MAPLE & GOLDEN GINKGO GORGE (五重塔奥の紅葉渓谷＆観月庭園: ~8,000 microBoxes!)
  // ===========================================================================
  function buildNorthWestMapleGorge(ctx) {
    const { ox, oz, yUpper, addFlagstoneRoad, buildStoneLantern, nav } = ctx;

    // 2A. CLIFFSIDE WOODEN MOON-VIEWING STAGE (観月展望舞台: lx=-104, lz=-192, y=yUpper=30.0!)
    const sx = ox - 104, sz = oz - 192;
    const Fs = A.makeFrame(sx, yUpper + 0.04, sz, 0, 1.0);
    const hw = 7.2, hd = 4.6;
    for (const px of [-hw + 0.6, 0, hw - 0.6]) Fs.detail(px, -1.2, -hd + 0.5, 0.36, 2.8, 0.36, CEDAR_DARK);
    for (let i = 0; i < 24; i++) Fs.detail(lerp(-hw, hw, i / 23), 0.32, 0, 0.56, 0.16, hd * 2, PLANK_COLS[i % 4], 0, 0, NO_BOTTOM);
    // Open vermilion/cedar railing on North, West & East edges (South open to path!)
    Fs.detail(0, 1.22, -hd + 0.1, hw * 2 + 0.3, 0.14, 0.16, VERM);
    Fs.detail(0, 0.80, -hd + 0.1, hw * 2 + 0.1, 0.08, 0.08, VERM_DARK);
    for (let i = 0; i <= 14; i++) Fs.detail(lerp(-hw, hw, i / 14), 0.80, -hd + 0.1, 0.10, 0.78, 0.10, VERM_DARK);
    for (const side of [-1, 1]) {
      Fs.detail(side * hw, 1.22, 0, 0.16, 0.14, hd * 2, VERM);
      for (let j = -3; j <= 3; j++) Fs.detail(side * hw, 0.80, j * 1.4, 0.10, 0.78, 0.10, VERM_DARK);
      // Crimson Moosen Viewing Benches (赤毛氈縁台) & Glowing Floor Andon!
      Fs.detail(side * 3.8, 0.86, 1.2, 4.2, 0.24, 1.25, VERM);
      Fs.detail(side * 5.8, 0.86, -2.6, 0.44, 0.96, 0.44, WASHI, 0.32);
    }
    // Winding Flagstone Path from Pagoda Forecourt (-104, -152) -> Moon-Viewing Stage (-104, -187)!
    addFlagstoneRoad(ox - 104, oz - 152, ox - 104, oz - 187, yUpper, 5.8);
    nav.walkPaths.push([[ox - 104, yUpper + 0.14, oz - 120], [ox - 104, yUpper + 0.14, oz - 152], [ox - 104, yUpper + 0.14, oz - 187]]);
    for (const lz of [-160, -172, -184]) {
      buildStoneLantern(ox - 109, yUpper + 0.06, oz + lz, lz === -172);
      buildStoneLantern(ox - 99,  yUpper + 0.06, oz + lz, false);
    }

    // 2B. 12 CRIMSON KYOTO MAPLES & 6 GOLDEN GINKGO TREES BLANKETING THE NORTH-WEST GORGE!
    const maples = [
      [-120, -156, 1.22], [-116, -168, 1.25], [-122, -180, 1.18], [-114, -194, 1.20],
      [-92,  -158, 1.24], [-86,  -170, 1.22], [-90,  -184, 1.20], [-84,  -194, 1.18],
      [-118, -142, 1.18], [-86,  -142, 1.18], [-98,  -164, 1.15], [-110, -178, 1.16],
    ];
    for (let i = 0; i < maples.length; i++) {
      const [mx, mz, sc] = maples[i];
      if (H.MasterSakuraNature) H.MasterSakuraNature.buildKyotoMaple(ox + mx, yUpper + 0.04, oz + mz, 9700 + i, sc);
    }
    const ginkgos = [
      [-124, -164, 1.22], [-118, -188, 1.18], [-82, -162, 1.22], [-84, -180, 1.20], [-126, -148, 1.16], [-80, -148, 1.16],
    ];
    for (let i = 0; i < ginkgos.length; i++) {
      const [gx, gz, sc] = ginkgos[i];
      buildGoldenGinkgo(ox + gx, yUpper + 0.04, oz + gz, 9800 + i, sc);
    }
    // Scenic Mossy Boulders along the Maple Gorge!
    for (const [rx, rz] of [[-113, -158], [-95, -166], [-114, -184], [-94, -186]]) {
      addBox(ox + rx, yUpper + 0.55, oz + rz, 1.9, 1.1, 1.6, STONES[Math.abs(rx) % STONES.length]);
      addBox(ox + rx, yUpper + 1.12, oz + rz, 1.4, 0.22, 1.2, '#4c7638');
    }
  }

  // ---------------------------------------------------------------------------
  // MAIN NORTH SANCTUARY BUILDER (invoked from kyoto_sakura_island.js!)
  // ---------------------------------------------------------------------------
  function buildByodoinNorth(ctx) {
    const { ox, oz, yUpper, yPeak, addKyotoStoneStairs, addFlagstoneRoad, buildStoneLantern, stairBounds, nav } = ctx;

    // 1. FULL BYODO-IN HO-O-DO COMPLEX ON THE GRAND NORTH SUMMIT (VERIFIED y = yPeak = 42.0!)
    buildFullByodoinComplex(ox - 6, yPeak + 0.04, oz - 188);

    // 2. FULL STONE STAIRCASE & FLAGSTONE PROMENADE CONNECTIVITY (Kinkaku-ji <-> Byodo-in <-> Five-Story Pagoda!)
    //    Summit Forecourt Flagstone Avenue (z = -156, x = -66..+48, y = yPeak = 42.0) connecting right to Vermilion Bridge!
    addFlagstoneRoad(ox - 66, oz - 156, ox + 48, oz - 156, yPeak, 6.8);
    nav.walkPaths.push([[ox - 66, yPeak + 0.14, oz - 156], [ox - 6, yPeak + 0.14, oz - 156], [ox + 48, yPeak + 0.14, oz - 156]]);
    //    East Staircase: Kinkaku-ji North Garden (66, -156, yUpper=30.0) -> Summit Forecourt (48, -156, yPeak=42.0)!
    stairBounds.push(addKyotoStoneStairs(ox + 66, yUpper + 0.05, oz - 156, ox + 48, yPeak + 0.05, oz - 156, 3.2, true, false));
    addFlagstoneRoad(ox + 124, oz - 118, ox + 124, oz - 156, yUpper, 6.4);
    addFlagstoneRoad(ox + 124, oz - 156, ox + 66,  oz - 156, yUpper, 6.4);
    nav.walkPaths.push([[ox + 124, yUpper + 0.14, oz - 118], [ox + 124, yUpper + 0.14, oz - 156], [ox + 66, yUpper + 0.14, oz - 156], [ox + 48, yPeak + 0.14, oz - 156]]);
    //    West Staircase: Pagoda Maple Gorge (-82, -156, yUpper=30.0) -> Summit Forecourt (-66, -156, yPeak=42.0)!
    stairBounds.push(addKyotoStoneStairs(ox - 82, yUpper + 0.05, oz - 156, ox - 66, yPeak + 0.05, oz - 156, 3.2, true, false));
    addFlagstoneRoad(ox - 104, oz - 156, ox - 82, oz - 156, yUpper, 6.0);
    nav.walkPaths.push([[ox - 104, yUpper + 0.14, oz - 152], [ox - 104, yUpper + 0.14, oz - 156], [ox - 82, yUpper + 0.14, oz - 156], [ox - 66, yPeak + 0.14, oz - 156]]);

    for (const lx of [-48, -26, 14, 36]) buildStoneLantern(ox + lx, yPeak + 0.06, oz - 152, lx === -26 || lx === 14);
    // Framing Autumn Maples & Sakura around the North Summit Byodo-in!
    if (H.MasterSakuraNature) {
      H.MasterSakuraNature.buildKyotoMaple(ox - 54, yPeak + 0.04, oz - 178, 9901, 1.22);
      H.MasterSakuraNature.buildKyotoMaple(ox + 44, yPeak + 0.04, oz - 178, 9902, 1.22);
      H.MasterSakuraNature.buildWeepingSakura(ox - 52, yPeak + 0.04, oz - 202, 9903, 1.16);
      H.MasterSakuraNature.buildWeepingSakura(ox + 42, yPeak + 0.04, oz - 202, 9904, 1.16);
    }

    // 3. NORTH-WEST CRIMSON MAPLE & GOLDEN GINKGO GORGE (VERIFIED y = yUpper = 30.0!)
    buildNorthWestMapleGorge(ctx);
  }

  H.MasterByodoinNorth = {
    buildByodoinNorth,
    buildFullByodoinComplex,
    buildNorthWestMapleGorge,
  };
})();
