// Snow Onsen Valley, catalogue edition v71. Geometry is the source of placement and navigation bounds.
(() => {
  'use strict';

  const H = (window.Hidamari = window.Hidamari || {});
  const { clamp, lerp, hash3, hexToRgb } = H.Math;
  const E = H.Engine;
  const A = H.Arch;

  const FRONT_FACE = 1 << 4;
  const NO_BACK = 63 ^ (1 << 5);
  const NO_BOTTOM = 63 ^ (1 << 3);

  function addBox(cx, cy, cz, sx, sy, sz, hex, emit = 0, yaw = 0, ao = 0.96, faces = 63) {
    A.Scene.microBoxes.push({
      cx, cy, cz, sx, sy, sz, yaw, pitch: 0, roll: 0,
      col: hexToRgb(hex), emit, ao, faces
    });
  }

  function addLight(x, y, z, hex = '#ffbe66', rad = 11.0, gain = 0.32) {
    const [r, g, b] = hexToRgb(hex);
    A.Scene.staticLights.push({ x, y, z, r, g, b, rad, gain });
  }

  function addSteam(F, lx, ly, lz) {
    if (!A.Scene || !A.Scene.steamSpots) return;
    const p = F.pt(lx, ly, lz);
    A.Scene.steamSpots.push({ x: p[0], y: p[1], z: p[2] });
  }

  function registerObstacle(obstacles, cx, cz, hw, hd) {
    obstacles.push({ minX: cx - hw, maxX: cx + hw, minZ: cz - hd, maxZ: cz + hd });
  }

  // =========================================================================
  // FINE CRAFT JOINERY HELPERS (leveraging H.Arch + 0.08-0.25m sub-voxels)
  // =========================================================================
  function addSnowRoof(F, yBase, hw, hd, steps, pal, snowTier, opts) {
    if (H.MasterSnowArch) return H.MasterSnowArch.buildSnowRoofAdapter(F, yBase, hw, hd, steps, pal, snowTier, opts);
    return A.buildRoof(F, yBase, hw, hd, steps, pal, snowTier, opts);
  }

  function addFineShoji(F, lx, ly, lz, w, h, d, normalYaw = 0) {
    if (H.MasterSnowArch) { H.MasterSnowArch.buildKumikoShoji(F, lx, ly, lz, w, h, normalYaw); return; }
    A.buildShoji(F, lx, ly, lz, Math.abs(Math.sin(normalYaw)) > 0.5 ? d : w, h,
      Math.abs(Math.sin(normalYaw)) > 0.5 ? w : d, normalYaw, '#452a19');
  }

  function addLeadedStainedGlass(F, lx, ly, lz, w, h, d, normalYaw = 0) {
    const nx = Math.sin(normalYaw), nz = Math.cos(normalYaw);
    const rx = Math.cos(normalYaw), rz = -Math.sin(normalYaw);
    // Strict layered relief: ivory glow (+0.00) < jewel panes (+0.032) < vertical lead (+0.062) < horizontal lead (+0.092)
    F.detail(lx, ly, lz, w, h, d, '#ffe4a8', 1.48, normalYaw);
    const jewels = ['#d84038', '#429a66', '#3d74c4', '#f2b83a', '#a854a8', '#e66838'];
    const cols = 4, rows = 3, cw = w / cols, ch = h / rows;
    const jOff = d * 0.5 + 0.016;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        if (r === 1 && (c === 1 || c === 2)) continue; // keep center warm amber-gold glow
        const tx = -w * 0.5 + (c + 0.5) * cw;
        const ty = ly - h * 0.5 + (r + 0.5) * ch;
        const hex = jewels[(r * 5 + c * 2) % jewels.length];
        F.detail(lx + rx * tx + nx * jOff, ty, lz + rz * tx + nz * jOff, cw - 0.05, ch - 0.05, 0.032, hex, 1.38, normalYaw, NO_BACK);
      }
    }
    const vOff = d * 0.5 + 0.040;
    const hOff = d * 0.5 + 0.070;
    for (let c = 0; c <= cols; c++) {
      const tx = -w * 0.5 + c * cw;
      F.detail(lx + rx * tx + nx * vOff, ly, lz + rz * tx + nz * vOff,
        c === 0 || c === cols ? 0.08 : 0.042, h + 0.05, 0.044, '#2b2019', 0, normalYaw, NO_BACK);
    }
    for (let r = 0; r <= rows; r++) {
      const ty = ly - h * 0.5 + r * ch;
      F.detail(lx + nx * hOff, ty, lz + nz * hOff,
        w + 0.06, r === 0 || r === rows ? 0.08 : 0.042, 0.044, '#2b2019', 0, normalYaw, NO_BACK);
    }
  }

  function addMasonryPlinth(F, hw, hd, yTop = 0.52, baseCol = '#7a808c', snowRim = true) {
    if (H.MasterSnowArch) { H.MasterSnowArch.buildAshlarPlinth(F, hw, hd, yTop, snowRim); return; }
    F.detail(0, yTop * 0.5, 0, hw * 2 + 0.36, yTop, hd * 2 + 0.36, baseCol, 0, 0, NO_BOTTOM);
    const courses = 2, ch = yTop / courses;
    for (let c = 0; c < courses; c++) {
      const y = (c + 0.5) * ch;
      const nx = Math.max(3, Math.round((hw * 2) / 0.85));
      for (let i = 0; i < nx; i++) {
        const bx = lerp(-hw + 0.25, hw - 0.25, i / Math.max(1, nx - 1));
        const col = (i + c) % 2 === 0 ? '#9298a4' : '#707580';
        F.detail(bx, y, hd + 0.20, 0.72, ch - 0.04, 0.12, col, 0, 0, NO_BACK);
        F.detail(bx, y, -hd - 0.20, 0.72, ch - 0.04, 0.12, col, 0, 0, NO_BACK);
      }
    }
    if (snowRim) {
      F.detail(0, 0.11, hd + 0.34, hw * 2 + 0.78, 0.22, 0.42, '#eaf0fa', 0, 0, NO_BOTTOM);
      F.detail(0, 0.11, -hd - 0.34, hw * 2 + 0.78, 0.22, 0.42, '#dce5f4', 0, 0, NO_BOTTOM);
    }
  }

  function addBalcony(F, yFloor, hw, hd, depth = 0.75, railCol = '#b83226', floorCol = '#52321e') {
    if (H.MasterSnowArch) { H.MasterSnowArch.buildMasterBalcony(F, yFloor, hw, hd, depth, railCol, floorCol, false); return; }
    F.detail(0, yFloor, hd + depth * 0.5, hw * 2 + 0.55, 0.13, depth, floorCol, 0, 0, NO_BOTTOM);
    F.detail(0, yFloor + 0.56, hd + depth - 0.06, hw * 2 + 0.55, 0.11, 0.12, railCol);
    F.detail(0, yFloor + 0.31, hd + depth - 0.06, hw * 2 + 0.50, 0.07, 0.052, railCol);
    const n = Math.max(5, Math.round((hw * 2) / 0.70));
    for (let i = 0; i <= n; i++) {
      F.detail(lerp(-hw - 0.22, hw + 0.22, i / n), yFloor + 0.285, hd + depth - 0.06, 0.085, 0.44, 0.085, railCol);
    }
    for (const sx of [-1, 1]) {
      F.detail(sx * (hw + 0.22), yFloor + 0.56, hd + depth * 0.5 - 0.06, 0.12, 0.11, Math.max(0.15, depth - 0.12), railCol);
      F.detail(sx * (hw + 0.22), yFloor + 0.285, hd + depth * 0.5, 0.085, 0.44, 0.085, railCol);
    }
  }

  function addMasonryCliff(x1, z1, x2, z2, yBot, yTop, seed = 1) {
    const dx = x2 - x1, dz = z2 - z1, len = Math.hypot(dx, dz);
    if (len < 1.0 || yTop <= yBot) return;
    const yaw = Math.atan2(dx, dz);
    const courses = Math.max(3, Math.round((yTop - yBot) / 0.98));
    const ch = (yTop - yBot) / courses;
    const stones = ['#8d8e92', '#7b7e86', '#9da0a8', '#70747d'];
    addBox((x1 + x2) / 2, (yBot + yTop) / 2, (z1 + z2) / 2, 1.45, yTop - yBot, len, '#6c7078', 0, yaw);
    for (let c = 0; c < courses; c++) {
      const y = yBot + (c + 0.5) * ch, bw = 1.0, offset = (c % 2) * (bw * 0.5);
      for (let d = offset; d < len - 0.25; d += bw) {
        const seg = Math.min(bw - 0.08, len - d), t = (d + seg * 0.5) / len;
        addBox(x1 + dx * t, y, z1 + dz * t, 1.68, ch - 0.06, seg, stones[Math.floor(hash3(c * 13 + seed, Math.round(d), 7) * 4)], 0, yaw);
      }
    }
    addBox((x1 + x2) / 2, yTop + 0.13, (z1 + z2) / 2, 1.88, 0.28, len + 0.2, '#f2f6fc', 0, yaw);
  }

  // Crisp Main-Island-Quality Stone Stairs w/ Continuous Cheek Curbs & Pitched Handrails (ZERO end garbage!)
  function addSnowStoneStairs(x1, y1, z1, x2, y2, z2, halfW = 2.1) {
    const dx = x2 - x1, dy = y2 - y1, dz = z2 - z1;
    const horiz = Math.hypot(dx, dz);
    const yaw = Math.atan2(dx, dz);
    const steps = Math.max(10, Math.ceil(Math.max(horiz * 1.5, Math.abs(dy) * 2.8)));
    const nx = Math.cos(yaw), nz = -Math.sin(yaw);
    const treadD = (horiz / steps) * 1.24;
    const pitchAngle = -Math.atan2(dy, horiz);
    const slopeLen = Math.hypot(horiz, dy);
    const count = Math.max(3, Math.round(halfW * 1.7));
    const tileW = (halfW * 2) / count;
    const cols = ['#d6e1ec', '#e8f0f8', '#c6d4e2'];

    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const sx = lerp(x1, x2, u), sy = lerp(y1, y2, u), sz = lerp(z1, z2, u);
      const baseH = Math.max(0.40, sy - Math.min(y1, y2) + 0.36);
      addBox(sx, Math.min(y1, y2) + baseH * 0.5 - 0.36, sz, halfW * 2, baseH, treadD, '#8c8a84', 0, yaw);
      for (let j = 0; j < count; j++) {
        const tu = (j + 0.5) * tileW - halfW;
        addBox(sx + nx * tu, sy + 0.02, sz + nz * tu, tileW - 0.03, 0.085, treadD * 0.80, cols[(j * 2 + i) % 3], 0, yaw, 0.96, NO_BOTTOM);
      }
      // Clean stepped stone stringer curbs flush with stairs (no overhanging tall blocks!)
      for (const side of [-1, 1]) {
        const off = (halfW + 0.24) * side;
        addBox(sx + nx * off, sy + 0.14, sz + nz * off, 0.44, 0.42, treadD * 0.84, cols[(i + 1) % 3], 0, yaw);
        // Subtle timber handrail posts on stair body only (i in 1..steps-1)
        if (i >= 1 && i <= steps - 1 && i % 4 === 0) {
          addBox(sx + nx * off, sy + 0.56, sz + nz * off, 0.15, 0.56, 0.15, '#b63b30', 0, yaw);
        }
      }
    }
    // Single continuous pitched handrail + snow ribbon neatly connecting bottom to top
    const mx = (x1 + x2) * 0.5, my = (y1 + y2) * 0.5 + 0.92, mz = (z1 + z2) * 0.5;
    for (const side of [-1, 1]) {
      const off = (halfW + 0.24) * side;
      A.Scene.microBoxes.push({
        cx: mx + nx * off, cy: my, cz: mz + nz * off, sx: 0.20, sy: 0.14, sz: slopeLen + 0.2,
        yaw, pitch: pitchAngle, roll: 0, col: hexToRgb('#b63b30'), emit: 0, ao: 0.96, faces: 63
      });
      A.Scene.microBoxes.push({
        cx: mx + nx * off, cy: my + 0.12, cz: mz + nz * off, sx: 0.22, sy: 0.10, sz: slopeLen + 0.1,
        yaw, pitch: pitchAngle, roll: 0, col: hexToRgb('#f3f7fc'), emit: 0, ao: 0.98, faces: 63
      });
    }
    return {
      minX: Math.min(x1, x2) - halfW - 0.5,
      maxX: Math.max(x1, x2) + halfW + 0.5,
      minZ: Math.min(z1, z2) - 0.6,
      maxZ: Math.max(z1, z2) + 0.6,
    };
  }

  // =========================================================================
  // SHEET 1: 5 HERO LANDMARKS
  // =========================================================================

  // 1. 油屋風の四階建て大湯殿 (aburaya.jpg 基準：石垣基壇＋1F/3F唐破風＋暗青瓦に雪庇＋黄金障子＋外階段＋金鯱)
  function buildGrandYuyaPalace(cx, baseY, cz, yaw = 0, scale = 1.0) {
    const F = A.makeFrame(cx, baseY, cz, yaw, scale);
    const pal = A.ROOF_PALETTES[4];
    const verm = '#b83224', vermBright = '#c9402e', plaster = '#efe3cc', timber = '#3c2315';
    const slate = '#2d3645', slateHi = '#3d485a', snow = '#f2f7fd', gold = '#e8ba48';

    // Crisp ashlar stone masonry plinth + wide central stone entry stairs
    addMasonryPlinth(F, 8.2, 6.8, 1.38, '#7a808b', true);
    for (let s = 0; s < 5; s++) {
      const sy = 0.16 + s * 0.26, sz = 8.45 - s * 0.36;
      F.detail(0, sy, sz, 3.3, 0.28, 0.42, s % 2 ? '#989ea9' : '#858b96', 0, 0, NO_BOTTOM);
      for (const sx of [-1.85, 1.85]) {
        F.detail(sx, sy + 0.12, sz, 0.36, 0.38, 0.44, '#7d838e');
        if (s >= 2) F.detail(sx, sy + 0.36, sz, 0.30, 0.10, 0.36, snow);
      }
    }
    // 1F Perimeter vermilion engawa railings on plinth (open at front stairs)
    for (const side of [-1, 1]) {
      F.detail(side * 4.85, 1.94, 6.72, 5.9, 0.11, 0.12, verm);
      F.detail(side * 4.85, 1.66, 6.72, 5.8, 0.065, 0.055, verm);
      for (let i = 0; i <= 7; i++) {
        F.detail(side * lerp(2.05, 7.65, i / 7), 1.66, 6.72, 0.085, 0.48, 0.085, verm);
      }
      F.detail(side * 7.82, 1.94, 0, 0.12, 0.11, 13.3, verm);
      F.detail(side * 7.82, 1.66, 0, 0.055, 0.065, 13.1, verm);
      for (let z = -6.0; z <= 6.0; z += 1.5) F.detail(side * 7.82, 1.66, z, 0.085, 0.48, 0.085, verm);
      A.buildPaperLantern(F, side * 2.15, 3.05, 7.35, 0.32, 0.46, '#ff6834', 0.24);
    }

    // 4-Story Hero Aburaya Main Tower (dark slate upturned kawara roofs + sculpted white snow drifts + glowing golden shoji!)
    let curY = 1.38;
    const specs = [
      { hw: 5.5, hd: 4.5, fh: 2.55, wall: verm,       roofTiers: 3, balcony: false },
      { hw: 4.8, hd: 3.9, fh: 2.38, wall: plaster,    roofTiers: 3, balcony: true  },
      { hw: 4.1, hd: 3.3, fh: 2.24, wall: vermBright, roofTiers: 3, balcony: true  },
      { hw: 3.2, hd: 2.6, fh: 1.88, wall: verm,       roofTiers: 5, balcony: true  },
    ];
    for (let s = 0; s < specs.length; s++) {
      const sp = specs[s];
      const wBot = s === 0 ? curY : curY - 0.48;
      const wH = (curY + sp.fh) - wBot;
      F.detail(0, wBot + wH * 0.5, 0, sp.hw * 2, wH, sp.hd * 2, sp.wall, 0, 0, NO_BOTTOM);
      // Recessed timber/vermilion corner & bay columns (+0.025, never piercing shoji!)
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
        F.detail(sx * (sp.hw - 0.02), wBot + wH * 0.5, sz * (sp.hd - 0.02), 0.24, wH, 0.24, verm);
      }
      if (sp.balcony) {
        addBalcony(F, curY + 0.04, sp.hw, sp.hd, 0.72, verm, timber);
        // Side balconies on 2F-4F matching aburaya.jpg
        for (const side of [-1, 1]) {
          F.detail(side * (sp.hw + 0.36), curY + 0.04, 0, 0.72, 0.13, sp.hd * 2 + 0.2, timber, 0, 0, NO_BOTTOM);
          F.detail(side * (sp.hw + 0.66), curY + 0.60, 0, 0.12, 0.11, sp.hd * 2 + 0.2, verm);
          F.detail(side * (sp.hw + 0.66), curY + 0.35, 0, 0.055, 0.07, sp.hd * 2, verm);
          for (let z = -sp.hd; z <= sp.hd + 0.05; z += 0.85) {
            F.detail(side * (sp.hw + 0.66), curY + 0.325, z, 0.085, 0.44, 0.085, verm);
          }
        }
      }
      // Glowing golden shoji bays (+0.055 front face, crisp against vermilion)
      if (s === 0) {
        addFineShoji(F, -3.55, curY + 1.18, sp.hd + 0.015, 2.55, 1.48, 0.08, 0);
        addFineShoji(F,  3.55, curY + 1.18, sp.hd + 0.015, 2.55, 1.48, 0.08, 0);
      } else if (s === 3) {
        // 4F continuous golden clerestory shoji strip
        addFineShoji(F, 0, curY + sp.fh * 0.52, sp.hd + 0.015, sp.hw * 1.62, sp.fh * 0.56, 0.08, 0);
      } else {
        addFineShoji(F, -sp.hw * 0.46, curY + sp.fh * 0.54, sp.hd + 0.015, sp.hw * 0.68, sp.fh * 0.56, 0.08, 0);
        addFineShoji(F,  sp.hw * 0.46, curY + sp.fh * 0.54, sp.hd + 0.015, sp.hw * 0.68, sp.fh * 0.56, 0.08, 0);
      }
      addFineShoji(F, 0, curY + sp.fh * 0.54, -sp.hd - 0.015, sp.hw * 1.44, sp.fh * 0.54, 0.08, Math.PI);
      for (const side of [-1, 1]) {
        addFineShoji(F, side * (sp.hw + 0.015), curY + sp.fh * 0.54, 0, sp.hd * 1.38, sp.fh * 0.54, 0.08, side * Math.PI * 0.5);
      }
      for (const sx of [-1, 1]) {
        A.buildPaperLantern(F, sx * (sp.hw + 0.72), curY + sp.fh - 0.34, sp.hd + 0.68, 0.28, 0.40, '#ff6834', 0.24);
      }
      // Dark indigo-slate tiled roofs (season=0 keeps dark kawara tiles visible!) + sculpted white snow drifts
      const roofTop = addSnowRoof(F, curY + sp.fh + 0.08, sp.hw, sp.hd, sp.roofTiers, pal, 0, {
        form: 'irimoya', stepH: 0.32, eaveX: 1.05, eaveZ: 0.98, goldCaps: s === 3, shachihoko: s === 3
      });
      // Sculpted snow drifts resting on dark slate eaves & corners (matching aburaya.jpg!)
      const eaveY = curY + sp.fh + 0.28;
      for (const sz of [-1, 1]) {
        F.detail(-sp.hw * 0.58, eaveY + 0.05, sz * (sp.hd + 0.62), sp.hw * 0.78, 0.16, 0.88, snow);
        F.detail( sp.hw * 0.52, eaveY + 0.05, sz * (sp.hd + 0.62), sp.hw * 0.64, 0.16, 0.82, snow);
      }
      if (s === 3) {
        // Grand top roof snow blanket patches + front & side carved vermilion gable lattice + golden crest
        F.detail(0.45, roofTop - 0.78, sp.hd * 0.55, sp.hw * 1.15, 0.20, 1.35, snow);
        F.detail(-0.55, roofTop - 0.52, -sp.hd * 0.45, sp.hw * 1.10, 0.20, 1.25, snow);
        F.detail(0, roofTop - 0.18, 0, sp.hw * 1.15, 0.18, 0.48, snow);
        // Central front Irimoya gable with vermilion latticework & gold ornament
        for (let g = 0; g < 3; g++) {
          const gw = 1.95 - g * 0.55, gy = curY + sp.fh + 0.58 + g * 0.34;
          F.detail(0, gy, sp.hd + 0.15, gw * 2, 0.32, 0.24, vermBright);
          F.detail(0, gy, sp.hd + 0.29, gw * 1.75, 0.07, 0.06, gold);
        }
        // Extra front/back gable golden shachihoko
        for (const sz of [-1, 1]) F.detail(0, roofTop - 0.02, sz * (sp.hd * 0.58), 0.28, 0.46, 0.32, gold, 0.22);
      }
      curY += sp.fh + 0.72;
    }

    // Helper for authentic curved Karahafu (唐破風) entrance & 3F balcony arches with snow cap & golden gegyo
    const addKarahafu = (yArch, zCenter, halfSpan, depth) => {
      const segs = 13;
      for (let i = 0; i < segs; i++) {
        const u = (i - (segs - 1) * 0.5) / ((segs - 1) * 0.5); // -1..1
        const x = u * halfSpan;
        const arch = Math.cos(u * Math.PI * 0.5);
        const y = yArch + arch * arch * 0.78;
        const segW = (halfSpan * 2) / segs + 0.06;
        F.detail(x, y, zCenter, segW, 0.18, depth, i % 2 ? slate : slateHi);
        if (Math.abs(u) < 0.78) F.detail(x, y + 0.15, zCenter + 0.04, segW * 0.96, 0.15, depth * 0.84, snow);
        F.detail(x, y - 0.13, zCenter + depth * 0.5 - 0.04, segW * 0.82, 0.09, 0.08, gold, 0.18);
      }
      // Carved golden gegyo pendant under peak
      F.detail(0, yArch + 0.42, zCenter + depth * 0.44, 0.85, 0.38, 0.14, gold, 0.28);
      F.detail(0, yArch + 0.96, zCenter + depth * 0.42, 0.34, 0.26, 0.34, slate);
    };

    // 1F Grand Karahafu Entrance Porch + Cream Noren + Warm Glow Doors
    F.detail(0, 2.52, 4.95, 3.3, 2.25, 1.35, '#ffbe52', 1.72);
    for (const sx of [-1.52, 1.52]) F.detail(sx, 2.65, 5.65, 0.28, 2.55, 0.28, verm);
    A.buildNoren(F, 0, 3.45, 5.72, 2.75, 0.85, '#f2e8d4', 5);
    addKarahafu(3.85, 5.55, 2.35, 1.85);

    // 3F Projecting Karahafu Balcony Pavilion (signature detail of aburaya.jpg!)
    const y3 = 1.38 + 2.55 + 0.72 + 2.38 + 0.72;
    F.detail(0, y3 + 1.05, 3.65, 3.1, 2.05, 1.05, vermBright, 0, 0, NO_BOTTOM);
    addFineShoji(F, 0, y3 + 1.05, 4.20, 2.25, 1.32, 0.08, 0);
    addBalcony(F, y3 + 0.04, 1.65, 4.18, 0.68, verm, timber);
    addKarahafu(y3 + 2.15, 4.35, 2.15, 1.55);

    // Right-Side Exterior Vermilion Staircase Tower (matching aburaya.jpg right facade!)
    for (let st = 0; st < 8; st++) {
      const sy = 1.52 + st * 0.36, sz = 2.6 - st * 0.48;
      F.detail(6.15, sy, sz, 1.15, 0.20, 0.52, verm);
      F.detail(6.68, sy + 0.42, sz, 0.10, 0.72, 0.10, vermBright);
    }
    F.detail(6.15, 4.35, -1.25, 1.35, 0.22, 1.45, timber);
    for (const sz of [-1.85, -0.65]) F.detail(6.68, 2.90, sz, 0.20, 3.10, 0.20, verm);
    const stairPos = F.pt(6.15, 0, -1.25);
    const Fst = A.makeFrame(stairPos[0], stairPos[1], stairPos[2], yaw, scale);
    addSnowRoof(Fst, 5.65, 0.95, 1.05, 2, pal, 0, { form: 'kirizuma', stepH: 0.26, eaveX: 0.45, eaveZ: 0.45, goldCaps: false });
    F.detail(6.15, 6.22, -1.25, 1.45, 0.15, 1.45, snow);

    F.light(0, 3.4, 6.6, 1.0, 0.72, 0.30, 18.0, true, 0, 0.46);
    F.light(0, 8.8, 5.2, 1.0, 0.76, 0.34, 16.0, true, 0, 0.38);
    F.collider(9.2, 8.6, 0.5);
    return { x: cx, y: baseY, z: cz, hw: 9.2 * scale, hd: 8.6 * scale, kind: 'grand_yuya_palace' };
  }

  // 2. 雪見の五重塔 (ZERO-GAP 5-Story Snow Pagoda matching H.Arch.buildPagoda + 20 corner lanterns!)
  function buildSnowFiveStoryPagoda(cx, baseY, cz, yaw = 0, navOut = null) {
    if (H.MasterSnowArch) return H.MasterSnowArch.buildMasterSnowPagoda(cx, baseY, cz, yaw, navOut);
    const F = A.makeFrame(cx, baseY, cz, yaw, 1.0);
    const pal = A.ROOF_PALETTES[4];
    const verm = '#c63226', plaster = '#f5efe2', timber = '#462a18', gold = '#f2c444';
    addMasonryPlinth(F, 4.0, 4.0, 0.95, '#7e8490', true);
    for (let i = 0; i < 4; i++) F.detail(0, 0.18 + i * 0.22, 4.6 - i * 0.36, 2.6, 0.24, 0.40, '#a2a7b2', 0, 0, NO_BOTTOM);

    let curY = 0.95, previousRoof = null;
    const tierRecords = [];
    for (let t = 0; t < 5; t++) {
      const hw=2.85-t*0.28, th=2.20-t*0.10;
      const wallBot=t ? previousRoof.base-0.14 : curY;
      const wallTop=curY+th;
      F.detail(0,(wallBot+wallTop)/2,0,hw*2,wallTop-wallBot,hw*2,plaster);
      for(const sx of [-1,1])for(const sz of [-1,1])
        F.detail(sx*hw,(wallBot+wallTop)/2,sz*hw,0.22,wallTop-wallBot,0.22,verm);
      addBalcony(F,curY+0.04,hw,hw,0.55,verm,timber);
      for(const face of [0,Math.PI/2,Math.PI,-Math.PI/2]) {
        const side=Math.abs(Math.sin(face))>0.5;
        A.buildShoji(F,Math.sin(face)*(hw+0.04),curY+th*0.55,Math.cos(face)*(hw+0.04),
          side?0.10:hw*1.25,th*0.48,side?hw*1.25:0.10,face);
      }
      const roofBase=wallTop+0.07, courses=[];
      // Explicit 0.18m courses: their dimensions, not a guessed buildRoof return value, determine the next wall base.
      for(let row=0;row<6;row++) {
        const radius=lerp(hw+1.08,0.42,row/5), y=roofBase+row*0.18;
        F.detail(0,y,0,radius*2,0.20,radius*2,row%2?'#e1eaf6':'#f3f8ff');
        for(const side of [-1,1]) {
          F.detail(0,y-0.075,side*(radius-0.04),radius*2,0.09,0.12,timber);
          F.detail(side*(radius-0.04),y-0.075,0,0.12,0.08,Math.max(0.2,radius*2-0.24),timber);
          if(row===0)for(let i=-5;i<=5;i++) {
            F.detail(i*radius/5.8,y-0.20,side*(radius-0.28),0.09,0.14,0.60,verm);
            F.detail(side*(radius-0.28),y-0.20,i*radius/5.8,0.60,0.14,0.09,verm);
          }
        }
        for(const sx of [-1,1])for(const sz of [-1,1])
          F.detail(sx*(radius-0.12),y+0.10,sz*(radius-0.12),0.34,0.17,0.34,'#f7fbff');
        courses.push({halfW:radius,bottom:baseY+y-0.10,top:baseY+y+0.10});
      }
      for(const sx of [-1,1])for(const sz of [-1,1])
        A.buildPaperLantern(F,sx*(hw+0.86),roofBase-0.40,sz*(hw+0.86),0.26,0.42,'#ff9f44',0.20);
      tierRecords.push({tier:t+1,halfW:hw,wallBot:baseY+wallBot,wallTop:baseY+wallTop,
        roofBot:baseY+roofBase-0.10,roofTop:baseY+roofBase+1.0,courses});
      previousRoof={base:roofBase};
      curY=roofBase+0.48;
    }
    if(navOut)navOut.pagodaTiers=tierRecords;
    const spireY=tierRecords[4].roofTop-baseY-0.12;
    F.detail(0,spireY,0,0.84,0.34,0.84,gold);
    F.detail(0,spireY+1.85,0,0.18,3.8,0.18,gold,0.35);
    for(let r=0;r<9;r++)F.detail(0,spireY+0.45+r*0.32,0,0.82-r*0.045,0.09,0.82-r*0.045,gold,0.35);
    F.detail(0,spireY+3.8,0,0.26,0.48,0.26,'#ffe079',0.5);
    F.light(0, 4.2, 2.8, 1.0, 0.72, 0.32, 16.0, true, 0, 0.38);
    F.collider(4.2, 4.2, 0.45);
    return { x: cx, y: baseY, z: cz, hw: 4.2, hd: 4.2, kind: 'snow_five_story_pagoda' };
  }

  // 3. 銅緑青屋根の雪見大社＋赤い鳥居と石灯籠
  function buildSnowCopperShrine(cx, baseY, cz, yaw = 0) {
    if (H.MasterSnowArch && H.MasterSnowArch.buildMasterSnowCopperShrine) return H.MasterSnowArch.buildMasterSnowCopperShrine(cx, baseY, cz, yaw);
    const F = A.makeFrame(cx, baseY, cz, yaw, 1.0);
    const pal = A.ROOF_PALETTES[6];
    const verm = '#c63226', plaster = '#f5eedc', snow = '#f4f8fd', timber = '#5c3620';
    addMasonryPlinth(F, 4.6, 3.8, 0.82, '#7d838e', true);
    addBalcony(F, 0.86, 3.6, 2.7, 0.72, verm, timber);
    F.detail(0, 2.25, 0, 6.8, 2.7, 4.9, plaster, 0, 0, NO_BOTTOM);
    for (const x of [-3.4, -1.85, 1.85, 3.4]) {
      F.detail(x, 2.25, 2.415, 0.28, 2.7, 0.12, verm);
      F.detail(x, 2.25, -2.415, 0.28, 2.7, 0.12, verm);
    }
    addFineShoji(F, 0, 2.25, 2.465, 3.2, 1.65, 0.08, 0);
    for (const side of [-1, 1]) addFineShoji(F, side * 3.415, 2.25, 0, 2.4, 1.35, 0.08, side * Math.PI * 0.5);
    const rTop = addSnowRoof(F, 3.72, 3.6, 2.6, 4, pal, 0, { form: 'irimoya', stepH: 0.34, eaveX: 1.05, eaveZ: 1.0, goldCaps: true });
    for (const sz of [-1, 1]) {
      F.detail(0, 3.92, sz * 2.95, 7.2, 0.16, 1.25, snow);
      F.detail(sz * 1.8, 4.55, sz * 1.55, 2.6, 0.14, 1.05, snow);
    }
    F.detail(0, rTop - 0.35, 0, 4.2, 0.18, 0.65, snow);
    F.detail(0, 3.35, 3.3, 2.8, 0.45, 1.15, '#e8bc44', 0.25);
    const sPorchPos = F.pt(0, 0, 3.15);
    const FsPorch = A.makeFrame(sPorchPos[0], sPorchPos[1], sPorchPos[2], yaw, 1.0);
    addSnowRoof(FsPorch, 3.65, 1.5, 0.72, 2, pal, 3, { form: 'kirizuma', stepH: 0.24, eaveX: 0.4, eaveZ: 0.4, goldCaps: false });
    for (const sx of [-1.75, 1.75]) F.detail(sx, 2.1, 4.65, 0.36, 4.1, 0.36, verm);
    F.detail(0, 3.65, 4.65, 4.5, 0.28, 0.34, verm);
    F.detail(0, 4.18, 4.65, 5.2, 0.34, 0.46, verm);
    F.detail(0, 4.44, 4.65, 5.6, 0.22, 0.52, '#22262e');
    F.detail(0, 4.62, 4.65, 5.3, 0.16, 0.44, snow);
    for (const sx of [-2.85, 2.85]) {
      F.detail(sx, 0.9, 4.85, 0.68, 1.2, 0.68, '#8d929c');
      F.detail(sx, 1.75, 4.85, 0.48, 0.48, 0.48, '#ffd270', 1.85);
      F.detail(sx, 2.15, 4.85, 0.85, 0.20, 0.85, snow);
    }
    F.light(0, 2.6, 4.2, 1.0, 0.72, 0.34, 13.0, true, 0, 0.34);
    F.collider(4.8, 5.4, 0.45);
    return { x: cx, y: baseY, z: cz, hw: 4.8, hd: 5.4, kind: 'snow_copper_shrine' };
  }

  // 4. 大提灯が下がる二階建て朱塗り楼門
  function buildSnowRomonGate(cx, baseY, cz, yaw = 0) {
    if (H.MasterSnowArch) return H.MasterSnowArch.buildMasterSnowRomon(cx, baseY, cz, yaw);
    const F = A.makeFrame(cx, baseY, cz, yaw, 1.0);
    const pal = A.ROOF_PALETTES[4];
    const verm = '#c83024', plaster = '#f5eee0', greenLat = '#2f6a46';
    F.detail(-3.6, 0.16, 0, 2.2, 0.32, 3.4, '#848994', 0, 0, NO_BOTTOM);
    F.detail( 3.6, 0.16, 0, 2.2, 0.32, 3.4, '#848994', 0, 0, NO_BOTTOM);
    for (const sx of [-4.2, -2.0, 2.0, 4.2]) for (const sz of [-1.25, 1.25]) {
      F.detail(sx, 1.95, sz, 0.38, 3.55, 0.38, verm);
    }
    for (const side of [-1, 1]) {
      F.detail(side * 3.1, 1.85, 0, 1.8, 3.1, 2.2, plaster);
      F.detail(side * 3.1, 1.25, 1.12, 1.5, 1.35, 0.16, greenLat);
      F.detail(side * 3.1, 2.25, 1.12, 1.4, 1.05, 0.12, '#3d2618');
    }
    F.detail(0, 3.35, 0, 0.25, 0.55, 0.25, '#22242a');
    F.detail(0, 3.05, 0, 1.25, 0.24, 1.25, '#22242a');
    F.detail(0, 2.15, 0, 1.72, 1.68, 1.72, '#e63324', 2.05);
    F.detail(0, 2.15, 0.90, 0.52, 0.92, 0.06, '#1c1816', 0, 0, FRONT_FACE);
    F.detail(0, 1.25, 0, 1.22, 0.22, 1.22, '#22242a');
    addSnowRoof(F, 3.72, 4.4, 1.4, 2, pal, 3, { stepH: 0.30, eaveX: 0.75, eaveZ: 0.75, goldCaps: false });
    addBalcony(F, 4.35, 4.1, 1.25, 0.65, verm, '#4c2c18');
    F.detail(0, 5.45, 0, 7.6, 2.15, 2.4, plaster, 0, 0, NO_BOTTOM);
    for (const sx of [-3.8, -1.5, 1.5, 3.8]) F.detail(sx, 5.45, 1.18, 0.28, 2.15, 0.10, verm);
    addFineShoji(F, 0, 5.45, 1.215, 2.5, 1.35, 0.08, 0);
    F.detail(0, 6.2, 1.44, 1.15, 0.55, 0.12, '#e8bc44', 0.3);
    addSnowRoof(F, 6.68, 3.9, 1.3, 4, pal, 3, { form: 'irimoya', stepH: 0.34, eaveX: 1.05, eaveZ: 0.95, goldCaps: true });
    F.light(0, 2.2, 0, 1.0, 0.52, 0.24, 14.0, true, 0, 0.42);
    F.collider(4.6, 2.2, 0.45);
    return { x: cx, y: baseY, z: cz, hw: 4.6, hd: 2.2, kind: 'snow_romon_gate' };
  }

  // 5. 石垣基壇の鐘楼
  function buildSnowBellTower(cx, baseY, cz, yaw = 0) {
    const F = A.makeFrame(cx, baseY, cz, yaw, 1.0);
    const pal = A.ROOF_PALETTES[5];
    const wood = '#5e3b23';
    addMasonryPlinth(F, 2.55, 2.55, 1.45, '#7e838e', true);
    F.detail(0, 1.52, 0, 5.2, 0.18, 5.2, '#f2f6fc');
    for (const sx of [-1.65, 1.65]) for (const sz of [-1.65, 1.65]) {
      F.detail(sx, 3.05, sz, 0.34, 3.15, 0.34, wood);
      F.detail(sx, 1.65, sz, 0.46, 0.28, 0.46, '#9096a2');
    }
    F.detail(0, 4.35, 1.65, 3.5, 0.24, 0.24, wood);
    F.detail(0, 4.35, -1.65, 3.5, 0.24, 0.24, wood);
    F.detail(1.65, 4.35, 0, 0.24, 0.24, 3.5, wood);
    F.detail(-1.65, 4.35, 0, 0.24, 0.24, 3.5, wood);
    F.detail(0, 3.95, 0, 0.26, 0.85, 0.26, '#333b37');
    F.detail(0, 3.15, 0, 1.05, 1.35, 1.05, '#3b4a43');
    F.detail(0, 2.52, 0, 1.22, 0.28, 1.22, '#2d3933');
    F.detail(0, 2.75, 0.92, 0.22, 0.22, 2.35, '#865834');
    F.detail(0, 3.55, 1.55, 0.05, 1.6, 0.05, '#c8b288');
    addSnowRoof(F, 4.65, 2.0, 2.0, 4, pal, 3, { form: 'kirizuma', stepH: 0.32, eaveX: 0.95, eaveZ: 0.85, goldCaps: false });
    F.collider(2.8, 2.8, 0.4);
    return { x: cx, y: baseY, z: cz, hw: 2.8, hd: 2.8, kind: 'snow_bell_tower' };
  }

  // =========================================================================
  // SHEET 2: 5 CANAL RYOKANS & VILLAGE HOMES
  // =========================================================================

  // 6. 銀山温泉風の木造四階建て本館旅館 (Museum-Grade Notoya-style: peek-inside lobby, karahafu porch, kote-e plaster reliefs, vermilion balconies, rooftop watchtower & icicles)
  function buildGinzanFourStoryRyokan(cx, baseY, cz, yaw = 0, stories = 4) {
    if (H.MasterSnowArch) return H.MasterSnowArch.buildMasterGinzanRyokan(cx, baseY, cz, yaw, stories);
    const F = A.makeFrame(cx, baseY, cz, yaw, 1.0);
    const pal = A.ROOF_PALETTES[0];
    const hw = 3.95, hd = 3.45, fh = 2.28;
    const wood = '#382012', timber = '#52301b', plaster = '#efe5d1', plasterWarm = '#e6d8be';
    const verm = '#b82e24', gold = '#dfb556', snow = '#f2f7fd', ice = '#cfe8f8', tatami = '#b8a86a';
    addMasonryPlinth(F, hw, hd, 0.56, '#7c828d', true);
    // Stone entrance steps
    for (let s = 0; s < 3; s++) {
      F.detail(0, 0.12 + s * 0.16, hd + 0.92 - s * 0.28, 2.8, 0.18, 0.34, s % 2 ? '#989fa9' : '#89909b', 0, 0, NO_BOTTOM);
    }

    let y = 0.56;
    for (let f = 0; f < stories; f++) {
      const isGround = f === 0;
      const isTop = f === stories - 1;
      const wallCol = isGround ? '#4c2e1b' : (f % 2 === 1 ? plaster : plasterWarm);

      if (isGround) {
        // Recessed peek-inside 1F genkan & warm tatami lobby (visible through open shoji & noren!)
        F.detail(0, y + fh * 0.5, -0.35, hw * 2 - 0.12, fh, hd * 2 - 0.72, wallCol, 0, 0, NO_BOTTOM);
        F.detail(0, y + 0.08, hd - 0.36, 2.75, 0.12, 0.74, tatami, 0, 0, NO_BOTTOM);
        F.detail(0, y + 0.65, hd - 0.58, 1.65, 0.42, 0.42, '#6d4428'); // Reception choba counter
        F.detail(0, y + 1.12, hd - 0.55, 0.34, 0.44, 0.34, '#ffcf76', 0.34); // Glowing lobby andon lamp
        // Left & right 1F wing bays with fine senbon-goshi vertical wooden lattice
        for (const side of [-1, 1]) {
          F.detail(side * 2.65, y + fh * 0.5, hd - 0.34, 2.58, fh, 0.72, '#5a3620', 0, 0, NO_BOTTOM);
          addFineShoji(F, side * 2.65, y + 1.18, hd + 0.055, 1.65, 1.28, 0.08, 0);
          for (let lx = -0.75; lx <= 0.76; lx += 0.25) {
            F.detail(side * 2.65 + lx, y + 1.18, hd + 0.115, 0.045, 1.32, 0.045, wood);
          }
        }
        // Entrance shoji backdrop + indigo & vermilion noren + gold ryokan plaque
        addFineShoji(F, 0, y + 1.10, hd - 0.68, 2.35, 1.88, 0.08, 0);
        A.buildNoren(F, 0, y + 1.88, hd + 0.18, 2.35, 0.78, '#283d5e', 4);
        F.detail(0, y + 2.18, hd + 0.26, 1.48, 0.36, 0.10, '#2a1a10');
        F.detail(0, y + 2.18, hd + 0.32, 1.32, 0.24, 0.04, gold, 0.26);

        // Sweeping Karahafu entrance porch roof with curved snow cap & hanging lanterns
        for (let k = -4; k <= 4; k++) {
          const u = k / 4, archY = Math.cos(u * Math.PI * 0.5) * 0.36;
          F.detail(k * 0.42, y + fh + 0.14 + archY, hd + 0.52, 0.46, 0.16, 1.25, '#2b323c');
          F.detail(k * 0.42, y + fh + 0.28 + archY, hd + 0.52, 0.48, 0.14, 1.22, snow);
        }
        F.detail(0, y + fh + 0.46, hd + 1.08, 0.34, 0.26, 0.12, gold, 0.18); // Karahafu gegyo ornament
        for (const sx of [-1.42, 1.42]) {
          F.detail(sx, y + fh * 0.5, hd + 0.88, 0.18, fh, 0.18, wood);
          A.buildPaperLantern(F, sx, y + fh - 0.42, hd + 0.96, 0.26, 0.38, '#ffbe55', 0.32);
        }
        // Twin Taisho cast-iron gas lamps flanking the entrance
        for (const gx of [-3.35, 3.35]) {
          F.detail(gx, y + 0.22, hd + 1.05, 0.36, 0.44, 0.36, '#23262e');
          F.detail(gx, y + 1.48, hd + 1.05, 0.13, 2.45, 0.13, '#1f2229');
          F.detail(gx, y + 2.86, hd + 1.05, 0.40, 0.44, 0.40, '#ffd982', 0.38);
          F.detail(gx, y + 3.16, hd + 1.05, 0.48, 0.12, 0.48, '#23262e');
          F.detail(gx, y + 3.26, hd + 1.05, 0.36, 0.10, 0.36, snow);
        }
      } else {
        // Upper stories: crisp shikkui plaster + exposed dark timber beams & columns
        F.detail(0, y + fh * 0.5, 0, hw * 2, fh, hd * 2, wallCol, 0, 0, NO_BOTTOM);
        F.detail(0, y + fh - 0.08, 0, hw * 2 + 0.14, 0.16, hd * 2 + 0.14, wood);
        F.detail(0, y + 0.08, 0, hw * 2 + 0.12, 0.14, hd * 2 + 0.12, timber);
        for (let x = -hw; x <= hw + 0.05; x += 1.96) {
          F.detail(x, y + fh * 0.5, hd + 0.035, 0.18, fh, 0.10, wood);
          F.detail(x, y + fh * 0.5, -hd - 0.035, 0.18, fh, 0.10, wood);
        }
        // Sculpted open vermilion balcony with individual balusters & snow-dusted handrail
        addBalcony(F, y + 0.06, hw, hd, 0.82, verm, wood);
        F.detail(0, y + 0.92, hd + 0.80, hw * 2 + 0.16, 0.10, 0.16, snow);
        // Fine shoji windows with warm amber glow + central circular marumado window on 3F!
        if (f === 2) {
          addFineShoji(F, -2.28, y + 1.18, hd + 0.055, 2.35, 1.30, 0.08, 0);
          addFineShoji(F,  2.28, y + 1.18, hd + 0.055, 2.35, 1.30, 0.08, 0);
          // Signature round marumado moon-window & colorful Ginzan Kote-e plaster relief
          F.detail(0, y + 1.22, hd + 0.06, 1.12, 1.12, 0.10, wood);
          F.detail(0, y + 1.22, hd + 0.11, 0.86, 0.86, 0.06, '#ffd27a', 0.34);
          F.detail(0, y + 1.22, hd + 0.15, 0.06, 0.86, 0.04, wood);
          F.detail(0, y + 1.22, hd + 0.15, 0.86, 0.06, 0.04, wood);
        } else {
          addFineShoji(F, -1.92, y + 1.18, hd + 0.055, 3.02, 1.30, 0.08, 0);
          addFineShoji(F,  1.92, y + 1.18, hd + 0.055, 3.02, 1.30, 0.08, 0);
        }
        // Kote-e colored plaster relief crest under top eaves
        if (isTop) {
          F.detail(0, y + fh - 0.34, hd + 0.08, 1.65, 0.34, 0.08, '#c94338');
          F.detail(0, y + fh - 0.34, hd + 0.13, 0.92, 0.20, 0.05, gold, 0.22);
          F.detail(-0.56, y + fh - 0.34, hd + 0.13, 0.24, 0.22, 0.05, '#3b7a5e');
          F.detail( 0.56, y + fh - 0.34, hd + 0.13, 0.24, 0.22, 0.05, '#3b7a5e');
        }
        // Hanging red lanterns under each story's eave
        for (const lx of [-hw - 0.25, -1.9, 1.9, hw + 0.25]) {
          A.buildPaperLantern(F, lx, y + fh - 0.32, hd + 0.56, 0.22, 0.34, '#ffae48', 0.30);
        }
      }

      // Full 4-sided detailing: side & rear shoji windows, vertical timber posts & snow ledges
      for (const side of [-1, 1]) {
        F.detail(side * (hw + 0.035), y + fh * 0.5, 0, 0.10, fh, 0.18, wood);
        addFineShoji(F, side * (hw + 0.055), y + 1.18, -1.25, 1.65, 1.15, 0.08, side * Math.PI * 0.5);
        addFineShoji(F, side * (hw + 0.055), y + 1.18,  1.25, 1.65, 1.15, 0.08, side * Math.PI * 0.5);
        if (f > 0) {
          F.detail(side * (hw + 0.24), y + 0.08, 0, 0.42, 0.12, hd * 1.9, timber);
          F.detail(side * (hw + 0.24), y + 0.18, 0, 0.44, 0.10, hd * 1.9, snow);
        }
      }
      addFineShoji(F, -1.85, y + 1.18, -hd - 0.055, 2.65, 1.15, 0.08, Math.PI);
      addFineShoji(F,  1.85, y + 1.18, -hd - 0.055, 2.65, 1.15, 0.08, Math.PI);
      y += fh;
    }

    // Grand snow-blanketed main roof + exposed rafters + glistening eaves icicles + rooftop Notoya lantern watchtower!
    for (let rx = -hw - 0.7; rx <= hw + 0.75; rx += 0.65) {
      F.detail(rx, y + 0.04, hd + 0.58, 0.12, 0.14, 1.15, wood);
      F.detail(rx, y + 0.04, -hd - 0.58, 0.12, 0.14, 1.15, wood);
      // Delicate shimmering icicles along front eave
      if (Math.abs(Math.round(rx * 2)) % 2 === 0) {
        const icLen = 0.34 + (Math.abs(Math.sin(rx * 3.1)) * 0.32);
        F.detail(rx, y - icLen * 0.5 - 0.02, hd + 0.92, 0.07, icLen, 0.07, ice, 0.12);
      }
    }
    const roofTop = addSnowRoof(F, y + 0.16, hw, hd, 5, pal, 3, { form: 'irimoya', stepH: 0.32, eaveX: 1.05, eaveZ: 0.98, goldCaps: true });
    // Rooftop lantern cupola (Ginzan Notoya signature dormer watchtower)
    const cupY = roofTop - 0.35;
    F.detail(0, cupY + 0.55, 0.25, 2.15, 1.15, 1.85, plaster);
    for (const sx of [-1.06, 1.06]) F.detail(sx, cupY + 0.55, 1.18, 0.14, 1.15, 0.14, verm);
    addFineShoji(F, 0, cupY + 0.55, 1.22, 1.55, 0.72, 0.08, 0);
    addSnowRoof(F, cupY + 1.18, 1.18, 1.02, 3, pal, 3, { form: 'hogyo', stepH: 0.24, eaveX: 0.45, eaveZ: 0.45, goldCaps: true });

    F.light(0, 3.2, hd + 1.8, 1.0, 0.72, 0.36, 14.0, true, 0, 0.36);
    F.light(0, y - 1.2, hd + 1.4, 1.0, 0.68, 0.34, 12.0, true, 0, 0.28);
    F.collider(hw + 0.8, hd + 1.2, 0.45);
    return { x: cx, y: baseY, z: cz, hw: hw + 1.0, hd: hd + 1.3, kind: 'ginzan_four_story_ryokan' };
  }

  // 7. 大正ロマン風レンガ＆クリーム漆喰ホテル (Museum-Grade: arched brick entrance, wrought-iron balconies, bay windows, dormer roofs & copper-spire clock tower)
  function buildTaishoRetroHotel(cx, baseY, cz, yaw = 0) {
    if (H.MasterSnowArch) return H.MasterSnowArch.buildMasterTaishoHotel(cx, baseY, cz, yaw);
    const F = A.makeFrame(cx, baseY, cz, yaw, 1.0);
    const pal = A.ROOF_PALETTES[5];
    const hw = 4.2, hd = 3.6, brick = '#8e4531', brickDark = '#6b3121', cream = '#f4ebd8', trim = '#452a1b';
    const stone = '#d4cab5', iron = '#232730', copper = '#3d746b', gold = '#dfb556', snow = '#f2f7fd', ice = '#cfe8f8';
    addMasonryPlinth(F, hw, hd, 0.56, '#7a808c', true);
    for (let s = 0; s < 3; s++) {
      F.detail(0, 0.12 + s * 0.16, hd + 0.85 - s * 0.26, 2.7, 0.18, 0.32, s % 2 ? '#a2a7b0' : '#8e949f', 0, 0, NO_BOTTOM);
    }

    // 1F warm red brick with stone corner quoins & arched grand porch
    F.detail(0, 1.88, 0, hw * 2, 2.62, hd * 2, brick, 0, 0, NO_BOTTOM);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      for (let q = 0; q < 5; q++) F.detail(sx * (hw + 0.04), 0.84 + q * 0.50, sz * (hd + 0.04), 0.44, 0.26, 0.44, q % 2 ? stone : brickDark);
    }
    F.detail(0, 3.22, 0, hw * 2 + 0.42, 0.26, hd * 2 + 0.42, stone);
    F.detail(0, 3.38, 0, hw * 2 + 0.44, 0.08, hd * 2 + 0.44, snow);
    addLeadedStainedGlass(F, 0, 1.88, hd + 0.055, 2.25, 2.15, 0.08, 0);
    addLeadedStainedGlass(F, -2.75, 1.88, hd + 0.055, 1.48, 1.32, 0.08, 0);
    addLeadedStainedGlass(F,  2.75, 1.88, hd + 0.055, 1.48, 1.32, 0.08, 0);
    // Stone portico pillars & brass globe lamps
    for (const sx of [-1.45, 1.45]) {
      F.detail(sx, 1.88, hd + 0.68, 0.28, 2.62, 0.28, stone);
      F.detail(sx, 2.38, hd + 0.94, 0.32, 0.34, 0.32, '#ffdc86', 0.36);
      F.detail(sx, 2.60, hd + 0.94, 0.38, 0.08, 0.38, iron);
    }
    F.detail(0, 3.20, hd + 0.42, 3.4, 0.28, 0.86, stone);

    // 2F & 3F cream plaster with crisp dark half-timbering, central bay window & wrought-iron balconies
    F.detail(0, 5.56, 0, hw * 2, 4.44, hd * 2, cream, 0, 0, NO_BOTTOM);
    for (let x = -hw; x <= hw + 0.05; x += 2.1) {
      F.detail(x, 5.56, hd + 0.035, 0.18, 4.44, 0.08, trim);
      F.detail(x, 5.56, -hd - 0.035, 0.18, 4.44, 0.08, trim);
    }
    F.detail(0, 5.56, hd + 0.04, hw * 2 + 0.12, 0.18, 0.08, trim);
    F.detail(0, 7.66, 0, hw * 2 + 0.22, 0.20, hd * 2 + 0.22, trim);

    // Projecting central 2F-3F bay window tower with snow-capped mini gable
    F.detail(0, 5.42, hd + 0.46, 3.15, 4.05, 0.92, cream);
    for (const sx of [-1.54, 1.54]) F.detail(sx, 5.42, hd + 0.92, 0.16, 4.05, 0.12, trim);
    F.detail(0, 5.45, hd + 0.94, 3.22, 0.16, 0.10, trim);
    addLeadedStainedGlass(F, 0, 4.42, hd + 0.96, 2.05, 1.42, 0.08, 0);
    addLeadedStainedGlass(F, 0, 6.45, hd + 0.96, 2.05, 1.38, 0.08, 0);
    F.detail(0, 7.52, hd + 0.56, 3.45, 0.24, 1.15, copper);
    F.detail(0, 7.68, hd + 0.56, 3.50, 0.14, 1.18, snow);

    // Side windows + wrought-iron balconies on 2F & 3F
    for (const fy of [4.45, 6.45]) {
      addLeadedStainedGlass(F, -2.72, fy, hd + 0.055, 1.42, 1.28, 0.08, 0);
      addLeadedStainedGlass(F,  2.72, fy, hd + 0.055, 1.42, 1.28, 0.08, 0);
      for (const sx of [-2.72, 2.72]) {
        F.detail(sx, fy - 0.72, hd + 0.38, 1.82, 0.10, 0.72, stone);
        F.detail(sx, fy - 0.16, hd + 0.72, 1.82, 0.08, 0.08, iron);
        F.detail(sx, fy - 0.08, hd + 0.72, 1.84, 0.08, 0.10, snow);
        for (let b = -0.82; b <= 0.83; b += 0.27) F.detail(sx + b, fy - 0.44, hd + 0.72, 0.05, 0.52, 0.05, iron);
      }
      addLeadedStainedGlass(F, -2.1, fy, -hd - 0.055, 1.6, 1.22, 0.08, Math.PI);
      addLeadedStainedGlass(F,  2.1, fy, -hd - 0.055, 1.6, 1.22, 0.08, Math.PI);
    }
    for (const side of [-1, 1]) {
      addLeadedStainedGlass(F, side * (hw + 0.055), 4.55, -1.25, 1.45, 1.28, 0.08, side * Math.PI * 0.5);
      addLeadedStainedGlass(F, side * (hw + 0.055), 4.55,  1.25, 1.45, 1.28, 0.08, side * Math.PI * 0.5);
      addLeadedStainedGlass(F, side * (hw + 0.055), 6.45, -1.25, 1.45, 1.28, 0.08, side * Math.PI * 0.5);
      addLeadedStainedGlass(F, side * (hw + 0.055), 6.45,  1.25, 1.45, 1.28, 0.08, side * Math.PI * 0.5);
    }

    // Icicles under main roof eaves
    for (let ix = -hw - 0.4; ix <= hw + 0.45; ix += 0.9) {
      F.detail(ix, 7.56, hd + 0.72, 0.07, 0.42, 0.07, ice, 0.12);
    }
    addSnowRoof(F, 7.82, hw, hd, 4, pal, 3, { form: 'irimoya', stepH: 0.34, eaveX: 0.92, eaveZ: 0.88, goldCaps: true });

    // Central Clock Tower w/ glowing faces, copper spire & golden finial
    F.detail(0, 9.10, 0, 2.45, 2.55, 2.45, cream);
    for (const sx of [-1.22, 1.22]) for (const sz of [-1.22, 1.22]) F.detail(sx, 9.10, sz, 0.18, 2.55, 0.18, trim);
    F.detail(0, 10.35, 0, 2.70, 0.22, 2.70, stone);
    for (const dir of [0, Math.PI * 0.5, Math.PI, -Math.PI * 0.5]) {
      const nx = Math.sin(dir), nz = Math.cos(dir);
      F.detail(nx * 1.26, 9.18, nz * 1.26, 1.38, 1.38, 0.08, gold, 0.22, dir);
      F.detail(nx * 1.315, 9.18, nz * 1.315, 1.10, 1.10, 0.04, '#fff4ce', 0.36, dir, NO_BACK);
      F.detail(nx * 1.355, 9.31, nz * 1.355, 0.09, 0.42, 0.032, iron, 0, dir, NO_BACK);
      F.detail(nx * 1.390 + Math.cos(dir) * 0.16, 9.18, nz * 1.390 - Math.sin(dir) * 0.16, 0.34, 0.08, 0.032, iron, 0, dir, NO_BACK);
    }
    addSnowRoof(F, 10.50, 1.34, 1.34, 3, pal, 3, { form: 'hogyo', stepH: 0.30, eaveX: 0.48, eaveZ: 0.48, goldCaps: true });
    F.detail(0, 12.15, 0, 0.12, 1.35, 0.12, gold, 0.22);
    F.detail(0.28, 12.65, 0, 0.58, 0.18, 0.06, gold, 0.25); // Golden weathervane

    F.light(0, 3.0, hd + 1.8, 1.0, 0.76, 0.40, 14.0, true, 0, 0.36);
    F.light(0, 9.3, 1.8, 1.0, 0.84, 0.45, 11.0, true, 0, 0.28);
    F.collider(hw + 0.6, hd + 1.1, 0.45);
    return { x: cx, y: baseY, z: cz, hw: hw + 0.8, hd: hd + 1.1, kind: 'taisho_retro_hotel' };
  }

  // 8. 雪の平屋温泉旅館
  function buildSnowFlatOnsenInn(cx, baseY, cz, yaw = 0) {
    if (H.MasterSnowArch) return H.MasterSnowArch.buildMasterSnowFlatOnsenInn(cx, baseY, cz, yaw);
    const F = A.makeFrame(cx, baseY, cz, yaw, 1.0);
    const pal = A.ROOF_PALETTES[5];
    const hw = 5.2, hd = 3.7, wallH = 2.95, y0 = 0.88, wood = '#4a2e1c', snow = '#f4f8fd';
    addMasonryPlinth(F, hw, hd, y0, '#7c828e', true);
    for (let s = 0; s < 4; s++) {
      F.detail(0, 0.16 + s * 0.21, hd + 1.65 - s * 0.38, 3.4, 0.22, 0.42, s % 2 ? '#9ca2ae' : '#8d93a0', 0, 0, NO_BOTTOM);
    }
    F.detail(0, y0 + wallH * 0.5, 0, hw * 2, wallH, hd * 2, '#5c3923', 0, 0, NO_BOTTOM);
    for (let x = -hw; x <= hw + 0.05; x += 2.08) F.detail(x, y0 + wallH * 0.5, hd - 0.065, 0.20, wallH, 0.18, '#3a2214');
    addFineShoji(F, 0, y0 + 1.25, hd + 0.015, 4.0, 2.25, 0.08, 0);
    A.buildNoren(F, 0, y0 + 2.38, hd + 0.24, 3.9, 0.88, '#9e2e2a', 5);
    // Warm timber engawa veranda & snow-dusted railing flanking entrance
    for (const sx of [-3.65, 3.65]) {
      F.detail(sx, y0 + 0.08, hd + 0.58, 2.6, 0.16, 1.15, '#7a4e2c', 0, 0, NO_BOTTOM);
      F.detail(sx, y0 + 0.68, hd + 1.12, 2.6, 0.09, 0.10, wood);
      F.detail(sx, y0 + 0.76, hd + 1.12, 2.62, 0.07, 0.12, snow);
      A.buildPaperLantern(F, sx, y0 + 2.25, hd + 0.78, 0.26, 0.38, '#ffbe55', 0.30);
    }
    A.buildPaperLantern(F, -2.15, y0 + 2.05, hd + 0.38, 0.30, 0.42, '#ffcf6e', 0.32);
    A.buildPaperLantern(F,  2.15, y0 + 2.05, hd + 0.38, 0.30, 0.42, '#ffcf6e', 0.32);
    for (const sx of [-2.4, 2.4]) {
      F.detail(sx, 0.92, hd + 0.72, 0.52, 0.58, 0.52, '#ffcf70', 0.36);
      F.detail(sx, 1.26, hd + 0.72, 0.58, 0.12, 0.58, wood);
      F.detail(sx, 1.36, hd + 0.72, 0.50, 0.09, 0.50, snow);
    }
    for (const side of [-1, 1]) addFineShoji(F, side * (hw + 0.03), y0 + 1.5, 0, 3.4, 1.35, 0.12, side * Math.PI * 0.5);
    const roofTop = addSnowRoof(F, y0 + wallH + 0.14, hw, hd, 6, pal, 3, { form: 'irimoya', stepH: 0.34, eaveX: 1.05, eaveZ: 1.05, goldCaps: false });
    for (let i = 0; i < 4; i++) {
      const gw = 2.4 - i * 0.56, gy = y0 + wallH + 0.55 + i * 0.36;
      F.detail(0, gy, hd + 0.22, gw * 2, 0.34, 0.22, '#f2e8d4');
      for (let lx = -gw + 0.25; lx <= gw - 0.20; lx += 0.38) F.detail(lx, gy, hd + 0.36, 0.06, 0.32, 0.04, '#3b2214', 0, 0, FRONT_FACE);
      F.detail(0, gy + 0.18, hd + 0.40, gw * 2 + 0.12, 0.06, 0.04, '#3b2214', 0, 0, FRONT_FACE);
      F.detail(0, gy + 0.32, hd + 0.32, gw * 2 + 0.45, 0.22, 0.48, snow);
    }
    F.detail(0, roofTop - 0.15, 0, hw * 1.35, 0.25, 0.45, snow);
    F.light(0, y0 + 1.8, hd + 1.8, 1.0, 0.74, 0.38, 13.0, true, 0, 0.36);
    F.collider(hw + 1.0, hd + 1.6, 0.45);
    return { x: cx, y: baseY, z: cz, hw: hw + 1.0, hd: hd + 1.6, kind: 'snow_flat_onsen_inn' };
  }

  // 9. 白川郷・大合掌造り
  function buildMasterGasshoHouse(cx, baseY, cz, yaw = 0, opts = {}) {
    const scale = opts.scale || 1.0;
    const F = A.makeFrame(cx, baseY, cz, yaw, scale);
    const pal = A.ROOF_PALETTES[7];
    const hw = opts.hw || 3.9, hd = opts.hd || 4.5, wallH = 2.95;
    addMasonryPlinth(F, hw, hd, 0.56, '#7a808c', true);
    F.detail(0, 0.56 + wallH * 0.5, 0, hw * 2, wallH, hd * 2, '#623e27', 0, 0, NO_BOTTOM);
    F.detail(0, 1.68, hd + 0.02, 4.4, 2.05, 0.24, '#ffc254', 1.80);
    F.detail(0, 0.68, hd + 0.65, 5.4, 0.22, 1.35, '#8a5832');
    F.detail(0, 2.95, hd + 0.68, hw * 2 + 0.8, 0.22, 1.55, '#3b2214');
    F.detail(0, 3.16, hd + 0.70, hw * 2 + 0.9, 0.32, 1.60, '#f4f8fd');
    for (let px = -2.4; px <= 2.41; px += 1.6) F.detail(px, 1.78, hd + 1.25, 0.18, 2.25, 0.18, '#3b2214');
    addSnowRoof(F, 3.65, hw, hd, 9, pal, 3, { form: 'gassho', layers: 9 });
    addFineShoji(F, -1.35, 4.55, hd + 0.04, 1.75, 1.02, 0.12, 0);
    addFineShoji(F,  1.35, 4.55, hd + 0.04, 1.75, 1.02, 0.12, 0);
    addFineShoji(F, -0.82, 5.95, hd + 0.04, 1.25, 0.88, 0.12, 0);
    addFineShoji(F,  0.82, 5.95, hd + 0.04, 1.25, 0.88, 0.12, 0);
    addFineShoji(F, 0, 7.15, hd + 0.04, 1.15, 0.75, 0.12, 0);
    for (const side of [-1, 1]) {
      F.detail(side * 2.8, 0.65, hd + 1.95, 2.4, 0.12, 0.12, '#6d472c');
      for (let i = 0; i < 4; i++) F.detail(side * (1.8 + i * 0.65), 0.55, hd + 1.95, 0.14, 0.95, 0.14, '#6d472c');
    }
    for (const [bx, bz] of [[-2.6, hd + 1.35], [2.4, hd + 1.45]]) {
      F.detail(bx, 0.45, bz, 1.05, 0.82, 1.05, '#c89e40');
      F.detail(bx, 1.02, bz, 0.72, 0.46, 0.72, '#deb658');
      F.detail(bx, 1.35, bz, 0.42, 0.28, 0.42, '#f4f8fd');
    }
    F.light(0, 1.9, hd + 1.6, 1.0, 0.72, 0.34, 12.0, true, 0, 0.34);
    F.collider(hw + 0.9, hd + 1.6, 0.45);
    return { x: cx, y: baseY, z: cz, hw: (hw + 1.0) * scale, hd: (hd + 1.8) * scale, kind: 'master_gassho' };
  }

  // 10. 川床テラス付き雪見料亭
  function buildKawadokoSnowRyotei(cx, baseY, cz, yaw = 0) {
    if (H.MasterSnowMachiya) return H.MasterSnowMachiya.buildMasterKawadokoSnowRyotei(cx, baseY, cz, yaw);
    const F = A.makeFrame(cx, baseY, cz, yaw, 1.0);
    const pal = A.ROOF_PALETTES[0];
    const hw = 3.8, hd = 3.1, wood = '#4e311c', cedar = '#7c5334';
    addMasonryPlinth(F, hw, hd - 0.3, 0.56, '#7a808c', true);
    for (const sx of [-3.2, -1.1, 1.1, 3.2]) F.detail(sx, -0.35, hd + 1.75, 0.24, 2.2, 0.24, '#3d2515');
    F.detail(0, 0.72, hd + 1.05, 7.2, 0.20, 2.4, wood, 0, 0, NO_BOTTOM);
    F.detail(0, 1.25, hd + 2.20, 7.2, 0.12, 0.12, wood);
    for (let bx = -3.4; bx <= 3.41; bx += 0.85) F.detail(bx, 1.02, hd + 2.20, 0.10, 0.52, 0.10, wood);
    for (const sx of [-1.75, 1.75]) {
      F.detail(sx, 0.95, hd + 1.05, 2.0, 0.28, 1.40, '#c82b24');
      F.detail(sx, 1.25, hd + 1.05, 1.1, 0.28, 0.72, '#3a2214');
      F.detail(sx, 1.45, hd + 1.05, 0.28, 0.16, 0.28, '#f5eedc');
    }
    F.detail(0, 2.0, 0, hw * 2, 2.8, hd * 2, cedar, 0, 0, NO_BOTTOM);
    addFineShoji(F, 0, 2.0, hd + 0.03, 5.6, 2.0, 0.14, 0);
    F.detail(0, 3.55, hd + 0.82, hw * 2 + 0.6, 0.22, 1.55, wood);
    F.detail(0, 3.76, hd + 0.85, hw * 2 + 0.65, 0.22, 1.58, '#f4f8fd');
    for (let lx = -2.7; lx <= 2.71; lx += 1.8) A.buildPaperLantern(F, lx, 3.05, hd + 1.18, 0.30, 0.42, '#ffbe56', 0.24);
    F.detail(0, 4.95, 0, hw * 2, 2.55, hd * 2, '#eee4d0');
    addBalcony(F, 3.82, hw, hd, 0.62, wood, wood);
    addFineShoji(F, 0, 4.95, hd + 0.03, 5.2, 1.55, 0.12, 0);
    addSnowRoof(F, 6.32, hw, hd, 4, pal, 3, { form: 'kirizuma', stepH: 0.32, eaveX: 0.90, eaveZ: 0.85, goldCaps: false });
    F.light(0, 2.6, hd + 1.8, 1.0, 0.72, 0.36, 13.0, true, 0, 0.36);
    F.collider(hw + 0.6, hd + 2.3, 0.45);
    return { x: cx, y: baseY, z: cz, hw: hd + 2.3, hd: hw + 0.8, kind: 'kawadoko_snow_ryotei' };
  }

  // =========================================================================
  // SHEET 3: 5 SPECIALTY SHOPS (upgraded with H.Arch joinery & irimoya/kirizuma roofs)
  // =========================================================================

  // 11. 温泉まんじゅう蒸かし処
  function buildOnsenManjuShop(cx, baseY, cz, yaw = 0) {
    if (H.MasterSnowMachiya) return H.MasterSnowMachiya.buildMasterOnsenManjuShop(cx, baseY, cz, yaw);
    const F = A.makeFrame(cx, baseY, cz, yaw, 1.0);
    const pal = A.ROOF_PALETTES[5];
    const hw = 3.5, hd = 2.9, wood = '#4a2e1b';
    addMasonryPlinth(F, hw, hd, 0.44, '#808590', true);
    F.detail(0, 1.88, 0, hw * 2, 2.88, hd * 2, '#f2e8d4', 0, 0, NO_BOTTOM);
    for (const sx of [-hw, hw]) F.detail(sx, 1.88, hd - 0.055, 0.22, 2.88, 0.16, wood);
    addFineShoji(F, 0, 1.95, hd + 0.015, 4.4, 2.0, 0.08, 0);
    A.buildNoren(F, 0, 3.12, hd + 0.22, 4.2, 0.78, '#c22e24', 5);
    F.detail(0, 0.92, hd + 0.72, 3.6, 0.88, 0.85, '#86542e', 0, 0, NO_BOTTOM);
    for (const sx of [-0.95, 0.95]) {
      for (let tier = 0; tier < 3; tier++) F.detail(sx, 1.48 + tier * 0.24, hd + 0.72, 0.74, 0.22, 0.74, tier % 2 ? '#c4974e' : '#d6aa62');
      addSteam(F, sx, 2.25, hd + 0.72);
    }
    F.detail(-2.9, 0.95, hd + 1.05, 0.65, 1.0, 0.65, wood);
    F.detail(-2.9, 1.72, hd + 1.05, 0.55, 0.68, 0.55, '#ffe69c', 1.75);
    F.detail(-2.9, 2.16, hd + 1.05, 0.82, 0.18, 0.82, '#f4f8fd');
    A.buildPaperLantern(F, -2.85, 2.75, hd + 1.25, 0.34, 0.48, '#ff4c2e', 0.24);
    A.buildPaperLantern(F,  2.85, 2.75, hd + 1.25, 0.34, 0.48, '#ff4c2e', 0.24);
    addSnowRoof(F, 3.42, hw, hd, 4, pal, 3, { form: 'irimoya', stepH: 0.32, eaveX: 0.85, eaveZ: 0.90, goldCaps: false });
    F.light(0, 2.4, hd + 1.6, 1.0, 0.72, 0.34, 12.0, true, 0, 0.32);
    F.collider(hw + 0.6, hd + 1.3, 0.4);
    return { x: cx, y: baseY, z: cz, hw: hw + 0.8, hd: hd + 1.3, kind: 'onsen_manju_shop' };
  }

  // 12. 射的・縁日遊技場
  function buildShatekiArcade(cx, baseY, cz, yaw = 0) {
    if (H.MasterSnowMachiya) return H.MasterSnowMachiya.buildMasterShatekiArcade(cx, baseY, cz, yaw);
    const F = A.makeFrame(cx, baseY, cz, yaw, 1.0);
    const pal = A.ROOF_PALETTES[8];
    const hw = 3.8, hd = 3.1;
    addMasonryPlinth(F, hw, hd, 0.44, '#7d828c', true);
    F.detail(0, 1.98, 0, hw * 2, 3.1, hd * 2, '#f5ecda', 0, 0, NO_BOTTOM);
    F.detail(0, 1.85, hd - 0.15, 5.8, 2.45, 0.45, '#ffd474', 1.82);
    for (let shelf = 0; shelf < 3; shelf++) {
      const sy = 1.15 + shelf * 0.56;
      F.detail(0, sy, hd + 0.08, 5.2, 0.09, 0.32, '#b63b30');
      const cols = ['#e63b2e', '#f2b838', '#3c7cd4', '#4ca662', '#d85ca8', '#ffffff'];
      for (let i = 0; i < 8; i++) F.detail(-2.2 + i * 0.62, sy + 0.22, hd + 0.10, 0.34, 0.34, 0.22, cols[(shelf * 3 + i) % 6], 0.25);
    }
    F.detail(0, 0.86, hd + 0.72, 5.8, 0.80, 0.68, '#b82a24', 0, 0, NO_BOTTOM);
    for (const sx of [-1.4, 1.4]) F.detail(sx, 0.52, hd + 1.38, 0.55, 0.48, 0.55, '#d4a668');
    F.detail(0, 3.25, hd + 0.22, 6.2, 0.58, 0.18, '#c83428', 0.45);
    F.detail(0, 3.25, hd + 0.32, 3.2, 0.38, 0.06, '#f6d458', 0.85, 0, FRONT_FACE);
    for (let s = 0; s < 5; s++) {
      const sc = ['#e03c2c', '#3c78c8', '#f0c438', '#449c5c', '#984ca8'][s];
      F.detail(hw - 0.12 - s * 0.18, 1.85, hd + 0.18, 0.16, 2.6, 0.14, sc);
    }
    for (const [fx, col] of [[-hw - 0.35, '#2e8846'], [hw + 0.35, '#6d44a8']]) {
      F.detail(fx, 1.75, hd + 1.25, 0.08, 3.2, 0.08, '#d8c298');
      F.detail(fx, 2.05, hd + 1.32, 0.62, 1.85, 0.05, col, 0.22);
      F.detail(fx, 2.10, hd + 1.38, 0.18, 1.1, 0.04, '#f8f2e4', 0.35, 0, FRONT_FACE);
    }
    for (const sx of [-1, 1]) {
      A.buildPaperLantern(F, sx * 3.15, 2.95, hd + 0.95, 0.32, 0.44, '#ff4830', 0.18);
      A.buildPaperLantern(F, sx * 3.15, 2.35, hd + 0.95, 0.32, 0.44, '#fff2c4', 0.14);
    }
    addSnowRoof(F, 3.62, hw, hd, 4, pal, 3, { form: 'irimoya', stepH: 0.32, eaveX: 0.82, eaveZ: 0.88, goldCaps: false });
    F.light(0, 2.5, hd + 1.6, 1.0, 0.78, 0.38, 13.0, true, 0, 0.36);
    F.collider(hw + 0.7, hd + 1.5, 0.4);
    return { x: cx, y: baseY, z: cz, hw: hd + 1.5, hd: hw + 0.8, kind: 'shateki_arcade' };
  }

  // 13. 雪見の老舗酒蔵
  function buildSnowSakeBrewery(cx, baseY, cz, yaw = 0) {
    if (H.MasterSnowMachiya) return H.MasterSnowMachiya.buildMasterSnowSakeBrewery(cx, baseY, cz, yaw);
    const F = A.makeFrame(cx, baseY, cz, yaw, 1.0);
    const pal = A.ROOF_PALETTES[0];
    const hw = 4.3, hd = 3.4, h = 4.1, wood = '#3a2214', snow = '#f4f8fd';
    addMasonryPlinth(F, hw, hd, 0.56, '#7c808a', true);
    F.detail(0, 0.56 + h * 0.5, 0, hw * 2, h, hd * 2, '#f5f0e3', 0, 0, NO_BOTTOM);
    F.detail(0, 1.56, hd - 0.02, hw * 2 + 0.06, 2.0, 0.09, '#282c34');
    for (const face of [0, Math.PI / 2, Math.PI, -Math.PI / 2]) {
      const side = Math.abs(Math.sin(face)) > 0.5, extent = side ? hd : hw;
      for (let row = 0; row < 3; row++) for (let x = -extent + 0.38; x < extent; x += 0.72) {
        const u = x + (row % 2) * 0.36, v = 0.90 + row * 0.62;
        if (face === 0 && Math.abs(u) < 1.35) continue;
        for (const sign of [-1, 1]) {
          const depthOff = (side ? hw : hd) + (sign < 0 ? 0.055 : 0.088);
          F.box(Math.cos(face)*u + Math.sin(face)*depthOff, v,
            -Math.sin(face)*u + Math.cos(face)*depthOff,
            0.065, 0.54, 0.036, '#f2ede0', 0, face, 0, sign*Math.PI/4);
        }
      }
    }
    addFineShoji(F, 0, 1.65, hd + 0.055, 2.4, 2.1, 0.08, 0);
    A.buildNoren(F, 0, 2.58, hd + 0.28, 2.5, 0.82, '#1d365c', 4);
    F.detail(0, 2.86, hd + 0.65, hw * 2 + 0.4, 0.18, 1.2, wood);
    F.detail(0, 3.02, hd + 0.68, hw * 2 + 0.45, 0.22, 1.24, snow);
    F.detail(0, 3.68, hd + 0.82, 1.05, 1.05, 1.05, '#3b6f30');
    F.detail(0, 3.68, hd + 0.82, 1.18, 0.72, 1.18, '#4a853c');
    F.detail(0, 4.22, hd + 0.82, 0.75, 0.20, 0.75, snow);
    for (let x = -hw; x <= hw + 0.05; x += 2.15) F.detail(x, 3.65, hd - 0.02, 0.20, 2.1, 0.10, wood);
    F.detail(0, 3.65, hd - 0.02, hw * 2 + 0.1, 0.18, 0.07, wood);
    for (const [bx, by] of [[2.2, 0.90], [2.95, 0.90], [3.7, 0.90], [2.58, 1.58], [3.32, 1.58], [2.95, 2.26]]) {
      A.buildSakeBarrel(F, bx, by, hd + 0.82, 0.68, '#2d5c32');
    }
    addSnowRoof(F, 4.72, hw, hd, 5, pal, 3, { form: 'kirizuma', stepH: 0.32, eaveX: 0.85, eaveZ: 0.85, goldCaps: false });
    F.light(0, 2.5, hd + 1.6, 1.0, 0.72, 0.36, 12.0, true, 0, 0.30);
    F.collider(hw + 0.6, hd + 1.2, 0.45);
    return { x: cx, y: baseY, z: cz, hw: hw + 0.8, hd: hd + 1.3, kind: 'snow_sake_brewery' };
  }

  // 14. 和傘＆提灯工房
  function buildWagasaLanternShop(cx, baseY, cz, yaw = 0) {
    if (H.MasterSnowMachiya) return H.MasterSnowMachiya.buildMasterWagasaLanternShop(cx, baseY, cz, yaw);
    const F = A.makeFrame(cx, baseY, cz, yaw, 1.0);
    const pal = A.ROOF_PALETTES[2];
    const hw = 3.6, hd = 3.0, h = 2.95, wood = '#4a2d1b';
    addMasonryPlinth(F, hw, hd, 0.44, '#818690', true);
    F.detail(0, 0.44 + h * 0.5, 0, hw * 2, h, hd * 2, '#f2e8d4', 0, 0, NO_BOTTOM);
    F.detail(0, 1.75, hd - 0.10, 4.8, 1.85, 0.42, '#ffc966', 1.65);
    for(const [ux,uy,col] of [[-2.4,1.0,'#d22e2a'],[-1.9,2.1,'#7a3aa6'],[2.0,1.0,'#2a68b8'],[2.3,2.1,'#dfad38']]) {
      for(let k=0;k<16;k++) {
        const a=k*Math.PI/8;
        F.box(ux+Math.sin(a)*0.32,uy+Math.cos(a)*0.32,hd+0.86,0.24,0.70,0.11,col,0,0,0,-a);
        F.box(ux+Math.sin(a)*0.28,uy+Math.cos(a)*0.28,hd+0.93,0.025,0.63,0.025,'#e8c68e',0,0,0,-a);
      }
      F.detail(ux,uy,hd+0.96,0.12,0.12,0.07,'#30251c');
    }
    F.detail(0, 3.05, hd + 0.72, hw * 2 + 0.5, 0.20, 1.4, wood);
    F.detail(0, 3.22, hd + 0.75, hw * 2 + 0.55, 0.22, 1.44, '#f4f8fd');
    const lCols = ['#ffd24a', '#9a54d2', '#e83e30', '#5a44b8', '#fff2c2'];
    for (let i = 0; i < 5; i++) A.buildPaperLantern(F, -2.0 + i * 1.0, 2.58, hd + 1.15, 0.30, 0.42, lCols[i], 0.20);
    addSnowRoof(F, 3.48, hw, hd, 4, pal, 3, { form: 'irimoya', stepH: 0.30, eaveX: 0.80, eaveZ: 0.85, goldCaps: false });
    F.light(0, 2.5, hd + 1.6, 1.0, 0.78, 0.42, 12.0, true, 0, 0.34);
    F.collider(hw + 0.6, hd + 1.2, 0.4);
    return { x: cx, y: baseY, z: cz, hw: hw + 0.8, hd: hd + 1.2, kind: 'wagasa_lantern_shop' };
  }

  // 15. こけし・木彫り民芸館
  function buildKokeshiCraftShop(cx, baseY, cz, yaw = 0) {
    const F = A.makeFrame(cx, baseY, cz, yaw, 1.0);
    const pal = A.ROOF_PALETTES[10];
    const hw = 3.45, hd = 3.15, wood = '#4a2e1c', wall = '#efe4cf';
    addMasonryPlinth(F, hw, hd, 0.44, '#7d828c', true);
    F.detail(0, 1.65, 0, hw * 2, 2.4, hd * 2, '#623d26', 0, 0, NO_BOTTOM);
    F.detail(0, 4.05, 0, hw * 1.94, 2.4, hd * 1.94, wall, 0, 0, NO_BOTTOM);
    addFineShoji(F, 0, 1.65, hd + 0.04, 2.4, 2.0, 0.14, 0);
    addFineShoji(F, 0, 4.05, hd + 0.04, 3.6, 1.45, 0.12, 0);
    const drawDolls = (sx, baseD, bz, count) => {
      for (let i = 0; i < count; i++) {
        const dx = sx + (i - (count - 1) * 0.5) * 0.46;
        F.detail(dx, baseD + 0.24, bz, 0.22, 0.44, 0.22, i % 2 === 0 ? '#d83830' : '#3a6ea8');
        F.detail(dx, baseD + 0.54, bz, 0.20, 0.20, 0.20, '#f5d2b0');
        F.detail(dx, baseD + 0.65, bz, 0.18, 0.08, 0.18, '#231c18');
      }
    };
    F.detail(-2.2, 0.85, hd + 0.48, 1.6, 0.85, 0.52, '#865834');
    F.detail( 2.2, 0.85, hd + 0.48, 1.6, 0.85, 0.52, '#865834');
    drawDolls(-2.2, 1.28, hd + 0.48, 3); drawDolls(2.2, 1.28, hd + 0.48, 3);
    addBalcony(F, 3.05, hw - 0.1, hd, 0.62, wood, wood);
    drawDolls(-1.8, 3.12, hd + 0.35, 3); drawDolls(1.8, 3.12, hd + 0.35, 3);
    addSnowRoof(F, 5.32, hw, hd, 4, pal, 3, { form: 'kirizuma', stepH: 0.32, eaveX: 0.85, eaveZ: 0.85, goldCaps: false });
    F.light(0, 2.4, hd + 1.5, 1.0, 0.72, 0.34, 11.5, true, 0, 0.32);
    F.collider(hw + 0.5, hd + 0.9, 0.4);
    return { x: cx, y: baseY, z: cz, hw: hw + 0.8, hd: hd + 1.1, kind: 'kokeshi_craft_shop' };
  }

  // =========================================================================
  // SHEET 4: TEAHOUSE, FORGE, FOOTBATH, BOATHOUSE & SANCTUARY
  // =========================================================================

  // 16. 赤い番傘の甘味茶屋
  function buildSnowAmazakeTeahouse(cx, baseY, cz, yaw = 0) {
    if (H.MasterSnowMachiya) return H.MasterSnowMachiya.buildMasterSnowAmazakeTeahouse(cx, baseY, cz, yaw);
    const F = A.makeFrame(cx, baseY, cz, yaw, 1.0);
    const pal = A.ROOF_PALETTES[9];
    const hw = 3.5, hd = 2.8;
    addMasonryPlinth(F, hw + 0.8, hd + 0.5, 0.44, '#80858f', true);
    F.detail(0.5, 1.82, 0, hw * 1.75, 2.75, hd * 2, '#f2e8d4', 0, 0, NO_BOTTOM);
    addFineShoji(F, 0.5, 1.75, hd + 0.015, 3.8, 1.85, 0.08, 0);
    A.buildNoren(F, 0.5, 2.78, hd + 0.22, 3.2, 0.68, '#2b4770', 4);
    A.buildEngawa(F, 0.5, hd + 0.78, 4.4, 1.35, 0.32, 0.25);
    F.detail(-2.6, 0.78, hd + 1.05, 1.95, 0.38, 0.95, '#c82b24');
    F.detail(-2.6, 1.05, hd + 1.05, 0.55, 0.16, 0.45, '#f5efe0');
    F.detail(-2.6, 1.55, hd + 1.05, 0.12, 2.35, 0.12, '#b63b30');
    // Round octagonal snow-dusted crimson parasol
    F.detail(-2.6, 2.68, hd + 1.05, 2.45, 0.16, 1.85, '#cc2c26');
    F.detail(-2.6, 2.68, hd + 1.05, 1.85, 0.12, 2.45, '#cc2c26');
    F.detail(-2.6, 2.84, hd + 1.05, 1.65, 0.15, 1.65, '#cc2c26');
    F.detail(-2.6, 2.98, hd + 1.05, 1.15, 0.14, 1.15, '#f4f8fd');
    addSnowRoof(F, 3.28, hw, hd, 4, pal, 3, { form: 'kirizuma', stepH: 0.30, eaveX: 0.85, eaveZ: 0.85, goldCaps: false });
    F.light(0, 2.2, hd + 1.5, 1.0, 0.72, 0.34, 11.5, true, 0, 0.32);
    F.collider(hw + 1.1, hd + 1.6, 0.4);
    return { x: cx, y: baseY, z: cz, hw: hw + 1.1, hd: hd + 1.6, kind: 'snow_amazake_teahouse' };
  }

  // 17. 雪の鍛冶屋
  function buildSnowBlacksmith(cx, baseY, cz, yaw = 0) {
    const F = A.makeFrame(cx, baseY, cz, yaw, 1.0);
    const pal = A.ROOF_PALETTES[5];
    const hw = 3.6, hd = 3.0;
    addMasonryPlinth(F, hw + 0.9, hd + 0.6, 0.44, '#757982', true);
    F.detail(0, 1.82, -0.45, hw * 2, 2.75, hd * 1.55, '#583d2b', 0, 0, NO_BOTTOM);
    F.detail(-0.9, 1.25, 0.55, 1.9, 1.45, 1.5, '#646972');
    F.detail(-0.9, 1.42, 1.18, 1.25, 0.82, 0.35, '#ff6820', 2.25);
    F.detail(-0.9, 1.25, 1.28, 0.75, 0.35, 0.25, '#ffd450', 2.45);
    F.detail(1.35, 0.85, 1.35, 0.75, 0.82, 0.52, '#343840');
    F.detail(2.45, 0.75, 1.35, 0.65, 0.65, 0.65, '#8a5d34');
    F.detail(-1.95, 3.85, -1.15, 1.12, 5.2, 1.12, '#6c717a');
    F.detail(-1.95, 6.45, -1.15, 1.28, 0.24, 1.28, '#f4f8fd');
    { const q=F.pt(-1.95,6.65,-1.15); A.Scene.chimneys.push({x:q[0],y:q[1],z:q[2]}); }
    for (const [fx, fz] of [[3.8, 0.2], [3.8, 1.4], [-3.8, 1.2]]) {
      for (let row = 0; row < 3; row++) F.detail(fx, 0.65 + row * 0.32, fz, 1.25 - row * 0.22, 0.30, 1.15, row % 2 ? '#8f5d34' : '#734826');
      F.detail(fx, 1.58, fz, 0.75, 0.16, 1.05, '#f4f8fd');
    }
    addSnowRoof(F, 3.28, hw, hd, 4, pal, 3, { form: 'kirizuma', stepH: 0.32, eaveX: 0.80, eaveZ: 0.85, goldCaps: false });
    F.light(-0.9, 1.8, 1.8, 1.0, 0.48, 0.18, 12.0, true, 0, 0.38);
    F.collider(hw + 1.0, hd + 1.1, 0.4);
    return { x: cx, y: baseY, z: cz, hw: hw + 1.2, hd: hd + 1.1, kind: 'snow_blacksmith' };
  }

  // 18. 屋根付き雪見足湯処
  function buildSnowFootbathPavilion(cx, baseY, cz, yaw = 0) {
    const F = A.makeFrame(cx, baseY, cz, yaw, 1.0);
    const pal = A.ROOF_PALETTES[10];
    const hw = 3.3, hd = 2.6, wood = '#5a3822';
    addMasonryPlinth(F, hw, hd, 0.48, '#848994', true);
    { const q=F.pt(0,0.64,0); A.Scene.waterTiles.push({x:q[0],y:q[1],z:q[2],width:Math.abs(F.cy)*4.6+Math.abs(F.sy)*3.2,depth:Math.abs(F.sy)*4.6+Math.abs(F.cy)*3.2,thermal:true,foam:0}); }
    for (const sz of [-1, 1]) F.detail(0, 0.76, sz * (hd * 0.78), hw * 1.55, 0.26, 0.68, '#8e5b34');
    for (const sx of [-1, 1]) F.detail(sx * (hw * 0.82), 0.76, 0, 0.68, 0.26, hd * 1.15, '#8e5b34');
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      F.detail(sx * (hw - 0.25), 1.92, sz * (hd - 0.25), 0.26, 2.95, 0.26, wood);
      A.buildPaperLantern(F, sx * (hw + 0.18), 2.55, sz * (hd + 0.18), 0.28, 0.38, '#ffd272', 0.22);
    }
    addSnowRoof(F, 3.45, hw, hd, 4, pal, 3, { form: 'kirizuma', stepH: 0.32, eaveX: 0.80, eaveZ: 0.75, goldCaps: false });
    addSteam(F, 0, 0.95, 0);
    F.light(0, 2.2, 0, 0.55, 0.92, 1.0, 11.0, true, 0, 0.28);
    F.collider(hw + 0.4, hd + 0.4, 0.35);
    return { x: cx, y: baseY, z: cz, hw: hw + 0.6, hd: hd + 0.6, kind: 'snow_footbath_pavilion' };
  }

  // 19. 雪見の舟屋
  function buildSnowBoathouse(cx, baseY, cz, yaw = 0) {
    const F = A.makeFrame(cx, baseY, cz, yaw, 1.0);
    const pal = A.ROOF_PALETTES[6];
    const hw = 3.1, hd = 2.8, wood = '#4e311d', plank = '#7b502e';
    for (const sx of [-2.7, 2.7]) for (const sz of [-2.4, 2.4]) F.detail(sx, 0.15, sz, 0.28, 2.8, 0.28, wood);
    F.detail(0, 1.55, 0, hw * 2, 0.24, hd * 2, wood, 0, 0, NO_BOTTOM);
    F.detail(-1.75, 0.55, 0.4, 1.8, 0.22, 4.8, plank);
    F.detail(0.85, 0.32, 0.4, 1.25, 0.36, 4.2, '#8b5730');
    F.detail(0.85, 0.55, 2.6, 0.75, 0.38, 0.85, '#8b5730');
    F.detail(0.85, 0.55, -1.9, 0.85, 0.34, 0.75, '#764826');
    A.buildPaperLantern(F, 0.85, 1.05, 2.75, 0.28, 0.38, '#ffd478', 0.18);
    A.buildPaperLantern(F, -2.55, 2.15, hd + 0.45, 0.28, 0.38, '#ff9848', 0.20);
    F.detail(0, 2.95, 0, hw * 2, 2.55, hd * 2, '#f2ead8', 0, 0, NO_BOTTOM);
    for (let x = -hw; x <= hw + 0.05; x += 2.0) F.detail(x, 2.95, hd - 0.045, 0.18, 2.55, 0.14, wood);
    addFineShoji(F, 0, 2.95, hd + 0.015, 3.8, 1.45, 0.08, 0);
    for (const side of [-1, 1]) addFineShoji(F, side * (hw + 0.015), 2.95, 0, 3.2, 1.25, 0.08, side * Math.PI * 0.5);
    addSnowRoof(F, 4.28, hw, hd, 4, pal, 3, { form: 'kirizuma', stepH: 0.32, eaveX: 0.85, eaveZ: 0.85, goldCaps: false });
    F.light(0, 2.5, hd + 1.4, 1.0, 0.74, 0.36, 11.5, true, 0, 0.32);
    return { x: cx, y: baseY, z: cz, hw: hw + 0.6, hd: hd + 0.8, kind: 'snow_boathouse' };
  }

  // 20. 二段の岩露天風呂＆かまくら聖域 (w/ Animated Thermal Water + Mini Animated Waterfall!)
  function buildTwoTierOnsenKamakuraSanctuary(cx, baseY, cz, yaw = 0) {
    const F = A.makeFrame(cx, baseY, cz, yaw, 1.0);
    const upY = 2.45, loY = 0.62, snow = '#f4f8fd';
    const rockA = '#787e88', rockB = '#626874', rockC = '#8c929e', bamA = '#cca250', bamB = '#b48b3c', rail = '#6d4826';
    F.detail(0, upY * 0.5, -3.6, 12.8, upY, 7.6, rockB);
    F.detail(0, loY * 0.5, 4.4, 13.6, loY + 0.25, 8.4, rockB);
    // Animated thermal water surfaces
    const upP = F.pt(0, upY + 0.25, -3.6), loP = F.pt(0, loY + 0.24, 4.4);
    A.Scene.waterTiles.push({ x: upP[0], z: upP[2], y: upP[1], width: 10.0, depth: 5.6, foam: 0.25, thermal: true });
    A.Scene.waterTiles.push({ x: loP[0], z: loP[2], y: loP[1], width: 10.8, depth: 6.2, foam: 0.25, thermal: true });
    const spill=F.pt(0,upY+.25,-.1);
    A.Scene.waterTiles.push({x:spill[0],y:spill[1],z:spill[2],width:2.4,depth:1.4,thermal:true,foam:.15});
    F.detail(0,upY-.02,-.125,2.6,.28,1.35,rockB);
    const catchP=F.pt(0,loY+.24,1.1);
    A.Scene.waterTiles.push({x:catchP[0],y:catchP[1],z:catchP[2],width:2.7,depth:1.5,thermal:true,foam:.3});
    const wfP = F.pt(0, 0, 0.55);
    A.Scene.skyWaterfalls.push({ x: wfP[0], z: wfP[2], topY: baseY + upY + 0.24, bottomY: baseY + loY + 0.22, width: 2.3 });
    A.Scene.shoreFoam.push({ x: wfP[0], y: baseY + loY + 0.24, z: wfP[2] + 0.85, dx: 0, dz: 1, size: 1.4, phase: 2, mode: 2 });

    for (const [i, [rx, ry, rz, sx, sy, sz]] of [
      [-5.6, upY, -6.8, 2.0, 1.5, 1.8], [-2.5, upY, -7.1, 2.2, 1.4, 1.6], [1.5, upY, -7.1, 2.1, 1.6, 1.7], [5.2, upY, -6.6, 2.2, 1.5, 1.8],
      [-5.8, upY, -3.6, 1.9, 1.7, 2.2], [5.6, upY, -3.4, 2.0, 1.6, 2.1], [-4.6, upY, -0.5, 2.4, 1.5, 1.8], [4.8, upY, -0.5, 2.3, 1.6, 1.8],
      [-6.0, loY, 2.2, 2.1, 1.5, 2.0], [-6.1, loY, 5.4, 2.2, 1.6, 2.2], [-4.5, loY, 7.9, 2.4, 1.4, 1.8],
      [6.0, loY, 2.4, 2.1, 1.5, 2.0], [6.1, loY, 5.6, 2.2, 1.6, 2.2], [4.4, loY, 7.9, 2.3, 1.4, 1.8]
    ].entries()) {
      F.detail(rx, ry + sy * 0.45, rz, sx, sy, sz, i % 3 === 0 ? rockA : i % 3 === 1 ? rockB : rockC);
      F.detail(rx, ry + sy + 0.10, rz, sx * 0.94, 0.34, sz * 0.94, snow);
    }
    const addBam = (x1, z1, x2, z2, yF, h = 2.55) => {
      const dx = x2 - x1, dz = z2 - z1, len = Math.hypot(dx, dz), fyaw = Math.atan2(dx, dz), slats = Math.max(5, Math.round(len / 0.42));
      for (let i = 0; i <= slats; i++) F.detail(x1 + dx * (i / slats), yF + h * 0.5, z1 + dz * (i / slats), 0.22, h, 0.30, i % 2 === 0 ? bamA : bamB, 0, fyaw);
      F.detail((x1 + x2) / 2, yF + h + 0.08, (z1 + z2) / 2, 0.30, 0.18, len + 0.2, rail, 0, fyaw);
      F.detail((x1 + x2) / 2, yF + h * 0.55, (z1 + z2) / 2, 0.32, 0.14, len + 0.2, rail, 0, fyaw);
      F.detail((x1 + x2) / 2, yF + h + 0.24, (z1 + z2) / 2, 0.28, 0.16, len * 0.94, snow, 0, fyaw);
    };
    addBam(-6.8, -7.9, 6.8, -7.9, upY, 2.6); addBam(-6.8, -7.9, -6.8, -0.8, upY, 2.5);
    addBam(6.8, -7.9, 6.8, -0.8, upY, 2.5); addBam(-7.2, 1.5, -7.2, 8.7, loY, 2.2);
    addSteam(F, -1.5, upY + 0.9, -4.0); addSteam(F, 1.8, upY + 0.9, -3.5); addSteam(F, 0, loY + 0.9, 4.2);
    F.light(0, upY + 1.4, -3.8, 0.55, 0.92, 1.0, 12.0, true, 0, 0.30);
    F.light(0, loY + 1.4, 4.4, 0.55, 0.92, 1.0, 12.0, true, 0, 0.32);
    F.collider(7.4, 8.8, 0.4);
    return { x: cx, y: baseY, z: cz, hw: 7.6, hd: 9.0, kind: 'two_tier_onsen_kamakura' };
  }

  // Smooth Octagon-Layered Curved Snow Dome Kamakura (NO blocky stair pyramid!)
  function buildMasterKamakura(cx, baseY, cz, yaw = 0, scale = 1.0, withSnowman = false) {
    const F = A.makeFrame(cx, baseY, cz, yaw, scale);
    const layers=13,domeH=2.65,baseR=2.28;
    for(let row=0;row<layers;row++) {
      const y=(row+0.5)*0.20,r=baseR*Math.sqrt(Math.max(0.015,1-(y/domeH)**2));
      const n=Math.max(8,Math.ceil(2*Math.PI*r/0.24));
      for(let k=0;k<n;k++) {
        const a=(k+(row%2)*0.5)/n*Math.PI*2,x=Math.sin(a)*r,z=Math.cos(a)*r;
        const arch=1.05+0.36*Math.sqrt(Math.max(0,1-(x/0.65)**2));
        if(z>1.2&&Math.abs(x)<0.66&&y<arch)continue;
        F.detail(x,y,z,0.28,0.215,0.32,row%3?'#edf4fd':'#f9fcff',0,a);
      }
    }
    F.detail(0,2.63,0,0.54,0.20,0.54,'#f9fcff');
    F.detail(0,0.12,0.75,1.15,0.12,1.65,'#d3a165');
    F.detail(0,0.32,0.75,0.16,0.34,0.16,'#fff4cc',0.25);
    F.detail(0,0.56,0.75,0.09,0.15,0.09,'#ffb742',-1.7);
    if (withSnowman) {
      F.detail(2.45, 0.38, 1.05, 0.76, 0.76, 0.76, '#f6faff');
      F.detail(2.45, 0.94, 1.05, 0.54, 0.50, 0.54, '#ffffff');
      F.detail(2.45, 0.68, 1.05, 0.60, 0.12, 0.60, '#d43228');
    }
    F.light(0, 1.15, 2.5, 1.0, 0.70, 0.30, 10.5, true, 0, 0.34);
    F.collider(2.5, 2.5, 0.35);
    return { x: cx, y: baseY, z: cz, hw: 2.6 * scale, hd: 2.6 * scale };
  }

  function buildGrandYubatake(cx, baseY, cz) {
    const F = A.makeFrame(cx, baseY, cz, 0, 1.0);
    const pw = 16.0, pd = 11.0;
    F.detail(0, 0.18, 0, pw + 2.6, 0.48, pd + 2.6, '#878b94');
    A.Scene.waterTiles.push({ x: cx, z: cz, y: baseY + 0.44, width: pw, depth: pd, foam: 0.25, thermal: true });
    for (let i = -3; i <= 3; i++) {
      F.detail(i * 2.0, 0.54, 0, 0.55, 0.32, pd - 0.8, '#7a5233');
      F.detail(i * 2.0, 0.68, 0, 0.34, 0.12, pd - 1.0, '#72eef8', 0.65);
    }
    for (const sz of [-1, 1]) F.detail(0, 0.92, sz * (pd / 2 + 0.9), pw + 2.0, 0.16, 0.16, '#5c3a22');
    for (const sx of [-1, 1]) F.detail(sx * (pw / 2 + 0.9), 0.92, 0, 0.16, 0.16, pd + 2.0, '#5c3a22');
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) buildSnowStoneLantern(cx + sx * (pw / 2 + 1.1), baseY + 0.45, cz + sz * (pd / 2 + 1.1), true);
    addSteam(F, -4, 1.0, -2); addSteam(F, 0, 1.0, 0); addSteam(F, 4, 1.0, 2);
    F.light(0, 1.8, 0, 0.55, 0.92, 1.0, 14.0, true, 0, 0.32);
    F.collider(pw / 2 + 1.2, pd / 2 + 1.2, 0.4);
    return { x: cx, y: baseY, z: cz, hw: pw / 2 + 1.4, hd: pd / 2 + 1.4, kind: 'grand_yubatake' };
  }

  // =========================================================================
  // FLORA, STREET LIGHTS & BRIDGES
  // =========================================================================
  function buildSnowCedarTree(cx, baseY, cz, height = 9.0, seed = 1) {
    if (H.MasterSnowArch) return H.MasterSnowArch.buildMasterSnowCedar(cx, baseY, cz, height, seed);
    const F = A.makeFrame(cx, baseY, cz, (hash3(seed, 3, 7) - 0.5) * 0.7, 1.0);
    F.detail(0, height * 0.43, 0, 0.78, height * 0.86, 0.78, '#4d311f');
    const startY = Math.max(1.5, height * 0.20), stepY = 0.80, tiers = Math.max(5, Math.round((height - startY) / stepY));
    const greens = ['#1d4b3e', '#265c4d', '#183f35', '#225445'];
    for (let i = 0; i < tiers; i++) {
      const t = i / (tiers - 1), y = startY + i * stepY, r = Math.max(0.45, (2.75 * (1.0 - t * 0.84)) * (i % 2 === 0 ? 1.06 : 0.90));
      const col = greens[(seed + i) % 4];
      F.detail(0, y, 0, r * 2.0, 0.90, r * 1.52, col); F.detail(0, y, 0, r * 1.52, 0.84, r * 2.0, col);
      if (i % 2 === 0 || i === tiers - 1) {
        const sCol = i % 4 === 0 ? '#f4f8fd' : '#e0e9f6';
        F.detail(0, y + 0.46, 0, r * 1.88, 0.32, r * 1.44, sCol); F.detail(0, y + 0.46, 0, r * 1.44, 0.28, r * 1.88, sCol);
      }
    }
    F.detail(0, startY + tiers * stepY - 0.15, 0, 0.78, 0.78, 0.78, '#f4f8fd');
  }

  function buildSnowCamelliaBush(cx, baseY, cz, scale = 1.0, seed = 1) {
    const F = A.makeFrame(cx, baseY, cz, seed * 0.7, scale);
    F.detail(0, 0.65, 0, 2.0, 1.25, 1.8, '#1e5238');
    F.detail(0, 1.40, 0, 1.65, 0.34, 1.55, '#f4f8fd');
    for (const [bx, by, bz] of [[-0.95, 0.72, 0.42], [0.92, 0.84, -0.35], [0.25, 0.68, 0.98], [-0.38, 0.92, 0.92]]) {
      F.detail(bx, by, bz, 0.42, 0.42, 0.42, '#de2c2c');
      F.detail(bx * 1.08, by, bz * 1.08, 0.18, 0.18, 0.18, '#ffd44a', 0.35);
    }
  }

  function buildSnowBambooGrove(cx, baseY, cz, count = 6, seed = 1) {
    for (let i = 0; i < count; i++) {
      const ox = (hash3(seed, i, 1) - 0.5) * 2.4, oz = (hash3(seed, i, 2) - 0.5) * 2.4, h = 4.2 + hash3(seed, i, 3) * 2.4;
      addBox(cx + ox, baseY + h / 2, cz + oz, 0.26, h, 0.26, i % 2 === 0 ? '#5c8c32' : '#4a7626');
      addBox(cx + ox + 0.25, baseY + h * 0.78, cz + oz, 0.75, 0.28, 0.55, '#6da03d');
      addBox(cx + ox + 0.25, baseY + h * 0.78 + 0.20, cz + oz, 0.70, 0.16, 0.50, '#f4f8fd');
    }
  }

  function buildSnowStoneLantern(cx, baseY, cz, regLight = true) {
    addBox(cx, baseY + 0.16, cz, 0.92, 0.32, 0.92, '#7d8089');
    addBox(cx, baseY + 0.68, cz, 0.42, 0.74, 0.42, '#9c9ea6');
    addBox(cx, baseY + 1.48, cz, 0.62, 0.56, 0.62, '#ffcf6b', 1.95);
    addBox(cx, baseY + 1.88, cz, 1.08, 0.24, 1.08, '#9c9ea6');
    addBox(cx, baseY + 2.08, cz, 0.96, 0.22, 0.96, '#f4f7fc');
    if (regLight) addLight(cx, baseY + 1.65, cz, '#ffc566', 11.5, 0.30);
  }

  function buildGasLamp(cx, baseY, cz, regLight = true) {
    addBox(cx, baseY + 0.2, cz, 0.52, 0.40, 0.52, '#2d3138');
    addBox(cx, baseY + 1.85, cz, 0.18, 3.3, 0.18, '#23262c');
    addBox(cx, baseY + 3.65, cz, 0.56, 0.56, 0.56, '#ffd67a', 2.25);
    if (regLight) addLight(cx, baseY + 3.7, cz, '#ffca66', 12.5, 0.32);
  }

  function buildSnowVermilionBridge(x1,z1,x2,z2,deckY,archH=3.2,width=5.8) {
    const dx=x2-x1,dz=z2-z1,len=Math.hypot(dx,dz),yaw=Math.atan2(dx,dz),nx=Math.cos(yaw),nz=-Math.sin(yaw),steps=Math.ceil(len/.5);
    const piece=(x,y,z,sx,sy,sz,hex,pitch)=>A.Scene.microBoxes.push({cx:x,cy:y,cz:z,sx,sy,sz,yaw,pitch,roll:0,col:hexToRgb(hex),emit:0,ao:.96,faces:NO_BOTTOM});
    for(let i=0;i<steps;i++) {
      const a=i/steps,b=(i+1)/steps,u=(a+b)/2,ya=deckY+Math.sin(a*Math.PI)*archH,yb=deckY+Math.sin(b*Math.PI)*archH;
      const x=lerp(x1,x2,u),z=lerp(z1,z2,u),y=(ya+yb)/2,pitch=-Math.atan2(yb-ya,len/steps),span=Math.hypot(len/steps,yb-ya)+.012;
      piece(x,y-.22,z,width,.38,span,'#78482c',pitch);
      piece(x,y+.04,z,width-.52,.10,span,'#eef4fc',pitch);
      for(const side of [-1,1]) {
        const rx=x+nx*side*width*.47,rz=z+nz*side*width*.47;
        piece(rx,y+.83,rz,.20,.12,span,'#c94131',pitch);piece(rx,y+.44,rz,.065,.08,span,'#b9372a',pitch);
        if(i%3===0){addBox(rx,y+.41,rz,.14,.72,.14,'#bd3a2e');addBox(rx,y+.95,rz,.24,.12,.24,'#dfbd70');}
      }
    }
    for(const u of [0,1])for(const side of [-1,1]) {
      const x=lerp(x1,x2,u)+nx*side*width*.47,z=lerp(z1,z2,u)+nz*side*width*.47;
      addBox(x,deckY+.52,z,.28,1.04,.28,'#b8362a');addBox(x,deckY+1.11,z,.36,.14,.36,'#e7c174');
    }
  }

  function buildWoodFenceLine(x1, z1, x2, z2, baseY) {
    const dx = x2 - x1, dz = z2 - z1, len = Math.hypot(dx, dz);
    if (len < 0.8) return;
    const yaw = Math.atan2(dx, dz), posts = Math.max(2, Math.round(len / 1.9) + 1);
    for (let i = 0; i < posts; i++) {
      const t = i / (posts - 1);
      addBox(x1 + dx * t, baseY + 0.56, z1 + dz * t, 0.22, 1.12, 0.22, '#633f27', 0, yaw);
      addBox(x1 + dx * t, baseY + 1.18, z1 + dz * t, 0.26, 0.14, 0.26, '#f3f7fc', 0, yaw);
    }
    addBox((x1 + x2) / 2, baseY + 0.55, (z1 + z2) / 2, 0.12, 0.14, len, '#633f27', 0, yaw);
    addBox((x1 + x2) / 2, baseY + 0.88, (z1 + z2) / 2, 0.12, 0.14, len, '#633f27', 0, yaw);
  }

  function buildStrawBale(cx, baseY, cz) {
    addBox(cx, baseY + 0.45, cz, 1.25, 0.90, 1.25, '#c69a3d');
    addBox(cx, baseY + 1.05, cz, 0.88, 0.55, 0.88, '#ddb558');
    addBox(cx, baseY + 1.48, cz, 0.56, 0.38, 0.56, '#ddb558');
    addBox(cx, baseY + 1.74, cz, 0.50, 0.16, 0.50, '#f4f7fc');
  }

  // Full rotation matrix matches Engine.appendBox, including pitched handrails and rolled facade joints.
  function geometryBounds(boxes) {
    const out={minX:Infinity,maxX:-Infinity,minZ:Infinity,maxZ:-Infinity};
    for(const b of boxes) {
      const c=Math.cos(b.yaw),s=Math.sin(b.yaw),cp=Math.cos(b.pitch||0),sp=Math.sin(b.pitch||0),cr=Math.cos(b.roll||0),sr=Math.sin(b.roll||0);
      const rx=(Math.abs(c*cr+s*sp*sr)*b.sx+Math.abs(-c*sr+s*sp*cr)*b.sy+Math.abs(s*cp)*b.sz)/2;
      const rz=(Math.abs(-s*cr+c*sp*sr)*b.sx+Math.abs(s*sr+c*sp*cr)*b.sy+Math.abs(c*cp)*b.sz)/2;
      out.minX=Math.min(out.minX,b.cx-rx);out.maxX=Math.max(out.maxX,b.cx+rx);
      out.minZ=Math.min(out.minZ,b.cz-rz);out.maxZ=Math.max(out.maxZ,b.cz+rz);
    }
    return out;
  }
  // Cull only faces fully buried inside a closed opaque box. The visible surface and every collision bound stay unchanged.
  function pruneBuriedFaces(boxes) {
    const maps=[[0,1,2,3,4,5],[5,4,2,3,0,1],[1,0,2,3,5,4],[4,5,2,3,1,0]];
    const candidates=[];
    for(const box of boxes) {
      if(Math.abs(box.pitch||0)>1e-8||Math.abs(box.roll||0)>1e-8)continue;
      const q=Math.round(box.yaw/(Math.PI/2));if(Math.abs(box.yaw-q*Math.PI/2)>1e-8)continue;
      const turn=((q%4)+4)%4,wx=turn%2?box.sz:box.sx,wz=turn%2?box.sx:box.sz;
      candidates.push({box,map:maps[turn],bounds:[[box.cx-wx/2,box.cx+wx/2],[box.cy-box.sy/2,box.cy+box.sy/2],[box.cz-wz/2,box.cz+wz/2]],mask:box.faces??63});
    }
    const bins=new Map();
    for(const b of candidates) {
      if((b.mask!==63&&b.mask!==NO_BOTTOM)||b.box.sx*b.box.sy*b.box.sz<0.04)continue;
      for(let z=Math.floor(b.bounds[2][0]/4);z<=Math.floor(b.bounds[2][1]/4);z++)for(let x=Math.floor(b.bounds[0][0]/4);x<=Math.floor(b.bounds[0][1]/4);x++) {
        const key=x+':'+z;let list=bins.get(key);if(!list)bins.set(key,list=[]);list.push(b);
      }
    }
    let removed=0;
    for(const a of candidates) {
      const nearby=new Set();
      for(let z=Math.floor(a.bounds[2][0]/4);z<=Math.floor(a.bounds[2][1]/4);z++)for(let x=Math.floor(a.bounds[0][0]/4);x<=Math.floor(a.bounds[0][1]/4);x++)for(const b of bins.get(x+':'+z)||[])if(b!==a)nearby.add(b);
      let mask=a.mask;
      for(let face=0;face<6;face++) {
        if(!(mask&(1<<face)))continue;
        const world=a.map[face],axis=Math.floor(world/2),sign=world%2?-1:1;
        const plane=a.bounds[axis][sign>0?1:0]+sign*0.00001;
        for(const b of nearby) {
          if(plane<=b.bounds[axis][0]||plane>=b.bounds[axis][1])continue;
          let covered=true;
          for(let dim=0;dim<3;dim++)if(dim!==axis&&(b.bounds[dim][0]>a.bounds[dim][0]+1e-8||b.bounds[dim][1]<a.bounds[dim][1]-1e-8)){covered=false;break;}
          if(covered){mask&=~(1<<face);removed++;break;}
        }
      }
      a.box.faces=mask;
    }
    return removed;
  }

  const intersects=(a,b,pad=0)=>a.minX<b.maxX+pad&&a.maxX>b.minX-pad&&a.minZ<b.maxZ+pad&&a.maxZ>b.minZ-pad;
  const rect=(x,z,hw,hd)=>({minX:x-hw,maxX:x+hw,minZ:z-hd,maxZ:z+hd});
  // 21. ステンドグラス洋館カフェ (Taisho Brick & Arched Stained-Glass Café)
  function buildTaishoStainedGlassCafe(cx, baseY, cz, yaw = 0) {
    if (H.MasterSnowMachiya) return H.MasterSnowMachiya.buildMasterTaishoStainedGlassCafe(cx, baseY, cz, yaw);
    const F = A.makeFrame(cx, baseY, cz, yaw, 1.0);
    const pal = A.ROOF_PALETTES[5];
    const hw = 3.7, hd = 3.2, brick = '#8e4430', cream = '#f4ead8', trim = '#462c1c';
    addMasonryPlinth(F, hw, hd, 0.48, '#7c828e', true);
    F.detail(0, 1.72, 0, hw * 2, 2.48, hd * 2, brick, 0, 0, NO_BOTTOM);
    F.detail(0, 2.98, 0, hw * 2 + 0.30, 0.20, hd * 2 + 0.30, '#d8ceb8');
    addLeadedStainedGlass(F, -1.65, 1.72, hd + 0.015, 1.85, 1.55, 0.08, 0);
    addLeadedStainedGlass(F,  1.65, 1.72, hd + 0.015, 1.85, 1.55, 0.08, 0);
    F.detail(0, 2.75, hd + 0.58, hw * 1.92, 0.14, 1.05, '#a82c26');
    F.detail(0, 2.89, hd + 0.58, hw * 1.86, 0.14, 0.98, '#f2f7fd');
    F.detail(0, 4.22, 0, hw * 1.96, 2.28, hd * 1.96, cream, 0, 0, NO_BOTTOM);
    for (let x = -hw + 0.1; x <= hw; x += 1.8) F.detail(x, 4.22, hd - 0.06, 0.16, 2.28, 0.10, trim);
    addLeadedStainedGlass(F, 0, 4.28, hd - 0.01, 2.65, 1.38, 0.08, 0);
    addBalcony(F, 3.12, hw - 0.1, hd - 0.04, 0.62, '#2d3138', trim);
    addSnowRoof(F, 5.45, hw, hd, 4, pal, 3, { form: 'kirizuma', stepH: 0.32, eaveX: 0.80, eaveZ: 0.80, goldCaps: false });
    F.light(0, 2.4, hd + 1.5, 1.0, 0.76, 0.38, 12.0, true, 0, 0.34);
    F.collider(hw + 0.6, hd + 1.0, 0.4);
    return { x: cx, y: baseY, z: cz, hw: hw + 0.7, hd: hd + 1.0, kind: 'taisho_stained_glass_cafe' };
  }

  // 22. 渡り廊下付き湯屋別棟 (Vermilion Bathhouse Annex w/ Elevated Sky-Corridor)
  function buildYuyaAnnexCorridor(cx, baseY, cz, yaw = 0) {
    const F = A.makeFrame(cx, baseY, cz, yaw, 1.0);
    const pal = A.ROOF_PALETTES[4];
    const hw = 4.1, hd = 3.4, verm = '#b83224', plaster = '#f1e5d0', timber = '#3c2315', snow = '#f2f7fd';
    addMasonryPlinth(F, hw, hd, 0.62, '#7a808c', true);
    F.detail(0, 1.92, 0, hw * 2, 2.60, hd * 2, verm, 0, 0, NO_BOTTOM);
    addFineShoji(F, 0, 1.92, hd + 0.015, 4.8, 1.58, 0.08, 0);
    addSnowRoof(F, 3.26, hw, hd, 2, pal, 0, { stepH: 0.28, eaveX: 0.78, eaveZ: 0.75, goldCaps: false });
    F.detail(0, 3.45, hd + 0.55, hw * 1.65, 0.15, 0.72, snow);
    F.detail(0, 4.78, 0, hw * 1.76, 2.24, hd * 1.76, plaster, 0, 0, NO_BOTTOM);
    addBalcony(F, 3.74, hw * 0.88, hd * 0.88, 0.65, verm, timber);
    addFineShoji(F, 0, 4.82, hd * 0.88 + 0.015, 4.2, 1.38, 0.08, 0);
    for (const sx of [-1, 1]) A.buildPaperLantern(F, sx * (hw + 0.38), 4.65, hd + 0.42, 0.28, 0.40, '#ff6834', 0.22);
    // Elevated covered corridor wing projecting right
    F.detail(hw + 1.45, 4.45, 0, 2.8, 1.85, 2.1, verm);
    addFineShoji(F, hw + 1.45, 4.45, 1.07, 2.1, 1.05, 0.08, 0);
    F.detail(hw + 1.45, 5.52, 0, 3.1, 0.22, 2.6, '#2e3645');
    F.detail(hw + 1.45, 5.72, 0, 2.9, 0.16, 2.4, snow);
    for (const sx of [hw + 0.6, hw + 2.4]) F.detail(sx, 1.92, 0, 0.26, 3.4, 0.26, verm);
    addSnowRoof(F, 5.96, hw * 0.90, hd * 0.90, 4, pal, 0, { form: 'irimoya', stepH: 0.32, eaveX: 0.90, eaveZ: 0.86, goldCaps: true });
    F.detail(0, 6.28, hd * 0.88 + 0.48, hw * 1.4, 0.16, 0.82, snow);
    F.light(0, 2.8, hd + 1.6, 1.0, 0.72, 0.32, 13.0, true, 0, 0.36);
    F.collider(hw + 2.8, hd + 1.0, 0.45);
    return { x: cx, y: baseY, z: cz, hw: hw + 2.8, hd: hd + 1.1, kind: 'yuya_annex_corridor' };
  }

  // 23. 白漆喰・なまこ壁の大蔵 (Grand White-Plaster & Namako-Wall Storehouse)
  function buildGrandKuraStorehouse(cx, baseY, cz, yaw = 0) {
    const F = A.makeFrame(cx, baseY, cz, yaw, 1.0);
    const pal = A.ROOF_PALETTES[0];
    const hw = 3.5, hd = 3.1, h = 4.6, snow = '#f2f7fd';
    addMasonryPlinth(F, hw, hd, 0.62, '#787e8a', true);
    F.detail(0, 0.62 + h * 0.5, 0, hw * 2, h, hd * 2, '#f5efe2', 0, 0, NO_BOTTOM);
    F.detail(0, 1.52, hd - 0.02, hw * 2 + 0.06, 1.8, 0.09, '#2a2e38');
    F.detail(0, 1.52, -hd + 0.02, hw * 2 + 0.06, 1.8, 0.09, '#2a2e38');
    F.detail(0, 1.72, hd + 0.04, 1.85, 2.1, 0.14, '#36241a');
    F.detail(0, 3.85, hd + 0.02, 1.15, 0.82, 0.08, '#ffcf6e', 1.45);
    F.detail(0, 3.85, hd + 0.08, 1.28, 0.10, 0.06, '#2d2420', 0, 0, NO_BACK);
    F.detail(0, 2.88, hd + 0.55, 2.4, 0.18, 0.95, '#3b2416');
    F.detail(0, 3.04, hd + 0.55, 2.3, 0.18, 0.90, snow);
    addSnowRoof(F, 5.28, hw, hd, 5, pal, 3, { form: 'kirizuma', stepH: 0.34, eaveX: 0.90, eaveZ: 0.85, goldCaps: false });
    F.light(0, 2.5, hd + 1.4, 1.0, 0.74, 0.36, 10.5, true, 0, 0.28);
    F.collider(hw + 0.6, hd + 0.9, 0.4);
    return { x: cx, y: baseY, z: cz, hw: hw + 0.7, hd: hd + 0.9, kind: 'grand_kura_storehouse' };
  }

  // 24. 回廊と竹垣の大露天風呂御殿 (Luxury Cloistered Rotenburo Palace)
  function buildGrandRotenburoPalace(cx, baseY, cz, yaw = 0) {
    const F = A.makeFrame(cx, baseY, cz, yaw, 1.0);
    const pal = A.ROOF_PALETTES[4];
    const hw = 5.4, hd = 4.6, wood = '#52321d', bam = '#c89e4c', snow = '#f2f7fd';
    F.detail(0, 0.32, 0, hw * 2, 0.64, hd * 2, '#7c828e', 0, 0, NO_BOTTOM);
    const q = F.pt(0, 0.68, 0.4);
    A.Scene.waterTiles.push({ x: q[0], y: q[1], z: q[2], width: 7.4, depth: 5.6, thermal: true, foam: 0.24 });
    // Back timber viewing cloister pavilion with warm shoji & curved roof
    F.detail(0, 1.95, -hd + 1.15, hw * 1.85, 2.65, 2.1, '#683f25', 0, 0, NO_BOTTOM);
    addFineShoji(F, 0, 1.98, -hd + 2.22, 6.2, 1.65, 0.08, 0);
    const pBack = F.pt(0, 0, -hd + 1.15);
    const Fb = A.makeFrame(pBack[0], pBack[1], pBack[2], yaw, 1.0);
    addSnowRoof(Fb, 3.35, hw * 0.95, 1.35, 3, pal, 3, { form: 'irimoya', stepH: 0.30, eaveX: 0.85, eaveZ: 0.75, goldCaps: false });
    // Perimeter bamboo walls & snow-capped boulders framing the steaming bath
    for (const side of [-1, 1]) {
      F.detail(side * (hw - 0.2), 1.65, 0.9, 0.26, 2.4, hd * 1.45, bam);
      F.detail(side * (hw - 0.2), 2.94, 0.9, 0.34, 0.16, hd * 1.48, snow);
      A.buildPaperLantern(F, side * 3.8, 2.45, -hd + 2.45, 0.30, 0.42, '#ffbe56', 0.22);
      F.detail(side * 3.6, 1.02, 2.8, 1.8, 1.2, 1.6, '#727884');
      F.detail(side * 3.6, 1.72, 2.8, 1.65, 0.24, 1.45, snow);
    }
    addSteam(F, -1.8, 1.1, 0.4); addSteam(F, 1.8, 1.1, 0.4); addSteam(F, 0, 1.2, 1.6);
    F.light(0, 2.2, 0.6, 0.55, 0.92, 1.0, 13.0, true, 0, 0.34);
    F.collider(hw + 0.5, hd + 0.5, 0.4);
    return { x: cx, y: baseY, z: cz, hw: hw + 0.6, hd: hd + 0.6, kind: 'grand_rotenburo_palace' };
  }

  // 25. 宿坊・大茶寮 (2-Story Temple Shukubo Lodging & Grand Tea Hall)
  function buildTempleShukuboSaryo(cx, baseY, cz, yaw = 0) {
    if (H.MasterSnowMachiya) return H.MasterSnowMachiya.buildMasterTempleShukuboSaryo(cx, baseY, cz, yaw);
    const F = A.makeFrame(cx, baseY, cz, yaw, 1.0);
    const pal = A.ROOF_PALETTES[5];
    const hw = 4.3, hd = 3.4, wood = '#4a2d1b', plaster = '#f3ead8';
    addMasonryPlinth(F, hw, hd, 0.56, '#7c828e', true);
    F.detail(0, 1.84, 0, hw * 2, 2.55, hd * 2, plaster, 0, 0, NO_BOTTOM);
    for (let x = -hw; x <= hw + 0.05; x += 2.15) F.detail(x, 1.84, hd - 0.055, 0.18, 2.55, 0.16, wood);
    addFineShoji(F, 0, 1.84, hd + 0.015, 5.2, 1.75, 0.08, 0);
    A.buildEngawa(F, 0, hd + 0.72, hw * 1.85, 1.25, 0.32, 0.25);
    addSnowRoof(F, 3.16, hw, hd, 2, pal, 3, { stepH: 0.26, eaveX: 0.75, eaveZ: 0.72, goldCaps: false });
    F.detail(0, 4.58, 0, hw * 1.72, 2.18, hd * 1.72, plaster, 0, 0, NO_BOTTOM);
    addBalcony(F, 3.56, hw * 0.86, hd * 0.86, 0.58, wood, wood);
    addFineShoji(F, 0, 4.62, hd * 0.86 + 0.015, 4.4, 1.32, 0.08, 0);
    for (const sx of [-2.8, 2.8]) A.buildPaperLantern(F, sx, 2.75, hd + 0.95, 0.28, 0.40, '#ffd06c', 0.22);
    addSnowRoof(F, 5.72, hw * 0.88, hd * 0.88, 4, pal, 3, { form: 'irimoya', stepH: 0.32, eaveX: 0.92, eaveZ: 0.88, goldCaps: false });
    F.light(0, 2.5, hd + 1.6, 1.0, 0.74, 0.36, 12.5, true, 0, 0.34);
    F.collider(hw + 0.7, hd + 1.3, 0.45);
    return { x: cx, y: baseY, z: cz, hw: hw + 0.8, hd: hd + 1.3, kind: 'temple_shukubo_saryo' };
  }

  // 26. 朱塗りの絵馬堂・経蔵 (Sacred Vermilion Ema-do / Kyozo Pavilion)
  function buildShrineEmadoKyozo(cx, baseY, cz, yaw = 0) {
    if (H.MasterSnowMachiya) return H.MasterSnowMachiya.buildMasterShrineEmadoKyozo(cx, baseY, cz, yaw);
    const F = A.makeFrame(cx, baseY, cz, yaw, 1.0);
    const pal = A.ROOF_PALETTES[6];
    const hw = 3.2, hd = 2.7, verm = '#c63226', plaster = '#f5eedc', snow = '#f2f7fd';
    addMasonryPlinth(F, hw, hd, 0.72, '#7d838e', true);
    addBalcony(F, 0.76, hw - 0.15, hd - 0.15, 0.58, verm, '#5a341e');
    F.detail(0, 2.02, 0, hw * 1.85, 2.55, hd * 1.85, plaster, 0, 0, NO_BOTTOM);
    for (const sx of [-hw * 0.92, 0, hw * 0.92]) F.detail(sx, 2.02, hd * 0.92 - 0.04, 0.24, 2.55, 0.12, verm);
    addFineShoji(F, 0, 2.04, hd * 0.92 + 0.015, 3.4, 1.45, 0.08, 0);
    for (const sx of [-1.9, 1.9]) A.buildPaperLantern(F, sx, 2.88, hd + 0.48, 0.28, 0.40, '#ff6834', 0.22);
    const rTop = addSnowRoof(F, 3.35, hw, hd, 4, pal, 0, { form: 'hogyo', stepH: 0.32, eaveX: 0.90, eaveZ: 0.88, goldCaps: true });
    for (const sz of [-1, 1]) F.detail(0, 3.58, sz * (hd + 0.45), hw * 1.9, 0.16, 0.85, snow);
    F.detail(0, rTop - 0.65, 0, 2.2, 0.18, 2.2, snow);
    F.light(0, 2.4, hd + 1.3, 1.0, 0.72, 0.34, 11.5, true, 0, 0.32);
    F.collider(hw + 0.6, hd + 0.9, 0.4);
    return { x: cx, y: baseY, z: cz, hw: hw + 0.7, hd: hd + 0.9, kind: 'shrine_emado_kyozo' };
  }

  const CATALOG=[
    ['grand_yuya_palace',buildGrandYuyaPalace],['snow_five_story_pagoda',buildSnowFiveStoryPagoda],
    ['snow_copper_shrine',buildSnowCopperShrine],['snow_romon_gate',buildSnowRomonGate],['snow_bell_tower',buildSnowBellTower],
    ['ginzan_four_story_ryokan',buildGinzanFourStoryRyokan],['taisho_retro_hotel',buildTaishoRetroHotel],
    ['snow_flat_onsen_inn',buildSnowFlatOnsenInn],['master_gassho',buildMasterGasshoHouse],['kawadoko_snow_ryotei',buildKawadokoSnowRyotei],
    ['onsen_manju_shop',buildOnsenManjuShop],['shateki_arcade',buildShatekiArcade],['snow_sake_brewery',buildSnowSakeBrewery],
    ['wagasa_lantern_shop',buildWagasaLanternShop],['kokeshi_craft_shop',buildKokeshiCraftShop],
    ['snow_amazake_teahouse',buildSnowAmazakeTeahouse],['snow_blacksmith',buildSnowBlacksmith],
    ['snow_footbath_pavilion',buildSnowFootbathPavilion],['snow_boathouse',buildSnowBoathouse],
    ['two_tier_onsen_kamakura',buildTwoTierOnsenKamakuraSanctuary],
    ['taisho_stained_glass_cafe',buildTaishoStainedGlassCafe],['yuya_annex_corridor',buildYuyaAnnexCorridor],
    ['grand_kura_storehouse',buildGrandKuraStorehouse],['grand_rotenburo_palace',buildGrandRotenburoPalace],
    ['temple_shukubo_saryo',buildTempleShukuboSaryo],['shrine_emado_kyozo',buildShrineEmadoKyozo]
  ];

  // Details sit outside the facade surface. Keep the architectural vocabulary specific to each catalogue plate.
  function finishCatalog(F,kind) {
    const wood='#452b1c',snow='#f5f9ff';
    if(kind==='grand_yuya_palace') {
      // Warm hanging eaves lanterns across front gallery matching aburaya.jpg
      for(let i=-3;i<=3;i++)if(i!==0)A.buildPaperLantern(F,i*1.15,3.55,5.35,0.24,0.36,'#ffb357',0.22);
    } else if(kind==='ginzan_four_story_ryokan' && !H.MasterSnowArch) {
      for(let floor=0;floor<4;floor++) {
        const y=0.56+floor*2.25;
        for(const side of [-1,1]) {
          addFineShoji(F,side*3.965,y+1.15,-0.6,4.6,1.25,0.08,side*Math.PI/2);
          F.detail(0,y+2.15,side*3.9,8.6,0.13,1.1,snow);
          F.detail(side*4.08,y+.56,0,.14,.09,6.9,'#bb3c2c');
          for(let z=-3;z<=3;z+=.6)F.detail(side*4.08,y+.28,z,.09,.46,.09,'#b93c2c');
        }
        for(let x=-3.6;x<=3.7;x+=0.6) {
          if(floor===0&&(Math.abs(x)<1.32||(Math.abs(x)>1.85&&Math.abs(x)<3.45)))continue;
          F.detail(x,y+0.28,3.455,0.08,0.44,0.04,wood);
        }
      }
    } else if(kind==='taisho_retro_hotel' && !H.MasterSnowArch) {
      for(let row=0;row<9;row++)for(let k=0;k<15;k++) {
        const x=-4.10+(k+(row%2)*0.5)*0.55;
        if(Math.abs(x)<1.25||(Math.abs(x)>1.95&&Math.abs(x)<3.55)||Math.abs(x)>4.15)continue;
        F.detail(x,0.68+row*0.26,3.61,0.50,0.035,0.03,'#d7b69d');
      }
      for(const side of [-1,1])addLeadedStainedGlass(F,side*2.7,6.4,3.615,1.3,1.25,0.08);
    } else if(kind==='snow_bell_tower') {
      for(let i=0;i<7;i++) {
        const w=0.82+Math.sin(i/6*Math.PI)*0.26;
        F.detail(0,2.57+i*0.18,0,w,0.09,w,'#4c6457');
      }
      for(let k=0;k<8;k++) {
        const a=k*Math.PI/4;
        F.detail(Math.sin(a)*0.51,3.35,Math.cos(a)*0.51,0.075,0.48,0.075,'#78927c');
      }
    } else if(kind==='snow_blacksmith') {
      for(let row=0;row<11;row++) {
        F.detail(-1.95,1.45+row*0.42,-0.56,1.08,0.035,0.045,'#a8a6a0');
        F.detail(-1.36,1.45+row*0.42,-1.15,0.045,0.035,1.08,'#a8a6a0');
      }
      F.detail(1.35,1.32,1.35,1.30,0.16,0.60,'#242b32');
      for(let k=0;k<6;k++)F.detail(2.8,0.60+k*0.18,2.0,0.18,0.15,1.10,'#c18a50');
    } else if(kind==='onsen_manju_shop') {
      for(const x of [-0.95,0.95])for(let k=0;k<6;k++) {
        const a=k*Math.PI/3;
        F.detail(x+Math.sin(a)*0.24,2.11,3.62+Math.cos(a)*0.24,0.14,0.10,0.14,'#fff1cc');
      }
    } else if(kind==='kokeshi_craft_shop') {
      for(const base of [1.28,3.12])for(const side of [-1,1])for(let k=0;k<3;k++) {
        const x=side*(base<2?2.2:1.8)+(k-1)*0.46,front=base<2?3.75:3.62;
        F.detail(x-0.045,base+0.55,front,0.025,0.028,0.025,'#271e20');
        F.detail(x+0.045,base+0.55,front,0.025,0.028,0.025,'#271e20');
        for(let j=0;j<3;j++)F.detail(x,base+0.10+j*0.10,front,0.21,0.028,0.035,j%2?'#ffe0a1':'#dfb64d');
      }
    } else if(kind==='snow_boathouse') {
      for(const side of [-1,1])F.detail(0.85+side*0.58,0.63,0.35,0.12,0.32,3.8,'#a57949');
      for(let k=0;k<5;k++)F.detail(0.85,0.63,-1.0+k*0.63,1.0,0.10,0.21,'#b38a54');
      F.box(0.3,0.90,0.1,0.09,0.08,3.2,'#d0af73',0,0.25);
    }
    // Snow eave teeth and exposed rafter ends are finer than the terrain voxel size.
    const params={snow_flat_onsen_inn:[5.1,3.8,3.9],master_gassho:[3.8,4.65,3.38],onsen_manju_shop:[3.4,3.15,3.34],
      shateki_arcade:[3.7,3.4,3.55],snow_sake_brewery:[4.2,3.65,4.62],wagasa_lantern_shop:[3.5,3.25,3.4],
      kokeshi_craft_shop:[3.3,3.4,5.23],snow_amazake_teahouse:[3.4,3.05,3.2],snow_blacksmith:[3.5,3.25,3.2],
      snow_footbath_pavilion:[3.2,2.8,3.37],snow_boathouse:[3.0,3.0,4.2],kawadoko_snow_ryotei:[3.7,3.4,6.23]};
    const q=params[kind];
    if(q)for(let k=-7;k<=7;k++) {
      const x=k*q[0]/7.5;
      F.detail(x,q[2]-0.10,q[1],0.08,0.16,0.50,wood);
      F.detail(x,q[2]+0.10,q[1]+0.24,0.11,0.14+(k%3)*0.025,0.09,snow);
    }
  }

  // 雪化粧の老松 (snow_pine.jpg 基準：うねった根張り＋S字曲がり幹＋水平の枝＋層状の丸い雪被り松葉パッド)
  function buildSnowBranchPine(x,y,z,seed,scale=1.0) {
    const F=A.makeFrame(x,y,z,(hash3(seed,11,5)-0.5)*Math.PI*2,scale);
    const barkA='#543622',barkB='#422919',leafA='#1b4432',leafB='#25553e',leafDark='#143526',snowA='#eef5fc',snowB='#f8fbff';
    // 1. Flared surface roots gripping the snow
    for(let r=0;r<6;r++) {
      const a=r*Math.PI/3+(seed%5)*0.18;
      F.box(Math.cos(a)*0.85,0.24,Math.sin(a)*0.85,0.34,0.30,1.45,r%2?barkA:barkB,0,Math.PI/2-a,0.28);
      F.box(Math.cos(a)*1.45,0.10,Math.sin(a)*1.45,0.22,0.18,0.68,barkB,0,Math.PI/2-a,0.12);
    }
    // 2. Sculpted S-curve gnarled trunk (10 tapered segments)
    const trunkPts=[
      [0.0,0.25,0.0,0.92],[0.38,0.95,0.08,0.78],[0.88,1.72,0.15,0.66],[0.95,2.52,0.10,0.58],
      [0.42,3.25,0.0,0.52],[-0.18,4.02,-0.06,0.46],[-0.25,4.85,-0.04,0.40],[0.02,5.68,0.04,0.34],
      [0.24,6.45,0.08,0.28],[0.18,7.15,0.06,0.22]
    ];
    for(let i=0;i<trunkPts.length;i++) {
      const [tx,ty,tz,tw]=trunkPts[i];
      const nx=i<trunkPts.length-1?trunkPts[i+1][0]-tx:0,nz=i<trunkPts.length-1?trunkPts[i+1][2]-tz:0;
      F.box(tx,ty,tz,tw,0.96,tw*0.94,i%2?barkA:barkB,0,Math.atan2(nx,nz),0,-nx*0.32);
    }
    // Helper: layered cloud-pruned pine needle pad topped with soft 2-tier snow pillow
    const addPinePad=(px,py,pz,rx,rz,h=0.58)=>{
      F.detail(px,py,pz,rx*2.0,h,rz*1.68,leafDark);
      F.detail(px,py+0.04,pz,rx*1.65,h-0.06,rz*2.0,leafA);
      F.detail(px,py+h*0.34,pz,rx*1.78,h*0.44,rz*1.78,leafB);
      F.detail(px,py+h*0.64,pz,rx*1.58,0.22,rz*1.48,snowA);
      F.detail(px,py+h*0.80,pz,rx*1.12,0.18,rz*1.04,snowB);
    };
    // 3. Sweeping horizontal limbs & layered snow-dusted cloud pads (matching snow_pine.jpg silhouette!)
    // Left lower dramatic sweeping bough
    F.box(-1.15,3.58,0.10,0.26,0.24,2.55,barkA,0,Math.PI/2,0.08);
    F.box(-2.55,3.45,0.28,0.20,0.18,1.65,barkB,0,Math.PI/2-0.18,-0.04);
    addPinePad(-2.15,4.05,0.35,1.25,1.05,0.56);
    addPinePad(-3.45,3.72,0.52,1.15,0.95,0.52);
    addPinePad(-2.75,4.45,-0.55,1.05,0.92,0.50);
    // Right mid sweeping bough
    F.box(1.35,4.42,-0.15,0.24,0.22,2.45,barkA,0,-Math.PI/2,0.06);
    F.box(2.55,4.28,-0.32,0.18,0.16,1.45,barkB,0,-Math.PI/2+0.2,-0.05);
    addPinePad(1.95,4.95,-0.25,1.28,1.08,0.58);
    addPinePad(3.15,4.55,-0.45,1.12,0.96,0.52);
    // Mid-upper left & back boughs
    F.box(-0.95,5.65,-0.15,0.20,0.18,1.65,barkA,0,Math.PI/2+0.25,0.12);
    addPinePad(-1.55,6.12,-0.18,1.18,0.98,0.54);
    addPinePad(-0.25,6.35,0.75,1.05,0.92,0.52);
    addPinePad(1.15,6.25,0.32,1.02,0.88,0.50);
    // Rounded snow-crowned apex
    addPinePad(0.15,7.35,0.05,1.25,1.12,0.60);
    addPinePad(0.55,7.88,-0.12,0.88,0.82,0.48);
  }
  // 主役の満開冬桜 (Lush, full-crowned rounded pale-pink winter cherry with sculpted dark bark & soft snow caps)
  function buildSnowWinterCherry(x,y,z,seed,scale=1.0) {
    if (H.MasterSnowArch) return H.MasterSnowArch.buildMasterWinterSakura(x, y, z, seed, scale);
    const F=A.makeFrame(x,y,z,(hash3(seed,13,7)-0.5)*Math.PI*2,scale);
    const barkA='#4e332c',barkB='#3d2621';
    const pinkDeep='#e89dc0',pinkMid='#f7bfd9',pinkLight='#ffdbed',pinkPale='#fff2f8',snowTop='#f5f9ff';
    // Flared roots & gracefully curved trunk
    for(let r=0;r<5;r++) {
      const a=r*Math.PI*2/5+(seed%4)*0.22;
      F.box(Math.cos(a)*0.75,0.22,Math.sin(a)*0.75,0.28,0.26,1.20,r%2?barkA:barkB,0,Math.PI/2-a,0.24);
    }
    const trunk=[
      [0.0,0.45,0.0,0.72],[0.18,1.25,0.08,0.62],[0.32,2.05,0.12,0.52],
      [0.22,2.85,0.06,0.44],[0.06,3.60,-0.02,0.36],[0.0,4.25,0.0,0.28]
    ];
    for(let i=0;i<trunk.length;i++) {
      const [tx,ty,tz,tw]=trunk[i];
      F.box(tx,ty,tz,tw,0.92,tw,i%2?barkA:barkB,0,0,0,i<3?-0.10:0.08);
    }
    // Helper: soft rounded multi-layered blossom cushion with subtle twilight glow & delicate snow dusting
    const addBlossomCloud=(px,py,pz,rx,ry,rz)=>{
      F.detail(px,py-ry*0.22,pz,rx*1.82,ry*0.72,rz*1.64,pinkDeep,0.10);
      F.detail(px,py,pz,rx*2.02,ry*0.86,rz*1.74,pinkMid,0.16);
      F.detail(px,py+ry*0.06,pz,rx*1.70,ry*0.82,rz*2.02,pinkLight,0.20);
      F.detail(px,py+ry*0.36,pz,rx*1.48,ry*0.58,rz*1.48,pinkPale,0.24);
      F.detail(px,py+ry*0.62,pz,rx*1.04,0.20,rz*0.98,snowTop,0.05);
    };
    // 5 spreading boughs supporting a full, harmonious rounded cherry crown
    const boughs=[
      [-2.10,4.25,0.55,1.55,1.10,1.40],
      [2.15,4.45,-0.45,1.55,1.12,1.42],
      [-0.45,4.55,2.05,1.48,1.08,1.42],
      [0.55,4.60,-2.00,1.45,1.06,1.38],
      [-1.55,5.35,-1.25,1.38,1.02,1.32],
      [1.45,5.45,1.20,1.38,1.02,1.32],
    ];
    for(let i=0;i<boughs.length;i++) {
      const [bx,by,bz,rx,ry,rz]=boughs[i];
      const ang=Math.atan2(bx,bz),len=Math.hypot(bx,bz);
      if(i<4)F.box(bx*0.46,by-0.65,bz*0.46,0.22,0.20,len*0.85,barkA,0,ang,-0.24);
      addBlossomCloud(bx,by,bz,rx,ry,rz);
    }
    // Full rounded crown apex
    addBlossomCloud(0.05,6.15,0.0,1.88,1.32,1.78);
    addBlossomCloud(-0.20,6.95,0.15,1.22,0.88,1.18);
  }
  // Dignified lattice timber privacy fence placed exclusively in the neat gaps between riverfront ryokan
  function buildLatticeScreenFence(cx, baseY, cz, yaw = 0, len = 3.2) {
    const F = A.makeFrame(cx, baseY, cz, yaw, 1.0);
    const wood = '#4a2d1b', dark = '#362013', snow = '#f2f7fd';
    F.detail(0, 0.20, 0, len, 0.40, 0.28, '#7c828e', 0, 0, NO_BOTTOM);
    const slats = Math.max(5, Math.round(len / 0.34));
    for (let i = 0; i <= slats; i++) {
      const u = lerp(-len * 0.46, len * 0.46, i / slats);
      F.detail(u, 1.15, 0, 0.10, 1.52, 0.12, i % 2 ? wood : dark);
    }
    F.detail(0, 0.56, 0, len, 0.10, 0.16, dark);
    F.detail(0, 1.78, 0, len, 0.12, 0.18, dark);
    F.detail(0, 2.02, 0, len + 0.24, 0.16, 0.48, '#2f3745');
    F.detail(0, 2.16, 0, len + 0.18, 0.12, 0.42, snow);
  }
  // =========================================================================
  // PUBLIC STREET FURNITURE & SCENIC OVERLOOK DECKS (Z-fighting safe)
  // =========================================================================
  function buildWoodBench(cx, baseY, cz, yaw = 0) {
    const F = A.makeFrame(cx, baseY, cz, yaw, 1.0);
    F.detail(0, 0.44, 0, 1.85, 0.10, 0.56, '#7a4d2b');
    F.detail(0, 0.80, -0.24, 1.85, 0.34, 0.08, '#683f22');
    F.detail(0, 1.00, -0.24, 1.78, 0.06, 0.10, '#f0f6fc');
    for (const sx of [-0.78, 0.78]) {
      F.detail(sx, 0.22, 0, 0.12, 0.44, 0.48, '#4a2c18');
      F.detail(sx, 0.58, 0.02, 0.10, 0.18, 0.44, '#5c3820');
    }
  }

  function buildRedMoosenBench(cx, baseY, cz, yaw = 0) {
    const F = A.makeFrame(cx, baseY, cz, yaw, 1.0);
    for (const sx of [-0.88, 0.88]) F.detail(sx, 0.24, 0, 0.14, 0.48, 0.62, '#4a2d1b');
    F.detail(0, 0.52, 0, 2.25, 0.14, 0.82, '#c02d28');
    F.detail(0.55, 0.66, 0.05, 0.32, 0.14, 0.32, '#3a2e28');
    F.detail(0.18, 0.64, 0.12, 0.14, 0.10, 0.14, '#f5eedc');
  }

  function buildRestAzumaya(cx, baseY, cz, yaw = 0) {
    const F = A.makeFrame(cx, baseY, cz, yaw, 1.0);
    const pal = A.ROOF_PALETTES[5];
    F.detail(0, 0.12, 0, 4.4, 0.24, 4.4, '#8b919d', 0, 0, NO_BOTTOM);
    for (const sx of [-1.75, 1.75]) for (const sz of [-1.75, 1.75]) {
      F.detail(sx, 1.56, sz, 0.24, 2.68, 0.24, '#56341f');
    }
    F.detail(0, 0.54, -1.55, 3.1, 0.12, 0.56, '#845430');
    F.detail(1.55, 0.54, 0, 0.56, 0.12, 2.6, '#845430');
    A.buildPaperLantern(F, 0, 2.48, 0, 0.34, 0.44, '#ffca66', 0.26);
    addSnowRoof(F, 2.95, 2.1, 2.1, 3, pal, 3, { form: 'hogyo', stepH: 0.30, eaveX: 0.72, eaveZ: 0.72, goldCaps: false });
  }

  function buildMiniFootbath(cx, baseY, cz, yaw = 0) {
    const F = A.makeFrame(cx, baseY, cz, yaw, 1.0);
    F.detail(0, 0.22, 0, 4.2, 0.44, 3.2, '#828894', 0, 0, NO_BOTTOM);
    const q = F.pt(0, 0.46, 0);
    A.Scene.waterTiles.push({ x: q[0], y: q[1], z: q[2], width: 2.8, depth: 1.9, thermal: true, foam: 0.15 });
    for (const sz of [-1.25, 1.25]) F.detail(0, 0.52, sz, 3.8, 0.16, 0.52, '#8d5b34');
    for (const sx of [-1.72, 1.72]) F.detail(sx, 0.52, 0, 0.52, 0.16, 2.0, '#8d5b34');
    F.detail(0, 0.86, -1.35, 0.28, 0.64, 0.28, '#6e7480');
    F.detail(0, 0.92, -1.05, 0.12, 0.12, 0.52, '#a88848');
    addSteam(F, 0, 0.85, 0);
  }

  function buildLanternPole(cx, baseY, cz, yaw = 0) {
    const F = A.makeFrame(cx, baseY, cz, yaw, 1.0);
    F.detail(0, 1.65, 0, 0.16, 3.3, 0.16, '#482b18');
    F.detail(0, 3.15, 0.45, 0.12, 0.12, 1.05, '#5a3620');
    A.buildPaperLantern(F, 0, 2.55, 0.88, 0.32, 0.46, '#ff6a38', 0.24);
  }

  function buildOnsenSignboard(cx, baseY, cz, yaw = 0) {
    const F = A.makeFrame(cx, baseY, cz, yaw, 1.0);
    for (const sx of [-0.82, 0.82]) F.detail(sx, 1.05, 0, 0.14, 2.1, 0.14, '#4e301c');
    F.detail(0, 1.32, 0, 1.68, 1.02, 0.10, '#6a4226');
    F.detail(0, 1.32, 0.08, 1.44, 0.82, 0.04, '#f4ead2', 0, 0, NO_BACK);
    F.detail(0, 1.48, 0.12, 0.96, 0.12, 0.03, '#b83226', 0, 0, FRONT_FACE);
    F.detail(0, 1.22, 0.12, 1.12, 0.08, 0.03, '#3b2b22', 0, 0, FRONT_FACE);
    F.detail(0, 2.14, 0, 2.08, 0.14, 0.56, '#3a4250');
    F.detail(0, 2.26, 0, 1.98, 0.10, 0.50, '#f2f7fd');
  }

  function buildRedPostbox(cx, baseY, cz, yaw = 0) {
    const F = A.makeFrame(cx, baseY, cz, yaw, 1.0);
    F.detail(0, 0.32, 0, 0.34, 0.64, 0.34, '#343840');
    F.detail(0, 0.96, 0, 0.54, 0.72, 0.54, '#cc2c24');
    F.detail(0, 1.12, 0.29, 0.32, 0.08, 0.04, '#1e2024', 0, 0, FRONT_FACE);
    F.detail(0, 1.38, 0, 0.62, 0.12, 0.62, '#c0261e');
    F.detail(0, 1.48, 0, 0.50, 0.08, 0.50, '#f2f7fd');
  }

  function buildChozuyaAndEma(cx, baseY, cz, yaw = 0) {
    const F = A.makeFrame(cx, baseY, cz, yaw, 1.0);
    const pal = A.ROOF_PALETTES[6];
    // Chozuya purification basin
    F.detail(0, 0.52, 0, 2.1, 0.82, 1.35, '#7e8490');
    const q = F.pt(0, 0.95, 0);
    A.Scene.waterTiles.push({ x: q[0], y: q[1], z: q[2], width: 1.65, depth: 0.92, thermal: true, foam: 0.05 });
    F.detail(0, 1.18, -0.45, 1.55, 0.10, 0.10, '#8ba852');
    for (const sx of [-1.25, 1.25]) for (const sz of [-0.92, 0.92]) F.detail(sx, 1.35, sz, 0.20, 2.6, 0.20, '#b83226');
    addSnowRoof(F, 2.68, 1.45, 1.1, 2, pal, 3, { form: 'kirizuma', stepH: 0.24, eaveX: 0.5, eaveZ: 0.5, goldCaps: false });
    // Ema wooden prayer-plaque rack right beside it
    const ex = 3.2;
    for (const dx of [-1.05, 1.05]) F.detail(ex + dx, 1.05, 0, 0.14, 2.1, 0.14, '#6a4226');
    F.detail(ex, 2.14, 0, 2.45, 0.14, 0.55, '#3a4250');
    F.detail(ex, 2.26, 0, 2.35, 0.10, 0.48, '#f2f7fd');
    for (let r = 0; r < 2; r++) {
      F.detail(ex, 1.05 + r * 0.52, 0, 2.0, 0.06, 0.06, '#5c3820');
      for (let i = -3; i <= 3; i++) F.detail(ex + i * 0.26, 0.92 + r * 0.52, 0.06, 0.18, 0.22, 0.04, i % 2 ? '#ecd498' : '#e0c078');
    }
  }

  function buildFirewoodRack(cx, baseY, cz, yaw = 0) {
    const F = A.makeFrame(cx, baseY, cz, yaw, 1.0);
    for (const sx of [-1.15, 1.15]) F.detail(sx, 0.78, 0, 0.12, 1.56, 0.68, '#4d301d');
    for (let row = 0; row < 4; row++) {
      for (let k = -3; k <= 3; k++) {
        F.detail(k * 0.30, 0.24 + row * 0.28, 0, 0.24, 0.24, 0.62, (row + k) % 2 ? '#8f5d34' : '#734826');
      }
    }
    F.detail(0, 1.60, 0, 2.58, 0.12, 0.88, '#4a2e1b');
    F.detail(0, 1.72, 0, 2.48, 0.12, 0.82, '#f2f7fd');
  }

  function buildCuteSnowman(cx, baseY, cz, yaw = 0) {
    const F = A.makeFrame(cx, baseY, cz, yaw, 1.0);
    F.detail(0, 0.46, 0, 0.92, 0.92, 0.92, '#f4f8fd');
    F.detail(0, 1.16, 0, 0.64, 0.62, 0.64, '#ffffff');
    F.detail(0, 0.86, 0, 0.70, 0.14, 0.70, '#cf3028');
    F.detail(0.24, 0.72, 0.34, 0.16, 0.36, 0.08, '#cf3028');
    F.detail(0, 1.54, 0, 0.44, 0.24, 0.44, '#365884');
    F.detail(0, 1.18, 0.36, 0.10, 0.10, 0.22, '#e87828');
    for (const sx of [-0.14, 0.14]) F.detail(sx, 1.28, 0.33, 0.08, 0.08, 0.04, '#24262a', 0, 0, FRONT_FACE);
    for (const sx of [-0.62, 0.62]) F.box(sx, 0.68, 0, 0.48, 0.06, 0.06, '#583822', 0, 0, 0, sx > 0 ? 0.35 : -0.35);
  }

  function buildDangoYataiStall(cx, baseY, cz, yaw = 0) {
    const F = A.makeFrame(cx, baseY, cz, yaw, 1.0);
    const pal = A.ROOF_PALETTES[8];
    F.detail(0, 0.56, 0, 2.55, 1.02, 1.35, '#7e502d', 0, 0, NO_BOTTOM);
    for (const sx of [-1.15, 1.15]) for (const sz of [-0.55, 0.55]) F.detail(sx, 1.48, sz, 0.14, 1.85, 0.14, '#4e301c');
    A.buildNoren(F, 0, 2.26, 0.72, 2.25, 0.55, '#c43228', 4);
    F.detail(-0.55, 1.18, 0.12, 0.62, 0.28, 0.62, '#30343c');
    F.detail(0.55, 1.16, 0.12, 0.68, 0.14, 0.46, '#f4ebd4');
    addSteam(F, -0.55, 1.45, 0.12);
    A.buildPaperLantern(F, -1.28, 2.02, 0.78, 0.28, 0.40, '#ff6234', 0.20);
    A.buildPaperLantern(F,  1.28, 2.02, 0.78, 0.28, 0.40, '#ffd470', 0.20);
    addSnowRoof(F, 2.48, 1.35, 0.85, 2, pal, 3, { form: 'kirizuma', stepH: 0.24, eaveX: 0.45, eaveZ: 0.45, goldCaps: false });
  }

  function buildRiverPierAndBoat(cx, baseY, cz, side = -1) {
    // Extends from bank (side * 15.2) inward over canal water by 3.6m, with a moored traditional wasen rowboat
    const dir = -side; // +1 on west bank (extends east), -1 on east bank (extends west)
    addBox(cx + dir * 1.6, baseY - 0.12, cz, 3.6, 0.20, 2.6, '#754b2c', 0, 0, 0.96, NO_BOTTOM);
    for (const dx of [0.3, 3.1]) for (const dz of [-1.05, 1.05]) {
      addBox(cx + dir * dx, baseY - 0.85, cz + dz, 0.22, 1.65, 0.22, '#4a2e1b');
    }
    // Moored wasen boat floating gently beside pier
    const bx = cx + dir * 2.5, bz = cz + 2.8, by = baseY - 0.42;
    addBox(bx, by, bz, 1.35, 0.34, 4.4, '#8b5730');
    addBox(bx, by + 0.18, bz + 2.1, 0.88, 0.36, 0.85, '#764826');
    addBox(bx, by + 0.18, bz - 2.1, 0.88, 0.36, 0.85, '#764826');
    addBox(bx, by + 0.24, bz, 1.02, 0.10, 0.34, '#c49660');
  }

  // Festive Red x Gold Lantern Garland Arch (提灯の連なり) spanning streets, bridges & plazas
  function buildLanternGarland(x1, z1, x2, z2, baseY, height = 4.6, count = 7) {
    const dx = x2 - x1, dz = z2 - z1, len = Math.hypot(dx, dz), yaw = Math.atan2(dx, dz);
    for (const [px, pz] of [[x1, z1], [x2, z2]]) {
      addBox(px, baseY + height * 0.5, pz, 0.18, height, 0.18, '#4a2b18');
      addBox(px, baseY + height + 0.08, pz, 0.28, 0.12, 0.28, '#c63226');
    }
    for (let i = 0; i < count; i++) {
      const u = (i + 0.5) / count;
      const sag = Math.sin(u * Math.PI) * Math.min(0.95, len * 0.08);
      const lx = lerp(x1, x2, u), lz = lerp(z1, z2, u), ly = baseY + height - 0.35 - sag;
      const col = i % 2 === 0 ? '#ff5232' : '#ffcf5c';
      addBox(lx, ly + 0.24, lz, 0.04, 0.24, 0.04, '#3a2416');
      addBox(lx, ly, lz, 0.34, 0.44, 0.34, col, 1.65, yaw);
      addBox(lx, ly + 0.22, lz, 0.24, 0.06, 0.24, '#362218');
      addBox(lx, ly - 0.22, lz, 0.24, 0.06, 0.24, '#362218');
      if (i === Math.floor(count / 2)) addLight(lx, ly, lz, col, 11.5, 0.32);
    }
  }

  function buildScenicOverlookDeck(cx, baseY, cz, yaw = 0) {
    const F = A.makeFrame(cx, baseY, cz, yaw, 1.0);
    // Cantilevered wooden viewing platform cleanly elevated +0.06 above terrace snow
    F.detail(0, 0.08, 0.85, 9.2, 0.22, 4.6, '#7a4d2c', 0, 0, NO_BOTTOM);
    for (const sx of [-3.8, 0, 3.8]) F.detail(sx, -1.65, 2.6, 0.28, 3.5, 0.28, '#4a2e1b');
    // Non-overlapping timber viewing railing (posts 0.12, mid-rail 0.06, top-rail 0.18)
    F.detail(0, 1.06, 3.05, 9.2, 0.10, 0.18, '#663e22');
    F.detail(0, 0.62, 3.05, 9.0, 0.08, 0.06, '#58341c');
    for (let i = -4; i <= 4; i++) F.detail(i * 1.1, 0.59, 3.05, 0.12, 0.84, 0.12, '#5a361e');
    for (const sx of [-4.5, 4.5]) {
      F.detail(sx, 1.06, 0.90, 0.18, 0.10, 4.1, '#663e22');
      F.detail(sx, 0.62, 0.90, 0.06, 0.08, 4.0, '#58341c');
    }
    // Benches & snow-dusted stone lanterns on deck
    buildWoodBench(...F.pt(-2.3, 0.18, 0.4), yaw);
    buildWoodBench(...F.pt( 2.3, 0.18, 0.4), yaw);
    buildSnowStoneLantern(...F.pt(-4.1, 0.18, 2.4), true);
    buildSnowStoneLantern(...F.pt( 4.1, 0.18, 2.4), true);
  }

  // Organic horseshoe-valley snow terraces hugging the central onsen river, with crisp Ginzan alignment & dense framing forest.
  function buildMasterSnowVillageIsland(ox,oz,baseY=5,level=30) {
    const yLow=baseY,yMid=baseY+8,yThird=baseY+18,yTop=baseY+30,rx=168,rz=162;
    const lightStart=A.Scene.staticLights.length,steamStart=A.Scene.steamSpots.length;
    const built=[],obstacles=[],waterZones=[],stairBounds=[],stairs=[],bridges=[],kamakuras=[],forest=[];
    const nav={ox,oz,rx,rz,yLow,yMid,yThird,yTop,terraceHeights:[yLow,yMid,yThird,yTop],walkPaths:[],obstacles,waterZones,stairBounds,stairs,bridges,buildings:built,kamakuras,forest,pagodaTiers:[],floatingLanterns:[],bathSeats:[],steamClouds:[],version:79,bodyRadius:1.05,laneMax:0.65};
    const inside=(x,z)=>Math.hypot(x/rx,z/rz)+0.032*Math.sin(Math.atan2(z,x)*5+0.5)+0.018*Math.sin(Math.atan2(z,x)*3-0.4);
    // Horseshoe (U-shaped amphitheater) curved terrace lips embracing the central onsen valley!
    const fronts=[
      x=>8+0.0040*x*x+2.0*Math.sin(x*0.065),
      x=>-46+0.0036*x*x+1.8*Math.cos(x*0.055),
      x=>-86+0.0034*x*x+1.6*Math.sin(x*0.060),
    ];
    const grade=(x,z)=>{
      if(inside(x,z)>0.92||Math.abs(x)>116)return yLow;
      if(z<fronts[2](x)&&Math.abs(x)<=92)return yTop;
      if(z<fronts[1](x)&&Math.abs(x)<=108)return yThird;
      if(z<fronts[0](x)&&!(z>-44&&Math.abs(x)<52))return yMid;
      return yLow;
    };
    const riverAxis=z=>z<-44?0:1.35*Math.sin((z+44)*0.036);
    const riverHalf=z=>z<-46?10.5:11.0+Math.max(0,z)*0.010;
    const wrect=(x,z,hw,hd)=>rect(ox+x,oz+z,hw,hd);
    const path=pts=>{const p=pts.map(([x,y,z])=>[ox+x,y,oz+z]);nav.walkPaths.push(p);return p;};
    const routesY=yLow+0.14;

    // 1. STRUCTURED HORSESHOE ROAD & COMPACT PLAZA NETWORK (exact shared endpoints for seamless resident walking!)
    const sLowX=86, sLowZ1=Math.round(fronts[0](sLowX)+14), sLowZ2=Math.round(fronts[0](sLowX)-5);
    const sMidX=90, sMidZ1=Math.round(fronts[1](sMidX)+16), sMidZ2=Math.round(fronts[1](sMidX)-5);
    const sTopLX=-44, sTopLZ1=Math.round(fronts[2](sTopLX)+16), sTopLZ2=Math.round(fronts[2](sTopLX)-5);
    const sTopRX=74,  sTopRZ1=Math.round(fronts[2](sTopRX)+16), sTopRZ2=Math.round(fronts[2](sTopRX)-5);

    for(const side of [-1,1]) {
      const x=side*19.5;
      // Riverfront main promenade
      for(const [a,b] of [[-38,10],[10,44],[44,78],[78,102]])path([[x,routesY,a],[x,routesY,b]]);
      // Compact Forecourt Snow Plaza perimeter loop (x=19.5..58, z=78..102)
      path([[x,routesY,102],[side*62,routesY,102]]);
      path([[side*62,routesY,102],[side*62,routesY,78]]);
      path([[side*62,routesY,78],[x,routesY,78]]);
      // Outer backing street behind 2x riverfront grand palaces (x=58, z=44..78) & cross-avenue to Lower->Mid stairs
      path([[x,routesY,44],[side*62,routesY,44]]);
      path([[side*62,routesY,44],[side*62,routesY,78]]);
      path([[side*62,routesY,44],[side*62,routesY,sLowZ1]]);
      path([[side*62,routesY,sLowZ1],[side*sLowX,routesY,sLowZ1]]);
      // Curved horseshoe terrace avenues (clean 9.2m setback from curved lips so ZERO diagonal road touches stairs or torii!)
      const aveOff = 9.2;
      for(const [f,y,breaks]of [
        [fronts[0],yMid,[58,sLowX,sMidX,106]],
        [fronts[1],yThird,[22,44,74,sMidX,100]],
        [fronts[2],yTop,[22,44,74,84]],
      ])for(let j=1;j<breaks.length;j++) {
        const pts=[];for(let u=breaks[j-1];u<breaks[j];u+=2)pts.push([side*u,y+.14,f(side*u)-aveOff]);
        const u=breaks[j];pts.push([side*u,y+.14,f(side*u)-aveOff]);path(pts);
      }
      // Clean 90-degree perpendicular connectors from stair landings onto curved terrace avenues
      path([[side*sLowX,yMid+.14,sLowZ2],[side*sLowX,yMid+.14,fronts[0](side*sLowX)-aveOff]]);
      path([[side*sMidX,yMid+.14,sMidZ1],[side*sMidX,yMid+.14,fronts[0](side*sMidX)-aveOff]]);
      path([[side*sMidX,yThird+.14,sMidZ2],[side*sMidX,yThird+.14,fronts[1](side*sMidX)-aveOff]]);
      const ux=side<0?-sTopLX:sTopRX, uz1=side<0?sTopLZ1:sTopRZ1, uz2=side<0?sTopLZ2:sTopRZ2;
      path([[side*ux,yThird+.14,uz1],[side*ux,yThird+.14,fronts[1](side*ux)-aveOff]]);
      path([[side*ux,yTop+.14,uz2],[side*ux,yTop+.14,fronts[2](side*ux)-aveOff]]);
    }
    // West arrival promenade from Main Island bridge landing (x=343.1, z=165 -> local -169, -15)
    // Smoothly follows the curved SW coastline strictly on solid snow land (inside<=0.85) AND clear of the stone cliff!
    path([[-168,routesY,-15],[-124,routesY,-15]]);
    path([[-124,routesY,-15],[-124,routesY,44]]);
    path([[-124,routesY,44],[-122,routesY,58]]);
    path([[-122,routesY,58],[-118,routesY,65]]);
    path([[-118,routesY,65],[-108,routesY,67]]);
    path([[-108,routesY,67],[-sLowX,routesY,67]]);
    path([[-sLowX,routesY,67],[-sLowX,routesY,sLowZ1]]);
    // Top-terrace ceremonial courtyard loop in front of Aburaya Palace
    path([[-22,yTop+.14,fronts[2](-22)-9.2],[-22,yTop+.14,-90]]);
    path([[-22,yTop+.14,-90],[22,yTop+.14,-90]]);
    path([[22,yTop+.14,-90],[22,yTop+.14,fronts[2](22)-9.2]]);

    // 2. SIX GRAND STONE STAIRCASES (cleanly following horseshoe terrace heights)
    const localStairs=[
      [-sLowX,sLowZ1,-sLowX,sLowZ2,yLow,yMid],
      [-sMidX,sMidZ1,-sMidX,sMidZ2,yMid,yThird],
      [sTopLX,sTopLZ1,sTopLX,sTopLZ2,yThird,yTop],
      [sLowX,sLowZ1,sLowX,sLowZ2,yLow,yMid],
      [sMidX,sMidZ1,sMidX,sMidZ2,yMid,yThird],
      [sTopRX,sTopRZ1,sTopRX,sTopRZ2,yThird,yTop],
    ];
    for(const [x1,z1,x2,z2,lo,hi] of localStairs) {
      const first=A.Scene.microBoxes.length;
      addSnowStoneStairs(ox+x1,lo+0.0775,oz+z1,ox+x2,hi+0.0775,oz+z2,2.1);
      // Clean flush architectural stone landing pads at exact top & bottom of every staircase
      addBox(ox+x2, hi+0.038, oz+z2-1.4, 4.9, 0.088, 3.2, '#cfd9e3', 0, 0, 0.98, 4);
      addBox(ox+x1, lo+0.038, oz+z1+1.3, 4.9, 0.088, 2.8, '#cfd9e3', 0, 0, 0.98, 4);
      const bounds=geometryBounds(A.Scene.microBoxes.slice(first));
      stairs.push({x1:ox+x1,y1:lo,z1:oz+z1,x2:ox+x2,y2:hi,z2:oz+z2,halfW:2.1,steps:Math.max(10,Math.ceil(Math.max(Math.hypot(x2-x1,z2-z1)*1.5,Math.abs(hi-lo)*2.8))),bounds});stairBounds.push(bounds);
      path([[x1,lo+0.14,z1],[x2,hi+0.14,z2]]);
    }

    // 3. TERRAIN CELLS, MIRROR-CLEAR THERMAL RIVER & ORGANIC COASTLINE
    const landTiles=new Map(),waterStart=A.Scene.waterTiles.length;
    const stairCut=(x,z,y)=>{
      for(const s of stairs){
        const dx=s.x2-s.x1,dz=s.z2-s.z1,u=((ox+x-s.x1)*dx+(oz+z-s.z1)*dz)/(dx*dx+dz*dz);
        if(u<=0.04||u>=0.92)continue;
        if(Math.hypot(ox+x-lerp(s.x1,s.x2,u),oz+z-lerp(s.z1,s.z2,u))<2.55)y=Math.min(y,lerp(s.y1,s.y2,u)-0.22);
      }
      return y;
    };
    for(let x=-172;x<=172;x+=2)for(let z=-166;z<=166;z+=2) {
      const d=inside(x,z);if(d>1)continue;
      const wet=z>=-86&&Math.abs(x-riverAxis(z))<riverHalf(z);
      if(wet) {
        const wy=z<-77?yTop-0.48:z<-46?yThird-0.48:yLow-0.55;
        A.Scene.waterTiles.push({x:ox+x,y:wy,z:oz+z,size:2.015,thermal:true,scenic:true,foam:0});
        continue;
      }
      const y=stairCut(x,z,d>0.945?yLow-0.65:grade(x,z));
      landTiles.set(x+':'+z,{x,z,y});
    }
    const wetRows=new Map();
    for(const w of A.Scene.waterTiles.slice(waterStart)){let r=wetRows.get(w.z);if(!r)wetRows.set(w.z,r={minX:Infinity,maxX:-Infinity,minZ:w.z-1.008,maxZ:w.z+1.008});r.minX=Math.min(r.minX,w.x-1.008);r.maxX=Math.max(r.maxX,w.x+1.008);}
    waterZones.push(...wetRows.values());
    for(const r of wetRows.values()) {
      const z=(r.minZ+r.maxZ)/2,localZ=z-oz,wy=localZ<-77?yTop-.48:localZ<-46?yThird-.48:yLow-.55;
      const rw = r.maxX - r.minX, rxMid = (r.minX + r.maxX) * 0.5;
      // Solid teal-slate river bed right beneath water surface
      addBox(rxMid, wy - 0.65, z, rw + 0.4, 0.72, 2.08, '#2b5f66', 0, 0, 0.97, 63);
      // For elevated upper & mid canal basins, build solid dark wet-basalt canyon foundation all the way to lower water level (ZERO floating glass-sheet water!)
      if (localZ < -45) {
        const baseFloor = yLow - 2.2;
        const colH = Math.max(0.5, (wy - 0.95) - baseFloor);
        addBox(rxMid, baseFloor + colH * 0.5, z, rw + 1.2, colH, 2.10, '#3a424d', 0, 0, 0.95, 63);
        // Carved stone canal coping rims along left & right edges of elevated basins
        for (const side of [-1, 1]) {
          addBox(side < 0 ? r.minX - 0.35 : r.maxX + 0.35, wy + 0.16, z, 0.85, 0.48, 2.06, '#7d8592', 0, 0, 0.97, NO_BOTTOM);
          addBox(side < 0 ? r.minX - 0.35 : r.maxX + 0.35, wy + 0.44, z, 0.90, 0.14, 2.06, '#eef4fc', 0, 0, 0.98, NO_BOTTOM);
        }
      }
    }
    const consumed=new Set();
    for(const [key,t]of landTiles) {
      if(consumed.has(key))continue;
      let nx=1,nz=1;
      while(nx<8){const k=(t.x+nx*2)+':'+t.z,n=landTiles.get(k);if(!n||consumed.has(k)||n.y!==t.y)break;nx++;}
      outer:while(nz<8){for(let i=0;i<nx;i++){const k=(t.x+i*2)+':'+(t.z+nz*2),n=landTiles.get(k);if(!n||consumed.has(k)||n.y!==t.y)break outer;}nz++;}
      for(let i=0;i<nx;i++)for(let j=0;j<nz;j++)consumed.add((t.x+i*2)+':'+(t.z+j*2));
      const cx=ox+t.x+nx-1,cz=oz+t.z+nz-1,bottom=baseY-3.1,h=t.y-bottom;
      let sides=0;
      for(const [dx,dz,face,count]of [[2,0,0,nz],[-2,0,1,nz],[0,2,4,nx],[0,-2,5,nx]])for(let i=0;i<count;i++) {
        const x=dx>0?t.x+nx*2:dx<0?t.x-2:t.x+i*2,z=dz>0?t.z+nz*2:dz<0?t.z-2:t.z+i*2;
        const n=landTiles.get(x+':'+z);if(!n||n.y<t.y-1e-6){sides|=1<<face;break;}
      }
      if(h>0)addBox(cx,bottom+h/2-0.16,cz,nx*2,h,nz*2,'#7d8795',0,0,0.97,sides);
      addBox(cx,t.y-0.16,cz,nx*2,0.32,nz*2,'#edf4fb',0,0,0.98,sides|4);
    }

    // Organic curved stone retaining walls following the horseshoe terrace lips
    for(const [f,low,high,maxX]of [[fronts[0],yLow,yMid,116],[fronts[1],yMid,yThird,108],[fronts[2],yThird,yTop,92]])for(let x=-maxX;x<maxX;x+=2) {
      const z=f(x+1);if(grade(x+1,z-.5)!==high)continue;if(inside(x+1,z)>0.86||Math.abs(x)<(f===fronts[0]?53:13))continue;
      const b=wrect(x+1,z,2.2,1.5);if(stairBounds.some(s=>intersects(b,s,0.8)))continue;
      addMasonryCliff(ox+x,oz+f(x),ox+x+2,oz+f(x+2),low,high,x+200);
    }
    for(const side of [-1,1])for(let z=-43;z<Math.ceil(fronts[0](52));z+=2)addMasonryCliff(ox+side*52,oz+z,ox+side*52,oz+z+2,yLow,yMid,z+100);

    // Two-stage animated waterfalls backed by solid sculpted wet-basalt cliffs, stone spillways & mossy plunge-pool boulders (ZERO hollow gap!)
    for(const [z,top,bottom,width]of [[-77,yTop-0.48,yThird-0.48,20.8],[-46,yThird-0.48,yLow-0.55,21.2]]) {
      const wfH = top - bottom;
      // Solid wet-basalt cliff face flush behind the waterfall sheet
      addBox(ox, bottom + wfH * 0.5 - 0.3, oz + z - 1.25, width + 3.6, wfH + 1.4, 2.35, '#2f3742', 0, 0, 0.94, 63);
      // Carved stone spillway lip at top edge & flanking wet masonry piers
      addBox(ox, top - 0.28, oz + z - 0.35, width + 1.2, 0.52, 1.10, '#465260', 0, 0, 0.96, 63);
      for (const side of [-1, 1]) {
        const px = ox + side * (width * 0.5 + 0.95);
        addBox(px, bottom + wfH * 0.5, oz + z - 0.15, 2.1, wfH + 1.2, 2.4, '#4d5664', 0, 0, 0.95, 63);
        // Tiered wet basalt boulders framing the waterfall chute
        for (let rb = 0; rb < 4; rb++) {
          const by = bottom + 0.4 + rb * (wfH / 4.2);
          addBox(px - side * (0.4 + (rb % 2) * 0.3), by, oz + z + 0.65, 1.5 - rb * 0.12, 1.25, 1.45, rb % 2 ? '#3e4854' : '#4a5562', 0, 0.2 * side, 0.95, 63);
          addBox(px - side * (0.4 + (rb % 2) * 0.3), by + 0.68, oz + z + 0.65, 1.25 - rb * 0.10, 0.16, 1.20, '#e8f1fb', 0, 0.2 * side, 0.98, 63);
        }
      }
      // Wet plunge-pool rock boulders & shimmering white water foam base
      for (let k = 0; k < 7; k++) {
        const bx = lerp(ox - width * 0.46, ox + width * 0.46, k / 6);
        const bz = oz + z + 0.85 + (k % 2) * 0.55;
        addBox(bx, bottom + 0.18, bz, 1.45 + (k % 3) * 0.35, 0.85 + (k % 2) * 0.35, 1.25, k % 2 ? '#39444f' : '#475360', 0, k * 0.4, 0.95, 63);
        addBox(bx, bottom + 0.66 + (k % 2) * 0.16, bz, 1.10, 0.14, 0.95, '#eef5fc', 0, k * 0.4, 0.98, 63);
      }
      A.Scene.skyWaterfalls.push({x:ox,z:oz+z+0.05,topY:top,bottomY:bottom,width});
      for(let k=0;k<16;k++)A.Scene.shoreFoam.push({x:ox-width/2+(k+.5)*width/16,y:bottom+0.04,z:oz+z+.75+(k%3)*.32,dx:0,dz:1,size:1.05+(k%3)*.14,phase:k*.73,mode:2});
    }
    // 3 Vermilion Arched Bridges + solid railing entrance colliders so residents never clip through bridge rails!
    for(const [z,arch]of [[10,3.1],[44,3.4],[78,3.1]]) {
      buildSnowVermilionBridge(ox-19.5,oz+z,ox+19.5,oz+z,yLow+.09,arch,5.8);
      bridges.push({id:bridges.length,x1:ox-19.5,x2:ox+19.5,z:oz+z,halfWidth:2.35,deckY:routesY,archH:arch});
      path([[-19.5,routesY,z],[0,routesY+arch,z],[19.5,routesY,z]]);
      for(const endX of [ox-19.5, ox+19.5]) for(const rSide of [-1, 1]) {
        const rz = oz + z + rSide * 2.85;
        obstacles.push({ minX: endX - 1.0, maxX: endX + 1.0, minZ: rz - 0.55, maxZ: rz + 0.55 });
      }
    }
    // Stone arrival causeway seamlessly joining Main Island bridge landing (x=343.1, z=165 -> ox-134)
    const causeLen=Math.max(2.0,(ox-134)-343.1);
    addBox(343.1+causeLen*0.5,yLow-.18,165,causeLen,.56,5.8,'#8c949d');
    addBox(343.1+causeLen*0.5,yLow+.125,165,causeLen,.05,5.8,'#edf4fc',0,0,.98,NO_BOTTOM);

    // 4. CATALOGUE PROTOTYPE CACHE & STRICT AABB FOOTPRINT REGISTRY
    const templateCache=new Map(),faceCache=new Map();
    const prototype=(index,yaw=0)=>{
      if(yaw!==0&&!faceCache.has(index))prototype(index,0);
      const key=index+':'+yaw;if(templateCache.has(key))return templateCache.get(key);
      const saved={},listNames=Object.keys(A.Scene).filter(k=>Array.isArray(A.Scene[k]));
      const oldColliders=E.buildingColliders.slice();
      for(const name of listNames){saved[name]=A.Scene[name];A.Scene[name]=[];}
      let template;
      try {
        const meta={};CATALOG[index][1](10000,0,10000,yaw,index===1?meta:undefined);
        finishCatalog(A.makeFrame(10000,0,10000,yaw),CATALOG[index][0]);
        for(const b of A.Scene.microBoxes)if(b.emit<-.5){b.col=hexToRgb('#f8b343');b.emit=-.80;}
        const cachedFaces=faceCache.get(index);
        if(cachedFaces)A.Scene.microBoxes.forEach((b,i)=>{b.faces=cachedFaces[i];});
        else {pruneBuriedFaces(A.Scene.microBoxes);faceCache.set(index,A.Scene.microBoxes.map(b=>b.faces));}
        const parts={};for(const name of listNames)if(A.Scene[name].length)parts[name]=A.Scene[name].slice();
        template={index,yaw,parts,bounds:geometryBounds(parts.microBoxes),pagodaTiers:meta.pagodaTiers};
      } finally {for(const name of listNames)A.Scene[name]=saved[name];E.restoreColliders(oldColliders);}
      templateCache.set(key,template);return template;
    };
    const placedBounds=(t,x,z,scale)=>Object.fromEntries(Object.entries(t.bounds).map(([key,value])=>[key,(key.endsWith('X')?ox+x:oz+z)+(value-10000)*scale]));
    const corridors=[];
    for(const route of nav.walkPaths)for(let k=1;k<route.length;k++) {
      if(route.length===3)continue;
      const p=route[k-1],q=route[k];corridors.push({minX:Math.min(p[0],q[0])-2.8,maxX:Math.max(p[0],q[0])+2.8,minZ:Math.min(p[2],q[2])-2.8,maxZ:Math.max(p[2],q[2])+2.8});
    }
    corridors.push({minX:342.0,maxX:ox-122,minZ:161,maxZ:169});
    // Compact snow plazas & stair buffers reserved cleanly
    const noBuildZones=[
      wrect(-34,90,13,11), wrect(34,90,13,11),
      ...corridors,
      ...stairBounds.map(s=>({minX:s.minX-3.4,maxX:s.maxX+3.4,minZ:s.minZ-3.4,maxZ:s.maxZ+3.4})),
    ];
    const placedFootprints=[];
    const LARGE_OR_BATH_KINDS=new Set(['grand_yuya_palace','snow_five_story_pagoda','snow_copper_shrine','two_tier_onsen_kamakura','grand_rotenburo_palace']);
    const canPlaceBuilding=(x,z,w,d,pad=1.35,y=yLow,waterfront=false)=>{
      const bounds={minX:x-w*0.5,maxX:x+w*0.5,minZ:z-d*0.5,maxZ:z+d*0.5};
      for(const fp of placedFootprints) {
        const reqPad=Math.max(pad,fp.pad||1.35);
        if(intersects(bounds,fp,reqPad))return false;
      }
      if(stairBounds.some(s=>intersects(bounds,s,2.6)))return false;
      if(noBuildZones.some(c=>intersects(bounds,c)))return false;
      if(!waterfront&&waterZones.some(w2=>intersects(bounds,w2,1.2)))return false;
      for(const bx of [bounds.minX,bounds.maxX])for(const bz of [bounds.minZ,bounds.maxZ]) {
        if(inside(bx-ox,bz-oz)>0.915||(!waterfront&&grade(bx-ox,bz-oz)!==y))return false;
      }
      return true;
    };
    const stamp=(index,x,z,y,yaw=0,scale=1,force=false,waterfront=false)=>{
      const kind=CATALOG[index][0];
      const t=prototype(index,yaw),bounds=placedBounds(t,x,z,scale);
      const cx=(bounds.minX+bounds.maxX)*0.5,cz=(bounds.minZ+bounds.maxZ)*0.5;
      const bw=bounds.maxX-bounds.minX,bd=bounds.maxZ-bounds.minZ;
      const pad=LARGE_OR_BATH_KINDS.has(kind)?2.1:1.35;
      if(!force&&!canPlaceBuilding(cx,cz,bw,bd,pad,y,waterfront))return null;
      const id='snow79-'+String(built.length+1).padStart(3,'0'),start=A.Scene.microBoxes.length;
      for(const [name,items]of Object.entries(t.parts))for(const item of items) {
        const v={...item};
        for(const k of ['x','cx','doorX'])if(k in v)v[k]=ox+x+(v[k]-10000)*scale;
        for(const k of ['z','cz','doorZ'])if(k in v)v[k]=oz+z+(v[k]-10000)*scale;
        for(const k of ['y','cy','topY','bottomY','doorY'])if(k in v)v[k]=y+0.04+v[k]*scale;
        for(const k of ['sx','sy','sz','width','depth','size','rad'])if(k in v)v[k]*=scale;
        if(name==='steamSpots')continue; // Keep river & terrace free of boxy steam cubes
        if(name==='chimneys')v.snow=true;
        A.Scene[name].push(v);
      }
      const obstacle={...bounds,id,kind,pad};
      obstacles.push(obstacle);
      placedFootprints.push(obstacle);
      E.addSolidBox(bounds.minX,bounds.maxX,bounds.minZ,bounds.maxZ,0.38);
      const b={id,kind,catalog:index+1,x:ox+x,y:y+0.04,z:oz+z,yaw,scale,bounds,hw:bw*0.5,hd:bd*0.5,boxStart:start,boxCount:A.Scene.microBoxes.length-start};
      built.push(b);
      if(t.pagodaTiers)nav.pagodaTiers=t.pagodaTiers.map(r=>({...r,halfW:r.halfW*scale,wallBot:r.wallBot*scale+y+0.04,wallTop:r.wallTop*scale+y+0.04,roofBot:r.roofBot*scale+y+0.04,roofTop:r.roofTop*scale+y+0.04,courses:r.courses.map(c=>({...c,halfW:c.halfW*scale,bottom:c.bottom*scale+y+0.04,top:c.top*scale+y+0.04}))}));
      return b;
    };

    // 4a. TOP TERRACE (yTop) — Museum-Grade Master Aburaya Bathhouse (20k-30k microBoxes!) flanked by Twin Corridor Annexes + Pagoda + Shrine
    if(level>=28) {
      if (H.MasterAburaya && typeof H.MasterAburaya.build === 'function') {
        const abStart = A.Scene.microBoxes.length;
        const ab = H.MasterAburaya.build(ox + 0, yTop, oz - 110, 0);
        const abBoxCount = A.Scene.microBoxes.length - abStart;
        const abBounds = { minX: ox - ab.hw, maxX: ox + ab.hw, minZ: oz - 110 - ab.hd, maxZ: oz - 110 + ab.hd };
        const abId = 'snow79-' + String(built.length + 1).padStart(3, '0');
        const abObs = { ...abBounds, id: abId, kind: 'grand_yuya_palace', pad: 3.5 };
        obstacles.push(abObs);
        placedFootprints.push(abObs);
        E.addSolidBox(abBounds.minX, abBounds.maxX, abBounds.minZ, abBounds.maxZ, 0.38);
        built.push({ id: abId, kind: 'grand_yuya_palace', catalog: 1, x: ox, y: yTop, z: oz - 110, yaw: 0, scale: 1.0, bounds: abBounds, hw: ab.hw, hd: ab.hd, boxStart: abStart, boxCount: abBoxCount });
        nav.aburayaAudit = {
          ...(ab.audit || {}),
          frontRoadY: +yTop.toFixed(3),
          frontRoadWalkY: +(yTop + 0.14).toFixed(3),
          boxCount: abBoxCount,
          gardenObjects:(ab.audit?.gardenObjects||[]),
          bounds: abBounds,
        };
      } else {
        stamp(0,  0,-110,yTop,0,1.60);
      }
      stamp(21,-33,-110,yTop,0,1.42);
      stamp(21, 33,-110,yTop,Math.PI,1.42);
      stamp(1,-62,-102,yTop,0,1.92);
      stamp(25,-84,-96,yTop,0,1.48);
      stamp(2, 60,-102,yTop,0,1.88);
      stamp(25, 84,-94,yTop,0,1.48);
      // 4b. THIRD TERRACE (yThird) — Monumental 1.85x Romon Gate, Bell Tower, Approach Shukubo & Teahouses!
      for(const [idx,x,z,s]of [
        [3,-28,-66,1.65],[24,-64,-56,1.55],[4,-88,-42,1.60],
        [24, 32,-62,1.62],[20, 62,-52,1.58],[13, 88,-36,1.55],
      ])stamp(idx,x,z,yThird,0,s);
    }
    // 4c. MID TERRACE (yMid, Curved Horseshoe Wings)
    // Left: Grand Rotenburo + 3 Gassho + 2 Glowing Kamakuras + Teahouse | Right: Grand Sake Brewery + 3 Gassho + Saryo + Wagasa Shop
    if(level>=27) {
      for(const [idx,x,z,s]of [
        [23,-72, -4,1.55],[8,-70,-24,1.58],[12,-92,-8,1.62],[15,-72, 16,1.58],
        [12, 70, -4,1.68],[24, 92, -4,1.58],[8, 70,-24,1.58],[13, 72, 16,1.58],
      ])stamp(idx,x,z,yMid,0,s);
      for(const [x,z]of [[-102,22],[-104,10]]) {
        if(!canPlaceBuilding(ox+x,oz+z,5.6,5.6,2.85,yMid))continue;
        const first=A.Scene.microBoxes.length;buildMasterKamakura(ox+x,yMid+.04,oz+z,0,1.02,false);
        const b=geometryBounds(A.Scene.microBoxes.slice(first)),o={...b,id:'kamakura-'+kamakuras.length,kind:'kamakura',pad:2.85};
        obstacles.push(o);placedFootprints.push(o);kamakuras.push(o);E.addSolidBox(b.minX,b.maxX,b.minZ,b.maxZ,.38);
      }
    }
    // 4d. LOWER TERRACE (yLow) — Crisp Ginzan-Onsen Riverfront Alignment (6 Grand Inns/Hotels/Ryotei per bank = 12) + Backing Town Row
    if(level>=26) {
      // MONUMENTAL 1.80x-1.92x GINZAN RIVERFRONT PALACE ROW (Kyoto-surpassing scale along both canal banks!)
      for(const [i,x,z,yaw,s]of [
        [5, -39,-28, Math.PI/2,1.92], [6,  39,-28,-Math.PI/2,1.90],
        [9, -39, -1, Math.PI/2,1.82], [5,  39, -1,-Math.PI/2,1.92],
        [6, -39, 26, Math.PI/2,1.90], [9,  39, 26,-Math.PI/2,1.82],
        [20,-39, 58, Math.PI/2,1.85], [12, 39, 58,-Math.PI/2,1.85],
      ])stamp(i,x,z,yLow,yaw,s);
      stamp(18,4,114,yLow-.55,0,1.55,false,true);
      // Monumental 1.55x-1.78x Backing Town & Expanded Horseshoe Terraces (ZERO tiny cottages!)
      const townPool=[5,6,9,12,20,24,7,10,13,15,25,11,17,8,22,21];
      const limit=level>=30?62:level>=29?54:level>=28?46:level>=27?38:30;
      const lots=[];
      for(let z=-116;z<=110;z+=12)for(let x=-130;x<=130;x+=12) {
        if(Math.abs(x)<28)continue;
        if(inside(x,z)>0.90)continue;
        lots.push({x,z,y:grade(x,z),score:Math.abs(x)*0.008+hash3(x,z,79)});
      }
      lots.sort((a,b)=>a.score-b.score);
      const fillLot=(lot,n)=>{
        if(built.length>=limit)return;
        for(let k=0;k<townPool.length;k++) {
          const idx=townPool[(n+k)%townPool.length];
          if(built.filter(b=>b.catalog===idx+1).length>=6)continue;
          const yaw=lot.y===yLow?(lot.x<0?(lot.z<74?Math.PI/2:0):(lot.z<74?-Math.PI/2:0)):0;
          const sc=(idx===5||idx===6||idx===9||idx===24)?(1.66+(n%3)*0.07):(1.54+(n%3)*0.08);
          if(stamp(idx,lot.x,lot.z,lot.y,yaw,sc))return;
        }
      };
      lots.forEach(fillLot);
      if(built.length<limit) {
        const extra=[];
        for(let z=-120;z<=114;z+=8)for(let x=-134;x<=134;x+=8)if(inside(x,z)<0.905&&Math.abs(x)>28)extra.push({x,z,y:grade(x,z),score:hash3(x,z,179)});
        extra.sort((a,b)=>a.score-b.score);
        extra.forEach((lot,n)=>fillLot(lot,n+lots.length));
      }
    }

    // Reserve new palace garden props after the original building placement, so
    // the two existing corridor annexes retain their coordinates and orientation.
    for(const g of nav.aburayaAudit?.gardenObjects||[]) {
      const o={...g,id:'aburaya-'+g.name,kind:'aburaya-garden',pad:0.10};
      obstacles.push(o);placedFootprints.push(o);
      E.addSolidBox(o.minX,o.maxX,o.minZ,o.maxZ,0.10);
    }

    // Register private bath water exclusions; the palace owns its single rear chimney
    for(const w of A.Scene.waterTiles.slice(waterStart))if(!waterZones.some(r=>w.x>=r.minX&&w.x<=r.maxX&&w.z>=r.minZ&&w.z<=r.maxZ))waterZones.push(rect(w.x,w.z,(w.width??w.size)/2,(w.depth??w.size)/2));
    const palace=built.find(b=>b.catalog===1);
    for(const b of built.filter(b=>b.catalog===20))for(const [x,y,z]of [[-3.3,2.54,-4.1],[3.2,2.54,-3.5],[-3.3,.70,4.5],[3.2,.70,4.1]])nav.bathSeats.push({x:b.x+x*b.scale,y:b.y+y*b.scale,z:b.z+z*b.scale,yaw:x<0?1.1:-1.1});

    // 5. ELEVATED STONE PROMENADES & COMPACT FORECOURT PLAZAS (Z-fighting safe!)
    for(const route of nav.walkPaths) {
      if(route.length===3)continue;
      for(let j=1;j<route.length;j++) {
        const p=route[j-1],q=route[j],len=Math.hypot(q[0]-p[0],q[2]-p[2]),n=Math.ceil(len/1.15),yaw=Math.atan2(q[0]-p[0],q[2]-p[2]);
        if(Math.abs(q[1]-p[1])>.1)continue;
        const groundY=p[1]-.14,isNS=Math.abs(Math.cos(yaw))>0.7;
        const bedTop=groundY+(isNS?0.046:0.038),tileTop=groundY+(isNS?0.092:0.082);
        addBox((p[0]+q[0])/2,bedTop-.18,(p[2]+q[2])/2,3.4,.36,len,'#a8b5c3',0,yaw,.98,4);
        for(let k=0;k<n;k++)for(const side of [-1,0,1])addBox(lerp(p[0],q[0],(k+.5)/n)+Math.cos(yaw)*side*1.06,tileTop-.025,lerp(p[2],q[2],(k+.5)/n)-Math.sin(yaw)*side*1.06,1.02,.05,len/n-.04,k%4?'#c8d3df':'#e1e9f1',0,yaw,.98,4);
      }
    }
    for(const side of [-1,1]) {
      for(let x=24;x<=46;x+=2)for(let z=82;z<=100;z+=2) {
        if(inside(side*x,z)>=.91)continue;
        addBox(ox+side*x,yLow+.024,oz+z,1.94,.048,1.94,(x+z)%6?'#cad5df':'#e2eaf1',0,0,.98,4);
      }
    }

    // 6. REFINED STREET FURNITURE (Gas Lamps, Lattice Fences, Compact Plaza Nodate Sets, Stone Lanterns & Overlook Benches)
    for(const side of [-1,1]) {
      for(const z of [-30,-22,-14,-6,2,18,26,34,54,64,74,88,98])buildGasLamp(ox+side*16.2,yLow+.03,oz+z,true);
      for(const z of [-22,-6,10,26]) {
        buildLatticeScreenFence(ox+side*25.5,yLow+.03,oz+z,Math.PI/2,3.0);
        buildGasLamp(ox+side*23.6,yLow+.03,oz+z,true);
      }
      // Compact Forecourt Plaza: 2 crimson nodate umbrella sets per side + aligned stone lanterns + wooden benches
      for(const [x,z]of [[32,87],[38,95]]) {
        const F=A.makeFrame(ox+side*x,yLow+.03,oz+z,0,1);
        F.detail(0,1.5,0,.12,3,.12,'#4d3026');
        for(let i=0;i<12;i++){const a=i*Math.PI/6,r=1.65;F.box(Math.sin(a)*r*.45,2.95,Math.cos(a)*r*.45,.55,.14,2.25,'#b92f3a',0,a);F.box(Math.sin(a)*r*.48,3.05,Math.cos(a)*r*.48,.045,.045,2.25,'#e6b282',0,a);if(i%3===0)F.box(Math.sin(a)*1.15,3.13,Math.cos(a)*1.15,.5,.12,.5,'#f4f8ff');}
        F.detail(0,3.15,0,.38,.16,.38,'#eaab66');
        for(const dz of [-2.4,2.4]){F.detail(0,.62,dz,3.3,.20,.8,'#bd343c');for(const dx of [-1.2,1.2])F.detail(dx,.3,dz,.16,.6,.55,'#4d3026');F.detail(.6,.78,dz,.3,.12,.3,'#fff2ce');}
      }
      for(const z of [82,91,99])buildSnowStoneLantern(ox+side*24.2,yLow+.04,oz+z,true);
      buildWoodBench(ox+side*24.2,yLow+.04,oz+86.5,side>0?-Math.PI/2:Math.PI/2);
      buildWoodBench(ox+side*24.2,yLow+.04,oz+95.0,side>0?-Math.PI/2:Math.PI/2);
      // Curved Mid-terrace & Third-terrace Scenic Overlook Decks aligned precisely tangent to the horseshoe stone cliffs!
      {
        const x0 = side * 68, dz0 = (fronts[0](x0 + 1) - fronts[0](x0 - 1)) * 0.5;
        const yaw0 = Math.atan2(-dz0, 1);
        buildScenicOverlookDeck(ox + x0, yMid, oz + fronts[0](x0) - 2.6, yaw0);
        const x1 = side * 56, dz1 = (fronts[1](x1 + 1) - fronts[1](x1 - 1)) * 0.5;
        const yaw1 = Math.atan2(-dz1, 1);
        buildScenicOverlookDeck(ox + x1, yThird, oz + fronts[1](x1) - 2.6, yaw1);
      }
      buildWoodBench(ox+side*38,yThird+.04,oz+fronts[1](38)-3.8,0);
      buildSnowStoneLantern(ox+side*42,yThird+.04,oz+fronts[1](42)-3.8,true);
      buildSnowStoneLantern(ox+side*22,yTop+.04,oz-90,true);

    }
    buildChozuyaAndEma(ox+44,yTop+.04,oz-90,0);

    // Majestic Vermilion Senbon Torii (千本鳥居) Staircase on East Third->Top Approach (x=+74)
    for(const s of stairs.filter(s=>s.x1>ox&&s.y2>=yTop))for(let k=1;k<=9;k++) {
      const u=0.06+(k/10)*0.78,F=A.makeFrame(lerp(s.x1,s.x2,u),lerp(s.y1,s.y2,u),lerp(s.z1,s.z2,u),Math.atan2(s.x2-s.x1,s.z2-s.z1),1);
      for(const side of [-1,1]){F.detail(side*2.75,2.15,0,.32,4.3,.32,'#b9362c');F.detail(side*2.75,.3,0,.39,.6,.39,'#3f3834');}
      F.detail(0,3.65,0,6.2,.20,.3,'#d44a32');F.detail(0,4.4,0,6.8,.32,.55,'#a92e28');F.detail(0,4.60,0,7.0,.12,.6,'#eff4fc');F.detail(0,3.98,.18,.5,.62,.09,'#dbb75f');
      if(k===1||k===10){F.detail(0,3.44,.14,4.8,.16,.16,'#d8b86a');for(let sh=-2;sh<=2;sh++)F.detail(sh*.95,3.20,.16,.12,.30,.04,'#f8f6f0');}
    }

    // Riverfront railings cleanly culled ±5m around all 3 bridges (10, 44, 78)
    const railSpans=[[-38,5],[15,39],[49,73],[83,104]];
    for(const side of [-1,1])for(const [z0,z1]of railSpans) {
      const x=ox+side*15.2,zc=oz+(z0+z1)/2,span=z1-z0;
      addBox(x,yLow-.08,zc,.68,.28,span+.20,'#8b94a0',0,0,.97,NO_BOTTOM);
      addBox(x,yLow+1.05,zc,.18,.10,span+.20,'#c34c3a');
      addBox(x,yLow+.62,zc,.06,.08,span,'#b53d31');
      for(let z=z0;z<=z1;z+=2) {
        addBox(x,yLow+.53,oz+z,.12,.94,.12,'#bc3e31');
        if(z%6===0)addBox(x,yLow+1.155,oz+z,.22,.11,.22,'#f0d48d');
      }
    }
    // Dignified Lantern Garlands at the 3 bridges & in an even rhythm along the canal promenades
    for(const side of [-1,1]) {
      for(const z of [-14,22,60])buildLanternGarland(ox+side*16.2,oz+z,ox+side*23.2,oz+z,yLow,4.8,7);
    }
    buildLanternGarland(ox-15.4,oz+10,ox+15.4,oz+10,yLow+3.2,3.8,9);
    buildLanternGarland(ox-15.4,oz+44,ox+15.4,oz+44,yLow+3.5,3.8,9);
    buildLanternGarland(ox-15.4,oz+78,ox+15.4,oz+78,yLow+3.2,3.8,9);
    // Floating golden river lanterns ONLY (ZERO opaque white steam cubes on the water!)
    for(let z=-38;z<=104;z+=4.0) {
      const x=riverAxis(z)+((Math.round(z/4)%3)-1)*4.0;
      nav.floatingLanterns.push({x:ox+x,y:yLow-.5,z:oz+z,phase:z*.73});
    }

    // 7. LUSH FRAMING SNOW FOREST & HERO ROUNDED WINTER CHERRIES (ZERO Camellias / ZERO Empty Outer Wasteland!)
    const canPlaceFlora=(wx,wz,rad)=>{
      const lx=wx-ox,lz=wz-oz;
      if(inside(lx,lz)>0.93)return false;
      const b=rect(wx,wz,rad,rad);
      if(placedFootprints.some(o=>intersects(b,o,0.8)))return false;
      if(corridors.some(c=>intersects(b,c,0.5)))return false;
      if(stairBounds.some(s=>intersects(b,s,1.2)))return false;
      if(waterZones.some(w=>intersects(b,w,1.1)))return false;
      if(forest.some(f=>Math.hypot(wx-f.x,wz-f.z)<rad+f.radius*0.62))return false;
      return true;
    };
    // 7a. 6 Hero Full-Bloom Rounded Winter Cherries (Compact Plaza, Bridge feet, Shrine & Aburaya)
    const heroCherries=[
      [-28,86,1.06],[28,86,1.06],
      [-41,96,1.04],[41,96,1.04],
      [40,-96,1.08],[-40,-96,1.08],
    ];
    for(const [hi,[hx,hz,hs]]of heroCherries.entries()) {
      const wx=ox+hx,wz=oz+hz,hy=grade(hx,hz);
      if(!canPlaceFlora(wx,wz,1.8))continue;
      buildSnowWinterCherry(wx,hy+.03,wz,900+hi*29,hs);
      forest.push({x:wx,y:hy,z:wz,radius:2.6,kind:'cherry'});
    }
    // 7b. Open-Front / Airy-Sides / Lush-Back Snow Forest (前抜け・後ろ森)
    // Front corners: 3 low sculpted snow pines per corner ONLY (clear open sea-to-town sightline!)
    for(const [fi,[fx,fz,fs]]of [
      [-86,86,0.86],[-70,100,0.82],[-54,108,0.84],
      [ 86,86,0.86],[ 70,100,0.82],[ 54,108,0.84],
    ].entries()) {
      const wx=ox+fx,wz=oz+fz,hy=grade(fx,fz);
      if(!canPlaceFlora(wx,wz,2.4))continue;
      buildSnowBranchPine(wx,hy+.03,wz,4200+fi*31,fs);
      forest.push({x:wx,y:hy,z:wz,radius:3.2,kind:'pine'});
    }
    // Back forest behind yTop (Aburaya, Pagoda & Shrine): keep full serene snowy woodland frame
    for(let z=-138;z<=-96;z+=6.4)for(let x=-138;x<=138;x+=6.4) {
      const d=inside(x,z);
      if(d>0.93)continue;
      if(!(z<-108||(z<-96&&Math.abs(x)>64)))continue;
      const wx=ox+x,wz=oz+z;
      if(!canPlaceFlora(wx,wz,2.4))continue;
      const y=grade(x,z),seed=Math.abs(Math.round(x*19+z*7+30000));
      const kind=(seed%3===0)?'pine':'cedar';
      if(kind==='pine')buildSnowBranchPine(wx,y+.03,wz,seed,0.90+(seed%4)*0.09);
      else buildSnowCedarTree(wx,y+.03,wz,9.5+hash3(x,z,71)*5.5,seed);
      forest.push({x:wx,y,z:wz,radius:2.5,kind});
    }
    // Left & right outer flanks (-96 < z <= 62): thinned by ~60% for airy snowy whitespace between trees
    for(let z=-92;z<=62;z+=10.4)for(let x=-138;x<=138;x+=10.4) {
      const d=inside(x,z);
      if(d>0.92||!(d>0.72||Math.abs(x)>96))continue;
      if(hash3(x,z,80)<0.22)continue;
      const wx=ox+x,wz=oz+z;
      if(!canPlaceFlora(wx,wz,3.8))continue;
      const y=grade(x,z),seed=Math.abs(Math.round(x*19+z*7+30000));
      const kind=(seed%3===0)?'pine':'cedar';
      if(kind==='pine')buildSnowBranchPine(wx,y+.03,wz,seed,0.88+(seed%4)*0.08);
      else buildSnowCedarTree(wx,y+.03,wz,9.0+hash3(x,z,71)*4.5,seed);
      forest.push({x:wx,y,z:wz,radius:3.6,kind});
    }
    const allLights=A.Scene.staticLights.splice(lightStart),bins=new Set();
    for(const l of allLights){const key=Math.floor(l.x/4)+':'+Math.floor(l.z/4)+':'+Math.floor(l.y/3);if(bins.has(key))continue;bins.add(key);A.Scene.staticLights.push(l);}
    for(const st of A.Scene.steamSpots.slice(steamStart)){st.snow=true;st.rate??=3;}
    nav.staticLightCount=A.Scene.staticLights.length-lightStart;
    nav.catalogCounts=Object.fromEntries(CATALOG.map(([kind],i)=>[kind,built.filter(b=>b.catalog===i+1).length]));nav.catalogCount=Object.values(nav.catalogCounts).filter(Boolean).length;
    A.Scene.snowVillageNav=nav;
    // Register ALL Snow Island buildings into A.Scene.enterableBuildings so tapping any building opens its bespoke multi-story interior!
    for (let bi = 0; bi < built.length; bi++) {
      const b = built[bi];
      const spec = H.MasterInteriors && H.MasterInteriors.CATALOG ? H.MasterInteriors.CATALOG[b.kind] : null;
      const bHeight = b.kind === 'snow_five_story_pagoda' ? 42 : (b.kind === 'grand_yuya_palace' ? 32 : (b.kind === 'ginzan_four_story_ryokan' || b.kind === 'taisho_retro_hotel' ? 28 : 14));
      A.Scene.enterableBuildings.push({
        name: spec ? spec.title : b.kind,
        kind: b.kind,
        masterInterior: b.kind,
        interiorType: 'ryokan',
        variant: b.kind,
        twoStory: !spec || spec.floors.length > 1,
        norenHex: '#23385c',
        seed: 7000 + bi * 17,
        cx: b.x, cy: b.y, cz: b.z,
        hw: Math.max(4.0, b.hw || 6.0),
        hd: Math.max(4.0, b.hd || 6.0),
        height: bHeight * (b.scale || 1.0) * 0.65,
        doorX: b.x + Math.sin(b.yaw || 0) * ((b.hd || 5.0) + 1.0),
        doorY: b.y,
        doorZ: b.z + Math.cos(b.yaw || 0) * ((b.hd || 5.0) + 1.0),
        radius: Math.max(6.5, Math.hypot(b.hw || 5.5, b.hd || 5.5) + 1.5)
      });
    }
    return {buildings:built,center:[ox,yThird,oz],walkPaths:nav.walkPaths};
  }

  // Public safety kernel. The worker sends only data; the main thread uses this same pure geometric contract.
  function isSnowWalkBlocked(nav,x,z,y,radius=1.05) {
    if(!nav||!Number.isFinite(x)||!Number.isFinite(y)||!Number.isFinite(z))return true;
    if(E.isInsideBuildingCollider(x,z,radius))return true;
    for(const o of nav.obstacles)if(x>=o.minX-radius&&x<=o.maxX+radius&&z>=o.minZ-radius&&z<=o.maxZ+radius)return true;
    const wet=nav.waterZones.some(w=>x>=w.minX-radius&&x<=w.maxX+radius&&z>=w.minZ-radius&&z<=w.maxZ+radius);
    if(!wet)return false;
    // A bridge exempts only its own physical deck, at its correct height, never all water on a route.
    return !nav.bridges.some(b=>{
      if(x-radius<b.x1||x+radius>b.x2||Math.abs(z-b.z)+radius>b.halfWidth)return false;
      const u=clamp((x-b.x1)/(b.x2-b.x1),0,1),deck=b.deckY+Math.sin(u*Math.PI)*b.archH;
      return Math.abs(y-deck)<0.12;
    });
  }
  function isSnowWalkSweepBlocked(nav,a,b,radius=1.05) {
    const n=Math.max(1,Math.ceil(Math.hypot(b.x-a.x,b.y-a.y,b.z-a.z)/0.18));
    for(let i=0;i<=n;i++)if(isSnowWalkBlocked(nav,lerp(a.x,b.x,i/n),lerp(a.z,b.z,i/n),lerp(a.y,b.y,i/n),radius))return true;
    return false;
  }

  H.SnowVillageMaster = {
    isSnowWalkBlocked, isSnowWalkSweepBlocked,
    buildGrandYuyaPalace,
    buildSnowFiveStoryPagoda,
    buildSnowCopperShrine,
    buildSnowRomonGate,
    buildSnowBellTower,
    buildGinzanFourStoryRyokan,
    buildTaishoRetroHotel,
    buildSnowFlatOnsenInn,
    buildMasterGasshoHouse,
    buildKawadokoSnowRyotei,
    buildOnsenManjuShop,
    buildShatekiArcade,
    buildSnowSakeBrewery,
    buildWagasaLanternShop,
    buildKokeshiCraftShop,
    buildSnowAmazakeTeahouse,
    buildSnowBlacksmith,
    buildSnowFootbathPavilion,
    buildSnowBoathouse,
    buildTwoTierOnsenKamakuraSanctuary,
    buildGrandYubatake,
    buildMasterKamakura,
    buildSnowCedarTree,
    buildSnowCamelliaBush,
    buildSnowBambooGrove,
    buildSnowStoneLantern,
    buildGasLamp,
    buildSnowVermilionBridge,
    buildWoodFenceLine,
    buildStrawBale,
    buildMasterSnowVillageIsland
  };
})();
