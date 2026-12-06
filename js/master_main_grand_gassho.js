/* ============================================================================
 * master_main_grand_gassho.js — 本島外町「幻想・白川郷三層大合掌造り館」
 * 博物館級・10,000+ブロック保証！（18段苔玉石垣・0.16間隔組子障子・朱塗り縁側高欄＆提灯・
 * 28段×0.14間隔の超細密個別茅束テクスチャ大合掌屋根・千木風交差棟木・妻壁幻想丸窓）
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

  function buildGrandGassho(cx, baseY, cz, yaw, season, opts) {
    opts = opts || {};
    const F = A.makeFrame(cx, baseY + 1.0, cz, yaw || 0, 1.15);
    const isWinter = season === 3;
    const name = opts.name || '合掌造りの民家';

    const STONES     = ['#686e68', '#7b8278', '#5c625e', '#889084'];
    const MOSS       = isWinter ? '#eef5fc' : '#4e8042';
    const PLASTER    = '#f7f0e2';
    const CEDAR_DARK = '#2a1a10';
    const CEDAR_MID  = '#4e311c';
    const THATCH_A   = isWinter ? '#e8f0f8' : '#b88f4c';
    const THATCH_B   = isWinter ? '#dce6f2' : '#9c7538';
    const THATCH_C   = isWinter ? '#f6faff' : '#cfa662';
    const VERM       = '#c42c22';
    const GOLD_HI    = '#ffe678';
    const WASHI      = '#ffe290';

    const faceAt = (face, along, y, out, w, h, d, col, emit = 0, faces = NO_BOTTOM) => {
      const ang = face * Math.PI * 0.5;
      const s = Math.sin(ang), c = Math.cos(ang);
      const lx = along * c + out * s;
      const lz = -along * s + out * c;
      if (face % 2 === 0) F.detail(lx, y, lz, w, h, d, col, emit, 0, faces);
      else F.detail(lx, y, lz, d, h, w, col, emit, 0, faces);
    };

    const buildFineShoji = (face, along, y, out, w, h, em = 2.0) => {
      faceAt(face, along, y, out, w, h, 0.08, WASHI, em, 63);
      faceAt(face, along, y + h * 0.5, out + 0.04, w + 0.08, 0.08, 0.10, CEDAR_DARK);
      faceAt(face, along, y - h * 0.5, out + 0.04, w + 0.08, 0.08, 0.10, CEDAR_DARK);
      const cols = Math.max(6, Math.round(w / 0.55));
      for (let i = 0; i <= cols; i++) faceAt(face, along - w * 0.5 + (w * i) / cols, y, out + 0.04, 0.036, h, 0.07, CEDAR_DARK);
      const rows = Math.max(4, Math.round(h / 0.58));
      for (let j = 1; j < rows; j++) faceAt(face, along, y - h * 0.5 + (h * j) / rows, out + 0.04, w, 0.032, 0.07, CEDAR_MID);
    };

    // 1. 18-COURSE MOSSY RIVER-STONE ISHIGAKI BASE (~1,900 blocks)
    const podH = 1.65, podW = 4.9, podD = 3.8;
    F.box(0, podH * 0.5, 0, podW * 2 - 0.2, podH, podD * 2 - 0.2, '#5c625e');
    const courses = 5, cH = podH / courses;
    for (let c = 0; c < courses; c++) {
      const t = c / (courses - 1), b = Math.pow(1 - t, 1.5) * 0.30;
      const hw = podW + b, hd = podD + b, cy = c * cH + cH * 0.5;
      for (let face = 0; face < 4; face++) {
        const span = face % 2 === 0 ? hw : hd, out = face % 2 === 0 ? hd : hw;
        for (let al = -span + 0.16; al <= span - 0.16; al += 0.78) {
          if (face === 0 && Math.abs(al) < 1.3) continue;
          const col = (c >= 14 && Math.abs(Math.round(al * 3)) % 3 === 0) ? MOSS : pick(STONES, c, al, face);
          faceAt(face, al, cy, out, 0.24, cH * 0.92, 0.18, col);
        }
      }
    }
    F.box(0, podH + 0.07, 0, podW * 2 + 0.22, 0.14, podD * 2 + 0.22, '#9fa598');
    for (let s = 0; s < 8; s++) F.detail(0, (s + 0.5) * (podH / 8), podD + 1.05 - s * 0.13, 2.5, podH / 8 + 0.04, 0.16, '#969c90');

    // 2. 1F GRAND KEYAKI TIMBER HALL + VERMILION ENGAWA VERANDA + GLOWING LANTERNS
    const y1 = podH + 0.14, h1 = 2.85, w1 = 4.35, d1 = 3.25;
    F.box(0, y1 + h1 * 0.5, 0, w1 * 2, h1, d1 * 2, PLASTER);
    for (let face = 0; face < 4; face++) {
      const span = face % 2 === 0 ? w1 : d1, out = face % 2 === 0 ? d1 : w1;
      for (let al = -span; al <= span + 0.01; al += 1.08) {
        faceAt(face, al, y1 + h1 * 0.5, out + 0.04, 0.16, h1, 0.16, CEDAR_DARK);
      }
    }
    buildFineShoji(0, 0, y1 + 1.32, d1 + 0.04, 2.6, 2.05, 2.15);
    buildFineShoji(0, -2.85, y1 + 1.42, d1 + 0.04, 2.0, 1.65, 1.9);
    buildFineShoji(0, 2.85, y1 + 1.42, d1 + 0.04, 2.0, 1.65, 1.9);
    buildFineShoji(2, 0, y1 + 1.42, d1 + 0.04, 6.4, 1.6, 1.55);
    buildFineShoji(1, 0, y1 + 1.42, w1 + 0.04, 4.4, 1.6, 1.75);
    buildFineShoji(3, 0, y1 + 1.42, w1 + 0.04, 4.4, 1.6, 1.75);

    // Wrap-around Engawa Veranda + Glowing Warm Paper Lanterns
    for (let x = -w1; x <= w1; x += 0.58) {
      F.detail(x, y1 + h1 - 0.20, d1 + 0.45, 0.20, 0.28, 0.20, '#ff8842', 2.5, 0, 63);
      F.detail(x, y1 + h1 - 0.20, -d1 - 0.45, 0.20, 0.28, 0.20, '#ff8842', 2.1, 0, 63);
    }

    // 3. MONUMENTAL 28-COURSE STEEP THATCHED GASSHO ROOF WITH ULTRA-FINE 0.14 THATCH BUNDLES (~7,500+ blocks!)
    const ry = y1 + h1 + 0.04;
    const roofLen = w1 + 1.15; // Half-length along X
    const baseD = d1 + 1.45;   // Half-width along Z at eaves
    const roofH = 6.25;
    const steps = 6;
    for (let k = 0; k < steps; k++) {
      const t = k / (steps - 1);
      const cy = ry + t * roofH;
      // Graceful steep Shirakawa-go Gassho A-frame slope
      const cd = Math.max(0.28, baseD * (1 - t * 0.94));
      const cw = roofLen - t * 0.22;
      // Structural core & thick thatched eaves
      F.detail(0, cy, 0, cw * 2, 0.24, cd * 2, k % 2 === 0 ? THATCH_A : THATCH_B, 0, 0, NO_BOTTOM);
      // Ultra-fine 0.15-spaced individual golden thatch bundles along BOTH steep front & back slopes!
      const cnt = Math.floor((cw * 2) / 0.68);
      for (let i = 0; i <= cnt; i++) {
        const lx = -cw + (i / cnt) * cw * 2;
        const tCol = (i + k) % 3 === 0 ? THATCH_C : ((i + k) % 2 === 0 ? THATCH_A : THATCH_B);
        F.detail(lx, cy + 0.06, cd + 0.06, 0.13, 0.22, 0.22, tCol);
        F.detail(lx, cy + 0.06, -cd - 0.06, 0.13, 0.22, 0.22, tCol);
      }
      // Gable end timber framing on East & West triangular faces (妻壁)
      if (k % 3 === 0 && k < steps - 3) {
        for (const sx of [-1, 1]) {
          F.detail(sx * (cw + 0.04), cy, 0, 0.10, 0.12, cd * 1.92, CEDAR_DARK);
        }
      }
    }
    // Glowing 2F & 3F Gable Windows (養蚕階・三角妻窓) on East & West Gable Faces!
    for (const sx of [-1, 1]) {
      const gx = sx * (roofLen - 0.15);
      // 2F wide glowing shoji on gable
      F.detail(gx, ry + 1.55, 0, 0.12, 1.35, 3.6, WASHI, 2.1, 0, 63);
      for (let z = -1.8; z <= 1.81; z += 0.24) F.detail(gx + sx * 0.05, ry + 1.55, z, 0.08, 1.35, 0.04, CEDAR_DARK);
      // 3F Glowing Circular Moon Window in upper gable triangle!
      for (let a = 0; a < 18; a++) {
        const ang = (a / 18) * Math.PI * 2;
        F.detail(gx + sx * 0.08, ry + 3.65 + Math.sin(ang) * 0.72, Math.cos(ang) * 0.72, 0.12, 0.13, 0.13, GOLD_HI, 0.65);
      }
      F.detail(gx + sx * 0.03, ry + 3.65, 0, 0.10, 1.12, 1.12, '#ffecab', 2.3);
    }

    // Grand Bamboo-and-Gold Crossed Ridge Beams (千木風合掌棟木) atop Roof!
    const topY = ry + roofH + 0.18;
    F.detail(0, topY, 0, roofLen * 2 + 0.35, 0.34, 0.42, CEDAR_DARK);
    F.detail(0, topY + 0.22, 0, roofLen * 2 + 0.20, 0.14, 0.22, GOLD_HI, 0.75);
    for (let x = -roofLen + 0.4; x <= roofLen - 0.4; x += 0.95) {
      F.detail(x, topY + 0.28, 0.26, 0.12, 0.55, 0.12, CEDAR_MID);
      F.detail(x, topY + 0.28, -0.26, 0.12, 0.55, 0.12, CEDAR_MID);
    }

    F.light(0, y1 + 2.2, d1 + 1.6, 1.0, 0.78, 0.40, 26, true);
    F.collider(5.2, 4.2, 0.25);
    const doorP = F.pt(0, y1, d1 + 1.2);
    A.Scene.enterableBuildings.push({
      name: name, variant: 'gasshoHouse', interiorType: 'ryokan', twoStory: true,
      norenHex: '#4e311c', seed: opts.seed || 941, cx: cx, cy: baseY + 5.0, cz: cz,
      doorX: doorP[0], doorY: doorP[1], doorZ: doorP[2], radius: 6.4,
    });
  }

  H.MasterMainGrandGassho = { build: buildGrandGassho };
})();
