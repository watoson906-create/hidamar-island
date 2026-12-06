// Master Ultra-Fine Micro-Voxel Kyoto Machiya, Specialty Shops & Lakeside Grand Ryotei (v94)
// 6 distinct museum-grade Kyoto buildings with strict >=0.03m clearance (ZERO Z-fighting!) & tasteful emit (<= 0.35):
// 1. buildMasterGionOchaya     (祇園の3階建てお茶屋: 千本格子・臙脂のれん・土間行灯・抜けた高欄・竹すだれ・赤提灯・本瓦波屋根)
// 2. buildMasterWagashiShop    (京和菓子・抹茶処: 反り瓦切妻・下屋庇・藍のれん・開け放った陳列ケースの京和菓子・茶釜畳小上がり・野点傘＆毛氈ベンチ)
// 3. buildMasterKyotoBrewery   (白壁なまこ壁の京酒蔵: 精密斜め格子のなまこ壁・白漆喰・本瓦波屋根＆鬼瓦・立体杉玉・菰樽・大戸)
// 4. buildMasterKimonoShop     (京呉服・扇子屋: 反り瓦入母屋・立体唐破風玄関・藍のれん・店内の衣桁に掛かる華やか着物＆京扇子)
// 5. buildMasterKawadokoInn    (川床付き2階建て京旅館: 木組み川床テラス・抜けた高欄・赤毛氈座敷＆膳＆ぼんぼり・2階縁側＆組子障子・白提灯・本瓦屋根)
// 6. buildMasterLakesideRyotei (水辺の大料亭: 切石積み基壇・石段・千鳥破風・白のれん・開いた障子奥の畳大広間＆金屏風・縁側＆高欄・斗組＆垂木・黒瓦大屋根)
(() => {
  'use strict';

  const H = (window.Hidamari = window.Hidamari || {});
  const { lerp, hash3 } = H.Math;
  const A = H.Arch;

  const NO_BOTTOM = 63 ^ (1 << 3);

  const CEDAR_DARK = '#361f12';
  const CEDAR_MID  = '#52331f';
  const CEDAR_WARM = '#6c4429';
  const PLANK_COLS = ['#6b4528', '#754d2e', '#613e23', '#7b5332'];
  const PLASTER    = '#f2eadc';
  const OCHRE_WALL = '#e8dcc2';
  const TILE_DARK  = '#2a303a';
  const TILE_MID   = '#39414f';
  const TILE_RIB   = '#4b5565';
  const TILE_CAP   = '#647082';
  const GOLD_MATTE = '#d6a52c';
  const GOLD_LIGHT = '#e9bf44';
  const WASHI      = '#ffda88';
  const SUDARE     = '#c9a45c';
  const TATAMI_A   = '#b8b474';
  const TATAMI_B   = '#c3bf7f';
  const TATAMI_RIM = '#352f28';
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

  // Dressed ashlar plinth with recessed mortar core & multi-tone stones (ZERO flat gray!)
  function addMasterAshlarPlinth(F, faceBox, hw, hd, h = 0.95, courses = 2, seed = 1) {
    F.detail(0, h * 0.5, 0, (hw - 0.14) * 2, h - 0.04, (hd - 0.14) * 2, '#5a6069', 0, 0, NO_BOTTOM);
    const ch = (h - 0.18) / courses;
    for (let f = 0; f < 4; f++) {
      const span = (f % 2 === 0) ? hw : hd, out = (f % 2 === 0) ? hd : hw;
      for (let c = 0; c < courses; c++) {
        const y = 0.08 + (c + 0.5) * ch, off = (c % 2) * 1.1;
        for (let u = -span + off; u < span - 0.2; u += 2.2) {
          const seg = Math.min(2.1, span - u);
          if (seg < 0.35) continue;
          const col = STONES[Math.floor(hash3(seed + f * 19 + c * 7, Math.round(u * 10), 5) * STONES.length)];
          faceBox(f, u + seg * 0.5, y, out - 0.02, seg, ch - 0.06, 0.28, col);
        }
      }
      faceBox(f, 0, h - 0.07, out + 0.12, span * 2 + 0.36, 0.16, 0.36, '#a0a5af', 0, NO_BOTTOM);
    }
    F.detail(0, h - 0.02, 0, hw * 2 + 0.10, 0.12, hd * 2 + 0.10, '#8d929c', 0, 0, NO_BOTTOM);
  }

  // Fine non-coplanar kumiko shoji (mullions +0.07m proud of washi, tasteful emit <= 0.34!)
  function addFineKumiko(F, lx, ly, lz, w, h, rotY = 0, emit = 0.30, frameCol = CEDAR_DARK) {
    const c = Math.cos(rotY), s = Math.sin(rotY);
    const pt = (u, out) => [lx + u * c + out * s, lz - u * s + out * c];
    const [wx, wz] = pt(0, 0);
    F.box(wx, ly, wz, w, h, 0.10, WASHI, emit, rotY);
    const cols = Math.max(3, Math.round(w / 1.15));
    const rows = Math.max(2, Math.round(h / 1.10));
    for (let i = 0; i <= cols; i++) {
      const u = lerp(-w * 0.5, w * 0.5, i / cols);
      const [bx, bz] = pt(u, 0.07);
      F.box(bx, ly, bz, (i === 0 || i === cols) ? 0.14 : 0.07, h + 0.08, 0.08, frameCol, 0, rotY);
    }
    for (let j = 0; j <= rows; j++) {
      const v = lerp(-h * 0.5, h * 0.5, j / rows);
      const [bx, bz] = pt(0, 0.07);
      F.box(bx, ly + v, bz, w + 0.08, (j === 0 || j === rows) ? 0.14 : 0.07, 0.08, frameCol, 0, rotY);
    }
  }

  // Open-baluster wooden koran balcony along front (+Z) or full 4 sides
  function addFrontOpenKoran(F, yFloor, hw, zFront, depth, railCol = CEDAR_MID, postCol = CEDAR_DARK, capCol = '#c49844') {
    F.detail(0, yFloor, zFront - depth * 0.5, hw * 2 + 0.4, 0.18, depth, CEDAR_DARK, 0, 0, NO_BOTTOM);
    F.detail(0, yFloor + 0.88, zFront, hw * 2 + 0.52, 0.13, 0.16, railCol);
    F.detail(0, yFloor + 0.48, zFront, hw * 2 + 0.24, 0.08, 0.08, postCol);
    const nP = Math.max(8, Math.round((hw * 2) / 1.25));
    for (let i = 0; i <= nP; i++) {
      const px = lerp(-hw, hw, i / nP);
      F.detail(px, yFloor + 0.48, zFront, 0.10, 0.72, 0.10, postCol);
      if (i === 0 || i === nP) F.detail(px, yFloor + 1.04, zFront, 0.20, 0.15, 0.20, capCol, 0.12);
    }
    for (const sx of [-1, 1]) {
      F.detail(sx * hw, yFloor + 0.88, zFront - depth * 0.5, 0.16, 0.13, depth, railCol);
      F.detail(sx * hw, yFloor + 0.48, zFront - depth * 0.5, 0.08, 0.08, depth - 0.12, postCol);
    }
  }

  // Crisp Hon-gawara curved roof with individual underside rafters, kawara wave ribs, eave caps & onigawara!
  function addMachiyaKawaraRoof(F, yEave, cx0, cz0, wallHW, wallHD, opt = {}) {
    const form = opt.form || 'kirizuma';
    const tiers = opt.tiers || 5;
    const stepH = opt.stepH || 0.54;
    const eaveX = opt.eaveX ?? 1.8, eaveZ = opt.eaveZ ?? 1.6;
    const rHW = wallHW + eaveX, rHD = wallHD + eaveZ;
    const ridgeHW = form === 'kirizuma' ? rHW : Math.max(wallHW * 0.52, 3.0);
    const ribX = opt.ribX || 26;
    const nBands = opt.nBands || 4;
    const liftMax = opt.upturn ?? 0.45;

    // Underside rafters (垂木) along front & rear eaves
    if (opt.rafters !== false) {
      const nRaf = Math.max(12, Math.round((rHW * 2) / 1.25));
      for (const sz of [-1, 1]) {
        for (let i = 0; i <= nRaf; i++) {
          const rx = cx0 + lerp(-(rHW - 0.35), rHW - 0.35, i / nRaf);
          F.detail(rx, yEave - 0.08, cz0 + sz * (wallHD + eaveZ * 0.52), 0.12, 0.14, eaveZ * 0.90, CEDAR_WARM);
        }
      }
    }

    // Inner solid dark-tile stepped core (inset -0.10m from wave ribs)
    const rBaseY = yEave + 0.10;
    let topY = rBaseY;
    for (let i = 0; i < tiers; i++) {
      const u = tiers > 1 ? i / (tiers - 1) : 1;
      const cHW = form === 'kirizuma' ? rHW - 0.08 : lerp(rHW - 0.10, ridgeHW, Math.pow(u, 1.24));
      const cHD = lerp(rHD - 0.10, 0.72, Math.pow(u, 1.12));
      const y = rBaseY + i * stepH;
      F.detail(cx0, y, cz0, cHW * 2, stepH + 0.04, cHD * 2, i % 2 ? TILE_DARK : TILE_MID, 0, 0, NO_BOTTOM);
      topY = y + stepH * 0.5;
    }

    // Raised Hon-gawara tile wave ribs (丸瓦・平瓦) + eave-end circular tile caps (軒丸瓦)!
    for (const sz of [-1, 1]) {
      for (let c = 0; c <= ribX; c++) {
        const frac = (c / ribX) * 2 - 1;
        const cornerLift = Math.pow(Math.abs(frac), 2.5) * liftMax;
        for (let b = 0; b < nBands; b++) {
          const u0 = b / nBands;
          const cHW = form === 'kirizuma' ? rHW : lerp(rHW, ridgeHW + 0.2, Math.pow(u0, 1.24));
          const cHD = lerp(rHD, 0.85, Math.pow(u0, 1.12));
          const rx = cx0 + frac * (cHW - 0.22);
          if (Math.abs(rx - cx0) > cHW - 0.12) continue;
          const by = rBaseY + b * (tiers * stepH / nBands) + 0.20 + cornerLift * (1.0 - b / (nBands + 1));
          const bDepth = Math.max(0.48, (rHD - 0.85) / nBands * 1.12);
          F.detail(rx, by, cz0 + sz * (cHD - bDepth * 0.38 + 0.05), 0.22, 0.15, bDepth, (c + b) % 2 ? TILE_RIB : TILE_MID, 0, 0, NO_BOTTOM);
        }
        F.detail(cx0 + frac * (rHW - 0.16), rBaseY + 0.10 + cornerLift, cz0 + sz * (rHD + 0.06), 0.24, 0.22, 0.22, TILE_CAP);
      }
    }

    // Main ridge (大棟) & Onigawara finials (鬼瓦)
    F.detail(cx0, topY + 0.26, cz0, ridgeHW * 2 + 0.45, 0.48, 0.86, TILE_DARK);
    F.detail(cx0, topY + 0.56, cz0, ridgeHW * 2 + 0.20, 0.18, 0.50, TILE_CAP);
    if (opt.onigawara !== false) {
      for (const sx of [-1, 1]) {
        const ox = cx0 + sx * (ridgeHW + 0.16);
        F.detail(ox, topY + 0.58, cz0, 0.56, 0.78, 0.72, TILE_DARK);
        if (opt.goldCaps) F.detail(ox, topY + 1.08, cz0, 0.34, 0.36, 0.34, GOLD_LIGHT, 0.20);
      }
    }
    return topY + 0.35;
  }

  // Full 4-side ultra-fine Hon-gawara curved roof (with side wave ribs, eave caps, upturned corners, hip ridges & onigawara!)
  function addUltraKawaraRoof(F, yEave, cx0, cz0, wallHW, wallHD, opt = {}) {
    const form = opt.form || 'irimoya';
    const tiers = opt.tiers || 7;
    const stepH = opt.stepH || 0.52;
    const eaveX = opt.eaveX ?? 1.8, eaveZ = opt.eaveZ ?? 1.6;
    const rHW = wallHW + eaveX, rHD = wallHD + eaveZ;
    const topHW = form === 'hogyo' ? 0.45 : (form === 'kirizuma' ? rHW : Math.max(wallHW * 0.50, 2.2));
    const topHD = form === 'hogyo' ? 0.45 : 0.72;
    const ribX = opt.ribX || 56;
    const ribZ = opt.ribZ || 34;
    const nBandsX = opt.nBandsX || 8;
    const nBandsZ = opt.nBandsZ || 6;
    const liftMax = opt.upturn ?? 0.62;

    // 1) Full-perimeter underside rafters (垂木) on ALL 4 eaves!
    if (opt.rafters !== false) {
      const nRX = Math.max(12, Math.round((rHW * 2) / 0.92));
      for (const sz of [-1, 1]) {
        for (let i = 0; i <= nRX; i++) {
          const rx = cx0 + lerp(-(rHW - 0.30), rHW - 0.30, i / nRX);
          F.detail(rx, yEave - 0.08, cz0 + sz * (wallHD + eaveZ * 0.52), 0.11, 0.13, eaveZ * 0.92, CEDAR_WARM);
        }
      }
      const nRZ = Math.max(8, Math.round((rHD * 2) / 0.92));
      for (const sx of [-1, 1]) {
        for (let i = 0; i <= nRZ; i++) {
          const rz = cz0 + lerp(-(rHD - 0.30), rHD - 0.30, i / nRZ);
          F.detail(cx0 + sx * (wallHW + eaveX * 0.52), yEave - 0.08, rz, eaveX * 0.92, 0.13, 0.11, CEDAR_WARM);
        }
      }
    }

    // 2) Inner solid dark-tile stepped core (strictly inset -0.14m from wave ribs -> ZERO Z-fighting!)
    const rBaseY = yEave + 0.12;
    let topY = rBaseY;
    for (let i = 0; i < tiers; i++) {
      const u = tiers > 1 ? i / (tiers - 1) : 1;
      const curve = Math.pow(u, 1.26) - 0.04 * Math.sin(u * Math.PI);
      const cHW = form === 'kirizuma' ? rHW - 0.12 : lerp(rHW - 0.14, topHW, curve);
      const cHD = lerp(rHD - 0.14, topHD, Math.pow(u, 1.15) - 0.03 * Math.sin(u * Math.PI));
      const y = rBaseY + i * stepH;
      F.detail(cx0, y, cz0, cHW * 2, stepH + 0.04, cHD * 2, i % 2 ? TILE_DARK : TILE_MID, 0, 0, NO_BOTTOM);
      topY = y + stepH * 0.5;
    }

    // 3) Front & Rear Hon-gawara wave ribs + circular eave caps (軒丸瓦) + upturned corners
    for (const sz of [-1, 1]) {
      for (let c = 0; c <= ribX; c++) {
        const frac = (c / ribX) * 2 - 1;
        const cornerLift = Math.pow(Math.abs(frac), 2.5) * liftMax;
        for (let b = 0; b < nBandsX; b++) {
          const u0 = b / nBandsX;
          const curve = Math.pow(u0, 1.24) - 0.04 * Math.sin(u0 * Math.PI);
          const cHW = form === 'kirizuma' ? rHW : lerp(rHW, topHW + 0.20, curve);
          const cHD = lerp(rHD, topHD + 0.14, Math.pow(u0, 1.14));
          const rx = cx0 + frac * (cHW - 0.22);
          if (Math.abs(rx - cx0) > cHW - 0.12) continue;
          const by = rBaseY + b * (tiers * stepH / nBandsX) + 0.20 + cornerLift * (1.0 - b / (nBandsX + 1));
          const bDepth = Math.max(0.42, (rHD - topHD) / nBandsX * 1.10);
          F.detail(rx, by, cz0 + sz * (cHD - bDepth * 0.36 + 0.06), 0.20, 0.15, bDepth, (c + b) % 2 ? TILE_RIB : TILE_MID, 0, 0, NO_BOTTOM);
        }
        F.detail(cx0 + frac * (rHW - 0.16), rBaseY + 0.10 + cornerLift, cz0 + sz * (rHD + 0.07), 0.24, 0.22, 0.22, TILE_CAP);
      }
    }

    // 4) Left & Right Side Hon-gawara wave ribs (for irimoya & hogyo roofs — 360° craft!)
    if (form !== 'kirizuma') {
      for (const sx of [-1, 1]) {
        for (let c = 0; c <= ribZ; c++) {
          const frac = (c / ribZ) * 2 - 1;
          const cornerLift = Math.pow(Math.abs(frac), 2.5) * liftMax;
          for (let b = 0; b < nBandsZ; b++) {
            const u0 = b / nBandsZ;
            const cHW = lerp(rHW, topHW + 0.24, Math.pow(u0, 1.22));
            const cHD = lerp(rHD, topHD + 0.20, Math.pow(u0, 1.14));
            const rz = cz0 + frac * (cHD - 0.22);
            if (Math.abs(rz - cz0) > cHD - 0.12) continue;
            const by = rBaseY + b * (tiers * stepH / nBandsZ) + 0.20 + cornerLift * (1.0 - b / (nBandsZ + 1));
            const bDepth = Math.max(0.42, (rHW - topHW) / nBandsZ * 1.10);
            F.detail(cx0 + sx * (cHW - bDepth * 0.36 + 0.06), by, rz, bDepth, 0.15, 0.20, (c + b) % 2 ? TILE_RIB : TILE_MID, 0, 0, NO_BOTTOM);
          }
          F.detail(cx0 + sx * (rHW + 0.07), rBaseY + 0.10 + cornerLift, cz0 + frac * (rHD - 0.16), 0.22, 0.22, 0.24, TILE_CAP);
        }
      }
      // 4 Curved Hip Ridges (隅棟)
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
        for (let k = 0; k < 6; k++) {
          const uk = k / 5;
          const hx = cx0 + sx * lerp(topHW + 0.18, rHW + 0.22, uk);
          const hz = cz0 + sz * lerp(topHD + 0.18, rHD + 0.22, uk);
          const hy = lerp(topY + 0.06, rBaseY + 0.16, uk) + Math.pow(uk, 2.4) * (liftMax + 0.20);
          F.detail(hx, hy, hz, 0.48, 0.30, 0.48, k === 5 ? TILE_CAP : TILE_RIB);
        }
      }
    }

    // 5) Main Ridge (大棟) & Golden Onigawara Finials (鬼瓦)
    if (form !== 'hogyo') {
      F.detail(cx0, topY + 0.28, cz0, topHW * 2 + 0.50, 0.50, 0.88, TILE_DARK);
      F.detail(cx0, topY + 0.60, cz0, topHW * 2 + 0.22, 0.20, 0.52, TILE_CAP);
      if (opt.onigawara !== false) {
        for (const sx of [-1, 1]) {
          const ox = cx0 + sx * (topHW + 0.20);
          F.detail(ox, topY + 0.62, cz0, 0.58, 0.82, 0.76, TILE_DARK);
          if (opt.goldCaps) F.detail(ox, topY + 1.18, cz0, 0.36, 0.40, 0.36, GOLD_LIGHT, 0.22);
        }
      }
    } else {
      // Pyramidal Hogyo finial (露盤・宝珠)
      F.detail(cx0, topY + 0.26, cz0, 0.92, 0.38, 0.92, TILE_DARK);
      F.detail(cx0, topY + 0.64, cz0, 0.46, 0.48, 0.46, GOLD_LIGHT, 0.22);
    }
    return topY + 0.35;
  }

  // Sculpted Round Marumado Window (丸窓) with fine kumiko crossbars (360° side/rear detail!)
  function addMarumado(F, faceBox, face, along, y, out, rad = 1.15, emit = 0.28) {
    faceBox(face, along, y, out, rad * 1.65, rad * 1.65, 0.08, WASHI, emit);
    faceBox(face, along, y, out, rad * 2.05, rad * 1.05, 0.08, WASHI, emit);
    faceBox(face, along, y, out, rad * 1.05, rad * 2.05, 0.08, WASHI, emit);
    // Circular stepped dark-cedar frame + vertical & horizontal mullions (+0.07m proud!)
    for (const u of [-0.55, 0, 0.55]) {
      faceBox(face, along + u * rad, y, out + 0.07, 0.07, rad * 1.75, 0.08, CEDAR_DARK);
      faceBox(face, along, y + u * rad, out + 0.07, rad * 1.75, 0.07, 0.08, CEDAR_DARK);
    }
    for (let k = 0; k < 12; k++) {
      const a = (k / 12) * Math.PI * 2;
      faceBox(face, along + Math.cos(a) * rad, y + Math.sin(a) * rad, out + 0.08, 0.30, 0.30, 0.12, CEDAR_DARK);
    }
  }

  // ===========================================================================
  // 1. 祇園・望楼＆坪庭付き「L字型三層お茶屋」 (buildMasterGionOchaya: ~7,500 - 9,500 microBoxes!)
  // ===========================================================================
  function buildMasterGionOchaya(cx, baseY, cz, yaw = 0, sc = 1.0) {
    const F = A.makeFrame(cx, baseY, cz, yaw, sc);
    const faceBox = makeFaceBox(F);
    const hw = 11.8, hd = 8.6;
    const VERM = '#b63022', VERM_DARK = '#882016';

    // 1A. MULTI-TONE DRESSED ASHLAR STONE PLINTH (L-shaped courtyard base!)
    addMasterAshlarPlinth(F, faceBox, hw, hd, 0.94, 3, 11);

    // 1B. L-SHAPED 1F: MAIN WING (z = -8.4..+3.2) + FRONT-LEFT WING (x = -11.6..-1.0, z = +3.2..+8.4)
    //     + PEEK-INSIDE TATAMI ZASHIKI + ULTRA-FINE SENBON-GOSHI ON ALL SIDES!
    const y1 = 0.96, h1 = 4.9;
    // Main back wing core (strictly inset so plaster/columns/lattices NEVER Z-fight!)
    F.detail(0, y1 + h1 * 0.5, -2.7, (hw - 0.24) * 2, h1, 11.2, CEDAR_DARK, 0, 0, NO_BOTTOM);
    // Projecting front-left L-wing core (leaving front-right corner x = -0.6..+11.6, z = +3.4..+8.4 OPEN for Tsuboniwa!)
    F.detail(-6.3, y1 + h1 * 0.5, 5.6, 10.2, h1, 5.2, CEDAR_DARK, 0, 0, NO_BOTTOM);

    // PEEK-INSIDE 1F ZASHIKI ENTRANCE (x = +1.0..+9.6, z = +2.8 facing the Tsuboniwa courtyard!)
    // Tatami floor, vermilion folding screen (赤い屏風), low lacquer dining table (膳), warm floor andon!
    for (let tx = 1.6; tx <= 8.8; tx += 3.2) {
      F.detail(tx, y1 + 0.20, 1.6, 3.05, 0.26, 3.4, (Math.round(tx) % 2) ? TATAMI_A : TATAMI_B);
    }
    F.detail(5.2, y1 + 1.55, 0.15, 6.2, 2.4, 0.16, '#9c222a', 0.08);   // Vermilion folding screen (赤い屏風)!
    F.detail(5.2, y1 + 1.55, 0.26, 5.8, 0.14, 0.08, GOLD_MATTE, 0.14); // Gold leaf trim on screen
    F.detail(5.2, y1 + 0.65, 1.65, 2.8, 0.38, 1.4, '#361a12');         // Low lacquer banquet table (膳)
    F.detail(5.2, y1 + 0.94, 1.65, 0.36, 0.24, 0.36, '#f4efe6');       // Sake cups
    F.detail(8.6, y1 + 0.95, 2.35, 0.52, 0.98, 0.52, WASHI, 0.32);     // Warm floor andon lantern!
    F.detail(8.6, y1 + 1.50, 2.35, 0.60, 0.10, 0.60, CEDAR_DARK);
    // Warm crimson entrance noren & doorway frame
    A.buildNoren(F, 5.2, y1 + 3.65, 3.28, 6.4, 1.35, '#8e1f2d', 5);
    for (const px of [1.6, 8.8]) F.detail(px, y1 + h1 * 0.5, 3.15, 0.36, h1, 0.36, CEDAR_DARK);

    // ULTRA-FINE VERTICAL SENBON-GOSHI (千本格子) wrapping front-left wing + left/right/rear facades!
    for (let x = -11.3; x <= -1.3; x += 0.42) {
      F.detail(x, y1 + 2.35, 8.32, 0.10, 4.45, 0.14, CEDAR_WARM);
    }
    for (const yB of [y1 + 0.18, y1 + 2.35, y1 + 4.58]) F.detail(-6.3, yB, 8.38, 10.3, 0.12, 0.10, CEDAR_DARK);
    // Left (-X) & Right (+X) 1F Senbon-goshi + dark wainscot (ZERO blank side walls!)
    for (let z = -7.8; z <= 7.8; z += 0.46) {
      F.detail(-(hw - 0.04), y1 + 2.35, z, 0.14, 4.40, 0.10, CEDAR_WARM);
    }
    for (let z = -7.8; z <= 2.6; z += 0.46) {
      F.detail(hw - 0.04, y1 + 2.35, z, 0.14, 4.40, 0.10, CEDAR_WARM);
    }
    // Rear (-Z) 1F lattice & wooden exterior staircase climbing to 2F!
    for (let x = -10.8; x <= 10.8; x += 0.62) {
      if (Math.abs(x + 5.0) < 2.2) continue;
      F.detail(x, y1 + 2.35, -(hd - 0.04), 0.11, 4.2, 0.14, CEDAR_WARM);
    }
    for (let s = 0; s < 12; s++) {
      const sy = y1 + (s + 0.5) * (5.2 / 12);
      const sx = -9.5 + s * 0.55;
      F.detail(sx, sy, -(hd + 0.85), 0.58, 0.18, 1.45, CEDAR_WARM);
      F.detail(sx, sy + 0.72, -(hd + 1.52), 0.10, 0.85, 0.10, CEDAR_DARK);
    }
    F.detail(-6.5, y1 + 3.4, -(hd + 1.52), 6.8, 0.12, 0.12, VERM);

    // 1C. ENCLOSED FRONT-RIGHT TSUBONIWA COURTYARD (坪庭: 竹垣・飛び石・雪見灯籠・苔岩・ミニ紅葉!)
    const ty = 0.96;
    F.detail(5.4, ty + 0.06, 5.9, 11.4, 0.12, 4.8, '#4e6c3d', 0, 0, NO_BOTTOM); // Mossy garden ground
    // Fine vertical Kenninji bamboo fence (竹垣) enclosing front & right edges of the Tsuboniwa
    for (let x = -0.2; x <= 11.4; x += 0.42) {
      if (x > 3.2 && x < 7.2) continue; // Open stepping-stone entrance!
      F.detail(x, ty + 1.35, 8.28, 0.18, 2.55, 0.14, (Math.round(x * 3) % 2) ? '#c2a052' : '#ae8c42');
    }
    for (let z = 3.4; z <= 8.2; z += 0.42) {
      F.detail(11.42, ty + 1.35, z, 0.14, 2.55, 0.18, (Math.round(z * 3) % 2) ? '#c2a052' : '#ae8c42');
    }
    for (const fy of [ty + 0.65, ty + 2.05]) {
      F.detail(1.5, fy, 8.38, 3.4, 0.10, 0.10, '#8a6c30');
      F.detail(9.3, fy, 8.38, 4.2, 0.10, 0.10, '#8a6c30');
      F.detail(11.52, fy, 5.8, 0.10, 0.10, 4.9, '#8a6c30');
    }
    // Granite stepping stones (飛び石) + Mossy boulders + Stone Yukimi-doro lantern + Mini Crimson Maple (ミニ紅葉)!
    for (const [sx, sz] of [[5.2, 7.6], [4.6, 6.2], [5.4, 4.9], [4.9, 3.8]]) {
      F.detail(sx, ty + 0.18, sz, 1.35, 0.18, 1.05, '#969ba5', 0, 0, NO_BOTTOM);
    }
    F.detail(1.6, ty + 0.55, 5.8, 1.8, 0.95, 1.6, '#657268');
    F.detail(2.4, ty + 0.90, 6.6, 0.95, 1.15, 0.95, '#7c828c');
    F.detail(2.4, ty + 1.68, 6.6, 0.64, 0.56, 0.64, WASHI, 0.32); // Yukimi stone lantern firebox!
    F.detail(2.4, ty + 2.08, 6.6, 1.42, 0.24, 1.42, '#8b909a');
    // Miniature Japanese Crimson Maple (ミニ紅葉) with 24 layered micro-voxel foliage clusters + Tsukubai stone water basin!
    F.detail(9.2, ty + 1.45, 5.8, 0.36, 2.8, 0.36, CEDAR_DARK);
    F.detail(9.2, ty + 2.25, 5.8, 0.22, 1.4, 0.22, CEDAR_MID);
    const mapleCols = ['#c83228', '#df4b32', '#b22420', '#e6643a', '#d43a24'];
    for (let i = 0; i < 24; i++) {
      const a = i * 2.39996, rad = 0.35 + (i % 5) * 0.34, my = 2.45 + (i % 4) * 0.44 + Math.sin(i) * 0.12;
      F.detail(9.2 + Math.cos(a) * rad, ty + my, 5.8 + Math.sin(a) * rad, 0.72, 0.32, 0.68, mapleCols[i % mapleCols.length]);
    }
    // Stone Tsukubai water basin (蹲踞・鹿威し) with bamboo spout
    F.detail(3.2, ty + 0.38, 4.4, 1.05, 0.68, 1.05, '#787e88');
    F.detail(3.2, ty + 0.74, 4.4, 0.72, 0.08, 0.72, '#3d7482');
    F.detail(2.7, ty + 0.88, 4.4, 0.14, 0.64, 0.14, '#7a8a48');
    F.detail(2.95, ty + 1.06, 4.4, 0.56, 0.10, 0.10, '#96a65a');

    // 1D. 1F SKIRT EAVES + FRONT-LEFT WING CHIDORI-HAFU GABLE ROOF!
    addUltraKawaraRoof(F, y1 + h1 + 0.05, 0, -2.7, hw - 0.1, 5.7, { form: 'irimoya', tiers: 3, stepH: 0.30, eaveX: 1.35, eaveZ: 1.25, ribX: 56, ribZ: 28, nBandsX: 5, nBandsZ: 3, upturn: 0.26, onigawara: false });
    // 2F of the Front-Left L-Wing (x = -6.3, z = +5.6) + Chidori-hafu Front Gable!
    const y2 = y1 + h1 + 0.65, h2 = 4.4;
    F.detail(-6.3, y2 + h2 * 0.5, 5.5, 9.8, h2, 5.0, PLASTER, 0, 0, NO_BOTTOM);
    addFineKumiko(F, -6.3, y2 + 2.1, 8.06, 6.8, 2.6, 0, 0.30, CEDAR_DARK);
    // Fine bamboo sudare slats (竹すだれ) hanging along 2F wing front
    for (let s = 0; s < 10; s++) {
      F.detail(-6.3, y2 + 2.28 + s * 0.13, 8.24, 6.2, 0.06, 0.07, s % 2 ? SUDARE : '#b69048');
    }
    // 2F Wing Left (-X) Mushiko-mado clay-plaster barred lattice window!
    F.detail(-11.26, y2 + 2.1, 5.5, 0.12, 1.8, 3.2, CEDAR_DARK);
    for (let z = 4.1; z <= 6.9; z += 0.32) F.detail(-11.34, y2 + 2.1, z, 0.10, 1.65, 0.10, PLASTER);
    // Open vermilion koran along front-left wing balcony + planked soffit
    for (let i = 0; i < 12; i++) F.detail(lerp(-11.2, -1.4, i / 11), y2 + 0.10, 8.65, 0.80, 0.16, 1.15, PLANK_COLS[i % 4]);
    F.detail(-6.3, y2 + 0.92, 9.12, 10.8, 0.13, 0.16, VERM);
    F.detail(-6.3, y2 + 0.52, 9.12, 10.5, 0.08, 0.08, CEDAR_DARK);
    for (let i = 0; i <= 14; i++) F.detail(lerp(-11.4, -1.2, i / 14), y2 + 0.52, 9.12, 0.10, 0.72, 0.10, VERM_DARK);
    // Wing Chidori-hafu triangular gable roof with individual wave tile ribs!
    const wgY = y2 + h2 + 0.12;
    for (let s = 0; s < 10; s++) {
      const u = s / 9, curW = lerp(6.2, 0.44, u), gy = wgY + s * 0.40;
      F.detail(-6.3, gy, 5.3, curW * 2, 0.42, 6.8, s % 2 ? TILE_DARK : TILE_MID, 0, 0, NO_BOTTOM);
      for (const side of [-1, 1]) {
        F.detail(-6.3 + side * curW, gy + 0.10, 8.95, 0.36, 0.36, 0.36, TILE_CAP);
        for (let rz = 2.2; rz <= 8.4; rz += 0.62) {
          F.detail(-6.3 + side * (curW + 0.08), gy + 0.14, rz, 0.16, 0.14, 0.46, (s + Math.round(rz)) % 2 ? TILE_RIB : TILE_MID);
        }
      }
      if (s > 0 && s < 9) F.detail(-6.3, gy, 8.78, Math.max(0.4, (curW - 0.44) * 2), 0.38, 0.14, PLASTER);
    }
    F.detail(-6.3, wgY + 3.85, 8.95, 0.48, 0.58, 0.48, GOLD_LIGHT, 0.22);
    F.detail(-6.3, wgY + 2.90, 8.98, 0.72, 0.88, 0.18, GOLD_MATTE, 0.18);

    // 1E. 2F & 3F MAIN WING + 360° TOKYŌ BRACKETS, MARUMADO WINDOWS, MUSHIKO-MADO, BAY WINDOWS, COPPER GUTTERS & RED LANTERNS!
    for (let f = 0; f < 2; f++) {
      const fy = y2 + f * 4.95;
      const fHW = hw - 0.4 - f * 0.4, fHD = 5.5 - f * 0.2;
      const fZC = -2.7;
      // Recessed cream-white plaster core + dark cedar corner/bay columns + horizontal nageshi + Tokyō eave brackets!
      F.detail(0, fy + 2.1, fZC, (fHW - 0.18) * 2, 4.2, (fHD - 0.18) * 2, PLASTER, 0, 0, NO_BOTTOM);
      for (let x = -fHW; x <= fHW + 0.1; x += fHW * 0.25) {
        for (const sz of [-1, 1]) {
          F.detail(x, fy + 2.1, fZC + sz * (fHD + 0.04), 0.30, 4.2, 0.22, CEDAR_DARK);
          // 2-tier Tokyō / Hijiki eave brackets under each floor eave!
          F.detail(x, fy + 3.92, fZC + sz * (fHD + 0.26), 0.26, 0.18, 0.48, CEDAR_MID);
          F.detail(x, fy + 4.12, fZC + sz * (fHD + 0.46), 0.58, 0.16, 0.32, CEDAR_WARM);
        }
      }
      for (const sx of [-1, 1]) {
        for (let z = fZC - fHD; z <= fZC + fHD + 0.1; z += fHD * 0.5) {
          F.detail(sx * (fHW + 0.04), fy + 2.1, z, 0.22, 4.2, 0.30, CEDAR_DARK);
          F.detail(sx * (fHW + 0.26), fy + 3.92, z, 0.48, 0.18, 0.26, CEDAR_MID);
          F.detail(sx * (fHW + 0.46), fy + 4.12, z, 0.32, 0.16, 0.58, CEDAR_WARM);
        }
      }
      // Front Kumiko Shoji + Slatted Bamboo Sudare + Open Vermilion/Dark-Wood Koran + Glowing Red Lanterns!
      addFineKumiko(F, 0, fy + 2.0, fZC + fHD + 0.04, fHW * 1.56, 2.7, 0, 0.30, CEDAR_DARK);
      for (let sx = -fHW * 0.60; sx <= fHW * 0.60; sx += 3.6) {
        for (let sl = 0; sl < 7; sl++) {
          F.detail(sx, fy + 2.25 + sl * 0.17, fZC + fHD + 0.24, 3.2, 0.07, 0.07, sl % 2 ? SUDARE : '#b69048');
        }
        F.detail(sx, fy + 2.12, fZC + fHD + 0.26, 3.25, 0.10, 0.10, VERM_DARK);
      }
      addFrontOpenKoran(F, fy + 0.08, fHW + 0.2, fZC + fHD + 1.15, 1.20, VERM, CEDAR_DARK, GOLD_MATTE);
      for (const sx of [-1, 1]) {
        A.buildPaperLantern(F, sx * (fHW * 0.88), fy + 2.95, fZC + fHD + 1.25, 0.46, 0.68, '#df342a', 0.28);
        // Side Round Marumado Windows (円窓) & Projecting Bay Windows (出窓) + Mushiko-mado lattices on ±X!
        if (f === 0) {
          addMarumado(F, faceBox, sx > 0 ? 1 : 3, 2.7, fy + 2.1, fHW + 0.04, 1.15, 0.28);
          for (let mz = fZC - 4.0; mz <= fZC - 1.4; mz += 0.30) {
            F.detail(sx * (fHW + 0.10), fy + 2.2, mz, 0.10, 1.65, 0.10, CEDAR_WARM);
          }
        } else {
          // Projecting 3F side bay window (出窓) with mini kawara wave hood!
          F.detail(sx * (fHW + 0.42), fy + 2.0, fZC, 0.82, 2.4, 4.2, CEDAR_DARK);
          addFineKumiko(F, sx * (fHW + 0.85), fy + 2.0, fZC, 3.6, 1.9, sx * Math.PI * 0.5, 0.28, CEDAR_DARK);
          F.detail(sx * (fHW + 0.55), fy + 3.45, fZC, 1.35, 0.34, 4.9, TILE_DARK);
          for (let rz = fZC - 2.2; rz <= fZC + 2.2; rz += 0.38) {
            F.detail(sx * (fHW + 0.96), fy + 3.60, rz, 0.62, 0.14, 0.18, TILE_RIB);
          }
        }
        // Vertical copper rain gutter (銅雨樋) down rear corners
        F.detail(sx * (fHW + 0.24), fy + 2.1, fZC - fHD - 0.18, 0.14, 4.4, 0.14, '#4c6d62');
      }
      // Rear (-Z) Kumiko Shoji & flanking Mushiko-mado (ZERO blank rear wall!)
      addFineKumiko(F, 2.5, fy + 2.0, fZC - fHD - 0.04, 8.2, 2.4, Math.PI, 0.28, CEDAR_DARK);
      for (let rx = -9.6; rx <= -3.6; rx += 0.34) {
        F.detail(rx, fy + 2.2, fZC - fHD - 0.10, 0.10, 1.75, 0.10, CEDAR_WARM);
      }
      if (f === 0) {
        addUltraKawaraRoof(F, fy + 4.25, 0, fZC, fHW, fHD, { form: 'irimoya', tiers: 3, stepH: 0.30, eaveX: 1.45, eaveZ: 1.35, ribX: 58, ribZ: 30, nBandsX: 5, nBandsZ: 3, upturn: 0.28, onigawara: false });
      }
    }

    // 1F. GRAND 3F HON-GAWARA CURVED IRIMOYA MAIN ROOF + ROOFTOP WATCHTOWER BELVEDERE (望楼)!
    const yMainRoofTop = addUltraKawaraRoof(F, y2 + 9.25, 0, -2.7, hw - 0.8, 5.3, {
      form: 'irimoya', tiers: 8, stepH: 0.50, eaveX: 2.0, eaveZ: 1.9, ribX: 90, ribZ: 48, nBandsX: 13, nBandsZ: 9, upturn: 0.68, onigawara: true, goldCaps: true,
    });

    // ROOFTOP BELVEDERE WATCHTOWER (望楼・物見テラス) rising from the left-rear roof peak!
    const bx = -5.2, bz = -2.7, by = yMainRoofTop - 0.65, bHW = 2.6;
    F.detail(bx, by + 0.18, bz, (bHW + 0.8) * 2, 0.36, (bHW + 0.8) * 2, CEDAR_DARK);
    // 4-sided open vermilion watchtower railing
    for (const s2 of [-1, 1]) {
      F.detail(bx, by + 1.05, bz + s2 * (bHW + 0.72), (bHW + 0.8) * 2, 0.12, 0.14, VERM);
      F.detail(bx + s2 * (bHW + 0.72), by + 1.05, bz, 0.14, 0.12, (bHW + 0.8) * 2, VERM);
      for (let i = -4; i <= 4; i++) {
        F.detail(bx + i * 0.80, by + 0.65, bz + s2 * (bHW + 0.72), 0.10, 0.68, 0.10, VERM_DARK);
        F.detail(bx + s2 * (bHW + 0.72), by + 0.65, bz + i * 0.80, 0.10, 0.68, 0.10, VERM_DARK);
      }
    }
    // 4 watchtower corner pillars + 4-side kumiko shoji + curved Hogyo mini-roof!
    F.detail(bx, by + 2.0, bz, (bHW - 0.24) * 2, 3.2, (bHW - 0.24) * 2, WASHI, 0.30);
    for (let f = 0; f < 4; f++) {
      for (let u = -2.0; u <= 2.0; u += 0.50) {
        const ang = f * Math.PI * 0.5, s = Math.sin(ang), c = Math.cos(ang);
        F.detail(bx + u * c + (bHW - 0.14) * s, by + 2.0, bz - u * s + (bHW - 0.14) * c, 0.08, 3.1, 0.08, CEDAR_DARK);
      }
    }
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      F.detail(bx + sx * bHW, by + 2.0, bz + sz * bHW, 0.30, 3.4, 0.30, CEDAR_DARK);
    }
    addUltraKawaraRoof(F, by + 3.72, bx, bz, bHW, bHW, {
      form: 'hogyo', tiers: 6, stepH: 0.32, eaveX: 1.45, eaveZ: 1.45, ribX: 34, ribZ: 34, nBandsX: 7, nBandsZ: 7, upturn: 0.48,
    });

    F.light(0, 5.5, hd + 2.6, 1.0, 0.68, 0.30, 26.0, true, 0, 0.34);
    F.collider(hw + 1.0, hd + 1.4, 0.45);
    return { x: cx, y: baseY, z: cz, hw: hw + 1.3, hd: hd + 1.6, kind: 'gion_three_story_ochaya' };
  }

  // ===========================================================================
  // 2. 数寄屋茶室離れ＆苔庭付き「二階建て京和菓子・甘味茶寮」 (buildMasterWagashiShop: 10,000〜14,000 microBoxes!)
  // ===========================================================================
  function buildMasterWagashiShop(cx, baseY, cz, yaw = 0, sc = 1.0) {
    const F = A.makeFrame(cx, baseY, cz, yaw, sc);
    const faceBox = makeFaceBox(F);
    const hw = 12.6, hd = 9.0;
    const VERM = '#be282e';

    // 2A. MULTI-TONE DRESSED ASHLAR STONE PLINTH (3 courses!)
    addMasterAshlarPlinth(F, faceBox, hw, hd, 0.90, 3, 22);
    const y1 = 0.92;

    // 2B. STREET-FRONT 2-STORY KYOTO MACHIYA WAGASHI MAIN SHOP (left-front: x = -12.2..+3.8, z = -6.4..+8.4)
    const sx0 = -4.2, sz0 = 1.0, sHW = 7.9, sHD = 7.2, h1 = 4.85;
    // Recessed 1F walls (leaving front z = +8.2 OPEN so zooming in reveals the wagashi showcase & tea hearth!)
    F.detail(sx0, y1 + h1 * 0.5, sz0 - sHD + 0.24, (sHW - 0.14) * 2, h1, 0.44, OCHRE_WALL, 0, 0, NO_BOTTOM);
    for (const side of [-1, 1]) {
      F.detail(sx0 + side * (sHW - 0.24), y1 + h1 * 0.5, sz0, 0.44, h1, (sHD - 0.14) * 2, OCHRE_WALL, 0, 0, NO_BOTTOM);
    }
    // 1F Perimeter structural dark cedar columns & horizontal nageshi beams
    for (let x = sx0 - sHW; x <= sx0 + sHW + 0.1; x += sHW * 0.5) {
      F.detail(x, y1 + h1 * 0.5, sz0 + sHD + 0.04, 0.34, h1, 0.24, CEDAR_DARK);
      F.detail(x, y1 + h1 * 0.5, sz0 - sHD - 0.04, 0.34, h1, 0.24, CEDAR_DARK);
    }
    // 1F Left (-X) & Rear (-Z) Fine Vertical Senbon-goshi Lattice & Kumiko Shoji (ZERO blank walls!)
    for (let z = sz0 - sHD + 0.5; z <= sz0 + sHD - 0.5; z += 0.38) {
      F.detail(sx0 - sHW - 0.05, y1 + 2.25, z, 0.12, 4.25, 0.09, CEDAR_WARM);
    }
    for (const yb of [y1 + 0.25, y1 + 2.25, y1 + 4.35]) F.detail(sx0 - sHW - 0.09, yb, sz0, 0.09, 0.12, sHD * 2 - 0.4, CEDAR_DARK);
    // Wooden vertical merchant signboard on left corner
    F.detail(sx0 - sHW - 0.34, y1 + 3.1, sz0 + 5.2, 0.14, 2.4, 0.86, CEDAR_DARK);
    F.detail(sx0 - sHW - 0.44, y1 + 3.1, sz0 + 5.2, 0.06, 1.95, 0.62, GOLD_LIGHT, 0.16);
    // Right (+X) wall overlooking the Moss Garden: open shoji + bamboo lattice window
    addFineKumiko(F, sx0 + sHW + 0.04, y1 + 2.35, sz0 - 1.2, 6.2, 2.8, Math.PI * 0.5, 0.28, CEDAR_DARK);
    for (let z = sz0 + 2.4; z <= sz0 + sHD - 0.6; z += 0.36) {
      F.detail(sx0 + sHW + 0.06, y1 + 2.25, z, 0.10, 4.1, 0.09, CEDAR_WARM);
    }
    // Rear (-Z) Kumiko Shoji & copper rain gutters
    addFineKumiko(F, sx0, y1 + 2.35, sz0 - sHD - 0.04, 9.6, 2.6, Math.PI, 0.26, CEDAR_DARK);
    for (const side of [-1, 1]) {
      F.detail(sx0 + side * (sHW + 0.22), y1 + h1 + 2.1, sz0 - sHD - 0.16, 0.14, h1 + 4.6, 0.14, '#4c6d62');
    }

    // PEEK-INSIDE 1F WAGASHI SHOP INTERIOR: Glass Showcase w/ 60+ Micro-Voxel Sweets + Tea Hearth & Tokonoma Scroll!
    F.detail(sx0, y1 + 0.12, sz0, sHW * 2 - 0.6, 0.18, sHD * 2 - 0.6, '#584434', 0, 0, NO_BOTTOM);
    F.detail(sx0, y1 + h1 - 0.22, sz0 + 1.0, 8.6, 0.14, 3.6, WASHI, 0.28); // Soft warm ceiling shoji light
    // Raised Tatami Tea Alcove (畳の小上がり) + Tokonoma Hanging Scroll (掛け軸) + Iron Chagama Kettle w/ Steam!
    for (let ix = 0; ix < 4; ix++) {
      const tx = sx0 - 5.1 + ix * 3.4;
      F.detail(tx, y1 + 0.44, sz0 - 2.6, 3.22, 0.56, 4.8, ix % 2 ? TATAMI_A : TATAMI_B);
      F.detail(tx, y1 + 0.73, sz0 - 2.6, 3.26, 0.04, 0.10, TATAMI_RIM);
    }
    // Hanging Scroll (掛け軸) & Flower Vase in recessed Tokonoma on back wall
    F.detail(sx0 + 2.6, y1 + 2.65, sz0 - sHD + 0.56, 2.1, 2.9, 0.10, '#dfd6be');
    F.detail(sx0 + 2.6, y1 + 2.65, sz0 - sHD + 0.64, 1.45, 2.15, 0.06, '#f6f0e2');
    F.detail(sx0 + 2.6, y1 + 2.75, sz0 - sHD + 0.70, 0.75, 0.95, 0.04, '#36443a'); // Ink brush motif
    F.detail(sx0 + 2.6, y1 + 1.15, sz0 - sHD + 0.62, 2.2, 0.12, 0.12, CEDAR_DARK);
    // Sunken Hearth (炉) + Black Iron Chagama Kettle (茶釜) + delicate rising white steam dots!
    F.detail(sx0 - 4.4, y1 + 0.96, sz0 - 2.5, 1.55, 0.72, 1.55, '#3a3430');
    F.detail(sx0 - 4.4, y1 + 1.48, sz0 - 2.5, 0.98, 0.68, 0.98, '#201e1c');
    F.detail(sx0 - 4.4, y1 + 1.88, sz0 - 2.5, 0.56, 0.14, 0.56, '#7a5c3a'); // Bronze lid
    for (let st = 0; st < 5; st++) {
      F.detail(sx0 - 4.4 + Math.sin(st * 1.4) * 0.16, y1 + 2.25 + st * 0.36, sz0 - 2.5 + Math.cos(st) * 0.12, 0.22 + st * 0.04, 0.18, 0.22 + st * 0.04, '#f4f0e8', 0.10);
    }
    // Back Display Shelves with Lacquer Gift Boxes & Matcha Tea Canisters (茶筒)
    for (let tier = 0; tier < 3; tier++) {
      const sy = y1 + 1.45 + tier * 0.88;
      F.detail(sx0 - 2.8, sy, sz0 - sHD + 0.72, 7.6, 0.10, 0.62, CEDAR_MID);
      for (let i = 0; i < 6; i++) {
        F.detail(sx0 - 6.0 + i * 1.25, sy + 0.26, sz0 - sHD + 0.72, 0.66, 0.42, 0.42, (i + tier) % 2 ? '#8f2424' : '#3a623c');
      }
    }
    // Front Wooden & Glass Wagashi Showcase Counter filled with 64 Ultra-Fine Kyoto Wagashi Dots!
    const cntZ = sz0 + sHD - 1.35;
    F.detail(sx0, y1 + 0.88, cntZ, 13.2, 1.76, 2.2, CEDAR_WARM);
    F.detail(sx0, y1 + 1.82, cntZ, 13.5, 0.12, 2.4, CEDAR_DARK);
    // Showcase frame posts
    for (const gx of [-6.5, -2.2, 2.2, 6.5]) F.detail(sx0 + gx, y1 + 2.38, cntZ + 1.12, 0.08, 1.05, 0.08, CEDAR_DARK);
    F.detail(sx0, y1 + 2.92, cntZ + 1.12, 13.2, 0.08, 0.08, CEDAR_DARK);
    // 8 Lacquer Trays: 桜餅(pink), 抹茶大福(green), 三色団子(pink/white/green), 羊羹(dark red/amber), 練り切り(gold/peach)
    const wagashiPal = ['#f48eb4', '#68b658', '#fff4d6', '#7a2228', '#f0b844', '#86c86c', '#f2a2bc', '#d86e42'];
    for (let i = 0; i < 8; i++) {
      const wx = sx0 - 5.6 + i * 1.60;
      F.detail(wx, y1 + 1.94, cntZ, 1.34, 0.08, 1.56, '#361c12'); // Lacquer tray
      for (let r = -1; r <= 1; r++) {
        for (let k = -1; k <= 1; k++) {
          const col = (i === 2) ? ['#f492b4', '#fff6e4', '#68b658'][k + 1] : wagashiPal[(i + Math.abs(r)) % wagashiPal.length];
          const sz = (i === 3) ? 0.34 : 0.22; // Yokan bars vs round mochi/dango!
          F.detail(wx + k * 0.34, y1 + 2.10, cntZ + r * 0.40, sz, 0.20, 0.24, col);
        }
      }
    }
    // Indigo Entrance Noren (藍のれん)
    A.buildNoren(F, sx0, y1 + 3.85, sz0 + sHD + 0.62, 12.8, 1.20, '#1f3660', 6);

    // 1F LOWER PROJECTING KAWARA SKIRT EAVE (下屋瓦庇) wrapping Front, Left & Rear!
    addUltraKawaraRoof(F, y1 + h1 + 0.04, sx0, sz0, sHW, sHD, {
      form: 'irimoya', tiers: 3, stepH: 0.28, eaveX: 1.45, eaveZ: 1.55, ribX: 78, ribZ: 54, nBandsX: 6, nBandsZ: 5, upturn: 0.24, onigawara: false,
    });

    // 2C. 2F KYOTO MACHIYA UPPER FLOOR: DEGOSHI BAY LATTICE, SLATTED SUDARE, MUSHIKO-MADO & SIDE MARUMADO!
    const y2 = y1 + h1 + 0.60, h2 = 4.50, sHW2 = sHW - 0.3, sHD2 = sHD - 0.3;
    F.detail(sx0, y2 + h2 * 0.5, sz0, (sHW2 - 0.18) * 2, h2, (sHD2 - 0.18) * 2, PLASTER, 0, 0, NO_BOTTOM);
    for (let x = sx0 - sHW2; x <= sx0 + sHW2 + 0.1; x += sHW2 * 0.25) {
      for (const sz of [-1, 1]) {
        F.detail(x, y2 + h2 * 0.5, sz0 + sz * (sHD2 + 0.04), 0.28, h2, 0.20, CEDAR_DARK);
        // 2-tier Tokyō eave brackets
        F.detail(x, y2 + h2 - 0.36, sz0 + sz * (sHD2 + 0.24), 0.24, 0.16, 0.44, CEDAR_MID);
        F.detail(x, y2 + h2 - 0.16, sz0 + sz * (sHD2 + 0.42), 0.52, 0.14, 0.28, CEDAR_WARM);
      }
    }
    // Front 2F Projecting Degoshi Bay Window (出格子) + Glowing Kumiko Shoji + Slatted Bamboo Sudare!
    F.detail(sx0, y2 + 2.15, sz0 + sHD2 + 0.34, 10.6, 2.55, 0.64, CEDAR_DARK);
    addFineKumiko(F, sx0, y2 + 2.15, sz0 + sHD2 + 0.64, 9.8, 2.2, 0, 0.30, CEDAR_DARK);
    for (let x = sx0 - 4.8; x <= sx0 + 4.81; x += 0.34) F.detail(x, y2 + 2.15, sz0 + sHD2 + 0.74, 0.07, 2.25, 0.08, CEDAR_WARM);
    for (let sl = 0; sl < 8; sl++) {
      F.detail(sx0, y2 + 2.40 + sl * 0.14, sz0 + sHD2 + 0.84, 9.6, 0.06, 0.06, sl % 2 ? SUDARE : '#b69048');
    }
    F.detail(sx0, y2 + 3.60, sz0 + sHD2 + 0.48, 11.4, 0.26, 1.05, TILE_DARK);
    // Flanking 2F Mushiko-mado (虫籠窓) on Front + Round Marumado (丸窓) on Sides + Rear Kumiko Shoji!
    for (const side of [-1, 1]) {
      for (let dx = -0.7; dx <= 0.71; dx += 0.24) {
        F.detail(sx0 + side * 6.4 + dx, y2 + 2.2, sz0 + sHD2 + 0.08, 0.08, 1.85, 0.09, PLASTER);
      }
      addMarumado(F, faceBox, side > 0 ? 1 : 3, -sz0, y2 + 2.25, (side > 0 ? (sx0 + sHW2) : -(sx0 - sHW2)) + 0.04, 1.10, 0.28);
      for (let z = sz0 - sHD2 + 0.8; z <= sz0 + sHD2 - 0.8; z += 0.40) {
        if (Math.abs(z - sz0) < 2.2) continue;
        F.detail(sx0 + side * (sHW2 + 0.08), y2 + 2.25, z, 0.09, 2.0, 0.09, CEDAR_WARM);
      }
    }
    addFineKumiko(F, sx0, y2 + 2.25, sz0 - sHD2 - 0.04, 10.2, 2.2, Math.PI, 0.26, CEDAR_DARK);

    // 2D. GRAND 2F CURVED HON-GAWARA IRIMOYA MAIN ROOF + CHIDORI-HAFU DORMER GABLE!
    const yMainEave = y2 + h2 + 0.06;
    addUltraKawaraRoof(F, yMainEave, sx0, sz0, sHW2, sHD2, {
      form: 'irimoya', tiers: 10, stepH: 0.42, eaveX: 1.85, eaveZ: 1.75, ribX: 104, ribZ: 70, nBandsX: 18, nBandsZ: 14, upturn: 0.64, onigawara: true, goldCaps: true,
    });
    const dgZ = sz0 + sHD2 * 0.54, dgY = yMainEave + 0.80;
    for (let s = 0; s < 9; s++) {
      const u = s / 8, curW = lerp(4.4, 0.40, u), gy = dgY + s * 0.38;
      F.detail(sx0, gy, dgZ - 0.15, curW * 2, 0.40, 4.2, s % 2 ? TILE_DARK : TILE_MID, 0, 0, NO_BOTTOM);
      for (const side of [-1, 1]) {
        F.detail(sx0 + side * curW, gy + 0.10, dgZ + 2.05, 0.34, 0.34, 0.34, TILE_CAP);
        for (let rz = dgZ - 1.6; rz <= dgZ + 1.6; rz += 0.48) {
          F.detail(sx0 + side * (curW + 0.08), gy + 0.14, rz, 0.15, 0.13, 0.38, (s + Math.round(rz)) % 2 ? TILE_RIB : TILE_MID);
        }
      }
      if (s > 0 && s < 8) F.detail(sx0, gy, dgZ + 1.92, Math.max(0.4, (curW - 0.40) * 2), 0.36, 0.14, PLASTER);
    }
    F.detail(sx0, dgY + 3.32, dgZ + 2.05, 0.42, 0.50, 0.42, GOLD_LIGHT, 0.22);
    F.detail(sx0, dgY + 2.48, dgZ + 2.07, 0.64, 0.74, 0.18, GOLD_MATTE, 0.18);

    // 2E. LUSH MOSS GARDEN (苔庭: 飛び石・建仁寺竹垣・つくばい・雪見灯籠・紅葉・赤い野点傘＆毛氈床几・行灯!)
    // Multi-tone moss garden ground (x = +3.9..+12.3, z = -8.6..+8.6)
    for (let mx = 4.6; mx <= 11.8; mx += 1.8) {
      for (let mz = -7.8; mz <= 7.8; mz += 2.2) {
        const mc = ((Math.round(mx) + Math.round(mz)) % 3 === 0) ? '#4b7438' : ((Math.round(mx) % 2) ? '#568240' : '#426832');
        F.detail(mx, y1 + 0.08, mz, 1.78, 0.16, 2.18, mc, 0, 0, NO_BOTTOM);
      }
    }
    // Kenninji Bamboo Fence (竹垣) enclosing right (+X) and rear (-Z) perimeter of the Moss Garden
    for (let z = -8.5; z <= 8.2; z += 0.38) {
      F.detail(12.26, y1 + 1.32, z, 0.14, 2.45, 0.16, (Math.round(z * 3) % 2) ? '#c2a052' : '#ae8c42');
    }
    for (let x = 4.0; x <= 12.2; x += 0.38) {
      F.detail(x, y1 + 1.32, -8.56, 0.16, 2.45, 0.14, (Math.round(x * 3) % 2) ? '#c2a052' : '#ae8c42');
    }
    for (const fy of [y1 + 0.65, y1 + 2.00]) {
      F.detail(12.36, fy, -0.15, 0.09, 0.10, 16.8, '#8a6c30');
      F.detail(8.1, fy, -8.66, 8.3, 0.10, 0.09, '#8a6c30');
    }
    // Granite Stepping Stones (飛び石) leading from street-front through moss garden to Tea House Annex!
    for (const [gx, gz] of [[6.2, 7.6], [5.8, 5.8], [6.6, 4.1], [6.2, 2.4], [7.2, 0.8], [8.2, -0.4]]) {
      F.detail(gx, y1 + 0.22, gz, 1.25, 0.18, 0.96, '#969ba5', 0, 0, NO_BOTTOM);
    }
    // Stone Tsukubai Water Basin (つくばい・手水鉢) + Yukimi Stone Lantern (雪見灯籠) + Mossy Rocks!
    F.detail(5.2, y1 + 0.44, 0.6, 1.15, 0.76, 1.15, '#767c86');
    F.detail(5.2, y1 + 0.84, 0.6, 0.78, 0.08, 0.78, '#3b7482');
    F.detail(4.65, y1 + 0.96, 0.6, 0.14, 0.66, 0.14, '#7a8a48');
    F.detail(4.92, y1 + 1.16, 0.6, 0.58, 0.10, 0.10, '#96a65a');
    F.detail(10.8, y1 + 0.65, 1.6, 1.10, 1.05, 1.10, '#7c828c');
    F.detail(10.8, y1 + 1.46, 1.6, 0.66, 0.56, 0.66, WASHI, 0.30);
    F.detail(10.8, y1 + 1.86, 1.6, 1.48, 0.26, 1.48, '#8b909a');
    // Sculpted Garden Maple Tree (紅葉) beside the Tsukubai (32 micro-voxel foliage clusters!)
    F.detail(11.1, y1 + 1.65, 3.8, 0.36, 3.2, 0.36, CEDAR_DARK);
    const mCols = ['#c83228', '#df4b32', '#b22420', '#e6643a', '#d43a24'];
    for (let i = 0; i < 32; i++) {
      const a = i * 2.39996, rad = 0.32 + (i % 5) * 0.36, my = 2.65 + (i % 4) * 0.46 + Math.sin(i) * 0.12;
      F.detail(11.1 + Math.cos(a) * rad, y1 + my, 3.8 + Math.sin(a) * rad, 0.74, 0.32, 0.70, mCols[i % mCols.length]);
    }
    // 2 Red Nodate Umbrellas (赤い野点傘) + 2 Crimson Moosen Shogi Benches (毛氈床几) + Matcha Bowls + Warm Andon!
    for (const [ux, uz, sc] of [[8.8, 5.2, 1.0], [6.0, 3.0, 0.82]]) {
      F.detail(ux, y1 + 2.2 * sc, uz, 0.14, 4.3 * sc, 0.14, CEDAR_DARK);
      for (let i = 0; i < 16; i++) {
        const a = i * (Math.PI * 2 / 16);
        F.box(ux + Math.sin(a) * 1.15 * sc, y1 + 4.18 * sc, uz + Math.cos(a) * 1.15 * sc, 0.62 * sc, 0.15, 2.55 * sc, VERM, 0, a);
        F.box(ux + Math.sin(a) * 1.05 * sc, y1 + 4.02 * sc, uz + Math.cos(a) * 1.05 * sc, 0.07, 0.07, 2.35 * sc, '#d6b668', 0, a);
      }
      F.detail(ux, y1 + 4.38 * sc, uz, 0.40 * sc, 0.18, 0.40 * sc, GOLD_MATTE);
    }
    for (const [bx, bz] of [[8.8, 6.8], [8.8, 3.4]]) {
      F.detail(bx, y1 + 0.68, bz, 3.6, 0.24, 1.22, VERM);
      for (const dx of [-1.4, 1.4]) F.detail(bx + dx, y1 + 0.34, bz, 0.18, 0.58, 0.90, CEDAR_DARK);
      // Matcha bowl & dango plate on each bench!
      F.detail(bx - 0.55, y1 + 0.90, bz, 0.34, 0.22, 0.34, '#2a2a2a');
      F.detail(bx - 0.55, y1 + 1.00, bz, 0.24, 0.06, 0.24, '#5ea84a');
      F.detail(bx + 0.55, y1 + 0.86, bz, 0.44, 0.08, 0.34, '#f0e6d2');
      F.detail(bx + 0.55, y1 + 0.96, bz, 0.18, 0.16, 0.18, '#f48eb4');
    }
    for (const [ax, az] of [[6.6, 6.8], [10.8, 6.6]]) {
      F.detail(ax, y1 + 0.68, az, 0.44, 0.96, 0.44, WASHI, 0.30);
      F.detail(ax, y1 + 1.22, az, 0.56, 0.12, 0.56, CEDAR_DARK);
    }

    // 2F. SUKIYA-ZUKURI TEA HOUSE ANNEX (数寄屋造り茶室離れ: 丸窓＋縁側＋茅・杉皮風の数寄屋屋根!)
    const tx0 = 8.1, tz0 = -4.3, tHW = 3.6, tHD = 3.6, tH = 3.9;
    // Cedar Engawa veranda (縁側) wrapping front & left of Tea House + shoe stone (沓脱石)
    for (let i = 0; i < 12; i++) F.detail(tx0 - tHW + (i + 0.5) * (tHW * 2 / 12), y1 + 0.44, tz0 + tHD + 0.55, 0.56, 0.16, 1.15, PLANK_COLS[i % 4]);
    F.detail(tx0, y1 + 0.24, tz0 + tHD + 1.55, 1.35, 0.28, 0.82, '#8b909a');
    // Earth-tone Sukiya juraku-wall core + natural cedar corner posts + glowing interior tatami
    F.detail(tx0, y1 + 0.44 + tH * 0.5, tz0, (tHW - 0.16) * 2, tH, (tHD - 0.16) * 2, '#c8b896', 0, 0, NO_BOTTOM);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      F.detail(tx0 + sx * tHW, y1 + 0.44 + tH * 0.5, tz0 + sz * tHD, 0.26, tH + 0.4, 0.26, CEDAR_DARK);
    }
    // Iconic Large Round Marumado Windows (丸窓・円窓) on Front (+Z) & Left (-X) glowing warmly!
    const tF = A.makeFrame(cx, baseY, cz, yaw, sc);
    const tFaceBox = (face, along, y, out, w, h, d, col, emit = 0) => {
      const ang = face * Math.PI * 0.5, s = Math.sin(ang), c = Math.cos(ang);
      const sx = Math.abs(s) > 0.5 ? d : w, sz = Math.abs(s) > 0.5 ? w : d;
      tF.detail(tx0 + along * c + out * s, y, tz0 - along * s + out * c, sx, h, sz, col, emit);
    };
    addMarumado(tF, tFaceBox, 0, 0, y1 + 2.35, tHD + 0.04, 1.32, 0.30);
    addMarumado(tF, tFaceBox, 3, 0, y1 + 2.35, tHW + 0.04, 1.12, 0.28);
    addFineKumiko(F, tx0 + tHW + 0.04, y1 + 2.35, tz0, 4.4, 2.2, Math.PI * 0.5, 0.26, CEDAR_DARK);
    addFineKumiko(F, tx0, y1 + 2.35, tz0 - tHD - 0.04, 4.4, 2.2, Math.PI, 0.26, CEDAR_DARK);

    // Sculpted Thatch / Cedar-Bark Sukiya Curved Roof (茅・杉皮風の数寄屋屋根 — ultra-fine layered bark ribs!)
    const trY = y1 + 0.44 + tH + 0.08;
    const barkCols = ['#6c5238', '#7a5d40', '#5d4630', '#866848'];
    const rHWt = tHW + 1.45, rHDt = tHD + 1.45;
    // Underside bamboo rafters on all 4 sides
    for (let i = 0; i <= 14; i++) {
      const u = lerp(-(rHWt - 0.25), rHWt - 0.25, i / 14);
      for (const s2 of [-1, 1]) {
        F.detail(tx0 + u, trY - 0.06, tz0 + s2 * (tHD + 0.72), 0.10, 0.10, 1.35, '#b69856');
        F.detail(tx0 + s2 * (tHW + 0.72), trY - 0.06, tz0 + u, 1.35, 0.10, 0.10, '#b69856');
      }
    }
    // 20 finely layered curved cedar-bark / thatch courses with individual overlapping shingle ribs on all 4 sides!
    const barkTiers = 20;
    for (let t = 0; t < barkTiers; t++) {
      const u = t / (barkTiers - 1);
      const curve = Math.pow(u, 1.18);
      const cHW = lerp(rHWt, 0.52, curve), cHD = lerp(rHDt, 0.52, curve);
      const cy = trY + 0.08 + t * 0.19;
      F.detail(tx0, cy, tz0, (cHW - 0.12) * 2, 0.21, (cHD - 0.12) * 2, barkCols[t % 4], 0, 0, NO_BOTTOM);
      const nSeg = Math.max(8, Math.round(cHW * 6.4));
      for (let i = 0; i <= nSeg; i++) {
        const frac = (i / nSeg) * 2 - 1;
        const lift = Math.pow(Math.abs(frac), 2.4) * 0.36 * (1 - u * 0.7);
        const col = barkCols[(t + i) % 4];
        for (const s2 of [-1, 1]) {
          F.detail(tx0 + frac * (cHW - 0.10), cy + 0.04 + lift, tz0 + s2 * (cHD + 0.02), 0.26, 0.18, 0.20, col, 0, 0, NO_BOTTOM);
          F.detail(tx0 + s2 * (cHW + 0.02), cy + 0.04 + lift, tz0 + frac * (cHD - 0.10), 0.20, 0.18, 0.26, col, 0, 0, NO_BOTTOM);
        }
      }
    }
    // Woven bamboo ridge poles (押縁・棟押さえ) crowning the Sukiya Tea House roof!
    const topY = trY + 0.08 + barkTiers * 0.19;
    F.detail(tx0, topY + 0.16, tz0, 1.65, 0.34, 1.65, '#4c3824');
    for (let k = -2; k <= 2; k++) F.detail(tx0 + k * 0.34, topY + 0.36, tz0, 0.12, 0.16, 1.85, '#b8964a');

    F.light(sx0, 4.4, hd + 2.2, 1.0, 0.74, 0.34, 24.0, true, 0, 0.34);
    F.collider(hw + 1.0, hd + 1.4, 0.45);
    return { x: cx, y: baseY, z: cz, hw: hw + 1.2, hd: hd + 1.6, kind: 'kyoto_wagashi_shop' };
  }

  // ===========================================================================
  // 3. 渡り廊下＆レトロ煙突＆中庭井戸付き「京の大酒蔵コンプレックス」 (buildMasterKyotoBrewery: 10,000〜14,000 microBoxes!)
  // ===========================================================================
  function buildMasterKyotoBrewery(cx, baseY, cz, yaw = 0, sc = 1.0) {
    const F = A.makeFrame(cx, baseY, cz, yaw, sc);
    const faceBox = makeFaceBox(F);
    const hw = 12.6, hd = 9.0, charcoal = '#2b303a';

    // 3A. MULTI-TONE DRESSED ASHLAR STONE PLINTH (3 courses!)
    addMasterAshlarPlinth(F, faceBox, hw, hd, 0.92, 3, 33);
    const y1 = 0.94;

    // Helper: Full-Detail Kura Iron-Barred Double-Shutter Window (土蔵観音開き窓 + 鉄格子!)
    const addKuraWindow = (wx, wy, wz, rotY = 0) => {
      const c = Math.cos(rotY), s = Math.sin(rotY);
      const pt = (u, out) => [wx + u * c + out * s, wz - u * s + out * c];
      const [bx, bz] = pt(0, 0);
      F.box(bx, wy, bz, 2.2, 2.4, 0.14, '#1e222a', 0, rotY);             // Recessed dark window frame
      const [gx, gz] = pt(0, 0.04);
      F.box(gx, wy, gz, 1.75, 1.95, 0.06, WASHI, 0.24, rotY);            // Warm interior glow
      for (let i = -3; i <= 3; i++) {
        const [ix, iz] = pt(i * 0.24, 0.10);
        F.box(ix, wy, iz, 0.06, 2.0, 0.06, '#262a32', 0, rotY);          // Iron security bars (鉄格子)
      }
      // Open thick plaster double shutters (観音開き扉) flanking left & right!
      for (const sd of [-1, 1]) {
        const [dx, dz] = pt(sd * 1.48, 0.16);
        F.box(dx, wy, dz, 0.88, 2.25, 0.18, '#363c48', 0, rotY);
        const [px, pz] = pt(sd * 1.48, 0.26);
        F.box(px, wy, pz, 0.64, 1.85, 0.06, PLASTER, 0, rotY);
      }
      // Small protective kawara lintel hood above each Kura window
      const [hx, hz] = pt(0, 0.28);
      F.box(hx, wy + 1.38, hz, 3.2, 0.24, 0.68, TILE_DARK, 0, rotY);
    };

    // Helper: Ultra-Fine Diagonal Namako-kabe (なまこ壁: 炭平瓦＋極小斜め白漆喰格子, strict >= 0.06m separation!)
    const addNamakoWall = (wx0, wz0, wHW, wHD, yBot, h, skipFrontRange = null) => {
      F.detail(wx0, yBot + h * 0.5, wz0, (wHW - 0.10) * 2, h, (wHD - 0.10) * 2, charcoal, 0, 0, NO_BOTTOM);
      for (let f = 0; f < 4; f++) {
        const span = (f % 2 === 0) ? wHW : wHD, out = (f % 2 === 0) ? wHD : wHW;
        const ang = f * Math.PI * 0.5, s = Math.sin(ang), c = Math.cos(ang);
        for (let u = -span + 0.60; u <= span - 0.60; u += 0.85) {
          if (f === 0 && skipFrontRange && u > skipFrontRange[0] && u < skipFrontRange[1]) continue;
          // Raised charcoal flat square tiles (平瓦) + crossing white plaster mortar ridges!
          const tx = wx0 + u * c + (out - 0.01) * s, tz = wz0 - u * s + (out - 0.01) * c;
          F.box(tx, yBot + h * 0.5, tz, 0.72, h - 0.32, 0.06, '#343a46', 0, ang);
          for (const sgn of [-1, 1]) {
            const off = out + (sgn > 0 ? 0.05 : 0.11);
            F.box(wx0 + u * c + off * s, yBot + h * 0.5, wz0 - u * s + off * c, 0.10, h * 0.92, 0.05, PLASTER, 0, ang, 0, sgn * Math.PI * 0.25);
          }
        }
        // Horizontal stone-gray waist molding separating 1F namako-kabe from 2F white plaster
        const mx = wx0 + (out + 0.08) * s, mz = wz0 + (out + 0.08) * c;
        F.box(mx, yBot + h + 0.06, mz, span * 2 + 0.22, 0.18, 0.18, '#464d59', 0, ang);
      }
    };

    // 3B. MAIN 2-STORY BREWERY KURA (主蔵・本蔵: x = -12.2..+2.8, mx = -4.7, mHW = 7.5, mHD = 8.4)
    const mx = -4.7, mz = 0, mHW = 7.5, mHD = 8.4, h1 = 4.6;
    // 1F Recessed interior cavity behind open double doors (x = -8.8..-0.6, z = +1.8..+8.4)
    F.detail(mx, y1 + h1 * 0.5, -2.8, (mHW - 0.16) * 2, h1, 10.8, charcoal, 0, 0, NO_BOTTOM);
    addNamakoWall(mx, mz, mHW, mHD, y1, h1, [-3.6, 3.6]);

    // PEEK-INSIDE MAIN BREWERY INTERIOR: 3 Giant Cedar Brewing Vats (仕込み大樽) + Ladder + Tasting Counter w/ 18 Sake Bottles + Lanterns!
    F.detail(mx, y1 + 0.12, 4.8, 12.8, 0.18, 6.8, '#46382c', 0, 0, NO_BOTTOM);
    F.detail(mx, y1 + h1 - 0.20, 4.6, 8.2, 0.14, 3.4, WASHI, 0.28); // Warm brewery ceiling glow
    // 3 Giant Cedar Brewing Vats (巨大木製仕込み桶) with woven bamboo hoops!
    for (const [vx, vz, vr] of [[mx - 4.2, 3.6, 1.45], [mx, 3.2, 1.75], [mx + 4.2, 3.6, 1.45]]) {
      F.detail(vx, y1 + 1.85, vz, vr * 1.9, 3.4, vr * 1.9, CEDAR_WARM);
      F.detail(vx, y1 + 1.85, vz, vr * 2.05, 3.3, vr * 1.35, CEDAR_MID);
      F.detail(vx, y1 + 1.85, vz, vr * 1.35, 3.3, vr * 2.05, CEDAR_MID);
      for (const hy of [0.65, 1.55, 2.45, 3.20]) {
        F.detail(vx, y1 + hy, vz, vr * 2.12, 0.12, vr * 2.12, '#b8964e'); // Woven bamboo hoop (タガ)!
      }
    }
    // Wooden inspection ladder leaning on the central giant vat
    for (const lx of [-0.36, 0.36]) F.detail(mx + lx, y1 + 1.95, 5.15, 0.08, 3.7, 0.08, CEDAR_DARK);
    for (let r = 0; r < 7; r++) F.detail(mx, y1 + 0.45 + r * 0.48, 5.18, 0.78, 0.07, 0.07, CEDAR_WARM);
    // Sake Tasting Counter lined with 18 Miniature Sake Bottles (一升瓶) & Ochoko Cups!
    F.detail(mx, y1 + 0.85, 6.85, 6.2, 1.50, 1.15, CEDAR_MID);
    F.detail(mx, y1 + 1.64, 6.85, 6.5, 0.12, 1.32, CEDAR_DARK);
    const btlCols = ['#2a5a34', '#4e3422', '#26486e', '#642c24'];
    for (let i = 0; i < 18; i++) {
      const bx = mx - 2.7 + i * 0.32;
      F.detail(bx, y1 + 1.92, 6.72, 0.14, 0.44, 0.14, btlCols[i % 4]);
      F.detail(bx, y1 + 2.20, 6.72, 0.07, 0.16, 0.07, '#dcd8cc');
    }
    // Warm hanging lanterns inside entrance
    for (const lx of [mx - 2.4, mx + 2.4]) A.buildPaperLantern(F, lx, y1 + 3.45, 7.2, 0.38, 0.56, '#ffd278', 0.30);
    // Heavy Open Timber Double Doors (木造大戸) slid open left & right + Indigo Noren + Carved Signboard!
    for (const sd of [-1, 1]) {
      F.detail(mx + sd * 3.85, y1 + 2.25, mHD + 0.16, 2.35, 4.2, 0.22, CEDAR_DARK);
      for (let d = -0.9; d <= 0.91; d += 0.45) F.detail(mx + sd * 3.85 + d, y1 + 2.25, mHD + 0.30, 0.10, 4.0, 0.07, CEDAR_WARM);
    }
    A.buildNoren(F, mx, y1 + 3.85, mHD + 0.68, 6.6, 1.25, '#1f3660', 5);
    F.detail(mx - 6.0, y1 + 3.05, mHD + 0.36, 1.25, 2.95, 0.16, CEDAR_DARK); // Great Brewery Signboard (木製大看板)
    F.detail(mx - 6.0, y1 + 3.05, mHD + 0.46, 0.92, 2.45, 0.06, GOLD_LIGHT, 0.18);

    // 1F LOWER SKIRT EAVE CANOPY (下屋瓦庇) + SCULPTED 48-VOXEL ROUND CEDAR SUGIDAMA (立体杉玉)!
    addUltraKawaraRoof(F, y1 + h1 + 0.12, mx, mz, mHW, mHD, {
      form: 'irimoya', tiers: 3, stepH: 0.28, eaveX: 1.45, eaveZ: 1.45, ribX: 60, ribZ: 44, nBandsX: 5, nBandsZ: 4, upturn: 0.22, onigawara: false,
    });
    const sgY = y1 + h1 + 2.25, sgZ = mHD + 1.55;
    F.detail(mx, sgY + 1.38, sgZ, 3.0, 0.26, 2.1, CEDAR_DARK);
    F.detail(mx, sgY + 1.58, sgZ, 2.4, 0.22, 1.7, TILE_DARK);
    F.detail(mx, sgY + 0.96, sgZ, 0.12, 0.66, 0.12, '#8a7452');
    const sgCols = ['#3f522a', '#4f6434', '#4a3d24', '#5b4a2c'];
    for (let i = 0; i < 48; i++) {
      const phi = Math.acos(1 - 2 * (i + 0.5) / 48), theta = Math.PI * (1 + Math.sqrt(5)) * i;
      const rr = 1.05;
      F.detail(mx + Math.sin(phi) * Math.cos(theta) * rr, sgY + Math.cos(phi) * rr, sgZ + Math.sin(phi) * Math.sin(theta) * rr, 0.48, 0.48, 0.48, sgCols[i % 4]);
    }

    // 2F BRIGHT WHITE PLASTER KURA + 4-SIDE IRON-BARRED DOUBLE-SHUTTER WINDOWS + TWIN UDATSU FIREWALLS!
    const y2 = y1 + h1 + 0.72, h2 = 4.95;
    F.detail(mx, y2 + h2 * 0.5, mz, (mHW - 0.14) * 2, h2, (mHD - 0.14) * 2, PLASTER, 0, 0, NO_BOTTOM);
    for (const wx of [mx - 4.4, mx + 4.4]) addKuraWindow(wx, y2 + 2.55, mz + mHD + 0.04, 0);
    for (const wx of [mx - 4.2, mx, mx + 4.2]) addKuraWindow(wx, y2 + 2.55, mz - mHD - 0.04, Math.PI);
    for (const wz of [-4.6, 0, 4.6]) addKuraWindow(mx - mHW - 0.04, y2 + 2.55, wz, -Math.PI * 0.5);
    addKuraWindow(mx + mHW + 0.04, y2 + 2.55, 4.0, Math.PI * 0.5);
    // Twin Sculpted Udatsu Firewalls (卯建) flanking the main Kura eaves!
    for (const sx of [-1, 1]) {
      const ux = mx + sx * (mHW + 0.34);
      F.detail(ux, y2 + 1.25, mHD + 0.35, 0.54, 2.35, 2.5, PLASTER);
      F.detail(ux, y2 + 2.55, mHD + 0.35, 1.02, 0.26, 2.95, TILE_DARK);
      F.detail(ux, y2 + 2.84, mHD + 0.35, 0.54, 0.26, 2.75, TILE_RIB);
      F.detail(ux, y2 + 3.16, mHD + 1.72, 0.40, 0.44, 0.40, GOLD_LIGHT, 0.20);
    }
    // Grand 2F Curved Hon-gawara Irimoya Main Roof!
    addUltraKawaraRoof(F, y2 + h2 + 0.06, mx, mz, mHW, mHD, {
      form: 'irimoya', tiers: 10, stepH: 0.45, eaveX: 1.95, eaveZ: 1.85, ribX: 102, ribZ: 74, nBandsX: 18, nBandsZ: 14, upturn: 0.66, onigawara: true, goldCaps: true,
    });

    // 3C. RIGHT-REAR KOJI-MURO ANNEX (麹室離れ: kx = +8.6, kz = -3.4, kHW = 3.7, kHD = 4.6)
    const kx = 8.6, kz = -3.4, kHW = 3.7, kHD = 4.6;
    addNamakoWall(kx, kz, kHW, kHD, y1, h1, null);
    F.detail(kx, y2 + (h2 - 0.6) * 0.5, kz, (kHW - 0.14) * 2, h2 - 0.6, (kHD - 0.14) * 2, PLASTER, 0, 0, NO_BOTTOM);
    addKuraWindow(kx, y2 + 2.15, kz + kHD + 0.04, 0);
    addKuraWindow(kx, y2 + 2.15, kz - kHD - 0.04, Math.PI);
    addKuraWindow(kx + kHW + 0.04, y2 + 2.15, kz, Math.PI * 0.5);
    addUltraKawaraRoof(F, y2 + h2 - 0.52, kx, kz, kHW, kHD, {
      form: 'irimoya', tiers: 7, stepH: 0.38, eaveX: 1.45, eaveZ: 1.45, ribX: 54, ribZ: 58, nBandsX: 12, nBandsZ: 12, upturn: 0.46, onigawara: true, goldCaps: true,
    });

    // 3D. 2F ELEVATED TIMBER COVERED SKYBRIDGE (2階木造渡り廊下) connecting Main Kura (x=+2.8) to Koji-muro (x=+4.9)!
    const brX = 3.85, brZ = -3.4, brY = y2 + 0.10, brW = 2.6, brD = 3.2;
    // Heavy supporting underside timber beams & diagonal braces
    for (const sz of [-1.25, 1.25]) {
      F.detail(brX, brY - 0.20, brZ + sz, brW + 0.6, 0.28, 0.26, CEDAR_DARK);
      F.box(brX - 0.65, brY - 1.15, brZ + sz, 0.22, 2.2, 0.22, CEDAR_MID, 0, 0, 0, -0.58);
      F.box(brX + 0.65, brY - 1.15, brZ + sz, 0.22, 2.2, 0.22, CEDAR_MID, 0, 0, 0,  0.58);
    }
    F.detail(brX, brY + 0.04, brZ, brW + 0.4, 0.20, brD, CEDAR_WARM);
    F.detail(brX, brY + 1.55, brZ, brW, 2.8, brD - 0.36, WASHI, 0.26); // Soft interior bridge glow!
    for (const sz of [-1, 1]) {
      for (let x = brX - 1.1; x <= brX + 1.11; x += 0.28) {
        F.detail(x, brY + 1.55, brZ + sz * (brD * 0.5), 0.08, 2.75, 0.10, CEDAR_DARK);
      }
      F.detail(brX, brY + 0.45, brZ + sz * (brD * 0.5 + 0.04), brW + 0.3, 0.68, 0.10, CEDAR_MID);
    }
    // Pitched mini kawara roof over the Skybridge!
    for (let s = 0; s < 5; s++) {
      const u = s / 4, curD = lerp(brD + 1.1, 0.45, u), ry = brY + 3.05 + s * 0.30;
      F.detail(brX, ry, brZ, brW + 0.7, 0.32, curD, s % 2 ? TILE_DARK : TILE_MID, 0, 0, NO_BOTTOM);
      for (let rx = brX - 1.4; rx <= brX + 1.41; rx += 0.38) {
        for (const sz of [-1, 1]) F.detail(rx, ry + 0.10, brZ + sz * (curD * 0.5 + 0.04), 0.16, 0.14, 0.22, TILE_RIB);
      }
    }
    F.detail(brX, brY + 4.55, brZ, brW + 0.8, 0.28, 0.42, TILE_CAP);

    // 3E. COURTYARD STONE WELL + ROOFED WELL PAVILION (石組井戸＆井戸屋形) + STACKED KOMODARU BARREL PLAZA (菰樽広場)!
    // Flagstone courtyard ground (x = +3.2..+12.2, z = +1.4..+8.4)
    F.detail(7.7, y1 + 0.06, 4.9, 8.8, 0.12, 6.8, '#8d929c', 0, 0, NO_BOTTOM);
    // Stone Well (石組の井戸) at (wx=6.2, wz=4.2) with dark water, wooden pulley, bucket & pitched Well Pavilion!
    const wX = 6.2, wZ = 4.2;
    for (let k = 0; k < 12; k++) {
      const a = (k / 12) * Math.PI * 2;
      F.detail(wX + Math.cos(a) * 1.12, y1 + 0.62, wZ + Math.sin(a) * 1.12, 0.54, 1.12, 0.54, STONES[k % STONES.length]);
    }
    F.detail(wX, y1 + 0.72, wZ, 1.75, 0.12, 1.75, '#1d3c46'); // Deep well water surface!
    for (const sx of [-1.25, 1.25]) F.detail(wX + sx, y1 + 1.85, wZ, 0.20, 3.5, 0.20, CEDAR_DARK);
    F.detail(wX, y1 + 3.25, wZ, 2.7, 0.18, 0.20, CEDAR_MID);  // Pulley crossbeam
    F.detail(wX, y1 + 2.85, wZ, 0.36, 0.36, 0.16, '#8a6c3c'); // Wooden pulley wheel
    F.detail(wX, y1 + 2.15, wZ, 0.06, 1.25, 0.06, '#b69856'); // Hemp rope
    F.detail(wX, y1 + 1.48, wZ, 0.52, 0.54, 0.52, CEDAR_WARM); // Hanging wooden bucket (釣瓶)!
    // Pitched kawara Well Pavilion Roof (井戸屋形屋根)
    for (let s = 0; s < 5; s++) {
      const u = s / 4, curW = lerp(3.4, 0.42, u), ry = y1 + 3.65 + s * 0.28;
      F.detail(wX, ry, wZ, curW, 0.30, 3.2, s % 2 ? TILE_DARK : TILE_MID, 0, 0, NO_BOTTOM);
      for (let rz = wZ - 1.4; rz <= wZ + 1.41; rz += 0.42) {
        for (const sx of [-1, 1]) F.detail(wX + sx * (curW * 0.5 + 0.04), ry + 0.10, rz, 0.22, 0.14, 0.16, TILE_RIB);
      }
    }
    F.detail(wX, y1 + 5.05, wZ, 0.38, 0.28, 3.3, TILE_CAP);

    // Pyramid of 10 Stacked Komodaru Sake Barrels (菰樽) in the right-front plaza!
    for (const [bx, by, bz, col] of [
      [10.2, 0.62, 5.2, '#2d5c32'], [10.2, 0.62, 6.6, '#8e2828'], [10.2, 0.62, 3.8, '#2d5c32'],
      [8.8,  0.62, 6.6, '#26486e'], [8.8,  0.62, 5.2, '#2d5c32'], [11.4, 0.62, 6.0, '#8e2828'],
      [10.2, 1.78, 5.9, '#26486e'], [10.2, 1.78, 4.5, '#8e2828'], [9.1,  1.78, 5.9, '#2d5c32'],
      [10.0, 2.94, 5.2, '#8e2828'],
    ]) {
      A.buildSakeBarrel(F, bx, y1 + by, bz, 1.15, col);
    }
    // Bamboo courtyard fence enclosing the right edge of the barrel plaza
    for (let z = 1.4; z <= 8.2; z += 0.40) F.detail(12.28, y1 + 1.25, z, 0.14, 2.35, 0.16, '#b89648');

    // 3F. RETRO BRICK & PLASTER DISTILLERY CHIMNEY (煉瓦＆漆喰のレトロ蒸留煙突 + 白い湯気ドット!)
    const chX = 10.6, chZ = -6.8, chH = 17.5;
    const bricks = ['#984232', '#a84e3c', '#86382a', '#b25844'];
    // Tapered brick plinth & shaft (28 individual brick courses + iron tension bands + white plaster collar!)
    for (let c = 0; c < 28; c++) {
      const u = c / 27;
      const bw = lerp(2.65, 1.28, u);
      const cy = y1 + 0.35 + c * (chH / 28);
      const isCollar = (c === 24 || c === 25);
      const col = isCollar ? PLASTER : bricks[c % bricks.length];
      F.detail(chX, cy, chZ, bw, chH / 28 + 0.02, bw, col, 0, 0, NO_BOTTOM);
      if (c % 5 === 3 && c < 24) {
        F.detail(chX, cy, chZ, bw + 0.14, 0.12, bw + 0.14, '#2a2e36'); // Iron reinforcement band!
      }
    }
    F.detail(chX, y1 + chH + 0.45, chZ, 1.68, 0.36, 1.68, '#7e3428'); // Corbeled brick flue crown
    F.detail(chX, y1 + chH + 0.68, chZ, 1.02, 0.16, 1.02, '#1c1e22'); // Flue opening
    // Delicate drifting white steam micro-voxels rising above the chimney!
    for (let st = 0; st < 12; st++) {
      const sy = y1 + chH + 1.15 + st * 0.58;
      const sx = chX + Math.sin(st * 0.7) * (0.28 + st * 0.08);
      const sz = chZ - st * 0.14 + Math.cos(st * 0.9) * 0.18;
      const sw = 0.42 + st * 0.06;
      F.detail(sx, sy, sz, sw, 0.34, sw, '#f4f2ec', 0.08);
    }

    F.light(mx, 5.2, hd + 2.8, 1.0, 0.74, 0.36, 24.0, true, 0, 0.32);
    F.collider(hw + 1.2, hd + 1.8, 0.45);
    return { x: cx, y: baseY, z: cz, hw: hw + 1.4, hd: hd + 2.0, kind: 'kyoto_sake_brewery' };
  }

  // ===========================================================================
  // 4. 京呉服・扇子「唐破風・出桁造り・うだつ付き大商家」 (buildMasterKimonoShop: ~7,500 - 9,500 microBoxes!)
  // ===========================================================================
  function buildMasterKimonoShop(cx, baseY, cz, yaw = 0, sc = 1.0) {
    const F = A.makeFrame(cx, baseY, cz, yaw, sc);
    const faceBox = makeFaceBox(F);
    const hw = 11.8, hd = 8.2, charcoal = '#2b303a';

    // 4A. MULTI-TONE DRESSED ASHLAR STONE PLINTH (3 courses!)
    addMasterAshlarPlinth(F, faceBox, hw, hd, 0.92, 3, 44);

    // 4B. 1F RECESSED MERCHANT FLOOR + NAMAKO-KABE WAINSCOT ON ALL 4 SIDES + LAVISH KIMONO SHOWROOM!
    const y1 = 0.94, h1 = 4.95;
    // Recessed 1F walls (leaving front-right x = +1.4..+10.8 OPEN for glowing Kimono & Fan Gallery!)
    F.detail(0, y1 + h1 * 0.5, -1.5, (hw - 0.24) * 2, h1, hd * 2 - 3.2, OCHRE_WALL, 0, 0, NO_BOTTOM);
    F.detail(-4.6, y1 + h1 * 0.5, hd - 1.6, 13.8, h1, 3.0, OCHRE_WALL, 0, 0, NO_BOTTOM);
    // Lower charcoal + diagonal white mortar NAMAKO-KABE wainscot on Left, Right, Rear & Left-Front (ZERO blank walls!)
    for (let f = 0; f < 4; f++) {
      const span = (f % 2 === 0) ? hw : hd, out = (f % 2 === 0) ? hd : hw;
      if (f !== 0) {
        faceBox(f, 0, y1 + 1.4, out - 0.04, span * 2 - 0.2, 2.7, 0.12, charcoal);
        for (let u = -span + 1.0; u <= span - 1.0; u += 1.45) {
          const ang = f * Math.PI * 0.5, s = Math.sin(ang), c = Math.cos(ang);
          for (const sgn of [-1, 1]) {
            const off = out + (sgn > 0 ? 0.06 : 0.12);
            F.box(u * c + off * s, y1 + 1.4, -u * s + off * c, 0.10, 2.45, 0.05, PLASTER, 0, ang, 0, sgn * Math.PI * 0.25);
          }
        }
        // Projecting Degoshi Bay Lattice Windows (出格子窓) with mini kawara hoods on Sides & Rear!
        faceBox(f, 0, y1 + 3.55, out + 0.34, 6.2, 1.9, 0.68, CEDAR_DARK);
        faceBox(f, 0, y1 + 3.55, out + 0.64, 5.4, 1.5, 0.10, WASHI, 0.28);
        for (let b = -6; b <= 6; b++) faceBox(f, b * 0.42, y1 + 3.55, out + 0.72, 0.08, 1.55, 0.08, CEDAR_WARM);
        faceBox(f, 0, y1 + 4.72, out + 0.48, 7.0, 0.30, 1.15, TILE_DARK);
      }
    }
    // Side exterior details: Wooden Merchant Signboard (木製看板), Stacked Silk Crates (積み木箱) & Bamboo Fence!
    F.detail(-(hw + 0.45), y1 + 3.4, 4.6, 0.16, 2.6, 0.92, CEDAR_DARK);
    F.detail(-(hw + 0.56), y1 + 3.4, 4.6, 0.08, 2.1, 0.68, GOLD_LIGHT, 0.18);
    for (const [cz2, cy2] of [[5.8, 0.55], [7.0, 0.55], [6.4, 1.45]]) {
      F.detail(hw + 0.75, y1 + cy2, cz2, 1.15, 0.88, 1.05, CEDAR_WARM);
      F.detail(hw + 0.75, y1 + cy2, cz2, 1.20, 0.10, 1.10, CEDAR_DARK);
    }
    for (let z = -7.6; z <= 3.6; z += 0.46) F.detail(hw + 0.55, y1 + 1.15, z, 0.12, 2.2, 0.16, '#b89648');

    // 1F CENTER-LEFT ENTRANCE w/ ORNATE CURVED KARAHAFU PORCH (唐破風玄関!) + INDIGO NOREN!
    addFineKumiko(F, -4.6, y1 + 2.35, hd - 0.04, 5.8, 4.1, 0, 0.30, CEDAR_DARK);
    A.buildNoren(F, -4.6, y1 + 3.85, hd + 0.72, 6.0, 1.40, '#1f3660', 5);
    for (const sx of [-7.9, -1.3]) {
      F.detail(sx, y1 + 0.25, hd + 1.05, 0.78, 0.50, 0.78, STONES[0]);
      F.detail(sx, y1 + 2.65, hd + 1.05, 0.44, 4.7, 0.44, CEDAR_DARK);
    }
    // 25-step undulating Karahafu curved arch roof with wave ribs, underside rafters, gilded bargeboard & golden Gegyo!
    const kSegs = 25;
    for (let i = 0; i < kSegs; i++) {
      const u = (i - (kSegs - 1) * 0.5) / ((kSegs - 1) * 0.5);
      const arch = Math.cos(u * Math.PI * 0.5);
      const kx = -4.6 + u * 4.5, ky = y1 + 5.15 + arch * arch * 1.48;
      F.detail(kx, ky, hd + 1.25, 0.42, 0.26, 3.0, i % 2 ? TILE_RIB : TILE_MID);
      F.detail(kx, ky - 0.18, hd + 1.25, 0.12, 0.12, 2.85, CEDAR_WARM); // Underside curved rafter!
      F.detail(kx, ky + 0.14, hd + 2.74, 0.38, 0.22, 0.22, TILE_CAP);
      F.detail(kx, ky - 0.14, hd + 2.76, 0.36, 0.12, 0.12, GOLD_MATTE, 0.18);
      for (let b = 0; b < 4; b++) {
        F.detail(kx, ky + 0.15, hd + 0.1 + b * 0.72, 0.18, 0.12, 0.58, (i + b) % 2 ? TILE_CAP : TILE_RIB);
      }
    }
    F.detail(-4.6, y1 + 6.84, hd + 1.25, 0.54, 0.40, 3.1, TILE_DARK);
    F.detail(-4.6, y1 + 7.20, hd + 2.74, 0.44, 0.52, 0.44, GOLD_LIGHT, 0.24);
    F.detail(-4.6, y1 + 5.82, hd + 2.74, 1.15, 0.85, 0.20, GOLD_MATTE, 0.20); // Golden Gegyo!

    // 1F FRONT-RIGHT PEEK-INSIDE KIMONO, SILK-BOLT & KYOTO FAN SHOWROOM!
    const shZ = hd - 1.5;
    F.detail(5.8, y1 + 2.45, shZ - 1.25, 9.6, 4.5, 0.16, '#f6ead2', 0.22); // Warm cream showroom wall
    F.detail(5.8, y1 + 4.65, shZ, 9.6, 0.14, 2.4, WASHI, 0.30);            // Soft ceiling showcase light
    // Raised Tatami showroom floor platform with brocade borders
    for (let tx = 2.0; tx <= 9.6; tx += 2.5) {
      F.detail(tx, y1 + 0.18, shZ, 2.38, 0.24, 2.6, (Math.round(tx) % 2) ? TATAMI_A : TATAMI_B);
    }
    // 4-Tier Stacked Colorful Silk-Bolt Cubby Shelves (反物の棚 — 28 individual silk bolts!)
    const boltCols = ['#d84238', '#e6789c', '#3c5e96', '#72a868', '#e4b43c', '#8e62b4', '#d87038'];
    for (let tier = 0; tier < 4; tier++) {
      const sy = y1 + 1.05 + tier * 0.82;
      F.detail(5.8, sy, shZ - 0.95, 8.8, 0.10, 0.65, CEDAR_MID);
      for (let i = 0; i < 7; i++) {
        F.detail(1.9 + i * 1.28, sy + 0.24, shZ - 0.95, 1.02, 0.36, 0.50, boltCols[(i + tier * 2) % boltCols.length]);
      }
    }
    // 3 Finely Sculpted 3D Kimonos on wooden iko stands (朱・藤紫・金!) + Warm Floor Andon!
    for (const [kx, col, obi, collar] of [
      [2.8, '#d63834', '#efc64a', '#fff6e4'],
      [5.8, '#8a5eb2', '#e8b642', '#ffe8f0'],
      [8.8, '#e0b036', '#c6322e', '#fff8e2'],
    ]) {
      F.detail(kx, y1 + 3.85, shZ + 0.20, 2.35, 0.10, 0.10, CEDAR_DARK);
      for (const s2 of [-1.05, 1.05]) F.detail(kx + s2, y1 + 2.05, shZ + 0.20, 0.08, 3.6, 0.08, CEDAR_DARK);
      F.detail(kx, y1 + 1.95, shZ + 0.28, 1.22, 2.85, 0.22, col);
      F.detail(kx, y1 + 2.88, shZ + 0.28, 2.18, 1.12, 0.18, col);    // Wide draped kimono sleeves!
      F.detail(kx, y1 + 2.22, shZ + 0.42, 1.28, 0.50, 0.12, obi);    // Brocade obi sash!
      F.detail(kx, y1 + 2.22, shZ + 0.50, 1.32, 0.10, 0.06, '#fff2c8'); // Obijime cord!
      F.detail(kx, y1 + 3.52, shZ + 0.40, 0.54, 0.42, 0.10, collar); // V-collar
    }
    // 3 Fanned-Out Kyoto Folding Fans (京扇子) + 2 Floor Andon Lamps in front of the showcase!
    for (const [fx, fCol] of [[4.3, '#e85872'], [7.3, '#e8b842'], [9.9, '#5688c2']]) {
      for (let k = -2; k <= 2; k++) {
        F.box(fx + k * 0.15, y1 + 0.88 + (2 - Math.abs(k)) * 0.05, hd - 0.18, 0.16, 0.56, 0.06, fCol, 0, 0, 0, -k * 0.28);
      }
    }
    for (const ax of [1.5, 10.4]) {
      F.detail(ax, y1 + 0.85, hd - 0.45, 0.46, 0.92, 0.46, WASHI, 0.30);
      F.detail(ax, y1 + 1.36, hd - 0.45, 0.54, 0.10, 0.54, CEDAR_DARK);
    }
    for (let x = 1.4; x <= 10.6; x += 1.15) F.detail(x, y1 + 2.45, hd + 0.08, 0.08, 4.4, 0.08, CEDAR_DARK);

    // 1F LOWER SKIRT EAVE CANOPY (下屋瓦庇) wrapping Sides & Rear for dramatic multi-tiered merchant silhouette!
    addUltraKawaraRoof(F, y1 + h1 - 0.12, 0, -0.4, hw + 0.1, hd - 0.3, {
      form: 'irimoya', tiers: 3, stepH: 0.28, eaveX: 1.45, eaveZ: 1.20, ribX: 54, ribZ: 38, nBandsX: 4, nBandsZ: 4, upturn: 0.22, onigawara: false,
    });

    // 4C. DASHIGETA-ZUKURI CANTILEVERED 2F (出桁造り: 1Fより前へ+1.1mせり出す2F＋太腕木＆斗組＋両端の「うだつ」!)
    const y2 = y1 + h1 + 0.15, h2 = 4.65;
    const hw2 = hw + 0.35, hd2 = hd + 1.05; // Cantilevered boldly forward & slightly wider!
    // Stout horizontal cantilever beams (腕木) & 3-tier Tokyō brackets wrapping ALL 4 sides of the cantilevered 2F!
    for (let x = -hw; x <= hw + 0.1; x += 1.45) {
      F.detail(x, y2 - 0.18, hd + 0.52, 0.26, 0.28, 1.55, CEDAR_DARK);
      F.detail(x, y2 - 0.42, hd + 0.28, 0.32, 0.20, 0.85, CEDAR_MID);
      F.detail(x, y2 + h2 - 0.16, 0.45 + hd2 + 0.32, 0.24, 0.20, 0.72, CEDAR_MID);
      F.detail(x, y2 + h2 - 0.16, 0.45 - hd2 - 0.32, 0.24, 0.20, 0.72, CEDAR_MID);
    }
    for (let z = 0.45 - hd2; z <= 0.45 + hd2 + 0.1; z += 1.65) {
      for (const sx of [-1, 1]) {
        F.detail(sx * (hw2 + 0.32), y2 + h2 - 0.16, z, 0.72, 0.20, 0.24, CEDAR_MID);
        F.detail(sx * (hw2 + 0.18), y2 + h2 - 0.38, z, 0.42, 0.16, 0.32, CEDAR_WARM);
      }
    }
    F.detail(0, y2 - 0.02, hd + 1.02, hw2 * 2 + 0.2, 0.22, 0.32, CEDAR_DARK); // Heavy front Dashigeta beam!
    // Twin Sculpted UDATSU Firewalls (両端の卯建) rising above the 1F eaves with miniature kawara ribs!
    for (const sx of [-1, 1]) {
      const ux = sx * (hw + 0.32);
      F.detail(ux, y2 + 1.2, hd + 0.55, 0.56, 2.4, 2.6, PLASTER);
      F.detail(ux, y2 + 2.55, hd + 0.55, 1.05, 0.28, 3.1, TILE_DARK);
      F.detail(ux, y2 + 2.85, hd + 0.55, 0.56, 0.28, 2.9, TILE_RIB);
      for (let uz = hd - 0.8; uz <= hd + 1.8; uz += 0.36) {
        F.detail(ux + sx * 0.42, y2 + 2.66, uz, 0.22, 0.14, 0.18, TILE_CAP);
      }
      F.detail(ux, y2 + 3.18, hd + 1.98, 0.42, 0.46, 0.42, GOLD_LIGHT, 0.20); // Udatsu finial!
    }

    // 2F Cantilevered Merchant Hall (4-side detailing: front mushiko/kumiko windows, side marumado & vertical cedar kōshi!)
    F.detail(0, y2 + h2 * 0.5, 0.45, (hw2 - 0.18) * 2, h2, (hd2 - 0.18) * 2, OCHRE_WALL, 0, 0, NO_BOTTOM);
    for (let x = -hw2; x <= hw2 + 0.1; x += hw2 * 0.25) {
      F.detail(x, y2 + h2 * 0.5, 0.45 + hd2 + 0.04, 0.30, h2, 0.22, CEDAR_DARK);
      F.detail(x, y2 + h2 * 0.5, 0.45 - hd2 - 0.04, 0.30, h2, 0.22, CEDAR_DARK);
    }
    for (const wx of [-7.2, 0, 7.2]) addFineKumiko(F, wx, y2 + 2.35, 0.45 + hd2 + 0.04, 4.8, 2.5, 0, 0.30, CEDAR_DARK);
    // Fine vertical Mushiko-mado clay-plaster grilles flanking the front 2F windows!
    for (const mx0 of [-10.8, -3.6, 3.6, 10.8]) {
      for (let dx = -0.8; dx <= 0.81; dx += 0.26) {
        F.detail(mx0 + dx, y2 + 2.35, 0.45 + hd2 + 0.08, 0.09, 2.2, 0.09, CEDAR_WARM);
      }
    }
    // 2F Side & Rear Windows + Vertical Cedar Kōshi Screens (ZERO blank white walls!)
    for (const sx of [-1, 1]) {
      addMarumado(F, faceBox, sx > 0 ? 1 : 3, -0.45, y2 + 2.35, hw2 + 0.04, 1.15, 0.28);
      for (let z = -7.6; z <= 8.4; z += 0.42) {
        if (Math.abs(z - 0.45) < 2.2) continue;
        F.detail(sx * (hw2 + 0.08), y2 + 2.35, z, 0.10, 2.2, 0.10, CEDAR_WARM);
      }
      F.detail(sx * (hw2 + 0.22), y2 + h2 * 0.5, -hd + 0.6, 0.14, h2 + 4.8, 0.14, '#4c6d62'); // Copper rain gutter
    }
    addFineKumiko(F, 0, y2 + 2.35, 0.45 - hd2 - 0.04, 11.4, 2.4, Math.PI, 0.28, CEDAR_DARK);
    for (const rx0 of [-8.8, 8.8]) {
      for (let dx = -2.2; dx <= 2.21; dx += 0.32) {
        F.detail(rx0 + dx, y2 + 2.35, 0.45 - hd2 - 0.08, 0.09, 2.2, 0.09, CEDAR_WARM);
      }
    }

    // 4D. GRAND CURVED HON-GAWARA IRIMOYA ROOF + 2F FRONT CHIDORI-HAFU GABLE!
    const yMainEave = y2 + h2 + 0.08;
    addUltraKawaraRoof(F, yMainEave, 0, 0.45, hw2, hd2, {
      form: 'irimoya', tiers: 9, stepH: 0.48, eaveX: 1.9, eaveZ: 1.8, ribX: 98, ribZ: 58, nBandsX: 15, nBandsZ: 11, upturn: 0.68, onigawara: true, goldCaps: true,
    });
    // Central 2F Roof Chidori-hafu Dormer Gable (千鳥破風) with individual wave tile ribs!
    const dgZ = 0.45 + hd2 * 0.56, dgY = yMainEave + 0.85;
    for (let s = 0; s < 9; s++) {
      const u = s / 8, curW = lerp(4.8, 0.42, u), gy = dgY + s * 0.40;
      F.detail(0, gy, dgZ - 0.15, curW * 2, 0.42, 4.4, s % 2 ? TILE_DARK : TILE_MID, 0, 0, NO_BOTTOM);
      for (const side of [-1, 1]) {
        F.detail(side * curW, gy + 0.10, dgZ + 2.15, 0.36, 0.36, 0.36, TILE_CAP);
        for (let rz = dgZ - 1.8; rz <= dgZ + 1.8; rz += 0.52) {
          F.detail(side * (curW + 0.08), gy + 0.14, rz, 0.16, 0.14, 0.40, (s + Math.round(rz)) % 2 ? TILE_RIB : TILE_MID);
        }
      }
      if (s > 0 && s < 8) F.detail(0, gy, dgZ + 2.00, Math.max(0.4, (curW - 0.42) * 2), 0.38, 0.14, PLASTER);
    }
    F.detail(0, dgY + 3.45, dgZ + 2.15, 0.44, 0.52, 0.44, GOLD_LIGHT, 0.22);
    F.detail(0, dgY + 2.55, dgZ + 2.17, 0.68, 0.78, 0.18, GOLD_MATTE, 0.18);

    F.light(0, 4.8, hd + 3.0, 1.0, 0.74, 0.34, 26.0, true, 0, 0.34);
    F.collider(hw + 1.0, hd + 1.6, 0.45);
    return { x: cx, y: baseY, z: cz, hw: hw + 1.2, hd: hd + 1.8, kind: 'kyoto_kimono_fan_shop' };
  }

  // ===========================================================================
  // 5. 遣水＆二段川床テラス付き「京老舗・川床旅館」 (buildMasterKawadokoInn: 12,000〜16,000 microBoxes!)
  // ===========================================================================
  function buildMasterKawadokoInn(cx, baseY, cz, yaw = 0, sc = 1.0) {
    const F = A.makeFrame(cx, baseY, cz, yaw, sc);
    const faceBox = makeFaceBox(F);
    const hw = 13.0, hd = 9.4;
    const VERM = '#bc2b28';

    // 5A. MULTI-TONE DRESSED ASHLAR STONE PLINTH (3 courses!)
    addMasterAshlarPlinth(F, faceBox, hw, hd, 1.00, 3, 55);
    const y1 = 1.02;

    // 5B. MAIN 2-STORY HISTORIC KYOTO RYOKAN HALL (left-aligned: rx0 = -2.2, rz0 = -0.8, rHW = 9.4, rHD = 8.0)
    //     Leaving right side (x = +7.4..+12.8) open for the Yarimizu Pond Garden, Mini Taiko-bashi Bridge & Maple!
    const rx0 = -2.2, rz0 = -0.8, rHW = 9.4, rHD = 8.0, h1 = 5.2;
    // Recessed 1F walls (leaving center front z = +7.2 OPEN so zooming in reveals the Tatami Grand Hall & Tokonoma!)
    F.detail(rx0, y1 + h1 * 0.5, rz0 - rHD + 0.24, (rHW - 0.14) * 2, h1, 0.44, PLASTER, 0, 0, NO_BOTTOM);
    for (const side of [-1, 1]) {
      F.detail(rx0 + side * (rHW - 0.24), y1 + h1 * 0.5, rz0, 0.44, h1, (rHD - 0.14) * 2, PLASTER, 0, 0, NO_BOTTOM);
      F.detail(rx0 + side * 6.9, y1 + h1 * 0.5, rz0 + rHD - 0.24, 4.8, h1, 0.40, PLASTER, 0, 0, NO_BOTTOM);
    }
    F.detail(rx0, y1 + h1 - 0.72, rz0 + rHD - 0.24, 9.6, 1.35, 0.36, PLASTER, 0, 0, NO_BOTTOM);
    for (let x = rx0 - rHW; x <= rx0 + rHW + 0.1; x += rHW * 0.5) {
      F.detail(x, y1 + h1 * 0.5, rz0 + rHD + 0.04, 0.34, h1, 0.24, CEDAR_DARK);
      F.detail(x, y1 + h1 * 0.5, rz0 - rHD - 0.04, 0.34, h1, 0.24, CEDAR_DARK);
    }

    // PEEK-INSIDE 1F RYOKAN GRAND TATAMI HALL (畳の大広間・床の間・掛け軸・暖かい間接灯り!)
    F.detail(rx0, y1 + h1 - 0.24, rz0 + 1.2, 8.8, 0.14, 4.2, WASHI, 0.28); // Indirect warm ceiling light
    for (let ix = 0; ix < 4; ix++) {
      for (let iz = 0; iz < 3; iz++) {
        const tx = rx0 - 5.4 + ix * 3.6, tz = rz0 - 3.6 + iz * 3.6;
        F.detail(tx, y1 + 0.14, tz, 3.42, 0.16, 3.42, (ix + iz) % 2 ? TATAMI_A : TATAMI_B);
        F.detail(tx, y1 + 0.16, tz + 1.72, 3.56, 0.12, 0.10, TATAMI_RIM);
      }
    }
    // Recessed Tokonoma Alcove w/ Hanging Scroll (掛け軸), Ikebana Flower Vase & Low Lacquer Banquet Table
    F.detail(rx0, y1 + 2.65, rz0 - rHD + 0.56, 2.4, 3.1, 0.10, '#dfd6be');
    F.detail(rx0, y1 + 2.65, rz0 - rHD + 0.64, 1.65, 2.35, 0.06, '#f6f0e2');
    F.detail(rx0, y1 + 2.75, rz0 - rHD + 0.70, 0.85, 1.05, 0.04, '#2d3b32');
    F.detail(rx0, y1 + 1.05, rz0 - rHD + 0.62, 2.5, 0.12, 0.12, CEDAR_DARK);
    F.detail(rx0 + 2.4, y1 + 0.65, rz0 - rHD + 1.15, 0.52, 0.68, 0.52, '#3a464e'); // Bronze ikebana vase
    F.detail(rx0 + 2.4, y1 + 1.25, rz0 - rHD + 1.15, 0.76, 0.54, 0.76, '#e26a88'); // Ikebana blossoms
    F.detail(rx0, y1 + 0.58, rz0 + 1.4, 4.2, 0.44, 1.8, '#361a12'); // Low lacquer hall table
    for (const zx of [-1.4, 0, 1.4]) F.detail(rx0 + zx, y1 + 0.30, rz0 + 2.75, 0.92, 0.14, 0.92, VERM); // Red zabuton!
    // Flanking 1F Front Kumiko Shoji + Open Shoji Door Edges
    for (const side of [-1, 1]) {
      addFineKumiko(F, rx0 + side * 6.9, y1 + 2.5, rz0 + rHD + 0.04, 3.8, 3.2, 0, 0.28, CEDAR_DARK);
      F.detail(rx0 + side * 4.55, y1 + 2.35, rz0 + rHD + 0.08, 0.16, 4.1, 0.16, CEDAR_DARK);
    }
    // 1F 360° SIDE & REAR DETAIL: Left (-X) Projecting Degoshi Bay Window + Right (+X) Garden Shoji + Rear Exterior Staircase!
    F.detail(rx0 - rHW - 0.36, y1 + 2.6, rz0, 0.70, 2.4, 7.6, CEDAR_DARK);
    addFineKumiko(F, rx0 - rHW - 0.72, y1 + 2.6, rz0, 6.8, 1.95, -Math.PI * 0.5, 0.28, CEDAR_DARK);
    F.detail(rx0 - rHW - 0.48, y1 + 4.02, rz0, 1.25, 0.30, 8.4, TILE_DARK);
    addFineKumiko(F, rx0 + rHW + 0.04, y1 + 2.5, rz0 - 0.6, 8.6, 3.0, Math.PI * 0.5, 0.28, CEDAR_DARK);
    addFineKumiko(F, rx0 + 2.4, y1 + 2.5, rz0 - rHD - 0.04, 7.6, 2.6, Math.PI, 0.26, CEDAR_DARK);
    // Exterior Rear Wooden Staircase (室外木階段) climbing from 1F to 2F along rear-left!
    for (let s = 0; s < 12; s++) {
      const sy = y1 + (s + 0.5) * (5.6 / 12);
      const sx = rx0 - 7.8 + s * 0.52;
      F.detail(sx, sy, rz0 - rHD - 0.85, 0.54, 0.18, 1.40, CEDAR_WARM);
      F.detail(sx, sy + 0.72, rz0 - rHD - 1.50, 0.09, 0.84, 0.09, CEDAR_DARK);
    }
    F.detail(rx0 - 4.9, y1 + 3.6, rz0 - rHD - 1.50, 6.4, 0.12, 0.12, CEDAR_MID);

    // Hanging White Paper Lanterns (軒先の白提灯群!) + 1F Lower Skirt Kawara Eave Canopy!
    for (let i = 0; i < 8; i++) {
      const lx = lerp(rx0 - rHW + 1.2, rx0 + rHW - 1.2, i / 7);
      A.buildPaperLantern(F, lx, y1 + h1 - 0.65, rz0 + rHD + 0.92, 0.34, 0.52, '#fff4d4', 0.28);
    }
    addUltraKawaraRoof(F, y1 + h1 + 0.06, rx0, rz0, rHW, rHD, {
      form: 'irimoya', tiers: 4, stepH: 0.24, eaveX: 1.55, eaveZ: 1.50, ribX: 90, ribZ: 64, nBandsX: 8, nBandsZ: 6, upturn: 0.26, onigawara: false,
    });

    // 5C. 2F GRAND RYOKAN UPPER FLOOR: OPEN KORAN, SLATTED SUDARE, UDATSU, SIDE MARUMADO & TOKYŌ BRACKETS!
    const y2 = y1 + h1 + 0.68, h2 = 4.65, rHW2 = rHW - 0.35, rHD2 = rHD - 0.35;
    F.detail(rx0, y2 + h2 * 0.5, rz0, (rHW2 - 0.18) * 2, h2, (rHD2 - 0.18) * 2, PLASTER, 0, 0, NO_BOTTOM);
    for (let x = rx0 - rHW2; x <= rx0 + rHW2 + 0.1; x += rHW2 * 0.25) {
      for (const sz of [-1, 1]) {
        F.detail(x, y2 + h2 * 0.5, rz0 + sz * (rHD2 + 0.04), 0.30, h2, 0.22, CEDAR_DARK);
        // 2-tier Tokyō eave brackets
        F.detail(x, y2 + h2 - 0.38, rz0 + sz * (rHD2 + 0.26), 0.24, 0.18, 0.48, CEDAR_MID);
        F.detail(x, y2 + h2 - 0.16, rz0 + sz * (rHD2 + 0.46), 0.56, 0.16, 0.30, CEDAR_WARM);
      }
    }
    for (const side of [-1, 1]) {
      for (let z = rz0 - rHD2; z <= rz0 + rHD2 + 0.1; z += rHD2 * 0.333) {
        F.detail(rx0 + side * (rHW2 + 0.04), y2 + h2 * 0.5, z, 0.22, h2, 0.30, CEDAR_DARK);
        F.detail(rx0 + side * (rHW2 + 0.26), y2 + h2 - 0.38, z, 0.48, 0.18, 0.24, CEDAR_MID);
        F.detail(rx0 + side * (rHW2 + 0.46), y2 + h2 - 0.16, z, 0.30, 0.16, 0.56, CEDAR_WARM);
      }
      // Copper rain gutters (銅雨樋)
      F.detail(rx0 + side * (rHW2 + 0.24), y1 + h1 + 2.4, rz0 - rHD2 - 0.18, 0.14, h1 + h2, 0.14, '#4c6d62');
    }
    // 2F Front Fine Kumiko Shoji + Slatted Bamboo Sudare + Open Baluster Koran + Corner White Lanterns!
    addFineKumiko(F, rx0, y2 + 2.25, rz0 + rHD2 + 0.04, rHW2 * 1.56, 2.8, 0, 0.30, CEDAR_DARK);
    for (let sx = rx0 - rHW2 * 0.58; sx <= rx0 + rHW2 * 0.58; sx += 3.5) {
      for (let sl = 0; sl < 7; sl++) F.detail(sx, y2 + 2.55 + sl * 0.15, rz0 + rHD2 + 0.24, 3.1, 0.06, 0.07, sl % 2 ? SUDARE : '#b69048');
    }
    // Open-baluster 2F front balcony
    const balZ = rz0 + rHD2 + 1.18;
    for (let i = 0; i < 18; i++) F.detail(lerp(rx0 - rHW2, rx0 + rHW2, i / 17), y2 + 0.08, balZ - 0.55, 0.95, 0.16, 1.18, PLANK_COLS[i % 4]);
    F.detail(rx0, y2 + 0.94, balZ, rHW2 * 2 + 0.5, 0.13, 0.16, CEDAR_MID);
    F.detail(rx0, y2 + 0.52, balZ, rHW2 * 2 + 0.2, 0.08, 0.08, CEDAR_DARK);
    for (let i = 0; i <= 18; i++) F.detail(lerp(rx0 - rHW2, rx0 + rHW2, i / 18), y2 + 0.52, balZ, 0.10, 0.72, 0.10, CEDAR_DARK);
    for (const side of [-1, 1]) {
      A.buildPaperLantern(F, rx0 + side * (rHW2 * 0.88), y2 + 3.15, balZ + 0.10, 0.44, 0.64, '#fff4d4', 0.28);
      // Twin Sculpted Udatsu Firewalls (卯建) flanking the 2F eaves!
      const ux = rx0 + side * (rHW2 + 0.36);
      F.detail(ux, y2 + 1.15, rz0 + rHD2 + 0.45, 0.52, 2.25, 2.35, PLASTER);
      F.detail(ux, y2 + 2.42, rz0 + rHD2 + 0.45, 0.98, 0.26, 2.8, TILE_DARK);
      F.detail(ux, y2 + 2.70, rz0 + rHD2 + 0.45, 0.52, 0.26, 2.6, TILE_RIB);
      F.detail(ux, y2 + 3.02, rz0 + rHD2 + 1.72, 0.38, 0.42, 0.38, GOLD_LIGHT, 0.20);
      // 2F Side Round Marumado Windows (丸窓) + Vertical Cedar Kōshi!
      const sF = A.makeFrame(cx, baseY, cz, yaw, sc);
      const sFaceBox = (face, along, y, out, w, h, d, col, emit = 0) => {
        const ang = face * Math.PI * 0.5, s = Math.sin(ang), c = Math.cos(ang);
        const sx = Math.abs(s) > 0.5 ? d : w, sz = Math.abs(s) > 0.5 ? w : d;
        sF.detail(rx0 + along * c + out * s, y, rz0 - along * s + out * c, sx, h, sz, col, emit);
      };
      addMarumado(sF, sFaceBox, side > 0 ? 1 : 3, 0, y2 + 2.35, rHW2 + 0.04, 1.18, 0.28);
      for (let z = rz0 - rHD2 + 0.8; z <= rz0 + rHD2 - 0.8; z += 0.40) {
        if (Math.abs(z - rz0) < 2.3) continue;
        F.detail(rx0 + side * (rHW2 + 0.08), y2 + 2.35, z, 0.09, 2.1, 0.09, CEDAR_WARM);
      }
    }
    addFineKumiko(F, rx0, y2 + 2.35, rz0 - rHD2 - 0.04, 11.2, 2.4, Math.PI, 0.26, CEDAR_DARK);

    // 5D. DEEP-CURVED HON-GAWARA IRIMOYA MAIN ROOF + FRONT CHIDORI-HAFU GABLE!
    const yMainEave = y2 + h2 + 0.08;
    addUltraKawaraRoof(F, yMainEave, rx0, rz0, rHW2, rHD2, {
      form: 'irimoya', tiers: 12, stepH: 0.42, eaveX: 2.0, eaveZ: 1.9, ribX: 132, ribZ: 92, nBandsX: 24, nBandsZ: 18, upturn: 0.74, onigawara: true, goldCaps: true,
    });
    const dgZ = rz0 + rHD2 * 0.56, dgY = yMainEave + 0.85;
    for (let s = 0; s < 9; s++) {
      const u = s / 8, curW = lerp(4.8, 0.42, u), gy = dgY + s * 0.40;
      F.detail(rx0, gy, dgZ - 0.15, curW * 2, 0.42, 4.4, s % 2 ? TILE_DARK : TILE_MID, 0, 0, NO_BOTTOM);
      for (const side of [-1, 1]) {
        F.detail(rx0 + side * curW, gy + 0.10, dgZ + 2.15, 0.36, 0.36, 0.36, TILE_CAP);
        for (let rz = dgZ - 1.8; rz <= dgZ + 1.8; rz += 0.48) {
          F.detail(rx0 + side * (curW + 0.08), gy + 0.14, rz, 0.15, 0.13, 0.38, (s + Math.round(rz)) % 2 ? TILE_RIB : TILE_MID);
        }
      }
      if (s > 0 && s < 8) F.detail(rx0, gy, dgZ + 2.00, Math.max(0.4, (curW - 0.42) * 2), 0.38, 0.14, PLASTER);
    }
    F.detail(rx0, dgY + 3.45, dgZ + 2.15, 0.44, 0.52, 0.44, GOLD_LIGHT, 0.22);
    F.detail(rx0, dgY + 2.55, dgZ + 2.17, 0.68, 0.78, 0.18, GOLD_MATTE, 0.18);

    // 5E. TWO-TIER PROJECTING WOODEN KAWADOKO TERRACE (二段川床テラス: 抜けた高欄・赤毛氈座敷×3・漆膳・徳利＆杯・ぼんぼり行灯!)
    // Upper Tier (z = +7.4..+10.8, y = 1.66) + Lower Riverside Tier (z = +10.8..+13.4, y = 1.06)
    for (let x = -hw + 1.0; x <= hw - 1.0; x += 3.2) {
      F.detail(x, 0.80, 10.6, 0.32, 1.56, 0.32, CEDAR_DARK);
      F.detail(x, 0.52, 13.1, 0.30, 1.02, 0.30, CEDAR_DARK);
      F.detail(x, 1.44, 9.1, 0.22, 0.20, 3.5, CEDAR_DARK);
      F.detail(x, 0.88, 12.1, 0.22, 0.18, 2.7, CEDAR_DARK);
    }
    const nKdP = 32, kdPW = (hw * 2 + 0.4) / nKdP;
    for (let i = 0; i < nKdP; i++) {
      const px = -(hw + 0.2) + (i + 0.5) * kdPW;
      F.detail(px, 1.60, 9.1, kdPW - 0.05, 0.16, 3.45, PLANK_COLS[i % 4], 0, 0, NO_BOTTOM);
      F.detail(px, 1.02, 12.1, kdPW - 0.05, 0.16, 2.65, PLANK_COLS[(i + 1) % 4], 0, 0, NO_BOTTOM);
    }
    // Connecting wooden steps between Upper & Lower Kawadoko decks
    F.detail(0, 1.32, 10.95, 3.2, 0.16, 0.52, CEDAR_WARM);
    // Open-baluster wooden koran wrapping Lower Kawadoko front & sides!
    addFrontOpenKoran(F, 1.12, hw + 0.1, 13.32, 6.0, CEDAR_MID, CEDAR_DARK, GOLD_MATTE);
    // 3 Crimson Moosen Banquet Mats + Low Lacquer Dining Tables (漆膳) + Sake Tokkuri & Cups + Glowing Bonbori Lanterns!
    for (const [bx, bz, by] of [[-7.8, 9.1, 1.72], [0, 12.0, 1.14], [7.8, 9.1, 1.72]]) {
      F.detail(bx, by, bz, 4.9, 0.10, 2.45, VERM);                          // Crimson moosen mat
      F.detail(bx, by + 0.30, bz, 2.35, 0.12, 1.25, '#3a1c14');            // Low lacquer dining table (膳)
      for (const lx of [-0.95, 0.95]) F.detail(bx + lx, by + 0.14, bz, 0.12, 0.28, 1.05, '#26120c');
      // Sake tokkuri flask, ochoko cups & lacquer soup bowls
      F.detail(bx - 0.52, by + 0.46, bz, 0.24, 0.20, 0.24, '#241410');
      F.detail(bx + 0.48, by + 0.52, bz, 0.14, 0.32, 0.14, '#efe9dc');     // Tokkuri flask!
      F.detail(bx + 0.18, by + 0.42, bz + 0.22, 0.12, 0.10, 0.12, '#f6f2e8');
      F.detail(bx - 0.12, by + 0.42, bz - 0.22, 0.12, 0.10, 0.12, '#f6f2e8');
      // Bonbori standing lantern beside each banquet mat!
      F.detail(bx + 2.15, by + 0.36, bz - 0.85, 0.13, 0.72, 0.13, CEDAR_DARK);
      F.detail(bx + 2.15, by + 0.88, bz - 0.85, 0.42, 0.44, 0.42, WASHI, 0.32);
    }

    // 5F. SIDE YARIMIZU POND GARDEN (遣水・小池) + MINI TAIKO-BASHI BRIDGE + STONE LANTERN + BAMBOO FENCE + CRIMSON MAPLE!
    // Shimmering Yarimizu stream/pond along right side (x = +7.5..+12.4, z = -8.4..+7.0)
    F.detail(10.0, y1 + 0.08, -0.7, 4.6, 0.14, 15.2, '#4c743a', 0, 0, NO_BOTTOM);
    F.detail(9.9, y1 + 0.16, -0.6, 2.7, 0.10, 12.8, '#285a68', 0, 0, NO_BOTTOM); // Shimmering Yarimizu pond water!
    for (let z = -7.0; z <= 5.8; z += 1.4) {
      F.detail(8.35, y1 + 0.28, z, 0.72, 0.38, 0.82, STONES[Math.abs(Math.round(z)) % STONES.length]);
      F.detail(11.45, y1 + 0.28, z + 0.5, 0.72, 0.38, 0.82, STONES[(Math.abs(Math.round(z)) + 2) % STONES.length]);
    }
    // 13-Step Mini Arched Vermilion/Cedar Taiko-bashi Bridge (ミニ太鼓橋) spanning the Yarimizu!
    for (let s = 0; s < 13; s++) {
      const u = (s / 12) * 2 - 1;
      const bx = 9.9 + u * 2.05, by = y1 + 0.38 + (1 - u * u) * 0.92;
      F.detail(bx, by, 1.2, 0.38, 0.14, 1.55, CEDAR_WARM);
      for (const sz of [-0.72, 0.72]) {
        F.detail(bx, by + 0.36, 1.2 + sz, 0.08, 0.58, 0.08, VERM);
        F.detail(bx, by + 0.66, 1.2 + sz, 0.42, 0.10, 0.12, VERM);
      }
    }
    // Yukimi Stone Lantern (石灯籠) + Kenninji Bamboo Fence (竹垣) + 36-Cluster Crimson Maple (紅葉)!
    F.detail(11.2, y1 + 0.65, -4.6, 1.05, 1.05, 1.05, '#7c828c');
    F.detail(11.2, y1 + 1.44, -4.6, 0.62, 0.54, 0.62, WASHI, 0.30);
    F.detail(11.2, y1 + 1.84, -4.6, 1.42, 0.26, 1.42, '#8b909a');
    for (let z = -8.6; z <= 6.8; z += 0.38) F.detail(12.66, y1 + 1.28, z, 0.14, 2.40, 0.16, (Math.round(z * 3) % 2) ? '#c2a052' : '#ae8c42');
    for (let x = 7.4; x <= 12.6; x += 0.38) F.detail(x, y1 + 1.28, -8.66, 0.16, 2.40, 0.14, (Math.round(x * 3) % 2) ? '#c2a052' : '#ae8c42');
    F.detail(10.8, y1 + 1.85, 4.6, 0.36, 3.5, 0.36, CEDAR_DARK);
    const mapCols = ['#c83228', '#df4b32', '#b22420', '#e6643a', '#d43a24'];
    for (let i = 0; i < 36; i++) {
      const a = i * 2.39996, rad = 0.32 + (i % 5) * 0.38, my = 2.85 + (i % 4) * 0.46 + Math.sin(i) * 0.12;
      F.detail(10.8 + Math.cos(a) * rad, y1 + my, 4.6 + Math.sin(a) * rad, 0.74, 0.32, 0.70, mapCols[i % mapCols.length]);
    }

    F.light(0, 5.2, hd + 3.6, 1.0, 0.78, 0.38, 28.0, true, 0, 0.34);
    F.collider(hw + 1.2, hd + 4.8, 0.45);
    return { x: cx, y: baseY, z: cz, hw: hw + 1.4, hd: hd + 5.0, kind: 'kawadoko_kyoto_ryokan' };
  }

  // ===========================================================================
  // 6. 月見亭離れ＆屋形船桟橋付き「水辺の離宮・大料亭コンプレックス」 (buildMasterLakesideRyotei: 14,000〜18,000 microBoxes!)
  // ===========================================================================
  function buildMasterLakesideRyotei(cx, baseY, cz, yaw = 0, sc = 1.0) {
    const F = A.makeFrame(cx, baseY, cz, yaw, sc);
    const faceBox = makeFaceBox(F);
    const hw = 20.5, hd = 13.0;
    const VERM = '#bc2b28';

    // 6A. MULTI-TONE DRESSED ASHLAR QUAY PLINTH (4 courses!) + BROAD GRANITE ENTRANCE STEPS!
    const pH = 2.45;
    addMasterAshlarPlinth(F, faceBox, hw + 1.2, hd + 1.2, pH, 4, 66);
    for (let s = 0; s < 7; s++) {
      const sy = (s + 0.5) * (pH / 7);
      F.detail(0, sy * 0.5, hd + 3.75 - s * 0.42, 9.6, sy, 0.44, s % 2 ? '#9ca1ab' : '#898e98', 0, 0, NO_BOTTOM);
    }
    for (const sx of [-1, 1]) {
      F.detail(sx * 5.05, pH * 0.45, hd + 2.35, 0.48, pH * 0.90, 3.2, '#7e838d', 0, 0, NO_BOTTOM);
      F.detail(sx * 5.05, pH * 0.92, hd + 3.85, 0.36, 0.28, 0.36, GOLD_MATTE, 0.16);
    }

    // 6B. 1F GRAND BANQUET HALL + WRAPAROUND ENGAWA & 4-SIDE OPEN KORAN + PEEK-INSIDE TATAMI HALL & GOLD BYOBU!
    const y1 = pH + 0.08, h1 = 6.9, hw1 = hw * 0.89, hd1 = hd * 0.84;
    const engHW = hw1 + 1.85, engHD = hd1 + 1.85;
    // Plank-by-plank wraparound wooden engawa deck
    F.detail(0, y1 + 0.08, 0, engHW * 2, 0.18, engHD * 2, CEDAR_DARK, 0, 0, NO_BOTTOM);
    for (let i = 0; i < 44; i++) {
      const px = -engHW + (i + 0.5) * ((engHW * 2) / 44);
      F.detail(px, y1 + 0.22, 0, ((engHW * 2) / 44) - 0.06, 0.14, engHD * 2 - 0.12, PLANK_COLS[i % PLANK_COLS.length], 0, 0, NO_BOTTOM);
    }
    // 4-sided open-baluster wooden koran (leaving front center stairs & left Tsukimi-tei bridge opening clear!)
    for (let f = 0; f < 4; f++) {
      const span = (f % 2 === 0) ? engHW - 0.08 : engHD - 0.08;
      const out  = (f % 2 === 0) ? engHD - 0.08 : engHW - 0.08;
      const nP = Math.max(12, Math.round((span * 2) / 1.35));
      for (let i = 0; i <= nP; i++) {
        const u = lerp(-span, span, i / nP);
        if (f === 0 && Math.abs(u) < 4.7) continue;
        if (f === 3 && Math.abs(u - 6.5) < 1.8) continue; // Opening for Tsukimi-tei skybridge!
        faceBox(f, u, y1 + 0.72, out, 0.11, 0.78, 0.11, CEDAR_DARK);
      }
      if (f === 0) {
        for (const sx of [-1, 1]) {
          F.detail(sx * 12.3, y1 + 1.12, out, 15.2, 0.14, 0.18, CEDAR_MID);
          F.detail(sx * 12.3, y1 + 0.72, out, 15.0, 0.09, 0.09, CEDAR_DARK);
        }
      } else {
        faceBox(f, 0, y1 + 1.12, out, span * 2 + 0.24, 0.14, 0.18, CEDAR_MID);
        faceBox(f, 0, y1 + 0.72, out, span * 2 - 0.14, 0.09, 0.09, CEDAR_DARK);
      }
    }

    // 1F PEEK-INSIDE GRAND TATAMI BANQUET HALL: Gold Byobu Screen (金屏風), Red Zabuton, Lacquer Tables, Ikebana & Hanging Lanterns!
    const fl1 = y1 + 0.30;
    for (let tx = -12; tx <= 12; tx += 4.0) {
      for (let tz = -6; tz <= 6; tz += 3.2) {
        F.detail(tx, fl1 + 0.06, tz, 3.82, 0.12, 3.02, ((Math.round(tx / 4) + Math.round(tz / 3.2)) % 2) ? TATAMI_A : TATAMI_B);
        F.detail(tx, fl1 + 0.08, tz + 1.54, 3.96, 0.10, 0.10, TATAMI_RIM);
      }
    }
    // Zig-zag 6-panel Glowing Golden Folding Screen (輝く金屏風, tasteful emit = 0.24!)
    for (let k = -2; k <= 2; k++) {
      F.box(k * 2.15, fl1 + 2.05, -5.4 + (k % 2) * 0.30, 2.05, 3.6, 0.14, (k % 2) ? GOLD_LIGHT : GOLD_MATTE, 0.24, (k % 2 ? 0.18 : -0.18));
      F.box(k * 2.15, fl1 + 2.05, -5.4 + (k % 2) * 0.30, 2.12, 3.68, 0.06, '#261810', 0, (k % 2 ? 0.18 : -0.18));
    }
    // 3 Low Lacquer Banquet Tables + Red Zabuton Cushions + Sake Flasks + Sculpted Ikebana Arrangement!
    for (const bx of [-5.8, 0, 5.8]) {
      F.detail(bx, fl1 + 0.56, 1.2, 3.4, 0.46, 1.7, '#3c1e14');
      F.detail(bx - 0.6, fl1 + 0.88, 1.2, 0.28, 0.22, 0.28, '#efe8dc');
      F.detail(bx + 0.6, fl1 + 0.92, 1.2, 0.16, 0.32, 0.16, '#8e2424');
      for (const sz of [-1.45, 1.45]) F.detail(bx, fl1 + 0.18, 1.2 + sz, 1.05, 0.14, 1.05, VERM);
    }
    // Ikebana display on lacquered pedestal in front of the Gold Screen
    F.detail(0, fl1 + 0.45, -3.2, 1.8, 0.72, 1.2, '#2a1610');
    F.detail(0, fl1 + 1.15, -3.2, 0.62, 0.76, 0.62, '#3a464e');
    for (const [fx, fy, fz, fc] of [[0, 1.85, -3.2, '#e86888'], [-0.45, 1.65, -3.0, '#f49cb8'], [0.42, 1.72, -3.3, '#f2c84a'], [0.1, 2.25, -3.2, '#5a8e46']]) {
      F.detail(fx, fl1 + fy, fz, 0.48, 0.42, 0.48, fc);
    }
    for (const lx of [-5.2, 0, 5.2]) A.buildPaperLantern(F, lx, fl1 + 5.15, 0.8, 0.44, 0.66, '#ffd278', 0.30);
    F.detail(0, fl1 + 6.1, -1.5, 9.6, 0.14, 4.4, WASHI, 0.26);

    // 1F Outer Walls (center x = -6.2..+6.2 open!) + White Noren + 21-Step Curved Karahafu Entrance Porch!
    F.detail(0, fl1 + h1 * 0.5, -(hd1 - 0.16), (hw1 - 0.16) * 2, h1, 0.32, PLASTER);
    addFineKumiko(F, 0, fl1 + 3.4, -(hd1 + 0.04), 16.4, 3.8, Math.PI, 0.26, CEDAR_DARK);
    for (const sx of [-1, 1]) {
      F.detail(sx * (hw1 - 0.16), fl1 + h1 * 0.5, 0, 0.32, h1, (hd1 - 0.16) * 2, PLASTER);
      F.detail(sx * 12.2, fl1 + h1 * 0.5, hd1 - 0.16, 11.8, h1, 0.32, PLASTER);
      addFineKumiko(F, sx * 12.2, fl1 + 3.4, hd1 + 0.04, 8.8, 4.2, 0, 0.30, CEDAR_DARK);
      addFineKumiko(F, sx * (hw1 + 0.04), fl1 + 3.4, 0, 12.6, 4.0, sx * Math.PI * 0.5, 0.28, CEDAR_DARK);
    }
    F.detail(0, fl1 + h1 - 1.15, hd1 - 0.16, 12.8, 2.1, 0.28, PLASTER);
    for (let x = -hw1; x <= hw1 + 0.1; x += 4.55) F.detail(x, fl1 + h1 * 0.5, hd1 + 0.06, 0.42, h1, 0.30, CEDAR_DARK);
    A.buildNoren(F, 0, fl1 + 5.15, hd1 + 0.62, 7.8, 1.48, '#f6f2e8', 5); // Crisp white noren!
    // Ornate 21-Step Curved Karahafu Entrance Porch (豪華唐破風玄関!) over the broad entrance stairs!
    for (const sx of [-4.6, 4.6]) F.detail(sx, fl1 + 2.9, hd1 + 2.35, 0.48, 5.8, 0.48, CEDAR_DARK);
    const kSegs = 21;
    for (let i = 0; i < kSegs; i++) {
      const u = (i - (kSegs - 1) * 0.5) / ((kSegs - 1) * 0.5);
      const arch = Math.cos(u * Math.PI * 0.5);
      const kx = u * 5.6, ky = fl1 + 5.85 + arch * arch * 1.85;
      F.detail(kx, ky, hd1 + 1.85, 0.58, 0.28, 3.6, i % 2 ? TILE_RIB : TILE_MID);
      F.detail(kx, ky - 0.20, hd1 + 1.85, 0.14, 0.14, 3.4, CEDAR_WARM);
      F.detail(kx, ky + 0.14, hd1 + 3.65, 0.52, 0.24, 0.24, TILE_CAP);
      F.detail(kx, ky - 0.16, hd1 + 3.67, 0.48, 0.14, 0.14, GOLD_MATTE, 0.18);
    }
    F.detail(0, fl1 + 7.95, hd1 + 1.85, 0.62, 0.46, 3.8, TILE_DARK);
    F.detail(0, fl1 + 8.38, hd1 + 3.65, 0.48, 0.56, 0.48, GOLD_LIGHT, 0.24);
    F.detail(0, fl1 + 6.72, hd1 + 3.65, 1.35, 0.96, 0.22, GOLD_MATTE, 0.20); // Golden Gegyo!

    // 1F 3-Tier Tokyō Brackets (三手先斗組) on ALL 4 SIDES + Sweeping Black-Kawara Skirt Roof + Chidori-hafu Gable!
    const y1Eave = fl1 + h1 + 0.08;
    for (let x = -hw1; x <= hw1 + 0.1; x += 2.28) {
      for (const sz of [-1, 1]) {
        F.detail(x, y1Eave - 0.62, sz * (hd1 + 0.34), 0.28, 0.22, 0.62, CEDAR_DARK);
        F.detail(x, y1Eave - 0.38, sz * (hd1 + 0.64), 0.56, 0.20, 0.54, CEDAR_MID);
        F.detail(x, y1Eave - 0.16, sz * (hd1 + 0.96), 0.88, 0.18, 0.48, CEDAR_WARM);
      }
    }
    for (let z = -hd1; z <= hd1 + 0.1; z += 2.7) {
      for (const sx of [-1, 1]) {
        F.detail(sx * (hw1 + 0.34), y1Eave - 0.62, z, 0.62, 0.22, 0.28, CEDAR_DARK);
        F.detail(sx * (hw1 + 0.64), y1Eave - 0.38, z, 0.54, 0.20, 0.56, CEDAR_MID);
        F.detail(sx * (hw1 + 0.96), y1Eave - 0.16, z, 0.48, 0.18, 0.88, CEDAR_WARM);
      }
    }
    const y1RoofTop = addUltraKawaraRoof(F, y1Eave, 0, 0, hw1, hd1, {
      form: 'irimoya', tiers: 7, stepH: 0.40, eaveX: 3.0, eaveZ: 2.6, ribX: 112, ribZ: 72, nBandsX: 11, nBandsZ: 8, upturn: 0.72, onigawara: false,
    });
    // Projecting Front Chidori-hafu Entrance Gable (正面千鳥破風!) with individual wave tile ribs
    const gZ = hd1 + 1.65, gY = y1Eave + 0.15;
    for (let s = 0; s < 9; s++) {
      const u = s / 8, curW = lerp(6.6, 0.48, u), gy = gY + s * 0.46;
      F.detail(0, gy, gZ - 0.18, curW * 2, 0.48, 5.2, s % 2 ? TILE_DARK : TILE_MID, 0, 0, NO_BOTTOM);
      for (const side of [-1, 1]) {
        F.detail(side * curW, gy + 0.10, gZ + 2.60, 0.42, 0.42, 0.42, TILE_CAP);
        for (let rz = gZ - 2.0; rz <= gZ + 2.0; rz += 0.50) {
          F.detail(side * (curW + 0.10), gy + 0.14, rz, 0.18, 0.14, 0.42, (s + Math.round(rz)) % 2 ? TILE_RIB : TILE_MID);
        }
      }
      if (s > 0 && s < 8) F.detail(0, gy, gZ + 2.46, Math.max(0.4, (curW - 0.48) * 2), 0.44, 0.14, PLASTER);
    }
    F.detail(0, gY + 4.05, gZ + 2.60, 0.52, 0.62, 0.52, GOLD_LIGHT, 0.22);
    F.detail(0, gY + 3.05, gZ + 2.62, 0.82, 0.98, 0.20, GOLD_MATTE, 0.18);

    // 6C. 2F GRAND BANQUET UPPER HALL + WRAPAROUND KORAN + 3-TIER TOKYŌ BRACKETS + DEEP CURVED BLACK-KAWARA IRIMOYA MAIN ROOF!
    const y2 = y1RoofTop - 0.12, h2 = 5.6, hw2 = hw * 0.66, hd2 = hd * 0.58;
    F.detail(0, y2 + h2 * 0.5, -0.4, (hw2 - 0.16) * 2, h2, (hd2 - 0.16) * 2, PLASTER, 0, 0, NO_BOTTOM);
    for (let x = -hw2; x <= hw2 + 0.1; x += 2.7) {
      for (const sz of [-1, 1]) {
        F.detail(x, y2 + h2 * 0.5, -0.4 + sz * (hd2 + 0.04), 0.34, h2, 0.24, CEDAR_DARK);
        F.detail(x, y2 + h2 - 0.46, -0.4 + sz * (hd2 + 0.34), 0.28, 0.20, 0.60, CEDAR_MID);
        F.detail(x, y2 + h2 - 0.18, -0.4 + sz * (hd2 + 0.66), 0.68, 0.18, 0.44, CEDAR_WARM);
      }
    }
    addFineKumiko(F, 0, y2 + 2.75, -0.4 + hd2 + 0.04, hw2 * 1.56, 3.2, 0, 0.30, CEDAR_DARK);
    addFineKumiko(F, 0, y2 + 2.75, -0.4 - hd2 - 0.04, hw2 * 1.50, 3.0, Math.PI, 0.26, CEDAR_DARK);
    for (const sx of [-1, 1]) {
      addMarumado(F, faceBox, sx > 0 ? 1 : 3, 0.4, y2 + 2.8, hw2 + 0.04, 1.35, 0.28);
      addFineKumiko(F, sx * (hw2 + 0.04), y2 + 2.75, -0.4, hd2 * 1.32, 3.0, sx * Math.PI * 0.5, 0.26, CEDAR_DARK);
    }
    addFrontOpenKoran(F, y2 + 0.12, hw2 + 0.25, -0.4 + hd2 + 1.25, 1.30, CEDAR_MID, CEDAR_DARK, GOLD_MATTE);
    addUltraKawaraRoof(F, y2 + h2 + 0.08, 0, -0.4, hw2, hd2, {
      form: 'irimoya', tiers: 12, stepH: 0.48, eaveX: 3.1, eaveZ: 2.9, ribX: 136, ribZ: 88, nBandsX: 22, nBandsZ: 17, upturn: 0.86, onigawara: true, goldCaps: true,
    });

    // 6D. COVERED TIMBER BRIDGE + LAKESIDE TSUKIMI-TEI MOON-VIEWING PAVILION (月見亭離れ: 四方抜けた高欄・反り宝形屋根・吊り灯籠!)
    const tx = -24.2, tz = 6.5, tHW = 3.8, tHD = 3.8;
    // Wooden bridge linking Main Engawa (x = -20.1) to Tsukimi-tei (x = -20.4..-24.2)
    for (let i = 0; i < 6; i++) F.detail(-20.6 - i * 0.42, y1 + 0.22, tz, 0.38, 0.16, 2.8, PLANK_COLS[i % 4]);
    for (const sz of [-1.35, 1.35]) {
      F.detail(-21.6, y1 + 1.05, tz + sz, 2.6, 0.12, 0.14, VERM);
      for (let i = 0; i < 4; i++) F.detail(-20.6 - i * 0.65, y1 + 0.62, tz + sz, 0.10, 0.72, 0.10, CEDAR_DARK);
    }
    // Tsukimi-tei Pilings, Planked Deck, Tatami Mat, 4-Side Open Vermilion Koran & Corner Pillars
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      F.detail(tx + sx * (tHW - 0.4), y1 * 0.5, tz + sz * (tHD - 0.4), 0.42, y1, 0.42, CEDAR_DARK);
      F.detail(tx + sx * (tHW - 0.6), y1 + 2.45, tz + sz * (tHD - 0.6), 0.34, 4.6, 0.34, CEDAR_DARK);
      A.buildPaperLantern(F, tx + sx * (tHW - 0.2), y1 + 3.85, tz + sz * (tHD - 0.2), 0.34, 0.52, '#ffce68', 0.30);
    }
    F.detail(tx, y1 + 0.18, tz, tHW * 2 + 0.4, 0.22, tHD * 2 + 0.4, CEDAR_MID, 0, 0, NO_BOTTOM);
    F.detail(tx, y1 + 0.34, tz, (tHW - 1.0) * 2, 0.14, (tHD - 1.0) * 2, TATAMI_A);
    F.detail(tx, y1 + 0.68, tz, 2.1, 0.44, 1.3, '#361a12'); // Moon-viewing tea table
    for (const s2 of [-1, 1]) {
      F.detail(tx, y1 + 1.08, tz + s2 * tHD, tHW * 2 + 0.3, 0.12, 0.14, VERM);
      F.detail(tx + s2 * tHW, y1 + 1.08, tz, 0.14, 0.12, tHD * 2 + 0.3, VERM);
      for (let i = -4; i <= 4; i++) {
        F.detail(tx + i * 0.86, y1 + 0.68, tz + s2 * tHD, 0.09, 0.72, 0.09, CEDAR_DARK);
        if (s2 > 0 && Math.abs(i) < 2) continue; // Bridge entry side!
        F.detail(tx + s2 * tHW, y1 + 0.68, tz + i * 0.86, 0.09, 0.72, 0.09, CEDAR_DARK);
      }
    }
    addUltraKawaraRoof(F, y1 + 4.78, tx, tz, tHW - 0.4, tHD - 0.4, {
      form: 'hogyo', tiers: 8, stepH: 0.32, eaveX: 1.85, eaveZ: 1.85, ribX: 46, ribZ: 46, nBandsX: 10, nBandsZ: 10, upturn: 0.62,
    });

    // 6E. LAKESIDE WOODEN PIER (木造桟橋) & MOORED ROOFED YAKATABUNE BOAT (屋形船風・暖色提灯付き!)
    const px0 = 14.5, pz0 = hd + 3.6;
    // Steps descending from front-right plinth down to the wooden lakeside pier
    for (let s = 0; s < 5; s++) F.detail(px0, pH - 0.25 - s * 0.36, hd + 1.45 + s * 0.42, 3.2, 0.24, 0.46, CEDAR_WARM);
    // Planked Wooden Pier projecting out to z = hd + 8.6
    for (let i = 0; i < 12; i++) F.detail(px0, 0.68, pz0 + i * 0.44, 3.4, 0.16, 0.38, PLANK_COLS[i % 4]);
    for (const sx of [-1.5, 1.5]) for (const pz of [pz0 + 0.6, pz0 + 2.6, pz0 + 4.6]) {
      F.detail(px0 + sx, 0.45, pz, 0.26, 1.45, 0.26, CEDAR_DARK);
    }
    // Sculpted Moored Yakatabune Pleasure Boat (屋根付き和舟・屋形船) floating beside the pier at (bx = 21.0, bz = pz0 + 3.0)!
    const bx = 20.6, bz = pz0 + 3.0, by = 0.42;
    // Tapered curved cedar hull (船体)
    for (let k = 0; k < 11; k++) {
      const u = (k / 10) * 2 - 1;
      const bw = 2.65 * (1 - 0.58 * u * u), curY = by + u * u * 0.42;
      F.detail(bx + u * 4.4, curY, bz, 0.92, 0.56, bw, k % 2 ? CEDAR_DARK : CEDAR_MID);
      if (Math.abs(u) < 0.72) F.detail(bx + u * 4.4, curY + 0.32, bz, 0.88, 0.10, bw - 0.32, TATAMI_B);
    }
    // Cabin posts + pitched wooden/bark canopy roof + 6 glowing warm lanterns (暖色提灯) + stern sculling oar (櫓)!
    for (const sx of [-2.4, -0.8, 0.8, 2.4]) for (const sz of [-1.05, 1.05]) {
      F.detail(bx + sx, by + 1.25, bz + sz, 0.12, 1.75, 0.12, CEDAR_DARK);
    }
    for (let s = 0; s < 4; s++) {
      const curD = lerp(2.8, 0.45, s / 3);
      F.detail(bx, by + 2.15 + s * 0.22, bz, 5.8, 0.24, curD, s % 2 ? '#5a3d24' : '#6c4a2c');
    }
    for (const lx of [-2.0, 0, 2.0]) for (const sz of [-1.32, 1.32]) {
      A.buildPaperLantern(F, bx + lx, by + 1.78, bz + sz, 0.24, 0.36, '#ffbe52', 0.30);
    }
    F.box(bx - 5.2, by + 0.65, bz + 0.25, 0.12, 0.12, 3.6, CEDAR_WARM, 0, 0.35, 0.28); // Sculling oar (櫓)!

    for (const lx of [-17.5, -5.5, 5.5, 17.5]) A.buildPaperLantern(F, lx, y1Eave - 1.1, hd + 1.9, 0.50, 0.74, '#ffbe52', 0.28);
    F.light(0, 8.0, hd + 4.0, 1.0, 0.74, 0.34, 34.0, true, 0, 0.36);
    F.collider(hw + 1.8, hd + 2.2, 0.5);
    return { x: cx, y: baseY, z: cz, hw: hw + 2.2, hd: hd + 2.4, kind: 'waterside_grand_ryotei' };
  }

  // ===========================================================================
  // 7. 数寄屋茶室・枯山水庵 (buildMasterSukiyaTeaHouse: 7,000〜10,000 microBoxes!)
  // ===========================================================================
  function buildMasterSukiyaTeaHouse(cx, baseY, cz, yaw = 0, sc = 1.0) {
    const F = A.makeFrame(cx, baseY, cz, yaw, sc);
    const faceBox = makeFaceBox(F);
    const hw = 10.8, hd = 8.4;
    const YAKISUGI = '#261c16', JURAKU = '#cbb996', BAM_A = '#c4a454', BAM_B = '#ae8e44';

    // 7A. MOSSY ASHLAR GARDEN PLINTH (3 courses!)
    addMasterAshlarPlinth(F, faceBox, hw, hd, 0.86, 3, 77);
    const y1 = 0.88;

    // 7B. ENCLOSED KARESANSUI DRY GARDEN & ROJI MOSS GARDEN (枯山水白砂波紋・苔庭・四ツ目垣・景石・つくばい＆ししおどし・雪見灯籠・小もみじ!)
    // Deep mossy Roji garden ground covering full lot
    for (let gx = -9.8; gx <= 9.8; gx += 2.4) {
      for (let gz = -7.4; gz <= 7.4; gz += 2.4) {
        const mc = ((Math.round(gx) + Math.round(gz)) % 3 === 0) ? '#4b7238' : ((Math.round(gx) % 2) ? '#557f40' : '#406530');
        F.detail(gx, y1 + 0.06, gz, 2.38, 0.14, 2.38, mc, 0, 0, NO_BOTTOM);
      }
    }
    // Karesansui Raked White Gravel Garden (白砂の波紋・枯山水!) on Front-Right & Front (x = -3.4..+9.8, z = +3.2..+7.6)
    F.detail(3.2, y1 + 0.16, 5.4, 13.4, 0.10, 4.5, '#dcd8ce', 0, 0, NO_BOTTOM);
    // Crisp dark timber edging around Karesansui gravel bed
    F.detail(3.2, y1 + 0.22, 3.12, 13.6, 0.18, 0.14, CEDAR_DARK);
    F.detail(3.2, y1 + 0.22, 7.68, 13.6, 0.18, 0.14, CEDAR_DARK);
    F.detail(-3.55, y1 + 0.22, 5.4, 0.14, 0.18, 4.6, CEDAR_DARK);
    F.detail(9.95, y1 + 0.22, 5.4, 0.14, 0.18, 4.6, CEDAR_DARK);
    // Individually sculpted parallel & concentric white sand ripple ridges (白砂の波紋)!
    for (let r = 0; r < 20; r++) {
      const rz = 3.30 + r * 0.22;
      for (let rx = -2.8; rx <= 9.2; rx += 1.2) {
        F.detail(rx, y1 + 0.24, rz, 1.12, 0.06, 0.09, (r + Math.round(rx)) % 2 ? '#f2eee4' : '#e6e1d6');
      }
    }
    // 3 Mossy Sculpted Karesansui Boulders (苔むした景石) w/ concentric gravel ripples!
    for (const [bx, bz, bw, bh, bd] of [[1.4, 5.4, 1.55, 1.15, 1.35], [5.8, 5.9, 1.25, 0.85, 1.10], [7.2, 4.6, 0.95, 0.65, 0.90]]) {
      F.detail(bx, y1 + 0.18 + bh * 0.45, bz, bw, bh, bd, '#68706c');
      F.detail(bx + 0.18, y1 + 0.18 + bh * 0.72, bz - 0.12, bw * 0.72, bh * 0.45, bd * 0.68, '#546b46');
      for (let k = 0; k < 10; k++) {
        const a = (k / 10) * Math.PI * 2;
        F.detail(bx + Math.cos(a) * (bw * 0.78), y1 + 0.25, bz + Math.sin(a) * (bd * 0.78), 0.28, 0.06, 0.28, '#f4f0e8');
      }
    }

    // Delicate Perimeter Yotsume-gaki Bamboo Fence (四ツ目垣: 縦横の竹桟＋黒い縄結び目!)
    for (let f = 0; f < 4; f++) {
      const span = (f % 2 === 0) ? hw - 0.25 : hd - 0.25;
      const out  = (f % 2 === 0) ? hd - 0.25 : hw - 0.25;
      // Vertical bamboo stakes
      for (let u = -span; u <= span + 0.05; u += 0.78) {
        if (f === 0 && u > -7.2 && u < -3.6) continue; // Open Roji garden gate!
        faceBox(f, u, y1 + 1.18, out, 0.10, 2.20, 0.10, (Math.round(u * 2) % 2) ? BAM_A : BAM_B);
      }
      // 3 Horizontal split-bamboo rails + black hemp knot accents
      for (const ry of [0.55, 1.25, 1.95]) {
        if (f === 0) {
          faceBox(0, -8.85, y1 + ry, out + 0.05, 3.2, 0.09, 0.08, BAM_B);
          faceBox(0,  3.40, y1 + ry, out + 0.05, 14.0, 0.09, 0.08, BAM_B);
        } else {
          faceBox(f, 0, y1 + ry, out + 0.05, span * 2, 0.09, 0.08, BAM_B);
        }
      }
    }
    // Roji Garden Stepping Stones (飛び石) + Tsukubai & Shishi-odoshi (つくばい＆ししおどし) + Yukimi Stone Lantern + Mini Crimson Maple!
    for (const [sx, sz] of [[-5.4, 7.6], [-5.8, 5.9], [-4.9, 4.3], [-4.2, 2.7], [-2.6, 1.8]]) {
      F.detail(sx, y1 + 0.22, sz, 1.18, 0.18, 0.92, '#9297a0', 0, 0, NO_BOTTOM);
    }
    // Tsukubai water basin & bamboo shishi-odoshi at (-7.8, +3.6)
    F.detail(-7.8, y1 + 0.46, 3.6, 1.35, 0.82, 1.35, '#767c86');
    F.detail(-7.8, y1 + 0.90, 3.6, 0.88, 0.08, 0.88, '#387686');
    F.detail(-8.8, y1 + 1.05, 3.6, 0.14, 1.45, 0.14, '#7a8e46');
    F.detail(-8.3, y1 + 1.52, 3.6, 1.10, 0.11, 0.11, '#98ac58'); // Spout
    F.box(-8.0, y1 + 1.08, 2.9, 0.12, 0.12, 0.95, '#a8bc62', 0, 0, 0.28); // Tilting Shishi-odoshi bamboo rocker!
    // Yukimi-doro Stone Lantern (雪見灯籠)
    F.detail(-8.2, y1 + 0.65, 6.4, 1.05, 1.05, 1.05, '#7c828c');
    F.detail(-8.2, y1 + 1.44, 6.4, 0.62, 0.54, 0.62, WASHI, 0.30);
    F.detail(-8.2, y1 + 1.84, 6.4, 1.42, 0.26, 1.42, '#8b909a');
    // Sculpted Crimson Mini Japanese Maple (赤い小もみじ — 40 micro-voxel foliage dots!)
    F.detail(-8.2, y1 + 1.65, -2.8, 0.34, 3.2, 0.34, CEDAR_DARK);
    const mapCols = ['#c83228', '#df4b32', '#b22420', '#e6643a', '#d43a24'];
    for (let i = 0; i < 40; i++) {
      const a = i * 2.39996, rad = 0.28 + (i % 6) * 0.34, my = 2.45 + (i % 5) * 0.38 + Math.sin(i) * 0.12;
      F.detail(-8.2 + Math.cos(a) * rad, y1 + my, -2.8 + Math.sin(a) * rad, 0.64, 0.28, 0.60, mapCols[i % mapCols.length]);
    }

    // 7C. SUKIYA TEA HOUSE PAVILION (tx0 = +1.8, tz0 = -1.8, tHW = 6.2, tHD = 4.4)
    const tx0 = 1.8, tz0 = -1.8, tHW = 6.2, tHD = 4.4, tH = 4.35;
    // Cedar Engawa veranda (縁側) wrapping front & left + stepping shoe-stone (沓脱石)
    for (let i = 0; i < 16; i++) F.detail(tx0 - tHW + (i + 0.5) * (tHW * 2 / 16), y1 + 0.42, tz0 + tHD + 0.58, 0.72, 0.16, 1.18, PLANK_COLS[i % 4]);
    F.detail(tx0 - 3.6, y1 + 0.26, tz0 + tHD + 1.48, 1.45, 0.30, 0.85, '#8b909a'); // Kutsunugi-ishi!

    // PEEK-INSIDE TEA ROOM INTERIOR: Tatami, Sunken Hearth (炉) + Iron Chagama Kettle w/ Steam + Tokonoma Scroll (掛け軸)!
    const fl = y1 + 0.50;
    for (let ix = 0; ix < 3; ix++) {
      for (let iz = 0; iz < 2; iz++) {
        F.detail(tx0 - 3.6 + ix * 3.6, fl + 0.06, tz0 - 1.6 + iz * 3.2, 3.44, 0.12, 3.04, (ix + iz) % 2 ? TATAMI_A : TATAMI_B);
      }
    }
    F.detail(tx0, fl + tH - 0.28, tz0, 5.8, 0.14, 3.2, WASHI, 0.26); // Soft warm tea-room indirect glow
    // Sunken Hearth (炉) + Iron Chagama Kettle (茶釜) + delicate rising white steam dots!
    F.detail(tx0 - 0.4, fl + 0.26, tz0 + 0.3, 1.35, 0.32, 1.35, '#3a3430');
    F.detail(tx0 - 0.4, fl + 0.68, tz0 + 0.3, 0.86, 0.62, 0.86, '#201e1c');
    F.detail(tx0 - 0.4, fl + 1.04, tz0 + 0.3, 0.48, 0.12, 0.48, '#7a5c3a');
    for (let st = 0; st < 5; st++) {
      F.detail(tx0 - 0.4 + Math.sin(st * 1.4) * 0.12, fl + 1.38 + st * 0.32, tz0 + 0.3, 0.18 + st * 0.03, 0.16, 0.18 + st * 0.03, '#f4f0e8', 0.08);
    }
    // Recessed Tokonoma Alcove w/ Hanging Scroll (掛け軸) & Single-Stem Ikebana on back wall!
    F.detail(tx0 + 2.4, fl + 2.05, tz0 - tHD + 0.48, 2.0, 2.75, 0.10, '#dfd6be');
    F.detail(tx0 + 2.4, fl + 2.05, tz0 - tHD + 0.56, 1.35, 2.05, 0.06, '#f6f0e2');
    F.detail(tx0 + 2.4, fl + 2.15, tz0 - tHD + 0.62, 0.65, 0.90, 0.04, '#2d3b32');
    F.detail(tx0 + 4.0, fl + 0.45, tz0 - tHD + 0.95, 0.42, 0.54, 0.42, '#3a464e');
    F.detail(tx0 + 4.0, fl + 0.95, tz0 - tHD + 0.95, 0.52, 0.44, 0.52, '#e87898');

    // Outer Walls: Yakisugi Charred-Cedar Plank Wainscot (焼杉板の腰壁) + Upper Earthen Juraku Plaster (土壁)!
    // Leave Front-Center open (x = tx0 - 1.2..tx0 + 3.2) so interior is visible!
    F.detail(tx0, fl + tH * 0.5, tz0 - tHD + 0.22, (tHW - 0.14) * 2, tH, 0.38, JURAKU, 0, 0, NO_BOTTOM);
    for (const sx of [-1, 1]) {
      F.detail(tx0 + sx * (tHW - 0.22), fl + tH * 0.5, tz0, 0.38, tH, (tHD - 0.14) * 2, JURAKU, 0, 0, NO_BOTTOM);
    }
    F.detail(tx0 - 3.7, fl + tH * 0.5, tz0 + tHD - 0.22, 4.8, tH, 0.36, JURAKU, 0, 0, NO_BOTTOM);
    F.detail(tx0 + 4.7, fl + tH * 0.5, tz0 + tHD - 0.22, 2.8, tH, 0.36, JURAKU, 0, 0, NO_BOTTOM);
    F.detail(tx0 + 1.0, fl + tH - 0.58, tz0 + tHD - 0.22, 4.6, 1.12, 0.34, JURAKU, 0, 0, NO_BOTTOM);
    // Individual vertical Yakisugi charred-cedar wainscot planks wrapping Left, Right, Rear & Front-Left!
    for (let z = tz0 - tHD + 0.3; z <= tz0 + tHD - 0.3; z += 0.34) {
      for (const sx of [-1, 1]) F.detail(tx0 + sx * (tHW + 0.04), fl + 0.72, z, 0.09, 1.40, 0.28, YAKISUGI);
    }
    for (let x = tx0 - tHW + 0.3; x <= tx0 + tHW - 0.3; x += 0.34) {
      F.detail(x, fl + 0.72, tz0 - tHD - 0.04, 0.28, 1.40, 0.09, YAKISUGI);
    }
    // Low Nijiriguchi Crawling Entrance (にじり口) on Front-Left!
    F.detail(tx0 - 3.6, fl + 0.92, tz0 + tHD + 0.06, 1.55, 1.72, 0.16, CEDAR_DARK);
    for (let dx = -0.6; dx <= 0.61; dx += 0.30) F.detail(tx0 - 3.6 + dx, fl + 0.92, tz0 + tHD + 0.15, 0.08, 1.55, 0.06, CEDAR_WARM);
    // Iconic Round Marumado Windows (丸窓・円窓) w/ Delicate Bamboo Lattice on Front-Left & Right (+X) + Rear/Left Shoji!
    const tF = A.makeFrame(cx, baseY, cz, yaw, sc);
    const tFaceBox = (face, along, y, out, w, h, d, col, emit = 0) => {
      const ang = face * Math.PI * 0.5, s = Math.sin(ang), c = Math.cos(ang);
      const sx = Math.abs(s) > 0.5 ? d : w, sz = Math.abs(s) > 0.5 ? w : d;
      tF.detail(tx0 + along * c + out * s, y, tz0 - along * s + out * c, sx, h, sz, col, emit);
    };
    addMarumado(tF, tFaceBox, 0, -3.6, fl + 2.85, tHD + 0.04, 1.02, 0.28);
    addMarumado(tF, tFaceBox, 1,  0.0, fl + 2.45, tHW + 0.04, 1.28, 0.28);
    addFineKumiko(F, tx0 - tHW - 0.04, fl + 2.45, tz0, 5.4, 2.0, -Math.PI * 0.5, 0.26, CEDAR_DARK);
    addFineKumiko(F, tx0, fl + 2.45, tz0 - tHD - 0.04, 7.6, 2.0, Math.PI, 0.26, CEDAR_DARK);

    // 7D. STEP-LAYERED THATCH / CEDAR-BARK SUKIYA CURVED ROOF (24層茅・杉皮風反り屋根 + 4面竹垂木 + 押縁棟!)
    const trY = fl + tH + 0.06;
    const barkCols = ['#6c5238', '#7a5d40', '#5d4630', '#866848', '#644c34'];
    const rHWt = tHW + 1.85, rHDt = tHD + 1.85;
    // Underside slender bamboo rafters on all 4 eaves
    for (let i = 0; i <= 22; i++) {
      const ux = lerp(-(rHWt - 0.25), rHWt - 0.25, i / 22);
      for (const s2 of [-1, 1]) F.detail(tx0 + ux, trY - 0.06, tz0 + s2 * (tHD + 0.92), 0.10, 0.10, 1.75, BAM_A);
    }
    for (let i = 0; i <= 16; i++) {
      const uz = lerp(-(rHDt - 0.25), rHDt - 0.25, i / 16);
      for (const s2 of [-1, 1]) F.detail(tx0 + s2 * (tHW + 0.92), trY - 0.06, tz0 + uz, 1.75, 0.10, 0.10, BAM_A);
    }
    // 38 finely layered curved cedar-bark / thatch courses with individual overlapping shingle/reed ribs on ALL 4 sides!
    const barkTiers = 38;
    for (let t = 0; t < barkTiers; t++) {
      const u = t / (barkTiers - 1);
      const curve = Math.pow(u, 1.22);
      const cHW = lerp(rHWt, 2.4, curve), cHD = lerp(rHDt, 0.56, Math.pow(u, 1.14));
      const cy = trY + 0.06 + t * 0.125;
      F.detail(tx0, cy, tz0, (cHW - 0.14) * 2, 0.14, (cHD - 0.14) * 2, barkCols[t % 5], 0, 0, NO_BOTTOM);
      const nSegX = Math.max(16, Math.round(cHW * 9.6));
      for (let i = 0; i <= nSegX; i++) {
        const frac = (i / nSegX) * 2 - 1;
        const lift = Math.pow(Math.abs(frac), 2.4) * 0.42 * (1 - u * 0.7);
        const col = barkCols[(t + i) % 5];
        for (const s2 of [-1, 1]) {
          F.detail(tx0 + frac * (cHW - 0.10), cy + 0.03 + lift, tz0 + s2 * (cHD + 0.02), 0.19, 0.12, 0.18, col, 0, 0, NO_BOTTOM);
        }
      }
      const nSegZ = Math.max(10, Math.round(cHD * 9.2));
      for (let i = 0; i <= nSegZ; i++) {
        const frac = (i / nSegZ) * 2 - 1;
        const lift = Math.pow(Math.abs(frac), 2.4) * 0.42 * (1 - u * 0.7);
        const col = barkCols[(t + i + 2) % 5];
        for (const s2 of [-1, 1]) {
          F.detail(tx0 + s2 * (cHW + 0.02), cy + 0.03 + lift, tz0 + frac * (cHD - 0.10), 0.18, 0.12, 0.19, col, 0, 0, NO_BOTTOM);
        }
      }
    }
    // Woven bamboo ridge & cross-poles (押縁・棟押さえ) crowning the Sukiya roof!
    const topY = trY + 0.06 + barkTiers * 0.125;
    F.detail(tx0, topY + 0.16, tz0, 5.4, 0.34, 1.15, '#4c3824');
    for (let k = -5; k <= 5; k++) F.detail(tx0 + k * 0.48, topY + 0.36, tz0, 0.12, 0.16, 1.48, BAM_A);

    F.light(tx0, 3.8, hd + 1.8, 1.0, 0.74, 0.36, 20.0, true, 0, 0.32);
    F.collider(hw + 1.0, hd + 1.0, 0.4);
    return { x: cx, y: baseY, z: cz, hw: hw + 1.2, hd: hd + 1.2, kind: 'sukiya_tea_house' };
  }

  H.MasterMachiya = {
    buildGionOchaya: buildMasterGionOchaya,
    buildWagashiShop: buildMasterWagashiShop,
    buildKyotoBrewery: buildMasterKyotoBrewery,
    buildKimonoShop: buildMasterKimonoShop,
    buildKawadokoInn: buildMasterKawadokoInn,
    buildLakesideRyotei: buildMasterLakesideRyotei,
    buildSukiyaTeaHouse: buildMasterSukiyaTeaHouse,
  };
})();
