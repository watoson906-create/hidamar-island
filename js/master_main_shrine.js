// Master Architectural Innovation v165: Main Island Grand Shinto Shrine Complex (超細密・岬の幻想大社 / 総本山大社殿)
// ~26,000+ ULTRA-FINE MICRO-VOXELS in a Single Monumental Shrine Complex! (Izumo Taisha x Itsukushima Shrine!)
// Innovations:
//   1. 10-course dressed granite stone terrace with twin staircases, carved stone balustrades, grand vermilion
//      Myojin O-Torii gate with golden plaque (扁額), paired sculpted stone Komainu guardian lions (狛犬),
//      vermilion Tamagaki sacred fence (玉垣), & blooming sakura + ancient cedar trees
//   2. Monumental Vermilion & White Haiden/Honden Sanctuary with proud lacquered columns, bronze column bases,
//      ultra-fine Kumiko shoji lattice doors, massive braided straw Shimenawa rope (大注連縄) with 5 white Shide
//      zigzags, ornate curved Kara-hafu front porch gable with golden Gegyo, & wooden Saisen offering box
//   3. 4-tier Mitesaki Tokyō wooden brackets, ultra-dense 0.20-spaced double rafters, 16-course deeply upturned
//      Hon-gawara curved tiled roof with 0.20-spaced tile ribs & individual round eave-end tiles (軒丸瓦),
//      towering gleaming golden Chigi forked finials (千木) & 7 golden Katsuogi ridge logs (鰹木), & 16 lanterns!
(() => {
  'use strict';

  const H = (window.Hidamari = window.Hidamari || {});
  const A = H.Arch;

  const NO_BOTTOM = 63 ^ (1 << 3);

  function buildMasterMainShrine(cx, baseY, cz, yaw = 0, season = 0, spec = {}) {
    const scale = spec.scale || 1.0;
    const F = A.makeFrame(cx, baseY, cz, yaw, scale);
    const isWinter = season === 3;

    // Curated Izumo x Itsukushima Shrine Palette
    const STONES      = ['#767b84', '#898e97', '#6a6f78', '#959aa3', '#7f848d'];
    const VERM        = '#c83020';
    const VERM_DARK   = '#942116';
    const VERM_BRIGHT = '#d83a28';
    const PLASTER     = '#f5efe2';
    const CEDAR_DARK  = '#341f13';
    const CEDAR_MID   = '#54331e';
    const TILE_DARK   = '#262e3a';
    const TILE_MID    = '#354050';
    const TILE_RIB    = '#4c596e';
    const TILE_CAP    = '#6d7b90';
    const SNOW_COL    = '#eef4fc';
    const WASHI_GLOW  = '#ffda80';
    const GOLD_MAIN   = '#e4b22e';
    const GOLD_LIGHT  = '#fae058';
    const GOLD_DARK   = '#9a6e18';
    const STRAW_COLS  = ['#d8bc74', '#c9aa60', '#e2c882'];
    const PINE_LEAFS  = ['#28562e', '#346638', '#204624', '#3d7240'];
    const SAKURA_COLS = ['#f8a8c0', '#fcc4d4', '#f28aa8'];

    const pick = (arr, i) => arr[((Math.abs(Math.floor(i)) % arr.length) + arr.length) % arr.length];

    const faceDetail = (face, along, y, out, w, h, d, col, emit = 0, faces = 63) => {
      const ang = face * Math.PI * 0.5;
      const s = Math.sin(ang), c = Math.cos(ang);
      const lx = along * c + out * s;
      const lz = -along * s + out * c;
      if (face % 2 === 0) {
        F.detail(lx, y, lz, w, h, d, col, emit, 0, faces);
      } else {
        F.detail(lx, y, lz, d, h, w, col, emit, 0, faces);
      }
    };

    // -----------------------------------------------------------------------
    // 1. 10-COURSE DRESSED GRANITE SANCTUARY TERRACE, GRAND STAIRS & STONE RAILINGS!
    // -----------------------------------------------------------------------
    const baseH = 2.6, thw = 8.4, thd = 7.2;
    F.box(0, baseH * 0.5, 0, thw * 1.96, baseH, thd * 1.96, '#6c717a');

    const rows = 10;
    const rh = baseH / rows;
    for (let r = 0; r < rows; r++) {
      for (let face = 0; face < 4; face++) {
        const span = face % 2 === 0 ? thw : thd;
        const out  = face % 2 === 0 ? thd : thw;
        const cnt = Math.floor((span * 2) / 0.36);
        const step = (span * 2) / cnt;
        for (let i = 0; i < cnt; i++) {
          const along = -span + (i + 0.5) * step;
          if (face === 0 && Math.abs(along) < 2.2) continue;
          faceDetail(face, along, (r + 0.5) * rh, out, step * 0.95, rh * 0.93, 0.32, pick(STONES, i * 3 + r * 5 + face), 0, NO_BOTTOM);
        }
      }
    }
    // Overhanging Kazura-ishi stone coping rim
    for (let face = 0; face < 4; face++) {
      const span = face % 2 === 0 ? thw : thd;
      const out  = face % 2 === 0 ? thd : thw;
      faceDetail(face, 0, baseH + 0.08, out + 0.06, span * 2 + 0.34, 0.22, 0.44, '#959aa3', 0, NO_BOTTOM);
    }

    // Grand Front 12-Step Granite Staircase + Carved Stone Balustrades + Vermilion Tamagaki Fence!
    for (let s = 0; s < 12; s++) {
      const t = s / 11;
      F.detail(0, 0.16 + t * (baseH - 0.14), thd + 3.0 - t * 2.9, 4.2, 0.26, 0.38, pick(STONES, s), 0, 0, NO_BOTTOM);
    }
    for (const sx of [-2.25, 2.25]) {
      F.detail(sx, baseH * 0.52, thd + 1.5, 0.36, baseH * 0.96, 3.2, '#868b94');
    }
    // Vermilion Tamagaki Sacred Fence (朱塗り玉垣) along East & West Terrace Sides!
    for (const face of [1, 3]) {
      const span = thd - 0.5;
      faceDetail(face, 0, baseH + 1.35, thw - 0.25, span * 2, 0.16, 0.18, VERM);
      faceDetail(face, 0, baseH + 0.72, thw - 0.25, span * 2, 0.12, 0.14, VERM);
      const slats = 26;
      for (let i = 0; i <= slats; i++) {
        const along = -span + (i / slats) * span * 2;
        faceDetail(face, along, baseH + 0.78, thw - 0.25, 0.11, 1.35, 0.11, VERM_BRIGHT);
      }
      faceDetail(face, 0, baseH + 1.58, thw - 0.25, span * 2 + 0.3, 0.22, 0.62, isWinter ? SNOW_COL : TILE_DARK);
    }

    // --- GRAND VERMILION MYOJIN O-TORII GATE (朱塗り大鳥居) & STONE KOMAINU GUARDIANS! ---
    const tz = thd + 3.4;
    for (const sx of [-2.65, 2.65]) {
      F.detail(sx, 0.45, tz, 0.72, 0.88, 0.72, '#222428'); // black stone base (亀腹)
      F.detail(sx, 3.65, tz, 0.52, 6.20, 0.52, VERM);
    }
    // Lower Nuki tie beam & Curved Upper Kasagi lintel with golden nameplate (扁額)!
    F.detail(0, 5.45, tz, 7.2, 0.38, 0.36, VERM);
    F.detail(0, 6.65, tz, 7.8, 0.46, 0.56, VERM_BRIGHT);
    F.detail(0, 7.02, tz, 8.2, 0.30, 0.68, '#1e2228'); // black kasagi cap
    for (const sx of [-1, 1]) {
      F.detail(sx * 4.2, 7.20, tz, 0.62, 0.34, 0.68, '#1e2228'); // upturned torii wing tips!
    }
    F.detail(0, 6.05, tz + 0.14, 0.82, 1.05, 0.18, CEDAR_DARK);
    F.detail(0, 6.05, tz + 0.24, 0.58, 0.78, 0.06, GOLD_LIGHT, 0.42);
    // Paired Sculpted Stone Komainu Guardian Lions (阿吽の狛犬) flanking the O-Torii!
    for (const sx of [-3.6, 3.6]) {
      F.detail(sx, 0.56, tz + 0.5, 1.05, 1.05, 1.15, STONES[0]);
      F.detail(sx, 1.38, tz + 0.4, 0.68, 0.68, 0.82, STONES[1]);
      F.detail(sx, 1.88, tz + 0.6, 0.62, 0.58, 0.62, STONES[3]);
      F.detail(sx, 1.98, tz + 0.9, 0.46, 0.30, 0.22, STONES[2]); // lion mane/snout
    }

    // -----------------------------------------------------------------------
    // 2. MONUMENTAL VERMILION & WHITE SHRINE SANCTUARY (拝殿・本殿・大注連縄!)
    // -----------------------------------------------------------------------
    const y1 = baseH + 0.20;
    const hw = 6.2, hd = 4.6, h = 4.8;
    // Elevated golden hinoki sanctuary deck + vermilion Koran railings!
    F.box(0, y1 + 0.28, 0, hw * 2 + 1.8, 0.56, hd * 2 + 1.8, CEDAR_MID);
    F.box(0, y1 + 0.56 + h * 0.5, -0.3, hw * 1.96, h, hd * 1.90, PLASTER);

    const wy = y1 + 0.56;
    for (let face = 0; face < 4; face++) {
      const span = face % 2 === 0 ? hw : hd;
      const out  = face % 2 === 0 ? hd : hw;
      // 6 Proud Vermilion Pillars per facade with black bronze bases!
      const pCnt = face % 2 === 0 ? 6 : 5;
      for (let c = 0; c < pCnt; c++) {
        const along = -span + (c / (pCnt - 1)) * span * 2;
        faceDetail(face, along, wy + h * 0.5, out + 0.04, 0.36, h + 0.08, 0.36, VERM);
        faceDetail(face, along, wy + 0.16, out + 0.04, 0.46, 0.28, 0.46, '#202226');
      }
      faceDetail(face, 0, wy + 0.22, out + 0.06, span * 2 + 0.22, 0.26, 0.28, VERM);
      faceDetail(face, 0, wy + h - 0.22, out + 0.06, span * 2 + 0.22, 0.28, 0.30, VERM);

      // Ultra-Fine Glowing Kumiko Shoji Sanctuary Doors & Lattice Windows!
      const dw = span * 0.62, dh = h * 0.68;
      faceDetail(face, 0, wy + dh * 0.5 + 0.18, out + 0.02, dw, dh, 0.10, WASHI_GLOW, face === 0 ? 0.82 : 0.58);
      for (let b = -4; b <= 4; b++) {
        faceDetail(face, b * dw * 0.11, wy + dh * 0.5 + 0.18, out + 0.08, 0.05, dh, 0.07, CEDAR_DARK);
      }
      for (let k = 0; k < 6; k++) {
        faceDetail(face, 0, wy + 0.36 + k * (dh * 0.18), out + 0.08, dw, 0.05, 0.07, CEDAR_DARK);
      }

      // Open-Baluster Vermilion Koran Balcony wrapping the Sanctuary!
      const rOut = out + 0.88, rSpan = span + 0.88;
      faceDetail(face, 0, wy + 0.96, rOut, rSpan * 2 + 0.14, 0.14, 0.16, VERM_BRIGHT);
      const balCnt = Math.max(16, Math.floor((rSpan * 2) / 0.32));
      for (let p = 0; p <= balCnt; p++) {
        const along = -rSpan + (p / balCnt) * rSpan * 2;
        if (face === 0 && Math.abs(along) < 2.2) continue;
        faceDetail(face, along, wy + 0.52, rOut, 0.09, 0.88, 0.09, VERM_BRIGHT);
        if (p === 0 || p === balCnt) faceDetail(face, along, wy + 1.12, rOut, 0.18, 0.18, 0.18, GOLD_LIGHT, 0.36);
      }

      // --- 4-TIER MITESAKI TOKYŌ BRACKETS (三手先斗組) & ULTRA-DENSE DOUBLE RAFTERS! ---
      const bCnt = Math.max(10, Math.floor((span * 2) / 0.54));
      for (let b = 0; b <= bCnt; b++) {
        const along = -span + (b / bCnt) * span * 2;
        faceDetail(face, along, wy + h + 0.14, out + 0.22, 0.22, 0.20, 0.44, VERM_DARK);
        faceDetail(face, along, wy + h + 0.34, out + 0.52, 0.20, 0.20, 0.72, VERM);
        faceDetail(face, along, wy + h + 0.54, out + 0.84, 0.20, 0.20, 0.98, VERM_BRIGHT);
        faceDetail(face, along, wy + h + 0.72, out + 1.16, 0.18, 0.18, 1.22, GOLD_DARK);
      }
      const eaveOut = 2.65;
      const eaveSpan = span + eaveOut;
      const rafCnt = Math.max(26, Math.floor((eaveSpan * 2) / 0.22));
      for (let r = 0; r <= rafCnt; r++) {
        const along = -eaveSpan + (r / rafCnt) * eaveSpan * 2;
        const edgeU = Math.abs(along) / Math.max(0.1, eaveSpan);
        const lift = edgeU > 0.70 ? Math.pow((edgeU - 0.70) / 0.30, 2) * 0.42 : 0;
        faceDetail(face, along, wy + h + 0.84 + lift * 0.5, out + eaveOut * 0.52, 0.08, 0.10, eaveOut * 1.06, CEDAR_MID, 0, NO_BOTTOM);
        if (r % 2 === 0) {
          faceDetail(face, along, wy + h + 1.02 + lift, out + eaveOut + 0.06, 0.15, 0.15, 0.12, TILE_CAP);
        }
      }
    }

    // --- MASSIVE BRAIDED STRAW SHIMENAWA ROPE (出雲式大注連縄) & 5 WHITE SHIDE ZIGZAGS! ---
    const sz = hd + 1.35;
    for (let s = 0; s < 22; s++) {
      const t = s / 21;
      const sx = -3.4 + t * 6.8;
      const sag = Math.sin(t * Math.PI) * 0.55;
      const thick = 0.36 + Math.sin(t * Math.PI) * 0.52;
      F.detail(sx, wy + h - 0.85 - sag, sz, 0.42, thick, thick, pick(STRAW_COLS, s));
    }
    // 5 Crisp White Folded Paper Shide Zigzags (紙垂) hanging from the Great Shimenawa!
    for (let z = 0; z < 5; z++) {
      const zx = -2.4 + z * 1.20;
      for (let seg = 0; seg < 4; seg++) {
        F.detail(zx + (seg % 2 === 0 ? -0.07 : 0.07), wy + h - 1.65 - seg * 0.26, sz + 0.14, 0.24, 0.26, 0.06, '#fcfaf4', 0.28);
      }
    }
    // Ornate Wooden Saisen Offering Box (大賽銭箱) & Front Porch Vermilion Pillars!
    F.detail(0, wy + 0.65, hd + 0.85, 2.65, 1.15, 1.05, CEDAR_MID);
    F.detail(0, wy + 1.24, hd + 0.85, 2.55, 0.10, 0.96, CEDAR_DARK);
    for (const px of [-3.4, 3.4]) {
      F.detail(px, wy + h * 0.5, hd + 1.65, 0.42, h, 0.42, VERM);
      F.detail(px, wy + 0.18, hd + 1.65, 0.52, 0.30, 0.52, '#202226');
    }

    // --- 16-COURSE DEEPLY UPTURNED CURVED HON-GAWARA SHRINE ROOF! ---
    const roofY0 = wy + h + 0.96;
    const eaveOut = 2.65;
    const fullW = hw + eaveOut, fullD = hd + eaveOut;
    const rSteps = 16, rHeight = 4.6;

    for (let k = 0; k < rSteps; k++) {
      const tk = k / (rSteps - 1);
      const ry = roofY0 + Math.pow(tk, 1.32) * rHeight;
      const cw = fullW - tk * (fullW * 0.34);
      const cd = fullD - tk * (fullD * 0.88);
      const slabCol = isWinter && k < rSteps - 1 && k % 2 === 0 ? SNOW_COL : (k % 2 === 0 ? TILE_DARK : TILE_MID);
      F.detail(0, ry, 0, cw * 2, 0.20, cd * 2, slabCol, 0, 0, NO_BOTTOM);

      for (let face = 0; face < 4; face++) {
        const span = face % 2 === 0 ? cw : cd;
        const out  = face % 2 === 0 ? cd : cw;
        const ribCnt = Math.max(12, Math.floor((span * 2) / 0.22));
        for (let i = 0; i <= ribCnt; i++) {
          const along = -span + (i / ribCnt) * span * 2;
          const edgeU = Math.abs(along) / Math.max(0.1, span);
          const lift = edgeU > 0.70 ? Math.pow((edgeU - 0.70) / 0.30, 2) * 0.46 : 0;
          faceDetail(face, along, ry + 0.11 + lift, out - 0.04, 0.10, 0.10, 0.28, isWinter && i % 3 === 0 ? SNOW_COL : TILE_RIB, 0, NO_BOTTOM);
        }
      }
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
        F.detail(sx * (cw + 0.08), ry + 0.18 + (1 - tk) * 0.46, sz * (cd + 0.08), 0.34, 0.22, 0.34, TILE_CAP, 0, 0, NO_BOTTOM);
      }
    }

    // Curved Front Kara-hafu Entrance Porch Gable (唐破風向拝) with Golden Gegyo!
    for (let g = 0; g < 10; g++) {
      const t = g / 9;
      const gw = 7.4 * Math.cos(t * Math.PI * 0.46);
      const gy = roofY0 - 0.25 + g * 0.28;
      F.detail(0, gy, hd + 1.85, gw, 0.30, 1.45, VERM);
      F.detail(-gw * 0.52, gy + 0.12, hd + 2.0, 0.32, 0.24, 1.65, isWinter ? SNOW_COL : TILE_DARK);
      F.detail( gw * 0.52, gy + 0.12, hd + 2.0, 0.32, 0.24, 1.65, isWinter ? SNOW_COL : TILE_DARK);
    }
    F.detail(0, roofY0 + 1.75, hd + 2.65, 1.15, 0.85, 0.18, GOLD_LIGHT, 0.42);

    // --- GRAND SHRINE RIDGE, 7 GOLDEN KATSUOGI LOGS (鰹木) & 4 TOWERING GOLDEN CHIGI (千木)! ---
    const ridgeY = roofY0 + rHeight + 0.38;
    const ridgeLen = hw * 1.85;
    F.detail(0, ridgeY, 0, ridgeLen, 0.68, 0.72, TILE_DARK);
    F.detail(0, ridgeY + 0.42, 0, ridgeLen + 0.3, 0.20, 0.84, TILE_CAP);
    // 7 Gleaming Golden-Capped Katsuogi Cross-Logs along the Main Ridge!
    for (let k = 0; k < 7; k++) {
      const kx = -ridgeLen * 0.38 + (k / 6) * ridgeLen * 0.76;
      F.detail(kx, ridgeY + 0.78, 0, 0.42, 0.42, 2.35, TILE_MID);
      F.detail(kx, ridgeY + 0.78,  1.22, 0.46, 0.46, 0.16, GOLD_LIGHT, 0.44);
      F.detail(kx, ridgeY + 0.78, -1.22, 0.46, 0.46, 0.16, GOLD_LIGHT, 0.44);
    }
    // 4 Towering Crossed Golden Chigi Forked Finials (黄金千木) soaring from Both Ridge Ends!
    for (const sx of [-1, 1]) {
      const cx0 = sx * (ridgeLen * 0.44);
      for (let s = 0; s < 10; s++) {
        const dy = s * 0.32, dz = s * 0.24;
        F.detail(cx0, ridgeY + 0.35 + dy,  dz, 0.28, 0.34, 0.28, s > 6 ? GOLD_LIGHT : GOLD_MAIN, 0.46);
        F.detail(cx0, ridgeY + 0.35 + dy, -dz, 0.28, 0.34, 0.28, s > 6 ? GOLD_LIGHT : GOLD_MAIN, 0.46);
      }
    }

    // 16 Glowing Hanging Bronze Shrine Lanterns (釣灯籠) around All 4 Eaves!
    for (let face = 0; face < 4; face++) {
      const span = face % 2 === 0 ? hw : hd;
      const out  = face % 2 === 0 ? hd : hw;
      for (let l = 0; l < 4; l++) {
        const along = -span * 0.82 + (l / 3) * span * 1.64;
        faceDetail(face, along, wy + h - 0.35, out + 1.45, 0.06, 0.78, 0.06, '#241e1a');
        faceDetail(face, along, wy + h - 0.88, out + 1.45, 0.44, 0.52, 0.44, WASHI_GLOW, 0.96);
        faceDetail(face, along, wy + h - 0.56, out + 1.45, 0.58, 0.12, 0.58, GOLD_MAIN, 0.30);
      }
    }

    // Blooming Sakura & Sacred Cedar Trees flanking the Shrine!
    const buildTree = (tx, tz, isSakura, sc) => {
      F.detail(tx, 1.1 * sc, tz, 0.34 * sc, 2.2 * sc, 0.34 * sc, CEDAR_DARK);
      for (let i = 0; i < 14; i++) {
        const a = (i / 14) * Math.PI * 3.5;
        const r = (0.42 + (i % 3) * 0.38) * sc;
        const y = (1.85 + Math.floor(i / 4) * 0.48) * sc;
        F.detail(tx + Math.cos(a) * r, y, tz + Math.sin(a) * r, 0.74 * sc, 0.38 * sc, 0.74 * sc, pick(isSakura ? SAKURA_COLS : PINE_LEAFS, i), isSakura ? 0.16 : 0);
      }
    };
    buildTree(-5.2, thd + 2.4, true,  1.15);
    buildTree( 5.2, thd + 2.4, true,  1.15);
    buildTree(-9.6, -4.6,      false, 1.35);
    buildTree( 9.6, -4.6,      false, 1.35);

    F.light(0, wy + 3.4, hd + 2.8, 1.0, 0.80, 0.40, 32, false);
    F.light(0, ridgeY + 1.2, 0,    1.0, 0.84, 0.44, 24, true);
    F.collider(thw + 0.5, thd + 1.2, 0.6);

    const doorPt = F.pt(0, 1.6, thd + 4.4);
    A.Scene.enterableBuildings.push({
      name: spec.name || '岬の幻想大社',
      interiorType: 'shrine',
      variant: 'shrine',
      masterInterior: 'snow_copper_shrine',
      twoStory: false,
      seed: spec.seed || 99,
      cx, cy: baseY + 5.0 * scale, cz,
      doorX: doorPt[0], doorY: doorPt[1], doorZ: doorPt[2],
      radius: 9.5 * scale
    });
  }

  H.MasterMainShrine = { build: buildMasterMainShrine };
})();
