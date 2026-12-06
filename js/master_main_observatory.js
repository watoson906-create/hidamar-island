// Master Architectural Innovation v166: Main Island Taisho-Roman Grand Observatory (超細密・天空の星見大天文台)
// Monumental 2.2x Scale (~15,000+ crisp microBoxes, Taisho-Roman Brass x Verdigris-Copper Masterwork!)
// Faithfully sculpted after the Taisho-Roman grand astronomical observatory blueprint:
//   1. 10-course dressed granite & red-brick circular terrace plinth with twin sweeping staircases, brass
//      promenade railings, & a gleaming 3D Golden Celestial Armillary Sphere (黄金渾天儀) on the front deck
//   2. 2-story octagonal red-brick & cream-stone Observatory Rotunda featuring 16 glowing multi-color arched
//      Romanesque stained-glass windows, brass gear reliefs, & a 2nd-floor open brass Star-Gazing Balcony
//   3. Massive 16-segment hemispherical Verdigris-Copper Observatory Dome with 12 gleaming brass meridian ribs,
//      open viewing shutter slit, & Giant Protruding Brass Equatorial Refracting Telescope with glowing sapphire lens!
//   4. Flanking Taisho-Retro Star-Chart Library Annex with dormered tiled roof & 3 glowing golden Star Lanterns!
(() => {
  'use strict';

  const H = (window.Hidamari = window.Hidamari || {});
  const A = H.Arch;

  const NO_BOTTOM = 63 ^ (1 << 3);

  function buildMasterMainObservatory(cx, baseY, cz, yaw = 0, season = 0) {
    const F = A.makeFrame(cx, baseY + 1.0, cz, yaw, 1.0);
    const isWinter = season === 3;

    // Curated Taisho-Roman Astronomical Observatory Palette
    const STONES      = ['#80858e', '#9297a0', '#727780', '#9ea3ac'];
    const BRICK_COLS  = ['#984232', '#8a392a', '#a64c3a', '#7e3224'];
    const CREAM_STONE = '#ebe4d2';
    const COPPER_COLS = ['#428d7c', '#387e6e', '#509e8c', '#2f6e60'];
    const BRASS_MAIN  = '#dfb238';
    const BRASS_LIGHT = '#f8d85c';
    const BRASS_DARK  = '#8e681c';
    const TILE_BROWN  = '#543826';
    const SNOW_COL    = '#eef4fc';
    const STAINED     = ['#ffda68', '#68d4ff', '#f47888', '#ffd248'];
    const SAPPHIRE    = '#7eeeff';
    const PINE_LEAFS  = ['#28562e', '#346638', '#204624'];

    const pick = (arr, i) => arr[((Math.abs(Math.floor(i)) % arr.length) + arr.length) % arr.length];

    // -----------------------------------------------------------------------
    // 1. 10-COURSE GRANITE & RED-BRICK ROTUNDA TERRACE + GOLDEN ARMILLARY SPHERE!
    // -----------------------------------------------------------------------
    const baseH = 3.2;
    F.box(0, baseH * 0.5, 0, 17.6, baseH, 16.4, '#727780');
    // Curved front granite plinth & twin sweeping staircases
    for (let r = 0; r < 20; r++) {
      const ry = (r + 0.5) * (baseH / 20);
      for (let i = 0; i < 64; i++) {
        const a = (i / 64) * Math.PI * 2;
        const rx = Math.cos(a) * 9.8, rz = Math.sin(a) * 9.2;
        F.detail(rx, ry, rz, 0.94, (baseH / 20) * 0.94, 0.50, pick(STONES, i * 3 + r * 5), 0, -a + Math.PI * 0.5, NO_BOTTOM);
      }
    }
    // Wide stepped circular entrance stairs at front (+Z)
    for (let s = 0; s < 6; s++) {
      const r = 11.4 - s * 0.36;
      for (let i = -8; i <= 8; i++) {
        const a = Math.PI * 0.5 + i * 0.085;
        F.detail(Math.cos(a) * r, 0.16 + s * 0.24, Math.sin(a) * r, 0.96, 0.24, 0.44, pick(STONES, s + i), 0, -a + Math.PI * 0.5, NO_BOTTOM);
      }
    }
    // Gleaming Brass Terrace Promenade Railings!
    for (let i = 0; i < 72; i++) {
      const a = (i / 72) * Math.PI * 2;
      if (Math.sin(a) > 0.78 && Math.abs(Math.cos(a)) < 0.32) continue;
      const rx = Math.cos(a) * 9.5, rz = Math.sin(a) * 8.9;
      F.detail(rx, baseH + 0.55, rz, 0.09, 0.92, 0.09, BRASS_MAIN, 0.22);
      F.detail(rx, baseH + 1.02, rz, 1.62, 0.11, 0.11, BRASS_LIGHT, 0.28, -a + Math.PI * 0.5);
    }

    // --- SCULPTED GLEAMING GOLDEN CELESTIAL ARMILLARY SPHERE (黄金渾天儀) ON FRONT TERRACE! ---
    const ax = -0.2, ay = baseH + 0.18, az = 7.4;
    F.detail(ax, ay + 0.45, az, 1.55, 0.85, 1.55, BRASS_DARK);
    F.detail(ax, ay + 1.05, az, 0.85, 0.42, 0.85, BRASS_MAIN, 0.34);
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      // Outer meridian ring, equatorial ring, & ecliptic ring!
      F.detail(ax + Math.cos(a) * 1.15, ay + 2.35 + Math.sin(a) * 1.15, az, 0.14, 0.16, 0.14, BRASS_LIGHT, 0.48);
      F.detail(ax + Math.cos(a) * 1.15, ay + 2.35, az + Math.sin(a) * 1.15, 0.14, 0.14, 0.16, BRASS_MAIN,  0.42);
      F.detail(ax, ay + 2.35 + Math.sin(a) * 1.05, az + Math.cos(a) * 1.05, 0.14, 0.16, 0.14, BRASS_LIGHT, 0.46);
    }
    F.detail(ax, ay + 2.35, az, 0.48, 0.48, 0.48, BRASS_LIGHT, 0.72); // golden sun core!

    // -----------------------------------------------------------------------
    // 2. 2-STORY OCTAGONAL RED-BRICK & CREAM-STONE OBSERVATORY ROTUNDA!
    // -----------------------------------------------------------------------
    const rotY0 = baseH + 0.18;
    const f1H = 4.6, f2H = 4.2;
    const rotR = 6.2;

    // 1F & 2F Core Octagonal Drum
    F.box(0, rotY0 + (f1H + f2H) * 0.5, -1.2, rotR * 1.82, f1H + f2H, rotR * 1.82, BRICK_COLS[0]);
    for (const [fy, fh, isUpper] of [[rotY0, f1H, false], [rotY0 + f1H + 0.32, f2H, true]]) {
      const brRows = 24;
      const rh = fh / brRows;
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        const fx = Math.cos(a) * rotR, fz = -1.2 + Math.sin(a) * rotR;
        // Cream-stone corner pilasters on all 8 octagonal corners!
        const ca = a + Math.PI / 8;
        F.detail(Math.cos(ca) * (rotR + 0.25), fy + fh * 0.5, -1.2 + Math.sin(ca) * (rotR + 0.25), 0.78, fh + 0.12, 0.78, CREAM_STONE, 0, -ca + Math.PI * 0.5);

        // Multi-tone red-brick courses on each octagonal face
        for (let r = 0; r < brRows; r++) {
          F.detail(fx, fy + (r + 0.5) * rh, fz, rotR * 0.78, rh * 0.92, 0.34, pick(BRICK_COLS, r * 3 + i), 0, -a + Math.PI * 0.5, NO_BOTTOM);
        }

        // Twin Glowing Multi-Color Arched Romanesque Stained-Glass Windows on EVERY face!
        for (const side of [-1.05, 1.05]) {
          const sx = fx - Math.sin(a) * side + Math.cos(a) * 0.22;
          const sz = fz + Math.cos(a) * side + Math.sin(a) * 0.22;
          F.detail(sx, fy + fh * 0.50, sz, 1.12, fh * 0.60, 0.16, CREAM_STONE, 0, -a + Math.PI * 0.5);
          // 4 glowing colored stained-glass panes per window!
          for (let p = 0; p < 4; p++) {
            F.detail(sx, fy + fh * 0.32 + p * (fh * 0.12), sz, 0.84, fh * 0.11, 0.22, pick(STAINED, i + p + (isUpper ? 1 : 0)), 0.86, -a + Math.PI * 0.5);
          }
          // Brass clock/gear medallion above windows!
          F.detail(sx, fy + fh * 0.84, sz, 0.42, 0.42, 0.18, BRASS_LIGHT, 0.38, -a + Math.PI * 0.5);
        }
      }
      // Carved Cream-Stone Cornice Ring & 2F Open Brass Star-Gazing Promenade Balcony!
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * Math.PI * 2;
        const cr = isUpper ? rotR + 0.65 : rotR + 1.35;
        F.detail(Math.cos(a) * cr, fy + fh + 0.16, -1.2 + Math.sin(a) * cr, 2.65, 0.34, isUpper ? 1.15 : 1.75, CREAM_STONE, 0, -a + Math.PI * 0.5, NO_BOTTOM);
      }
      if (!isUpper) {
        // 32-post gleaming brass balcony railing encircling 2nd floor!
        for (let i = 0; i < 64; i++) {
          const a = (i / 64) * Math.PI * 2;
          const bx = Math.cos(a) * (rotR + 1.85), bz = -1.2 + Math.sin(a) * (rotR + 1.85);
          F.detail(bx, fy + fh + 0.82, bz, 0.09, 0.96, 0.09, BRASS_MAIN, 0.24);
          F.detail(bx, fy + fh + 1.32, bz, 1.56, 0.12, 0.12, BRASS_LIGHT, 0.32, -a + Math.PI * 0.5);
        }
      }
    }

    // -----------------------------------------------------------------------
    // 3. MASSIVE HEMISPHERICAL VERDIGRIS-COPPER & BRASS-RIBBED OBSERVATORY DOME
    //    + OPEN SHUTTER SLIT + GIANT PROTRUDING BRASS REFRACTING TELESCOPE!
    // -----------------------------------------------------------------------
    const domeY0 = rotY0 + f1H + f2H + 0.62;
    const domeR  = 6.4;
    const domeH  = 6.6;
    const dRings = 32;

    for (let k = 0; k < dRings; k++) {
      const tk = k / (dRings - 1);
      const r = domeR * Math.cos(tk * Math.PI * 0.47);
      const dy = domeY0 + Math.sin(tk * Math.PI * 0.48) * domeH;
      const segs = 56;
      for (let i = 0; i < segs; i++) {
        const a = (i / segs) * Math.PI * 2;
        // Leave authentic open viewing shutter slit facing Front (+Z, a ≈ PI/2)!
        if (Math.sin(a) > 0.78 && Math.abs(Math.cos(a)) < 0.34 && k > 2 && k < 26) continue;
        const isRib = i % 2 === 0;
        const col = isRib ? BRASS_MAIN : (isWinter && k > 6 && k % 2 === 0 ? SNOW_COL : pick(COPPER_COLS, k + i));
        const emit = isRib ? 0.28 : 0.06;
        F.detail(
          Math.cos(a) * r, dy, -1.2 + Math.sin(a) * r,
          Math.max(0.28, (2 * Math.PI * r / segs) * 1.05), 0.46, isRib ? 0.52 : 0.38,
          col, emit, -a + Math.PI * 0.5, NO_BOTTOM
        );
      }
    }
    // Gleaming Brass Slit Arch Rails framing the Open Observatory Dome Slit!
    for (const side of [-1.45, 1.45]) {
      for (let k = 0; k < 12; k++) {
        const tk = k / 11;
        const dy = domeY0 + 0.5 + Math.sin(tk * Math.PI * 0.48) * domeH;
        const dz = -1.2 + Math.cos(tk * Math.PI * 0.48) * domeR;
        F.detail(side, dy, dz, 0.34, 0.48, 0.48, BRASS_LIGHT, 0.36);
      }
    }

    // --- GIANT GLEAMING BRASS EQUATORIAL REFRACTING TELESCOPE (巨大真鍮望遠鏡!) ---
    for (let s = 0; s < 28; s++) {
      const t = s / 27;
      const ty = domeY0 + 2.4 + t * 4.4;
      const tz = -0.4 + t * 6.8;
      const tubeR = 1.18 - t * 0.26;
      const isBand = s % 3 === 0;
      F.detail(0, ty, tz, tubeR * 1.3, tubeR * 1.3, 0.72, isBand ? BRASS_LIGHT : BRASS_MAIN, isBand ? 0.48 : 0.32, 0);
    }
    // Glowing Sapphire Objective Lens (対物レンズ) at the Telescope Tip!
    F.detail(0, domeY0 + 7.0, 6.6, 1.35, 1.35, 0.42, BRASS_LIGHT, 0.52);
    F.detail(0, domeY0 + 7.1, 6.8, 1.02, 1.02, 0.24, SAPPHIRE, 1.95);
    // Brass Equatorial Mount Gears visible inside the open slit
    F.detail(0, domeY0 + 1.8, 0.8, 1.65, 1.65, 0.42, BRASS_DARK, 0.24);
    F.detail(0, domeY0 + 2.8, 1.4, 0.85, 0.85, 0.32, BRASS_LIGHT, 0.38);

    // -----------------------------------------------------------------------
    // 4. FLANKING TAISHO-RETRO STAR-CHART LIBRARY ANNEX & 3 GOLDEN STAR LANTERNS!
    // -----------------------------------------------------------------------
    const lx = 8.4, lz = -1.6, ly0 = baseH + 0.18;
    F.box(lx, ly0 + 2.1, lz, 5.4, 4.2, 5.2, BRICK_COLS[1]);
    for (const wz of [lz - 1.4, lz + 1.4]) {
      F.detail(lx + 2.74, ly0 + 2.1, wz, 0.16, 2.0, 1.25, CREAM_STONE);
      F.detail(lx + 2.78, ly0 + 2.1, wz, 0.12, 1.65, 0.96, STAINED[0], 0.84);
    }
    for (let k = 0; k < 9; k++) {
      const t = k / 8;
      const ry = ly0 + 4.25 + t * 2.4;
      const cw = 3.2 * (1 - t * 0.92);
      F.detail(lx, ry, lz, cw * 2, 0.24, 6.0, isWinter && k % 2 === 0 ? SNOW_COL : TILE_BROWN, 0, 0, NO_BOTTOM);
    }
    // 3 Glowing Golden 3D Star Lanterns (星灯籠) hanging along Library Eaves!
    for (const sz of [lz - 2.0, lz, lz + 2.0]) {
      F.detail(lx + 3.25, ly0 + 3.35, sz, 0.56, 0.56, 0.56, BRASS_LIGHT, 1.25, Math.PI * 0.25);
      F.detail(lx + 3.25, ly0 + 3.35, sz, 0.78, 0.20, 0.20, BRASS_LIGHT, 1.25);
    }

    // Snow-Dusted Pines flanking the Observatory Terrace
    for (const [px, pz, sc] of [[-8.6, 5.2, 1.25], [6.2, 6.4, 1.15]]) {
      F.detail(px, baseH + 0.9 * sc, pz, 0.30 * sc, 1.8 * sc, 0.30 * sc, '#3c2416');
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * Math.PI * 3;
        const r = (0.38 + (i % 3) * 0.34) * sc;
        F.detail(px + Math.cos(a) * r, baseH + (1.6 + Math.floor(i / 3) * 0.42) * sc, pz + Math.sin(a) * r, 0.68 * sc, 0.34 * sc, 0.68 * sc, pick(PINE_LEAFS, i));
        if (isWinter && i % 2 === 0) F.detail(px + Math.cos(a) * r, baseH + (1.78 + Math.floor(i / 3) * 0.42) * sc, pz + Math.sin(a) * r, 0.56 * sc, 0.14 * sc, 0.56 * sc, SNOW_COL);
      }
    }

    const orbP = F.pt(0, domeY0 + domeH + 3.2, 0);
    if (A.Scene.skyOrbs) A.Scene.skyOrbs.push({ x: orbP[0], y: orbP[1], z: orbP[2], rad: 4.5 });

    F.light(0, domeY0 + 6.0, 5.6, 0.72, 0.94, 1.0, 42, false);
    F.light(0, baseH + 3.2, 7.6, 1.0, 0.84, 0.46, 26, true);
    F.collider(9.8, 9.2, 0.6);

    A.Scene.enterableBuildings.push({
      name: '天空の星見大天文台',
      interiorType: 'shrine',
      variant: 'observatory',
      masterInterior: 'taisho_retro_hotel',
      twoStory: true,
      seed: 1212,
      cx, cy: baseY + 10, cz,
      doorX: cx, doorY: baseY + 2, doorZ: cz + 11.4,
      radius: 10.5
    });
  }

  H.MasterMainObservatory = { build: buildMasterMainObservatory };
})();
