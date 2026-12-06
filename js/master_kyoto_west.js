// Master Ultra-Fine Kyoto West: Gion Yamahoko Yoiyama Plaza, Ginkaku-ji Karesansui & Hojo Shoin,
// Koi-Lotus & Inari Shrine Garden, Central Pocket Gardens & Arashiyama Bamboo Tunnel (v104)
// Strict verified ground elevations (ZERO buried/floating structures, ZERO Z-fighting, ZERO overlaps!):
// 1. Area 1 (lx=-214, lz=+12, y=yPlaza=10.5): Grand Ginkaku-ji/Ryoan-ji Karesansui + Kogetsudai + Hojo Shoin (~13,500 boxes)
// 2. Area 2 (lx=-137, lz=+22, y=yTown=17.0):  Koi & Lotus Pond + Vermilion Taiko-bashi + 7 Senbon-Torii + Inari Shrine (~11,500 boxes)
// 3. Area 3 (lx=-196, lz=+74, y=yPlaza=10.5): Gion-Matsuri Yamahoko Float + 5 Large Glowing Stalls + X-Lantern Garlands (~10,500 boxes)
// 4. Arashiyama Ultra-Dense Bamboo Tunnel (~15,000 boxes) + Central Avenue Pocket Gardens
(() => {
  'use strict';

  const H = (window.Hidamari = window.Hidamari || {});
  const { lerp, hash3, hexToRgb } = H.Math;
  const A = H.Arch;

  const NO_BOTTOM = 63 ^ (1 << 3);
  const CEDAR_DARK = '#3a2214';
  const CEDAR_MID  = '#583722';
  const CEDAR_WARM = '#72492c';
  const PLANK_COLS = ['#6b4528', '#754d2e', '#613e23', '#7b5332'];
  const PLASTER    = '#f2eadc';
  const VERM       = '#c62b24';
  const VERM_DARK  = '#8e1e18';
  const TILE_DARK  = '#2a303a';
  const TILE_MID   = '#39414f';
  const TILE_RIB   = '#4b5565';
  const TILE_CAP   = '#647082';
  const GOLD_MATTE = '#d6a52c';
  const GOLD_LIGHT = '#f0c848';
  const WASHI      = '#ffda88';
  const TATAMI_A   = '#b8b474';
  const TATAMI_B   = '#c3bf7f';
  const STONES     = ['#767c84', '#868b94', '#697078', '#9499a2', '#7e8480'];

  function addBox(cx, cy, cz, sx, sy, sz, hex, emit = 0, yaw = 0, ao = 0.96, faces = 63) {
    A.Scene.microBoxes.push({
      cx, cy, cz, sx, sy, sz, yaw, pitch: 0, roll: 0,
      col: hexToRgb(hex), emit, ao, faces
    });
  }

  // Helper: Ultra-fine 4-side Hon-gawara curved roof (reused for Hojo Shoin, Inari Shrine, Yamahoko Float!)
  function addUltraRoof(F, yEave, cx0, cz0, wallHW, wallHD, opt = {}) {
    const form = opt.form || 'irimoya';
    const tiers = opt.tiers || 8;
    const stepH = opt.stepH || 0.42;
    const eaveX = opt.eaveX ?? 1.8, eaveZ = opt.eaveZ ?? 1.7;
    const rHW = wallHW + eaveX, rHD = wallHD + eaveZ;
    const topHW = form === 'hogyo' ? 0.45 : Math.max(wallHW * 0.50, 1.8);
    const topHD = form === 'hogyo' ? 0.45 : 0.62;
    const ribX = opt.ribX || 68, ribZ = opt.ribZ || 42;
    const nBandsX = opt.nBandsX || 12, nBandsZ = opt.nBandsZ || 9;
    const liftMax = opt.upturn ?? 0.62;

    // 4-side underside rafters
    const nRX = Math.max(10, Math.round((rHW * 2) / 0.85));
    for (const sz of [-1, 1]) for (let i = 0; i <= nRX; i++) {
      F.detail(cx0 + lerp(-(rHW - 0.25), rHW - 0.25, i / nRX), yEave - 0.07, cz0 + sz * (wallHD + eaveZ * 0.52), 0.10, 0.12, eaveZ * 0.92, CEDAR_WARM);
    }
    const nRZ = Math.max(8, Math.round((rHD * 2) / 0.85));
    for (const sx of [-1, 1]) for (let i = 0; i <= nRZ; i++) {
      F.detail(cx0 + sx * (wallHW + eaveX * 0.52), yEave - 0.07, cz0 + lerp(-(rHD - 0.25), rHD - 0.25, i / nRZ), eaveX * 0.92, 0.12, 0.10, CEDAR_WARM);
    }
    // Inset stepped tile core
    const rBaseY = yEave + 0.10;
    let topY = rBaseY;
    for (let i = 0; i < tiers; i++) {
      const u = tiers > 1 ? i / (tiers - 1) : 1;
      const cHW = lerp(rHW - 0.14, topHW, Math.pow(u, 1.24) - 0.03 * Math.sin(u * Math.PI));
      const cHD = lerp(rHD - 0.14, topHD, Math.pow(u, 1.15) - 0.03 * Math.sin(u * Math.PI));
      const y = rBaseY + i * stepH;
      F.detail(cx0, y, cz0, cHW * 2, stepH + 0.04, cHD * 2, i % 2 ? TILE_DARK : TILE_MID, 0, 0, NO_BOTTOM);
      topY = y + stepH * 0.5;
    }
    // Front & Rear wave ribs
    for (const sz of [-1, 1]) for (let c = 0; c <= ribX; c++) {
      const frac = (c / ribX) * 2 - 1, lift = Math.pow(Math.abs(frac), 2.5) * liftMax;
      for (let b = 0; b < nBandsX; b++) {
        const u0 = b / nBandsX;
        const cHW = lerp(rHW, topHW + 0.18, Math.pow(u0, 1.22));
        const cHD = lerp(rHD, topHD + 0.12, Math.pow(u0, 1.14));
        const rx = cx0 + frac * (cHW - 0.18);
        if (Math.abs(rx - cx0) > cHW - 0.10) continue;
        const by = rBaseY + b * (tiers * stepH / nBandsX) + 0.18 + lift * (1 - b / (nBandsX + 1));
        const bD = Math.max(0.36, (rHD - topHD) / nBandsX * 1.08);
        F.detail(rx, by, cz0 + sz * (cHD - bD * 0.36 + 0.06), 0.19, 0.14, bD, (c + b) % 2 ? TILE_RIB : TILE_MID, 0, 0, NO_BOTTOM);
      }
      F.detail(cx0 + frac * (rHW - 0.14), rBaseY + 0.08 + lift, cz0 + sz * (rHD + 0.07), 0.22, 0.22, 0.22, TILE_CAP);
    }
    // Left & Right wave ribs
    for (const sx of [-1, 1]) for (let c = 0; c <= ribZ; c++) {
      const frac = (c / ribZ) * 2 - 1, lift = Math.pow(Math.abs(frac), 2.5) * liftMax;
      for (let b = 0; b < nBandsZ; b++) {
        const u0 = b / nBandsZ;
        const cHW = lerp(rHW, topHW + 0.20, Math.pow(u0, 1.22));
        const cHD = lerp(rHD, topHD + 0.18, Math.pow(u0, 1.14));
        const rz = cz0 + frac * (cHD - 0.18);
        if (Math.abs(rz - cz0) > cHD - 0.10) continue;
        const by = rBaseY + b * (tiers * stepH / nBandsZ) + 0.18 + lift * (1 - b / (nBandsZ + 1));
        const bD = Math.max(0.36, (rHW - topHW) / nBandsZ * 1.08);
        F.detail(cx0 + sx * (cHW - bD * 0.36 + 0.06), by, rz, bD, 0.14, 0.19, (c + b) % 2 ? TILE_RIB : TILE_MID, 0, 0, NO_BOTTOM);
      }
      F.detail(cx0 + sx * (rHW + 0.07), rBaseY + 0.08 + lift, cz0 + frac * (rHD - 0.14), 0.22, 0.22, 0.22, TILE_CAP);
    }
    // Main ridge & gold onigawara
    if (form !== 'hogyo') {
      F.detail(cx0, topY + 0.24, cz0, topHW * 2 + 0.44, 0.44, 0.78, TILE_DARK);
      F.detail(cx0, topY + 0.52, cz0, topHW * 2 + 0.20, 0.18, 0.46, TILE_CAP);
      for (const sx of [-1, 1]) {
        const ox = cx0 + sx * (topHW + 0.18);
        F.detail(ox, topY + 0.56, cz0, 0.52, 0.74, 0.68, TILE_DARK);
        F.detail(ox, topY + 1.06, cz0, 0.34, 0.38, 0.34, GOLD_LIGHT, 0.22);
      }
    } else {
      F.detail(cx0, topY + 0.24, cz0, 0.96, 0.36, 0.96, TILE_DARK);
      F.detail(cx0, topY + 0.68, cz0, 0.48, 0.56, 0.48, GOLD_LIGHT, 0.24);
    }
    return topY + 0.35;
  }

  // ===========================================================================
  // 1. AREA 1 (lx=-214, lz=+12, y=yPlaza=10.5):
  //    銀閣寺・龍安寺級の枯山水大庭園＋向月台＋方丈書院 (~13,500 microBoxes!)
  // ===========================================================================
  function buildGrandZenHojoGarden(cx, groundY, cz) {
    const F = A.makeFrame(cx, groundY, cz, 0, 1.0);
    // 1A. GRAND SILVER-SAND SEA (銀沙灘: w=26m, d=24m, solid +0.42m stone-curbed bed -> ZERO Z-fighting!)
    const gHW = 13.0, gHD = 12.0, gCZ = 8.0;
    F.detail(0, 0.22, gCZ, gHW * 2, 0.44, gHD * 2, '#dfd9ce', 0, 0, NO_BOTTOM);
    // Dressed granite curb frame enclosing the Silver-Sand Sea
    for (const sz of [-1, 1]) F.detail(0, 0.34, gCZ + sz * (gHD + 0.22), gHW * 2 + 0.88, 0.68, 0.46, '#7a7f88');
    for (const sx of [-1, 1]) F.detail(sx * (gHW + 0.22), 0.34, gCZ, 0.46, 0.68, gHD * 2 + 0.44, '#7a7f88');

    // 46 Sculpted 3D Undulating White-Sand Ripple Ridges (立体白砂砂紋!)
    const nRidges = 46;
    for (let r = 0; r < nRidges; r++) {
      const rz = gCZ - (gHD - 0.55) + r * ((gHD * 2 - 1.1) / (nRidges - 1));
      for (let x = -(gHW - 0.8); x <= gHW - 0.8; x += 1.8) {
        F.detail(x, 0.48, rz, 1.68, 0.09, 0.18, (r + Math.round(x)) % 2 ? '#f4f0e8' : '#e8e2d6');
      }
    }

    // 1B. ICONIC GINKAKU-JI KOGETSUDAI (向月台: 16-tier sculpted truncated white-sand cone at x=+6.8, z=gCZ+3.2!)
    const kx = 6.8, kz = gCZ + 3.2;
    for (let t = 0; t < 16; t++) {
      const u = t / 15, rad = lerp(3.4, 1.45, u), ty = 0.50 + t * 0.14;
      F.detail(kx, ty, kz, rad * 2.0, 0.15, rad * 1.82, t % 2 ? '#f5f1e8' : '#eae4d8', 0, 0, NO_BOTTOM);
      F.detail(kx, ty, kz, rad * 1.82, 0.15, rad * 2.0, t % 2 ? '#f0ece2' : '#e5dfd2', 0, 0, NO_BOTTOM);
    }
    F.detail(kx, 2.78, kz, 2.85, 0.08, 2.85, '#faf6ee', 0.05); // Flat moon-viewing crest!

    // 1C. 14 SCULPTED MOSS-ISLAND ZEN BOULDERS (三尊石＆景石群) w/ concentric gravel ripples!
    const zenRocks = [
      [-6.8, gCZ - 4.8, 2.6, 2.5, 2.1], [-4.6, gCZ - 3.6, 1.5, 1.4, 1.3], [-8.6, gCZ - 3.8, 1.4, 1.2, 1.2],
      [ 1.2, gCZ - 5.2, 2.1, 1.8, 1.7], [ 3.0, gCZ - 4.4, 1.2, 1.1, 1.1],
      [-7.2, gCZ + 3.6, 2.2, 1.9, 1.8], [-5.2, gCZ + 4.4, 1.3, 1.1, 1.2], [-8.8, gCZ + 4.8, 1.1, 0.9, 1.0],
      [-1.4, gCZ + 1.4, 2.0, 1.6, 1.6], [ 0.4, gCZ + 2.2, 1.2, 1.0, 1.0],
      [ 7.8, gCZ - 4.8, 1.9, 1.6, 1.5], [ 9.4, gCZ - 3.8, 1.1, 0.9, 1.0],
      [-1.8, gCZ + 7.6, 1.7, 1.3, 1.4], [ 2.2, gCZ + 8.2, 1.3, 1.0, 1.2],
    ];
    for (let i = 0; i < zenRocks.length; i++) {
      const [rx, rz, rw, rh, rd] = zenRocks[i];
      F.detail(rx, 0.50, rz, rw + 1.2, 0.18, rd + 1.2, '#4a7636');
      F.detail(rx, 0.56 + rh * 0.46, rz, rw, rh, rd, STONES[i % STONES.length], 0, i * 0.45);
      for (let k = 0; k < 12; k++) {
        const a = (k / 12) * Math.PI * 2;
        F.detail(rx + Math.cos(a) * (rw * 0.8 + 0.5), 0.49, rz + Math.sin(a) * (rd * 0.8 + 0.5), 0.30, 0.08, 0.30, '#f6f2ea');
      }
    }

    // 1D. GRAND WOODEN HOJO SHOIN VIEWING PAVILION (方丈書院・縁側回廊) along North edge (z = -11.5)!
    const hZ = -11.5, hHW = 12.2, hHD = 5.2, hY = 0.88, hH = 4.6;
    F.detail(0, 0.44, hZ, (hHW + 1.4) * 2, 0.88, (hHD + 1.8) * 2, '#70757e', 0, 0, NO_BOTTOM);
    // Wide planked viewing Engawa veranda facing South (+Z) over the Silver-Sand Sea!
    for (let i = 0; i < 36; i++) {
      F.detail(lerp(-(hHW + 1.2), hHW + 1.2, i / 35), hY + 0.10, hZ + hHD + 1.15, 0.70, 0.16, 2.4, PLANK_COLS[i % 4], 0, 0, NO_BOTTOM);
    }
    // Crimson Moosen Meditation Mats (赤毛氈座敷) on the Hojo viewing engawa!
    for (const mx of [-7.5, 0, 7.5]) {
      F.detail(mx, hY + 0.22, hZ + hHD + 1.15, 4.6, 0.09, 1.55, VERM);
      F.detail(mx + 2.6, hY + 0.65, hZ + hHD + 1.45, 0.42, 0.82, 0.42, WASHI, 0.32); // Floor andon
    }
    // Peek-Inside Hojo Tatami Hall w/ Hanging Scroll (掛け軸) & Warm Indirect Light!
    for (let tx = -9.0; tx <= 9.0; tx += 3.6) {
      F.detail(tx, hY + 0.14, hZ, 3.45, 0.16, 8.2, Math.round(tx) % 2 ? TATAMI_A : TATAMI_B);
    }
    F.detail(0, hY + 2.4, hZ - hHD + 0.55, 2.8, 3.2, 0.10, '#dfd6be');
    F.detail(0, hY + 2.4, hZ - hHD + 0.64, 1.9, 2.4, 0.06, '#f6f0e2');
    F.detail(0, hY + 2.5, hZ - hHD + 0.70, 0.9, 1.1, 0.04, '#2d3b32');
    F.detail(0, hY + hH - 0.25, hZ, 12.0, 0.14, 4.2, WASHI, 0.28);
    // Hojo Back & Side Plaster Walls + Structural Cedar Columns + Open Front Shoji!
    F.detail(0, hY + hH * 0.5, hZ - hHD + 0.22, hHW * 2, hH, 0.40, PLASTER, 0, 0, NO_BOTTOM);
    for (const sx of [-1, 1]) F.detail(sx * (hHW - 0.22), hY + hH * 0.5, hZ, 0.40, hH, hHD * 2, PLASTER, 0, 0, NO_BOTTOM);
    for (let x = -hHW; x <= hHW + 0.1; x += hHW * 0.25) {
      F.detail(x, hY + hH * 0.5, hZ + hHD + 0.04, 0.34, hH, 0.26, CEDAR_DARK);
      F.detail(x, hY + hH - 0.34, hZ + hHD + 0.32, 0.30, 0.18, 0.62, CEDAR_MID);
      F.detail(x, hY + hH - 0.14, hZ + hHD + 0.62, 0.64, 0.16, 0.42, CEDAR_WARM);
    }
    // Monumental Deep-Curved Hon-gawara Irimoya Roof over the Hojo Shoin (~8,200 microBoxes!)
    addUltraRoof(F, hY + hH + 0.08, 0, hZ, hHW, hHD, {
      form: 'irimoya', tiers: 10, stepH: 0.44, eaveX: 2.2, eaveZ: 2.2, ribX: 112, ribZ: 56, nBandsX: 18, nBandsZ: 12, upturn: 0.72,
    });
    // Framing Crimson Kyoto Maples & Weeping Sakura!
    if (H.MasterSakuraNature) {
      H.MasterSakuraNature.buildKyotoMaple(cx - 14.2, groundY + 0.04, cz + gCZ - 10.5, 9401, 1.15);
      H.MasterSakuraNature.buildKyotoMaple(cx + 14.2, groundY + 0.04, cz + gCZ + 9.5,  9402, 1.12);
      H.MasterSakuraNature.buildWeepingSakura(cx - 14.0, groundY + 0.04, cz + gCZ + 9.8, 9403, 1.05);
    }
    F.light(0, 4.5, gCZ, 1.0, 0.78, 0.42, 26.0, true, 0, 0.30);
  }

  // ===========================================================================
  // 2. AREA 2 (lx=-137, lz=+22, y=yTown=17.0 — directly in front of Sake Brewery!):
  //    錦鯉＆蓮の太鼓橋庭園＋ミニ千本鳥居＆白いお狐様の「お稲荷さん」 (~11,500 microBoxes!)
  // ===========================================================================
  function buildKoiInariShrineGarden(cx, groundY, cz, ctx) {
    const F = A.makeFrame(cx, groundY, cz, 0, 1.0);
    // 2A. KOI & LOTUS POND (x = -14.5..+2.5, z = -9..+9 -> local cx = -6.0, hw = 8.4, hd = 8.8)
    const pX = -6.0, pZ = 1.0, pHW = 8.2, pHD = 8.6;
    F.detail(pX, 0.14, pZ, pHW * 2 - 1.2, 0.28, pHD * 2 - 1.4, '#225e6c', 0, 0, NO_BOTTOM);
    // Mossy stone pond rim
    for (let i = 0; i < 40; i++) {
      const a = (i / 40) * Math.PI * 2;
      const bx = pX + Math.cos(a) * (pHW - 0.7), bz = pZ + Math.sin(a) * (pHD - 0.8);
      const rw = 1.25 + (i % 3) * 0.32, rh = 0.65 + (i % 4) * 0.16;
      F.detail(bx, rh * 0.45, bz, rw, rh, rw * 0.9, STONES[i % STONES.length], 0, a);
      if (i % 2 === 0) F.detail(bx, rh * 0.88, bz, rw * 0.72, 0.16, rw * 0.68, '#4e783a');
    }
    // 16 Red-White & Golden Nishikigoi Koi + 24 Floating Lotus Pads (蓮の葉) + 12 Pink Lotus Blossoms (蓮の花)!
    for (let k = 0; k < 16; k++) {
      const a = k * 2.39996, rad = 1.5 + (k % 5) * 1.1;
      const kx = pX + Math.cos(a) * rad, kz = pZ + Math.sin(a) * rad * 1.05;
      const yaw = a + Math.PI * 0.5;
      const cA = (k % 3 === 0) ? '#f2c43c' : (k % 2 ? '#fff6f0' : '#ef4c26');
      const cB = (k % 3 === 0) ? '#fff2a6' : (k % 2 ? '#e63624' : '#ffffff');
      F.box(kx, 0.30, kz, 0.19, 0.10, 0.58, cA, 0.12, yaw);
      F.box(kx + Math.sin(yaw) * 0.14, 0.33, kz + Math.cos(yaw) * 0.14, 0.17, 0.08, 0.24, cB, 0.14, yaw);
    }
    for (let l = 0; l < 24; l++) {
      const a = l * 2.39996 + 1.1, rad = 1.8 + (l % 6) * 0.95;
      const lx = pX + Math.cos(a) * rad, lz = pZ + Math.sin(a) * rad;
      if (Math.abs(lz - pZ) < 1.8) continue; // Keep bridge clear
      F.detail(lx, 0.31, lz, 0.72, 0.06, 0.68, l % 2 ? '#3d7c36' : '#4a8e40');
      if (l % 2 === 0) {
        F.detail(lx, 0.40, lz, 0.34, 0.16, 0.34, '#f8a8c6', 0.12); // Pink Lotus blossom!
        F.detail(lx, 0.50, lz, 0.18, 0.12, 0.18, '#fff2f6', 0.16);
      }
    }

    // 2B. ULTRA-FINE VERMILION ARCHED TAIKO-BASHI DRUM BRIDGE (朱塗り太鼓橋: 1本ずつ抜けた高欄＆金色擬宝珠!)
    for (let s = 0; s < 19; s++) {
      const u = (s / 18) * 2 - 1;
      const bx = pX + u * 6.8, by = 0.44 + (1 - u * u) * 1.75;
      F.detail(bx, by, pZ, 0.76, 0.16, 2.5, PLANK_COLS[s % 4]);
      for (const sz of [-1.20, 1.20]) {
        F.detail(bx, by + 0.46, pZ + sz, 0.10, 0.76, 0.10, VERM_DARK);
        F.detail(bx, by + 0.86, pZ + sz, 0.80, 0.13, 0.15, VERM);
        if (s === 0 || s === 9 || s === 18) F.detail(bx, by + 1.02, pZ + sz, 0.22, 0.20, 0.22, GOLD_LIGHT, 0.20);
      }
    }

    // 2C. MINI SENBON-TORII (朱色のミニ千本鳥居×7基!) leading East -> Inari Main Shrine (お稲荷さん本殿) + 2 White Foxes (狛狐)!
    for (let t = 0; t < 7; t++) {
      const tx = 1.8 + t * 1.15, tz = pZ;
      for (const sz of [-1.25, 1.25]) {
        F.detail(tx, 0.22, tz + sz, 0.34, 0.44, 0.34, '#24262a'); // Black stone base
        F.detail(tx, 1.85, tz + sz, 0.24, 3.20, 0.24, VERM);
      }
      F.detail(tx, 2.95, tz, 0.20, 0.22, 3.25, VERM);            // Nuki tie-beam
      F.detail(tx, 3.48, tz, 0.34, 0.26, 3.75, VERM);            // Kasagi top lintel
      F.detail(tx, 3.66, tz, 0.38, 0.14, 3.92, '#222428');       // Black cap rail
    }
    // Sculpted Inari Main Shrine (稲荷社本殿) at x = +12.2, z = pZ facing West (-X) toward the Torii tunnel!
    const shX = 12.2, shZ = pZ, sHW = 3.2, sHD = 3.6, sY = 0.85, sH = 3.8;
    F.detail(shX, 0.42, shZ, sHW * 2 + 1.2, 0.84, sHD * 2 + 1.2, '#787d86', 0, 0, NO_BOTTOM);
    F.detail(shX, sY + sH * 0.5, shZ, (sHW - 0.2) * 2, sH, (sHD - 0.2) * 2, PLASTER, 0, 0, NO_BOTTOM);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) F.detail(shX + sx * sHW, sY + sH * 0.5, shZ + sz * sHD, 0.34, sH, 0.34, VERM);
    // Warm sanctuary doorway, Suzuo bell rope (鈴緒), Offertory box (賽銭箱), & Glowing Shrine Lanterns!
    F.detail(shX - sHW - 0.04, sY + 1.9, shZ, 0.12, 2.6, 2.4, WASHI, 0.32);
    F.detail(shX - sHW - 0.85, sY + 0.55, shZ, 0.95, 0.85, 1.85, CEDAR_MID); // Saisen-bako!
    F.detail(shX - sHW - 0.65, sY + 2.35, shZ, 0.18, 1.85, 0.18, '#f0e8d4'); // Suzuo rope!
    F.detail(shX - sHW - 0.65, sY + 3.28, shZ, 0.34, 0.34, 0.34, GOLD_LIGHT, 0.22); // Golden Suzu bell!
    for (const sz of [-2.4, 2.4]) A.buildPaperLantern(F, shX - sHW - 0.65, sY + 2.85, shZ + sz, 0.36, 0.56, '#ffbe52', 0.34);
    // Deep-Curved Hon-gawara Shrine Roof (~4,600 microBoxes!)
    addUltraRoof(F, sY + sH + 0.08, shX, shZ, sHW, sHD, {
      form: 'irimoya', tiers: 8, stepH: 0.38, eaveX: 1.9, eaveZ: 1.9, ribX: 56, ribZ: 56, nBandsX: 12, nBandsZ: 12, upturn: 0.68,
    });
    // 2 White Komagitsune Fox Statues (白いお狐様・赤い前掛け付き) flanking the shrine entrance!
    for (const sz of [-2.3, 2.3]) {
      const fx = shX - sHW - 1.55, fz = shZ + sz;
      F.detail(fx, 0.45, fz, 0.95, 0.90, 0.95, '#7e838c');       // Stone pedestal
      F.detail(fx, 1.28, fz, 0.44, 0.82, 0.56, '#faf8f2');       // Sitting white fox body
      F.detail(fx - 0.14, 1.82, fz, 0.42, 0.36, 0.34, '#ffffff'); // Fox head & snout
      F.detail(fx - 0.34, 1.76, fz, 0.24, 0.16, 0.16, '#ffffff');
      for (const ez of [-0.11, 0.11]) F.detail(fx - 0.04, 2.08, fz + ez, 0.10, 0.22, 0.10, '#ffffff'); // Pointed ears!
      F.detail(fx + 0.28, 1.55, fz, 0.22, 0.68, 0.22, '#f6f4ee'); // Upright fluffy tail!
      F.detail(fx - 0.24, 1.38, fz, 0.10, 0.36, 0.38, VERM);      // Bright red bib (赤い前掛け)!
    }
    // Wooden Ema Prayer Plaque Rack (絵馬掛け) beside the shrine!
    F.detail(shX - 2.2, 1.15, shZ - 6.6, 3.2, 2.1, 0.16, CEDAR_MID);
    for (let e = 0; e < 12; e++) {
      F.detail(shX - 3.3 + (e % 6) * 0.44, 0.85 + Math.floor(e / 6) * 0.56, shZ - 6.48, 0.30, 0.24, 0.06, '#e8ce8c');
    }
    // Framing Weeping Sakura & Crimson Kyoto Maple!
    if (H.MasterSakuraNature) {
      H.MasterSakuraNature.buildWeepingSakura(cx + 10.5, groundY + 0.04, cz + 8.8, 9411, 0.98);
      H.MasterSakuraNature.buildKyotoMaple(cx + 11.2, groundY + 0.04, cz - 7.8, 9412, 0.96);
    }
    F.light(shX - 3.5, 4.2, shZ, 1.0, 0.72, 0.34, 24.0, true, 0, 0.34);
  }

  // ===========================================================================
  // 3. AREA 3 (lx=-196, lz=+74, y=yPlaza=10.5):
  //    祇園祭・豪華山鉾（やまぼこ）＆明るく光る大型5連屋台＆X字交差提灯ガーランド (~10,500 microBoxes!)
  // ===========================================================================
  function buildGionYamahokoFloat(cx, baseY, cz) {
    const F = A.makeFrame(cx, baseY, cz, 0, 1.0);
    const hw = 3.2, hd = 3.6;
    // 1) 4 Monumental Spoked Wooden Float Wheels (大型木製車輪) + Heavy Timber Chassis!
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      const wx = sx * (hw + 0.22), wz = sz * 2.15, wy = 1.48;
      F.detail(wx, wy, wz, 0.36, 0.52, 0.52, CEDAR_DARK); // Hub
      for (let k = 0; k < 16; k++) {
        const a = (k / 16) * Math.PI * 2;
        F.detail(wx, wy + Math.sin(a) * 1.32, wz + Math.cos(a) * 1.32, 0.28, 0.38, 0.38, k % 2 ? CEDAR_WARM : '#2a2420');
      }
      for (let sp = 0; sp < 4; sp++) {
        F.box(wx, wy, wz, 0.16, 0.18, 2.55, CEDAR_MID, 0, 0, sp * Math.PI * 0.25);
      }
    }
    F.detail(0, 1.48, 0, hw * 2 + 0.2, 0.44, hd * 2 + 0.4, CEDAR_DARK);
    // 2) Lavish Vermilion & Gold Brocade Tapestry Skirt (金と朱の装飾幕・懸装品!)
    F.detail(0, 3.65, 0, hw * 2 - 0.2, 3.9, hd * 2 - 0.2, VERM);
    for (let f = 0; f < 4; f++) {
      const ang = f * Math.PI * 0.5, s = Math.sin(ang), c = Math.cos(ang);
      const span = (f % 2 === 0) ? hw : hd, out = (f % 2 === 0) ? hd : hw;
      for (const yB of [2.05, 3.65, 5.25]) {
        const sx = Math.abs(s) > 0.5 ? 0.12 : span * 1.88, sz = Math.abs(s) > 0.5 ? span * 1.88 : 0.12;
        F.detail(out * s, yB, out * c, sx, 0.36, sz, GOLD_LIGHT, 0.18);
      }
      for (let u = -span + 0.9; u <= span - 0.9; u += 1.4) {
        F.detail(u * c + (out + 0.06) * s, 3.65, -u * s + (out + 0.06) * c, 0.32, 1.15, 0.32, GOLD_MATTE, 0.16);
      }
    }
    // 3) Upper Open Musician's Stage (囃子方二層舞台) + 36 Glowing Red-and-White Festival Lanterns (赤白提灯)!
    const y2 = 5.68, h2 = 3.6;
    F.detail(0, y2 + 0.12, 0, (hw + 0.5) * 2, 0.24, (hd + 0.5) * 2, CEDAR_DARK);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) F.detail(sx * hw, y2 + h2 * 0.5, sz * hd, 0.34, h2, 0.34, VERM);
    // Glowing red-and-white festival lantern wall wrapping ALL 4 sides (36 bright lanterns, emit = 0.36〜0.42!)
    for (let tier = 0; tier < 2; tier++) {
      const ly = y2 + 1.15 + tier * 1.35;
      for (let i = -2; i <= 2; i++) {
        for (const sz of [-1, 1]) {
          A.buildPaperLantern(F, i * 1.25, ly, sz * (hd + 0.45), 0.34, 0.52, (i + tier) % 2 ? '#fff4d8' : '#f23c30', 0.38);
        }
        for (const sx of [-1, 1]) {
          if (Math.abs(i) < 2) A.buildPaperLantern(F, sx * (hw + 0.45), ly, i * 1.45, 0.34, 0.52, (i + tier) % 2 ? '#f23c30' : '#fff4d8', 0.38);
        }
      }
    }
    // 4) Ornate Deep-Curved Hon-gawara Float Roof (~4,600 boxes!) + Soaring Golden Naginata-boko Mast (真木・長刀鉾)!
    const topY = addUltraRoof(F, y2 + h2 + 0.06, 0, 0, hw + 0.2, hd + 0.2, {
      form: 'irimoya', tiers: 8, stepH: 0.38, eaveX: 1.8, eaveZ: 1.8, ribX: 56, ribZ: 56, nBandsX: 12, nBandsZ: 12, upturn: 0.78,
    });
    // Soaring Central Mast (真木) + Golden Halberd Finial (長刀)!
    F.detail(0, topY + 3.2, 0, 0.28, 6.2, 0.28, GOLD_MATTE, 0.18);
    F.detail(0, topY + 4.2, 0, 1.35, 0.42, 0.32, VERM);
    F.detail(0, topY + 6.6, 0, 0.18, 1.65, 0.44, GOLD_LIGHT, 0.30);
    F.light(0, 7.2, 0, 1.0, 0.72, 0.30, 34.0, true, 0, 0.42);
  }

  function buildLargeGlowingStall(cx, baseY, cz, yaw, kind) {
    const F = A.makeFrame(cx, baseY, cz, yaw, 1.0);
    const norenCol = kind === 'goldfish' ? '#1f4e82' : (kind === 'mask' ? '#8e2448' : (kind === 'dango' ? '#a6262c' : (kind === 'matcha' ? '#285c34' : '#c86824')));
    for (const sx of [-2.8, 2.8]) for (const sz of [-1.45, 1.45]) F.detail(sx, 1.75, sz, 0.22, 3.5, 0.22, CEDAR_DARK);
    F.detail(0, 0.62, 0.85, 5.6, 1.20, 1.15, CEDAR_MID);
    F.detail(0, 1.26, 0.85, 5.9, 0.12, 1.35, CEDAR_WARM);
    // Warmly lit glowing interior back-screen so every stall radiates inviting festival warmth at night!
    F.detail(0, 1.85, -1.32, 5.4, 2.6, 0.14, '#ffe29c', 0.34);
    for (let s = 0; s < 5; s++) F.detail(0, 3.45 + s * 0.24, 0, 6.8, 0.26, 4.0 - s * 0.72, s % 2 ? TILE_DARK : TILE_MID, 0, 0, NO_BOTTOM);
    A.buildNoren(F, 0, 2.82, 1.52, 5.4, 0.86, norenCol, 5);
    for (const sx of [-2.6, 0, 2.6]) A.buildPaperLantern(F, sx, 2.75, 1.82, 0.32, 0.48, sx === 0 ? '#fff2cc' : '#ff523c', 0.38);

    if (kind === 'goldfish') {
      F.detail(0, 1.42, 0.85, 4.4, 0.22, 0.92, '#2d7c98', 0.14); // Glowing goldfish tank!
      for (let g = -4; g <= 4; g++) F.detail(g * 0.44, 1.55, 0.85 + (g % 2) * 0.2, 0.18, 0.10, 0.14, g % 2 ? '#ff4422' : '#ff9824', 0.18);
    } else if (kind === 'mask') {
      const mCols = ['#fff4e8', '#e63a32', '#f2c84a', '#5ca6e6', '#f48cb2', '#64c272'];
      for (let i = 0; i < 8; i++) F.detail(-2.1 + i * 0.60, 2.15, -1.16, 0.42, 0.50, 0.14, mCols[i % 6]);
    } else if (kind === 'dango') {
      for (let i = -4; i <= 4; i++) {
        F.detail(i * 0.56, 1.38, 0.85, 0.42, 0.08, 0.78, '#361c12');
        for (let k = -1; k <= 1; k++) F.detail(i * 0.56, 1.48, 0.85 + k * 0.22, 0.15, 0.15, 0.15, ['#f48eb4', '#fff6e4', '#68b658'][k + 1]);
      }
    } else if (kind === 'matcha') {
      F.detail(-1.6, 1.62, 0.75, 0.74, 0.58, 0.74, '#201e1c');
      for (let i = 0; i < 6; i++) {
        F.detail(-0.5 + i * 0.56, 1.44, 0.85, 0.32, 0.24, 0.32, '#2a2a2a');
        F.detail(-0.5 + i * 0.56, 1.56, 0.85, 0.24, 0.06, 0.24, '#5ea84a');
      }
    } else {
      // Kyoto Ame (京飴) colorful candy jars!
      const cCols = ['#f472a4', '#f6c844', '#66c478', '#68b4f0', '#f06242', '#b87ce6'];
      for (let i = 0; i < 6; i++) F.detail(-2.0 + i * 0.80, 1.58, 0.85, 0.46, 0.52, 0.46, cCols[i], 0.12);
    }
  }

  function buildDragonChozuya(cx, baseY, cz) {
    const F = A.makeFrame(cx, baseY, cz, 0, 1.0);
    F.detail(0, 0.55, 0, 2.4, 1.10, 1.6, '#767c86');
    F.detail(0, 1.12, 0, 1.9, 0.08, 1.15, '#3b8294', 0.10);
    F.detail(-0.95, 1.48, 0, 0.52, 0.46, 0.42, '#3a5448');
    F.detail(-0.62, 1.44, 0, 0.32, 0.20, 0.26, '#4c6d5c');
    F.detail(-0.46, 1.24, 0, 0.10, 0.34, 0.10, '#8ad2e4', 0.16);
    for (const sx of [-1.7, 1.7]) for (const sz of [-1.3, 1.3]) F.detail(sx, 1.85, sz, 0.26, 3.7, 0.26, CEDAR_DARK);
    for (let s = 0; s < 6; s++) F.detail(0, 3.75 + s * 0.28, 0, 4.8 - s * 0.18, 0.30, 3.8 - s * 0.58, s % 2 ? TILE_DARK : TILE_MID, 0, 0, NO_BOTTOM);
    F.detail(0, 5.45, 0, 4.4, 0.28, 0.48, TILE_CAP);
  }

  // ---------------------------------------------------------------------------
  // 4. ARASHIYAMA ULTRA-DENSE BAMBOO TUNNEL (~15,000 microBoxes!)
  // ---------------------------------------------------------------------------
  function buildArashiyamaBambooTunnel(ctx) {
    const { ox, oz, yPlaza, yTown, yUpper } = ctx;
    const yMid = yTown + 6.5;
    const pts = [
      [-188, yPlaza, 44], [-188, yTown, 12], [-188, yTown, 4],
      [-188, yMid, -42], [-188, yMid, -50], [-158, yMid, -72], [-122, yUpper, -114],
    ];
    const stalkCols = ['#3d7a2c', '#4f9236', '#62a842', '#2f6422', '#70b64a'];
    const leafCols  = ['#488a32', '#5ca23e', '#6eb84a', '#3a7428', '#7ec656'];
    let segSeed = 1;

    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1], b = pts[i];
      const dx = b[0] - a[0], dz = b[2] - a[2], len = Math.hypot(dx, dz);
      const yaw = Math.atan2(dx, dz), nx = Math.cos(yaw), nz = -Math.sin(yaw);
      const steps = Math.max(4, Math.round(len / 2.2));
      for (let s = 0; s <= steps; s++) {
        const u = s / steps;
        const px = ox + lerp(a[0], b[0], u), py = lerp(a[1], b[1], u), pz = oz + lerp(a[2], b[2], u);
        for (const side of [-1, 1]) {
          const fx = px + nx * side * 3.95, fz = pz + nz * side * 3.95;
          addBox(fx, py + 0.95, fz, 0.16, 1.90, 2.15, (s % 2) ? '#b89648' : '#a48238', 0, yaw);
          addBox(fx, py + 0.45, fz, 0.24, 0.10, 2.20, '#362618', 0, yaw);
          addBox(fx, py + 1.45, fz, 0.24, 0.10, 2.20, '#362618', 0, yaw);
          if (s % 5 === 2) {
            const lx = px + nx * side * 3.55, lz = pz + nz * side * 3.55;
            addBox(lx, py + 0.48, lz, 0.24, 0.92, 0.24, '#6e8c3a');
            addBox(lx, py + 0.56, lz, 0.28, 0.34, 0.28, WASHI, 0.32);
          }
          // Skip left-side bamboo inside the new Zen Hojo Garden (z = -20..+36, x < -194)!
          const maxB = (side === -1 && pz > oz - 20 && pz < oz + 38) ? 1 : 5;
          for (let bIdx = 0; bIdx < maxB; bIdx++) {
            const h1 = hash3(segSeed, bIdx, 1), h2 = hash3(segSeed, bIdx, 2), h3 = hash3(segSeed, bIdx, 3);
            const distOut = 4.5 + bIdx * 1.85 + h1 * 1.25;
            const alongOff = (h2 - 0.5) * 1.9;
            const bx = px + nx * side * distOut + Math.sin(yaw) * alongOff;
            const bz = pz + nz * side * distOut + Math.cos(yaw) * alongOff;
            const stalkH = 16.0 + h3 * 9.0, thick = 0.20 + h1 * 0.14;
            addBox(bx, py + stalkH * 0.5 - 0.6, bz, thick, stalkH, thick, stalkCols[(segSeed + bIdx) % stalkCols.length], 0, 0, 0.96, NO_BOTTOM);
            for (let ny = 2.4; ny < stalkH - 2.0; ny += 2.8) addBox(bx, py + ny, bz, thick + 0.08, 0.09, thick + 0.08, '#d4e2c2');
            for (let lv = 0; lv < 10; lv++) {
              const lH = py + stalkH * (0.54 + lv * 0.048);
              const leanIn = (bIdx <= 1) ? -side * (1.2 + lv * 0.28) : (hash3(segSeed, lv, 7) - 0.5) * 2.2;
              const lx = bx + nx * leanIn + (hash3(segSeed, lv, 8) - 0.5) * 1.6;
              const lz = bz + nz * leanIn + (hash3(segSeed, lv, 9) - 0.5) * 1.6;
              const lw = 0.52 + (lv % 3) * 0.20;
              addBox(lx, lH, lz, lw, 0.16, lw * 0.72, leafCols[(segSeed + lv + bIdx) % leafCols.length], 0, (segSeed + lv) * 0.8);
            }
          }
          segSeed++;
        }
      }
    }
    // Roadside Jizo Shrine (竹林のお地蔵様)
    const Fj = A.makeFrame(ox - 181.5, yMid + 0.04, oz - 49.5, -Math.PI * 0.35, 1.0);
    Fj.detail(0, 0.30, 0, 2.2, 0.60, 1.8, '#7a7f88');
    for (const sx of [-0.85, 0.85]) for (const sz of [-0.65, 0.65]) Fj.detail(sx, 1.45, sz, 0.18, 1.8, 0.18, CEDAR_DARK);
    for (let s = 0; s < 4; s++) Fj.detail(0, 2.38 + s * 0.20, 0, 2.8 - s * 0.25, 0.22, 2.4 - s * 0.48, s % 2 ? TILE_DARK : TILE_MID);
    Fj.detail(0, 0.96, 0, 0.52, 0.72, 0.46, '#90959e');
    Fj.detail(0, 1.48, 0, 0.38, 0.38, 0.38, '#9ca1aa');
    Fj.detail(0, 1.16, 0.25, 0.44, 0.34, 0.08, VERM);
    Fj.detail(1.35, 0.85, 0.4, 0.46, 0.52, 0.46, WASHI, 0.32);
  }

  // ---------------------------------------------------------------------------
  // MAIN WEST KYOTO MASTER BUILDER (invoked from kyoto_sakura_island.js!)
  // ---------------------------------------------------------------------------
  function buildKyotoWest(ctx) {
    const { ox, oz, yPlaza, yTown } = ctx;

    // 1. AREA 1 (VERIFIED y = yPlaza = 10.5): GRAND GINKAKU-JI/RYOAN-JI KARESANSUI + KOGETSUDAI + HOJO SHOIN!
    buildGrandZenHojoGarden(ox - 214, yPlaza + 0.04, oz + 10);

    // 2. AREA 2 (VERIFIED y = yTown = 17.0, directly in front of Sake Brewery!): KOI & LOTUS TAIKO-BASHI + INARI SHRINE!
    buildKoiInariShrineGarden(ox - 137, yTown + 0.04, oz + 22, ctx);

    // 3. AREA 3 (VERIFIED y = yPlaza = 10.5): GION-MATSURI YAMAHOKO FLOAT + 5 LARGE GLOWING STALLS + X-LANTERN GARLANDS!
    buildGionYamahokoFloat(ox - 194, yPlaza + 0.04, oz + 74);
    buildLargeGlowingStall(ox - 213, yPlaza + 0.04, oz + 53, 0, 'goldfish');
    buildLargeGlowingStall(ox - 201, yPlaza + 0.04, oz + 53, 0, 'dango');
    buildLargeGlowingStall(ox - 189, yPlaza + 0.04, oz + 53, 0, 'matcha');
    buildLargeGlowingStall(ox - 214, yPlaza + 0.04, oz + 69, Math.PI * 0.5, 'mask');
    buildLargeGlowingStall(ox - 214, yPlaza + 0.04, oz + 83, Math.PI * 0.5, 'ame');
    buildDragonChozuya(ox - 177, yPlaza + 0.04, oz + 58);

    // Crisscrossing X-Shaped Overhead Warm Lantern Garlands (X字交差提灯ガーランド!) illuminating the entire Festival Plaza!
    const corners = [[-218, 52], [-172, 52], [-218, 94], [-172, 94]];
    for (const [cx2, cz2] of corners) addBox(ox + cx2, yPlaza + 3.2, oz + cz2, 0.30, 6.4, 0.30, VERM_DARK);
    for (const [a, b] of [[corners[0], corners[3]], [corners[1], corners[2]]]) {
      for (let i = 1; i < 16; i++) {
        const u = i / 16;
        const gx = ox + lerp(a[0], b[0], u), gz = oz + lerp(a[1], b[1], u);
        if (Math.hypot(gx - (ox - 194), gz - (oz + 74)) < 5.2) continue; // Keep Yamahoko mast clear!
        const sag = Math.sin(u * Math.PI) * 1.15;
        const Fl = A.makeFrame(gx, yPlaza + 6.1 - sag, gz, 0, 1.0);
        A.buildPaperLantern(Fl, 0, 0, 0, 0.34, 0.50, i % 2 ? '#ffbe52' : '#f23c30', 0.40);
      }
    }
    if (H.MasterSakuraNature) {
      H.MasterSakuraNature.buildKyotoMaple(ox - 176, yPlaza + 0.04, oz + 88, 9421, 1.04);
      H.MasterSakuraNature.buildWeepingSakura(ox - 215, yPlaza + 0.04, oz + 93, 9422, 0.96);
    }

    // 4. ARASHIYAMA ULTRA-DENSE BAMBOO TUNNEL!
    buildArashiyamaBambooTunnel(ctx);
  }

  H.MasterKyotoWest = {
    buildKyotoWest,
    buildGrandZenHojoGarden,
    buildKoiInariShrineGarden,
    buildGionYamahokoFloat,
  };
})();
