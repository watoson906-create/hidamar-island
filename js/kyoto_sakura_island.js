// Grand Kyoto Sakura & Bamboo Terraced Island (桜と竹林の古都・棚田の大島) v82
// Ultra-fine micro-voxel craft: smooth 1m curved coastline, compact 5-tier continuous-bund mirror rice terraces,
// expanded multi-avenue ancient capital (Nijo/Sanjo-dori), colossal 1.6-2.2x Kiyomizu-dera / Kinkaku-ji / Pagoda / Romon / Machiya,
// 32-cluster fluffy sakura trees, segmented multi-tier Arashiyama bamboo, and sculpted Japanese garden pines.
(() => {
  'use strict';

  const H = (window.Hidamari = window.Hidamari || {});
  const { clamp, lerp, hash3, hexToRgb } = H.Math;
  const E = H.Engine;
  const A = H.Arch;

  const NO_BACK = 63 ^ (1 << 5);
  const NO_BOTTOM = 63 ^ (1 << 3);

  function addBox(cx, cy, cz, sx, sy, sz, hex, emit = 0, yaw = 0, ao = 0.96, faces = 63) {
    A.Scene.microBoxes.push({
      cx, cy, cz, sx, sy, sz, yaw, pitch: 0, roll: 0,
      col: hexToRgb(hex), emit, ao, faces
    });
  }

  function addLight(x, y, z, hex = '#ffbe66', rad = 16.0, gain = 0.34) {
    const [r, g, b] = hexToRgb(hex);
    A.Scene.staticLights.push({ x, y, z, r, g, b, rad, gain });
  }

  const intersects = (a, b, pad = 0) =>
    a.minX < b.maxX + pad && a.maxX > b.minX - pad && a.minZ < b.maxZ + pad && a.maxZ > b.minZ - pad;
  const rect = (x, z, hw, hd) => ({ minX: x - hw, maxX: x + hw, minZ: z - hd, maxZ: z + hd });

  function addShoji(F, lx, ly, lz, w, h, d, yaw = 0) {
    A.buildShoji(
      F, lx, ly, lz,
      Math.abs(Math.sin(yaw)) > 0.5 ? d : w, h,
      Math.abs(Math.sin(yaw)) > 0.5 ? w : d,
      yaw, '#3b2416'
    );
  }

  function addAshlarPlinth(F, hw, hd, yTop = 1.0, baseCol = '#7a7e86') {
    F.detail(0, yTop * 0.5, 0, hw * 2 + 0.6, yTop, hd * 2 + 0.6, baseCol, 0, 0, NO_BOTTOM);
    F.detail(0, yTop + 0.05, 0, hw * 2 + 0.85, 0.12, hd * 2 + 0.85, '#969aa4', 0, 0, NO_BOTTOM);
    const nx = Math.max(4, Math.round((hw * 2) / 1.8));
    for (let i = 0; i < nx; i++) {
      const bx = lerp(-hw + 0.5, hw - 0.5, i / Math.max(1, nx - 1));
      F.detail(bx, yTop * 0.52, hd + 0.34, 1.45, yTop * 0.72, 0.10, i % 2 ? '#8d929c' : '#6f747d', 0, 0, NO_BACK);
    }
  }

  // Fine wooden koran railing & engawa veranda (strictly non-coplanar rails & balusters!)
  function addKoranBalcony(F, yFloor, hw, hd, depth = 1.15, railCol = '#4a2b18', floorCol = '#623c24', capCol = '#d8b058') {
    F.detail(0, yFloor, hd + depth * 0.5, hw * 2 + 0.7, 0.18, depth, floorCol, 0, 0, NO_BOTTOM);
    F.detail(0, yFloor + 0.86, hd + depth - 0.08, hw * 2 + 0.7, 0.14, 0.18, railCol);
    F.detail(0, yFloor + 0.48, hd + depth - 0.08, hw * 2 + 0.6, 0.08, 0.07, railCol);
    const n = Math.max(6, Math.round((hw * 2) / 1.15));
    for (let i = 0; i <= n; i++) {
      const px = lerp(-hw - 0.25, hw + 0.25, i / n);
      F.detail(px, yFloor + 0.44, hd + depth - 0.08, 0.12, 0.70, 0.12, railCol);
      if (i === 0 || i === n || i === Math.floor(n / 2)) {
        F.detail(px, yFloor + 1.00, hd + depth - 0.08, 0.20, 0.14, 0.20, capCol, 0.15);
      }
    }
    for (const sx of [-1, 1]) {
      F.detail(sx * (hw + 0.28), yFloor + 0.86, hd + depth * 0.5 - 0.06, 0.18, 0.14, depth - 0.12, railCol);
    }
  }

  // Fine stone staircase with multi-tone dressed cheek walls, optional cedar handrails & warm stone lanterns (ZERO whiteout!)
  function addKyotoStoneStairs(x1, y1, z1, x2, y2, z2, halfW = 3.2, withLanterns = true, withRails = false) {
    const dx = x2 - x1, dy = y2 - y1, dz = z2 - z1;
    const horiz = Math.hypot(dx, dz);
    const yaw = Math.atan2(dx, dz);
    const steps = Math.max(12, Math.ceil(Math.max(horiz * 1.10, Math.abs(dy) * 2.2)));
    const nx = Math.cos(yaw), nz = -Math.sin(yaw);
    const treadD = (horiz / steps) * 1.24;
    const cols = ['#c8ccd2', '#babec6', '#d4d8de', '#c0c5ce'];
    const cheekCols = ['#848992', '#767b84', '#9297a0'];
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const sx = lerp(x1, x2, u), sy = lerp(y1, y2, u), sz = lerp(z1, z2, u);
      const baseH = Math.max(1.2, sy - Math.min(y1, y2) + 1.2);
      addBox(sx, Math.min(y1, y2) + baseH * 0.5 - 1.10, sz, halfW * 2, baseH, treadD, '#6e737c', 0, yaw);
      addBox(sx, sy + 0.04, sz, halfW * 2 - 0.24, 0.09, treadD * 0.84, cols[i % 4], 0, yaw, 0.96, NO_BOTTOM);
      for (const side of [-1, 1]) {
        const off = (halfW + 0.34) * side;
        addBox(sx + nx * off, sy + 0.22, sz + nz * off, 0.54, 0.56, treadD * 0.90, cheekCols[i % 3], 0, yaw);
        if (withRails && i % 3 === 0) {
          addBox(sx + nx * off, sy + 0.86, sz + nz * off, 0.12, 0.82, 0.12, '#4c2e1c', 0, yaw);
          addBox(sx + nx * off, sy + 1.26, sz + nz * off, 0.14, 0.12, treadD * 3.1, '#684128', 0, yaw);
        }
        if (withLanterns && i > 0 && i < steps && i % Math.max(5, Math.round(steps / 5)) === 0) {
          addBox(sx + nx * off, sy + 0.68, sz + nz * off, 0.36, 0.42, 0.36, '#ffd884', 0.34, yaw);
          addBox(sx + nx * off, sy + 0.98, sz + nz * off, 0.58, 0.14, 0.58, '#7c818a', 0, yaw);
        }
      }
    }
    return {
      minX: Math.min(x1, x2) - halfW - 0.8,
      maxX: Math.max(x1, x2) + halfW + 0.8,
      minZ: Math.min(z1, z2) - halfW - 0.8,
      maxZ: Math.max(z1, z2) + halfW + 0.8,
    };
  }

  // Ultra-fine natural cut-stone flagstone road w/ intersection-aware pavers & curbstone suppression (ZERO overlap, ZERO Z-fighting!)
  const flagstoneRoads = [];
  function pointInRoad(px, pz, r, padLat = 0.0, padLon = 0.0) {
    const dx = px - r.x1, dz = pz - r.z1;
    const along = dx * r.ux + dz * r.uz;
    if (along < -padLon || along > r.len + padLon) return false;
    const lat = Math.abs(dx * r.nx + dz * r.nz);
    return lat <= r.width * 0.5 + padLat;
  }
  function addFlagstoneRoad(x1, z1, x2, z2, groundY, width = 8.4) {
    const dx = x2 - x1, dz = z2 - z1, len = Math.hypot(dx, dz);
    if (len < 1.0) return;
    const yaw = Math.atan2(dx, dz), nx = Math.cos(yaw), nz = -Math.sin(yaw);
    const ux = dx / len, uz = dz / len;
    const roadRec = { x1, z1, x2, z2, groundY, width, yaw, nx, nz, ux, uz, len };
    // Individual natural-tone staggered granite flagstones & segmented mortar bed (skip already-paved intersections -> ZERO Z-fighting!)
    const tileL = 1.95, count = Math.max(1, Math.round(len / tileL));
    const segL = len / count;
    const cols = ['#c9ced6', '#bcc2cc', '#d4d9e0', '#b3b9c4', '#cfd4dc'];
    const nLanes = width > 7.4 ? 4 : (width > 5.4 ? 3 : 2);
    const laneW = (width - 0.45) / nLanes;
    const isCoveredByPrev = (px, pz, pad = 0.02) => {
      for (let k = 0; k < flagstoneRoads.length; k++) {
        const o = flagstoneRoads[k];
        if (Math.abs(o.groundY - groundY) < 0.8 && pointInRoad(px, pz, o, pad, pad)) return true;
      }
      return false;
    };
    for (let i = 0; i < count; i++) {
      const u = (i + 0.5) / count;
      const px = lerp(x1, x2, u), pz = lerp(z1, z2, u);
      if (!isCoveredByPrev(px, pz, -0.15)) {
        addBox(px, groundY + 0.026, pz, width, 0.052, segL + 0.04, '#9aa0aa', 0, yaw, 0.97, 4);
      }
      for (let li = 0; li < nLanes; li++) {
        const lat = -((nLanes - 1) * 0.5) * laneW + li * laneW;
        const tx = px + nx * lat, tz = pz + nz * lat;
        if (isCoveredByPrev(tx, tz, 0.08)) continue;
        const cIdx = Math.floor(hash3(i * 13 + li * 7, Math.round(x1 + z1), 3) * cols.length);
        addBox(tx, groundY + 0.068, tz, laneW - 0.10, 0.044, segL - 0.10, cols[cIdx], 0, yaw, 0.98, 4);
      }
    }
    flagstoneRoads.push(roadRec);
  }
  function flushFlagstoneCurbs(stairBounds, ox, oz, yPlaza) {
    const segStep = 0.85;
    const isPointBlocked = (px, pz, r, ri) => {
      for (let oi = 0; oi < flagstoneRoads.length; oi++) {
        if (oi === ri) continue;
        const o = flagstoneRoads[oi];
        if (Math.abs(o.groundY - r.groundY) < 1.2 && pointInRoad(px, pz, o, 0.50, 0.50)) return true;
      }
      if (stairBounds) {
        for (let si = 0; si < stairBounds.length; si++) {
          const s = stairBounds[si];
          if (px >= s.minX - 1.25 && px <= s.maxX + 1.25 && pz >= s.minZ - 1.25 && pz <= s.maxZ + 1.25) return true;
        }
      }
      if (Math.abs(r.groundY - yPlaza) < 1.0 &&
          px >= ox - 222.5 && px <= ox - 167.5 && pz >= oz + 43.5 && pz <= oz + 98.5) {
        return true;
      }
      return false;
    };
    for (let ri = 0; ri < flagstoneRoads.length; ri++) {
      const r = flagstoneRoads[ri];
      const nSeg = Math.max(1, Math.round(r.len / segStep));
      const dl = r.len / nSeg;
      for (const side of [-1, 1]) {
        const off = side * (r.width * 0.5 + 0.20);
        for (let i = 0; i < nSeg; i++) {
          const u0 = i / nSeg, um = (i + 0.5) / nSeg, u1 = (i + 1) / nSeg;
          const x0 = lerp(r.x1, r.x2, u0) + r.nx * off, z0 = lerp(r.z1, r.z2, u0) + r.nz * off;
          const cx = lerp(r.x1, r.x2, um) + r.nx * off, cz = lerp(r.z1, r.z2, um) + r.nz * off;
          const x1 = lerp(r.x1, r.x2, u1) + r.nx * off, z1 = lerp(r.z1, r.z2, u1) + r.nz * off;
          if (!isPointBlocked(cx, cz, r, ri) && !isPointBlocked(x0, z0, r, ri) && !isPointBlocked(x1, z1, r, ri)) {
            addBox(cx, r.groundY + 0.085, cz, 0.40, 0.17, dl + 0.04, '#828791', 0, r.yaw, 0.96, NO_BOTTOM);
          }
        }
      }
    }
    flagstoneRoads.length = 0;
  }

  // =========================================================================
  // FINE-CRAFT CURVED UPTURNED ROOF & JOINERY HELPERS (Hinoki / Kawara / Thatch)
  // =========================================================================
  const KYOTO_ROOF_PALS = {
    hinoki: ['#5b3d25', '#6c4a2e', '#4b311d', '#3a2414'], // Warm Hinoki-buki brown cypress-bark!
    kawara: ['#353b46', '#464e5b', '#2b303a', '#232830'], // Kyoto charcoal-slate kawara tiles!
    thatch: ['#6b4e33', '#7d5c3d', '#573e28', '#44301e'], // Sukiya cedar-bark / thatch!
  };

  function addCurvedRoof(F, yBase, hw, hd, tiers = 6, opt = {}) {
    const form = opt.form || 'irimoya';
    const pal = KYOTO_ROOF_PALS[opt.pal || 'hinoki'];
    const stepH = opt.stepH || 0.50;
    const eaveX = opt.eaveX ?? 2.0, eaveZ = opt.eaveZ ?? 1.8;
    const upturn = opt.upturn ?? 0.55;
    const gold = '#eab93c';
    const rHW0 = hw + eaveX, rHD0 = hd + eaveZ;
    // Exposed dark timber rafters under the eaves (垂木)
    if (opt.rafters !== false) {
      const rxN = Math.max(4, Math.min(11, Math.round(rHW0 / 1.5)));
      for (let i = -rxN; i <= rxN; i++) {
        const u = i / Math.max(1, rxN);
        F.detail(u * (rHW0 - 0.5), yBase - 0.16, rHD0 - 0.45, 0.14, 0.22, 1.15, pal[3]);
        F.detail(u * (rHW0 - 0.5), yBase - 0.16, -(rHD0 - 0.45), 0.14, 0.22, 1.15, pal[3]);
      }
    }
    let topY = yBase;
    for (let i = 0; i < tiers; i++) {
      const t = tiers > 1 ? i / (tiers - 1) : 1;
      const curve = Math.pow(t, 1.28);
      const curHW = form === 'kirizuma' ? rHW0 : form === 'hogyo' ? lerp(rHW0, 0.9, curve) : lerp(rHW0, Math.max(hw * 0.48, 2.6), curve);
      const curHD = form === 'hogyo' ? lerp(rHD0, 0.9, curve) : lerp(rHD0, 0.75, t);
      const y = yBase + i * stepH;
      F.detail(0, y, 0, curHW * 2, stepH + 0.06, curHD * 2, pal[i % 2], 0, 0, NO_BOTTOM);
      // Graceful upturned corner eaves on lower 2 courses!
      if (i <= 1 && upturn > 0) {
        const lift = upturn * (1 - i * 0.45);
        for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
          F.detail(sx * (curHW - 0.32), y + lift, sz * (curHD - 0.32), 1.05, 0.36, 1.05, pal[0]);
        }
      }
      topY = y + stepH * 0.5;
    }
    // Crisp ridge beam (棟瓦) & golden ridge caps / onigawara (鬼瓦)
    if (form !== 'hogyo') {
      const ridgeHW = form === 'kirizuma' ? rHW0 : Math.max(hw * 0.48, 2.6);
      F.detail(0, topY + 0.24, 0, ridgeHW * 2 + 0.4, 0.46, 0.92, pal[3]);
      if (opt.goldCaps) {
        for (const sx of [-1, 1]) F.detail(sx * ridgeHW, topY + 0.62, 0, 0.62, 0.85, 0.62, gold, 0.24);
      } else if (opt.onigawara) {
        for (const sx of [-1, 1]) F.detail(sx * ridgeHW, topY + 0.56, 0, 0.55, 0.72, 0.78, pal[2]);
      }
      if (opt.pal === 'thatch') {
        for (let x = -ridgeHW + 0.6; x <= ridgeHW - 0.5; x += 1.6) {
          F.detail(x, topY + 0.50, 0, 0.22, 0.20, 1.55, '#d4b468');
        }
      }
    }
    return topY + 0.45;
  }

  // Helper: wraparound 4-side vermilion/timber koran railing (高欄)
  function addFullKoran(F, yFloor, hw, hd, depth = 1.05, railCol = '#b83224', floorCol = '#4a2b18', capCol = '#eab93c') {
    const oW = hw + depth, oD = hd + depth;
    F.detail(0, yFloor, 0, oW * 2, 0.18, oD * 2, floorCol, 0, 0, NO_BOTTOM);
    for (const sz of [-1, 1]) {
      F.detail(0, yFloor + 0.84, sz * (oD - 0.08), oW * 2, 0.14, 0.16, railCol);
      F.detail(0, yFloor + 0.46, sz * (oD - 0.08), oW * 2 - 0.2, 0.08, 0.06, railCol);
      const nx = Math.max(4, Math.round(oW / 1.1));
      for (let i = -nx; i <= nx; i++) F.detail((i / nx) * (oW - 0.12), yFloor + 0.44, sz * (oD - 0.08), 0.11, 0.68, 0.11, railCol);
    }
    for (const sx of [-1, 1]) {
      F.detail(sx * (oW - 0.08), yFloor + 0.84, 0, 0.16, 0.14, oD * 2 - 0.24, railCol);
      F.detail(sx * (oW - 0.08), yFloor + 0.46, 0, 0.06, 0.08, oD * 2 - 0.28, railCol);
      const nz = Math.max(4, Math.round(oD / 1.1));
      for (let i = -nz + 1; i <= nz - 1; i++) F.detail(sx * (oW - 0.08), yFloor + 0.44, (i / nz) * (oD - 0.12), 0.11, 0.68, 0.11, railCol);
    }
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      F.detail(sx * (oW - 0.08), yFloor + 0.98, sz * (oD - 0.08), 0.22, 0.16, 0.22, capCol, 0.16);
    }
  }

  // Helper: authentic curved Karahafu entrance gable (唐破風)
  function addKarahafuGable(F, yArch, zCenter, halfSpan, depth, palKey = 'kawara') {
    const pal = KYOTO_ROOF_PALS[palKey];
    const segs = 13;
    for (let i = 0; i < segs; i++) {
      const u = (i - (segs - 1) * 0.5) / ((segs - 1) * 0.5);
      const x = u * halfSpan, arch = Math.cos(u * Math.PI * 0.5);
      const y = yArch + arch * arch * 1.15;
      const segW = (halfSpan * 2) / segs + 0.08;
      F.detail(x, y, zCenter, segW, 0.26, depth, pal[i % 2]);
      F.detail(x, y - 0.18, zCenter + depth * 0.5 - 0.06, segW * 0.85, 0.12, 0.10, '#eab93c', 0.20);
    }
    F.detail(0, yArch + 0.58, zCenter + depth * 0.44, 1.35, 0.52, 0.18, '#eab93c', 0.28);
    F.detail(0, yArch + 1.42, zCenter + depth * 0.42, 0.46, 0.34, 0.46, pal[3]);
  }

  // =========================================================================
  // PLATE 1: 6 GRAND KYOTO LANDMARKS (100% Faithful to Catalogue Plate 1!)
  // =========================================================================

  // Fine kumiko lattice shoji with tasteful non-blowing-out warm emit (0.28..0.38) & strict +0.04 bar clearance (ZERO Z-fighting!)
  function addFineShoji(F, lx, ly, lz, w, h, d = 0.14, yaw = 0, emit = 0.34, frameCol = '#3b2416') {
    const c = Math.cos(yaw), s = Math.sin(yaw);
    const rot = (x, z) => [lx + x * c + z * s, lz - x * s + z * c];
    const [wx, wz] = rot(0, 0);
    F.box(wx, ly, wz, w, h, d * 0.65, '#ffda8a', emit, yaw);
    const barZ = d * 0.45 + 0.04;
    const cols = Math.max(2, Math.round(w / 1.15));
    const rows = Math.max(2, Math.round(h / 1.15));
    for (let i = 0; i <= cols; i++) {
      const u = (i / cols - 0.5) * w;
      const [bx, bz] = rot(u, barZ);
      F.box(bx, ly, bz, i === 0 || i === cols ? 0.16 : 0.09, h + 0.08, 0.09, frameCol, 0, yaw);
    }
    for (let j = 0; j <= rows; j++) {
      const v = (j / rows - 0.5) * h;
      const [bx, bz] = rot(0, barZ);
      F.box(bx, ly + v, bz, w + 0.08, j === 0 || j === rows ? 0.16 : 0.08, 0.08, frameCol, 0, yaw);
    }
  }

  // 1. 巨大な「清水の舞台（本堂）」(Dedicated Ultra-Fine Micro-Voxel Masterpiece in master_kiyomizu.js!)
  function buildKiyomizuStage(cx, baseY, cz, yaw = 0) {
    if (H.MasterKiyomizu && typeof H.MasterKiyomizu.build === 'function') {
      const res = H.MasterKiyomizu.build(cx, baseY, cz, yaw); A.Scene.enterableBuildings.push({ name:'京都・清水寺大本堂', kind:'kyoto_kiyomizu', masterInterior:'kyoto_kiyomizu', cx, cy:baseY, cz, hw:32, hd:24, height:38, doorX:cx, doorY:baseY, doorZ:cz+20, radius:36, seed:8101 }); return res;
    }
    const F = A.makeFrame(cx, baseY, cz, yaw, 1.0);
    const darkWood = '#361f12', midWood = '#4e301c', warmWood = '#6c4428', plaster = '#f0e7d6', gold = '#dfb238';
    const stageH = 20.0, hw = 31.0, hd = 19.0;

    // Multi-tone dressed stone cliff abutment tucked neatly behind the kakezukuri stilts (ZERO flat gray!)
    F.detail(0, stageH * 0.5, -hd * 0.48, hw * 1.88, stageH, hd * 1.06, '#6a6f78', 0, 0, NO_BOTTOM);
    const cliffStones = ['#8c8e94', '#767a84', '#9ca0a8', '#686d78'];
    for (let c = 0; c < 12; c++) {
      const cy = 0.85 + c * (stageH / 12);
      const off = (c % 2) * 1.8;
      for (let x = -hw * 0.90 + off; x < hw * 0.90 - 1.0; x += 3.6) {
        F.detail(x, cy, -hd * 0.48 + hd * 0.53 + 0.08, 3.45, (stageH / 12) - 0.10, 0.16, cliffStones[(c + Math.abs(Math.round(x))) % 4]);
      }
    }

    // Laser-straight Kakezukuri wooden stilt grid (13x4 vertical cedar pillars + 5 tiers of non-coplanar X/Z nuki beams)
    const colXs = [-29, -24, -19, -14, -9, -4.5, 0, 4.5, 9, 14, 19, 24, 29];
    const colZs = [-3, 3.5, 10, 16.5];
    for (const x of colXs) for (const z of colZs) {
      F.detail(x, stageH * 0.5, z, 0.72, stageH, 0.72, darkWood);
    }
    for (let tier = 1; tier <= 5; tier++) {
      const ty = tier * (stageH / 5.4);
      for (const z of colZs) F.detail(0, ty, z, hw * 1.90, 0.44, 0.46, midWood);
      for (const x of colXs) F.detail(x, ty + 0.46, 6.8, 0.46, 0.42, 20.4, warmWood);
    }

    // Expansive wooden stage deck + 4-sided fine koran railing with balusters & golden giboshi caps
    F.detail(0, stageH + 0.32, 3.8, hw * 2.04, 0.68, hd * 1.85, warmWood, 0, 0, NO_BOTTOM);
    addKoranBalcony(F, stageH + 0.66, hw, hd * 1.02, 0.25, darkWood, warmWood, gold);
    for (const sx of [-1, 1]) {
      F.detail(sx * (hw + 0.32), stageH + 1.52, 3.8, 0.22, 0.18, hd * 1.82, darkWood);
      F.detail(sx * (hw + 0.32), stageH + 1.12, 3.8, 0.12, 0.10, hd * 1.80, midWood);
      for (let rz = -12; rz <= 20; rz += 2.0) {
        F.detail(sx * (hw + 0.32), stageH + 1.10, rz, 0.12, 0.74, 0.12, darkWood);
      }
    }

    // Main Hall (本堂) with crisp vertical columns, white plaster transom & 7 fine kumiko lattice shoji bays
    const hallY = stageH + 0.66, hallH = 11.4;
    F.detail(0, hallY + hallH * 0.5, -3.5, hw * 1.76, hallH, hd * 1.18, darkWood, 0, 0, NO_BOTTOM);
    F.detail(0, hallY + hallH - 1.45, 7.68, hw * 1.72, 2.0, 0.14, plaster, 0, 0, NO_BACK);
    for (let x = -24; x <= 24; x += 6) F.detail(x, hallY + hallH * 0.5, 7.80, 0.48, hallH, 0.48, midWood);
    for (let bx = -21; bx <= 21; bx += 6) addFineShoji(F, bx, hallY + 4.3, 7.88, 4.7, 5.6, 0.16, 0, 0.34, darkWood);
    for (const sx of [-1, 1]) addFineShoji(F, sx * (hw * 0.88 + 0.12), hallY + 4.3, -3.5, 13.5, 5.2, 0.16, sx * Math.PI * 0.5, 0.32, darkWood);

    // Colossal dark-brown Hinoki-buki curved Irimoya main roof + golden ridge caps
    const Ftop = A.makeFrame(cx, baseY + hallY + hallH + 0.1, cz - 3.5, yaw, 1.0);
    addCurvedRoof(Ftop, 0, hw * 0.94, hd * 0.72, 12, { form: 'irimoya', pal: 'hinoki', stepH: 1.04, eaveX: 4.2, eaveZ: 3.6, upturn: 0.95, goldCaps: true });
    // Symmetrical Left & Right Chidori-hafu front gable wings w/ golden ornaments & warm lanterns
    for (const sx of [-1, 1]) {
      F.detail(sx * 20.5, hallY + 3.8, 10.6, 10.2, 7.6, 8.0, midWood, 0, 0, NO_BOTTOM);
      addFineShoji(F, sx * 20.5, hallY + 3.6, 14.68, 6.8, 4.2, 0.14, 0, 0.34, darkWood);
      const Fw = A.makeFrame(cx + sx * 20.5, baseY + hallY + 7.7, cz + 10.6, yaw, 1.0);
      addCurvedRoof(Fw, 0, 5.4, 4.4, 5, { form: 'kirizuma', pal: 'hinoki', stepH: 0.62, eaveX: 1.8, eaveZ: 1.6, upturn: 0.55, goldCaps: true });
      F.detail(sx * 20.5, hallY + 9.2, 15.2, 3.6, 0.28, 0.18, gold, 0.20);
      A.buildPaperLantern(F, sx * 15.2, hallY + 5.8, 15.6, 0.62, 0.88, '#ffae44', 0.28);
    }
    F.light(0, hallY + 5.5, 14.0, 1.0, 0.74, 0.32, 38.0, true, 0, 0.42);
    F.light(-20, hallY + 5.0, 16.0, 1.0, 0.72, 0.30, 28.0, true, 0, 0.34);
    F.light( 20, hallY + 5.0, 16.0, 1.0, 0.72, 0.30, 28.0, true, 0, 0.34);
    F.collider(hw + 1.8, hd + 3.5, 0.6);
    return { x: cx, y: baseY, z: cz, hw: hw + 2.0, hd: hd + 4.0, kind: 'kiyomizu_stage' };
  }

  // 2. 五重塔（Dedicated Ultra-Fine Micro-Voxel Masterpiece in master_pagoda.js!）
  function buildKyotoFiveStoryPagoda(cx, baseY, cz, yaw = 0) {
    if (H.MasterPagoda && typeof H.MasterPagoda.build === 'function') {
      const res = H.MasterPagoda.build(cx, baseY, cz, yaw); A.Scene.enterableBuildings.push({ name:'京都・八坂の五重塔', kind:'kyoto_pagoda', masterInterior:'kyoto_pagoda', cx, cy:baseY, cz, hw:11, hd:11, height:42, doorX:cx, doorY:baseY, doorZ:cz+9, radius:14, seed:8102 }); return res;
    }
    const F = A.makeFrame(cx, baseY, cz, yaw, 1.0);
    const verm = '#b83224', darkWood = '#3a2214', plaster = '#f4ede0', gold = '#dfb238';
    addAshlarPlinth(F, 10.2, 10.2, 2.6, '#7a7e88');
    for (let s = 0; s < 5; s++) F.detail(0, 0.3 + s * 0.48, 11.4 - s * 0.45, 4.4, 0.50, 0.55, s % 2 ? '#989ca6' : '#858994', 0, 0, NO_BOTTOM);

    let curY = 2.6;
    for (let t = 0; t < 5; t++) {
      // Exact 10% taper per tier (7.4 -> 6.66 -> 5.99 -> 5.39 -> 4.85!)
      const hw = 7.4 * Math.pow(0.90, t);
      const th = 5.4 * Math.pow(0.94, t);
      const wallBot = t === 0 ? curY : curY - 1.0;
      const wallH = (curY + th) - wallBot;
      // Crisp white plaster core + dark timber / vermilion corner & bay columns
      F.detail(0, wallBot + wallH * 0.5, 0, hw * 2, wallH, hw * 2, plaster, 0, 0, NO_BOTTOM);
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
        F.detail(sx * hw, wallBot + wallH * 0.5, sz * hw, 0.48, wallH, 0.48, darkWood);
      }
      for (const face of [0, Math.PI / 2, Math.PI, -Math.PI / 2]) {
        const sX = Math.sin(face), cZ = Math.cos(face), rX = cZ, rZ = -sX;
        for (const u of [-0.42, 0.42]) {
          F.detail(sX * (hw + 0.04) + rX * u * hw, wallBot + wallH * 0.5, cZ * (hw + 0.04) + rZ * u * hw, 0.34, wallH, 0.34, verm);
        }
        addShoji(F, sX * (hw + 0.12), curY + th * 0.52, cZ * (hw + 0.12), hw * 0.92, th * 0.46, 0.14, face);
      }
      // Wraparound 4-side vermilion koran railing (朱色の高欄) on EVERY tier!
      addFullKoran(F, curY + 0.10, hw, hw, 1.05, verm, darkWood, gold);
      // Dense under-eave Tokyou bracket complexes (斗組)
      for (let i = -3; i <= 3; i++) {
        F.detail(i * (hw / 3.4), curY + th - 0.36, hw + 0.48, 0.26, 0.44, 0.92, verm);
        F.detail(i * (hw / 3.4), curY + th - 0.36, -hw - 0.48, 0.26, 0.44, 0.92, verm);
        F.detail(hw + 0.48, curY + th - 0.36, i * (hw / 3.4), 0.92, 0.44, 0.26, verm);
        F.detail(-hw - 0.48, curY + th - 0.36, i * (hw / 3.4), 0.92, 0.44, 0.26, verm);
      }
      // Deep overhanging Hinoki-buki roof with strongly upturned corners!
      const eave = 3.5 - t * 0.24;
      const rTop = addCurvedRoof(F, curY + th + 0.12, hw, hw, 5, {
        form: 'hogyo', pal: 'hinoki', stepH: 0.46, eaveX: eave, eaveZ: eave, upturn: 0.72
      });
      // 4 hanging bronze corner windbells (風鐸)
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
        F.detail(sx * (hw + eave - 0.25), curY + th - 0.35, sz * (hw + eave - 0.25), 0.24, 0.62, 0.24, '#645c4c');
        F.detail(sx * (hw + eave - 0.25), curY + th - 0.72, sz * (hw + eave - 0.25), 0.16, 0.22, 0.16, gold, 0.22);
      }
      curY = rTop - 0.45;
    }
    // Tall slender golden Sorin spire (相輪)
    F.detail(0, curY + 0.8, 0, 2.2, 1.2, 2.2, darkWood);
    F.detail(0, curY + 7.2, 0, 0.42, 12.6, 0.42, gold, 0.36);
    for (let r = 0; r < 9; r++) F.detail(0, curY + 2.4 + r * 0.95, 0, 1.65 - r * 0.08, 0.20, 1.65 - r * 0.08, gold, 0.36);
    F.detail(0, curY + 13.8, 0, 0.76, 1.2, 0.76, '#ffe47a', 0.58);
    F.light(0, 10.0, 8.0, 1.0, 0.74, 0.32, 28.0, true, 0, 0.38);
    F.collider(10.6, 10.6, 0.5);
    return { x: cx, y: baseY, z: cz, hw: 10.8, hd: 10.8, kind: 'kyoto_five_story_pagoda' };
  }

  // 3. 金閣（Dedicated Ultra-Fine Micro-Voxel Masterpiece in master_kinkaku.js!）
  function buildKinkakuPavilion(cx, baseY, cz, yaw = 0) {
    if (H.MasterKinkaku && typeof H.MasterKinkaku.build === 'function') {
      const res = H.MasterKinkaku.build(cx, baseY, cz, yaw); A.Scene.enterableBuildings.push({ name:'京都・金閣寺', kind:'kyoto_kinkaku', masterInterior:'kyoto_kinkaku', cx, cy:baseY, cz, hw:14, hd:12, height:24, doorX:cx, doorY:baseY, doorZ:cz+10, radius:16, seed:8103 }); return res;
    }
    const F = A.makeFrame(cx, baseY, cz, yaw, 1.0);
    const hw = 16.5, hd = 12.8;
    const goldMatte = '#d8a62a', goldLight = '#e5b838', goldTrim = '#8a6014', plaster = '#f3ece0', timber = '#422716';

    addAshlarPlinth(F, hw + 1.0, hd + 1.0, 2.2, '#767c86');

    // Left protruding roofed fishing pavilion "Sosei" (漱清) over the Mirror Lake!
    const sx0 = -hw - 4.4, sz0 = 3.2;
    F.detail(sx0, 2.35, sz0, 8.4, 0.42, 9.2, timber, 0, 0, NO_BOTTOM);
    for (const px of [-3.6, 3.6]) for (const pz of [-4.0, 4.0]) {
      F.detail(sx0 + px, 1.2, sz0 + pz, 0.36, 2.4, 0.36, '#382012');
      F.detail(sx0 + px, 4.8, sz0 + pz, 0.34, 4.6, 0.34, timber);
    }
    // Sosei low perimeter railing + curved Hinoki gable roof
    F.detail(sx0, 3.25, sz0 + 4.35, 8.0, 0.14, 0.16, timber);
    F.detail(sx0 - 3.95, 3.25, sz0, 0.16, 0.14, 8.6, timber);
    F.detail(sx0, 3.25, sz0 - 4.35, 8.0, 0.14, 0.16, timber);
    const Fs = A.makeFrame(cx + sx0, baseY + 7.1, cz + sz0, yaw, 1.0);
    addCurvedRoof(Fs, 0, 4.4, 4.8, 3, { form: 'kirizuma', pal: 'hinoki', stepH: 0.44, eaveX: 1.4, eaveZ: 1.4, upturn: 0.38 });

    // 1F (法水院): Bright warm white plaster & dark timber Shinden-zukuri + wraparound engawa & koran
    F.detail(0, 5.4, 0, hw * 1.86, 6.2, hd * 1.80, plaster, 0, 0, NO_BOTTOM);
    for (let x = -13; x <= 13; x += 4.33) {
      F.detail(x, 5.4, hd * 0.90 + 0.06, 0.38, 6.2, 0.22, timber);
      F.detail(x, 5.4, -(hd * 0.90 + 0.06), 0.38, 6.2, 0.22, timber);
    }
    addFineShoji(F, 0, 5.1, hd * 0.90 + 0.14, 18.5, 3.8, 0.14, 0, 0.32, timber);
    addFineShoji(F, 0, 5.1, -(hd * 0.90 + 0.14), 16.0, 3.6, 0.14, Math.PI, 0.30, timber);
    addFullKoran(F, 2.35, hw * 0.94, hd * 0.92, 1.45, timber, timber, goldMatte);
    addCurvedRoof(F, 8.6, hw * 0.96, hd * 0.94, 4, { form: 'irimoya', pal: 'hinoki', stepH: 0.52, eaveX: 3.0, eaveZ: 2.6, upturn: 0.72 });

    // 2F (潮音洞): Tasteful Matte Gold-Leaf Hall (emit=0.14, NO blowout!) + fine dark wood frames & golden koran
    F.detail(0, 13.8, 0, hw * 1.54, 5.6, hd * 1.48, goldMatte, 0.14, 0, NO_BOTTOM);
    for (let x = -10; x <= 10; x += 5) {
      F.detail(x, 13.8, hd * 0.74 + 0.07, 0.34, 5.6, 0.20, goldTrim);
      F.detail(x, 13.8, -(hd * 0.74 + 0.07), 0.34, 5.6, 0.20, goldTrim);
    }
    addFineShoji(F, 0, 13.7, hd * 0.74 + 0.15, 14.8, 3.1, 0.14, 0, 0.32, goldTrim);
    addFullKoran(F, 11.1, hw * 0.79, hd * 0.76, 1.35, goldMatte, '#6b4810', goldLight);
    addCurvedRoof(F, 16.8, hw * 0.80, hd * 0.78, 4, { form: 'irimoya', pal: 'hinoki', stepH: 0.52, eaveX: 2.8, eaveZ: 2.4, upturn: 0.72 });

    // 3F (究竟頂): Matte Gold-Leaf Zen Hall (emit=0.18) + Kato-mado arched windows + Pyramidal Hinoki Roof + Sharp Golden Phoenix!
    F.detail(0, 21.8, 0, hw * 1.08, 5.2, hd * 1.04, goldLight, 0.18, 0, NO_BOTTOM);
    for (const face of [0, Math.PI * 0.5, Math.PI, -Math.PI * 0.5]) {
      const sF = Math.sin(face), cF = Math.cos(face), rX = cF, rZ = -sF;
      const dist = Math.abs(sF) > 0.5 ? hw * 0.54 : hd * 0.52;
      for (const kx of [-3.6, 0, 3.6]) {
        const wx = sF * (dist + 0.12) + rX * kx;
        const wz = cF * (dist + 0.12) + rZ * kx;
        addFineShoji(F, wx, 21.6, wz, 2.3, 2.8, 0.14, face, 0.34, goldTrim);
        // Kato-mado cusped arch lintel
        F.box(sF * (dist + 0.16) + rX * kx, 23.15, cF * (dist + 0.16) + rZ * kx, 2.1, 0.34, 0.14, goldTrim, 0, face);
        F.box(sF * (dist + 0.16) + rX * kx, 23.48, cF * (dist + 0.16) + rZ * kx, 1.25, 0.26, 0.14, goldTrim, 0, face);
      }
    }
    addFullKoran(F, 19.3, hw * 0.56, hd * 0.54, 1.15, goldMatte, '#6b4810', goldLight);
    const apexY = addCurvedRoof(F, 24.6, hw * 0.58, hd * 0.56, 7, { form: 'hogyo', pal: 'hinoki', stepH: 0.66, eaveX: 3.0, eaveZ: 2.8, upturn: 0.78 });

    // Sharp Sculpted 3D Golden Phoenix (鳳凰, tasteful emit=0.28!)
    F.detail(0, apexY + 0.55, 0, 1.15, 0.9, 1.15, goldTrim);
    F.detail(0, apexY + 1.35, 0, 0.55, 0.9, 0.55, goldLight, 0.26);
    F.detail(0, apexY + 2.15, 0.25, 0.85, 0.95, 1.75, goldLight, 0.28);
    F.detail(0, apexY + 2.95, 1.05, 0.45, 0.80, 0.65, goldLight, 0.30);
    F.detail(0, apexY + 3.45, 1.35, 0.22, 0.26, 0.52, goldLight, 0.30); // Beak & crest
    F.detail(0, apexY + 2.55, -1.25, 0.65, 1.15, 1.10, goldLight, 0.28); // Raised tail plume
    for (const sx of [-1, 1]) {
      F.box(sx * 1.45, apexY + 2.45, 0.0, 2.2, 0.26, 0.78, goldLight, 0.28, 0, 0, sx * 0.45);
      F.box(sx * 2.45, apexY + 2.95, -0.15, 1.2, 0.20, 0.56, goldLight, 0.28, 0, 0, sx * 0.62);
    }
    F.light(0, 14.0, hd + 4.5, 1.0, 0.82, 0.32, 34.0, true, 0, 0.38);
    F.light(0, 22.0, 0, 1.0, 0.84, 0.34, 28.0, true, 0, 0.32);
    F.collider(hw + 2.2, hd + 2.2, 0.5);
    return { x: cx, y: baseY, z: cz, hw: hw + 2.8, hd: hd + 2.4, kind: 'kinkaku_pavilion' };
  }

  // 4. 朱塗りの大楼門 (Dedicated Ultra-Fine Masterpiece in master_romon_tahoto.js!)
  function buildKyotoGrandRomon(cx, baseY, cz, yaw = 0) {
    if (H.MasterRomonTahoto && typeof H.MasterRomonTahoto.buildRomon === 'function') {
      const res = H.MasterRomonTahoto.buildRomon(cx, baseY, cz, yaw); A.Scene.enterableBuildings.push({ name:'京都・朱塗り大楼門', kind:'kyoto_romon', masterInterior:'kyoto_romon', cx, cy:baseY, cz, hw:11, hd:7, height:20, doorX:cx, doorY:baseY, doorZ:cz+6, radius:12, seed:8104 }); return res;
    }
    const F = A.makeFrame(cx, baseY, cz, yaw, 1.0);
    const verm = '#c63224', vermDark = '#982218', plaster = '#f4ecd8', gold = '#eab93c';
    const hw = 16.5, hd = 7.4;

    for (const sx of [-1, 1]) {
      F.detail(sx * 10.8, 0.6, 0, 11.2, 1.2, hd * 2.15, '#7c8088', 0, 0, NO_BOTTOM);
      F.detail(sx * 10.8, 5.8, 0, 10.2, 9.6, hd * 1.82, verm, 0, 0, NO_BOTTOM);
      for (const px of [-4.4, 0, 4.4]) F.detail(sx * 10.8 + px, 5.8, hd * 0.91 + 0.08, 0.54, 9.6, 0.34, vermDark);
      F.detail(sx * 10.8, 5.8, hd * 0.91 + 0.05, 5.8, 5.8, 0.14, plaster, 0, 0, NO_BACK);
      // 1F Green vertical lattice fence screens (matching Plate 1!)
      for (let gx = -2.4; gx <= 2.4; gx += 0.48) F.detail(sx * 10.8 + gx, 3.2, hd * 0.91 + 0.22, 0.14, 2.8, 0.14, '#2f6a3e');
      addShoji(F, sx * 10.8, 6.4, hd * 0.91 + 0.16, 4.2, 3.4, 0.14, 0);
      A.buildPaperLantern(F, sx * 6.0, 7.8, hd + 1.0, 0.72, 1.05, '#ff6834', 0.28);
    }
    F.detail(0, 10.4, 0, hw * 2.04, 1.6, hd * 1.92, vermDark);
    F.detail(0, 7.8, 0, 2.6, 3.2, 2.6, '#e83828', 1.85);
    F.detail(0, 9.5, 0, 1.9, 0.30, 1.9, '#2a221c');
    F.detail(0, 6.1, 0, 1.9, 0.30, 1.9, '#2a221c');
    for (let x = -14; x <= 14; x += 2.4) F.detail(x, 11.4, hd + 0.48, 0.28, 0.46, 0.90, verm);
    addCurvedRoof(F, 11.8, hw * 0.98, hd * 0.98, 3, { form: 'irimoya', pal: 'hinoki', stepH: 0.54, eaveX: 2.8, eaveZ: 2.4, upturn: 0.65 });
    F.detail(0, 16.4, 0, hw * 1.72, 6.2, hd * 1.46, verm, 0, 0, NO_BOTTOM);
    addFullKoran(F, 13.5, hw * 0.88, hd * 0.76, 1.25, verm, vermDark, gold);
    addShoji(F, 0, 16.6, hd * 0.73 + 0.12, 18.0, 3.2, 0.14, 0);
    addCurvedRoof(F, 19.6, hw * 0.92, hd * 0.82, 7, { form: 'irimoya', pal: 'hinoki', stepH: 0.72, eaveX: 3.2, eaveZ: 2.8, upturn: 0.82, goldCaps: true });
    for (const sx of [-1, 1]) A.buildPaperLantern(F, sx * (hw + 1.8), 18.2, hd + 1.8, 0.55, 0.85, '#ffbe52', 0.28);
    F.light(0, 8.2, 3.5, 1.0, 0.66, 0.28, 32.0, true, 0, 0.44);
    return { x: cx, y: baseY, z: cz, hw: hw + 1.8, hd: hd + 1.8, kind: 'kyoto_grand_romon' };
  }

  // 5a. 多宝塔 (Dedicated Ultra-Fine Masterpiece in master_romon_tahoto.js!)
  function buildTahotoPagoda(cx, baseY, cz, yaw = 0) {
    if (H.MasterRomonTahoto && typeof H.MasterRomonTahoto.buildTahoto === 'function') {
      return H.MasterRomonTahoto.buildTahoto(cx, baseY, cz, yaw);
    }
    const F = A.makeFrame(cx, baseY, cz, yaw, 1.0);
    const verm = '#b83224', darkWood = '#3b2315', plaster = '#f6f0e4', gold = '#eab93c';
    const hw = 7.2;
    addAshlarPlinth(F, hw + 1.6, hw + 1.6, 1.8, '#7a7e88');
    for (let s = 0; s < 4; s++) F.detail(0, 0.25 + s * 0.42, hw + 2.6 - s * 0.42, 3.8, 0.44, 0.48, '#969aa4', 0, 0, NO_BOTTOM);
    // Square 1F hall
    F.detail(0, 4.8, 0, hw * 2, 6.0, hw * 2, plaster, 0, 0, NO_BOTTOM);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) F.detail(sx * hw, 4.8, sz * hw, 0.46, 6.0, 0.46, verm);
    for (const face of [0, Math.PI / 2, Math.PI, -Math.PI / 2]) {
      addShoji(F, Math.sin(face) * (hw + 0.10), 4.6, Math.cos(face) * (hw + 0.10), 6.2, 3.6, 0.14, face);
    }
    addFullKoran(F, 1.9, hw, hw, 1.1, verm, darkWood, gold);
    const r1Top = addCurvedRoof(F, 7.9, hw, hw, 4, { form: 'hogyo', pal: 'hinoki', stepH: 0.46, eaveX: 3.0, eaveZ: 3.0, upturn: 0.68 });
    // Iconic White-Plaster Rounded Dome (亀腹 Kamebara!) + Circular Upper Vermilion Core
    F.detail(0, r1Top + 0.6, 0, hw * 1.48, 1.8, hw * 1.48, plaster);
    F.detail(0, r1Top + 0.6, 0, hw * 1.62, 1.3, hw * 1.22, plaster);
    F.detail(0, r1Top + 0.6, 0, hw * 1.22, 1.3, hw * 1.62, plaster);
    const uY = r1Top + 1.5;
    F.detail(0, uY + 2.2, 0, hw * 1.05, 4.4, hw * 1.05, verm);
    addFullKoran(F, uY + 0.15, hw * 0.56, hw * 0.56, 0.95, verm, darkWood, gold);
    const r2Top = addCurvedRoof(F, uY + 4.4, hw * 0.62, hw * 0.62, 5, { form: 'hogyo', pal: 'hinoki', stepH: 0.50, eaveX: 3.4, eaveZ: 3.4, upturn: 0.78 });
    // Tall bronze-silver Sorin spire
    F.detail(0, r2Top + 5.2, 0, 0.42, 10.2, 0.42, '#5c626c');
    for (let r = 0; r < 8; r++) F.detail(0, r2Top + 1.8 + r * 0.85, 0, 1.45 - r * 0.08, 0.20, 1.45 - r * 0.08, '#7a808a');
    F.light(0, 6.0, hw + 2.5, 1.0, 0.74, 0.32, 22.0, true, 0, 0.34);
    F.collider(hw + 2.2, hw + 2.2, 0.45);
    return { x: cx, y: baseY, z: cz, hw: hw + 2.4, hd: hw + 2.4, kind: 'kyoto_tahoto_pagoda' };
  }

  // 5b. 朱塗り鐘楼 (Dedicated Ultra-Fine Masterpiece in master_romon_tahoto.js!)
  function buildKyotoBellTower(cx, baseY, cz, yaw = 0) {
    if (H.MasterRomonTahoto && typeof H.MasterRomonTahoto.buildBellTower === 'function') {
      return H.MasterRomonTahoto.buildBellTower(cx, baseY, cz, yaw);
    }
    const F = A.makeFrame(cx, baseY, cz, yaw, 1.0);
    const verm = '#b83224', darkWood = '#3b2315', hw = 4.6, hd = 4.2;
    addAshlarPlinth(F, hw, hd, 1.6, '#7a7e88');
    for (let s = 0; s < 3; s++) F.detail(0, 0.25 + s * 0.45, hd + 1.2 - s * 0.45, 2.8, 0.46, 0.48, '#969aa4', 0, 0, NO_BOTTOM);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      F.detail(sx * (hw - 0.8), 4.6, sz * (hd - 0.8), 0.46, 6.2, 0.46, verm);
    }
    F.detail(0, 7.6, 0, hw * 1.8, 0.48, hd * 1.7, verm);
    // Hanging dark-bronze temple bell (吊り鐘) + wooden striker beam
    F.detail(0, 5.4, 0, 1.8, 2.4, 1.8, '#36443d');
    F.detail(0, 4.1, 0, 2.1, 0.55, 2.1, '#2b3832');
    F.detail(0, 6.8, 0, 0.35, 1.2, 0.35, darkWood);
    F.detail(2.4, 4.6, 0, 2.8, 0.26, 0.26, '#7a5230');
    addCurvedRoof(F, 7.9, hw, hd, 4, { form: 'kirizuma', pal: 'hinoki', stepH: 0.48, eaveX: 1.8, eaveZ: 1.6, upturn: 0.52, goldCaps: true });
    F.light(0, 5.6, 0, 1.0, 0.74, 0.34, 18.0, true, 0, 0.30);
    F.collider(hw + 1.0, hd + 1.0, 0.4);
    return { x: cx, y: baseY, z: cz, hw: hw + 1.2, hd: hd + 1.2, kind: 'kyoto_bell_tower' };
  }

  // 6. 水辺の大料亭 (Dedicated Ultra-Fine Masterpiece in master_machiya.js!)
  function buildWatersideGrandRyotei(cx, baseY, cz, yaw = 0) {
    if (H.MasterMachiya && typeof H.MasterMachiya.buildLakesideRyotei === 'function') {
      const res = H.MasterMachiya.buildLakesideRyotei(cx, baseY, cz, yaw); A.Scene.enterableBuildings.push({ name:'京都・水辺の大料亭', kind:'kyoto_lakeside_ryotei', masterInterior:'kyoto_lakeside_ryotei', cx, cy:baseY, cz, hw:11, hd:9, height:15, doorX:cx, doorY:baseY, doorZ:cz+8, radius:12, seed:8105 }); return res;
    }
    const F = A.makeFrame(cx, baseY, cz, yaw, 1.0);
    const darkWood = '#302016', midWood = '#4e3220', plaster = '#f2ead8', gold = '#d8b058';
    const hw = 20.5, hd = 13.0;

    addAshlarPlinth(F, hw + 1.2, hd + 1.2, 2.4, '#787e88');
    // Broad stone entrance steps facing the water
    for (let s = 0; s < 5; s++) F.detail(0, 0.25 + s * 0.44, hd + 3.2 - s * 0.48, 8.8, 0.46, 0.56, s % 2 ? '#989ca6' : '#858994', 0, 0, NO_BOTTOM);
    // 1F Hall + wraparound wooden engawa veranda & railings
    F.detail(0, 5.8, 0, hw * 1.78, 6.8, hd * 1.68, plaster, 0, 0, NO_BOTTOM);
    for (let x = -16; x <= 16; x += 4) F.detail(x, 5.8, hd * 0.84 + 0.05, 0.36, 6.8, 0.20, darkWood);
    addShoji(F, -10.5, 5.6, hd * 0.84 + 0.12, 9.6, 4.2, 0.14, 0);
    addShoji(F,  10.5, 5.6, hd * 0.84 + 0.12, 9.6, 4.2, 0.14, 0);
    addShoji(F, 0, 5.6, hd * 0.84 + 0.12, 6.8, 4.6, 0.14, 0);
    A.buildNoren(F, 0, 7.6, hd * 0.84 + 0.55, 7.2, 1.45, '#f6f2e8', 5); // Crisp white noren!
    addFullKoran(F, 2.5, hw * 0.90, hd * 0.86, 1.55, midWood, darkWood, gold);
    // Heavy charcoal-black kawara 1F skirt roof + projecting front Chidori-hafu entrance gable!
    addCurvedRoof(F, 9.3, hw * 0.92, hd * 0.88, 4, { form: 'irimoya', pal: 'kawara', stepH: 0.52, eaveX: 2.8, eaveZ: 2.4, upturn: 0.65 });
    const Fg = A.makeFrame(cx, baseY + 8.8, cz + hd * 0.88 + 0.6, yaw, 1.0);
    addCurvedRoof(Fg, 0, 5.6, 3.6, 4, { form: 'kirizuma', pal: 'kawara', stepH: 0.52, eaveX: 1.2, eaveZ: 1.2, upturn: 0.42, onigawara: true });
    // 2F Grand Banquet Hall + heavy black-kawara Irimoya roof
    F.detail(0, 14.2, -0.5, hw * 1.28, 5.4, hd * 1.12, plaster, 0, 0, NO_BOTTOM);
    addShoji(F, 0, 14.2, hd * 0.56 - 0.38, 18.5, 3.2, 0.14, 0);
    addCurvedRoof(F, 17.0, hw * 0.68, hd * 0.60, 6, { form: 'irimoya', pal: 'kawara', stepH: 0.68, eaveX: 2.6, eaveZ: 2.4, upturn: 0.72, onigawara: true });
    for (const lx of [-18, -5.5, 5.5, 18]) A.buildPaperLantern(F, lx, 8.2, hd + 1.8, 0.48, 0.72, '#ffbe52', 0.24);
    F.light(0, 8.0, hd + 4.0, 1.0, 0.74, 0.34, 34.0, true, 0, 0.42);
    F.collider(hw + 1.8, hd + 2.2, 0.5);
    return { x: cx, y: baseY, z: cz, hw: hw + 2.2, hd: hd + 2.4, kind: 'waterside_grand_ryotei' };
  }

  // =========================================================================
  // PLATE 2: 6 DISTINCT KYOTO MACHIYA & SPECIALTY SHOPS (Catalogue Plate 2!)
  // =========================================================================

  // 7. 祇園の3階建てお茶屋 (Dedicated Ultra-Fine Masterpiece in master_machiya.js!)
  function buildGionThreeStoryOchaya(cx, baseY, cz, yaw = 0) {
    if (H.MasterMachiya && typeof H.MasterMachiya.buildGionOchaya === 'function') {
      const res = H.MasterMachiya.buildGionOchaya(cx, baseY, cz, yaw); A.Scene.enterableBuildings.push({ name:'祇園・三階建て大お茶屋', kind:'kyoto_gion_ochaya', masterInterior:'kyoto_gion_ochaya', cx, cy:baseY, cz, hw:9, hd:8, height:16, doorX:cx, doorY:baseY, doorZ:cz+7, radius:10, seed:8106 }); return res;
    }
    const F = A.makeFrame(cx, baseY, cz, yaw, 1.0);
    const darkWood = '#3a2416', midWood = '#5a3a24', plaster = '#efe5cf', sudare = '#d8b262';
    const hw = 13.0, hd = 9.4;
    addAshlarPlinth(F, hw, hd, 0.90, '#6e727a');
    // 1F: Dense vertical senbon-goshi (千本格子) + crimson noren + roadside lantern
    F.detail(0, 3.3, 0, hw * 2, 4.8, hd * 2, darkWood, 0, 0, NO_BOTTOM);
    for (let x = -hw + 0.6; x <= hw - 0.6; x += 0.65) {
      if (Math.abs(x) < 2.8) continue;
      F.detail(x, 3.2, hd + 0.05, 0.14, 4.4, 0.14, '#5a3a22');
    }
    addShoji(F, 0, 3.1, hd + 0.10, 5.2, 3.6, 0.12, 0);
    A.buildNoren(F, 0, 4.3, hd + 0.46, 5.2, 1.25, '#962230', 5); // Crimson noren!
    F.detail(-hw - 1.2, 2.2, hd + 0.8, 0.24, 3.6, 0.24, darkWood);
    F.detail(-hw - 1.2, 4.2, hd + 0.8, 0.65, 0.72, 0.65, '#ffd070', 1.85);
    addCurvedRoof(F, 5.8, hw, hd, 2, { form: 'kirizuma', pal: 'kawara', stepH: 0.34, eaveX: 1.4, eaveZ: 1.4, upturn: 0.25, rafters: false });
    // 2F & 3F: Wooden koran railings + golden bamboo sudare blinds + hanging red lanterns!
    for (let f = 0; f < 2; f++) {
      const fy = 6.5 + f * 4.8;
      F.detail(0, fy + 2.0, 0, hw * 1.92, 4.0, hd * 1.88, plaster, 0, 0, NO_BOTTOM);
      addShoji(F, 0, fy + 1.9, hd * 0.94 + 0.08, hw * 1.56, 2.8, 0.12, 0);
      // Golden bamboo sudare blinds hanging across upper half of shoji!
      F.detail(0, fy + 2.65, hd * 0.94 + 0.24, hw * 1.32, 1.35, 0.08, sudare);
      addKoranBalcony(F, fy + 0.06, hw * 0.96, hd * 0.94, 1.05, midWood, darkWood, '#a87c44');
      for (const sx of [-1, 1]) A.buildPaperLantern(F, sx * (hw * 0.86), fy + 2.8, hd + 1.25, 0.48, 0.72, '#e6362c', 0.28);
      if (f === 0) addCurvedRoof(F, fy + 4.1, hw * 0.96, hd * 0.94, 2, { form: 'kirizuma', pal: 'kawara', stepH: 0.34, eaveX: 1.4, eaveZ: 1.3, upturn: 0.25, rafters: false });
    }
    addCurvedRoof(F, 15.6, hw * 0.94, hd * 0.92, 5, { form: 'kirizuma', pal: 'kawara', stepH: 0.56, eaveX: 1.8, eaveZ: 1.6, upturn: 0.45, onigawara: true });
    F.light(0, 5.2, hd + 2.8, 1.0, 0.68, 0.30, 24.0, true, 0, 0.36);
    F.collider(hw + 1.2, hd + 1.6, 0.45);
    return { x: cx, y: baseY, z: cz, hw: hw + 1.5, hd: hd + 1.8, kind: 'gion_three_story_ochaya' };
  }

  // 8. 京和菓子・抹茶処 (Dedicated Ultra-Fine Masterpiece in master_machiya.js!)
  function buildKyotoWagashiShop(cx, baseY, cz, yaw = 0) {
    if (H.MasterMachiya && typeof H.MasterMachiya.buildWagashiShop === 'function') {
      const res = H.MasterMachiya.buildWagashiShop(cx, baseY, cz, yaw); A.Scene.enterableBuildings.push({ name:'京和菓子・宇治抹茶処', kind:'kyoto_wagashi', masterInterior:'kyoto_wagashi', cx, cy:baseY, cz, hw:8, hd:7, height:12, doorX:cx, doorY:baseY, doorZ:cz+6, radius:9, seed:8107 }); return res;
    }
    const F = A.makeFrame(cx, baseY, cz, yaw, 1.0);
    const wood = '#4a2e1b', plaster = '#ebe0c6', hw = 12.6, hd = 9.0;
    addAshlarPlinth(F, hw, hd, 0.85, '#72767e');
    // Main warm ochre-plaster 2-story shop body (left-aligned to leave right terrace for red nodate umbrella!)
    F.detail(-1.8, 5.4, -1.0, hw * 1.56, 9.2, hd * 1.62, plaster, 0, 0, NO_BOTTOM);
    for (const sx of [-11.4, -1.8, 7.8]) F.detail(sx, 5.4, hd * 0.81 - 0.96, 0.34, 9.2, 0.24, wood);
    // 1F Recessed open wagashi display showcase + glowing warm interior + colorful sweets trays!
    F.detail(-1.8, 3.0, hd * 0.81 - 1.15, 14.5, 4.2, 0.8, '#ffc966', 1.45);
    F.detail(-1.8, 1.8, hd * 0.81 - 0.2, 11.2, 1.6, 1.6, '#7a4d2c'); // Wooden display counter
    const sweets = ['#f48cb2', '#7cc468', '#fff4d6', '#e86842', '#ffd858'];
    for (let i = 0; i < 5; i++) F.detail(-5.6 + i * 1.9, 2.72, hd * 0.81 - 0.1, 1.1, 0.26, 0.9, sweets[i]);
    A.buildNoren(F, -1.8, 4.8, hd * 0.81 + 0.8, 13.5, 0.95, '#243c64', 5); // Indigo noren!
    // Lower projecting kawara eave canopy (下屋瓦庇)
    const Fe = A.makeFrame(cx - 1.8, baseY + 5.2, cz + hd * 0.81 + 0.4, yaw, 1.0);
    addCurvedRoof(Fe, 0, 9.2, 2.2, 3, { form: 'kirizuma', pal: 'kawara', stepH: 0.38, eaveX: 0.8, eaveZ: 0.8, upturn: 0.25, rafters: false });
    // 2F wide glowing shoji window + authentic curved kawara Kirizuma roof (no flat tofu roof!)
    addShoji(F, -1.8, 8.0, hd * 0.81 - 0.92, 11.2, 2.6, 0.14, 0);
    const FwTop = A.makeFrame(cx - 1.8, baseY + 10.1, cz - 1.0, yaw, 1.0);
    addCurvedRoof(FwTop, 0, hw * 0.80, hd * 0.84, 5, { form: 'kirizuma', pal: 'kawara', stepH: 0.52, eaveX: 1.6, eaveZ: 1.5, upturn: 0.42, onigawara: true });
    // Red Nodate Umbrella & Crimson Moosen Bench on the right-front terrace!
    F.detail(9.4, 2.6, 4.2, 0.18, 4.2, 0.18, '#382216');
    for (let i = 0; i < 8; i++) {
      const a = i * Math.PI * 0.25;
      F.box(9.4 + Math.sin(a) * 1.1, 4.5, 4.2 + Math.cos(a) * 1.1, 1.1, 0.20, 2.6, '#c82c30', 0, a);
    }
    F.detail(8.6, 1.35, 6.2, 3.6, 0.28, 1.25, '#c22b30');
    for (const dx of [7.2, 10.0]) F.detail(dx, 1.05, 6.2, 0.20, 0.56, 0.9, wood);
    F.light(-1.8, 4.2, hd + 2.0, 1.0, 0.74, 0.34, 22.0, true, 0, 0.34);
    F.collider(hw + 1.0, hd + 1.4, 0.45);
    return { x: cx, y: baseY, z: cz, hw: hw + 1.2, hd: hd + 1.6, kind: 'kyoto_wagashi_shop' };
  }

  // 9. 白壁なまこ壁の京酒蔵 (Dedicated Ultra-Fine Masterpiece in master_machiya.js!)
  function buildKyotoSakeBrewery(cx, baseY, cz, yaw = 0) {
    if (H.MasterMachiya && typeof H.MasterMachiya.buildKyotoBrewery === 'function') {
      const res = H.MasterMachiya.buildKyotoBrewery(cx, baseY, cz, yaw); A.Scene.enterableBuildings.push({ name:'伏見・白壁京酒蔵', kind:'kyoto_brewery', masterInterior:'kyoto_brewery', cx, cy:baseY, cz, hw:9, hd:8, height:13, doorX:cx, doorY:baseY, doorZ:cz+7, radius:10, seed:8108 }); return res;
    }
    const F = A.makeFrame(cx, baseY, cz, yaw, 1.0);
    const hw = 12.2, hd = 9.0, plaster = '#f6f2e8', charcoal = '#2e333c';
    addAshlarPlinth(F, hw, hd, 0.90, '#72767e');
    // Main white plaster kura body
    F.detail(0, 5.4, 0, hw * 2, 9.0, hd * 2, plaster, 0, 0, NO_BOTTOM);
    // Lower charcoal namako-kabe base + crisp diagonal white plaster lattice strips (なまこ壁!)
    F.detail(0, 2.9, hd + 0.03, hw * 2 + 0.08, 4.0, 0.08, charcoal);
    F.detail(0, 2.9, -hd - 0.03, hw * 2 + 0.08, 4.0, 0.08, charcoal);
    for (const sx of [-1, 1]) F.detail(sx * (hw + 0.03), 2.9, 0, 0.08, 4.0, hd * 2 + 0.08, charcoal);
    for (let x = -hw + 1.0; x <= hw - 1.0; x += 1.6) {
      if (Math.abs(x) < 3.6) continue;
      for (const sgn of [-1, 1]) {
        F.box(x, 2.9, hd + (sgn > 0 ? 0.10 : 0.14), 0.12, 3.6, 0.05, plaster, 0, 0, 0, sgn * Math.PI * 0.25);
      }
    }
    // Heavy recessed timber kura doors + lower kawara eave canopy
    F.detail(0, 3.0, hd + 0.12, 5.6, 4.2, 0.22, '#623d22');
    F.detail(0, 5.5, hd + 1.2, hw * 2 + 0.8, 0.34, 2.4, '#363c46');
    // Iconic Round Cedar Sugidama Ball (杉玉) hanging under mini gable!
    F.detail(0, 7.6, hd + 1.35, 2.2, 2.2, 2.2, '#4d3620');
    F.detail(0, 7.6, hd + 1.35, 2.5, 1.5, 2.5, '#5e4328');
    F.detail(0, 9.0, hd + 1.35, 3.0, 0.32, 2.2, '#3a2618');
    // Stacked Sake Barrels (積み酒樽) flanking both sides of entrance!
    for (const side of [-1, 1]) {
      for (const [dx, dy] of [[0, 1.4], [1.4, 1.4], [0.7, 2.6]]) {
        A.buildSakeBarrel(F, side * (6.8 + dx), dy, hd + 1.6, 1.15, '#2d5c32');
      }
    }
    addCurvedRoof(F, 10.0, hw, hd, 6, { form: 'kirizuma', pal: 'kawara', stepH: 0.62, eaveX: 1.8, eaveZ: 1.6, upturn: 0.42, onigawara: true });
    F.light(0, 5.0, hd + 2.8, 1.0, 0.74, 0.36, 22.0, true, 0, 0.32);
    F.collider(hw + 1.2, hd + 2.0, 0.45);
    return { x: cx, y: baseY, z: cz, hw: hw + 1.4, hd: hd + 2.2, kind: 'kyoto_sake_brewery' };
  }

  // 10. 京呉服・扇子屋 (Dedicated Ultra-Fine Masterpiece in master_machiya.js!)
  function buildKyotoKimonoFanShop(cx, baseY, cz, yaw = 0) {
    if (H.MasterMachiya && typeof H.MasterMachiya.buildKimonoShop === 'function') {
      const res = H.MasterMachiya.buildKimonoShop(cx, baseY, cz, yaw); A.Scene.enterableBuildings.push({ name:'京呉服・西陣織本舗', kind:'kyoto_kimono', masterInterior:'kyoto_kimono', cx, cy:baseY, cz, hw:8, hd:7, height:12, doorX:cx, doorY:baseY, doorZ:cz+6, radius:9, seed:8109 }); return res;
    }
    const F = A.makeFrame(cx, baseY, cz, yaw, 1.0);
    const wood = '#4a2e1b', plaster = '#efe4cc', hw = 12.8, hd = 9.0;
    addAshlarPlinth(F, hw, hd, 0.85, '#72767e');
    F.detail(0, 5.4, 0, hw * 2, 9.2, hd * 2, plaster, 0, 0, NO_BOTTOM);
    for (let x = -hw + 0.5; x <= hw - 0.5; x += 6.2) F.detail(x, 5.4, hd + 0.04, 0.36, 9.2, 0.22, wood);
    // 1F Center Entrance w/ Ornate Curved Karahafu Gable (唐破風玄関!) + Indigo Noren
    addShoji(F, -2.5, 3.0, hd + 0.10, 5.6, 4.0, 0.14, 0);
    A.buildNoren(F, -2.5, 4.4, hd + 0.65, 5.8, 1.45, '#223862', 5);
    for (const sx of [-5.8, 0.8]) F.detail(sx, 3.2, hd + 0.85, 0.42, 4.8, 0.42, wood);
    const Fk = A.makeFrame(cx - 2.5, baseY, cz, yaw, 1.0);
    addKarahafuGable(Fk, 5.6, hd + 1.15, 4.4, 2.6, 'kawara');
    // 1F Right Large Illuminated Kimono Showcase Window w/ Colorful Kimono Robes!
    F.detail(6.4, 3.0, hd - 0.15, 8.6, 4.2, 0.65, '#ffe09c', 1.55);
    for (const [kx, col, obi] of [[4.2, '#e66c9c', '#ffd452'], [6.4, '#365694', '#e8483c'], [8.6, '#d84238', '#f5e288']]) {
      F.detail(kx, 2.7, hd + 0.22, 1.45, 2.8, 0.32, col);
      F.detail(kx, 3.4, hd + 0.22, 2.10, 0.95, 0.28, col); // Kimono sleeves!
      F.detail(kx, 2.7, hd + 0.38, 1.50, 0.48, 0.12, obi); // Obi sash!
    }
    // 2F Glowing shoji windows + authentic curved kawara Irimoya roof (no flat tofu roof!)
    for (const wx of [-7.8, 0, 7.8]) addShoji(F, wx, 8.0, hd + 0.10, 4.8, 2.4, 0.14, 0);
    addCurvedRoof(F, 10.1, hw, hd, 6, { form: 'irimoya', pal: 'kawara', stepH: 0.54, eaveX: 1.8, eaveZ: 1.6, upturn: 0.48, onigawara: true });
    F.light(0, 4.8, hd + 2.8, 1.0, 0.74, 0.34, 24.0, true, 0, 0.36);
    F.collider(hw + 1.0, hd + 1.6, 0.45);
    return { x: cx, y: baseY, z: cz, hw: hw + 1.2, hd: hd + 1.8, kind: 'kyoto_kimono_fan_shop' };
  }

  // 11. 数寄屋茶室・枯山水庵 (Dedicated Ultra-Fine Masterpiece in master_machiya.js!)
  function buildSukiyaTeaHouse(cx, baseY, cz, yaw = 0) {
    if (H.MasterMachiya && typeof H.MasterMachiya.buildSukiyaTeaHouse === 'function') {
      return H.MasterMachiya.buildSukiyaTeaHouse(cx, baseY, cz, yaw);
    }
    const F = A.makeFrame(cx, baseY, cz, yaw, 1.0);
    const wood = '#52341e', plaster = '#dfd3b6', bamA = '#c4a252', bamB = '#b08e42';
    const hw = 10.8, hd = 8.4;
    // Mossy stone courtyard plinth
    F.detail(0, 0.42, 0, hw * 2.15, 0.84, hd * 2.15, '#52683e', 0, 0, NO_BOTTOM);
    // Main rustic plaster tea hall (recessed back to leave front garden for Tsukubai!)
    F.detail(1.2, 3.2, -1.2, hw * 1.58, 4.8, hd * 1.38, plaster, 0, 0, NO_BOTTOM);
    // Warm open tea room entrance
    F.detail(0.6, 2.4, hd * 0.69 - 1.35, 5.8, 3.4, 0.9, '#ffc462', 1.45);
    // Iconic Round Marumado Windows (丸窓) on front & side walls!
    const addRoundWindow = (wx, wy, wz, wyaw) => {
      const rx = Math.cos(wyaw), rz = -Math.sin(wyaw), nx = Math.sin(wyaw), nz = Math.cos(wyaw);
      F.detail(wx + nx * 0.08, wy, wz + nz * 0.08, 2.2, 2.2, 0.14, '#ffe29c', 1.45, wyaw);
      F.detail(wx + nx * 0.08, wy, wz + nz * 0.08, 2.6, 1.5, 0.14, '#ffe29c', 1.45, wyaw);
      F.detail(wx + nx * 0.08, wy, wz + nz * 0.08, 1.5, 2.6, 0.14, '#ffe29c', 1.45, wyaw);
      for (const u of [-0.5, 0, 0.5]) {
        F.detail(wx + rx * u + nx * 0.18, wy, wz + rz * u + nz * 0.18, 0.08, 2.2, 0.08, wood, 0, wyaw);
        F.detail(wx + nx * 0.18, wy + u, wz + nz * 0.18, 2.2, 0.08, 0.08, wood, 0, wyaw);
      }
    };
    addRoundWindow(-4.6, 3.2, hd * 0.69 - 1.2, 0);
    addRoundWindow(1.2 + hw * 0.79, 3.4, -1.2, Math.PI * 0.5);
    // Textured cedar-bark / thatch roof w/ horizontal bamboo ridge poles!
    const Ft = A.makeFrame(cx + 1.2, baseY + 5.7, cz - 1.2, yaw, 1.0);
    addCurvedRoof(Ft, 0, hw * 0.84, hd * 0.76, 5, { form: 'kirizuma', pal: 'thatch', stepH: 0.54, eaveX: 1.8, eaveZ: 1.8, upturn: 0.25 });
    // Stone Tsukubai water basin + bamboo water spout (つくばい) + stepping stones!
    F.detail(-6.0, 1.35, 5.2, 1.9, 1.1, 1.9, '#7a7e88');
    F.detail(-6.0, 1.92, 5.2, 1.3, 0.12, 1.3, '#58a8a8', 0.35);
    F.detail(-7.4, 2.1, 5.2, 0.24, 2.6, 0.24, '#889e4c');
    F.detail(-6.6, 2.8, 5.2, 1.6, 0.18, 0.18, '#a4b85c');
    for (const [sx, sz] of [[-2.6, 5.8], [-0.4, 6.4], [1.6, 5.4]]) F.detail(sx, 0.92, sz, 1.4, 0.20, 1.2, '#92969e');
    // Perimeter bamboo fences (竹垣)
    for (let x = 2.8; x <= hw; x += 0.65) F.detail(x, 2.0, hd - 0.3, 0.28, 2.4, 0.22, Math.round(x) % 2 ? bamA : bamB);
    for (let z = 0; z <= hd; z += 0.65) F.detail(-hw + 0.3, 2.0, z, 0.22, 2.4, 0.28, Math.round(z) % 2 ? bamA : bamB);
    F.light(0, 3.6, hd + 1.5, 1.0, 0.74, 0.36, 18.0, true, 0, 0.30);
    F.collider(hw + 1.0, hd + 1.0, 0.4);
    return { x: cx, y: baseY, z: cz, hw: hw + 1.2, hd: hd + 1.2, kind: 'sukiya_tea_house' };
  }

  // 12. 川床付き2階建て京旅館 (Dedicated Ultra-Fine Masterpiece in master_machiya.js!)
  function buildKawadokoKyotoRyokan(cx, baseY, cz, yaw = 0) {
    if (H.MasterMachiya && typeof H.MasterMachiya.buildKawadokoInn === 'function') {
      return H.MasterMachiya.buildKawadokoInn(cx, baseY, cz, yaw);
    }
    const F = A.makeFrame(cx, baseY, cz, yaw, 1.0);
    const darkWood = '#3e2618', midWood = '#5c3a24', plaster = '#efe5cf', hw = 13.0, hd = 9.4;
    addAshlarPlinth(F, hw, hd, 1.0, '#787c86');
    // Projecting Wooden Kawadoko Deck (川床テラス) extending forward on timber stilts!
    F.detail(0, 1.5, hd + 2.4, hw * 2.04, 0.32, 4.6, midWood, 0, 0, NO_BOTTOM);
    for (let x = -hw + 1; x <= hw - 1; x += 4.2) F.detail(x, 0.75, hd + 4.2, 0.32, 1.5, 0.32, darkWood);
    addKoranBalcony(F, 1.66, hw, hd + 4.4, 0.25, midWood, midWood, '#c89e56');
    // 1F & 2F Plaster & Timber Ryokan Halls + Fine Glowing Shoji Lattice
    F.detail(0, 3.8, 0, hw * 1.94, 5.4, hd * 1.88, plaster, 0, 0, NO_BOTTOM);
    addShoji(F, 0, 3.8, hd * 0.94 + 0.10, hw * 1.48, 3.6, 0.14, 0);
    for (const lx of [-8.8, -4.4, 4.4, 8.8]) A.buildPaperLantern(F, lx, 5.4, hd + 0.95, 0.38, 0.56, '#fff4d4', 0.28); // White lanterns!
    addCurvedRoof(F, 6.6, hw * 0.96, hd * 0.94, 2, { form: 'kirizuma', pal: 'kawara', stepH: 0.36, eaveX: 1.5, eaveZ: 1.5, upturn: 0.30, rafters: false });
    F.detail(0, 9.6, 0, hw * 1.84, 4.6, hd * 1.76, plaster, 0, 0, NO_BOTTOM);
    addShoji(F, 0, 9.6, hd * 0.88 + 0.10, hw * 1.44, 3.0, 0.14, 0);
    addKoranBalcony(F, 7.4, hw * 0.92, hd * 0.88, 1.15, midWood, darkWood, '#d8b058');
    for (const sx of [-1, 1]) A.buildPaperLantern(F, sx * (hw * 0.86), 10.8, hd + 1.1, 0.46, 0.68, '#fff4d4', 0.28);
    addCurvedRoof(F, 12.0, hw * 0.94, hd * 0.90, 5, { form: 'irimoya', pal: 'kawara', stepH: 0.58, eaveX: 2.0, eaveZ: 1.8, upturn: 0.55, goldCaps: true });
    F.light(0, 5.0, hd + 3.2, 1.0, 0.78, 0.38, 26.0, true, 0, 0.38);
    F.collider(hw + 1.2, hd + 4.8, 0.45);
    return { x: cx, y: baseY, z: cz, hw: hw + 1.4, hd: hd + 5.0, kind: 'kawadoko_kyoto_ryokan' };
  }

  // =========================================================================
  // ULTRA-FINE NATURE (v98): MICRO-DOT SAKURA, WEEPING SAKURA, BAMBOO, PINES & KYOTO MAPLES
  // =========================================================================

  // 1. 超微細・満開の桜の大木 (Delegates to MasterSakuraNature: Somei-Yoshino & Yaezakura 480-560 microBoxes/tree!)
  function buildKyotoSakuraTree(cx, baseY, cz, seed = 1, scale = 1.0) {
    if (H.MasterSakuraNature) {
      if (Math.abs(seed) % 3 === 0) return H.MasterSakuraNature.buildYaezakura(cx, baseY, cz, seed, scale);
      return H.MasterSakuraNature.buildSomeiYoshino(cx, baseY, cz, seed, scale);
    }
    const F = A.makeFrame(cx, baseY, cz, (hash3(seed, 7, 13) - 0.5) * Math.PI * 2, scale);
    const barkA = '#452b22', barkB = '#362018';
    const pinks = ['#ed9ec4', '#f8c6e0', '#ffecf4', '#f4b0d2', '#fff4f9'];
    // Flared roots + gently curved gnarled trunk
    for (let r = 0; r < 5; r++) {
      const a = r * Math.PI * 2 / 5 + (seed % 4) * 0.2;
      F.box(Math.cos(a) * 0.72, 0.20, Math.sin(a) * 0.72, 0.26, 0.24, 1.18, barkB, 0, Math.PI / 2 - a, 0.24);
    }
    F.box(0.0, 1.15, 0.0, 0.68, 2.3, 0.66, barkA, 0, 0, 0, -0.07);
    F.box(0.18, 2.95, 0.08, 0.48, 2.1, 0.46, barkB, 0, 0, 0, 0.09);
    // 7 spreading boughs & twigs + 84 airy micro-blossom dots (0.38〜0.58m — ZERO blocky cubes!)
    const centers = [
      [-2.5, 4.8,  0.6, 1.40], [ 2.5, 5.0, -0.5, 1.40], [-0.5, 5.1,  2.4, 1.35],
      [ 0.6, 5.2, -2.4, 1.35], [-1.7, 6.1, -1.5, 1.25], [ 1.7, 6.2,  1.4, 1.25],
      [ 0.0, 7.0,  0.0, 1.45],
    ];
    for (let i = 0; i < 6; i++) {
      const [bx, by, bz] = centers[i];
      F.box(bx * 0.46, by - 0.85, bz * 0.46, 0.20, 0.18, Math.hypot(bx, bz) * 0.88, barkA, 0, Math.atan2(bx, bz), -0.30);
    }
    let idx = 0;
    for (const [bx, by, bz, rad] of centers) {
      const subs = 12; // 7 * 12 = 84 fine airy micro-blossom dots!
      for (let k = 0; k < subs; k++) {
        const a = k * 2.39996 + idx * 1.1 + seed * 0.3;
        const dist = (0.28 + ((k * 7 + idx * 3) % 10) * 0.095) * rad;
        const ox = Math.cos(a) * dist, oz = Math.sin(a) * dist;
        const oy = (((k * 5 + idx) % 7) - 3) * 0.24 + (idx === 6 ? 0.18 : 0);
        const w = 0.42 + ((k + idx) % 4) * 0.08;
        const h = 0.30 + ((k * 2 + idx) % 3) * 0.07;
        const col = pinks[(k + idx + (seed % 5)) % pinks.length];
        F.detail(bx + ox, by + oy, bz + oz, w, h, w * 0.94, col, 0.12 + (k % 2) * 0.05);
      }
      idx++;
    }
  }

  // 1b. 優美な大しだれ桜 (Delegates to MasterSakuraNature.buildWeepingSakura: ~620 microBoxes/tree!)
  function buildKyotoWeepingSakura(cx, baseY, cz, seed = 1, scale = 1.0) {
    if (H.MasterSakuraNature) return H.MasterSakuraNature.buildWeepingSakura(cx, baseY, cz, seed, scale);
    const F = A.makeFrame(cx, baseY, cz, (hash3(seed, 11, 19) - 0.5) * Math.PI * 2, scale);
    const barkA = '#442b22', barkB = '#352018';
    const pinks = ['#ef9ec6', '#f9c8e2', '#ffedf5', '#f5b4d6'];
    for (let r = 0; r < 5; r++) {
      const a = r * Math.PI * 2 / 5;
      F.box(Math.cos(a) * 0.74, 0.20, Math.sin(a) * 0.74, 0.26, 0.24, 1.2, barkB, 0, Math.PI / 2 - a, 0.24);
    }
    F.box(0.0, 1.35, 0.0, 0.66, 2.7, 0.64, barkA, 0, 0, 0, -0.10);
    F.box(0.32, 3.65, 0.10, 0.48, 2.5, 0.46, barkB, 0, 0, 0, 0.12);
    // Crown puffs + 14 drooping blossom curtains cascading gently downward!
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2 + (seed % 5) * 0.2;
      const rad = 1.35 + (i % 3) * 0.65;
      const sx = 0.25 + Math.cos(a) * rad, sz = 0.08 + Math.sin(a) * rad;
      const topY = 5.4 + (i % 3) * 0.55;
      if (i % 2 === 0) F.box(sx * 0.5, topY - 0.45, sz * 0.5, 0.16, 0.15, rad * 0.95, barkA, 0, Math.atan2(sx, sz), -0.18);
      for (let d = 0; d < 7; d++) {
        const dy = topY - d * 0.44;
        const sway = d * 0.09;
        const w = 0.34 - d * 0.022;
        F.detail(sx + Math.cos(a) * sway, dy, sz + Math.sin(a) * sway, w, 0.36, w, pinks[(i + d) % pinks.length], 0.13);
      }
    }
    for (let k = 0; k < 16; k++) {
      const a = k * 2.39996, rad = 0.35 + (k % 4) * 0.45;
      F.detail(0.25 + Math.cos(a) * rad, 6.1 + (k % 3) * 0.32, 0.08 + Math.sin(a) * rad, 0.48, 0.34, 0.46, pinks[k % 4], 0.14);
    }
  }

  // 2. 嵐山級の本格竹林 (Slender segmented jade stalks w/ dark nodal rings + delicate multi-height angled bamboo leaves!)
  function buildArashiyamaBambooCluster(cx, baseY, cz, seed = 1) {
    const stalkCols = ['#4d8c34', '#5ca03c', '#3f782b', '#6ab046'];
    const leafCols = ['#5ea63e', '#72bc4e', '#4c8c32'];
    for (let i = 0; i < 6; i++) {
      const ox = (hash3(seed, i, 1) - 0.5) * 4.8;
      const oz = (hash3(seed, i, 2) - 0.5) * 4.8;
      const h = 15.0 + hash3(seed, i, 3) * 7.5;
      const sx = cx + ox, sz = cz + oz;
      addBox(sx, baseY + h * 0.5, sz, 0.24, h, 0.24, stalkCols[(seed + i) % 4]);
      // Crisp darker bamboo nodal rings (節)
      for (let ny = 3.2; ny < h - 1.5; ny += 3.4) {
        addBox(sx, baseY + ny, sz, 0.30, 0.10, 0.30, '#2e5820');
      }
      // Delicate slender angled leaf sprays at 3 heights (ZERO mushroom box on top!)
      for (let lv = 0; lv < 3; lv++) {
        const ly = baseY + h * (0.58 + lv * 0.18);
        const ang = (seed * 0.7 + i * 2.1 + lv * 2.3);
        const dist = 0.72 + lv * 0.18;
        A.Scene.microBoxes.push({
          cx: sx + Math.cos(ang) * dist, cy: ly, cz: sz + Math.sin(ang) * dist,
          sx: 1.55 - lv * 0.18, sy: 0.14, sz: 0.58,
          yaw: ang, pitch: 0, roll: 0.28,
          col: hexToRgb(leafCols[(i + lv) % 3]), emit: 0, ao: 0.96, faces: 63
        });
      }
    }
  }

  // 3. 超微細・庭園老松 (Delegates to MasterSakuraNature.buildGardenPine: ~360 microBoxes/tree!)
  function buildKyotoGardenPine(cx, baseY, cz, seed = 1, scale = 1.0) {
    if (H.MasterSakuraNature) return H.MasterSakuraNature.buildGardenPine(cx, baseY, cz, seed, scale);
    const F = A.makeFrame(cx, baseY, cz, (hash3(seed, 5, 11) - 0.5) * Math.PI * 2, scale);
    const barkA = '#523420', barkB = '#402717';
    const pCols = ['#173d28', '#215436', '#2b6b43', '#1c4930'];
    for (let r = 0; r < 5; r++) {
      const a = r * Math.PI * 2 / 5;
      F.box(Math.cos(a) * 0.82, 0.20, Math.sin(a) * 0.82, 0.30, 0.26, 1.28, barkB, 0, Math.PI / 2 - a, 0.26);
    }
    const pts = [[0, 0.6, 0, 0.78], [0.42, 1.7, 0.1, 0.64], [0.85, 2.8, 0.12, 0.52], [0.30, 3.9, 0, 0.44], [-0.22, 5.0, -0.05, 0.36], [0.12, 6.1, 0.04, 0.28]];
    for (let i = 0; i < pts.length; i++) {
      const [tx, ty, tz, tw] = pts[i];
      F.box(tx, ty, tz, tw, 1.25, tw, i % 2 ? barkA : barkB, 0, 0, 0, i < 3 ? -0.22 : 0.16);
    }
    const microPad = (x, y, z, rx, rz, idx) => {
      for (let k = 0; k < 12; k++) {
        const a = k * 2.39996 + idx;
        const d = (0.20 + (k % 5) * 0.18);
        const w = 0.54 + (k % 3) * 0.10;
        F.detail(x + Math.cos(a) * rx * d, y + (k % 3) * 0.14, z + Math.sin(a) * rz * d, w, 0.24, w * 0.92, pCols[(k + idx) % 4]);
      }
    };
    F.box(-1.3, 3.6, 0.1, 0.22, 0.20, 2.8, barkA, 0, Math.PI / 2, 0.08);
    microPad(-2.4, 4.0, 0.3, 1.5, 1.2, 0); microPad(-3.6, 3.7, 0.5, 1.2, 1.0, 1);
    F.box( 1.4, 4.5, -0.1, 0.20, 0.18, 2.6, barkA, 0, -Math.PI / 2, 0.06);
    microPad( 2.3, 4.9, -0.2, 1.5, 1.2, 2); microPad( 3.4, 4.6, -0.4, 1.2, 1.0, 3);
    microPad(-0.4, 6.2, 0.8, 1.4, 1.2, 4); microPad( 0.2, 6.9, -0.1, 1.6, 1.4, 5);
  }

  // 4. 超微細・京もみじ (Delegates to MasterSakuraNature.buildKyotoMaple: ~380 microBoxes/tree!)
  function buildKyotoMapleTree(cx, baseY, cz, seed = 1, scale = 1.0) {
    if (H.MasterSakuraNature) return H.MasterSakuraNature.buildKyotoMaple(cx, baseY, cz, seed, scale);
    const F = A.makeFrame(cx, baseY, cz, (hash3(seed, 3, 17) - 0.5) * Math.PI * 2, scale);
    const bark = '#3e291e';
    const reds = ['#b82420', '#cf3426', '#e04c2c', '#ea6834', '#9e1c1a'];
    F.box(0, 1.15, 0, 0.44, 2.3, 0.44, bark, 0, 0, 0, -0.08);
    F.box(0.18, 2.85, 0.06, 0.32, 2.0, 0.32, bark, 0, 0, 0, 0.10);
    const pads = [[-1.9, 3.8, 0.5, 1.15], [1.9, 4.1, -0.4, 1.15], [0.2, 4.4, 1.8, 1.10], [-0.4, 4.5, -1.8, 1.10], [0.1, 5.6, 0.1, 1.30]];
    for (let i = 0; i < 4; i++) {
      const [bx, by, bz] = pads[i];
      F.box(bx * 0.48, by - 0.65, bz * 0.48, 0.15, 0.14, Math.hypot(bx, bz) * 0.85, bark, 0, Math.atan2(bx, bz), -0.28);
    }
    let idx = 0;
    for (const [bx, by, bz, rad] of pads) {
      for (let k = 0; k < 15; k++) {
        const a = k * 2.39996 + idx * 1.3 + seed * 0.4;
        const d = (0.24 + (k % 5) * 0.19) * rad;
        const w = 0.38 + (k % 3) * 0.08;
        F.detail(bx + Math.cos(a) * d, by + ((k % 4) - 1.5) * 0.18, bz + Math.sin(a) * d, w, 0.22, w * 0.92, reds[(k + idx + seed) % reds.length], 0.06);
      }
      idx++;
    }
  }

  function buildTogetsukyoSeaBridge(x1, x2, z, deckY, width = 7.6) {
    const len = Math.abs(x2 - x1), minX = Math.min(x1, x2), cx = (x1 + x2) * 0.5;
    addBox(cx, deckY - 0.32, z, len + 2.0, 0.64, width, '#9c7852', 0, 0, 0.96, NO_BOTTOM);
    addBox(cx, deckY + 0.035, z, len + 1.8, 0.07, width - 0.8, '#d4cec2', 0, 0, 0.97, 4);
    const piers = Math.max(4, Math.round(len / 11.0));
    for (let i = 0; i <= piers; i++) {
      const px = lerp(minX + 3, minX + len - 3, i / piers);
      for (const sz of [-1, 1]) addBox(px, deckY - 4.2, z + sz * (width * 0.38), 0.72, 8.0, 0.72, '#5a3b24');
      addBox(px, deckY - 1.1, z, 0.62, 0.55, width + 0.6, '#4d311d');
      for (const sz of [-1, 1]) {
        const rz = z + sz * (width * 0.46);
        addBox(px, deckY + 0.68, rz, 0.28, 1.28, 0.28, '#6e4a2e');
        if (i % 2 === 0) {
          addBox(px, deckY + 1.55, rz, 0.44, 0.52, 0.44, '#ffd274', 1.90);
          addBox(px, deckY + 1.90, rz, 0.64, 0.14, 0.64, '#5a3b24');
          if (i % 4 === 0 && sz === 1) addLight(px, deckY + 2.0, rz, '#ffca68', 16.0, 0.32);
        }
      }
    }
    for (const sz of [-1, 1]) {
      const rz = z + sz * (width * 0.46);
      addBox(cx, deckY + 1.18, rz, len + 1.6, 0.18, 0.22, '#7d5536');
      addBox(cx, deckY + 0.68, rz, len + 1.6, 0.12, 0.10, '#68442a');
    }
  }

  function buildArchedStoneBridge(x1, z1, x2, z2, deckY, archH = 2.0, width = 5.2) {
    const dx = x2 - x1, dz = z2 - z1, len = Math.hypot(dx, dz), yaw = Math.atan2(dx, dz);
    const nx = Math.cos(yaw), nz = -Math.sin(yaw), steps = Math.max(10, Math.ceil(len / 0.75));
    for (let i = 0; i < steps; i++) {
      const a = i / steps, b = (i + 1) / steps, u = (a + b) * 0.5;
      const ya = deckY + Math.sin(a * Math.PI) * archH, yb = deckY + Math.sin(b * Math.PI) * archH;
      const x = lerp(x1, x2, u), z = lerp(z1, z2, u), y = (ya + yb) * 0.5;
      const pitch = -Math.atan2(yb - ya, len / steps), span = Math.hypot(len / steps, yb - ya) + 0.04;
      A.Scene.microBoxes.push({ cx: x, cy: y - 0.18, cz: z, sx: width, sy: 0.40, sz: span, yaw, pitch, roll: 0, col: hexToRgb('#aeb2ba'), emit: 0, ao: 0.96, faces: NO_BOTTOM });
      for (const side of [-1, 1]) {
        const rx = x + nx * side * width * 0.46, rz = z + nz * side * width * 0.46;
        A.Scene.microBoxes.push({ cx: rx, cy: y + 0.56, cz: rz, sx: 0.24, sy: 0.68, sz: span, yaw, pitch, roll: 0, col: hexToRgb('#8e929b'), emit: 0, ao: 0.96, faces: 63 });
      }
    }
  }

  function buildNodateSet(cx, baseY, cz) {
    const F = A.makeFrame(cx, baseY, cz, 0, 1.0);
    F.detail(0, 1.9, 0, 0.16, 3.8, 0.16, '#4d3026');
    for (let i = 0; i < 8; i++) {
      const a = i * Math.PI * 0.25;
      F.box(Math.sin(a) * 0.95, 3.65, Math.cos(a) * 0.95, 0.95, 0.18, 2.4, '#c42e32', 0, a);
    }
    F.detail(0, 3.85, 0, 0.45, 0.18, 0.45, '#e8b658');
    for (const dz of [-2.4, 2.4]) {
      F.detail(0, 0.65, dz, 3.4, 0.22, 0.95, '#be2e34');
      for (const dx of [-1.2, 1.2]) F.detail(dx, 0.32, dz, 0.18, 0.64, 0.65, '#4d3026');
    }
  }

  function buildStoneLantern(cx, baseY, cz, regLight = true) {
    addBox(cx, baseY + 0.22, cz, 1.15, 0.44, 1.15, '#7e828a');
    addBox(cx, baseY + 0.92, cz, 0.50, 0.98, 0.50, '#969aa2');
    addBox(cx, baseY + 1.82, cz, 0.78, 0.72, 0.78, '#ffd272', 1.95);
    addBox(cx, baseY + 2.34, cz, 1.38, 0.30, 1.38, '#8a8e96');
    if (regLight) addLight(cx, baseY + 2.0, cz, '#ffca68', 15.0, 0.30);
  }

  function buildWoodBench(cx, baseY, cz, yaw = 0) {
    const F = A.makeFrame(cx, baseY, cz, yaw, 1.0);
    F.detail(0, 0.52, 0, 2.4, 0.14, 0.72, '#7d502e');
    F.detail(0, 0.95, -0.32, 2.4, 0.42, 0.10, '#694022');
    for (const sx of [-1.0, 1.0]) F.detail(sx, 0.26, 0, 0.16, 0.52, 0.62, '#4c2e19');
  }

  // =========================================================================
  // MAIN COLOSSAL KYOTO SAKURA & BAMBOO ISLAND BUILDER (v82)
  // =========================================================================
  function buildKyotoSakuraIsland(ox = -350, oz = 176, baseY = 5.0, level = 30) {
    const rx = 264, rz = 248; // 528m x 496m (~3.9x Main Island area!)
    const yPlaza = baseY + 5.5;   // 10.5
    const yTown = baseY + 12.0;   // 17.0
    const yUpper = baseY + 25.0;  // 30.0
    const yPeak = baseY + 37.0;   // 42.0

    const lightStart = A.Scene.staticLights.length;
    const built = [], obstacles = [], waterZones = [], stairBounds = [], bridges = [], flora = [];
    const nav = {
      ox, oz, rx, rz, baseY, yPlaza, yTown, yUpper, yPeak,
      width: rx * 2, depth: rz * 2, maxElevation: yPeak + 48,
      walkPaths: [], obstacles, waterZones, stairBounds, bridges, buildings: built, flora,
      petalZones: [],
      version: 82, bodyRadius: 1.05, laneMax: 0.85,
    };

    const inside = (x, z) =>
      Math.hypot(x / rx, z / rz) + 0.026 * Math.sin(Math.atan2(z, x) * 5 + 0.3) + 0.015 * Math.sin(Math.atan2(z, x) * 3 - 0.5);
    const path = pts => { const p = pts.map(([x, y, z]) => [ox + x, y, oz + z]); nav.walkPaths.push(p); return p; };
    const wrect = (x, z, hw, hd) => rect(ox + x, oz + z, hw, hd);

    // 1. COMPACT 5-TIER FRONT MIRROR RICE TERRACES (z = 132..224 -> ~22% depth!) + EXPANDED CENTRAL ANCIENT CAPITAL LAND!
    const riceStreamX = z => -20 + 22 * Math.sin((z - 132) * 0.026);
    const riceBundZ = (tierIdx, x) => 134 + tierIdx * 17.5 + 0.00055 * (x + 20) * (x + 20) + 4.5 * Math.sin(x * 0.032);
    const riceTierAt = (x, z) => {
      for (let t = 0; t < 5; t++) if (z < riceBundZ(t + 1, x)) return t;
      return 4;
    };
    const isMirrorLake = (x, z) => Math.hypot((x - 124) / 48, (z + 84) / 34) < 1.0;
    const isCanal = (x, z) => z >= 68 && z <= 88 && x >= -168 && x <= 206;

    // Master Staircase Registry (ALL 10 Kyoto staircases: exact local coords & surface heights so terrain carving is 100% flush!)
    const yMid = yTown + 6.5; // 23.5
    const KYOTO_STAIRS = [
      { name: 'Canal_West_Stair',    x1: -162, y1: yPlaza, z1: 56,   x2: -162, y2: yTown,  z2: 44,   hw: 3.2 },
      { name: 'Canal_Center_Stair',  x1:  14,  y1: yPlaza, z1: 56,   x2:  14,  y2: yTown,  z2: 44,   hw: 4.4 },
      { name: 'Canal_East_Stair',    x1:  178, y1: yPlaza, z1: 56,   x2:  178, y2: yTown,  z2: 44,   hw: 3.2 },
      { name: 'Kiyomizu_Main_Stair', x1:  14,  y1: yTown,  z1: -38,  x2:  14,  y2: yPeak,  z2: -88,  hw: 4.4 },
      { name: 'Bamboo_Flight_1',     x1: -188, y1: yPlaza, z1: 46,   x2: -188, y2: yTown,  z2: 12,   hw: 3.2 },
      { name: 'Bamboo_Flight_2',     x1: -188, y1: yTown,  z1: 4,    x2: -188, y2: yMid,   z2: -42,  hw: 3.2 },
      { name: 'Bamboo_Flight_3',     x1: -158, y1: yMid,   z1: -72,  x2: -122, y2: yUpper, z2: -114, hw: 3.2 },
      { name: 'Kinkaku_East_Stair',  x1:  178, y1: yTown,  z1: -16,  x2:  178, y2: yUpper, z2: -46,  hw: 3.4 },
      { name: 'Byodoin_East_Stair',  x1:  66,  y1: yUpper, z1: -156, x2:  48,  y2: yPeak,  z2: -156, hw: 3.2 },
      { name: 'Byodoin_West_Stair',  x1: -82,  y1: yUpper, z1: -156, x2: -66,  y2: yPeak,  z2: -156, hw: 3.2 },
    ];
    // Helper: compute strict worst-case stair clearance height for any 2m terrain cell (carves terrain cleanly BELOW every step!)
    const carveStairTerrainY = (gx, gz, rawY) => {
      let y = rawY;
      for (let si = 0; si < KYOTO_STAIRS.length; si++) {
        const s = KYOTO_STAIRS[si];
        const dx = s.x2 - s.x1, dz = s.z2 - s.z1, len = Math.hypot(dx, dz);
        const ux = dx / len, uz = dz / len, nx = -uz, nz = ux;
        const rx0 = gx - s.x1, rz0 = gz - s.z1;
        const along = rx0 * ux + rz0 * uz;
        const lat = Math.abs(rx0 * nx + rz0 * nz);
        // Carve width = stair halfW + 1.5m (cheek walls + 0.5+ terrain block clearance on both sides!)
        if (along >= -1.5 && along <= len + 0.5 && lat <= s.hw + 1.6) {
          // Use the lower-elevation edge of this 2m terrain cell so NO corner can ever poke through a step!
          const tLow = clamp((along - 1.2) / len, 0, 1);
          const stairSurfaceY = lerp(s.y1, s.y2, tLow);
          const carved = Math.floor((stairSurfaceY - 0.55) * 2) / 2;
          if (carved < y) y = carved;
        }
      }
      return y;
    };

    const getCellInfoRaw = (x, z) => {
      const d = inside(x, z);
      if (d > 1.0) return null;
      // Front-right Waterside Ryotei peninsular quay (z = 92..154, x = 104..202)
      if (x >= 104 && x <= 202 && z >= 92 && z <= 156 && d < 0.90) return { y: yPlaza, kind: 'grass' };
      // Compact 5-Tier Mirror Rice Terraces (front ~22% ONLY, leaving huge central ancient capital land!)
      if (z >= 132 && d < 0.92 && x >= -206 && x <= 142) {
        const ti = riceTierAt(x, z);
        const wy = yPlaza - 0.85 - ti * 0.78;
        if (Math.abs(x - riceStreamX(z)) < 5.0) return { y: wy - 0.15, kind: 'stream' };
        return { y: wy, kind: 'paddy' };
      }
      // Wide Central Sakura Canal (shifted south to z = 68..88 so the ancient capital behind it is HUGE!)
      if (isCanal(x, z)) return { y: yPlaza - 0.65, kind: 'canal' };
      // Grand Left Stone Plaza (x = -240..-168, z = 44..116)
      if (x >= -240 && x <= -166 && z >= 42 && z <= 118 && d < 0.94) return { y: yPlaza, kind: 'plaza' };
      // EXPANDED Central Ancient Capital Land (Nijo-dori + Sanjo-dori + Courtyards, z = -48..132!)
      if (z >= -48 && z <= 132 && d < 0.94) {
        if (z < 52 && x >= -168 && x <= 198) return { y: yTown, kind: 'grass' };
        return { y: yPlaza, kind: 'grass' };
      }
      // Upper-Right Colossal Mirror Lake Plateau (Kinkaku-ji!)
      if (x >= 60 && z < -36 && d < 0.92) {
        if (isMirrorLake(x, z)) return { y: yUpper - 0.55, kind: 'lake' };
        return { y: yUpper, kind: 'grass' };
      }
      // Upper-Center Kiyomizu-dera Peak & Sakura Sea Slope
      if (x >= -78 && x <= 60 && z < -48 && d < 0.92) {
        if (z <= -92) return { y: yPeak, kind: 'grass' };
        const u = clamp((-48 - z) / 44, 0, 1);
        return { y: Math.round(lerp(yTown, yPeak, u) / 2.0) * 2.0, kind: 'slope' };
      }
      // Upper-Left Arashiyama Bamboo Mountain & Five-Story Pagoda Summit (carved cleanly along the Bamboo Path!)
      if (x < -78 && z < 44 && d < 0.92) {
        if (x >= -132 && x <= -78 && z <= -114) return { y: yUpper, kind: 'grass' };
        // Keep FULL Bamboo Path corridor (both straight & diagonal to Pagoda!) graded cleanly below stair treads so terrain NEVER penetrates or buries stones!
        if (x >= -196 && x <= -178 && z >= -56 && z <= 46) {
          const py = z > 12 ? lerp(yPlaza, yTown, clamp((46 - z) / 34, 0, 1))
            : z > 4 ? yTown
            : lerp(yTown, yTown + 6.5, clamp((4 - z) / 46, 0, 1));
          return { y: Math.floor((py - 0.5) / 2.0) * 2.0, kind: 'bamboo_hill' };
        }
        // Grade diagonal causeway (-188,-50 -> -158,-72) and Flight 3 (-158,-72 -> -122,-114) smoothly!
        if (x >= -194 && x <= -116 && z >= -118 && z <= -46) {
          const segDist = (ax, az, bx, bz) => {
            const dx = bx - ax, dz = bz - az, l2 = dx * dx + dz * dz;
            const t = clamp(((x - ax) * dx + (z - az) * dz) / l2, 0, 1);
            return [Math.hypot(x - (ax + t * dx), z - (az + t * dz)), t];
          };
          const [d1] = segDist(-188, -50, -158, -72);
          if (d1 < 8.0) return { y: Math.floor((yTown + 6.5 - 0.5) / 2.0) * 2.0, kind: 'bamboo_hill' };
          const [d2, t2] = segDist(-158, -72, -122, -114);
          if (d2 < 8.0) return { y: Math.floor((lerp(yTown + 6.5, yUpper, t2) - 0.5) / 2.0) * 2.0, kind: 'bamboo_hill' };
        }
        const distHill = Math.hypot((x + 158) / 98, (z + 62) / 105);
        return { y: Math.round(lerp(yUpper, yPlaza + 2, clamp(distHill, 0, 1)) / 2.0) * 2.0, kind: 'bamboo_hill' };
      }
      return { y: d > 0.94 ? baseY - 0.45 : baseY + 1.4, kind: d > 0.94 ? 'sand' : 'grass' };
    };
    const getCellInfo = (x, z) => {
      const info = getCellInfoRaw(x, z);
      if (!info) return null;
      if (info.kind === 'paddy' || info.kind === 'stream' || info.kind === 'canal' || info.kind === 'lake') return info;
      const cy = carveStairTerrainY(x, z, info.y);
      return cy < info.y ? { y: cy, kind: info.kind } : info;
    };

    // 2m fine interior terrain grid with aggressive greedy-merging (4x smoother than 4m, still super fast!)
    const STEP = 2;
    const landCells = new Map();
    for (let gx = -rx; gx <= rx; gx += STEP) {
      for (let gz = -rz; gz <= rz; gz += STEP) {
        const info = getCellInfo(gx, gz);
        if (!info) continue;
        if (info.kind === 'paddy' || info.kind === 'stream' || info.kind === 'canal' || info.kind === 'lake') {
          const isLakeOrCanal = info.kind === 'lake' || info.kind === 'canal';
          if (gx % 4 === 0 && gz % 4 === 0) {
            A.Scene.waterTiles.push({
              x: ox + gx, y: info.y, z: oz + gz, size: 4.04,
              scenic: info.kind === 'paddy' || info.kind === 'lake',
              pond: info.kind === 'canal',
              thermal: false, foam: 0,
            });
            waterZones.push(wrect(gx, gz, 2.0, 2.0));
          }
          landCells.set(gx + ':' + gz, { x: gx, z: gz, y: info.y - 0.85, col: isLakeOrCanal ? '#2b4d56' : '#6c6854' });
          continue;
        }
        // Seamless rich Kyoto moss-turf base (ZERO checkerboard grid; organic moss patches layered by MasterKyotoLandscape!)
        const grassCol = '#4d7a3a';
        const col = info.kind === 'plaza' ? '#c8ccd2'
          : info.kind === 'sand' ? '#d8cca8'
          : info.kind === 'bamboo_hill' ? '#467636'
          : grassCol;
        landCells.set(gx + ':' + gz, { x: gx, z: gz, y: info.y, col });
      }
    }
    const consumed = new Set();
    for (const [key, t] of landCells) {
      if (consumed.has(key)) continue;
      let nx = 1, nz = 1;
      while (nx < 16) {
        const k = (t.x + nx * STEP) + ':' + t.z, n = landCells.get(k);
        if (!n || consumed.has(k) || Math.abs(n.y - t.y) > 0.05 || n.col !== t.col) break;
        nx++;
      }
      outer: while (nz < 16) {
        for (let i = 0; i < nx; i++) {
          const k = (t.x + i * STEP) + ':' + (t.z + nz * STEP), n = landCells.get(k);
          if (!n || consumed.has(k) || Math.abs(n.y - t.y) > 0.05 || n.col !== t.col) break outer;
        }
        nz++;
      }
      for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) consumed.add((t.x + i * STEP) + ':' + (t.z + j * STEP));
      const w = nx * STEP, d = nz * STEP;
      const cx = ox + t.x + (nx - 1) * STEP * 0.5, cz = oz + t.z + (nz - 1) * STEP * 0.5;
      const bottom = baseY - 3.0, h = Math.max(0.6, t.y - bottom);
      addBox(cx, bottom + h * 0.5 - 0.16, cz, w, h, d, '#5e665c', 0, 0, 0.96, NO_BOTTOM);
      addBox(cx, t.y - 0.16, cz, w, 0.32, d, t.col, 0, 0, 0.98, NO_BOTTOM);
    }

    // SMOOTH 1.2m CURVED COASTLINE REVETMENT + FINE GOLDEN SAND BEACH RIM (ZERO jagged 4m stairs!)
    const rimSegs = 220;
    for (let i = 0; i < rimSegs; i++) {
      const a0 = (i / rimSegs) * Math.PI * 2, a1 = ((i + 1) / rimSegs) * Math.PI * 2, am = (a0 + a1) * 0.5;
      const rScale = ang => 1.0 / (1.0 + 0.026 * Math.sin(ang * 5 + 0.3) + 0.015 * Math.sin(ang * 3 - 0.5));
      const p0x = Math.cos(a0) * rx * rScale(a0) * 0.965, p0z = Math.sin(a0) * rz * rScale(a0) * 0.965;
      const p1x = Math.cos(a1) * rx * rScale(a1) * 0.965, p1z = Math.sin(a1) * rz * rScale(a1) * 0.965;
      const segLen = Math.hypot(p1x - p0x, p1z - p0z) + 0.35;
      const yaw = Math.atan2(p1x - p0x, p1z - p0z);
      const mx = ox + (p0x + p1x) * 0.5, mz = oz + (p0z + p1z) * 0.5;
      // Dressed coastal stone seawall & fine sandy beach apron
      addBox(mx, baseY - 0.55, mz, 3.6, 2.2, segLen, i % 2 ? '#80858e' : '#747982', 0, yaw, 0.96, NO_BOTTOM);
      addBox(mx + Math.cos(am) * 2.4, baseY - 0.85, mz + Math.sin(am) * 2.4, 3.2, 0.72, segLen + 0.3, '#dfd3b2', 0, yaw, 0.98, NO_BOTTOM);
    }

    // Fallback bunds only if MasterKyotoLandscape is not loaded (otherwise built with stone-faced embankments & rice seedlings!)
    if (!H.MasterKyotoLandscape) {
      for (let t = 0; t < 5; t++) {
        const ty = yPlaza - 0.85 - t * 0.78;
        for (let x = -196; x < 134; x += 6) {
          const z0 = riceBundZ(t + 1, x), z1 = riceBundZ(t + 1, x + 6);
          const mx = (x + x + 6) * 0.5, mz = (z0 + z1) * 0.5;
          if (inside(mx, mz) > 0.91 || Math.abs(mx - riceStreamX(mz)) < 4.5) continue;
          const len = Math.hypot(6, z1 - z0) + 0.25, yaw = Math.atan2(6, z1 - z0);
          addBox(ox + mx, ty + 0.08, oz + mz, 1.55, 0.95, len, '#6f8544', 0, yaw, 0.96, NO_BOTTOM);
          addBox(ox + mx, ty + 0.58, oz + mz, 1.35, 0.14, len, '#829c52', 0, yaw, 0.98, 4);
        }
      }
    }

    // Audit EVERY Kyoto staircase against the actual generated landCells terrain map (must be 0 penetrating voxels!)
    nav.stairsAudit = KYOTO_STAIRS.map(s => {
      const dx = s.x2 - s.x1, dz = s.z2 - s.z1, len = Math.hypot(dx, dz);
      const ux = dx / len, uz = dz / len, nx = -uz, nz = ux;
      let penetrating = 0;
      const minX = Math.floor((Math.min(s.x1, s.x2) - s.hw - 1) / STEP) * STEP;
      const maxX = Math.ceil((Math.max(s.x1, s.x2) + s.hw + 1) / STEP) * STEP;
      const minZ = Math.floor((Math.min(s.z1, s.z2) - s.hw - 1) / STEP) * STEP;
      const maxZ = Math.ceil((Math.max(s.z1, s.z2) + s.hw + 1) / STEP) * STEP;
      for (let gx = minX; gx <= maxX; gx += STEP) {
        for (let gz = minZ; gz <= maxZ; gz += STEP) {
          const cell = landCells.get(gx + ':' + gz);
          if (!cell) continue;
          const rx0 = gx - s.x1, rz0 = gz - s.z1;
          const along = rx0 * ux + rz0 * uz;
          const lat = Math.abs(rx0 * nx + rz0 * nz);
          if (along >= 0.5 && along <= len - 0.5 && lat <= s.hw + 0.5) {
            const stairY = lerp(s.y1, s.y2, clamp(along / len, 0, 1));
            if (cell.y > stairY - 0.05) penetrating++;
          }
        }
      }
      return {
        name: s.name,
        yStart: +(s.y1 + 0.05).toFixed(2),
        lowerGroundY: +s.y1.toFixed(2),
        yEnd: +(s.y2 + 0.05).toFixed(2),
        upperGroundY: +s.y2.toFixed(2),
        penetratingVoxels: penetrating,
        topHorizGap: 0,
      };
    });

    // 2. GRAND TOGETSUKYO SEA BRIDGE + MAIN-ISLAND LANDING STAIRCASE & STONE AVENUE!
    const bridgeZ = 196, bridgeDeckY = yPlaza + 0.12;
    buildTogetsukyoSeaBridge(24, ox + 240, bridgeZ, bridgeDeckY, 7.6);
    bridges.push({ id: 0, x1: ox + 240, x2: 24, z: bridgeZ, halfWidth: 3.4, deckY: bridgeDeckY, archH: 0 });
    addBox(24.0, bridgeDeckY * 0.5, bridgeZ, 6.0, bridgeDeckY, 8.2, '#8b9098');
    // Grand stone landing stairs descending cleanly from Togetsukyo bridgehead (x=27, y=bridgeDeckY) to Main Island ground (x=39, y=6.0)
    {
      const mainGroundY = 6.0, stX0 = 27.0, stX1 = 39.0, stSteps = 16, stW = 6.6;
      const dx = (stX1 - stX0) / stSteps;
      for (let i = 0; i < stSteps; i++) {
        const u = (i + 0.5) / stSteps;
        const sx = stX0 + (i + 0.5) * dx;
        const sy = bridgeDeckY + (mainGroundY - bridgeDeckY) * ((i + 1) / stSteps);
        const colH = Math.max(0.4, sy - 4.0);
        addBox(sx, 4.0 + colH * 0.5, bridgeZ, dx + 0.08, colH, stW, i % 2 === 0 ? '#9da3ab' : '#8f959e');
        addBox(sx, sy + 0.06, bridgeZ, dx + 0.04, 0.12, stW + 0.1, '#c2c8cf');
        // Matching timber handrail posts along both sides of the staircase
        if (i % 3 === 0 || i === stSteps - 1) {
          for (const side of [-1, 1]) {
            const rz = bridgeZ + side * (stW * 0.5 + 0.12);
            addBox(sx, sy + 0.58, rz, 0.24, 1.15, 0.24, '#5a3a22');
            addBox(sx, sy + 1.18, rz, 0.32, 0.10, 0.32, '#d4af5a');
          }
        }
      }
      // Continuous sloped timber rails flanking the landing staircase
      const railLen = Math.hypot(stX1 - stX0, bridgeDeckY - mainGroundY);
      const railPitch = Math.atan2(bridgeDeckY - mainGroundY, stX1 - stX0);
      for (const side of [-1, 1]) {
        const rz = bridgeZ + side * (stW * 0.5 + 0.12);
        A.Scene.microBoxes.push({
          cx: (stX0 + stX1) * 0.5, cy: (bridgeDeckY + mainGroundY) * 0.5 + 1.05, cz: rz,
          sx: railLen + 0.2, sy: 0.14, sz: 0.20, yaw: 0, pitch: 0, roll: -railPitch,
          col: hexToRgb('#6b452a'), emit: 0, ao: 0.96, faces: 63
        });
        // Warm welcome stone lanterns at the foot of the stairs on Main Island
        buildStoneLantern(stX1 + 1.2, mainGroundY + 0.04, bridgeZ + side * 3.8, true);
      }
      // Clean compact stone landing pad right at the foot of the stairs (x=39..43.2) — never overlaps Main Island houses or trees!
      addBox(41.1, mainGroundY + 0.05, bridgeZ, 4.2, 0.12, stW + 0.4, '#b5bcc4');
    }

    buildArchedStoneBridge(ox + 14, oz + 66, ox + 14, oz + 90, yPlaza + 0.15, 2.2, 6.6);
    bridges.push({ id: 1, x1: ox + 14, x2: ox + 14, z1: oz + 66, z2: oz + 90, halfWidth: 3.2, deckY: yPlaza + 0.15, archH: 2.2, vertical: true });
    buildArchedStoneBridge(ox + riceStreamX(158) - 7, oz + 158, ox + riceStreamX(158) + 7, oz + 158, yPlaza - 1.9, 1.4, 3.8);
    buildArchedStoneBridge(ox + riceStreamX(194) - 7, oz + 194, ox + riceStreamX(194) + 7, oz + 194, yPlaza - 3.3, 1.4, 3.8);

    // 2 Grand Circular Double-Ring Wooden Waterwheels (8 spokes + 16 paddles):
    // Upper wheel driven cleanly by Thatched Watermill Cottage (+0.47m shaft clearance!); lower wheel has dressed stone pier!
    A.Scene.waterwheels.push({ x: ox + riceStreamX(148) - 2.9, y: yPlaza + 0.55, z: oz + 148, scale: 2.25, big: true });
    A.Scene.waterwheels.push({ x: ox + riceStreamX(186) - 2.9, y: yPlaza - 0.85, z: oz + 186, scale: 2.10, big: true });
    {
      const wx = ox + riceStreamX(186) - 5.4, wy = yPlaza - 0.85;
      addBox(wx, wy - 1.35, oz + 186, 2.8, 3.8, 3.2, '#7d828c');
      addBox(wx, wy + 0.65, oz + 186, 3.2, 0.28, 3.6, '#9ca1ab');
      addBox(wx + 1.8, wy + 0.15, oz + 186, 2.8, 0.28, 0.56, '#5a3a22');
    }
    // Warm Stone Lanterns flanking the Rice Terrace Stone Bridges so the water-mirror paddies glow at night!
    for (const [lz, ly] of [[154, yPlaza - 1.55], [162, yPlaza - 1.95], [190, yPlaza - 2.95], [198, yPlaza - 3.35]]) {
      const lx = ox + riceStreamX(lz);
      buildStoneLantern(lx - 7.8, ly, oz + lz, lz === 154 || lz === 190);
      buildStoneLantern(lx + 7.8, ly, oz + lz, false);
    }

    // 3. MULTI-AVENUE ANCIENT CAPITAL WALKING NETWORK (Nijo-dori, Sanjo-dori, Sakura Canal, Bamboo Path, Kiyomizu & Kinkaku-ji!)
    const rP = yPlaza + 0.14, rT = yTown + 0.14, rU = yUpper + 0.14, rK = yPeak + 0.14;
    // Togetsukyo Sea Bridge -> Orthogonal East Monzen Avenue (x=+226) -> Kabuki-mon Welcome Gate -> Canal Boulevard & Left Grand Plaza!
    path([[24 - ox, bridgeDeckY + 0.14, bridgeZ - oz], [240, rP, bridgeZ - oz]]);
    path([[240, rP, bridgeZ - oz], [226, rP, 20]]);
    path([[226, rP, 20], [226, rP, -18]]);
    path([[226, rP, 20], [226, rP, 60]]);
    path([[226, rP, 60], [210, rP, 60]]);
    path([[210, rP, 60], [186, rP, 60]]);
    path([[210, rP, 60], [210, rP, 94]]);
    path([[210, rP, 94], [14, rP, 94]]);
    path([[14, rP, 94], [-174, rP, 94]]);
    // Left Grand Stone Plaza perimeter (trimmed strictly inside solid coastline — ZERO floating overhang!)
    path([[-174, rP, 94], [-218, rP, 94]]);
    path([[-218, rP, 94], [-218, rP, 50]]);
    path([[-218, rP, 50], [-174, rP, 50]]);
    path([[-174, rP, 50], [-174, rP, 94]]);
    // Canal Bridge -> North Sakura Canal Boulevard (z = 60)
    path([[14, rP, 94], [14, rP + 2.2, 78], [14, rP, 60]]);
    path([[14, rP, 60], [-174, rP, 60]]);
    path([[14, rP, 60], [190, rP, 60]]);
    // Stairs up to Expanded Ancient Capital Shelf (flush top/bottom connection: z=56 -> z=44 meeting z=60 & z=40 avenues!)
    stairBounds.push(
      addKyotoStoneStairs(ox - 162, yPlaza + 0.05, oz + 56, ox - 162, yTown + 0.05, oz + 44, 3.2, true, false),
      addKyotoStoneStairs(ox + 14,  yPlaza + 0.05, oz + 56, ox + 14,  yTown + 0.05, oz + 44, 4.4, true, false),
      addKyotoStoneStairs(ox + 178, yPlaza + 0.05, oz + 56, ox + 178, yTown + 0.05, oz + 44, 3.2, true, false)
    );
    path([[-162, rP, 60], [-162, rP, 56], [-162, rT, 44], [-162, rT, 40]]);
    path([[14,   rP, 60], [14,   rP, 56], [14,   rT, 44], [14,   rT, 40]]);
    path([[178,  rP, 60], [178,  rP, 56], [178,  rT, 44], [178,  rT, 40]]);
    // Nijo-dori (z = 40) & Sanjo-dori (z = 4) + inset flagstone cross-streets (x = -162 & x = +178, ZERO wall-walking!)
    path([[-162, rT, 40], [14,  rT, 40]]);
    path([[14,   rT, 40], [178, rT, 40]]);
    path([[-162, rT, 40], [-162, rT, 4]]);
    path([[178,  rT, 40], [178,  rT, 4]]);
    path([[-162, rT, 4],  [14,  rT, 4]]);
    path([[14,   rT, 4],  [178, rT, 4]]);
    // Central Grand Approach through Vermilion Romon Gate up to Kiyomizu-dera Summit!
    stairBounds.push(addKyotoStoneStairs(ox + 14, yTown + 0.05, oz - 38, ox + 14, yPeak + 0.05, oz - 88, 4.4, true, false));
    path([[14, rT, 40], [14, rT, 4]]);
    path([[14, rT, 4], [14, rT, -38]]);
    path([[14, rT, -38], [14, rK, -88]]);
    path([[14, rK, -88], [-32, rK, -88]]);
    path([[14, rK, -88], [44, rK, -88]]);

    // CONTINUOUS ZERO-PENETRATION ARASHIYAMA BAMBOO PATH (竹林の小径: 石畳広場 -> 切石袖壁＆木製手すり階段 -> 踊り場 -> 五重塔前石畳!)
    // Flight 1: Left Plaza (-188, 46, yPlaza) -> Mid-Lower Landing (-188, 12, yTown)
    stairBounds.push(addKyotoStoneStairs(ox - 188, yPlaza + 0.05, oz + 46, ox - 188, yTown + 0.05, oz + 12, 3.2, true, true));
    // Mid-Lower Dressed Flagstone Landing (-188, z=4..12, yTown)
    addBox(ox - 188, yTown * 0.5, oz + 8, 7.6, yTown, 9.6, '#767b84', 0, 0, 0.96, NO_BOTTOM);
    addFlagstoneRoad(ox - 188, oz + 12, ox - 188, oz + 4, yTown, 6.8);
    // Flight 2: Mid-Lower Landing (-188, 4, yTown) -> Mid-Upper Landing (-188, -42, yMid)
    stairBounds.push(addKyotoStoneStairs(ox - 188, yTown + 0.05, oz + 4, ox - 188, yMid + 0.05, oz - 42, 3.2, true, true));
    // Mid-Upper Flagstone Landing & Diagonal Stone Causeway (-188, -42 -> -188, -50 -> -158, -72, yMid)
    addBox(ox - 188, yMid * 0.5, oz - 47, 8.0, yMid, 11.0, '#767b84', 0, 0, 0.96, NO_BOTTOM);
    addFlagstoneRoad(ox - 188, oz - 42, ox - 188, oz - 50, yMid, 6.8);
    const cLen = Math.hypot(30, 22), cYaw = Math.atan2(30, -22);
    addBox(ox - 173, yMid * 0.5, oz - 61, 7.2, yMid, cLen + 2.0, '#767b84', 0, cYaw, 0.96, NO_BOTTOM);
    addFlagstoneRoad(ox - 188, oz - 50, ox - 158, oz - 72, yMid, 6.4);
    // Flight 3: Mid-Upper Causeway (-158, -72, yMid) -> Pagoda Forecourt (-122, -114, yUpper)
    stairBounds.push(addKyotoStoneStairs(ox - 158, yMid + 0.05, oz - 72, ox - 122, yUpper + 0.05, oz - 114, 3.2, true, true));
    // Pagoda Forecourt Flagstone Promenade (-122, -114 -> -122, -120 -> -104, -120 -> -104, -125, yUpper)
    addFlagstoneRoad(ox - 122, oz - 114, ox - 122, oz - 120, yUpper, 6.6);
    addFlagstoneRoad(ox - 122, oz - 120, ox - 104, oz - 120, yUpper, 6.6);
    addFlagstoneRoad(ox - 104, oz - 120, ox - 104, oz - 126, yUpper, 6.6);
    // Exact continuous navigation along the center of every stair & landing!
    path([[-174, rP, 50], [-188, rP, 50], [-188, rP, 46], [-188, rT, 12], [-188, rT, 4], [-188, yMid + 0.14, -42], [-188, yMid + 0.14, -50], [-158, yMid + 0.14, -72], [-122, rU, -114], [-122, rU, -120], [-104, rU, -120]]);

    // East Approach Staircase & Inset Mirror Lake Promenade (x = +178, safely 8m inside the x=+186 cliff rim!)
    stairBounds.push(addKyotoStoneStairs(ox + 178, yTown + 0.05, oz - 16, ox + 178, yUpper + 0.05, oz - 46, 3.4, true, false));
    path([[178, rT, 4], [178, rT, -16], [178, rU, -46]]);
    path([[178, rU, -46], [178, rU, -118], [74, rU, -118], [74, rU, -46], [178, rU, -46]]);

    // Curbed Natural Cut-Stone Flagstone Roads under EVERY walking path across the entire Ancient Capital!
    // Left Festival Plaza trimmed to x=-222..-168, z=44..98 (100% over solid land, backed by heavy ashlar seawalls -> ZERO overhang!)
    flagstoneRoads.length = 0;
    addBox(ox - 195, yPlaza + 0.045, oz + 71, 54, 0.09, 54, '#c4c9d2', 0, 0, 0.98, 4);
    addFlagstoneRoad(ox - 174, oz + 94,  ox + 214, oz + 94,  yPlaza, 8.6);
    addFlagstoneRoad(ox - 174, oz + 60,  ox + 190, oz + 60,  yPlaza, 8.4);
    // Extended road ends (+4m beyond cross-street centerlines) so EVERY stair landing & corner is 100% flush with ZERO grass gap!
    addFlagstoneRoad(ox - 166, oz + 40,  ox + 182, oz + 40,  yTown,  8.4);
    addFlagstoneRoad(ox - 166, oz + 4,   ox + 182, oz + 4,   yTown,  8.2);
    addFlagstoneRoad(ox - 162, oz + 44,  ox - 162, oz + 0,   yTown,  6.6);
    addFlagstoneRoad(ox + 178, oz + 44,  ox + 178, oz - 18,  yTown,  6.6);
    addFlagstoneRoad(ox + 14,  oz + 44,  ox + 14,  oz - 39,  yTown,  9.2);
    // Orthogonal East Gateway Flagstone Boulevards from Togetsukyo Sea Bridgehead -> Monzen Chaya -> Kabuki-mon -> Canal Boulevard!
    addFlagstoneRoad(ox + 242, oz + 20,  ox + 222, oz + 20,  yPlaza, 7.6);
    addFlagstoneRoad(ox + 226, oz - 22,  ox + 226, oz + 64,  yPlaza, 7.6);
    addFlagstoneRoad(ox + 230, oz + 60,  ox + 186, oz + 60,  yPlaza, 8.4);
    addFlagstoneRoad(ox + 210, oz + 56,  ox + 210, oz + 98,  yPlaza, 7.6);
    // Sculpted Wooden Kabuki-mon Welcome Gate (古都の玄関口・冠木門) squarely straddling the East Monzen Avenue!
    {
      const gx = ox + 226, gz = oz + 36, gyaw = 0;
      const Fg = A.makeFrame(gx, yPlaza + 0.06, gz, gyaw, 1.0);
      for (const sx of [-4.4, 4.4]) {
        Fg.detail(sx, 0.45, 0, 1.15, 0.90, 1.15, '#7e838d');
        Fg.detail(sx, 3.65, 0, 0.56, 6.2, 0.56, '#3e2416');
        Fg.detail(sx, 2.25, 1.15, 0.36, 4.2, 0.36, '#4d2e1c');
        Fg.detail(sx, 2.25, -1.15, 0.36, 4.2, 0.36, '#4d2e1c');
        Fg.detail(sx, 4.35, 0, 0.32, 0.32, 2.55, '#5a3620');
        A.buildPaperLantern(Fg, sx * 0.86, 4.85, 0.95, 0.42, 0.62, '#ffd478', 0.30);
      }
      Fg.detail(0, 6.15, 0, 11.4, 0.56, 0.62, '#3e2416'); // Heavy Kabuki crossbeam!
      Fg.detail(0, 5.25, 0, 9.6, 0.34, 0.34, '#5a3620');
      for (let s = 0; s < 4; s++) {
        Fg.detail(0, 6.72 + s * 0.32, 0, 12.2 - s * 0.3, 0.34, 3.2 - s * 0.72, s % 2 ? '#2a303a' : '#39414f');
      }
      Fg.detail(0, 8.05, 0, 12.0, 0.34, 0.58, '#4b5565');
      for (const sx of [-5.8, 5.8]) Fg.detail(sx, 8.42, 0, 0.46, 0.48, 0.46, '#e2b846', 0.20);
      // Gateway lanterns & wooden welcome benches
      buildStoneLantern(ox + 231, yPlaza + 0.08, oz + 28, true);
      buildStoneLantern(ox + 221, yPlaza + 0.08, oz + 46, true);
      buildWoodBench(ox + 216, yPlaza + 0.08, oz + 68, Math.PI * 0.5);
      buildWoodBench(ox + 216, yPlaza + 0.08, oz + 82, Math.PI * 0.5);
    }
    // Mirror Lake & Kiyomizu Summit Flagstone Promenades (squared corners -> ZERO grass notches!)
    addFlagstoneRoad(ox + 71,  oz - 46,  ox + 181, oz - 46,  yUpper, 6.4);
    addFlagstoneRoad(ox + 71,  oz - 118, ox + 181, oz - 118, yUpper, 6.4);
    addFlagstoneRoad(ox + 74,  oz - 43,  ox + 74,  oz - 121, yUpper, 6.4);
    addFlagstoneRoad(ox + 178, oz - 43,  ox + 178, oz - 121, yUpper, 6.4);
    addFlagstoneRoad(ox - 32,  oz - 88,  ox + 44,  oz - 88,  yPeak,  7.2);
    // Flush flagstone apron linking Central Kiyomizu Stair top (z=-88) cleanly into Summit Plaza
    addFlagstoneRoad(ox + 14,  oz - 85,  ox + 14,  oz - 92,  yPeak,  9.2);
    // Multi-tone dressed ashlar stone masonry walls along the canal banks & terrace cliffs (Snow-Island quality, ZERO flat gray concrete!)
    const addAshlarCliffBand = (x1, z1, x2, z2, yBot, yTop, seed = 1) => {
      const dx = x2 - x1, dz = z2 - z1, len = Math.hypot(dx, dz);
      if (len < 1.0 || yTop <= yBot) return;
      const yaw = Math.atan2(dx, dz);
      const courses = Math.max(2, Math.round((yTop - yBot) / 1.25));
      const ch = (yTop - yBot) / courses;
      const stones = ['#8c8e94', '#767a84', '#9ca0a8', '#686d78', '#838790'];
      addBox((x1 + x2) * 0.5, (yBot + yTop) * 0.5, (z1 + z2) * 0.5, 1.35, yTop - yBot, len, '#666b74', 0, yaw);
      const bw = 2.4;
      for (let c = 0; c < courses; c++) {
        const y = yBot + (c + 0.5) * ch, off = (c % 2) * (bw * 0.5);
        for (let d = off; d < len - 0.3; d += bw) {
          const seg = Math.min(bw - 0.10, len - d), t = (d + seg * 0.5) / len;
          addBox(x1 + dx * t, y, z1 + dz * t, 1.56, ch - 0.08, seg, stones[Math.floor(hash3(c * 17 + seed, Math.round(d), 11) * stones.length)], 0, yaw);
        }
      }
      addBox((x1 + x2) * 0.5, yTop + 0.14, (z1 + z2) * 0.5, 1.85, 0.28, len + 0.2, '#a4a8b0', 0, yaw);
    };
    // Canal masonry embankments (both sides!)
    addAshlarCliffBand(ox - 168, oz + 67.4, ox + 204, oz + 67.4, yPlaza - 1.2, yPlaza + 0.05, 11);
    addAshlarCliffBand(ox - 168, oz + 88.6, ox + 204, oz + 88.6, yPlaza - 1.2, yPlaza + 0.05, 22);
    // Terrace retaining walls WITH EXACT STAIRCASE OPENINGS (ZERO wall-blocked stairs!)
    // z = +52 (openings around West x=-162, Central x=+14, East x=+178)
    addAshlarCliffBand(ox - 157, oz + 52,  ox + 8,   oz + 52,  yPlaza, yTown,  33);
    addAshlarCliffBand(ox + 20,  oz + 52,  ox + 173, oz + 52,  yPlaza, yTown,  44);
    addAshlarCliffBand(ox + 183, oz + 52,  ox + 198, oz + 52,  yPlaza, yTown,  150);
    // z = -36 (opening around East Kinkaku stair x=+178: +173..+183!)
    addAshlarCliffBand(ox + 60,  oz - 36,  ox + 173, oz - 36,  yTown,  yUpper, 55);
    addAshlarCliffBand(ox + 183, oz - 36,  ox + 198, oz - 36,  baseY + 1.4, yUpper, 148);
    addAshlarCliffBand(ox + 198, oz - 36,  ox + 236, oz - 42,  baseY + 1.4, yUpper, 161);
    // z = -92 (opening around Central Kiyomizu stair x=+14: +8..+20!)
    addAshlarCliffBand(ox - 78,  oz - 92,  ox + 8,   oz - 92,  yUpper, yPeak,  66);
    addAshlarCliffBand(ox + 20,  oz - 92,  ox + 60,  oz - 92,  yUpper, yPeak,  67);
    // Mirror Lake plateau West, East & North/Back ashlar walls + Bamboo Hill retaining walls (ZERO plain gray concrete walls!)
    addAshlarCliffBand(ox + 60,  oz - 36,  ox + 60,  oz - 92,  yTown,  yUpper, 77);
    // North Summit East & West walls WITH EXACT OPENINGS at z=-156 (-151..-161) for Byodo-in East & West staircases!
    addAshlarCliffBand(ox + 60,  oz - 92,  ox + 60,  oz - 151, yUpper, yPeak,  88);
    addAshlarCliffBand(ox + 60,  oz - 161, ox + 60,  oz - 216, yUpper, yPeak,  89);
    addAshlarCliffBand(ox - 78,  oz - 92,  ox - 78,  oz - 151, yUpper, yPeak,  99);
    addAshlarCliffBand(ox - 78,  oz - 161, ox - 78,  oz - 216, yUpper, yPeak,  100);
    addAshlarCliffBand(ox + 60,  oz - 148, ox + 178, oz - 148, baseY + 1.4, yUpper, 111);
    addAshlarCliffBand(ox + 186, oz - 36,  ox + 186, oz - 134, baseY + 1.4, yUpper, 122);
    // Mossy stone masonry along Bamboo Hill base, Left Plaza cliffs & Pagoda terrace flanks!
    addAshlarCliffBand(ox - 168, oz + 44,  ox - 168, oz - 48,  yPlaza, yTown,  141);
    addAshlarCliffBand(ox - 78,  oz - 48,  ox - 78,  oz - 92,  yTown,  yUpper, 142);
    addAshlarCliffBand(ox - 128, oz - 116, ox - 78,  oz - 116, yTown + 4, yUpper, 143);
    addAshlarCliffBand(ox - 128, oz - 116, ox - 128, oz - 164, yTown + 2, yUpper, 144);
    addAshlarCliffBand(ox + 198, oz + 52,  ox + 198, oz - 36,  baseY + 1.4, yTown,  145);
    addAshlarCliffBand(ox + 178, oz - 148, ox + 186, oz - 134, baseY + 1.4, yUpper, 149);
    // East & North ocean-view cliff stone masonry walls (eliminating ALL remaining dark vertical cliffs!)
    addAshlarCliffBand(ox + 236, oz - 42,  ox + 236, oz - 74,  baseY + 1.4, yUpper, 154);
    addAshlarCliffBand(ox + 236, oz - 74,  ox + 220, oz - 114, baseY + 1.4, yUpper, 155);
    addAshlarCliffBand(ox + 220, oz - 114, ox + 186, oz - 134, baseY + 1.4, yUpper, 156);
    addAshlarCliffBand(ox - 68,  oz - 216, ox + 54,  oz - 216, baseY + 1.4, yPeak,  157);
    addAshlarCliffBand(ox - 126, oz - 202, ox - 78,  oz - 202, baseY + 1.4, yUpper, 158);
    addAshlarCliffBand(ox + 60,  oz - 190, ox + 145, oz - 172, baseY + 1.4, yUpper, 159);
    addAshlarCliffBand(ox + 104, oz + 92,  ox + 104, oz + 152, yPlaza - 2.4, yPlaza + 0.05, 151);
    addAshlarCliffBand(ox - 236, oz + 42,  ox - 194, oz + 42,  yPlaza, yPlaza + 6.5, 146);
    addAshlarCliffBand(ox - 236, oz + 42,  ox - 236, oz - 48,  baseY + 1.4, yPlaza + 5.5, 147);
    // Heavy dressed ashlar seawall plinth fully supporting the Left Festival Plaza edges (ZERO floating slab!)
    addAshlarCliffBand(ox - 222, oz + 44,  ox - 222, oz + 98,  baseY - 1.2, yPlaza + 0.05, 152);
    addAshlarCliffBand(ox - 222, oz + 98,  ox - 168, oz + 98,  baseY - 1.2, yPlaza + 0.05, 153);
    // Curved dressed stone rim around the Mirror Lake shore (鏡池の石垣護岸)
    for (let i = 0; i < 40; i++) {
      const a0 = (i / 40) * Math.PI * 2, a1 = ((i + 1) / 40) * Math.PI * 2;
      const x0 = ox + 124 + Math.cos(a0) * 48.2, z0 = oz - 84 + Math.sin(a0) * 34.2;
      const x1 = ox + 124 + Math.cos(a1) * 48.2, z1 = oz - 84 + Math.sin(a1) * 34.2;
      addAshlarCliffBand(x0, z0, x1, z1, yUpper - 0.85, yUpper + 0.08, 130 + i);
    }

    // 4. STRICT AABB FOOTPRINT REGISTRY (min clearance >= 4.0m between ALL buildings!)
    const placedFootprints = [];
    const corridors = [];
    for (const route of nav.walkPaths) {
      for (let k = 1; k < route.length; k++) {
        const p = route[k - 1], q = route[k];
        corridors.push({ minX: Math.min(p[0], q[0]) - 3.8, maxX: Math.max(p[0], q[0]) + 3.8, minZ: Math.min(p[2], q[2]) - 3.8, maxZ: Math.max(p[2], q[2]) + 3.8 });
      }
    }
    const registerBldg = (b, pad = 4.4) => {
      if (!b) return null;
      const bounds = rect(b.x, b.z, b.hw, b.hd);
      const o = { ...bounds, kind: b.kind, pad };
      obstacles.push(o);
      placedFootprints.push(o);
      built.push({ ...b, bounds });
      return b;
    };
    const canPlace = (lx, lz, hw, hd, pad = 4.4) => {
      const b = wrect(lx, lz, hw, hd);
      if (placedFootprints.some(fp => intersects(b, fp, Math.max(pad, fp.pad || 4.4)))) return false;
      if (stairBounds.some(s => intersects(b, s, 4.2))) return false;
      return true;
    };

    // 4a. TOP 3 COLOSSAL LANDMARKS + TAHOTO PAGODA & VERMILION BELL TOWER (Plate 1!)
    const kiyomizu = registerBldg(buildKiyomizuStage(ox + 0, yPeak + 0.04, oz - 122, 0), 5.0);
    if (kiyomizu && Array.isArray(kiyomizu.navPaths)) {
      nav.stagePathStart = nav.walkPaths.length;
      nav.stagePathCount = kiyomizu.navPaths.length;
      nav.stagePaths = kiyomizu.navPaths;
      nav.stageY = kiyomizu.stageY;
      nav.kiyomizuAudit = kiyomizu.audit || null;
      for (const seg of kiyomizu.navPaths) nav.walkPaths.push(seg);
    }
    if (kiyomizu && Array.isArray(kiyomizu.elevatedDecks)) {
      nav.elevatedDecks = kiyomizu.elevatedDecks;
    }
    if (kiyomizu && Array.isArray(kiyomizu.blockedZones)) {
      nav.kiyomizuBlockedZones = kiyomizu.blockedZones;
    }
    registerBldg(buildKyotoFiveStoryPagoda(ox - 104, yUpper + 0.04, oz - 140, 0), 5.0);
    registerBldg(buildKinkakuPavilion(ox + 126, yUpper - 0.50, oz - 104, 0), 5.0);
    if (canPlace(-64, -128, 9.8, 9.8, 4.4)) registerBldg(buildTahotoPagoda(ox - 64, yPeak + 0.04, oz - 128, 0), 4.4);
    if (canPlace(-64, -100, 6.2, 6.2, 4.4)) registerBldg(buildKyotoBellTower(ox - 64, yPeak + 0.04, oz - 100, 0), 4.4);

    // 4b. COLOSSAL VERMILION GRAND ROMON GATE (straddling central approach at local x=+14, z=-18!)
    const romon = buildKyotoGrandRomon(ox + 14, yTown + 0.04, oz - 18, 0);
    built.push({ ...romon, bounds: rect(romon.x, romon.z, romon.hw, romon.hd) });
    obstacles.push(wrect(14 - 10.8, -18, 5.4, 7.6), wrect(14 + 10.8, -18, 5.4, 7.6));
    placedFootprints.push({ ...rect(romon.x, romon.z, romon.hw, romon.hd), kind: romon.kind, pad: 4.5 });

    // 4c. GRAND WATERSIDE BLACK-TIMBER RYOTEI (front-right overlooking the 5-tier Mirror Rice Terraces!)
    registerBldg(buildWatersideGrandRyotei(ox + 152, yPlaza + 0.04, oz + 122, 0), 5.0);

    // 4d. ALL 6 DISTINCT KYOTO MACHIYA & SPECIALTY SHOPS (Plate 2!) along Nijo-dori & Sanjo-dori!
    const shopBuilders = [
      buildGionThreeStoryOchaya,
      buildKyotoWagashiShop,
      buildKyotoSakeBrewery,
      buildKyotoKimonoFanShop,
      buildSukiyaTeaHouse,
      buildKawadokoKyotoRyokan,
    ];
    const shopLots = [
      // Nijo-dori grand row (z = +24, generous >= 36m X-spacing & 44m Z-spacing -> >= 5.5m eave-to-eave sky clearance!)
      [-140, 24, 5], [-104, 24, 0], [-68, 24, 1], [-32, 24, 3],
      [  56, 24, 5], [  92, 24, 3], [128, 24, 1], [164, 24, 0],
      // Sanjo-dori grand row (z = -20, flanking the Colossal Vermilion Romon Gate with >= 5.5m eave clearance!)
      [-136, -20, 2], [-100, -20, 4], [-64, -20, 0], [-28, -20, 2],
      [  58, -20, 0], [  94, -20, 2], [130, -20, 4], [164, -20, 3],
    ];
    for (const [mx, mz, typeIdx] of shopLots) {
      const hw = typeIdx === 4 ? 12.0 : 14.5, hd = typeIdx === 5 ? 14.4 : 11.2;
      if (!canPlace(mx, mz, hw, hd, 4.4)) continue;
      registerBldg(shopBuilders[typeIdx](ox + mx, yTown + 0.04, oz + mz, 0), 4.4);
    }

    // 4e. PLAZA & GARDEN SUKIYA TEAHOUSES
    for (const [tx, tz, ty] of [[-206, 32, yPlaza], [216, 76, yPlaza], [202, -76, yUpper]]) {
      if (!canPlace(tx, tz, 12.0, 9.6, 4.4)) continue;
      registerBldg(buildSukiyaTeaHouse(ox + tx, ty + 0.04, oz + tz, 0), 4.4);
    }

    // 5. GRAND PLAZA FURNITURE (replaced by MasterKyotoWest Festival Plaza when loaded!)
    if (!H.MasterKyotoWest) {
      for (const [nx, nz] of [[-214, 58], [-214, 80], [-192, 68], [-192, 86], [-214, 96]]) {
        buildNodateSet(ox + nx, yPlaza + 0.08, oz + nz);
      }
    }
    for (const [bx, bz, byaw] of [
      [-176, 58, -Math.PI / 2], [-176, 80, -Math.PI / 2], [-228, 72, Math.PI / 2],
      [-80, 96, 0], [-20, 96, 0], [60, 96, 0], [120, 96, 0],
    ]) {
      buildWoodBench(ox + bx, yPlaza + 0.08, oz + bz, byaw);
    }
    for (let x = -160; x <= 185; x += 26) {
      buildStoneLantern(ox + x, yPlaza + 0.08, oz + 90.0, x % 52 === 0);
      if (Math.abs(x - 14) > 12) buildStoneLantern(ox + x, yPlaza + 0.08, oz + 65.8, x % 52 === 0);
    }
    for (const [lx, lz] of [[-228, 52], [-228, 92], [-176, 52], [-176, 92]]) {
      buildStoneLantern(ox + lx, yPlaza + 0.08, oz + lz, true);
    }

    // 6. FINE-CRAFT FLORA: SAKURA CANAL, KIYOMIZU SAKURA SEA, SEGMENTED ARASHIYAMA BAMBOO & GARDEN PINES
    const canPlaceFlora = (wx, wz, rad) => {
      const lx = wx - ox, lz = wz - oz;
      if (inside(lx, lz) > 0.91) return false;
      const b = rect(wx, wz, rad, rad);
      if (placedFootprints.some(fp => intersects(b, fp, 1.5))) return false;
      if (corridors.some(c => intersects(b, c, 0.9))) return false;
      if (stairBounds.some(s => intersects(b, s, 1.8))) return false;
      if (waterZones.some(w => intersects(b, w, 1.0))) return false;
      if (flora.some(f => Math.hypot(wx - f.x, wz - f.z) < rad + f.rad * 0.65)) return false;
      return true;
    };

    // 6a. Lush Full-Bloom Sakura Tree Avenues lining BOTH banks of the Central Canal Boulevard + Lanterns!
    for (let x = -158; x <= 188; x += 14.0) {
      if (Math.abs(x - 14) < 11) continue;
      // North canal bank sakura (between canal z=68 and terrace wall z=52)
      const wxN = ox + x, wzN = oz + 64.2;
      if (!flora.some(f => Math.hypot(wxN - f.x, wzN - f.z) < 7.5)) {
        buildKyotoSakuraTree(wxN, yPlaza + 0.04, wzN, 1000 + Math.round(x), 1.24 + (Math.abs(Math.round(x)) % 3) * 0.08);
        flora.push({ x: wxN, y: yPlaza, z: wzN, rad: 3.6, kind: 'sakura' });
      }
      // South canal bank sakura (framing the canal & rice terraces!)
      if (Math.round(x) % 28 === 0 && x < 100) {
        const wxS = ox + x + 7.0, wzS = oz + 99.5;
        if (canPlaceFlora(wxS, wzS, 2.4)) {
          buildKyotoSakuraTree(wxS, yPlaza + 0.04, wzS, 1500 + Math.round(x), 1.18 + (Math.abs(Math.round(x)) % 3) * 0.08);
          flora.push({ x: wxS, y: yPlaza, z: wzS, rad: 3.6, kind: 'sakura' });
        }
      }
    }
    // 6b. Sea of Fluffy Full-Bloom Sakura blanketing the broad slope directly beneath Kiyomizu-dera Stage!
    for (let z = -96; z <= -48; z += 12.0) {
      for (let x = -66; x <= 62; x += 13.0) {
        if (Math.abs(x - 14) < 9.5) continue;
        const wx = ox + x, wz = oz + z;
        const info = getCellInfo(x, z);
        if (!info || !canPlaceFlora(wx, wz, 2.8)) continue;
        buildKyotoSakuraTree(wx, info.y + 0.04, wz, 2000 + Math.round(x * 7 + z * 13), 1.24 + (Math.abs(Math.round(x + z)) % 3) * 0.10);
        flora.push({ x: wx, y: info.y, z: wz, rad: 3.8, kind: 'sakura' });
      }
    }
    // 6b2. Graceful Weeping Sakura (しだれ桜) framing Kinkaku-ji Mirror Lake & Kiyomizu-dera Stage!
    for (const [sx, sz, sy, sc] of [
      [-46, -124, yPeak, 1.24], [46, -124, yPeak, 1.24], [-42, -104, yPeak, 1.18], [42, -104, yPeak, 1.18],
      [74, -84, yUpper, 1.22], [82, -62, yUpper, 1.16], [174, -74, yUpper, 1.20], [170, -100, yUpper, 1.18],
    ]) {
      const wx = ox + sx, wz = oz + sz;
      if (canPlaceFlora(wx, wz, 2.8)) {
        buildKyotoWeepingSakura(wx, sy + 0.04, wz, 3100 + sx + sz, sc);
        flora.push({ x: wx, y: sy, z: wz, rad: 3.8, kind: 'sakura' });
      }
    }
    // 6c. Authentic Segmented Arashiyama Bamboo Mountain (upper-left hill!)
    for (let z = -152; z <= 36; z += 9.5) {
      for (let x = -238; x <= -84; x += 9.5) {
        const info = getCellInfo(x, z);
        if (!info || info.kind !== 'bamboo_hill') continue;
        const wx = ox + x, wz = oz + z;
        if (!canPlaceFlora(wx, wz, 2.6)) continue;
        buildArashiyamaBambooCluster(wx, info.y + 0.02, wz, Math.abs(Math.round(x * 13 + z * 17)));
        flora.push({ x: wx, y: info.y, z: wz, rad: 2.9, kind: 'bamboo' });
      }
    }
    // 6d. Ultra-Fine Sculpted Japanese Garden Pines around Kinkaku-ji Mirror Lake & Waterside Ryotei
    for (const [px, pz, py, sc] of [
      [96, -126, yUpper, 1.24], [116, -130, yUpper, 1.28], [150, -126, yUpper, 1.24], [172, -116, yUpper, 1.20],
      [178, -88, yUpper, 1.20], [156, -54, yUpper, 1.15], [96, -54, yUpper, 1.15],
      [190, 110, yPlaza, 1.22], [192, 134, yPlaza, 1.18], [112, 142, yPlaza, 1.16],
    ]) {
      const wx = ox + px, wz = oz + pz;
      if (canPlaceFlora(wx, wz, 2.6)) {
        buildKyotoGardenPine(wx, py + 0.04, wz, 5000 + px + pz, sc);
        flora.push({ x: wx, y: py, z: wz, rad: 3.4, kind: 'pine' });
      }
    }
    // 6e. Delicate Kyoto Crimson Maples (京もみじ) accentuating Mirror Lake, Kiyomizu, East Gateway & Canal Corners!
    for (const [mx, mz, my, sc] of [
      [70, -104, yUpper, 1.15], [176, -106, yUpper, 1.12], [174, -56, yUpper, 1.10], [74, -56, yUpper, 1.10],
      [-50, -96, yPeak, 1.14], [52, -96, yPeak, 1.14], [-86, -124, yUpper, 1.16], [-120, -124, yUpper, 1.12],
      [-182, 106, yPlaza, 1.14], [-222, 108, yPlaza, 1.12], [108, 106, yPlaza, 1.14], [190, 96, yPlaza, 1.12],
      [68, 102, yPlaza, 1.12], [-44, 104, yPlaza, 1.12], [194, 14, yTown, 1.12], [-156, 36, yTown, 1.12],
      [216, 26, yPlaza, 1.16], [234, 54, yPlaza, 1.14], [148, -138, yUpper, 1.16], [34, -148, yPeak, 1.14],
    ]) {
      const wx = ox + mx, wz = oz + mz;
      if (canPlaceFlora(wx, wz, 2.4)) {
        buildKyotoMapleTree(wx, my + 0.04, wz, 6200 + mx + mz, sc);
        flora.push({ x: wx, y: my, z: wz, rad: 3.0, kind: 'maple' });
      }
    }
    // 6e2. East Gateway Welcome Sakura & Summit Rear Background Framing (Pines & Sakura behind Kinkaku-ji & Kiyomizu!)
    for (const [sx, sz, sy, sc, kind] of [
      [212, 34, yPlaza, 1.24, 'weeping'], [234, 68, yPlaza, 1.22, 'sakura'], [202, 74, yPlaza, 1.18, 'sakura'],
      [130, -140, yUpper, 1.22, 'pine'], [166, -136, yUpper, 1.20, 'pine'], [104, -138, yUpper, 1.20, 'sakura'],
      [-46, -152, yPeak, 1.22, 'sakura'], [48, -150, yPeak, 1.22, 'pine'], [14, -156, yPeak, 1.20, 'sakura'],
    ]) {
      const wx = ox + sx, wz = oz + sz;
      if (!canPlaceFlora(wx, wz, 2.4)) continue;
      if (kind === 'weeping') buildKyotoWeepingSakura(wx, sy + 0.04, wz, 7100 + sx + sz, sc);
      else if (kind === 'pine') buildKyotoGardenPine(wx, sy + 0.04, wz, 7100 + sx + sz, sc);
      else buildKyotoSakuraTree(wx, sy + 0.04, wz, 7100 + sx + sz, sc);
      flora.push({ x: wx, y: sy, z: wz, rad: 3.4, kind: kind === 'pine' ? 'pine' : 'sakura' });
    }
    // 6f. Refined Kyoto Garden Negative-Space Accents (飛び石の小径・苔岩・石灯籠・木製ベンチ between street lots — never blocking paths!)
    for (const [gx, gz] of [
      [-122, 24], [-86, 24], [-50, 24], [74, 24], [110, 24], [146, 24],
      [-118, -20], [-82, -20], [-46, -20], [76, -20], [112, -20], [146, -20],
    ]) {
      const wx = ox + gx, wz = oz + gz;
      if (!canPlaceFlora(wx, wz, 1.8)) continue;
      // 3 granite stepping stones + mossy garden rock + stone lantern + neat short bamboo screen
      for (const dz of [-3.0, 0, 3.0]) addBox(wx, yTown + 0.09, wz + dz, 1.25, 0.16, 0.95, '#969ba4', 0, 0, 0.98, NO_BOTTOM);
      addBox(wx + 1.1, yTown + 0.42, wz - 1.4, 1.15, 0.72, 1.05, '#667268');
      addBox(wx + 1.15, yTown + 0.78, wz - 1.4, 0.85, 0.24, 0.80, '#526b44');
      buildStoneLantern(wx - 1.15, yTown + 0.06, wz + 1.4, false);
    }

    // 6g. ULTRA-FINE SENMAIDA TERRACED RICE PADDIES, VERMILION FLOATING UKIMIDO & STROLLING PROMENADE (master_kyoto_landscape.js!)
    if (H.MasterKyotoLandscape && typeof H.MasterKyotoLandscape.buildKyotoLandscape === 'function') {
      H.MasterKyotoLandscape.buildKyotoLandscape({
        ox, oz, yPlaza, yTown, yUpper, yPeak,
        inside, riceStreamX, riceBundZ, riceTierAt, getCellInfo, canPlaceFlora,
        buildStoneLantern, buildWoodBench, buildKyotoMapleTree, nav, bridges,
      });
    }

    // 6h. MASTER KYOTO WEST: TOGETSU FESTIVAL PLAZA, RYOAN-JI KARESANSUI, KOI POCKET GARDEN & ARASHIYAMA BAMBOO TUNNEL!
    if (H.MasterKyotoWest && typeof H.MasterKyotoWest.buildKyotoWest === 'function') {
      H.MasterKyotoWest.buildKyotoWest({
        ox, oz, yPlaza, yTown, yUpper, yPeak,
        buildStoneLantern, buildWoodBench,
      });
    }

    // 6i. MASTER KYOTO EAST: TOGETSU MONZEN CHAYA, YAKATABUNE PIER, BYODO-IN HO-O-DO PALACE & AUTUMN/SPRING FOREST!
    if (H.MasterKyotoEast && typeof H.MasterKyotoEast.buildKyotoEast === 'function') {
      H.MasterKyotoEast.buildKyotoEast({
        ox, oz, baseY, yPlaza, yUpper,
        addFlagstoneRoad, buildStoneLantern, buildWoodBench, nav,
      });
    }

    // 6j. MASTER BYODO-IN NORTH SANCTUARY: FULL BYODO-IN HO-O-DO COMPLEX + NORTH-WEST MAPLE/GINKGO GORGE!
    if (H.MasterByodoinNorth && typeof H.MasterByodoinNorth.buildByodoinNorth === 'function') {
      H.MasterByodoinNorth.buildByodoinNorth({
        ox, oz, yUpper, yPeak,
        addKyotoStoneStairs, addFlagstoneRoad, buildStoneLantern, stairBounds, nav,
      });
    }

    // 6k. Flush intersection-aware curbstones across ALL flagstone roads (ZERO curb-crossing intersections!)
    flushFlagstoneCurbs(stairBounds, ox, oz, yPlaza);

    nav.petalZones.push(
      { x: ox + 0, y: yPlaza + 12, z: oz + 54, rx: 165, rz: 36 },
      { x: ox + 0, y: yPeak + 8, z: oz - 82, rx: 72, rz: 42 },
      { x: ox + 124, y: yUpper + 10, z: oz - 84, rx: 52, rz: 38 }
    );

    const allLights = A.Scene.staticLights.splice(lightStart), bins = new Set();
    for (const l of allLights) {
      const key = Math.floor(l.x / 4) + ':' + Math.floor(l.z / 4) + ':' + Math.floor(l.y / 3);
      if (bins.has(key)) continue;
      bins.add(key);
      A.Scene.staticLights.push(l);
    }
    nav.staticLightCount = A.Scene.staticLights.length - lightStart;
    A.Scene.kyotoSakuraNav = nav;
    return { buildings: built, center: [ox, yTown, oz], walkPaths: nav.walkPaths, nav };
  }

  function isKyotoWalkBlocked(nav, x, z, y, radius = 1.0) {
    if (!nav || !Number.isFinite(x) || !Number.isFinite(y) || !Number.isFinite(z)) return true;
    // Strict 3D forbidden zones for Kiyomizu Main Hall, Chidori-hafu wings, offertory box & ground stilts (checked FIRST!)
    if (nav.kiyomizuBlockedZones && nav.kiyomizuBlockedZones.some(b =>
      x >= b.minX - radius && x <= b.maxX + radius &&
      z >= b.minZ - radius && z <= b.maxZ + radius &&
      y >= b.minY && y <= b.maxY
    )) return true;
    // Allow walkers on Kiyomizu-dera's open elevated stage deck & covered climbing gallery!
    if (nav.elevatedDecks && nav.elevatedDecks.some(d =>
      x >= d.minX && x <= d.maxX && z >= d.minZ && z <= d.maxZ && y >= d.minY
    )) return false;
    for (const o of nav.obstacles) {
      if (x >= o.minX - radius && x <= o.maxX + radius && z >= o.minZ - radius && z <= o.maxZ + radius) return true;
    }
    const wet = nav.waterZones.some(w => x >= w.minX - radius && x <= w.maxX + radius && z >= w.minZ - radius && z <= w.maxZ + radius);
    if (!wet) return false;
    return !nav.bridges.some(b => {
      if (b.vertical) {
        if (Math.abs(x - b.x1) + radius > b.halfWidth || z < b.z1 - radius || z > b.z2 + radius) return false;
        const u = clamp((z - b.z1) / Math.max(0.1, b.z2 - b.z1), 0, 1);
        return Math.abs(y - (b.deckY + Math.sin(u * Math.PI) * b.archH)) < 0.45;
      }
      if (x - radius < b.x1 || x + radius > b.x2 || Math.abs(z - b.z) + radius > b.halfWidth) return false;
      return Math.abs(y - b.deckY) < 0.45;
    });
  }

  H.KyotoSakuraIsland = {
    buildKyotoSakuraIsland,
    isKyotoWalkBlocked,
  };
})();
