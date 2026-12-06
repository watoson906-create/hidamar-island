// Master Snow Machiya v124: 360-Degree Kyoto-Surpassing Canal & Village Architecture
// Eliminates EVERY blank flat wall across all 9 Snow Island street & terrace building types!
// Every building features 360-degree timber framing, individual planks/bricks/namako-kabe,
// lower snow-blanketed eave skirts (下屋庇), side windows with snow eaves (霧除け庇),
// openwork golden ranma transoms, peek-inside lit interiors, and 0.20m silk-smooth curved roofs.
(() => {
  'use strict';

  const H = (window.Hidamari = window.Hidamari || {});
  const { clamp, lerp } = H.Math;
  const A = H.Arch;

  const NO_BOTTOM = 63 ^ (1 << 3);
  const NO_BACK = 63 ^ (1 << 5);

  const CEDAR_DK = '#2f1a0f';
  const CEDAR_MD = '#4a2b19';
  const CEDAR_WM = '#6c4228';
  const PLASTER  = '#f2e8d4';
  const PLASTER2 = '#e8dbc2';
  const VERM     = '#b82c22';
  const GOLD     = '#e2b544';
  const SNOW     = '#f4f8ff';
  const TATAMI   = '#b8a86a';

  // Helper: 360-degree timber post-and-beam + side kumiko windows with snow-dusted eaves (霧除け庇)
  // Guarantees ZERO blank cream rectangles on side or rear walls!
  function addSideAndRearCraft(F, hw, hd, yBot, h, opts = {}) {
    const M = H.MasterSnowArch;
    const frameCol = opts.frameCol || CEDAR_DK;
    const winW = opts.winW || Math.min(2.2, hd * 0.95);
    const winH = opts.winH || Math.min(1.38, h * 0.56);
    const winY = yBot + h * 0.52;
    const withPlanks = opts.planks !== false;

    // Horizontal timber beams (nageshi) & corner posts on all 4 sides
    F.detail(0, yBot + 0.08, 0, hw * 2 + 0.14, 0.14, hd * 2 + 0.14, frameCol);
    F.detail(0, yBot + h - 0.08, 0, hw * 2 + 0.14, 0.14, hd * 2 + 0.14, frameCol);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      F.detail(sx * (hw + 0.02), yBot + h * 0.5, sz * (hd + 0.02), 0.18, h, 0.18, frameCol);
    }

    // Left & Right side walls: vertical timber posts, wainscot cedar planks, kumiko window & snow-dusted mini-eave (霧除け庇)!
    for (const side of [-1, 1]) {
      const wx = side * (hw + 0.04);
      // Lower charred cedar wainscot planks (腰板)
      if (withPlanks) {
        const nP = Math.max(6, Math.round((hd * 2) / 0.36));
        for (let i = 0; i < nP; i++) {
          const pz = lerp(-hd + 0.22, hd - 0.22, i / Math.max(1, nP - 1));
          F.detail(wx, yBot + h * 0.22, pz, 0.055, h * 0.40, 0.26, i % 2 ? CEDAR_DK : CEDAR_MD, 0, 0, NO_BACK);
        }
      }
      for (const pz of [-hd * 0.48, hd * 0.48]) {
        F.detail(wx, yBot + h * 0.5, pz, 0.10, h, 0.14, frameCol);
      }
      if (opts.stained) {
        M.buildMasterStainedGlass(F, side * (hw + 0.05), winY, 0, winW, winH, side * Math.PI * 0.5);
      } else {
        M.buildKumikoShoji(F, side * (hw + 0.05), winY, 0, winW, winH, side * Math.PI * 0.5, frameCol, '#ffd27a', 0.30, 0.22);
      }
      // Snow-dusted window eave (霧除け庇) + side brackets
      const eaveY = winY + winH * 0.5 + 0.14;
      F.detail(side * (hw + 0.28), eaveY, 0, 0.52, 0.10, winW + 0.44, '#252e3a');
      F.detail(side * (hw + 0.28), eaveY + 0.09, 0, 0.48, 0.09, winW + 0.38, SNOW);
      for (const bz of [-winW * 0.45, winW * 0.45]) {
        F.detail(side * (hw + 0.22), eaveY - 0.10, bz, 0.36, 0.10, 0.08, frameCol);
      }
    }

    // Rear wall: twin kumiko/stained windows + timber posts + snow eave
    const rearW = Math.min(2.4, hw * 0.72);
    for (const sx of [-hw * 0.46, hw * 0.46]) {
      if (opts.stained) {
        M.buildMasterStainedGlass(F, sx, winY, -hd - 0.05, rearW, winH, Math.PI);
      } else {
        M.buildKumikoShoji(F, sx, winY, -hd - 0.05, rearW, winH, Math.PI, frameCol, '#ffd078', 0.28, 0.24);
      }
    }
    F.detail(0, winY + winH * 0.5 + 0.14, -hd - 0.26, hw * 1.85, 0.10, 0.48, '#252e3a');
    F.detail(0, winY + winH * 0.5 + 0.23, -hd - 0.26, hw * 1.80, 0.09, 0.44, SNOW);
  }

  // Helper: Lower eave skirt (下屋庇) with exposed rafters, dark tile lip & smooth snow blanket
  function addLowerEaveSkirt(F, yEave, hw, hd, proj = 0.92, tileCol = '#242c39') {
    const w = hw * 2 + 0.56;
    const nR = Math.max(8, Math.round(w / 0.34));
    for (let i = 0; i <= nR; i++) {
      const rx = lerp(-hw - 0.20, hw + 0.20, i / nR);
      F.detail(rx, yEave - 0.08, hd + proj * 0.48, 0.065, 0.085, proj * 0.94, CEDAR_MD);
    }
    for (let c = 0; c < 4; c++) {
      const t = c / 3;
      const cz = hd + lerp(proj * 0.92, 0.12, t);
      const cy = yEave + t * 0.28;
      F.detail(0, cy, cz, w, 0.10, proj * 0.32, tileCol);
      F.detail(0, cy + 0.09, cz, w - 0.06, 0.10, proj * 0.30, SNOW);
    }
  }

  // Helper: True 3D Sculpted Namako-Kabe (なまこ壁 — dark slate tiles + raised white plaster diamond grid)
  function addNamakoWall(F, hw, hd, yBot, h) {
    F.detail(0, yBot + h * 0.5, 0, hw * 2, h, hd * 2, '#222832', 0, 0, NO_BOTTOM);
    const step = 0.42;
    const rows = Math.max(3, Math.round(h / step));
    const colsX = Math.max(8, Math.round((hw * 2) / step));
    const colsZ = Math.max(6, Math.round((hd * 2) / step));
    for (let r = 0; r < rows; r++) {
      const py = yBot + (r + 0.5) * (h / rows);
      for (let c = 0; c < colsX; c++) {
        const px = -hw + (c + 0.5) * ((hw * 2) / colsX);
        if (Math.abs(px) < 1.55) continue; // Keep front entrance open
        F.detail(px, py, hd + 0.035, 0.10, 0.10, 0.05, PLASTER, 0, 0, NO_BACK);
        F.detail(px + 0.16, py + 0.16, hd + 0.035, 0.08, 0.08, 0.05, PLASTER, 0, 0, NO_BACK);
      }
      for (let c = 0; c < colsX; c++) {
        const px = -hw + (c + 0.5) * ((hw * 2) / colsX);
        F.detail(px, py, -hd - 0.035, 0.10, 0.10, 0.05, PLASTER, 0, 0, NO_BACK);
      }
      for (const side of [-1, 1]) {
        for (let c = 0; c < colsZ; c++) {
          const pz = -hd + (c + 0.5) * ((hd * 2) / colsZ);
          F.detail(side * (hw + 0.035), py, pz, 0.05, 0.10, 0.10, PLASTER, 0, 0, NO_BACK);
          F.detail(side * (hw + 0.035), py + 0.16, pz + 0.16, 0.05, 0.08, 0.08, PLASTER, 0, 0, NO_BACK);
        }
      }
    }
  }

  // =========================================================================
  // 1. KAWADOKO SNOW RYOTEI (雪見川床大料亭 — Foreground of Photos 1 & 2!)
  // =========================================================================
  function buildMasterKawadokoSnowRyotei(cx, baseY, cz, yaw = 0) {
    const M = H.MasterSnowArch;
    const F = A.makeFrame(cx, baseY, cz, yaw, 1.0);
    const hw = 3.8, hd = 3.1;

    M.buildAshlarPlinth(F, hw, hd - 0.25, 0.62, true, 0.36);

    // 1F Dark Charred Cedar Hall + Peek-Inside Lit Tatami Dining Room + Kawadoko River Terrace
    F.detail(0, 1.98, -0.18, hw * 2, 2.72, hd * 2 - 0.36, '#3e2415', 0, 0, NO_BOTTOM);
    addSideAndRearCraft(F, hw, hd - 0.18, 0.62, 2.72, { winW: 2.1, winH: 1.32 });
    M.buildKumikoShoji(F, 0, 1.96, hd - 0.12, 5.4, 2.05, 0, CEDAR_DK, '#ffd480', 0.34, 0.20);
    M.buildCarvedRanma(F, 0, 3.12, hd - 0.10, 5.5, 0.30, 0, CEDAR_DK);
    A.buildNoren(F, 0, 2.86, hd + 0.12, 4.4, 0.72, '#8c2620', 6);

    // Grand Cantilevered Timber Kawadoko Terrace w/ Crimson Carpet Booths, Zen Tables & Glowing Bonbori!
    F.detail(0, 0.64, hd + 1.10, hw * 2 + 0.36, 0.16, 2.25, '#5a361f', 0, 0, NO_BOTTOM);
    for (let px = -hw; px <= hw + 0.05; px += 1.26) {
      F.detail(px, 0.32, hd + 2.08, 0.18, 0.64, 0.18, CEDAR_DK);
    }
    // Snow-dusted vermilion low terrace railing flanking central entry
    for (const sx of [-2.55, 2.55]) {
      F.detail(sx, 1.18, hd + 2.15, 2.65, 0.09, 0.10, VERM);
      F.detail(sx, 1.26, hd + 2.15, 2.68, 0.07, 0.12, SNOW);
      for (let b = -1.2; b <= 1.21; b += 0.35) F.detail(sx + b, 0.90, hd + 2.15, 0.055, 0.48, 0.055, VERM);
    }
    for (const sx of [-1.95, 1.95]) {
      F.detail(sx, 0.80, hd + 1.05, 2.45, 0.18, 1.45, '#b62a26'); // Crimson carpet
      F.detail(sx, 1.06, hd + 1.05, 1.28, 0.28, 0.84, '#2b180e'); // Black lacquered dining table
      F.detail(sx - 0.24, 1.28, hd + 1.05, 0.26, 0.14, 0.26, '#f6ebd2'); // Porcelain dish
      F.detail(sx + 0.26, 1.32, hd + 1.05, 0.16, 0.24, 0.16, '#e2b544', 0.20); // Golden sake flask
    }
    for (const lx of [-3.35, 0, 3.35]) {
      F.detail(lx, 1.35, hd + 1.95, 0.10, 1.35, 0.10, CEDAR_DK);
      M.buildSculptedLantern(F, lx, 2.15, hd + 1.95, 0.15, 0.36, '#ff9c44', 0.34);
    }

    // Lower Eave Skirt (下屋庇) separating 1F & 2F
    addLowerEaveSkirt(F, 3.40, hw, hd - 0.15, 1.12);

    // 2F Shikkui Plaster Banquet Hall + Open Vermilion Koran Balcony + Bamboo Sudare + Ranma!
    const y2 = 3.55, h2 = 2.75;
    F.detail(0, y2 + h2 * 0.5, 0, hw * 2, h2, hd * 2, PLASTER, 0, 0, NO_BOTTOM);
    addSideAndRearCraft(F, hw, hd, y2, h2, { winW: 2.2, winH: 1.36, planks: false });
    M.buildMasterBalcony(F, y2 + 0.06, hw, hd, 0.84, VERM, CEDAR_DK, true, 0.30);
    M.buildKumikoShoji(F, 0, y2 + 1.28, hd + 0.04, 5.65, 1.58, 0, CEDAR_DK, '#ffd680', 0.34, 0.20);
    M.buildCarvedRanma(F, 0, y2 + 2.30, hd + 0.05, 5.75, 0.32, 0, CEDAR_DK);
    for (const lx of [-2.95, -1.0, 1.0, 2.95]) {
      M.buildSculptedLantern(F, lx, y2 + h2 - 0.38, hd + 0.68, 0.14, 0.32, '#ff9842', 0.32);
    }

    // 0.20m SILK-SMOOTH Curved Snow-Quilt Irimoya Roof + Sculpted Chidori-Hafu Front Gable!
    M.buildMasterSnowRoof(F, y2 + h2 + 0.12, hw, hd, {
      form: 'irimoya', rise: 2.65, eaveX: 1.48, eaveZ: 1.40, upturn: 0.60, cellSize: 0.16, maxCells: 80,
      tileDark: '#232c38', tileRib: '#38465c', tileCap: '#50617a',
      woodCol: CEDAR_DK, rafterCol: CEDAR_MD, bracketCol: VERM,
      goldCaps: true, shachihoko: true, icicles: true, snowCover: true, hipRibs: true
    });
    for (let i = 0; i < 5; i++) {
      const gw = 2.15 - i * 0.40, gy = y2 + h2 + 0.55 + i * 0.26;
      F.detail(0, gy, hd + 0.36, gw * 2, 0.26, 0.24, PLASTER);
      F.detail(0, gy + 0.18, hd + 0.44, gw * 2 + 0.44, 0.14, 0.44, '#232c38');
      F.detail(0, gy + 0.29, hd + 0.44, gw * 2 + 0.38, 0.12, 0.40, SNOW);
    }
    F.detail(0, y2 + h2 + 2.02, hd + 0.54, 0.36, 0.28, 0.12, GOLD, 0.24);

    F.light(0, 2.4, hd + 2.2, 1.0, 0.72, 0.36, 13.5, true, 0, 0.36);
    F.collider(hd + 2.2, hw + 0.6, 0.4);
    return { x: cx, y: baseY, z: cz, hw: hd + 2.3, hd: hw + 0.8, kind: 'kawadoko_snow_ryotei' };
  }

  // =========================================================================
  // 2. TAISHO STAINED-GLASS CAFE (大正ロマン珈琲館 — Dead Center of Photo 2!)
  // =========================================================================
  function buildMasterTaishoStainedGlassCafe(cx, baseY, cz, yaw = 0) {
    const M = H.MasterSnowArch;
    const F = A.makeFrame(cx, baseY, cz, yaw, 1.0);
    const hw = 3.7, hd = 3.2;
    const brickA = '#8d402d', brickB = '#773322', brickC = '#9f4d38';
    const stone = '#dad0bc', iron = '#21252e', copperDk = '#1f4d43', copperMd = '#2d695b', copperHi = '#438a79';

    M.buildAshlarPlinth(F, hw, hd, 0.56, true, 0.36);

    // 1F Full 4-Sided Coursed Red Brick + Stone Quoins + Brass Cafe Porch!
    F.detail(0, 1.92, 0, hw * 2, 2.72, hd * 2, brickA, 0, 0, NO_BOTTOM);
    for (let r = 0; r < 7; r++) {
      const by = 0.74 + r * 0.34;
      for (let c = 0; c < 11; c++) {
        const bx = lerp(-hw + 0.36, hw - 0.36, c / 10) + (r % 2 ? 0.12 : -0.12);
        if (Math.abs(bx) < 2.65) continue;
        F.detail(bx, by, hd + 0.04, 0.44, 0.24, 0.06, (r + c) % 2 ? brickB : brickC, 0, 0, NO_BACK);
      }
      for (const side of [-1, 1]) {
        for (let k = 0; k < 9; k++) {
          const bz = lerp(-hd + 0.38, hd - 0.38, k / 8);
          if (Math.abs(bz) < 1.15) continue;
          F.detail(side * (hw + 0.04), by, bz, 0.06, 0.24, 0.44, (r + k) % 2 ? brickB : brickC, 0, 0, NO_BACK);
        }
      }
    }
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      for (let q = 0; q < 6; q++) {
        F.detail(sx * (hw + 0.04), 0.78 + q * 0.42, sz * (hd + 0.04), 0.44, 0.32, 0.44, q % 2 ? stone : '#cac0ac');
      }
    }
    F.detail(0, 3.30, 0, hw * 2 + 0.38, 0.22, hd * 2 + 0.38, stone);
    F.detail(0, 3.44, 0, hw * 2 + 0.40, 0.09, hd * 2 + 0.40, SNOW);

    M.buildMasterStainedGlass(F, -1.55, 1.92, hd + 0.05, 1.95, 1.85, 0);
    M.buildMasterStainedGlass(F,  1.55, 1.92, hd + 0.05, 1.95, 1.85, 0);
    // Side & rear stained-glass windows on 1F
    for (const side of [-1, 1]) M.buildMasterStainedGlass(F, side * (hw + 0.05), 1.92, 0, 2.05, 1.65, side * Math.PI * 0.5);
    M.buildMasterStainedGlass(F, 0, 1.92, -hd - 0.05, 2.8, 1.65, Math.PI);

    // Copper Cafe Awning & Vintage Bistro Lamps
    addLowerEaveSkirt(F, 3.38, hw, hd, 0.96, copperDk);
    for (const sx of [-2.4, 2.4]) {
      F.detail(sx, 2.65, hd + 0.78, 0.28, 0.30, 0.28, '#ffdc86', 0.36);
      F.detail(sx, 2.84, hd + 0.78, 0.34, 0.08, 0.34, iron);
    }

    // 2F Cream Half-Timbered Salon + Projecting Bay Window + Wrought-Iron Balcony!
    const y2 = 3.50, h2 = 2.65;
    F.detail(0, y2 + h2 * 0.5, 0, hw * 2, h2, hd * 2, PLASTER, 0, 0, NO_BOTTOM);
    addSideAndRearCraft(F, hw, hd, y2, h2, { winW: 2.15, winH: 1.48, planks: false, stained: true });
    // Projecting central stained-glass bay window
    F.detail(0, y2 + 1.28, hd + 0.42, 2.85, 2.25, 0.84, PLASTER);
    for (const sx of [-1.40, 1.40]) F.detail(sx, y2 + 1.28, hd + 0.82, 0.14, 2.25, 0.10, CEDAR_DK);
    M.buildMasterStainedGlass(F, 0, y2 + 1.30, hd + 0.86, 2.18, 1.56, 0);
    F.detail(0, y2 + 2.46, hd + 0.46, 3.05, 0.16, 0.96, copperMd);
    F.detail(0, y2 + 2.58, hd + 0.46, 2.98, 0.10, 0.90, SNOW);
    // Flanking wrought-iron Juliet balconies
    for (const sx of [-2.42, 2.42]) {
      M.buildMasterStainedGlass(F, sx, y2 + 1.32, hd + 0.05, 1.28, 1.42, 0);
      F.detail(sx, y2 + 0.56, hd + 0.36, 1.62, 0.10, 0.68, stone);
      F.detail(sx, y2 + 1.12, hd + 0.66, 1.62, 0.07, 0.07, iron);
      F.detail(sx, y2 + 1.20, hd + 0.66, 1.64, 0.07, 0.09, SNOW);
      for (let b = -0.72; b <= 0.73; b += 0.18) F.detail(sx + b, y2 + 0.84, hd + 0.66, 0.04, 0.52, 0.04, iron);
    }

    // 0.20m SILK-SMOOTH Verdigris-Copper Curved Roof + Sculpted Copper Dormer!
    M.buildMasterSnowRoof(F, y2 + h2 + 0.10, hw, hd, {
      form: 'irimoya', rise: 2.55, eaveX: 1.35, eaveZ: 1.28, upturn: 0.52, cellSize: 0.16, maxCells: 78,
      tileDark: copperDk, tileRib: copperMd, tileCap: copperHi,
      woodCol: CEDAR_DK, rafterCol: CEDAR_DK, bracketCol: stone,
      goldCaps: true, shachihoko: false, icicles: true, snowCover: true, hipRibs: true
    });
    // Rooftop Copper Dormer Gable
    F.detail(0, y2 + h2 + 1.12, hd - 0.18, 1.75, 1.25, 1.15, PLASTER);
    M.buildMasterStainedGlass(F, 0, y2 + h2 + 1.12, hd + 0.42, 1.18, 0.82, 0);
    F.detail(0, y2 + h2 + 1.82, hd - 0.14, 1.98, 0.16, 1.32, copperMd);
    F.detail(0, y2 + h2 + 1.95, hd - 0.14, 1.90, 0.12, 1.26, SNOW);

    F.light(0, 2.2, hd + 1.5, 1.0, 0.76, 0.42, 12.5, true, 0, 0.34);
    F.collider(hw + 0.6, hd + 0.9, 0.4);
    return { x: cx, y: baseY, z: cz, hw: hw + 0.7, hd: hd + 1.0, kind: 'taisho_stained_glass_cafe' };
  }

  // =========================================================================
  // 3. GRAND NAMAKO-KABE SNOW SAKE BREWERY (雪見大酒蔵 — Left of Photo 1!)
  // =========================================================================
  function buildMasterSnowSakeBrewery(cx, baseY, cz, yaw = 0) {
    const M = H.MasterSnowArch;
    const F = A.makeFrame(cx, baseY, cz, yaw, 1.0);
    const hw = 4.3, hd = 3.4;

    M.buildAshlarPlinth(F, hw, hd, 0.62, true, 0.36);
    // 1F True 3D Sculpted Namako-Kabe on ALL 4 sides!
    addNamakoWall(F, hw, hd, 0.62, 2.15);
    // 2F Thick White Shikkui Kura Storehouse + Iron-Studded Vault Shutters on ALL 4 sides!
    F.detail(0, 3.85, 0, hw * 2 - 0.08, 2.18, hd * 2 - 0.08, PLASTER, 0, 0, NO_BOTTOM);
    addSideAndRearCraft(F, hw - 0.04, hd - 0.04, 2.77, 2.18, { winW: 1.85, winH: 1.05, planks: false });

    // Front Open Brewery Entrance + Indigo Noren + Sculpted Spherical Cedar Sugidama (杉玉)!
    M.buildKumikoShoji(F, 0, 1.65, hd + 0.04, 2.95, 1.85, 0, CEDAR_DK, '#ffd680', 0.34, 0.20);
    A.buildNoren(F, 0, 2.42, hd + 0.24, 2.85, 0.72, '#1f3458', 5);
    addLowerEaveSkirt(F, 2.82, hw, hd, 1.05);

    // Sculpted 3D Spherical Cedar Sugidama Ball hanging under entrance eave
    F.detail(0, 2.76, hd + 0.72, 0.06, 0.36, 0.06, CEDAR_DK);
    F.detail(0, 2.36, hd + 0.72, 0.78, 0.62, 0.78, '#2d5c38');
    F.detail(0, 2.36, hd + 0.72, 0.64, 0.76, 0.64, '#397044');
    F.detail(0, 2.36, hd + 0.72, 0.72, 0.70, 0.72, '#244d2e');
    F.detail(0, 2.86, hd + 0.72, 0.84, 0.12, 0.62, '#232c38');
    F.detail(0, 2.94, hd + 0.72, 0.80, 0.09, 0.56, SNOW);

    // Stacked Wrapped Sake Barrels (菰樽) with Gold Rope Bands!
    for (const side of [-1, 1]) {
      for (let row = 0; row < 2; row++) {
        for (let col = 0; col < (2 - row); col++) {
          const bx = side * (2.55 + col * 0.68 - row * 0.34);
          const by = 0.95 + row * 0.68;
          F.detail(bx, by, hd + 0.56, 0.60, 0.62, 0.60, '#d8c28c');
          F.detail(bx, by + 0.16, hd + 0.56, 0.64, 0.08, 0.64, '#8e2820');
          F.detail(bx, by - 0.16, hd + 0.56, 0.64, 0.08, 0.64, '#243c62');
        }
      }
    }

    // 2F Heavy Black Iron Kura Vault Windows
    for (const sx of [-2.2, 0, 2.2]) {
      F.detail(sx, 3.92, hd + 0.06, 1.12, 1.05, 0.12, '#1f232b');
      F.detail(sx, 3.92, hd + 0.13, 0.82, 0.76, 0.05, '#ffd480', 0.30);
    }

    M.buildMasterSnowRoof(F, 5.02, hw, hd, {
      form: 'irimoya', rise: 2.75, eaveX: 1.42, eaveZ: 1.35, upturn: 0.58, cellSize: 0.16, maxCells: 80,
      tileDark: '#202630', tileRib: '#323c4c', tileCap: '#49566b',
      woodCol: CEDAR_DK, rafterCol: CEDAR_MD, bracketCol: CEDAR_MD,
      goldCaps: true, shachihoko: true, icicles: true, snowCover: true, hipRibs: true
    });

    F.light(0, 2.4, hd + 1.6, 1.0, 0.74, 0.38, 13.0, true, 0, 0.34);
    F.collider(hw + 0.7, hd + 1.2, 0.4);
    return { x: cx, y: baseY, z: cz, hw: hw + 0.8, hd: hd + 1.3, kind: 'snow_sake_brewery' };
  }

  // =========================================================================
  // 4. ONSEN MANJU SHOP / SHATEKI / WAGASA / AMAZAKE (2-Story Kyoto Machiya Craft!)
  // =========================================================================
  function buildMasterSnowShopMachiya(cx, baseY, cz, yaw, cfg) {
    const M = H.MasterSnowArch;
    const F = A.makeFrame(cx, baseY, cz, yaw, 1.0);
    const { hw, hd, kind, norenCol, accentCol, copperRoof, props } = cfg;

    M.buildAshlarPlinth(F, hw, hd, 0.52, true, 0.36);

    // 1F Warm Timber Shopfront + Peek-Inside Counter + Full 360° Side/Rear Framing
    F.detail(0, 1.82, 0, hw * 2, 2.60, hd * 2, '#482b18', 0, 0, NO_BOTTOM);
    addSideAndRearCraft(F, hw, hd, 0.52, 2.60, { winW: 1.95, winH: 1.22 });
    M.buildKumikoShoji(F, 0, 1.78, hd + 0.04, hw * 1.48, 1.88, 0, CEDAR_DK, '#ffd682', 0.34, 0.20);
    M.buildCarvedRanma(F, 0, 2.86, hd + 0.05, hw * 1.52, 0.28, 0, CEDAR_DK);
    A.buildNoren(F, 0, 2.58, hd + 0.24, hw * 1.40, 0.72, norenCol, 5);

    // Peek-inside display counter & themed street props
    F.detail(0, 0.96, hd + 0.42, hw * 1.35, 0.52, 0.62, '#6b4226');
    if (props === 'manju') {
      // Tiered bamboo steamers (せいろ) & red-cloth outdoor tea bench
      for (const sx of [-1.2, 0, 1.2]) {
        F.detail(sx, 1.36, hd + 0.42, 0.56, 0.34, 0.56, '#c8a668');
        F.detail(sx, 1.56, hd + 0.42, 0.58, 0.08, 0.58, '#b28f52');
      }
      F.detail(-hw + 0.85, 0.68, hd + 1.05, 1.55, 0.22, 0.56, '#b82c26');
    } else if (props === 'shateki') {
      // Colorful prize display shelves + hanging festival paper lanterns
      const pCols = ['#e64234', '#f0b83a', '#429c68', '#4278d4', '#f282a8'];
      for (let i = -3; i <= 3; i++) {
        F.detail(i * 0.62, 1.38, hd + 0.42, 0.28, 0.34, 0.28, pCols[Math.abs(i) % pCols.length], 0.16);
      }
    } else if (props === 'wagasa') {
      // Colorful open Japanese oil-paper umbrellas displayed along front!
      for (const [ux, ucol] of [[-1.95, '#c8322c'], [0, '#2c5498'], [1.95, '#d6982c']]) {
        F.detail(ux, 1.48, hd + 0.62, 1.08, 0.16, 1.08, ucol, 0.14);
        F.detail(ux, 1.02, hd + 0.62, 0.08, 0.92, 0.08, CEDAR_DK);
      }
    } else if (props === 'amazake') {
      // Glowing cast-iron amazake cauldron + red-cloth seating
      F.detail(0, 1.36, hd + 0.45, 0.72, 0.44, 0.72, '#242830');
      F.detail(0, 1.60, hd + 0.45, 0.54, 0.08, 0.54, '#fff2d2', 0.24);
      for (const sx of [-2.1, 2.1]) F.detail(sx, 0.72, hd + 0.96, 1.45, 0.24, 0.58, '#b82c26');
    }

    // Lower snow-blanketed eave skirt (下屋庇) + twin hanging lanterns
    addLowerEaveSkirt(F, 3.16, hw, hd, 0.94);
    for (const sx of [-hw * 0.75, hw * 0.75]) {
      M.buildSculptedLantern(F, sx, 2.52, hd + 0.88, 0.14, 0.34, '#ff9842', 0.34);
    }

    // 2F Cozy Shikkui Mezzanine Loft w/ Fine Senbon-Goshi Lattice & Vermilion Rail!
    const y2 = 3.30, h2 = 1.92;
    F.detail(0, y2 + h2 * 0.5, 0, hw * 1.94, h2, hd * 1.94, PLASTER2, 0, 0, NO_BOTTOM);
    addSideAndRearCraft(F, hw * 0.97, hd * 0.97, y2, h2, { winW: 1.75, winH: 1.02, planks: false });
    M.buildKumikoShoji(F, 0, y2 + 0.96, hd * 0.97 + 0.04, hw * 1.35, 1.15, 0, CEDAR_DK, '#ffd480', 0.32, 0.20);
    F.detail(0, y2 + 0.52, hd * 0.97 + 0.28, hw * 1.65, 0.08, 0.08, accentCol);
    F.detail(0, y2 + 0.60, hd * 0.97 + 0.28, hw * 1.68, 0.07, 0.10, SNOW);
    for (let bx = -hw * 0.75; bx <= hw * 0.76; bx += 0.28) {
      F.detail(bx, y2 + 0.26, hd * 0.97 + 0.28, 0.048, 0.48, 0.048, accentCol);
    }

    // 0.22m SILK-SMOOTH Curved Snow-Quilt Roof!
    M.buildMasterSnowRoof(F, y2 + h2 + 0.10, hw * 0.97, hd * 0.97, {
      form: 'irimoya', rise: 2.25, eaveX: 1.32, eaveZ: 1.24, upturn: 0.52, cellSize: 0.17, maxCells: 68,
      tileDark: copperRoof ? '#1f4d43' : '#232c38',
      tileRib: copperRoof ? '#2d695b' : '#38465c',
      tileCap: copperRoof ? '#438a79' : '#50617a',
      woodCol: CEDAR_DK, rafterCol: CEDAR_MD, bracketCol: accentCol,
      goldCaps: true, shachihoko: false, icicles: true, snowCover: true, hipRibs: true
    });

    F.light(0, 2.2, hd + 1.4, 1.0, 0.74, 0.38, 12.0, true, 0, 0.34);
    F.collider(cfg.colW, cfg.colD, 0.4);
    return { x: cx, y: baseY, z: cz, hw: cfg.retW, hd: cfg.retD, kind };
  }

  function buildMasterOnsenManjuShop(cx, baseY, cz, yaw = 0) {
    return buildMasterSnowShopMachiya(cx, baseY, cz, yaw, {
      hw: 3.5, hd: 2.9, kind: 'onsen_manju_shop', norenCol: '#9e2a24', accentCol: VERM,
      copperRoof: false, props: 'manju', colW: 4.1, colD: 4.1, retW: 4.3, retD: 4.2
    });
  }
  function buildMasterShatekiArcade(cx, baseY, cz, yaw = 0) {
    return buildMasterSnowShopMachiya(cx, baseY, cz, yaw, {
      hw: 3.8, hd: 3.1, kind: 'shateki_arcade', norenCol: '#b83428', accentCol: VERM,
      copperRoof: false, props: 'shateki', colW: 4.4, colD: 4.4, retW: 4.6, retD: 4.6
    });
  }
  function buildMasterWagasaLanternShop(cx, baseY, cz, yaw = 0) {
    return buildMasterSnowShopMachiya(cx, baseY, cz, yaw, {
      hw: 3.6, hd: 3.0, kind: 'wagasa_lantern_shop', norenCol: '#243c64', accentCol: '#58341c',
      copperRoof: true, props: 'wagasa', colW: 4.2, colD: 4.1, retW: 4.4, retD: 4.2
    });
  }
  function buildMasterSnowAmazakeTeahouse(cx, baseY, cz, yaw = 0) {
    return buildMasterSnowShopMachiya(cx, baseY, cz, yaw, {
      hw: 3.5, hd: 2.8, kind: 'snow_amazake_teahouse', norenCol: '#8a2824', accentCol: VERM,
      copperRoof: false, props: 'amazake', colW: 4.4, colD: 4.2, retW: 4.6, retD: 4.4
    });
  }

  // =========================================================================
  // 5. TEMPLE SHUKUBO SARYO & SHRINE EMADO KYOZO (Upper Terrace Pavilions!)
  // =========================================================================
  function buildMasterTempleShukuboSaryo(cx, baseY, cz, yaw = 0) {
    const M = H.MasterSnowArch;
    const F = A.makeFrame(cx, baseY, cz, yaw, 1.0);
    const hw = 4.3, hd = 3.4;

    M.buildAshlarPlinth(F, hw, hd, 0.62, true, 0.36);
    // 1F Temple Lodging Hall + Full 360° Craft
    F.detail(0, 1.98, 0, hw * 2, 2.72, hd * 2, '#4a2d1b', 0, 0, NO_BOTTOM);
    addSideAndRearCraft(F, hw, hd, 0.62, 2.72, { winW: 2.35, winH: 1.38 });
    M.buildKumikoShoji(F, 0, 1.96, hd + 0.04, 4.6, 1.92, 0, CEDAR_DK, '#ffd682', 0.34, 0.20);
    A.buildNoren(F, 0, 2.76, hd + 0.24, 4.2, 0.72, '#283d5e', 5);
    addLowerEaveSkirt(F, 3.38, hw, hd, 0.98);

    // 2F Shikkui Saryo Tea Gallery + Open Vermilion Koran
    const y2 = 3.52, h2 = 2.48;
    F.detail(0, y2 + h2 * 0.5, 0, hw * 1.88, h2, hd * 1.88, PLASTER, 0, 0, NO_BOTTOM);
    addSideAndRearCraft(F, hw * 0.94, hd * 0.94, y2, h2, { winW: 2.15, winH: 1.28, planks: false });
    M.buildMasterBalcony(F, y2 + 0.05, hw * 0.94, hd * 0.94, 0.74, VERM, CEDAR_DK, true, 0.32);
    M.buildKumikoShoji(F, 0, y2 + 1.22, hd * 0.94 + 0.04, 4.85, 1.44, 0, CEDAR_DK, '#ffd682', 0.34, 0.20);
    M.buildCarvedRanma(F, 0, y2 + 2.12, hd * 0.94 + 0.05, 4.95, 0.28, 0, CEDAR_DK);

    M.buildMasterSnowRoof(F, y2 + h2 + 0.12, hw * 0.94, hd * 0.94, {
      form: 'irimoya', rise: 2.65, eaveX: 1.45, eaveZ: 1.38, upturn: 0.60, cellSize: 0.17, maxCells: 72,
      tileDark: '#232c38', tileRib: '#38465c', tileCap: '#50617a',
      woodCol: CEDAR_DK, rafterCol: CEDAR_MD, bracketCol: VERM,
      goldCaps: true, shachihoko: true, icicles: true, snowCover: true, hipRibs: true
    });

    F.light(0, 2.4, hd + 1.5, 1.0, 0.74, 0.38, 13.0, true, 0, 0.34);
    F.collider(hw + 0.7, hd + 1.2, 0.4);
    return { x: cx, y: baseY, z: cz, hw: hw + 0.8, hd: hd + 1.3, kind: 'temple_shukubo_saryo' };
  }

  function buildMasterShrineEmadoKyozo(cx, baseY, cz, yaw = 0) {
    const M = H.MasterSnowArch;
    const F = A.makeFrame(cx, baseY, cz, yaw, 1.0);
    const hw = 3.2, hd = 2.7;

    M.buildAshlarPlinth(F, hw, hd, 0.76, true, 0.34);
    M.buildMasterBalcony(F, 0.80, hw - 0.14, hd - 0.14, 0.64, VERM, CEDAR_DK, true, 0.30);
    F.detail(0, 2.18, 0, hw * 1.85, 2.72, hd * 1.85, PLASTER, 0, 0, NO_BOTTOM);
    addSideAndRearCraft(F, hw * 0.925, hd * 0.925, 0.82, 2.72, { frameCol: VERM, winW: 2.1, winH: 1.35, planks: false });
    M.buildKumikoShoji(F, 0, 2.14, hd * 0.925 + 0.04, 3.55, 1.58, 0, VERM, '#ffd680', 0.34, 0.20);
    M.buildCarvedRanma(F, 0, 3.16, hd * 0.925 + 0.05, 3.65, 0.30, 0, CEDAR_DK);
    for (const sx of [-1.95, 1.95]) M.buildSculptedLantern(F, sx, 2.96, hd + 0.52, 0.14, 0.34, '#ff6834', 0.32);

    M.buildMasterSnowRoof(F, 3.62, hw, hd, {
      form: 'hogyo', rise: 2.35, eaveX: 1.28, eaveZ: 1.22, upturn: 0.58, cellSize: 0.16, maxCells: 72,
      tileDark: '#1f4d43', tileRib: '#2d695b', tileCap: '#438a79',
      woodCol: CEDAR_DK, rafterCol: CEDAR_MD, bracketCol: VERM,
      goldCaps: true, shachihoko: false, icicles: true, snowCover: true, hipRibs: true
    });

    F.light(0, 2.4, hd + 1.3, 1.0, 0.72, 0.34, 12.0, true, 0, 0.32);
    F.collider(hw + 0.6, hd + 0.9, 0.4);
    return { x: cx, y: baseY, z: cz, hw: hw + 0.7, hd: hd + 0.9, kind: 'shrine_emado_kyozo' };
  }

  H.MasterSnowMachiya = {
    buildMasterKawadokoSnowRyotei,
    buildMasterTaishoStainedGlassCafe,
    buildMasterSnowSakeBrewery,
    buildMasterOnsenManjuShop,
    buildMasterShatekiArcade,
    buildMasterWagasaLanternShop,
    buildMasterSnowAmazakeTeahouse,
    buildMasterTempleShukuboSaryo,
    buildMasterShrineEmadoKyozo
  };
})();
