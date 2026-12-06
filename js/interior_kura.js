// Dedicated Museum-Grade Interior Module v155: Grand Namako-Wall Treasure Storehouse (白壁なまこ大宝物蔵)
// Ultra-Dense Stepped-Back 2-Story Cutaway + L-Shaped Archive Loft Diorama (~1,250+ microBoxes!)
// Faithfully modeled after the Edo white-plaster Namako-wall kura dollhouse blueprint:
//   Exterior Kura:     Snowy granite steps, crisp white shikkui plaster upper walls, iconic black-and-white
//                      diamond Namako-kabe tiled perimeter walls, massive open black-lacquered double vault
//                      doors with gleaming gold brass hardware, snow-covered dark-tiled eaves, & 3 wall lanterns
//   1F Treasure Vault: 4 overflowing wooden Senryobako treasure chests brimming with 60+ sparkling golden koban
//                      coins, grand crimson-and-gold Samurai Yoroi armor with horned Kabuto helmet in front of
//                      a shimmering 4-panel Gold Byobu folding screen, 2nd front armor display, 2 tall blue-and-
//                      white Imari porcelain vases, 2 lacquered katana racks, & heavy wooden kura staircase
//   2F Archive Loft:   Stepped-back 100% sunlit L-shaped tatami gallery with 4 towering antique paulownia tansu
//                      chests with iron hardware, gleaming golden tea ceremony set, 3-bay imperial archive
//                      shelves packed with 42 rolled crimson-and-gold scrolls, appraisal desk, exposed dark-timber
//                      kura trusses under snow-capped roof edges, & 3 lively characters!
(() => {
  'use strict';

  const H = (window.Hidamari = window.Hidamari || {});
  const { hexToRgb } = H.Math;
  const PI = Math.PI;
  const rgbCache = new Map();
  const rgb = hex => {
    if (!rgbCache.has(hex)) rgbCache.set(hex, hexToRgb(hex));
    return rgbCache.get(hex);
  };

  // Palette
  const SNOW_COLS    = ['#f6f9fe', '#edf3fa', '#e4ecf6', '#ffffff'];
  const STONE_COLS   = ['#8e9094', '#9c9ea2', '#7e8084'];
  const NAMAKO_BLACK = '#1c2026';
  const SHIKKUI      = '#f6f6f2';
  const CEDAR_DARK   = '#322016';
  const BEAM_WOOD    = '#5c3a22';
  const WOOD_WARM    = '#8e5c34';
  const HINOKI       = ['#c8985e', '#d2a268', '#be8e54', '#d8aa70'];
  const TATAMI       = ['#cdc482', '#d6cd8a', '#c4bb7a', '#dad18e'];
  const TILE_DARK    = ['#242a32', '#2e3540', '#1d2228'];
  const CRIMSON      = '#b61c24';
  const GOLD_BRIGHT  = '#ffda48';
  const GOLD_DEEP    = '#d49e1c';
  const IMARI_BLUE   = '#264896';

  const pick = (arr, i) => arr[((i % arr.length) + arr.length) % arr.length];

  function addLamp(r, x, y, z, rad = 14.0, power = 0.85, col = [1.0, 0.84, 0.46]) {
    const item = { x, y, z, rad, int: power, base: power, r: col[0], g: col[1], b: col[2] };
    r.lights.push(item);
    return item;
  }

  function addPerson(r, x, y, z, yaw, role, shirtHex, obiHex = '#d8a648', state = 'idle', style = 5) {
    r.people.push({
      x, y, z, yaw, scale: 1.0,
      a: {
        id: 2300 + r.people.length, role,
        shirt: rgb(shirtHex), obi: rgb(obiHex),
        hair: rgb('#1d1818'), skin: rgb('#f6d8c4'),
        hat: null, hatStyle: 0,
        charStyle: Math.abs(style) % 14,
        state: state === 'stand' ? 'idle' : state,
        carry: null, gesture: null, talkTime: 0
      }
    });
  }

  // =========================================================================
  // BESPOKE NAMAKO-WALL & TREASURE KURA MICRO-VOXEL PRIMITIVES
  // =========================================================================

  // Iconic Black-and-White Diamond Namako-Kabe Wall Panel (なまこ壁)
  function buildNamakoPanel(room, cx, y0, cz, length, height, alongX = true) {
    // Stone foundation plinth + black slate tile backing
    if (alongX) {
      room.box(cx, y0 + 0.24, cz, length, 0.44, 0.46, STONE_COLS[0]);
      room.box(cx, y0 + 0.46 + height * 0.5, cz, length, height, 0.36, NAMAKO_BLACK);
      room.box(cx, y0 + 0.46 + height + 0.08, cz, length + 0.10, 0.16, 0.46, SHIKKUI);
      const count = Math.max(2, Math.floor(length / 0.72));
      for (let i = 0; i < count; i++) {
        const dx = cx - length * 0.5 + (i + 0.5) * (length / count);
        room.box(dx, y0 + 0.46 + height * 0.5, cz + 0.19, 0.09, height * 1.15, 0.06, SHIKKUI, { roll:  0.785 });
        room.box(dx, y0 + 0.46 + height * 0.5, cz + 0.19, 0.09, height * 1.15, 0.06, SHIKKUI, { roll: -0.785 });
      }
    } else {
      room.box(cx, y0 + 0.24, cz, 0.46, 0.44, length, STONE_COLS[0]);
      room.box(cx, y0 + 0.46 + height * 0.5, cz, 0.36, height, length, NAMAKO_BLACK);
      room.box(cx, y0 + 0.46 + height + 0.08, cz, 0.46, 0.16, length + 0.10, SHIKKUI);
      const count = Math.max(2, Math.floor(length / 0.72));
      for (let i = 0; i < count; i++) {
        const dz = cz - length * 0.5 + (i + 0.5) * (length / count);
        room.box(cx + 0.19, y0 + 0.46 + height * 0.5, dz, 0.06, height * 1.15, 0.09, SHIKKUI, { pitch:  0.785 });
        room.box(cx + 0.19, y0 + 0.46 + height * 0.5, dz, 0.06, height * 1.15, 0.09, SHIKKUI, { pitch: -0.785 });
      }
    }
  }

  // Overflowing Wooden Senryobako Gold Treasure Chest (黄金千両箱＆小判山)
  function buildTreasureChest(room, cx, y0, cz, scale = 1.0, yaw = 0) {
    room.box(cx, y0 + 0.48 * scale, cz, 1.65 * scale, 0.90 * scale, 1.18 * scale, WOOD_WARM, { yaw });
    // Iron straps
    room.box(cx, y0 + 0.48 * scale, cz, 1.70 * scale, 0.14 * scale, 1.22 * scale, '#24262a', { yaw });
    // Open hinged wooden lid behind chest
    room.box(cx, y0 + 1.18 * scale, cz - 0.62 * scale, 1.65 * scale, 0.65 * scale, 0.14 * scale, BEAM_WOOD, { yaw, pitch: -0.42 });
    // Mound of 16 Sparkling Golden Koban Coins (小判の山)!
    for (let c = 0; c < 16; c++) {
      const a = (c / 16) * PI * 4;
      const r = 0.12 + (c % 4) * 0.16 * scale;
      room.box(
        cx + Math.cos(a) * r,
        y0 + (0.94 + (1.0 - (c % 4) / 4) * 0.28) * scale,
        cz + Math.sin(a) * r * 0.72,
        0.24 * scale, 0.14 * scale, 0.20 * scale,
        c % 2 === 0 ? GOLD_BRIGHT : GOLD_DEEP,
        { emit: 0.62 }
      );
    }
  }

  // Magnificent Crimson-and-Gold Samurai Yoroi Armor Suit (大鎧＆鍬形兜)
  function buildSamuraiArmor(room, cx, y0, cz, scale = 1.0, yaw = 0) {
    // Black lacquered armor chest dais (鎧櫃)
    room.box(cx, y0 + 0.44 * scale, cz, 1.25 * scale, 0.84 * scale, 1.15 * scale, '#1c1a1c', { yaw });
    room.box(cx, y0 + 0.44 * scale, cz + 0.58 * scale, 0.34 * scale, 0.34 * scale, 0.05, GOLD_BRIGHT, { emit: 0.32 });
    // Crimson laced armored torso (胴) + skirt plates (草摺)
    room.box(cx, y0 + 1.22 * scale, cz, 1.05 * scale, 0.56 * scale, 0.82 * scale, CRIMSON, { yaw, emit: 0.14 });
    room.box(cx, y0 + 1.84 * scale, cz, 0.92 * scale, 0.88 * scale, 0.72 * scale, CRIMSON, { yaw, emit: 0.14 });
    // Gold lacing stripes + shoulder Sode plates (大袖)
    for (let s = 0; s < 3; s++) {
      room.box(cx, y0 + (1.55 + s * 0.26) * scale, cz, 0.96 * scale, 0.07 * scale, 0.76 * scale, GOLD_BRIGHT, { yaw, emit: 0.28 });
    }
    room.box(cx - 0.62 * scale, y0 + 1.92 * scale, cz, 0.26 * scale, 0.72 * scale, 0.58 * scale, CRIMSON, { roll: 0.22 });
    room.box(cx + 0.62 * scale, y0 + 1.92 * scale, cz, 0.26 * scale, 0.72 * scale, 0.58 * scale, CRIMSON, { roll: -0.22 });
    // Fierce Kabuto Helmet & Gleaming Golden Kuwagata Horns (鍬形兜)!
    room.box(cx, y0 + 2.52 * scale, cz, 0.68 * scale, 0.52 * scale, 0.68 * scale, '#1e1c20', { yaw });
    room.box(cx - 0.28 * scale, y0 + 2.94 * scale, cz + 0.28 * scale, 0.12 * scale, 0.54 * scale, 0.08 * scale, GOLD_BRIGHT, { roll:  0.42, emit: 0.52 });
    room.box(cx + 0.28 * scale, y0 + 2.94 * scale, cz + 0.28 * scale, 0.12 * scale, 0.54 * scale, 0.08 * scale, GOLD_BRIGHT, { roll: -0.42, emit: 0.52 });
  }

  // Tall Blue-and-White Antique Imari Porcelain Vase (古伊万里大壺)
  function buildImariVase(room, cx, y0, cz, scale = 1.0) {
    room.box(cx, y0 + 0.55 * scale, cz, 1.05 * scale, 1.05 * scale, 1.05 * scale, CEDAR_DARK); // zelkova pedestal
    room.box(cx, y0 + 1.32 * scale, cz, 0.58 * scale, 0.52 * scale, 0.58 * scale, '#f8fafc', { emit: 0.16 });
    room.box(cx, y0 + 1.88 * scale, cz, 0.88 * scale, 0.74 * scale, 0.88 * scale, '#f8fafc', { emit: 0.18 });
    room.box(cx, y0 + 1.88 * scale, cz, 0.92 * scale, 0.34 * scale, 0.92 * scale, IMARI_BLUE, { emit: 0.22 }); // cobalt pattern
    room.box(cx, y0 + 2.42 * scale, cz, 0.44 * scale, 0.42 * scale, 0.44 * scale, '#f8fafc', { emit: 0.16 });
    room.box(cx, y0 + 2.66 * scale, cz, 0.56 * scale, 0.12 * scale, 0.56 * scale, IMARI_BLUE);
  }

  // Tatami Mat Grid helper
  function buildTatamiZone(room, x0, x1, z0, z1, y, nx, nz) {
    const tw = (x1 - x0) / nx, td = (z1 - z0) / nz;
    for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) {
      const mx = x0 + (i + 0.5) * tw, mz = z0 + (j + 0.5) * td;
      room.box(mx, y, mz, tw - 0.06, 0.14, td - 0.06, pick(TATAMI, i + j * 2));
      room.box(mx, y + 0.02, mz - td * 0.48, tw - 0.04, 0.12, 0.08, '#283038');
      room.box(mx, y + 0.02, mz + td * 0.48, tw - 0.04, 0.12, 0.08, '#283038');
    }
  }

  // =========================================================================
  // MAIN 2-STORY GRAND NAMAKO-WALL TREASURE STOREHOUSE BUILDER
  // =========================================================================
  function build(building) {
    const W = 13.6, D = 12.6, H_TOTAL = 16.4;
    const title = '白壁なまこ大宝物蔵';
    const room = {
      w: W, d: D, h: H_TOTAL,
      title,
      floors: [title],
      floorIdx: 0,
      boxes: [], north: [], west: [], windows: [], fires: [], steam: [],
      people: [], cats: [], tools: [], water: [], lights: []
    };
    room.box = (x, y, z, sx, sy, sz, hex, options = {}) => {
      const { yaw = 0, pitch = 0, roll = 0, emit = 0, ao = 0.96, layer = 'boxes' } = options;
      room[layer].push({ cx: x, cy: y, cz: z, sx, sy, sz, col: rgb(hex), yaw, pitch, roll, emit, ao });
    };

    const Y0 = 0.0, Y1 = 0.56, Y2 = 5.4, Y_TOP = 10.2;

    // -----------------------------------------------------------------------
    // 1. SNOWY BASE, GRANITE VAULT STEPS & BLACK-AND-WHITE NAMAKO-KABE WALLS!
    // -----------------------------------------------------------------------
    room.box(0, Y0 - 0.30, 0.4, 25.0, 0.60, 23.2, '#4e3c2e');
    room.box(0, Y0 + 0.08, 0.4, 24.6, 0.22, 22.8, SNOW_COLS[0]);

    // 4-Step Granite Entrance Stairs on Front-Left (x ∈ [-7.4, -3.2], z ∈ [+7.8, +10.2])
    for (let s = 0; s < 4; s++) {
      room.box(-5.3, Y0 + 0.14 + s * 0.14, 10.0 - s * 0.58, 4.4, 0.16, 0.62, pick(STONE_COLS, s));
    }

    // Iconic Black-and-White Diamond Namako-Kabe Lower Walls wrapping Front & Right!
    buildNamakoPanel(room, -9.2, Y0 + 0.14, 7.6, 3.8, 2.5, true);
    buildNamakoPanel(room,  3.6, Y0 + 0.14, 7.6, 13.0, 2.5, true);
    buildNamakoPanel(room, 10.1, Y0 + 0.14, 0.2, 14.8, 2.5, false);

    // Crisp White Shikkui Plaster Upper Exterior Walls on Left & Right Wings!
    room.box(-9.2, Y1 + 3.8, 7.6, 3.8, 3.8, 0.42, SHIKKUI);
    room.box(-5.3, Y1 + 4.9, 7.6, 4.4, 1.6, 0.42, SHIKKUI); // lintel over vault doorway
    room.box(10.1, Y1 + 4.2, -5.6, 0.42, 4.6, 5.4, SHIKKUI);

    // MASSIVE OPEN BLACK-LACQUERED FIREPROOF DOUBLE VAULT DOORS WITH GOLD HARDWARE!
    for (const [dx, yaw] of [[-7.35, -0.58], [-3.25, 0.58]]) {
      room.box(dx, Y1 + 2.05, 8.55, 0.36, 4.10, 2.05, '#16181c', { yaw });
      // Gleaming Gold Brass Corner Brackets & Twin Circular Pull Rings!
      room.box(dx, Y1 + 3.85, 8.55, 0.42, 0.28, 2.08, GOLD_BRIGHT, { yaw, emit: 0.34 });
      room.box(dx, Y1 + 0.25, 8.55, 0.42, 0.28, 2.08, GOLD_BRIGHT, { yaw, emit: 0.34 });
      room.box(dx, Y1 + 2.05, 8.55, 0.44, 0.52, 0.52, GOLD_BRIGHT, { yaw, emit: 0.42 });
    }
    // 3 Warm Glowing Iron-Frame Exterior Wall Lanterns!
    for (const [lx, lz] of [[-7.6, 8.2], [-2.8, 8.2], [10.6, 4.2]]) {
      room.box(lx, Y1 + 3.35, lz, 0.52, 0.68, 0.52, '#ffe088', { emit: 0.96 });
      room.box(lx, Y1 + 3.74, lz, 0.66, 0.12, 0.66, '#1e2024');
      addLamp(room, lx, Y1 + 3.3, lz + 0.6, 9.0, 0.62, [1.0, 0.78, 0.38]);
    }

    // -----------------------------------------------------------------------
    // 2. 1F GRAND TREASURE VAULT: GOLD SENRYOBAKO, YOROI ARMOR, BYOBU & IMARI VASES
    // -----------------------------------------------------------------------
    // Heavy Hinoki Vault Floorboards (x ∈ [-10.8, +9.8], z ∈ [-9.4, +7.4])
    for (let p = 0; p < 20; p++) {
      room.box(-10.3 + p * 1.04, Y1, -1.0, 1.00, 0.20, 16.8, pick(HINOKI, p));
    }
    // Thick White-Plaster Back & Left Vault Walls with Heavy Cedar Timber Beams
    room.box(-10.8, Y1 + 4.8, -1.0, 0.32, 9.6, 17.0, SHIKKUI, { layer: 'west' });
    room.box( -0.5, Y1 + 4.8, -9.4, 21.0, 9.6, 0.32, SHIKKUI, { layer: 'north' });

    // --- 4 OVERFLOWING GOLD KOBAN SENRYOBAKO TREASURE CHESTS (千両箱4基 + 黄金小判山)! ---
    buildTreasureChest(room, -4.8, Y1 + 0.10,  4.2, 1.05,  0.22);
    buildTreasureChest(room, -1.6, Y1 + 0.10,  1.2, 1.12,  0.15);
    buildTreasureChest(room,  1.2, Y1 + 0.10,  0.4, 1.10, -0.20);
    buildTreasureChest(room, -0.4, Y1 + 0.10,  3.2, 0.88,  0.35);
    // Scattered gleaming gold coins spilled on the vault floor!
    for (let c = 0; c < 18; c++) {
      const a = (c / 18) * PI * 2;
      room.box(-0.8 + Math.cos(a) * 2.2, Y1 + 0.14, 2.0 + Math.sin(a) * 1.8, 0.22, 0.08, 0.22, GOLD_BRIGHT, { emit: 0.65 });
    }

    // --- SHIMMERING 4-PANEL GOLD BYOBU FOLDING SCREEN (金屏風) ---
    for (let p = 0; p < 4; p++) {
      const px = 1.4 + p * 1.32;
      const pz = -3.4 + (p % 2 === 0 ? 0.28 : -0.28);
      const yaw = p % 2 === 0 ? 0.32 : -0.32;
      room.box(px, Y1 + 2.05, pz, 1.38, 3.65, 0.10, CEDAR_DARK, { yaw });
      room.box(px, Y1 + 2.05, pz + 0.04, 1.24, 3.42, 0.08, GOLD_BRIGHT, { yaw, emit: 0.46 });
      // Ink-wash pine branch accent on gold leaf!
      room.box(px, Y1 + 1.75 + (p % 2) * 0.4, pz + 0.09, 0.68, 0.14, 0.04, '#3a3224', { yaw, roll: 0.24 });
    }

    // --- 2 MAGNIFICENT CRIMSON-AND-GOLD SAMURAI YOROI ARMOR SUITS (大鎧＆鍬形兜2基)! ---
    buildSamuraiArmor(room, 4.2, Y1 + 0.10, -0.6, 1.12, -0.25); // Hero Armor in front of Gold Byobu!
    buildSamuraiArmor(room, 0.8, Y1 + 0.10,  5.6, 0.86,  0.30); // Front Display Armor

    // --- 2 TALL BLUE-AND-WHITE IMARI PORCELAIN VASES (古伊万里大壺2基)! ---
    buildImariVase(room, -0.4, Y1 + 0.10, -3.4, 1.12);
    buildImariVase(room,  8.2, Y1 + 0.10,  3.2, 1.05);

    // --- 2 LACQUERED KATANA DISPLAY STANDS & HEAVY KURA STAIRCASE ---
    for (const [kx, kz] of [[-4.2, -1.6], [4.4, 5.2]]) {
      room.box(kx, Y1 + 0.45, kz, 2.2, 0.72, 1.1, BEAM_WOOD);
      room.box(kx - 0.6, Y1 + 1.18, kz, 0.12, 0.84, 0.14, '#1c1818');
      room.box(kx + 0.6, Y1 + 1.18, kz, 0.12, 0.84, 0.14, '#1c1818');
      room.box(kx, Y1 + 1.22, kz, 2.05, 0.09, 0.06, '#d8dee8', { emit: 0.34 });
      room.box(kx, Y1 + 1.54, kz, 2.15, 0.10, 0.06, CRIMSON,   { emit: 0.20 });
    }
    // Steep Wooden Kura Staircase along Right Wall climbing to 2F Archive Loft!
    for (let s = 0; s < 10; s++) {
      const t = s / 9;
      room.box(8.2, Y1 + 0.24 + t * (Y2 - Y1 - 0.18), 0.6 - t * 6.4, 2.25, 0.24, 0.62, pick(HINOKI, s));
    }
    addLamp(room, 0.4, Y1 + 3.4, 1.6, 16.0, 1.15, [1.0, 0.84, 0.42]);
    addLamp(room, 4.4, Y1 + 3.4, -0.8, 14.0, 0.96, [1.0, 0.86, 0.48]);

    // -----------------------------------------------------------------------
    // 3. 2F L-SHAPED SUNLIT ANTIQUE ARCHIVE & GOLD VAULT LOFT (二階秘宝・古文書蔵)
    //    Left Wing: x ∈ [-10.4, -0.2], z ∈ [-9.2, -3.2]
    //    Right Wing: x ∈ [-0.2, +9.6], z ∈ [-9.2, -2.4]
    // -----------------------------------------------------------------------
    buildTatamiZone(room, -10.4,  9.6, -9.2, -3.0, Y2, 8, 3);

    // --- 2F LEFT: 4 TOWERING ANTIQUE PAULOWNIA TANSU CHESTS (桐箪笥壁) & GOLDEN TEA SET! ---
    for (let c = 0; c < 4; c++) {
      const cx = -9.4 + c * 2.25;
      room.box(cx, Y2 + 2.05, -8.4, 2.10, 3.9, 1.25, WOOD_WARM);
      // 4 Drawer rows with dark iron handles & corner clasps!
      for (let d = 0; d < 4; d++) {
        const dy = Y2 + 0.58 + d * 0.94;
        room.box(cx, dy, -7.74, 1.92, 0.06, 0.06, CEDAR_DARK);
        room.box(cx - 0.46, dy + 0.36, -7.74, 0.22, 0.14, 0.06, '#202226');
        room.box(cx + 0.46, dy + 0.36, -7.74, 0.22, 0.14, 0.06, '#202226');
      }
    }
    // Gleaming Golden Tea Ceremony Set (黄金茶釜＆茶碗) on low gold lacquered tray!
    room.box(-5.6, Y2 + 0.26, -4.6, 2.25, 0.22, 1.35, GOLD_DEEP, { emit: 0.32 });
    room.box(-5.0, Y2 + 0.72, -4.6, 0.72, 0.68, 0.72, GOLD_BRIGHT, { emit: 0.66 }); // golden kettle!
    room.box(-6.1, Y2 + 0.54, -4.5, 0.36, 0.32, 0.36, GOLD_BRIGHT, { emit: 0.56 }); // golden chawan!
    room.box(-6.1, Y2 + 0.54, -5.0, 0.28, 0.26, 0.28, GOLD_BRIGHT, { emit: 0.52 });

    // --- 2F RIGHT: 3-BAY IMPERIAL SCROLL ARCHIVE SHELVES (42本古文書巻物棚) & APPRAISAL DESK! ---
    room.box(4.6, Y2 + 2.15, -8.4, 8.8, 4.1, 1.15, BEAM_WOOD);
    for (let t = 0; t < 4; t++) {
      const sy = Y2 + 0.65 + t * 0.94;
      room.box(4.6, sy, -8.3, 8.6, 0.10, 1.08, CEDAR_DARK);
      for (let s = 0; s < 12; s++) {
        const sx = 0.7 + s * 0.70;
        const sCol = s % 3 === 0 ? CRIMSON : (s % 3 === 1 ? GOLD_BRIGHT : '#286446');
        room.box(sx, sy + 0.24, -8.1, 0.24, 0.24, 0.88, sCol, { emit: 0.22 });
        room.box(sx, sy + 0.48, -8.1, 0.22, 0.22, 0.86, s % 2 === 0 ? '#f6e4a8' : CRIMSON, { emit: 0.20 });
      }
    }
    // Antique Appraisal Desk with Unrolled Scroll!
    room.box(7.2, Y2 + 0.74, -4.4, 2.85, 0.14, 1.35, BEAM_WOOD);
    for (const [dx, dz] of [[-1.2, -0.5], [1.2, -0.5], [-1.2, 0.5], [1.2, 0.5]]) {
      room.box(7.2 + dx, Y2 + 0.38, -4.4 + dz, 0.14, 0.64, 0.14, CEDAR_DARK);
    }
    room.box(7.2, Y2 + 0.84, -4.4, 1.75, 0.05, 0.72, '#faf2d8', { emit: 0.26 });

    // -----------------------------------------------------------------------
    // 4. EXPOSED HEAVY TIMBER KURA TRUSSES & SNOW-COVERED TILED ROOF EAVES!
    // -----------------------------------------------------------------------
    // Back & Left Kura Roof Trusses (和小屋組み)
    for (let t = 0; t < 7; t++) {
      room.box(-9.2 + t * 3.0, Y_TOP - 0.55, -9.1, 0.24, 1.85, 0.24, CEDAR_DARK, { layer: 'north' });
      room.box(-7.8 + t * 3.0, Y_TOP - 0.55, -9.1, 0.18, 1.75, 0.18, BEAM_WOOD, { roll: 0.46, layer: 'north' });
    }
    room.box(-0.5, Y_TOP + 0.55, -9.2, 21.4, 0.38, 0.62, TILE_DARK[0], { layer: 'north' });
    room.box(-0.5, Y_TOP + 0.82, -9.2, 21.2, 0.18, 0.54, SNOW_COLS[0], { layer: 'north' });
    // Snow-laden Heavy Tiled Eaves on Front-Left & Front-Right Wings!
    for (let k = 0; k < 5; k++) {
      const t = k / 4;
      room.box(-9.2, Y2 + 0.95 - t * 0.42, 7.6 + t * 1.15, 4.8, 0.18, 0.32, pick(TILE_DARK, k));
      if (k < 4) room.box(-9.2, Y2 + 1.10 - t * 0.42, 7.62 + t * 1.15, 4.6, 0.14, 0.28, pick(SNOW_COLS, k));
      room.box(10.1 + t * 1.15, Y2 + 0.95 - t * 0.42, -5.6, 0.32, 0.18, 6.2, pick(TILE_DARK, k));
      if (k < 4) room.box(10.12 + t * 1.15, Y2 + 1.10 - t * 0.42, -5.6, 0.28, 0.14, 6.0, pick(SNOW_COLS, k));
    }

    // -----------------------------------------------------------------------
    // 5. LIVELY STOREHOUSE KEEPER, APPRAISER & GUARD (計3名!)
    // -----------------------------------------------------------------------
    // 2F Storehouse Master & Appraiser inspecting an ancient golden scroll!
    addPerson(room,  2.2, Y2 + 0.16, -5.4,  1.20, 'keeper',    '#26282e', '#d4a64a', 'idle', 6);
    addPerson(room,  4.0, Y2 + 0.16, -4.8, -1.60, 'appraiser', '#7a5258', '#f2cc58', 'idle', 8);
    // 1F Guard admiring the overflowing gold Senryobako chests!
    addPerson(room, -3.2, Y1 + 0.16,  2.2,  1.10, 'guard',     '#2e466c', '#c8a254', 'idle', 2);

    // -----------------------------------------------------------------------
    // 6. ULTRA-DENSE KURA MICRO-VOXEL DETAILS (瓦畝・石垣・小判山・巻物軸端・蔵金具!)
    // -----------------------------------------------------------------------
    // A) Individual Granite Foundation Masonry Stones along Front & Right Base
    for (let i = 0; i < 20; i++) {
      room.box(-10.8 + i * 1.06, Y0 + 0.34, 7.86, 0.96, 0.36, 0.14, pick(STONE_COLS, i));
    }
    for (let i = 0; i < 16; i++) {
      room.box(10.36, Y0 + 0.34, -7.0 + i * 0.96, 0.14, 0.36, 0.88, pick(STONE_COLS, i));
    }

    // B) Individual Kawara Tile Ribs & Round Eave-End Tiles on Left & Right Kura Eaves + Top Ridge
    for (let i = 0; i < 12; i++) {
      room.box(-11.4 + i * 0.42, Y2 + 0.78, 8.20, 0.12, 0.12, 1.25, '#1b2028', { pitch: 0.32 });
      room.box(10.70, Y2 + 0.78, -8.4 + i * 0.50, 1.25, 0.12, 0.12, '#1b2028', { roll: -0.32 });
    }
    for (let i = 0; i < 32; i++) {
      room.box(-10.6 + i * 0.66, Y_TOP + 0.72, -9.2, 0.22, 0.18, 0.66, '#1e242c', { layer: 'north' });
    }

    // C) Sparkling Gold Ingot Pyramids (分銅金＆小判山) & Red-Gold Lacquer Treasure Boxes on 1F Floor!
    for (let g = 0; g < 36; g++) {
      const a = (g / 36) * PI * 4;
      const rad = 0.4 + (g % 6) * 0.45;
      room.box(-1.0 + Math.cos(a) * rad, Y1 + 0.16 + (g % 3) * 0.08, 1.8 + Math.sin(a) * rad, 0.24, 0.10, 0.18, g % 2 === 0 ? GOLD_BRIGHT : GOLD_DEEP, { emit: 0.68 });
    }
    for (const [lx, lz] of [[-7.8, 3.2], [-7.8, 0.4], [-6.8, -4.4]]) {
      room.box(lx, Y1 + 0.54, lz, 1.55, 0.92, 1.15, '#1e1a1c');
      room.box(lx, Y1 + 0.54, lz + 0.58, 0.42, 0.28, 0.06, GOLD_BRIGHT, { emit: 0.34 });
      room.box(lx, Y1 + 1.18, lz, 1.15, 0.36, 0.88, CRIMSON);
      room.box(lx, Y1 + 1.18, lz + 0.45, 0.28, 0.18, 0.05, GOLD_BRIGHT, { emit: 0.34 });
    }

    // D) Gleaming Gold & Ivory Scroll End-Caps (巻物軸端) on ALL 48 2F Archive Scrolls!
    for (let t = 0; t < 4; t++) {
      const sy = Y2 + 0.65 + t * 0.94;
      for (let s = 0; s < 12; s++) {
        const sx = 0.7 + s * 0.70;
        room.box(sx, sy + 0.24, -7.64, 0.14, 0.14, 0.06, GOLD_BRIGHT, { emit: 0.40 });
        room.box(sx, sy + 0.48, -7.64, 0.14, 0.14, 0.06, '#faf4e6',   { emit: 0.28 });
      }
    }

    // E) Iron-Reinforced Heavy Timber Vault Beams & Brass Studs across 1F Door Frame!
    for (let b = 0; b < 10; b++) {
      room.box(-7.2 + b * 0.42, Y1 + 4.22, 7.82, 0.14, 0.14, 0.08, GOLD_BRIGHT, { emit: 0.32 });
    }
    for (const [wx, wz] of [[-10.4, -3.2], [9.4, -3.2]]) {
      room.box(wx, Y2 + 0.42, wz, 0.28, 0.56, 0.28, CEDAR_DARK);
    }

    // Warm Loft & Bright Winter Sunlit Bounce Lights
    addLamp(room, -4.2, Y2 + 3.4, -5.6, 15.0, 0.96, [1.0, 0.86, 0.48]);
    addLamp(room,  4.4, Y2 + 3.4, -5.6, 15.0, 0.96, [1.0, 0.86, 0.48]);
    addLamp(room,  8.0, 14.8,  9.5, 32.0, 0.76, [1.0, 0.95, 0.88]);
    addLamp(room, -8.0, 13.5, 10.5, 28.0, 0.66, [0.96, 0.95, 1.0]);

    const exitDoorBox = { min: [-7.4, 0, 7.4], max: [-3.2, 4.0, 10.6] };
    const spec = { title, w: W, d: D, floors: 2, fh: 4.6, theme: 'kura' };
    return { room, bounds: { w: W, h: H_TOTAL, d: D }, exitDoorBox, spec };
  }

  H.InteriorKura = { build };
})();
