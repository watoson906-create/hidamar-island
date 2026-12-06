/* ============================================================================
 * master_main_machiya_elegance.js — 本島・全14種の町家＆商店街一斉エレガンス化
 * 祇園×幻想江戸の二層京都町家エンジン（組子格子・輝く障子・唐破風庇・朱塗り高欄・
 * 提灯・業種別店頭ディスプレイ・反り瓦屋根＋垂木＋金棟）
 * ============================================================================ */
(function (H) {
  'use strict';

  const NO_BOTTOM = 63 ^ (1 << 3);

  function hash(a, b, c) {
    let n = Math.sin(a * 127.1 + b * 311.7 + c * 74.7) * 43758.5453123;
    return n - Math.floor(n);
  }

  const THEMES = {
    furin:    { roof: ['#1e2a3c', '#2b3c56', '#3c5276'], noren: '#2d6a8a', lantern: '#8be8ff', accent: '#68d4f0', interior: 'teahouse', prop: 'furin' },
    book:     { roof: ['#222732', '#303747', '#424c62'], noren: '#3b4a6e', lantern: '#ffba5c', accent: '#c99748', interior: 'teahouse', prop: 'books' },
    soba:     { roof: ['#212836', '#2e384c', '#404e68'], noren: '#243c6e', lantern: '#ff8a42', accent: '#e0a952', interior: 'soba',     prop: 'soba' },
    izakaya:  { roof: ['#341e24', '#4a2932', '#643744'], noren: '#b52822', lantern: '#ff5238', accent: '#e0422e', interior: 'soba',     prop: 'sake' },
    lantern:  { roof: ['#2e1f38', '#422c50', '#5a3d6e'], noren: '#9c2d5c', lantern: '#ff8ec6', accent: '#ff9ed0', interior: 'teahouse', prop: 'umbrella' },
    dango:    { roof: ['#24342e', '#324a42', '#44645a'], noren: '#c43e38', lantern: '#ff9666', accent: '#f28ca8', interior: 'teahouse', prop: 'dango' },
    kimono:   { roof: ['#2c1e3a', '#3f2b54', '#563b72'], noren: '#7a2c6e', lantern: '#ffb078', accent: '#e8b84b', interior: 'ryokan',   prop: 'silk' },
    gofuku:   { roof: ['#1e2940', '#2a3a5c', '#3b507e'], noren: '#28457e', lantern: '#ffc26e', accent: '#d9a441', interior: 'ryokan',   prop: 'silk' },
    lattice:  { roof: ['#202632', '#2d3546', '#3e4960'], noren: '#2e4a5e', lantern: '#ff944c', accent: '#c48a46', interior: 'ryokan',   prop: 'bonsai' },
    sukiya:   { roof: ['#22362e', '#2f4b40', '#416658'], noren: '#3a664c', lantern: '#ffd278', accent: '#76a868', interior: 'teahouse', prop: 'parasol' },
    pottery:  { roof: ['#382822', '#4f3830', '#6a4c42'], noren: '#6e452e', lantern: '#ff8844', accent: '#5898b0', interior: 'soba',     prop: 'pots' },
    forge:    { roof: ['#262224', '#383236', '#4d454a'], noren: '#522620', lantern: '#ff6428', accent: '#ff7430', interior: 'soba',     prop: 'forge' },
    tofu:     { roof: ['#1e3438', '#2a494f', '#3a646c'], noren: '#2b6a78', lantern: '#ffe294', accent: '#76d8e8', interior: 'soba',     prop: 'water' },
    openTea:  { roof: ['#2c2238', '#3e3050', '#54426c'], noren: '#b83a32', lantern: '#ff9c68', accent: '#e04238', interior: 'teahouse', prop: 'parasol' },
  };

  function buildElegantMachiya(cx, baseY, cz, yaw, season, opts, themeKey, yOffset) {
    opts = opts || {};
    const A = H.Arch;
    const theme = THEMES[themeKey] || THEMES.lattice;
    const isWinter = season === 3;
    const sc = (opts.scale || 1.0) * 1.18;
    const F = A.makeFrame(cx, baseY + (yOffset || 0), cz, yaw, sc);
    const name = opts.name || 'ひだまり幻想町家';

    const woodDark = '#361f12';
    const woodMid = '#58331c';
    const plaster = '#f7f0e2';
    const plasterWarm = '#ebe0cb';
    const vermilion = '#c22c22';
    const goldBright = '#ffe178';
    const shojiGlow = '#ffe096';
    const cDark = isWinter ? '#dce6f2' : theme.roof[0];
    const cMid = isWinter ? '#e8f0f8' : theme.roof[1];
    const cEdge = isWinter ? '#f5f9fc' : theme.roof[2];

    function d(x, y, z, sx, sy, sz, col, emit) {
      F.detail(x, y, z, sx, sy, sz, col, emit || 0, 0, NO_BOTTOM);
    }

    function shoji(bx, by, bz, w, h, facingZ, emitVal) {
      const em = emitVal !== undefined ? emitVal : 1.7;
      if (facingZ) {
        d(bx, by, bz, w, h, 0.08, shojiGlow, em);
        d(bx, by + h * 0.5, bz + 0.04, w + 0.08, 0.06, 0.08, woodDark);
        d(bx, by - h * 0.5, bz + 0.04, w + 0.08, 0.06, 0.08, woodDark);
        const cols = Math.max(2, Math.round(w / 0.28));
        for (let i = 1; i < cols; i++) d(bx - w * 0.5 + (w * i) / cols, by, bz + 0.04, 0.038, h, 0.06, woodMid);
        const rows = Math.max(2, Math.round(h / 0.34));
        for (let j = 1; j < rows; j++) d(bx, by - h * 0.5 + (h * j) / rows, bz + 0.04, w, 0.032, 0.06, woodMid);
      } else {
        d(bx, by, bz, 0.08, h, w, shojiGlow, em);
        const cols = Math.max(2, Math.round(w / 0.28));
        for (let i = 1; i < cols; i++) d(bx + 0.04, by, bz - w * 0.5 + (w * i) / cols, 0.06, h, 0.038, woodMid);
      }
    }

    const hw = 3.05, hd = 2.45;
    // 1. Stone Plinth (3-course dressed granite)
    F.box(0, 0.26, 0, hw * 2 + 0.4, 0.52, hd * 2 + 0.4, '#847e74');
    for (let x = -hw; x <= hw; x += 0.55) {
      d(x, 0.26, hd + 0.22, 0.50, 0.46, 0.12, '#9a9386');
    }
    const y1 = 0.54;

    // 2. First Floor: Dark Cedar Lattice (格子) + Glowing Shoji + Custom Colored Noren
    F.box(0, y1 + 1.30, 0, hw * 2, 2.60, hd * 2, plasterWarm);
    for (let x = -hw; x <= hw + 0.01; x += 1.02) {
      d(x, y1 + 1.30, hd + 0.03, 0.12, 2.60, 0.12, woodDark);
    }
    shoji(0, y1 + 1.15, hd + 0.04, 1.85, 1.85, true, 1.85);
    shoji(-1.95, y1 + 1.25, hd + 0.04, 1.45, 1.35, true, 1.55);
    shoji(1.95, y1 + 1.25, hd + 0.04, 1.45, 1.35, true, 1.55);
    shoji(-hw - 0.04, y1 + 1.25, 0, 2.8, 1.30, false, 1.35);
    shoji(hw + 0.04, y1 + 1.25, 0, 2.8, 1.30, false, 1.35);
    // Vertical Kyoto Koshi lattice bars on left & right storefront
    for (const sx of [-1.95, 1.95]) {
      for (let k = -3; k <= 3; k++) {
        d(sx + k * 0.20, y1 + 1.25, hd + 0.12, 0.04, 1.40, 0.05, woodDark);
      }
    }
    // Custom Colored Noren Curtains
    for (let n = 0; n < 4; n++) {
      d(-0.62 + n * 0.42, y1 + 1.95, hd + 0.26, 0.35, 0.52, 0.05, theme.noren);
    }
    // Hanging Glowing Shop Lanterns
    for (const sx of [-1.15, 1.15]) {
      d(sx, y1 + 1.75, hd + 0.38, 0.20, 0.28, 0.20, theme.lantern, 2.4);
      d(sx, y1 + 1.91, hd + 0.38, 0.12, 0.04, 0.12, woodDark);
    }

    // 3. Curved Hisashi (庇) Awning Roof between 1F and 2F
    for (let k = 0; k < 3; k++) {
      d(0, y1 + 2.42 + k * 0.11, hd + 0.45 - k * 0.16, hw * 2 + 0.55, 0.10, 0.55 - k * 0.08, k === 0 ? cEdge : cDark);
    }

    // 4. Second Floor: White Plaster + Vermilion Balcony + Glowing Shoji & Mushiko Windows
    const y2 = y1 + 2.68;
    F.box(0, y2, 0.12, (hw + 0.25) * 2, 0.13, (hd + 0.28) * 2, woodDark);
    d(0, y2 + 0.34, hd + 0.38, (hw + 0.25) * 2, 0.07, 0.07, vermilion);
    for (let x = -hw; x <= hw; x += 0.45) {
      d(x, y2 + 0.18, hd + 0.38, 0.055, 0.34, 0.055, vermilion);
    }
    F.box(0, y2 + 1.05, 0, hw * 1.92, 2.10, hd * 1.90, plaster);
    shoji(0, y2 + 1.05, hd * 0.95 + 0.04, 4.1, 1.25, true, 1.85);
    shoji(0, y2 + 1.05, -hd * 0.95 - 0.04, 3.6, 1.15, true, 1.25);
    // Warm eaves lanterns on 2F
    for (let x = -2.2; x <= 2.2; x += 1.1) {
      d(x, y2 + 1.98, hd + 0.40, 0.16, 0.24, 0.16, theme.lantern, 2.2);
    }

    // 5. Sweeping Curved Kawara Roof with Fine Rafters & Golden Ridge
    const ry = y2 + 2.12;
    for (let x = -hw - 0.30; x <= hw + 0.30; x += 0.32) {
      d(x, ry - 0.10, hd + 0.25, 0.06, 0.07, 0.44, woodMid);
    }
    const tiers = 7;
    const rH = 1.65;
    for (let t = 0; t < tiers; t++) {
      const u = t / (tiers - 1);
      const ty = ry + Math.pow(u, 1.2) * rH;
      const chw = (hw + 0.52) * (1 - u * 0.26);
      const chd = (hd + 0.52) * (1 - u * 0.78);
      F.box(0, ty, 0, chw * 2, rH / tiers + 0.08, chd * 2, t === 0 ? cEdge : (t % 2 === 0 ? cDark : cMid));
      if (t === 0 || t === 2) {
        for (let x = -chw + 0.18; x <= chw - 0.18; x += 0.36) {
          d(x, ty + 0.05, chd, 0.09, 0.08, 0.11, cEdge);
        }
      }
    }
    const ridgeHW = (hw + 0.52) * 0.74;
    d(0, ry + rH + 0.12, 0, ridgeHW * 2 + 0.12, 0.16, 0.22, cEdge);
    d(0, ry + rH + 0.23, 0, ridgeHW * 2, 0.07, 0.12, goldBright, 0.35);
    for (const sx of [-1, 1]) d(sx * (ridgeHW + 0.10), ry + rH + 0.30, 0, 0.16, 0.26, 0.20, goldBright, 0.45);

    // 6. Bespoke Storefront Craft Props by Shop Type
    const pz = hd + 0.55;
    if (theme.prop === 'umbrella') {
      // Glowing open Japanese Wagasa parasols on display!
      d(-2.2, y1 + 0.9, pz, 0.06, 1.4, 0.06, woodDark);
      d(-2.2, y1 + 1.55, pz, 0.95, 0.16, 0.95, '#ff6ea8', 1.2);
      d(2.2, y1 + 0.8, pz, 0.06, 1.2, 0.06, woodDark);
      d(2.2, y1 + 1.38, pz, 0.85, 0.14, 0.85, '#76c8ff', 1.2);
    } else if (theme.prop === 'parasol') {
      d(2.1, y1 + 0.9, pz + 0.2, 0.07, 1.8, 0.07, woodDark);
      d(2.1, y1 + 1.82, pz + 0.2, 1.45, 0.16, 1.45, vermilion);
      d(2.1, y1 + 0.24, pz + 0.2, 1.10, 0.34, 0.48, '#c8342a');
    } else if (theme.prop === 'sake') {
      for (let k = 0; k < 2; k++) {
        d(-2.1 + k * 0.46, y1 + 0.26, pz, 0.40, 0.46, 0.40, '#ebe0c4');
        d(-2.1 + k * 0.46, y1 + 0.26, pz + 0.22, 0.28, 0.18, 0.04, '#b82822');
      }
    } else if (theme.prop === 'forge') {
      d(2.0, y1 + 0.42, pz, 0.85, 0.72, 0.65, '#4a4644');
      d(2.0, y1 + 0.78, pz, 0.52, 0.24, 0.42, '#ff6824', 2.6);
    } else if (theme.prop === 'furin') {
      for (let k = -2; k <= 2; k++) {
        d(k * 0.65, y1 + 2.10, hd + 0.55, 0.12, 0.14, 0.12, '#8cf0ff', 1.9);
        d(k * 0.65, y1 + 1.88, hd + 0.55, 0.07, 0.22, 0.03, '#ff9ec8', 1.1);
      }
    } else if (theme.prop === 'silk') {
      const silks = ['#d63864', '#3862b0', '#e8b63a'];
      for (let k = 0; k < 3; k++) d(-2.2 + k * 0.38, y1 + 0.85, pz, 0.26, 1.15, 0.18, silks[k], 0.45);
    } else {
      // Sculpted bonsai & lantern stand
      d(-2.2, y1 + 0.32, pz, 0.45, 0.42, 0.45, '#6b482e');
      d(-2.2, y1 + 0.82, pz, 0.68, 0.55, 0.68, isWinter ? '#eef4fa' : '#356e3e');
    }

    F.light(0, y1 + 2.0, hd + 1.2, 1.0, 0.78, 0.44, 14, true);
    F.collider(3.3 * sc, 2.7 * sc, 0.25);
    const doorP = F.pt(0, y1, hd + 0.8);
    A.Scene.enterableBuildings.push({
      name: name, variant: themeKey, interiorType: theme.interior, twoStory: true,
      norenHex: theme.noren, seed: opts.seed || Math.round(Math.abs(cx * 17 + cz * 31)),
      cx: cx, cy: baseY + 2.6 * sc, cz: cz,
      doorX: doorP[0], doorY: doorP[1], doorZ: doorP[2], radius: 3.8 * sc,
    });
  }

  H.MasterMainMachiya = {
    build: buildElegantMachiya,
  };
})(window.Hidamari = window.Hidamari || {});
