// Master Ultra-Fine Micro-Voxel Kyoto Grand Romon Gate, Tahoto Pagoda & Bell Tower (v93)
// Dedicated museum-grade builders totaling ~16,500 - 22,500 crisp, non-coplanar microBoxes (ZERO Z-fighting!):
// 1. Grand Vermilion Romon Gate (朱塗りの大楼門, ~9,000 - 11,500 boxes):
//    - Dressed ashlar plinths, wide front/rear stone stairs w/ giboshi railings, open central flagstone passage
//    - 1F coffered ceiling (格天井), warm hanging giant lantern (大提灯), fine vermilion lattice chambers
//      housing sculpted 3D Agyo & Ungyo Nio Guardian Statues (阿吽の金剛力士像) lit by soft indirect glow
//    - 2F open-baluster vermilion koran, gilded Hengaku nameplate (扁額), white plaster & renji-mado lattices
//    - Sweeping Hon-gawara curved Irimoya grand roof with dense tile waves, 3-tier Mitesaki Tokyou, double rafters,
//      hanging lanterns, corner windbells & sculpted golden Onigawara / Shachihoko finials
// 2. Tahoto Pagoda (多宝塔, ~5,500 - 7,500 boxes):
//    - Ashlar plinth, 4-way stairs, open vermilion koran, square 1F hall w/ slightly ajar doors revealing golden altar
//    - Smooth 8-tier white-plaster Kamebara dome (亀腹) + 16-column cylindrical upper hall + circular open koran
//    - Dual curved Hon-gawara roofs with radial underside rafters, tokyou brackets, windbells & sculpted Sorin spire
// 3. Vermilion Bell Tower (鐘楼, ~2,800 - 3,800 boxes):
//    - Ashlar plinth, steps, inward-canting 4-pillar vermilion frame, rainbow koryo beams, 3-tier tokyou & rafters
//    - Sculpted verdigris-bronze Bonsho temple bell (乳・撞座・龍頭) + hanging wooden Shumoku striker log
//    - Deeply upturned Hon-gawara Irimoya roof with golden onigawara & corner windbells
(() => {
  'use strict';

  const H = (window.Hidamari = window.Hidamari || {});
  const { lerp, hash3 } = H.Math;
  const A = H.Arch;

  const NO_BOTTOM = 63 ^ (1 << 3);

  // Shared traditional Kyoto temple palette (strictly balanced, zero blowout!)
  const VERM       = '#c23123';
  const VERM_DARK  = '#8e2117';
  const VERM_RAIL  = '#ce3929';
  const CEDAR_DARK = '#361f12';
  const CEDAR_MID  = '#4e301d';
  const CEDAR_WARM = '#6a4328';
  const PLASTER    = '#f3ece0';
  const GOLD_MATTE = '#d6a52c';
  const GOLD_LIGHT = '#e9bf44';
  const GOLD_DARK  = '#8b6214';
  const BRONZE     = '#595040';
  const TILE_DARK  = '#2b313b';
  const TILE_MID   = '#3a4250';
  const TILE_RIB   = '#4c5666';
  const TILE_CAP   = '#657082';
  const WASHI      = '#ffda88';
  const STONES     = ['#757a84', '#878c96', '#6b707a', '#959aa4', '#7e838d'];

  function makeFaceBox(F) {
    return (face, along, y, out, w, h, d, col, emit = 0, faces = 63) => {
      const ang = face * Math.PI * 0.5;
      const s = Math.sin(ang), c = Math.cos(ang);
      const lx = along * c + out * s;
      const lz = -along * s + out * c;
      const sx = Math.abs(s) > 0.5 ? d : w;
      const sz = Math.abs(s) > 0.5 ? w : d;
      F.detail(lx, y, lz, sx, h, sz, col, emit, 0, faces);
    };
  }

  // Reusable ultra-fine Hon-gawara curved roof with 3-tier Tokyou, double rafters, wave ribs, upturned corners & windbells!
  function addHonGawaraRoof(F, faceBox, yEave, wallHW, wallHD, eaveX, eaveZ, opt = {}) {
    const tiers = opt.tiers || 8;
    const stepH = opt.stepH || 0.56;
    const form = opt.form || 'irimoya';
    const ribX = opt.ribX || 52;
    const ribZ = opt.ribZ || 34;
    const nBands = opt.nBands || 8;
    const rHW = wallHW + eaveX, rHD = wallHD + eaveZ;
    const topHW = form === 'hogyo' ? 0.65 : Math.max(wallHW * 0.52, 2.2);
    const topHD = form === 'hogyo' ? 0.65 : 0.82;

    // 1) 3-tier Mitesaki Tokyou brackets + double-layer underside rafters (地垂木 + 飛檐垂木)
    if (opt.brackets !== false) {
      for (let f = 0; f < 4; f++) {
        const span = (f % 2 === 0) ? wallHW : wallHD;
        const out  = (f % 2 === 0) ? wallHD : wallHW;
        const eave = (f % 2 === 0) ? eaveZ : eaveX;
        const oSpan = (f % 2 === 0) ? rHW : rHD;
        const nB = Math.max(3, Math.round((span * 2) / 3.8));
        for (let i = 0; i <= nB; i++) {
          const bx = lerp(-(span - 0.5), span - 0.5, i / nB);
          faceBox(f, bx, yEave - 0.64, out + 0.30, 0.32, 0.22, 0.54, VERM_DARK);
          faceBox(f, bx, yEave - 0.40, out + 0.72, 0.96, 0.16, 0.46, VERM);
          faceBox(f, bx, yEave - 0.16, out + 1.18, 0.32, 0.22, 0.72, VERM_DARK);
        }
        faceBox(f, 0, yEave - 0.02, out + 1.44, (span + 1.5) * 2, 0.22, 0.24, CEDAR_DARK);
        const nRaf = Math.max(14, Math.round((oSpan * 2) / 0.88));
        for (let r = 0; r <= nRaf; r++) {
          const rx = lerp(-(oSpan - 0.40), oSpan - 0.40, r / nRaf);
          faceBox(f, rx, yEave + 0.10, out + eave * 0.42, 0.12, 0.13, eave * 0.78, CEDAR_MID);
          faceBox(f, rx, yEave + 0.22, out + eave * 0.66, 0.11, 0.12, eave * 0.70, CEDAR_WARM);
        }
      }
    }

    // 2) Inner solid dark-tile stepped core (strictly inset -0.14m from wave ribs -> ZERO Z-fighting!)
    const rBaseY = yEave + 0.34;
    let rTopY = rBaseY;
    for (let i = 0; i < tiers; i++) {
      const u = tiers > 1 ? i / (tiers - 1) : 1;
      const curve = Math.pow(u, 1.28) - 0.05 * Math.sin(u * Math.PI);
      const cHW = lerp(rHW - 0.14, topHW, curve);
      const cHD = lerp(rHD - 0.14, topHD, Math.pow(u, 1.16) - 0.04 * Math.sin(u * Math.PI));
      const y = rBaseY + i * stepH;
      F.detail(0, y, 0, cHW * 2, stepH + 0.04, cHD * 2, i % 2 ? TILE_DARK : TILE_MID, 0, 0, NO_BOTTOM);
      rTopY = y + stepH * 0.5;
    }

    // 3) Raised Hon-gawara wave ribs (丸瓦・平瓦) + circular eave caps (軒丸瓦) + upturned corners!
    const liftMax = opt.cornerLift ?? 1.15;
    for (let f = 0; f < 4; f++) {
      const isZ = (f % 2 === 0);
      const cols = isZ ? ribX : ribZ;
      const s0 = isZ ? rHW : rHD, o0 = isZ ? rHD : rHW;
      const s1 = isZ ? topHW : topHD, o1 = isZ ? topHD : topHW;
      for (let c = 0; c <= cols; c++) {
        const frac = (c / cols) * 2 - 1;
        const cornerLift = Math.pow(Math.abs(frac), 2.6) * liftMax;
        for (let b = 0; b < nBands; b++) {
          const u0 = b / nBands;
          const curve = Math.pow(u0, 1.25) - 0.05 * Math.sin(u0 * Math.PI);
          const cSpan = lerp(s0, s1 + 0.30, curve);
          const cOut  = lerp(o0, o1 + 0.22, Math.pow(u0, 1.15));
          const along = frac * (cSpan - 0.24);
          if (Math.abs(along) > cSpan - 0.14) continue;
          const by = rBaseY + b * (tiers * stepH / nBands) + 0.22 + cornerLift * (1.0 - b / (nBands + 1));
          const bDepth = Math.max(0.45, (o0 - o1) / nBands * 1.12);
          faceBox(f, along, by, cOut - bDepth * 0.36 + 0.06, 0.22, 0.16, bDepth, (c + b) % 2 ? TILE_RIB : TILE_MID, 0, NO_BOTTOM);
        }
        // Eave-end circular tile boss (軒丸瓦)
        faceBox(f, frac * (s0 - 0.16), rBaseY + 0.12 + cornerLift, o0 + 0.07, 0.26, 0.24, 0.24, TILE_CAP);
      }
    }

    // 4) 4 Sweeping Curved Hip Ridges (降り棟) + Corner Tips + Hanging Golden Windbells (風鐸)
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      const hipN = Math.max(6, Math.round(tiers * 0.85));
      for (let k = 0; k < hipN; k++) {
        const uk = k / (hipN - 1);
        const hx = sx * lerp(topHW + 0.20, rHW + 0.26, uk);
        const hz = sz * lerp(topHD + 0.20, rHD + 0.26, uk);
        const lift = Math.pow(uk, 2.4) * (liftMax + 0.24);
        const hy = lerp(rTopY + 0.08, rBaseY + 0.18, uk) + lift;
        F.detail(hx, hy, hz, 0.56, 0.34, 0.56, k === hipN - 1 ? TILE_CAP : TILE_RIB);
      }
      F.detail(sx * (rHW + 0.30), rBaseY + liftMax + 0.62, sz * (rHD + 0.30), 0.36, 0.36, 0.36, GOLD_MATTE, 0.16);
      if (opt.windbells !== false) {
        const bx = sx * (rHW - 0.12), bz = sz * (rHD - 0.12), by = rBaseY + 0.20;
        F.detail(bx, by - 0.20, bz, 0.07, 0.38, 0.07, BRONZE);
        F.detail(bx, by - 0.54, bz, 0.24, 0.42, 0.24, GOLD_MATTE, 0.14);
        F.detail(bx, by - 0.78, bz, 0.30, 0.12, 0.30, GOLD_DARK);
        F.detail(bx, by - 1.06, bz, 0.14, 0.32, 0.05, GOLD_LIGHT, 0.20);
      }
    }

    // 5) Main Ridge (大棟) + Golden Onigawara / Shachihoko (for irimoya roofs)
    if (form !== 'hogyo') {
      F.detail(0, rTopY + 0.32, 0, topHW * 2 + 0.8, 0.58, 1.04, TILE_DARK);
      F.detail(0, rTopY + 0.70, 0, topHW * 2 + 0.4, 0.24, 0.62, TILE_CAP);
      for (const sx of [-1, 1]) {
        const ox = sx * (topHW + 0.32);
        F.detail(ox, rTopY + 0.72, 0, 0.72, 0.92, 0.88, TILE_DARK);
        if (opt.shachihoko) {
          // Sculpted curved Golden Shachihoko (鯱鉾)!
          F.detail(ox, rTopY + 1.38, 0, 0.58, 0.62, 0.58, GOLD_LIGHT, 0.24);
          F.detail(ox + sx * 0.26, rTopY + 1.98, 0, 0.42, 0.72, 0.42, GOLD_LIGHT, 0.26);
          F.detail(ox + sx * 0.46, rTopY + 2.52, 0, 0.54, 0.42, 0.22, GOLD_MATTE, 0.26); // Curved tail fin!
        } else {
          F.detail(ox, rTopY + 1.36, 0, 0.52, 0.64, 0.52, GOLD_LIGHT, 0.22);
        }
      }
    }
    return rTopY + 0.35;
  }

  // Reusable open-baluster Vermilion Koran railing
  function addOpenVermKoran(F, faceBox, yFloor, rHW, rHD) {
    for (let f = 0; f < 4; f++) {
      const span = (f % 2 === 0) ? rHW : rHD;
      const out  = (f % 2 === 0) ? rHD : rHW;
      faceBox(f, 0, yFloor + 0.94, out, span * 2 + 0.28, 0.14, 0.18, VERM_RAIL);
      faceBox(f, 0, yFloor + 0.52, out, span * 2 - 0.14, 0.09, 0.09, VERM_DARK);
      faceBox(f, 0, yFloor + 0.14, out, span * 2 + 0.10, 0.14, 0.16, CEDAR_DARK);
      const nP = Math.max(6, Math.round((span * 2) / 1.25));
      for (let i = 0; i <= nP; i++) {
        faceBox(f, lerp(-(span - 0.12), span - 0.12, i / nP), yFloor + 0.54, out, 0.11, 0.74, 0.11, VERM);
      }
    }
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      F.detail(sx * rHW, yFloor + 1.10, sz * rHD, 0.24, 0.18, 0.24, GOLD_MATTE, 0.16);
      F.detail(sx * rHW, yFloor + 1.26, sz * rHD, 0.14, 0.14, 0.14, GOLD_LIGHT, 0.20);
    }
  }

  // ===========================================================================
  // 1. GRAND VERMILION ROMON GATE (朱塗りの大楼門: ~9,000 - 11,500 microBoxes!)
  // ===========================================================================
  function buildMasterRomon(cx, baseY, cz, yaw = 0) {
    const F = A.makeFrame(cx, baseY, cz, yaw, 1.0);
    const faceBox = makeFaceBox(F);
    const hw = 16.5, hd = 7.4;

    // 1A. DRESSED ASHLAR STONE PLINTHS (Left & Right flanking the open central passage) + WIDE FRONT & REAR STAIRS
    const pH = 1.45;
    for (const sx of [-1, 1]) {
      const px = sx * 10.8, pW = 5.6, pD = 7.8;
      F.detail(px, pH * 0.5, 0, (pW - 0.16) * 2, pH - 0.04, (pD - 0.16) * 2, '#5a6069', 0, 0, NO_BOTTOM);
      for (let c = 0; c < 3; c++) {
        const y = 0.12 + (c + 0.5) * ((pH - 0.24) / 3);
        const off = (c % 2) * 1.1;
        for (let u = -pW + off; u < pW - 0.2; u += 2.2) {
          const seg = Math.min(2.1, pW - u);
          if (seg < 0.35) continue;
          const col = STONES[Math.floor(hash3(c * 17 + (sx > 0 ? 5 : 1), Math.round(u * 10), 3) * STONES.length)];
          F.detail(px + u + seg * 0.5, y, pD - 0.02, seg, 0.36, 0.30, col);
          F.detail(px + u + seg * 0.5, y, -(pD - 0.02), seg, 0.36, 0.30, col);
        }
        for (let z = -pD + off; z < pD - 0.2; z += 2.2) {
          const seg = Math.min(2.1, pD - z);
          if (seg < 0.35) continue;
          const col = STONES[Math.floor(hash3(c * 23, Math.round(z * 10), 7) * STONES.length)];
          F.detail(px + sx * (pW - 0.02), y, z + seg * 0.5, 0.30, 0.36, seg, col);
          F.detail(px - sx * (pW - 0.02), y, z + seg * 0.5, 0.30, 0.36, seg, col);
        }
      }
      F.detail(px, pH - 0.08, 0, pW * 2 + 0.44, 0.20, pD * 2 + 0.44, '#a1a6b0', 0, 0, NO_BOTTOM);
    }
    // Central stone flagstone passage + wide front (+Z) & rear (-Z) granite entry steps with giboshi stone railings
    F.detail(0, 0.12, 0, 10.6, 0.24, 16.0, '#aeb3bc', 0, 0, NO_BOTTOM);
    for (const sz of [-1, 1]) {
      for (let s = 0; s < 3; s++) {
        F.detail(0, 0.08 + s * 0.06, sz * (8.4 + (2 - s) * 0.55), 11.4, 0.14, 0.52, s % 2 ? '#c2c7d0' : '#b2b7c0', 0, 0, NO_BOTTOM);
      }
      for (const sx of [-1, 1]) {
        F.detail(sx * 5.9, 0.55, sz * 9.0, 0.46, 1.10, 2.2, '#868b95', 0, 0, NO_BOTTOM);
        F.detail(sx * 5.9, 1.24, sz * 10.0, 0.32, 0.24, 0.32, GOLD_MATTE, 0.14);
      }
    }

    // 1B. 1F: COFFERED PASSAGE CEILING (格天井) + GIANT HANGING LANTERN (大提灯) + NIO GUARDIAN CHAMBERS (阿吽仁王像!)
    const h1 = 9.4, y1Top = pH + h1;
    // Coffered ceiling overhead across the central passage (y = y1Top - 0.55)
    F.detail(0, y1Top - 0.25, 0, 11.4, 0.45, 14.6, CEDAR_DARK);
    for (let cx2 = -4.5; cx2 <= 4.5; cx2 += 1.5) {
      F.detail(cx2, y1Top - 0.58, 0, 0.20, 0.26, 14.2, VERM_DARK);
    }
    for (let cz2 = -6.0; cz2 <= 6.0; cz2 += 1.5) {
      F.detail(0, y1Top - 0.58, cz2, 10.4, 0.26, 0.20, VERM_DARK);
    }
    for (let cx2 = -3.75; cx2 <= 3.75; cx2 += 1.5) {
      for (let cz2 = -5.25; cz2 <= 5.25; cz2 += 1.5) {
        F.detail(cx2, y1Top - 0.48, cz2, 0.42, 0.08, 0.42, GOLD_MATTE, 0.12);
      }
    }
    // Giant Warm Hanging Temple Lantern (大提灯, tasteful emit = 0.34!)
    F.detail(0, y1Top - 0.90, 0, 0.22, 0.85, 0.22, BRONZE);
    F.detail(0, y1Top - 1.38, 0, 2.05, 0.28, 2.05, '#261e1a');
    for (let r = 0; r < 7; r++) {
      const u = (r - 3) / 3;
      const w = 2.90 - u * u * 0.82;
      const ly = y1Top - 1.72 - r * 0.42;
      F.detail(0, ly, 0, w, 0.36, w, r === 3 ? '#f4c468' : '#e65038', 0.34);
      F.detail(0, ly - 0.19, 0, w + 0.08, 0.06, w + 0.08, '#2a1d18');
    }
    F.detail(0, y1Top - 4.72, 0, 2.05, 0.28, 2.05, '#261e1a');
    F.detail(0, y1Top - 5.18, 0, 0.52, 0.72, 0.52, GOLD_MATTE, 0.18);

    // Left & Right Nio Guardian Chambers (仁王の間) with fine vertical vermilion lattice & sculpted 3D Agyo / Ungyo Statues!
    for (const sx of [-1, 1]) {
      const rx = sx * 10.8, cW = 5.1, cD = 6.8;
      // 4 proud corner & mid vermilion columns
      for (const px of [-cW, 0, cW]) for (const pz of [-cD, 0, cD]) {
        if (px === 0 && pz === 0) continue;
        F.detail(rx + px, pH + h1 * 0.5, pz, 0.54, h1, 0.54, VERM);
      }
      // Outer side white plaster wall & passage-facing inner wall
      F.detail(rx + sx * (cW - 0.14), pH + h1 * 0.5, 0, 0.24, h1 - 0.2, cD * 2 - 0.4, PLASTER);
      F.detail(rx - sx * (cW - 0.14), pH + h1 * 0.5, 0, 0.24, h1 - 0.2, cD * 2 - 0.4, PLASTER);
      // Recessed warm indirect chamber backdrop & ceiling glow
      F.detail(rx, pH + h1 - 0.30, 0, cW * 2 - 0.4, 0.45, cD * 2 - 0.4, CEDAR_DARK);
      F.detail(rx, pH + h1 - 0.75, 0, 2.2, 0.22, 2.2, WASHI, 0.26); // Soft indirect alcove light!

      // Front (+Z) & Rear (-Z) Fine Vermilion Vertical Lattice Screens (clear open gaps to peek at Nio Statues!)
      for (const sz of [-1, 1]) {
        const lz = sz * (cD - 0.08);
        F.detail(rx, pH + 1.15, lz, cW * 2 - 0.4, 2.1, 0.26, VERM_DARK); // Lower wainscot panel
        F.detail(rx, pH + h1 - 1.05, lz, cW * 2 - 0.4, 1.9, 0.24, PLASTER); // Upper white plaster transom
        F.detail(rx, pH + 2.26, lz + sz * 0.04, cW * 2 - 0.3, 0.20, 0.26, VERM);
        F.detail(rx, pH + h1 - 2.04, lz + sz * 0.04, cW * 2 - 0.3, 0.20, 0.26, VERM);
        // 13 slender vertical vermilion lattice bars (clear peek-through gaps!)
        for (let b = -6; b <= 6; b++) {
          F.detail(rx + b * 0.72, pH + 4.85, lz, 0.11, 5.1, 0.12, VERM_RAIL);
        }
        F.detail(rx, pH + 4.85, lz + sz * 0.06, cW * 2 - 0.5, 0.10, 0.08, VERM_DARK);
      }

      // SCULPTED 3D KONGO RIKISHI STATUE (阿形 sx=+1 / 吽形 sx=-1) standing inside the chamber!
      const sy = pH + 0.15;
      const bodyCol = sx > 0 ? '#a8442a' : '#8d4c36'; // Traditional vermilion-ochre / weathered-bronze guardian tone
      const clothCol = '#2d484c';
      // Stepped rock-lotus pedestal
      F.detail(rx, sy + 0.55, 0, 3.6, 1.1, 3.2, '#626770');
      F.detail(rx, sy + 1.28, 0, 2.8, 0.38, 2.6, GOLD_DARK);
      // Powerful martial stance: legs, waist skirt, muscular torso, shoulders & head
      F.detail(rx - 0.72, sy + 2.45,  0.22, 0.72, 2.1, 0.78, bodyCol);
      F.detail(rx + 0.72, sy + 2.45, -0.18, 0.72, 2.1, 0.78, bodyCol);
      F.detail(rx, sy + 3.45, 0, 2.25, 0.95, 1.35, clothCol);
      F.detail(rx, sy + 4.75, 0, 2.35, 1.85, 1.25, bodyCol);
      F.detail(rx, sy + 5.95, 0.15, 1.15, 1.15, 1.10, bodyCol, 0.06); // Fierce guardian head
      F.detail(rx, sy + 6.72, 0.05, 0.56, 0.52, 0.56, '#261e1a');     // Topknot
      // Dynamic arms + Golden Vajra Club (金剛杵) for Agyo (right) & martial guard for Ungyo (left)
      if (sx > 0) {
        F.box(rx + 1.48, sy + 5.85, 0.35, 0.62, 1.85, 0.62, bodyCol, 0, 0, 0, -0.35);
        F.detail(rx + 1.85, sy + 6.95, 0.45, 0.28, 2.25, 0.28, GOLD_LIGHT, 0.24); // Raised golden vajra!
        F.box(rx - 1.42, sy + 4.65, 0.55, 0.58, 1.55, 0.58, bodyCol, 0, 0, 0, 0.42);
      } else {
        F.box(rx - 1.48, sy + 5.25, 0.45, 0.62, 1.75, 0.62, bodyCol, 0, 0, 0, 0.25);
        F.box(rx + 1.42, sy + 4.45, 0.65, 0.58, 1.55, 0.58, bodyCol, 0, 0, 0, -0.38);
      }
      // Flowing celestial ribbon scarf (天衣) arching behind the shoulders
      F.detail(rx, sy + 6.95, -0.68, 3.6, 0.26, 0.24, GOLD_MATTE, 0.16);
      for (const s2 of [-1, 1]) F.detail(rx + s2 * 1.82, sy + 4.85, -0.68, 0.24, 4.2, 0.24, GOLD_MATTE, 0.14);
    }

    // 1F Intermediate Eave Skirt Roof (腰屋根)
    const y1EaveTop = addHonGawaraRoof(F, faceBox, y1Top + 0.06, hw, hd, 2.6, 2.3, {
      tiers: 4, stepH: 0.48, form: 'irimoya', ribX: 72, ribZ: 38, nBands: 7, cornerLift: 0.78, windbells: false,
    });

    // 1C. 2F: OPEN-BALUSTER VERMILION KORAN + GILDED HENGAKU PLAQUE (扁額) + WHITE PLASTER & RENJI-MADO
    const y2 = y1EaveTop - 0.10, h2 = 6.6;
    const hw2 = hw * 0.86, hd2 = hd * 0.80; // 14.19 x 5.92
    const eng2HW = hw2 + 1.45, eng2HD = hd2 + 1.45;
    F.detail(0, y2 + 0.10, 0, eng2HW * 2, 0.22, eng2HD * 2, CEDAR_DARK, 0, 0, NO_BOTTOM);
    addOpenVermKoran(F, faceBox, y2 + 0.22, eng2HW - 0.08, eng2HD - 0.08);

    // 2F Recessed White Plaster Core + Proud Vermilion Columns + Renji-mado + Gilded Hengaku Nameplate!
    F.detail(0, y2 + 0.22 + h2 * 0.5, 0, (hw2 - 0.16) * 2, h2, (hd2 - 0.16) * 2, PLASTER, 0, 0, NO_BOTTOM);
    for (let f = 0; f < 4; f++) {
      const span = (f % 2 === 0) ? hw2 : hd2;
      const out  = (f % 2 === 0) ? hd2 : hw2;
      const nC = (f % 2 === 0) ? 6 : 3;
      for (let i = 0; i <= nC; i++) {
        faceBox(f, lerp(-span, span, i / nC), y2 + 0.22 + h2 * 0.5, out + 0.06, 0.40, h2, 0.30, VERM);
      }
      faceBox(f, 0, y2 + 0.48, out + 0.02, span * 2 - 0.2, 0.24, 0.20, VERM_DARK);
      faceBox(f, 0, y2 + 0.22 + h2 - 0.24, out + 0.04, span * 2 + 0.18, 0.28, 0.24, VERM);
      // Flanking Renji-mado vertical lattice windows
      if (f % 2 === 0) {
        for (const wx of [-9.4, -4.7, 4.7, 9.4]) {
          faceBox(f, wx, y2 + 3.4, out - 0.08, 3.2, 3.0, 0.10, '#24150d');
          for (let r = -3; r <= 3; r++) faceBox(f, wx + r * 0.42, y2 + 3.4, out + 0.02, 0.09, 3.0, 0.10, VERM);
        }
        // Central Gilded Hengaku Nameplate Plaque (扁額)!
        faceBox(f, 0, y2 + 4.35, out + 0.20, 3.2, 4.1, 0.24, '#1b1612');
        faceBox(f, 0, y2 + 6.45, out + 0.24, 3.5, 0.24, 0.28, GOLD_LIGHT, 0.22);
        faceBox(f, 0, y2 + 2.25, out + 0.24, 3.5, 0.24, 0.28, GOLD_LIGHT, 0.22);
        for (const s2 of [-1, 1]) faceBox(f, s2 * 1.65, y2 + 4.35, out + 0.24, 0.24, 4.4, 0.28, GOLD_LIGHT, 0.22);
        // Gilded vertical calligraphy brush strokes inside Hengaku
        for (let k = 0; k < 4; k++) {
          faceBox(f, 0, y2 + 5.55 - k * 0.82, out + 0.34, 0.92 - (k % 2) * 0.28, 0.44, 0.08, GOLD_LIGHT, 0.26);
        }
      }
    }

    // 1D. GRAND HON-GAWARA CURVED IRIMOYA MAIN ROOF + GOLDEN SHACHIHOKO + HANGING LANTERNS!
    addHonGawaraRoof(F, faceBox, y2 + 0.22 + h2 + 0.08, hw2, hd2, 3.8, 3.4, {
      tiers: 10, stepH: 0.62, form: 'irimoya', ribX: 112, ribZ: 58, nBands: 16,
      cornerLift: 1.32, windbells: true, shachihoko: true,
    });
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      A.buildPaperLantern(F, sx * (hw2 + 2.2), y2 + h2 - 0.6, sz * (hd2 + 2.0), 0.56, 0.86, '#ffbe52', 0.28);
    }

    F.light(0, 8.2, 3.5, 1.0, 0.68, 0.30, 34.0, true, 0, 0.40);
    F.light(0, 8.2, -3.5, 1.0, 0.68, 0.30, 28.0, true, 0, 0.32);
    return { x: cx, y: baseY, z: cz, hw: hw + 1.8, hd: hd + 1.8, kind: 'kyoto_grand_romon' };
  }

  // ===========================================================================
  // 2. TAHOTO PAGODA (多宝塔: ~5,500 - 7,500 microBoxes!)
  // ===========================================================================
  function buildMasterTahoto(cx, baseY, cz, yaw = 0) {
    const F = A.makeFrame(cx, baseY, cz, yaw, 1.0);
    const faceBox = makeFaceBox(F);
    const hw = 7.2, pHW = 8.9, pH = 1.95;

    // 2A. MULTI-TONE ASHLAR STONE PLINTH + 4-DIRECTION GRANITE STAIRS
    F.detail(0, pH * 0.5, 0, (pHW - 0.16) * 2, pH - 0.04, (pHW - 0.16) * 2, '#5a6069', 0, 0, NO_BOTTOM);
    const pCourses = 4, pCh = (pH - 0.24) / pCourses;
    for (let f = 0; f < 4; f++) {
      for (let c = 0; c < pCourses; c++) {
        const y = 0.12 + (c + 0.5) * pCh, off = (c % 2) * 1.1;
        for (let u = -pHW + off; u < pHW - 0.2; u += 2.2) {
          const seg = Math.min(2.1, pHW - u);
          if (seg < 0.35) continue;
          const col = STONES[Math.floor(hash3(f * 23 + c * 11, Math.round(u * 10), 17) * STONES.length)];
          faceBox(f, u + seg * 0.5, y, pHW - 0.02, seg, pCh - 0.07, 0.32, col);
        }
      }
      faceBox(f, 0, pH - 0.09, pHW + 0.15, pHW * 2 + 0.48, 0.22, 0.46, '#a2a7b1', 0, NO_BOTTOM);
      // 4-direction stone steps
      for (let s = 0; s < 5; s++) {
        const sy = (s + 0.5) * (pH / 5);
        faceBox(f, 0, sy * 0.5, pHW + 2.2 - s * 0.42, 3.6, sy, 0.44, s % 2 ? '#9ca1ab' : '#898e98', 0, NO_BOTTOM);
      }
    }
    F.detail(0, pH - 0.02, 0, pHW * 2 + 0.14, 0.14, pHW * 2 + 0.14, '#90959f', 0, 0, NO_BOTTOM);

    // 2B. 1F SQUARE HALL (方形下層) + OPEN VERMILION KORAN + AJAR DOORS REVEALING GOLDEN ALTAR!
    const y1 = pH + 0.08, h1 = 6.2;
    const engHW = hw + 1.35;
    F.detail(0, y1 + 0.08, 0, engHW * 2, 0.18, engHW * 2, CEDAR_MID, 0, 0, NO_BOTTOM);
    addOpenVermKoran(F, faceBox, y1 + 0.18, engHW - 0.08, engHW - 0.08);

    // Recessed plaster walls (leaving front center doorway open to peek at the glowing golden inner altar!)
    F.detail(0, y1 + 0.18 + h1 * 0.5, -(hw - 0.18), (hw - 0.18) * 2, h1, 0.28, PLASTER);
    for (const sx of [-1, 1]) {
      F.detail(sx * (hw - 0.18), y1 + 0.18 + h1 * 0.5, 0, 0.28, h1, (hw - 0.18) * 2, PLASTER);
      F.detail(sx * 4.8, y1 + 0.18 + h1 * 0.5, hw - 0.18, 4.6, h1, 0.28, PLASTER);
    }
    F.detail(0, y1 + 0.18 + h1 - 1.1, hw - 0.18, 5.2, 2.2, 0.26, PLASTER);
    // Warm Golden Inner Altar visible through the ajar front double doors!
    F.detail(0, y1 + 1.4, -1.5, 4.4, 2.2, 2.4, CEDAR_DARK);
    F.detail(0, y1 + 3.2, -1.5, 2.2, 2.6, 1.4, GOLD_LIGHT, 0.30);
    // Ajar double wooden lattice doors on front (+Z) + closed lattice doors on other 3 sides
    for (const sx of [-1, 1]) {
      F.box(sx * 2.15, y1 + 2.35, hw + 0.52, 1.75, 4.1, 0.14, CEDAR_DARK, 0, sx * 0.55);
      F.box(sx * 2.15, y1 + 2.35, hw + 0.58, 1.45, 3.6, 0.08, WASHI, 0.28, sx * 0.55);
    }
    for (let f = 0; f < 4; f++) {
      for (let i = 0; i <= 3; i++) {
        faceBox(f, lerp(-hw, hw, i / 3), y1 + 0.18 + h1 * 0.5, hw + 0.06, 0.44, h1, 0.34, VERM);
      }
      faceBox(f, 0, y1 + 0.44, hw + 0.02, hw * 2 - 0.2, 0.22, 0.20, VERM_DARK);
      faceBox(f, 0, y1 + 0.18 + h1 - 0.22, hw + 0.04, hw * 2 + 0.18, 0.26, 0.24, VERM);
      if (f > 0) {
        faceBox(f, 0, y1 + 2.4, hw - 0.04, 3.4, 4.0, 0.12, WASHI, 0.26);
        for (let b = -3; b <= 3; b++) faceBox(f, b * 0.52, y1 + 2.4, hw + 0.06, 0.09, 4.0, 0.10, CEDAR_DARK);
      }
    }

    // 1F Square Hon-gawara Curved Roof!
    const r1Top = addHonGawaraRoof(F, faceBox, y1 + 0.18 + h1 + 0.06, hw, hw, 3.2, 3.2, {
      tiers: 6, stepH: 0.46, form: 'hogyo', ribX: 60, ribZ: 60, nBands: 10, cornerLift: 0.96, windbells: true,
    });

    // 2C. SMOOTH WHITE-PLASTER "KAMEBARA" ROUND DOME (亀腹) + 16-PILLAR CYLINDRICAL UPPER STORY + CIRCULAR KORAN!
    const domeY = r1Top - 0.15;
    // 8-tier smooth circular white-plaster Kamebara dome (24 radial segments per tier!)
    for (let t = 0; t < 8; t++) {
      const u = t / 7;
      const rad = lerp(5.45, 4.15, Math.pow(u, 0.82));
      const dy = domeY + t * 0.34;
      const segW = (2 * Math.PI * rad) / 24 + 0.16;
      for (let k = 0; k < 24; k++) {
        const a = (k / 24) * Math.PI * 2;
        F.box(Math.sin(a) * rad, dy, Math.cos(a) * rad, segW, 0.38, 0.55, (t + k) % 2 ? PLASTER : '#eae2d2', 0, a);
      }
    }

    // Cylindrical Upper Story (円筒形上層) + Circular Open-Baluster Vermilion Koran!
    const uY = domeY + 2.75, uH = 4.6, uRad = 3.95, korRad = 5.10;
    // Circular engawa deck & 24-post circular open-baluster vermilion koran!
    for (let k = 0; k < 24; k++) {
      const a = (k / 24) * Math.PI * 2;
      F.box(Math.sin(a) * (korRad - 0.55), uY + 0.08, Math.cos(a) * (korRad - 0.55), 1.45, 0.20, 1.35, CEDAR_MID, 0, a);
      F.box(Math.sin(a) * korRad, uY + 0.94, Math.cos(a) * korRad, 1.40, 0.14, 0.16, VERM_RAIL, 0, a);
      F.box(Math.sin(a) * korRad, uY + 0.52, Math.cos(a) * korRad, 1.36, 0.09, 0.09, VERM_DARK, 0, a);
      F.box(Math.sin(a) * korRad, uY + 0.52, Math.cos(a) * korRad, 0.11, 0.74, 0.11, VERM, 0, a);
      if (k % 6 === 0) F.detail(Math.sin(a) * korRad, uY + 1.12, Math.cos(a) * korRad, 0.22, 0.18, 0.22, GOLD_LIGHT, 0.16);
    }
    // Recessed circular white plaster drum + 16 proud vermilion perimeter columns + radial under-eave rafters (放射状垂木)!
    for (let k = 0; k < 16; k++) {
      const a = (k / 16) * Math.PI * 2;
      F.box(Math.sin(a) * (uRad - 0.18), uY + 0.18 + uH * 0.5, Math.cos(a) * (uRad - 0.18), 1.62, uH, 0.26, PLASTER, 0, a);
      F.box(Math.sin(a) * (uRad + 0.06), uY + 0.18 + uH * 0.5, Math.cos(a) * (uRad + 0.06), 0.34, uH, 0.30, VERM, 0, a);
      // 3-tier radial Tokyou brackets
      F.box(Math.sin(a) * (uRad + 0.38), uY + uH - 0.38, Math.cos(a) * (uRad + 0.38), 0.30, 0.22, 0.55, VERM_DARK, 0, a);
      F.box(Math.sin(a) * (uRad + 0.78), uY + uH - 0.12, Math.cos(a) * (uRad + 0.78), 0.68, 0.18, 0.68, VERM, 0, a);
    }
    // 36 Radial Underside Rafters (放射状垂木) fanning out 360° under the upper roof!
    for (let k = 0; k < 36; k++) {
      const a = (k / 36) * Math.PI * 2;
      F.box(Math.sin(a) * (uRad + 2.05), uY + uH + 0.16, Math.cos(a) * (uRad + 2.05), 0.12, 0.14, 3.6, CEDAR_WARM, 0, a);
    }

    // 2D. UPPER CURVED HON-GAWARA ROOF + FINELY SCULPTED SORIN SPIRE (露盤・伏鉢・請花・九輪・水煙・宝珠)
    const r2Top = addHonGawaraRoof(F, faceBox, uY + uH + 0.10, uRad + 0.5, uRad + 0.5, 3.6, 3.6, {
      tiers: 8, stepH: 0.48, form: 'hogyo', ribX: 52, ribZ: 52, nBands: 11, cornerLift: 1.15, windbells: true, brackets: false,
    });
    const sY = r2Top - 0.05;
    F.detail(0, sY + 0.34, 0, 2.20, 0.68, 2.20, CEDAR_DARK);
    F.detail(0, sY + 0.80, 0, 1.75, 0.28, 1.75, BRONZE);
    F.detail(0, sY + 1.18, 0, 1.38, 0.34, 1.38, GOLD_MATTE, 0.14);
    F.detail(0, sY + 1.48, 0, 1.02, 0.24, 1.02, GOLD_LIGHT, 0.16);
    for (let p = 0; p < 8; p++) {
      const a = (p / 8) * Math.PI * 2;
      F.box(Math.sin(a) * 0.56, sY + 1.76, Math.cos(a) * 0.56, 0.28, 0.26, 0.22, GOLD_LIGHT, 0.18, a);
    }
    F.detail(0, sY + 6.80, 0, 0.30, 10.6, 0.30, GOLD_MATTE, 0.18);
    for (let r = 0; r < 9; r++) {
      const rw = lerp(1.48, 0.96, r / 8);
      F.detail(0, sY + 2.35 + r * 0.72, 0, rw, 0.18, rw, GOLD_LIGHT, 0.22);
    }
    for (let f = 0; f < 4; f++) {
      faceBox(f, 0, sY + 9.25, 0.56, 0.10, 0.82, 0.46, GOLD_LIGHT, 0.24);
      faceBox(f, 0, sY + 9.95, 0.72, 0.09, 0.54, 0.30, GOLD_LIGHT, 0.26);
      faceBox(f, 0, sY + 10.55, 0.44, 0.09, 0.48, 0.32, GOLD_MATTE, 0.24);
    }
    F.detail(0, sY + 11.45, 0, 0.68, 0.56, 0.68, '#ffe27c', 0.32);
    F.detail(0, sY + 11.95, 0, 0.34, 0.42, 0.34, '#ffec9a', 0.34);

    F.light(0, 6.2, hw + 2.5, 1.0, 0.74, 0.32, 24.0, true, 0, 0.34);
    F.collider(hw + 2.2, hw + 2.2, 0.45);
    return { x: cx, y: baseY, z: cz, hw: hw + 2.4, hd: hw + 2.4, kind: 'kyoto_tahoto_pagoda' };
  }

  // ===========================================================================
  // 3. VERMILION BELL TOWER (鐘楼: ~2,800 - 3,800 microBoxes!)
  // ===========================================================================
  function buildMasterBellTower(cx, baseY, cz, yaw = 0) {
    const F = A.makeFrame(cx, baseY, cz, yaw, 1.0);
    const faceBox = makeFaceBox(F);
    const hw = 4.6, hd = 4.2, pH = 1.75;

    // 3A. DRESSED ASHLAR STONE PLINTH + FRONT & REAR GRANITE STEPS
    F.detail(0, pH * 0.5, 0, (hw - 0.14) * 2, pH - 0.04, (hd - 0.14) * 2, '#5a6069', 0, 0, NO_BOTTOM);
    for (let f = 0; f < 4; f++) {
      const span = (f % 2 === 0) ? hw : hd, out = (f % 2 === 0) ? hd : hw;
      for (let c = 0; c < 4; c++) {
        const y = 0.12 + (c + 0.5) * ((pH - 0.24) / 4), off = (c % 2) * 0.9;
        for (let u = -span + off; u < span - 0.2; u += 1.8) {
          const seg = Math.min(1.7, span - u);
          if (seg < 0.3) continue;
          const col = STONES[Math.floor(hash3(f * 19 + c * 7, Math.round(u * 10), 23) * STONES.length)];
          faceBox(f, u + seg * 0.5, y, out - 0.02, seg, 0.32, 0.28, col);
        }
      }
      faceBox(f, 0, pH - 0.08, out + 0.14, span * 2 + 0.42, 0.20, 0.42, '#a1a6b0', 0, NO_BOTTOM);
    }
    F.detail(0, pH - 0.02, 0, hw * 2 + 0.12, 0.14, hd * 2 + 0.12, '#90959f', 0, 0, NO_BOTTOM);
    for (const sz of [-1, 1]) {
      for (let s = 0; s < 4; s++) {
        const sy = (s + 0.5) * (pH / 4);
        F.detail(0, sy * 0.5, sz * (hd + 1.5 - s * 0.40), 2.8, sy, 0.42, s % 2 ? '#9ca1ab' : '#888d97', 0, 0, NO_BOTTOM);
      }
    }

    // 3B. SLIGHTLY INWARD-CANTING VERMILION 4-PILLAR FRAME (内傾四脚柱) + NUKI & RAINBOW KORYO BEAMS
    const colH = 6.4, yTop = pH + colH;
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      const px = sx * (hw - 0.95), pz = sz * (hd - 0.90);
      F.detail(px, pH + 0.16, pz, 0.96, 0.32, 0.96, STONES[0]); // Column footing stone
      // Slightly inward-canting vermilion pillar!
      F.box(px - sx * 0.12, pH + 0.32 + colH * 0.5, pz - sz * 0.12, 0.52, colH, 0.52, VERM, 0, 0, -sz * 0.042, sx * 0.042);
    }
    // Non-coplanar horizontal nuki tie-beams & arched Koryo rainbow tie-beams
    for (const sz of [-1, 1]) {
      F.detail(0, pH + 1.45, sz * (hd - 1.00), (hw - 0.7) * 2, 0.24, 0.22, VERM_DARK);
      F.detail(0, yTop - 0.42, sz * (hd - 1.08), (hw - 0.6) * 2, 0.42, 0.36, VERM);
    }
    for (const sx of [-1, 1]) {
      F.detail(sx * (hw - 1.00), pH + 1.72, 0, 0.22, 0.24, (hd - 0.7) * 2, VERM_DARK);
      F.detail(sx * (hw - 1.08), yTop - 0.42, 0, 0.36, 0.42, (hd - 0.6) * 2, VERM);
    }
    // Central heavy bell-suspension beam
    F.detail(0, yTop - 0.22, 0, (hw - 0.8) * 2, 0.48, 0.54, CEDAR_DARK);

    // 3C. SCULPTED VERDIGRIS-BRONZE TEMPLE BELL "BONSHO" (梵鐘: 龍頭・乳・撞座・駒の爪) + WOODEN SHUMOKU (撞木)!
    const bellTop = yTop - 0.95;
    const bellCols = ['#2f4740', '#3a554c', '#456258', '#334c44'];
    // Iron suspension hook & Dragon-head Ryuzu loop (龍頭)
    F.detail(0, bellTop + 0.36, 0, 0.22, 0.76, 0.22, '#2a2622');
    F.detail(0, bellTop + 0.02, 0, 0.72, 0.42, 0.34, '#4e4838');
    F.detail(0, bellTop - 0.22, 0, 1.32, 0.26, 1.32, bellCols[0]); // Bell crown (笠形)
    // 10-ring cylindrical-to-flared bronze bell body (16 facets per ring!)
    for (let r = 0; r < 10; r++) {
      const u = r / 9;
      const rad = lerp(0.76, 1.12, Math.pow(u, 1.45));
      const ry = bellTop - 0.48 - r * 0.24;
      const col = (r === 4 || r === 9) ? '#554c3c' : bellCols[r % bellCols.length];
      for (let k = 0; k < 16; k++) {
        const a = (k / 16) * Math.PI * 2;
        F.box(Math.sin(a) * rad, ry, Math.cos(a) * rad, 0.46, 0.25, 0.22, col, 0, a);
      }
    }
    // Protruding Nipple Bosses "Chichi" (乳) in 4x3 grids on all 4 quadrants + Lotus Striking Medallions "Tsukiza" (撞座)!
    for (let q = 0; q < 4; q++) {
      const qa = q * Math.PI * 0.5;
      for (let r = 0; r < 3; r++) {
        for (let c = -1; c <= 1; c++) {
          const a = qa + c * 0.26;
          const by = bellTop - 0.68 - r * 0.26;
          F.box(Math.sin(a) * 0.94, by, Math.cos(a) * 0.94, 0.11, 0.11, 0.14, '#5a6b5e', 0, a);
        }
      }
      // Lotus striking medallion (撞座) on striking band
      F.box(Math.sin(qa) * 1.12, bellTop - 2.15, Math.cos(qa) * 1.12, 0.36, 0.36, 0.12, GOLD_DARK, 0, qa);
    }
    // Hanging Wooden Striker Log "Shumoku" (撞木) suspended on 2 ropes!
    const shY = bellTop - 2.15;
    F.detail(2.55, shY, 0, 3.1, 0.34, 0.34, CEDAR_WARM);
    F.detail(1.02, shY, 0, 0.16, 0.38, 0.38, BRONZE); // Iron striking end-cap
    for (const rx of [1.65, 3.45]) F.detail(rx, (shY + yTop - 0.22) * 0.5, 0, 0.06, (yTop - 0.22) - shY, 0.06, '#a48e66');
    F.detail(4.15, shY - 1.15, 0, 0.08, 2.3, 0.08, '#c6b084'); // Hanging pull-rope!

    // 3D. DEEPLY UPTURNED HON-GAWARA IRIMOYA ROOF + GOLDEN ONIGAWARA & WINDBELLS!
    addHonGawaraRoof(F, faceBox, yTop + 0.06, hw - 0.8, hd - 0.8, 2.5, 2.3, {
      tiers: 8, stepH: 0.46, form: 'irimoya', ribX: 54, ribZ: 44, nBands: 11, cornerLift: 0.95, windbells: true,
    });

    F.light(0, 5.8, 0, 1.0, 0.74, 0.34, 20.0, true, 0, 0.32);
    F.collider(hw + 1.0, hd + 1.0, 0.4);
    return { x: cx, y: baseY, z: cz, hw: hw + 1.2, hd: hd + 1.2, kind: 'kyoto_bell_tower' };
  }

  H.MasterRomonTahoto = {
    buildRomon: buildMasterRomon,
    buildTahoto: buildMasterTahoto,
    buildBellTower: buildMasterBellTower,
  };
})();
