/* ============================================================================
 * master_main_canal_palaces.js — 本島・中央運河＆城下大建築群（5大主役一斉進化）
 * 1. buildGrandRyoteiComplex  (ひだまり大劇場・花街料亭)
 * 2. buildGrandBreweryComplex (城下・老舗大酒蔵)
 * 3. buildGrandSakeBrewery    (西河岸・杉玉酒蔵)
 * 4. buildGrandTeahouse       (東河岸・老舗甘味茶屋)
 * 5. buildGrandRyotei         (南河岸・月見料亭)
 * 幻想的・エレガンス・超高密度マイクロボクセル設計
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

  function makeHelpers(F, season) {
    const isWinter = season === 3;
    const stoneCols = ['#7d7870', '#8f897e', '#6f6b63', '#9a9386', '#76726a'];
    const woodDark = '#361f12';
    const woodMid = '#58331c';
    const plaster = '#f7f0e2';
    const plasterWarm = '#ebe0cb';
    const vermilion = '#c02b20';
    const vermilionBright = '#de3829';
    const gold = '#f0c342';
    const goldBright = '#ffe37c';
    const shojiGlow = '#ffe096';
    const lanternGlow = '#ff7d3a';

    function d(x, y, z, sx, sy, sz, col, emit) {
      F.detail(x, y, z, sx, sy, sz, col, emit || 0, 0, NO_BOTTOM);
    }

    function podium(hw, hd, h, courses, stairW) {
      F.box(0, h * 0.5, 0, hw * 2 - 0.16, h, hd * 2 - 0.16, '#757068');
      const cH = h / courses;
      for (let c = 0; c < courses; c++) {
        const cy = c * cH + cH * 0.5;
        const off = (c % 2) * 0.24;
        for (let x = -hw + 0.22; x <= hw - 0.22; x += 0.44) {
          const jx = x + off * 0.5;
          if (Math.abs(jx) > hw - 0.08) continue;
          if (stairW && Math.abs(jx) < stairW * 0.5) continue;
          d(jx, cy, hd, 0.41, cH * 0.90, 0.16, pick(stoneCols, c, x, 1));
          d(jx, cy, -hd, 0.41, cH * 0.90, 0.16, pick(stoneCols, c, x, 2));
        }
        for (let z = -hd + 0.22; z <= hd - 0.22; z += 0.44) {
          const jz = z + off * 0.5;
          if (Math.abs(jz) > hd - 0.08) continue;
          d(-hw, cy, jz, 0.16, cH * 0.90, 0.41, pick(stoneCols, c, z, 3));
          d(hw, cy, jz, 0.16, cH * 0.90, 0.41, pick(stoneCols, c, z, 4));
        }
      }
      F.box(0, h + 0.07, 0, hw * 2 + 0.18, 0.14, hd * 2 + 0.18, '#aba394');
      if (stairW) {
        for (let s = 0; s < 5; s++) {
          d(0, (s + 0.5) * (h / 5), hd + 0.72 - s * 0.16, stairW, h / 5 + 0.04, 0.20, '#a69e90');
        }
      }
    }

    function shoji(bx, by, bz, w, h, facingZ, emitVal) {
      const em = emitVal !== undefined ? emitVal : 1.65;
      if (facingZ) {
        d(bx, by, bz, w, h, 0.08, shojiGlow, em);
        d(bx, by + h * 0.5, bz + 0.04, w + 0.08, 0.08, 0.09, woodDark);
        d(bx, by - h * 0.5, bz + 0.04, w + 0.08, 0.08, 0.09, woodDark);
        const cols = Math.max(2, Math.round(w / 0.26));
        for (let i = 1; i < cols; i++) d(bx - w * 0.5 + (w * i) / cols, by, bz + 0.04, 0.04, h, 0.06, woodMid);
        const rows = Math.max(2, Math.round(h / 0.32));
        for (let j = 1; j < rows; j++) d(bx, by - h * 0.5 + (h * j) / rows, bz + 0.04, w, 0.035, 0.06, woodMid);
      } else {
        d(bx, by, bz, 0.08, h, w, shojiGlow, em);
        d(bx + 0.04, by + h * 0.5, bz, 0.09, 0.08, w + 0.08, woodDark);
        d(bx + 0.04, by - h * 0.5, bz, 0.09, 0.08, w + 0.08, woodDark);
        const cols = Math.max(2, Math.round(w / 0.26));
        for (let i = 1; i < cols; i++) d(bx + 0.04, by, bz - w * 0.5 + (w * i) / cols, 0.06, h, 0.04, woodMid);
        const rows = Math.max(2, Math.round(h / 0.32));
        for (let j = 1; j < rows; j++) d(bx + 0.04, by - h * 0.5 + (h * j) / rows, bz, 0.06, 0.035, w, woodMid);
      }
    }

    // Glowing Circular Moon Window (幻想の丸窓)
    function moonWindow(bx, by, bz, r, facingZ) {
      for (let a = 0; a < 16; a++) {
        const ang = (a / 16) * Math.PI * 2;
        if (facingZ) {
          d(bx + Math.cos(ang) * r, by + Math.sin(ang) * r, bz + 0.05, 0.14, 0.14, 0.12, woodDark);
          d(bx + Math.cos(ang) * r * 0.65, by + Math.sin(ang) * r * 0.65, bz, 0.28, 0.28, 0.08, '#ffe69e', 1.9);
        } else {
          d(bx + 0.05, by + Math.sin(ang) * r, bz + Math.cos(ang) * r, 0.12, 0.14, 0.14, woodDark);
          d(bx, by + Math.sin(ang) * r * 0.65, bz + Math.cos(ang) * r * 0.65, 0.08, 0.28, 0.28, '#ffe69e', 1.9);
        }
      }
      if (facingZ) {
        d(bx, by, bz, r * 1.15, r * 1.15, 0.08, '#fff0b8', 2.1);
        d(bx, by, bz + 0.04, r * 1.9, 0.05, 0.08, woodMid);
        d(bx, by, bz + 0.04, 0.05, r * 1.9, 0.08, woodMid);
      } else {
        d(bx, by, bz, 0.08, r * 1.15, r * 1.15, '#fff0b8', 2.1);
        d(bx + 0.04, by, bz, 0.08, 0.05, r * 1.9, woodMid);
        d(bx + 0.04, by, bz, 0.08, r * 1.9, 0.05, woodMid);
      }
    }

    function roof(rx, ry, rz, hw, hd, rH, tiers, palette, withGable) {
      const cDark = isWinter ? '#dbe6f2' : palette[0];
      const cMid = isWinter ? '#e8f0f8' : palette[1];
      const cEdge = isWinter ? '#f5f9fc' : palette[2];
      // Dense eaves rafters (垂木)
      for (let x = -hw - 0.45; x <= hw + 0.45; x += 0.24) {
        d(rx + x, ry - 0.12, rz + hd + 0.30, 0.065, 0.085, 0.56, woodMid);
        d(rx + x, ry - 0.12, rz - hd - 0.30, 0.065, 0.085, 0.56, woodMid);
      }
      for (let z = -hd - 0.45; z <= hd + 0.45; z += 0.24) {
        d(rx - hw - 0.30, ry - 0.12, rz + z, 0.56, 0.085, 0.065, woodMid);
        d(rx + hw + 0.30, ry - 0.12, rz + z, 0.56, 0.085, 0.065, woodMid);
      }
      for (let t = 0; t < tiers; t++) {
        const u = t / (tiers - 1);
        const ty = ry + Math.pow(u, 1.22) * rH;
        const chw = (hw + 0.68) * (1 - u * 0.42);
        const chd = (hd + 0.68) * (1 - u * 0.72);
        const col = t === 0 ? cEdge : (t % 2 === 0 ? cDark : cMid);
        F.box(rx, ty, rz, chw * 2, rH / tiers + 0.08, chd * 2, col);
        if (t % 2 === 0) {
          for (let x = -chw + 0.15; x <= chw - 0.15; x += 0.28) {
            d(rx + x, ty + 0.05, rz + chd, 0.09, 0.09, 0.13, cEdge);
            d(rx + x, ty + 0.05, rz - chd, 0.09, 0.09, 0.13, cEdge);
          }
          for (let z = -chd + 0.15; z <= chd - 0.15; z += 0.28) {
            d(rx - chw, ty + 0.05, rz + z, 0.13, 0.09, 0.09, cEdge);
            d(rx + chw, ty + 0.05, rz + z, 0.13, 0.09, 0.09, cEdge);
          }
        }
        if (t === 0) {
          for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
            d(rx + sx * (chw + 0.08), ty + 0.14, rz + sz * (chd + 0.08), 0.20, 0.16, 0.20, goldBright, 0.35);
          }
        }
      }
      const topY = ry + rH + 0.14;
      const ridgeHW = (hw + 0.68) * 0.58;
      d(rx, topY, rz, ridgeHW * 2 + 0.16, 0.20, 0.26, cEdge);
      d(rx, topY + 0.14, rz, ridgeHW * 2 + 0.08, 0.09, 0.15, goldBright, 0.4);
      for (const sx of [-1, 1]) {
        d(rx + sx * (ridgeHW + 0.14), topY + 0.28, rz, 0.22, 0.38, 0.28, goldBright, 0.55);
      }
      if (withGable) {
        for (let k = 0; k < 6; k++) {
          const gw = 2.1 - k * 0.34;
          const gy = ry + 0.26 + k * 0.22;
          const gz = rz + hd + 0.44 - k * 0.15;
          d(rx, gy, gz, gw, 0.18, 0.22, k >= 4 ? gold : plaster);
          d(rx - gw * 0.52, gy + 0.08, gz + 0.06, 0.18, 0.16, 0.26, cDark);
          d(rx + gw * 0.52, gy + 0.08, gz + 0.06, 0.18, 0.16, 0.26, cDark);
          d(rx - gw * 0.50, gy + 0.14, gz + 0.14, 0.09, 0.09, 0.10, goldBright, 0.45);
          d(rx + gw * 0.50, gy + 0.14, gz + 0.14, 0.09, 0.09, 0.10, goldBright, 0.45);
        }
      }
    }

    function balcony(rx, ry, rz, hw, hd, withLanterns, lanternY) {
      F.box(rx, ry, rz, hw * 2, 0.15, hd * 2, woodDark);
      d(rx, ry + 0.42, rz + hd, hw * 2 + 0.08, 0.09, 0.09, vermilionBright);
      d(rx, ry + 0.42, rz - hd, hw * 2 + 0.08, 0.09, 0.09, vermilionBright);
      d(rx - hw, ry + 0.42, rz, 0.09, 0.09, hd * 2 + 0.08, vermilionBright);
      d(rx + hw, ry + 0.42, rz, 0.09, 0.09, hd * 2 + 0.08, vermilionBright);
      for (let x = -hw; x <= hw + 0.01; x += 0.38) {
        d(rx + x, ry + 0.22, rz + hd, 0.065, 0.40, 0.065, vermilion);
        d(rx + x, ry + 0.22, rz - hd, 0.065, 0.40, 0.065, vermilion);
      }
      for (let z = -hd; z <= hd + 0.01; z += 0.38) {
        d(rx - hw, ry + 0.22, rz + z, 0.065, 0.40, 0.065, vermilion);
        d(rx + hw, ry + 0.22, rz + z, 0.065, 0.40, 0.065, vermilion);
      }
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
        d(rx + sx * hw, ry + 0.54, rz + sz * hd, 0.13, 0.17, 0.13, goldBright, 0.45);
      }
      if (withLanterns) {
        const ly = lanternY || (ry + 1.75);
        for (let x = -hw + 0.25; x <= hw - 0.25; x += 0.68) {
          d(rx + x, ly, rz + hd + 0.18, 0.19, 0.27, 0.19, lanternGlow, 2.4);
          d(rx + x, ly + 0.15, rz + hd + 0.18, 0.12, 0.05, 0.12, woodDark);
          d(rx + x, ly, rz - hd - 0.18, 0.19, 0.27, 0.19, lanternGlow, 2.0);
        }
        for (let z = -hd + 0.35; z <= hd - 0.35; z += 0.72) {
          d(rx - hw - 0.18, ly, rz + z, 0.19, 0.27, 0.19, lanternGlow, 2.1);
          d(rx + hw + 0.18, ly, rz + z, 0.19, 0.27, 0.19, lanternGlow, 2.1);
        }
      }
    }

    function karaHafu(kx, ky, kz, halfW, depth, palDark) {
      for (let k = -6; k <= 6; k++) {
        const u = k / 6;
        const archY = ky + (1 - u * u) * 0.55;
        d(kx + u * halfW, archY, kz, (halfW * 2) / 11, 0.15, depth, isWinter ? '#dce6f2' : palDark);
        d(kx + u * halfW, archY + 0.07, kz + depth * 0.48, (halfW * 2) / 12, 0.09, 0.10, goldBright, 0.45);
      }
      d(kx, ky + 0.36, kz + depth * 0.46, 0.44, 0.28, 0.12, goldBright, 0.6);
    }

    function namakoWall(bx, by, bz, w, h, facingZ) {
      if (facingZ) {
        d(bx, by, bz, w, h, 0.10, '#272c36');
        for (let x = -w * 0.5 + 0.22; x <= w * 0.5 - 0.22; x += 0.44) {
          for (let y = -h * 0.5 + 0.22; y <= h * 0.5 - 0.22; y += 0.44) {
            d(bx + x, by + y, bz + 0.05, 0.38, 0.06, 0.06, plaster);
            d(bx + x, by + y, bz + 0.05, 0.06, 0.38, 0.06, plaster);
          }
        }
      } else {
        d(bx, by, bz, 0.10, h, w, '#272c36');
        for (let z = -w * 0.5 + 0.22; z <= w * 0.5 - 0.22; z += 0.44) {
          for (let y = -h * 0.5 + 0.22; y <= h * 0.5 - 0.22; y += 0.44) {
            d(bx + 0.05, by + y, bz + z, 0.06, 0.06, 0.38, plaster);
            d(bx + 0.05, by + y, bz + z, 0.06, 0.38, 0.06, plaster);
          }
        }
      }
    }

    return { d, podium, shoji, moonWindow, roof, balcony, karaHafu, namakoWall,
      woodDark, woodMid, plaster, plasterWarm, vermilion, vermilionBright, gold, goldBright, lanternGlow, isWinter };
  }

  // ==========================================================================
  // 1. ひだまり大劇場・花街料亭 (buildGrandRyoteiComplex) — 3層＋太鼓櫓＋花街回廊
  // ==========================================================================
  function buildGrandRyoteiComplex(cx, surface, cz, yaw, season, opts) {
    opts = opts || {};
    const A = H.Arch;
    const F = A.makeFrame(cx, surface, cz, yaw, 1.0);
    const G = makeHelpers(F, season);
    const name = opts.name || 'ひだまり大劇場・花街料亭';
    const pal = ['#1f2738', '#2c374f', '#3d4d6e'];

    G.podium(8.8, 4.6, 1.35, 6, 2.8);
    const y1 = 1.49;

    // 1F Grand Theater Foyer + Flanking Banquet Wings
    F.box(0, y1 + 1.55, -0.4, 15.6, 3.10, 6.8, G.plaster);
    for (let x = -7.8; x <= 7.81; x += 1.3) {
      G.d(x, y1 + 1.55, 3.04, 0.16, 3.10, 0.16, G.woodDark);
      G.d(x, y1 + 1.55, -3.84, 0.16, 3.10, 0.16, G.woodDark);
    }
    G.shoji(0, y1 + 1.35, 3.05, 2.6, 2.2, true, 1.95);
    G.shoji(-4.5, y1 + 1.45, 3.05, 3.8, 1.75, true, 1.65);
    G.shoji(4.5, y1 + 1.45, 3.05, 3.8, 1.75, true, 1.65);
    G.shoji(0, y1 + 1.45, -3.85, 11.2, 1.6, true, 1.3);
    G.shoji(-7.85, y1 + 1.45, -0.4, 4.6, 1.65, false, 1.5);
    G.shoji(7.85, y1 + 1.45, -0.4, 4.6, 1.65, false, 1.5);

    // Grand Golden Kara-Hafu Theater Portico + Vermilion Noren & Banners
    for (const px of [-1.65, 1.65]) {
      G.d(px, y1 + 1.4, 3.95, 0.24, 2.8, 0.24, G.vermilion);
      G.d(px, y1 + 1.85, 4.18, 0.26, 0.36, 0.26, G.lanternGlow, 2.6);
    }
    for (let n = 0; n < 5; n++) {
      G.d(-1.0 + n * 0.50, y1 + 2.28, 3.72, 0.42, 0.68, 0.06, '#9e1f28');
    }
    G.karaHafu(0, y1 + 2.95, 3.65, 2.15, 1.45, pal[0]);
    G.roof(0, y1 + 3.12, -0.4, 8.1, 3.6, 1.15, 7, pal, false);

    // 2F Hanamachi Illuminated Gallery + Moon Windows + Vermilion Balcony
    const y2 = y1 + 3.75;
    G.balcony(0, y2, -0.4, 7.6, 3.65, true, y2 + 2.45);
    F.box(0, y2 + 1.40, -0.4, 13.6, 2.80, 5.8, G.plasterWarm);
    for (let x = -6.8; x <= 6.81; x += 1.36) {
      G.d(x, y2 + 1.40, 2.54, 0.14, 2.80, 0.14, G.woodDark);
    }
    G.shoji(0, y2 + 1.40, 2.55, 5.2, 1.65, true, 1.85);
    G.moonWindow(-4.8, y2 + 1.45, 2.55, 0.78, true);
    G.moonWindow(4.8, y2 + 1.45, 2.55, 0.78, true);
    G.shoji(0, y2 + 1.40, -3.35, 9.8, 1.5, true, 1.35);
    G.roof(0, y2 + 2.84, -0.4, 7.1, 3.15, 1.15, 7, pal, false);

    // 3F Grand Imperial Opera Hall + Monumental Irimoya Roof + Golden Chidori-Hafu
    const y3 = y2 + 3.45;
    G.balcony(0, y3, -0.4, 6.2, 3.05, true, y3 + 2.25);
    F.box(0, y3 + 1.25, -0.4, 10.6, 2.50, 4.8, G.plaster);
    G.shoji(0, y3 + 1.25, 2.04, 7.6, 1.50, true, 1.95);
    G.shoji(0, y3 + 1.25, -2.84, 7.2, 1.45, true, 1.4);
    G.shoji(-5.34, y3 + 1.25, -0.4, 3.2, 1.45, false, 1.6);
    G.shoji(5.34, y3 + 1.25, -0.4, 3.2, 1.45, false, 1.6);
    G.roof(0, y3 + 2.54, -0.4, 5.6, 2.65, 2.35, 11, pal, true);

    // Rooftop Golden Kabuki Drum Turret (太鼓櫓)
    const y4 = y3 + 4.85;
    F.box(0, y4 + 0.55, -0.4, 2.4, 1.10, 2.0, G.vermilion);
    G.d(0, y4 + 0.55, 0.64, 1.6, 0.68, 0.10, '#ffe48a', 2.2);
    for (const sx of [-1.15, 0, 1.15]) G.d(sx, y4 + 0.55, 0.68, 0.14, 1.15, 0.14, G.goldBright);
    G.roof(0, y4 + 1.14, -0.4, 1.45, 1.25, 0.95, 6, pal, false);

    F.light(0, y2 + 1.2, 4.2, 1.0, 0.74, 0.38, 26, true);
    F.collider(8.8, 4.6, 0.25);
    const doorP = F.pt(0, y1, 4.4);
    A.Scene.enterableBuildings.push({
      name: name, variant: 'grandRyoteiComplex', interiorType: 'ryokan', twoStory: true,
      norenHex: '#9e1f28', seed: opts.seed || 101, cx: cx, cy: surface + 5.0, cz: cz,
      doorX: doorP[0], doorY: doorP[1], doorZ: doorP[2], radius: 9.0,
    });
  }

  // ==========================================================================
  // 2. 城下・老舗大酒蔵 & 西河岸・杉玉酒蔵 (Namako-Kabe Imperial Sake Estates)
  // ==========================================================================
  function buildGrandBrewery(cx, surface, cz, yaw, season, opts, isComplex) {
    opts = opts || {};
    const A = H.Arch;
    const sc = isComplex ? 1.12 : 1.0;
    const F = A.makeFrame(cx, surface, cz, yaw, sc);
    const G = makeHelpers(F, season);
    const name = opts.name || (isComplex ? '城下・老舗大酒蔵' : '西河岸・杉玉酒蔵');
    const pal = ['#202630', '#2e3644', '#404c5e'];
    const hw = isComplex ? 6.6 : 5.4;
    const hd = isComplex ? 3.8 : 3.3;

    G.podium(hw + 0.6, hd + 0.6, 1.05, 5, 2.2);
    const y1 = 1.19;

    // 1F Grand Namako-Kabe (海鼠壁) Storefront + White Plaster Upper Band
    F.box(0, y1 + 1.60, 0, hw * 2, 3.20, hd * 2, G.plaster);
    G.namakoWall(-hw * 0.55, y1 + 0.90, hd + 0.02, hw * 0.78, 1.75, true);
    G.namakoWall(hw * 0.55, y1 + 0.90, hd + 0.02, hw * 0.78, 1.75, true);
    G.namakoWall(0, y1 + 0.90, -hd - 0.02, hw * 1.9, 1.75, true);
    G.namakoWall(-hw - 0.02, y1 + 0.90, 0, hd * 1.9, 1.75, false);
    G.namakoWall(hw + 0.02, y1 + 0.90, 0, hd * 1.9, 1.75, false);
    // Glowing Brewery Tasting Hall Entrance & Shoji
    G.shoji(0, y1 + 1.35, hd + 0.04, 2.5, 2.1, true, 1.8);
    for (let n = 0; n < 4; n++) {
      G.d(-0.84 + n * 0.56, y1 + 2.25, hd + 0.36, 0.48, 0.62, 0.06, '#233b6e');
    }
    // Giant Iconic Hanging Cedar Ball (杉玉) under Gilded Eaves!
    const sgY = y1 + 2.55, sgZ = hd + 0.85;
    G.d(0, sgY + 0.45, sgZ, 0.06, 0.45, 0.06, G.woodDark);
    G.d(0, sgY, sgZ, 0.78, 0.78, 0.78, '#4a6b35');
    G.d(0, sgY, sgZ, 0.92, 0.56, 0.56, '#5c7e42');
    G.d(0, sgY, sgZ, 0.56, 0.92, 0.56, '#5c7e42');
    G.d(0, sgY, sgZ, 0.56, 0.56, 0.92, '#5c7e42');
    // Stacked Ceremonial Sake Barrels (菰樽) flanking entrance
    for (const side of [-1, 1]) {
      for (let r = 0; r < 2; r++) {
        for (let k = 0; k < 3 - r; k++) {
          const bx = side * (2.25 + k * 0.54 + r * 0.27);
          G.d(bx, y1 + 0.28 + r * 0.52, hd + 0.42, 0.46, 0.48, 0.46, '#e8dec2');
          G.d(bx, y1 + 0.28 + r * 0.52, hd + 0.66, 0.34, 0.22, 0.04, '#b82e24');
        }
      }
      G.d(side * 1.55, y1 + 1.65, hd + 0.48, 0.24, 0.34, 0.24, G.lanternGlow, 2.3);
    }
    G.karaHafu(0, y1 + 2.85, hd + 0.52, 1.75, 1.15, pal[0]);
    G.roof(0, y1 + 3.22, 0, hw + 0.25, hd + 0.25, 1.05, 6, pal, false);

    // 2F Grand White-Plaster Kura Upper Floor with Heavy Timber Doors & Glowing Windows
    const y2 = y1 + 3.78;
    const hw2 = hw * 0.86, hd2 = hd * 0.84;
    F.box(0, y2 + 1.35, 0, hw2 * 2, 2.70, hd2 * 2, G.plaster);
    for (let x = -hw2 + 1.2; x <= hw2 - 1.2; x += 2.2) {
      G.shoji(x, y2 + 1.35, hd2 + 0.04, 1.35, 1.25, true, 1.6);
      G.shoji(x, y2 + 1.35, -hd2 - 0.04, 1.35, 1.25, true, 1.25);
    }
    G.roof(0, y2 + 2.74, 0, hw2 + 0.35, hd2 + 0.35, 2.35, 11, pal, true);

    F.light(0, y1 + 2.4, hd + 1.6, 1.0, 0.80, 0.42, 20, true);
    F.collider((hw + 0.5) * sc, (hd + 0.5) * sc, 0.25);
    const doorP = F.pt(0, y1, hd + 1.0);
    A.Scene.enterableBuildings.push({
      name: name, variant: isComplex ? 'grandBreweryComplex' : 'grandSakeBrewery',
      interiorType: 'brewery', twoStory: true, norenHex: '#233b6e',
      seed: opts.seed || 103, cx: cx, cy: surface + 3.8, cz: cz,
      doorX: doorP[0], doorY: doorP[1], doorZ: doorP[2], radius: (hw + 1.0) * sc,
    });
  }

  // ==========================================================================
  // 3. 東河岸・老舗甘味茶屋 & 南河岸・月見料亭 (Fantasy Moon-Viewing Canal Villas)
  // ==========================================================================
  function buildCanalVilla(cx, surface, cz, yaw, season, opts, isRyotei) {
    opts = opts || {};
    const A = H.Arch;
    const F = A.makeFrame(cx, surface, cz, yaw, 1.08);
    const G = makeHelpers(F, season);
    const name = opts.name || (isRyotei ? '南河岸・月見料亭' : '東河岸・老舗甘味茶屋');
    const pal = isRyotei ? ['#1b2a3e', '#263d5a', '#35547a'] : ['#1f3a36', '#2b524c', '#3c6e66'];
    const norenCol = opts.noren || (isRyotei ? '#2b4c80' : '#b83a32');
    const hw = isRyotei ? 5.2 : 4.8;
    const hd = isRyotei ? 3.3 : 3.0;

    G.podium(hw + 0.55, hd + 0.55, 1.05, 5, 2.0);
    const y1 = 1.19;

    // 1F Elegant Timber & Plaster Salon with Glowing Moon Window & Shoji
    F.box(0, y1 + 1.45, 0, hw * 2, 2.90, hd * 2, G.plasterWarm);
    for (let x = -hw; x <= hw + 0.01; x += 1.2) {
      G.d(x, y1 + 1.45, hd + 0.03, 0.13, 2.90, 0.13, G.woodDark);
    }
    G.shoji(0, y1 + 1.30, hd + 0.04, 2.4, 2.0, true, 1.8);
    G.moonWindow(-hw * 0.62, y1 + 1.45, hd + 0.04, 0.68, true);
    G.moonWindow(hw * 0.62, y1 + 1.45, hd + 0.04, 0.68, true);
    G.shoji(0, y1 + 1.35, -hd - 0.04, hw * 1.4, 1.5, true, 1.3);
    G.shoji(-hw - 0.04, y1 + 1.35, 0, hd * 1.3, 1.5, false, 1.45);
    G.shoji(hw + 0.04, y1 + 1.35, 0, hd * 1.3, 1.5, false, 1.45);

    for (let n = 0; n < 4; n++) {
      G.d(-0.82 + n * 0.55, y1 + 2.15, hd + 0.28, 0.46, 0.58, 0.06, norenCol);
    }
    // Red Tea Parasol (野点傘) & Bench on front terrace
    G.d(-hw + 0.9, y1 + 0.95, hd + 0.72, 0.09, 1.9, 0.09, G.woodDark);
    G.d(-hw + 0.9, y1 + 1.92, hd + 0.72, 1.65, 0.16, 1.65, G.vermilionBright);
    G.d(-hw + 0.9, y1 + 2.04, hd + 0.72, 0.95, 0.12, 0.95, G.vermilion);
    G.d(-hw + 0.9, y1 + 0.26, hd + 0.72, 1.25, 0.36, 0.55, '#c8342a');

    G.karaHafu(0, y1 + 2.75, hd + 0.42, 1.55, 1.05, pal[0]);
    G.roof(0, y1 + 2.95, 0, hw + 0.22, hd + 0.22, 0.98, 6, pal, false);

    // 2F Cantilevered Moon-Viewing Vermilion Gallery + Sweeping Golden-Ridged Roof
    const y2 = y1 + 3.48;
    const hw2 = hw * 0.85, hd2 = hd * 0.84;
    G.balcony(0, y2, 0, hw2 + 0.58, hd2 + 0.55, true, y2 + 2.15);
    F.box(0, y2 + 1.25, 0, hw2 * 2, 2.50, hd2 * 2, G.plaster);
    G.shoji(0, y2 + 1.25, hd2 + 0.04, hw2 * 1.45, 1.50, true, 1.9);
    G.shoji(0, y2 + 1.25, -hd2 - 0.04, hw2 * 1.3, 1.4, true, 1.35);
    G.shoji(-hw2 - 0.04, y2 + 1.25, 0, hd2 * 1.3, 1.45, false, 1.55);
    G.shoji(hw2 + 0.04, y2 + 1.25, 0, hd2 * 1.3, 1.45, false, 1.55);
    G.roof(0, y2 + 2.54, 0, hw2 + 0.32, hd2 + 0.32, 2.15, 10, pal, true);

    F.light(0, y2 + 1.0, hd + 1.4, 1.0, 0.78, 0.40, 22, true);
    F.collider((hw + 0.5) * 1.08, (hd + 0.5) * 1.08, 0.25);
    const doorP = F.pt(0, y1, hd + 0.9);
    A.Scene.enterableBuildings.push({
      name: name, variant: isRyotei ? 'grandRyotei' : 'grandTeahouse',
      interiorType: isRyotei ? 'ryokan' : 'teahouse', twoStory: true, norenHex: norenCol,
      seed: opts.seed || 113, cx: cx, cy: surface + 3.6, cz: cz,
      doorX: doorP[0], doorY: doorP[1], doorZ: doorP[2], radius: (hw + 0.8) * 1.08,
    });
  }

  H.MasterMainCanalPalaces = {
    buildGrandRyoteiComplex: buildGrandRyoteiComplex,
    buildGrandBreweryComplex: function (cx, s, cz, yaw, sn, o) { return buildGrandBrewery(cx, s, cz, yaw, sn, o, true); },
    buildGrandSakeBrewery: function (cx, s, cz, yaw, sn, o) { return buildGrandBrewery(cx, s, cz, yaw, sn, o, false); },
    buildGrandTeahouse: function (cx, s, cz, yaw, sn, o) { return buildCanalVilla(cx, s, cz, yaw, sn, o, false); },
    buildGrandRyotei: function (cx, s, cz, yaw, sn, o) { return buildCanalVilla(cx, s, cz, yaw, sn, o, true); },
  };
})(window.Hidamari = window.Hidamari || {});
