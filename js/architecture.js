// Parametric Japanese Voxel Architecture Engine (12 Archetypes x 12 Roof Palettes x 4 Roof Forms x 6 Wall Styles x Modular Facades = 1,000+ Cohesive Designs)
(() => {
  'use strict';

  const H = (window.Hidamari = window.Hidamari || {});
  const { clamp, lerp, hash3, seededRng, hexToRgb, shadeHex } = H.Math;
  const E = H.Engine;

  // Shared scene registries populated during world generation
  const Scene = {
    microBoxes: [],
    customMeshes: [],
    staticLights: [],
    enterableBuildings: [],
    workStations: [],     // { kind, label, x, y, z, yaw, role, shirt, obi, hat, stallKind, customers: [{x,y,z,yaw,occupiedBy}] }
    seatSpots: [],        // { x, y, z, yaw, mode, col, hat, label, occupiedBy, exitX, exitZ }
    harvestSpots: [],     // { x, y, z, yaw, occupiedBy, exitX, exitZ }
    fishSpots: [],        // { x, y, z, yaw, label, occupiedBy }
    skyPaths: [],         // array of polylines [[x,y,z], ...]
    skyWaterfalls: [],    // { x, z, topY, bottomY, width }
    yaguruma: [],         // { x, y, z }
    chimneys: [],
    steamSpots: [],
    campfires: [],
    waterwheels: [],
    windmills: [],
    clockTowers: [],
    observatories: [],
    laundryLines: [],
    balconyFutons: [],
    koinobori: [],
    koinoboriPoles: [],
    nohActors: [],
    cargoBoats: [],
    dyeBanners: [],
    skyOrbs: [],
    floatingCrystals: [],
    spiritTrees: [],
    floatingIslets: [],
    marineObstacles: [],  // { x, z, r } water-mounted pillars, stages, torii & piers avoided by boats/sea wildlife
    furinChimes: [],      // { x, y, z, col, strip, phase } animated swaying glass wind chimes & tanzaku strips
    districtAttractions: [],
    districtWorks: [],
    capitalWorks: [],
    shoreFoam: [],        // Exposed water edges with sparse animated foam.
    waterTiles: [],       // Additional-island and garden surfaces.
    shoreIslands: [],     // Full-detail island outlines for the sea shader.
    koiPonds: [],         // { x, y, z, rx, rz } garden koi ponds
    themeFx: null,        // { id, petals, snow, fireworks, leaves, steam, lanterns }
    pagodaBeacon: null,
    archipelagoIslands: [], // { id, wx, wz, rad, themeId, islandLevel, paths, spots }
    districtLinks: [],     // { pts, fromId, toId, kind }
    city: null,
    mainDetailed: true,
    fireworkCenters: [],    // { x, z } world centers for festival_night fireworks
    treePlots: [],
    capitalBridges: [],
    capitalStairs: [],
    capitalSky: null,
    walkStairs: [],
    landscapeStats: null,
    designCatalogCount: 0,
    snowVillageNav: null,
    kyotoSakuraNav: null,
    archipelagoAtmosphere: null,
  };

  function clearScene() {
    Scene.microBoxes.length = 0;
    Scene.customMeshes.length = 0;
    Scene.staticLights.length = 0;
    Scene.enterableBuildings.length = 0;
    Scene.workStations.length = 0;
    Scene.seatSpots.length = 0;
    Scene.harvestSpots.length = 0;
    Scene.fishSpots.length = 0;
    Scene.skyPaths.length = 0;
    Scene.skyWaterfalls.length = 0;
    Scene.yaguruma.length = 0;
    Scene.chimneys.length = 0;
    Scene.steamSpots.length = 0;
    Scene.campfires.length = 0;
    Scene.waterwheels.length = 0;
    Scene.windmills.length = 0;
    Scene.clockTowers.length = 0;
    Scene.observatories.length = 0;
    Scene.laundryLines.length = 0;
    Scene.balconyFutons.length = 0;
    Scene.koinobori.length = 0;
    Scene.koinoboriPoles.length = 0;
    Scene.nohActors.length = 0;
    Scene.cargoBoats.length = 0;
    Scene.dyeBanners.length = 0;
    Scene.skyOrbs.length = 0;
    Scene.floatingCrystals.length = 0;
    Scene.spiritTrees.length = 0;
    Scene.floatingIslets.length = 0;
    Scene.marineObstacles.length = 0;
    Scene.furinChimes.length = 0;
    Scene.districtAttractions.length = 0;
    Scene.districtWorks.length = 0;
    Scene.capitalWorks.length = 0;
    Scene.shoreFoam.length = 0;
    Scene.waterTiles.length = 0;
    Scene.shoreIslands.length = 0;
    Scene.koiPonds.length = 0;
    Scene.themeFx = null;
    Scene.pagodaBeacon = null;
    Scene.archipelagoIslands.length = 0;
    Scene.districtLinks.length = 0;
    Scene.city = null;
    Scene.mainDetailed = true;
    Scene.fireworkCenters.length = 0;
    Scene.treePlots.length = 0;
    Scene.capitalBridges.length = 0;
    Scene.capitalStairs.length = 0;
    Scene.capitalSky = null;
    Scene.walkStairs.length = 0;
    Scene.landscapeStats = null;
    Scene.designCatalogCount = 0;
    Scene.snowVillageNav = null;
    Scene.archipelagoAtmosphere = null;
    Scene.kyotoSakuraNav = null;
  }

  function addBox(cx, cy, cz, sx, sy, sz, hex, emit = 0, yaw = 0, pitch = 0, roll = 0, ao = 0.96, faces) {
    Scene.microBoxes.push({ cx, cy, cz, sx, sy, sz, yaw, pitch, roll, col: hexToRgb(hex), emit, ao, faces });
  }

  // Local-coordinate oriented builder helper so EVERY building can cleanly face any street, canal or bay!
  function makeFrame(cx, yBase, cz, yaw = 0, scale = 1) {
    const cy = Math.cos(yaw), sy = Math.sin(yaw);
    const pt = (lx, ly, lz) => [cx + scale * (lx * cy + lz * sy), yBase + scale * ly, cz + scale * (-lx * sy + lz * cy)];
    const box = (lx, ly, lz, sx, sy2, sz, hex, emit = 0, localYaw = 0, pitch = 0, roll = 0, ao = 0.96) => {
      const p = pt(lx, ly, lz);
      addBox(p[0], p[1], p[2], sx * scale, sy2 * scale, sz * scale, hex, emit, yaw + localYaw, pitch, roll, ao);
    };
    const detail = (lx, ly, lz, sx, sy2, sz, hex, emit = 0, oyaw = 0, faces = 63) => {
      const p = pt(lx, ly, lz);
      Scene.microBoxes.push({ cx: p[0], cy: p[1], cz: p[2], sx: sx * scale, sy: sy2 * scale, sz: sz * scale,
        yaw: yaw + oyaw, pitch: 0, roll: 0, col: hexToRgb(hex), emit, ao: 0.96, faces });
    };
    const light = (lx, ly, lz, r, g, b, rad, _nightOnly = true, _flicker = 0, gain) => {
      const p = pt(lx, ly, lz);
      Scene.staticLights.push({ x: p[0], y: p[1], z: p[2], r, g, b, rad: rad * scale, gain });
    };
    const collider = (hw, hd, pad = 0.45) => {
      const rx = scale * (Math.abs(hw * cy) + Math.abs(hd * sy));
      const rz = scale * (Math.abs(hw * sy) + Math.abs(hd * cy));
      E.addSolidBox(cx - rx, cx + rx, cz - rz, cz + rz, pad);
    };
    return { pt, box, detail, light, collider, yaw, cy, sy };
  }

  // =========================================================================
  // 12 CURATED JAPANESE ROOF PALETTES (harmonized to the 11 reference images!)
  // =========================================================================
  const ROOF_PALETTES = [
    { id: 'indigo',    name: '藍瓦',   r1: '#354b75', r2: '#263759', ridge: '#1d2a45', gold: true },
    { id: 'celadon',   name: '青磁瓦', r1: '#247d7a', r2: '#185e5c', ridge: '#134848', gold: true },
    { id: 'plum',      name: '紫紺瓦', r1: '#6e3d8f', r2: '#50296b', ridge: '#3b1d52', gold: true },
    { id: 'azure',     name: '瑠璃瓦', r1: '#2e6fa0', r2: '#21547c', ridge: '#183f5e', gold: true },
    { id: 'vermilion', name: '朱塗瓦', r1: '#b83c32', r2: '#8c2820', ridge: '#6b1d18', gold: true },
    { id: 'slate',     name: '灰墨瓦', r1: '#4c5e78', r2: '#374559', ridge: '#273242', gold: true },
    { id: 'verdigris', name: '緑青銅', r1: '#357369', r2: '#23524b', ridge: '#1a3d38', gold: true },
    { id: 'thatch',    name: '茅葺',   r1: '#c89e58', r2: '#b08642', ridge: '#8c652c', gold: false },
    { id: 'crimson',   name: '紅殻瓦', r1: '#9e332e', r2: '#75221e', ridge: '#591815', gold: true },
    { id: 'moss',      name: '苔瓦',   r1: '#467a56', r2: '#325c40', ridge: '#244530', gold: false },
    { id: 'cedar',     name: '檜皮葺', r1: '#7d5236', r2: '#5e3b24', ridge: '#452a18', gold: false },
    { id: 'silver',    name: '白銀瓦', r1: '#7e90a8', r2: '#5f7087', ridge: '#455469', gold: true },
  ];

  const WALL_STYLES = [
    { id: 'plaster_dark', wall: '#f2ead9', wainscot: '#5c3a22', timber: '#4a2d1b', accent: '#c9382b' },
    { id: 'plaster_warm', wall: '#f5efe0', wainscot: '#7a4f2d', timber: '#593620', accent: '#2f5282' },
    { id: 'kura_charcoal',wall: '#2f343d', wainscot: '#23272e', timber: '#1e2126', accent: '#e8dfc9' },
    { id: 'vermilion_hall',wall:'#f5eddc', wainscot: '#a82e24', timber: '#c9382b', accent: '#f2c84b' },
    { id: 'cedar_raw',    wall: '#8c5e3a', wainscot: '#593820', timber: '#452916', accent: '#e8d8b8' },
    { id: 'namako',       wall: '#f2ece0', wainscot: '#3d4552', timber: '#302218', accent: '#d9c8a4' },
  ];

  const NOREN_COLORS = ['#2b4c80', '#b83a32', '#266e6b', '#6d3e7a', '#b56c2a', '#486e46', '#355c8c', '#8c3b4a'];

  const ARCHETYPES = [
    { id: 'machiya',   label: '町家',       interior: 'teahouse' },
    { id: 'teahouse',  label: '水辺茶寮',   interior: 'teahouse' },
    { id: 'kura',      label: '蔵造り商店', interior: 'soba' },
    { id: 'ryokan',    label: '和風旅籠',   interior: 'ryokan' },
    { id: 'gassho',    label: '合掌古民家', interior: 'kominka' },
    { id: 'atelier',   label: '職人工房',   interior: 'pottery' },
    { id: 'temple',    label: '寺院本堂',   interior: 'shrine' },
    { id: 'shrine',    label: '宮社',       interior: 'shrine' },
    { id: 'pavilion',  label: '茶亭・東屋', interior: 'teahouse' },
    { id: 'pagoda',    label: '多重宝塔',   interior: 'pagoda' },
    { id: 'tower',     label: '物見櫓',     interior: 'pagoda' },
    { id: 'castle',    label: '白亜天守',   interior: 'castle' },
    { id: 'blacksmith',label: '鍛冶屋',     interior: 'pottery' },
    { id: 'pottery',   label: '陶芸窯元',   interior: 'pottery' },
    { id: 'brewery',   label: '酒蔵',       interior: 'soba' },
    { id: 'tofu',      label: '豆腐工房',   interior: 'soba' },
    { id: 'carpentry', label: '大工木工所', interior: 'kominka' },
    { id: 'whiteKura', label: '白壁の蔵',   interior: 'kominka' },
    { id: 'onsenRyokan', label: '三層温泉旅館', interior: 'ryokan' },
    { id: 'sento',       label: '銭湯・湯屋',   interior: 'ryokan' },
    { id: 'footbath',    label: '足湯処',       interior: 'teahouse' },
    { id: 'kabuki',      label: '芝居小屋',     interior: 'shrine' },
    { id: 'sukiya',      label: '茶室・数寄屋', interior: 'teahouse' },
    { id: 'izakaya',     label: '大衆居酒屋',   interior: 'soba' },
    { id: 'shourou',     label: '鐘楼',         interior: 'shrine' },
    { id: 'romon',       label: '朱塗りの楼門', interior: 'shrine' },
    { id: 'inariHill',   label: '稲荷社と石段', interior: 'shrine' },
    { id: 'chozuya',     label: '手水舎',       interior: 'shrine' },
    { id: 'yaguraTurret',label: '石垣の隅櫓',   interior: 'castle' },
    { id: 'fireTower',   label: '木造火の見櫓', interior: 'pagoda' },
    { id: 'funayaHut',   label: '海辺の舟屋',   interior: 'kominka' },
    { id: 'watermillHut',label: '水車小屋',     interior: 'kominka' },
    { id: 'thatchFarm',  label: '茅葺き里山民家', interior: 'kominka' },
    { id: 'fishDryingHut',label:'漁師の干物小屋', interior: 'kominka' },
    { id: 'woodWindmill',label: '木造風車小屋', interior: 'pagoda' },
    { id: 'pierHut',     label: '舟着き番屋',   interior: 'kominka' },
    { id: 'twinMarketPlaza',  label: '朝市の青果屋台',     interior: 'teahouse' },
    { id: 'lanternCrossroad', label: '石灯籠と道標の辻',   interior: 'shrine' },
    { id: 'wellPlaza',        label: '屋根付き井戸と水場', interior: 'kominka' },
    { id: 'kousatsubaPlaza',  label: '高札場と石碑',       interior: 'shrine' },
    { id: 'lotusBridgePlaza', label: '蓮池の太鼓橋',       interior: 'teahouse' },
    { id: 'benchCartPlaza',   label: '大八車と赤い縁台',   interior: 'teahouse' },
    { id: 'dangoShop',        label: '和菓子・だんご屋',   interior: 'teahouse' },
    { id: 'sobaShop',         label: '蕎麦屋・SOBA処',     interior: 'soba' },
    { id: 'gofukuShop',       label: '呉服屋・反物店',     interior: 'kominka' },
    { id: 'umbrellaShop',     label: '提灯・和傘屋',       interior: 'pottery' },
    { id: 'bookWashiShop',    label: '古書店・和紙店',     interior: 'kominka' },
    { id: 'latticeMachiya',   label: '二階建て格子町家',   interior: 'kominka' },
  ];

  const NAME_PRE = [
    'ひだまり','桜雲','月影','朝霧','夕凪','若竹','白鷺','翡翠','琥珀','宵待',
    '花霞','錦鯉','常盤','山吹','潮見','瑠璃','紫苑','蛍火','琴音','風雅',
    '雪見','紅葉','銀杏','千歳','蓬莱','彩雲','清流','竹月','松風','茜雲'
  ];
  const NAME_SUF = ['亭','庵','楼','処','屋','堂','館','舎','閣','坊'];

  // =========================================================================
  // CRISP STEPPED JAPANESE ROOF BUILDER (4 Forms: irimoya, kirizuma, hogyo, gassho)
  // =========================================================================
  // Offsets are measured from the visible surface, in world units.
  const FACE_RELIEF = 0.032;
  const FRONT_FACE = 1 << 4;
  const NO_BACK = 63 ^ (1 << 5);
  const NO_BOTTOM = 63 ^ (1 << 3);
  const isMainIsland = (cx, cz) => cx >= 40 && cx <= 280 && cz >= 20 && cz <= 280;

  function buildRoof(F, yBase, halfW, halfD, tiers, pal, season, opts = {}) {
    const winter = season === 3;
    const form = opts.form || 'irimoya';
    const gold = opts.goldCaps ?? pal.gold;
    const tile = winter ? '#e5eef9' : pal.r1;
    const shadow = winter ? '#c3d5e9' : pal.r2;
    const ridge = winter ? '#f4f8fe' : pal.ridge;
    const stepH = opts.stepH || 0.38;

    if (form === 'gassho') {
      const count = opts.layers || 9;
      const outer = halfW + 0.95;
      const end = halfD + 0.44;
      const run = outer * 0.88 / (count - 1);
      for (let row = 0; row < count; row++) {
        const x = outer - row * run;
        const y = yBase + row * 0.52;
        F.detail(0, y - 0.032, 0, x * 2, 0.52, halfD * 2 - 0.35, '#523421');
        for (const side of [-1, 1]) {
          F.detail(side * x, y, 0, run + 0.55, 0.52, end * 2, row % 2 ? '#b1813f' : '#c49a55');
          for (let i = -2; i <= 2; i++) {
            const z = i * end * 0.36 + (row % 2 ? 0.12 : 0);
            F.detail(side * x, y + 0.26, z, run + 0.48, 0.064, 0.23,
              winter ? '#f2f7fd' : '#d3ad6a');
          }
          if (winter) F.detail(side * (x + 0.11), y + 0.17, 0, run + 0.62, 0.32, end * 2 - 0.24, '#e5eef9');
          F.detail(side * (x - 0.18), y + 0.03, end - 0.26, 0.14, 0.47, 0.14, '#6d492c');
        }
      }
      const top = yBase + count * 0.52 - 0.18;
      F.detail(0, top, 0, 1.24, 0.48, end * 2 + 0.12, winter ? '#f2f7fd' : '#855d34');
      return top + 0.5;
    }

    const startW = halfW + (opts.eaveX || 1.22);
    const startD = halfD + (opts.eaveZ || 1.12);
    const skirt = tiers <= 2 && !gold && form !== 'hogyo';
    const count = skirt ? tiers : Math.max(tiers, Math.min(8, Math.ceil((startD - 0.35) / 0.52)));
    const rows = Array.from({ length: count }, (_, row) => {
      const t = row / Math.max(1, count - 1);
      const gable = form === 'kirizuma' || (form === 'irimoya' && t >= 0.5);
      const w = form === 'hogyo' ? lerp(startW, 0.45, t)
        : form === 'kirizuma' ? startW - 0.055 * row
        : startW - Math.min(1.08, startW * 0.32) * Math.min(1, t * 2);
      const d = skirt ? startD - row * 0.54 : lerp(startD, 0.32, t);
      return { w, d, y: yBase + row * stepH, gable: gable && !skirt };
    });
    const bays = Math.min(12, Math.max(4, Math.round(startW * 2 / 0.85)));
    const rafterCount = Math.min(10, bays);

    rows.forEach(({ w, d, y, gable }, row) => {
      const next = rows[row + 1];
      const course = row % 2 ? shadow : tile;
      const wallWidth = gable ? w - 0.26 : w;
      F.detail(0, y, 0, wallWidth * 2, stepH, d * 2, course);
      for (const side of [-1, 1]) {
        if (gable) {
          const infill = Math.max(0.12, d - 0.23);
          F.detail(side * (wallWidth + 0.025), y, 0, 0.10, stepH - 0.016, infill * 2, '#f0e4cf');
          const edge = Math.max(0.16, d - (next?.d || 0) + 0.12);
          for (const front of [-1, 1]) {
            F.detail(side * (w - 0.055), y + 0.07, front * (d - edge * 0.5), 0.22, 0.25, edge, pal.ridge);
            F.detail(side * (w + 0.087), y + 0.032, front * (d - edge * 0.5), 0.064, 0.09, edge - 0.04, '#e9ddc5');
          }
          if (d > 0.55) F.detail(side * (wallWidth + 0.075), y, 0, 0.064, stepH - 0.035, 0.15, '#5b3925');
        }

        const run = Math.min(d * 0.9, Math.max(0.15, d - (next?.d || 0) + 0.05));
        const edgeZ = side * (d - run * 0.5 + 0.015);
        const tileCount = Math.max(2, Math.round(bays * w / startW));
        for (let i = 0; i < tileCount; i++) {
          const x = ((i + 0.5) / tileCount - 0.5) * wallWidth * 1.94;
          F.detail(x, y + stepH * 0.5 + FACE_RELIEF / 2, edgeZ, 0.16, 0.08, run + 0.035,
            winter ? '#f5f9fd' : (i % 3 === 0 ? tile : pal.ridge), 0, 0, NO_BOTTOM);
        }

        if (row === 0) {
          const fasciaY = y - stepH * 0.5 - 0.035;
          F.detail(0, fasciaY, side * (d - 0.045), w * 2 - 0.18, 0.095, 0.15, '#f1e5ce');
          F.detail(side * (w - 0.056), fasciaY - 0.014, 0, 0.15, 0.09, d * 2 - 0.35, '#e9dac0');
          for (let i = 0; i < rafterCount; i++) {
            const x = ((i + 0.5) / rafterCount - 0.5) * w * 1.88;
            F.detail(x, fasciaY - 0.09, side * (d - 0.32), 0.11, 0.13, 0.70, '#7d5131');
            F.detail(x, fasciaY + 0.12, side * (d + 0.019), 0.17, 0.14, 0.10, shadow);
          }
          for (let i = -2; i <= 2; i++) {
            F.detail(side * (w - 0.33), fasciaY - 0.09, i * d * 0.32, 0.72, 0.13, 0.11, '#7d5131');
          }
          for (const front of [-1, 1]) {
            F.detail(side * (w - 0.07), y + 0.13, front * (d - 0.07), 0.42, 0.22, 0.39, tile);
          }
        }
      }
    });

    const last = rows[count - 1];
    const topY = yBase + count * stepH + 0.02;
    const crownY = last.y + stepH * 0.5;
    if (form === 'hogyo') {
      F.detail(0, crownY + 0.13, 0, 0.86, 0.30, 0.79, ridge);
      F.detail(0, crownY + 0.41, 0, 0.44, 0.30, 0.44, gold ? '#d4a644' : pal.ridge);
      F.detail(0, crownY + 0.61, 0, 0.22, 0.16, 0.22, gold ? '#f1ce6d' : pal.r1);
      return topY + 0.85;
    }
    const ridgeW = last.w * 1.94;
    // Only the lower skirt's exposed courses are visible beneath the next floor.
    if (skirt) return topY + 0.55;
    F.detail(0, crownY + 0.08, 0, ridgeW, 0.23, 0.52, pal.ridge);
    F.detail(0, crownY + 0.21, 0, ridgeW + 0.12, 0.13, 0.61, ridge);
    for (const side of [-1, 1]) {
      const x = side * (ridgeW * 0.5 - 0.10);
      const trim = gold ? '#c29032' : '#886638';
      const crest = gold ? '#efc65d' : '#c4a05b';
      F.detail(x, crownY + 0.24, 0, 0.35, 0.27, 0.66, trim);
      F.detail(x + side * 0.025, crownY + 0.41, 0, 0.34, 0.32, 0.47, crest);
      for (const z of [-0.23, 0.23]) {
        F.detail(x + side * 0.004, crownY + 0.48, z, 0.34, 0.23, 0.15, trim);
      }
      F.detail(x + side * 0.06, crownY + 0.59, 0, 0.28, 0.15, 0.29, crest);
      if (opts.shachihoko) F.detail(x - side * 0.12, crownY + 0.76, 0, 0.25, 0.37, 0.31, crest);
    }
    return topY + 0.55;
  }

  // The coordinates describe the original inset paper, so side and rear windows
  // can use the same joinery without changing the building footprint.
  function buildShoji(F, x, y, z, sx, h, sz, normal = 0, wood = '#4d3020') {
    const side = Math.sin(normal), front = Math.cos(normal);
    const sideways = Math.abs(side) > 0.5;
    const w = sideways ? sz : sx;
    const depth = sideways ? sx : sz;
    const leaf = (u, v, d, width, height, thickness, col) => {
      const n = depth * 0.5 + d;
      F.detail(x + front * u + side * n, y + v, z - side * u + front * n,
        width, height, thickness, col, 0, normal, NO_BACK);
    };
    F.box(x, y, z, sx, h, sz, '#e8d4ae', -0.67);
    F.light(x + side * 0.48, y, z + front * 0.48, 1.0, 0.66, 0.32, Math.max(3.5, w + 1.5), true, 0, 0.27);
    const edge = 0.075;
    const verticalZ = FACE_RELIEF - edge / 2;
    const horizontalZ = FACE_RELIEF * 2 - edge * 0.5;
    const divisions = clamp(Math.round(w / 0.44), 2, 8);
    const rows = h >= 1.25 ? 3 : 2;
    for (let i = 0; i <= divisions; i++) {
      const u = lerp(-w * 0.5, w * 0.5, i / divisions);
      const thickness = i === 0 || i === divisions ? 0.105 : 0.052;
      leaf(u, 0, verticalZ, thickness, h + 0.09, edge, wood);
    }
    for (let i = 0; i <= rows; i++) {
      const v = lerp(-h * 0.5, h * 0.5, i / rows);
      leaf(0, v, horizontalZ, w + 0.10, i === 0 || i === rows ? 0.082 : 0.044, edge, '#694731');
    }
    if (w > 1.3) {
      leaf(0, 0, FACE_RELIEF * 3 - 0.035, 0.082, h - 0.06, 0.07, wood);
      for (const u of [-0.13, 0.13]) leaf(u, -0.08, FACE_RELIEF * 3 + 0.012, 0.055, 0.13, 0.025, '#ad8052');
    }
  }

  function buildNoren(F, x, top, z, w, h, col, panels = 3) {
    const bay = w / panels;
    const crest = col === '#faf6ec' || col === '#f4f0e4' ? '#394d65' : '#f4e7cc';
    F.box(x, top + 0.018, z, w + 0.17, 0.072, 0.09, '#52311e');
    for (let i = 0; i < panels; i++) {
      const u = x + (i + 0.5 - panels * 0.5) * bay;
      const drop = h - 0.035 * (i % 2);
      F.box(u, top - drop * 0.5, z, bay - 0.069, drop, 0.072, col);
      F.detail(u, top - drop + 0.045, z + 0.05, bay - 0.10, 0.048, 0.036, shadeHex(col, 0.78), 0, 0, FRONT_FACE);
      if (i % 2 === 0) {
        F.detail(u, top - drop * 0.53, z + 0.05, 0.22, 0.075, 0.036, crest, 0, 0, FRONT_FACE);
        F.detail(u, top - drop * 0.53, z + 0.082, 0.084, 0.20, 0.036, crest, 0, 0, FRONT_FACE);
      }
    }
  }

  function buildPaperLantern(F, x, y, z, w, h, col, hanger = 0.30) {
    F.light(x, y, z, 1.0, 0.64, 0.29, 4.9, true, 0, 0.39);
    F.box(x, y, z, w, h * 0.62, w, col, -1.55);
    for (const side of [-1, 1]) {
      F.box(x, y + side * h * 0.35, z, w * 0.81, h * 0.16, w * 0.81, col, -1.55);
      F.box(x, y + side * h * 0.465, z, w * 0.63, h * 0.075, w * 0.63, '#473023');
      F.box(x, y + side * h * 0.16, z, w + 0.064, 0.035, w + 0.064, shadeHex(col, 0.65), -0.52);
    }
    F.box(x, y + h * 0.50 + hanger * 0.5, z, 0.034, hanger, 0.034, '#4b3324');
    F.detail(x, y, z + w * 0.5 + 0.014, w * 0.24, h * 0.28, 0.036, '#8e422e', 0, 0, FRONT_FACE);
  }

  function buildEngawa(F, x, z, w, depth, ground = 0.28, rise = 0.27) {
    const y = ground + rise;
    const planks = Math.max(4, Math.round(w / 0.42));
    F.box(x, y - 0.15, z, w - 0.10, 0.13, depth - 0.10, '#563621');
    for (let i = 0; i < planks; i++) {
      F.box(x + (i + 0.5 - planks * 0.5) * w / planks, y - 0.044, z, w / planks - 0.031, 0.095,
        depth, i % 3 === 1 ? '#b58454' : '#a47245');
    }
    const treadZ = z + depth * 0.5 + 0.17;
    F.box(x, ground + rise * 0.23, treadZ, 1.46, rise * 0.48, 0.40, '#c1b5a0');
    F.box(x, ground + rise * 0.61, treadZ - 0.105, 1.20, rise * 0.30, 0.30, '#d8cbb6');
  }

  // Front cladding fits in the two bays beside the entrance.
  function buildWallTrim(F, x, z, hw, opening, bottom, top) {
    const timber = '#543522';
    const bay = hw - opening - FACE_RELIEF;
    if (bay < 0.36) return;
    F.box(x, top, z + 0.06, hw * 2 + 0.15, 0.15, 0.19, timber);
    for (const side of [-1, 1]) {
      const bayX = x + side * (opening + bay * 0.5);
      for (let i = 0; i < 4; i++) {
        F.detail(bayX + (i - 1.5) * bay / 4, bottom + 0.29, z + 0.031,
          bay / 4 - 0.024, 0.56, 0.126, i % 2 ? '#765033' : '#865c3b', 0, 0, NO_BACK);
      }
      F.box(bayX, bottom + 0.59, z + 0.078, bay, 0.075, 0.154, timber);
      F.box(x + side * (hw - 0.045), (top + bottom) * 0.5, z + 0.095, 0.17, top - bottom, 0.18, timber);
    }
  }

  function buildShopSign(F, x, y, z, accent) {
    F.box(x - 0.20, y + 0.23, z, 0.08, 0.48, 0.25, '#583821');
    F.box(x + 0.20, y + 0.23, z, 0.08, 0.48, 0.25, '#583821');
    F.box(x, y + 0.46, z, 0.61, 0.65, 0.12, '#7b522f');
    F.box(x, y + 0.46, z + 0.064, 0.50, 0.53, 0.056, '#ede0c4');
    F.detail(x, y + 0.57, z + 0.106, 0.22, 0.085, 0.036, accent, 0, 0, FRONT_FACE);
    for (let i = 0; i < 2; i++) F.detail(x, y + 0.43 - i * 0.085, z + 0.106, 0.28 - i * 0.05, 0.028, 0.036, '#6b5039', 0, 0, FRONT_FACE);
  }

  function buildFlowerPlanter(F, x, y, z, flower, season) {
    const colors = {
      asagao: ['#6965b4', '#a49ce0', '#e8e0ff'],
      ajisai: ['#638ac8', '#a08dcc', '#c3b9e6'],
      tsubaki: ['#b33e53', '#d97077', '#f3c689'],
      momiji: ['#a83226', '#d65a2e', '#f0a642'],
    };
    const [dark, mid, light] = colors[flower] || colors.tsubaki;
    F.box(x, y + 0.15, z, 0.38, 0.30, 0.37, '#9e5c42');
    F.box(x, y + 0.30, z, 0.48, 0.10, 0.47, '#bc7856');
    F.box(x, y + 0.367, z, 0.37, 0.067, 0.35, '#543b2b');
    for (const [dx, dz, h] of [[-0.15, 0.03, 0.49], [0.13, -0.09, 0.59], [0.12, 0.13, 0.46]]) {
      F.box(x + dx, y + h - 0.071, z + dz, 0.27, 0.15, 0.24, '#456a3f');
      F.box(x + dx, y + h + 0.018, z + dz, 0.16, 0.11, 0.16, season === 3 && flower !== 'tsubaki' ? '#e2ebf4' : mid);
      F.box(x + dx - 0.066, y + h + 0.035, z + dz + 0.054, 0.096, 0.075, 0.10, dark);
      F.box(x + dx + 0.024, y + h + 0.083, z + dz, 0.062, 0.042, 0.07, light);
    }
    if (flower === 'asagao') {
      F.box(x - 0.19, y + 0.58, z - 0.21, 0.041, 0.58, 0.041, '#8f6944');
      F.box(x + 0.19, y + 0.58, z - 0.21, 0.041, 0.58, 0.041, '#8f6944');
      F.box(x, y + 0.82, z - 0.21, 0.42, 0.04, 0.045, '#9c7751');
    }
  }

  function buildWoodCrate(F, x, y, z, s) {
    F.box(x, y + s * 0.47, z, s, s * 0.94, s, '#9d6a3e');
    for (const side of [-1, 1]) {
      F.box(x + side * s * 0.39, y + s * 0.48, z + s * 0.5 + 0.012, s * 0.12, s * 0.94, 0.04, '#624129');
      F.box(x, y + s * (side < 0 ? 0.18 : 0.78), z + s * 0.5 + 0.044, s * 0.90, s * 0.075, 0.04, '#c0935e');
    }
    for (let i = -1; i <= 1; i++) F.box(x + i * s * 0.31, y + s * 0.94 + 0.012, z, s * 0.29, 0.04, s * 0.92, '#b5804e');
  }

  function buildSakeBarrel(F, x, y, z, s, crest) {
    F.box(x, y, z, s * 0.88, s, s * 0.84, '#c7a675');
    F.box(x, y, z, s, s * 0.57, s * 0.94, '#e4cc99');
    for (const v of [-0.34, 0.34]) F.box(x, y + s * v, z, s * 0.94, 0.061, s * 0.90, '#8c653d');
    F.box(x, y, z + s * 0.47 + 0.014, s * 0.52, s * 0.29, 0.036, crest);
    F.detail(x, y, z + s * 0.47 + 0.048, s * 0.19, s * 0.18, 0.032, '#f2e7cd', 0, 0, FRONT_FACE);
  }

  function buildGlazedJar(F, x, y, z, s, glaze) {
    F.box(x, y + s * 0.16, z, s * 0.64, s * 0.32, s * 0.64, '#93674d');
    F.box(x, y + s * 0.43, z, s * 0.88, s * 0.46, s * 0.85, glaze);
    F.box(x, y + s * 0.71, z, s * 0.47, s * 0.22, s * 0.46, shadeHex(glaze, 0.77));
    F.box(x, y + s * 0.83, z, s * 0.53, s * 0.072, s * 0.52, glaze);
    F.box(x, y + s * 0.875, z, s * 0.34, s * 0.025, s * 0.33, '#392925');
  }

  // Deep Stone-Wall Foundation Plinth (石垣土台) so zero buildings float or sink into grass!
  function buildStoneFoundation(F, hw, hd, yTop = 0.48, timberCol = '#4a2d1b') {
    const fw = hw * 2 + 0.72, fd = hd * 2 + 0.92;
    const fH = yTop + 0.55; // Extends 0.55 below y0 into terrain
    F.box(0, yTop - fH * 0.5, 0, fw, fH, fd, '#b6ab96');
    // Corner ashlar stone-wall blocks (石垣ブロック)
    for (const sx of [-1, 1]) {
      for (const sz of [-1, 1]) {
        F.box(sx * (fw * 0.5 - 0.16), yTop - 0.24, sz * (fd * 0.5 - 0.16), 0.42, 0.46, 0.42, '#9c917c');
      }
    }
    // Timber sill beam (土台木) resting atop stone foundation
    F.box(0, yTop + 0.04, 0, hw * 2 + 0.16, 0.12, hd * 2 + 0.16, timberCol);
  }

  // 3-Tier Stepped Voxel Eave Awning (下屋) with Protruding Cedar Rafters (垂木)
  function buildSteppedEaveAwning(F, x, yBase, z, width, depth, pal, season, timberCol = '#5c3a22') {
    const isWin = season === 3;
    const c1 = isWin ? '#edf4fc' : pal.r1;
    const c2 = isWin ? '#dce8f6' : pal.r2;
    for (let row = 0; row < 3; row++) {
      const tierD = depth * (1 - row * 0.26);
      const zOff = z - row * (depth * 0.13 + 0.008);
      const y = yBase + row * 0.20;
      F.detail(x, y, zOff, width - row * 0.05, 0.21, tierD, row % 2 === 0 ? c2 : c1);
      if (row > 0) continue;
      const lip = zOff + tierD * 0.5;
      F.detail(x, y - 0.124, lip - 0.028, width - 0.12, 0.079, 0.12, '#eee2ca');
      const count = clamp(Math.round(width / 0.64), 3, 13);
      for (let i = 0; i < count; i++) {
        const rx = x + ((i + 0.5) / count - 0.5) * width * 0.96;
        F.detail(rx, y + 0.123, lip - depth * 0.115, 0.13, 0.064, depth * 0.27, c1, 0, 0, NO_BOTTOM);
        F.detail(rx, y - 0.20, z, 0.104, 0.13, depth - 0.025, timberCol);
      }
    }
  }

  // =========================================================================
  // GENERATE DETERMINISTIC SPEC FROM THE 1,000+ DESIGN GRAMMAR
  // =========================================================================
  function createBuildingSpec(seed, overrides = {}) {
    const rng = seededRng(seed * 7919 + 1337);
    const arch = overrides.archetype
      ? (ARCHETYPES.find(a => a.id === overrides.archetype) || ARCHETYPES[0])
      : ARCHETYPES[Math.floor(rng() * 8)]; // Residential/commercial mix by default
    const pal = overrides.roofId
      ? (ROOF_PALETTES.find(p => p.id === overrides.roofId) || ROOF_PALETTES[0])
      : ROOF_PALETTES[Math.floor(rng() * ROOF_PALETTES.length)];
    const wall = overrides.wallId
      ? (WALL_STYLES.find(w => w.id === overrides.wallId) || WALL_STYLES[0])
      : WALL_STYLES[Math.floor(rng() * WALL_STYLES.length)];
    const noren = overrides.norenHex || NOREN_COLORS[Math.floor(rng() * NOREN_COLORS.length)];
    const roofForms = ['irimoya', 'kirizuma', 'irimoya', 'hogyo'];
    const roofForm = overrides.roofForm || (arch.id === 'gassho' ? 'gassho' : arch.id === 'pavilion' ? 'hogyo' : roofForms[Math.floor(rng() * roofForms.length)]);
    const stories = overrides.stories || (arch.id === 'teahouse' || arch.id === 'pavilion' || arch.id === 'shrine' ? 1 : (rng() < 0.62 ? 2 : 1));
    const widthScale = overrides.widthScale || (0.86 + rng() * 0.30);
    const depthScale = overrides.depthScale || (0.86 + rng() * 0.24);
    const facadeStyle = overrides.facadeStyle !== undefined ? overrides.facadeStyle : Math.floor(rng() * 4);
    const propStyle = overrides.propStyle !== undefined ? overrides.propStyle : Math.floor(rng() * 5);
    const hasWing = overrides.hasWing !== undefined ? overrides.hasWing : (stories >= 2 && rng() < 0.35);
    const hasBalcony = overrides.hasBalcony !== undefined ? overrides.hasBalcony : (stories >= 2 && rng() < 0.72);
    const hasNoren = overrides.hasNoren !== undefined ? overrides.hasNoren : (rng() < 0.85);

    const pre = NAME_PRE[Math.floor(rng() * NAME_PRE.length)];
    const suf = NAME_SUF[Math.floor(rng() * NAME_SUF.length)];
    const name = overrides.name || `${pre}${suf}・${pal.name}${arch.label}`;

    return {
      seed, arch, pal, wall, noren, roofForm, stories,
      widthScale, depthScale, facadeStyle, propStyle,
      hasWing, hasBalcony, hasNoren, name,
      interiorType: overrides.interiorType || arch.interior,
      designId: `${arch.id}-${pal.id}-${roofForm}-${wall.id}-s${stories}-f${facadeStyle}-p${propStyle}`,
    };
  }

  // =========================================================================
  // UNIFIED PARAMETRIC BUILDING BUILDER (Builds ANY of 1,000+ Cohesive Japanese Buildings!)
  // =========================================================================
  function buildParametricBuilding(cx, baseY, cz, yaw, season, specOrSeed, overrides = {}) {
    const spec = typeof specOrSeed === 'number' ? createBuildingSpec(specOrSeed, overrides) : specOrSeed;
    Scene.designCatalogCount++;
    const y0 = baseY + 1.0;
    const F = makeFrame(cx, y0, cz, yaw);
    const a = spec.arch.id;

    if (a === 'castle')   return buildCastleKeep(cx, baseY, cz, yaw, season, spec);
    if (a === 'pagoda')   return buildPagoda(cx, baseY, cz, yaw, season, overrides.tiers || 5, spec);
    if (a === 'shrine')   return buildShrine(cx, baseY, cz, yaw, season, spec);
    if (a === 'gassho')   return buildGasshoHouse(cx, baseY, cz, yaw, season, spec);
    if (a === 'teahouse')   return buildOpenTeahouse(cx, baseY, cz, yaw, season, spec);
    if (a === 'pavilion')   return buildPavilion(cx, baseY, cz, yaw, season, spec);
    if (a === 'blacksmith') return buildBlacksmithForge(cx, baseY, cz, yaw, season, spec);
    if (a === 'pottery')    return buildPotteryAtelier(cx, baseY, cz, yaw, season, spec);
    if (a === 'brewery')    return buildSakeBrewery(cx, baseY, cz, yaw, season, spec);
    if (a === 'tofu')       return buildTofuWaterWorkshop(cx, baseY, cz, yaw, season, spec);
    if (a === 'carpentry')   return buildCarpentryWorkshop(cx, baseY, cz, yaw, season, spec);
    if (a === 'whiteKura')   return buildWhiteKuraStorehouse(cx, baseY, cz, yaw, season, spec);
    if (a === 'onsenRyokan') return buildThreeTierOnsenRyokan(cx, baseY, cz, yaw, season, spec);
    if (a === 'sento')       return buildSentoBathhouse(cx, baseY, cz, yaw, season, spec);
    if (a === 'footbath')    return buildFootbathPavilion(cx, baseY, cz, yaw, season, spec);
    if (a === 'kabuki')      return buildKabukiTheater(cx, baseY, cz, yaw, season, spec);
    if (a === 'sukiya')       return buildSukiyaTeahouse(cx, baseY, cz, yaw, season, spec);
    if (a === 'izakaya')      return buildIzakayaTavern(cx, baseY, cz, yaw, season, spec);
    if (a === 'shourou')      return buildShourouBellTower(cx, baseY, cz, yaw, season, spec);
    if (a === 'romon')        return buildVermilionRomonGate(cx, baseY, cz, yaw, season, spec);
    if (a === 'inariHill')    return buildInariHillShrine(cx, baseY, cz, yaw, season, spec);
    if (a === 'chozuya')      return buildChozuyaPavilion(cx, baseY, cz, yaw, season, spec);
    if (a === 'yaguraTurret')  return buildCornerYaguraTurret(cx, baseY, cz, yaw, season, spec);
    if (a === 'fireTower')     return buildFireWatchtower(cx, baseY, cz, yaw, season, spec);
    if (a === 'funayaHut')     return buildFunayaBoathouse(cx, baseY, cz, yaw, season, spec);
    if (a === 'watermillHut')  return buildWatermillMillhouse(cx, baseY, cz, yaw, season, spec);
    if (a === 'thatchFarm')    return buildThatchFarmhouse(cx, baseY, cz, yaw, season, spec);
    if (a === 'fishDryingHut') return buildFishermanDryingHut(cx, baseY, cz, yaw, season, spec);
    if (a === 'woodWindmill')     return buildWoodenWindmill(cx, baseY, cz, yaw, season, spec);
    if (a === 'pierHut')          return buildThatchedPierHut(cx, baseY, cz, yaw, season, spec);
    if (a === 'twinMarketPlaza')  return buildTwinMarketStallPlaza(cx, baseY, cz, yaw, season, spec);
    if (a === 'lanternCrossroad') return buildLanternCrossroadPlaza(cx, baseY, cz, yaw, season, spec);
    if (a === 'wellPlaza')        return buildRoofedWellPlaza(cx, baseY, cz, yaw, season, spec);
    if (a === 'kousatsubaPlaza')  return buildKousatsubaNoticePlaza(cx, baseY, cz, yaw, season, spec);
    if (a === 'lotusBridgePlaza') return buildLotusDrumBridgePlaza(cx, baseY, cz, yaw, season, spec);
    if (a === 'benchCartPlaza')   return buildRedBenchHandcartPlaza(cx, baseY, cz, yaw, season, spec);
    if (a === 'dangoShop')        return buildDangoWagashiShop(cx, baseY, cz, yaw, season, spec);
    if (a === 'sobaShop')         return buildSobaNoodleShop(cx, baseY, cz, yaw, season, spec);
    if (a === 'gofukuShop')       return buildGofukuKimonoShop(cx, baseY, cz, yaw, season, spec);
    if (a === 'umbrellaShop')     return buildLanternUmbrellaShop(cx, baseY, cz, yaw, season, spec);
    if (a === 'bookWashiShop')    return buildBookWashiShop(cx, baseY, cz, yaw, season, spec);
    if (a === 'latticeMachiya')   return buildTwoStoryLatticeMachiya(cx, baseY, cz, yaw, season, spec);

    // Rich Machiya / Kura / Ryokan / Temple / Atelier / Tower parametric generator!
    const isKura = a === 'kura';
    const isRyokan = a === 'ryokan';
    const isTower = a === 'tower';
    const hw = clamp((isRyokan ? 4.8 : isTower ? 2.6 : 3.7) * spec.widthScale, 2.5, 5.4);
    const hd = clamp((isRyokan ? 3.4 : isTower ? 2.6 : 2.8) * spec.depthScale, 2.3, 4.0);
    const h1 = isTower ? 4.4 : 3.5;

    // 1) Deep Stone-Wall Foundation Plinth & Warm Timber Engawa Veranda (石垣土台＋縁側)
    buildStoneFoundation(F, hw, hd, 0.48, spec.wall.timber);
    buildEngawa(F, 0, hd + 0.42, hw * 1.88, 1.05, 0, 0.64);
    // 2) Ground Floor Walls, Lower Wainscoting & 4-Sided Timber Pillars + Beams (柱・梁)
    F.box(0, 0.48 + h1 * 0.5, 0, hw * 2 - 0.14, h1, hd * 2 - 0.14, spec.wall.wall);
    F.box(0, 0.48 + 0.68, 0, hw * 2 + 0.04, 1.32, hd * 2 + 0.04, spec.wall.wainscot);
    const colXs = [-hw, -hw * 0.42, hw * 0.42, hw];
    for (const px of colXs) {
      for (const pz of [-hd, hd]) {
        F.box(px, 0.48 + h1 * 0.5, pz, 0.30, h1 + 0.06, 0.30, spec.wall.timber);
      }
    }
    for (const side of [-1,1]) {
      const sideX=side*(hw+0.04);
      F.box(sideX,2.52,0,0.12,1.25,hd*1.2,'#caba95');
      for(let j=-3;j<=3;j++)
        F.box(sideX+side*0.08,2.52,j*hd*0.17,0.11,1.38,0.09,spec.wall.timber);
      F.box(sideX,3.21,0,0.26,0.16,hd*1.32,spec.wall.timber);
      F.box(sideX,1.86,0,0.21,0.12,hd*1.32,spec.wall.timber);
      // Horizontal side tie beam (梁・桁)
      F.box(side * (hw + 0.02), 0.48 + h1 - 0.14, 0, 0.24, 0.24, hd * 2 + 0.22, spec.wall.timber);
    }
    // Horizontal lintel & top tie beams (貫/梁) on front and back
    F.box(0, 0.48 + h1 - 0.18,  hd + 0.06, hw * 2 + 0.20, 0.22, 0.24, spec.wall.timber);
    F.box(0, 0.48 + h1 - 0.18, -hd - 0.06, hw * 2 + 0.20, 0.22, 0.24, spec.wall.timber);

    // 3) Ground Floor Facade Modules (Glowing Shoji + Vertical Lattice + Noren + Lanterns)
    const doorW = Math.min(2.6, hw * 0.72);
    buildShoji(F, 0, 1.82, hd + 0.02, doorW, 2.55, 0.14);
    if (hw > 3.1) {
      for (const side of [-1, 1]) {
        if (side < 0 && spec.facadeStyle === 2) continue;
        buildShoji(F, side * hw * 0.66, 2.10, hd + 0.02, Math.min(1.85, hw * 0.46),
          1.45, 0.12, 0, spec.wall.timber);
      }
    }
    if (spec.hasNoren) buildNoren(F, 0, 3.25, hd + 0.38, doorW, 0.82, spec.noren);
    for (const side of [-1, 1]) {
      buildPaperLantern(F, side * (doorW * 0.5 + 0.42), 2.88, hd + 0.59,
        0.33, 0.49, side < 0 ? '#ffe0a7' : '#ed8962', 0.27);
    }

    // Lower Front Shopfront 3-Tier Stepped Voxel Eave Awning (下屋) + Rafters!
    buildSteppedEaveAwning(F, 0, 3.44, hd + 0.58, hw * 2 + 0.58, 1.35, spec.pal, season, spec.wall.timber);

    if (spec.facadeStyle === 2) {
      // Projecting lattice bay with deep sill and its own tiled eyebrow.
      const bay = -hw*0.66;
      F.box(bay,1.94,hd+0.34,1.70,1.40,0.55,spec.wall.timber);
      buildShoji(F, bay, 1.98, hd + 0.64, 1.47, 1.10, 0.08, 0, spec.wall.timber);
      F.box(bay,2.74,hd+0.43,2.03,0.16,1.0,spec.pal.r2);
    } else if (spec.facadeStyle === 3) {
      // A sheltered side veranda with a half-height screen.
      F.box(hw+0.58,0.43,0,1.35,0.24,hd*1.65,'#ab7e55');
      for (const z of [-hd*0.76,0,hd*0.76])
        F.box(hw+1.08,1.66,z,0.15,2.55,0.15,spec.wall.timber);
      F.box(hw+0.65,3.02,0,1.65,0.19,hd*1.80,spec.pal.r1,0,0,0,-0.12);
      F.box(hw+1.08,1.02,0,0.15,0.12,hd*1.55,spec.wall.timber);
    }

    // Automatic Street-Life Prop Set (Stone Lantern, Wooden Fence, Potted Flowers, Crates/Barrels & Red Bench!)
    const pMod = spec.propStyle;
    for (const side of [-1, 1]) {
      const x = side * (hw - 0.40);
      const fp = F.pt(x, 0, hd + 0.67);
      if (!E.isWaterAt(fp[0], fp[2])) {
        buildFlowerPlanter(F, x, 0.65, hd + 0.67,
          season === 3 ? 'tsubaki' : side < 0 ? 'asagao' : 'ajisai', season);
      }
    }
    // Wooden fence (木製の柵) along one side flank
    for (const side of [-1, 1]) {
      const fz = hd + 0.76;
      const fxBase = side * (hw + 0.58);
      const fp = F.pt(fxBase, 0, fz);
      if (!E.isWaterAt(fp[0], fp[2])) {
        F.box(fxBase, 0.42, fz - 0.45, 0.12, 0.72, 0.12, '#6e4526');
        F.box(fxBase, 0.42, fz + 0.20, 0.12, 0.72, 0.12, '#6e4526');
        F.box(fxBase, 0.62, fz - 0.12, 0.09, 0.10, 0.80, '#8c5a34');
        F.box(fxBase, 0.34, fz - 0.12, 0.09, 0.10, 0.80, '#8c5a34');
      }
    }
    // Corner Stone Lantern (石灯籠) on front-right edge
    const slP = F.pt(hw + 0.75, 0, hd + 1.10);
    if (!E.isWaterAt(slP[0], slP[2]) && E.isSolidDryGround(slP[0], slP[2], 0.5)) {
      const slBaseY = E.heightMap[Math.floor(slP[2]) * E.SX + Math.floor(slP[0])];
      if (Math.abs(slBaseY - baseY) <= 1.2) {
        buildStoneLantern(slP[0], slBaseY, slP[2], season, pMod % 2 === 0);
      }
    }
    // Wooden Crates / Sake Barrels (木箱・樽) or Red Bench (赤い縁台)
    if (pMod === 1 || pMod === 3) {
      for (const [bx, by, bc] of [[-0.24, 0.76, '#c9382b'], [0.24, 0.76, '#2e5585'], [0, 1.30, '#d98a2b']]) {
        buildSakeBarrel(F, -hw + 1.35 + bx, by + 0.14, hd + 0.66, 0.48, bc);
      }
    } else {
      // Wooden crate pair + red bench (赤いベンチ)
      buildWoodCrate(F, -hw + 1.16, 0.65, hd + 0.62, 0.48);
      const rbP = F.pt(hw * 0.48, 0, hd + 1.32);
      if (!E.isWaterAt(rbP[0], rbP[2]) && E.isSolidDryGround(rbP[0], rbP[2], 0.6)) {
        F.box(hw * 0.48, 0.26, hd + 1.32, 1.45, 0.14, 0.62, '#c9382b');
        F.box(hw * 0.48 - 0.52, 0.12, hd + 1.32, 0.14, 0.24, 0.48, '#5c3a22');
        F.box(hw * 0.48 + 0.52, 0.12, hd + 1.32, 0.14, 0.24, 0.48, '#5c3a22');
        Scene.seatSpots.push({ x: rbP[0], y: y0 + 0.34, z: rbP[2], yaw, mode: 1, label: spec.name + 'の縁台', occupiedBy: null });
      }
    }
    if (pMod === 2) {
      F.box(hw + 0.42, 1.9, hd + 0.48, 0.10, 3.8, 0.10, '#593722');
      F.box(hw + 0.42, 2.7, hd + 0.84, 0.07, 1.65, 0.68, spec.wall.accent);
      F.box(hw + 0.42, 2.7, hd + 0.86, 0.09, 1.05, 0.22, '#faf6eb');
    }

    // 4) Optional Side Wing (for L-shaped Ryokan / Larger Townhouses)
    if (spec.hasWing && hw >= 3.4) {
      const wOffX = hw + 1.55, wHw = 1.65, wHd = hd * 0.72;
      F.box(wOffX, 0.24, -0.35, wHw * 2 + 0.3, 0.96, wHd * 2 + 0.4, '#b6ab96');
      F.box(wOffX, 0.48 + 1.45, -0.35, wHw * 2, 2.9, wHd * 2, spec.wall.wall);
      buildShoji(F, wOffX, 1.85, wHd - 0.30, 1.6, 1.35, 0.12);
      const wingFrame = makeFrame(...F.pt(wOffX, 0, -0.35).map((v, i) => i === 1 ? y0 : v), yaw);
      buildRoof(wingFrame, 3.45, wHw + 0.1, wHd + 0.1, 3, spec.pal, season, { form: 'kirizuma', goldCaps: false, eaveX: 0.75, eaveZ: 0.75 });
    }

    // 5) Upper Stories & Roof Crown
    let topRoofY = 0;
    if (spec.stories >= 2 || isTower) {
      buildRoof(F, 0.48 + h1 + 0.08, hw + 0.12, hd + 0.18, 3, spec.pal, season, { form: 'irimoya', goldCaps: false, eaveX: 0.95, eaveZ: 0.95 });
      const y2 = 0.48 + h1 + 0.96;
      const hw2 = hw - 0.55, hd2 = hd - 0.42, h2 = isTower ? 3.4 : 2.85;
      F.box(0, y2 + h2 * 0.5, 0, hw2 * 2, h2, hd2 * 2, spec.wall.wall);
      for (const x of [-hw2, hw2]) {
        F.box(x,y2+h2*0.52,0,0.12,1.25,hd2*1.30,'#dfc897', 0.85);
        for(let j=-4;j<=4;j++)
          F.box(x+Math.sign(x)*0.08,y2+h2*0.52,j*hd2*0.15,0.10,1.32,0.07,spec.wall.timber);
        F.box(x,y2+h2*0.52-0.70,0,0.30,0.14,hd2*1.45,spec.wall.timber);
        // Upper side beam
        F.box(x, y2 + h2 - 0.12, 0, 0.22, 0.22, hd2 * 2 + 0.16, spec.wall.timber);
      }
      for (const px of [-hw2, hw2]) for (const pz of [-hd2, hd2]) {
        F.box(px, y2 + h2 * 0.5, pz, 0.26, h2, 0.26, spec.wall.timber);
      }
      F.box(0, y2 + h2 - 0.12,  hd2 + 0.02, hw2 * 2 + 0.16, 0.20, 0.22, spec.wall.timber);
      F.box(0, y2 + h2 - 0.12, -hd2 - 0.02, hw2 * 2 + 0.16, 0.20, 0.22, spec.wall.timber);
      // Exposed eave rafters under top roof (軒下の垂木)
      const nR = Math.max(4, Math.floor((hw2 * 2) / 0.85));
      for (let ri = 0; ri <= nR; ri++) {
        const rx = lerp(-hw2 * 0.92, hw2 * 0.92, ri / nR);
        F.box(rx, y2 + h2 - 0.04,  hd2 + 0.45, 0.12, 0.12, 0.95, '#b88246');
        F.box(rx, y2 + h2 - 0.04, -hd2 - 0.45, 0.12, 0.12, 0.95, '#b88246');
      }

      if (isKura) {
        // Thick Fireproof Kura Shutters (観音開き土戸) + Gold Merchant Plaque
        for (const sx of [-hw2 * 0.48, hw2 * 0.48]) {
          buildShoji(F, sx, y2 + h2 * 0.52, hd2 + 0.04, 1.15, 1.45, 0.12);
          F.box(sx - 0.66, y2 + h2 * 0.52, hd2 + 0.10, 0.28, 1.52, 0.18, spec.wall.accent);
          F.box(sx + 0.66, y2 + h2 * 0.52, hd2 + 0.10, 0.28, 1.52, 0.18, spec.wall.accent);
        }
        F.box(0, y2 + h2 * 0.58, hd2 + 0.14, 1.15, 1.65, 0.14, '#241e1c');
        F.box(0, y2 + h2 * 0.58, hd2 + 0.20, 0.72, 1.10, 0.06, '#f2c84b', 0.45);
      } else {
        // Warm Shoji Windows + Optional Wooden Balcony Railing (高欄)
        const winCount = hw2 > 2.7 ? 3 : 2;
        for (let wi = 0; wi < winCount; wi++) {
          const sx = lerp(-hw2 * 0.55, hw2 * 0.55, winCount === 1 ? 0.5 : wi / (winCount - 1));
          buildShoji(F, sx, y2 + h2 * 0.52, hd2 + 0.04, 1.25, 1.65, 0.12);
        }
        if (spec.hasBalcony) {
          const railCol = isRyokan ? '#c9382b' : spec.wall.timber;
          F.box(0, y2 + 0.66, hd2 + 0.48, hw2 * 2 + 0.5, 0.12, 0.12, railCol);
          for (let bx = -hw2; bx <= hw2 + 0.01; bx += Math.max(0.85, hw2 * 0.5)) {
            F.box(bx, y2 + 0.34, hd2 + 0.48, 0.10, 0.66, 0.10, railCol);
          }
          if (spec.seed % 3 === 0) {
            const fp = F.pt(hw2 * 0.35, y2 + 0.60, hd2 + 0.52);
            Scene.balconyFutons.push({ x: fp[0], y: fp[1], z: fp[2], yaw, col: spec.seed % 2 === 0 ? '#d9534f' : '#4a7cb5' });
          }
        }
      }

      if (spec.stories >= 3) {
        buildRoof(F, y2 + h2 + 0.08, hw2 + 0.15, hd2 + 0.18, 2, spec.pal, season, { form: 'irimoya', goldCaps: false, eaveX: 0.9, eaveZ: 0.9 });
        const y3 = y2 + h2 + 0.78;
        const hw3 = hw2 - 0.55, hd3 = hd2 - 0.42, h3 = 2.4;
        F.box(0, y3 + h3 * 0.5, 0, hw3 * 2, h3, hd3 * 2, spec.wall.wall);
        buildShoji(F, 0, y3 + h3 * 0.5, hd3 + 0.04, hw3 * 1.35, 1.45, 0.12);
        topRoofY = buildRoof(F, y3 + h3 + 0.08, hw3 + 0.15, hd3 + 0.18, 4, spec.pal, season, { form: spec.roofForm });
      } else {
        topRoofY = buildRoof(F, y2 + h2 + 0.08, hw2 + 0.18, hd2 + 0.20, 4, spec.pal, season, { form: spec.roofForm });
      }
    } else {
      topRoofY = buildRoof(F, 0.48 + h1 + 0.08, hw + 0.15, hd + 0.18, 4, spec.pal, season, { form: spec.roofForm });
    }

    const chP = F.pt(-hw * 0.38, topRoofY + 0.2, -hd * 0.30);
    Scene.chimneys.push({ x: chP[0], y: chP[1], z: chP[2] });
    F.light(0, 3.0, hd + 1.4, 1.0, 0.78, 0.38, 17, true);

    F.collider(hw + (spec.hasWing ? 1.4 : 0.15), hd + 0.35, 0.45);
    const doorPt = F.pt(0, 1.6, hd + 1.7);
    Scene.enterableBuildings.push({
      name: spec.name, interiorType: spec.interiorType, variant: spec.designId,
      twoStory: spec.stories >= 2, norenHex: spec.noren, seed: spec.seed,
      cx, cy: y0 + 3.2, cz, doorX: doorPt[0], doorY: doorPt[1], doorZ: doorPt[2],
      radius: Math.max(hw, hd) + 2.2,
    });
    return { doorPt, spec };
  }

  // =========================================================================
  // OPEN-FRONT RIVERSIDE TEAHOUSE (sakura.webp — Visible Tables, Noren, Staff & Guests!)
  // =========================================================================
  function buildOpenTeahouse(cx, baseY, cz, yaw, season, spec) {
    spec = spec || {};
    const norenHex = spec.noren || '#2b4c80';
    const pal = spec.pal || spec.roofPal || ROOF_PALETTES[10];
    const name = spec.name || '茶屋';
    const designId = spec.designId || 'open_teahouse';
    const seed = spec.seed || 0;
    const y0 = baseY + 1.0;
    const F = makeFrame(cx, y0, cz, yaw);
    const hw = 4.0, hd = 2.7;

    buildStoneFoundation(F, hw, hd, 0.48, '#5c3a22');
    F.box(0, 0.54, 0, hw * 2, 0.16, hd * 2, '#c48d54');
    // Back glowing shoji wall & partial side walls (Front completely OPEN!)
    F.box(0, 2.08, -hd + 0.16, hw * 2, 3.1, 0.24, '#f5eddc');
    buildShoji(F, 0, 2.05, -hd + 0.30, hw * 1.62, 2.25, 0.08);
    for (let lx = -2.4; lx <= 2.4; lx += 0.8) F.box(lx, 2.05, -hd + 0.35, 0.07, 2.25, 0.05, '#593722');
    F.box(-hw + 0.16, 2.08, -0.55, 0.24, 3.1, hd * 1.45, '#f5eddc');
    F.box( hw - 0.16, 2.08, -0.55, 0.24, 3.1, hd * 1.45, '#f5eddc');

    // Vermilion front pillars + low timber railing
    for (const px of [-hw + 0.18, 0, hw - 0.18]) F.box(px, 2.12, hd - 0.14, 0.28, 3.25, 0.28, '#cf3a2c');
    F.box(-hw * 0.5, 1.02, hd - 0.14, hw - 0.45, 0.64, 0.14, '#7d4d2c');
    // 4-panel indigo noren along open eaves
    for (let ni = -1.5; ni <= 1.5; ni += 1.0) {
      F.box(ni * 1.55, 3.02, hd - 0.04, 1.24, 0.86, 0.07, norenHex);
      F.box(ni * 1.55, 3.06, hd + 0.01, 0.24, 0.24, 0.03, '#faf6eb');
    }
    // Glowing corner lanterns
    F.box(-hw + 0.2, 2.95, hd + 0.36, 0.38, 0.52, 0.38, '#ffeba4', 2.0);
    F.box( hw - 0.2, 2.95, hd + 0.36, 0.38, 0.52, 0.38, '#ffeba4', 2.0);

    // Visible timber tables & benches inside!
    for (const tx of [-1.85, 1.85]) {
      F.box(tx, 1.02, 0.35, 1.55, 0.68, 1.12, '#9c6638');
      F.box(tx, 1.40, 0.35, 0.36, 0.12, 0.28, '#54321e'); // tea tray
      F.box(tx - 0.1, 1.50, 0.35, 0.14, 0.14, 0.14, '#5fa84d'); // matcha bowl
      F.box(tx - 0.92, 0.80, 0.35, 0.42, 0.42, 0.92, '#6b4024');
      F.box(tx + 0.92, 0.80, 0.35, 0.42, 0.42, 0.92, '#6b4024');
      const sp = F.pt(tx, 0.68, -0.45);
      Scene.seatSpots.push({ x: sp[0], y: sp[1], z: sp[2], yaw, mode: 1, label: name, occupiedBy: null });
    }

    // Active Tea Host standing right inside serving tea!
    const hostP = F.pt(0, 0.62, -1.25);
    const custP = F.pt(0, 0.02, hd + 1.55);
    Scene.workStations.push({
      kind: 'teahouse', label: name,
      x: hostP[0], y: hostP[1], z: hostP[2], yaw,
      role: '茶屋の主人', shirt: '#d46a7e', obi: '#f5e2a8', hat: 0,
      customers: [{ x: custP[0], y: custP[1], z: custP[2], yaw: yaw + Math.PI, occupiedBy: null }],
    });

    buildRoof(F, 3.80, hw + 0.35, hd + 0.35, 4, pal, season, { form: 'irimoya' });
    F.light(0, 2.8, 1.4, 1.0, 0.80, 0.40, 19, false);
    F.collider(hw + 0.15, hd + 0.15, 0.45);

    const doorPt = F.pt(0, 1.5, hd + 1.6);
    Scene.enterableBuildings.push({
      name: name, interiorType: 'teahouse', variant: designId,
      twoStory: false, norenHex: norenHex, seed: seed,
      cx, cy: y0 + 2.8, cz, doorX: doorPt[0], doorY: doorPt[1], doorZ: doorPt[2], radius: 5.8,
    });
  }

  // =========================================================================
  // SHIRAKAWA-GO GASSHO-ZUKURI FARMHOUSE (snow.webp — Warm Glowing Windows & Snow Blanket!)
  // =========================================================================
  function buildGasshoHouse(cx, baseY, cz, yaw, season, spec) {
    if (isMainIsland(cx, cz) && H.MasterMainGrandGassho && H.MasterMainGrandGassho.build) return H.MasterMainGrandGassho.build(cx, baseY, cz, yaw, season, spec || {});
    const y0 = baseY + 1.0;
    const isWin = season === 3;
    const F = makeFrame(cx, y0, cz, yaw);
    const hw = 3.4, hd = 4.2;

    F.box(0, 0.24, 0, hw * 2 + 0.6, 0.48, hd * 2 + 0.6, '#b8ae9c');
    F.box(0, 1.72, 0, hw * 2 - 0.35, 2.55, hd * 2 - 0.35, '#593b26');
    // Glowing entrance porch + warm multi-pane windows!
    F.box(0, 1.38, hd - 0.12, 1.85, 2.05, 0.14, '#ffd97a', 1.85);
    F.box(0, 2.58, hd + 0.48, 2.65, 0.26, 1.35, isWin ? '#f2f7fc' : '#855c38');
    for (const wx of [-2.05, 2.05]) {
      F.box(wx, 1.55, hd - 0.12, 1.28, 1.12, 0.12, '#ffe088', 1.70);
      F.box(wx, 1.55, hd - 0.06, 1.32, 0.08, 0.07, '#3b2416');
      F.box(wx, 1.55, hd - 0.06, 0.08, 1.15, 0.07, '#3b2416');
    }
    const gPal = (spec && (spec.pal || spec.roofPal)) || ROOF_PALETTES[4];
    buildRoof(F, 2.90, hw, hd, 9, gPal, season, { form: 'gassho', layers: 9 });
    // Glowing 2F & 3F attic lattice windows on front gable!
    F.box(0, 4.15, hd - 0.16, 2.35, 1.05, 0.14, '#ffe088', 1.90);
    for (const gx of [-0.6, 0, 0.6]) F.box(gx, 4.15, hd - 0.09, 0.07, 1.08, 0.06, '#3b2416');
    F.box(0, 4.15, hd - 0.09, 2.38, 0.07, 0.06, '#3b2416');
    F.box(0, 5.45, hd - 0.16, 1.18, 0.88, 0.14, '#ffe088', 1.85);
    F.box(0, 5.45, hd - 0.09, 0.07, 0.90, 0.06, '#3b2416');

    // Conical Straw Haystacks (わらぼっち) beside yard!
    for (const hx of [hw + 1.55, hw + 2.75]) {
      F.box(hx, 0.58, 1.6, 0.92, 1.15, 0.92, '#d8b058');
      F.box(hx, 1.32, 1.6, 0.62, 0.56, 0.62, isWin ? '#f0f6fc' : '#e5c268');
    }

    const chP = F.pt(0, 7.8, 0);
    Scene.chimneys.push({ x: chP[0], y: chP[1], z: chP[2] });
    F.light(0, 2.2, hd + 1.6, 1.0, 0.72, 0.28, 19, false);
    F.collider(hw + 0.35, hd + 0.35, 0.5);

    const doorPt = F.pt(0, 1.6, hd + 1.8);
    Scene.enterableBuildings.push({
      name: spec.name, interiorType: 'kominka', variant: 'gassho', twoStory: true,
      seed: spec.seed, cx, cy: y0 + 3.8, cz, doorX: doorPt[0], doorY: doorPt[1], doorZ: doorPt[2], radius: 6.2,
    });
  }

  // =========================================================================
  // JAPANESE CASTLE KEEP (bay.webp — Battered Stone Ishigaki Base & Golden Shachihoko!)
  // =========================================================================
  function buildCastleKeep(cx, baseY, cz, yaw, season, spec) {
    if (isMainIsland(cx, cz) && H.MasterMainCastle && H.MasterMainCastle.build) {
      return H.MasterMainCastle.build(cx, baseY, cz, yaw, season, spec || {});
    }
    const y0 = baseY + 1.0;
    const scale = spec.scale || 1;
    const F = makeFrame(cx, y0, cz, yaw, scale);
    const pal = spec.pal || ROOF_PALETTES[0];
    const tiers = spec.royal ? 5 : 4;

    // Tapered Stone Fortress Ishigaki Base (石垣)
    F.box(0, 1.1, 0, 12.2, 2.2, 11.2, '#8c877d');
    F.box(0, 2.8, 0, 10.8, 1.5, 9.8, '#9e998f');
    F.box(0, 3.8, 0, 9.8, 0.7, 8.8, '#b0aba0');

    if (spec.royal) {
      const masonry = ['#a49c8d', '#b6aa94', '#c0b49e', '#8c867c'];
      for (const face of [0, Math.PI / 2, Math.PI, -Math.PI / 2]) {
        const wall = makeFrame(cx, y0, cz, yaw + face, scale);
        const short = Math.abs(Math.sin(face)) > 0.5;
        for (let course = 0; course < 7; course++) {
          const depth = (short ? 6.1 : 5.6) - (course < 4 ? 0 : course < 6 ? 0.70 : 1.20);
          const length = (short ? 11.2 : 12.2) - (course < 4 ? 0 : course < 6 ? 1.4 : 2.4);
          for (let x = -length / 2 + (course % 2) * 0.62; x < length / 2 - 0.15; x += 1.26) {
            const w = Math.min(1.26, length / 2 - x);
            wall.detail(x + w / 2, 0.30 + course * 0.56, depth + 0.035, w - 0.034, 0.51, 0.14,
              masonry[Math.floor(hash3(Math.round(x * 31), course, short ? 3 : 9) * masonry.length)]);
          }
        }
      }
      for (let i = 0; i < 10; i++) F.box(0, (i + 1) * 0.21, 8.3 - i * 0.30, 2.9, 0.42, 0.34, '#c6b9a3');
      F.box(0, 1.85, 5.79, 1.65, 1.70, 0.38, '#732b23');
      F.box(0, 2.78, 5.96, 2.20, 0.19, 0.57, pal.ridge);
      for (const side of [-1, 1]) {
        const [wx, wy, wz] = F.pt(5.87 * side, 0, -0.23);
        const wing = makeFrame(wx, wy, wz, yaw, scale);
        wing.box(0, 1.13, 0, 4.64, 2.27, 6.01, '#9e9688');
        for (let course = 0; course < 4; course++) {
          for (let block = -2; block <= 2; block++) {
            const x = (block + (course % 2) * 0.30) * 0.84;
            wing.detail(x, 0.33 + course * 0.53, 3.04, 0.81, 0.50, 0.13, masonry[(block + 6 + course * 3) % 4]);
          }
        }
        for (const [y, hw, hd, h] of [[2.27,1.96,2.67,1.88],[4.95,1.49,1.88,1.48]]) {
          wing.box(0, y + h / 2, 0, hw * 2, h, hd * 2, '#f3ecdd');
          for (const x of [-hw * 0.55, hw * 0.55]) buildShoji(wing, x, y + h * 0.57, hd + 0.038, 0.63, 0.68, 0.10);
          buildShoji(wing, side * (hw + 0.057), y + h * 0.55, 0, 0.10, 0.66, hd * 1.12, side * Math.PI / 2);
          buildRoof(wing, y + h + 0.02, hw, hd, 3, pal, season,
            { form:'irimoya', eaveX:0.51, eaveZ:0.48, goldCaps:y > 3 });
        }
      }
      F.collider(8.28, 3.28, 0.45);
    }
    let curY = 4.15;
    for (let t = 0; t < tiers; t++) {
      const hw = spec.royal ? 4.78 - t * 0.67 : 4.3 - t * 0.78;
      const hd = spec.royal ? 4.02 - t * 0.56 : 3.7 - t * 0.64;
      const th = 2.75 - t * 0.16;
      F.box(0, curY + th * 0.5, 0, hw * 2, th, hd * 2, '#f7f3e8');
      for (const sx of [-hw, hw]) for (const sz of [-hd, hd]) {
        F.box(sx, curY + th * 0.5, sz, 0.28, th, 0.28, '#2d241f');
      }
      // Glowing horizontal castle lattice windows on all 4 faces
      buildShoji(F, 0, curY + th * 0.54, hd + 0.05, hw * 1.25, th * 0.42, 0.10);
      buildShoji(F, 0, curY + th * 0.54, -hd - 0.05, hw * 1.25, th * 0.42, 0.10, Math.PI);
      buildShoji(F, hw + 0.05, curY + th * 0.54, 0, 0.10, th * 0.42, hd * 1.15, Math.PI / 2);
      buildShoji(F, -hw - 0.05, curY + th * 0.54, 0, 0.10, th * 0.42, hd * 1.15, -Math.PI / 2);
      // Chidori-hafu triangular front gable on lower 2 tiers!
      if (spec.royal && t < tiers - 1) {
        for (const px of [-hw * 0.42, hw * 0.42]) {
          for (let g = 0; g < 5; g++) {
            const w = hw * 0.71 * (1 - g * 0.16);
            F.box(px, curY + th + g * 0.155 + 0.12, hd + 0.95 - g * 0.055, w, 0.160, 0.48, g === 4 ? '#d7a84e' : '#f4ecdb');
            F.box(px, curY + th + g * 0.155 + 0.24, hd + 1.07 - g * 0.055, w + 0.23, 0.093, 0.67, pal.r2);
          }
        }
      } else if (t < 2) {
        F.box(0, curY + th + 0.55, hd + 0.48, hw * 0.92, 0.88, 0.48, '#f7f3e8');
        F.box(0, curY + th + 1.10, hd + 0.56, hw * 1.12, 0.30, 0.70, season === 3 ? '#eaf2fa' : pal.r1);
        F.box(0, curY + th + 1.32, hd + 0.56, 0.38, 0.32, 0.42, '#f4ca4c', 0.5);
      }
      const isTop = t === tiers - 1;
      buildRoof(F, curY + th + 0.08, hw + 0.35, hd + 0.35, isTop ? 4 : 2, pal, season, {
        form: 'irimoya', goldCaps: isTop, shachihoko: isTop, eaveX: 1.05, eaveZ: 1.05,
      });
      curY += th + (isTop ? 2.2 : 0.92);
    }

    F.light(0, curY - 1.5, 4.0, 1.0, 0.84, 0.46, 28, true);
    F.collider(6.2, 5.8, 0.6);

    const doorPt = F.pt(0, 1.8, 6.8);
    Scene.enterableBuildings.push({
      name: spec.name || 'ひだまり城・天守閣', interiorType: 'castle', variant: 'castle', twoStory: true,
      seed: spec.seed || 77, cx, cy: y0 + 7.5 * scale, cz, doorX: doorPt[0], doorY: doorPt[1], doorZ: doorPt[2], radius: 7.8 * scale,
    });
  }

  // =========================================================================
  // FIVE-STORY PAGODA (bath.webp — Graceful Tapering Tiers & Golden Sorin Spire!)
  // =========================================================================
  function buildPagoda(cx, baseY, cz, yaw, season, tiers = 5, spec = {}) {
    if (isMainIsland(cx, cz) && H.MasterMainPagoda && H.MasterMainPagoda.build) {
      return H.MasterMainPagoda.build(cx, baseY, cz, yaw, season, tiers, spec || {});
    }
    const y0 = baseY + 1.0;
    const scale = spec.scale || 1;
    const F = makeFrame(cx, y0, cz, yaw, scale);
    const pal = spec.pal || ROOF_PALETTES[0];

    F.box(0, 0.42, 0, 7.6, 0.84, 7.6, '#b8ae9c');
    if (spec.scale) {
      for (let i = 0; i < 4; i++) F.box(0, 0.1 + i * 0.10, 4.82 - i * 0.33, 2.65, 0.2, 0.36, '#cbbfa9');
    }
    let curY = 0.84;
    for (let t = 0; t < tiers; t++) {
      const hw = 2.9 - t * 0.30;
      const th = 2.15 - t * 0.08;
      F.box(0, curY + th * 0.5, 0, hw * 2, th, hw * 2, '#f5eddc');
      for (const sx of [-hw, hw]) for (const sz of [-hw, hw]) {
        F.box(sx, curY + th * 0.5, sz, 0.28, th, 0.28, '#cf3a2c');
      }
      buildShoji(F, 0, curY + th * 0.5, hw + 0.04, hw * 0.92, th * 0.52, 0.10);
      buildShoji(F, 0, curY + th * 0.5, -hw - 0.04, hw * 0.92, th * 0.52, 0.10, Math.PI);
      buildShoji(F, hw + 0.04, curY + th * 0.5, 0, 0.10, th * 0.52, hw * 0.92, Math.PI / 2);
      buildShoji(F, -hw - 0.04, curY + th * 0.5, 0, 0.10, th * 0.52, hw * 0.92, -Math.PI / 2);
      if (spec.scale) {
        for (const sign of [-1, 1]) {
          F.detail(0, curY + 0.41, sign * (hw + 0.15), hw * 2 + 0.33, 0.115, 0.16, '#a33427');
          F.detail(sign * (hw + 0.18), curY + 0.39, 0, 0.16, 0.11, hw * 2 + 0.29, '#a33427');
        }
      }
      const isTop = t === tiers - 1;
      buildRoof(F, curY + th + 0.06, hw + 0.25, hw + 0.25, isTop ? 3 : 2, pal, season, {
        form: 'hogyo', goldCaps: false, eaveX: 1.05, eaveZ: 1.05, stepH: 0.36,
      });
      curY += th + (isTop ? 1.55 : 0.72);
    }
    // Tall Golden Sorin Spire (相輪)
    F.box(0, curY + 1.8, 0, 0.28, 3.6, 0.28, '#f4ca4c', 0.85);
    for (let r = 0; r < 5; r++) F.box(0, curY + 0.6 + r * 0.52, 0, 0.66 - r * 0.06, 0.14, 0.66 - r * 0.06, '#ffe066', 0.95);
    Scene.pagodaBeacon = { x: cx, y: y0 + (curY + 3.8) * scale, z: cz };

    F.light(0, 3.4, 3.8, 1.0, 0.78, 0.38, 22, true);
    F.collider(3.9, 3.9, 0.5);
    const doorPt = F.pt(0, 1.6, 4.6);
    Scene.enterableBuildings.push({
      name: spec.name || '月見の五重塔', interiorType: 'pagoda', variant: 'pagoda', twoStory: true,
      seed: spec.seed || 44, cx, cy: y0 + 6.5 * scale, cz, doorX: doorPt[0], doorY: doorPt[1], doorZ: doorPt[2], radius: 5.5 * scale,
    });
  }

  // =========================================================================
  // SHINTO SHRINE (bay.webp — Celadon/Indigo Roof, Vermilion Columns & Katsuogi!)
  // =========================================================================
  function buildShrine(cx, baseY, cz, yaw, season, spec) {
    if (isMainIsland(cx, cz) && H.MasterMainShrine && H.MasterMainShrine.build) {
      return H.MasterMainShrine.build(cx, baseY, cz, yaw, season, spec || {});
    }
    const y0 = baseY + 1.0;
    const scale = spec.scale || 1;
    const F = makeFrame(cx, y0, cz, yaw, scale);
    const pal = spec.pal || ROOF_PALETTES[1];
    const hw = 4.2, hd = 3.1;

    F.box(0, 0.35, 0, hw * 2 + 1.0, 0.70, hd * 2 + 1.2, '#c8bca4');
    F.box(0, 0.82, 0, hw * 2 + 0.4, 0.28, hd * 2 + 0.6, '#b8824c');
    // Front stairs + vermilion railings
    F.box(0, 0.40, hd + 0.95, 2.8, 0.75, 1.1, '#c8bca4');
    F.box(0, 1.18, hd + 0.45, hw * 2 + 0.4, 0.16, 0.14, '#cf3a2c');
    // Sanctuary hall
    F.box(0, 2.55, -0.2, hw * 1.75, 3.2, hd * 1.65, '#f5eddc');
    for (const px of [-hw + 0.3, -1.6, 1.6, hw - 0.3]) {
      for (const pz of [-hd + 0.3, hd - 0.3]) F.box(px, 2.55, pz, 0.32, 3.2, 0.32, '#cf3a2c');
    }
    F.box(0, 2.25, hd * 0.82, 2.4, 2.4, 0.14, '#ffeba8', 1.35);
    // Offering box (賽銭箱) & bell rope (鈴緒)
    F.box(0, 1.32, hd + 0.15, 1.45, 0.68, 0.68, '#7a4d2c');
    F.box(0, 2.85, hd + 0.12, 0.14, 1.55, 0.14, '#e8dfc9');
    F.box(0, 3.65, hd + 0.12, 0.38, 0.38, 0.38, '#f4ca4c', 0.65);

    const topY = buildRoof(F, 4.20, hw + 0.4, hd + 0.4, 4, pal, season, { form: 'irimoya' });
    // Sacred Katsuogi cross-logs along ridge
    for (const kx of [-1.4, 0, 1.4]) F.box(kx, topY + 0.15, 0, 0.34, 0.34, 1.25, '#f4ca4c', 0.35);

    if (spec.scale) {
      const porch = F.pt(0, 0, 3.75);
      buildRoof(makeFrame(...porch, yaw, scale), 3.12, 2.34, 1.12, 3, pal, season, { form: 'kirizuma', eaveX: 0.24, eaveZ: 0.16, goldCaps: true });
      for (const x of [-2.31, 2.31]) {
        F.box(x, 1.96, 4.62, 0.29, 2.0, 0.30, '#ae3326');
        buildPaperLantern(F, x * 0.76, 2.63, 4.85, 0.35, 0.55, '#ffce80', 0.33);
      }
    }
    F.light(0, 3.4, hd + 1.4, 1.0, 0.78, 0.38, 22, false);
    F.collider(hw + 0.5, hd + 0.7, 0.5);
    const doorPt = F.pt(0, 1.6, hd + 2.0);
    Scene.enterableBuildings.push({
      name: spec.name || '岬の幻想社', interiorType: 'shrine', variant: 'shrine', twoStory: false,
      seed: spec.seed || 99, cx, cy: y0 + 3.2 * scale, cz, doorX: doorPt[0], doorY: doorPt[1], doorZ: doorPt[2], radius: 6.2 * scale,
    });
  }

  // =========================================================================
  // OPEN PARK PAVILION / GAZEBO (carp.webp, sky.webp — Azumaya!)
  // =========================================================================
  function buildPavilion(cx, baseY, cz, yaw, season, spec) {
    const y0 = baseY + 1.0;
    const F = makeFrame(cx, y0, cz, yaw);
    const pal = spec.pal || ROOF_PALETTES[0];
    const hw = 2.5, hd = 2.5;
    F.box(0, 0.30, 0, hw * 2 + 0.8, 0.60, hd * 2 + 0.8, '#d4c6ac');
    for (const px of [-hw + 0.25, hw - 0.25]) for (const pz of [-hd + 0.25, hd - 0.25]) {
      F.box(px, 2.05, pz, 0.28, 3.0, 0.28, '#a83428');
    }
    F.box(0, 1.05, -hd + 0.25, hw * 2 - 0.4, 0.65, 0.14, '#8c532e');
    F.box(-hw + 0.25, 1.05, 0, 0.14, 0.65, hd * 2 - 0.4, '#8c532e');
    F.box( hw - 0.25, 1.05, 0, 0.14, 0.65, hd * 2 - 0.4, '#8c532e');
    F.box(0, 0.90, -0.4, 2.8, 0.38, 0.85, '#b8834d');
    const sp = F.pt(0, 1.08, -0.3);
    Scene.seatSpots.push({ x: sp[0], y: sp[1], z: sp[2], yaw, mode: 1, label: '東屋', occupiedBy: null });
    buildRoof(F, 3.60, hw + 0.3, hd + 0.3, 4, pal, season, { form: 'hogyo' });
    F.light(0, 3.1, 0, 1.0, 0.80, 0.42, 16, true);
    F.collider(hw + 0.2, hd + 0.2, 0.4);
  }

  // =========================================================================
  // STAFFED MARKET STALL (market.webp & noh.webp — WITH REAL STANDING SHOPKEEPER + CUSTOMER SLOTS!)
  // =========================================================================
  function buildMarketStall(cx, baseY, cz, kind = 'produce', yaw = 0, season = 0) {
    const y0 = baseY + 1.0;
    const F = makeFrame(cx, y0, cz, yaw);

    const STALL_THEMES = {
      produce: { awn: ['#e8a62e', '#f7f1e1'], role: '八百屋の店主', shirt: '#4d8248', obi: '#f2e4c2', hat: 3, label: '青果屋台' },
      fish:    { awn: ['#2a5c9e', '#f5f8fc'], role: '鮮魚店の店主', shirt: '#2b5985', obi: '#f5efe2', hat: 3, label: '鮮魚屋台' },
      dango:   { awn: ['#cf3a2c', '#faf4e6'], role: '団子屋の店主', shirt: '#b8424a', obi: '#f5e2a8', hat: 3, label: '焼き団子屋台' },
      takoyaki:{ awn: ['#d84a28', '#faf3e0'], role: 'たこ焼き店主', shirt: '#a83424', obi: '#f2d068', hat: 3, label: 'たこ焼き屋台' },
      goldfish:{ awn: ['#2878a8', '#f4f8fc'], role: '金魚すくい店主', shirt: '#2b5985', obi: '#f0b848', hat: 0, label: '金魚すくい屋台' },
      mask:    { awn: ['#8c3878', '#faf2e6'], role: 'お面屋の店主', shirt: '#6b3260', obi: '#e8c454', hat: 0, label: 'お面屋台' },
      furin:   { awn: ['#368c84', '#f2faf8'], role: '風鈴売りの店主', shirt: '#2c6e68', obi: '#f2e4c2', hat: 0, label: '風鈴屋台' },
      pottery: { awn: ['#267d7a', '#f4efe2'], role: '陶器商の店主', shirt: '#544a7d', obi: '#e8d49c', hat: 0, label: 'うつわ屋台' },
      lantern: { awn: ['#d96e26', '#fff2cc'], role: '提灯屋の店主', shirt: '#c95c2e', obi: '#ffe694', hat: 0, label: '提灯屋台' },
      matsuri: { awn: ['#d4382c', '#f5cb42'], role: '縁日の店主',   shirt: '#325280', obi: '#e84c3d', hat: 3, label: '縁日屋台' },
    };
    const theme = STALL_THEMES[kind] || STALL_THEMES.produce;

    // Open-back stall layout: front display counter at z = +0.55, vendor space BEHIND counter at z = -0.50!
    F.box(0, 0.48, 0.55, 3.25, 0.96, 1.08, '#85532f');
    F.box(0, 1.00, 0.55, 3.40, 0.12, 1.24, '#ba8856');
    // 4 Corner Timber Posts (wide clear interior so vendor stands comfortably inside!)
    for (const px of [-1.55, 1.55]) {
      for (const pz of [-0.95, 1.05]) {
        F.box(px, 1.58, pz, 0.16, 3.15, 0.16, '#4d2e1b');
      }
    }
    // Low back rail & striped sloped awning roof
    F.box(0, 0.55, -0.95, 3.1, 0.14, 0.12, '#694025');
    for (let s = -2; s <= 2; s++) {
      const col = (Math.abs(s) % 2 === 0) ? theme.awn[0] : theme.awn[1];
      const topCol = (season === 3 && Math.abs(s) % 2 === 1) ? '#eef5fc' : col;
      F.box(s * 0.68, 3.20, -0.40, 0.67, 0.14, 1.90, topCol, 0, 0, 0.16);
      F.box(s * 0.68, 3.04, 0.55, 0.64, 0.22, 0.07, col);
    }
    F.box(0, 3.09, 0.96, 3.30, 0.11, 0.12, '#68442e');
    buildNoren(F, 0, 3.07, 1.03, 2.25, 0.32, theme.awn[0]);
    for (const x of [-1.32, 1.32]) buildPaperLantern(F, x, 2.48, 1.12, 0.32, 0.47, '#efc47d', 0.37);
    for (let i = -4; i <= 4; i++) {
      F.detail(i * 0.34, 0.48, 1.103, 0.21, 0.77, 0.038,
        i % 2 === 0 ? '#a56e41' : '#986139', 0, 0, FRONT_FACE);
    }

    // Stocked Colorful Merchandise on Front Counter!
    if (kind === 'produce') {
      for (const [gx, col] of [[-1.05, '#5cb84d'], [-0.52, '#f08a24'], [0.02, '#e64234'], [0.56, '#7a448c'], [1.08, '#f0c438']]) {
        F.box(gx, 1.18, 0.55, 0.46, 0.24, 0.66, '#9c6c40');
        F.box(gx, 1.36, 0.55, 0.38, 0.20, 0.52, col);
      }
      // Extra crate on ground beside counter
      buildWoodCrate(F, -1.25, 0.05, 1.35, 0.46);
      F.box(-1.25, 0.50, 1.35, 0.46, 0.18, 0.42, '#6cc252');
    } else if (kind === 'fish') {
      F.box(0, 1.16, 0.55, 2.75, 0.16, 0.88, '#d4eef8');
      for (let fi = -1.0; fi <= 1.0; fi += 0.42) {
        F.box(fi, 1.28, 0.55, 0.22, 0.14, 0.56, (Math.round(fi * 10) % 2 === 0) ? '#78c2e6' : '#ee7662');
      }
      F.box(1.22, 0.28, 1.34, 0.52, 0.48, 0.52, '#345e82');
    } else if (kind === 'dango') {
      F.box(-0.75, 1.20, 0.55, 0.96, 0.24, 0.64, '#363230');
      F.box(-0.75, 1.34, 0.55, 0.72, 0.08, 0.42, '#ff6a22', 1.7);
      F.box(0.58, 1.14, 0.55, 1.28, 0.12, 0.72, '#d4a36a');
      for (let di = 0; di < 4; di++) {
        F.box(0.12 + di * 0.28, 1.28, 0.38, 0.16, 0.16, 0.16, '#ffb2ce');
        F.box(0.12 + di * 0.28, 1.28, 0.56, 0.16, 0.16, 0.16, '#ffffff');
        F.box(0.12 + di * 0.28, 1.28, 0.74, 0.16, 0.16, 0.16, '#6bc258');
      }
    } else if (kind === 'pottery') {
      const pCols = ['#36628c', '#2c827c', '#c46c44', '#f0e7d4', '#2c3c52'];
      for (let pi = 0; pi < 5; pi++) {
        buildGlazedJar(F, -1.0 + pi * 0.50, 1.06, 0.55, pi % 2 === 0 ? 0.49 : 0.38, pCols[pi]);
      }
      for (const wi of [-0.75, 0, 0.75]) {
        F.box(wi, 2.48, 1.05, 0.16, 0.16, 0.16, '#a4ecff', 0.8);
        F.box(wi, 2.20, 1.05, 0.06, 0.34, 0.04, '#f06678');
      }
    } else if (kind === 'lantern') {
      const lCols = ['#ffefa8', '#ff8c78', '#9be6ff', '#ffd0ee', '#ffe066'];
      for (let li = 0; li < 5; li++) {
        F.box(-1.0 + li * 0.50, 2.28, 0.85, 0.32, 0.44, 0.32, lCols[li], 1.8);
        F.box(-1.0 + li * 0.50, 1.38, 0.55, 0.36, 0.46, 0.36, lCols[(li + 2) % 5], 1.2);
      }
    } else if (kind === 'takoyaki') {
      F.box(-0.45, 1.18, 0.55, 1.45, 0.22, 0.72, '#2d2d30');
      F.box(-0.45, 1.30, 0.55, 1.25, 0.08, 0.52, '#ff6820', 1.4);
      for (let tx = -0.95; tx <= 0.05; tx += 0.25) {
        F.detail(tx, 1.38, 0.45, 0.14, 0.14, 0.14, '#d88e3c');
        F.detail(tx, 1.38, 0.65, 0.14, 0.14, 0.14, '#c47a2c');
      }
      F.detail(0.85, 1.24, 0.55, 0.68, 0.24, 0.54, '#e8d6b2');
      F.detail(0.75, 1.42, 0.55, 0.14, 0.28, 0.14, '#8c2820');
    } else if (kind === 'goldfish') {
      F.box(0, 1.16, 0.55, 2.35, 0.24, 0.88, '#46a8dc', 0.55);
      for (let gi = 0; gi < 6; gi++) {
        F.detail(-0.85 + gi * 0.34, 1.29, 0.44 + (gi % 2) * 0.22, 0.14, 0.07, 0.16, gi % 2 === 0 ? '#ff4a28' : '#ffb838', 0.6);
      }
      F.detail(1.15, 1.18, 0.62, 0.26, 0.06, 0.36, '#faf6ec');
    } else if (kind === 'mask') {
      F.box(0, 1.85, -0.82, 2.6, 1.45, 0.12, '#6b4226');
      const mCols = ['#ffffff', '#ff6452', '#f2c84b', '#8cd4f0', '#e68cb4', '#ffffff'];
      for (let mi = 0; mi < 6; mi++) {
        F.detail(-0.95 + mi * 0.38, 1.95 - (mi % 2) * 0.32, -0.72, 0.28, 0.34, 0.10, mCols[mi], 0.25);
      }
    } else if (kind === 'furin') {
      F.box(0, 2.55, 1.02, 2.8, 0.10, 0.10, '#5c3a22');
      const fCols = ['#8cd8ff', '#ff9ec2', '#b8f2c2', '#ffd68a', '#c8b4ff', '#9be6ff'];
      for (let fi = 0; fi < 6; fi++) {
        const fx = -1.0 + fi * 0.40;
        F.detail(fx, 2.38, 1.02, 0.18, 0.18, 0.18, fCols[fi], 0.9);
        F.detail(fx, 2.10, 1.02, 0.06, 0.34, 0.04, '#faf6ec');
      }
    } else {
      F.box(-0.55, 1.18, 0.55, 1.35, 0.22, 0.84, '#44a8d8', 0.45);
      F.box(-0.75, 1.32, 0.48, 0.16, 0.08, 0.20, '#ff5636', 0.6);
      F.box(-0.35, 1.32, 0.62, 0.16, 0.08, 0.20, '#ff8e24', 0.6);
      for (let mi = 0; mi < 4; mi++) {
        F.box(0.45 + mi * 0.28, 1.65, 0.25, 0.22, 0.28, 0.10, mi % 2 === 0 ? '#ffffff' : '#ff6654', 0.2);
      }
    }

    F.light(0, 2.5, 1.2, 1.0, 0.78, 0.38, 15, true);

    // REGISTER DEDICATED STANDING SHOPKEEPER RIGHT BEHIND COUNTER + 2 NON-OVERLAPPING CUSTOMER SLOTS IN FRONT!
    const keeperPt = F.pt(0, 0.0, -0.35);
    const cust1 = F.pt(-0.90, 0.0, 2.35);
    const cust2 = F.pt( 0.90, 0.0, 2.35);
    Scene.workStations.push({
      kind: 'stall', stallKind: kind, label: theme.label,
      x: keeperPt[0], y: keeperPt[1], z: keeperPt[2], yaw,
      role: theme.role, shirt: theme.shirt, obi: theme.obi, hat: theme.hat,
      customers: [
        { x: cust1[0], y: cust1[1], z: cust1[2], yaw: yaw + Math.PI, occupiedBy: null },
        { x: cust2[0], y: cust2[1], z: cust2[2], yaw: yaw + Math.PI, occupiedBy: null },
      ],
    });

    // Only collide the stall footprint itself so customers stand cleanly right in front!
    F.collider(1.75, 1.15, 0.15);
  }

  // =========================================================================
  // SCULPTED VOXEL TREES & BAMBOO (Hard Dry-Land Guard: ZERO Trees on Water!)
  // =========================================================================
  const TREE_PALETTES = {
    blossom: ['#bf557e', '#eb8cb1', '#ffc2db', '#ffe0ed'],
    plum: ['#9a2d4c', '#d44771', '#f481a2', '#ffc2d5'],
    maple: ['#a12b24', '#ce4829', '#ef7830', '#ffc45d'],
    mapleGold: ['#9c5727', '#c67a29', '#e3a739', '#f8d071'],
    pine: ['#234937', '#34664a', '#49805a', '#689962'],
    snowPine: ['#284e3a', '#427153', '#b9cfe0', '#edf5fa'],
    green: ['#356239', '#4e874a', '#6cab58', '#90ba67'],
    frost: ['#718d91', '#a2b9c8', '#cfdde9', '#edf4f8'],
  };

  function treeBranch(F, a, b, width, col) {
    const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2];
    F.box((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2,
      width, width * 0.87, Math.hypot(dx, dy, dz) + 0.08, col, 0,
      Math.atan2(dx, dz), -Math.atan2(dy, Math.hypot(dx, dz)));
  }

  // One leaf grid per crown. Shared cell faces are omitted at generation time.
  const NEIGHBOR_FACES = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];

  function buildVoxelCrown(F, lobes, cube, yBase, colors, seed, snowy = false) {
    const cells = new Map();
    const key = (x, y, z) => x + 128 * y + 16384 * z;
    for (const [cx, cy, cz, rx, ry, rz] of lobes) {
      for (let y = Math.ceil(cy - ry); y <= cy + ry; y++) {
        for (let z = Math.ceil(cz - rz); z <= cz + rz; z++) {
          for (let x = Math.ceil(cx - rx); x <= cx + rx; x++) {
            const d = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 + ((z - cz) / rz) ** 2;
            if (d > 0.84 + hash3(x + seed, y, z) * 0.31) continue;
            const id = key(x, y, z);
            if (!cells.has(id)) cells.set(id, [x, y, z]);
          }
        }
      }
    }
    for (const [x, y, z] of cells.values()) {
      let faces = 0;
      for (let f = 0; f < 6; f++) {
        const [dx, dy, dz] = NEIGHBOR_FACES[f];
        if (!cells.has(key(x + dx, y + dy, z + dz))) faces |= 1 << f;
      }
      if (!faces) continue;
      const tone = hash3(x - seed, y + 33, z + 7);
      const sunlit = (faces & 4) !== 0;
      const shade = snowy ? (sunlit ? (tone > 0.22 ? 3 : 2) : (tone > 0.45 ? 1 : 0))
        : sunlit ? (tone > 0.53 ? 3 : 2) : (tone > 0.65 ? 2 : tone > 0.24 ? 1 : 0);
      F.detail(x * cube, yBase + y * cube, z * cube, cube, cube, cube, colors[shade], 0, 0, faces);
    }
  }

  function buildDetailedTree(cx, surface, cz, yaw, kind, season, scale, seed, groundMode, compact = false) {
    const rng = seededRng(seed);
    const s = scale * (0.93 + rng() * 0.16);
    const pine = kind === 'pine';
    const maple = kind.startsWith('maple');
    const winter = season === 3;
    Scene.treePlots.push({ x: cx, z: cz, r: (compact ? 2.10 : pine ? 2.73 : 2.60) * s });
    const palette = pine ? (winter ? 'snowPine' : 'pine') : kind === 'plum' && season !== 1 ? 'plum'
      : winter ? 'frost' : kind === 'sakura' && season === 0 ? 'blossom'
      : kind === 'maple_gold' ? 'mapleGold' : maple || season === 2 ? 'maple' : 'green';
    const F = makeFrame(cx, surface, cz, yaw);
    const bark = pine ? '#5b402d' : '#634334';
    const b = (x, y, z) => [x * s, y * s, z * s];
    F.box(0, 0.23 * s, 0, 0.80 * s, 0.48 * s, 0.73 * s, '#493125');
    treeBranch(F, b(0, 0.18, 0), b(-0.14, 1.52, 0.09), 0.57 * s, bark);
    treeBranch(F, b(-0.14, 1.40, 0.09), b(0.19, 2.88, -0.12), 0.37 * s, '#76523b');
    if (compact) {
      for (const [side, y, z] of [[-1, 2.39, 0.40], [1, 2.68, -0.33]]) {
        treeBranch(F, b(0, 1.24 + y * 0.28, 0), b(side * 1.21, y, z), 0.24 * s, bark);
      }
      const lobes = pine ? [[-1.55,0,0,1.53,0.97,1.65],[1.55,1,0,1.57,0.89,1.55],[0,3,0,1.95,1.4,1.40],[0,4,0,1.18,1.0,1.22]]
        : [[-1,0,1,1.75,1.24,1.6],[1,0,-1,1.80,1.2,1.55],[0,1,0,2.3,1.5,2.05],[0,2,0,1.45,1.1,1.30]];
      buildVoxelCrown(F, lobes, 0.57 * s, (pine ? 2.79 : 3.10) * s, TREE_PALETTES[palette], seed, pine && winter);
      return;
    }
    if (pine) {
      for (const [x, y, z, by] of [[-1.35, 2.37, 0.34, 1.15], [1.32, 2.97, -0.46, 2.0], [0.14, 4.20, -0.1, 2.70]]) {
        treeBranch(F, b(-0.04, by, 0), b(x, y, z), 0.25 * s, bark);
        treeBranch(F, b(x * 0.72, y - 0.32, z * 0.7), b(x * 0.96, y + 0.02, z + 0.52), 0.13 * s, '#79553a');
      }
      buildVoxelCrown(F, [[-3,0,1,3.3,1.3,2.3],[3,2,-1,3.1,1.2,2.3],[0,5,0,2.7,1.5,2.2],
        [0,7,0,1.55,1.3,1.40]], 0.41 * s, 2.47 * s, TREE_PALETTES[palette], seed, winter);
    } else {
      for (const [x, y, z] of [[-1.08,2.67,0.62],[1.04,2.94,-0.44],[0.24,3.08,1.03],[-0.39,3.39,-0.80]]) {
        treeBranch(F, b(-0.13, 1.58 + Math.abs(z) * 0.32, 0.08), b(x, y, z), 0.24 * s, bark);
        treeBranch(F, b(x * 0.64, y - 0.38, z * 0.62), b(x * 0.78 - 0.31, y + 0.39, z * 0.56), 0.14 * s, '#805944');
      }
      const lobes = [[-2,-1,1,2.45,1.9,2.1],[2,0,-1,2.3,2.1,2.2],[1,0,2,2.15,1.8,1.9],
        [-1,1,-2,2.4,2.0,1.9],[0,2,0,2.25,2.4,2.1],[rng() > 0.5 ? -2 : 2,2,1,1.5,1.4,1.4]];
      buildVoxelCrown(F, lobes, (maple ? 0.46 : 0.50) * s, 3.28 * s, TREE_PALETTES[palette], seed);
    }

    if (!winter && (palette === 'blossom' || maple || season === 2)) {
      const colors = palette === 'blossom' ? TREE_PALETTES.blossom : TREE_PALETTES[maple ? palette : 'maple'];
      for (let i = 0; i < 11; i++) {
        const a = (i + rng() * 0.42) * 2.39996, r = (1.0 + rng() * 1.20) * s;
        const x = Math.cos(a) * r, z = Math.sin(a) * r;
        const [px, , pz] = F.pt(x, 0, z);
        let py = surface;
        if (groundMode === 'terrain') {
          const gx = Math.floor(px), gz = Math.floor(pz);
          if (gx < 0 || gx >= E.SX || gz < 0 || gz >= E.SZ || E.isWaterAt(px, pz)) continue;
          py = E.heightMap[gz * E.SX + gx] + 1;
          if (Math.abs(py - surface) > 0.9 || E.isInsideBuildingCollider(px, pz, 0.1)) continue;
        }
        F.detail(x, py - surface + 0.036 + (i % 3) * 0.011, z,
          (0.15 + rng() * 0.11) * s, 0.048, 0.13 * s, colors[1 + i % 3], 0, a, NO_BOTTOM);
      }
    }
  }

  function buildTree(cx, baseY, cz, kind = 'sakura', season = 0, scale = 1.0, seed = 1, skipGroundCheck = false) {
    if (!skipGroundCheck) {
      if (!E.isSolidDryGround(cx, cz, 1.55)) return false;
      baseY = E.heightMap[Math.floor(cz) * E.SX + Math.floor(cx)];
    }
    const treeSeed = Math.round(cx * 37 + cz * 73 + seed * 19);
    buildDetailedTree(cx, baseY + 1, cz, (treeSeed % 61) * 0.103, kind, season, scale,
      treeSeed, skipGroundCheck ? 'platform' : 'terrain');
    if (!skipGroundCheck) E.addSolidBox(cx - 0.55, cx + 0.55, cz - 0.55, cz + 0.55, 0.2);
    return true;
  }

  function buildBambooStem(F, x, z, h, width, index) {
    const shades = ['#79a64a', '#a2bd60', '#5d883e'];
    F.box(x, h * 0.5, z, width, h, width, shades[index % 3]);
    const nodes = Math.ceil(h / 0.99);
    for (let n = 1; n < nodes; n++) {
      const y = h * n / nodes;
      F.detail(x, y, z, width + 0.064, 0.068, width + 0.064, '#52723d');
    }
    for (const side of [-1, 1]) {
      const az = index * 1.77 + side;
      const y = h * (side < 0 ? 0.73 : 0.93);
      const dx = Math.cos(az), dz = Math.sin(az);
      treeBranch(F, [x, y, z], [x + dx * 0.8, y + 0.21, z + dz * 0.8], 0.046, '#73975a');
      for (let n = 0; n < 3; n++) {
        const r = 0.38 + n * 0.24;
        F.detail(x + dx * r, y + 0.07 + n * 0.10, z + dz * r,
          0.47 - n * 0.075, 0.105, 0.24 - n * 0.04, shades[(n + index) % 3], 0, -az, NO_BOTTOM);
      }
    }
  }

  function buildBambooGrove(cx, baseY, cz, count = 7, spread = 2.6, seed = 1) {
    const rng = seededRng(Math.round(cx * 19 + cz * 43 + seed));
    const stems = [];
    for (let i = 0; i < count * 2 && stems.length < count; i++) {
      const a = rng() * Math.PI * 2, r = 0.12 + Math.sqrt(rng()) * spread;
      const x = cx + Math.cos(a) * r, z = cz + Math.sin(a) * r;
      if (!E.isSolidDryGround(x, z, 0.55) || E.isInsideBuildingCollider(x, z, 1.8) || stems.some(([sx, sz]) => Math.hypot(x - sx, z - sz) < 0.37)) continue;
      const ground = E.heightMap[Math.floor(z) * E.SX + Math.floor(x)] + 1;
      buildBambooStem(makeFrame(x, ground, z, 0), 0, 0, 4.8 + rng() * 3.4, 0.20 + rng() * 0.07, i);
      stems.push([x, z]);
    }
    if (stems.length > 0) {
      Scene.treePlots.push({ x: cx, z: cz, r: spread + 0.7 });
      E.addSolidBox(cx - spread * 0.55, cx + spread * 0.55, cz - spread * 0.55, cz + spread * 0.55, 0.2);
    }
  }

  // =========================================================================
  // STONE LANTERN, TORII GATE, BRIDGES, STAIRS, RED BENCH, WELL
  // =========================================================================
  function buildStoneLantern(x, baseY, z, season = 0, registerLight = true, onLand = false) {
    if (!onLand && E.isWaterAt(x, z)) return;
    const y = baseY + 1.0;
    addBox(x, y + 0.16, z, 0.90, 0.32, 0.90, '#b5ac9a');
    addBox(x, y + 0.85, z, 0.38, 1.12, 0.38, '#c2b9a7');
    addBox(x, y + 1.48, z, 0.84, 0.20, 0.84, '#b0a795');
    addBox(x, y + 1.88, z, 0.58, 0.64, 0.58, '#f3deb2', -2.0);
    for (const dx of [-0.27, 0.27]) for (const dz of [-0.27, 0.27]) {
      addBox(x + dx, y + 1.88, z + dz, 0.10, 0.64, 0.10, '#6e685e');
    }
    const cap = season === 3 ? '#eef5fc' : '#8c867a';
    addBox(x, y + 2.30, z, 1.16, 0.22, 1.16, cap);
    addBox(x, y + 2.52, z, 0.72, 0.20, 0.72, cap);
    addBox(x, y + 2.72, z, 0.24, 0.24, 0.24, '#7d776b');
    Scene.staticLights.push({ x, y: y + 2.02, z, r: 1.0, g: 0.72, b: 0.34,
      rad: registerLight ? 13 : 5.5, gain: registerLight ? 0.68 : 0.29 });
    E.addSolidBox(x - 0.45, x + 0.45, z - 0.45, z + 0.45, 0.12);
  }

  function buildToriiGate(cx, baseY, cz, scale = 1.0, yaw = 0, season = 0) {
    const F = makeFrame(cx, baseY + 1.0, cz, yaw);
    const s = scale;
    const roofCol = season === 3 ? '#eef5fc' : '#2a3548';
    F.box(-2.2 * s, 0.50 * s, 0, 0.92 * s, 1.0 * s, 0.92 * s, '#3b4250');
    F.box( 2.2 * s, 0.50 * s, 0, 0.92 * s, 1.0 * s, 0.92 * s, '#3b4250');
    F.box(-2.1 * s, 3.40 * s, 0, 0.58 * s, 5.6 * s, 0.58 * s, '#d93a2b');
    F.box( 2.1 * s, 3.40 * s, 0, 0.58 * s, 5.6 * s, 0.58 * s, '#d93a2b');
    F.box(0, 4.90 * s, 0, 5.8 * s, 0.46 * s, 0.42 * s, '#c73124');
    F.box(0, 5.56 * s, 0, 0.68 * s, 1.05 * s, 0.48 * s, '#252b36');
    F.box(0, 5.56 * s, 0.23 * s, 0.36 * s, 0.68 * s, 0.08 * s, '#f4ca4c', 0.45);
    F.box(0, 6.18 * s, 0, 6.0 * s, 0.44 * s, 0.72 * s, '#d93a2b');
    F.box(0, 6.54 * s, 0, 6.4 * s, 0.32 * s, 0.84 * s, roofCol);
    F.box(-3.55 * s, 6.68 * s, 0, 1.35 * s, 0.32 * s, 0.84 * s, roofCol, 0, 0, 0, -0.18);
    F.box( 3.55 * s, 6.68 * s, 0, 1.35 * s, 0.32 * s, 0.84 * s, roofCol, 0, 0, 0,  0.18);
    if (s >= 1.3) {
      F.box(-2.1 * s, 4.2 * s, 0.50 * s, 0.52 * s, 0.68 * s, 0.52 * s, '#ffeba4', 2.0);
      F.box( 2.1 * s, 4.2 * s, 0.50 * s, 0.52 * s, 0.68 * s, 0.52 * s, '#ffeba4', 2.0);
      F.light(0, 4.5 * s, 0, 1.0, 0.72, 0.34, 24, true);
    }
    // Automatically guard water-standing Sea Torii pillars against boats & marine wildlife
    if (baseY < 4.5) {
      if (s > 1.5) {
        const pL = F.pt(-2.2 * s, 0, 0), pR = F.pt(2.2 * s, 0, 0);
        Scene.marineObstacles.push({ x: pL[0], z: pL[2], r: 1.05 * s });
        Scene.marineObstacles.push({ x: pR[0], z: pR[2], r: 1.05 * s });
      } else {
        Scene.marineObstacles.push({ x: cx, z: cz, r: 2.75 * s });
      }
    }
  }

  function bridgeDeckHeight(bridge, u) {
    return lerp(bridge.deckY, bridge.endDeckY, u) + Math.sin(u * Math.PI) * bridge.archH;
  }

  function bridgePitch(bridge, u, span) {
    return -Math.atan((bridge.endDeckY - bridge.deckY + Math.cos(u * Math.PI) * Math.PI * bridge.archH) / span);
  }

  // Place the center of the top face at the mathematical deck surface.
  function addBridgeDeck(x, y, z, width, thickness, length, color, yaw, pitch, emit = 0) {
    const shift = Math.sin(pitch) * thickness * 0.5;
    addBox(x - Math.sin(yaw) * shift, y - Math.cos(pitch) * thickness * 0.5,
      z - Math.cos(yaw) * shift, width, thickness, length, color, emit, yaw, pitch);
  }

  function buildVermilionBridge(x1, z1, x2, z2, deckY, archH = 2.4, width = 3.2, endDeckY = deckY) {
    const bridge = { x1, z1, x2, z2, deckY, endDeckY, archH, width };
    const dist = Math.hypot(x2 - x1, z2 - z1);
    const steps = Math.max(12, Math.ceil(dist * 1.4));
    const yaw = Math.atan2(x2 - x1, z2 - z1);
    const cosY = Math.cos(yaw), sinY = Math.sin(yaw);
    const nx = cosY * (width * 0.5), nz = -sinY * (width * 0.5);
    const segLen = (dist / steps) * 1.15;
    const dirX = Math.abs(sinY), dirZ = Math.abs(cosY);
    const bDir = dirX >= dirZ * 1.5 ? 1 : (dirZ >= dirX * 1.5 ? 2 : 3);
    const safeHalfW = Math.max(0.25, width * 0.5 - 0.50);
    const wOffsets = safeHalfW <= 0.45 ? [0] : (safeHalfW <= 0.85 ? [-safeHalfW, 0, safeHalfW] : [-safeHalfW, -safeHalfW * 0.5, 0, safeHalfW * 0.5, safeHalfW]);
    const railHalf = 0.11, segHalf = segLen * 0.52;
    const hx = Math.abs(cosY * railHalf) + Math.abs(sinY * segHalf);
    const hz = Math.abs(sinY * railHalf) + Math.abs(cosY * segHalf);

    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const x = lerp(x1, x2, u), z = lerp(z1, z2, u);
      const y = bridgeDeckHeight(bridge, u);
      const pitch = bridgePitch(bridge, u, Math.max(1, dist));
      const plankLength = segLen / Math.cos(pitch);

      addBridgeDeck(x, y, z, width, 0.32, plankLength, '#c48d56', yaw, pitch);
      addBox(x, y - 0.44, z, width * 0.85, 0.24, plankLength, '#b52f24', 0, yaw, pitch);
      for (const side of [-1, 1]) {
        const rx = x + nx * side, rz = z + nz * side;
        addBox(rx, y + 0.68, rz, 0.18, 0.16, plankLength, '#d93a2b', 0, yaw, pitch);
        addBox(rx, y + 0.34, rz, 0.14, 0.12, plankLength, '#c43023', 0, yaw, pitch);
        E.addBridgeCollider(rx - hx, rx + hx, rz - hz, rz + hz, 0.14);
        if (i % 3 === 0 || i === steps) {
          addBox(rx, y + 0.42, rz, 0.24, 0.92, 0.24, '#d93a2b', 0, yaw);
          addBox(rx, y + 0.96, rz, 0.30, 0.24, 0.30, '#f4ca4c', 0.45, yaw);
          if (i === 0 || i === steps) {
            E.addBridgeCollider(rx - 0.16, rx + 0.16, rz - 0.16, rz + 0.16, 0.22);
          }
        }
      }
      // Mark solid walkable bridge deck strictly inside railings!
      for (const w of wOffsets) {
        const wx = Math.floor(x + cosY * w);
        const wz = Math.floor(z - sinY * w);
        E.setWalkY(wx, wz, y + 0.04, true);
        E.setBridgeDir(wx, wz, bDir);
      }
    }
    return bridge;
  }

  function buildStoneBridge(x1, z1, x2, z2, deckY, archH = 1.6, width = 3.0, season = 0, endDeckY = deckY) {
    const bridge = { x1, z1, x2, z2, deckY, endDeckY, archH, width };
    const dist = Math.hypot(x2 - x1, z2 - z1);
    const steps = Math.max(10, Math.ceil(dist * 1.3));
    const yaw = Math.atan2(x2 - x1, z2 - z1);
    const cosY = Math.cos(yaw), sinY = Math.sin(yaw);
    const nx = cosY * (width * 0.5), nz = -sinY * (width * 0.5);
    const segLen = (dist / steps) * 1.15;
    const isWin = season === 3;
    const dirX = Math.abs(sinY), dirZ = Math.abs(cosY);
    const bDir = dirX >= dirZ * 1.5 ? 1 : (dirZ >= dirX * 1.5 ? 2 : 3);
    const safeHalfW = Math.max(0.25, width * 0.5 - 0.50);
    const wOffsets = safeHalfW <= 0.45 ? [0] : (safeHalfW <= 0.85 ? [-safeHalfW, 0, safeHalfW] : [-safeHalfW, -safeHalfW * 0.5, 0, safeHalfW * 0.5, safeHalfW]);
    const railHalf = 0.19, segHalf = segLen * 0.52;
    const hx = Math.abs(cosY * railHalf) + Math.abs(sinY * segHalf);
    const hz = Math.abs(sinY * railHalf) + Math.abs(cosY * segHalf);

    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const x = lerp(x1, x2, u), z = lerp(z1, z2, u);
      const y = bridgeDeckHeight(bridge, u);
      const pitch = bridgePitch(bridge, u, Math.max(1, dist));
      const plankLength = segLen / Math.cos(pitch);
      addBridgeDeck(x, y, z, width, 0.46, plankLength, isWin ? '#e6eef8' : '#cfc4ae', yaw, pitch);
      for (const side of [-1, 1]) {
        const rx = x + nx * side, rz = z + nz * side;
        addBox(rx, y + 0.36, rz, 0.38, 0.62, plankLength, '#aba190', 0, yaw, pitch);
        if (isWin) addBox(rx, y + 0.72, rz, 0.42, 0.18, plankLength, '#f2f7fc', 0, yaw, pitch);
        E.addBridgeCollider(rx - hx, rx + hx, rz - hz, rz + hz, 0.14);
        if (i === 0 || i === steps) {
          E.addBridgeCollider(rx - 0.20, rx + 0.20, rz - 0.20, rz + 0.20, 0.22);
        }
      }
      for (const w of wOffsets) {
        const wx = Math.floor(x + cosY * w);
        const wz = Math.floor(z - sinY * w);
        E.setWalkY(wx, wz, y + 0.04, true);
        E.setBridgeDir(wx, wz, bDir);
      }
    }
    return bridge;
  }

  function buildIshigakiWall(F, x, bottom, z, length, height, season, depth = 0.5) {
    const stones = season === 3 ? ['#939a9b', '#aab2b1', '#bfc8c6']
      : ['#827e71', '#a09a89', '#bab09a', '#948b77'];
    const courses = Math.max(1, Math.round(height / 0.57));
    const stride = length / Math.max(1, Math.round(length / 1.10));
    const rise = height / courses;
    for (let course = 0; course < courses; course++) {
      const stagger = course % 2 === 1 ? stride * 0.48 : 0;
      for (let from = -length / 2 - stagger; from < length / 2 - 0.09; from += stride) {
        const a = Math.max(from, -length / 2), b = Math.min(from + stride, length / 2);
        if (b - a < 0.08) continue;
        const u = x + (a + b) / 2;
        const shade = hash3(Math.round(u * 23), course + 9, Math.round(z * 17));
        const y = bottom + (course + 0.5) * rise;
        const relief = (shade - 0.5) * 0.15 - course * 0.046;
        F.detail(u, y, z + relief, b - a - 0.038, rise - 0.036, depth, stones[Math.min(stones.length - 1, Math.floor(shade * stones.length))]);
        if (course > 0 && course < courses - 1 && shade > 0.77) {
          F.detail(u - 0.09, y - rise * 0.36, z + relief + depth * 0.5 + 0.018,
            0.29, 0.12, 0.04, season === 3 ? '#b2c2aa' : '#65804c', 0, 0, FRONT_FACE);
        }
      }
    }
    const count = Math.max(1, Math.round(length / 1.38));
    for (let i = 0; i < count; i++) {
      F.detail(x + ((i + 0.5) / count - 0.5) * length, bottom + height + 0.064,
        z - (courses - 1) * 0.046, length / count - 0.027, 0.22, depth + 0.14,
        i % 3 === 1 ? '#d8c9ad' : '#e5d9bf');
    }
  }

  function buildStreetProp(x, surface, z, yaw, kind, season) {
    const F = makeFrame(x, surface, z, yaw);
    if (kind === 0) {
      for (const px of [-0.87, 0.87]) {
        F.box(px, 0.43, 0, 0.15, 0.86, 0.17, '#6d4c34');
        F.box(px, 0.90, 0, 0.21, 0.11, 0.20, '#a57747');
      }
      F.box(0, 0.33, 0.031, 1.82, 0.105, 0.11, '#865a3a');
      F.box(0, 0.64, 0.066, 1.82, 0.115, 0.12, '#966844');
    } else if (kind === 1) {
      for (let i = -1; i <= 1; i++) {
        F.box(i * 0.52, 0.26, 0, 0.55, 0.52, 0.64, i === 0 ? '#4b7948' : '#3b6640');
        F.detail(i * 0.52 + 0.07, 0.56 + (i % 2) * 0.06, -0.06, 0.46, 0.23, 0.52,
          season === 3 ? '#dae8eb' : '#689555', 0, 0, NO_BOTTOM);
        if (i !== 0) F.box(i * 0.52, 0.42, 0.34, 0.15, 0.15, 0.12, '#ad5262');
      }
    } else if (kind === 2) {
      buildStoneLantern(x, surface - 1, z, season, true);
    } else if (kind === 3) {
      F.box(0, 0.60, 0, 0.16, 1.2, 0.16, '#61452e');
      F.box(0.04, 0.12, 0, 0.36, 0.24, 0.36, '#aea591');
      F.box(0.12, 1.13, 0.104, 0.84, 0.23, 0.10, '#ad7b49');
      F.detail(0.12, 1.13, 0.169, 0.58, 0.073, 0.034, '#ebdec1', 0, 0, FRONT_FACE);
      F.detail(0.48, 1.13, 0.170, 0.10, 0.14, 0.036, '#ebdec1', 0, 0, FRONT_FACE);
    } else {
      buildRedBench(x, surface - 1, z, yaw);
    }
  }

  function buildPondPlant(F, x, y, z, seed, iris, season) {
    const green = season === 3 ? '#697f61' : '#4b784c';
    for (let i = 0; i < 3; i++) {
      const a = i * 2.39996 + seed;
      const h = 0.23 + hash3(seed, i, 62) * 0.32;
      const px = Math.cos(a) * 0.15, pz = Math.sin(a) * 0.15;
      F.box(x + px, y + h * 0.50 - 0.12, z + pz, 0.075, h + 0.22, 0.075,
        i === 0 ? green : '#72945a', 0, a, 0, (i - 1) * 0.23);
      if (iris && i !== 2) {
        F.box(x + px, y + h, z + pz, 0.21, 0.13, 0.22, i === 0 ? '#8d72b4' : '#655caa');
        F.box(x + px - 0.054, y + h + 0.077, z + pz - 0.018, 0.062, 0.052, 0.059, '#e8c575');
      } else {
        F.detail(x + px, y - 0.15 - i * 0.039, z + pz, 0.24, 0.07, 0.14, '#587b48', 0, a, NO_BOTTOM);
      }
    }
  }

  function buildPondGarden(x, y, z, rx, rz, season, isWet) {
    const F = makeFrame(x, y, z, 0);
    const moss = season === 3 ? '#9bb192' : '#698443';
    const seed = Math.round(x + z * 17);
    for (let i = 0; i < 12; i++) {
      const a = i * 2.39996;
      const px = Math.cos(a) * (rx - 0.53), pz = Math.sin(a) * (rz - 0.57);
      if (!isWet(x + px, z + pz)) continue;
      buildPondPlant(F, px, 0.025, pz, seed + i, i % 3 !== 1 && season !== 3, season);
      if (i % 3 === 0) {
        F.box(px * 0.86, -0.06, pz * 0.90, 0.83, 0.61, 0.67, i % 2 ? '#8d9080' : '#adb098', 0, a);
        F.detail(px * 0.86 - 0.06, 0.27, pz * 0.90 + 0.022, 0.35, 0.105, 0.41, moss, 0, a, NO_BOTTOM);
      }
    }
    Scene.koiPonds.push({ x, y, z, rx, rz, seed });
  }

  function buildStoneStairs(x1, y1, z1, x2, y2, z2, halfW = 2.0, withTorii = false, season = 0) {
    const dist = Math.hypot(x2 - x1, z2 - z1);
    const steps = Math.max(8, Math.ceil(Math.max(dist * 1.5, Math.abs(y2 - y1) * 2.8)));
    Scene.walkStairs.push([[x1,y1+0.135,z1],[x2,y2+0.135,z2]]);
    const yaw = Math.atan2(x2 - x1, z2 - z1);
    const nx = Math.cos(yaw), nz = -Math.sin(yaw);
    const fx = Math.sin(yaw), fz = Math.cos(yaw);
    const treadD = (dist / steps) * (Math.abs(y2 - y1) < 0.05 ? 0.99 : 1.25);
    const walkW = Math.max(0.7, halfW - 0.55);

    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const sx = lerp(x1, x2, u), sy = lerp(y1, y2, u), sz = lerp(z1, z2, u);
      const colors = season === 3 ? ['#d6e1ec', '#e5eef5', '#c4d2e0'] : ['#cfc0a5', '#e5d5b8', '#bfb099'];
      const count = Math.max(2, Math.round(halfW * 1.65));
      const tileW = halfW * 2 / count;
      addBox(sx, sy - 0.388, sz, halfW * 2, 0.74, treadD, '#9d9280', 0, yaw);
      for (let j = 0; j < count; j++) {
        const u = (j + 0.5) * tileW - halfW;
        addBox(sx + nx * u, sy + 0.012, sz + nz * u, tileW - 0.028, 0.079,
          treadD * 0.78, colors[(j * 2 + i) % 3], 0, yaw, 0, 0, 0.96, NO_BOTTOM);
      }
      for (const side of [-1, 1]) {
        const off = (halfW + 0.25) * side;
        addBox(sx + nx * off, sy + 0.04, sz + nz * off, 0.43, 0.92, treadD * 0.78, colors[(i + 1) % 3], 0, yaw);
      }
      for (let w = -walkW; w <= walkW + 0.01; w += 0.65) {
        const wx = Math.floor(sx + nx * w), wz = Math.floor(sz + nz * w);
        if (!E.waterColMap[wz * E.SX + wx]) E.setWalkY(wx, wz, sy + 0.04, true);
      }
      if (withTorii && i > 1 && i < steps - 1 && i % 4 === 0) {
        buildToriiGate(sx, sy - 1.0, sz, 0.76, yaw, season);
      }
    }
    // Seamless 1-cell entry/exit landing pads at BOTH top & bottom so stair-only BFS connects cleanly!
    for (const [lx, ly, lz, dir] of [[x1, y1, z1, -0.75], [x2, y2, z2, 0.75]]) {
      for (let w = -walkW; w <= walkW + 0.01; w += 0.65) {
        const wx = Math.floor(lx + fx * dir + nx * w), wz = Math.floor(lz + fz * dir + nz * w);
        if (!E.waterColMap[wz * E.SX + wx] && E.heightMap[wz * E.SX + wx] >= 5) {
          E.setWalkY(wx, wz, ly + 0.04, true);
        }
      }
    }
  }

  function buildRedBench(cx, baseY, cz, yaw = 0) {
    const F = makeFrame(cx, baseY + 1.0, cz, yaw);
    F.box(0, 0.32, 0, 2.28, 0.18, 0.83, '#943e31');
    for (let i = -1; i <= 1; i++) {
      F.detail(0, 0.447 + i * 0.008, i * 0.298, 2.35, 0.11, 0.27,
        i === 0 ? '#ba4235' : '#cb503d', 0, 0, NO_BOTTOM);
    }
    F.box(-0.92, 0.16, 0, 0.18, 0.32, 0.78, '#4f301d');
    F.box( 0.92, 0.16, 0, 0.18, 0.32, 0.78, '#4f301d');
    const s1 = F.pt(-0.55, 0.54, 0.06), s2 = F.pt(0.55, 0.54, 0.06);
    Scene.seatSpots.push({ x: s1[0], y: s1[1], z: s1[2], yaw, mode: 1, label: '桜堤の縁台', occupiedBy: null });
    Scene.seatSpots.push({ x: s2[0], y: s2[1], z: s2[2], yaw, mode: 1, label: '桜堤の縁台', occupiedBy: null });
    F.collider(1.25, 0.58, 0.15);
  }

  function buildRoofedWell(cx, baseY, cz, season = 0) {
    const y = baseY + 1.0;
    addBox(cx, y + 0.08, cz, 2.9, 0.16, 2.9, '#c4b9a4');
    addBox(cx, y + 0.50, cz - 0.65, 1.56, 0.84, 0.26, '#8f897e');
    addBox(cx, y + 0.50, cz + 0.65, 1.56, 0.84, 0.26, '#8f897e');
    addBox(cx - 0.65, y + 0.50, cz, 0.26, 0.84, 1.06, '#827c72');
    addBox(cx + 0.65, y + 0.50, cz, 0.26, 0.84, 1.06, '#827c72');
    addBox(cx, y + 0.70, cz, 1.04, 0.12, 1.04, '#46b2cc', 0.25);
    addBox(cx - 0.90, y + 1.52, cz, 0.18, 2.8, 0.18, '#593722');
    addBox(cx + 0.90, y + 1.52, cz, 0.18, 2.8, 0.18, '#593722');
    addBox(cx, y + 2.48, cz, 2.0, 0.16, 0.16, '#4a2c1a');
    addBox(cx, y + 1.55, cz, 0.06, 1.10, 0.06, '#d4b483');
    addBox(cx, y + 1.08, cz, 0.40, 0.38, 0.40, '#b58454');
    addBox(cx, y + 2.96, cz, 2.45, 0.22, 1.85, season === 3 ? '#edf4fc' : '#3a4f70');
    addBox(cx, y + 3.18, cz, 2.35, 0.22, 1.15, season === 3 ? '#dce8f5' : '#283852');
    E.addSolidBox(cx - 1.35, cx + 1.35, cz - 1.35, cz + 1.35, 0.25);
  }

  function buildHandcart(cx, baseY, cz, yaw = 0, cargo = 'produce') {
    const F = makeFrame(cx, baseY + 1.0, cz, yaw);
    F.box(0, 0.58, 0, 1.30, 0.14, 2.05, '#8c5a34');
    F.box(-0.54, 0.60, 1.38, 0.10, 0.10, 1.15, '#6e4425');
    F.box( 0.54, 0.60, 1.38, 0.10, 0.10, 1.15, '#6e4425');
    F.box(0, 0.60, 1.85, 1.16, 0.10, 0.10, '#6e4425');
    for (const sx of [-0.74, 0.74]) {
      F.box(sx, 0.52, -0.05, 0.12, 1.02, 1.02, '#4a2d1b');
      F.box(sx, 0.52, -0.05, 0.16, 0.32, 0.32, '#8c5a34');
    }
    if (cargo === 'sake') {
      F.box(-0.30, 1.00, -0.2, 0.54, 0.68, 0.54, '#f0e7d4');
      F.box( 0.30, 1.00, -0.2, 0.54, 0.68, 0.54, '#f0e7d4');
      F.box(-0.30, 1.00, -0.2, 0.58, 0.16, 0.58, '#c9382b');
      F.box( 0.30, 1.00, -0.2, 0.58, 0.16, 0.58, '#2f568a');
    } else {
      F.box(0, 0.90, -0.15, 1.10, 0.42, 1.20, '#9e6f42');
      F.box(-0.26, 1.16, -0.15, 0.40, 0.24, 0.40, '#62b856');
      F.box( 0.26, 1.16, -0.15, 0.40, 0.24, 0.40, '#f28c28');
    }
    F.collider(1.0, 1.4, 0.2);
  }

  function buildHydrangea(cx, baseY, cz, colHex = '#72b8f5') {
    if (E.isWaterAt(cx, cz)) return;
    const y = baseY + 1.0;
    addBox(cx, y + 0.36, cz, 1.35, 0.72, 1.35, '#3e803a');
    addBox(cx - 0.30, y + 0.80, cz + 0.22, 0.52, 0.42, 0.52, colHex, 0.12);
    addBox(cx + 0.32, y + 0.76, cz - 0.18, 0.52, 0.42, 0.52, shadeHex(colHex, 1.08), 0.12);
    addBox(cx + 0.05, y + 0.92, cz + 0.05, 0.46, 0.38, 0.46, colHex, 0.12);
  }

  // Adorable Japanese Straw-Hatted Scarecrow (案山子) for Rice Terraces & Vegetable Gardens!
  function buildScarecrow(cx, baseY, cz, yaw = 0) {
    const F = makeFrame(cx, baseY + 1.0, cz, yaw);
    F.box(0, 1.15, 0, 0.12, 2.3, 0.12, '#7d5634');
    F.box(0, 1.56, 0, 1.75, 0.12, 0.12, '#7d5634');
    F.box(0, 1.35, 0, 0.64, 0.82, 0.40, '#446894'); // Indigo country tunic
    F.box(0, 1.24, 0, 0.68, 0.16, 0.44, '#d9543a'); // Red sash
    F.box(0, 1.98, 0, 0.46, 0.46, 0.46, '#f2e8d4'); // Stuffed cloth face
    F.box(-0.10, 2.02, 0.24, 0.08, 0.08, 0.04, '#242024');
    F.box( 0.10, 2.02, 0.24, 0.08, 0.08, 0.04, '#242024');
    F.box(0, 2.26, 0, 1.15, 0.14, 1.15, '#e2c272'); // Sedge hat brim
    F.box(0, 2.40, 0, 0.62, 0.20, 0.62, '#d4b260');
  }

  // Sweet Stone Roadside Jizo Statue (お地蔵さま) with red bib!
  function buildJizoStatue(cx, baseY, cz, yaw = 0) {
    const F = makeFrame(cx, baseY + 1.0, cz, yaw);
    F.box(0, 0.18, 0, 1.05, 0.36, 0.95, '#aba396');
    F.box(0, 0.72, 0, 0.56, 0.74, 0.48, '#bdb6a8');
    F.box(0, 0.88, 0.25, 0.44, 0.28, 0.06, '#d93a2b'); // Red cloth yodarekake bib
    F.box(0, 1.28, 0, 0.44, 0.44, 0.44, '#c4bdb0');
    F.box(0, 1.50, 0, 0.48, 0.14, 0.48, '#d93a2b'); // Red knitted cap
    F.collider(0.55, 0.55, 0.1);
  }

  // White-Plaster Coastal Cape Lighthouse (潮見の白亜灯台)
  function buildLighthouse(cx, baseY, cz, season = 0) {
    if (isMainIsland(cx, cz) && H.MasterMainLighthouse && H.MasterMainLighthouse.build) {
      return H.MasterMainLighthouse.build(cx, baseY, cz, season);
    }
    const F = makeFrame(cx, baseY + 1.0, cz, 0);
    F.box(0, 0.65, 0, 5.2, 1.3, 5.2, '#b5ac9a');
    F.box(0, 3.6, 0, 4.0, 4.8, 4.0, '#f7f2e6');
    F.box(0, 8.0, 0, 3.3, 4.2, 3.3, '#f7f2e6');
    F.box(0, 6.0, 0, 3.8, 0.55, 3.8, '#c9382b'); // Classic vermilion stripe
    F.box(0, 10.35, 0, 4.3, 0.36, 4.3, '#3b4b66'); // Observation gallery deck
    for (const s of [-2.0, 2.0]) {
      F.box(s, 10.9, 0, 0.14, 0.85, 4.0, '#2d3b52');
      F.box(0, 10.9, s, 4.0, 0.85, 0.14, '#2d3b52');
    }
    F.box(0, 11.4, 0, 2.3, 1.85, 2.3, '#fff0a0', 2.6); // Radiant lighthouse beacon!
    F.box(0, 12.6, 0, 2.9, 0.55, 2.9, season === 3 ? '#eef5fc' : '#2a4268');
    F.box(0, 13.15, 0, 1.7, 0.62, 1.7, season === 3 ? '#e2ecf8' : '#2a4268');
    F.box(0, 13.7, 0, 0.32, 0.9, 0.32, '#f4ca4c', 0.6);
    F.box(0, 1.5, 2.05, 1.2, 1.8, 0.14, '#4d301d');
    F.light(0, 11.6, 0, 1.0, 0.84, 0.42, 36, false);
    F.collider(2.7, 2.7, 0.4);
    Scene.enterableBuildings.push({
      name: '潮見の白亜灯台', interiorType: 'shrine', variant: 'lighthouse', twoStory: false,
      seed: 981, cx, cy: baseY + 6, cz, doorX: cx, doorY: baseY + 2, doorZ: cz + 3.4, radius: 5.0,
    });
  }

  // Stepped Climbing Pottery Kiln (陶芸の登り窯)
  function buildPotteryKiln(cx, baseY, cz, yaw = 0, season = 0) {
    const F = makeFrame(cx, baseY + 1.0, cz, yaw);
    for (let k = 0; k < 3; k++) {
      const zOff = -2.6 + k * 2.6;
      const h = 2.0 + k * 0.55;
      F.box(0, h * 0.5, zOff, 3.4, h, 2.3, '#9e5438'); // Fired clay brick chambers
      F.box(0, h + 0.16, zOff, 3.7, 0.32, 2.5, season === 3 ? '#edf4fc' : '#4a3f38');
      F.box(1.74, 0.85, zOff, 0.14, 0.92, 0.85, '#ff8e30', 1.8); // Glowing kiln fire mouth!
    }
    F.box(0, 3.2, 3.6, 1.1, 4.6, 1.1, '#7a422e'); // Kiln brick chimney!
    const chP = F.pt(0, 5.7, 3.6);
    Scene.chimneys.push({ x: chP[0], y: chP[1], z: chP[2] });
    // Wooden drying rack of freshly glazed celadon & indigo ceramic jars
    F.box(-2.8, 0.75, 0, 0.95, 1.5, 4.6, '#7a4d2c');
    for (let pi = -1.6; pi <= 1.6; pi += 0.8) {
      F.box(-2.8, 1.68, pi, 0.46, 0.54, 0.46, pi % 1.6 === 0 ? '#3a8488' : '#2d4d82', 0.12);
    }
    F.light(2.2, 1.4, 0, 1.0, 0.58, 0.22, 16, false);
    F.collider(3.6, 4.4, 0.35);
  }

  // Open Timber Temple Bell Tower (紅葉山の鐘楼)
  function buildBellTower(cx, baseY, cz, yaw = 0, season = 0) {
    const F = makeFrame(cx, baseY + 1.0, cz, yaw);
    F.box(0, 0.45, 0, 5.4, 0.90, 5.4, '#b8ae9c');
    for (const px of [-2.0, 2.0]) for (const pz of [-2.0, 2.0]) {
      F.box(px, 2.6, pz, 0.36, 3.8, 0.36, '#593722');
    }
    F.box(0, 4.2, 0, 4.4, 0.26, 0.26, '#593722');
    // Hanging green-bronze Bonsho Temple Bell (梵鐘)
    F.box(0, 3.55, 0, 0.20, 1.1, 0.20, '#3a4a44');
    F.box(0, 2.55, 0, 1.45, 1.65, 1.45, '#3b665c', 0.10);
    F.box(0, 1.80, 0, 1.62, 0.28, 1.62, '#4d7c70', 0.12);
    F.box(0, 2.15, 1.25, 0.22, 0.22, 2.4, '#8c5a34'); // Wooden striking beam (撞木)
    buildRoof(F, 4.55, 3.2, 3.2, 4, ROOF_PALETTES[1], season, { form: 'irimoya' });
    F.light(0, 3.6, 0, 1.0, 0.80, 0.42, 18, true);
    F.collider(2.9, 2.9, 0.35);
  }

  // Hilltop Windmill Tower (星見ヶ丘の大風車 — animated sails in creatures.js!)
  function buildWindmillTower(cx, baseY, cz, yaw = 0, season = 0) {
    const F = makeFrame(cx, baseY + 1.0, cz, yaw);
    F.box(0, 0.55, 0, 5.6, 1.1, 5.6, '#b0a694');
    F.box(0, 3.6, 0, 4.4, 5.2, 4.4, '#f4ecdb');
    for (const px of [-2.15, 2.15]) for (const pz of [-2.15, 2.15]) F.box(px, 3.6, pz, 0.28, 5.2, 0.28, '#593722');
    F.box(0, 6.8, 0, 3.7, 2.4, 3.7, '#f4ecdb');
    F.box(0, 1.65, 2.24, 1.25, 1.9, 0.14, '#ffda7a', 1.4);
    F.box(0, 4.2, 2.24, 1.1, 1.1, 0.14, '#ffda7a', 1.2);
    buildRoof(F, 8.05, 2.6, 2.6, 4, ROOF_PALETTES[0], season, { form: 'hogyo' });
    F.box(0, 6.75, 2.85, 0.54, 0.54, 2.30, '#593722'); // Sturdy protruding cedar wind-shaft
    const hub = F.pt(0, 6.75, 3.95);
    Scene.windmills.push({ x: hub[0], y: hub[1], z: hub[2], yaw, scale: 0.92 });
    F.light(0, 4.5, 2.8, 1.0, 0.80, 0.42, 20, true);
    F.collider(3.0, 3.0, 0.4);
  }

  // =========================================================================
  // FANTASTICAL MYTHICAL LANDMARKS (神木の霊桜・浮遊霊石・光の蓮華・月見の光輪!)
  // =========================================================================
  function buildSpiritSakuraTree(cx, baseY, cz, season = 0) {
    Scene.treePlots.push({ x: cx, z: cz, r: 5 });
    if (!E.isSolidDryGround(cx, cz, 2.2)) return;
    const y0 = baseY + 1.0;
    const isWin = season === 3;
    const isAut = season === 2;
    // Wide mossy stone sanctuary ring & gnarled sunlit roots
    addBox(cx, y0 + 0.22, cz, 5.4, 0.44, 5.4, '#c4b8a2');
    addBox(cx, y0 + 0.48, cz, 4.4, 0.22, 4.4, '#6cc24e');
    for (const [rx, rz, yaw] of [[-1.7, 0, 0.2], [1.7, 0, -0.2], [0, -1.7, 0.1], [0, 1.7, -0.1]]) {
      addBox(cx + rx, y0 + 0.95, cz + rz, 1.25, 1.15, 1.25, '#6b4328', 0, yaw);
    }
    // Towering sculpted sacred trunk
    addBox(cx, y0 + 4.4, cz, 2.35, 8.2, 2.35, '#59351e');
    addBox(cx + 0.25, y0 + 7.2, cz - 0.15, 1.75, 4.0, 1.75, '#694025');
    // Sacred Golden Braided Shimenawa Rope (注連縄) & Glowing White Paper Shide (紙垂)!
    addBox(cx, y0 + 3.25, cz, 2.85, 0.48, 2.85, '#e8c454', 0.32);
    for (const [sx, sz] of [[-1.0, 1.48], [0, 1.48], [1.0, 1.48], [0, -1.48], [-1.48, 0], [1.48, 0]]) {
      addBox(cx + sx, y0 + 2.65, cz + sz, 0.24, 0.82, 0.10, '#fffcf2', 0.85);
    }
    // Sweeping Luminous Multi-Tiered Spirit Blossom Canopy (Glowing Pale Sakura + Iridescent Cyan/Lavender Mist!)
    const mainHex = isWin ? '#dff4ff' : (isAut ? '#ff9468' : '#ffb8dc');
    const glowHex = isWin ? '#9eeeff' : (isAut ? '#ffd468' : '#ffe3f5');
    const spiritHex = isWin ? '#c4b8ff' : '#9ff5ff';
    const boughs = [
      [0, 10.6, 0, 8.2, 3.6, 8.2, mainHex, 0.35],
      [-3.8, 9.4, 2.2, 5.4, 2.8, 5.2, glowHex, 0.55],
      [ 3.8, 9.8, -1.8, 5.6, 2.9, 5.2, mainHex, 0.40],
      [ 2.6, 9.0,  3.4, 4.8, 2.5, 4.8, glowHex, 0.52],
      [-2.8, 9.6, -3.2, 5.0, 2.6, 5.0, mainHex, 0.38],
      [0, 12.8, 0, 5.4, 2.6, 5.4, glowHex, 0.65],
      [0, 14.3, 0, 2.8, 1.6, 2.8, spiritHex, 1.25], // Luminous ethereal crown glow!
    ];
    for (const [bx, by, bz, sx, sy, sz, col, em] of boughs) {
      addBox(cx + bx, y0 + by, cz + bz, sx, sy, sz, col, em);
    }
    // Hanging glowing spirit blossom vines & crystal lanterns beneath the canopy!
    for (let i = 0; i < 8; i++) {
      const a = i * (Math.PI * 0.25) + 0.3;
      const rad = 3.8 + (i % 2) * 1.1;
      const vx = cx + Math.cos(a) * rad, vz = cz + Math.sin(a) * rad;
      addBox(vx, y0 + 7.2, vz, 0.22, 2.4, 0.22, glowHex, 0.72);
      addBox(vx, y0 + 5.8, vz, 0.44, 0.56, 0.44, i % 2 === 0 ? '#ffe896' : '#96f6ff', 2.2);
    }
    Scene.staticLights.push({ x: cx, y: y0 + 8.0, z: cz, r: 1.0, g: 0.78, b: 0.94, rad: 34, nightOnly: false });
    Scene.spiritTrees.push({ x: cx, y: y0 + 9.0, z: cz, rad: 5.5 });
    E.addSolidBox(cx - 2.6, cx + 2.6, cz - 2.6, cz + 2.6, 0.35);
  }

  // Mossy Ancient Rune Pedestal crowned by a Levitating Rotating Spirit Crystal (浮遊霊石)
  function buildCrystalShrine(cx, baseY, cz, colHex = '#68f2ff') {
    if (!E.isSolidDryGround(cx, cz, 1.2)) return;
    const y0 = baseY + 1.0;
    addBox(cx, y0 + 0.26, cz, 3.2, 0.52, 3.2, '#b8ae9c');
    addBox(cx, y0 + 0.64, cz, 2.2, 0.34, 2.2, '#9e9585');
    addBox(cx, y0 + 0.85, cz, 1.55, 0.10, 1.55, colHex, 1.6); // Glowing rune disc
    for (const [px, pz] of [[-1.3, -1.3], [1.3, -1.3], [-1.3, 1.3], [1.3, 1.3]]) {
      addBox(cx + px, y0 + 1.05, cz + pz, 0.34, 1.55, 0.34, '#a69d8d');
      addBox(cx + px, y0 + 1.92, cz + pz, 0.26, 0.28, 0.26, colHex, 1.8);
    }
    Scene.floatingCrystals.push({ x: cx, y: y0 + 3.4, z: cz, col: hexToRgb(colHex), scale: 1.0, phase: cx * 0.3 + cz * 0.2 });
    const rgb = hexToRgb(colHex);
    Scene.staticLights.push({ x: cx, y: y0 + 3.6, z: cz, r: rgb[0], g: rgb[1], b: rgb[2], rad: 22, nightOnly: false });
    E.addSolidBox(cx - 1.65, cx + 1.65, cz - 1.65, cz + 1.65, 0.25);
  }

  // Giant Floating Luminous Crystal Lotus Blossom on Water (幻想の光の蓮華)
  function buildGiantLotus(cx, y, cz, scale = 1.0, colHex = '#ffaad8') {
    // Broad emerald lily pads
    addBox(cx, y + 0.04, cz, 2.8 * scale, 0.09, 2.8 * scale, '#3f9c56');
    addBox(cx, y + 0.06, cz, 2.2 * scale, 0.09, 2.2 * scale, '#54b868', 0, Math.PI * 0.25);
    // 8 outer sculpted luminous lotus petals + 4 inner upright petals + golden pearl core!
    for (let i = 0; i < 8; i++) {
      const a = i * (Math.PI * 0.25);
      const px = cx + Math.cos(a) * 0.82 * scale, pz = cz + Math.sin(a) * 0.82 * scale;
      addBox(px, y + 0.36 * scale, pz, 0.56 * scale, 0.26 * scale, 0.96 * scale, colHex, 0.95, -a + Math.PI * 0.5, -0.35);
    }
    for (let i = 0; i < 4; i++) {
      const a = i * (Math.PI * 0.5) + 0.4;
      const px = cx + Math.cos(a) * 0.38 * scale, pz = cz + Math.sin(a) * 0.38 * scale;
      addBox(px, y + 0.62 * scale, pz, 0.42 * scale, 0.48 * scale, 0.52 * scale, '#fff2fa', 1.45, -a + Math.PI * 0.5, -0.22);
    }
    addBox(cx, y + 0.68 * scale, cz, 0.44 * scale, 0.44 * scale, 0.44 * scale, '#fff098', 2.4);
  }

  // Luminous Golden Moon Ring Arch (月見の光輪) over Moonlit Bamboo Pond!
  function buildMoonRingArch(cx, baseY, cz, yaw = 0) {
    const F = makeFrame(cx, baseY + 1.0, cz, yaw);
    const R = 3.2;
    const SEGS = 18;
    for (let i = 0; i < SEGS; i++) {
      const a = (i / SEGS) * Math.PI * 2;
      F.box(Math.cos(a) * R, 3.4 + Math.sin(a) * R, 0, 0.38, 0.88, 0.38, '#fff0b2', 1.85, 0, 0, a);
    }
    F.light(0, 3.4, 0, 1.0, 0.88, 0.58, 22, false);
  }

  // Two-Tier Vermilion Festival Taiko Drum Tower (東岸・祭り櫓) draped in Kohaku cloth & glowing lanterns!
  function buildFestivalYagura(cx, baseY, cz, season = 0) {
    if (isMainIsland(cx, cz) && H.MasterMainFestivalYagura && H.MasterMainFestivalYagura.build) return H.MasterMainFestivalYagura.build(cx, baseY, cz, season);
    const F = makeFrame(cx, baseY + 1.0, cz, 0);
    // Stone square plaza plinth
    F.box(0, 0.32, 0, 7.6, 0.64, 7.6, '#c8bea8');
    // 4 heavy vermilion corner posts rising to upper stage & roof
    for (const px of [-2.4, 2.4]) for (const pz of [-2.4, 2.4]) {
      F.box(px, 4.4, pz, 0.42, 7.8, 0.42, '#c9382b');
    }
    // Lower timber cross-bracing & red-and-white kohaku festival bunting (紅白幕)
    F.box(0, 3.9, 0, 5.8, 0.38, 5.8, '#8c5a34');
    for (let si = -2; si <= 2; si++) {
      const col = Math.abs(si) % 2 === 0 ? '#e03b2d' : '#faf6ec';
      F.box(si * 1.08, 3.15,  2.88, 1.06, 1.25, 0.12, col, 0.08);
      F.box(si * 1.08, 3.15, -2.88, 1.06, 1.25, 0.12, col, 0.08);
      F.box( 2.88, 3.15, si * 1.08, 0.12, 1.25, 1.06, col, 0.08);
      F.box(-2.88, 3.15, si * 1.08, 0.12, 1.25, 1.06, col, 0.08);
    }
    // Upper stage railings
    for (const s of [-2.75, 2.75]) {
      F.box(0, 4.65, s, 5.6, 0.22, 0.18, '#d93a2b');
      F.box(s, 4.65, 0, 0.18, 0.22, 5.6, '#d93a2b');
    }
    // Giant Taiko Festival Drum on wooden stand atop the Yagura stage!
    F.box(0, 4.42, 0, 1.5, 0.52, 1.2, '#593722');
    F.box(0, 5.35, 0, 1.45, 1.45, 1.65, '#8a4c28');
    F.box(0, 5.35,  0.86, 1.28, 1.28, 0.10, '#f5ecd4', 0.12);
    F.box(0, 5.35, -0.86, 1.28, 1.28, 0.10, '#f5ecd4', 0.12);
    F.box(0, 5.35,  0.93, 0.44, 0.44, 0.04, '#c9382b');
    // Glowing festival paper chochin lanterns strung around all 4 eaves!
    for (let li = -2.2; li <= 2.21; li += 1.1) {
      const lCol = Math.round(li * 10) % 2 === 0 ? '#ff6454' : '#ffe88a';
      F.box(li, 7.35,  3.15, 0.44, 0.58, 0.44, lCol, -2.4);
      F.box(li, 7.35, -3.15, 0.44, 0.58, 0.44, lCol, -2.4);
      F.box( 3.15, 7.35, li, 0.44, 0.58, 0.44, lCol, -2.4);
      F.box(-3.15, 7.35, li, 0.44, 0.58, 0.44, lCol, -2.4);
    }
    buildRoof(F, 8.05, 3.8, 3.8, 4, ROOF_PALETTES[0], season, { form: 'irimoya' });
    F.light(0, 6.4, 0, 1.0, 0.72, 0.34, 34, false);
    F.collider(3.6, 3.6, 0.35);
    Scene.enterableBuildings.push({
      name: '東岸の祭り太鼓櫓', interiorType: 'shrine', variant: 'yagura', twoStory: false,
      seed: 808, cx, cy: baseY + 5, cz, doorX: cx, doorY: baseY + 2, doorZ: cz + 4.4, radius: 5.5,
    });
  }

  // Fantastical Starlight Celestial Observatory Dome (北東高台・天空の天文台)
  function buildObservatoryDome(cx, baseY, cz, yaw = 0, season = 0) {
    if (isMainIsland(cx, cz) && H.MasterMainObservatory && H.MasterMainObservatory.build) {
      return H.MasterMainObservatory.build(cx, baseY, cz, yaw, season);
    }
    const F = makeFrame(cx, baseY + 1.0, cz, yaw);
    // Wide circular/octagonal carved stone base
    F.box(0, 0.55, 0, 8.6, 1.1, 8.6, '#b8b0a0');
    F.box(0, 0.55, 0, 8.2, 1.1, 8.2, '#c6beae', 0, Math.PI * 0.25);
    // White-plaster & deep-indigo observatory drum tower
    F.box(0, 3.9, 0, 6.6, 5.8, 6.6, '#f4efe2');
    F.box(0, 3.9, 0, 6.4, 5.8, 6.4, '#efe9d8', 0, Math.PI * 0.25);
    // Brass equatorial band & glowing sapphire starlight windows
    F.box(0, 6.55, 0, 7.2, 0.44, 7.2, '#e6b848', 0.35);
    F.box(0, 6.55, 0, 7.0, 0.44, 7.0, '#e6b848', 0.35, Math.PI * 0.25);
    for (const [wx, wz, wyaw] of [[0, 3.36, 0], [0, -3.36, 0], [3.36, 0, Math.PI * 0.5], [-3.36, 0, Math.PI * 0.5]]) {
      F.box(wx, 4.1, wz, 1.35, 2.2, 0.16, '#82e6ff', 1.85, wyaw);
      F.box(wx, 4.1, wz, 1.52, 0.14, 0.22, '#415578', 0, wyaw);
    }
    // Arched bronze-framed entrance
    F.box(0, 1.75, 3.38, 1.65, 2.3, 0.20, '#3b2416');
    F.box(0, 1.75, 3.44, 1.15, 1.9, 0.14, '#ffe088', 1.5);
    // Stepped Celadon & Starlight Copper Astronomical Dome!
    const domeCol = season === 3 ? '#e4effa' : '#247d7a';
    const domeCol2 = season === 3 ? '#d4e4f5' : '#1b5f63';
    F.box(0, 7.65, 0, 6.2, 1.75, 6.2, domeCol);
    F.box(0, 7.65, 0, 6.0, 1.75, 6.0, domeCol2, 0, Math.PI * 0.25);
    F.box(0, 9.05, 0, 4.7, 1.35, 4.7, domeCol);
    F.box(0, 9.05, 0, 4.5, 1.35, 4.5, domeCol2, 0, Math.PI * 0.25);
    F.box(0, 10.1, 0, 2.8, 0.95, 2.8, '#e6be4c', 0.55);
    // Golden protruding brass refractor telescope peeking from the dome slit!
    F.box(0, 8.6, 2.8, 0.96, 0.96, 4.2, '#f0c648', 0.45, 0, -0.45);
    F.box(0, 9.55, 4.6, 1.18, 1.18, 0.42, '#96f4ff', 1.85, 0, -0.45);
    // Glowing star finial atop dome
    F.box(0, 11.4, 0, 0.32, 2.0, 0.32, '#f2ca50', 0.65);
    F.box(0, 12.6, 0, 1.15, 1.15, 1.15, '#96f6ff', 2.4, Math.PI * 0.25, Math.PI * 0.25);
    const orbP = F.pt(0, 14.5, 0);
    Scene.skyOrbs.push({ x: orbP[0], y: orbP[1], z: orbP[2], rad: 4.0 });
    F.light(0, 9.5, 2.2, 0.72, 0.92, 1.0, 32, false);
    F.collider(4.2, 4.2, 0.45);
    Scene.enterableBuildings.push({
      name: '天空の星見天文台', interiorType: 'shrine', variant: 'observatory', twoStory: true,
      seed: 1212, cx, cy: baseY + 6, cz, doorX: cx, doorY: baseY + 2, doorZ: cz + 4.8, radius: 6.2,
    });
  }

  // Grand Seaside Shoin-Zukuri Noble Palace Villa (南西岬・海見の離宮)
  function buildPalaceVilla(cx, baseY, cz, yaw = 0, season = 0) {
    if (isMainIsland(cx, cz) && H.MasterMainPalace && H.MasterMainPalace.build) {
      return H.MasterMainPalace.build(cx, baseY, cz, yaw, season);
    }
    const F = makeFrame(cx, baseY + 1.0, cz, yaw);
    // Elevated stone foundation & wide perimeter engawa veranda
    F.box(0, 0.42, 0, 13.4, 0.84, 9.2, '#c2b69e');
    F.box(0, 0.98, 0, 13.8, 0.28, 9.6, '#ba8752');
    // Main Shoin plaster & shoji wing + flanking garden tea wing
    F.box(0, 2.75, -0.5, 11.2, 3.3, 6.4, '#f7f1e3');
    for (let px = -5.4; px <= 5.41; px += 2.7) {
      F.box(px, 2.75, 2.75, 0.28, 3.3, 0.28, '#4e2f1d');
      F.box(px, 2.75, 4.55, 0.24, 3.3, 0.24, '#b8382a'); // Vermilion veranda pillars
    }
    // Wide warm glowing shoji sliding screens facing the sea garden
    for (const sx of [-3.6, 0, 3.6]) {
      buildShoji(F, sx, 2.55, 2.72, 2.35, 2.45, 0.14);
    }
    // Red-carpeted tea viewing dais along the front engawa
    F.box(-2.8, 1.18, 3.7, 3.6, 0.16, 1.5, '#c9382b');
    F.box( 2.8, 1.18, 3.7, 3.6, 0.16, 1.5, '#c9382b');
    const s1 = F.pt(-2.8, 1.26, 3.7), s2 = F.pt(2.8, 1.26, 3.7);
    Scene.seatSpots.push(
      { x: s1[0], y: s1[1], z: s1[2], yaw, mode: 1, col: '#b04868', hat: 0, label: '離宮の海見縁側', occupiedBy: null },
      { x: s2[0], y: s2[1], z: s2[2], yaw, mode: 1, col: '#2d688a', hat: 0, label: '離宮の海見縁側', occupiedBy: null }
    );
    // Sweeping lower eaves & graceful second-floor Moon-Viewing Pavilion (月見楼)
    buildRoof(F, 4.45, 7.2, 5.0, 4, ROOF_PALETTES[1], season, { form: 'irimoya' });
    F.box(0, 6.75, -0.4, 6.4, 2.6, 4.6, '#f7f1e3');
    F.box(0, 6.75,  1.95, 4.4, 1.65, 0.14, '#ffe89c', 1.55);
    for (const px of [-3.1, 3.1]) F.box(px, 6.75, 2.0, 0.26, 2.6, 0.26, '#4e2f1d');
    buildRoof(F, 8.15, 4.4, 3.4, 4, ROOF_PALETTES[1], season, { form: 'irimoya' });
    F.light(0, 4.2, 4.6, 1.0, 0.80, 0.42, 28, false);
    F.collider(6.8, 4.8, 0.45);
    const doorP = F.pt(0, 1.4, 5.4);
    Scene.enterableBuildings.push({
      name: '海見の離宮・潮風御殿', interiorType: 'ryokan', variant: 'palace', twoStory: true,
      norenHex: '#247d7a', seed: 1010, cx, cy: baseY + 4.5, cz, doorX: doorP[0], doorY: doorP[1], doorZ: doorP[2], radius: 8.5,
    });
  }

  // Shimmering Glass Furin Wind-Chime Archway (西海岸・夕陽の風鈴回廊)
  function buildWindChimeArch(cx, baseY, cz, yaw = 0, season = 0) {
    const F = makeFrame(cx, baseY + 1.0, cz, yaw);
    for (const side of [-2.4, 2.4]) {
      F.box(side, 2.1, 0, 0.24, 4.2, 0.24, '#7a4f2e');
      F.box(side, 0.25, 0, 0.56, 0.50, 0.56, '#b8ae9c');
    }
    F.box(0, 4.12, 0, 5.4, 0.24, 0.34, '#8c5a34');
    F.box(0, 4.34, 0, 5.7, 0.16, 0.72, season === 3 ? '#e8f2fc' : '#2e5d6b');
    const glassCols = ['#8ee8ff', '#ffb8da', '#a6ffd8', '#ffe484', '#c8b2ff'];
    const stripCols = ['#ff7a8a', '#70d6ff', '#fff0a8', '#b8f2b6', '#e0b8ff'];
    for (let i = -3; i <= 3; i++) {
      const gx = i * 0.64;
      F.box(gx, 3.72, 0, 0.04, 0.52, 0.04, '#e8e0cf');
      F.box(gx, 3.36, 0, 0.28, 0.26, 0.28, glassCols[(i + 6) % glassCols.length], 1.15);
      F.box(gx, 2.86, 0, 0.05, 0.62, 0.16, stripCols[(i + 6) % stripCols.length], 0.45, 0, 0, 0.12 * (i % 2 ? 1 : -1));
    }
    F.light(0, 3.6, 0, 1.0, 0.84, 0.64, 14, true);
  }

  // =========================================================================
  // WIND-CHIME CANAL POST TOWN (風鈴が並ぶ水路の宿場町 — IMG_0936 DIORAMA CRAFT!)
  // =========================================================================
  const FURIN_GLASS_COLS = ['#82e6ff', '#ffaad8', '#9cf7c8', '#ffe888', '#c8a8ff', '#a8d8ff', '#ffc4a0'];
  const FURIN_STRIP_COLS = ['#ff85b3', '#9cf2a8', '#fff29c', '#9ee2ff', '#d6b2ff', '#ffb088', '#ffffff'];

  // Terracotta Potted Morning Glories (朝顔の鉢植え — Cobalt-Blue & Royal-Purple Blooms with White Cross Centers!)
  function buildMorningGloryPot(cx, baseY, cz, variant = 0) {
    if (E.isWaterAt(cx, cz)) return;
    const y = baseY + 1.0;
    // Tapered terracotta clay pot with rim
    addBox(cx, y + 0.22, cz, 0.56, 0.44, 0.56, '#b85c38');
    addBox(cx, y + 0.46, cz, 0.64, 0.12, 0.64, '#cc6b44');
    addBox(cx, y + 0.50, cz, 0.48, 0.06, 0.48, '#543c2c');
    // Lush dark-emerald vine mound & little bamboo stake
    addBox(cx, y + 0.76, cz, 0.72, 0.46, 0.72, '#3a863e');
    addBox(cx + 0.12, y + 1.02, cz - 0.08, 0.50, 0.36, 0.50, '#4ca04c');
    addBox(cx - 0.14, y + 0.96, cz + 0.12, 0.42, 0.32, 0.42, '#2f7234');
    // Vivid cobalt-blue & royal-purple morning glory blossoms with crisp white cross star centers!
    const blooms = [
      [ 0.24, 1.06,  0.22, variant % 2 === 0 ? '#3b6be8' : '#8a4be0'],
      [-0.22, 0.96,  0.24, variant % 2 === 0 ? '#8a4be0' : '#3b6be8'],
      [ 0.06, 1.24, -0.14, '#5684f5'],
      [-0.18, 1.18, -0.16, '#a060f0'],
    ];
    for (const [bx, by, bz, col] of blooms) {
      addBox(cx + bx, y + by, cz + bz, 0.28, 0.24, 0.28, col, 0.16);
      addBox(cx + bx, y + by + 0.03, cz + bz + 0.06, 0.10, 0.10, 0.20, '#ffffff', 0.35);
      addBox(cx + bx, y + by + 0.03, cz + bz + 0.06, 0.20, 0.10, 0.10, '#ffffff', 0.35);
    }
  }

  // Warm Cedar Wooden Street Bench (木製ベンチ — registers walkable seatSpot for canal town strollers!)
  function buildWoodenBench(cx, baseY, cz, yaw = 0, hasCushion = false) {
    if (E.isWaterAt(cx, cz)) return;
    const F = makeFrame(cx, baseY + 1.0, cz, yaw);
    for (const sx of [-0.92, 0.92]) {
      F.box(sx, 0.24, 0, 0.16, 0.48, 0.72, '#694022');
    }
    F.box(0, 0.52, -0.16, 2.25, 0.11, 0.30, '#c88c4e');
    F.box(0, 0.52,  0.18, 2.25, 0.11, 0.30, '#be8245');
    if (hasCushion) {
      F.box(0, 0.62, 0.0, 1.92, 0.10, 0.58, '#c9382b', 0.06);
    }
    const p1 = F.pt(-0.54, 0.58, 0.02), p2 = F.pt(0.54, 0.58, 0.02);
    Scene.seatSpots.push(
      { x: p1[0], y: p1[1], z: p1[2], yaw, mode: 1, label: '風鈴水路のベンチ', occupiedBy: null },
      { x: p2[0], y: p2[1], z: p2[2], yaw, mode: 1, label: '風鈴水路のベンチ', occupiedBy: null }
    );
    F.collider(1.12, 0.42, 0.08);
  }

  // Traditional Walnut-Frame Street Pedestal Andon Lantern (木枠の行灯 — IMG_0936!)
  function buildAndonLantern(cx, baseY, cz, registerLight = true) {
    if (E.isWaterAt(cx, cz)) return;
    const y = baseY + 1.0;
    addBox(cx, y + 0.14, cz, 0.72, 0.28, 0.72, '#9e978b');
    addBox(cx, y + 1.08, cz, 0.24, 1.65, 0.24, '#5a3820');
    addBox(cx, y + 1.94, cz, 0.76, 0.12, 0.76, '#6e4527');
    addBox(cx, y + 2.38, cz, 0.58, 0.78, 0.58, '#f3deb2', -2.4); // Warm glowing washi paper firebox
    for (const dx of [-0.29, 0.29]) for (const dz of [-0.29, 0.29]) {
      addBox(cx + dx, y + 2.38, cz + dz, 0.09, 0.80, 0.09, '#4c2f1b');
    }
    addBox(cx, y + 2.86, cz, 0.94, 0.14, 0.94, '#5a3820');
    addBox(cx, y + 2.98, cz, 0.58, 0.12, 0.58, '#462b18');
    Scene.staticLights.push({ x: cx, y: y + 2.4, z: cz, r: 1.0, g: 0.74, b: 0.36,
      rad: registerLight ? 12 : 5.8, gain: registerLight ? 0.65 : 0.34 });
    E.addSolidBox(cx - 0.36, cx + 0.36, cz - 0.36, cz + 0.36, 0.08);
  }

  // Waterside Japanese Weeping Willow (しだれ柳 — Organic Multi-Lobed Crown & Layered Cascading Fronds; Snow-Silver in Winter!)
  function buildWeepingWillow(cx, baseY, cz, seed = 1, season = 0) {
    Scene.treePlots.push({ x: cx, z: cz, r: 3.5 });
    const rng = seededRng(seed * 419 + 19);
    const y0 = baseY + 1.0;
    const F = makeFrame(cx, y0, cz, rng() * Math.PI * 2);
    const isWin = season === 3;
    const cols = isWin
      ? ['#b8cddc', '#d8e6f2', '#ecf4fa', '#f7fbff']
      : (season === 2 ? ['#b8a638', '#d4c048', '#e6d464', '#f2e284'] : ['#3d7d2c', '#58a836', '#78c444', '#96d854']);
    // Curved gnarled trunk & spreading upper boughs
    F.box(0, 1.25, 0, 0.58, 2.5, 0.58, '#5a3a22', 0, 0, 0, 0.08);
    F.box(0.20, 2.95, 0.08, 0.44, 1.5, 0.44, '#694428', 0, 0, 0, -0.06);
    treeBranch(F, [0.20, 3.4, 0.08], [-0.95, 4.4, 0.65], 0.24, '#694428');
    treeBranch(F, [0.20, 3.4, 0.08], [1.05, 4.5, -0.55], 0.24, '#694428');
    // Organic rounded multi-lobed voxel crown (grid units, cube = 0.52)
    const lobes = [
      [0.2, 0.0, 0.0, 3.6, 2.4, 3.6],
      [-1.8, -0.7, 1.3, 2.5, 2.0, 2.5],
      [2.0, -0.5, -1.1, 2.5, 2.0, 2.5],
      [0.0, 1.4, 0.2, 2.3, 1.7, 2.3],
    ];
    buildVoxelCrown(F, lobes, 0.52, 4.75, cols, seed, isWin);
    // Soft stepped cascading leaf clusters around the canopy rim
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2 + rng() * 0.25;
      const r = 1.45 + (i % 3) * 0.28;
      const vx = 0.1 + Math.cos(a) * r, vz = Math.sin(a) * r;
      const drop = 1.4 + rng() * 1.4;
      for (let s = 0; s < 3; s++) {
        const w = 0.48 - s * 0.10;
        F.detail(vx * (1 + s * 0.03), 4.15 - s * (drop * 0.34), vz * (1 + s * 0.03), w, 0.44, w, cols[Math.min(3, s + 1)]);
      }
    }
    E.addSolidBox(cx - 0.52, cx + 0.52, cz - 0.52, cz + 0.52, 0.18);
  }

  // Bespoke 2-Story Canal-Facing Furin Machiya Townhouse (IMG_0936.jpeg — Shaved Ice Shop, Teahouse, Furin Workshop & Inn!)
  function buildFurinMachiya(cx, baseY, cz, yaw, season, opts = {}) {
    const F = makeFrame(cx, baseY + 1.0, cz, yaw);
    const shopType = opts.shopType || 'inn'; // 'shavedIce' | 'teahouse' | 'furinShop' | 'craftShop' | 'inn'
    const name = opts.name || '風鈴通りの町屋';
    const roofId = opts.roofId || 'indigo';
    const pal = ROOF_PALETTES.find(p => p.id === roofId) || ROOF_PALETTES[0];
    const norenHex = opts.norenHex || '#355588';
    const seed = opts.seed || Math.round(cx * 31 + cz * 17);
    const W = 7.4, D = 5.6; // Distinct individual townhouse silhouette with crisp traditional eaves & alleys!
    const hOff = opts.heightOff || 0;

    // 1) Deep Stone-Wall Foundation Plinth & dark walnut corner pillars
    buildStoneFoundation(F, W * 0.5 - 0.22, D * 0.5 - 0.30, 0.44, '#4c301c');
    const h1 = 3.2, h2 = 2.8 + hOff;
    // Main white plaster walls (recessed slightly on open shopfront side)
    F.box(0, 0.44 + h1 * 0.5, -0.35, W - 0.2, h1, D - 0.9, '#f6efe0');
    F.box(0, 0.44 + h1 + h2 * 0.5, -0.10, W - 0.1, h2, D - 0.3, '#f7f1e3');

    // Structural dark-walnut timber posts & horizontal tie beams
    for (const px of [-W * 0.48, -W * 0.16, W * 0.16, W * 0.48]) {
      F.box(px, 0.44 + h1 * 0.5, D * 0.48, 0.24, h1, 0.24, '#4c301c');
      F.box(px, 0.44 + h1 + h2 * 0.5, D * 0.46, 0.22, h2, 0.22, '#4c301c');
      F.box(px, 0.44 + (h1 + h2) * 0.5, -D * 0.48, 0.22, h1 + h2, 0.22, '#4c301c');
    }
    F.box(0, 0.44 + h1, D * 0.47, W + 0.1, 0.22, 0.26, '#4c301c');
    F.box(0, 0.44 + h1 + h2, D * 0.47, W + 0.1, 0.22, 0.26, '#4c301c');

    // 2) Ground-Floor Storefront — Shaved-Ice Shop, Teahouse, Furin Studio, Craft Shop, or Lattice Machiya!
    const isOpenShop = shopType !== 'inn';
    if (isOpenShop) {
      // Cozy illuminated interior backdrop behind open counter (generous standing nook for shopkeeper!)
      F.box(0, 1.95, 0.82, W - 0.8, 2.75, 0.16, '#ffe498', 1.15);
      // Right-hand side traditional vertical wooden lattice panel (連子格子)
      F.box(2.22, 1.95, D * 0.42, 2.0, 2.75, 0.18, '#5a3820');
      for (let gi = -0.80; gi <= 0.81; gi += 0.32) {
        F.box(2.22 + gi, 1.95, D * 0.47, 0.10, 2.65, 0.10, '#6e4527');
      }
      // Left/Center Open Street-Facing Cedar Counter!
      F.box(-1.18, 0.96, D * 0.42, 3.9, 1.08, 0.92, '#c08448');
      F.box(-1.18, 1.54, D * 0.45, 4.1, 0.12, 1.06, '#d9a060');
      for (let pi = -2.8; pi <= 0.41; pi += 0.64) {
        F.box(pi, 0.96, D * 0.49, 0.08, 1.04, 0.08, '#7a4d28');
      }

      if (shopType === 'shavedIce') {
        // THREE SCULPTED COLORFUL SHAVED-ICE BOWLS (山盛りかき氷 — IMG_0936.jpeg!)
        const bowls = [
          [-2.30, '#ff5c8a', '#ffe8f0', 0.48], // Ichigo Strawberry + Condensed Milk peak!
          [-1.30, '#58c246', '#e6f5d8', 0.46], // Uji Matcha Green!
          [-0.30, '#54d4ff', '#eefaff', 0.56], // Tall Blue-Hawaii + Cherry Snow Peak!
        ];
        for (const [bx, syrup, snow, bh] of bowls) {
          F.box(bx, 1.66, D * 0.48, 0.38, 0.14, 0.38, '#d2f0fa', 0.35);
          F.box(bx, 1.84, D * 0.48, 0.44, bh * 0.65, 0.44, syrup, 0.25);
          F.box(bx, 1.84 + bh * 0.42, D * 0.48, 0.28, bh * 0.42, 0.28, snow, 0.30);
          F.box(bx + 0.06, 1.84 + bh * 0.62, D * 0.48, 0.10, 0.10, 0.10, '#ff3a54', 0.35);
        }
        // Classic Hanging White & Red 「氷」 Shaved-Ice Banner on the corner post!
        F.box(-3.28, 2.45, D * 0.58, 0.72, 1.02, 0.08, '#faf8f2', 0.25);
        F.box(-3.28, 2.74, D * 0.61, 0.70, 0.16, 0.04, '#2a68b8');
        F.box(-3.28, 2.38, D * 0.61, 0.38, 0.42, 0.04, '#d9322c');
      } else if (shopType === 'teahouse') {
        for (const [dx, col] of [[-2.2, '#ff98b8'], [-1.6, '#faf6e8'], [-1.0, '#78c456']]) {
          F.box(dx, 1.66, D * 0.46, 0.44, 0.08, 0.38, '#59361e');
          F.box(dx, 1.78, D * 0.46, 0.18, 0.18, 0.18, col, 0.18);
        }
        F.box(-0.20, 1.72, D * 0.46, 0.42, 0.24, 0.42, '#2f5e42');
        F.box(-0.20, 1.82, D * 0.46, 0.30, 0.06, 0.30, '#7ad04e', 0.20);
      } else if (shopType === 'furinShop') {
        for (let fi = 0; fi < 5; fi++) {
          const fx = -2.55 + fi * 0.68;
          F.box(fx, 1.98, D * 0.46, 0.06, 0.72, 0.06, '#7a5230');
          F.box(fx, 2.28, D * 0.46, 0.28, 0.28, 0.28, FURIN_GLASS_COLS[fi % FURIN_GLASS_COLS.length], 1.15);
          F.box(fx, 1.82, D * 0.46, 0.08, 0.36, 0.14, FURIN_STRIP_COLS[fi % FURIN_STRIP_COLS.length], 0.35);
        }
      } else {
        F.box(-2.2, 1.72, D * 0.46, 0.72, 0.26, 0.54, '#36588c');
        F.box(-1.25, 1.72, D * 0.46, 0.72, 0.26, 0.54, '#c86890');
        F.box(-0.30, 1.86, D * 0.46, 0.46, 0.50, 0.10, '#f4eedc', 0.14);
        F.box(-0.30, 1.88, D * 0.50, 0.26, 0.26, 0.06, '#3b6be8');
      }

      const keeperP = F.pt(-1.18, 0.44, 1.56);
      const cust1 = F.pt(-1.95, 0.0, 3.65);
      const cust2 = F.pt(-0.45, 0.0, 3.65);
      const roleMap = {
        shavedIce: { role: 'かき氷屋',   shirt: '#2d5fa8', obi: '#faf6ec', hat: 3, stallKind: 'dango' },
        teahouse:  { role: '甘味茶屋',   shirt: '#b84a62', obi: '#f5e4b8', hat: 3, stallKind: 'dango' },
        furinShop: { role: '風鈴職人',   shirt: '#327885', obi: '#f0e2c0', hat: 0, stallKind: 'lantern' },
        craftShop: { role: '和雑貨店主', shirt: '#6a4c92', obi: '#f4e6c4', hat: 0, stallKind: 'pottery' },
      };
      const rm = roleMap[shopType] || roleMap.teahouse;
      Scene.workStations.push({
        kind: 'stall', stallKind: rm.stallKind, label: name,
        x: keeperP[0], y: keeperP[1], z: keeperP[2], yaw,
        role: rm.role, shirt: rm.shirt, obi: rm.obi, hat: rm.hat,
        sales: 0,
        customers: [
          { x: cust1[0], y: cust1[1], z: cust1[2], yaw: yaw + Math.PI, occupiedBy: null },
          { x: cust2[0], y: cust2[1], z: cust2[2], yaw: yaw + Math.PI, occupiedBy: null },
        ],
      });
    } else {
      buildShoji(F, -1.4, 1.90, D * 0.44, 2.5, 2.75, 0.16);
      F.box( 1.7, 1.90, D * 0.42, 2.8, 2.75, 0.16, '#5a3820');
      for (let gi = -1.15; gi <= 1.16; gi += 0.34) {
        F.box(1.7 + gi, 1.90, D * 0.47, 0.10, 2.65, 0.10, '#704728');
      }
    }

    // 3) Traditional 4-Panel Noren Curtains with Crisp White Circle Crests (○ — IMG_0936.jpeg!)
    buildNoren(F, isOpenShop ? -1.02 : -1.14, 3.38, D * 0.56,
      isOpenShop ? 4.55 : 2.85, 0.91, norenHex, isOpenShop ? 5 : 3);
    buildSteppedEaveAwning(F, 0, 3.52, D * 0.58, W + 0.45, 1.42, pal, season);
    buildEngawa(F, -1.02, D * 0.60, 3.45, 0.76, 0, 0.44);
    buildPaperLantern(F, 3.26, 2.75, D * 0.58, 0.31, 0.48, '#edbd76', 0.49);
    buildFlowerPlanter(F, 2.65, 0, D * 0.63, season === 3 ? 'tsubaki' : 'asagao', season);

    // 5) Second-Floor Renji-Goshi Vertical Cedar Lattice Windows + Warm Interior Shoji Glow!
    const w2Y = 0.44 + h1 + h2 * 0.5;
    for (const wx of [-1.80, 1.80]) {
      buildShoji(F, wx, w2Y, D * 0.47, 2.45, 1.80, 0.14);
    }

    // 6) Exposed Golden-Cedar Upper Rafters (2階垂木) + Stepped Kawara Gabled Roof (切妻・藍瓦)!
    const eaveY = 0.44 + h1 + h2;
    for (let rx = -W * 0.44; rx <= W * 0.45; rx += 0.68) {
      F.box(rx, eaveY - 0.06, D * 0.62, 0.15, 0.15, 1.45, '#d49d5a');
    }
    buildRoof(F, eaveY + 0.08, W * 0.54, D * 0.58, 5, pal, season, { form: 'kirizuma', goldCaps: true });

    // 7) ROW OF ANIMATED COLORFUL GLASS FURIN WIND CHIMES & TANZAKU UNDER THE 2ND-FLOOR EAVES!
    const chimeCount = 6;
    for (let ci = 0; ci < chimeCount; ci++) {
      const lx = -2.85 + ci * 1.14;
      const p = F.pt(lx, eaveY - 0.12, D * 0.72);
      const colIdx = (seed + ci) % FURIN_GLASS_COLS.length;
      const strIdx = (seed + ci * 2) % FURIN_STRIP_COLS.length;
      Scene.furinChimes.push({
        x: p[0], y: p[1], z: p[2],
        col: hexToRgb(FURIN_GLASS_COLS[colIdx]),
        strip: hexToRgb(FURIN_STRIP_COLS[strIdx]),
        phase: cx * 0.2 + cz * 0.35 + ci * 0.55,
      });
    }

    F.light(0, 3.2, D * 0.75, 1.0, 0.82, 0.44, 16, true);
    F.collider(W * 0.48, D * 0.48, 0.25);
    const doorP = F.pt(0, 1.4, D * 0.85);
    Scene.enterableBuildings.push({
      name,
      interiorType: shopType === 'shavedIce' || shopType === 'teahouse' ? 'teahouse' : (shopType === 'inn' ? 'ryokan' : 'kominka'),
      variant: 'furin-' + shopType,
      twoStory: true,
      norenHex,
      seed,
      cx, cy: baseY + 4.0, cz,
      doorX: doorP[0], doorY: doorP[1], doorZ: doorP[2],
      radius: 5.5,
    });
  }

  // =========================================================================
  // 6 BESPOKE ARTISAN & STOREHOUSE BUILDINGS (Design Sheet Collection)
  // =========================================================================
  function buildSquareDioramaBase(F, halfSize = 5.2, season = 0, yardType = 'stone') {
    const isWin = season === 3;
    const S = halfSize * 2;
    // Deep stone-curb plinth extending below y0 so buildings never float
    F.box(0, -0.22, 0, S + 0.2, 0.68, S + 0.2, '#a89f8d');
    // Lush grass lawn border
    F.box(0, 0.17, 0, S - 0.12, 0.10, S - 0.12, isWin ? '#e6eff8' : '#6cb448');
    // Front courtyard paving (stone tiles or warm packed earth)
    if (yardType === 'stone') {
      F.box(0, 0.24, 1.0, S - 1.2, 0.08, S - 2.4, isWin ? '#dce6f0' : '#cfc6b4');
      F.box(0, 0.27, halfSize - 0.5, 2.6, 0.08, 1.4, isWin ? '#dce6f0' : '#d8cfc0');
    } else {
      F.box(0, 0.24, 0.6, S - 1.4, 0.08, S - 1.8, isWin ? '#dce4ec' : '#d6b988');
    }
  }

  // 1) Top-Left: Blacksmith Forge (鍛冶屋 — Charcoal Roof, Stone Chimney, Glowing Forge, Anvil & Water Buckets)
  function buildBlacksmithForge(cx, baseY, cz, yaw, season, opts = {}) {
    const y0 = baseY + 1.0;
    const F = makeFrame(cx, y0, cz, yaw);
    const pal = ROOF_PALETTES.find(p => p.id === 'slate') || ROOF_PALETTES[5];
    const name = opts.name || 'ひだまり鍛冶屋';
    buildSquareDioramaBase(F, 5.2, season, 'stone');

    // Back & left cream plaster walls + dark timber posts & tie beams
    F.box(0, 1.95, -3.4, 7.6, 3.2, 0.24, '#ede2ca');
    F.box(-3.7, 1.95, -1.2, 0.24, 3.2, 4.4, '#ede2ca');
    for (const px of [-3.7, 0.0, 3.7]) {
      F.box(px, 1.95,  2.2, 0.26, 3.3, 0.26, '#3e291b');
      F.box(px, 1.95, -3.4, 0.26, 3.3, 0.26, '#3e291b');
    }
    F.box(0, 3.50,  2.2, 7.8, 0.22, 0.26, '#3e291b');
    F.box(0, 3.50, -3.4, 7.8, 0.22, 0.26, '#3e291b');
    F.box(-3.7, 3.50, -0.6, 0.24, 0.22, 5.8, '#3e291b');
    F.box( 3.7, 3.50, -0.6, 0.24, 0.22, 5.8, '#3e291b');

    // Charcoal-slate stepped gabled roof + tall stone chimney with smoke
    buildRoof(F, 3.65, 3.9, 2.9, 5, { r1: '#2d323a', r2: '#21252c', ridge: '#181b20', gold: false }, season, { form: 'kirizuma', eaveX: 0.75, eaveZ: 0.75 });
    F.box(2.75, 5.8, -0.8, 1.05, 4.4, 1.05, '#8c8982');
    F.box(2.75, 7.9, -0.8, 1.28, 0.28, 1.28, '#6e6c66');
    const chP = F.pt(2.75, 8.2, -0.8);
    Scene.chimneys.push({ x: chP[0], y: chP[1], z: chP[2] });

    // Glowing Stone Forge Furnace (炉の火) on right + Anvil + Iron Bars + Water Buckets
    F.box(2.25, 1.65, -1.35, 2.1, 2.6, 2.1, '#7c7870');
    F.box(2.25, 1.35, -0.25, 1.15, 0.95, 0.35, '#ff6814', 2.4);
    F.box(2.25, 1.18, -0.18, 0.72, 0.42, 0.28, '#ffd448', 2.6);
    // Anvil on oak block
    F.box(0.55, 0.65, 0.55, 0.78, 0.70, 0.78, '#7a502c');
    F.box(0.55, 1.16, 0.55, 0.92, 0.34, 0.48, '#3c424c');
    // Water buckets on front-left & stacked iron bars on right
    for (const bx of [-4.15, -3.25]) {
      F.box(bx, 0.68, 3.25, 0.72, 0.76, 0.72, '#8c5a32');
      F.box(bx, 1.04, 3.25, 0.56, 0.08, 0.56, '#40a8d8');
    }
    for (let ib = 0; ib < 3; ib++) {
      F.box(3.7, 0.48 + ib * 0.24, 1.85, 0.85, 0.20, 1.45, '#484d57');
    }

    const keeperP = F.pt(-0.6, 0.30, 0.4);
    const custP = F.pt(-0.6, 0.02, 4.4);
    Scene.workStations.push({
      kind: 'stall', stallKind: 'pottery', label: name,
      x: keeperP[0], y: keeperP[1], z: keeperP[2], yaw,
      role: '鍛冶職人', shirt: '#3a4252', obi: '#c97838', hat: 0, sales: 0,
      customers: [{ x: custP[0], y: custP[1], z: custP[2], yaw: yaw + Math.PI, occupiedBy: null }],
    });
    F.light(1.8, 1.6, 0.2, 1.0, 0.54, 0.16, 16, false, 0.35);
    F.collider(4.6, 4.6, 0.35);
    const doorP = F.pt(0, 1.2, 4.5);
    Scene.enterableBuildings.push({ name, interiorType: 'pottery', variant: 'blacksmith', twoStory: false, norenHex: '#3a4252', seed: 9001, cx, cy: y0 + 2.5, cz, doorX: doorP[0], doorY: doorP[1], doorZ: doorP[2], radius: 5.5 });
  }

  // 2) Top-Middle: Pottery Atelier & Climbing Kiln (陶芸窯・窯元 — Terracotta Brick Kiln, Firewood & Pots)
  function buildPotteryAtelier(cx, baseY, cz, yaw, season, opts = {}) {
    const y0 = baseY + 1.0;
    const F = makeFrame(cx, y0, cz, yaw);
    const name = opts.name || 'ひだまり窯元';
    buildSquareDioramaBase(F, 5.2, season, 'earth');

    // Open-front cedar workshop on right-rear
    F.box(1.1, 1.85, -3.2, 5.6, 3.0, 0.22, '#f0e6d2');
    F.box(3.8, 1.85, -1.2, 0.22, 3.0, 4.0, '#f0e6d2');
    for (const px of [-1.6, 1.1, 3.8]) {
      F.box(px, 1.85,  1.2, 0.24, 3.1, 0.24, '#5c3a22');
      F.box(px, 1.85, -3.2, 0.24, 3.1, 0.24, '#5c3a22');
    }
    buildGlazedJar(F, -2.83, 0.28, 2.68, 0.67, '#487f79');
    buildFlowerPlanter(F, 2.72, 0.28, 2.58, 'ajisai', season);
    buildRoof(F, 3.45, 2.9, 2.3, 5, { r1: '#7d5234', r2: '#623e24', ridge: '#4a2e1a', gold: false }, season, { form: 'kirizuma', eaveX: 0.7, eaveZ: 0.7 });

    // Stepped Terracotta Brick Kiln (登り窯) on left + Firewood + Glowing Mouth
    for (let kt = 0; kt < 4; kt++) {
      F.box(-2.45, 0.85 + kt * 0.72, -1.1 + kt * 0.12, 2.9 - kt * 0.35, 0.76, 3.4 - kt * 0.45, kt % 2 === 0 ? '#c46240' : '#ae5234');
    }
    F.box(-2.45, 4.15, -1.6, 0.85, 1.4, 0.85, '#b85a38');
    F.box(-2.45, 1.25, 0.55, 0.95, 1.15, 0.32, '#ff7822', 2.2);
    // Stacked firewood along left wall
    for (let fy = 0; fy < 4; fy++) {
      F.box(-4.2, 0.48 + fy * 0.24, 0.4, 0.75, 0.22, 2.6 - fy * 0.2, fy % 2 === 0 ? '#8c5a34' : '#6d4426');
    }
    // Display shelf + Terracotta Pots & Bowls across yard
    F.box(3.55, 1.2, 1.6, 0.65, 1.6, 2.0, '#8c5a34');
    const potPts = [[-1.6, 3.4], [-0.8, 3.8], [0.2, 3.2], [1.1, 3.6], [1.9, 2.9], [2.7, 3.5], [3.5, 2.2], [3.5, 1.2], [0.6, 2.2], [1.6, 1.8]];
    for (let pi = 0; pi < potPts.length; pi++) {
      const [px, pz] = potPts[pi];
      const ph = 0.44 + (pi % 3) * 0.14;
      F.box(px, 0.32 + ph * 0.5, pz, 0.48, ph, 0.48, pi % 2 === 0 ? '#c96f44' : '#b25934');
    }

    const keeperP = F.pt(1.1, 0.30, -0.4);
    const custP = F.pt(1.2, 0.02, 4.4);
    Scene.workStations.push({
      kind: 'stall', stallKind: 'pottery', label: name,
      x: keeperP[0], y: keeperP[1], z: keeperP[2], yaw,
      role: '陶芸家', shirt: '#8c5a3c', obi: '#e8d8b8', hat: 0, sales: 0,
      customers: [{ x: custP[0], y: custP[1], z: custP[2], yaw: yaw + Math.PI, occupiedBy: null }],
    });
    F.light(-2.0, 1.4, 1.2, 1.0, 0.60, 0.22, 15, false, 0.3);
    F.collider(4.6, 4.6, 0.35);
    const doorP = F.pt(0.8, 1.2, 4.5);
    Scene.enterableBuildings.push({ name, interiorType: 'pottery', variant: 'pottery', twoStory: false, norenHex: '#8c5a3c', seed: 9002, cx, cy: y0 + 2.5, cz, doorX: doorP[0], doorY: doorP[1], doorZ: doorP[2], radius: 5.5 });
  }

  // 3) Top-Right: Sake Brewery (酒蔵 — White-Plaster Timber Grid, Indigo Roof, Gold Onigawara, Sugidama & Stacked Barrels)
  function buildSakeBrewery(cx, baseY, cz, yaw, season, opts = {}) {
    const y0 = baseY + 1.0;
    const F = makeFrame(cx, y0, cz, yaw);
    const pal = ROOF_PALETTES[0]; // Indigo
    const name = opts.name || '風待ち酒蔵';
    buildSquareDioramaBase(F, 5.2, season, 'stone');

    // Tall white-plaster walls with exposed dark-walnut timber grid (真壁造り)
    F.box(0, 2.35, -0.6, 7.2, 4.2, 5.2, '#f5efe2');
    for (const px of [-3.6, -1.2, 1.2, 3.6]) {
      F.box(px, 2.35,  2.02, 0.24, 4.25, 0.24, '#4a2e1c');
      F.box(px, 2.35, -3.22, 0.24, 4.25, 0.24, '#4a2e1c');
    }
    for (const py of [2.25, 4.35]) {
      F.box(0, py,  2.02, 7.45, 0.22, 0.24, '#4a2e1c');
      F.box(0, py, -3.22, 7.45, 0.22, 0.24, '#4a2e1c');
      F.box(-3.62, py, -0.6, 0.24, 0.22, 5.4, '#4a2e1c');
      F.box( 3.62, py, -0.6, 0.24, 0.22, 5.4, '#4a2e1c');
    }
    // Open doorway + warm glowing interior + large wooden sake vat inside
    buildShoji(F, 0, 1.35, 2.04, 2.1, 2.1, 0.14);
    F.box(0, 1.05, 1.65, 1.2, 1.2, 1.2, '#a8743c');
    // 3-tier indigo eave awning + signature Green Cedar Ball (杉玉)!
    buildSteppedEaveAwning(F, 0, 2.35, 2.55, 2.9, 1.15, pal, season, '#4a2e1c');
    F.box(-1.2, 3.25, 2.55, 0.85, 0.85, 0.85, '#3d7a36');
    F.box(-1.2, 3.72, 2.55, 1.15, 0.18, 1.05, '#4a2e1c');

    // Stepped Indigo Kawara Roof with Golden Onigawara
    buildWallTrim(F, 0, 2.00, 3.58, 1.13, 0.30, 3.92);
    buildNoren(F, 0, 2.19, 2.67, 1.92, 0.54, '#2e4c7c');
    buildEngawa(F, 0, 2.28, 2.16, 0.72, 0.28, 0.21);
    buildShopSign(F, 1.32, 0.28, 3.29, '#2e4c7c');
    buildRoof(F, 4.50, 3.7, 2.7, 5, pal, season, { form: 'kirizuma', goldCaps: true, eaveX: 0.75, eaveZ: 0.75 });

    // Pyramids of straw-wrapped sake barrels (菰樽) on both left and right front!
    for (const sx of [-2.8, 2.8]) {
      for (const [bx, by, bc] of [[-0.42, 0.62, '#355588'], [0.42, 0.62, '#c9382b'], [0, 1.26, '#d98a2b']]) {
        buildSakeBarrel(F, sx + bx, by, 3.05, 0.68, bc);
      }
    }

    const keeperP = F.pt(0, 0.30, 1.9);
    const custP = F.pt(0, 0.02, 4.4);
    Scene.workStations.push({
      kind: 'stall', stallKind: 'sake', label: name,
      x: keeperP[0], y: keeperP[1], z: keeperP[2], yaw,
      role: '杜氏・酒蔵', shirt: '#2e4c7c', obi: '#f2ead8', hat: 0, sales: 0,
      customers: [{ x: custP[0], y: custP[1], z: custP[2], yaw: yaw + Math.PI, occupiedBy: null }],
    });
    F.light(0, 2.6, 2.8, 1.0, 0.80, 0.42, 16, true);
    F.collider(4.6, 4.6, 0.35);
    const doorP = F.pt(0, 1.2, 4.5);
    Scene.enterableBuildings.push({ name, interiorType: 'soba', variant: 'brewery', twoStory: true, norenHex: '#2e4c7c', seed: 9003, cx, cy: y0 + 3.0, cz, doorX: doorP[0], doorY: doorP[1], doorZ: doorP[2], radius: 5.5 });
  }

  // 4) Bottom-Left: Tofu & Water Workshop (豆腐屋・水洗い工房 — Indigo Roof, White Noren, Stone Well, Turquoise Troughs & Tubs)
  function buildTofuWaterWorkshop(cx, baseY, cz, yaw, season, opts = {}) {
    const y0 = baseY + 1.0;
    const F = makeFrame(cx, y0, cz, yaw);
    const pal = ROOF_PALETTES[0];
    const name = opts.name || '清流豆腐工房';
    buildSquareDioramaBase(F, 5.2, season, 'stone');

    // Main workshop house at rear
    F.box(0.6, 1.85, -1.6, 6.2, 3.0, 3.6, '#f4ede0');
    F.box(0.6, 1.65,  0.22, 2.4, 2.1, 0.14, '#ffe6a0', 1.15);
    for (const px of [-2.5, 0.6, 3.7]) {
      F.box(px, 1.85,  0.22, 0.24, 3.05, 0.24, '#4c301c');
      F.box(px, 1.85, -3.40, 0.24, 3.05, 0.24, '#4c301c');
    }
    // White 3-panel Noren + glowing lantern
    for (let ni = -1; ni <= 1; ni++) {
      F.box(0.6 + ni * 0.72, 2.38, 0.42, 0.62, 0.72, 0.07, '#f5efe0');
    }
    F.box(-1.1, 2.45, 0.56, 0.34, 0.46, 0.34, '#ffea9c', 2.0);
    buildRoof(F, 3.45, 3.2, 2.0, 4, pal, season, { form: 'kirizuma', goldCaps: false, eaveX: 0.65, eaveZ: 0.65 });

    // Left: Cascading Wooden Water Troughs (水槽) + Hanging Cloth Sacks
    for (const [tz, ty] of [[0.6, 0.85], [2.4, 0.65]]) {
      F.box(-2.95, ty, tz, 1.35, 0.62, 1.45, '#a8703c');
      F.box(-2.95, ty + 0.24, tz, 1.05, 0.14, 1.15, '#46c8e8', 0.18);
    }
    F.box(-3.8, 1.65, 1.2, 0.12, 2.6, 0.12, '#6e4526');
    F.box(-3.8, 2.85, 1.5, 0.12, 0.12, 2.8, '#6e4526');
    for (let si = 0; si < 3; si++) {
      F.box(-3.8, 2.32, 0.65 + si * 0.75, 0.38, 0.56, 0.38, '#e8dec6');
    }
    // Stone Well (井戸) + Two Large Wooden Tubs (大桶) on front-right
    F.box(-0.6, 0.62, 3.55, 1.05, 0.72, 1.05, '#8c8a84');
    F.box(-0.6, 0.96, 3.55, 0.72, 0.10, 0.72, '#3eaec8');
    F.box(-0.6, 1.45, 3.55, 0.10, 1.1, 1.1, '#6e4526');
    for (const tx of [2.1, 3.5]) {
      F.box(tx, 0.78, 2.55, 1.15, 0.92, 1.15, '#b88248');
      F.box(tx, 1.20, 2.55, 0.92, 0.08, 0.92, '#faf4e2');
    }

    const keeperP = F.pt(0.6, 0.30, 0.8);
    const custP = F.pt(0.8, 0.02, 4.4);
    Scene.workStations.push({
      kind: 'stall', stallKind: 'produce', label: name,
      x: keeperP[0], y: keeperP[1], z: keeperP[2], yaw,
      role: '豆腐職人', shirt: '#3e7a68', obi: '#faf6ec', hat: 0, sales: 0,
      customers: [{ x: custP[0], y: custP[1], z: custP[2], yaw: yaw + Math.PI, occupiedBy: null }],
    });
    F.light(0.6, 2.5, 1.2, 1.0, 0.82, 0.44, 15, true);
    F.collider(4.6, 4.6, 0.35);
    const doorP = F.pt(0.6, 1.2, 4.5);
    Scene.enterableBuildings.push({ name, interiorType: 'soba', variant: 'tofu', twoStory: false, norenHex: '#f5efe0', seed: 9004, cx, cy: y0 + 2.5, cz, doorX: doorP[0], doorY: doorP[1], doorZ: doorP[2], radius: 5.5 });
  }

  // 5) Bottom-Middle: Carpentry & Woodshop (大工・木工所 — Warm Cedar Roof, Lean-to Shed, Workbenches, Logs & Planks)
  function buildCarpentryWorkshop(cx, baseY, cz, yaw, season, opts = {}) {
    const y0 = baseY + 1.0;
    const F = makeFrame(cx, y0, cz, yaw);
    const name = opts.name || 'ひだまり木工所';
    buildSquareDioramaBase(F, 5.2, season, 'earth');

    // Cedar-plank back & right walls + open front
    F.box(-0.5, 1.90, -3.2, 6.8, 3.1, 0.24, '#a67444');
    F.box( 2.8, 1.90, -0.6, 0.24, 3.1, 5.2, '#a67444');
    for (const px of [-3.8, -0.5, 2.8]) {
      F.box(px, 1.90,  2.0, 0.26, 3.2, 0.26, '#5c3a20');
      F.box(px, 1.90, -3.2, 0.26, 3.2, 0.26, '#5c3a20');
    }
    buildRoof(F, 3.55, 3.4, 2.7, 5, { r1: '#785030', r2: '#5e3c22', ridge: '#482d18', gold: false }, season, { form: 'kirizuma', eaveX: 0.65, eaveZ: 0.65 });

    // Right side lean-to lumber shed
    F.box(3.85, 1.25, 0.2, 0.18, 1.9, 0.18, '#5c3a20');
    F.box(3.85, 1.25, -1.8, 0.18, 1.9, 0.18, '#5c3a20');
    F.box(3.55, 2.25, -0.8, 1.55, 0.18, 2.6, '#624024', 0, 0, 0, -0.18);
    F.box(3.45, 0.62, -0.8, 0.95, 0.56, 2.1, '#d6ad72');

    // Inside: Two Carpenter Workbenches + Glowing Lantern
    for (const [bx, bz] of [[-1.7, -0.6], [0.9, -0.2]]) {
      F.box(bx, 0.85, bz, 1.75, 0.72, 0.88, '#9c6838');
      F.box(bx, 1.26, bz, 1.45, 0.12, 0.55, '#dcb67a');
    }
    F.box(-0.5, 2.85, 1.85, 0.36, 0.48, 0.36, '#ffeaa0', 2.0);
    // Front-Left: Stacked Planed Lumber Planks & Front-Right: Stacked Round Logs (丸太)
    for (let py = 0; py < 3; py++) {
      F.box(-2.6, 0.44 + py * 0.22, 3.1, 2.4, 0.18, 1.2 - py * 0.2, '#e2be84');
      F.box( 1.8, 0.48 + py * 0.28, 3.1, 2.2, 0.26, 1.3 - py * 0.3, '#6e4526');
    }

    const keeperP = F.pt(-0.5, 0.30, 0.6);
    const custP = F.pt(-0.5, 0.02, 4.4);
    Scene.workStations.push({
      kind: 'stall', stallKind: 'produce', label: name,
      x: keeperP[0], y: keeperP[1], z: keeperP[2], yaw,
      role: '宮大工', shirt: '#6a482c', obi: '#f2e4c4', hat: 0, sales: 0,
      customers: [{ x: custP[0], y: custP[1], z: custP[2], yaw: yaw + Math.PI, occupiedBy: null }],
    });
    F.light(-0.5, 2.6, 1.4, 1.0, 0.78, 0.40, 15, false);
    F.collider(4.6, 4.6, 0.35);
    const doorP = F.pt(-0.5, 1.2, 4.5);
    Scene.enterableBuildings.push({ name, interiorType: 'kominka', variant: 'carpentry', twoStory: false, norenHex: '#785030', seed: 9005, cx, cy: y0 + 2.5, cz, doorX: doorP[0], doorY: doorP[1], doorZ: doorP[2], radius: 5.5 });
  }

  // 6) Bottom-Right: White-Wall Kura Storehouse (白壁の蔵 — Crisp White Plaster, Black Wainscoting, Indigo Roof & Gold Onigawara)
  function buildWhiteKuraStorehouse(cx, baseY, cz, yaw, season, opts = {}) {
    const y0 = baseY + 1.0;
    const F = makeFrame(cx, y0, cz, yaw);
    const pal = ROOF_PALETTES[0];
    const name = opts.name || '白壁の宝蔵';
    buildSquareDioramaBase(F, 5.2, season, 'stone');

    // Tall White Plaster Kura Body + Black Charred-Cedar Lower Wainscoting
    F.box(0, 2.45, -0.4, 6.8, 4.4, 5.2, '#f6f2e8');
    F.box(0, 0.92, -0.4, 6.94, 1.35, 5.34, '#242830');
    // Double Black Iron Doors + Golden Studs + 3-Tier Indigo Eave Canopy
    F.box(0, 1.15, 2.24, 1.85, 1.85, 0.16, '#1e2128');
    F.box(-0.22, 1.15, 2.34, 0.14, 0.14, 0.06, '#f2c84b', 0.45);
    F.box( 0.22, 1.15, 2.34, 0.14, 0.14, 0.06, '#f2c84b', 0.45);
    buildSteppedEaveAwning(F, 0, 2.15, 2.75, 2.8, 1.1, pal, season, '#2a2d36');

    // Upper Thick-Framed Kura Window + Side Windows (glow warm at night!)
    buildShoji(F, 0, 3.55, 2.22, 1.15, 0.95, 0.14);
    F.box(0, 4.15, 2.28, 1.35, 0.18, 0.24, '#2a2d36');
    for (const sz of [-1.2, 0.6]) {
      buildShoji(F, 3.42, 3.35, sz, 0.14, 0.85, 0.85, Math.PI / 2);
      buildShoji(F, -3.42, 3.35, sz, 0.14, 0.85, 0.85, -Math.PI / 2);
    }
    // Hanging Warm Lanterns + Green Shrubs on front-left
    F.box(-1.25, 1.85, 2.85, 0.34, 0.46, 0.34, '#ffeaa0', 2.0);
    F.box( 1.25, 1.85, 2.85, 0.34, 0.46, 0.34, '#ffeaa0', 2.0);
    F.box(-3.85, 0.65, 2.65, 1.1, 0.85, 1.1, '#4c943e');
    F.box(-3.25, 0.52, 3.35, 0.85, 0.62, 0.85, '#5ca848');

    // Stepped Indigo Kawara Roof with Golden Onigawara
    buildRoof(F, 4.70, 3.5, 2.7, 5, pal, season, { form: 'kirizuma', goldCaps: true, eaveX: 0.75, eaveZ: 0.75 });
    F.light(0, 2.3, 3.2, 1.0, 0.80, 0.42, 15, true);
    F.collider(4.6, 4.6, 0.35);
    const doorP = F.pt(0, 1.2, 4.5);
    Scene.enterableBuildings.push({ name, interiorType: 'kominka', variant: 'whiteKura', twoStory: true, norenHex: '#242830', seed: 9006, cx, cy: y0 + 3.0, cz, doorX: doorP[0], doorY: doorP[1], doorZ: doorP[2], radius: 5.5 });
  }

  // =========================================================================
  // 6 BESPOKE ONSEN, THEATER, TEAHOUSE & IZAKAYA BUILDINGS (Design Sheet #2)
  // =========================================================================

  // 1) Top-Left: 3-Tier Hot-Spring Ryokan (三層温泉旅館 — 3 Indigo Roofs, Glowing Shoji & Balcony Hot-Spring Baths)
  function buildThreeTierOnsenRyokan(cx, baseY, cz, yaw, season, opts = {}) {
    if (isMainIsland(cx, cz) && H.MasterMainOnsenRyokan && H.MasterMainOnsenRyokan.build) return H.MasterMainOnsenRyokan.build(cx, baseY, cz, yaw, season, opts);
    const y0 = baseY + 1.0;
    const scale = opts.scale || 1;
    const F = makeFrame(cx, y0, cz, yaw, scale);
    const pal = ROOF_PALETTES[0];
    const name = opts.name || 'ひだまり三層温泉旅館';
    if (!opts.scale) buildSquareDioramaBase(F, 5.2, season, 'stone');
    else F.box(0, 0.14, 0, 8.7, 0.28, 7.0, '#b1a594');

    // 1F Body + Glowing Shoji + Navy Noren + Red Hanging Lanterns + Front Stone Lantern
    F.box(0, 1.60, -0.3, 7.0, 2.6, 5.4, '#5a3820');
    buildShoji(F, 0, 1.60, 2.42, 2.2, 2.0, 0.14);
    buildNoren(F, 0, 2.70, 2.62, 2.1, 0.65, '#28457a');
    for (const sx of [-1.32, 1.32]) buildPaperLantern(F, sx, 2.15, 2.70, 0.34, 0.48, '#ed8e67', 0.44);
    for (const sx of [-2.4, 2.4]) buildShoji(F, sx, 1.55, 2.42, 1.65, 1.45, 0.14);
    buildShoji(F, 3.52, 1.55, 0.0, 0.14, 1.45, 3.8, Math.PI / 2);
    buildShoji(F, -3.52, 1.55, 0.0, 0.14, 1.45, 3.8, -Math.PI / 2);
    buildEngawa(F, 0, 2.83, 2.45, 0.76, 0.28, 0.28);
    buildFlowerPlanter(F, -2.36, 0.28, 3.14, 'tsubaki', season);
    buildRoof(F, 2.95, 3.7, 2.9, 3, pal, season, { form: 'irimoya', goldCaps: false, eaveX: 0.75, eaveZ: 0.75 });

    // 2F Body + Glowing Shoji + Balcony Open-Air Baths (露天風呂) on right & left
    F.box(0, 4.45, -0.3, 6.0, 2.1, 4.4, '#6e4526');
    buildShoji(F, 0, 4.45, 1.92, 4.6, 1.45, 0.14);
    buildShoji(F, 3.02, 4.45, -0.2, 0.14, 1.45, 3.2, Math.PI / 2);
    // 2F Right Balcony Onsen Tub
    F.box(3.35, 3.85, 0.2, 1.2, 0.65, 2.4, '#c4b8a0');
    F.box(3.35, 4.18, 0.2, 0.9, 0.10, 2.0, '#4ed2d0', 0.28);
    buildRoof(F, 5.55, 3.2, 2.4, 3, pal, season, { form: 'irimoya', goldCaps: false, eaveX: 0.7, eaveZ: 0.7 });

    // 3F Top Pavilion + Balcony + Crown Roof
    F.box(0, 6.85, -0.3, 4.6, 1.8, 3.4, '#7a4e2c');
    buildShoji(F, 0, 6.85, 1.42, 3.6, 1.25, 0.14);
    F.box(-2.45, 6.35, 0.0, 1.0, 0.55, 2.0, '#c4b8a0');
    F.box(-2.45, 6.62, 0.0, 0.75, 0.08, 1.6, '#4ed2d0', 0.28);
    buildRoof(F, 7.80, 2.5, 1.9, 4, pal, season, { form: 'kirizuma', goldCaps: false, eaveX: 0.65, eaveZ: 0.65 });

    // Front wooden stone lantern + shrubs
    F.box(1.8, 0.95, 3.8, 0.56, 1.4, 0.56, '#6e4526');
    F.box(1.8, 1.35, 3.8, 0.42, 0.42, 0.42, '#ffea9c', 2.0);
    F.box(-3.6, 0.65, 3.2, 1.0, 0.75, 1.0, '#4c943e');

    if (opts.scale) {
      for (const [y,z,w] of [[3.52,2.37,3.02],[6.17,1.85,2.15]]) {
        F.box(0, y - 0.20, z, 2 * w, 0.20, 0.78, '#99623a');
        for (let x = -w + 0.1; x < w; x += 0.48) F.box(x, y + 0.02, z + 0.35, 0.095, 0.57, 0.11, '#79482d');
        F.box(0, y + 0.32, z + 0.35, 2 * w + 0.06, 0.10, 0.13, '#a46c3f');
      }
      const steam = F.pt(3.35, 4.35, 0.2);
      Scene.steamSpots.push({x:steam[0], y:steam[1], z:steam[2], rad:0.75});
    }
    F.light(0, 2.8, 3.4, 1.0, 0.78, 0.38, 18, true);
    F.collider(4.6, 4.6, 0.35);
    const doorP = F.pt(0, 1.2, 4.5);
    Scene.enterableBuildings.push({ name, interiorType: 'ryokan', variant: 'onsenRyokan', twoStory: true, norenHex: '#28457a', seed: 9101, cx, cy: y0 + 4.0 * scale, cz, doorX: doorP[0], doorY: doorP[1], doorZ: doorP[2], radius: 5.5 * scale });
  }

  // 2) Top-Middle: Sento Bathhouse (銭湯・湯屋 — Teal-Green Roof, Arched Gable Porch, Tall Brick Chimney & Steam)
  function buildSentoBathhouse(cx, baseY, cz, yaw, season, opts = {}) {
    const y0 = baseY + 1.0;
    const F = makeFrame(cx, y0, cz, yaw);
    const pal = ROOF_PALETTES[1]; // Celadon / Jade-teal
    const name = opts.name || '風待ち湯屋・銭湯';
    buildSquareDioramaBase(F, 5.2, season, 'stone');

    // Main white-plaster & cedar-slat bathhouse body
    F.box(-0.2, 1.95, -0.4, 6.8, 3.2, 5.2, '#f4ede0');
    for (const px of [-3.6, -1.3, 0.9, 3.2]) {
      F.box(px, 1.95,  2.22, 0.24, 3.25, 0.24, '#5a3820');
      F.box(px, 1.95, -3.02, 0.24, 3.25, 0.24, '#5a3820');
    }
    // Front slatted sliding doors + glowing side shoji
    F.box(-0.2, 1.45, 2.24, 2.2, 2.1, 0.14, '#c48a4c');
    for (let sx = -1.0; sx <= 1.0; sx += 0.28) F.box(-0.2 + sx, 1.45, 2.32, 0.08, 2.0, 0.08, '#5a3820');
    buildShoji(F, 2.1, 1.55, 2.24, 1.5, 1.3, 0.14);
    buildShoji(F, -2.4, 1.55, 2.24, 1.5, 1.3, 0.14);
    // Projecting front gable entrance hood
    buildSteppedEaveAwning(F, -0.2, 2.55, 2.75, 2.8, 1.1, pal, season, '#5a3820');
    buildWallTrim(F, -0.2, 2.20, 3.4, 1.18, 0.34, 3.37);
    buildNoren(F, -0.2, 2.39, 2.81, 2.31, 0.68, '#247d7a');
    buildEngawa(F, -0.2, 2.56, 2.58, 0.72, 0.28, 0.26);
    buildFlowerPlanter(F, -2.78, 0.28, 2.94, 'ajisai', season);
    buildRoof(F, 3.60, 3.6, 2.8, 5, pal, season, { form: 'irimoya', goldCaps: false, eaveX: 0.7, eaveZ: 0.7 });

    // Tall Red-Brick Bathhouse Chimney on rear-right + steam puffs!
    F.box(3.45, 4.35, -2.4, 1.05, 8.1, 1.05, '#b85c3e');
    F.box(3.45, 8.45, -2.4, 1.28, 0.30, 1.28, '#96452c');
    const chP = F.pt(3.45, 8.7, -2.4);
    Scene.chimneys.push({ x: chP[0], y: chP[1], z: chP[2] });

    const keeperP = F.pt(-0.2, 0.30, 1.6);
    const custP = F.pt(-0.2, 0.02, 4.4);
    Scene.workStations.push({
      kind: 'stall', stallKind: 'dango', label: name,
      x: keeperP[0], y: keeperP[1], z: keeperP[2], yaw,
      role: '番台さん', shirt: '#2b7a78', obi: '#f5e4b8', hat: 0, sales: 0,
      customers: [{ x: custP[0], y: custP[1], z: custP[2], yaw: yaw + Math.PI, occupiedBy: null }],
    });
    F.light(-0.2, 2.4, 2.8, 1.0, 0.80, 0.42, 15, true);
    F.collider(4.6, 4.6, 0.35);
    const doorP = F.pt(-0.2, 1.2, 4.5);
    Scene.enterableBuildings.push({ name, interiorType: 'ryokan', variant: 'sento', twoStory: false, norenHex: '#247d7a', seed: 9102, cx, cy: y0 + 2.5, cz, doorX: doorP[0], doorY: doorP[1], doorZ: doorP[2], radius: 5.5 });
  }

  // 3) Top-Right: Footbath Pavilion (足湯処 — Open Slate Roof, Turquoise Pool with Steam, Cedar Benches & Bamboo Fence)
  function buildFootbathPavilion(cx, baseY, cz, yaw, season, opts = {}) {
    const y0 = baseY + 1.0;
    const F = makeFrame(cx, y0, cz, yaw);
    const name = opts.name || '湯けむり足湯処';
    if (!opts.civic) buildSquareDioramaBase(F, 5.2, season, 'stone');

    // 4 Cedar Corner Posts + Charcoal-Slate Stepped Pavilion Roof
    for (const px of [-3.3, 3.3]) for (const pz of [-2.8, 2.0]) {
      F.box(px, 2.15, pz, 0.30, 3.7, 0.30, '#5a3820');
    }
    buildRoof(F, 4.05, 3.6, 2.7, 5, { r1: '#353a44', r2: '#272b33', ridge: '#1d2026', gold: false }, season, { form: 'kirizuma', eaveX: 0.75, eaveZ: 0.75 });

    // Central Turquoise-Jade Footbath Pool + Steam + Cedar Benches on 3 sides
    F.box(0, 0.48, -0.3, 4.2, 0.48, 3.4, '#a69e8c');
    F.box(0, 0.70, -0.3, 3.4, 0.14, 2.6, '#48dad2', 0.32);
    const sp = F.pt(0, 1.0, -0.3);
    Scene.steamSpots.push({ x: sp[0], y: sp[1], z: sp[2] });
    // Cedar benches
    F.box(0, 0.82, -2.25, 4.2, 0.22, 0.85, '#c88c4c');
    F.box(-2.45, 0.82, -0.3, 0.85, 0.22, 3.6, '#c88c4c');
    F.box( 2.45, 0.82, -0.3, 0.85, 0.22, 3.6, '#c88c4c');
    for (const [bx, bz, byaw] of [[-1.2, -2.25, 0], [1.2, -2.25, 0], [-2.45, -0.3, Math.PI * 0.5]]) {
      const spt = F.pt(bx, 0.96, bz);
      Scene.seatSpots.push({ x: spt[0], y: spt[1], z: spt[2], yaw: yaw + byaw, mode: 1, label: name, occupiedBy: null });
    }
    // Bamboo fence corners + glowing corner lanterns + bamboo stalks
    for (const sx of [-2.4, 2.4]) {
      F.box(sx, 0.95, 3.4, 0.54, 1.35, 0.54, '#6e4526');
      F.box(sx, 1.35, 3.4, 0.40, 0.42, 0.40, '#ffea9c', 2.0);
    }
    F.box(4.0, 1.65, 1.2, 0.20, 2.6, 0.20, '#6db442');
    F.box(4.3, 1.95, 1.6, 0.20, 3.2, 0.20, '#88cc56');

    F.light(0, 2.4, 0.5, 0.85, 0.95, 0.88, 16, true);
    F.collider(4.6, 4.6, 0.35);
    const doorP = F.pt(0, 1.2, 4.5);
    Scene.enterableBuildings.push({ name, interiorType: 'teahouse', variant: 'footbath', twoStory: false, norenHex: '#353a44', seed: 9103, cx, cy: y0 + 2.5, cz, doorX: doorP[0], doorY: doorP[1], doorZ: doorP[2], radius: 5.5 });
  }

  // 4) Bottom-Left: Kabuki Theater (芝居小屋 — Festive 5-Color Bunting, Gold Crest, Purple/Gold Nobori Banners & Lanterns)
  function buildKabukiTheater(cx, baseY, cz, yaw, season, opts = {}) {
    const y0 = baseY + 1.0;
    const F = makeFrame(cx, y0, cz, yaw);
    const pal = ROOF_PALETTES[0];
    const name = opts.name || 'ひだまり芝居小屋';
    buildSquareDioramaBase(F, 5.2, season, 'stone');

    // 2-Story Timber & Plaster Theater Hall
    F.box(0, 2.35, -0.4, 7.0, 4.2, 5.2, '#f4ede0');
    buildShoji(F, 0, 1.35, 2.22, 2.5, 2.1, 0.14);
    F.box(0, 2.18,  2.36, 2.4, 0.72, 0.08, '#7a3898'); // Purple noren
    for (const px of [-3.5, -1.3, 1.3, 3.5]) {
      F.box(px, 2.35, 2.22, 0.24, 4.25, 0.24, '#5a3820');
    }
    // Festive 5-Color Striped Bunting (定式幕) along 2F Balcony & Eaves!
    const buntCols = ['#2a8a48', '#c9382b', '#2b4c80', '#e8a832', '#6d3e7a'];
    for (let bi = 0; bi < 10; bi++) {
      const bx = lerp(-3.2, 3.2, bi / 9);
      F.box(bx, 3.15, 2.42, 0.66, 0.52, 0.10, buntCols[bi % 5]);
    }
    // Glowing 2F shoji + red corner lanterns + golden gable crest
    buildShoji(F, 0, 3.85, 2.22, 4.6, 1.15, 0.14);
    buildSteppedEaveAwning(F, 0, 2.45, 2.75, 3.2, 1.2, pal, season, '#5a3820');
    F.box(0, 3.18, 2.95, 0.72, 0.42, 0.22, '#f4ca4c', 0.55); // Gold crest
    for (const sx of [-3.4, 3.4]) F.box(sx, 3.85, 2.55, 0.36, 0.52, 0.36, '#ff4838', 2.2);

    // Tall Purple & Gold Vertical Nobori Banners flanking front!
    for (const [bx, bc] of [[-2.4, '#7a3898'], [2.4, '#e6b832']]) {
      F.box(bx, 2.2, 3.35, 0.10, 4.0, 0.10, '#5a3820');
      F.box(bx, 2.6, 3.55, 0.08, 2.2, 0.72, bc);
    }
    // Flanking front lanterns
    for (const sx of [-1.45, 1.45]) {
      F.box(sx, 0.95, 3.55, 0.54, 1.35, 0.54, '#6e4526');
      F.box(sx, 1.35, 3.55, 0.40, 0.42, 0.40, '#ffea9c', 2.0);
    }

    buildRoof(F, 4.50, 3.6, 2.7, 5, pal, season, { form: 'irimoya', goldCaps: false, eaveX: 0.75, eaveZ: 0.75 });
    F.light(0, 2.8, 3.2, 1.0, 0.76, 0.38, 18, true);
    F.collider(4.6, 4.6, 0.35);
    const doorP = F.pt(0, 1.2, 4.5);
    Scene.enterableBuildings.push({ name, interiorType: 'shrine', variant: 'kabuki', twoStory: true, norenHex: '#7a3898', seed: 9104, cx, cy: y0 + 3.2, cz, doorX: doorP[0], doorY: doorP[1], doorZ: doorP[2], radius: 5.5 });
  }

  // 5) Bottom-Middle: Sukiya Teahouse (茶室・数寄屋 — Hinoki-Bark Roof, Round Window, Engawa & Mini Karesansui Garden)
  function buildSukiyaTeahouse(cx, baseY, cz, yaw, season, opts = {}) {
    if (isMainIsland(cx, cz) && H.MasterMachiya && H.MasterMachiya.buildSukiyaTeaHouse) { H.MasterMachiya.buildSukiyaTeaHouse(cx, baseY + 1.0, cz, yaw, 0.48); return; }
    opts = opts || {};
    const y0 = baseY + 1.0;
    const F = makeFrame(cx, y0, cz, yaw);
    const name = opts.name || '苔庵・数寄屋茶室';
    const pal = opts.pal || ROOF_PALETTES[10]; // 檜皮葺
    const isWinter = season === 3;
    if (!opts.civic) buildSquareDioramaBase(F, 5.2, season, 'stone');

    // Mini Karesansui dry garden in front & side courtyard + bamboo fence (竹垣)
    F.box(0, 0.24, 0.35, 9.6, 0.10, 9.6, isWinter ? '#e2ebf4' : '#e8e3d5');
    // Raked white sand parallel wave ridges (砂紋)
    for (let rz = 1.65; rz <= 4.35; rz += 0.42) {
      F.detail(0, 0.31, rz, 8.2, 0.05, 0.14, isWinter ? '#d5e0ec' : '#d8d1bf', 0, 0, NO_BOTTOM);
    }
    // Mossy rock cluster (苔岩) + stepping stones + stone lantern
    for (const [rx, rz, rw, rh, rd] of [[-2.6, 2.7, 1.15, 0.65, 0.92], [-1.95, 3.1, 0.72, 0.44, 0.64], [2.45, 2.85, 0.96, 0.56, 0.82]]) {
      F.detail(rx, 0.28 + rh * 0.5, rz, rw, rh, rd, '#6e756a', 0, 0.2, NO_BOTTOM);
      F.detail(rx + 0.05, 0.28 + rh + 0.04, rz, rw * 0.72, 0.11, rd * 0.72, isWinter ? '#e8f0f6' : '#5d8242', 0, 0.2, NO_BOTTOM);
    }
    for (const [sx, sz] of [[-0.45, 2.25], [0.35, 2.95], [-0.30, 3.65], [0.28, 4.35]]) {
      F.box(sx, 0.32, sz, 0.72, 0.08, 0.58, '#b8b2a4');
    }
    F.box(-1.45, 0.65, 3.6, 0.52, 0.72, 0.52, '#9e988c');
    F.box(-1.45, 0.88, 3.6, 0.30, 0.26, 0.30, '#ffea9c', 1.8);
    // Bamboo fence (竹垣) enclosing left, right & front corners
    for (let bx = -4.6; bx <= 4.6; bx += 0.32) {
      if (Math.abs(bx) < 1.15) continue;
      F.detail(bx, 0.76, 4.85, 0.10, 0.96, 0.10, bx % 0.64 < 0.32 ? '#98a656' : '#859448');
    }
    for (const side of [-1, 1]) {
      F.detail(side * 2.95, 1.05, 4.85, 3.4, 0.09, 0.12, '#6d5432');
      F.detail(side * 2.95, 0.58, 4.85, 3.4, 0.09, 0.12, '#6d5432');
      for (let bz = -3.8; bz <= 4.6; bz += 0.36) {
        F.detail(side * 4.72, 0.76, bz, 0.10, 0.96, 0.10, '#8d9b4e');
      }
      F.detail(side * 4.72, 1.05, 0.4, 0.12, 0.09, 8.6, '#6d5432');
    }

    // Raised Timber Engawa Veranda + Open Tatami Tea Room + Glowing Shoji + Signature Round Window (丸窓)
    F.box(0, 0.62, -0.7, 6.6, 0.24, 5.0, '#c88c4e');
    F.box(0, 0.76, -0.9, 5.4, 0.10, 3.8, '#c8be74'); // Tatami
    F.box(0, 1.85, -2.7, 5.8, 2.3, 0.20, '#f4ede0');
    buildShoji(F, 0, 1.85, -2.56, 4.4, 1.65, 0.10);
    F.box(-2.8, 1.85, -0.9, 0.20, 2.3, 3.6, '#f4ede0');
    buildShoji(F, -2.68, 1.85, -0.9, 0.10, 1.50, 2.4, -Math.PI / 2);
    // Front right plaster alcove featuring Round Window (丸窓) with bamboo mullions
    F.box(1.95, 1.85, 0.92, 1.85, 2.25, 0.18, '#f4ede0');
    F.detail(1.95, 1.92, 1.03, 1.12, 1.12, 0.09, '#4c301c');
    F.detail(1.95, 1.92, 1.05, 0.92, 0.92, 0.10, '#ffe49c', 1.65);
    for (const mx of [-0.22, 0, 0.22]) F.detail(1.95 + mx, 1.92, 1.11, 0.05, 0.92, 0.04, '#8a7a42');
    F.detail(1.95, 1.92, 1.11, 0.92, 0.05, 0.04, '#8a7a42');
    for (const px of [-2.8, 0.95, 2.8]) for (const pz of [-2.7, 1.1]) {
      F.box(px, 1.85, pz, 0.22, 2.4, 0.22, '#6e4526');
    }
    const teaPt = F.pt(-0.6, 0.85, -0.7);
    Scene.seatSpots.push({ x: teaPt[0], y: teaPt[1], z: teaPt[2], yaw, mode: 1, label: name, occupiedBy: null });

    // Delicate Hinoki-bark roof with exposed rafters
    for (let rx = -3.2; rx <= 3.2; rx += 0.64) {
      F.detail(rx, 2.98, 1.38, 0.10, 0.10, 0.92, '#6d4528');
    }
    buildRoof(F, 3.05, 3.3, 2.5, 5, pal, season, { form: 'irimoya', eaveX: 0.78, eaveZ: 0.78, goldCaps: false });
    F.light(0, 2.0, 0.2, 1.0, 0.80, 0.42, 14, true);
    F.collider(4.6, 4.6, 0.35);
    const doorP = F.pt(0, 1.2, 4.5);
    Scene.enterableBuildings.push({ name, interiorType: 'teahouse', variant: 'sukiya', twoStory: false, norenHex: '#7d5236', seed: opts.seed || 9105, cx, cy: y0 + 2.4, cz, doorX: doorP[0], doorY: doorP[1], doorZ: doorP[2], radius: 5.5 });
  }

  // 6) Bottom-Right: Izakaya Tavern (大衆居酒屋 — Indigo Roof, White Noren, Red Chochin Lanterns, Crate & Sake Barrels)
  function buildIzakayaTavern(cx, baseY, cz, yaw, season, opts = {}) {
    const y0 = baseY + 1.0;
    const F = makeFrame(cx, y0, cz, yaw);
    const pal = ROOF_PALETTES[0];
    const name = opts.name || 'ひだまり大衆居酒屋';
    buildSquareDioramaBase(F, 5.2, season, 'stone');

    // Timber-framed plaster tavern body + glowing wooden slatted doors + side lattice window
    F.box(0, 1.95, -0.4, 6.8, 3.2, 4.8, '#f4ede0');
    buildShoji(F, 0, 1.35, 2.02, 3.8, 2.1, 0.14);
    buildShoji(F, 3.42, 1.65, -0.2, 0.14, 1.35, 2.4, Math.PI / 2);
    buildShoji(F, -3.42, 1.65, -0.2, 0.14, 1.35, 2.4, -Math.PI / 2);
    for (const px of [-3.4, -1.9, 1.9, 3.4]) {
      F.box(px, 1.95,  2.02, 0.24, 3.25, 0.24, '#5a3820');
      F.box(px, 1.95, -2.80, 0.24, 3.25, 0.24, '#5a3820');
    }
    // Crisp White 3-Panel Noren + Bright Red Paper Lanterns (赤提灯)!
    buildNoren(F, 0, 2.81, 2.42, 3.27, 0.78, '#faf6ec');
    for (const x of [-2.45, 2.45]) buildPaperLantern(F, x, 2.34, 2.60, 0.43, 0.64, '#e86446', 0.23);
    // Front-Left Wooden Crate & Front-Right 3 Stacked Sake Barrels (菰樽)
    buildWoodCrate(F, -2.45, 0.28, 2.95, 0.73);
    for (const [bx, by, bc] of [[3.55, 0.62, '#355588'], [3.55, 0.62, '#2d5a42'], [3.55, 1.26, '#c9382b']]) {
      const bz = bc === '#2d5a42' ? 2.4 : 3.2;
      const bzz = bc === '#c9382b' ? 2.8 : bz;
      buildSakeBarrel(F, bx, by, bzz, 0.66, bc);
    }

    buildWallTrim(F, 0, 2.00, 3.4, 1.98, 0.34, 3.36);
    buildSteppedEaveAwning(F, 0, 2.98, 2.52, 6.25, 0.87, pal, season);
    buildEngawa(F, 0, 2.42, 3.50, 0.72, 0.28, 0.26);
    buildShopSign(F, 2.03, 0.28, 3.13, '#ad4736');
    buildRoof(F, 3.60, 3.5, 2.6, 5, pal, season, { form: 'kirizuma', goldCaps: false, eaveX: 0.7, eaveZ: 0.7 });
    const keeperP = F.pt(0, 0.30, 1.4);
    const custP = F.pt(0, 0.02, 4.4);
    Scene.workStations.push({
      kind: 'stall', stallKind: 'sake', label: name,
      x: keeperP[0], y: keeperP[1], z: keeperP[2], yaw,
      role: '大将', shirt: '#2b3e5c', obi: '#faf6ec', hat: 0, sales: 0,
      customers: [{ x: custP[0], y: custP[1], z: custP[2], yaw: yaw + Math.PI, occupiedBy: null }],
    });
    F.light(0, 2.5, 2.8, 1.0, 0.56, 0.24, 16, true);
    F.collider(4.6, 4.6, 0.35);
    const doorP = F.pt(0, 1.2, 4.5);
    Scene.enterableBuildings.push({ name, interiorType: 'soba', variant: 'izakaya', twoStory: false, norenHex: '#faf6ec', seed: 9106, cx, cy: y0 + 2.5, cz, doorX: doorP[0], doorY: doorP[1], doorZ: doorP[2], radius: 5.5 });
  }

  // =========================================================================
  // 6 BESPOKE SACRED, GATE, TURRET & WATCHTOWER BUILDINGS (Design Sheet #3)
  // =========================================================================

  // 1) Top-Left: Shourou Bell Tower (鐘楼 — Stone Platform, Railings, Hanging Bronze Bell, Indigo Roof & Gold Onigawara)
  function buildShourouBellTower(cx, baseY, cz, yaw, season, opts = {}) {
    const y0 = baseY + 1.0;
    const F = makeFrame(cx, y0, cz, yaw);
    const pal = ROOF_PALETTES[0];
    const name = opts.name || '古都の鐘楼';
    buildSquareDioramaBase(F, 5.2, season, 'stone');

    // Raised stone platform (基壇) + front stone steps + wooden railings
    F.box(0, 0.68, -0.4, 6.4, 0.85, 6.2, '#b8b0a0');
    F.box(0, 0.56,  3.0, 2.0, 0.52, 0.8, '#c6beae');
    F.box(0, 0.36,  3.6, 2.0, 0.32, 0.7, '#d2cab8');
    for (const sx of [-2.0, 2.0]) F.box(sx, 1.32, 2.5, 1.6, 0.44, 0.14, '#a67440');
    // 4 Angled Timber Posts + Hanging Bronze Bell + Battering Ram (撞木)
    for (const px of [-2.0, 2.0]) for (const pz of [-2.2, 1.4]) {
      F.box(px, 2.65, pz, 0.34, 3.2, 0.34, '#8c5228');
    }
    F.box(0, 2.85, -0.4, 1.45, 1.85, 1.45, '#3e6258'); // Bronze bell
    F.box(0, 2.15, -0.4, 1.65, 0.35, 1.65, '#325248');
    F.box(0, 2.55,  1.05, 0.24, 0.24, 1.8, '#8c5a32'); //撞木
    // Autumn maple on right
    F.box(3.8, 0.85, 2.6, 0.32, 1.1, 0.32, '#5c3a20');
    F.box(3.8, 1.55, 2.6, 1.3, 0.9, 1.3, '#e26a24');

    buildRoof(F, 4.30, 3.2, 2.8, 5, pal, season, { form: 'irimoya', goldCaps: true, eaveX: 0.9, eaveZ: 0.9 });
    F.light(0, 2.6, 0.4, 1.0, 0.80, 0.42, 14, true);
    F.collider(4.6, 4.6, 0.35);
    const doorP = F.pt(0, 1.2, 4.5);
    Scene.enterableBuildings.push({ name, interiorType: 'shrine', variant: 'shourou', twoStory: false, norenHex: '#3e6258', seed: 9201, cx, cy: y0 + 2.8, cz, doorX: doorP[0], doorY: doorP[1], doorZ: doorP[2], radius: 5.5 });
  }

  // 2) Top-Middle: Vermilion Romon Gate (朱塗りの楼門 — 2-Story Vermilion Gate, Green Screens, 2F Balcony, Indigo Roof & Gold Onigawara)
  function buildVermilionRomonGate(cx, baseY, cz, yaw, season, opts = {}) {
    const y0 = baseY + 1.0;
    const F = makeFrame(cx, y0, cz, yaw);
    const pal = ROOF_PALETTES[0];
    const name = opts.name || '朱塗りの楼門';
    buildSquareDioramaBase(F, 5.2, season, 'stone');

    // 1F Vermilion Pillars + White Plaster + Green Lattice Screens + Central Pass-Through
    F.box(-2.35, 1.85, -0.3, 2.1, 3.1, 3.6, '#f4ede0');
    F.box( 2.35, 1.85, -0.3, 2.1, 3.1, 3.6, '#f4ede0');
    for (const px of [-3.4, -1.25, 1.25, 3.4]) for (const pz of [-2.1, 1.5]) {
      F.box(px, 1.85, pz, 0.28, 3.2, 0.28, '#c9382b');
    }
    F.box(-2.35, 1.35, 1.56, 1.4, 1.6, 0.14, '#368a46'); // Green lattice
    F.box( 2.35, 1.35, 1.56, 1.4, 1.6, 0.14, '#368a46');
    buildRoof(F, 3.45, 3.6, 2.1, 3, pal, season, { form: 'irimoya', goldCaps: false, eaveX: 0.75, eaveZ: 0.75 });

    // 2F Balcony + Vermilion Railings + Glowing Shoji + Crown Roof
    F.box(0, 5.15, -0.3, 5.6, 1.8, 3.0, '#f4ede0');
    buildShoji(F, 0, 5.15, 1.22, 3.2, 1.2, 0.14);
    F.box(0, 4.75,  1.85, 6.2, 0.55, 0.14, '#c9382b'); // 2F balcony rail
    F.box(0, 5.35,  1.32, 0.65, 0.52, 0.10, '#f4ca4c', 0.45); // Gold plaque
    // Autumn maple on right
    F.box(4.0, 0.85, 2.4, 0.32, 1.1, 0.32, '#5c3a20');
    F.box(4.0, 1.55, 2.4, 1.3, 0.9, 1.3, '#e26a24');

    buildRoof(F, 6.10, 3.2, 2.0, 5, pal, season, { form: 'irimoya', goldCaps: true, eaveX: 0.85, eaveZ: 0.85 });
    F.light(0, 2.6, 2.2, 1.0, 0.76, 0.38, 16, true);
    F.collider(4.6, 4.6, 0.35);
    const doorP = F.pt(0, 1.2, 4.5);
    Scene.enterableBuildings.push({ name, interiorType: 'shrine', variant: 'romon', twoStory: true, norenHex: '#c9382b', seed: 9202, cx, cy: y0 + 3.4, cz, doorX: doorP[0], doorY: doorP[1], doorZ: doorP[2], radius: 5.5 });
  }

  // 3) Top-Right: Inari Hill Shrine (稲荷社と石段 — Front Torii, White Fox Statues, Stone Steps & Hilltop Shrine)
  function buildInariHillShrine(cx, baseY, cz, yaw, season, opts = {}) {
    const y0 = baseY + 1.0;
    const F = makeFrame(cx, y0, cz, yaw);
    const name = opts.name || '岩山の稲荷社';
    buildSquareDioramaBase(F, 5.2, season, 'stone');

    // Stepped Rocky Cliff Mound at rear + Stone Stairs ascending
    F.box(1.4, 1.35, -1.6, 6.4, 2.2, 5.6, '#8e8d88');
    F.box(1.6, 2.55, -2.0, 5.2, 0.4, 4.4, season === 3 ? '#e4edf6' : '#6ab246');
    for (let si = 0; si < 5; si++) {
      F.box(-0.4, 0.45 + si * 0.48, 1.4 - si * 0.55, 2.2, 0.48, 0.75, '#c2bab0');
    }
    // Front Vermilion Torii Gate + Pair of White Fox Statues (狐像)
    F.box(-1.6, 1.55, 2.4, 0.24, 2.6, 0.24, '#cf3a2c');
    F.box( 0.8, 1.55, 2.4, 0.24, 2.6, 0.24, '#cf3a2c');
    F.box(-0.4, 2.85, 2.4, 3.4, 0.28, 0.36, '#382a24');
    F.box(-0.4, 2.45, 2.4, 2.8, 0.18, 0.24, '#cf3a2c');
    for (const fx of [-2.8, 1.9]) {
      F.box(fx, 0.65, 3.2, 0.92, 0.78, 0.92, '#b0aaa0');
      F.box(fx, 1.32, 3.2, 0.52, 0.65, 0.62, '#f5f2ea');
      F.box(fx, 1.78, 3.2, 0.46, 0.42, 0.48, '#f5f2ea');
    }
    // Hilltop Vermilion Inari Shrine + Copper-Red Roof + Autumn Maple
    F.box(0.6, 3.75, -2.2, 2.8, 2.0, 2.4, '#cf3a2c');
    buildShoji(F, 0.6, 3.65, -0.96, 1.2, 1.4, 0.14);
    buildRoof(F, 4.80, 1.7, 1.5, 4, { r1: '#a83c28', r2: '#882e1e', ridge: '#682014', gold: false }, season, { form: 'kirizuma', eaveX: 0.6, eaveZ: 0.6 });
    F.box(3.8, 3.15, -0.6, 0.30, 1.0, 0.30, '#5c3a20');
    F.box(3.8, 3.75, -0.6, 1.2, 0.8, 1.2, '#e86e24');

    F.light(0.6, 3.8, -0.4, 1.0, 0.76, 0.38, 14, true);
    F.collider(4.6, 4.6, 0.35);
    const doorP = F.pt(-0.4, 1.2, 4.5);
    Scene.enterableBuildings.push({ name, interiorType: 'shrine', variant: 'inariHill', twoStory: false, norenHex: '#cf3a2c', seed: 9203, cx, cy: y0 + 3.2, cz, doorX: doorP[0], doorY: doorP[1], doorZ: doorP[2], radius: 5.5 });
  }

  // 4) Bottom-Left: Chozuya Purification Pavilion (手水舎 — Vermilion Pillars, Stone Basin, Turquoise Water, Bamboo Spout & Indigo Roof)
  function buildChozuyaPavilion(cx, baseY, cz, yaw, season, opts = {}) {
    const y0 = baseY + 1.0;
    const F = makeFrame(cx, y0, cz, yaw);
    const pal = ROOF_PALETTES[0];
    const name = opts.name || '清めの手水舎';
    buildSquareDioramaBase(F, 5.2, season, 'stone');

    // 4 Vermilion Pillars + Crossbeams
    for (const px of [-2.4, 2.4]) for (const pz of [-2.0, 1.6]) {
      F.box(px, 2.05, pz, 0.28, 3.5, 0.28, '#cf3a2c');
    }
    F.box(0, 3.55,  1.6, 5.2, 0.22, 0.24, '#cf3a2c');
    F.box(0, 3.55, -2.0, 5.2, 0.22, 0.24, '#cf3a2c');
    // Central Stone Water Basin (手水鉢) + Turquoise Water + Bamboo Spout + Ladles
    F.box(0, 0.42, -0.2, 3.4, 0.26, 2.6, '#7a8088');
    F.box(0, 0.95, -0.2, 2.5, 0.95, 1.6, '#b8b2a6');
    F.box(0, 1.44, -0.2, 2.0, 0.14, 1.15, '#48d6ec', 0.28);
    F.box(1.1, 1.65, -0.8, 0.22, 1.1, 0.22, '#6cb444');
    F.box(0.8, 1.75, -0.6, 0.65, 0.14, 0.14, '#7cc450');
    F.box(-0.3, 1.54, -0.2, 0.16, 0.08, 1.5, '#d8aa66'); // Wooden ladle
    // Autumn maple on right
    F.box(3.8, 0.85, 2.6, 0.30, 1.0, 0.30, '#5c3a20');
    F.box(3.8, 1.50, 2.6, 1.2, 0.85, 1.2, '#e26a24');

    buildRoof(F, 3.80, 2.9, 2.2, 5, pal, season, { form: 'kirizuma', goldCaps: false, eaveX: 0.75, eaveZ: 0.75 });
    F.light(0, 2.6, 0.4, 0.85, 0.95, 0.95, 14, true);
    F.collider(4.6, 4.6, 0.35);
    const doorP = F.pt(0, 1.2, 4.5);
    Scene.enterableBuildings.push({ name, interiorType: 'shrine', variant: 'chozuya', twoStory: false, norenHex: '#cf3a2c', seed: 9204, cx, cy: y0 + 2.5, cz, doorX: doorP[0], doorY: doorP[1], doorZ: doorP[2], radius: 5.5 });
  }

  // 5) Bottom-Middle: Corner Yagura Castle Turret (石垣の隅櫓 — Battered Stone Wall Base, 2-Tier White Turret, Indigo Roof & Gold Onigawara)
  function buildCornerYaguraTurret(cx, baseY, cz, yaw, season, opts = {}) {
    if (isMainIsland(cx, cz) && H.MasterMainCornerYagura && H.MasterMainCornerYagura.build) return H.MasterMainCornerYagura.build(cx, baseY, cz, yaw, season, opts);
    const y0 = baseY + 1.0;
    const F = makeFrame(cx, y0, cz, yaw);
    const pal = ROOF_PALETTES[0];
    const name = opts.name || '石垣の隅櫓';
    if (!opts.civic) buildSquareDioramaBase(F, 5.2, season, 'stone');

    // Tall Battered Stone Castle Wall (石垣)
    for (let st = 0; st < 4; st++) {
      const sw = 7.4 - st * 0.45;
      F.box(0, 0.65 + st * 0.75, -0.2, sw, 0.78, sw - 0.6, st % 2 === 0 ? '#98948c' : '#8a867e');
    }
    // 1F White Plaster Turret + Dark Timber Wainscoting + Glowing Lattice Windows
    F.box(0, 4.25, -0.2, 5.6, 2.1, 4.8, '#f6f2e8');
    F.box(0, 3.55, -0.2, 5.74, 0.68, 4.94, '#5a3a22');
    buildShoji(F, 0, 4.35, 2.22, 1.6, 0.95, 0.14);
    buildShoji(F, 2.82, 4.35, -0.2, 0.14, 0.95, 1.6, Math.PI / 2);
    buildShoji(F, -2.82, 4.35, -0.2, 0.14, 0.95, 1.6, -Math.PI / 2);
    buildRoof(F, 5.35, 3.0, 2.6, 3, pal, season, { form: 'irimoya', goldCaps: false, eaveX: 0.7, eaveZ: 0.7 });

    // 2F Top Turret + Crown Roof with Golden Onigawara
    F.box(0, 7.05, -0.2, 3.8, 1.6, 3.2, '#f6f2e8');
    buildShoji(F, 0, 7.05, 1.42, 1.4, 0.85, 0.14);
    buildRoof(F, 7.90, 2.1, 1.8, 4, pal, season, { form: 'irimoya', goldCaps: true, eaveX: 0.7, eaveZ: 0.7 });

    // Crimson Maple at front-left corner
    F.box(-3.8, 0.95, 2.8, 0.34, 1.3, 0.34, '#5c3a20');
    F.box(-3.8, 1.85, 2.8, 1.6, 1.1, 1.6, '#d93226');

    F.light(0, 4.5, 2.8, 1.0, 0.80, 0.42, 15, true);
    F.collider(4.6, 4.6, 0.35);
    const doorP = F.pt(0, 1.2, 4.5);
    Scene.enterableBuildings.push({ name, interiorType: 'castle', variant: 'yaguraTurret', twoStory: true, norenHex: '#2e4c7c', seed: 9205, cx, cy: y0 + 4.0, cz, doorX: doorP[0], doorY: doorP[1], doorZ: doorP[2], radius: 5.5 });
  }

  // 6) Bottom-Right: Wooden Fire Watchtower (木造の火の見櫓 — Tapered Timber Frame, Ladder, Lookout Platform, Bell & Indigo Roof)
  function buildFireWatchtower(cx, baseY, cz, yaw, season, opts = {}) {
    const y0 = baseY + 1.0;
    const F = makeFrame(cx, y0, cz, yaw);
    const pal = ROOF_PALETTES[0];
    const name = opts.name || '木造の火の見櫓';
    buildSquareDioramaBase(F, 5.2, season, 'earth');

    // 4 Tapered Timber Legs + Cross Braces
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      F.box(sx * 1.45, 3.25, sz * 1.45, 0.30, 6.0, 0.30, '#8c5a32', 0, 0, sz * 0.08, -sx * 0.08);
    }
    for (const by of [1.8, 3.6, 5.2]) {
      const bw = 3.2 - by * 0.14;
      F.box(0, by,  bw * 0.45, bw, 0.16, 0.16, '#7a4d28');
      F.box(0, by, -bw * 0.45, bw, 0.16, 0.16, '#7a4d28');
      F.box( bw * 0.45, by, 0, 0.16, 0.16, bw, '#7a4d28');
      F.box(-bw * 0.45, by, 0, 0.16, 0.16, bw, '#7a4d28');
    }
    // Front Climbing Ladder (梯子)
    F.box(-0.36, 3.25, 1.85, 0.10, 6.2, 0.10, '#a87440', 0, 0, 0.12);
    F.box( 0.36, 3.25, 1.85, 0.10, 6.2, 0.10, '#a87440', 0, 0, 0.12);
    for (let ly = 0.6; ly <= 5.8; ly += 0.55) {
      F.box(0, ly, 2.20 - ly * 0.12, 0.72, 0.08, 0.08, '#c28c4e');
    }
    // Upper Lookout Platform + Railings + Hanging Fire Bell (半鐘) + Lantern
    F.box(0, 6.15, 0, 2.8, 0.24, 2.8, '#9c6838');
    for (const [rx, rz, rw, rd] of [[0, 1.32, 2.8, 0.14], [0, -1.32, 2.8, 0.14], [1.32, 0, 0.14, 2.8], [-1.32, 0, 0.14, 2.8]]) {
      F.box(rx, 6.65, rz, rw, 0.75, rd, '#7a4d28');
    }
    for (const px of [-1.05, 1.05]) for (const pz of [-1.05, 1.05]) {
      F.box(px, 7.25, pz, 0.20, 2.0, 0.20, '#6e4526');
    }
    F.box(0, 7.35, 0, 0.68, 0.85, 0.68, '#425e54'); // Fire bell
    F.box(1.15, 7.45, 1.15, 0.30, 0.42, 0.30, '#ffea9c', 2.0);
    // Autumn orange maple on left
    F.box(-3.6, 0.85, 2.2, 0.32, 1.1, 0.32, '#5c3a20');
    F.box(-3.6, 1.55, 2.2, 1.4, 0.95, 1.4, '#e86e24');

    buildRoof(F, 8.25, 1.35, 1.35, 4, pal, season, { form: 'kirizuma', goldCaps: false, eaveX: 0.55, eaveZ: 0.55 });
    F.light(0, 7.4, 0.8, 1.0, 0.80, 0.42, 16, true);
    F.collider(4.2, 4.2, 0.35);
    const doorP = F.pt(0, 1.2, 4.5);
    Scene.enterableBuildings.push({ name, interiorType: 'pagoda', variant: 'fireTower', twoStory: true, norenHex: '#8c5a32', seed: 9206, cx, cy: y0 + 5.0, cz, doorX: doorP[0], doorY: doorP[1], doorZ: doorP[2], radius: 5.5 });
  }

  // =========================================================================
  // 6 BESPOKE WATERFRONT, WATERMILL, FARMHOUSE & WINDMILL BUILDINGS (Sheet #4)
  // =========================================================================

  // 1) Top-Left: Funaya Boathouse (海辺の舟屋 — Teal Roof, Water Slip, Moored Rowboat, Ladder & Hanging Nets)
  function buildFunayaBoathouse(cx, baseY, cz, yaw, season, opts = {}) {
    const y0 = baseY + 1.0;
    const F = makeFrame(cx, y0, cz, yaw);
    const pal = ROOF_PALETTES[1]; // Teal-green
    const name = opts.name || '海辺の舟屋';
    buildSquareDioramaBase(F, 5.2, season, 'stone');

    // Front turquoise water slip & wooden boat garage + moored rowboat!
    F.box(-1.6, 0.24, 3.2, 5.2, 0.14, 3.4, '#42c4dc', 0.18);
    F.box(-1.6, 0.42, 2.5, 1.35, 0.36, 2.5, '#a8703c'); // Boat hull
    F.box(-1.6, 0.56, 2.5, 0.95, 0.12, 1.8, '#8a582c');
    F.box(-3.8, 0.52, 2.6, 1.1, 0.44, 1.8, '#b88248'); // Small dock
    // 2-Story Timber Boathouse Body + 1F & 2F Teal Stepped Roofs
    F.box(0.6, 1.95, -1.2, 6.2, 3.1, 4.4, '#6e4c30');
    F.box(-1.2, 1.35, 1.0, 2.4, 2.0, 0.2, '#28221e'); // Open boat bay
    buildShoji(F, 1.8, 1.65, 1.02, 1.6, 1.2, 0.14);
    buildSteppedEaveAwning(F, 0.6, 2.65, 1.55, 6.6, 1.1, pal, season, '#4a2e1c');
    F.box(0.6, 3.95, -1.2, 5.4, 1.6, 3.6, '#7a5436');
    buildShoji(F, 0.6, 3.95, 0.62, 3.2, 1.0, 0.14);
    buildRoof(F, 4.80, 2.9, 2.0, 5, pal, season, { form: 'kirizuma', goldCaps: false, eaveX: 0.75, eaveZ: 0.75 });
    // Leaning ladder & hanging fishing nets on right
    F.box(2.2, 1.65, 1.55, 0.8, 2.6, 0.14, '#b88248', 0, 0, -0.22);
    for (const nx of [3.2, 4.0]) {
      F.box(nx, 1.45, 2.2, 0.62, 0.95, 0.14, '#b8c4bc');
    }

    F.light(1.2, 2.4, 1.8, 1.0, 0.80, 0.42, 15, true);
    F.collider(4.6, 4.6, 0.35);
    const doorP = F.pt(1.2, 1.2, 4.5);
    Scene.enterableBuildings.push({ name, interiorType: 'kominka', variant: 'funayaHut', twoStory: true, norenHex: '#247d7a', seed: 9301, cx, cy: y0 + 2.8, cz, doorX: doorP[0], doorY: doorP[1], doorZ: doorP[2], radius: 5.5 });
  }

  // 2) Top-Middle: Watermill Millhouse (水車小屋 — Stone Water Channel, Rotating Waterwheel, Rice Sacks & Dark Roof)
  function buildWatermillMillhouse(cx, baseY, cz, yaw, season, opts = {}) {
    if (isMainIsland(cx, cz) && H.MasterMainEmeraldWatermill && H.MasterMainEmeraldWatermill.build) return H.MasterMainEmeraldWatermill.build(cx, baseY, cz, yaw, season, opts);
    const y0 = baseY + 1.0;
    const F = makeFrame(cx, y0, cz, yaw);
    const name = opts.name || '清流の水車小屋';
    if (!opts.royal) buildSquareDioramaBase(F, 5.2, season, 'earth');

    // Stone-walled Turquoise Water Channel on right + Rotating Waterwheel (centered in channel at x = 3.35, clear of millhouse wall!)
    F.box(3.3, 0.36, 0.0, 1.8, 0.36, 9.8, '#46c8e4', 0.22);
    F.box(4.3, 0.65, 0.0, 0.55, 0.85, 9.8, '#98948c');
    F.box(2.3, 0.65, 0.0, 0.55, 0.85, 9.8, '#98948c');
    const wp = F.pt(3.35, 2.1, -0.4);
    Scene.waterwheels.push({ x: wp[0], y: wp[1] + (opts.royal ? 0.53 : 0), z: wp[2], yaw: yaw + Math.PI * 0.5, scale: opts.royal ? 1.29 : 1 });

    // Millhouse Body + Centered Dark Cedar-Charcoal Stepped Roof + Rice Sacks
    F.box(-0.8, 1.85, -0.6, 4.8, 3.0, 4.8, '#f0e6d2');
    for (const px of [-3.2, -0.8, 1.6]) F.box(px, 1.85, 1.82, 0.22, 3.05, 0.22, '#4c301c');
    buildShoji(F, -1.6, 1.35, 1.84, 1.4, 1.9, 0.14);
    buildSteppedEaveAwning(F, -1.6, 2.45, 2.25, 2.0, 0.85, { r1: '#3a322e', r2: '#2a2420' }, season, '#4c301c');
    const [mrx, mry, mrz] = F.pt(-0.8, 0, -0.6);
    const millRoofF = makeFrame(mrx, mry, mrz, yaw);
    buildRoof(millRoofF, 3.40, 2.5, 2.5, 5, { r1: '#3a322e', r2: '#2a2420', ridge: '#1d1816', gold: false }, season, { form: 'kirizuma', eaveX: 0.6, eaveZ: 0.6 });
    // Rice sacks (米袋) & firewood
    for (const [rx, rz] of [[-2.8, 2.8], [-2.1, 3.1], [0.4, 2.6], [1.1, 2.8]]) {
      F.box(rx, 0.58, rz, 0.54, 0.62, 0.54, '#dcc696');
    }

    F.light(-1.4, 2.2, 2.2, 1.0, 0.80, 0.42, 14, true);
    F.collider(4.6, 4.6, 0.35);
    const doorP = F.pt(-1.4, 1.2, 4.5);
    Scene.enterableBuildings.push({ name, interiorType: 'kominka', variant: 'watermillHut', twoStory: false, norenHex: '#3a322e', seed: 9302, cx, cy: y0 + 2.5, cz, doorX: doorP[0], doorY: doorP[1], doorZ: doorP[2], radius: 5.5 });
  }

  // 3) Top-Right: Thatched Farmhouse (茅葺き里山民家 — Steep Thatch Roof, Persimmons, Firewood, Engawa & Garden)
  function buildThatchFarmhouse(cx, baseY, cz, yaw, season, opts = {}) {
    const y0 = baseY + 1.0;
    const F = makeFrame(cx, y0, cz, yaw);
    const name = opts.name || '干し柿の茅葺き民家';
    buildSquareDioramaBase(F, 5.2, season, 'earth');

    // Garden vegetable patch + wooden fence + green tree on front-left
    F.box(-1.6, 0.32, 3.2, 2.2, 0.14, 1.6, '#6e4a2c');
    for (const vx of [-2.2, -1.6, -1.0]) for (const vz of [2.8, 3.6]) F.box(vx, 0.52, vz, 0.32, 0.28, 0.32, '#5cb244');
    F.box(-4.1, 1.25, 1.6, 0.34, 1.8, 0.34, '#5c3a20');
    F.box(-4.1, 2.35, 1.6, 1.5, 1.2, 1.5, '#68b644');

    // Timber & Plaster Farmhouse + Engawa + Glowing Shoji + Hanging Orange Persimmons (干し柿)!
    F.box(0.4, 1.80, -0.8, 5.8, 2.8, 4.4, '#f2e8d4');
    F.box(0.4, 0.58,  1.75, 5.8, 0.20, 0.95, '#b88248'); // Engawa
    buildShoji(F, 0.4, 1.65, 1.42, 3.6, 1.9, 0.14);
    for (let px = -1.2; px <= 2.0; px += 0.65) {
      F.box(px, 2.75, 1.68, 0.22, 0.28, 0.22, '#e8681c'); // Dried persimmons
    }
    // Stacked firewood on right wall
    for (let fy = 0; fy < 3; fy++) F.box(3.6, 0.48 + fy * 0.24, -0.6, 0.72, 0.22, 2.8, fy % 2 === 0 ? '#8c5a34' : '#6c4224');

    buildRoof(F, 3.25, 3.1, 2.4, 6, { r1: '#d4ab62', r2: '#be944c', ridge: '#8c662e', gold: false }, season, { form: 'gassho', layers: 7 });
    F.light(0.4, 2.2, 2.2, 1.0, 0.80, 0.42, 14, true);
    F.collider(4.6, 4.6, 0.35);
    const doorP = F.pt(0.4, 1.2, 4.5);
    Scene.enterableBuildings.push({ name, interiorType: 'kominka', variant: 'thatchFarm', twoStory: false, norenHex: '#d4ab62', seed: 9303, cx, cy: y0 + 2.8, cz, doorX: doorP[0], doorY: doorP[1], doorZ: doorP[2], radius: 5.5 });
  }

  // 4) Bottom-Left: Fisherman's Drying Hut (漁師の干物小屋 — Wooden Pier, Barrels, Fish Crates, Drying Rack & Slate Roof)
  function buildFishermanDryingHut(cx, baseY, cz, yaw, season, opts = {}) {
    const y0 = baseY + 1.0;
    const F = makeFrame(cx, y0, cz, yaw);
    const pal = ROOF_PALETTES[5]; // Slate
    const name = opts.name || '漁師の干物小屋';
    buildSquareDioramaBase(F, 5.2, season, 'stone');

    // Front water edge + Wooden Pier with Barrels
    F.box(-0.8, 0.22, 4.1, 8.2, 0.14, 1.8, '#42c4dc', 0.18);
    F.box(-1.2, 0.56, 3.6, 5.6, 0.22, 1.6, '#a87440');
    for (const bx of [-0.2, 0.6]) F.box(bx, 0.98, 3.6, 0.62, 0.68, 0.62, '#8c5a32');

    // Weathered Wood-Plank Hut + Slate Roof + Fish Crates + Drying Fish Rack!
    F.box(-0.6, 1.85, -0.8, 5.6, 3.0, 4.4, '#7d624a');
    buildShoji(F, -0.6, 1.45, 1.42, 1.6, 2.0, 0.14);
    buildSteppedEaveAwning(F, -0.6, 2.45, 1.85, 2.2, 0.85, pal, season, '#4a3828');
    buildRoof(F, 3.40, 3.0, 2.4, 5, pal, season, { form: 'kirizuma', goldCaps: false, eaveX: 0.7, eaveZ: 0.7 });

    // Wooden fish crates with silver-blue fish + Drying rack with hanging fish
    for (const [cx2, cz2] of [[-2.8, 2.2], [-2.8, 1.4], [-0.4, 2.2]]) {
      F.box(cx2, 0.56, cz2, 0.78, 0.42, 0.62, '#b88248');
      F.box(cx2, 0.78, cz2, 0.62, 0.10, 0.46, '#7ea8cc');
    }
    F.box(3.3, 1.15, 1.4, 0.12, 1.6, 2.4, '#6e4526');
    for (let fi = 0; fi < 4; fi++) F.box(3.3, 1.35, 0.6 + fi * 0.55, 0.18, 0.58, 0.24, '#88b2d6');

    F.light(-0.6, 2.2, 2.2, 1.0, 0.80, 0.42, 14, true);
    F.collider(4.6, 4.6, 0.35);
    const doorP = F.pt(-0.6, 1.2, 4.5);
    Scene.enterableBuildings.push({ name, interiorType: 'kominka', variant: 'fishDryingHut', twoStory: false, norenHex: '#4c5e78', seed: 9304, cx, cy: y0 + 2.5, cz, doorX: doorP[0], doorY: doorP[1], doorZ: doorP[2], radius: 5.5 });
  }

  // 5) Bottom-Middle: Wooden Windmill (木造風車小屋 — Stepped Stone Base, Tapered Tower, Balcony, Lantern & 4 Rotating Sails)
  function buildWoodenWindmill(cx, baseY, cz, yaw, season, opts = {}) {
    const y0 = baseY + 1.0;
    const F = makeFrame(cx, y0, cz, yaw);
    const name = opts.name || '海風の木造風車';
    buildSquareDioramaBase(F, 5.2, season, 'earth');

    // Stepped Grey Stone Foundation + Wooden Ladder
    F.box(0, 0.95, -0.2, 4.8, 1.4, 4.8, '#9c9a94');
    F.box(0, 1.95, -0.2, 4.0, 0.8, 4.0, '#8c8a84');
    F.box(0, 1.35,  2.4, 0.85, 2.2, 0.14, '#8c5a32', 0, 0, 0.18);
    // Tapered Timber Tower + Upper Balcony + Glowing Window + Lantern
    F.box(0, 3.75, -0.2, 3.2, 2.9, 3.2, '#a87442');
    buildShoji(F, 0, 3.65, 1.42, 1.1, 1.4, 0.14);
    F.box(0, 5.35, -0.2, 3.8, 0.24, 3.8, '#8c5a32');
    F.box(1.65, 5.95, 1.45, 0.30, 0.42, 0.30, '#ffea9c', 2.0);
    F.box(0, 6.05, -0.2, 2.4, 1.4, 2.4, '#8c5a32');
    buildRoof(F, 6.80, 1.5, 1.5, 4, { r1: '#9c6c3c', r2: '#7a522c', ridge: '#5c3c1e', gold: false }, season, { form: 'kirizuma', eaveX: 0.5, eaveZ: 0.5 });

    // Register dynamic rotating 4-blade windmill sails with protruding shaft & full clearance!
    F.box(0, 6.2, 1.75, 0.44, 0.44, 1.85, '#6b4024');
    const wp = F.pt(0, 6.2, 2.75);
    Scene.windmills.push({ x: wp[0], y: wp[1], z: wp[2], yaw, scale: 0.72 });

    F.light(0, 5.6, 1.8, 1.0, 0.80, 0.42, 16, true);
    F.collider(4.2, 4.2, 0.35);
    const doorP = F.pt(0, 1.2, 4.5);
    Scene.enterableBuildings.push({ name, interiorType: 'pagoda', variant: 'woodWindmill', twoStory: true, norenHex: '#a87442', seed: 9305, cx, cy: y0 + 3.6, cz, doorX: doorP[0], doorY: doorP[1], doorZ: doorP[2], radius: 5.5 });
  }

  // 6) Bottom-Right: Thatched Pier Hut (茅葺きの舟着き番屋 — L-Pier, Moored Rowboat, Tall Lantern Post & Thatch Roof)
  function buildThatchedPierHut(cx, baseY, cz, yaw, season, opts = {}) {
    const y0 = baseY + 1.0;
    const F = makeFrame(cx, y0, cz, yaw);
    const name = opts.name || '舟着きの茅葺き番屋';
    buildSquareDioramaBase(F, 5.2, season, 'earth');

    // Turquoise Sea Corner + L-Shaped Wooden Pier + Moored Boat + Tall Lantern Post
    F.box(-1.6, 0.22, 3.2, 6.4, 0.14, 3.4, '#42c4dc', 0.18);
    F.box(-0.6, 0.62, 2.6, 3.8, 0.22, 2.2, '#b88248');
    F.box(-1.6, 0.62, 3.6, 1.4, 0.22, 2.2, '#b88248');
    F.box(-3.2, 0.42, 2.8, 1.2, 0.34, 2.2, '#a8703c'); // Moored rowboat
    F.box(-3.2, 1.65, 1.2, 0.18, 2.4, 0.18, '#6e4526');
    F.box(-2.8, 2.55, 1.2, 0.34, 0.46, 0.34, '#ffea9c', 2.0);
    F.box(-1.6, 0.96, 1.6, 0.62, 0.68, 0.62, '#8c5a32'); // Barrel

    // Weathered Plank Pier Hut + Golden Thatch Roof + Bench & Oars
    F.box(1.4, 1.75, -0.6, 4.4, 2.7, 4.2, '#8a6c4e');
    buildShoji(F, 1.4, 1.45, 1.52, 1.5, 1.9, 0.14);
    buildRoof(F, 3.15, 2.4, 2.3, 5, { r1: '#d4ab62', r2: '#be944c', ridge: '#8c662e', gold: false }, season, { form: 'gassho', layers: 6 });

    F.light(-2.4, 2.5, 1.4, 1.0, 0.80, 0.42, 15, true);
    F.collider(4.6, 4.6, 0.35);
    const doorP = F.pt(0.4, 1.2, 4.5);
    Scene.enterableBuildings.push({ name, interiorType: 'kominka', variant: 'pierHut', twoStory: false, norenHex: '#d4ab62', seed: 9306, cx, cy: y0 + 2.5, cz, doorX: doorP[0], doorY: doorP[1], doorZ: doorP[2], radius: 5.5 });
  }

  // =========================================================================
  // 6 BESPOKE PLAZA, MARKET, WELL, NOTICE, BRIDGE & CART DIORAMAS (Sheet #5)
  // =========================================================================

  // 1) Top-Left: Twin Market Stall Plaza (朝市の青果屋台 — Navy & Yellow Striped Awnings, Crates, Signs & Lantern)
  function buildTwinMarketStallPlaza(cx, baseY, cz, yaw, season, opts = {}) {
    const y0 = baseY + 1.0;
    const F = makeFrame(cx, y0, cz, yaw);
    const name = opts.name || '朝市の青果屋台';
    buildSquareDioramaBase(F, 5.2, season, 'stone');

    // Left Stall (Navy-White Striped Awning) + Right Stall (Yellow-White Striped Awning)
    const buildMiniStall = (sx, sz, col1, col2, syaw) => {
      const SF = makeFrame(...F.pt(sx, 0, sz), yaw + syaw);
      SF.box(0, 0.72, 0, 2.8, 0.78, 1.3, '#8c5a34');
      for (const px of [-1.25, 1.25]) for (const pz of [-0.55, 0.55]) {
        SF.box(px, 1.45, pz, 0.14, 2.2, 0.14, '#5c3a20');
      }
      for (let i = 0; i < 6; i++) {
        SF.box(-1.15 + i * 0.46, 2.55, 0.1, 0.46, 0.16, 1.85, i % 2 === 0 ? col1 : col2, 0, 0, 0.18);
      }
      // Produce crates on counter
      SF.box(-0.7, 1.22, 0.1, 0.8, 0.24, 0.65, '#4aa83c');
      SF.box( 0.3, 1.22, 0.1, 0.8, 0.24, 0.65, '#e84c38');
    };
    buildMiniStall(-1.5, -1.2, '#355588', '#faf6ec', 0);
    buildMiniStall( 2.1, -0.4, '#e6b832', '#faf6ec', -Math.PI * 0.35);

    // Front produce crates, A-frame signboards & glowing street lantern
    F.box(-1.6, 0.52, 1.6, 1.1, 0.44, 0.85, '#b88248');
    F.box(-1.6, 0.76, 1.6, 0.9, 0.12, 0.68, '#e84c38');
    F.box(-2.8, 0.65, 1.8, 0.65, 0.75, 0.12, '#e8dcc0'); // Signboard
    F.box( 0.8, 0.65, 1.8, 0.65, 0.75, 0.12, '#2d4a3c');
    F.box(-3.9, 1.15, 2.6, 0.22, 1.8, 0.22, '#5c3a20');
    F.box(-3.9, 2.05, 2.6, 0.52, 0.58, 0.52, '#ffea9c', 2.0);

    const kp = F.pt(-1.5, 0.3, -0.2);
    const cp = F.pt(-1.0, 0.02, 3.6);
    Scene.workStations.push({
      kind: 'stall', stallKind: 'produce', label: name,
      x: kp[0], y: kp[1], z: kp[2], yaw,
      role: '八百屋', shirt: '#3a7a4c', obi: '#f5e4b8', hat: 1, sales: 0,
      customers: [{ x: cp[0], y: cp[1], z: cp[2], yaw: yaw + Math.PI, occupiedBy: null }],
    });
    F.light(-2.0, 2.2, 2.2, 1.0, 0.80, 0.42, 14, true);
    F.collider(4.2, 4.2, 0.35);
    const doorP = F.pt(0, 1.2, 4.5);
    Scene.enterableBuildings.push({ name, interiorType: 'teahouse', variant: 'twinMarketPlaza', twoStory: false, norenHex: '#355588', seed: 9401, cx, cy: y0 + 2.0, cz, doorX: doorP[0], doorY: doorP[1], doorZ: doorP[2], radius: 5.2 });
  }

  // 2) Top-Middle: Lantern Crossroad Plaza (石灯籠と道標の辻 — Twin Stone Lanterns, Wayfinding Posts & Tall Streetlamp)
  function buildLanternCrossroadPlaza(cx, baseY, cz, yaw, season, opts = {}) {
    const y0 = baseY + 1.0;
    const F = makeFrame(cx, y0, cz, yaw);
    const name = opts.name || '石灯籠と道標の辻';
    buildSquareDioramaBase(F, 5.2, season, 'stone');

    // Crossroad stone paving
    F.box(0, 0.26, 0, 9.6, 0.10, 2.6, '#d4cbba');
    F.box(0, 0.26, 0, 2.6, 0.10, 9.6, '#d4cbba');
    // Twin Sculpted Stone Lanterns
    for (const [lx, lz] of [[-2.4, -2.0], [2.0, 1.8]]) {
      F.box(lx, 0.52, lz, 1.05, 0.42, 1.05, '#a8a296');
      F.box(lx, 1.25, lz, 0.46, 1.05, 0.46, '#b8b2a6');
      F.box(lx, 2.02, lz, 0.68, 0.56, 0.68, '#ffea9c', 2.0);
      F.box(lx, 2.48, lz, 1.25, 0.28, 1.25, '#8c867a');
    }
    // 2 Wooden Signpost Pillars + Tall Streetlamp
    F.box(0.6, 1.15, 2.4, 0.28, 1.7, 0.28, '#9c6838');
    F.box(-1.6, 1.05, 0.4, 0.26, 1.5, 0.26, '#8c5a32');
    F.box(3.4, 2.35, -1.2, 0.24, 4.1, 0.24, '#8c5a32');
    F.box(2.8, 4.25, -1.2, 1.2, 0.20, 0.20, '#8c5a32');
    F.box(2.3, 3.85, -1.2, 0.44, 0.58, 0.44, '#ffea9c', 2.2);

    F.light(2.0, 3.6, -1.0, 1.0, 0.80, 0.42, 16, true);
    F.collider(3.6, 3.6, 0.35);
    const doorP = F.pt(0, 1.2, 4.5);
    Scene.enterableBuildings.push({ name, interiorType: 'shrine', variant: 'lanternCrossroad', twoStory: false, norenHex: '#8c867a', seed: 9402, cx, cy: y0 + 2.0, cz, doorX: doorP[0], doorY: doorP[1], doorZ: doorP[2], radius: 5.0 });
  }

  // 3) Top-Right: Roofed Well & Trough Plaza (屋根付き井戸と水場 — Stone Well, Shingle Roof, Trough & Wooden Tubs)
  function buildRoofedWellPlaza(cx, baseY, cz, yaw, season, opts = {}) {
    const y0 = baseY + 1.0;
    const F = makeFrame(cx, y0, cz, yaw);
    const name = opts.name || '屋根付き井戸と水場';
    buildSquareDioramaBase(F, 5.2, season, 'stone');

    // Stone Well + Wooden Roof Posts + Shingle Gable Roof + Hanging Bucket
    F.box(0.4, 0.92, -1.0, 2.2, 1.25, 2.2, '#8c8a84');
    F.box(0.4, 1.48, -1.0, 1.5, 0.12, 1.5, '#3eaec8');
    for (const px of [-0.9, 1.7]) F.box(px, 2.35, -1.0, 0.22, 3.2, 0.22, '#6e4526');
    F.box(0.4, 2.15, -1.0, 0.65, 0.65, 0.65, '#9c6838'); // Bucket
    buildRoof(F, 3.85, 1.8, 1.5, 4, { r1: '#8c7e6c', r2: '#756858', ridge: '#5c5044', gold: false }, season, { form: 'kirizuma', eaveX: 0.55, eaveZ: 0.55 });

    // Wooden Water Trough (左) & 4 Wooden Tubs (右)
    F.box(-2.4, 0.68, 1.4, 1.2, 0.68, 3.2, '#a8703c');
    F.box(-2.4, 0.98, 1.4, 0.85, 0.12, 2.7, '#48c8e8', 0.22);
    for (const [tx, tz] of [[2.8, 0.2], [3.8, 1.2], [2.4, 1.8], [1.4, 2.4]]) {
      F.box(tx, 0.62, tz, 0.72, 0.68, 0.72, '#a8703c');
    }

    F.light(0.4, 2.6, 0.4, 0.85, 0.95, 0.95, 13, true);
    F.collider(4.2, 4.2, 0.35);
    const doorP = F.pt(0, 1.2, 4.5);
    Scene.enterableBuildings.push({ name, interiorType: 'kominka', variant: 'wellPlaza', twoStory: false, norenHex: '#8c7e6c', seed: 9403, cx, cy: y0 + 2.4, cz, doorX: doorP[0], doorY: doorP[1], doorZ: doorP[2], radius: 5.2 });
  }

  // 4) Bottom-Left: Kousatsuba Notice Board & Stele (瓦屋根の高札場と石碑 — Indigo Roof, Gold Onigawara, Notices, Stele & Fences)
  function buildKousatsubaNoticePlaza(cx, baseY, cz, yaw, season, opts = {}) {
    const y0 = baseY + 1.0;
    const F = makeFrame(cx, y0, cz, yaw);
    const pal = ROOF_PALETTES[0];
    const name = opts.name || '高札場と石碑';
    buildSquareDioramaBase(F, 5.2, season, 'stone');

    // Wooden Notice Board with 3 Parchment Notices + Indigo Stepped Roof & Gold Onigawara
    for (const px of [-2.2, 0.4]) F.box(px, 1.85, -1.6, 0.26, 3.1, 0.26, '#7a4d28');
    F.box(-0.9, 2.15, -1.6, 2.8, 1.65, 0.16, '#b88248');
    for (const nx of [-1.7, -0.9, -0.1]) F.box(nx, 2.15, -1.48, 0.58, 0.82, 0.06, '#faf4e2', 0.15);
    buildRoof(F, 3.45, 1.8, 0.85, 3, pal, season, { form: 'kirizuma', goldCaps: true, eaveX: 0.45, eaveZ: 0.45 });

    // Stone Monument Stele + Front Wooden Picket Fences
    F.box(2.4, 1.55, -0.8, 1.1, 2.4, 0.85, '#98948c');
    F.box(2.4, 0.48, -0.8, 1.5, 0.42, 1.25, '#827e76');
    for (const fx of [-0.6, 2.8]) {
      F.box(fx, 0.72, 2.8, 1.6, 0.85, 0.18, '#8c5a32');
    }

    F.light(-0.9, 2.4, -0.6, 1.0, 0.80, 0.42, 13, true);
    F.collider(4.2, 4.2, 0.35);
    const doorP = F.pt(0, 1.2, 4.5);
    Scene.enterableBuildings.push({ name, interiorType: 'shrine', variant: 'kousatsubaPlaza', twoStory: false, norenHex: '#2e4c7c', seed: 9404, cx, cy: y0 + 2.2, cz, doorX: doorP[0], doorY: doorP[1], doorZ: doorP[2], radius: 5.2 });
  }

  // 5) Bottom-Middle: Lotus Pond Vermilion Drum Bridge (蓮池の朱塗り太鼓橋 — Turquoise Pond, Lily Pads, Lotus & Arched Red Bridge)
  function buildLotusDrumBridgePlaza(cx, baseY, cz, yaw, season, opts = {}) {
    const y0 = baseY + 1.0;
    const F = makeFrame(cx, y0, cz, yaw);
    const name = opts.name || '蓮池の太鼓橋';
    buildSquareDioramaBase(F, 5.2, season, 'stone');

    // Turquoise Lotus Pond + Lily Pads + Pink Lotus Blossoms
    F.box(0.6, 0.22, 0.4, 7.8, 0.14, 5.4, '#3cc4dc', 0.20);
    for (const [lx, lz, hasFlower] of [[2.2, 1.4, true], [1.4, -0.6, false], [3.0, 0.2, true], [-2.2, -1.2, false]]) {
      F.box(lx, 0.32, lz, 0.72, 0.08, 0.72, '#4aa848');
      if (hasFlower) F.box(lx, 0.46, lz, 0.36, 0.26, 0.36, '#ff9ec2', 0.22);
    }
    // Arched Vermilion Drum Bridge spanning across pond
    for (let bi = -4; bi <= 4; bi++) {
      const u = bi / 4;
      const archY = 0.85 + (1 - u * u) * 1.15;
      F.box(bi * 0.72, archY, 0.0, 0.78, 0.24, 2.6, '#c88c4c');
      F.box(bi * 0.72, archY + 0.55,  1.28, 0.16, 0.85, 0.16, '#cf3a2c');
      F.box(bi * 0.72, archY + 0.55, -1.28, 0.16, 0.85, 0.16, '#cf3a2c');
    }

    F.light(0, 2.4, 0, 1.0, 0.80, 0.45, 13, true);
    F.collider(3.8, 3.8, 0.35);
    const doorP = F.pt(0, 1.2, 4.5);
    Scene.enterableBuildings.push({ name, interiorType: 'teahouse', variant: 'lotusBridgePlaza', twoStory: false, norenHex: '#cf3a2c', seed: 9405, cx, cy: y0 + 2.0, cz, doorX: doorP[0], doorY: doorP[1], doorZ: doorP[2], radius: 5.2 });
  }

  // 6) Bottom-Right: Red Bench, Handcart & Sake Barrels (大八車と赤い茶屋縁台 — Red Bench, Matcha Tray, Cart, Barrels & Bonsai)
  function buildRedBenchHandcartPlaza(cx, baseY, cz, yaw, season, opts = {}) {
    const y0 = baseY + 1.0;
    const F = makeFrame(cx, y0, cz, yaw);
    const name = opts.name || '大八車と赤い縁台';
    buildSquareDioramaBase(F, 5.2, season, 'stone');

    // Red-Cloth Tea Bench + Matcha Tray (clickable seatSpot!)
    F.box(-1.6, 0.62, 1.4, 2.6, 0.22, 1.3, '#c9382b');
    F.box(-1.6, 0.38, 1.4, 2.2, 0.26, 0.9, '#5c3a22');
    F.box(-1.2, 0.82, 1.4, 0.44, 0.14, 0.36, '#3e291b');
    const sp = F.pt(-1.6, 0.75, 1.4);
    Scene.seatSpots.push({ x: sp[0], y: sp[1], z: sp[2], yaw, mode: 1, label: name, occupiedBy: null });

    // Wooden Handcart (大八車) with Spoked Wheels
    F.box(1.4, 0.72, 1.6, 2.0, 0.42, 1.3, '#a87440');
    F.box(1.4, 0.62, 2.5, 0.14, 0.14, 1.2, '#8c5a32');
    for (const wz of [0.9, 2.3]) F.box(1.4, 0.56, wz, 0.95, 0.95, 0.18, '#4a3220');

    // Pyramid of 3 Sake Barrels + Potted Flowers + Sakura & Pine Bonsai
    for (const [bx, by, bz] of [[0.2, 0.68, -1.6], [1.1, 0.68, -1.6], [0.65, 1.38, -1.6]]) {
      F.box(bx, by, bz, 0.82, 0.72, 0.82, '#e6d2a2');
      F.box(bx, by, bz, 0.86, 0.16, 0.86, '#355588');
    }
    F.box(3.4, 0.95, -0.4, 0.30, 1.1, 0.30, '#5c3a20');
    F.box(3.4, 1.65, -0.4, 1.1, 0.85, 1.1, '#4e9644');
    F.box(2.6, 1.25, -1.8, 0.95, 0.75, 0.95, '#ffaac8');
    F.box(-3.6, 0.56, 2.2, 0.52, 0.42, 0.52, '#a85a3a');
    F.box(-3.6, 0.86, 2.2, 0.62, 0.36, 0.62, '#b268e6');

    F.light(0, 2.2, 0.4, 1.0, 0.80, 0.45, 13, true);
    F.collider(3.8, 3.8, 0.35);
    const doorP = F.pt(0, 1.2, 4.5);
    Scene.enterableBuildings.push({ name, interiorType: 'teahouse', variant: 'benchCartPlaza', twoStory: false, norenHex: '#c9382b', seed: 9406, cx, cy: y0 + 2.0, cz, doorX: doorP[0], doorY: doorP[1], doorZ: doorP[2], radius: 5.2 });
  }

  // =========================================================================
  // 6 BESPOKE SHOPPING ARCADE BUILDINGS (Design Sheet #6)
  // =========================================================================

  // 1) Top-Left: Dango & Wagashi Sweet Shop (和菓子・だんご屋 — Indigo Roof, White Noren, Red Bench & Sweets Cases)
  function buildDangoWagashiShop(cx, baseY, cz, yaw, season, opts = {}) {
    if (isMainIsland(cx, cz) && H.MasterMachiya && H.MasterMachiya.buildWagashiShop) { H.MasterMachiya.buildWagashiShop(cx, baseY + 1.0, cz, yaw, 0.44); return; }
    const y0 = baseY + 1.0;
    const F = makeFrame(cx, y0, cz, yaw);
    const pal = ROOF_PALETTES[0];
    const name = opts.name || 'ひだまり和菓子・だんご屋';
    buildSquareDioramaBase(F, 5.2, season, 'stone');

    // Open-cornered teahouse shop + back wall + glowing interior + white noren
    F.box(0, 1.85, -2.6, 5.8, 3.0, 0.22, '#f4ede0');
    F.box(-2.8, 1.85, -0.4, 0.22, 3.0, 4.4, '#f4ede0');
    for (const px of [-2.8, 2.8]) for (const pz of [-2.6, 1.8]) F.box(px, 1.85, pz, 0.24, 3.1, 0.24, '#5a3820');
    buildShoji(F, 0, 1.65, -2.44, 3.6, 1.8, 0.14);
    buildNoren(F, 0, 3.11, 1.88, 4.44, 0.72, '#faf6ec');

    // Red Tea Bench + Display Cases with Colorful 3-Color Dango & Wagashi!
    F.box(-1.6, 0.58, 2.6, 2.2, 0.22, 1.1, '#c9382b');
    const sp = F.pt(-1.6, 0.72, 2.6);
    Scene.seatSpots.push({ x: sp[0], y: sp[1], z: sp[2], yaw, mode: 1, label: name, occupiedBy: null });
    F.box(1.4, 0.78, 1.9, 2.4, 0.92, 0.95, '#b88248');
    for (const [dx, dc] of [[0.6, '#ff98b8'], [1.2, '#faf6ec'], [1.8, '#78c456'], [2.3, '#f2c84b']]) {
      F.box(dx, 1.32, 1.9, 0.34, 0.18, 0.34, dc, 0.22);
    }

    buildPaperLantern(F, 2.56, 2.63, 2.04, 0.32, 0.48, '#eea675', 0.46);
    buildFlowerPlanter(F, -2.88, 0.28, 3.03, 'ajisai', season);
    buildShopSign(F, 2.94, 0.28, 3.00, '#ba534a');
    buildRoof(F, 3.45, 3.0, 2.4, 5, pal, season, { form: 'irimoya', goldCaps: false, eaveX: 0.75, eaveZ: 0.75 });
    const kp = F.pt(0, 0.3, -0.4), cp = F.pt(1.2, 0.02, 4.2);
    Scene.workStations.push({
      kind: 'stall', stallKind: 'dango', label: name,
      x: kp[0], y: kp[1], z: kp[2], yaw,
      role: '和菓子店主', shirt: '#b84a62', obi: '#faf6ec', hat: 0, sales: 0,
      customers: [{ x: cp[0], y: cp[1], z: cp[2], yaw: yaw + Math.PI, occupiedBy: null }],
    });
    F.light(0, 2.4, 1.2, 1.0, 0.80, 0.42, 14, true);
    F.collider(4.2, 4.2, 0.35);
    const doorP = F.pt(0, 1.2, 4.5);
    Scene.enterableBuildings.push({ name, interiorType: 'teahouse', variant: 'dangoShop', twoStory: false, norenHex: '#faf6ec', seed: 9501, cx, cy: y0 + 2.4, cz, doorX: doorP[0], doorY: doorP[1], doorZ: doorP[2], radius: 5.2 });
  }

  // 2) Top-Middle: Soba Noodle Shop (蕎麦屋・SOBA処 — Indigo Roof, Signboard, Navy Noren, Glowing Shoji & A-Frame Sign)
  function buildSobaNoodleShop(cx, baseY, cz, yaw, season, opts = {}) {
    const y0 = baseY + 1.0;
    const F = makeFrame(cx, y0, cz, yaw);
    const pal = ROOF_PALETTES[0];
    const name = opts.name || 'ひだまり蕎麦処';
    buildSquareDioramaBase(F, 5.2, season, 'stone');

    // Timber-framed plaster shop + glowing front & side shoji + Navy Noren + Wooden Signboard
    F.box(0, 1.85, -0.4, 6.2, 3.1, 4.8, '#f4ede0');
    buildShoji(F, 0, 1.35, 2.02, 2.8, 2.1, 0.14);
    buildShoji(F, 3.12, 1.65, -0.2, 0.14, 1.35, 2.2, Math.PI / 2);
    buildShoji(F, -3.12, 1.65, -0.2, 0.14, 1.35, 2.2, -Math.PI / 2);
    for (const px of [-3.1, -1.6, 1.6, 3.1]) F.box(px, 1.85, 2.02, 0.24, 3.15, 0.24, '#4c301c');
    // Navy 3-panel Noren + Wooden Signboard + A-Frame Menu Board
    buildNoren(F, 0, 2.74, 2.53, 2.55, 0.72, '#28457a');
    F.box(0, 3.12, 2.24, 2.2, 0.52, 0.14, '#c89e64');
    buildShopSign(F, 2.2, 0.28, 3.1, '#28457a');

    buildWallTrim(F, 0, 2.0, 3.1, 1.58, 0.30, 3.32);
    buildSteppedEaveAwning(F, 0, 2.82, 2.45, 3.45, 0.88, pal, season);
    buildEngawa(F, 0, 2.48, 2.91, 0.69, 0.28, 0.26);
    buildPaperLantern(F, -1.55, 2.25, 2.42, 0.33, 0.50, '#e9bc7e', 0.27);
    buildFlowerPlanter(F, -2.38, 0.28, 2.89, 'asagao', season);
    buildRoof(F, 3.50, 3.3, 2.6, 5, pal, season, { form: 'kirizuma', goldCaps: false, eaveX: 0.7, eaveZ: 0.7 });
    const kp = F.pt(0, 0.3, 1.2), cp = F.pt(0, 0.02, 4.2);
    Scene.workStations.push({
      kind: 'stall', stallKind: 'dango', label: name,
      x: kp[0], y: kp[1], z: kp[2], yaw,
      role: '蕎麦屋店主', shirt: '#2b4c80', obi: '#faf6ec', hat: 0, sales: 0,
      customers: [{ x: cp[0], y: cp[1], z: cp[2], yaw: yaw + Math.PI, occupiedBy: null }],
    });
    F.light(0, 2.4, 2.8, 1.0, 0.80, 0.42, 15, true);
    F.collider(4.4, 4.4, 0.35);
    const doorP = F.pt(0, 1.2, 4.5);
    Scene.enterableBuildings.push({ name, interiorType: 'soba', variant: 'sobaShop', twoStory: false, norenHex: '#28457a', seed: 9502, cx, cy: y0 + 2.5, cz, doorX: doorP[0], doorY: doorP[1], doorZ: doorP[2], radius: 5.4 });
  }

  // 3) Top-Right: Gofuku Kimono & Fabric Shop (呉服屋・反物店 — Slate Roof, Gold Onigawara, Hanging Kimono Bolts & Side Shelves)
  function buildGofukuKimonoShop(cx, baseY, cz, yaw, season, opts = {}) {
    const y0 = baseY + 1.0;
    const F = makeFrame(cx, y0, cz, yaw);
    const pal = ROOF_PALETTES[5]; // Slate
    const name = opts.name || '彩り呉服・反物店';
    buildSquareDioramaBase(F, 5.2, season, 'stone');

    F.box(-0.3, 1.85, -0.6, 5.8, 3.0, 4.4, '#f4ede0');
    F.box(-0.3, 1.45,  1.62, 3.6, 2.0, 0.14, '#ffe49c', 1.15);
    for (const px of [-3.2, -0.3, 2.6]) F.box(px, 1.85, 1.62, 0.22, 3.05, 0.22, '#4c301c');
    // Hanging Colorful Kimono Bolts (反物) in front + 3-color noren
    F.box(-2.1, 1.45, 2.1, 0.95, 1.9, 0.18, '#355588');
    F.box(-1.6, 1.35, 2.3, 0.75, 1.7, 0.18, '#c9382b');
    F.box( 1.2, 1.25, 2.1, 0.85, 1.5, 0.18, '#2e5c8a');
    // Side 3-tier fabric shelf under stepped eave
    buildSteppedEaveAwning(F, 3.1, 2.55, -0.4, 1.2, 3.4, pal, season, '#4c301c');
    for (const sy of [0.85, 1.45, 2.05]) {
      F.box(3.1, sy, -0.4, 0.85, 0.24, 2.6, sy === 1.45 ? '#c9382b' : (sy === 2.05 ? '#355588' : '#e6a844'));
    }

    buildWallTrim(F, -0.3, 1.60, 2.9, 1.87, 0.30, 3.27);
    buildNoren(F, -0.43, 2.97, 1.90, 2.45, 0.52, '#87506e');
    buildEngawa(F, -0.30, 1.95, 3.25, 0.76, 0.28, 0.20);
    buildShopSign(F, 1.92, 0.28, 3.09, '#87506e');
    buildRoof(F, 3.45, 3.1, 2.4, 5, pal, season, { form: 'kirizuma', goldCaps: true, eaveX: 0.7, eaveZ: 0.7 });
    const kp = F.pt(-0.3, 0.3, 1.0), cp = F.pt(-0.3, 0.02, 4.2);
    Scene.workStations.push({
      kind: 'stall', stallKind: 'lantern', label: name,
      x: kp[0], y: kp[1], z: kp[2], yaw,
      role: '呉服店主', shirt: '#6a4c92', obi: '#faf6ec', hat: 0, sales: 0,
      customers: [{ x: cp[0], y: cp[1], z: cp[2], yaw: yaw + Math.PI, occupiedBy: null }],
    });
    F.light(-0.3, 2.4, 2.2, 1.0, 0.80, 0.42, 15, true);
    F.collider(4.4, 4.4, 0.35);
    const doorP = F.pt(-0.3, 1.2, 4.5);
    Scene.enterableBuildings.push({ name, interiorType: 'kominka', variant: 'gofukuShop', twoStory: false, norenHex: '#c9382b', seed: 9503, cx, cy: y0 + 2.5, cz, doorX: doorP[0], doorY: doorP[1], doorZ: doorP[2], radius: 5.4 });
  }

  // 4) Bottom-Left: Lantern & Wagasa Umbrella Shop (提灯＆和傘工房 — 2-Story Timber Workshop, 12+ Glowing Lanterns & 6+ Colorful Open Wagasa)
  function buildLanternUmbrellaShop(cx, baseY, cz, yaw, season, opts = {}) {
    opts = opts || {};
    const y0 = baseY + 1.0;
    const F = makeFrame(cx, y0, cz, yaw);
    const pal = opts.pal || ROOF_PALETTES[0];
    const name = opts.name || '提灯と和傘の工房';
    buildSquareDioramaBase(F, 5.2, season, 'stone');

    // 1F & 2F Timber-framed plaster artisan workshop with glowing shoji
    F.box(0, 1.75, -0.6, 6.8, 3.0, 4.4, '#f4ede0');
    buildShoji(F, 0, 1.48, 1.63, 4.2, 2.05, 0.14);
    buildShoji(F, -3.42, 1.55, -0.5, 0.14, 1.35, 2.2, -Math.PI / 2);
    buildShoji(F,  3.42, 1.55, -0.5, 0.14, 1.35, 2.2,  Math.PI / 2);
    for (const px of [-3.4, -1.7, 1.7, 3.4]) F.box(px, 1.75, 1.62, 0.22, 3.05, 0.22, '#4c301c');
    // 1F fine wooden lattice under eaves
    for (let lx = -3.1; lx <= 3.1; lx += 0.34) {
      if (Math.abs(lx) < 1.35) continue;
      F.detail(lx, 1.45, 1.68, 0.06, 1.85, 0.06, '#5c3a22');
    }
    buildWallTrim(F, 0, 1.60, 3.4, 1.72, 0.30, 3.18);
    buildSteppedEaveAwning(F, 0, 2.98, 2.02, 6.6, 0.90, pal, season);

    // 2F Workshop Gallery with lattice shoji & upper irimoya roof
    F.box(0, 4.05, -0.6, 6.0, 1.85, 3.8, '#f6efe0');
    buildShoji(F, 0, 4.10, 1.32, 4.4, 1.25, 0.14);
    for (let lx = -2.1; lx <= 2.1; lx += 0.52) F.detail(lx, 4.10, 1.40, 0.06, 1.25, 0.05, '#4c301c');
    buildRoof(F, 4.98, 3.3, 2.2, 5, pal, season, { form: 'irimoya', goldCaps: true, eaveX: 0.78, eaveZ: 0.78 });

    // 12+ Colorful Glowing Paper Lanterns along front eaves, side eaves & inside storefront
    const lanCols = ['#ffd074', '#ef6348', '#f598b6', '#ffea98', '#f08c46', '#faf2dc'];
    for (let li = 0; li < 8; li++) {
      buildPaperLantern(F, -3.15 + li * 0.90, 2.54, 2.38, 0.28, 0.46, lanCols[li % lanCols.length], 0.18);
    }
    for (const side of [-1, 1]) {
      for (const lz of [-1.2, 0.4]) {
        buildPaperLantern(F, side * 3.72, 2.52, lz, 0.26, 0.42, lanCols[(lz > 0 ? 1 : 0)], 0.16);
      }
    }

    // 6+ Colorful Open Japanese Wagasa Umbrellas (Red, Purple, Yamabuki Gold, Indigo, Jade, Sakura) with bamboo ribs!
    const umbSpecs = [
      [-2.45, 0.92, 2.65, '#d9382e', -0.25],
      [-1.05, 0.92, 2.75, '#8a4fb8', -0.22],
      [ 1.05, 0.92, 2.75, '#e6ae2e', -0.22],
      [ 2.45, 0.92, 2.65, '#2b528c', -0.25],
      [-1.95, 1.85, 2.10, '#368a6e', -0.18],
      [ 1.95, 1.85, 2.10, '#ea8cb0', -0.18],
    ];
    for (const [ux, uy, uz, col, pitch] of umbSpecs) {
      F.box(ux, uy, uz, 1.08, 1.08, 0.18, col, 0, 0, pitch);
      F.detail(ux, uy, uz + 0.10, 0.24, 0.24, 0.08, '#faf6ec');
      F.detail(ux, uy, uz + 0.12, 0.98, 0.05, 0.05, '#b89458');
      F.detail(ux, uy, uz + 0.12, 0.05, 0.98, 0.05, '#b89458');
      F.detail(ux, uy - 0.55, uz - 0.12, 0.07, 0.65, 0.07, '#4c301c');
    }

    buildShopSign(F, -3.25, 0.28, 2.95, '#9c68c8');
    const kp = F.pt(0, 0.3, 1.0), cp = F.pt(0, 0.02, 4.2);
    Scene.workStations.push({
      kind: 'stall', stallKind: 'lantern', label: name,
      x: kp[0], y: kp[1], z: kp[2], yaw,
      role: '和傘職人', shirt: '#7a4a92', obi: '#faf6ec', hat: 0, sales: 0,
      customers: [{ x: cp[0], y: cp[1], z: cp[2], yaw: yaw + Math.PI, occupiedBy: null }],
    });
    F.light(0, 2.6, 2.6, 1.0, 0.80, 0.40, 18, true);
    F.collider(4.4, 4.4, 0.35);
    const doorP = F.pt(0, 1.2, 4.5);
    Scene.enterableBuildings.push({ name, interiorType: 'pottery', variant: 'umbrellaShop', twoStory: true, norenHex: '#9c68c8', seed: opts.seed || 9504, cx, cy: y0 + 2.8, cz, doorX: doorP[0], doorY: doorP[1], doorZ: doorP[2], radius: 5.4 });
  }

  // 5) Bottom-Middle: Bookstore & Washi Paper Shop (古書店・和紙店 — Open Bookshelves, Colorful Books & Rolled Washi Scrolls)
  function buildBookWashiShop(cx, baseY, cz, yaw, season, opts = {}) {
    const y0 = baseY + 1.0;
    const F = makeFrame(cx, y0, cz, yaw);
    const pal = ROOF_PALETTES[5];
    const name = opts.name || 'ひだまり古書・和紙店';
    buildSquareDioramaBase(F, 5.2, season, 'stone');

    F.box(-0.3, 1.85, -0.6, 5.8, 3.0, 4.4, '#f4ede0');
    F.box(-0.3, 1.45,  1.62, 4.2, 2.1, 0.14, '#ffe49c', 1.05);
    // Open-front Bookshelves with colorful books + Signboard
    for (let bi = -2; bi <= 2; bi++) {
      F.box(-0.3 + bi * 0.72, 1.35, 1.78, 0.56, 1.6, 0.24, bi % 2 === 0 ? '#c94c38' : '#386ca8');
    }
    F.box(-0.3, 2.85, 1.92, 2.0, 0.44, 0.14, '#b88248');
    // Side display table with Rolled Washi Paper Scrolls + Front tubs of scrolls
    buildSteppedEaveAwning(F, 3.0, 2.55, -0.4, 1.2, 3.2, pal, season, '#4c301c');
    F.box(3.0, 0.75, -0.4, 0.95, 0.72, 2.4, '#8c5a32');
    for (const [sz, sc] of [[-1.0, '#faf6ec'], [-0.3, '#e898b8'], [0.4, '#68b4d8']]) {
      F.box(3.0, 1.22, sz, 0.75, 0.24, 0.52, sc);
    }
    F.box(-2.6, 0.65, 2.4, 0.62, 0.62, 0.62, '#8c5a32');
    F.box(-2.6, 1.02, 2.4, 0.42, 0.36, 0.42, '#5cb244');

    buildWallTrim(F, -0.3, 1.60, 2.9, 2.1, 0.30, 3.27);
    buildSteppedEaveAwning(F, -0.3, 3.03, 1.98, 4.35, 0.86, pal, season);
    buildNoren(F, -0.30, 2.75, 2.07, 3.21, 0.46, '#52694f');
    buildShopSign(F, 1.90, 0.28, 2.81, '#52694f');
    buildRoof(F, 3.45, 3.1, 2.4, 5, pal, season, { form: 'kirizuma', goldCaps: false, eaveX: 0.7, eaveZ: 0.7 });
    const kp = F.pt(-0.3, 0.3, 1.0), cp = F.pt(-0.3, 0.02, 4.2);
    Scene.workStations.push({
      kind: 'stall', stallKind: 'pottery', label: name,
      x: kp[0], y: kp[1], z: kp[2], yaw,
      role: '古書店主', shirt: '#4c3e32', obi: '#f2e4c4', hat: 0, sales: 0,
      customers: [{ x: cp[0], y: cp[1], z: cp[2], yaw: yaw + Math.PI, occupiedBy: null }],
    });
    F.light(-0.3, 2.4, 2.2, 1.0, 0.80, 0.42, 15, true);
    F.collider(4.4, 4.4, 0.35);
    const doorP = F.pt(-0.3, 1.2, 4.5);
    Scene.enterableBuildings.push({ name, interiorType: 'kominka', variant: 'bookWashiShop', twoStory: false, norenHex: '#4c3e32', seed: 9505, cx, cy: y0 + 2.5, cz, doorX: doorP[0], doorY: doorP[1], doorZ: doorP[2], radius: 5.4 });
  }

  // 6) Bottom-Right: Two-Story Lattice Machiya (二階建て格子町家 — Indigo Roof, Gold Onigawara, 1F/2F Glowing Lattice & Pent Eave)
  function buildTwoStoryLatticeMachiya(cx, baseY, cz, yaw, season, opts = {}) {
    const y0 = baseY + 1.0;
    const F = makeFrame(cx, y0, cz, yaw);
    const pal = ROOF_PALETTES[0];
    const name = opts.name || '京風の二階建て格子町家';
    buildSquareDioramaBase(F, 5.2, season, 'stone');

    // 1F Dark-Wood Degoshi Lattice + Glowing Side Lattice + 3-Tier Pent Roof
    F.box(0, 1.75, -0.3, 6.8, 2.8, 5.0, '#f4ede0');
    buildShoji(F, 0, 1.35, 2.22, 3.6, 2.0, 0.16);
    buildShoji(F, 3.42, 1.35, -0.3, 0.14, 1.8, 2.8, Math.PI / 2);
    buildShoji(F, -3.42, 1.35, -0.3, 0.14, 1.8, 2.8, -Math.PI / 2);
    buildSteppedEaveAwning(F, 0, 2.95, 2.65, 7.2, 1.1, pal, season, '#4c301c');

    // 2F White Plaster + Glowing Renji-Goshi Lattice Windows + Indigo Roof with Gold Onigawara
    F.box(0, 4.15, -0.3, 6.4, 2.0, 4.6, '#f6f2e8');
    buildShoji(F, 0, 4.15, 2.02, 3.8, 1.15, 0.14);
    buildShoji(F, 3.22, 4.15, -0.3, 0.14, 1.15, 2.6, Math.PI / 2);
    buildShoji(F, -3.22, 4.15, -0.3, 0.14, 1.15, 2.6, -Math.PI / 2);

    buildWallTrim(F, 0, 2.20, 3.40, 1.92, 0.34, 2.77);
    buildEngawa(F, 0, 2.54, 3.64, 0.70, 0.28, 0.25);
    buildNoren(F, 0, 2.61, 2.48, 2.88, 0.59, '#2e4c7c');
    buildFlowerPlanter(F, 2.63, 0.28, 2.61, 'tsubaki', season);
    buildRoof(F, 5.20, 3.4, 2.5, 5, pal, season, { form: 'kirizuma', goldCaps: true, eaveX: 0.75, eaveZ: 0.75 });
    F.light(0, 2.6, 2.8, 1.0, 0.80, 0.42, 16, true);
    F.collider(4.6, 4.6, 0.35);
    const doorP = F.pt(0, 1.2, 4.5);
    Scene.enterableBuildings.push({ name, interiorType: 'kominka', variant: 'latticeMachiya', twoStory: true, norenHex: '#2e4c7c', seed: 9506, cx, cy: y0 + 3.2, cz, doorX: doorP[0], doorY: doorP[1], doorZ: doorP[2], radius: 5.5 });
  }

  // =========================================================================
  // BIOME SIGNATURE LANDMARKS & PROPS FOR 12 ARCHIPELAGO THEMES
  // =========================================================================
  function buildWisteriaTrellis(cx, baseY, cz, yaw = 0, season = 0) {
    const F = makeFrame(cx, baseY, cz, yaw);
    for (const sx of [-2.4, 2.4]) for (const sz of [-1.8, 1.8]) {
      F.box(sx, 1.45, sz, 0.24, 2.9, 0.24, '#5e3c22');
    }
    for (const sz of [-1.8, 0, 1.8]) F.box(0, 2.85, sz, 5.4, 0.16, 0.20, '#6e4729');
    for (const sx of [-2.4, -0.8, 0.8, 2.4]) F.box(sx, 2.96, 0, 0.18, 0.14, 4.2, '#6e4729');
    const c1 = season === 3 ? '#d8e6f4' : '#8c56c8';
    const c2 = season === 3 ? '#eef5fc' : '#b284e8';
    const c3 = season === 3 ? '#c6d8ec' : '#6d3da8';
    F.box(0, 3.12, 0, 5.2, 0.34, 4.0, '#62a844');
    for (let gx = -2.0; gx <= 2.0; gx += 0.8) {
      for (let gz = -1.4; gz <= 1.4; gz += 0.9) {
        const len = 0.75 + ((Math.abs(gx * 7 + gz * 3) % 4) * 0.22);
        F.box(gx, 2.72 - len * 0.5, gz, 0.36, len, 0.36, ((Math.round(gx + gz) & 1) ? c1 : c2), 0.12);
        F.box(gx, 2.68 - len, gz, 0.22, 0.28, 0.22, c3, 0.14);
      }
    }
    F.light(0, 2.4, 0, 0.85, 0.65, 1.0, 12, true);
  }

  function buildKaresansuiGarden(cx, baseY, cz, halfW = 7, halfD = 5, season = 0) {
    const F = makeFrame(cx, baseY, cz, 0);
    const gravel = season === 3 ? '#eaf2fa' : '#ebe3cf';
    const ridge  = season === 3 ? '#d6e4f2' : '#dcd2ba';
    const moss   = season === 3 ? '#d8e6f2' : '#5ca03c';
    F.box(0, 0.12, 0, halfW * 2 + 0.6, 0.24, halfD * 2 + 0.6, '#7a756c');
    F.box(0, 0.22, 0, halfW * 2 - 0.2, 0.16, halfD * 2 - 0.2, gravel);
    for (let z = -halfD + 0.8; z <= halfD - 0.8; z += 0.75) {
      F.box(0, 0.31, z, halfW * 2 - 0.8, 0.05, 0.18, ridge);
    }
    for (const [rx, rz, rs] of [[-halfW * 0.45, -1.0, 1.4], [halfW * 0.4, 1.2, 1.2], [0.4, -0.4, 0.95]]) {
      F.box(rx, 0.34, rz, rs * 1.9, 0.18, rs * 1.7, moss);
      F.box(rx, 0.72, rz, rs * 0.95, 0.75, rs * 0.85, '#686b6e');
      F.box(rx + 0.25, 0.95, rz - 0.15, rs * 0.55, 0.55, rs * 0.5, '#7e8286');
    }
  }

  function buildKamakuraIgloo(cx, baseY, cz, yaw = 0) {
    const F = makeFrame(cx, baseY, cz, yaw);
    F.box(0, 0.55, 0, 3.6, 1.1, 3.6, '#edf4fc');
    F.box(0, 1.35, 0, 3.1, 0.85, 3.1, '#f4f9ff');
    F.box(0, 1.92, 0, 2.2, 0.55, 2.2, '#ffffff');
    F.box(0, 2.26, 0, 1.2, 0.28, 1.2, '#ffffff');
    // Warm glowing interior entrance
    F.box(0, 0.72, 1.76, 1.25, 1.15, 0.30, '#ffcb6b', 1.65);
    F.box(-0.78, 0.65, 1.92, 0.34, 0.95, 0.34, '#e2eef8');
    F.box( 0.78, 0.65, 1.92, 0.34, 0.95, 0.34, '#e2eef8');
    F.box(0, 1.22, 1.92, 1.9, 0.28, 0.34, '#eef5fc');
    F.light(0, 0.85, 2.2, 1.0, 0.74, 0.34, 15, true);
    F.collider(2.0, 2.0, 0.35);
  }

  function buildDryingRack(cx, baseY, cz, yaw = 0) {
    const F = makeFrame(cx, baseY, cz, yaw);
    for (const sx of [-1.4, 1.4]) F.box(sx, 0.9, 0, 0.18, 1.8, 0.18, '#6e4729');
    F.box(0, 1.68, 0, 3.2, 0.14, 0.14, '#8a5a32');
    F.box(0, 1.12, 0, 3.0, 0.10, 0.10, '#8a5a32');
    for (let fx = -1.1; fx <= 1.1; fx += 0.55) {
      F.box(fx, 1.38, 0, 0.24, 0.52, 0.10, '#c8d6de');
      F.box(fx, 0.84, 0, 0.22, 0.46, 0.10, '#b8c8d4');
    }
  }

  function buildFoxStatue(cx, baseY, cz, yaw = 0) {
    const F = makeFrame(cx, baseY, cz, yaw);
    F.box(0, 0.32, 0, 1.15, 0.64, 1.15, '#92969a');
    F.box(0, 0.92, -0.05, 0.62, 0.78, 0.68, '#d8dcd8');
    F.box(0, 1.05,  0.28, 0.46, 0.22, 0.14, '#d8362a'); // Red bib
    F.box(0, 1.48,  0.08, 0.50, 0.46, 0.56, '#e2e6e2');
    F.box(-0.16, 1.82, 0.02, 0.14, 0.30, 0.14, '#d8362a');
    F.box( 0.16, 1.82, 0.02, 0.14, 0.30, 0.14, '#d8362a');
    F.box(0, 1.12, -0.46, 0.32, 0.72, 0.28, '#e2e6e2', 0, 0, -0.25);
  }

  function buildMoonViewingDeck(cx, baseY, cz, yaw = 0, opts = {}) {
    const F = makeFrame(cx, baseY, cz, yaw);
    const large = !!opts.large;
    if (large) {
      // Wooden pilings extending down into the moat water
      for (const px of [-2.8, 0, 2.8]) {
        for (const pz of [-2.1, 0, 2.1]) {
          F.box(px, -0.85, pz, 0.34, 2.8, 0.34, '#5d3b20');
        }
      }
      // Deck beams & warm wooden plank floor
      F.box(0, 0.44, 0, 6.8, 0.32, 5.2, '#7a4e2c');
      F.box(0, 0.66, 0, 6.6, 0.16, 5.0, '#b8824c');
      // Wooden railings on 3 sides (open at back z = -2.5 toward stone promenade)
      F.box(-3.22, 1.24, 0, 0.16, 0.14, 5.0, '#6b4426');
      F.box( 3.22, 1.24, 0, 0.16, 0.14, 5.0, '#6b4426');
      F.box(0, 1.24, 2.42, 6.6, 0.14, 0.16, '#6b4426');
      for (const bx of [-3.22, -1.6, 0, 1.6, 3.22]) {
        F.box(bx, 0.98, 2.42, 0.18, 0.68, 0.18, '#6b4426');
      }
      for (const bz of [-2.4, -0.8, 0.8, 2.42]) {
        F.box(-3.22, 0.98, bz, 0.18, 0.68, 0.18, '#6b4426');
        F.box( 3.22, 0.98, bz, 0.18, 0.68, 0.18, '#6b4426');
      }
      // 4 corner ceramic vases with golden pampas grass (ススキ)
      for (const [vx, vz] of [[-2.75, -1.95], [2.75, -1.95], [-2.75, 1.95], [2.75, 1.95]]) {
        F.box(vx, 1.02, vz, 0.38, 0.56, 0.38, '#364a64');
        for (const sx of [-0.14, 0, 0.14]) {
          F.box(vx + sx, 1.66, vz, 0.07, 0.92, 0.07, '#d4b86a');
          F.box(vx + sx, 2.16, vz, 0.18, 0.44, 0.18, '#f0e2b4', 0.25);
        }
      }
      // 2 Sanpo offering stands with stacked white Tsukimi dango (三方の月見団子)
      for (const dx of [-1.25, 1.25]) {
        F.box(dx, 0.96, 1.25, 0.96, 0.42, 0.78, '#59361e');
        F.box(dx, 1.24, 1.25, 0.56, 0.18, 0.56, '#fff9ec', 0.32);
        F.box(dx, 1.40, 1.25, 0.38, 0.18, 0.38, '#fff9ec', 0.35);
        F.box(dx, 1.54, 1.25, 0.20, 0.16, 0.20, '#fff9ec', 0.38);
      }
      // Warm lanterns on the deck
      F.box(-2.0, 1.12, -2.0, 0.40, 0.66, 0.40, '#ffdf88', 1.5);
      F.box( 2.0, 1.12, -2.0, 0.40, 0.66, 0.40, '#ffdf88', 1.5);
      F.light(0, 1.45, 0.6, 1.0, 0.82, 0.42, 16, true);
      F.collider(3.3, 2.5, 0.35);
      return;
    }
    F.box(0, 0.32, 0, 5.2, 0.64, 4.2, '#8a5c36');
    F.box(0, 0.68, 0, 4.8, 0.14, 3.8, '#b8824c');
    // Railings on 3 sides
    F.box(-2.3, 1.05, 0, 0.14, 0.65, 3.8, '#6b4426');
    F.box( 2.3, 1.05, 0, 0.14, 0.65, 3.8, '#6b4426');
    F.box(0, 1.05, -1.8, 4.7, 0.65, 0.14, '#6b4426');
    // Dango offering stand & susuki pampas grass vase
    F.box(0, 0.98, 0.2, 0.95, 0.45, 0.75, '#59361e');
    F.box(0, 1.28, 0.2, 0.42, 0.26, 0.42, '#fff9ec', 0.35);
    F.box(1.5, 1.02, -1.1, 0.34, 0.56, 0.34, '#364a64');
    for (const sx of [-0.15, 0.15]) {
      F.box(1.5 + sx, 1.65, -1.1, 0.08, 0.95, 0.08, '#d4b86a');
      F.box(1.5 + sx, 2.15, -1.1, 0.18, 0.42, 0.18, '#f0e2b4', 0.22);
    }
    F.box(-1.6, 1.15, -1.1, 0.42, 0.72, 0.42, '#ffdf88', 1.5);
    F.light(-1.6, 1.3, -1.1, 1.0, 0.82, 0.42, 14, true);
    F.collider(2.6, 2.1, 0.35);
  }

  function buildRetroStation(cx, baseY, cz, yaw = 0, season = 0) {
    const y0 = baseY + 1.0;
    const F = makeFrame(cx, y0, cz, yaw);
    buildSquareDioramaBase(F, 5.2, season, 'stone');
    // Wooden platform & nostalgic Taisho-era station building
    F.box(0, 0.55, 2.8, 9.6, 0.55, 2.6, '#9c9488');
    F.box(0, 1.95, -0.4, 7.6, 3.0, 4.0, '#7a5234');
    buildShoji(F, 0, 1.95, 1.62, 5.4, 1.4, 0.14); // Warm ticket window
    F.box(0, 2.95,  1.72, 3.0, 0.65, 0.14, '#f6f0dc'); // Station signboard
    F.box(0, 2.95,  1.80, 2.4, 0.32, 0.08, '#283c58');
    // Retro clock face above gable
    F.box(0, 4.15, 1.75, 1.15, 1.15, 0.20, '#fffaf0', 1.1);
    F.box(0, 4.15, 1.88, 0.14, 0.45, 0.08, '#242228');
    buildRoof(F, 3.65, 4.0, 2.2, 5, { r1: '#2e584e', r2: '#1f3e37', ridge: '#152b26', gold: true }, season, { form: 'kirizuma', goldCaps: true, eaveX: 0.75, eaveZ: 0.9 });
    F.light(0, 2.5, 2.6, 1.0, 0.80, 0.42, 16, true);
    F.collider(4.6, 4.4, 0.35);
    const doorP = F.pt(0, 1.2, 4.4);
    Scene.enterableBuildings.push({ name: '海辺の古民家駅', interiorType: 'kominka', variant: 'retroStation', twoStory: false, norenHex: '#2e584e', seed: 9612, cx, cy: y0 + 2.8, cz, doorX: doorP[0], doorY: doorP[1], doorZ: doorP[2], radius: 5.5 });
  }

  function buildLanternArch(cx, baseY, cz, yaw = 0) {
    const F = makeFrame(cx, baseY, cz, yaw);
    F.box(-2.4, 1.85, 0, 0.28, 3.7, 0.28, '#8a3228');
    F.box( 2.4, 1.85, 0, 0.28, 3.7, 0.28, '#8a3228');
    F.box(0, 3.65, 0, 5.4, 0.24, 0.28, '#a6382c');
    for (let lx = -1.8; lx <= 1.8; lx += 0.9) {
      const col = (Math.round(lx * 2) % 2 === 0) ? '#ff5238' : '#ffd464';
      F.box(lx, 3.22, 0, 0.44, 0.62, 0.44, col, -1.8);
    }
    F.light(0, 3.2, 0, 1.0, 0.62, 0.28, 18, true);
  }

  // =========================================================================
  // 6 HIGH-DETAIL VOXEL NATURE & TERRAIN MODULES (IMG_0978.jpeg)
  // =========================================================================
  // 1) Coastal Cliff with Multi-Shade Rock Blocks, Grass Cap & White Wave Foam
  function buildCoastalCliffModule(cx, baseY, cz, yaw = 0, season = 0) {
    const F = makeFrame(cx, baseY, cz, yaw);
    const isWin = season === 3;
    const rocks = ['#7a7870', '#929088', '#a8a69e', '#84786c'];
    const g1 = isWin ? '#eaf2fa' : (season === 2 ? '#a9aa46' : '#6cb848');
    const g2 = isWin ? '#d8e6f4' : (season === 2 ? '#8b8e36' : '#58a038');
    // Staggered multi-shade cliff rock columns
    for (let ix = -2; ix <= 2; ix++) {
      for (let iz = -2; iz <= 1; iz++) {
        const h = iz <= -1 ? 4.2 + ((ix + iz) & 1) * 0.4 : (iz === 0 ? 2.8 + (ix % 2) * 0.6 : 1.4 + Math.abs(ix % 2) * 0.6);
        const rc = rocks[Math.abs(ix * 3 + iz * 5) % rocks.length];
        F.box(ix * 1.15, h * 0.5, iz * 1.15, 1.12, h, 1.12, rc);
        if (iz <= 0) {
          F.box(ix * 1.15, h + 0.28, iz * 1.15, 1.14, 0.52, 1.14, ((ix + iz) & 1) ? g1 : g2);
        }
      }
    }
    // Top bushes & overhanging grass tufts
    for (const [bx, bz] of [[-1.6, -1.8], [1.4, -1.6], [0.2, -2.0]]) {
      F.box(bx, 4.75, bz, 0.72, 0.56, 0.72, isWin ? '#d8e6f4' : '#44822e');
      F.box(bx + 0.2, 5.05, bz - 0.1, 0.44, 0.36, 0.44, isWin ? '#eef5fc' : '#78c454');
    }
    // Turquoise coastal water & white voxel wave foam blocks crashing at base
    for (let ix = -2; ix <= 2; ix++) {
      F.box(ix * 1.15, 0.22, 2.25, 1.14, 0.42, 1.4, '#38c4dc', 0.24);
      if ((ix & 1) === 0 || ix === 1) {
        F.box(ix * 1.15, 0.50, 1.68, 0.92, 0.26, 0.68, '#f2fbff', 0.32);
        F.box(ix * 1.15 + 0.25, 0.46, 2.35, 0.58, 0.18, 0.52, '#e6f7ff', 0.28);
      }
    }
  }

  // 2) Stepped Rock Waterfall & Plunge Pool with White Splash Foam
  function buildSteppedWaterfallModule(cx, baseY, cz, yaw = 0, season = 0) {
    const F = makeFrame(cx, baseY, cz, yaw);
    const isWin = season === 3;
    const darkR = '#4c5056', midR = '#6e737a', lightR = '#9aa0a8';
    // Stepped rock cliff flanks
    for (const side of [-1, 1]) {
      for (let step = 0; step < 4; step++) {
        const rx = side * (1.55 + (3 - step) * 0.22);
        const rz = -2.0 + step * 1.05;
        const rh = 4.8 - step * 0.95;
        F.box(rx, rh * 0.5, rz, 1.35, rh, 1.12, step % 2 === 0 ? darkR : midR);
        F.box(rx + side * 0.95, (rh - 0.8) * 0.5, rz, 1.1, rh - 0.8, 1.08, lightR);
        if (isWin) F.box(rx, rh + 0.18, rz, 1.25, 0.30, 1.05, '#f2f8ff');
      }
    }
    // Two-stepped turquoise waterfall & upper channel
    F.box(0, 2.2, -2.0, 1.65, 4.4, 1.15, midR);
    F.box(0, 4.48, -1.8, 1.45, 0.26, 1.35, '#4cd0e8', 0.35);
    F.box(0, 3.35, -1.08, 1.42, 2.1, 0.45, '#68e2f4', 0.38);
    F.box(0, 2.35, -0.55, 1.55, 0.32, 1.15, '#4cd0e8', 0.35);
    F.box(0, 1.35, 0.10, 1.50, 1.8, 0.45, '#7ae8f6', 0.40);
    // Plunge pool + white voxel splash foam blocks
    F.box(0, 0.26, 1.55, 4.6, 0.48, 2.8, '#42cce2', 0.28);
    for (const [fx, fy, fz, fs] of [
      [0, 0.62, 0.45, 0.72], [-0.65, 0.56, 0.75, 0.52], [0.68, 0.58, 0.65, 0.56],
      [-0.25, 0.52, 1.25, 0.42], [0.42, 0.50, 1.35, 0.38],
    ]) {
      F.box(fx, fy, fz, fs, fs * 0.72, fs, '#f4fbff', 0.38);
    }
  }

  // 3) Stepped Sandy Beach with Shallow Shoal, Foam & Mossy Rock Outcrop
  function buildSandyBeachModule(cx, baseY, cz, yaw = 0, season = 0) {
    const F = makeFrame(cx, baseY, cz, yaw);
    const isWin = season === 3;
    const s1 = isWin ? '#e6eff8' : '#f2e2be';
    const s2 = isWin ? '#d4e2f0' : '#e6d2a6';
    const s3 = isWin ? '#c4d4e6' : '#d8c090';
    for (let iz = -2; iz <= 2; iz++) {
      const h = 2.0 - (iz + 2) * 0.42;
      for (let ix = -2; ix <= 2; ix++) {
        const sc = ((ix + iz) % 3 === 0) ? s1 : (((ix + iz) % 3 === 1) ? s2 : s3);
        if (iz < 1) {
          F.box(ix * 1.15, h * 0.5, iz * 1.15, 1.14, h, 1.14, sc);
        } else {
          F.box(ix * 1.15, 0.22, iz * 1.15, 1.14, 0.42, 1.14, '#48d0e2', 0.24);
          if (iz === 1 && ((ix + 2) % 2 === 0)) {
            F.box(ix * 1.15, 0.46, iz * 1.15 - 0.35, 0.95, 0.16, 0.45, '#eefaff', 0.30);
          }
        }
      }
    }
    // Small moss-capped rock outcrop in the shallows
    F.box(1.55, 0.65, 1.45, 1.05, 0.85, 0.95, '#7c7e78');
    F.box(1.45, 1.12, 1.40, 0.75, 0.26, 0.72, isWin ? '#eef5fc' : '#5ea83c');
  }

  // 4) Stepped Tea Terrace & Stone-Walled Cascading Flume
  function buildTeaTerraceModule(cx, baseY, cz, yaw = 0, season = 0) {
    const F = makeFrame(cx, baseY, cz, yaw);
    const isWin = season === 3;
    const tCols = isWin ? ['#e4edf7', '#d2e0ee', '#c0d2e6'] : ['#3f8c2a', '#52a638', '#68be48'];
    for (let row = 0; row < 4; row++) {
      const rh = 3.2 - row * 0.72;
      const rz = -1.6 + row * 1.05;
      for (let ix = -2; ix <= 0; ix++) {
        const bx = ix * 1.15 - 0.4;
        F.box(bx, rh * 0.5, rz, 1.12, rh, 1.02, '#6e5c44');
        F.box(bx, rh + 0.32, rz, 1.06, 0.56, 0.88, tCols[(row + ix + 4) % 3]);
      }
    }
    // Stone-walled cascading water flume on the right side
    for (let step = 0; step < 4; step++) {
      const sy = 2.6 - step * 0.65;
      const sz = -1.6 + step * 1.05;
      F.box(1.55, sy * 0.5, sz, 1.12, sy, 1.02, step % 2 === 0 ? '#9e9688' : '#b4ac9e');
      F.box(2.35, (sy + 0.45) * 0.5, sz, 0.56, sy + 0.45, 1.04, step % 2 === 0 ? '#867e70' : '#9e9688');
      F.box(1.55, sy + 0.14, sz, 0.82, 0.22, 1.02, '#4ccbe0', 0.30);
    }
    F.box(1.55, 0.65, 2.05, 0.75, 0.35, 0.45, '#f0faff', 0.35);
  }

  // 5) Mossy Rock Mound with Ferns & Shrubs
  function buildMossyRockMoundModule(cx, baseY, cz, yaw = 0, season = 0) {
    const F = makeFrame(cx, baseY, cz, yaw);
    const isWin = season === 3;
    const moss1 = isWin ? '#eaf2fa' : '#6aa844';
    const moss2 = isWin ? '#d8e6f4' : '#569034';
    const blocks = [
      [0, 0, 2.2, 1.6, 2.2, '#848882'], [-1.1, 0.6, 1.8, 2.2, 1.8, '#9ea29a'],
      [1.0, -0.5, 1.8, 2.6, 1.8, '#6a7068'], [0.1, -0.3, 1.6, 3.4, 1.6, '#848882'],
      [-0.8, 1.4, 1.4, 1.0, 1.4, '#9ea29a'], [1.1, 1.2, 1.4, 1.2, 1.4, '#7a7e78'],
    ];
    for (const [bx, bz, bw, bh, bd, col] of blocks) {
      F.box(bx, bh * 0.5, bz, bw, bh, bd, col);
      F.box(bx, bh + 0.18, bz, bw * 0.92, 0.34, bd * 0.92, ((bx + bz) > 0) ? moss1 : moss2);
    }
    // Fern fronds & shrubs sprouting from crevices
    for (const [fx, fy, fz] of [[-1.3, 2.4, 0.6], [1.2, 2.8, -0.5], [0.2, 3.6, -0.2], [1.1, 1.4, 1.3]]) {
      F.box(fx, fy + 0.25, fz, 0.65, 0.42, 0.65, isWin ? '#d8e6f4' : '#4a8e32');
      F.box(fx + 0.22, fy + 0.45, fz - 0.18, 0.45, 0.26, 0.45, isWin ? '#eef5fc' : '#74ba48');
    }
  }

  // 6) Snowy Ishigaki Wall & Icy Cascade Module
  function buildSnowyIshigakiCascadeModule(cx, baseY, cz, yaw = 0) {
    const F = makeFrame(cx, baseY, cz, yaw);
    const stones = ['#787e86', '#9298a0', '#aab0b8'];
    for (let ix = -2; ix <= 2; ix++) {
      for (let iz = -2; iz <= 0; iz++) {
        if (ix === 1 && iz === 0) continue;
        const h = iz === -2 ? 4.2 + ((ix & 1) ? 0.5 : 0) : (iz === -1 ? 3.0 - (ix === 1 ? 1.2 : 0) : 1.8);
        F.box(ix * 1.15, h * 0.5, iz * 1.15, 1.12, h, 1.12, stones[Math.abs(ix + iz * 2) % 3]);
        F.box(ix * 1.15, h + 0.22, iz * 1.15, 1.14, 0.44, 1.14, ((ix + iz) & 1) ? '#f4f9ff' : '#e2edf8');
      }
    }
    // Frosted icy cascade & icy-blue pool with snow-dusted boulders
    F.box(1.15, 2.4, -1.15, 1.18, 0.28, 1.18, '#9ed8f4', 0.32);
    F.box(1.15, 1.35, -0.45, 1.15, 1.9, 0.42, '#b8e6fa', 0.36);
    F.box(0.55, 0.24, 1.35, 3.6, 0.44, 2.4, '#a6d8f2', 0.26);
    F.box(1.15, 0.55, 0.45, 0.82, 0.52, 0.65, '#f4fbff', 0.36);
    F.box(0.15, 0.48, 1.15, 0.62, 0.38, 0.62, '#eef8ff', 0.30);
  }

  // =========================================================================
  // 6 HIGH-DETAIL VOXEL BOTANICAL & TREE MODULES (IMG_0979.jpeg)
  // =========================================================================
  // 1) Multi-Shade Sakura Tree with Branching Trunk & Fallen Petals
  function buildSakuraTreeModule(cx, baseY, cz, yaw = 0, scale = 1.0) {
    buildDetailedTree(cx, baseY, cz, yaw, 'sakura', 0, scale, Math.round(cx * 19 + cz * 31), 'platform');
  }

  function buildMapleTreeModule(cx, baseY, cz, yaw = 0, scale = 1.0) {
    const seed = Math.round(cx * 23 + cz * 37);
    buildDetailedTree(cx, baseY, cz, yaw, seed % 4 === 0 ? 'maple_gold' : 'maple_red', 2, scale, seed, 'platform');
  }

  function buildBambooClusterModule(cx, baseY, cz, yaw = 0, scale = 1.0) {
    Scene.treePlots.push({ x: cx, z: cz, r: 1.8 * scale });
    const F = makeFrame(cx, baseY, cz, yaw);
    const rng = seededRng(Math.round(cx * 41 + cz * 75));
    for (let i = 0; i < 10; i++) {
      const a = i * 2.39996, r = Math.sqrt(i) * scale * 0.39;
      buildBambooStem(F, Math.cos(a) * r, Math.sin(a) * r, (3.0 + rng() * 1.95) * scale, 0.19 * scale, i);
    }
  }

  function buildPineTreeModule(cx, baseY, cz, yaw = 0, scale = 1.0) {
    buildDetailedTree(cx, baseY, cz, yaw, 'pine', 0, scale, Math.round(cx * 13 + cz * 39), 'platform');
  }

  function buildSnowPineModule(cx, baseY, cz, yaw = 0, scale = 1.0) {
    buildDetailedTree(cx, baseY, cz, yaw, 'pine', 3, scale, Math.round(cx * 13 + cz * 39), 'platform');
  }

  // 6) Camellia, Hydrangea, Iris & Mossy Garden Boulder Cluster
  function buildCamelliaGardenModule(cx, baseY, cz, yaw = 0, season = 0) {
    Scene.treePlots.push({ x: cx, z: cz, r: 1.5 });
    const F = makeFrame(cx, baseY, cz, yaw);
    const isWin = season === 3;
    // Camellia tree with red blossoms
    F.box(0.2, 0.7, -0.4, 0.36, 1.4, 0.36, '#56381e');
    F.box(0.2, 1.75, -0.4, 1.65, 1.35, 1.65, '#2e6632');
    F.box(0.2, 2.35, -0.4, 1.15, 0.65, 1.15, isWin ? '#eef5fc' : '#3e7e3e');
    for (const [bx, by, bz] of [[-0.45, 1.65, 0.45], [0.75, 1.85, 0.45], [0.15, 2.15, 0.45], [-0.65, 1.95, -0.35], [1.05, 1.55, -0.45]]) {
      F.box(bx, by, bz, 0.34, 0.34, 0.24, '#e03228');
      F.box(bx, by, bz + 0.08, 0.12, 0.12, 0.12, '#f2c438');
    }
    // Blue, pink & lavender hydrangea bushes
    for (const [hx, hz, hc] of [[-1.05, 0.65, '#6ca6f0'], [-0.35, 0.95, '#e68cc8'], [-0.95, 0.05, '#b08ce8']]) {
      F.box(hx, 0.35, hz, 0.75, 0.65, 0.75, '#3e8036');
      F.box(hx, 0.72, hz, 0.54, 0.46, 0.54, hc, 0.08);
    }
    // Purple & white irises
    for (const [ix, iz, ic] of [[0.15, 1.05, '#6e3ec8'], [0.55, 0.85, '#f5f2ec']]) {
      F.box(ix, 0.38, iz, 0.32, 0.76, 0.32, '#428c38');
      F.box(ix, 0.82, iz, 0.26, 0.24, 0.26, ic, 0.10);
    }
    // Mossy garden boulder
    F.box(1.05, 0.48, 0.55, 1.15, 0.95, 1.05, '#8a8e88');
    F.box(1.05, 0.98, 0.55, 0.92, 0.28, 0.86, isWin ? '#eef5fc' : '#6aa844');
  }

  // =========================================================================
  // 6 HIGH-DETAIL VOXEL ISHIGAKI, PAVING & APPROACH MODULES (IMG_0980.jpeg)
  // =========================================================================
  // 1) Multi-Course Curved/Corner Ishigaki Stone Wall with Cream Coping
  function buildIshigakiCornerModule(cx, baseY, cz, yaw = 0, season = 0) {
    const F = makeFrame(cx, baseY, cz, yaw);
    const isWin = season === 3;
    const stones = ['#8c8e88', '#a2a49c', '#787a74'];
    const gCol = isWin ? '#eaf2fa' : '#78b448';
    for (let c = 0; c < 4; c++) {
      const y = 0.35 + c * 0.68;
      const w = 4.6 - c * 0.16;
      for (let ix = -2; ix <= 2; ix++) {
        F.box(ix * (w / 5), y, w * 0.45, w / 5 - 0.04, 0.64, 0.65, stones[Math.abs(ix + c) % 3]);
        F.box(-w * 0.45, y, ix * (w / 5), 0.65, 0.64, w / 5 - 0.04, stones[Math.abs(ix + c + 1) % 3]);
      }
    }
    // Cream coping stones & grass top
    for (let ix = -2; ix <= 2; ix++) {
      const cc = (ix & 1) ? '#efe4ce' : '#dfd3b8';
      F.box(ix * 0.82, 2.95, 1.85, 0.78, 0.32, 0.56, cc);
      F.box(-1.85, 2.95, ix * 0.82, 0.56, 0.32, 0.78, cc);
    }
    F.box(0.15, 2.75, -0.15, 3.6, 0.35, 3.6, gCol);
    F.box(-0.6, 3.02, -0.6, 0.45, 0.25, 0.45, isWin ? '#d8e6f4' : '#569436');
    F.box(0.8, 3.02, 0.5, 0.42, 0.22, 0.42, isWin ? '#d8e6f4' : '#569436');
  }

  // 2) Wooden-Railed Stone Stairs with Glowing Stone Lanterns & Shrubs
  function buildRailStoneStairsModule(cx, baseY, cz, yaw = 0, season = 0) {
    const F = makeFrame(cx, baseY, cz, yaw);
    const isWin = season === 3;
    const s1 = isWin ? '#dce6f0' : '#ded4be', s2 = isWin ? '#c8d6e6' : '#cec3ab';
    for (let st = 0; st < 6; st++) {
      const sy = 0.24 + st * 0.42;
      const sz = 1.6 - st * 0.62;
      F.box(0, sy * 0.5, sz, 2.6, sy, 0.64, (st & 1) ? s1 : s2);
      // Side stone retaining walls
      F.box(-1.55, sy * 0.5 + 0.15, sz, 0.46, sy + 0.3, 0.64, (st & 1) ? '#8c8e88' : '#a0a29a');
      F.box( 1.55, sy * 0.5 + 0.15, sz, 0.46, sy + 0.3, 0.64, (st & 1) ? '#a0a29a' : '#8c8e88');
    }
    // Sloped wooden handrails & posts
    for (const sx of [-1.42, 1.42]) {
      F.box(sx, 1.95, 0.0, 0.16, 0.14, 4.1, '#8a5a32', 0, 0, -0.58);
      for (const [py, pz] of [[0.8, 1.6], [1.6, 0.1], [2.5, -1.4]]) {
        F.box(sx, py, pz, 0.18, 1.1, 0.18, '#6e4524');
      }
      // Glowing stone lantern at foot of stairs
      F.box(sx * 1.15, 0.45, 2.15, 0.42, 0.72, 0.42, '#9a988e');
      F.box(sx * 1.15, 0.96, 2.15, 0.36, 0.32, 0.36, '#ffe696', 1.5);
      F.box(sx * 1.15, 1.22, 2.15, 0.54, 0.18, 0.54, '#848278');
    }
    F.box(-1.95, 0.35, -0.8, 0.72, 0.65, 0.72, isWin ? '#d8e6f4' : '#569436');
    F.box( 1.95, 0.35, -0.8, 0.72, 0.65, 0.72, isWin ? '#d8e6f4' : '#569436');
  }

  // 3) Stone-Walled Canal with Arched Wooden Plank Bridge
  function buildCanalWoodBridgeModule(cx, baseY, cz, yaw = 0, season = 0) {
    const F = makeFrame(cx, baseY, cz, yaw);
    const stones = ['#989a94', '#acaea8', '#848680'];
    for (const side of [-1, 1]) {
      for (let iz = -2; iz <= 2; iz++) {
        F.box(side * 1.95, 0.75, iz * 0.92, 1.2, 1.5, 0.88, stones[Math.abs(iz) % 3]);
        F.box(side * 1.95, 1.58, iz * 0.92, 1.24, 0.18, 0.88, (iz & 1) ? '#efe4ce' : '#e2d5bc');
      }
    }
    // Turquoise canal water & subtle foam
    F.box(0, 0.48, 0, 2.7, 0.85, 4.6, '#40c8dc', 0.26);
    F.box(-1.1, 0.94, 0.8, 0.32, 0.10, 0.8, '#eefaff', 0.25);
    F.box( 1.1, 0.94, -0.9, 0.32, 0.10, 0.8, '#eefaff', 0.25);
    // Arched wooden plank bridge
    for (let s = -3; s <= 3; s++) {
      const u = (s + 3) / 6;
      const by = 1.62 + Math.sin(u * Math.PI) * 0.68;
      F.box(s * 0.56, by, 0, 0.52, 0.16, 1.85, (s & 1) ? '#b8824c' : '#a4703c');
      F.box(s * 0.56, by + 0.42, -0.86, 0.54, 0.12, 0.14, '#7a4e2c');
      F.box(s * 0.56, by + 0.42,  0.86, 0.54, 0.12, 0.14, '#7a4e2c');
    }
    for (const px of [-1.68, 0, 1.68]) {
      const py = 1.62 + Math.sin(((px + 1.68) / 3.36) * Math.PI) * 0.68;
      F.box(px, py + 0.28, -0.86, 0.16, 0.68, 0.16, '#643d20');
      F.box(px, py + 0.28,  0.86, 0.16, 0.68, 0.16, '#643d20');
    }
  }

  // 4) Staggered Stone Crossroad with Wooden Fences & Trimmed Hedges
  function buildCrossroadPavingModule(cx, baseY, cz, yaw = 0, season = 0) {
    const F = makeFrame(cx, baseY, cz, yaw);
    const isWin = season === 3;
    const pCols = isWin ? ['#e4edf7', '#d4e2f0', '#c4d4e6'] : ['#e8dec8', '#d8ccb4', '#c8bca4'];
    for (let ix = -2; ix <= 2; ix++) {
      for (let iz = -2; iz <= 2; iz++) {
        F.box(ix * 0.92, 0.12, iz * 0.92, 0.88, 0.24, 0.88, pCols[Math.abs(ix * 2 + iz) % 3]);
      }
    }
    // 4 corner wooden fences & trimmed green hedges
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      F.box(sx * 1.55, 0.52, sz * 1.55, 1.25, 0.72, 1.25, isWin ? '#d8e6f4' : '#589c38');
      F.box(sx * 1.65, 0.88, sz * 1.65, 0.75, 0.36, 0.75, isWin ? '#eef5fc' : '#6cb448');
      F.box(sx * 1.55, 0.62, sz * 0.92, 1.35, 0.68, 0.14, '#5e3c22');
      F.box(sx * 0.92, 0.62, sz * 1.55, 0.14, 0.68, 1.35, '#5e3c22');
    }
  }

  // 5) Zen Raked Gravel, Pond Stepping Stones & Mossy Rocks
  function buildZenPondSteppingModule(cx, baseY, cz, yaw = 0, season = 0) {
    const F = makeFrame(cx, baseY, cz, yaw);
    const isWin = season === 3;
    // Raked white gravel bank (NE) + turquoise pond (SW)
    F.box(1.15, 0.55, -1.15, 2.5, 0.9, 2.5, isWin ? '#e8f1fa' : '#f0eadc');
    for (let rz = -2.1; rz <= -0.2; rz += 0.45) {
      F.box(1.15, 1.02, rz, 2.2, 0.06, 0.16, '#dcd4c2');
    }
    F.box(-0.4, 0.36, 0.6, 4.2, 0.65, 3.6, '#42cce0', 0.25);
    // Curved border stones + 4 moss-capped pond stepping stones
    for (const [bx, bz] of [[0.0, -2.0], [0.1, -1.1], [0.4, -0.3], [1.1, 0.1], [1.9, 0.2]]) {
      F.box(bx, 0.85, bz, 0.65, 0.55, 0.65, '#888c86');
    }
    for (const [sx, sz] of [[-1.4, 0.2], [-0.4, 0.6], [0.5, 1.1], [-0.9, 1.6]]) {
      F.box(sx, 0.52, sz, 0.95, 0.42, 0.85, '#9ea29a');
      F.box(sx, 0.76, sz, 0.72, 0.12, 0.65, isWin ? '#eef5fc' : '#6aa844');
    }
    F.box(1.2, 1.35, -1.8, 0.85, 0.85, 0.85, '#7c807a');
    F.box(1.2, 1.82, -1.8, 0.65, 0.24, 0.65, isWin ? '#eef5fc' : '#6aa844');
  }

  // 6) Vermilion Torii Gate, Stone Steps & Mossy Boulders Approach
  function buildToriiApproachModule(cx, baseY, cz, yaw = 0, season = 0) {
    const F = makeFrame(cx, baseY, cz, yaw);
    const isWin = season === 3;
    F.box(0, 0.18, 0, 4.6, 0.36, 4.6, isWin ? '#e6eff8' : '#78b448');
    // 3-tier stone steps & staggered paving tiles
    for (let st = 0; st < 3; st++) {
      F.box(0, 0.38 + st * 0.22, 1.5 - st * 0.55, 1.8, 0.26, 0.58, (st & 1) ? '#dcd2bc' : '#cec3ab');
    }
    for (const [px, pz] of [[-0.4, -0.8], [0.5, -1.2], [-0.2, -1.7]]) {
      F.box(px, 0.40, pz, 0.72, 0.12, 0.58, '#d4cab4');
    }
    // Vermilion Torii Gate
    for (const sx of [-1.05, 1.05]) {
      F.box(sx, 0.52, -0.35, 0.44, 0.55, 0.44, '#2e2e32');
      F.box(sx, 1.85, -0.35, 0.28, 2.3, 0.28, '#d93a2b');
    }
    F.box(0, 2.55, -0.35, 2.75, 0.24, 0.26, '#d93a2b');
    F.box(0, 3.05, -0.35, 3.25, 0.26, 0.36, '#383a40');
    // Mossy boulders & shrubs flanking steps
    F.box(-1.55, 0.72, 0.75, 1.05, 0.85, 0.95, '#848882');
    F.box(-1.55, 1.18, 0.75, 0.85, 0.22, 0.75, isWin ? '#eef5fc' : '#6aa844');
    F.box(1.55, 0.62, 0.95, 0.85, 0.65, 0.85, '#848882');
    F.box(1.55, 0.98, 0.95, 0.65, 0.20, 0.65, isWin ? '#eef5fc' : '#6aa844');
  }

  // =========================================================================
  // 6 HIGH-DETAIL VOXEL CULTURAL & PROP MODULES (image.jpeg)
  // =========================================================================
  // 1) Outdoor Rock Onsen Bath with Bamboo Fence, Wooden Bucket & Steam
  function buildOnsenBathModule(cx, baseY, cz, yaw = 0, season = 0) {
    const F = makeFrame(cx, baseY, cz, yaw);
    const isWin = season === 3;
    const rocks = ['#4c5056', '#62666c', '#787c82'];
    // Bamboo fence on back & left sides
    for (const [fx, fz, fw, fd] of [[0, -2.15, 4.4, 0.16], [-2.15, 0, 0.16, 4.4]]) {
      F.box(fx, 1.05, fz, fw, 1.7, fd, '#b5934f');
      F.box(fx, 0.55, fz, fw + 0.04, 0.12, fd + 0.04, '#7a5b28');
      F.box(fx, 1.50, fz, fw + 0.04, 0.12, fd + 0.04, '#7a5b28');
    }
    // Rock rim & glowing turquoise hot spring water
    F.box(0, 0.42, 0, 3.6, 0.65, 3.6, '#52e4ec', 0.36);
    for (const [rx, rz, rh] of [
      [-1.5, -1.5, 1.4], [0, -1.6, 1.9], [1.4, -1.4, 1.3], [-1.6, 0.1, 1.1],
      [1.5, 0.2, 1.1], [-1.3, 1.5, 1.0], [0.1, 1.6, 0.95], [1.4, 1.4, 1.05],
    ]) {
      F.box(rx, rh * 0.5, rz, 1.05, rh, 1.05, rocks[Math.abs(Math.round(rx + rz)) % 3]);
      if (isWin) F.box(rx, rh + 0.12, rz, 0.9, 0.22, 0.9, '#f4f9ff');
    }
    // Wooden bath bucket (湯桶) + white voxel steam cubes
    F.box(0.85, 0.98, 1.45, 0.48, 0.34, 0.48, '#c48c48');
    for (const [sx, sy, sz, ss] of [[-0.5, 1.15, -0.3, 0.36], [0.4, 1.35, 0.2, 0.42], [-0.1, 1.65, -0.6, 0.32]]) {
      F.box(sx, sy, sz, ss, ss, ss, '#f4fbff', 0.28);
    }
  }

  // 2) Stepped Snow Kamakura Dome with Snow Lantern & Candle Pedestals
  function buildSnowKamakuraModule(cx, baseY, cz, yaw = 0) {
    const F = makeFrame(cx, baseY, cz, yaw);
    const colors = ['#d5e3ea','#e4eef1','#f1f4f1','#f3f7f8'];
    const step = 0.38;
    const shell = (x,y,z) => {
      if (y<0 || y>6) return false;
      const d = (x*x + z*z) / 24.5 + ((y+0.12)/6.58)**2;
      return d<=1.02 && (d>=0.60 || y===6) && !(z>=1 && Math.abs(x)<=1 && y<=3);
    };
    F.box(0, 0.045, 0, 3.78, 0.09, 3.61, '#e7eef0');
    for(let y=0;y<=6;y++) for(let z=-5;z<=5;z++) for(let x=-5;x<=5;x++) {
      if(!shell(x,y,z)) continue;
      let mask=0;
      for(let f=0;f<6;f++) {
        const [dx,dy,dz]=NEIGHBOR_FACES[f];
        if(!shell(x+dx,y+dy,z+dz)) mask|=1<<f;
      }
      if(mask) {
        const tone = y > 4 ? 3 : y > 1 ? 1 + (hash3(x,y,z)>0.65 ? 1 : 0) : (hash3(x,y,z)>0.44?1:0);
        F.detail(x*step,0.09+(y+0.5)*step,z*step,step,step,step,colors[tone],0,0,mask);
      }
    }
    F.box(0,0.48,0.28,0.43,0.075,0.35,'#ad6b39');
    F.box(0,0.58,0.27,0.09,0.15,0.09,'#f5db9e',1.18);
    F.box(0,0.69,0.27,0.06,0.105,0.06,'#ffc56b',2.2);
    F.box(0,0.371,1.90,1.12,0.08,0.78,'#be9b74');
    F.box(0,0.18,2.34,0.80,0.08,0.55,'#c5d2d5');
    F.light(0,0.77,0.85,1,0.68,0.30,7,true);
  }

  // 3) Stone-Paved Wooden Wisteria Arbor
  function buildWisteriaArborModule(cx, baseY, cz, yaw = 0, season = 0) {
    const F = makeFrame(cx, baseY, cz, yaw);
    const isWin = season === 3;
    const pCols = isWin ? ['#e4edf7', '#d4e2f0', '#c4d4e6'] : ['#9ea29a', '#b4b8b0', '#888c86'];
    for (let ix = -1; ix <= 1; ix++) {
      for (let iz = -1; iz <= 1; iz++) {
        F.box(ix * 1.1, 0.12, iz * 1.1, 1.04, 0.24, 1.04, pCols[Math.abs(ix + iz) % 3]);
      }
    }
    for (const sx of [-1.7, 1.7]) for (const sz of [-1.5, 1.5]) {
      F.box(sx, 1.35, sz, 0.24, 2.5, 0.24, '#6e4524');
    }
    for (const sz of [-1.5, 0, 1.5]) F.box(0, 2.65, sz, 4.0, 0.18, 0.20, '#8a5a32');
    for (const sx of [-1.7, -0.6, 0.6, 1.7]) F.box(sx, 2.78, 0, 0.18, 0.16, 3.6, '#8a5a32');
    const blossoms=['#70479c','#9165c0','#b489dc','#d0adde'];
    for (const sz of [-1.5,0,1.5]) {
      for (const side of [-1,1]) {
        F.box(side*1.53,2.82,sz,1.04,0.16,0.14,'#8c6a4b',0,0,0,side*-0.33);
        F.box(side*0.62,3.08,sz,1.09,0.15,0.14,'#987354',0,0,0,side*-0.20);
      }
    }
    for (let gx=-3;gx<=3;gx++) {
      for (let gz=-2;gz<=2;gz++) {
        const shade=hash3(gx,gz,Math.round(cx+cz));
        const y=3.06-(Math.abs(gx)*0.09)+shade*0.13;
        F.detail(gx*0.56,y,gz*0.64,0.59,0.23,0.65,isWin?'#d9e7eb':shade>0.50?'#5c864a':'#70964e',0,0,NO_BOTTOM);
        if ((gx+gz)%3===0) continue;
        const drop=0.40+shade*0.78;
        for(let row=0;row<3;row++) {
          const w=0.30-row*0.057;
          F.detail(gx*0.56+(row-1)*0.047,y-(row+0.55)*drop/3,gz*0.64+0.04*row,w,drop*0.39,w*0.89,
            isWin?'#d8dbe9':blossoms[(row+Math.floor(shade*2))%4],0,0,NO_BOTTOM);
        }
      }
    }
  }

  // 4) Voxel Koinobori (Carp Streamer) Poles
  function buildKoinoboriModule(cx, baseY, cz, yaw = 0) {
    const F = makeFrame(cx, baseY, cz, yaw);
    for (const sx of [-1.45, 1.45]) {
      F.box(sx, 0.35, 0, 0.65, 0.7, 0.65, '#8c8e88');
      F.box(sx, 2.15, 0, 0.22, 3.6, 0.22, '#6e4524');
    }
    F.box(0, 3.45, 0, 3.1, 0.06, 0.06, '#d8ceb8');
    F.box(0, 2.55, 0, 3.1, 0.06, 0.06, '#d8ceb8');
    const carps = [
      [-0.65, 3.25, '#3a66b8'], [0.65, 3.05, '#d93a2b'],
      [-0.65, 2.35, '#3aa8a8'], [0.65, 2.15, '#7cb842'],
    ];
    for (const [kx, ky, kc] of carps) {
      F.box(kx, ky, 0, 1.05, 0.38, 0.26, kc, 0.06, 0, 0, -0.18);
      F.box(kx - 0.36, ky + 0.06, 0.14, 0.14, 0.14, 0.06, '#ffffff');
    }
  }

  // 5) Wooden Fishing Pier, Fish Crates & Moored Rowboat
  function buildFishingPierModule(cx, baseY, cz, yaw = 0) {
    const F = makeFrame(cx, baseY, cz, yaw);
    F.box(0, 0.22, 0, 4.6, 0.42, 4.6, '#38c4dc', 0.24);
    for (const px of [-1.4, 1.4]) for (const pz of [-1.0, 1.0]) {
      F.box(px, 0.58, pz, 0.24, 1.15, 0.24, '#6b4426');
    }
    for (let s = -2; s <= 2; s++) {
      F.box(s * 0.65, 0.88, 0, 0.58, 0.16, 2.4, (s & 1) ? '#9c6838' : '#8a5a32');
    }
    // 2 wooden fish crates with silver fish
    for (const [fx, fz] of [[-0.5, 0.3], [0.6, -0.4]]) {
      F.box(fx, 1.08, fz, 0.68, 0.24, 0.52, '#a87442');
      F.box(fx, 1.20, fz, 0.52, 0.10, 0.38, '#9cb4c8');
    }
    // Moored wooden rowboat
    F.box(0.55, 0.48, 1.75, 2.4, 0.34, 0.95, '#8a5832', 0, 0.22);
    F.box(0.55, 0.68, 1.75, 1.8, 0.14, 0.65, '#c89658', 0, 0.22);
  }

  // 6) Glowing Paper Lantern & Glass Wind-Chime Gate Arch
  function buildLanternFurinGateModule(cx, baseY, cz, yaw = 0) {
    const F = makeFrame(cx, baseY, cz, yaw);
    for (const sx of [-1.45, 1.45]) {
      F.box(sx, 0.32, 0, 0.46, 0.64, 0.46, '#3a3c40');
      F.box(sx, 1.85, 0, 0.24, 3.0, 0.24, '#6e4524');
    }
    F.box(0, 3.15, 0, 3.6, 0.22, 0.24, '#6e4524');
    F.box(0, 2.55, 0, 3.1, 0.16, 0.16, '#8a5a32');
    // Glowing red/orange paper lanterns along top beam
    for (let lx = -1.2; lx <= 1.2; lx += 0.6) {
      F.box(lx, 2.86, 0.22, 0.32, 0.42, 0.32, (Math.round(lx * 10) & 1) ? '#ff6a38' : '#ffdc7a', -1.7);
    }
    // Colorful glass wind chimes hanging underneath
    const fCols = ['#7ad0e8', '#f0a8b8', '#b8f0a8', '#ffe084'];
    for (let i = 0; i < 4; i++) {
      const fx = -0.9 + i * 0.6;
      F.box(fx, 2.22, 0, 0.22, 0.24, 0.22, fCols[i], 0.5);
      F.box(fx, 1.88, 0, 0.10, 0.32, 0.04, '#fff4e0', 0.2);
    }
    F.light(0, 2.6, 0.3, 1.0, 0.68, 0.32, 16, true);
  }

  // A narrow street frontage shared by the new continuous rows.
  function buildStreetMachiya(cx, surface, cz, yaw, season, opts) {
    const F = makeFrame(cx, surface, cz, yaw);
    const pal = opts.pal;
    const style = opts.archStyle || 'machiya';
    const isDarkWood = style === 'funaya_shop' || style === 'buke_nagaya';
    const wood = isDarkWood ? '#3d2a1d' : (style === 'monzen_chaya' ? '#7a5233' : '#533621');
    const wallCol = style === 'funaya_shop' ? '#4f3a2b'
      : style === 'monzen_chaya' ? '#cfa97e'
      : style === 'sake_kura' ? '#f4ede0'
      : opts.plaster;
    const hw = 2.64, hd = 2.42;
    const stories = opts.stories || (opts.tall ? 2 : 1);
    const h = stories === 3 ? 6.76 : stories === 2 ? 4.88 : 3.10;
    buildStoneFoundation(F, hw, hd, 0.26, wood);
    F.box(0, 0.28 + h / 2, 0, hw * 2, h, hd * 2, wallCol);

    // Lower-wall treatment: namako-kabe for sake_kura, yakisugi planks for funaya/buke, standard trim otherwise
    if (style === 'sake_kura') {
      F.box(0, 1.25, hd + 0.015, hw * 2 + 0.04, 1.92, 0.08, '#2d343e');
      for (let nx = -2.1; nx <= 2.1; nx += 0.84) {
        F.box(nx, 1.25, hd + 0.055, 0.12, 1.82, 0.05, '#efe8da', 0, 0, 0.65);
        F.box(nx, 1.25, hd + 0.055, 0.12, 1.82, 0.05, '#efe8da', 0, 0, -0.65);
      }
      F.box(0, 2.22, hd + 0.03, hw * 2 + 0.06, 0.12, 0.10, '#efe8da');
    } else if (style === 'funaya_shop' || style === 'buke_nagaya') {
      F.box(0, 1.05, hd + 0.014, hw * 2 + 0.03, 1.54, 0.06, '#33261d');
      for (let px = -2.3; px <= 2.3; px += 0.38) {
        F.box(px, 1.05, hd + 0.04, 0.06, 1.50, 0.04, '#241a14');
      }
      buildWallTrim(F, 0, hd, hw, 1.23, 0.28, 3.01);
    } else {
      buildWallTrim(F, 0, hd, hw, 1.23, 0.28, 3.01);
    }

    buildShoji(F, 0, 1.48, hd + 0.021, 2.17, 2.14, 0.14, 0, wood);
    for (const side of [-1, 1]) {
      buildShoji(F, side * 1.86, 1.65, hd + 0.026, 0.87, 1.13, 0.12, 0, wood);
      F.box(side * (hw - 0.13), h * 0.56, -0.08, 0.18, h * 0.96, hd * 2 + 0.14, wood);
    }
    buildNoren(F, 0, 2.63, hd + 0.33, 2.19, 0.61, opts.noren);
    buildEngawa(F, 0, hd + 0.34, 3.24, 0.72, 0.02, 0.27);
    if (style === 'wagashi') {
      // Red cloth over the engawa bench + bright vermilion wagasa parasol
      F.box(0, 0.31, hd + 0.34, 3.20, 0.06, 0.70, '#c0342b');
      F.box(-1.68, 1.32, hd + 0.54, 0.09, 2.10, 0.09, '#7a5230');
      F.box(-1.68, 2.38, hd + 0.54, 1.48, 0.12, 1.48, '#c83428');
      F.box(-1.68, 2.48, hd + 0.54, 0.96, 0.10, 0.96, '#d94538');
    }
    if (style === 'lantern_shop') {
      const lCols = ['#ffcf70', '#f57654', '#ffe8a3', '#e85b4c', '#ffd478'];
      for (let li = 0; li < 5; li++) {
        buildPaperLantern(F, -1.6 + li * 0.8, 2.34, hd + 0.44, 0.28, 0.44, lCols[li], 0.24);
      }
    } else if (style === 'ryotei') {
      for (const lx of [-1.42, 1.42]) {
        buildPaperLantern(F, lx, 2.30, hd + 0.43, 0.32, 0.50, '#ffcf76', 0.26);
      }
    } else {
      buildPaperLantern(F, 1.37, 2.30, hd + 0.41, 0.30, 0.48, '#f0bf77', 0.27);
    }

    buildSteppedEaveAwning(F, 0, 2.81, hd + 0.33, 5.26, 0.77, pal, season, wood);

    if (stories >= 2) {
      if (style === 'ryotei') {
        buildShoji(F, 0, 4.18, hd + 0.025, 4.10, 1.42, 0.16, 0, wood);
        F.box(0, 3.55, hd + 0.36, 4.30, 0.14, 0.12, '#b8362a');
        for (let bx = -1.98; bx <= 2.02; bx += 0.44) {
          F.box(bx, 3.40, hd + 0.36, 0.08, 0.32, 0.09, '#9e2b22');
        }
      } else if (style === 'sake_kura') {
        for (const wx of [-1.25, 1.25]) {
          F.box(wx, 4.15, hd + 0.03, 0.74, 0.78, 0.10, '#2d2620');
          F.box(wx, 4.15, hd + 0.07, 0.52, 0.58, 0.05, '#ffe099', 0, 0, 0, 0, 0.9);
        }
      } else {
        buildShoji(F, 0, 4.15, hd + 0.025, 3.75, 1.35, 0.15, 0, wood);
      }
      F.box(0, 3.29, hd + 0.041, 5.30, 0.14, 0.19, wood);
    }
    if (stories === 3) {
      buildShoji(F, 0, 6.14, hd + 0.031, 3.57, 1.05, 0.14, 0, wood);
      buildSteppedEaveAwning(F, 0, 5.06, hd + 0.25, 5.12, 0.52, pal, season, wood);
      F.box(0, 5.64, hd + 0.36, 3.92, 0.14, 0.12, style === 'ryotei' ? '#b8362a' : '#a64432');
      for (let x = -1.86; x < 1.95; x += 0.43) F.box(x, 5.49, hd + 0.36, 0.08, 0.31, 0.09, style === 'ryotei' ? '#9e2b22' : '#9a412d');
    }

    // Optional L-wing 1-story side annex for natural silhouette variety
    if (opts.lWing && stories >= 2) {
      const ws = opts.seed % 2 === 0 ? -1 : 1;
      F.box(ws * (hw + 0.55), 1.65, -0.55, 1.15, 2.75, 2.95, wallCol);
      buildRoof(F, 3.05, 0.72, 1.55, 3, pal, season, { form: 'kirizuma', eaveX: 0.32, eaveZ: 0.32, goldCaps: false });
      F.move = undefined;
    }

    buildRoof(F, h + 0.32, hw, hd, 5, pal, season, {
      form: (opts.hipped || style === 'ryotei') ? 'irimoya' : 'kirizuma',
      eaveX: 0.58, eaveZ: 0.57, goldCaps: Boolean(opts.tall || style === 'ryotei'),
    });

    // Style-specific storefront craft details
    const x = opts.seed % 2 ? -2.22 : 2.22;
    if (style === 'sake_kura') {
      // Hanging green cedar sugidama + stacked sake barrels
      F.box(0, 2.28, hd + 0.62, 0.52, 0.52, 0.52, '#4c6e3b');
      buildSakeBarrel(F, -2.05, 0.01, hd + 0.48, 0.54, '#2f5378');
      buildSakeBarrel(F, -1.45, 0.01, hd + 0.48, 0.54, '#a6382e');
    } else if (style === 'gofuku') {
      const boltCols = ['#c9404b', '#7b448f', '#2e7d82', '#e2a832'];
      for (let bi = 0; bi < 4; bi++) {
        F.box(-1.85 + bi * 0.24, 0.62, hd + 0.52, 0.18, 0.72, 0.18, boltCols[bi]);
      }
      buildShopSign(F, 2.25, 1.55, hd + 0.42, '#7b448f');
    } else if (style === 'funaya_shop') {
      buildWoodCrate(F, x, 0.01, hd + 0.46, 0.52);
      F.box(-x, 0.24, hd + 0.46, 0.62, 0.34, 0.44, '#5a6f82');
    } else if (opts.seed % 3 === 0) {
      buildGlazedJar(F, x, 0.01, hd + 0.47, 0.45, '#49857d');
    } else {
      buildFlowerPlanter(F, x, 0.01, hd + 0.44, opts.seed % 2 ? 'ajisai' : 'tsubaki', season);
    }

    F.collider(hw, hd, 0.19);
    const door = F.pt(0, 1.2, hd + 0.92);
    Scene.enterableBuildings.push({ name: opts.name, variant: 'streetMachiya', interiorType: opts.interiorType,
      twoStory: stories >= 2, norenHex: opts.noren, seed: opts.seed, cx, cy: surface + h * 0.54, cz,
      doorX: door[0], doorY: door[1], doorZ: door[2], radius: 4.6 });
  }

  function buildKawadokoTerrace(cx, surface, cz, yaw, season) {
    const F = makeFrame(cx, surface, cz, yaw);
    F.box(0, 0.20, 0, 3.2, 0.16, 2.2, '#7c5334');
    for (const px of [-1.35, 1.35]) for (const pz of [-0.90, 0.90]) {
      F.box(px, -0.35, pz, 0.18, 1.05, 0.18, '#4d3320');
    }
    F.box(0, 0.31, 0, 2.95, 0.07, 1.95, '#be362b'); // Red mosen cloth
    F.box(0, 0.56, 0, 1.10, 0.24, 0.78, '#5c3a22'); // Low tea table
    F.box(-0.22, 0.72, 0.04, 0.22, 0.14, 0.22, '#e8e0cf');
    buildPaperLantern(F, -1.35, 0.95, 0.85, 0.24, 0.36, '#ffd27a', 0.20);
    buildPaperLantern(F, 1.35, 0.95, 0.85, 0.24, 0.36, '#f26f52', 0.20);
  }

  function buildLanternGarland(x1, y, z1, x2, z2, count = 7) {
    const dx = x2 - x1, dz = z2 - z1;
    const len = Math.hypot(dx, dz) || 1;
    const yaw = Math.atan2(dx, dz);
    for (let i = 0; i <= 10; i++) {
      const u = i / 10;
      const sag = Math.sin(u * Math.PI) * 0.65;
      addBox(x1 + dx * u, y - sag, z1 + dz * u, 0.06, 0.06, len / 10 + 0.04, '#2a221d', 0, yaw);
    }
    for (let i = 1; i < count; i++) {
      const u = i / count;
      const sag = Math.sin(u * Math.PI) * 0.65;
      const lx = x1 + dx * u, ly = y - sag - 0.22, lz = z1 + dz * u;
      const col = i % 2 === 0 ? '#ffd178' : '#f26a4b';
      addBox(lx, ly + 0.20, lz, 0.04, 0.16, 0.04, '#2a221d');
      addBox(lx, ly, lz, 0.26, 0.34, 0.26, col, 1.6);
    }
  }

  // Hero Lower-Town #1: Three-Story Grand Ryotei (三階建て豪華料亭・花街の主役)
  function buildGrandRyotei(cx, surface, cz, yaw, season, opts = {}) {
    if (isMainIsland(cx, cz) && H.MasterMachiya && H.MasterMachiya.buildKawadokoInn) { H.MasterMachiya.buildKawadokoInn(cx, surface, cz, yaw, 0.52); return; }
    const F = makeFrame(cx, surface, cz, yaw);
    const pal = opts.pal || ROOF_PALETTES[0];
    const wood = '#4a2c1b';
    const lacq = '#b83428';
    const hw = 2.75, hd = 2.42;
    const name = opts.name || '花街の三層料亭';

    // 1F Stone foundation, wide timber engawa, glowing shoji doors, noren & twin andon lanterns
    buildStoneFoundation(F, hw, hd, 0.34, wood);
    F.box(0, 1.72, 0, hw * 2, 2.76, hd * 2, '#f4ebd9');
    F.box(0, 0.85, hd + 0.015, hw * 2 + 0.03, 1.12, 0.06, '#5c3a22');
    for (const sx of [-2.68, -1.35, 1.35, 2.68]) {
      F.box(sx, 1.72, hd + 0.02, 0.18, 2.78, 0.18, wood);
      F.box(sx, 1.72, -hd - 0.02, 0.18, 2.78, 0.18, wood);
    }
    buildShoji(F, 0, 1.54, hd + 0.03, 2.45, 2.15, 0.15, 0, wood);
    for (const sx of [-2.02, 2.02]) buildShoji(F, sx, 1.68, hd + 0.03, 0.95, 1.35, 0.14, 0, wood);
    buildShoji(F, hw + 0.02, 1.68, 0, 0.14, 1.45, 3.2, Math.PI / 2, wood);
    buildShoji(F, -hw - 0.02, 1.68, 0, 0.14, 1.45, 3.2, -Math.PI / 2, wood);
    buildNoren(F, 0, 2.68, hd + 0.36, 2.38, 0.64, opts.noren || '#9e2b25', 4);
    buildEngawa(F, 0, hd + 0.36, 3.60, 0.78, 0.04, 0.30);
    for (const ax of [-1.85, 1.85]) {
      F.box(ax, 0.72, hd + 0.56, 0.34, 0.82, 0.34, '#3d2718');
      F.box(ax, 0.86, hd + 0.56, 0.24, 0.42, 0.24, '#ffe08f', 1.8);
    }
    // 1F upturned eave + row of 6 glowing lanterns
    buildRoof(F, 3.05, hw + 0.08, hd + 0.18, 3, pal, season, { form: 'irimoya', eaveX: 0.56, eaveZ: 0.62, goldCaps: false });
    for (let li = 0; li < 6; li++) {
      const lx = -2.2 + li * 0.88;
      buildPaperLantern(F, lx, 2.48, hd + 0.56, 0.26, 0.40, li % 2 === 0 ? '#ffd074' : '#f06348', 0.24);
    }

    // 2F Body + wrap-around vermilion high-railing balcony + projecting shoji bay
    F.box(0, 4.42, -0.06, hw * 1.86, 2.15, hd * 1.84, '#f6efe1');
    buildShoji(F, 0, 4.48, hd * 0.92 + 0.08, 4.15, 1.48, 0.18, 0, wood);
    buildShoji(F, hw * 0.93 + 0.03, 4.48, -0.06, 0.14, 1.38, 3.1, Math.PI / 2, wood);
    buildShoji(F, -hw * 0.93 - 0.03, 4.48, -0.06, 0.14, 1.38, 3.1, -Math.PI / 2, wood);
    // 2F Vermilion Balcony & Balusters
    F.box(0, 3.44, 0, hw * 2 + 0.38, 0.18, hd * 2 + 0.38, '#7c4c2b');
    F.box(0, 3.86, hd + 0.20, hw * 2 + 0.44, 0.11, 0.12, lacq);
    F.box(0, 3.86, -hd - 0.20, hw * 2 + 0.44, 0.11, 0.12, lacq);
    for (const bx of [-hw - 0.20, hw + 0.20]) F.box(bx, 3.86, 0, 0.12, 0.11, hd * 2 + 0.44, lacq);
    for (let rx = -hw - 0.16; rx <= hw + 0.18; rx += 0.44) {
      F.box(rx, 3.68, hd + 0.20, 0.08, 0.38, 0.08, lacq);
      F.box(rx, 3.68, -hd - 0.20, 0.08, 0.38, 0.08, lacq);
    }
    for (let rz = -hd + 0.2; rz <= hd - 0.2; rz += 0.46) {
      F.box(hw + 0.20, 3.68, rz, 0.08, 0.38, 0.08, lacq);
      F.box(-hw - 0.20, 3.68, rz, 0.08, 0.38, 0.08, lacq);
    }
    buildRoof(F, 5.48, hw * 0.96, hd * 0.96, 3, pal, season, { form: 'irimoya', eaveX: 0.56, eaveZ: 0.56, goldCaps: false });

    // 3F Grand Pavilion + vermilion balcony + karahafu front gable + golden ridge roof
    F.box(0, 6.72, -0.08, hw * 1.56, 1.85, hd * 1.52, '#f7f1e3');
    buildShoji(F, 0, 6.78, hd * 0.76 + 0.04, 3.45, 1.24, 0.16, 0, wood);
    buildShoji(F, hw * 0.78 + 0.03, 6.78, -0.08, 0.14, 1.15, 2.4, Math.PI / 2, wood);
    buildShoji(F, -hw * 0.78 - 0.03, 6.78, -0.08, 0.14, 1.15, 2.4, -Math.PI / 2, wood);
    F.box(0, 5.84, 0, hw * 1.76, 0.16, hd * 1.72, '#7c4c2b');
    F.box(0, 6.20, hd * 0.86, hw * 1.80, 0.10, 0.10, lacq);
    for (let rx = -hw * 0.85; rx <= hw * 0.86; rx += 0.42) F.box(rx, 6.04, hd * 0.86, 0.08, 0.34, 0.08, lacq);
    // Front Karahafu arched gable + golden crest
    for (let step = 0; step < 5; step++) {
      const gw = 2.1 - step * 0.36;
      const gy = 5.42 + step * 0.15;
      F.box(0, gy, hd + 0.46 - step * 0.06, gw, 0.15, 0.42, pal.r1);
    }
    F.box(0, 6.18, hd + 0.32, 0.32, 0.24, 0.26, '#e6bd45');
    buildRoof(F, 7.64, hw * 0.84, hd * 0.82, 5, pal, season, { form: 'irimoya', eaveX: 0.65, eaveZ: 0.65, goldCaps: true });

    // Optional integrated Kawadoko river-viewing deck on canal side
    if (opts.withKawadoko) {
      const kdZ = hd + 1.48;
      F.box(0, 0.24, kdZ, 3.6, 0.16, 1.9, '#7a5133');
      for (const px of [-1.5, 1.5]) for (const pz of [kdZ - 0.75, kdZ + 0.75]) {
        F.box(px, -0.35, pz, 0.18, 1.05, 0.18, '#4a311e');
      }
      F.box(0, 0.34, kdZ, 3.35, 0.07, 1.65, '#c2342a');
      F.box(0, 0.56, kdZ, 1.05, 0.22, 0.72, '#5c3a22');
      F.box(0, 0.64, kdZ + 0.84, 3.64, 0.10, 0.10, lacq);
      for (let rx = -1.65; rx <= 1.68; rx += 0.55) F.box(rx, 0.48, kdZ + 0.84, 0.08, 0.34, 0.08, lacq);
      buildPaperLantern(F, -1.55, 0.94, kdZ + 0.76, 0.22, 0.34, '#ffd47e', 0.18);
      buildPaperLantern(F, 1.55, 0.94, kdZ + 0.76, 0.22, 0.34, '#f26f52', 0.18);
    }

    F.light(0, 3.2, hd + 1.2, 1.0, 0.76, 0.36, 16, true);
    F.collider(hw + 0.1, hd + 0.1, 0.20);
    const door = F.pt(0, 1.2, hd + 1.1);
    Scene.enterableBuildings.push({ name, variant: 'grandRyotei', interiorType: 'ryokan', twoStory: true,
      norenHex: opts.noren || '#9e2b25', seed: opts.seed || 7101, cx, cy: surface + 4.0, cz,
      doorX: door[0], doorY: door[1], doorZ: door[2], radius: 5.0 });
  }

  // Hero Lower-Town #2: Grand Sake Brewery (重厚な老舗酒蔵・立体なまこ壁と杉玉)
  function buildGrandSakeBrewery(cx, surface, cz, yaw, season, opts = {}) {
    if (isMainIsland(cx, cz) && H.MasterMachiya && H.MasterMachiya.buildKyotoBrewery) { H.MasterMachiya.buildKyotoBrewery(cx, surface, cz, yaw, 0.52); return; }
    const F = makeFrame(cx, surface, cz, yaw);
    const pal = opts.pal || ROOF_PALETTES[5];
    const wood = '#382519';
    const hw = 2.70, hd = 2.42;
    const name = opts.name || '老舗酒蔵・ひだまり錦';

    buildStoneFoundation(F, hw, hd, 0.34, wood);
    F.box(0, 2.75, 0, hw * 2, 4.82, hd * 2, '#f2ece0');

    // 1F 3D Raised Namako-kabe across front and sides
    F.box(0, 1.38, hd + 0.02, hw * 2 + 0.04, 2.08, 0.08, '#282e38');
    for (let nx = -2.2; nx <= 2.2; nx += 0.74) {
      F.box(nx, 1.38, hd + 0.07, 0.11, 1.98, 0.06, '#f4efe2', 0, 0, 0.68);
      F.box(nx, 1.38, hd + 0.07, 0.11, 1.98, 0.06, '#f4efe2', 0, 0, -0.68);
    }
    F.box(0, 2.44, hd + 0.04, hw * 2 + 0.08, 0.14, 0.10, '#f4efe2');
    for (const side of [-1, 1]) {
      F.box(side * (hw + 0.02), 1.38, 0, 0.08, 2.08, hd * 2 + 0.04, '#282e38');
      for (let nz = -1.8; nz <= 1.8; nz += 0.76) {
        F.box(side * (hw + 0.07), 1.38, nz, 0.06, 1.96, 0.11, '#f4efe2', 0.68, 0, 0);
        F.box(side * (hw + 0.07), 1.38, nz, 0.06, 1.96, 0.11, '#f4efe2', -0.68, 0, 0);
      }
    }

    // Heavy charcoal vault door + glowing lattice storehouse windows
    F.box(0, 1.48, hd + 0.06, 1.95, 2.28, 0.12, '#20252e');
    for (const bx of [-0.52, 0.52]) F.box(bx, 1.48, hd + 0.12, 0.10, 2.10, 0.06, '#464d59');
    for (const wx of [-1.45, 1.45]) {
      F.box(wx, 3.82, hd + 0.03, 0.86, 0.92, 0.10, '#25282e');
      F.box(wx, 3.82, hd + 0.08, 0.62, 0.70, 0.06, '#ffe096', 1.5);
      for (const gx of [-0.16, 0.16]) F.box(wx + gx, 3.82, hd + 0.11, 0.06, 0.74, 0.04, '#1b1e24');
    }

    // Deep front lower eave awning + indigo noren + spherical green Sugidama + Komodaru barrels
    buildSteppedEaveAwning(F, 0, 2.86, hd + 0.40, 5.45, 0.92, pal, season, wood);
    buildNoren(F, 0, 2.58, hd + 0.42, 2.15, 0.66, '#1f3a66', 3);
    // 3D multi-voxel green Sugidama hanging under front eave
    F.box(0, 2.56, hd + 0.86, 0.06, 0.34, 0.06, '#5c3b22');
    F.box(0, 2.26, hd + 0.86, 0.56, 0.56, 0.56, '#3f6b32');
    F.box(0, 2.26, hd + 0.86, 0.68, 0.38, 0.38, '#4e7e3e');
    F.box(0, 2.26, hd + 0.86, 0.38, 0.68, 0.38, '#4e7e3e');
    F.box(0, 2.26, hd + 0.86, 0.38, 0.38, 0.68, '#365c2b');

    // Stacked Komodaru sake barrels & wooden brewery sign
    buildSakeBarrel(F, -2.05, 0.02, hd + 0.54, 0.58, '#264b78');
    buildSakeBarrel(F, -1.42, 0.02, hd + 0.54, 0.58, '#a6382e');
    buildSakeBarrel(F, -1.73, 0.60, hd + 0.54, 0.54, '#264b78');
    buildSakeBarrel(F, 1.98, 0.02, hd + 0.54, 0.56, '#3e6b48');
    buildShopSign(F, 2.38, 1.72, hd + 0.46, '#1f3a66');
    buildPaperLantern(F, 1.35, 2.35, hd + 0.52, 0.30, 0.48, '#ffd47c', 0.24);

    // Heavy stepped slate/charcoal roof + thick white plaster ridge & onigawara
    buildRoof(F, 5.18, hw + 0.08, hd + 0.08, 5, pal, season, { form: 'kirizuma', eaveX: 0.62, eaveZ: 0.60, goldCaps: false });
    F.box(0, 6.95, 0, hw * 1.92, 0.28, 0.34, '#f4efe2');
    for (const ox of [-hw * 0.96, hw * 0.96]) F.box(ox, 7.06, 0, 0.26, 0.42, 0.42, '#e6dfd0');

    F.light(0, 2.6, hd + 1.0, 1.0, 0.78, 0.40, 14, true);
    F.collider(hw + 0.08, hd + 0.08, 0.20);
    const door = F.pt(0, 1.2, hd + 1.05);
    Scene.enterableBuildings.push({ name, variant: 'grandSakeBrewery', interiorType: 'kura', twoStory: true,
      norenHex: '#1f3a66', seed: opts.seed || 7201, cx, cy: surface + 3.2, cz,
      doorX: door[0], doorY: door[1], doorZ: door[2], radius: 4.8 });
  }

  // Hero Lower-Town #3: Grand Teahouse (華やかな老舗茶屋・赤い番傘と縁側)
  function buildGrandTeahouse(cx, surface, cz, yaw, season, opts = {}) {
    if (isMainIsland(cx, cz) && H.MasterMachiya && H.MasterMachiya.buildGionOchaya) { H.MasterMachiya.buildGionOchaya(cx, surface, cz, yaw, 0.52); return; }
    const F = makeFrame(cx, surface, cz, yaw);
    const pal = opts.pal || ROOF_PALETTES[6]; // Verdigris copper or cedar
    const wood = '#6b4428';
    const hw = 2.66, hd = 2.36;
    const name = opts.name || '老舗の甘味茶屋';

    buildStoneFoundation(F, hw, hd, 0.28, wood);
    F.box(0, 1.56, 0, hw * 2, 2.52, hd * 2, '#f4ead8');
    F.box(0, 3.68, -0.06, hw * 1.78, 1.78, hd * 1.76, '#f6eee0');
    buildWallTrim(F, 0, hd, hw, 1.24, 0.28, 2.82);

    // Fine wooden lattice doors & glowing shoji windows
    buildShoji(F, 0, 1.44, hd + 0.025, 2.25, 2.05, 0.14, 0, wood);
    for (const sx of [-1.85, 1.85]) buildShoji(F, sx, 1.54, hd + 0.03, 0.88, 1.24, 0.12, 0, wood);
    buildShoji(F, 0, 3.74, hd * 0.88 + 0.03, 3.65, 1.22, 0.14, 0, wood);
    buildShoji(F, hw * 0.89 + 0.02, 3.74, -0.06, 0.14, 1.15, 2.4, Math.PI / 2, wood);
    buildShoji(F, -hw * 0.89 - 0.02, 3.74, -0.06, 0.14, 1.15, 2.4, -Math.PI / 2, wood);

    buildNoren(F, 0, 2.58, hd + 0.34, 2.22, 0.60, opts.noren || '#b83a32', 4);
    buildSteppedEaveAwning(F, 0, 2.82, hd + 0.36, 5.26, 0.82, pal, season, wood);
    buildRoof(F, 4.60, hw * 0.94, hd * 0.94, 5, pal, season, { form: 'irimoya', eaveX: 0.60, eaveZ: 0.58, goldCaps: false });

    // Wide veranda + red-cloth bench + dango display + large sculpted Red Wagasa Parasol
    buildEngawa(F, 0, hd + 0.42, 4.10, 0.92, 0.02, 0.28);
    F.box(0.55, 0.34, hd + 0.50, 2.35, 0.07, 0.72, '#c43228'); // Red cloth bench
    // Dango & wagashi display tray
    F.box(1.95, 0.48, hd + 0.48, 0.74, 0.46, 0.54, '#7a5130');
    for (const [dx, col] of [[-0.18, '#f4a4b8'], [0.0, '#f5efe0'], [0.18, '#6ca854']]) {
      F.box(1.95 + dx, 0.75, hd + 0.48, 0.16, 0.12, 0.32, col);
    }
    // Large sculpted red wagasa parasol (bamboo pole + radial ribs + domed canopy)
    const ux = -1.62, uz = hd + 0.62;
    F.box(ux, 1.38, uz, 0.09, 2.25, 0.09, '#8c6238');
    F.box(ux, 2.38, uz, 1.85, 0.10, 1.85, '#c63226');
    F.box(ux, 2.48, uz, 1.38, 0.10, 1.38, '#d43d30');
    F.box(ux, 2.57, uz, 0.82, 0.09, 0.82, '#de4a3d');
    F.box(ux, 2.64, uz, 0.24, 0.08, 0.24, '#3d281a');

    for (const lx of [-1.25, 1.25]) buildPaperLantern(F, lx, 2.34, hd + 0.46, 0.28, 0.44, '#ffcf74', 0.25);
    buildFlowerPlanter(F, 2.24, 0.02, hd + 0.52, season === 2 ? 'momiji' : 'tsubaki', season);

    F.light(0, 2.5, hd + 1.0, 1.0, 0.78, 0.40, 14, true);
    F.collider(hw, hd, 0.20);
    const door = F.pt(0, 1.2, hd + 1.0);
    Scene.enterableBuildings.push({ name, variant: 'grandTeahouse', interiorType: 'teahouse', twoStory: true,
      norenHex: opts.noren || '#b83a32', seed: opts.seed || 7301, cx, cy: surface + 2.8, cz,
      doorX: door[0], doorY: door[1], doorZ: door[2], radius: 4.8 });
  }

  // =========================================================================
  // CASTLE-GRADE MEGA-COMPOUNDS FOR LOWER TOWN (buildCastleKeep Density!)
  // =========================================================================

  // Mega-Compound #1: Grand Ryotei & Kabuki-za Theater Complex (大料亭・歌舞伎座風豪華劇場)
  function buildGrandRyoteiComplex(cx, surface, cz, yaw, season, opts = {}) {
    if (isMainIsland(cx, cz) && H.MasterMachiya && H.MasterMachiya.buildLakesideRyotei) { H.MasterMachiya.buildLakesideRyotei(cx, surface, cz, yaw, 0.44); return; }
    const F = makeFrame(cx, surface, cz, yaw);
    const pal = opts.pal || ROOF_PALETTES[0];
    const wood = '#4a2c1b';
    const lacq = '#b83428';
    const name = opts.name || 'ひだまり大劇場・花街料亭';

    // Stone Ishigaki Podium with wall.detail() per-stone masonry & central stone stairs
    F.box(0, 0.48, 0, 16.4, 0.96, 6.4, '#8d877d');
    const masonry = ['#a49c8d', '#b6aa94', '#c0b49e', '#8c867c'];
    for (let course = 0; course < 2; course++) {
      for (let x = -7.8; x < 7.8; x += 1.28) {
        F.detail(x + 0.62, 0.26 + course * 0.44, 3.24, 1.22, 0.40, 0.14,
          masonry[Math.floor(hash3(Math.round(x * 13), course, 7) * masonry.length)]);
        F.detail(x + 0.62, 0.26 + course * 0.44, -3.24, 1.22, 0.40, 0.14,
          masonry[Math.floor(hash3(Math.round(x * 13), course, 19) * masonry.length)]);
      }
    }
    for (let s = 0; s < 4; s++) {
      F.box(0, 0.14 + s * 0.22, 3.85 - s * 0.26, 3.4, 0.24, 0.34, '#c8bca6');
    }

    // Main 3-tier Theater / Ryotei Hall
    const mhw = 3.85, mhd = 2.65;
    F.box(0, 2.38, 0, mhw * 2, 2.84, mhd * 2, '#f5ecda');
    buildWallTrim(F, 0, mhd, mhw, 1.45, 0.96, 3.76);
    buildShoji(F, 0, 2.25, mhd + 0.03, 3.2, 2.15, 0.15, 0, wood);
    buildNoren(F, 0, 3.38, mhd + 0.36, 3.0, 0.66, '#9e2b25', 5);
    for (const ax of [-2.35, 2.35]) {
      F.box(ax, 1.44, mhd + 0.56, 0.36, 0.86, 0.36, '#3b2416');
      F.box(ax, 1.58, mhd + 0.56, 0.26, 0.44, 0.26, '#ffe08f', 1.9);
    }
    // Row of 8 glowing festival lanterns under main 1F eave
    buildRoof(F, 3.82, mhw + 0.12, mhd + 0.18, 3, pal, season, { form: 'irimoya', eaveX: 0.62, eaveZ: 0.64, goldCaps: false });
    for (let li = 0; li < 8; li++) {
      buildPaperLantern(F, -3.15 + li * 0.90, 3.16, mhd + 0.58, 0.26, 0.42, li % 2 === 0 ? '#ffd074' : '#ef5e44', 0.24);
    }

    // 2F & 3F Main Hall + Vermilion High-Railing Balconies + Front Karahafu Entrance Gable
    F.box(0, 5.18, -0.05, mhw * 1.84, 2.16, mhd * 1.82, '#f6efe0');
    buildShoji(F, 0, 5.24, mhd * 0.91 + 0.06, 5.6, 1.48, 0.16, 0, wood);
    F.box(0, 4.18, 0, mhw * 2 + 0.36, 0.18, mhd * 2 + 0.36, '#7c4c2b');
    F.box(0, 4.62, mhd + 0.20, mhw * 2 + 0.40, 0.11, 0.12, lacq);
    for (let rx = -mhw; rx <= mhw + 0.05; rx += 0.45) F.box(rx, 4.44, mhd + 0.20, 0.08, 0.38, 0.08, lacq);
    buildRoof(F, 6.26, mhw * 0.94, mhd * 0.94, 3, pal, season, { form: 'irimoya', eaveX: 0.60, eaveZ: 0.60, goldCaps: false });

    F.box(0, 7.50, -0.08, mhw * 1.54, 1.84, mhd * 1.50, '#f7f1e3');
    buildShoji(F, 0, 7.56, mhd * 0.75 + 0.04, 4.4, 1.24, 0.16, 0, wood);
    buildShoji(F, mhw * 0.77 + 0.03, 7.56, -0.08, 0.14, 1.15, 2.8, Math.PI / 2, wood);
    buildShoji(F, -mhw * 0.77 - 0.03, 7.56, -0.08, 0.14, 1.15, 2.8, -Math.PI / 2, wood);
    // Front Karahafu arched gable + golden crest
    for (let step = 0; step < 5; step++) {
      F.box(0, 6.22 + step * 0.15, mhd + 0.46 - step * 0.06, 2.6 - step * 0.42, 0.15, 0.44, pal.r1);
    }
    F.box(0, 7.02, mhd + 0.32, 0.36, 0.28, 0.28, '#e8bf44');
    buildRoof(F, 8.42, mhw * 0.84, mhd * 0.82, 5, pal, season, { form: 'irimoya', eaveX: 0.70, eaveZ: 0.70, goldCaps: true });

    // Left & Right 2-Story Wing Pavilions (wing = makeFrame)
    for (const side of [-1, 1]) {
      const [wx, wy, wz] = F.pt(5.85 * side, 0.96, -0.15);
      const wing = makeFrame(wx, wy, wz, yaw);
      const whw = 2.05, whd = 2.28;
      wing.box(0, 1.32, 0, whw * 2, 2.64, whd * 2, '#f4ebd9');
      buildShoji(wing, 0, 1.38, whd + 0.03, 2.6, 1.65, 0.14, 0, wood);
      buildShoji(wing, side * (whw + 0.03), 1.38, 0, 0.14, 1.55, 2.6, side * Math.PI / 2, wood);
      buildRoof(wing, 2.66, whw + 0.08, whd + 0.08, 2, pal, season, { form: 'irimoya', eaveX: 0.46, eaveZ: 0.46, goldCaps: false });
      wing.box(0, 3.85, 0, whw * 1.82, 1.82, whd * 1.80, '#f6efe0');
      buildShoji(wing, 0, 3.92, whd * 0.90 + 0.04, 2.8, 1.24, 0.14, 0, wood);
      wing.box(0, 3.04, whd + 0.16, whw * 1.96, 0.10, 0.10, lacq);
      for (let rx = -whw * 0.92; rx <= whw * 0.94; rx += 0.44) wing.box(rx, 2.86, whd + 0.16, 0.08, 0.36, 0.08, lacq);
      buildRoof(wing, 4.78, whw * 0.96, whd * 0.96, 4, pal, season, { form: 'irimoya', eaveX: 0.54, eaveZ: 0.54, goldCaps: true });
      for (let li = 0; li < 4; li++) {
        buildPaperLantern(wing, -1.35 + li * 0.90, 2.24, whd + 0.44, 0.24, 0.38, '#ffd278', 0.22);
      }
    }

    // Wide Canal-side Kawadoko Terrace
    const kdZ = mhd + 1.85;
    F.box(0, 0.32, kdZ, 8.8, 0.18, 2.3, '#7a5133');
    for (const px of [-3.9, -1.3, 1.3, 3.9]) for (const pz of [kdZ - 0.9, kdZ + 0.9]) {
      F.box(px, -0.35, pz, 0.20, 1.25, 0.20, '#4a311e');
    }
    F.box(0, 0.44, kdZ, 8.4, 0.07, 1.95, '#c2342a');
    for (const tx of [-2.2, 2.2]) F.box(tx, 0.68, kdZ, 1.25, 0.24, 0.80, '#5c3a22');
    F.box(0, 0.78, kdZ + 1.04, 8.84, 0.11, 0.11, lacq);
    for (let rx = -4.2; rx <= 4.25; rx += 0.56) F.box(rx, 0.60, kdZ + 1.04, 0.08, 0.38, 0.08, lacq);
    for (const lx of [-4.0, 0.0, 4.0]) buildPaperLantern(F, lx, 1.08, kdZ + 0.96, 0.24, 0.36, '#ffd47e', 0.18);

    F.light(0, 3.6, mhd + 1.8, 1.0, 0.76, 0.36, 20, true);
    F.collider(8.2, 3.2, 0.25);
    const door = F.pt(0, 1.4, mhd + 1.2);
    Scene.enterableBuildings.push({ name, variant: 'grandRyoteiComplex', interiorType: 'ryokan', twoStory: true,
      norenHex: '#9e2b25', seed: opts.seed || 7401, cx, cy: surface + 4.8, cz,
      doorX: door[0], doorY: door[1], doorZ: door[2], radius: 7.4 });
  }

  // Mega-Compound #2: Grand Ryokan Compound with Courtyard & Kabukimon Gate (中庭付き老舗大旅館)
  function buildGrandRyokanCompound(cx, surface, cz, yaw, season, opts = {}) {
    if (isMainIsland(cx, cz) && H.MasterMainHonjinRyokan && H.MasterMainHonjinRyokan.build) return H.MasterMainHonjinRyokan.build(cx, surface, cz, yaw, season, opts);
    const F = makeFrame(cx, surface, cz, yaw);
    const pal = opts.pal || ROOF_PALETTES[4];
    const wood = '#4a2e1c';
    const lacq = '#a83226';
    const name = opts.name || 'ひだまり本陣・大旅館';

    // Stone Ishigaki podium with wall.detail() masonry
    F.box(0, 0.44, -0.3, 16.0, 0.88, 6.6, '#8d877d');
    const masonry = ['#a49c8d', '#b6aa94', '#c0b49e', '#8c867c'];
    for (let course = 0; course < 2; course++) {
      for (let x = -7.6; x < 7.6; x += 1.28) {
        F.detail(x + 0.62, 0.24 + course * 0.40, 3.04, 1.22, 0.38, 0.14,
          masonry[Math.floor(hash3(Math.round(x * 11), course, 13) * masonry.length)]);
      }
    }

    // Main 3-Story Central Ryokan Hall (set back to frame inner courtyard)
    const mhw = 3.65, mhd = 2.40;
    F.box(0, 2.28, -0.8, mhw * 2, 2.80, mhd * 2, '#f5eddc');
    buildShoji(F, 0, 2.15, -0.8 + mhd + 0.03, 4.4, 2.05, 0.15, 0, wood);
    buildNoren(F, 0, 3.28, -0.8 + mhd + 0.36, 2.6, 0.62, '#2b4c80', 4);
    buildRoof(F, 3.68, mhw + 0.08, mhd + 0.14, 3, pal, season, { form: 'irimoya', eaveX: 0.56, eaveZ: 0.56, goldCaps: false });

    F.box(0, 5.02, -0.8, mhw * 1.84, 2.10, mhd * 1.84, '#f6efe0');
    buildShoji(F, 0, 5.08, -0.8 + mhd * 0.92 + 0.05, 5.2, 1.44, 0.15, 0, wood);
    F.box(0, 4.06, -0.8, mhw * 2 + 0.30, 0.16, mhd * 2 + 0.30, '#7c4c2b');
    F.box(0, 4.46, -0.8 + mhd + 0.16, mhw * 2 + 0.34, 0.10, 0.10, lacq);
    buildRoof(F, 6.08, mhw * 0.94, mhd * 0.94, 3, pal, season, { form: 'irimoya', eaveX: 0.56, eaveZ: 0.56, goldCaps: false });

    F.box(0, 7.26, -0.8, mhw * 1.50, 1.76, mhd * 1.50, '#f7f1e3');
    buildShoji(F, 0, 7.32, -0.8 + mhd * 0.75 + 0.04, 4.0, 1.18, 0.15, 0, wood);
    buildRoof(F, 8.14, mhw * 0.82, mhd * 0.80, 5, pal, season, { form: 'irimoya', eaveX: 0.64, eaveZ: 0.64, goldCaps: true });

    // Left & Right Forward-Projecting 2-Story Wings (U-shape Courtyard!)
    for (const side of [-1, 1]) {
      const [wx, wy, wz] = F.pt(5.65 * side, 0.88, 0.65);
      const wing = makeFrame(wx, wy, wz, yaw);
      const whw = 2.00, whd = 2.35;
      wing.box(0, 1.28, 0, whw * 2, 2.56, whd * 2, '#f4ebd9');
      buildShoji(wing, 0, 1.32, whd + 0.03, 2.4, 1.60, 0.14, 0, wood);
      buildShoji(wing, -side * (whw + 0.03), 1.32, 0, 0.14, 1.50, 2.8, -side * Math.PI / 2, wood);
      buildRoof(wing, 2.58, whw + 0.06, whd + 0.06, 2, pal, season, { form: 'irimoya', eaveX: 0.44, eaveZ: 0.44, goldCaps: false });
      wing.box(0, 3.75, 0, whw * 1.80, 1.78, whd * 1.80, '#f6efe0');
      buildShoji(wing, 0, 3.82, whd * 0.90 + 0.04, 2.6, 1.20, 0.14, 0, wood);
      buildShoji(wing, -side * (whw * 0.90 + 0.04), 3.82, 0, 0.14, 1.18, 2.6, -side * Math.PI / 2, wood);
      buildRoof(wing, 4.66, whw * 0.95, whd * 0.95, 4, pal, season, { form: 'irimoya', eaveX: 0.52, eaveZ: 0.52, goldCaps: true });
      for (let li = 0; li < 4; li++) {
        buildPaperLantern(wing, -1.2 + li * 0.80, 2.20, whd + 0.42, 0.24, 0.38, '#ffd278', 0.20);
      }
    }

    // Courtyard Kabukimon Entrance Gate + Stone Lantern + Pine/Maple Accent
    for (const gx of [-1.45, 1.45]) {
      F.box(gx, 2.05, 3.05, 0.26, 2.40, 0.26, wood);
    }
    F.box(0, 3.05, 3.05, 3.60, 0.24, 0.36, wood);
    buildRoof(F, 3.24, 1.85, 0.72, 2, pal, season, { form: 'kirizuma', eaveX: 0.38, eaveZ: 0.36, goldCaps: false });
    F.box(-2.2, 1.38, 2.15, 0.38, 1.05, 0.38, '#a69e8c');
    F.box(-2.2, 1.78, 2.15, 0.32, 0.32, 0.32, '#ffe59c', 1.8);
    F.box(2.2, 1.45, 2.10, 1.10, 1.10, 1.10, season === 2 ? '#c84a28' : '#3a6e38');

    F.light(0, 3.6, 2.2, 1.0, 0.78, 0.38, 18, true);
    F.collider(8.0, 3.4, 0.25);
    const door = F.pt(0, 1.4, 3.5);
    Scene.enterableBuildings.push({ name, variant: 'grandRyokanCompound', interiorType: 'ryokan', twoStory: true,
      norenHex: '#2b4c80', seed: opts.seed || 7501, cx, cy: surface + 4.5, cz,
      doorX: door[0], doorY: door[1], doorZ: door[2], radius: 7.4 });
  }

  // Mega-Compound #3: Grand Namako-Kabe Brewery Complex (なまこ壁の大酒蔵コンプレックス)
  function buildGrandBreweryComplex(cx, surface, cz, yaw, season, opts = {}) {
    if (isMainIsland(cx, cz) && H.MasterMachiya && H.MasterMachiya.buildKyotoBrewery) { H.MasterMachiya.buildKyotoBrewery(cx, surface, cz, yaw, 0.58); return; }
    const F = makeFrame(cx, surface, cz, yaw);
    const pal = opts.pal || ROOF_PALETTES[5];
    const wood = '#362318';
    const name = opts.name || '城下・老舗大酒蔵';

    // Shared Stone Foundation
    F.box(0.8, 0.32, 0, 14.4, 0.64, 6.0, '#8c867c');

    // Main Grand Kura Storehouse (left-center, tall)
    const mhw = 3.55, mhd = 2.65;
    F.box(-1.6, 3.05, 0, mhw * 2, 4.90, mhd * 2, '#f2ece0');
    // 3D Namako-kabe via detail() across 1F front & sides
    F.box(-1.6, 1.65, mhd + 0.02, mhw * 2 + 0.04, 2.15, 0.08, '#282e38');
    for (let nx = -mhw + 0.45; nx <= mhw - 0.45; nx += 0.74) {
      F.detail(-1.6 + nx, 1.65, mhd + 0.07, 0.11, 1.98, 0.06, '#f4efe2', 0, 0, 0.68);
      F.detail(-1.6 + nx, 1.65, mhd + 0.07, 0.11, 1.98, 0.06, '#f4efe2', 0, 0, -0.68);
    }
    F.box(-1.6, 2.74, mhd + 0.04, mhw * 2 + 0.08, 0.14, 0.10, '#f4efe2');
    // Heavy black vault doors + glowing storehouse windows
    F.box(-1.6, 1.72, mhd + 0.06, 2.15, 2.28, 0.12, '#1f242c');
    for (const wx of [-3.35, 0.15]) {
      F.box(wx, 4.18, mhd + 0.03, 0.92, 0.96, 0.10, '#25282e');
      F.box(wx, 4.18, mhd + 0.08, 0.68, 0.72, 0.06, '#ffe096', 1.6);
    }
    buildSteppedEaveAwning(F, -1.6, 3.12, mhd + 0.40, 7.1, 0.92, pal, season, wood);
    buildNoren(F, -1.6, 2.86, mhd + 0.42, 2.35, 0.66, '#1f3a66', 4);
    // Large multi-voxel green Sugidama
    F.box(-1.6, 2.84, mhd + 0.88, 0.06, 0.34, 0.06, '#5c3b22');
    F.box(-1.6, 2.52, mhd + 0.88, 0.62, 0.62, 0.62, '#3f6b32');
    F.box(-1.6, 2.52, mhd + 0.88, 0.74, 0.42, 0.42, '#4e7e3e');
    F.box(-1.6, 2.52, mhd + 0.88, 0.42, 0.74, 0.42, '#4e7e3e');
    const [mx, my, mz] = F.pt(-1.6, 0, 0);
    const mainKuraF = makeFrame(mx, my, mz, yaw);
    buildRoof(mainKuraF, 5.52, mhw + 0.08, mhd + 0.08, 5, pal, season, { form: 'kirizuma', eaveX: 0.64, eaveZ: 0.60, goldCaps: false });
    F.box(-1.6, 7.36, 0, mhw * 1.92, 0.30, 0.36, '#f4efe2');
    for (const ox of [-1.6 - mhw * 0.96, -1.6 + mhw * 0.96]) F.box(ox, 7.48, 0, 0.28, 0.44, 0.44, '#e6dfd0');

    // Stepped Side Wing Storehouse (right, slightly lower & connected)
    const [wx, wy, wz] = F.pt(4.55, 0.64, -0.2);
    const wing = makeFrame(wx, wy, wz, yaw);
    const whw = 2.45, whd = 2.25;
    wing.box(0, 1.95, 0, whw * 2, 3.90, whd * 2, '#f2ece0');
    wing.box(0, 1.05, whd + 0.02, whw * 2 + 0.04, 1.85, 0.08, '#282e38');
    for (let nx = -whw + 0.42; nx <= whw - 0.42; nx += 0.74) {
      wing.detail(nx, 1.05, whd + 0.07, 0.11, 1.72, 0.06, '#f4efe2', 0, 0, 0.68);
      wing.detail(nx, 1.05, whd + 0.07, 0.11, 1.72, 0.06, '#f4efe2', 0, 0, -0.68);
    }
    wing.box(0, 2.95, whd + 0.03, 0.84, 0.84, 0.10, '#25282e');
    wing.box(0, 2.95, whd + 0.08, 0.60, 0.60, 0.06, '#ffe096', 1.5);
    buildRoof(wing, 3.92, whw + 0.06, whd + 0.06, 4, pal, season, { form: 'kirizuma', eaveX: 0.54, eaveZ: 0.54, goldCaps: false });
    wing.box(0, 5.45, 0, whw * 1.88, 0.24, 0.30, '#f4efe2');

    // 6 Stacked Komodaru Sake Barrels & Brewery Signboard
    buildSakeBarrel(F, -4.35, 0.64, mhd + 0.56, 0.58, '#264b78');
    buildSakeBarrel(F, -3.72, 0.64, mhd + 0.56, 0.58, '#a6382e');
    buildSakeBarrel(F, -3.09, 0.64, mhd + 0.56, 0.58, '#264b78');
    buildSakeBarrel(F, -4.04, 1.22, mhd + 0.56, 0.54, '#3e6b48');
    buildSakeBarrel(F, -3.40, 1.22, mhd + 0.56, 0.54, '#a6382e');
    buildSakeBarrel(F, 1.15, 0.64, mhd + 0.56, 0.58, '#264b78');
    buildShopSign(F, 1.85, 2.05, mhd + 0.46, '#1f3a66');
    buildPaperLantern(F, 0.35, 2.65, mhd + 0.54, 0.30, 0.48, '#ffd47c', 0.24);

    F.light(-1.0, 2.8, mhd + 1.2, 1.0, 0.78, 0.40, 16, true);
    F.collider(7.4, 3.1, 0.25);
    const door = F.pt(-1.6, 1.4, mhd + 1.1);
    Scene.enterableBuildings.push({ name, variant: 'grandBreweryComplex', interiorType: 'kura', twoStory: true,
      norenHex: '#1f3a66', seed: opts.seed || 7601, cx, cy: surface + 3.4, cz,
      doorX: door[0], doorY: door[1], doorZ: door[2], radius: 6.8 });
  }

  // =========================================================================
  // 8 NEW CASTLE-GRADE DEDICATED JAPANESE ARCHITECTURAL BUILDERS
  // =========================================================================

  // 1. Two-Story Vermilion Temple Romon Gate (楼門 — Open Central Archway, High-Railing Balcony & Giant Lantern)
  function buildTempleRomon(cx, surface, cz, yaw, season, opts = {}) {
    if (isMainIsland(cx, cz) && H.MasterMainTempleRomon && H.MasterMainTempleRomon.build) return H.MasterMainTempleRomon.build(cx, surface, cz, yaw, season, opts);
    opts = opts || {};
    const F = makeFrame(cx, surface, cz, yaw);
    const pal = opts.pal || ROOF_PALETTES[0];
    const name = opts.name || '総本山・朱塗り楼門';
    const verm = '#c43426';
    const masonry = ['#9f9788', '#b5aa95', '#878177'];

    // Left & right stone plinths leaving central archway (|lx| < 1.65) completely passable!
    for (const side of [-1, 1]) {
      const px = side * 2.95;
      F.box(px, 0.26, 0, 2.6, 0.52, 4.0, '#968f82');
      for (let sx = -1.1; sx <= 1.1; sx += 0.72) {
        F.detail(px + sx, 0.26, 2.04, 0.66, 0.44, 0.12, masonry[Math.abs(Math.round(sx * 3)) % 3]);
        F.detail(px + sx, 0.26, -2.04, 0.66, 0.44, 0.12, masonry[Math.abs(Math.round(sx * 5)) % 3]);
      }
      // 4 stout vermilion pillars per bay with stone base shoes & gold collars
      for (const lx of [-0.95, 0.95]) for (const lz of [-1.45, 1.45]) {
        F.box(px + lx, 0.62, lz, 0.48, 0.20, 0.48, '#5a5e66');
        F.box(px + lx, 2.25, lz, 0.36, 3.10, 0.36, verm);
        F.detail(px + lx, 3.62, lz, 0.44, 0.16, 0.44, '#e0b844');
      }
      // White plaster side bay walls + lattice panels
      F.box(px, 2.15, 0, 2.1, 2.6, 2.7, '#f4ecdb');
      F.detail(px, 2.25, 1.38, 1.45, 1.65, 0.10, '#8c2820');
      F.detail(px, 2.25, -1.38, 1.45, 1.65, 0.10, '#8c2820');
    }

    // Central overhead lintel beam, gold-framed plaque (額) & giant glowing lantern (大提灯)
    F.box(0, 3.72, 0, 8.6, 0.38, 3.8, verm);
    F.box(0, 4.18, 1.68, 1.45, 0.85, 0.22, '#2d231a');
    F.detail(0, 4.18, 1.80, 1.25, 0.65, 0.08, '#e4be4a');
    F.box(0, 2.68, 0.20, 0.92, 1.22, 0.92, '#ef4a36', 2.2);
    F.detail(0, 3.34, 0.20, 0.68, 0.14, 0.68, '#2b2420');
    F.detail(0, 2.02, 0.20, 0.68, 0.14, 0.68, '#2b2420');

    // 1F sweeping eaves (split/open feel via full roof skirt at y=3.85) + 2F Vermilion High Balcony (高欄)
    buildRoof(F, 3.88, 4.4, 2.2, 3, pal, season, { form: 'irimoya', eaveX: 0.72, eaveZ: 0.72, goldCaps: false });
    F.box(0, 4.92, 0, 8.2, 0.20, 4.1, '#6e4326');
    for (const rz of [-2.02, 2.02]) {
      F.box(0, 5.42, rz, 8.3, 0.12, 0.12, verm);
      for (let rx = -4.0; rx <= 4.05; rx += 0.56) {
        F.box(rx, 5.20, rz, 0.09, 0.44, 0.09, verm);
        if (Math.abs(rx) > 3.7 || Math.abs(rx) < 0.3) F.detail(rx, 5.54, rz, 0.14, 0.14, 0.14, '#e6c048');
      }
    }
    // 2F Upper Hall with shoji & bracket sets (斗組)
    F.box(0, 6.08, 0, 6.8, 2.1, 3.0, '#f5eddc');
    buildShoji(F, 0, 6.10, 1.53, 4.6, 1.35, 0.14, 0, verm);
    buildShoji(F, 0, 6.10, -1.53, 4.6, 1.35, 0.14, Math.PI, verm);
    for (let bx = -3.0; bx <= 3.0; bx += 1.0) {
      F.detail(bx, 7.12, 1.62, 0.34, 0.22, 0.36, verm);
      F.detail(bx, 7.12, -1.62, 0.34, 0.22, 0.36, verm);
    }
    buildRoof(F, 7.22, 3.8, 1.9, 5, pal, season, { form: 'irimoya', eaveX: 0.85, eaveZ: 0.85, goldCaps: true });

    F.light(0, 3.0, 0.5, 1.0, 0.68, 0.32, 19, true);
    // Wing-only collision so central archway remains 100% walkable!
    const cy = Math.cos(yaw), sy = Math.sin(yaw);
    for (const side of [-1, 1]) {
      const wx = cx + side * 3.0 * cy, wz = cz - side * 3.0 * sy;
      E.addSolidBox(wx - 1.35, wx + 1.35, wz - 1.85, wz + 1.85, 0.25);
    }
    const door = F.pt(0, 1.2, 2.2);
    Scene.enterableBuildings.push({ name, variant: 'templeRomon', interiorType: 'shrine', twoStory: true,
      norenHex: verm, seed: opts.seed || 8101, cx, cy: surface + 4.2, cz,
      doorX: door[0], doorY: door[1], doorZ: door[2], radius: 5.6 });
  }

  // 2. Temple Bell Tower (鐘楼 — Stone Ishigaki Podium, 4 Stout Pillars, Bronze Bell & Striking Log)
  function buildTempleBellTower(cx, surface, cz, yaw, season, opts = {}) {
    if (isMainIsland(cx, cz) && H.MasterMainTempleBell && H.MasterMainTempleBell.build) return H.MasterMainTempleBell.build(cx, surface, cz, yaw, season, opts);
    opts = opts || {};
    const F = makeFrame(cx, surface, cz, yaw);
    const pal = opts.pal || ROOF_PALETTES[0];
    const name = opts.name || '総本山・大鐘楼';
    const masonry = ['#9a9284', '#b0a692', '#827c72', '#bdb39e'];

    // Battered stone ishigaki podium + 4-step stone stairs
    F.box(0, 0.60, 0, 4.8, 1.20, 4.8, '#8d877d');
    for (let course = 0; course < 2; course++) {
      for (let x = -2.1; x <= 2.1; x += 0.84) {
        F.detail(x, 0.32 + course * 0.52, 2.43, 0.78, 0.44, 0.12, masonry[Math.abs(Math.round(x * 7 + course)) % 4]);
        F.detail(x, 0.32 + course * 0.52, -2.43, 0.78, 0.44, 0.12, masonry[Math.abs(Math.round(x * 5 + course)) % 4]);
      }
    }
    for (let s = 0; s < 4; s++) F.box(0, 0.16 + s * 0.26, 2.85 - s * 0.28, 2.1, 0.26, 0.34, '#c6baa3');

    // 4 heavy cedar pillars + cross-beams + bracket clusters
    for (const px of [-1.65, 1.65]) for (const pz of [-1.65, 1.65]) {
      F.box(px, 1.32, pz, 0.46, 0.24, 0.46, '#585c64');
      F.box(px, 2.85, pz, 0.32, 2.95, 0.32, '#5a3720');
      F.detail(px, 4.18, pz, 0.52, 0.26, 0.52, '#6d4428');
    }
    F.box(0, 4.22, 0, 3.8, 0.28, 3.8, '#4e2f1a');

    // Heavy verdigris-bronze temple bell (釣鐘) + golden strike medallion + striking log (撞木)
    F.detail(0, 3.88, 0, 0.32, 0.34, 0.32, '#2c4740');
    F.box(0, 3.35, 0, 1.02, 0.76, 1.02, '#3b5d54');
    F.box(0, 2.66, 0, 1.18, 0.74, 1.18, '#2e4c44');
    F.detail(0, 2.34, 0, 1.24, 0.16, 1.24, '#476e63');
    F.detail(0, 2.74, 0.61, 0.26, 0.26, 0.06, '#d6b45a');
    // Striking log (撞木) suspended horizontally
    F.detail(0, 2.74, 1.28, 0.24, 0.24, 1.65, '#8c5c34');
    F.detail(0, 3.45, 0.85, 0.06, 1.35, 0.06, '#c2ad7c');
    F.detail(0, 3.45, 1.68, 0.06, 1.35, 0.06, '#c2ad7c');

    buildRoof(F, 4.38, 2.45, 2.45, 5, pal, season, { form: 'irimoya', eaveX: 0.78, eaveZ: 0.78, goldCaps: true });
    F.light(0, 3.2, 0.4, 1.0, 0.76, 0.38, 15, true);
    F.collider(2.6, 2.6, 0.35);
    const door = F.pt(0, 1.4, 3.0);
    Scene.enterableBuildings.push({ name, variant: 'templeBellTower', interiorType: 'shrine', twoStory: false,
      norenHex: '#3b5d54', seed: opts.seed || 8102, cx, cy: surface + 3.0, cz,
      doorX: door[0], doorY: door[1], doorZ: door[2], radius: 4.5 });
  }

  // 3. Shrine Chozuya Purification Pavilion (手水舎 — Verdigris Copper Roof, Stone Basin, Blue Water, Bamboo Spout & Ladles)
  function buildChozuya(cx, surface, cz, yaw, season, opts = {}) {
    opts = opts || {};
    const F = makeFrame(cx, surface, cz, yaw);
    const pal = opts.pal || ROOF_PALETTES[6]; // 緑青銅
    const name = opts.name || '清めの手水舎';

    // Cobblestone drainage base
    F.box(0, 0.14, 0, 4.2, 0.28, 3.4, '#8d877d');
    for (let sx = -1.7; sx <= 1.7; sx += 0.68) {
      F.detail(sx, 0.30, 1.45, 0.56, 0.08, 0.46, '#a9a295', 0, 0, NO_BOTTOM);
      F.detail(sx, 0.30, -1.45, 0.56, 0.08, 0.46, '#9c9588', 0, 0, NO_BOTTOM);
    }
    // 4 stout pillars + tie beams
    for (const px of [-1.55, 1.55]) for (const pz of [-1.15, 1.15]) {
      F.box(px, 0.36, pz, 0.34, 0.18, 0.34, '#5a5e66');
      F.box(px, 1.55, pz, 0.24, 2.25, 0.24, '#8c442c');
    }
    F.box(0, 2.55, 0, 3.5, 0.20, 2.7, '#6d3e24');

    // Granite water basin (水盤) + glowing blue water + bamboo spout (竹の樋) + wooden ladles (柄杓)
    F.box(0, 0.66, 0, 1.85, 0.78, 1.25, '#989388');
    F.detail(0, 1.07, 0, 1.48, 0.08, 0.92, '#4ea6cc', 0.35);
    F.detail(-0.95, 1.32, 0, 0.20, 0.76, 0.20, '#6e9846');
    F.detail(-0.55, 1.48, 0, 0.76, 0.13, 0.13, '#7ba652');
    F.detail(-0.22, 1.26, 0, 0.08, 0.36, 0.08, '#8ad2f2', 0.5);
    // Bamboo ladle rest & 3 wooden ladles
    F.detail(0.25, 1.12, 0, 0.07, 0.07, 1.22, '#96a856');
    for (const lz of [-0.30, 0, 0.30]) {
      F.detail(0.25, 1.18, lz, 0.62, 0.06, 0.06, '#d6b072');
      F.detail(0.56, 1.20, lz, 0.16, 0.12, 0.16, '#c49b5e');
    }

    buildPaperLantern(F, -1.25, 2.18, 1.25, 0.24, 0.36, '#ffe49c', 0.14);
    buildRoof(F, 2.68, 2.15, 1.75, 4, pal, season, { form: 'irimoya', eaveX: 0.65, eaveZ: 0.65, goldCaps: true });
    F.light(0, 2.0, 0.5, 0.88, 0.85, 0.68, 11, true);
    F.collider(2.1, 1.7, 0.3);
    const door = F.pt(0, 1.0, 2.1);
    Scene.enterableBuildings.push({ name, variant: 'chozuya', interiorType: 'shrine', twoStory: false,
      norenHex: '#357369', seed: opts.seed || 8103, cx, cy: surface + 2.0, cz,
      doorX: door[0], doorY: door[1], doorZ: door[2], radius: 3.8 });
  }

  // 4. Grand Kabuki Playhouse (大芝居小屋 — Front Karahafu, Painted E-Kanban Billboards, Colorful Nobori Banners & Drum Yagura)
  function buildKabukiPlayhouse(cx, surface, cz, yaw, season, opts = {}) {
    opts = opts || {};
    const F = makeFrame(cx, surface, cz, yaw);
    const pal = opts.pal || ROOF_PALETTES[0];
    const name = opts.name || 'ひだまり大芝居小屋';
    const wood = '#4a2c1b';

    // Stone podium + front entrance stairs
    F.box(0, 0.40, 0, 10.6, 0.80, 6.6, '#8d877d');
    for (let s = 0; s < 3; s++) F.box(0, 0.14 + s * 0.24, 3.85 - s * 0.26, 4.2, 0.24, 0.32, '#c6baa3');

    // Main 2-story theater hall + side gallery wings
    F.box(0, 2.25, -0.2, 9.4, 2.9, 5.4, '#f5ecda');
    buildWallTrim(F, 0, 2.50, 4.7, 1.85, 0.80, 3.65);
    buildShoji(F, 0, 2.15, 2.54, 4.2, 2.05, 0.15, 0, wood);
    buildNoren(F, 0, 3.25, 2.86, 3.6, 0.68, '#a62c24', 5);
    buildRoof(F, 3.72, 4.9, 2.85, 3, pal, season, { form: 'irimoya', eaveX: 0.62, eaveZ: 0.62, goldCaps: false });

    // Front Karahafu arched entrance gable + gilded crest
    for (let step = 0; step < 5; step++) {
      F.box(0, 3.35 + step * 0.16, 3.10 - step * 0.06, 3.1 - step * 0.48, 0.16, 0.56, pal.r1);
    }
    F.detail(0, 4.22, 3.05, 0.42, 0.32, 0.22, '#e8bf44');

    // 5 Vibrant Painted E-Kanban (絵看板) theater billboards above 1F eave using F.detail()!
    const kanbanMotifs = [
      ['#d6382e', '#f5e6c8', '#223862'],
      ['#2d6a8c', '#f2c84b', '#b8322a'],
      ['#f0d878', '#c9342a', '#1e2430'],
      ['#3b825e', '#f4ebd9', '#d64836'],
      ['#784296', '#f2c84b', '#f5ecda'],
    ];
    for (let ki = 0; ki < 5; ki++) {
      const kx = -3.4 + ki * 1.7;
      F.detail(kx, 4.76, 2.66, 1.38, 1.18, 0.12, '#3a2214');
      const [c1, c2, c3] = kanbanMotifs[ki];
      F.detail(kx, 4.76, 2.74, 1.18, 0.98, 0.06, c2);
      F.detail(kx - 0.22, 4.82, 2.78, 0.46, 0.62, 0.05, c1);
      F.detail(kx + 0.24, 4.68, 2.78, 0.44, 0.52, 0.05, c3);
    }

    // 2F Gallery + Glowing Shoji + Main Roof + Rooftop Drum Turret (櫓)
    F.box(0, 5.10, -0.35, 8.2, 2.0, 4.6, '#f6efe0');
    buildShoji(F, -3.2, 5.45, 1.98, 1.6, 0.95, 0.12, 0, wood);
    buildShoji(F,  3.2, 5.45, 1.98, 1.6, 0.95, 0.12, 0, wood);
    buildRoof(F, 6.12, 4.4, 2.45, 5, pal, season, { form: 'irimoya', eaveX: 0.72, eaveZ: 0.72, goldCaps: true });
    // Rooftop drum yagura
    F.box(0, 8.35, 0.4, 2.0, 1.45, 1.8, '#5c3a22');
    F.detail(0, 8.35, 1.34, 1.25, 0.95, 0.08, '#e8bf44');
    buildRoof(F, 9.10, 1.15, 1.05, 3, pal, season, { form: 'hogyo', goldCaps: true });

    // 6 Tall Colorful Nobori-bata (幟旗) banners & 8 glowing chochin lanterns along the front!
    const noboriCols = ['#d4362c', '#2b4f8c', '#e6b238', '#32825a', '#7c4296', '#d9582e'];
    for (let ni = 0; ni < 6; ni++) {
      const nx = (ni < 3 ? -4.75 + ni * 0.92 : 2.91 + (ni - 3) * 0.92);
      F.detail(nx, 2.45, 3.48, 0.10, 3.4, 0.10, '#8d7a48');
      F.detail(nx, 3.12, 3.60, 0.52, 2.15, 0.06, noboriCols[ni]);
      F.detail(nx, 3.72, 3.64, 0.30, 0.30, 0.04, '#faf6ec');
    }
    for (let li = 0; li < 8; li++) {
      buildPaperLantern(F, -3.5 + li * 1.0, 3.05, 3.02, 0.26, 0.42, li % 2 === 0 ? '#ffd074' : '#ef5e44', 0.20);
    }

    F.light(0, 3.6, 3.4, 1.0, 0.74, 0.36, 20, true);
    F.collider(5.2, 3.3, 0.3);
    const door = F.pt(0, 1.4, 4.1);
    Scene.enterableBuildings.push({ name, variant: 'kabukiPlayhouse', interiorType: 'shrine', twoStory: true,
      norenHex: '#a62c24', seed: opts.seed || 8104, cx, cy: surface + 4.4, cz,
      doorX: door[0], doorY: door[1], doorZ: door[2], radius: 6.4 });
  }

  // 5. Traditional Sentou Bathhouse (老舗銭湯・湯屋 — Miyazukuri Karahafu Entrance, Male/Female Noren & Tall Brick Smokestack)
  function buildSentouBathhouse(cx, surface, cz, yaw, season, opts = {}) {
    opts = opts || {};
    const F = makeFrame(cx, surface, cz, yaw);
    const pal = opts.pal || ROOF_PALETTES[5];
    const name = opts.name || 'ひだまり湯・老舗銭湯';
    const wood = '#4e311d';

    // Stone foundation + Miyazukuri Karahafu entrance porch
    F.box(0, 0.32, 0, 9.0, 0.64, 6.2, '#8d877d');
    F.box(0, 2.15, -0.3, 8.4, 3.05, 5.2, '#f5ede0');
    buildShoji(F, -2.55, 1.95, 2.34, 2.1, 1.55, 0.14, 0, wood);
    buildShoji(F,  2.55, 1.95, 2.34, 2.1, 1.55, 0.14, 0, wood);
    buildShoji(F, -4.23, 2.15, -0.3, 0.14, 1.45, 3.2, -Math.PI / 2, wood);
    buildShoji(F,  4.23, 2.15, -0.3, 0.14, 1.45, 3.2,  Math.PI / 2, wood);

    // Twin Male (男湯 Indigo) & Female (女湯 Madder Red) Noren flanking central bandai entrance
    F.box(0, 1.75, 2.65, 3.3, 2.2, 0.95, '#6b4226');
    buildNoren(F, -0.82, 2.52, 3.16, 1.35, 0.72, '#264a7e', 2);
    buildNoren(F,  0.82, 2.52, 3.16, 1.35, 0.72, '#b8342c', 2);
    // Miyazukuri Karahafu arched gable over porch
    for (let step = 0; step < 5; step++) {
      F.box(0, 2.86 + step * 0.15, 2.95 - step * 0.05, 3.6 - step * 0.56, 0.15, 0.95, pal.r1);
    }
    F.detail(0, 3.70, 3.18, 0.36, 0.28, 0.18, '#e8bf44');
    buildPaperLantern(F, -1.9, 2.45, 3.02, 0.28, 0.42, '#ffd882', 0.18);
    buildPaperLantern(F,  1.9, 2.45, 3.02, 0.28, 0.42, '#ffd882', 0.18);

    // Main Irimoya Roof + Clerestory Steam-Vent Roof (越屋根)
    buildRoof(F, 3.70, 4.35, 2.75, 5, pal, season, { form: 'irimoya', eaveX: 0.70, eaveZ: 0.70, goldCaps: true });
    F.box(0, 5.72, -0.3, 4.2, 0.85, 2.2, '#e8dfd0');
    for (let vx = -1.6; vx <= 1.6; vx += 0.45) F.detail(vx, 5.72, 0.82, 0.10, 0.56, 0.08, wood);
    buildRoof(F, 6.16, 2.25, 1.25, 3, pal, season, { form: 'kirizuma', eaveX: 0.42, eaveZ: 0.42, goldCaps: false });

    // Proportioned Brick/Stone Smokestack Chimney (~7.2m tall) + steam & chimney smoke!
    const chX = 3.45, chZ = -2.25;
    F.box(chX, 1.00, chZ, 0.95, 2.0, 0.95, '#7c766d');
    for (let cy = 2.4; cy <= 6.8; cy += 1.10) {
      const t = (cy - 2.4) / 4.4;
      const w = 0.78 - t * 0.28;
      F.box(chX, cy, chZ, w, 1.08, w, Math.round(cy) % 2 ? '#9c5240' : '#8a4636');
      if (Math.round(cy) % 2 === 0) F.detail(chX, cy + 0.40, chZ, w + 0.06, 0.10, w + 0.06, '#2d3138');
    }
    F.detail(chX, 7.12, chZ, 0.60, 0.16, 0.60, '#3b3f47');
    const chPt = F.pt(chX, 7.25, chZ);
    Scene.chimneys.push({ x: chPt[0], y: chPt[1], z: chPt[2] });
    Scene.steamSpots.push({ x: chPt[0], y: chPt[1] + 0.2, z: chPt[2], rad: 1.4 });

    F.light(0, 2.6, 3.4, 1.0, 0.78, 0.40, 18, true);
    F.collider(4.6, 3.2, 0.3);
    const door = F.pt(0, 1.2, 3.5);
    Scene.enterableBuildings.push({ name, variant: 'sentouBathhouse', interiorType: 'ryokan', twoStory: true,
      norenHex: '#264a7e', seed: opts.seed || 8105, cx, cy: surface + 3.6, cz,
      doorX: door[0], doorY: door[1], doorZ: door[2], radius: 5.8 });
  }

  // 6. Luxury Kimono & Silk Draper Shop (豪華な呉服屋 — Namako-Kabe Plaster, Colorful Silk Bolts, Purple & Gold Noren & 2F Bay Window)
  function buildKimonoShop(cx, surface, cz, yaw, season, opts = {}) {
    if (isMainIsland(cx, cz) && H.MasterMachiya && H.MasterMachiya.buildKimonoShop) { H.MasterMachiya.buildKimonoShop(cx, surface, cz, yaw, 0.48); return; }
    opts = opts || {};
    const F = makeFrame(cx, surface, cz, yaw);
    const pal = opts.pal || ROOF_PALETTES[0];
    const name = opts.name || '京錦・豪華呉服店';
    const wood = '#4a2c1b';

    F.box(0, 0.28, 0, 8.8, 0.56, 5.8, '#8f897e');
    F.box(0, 2.02, -0.2, 8.2, 2.95, 4.8, '#f5efe2');
    // Detailed Black & White Namako-Kabe (なまこ壁) along side bays & lower facade
    for (const sx of [-4.12, 4.12]) {
      F.detail(sx, 1.35, -0.2, 0.08, 1.6, 4.4, '#2d323a');
      for (let nz = -2.0; nz <= 1.6; nz += 0.72) {
        F.detail(sx + (sx < 0 ? -0.05 : 0.05), 1.35, nz, 0.06, 1.45, 0.10, '#f4efe2');
      }
      for (const ny of [0.95, 1.75]) {
        F.detail(sx + (sx < 0 ? -0.05 : 0.05), ny, -0.2, 0.06, 0.10, 4.2, '#f4efe2');
      }
    }
    buildShoji(F, 0, 1.75, 2.24, 4.0, 2.1, 0.14, 0, wood);
    // Grand Purple & Gold Noren (紫と金の大暖簾)
    buildNoren(F, 0, 2.92, 2.68, 3.6, 0.78, '#5d2f7a', 4);
    for (let cx2 = -1.35; cx2 <= 1.35; cx2 += 0.90) {
      F.detail(cx2, 2.62, 2.74, 0.26, 0.26, 0.04, '#e8bf44');
    }

    // Streetfront Colorful Rolled Silk Bolts (極彩色の反物ディスプレイ) & Hanging Kimono Rack
    const silkCols = ['#c9382b', '#e8b838', '#2e5c9a', '#e88db0', '#2e856e', '#7c4296'];
    for (const side of [-1, 1]) {
      const rx = side * 2.85;
      F.box(rx, 0.92, 2.62, 1.85, 0.66, 0.72, '#6b4226');
      for (let bi = 0; bi < 3; bi++) {
        F.detail(rx - 0.54 + bi * 0.54, 1.42, 2.62, 0.36, 0.56, 0.36, silkCols[(bi + (side > 0 ? 3 : 0)) % 6]);
      }
    }
    F.detail(-2.95, 1.85, 2.92, 1.2, 0.08, 0.08, '#4a2c1b');
    F.detail(-2.95, 1.25, 2.92, 0.72, 1.10, 0.08, '#d94868');

    // 2F Plaster Hall with Projecting Bay Lattice Window (2階の出窓)
    buildSteppedEaveAwning(F, 0, 3.35, 2.52, 8.2, 0.85, pal, season);
    F.box(0, 4.55, -0.2, 7.6, 2.1, 4.4, '#f6efe0');
    F.box(0, 4.58, 2.26, 4.4, 1.45, 0.58, '#4e311d');
    buildShoji(F, 0, 4.58, 2.58, 3.8, 1.15, 0.12, 0, wood);
    for (let lx = -1.75; lx <= 1.75; lx += 0.44) F.detail(lx, 4.58, 2.66, 0.05, 1.15, 0.05, wood);
    buildRoof(F, 5.62, 4.1, 2.35, 5, pal, season, { form: 'irimoya', eaveX: 0.75, eaveZ: 0.75, goldCaps: true });

    F.light(0, 2.8, 3.0, 1.0, 0.78, 0.42, 18, true);
    F.collider(4.5, 3.0, 0.3);
    const door = F.pt(0, 1.2, 3.5);
    Scene.enterableBuildings.push({ name, variant: 'kimonoShop', interiorType: 'pottery', twoStory: true,
      norenHex: '#5d2f7a', seed: opts.seed || 8106, cx, cy: surface + 3.4, cz,
      doorX: door[0], doorY: door[1], doorZ: door[2], radius: 5.8 });
  }

  // 9. Samurai Residence & Nagayamon Gatehouse (武家屋敷＆長屋門 — Namako-Kabe Gatehouse, Black-Tile Main House, Earthen Walls & Black Pine)
  function buildSamuraiNagayamon(cx, surface, cz, yaw, season, opts = {}) {
    if (isMainIsland(cx, cz) && H.MasterMainDaimyoEstate && H.MasterMainDaimyoEstate.build) return H.MasterMainDaimyoEstate.build(cx, surface, cz, yaw, season, opts);
    opts = opts || {};
    const F = makeFrame(cx, surface, cz, yaw);
    const pal = opts.pal || ROOF_PALETTES[5]; // 黒瓦・灰墨瓦
    const name = opts.name || '城下・武家屋敷と長屋門';
    const wood = '#3e2618';

    // Courtyard stone base
    F.box(0, 0.22, 0, 10.6, 0.44, 9.6, '#968f82');
    F.box(0, 0.46, 0.4, 3.0, 0.06, 8.8, '#cfc5b0'); // Approach stone path

    // Front Nagayamon Gatehouse (横長な長屋門) with Namako-Kabe & Barred Guard Windows (武者窓)
    for (const side of [-1, 1]) {
      const gx = side * 3.15;
      F.box(gx, 1.62, 3.45, 3.9, 2.4, 2.3, '#f4ede0');
      F.detail(gx, 0.98, 4.62, 3.7, 1.05, 0.08, '#2d323a');
      for (let nx = -1.5; nx <= 1.5; nx += 0.75) {
        F.detail(gx + nx, 0.98, 4.67, 0.09, 0.95, 0.06, '#f4ede0');
      }
      // Musha-mado barred guard window
      F.detail(gx, 1.88, 4.63, 1.35, 0.68, 0.08, '#3a2214');
      for (let bx = -0.5; bx <= 0.5; bx += 0.25) F.detail(gx + bx, 1.88, 4.68, 0.06, 0.64, 0.06, '#6d482c');
    }
    // Central dark-wood double gate & lintel
    F.box(0, 2.76, 3.45, 10.4, 0.36, 2.35, '#462b1a');
    for (const side of [-1, 1]) F.box(side * 1.15, 1.52, 3.45, 0.26, 2.2, 0.34, '#3e2618');
    buildRoof(F, 2.94, 5.25, 1.25, 3, pal, season, { form: 'irimoya', eaveX: 0.52, eaveZ: 0.52, goldCaps: false });

    // Stately Black-Tile Main Samurai Mansion (主屋) behind courtyard
    F.box(0, 2.15, -2.1, 8.2, 3.05, 4.3, '#f5eee0');
    F.box(0, 0.68, -2.1, 8.5, 0.52, 4.6, '#847e74');
    buildShoji(F, 0, 1.98, 0.08, 4.8, 1.95, 0.14, 0, wood);
    F.box(0, 0.98, 0.35, 5.8, 0.18, 0.75, '#a67444'); // Engawa
    buildRoof(F, 3.70, 4.25, 2.25, 5, pal, season, { form: 'irimoya', eaveX: 0.72, eaveZ: 0.72, goldCaps: true });

    // Flanking Tiled Earthen Walls (土塀) & Sculpted Black Pine (黒松)
    for (const side of [-1, 1]) {
      F.box(side * 5.15, 1.35, 0.2, 0.36, 1.9, 5.2, '#f0e7d4');
      F.detail(side * 5.15, 2.36, 0.2, 0.54, 0.18, 5.3, pal.r2);
    }
    F.box(-3.8, 1.35, 1.2, 0.32, 1.9, 0.32, '#4d321e');
    F.detail(-3.8, 2.25, 1.2, 1.45, 0.65, 1.45, season === 3 ? '#d8e6ee' : '#2d5c38');
    F.detail(-3.4, 2.65, 1.1, 0.98, 0.48, 0.98, season === 3 ? '#e2eef5' : '#3a7248');

    F.light(0, 2.4, 3.8, 1.0, 0.78, 0.42, 16, true);
    F.collider(5.3, 4.8, 0.3);
    const door = F.pt(0, 1.2, 4.9);
    Scene.enterableBuildings.push({ name, variant: 'samuraiNagayamon', interiorType: 'castle', twoStory: true,
      norenHex: '#2d323a', seed: opts.seed || 8107, cx, cy: surface + 3.2, cz,
      doorX: door[0], doorY: door[1], doorZ: door[2], radius: 6.2 });
  }

  // 10. Coastal Stone Lighthouse & Covered Fish Market (海辺の石造り灯台＋魚市場 — Masonry Beacon, Crates of Fish, Net Rack & Pier)
  function buildStoneLighthouseAndMarket(cx, surface, cz, yaw, season, opts = {}) {
    if (isMainIsland(cx, cz) && H.MasterMainLighthouse && H.MasterMainLighthouse.build) return H.MasterMainLighthouse.build(cx, surface - 0.5, cz, yaw, season, Object.assign({}, opts, { scale: 0.72 }));
    opts = opts || {};
    const F = makeFrame(cx, surface, cz, yaw);
    const pal = opts.pal || ROOF_PALETTES[5];
    const name = opts.name || '王都港・石造り灯台と魚市場';

    // Stone harbor quay + timber landing deck (木桟橋)
    F.box(0, 0.24, 0, 11.4, 0.48, 7.2, '#8d877d');
    F.box(2.2, 0.32, 4.2, 5.2, 0.22, 1.8, '#a67648');
    for (const px of [-0.1, 2.2, 4.5]) F.box(px, -0.35, 4.9, 0.24, 1.2, 0.24, '#5c3c24');

    // Tapered Stone Masonry Lighthouse (centered in its own sub-frame so tower, lantern room & dome align perfectly!)
    const lx = -3.1, lz = -0.3;
    const [tx, ty, tz] = F.pt(lx, 0, lz);
    const towerF = makeFrame(tx, ty, tz, yaw);
    towerF.box(0, 0.95, 0, 3.2, 1.35, 3.2, '#78736a');
    for (let tier = 0; tier < 7; tier++) {
      const w = 2.65 - tier * 0.16;
      const col = tier % 2 === 0 ? '#f2ede2' : '#353c48';
      towerF.box(0, 2.15 + tier * 1.15, 0, w, 1.14, w, col);
      towerF.detail(0, 2.15 + tier * 1.15, w * 0.52, w * 0.82, 0.12, 0.08, '#968f82');
    }
    // Iron gallery walkway + brightly glowing lantern room + verdigris copper dome (all centered at 0,0!)
    towerF.box(0, 9.75, 0, 2.25, 0.18, 2.25, '#2d333b');
    towerF.box(0, 10.48, 0, 1.28, 1.25, 1.28, '#ffefb0', 2.8);
    for (const rx of [-0.66, 0.66]) for (const rz of [-0.66, 0.66]) {
      towerF.detail(rx, 10.48, rz, 0.10, 1.28, 0.10, '#252a30');
    }
    buildRoof(towerF, 11.15, 1.05, 1.05, 3, ROOF_PALETTES[6], season, { form: 'hogyo', goldCaps: true });

    // Adjacent Covered Wooden Fish Market (centered in its own sub-frame so roof aligns over posts!)
    const mx = 2.3, mz = -0.1;
    const [mx0, my0, mz0] = F.pt(mx, 0, mz);
    const marketF = makeFrame(mx0, my0, mz0, yaw);
    for (const px of [-2.4, 0, 2.4]) for (const pz of [-2.1, 2.1]) {
      marketF.box(px, 1.75, pz, 0.24, 2.75, 0.24, '#5c3c24');
    }
    marketF.box(0, 2.45, -2.1, 5.0, 1.35, 0.18, '#8a5d3b');
    buildNoren(marketF, 0, 2.95, 2.15, 4.6, 0.62, '#244e82', 4);
    buildRoof(marketF, 3.16, 2.8, 2.35, 4, pal, season, { form: 'kirizuma', eaveX: 0.55, eaveZ: 0.55, goldCaps: false });

    // Wooden fish crates (トロ箱) packed with colorful fish
    for (const [fx, fz, fcol] of [[-1.3, 0.8, '#8ab4d8'], [0.0, 0.8, '#e27456'], [1.3, 0.8, '#9ec4e0'], [-0.7, -0.6, '#d88c6a']]) {
      F.box(mx + fx, 0.72, mz + fz, 1.02, 0.46, 0.76, '#b88c5c');
      F.detail(mx + fx - 0.18, 0.98, mz + fz, 0.44, 0.10, 0.16, fcol);
      F.detail(mx + fx + 0.16, 0.98, mz + fz + 0.12, 0.44, 0.10, 0.16, '#cfdce8');
    }
    // Net-drying rack (網干し棚) beside market
    F.detail(mx + 2.85, 1.45, mz + 0.2, 0.12, 2.1, 0.12, '#6d4b32');
    F.detail(mx + 2.85, 1.45, mz + 2.4, 0.12, 2.1, 0.12, '#6d4b32');
    F.detail(mx + 2.85, 2.42, mz + 1.3, 0.10, 0.10, 2.4, '#6d4b32');
    F.detail(mx + 2.85, 1.55, mz + 1.3, 0.06, 1.65, 1.9, '#b5a27e');

    F.light(lx, 10.6, lz, 1.0, 0.90, 0.62, 24, true);
    F.light(mx, 2.6, mz + 1.4, 1.0, 0.82, 0.48, 14, true);
    F.collider(5.6, 3.5, 0.3);
    const door = F.pt(mx, 1.1, mz + 3.2);
    Scene.enterableBuildings.push({ name, variant: 'lighthouseMarket', interiorType: 'soba', twoStory: false,
      norenHex: '#244e82', seed: opts.seed || 8108, cx, cy: surface + 3.2, cz,
      doorX: door[0], doorY: door[1], doorZ: door[2], radius: 6.4 });
  }

  // =========================================================================
  // PHASE 2: JAPANESE GARDEN FLORA, FENCES & COVERED CORRIDOR BRIDGE
  // =========================================================================

  // 1. Weeping Sakura (枝垂れ桜 — Organic Multi-Lobed Blossom Crown & Stepped Cascading Petals; Snow-Silver in Winter!)
  function buildWeepingSakura(cx, surface, cz, seed = 1, season = 0) {
    Scene.treePlots.push({ x: cx, z: cz, r: 3.4 });
    const rng = seededRng(seed * 503 + 31);
    const F = makeFrame(cx, surface, cz, rng() * Math.PI * 2);
    const isAut = season === 2, isWin = season === 3;
    const cols = isWin
      ? ['#b8cddc', '#d8e6f2', '#ecf4fa', '#f7fbff']
      : (isAut ? ['#c46a4a', '#de865c', '#f0a672', '#f7c48c'] : ['#d87c9e', '#f0a6c0', '#fad0df', '#ffe6ef']);

    F.box(0, 1.25, 0, 0.54, 2.5, 0.54, '#4f3322', 0, 0, 0, 0.10);
    F.box(0.24, 2.75, 0.08, 0.42, 1.4, 0.42, '#5a3a26', 0, 0, 0, -0.08);
    treeBranch(F, [0.24, 3.2, 0.08], [-0.95, 4.2, 0.70], 0.22, '#5a3a26');
    treeBranch(F, [0.24, 3.2, 0.08], [1.05, 4.3, -0.60], 0.22, '#5a3a26');

    const lobes = [
      [0.2, 0.0, 0.0, 3.5, 2.3, 3.5],
      [-1.7, -0.7, 1.3, 2.4, 1.9, 2.4],
      [1.9, -0.5, -1.1, 2.4, 1.9, 2.4],
      [0.1, 1.3, 0.2, 2.2, 1.6, 2.2],
    ];
    buildVoxelCrown(F, lobes, 0.52, 4.55, cols, seed + 17, isWin);
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2 + rng() * 0.24;
      const r = 1.40 + (i % 3) * 0.26;
      const vx = 0.15 + Math.cos(a) * r, vz = Math.sin(a) * r;
      const drop = 1.3 + rng() * 1.2;
      for (let s = 0; s < 3; s++) {
        const w = 0.52 - s * 0.10;
        F.detail(vx * (1 + s * 0.03), 3.95 - s * (drop * 0.34), vz * (1 + s * 0.03), w, 0.42, w, cols[Math.min(3, s + 1)]);
      }
    }
    E.addSolidBox(cx - 0.42, cx + 0.42, cz - 0.42, cz + 0.42, 0.15);
  }

  // 2. Bonsai-Style Curved Japanese Black Pine (盆栽風の曲がり黒松)
  function buildSculptedPine(cx, surface, cz, yaw = 0, scale = 1.0, season = 0, seed = 1) {
    Scene.treePlots.push({ x: cx, z: cz, r: 2.8 * scale });
    const F = makeFrame(cx, surface, cz, yaw, scale);
    const isWin = season === 3;
    const pDark = '#274f32', pMid = '#32633e', pLight = '#3e754a';
    // S-curved dark bark trunk
    F.box(0, 0.65, 0, 0.52, 1.35, 0.52, '#4a3020', 0, 0, 0, 0.14);
    F.box(-0.22, 1.68, 0.08, 0.42, 1.25, 0.42, '#543826', 0, 0, 0, -0.22);
    F.box(0.18, 2.72, -0.05, 0.34, 1.15, 0.34, '#4a3020', 0, 0, 0, 0.16);
    // 3 asymmetric horizontal boughs + flat sculpted pine needle pads
    const pads = [
      [-1.05, 2.15, 0.25, 1.85, 0.46, 1.55],
      [ 1.15, 2.85, -0.15, 1.95, 0.48, 1.65],
      [ 0.12, 3.65, 0.05, 2.25, 0.54, 1.95],
      [-0.45, 4.18, -0.10, 1.45, 0.42, 1.30],
    ];
    for (const [px, py, pz, sx, sy, sz] of pads) {
      F.detail(px * 0.55, py - 0.18, pz * 0.55, Math.abs(px) * 0.95 + 0.25, 0.18, 0.20, '#4a3020');
      F.box(px, py, pz, sx, sy, sz, pDark);
      F.detail(px, py + sy * 0.42, pz, sx * 0.84, sy * 0.55, sz * 0.84, pMid, 0, 0, NO_BOTTOM);
      F.detail(px + 0.08, py + sy * 0.72, pz, sx * 0.58, sy * 0.35, sz * 0.58, isWin ? '#ebf3f8' : pLight, 0, 0, NO_BOTTOM);
    }
    const r = 0.42 * scale;
    E.addSolidBox(cx - r, cx + r, cz - r, cz + r, 0.15);
  }

  // 3. Sacred Giant Ginkgo Landmark (大銀杏 — Golden Canopy, Shimenawa Rope & Fallen Leaf Carpet)
  function buildGiantGinkgo(cx, surface, cz, scale = 1.15, season = 0, seed = 1) {
    Scene.treePlots.push({ x: cx, z: cz, r: 4.2 * scale });
    const F = makeFrame(cx, surface, cz, (seed % 7) * 0.9, scale);
    const isWin = season === 3, isSpringSum = season <= 1;
    const g1 = isWin ? '#dce6ef' : (isSpringSum ? '#8cb83e' : '#d49a1e');
    const g2 = isWin ? '#edf4fa' : (isSpringSum ? '#a8cc4c' : '#e8b828');
    const g3 = isWin ? '#f4f9fe' : (isSpringSum ? '#c0dc5a' : '#f2cc42');

    // Buttressed trunk + shimenawa sacred rope & shide
    F.box(0, 1.65, 0, 1.25, 3.3, 1.25, '#6b4c32');
    for (const side of [-1, 1]) {
      F.detail(side * 0.62, 0.48, 0, 0.52, 0.95, 0.68, '#5e422a');
      F.detail(0, 0.48, side * 0.62, 0.68, 0.95, 0.52, '#5e422a');
    }
    F.detail(0, 1.95, 0, 1.42, 0.24, 1.42, '#d8be7c');
    for (const sx of [-0.42, 0, 0.42]) F.detail(sx, 1.65, 0.74, 0.14, 0.34, 0.06, '#faf8f2');
    // Towering multi-lobed golden canopy
    F.box(0, 4.6, 0, 4.6, 2.2, 4.6, g1);
    F.box(-1.2, 5.4, 0.8, 3.0, 1.7, 3.0, g2);
    F.box( 1.3, 5.6, -0.7, 2.8, 1.6, 2.8, g2);
    F.box(0.1, 6.45, 0.1, 3.2, 1.45, 3.2, g3);
    // Fallen golden leaf carpet around roots
    if (!isWin && !isSpringSum) {
      for (const [lx, lz, w] of [[-1.6, 1.1, 1.4], [1.5, 1.3, 1.3], [0.4, -1.7, 1.5], [-1.3, -1.4, 1.2]]) {
        F.detail(lx, 0.05, lz, w, 0.08, w * 0.85, g2, 0, 0.4, NO_BOTTOM);
      }
    }
    const r = 0.82 * scale;
    E.addSolidBox(cx - r, cx + r, cz - r, cz + r, 0.18);
  }

  // 4. Walkable Japanese Garden Cluster (紫陽花・苔岩・竹・飛び石の小径 — Zero Blocking!)
  function buildGardenCluster(cx, surface, cz, yaw = 0, season = 0, seed = 1) {
    const F = makeFrame(cx, surface, cz, yaw);
    const isWin = season === 3, isAut = season === 2;
    const hydCols = isWin ? ['#d8e4ee', '#e8f0f6', '#cfdce8'] : (isAut ? ['#c46248', '#d88846', '#9e5468'] : ['#6c9ce8', '#9b84dc', '#d884b4']);
    // Mossy garden boulders (苔むした大岩)
    for (const [rx, rz, rw, rh, rd] of [[-1.25, -0.85, 1.25, 0.72, 1.05], [-0.55, -1.25, 0.82, 0.48, 0.74], [1.45, 0.75, 0.96, 0.56, 0.84]]) {
      F.detail(rx, rh * 0.45, rz, rw, rh, rd, '#6e756a', 0, 0.25, NO_BOTTOM);
      F.detail(rx + 0.05, rh * 0.92, rz, rw * 0.72, 0.12, rd * 0.72, isWin ? '#e6eff6' : '#588240', 0, 0.25, NO_BOTTOM);
    }
    // Colorful Hydrangea bushes (紫陽花)
    for (let i = 0; i < 3; i++) {
      const hx = -0.9 + i * 1.15, hz = 0.85 + (i % 2) * 0.45;
      F.detail(hx, 0.26, hz, 0.88, 0.52, 0.88, '#3f6d3c', 0, 0, NO_BOTTOM);
      F.detail(hx - 0.16, 0.48, hz + 0.14, 0.34, 0.28, 0.34, hydCols[i % 3], 0, 0, NO_BOTTOM);
      F.detail(hx + 0.18, 0.50, hz - 0.12, 0.32, 0.26, 0.32, hydCols[(i + 1) % 3], 0, 0, NO_BOTTOM);
    }
    // Mini 5-culm bamboo tuft
    for (let bi = 0; bi < 5; bi++) {
      const bx = 1.15 + (bi % 3) * 0.34, bz = -0.95 + Math.floor(bi / 3) * 0.36;
      const bh = 2.0 + (bi % 3) * 0.65;
      F.detail(bx, bh * 0.5, bz, 0.11, bh, 0.11, '#6f9c46');
      F.detail(bx, bh + 0.18, bz, 0.64, 0.38, 0.64, isWin ? '#e4eef6' : '#4a8540', 0, 0, NO_BOTTOM);
    }
    // Curved 5-stone stepping-stone path (飛び石の小径)
    for (let si = 0; si < 5; si++) {
      F.detail(-1.8 + si * 0.92, 0.04, 1.85 + Math.sin(si * 0.9) * 0.42, 0.62, 0.08, 0.48, '#b5ae9f', 0, si * 0.3, NO_BOTTOM);
    }
  }

  // 5. Tiled-Roof Namako-Kabe Wall (瓦屋根付きなまこ壁の塀)
  function buildNamakoFence(x1, z1, x2, z2, surface, season = 0) {
    const dist = Math.hypot(x2 - x1, z2 - z1);
    if (dist < 0.8) return;
    const cx = (x1 + x2) * 0.5, cz = (z1 + z2) * 0.5;
    const yaw = Math.atan2(x2 - x1, z2 - z1);
    const F = makeFrame(cx, surface, cz, yaw);
    const isWin = season === 3;
    F.box(0, 0.24, 0, 0.56, 0.48, dist, '#8e887e');
    F.box(0, 1.02, 0, 0.44, 1.12, dist, '#f4ede0');
    F.detail(0, 0.78, 0, 0.48, 0.60, dist - 0.1, '#2d323a');
    for (let lz = -dist * 0.45; lz <= dist * 0.45; lz += 0.72) {
      F.detail(0, 0.78, lz, 0.52, 0.56, 0.08, '#f4ede0');
    }
    F.box(0, 1.66, 0, 0.84, 0.16, dist + 0.24, isWin ? '#e4edf5' : '#354052');
    F.detail(0, 1.78, 0, 0.36, 0.12, dist + 0.24, isWin ? '#edf4fa' : '#242c38');
    F.collider(0.32, dist * 0.5, 0.12);
  }

  // 6. Kenninji-gaki Woven Bamboo Fence (建仁寺垣・竹垣)
  function buildBambooFence(x1, z1, x2, z2, surface, season = 0) {
    const dist = Math.hypot(x2 - x1, z2 - z1);
    if (dist < 0.8) return;
    const cx = (x1 + x2) * 0.5, cz = (z1 + z2) * 0.5;
    const yaw = Math.atan2(x2 - x1, z2 - z1);
    const F = makeFrame(cx, surface, cz, yaw);
    F.box(0, 0.72, 0, 0.18, 1.44, dist, '#8c9b4e');
    for (let lz = -dist * 0.46; lz <= dist * 0.46; lz += 0.36) {
      F.detail(0, 0.74, lz, 0.22, 1.42, 0.12, '#9dad5a');
    }
    for (const ry of [0.42, 0.96, 1.44]) {
      F.detail(0, ry, 0, 0.26, 0.10, dist + 0.08, '#5d4628');
    }
    F.collider(0.24, dist * 0.5, 0.12);
  }

  // 7. Roofed Japanese Corridor Bridge (屋根付き和風廊下橋 — Tiled Roof, Vermilion Railings & Hanging Paper Lanterns)
  function buildCoveredCorridorBridge(x1, z1, x2, z2, deckY, archH = 3.55, width = 6.1, season = 0, endDeckY = deckY) {
    const bridge = buildVermilionBridge(x1, z1, x2, z2, deckY, archH, width, endDeckY);
    const dist = Math.hypot(x2 - x1, z2 - z1);
    const steps = Math.max(10, Math.ceil(dist * 0.9));
    const yaw = Math.atan2(x2 - x1, z2 - z1);
    const cosY = Math.cos(yaw), sinY = Math.sin(yaw);
    const nx = cosY * (width * 0.5 - 0.18), nz = -sinY * (width * 0.5 - 0.18);
    const segLen = (dist / steps) * 1.15;
    const isWin = season === 3;
    const roofCol1 = isWin ? '#dce6f0' : '#354b75';
    const roofCol2 = isWin ? '#edf4fa' : '#263759';

    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const x = lerp(x1, x2, u), z = lerp(z1, z2, u);
      const y = bridgeDeckHeight(bridge, u);
      const pitch = bridgePitch(bridge, u, Math.max(1, dist));
      const spanLen = segLen / Math.cos(pitch);
      const roofY = y + 3.25;
      // Arched corridor tile roof + gold ridge
      addBox(x, roofY, z, width + 1.15, 0.22, spanLen, roofCol2, 0, yaw, pitch);
      addBox(x, roofY + 0.24, z, width * 0.68, 0.24, spanLen, roofCol1, 0, yaw, pitch);
      addBox(x, roofY + 0.44, z, 0.48, 0.18, spanLen, '#e4be44', 0.1, yaw, pitch);
      // Vermilion corridor columns & hanging paper lanterns every few bays
      if (i % 2 === 0 || i === steps) {
        for (const side of [-1, 1]) {
          const px = x + nx * side, pz = z + nz * side;
          addBox(px, y + 1.62, pz, 0.24, 3.24, 0.24, '#c83428', 0, yaw);
          if (i % 4 === 2) {
            addBox(px + cosY * side * 0.22, y + 2.55, pz - sinY * side * 0.22, 0.26, 0.38, 0.26, '#ffd478', 2.0, yaw);
          }
        }
      }
    }
    Scene.staticLights.push({ x: (x1 + x2) * 0.5, y: deckY + archH + 2.4, z: (z1 + z2) * 0.5, r: 1.0, g: 0.78, b: 0.38, rad: 16 });
    return bridge;
  }

  // =========================================================================
  // PHASE 3: LIVING STREET PROPS, FESTIVAL BANNERS & TEA FIELDS
  // =========================================================================

  // 1. Red Wagasa Parasol + Red Felt Bench Rest Spot (赤い番傘＋赤い毛氈の休み処)
  function buildRedParasolRest(cx, surface, cz, yaw = 0, season = 0) {
    const F = makeFrame(cx, surface, cz, yaw);
    F.box(0, 0.22, 0, 2.3, 0.28, 1.1, '#6b4226');
    for (const sx of [-0.9, 0.9]) F.box(sx, 0.11, 0, 0.16, 0.22, 0.95, '#4d2e1b');
    F.box(0, 0.39, 0, 2.18, 0.08, 0.98, '#c83428'); // Red felt cloth (赤い毛氈)
    // Tea tray & matcha bowl
    F.detail(0.55, 0.46, 0, 0.42, 0.06, 0.30, '#54321e');
    F.detail(0.55, 0.54, 0, 0.14, 0.12, 0.14, '#5fa84d');
    // Tall sculpted red wagasa parasol
    F.box(-0.55, 1.48, -0.15, 0.10, 2.65, 0.10, '#7a502c');
    F.box(-0.55, 2.62, -0.15, 2.25, 0.12, 2.25, '#c63226');
    F.box(-0.55, 2.74, -0.15, 1.65, 0.10, 1.65, '#d84234');
    F.box(-0.55, 2.84, -0.15, 0.95, 0.09, 0.95, '#e25244');
    F.detail(-0.55, 2.92, -0.15, 0.26, 0.10, 0.26, '#3d281a');
    buildPaperLantern(F, 1.05, 0.72, 0.42, 0.22, 0.34, '#ffe49c', 0.12);
    const sp = F.pt(0, 0.44, 0.12);
    Scene.seatSpots.push({ x: sp[0], y: sp[1], z: sp[2], yaw, mode: 1, label: '紅傘の休み処', occupiedBy: null });
    E.addSolidBox(cx - 1.1, cx + 1.1, cz - 0.55, cz + 0.55, 0.10);
  }

  // 2. Colorful Nobori Banner Row (幟旗の列)
  function buildNoboriRow(x1, z1, x2, z2, surface, count = 4) {
    const cols = ['#d4362c', '#2b4f8c', '#e6b238', '#32825a', '#7c4296', '#d9582e'];
    for (let i = 0; i < count; i++) {
      const u = count <= 1 ? 0.5 : i / (count - 1);
      const x = lerp(x1, x2, u), z = lerp(z1, z2, u);
      const F = makeFrame(x, surface, z, Math.atan2(x2 - x1, z2 - z1));
      F.detail(0, 1.65, 0, 0.09, 3.3, 0.09, '#8d7a48');
      F.detail(0.24, 2.85, 0, 0.48, 0.07, 0.07, '#8d7a48');
      F.detail(0.26, 1.92, 0, 0.46, 1.85, 0.05, cols[i % cols.length]);
      F.detail(0.26, 2.38, 0.03, 0.24, 0.24, 0.03, '#faf6ec');
    }
  }

  // 3. Sake Barrel & Glazed Jar Stack (酒樽と陶器壺の積み上げ)
  function buildBarrelJarStack(cx, surface, cz, yaw = 0) {
    const F = makeFrame(cx, surface, cz, yaw);
    buildSakeBarrel(F, -0.34, 0.0, 0.0, 0.56, '#264b78');
    buildSakeBarrel(F,  0.34, 0.0, 0.0, 0.56, '#a6382e');
    buildSakeBarrel(F,  0.0, 0.56, 0.0, 0.52, '#3e6b48');
    buildGlazedJar(F, -0.88, 0.0, 0.25, 0.42, '#4a6e8c');
    buildGlazedJar(F,  0.86, 0.0, 0.22, 0.38, '#7a5236');
    buildWoodCrate(F, 0.0, 0.0, 0.56, 0.42);
    E.addSolidBox(cx - 0.9, cx + 0.9, cz - 0.5, cz + 0.7, 0.08);
  }

  // 4. Harbor Life Props (港の生活小物 — 干物棚・漁網・係留杭・トロ箱と魚かご)
  function buildHarborProps(cx, surface, cz, yaw = 0, season = 0) {
    const F = makeFrame(cx, surface, cz, yaw);
    // Fish drying rack (干物棚)
    for (const sx of [-0.95, 0.95]) F.detail(sx, 0.88, -0.45, 0.10, 1.76, 0.10, '#6d4b32');
    F.detail(0, 1.65, -0.45, 2.1, 0.08, 0.08, '#6d4b32');
    F.detail(0, 1.15, -0.45, 2.0, 0.06, 0.78, '#b89a6a');
    for (let fx = -0.7; fx <= 0.7; fx += 0.35) {
      F.detail(fx, 1.20, -0.45, 0.16, 0.06, 0.44, '#92b6d4');
    }
    // Draped fishing net (漁網) & wooden fish crates / baskets
    F.detail(1.35, 0.32, 0.35, 0.85, 0.55, 0.75, '#9d8a62');
    buildWoodCrate(F, -0.55, 0.0, 0.55, 0.48);
    F.detail(-0.55, 0.50, 0.55, 0.36, 0.10, 0.14, '#e27456');
    // 2 timber mooring bollards (係留杭)
    for (const mx of [-1.45, 1.55]) {
      F.box(mx, 0.42, 0.85, 0.28, 0.84, 0.28, '#5a3a22');
      F.detail(mx, 0.64, 0.85, 0.34, 0.12, 0.34, '#c8b48a');
    }
    E.addSolidBox(cx - 1.2, cx + 1.2, cz - 0.6, cz + 0.8, 0.08);
  }

  // 5. Town Noticeboard Pavilion (高札場 — 木製お触れ掲示板)
  function buildKousatsubaBoard(cx, surface, cz, yaw = 0, season = 0) {
    const F = makeFrame(cx, surface, cz, yaw);
    const isWin = season === 3;
    F.box(0, 0.18, 0, 2.4, 0.36, 1.1, '#8d877d');
    for (const px of [-0.95, 0.95]) F.box(px, 1.15, 0, 0.16, 1.95, 0.16, '#4d2e1b');
    F.box(0, 1.38, 0, 1.85, 0.88, 0.10, '#8a5d3b');
    for (const tx of [-0.52, 0, 0.52]) {
      F.detail(tx, 1.38, 0.07, 0.38, 0.64, 0.04, '#f2ead6');
      F.detail(tx, 1.44, 0.10, 0.24, 0.42, 0.03, '#3b352e');
    }
    F.box(0, 2.15, 0, 2.55, 0.16, 1.25, isWin ? '#e6eff6' : '#354052');
    F.detail(0, 2.26, 0, 2.55, 0.10, 0.36, isWin ? '#eef5fa' : '#242c38');
    E.addSolidBox(cx - 1.1, cx + 1.1, cz - 0.5, cz + 0.5, 0.10);
  }

  // 6. Green Tea Field Patch (茶畑 — 4 Neat Parallel Tea-Bush Rows)
  function buildTeaFieldPatch(cx, surface, cz, yaw = 0, season = 0) {
    const F = makeFrame(cx, surface, cz, yaw);
    const isWin = season === 3;
    const c1 = isWin ? '#dce6ef' : '#4d8538';
    const c2 = isWin ? '#edf4fa' : '#5e9944';
    for (let r = -1.5; r <= 1.5; r += 1.0) {
      F.box(0, 0.32, r * 1.15, 4.4, 0.64, 0.72, '#3e702c');
      F.detail(0, 0.66, r * 1.15, 4.2, 0.22, 0.54, c1, 0, 0, NO_BOTTOM);
      F.detail(0, 0.78, r * 1.15, 3.8, 0.14, 0.34, c2, 0, 0, NO_BOTTOM);
    }
  }

  // =========================================================================
  // SNOW ONSEN VALLEY ISLAND BUILDERS (Lv.26–30 Eternal Snow & Steam!)
  // =========================================================================

  // 1. Wooden-Framed Yubatake Hot-Spring Field (木枠の湯畑)
  function buildYubatake(cx, surface, cz, yaw = 0, _season = 3, opts = {}) {
    opts = opts || {};
    const F = makeFrame(cx, surface, cz, yaw);
    const name = opts.name || '秘湯・湯畑';
    const wood = '#5c3c24', railCol = '#7a5232';

    // 3 stepped stone/timber basins with glowing emerald-to-milky thermal water & wooden troughs (湯樋)
    F.box(0, 0.24, 0, 9.8, 0.48, 6.6, '#7a756c');
    const pools = [
      [-2.8, 0.48, 3.0, 5.4, '#48d4c8'],
      [ 0.0, 0.38, 2.8, 5.4, '#78e8dc'],
      [ 2.8, 0.28, 3.0, 5.4, '#b8f4ee'],
    ];
    for (const [px, py, pw, pd, wCol] of pools) {
      F.box(px, py + 0.05, 0, pw, 0.14, pd, wCol, 0.35);
      for (let iz = -2; iz <= 2; iz++) {
        const wp = F.pt(px, py + 0.12, iz * 1.0);
        Scene.waterTiles.push({ x: wp[0], z: wp[2], y: wp[1], size: 1.1, foam: 0, thermal: true });
      }
      const sp = F.pt(px, py + 0.3, -0.8);
      const sp2 = F.pt(px, py + 0.3, 0.8);
      Scene.steamSpots.push({ x: sp[0], y: sp[1], z: sp[2], rad: 1.8 });
      Scene.steamSpots.push({ x: sp2[0], y: sp2[1], z: sp2[2], rad: 1.8 });
    }
    // Parallel wooden mineral-collecting troughs (湯樋) spanning the central basins
    for (let tz = -1.9; tz <= 1.9; tz += 0.95) {
      F.detail(0, 0.66, tz, 8.6, 0.24, 0.38, wood);
      F.detail(0, 0.79, tz, 8.5, 0.06, 0.22, '#62e0d4', 0.45);
    }
    // Wooden perimeter safety rails + 4 Snow-Viewing Stone Lanterns (雪見灯籠)
    for (const rz of [-3.2, 3.2]) {
      F.box(0, 0.92, rz, 9.8, 0.10, 0.12, railCol);
      for (let rx = -4.6; rx <= 4.65; rx += 1.15) F.box(rx, 0.66, rz, 0.12, 0.56, 0.12, wood);
    }
    for (const rx of [-4.8, 4.8]) {
      F.box(rx, 0.92, 0, 0.12, 0.10, 6.4, railCol);
      for (let rz = -2.4; rz <= 2.4; rz += 1.2) F.box(rx, 0.66, rz, 0.12, 0.56, 0.12, wood);
    }
    for (const [lx, lz] of [[-4.4, -2.8], [4.4, -2.8], [-4.4, 2.8], [4.4, 2.8]]) {
      F.box(lx, 0.72, lz, 0.46, 0.56, 0.46, '#9e9788');
      F.box(lx, 1.08, lz, 0.32, 0.28, 0.32, '#ffe59c', 1.9);
      F.box(lx, 1.32, lz, 0.66, 0.14, 0.66, '#eef5fa');
    }
    F.light(0, 2.2, 0, 0.65, 0.92, 0.88, 18, true);
    F.collider(5.0, 3.4, 0.25);
    const door = F.pt(0, 1.0, 4.2);
    Scene.enterableBuildings.push({ name, variant: 'yubatake', interiorType: 'teahouse', twoStory: false,
      norenHex: '#48d4c8', seed: opts.seed || 8501, cx, cy: surface + 1.8, cz,
      doorX: door[0], doorY: door[1], doorZ: door[2], radius: 5.8 });
  }

  // 2. Ginzan-Style 3-Story Snow Onsen Ryokan (三階建て秘湯・大温泉旅館 — Always Snow-Capped!)
  function buildSnowOnsenRyokan(cx, surface, cz, yaw = 0, _season = 3, opts = {}) {
    opts = opts || {};
    const F = makeFrame(cx, surface, cz, yaw);
    const pal = opts.pal || ROOF_PALETTES[0];
    const name = opts.name || '白銀閣・三層秘湯旅館';
    const wood = '#422818', lacq = '#c43426';

    F.box(0, 0.36, 0, 10.6, 0.72, 6.2, '#8b847a');
    for (let s = 0; s < 3; s++) F.box(0, 0.14 + s * 0.22, 3.45 - s * 0.24, 3.2, 0.22, 0.32, '#c8bca6');

    // 1F Warm Timber & Plaster Hall + Glowing Shoji + Noren + Giant Chochin
    F.box(0, 2.12, 0, 9.6, 2.8, 5.2, '#f5eee0');
    buildWallTrim(F, 0, 2.60, 4.8, 1.55, 0.72, 3.52);
    buildShoji(F, 0, 2.05, 2.63, 4.2, 2.05, 0.14, 0, wood);
    buildNoren(F, 0, 3.18, 2.94, 3.2, 0.68, '#2b4c80', 4);
    for (const lx of [-2.2, 2.2]) buildPaperLantern(F, lx, 2.55, 3.05, 0.38, 0.56, '#ffd478', 2.0);
    buildRoof(F, 3.54, 5.0, 2.75, 3, pal, 3, { form: 'irimoya', eaveX: 0.64, eaveZ: 0.64, goldCaps: false });

    // 2F with Vermilion High-Railing Balcony (朱塗り高欄) & Full-Width Glowing Shoji
    F.box(0, 4.92, 0, 8.8, 2.15, 4.7, '#f6efe0');
    buildShoji(F, 0, 4.96, 2.38, 6.8, 1.45, 0.14, 0, wood);
    for (let lx = -3.2; lx <= 3.2; lx += 0.48) F.detail(lx, 4.96, 2.46, 0.06, 1.45, 0.05, wood);
    F.box(0, 3.92, 2.60, 9.2, 0.14, 0.52, '#6b4226');
    F.box(0, 4.38, 2.82, 9.3, 0.10, 0.10, lacq);
    for (let rx = -4.4; rx <= 4.45; rx += 0.48) F.box(rx, 4.18, 2.82, 0.08, 0.40, 0.08, lacq);
    buildRoof(F, 6.02, 4.6, 2.50, 3, pal, 3, { form: 'irimoya', eaveX: 0.62, eaveZ: 0.62, goldCaps: false });

    // 3F Grand Viewing Floor + Snow-Capped Sweeping Irimoya Roof
    F.box(0, 7.22, 0, 7.4, 1.85, 3.9, '#f7f1e3');
    buildShoji(F, 0, 7.26, 1.98, 5.4, 1.25, 0.14, 0, wood);
    buildShoji(F, -3.73, 7.26, 0, 0.14, 1.20, 2.6, -Math.PI / 2, wood);
    buildShoji(F,  3.73, 7.26, 0, 0.14, 1.20, 2.6,  Math.PI / 2, wood);
    F.box(0, 6.32, 2.18, 7.8, 0.12, 0.44, '#6b4226');
    F.box(0, 6.72, 2.36, 7.9, 0.09, 0.09, lacq);
    buildRoof(F, 8.16, 4.0, 2.15, 5, pal, 3, { form: 'irimoya', eaveX: 0.76, eaveZ: 0.76, goldCaps: true });

    F.light(0, 3.8, 3.6, 1.0, 0.76, 0.34, 22, true);
    F.collider(5.3, 3.1, 0.3);
    const door = F.pt(0, 1.2, 3.8);
    Scene.enterableBuildings.push({ name, variant: 'snowOnsenRyokan', interiorType: 'ryokan', twoStory: true,
      norenHex: '#2b4c80', seed: opts.seed || 8502, cx, cy: surface + 4.8, cz,
      doorX: door[0], doorY: door[1], doorZ: door[2], radius: 6.4 });
  }

  // 3. Glowing Kamakura Snow Dome + Cute Snowman (灯りのともるかまくら＋雪だるま)
  function buildKamakura(cx, surface, cz, yaw = 0, _season = 3, opts = {}) {
    opts = opts || {};
    const F = makeFrame(cx, surface, cz, yaw);
    const name = opts.name || '雪見のかまくら';
    const s1 = '#eef5fa', s2 = '#dce8f2';
    // Rounded stepped snow dome with arched opening
    F.box(0, 0.55, -0.2, 3.8, 1.1, 3.6, s2);
    F.box(-1.35, 0.65, 1.25, 1.1, 1.3, 0.9, s1);
    F.box( 1.35, 0.65, 1.25, 1.1, 1.3, 0.9, s1);
    F.box(0, 1.35, 0, 3.4, 0.75, 3.2, s1);
    F.box(0, 1.95, -0.1, 2.6, 0.55, 2.5, s1);
    F.box(0, 2.38, -0.1, 1.5, 0.38, 1.5, '#f8fbff');
    // Warm orange hearth / candlelight inside!
    F.box(0, 0.38, -0.1, 0.85, 0.42, 0.85, '#ff9c3a', 2.4);
    F.detail(0, 0.72, -0.1, 0.36, 0.36, 0.36, '#ffd470', 2.8);
    // Cute Snowman (雪だるま) with red scarf & bucket hat beside the kamakura!
    const sx = 2.45, sz = 1.15;
    F.box(sx, 0.42, sz, 0.84, 0.84, 0.84, '#f5faff');
    F.box(sx, 1.02, sz, 0.60, 0.56, 0.60, '#ffffff');
    F.detail(sx, 0.76, sz, 0.66, 0.14, 0.66, '#d43228'); // Red scarf
    F.detail(sx + 0.18, 0.64, sz + 0.32, 0.16, 0.28, 0.08, '#d43228');
    F.detail(sx, 1.38, sz, 0.44, 0.34, 0.44, '#3a6ea5'); // Bucket hat
    F.detail(sx, 1.02, sz + 0.32, 0.10, 0.10, 0.10, '#f07824'); // Carrot nose
    F.light(0, 0.9, 0.6, 1.0, 0.66, 0.24, 11, true);
    F.collider(2.1, 2.0, 0.25);
    const door = F.pt(0, 0.8, 2.2);
    Scene.enterableBuildings.push({ name, variant: 'kamakura', interiorType: 'teahouse', twoStory: false,
      norenHex: '#ff9c3a', seed: opts.seed || 8503, cx, cy: surface + 1.5, cz,
      doorX: door[0], doorY: door[1], doorZ: door[2], radius: 4.0 });
  }

  // 4. Sculpted Frozen Blue Icefall Crag & Panoramic Outdoor Bath (立体岩壁の氷瀑と展望露天風呂)
  function buildIcefallAndViewBath(cx, surface, cz, yaw = 0, _season = 3, opts = {}) {
    opts = opts || {};
    const F = makeFrame(cx, surface, cz, yaw);
    const name = opts.name || '氷瀑の展望露天風呂';
    const rockCols = ['#5c636b', '#6d747d', '#7f848c', '#4e545c'];
    // Multi-tiered 3D sculpted rocky crag gorge with staggered boulders & snow ledges (ZERO flat wall!)
    for (const [rx, ry, rz, rw, rh, rd, rYaw] of [
      [-2.8, 2.2, -2.5, 3.2, 4.4, 2.4, 0.25], [0.0, 2.8, -2.7, 3.8, 5.6, 2.6, -0.1],
      [ 2.8, 2.1, -2.4, 3.2, 4.2, 2.4, -0.3], [-1.6, 3.4, -2.2, 2.4, 3.2, 1.8, 0.18],
      [ 1.7, 3.2, -2.2, 2.4, 3.0, 1.8, -0.22], [0.0, 4.4, -2.5, 2.8, 2.4, 2.0, 0.1],
    ]) {
      F.box(rx, ry, rz, rw, rh, rd, rockCols[Math.abs(Math.round(rx + rz)) % 4], 0, rYaw);
      F.box(rx, ry + rh * 0.5 + 0.16, rz, rw * 0.92, 0.34, rd * 0.92, '#edf5fa', 0, rYaw);
    }
    // Layered 3D crystalline blue icicle stalactites & frozen cascade columns
    const iceCols = ['#6cd8ff', '#9ee8ff', '#d4f6ff'];
    for (let ix = -2.6; ix <= 2.6; ix += 0.58) {
      const h = 2.8 + Math.abs(Math.sin(ix * 2.3)) * 2.4;
      const iz = -1.25 - Math.abs(ix) * 0.12;
      F.detail(ix, 5.1 - h * 0.45, iz, 0.42, h, 0.42, iceCols[Math.abs(Math.round(ix * 4)) % 3], 0.65);
      F.detail(ix + 0.14, 4.6 - h * 0.35, iz + 0.22, 0.24, h * 0.72, 0.24, '#e6fbff', 0.85);
    }
    // Steaming turquoise plunge pool & rock-rimmed panoramic thermal bath
    F.box(0, 0.32, 1.3, 7.2, 0.64, 4.6, '#75736d');
    for (let a = 0; a < 10; a++) {
      const rx = -3.4 + a * 0.75;
      F.detail(rx, 0.68, -0.8, 0.88, 0.48, 0.76, rockCols[a % 4], 0, a * 0.3);
      F.detail(rx, 0.64, 3.4, 0.84, 0.44, 0.72, rockCols[(a + 1) % 4], 0, -a * 0.2);
    }
    F.box(0, 0.58, 1.3, 5.8, 0.14, 3.3, '#48d4c8', 0.48);
    for (let iz = 0; iz <= 2; iz++) {
      const wp = F.pt((iz - 1) * 1.4, 0.64, 1.3);
      Scene.waterTiles.push({ x: wp[0], z: wp[2], y: wp[1], size: 1.5, foam: 0, thermal: true });
      Scene.steamSpots.push({ x: wp[0], y: wp[1] + 0.2, z: wp[2], rad: 2.0 });
    }
    const sp = F.pt(0, 0.56, 1.3);
    Scene.seatSpots.push({ x: sp[0], y: sp[1], z: sp[2], yaw, mode: 3, label: name, occupiedBy: null });
    F.light(0, 2.4, 0.8, 0.55, 0.90, 1.0, 17, true);
    F.collider(3.8, 3.5, 0.25);
    const door = F.pt(0, 1.0, 4.2);
    Scene.enterableBuildings.push({ name, variant: 'icefallBath', interiorType: 'ryokan', twoStory: false,
      norenHex: '#88e4ff', seed: opts.seed || 8504, cx, cy: surface + 2.4, cz,
      doorX: door[0], doorY: door[1], doorZ: door[2], radius: 5.8 });
  }

  // 5. Kenroku-en Style Yukizuri Snow-Roped Black Pine (雪吊りの黒松)
  function buildYukizuriPine(cx, surface, cz, scale = 1.0, seed = 1) {
    buildSculptedPine(cx, surface, cz, (seed % 7) * 0.8, scale, 3, seed);
    const F = makeFrame(cx, surface, cz, 0, scale);
    // Tall central bamboo pole + 8 radial golden-straw snow-guard ropes fanning down to outer boughs
    F.detail(0, 3.4, 0, 0.14, 6.6, 0.14, '#7d683a');
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      treeBranch(F, [0, 6.55, 0], [Math.cos(a) * 2.15, 2.15, Math.sin(a) * 2.15], 0.048, '#d8ba74');
    }
  }

  // 6. Grand 4-Story Imperial Bathhouse Oyudono (四階建て大湯殿 — Spirited-Away / Dogo Onsen Style!)
  function buildGrandOyudono(cx, surface, cz, yaw = 0, _season = 3, opts = {}) {
    opts = opts || {};
    const F = makeFrame(cx, surface, cz, yaw);
    const pal = opts.pal || ROOF_PALETTES[0];
    const name = opts.name || '千と湯の白銀大湯殿';
    const wood = '#3f2617', lacq = '#c43426';
    const masonry = ['#9f9788', '#b5aa95', '#888176', '#c0b59e'];

    // Broad battered stone ishigaki podium + central stone staircase
    F.box(0, 0.60, 0, 17.2, 1.20, 9.4, '#8d877d');
    for (let course = 0; course < 2; course++) {
      for (let x = -8.0; x <= 8.0; x += 1.28) {
        F.detail(x, 0.34 + course * 0.50, 4.74, 1.20, 0.42, 0.14, masonry[Math.abs(Math.round(x * 3 + course)) % 4]);
      }
    }
    for (let s = 0; s < 5; s++) F.box(0, 0.14 + s * 0.24, 5.45 - s * 0.26, 4.4, 0.24, 0.32, '#c8bca6');

    // Main 4-Story Central Bathhouse Hall (4 tiers + balconies + Shoji + Karahafu + Shinrokaku turret)
    const mhw = 4.6, mhd = 3.6;
    F.box(0, 2.70, 0, mhw * 2, 3.0, mhd * 2, '#f5eee0');
    buildWallTrim(F, 0, mhd, mhw, 1.85, 1.20, 4.20);
    buildShoji(F, 0, 2.55, mhd + 0.04, 4.6, 2.25, 0.16, 0, wood);
    buildNoren(F, 0, 3.85, mhd + 0.42, 3.8, 0.72, '#9e2b25', 5);
    for (const lx of [-2.4, 2.4]) buildPaperLantern(F, lx, 3.25, mhd + 0.56, 0.42, 0.64, '#ffd478', 2.2);
    buildRoof(F, 4.22, mhw + 0.18, mhd + 0.18, 3, pal, 3, { form: 'irimoya', eaveX: 0.70, eaveZ: 0.70, goldCaps: false });

    // Front Karahafu Grand Entrance Gable
    for (let step = 0; step < 5; step++) F.box(0, 3.92 + step * 0.18, mhd + 0.62 - step * 0.06, 3.8 - step * 0.56, 0.18, 0.72, pal.r1);
    F.detail(0, 4.92, mhd + 0.48, 0.48, 0.34, 0.24, '#e8bf44');

    // 2F, 3F, 4F Stacked Galleries with Vermilion High Balconies & Glowing Golden Shoji
    const tiers = [
      [5.55, 2.20, 0.90],
      [8.05, 2.00, 0.78],
      [10.35, 1.80, 0.64],
    ];
    for (let ti = 0; ti < tiers.length; ti++) {
      const [cy, h, sc] = tiers[ti];
      const hw = mhw * sc, hd = mhd * sc;
      F.box(0, cy, 0, hw * 2, h, hd * 2, '#f6efe0');
      buildShoji(F, 0, cy + 0.04, hd + 0.04, hw * 1.55, h * 0.68, 0.14, 0, wood);
      buildShoji(F, -hw - 0.04, cy + 0.04, 0, 0.14, h * 0.64, hd * 1.4, -Math.PI / 2, wood);
      buildShoji(F,  hw + 0.04, cy + 0.04, 0, 0.14, h * 0.64, hd * 1.4,  Math.PI / 2, wood);
      for (let lx = -hw * 0.75; lx <= hw * 0.75; lx += 0.56) F.detail(lx, cy + 0.04, hd + 0.10, 0.06, h * 0.68, 0.05, wood);
      // Balcony deck & vermilion high railing + gold giboshi
      F.box(0, cy - h * 0.5 + 0.06, hd + 0.22, hw * 2 + 0.55, 0.14, 0.48, '#6b4226');
      F.box(0, cy - h * 0.5 + 0.52, hd + 0.42, hw * 2 + 0.62, 0.10, 0.10, lacq);
      for (let rx = -hw; rx <= hw + 0.05; rx += 0.52) F.box(rx, cy - h * 0.5 + 0.30, hd + 0.42, 0.08, 0.44, 0.08, lacq);
      buildRoof(F, cy + h * 0.5, hw + 0.16, hd + 0.16, ti === 2 ? 5 : 3, pal, 3, { form: 'irimoya', eaveX: 0.68, eaveZ: 0.68, goldCaps: ti === 2 });
    }

    // Rooftop Shinrokaku Gilded Viewing Turret (振鷺閣)
    F.box(0, 13.35, 0, 2.2, 1.45, 2.2, lacq);
    buildShoji(F, 0, 13.35, 1.12, 1.4, 0.95, 0.12, 0, wood);
    buildRoof(F, 14.10, 1.35, 1.35, 4, ROOF_PALETTES[6], 3, { form: 'hogyo', goldCaps: true });
    F.detail(0, 15.85, 0, 0.34, 0.85, 0.34, '#f2ca48');

    // Left & Right 2-Story Snow-Roofed Bath Wings (左右翼棟)
    for (const side of [-1, 1]) {
      const [wx, wy, wz] = F.pt(6.6 * side, 1.20, -0.2);
      const wing = makeFrame(wx, wy, wz, yaw);
      wing.box(0, 1.35, 0, 4.0, 2.7, 5.2, '#f4ebd9');
      buildShoji(wing, 0, 1.35, 2.63, 2.6, 1.65, 0.14, 0, wood);
      buildRoof(wing, 2.72, 2.15, 2.75, 2, pal, 3, { form: 'irimoya', eaveX: 0.46, eaveZ: 0.46, goldCaps: false });
      wing.box(0, 3.85, 0, 3.6, 1.85, 4.6, '#f6efe0');
      buildShoji(wing, 0, 3.88, 2.33, 2.4, 1.25, 0.14, 0, wood);
      buildRoof(wing, 4.80, 1.95, 2.45, 4, pal, 3, { form: 'irimoya', eaveX: 0.56, eaveZ: 0.56, goldCaps: true });
      const sp = wing.pt(0, 1.5, -3.2);
      Scene.steamSpots.push({ x: sp[0], y: sp[1], z: sp[2], rad: 2.2 });
    }

    F.light(0, 4.6, mhd + 2.4, 1.0, 0.78, 0.34, 24, true);
    F.collider(8.6, 4.8, 0.3);
    const door = F.pt(0, 1.4, mhd + 1.8);
    Scene.enterableBuildings.push({ name, variant: 'grandOyudono', interiorType: 'ryokan', twoStory: true,
      norenHex: '#9e2b25', seed: opts.seed || 8601, cx, cy: surface + 6.5, cz,
      doorX: door[0], doorY: door[1], doorZ: door[2], radius: 8.5 });
  }

  // 7. Kusatsu-Style Giant Terraced Yubatake Plaza (巨大湯畑 — 4 Basins, 9 Timber Troughs, 8 Snow Lanterns & Dense Steam)
  function buildGrandYubatake(cx, surface, cz, yaw = 0, _season = 3, opts = {}) {
    opts = opts || {};
    const F = makeFrame(cx, surface, cz, yaw);
    const name = opts.name || '秘湯・巨大湯畑';
    const wood = '#5c3c24', railCol = '#7a5232';

    // Broad timber & stone promenade frame (20.0 x 11.4)
    F.box(0, 0.24, 0, 20.0, 0.48, 11.4, '#7a756c');
    const pools = [
      [-6.6, 0.52, 4.8, 8.8, '#38d0c4'],
      [-2.2, 0.44, 4.6, 8.8, '#58ded2'],
      [ 2.2, 0.36, 4.6, 8.8, '#84ebe2'],
      [ 6.6, 0.28, 4.8, 8.8, '#b8f4ee'],
    ];
    for (const [px, py, pw, pd, wCol] of pools) {
      F.box(px, py + 0.04, 0, pw, 0.14, pd, wCol, 0.42);
      for (let iz = -3; iz <= 3; iz += 2) {
        const wp = F.pt(px, py + 0.10, iz);
        Scene.waterTiles.push({ x: wp[0], z: wp[2], y: wp[1], size: 2.2, foam: 0, thermal: true });
      }
      for (const sz of [-2.4, 2.4]) {
        const sp = F.pt(px, py + 0.28, sz);
        Scene.steamSpots.push({ x: sp[0], y: sp[1], z: sp[2], rad: 2.2 });
      }
    }
    // 9 parallel wooden mineral-collecting troughs (湯樋)
    for (let tz = -3.6; tz <= 3.6; tz += 0.90) {
      F.detail(0, 0.68, tz, 17.8, 0.22, 0.36, wood);
      F.detail(0, 0.80, tz, 17.6, 0.06, 0.20, '#62e0d4', 0.48);
    }
    // Perimeter boardwalks & timber guardrails + 8 Snow-Viewing Stone Lanterns (雪見灯籠)
    for (const rz of [-5.5, 5.5]) {
      F.box(0, 0.92, rz, 20.0, 0.10, 0.12, railCol);
      for (let rx = -9.4; rx <= 9.45; rx += 1.35) F.box(rx, 0.66, rz, 0.12, 0.56, 0.12, wood);
    }
    for (const rx of [-9.8, 9.8]) {
      F.box(rx, 0.92, 0, 0.12, 0.10, 11.0, railCol);
      for (let rz = -4.5; rz <= 4.55; rz += 1.5) F.box(rx, 0.66, rz, 0.12, 0.56, 0.12, wood);
    }
    for (const lx of [-8.8, -3.0, 3.0, 8.8]) for (const lz of [-4.9, 4.9]) {
      F.box(lx, 0.72, lz, 0.48, 0.56, 0.48, '#9e9788');
      F.box(lx, 1.08, lz, 0.32, 0.28, 0.32, '#ffe59c', 1.9);
      F.box(lx, 1.34, lz, 0.68, 0.14, 0.68, '#eef5fa');
    }
    F.light(0, 2.4, 0, 0.65, 0.92, 0.88, 22, true);
    F.collider(10.0, 5.7, 0.25);
    const door = F.pt(0, 1.0, 6.6);
    Scene.enterableBuildings.push({ name, variant: 'grandYubatake', interiorType: 'teahouse', twoStory: false,
      norenHex: '#38d0c4', seed: opts.seed || 8602, cx, cy: surface + 2.0, cz,
      doorX: door[0], doorY: door[1], doorZ: door[2], radius: 8.5 });
  }

  // 8. Ginzan Onsen-Style Multi-Story Wooden Ryokan (銀山温泉風・三〜四層木造旅館)
  function buildGinzanWoodenRyokan(cx, surface, cz, yaw = 0, _season = 3, opts = {}) {
    opts = opts || {};
    const F = makeFrame(cx, surface, cz, yaw);
    const stories = opts.stories || 3;
    const pal = opts.pal || ROOF_PALETTES[0];
    const name = opts.name || '銀山風・木造温泉旅館';
    const wood = '#3b2416';

    F.box(0, 0.32, 0, 9.4, 0.64, 5.8, '#878076');
    for (let f = 0; f < stories; f++) {
      const y0 = 0.64 + f * 2.35;
      const wScale = 1.0 - f * 0.05;
      const hw = 4.3 * wScale, hd = 2.55 * wScale;
      F.box(0, y0 + 1.15, 0, hw * 2, 2.3, hd * 2, '#f5eee0');
      buildShoji(F, 0, y0 + 1.15, hd + 0.03, hw * 1.56, 1.55, 0.14, 0, wood);
      for (let lx = -hw * 0.85; lx <= hw * 0.85; lx += 0.54) {
        F.detail(lx, y0 + 1.15, hd + 0.09, 0.07, 2.15, 0.06, wood);
      }
      if (f === 0) {
        buildNoren(F, 0, y0 + 1.95, hd + 0.36, 2.8, 0.62, opts.noren || '#2b4c80', 4);
        for (const lx of [-2.4, 2.4]) buildPaperLantern(F, lx, y0 + 1.55, hd + 0.42, 0.30, 0.46, '#ffd278', 1.9);
      } else {
        // Projecting wooden balcony & glowing warm gaslight globes
        F.box(0, y0 + 0.06, hd + 0.24, hw * 2 + 0.35, 0.12, 0.44, '#5e3c24');
        F.box(0, y0 + 0.44, hd + 0.42, hw * 2 + 0.38, 0.08, 0.08, '#4a2e1b');
        for (let rx = -hw; rx <= hw + 0.05; rx += 0.45) F.box(rx, y0 + 0.24, hd + 0.42, 0.07, 0.38, 0.07, wood);
        for (const gx of [-hw * 0.65, hw * 0.65]) F.detail(gx, y0 + 0.64, hd + 0.42, 0.24, 0.24, 0.24, '#ffe28c', 2.2);
      }
      F.box(0, y0 + 2.30, 0, hw * 2 + 0.3, 0.14, hd * 2 + 0.3, wood);
    }
    const topY = 0.64 + stories * 2.35;
    const topSc = 1.0 - (stories - 1) * 0.05;
    buildRoof(F, topY, 4.45 * topSc, 2.65 * topSc, 5, pal, 3, { form: 'irimoya', eaveX: 0.72, eaveZ: 0.72, goldCaps: true });

    F.light(0, 3.2, 3.2, 1.0, 0.78, 0.36, 18, true);
    F.collider(4.7, 2.9, 0.25);
    const door = F.pt(0, 1.2, 3.4);
    Scene.enterableBuildings.push({ name, variant: 'ginzanRyokan', interiorType: 'ryokan', twoStory: true,
      norenHex: opts.noren || '#2b4c80', seed: opts.seed || 8603, cx, cy: surface + topY * 0.55, cz,
      doorX: door[0], doorY: door[1], doorZ: door[2], radius: 6.2 });
  }

  function buildHarborFunaya(cx, surface, cz, yaw, season, index, waterY) {
    if (isMainIsland(cx, cz) && H.MasterMainFantasyFunaya && H.MasterMainFantasyFunaya.build) return H.MasterMainFantasyFunaya.build(cx, surface, cz, yaw, season, index, waterY);
    const F = makeFrame(cx, surface, cz, yaw);
    const pal = ROOF_PALETTES[[1, 0, 6, 5][index % 4]];
    const water = waterY - surface;
    for (const x of [-2.13, 2.13]) for (const z of [-1.96, 1.79]) {
      F.box(x, (water + 0.69) / 2 - 0.23, z, 0.30, 0.69 - water + 0.46, 0.31, '#584431');
    }
    F.box(0, 0.34, -0.10, 4.82, 0.31, 4.50, '#8f6241');
    F.box(0, 2.06, -0.35, 4.72, 2.90, 4.10, index % 2 ? '#bc9470' : '#a47a55');
    for (const x of [-2.25, 0.12, 2.25]) F.box(x, 1.70, 1.78, 0.18, 3.07, 0.18, '#493022');
    F.box(-1.02, 1.02, 1.76, 1.78, 1.80, 0.10, '#2d241f');
    buildShoji(F, 1.18, 2.03, 1.79, 1.29, 1.36, 0.13);
    buildSteppedEaveAwning(F, 0, 2.71, 2.06, 4.79, 0.94, pal, season);
    buildRoof(F, 3.67, 2.39, 2.13, 5, pal, season, { form: 'kirizuma', eaveX: 0.60, eaveZ: 0.60, goldCaps: false });
    for (let n = 0; n < 6; n++) F.box(1.54, water + 0.57, 2.31 + n * 0.44, 1.37, 0.15, 0.425, n % 2 ? '#ae8054' : '#bd8e5e');
    for (const z of [2.37, 4.51]) {
      F.box(1.59, water - 0.03, z, 0.20, 1.14, 0.20, '#5f402b');
      F.box(2.17, water + 0.49, z, 0.13, 0.71, 0.13, '#755237');
    }
    const bx = -0.93, bz = 4.05 + (index % 2) * 0.34;
    F.box(bx, water + 0.05, bz, 0.78, 0.17, 1.72, '#98603b');
    for (const side of [-1, 1]) {
      F.box(bx + side * 0.35, water + 0.16, bz, 0.14, 0.25, 1.56, '#bc814d');
      F.box(bx, water + 0.12, bz + 0.87 * side, 0.48, 0.19, 0.24, '#bd8a53');
      F.box(bx, water + 0.19, bz + 0.31 * side, 0.65, 0.08, 0.16, '#dac195');
    }
    const door = F.pt(0, 1.0, -2.60);
    Scene.enterableBuildings.push({ name: '入り江の舟屋 ' + (index + 1), variant: 'harborFunaya', interiorType: 'kominka',
      twoStory: false, norenHex: pal.r1, seed: 9300 + index, cx, cy: surface + 2.47, cz,
      doorX: door[0], doorY: door[1], doorZ: door[2], radius: 4.6 });
  }

  function buildRockBath(cx, surface, cz, rx, rz, season, index) {
    if (isMainIsland(cx, cz) && H.MasterMainOnsenGarden && H.MasterMainOnsenGarden.build) return H.MasterMainOnsenGarden.build(cx, surface, cz, rx, rz, season, index);
    const F = makeFrame(cx, surface, cz, 0);
    const colors = ['#585f5b', '#757c70', '#8c9080', '#a3a18c'];
    const waterY = surface + 0.47;
    for (let iz = -Math.ceil(rz); iz <= rz; iz++) for (let ix = -Math.ceil(rx); ix <= rx; ix++) {
      if (Math.hypot(ix / rx, iz / rz) > 0.94) continue;
      Scene.waterTiles.push({ x: cx + ix, z: cz + iz, y: waterY, size: 1.0, foam: 0, thermal: true });
    }
    const rim = Math.round(rx * 5.1);
    for (let i = 0; i < rim; i++) {
      const a = i / rim * Math.PI * 2;
      const x = Math.cos(a) * rx, z = Math.sin(a) * rz;
      if (z > 0 && Math.abs(x) < 0.66) continue;
      const h = 0.54 + hash3(i, index, 13) * 0.47;
      F.box(x, h / 2, z, 0.97 + (i % 3) * 0.08, h, 0.83, colors[i % colors.length], 0, -a);
      if (i % 3 === 0) F.detail(x + 0.062, h + 0.040, z + 0.021, 0.64, 0.12, 0.48,
        season === 3 ? '#edf3f4' : '#718c54', 0, -a, NO_BOTTOM);
    }
    const fenceZ = -rz - 0.95;
    for (let i = -Math.floor(rx / 0.26); i <= rx / 0.26; i++) {
      F.box(i * 0.26, 0.85, fenceZ, 0.16, 1.53 + (i & 1) * 0.15, 0.15, i % 3 ? '#bc975b' : '#a9844d');
    }
    for (const h of [0.42, 1.22]) F.box(0, h, fenceZ + 0.085, rx * 2 + 0.45, 0.091, 0.10, '#694f30');
    F.box(0, 0.22, rz + 0.69, 1.73, 0.44, 0.58, '#aa8b61');
    F.box(0, 0.40, rz + 0.38, 1.47, 0.22, 0.48, '#b89975');
    for (const side of [-1, 1]) {
      buildWoodCrate(F, side * (rx - 0.82), 0.0, rz + 0.66, 0.39);
      Scene.steamSpots.push({ x: cx + side * rx * 0.44, y: waterY + 0.14, z: cz, rad: 2.2 });
    }
    const entry=[[cx,surface+0.052,cz+rz+1.14],[cx,surface+0.48,cz+rz+0.67],
      [cx,surface+0.55,cz+rz+0.27],[cx,waterY-0.01,cz+rz-0.56]];
    return [{x:cx-rx*0.39,y:waterY-0.18,z:cz+0.74,yaw:0.35,entry},
      {x:cx+rx*0.34,y:waterY-0.18,z:cz+0.57,yaw:-0.35,entry}];
  }

  function buildPlantingPocket(cx, surface, cz, yaw, index, season) {
    const F = makeFrame(cx, surface, cz, yaw);
    const winter = season === 3;
    const accent = winter ? '#b23a4e' : season === 2 ? '#e4a247' : ['#bf7499','#8a74ba','#e4a453'][index % 3];
    for (const [x,z,h] of [[-0.46,0.20,0.35],[0.38,-0.16,0.23],[0.63,0.41,0.27]]) {
      F.detail(x, h * 0.35, z, 0.46, h * 0.7, 0.34, winter ? '#757f79' : '#818573', 0, 0, NO_BOTTOM);
      F.detail(x + 0.025, h * 0.74, z + 0.024, 0.36, 0.12, 0.27, winter ? '#bdcdd2' : '#66894b', 0, 0, NO_BOTTOM);
    }
    for (const [x,z,h] of [[-0.27,-0.32,0.26],[0.27,0.29,0.37],[0.50,-0.41,0.31]]) {
      F.box(x, h * 0.45, z, 0.057, h, 0.059, '#5d854b');
      F.detail(x, h, z, 0.17, 0.105, 0.17, accent, 0, 0, NO_BOTTOM);
    }
  }

  H.Arch = {
    Scene, clearScene, addBox, makeFrame,
    ROOF_PALETTES, WALL_STYLES, NOREN_COLORS, ARCHETYPES,
    createBuildingSpec, buildRoof, buildParametricBuilding,
    buildShoji, buildNoren, buildPaperLantern, buildEngawa, buildSakeBarrel, buildShopSign,
    buildOpenTeahouse, buildGasshoHouse, buildCastleKeep, buildPagoda, buildShrine, buildPavilion,
    buildMarketStall, buildTree, buildBambooGrove,
    buildStoneLantern, buildToriiGate, buildVermilionBridge, buildStoneBridge, buildStoneStairs,
    buildIshigakiWall, buildStreetProp, buildPondGarden,
    bridgeDeckHeight, bridgePitch, addBridgeDeck,
    buildDetailedTree, buildStreetMachiya, buildGrandRyotei, buildGrandSakeBrewery, buildGrandTeahouse, buildGrandRyoteiComplex, buildGrandRyokanCompound, buildGrandBreweryComplex, buildKawadokoTerrace, buildLanternGarland, buildHarborFunaya, buildRockBath, buildPlantingPocket,
    buildTempleRomon, buildTempleBellTower, buildChozuya, buildKabukiPlayhouse, buildSentouBathhouse, buildKimonoShop, buildSamuraiNagayamon, buildStoneLighthouseAndMarket,
    buildWeepingSakura, buildSculptedPine, buildGiantGinkgo, buildGardenCluster, buildNamakoFence, buildBambooFence, buildCoveredCorridorBridge,
    buildRedParasolRest, buildNoboriRow, buildBarrelJarStack, buildHarborProps, buildKousatsubaBoard, buildTeaFieldPatch,
    buildYubatake, buildSnowOnsenRyokan, buildKamakura, buildIcefallAndViewBath, buildYukizuriPine,
    buildGrandOyudono, buildGrandYubatake, buildGinzanWoodenRyokan,
    buildRedBench, buildRoofedWell, buildHandcart, buildHydrangea,
    buildScarecrow, buildJizoStatue, buildLighthouse, buildPotteryKiln, buildBellTower, buildWindmillTower,
    buildSpiritSakuraTree, buildCrystalShrine, buildGiantLotus, buildMoonRingArch,
    buildFestivalYagura, buildObservatoryDome, buildPalaceVilla, buildWindChimeArch,
    buildMorningGloryPot, buildWoodenBench, buildAndonLantern, buildWeepingWillow, buildFurinMachiya,
    buildBlacksmithForge, buildPotteryAtelier, buildSakeBrewery,
    buildTofuWaterWorkshop, buildCarpentryWorkshop, buildWhiteKuraStorehouse,
    buildThreeTierOnsenRyokan, buildSentoBathhouse, buildFootbathPavilion,
    buildKabukiTheater, buildSukiyaTeahouse, buildIzakayaTavern,
    buildShourouBellTower, buildVermilionRomonGate, buildInariHillShrine,
    buildChozuyaPavilion, buildCornerYaguraTurret, buildFireWatchtower,
    buildFunayaBoathouse, buildWatermillMillhouse, buildThatchFarmhouse,
    buildFishermanDryingHut, buildWoodenWindmill, buildThatchedPierHut,
    buildTwinMarketStallPlaza, buildLanternCrossroadPlaza, buildRoofedWellPlaza,
    buildKousatsubaNoticePlaza, buildLotusDrumBridgePlaza, buildRedBenchHandcartPlaza,
    buildDangoWagashiShop, buildSobaNoodleShop, buildGofukuKimonoShop,
    buildLanternUmbrellaShop, buildBookWashiShop, buildTwoStoryLatticeMachiya,
    buildWisteriaTrellis, buildKaresansuiGarden, buildKamakuraIgloo,
    buildDryingRack, buildFoxStatue, buildMoonViewingDeck,
    buildRetroStation, buildLanternArch,
    buildCoastalCliffModule, buildSteppedWaterfallModule, buildSandyBeachModule,
    buildTeaTerraceModule, buildMossyRockMoundModule, buildSnowyIshigakiCascadeModule,
    buildSakuraTreeModule, buildMapleTreeModule, buildBambooClusterModule,
    buildPineTreeModule, buildSnowPineModule, buildCamelliaGardenModule,
    buildIshigakiCornerModule, buildRailStoneStairsModule, buildCanalWoodBridgeModule,
    buildCrossroadPavingModule, buildZenPondSteppingModule, buildToriiApproachModule,
    buildOnsenBathModule, buildSnowKamakuraModule, buildWisteriaArborModule,
    buildKoinoboriModule, buildFishingPierModule, buildLanternFurinGateModule,
    FURIN_GLASS_COLS, FURIN_STRIP_COLS,
  };
})();
