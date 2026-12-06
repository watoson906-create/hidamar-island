/* ============================================================================
 * master_main_onsen_garden.js — 本島・幻想の翡翠露天岩風呂庭園
 * buildRockBath を完全刷新（苔むす多層岩組み＋竹筧の滝＋光る蓮灯籠＋雪見灯籠＋紅葉桜＋檜デッキ）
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

  function buildFantasticalRockBath(cx, surface, cz, rx, rz, season, index) {
    const A = H.Arch;
    const Scene = A.Scene;
    const F = A.makeFrame(cx, surface, cz, 0, 1.0);
    const isWinter = season === 3;
    const waterY = surface + 0.56;

    const rockCols = ['#4d5552', '#5f6862', '#6e756b', '#444b49', '#7b8072', '#555d57'];
    const mossCol = isWinter ? '#edf4fa' : '#4f7a42';
    const mossHi = isWinter ? '#ffffff' : '#6b9a54';
    const woodDark = '#3a2214';
    const hinoki = '#cfa26d';
    const hinokiLite = '#dfb682';
    const vermilion = '#c42f24';
    const gold = '#f2c84b';
    const tileDark = isWinter ? '#dce6f2' : '#252d3d';

    function d(x, y, z, sx, sy, sz, col, emit, oyaw) {
      F.detail(x, y, z, sx, sy, sz, col, emit || 0, oyaw || 0, NO_BOTTOM);
    }

    // 1. Thermal Water Tiles + Luminous Emerald Underwater Bed
    for (let iz = -Math.ceil(rz); iz <= Math.ceil(rz); iz++) {
      for (let ix = -Math.ceil(rx); ix <= Math.ceil(rx); ix++) {
        if (Math.hypot(ix / rx, iz / rz) > 0.96) continue;
        Scene.waterTiles.push({ x: cx + ix, z: cz + iz, y: waterY, size: 1.0, foam: 0, thermal: true });
      }
    }
    // Glowing emerald-turquoise crystal bath floor & stepped underwater stone ledges
    for (let a = 0; a < 32; a++) {
      const ang = (a / 32) * Math.PI * 2;
      const r1 = 0.65;
      d(Math.cos(ang) * rx * r1, 0.22, Math.sin(ang) * rz * r1, 0.65, 0.28, 0.65, '#38999c', 0.45, -ang);
    }
    d(0, 0.16, 0, rx * 1.45, 0.14, rz * 1.45, '#2b8a8e', 0.55);

    // 2. Multi-Tiered Sculpted Volcanic Boulder Rim (3 dense organic rings, ~420+ micro-rocks)
    const rimSteps = Math.max(44, Math.round(rx * 13));
    for (let tier = 0; tier < 3; tier++) {
      for (let i = 0; i < rimSteps; i++) {
        const a = (i / rimSteps) * Math.PI * 2;
        const x = Math.cos(a) * (rx + (tier === 0 ? 0.18 : tier === 1 ? -0.04 : -0.16));
        const z = Math.sin(a) * (rz + (tier === 0 ? 0.18 : tier === 1 ? -0.04 : -0.16));
        // Leave clean front entry gap for Hinoki steps
        if (z > rz * 0.65 && Math.abs(x) < 1.15) continue;
        const n = hash(i, tier, index * 17 + 3);
        const h = (tier === 0 ? 0.55 : tier === 1 ? 0.42 : 0.30) + n * 0.38;
        const by = tier * 0.26 + h * 0.5;
        const bw = 0.42 + n * 0.36;
        const bd = 0.38 + hash(i, tier, 9) * 0.32;
        d(x, by, z, bw, h, bd, pick(rockCols, i, tier, index), 0, -a + n * 0.4);
        // Lush moss / snow cap on top tier rocks
        if (tier >= 1 && (i + tier) % 2 === 0) {
          d(x, by + h * 0.48, z, bw * 0.78, 0.10, bd * 0.78, n > 0.5 ? mossHi : mossCol, 0, -a);
        }
      }
    }

    // 3. Sculpted Waterfall Cliff & Bamboo Kakehi (筧) Hot Spring Spout at Back-Left
    const wfX = -rx * 0.52, wfZ = -rz * 0.76;
    for (let layer = 0; layer < 7; layer++) {
      const w = 1.85 - layer * 0.18;
      const dep = 1.35 - layer * 0.12;
      for (let k = -2; k <= 2; k++) {
        const jx = wfX + k * (w * 0.22);
        const jz = wfZ + (hash(layer, k, 5) - 0.5) * 0.35;
        d(jx, 0.35 + layer * 0.34, jz, 0.55, 0.44, 0.52, pick(rockCols, layer, k, 11));
        if (layer >= 4) d(jx, 0.58 + layer * 0.34, jz, 0.42, 0.09, 0.42, mossHi);
      }
    }
    // Bamboo water pipe & cascading glowing turquoise hot-spring stream!
    d(wfX + 0.15, 1.88, wfZ + 0.52, 0.18, 0.18, 1.25, '#7a9e48');
    d(wfX + 0.15, 1.88, wfZ + 1.05, 0.22, 0.22, 0.12, '#3d2816');
    for (let drop = 0; drop < 8; drop++) {
      const dy = 1.76 - drop * 0.16;
      const dz = wfZ + 1.15 + drop * 0.06;
      d(wfX + 0.15, dy, dz, 0.22 + drop * 0.02, 0.18, 0.16, drop % 2 === 0 ? '#78f2f5' : '#aefbff', 1.35);
    }
    // Splash ring in water
    for (let s = 0; s < 10; s++) {
      const sa = (s / 10) * Math.PI * 2;
      d(wfX + 0.15 + Math.cos(sa) * 0.45, 0.58, wfZ + 1.55 + Math.sin(sa) * 0.35, 0.16, 0.08, 0.16, '#d8ffff', 1.1);
    }

    // 4. Floating Luminous Water-Lotus Lanterns (幻想の光る蓮灯籠) on the Bath Surface
    const lotuses = [
      [-rx * 0.25, -rz * 0.15, '#ff9ad0'],
      [rx * 0.32, -rz * 0.22, '#ffe082'],
      [rx * 0.08, rz * 0.12, '#ffb2df'],
      [-rx * 0.42, rz * 0.24, '#ffd978'],
    ];
    for (const [lx, lz, petalCol] of lotuses) {
      d(lx, 0.58, lz, 0.46, 0.05, 0.46, '#3c7a48'); // Lily pad
      for (let p = 0; p < 6; p++) {
        const pa = (p / 6) * Math.PI * 2;
        d(lx + Math.cos(pa) * 0.15, 0.66, lz + Math.sin(pa) * 0.15, 0.12, 0.12, 0.12, petalCol, 1.6);
      }
      d(lx, 0.72, lz, 0.12, 0.16, 0.12, '#fff4b8', 2.6); // Glowing golden core
    }

    // 5. Ornate Stone Yukimi-Doro (雪見灯籠) Snow-Viewing Lantern on Right Rim
    const lanX = rx * 0.88, lanZ = -rz * 0.35;
    for (const [dx, dz] of [[-0.22, -0.18], [0.22, -0.18], [0, 0.24]]) {
      d(lanX + dx, 0.75, lanZ + dz, 0.14, 0.72, 0.14, '#928c80');
    }
    d(lanX, 1.16, lanZ, 0.68, 0.14, 0.68, '#a49e90');
    d(lanX, 1.44, lanZ, 0.40, 0.42, 0.40, '#ffdf88', 2.4);
    for (const sx of [-0.18, 0.18]) for (const sz of [-0.18, 0.18]) {
      d(lanX + sx, 1.44, lanZ + sz, 0.07, 0.44, 0.07, '#767168');
    }
    // Wide hexagonal umbrella cap
    d(lanX, 1.72, lanZ, 1.12, 0.14, 1.12, '#868074');
    d(lanX, 1.84, lanZ, 0.82, 0.12, 0.82, '#969084');
    d(lanX, 1.96, lanZ, 0.42, 0.10, 0.42, '#a49e90');
    d(lanX, 2.08, lanZ, 0.18, 0.16, 0.18, gold, 0.5);

    // 6. Ornate Kenninji-gaki Bamboo Privacy Screen (建仁寺垣) with Curved Tiled Coping
    const fenceZ = -rz - 0.88;
    for (let x = -rx - 0.3; x <= rx + 0.3; x += 0.20) {
      d(x, 1.05, fenceZ, 0.15, 2.05, 0.14, (Math.round(x * 5) % 2 === 0) ? '#c29e60' : '#ad894e');
    }
    for (const fy of [0.42, 1.05, 1.68]) {
      d(0, fy, fenceZ + 0.09, rx * 2 + 0.9, 0.10, 0.10, '#5e4326');
    }
    for (let x = -rx - 0.4; x <= rx + 0.4; x += 1.4) {
      d(x, 1.08, fenceZ + 0.04, 0.18, 2.15, 0.22, woodDark);
    }
    // Tiled coping roof atop bamboo fence
    for (let k = 0; k < 3; k++) {
      d(0, 2.14 + k * 0.10, fenceZ, rx * 2 + 1.1 - k * 0.16, 0.10, 0.72 - k * 0.18, tileDark);
    }
    d(0, 2.44, fenceZ, rx * 2 + 0.8, 0.08, 0.14, gold);

    // 7. Overhanging Fantastical Crimson Maple / Glowing Sakura Tree at Back-Right
    const trX = rx * 0.92, trZ = -rz * 0.82;
    for (let seg = 0; seg < 7; seg++) {
      d(trX - seg * 0.14, 0.4 + seg * 0.42, trZ + seg * 0.12, 0.28 - seg * 0.02, 0.48, 0.28 - seg * 0.02, '#4a2c1a');
    }
    const canopyCols = isWinter
      ? ['#eef5fc', '#dce8f5', '#ffffff']
      : (index % 2 === 0 ? ['#ff9ec8', '#ffb8d8', '#ff7fb5'] : ['#e04632', '#f26a3d', '#ff9447']);
    for (let b = 0; b < 24; b++) {
      const ba = (b / 24) * Math.PI * 2;
      const br = 0.55 + hash(b, index, 7) * 1.35;
      const bx = trX - 0.95 + Math.cos(ba) * br;
      const bz = trZ + 0.85 + Math.sin(ba) * br * 0.85;
      const by = 2.95 + hash(b, index, 19) * 0.95;
      d(bx, by, bz, 0.62, 0.40, 0.62, pick(canopyCols, b, index, 23), isWinter ? 0 : 0.22);
    }

    // 8. Hinoki Cypress Bathing Deck, Entry Steps, Wooden Buckets & Glowing Lantern Posts
    d(0, 0.20, rz + 0.75, 2.65, 0.40, 0.95, hinoki);
    d(0, 0.42, rz + 0.42, 2.35, 0.24, 0.58, hinokiLite);
    // Plank grooves
    for (let x = -1.1; x <= 1.1; x += 0.28) {
      d(x, 0.41, rz + 0.75, 0.04, 0.04, 0.92, '#9a7246');
    }
    // Hinoki bath buckets (湯桶) + folded white towels + glowing path lanterns
    for (const side of [-1, 1]) {
      const bx = side * (rx - 0.65), bz = rz + 0.68;
      // Hinoki stool & bucket
      d(bx, 0.18, bz, 0.42, 0.28, 0.28, hinokiLite);
      d(bx + side * 0.42, 0.22, bz - 0.08, 0.32, 0.26, 0.32, hinoki);
      d(bx + side * 0.42, 0.22, bz - 0.08, 0.34, 0.05, 0.34, '#c79748');
      d(bx, 0.36, bz, 0.26, 0.07, 0.20, '#f8f6f0'); // Folded towel
      // Glowing wooden garden lantern post
      const px = side * 1.48, pz = rz + 0.98;
      d(px, 0.48, pz, 0.14, 0.96, 0.14, woodDark);
      d(px, 1.06, pz, 0.26, 0.32, 0.26, '#ffe08a', 2.2);
      d(px, 1.28, pz, 0.42, 0.12, 0.42, tileDark);
      // Steam emitters
      Scene.steamSpots.push({ x: cx + side * rx * 0.42, y: waterY + 0.16, z: cz, rad: 2.5 });
    }
    Scene.steamSpots.push({ x: cx, y: waterY + 0.20, z: cz - rz * 0.2, rad: 2.8 });
    F.light(0, 1.6, 0, 0.52, 0.96, 0.92, 16, true);

    const entry = [
      [cx, surface + 0.052, cz + rz + 1.25],
      [cx, surface + 0.44, cz + rz + 0.72],
      [cx, surface + 0.58, cz + rz + 0.28],
      [cx, waterY - 0.01, cz + rz - 0.56],
    ];
    return [
      { x: cx - rx * 0.38, y: waterY - 0.18, z: cz + 0.72, yaw: 0.35, entry: entry },
      { x: cx + rx * 0.34, y: waterY - 0.18, z: cz + 0.55, yaw: -0.35, entry: entry },
    ];
  }

  H.MasterMainOnsenGarden = { build: buildFantasticalRockBath };
})(window.Hidamari = window.Hidamari || {});
