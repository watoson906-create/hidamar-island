/* ============================================================================
 * master_main_grand_theater.js — 本島・ひだまり大劇場・花街大料亭（博物館級・16,000+ブロック）
 * 連立式大天守と同等の超高精細マイクロボクセル技法（全段瓦畝・白縁軒丸瓦・反り軒・
 * 二軒垂木・斗組・唐破風・千鳥破風・丸窓・絵看板・芝居太鼓櫓・朱塗り提灯回廊）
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

  function buildGrandTheater(cx, surface, cz, yaw, season, opts) {
    opts = opts || {};
    const F = A.makeFrame(cx, surface, cz, yaw || 0, 1.0);
    const isWinter = season === 3;
    const name = opts.name || 'ひだまり大劇場・花街料亭';

    const STONES     = ['#737882', '#858a94', '#696e78', '#9398a2', '#7c818b', '#616670'];
    const PLASTER    = '#f6f0e4';
    const PLASTER_SH = '#e8dfd0';
    const CEDAR_DARK = '#2a1c14';
    const CEDAR_MID  = '#4a301e';
    const TILE_DARK  = isWinter ? '#dce6f2' : '#1e2534';
    const TILE_MID   = isWinter ? '#e8f0f8' : '#2b3548';
    const TILE_RIB   = isWinter ? '#f4f8fc' : '#404e68';
    const TILE_CAP   = isWinter ? '#ffffff' : '#637390';
    const VERM       = '#c42b20';
    const VERM_HI    = '#e03a2b';
    const GOLD       = '#e8bc38';
    const GOLD_HI    = '#ffe272';
    const WASHI      = '#ffdc86';
    const LANTERN_A  = '#ff7a3c';
    const LANTERN_P  = '#ff9ac6';

    const faceAt = (ox, oz, face, along, y, out, w, h, d, col, emit = 0, faces = NO_BOTTOM) => {
      const ang = face * Math.PI * 0.5;
      const s = Math.sin(ang), c = Math.cos(ang);
      const lx = ox + along * c + out * s;
      const lz = oz - along * s + out * c;
      if (face % 2 === 0) F.detail(lx, y, lz, w, h, d, col, emit, 0, faces);
      else F.detail(lx, y, lz, d, h, w, col, emit, 0, faces);
    };

    // -----------------------------------------------------------------------
    // ULTRA-DENSE CURVED HON-GAWARA ROOF (~2,400–3,500 microBoxes per tier!)
    // -----------------------------------------------------------------------
    const buildUltraRoof = (ox, oz, y0, hw, hd, eaveOut, steps, ridgeH, isTop) => {
      const fullW = hw + eaveOut;
      const fullD = hd + eaveOut;

      // Double-tier wooden rafters (二軒垂木) + white-rimmed round eave-end tiles (軒丸瓦)
      for (let face = 0; face < 4; face++) {
        const span = face % 2 === 0 ? fullW : fullD;
        const out  = face % 2 === 0 ? fullD : fullW;
        const rCnt = Math.max(18, Math.floor((span * 2) / 0.24));
        for (let i = 0; i <= rCnt; i++) {
          const along = -span + (i / rCnt) * span * 2;
          const edgeU = Math.abs(along) / Math.max(0.1, span);
          const lift = edgeU > 0.68 ? Math.pow((edgeU - 0.68) / 0.32, 2) * 0.38 : 0;
          faceAt(ox, oz, face, along, y0 - 0.14 + lift * 0.6, out - eaveOut * 0.42, 0.08, 0.09, eaveOut * 1.05, CEDAR_MID);
          if (i % 2 === 0) {
            faceAt(ox, oz, face, along, y0 + 0.08 + lift, out + 0.05, 0.15, 0.15, 0.11, TILE_CAP, 0, 63);
            faceAt(ox, oz, face, along, y0 + 0.08 + lift, out + 0.10, 0.075, 0.075, 0.04, PLASTER, 0, 63);
          }
        }
      }

      // Stepped curved tile roof courses with ultra-dense individual tile ribs (瓦畝)
      for (let k = 0; k < steps; k++) {
        const t = k / Math.max(1, steps - 1);
        const curveY = y0 + 0.12 + Math.pow(t, 1.32) * ridgeH;
        const cw = fullW - t * (isTop ? fullW * 0.42 : eaveOut * 1.08);
        const cd = fullD - t * (isTop ? fullD * 0.86 : eaveOut * 1.08);
        F.detail(ox, curveY, oz, cw * 2, 0.18, cd * 2, k % 2 === 0 ? TILE_DARK : TILE_MID, 0, 0, NO_BOTTOM);

        for (let face = 0; face < 4; face++) {
          const span = face % 2 === 0 ? cw : cd;
          const out  = face % 2 === 0 ? cd : cw;
          const ribCnt = Math.max(14, Math.floor((span * 2) / 0.26));
          for (let i = 0; i <= ribCnt; i++) {
            const along = -span + (i / ribCnt) * span * 2;
            const edgeU = Math.abs(along) / Math.max(0.1, span);
            const cornerLift = edgeU > 0.68 ? Math.pow((edgeU - 0.68) / 0.32, 2) * 0.44 : 0;
            faceAt(ox, oz, face, along, curveY + 0.10 + cornerLift, out - 0.03, 0.095, 0.095, 0.25, TILE_RIB);
          }
        }
      }

      // Grand Ridge (大棟) + White Plaster Band + Golden Onigawara Finials
      if (isTop) {
        const topY = y0 + ridgeH + 0.28;
        const ridgeW = fullW * 0.58;
        F.detail(ox, topY, oz, ridgeW * 2 + 0.3, 0.28, 0.34, TILE_DARK);
        F.detail(ox, topY + 0.14, oz, ridgeW * 2 + 0.15, 0.10, 0.38, PLASTER);
        F.detail(ox, topY + 0.24, oz, ridgeW * 2 + 0.1, 0.11, 0.20, GOLD_HI, 0.45);
        for (const sx of [-1, 1]) {
          F.detail(ox + sx * (ridgeW + 0.18), topY + 0.34, oz, 0.28, 0.48, 0.36, GOLD_HI, 0.6);
          F.detail(ox + sx * (ridgeW + 0.22), topY + 0.62, oz, 0.18, 0.28, 0.22, GOLD_HI, 0.75);
        }
      }
    };

    // Detailed 7-Bar Renji-Goshi Glowing Shoji Window
    const buildShojiBay = (face, along, y, out, w, h, emitVal = 1.75) => {
      faceAt(0, -0.4, face, along, y, out, w, h, 0.08, WASHI, emitVal, 63);
      faceAt(0, -0.4, face, along, y + h * 0.5, out + 0.04, w + 0.10, 0.09, 0.12, CEDAR_DARK);
      faceAt(0, -0.4, face, along, y - h * 0.5, out + 0.04, w + 0.10, 0.09, 0.12, CEDAR_DARK);
      const cols = Math.max(4, Math.round(w / 0.22));
      for (let i = 0; i <= cols; i++) {
        faceAt(0, -0.4, face, along - w * 0.5 + (w * i) / cols, y, out + 0.04, 0.04, h, 0.08, CEDAR_DARK);
      }
      const rows = Math.max(3, Math.round(h / 0.30));
      for (let j = 1; j < rows; j++) {
        faceAt(0, -0.4, face, along, y - h * 0.5 + (h * j) / rows, out + 0.04, w, 0.036, 0.08, CEDAR_MID);
      }
    };

    // Vermilion Balustrade (朱塗り高欄) + Tokyō Brackets (斗組) + Lantern String
    const buildVermilionGallery = (y, hw, hd, withLanterns, lY) => {
      F.detail(0, y, -0.4, hw * 2, 0.16, hd * 2, CEDAR_DARK);
      for (let face = 0; face < 4; face++) {
        const span = face % 2 === 0 ? hw : hd;
        const out  = face % 2 === 0 ? hd : hw;
        faceAt(0, -0.4, face, 0, y + 0.26, out, span * 2, 0.07, 0.08, VERM);
        faceAt(0, -0.4, face, 0, y + 0.48, out, span * 2 + 0.12, 0.10, 0.11, VERM_HI);
        const pCnt = Math.max(12, Math.floor((span * 2) / 0.36));
        for (let i = 0; i <= pCnt; i++) {
          const al = -span + (i / pCnt) * span * 2;
          faceAt(0, -0.4, face, al, y + 0.28, out, 0.065, 0.44, 0.065, VERM);
          // Stepped Tokyō bracket under deck every 3rd post
          if (i % 3 === 0) {
            faceAt(0, -0.4, face, al, y - 0.14, out - 0.18, 0.18, 0.14, 0.34, VERM);
            faceAt(0, -0.4, face, al, y - 0.28, out - 0.30, 0.14, 0.14, 0.22, GOLD);
          }
        }
        if (withLanterns) {
          const lCnt = Math.max(6, Math.floor((span * 2) / 0.72));
          for (let i = 1; i < lCnt; i++) {
            const al = -span + (i / lCnt) * span * 2;
            const col = i % 2 === 0 ? LANTERN_A : LANTERN_P;
            faceAt(0, -0.4, face, al, lY, out + 0.22, 0.20, 0.28, 0.20, col, 2.5, 63);
            faceAt(0, -0.4, face, al, lY + 0.16, out + 0.22, 0.13, 0.05, 0.13, CEDAR_DARK);
            faceAt(0, -0.4, face, al, lY - 0.16, out + 0.22, 0.13, 0.05, 0.13, CEDAR_DARK);
          }
        }
      }
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
        F.detail(sx * hw, y + 0.62, -0.4 + sz * hd, 0.14, 0.20, 0.14, GOLD_HI, 0.55);
      }
    };

    // -----------------------------------------------------------------------
    // 1. 14-COURSE CURVED BATTERED GRANITE ISHIGAKI PODIUM (~1,800 blocks)
    // -----------------------------------------------------------------------
    const podH = 2.15;
    const podHW = 8.9, podHD = 4.75;
    F.box(0, podH * 0.5, -0.2, podHW * 2 - 0.3, podH, podHD * 2 - 0.3, '#636872');
    const courses = 14;
    const cH = podH / courses;
    for (let c = 0; c < courses; c++) {
      const t = c / (courses - 1);
      const batter = Math.pow(1 - t, 1.5) * 0.42;
      const hw = podHW + batter;
      const hd = podHD + batter;
      const cy = c * cH + cH * 0.5;
      const off = (c % 2) * 0.22;
      for (let face = 0; face < 4; face++) {
        const span = face % 2 === 0 ? hw : hd;
        const out  = face % 2 === 0 ? hd : hw;
        for (let al = -span + 0.22; al <= span - 0.22; al += 0.42) {
          const jal = al + off * 0.5;
          if (Math.abs(jal) > span - 0.12) continue;
          if (face === 0 && Math.abs(jal) < 1.65) continue; // Grand front stairway opening
          faceAt(0, -0.2, face, jal, cy, out, 0.39, cH * 0.92, 0.20, pick(STONES, c, al, face));
        }
      }
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
        F.detail(sx * hw, cy, -0.2 + sz * hd, 0.34, cH * 0.94, 0.34, '#9297a2');
      }
    }
    F.box(0, podH + 0.08, -0.2, podHW * 2 + 0.25, 0.16, podHD * 2 + 0.25, '#a8a296');
    // 10-step Grand Granite Front Stairway with Stone Balustrades
    for (let s = 0; s < 10; s++) {
      const sy = (s + 0.5) * (podH / 10);
      const sz = -0.2 + podHD + 1.35 - s * 0.14;
      F.detail(0, sy, sz, 3.2, podH / 10 + 0.04, 0.18, s % 2 === 0 ? '#9c968a' : '#8d877c');
      for (const side of [-1, 1]) F.detail(side * 1.72, sy + 0.18, sz, 0.22, 0.38, 0.22, '#767b84');
    }

    // -----------------------------------------------------------------------
    // 2. FIRST FLOOR: GRAND THEATER FOYER + KARA-HAFU + 4 KABUKI PLAYBILLS
    // -----------------------------------------------------------------------
    const y1 = podH + 0.16;
    const h1 = 3.25, w1 = 7.9, d1 = 3.65;
    F.box(0, y1 + h1 * 0.5, -0.4, w1 * 2, h1, d1 * 2, PLASTER);
    // Heavy black-lacquer timber colonnade & lintel beams
    for (let face = 0; face < 4; face++) {
      const span = face % 2 === 0 ? w1 : d1;
      const out  = face % 2 === 0 ? d1 : w1;
      faceAt(0, -0.4, face, 0, y1 + h1 - 0.14, out + 0.05, span * 2 + 0.2, 0.24, 0.18, CEDAR_DARK);
      faceAt(0, -0.4, face, 0, y1 + 0.16, out + 0.05, span * 2 + 0.2, 0.26, 0.18, CEDAR_DARK);
      for (let al = -span; al <= span + 0.01; al += 1.32) {
        faceAt(0, -0.4, face, al, y1 + h1 * 0.5, out + 0.04, 0.18, h1, 0.18, CEDAR_DARK);
      }
    }
    buildShojiBay(0, 0, y1 + 1.35, d1 + 0.04, 2.8, 2.3, 1.95);
    buildShojiBay(0, -5.8, y1 + 1.55, d1 + 0.04, 2.6, 1.8, 1.65);
    buildShojiBay(0, 5.8, y1 + 1.55, d1 + 0.04, 2.6, 1.8, 1.65);
    buildShojiBay(2, 0, y1 + 1.55, d1 + 0.04, 11.4, 1.75, 1.35);
    buildShojiBay(1, 0, y1 + 1.55, w1 + 0.04, 4.8, 1.75, 1.55);
    buildShojiBay(3, 0, y1 + 1.55, w1 + 0.04, 4.8, 1.75, 1.55);

    // 4 Illuminated Colorful Kabuki Playbill Murals (絵看板) flanking entrance
    const muralCols = ['#d93228', '#2a5ca8', '#e6a628', '#2f8a5c'];
    for (let i = 0; i < 4; i++) {
      const mx = i < 2 ? -4.1 + i * 1.45 : 2.65 + (i - 2) * 1.45;
      F.detail(mx, y1 + 1.75, -0.4 + d1 + 0.14, 1.18, 1.65, 0.10, muralCols[i], 0.65);
      F.detail(mx, y1 + 1.75, -0.4 + d1 + 0.20, 0.68, 0.96, 0.06, '#ffe89c', 0.95);
      F.detail(mx, y1 + 2.62, -0.4 + d1 + 0.16, 1.28, 0.12, 0.16, GOLD);
    }

    // Monumental Curved Golden Kara-Hafu Grand Portico (唐破風大玄関)
    const kz = -0.4 + d1 + 0.95;
    for (const px of [-1.75, 1.75]) {
      F.detail(px, y1 + 1.45, kz + 0.35, 0.28, 2.9, 0.28, VERM);
      F.detail(px, y1 + 0.22, kz + 0.35, 0.42, 0.38, 0.42, '#5a5e66');
      F.detail(px, y1 + 2.05, kz + 0.62, 0.28, 0.38, 0.28, LANTERN_A, 2.6);
    }
    for (let n = 0; n < 5; n++) {
      F.detail(-1.10 + n * 0.55, y1 + 2.38, kz - 0.05, 0.46, 0.72, 0.06, '#9c1c26');
    }
    for (let k = -10; k <= 10; k++) {
      const u = k / 10;
      const archY = y1 + 3.05 + (1 - u * u) * 0.72;
      F.detail(u * 2.45, archY, kz, 0.26, 0.16, 1.85, TILE_DARK);
      F.detail(u * 2.45, archY + 0.10, kz + 0.90, 0.22, 0.10, 0.12, GOLD_HI, 0.55);
    }
    F.detail(0, y1 + 3.45, kz + 0.88, 0.55, 0.38, 0.14, GOLD_HI, 0.75);

    // 1F Ultra-Dense Curved Roof (10 courses)
    buildUltraRoof(0, -0.4, y1 + h1 + 0.04, w1, d1, 1.15, 10, 1.35, false);

    // -----------------------------------------------------------------------
    // 3. SECOND FLOOR: HANAMACHI VERMILION GALLERY + GLOWING MOON WINDOWS
    // -----------------------------------------------------------------------
    const y2 = y1 + h1 + 0.88;
    const h2 = 2.95, w2 = 6.95, d2 = 3.15;
    buildVermilionGallery(y2, w2 + 0.72, d2 + 0.68, true, y2 + h2 - 0.18);
    F.box(0, y2 + h2 * 0.5, -0.4, w2 * 2, h2, d2 * 2, PLASTER_SH);
    buildShojiBay(0, 0, y2 + 1.48, d2 + 0.04, 6.2, 1.75, 1.9);
    buildShojiBay(2, 0, y2 + 1.48, d2 + 0.04, 10.2, 1.65, 1.4);
    buildShojiBay(1, 0, y2 + 1.48, w2 + 0.04, 4.2, 1.65, 1.6);
    buildShojiBay(3, 0, y2 + 1.48, w2 + 0.04, 4.2, 1.65, 1.6);
    // Twin Glowing Circular Moon Windows (幻想丸窓) on Front 2F
    for (const mx of [-4.95, 4.95]) {
      for (let a = 0; a < 18; a++) {
        const ang = (a / 18) * Math.PI * 2;
        F.detail(mx + Math.cos(ang) * 0.82, y2 + 1.52 + Math.sin(ang) * 0.82, -0.4 + d2 + 0.08, 0.15, 0.15, 0.12, CEDAR_DARK);
      }
      F.detail(mx, y2 + 1.52, -0.4 + d2 + 0.03, 1.25, 1.25, 0.08, '#ffecab', 2.2);
      F.detail(mx, y2 + 1.52, -0.4 + d2 + 0.08, 1.55, 0.05, 0.08, CEDAR_MID);
      F.detail(mx, y2 + 1.52, -0.4 + d2 + 0.08, 0.05, 1.55, 0.08, CEDAR_MID);
    }
    buildUltraRoof(0, -0.4, y2 + h2 + 0.04, w2, d2, 1.15, 10, 1.35, false);

    // -----------------------------------------------------------------------
    // 4. THIRD FLOOR: GRAND OPERA HALL + 14-COURSE MONUMENTAL ROOF + CHIDORI-HAFU
    // -----------------------------------------------------------------------
    const y3 = y2 + h2 + 0.85;
    const h3 = 2.75, w3 = 5.65, d3 = 2.65;
    buildVermilionGallery(y3, w3 + 0.68, d3 + 0.65, true, y3 + h3 - 0.16);
    F.box(0, y3 + h3 * 0.5, -0.4, w3 * 2, h3, d3 * 2, PLASTER);
    buildShojiBay(0, 0, y3 + 1.38, d3 + 0.04, 8.4, 1.65, 2.0);
    buildShojiBay(2, 0, y3 + 1.38, d3 + 0.04, 8.0, 1.55, 1.45);
    buildShojiBay(1, 0, y3 + 1.38, w3 + 0.04, 3.6, 1.55, 1.65);
    buildShojiBay(3, 0, y3 + 1.38, w3 + 0.04, 3.6, 1.55, 1.65);
    buildUltraRoof(0, -0.4, y3 + h3 + 0.04, w3, d3, 1.25, 14, 2.75, true);

    // Grand Front Chidori-Hafu Gable with Golden Bargeboards & Gegyo Pendant
    for (let k = 0; k < 8; k++) {
      const gw = 2.8 - k * 0.34;
      const gy = y3 + h3 + 0.35 + k * 0.24;
      const gz = -0.4 + d3 + 0.85 - k * 0.18;
      F.detail(0, gy, gz, gw, 0.20, 0.24, k >= 6 ? GOLD : PLASTER);
      F.detail(-gw * 0.52, gy + 0.08, gz + 0.06, 0.20, 0.18, 0.28, TILE_DARK);
      F.detail(gw * 0.52, gy + 0.08, gz + 0.06, 0.20, 0.18, 0.28, TILE_DARK);
      F.detail(-gw * 0.50, gy + 0.15, gz + 0.15, 0.10, 0.10, 0.12, GOLD_HI, 0.5);
      F.detail(gw * 0.50, gy + 0.15, gz + 0.15, 0.10, 0.10, 0.12, GOLD_HI, 0.5);
    }

    // -----------------------------------------------------------------------
    // 5. ROOFTOP GOLDEN KABUKI DRUM TURRET (芝居太鼓櫓)
    // -----------------------------------------------------------------------
    const y4 = y3 + h3 + 2.85;
    F.box(0, y4 + 0.72, -0.4, 2.8, 1.45, 2.2, VERM);
    buildVermilionGallery(y4 + 0.02, 1.85, 1.55, false);
    F.detail(0, y4 + 0.75, -0.4 + 1.14, 1.85, 0.88, 0.10, '#ffe894', 2.4);
    F.detail(0, y4 + 0.75, -0.4 - 1.14, 1.85, 0.88, 0.10, '#ffe894', 2.0);
    for (const sx of [-1.35, 0, 1.35]) {
      F.detail(sx, y4 + 0.75, -0.4 + 1.16, 0.16, 1.48, 0.16, GOLD_HI, 0.45);
    }
    buildUltraRoof(0, -0.4, y4 + 1.48, 1.45, 1.15, 0.78, 8, 1.35, true);

    F.light(0, y2 + 1.4, 4.8, 1.0, 0.74, 0.38, 28, true);
    F.light(0, y4 + 0.8, -0.4, 1.0, 0.78, 0.34, 22, true);
    F.collider(9.0, 4.9, 0.25);
    const doorP = F.pt(0, y1, 4.6);
    A.Scene.enterableBuildings.push({
      name: name, variant: 'grandRyoteiComplex', interiorType: 'ryokan', twoStory: true,
      norenHex: '#9c1c26', seed: opts.seed || 101, cx: cx, cy: surface + 5.5, cz: cz,
      doorX: doorP[0], doorY: doorP[1], doorZ: doorP[2], radius: 9.2,
    });
  }

  H.MasterMainGrandTheater = { build: buildGrandTheater };
})();
