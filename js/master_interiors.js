// Master Multi-Story Stacked Dollhouse Cross-Section Interior Engine v147
// Displays ALL stories (1F to 5F) simultaneously on ONE single breathtaking 3D cutaway screen!
// Dense, bespoke, room-partitioned micro-voxel interiors with zero empty sparse boxes:
// - 5-Story Hidamari Grand Castle Keep (1F Armory -> 2F War Room -> 3F Shogun Gold Hall -> 4F Princess Sanctuary -> 5F Top Throne)
// - 4-Story Aburaya Grand Bathhouse, 5-Story Ginzan Palace Ryokan, 4-Story Taisho Clockwork Hotel
// - 5-Story Snow & Kyoto Pagodas, 3-Story Kinkaku-ji, 2-Story Kiyomizu-dera, 3-Story Gassho,
//   plus bespoke multi-story cutaway cross-sections for EVERY shop, ryotei, cafe, brewery & shrine!
(() => {
  'use strict';

  const H = (window.Hidamari = window.Hidamari || {});
  const { hexToRgb, lerp, clamp } = H.Math;
  const PI = Math.PI;
  const rgbCache = new Map();
  const rgb = hex => {
    if (!rgbCache.has(hex)) rgbCache.set(hex, hexToRgb(hex));
    return rgbCache.get(hex);
  };

  const WOOD = ['#8c5632', '#9c633b', '#a86f44', '#7e4c2c', '#945d37'];
  const CYPRESS = ['#cfa16a', '#d9ad76', '#c69760', '#deb582'];
  const TATAMI = ['#b8b074', '#c1b97c', '#b2aa6e', '#c6be82'];
  const STONE = ['#7d828c', '#8b909a', '#6e737e', '#969ca6'];
  const MARBLE = ['#ece6da', '#d4ccbc'];
  const BRICK = ['#8b3f2d', '#7a3424', '#9a4935'];
  const DARK = '#321d12', VERM = '#b82e24', GOLD = '#e6b848', IRON = '#272a32';
  const COPPER = '#2d6b5d', SNOW = '#f2f7fd', CRIMSON = '#9e2624', INDIGO = '#23385c';
  const BOOKS = ['#8c2624', '#264a6e', '#346246', '#c89a38', '#623a54', '#a85a2e', '#385862'];
  const JARS = ['#4a6b82', '#7a523c', '#587868', '#c8b48e', '#9e4438', '#3e4e58'];

  function pick(arr, i) { return arr[((i % arr.length) + arr.length) % arr.length]; }

  // =========================================================================
  // BUILDING CATALOGUE (All stories stacked vertically on ONE screen!)
  // =========================================================================
  const CATALOG = {
    castle:                   { title: 'ひだまり城・五層大天守',         w: 16.0, d: 12.0, floors: 5, fh: 4.5, theme: 'castle' },
    grand_yuya_palace:        { title: '巨大湯屋・油屋本館（全4層）',     w: 15.5, d: 11.5, floors: 4, fh: 4.6, theme: 'palace' },
    ginzan_four_story_ryokan: { title: '銀山大宮殿旅館（全5層）',         w: 14.0, d: 10.5, floors: 5, fh: 4.2, theme: 'ryokan' },
    taisho_retro_hotel:       { title: '大正ロマン帝国時計塔ホテル（全4層）', w: 14.5, d: 10.8, floors: 4, fh: 4.6, theme: 'taisho' },
    snow_five_story_pagoda:   { title: '雪見の大五重塔（全5層）',         w: 11.5, d: 11.5, floors: 5, fh: 4.3, theme: 'temple' },
    kyoto_pagoda:             { title: '京都・八坂の五重塔（全5層）',     w: 11.5, d: 11.5, floors: 5, fh: 4.3, theme: 'temple' },
    kyoto_kiyomizu:           { title: '京都・清水寺大本堂（全2層）',     w: 16.5, d: 12.0, floors: 2, fh: 5.8, theme: 'temple' },
    kyoto_kinkaku:            { title: '京都・金閣寺 舎利殿（全3層）',    w: 12.8, d: 10.2, floors: 3, fh: 4.6, theme: 'gold' },
    snow_romon_gate:          { title: '雪見の大楼門（全2層）',           w: 14.0, d: 9.2,  floors: 2, fh: 5.0, theme: 'temple' },
    kyoto_romon:              { title: '京都・朱塗り大楼門（全2層）',     w: 14.0, d: 9.2,  floors: 2, fh: 5.0, theme: 'temple' },
    snow_copper_shrine:       { title: '銅緑青の雪見大社 本殿',           w: 14.8, d: 11.2, floors: 1, fh: 6.4, theme: 'shrine' },
    kawadoko_snow_ryotei:     { title: '雪見川床大料亭（全2層）',         w: 13.0, d: 10.0, floors: 2, fh: 4.6, theme: 'ryokan' },
    taisho_stained_glass_cafe:{ title: '大正ロマン珈琲館（全2層）',       w: 12.0, d: 9.4,  floors: 2, fh: 4.6, theme: 'taisho' },
    snow_sake_brewery:        { title: '雪見大酒蔵（全2層）',             w: 13.2, d: 10.0, floors: 2, fh: 4.8, theme: 'kura' },
    kyoto_brewery:            { title: '伏見・白壁京酒蔵（全2層）',       w: 13.2, d: 10.0, floors: 2, fh: 4.8, theme: 'kura' },
    master_gassho:            { title: '白川郷・大合掌造り（全3層）',     w: 13.0, d: 10.0, floors: 3, fh: 4.4, theme: 'gassho' },
    kyoto_gion_ochaya:        { title: '祇園・三階建て大お茶屋（全3層）', w: 12.5, d: 9.8,  floors: 3, fh: 4.3, theme: 'ryokan' },
    kyoto_lakeside_ryotei:    { title: '京都・水辺の大料亭（全2層）',     w: 13.8, d: 10.5, floors: 2, fh: 4.7, theme: 'ryokan' },
    snow_flat_onsen_inn:      { title: '雪見の豪華平屋温泉宿',            w: 14.2, d: 10.6, floors: 1, fh: 5.8, theme: 'ryokan' },
    onsen_manju_shop:         { title: '湯けむり温泉饅頭本舗（全2層）',   w: 11.2, d: 8.8,  floors: 2, fh: 4.4, theme: 'machiya' },
    shateki_arcade:           { title: '温泉街の祭り射的場（全2層）',     w: 11.8, d: 9.2,  floors: 2, fh: 4.4, theme: 'machiya' },
    wagasa_lantern_shop:      { title: '雪見の和傘・提灯屋（全2層）',     w: 11.5, d: 9.0,  floors: 2, fh: 4.4, theme: 'machiya' },
    kokeshi_craft_shop:       { title: '伝統こけし工房（全2層）',         w: 11.2, d: 8.8,  floors: 2, fh: 4.4, theme: 'machiya' },
    snow_amazake_teahouse:    { title: '雪見の甘酒茶屋（全2層）',         w: 11.2, d: 8.8,  floors: 2, fh: 4.4, theme: 'machiya' },
    grand_rotenburo_palace:   { title: '秘湯・大露天岩風呂御殿',          w: 14.5, d: 11.2, floors: 1, fh: 5.8, theme: 'ryokan' },
    snow_footbath_pavilion:   { title: '雪見の檜足湯処',                  w: 11.5, d: 8.8,  floors: 1, fh: 5.4, theme: 'ryokan' },
    snow_boathouse:           { title: '雪見の舟屋（全2層）',             w: 12.2, d: 9.6,  floors: 2, fh: 4.5, theme: 'machiya' },
    snow_blacksmith:          { title: '雪国の鍛冶屋',                    w: 12.0, d: 9.2,  floors: 1, fh: 5.8, theme: 'kura' },
    grand_kura_storehouse:    { title: '白壁なまこ大宝物蔵（全2層）',     w: 12.6, d: 9.6,  floors: 2, fh: 4.6, theme: 'kura' },
    temple_shukubo_saryo:     { title: '雪見の宿坊・精進茶寮（全2層）',   w: 12.8, d: 9.8,  floors: 2, fh: 4.5, theme: 'temple' },
    shrine_emado_kyozo:       { title: '絵馬堂・回転輪蔵',                w: 12.0, d: 9.6,  floors: 1, fh: 5.8, theme: 'shrine' },
    yuya_annex_corridor:      { title: '湯屋別館・渡り廊下（全2層）',     w: 12.5, d: 9.2,  floors: 2, fh: 4.5, theme: 'palace' },
    snow_bell_tower:          { title: '雪見の大鐘楼',                    w: 11.0, d: 11.0, floors: 1, fh: 6.2, theme: 'temple' },
    kyoto_kimono:             { title: '京呉服・西陣織本舗（全2層）',     w: 12.2, d: 9.5,  floors: 2, fh: 4.5, theme: 'machiya' },
    kyoto_wagashi:            { title: '京和菓子・宇治抹茶処（全2層）',   w: 11.8, d: 9.2,  floors: 2, fh: 4.4, theme: 'machiya' },
  };

  function getSpec(building) {
    if (!building) return null;
    if (building.variant === 'castle' || building.interiorType === 'castle') return CATALOG.castle;
    const key = building.masterInterior || building.kind || building.variant || '';
    return CATALOG[key] || null;
  }

  // =========================================================================
  // HIGH-CRAFT MICRO-VOXEL FURNITURE & ARCHITECTURAL COMPONENTS
  // =========================================================================

  function addLamp(r, x, y, z, rad = 11.0, power = 0.65, col = [1.0, 0.74, 0.42]) {
    const item = { x, y, z, rad, int: power, base: power, r: col[0], g: col[1], b: col[2] };
    r.lights.push(item);
    return item;
  }

  function addPerson(r, x, y, z, yaw, role, shirtHex, state = 'idle', carry = null, style = 3) {
    r.people.push({
      x, y, z, yaw, scale: 1.02,
      a: {
        id: 801 + r.people.length, role, shirt: rgb(shirtHex), obi: rgb('#e0baa0'),
        hair: rgb('#382824'), skin: rgb('#f1c5a5'), hat: null, hatStyle: 0,
        charStyle: Math.abs(style) % 14, state: state === 'stand' ? 'idle' : state,
        carry, gesture: null, talkTime: 0
      }
    });
  }

  function addFloorPlanks(r, x, z, w, d, y, pal = WOOD) {
    const rows = Math.max(8, Math.ceil(d / 0.62)), step = d / rows;
    for (let i = 0; i < rows; i++) {
      const pz = z - d * 0.5 + (i + 0.5) * step;
      r.box(x, y - 0.08, pz, w - 0.04, 0.16, step - 0.03, pick(pal, i * 3));
    }
  }

  function addTatami(r, x, z, w, d, y, cols, rows, formal = true) {
    const dx = w / cols, dz = d / rows;
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
      const px = x - w * 0.5 + (i + 0.5) * dx, pz = z - d * 0.5 + (j + 0.5) * dz;
      r.box(px, y - 0.06, pz, dx - 0.03, 0.12, dz - 0.03, formal ? '#4a2422' : '#4e5838');
      r.box(px, y + 0.02, pz, dx - 0.14, 0.05, dz - 0.14, pick(TATAMI, i + j * 3));
    }
  }

  function addMarble(r, x, z, w, d, y) {
    const cols = Math.max(8, Math.round(w / 1.5)), rows = Math.max(6, Math.round(d / 1.5));
    const dx = w / cols, dz = d / rows;
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
      r.box(x - w * 0.5 + (i + 0.5) * dx, y - 0.06, z - d * 0.5 + (j + 0.5) * dz, dx - 0.03, 0.12, dz - 0.03, MARBLE[(i + j) % 2]);
    }
  }

  function addStone(r, x, z, w, d, y) {
    const cols = Math.max(7, Math.round(w / 1.4)), rows = Math.max(5, Math.round(d / 1.4));
    const dx = w / cols, dz = d / rows;
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
      r.box(x - w * 0.5 + (i + 0.5) * dx, y - 0.08, z - d * 0.5 + (j + 0.5) * dz, dx - 0.04, 0.16, dz - 0.04, pick(STONE, i * 3 + j * 5));
    }
  }

  // Interior sliding shoji partition creating MULTIPLE REAL ROOMS per floor!
  function addShojiPartition(r, x, z, y, len, h, alongZ = true, frameCol = DARK) {
    const sx = alongZ ? 0.12 : len, sz = alongZ ? len : 0.12;
    r.box(x, y + h * 0.5, z, sx, h, sz, '#e8d8ba');
    r.box(x, y + h - 0.08, z, sx + 0.06, 0.14, sz + 0.06, frameCol);
    r.box(x, y + 0.08, z, sx + 0.06, 0.14, sz + 0.06, frameCol);
    const n = Math.max(3, Math.round(len / 0.85));
    for (let i = 0; i <= n; i++) {
      const u = lerp(-len * 0.5, len * 0.5, i / n);
      r.box(alongZ ? x : x + u, y + h * 0.5, alongZ ? z + u : z, alongZ ? 0.16 : 0.07, h, alongZ ? 0.07 : 0.16, frameCol);
    }
    for (let j = 1; j < 4; j++) {
      r.box(x, y + (j / 4) * h, z, alongZ ? 0.16 : len, 0.055, alongZ ? len : 0.16, frameCol);
    }
  }

  // Sculpted Connecting Staircase between Floor y and Floor y+fh
  function addStairFlight(r, x, zStart, yBot, fh, dirZ = -1, accent = VERM) {
    const steps = 11, dz = 0.40 * dirZ, dy = fh / steps;
    for (let i = 0; i < steps; i++) {
      r.box(x, yBot + (i + 0.5) * dy, zStart + i * dz, 1.95, dy, 0.44, pick(WOOD, i));
    }
    const zMid = zStart + (steps - 1) * 0.5 * dz;
    const pitch = Math.atan2(fh, Math.abs((steps - 1) * dz)) * (dirZ < 0 ? -1 : 1);
    const len = Math.hypot(fh, Math.abs((steps - 1) * dz)) + 0.4;
    for (const sx of [-0.94, 0.94]) {
      r.box(x + sx, yBot + fh * 0.5 + 0.55, zMid, 0.11, 0.12, len, accent, { pitch });
    }
  }

  // Dense Bookshelf packed with 24+ individual colored books!
  function addBookshelf(r, x, y, z, w = 3.2, h = 3.2, yaw = 0, layer = 'boxes') {
    const c = Math.cos(yaw), s = Math.sin(yaw);
    const pt = (u, v, n, a, b, d, col) => r.box(x + u * c + n * s, y + v, z - u * s + n * c, a, b, d, col, { yaw, layer });
    pt(0, h * 0.5, -0.25, w, h, 0.10, '#3a2214');
    for (const side of [-w * 0.48, w * 0.48]) pt(side, h * 0.5, 0, 0.12, h, 0.58, DARK);
    const shelves = 4, sh = (h - 0.25) / shelves;
    for (let j = 0; j <= shelves; j++) pt(0, 0.12 + j * sh, 0, w, 0.10, 0.56, '#4c2d1b');
    const nBooks = Math.max(8, Math.round(w / 0.24));
    for (let j = 0; j < shelves; j++) {
      for (let i = 0; i < nBooks; i++) {
        const u = lerp(-w * 0.42, w * 0.42, i / Math.max(1, nBooks - 1));
        const bh = sh * (0.62 + ((i * 7 + j * 3) % 4) * 0.08);
        pt(u, 0.17 + j * sh + bh * 0.5, 0.04, 0.18, bh, 0.36, pick(BOOKS, i * 3 + j * 5));
      }
    }
  }

  // Dense Pottery / Sake Bottle / Tea Caddy Shelf (20+ individual vessels!)
  function addVesselShelf(r, x, y, z, w = 3.4, h = 2.8, yaw = 0, layer = 'boxes') {
    const c = Math.cos(yaw), s = Math.sin(yaw);
    const pt = (u, v, n, a, b, d, col, em = 0) => r.box(x + u * c + n * s, y + v, z - u * s + n * c, a, b, d, col, { yaw, emit: em, layer });
    for (const side of [-w * 0.48, w * 0.48]) pt(side, h * 0.5, 0, 0.12, h, 0.56, DARK);
    for (let j = 0; j <= 3; j++) pt(0, 0.12 + j * (h - 0.24) / 3, 0, w, 0.09, 0.54, '#5a361f');
    const cols = Math.max(6, Math.round(w / 0.42));
    for (let j = 0; j < 3; j++) {
      const sy = 0.18 + j * (h - 0.24) / 3;
      for (let i = 0; i < cols; i++) {
        const u = lerp(-w * 0.40, w * 0.40, i / Math.max(1, cols - 1));
        const vh = 0.34 + ((i + j) % 3) * 0.12;
        pt(u, sy + vh * 0.5, 0.02, 0.24, vh, 0.24, pick(JARS, i * 5 + j * 2));
        pt(u, sy + vh + 0.06, 0.02, 0.12, 0.12, 0.12, '#e6d8c0');
      }
    }
  }

  // Sculpted Bistro Table + 4 Detailed Chairs + Tablecloth + Tea/Cake + Brass Lamp!
  function addBistroSet(r, x, z, y) {
    r.box(x, y + 0.78, z, 1.85, 0.10, 1.85, '#f6f0e4');
    r.box(x, y + 0.39, z, 0.22, 0.78, 0.22, DARK);
    r.box(x, y + 0.06, z, 0.85, 0.10, 0.85, IRON);
    // Brass lamp + porcelain teacups + cake plate
    r.box(x, y + 1.02, z, 0.22, 0.34, 0.22, '#ffe088', { emit: 0.42 });
    r.box(x - 0.45, y + 0.88, z + 0.32, 0.24, 0.10, 0.24, '#f8f4ec');
    r.box(x + 0.42, y + 0.90, z - 0.28, 0.28, 0.16, 0.28, '#e87888');
    // 4 sculpted chairs with legs, cushions & backrests
    for (const [dx, dz, bx, bz] of [[0, 1.25, 0, 0.28], [0, -1.25, 0, -0.28], [1.25, 0, 0.28, 0], [-1.25, 0, -0.28, 0]]) {
      const cx = x + dx, cz = z + dz;
      r.box(cx, y + 0.46, cz, 0.62, 0.10, 0.62, CRIMSON);
      for (const lx of [-0.24, 0.24]) for (const lz of [-0.24, 0.24]) r.box(cx + lx, y + 0.22, cz + lz, 0.07, 0.44, 0.07, DARK);
      r.box(cx + bx, y + 0.82, cz + bz, bz ? 0.60 : 0.09, 0.68, bx ? 0.60 : 0.09, DARK);
    }
  }

  // Sculpted Velvet Sofa + Mahogany Coffee Table
  function addVelvetSofa(r, x, z, y, yaw = 0) {
    const c = Math.cos(yaw), s = Math.sin(yaw);
    const pt = (u, v, n, a, b, d, col) => r.box(x + u * c + n * s, y + v, z - u * s + n * c, a, b, d, col, { yaw });
    pt(0, 0.36, 0, 3.2, 0.42, 1.25, '#822230');
    pt(0, 0.86, -0.48, 3.2, 0.72, 0.28, '#6e1b28');
    for (const sx of [-1.52, 1.52]) pt(sx, 0.62, 0, 0.28, 0.56, 1.25, '#6e1b28');
    for (const px of [-0.95, 0.95]) pt(px, 0.68, -0.18, 0.52, 0.38, 0.22, GOLD);
    pt(0, 0.42, 1.55, 2.2, 0.12, 1.05, '#462616');
    for (const lx of [-0.92, 0.92]) for (const lz of [1.15, 1.95]) pt(lx, 0.20, lz, 0.10, 0.40, 0.10, DARK);
    pt(0, 0.58, 1.55, 0.24, 0.24, 0.24, '#ffd980');
  }

  // Detailed Tokonoma Alcove (Hanging Scroll + Sakura/Bonsai Vase + Raised Keyaki Platform!)
  function addTokonoma(r, x, y, z, w = 3.2, yaw = 0, layer = 'boxes') {
    const c = Math.cos(yaw), s = Math.sin(yaw);
    const pt = (u, v, n, a, b, d, col, em = 0) => r.box(x + u * c + n * s, y + v, z - u * s + n * c, a, b, d, col, { yaw, emit: em, layer });
    pt(0, 0.14, 0, w, 0.28, 1.15, '#54321c');
    pt(0, 1.85, -0.46, 1.15, 2.15, 0.05, '#c8a252'); // Gold brocade scroll border
    pt(0, 1.85, -0.42, 0.88, 1.65, 0.04, '#f4ebd4'); // Scroll paper
    pt(0, 1.65, -0.38, 0.58, 0.45, 0.03, '#3c4842'); // Ink mountain painting
    pt(0.95, 0.55, 0.05, 0.42, 0.55, 0.42, '#426074'); // Ceramic vase
    pt(0.95, 1.12, 0.05, 0.92, 0.72, 0.72, '#e888a8', 0.14); // Sakura branch
  }

  // Full Samurai Yoroi Armour on Stand (Kabuto Horned Helmet + Gold Crest + Katana!)
  function addSamuraiArmour(r, x, y, z, yaw = 0) {
    r.box(x, y + 0.25, z, 0.92, 0.50, 0.76, '#3a2214', { yaw });
    r.box(x, y + 0.85, z, 0.74, 0.65, 0.48, '#262832', { yaw }); // Kusazuri skirt
    r.box(x, y + 1.48, z, 0.78, 0.72, 0.46, '#9e2620', { yaw }); // Laced red Do chest
    for (const sx of [-0.52, 0.52]) r.box(x + sx, y + 1.56, z, 0.28, 0.56, 0.40, '#b83228', { yaw });
    r.box(x, y + 2.08, z, 0.54, 0.48, 0.54, '#24262e', { yaw }); // Kabuto helmet
    r.box(x, y + 2.42, z + 0.24, 0.78, 0.28, 0.08, GOLD, { yaw, emit: 0.24 }); // Golden crescent kuwagata
  }

  // Detailed Concert Grand Piano (Open Lid, Individual Keys, Legs & Bench!)
  function addGrandPiano(r, x, y, z) {
    r.box(x, y + 0.98, z, 2.8, 0.55, 3.2, '#181a20');
    r.box(x, y + 0.96, z + 1.65, 2.4, 0.18, 0.52, '#f8f4ec'); // White keys
    for (let k = -4; k <= 4; k++) r.box(x + k * 0.22, y + 1.08, z + 1.54, 0.08, 0.08, 0.24, '#14161a'); // Black keys
    r.box(x, y + 1.72, z - 0.35, 2.7, 0.10, 2.6, '#181a20', { roll: 0.42 }); // Propped lid
    for (const [lx, lz] of [[-1.1, 1.2], [1.1, 1.2], [0, -1.3]]) r.box(x + lx, y + 0.38, z + lz, 0.18, 0.76, 0.18, '#181a20');
    r.box(x, y + 0.54, z + 2.45, 1.35, 0.16, 0.58, '#4a2418'); // Piano bench
  }

  // Detailed Irori Hearth w/ Animated Fire, Kettle, Steam, Tea Trays & 4 Zabuton!
  function addIrori(r, x, z, y, size = 2.2) {
    const hs = size * 0.5;
    r.box(x, y + 0.14, z, size + 0.48, 0.28, size + 0.48, DARK);
    r.box(x, y + 0.18, z, size, 0.24, size, '#5c5854');
    r.box(x, y + 0.28, z, size * 0.45, 0.16, size * 0.45, '#ff6820', { emit: 0.55 });
    r.box(x, y + 2.1, z, 0.08, 3.2, 0.08, IRON);
    r.box(x, y + 0.82, z, 0.68, 0.52, 0.68, IRON);
    const lamp = addLamp(r, x, y + 0.9, z, 11.0, 0.85, [1.0, 0.52, 0.22]);
    r.fires.push({ x, y: y + 0.30, z, s: 0.58, lamp, phase: x + z + y });
    r.steam.push({ x, y: y + 1.22, z, spread: 0.38, count: 5 });
    for (const [dx, dz] of [[0, hs + 0.8], [0, -hs - 0.8], [hs + 0.8, 0], [-hs - 0.8, 0]]) {
      r.box(x + dx, y + 0.08, z + dz, 0.88, 0.15, 0.88, CRIMSON);
    }
  }

  // Detailed Thermal Bath Pool w/ Rock Waterfall, Steam, Buckets, Stools & Bamboo Fence!
  function addBath(r, x, z, w, d, y, waterCol = '#60cbc0', rimCol = CYPRESS[0]) {
    r.box(x, y + 0.28, z - d * 0.5, w + 0.5, 0.64, 0.40, rimCol);
    r.box(x, y + 0.28, z + d * 0.5, w + 0.5, 0.64, 0.40, rimCol);
    r.box(x - w * 0.5, y + 0.28, z, 0.40, 0.64, d, rimCol);
    r.box(x + w * 0.5, y + 0.28, z, 0.40, 0.64, d, rimCol);
    r.box(x, y + 0.18, z, w - 0.14, 0.34, d - 0.14, waterCol, { emit: 0.26 });
    // Mossy Rock Waterfall Spout
    r.box(x, y + 1.25, z - d * 0.5 + 0.2, 2.4, 2.2, 1.2, '#5a626c');
    r.box(x, y + 1.10, z - d * 0.5 + 0.85, 0.85, 1.8, 0.18, '#96ece6', { emit: 0.36 });
    r.steam.push({ x, y: y + 0.5, z, spread: 0.85, count: 6 });
    addLamp(r, x, y + 1.4, z, Math.max(w, d) * 1.3, 0.68, [0.55, 0.94, 0.96]);
    for (let i = -2; i <= 2; i++) {
      const bx = x + i * (w * 0.19);
      r.box(bx, y + 0.22, z + d * 0.5 + 0.78, 0.52, 0.34, 0.38, CYPRESS[1]);
      r.box(bx + 0.38, y + 0.18, z + d * 0.5 + 0.78, 0.30, 0.30, 0.30, CYPRESS[2]);
    }
  }

  function addGoldScreen(r, x, y, z, w = 5.8, h = 2.4, yaw = 0, layer = 'boxes') {
    const panels = 6, pw = w / panels;
    const c = Math.cos(yaw), s = Math.sin(yaw);
    for (let i = 0; i < panels; i++) {
      const u = -w * 0.5 + (i + 0.5) * pw, zig = i % 2 ? 0.12 : -0.12;
      const px = x + u * c + zig * s, pz = z - u * s + zig * c;
      r.box(px, y + h * 0.5, pz, pw - 0.04, h, 0.07, '#281a12', { yaw, layer });
      r.box(px + s * 0.05, y + h * 0.5, pz + c * 0.05, pw - 0.14, h - 0.14, 0.04, i % 2 ? '#e6bc4a' : '#d8ac3c', { yaw, emit: 0.12, layer });
      if (i >= 1 && i <= 4) r.box(px + s * 0.08, y + h * 0.38, pz + c * 0.08, pw * 0.6, 0.28, 0.03, '#2b5e42', { yaw, layer });
    }
  }

  function addFeastTable(r, x, z, y, w = 2.8, d = 1.2) {
    r.box(x, y + 0.42, z, w, 0.10, d, '#3a1a16');
    for (const sx of [-w * 0.42, w * 0.42]) for (const sz of [-d * 0.38, d * 0.38]) r.box(x + sx, y + 0.20, z + sz, 0.11, 0.40, 0.11, '#26100c');
    for (let i = -1; i <= 1; i++) {
      r.box(x + i * (w * 0.28), y + 0.52, z, 0.46, 0.08, 0.38, VERM);
      r.box(x + i * (w * 0.28) + 0.14, y + 0.64, z - 0.10, 0.14, 0.24, 0.14, '#f4ebd4');
    }
    r.box(x, y + 0.08, z + d * 0.78, 0.82, 0.14, 0.82, CRIMSON);
    r.box(x, y + 0.08, z - d * 0.78, 0.82, 0.14, 0.82, CRIMSON);
  }

  function addLantern(r, x, y, z, col = '#ff9842', sc = 1.0) {
    r.box(x, y + 0.42 * sc, z, 0.04, 0.46 * sc, 0.04, DARK);
    r.box(x, y, z, 0.44 * sc, 0.44 * sc, 0.44 * sc, col, { emit: 0.44 });
    addLamp(r, x, y - 0.2, z, 9.0, 0.45, [1.0, 0.70, 0.38]);
  }

  function addChandelier(r, x, y, z, rad = 1.45) {
    r.box(x, y + 0.65, z, 0.10, 1.15, 0.10, GOLD, { emit: 0.15 });
    r.box(x, y, z, rad * 1.6, 0.12, 0.12, GOLD, { emit: 0.18 });
    r.box(x, y, z, 0.12, 0.12, rad * 1.6, GOLD, { emit: 0.18 });
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * PI * 2;
      r.box(x + Math.cos(a) * rad, y + 0.16, z + Math.sin(a) * rad, 0.22, 0.28, 0.22, '#fff0c4', { emit: 0.48 });
    }
    addLamp(r, x, y - 0.35, z, 14.0, 0.75, [1.0, 0.84, 0.56]);
  }

  function addToothedGear(r, x, y, z, rad = 1.8) {
    r.box(x, y, z, rad * 1.75, rad * 1.75, 0.28, GOLD, { emit: 0.20 });
    r.box(x, y, z, rad * 1.75, rad * 1.75, 0.28, GOLD, { roll: PI * 0.25, emit: 0.20 });
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * PI * 2;
      r.box(x + Math.cos(a) * (rad * 1.02), y + Math.sin(a) * (rad * 1.02), z, 0.28, 0.28, 0.32, '#f2c850', { roll: a, emit: 0.22 });
    }
    r.box(x, y, z, 0.42, 0.42, 1.8, IRON);
  }

  function addWindow(r, x, y, z, w, h, yaw, layer, stained = false) {
    const c = Math.cos(yaw), s = Math.sin(yaw);
    const place = (u, v, n, a, b, d, col, em = 0) => r.box(x + u * c + n * s, y + v, z - u * s + n * c, a, b, d, col, { yaw, emit: em, layer });
    place(0, 0, 0, w, h, 0.10, DARK);
    if (stained) {
      const cols = 6, rows = 3, cw = (w - 0.20) / cols, ch = (h - 0.20) / rows;
      const gems = ['#d84038', '#3c9668', '#3a72c4', '#f0b83a', '#a252a8', '#ffdf96'];
      for (let rr = 0; rr < rows; rr++) for (let cc = 0; cc < cols; cc++) {
        place(-w * 0.5 + 0.10 + (cc + 0.5) * cw, -h * 0.5 + 0.10 + (rr + 0.5) * ch, 0.08, cw - 0.04, ch - 0.04, 0.04, gems[(rr * 5 + cc * 3) % gems.length], 0.42);
      }
    } else {
      place(0, 0, 0.07, w - 0.16, h - 0.16, 0.04, '#ffebbc', 0.34);
    }
    const cols = Math.max(4, Math.round(w / 0.58));
    for (let i = 0; i <= cols; i++) place((i / cols - 0.5) * (w - 0.12), 0, 0.12, 0.055, h, 0.06, DARK);
    for (let j = 0; j <= 3; j++) place(0, (j / 3 - 0.5) * (h - 0.12), 0.13, w, 0.05, 0.06, DARK);
  }

  // =========================================================================
  // STACKED MULTI-STORY DOLLHOUSE CROSS-SECTION SHELL (ALL FLOORS ON ONE SCREEN!)
  // =========================================================================
  function buildStackedDollhouseShell(r, spec, building) {
    const { w, d, floors, fh, theme } = spec;
    const totalH = floors * fh;
    const isTaisho = theme === 'taisho';
    const isCastle = theme === 'castle';
    const isTemple = theme === 'temple' || theme === 'shrine' || theme === 'palace';
    const frameCol = isTemple ? VERM : (isCastle ? '#2c1c14' : (isTaisho ? '#3b2416' : DARK));
    const roofCol = (isTaisho || theme === 'shrine') ? COPPER : '#232c38';

    // Expansive warm diorama studio ground + heavy stone base plinth
    r.box(0, -0.82, 0, 380, 0.20, 380, '#ddd2be', { ao: 1 });
    r.box(0, -0.40, 0, w * 2 + 1.0, 0.68, d * 2 + 1.0, isCastle ? '#5b616e' : '#535966');
    r.box(0, -0.06, 0, w * 2 + 0.5, 0.14, d * 2 + 0.5, frameCol);

    // Build EVERY floor stacked vertically (f = 0 .. floors-1)!
    for (let f = 0; f < floors; f++) {
      const y0 = f * fh;
      // Progressive subtle tapering on tall 4F-5F landmarks (Castle, Pagoda, Ginzan) for authentic silhouette!
      const shrink = (floors >= 4 && (theme === 'castle' || theme === 'temple')) ? (1 - f * 0.055) : 1.0;
      const fw = w * shrink, fd = d * shrink;
      const isGoldWall = (theme === 'gold' && f >= 1) || (isCastle && f === 2) || (isCastle && f === 4);
      const plaster = isGoldWall ? '#e5b842' : (isCastle && f === 0 ? '#69707d' : (isTaisho ? '#f2e8d4' : '#efe3cc'));

      // Inter-floor slab & overhanging exterior snow-dusted eave trim between stories!
      if (f > 0) {
        r.box(0, y0 - 0.14, 0, fw * 2 + 0.45, 0.28, fd * 2 + 0.45, '#4c2e1c');
        // Cutaway exterior mini-eave along North & West edges between stories
        r.box(0, y0 - 0.02, -fd - 0.35, fw * 2 + 1.2, 0.18, 0.85, roofCol, { layer: 'north' });
        r.box(-fw - 0.35, y0 - 0.02, 0, 0.85, 0.18, fd * 2 + 1.2, roofCol, { layer: 'west' });
      }

      // Cutaway North & West walls for this floor
      for (const layer of ['north', 'west']) {
        const north = layer === 'north', span = north ? fw : fd;
        const put = (u, y, v, a, b, c, col, opts = {}) => {
          if (north) r.box(u, y, -fd + v, a, b, c, col, { layer, ...opts });
          else r.box(-fw + v, y, u, c, b, a, col, { layer, ...opts });
        };
        put(0, y0 + fh * 0.5, 0, span * 2, fh, 0.26, plaster, isGoldWall ? { emit: 0.10 } : {});
        const nP = Math.max(5, Math.round(span / 2.8));
        for (let i = 0; i <= nP; i++) {
          put(lerp(-span + 0.18, span - 0.18, i / nP), y0 + fh * 0.5, 0.15, 0.26, fh, 0.34, frameCol);
        }
        for (const by of [0.35, fh - 0.18]) put(0, y0 + by, 0.17, span * 2 + 0.14, 0.20, 0.34, frameCol);
        put(0, y0 + 0.65, 0.14, span * 2 - 0.25, 1.05, 0.10, isTaisho && f === 0 ? BRICK[0] : (isTemple ? '#54261a' : '#583722'));
      }
      // Floor windows on North & West cutaway walls
      addWindow(r, -fw * 0.45, y0 + fh * 0.54, -fd + 0.20, Math.min(4.2, fw * 0.48), fh * 0.48, 0, 'north', isTaisho);
      addWindow(r,  fw * 0.45, y0 + fh * 0.54, -fd + 0.20, Math.min(4.2, fw * 0.48), fh * 0.48, 0, 'north', isTaisho);
      addWindow(r, -fw + 0.20, y0 + fh * 0.54, 0, Math.min(4.8, fd * 0.58), fh * 0.48, PI * 0.5, 'west', isTaisho);

      // Crown top-story cutaway roof eave + golden shachihoko/finials!
      if (f === floors - 1) {
        r.box(0, y0 + fh + 0.14, -fd - 0.22, fw * 2 + 1.4, 0.28, 1.15, roofCol, { layer: 'north' });
        r.box(0, y0 + fh + 0.32, -fd - 0.22, fw * 2 + 1.3, 0.16, 1.05, SNOW, { layer: 'north' });
        r.box(-fw - 0.22, y0 + fh + 0.14, 0, 1.15, 0.28, fd * 2 + 1.4, roofCol, { layer: 'west' });
        r.box(-fw - 0.22, y0 + fh + 0.32, 0, 1.05, 0.16, fd * 2 + 1.3, SNOW, { layer: 'west' });
        if (isCastle || theme === 'palace' || theme === 'gold') {
          for (const sx of [-fw + 0.5, fw - 0.5]) r.box(sx, y0 + fh + 0.85, -fd - 0.2, 0.48, 0.95, 0.48, GOLD, { emit: 0.28, layer: 'north' });
        }
      }
    }

    // Front-right 1F exit door gantry
    const exitX = w - 2.0;
    r.box(exitX, 0.02, d + 0.30, 3.0, 0.16, 0.88, '#9e683e');
    for (const s of [-1, 1]) r.box(exitX + s * 1.4, 0.32, d - 0.08, 0.20, 0.55, 0.24, frameCol);
    for (let i = 0; i < 5; i++) r.box(exitX - 1.0 + i * 0.5, 0.48, d - 0.16, 0.44, 0.12, 0.06, building.norenHex || INDIGO);
    return { min: [exitX - 1.5, -0.10, d - 0.55], max: [exitX + 1.5, 0.95, d + 0.65], totalH };
  }

  // =========================================================================
  // POPULATE EVERY STACKED FLOOR WITH UNIQUE, DENSE, STORYTELLING MICRO-VOXEL CRAFT!
  // =========================================================================
  function populateAllFloors(r, kind, spec) {
    const { w, d, floors, fh, theme } = spec;

    for (let f = 0; f < floors; f++) {
      const y = f * fh + 0.06;
      const shrink = (floors >= 4 && (theme === 'castle' || theme === 'temple')) ? (1 - f * 0.055) : 1.0;
      const fw = w * shrink, fd = d * shrink;

      // Connect floors cleanly with indoor staircase on front-left side!
      if (f < floors - 1) {
        addStairFlight(r, -fw + 1.6, fd - 1.4, y, fh, -1, theme === 'taisho' ? IRON : VERM);
      }

      // === 1. HIDAMARI 5-STORY GRAND CASTLE KEEP (ALL 5 FLOORS STACKED!) ===
      if (kind === 'castle') {
        if (f === 0) {
          addStone(r, 0, 0, fw * 2, fd * 2, y);
          // 1F Stone Armory & Daimyo Treasure Vault!
          for (const ax of [-8.5, -4.5, 4.5, 8.5]) addSamuraiArmour(r, ax, y, -fd + 2.2, 0);
          for (const sx of [-3.5, 0, 3.5]) {
            r.box(sx, y + 0.55, 2.5, 2.2, 1.0, 1.4, '#3a2214');
            r.box(sx, y + 1.12, 2.5, 1.9, 0.16, 1.2, GOLD, { emit: 0.24 }); // Gold senryobako chests
          }
          addVesselShelf(r, fw - 2.4, y, -2.0, 5.2, 3.0, -PI * 0.5);
          addLantern(r, -5.0, y + fh - 0.8, 2.0, '#ffae44', 1.2);
          addLantern(r,  5.0, y + fh - 0.8, 2.0, '#ffae44', 1.2);
          addPerson(r, 0, y + 0.06, 5.5, PI, 'guard', '#2a3448', 'idle', null, 11);
        } else if (f === 1) {
          addTatami(r, 0, 0, fw * 2 - 0.4, fd * 2 - 0.4, y, 8, 5, true);
          addShojiPartition(r, 4.2, -fd + 3.8, y, 7.2, fh - 0.4, true);
          // 2F Samurai War-Map Strategy Hall!
          r.box(-2.2, y + 0.82, 0.5, 6.2, 0.22, 4.2, '#4a2a16');
          r.box(-2.2, y + 0.98, 0.5, 5.2, 0.14, 3.2, '#5a8c62'); // Miniature island war map!
          for (const [mx, mz] of [[-3.4, 0.2], [-1.8, 0.8], [-0.8, -0.2]]) r.box(mx, y + 1.25, mz, 0.16, 0.45, 0.16, VERM);
          addBookshelf(r, 8.5, y, -fd + 1.2, 5.0, 3.2, 0);
          addPerson(r, -2.2, y + 0.06, 3.5, PI, 'samurai', '#8c2824', 'idle', null, 12);
          addPerson(r, -5.8, y + 0.06, 0.5, PI * 0.5, 'samurai', '#2c4668', 'idle', null, 13);
        } else if (f === 2) {
          // 3F SHOGUN GOLDEN AUDIENCE HALL (大広間・上段の間)!
          addTatami(r, 0, 0, fw * 2 - 0.4, fd * 2 - 0.4, y, 8, 5, true);
          addFloorPlanks(r, 0, -fd + 2.8, fw * 1.5, 4.8, y + 0.52, CYPRESS);
          addGoldScreen(r, 0, y + 0.54, -fd + 1.0, fw * 1.4, 3.0, 0);
          addSamuraiArmour(r, -5.2, y + 0.54, -fd + 2.8, 0);
          addSamuraiArmour(r,  5.2, y + 0.54, -fd + 2.8, 0);
          r.box(0, y + 0.92, -fd + 2.8, 2.4, 0.42, 1.6, CRIMSON); // Shogun dais cushion
          for (const tx of [-6.2, 0, 6.2]) addFeastTable(r, tx, 2.5, y + 0.04, 3.2, 1.35);
          addLantern(r, -6.5, y + fh - 0.8, 0, '#ffd470', 1.2);
          addLantern(r,  6.5, y + fh - 0.8, 0, '#ffd470', 1.2);
          addPerson(r, 0, y + 0.60, -fd + 2.8, 0, 'shogun', '#d8a434', 'sit', null, 14);
        } else if (f === 3) {
          // 4F PRINCESS KOTO & TEA SANCTUARY!
          addTatami(r, 0, 0, fw * 2 - 0.4, fd * 2 - 0.4, y, 7, 5, true);
          addShojiPartition(r, -2.5, -fd + 3.5, y, 6.5, fh - 0.4, true);
          addTokonoma(r, -7.2, y, -fd + 1.2, 3.6, 0);
          addIrori(r, 4.2, 0.8, y, 2.4);
          r.box(-6.8, y + 0.34, 2.5, 3.8, 0.38, 4.2, '#b83c58'); // Silk futon
          r.box(4.2, y + 0.36, -fd + 2.6, 2.8, 0.28, 0.65, '#8c5630'); // Koto harp
          addPerson(r, 4.2, y + 0.06, -fd + 3.6, PI, 'princess', '#d85c78', 'sit', null, 15);
        } else {
          // 5F TOP-FLOOR SHOGUN PANORAMIC GOLDEN THRONE!
          addFloorPlanks(r, 0, 0, fw * 2, fd * 2, y, CYPRESS);
          addGoldScreen(r, 0, y, -fd + 1.2, fw * 1.35, 3.1, 0);
          r.box(0, y + 0.65, -1.5, 3.6, 0.95, 2.6, VERM);
          r.box(0, y + 1.35, -1.5, 2.2, 0.55, 1.8, GOLD, { emit: 0.24 });
          addChandelier(r, 0, y + fh - 0.9, 0.5, 1.8);
        }
        continue;
      }

      // === 2. ABURAYA GRAND BATHHOUSE (4F STACKED!) ===
      if (kind === 'grand_yuya_palace') {
        if (f === 0) {
          addStone(r, 0, 0, fw * 2, fd * 2, y);
          addBath(r, -4.2, -1.2, 11.5, 7.6, y + 0.04, '#5ec7bd', '#8b929e');
          addFloorPlanks(r, fw - 4.4, 1.8, 8.2, 10.5, y + 0.10, CYPRESS);
          r.box(fw - 4.8, y + 0.85, -1.2, 3.8, 1.45, 1.4, '#54301a');
          addVesselShelf(r, fw - 1.5, y + 0.10, 2.8, 5.2, 3.0, -PI * 0.5);
          addPerson(r, fw - 4.8, y + 0.14, -2.4, 0, 'host', '#2c4a6e', 'idle', null, 21);
        } else if (f === 1) {
          addTatami(r, 0, 0, fw * 2 - 0.4, fd * 2 - 0.4, y, 8, 5, true);
          addFloorPlanks(r, 0, -fd + 2.6, fw * 1.45, 4.6, y + 0.48, CYPRESS);
          addGoldScreen(r, 0, y + 0.50, -fd + 1.0, 13.5, 2.8, 0);
          for (const tx of [-7.5, -2.5, 2.5, 7.5]) for (const tz of [1.2, 5.2]) addFeastTable(r, tx, tz, y + 0.04, 3.2, 1.35);
          for (const lx of [-8.0, 0, 8.0]) addLantern(r, lx, y + fh - 0.8, 0.5, '#ff6834', 1.2);
          addPerson(r, 0, y + 0.54, -fd + 2.8, 0, 'geisha', '#d43a48', 'idle', null, 22);
        } else if (f === 2) {
          addTatami(r, 0, 0, fw * 2 - 0.4, fd * 2 - 0.4, y, 8, 5, true);
          addShojiPartition(r, 0.5, -fd + 4.2, y, 8.0, fh - 0.4, true);
          addIrori(r, -5.5, 0.5, y, 2.6);
          addTokonoma(r, -5.5, y, -fd + 1.2, 3.8, 0);
          addTokonoma(r,  6.5, y, -fd + 1.2, 3.8, 0);
          r.box(6.5, y + 0.34, 2.5, 4.2, 0.40, 4.6, '#9e2a34');
          addPerson(r, -5.5, y + 0.06, 3.0, PI, 'guest', '#46688a', 'sit', null, 23);
        } else {
          addFloorPlanks(r, 0, 0, fw * 2, fd * 2, y, CYPRESS);
          addBath(r, 0, -0.8, 9.8, 6.2, y + 0.04, '#76d8cc', CYPRESS[0]);
          addChandelier(r, 0, y + fh - 0.9, -0.8, 2.0);
          for (const sx of [-9.0, 9.0]) addVelvetSofa(r, sx, 2.2, y, sx < 0 ? PI * 0.5 : -PI * 0.5);
        }
        continue;
      }

      // === 3. GINZAN 5-STORY PALACE RYOKAN (ALL 5 FLOORS STACKED!) ===
      if (kind === 'ginzan_four_story_ryokan') {
        if (f === 0) {
          addFloorPlanks(r, 0, 0, fw * 2, fd * 2, y, WOOD);
          addTatami(r, -4.5, -1.0, 9.5, 8.5, y + 0.14, 5, 4, true);
          addIrori(r, -4.5, -1.0, y + 0.16, 2.4);
          r.box(5.5, y + 0.80, -3.2, 5.2, 1.35, 1.5, '#4c2c18');
          addBath(r, 5.2, 3.4, 6.8, 4.2, y + 0.04, '#6ecbc0', CYPRESS[0]);
          addVesselShelf(r, fw - 1.4, y, -3.2, 4.2, 2.8, -PI * 0.5);
          addPerson(r, 5.5, y + 0.06, -4.5, 0, 'host', '#243c60', 'idle', null, 31);
        } else if (f === 1) {
          addTatami(r, 0, 0, fw * 2 - 0.4, fd * 2 - 0.4, y, 7, 5, true);
          addShojiPartition(r, 0, -fd + 3.5, y, 6.5, fh - 0.4, true);
          for (const tx of [-6.5, 6.5]) for (const tz of [-2.4, 2.8]) addFeastTable(r, tx, tz, y + 0.04, 3.2, 1.35);
          addLantern(r, -6.5, y + fh - 0.8, 0, '#ff9842', 1.1);
          addLantern(r,  6.5, y + fh - 0.8, 0, '#ff9842', 1.1);
        } else if (f === 2) {
          addTatami(r, 0, 0, fw * 2 - 0.4, fd * 2 - 0.4, y, 7, 5, true);
          r.box(0, y + fh * 0.52, -fd + 0.34, 3.4, 3.4, 0.12, '#ffd884', { emit: 0.42, layer: 'north' });
          addIrori(r, -2.8, 0.8, y, 2.3);
          addTokonoma(r, 5.8, y, -fd + 1.2, 3.6, 0);
          r.box(5.8, y + 0.34, 2.6, 3.8, 0.38, 4.2, '#9a2832');
        } else if (f === 3) {
          addFloorPlanks(r, 0, 0, fw * 2, fd * 2, y, CYPRESS);
          addBath(r, -3.8, -0.5, 8.5, 6.8, y + 0.04, '#6ad2c8', CYPRESS[0]);
          addTatami(r, 5.8, 0.5, 7.2, 8.0, y + 0.14, 4, 4, false);
          addFeastTable(r, 5.8, 0.5, y + 0.16, 2.8, 1.25);
        } else {
          addFloorPlanks(r, 0, 0, fw * 2, fd * 2, y, CYPRESS);
          addChandelier(r, 0, y + fh - 0.8, 0, 1.8);
          for (const [bx, bz] of [[-4.8, -2.0], [4.8, -2.0], [-4.8, 2.8], [4.8, 2.8]]) addBistroSet(r, bx, bz, y);
        }
        continue;
      }

      // === 4. TAISHO ROMAN IMPERIAL CLOCK TOWER HOTEL (4F STACKED + TOOTHED CLOCKWORK!) ===
      if (kind === 'taisho_retro_hotel') {
        if (f === 0) {
          addMarble(r, 0, 0, fw * 2, fd * 2, y);
          r.box(0, y + 0.04, 1.2, 4.8, 0.06, fd * 1.5, CRIMSON);
          r.box(6.2, y + 0.80, -3.2, 6.2, 1.40, 1.7, '#4a2416');
          addVesselShelf(r, 6.2, y + 0.10, -fd + 1.2, 6.0, 3.0, 0);
          // Roaring Stone Fireplace + Velvet Lounge Sofas
          r.box(-fw + 1.1, y + 1.9, -1.2, 1.6, 3.6, 4.4, STONE[0]);
          r.box(-fw + 1.7, y + 0.75, -1.2, 0.9, 1.0, 2.2, '#ff6820', { emit: 0.58 });
          const lamp = addLamp(r, -fw + 2.6, y + 1.1, -1.2, 12.0, 0.9, [1.0, 0.56, 0.24]);
          r.fires.push({ x: -fw + 1.8, y: y + 0.55, z: -1.2, s: 0.62, lamp, phase: 1.5 });
          addVelvetSofa(r, -5.2, 2.2, y, PI * 0.5);
          addChandelier(r, 0, y + fh - 0.8, 0, 2.0);
          addPerson(r, 6.2, y + 0.06, -4.6, 0, 'host', '#1f2634', 'idle', null, 41);
        } else if (f === 1) {
          addFloorPlanks(r, 0, 0, fw * 2, fd * 2, y, ['#6b3e22', '#7a4829']);
          addGrandPiano(r, -6.2, y, -3.2);
          for (const [bx, bz] of [[4.2, -3.2], [4.2, 2.8], [-3.2, 3.2], [9.0, 0.0]]) addBistroSet(r, bx, bz, y);
          addChandelier(r, -4.0, y + fh - 0.8, 0, 1.6);
          addChandelier(r,  5.0, y + fh - 0.8, 0, 1.6);
          addPerson(r, -6.2, y + 0.06, -0.7, PI, 'artist', '#222634', 'sit', null, 42);
        } else if (f === 2) {
          addFloorPlanks(r, 0, 0, fw * 2, fd * 2, y, WOOD);
          r.box(0, y + 0.04, 0, 13.5, 0.06, 9.0, '#7c2428');
          // Imperial Canopy Bed + Floor-to-Ceiling Packed Bookshelves!
          r.box(-5.5, y + 0.62, -2.0, 4.4, 0.88, 4.8, '#f4ece0');
          r.box(-5.5, y + 0.90, -0.6, 4.2, 0.32, 3.2, CRIMSON);
          for (const sx of [-7.6, -3.4]) for (const sz of [-4.3, 0.3]) r.box(sx, y + 1.9, sz, 0.20, 3.6, 0.20, DARK);
          r.box(-5.5, y + 3.68, -2.0, 4.6, 0.20, 5.0, '#8c2428');
          addBookshelf(r, 4.5, y, -fd + 1.1, 7.6, 3.6, 0);
          addBookshelf(r, fw - 1.2, y, 1.0, 6.2, 3.6, -PI * 0.5);
          addVelvetSofa(r, 4.5, 2.6, y, PI);
          addChandelier(r, 0, y + fh - 0.8, 0, 1.7);
        } else {
          // 4F: GIANT TOOTHED GOLDEN CLOCKWORK MECHANISM!
          addStone(r, 0, 0, fw * 2, fd * 2, y);
          r.box(0, y + fh * 0.52, -fd + 0.42, 5.2, 5.2, 0.16, '#fff4cf', { emit: 0.55, layer: 'north' });
          addToothedGear(r, 0, y + 2.3, -1.8, 2.1);
          addToothedGear(r, -4.4, y + 1.9, -0.8, 1.6);
          addToothedGear(r,  4.4, y + 2.6, -1.0, 1.7);
          addToothedGear(r, 0, y + 2.1, 2.6, 1.5);
          addLamp(r, 0, y + 3.5, 0, 16.0, 0.9, [1.0, 0.86, 0.48]);
        }
        continue;
      }

      // === 5. FIVE-STORY PAGODAS (Snow & Kyoto — ALL 5 FLOORS STACKED AROUND HEART PILLAR!) ===
      if (kind === 'snow_five_story_pagoda' || kind === 'kyoto_pagoda') {
        addFloorPlanks(r, 0, 0, fw * 2, fd * 2, y, WOOD);
        r.box(0, y + fh * 0.5, 0, 1.65, fh, 1.65, VERM);
        r.box(0, y + fh * 0.5, 0, 1.82, 0.18, 1.82, GOLD, { emit: 0.22 });
        if (f === 0) {
          r.box(0, y + 0.55, 0, 6.8, 1.0, 6.8, '#4c2618');
          for (const [bx, bz] of [[0, 2.5], [0, -2.5], [2.5, 0], [-2.5, 0]]) {
            r.box(bx, y + 1.3, bz, 1.2, 0.4, 1.2, GOLD, { emit: 0.22 });
            r.box(bx, y + 2.2, bz, 0.85, 1.4, 0.75, '#f2c84b', { emit: 0.36 });
          }
        } else if (f === 1) {
          addBookshelf(r, -fw + 2.4, y, -2.0, 5.2, 3.2, PI * 0.5);
          addBookshelf(r,  fw - 2.4, y, -2.0, 5.2, 3.2, -PI * 0.5);
        } else if (f === 2) {
          for (let i = 0; i < 6; i++) {
            const a = (i / 6) * PI * 2;
            addLantern(r, Math.cos(a) * (fw * 0.55), y + fh - 0.9, Math.sin(a) * (fd * 0.55), '#ffae44', 1.15);
          }
        } else if (f === 3) {
          addTatami(r, 0, 0, fw * 1.75, fd * 1.75, y + 0.08, 6, 6, true);
          for (const [ix, iz] of [[-4.2, 3.5], [4.2, 3.5], [-4.2, -3.5], [4.2, -3.5]]) {
            r.box(ix, y + 0.55, iz, 1.0, 0.8, 1.0, '#3a4a44');
            r.steam.push({ x: ix, y: y + 1.05, z: iz, spread: 0.3, count: 4 });
          }
        } else {
          r.box(3.8, y + 2.2, 2.8, 1.6, 2.1, 1.6, '#364d44');
          addLantern(r, -3.8, y + fh - 0.8, -3.8, '#ffd478', 1.2);
          addLantern(r,  3.8, y + fh - 0.8, -3.8, '#ffd478', 1.2);
        }
        continue;
      }

      // === 6. TAISHO STAINED-GLASS CAFE (2F STACKED — Packed Siphon Bar + Velvet Jazz Lounge!) ===
      if (kind === 'taisho_stained_glass_cafe') {
        if (f === 0) {
          addMarble(r, 0, 0, fw * 2, fd * 2, y);
          // Mahogany Siphon Coffee Bar + Glass Pastry Showcase + Wall Bottle Rack + 4 Full Bistro Sets!
          r.box(-4.2, y + 0.78, -fd + 2.6, 7.6, 1.38, 1.6, '#462214');
          r.box(-4.2, y + 1.68, -fd + 2.6, 2.8, 0.62, 1.1, '#ffe4a8', { emit: 0.34 });
          for (let c = -2; c <= 2; c++) r.box(-4.2 + c * 0.48, y + 1.68, -fd + 2.6, 0.28, 0.24, 0.28, pick(BOOKS, c + 3));
          addVesselShelf(r, -4.2, y, -fd + 0.9, 7.2, 3.0, 0);
          for (const [bx, bz] of [[5.2, -3.2], [5.2, 3.0], [-4.5, 3.2], [0.5, 0.8]]) addBistroSet(r, bx, bz, y);
          addChandelier(r, 0.5, y + fh - 0.8, 0.5, 1.7);
          addPerson(r, -4.2, y + 0.06, -fd + 1.4, 0, 'host', '#242a38', 'idle', null, 61);
        } else {
          addFloorPlanks(r, 0, 0, fw * 2, fd * 2, y, WOOD);
          addGrandPiano(r, 5.8, y, -3.0);
          addVelvetSofa(r, -4.5, -2.4, y, 0);
          addVelvetSofa(r, -4.5,  3.2, y, PI);
          addVelvetSofa(r,  4.8,  3.4, y, PI);
          addBookshelf(r, -4.5, y, -fd + 1.0, 6.2, 3.2, 0);
          addChandelier(r, 0, y + fh - 0.8, 0, 1.6);
        }
        continue;
      }

      // === 7. KAWADOKO SNOW RYOTEI & GION OCHAYA (2F-3F STACKED — Multi-Room Dining & Stage!) ===
      if (kind === 'kawadoko_snow_ryotei' || kind === 'kyoto_gion_ochaya' || kind === 'kyoto_lakeside_ryotei' || kind === 'temple_shukubo_saryo') {
        addTatami(r, 0, 0, fw * 2 - 0.4, fd * 2 - 0.4, y, 7, 5, true);
        if (f === 0) {
          addShojiPartition(r, -1.2, -fd + 3.8, y, 7.2, fh - 0.4, true);
          addIrori(r, -6.2, -1.2, y, 2.3);
          addTokonoma(r, -6.2, y, -fd + 1.1, 3.6, 0);
          addVesselShelf(r, fw - 1.3, y, -1.5, 5.2, 2.8, -PI * 0.5);
          for (const tz of [-2.4, 2.8]) addFeastTable(r, 4.5, tz, y + 0.04, 3.4, 1.35);
          addGoldScreen(r, 4.5, y + 0.04, -fd + 1.2, 7.5, 2.5, 0);
          addLantern(r, -5.0, y + fh - 0.8, 2.0, '#ff9842', 1.15);
          addLantern(r,  4.5, y + fh - 0.8, 2.0, '#ff9842', 1.15);
          addPerson(r, 1.2, y + 0.06, 2.4, 0, 'host', '#a83430', 'idle', null, 71);
        } else {
          addFloorPlanks(r, 0, -fd + 2.4, fw * 1.4, 4.2, y + 0.44, CYPRESS);
          addGoldScreen(r, 0, y + 0.46, -fd + 1.0, fw * 1.3, 2.6, 0);
          r.box(-3.8, y + 1.1, -fd + 2.4, 1.2, 1.2, 1.0, VERM); // Taiko drum
          for (const tx of [-5.8, 0, 5.8]) addFeastTable(r, tx, 2.6, y + 0.04, 3.0, 1.3);
          addTokonoma(r, fw - 1.3, y, 1.0, 3.2, -PI * 0.5);
          addLantern(r, -5.2, y + fh - 0.8, 0, '#ffbe58', 1.15);
          addLantern(r,  5.2, y + fh - 0.8, 0, '#ffbe58', 1.15);
          addPerson(r, 0, y + 0.50, -fd + 2.6, 0, 'geisha', '#c83c48', 'idle', null, 72);
        }
        continue;
      }

      // === 8. GRAND SAKE BREWERY (2F STACKED — Giant Vats, Tasting Bar & Koji Loft!) ===
      if (kind === 'snow_sake_brewery' || kind === 'kyoto_brewery') {
        if (f === 0) {
          addStone(r, 0, 0, fw * 2, fd * 2, y);
          for (const [vx, vz] of [[-7.2, -3.2], [-2.4, -3.2], [2.4, -3.2], [7.2, -3.2]]) {
            r.box(vx, y + 1.6, vz, 3.2, 3.0, 3.2, '#8c5a32');
            for (const hy of [0.7, 1.6, 2.5]) r.box(vx, y + hy, vz, 3.35, 0.14, 3.35, '#4c321c');
            r.box(vx, y + 3.15, vz, 2.7, 0.10, 2.7, '#f6f2e8');
            r.steam.push({ x: vx, y: y + 3.3, z: vz, spread: 0.45, count: 4 });
          }
          r.box(-3.8, y + 0.78, 3.8, 7.6, 1.35, 1.5, '#54321a');
          addVesselShelf(r, fw - 1.3, y, 2.2, 4.8, 2.8, -PI * 0.5);
          for (let b = 0; b < 4; b++) r.box(4.2 + b * 1.4, y + 0.65, 3.8, 1.1, 1.2, 1.1, '#d8c28c');
          addPerson(r, -3.8, y + 0.06, 2.4, 0, 'brewer', '#243a5e', 'idle', null, 81);
        } else {
          addFloorPlanks(r, 0, 0, fw * 2, fd * 2, y, CYPRESS);
          for (const sx of [-5.8, 0, 5.8]) for (const sz of [-2.4, 2.6]) {
            r.box(sx, y + 0.72, sz, 4.0, 0.22, 2.0, CYPRESS[0]);
            r.box(sx, y + 0.88, sz, 3.5, 0.14, 1.6, '#f6f0e2');
          }
          addLantern(r, -5.0, y + fh - 0.8, 0, '#ffbe58', 1.15);
          addLantern(r,  5.0, y + fh - 0.8, 0, '#ffbe58', 1.15);
        }
        continue;
      }

      // === 9. MASTER GASSHO HOUSE (3F STACKED — Irori Living -> Looms -> A-Frame Attic!) ===
      if (kind === 'master_gassho') {
        if (f === 0) {
          addFloorPlanks(r, 0, 0, fw * 2, fd * 2, y, ['#4d301d', '#5c3a24']);
          addTatami(r, 0, -0.5, 11.5, 8.8, y + 0.12, 6, 4, false);
          addIrori(r, 0, -0.5, y + 0.14, 3.0);
          addVesselShelf(r, fw - 1.3, y, -1.5, 5.2, 2.8, -PI * 0.5);
          addPerson(r, 0, y + 0.18, 2.4, PI, 'elder', '#4c3e32', 'sit', null, 91);
        } else if (f === 1) {
          addFloorPlanks(r, 0, 0, fw * 2, fd * 2, y, WOOD);
          for (const sx of [-5.5, 0, 5.5]) {
            r.box(sx, y + 1.15, -1.8, 2.6, 2.1, 2.6, '#7a4d2c');
            r.box(sx, y + 1.30, -1.8, 2.0, 0.14, 2.2, '#e6d8c0');
          }
          addBookshelf(r, 0, y, -fd + 1.0, 6.2, 2.8, 0);
        } else {
          addFloorPlanks(r, 0, 0, fw * 2, fd * 2, y, ['#5c3a22', '#6b452a']);
          for (let z = -fd + 2; z <= fd - 2; z += 2.6) {
            r.box(-4.0, y + 2.4, z, 0.30, 5.2, 0.30, DARK, { roll: -0.52 });
            r.box( 4.0, y + 2.4, z, 0.30, 5.2, 0.30, DARK, { roll:  0.52 });
          }
          addLantern(r, 0, y + fh - 0.9, 0, '#ffae48', 1.2);
        }
        continue;
      }

      // === 10. KYOTO KIYOMIZU / KINKAKU / SHRINES / ROMON / SPECIALTY SHOPS ===
      if (kind === 'kyoto_kiyomizu' || kind === 'kyoto_kinkaku' || kind === 'snow_copper_shrine' || kind === 'snow_romon_gate' || kind === 'kyoto_romon') {
        addTatami(r, 0, 0, fw * 2 - 0.4, fd * 2 - 0.4, y, 8, 5, true);
        addFloorPlanks(r, 0, -fd + 2.8, fw * 1.5, 4.8, y + 0.52, CYPRESS);
        addGoldScreen(r, 0, y + 0.54, -fd + 1.0, fw * 1.35, 2.9, 0);
        if (kind === 'snow_copper_shrine') {
          r.box(0, y + 2.4, -fd + 2.4, 2.0, 2.0, 0.22, '#ffe280', { emit: 0.45 });
          for (const sx of [-3.2, 3.2]) r.box(sx, y + 2.4, 1.5, 0.38, 4.6, 0.38, VERM);
          r.box(0, y + 4.4, 1.5, 7.6, 0.36, 0.44, VERM);
          r.box(0, y + 0.80, 4.2, 4.0, 1.3, 1.5, '#58341c');
          addPerson(r, -3.2, y + 0.06, 2.5, 0.4, 'miko', '#f4ede4', 'idle', null, 101);
        } else if (kind === 'snow_romon_gate' || kind === 'kyoto_romon') {
          if (f === 0) {
            addStone(r, 0, 0, fw * 2, fd * 2, y);
            r.box(0, y + 2.6, 0, 3.2, 3.2, 3.2, '#e63626', { emit: 0.46 });
            for (const sx of [-6.8, 6.8]) addSamuraiArmour(r, sx, y, -1.0, 0);
          } else {
            r.box(0, y + 2.0, -1.2, 2.8, 2.8, 2.4, VERM);
            addGoldScreen(r, -5.8, y + 0.04, -2.0, 4.8, 2.4, 0.3);
            addGoldScreen(r,  5.8, y + 0.04, -2.0, 4.8, 2.4, -0.3);
          }
        } else {
          // Kiyomizu / Kinkaku Golden Kannon Sanctuary!
          r.box(0, y + 1.0, -fd + 2.8, 2.8, 0.75, 2.8, GOLD, { emit: 0.24 });
          r.box(0, y + 2.5, -fd + 2.8, 1.4, 2.4, 1.1, '#f2c84b', { emit: 0.38 });
          r.box(0, y + 2.8, -fd + 2.0, 3.8, 3.8, 0.14, '#ffe07a', { emit: 0.32 });
        }
        addLantern(r, -6.0, y + fh - 0.8, 2.0, '#ffae44', 1.2);
        addLantern(r,  6.0, y + fh - 0.8, 2.0, '#ffae44', 1.2);
        continue;
      }

      // === 11. BATHS, BOATHOUSE, BLACKSMITH, KURA, EMADO, BELL TOWER & ALL SHOPS ===
      if (kind === 'grand_rotenburo_palace' || kind === 'snow_footbath_pavilion' || kind === 'snow_flat_onsen_inn') {
        addStone(r, 0, 0, fw * 2, fd * 2, y);
        addBath(r, kind === 'snow_flat_onsen_inn' ? 4.8 : 0, -0.6, kind === 'snow_flat_onsen_inn' ? 7.8 : fw * 1.4, fd * 1.18, y + 0.04, '#62d2c6', CYPRESS[0]);
        if (kind === 'snow_flat_onsen_inn') {
          addTatami(r, -5.8, 0, 9.2, 8.8, y + 0.14, 4, 4, true);
          addIrori(r, -5.8, 0, y + 0.16, 2.3);
          addTokonoma(r, -5.8, y + 0.14, -fd + 1.2, 3.4, 0);
        }
        addLantern(r, -fw * 0.65, y + fh - 0.8, 2.2, '#ffae48', 1.2);
        addLantern(r,  fw * 0.65, y + fh - 0.8, 2.2, '#ffae48', 1.2);
      } else if (kind === 'snow_boathouse' && f === 0) {
        addFloorPlanks(r, -fw * 0.55, 0, fw * 0.9, fd * 2, y + 0.08, WOOD);
        addFloorPlanks(r,  fw * 0.55, 0, fw * 0.9, fd * 2, y + 0.08, WOOD);
        r.box(0, y, 0, 6.8, 0.12, fd * 2, '#3d98a4', { emit: 0.24 });
        r.box(0, y + 0.42, 0.2, 2.6, 0.68, 8.8, '#6e4426');
        r.box(0, y + 0.84, 0.2, 1.8, 0.14, 2.4, CRIMSON);
        addLantern(r, 0, y + fh - 0.8, 0, '#ffbe58', 1.2);
      } else if (kind === 'snow_blacksmith') {
        addStone(r, 0, 0, fw * 2, fd * 2, y);
        r.box(-5.2, y + 1.4, -3.2, 4.4, 2.6, 3.6, '#4e525c');
        r.box(-5.2, y + 1.25, -1.2, 2.0, 1.1, 0.55, '#ff6418', { emit: 0.62 });
        const lamp = addLamp(r, -5.2, y + 1.6, -0.4, 12.0, 1.0, [1.0, 0.48, 0.18]);
        r.fires.push({ x: -5.2, y: y + 0.95, z: -1.2, s: 0.72, lamp, phase: 2.2 });
        r.box(0, y + 0.65, 0.8, 1.8, 1.1, 0.95, IRON);
        addSamuraiArmour(r, 6.2, y, -2.5, -PI * 0.5);
        addPerson(r, -1.2, y + 0.06, 1.4, 1.2, 'smith', '#2d323e', 'idle', null, 121);
      } else if (kind === 'grand_kura_storehouse') {
        addFloorPlanks(r, 0, 0, fw * 2, fd * 2, y, WOOD);
        addGoldScreen(r, 0, y + 0.04, -fd + 1.4, 9.5, 2.5, 0);
        for (const sx of [-5.2, 0, 5.2]) addSamuraiArmour(r, sx, y, 1.8, 0);
        addVesselShelf(r, fw - 1.3, y, -1.0, 5.0, 2.8, -PI * 0.5);
      } else if (kind === 'shrine_emado_kyozo') {
        addFloorPlanks(r, 0, 0, fw * 2, fd * 2, y, CYPRESS);
        r.box(0, y + 2.2, -0.5, 4.4, 3.8, 4.4, VERM);
        r.box(0, y + 2.2, -0.5, 4.4, 3.8, 4.4, VERM, { yaw: PI * 0.25 });
        r.box(0, y + 4.3, -0.5, 5.2, 0.34, 5.2, GOLD, { emit: 0.24 });
      } else if (kind === 'snow_bell_tower') {
        addStone(r, 0, 0, fw * 2, fd * 2, y);
        r.box(0, y + 3.0, 0, 2.8, 3.4, 2.8, '#344c44');
        r.box(0, y + 2.0, 4.0, 0.60, 0.60, 5.0, '#8a5832');
      } else {
        // Dense 2-Story Specialty Shops (Manju, Shateki, Wagasa, Kokeshi, Amazake, Kimono, Wagashi, Annex)
        if (f === 0) {
          addFloorPlanks(r, 0, 0, fw * 2, fd * 2, y, WOOD);
          addTatami(r, -4.0, 2.0, 7.2, 5.4, y + 0.12, 4, 3, false);
          r.box(3.4, y + 0.78, -2.2, 7.8, 1.32, 1.6, '#58341c');
          addVesselShelf(r, 3.4, y, -fd + 1.0, 7.4, 2.8, 0);
          for (let i = -3; i <= 3; i++) {
            const px = 3.4 + i * 1.0;
            r.box(px, y + 1.62, -2.2, 0.58, 0.52, 0.58, pick(BOOKS, i + 4), { emit: 0.16 });
            if ((kind === 'onsen_manju_shop' || kind === 'snow_amazake_teahouse') && i % 2 === 0) {
              r.steam.push({ x: px, y: y + 1.95, z: -2.2, spread: 0.28, count: 4 });
            }
          }
          addIrori(r, -4.0, 2.0, y + 0.14, 2.1);
          addLantern(r, 3.4, y + fh - 0.8, -2.2, '#ff9842', 1.1);
          addPerson(r, 3.4, y + 0.06, -3.6, 0, 'host', '#2c4a6e', 'idle', null, 131);
        } else {
          addTatami(r, 0, 0, fw * 2 - 0.4, fd * 2 - 0.4, y, 6, 4, true);
          addGoldScreen(r, 0, y + 0.04, -fd + 1.4, 8.6, 2.5, 0);
          for (const tx of [-4.2, 4.2]) addFeastTable(r, tx, 1.8, y + 0.04, 3.0, 1.3);
          addTokonoma(r, fw - 1.3, y, -1.2, 3.2, -PI * 0.5);
          addLantern(r, -4.2, y + fh - 0.8, 0, '#ffbe58', 1.1);
          addLantern(r,  4.2, y + fh - 0.8, 0, '#ffbe58', 1.1);
        }
      }
    }
  }

  function buildMasterInterior(building) {
    const spec = getSpec(building);
    if (!spec) return null;
    if ((building.variant === 'castle' || building.interiorType === 'castle') && H.InteriorCastle && H.InteriorCastle.build) {
      return H.InteriorCastle.build(building);
    }
    const bKey = building.masterInterior || building.kind || building.variant || '';
    if (bKey === 'grand_yuya_palace' && H.InteriorAburaya && H.InteriorAburaya.build) {
      return H.InteriorAburaya.build(building);
    }
    if (bKey === 'taisho_retro_hotel' && H.InteriorClockHotel && H.InteriorClockHotel.build) {
      return H.InteriorClockHotel.build(building);
    }
    if (bKey === 'ginzan_four_story_ryokan' && H.InteriorGinzan && H.InteriorGinzan.build) {
      return H.InteriorGinzan.build(building);
    }
    if (bKey === 'kyoto_kinkaku' && H.InteriorKinkaku && H.InteriorKinkaku.build) {
      return H.InteriorKinkaku.build(building);
    }
    if (bKey === 'kyoto_kiyomizu' && H.InteriorKiyomizu && H.InteriorKiyomizu.build) {
      return H.InteriorKiyomizu.build(building);
    }
    if ((bKey === 'kyoto_pagoda' || bKey === 'snow_five_story_pagoda') && H.InteriorPagoda && H.InteriorPagoda.build) {
      return H.InteriorPagoda.build(building);
    }
    if (bKey === 'master_gassho' && H.InteriorGassho && H.InteriorGassho.build) {
      return H.InteriorGassho.build(building);
    }
    if (bKey === 'kyoto_gion_ochaya' && H.InteriorGion && H.InteriorGion.build) {
      return H.InteriorGion.build(building);
    }
    if ((bKey === 'snow_sake_brewery' || bKey === 'kyoto_brewery') && H.InteriorBrewery && H.InteriorBrewery.build) {
      return H.InteriorBrewery.build(building);
    }
    if ((bKey === 'kawadoko_snow_ryotei' || bKey === 'kyoto_lakeside_ryotei') && H.InteriorRyotei && H.InteriorRyotei.build) {
      return H.InteriorRyotei.build(building);
    }
    if (bKey === 'taisho_stained_glass_cafe' && H.InteriorCafe && H.InteriorCafe.build) {
      return H.InteriorCafe.build(building);
    }
    if (bKey === 'grand_rotenburo_palace' && H.InteriorRotenburo && H.InteriorRotenburo.build) {
      return H.InteriorRotenburo.build(building);
    }
    if ((bKey === 'snow_romon_gate' || bKey === 'kyoto_romon') && H.InteriorRomon && H.InteriorRomon.build) {
      return H.InteriorRomon.build(building);
    }
    if (bKey === 'snow_copper_shrine' && H.InteriorShrine && H.InteriorShrine.build) {
      return H.InteriorShrine.build(building);
    }
    if (bKey === 'snow_boathouse' && H.InteriorBoathouse && H.InteriorBoathouse.build) {
      return H.InteriorBoathouse.build(building);
    }
    if (bKey === 'snow_bell_tower' && H.InteriorBellTower && H.InteriorBellTower.build) {
      return H.InteriorBellTower.build(building);
    }
    if (bKey === 'shrine_emado_kyozo' && H.InteriorEmado && H.InteriorEmado.build) {
      return H.InteriorEmado.build(building);
    }
    if (bKey === 'snow_footbath_pavilion' && H.InteriorFootbath && H.InteriorFootbath.build) {
      return H.InteriorFootbath.build(building);
    }
    if (bKey === 'snow_flat_onsen_inn' && H.InteriorFlatInn && H.InteriorFlatInn.build) {
      return H.InteriorFlatInn.build(building);
    }
    if (bKey === 'yuya_annex_corridor' && H.InteriorYuyaAnnex && H.InteriorYuyaAnnex.build) {
      return H.InteriorYuyaAnnex.build(building);
    }
    if (bKey === 'temple_shukubo_saryo' && H.InteriorShukubo && H.InteriorShukubo.build) {
      return H.InteriorShukubo.build(building);
    }
    if (bKey === 'grand_kura_storehouse' && H.InteriorKura && H.InteriorKura.build) {
      return H.InteriorKura.build(building);
    }
    if (bKey === 'snow_amazake_teahouse' && H.InteriorAmazake && H.InteriorAmazake.build) {
      return H.InteriorAmazake.build(building);
    }
    if (bKey === 'kokeshi_craft_shop' && H.InteriorKokeshi && H.InteriorKokeshi.build) {
      return H.InteriorKokeshi.build(building);
    }
    if (bKey === 'onsen_manju_shop' && H.InteriorManju && H.InteriorManju.build) {
      return H.InteriorManju.build(building);
    }
    if (bKey === 'snow_blacksmith' && H.InteriorBlacksmith && H.InteriorBlacksmith.build) {
      return H.InteriorBlacksmith.build(building);
    }
    if (bKey === 'kyoto_wagashi' && H.InteriorWagashi && H.InteriorWagashi.build) {
      return H.InteriorWagashi.build(building);
    }
    if (bKey === 'shateki_arcade' && H.InteriorShateki && H.InteriorShateki.build) {
      return H.InteriorShateki.build(building);
    }
    if (bKey === 'wagasa_lantern_shop' && H.InteriorWagasa && H.InteriorWagasa.build) {
      return H.InteriorWagasa.build(building);
    }
    if (bKey === 'kyoto_kimono' && H.InteriorKimono && H.InteriorKimono.build) {
      return H.InteriorKimono.build(building);
    }
    const totalH = spec.floors * spec.fh;
    const room = {
      w: spec.w, d: spec.d, h: totalH,
      title: spec.title,
      floors: [spec.title],
      floorIdx: 0,
      boxes: [], north: [], west: [], windows: [], fires: [], steam: [],
      people: [], cats: [], tools: [], water: [], lights: []
    };
    room.box = (x, y, z, sx, sy, sz, hex, options = {}) => {
      const { yaw = 0, pitch = 0, roll = 0, emit = 0, ao = 0.96, layer = 'boxes' } = options;
      room[layer].push({ cx: x, cy: y, cz: z, sx, sy, sz, col: rgb(hex), yaw, pitch, roll, emit, ao });
    };
    const exitDoorBox = buildStackedDollhouseShell(room, spec, building);
    const kind = (building.variant === 'castle' || building.interiorType === 'castle')
      ? 'castle' : (building.masterInterior || building.kind || building.variant);
    populateAllFloors(room, kind, spec);
    return { room, bounds: { w: spec.w, h: totalH, d: spec.d }, exitDoorBox, spec };
  }

  H.MasterInteriors = { CATALOG, getSpec, buildMasterInterior };
})();
