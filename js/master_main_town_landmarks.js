/* ============================================================================
 * master_main_town_landmarks.js — 本島・下町＆港＆棚田 6大ランドマーク一斉進化
 * 1. buildFestivalYagura      (東広場・幻想祭り太鼓櫓)
 * 2. buildKabukiPlayhouse     (ひだまり大芝居小屋)
 * 3. buildSentouBathhouse     (ひだまり湯・宮造り大銭湯)
 * 4. buildSamuraiNagayamon    (城下・大名武家屋敷と長屋門)
 * 5. buildWatermillMillhouse  (黄金棚田の大水車小屋)
 * 6. buildHarborFunaya        (王都港・幻想二層舟屋群 × 6棟)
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

  function helpers(F, season) {
    const isWinter = season === 3;
    const stoneCols = ['#7c776e', '#8e887d', '#6e6a62', '#9a9386'];
    const woodDark = '#361f12';
    const woodMid = '#58331c';
    const plaster = '#f7f0e2';
    const plasterWarm = '#ebe0cb';
    const vermilion = '#c02b20';
    const vermilionBright = '#df392a';
    const gold = '#f0c342';
    const goldBright = '#ffe37c';
    const shojiGlow = '#ffe096';
    const lanternGlow = '#ff7d3a';

    function d(x, y, z, sx, sy, sz, col, emit, oyaw) {
      F.detail(x, y, z, sx, sy, sz, col, emit || 0, oyaw || 0, NO_BOTTOM);
    }

    function shoji(bx, by, bz, w, h, facingZ, emitVal) {
      const em = emitVal !== undefined ? emitVal : 1.65;
      if (facingZ) {
        d(bx, by, bz, w, h, 0.08, shojiGlow, em);
        d(bx, by + h * 0.5, bz + 0.04, w + 0.08, 0.07, 0.09, woodDark);
        d(bx, by - h * 0.5, bz + 0.04, w + 0.08, 0.07, 0.09, woodDark);
        const cols = Math.max(2, Math.round(w / 0.28));
        for (let i = 1; i < cols; i++) d(bx - w * 0.5 + (w * i) / cols, by, bz + 0.04, 0.04, h, 0.06, woodMid);
        const rows = Math.max(2, Math.round(h / 0.34));
        for (let j = 1; j < rows; j++) d(bx, by - h * 0.5 + (h * j) / rows, bz + 0.04, w, 0.035, 0.06, woodMid);
      } else {
        d(bx, by, bz, 0.08, h, w, shojiGlow, em);
        d(bx + 0.04, by + h * 0.5, bz, 0.09, 0.07, w + 0.08, woodDark);
        d(bx + 0.04, by - h * 0.5, bz, 0.09, 0.07, w + 0.08, woodDark);
        const cols = Math.max(2, Math.round(w / 0.28));
        for (let i = 1; i < cols; i++) d(bx + 0.04, by, bz - w * 0.5 + (w * i) / cols, 0.06, h, 0.04, woodMid);
        const rows = Math.max(2, Math.round(h / 0.34));
        for (let j = 1; j < rows; j++) d(bx + 0.04, by - h * 0.5 + (h * j) / rows, bz, 0.06, 0.035, w, woodMid);
      }
    }

    function roof(rx, ry, rz, hw, hd, rH, tiers, palette, withGoldRidge) {
      const cDark = isWinter ? '#dce6f2' : palette[0];
      const cMid = isWinter ? '#e8f0f8' : palette[1];
      const cEdge = isWinter ? '#f5f9fc' : palette[2];
      for (let x = -hw - 0.35; x <= hw + 0.35; x += 0.28) {
        d(rx + x, ry - 0.11, rz + hd + 0.26, 0.06, 0.08, 0.48, woodMid);
        d(rx + x, ry - 0.11, rz - hd - 0.26, 0.06, 0.08, 0.48, woodMid);
      }
      for (let t = 0; t < tiers; t++) {
        const u = t / (tiers - 1);
        const ty = ry + Math.pow(u, 1.2) * rH;
        const chw = (hw + 0.58) * (1 - u * 0.40);
        const chd = (hd + 0.58) * (1 - u * 0.72);
        F.box(rx, ty, rz, chw * 2, rH / tiers + 0.08, chd * 2, t === 0 ? cEdge : (t % 2 === 0 ? cDark : cMid));
        if (t % 2 === 0) {
          for (let x = -chw + 0.16; x <= chw - 0.16; x += 0.32) {
            d(rx + x, ty + 0.05, rz + chd, 0.09, 0.09, 0.12, cEdge);
            d(rx + x, ty + 0.05, rz - chd, 0.09, 0.09, 0.12, cEdge);
          }
        }
      }
      const topY = ry + rH + 0.13;
      const ridgeHW = (hw + 0.58) * 0.60;
      d(rx, topY, rz, ridgeHW * 2 + 0.16, 0.18, 0.24, cEdge);
      if (withGoldRidge !== false) {
        d(rx, topY + 0.13, rz, ridgeHW * 2 + 0.06, 0.08, 0.14, goldBright, 0.4);
        for (const sx of [-1, 1]) d(rx + sx * (ridgeHW + 0.12), topY + 0.24, rz, 0.18, 0.32, 0.24, goldBright, 0.5);
      }
    }

    function karaHafu(kx, ky, kz, halfW, depth, palDark) {
      for (let k = -5; k <= 5; k++) {
        const u = k / 5;
        const archY = ky + (1 - u * u) * 0.48;
        d(kx + u * halfW, archY, kz, (halfW * 2) / 9, 0.14, depth, isWinter ? '#dce6f2' : palDark);
        d(kx + u * halfW, archY + 0.06, kz + depth * 0.48, (halfW * 2) / 10, 0.08, 0.09, goldBright, 0.45);
      }
      d(kx, ky + 0.30, kz + depth * 0.46, 0.36, 0.22, 0.10, goldBright, 0.55);
    }

    function podium(hw, hd, h, courses) {
      F.box(0, h * 0.5, 0, hw * 2 - 0.14, h, hd * 2 - 0.14, '#757068');
      const cH = h / courses;
      for (let c = 0; c < courses; c++) {
        const cy = c * cH + cH * 0.5;
        for (let x = -hw + 0.24; x <= hw - 0.24; x += 0.48) {
          d(x, cy, hd, 0.44, cH * 0.9, 0.15, pick(stoneCols, c, x, 1));
          d(x, cy, -hd, 0.44, cH * 0.9, 0.15, pick(stoneCols, c, x, 2));
        }
        for (let z = -hd + 0.24; z <= hd - 0.24; z += 0.48) {
          d(-hw, cy, z, 0.15, cH * 0.9, 0.44, pick(stoneCols, c, z, 3));
          d(hw, cy, z, 0.15, cH * 0.9, 0.44, pick(stoneCols, c, z, 4));
        }
      }
      F.box(0, h + 0.06, 0, hw * 2 + 0.16, 0.12, hd * 2 + 0.16, '#aba394');
    }

    return { d, shoji, roof, karaHafu, podium, woodDark, woodMid, plaster, plasterWarm,
      vermilion, vermilionBright, gold, goldBright, lanternGlow, isWinter };
  }

  // ==========================================================================
  // 1. 東広場・幻想祭り太鼓櫓 (buildFestivalYagura) — 3層朱塗り提灯タワー＋大太鼓
  // ==========================================================================
  function buildFestivalYagura(cx, baseY, cz, season) {
    const A = H.Arch;
    const F = A.makeFrame(cx, baseY + 1.0, cz, 0, 1.25);
    const G = helpers(F, season || 0);
    const pal = ['#1f283b', '#2c3954', '#3d4f72'];

    // 4-course stone octagonal/square festival dais
    G.podium(3.4, 3.4, 1.0, 4);
    const y1 = 1.12;

    // 1F Red-and-White Kohaku Striped Curtain Pavilion + 4 Grand Vermilion Pillars
    for (const sx of [-2.4, 2.4]) for (const sz of [-2.4, 2.4]) {
      G.d(sx, y1 + 2.6, sz, 0.30, 5.2, 0.30, G.vermilion);
      G.d(sx, y1 + 0.2, sz, 0.44, 0.40, 0.44, '#5a5650');
    }
    // Red & white striped Kohaku-maku festival drapery around 1F
    for (let i = -5; i <= 5; i++) {
      const col = Math.abs(i) % 2 === 0 ? '#d63228' : '#faf5eb';
      G.d(i * 0.44, y1 + 1.45, 2.45, 0.42, 1.55, 0.10, col);
      G.d(i * 0.44, y1 + 1.45, -2.45, 0.42, 1.55, 0.10, col);
      G.d(-2.45, y1 + 1.45, i * 0.44, 0.10, 1.55, 0.42, col);
      G.d(2.45, y1 + 1.45, i * 0.44, 0.10, 1.55, 0.42, col);
    }

    // 2F Elevated Taiko Drumming Stage + Vermilion Balustrade + 3D Grand O-Daiko Drum!
    const y2 = y1 + 2.75;
    F.box(0, y2, 0, 5.6, 0.24, 5.6, G.woodDark);
    for (let i = -6; i <= 6; i++) {
      const p = i * 0.45;
      G.d(p, y2 + 0.35, 2.78, 0.08, 0.52, 0.08, G.vermilion);
      G.d(p, y2 + 0.35, -2.78, 0.08, 0.52, 0.08, G.vermilion);
      G.d(-2.78, y2 + 0.35, p, 0.08, 0.52, 0.08, G.vermilion);
      G.d(2.78, y2 + 0.35, p, 0.08, 0.52, 0.08, G.vermilion);
    }
    G.d(0, y2 + 0.62, 2.78, 5.7, 0.10, 0.10, G.vermilionBright);
    G.d(0, y2 + 0.62, -2.78, 5.7, 0.10, 0.10, G.vermilionBright);
    G.d(-2.78, y2 + 0.62, 0, 0.10, 0.10, 5.7, G.vermilionBright);
    G.d(2.78, y2 + 0.62, 0, 0.10, 0.10, 5.7, G.vermilionBright);
    for (const sx of [-2.78, 2.78]) for (const sz of [-2.78, 2.78]) {
      G.d(sx, y2 + 0.78, sz, 0.16, 0.22, 0.16, G.goldBright, 0.55);
    }

    // Colossal 3D Festival O-Daiko Drum (大太鼓) on ornate stand
    G.d(0, y2 + 0.45, 0, 1.35, 0.65, 1.05, G.woodMid);
    G.d(0, y2 + 1.25, 0, 1.45, 1.35, 1.15, '#8c281e');
    G.d(0, y2 + 1.25, 0.60, 1.18, 1.18, 0.10, '#f8eed6', 0.35);
    G.d(0, y2 + 1.25, -0.60, 1.18, 1.18, 0.10, '#f8eed6', 0.35);
    G.d(0, y2 + 1.25, 0.66, 0.42, 0.42, 0.05, '#c42b20'); // Tomoe crest

    // 3F Sweeping Double-Tier Gilded Roof + Cascading Glowing Paper Lantern Curtain!
    const y3 = y1 + 5.25;
    G.roof(0, y3, 0, 2.95, 2.95, 1.85, 9, pal, true);
    // Golden Phoenix Spire atop Yagura
    G.d(0, y3 + 2.25, 0, 0.24, 0.58, 0.24, G.goldBright, 0.9);
    G.d(0, y3 + 2.62, 0, 0.62, 0.22, 0.22, G.goldBright, 1.0);

    // 4 Radial Glowing Paper Lantern Garlands cascading outward from eaves!
    const lanternCols = ['#ff7438', '#ff9ec8', '#ffd866', '#ff5c4a'];
    for (let arm = 0; arm < 8; arm++) {
      const ang = (arm / 8) * Math.PI * 2;
      for (let k = 1; k <= 6; k++) {
        const r = 2.6 + k * 0.68;
        const lx = Math.cos(ang) * r;
        const lz = Math.sin(ang) * r;
        const ly = y3 - 0.15 - k * 0.34 + Math.sin(k * 0.45) * 0.15;
        G.d(lx, ly, lz, 0.26, 0.34, 0.26, lanternCols[(arm + k) % lanternCols.length], 2.5);
        G.d(lx, ly + 0.19, lz, 0.16, 0.05, 0.16, G.woodDark);
      }
    }
    F.light(0, y2 + 2.0, 0, 1.0, 0.72, 0.34, 28, true);
    F.collider(3.5, 3.5, 0.3);
  }

  // ==========================================================================
  // 2. ひだまり大芝居小屋 (buildKabukiPlayhouse) — 絵看板＆櫓付き江戸大芝居
  // ==========================================================================
  function buildKabukiPlayhouse(cx, surface, cz, yaw, season, opts) {
    opts = opts || {};
    const A = H.Arch;
    const F = A.makeFrame(cx, surface, cz, yaw, 1.15);
    const G = helpers(F, season);
    const name = opts.name || 'ひだまり大芝居小屋';
    const pal = ['#212838', '#2e384e', '#404e6b'];

    G.podium(5.4, 3.8, 0.95, 4);
    const y1 = 1.07;
    F.box(0, y1 + 1.55, 0, 9.8, 3.10, 6.6, G.plaster);
    G.shoji(0, y1 + 1.30, 3.34, 2.6, 2.0, true, 1.85);
    // Colorful illuminated Kabuki Playbill Boards (絵看板) flanking entrance!
    const muralCols = ['#d93829', '#2b5ea8', '#e8a82e', '#3a8c5c'];
    for (let i = 0; i < 4; i++) {
      const mx = (i < 2 ? -3.6 + i * 1.45 : 2.15 + (i - 2) * 1.45);
      G.d(mx, y1 + 1.75, 3.38, 1.18, 1.55, 0.10, muralCols[i], 0.55);
      G.d(mx, y1 + 1.75, 3.44, 0.65, 0.85, 0.06, '#ffe59c', 0.85);
      G.d(mx, y1 + 2.58, 3.42, 1.26, 0.10, 0.14, G.woodDark);
    }
    // Glowing theater lanterns
    for (let x = -4.2; x <= 4.2; x += 0.84) {
      G.d(x, y1 + 2.75, 3.55, 0.22, 0.30, 0.22, G.lanternGlow, 2.4);
    }
    G.karaHafu(0, y1 + 2.85, 3.72, 1.75, 1.15, pal[0]);
    G.roof(0, y1 + 3.12, 0, 5.1, 3.5, 0.95, 6, pal, false);

    // 2F Grand Gallery + Monumental Roof + Rooftop Kabuki Yagura Drum Turret
    const y2 = y1 + 3.65;
    F.box(0, y2 + 1.25, 0, 8.6, 2.50, 5.6, G.plasterWarm);
    G.shoji(0, y2 + 1.25, 2.84, 6.4, 1.45, true, 1.85);
    G.shoji(0, y2 + 1.25, -2.84, 6.0, 1.4, true, 1.3);
    G.roof(0, y2 + 2.54, 0, 4.5, 3.0, 2.05, 10, pal, true);

    // Iconic Kabuki Drum Turret (芝居櫓) with red-white-gold crest
    const y3 = y2 + 4.55;
    F.box(0, y3 + 0.55, 0.8, 2.2, 1.15, 1.8, G.vermilion);
    G.d(0, y3 + 0.55, 1.74, 1.45, 0.72, 0.08, '#ffe694', 2.1);
    G.roof(0, y3 + 1.15, 0.8, 1.35, 1.15, 0.85, 5, pal, true);

    F.light(0, y1 + 2.5, 4.2, 1.0, 0.76, 0.38, 22, true);
    F.collider(5.8, 4.2, 0.25);
    const doorP = F.pt(0, y1, 4.2);
    A.Scene.enterableBuildings.push({
      name: name, variant: 'kabukiPlayhouse', interiorType: 'ryokan', twoStory: true,
      norenHex: '#b82e24', seed: opts.seed || 305, cx: cx, cy: surface + 4.0, cz: cz,
      doorX: doorP[0], doorY: doorP[1], doorZ: doorP[2], radius: 6.4,
    });
  }

  // ==========================================================================
  // 3. ひだまり湯・宮造り大銭湯 (buildSentouBathhouse) — 唐破風＋大煙突＋ステンドグラス
  // ==========================================================================
  function buildSentouBathhouse(cx, surface, cz, yaw, season, opts) {
    opts = opts || {};
    const A = H.Arch;
    const F = A.makeFrame(cx, surface, cz, yaw, 1.15);
    const G = helpers(F, season);
    const name = opts.name || 'ひだまり湯・老舗銭湯';
    const pal = ['#1c3638', '#264a4d', '#346367'];

    G.podium(5.2, 3.8, 0.90, 4);
    const y1 = 1.02;
    F.box(0, y1 + 1.55, 0, 9.4, 3.10, 6.6, G.plaster);
    G.shoji(0, y1 + 1.30, 3.34, 2.4, 2.0, true, 1.85);
    G.shoji(-3.2, y1 + 1.45, 3.34, 2.2, 1.5, true, 1.55);
    G.shoji(3.2, y1 + 1.45, 3.34, 2.2, 1.5, true, 1.55);
    // Indigo & Vermilion "ゆ" Noren curtains
    for (let n = 0; n < 4; n++) {
      G.d(-0.82 + n * 0.55, y1 + 2.15, 3.55, 0.46, 0.62, 0.06, n < 2 ? '#23427a' : '#b8322a');
    }
    // Sweeping Miyazukuri Kara-Hafu Entrance Gable
    G.karaHafu(0, y1 + 2.85, 3.82, 2.05, 1.35, pal[0]);
    G.roof(0, y1 + 3.12, 0, 4.9, 3.5, 1.45, 8, pal, true);

    // High Bathhouse Clerestory Monitor Roof (湯気抜き高窓) glowing warm amber & steamy teal!
    const y2 = y1 + 4.25;
    F.box(0, y2 + 0.72, -0.2, 6.4, 1.45, 3.2, G.plasterWarm);
    G.shoji(0, y2 + 0.72, 1.44, 5.2, 0.95, true, 1.9);
    G.shoji(0, y2 + 0.72, -1.84, 5.2, 0.95, true, 1.5);
    G.roof(0, y2 + 1.48, -0.2, 3.5, 1.85, 1.35, 7, pal, true);

    // Towering Brick-and-Stone Steaming Bathhouse Chimney (大煙突) at back-right
    const chX = 3.8, chZ = -2.4;
    for (let c = 0; c < 18; c++) {
      const w = 1.15 - c * 0.028;
      G.d(chX, y1 + 0.35 + c * 0.58, chZ, w, 0.55, w, c % 5 === 4 ? G.gold : (c % 2 === 0 ? '#9c4b3a' : '#853c2e'));
    }
    G.d(chX, y1 + 10.95, chZ, 0.85, 0.22, 0.85, G.woodDark);
    A.Scene.steamSpots.push({ x: cx + 3.8, y: surface + 12.2, z: cz - 2.4, rad: 1.8 });

    F.light(0, y1 + 2.4, 4.2, 1.0, 0.80, 0.42, 22, true);
    F.collider(5.5, 4.2, 0.25);
    const doorP = F.pt(0, y1, 4.2);
    A.Scene.enterableBuildings.push({
      name: name, variant: 'sentouBathhouse', interiorType: 'ryokan', twoStory: true,
      norenHex: '#23427a', seed: opts.seed || 306, cx: cx, cy: surface + 3.8, cz: cz,
      doorX: doorP[0], doorY: doorP[1], doorZ: doorP[2], radius: 6.2,
    });
  }

  // ==========================================================================
  // 4. 城下・大名武家屋敷と長屋門 (buildSamuraiNagayamon)
  // ==========================================================================
  function buildSamuraiNagayamon(cx, surface, cz, yaw, season, opts) {
    opts = opts || {};
    const A = H.Arch;
    const F = A.makeFrame(cx, surface, cz, yaw, 1.12);
    const G = helpers(F, season);
    const name = opts.name || '城下・武家屋敷と長屋門';
    const pal = ['#202630', '#2d3542', '#3f4b5c'];

    G.podium(6.2, 3.8, 0.90, 4);
    const y1 = 1.02;
    // Front Monumental Nagayamon Gatehouse (長屋門)
    for (const side of [-1, 1]) {
      F.box(side * 3.55, y1 + 1.45, 2.2, 4.5, 2.90, 2.2, G.plaster);
      // Black timber lower wainscoting & barred Degoshi bay windows (出格子)
      G.d(side * 3.55, y1 + 0.65, 3.34, 4.4, 1.25, 0.12, '#272c36');
      G.shoji(side * 3.55, y1 + 1.65, 3.42, 2.2, 1.15, true, 1.45);
      G.d(side * 1.45, y1 + 1.6, 3.45, 0.24, 0.34, 0.24, G.lanternGlow, 2.2);
    }
    // Grand Central Gate Portal + Golden Clan Crest
    G.d(0, y1 + 2.55, 2.2, 2.9, 0.35, 2.2, G.woodDark);
    G.d(0, y1 + 2.65, 3.36, 0.65, 0.42, 0.10, G.goldBright, 0.55);
    G.roof(0, y1 + 2.95, 2.2, 6.0, 1.35, 1.45, 8, pal, true);

    // Inner 2-Story Daimyo Residence Hall (主屋)
    F.box(0, y1 + 1.50, -1.6, 9.2, 3.0, 3.6, G.plasterWarm);
    G.shoji(0, y1 + 1.45, 0.24, 6.4, 1.6, true, 1.65);
    G.roof(0, y1 + 3.04, -1.6, 4.8, 2.0, 0.95, 5, pal, false);
    const y2 = y1 + 3.55;
    F.box(0, y2 + 1.15, -1.6, 7.6, 2.3, 3.0, G.plaster);
    G.shoji(0, y2 + 1.15, -0.06, 5.4, 1.35, true, 1.75);
    G.roof(0, y2 + 2.34, -1.6, 4.0, 1.7, 1.85, 9, pal, true);

    F.light(0, y1 + 2.4, 3.8, 1.0, 0.80, 0.44, 20, true);
    F.collider(6.5, 4.2, 0.25);
    const doorP = F.pt(0, y1, 3.8);
    A.Scene.enterableBuildings.push({
      name: name, variant: 'samuraiNagayamon', interiorType: 'ryokan', twoStory: true,
      norenHex: '#233859', seed: opts.seed || 307, cx: cx, cy: surface + 3.6, cz: cz,
      doorX: doorP[0], doorY: doorP[1], doorZ: doorP[2], radius: 6.6,
    });
  }

  // ==========================================================================
  // 5. 黄金棚田の大水車小屋 (buildWatermillMillhouse) — 24本スポーク大水車＆光る水路
  // ==========================================================================
  function buildWatermillMillhouse(cx, baseY, cz, yaw, season, opts) {
    opts = opts || {};
    const A = H.Arch;
    const F = A.makeFrame(cx, baseY + 1.0, cz, yaw, 1.25);
    const G = helpers(F, season);
    const name = opts.name || '黄金棚田の大水車小屋';
    const pal = ['#544028', '#6b5234', '#826542'];

    G.podium(3.6, 3.2, 1.05, 5);
    const y1 = 1.17;
    F.box(0, y1 + 1.45, 0, 6.2, 2.90, 5.2, G.plasterWarm);
    for (let x = -3.1; x <= 3.11; x += 1.55) {
      G.d(x, y1 + 1.45, 2.64, 0.16, 2.90, 0.16, G.woodDark);
      G.d(x, y1 + 1.45, -2.64, 0.16, 2.90, 0.16, G.woodDark);
    }
    G.shoji(0, y1 + 1.35, 2.65, 2.6, 1.75, true, 1.85);
    G.shoji(0, y1 + 1.35, -2.65, 3.4, 1.45, true, 1.35);
    // Warm hanging lanterns & stacked golden rice bales (米俵)
    for (const sx of [-1.8, 1.8]) G.d(sx, y1 + 2.25, 2.85, 0.22, 0.30, 0.22, G.lanternGlow, 2.3);
    for (let k = 0; k < 3; k++) G.d(-2.3 + k * 0.52, y1 + 0.28, 3.05, 0.44, 0.42, 0.56, '#d9b563');

    // Grand 24-Spoke Sculpted Timber Waterwheel on Right Side + Glowing Turquoise Water Flume!
    const wx = 3.55, wy = y1 + 1.45;
    G.d(wx - 0.35, wy, 0, 0.85, 0.32, 0.32, G.woodDark); // Axle
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * Math.PI * 2;
      const ry = wy + Math.sin(a) * 1.95;
      const rz = Math.cos(a) * 1.95;
      G.d(wx, ry, rz, 0.46, 0.22, 0.26, i % 2 === 0 ? '#6e4526' : '#58351c');
      if (i % 2 === 0) {
        G.d(wx, wy + Math.sin(a) * 1.0, Math.cos(a) * 1.0, 0.16, 0.14, 0.14, G.woodDark);
      }
      // Sparkling water droplets falling off wheel paddles!
      if (Math.cos(a) > 0.2 && Math.sin(a) < 0.6) {
        G.d(wx, ry - 0.25, rz + 0.18, 0.18, 0.22, 0.18, '#7ceeff', 1.4);
      }
    }
    // Luminous turquoise flume trough feeding top of wheel
    G.d(wx, wy + 2.25, -1.6, 0.55, 0.26, 3.6, G.woodMid);
    G.d(wx, wy + 2.38, -1.6, 0.38, 0.12, 3.5, '#68e8f8', 1.5);

    // Steep Charming Gassho/Irimoya Thatched-Timber Roof
    G.roof(0, y1 + 2.95, 0, 3.4, 2.9, 2.65, 11, pal, true);
    F.light(0, y1 + 2.2, 3.2, 1.0, 0.78, 0.38, 18, true);
    F.collider(4.4, 3.8, 0.3);
  }

  // ==========================================================================
  // 6. 王都港・幻想二層舟屋群 (buildHarborFunaya) — 伊根の舟屋×幻想提灯港
  // ==========================================================================
  function buildHarborFunaya(cx, surface, cz, yaw, season, index, waterY) {
    const A = H.Arch;
    const F = A.makeFrame(cx, surface, cz, yaw, 1.05);
    const G = helpers(F, season);
    const palettes = [
      ['#1e2a3c', '#293a54', '#395174'],
      ['#1d3834', '#274d48', '#356862'],
      ['#36202a', '#4d2b3a', '#683b4f'],
    ];
    const pal = palettes[(index || 0) % palettes.length];
    const hw = 3.1, hd = 2.6;

    // 1F Stone & Timber Boat-Garage Pier Straddling the Harbor Water!
    for (const sx of [-hw + 0.35, hw - 0.35]) {
      F.box(sx, 0.45, 0, 0.72, 2.2, hd * 2, '#5a5650');
      F.box(sx, 1.65, 0, 0.58, 1.4, hd * 2, G.woodMid);
    }
    // Back boathouse wall
    F.box(0, 1.45, -hd + 0.25, hw * 2, 2.6, 0.45, G.woodMid);
    // Floating timber mooring deck + glowing harbor post lanterns
    F.box(0, -0.10, hd + 1.05, hw * 1.9, 0.18, 1.9, '#9e7044');
    for (const sx of [-hw + 0.4, hw - 0.4]) {
      G.d(sx, 0.85, hd + 1.85, 0.16, 1.85, 0.16, G.woodDark);
      G.d(sx, 1.72, hd + 1.85, 0.26, 0.34, 0.26, G.lanternGlow, 2.5);
      G.d(sx, 1.94, hd + 1.85, 0.40, 0.10, 0.40, pal[0]);
    }
    // Glowing water reflection light inside boat slip
    G.d(0, 2.45, 0.4, 0.30, 0.38, 0.30, '#ffe28c', 2.4);

    // 2F Cantilevered Luminous Kyoto-Style Boathouse Residence + Vermilion Balcony
    const y2 = 2.65;
    F.box(0, y2, 0.15, (hw + 0.35) * 2, 0.16, (hd + 0.35) * 2, G.woodDark);
    G.d(0, y2 + 0.40, hd + 0.48, (hw + 0.35) * 2, 0.08, 0.08, G.vermilionBright);
    for (let x = -hw; x <= hw; x += 0.46) {
      G.d(x, y2 + 0.22, hd + 0.48, 0.06, 0.38, 0.06, G.vermilion);
    }
    F.box(0, y2 + 1.20, 0, hw * 2, 2.40, hd * 2, G.plaster);
    G.shoji(0, y2 + 1.20, hd + 0.04, 4.4, 1.45, true, 1.85);
    G.shoji(0, y2 + 1.20, -hd - 0.04, 4.0, 1.35, true, 1.35);
    G.shoji(-hw - 0.04, y2 + 1.20, 0, 3.2, 1.35, false, 1.5);
    G.shoji(hw + 0.04, y2 + 1.20, 0, 3.2, 1.35, false, 1.5);
    // Hanging warm lanterns along 2F eaves
    for (let x = -2.4; x <= 2.4; x += 1.2) {
      G.d(x, y2 + 2.28, hd + 0.52, 0.20, 0.28, 0.20, G.lanternGlow, 2.3);
    }
    G.roof(0, y2 + 2.45, 0, hw + 0.28, hd + 0.28, 1.75, 8, pal, true);

    F.light(0, y2 + 1.4, hd + 1.2, 1.0, 0.78, 0.42, 16, true);
    F.collider(3.3, 3.0, 0.25);
  }

  H.MasterMainTownLandmarks = {
    buildFestivalYagura: buildFestivalYagura,
    buildKabukiPlayhouse: buildKabukiPlayhouse,
    buildSentouBathhouse: buildSentouBathhouse,
    buildSamuraiNagayamon: buildSamuraiNagayamon,
    buildWatermillMillhouse: buildWatermillMillhouse,
    buildHarborFunaya: buildHarborFunaya,
  };
})(window.Hidamari = window.Hidamari || {});
