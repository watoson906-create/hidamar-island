// Master Ultra-Fine Kyoto Senmaida Terraced Paddies, Vermilion Floating Ukimido & Strolling Promenade (v102)
// ZERO thin flat ground patches (ZERO Z-fighting!), ZERO waterwheel/mill overlap (+0.47m shaft clearance!):
// 1. Philosophy-Path Observation Promenade (棚田見晴らし遊歩道):
//    - 3 Projecting Wooden Observation Decks (抜けた手すり・赤い野点傘・床几ベンチ・行灯)
//    - 3 Elevated Timber-Framed Mini Karesansui Gravel Pockets, 3D Mossy Rock Groups, Clipped Azaleas, Maples & Lanterns
// 2. Dramatic 3D Golden × Fresh-Green × Mirror-Water Senmaida Terraces (立体千枚田):
//    - Tiers 1 & 3: Lush Golden Ripe Rice Sheaves (ふさふさの黄金稲穂, 0.78-1.08m tall!)
//    - Tiers 0 & 4: Vibrant Fresh-Green Young Rice Tufts (若草色の早苗)
//    - Tier 2: Open Gleaming Mirror-Water Tier reflecting the Vermilion Ukimido Pavilion
//    - Cut-stone embankments + rounded grass bunds + bamboo irrigation spouts + water splashes + Hazakake + Scarecrows + Herons
// 3. Vermilion Floating Ukimido Pavilion (水上・朱塗り浮見堂, ~4,800 microBoxes) + Walkable Wooden Boardwalk (水上木道)
// 4. Non-Colliding Thatched Watermill Cottage (茅葺き水車小屋: exact +0.47m clearance from rotating wheel rim!)
(() => {
  'use strict';

  const H = (window.Hidamari = window.Hidamari || {});
  const { lerp, hash3, hexToRgb } = H.Math;
  const A = H.Arch;

  const NO_BOTTOM = 63 ^ (1 << 3);
  const CEDAR_DARK = '#3a2214';
  const CEDAR_MID  = '#583722';
  const CEDAR_WARM = '#72492c';
  const PLANK_COLS = ['#6b4528', '#754d2e', '#613e23', '#7b5332'];
  const VERM       = '#c42c24';
  const VERM_DARK  = '#8e1e18';
  const TILE_DARK  = '#2a303a';
  const TILE_MID   = '#39414f';
  const TILE_RIB   = '#4b5565';
  const TILE_CAP   = '#647082';
  const GOLD_LIGHT = '#ebc246';
  const WASHI      = '#ffda88';
  const STONES     = ['#767c84', '#868b94', '#697078', '#9499a2', '#7e8480'];

  function addBox(cx, cy, cz, sx, sy, sz, hex, emit = 0, yaw = 0, ao = 0.96, faces = 63) {
    A.Scene.microBoxes.push({
      cx, cy, cz, sx, sy, sz, yaw, pitch: 0, roll: 0,
      col: hexToRgb(hex), emit, ao, faces
    });
  }

  // ---------------------------------------------------------------------------
  // A. NON-COLLIDING THATCHED WATERMILL COTTAGE (茅葺き水車小屋: +0.47m clear of rotating wheel!)
  //    Waterwheel is at (wwX, wwY, wwZ), wheel west rim outer face is at wwX - 1.08.
  //    Cottage centered at millX = wwX - 4.75 with hw = 3.20 -> East wall at wwX - 1.55 (+0.47m clear!).
  // ---------------------------------------------------------------------------
  function buildWatermillCottage(wwX, wwY, wwZ, groundY) {
    const millX = wwX - 5.00, millZ = wwZ;
    const F = A.makeFrame(millX, groundY, millZ, 0, 1.0);
    const hw = 3.20, hd = 3.10, h1 = 3.35;
    const pH = Math.max(1.2, (wwY - groundY) - 0.55);

    // Dressed stone foundation pier supporting the cottage cleanly above the stream bank
    F.detail(0, pH * 0.5, 0, hw * 2 + 0.16, pH, hd * 2 + 0.24, '#6b7078', 0, 0, NO_BOTTOM);
    for (let x = -hw + 0.4; x <= hw - 0.4; x += 1.25) {
      F.detail(x, pH * 0.5, hd + 0.16, 1.10, pH * 0.82, 0.12, STONES[Math.abs(Math.round(x * 3)) % STONES.length]);
      F.detail(x, pH * 0.5, -(hd + 0.16), 1.10, pH * 0.82, 0.12, STONES[Math.abs(Math.round(x * 3) + 1) % STONES.length]);
    }
    const y1 = pH + 0.04;
    // Cedar timber walls + recessed warm plaster band + corner pillars
    F.detail(0, y1 + h1 * 0.5, 0, (hw - 0.10) * 2, h1, (hd - 0.10) * 2, '#4a2f1d', 0, 0, NO_BOTTOM);
    F.detail(0, y1 + h1 - 0.52, 0, (hw - 0.06) * 2, 0.92, (hd - 0.06) * 2, '#e8dec6', 0, 0, NO_BOTTOM);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      F.detail(sx * hw, y1 + h1 * 0.5, sz * hd, 0.28, h1, 0.28, CEDAR_DARK);
    }
    // Drive-shaft bearing housing on East wall (+X) + horizontal timber axle extending cleanly to waterwheel hub!
    const axleLocalY = wwY - groundY;
    F.detail(hw + 0.08, axleLocalY, 0, 0.26, 0.92, 0.92, '#3a2214');
    F.detail(hw + 1.85, axleLocalY, 0, 3.40, 0.36, 0.36, '#563620'); // Clean axle beam to waterwheel center!
    // Front wooden sliding door + glowing kumiko lattice window + hanging warm lantern
    F.detail(-1.1, y1 + 1.25, hd + 0.06, 1.75, 2.30, 0.14, CEDAR_DARK);
    for (let dx = -0.68; dx <= 0.69; dx += 0.34) F.detail(-1.1 + dx, y1 + 1.25, hd + 0.14, 0.08, 2.15, 0.06, CEDAR_WARM);
    F.detail(1.25, y1 + 1.55, hd + 0.06, 1.80, 1.35, 0.10, WASHI, 0.28);
    for (let dx = -0.72; dx <= 0.73; dx += 0.36) F.detail(1.25 + dx, y1 + 1.55, hd + 0.14, 0.07, 1.40, 0.07, CEDAR_DARK);
    F.detail(1.25, y1 + 1.55, hd + 0.14, 1.86, 0.08, 0.07, CEDAR_DARK);
    A.buildPaperLantern(F, -2.30, y1 + 2.38, hd + 0.55, 0.32, 0.48, '#ffd278', 0.32);

    // Stacked Straw Rice Bales (積み米俵) under the front-left eave (well clear of the wheel!)
    for (const [bx, by, bz] of [[-1.6, 0.34, hd + 0.68], [-0.65, 0.34, hd + 0.68], [-1.12, 0.90, hd + 0.68]]) {
      F.detail(bx, y1 + by, bz, 0.86, 0.52, 0.54, '#cfa85a');
      for (const rx of [-0.26, 0, 0.26]) F.detail(bx + rx, y1 + by, bz, 0.06, 0.56, 0.58, '#8a6830');
    }

    // Layered Curved Thatched Roof (18 layers — asymmetrically trimmed on East +X side so eave stays +0.25m clear of wheel!)
    const trY = y1 + h1 + 0.06;
    const thatchCols = ['#74583c', '#826444', '#664c34', '#8e6e4c'];
    const rLeft = hw + 1.25, rRight = hw + 0.20, rHD = hd + 1.35;
    for (let t = 0; t < 18; t++) {
      const u = t / 17;
      const xMin = lerp(-rLeft, -1.6, Math.pow(u, 1.12));
      const xMax = lerp(rRight,  1.2, Math.pow(u, 1.12));
      const cCX = (xMin + xMax) * 0.5, cHW = (xMax - xMin) * 0.5;
      const cHD = lerp(rHD, 0.44, Math.pow(u, 1.06));
      const cy = trY + t * 0.20;
      F.detail(cCX, cy, 0, (cHW - 0.12) * 2, 0.22, (cHD - 0.12) * 2, thatchCols[t % 4], 0, 0, NO_BOTTOM);
      const nX = Math.max(8, Math.round(cHW * 5.6));
      for (let i = 0; i <= nX; i++) {
        const rx = lerp(xMin + 0.08, xMax - 0.08, i / nX);
        for (const s2 of [-1, 1]) F.detail(rx, cy + 0.04, s2 * (cHD + 0.02), 0.25, 0.17, 0.20, thatchCols[(t + i) % 4], 0, 0, NO_BOTTOM);
      }
      const nZ = Math.max(6, Math.round(cHD * 5.4));
      for (let i = 0; i <= nZ; i++) {
        const rz = lerp(-(cHD - 0.08), cHD - 0.08, i / nZ);
        F.detail(xMin - 0.02, cy + 0.04, rz, 0.20, 0.17, 0.25, thatchCols[(t + i + 2) % 4], 0, 0, NO_BOTTOM);
        F.detail(xMax + 0.02, cy + 0.04, rz, 0.20, 0.17, 0.25, thatchCols[(t + i + 1) % 4], 0, 0, NO_BOTTOM);
      }
    }
    const topY = trY + 18 * 0.20;
    F.detail(-0.2, topY + 0.14, 0, 3.2, 0.34, 0.90, '#4a3622');
    for (let k = -3; k <= 3; k++) F.detail(-0.2 + k * 0.48, topY + 0.32, 0, 0.12, 0.16, 1.16, '#b8964a');
  }

  // ---------------------------------------------------------------------------
  // B. VERMILION FLOATING UKIMIDO PAVILION (水上・朱塗り浮見堂: ~4,800 microBoxes!)
  // ---------------------------------------------------------------------------
  function buildFloatingUkimido(cx, waterY, cz) {
    const F = A.makeFrame(cx, waterY, cz, 0, 1.0);
    const hw = 4.8, hd = 4.8, deckY = 1.25, hallH = 4.6;

    // 1) Stout Cedar Water Pilings & Cross-Bracing rising from the Mirror-Water Paddy
    for (let x = -hw + 0.6; x <= hw - 0.6; x += 2.8) {
      for (let z = -hd + 0.6; z <= hd - 0.6; z += 2.8) {
        if (Math.abs(x) < 2.0 && Math.abs(z) < 2.0) continue;
        F.detail(x, deckY * 0.5 - 0.35, z, 0.36, deckY + 0.8, 0.36, CEDAR_DARK);
      }
    }
    F.detail(0, deckY - 0.14, 0, hw * 2 + 0.3, 0.24, hd * 2 + 0.3, CEDAR_DARK, 0, 0, NO_BOTTOM);
    // Plank-by-plank cedar veranda deck
    const nP = 22, pw = (hw * 2 + 0.4) / nP;
    for (let i = 0; i < nP; i++) {
      F.detail(-(hw + 0.2) + (i + 0.5) * pw, deckY + 0.06, 0, pw - 0.04, 0.14, hd * 2 + 0.3, PLANK_COLS[i % 4], 0, 0, NO_BOTTOM);
    }

    // 2) 4-Side Open Vermilion Koran Railing (抜けた朱塗り高欄) w/ Golden Giboshi Caps (north/east entry openings!)
    for (let f = 0; f < 4; f++) {
      const ang = f * Math.PI * 0.5, s = Math.sin(ang), c = Math.cos(ang);
      const out = hw + 0.08;
      for (let i = -5; i <= 5; i++) {
        const u = i * 0.92;
        if ((f === 2 || f === 1) && Math.abs(u) < 1.55) continue; // North & East boardwalk openings!
        const lx = u * c + out * s, lz = -u * s + out * c;
        F.detail(lx, deckY + 0.52, lz, 0.11, 0.80, 0.11, VERM_DARK);
        if (Math.abs(i) === 5) F.detail(lx, deckY + 1.06, lz, 0.22, 0.18, 0.22, GOLD_LIGHT, 0.18);
      }
      if (f === 2 || f === 1) {
        for (const sd of [-1, 1]) {
          const u = sd * 3.35, lx = u * c + out * s, lz = -u * s + out * c;
          const sx = Math.abs(s) > 0.5 ? 0.16 : 3.2, sz = Math.abs(s) > 0.5 ? 3.2 : 0.16;
          F.detail(lx, deckY + 0.94, lz, sx, 0.14, sz, VERM);
          F.detail(lx, deckY + 0.52, lz, sx, 0.08, sz, VERM_DARK);
        }
      } else {
        const lx = out * s, lz = out * c;
        const sx = Math.abs(s) > 0.5 ? 0.16 : hw * 2 + 0.36, sz = Math.abs(s) > 0.5 ? hd * 2 + 0.36 : 0.16;
        F.detail(lx, deckY + 0.94, lz, sx, 0.14, sz, VERM);
        F.detail(lx, deckY + 0.52, lz, sx, 0.08, sz, VERM_DARK);
      }
    }

    // 3) 12 Vermilion Pavilion Pillars, Tatami Tea Seating, 2-Tier Tokyō Brackets & 8 Warm Hanging Lanterns!
    const pHW = 3.2;
    F.detail(0, deckY + 0.18, 0, pHW * 1.75, 0.14, pHW * 1.75, '#b8b474'); // Tatami center
    F.detail(0, deckY + 0.56, 0, 1.9, 0.44, 1.2, '#361a12');               // Low lacquer tea table
    for (const sx of [-1, 0, 1]) for (const sz of [-1, 0, 1]) {
      if (sx === 0 && sz === 0) continue;
      if ((sx === 0 && sz === -1) || (sx === 1 && sz === 0)) continue; // Open entries
      const px = sx * pHW, pz = sz * pHW;
      F.detail(px, deckY + hallH * 0.5, pz, 0.34, hallH, 0.34, VERM);
      F.detail(px, deckY + hallH - 0.36, pz, 0.62, 0.18, 0.62, VERM_DARK);
      F.detail(px, deckY + hallH - 0.14, pz, 0.94, 0.18, 0.94, VERM);
    }
    // Overhead vermilion tie-beams + 8 glowing warm hanging lanterns (吊り灯籠)
    for (const s2 of [-1, 1]) {
      F.detail(0, deckY + hallH - 0.25, s2 * pHW, pHW * 2 + 0.5, 0.28, 0.28, VERM);
      F.detail(s2 * pHW, deckY + hallH - 0.25, 0, 0.28, 0.28, pHW * 2 + 0.5, VERM);
      A.buildPaperLantern(F, s2 * (pHW + 0.4), deckY + hallH - 1.05,  pHW + 0.4, 0.36, 0.54, '#ffd278', 0.32);
      A.buildPaperLantern(F, s2 * (pHW + 0.4), deckY + hallH - 1.05, -(pHW + 0.4), 0.36, 0.54, '#ffd278', 0.32);
    }

    // 4) ULTRA-FINE DEEP-CURVED HOGYO HON-GAWARA PYRAMIDAL ROOF (~4,400 microBoxes!) + GOLDEN FINIAL (宝珠)!
    const yEave = deckY + hallH + 0.08;
    const eave = 2.6, rHW = pHW + eave;
    // Full 4-side underside rafters (扇垂木)
    for (let i = 0; i <= 20; i++) {
      const u = lerp(-(rHW - 0.25), rHW - 0.25, i / 20);
      for (const s2 of [-1, 1]) {
        F.detail(u, yEave - 0.08, s2 * (pHW + eave * 0.52), 0.11, 0.13, eave * 0.94, CEDAR_WARM);
        F.detail(s2 * (pHW + eave * 0.52), yEave - 0.08, u, eave * 0.94, 0.13, 0.11, CEDAR_WARM);
      }
    }
    // Inner solid stepped dark-tile core (strictly inset -0.14m from wave ribs)
    const tiers = 10, stepH = 0.38, rBaseY = yEave + 0.12;
    let topY = rBaseY;
    for (let i = 0; i < tiers; i++) {
      const u = i / (tiers - 1);
      const curve = Math.pow(u, 1.24) - 0.04 * Math.sin(u * Math.PI);
      const cHW = lerp(rHW - 0.14, 0.45, curve);
      const y = rBaseY + i * stepH;
      F.detail(0, y, 0, cHW * 2, stepH + 0.04, cHW * 2, i % 2 ? TILE_DARK : TILE_MID, 0, 0, NO_BOTTOM);
      topY = y + stepH * 0.5;
    }
    // 4-Side Ultra-Fine Hon-gawara Wave Ribs + Circular Eave Caps + Upturned Corners!
    const ribN = 68, nBands = 16, liftMax = 0.72;
    for (let f = 0; f < 4; f++) {
      const ang = f * Math.PI * 0.5, s = Math.sin(ang), c = Math.cos(ang);
      for (let k = 0; k <= ribN; k++) {
        const frac = (k / ribN) * 2 - 1;
        const lift = Math.pow(Math.abs(frac), 2.5) * liftMax;
        for (let b = 0; b < nBands; b++) {
          const u0 = b / nBands;
          const curve = Math.pow(u0, 1.22) - 0.04 * Math.sin(u0 * Math.PI);
          const cHW = lerp(rHW, 0.62, curve);
          const along = frac * (cHW - 0.18);
          if (Math.abs(along) > cHW - 0.10) continue;
          const by = rBaseY + b * (tiers * stepH / nBands) + 0.18 + lift * (1.0 - b / (nBands + 1));
          const bDepth = Math.max(0.36, (rHW - 0.50) / nBands * 1.08);
          const out = cHW - bDepth * 0.36 + 0.06;
          const lx = along * c + out * s, lz = -along * s + out * c;
          const sx = Math.abs(s) > 0.5 ? bDepth : 0.19, sz = Math.abs(s) > 0.5 ? 0.19 : bDepth;
          F.detail(lx, by, lz, sx, 0.14, sz, (k + b) % 2 ? TILE_RIB : TILE_MID, 0, 0, NO_BOTTOM);
        }
        const cx2 = frac * (rHW - 0.14), out2 = rHW + 0.07;
        F.detail(cx2 * c + out2 * s, rBaseY + 0.08 + lift, -cx2 * s + out2 * c, 0.22, 0.22, 0.22, TILE_CAP);
      }
    }
    // 4 Curved Hip Ridges (隅棟) + Crowning Golden Hogyo Finial (露盤・宝珠)!
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      for (let k = 0; k < 8; k++) {
        const uk = k / 7;
        const hx = sx * lerp(0.55, rHW + 0.24, uk);
        const hz = sz * lerp(0.55, rHW + 0.24, uk);
        const hy = lerp(topY + 0.08, rBaseY + 0.16, uk) + Math.pow(uk, 2.4) * (liftMax + 0.22);
        F.detail(hx, hy, hz, 0.44, 0.28, 0.44, k === 7 ? GOLD_LIGHT : TILE_RIB, k === 7 ? 0.18 : 0);
      }
    }
    F.detail(0, topY + 0.26, 0, 1.15, 0.40, 1.15, TILE_DARK);
    F.detail(0, topY + 0.66, 0, 0.64, 0.46, 0.64, GOLD_LIGHT, 0.22);
    F.detail(0, topY + 1.16, 0, 0.36, 0.56, 0.36, GOLD_LIGHT, 0.26);
    F.light(0, deckY + 2.8, 0, 1.0, 0.72, 0.32, 24.0, true, 0, 0.34);
  }

  // ---------------------------------------------------------------------------
  // C. OBSERVATION DECK (木造見晴らしデッキ), MINI KARESANSUI, AZALEAS, ROCKS, PASTORAL PROPS
  // ---------------------------------------------------------------------------
  function buildObservationDeck(cx, groundY, cz) {
    const F = A.makeFrame(cx, groundY, cz, 0, 1.0);
    const hw = 4.6, hd = 3.2;
    // Cedar support pilings projecting out over the terrace edge
    for (const sx of [-hw + 0.5, 0, hw - 0.5]) {
      F.detail(sx, -0.65, hd - 0.4, 0.28, 1.8, 0.28, CEDAR_DARK);
      F.detail(sx, 0.16, 0, 0.22, 0.20, hd * 2, CEDAR_DARK);
    }
    for (let i = 0; i < 18; i++) {
      F.detail(lerp(-hw, hw, i / 17), 0.30, 0, 0.48, 0.14, hd * 2, PLANK_COLS[i % 4], 0, 0, NO_BOTTOM);
    }
    // Open-baluster wooden railing along front (+Z) & sides (north -Z open for walking!)
    F.detail(0, 1.16, hd - 0.1, hw * 2 + 0.3, 0.12, 0.15, CEDAR_MID);
    F.detail(0, 0.76, hd - 0.1, hw * 2 + 0.1, 0.08, 0.08, CEDAR_DARK);
    for (let i = 0; i <= 10; i++) F.detail(lerp(-hw, hw, i / 10), 0.76, hd - 0.1, 0.10, 0.72, 0.10, CEDAR_DARK);
    for (const sx of [-1, 1]) {
      F.detail(sx * hw, 1.16, 0, 0.15, 0.12, hd * 2, CEDAR_MID);
      for (let j = -2; j <= 2; j++) F.detail(sx * hw, 0.76, j * 1.4, 0.10, 0.72, 0.10, CEDAR_DARK);
    }
    // Red Nodate Umbrella (赤い野点傘) + Crimson Moosen Shogi Bench + Warm Floor Andon!
    F.detail(-1.8, 2.25, -0.2, 0.14, 3.8, 0.14, CEDAR_DARK);
    for (let i = 0; i < 12; i++) {
      const a = i * (Math.PI * 2 / 12);
      F.box(-1.8 + Math.sin(a) * 1.05, 4.02, -0.2 + Math.cos(a) * 1.05, 0.72, 0.15, 2.35, VERM, 0, a);
    }
    F.detail(-1.8, 4.22, -0.2, 0.38, 0.18, 0.38, GOLD_LIGHT);
    F.detail(1.4, 0.84, 0.8, 3.4, 0.22, 1.15, VERM);
    for (const dx of [0.1, 2.7]) F.detail(dx, 0.56, 0.8, 0.18, 0.46, 0.86, CEDAR_DARK);
    F.detail(3.8, 0.86, -1.6, 0.44, 0.96, 0.44, WASHI, 0.32);
    F.detail(3.8, 1.38, -1.6, 0.56, 0.12, 0.56, CEDAR_DARK);
  }

  function buildMiniKaresansuiPocket(cx, groundY, cz) {
    // Solid raised (+0.24m) timber-framed white gravel bed -> ZERO Z-fighting!
    addBox(cx, groundY + 0.14, cz, 7.2, 0.28, 4.2, '#e2ded4', 0, 0, 0.98, NO_BOTTOM);
    addBox(cx, groundY + 0.26, cz - 2.1, 7.4, 0.24, 0.20, CEDAR_DARK);
    addBox(cx, groundY + 0.26, cz + 2.1, 7.4, 0.24, 0.20, CEDAR_DARK);
    addBox(cx - 3.6, groundY + 0.26, cz, 0.20, 0.24, 4.4, CEDAR_DARK);
    addBox(cx + 3.6, groundY + 0.26, cz, 0.20, 0.24, 4.4, CEDAR_DARK);
    for (let r = -4; r <= 4; r++) addBox(cx, groundY + 0.31, cz + r * 0.40, 6.8, 0.06, 0.12, '#f4f0e8');
    addBox(cx - 1.2, groundY + 0.62, cz - 0.2, 1.35, 0.96, 1.15, '#666e6a');
    addBox(cx + 1.5, groundY + 0.48, cz + 0.4, 0.92, 0.66, 0.86, '#767e78');
  }

  function buildHazakake(cx, y, cz, yaw = 0) {
    const F = A.makeFrame(cx, y, cz, yaw, 1.0);
    for (const sx of [-2.2, 2.2]) {
      F.box(sx, 0.90, -0.32, 0.11, 1.95, 0.11, '#8e7442', 0, 0, 0.24);
      F.box(sx, 0.90,  0.32, 0.11, 1.95, 0.11, '#8e7442', 0, 0, -0.24);
    }
    F.detail(0, 1.62, 0, 5.0, 0.11, 0.11, '#a88c4e');
    const goldCols = ['#dfb646', '#ecc858', '#cfa238', '#e5be4e'];
    for (let i = 0; i < 12; i++) {
      const rx = -1.92 + i * 0.35;
      F.detail(rx, 1.22, 0, 0.30, 0.98, 0.48, goldCols[i % 4]);
      F.detail(rx, 1.56, 0, 0.32, 0.10, 0.52, '#8a6c30');
    }
  }

  function buildScarecrow(cx, y, cz, yaw = 0, robeCol = '#2a4a78') {
    const F = A.makeFrame(cx, y, cz, yaw, 1.0);
    F.detail(0, 1.10, 0, 0.11, 2.2, 0.11, '#7c6238');
    F.detail(0, 1.56, 0, 1.75, 0.11, 0.11, '#8e7242');
    F.detail(0, 1.32, 0, 0.60, 0.86, 0.38, robeCol);
    F.detail(0, 1.52, 0, 1.44, 0.34, 0.24, robeCol);
    F.detail(0, 1.28, 0, 0.64, 0.14, 0.42, '#c83430');
    F.detail(0, 1.90, 0, 0.36, 0.36, 0.36, '#f2e8d4');
    F.detail(0, 2.14, 0, 1.02, 0.15, 1.02, '#c8a654');
    F.detail(0, 2.28, 0, 0.54, 0.15, 0.54, '#b69242');
  }

  function buildWhiteHeron(cx, y, cz, yaw = 0) {
    const F = A.makeFrame(cx, y, cz, yaw, 1.0);
    F.detail(-0.08, 0.32, 0, 0.06, 0.64, 0.06, '#2a2e2c');
    F.detail( 0.08, 0.32, 0, 0.06, 0.64, 0.06, '#2a2e2c');
    F.detail(0, 0.72, -0.05, 0.32, 0.28, 0.64, '#faf8f2');
    F.detail(0, 0.98,  0.24, 0.11, 0.46, 0.11, '#ffffff');
    F.detail(0, 1.24,  0.30, 0.16, 0.15, 0.20, '#ffffff');
    F.detail(0, 1.23,  0.48, 0.06, 0.06, 0.26, '#e6a82e');
  }

  function buildClippedAzalea(cx, y, cz, rad = 1.25, seed = 1) {
    const gCols = ['#2a5e2c', '#357034', '#40823c', '#235026'];
    const fCols = ['#ef6c96', '#f8a2be', '#e24070', '#fff2f6'];
    for (let k = 0; k < 26; k++) {
      const a = k * 2.39996 + seed;
      const d = (0.18 + (k % 5) * 0.19) * rad;
      const oy = 0.26 + (1 - d / (rad * 1.15)) * 0.58 + (k % 3) * 0.07;
      const w = 0.40 + (k % 3) * 0.09;
      addBox(cx + Math.cos(a) * d, y + oy, cz + Math.sin(a) * d, w, 0.34, w, gCols[(k + seed) % 4]);
      if (k % 3 === 0) addBox(cx + Math.cos(a) * (d * 1.02), y + oy + 0.18, cz + Math.sin(a) * (d * 1.02), 0.18, 0.12, 0.18, fCols[(k + seed) % 4], 0.06);
    }
  }

  function buildMossyRockGroup(cx, y, cz, seed = 1) {
    const rCols = ['#666d68', '#757c76', '#5a615c', '#828882'];
    const mCols = ['#497236', '#568440', '#3e642e'];
    for (const [dx, dz, rw, rh, rd] of [[0, 0, 1.75, 1.12, 1.45], [1.25, 0.65, 1.08, 0.70, 0.96], [-1.05, 0.55, 0.92, 0.58, 0.84]]) {
      addBox(cx + dx, y + rh * 0.46, cz + dz, rw, rh, rd, rCols[Math.abs(seed + Math.round(dx * 5)) % 4], 0, (seed % 5) * 0.3);
      addBox(cx + dx, y + rh * 0.92, cz + dz, rw * 0.78, 0.20, rd * 0.74, mCols[Math.abs(seed + Math.round(dz * 5)) % 3]);
    }
  }

  // ---------------------------------------------------------------------------
  // MAIN LANDSCAPE MASTER BUILDER (invoked from kyoto_sakura_island.js!)
  // ---------------------------------------------------------------------------
  function buildKyotoLandscape(ctx) {
    const { ox, oz, yPlaza, inside, riceStreamX, riceBundZ, canPlaceFlora, buildStoneLantern, buildWoodBench, buildKyotoMapleTree, nav, bridges } = ctx;

    // =========================================================================
    // 1. DRAMATIC 3D GOLDEN × FRESH-GREEN × MIRROR-WATER SENMAIDA TERRACES
    // =========================================================================
    const bundStep = 2.8;
    for (let t = 0; t < 5; t++) {
      const ty = yPlaza - 0.85 - t * 0.78;
      let segIdx = 0;
      for (let x = -196; x < 134; x += bundStep) {
        const z0 = riceBundZ(t + 1, x), z1 = riceBundZ(t + 1, x + bundStep);
        const mx = x + bundStep * 0.5, mz = (z0 + z1) * 0.5;
        if (inside(mx, mz) > 0.91 || Math.abs(mx - riceStreamX(mz)) < 4.8) continue;
        if (Math.abs(mx + 74) < 3.0) continue; // Keep Ukimido wooden boardwalk clear!
        const len = Math.hypot(bundStep, z1 - z0) + 0.14, yaw = Math.atan2(bundStep, z1 - z0);
        const wx = ox + mx, wz = oz + mz;
        // 3-course natural stone retaining wall + rounded grass bund top
        addBox(wx, ty - 0.24, wz + 0.20, 1.46, 0.30, len * 0.95, STONES[(t * 7 + segIdx) % STONES.length], 0, yaw, 0.95, NO_BOTTOM);
        addBox(wx, ty + 0.04, wz + 0.14, 1.36, 0.28, len * 0.94, STONES[(t * 7 + segIdx + 2) % STONES.length], 0, yaw, 0.96, NO_BOTTOM);
        addBox(wx, ty + 0.30, wz + 0.08, 1.26, 0.26, len * 0.93, STONES[(t * 7 + segIdx + 4) % STONES.length], 0, yaw, 0.96, NO_BOTTOM);
        addBox(wx, ty + 0.48, wz, 1.58, 0.20, len, (segIdx % 3 === 0) ? '#637a3c' : '#586e35', 0, yaw, 0.97, NO_BOTTOM);
        addBox(wx, ty + 0.62, wz - 0.04, 1.20, 0.12, len * 0.92, (segIdx % 2 === 0) ? '#769248' : '#6b8640', 0, yaw, 0.98, 4);
        if (segIdx % 10 === 4 && t < 4) {
          addBox(wx, ty + 0.62, wz, 0.44, 0.54, 0.14, CEDAR_DARK, 0, yaw);
          addBox(wx, ty + 0.36, wz + 0.55, 0.14, 0.14, 1.25, '#92a852', 0, yaw);
          addBox(wx, ty - 0.05, wz + 1.15, 0.14, 0.72, 0.14, '#7ec2d4', 0.10, yaw);
          for (let sp = 0; sp < 4; sp++) {
            const sa = sp * 1.57;
            addBox(wx + Math.cos(sa) * 0.26, ty - 0.42, wz + 1.15 + Math.sin(sa) * 0.26, 0.14, 0.10, 0.14, '#e6f6fa', 0.14);
          }
        }
        segIdx++;
      }
    }

    // 1B. LUSH 3D GOLDEN RICE SHEAVES (Tiers 1 & 3) × VIBRANT FRESH-GREEN RICE (Tiers 0 & 4) × OPEN MIRROR WATER (Tier 2)!
    const goldTops = ['#e8be42', '#f2cf58', '#d6aa34', '#f6dc70'];
    const greenCols = ['#5cb238', '#6ec442', '#7ed44c', '#4fa030'];
    for (let t = 0; t < 5; t++) {
      if (t === 2) continue; // Tier 2 = Gleaming Open Mirror-Water Tier showcasing the Vermilion Ukimido Pavilion!
      const isGolden = (t === 1 || t === 3);
      const wy = yPlaza - 0.85 - t * 0.78;
      const rows = isGolden ? 7 : 6;
      const stepX = isGolden ? 1.55 : 1.75;
      for (let row = 0; row < rows; row++) {
        const uRow = 0.11 + row * (0.78 / Math.max(1, rows - 1));
        for (let x = -192; x <= 130; x += stepX) {
          const zTop = (t === 0) ? 134.5 : riceBundZ(t, x) + 1.1;
          const zBot = riceBundZ(t + 1, x) - 1.2;
          if (zBot - zTop < 2.2) continue;
          const z = lerp(zTop, zBot, uRow);
          if (inside(x, z) > 0.89) continue;
          if (Math.abs(x - riceStreamX(z)) < 6.4) continue;
          if (Math.abs(x + 74) < 5.5) continue; // Keep Ukimido boardwalk & pavilion water clear!
          const h = hash3(Math.round(x * 3), t * 17 + row, 5);
          if (h < 0.06) continue;
          const wx = ox + x + (h - 0.5) * 0.35;
          const wz = oz + z + (hash3(Math.round(x), row, 9) - 0.5) * 0.35;
          if (isGolden) {
            // Chunky, unmistakably visible 3D Golden Ripe Rice Sheaf (green lower stalk + drooping golden ear crown!)
            const sh = 0.76 + h * 0.28;
            addBox(wx, wy + sh * 0.34, wz, 0.34, sh * 0.62, 0.34, '#6e8c34', 0, h * 1.4, 0.96, NO_BOTTOM);
            addBox(wx + 0.10, wy + sh * 0.78, wz + 0.08, 0.46, sh * 0.42, 0.44, goldTops[Math.floor(h * 11) % 4], 0.04, h * 2.0, 0.98, NO_BOTTOM);
          } else {
            // Lush Fresh-Green Young Rice Tuft (full-bodied emerald-lime blades!)
            const sh = 0.56 + h * 0.22;
            const col = greenCols[Math.floor(h * 13) % 4];
            addBox(wx, wy + sh * 0.46, wz, 0.34, sh, 0.34, col, 0, h * 1.4, 0.96, NO_BOTTOM);
            addBox(wx + 0.16, wy + sh * 0.56, wz - 0.10, 0.26, sh * 0.72, 0.26, '#8ee052', 0, -h, 0.97, NO_BOTTOM);
          }
        }
      }
    }

    // 1C. VERMILION FLOATING UKIMIDO PAVILION (水上・朱塗り浮見堂) + WALKABLE WOODEN BOARDWALK (水上木道)!
    const uX = -74, uZ = 168, uWaterY = yPlaza - 0.85 - 2 * 0.78;
    const bwY = uWaterY + 1.25; // Matches Ukimido deckY!
    buildFloatingUkimido(ox + uX, uWaterY, oz + uZ);
    // Wooden Boardwalk from Strolling Promenade (z = 128) -> Ukimido (z = 168) -> East to Rice Stream Stone Bridge (z = 158)!
    const addWoodenBoardwalk = (x1, z1, x2, z2, yStart, yEnd) => {
      const dx = x2 - x1, dz = z2 - z1, len = Math.hypot(dx, dz), yaw = Math.atan2(dx, dz);
      const nx = Math.cos(yaw), nz = -Math.sin(yaw);
      const nPlanks = Math.max(8, Math.round(len / 0.55));
      for (let i = 0; i <= nPlanks; i++) {
        const u = i / nPlanks;
        const px = lerp(x1, x2, u), pz = lerp(z1, z2, u), py = lerp(yStart, yEnd, u);
        addBox(px, py, pz, 2.9, 0.14, 0.48, PLANK_COLS[i % 4], 0, yaw, 0.97, NO_BOTTOM);
        if (i % 5 === 0) {
          for (const sd of [-1, 1]) {
            addBox(px + nx * sd * 1.32, py - 0.9, pz + nz * sd * 1.32, 0.22, 1.8, 0.22, CEDAR_DARK, 0, yaw);
            addBox(px + nx * sd * 1.38, py + 0.46, pz + nz * sd * 1.38, 0.10, 0.78, 0.10, VERM_DARK, 0, yaw);
          }
        }
        if (i % 12 === 6) {
          addBox(px + nx * 1.38, py + 1.02, pz + nz * 1.38, 0.28, 0.34, 0.28, WASHI, 0.32, yaw);
          addBox(px + nx * 1.38, py + 1.24, pz + nz * 1.38, 0.42, 0.10, 0.42, CEDAR_DARK, 0, yaw);
        }
      }
      for (const sd of [-1, 1]) {
        const mx = (x1 + x2) * 0.5 + nx * sd * 1.38, mz = (z1 + z2) * 0.5 + nz * sd * 1.38, my = (yStart + yEnd) * 0.5 + 0.86;
        addBox(mx, my, mz, 0.12, 0.12, len, VERM, 0, yaw);
      }
    };
    // North boardwalk from South Canal Promenade (-74, 94) -> Strolling Garden (-74, 128) -> Ukimido (-74, 163)!
    addWoodenBoardwalk(ox + uX, oz + 128, ox + uX, oz + 163, yPlaza + 0.16, bwY);
    bridges.push({ id: 90, x1: ox + uX, x2: ox + uX, z1: oz + 126, z2: oz + 174, halfWidth: 2.2, deckY: bwY, archH: 0, vertical: true });
    nav.walkPaths.push([[ox + uX, yPlaza + 0.14, oz + 94], [ox + uX, yPlaza + 0.22, oz + 128], [ox + uX, bwY + 0.14, oz + 163], [ox + uX, bwY + 0.14, oz + 168]]);
    // East boardwalk branch from Ukimido (-69, 168) -> (-42, 168) for panoramic paddy stroll!
    addWoodenBoardwalk(ox + uX + 5.0, oz + uZ, ox - 42, oz + uZ, bwY, bwY);
    bridges.push({ id: 91, x1: ox + uX, x2: ox - 40, z: oz + uZ, halfWidth: 2.2, deckY: bwY, archH: 0 });
    nav.walkPaths.push([[ox + uX, bwY + 0.14, oz + uZ], [ox - 42, bwY + 0.14, oz + uZ]]);

    // 1D. NON-COLLIDING THATCHED WATERMILL COTTAGE (+0.47m shaft clearance!) + HAZAKAKE + SCARECROWS + WHITE HERONS!
    const wwX = ox + riceStreamX(148) - 2.9, wwY = yPlaza + 0.55, wwZ = oz + 148;
    buildWatermillCottage(wwX, wwY, wwZ, yPlaza - 1.65);

    for (const [hx, tier] of [[-136, 1], [-108, 3], [44, 1], [86, 2], [28, 3], [-40, 1]]) {
      const hz = riceBundZ(tier, hx);
      if (inside(hx, hz) < 0.88) buildHazakake(ox + hx, yPlaza - 0.85 - (tier - 1) * 0.78 + 0.55, oz + hz, 0.12 * (tier % 2 ? 1 : -1));
    }
    for (const [sx, tier, col] of [[-152, 2, '#2a4a78'], [-44, 3, '#9c2c2c'], [64, 1, '#34663c'], [-114, 4, '#2a4a78'], [42, 3, '#a84a28']]) {
      const sz = riceBundZ(tier, sx);
      if (inside(sx, sz) < 0.88) buildScarecrow(ox + sx, yPlaza - 0.85 - (tier - 1) * 0.78 + 0.55, oz + sz, tier * 0.7, col);
    }
    for (const [bx, tier, yaw] of [
      [-98, 2, 0.4], [-58, 2, -0.8], [56, 2, 1.2], [-126, 2, 0.2], [46, 2, -0.5],
      [26, 2, 0.9], [-90, 0, -1.1], [68, 4, 0.3],
    ]) {
      const bz = lerp(tier === 0 ? 136 : riceBundZ(tier, bx) + 2, riceBundZ(tier + 1, bx) - 2, 0.5);
      if (inside(bx, bz) < 0.87) buildWhiteHeron(ox + bx, yPlaza - 0.85 - tier * 0.78, oz + bz, yaw);
    }

    // =========================================================================
    // 2. PHILOSOPHY-PATH OBSERVATION PROMENADE (棚田見晴らし遊歩道 — ZERO thin flat ground patches!)
    // =========================================================================
    // 3 Projecting Wooden Observation Decks overlooking the Golden Senmaida & Floating Ukimido!
    for (const dx of [-128, -36, 48]) {
      buildObservationDeck(ox + dx, yPlaza + 0.04, oz + 127.5);
    }
    // 3 Elevated Timber-Framed Mini Karesansui White-Gravel Pockets (solid +0.28m beds -> ZERO Z-fighting!)
    for (const kx of [-152, -98, 18]) {
      buildMiniKaresansuiPocket(ox + kx, yPlaza + 0.02, oz + 114);
    }
    // Natural Granite Stepping-Stone Path connecting the Promenade + Clipped Azaleas, 3D Mossy Rocks, Maples & Lanterns!
    const beltZ = x => 114.0 + 4.8 * Math.sin(x * 0.042);
    for (let x = -164; x <= 94; x += 2.6) {
      if (Math.abs(x + 152) < 5 || Math.abs(x + 98) < 5 || Math.abs(x - 18) < 5) continue;
      const z = beltZ(x), wx = ox + x, wz = oz + z;
      if (!canPlaceFlora(wx, wz, 1.1)) continue;
      addBox(wx, yPlaza + 0.09, wz, 1.35, 0.16, 1.05, STONES[Math.abs(Math.round(x)) % STONES.length], 0, (hash3(Math.round(x), 3, 7) - 0.5) * 0.3, 0.98, NO_BOTTOM);
    }
    for (let x = -158; x <= 88; x += 9.5) {
      const side = (Math.round(x) % 2 === 0) ? 1 : -1;
      const z = beltZ(x) + side * 5.2;
      if (z < 101 || z > 123) continue;
      const wx = ox + x, wz = oz + z;
      if (!canPlaceFlora(wx, wz, 1.8)) continue;
      const mod = Math.abs(Math.round(x / 9.5)) % 4;
      if (mod === 0 || mod === 2) buildClippedAzalea(wx, yPlaza + 0.02, wz, 1.20, Math.abs(Math.round(x)));
      else if (mod === 1) buildMossyRockGroup(wx, yPlaza + 0.02, wz, Math.abs(Math.round(x)));
      else buildStoneLantern(wx, yPlaza + 0.04, wz, Math.abs(Math.round(x)) % 2 === 0);
    }
    // 4 Accent Kyoto Maples framing the Observation Promenade (keeping front view open!)
    if (buildKyotoMapleTree) {
      for (const mx of [-144, -84, 2, 74]) {
        const wx = ox + mx, wz = oz + 106;
        if (canPlaceFlora(wx, wz, 2.4)) buildKyotoMapleTree(wx, yPlaza + 0.04, wz, 8200 + mx, 1.08);
      }
    }
  }

  H.MasterKyotoLandscape = {
    buildKyotoLandscape,
    buildFloatingUkimido,
    buildWatermillCottage,
  };
})();
