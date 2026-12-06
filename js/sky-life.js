// Sculpted, articulated voxel skins for 5 majestic sky families (zero insects, zero jellyfish).
// Clean LOD + zero per-frame allocations for locked 60fps on iPhone.
(() => {
  'use strict';
  const H = window.Hidamari, C = H.Math.hexToRgb, Sim = H.SkySimulation;

  const pal = [
    '#4f7f99', '#6c9db4', '#8eb8c8', '#b2cfd4', '#cddfe2',
    '#ede6cf', '#f7f0df', '#7ce3ee', '#e6f6f0', '#e5ba5c'
  ].map(C);
  const part = (arr, x, y, z, sx, sy, sz, col, emit = 0, bone = 0, yaw = 0, pitch = 0, roll = 0) =>
    arr.push({ x, y, z, sx, sy, sz, col, emit, bone, yaw, pitch, roll });

  // =========================================================================
  // 1) STARDUST SKY WHALE (Sculpted streamlined hull, curved pectoral fins, crescent fluke)
  // =========================================================================
  function buildWhaleSkin(detail = true) {
    const arr = [], seen = new Set();
    const zSteps = detail ? 38 : 20, ringSteps = detail ? 28 : 16, q = detail ? 0.56 : 0.92;
    for (let iz = 0; iz < zSteps; iz++) {
      const u = iz / (zSteps - 1); // 0 = tail stock, 1 = nose
      const z = -12.6 + u * 24.4;
      // Realistic humpback whale profile: rounded forehead, tapered peduncle.
      const env = Math.pow(Math.sin(Math.pow(u, 0.72) * Math.PI), 0.78);
      const w = 4.25 * env * (0.85 + 0.25 * u);
      const h = 3.15 * env * (0.82 + 0.28 * u);
      const yOff = (u - 0.5) * 0.45;
      for (let j = 0; j < ringSteps; j++) {
        const a = j / ringSteps * Math.PI * 2;
        const x = Math.round(Math.cos(a) * w / q) * q;
        const y = Math.round((Math.sin(a) * h + yOff) / q) * q;
        const key = iz + ':' + x + ':' + y;
        if (seen.has(key)) continue;
        seen.add(key);
        const level = Math.sin(a);
        const col = level < -0.35 ? pal[iz % 3 === 0 ? 5 : 6] : pal[level > 0.55 ? 0 : level > 0.12 ? 1 : level > -0.18 ? 2 : 3];
        const bSz = detail ? 0.62 : 0.98;
        part(arr, x, y, z, bSz, bSz, detail ? 0.72 : 1.32, col, 0.03);
        if (detail && Math.abs(level) < 0.14 && iz % 2 === 0 && u > 0.15 && u < 0.88) {
          part(arr, x * 1.03, y, z, 0.16, 0.16, 0.34, pal[7], 0.34);
        }
      }
    }
    // Eyes, luminous constellation dots & graceful curved pectoral fins.
    for (const side of [-1, 1]) {
      part(arr, side * 3.1, 0.15, 8.6, 0.26, 0.30, 0.36, C('#142a38'));
      part(arr, side * 3.24, 0.22, 8.68, 0.10, 0.11, 0.16, pal[8], 0.32);
      if (detail) {
        for (let i = 0; i < 14; i++) {
          const u = 0.20 + (i / 13) * 0.66;
          const z = -12.6 + u * 24.4;
          const env = Math.pow(Math.sin(Math.pow(u, 0.72) * Math.PI), 0.78);
          const wx = 4.25 * env * (0.85 + 0.25 * u);
          const wy = 0.7 + Math.sin(i * 0.55) * 0.65;
          part(arr, side * (wx * 0.96 + 0.12), wy, z, 0.18, 0.18, 0.24, i % 3 ? pal[7] : pal[9], 0.36);
        }
      }
      // Curved swept-back pectoral fin.
      const finSteps = detail ? 14 : 8;
      for (let i = 0; i < finSteps; i++) {
        const u = i / (finSteps - 1);
        const sweep = Math.sin(u * Math.PI * 0.85);
        const fx = side * (3.2 + u * 7.6);
        const fz = 1.6 - u * 4.8 - sweep * 1.1;
        const fy = -1.1 - u * 0.95;
        const chord = 2.0 * (1 - u * 0.68);
        part(arr, fx, fy, fz, 0.65, 0.22 * (1 - u * 0.4), chord, pal[2 + (i % 2)], 0.04, side);
        if (detail) part(arr, fx, fy + 0.04, fz + chord * 0.48, 0.56, 0.16, 0.22, pal[7], 0.28, side);
      }
    }
    // Tapered tail peduncle & sculpted crescent fluke.
    const pedSteps = detail ? 11 : 6;
    for (let i = 0; i < pedSteps; i++) {
      const u = i / (pedSteps - 1);
      const r = 1 - u * 0.55;
      part(arr, 0, -0.05, -12.8 - u * 6.2, 1.85 * r, 1.45 * r, 0.85, pal[1 + (i % 2)], 0.03, 3);
    }
    const flukeSteps = detail ? 13 : 7;
    for (const side of [-1, 1]) {
      for (let i = 0; i < flukeSteps; i++) {
        const u = i / (flukeSteps - 1);
        const fx = side * (0.4 + u * 7.4);
        const fz = -18.8 - Math.pow(u, 1.35) * 3.1; // Graceful crescent sweep back
        const chord = 2.5 * (1 - u * 0.72);
        part(arr, fx, 0.05, fz, 0.68, 0.22 * (1 - u * 0.45), chord, pal[2 + (i % 2)], 0.05, 3);
        if (detail) part(arr, fx, 0.06, fz - chord * 0.46, 0.60, 0.14, 0.24, pal[7], 0.30, 3);
      }
    }
    return arr;
  }

  // =========================================================================
  // 2) SCULPTED GULL-WING BIRDS (Curved leading edge, elbow sweep, individual primaries)
  // =========================================================================
  function buildBirdSkin(species, detail = true) {
    const arr = [];
    const isCrane = species === 'crane';
    const isEgret = species === 'egret';
    const isSpirit = species === 'spirit-bird';
    const isLong = isCrane || isEgret;

    const bodyCol = C(isSpirit ? '#f6d27a' : '#f4f1e8');
    const wingUpper = C(isSpirit ? '#f2c162' : species === 'gull' ? '#d7e0e6' : '#f7f5ee');
    const tipCol = C(isSpirit ? '#fff1b5' : '#26323d');
    const beakCol = C(isCrane ? '#d8a642' : isEgret ? '#e0ae3c' : isSpirit ? '#fff3c4' : '#e6a23c');
    const redCol = C('#d43f3a');
    const emitBase = isSpirit ? 0.32 : 0.02;

    // Streamlined sculpted body (breast + tapered back).
    const bSteps = detail ? 9 : 5;
    for (let i = 0; i < bSteps; i++) {
      const u = i / (bSteps - 1);
      const z = -0.82 + u * 1.64;
      const r = Math.sin(u * Math.PI);
      const sx = (0.34 + 0.22 * r) * (isLong ? 0.92 : 1.0);
      const sy = (0.28 + 0.20 * r) * (isLong ? 0.88 : 1.0);
      part(arr, 0, -0.02 + r * 0.04, z, sx, sy, detail ? 0.24 : 0.40, bodyCol, emitBase);
    }

    // Graceful S-curved neck, head & sharp beak.
    const neckSteps = isLong ? (detail ? 7 : 4) : (detail ? 3 : 2);
    let headZ = 0.82, headY = 0.08;
    for (let i = 0; i < neckSteps; i++) {
      const u = i / Math.max(1, neckSteps - 1);
      const nz = 0.78 + u * (isLong ? 1.15 : 0.36);
      const ny = 0.06 + (isLong ? Math.sin(u * Math.PI) * 0.14 + u * 0.08 : u * 0.08);
      part(arr, 0, ny, nz, isLong ? 0.15 : 0.22, isLong ? 0.15 : 0.21, isLong ? 0.22 : 0.20, bodyCol, emitBase);
      headZ = nz + 0.14; headY = ny + 0.03;
    }
    part(arr, 0, headY, headZ, 0.24, 0.22, 0.30, bodyCol, emitBase);
    part(arr, 0, headY - 0.01, headZ + 0.26, 0.08, 0.07, isLong ? 0.44 : 0.28, beakCol, isSpirit ? 0.34 : 0);
    if (isCrane) part(arr, 0, headY + 0.13, headZ + 0.01, 0.15, 0.06, 0.16, redCol, 0.08);

    // Fan-shaped tail feathers.
    const tailCount = detail ? 5 : 3;
    for (let i = 0; i < tailCount; i++) {
      const f = (i - (tailCount - 1) * 0.5) / Math.max(1, (tailCount - 1) * 0.5);
      part(arr, f * 0.22, 0.02, -1.08 - (1 - Math.abs(f)) * 0.16, 0.12, 0.05, 0.52, isCrane ? tipCol : bodyCol, emitBase, 0, f * 0.18);
    }

    // Trailing slender legs for cranes & egrets.
    if (isLong && detail) {
      for (const side of [-1, 1]) {
        part(arr, side * 0.09, -0.10, -1.25, 0.045, 0.045, 0.95, isCrane ? tipCol : C('#495057'), 0);
      }
    }

    // Articulated gull-wings: inner arm (bone = ±1) + outer swept hand & feathered primaries (bone = ±2).
    const innerN = detail ? 7 : 4;
    const outerN = detail ? 9 : 5;
    for (const side of [-1, 1]) {
      for (let i = 0; i < innerN; i++) {
        const u = i / (innerN - 1);
        const x = side * (0.24 + u * 1.15);
        const z = 0.16 + u * 0.22; // Slight forward sweep to wrist
        const y = 0.04 + u * 0.10;
        const chord = 0.62 - u * 0.08;
        part(arr, x, y, z, 0.22, 0.075, chord, wingUpper, emitBase, side);
      }
      for (let i = 0; i < outerN; i++) {
        const u = i / (outerN - 1);
        const x = side * (1.39 + u * (isLong ? 1.55 : 1.25));
        const z = 0.38 - Math.pow(u, 1.15) * 1.05; // Swept back primary feathers
        const y = 0.14 - u * 0.08;
        const chord = 0.54 * (1 - u * 0.68);
        const isTip = (isCrane && u > 0.45) || (species === 'gull' && u > 0.65);
        const col = isTip ? tipCol : (isSpirit && u > 0.6 ? tipCol : wingUpper);
        const em = isSpirit ? (0.34 + u * 0.04) : emitBase;
        part(arr, x, y, z, 0.20, 0.055 * (1 - u * 0.3), chord, col, em, side * 2, side * -0.12 * u);
      }
    }
    return arr;
  }

  // =========================================================================
  // 3) MAJESTIC PHOENIX (Dedicated sculpted crest, curved fiery wings, 5 flowing tail ribbons!)
  // =========================================================================
  function buildPhoenixSkin(detail = true) {
    const arr = [];
    const crimson = C('#c73b2b'), vermilion = C('#e4622e'), amber = C('#f09d38'), gold = C('#f7d164'), jade = C('#5cd8c8');

    // Graceful tapered avian body.
    const bN = detail ? 11 : 6;
    for (let i = 0; i < bN; i++) {
      const u = i / (bN - 1), z = -1.1 + u * 2.2, r = Math.sin(u * Math.PI);
      part(arr, 0, r * 0.08, z, 0.44 + 0.30 * r, 0.36 + 0.26 * r, 0.28, i % 3 === 0 ? amber : crimson, 0.14);
      if (detail && r > 0.45) part(arr, 0, -0.22 * r, z, 0.38 * r, 0.10, 0.24, gold, 0.28);
    }
    // Elegant S-curved neck, noble head, golden beak & 3 sweeping crown plumes.
    for (let i = 0; i < 8; i++) {
      const u = i / 7;
      part(arr, 0, 0.12 + Math.sin(u * 2.6) * 0.32 + u * 0.28, 1.0 + u * 1.35, 0.22 - u * 0.04, 0.22 - u * 0.04, 0.24, u > 0.6 ? vermilion : crimson, 0.18);
    }
    part(arr, 0, 0.46, 2.45, 0.32, 0.28, 0.42, vermilion, 0.22);
    part(arr, 0, 0.42, 2.86, 0.10, 0.09, 0.42, gold, 0.34);
    for (let c = -1; c <= 1; c++) {
      for (let j = 0; j < 6; j++) {
        const u = j / 5;
        part(arr, c * (0.06 + u * 0.18), 0.64 + u * 0.56 - u * u * 0.22, 2.38 - u * 0.95, 0.08, 0.07, 0.22, j > 3 ? gold : amber, 0.32);
      }
    }

    // Sweeping two-joint fire wings with feathered primary tips.
    const inN = detail ? 9 : 5, outN = detail ? 12 : 7;
    for (const side of [-1, 1]) {
      for (let i = 0; i < inN; i++) {
        const u = i / (inN - 1);
        const x = side * (0.35 + u * 1.95);
        const z = 0.35 + Math.sin(u * 1.4) * 0.45;
        const y = 0.08 + u * 0.24;
        part(arr, x, y, z, 0.28, 0.11, 1.05 - u * 0.15, crimson, 0.16, side);
        part(arr, x, y + 0.03, z + 0.42, 0.25, 0.09, 0.26, gold, 0.32, side);
        if (detail) part(arr, x, y - 0.02, z - 0.46, 0.22, 0.07, 0.38, vermilion, 0.24, side);
      }
      for (let i = 0; i < outN; i++) {
        const u = i / (outN - 1);
        const x = side * (2.30 + u * 3.15);
        const z = 0.78 - Math.pow(u, 1.25) * 2.15;
        const y = 0.32 - u * 0.14;
        const col = u > 0.62 ? gold : u > 0.28 ? amber : vermilion;
        const em = u > 0.62 ? 0.36 : 0.24;
        // Separated primary feather fingers toward wingtip.
        part(arr, x, y, z, 0.26, 0.08 * (1 - u * 0.3), 0.92 * (1 - u * 0.58), col, em, side * 2, side * -0.18 * u);
        if (detail && i % 2 === 0) {
          part(arr, x + side * 0.14, y - 0.02, z - 0.48 * (1 - u * 0.45), 0.14, 0.05, 0.58 * (1 - u * 0.4), gold, 0.36, side * 2, side * -0.26 * u);
        }
      }
    }
    return arr;
  }

  // =========================================================================
  // 4) LUMINOUS SKY MANTA (Graceful diamond wings, cephalic fins, articulated ribbon tail)
  // =========================================================================
  function buildMantaSkin(detail = true) {
    const arr = [];
    const topC = C('#2d6b85'), midC = C('#4e98b2'), bellyC = C('#e8f2f5'), edgeC = C('#84eef7'), goldC = C('#efd082');

    // Streamlined flattened central disc.
    const zN = detail ? 13 : 7;
    for (let iz = 0; iz < zN; iz++) {
      const u = iz / (zN - 1), z = -2.8 + u * 5.6;
      const r = Math.sin(u * Math.PI);
      const w = 1.9 * r + 0.3;
      part(arr, 0, 0.12, z, w * 1.4, 0.34 * r + 0.14, 0.54, topC, 0.06);
      part(arr, 0, -0.10, z, w * 1.2, 0.18 * r + 0.08, 0.48, bellyC, 0.08);
    }
    // Cephalic horns (head fins) & glowing eyes.
    for (const side of [-1, 1]) {
      for (let j = 0; j < 5; j++) {
        const u = j / 4;
        part(arr, side * (0.95 - u * 0.22), -0.05 + u * 0.12, 2.7 + u * 1.25, 0.18, 0.20, 0.34, midC, 0.10);
      }
      part(arr, side * 1.05, 0.16, 2.45, 0.16, 0.14, 0.18, edgeC, 0.34);

      // Swept diamond pectoral wings with luminous leading edge & star spots.
      const spanN = detail ? 14 : 8;
      for (let i = 0; i < spanN; i++) {
        const u = i / (spanN - 1);
        const x = side * (1.2 + u * 7.2);
        // Leading edge sweeps forward then back to pointed tip; trailing edge curves gracefully inward.
        const zLead = 2.4 - u * 3.1;
        const zTrail = -2.4 + u * 1.5;
        const zMid = (zLead + zTrail) * 0.5;
        const chord = Math.max(0.45, zLead - zTrail);
        const thick = 0.24 * (1 - u * 0.65);
        part(arr, x, 0.04 - u * 0.12, zMid, 0.56, thick, chord, (i % 3 === 0 ? topC : midC), 0.07, side);
        part(arr, x, 0.06 - u * 0.12, zLead, 0.50, thick * 0.8, 0.26, edgeC, 0.32, side);
        if (detail && i % 3 === 1 && u < 0.78) {
          part(arr, x, 0.16 - u * 0.12, zMid + 0.3, 0.20, 0.08, 0.22, i % 2 ? edgeC : goldC, 0.34, side);
        }
      }
    }
    return arr;
  }

  const skins = new Map(), distantSkins = new Map();
  skins.set('whale', buildWhaleSkin(true));
  distantSkins.set('whale', buildWhaleSkin(false));
  skins.set('manta', buildMantaSkin(true));
  distantSkins.set('manta', buildMantaSkin(false));
  skins.set('phoenix', buildPhoenixSkin(true));
  distantSkins.set('phoenix', buildPhoenixSkin(false));
  for (const sp of ['gull', 'egret', 'crane', 'spirit-bird']) {
    skins.set(sp, buildBirdSkin(sp, true));
    distantSkins.set(sp, buildBirdSkin(sp, false));
  }

  const phoenixRibbonCols = [C('#f7d164'), C('#f09d38'), C('#e4622e'), C('#5cd8c8')];
  const mantaTailCol = C('#4e98b2'), mantaTailGlow = C('#84eef7');
  const _pt = new Float64Array(3);

  function drawSkin(push, skin, f, scale, t, type, phase = 0) {
    const actor = f.actor;
    const flap = actor ? actor.flapPhase : t * 3.8;
    const amp = actor ? actor.wingAmplitude : 0.6;
    const cy = Math.cos(f.yaw), sy = Math.sin(f.yaw);
    const cp = Math.cos(f.pitch), sp = Math.sin(f.pitch);
    const cr = Math.cos(f.roll), sr = Math.sin(f.roll);
    const xx = cy * cr + sy * sp * sr, xy = -cy * sr + sy * sp * cr, xz = sy * cp;
    const yx = cp * sr, yy = cp * cr, yz = -sp;
    const zx = -sy * cr + cy * sp * sr, zy = sy * sr + cy * sp * cr, zz = cy * cp;
    const px = f.p[0], py = f.p[1], pz = f.p[2];

    for (let i = 0; i < skin.length; i++) {
      const b = skin[i];
      let x = b.x, y = b.y, z = b.z, pitch = b.pitch, roll = b.roll;

      if (type === 'whale') {
        const u = (12 - z) / 31;
        const phi = t * 1.05 + phase * 7 - u * 3.6;
        y += Math.sin(phi) * (0.14 + u * u * 1.65);
        x += Math.sin(phi * 0.7) * u * 0.30;
        pitch += Math.cos(phi) * u * 0.14;
        if (b.bone === 3) {
          const tail = Math.max(0, (-z - 12) / 10);
          y += Math.sin(t * 1.35 + phase * 5 - tail * 0.75) * tail * 3.2;
          pitch -= Math.cos(t * 1.35 + phase * 5 - tail * 0.75) * tail * 0.28;
        } else if (b.bone === -1 || b.bone === 1) {
          const fin = Math.sin(t * 0.75 + phase * 4 - Math.abs(x) * 0.12) * 0.32;
          y += Math.max(0, Math.abs(x) - 3.0) * Math.sin(fin);
          roll += b.bone * fin;
        }
      } else if (type === 'manta') {
        if (b.bone === -1 || b.bone === 1) {
          const span = Math.max(0, Math.abs(x) - 1.1);
          const wave = t * 1.55 - span * 0.34 + z * 0.22 + phase;
          y += Math.sin(wave) * span * 0.32;
          roll += b.bone * Math.cos(wave) * 0.30;
        }
      } else if (b.bone === -1 || b.bone === 1 || b.bone === -2 || b.bone === 2) {
        // Two-joint bird & phoenix wing articulation (shoulder + delayed wrist flex).
        const side = b.bone > 0 ? 1 : -1;
        const isOuter = Math.abs(b.bone) === 2;
        const elbowX = type === 'phoenix' ? 2.30 : 1.39;
        const rootX = type === 'phoenix' ? 0.35 : 0.24;
        const wInner = Math.sin(flap) * amp;
        if (!isOuter) {
          const span = Math.max(0, Math.abs(x) - rootX);
          x = side * (rootX + span * Math.cos(wInner));
          y += span * Math.sin(wInner);
          roll += side * wInner;
        } else {
          const innerLen = elbowX - rootX;
          const ex = rootX + innerLen * Math.cos(wInner);
          const ey = innerLen * Math.sin(wInner);
          const wOuter = Math.sin(flap - 0.65) * amp * 1.32;
          const outerSpan = Math.max(0, Math.abs(x) - elbowX);
          x = side * (ex + outerSpan * Math.cos(wOuter));
          y += ey + outerSpan * Math.sin(wOuter);
          roll += side * wOuter;
        }
      }

      x *= scale; y *= scale; z *= scale;
      push(
        px + xx * x + xy * y + xz * z,
        py + yx * x + yy * y + yz * z,
        pz + zx * x + zy * y + zz * z,
        b.sx * scale, b.sy * scale, b.sz * scale,
        f.yaw + b.yaw, f.pitch + pitch, f.roll + roll,
        b.col, b.emit
      );
    }
  }

  // Draw flowing trajectory-following ribbons for Phoenix tail & Manta whip tail.
  function drawPhoenixTail(push, a, t, scale) {
    const ribbons = 5, segs = 12;
    const cy = Math.cos(a.yaw), sy = Math.sin(a.yaw);
    for (let s = 0; s < segs; s++) {
      const u = s / (segs - 1);
      const p = Sim.historyPoint(a, 1.8 + s * 1.05, _pt);
      for (let r = 0; r < ribbons; r++) {
        const f = (r - 2) * 0.48;
        const spread = (0.35 + u * 1.55) * scale;
        const swayX = Math.sin(t * 2.2 - u * 4.2 + r * 1.1) * (0.25 + u * 0.7);
        const swayY = Math.cos(t * 1.8 - u * 3.8 + r * 0.9) * (0.18 + u * 0.55);
        const ox = f * spread + swayX;
        const wx = p[0] + cy * ox, wy = p[1] + swayY, wz = p[2] - sy * ox;
        const isTip = s === segs - 1;
        const sz = (isTip ? 0.34 : 0.16 * (1 - u * 0.35)) * scale;
        const col = isTip ? (r % 2 === 0 ? phoenixRibbonCols[3] : phoenixRibbonCols[0]) : phoenixRibbonCols[(r + s) % 3];
        push(wx, wy, wz, sz, sz * 0.55, sz * 2.1, a.yaw, a.pitchAngle, 0, col, isTip ? 0.38 : 0.24);
      }
    }
  }

  function drawMantaTail(push, a, t, scale) {
    const segs = 12;
    for (let s = 0; s < segs; s++) {
      const u = s / (segs - 1);
      const p = Sim.historyPoint(a, 2.8 + s * 0.85, _pt);
      const sway = Math.sin(t * 2.1 - u * 4.5 + a.id) * u * 0.65;
      const w = (0.24 - u * 0.16) * scale;
      push(p[0] + sway, p[1], p[2], w, w * 0.75, 0.85 * scale, a.yaw, a.pitchAngle, 0, s % 3 === 0 ? mantaTailGlow : mantaTailCol, s % 3 === 0 ? 0.32 : 0.12);
    }
  }

  function drawOne(push, actor, t, cam = null) {
    let skin = skins.get(actor.species);
    if (!skin) return;
    if (cam && distantSkins.has(actor.species)) {
      const d = Math.hypot(actor.pos[0] - cam[0], actor.pos[1] - cam[1], actor.pos[2] - cam[2]);
      if (d > (actor.species === 'whale' ? 360 : 185)) skin = distantSkins.get(actor.species);
    }
    drawSkin(push, skin, Sim.frame(actor), actor.scale, t, actor.species, actor.id * 0.37);
    if (actor.species === 'phoenix') drawPhoenixTail(push, actor, t, actor.scale);
    else if (actor.species === 'manta') drawMantaTail(push, actor, t, actor.scale);
  }

  function draw(push, lights, t, night, cam, vp) {
    if (!Sim.initialize()) return;
    const visible = H.ArchipelagoAtmosphere.visible;
    const list = Sim.agents;
    for (let ai = 0; ai < list.length; ai++) {
      const a = list[ai];
      if (a.species === 'dragon') continue;
      if (!visible(a.pos[0], a.pos[1], a.pos[2], a.radius + 10, cam, vp)) continue;
      drawOne(push, a, t, cam);

      // Subtle stardust wake behind whales, phoenixes & spirit-birds.
      if (a.species === 'whale' || a.species === 'phoenix' || a.species === 'spirit-bird') {
        const count = a.species === 'whale' ? 28 : a.species === 'phoenix' ? 22 : 8;
        const startLag = a.species === 'whale' ? 20 : 3;
        for (let i = 0; i < count; i++) {
          const p = Sim.historyPoint(a, startLag + i * 0.85, _pt);
          const fade = 1 - i / count;
          const sz = (a.species === 'whale' ? 0.18 : 0.11) * fade;
          const x = p[0] + Math.sin(i * 2.4 + t) * fade * 0.8;
          const y = p[1] + Math.cos(i * 2.2 + t) * fade * 0.6;
          push(x, y, p[2], sz, sz, sz, 0, 0, 0, pal[i % 3 ? 7 : 9], 0.36 * fade);
        }
      }
      // Graceful whale spout mist during breaching.
      if (a.species === 'whale' && a.state === 'breach') {
        for (let j = 0; j < 14; j++) {
          const u = (a.age * 0.65 + j / 14) % 1;
          const s = 0.14 + (1 - u) * 0.20;
          H.Engine.addLuminousBox(
            a.pos[0] + Math.sin(j * 2.4) * u * 1.4,
            a.pos[1] + 2.6 + u * 6.5,
            a.pos[2] + Math.cos(j * 2.4) * u * 1.4,
            s, s * 0.8, s, 0, 0, 0, pal[8], Math.sin(u * Math.PI) * 0.18
          );
        }
      }
    }
  }

  const bodyFrame = (t, a) => Sim.frame(a);
  H.SkyLife = {
    draw, drawOne, drawSkin, skins, distantSkins,
    whaleSkin: skins.get('whale'), whaleDistant: distantSkins.get('whale'),
    bodyFrame, whales: Sim.whales, birds: Sim.birds, mantas: Sim.mantas, jellies: Sim.jellies, insects: Sim.insects
  };
})();
