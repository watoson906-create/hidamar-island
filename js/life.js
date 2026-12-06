// Unified Zero-Overlap Living Town Simulation: Staffed Stall Keepers, Artisans, Stochastic Daily Life & Spatial-Hash Separation
(() => {
  'use strict';

  const H = (window.Hidamari = window.Hidamari || {});
  const { clamp, lerp, seededRng, hexToRgb } = H.Math;
  const E = H.Engine;
  const A = H.Arch;
  const { SX,SZ,walkYMap,canStepBetween,canWalkAt,sampleExactGroundY } = E;

  const KIMONO_PALETTE = [
    '#2d4268', '#f0a8b8', '#6d7268', '#966e46', '#8e8478', '#b488cc',
    '#386ea6', '#d9534f', '#529650', '#c89b38', '#2e8e8a', '#744e3a',
  ].map(hexToRgb);

  // 6 Design-Sheet Archetypes (charStyle 0..5) linked to Life AI roles:
  // 0: 紺着物・ちょんまげ / 1: 桜着物・お団子結い / 2: 菅笠・藁蓑・緑風呂敷の旅人
  // 3: 茶法被・紺前掛けの商人 / 4: 白髪白髭・羽織と杖のご隠居 / 5: 藤色着物・日本髪簪・赤い和傘
  const HERO_ROLES = [
    { id: 'fisher',     label: '港の漁師',   shirt: '#2d4268', obi: '#e8edf5', hat: null,      scale: 1.0,  speedMult: 1.02, charStyle: 0 },
    { id: 'baker',      label: '茶屋娘',     shirt: '#f0a8b8', obi: '#c8363c', hat: null,      scale: 0.96, speedMult: 0.98, charStyle: 1 },
    { id: 'traveler',   label: '笠の旅人',   shirt: '#6d7268', obi: '#4e524a', hat: '#dfc07c', scale: 1.0,  speedMult: 0.98, charStyle: 2 },
    { id: 'merchant',   label: '商人',       shirt: '#966e46', obi: '#243d66', hat: null,      scale: 1.0,  speedMult: 1.0,  charStyle: 3 },
    { id: 'elder',      label: 'ご隠居',     shirt: '#8e8478', obi: '#282424', hat: null,      scale: 0.96, speedMult: 0.72, charStyle: 4 },
    { id: 'housewife',  label: '和傘の町娘', shirt: '#b488cc', obi: '#6b427a', hat: null,      scale: 0.96, speedMult: 0.96, charStyle: 5 },
    { id: 'farmer',     label: '農夫・茶師', shirt: '#6d7268', obi: '#4e524a', hat: '#dfc07c', scale: 1.0,  speedMult: 0.96, charStyle: 2 },
    { id: 'builder',    label: '宮大工',     shirt: '#2d4268', obi: '#e8edf5', hat: null,      scale: 1.0,  speedMult: 1.04, charStyle: 0 },
    { id: 'chef',       label: '蕎麦職人',   shirt: '#966e46', obi: '#243d66', hat: null,      scale: 1.0,  speedMult: 1.0,  charStyle: 3 },
    { id: 'miko',       label: '巫女',       shirt: '#faf6ee', obi: '#d93829', hat: null,      scale: 0.96, speedMult: 0.95, charStyle: 1 },
    { id: 'dyer',       label: '藍染め弟子', shirt: '#2d5284', obi: '#e8edf5', hat: null,      scale: 1.0,  speedMult: 1.0,  charStyle: 0 },
    { id: 'child',      label: '町の子ども', shirt: '#48a2d8', obi: '#ff8066', hat: null,      scale: 0.74, speedMult: 1.24, charStyle: 3 },
  ];

  const VILLAGER_NAMES = [
    'タクミ', 'ハナエ', 'ゲンゾウ', 'ミナ', 'ケンジ', 'サクラ', 'レン', 'コハル',
    'ソウタ', 'アオイ', 'ヒナタ', 'モモ', 'カエデ', 'リク', 'ユイ', 'ハヤト',
    'ツムギ', 'ミナト', 'ホノカ', 'ダイキ', 'アカリ', 'スズ', 'コウタ', 'リン',
    'マコト', 'ナナ', 'フウカ', 'ショウ', 'カイ', 'メイ', 'ユウト', 'ハル',
    'イロハ', 'シオン', 'ツバサ', 'コトハ', 'アユム', 'ノゾミ', 'イツキ', 'ヒカリ',
  ];
  const SHOP_KEEPER_NAMES = [
    '辰吉', 'お梅', '源太', 'お春', '清次', 'お菊', '弥助', 'お絹',
    '庄吉', 'お雪', '文蔵', 'お藤', '宗助', 'お松', '喜三郎', 'お鈴',
    '伝兵衛', 'お竹', '新八', 'お鶴', '仁左衛門', 'お蘭', '勘助', 'お琴',
  ];
  const HAIR_COLS = ['#262124', '#3a2a22', '#2c2429', '#463226', '#1f1b1e'].map(hexToRgb);

  const villagers = [];      // Detailed interactive humans (Roamers + Dedicated Shopkeepers/Artisans!)
  const crowdAgents = [];    // Instanced citizens (Seated audience, bathers, farmers, sky strollers, walkers)

  // Road-Priority Weighted Pathfinding Grid Cache (prefers stone roads, stairs & bridges over grass!)
  const walkable = new Uint8Array(SX * SZ);
  const cellCost = new Uint8Array(SX * SZ);
  const floodQueue = new Int32Array(SX * SZ);

  function lerpAngle(cur, target, t) {
    let diff = ((target - cur + Math.PI) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2) - Math.PI;
    return cur + diff * t;
  }

  function rebuildFootpaths() {
    if (!A.Scene.mainDetailed) { walkable.fill(0); return; }
    const { M, getVox, heightMap, bridgeGrid } = E;
    for (let z = 2; z < SZ - 2; z++) {
      for (let x = 2; x < SX - 2; x++) {
        const ci = z * SX + x;
        const ok = canWalkAt(x + 0.5, z + 0.5);
        walkable[ci] = ok ? 1 : 0;
        if (!ok) { cellCost[ci] = 4; continue; }
        if (bridgeGrid[ci]) { cellCost[ci] = 1; continue; }
        const h = heightMap[ci];
        const m = getVox(x, h, z);
        const isRoad = m === M.PATH_L || m === M.PATH_M || m === M.STONE_L || m === M.STONE_D || m === M.WOOD_D || m === M.WOOD_M || m === M.SAND_L;
        cellCost[ci] = isRoad ? 1 : 3;
      }
    }
    // Keep main town connected component clean
    const startPt = H.World.NAV_NODES.drumBridge || [160, 144];
    const startCell = closestWalkableCell(startPt[0], startPt[1], 14);
    if (startCell >= 0) {
      const seen = new Uint8Array(SX * SZ);
      const q = floodQueue;
      let head = 0, tail = 0;
      seen[startCell] = 1;
      q[tail++] = startCell;
      while (head < tail) {
        const c = q[head++];
        const cx0 = (c % SX) + 0.5, cz0 = Math.floor(c / SX) + 0.5;
        for (const step of [1, -1, SX, -SX]) {
          const nb = c + step;
          if (!walkable[nb] || seen[nb]) continue;
          if (!canStepBetween(cx0, cz0, (nb % SX) + 0.5, Math.floor(nb / SX) + 0.5)) continue;
          seen[nb] = 1;
          q[tail++] = nb;
        }
      }
      for (let i = 0; i < walkable.length; i++) if (!seen[i]) walkable[i] = 0;
    }
  }

  function closestWalkableCell(x, z, limit = 12, refY = null, maxDy = 1.6) {
    const cx = Math.floor(x), cz = Math.floor(z);
    let best = -1, bestD = Infinity;
    for (let dz = -limit; dz <= limit; dz++) {
      for (let dx = -limit; dx <= limit; dx++) {
        const a = cx + dx, b = cz + dz;
        if (a < 2 || a >= SX - 2 || b < 2 || b >= SZ - 2) continue;
        const c = b * SX + a;
        if (!walkable[c]) continue;
        if (refY !== null && Math.abs(walkYMap[c] - refY) > maxDy) continue;
        const d = (a + 0.5 - x) ** 2 + (b + 0.5 - z) ** 2;
        if (d < bestD) { bestD = d; best = c; }
      }
    }
    return best;
  }

  function prepareSpotExits() {
    const tag = (arr, allowWaterSpot = false) => {
      for (let i = 0; i < arr.length; i++) {
        const sp = arr[i];
        sp.occupiedBy = null;
        const isBath = allowWaterSpot && (sp.mode === 3 || sp.mode === 4);
        const isNoh = sp.label === '能舞台の桟敷席';
        if (!isBath && E.isWaterAt(sp.x, sp.z)) {
          sp.exitX = sp.x; sp.exitZ = sp.z; sp.exitY = sp.y;
          sp.reachable = false;
          continue;
        }
        // Strictly match elevation so NO seat/farm/bench ever grabs an exit cell at the bottom of a stone retaining wall!
        const maxDy = isNoh ? 2.6 : (isBath ? 1.5 : 1.15);
        const searchX = isNoh ? sp.x + 3.2 : sp.x;
        const c = closestWalkableCell(searchX, sp.z, 9, sp.y, maxDy);
        if (c >= 0) {
          const ex = (c % SX) + 0.5;
          const ez = Math.floor(c / SX) + 0.5;
          const dist = Math.hypot(ex - sp.x, ez - sp.z);
          // Verify smooth step-in/step-out vector stays dry for non-bath spots!
          let stepClear = !E.isWaterAt(ex, ez) && dist <= 7.5;
          if (stepClear && !isBath) {
            for (const u of [0.25, 0.5, 0.75]) {
              if (E.isWaterAt(lerp(ex, sp.x, u), lerp(ez, sp.z, u))) { stepClear = false; break; }
            }
          }
          if (stepClear) {
            sp.exitX = ex;
            sp.exitZ = ez;
            sp.exitY = sampleExactGroundY(ex, ez, sp.y);
            sp.reachable = true;
          } else {
            sp.exitX = sp.x; sp.exitZ = sp.z; sp.exitY = sp.y;
            sp.reachable = false;
          }
        } else {
          sp.exitX = sp.x; sp.exitZ = sp.z; sp.exitY = sp.y;
          sp.reachable = false;
        }
      }
    };
    tag(A.Scene.seatSpots, true);
    tag(A.Scene.harvestSpots, false);
    tag(A.Scene.fishSpots, false);
    for (const station of A.Scene.workStations) tag(station.customers, false);
  }

  // =========================================================================
  // POPULATE LIVING TOWN: ZERO FROZEN STATUES — EVERYONE LIVES & MOVES!
  // =========================================================================
  function populateTown(evoState, worldState, prepared=null) {
    saveLifeProfiles(evoState.seed);
    const main=prepared?.get(0);
    if(main){walkable.set(main.mask);cellCost.set(main.cost);}
    else rebuildFootpaths();
    prepareSpotExits();
    villagers.length = 0;
    crowdAgents.length = 0;

    const rng = seededRng((evoState.seed || 42026) * 31);
    const isWin = worldState.season === 3;
    const pickKimono = (hex) => hex ? hexToRgb(hex) : KIMONO_PALETTE[Math.floor(rng() * KIMONO_PALETTE.length)];

    // 1) SPAWN LIVELY SHOPKEEPERS & ARTISANS AT WORKSTATIONS (Active counter pacing, greeting & brief breaks!)
    for (let wi = 0; wi < A.Scene.workStations.length; wi++) {
      const ws = A.Scene.workStations[wi];
      const name = SHOP_KEEPER_NAMES[wi % SHOP_KEEPER_NAMES.length];
      villagers.push({
        id: villagers.length,
        isKeeper: true,
        station: ws,
        homeX: ws.x, homeY: ws.y, homeZ: ws.z,
        name,
        role: ws.kind,
        roleLabel: ws.role,
        shopLabel: ws.label,
        charStyle: ws.kind === 'teahouse' ? 1 : (ws.kind === 'dye' ? 0 : 3),
        scale: 0.96,
        shirt: hexToRgb(ws.shirt),
        obi: hexToRgb(ws.obi),
        hat: ws.hat === 1 ? hexToRgb('#e2c374') : (ws.hat === 3 ? hexToRgb('#faf7ef') : null),
        hatStyle: ws.hat,
        hair: HAIR_COLS[wi % HAIR_COLS.length],
        skin: hexToRgb(wi % 2 === 0 ? '#f7d8bc' : '#f0cbb0'),
        x: ws.x, y: ws.y, z: ws.z,
        baseYaw: ws.yaw, yaw: ws.yaw,
        state: 'tend',
        speed: 1.4,
        carry: ws.kind === 'dye' ? 'dyePole' : (ws.kind === 'teahouse' ? 'dango' : null),
        baseCarry: ws.kind === 'dye' ? 'dyePole' : (ws.kind === 'teahouse' ? 'dango' : null),
        emote: null, emoteTimer: 0,
        talkTime: 0, socialCooldown: 12 + rng() * 14, friendId: null,
        memories: [`今日も${ws.label}を開店しました`],
        plan: { kind: 'tend', act: `${ws.label}で店番をしている`, reason: 'お客さんに喜んでもらいたい' },
        route: null, targetSpot: null,
        asleepHome: false, inOnsen: false,
      });
    }

    if (A.Scene.mainDetailed) {
      // 2) SPAWN NAMED ROAMING HERO VILLAGERS (Fisherman, Farmers, Merchants, Miko, Kids — ALL dynamic!)
      const navKeys = Object.keys(H.World.NAV_NODES);
      const heroCount = clamp(20 + Math.floor((evoState.level || 1) * 1.4), 20, 40);
      const placedPos = villagers.map(v => [v.x, v.z]);

      const isClear = (x, z, minR = 1.6) => {
        for (let i = 0; i < placedPos.length; i++) {
          if ((placedPos[i][0] - x) ** 2 + (placedPos[i][1] - z) ** 2 < minR * minR) return false;
        }
        return true;
      };

      for (let i = 0; i < heroCount; i++) {
        const role = HERO_ROLES[i % HERO_ROLES.length];
        const startKey = role.id === 'fisher' ? 'marketPier'
                       : role.id === 'farmer' ? 'riceMill'
                       : navKeys[(i * 3 + Math.floor(rng() * navKeys.length)) % navKeys.length];
        const pt = H.World.NAV_NODES[startKey] || [160, 144];
        const baseCell = closestWalkableCell(pt[0], pt[1], 12);
        let sx = baseCell >= 0 ? (baseCell % SX) + 0.5 : 160.5;
        let sz = baseCell >= 0 ? Math.floor(baseCell / SX) + 0.5 : 144.5;
        for (let tries = 0; tries < 20; tries++) {
          const cx = pt[0] + (rng() - 0.5) * 9.0, cz = pt[1] + (rng() - 0.5) * 9.0;
          const cell = closestWalkableCell(cx, cz, 4);
          if (cell >= 0) {
            const rx = (cell % SX) + 0.5, rz = Math.floor(cell / SX) + 0.5;
            if (isClear(rx, rz, 1.8)) { sx = rx; sz = rz; break; }
          }
        }
        if (!isClear(sx, sz, 1.2) || !canWalkAt(sx,sz)) continue;
        placedPos.push([sx, sz]);

        let cs = role.charStyle ?? 0;
        let shirtCol = hexToRgb(role.shirt);
        let obiCol = hexToRgb(role.obi);
        let hairCol = cs === 4 ? hexToRgb('#eae8e3') : HAIR_COLS[i % HAIR_COLS.length];
        let hatCol = role.hat ? hexToRgb(role.hat) : null;
        let hatSt = role.hat ? 1 : 0;
        let defCarry = cs === 5 ? 'wagasa'
                     : (cs === 2 || cs === 4) ? 'staff'
                     : role.id === 'child' ? 'pinwheel'
                     : (role.id === 'miko' && i % 2 === 0) ? 'broom'
                     : null;

        // Distribute all 24 Design Sheet archetypes (0..23) cleanly across matching roles, biased by active island theme!
        const m24 = i % 24;
        if (m24 === 6) {
          cs = 6; shirtCol = hexToRgb('#66b4dc'); obiCol = hexToRgb('#f07484'); hairCol = hexToRgb('#9c643b'); hatCol = null; hatSt = 0; defCarry = 'uchiwa';
        } else if (m24 === 7) {
          cs = 7; shirtCol = hexToRgb('#546b94'); obiCol = hexToRgb('#283652'); hatCol = null; hatSt = 0; defCarry = 'kingyo';
        } else if (m24 === 8) {
          cs = 8; shirtCol = hexToRgb('#d62e2a'); obiCol = hexToRgb('#2a2832'); hatCol = hexToRgb('#ffffff'); hatSt = 4; defCarry = null;
        } else if (m24 === 9) {
          cs = 9; shirtCol = hexToRgb('#d4e4f2'); obiCol = hexToRgb('#6b829e'); hatCol = hexToRgb('#f5f7fa'); hatSt = 5; defCarry = 'oke';
        } else if (m24 === 10) {
          cs = 10; shirtCol = hexToRgb('#3e2a38'); obiCol = hexToRgb('#9c2a44'); hatCol = null; hatSt = 0; defCarry = 'lantern';
        } else if (m24 === 11 || (isWin && i % 4 === 0)) {
          cs = 11; shirtCol = hexToRgb('#264266'); obiCol = hexToRgb('#c82e2a'); hatCol = hexToRgb('#e0c8a8'); hatSt = 6; defCarry = null;
        } else if (m24 === 12 || role.id === 'miko') {
          cs = 12; shirtCol = hexToRgb('#faf6ee'); obiCol = hexToRgb('#e04026'); hatCol = null; hatSt = 0; defCarry = 'broom';
        } else if (m24 === 13) {
          cs = 13; shirtCol = hexToRgb('#faf6ee'); obiCol = hexToRgb('#5e9692'); hatCol = hexToRgb('#222026'); hatSt = 7; defCarry = 'shaku';
        } else if (m24 === 14) {
          cs = 14; shirtCol = hexToRgb('#828488'); obiCol = hexToRgb('#c88e28'); hatCol = null; hatSt = 0; defCarry = 'shakujo';
        } else if (m24 === 15) {
          cs = 15; shirtCol = hexToRgb('#2e3438'); obiCol = hexToRgb('#4e888c'); hatCol = null; hatSt = 0; defCarry = null;
        } else if (m24 === 16) {
          cs = 16; shirtCol = hexToRgb('#f4eff8'); obiCol = hexToRgb('#8c48a4'); hatCol = null; hatSt = 0; defCarry = 'sensu';
        } else if (m24 === 17) {
          cs = 17; shirtCol = hexToRgb('#242c4c'); obiCol = hexToRgb('#1a2038'); hatCol = null; hatSt = 0; defCarry = null;
        } else if (m24 === 18 || (role.id === 'farmer' && i % 2 === 1)) {
          cs = 18; shirtCol = hexToRgb('#3c4b78'); obiCol = hexToRgb('#6b523e'); hatCol = hexToRgb('#dfc07c'); hatSt = 1; defCarry = null;
        } else if (m24 === 19 || (role.id === 'fisher' && i % 2 === 1)) {
          cs = 19; shirtCol = hexToRgb('#2460a2'); obiCol = hexToRgb('#5e7ca0'); hatCol = hexToRgb('#f5f2eb'); hatSt = 3; defCarry = 'hand_rod';
        } else if (m24 === 20 || role.id === 'builder') {
          cs = 20; shirtCol = hexToRgb('#8a7e72'); obiCol = hexToRgb('#363230'); hatCol = hexToRgb('#d8ceb8'); hatSt = 3; defCarry = 'hammer';
        } else if (m24 === 21 || role.id === 'dyer') {
          cs = 21; shirtCol = hexToRgb('#222c4a'); obiCol = hexToRgb('#1f4878'); hatCol = null; hatSt = 0; defCarry = 'brush';
        } else if (m24 === 22 || (role.id === 'baker' && i % 2 === 1)) {
          cs = 22; shirtCol = hexToRgb('#b66864'); obiCol = hexToRgb('#f4efe8'); hatCol = null; hatSt = 0; defCarry = 'dango';
        } else if (m24 === 23 || (role.id === 'merchant' && i % 2 === 1)) {
          cs = 23; shirtCol = hexToRgb('#7a745c'); obiCol = hexToRgb('#4e4638'); hatCol = null; hatSt = 0; defCarry = 'tenbin';
        } else if (role.id === 'child' && i % 2 === 1) {
          cs = 7; shirtCol = hexToRgb('#546b94'); obiCol = hexToRgb('#283652'); hatCol = null; hatSt = 0; defCarry = 'kingyo';
        }
        const hasDog = (i === 4 || i === 11 || i === 16 || i === 23);

        villagers.push({
          id: villagers.length,
          isKeeper: false,
          station: null,
          name: VILLAGER_NAMES[i % VILLAGER_NAMES.length],
          role: role.id,
          roleLabel: role.label,
          charStyle: cs,
          morningDone: false,
          nightOwl: role.id === 'traveler' || role.id === 'merchant' || cs === 10 || (i % 4 === 0),
          scale: role.scale,
          shirt: shirtCol,
          obi: obiCol,
          hat: hatCol,
          hatStyle: hatSt,
          hair: hairCol,
          skin: hexToRgb(i % 2 === 0 ? '#f7d8bc' : '#f0cbb0'),
          x: sx, y: sampleExactGroundY(sx, sz, 6.0), z: sz,
          yaw: rng() * Math.PI * 2,
          speed: (2.95 * (role.speedMult || 1.0)) + rng() * 0.45,
          state: 'move',
          timer: 1.5 + rng() * 3.0,
          carry: defCarry,
          baseCarry: defCarry,
          hasDog,
          hasCat: !hasDog && (i === 1 || i === 7 || i === 25),
          dogX: sx - 0.8, dogZ: sz - 0.8, dogYaw: 0,
          emote: null, emoteTimer: 0,
          talkTime: 0, socialCooldown: 8 + rng() * 14,
          friendId: null,
          memories: [hasDog ? '柴犬と一緒にひだまり島を散歩した' : 'ひだまり島を心地よく散策した'],
          plan: null, route: null, targetSpot: null,
          stepTarget: null, stepNextState: null,
          asleepHome: false, inOnsen: false,
        });
      }

      // Returning residents live around the rebuilt waterfront market.
      const harborLocals = [
        { name: 'スズカ', role: 'traveler', roleLabel: '和傘の散策客', shirt: '#b488cc', obi: '#6b427a', hat: null,      x: 113.8, z: 234.2, charStyle: 5, carry: 'wagasa' },
        { name: 'ハルキ', role: 'traveler', roleLabel: '菅笠の旅人',   shirt: '#6d7268', obi: '#4e524a', hat: '#dfc07c', x: 142.5, z: 231.8, charStyle: 2, carry: 'staff' },
        { name: 'アヤメ', role: 'housewife',roleLabel: 'うちわの夏娘', shirt: '#66b4dc', obi: '#f07484', hat: null,      x: 178.2, z: 232.1, charStyle: 6, carry: 'uchiwa' },
        { name: 'モモカ', role: 'housewife',roleLabel: '浴衣の常連客', shirt: '#b488cc', obi: '#6b427a', hat: null,      x: 120.8, z: 238.4, charStyle: 5, carry: 'wagasa' },
        { name: 'リョウ', role: 'merchant', roleLabel: '朝市の商人', shirt: '#966e46', obi: '#243d66', hat: null,    x: 201.2, z: 236.2, charStyle: 3, carry: null },
        { name: 'ユウナ', role: 'child',    roleLabel: '金魚すくいの子', shirt: '#546b94', obi: '#283652', hat: null,    x: 214.0, z: 237.0, charStyle: 7, carry: 'kingyo' },
      ];
      for (let fi = 0; fi < harborLocals.length; fi++) {
        const fl = harborLocals[fi];
        const cell = closestWalkableCell(fl.x, fl.z, 6);
        if (cell < 0) continue;
        const fx = (cell % SX) + 0.5, fz = Math.floor(cell / SX) + 0.5;
        if (!isClear(fx, fz, 1.0)) continue;
        placedPos.push([fx, fz]);
        villagers.push({
          id: villagers.length,
          isKeeper: false,
          homeX: fx, homeZ: fz,
          morningDone: false,
          nightOwl: fi < 3,
          station: null,
          name: fl.name,
          role: fl.role,
          roleLabel: fl.roleLabel,
          charStyle: fl.charStyle,
          scale: fl.role === 'child' ? 0.78 : 0.98,
          shirt: hexToRgb(fl.shirt),
          obi: hexToRgb(fl.obi),
          hat: fl.hat ? hexToRgb(fl.hat) : null,
          hatStyle: fl.hat ? 1 : 0,
          hair: HAIR_COLS[fi % HAIR_COLS.length],
          skin: hexToRgb('#f7d8bc'),
          x: fx, y: sampleExactGroundY(fx, fz, 6.0), z: fz,
          yaw: rng() * Math.PI * 2,
          speed: (fl.role === 'child' ? 3.55 : 2.65) + rng() * 0.45,
          state: 'move',
          timer: 1.0 + rng() * 2.5,
          carry: fl.carry,
          baseCarry: fl.carry,
          hasDog: fi === 2,
          hasCat: fi === 3,
          dogX: fx - 0.8, dogZ: fz - 0.8, dogYaw: 0,
          emote: null, emoteTimer: 0,
          talkTime: 0, socialCooldown: 6 + rng() * 10,
          friendId: null,
          memories: ['港の朝市で海風を楽しんだ'],
          plan: null, route: null, targetSpot: null,
          stepTarget: null, stepNextState: null,
          asleepHome: false, inOnsen: false,
        });
      }

      // 3) UNIFIED AUTONOMOUS CITIZENS (ZERO STATIC STATUES! Everyone sits, farms, baths, watches Noh, stands up & roams!)
      // 3a) Sky-Bridge & Sky-Observatory Strollers (all moving smoothly across floating islands!)
      for (let pi = 0; pi < A.Scene.skyPaths.length; pi++) {
        const path = A.Scene.skyPaths[pi];
        if (!path || path.length < 2) continue;
        const cnt = 1; // 1 moving stargazer on Tier 3 island + 3 strollers per bridge
        for (let k = 0; k < cnt; k++) {
          crowdAgents.push({
            id: 'sky_' + pi + '_' + k,
            kind: 'sky', pathIdx: pi, u: (k + 0.3) / (cnt + 0.2), dir: k % 2 === 0 ? 1 : -1,
            speed: (pi === 0 ? 0.032 : 0.048) + rng() * 0.022,
            x: path[0][0], y: path[0][1], z: path[0][2], yaw: 0,
            col: pi === 0 ? hexToRgb('#4a85c9') : pickKimono(),
            scale: 0.66 + rng() * 0.08, phase: rng() * 20,
            mode: 0, hat: pi === 0 ? 1 : (rng() < 0.3 ? (isWin ? 2 : 1) : 0), obi: rng(),
            pauseTimer: 0,
          });
        }
      }

      // 3b) Start ~55% of seat/bath spots and ~60% of rice farm spots occupied initially — WITH SHORT TIMERS so they soon stand up & rotate!
      for (let i = 0; i < A.Scene.seatSpots.length; i++) {
        const sp = A.Scene.seatSpots[i];
        if (!sp.reachable || !isClear(sp.x,sp.z,1.1)) continue;
        const isNoh = sp.label === '能舞台の桟敷席';
        const initialOccupy = isNoh ? (rng() < 0.58) : (rng() < 0.65);
        if (!initialOccupy) continue;
        placedPos.push([sp.x,sp.z]);
        const cid = 'c_seat_' + i;
        sp.occupiedBy = cid;
        crowdAgents.push({
          id: cid,
          kind: 'citizen',
          actState: 'spot',
          spotKind: (sp.mode === 3 || sp.mode === 4) ? 'bath' : 'seat',
          spot: sp,
          actTimer: 3.5 + rng() * 12.5, // Stands up within 3.5..16 seconds and walks smoothly into town!

          route: null,
          x: sp.x, y: sp.y, z: sp.z, yaw: sp.yaw || 0,
          speed: 1.85 + rng() * 0.7,
          col: pickKimono(sp.col),
          scale: 0.66 + rng() * 0.09,
          phase: rng() * 20.0,
          mode: sp.mode !== undefined ? sp.mode : 1,
          hat: sp.hat !== undefined ? sp.hat : (isWin && rng() < 0.35 ? 2 : 0),
          baseHat: isWin ? (rng() < 0.4 ? 2 : 0) : (rng() < 0.22 ? 1 : 0),
          obi: rng(),

          pauseTimer: 0,
        });
      }

      for (let i = 0; i < A.Scene.harvestSpots.length; i++) {
        const hp = A.Scene.harvestSpots[i];
        if (!hp.reachable || rng() > 0.65) continue;
        if (!isClear(hp.x,hp.z,1.1)) continue;
        placedPos.push([hp.x,hp.z]);
        const cid = 'c_farm_' + i;
        hp.occupiedBy = cid;
        crowdAgents.push({
          id: cid,
          kind: 'citizen',
          actState: 'spot',
          spotKind: 'farm',
          spot: hp,
          actTimer: 4.0 + rng() * 12.0, // Finishes rice harvest soon & walks off for tea/rest!

          route: null,
          x: hp.x, y: hp.y, z: hp.z, yaw: hp.yaw || 0,
          speed: 1.9 + rng() * 0.6,
          col: pickKimono(i % 2 === 0 ? '#4d7c4a' : '#3d6385'),
          scale: 0.68 + rng() * 0.08,
          phase: rng() * 20.0,
          mode: 2, hat: 1, baseHat: 1, obi: rng(),

          pauseTimer: 0,
        });
      }

      // 3c) Active Town Strollers (spanning entire expanded 320x320 mainland including all Lv.8-15 outer towns!)
      const primeCells = [];
      for (let z = 20; z < SZ - 20; z++) {
        for (let x = 20; x < SX - 20; x++) {
          if (!walkable[z * SX + x]) continue;
          const sy = E.heightMap[z * SX + x];
          const topM = sy >= 5 ? E.getVox(x, sy, z) : 0;
          const wy = walkYMap[z * SX + x];
          if (topM === E.M.PATH_L || topM === E.M.PATH_M || (wy > 5.2 && wy < 5.5)) {
            primeCells.push([x + 0.5, z + 0.5, wy]);
          }
        }
      }

      const walkerTarget = clamp(20 + Math.floor((evoState.level || 1) * 4.8), 20, 102);
      for (let i = 0; i < walkerTarget && primeCells.length > 0; i++) {
        let chosen = null;
        for (let tries = 0; tries < 14; tries++) {
          const cand = primeCells[Math.floor(rng() * primeCells.length)];
          if (isClear(cand[0], cand[1], 2.1)) { chosen = cand; break; }
        }
        if (!chosen) continue;
        placedPos.push([chosen[0], chosen[1]]);
        const isChild = rng() < 0.14;
        const bHat = isWin ? (rng() < 0.45 ? 2 : 0) : (rng() < 0.24 ? 1 : 0);
        crowdAgents.push({
          id: 'c_walk_' + i,
          kind: 'citizen',
          actState: 'walk',
          spotKind: null,
          spot: null,
          actTimer: 0,

          route: null,
          x: chosen[0], y: sampleExactGroundY(chosen[0], chosen[1], chosen[2]), z: chosen[1],
          yaw: rng() * Math.PI * 2,
          speed: (isChild ? 2.45 : 1.85) + rng() * 0.75,
          col: pickKimono(),
          scale: isChild ? (0.50 + rng() * 0.05) : (0.64 + rng() * 0.10),
          phase: rng() * 30.0,
          mode: 0,
          hat: bHat, baseHat: bHat,
          obi: rng(),

          pauseTimer: rng() < 0.15 ? rng() * 1.8 : 0,
        });
      }

      // Seed extra walkers on the two crowded piers and the market promenade.
      const harborCells = [];
      for (let z = 231; z <= 251; z++) {
        for (let x = 103; x <= 217; x++) {
          if (!walkable[z * SX + x]) continue;
          const i = z * SX + x;
          const m = E.getVox(x, E.heightMap[i], z);
          if (E.bridgeGrid[i] || m === E.M.PATH_L || m === E.M.PATH_M) harborCells.push([x + 0.5, z + 0.5, walkYMap[i]]);
        }
      }
      const harborCols = ['#7ad0e8', '#b88ad8', '#f2b8cc', '#4c88cc', '#f0e6d2', '#70c4a8'].map(hexToRgb);
      for (let fi = 0; fi < 8 && harborCells.length > 0; fi++) {
        let chosen = null;
        for (let tries = 0; tries < 18; tries++) {
          const cand = harborCells[Math.floor(rng() * harborCells.length)];
          if (isClear(cand[0], cand[1], 2.0)) { chosen = cand; break; }
        }
        if (!chosen) continue;
        placedPos.push([chosen[0], chosen[1]]);
        const bHat = rng() < 0.65 ? 1 : 0;
        crowdAgents.push({
          id: 'c_harbor_' + fi,
          kind: 'citizen',
          actState: 'walk',
          spotKind: null,
          spot: null,
          actTimer: 0,

          route: null,
          x: chosen[0], y: sampleExactGroundY(chosen[0], chosen[1], chosen[2]), z: chosen[1],
          yaw: rng() * Math.PI * 2,
          speed: 1.75 + rng() * 0.55,
          col: harborCols[fi % harborCols.length],
          scale: 0.64 + rng() * 0.08,
          phase: rng() * 30.0,
          mode: 0,
          hat: bHat, baseHat: bHat,
          obi: rng(),

          pauseTimer: rng() < 0.15 ? rng() * 1.5 : 0,
        });
      }

    }

    // 4) ARCHIPELAGO ISLAND RESIDENTS (10..25 per visible full-detail island, theme-dressed!)
    const THEME_CLOTHES = {
      sake_canal:['#6e81a2','#74849f','#b07b99','#a26c88'],
      firefly_kawadoko:['#a178ac','#6481aa','#b57097','#658e83'],
      kiln_hillside:['#64718d','#596f87','#998795','#a2636b'],
      sakura_canal:  ['#f0a8b8', '#f5c2d0', '#2d4268', '#b488cc', '#e8edf5'],
      maple_onsen:   ['#7ad0e8', '#b88ad8', '#f2b8cc', '#e8d8c0', '#d96b52'],
      tea_terrace:   ['#529650', '#6d7268', '#966e46', '#dfc07c', '#3a6e3e'],
      funaya_port:   ['#2d4268', '#386ea6', '#e8edf5', '#6d7268', '#966e46'],
      snow_gassho:   ['#b83228', '#2d4268', '#6a9ec8', '#9a68a8', '#7c4d3a', '#e8edf5'],
      festival_night:['#d9534f', '#f0a8b8', '#2d4268', '#c89b38', '#b488cc'],
      inari_bamboo:  ['#faf6ee', '#d93829', '#f0a8b8', '#2d4268', '#8e8478'],
      moon_castle:   ['#b488cc', '#e89cb4', '#2d4268', '#c89b38', '#4c5e78', '#d96b6b'],
      wisteria_zen:  ['#b488cc', '#8a68a8', '#e8edf5', '#6d7268', '#2d4268'],
      furin_indigo:  ['#7ad0e8', '#2d5284', '#4c88cc', '#f0e6d2', '#70c4a8'],
      sky_waterfall: ['#faf6ee', '#7ad0e8', '#f0a8b8', '#2d4268', '#d93829'],
      retro_station: ['#966e46', '#2d4268', '#6d7268', '#8e8478', '#d9534f'],
    };
    const N=H.LifeNavigation;
    N.init(walkable,cellCost,prepared);
    for (const isl of A.Scene.archipelagoIslands) {
      const g=N.grids.get(isl.id);
      if (!g?.primary) continue;
      const count=Math.min(35,8+isl.tier*4)+Math.min(4,N.links.get(isl.id)?.length||0);
      const colors=THEME_CLOTHES[isl.themeId]||THEME_CLOTHES.sakura_canal;
      let nodes=[];
      for(let i=0;i<g.mask.length;i++) if(g.components[i]===g.primary&&g.terrain.surface[i]===3) nodes.push(i);
      if(!nodes.length) nodes=Array.from(g.mask.keys()).filter(i=>g.components[i]===g.primary);
      if(!nodes.length) continue;
      for(let i=0;i<count;i++) {
        const [x,y,z]=g.at(nodes[Math.floor(rng()*nodes.length)]);
        crowdAgents.push({
          id:`c_isl_${isl.id}_${i}`, kind:'archipelago', islandId:isl.id, x,y:y+0.045,z,yaw:rng()*6.28,
          speed:2.55+rng()*0.85, col:pickKimono(colors[i%colors.length]), scale:0.64+rng()*0.10,
          phase:rng()*30,mode:0,hat:i%4===0?1:0,obi:rng(),
        });
      }
    }
    if (H.World && H.World.FOCUS_MAIN_ISLAND_ONLY) {
      const maxCrowd = Math.max(0, 170 - villagers.length);
      if (crowdAgents.length > maxCrowd) crowdAgents.length = maxCrowd;
    }

    // 5) MASTER SNOW ONSEN KINGDOM WINTER RESIDENTS (56 strollers across 13 canal, bridge & terrace paths)
    const snowNav = A.Scene.snowVillageNav;
    const snowBlocked=(x,z,y)=>H.SnowVillageMaster.isSnowWalkBlocked(snowNav,x,z,y);
    if (snowNav && Array.isArray(snowNav.walkPaths) && snowNav.walkPaths.length > 0) {
      const snowRoutes = snowNav.walkPaths.map((pts, rIdx) => {
        let smoothPts = pts;
        if (pts.length === 3 && pts[1][1] > pts[0][1] + 0.5) {
          const p0 = pts[0], p1 = pts[1], p2 = pts[2];
          const baseDeckY = p0[1], archH = p1[1] - p0[1];
          smoothPts = [];
          for (let k = 0; k <= 10; k++) {
            const t = k / 10;
            smoothPts.push([
              lerp(p0[0], p2[0], t),
              baseDeckY + Math.sin(t * Math.PI) * archH,
              lerp(p0[2], p2[2], t),
            ]);
          }
        }
        const route = buildWalkingRoute(smoothPts);
        route.idx = rIdx;
        route.snowStair = snowNav.stairs.find(s=>Math.hypot(pts[0][0]-s.x1,pts[0][2]-s.z1)<.001&&Math.hypot(pts.at(-1)[0]-s.x2,pts.at(-1)[2]-s.z2)<.001);
        route.snowBridge = snowNav.bridges.find(b=>pts.length===3&&Math.abs(pts[0][0]-b.x1)<.001&&Math.abs(pts[0][2]-b.z)<.001);
        route.startPt = smoothPts[0];
        route.endPt = smoothPts[smoothPts.length - 1];
        route.isBridge = pts.length === 3 && pts[1][1] > pts[0][1] + 0.5;
        route.startLinks = [];
        route.endLinks = [];
        return route;
      }).filter(r => r.length > 1.0);

      // Connect intersecting route endpoints so walkers turn naturally between promenades, bridges & avenues.
      for (let i = 0; i < snowRoutes.length; i++) {
        for (let j = 0; j < snowRoutes.length; j++) {
          if (i === j) continue;
          const ri = snowRoutes[i], rj = snowRoutes[j];
          const near = (a, b) => Math.hypot(a[0] - b[0], a[2] - b[2]) < 0.001 && Math.abs(a[1] - b[1]) < 0.001;
          if (near(ri.startPt, rj.startPt)) ri.startLinks.push({ idx: j, dir: 1 });
          else if (near(ri.startPt, rj.endPt)) ri.startLinks.push({ idx: j, dir: -1 });
          if (near(ri.endPt, rj.startPt)) ri.endLinks.push({ idx: j, dir: 1 });
          else if (near(ri.endPt, rj.endPt)) ri.endLinks.push({ idx: j, dir: -1 });
        }
      }

      if (snowRoutes.length > 0) {
        const SNOW_RESIDENT_COUNT = 76;
        const snowCols = ['#b83228', '#243c64', '#5c384a', '#2e5d52', '#8f4c34', '#4d6080', '#9a68a8', '#c8843e', '#d6524b', '#3a4a68'].map(hexToRgb);
        const snowRoles = ['traveler', 'merchant', 'elder', 'child'];
        const snowOutfits = [WINTER, WINTER, HAORI, WINTER, HAORI];
        const totalLen = snowRoutes.reduce((acc, r) => acc + r.length, 0);
        const routePick = index => {
          let target=(index+.5)/SNOW_RESIDENT_COUNT*totalLen;
          for(const r of snowRoutes){target-=r.length;if(target<=0)return r;}return snowRoutes.at(-1);
        };

        for (let si = 0; si < SNOW_RESIDENT_COUNT; si++) {
          const sr = seededRng((evoState.seed || 42026) + 9173 + si * 37);
          const route = routePick(si);
          const role = sr() < 0.14 ? 'child' : snowRoles[si % 3];
          const isChild = role === 'child';
          const dir = (si % 2 === 0) ? 1 : -1;
          const dist = clamp(sr() * route.length, 0.2, Math.max(0.3, route.length - 0.2));
          const laneBase = 0.45 + sr() * 0.20;
          const laneOff = route.isBridge ? dir * Math.min(laneBase, 0.85) : dir * laneBase;
          const bHat = sr() < 0.55 ? 3 : 0;
          const agent = {
            id: 'c_snow_' + si,
            kind: 'snow_village',
            isSnowResident: true,
            name: VILLAGER_NAMES[(si * 7 + Math.floor(sr() * VILLAGER_NAMES.length)) % VILLAGER_NAMES.length],
            role,
            charStyle: HERO_ROLES.find(r => r.id === role)?.charStyle ?? (si % 24),
            visualKey: si*96+(si%2?3:0),
            snowUmbrella: si%4===0 || si%7===0,
            random: sr,
            snowNav,
            snowBlocked,
            snowRoutes,
            snowRoute: route,
            snowRouteIdx: route.idx,
            snowDist: dist,
            snowDir: dir,
            laneBase,
            curLaneOff: laneOff,
            x: 0, y: 0, z: 0, yaw: 0, grade: 0,
            speed: (isChild ? 2.10 : 1.48) + sr() * 0.62,
            col: snowCols[si % snowCols.length],
            scale: isChild ? (0.52 + sr() * 0.05) : (0.65 + sr() * 0.09),
            phase: sr() * 30.0,
            mode: WALK,
            snowOutfitMode: snowOutfits[si % snowOutfits.length],
            hat: bHat, baseHat: bHat, hatStyle: bHat,
            obi: sr(),
            pauseTimer: sr() < 0.18 ? (1.6 + sr() * 2.8) : 0,
            nextPause: 4.5 + sr() * 9.5,
            lookYaw: 0,
            gesture: null,
          };
          placeOnWalkingRoute(agent, route, dist, dir, laneOff);
          if (snowBlocked(agent.x, agent.z, agent.y)) {
            agent.curLaneOff = 0;
            placeOnWalkingRoute(agent, route, dist, dir, 0);
          }
          if(snowBlocked(agent.x,agent.z,agent.y)) {
            let found=false;
            for(const candidate of snowRoutes) {
              for(let d=0.25;d<candidate.length;d+=0.5) {
                placeOnWalkingRoute(agent,candidate,d,dir,0);
                if(!snowBlocked(agent.x,agent.z,agent.y)) {
                  agent.snowRoute=candidate;agent.snowRouteIdx=candidate.idx;agent.snowDist=d;agent.curLaneOff=0;
                  found=true;break;
                }
              }
              if(found)break;
            }
            if(!found)continue;
          }
          if (agent.pauseTimer > 0) {
            agent.mode = IDLE;
            agent.gesture = 'watch';
            agent.lookYaw = agent.yaw + ((si % 2 === 0 ? 1 : -1) * Math.PI * 0.5);
            agent.yaw = agent.lookYaw;
          }
          crowdAgents.push(agent);
        }
      }
    }
    for(const [i,seat]of (snowNav?.bathSeats||[]).entries())crowdAgents.push({
      id:'c_snow_bath_'+i,kind:'snow_bather',isSnowResident:true,...seat,mode:SOAK,
      visualKey:300+i*7,role:'traveler',name:VILLAGER_NAMES[i%VILLAGER_NAMES.length],
      col:hexToRgb('#e8c9a5'),scale:.70,phase:i*1.7,speed:0,hat:0,obi:.4
    });
    // 6) GRAND KYOTO SAKURA & BAMBOO ISLAND SPRING-KIMONO RESIDENTS (96 strollers!)
    const kyotoNav = A.Scene.kyotoSakuraNav;
    if (kyotoNav && H.KyotoSakuraIsland && Array.isArray(kyotoNav.walkPaths) && kyotoNav.walkPaths.length > 0) {
      const kyotoBlocked = (x, z, y) => H.KyotoSakuraIsland.isKyotoWalkBlocked(kyotoNav, x, z, y);
      const kyotoRoutes = kyotoNav.walkPaths.map((pts, rIdx) => {
        let smoothPts = pts;
        if (pts.length === 3 && pts[1][1] > pts[0][1] + 0.5) {
          const p0 = pts[0], p1 = pts[1], p2 = pts[2], baseDeckY = p0[1], archH = p1[1] - p0[1];
          smoothPts = [];
          for (let k = 0; k <= 10; k++) {
            const t = k / 10;
            smoothPts.push([lerp(p0[0], p2[0], t), baseDeckY + Math.sin(t * Math.PI) * archH, lerp(p0[2], p2[2], t)]);
          }
        }
        const route = buildWalkingRoute(smoothPts);
        route.idx = rIdx;
        route.startPt = smoothPts[0];
        route.endPt = smoothPts[smoothPts.length - 1];
        route.isBridge = pts.length === 3 && pts[1][1] > pts[0][1] + 0.5;
        route.startLinks = [];
        route.endLinks = [];
        return route;
      }).filter(r => r.length > 1.0);

      for (let i = 0; i < kyotoRoutes.length; i++) {
        for (let j = 0; j < kyotoRoutes.length; j++) {
          if (i === j) continue;
          const ri = kyotoRoutes[i], rj = kyotoRoutes[j];
          const near = (a, b) => Math.hypot(a[0] - b[0], a[2] - b[2]) < 0.05 && Math.abs(a[1] - b[1]) < 0.5;
          if (near(ri.startPt, rj.startPt)) ri.startLinks.push({ idx: j, dir: 1 });
          else if (near(ri.startPt, rj.endPt)) ri.startLinks.push({ idx: j, dir: -1 });
          if (near(ri.endPt, rj.startPt)) ri.endLinks.push({ idx: j, dir: 1 });
          else if (near(ri.endPt, rj.endPt)) ri.endLinks.push({ idx: j, dir: -1 });
        }
      }

      if (kyotoRoutes.length > 0) {
        const KYOTO_RESIDENT_COUNT = 96;
        const springCols = ['#e6789c', '#f2a8be', '#629874', '#8668a8', '#d85858', '#5278a8', '#e8b658', '#d482a2', '#4c8878', '#b84248'].map(hexToRgb);
        const totalLen = kyotoRoutes.reduce((acc, r) => acc + r.length, 0);
        // Guarantee 10 kimono residents climbing the Covered Climbing Gallery & strolling on the open Kiyomizu Stage!
        const stageStartIdx = Number.isFinite(kyotoNav.stagePathStart) ? kyotoNav.stagePathStart
          : ((kyotoNav.stagePaths && kyotoNav.stagePaths.length) ? Math.max(0, kyotoRoutes.length - kyotoNav.stagePaths.length) : -1);
        const stageCount = Number.isFinite(kyotoNav.stagePathCount) ? kyotoNav.stagePathCount : (kyotoNav.stagePaths ? kyotoNav.stagePaths.length : 0);
        const stageRoutePool = (stageStartIdx >= 0 && stageCount > 0) ? kyotoRoutes.slice(stageStartIdx, stageStartIdx + stageCount) : [];
        const STAGE_DEDICATED = stageRoutePool.length >= 6 ? 10 : 0;
        const pickRoute = index => {
          if (index < STAGE_DEDICATED && stageRoutePool.length) {
            // 4 on the Covered Climbing Gallery (indices 0..4) + 6 on the open Stage Promenade (indices 5..end)!
            const galleryPool = stageRoutePool.slice(0, Math.min(5, stageRoutePool.length));
            const highPool = stageRoutePool.slice(Math.min(5, stageRoutePool.length));
            return index < 4 ? galleryPool[index % galleryPool.length] : highPool[(index - 4) % highPool.length];
          }
          let target = (index + 0.5) / KYOTO_RESIDENT_COUNT * totalLen;
          for (const r of kyotoRoutes) { target -= r.length; if (target <= 0) return r; }
          return kyotoRoutes.at(-1);
        };
        for (let ki = 0; ki < KYOTO_RESIDENT_COUNT; ki++) {
          const kr = seededRng((evoState.seed || 42026) + 18311 + ki * 41);
          const route = pickRoute(ki);
          const isChild = kr() < 0.14;
          const dir = (ki % 2 === 0) ? 1 : -1;
          const dist = clamp(kr() * route.length, 0.3, Math.max(0.4, route.length - 0.3));
          const laneBase = 0.50 + kr() * 0.30;
          const laneOff = dir * (route.isBridge ? Math.min(laneBase, 0.85) : laneBase);
          const agent = {
            id: 'c_kyoto_' + ki,
            kind: 'kyoto_sakura',
            isKyotoResident: true,
            name: VILLAGER_NAMES[(ki * 5 + Math.floor(kr() * VILLAGER_NAMES.length)) % VILLAGER_NAMES.length],
            role: isChild ? 'child' : 'traveler',
            charStyle: ki % 24,
            visualKey: 400 + ki * 72,
            snowUmbrella: ki % 5 === 0,
            random: kr,
            snowNav: kyotoNav,
            snowBlocked: kyotoBlocked,
            snowRoutes: kyotoRoutes,
            snowRoute: route,
            snowRouteIdx: route.idx,
            snowDist: dist,
            snowDir: dir,
            laneBase,
            curLaneOff: laneOff,
            x: 0, y: 0, z: 0, yaw: 0, grade: 0,
            speed: (isChild ? 2.15 : 1.55) + kr() * 0.65,
            col: springCols[ki % springCols.length],
            scale: isChild ? (0.54 + kr() * 0.05) : (0.68 + kr() * 0.09),
            phase: kr() * 30.0,
            mode: WALK,
            snowOutfitMode: HAORI,
            hat: 0, baseHat: 0, hatStyle: 0,
            obi: kr(),
            pauseTimer: kr() < 0.16 ? (1.8 + kr() * 2.6) : 0,
            nextPause: 5.0 + kr() * 10.0,
            lookYaw: 0,
            gesture: null,
          };
          placeOnWalkingRoute(agent, route, dist, dir, laneOff);
          if (kyotoBlocked(agent.x, agent.z, agent.y)) {
            agent.curLaneOff = 0;
            placeOnWalkingRoute(agent, route, dist, dir, 0);
          }
          if (kyotoBlocked(agent.x, agent.z, agent.y)) continue;
          if (agent.pauseTimer > 0) {
            agent.mode = IDLE;
            agent.gesture = 'watch';
            agent.lookYaw = agent.yaw + ((ki % 2 === 0 ? 1 : -1) * Math.PI * 0.5);
            agent.yaw = agent.lookYaw;
          }
          crowdAgents.push(agent);
        }
      }
    }

    // 7) THREE-ISLAND GRAND CROSSING NETWORK (Kyoto <-> Togetsukyo Sea Bridge <-> Main Island <-> Vermilion Sea Bridge <-> Snow Onsen Island!)
    {
      const kyotoAgents = crowdAgents.filter(a => a.kind === 'kyoto_sakura' && a.snowRoutes);
      const snowAgents = crowdAgents.filter(a => a.kind === 'snow_village' && a.snowRoutes);
      const kRoutes = kyotoAgents[0]?.snowRoutes || [];
      const sRoutes = snowAgents[0]?.snowRoutes || [];
      if (kRoutes.length > 0 && sRoutes.length > 0) {
        const makeCrossRoute = (pts, isBridge = false, bridgeKind = null) => {
          const r = buildWalkingRoute(pts);
          r.startPt = pts[0];
          r.endPt = pts[pts.length - 1];
          r.isBridge = isBridge;
          r.bridgeKind = bridgeKind;
          r.startLinks = [];
          r.endLinks = [];
          return r;
        };

        // 7a) West landing staircase from Togetsukyo Sea Bridge [24, 10.76, 196] -> [27, 10.76, 196] -> stone stairs down to [39, 6.08, 196]
        const westRampPts = [[24, 10.76, 196], [27, 10.76, 196]];
        for (let k = 1; k <= 12; k++) {
          const u = k / 12;
          westRampPts.push([lerp(27, 39, u), lerp(10.76, 6.08, u), 196]);
        }
        const westRamp = makeCrossRoute(westRampPts, true, 'kyoto_ramp');

        // 7b) Main Island east-west crossing directly from foot of stairs (x=39, z=196) via real A* obstacle-free Main Island roads!
        let mainCrossPts = null;
        const mainGrid = N.grids.get(0);
        if (mainGrid) {
          const nW = N.nearest(mainGrid, 41, 196, 6.08, 14, mainGrid.primary, 2.5);
          const nE = N.nearest(mainGrid, 299, 165, 6.08, 14, mainGrid.primary, 2.5);
          if (nW >= 0 && nE >= 0) {
            const routed = N.pointRoute(mainGrid, nW, nE);
            if (routed && routed.length >= 2) {
              mainCrossPts = [[39, 6.08, 196], ...routed.map(p => [p[0], p[1] + 0.05, p[2]]), [300.5, 6.10, 165]];
            }
          }
        }
        if (!mainCrossPts) {
          const rawWaypoints = [[39, 196], [94, 196], [136, 196], [160, 196], [160, 165], [224, 165], [300.5, 165]];
          mainCrossPts = [];
          for (let i = 1; i < rawWaypoints.length; i++) {
            const [x0, z0] = rawWaypoints[i - 1], [x1, z1] = rawWaypoints[i];
            const steps = Math.max(2, Math.ceil(Math.hypot(x1 - x0, z1 - z0) / 8));
            for (let s = (i === 1 ? 0 : 1); s <= steps; s++) {
              const u = s / steps, px = lerp(x0, x1, u), pz = lerp(z0, z1, u);
              mainCrossPts.push([px, sampleExactGroundY(px, pz, 6.05) + 0.06, pz]);
            }
          }
        }
        const mainCross = makeCrossRoute(mainCrossPts, false, 'main_avenue');

        // 7c) Vermilion Arched Sea Bridge from Main Island east [300.5, 6.10, 165] across to Snow Island west [344, 5.14, 165]
        const snowSeaPts = [];
        for (let k = 0; k <= 16; k++) {
          const u = k / 16;
          snowSeaPts.push([lerp(300.5, 337.5, u), 6.12 + Math.sin(u * Math.PI) * 3.6, 165]);
        }
        for (let k = 1; k <= 5; k++) {
          const u = k / 5;
          snowSeaPts.push([lerp(337.5, 344.0, u), lerp(6.12, 5.14, u), 165]);
        }
        const snowSeaBridge = makeCrossRoute(snowSeaPts, true, 'snow_sea_bridge');

        // Merge Kyoto + Crossing Bridges + Snow into ONE unified 3-island walking network!
        const unifiedRoutes = [...kRoutes, westRamp, mainCross, snowSeaBridge, ...sRoutes];
        for (let i = 0; i < unifiedRoutes.length; i++) {
          unifiedRoutes[i].idx = i;
          unifiedRoutes[i].startLinks = [];
          unifiedRoutes[i].endLinks = [];
        }
        for (let i = 0; i < unifiedRoutes.length; i++) {
          for (let j = 0; j < unifiedRoutes.length; j++) {
            if (i === j) continue;
            const ri = unifiedRoutes[i], rj = unifiedRoutes[j];
            const near = (a, b) => Math.hypot(a[0] - b[0], a[2] - b[2]) < 1.25 && Math.abs(a[1] - b[1]) < 1.1;
            if (near(ri.startPt, rj.startPt)) ri.startLinks.push({ idx: j, dir: 1 });
            else if (near(ri.startPt, rj.endPt)) ri.startLinks.push({ idx: j, dir: -1 });
            if (near(ri.endPt, rj.startPt)) ri.endLinks.push({ idx: j, dir: 1 });
            else if (near(ri.endPt, rj.endPt)) ri.endLinks.push({ idx: j, dir: -1 });
          }
        }
        for (const a of kyotoAgents) { a.snowRoutes = unifiedRoutes; a.snowRouteIdx = a.snowRoute.idx; a.kyotoNavRef = kyotoNav; a.snowNavRef = snowNav; }
        for (const a of snowAgents)  { a.snowRoutes = unifiedRoutes; a.snowRouteIdx = a.snowRoute.idx; a.kyotoNavRef = kyotoNav; a.snowNavRef = snowNav; }

        // Spawn 28 dedicated 3-island Grand Travelers actively crossing the sea bridges & touring all 3 islands!
        const bridgePool = [
          kRoutes.find(r => Math.abs(r.startPt[0] - 24) < 2 || Math.abs(r.endPt[0] - 24) < 2) || westRamp,
          westRamp, mainCross, snowSeaBridge,
        ];
        const travelCols = ['#d95a6f', '#426b96', '#c9883a', '#4d8a74', '#8b5ea8', '#b84238', '#3c5472', '#e09a52'].map(hexToRgb);
        for (let ti = 0; ti < 28; ti++) {
          const tr = seededRng((evoState.seed || 42026) + 55103 + ti * 53);
          const route = bridgePool[ti % bridgePool.length];
          const dir = ti % 2 === 0 ? 1 : -1;
          const dist = clamp(tr() * route.length, 0.3, Math.max(0.4, route.length - 0.3));
          const laneBase = 0.42 + tr() * 0.28;
          const agent = {
            id: 'c_travel_' + ti,
            kind: 'grand_traveler',
            isKyotoResident: ti % 2 === 0,
            isSnowResident: ti % 2 === 1,
            name: VILLAGER_NAMES[(ti * 11 + 3) % VILLAGER_NAMES.length],
            role: 'traveler',
            charStyle: (ti * 3) % 24,
            visualKey: 800 + ti * 64,
            snowUmbrella: ti % 5 === 0,
            random: tr,
            snowNav: snowNav,
            kyotoNavRef: kyotoNav,
            snowNavRef: snowNav,
            snowRoutes: unifiedRoutes,
            snowRoute: route,
            snowRouteIdx: route.idx,
            snowDist: dist,
            snowDir: dir,
            laneBase,
            curLaneOff: dir * Math.min(laneBase, 0.75),
            x: 0, y: 0, z: 0, yaw: 0, grade: 0,
            speed: 1.75 + tr() * 0.65,
            col: travelCols[ti % travelCols.length],
            scale: 0.68 + tr() * 0.08,
            phase: tr() * 30.0,
            mode: WALK,
            snowOutfitMode: ti % 2 === 0 ? HAORI : WINTER,
            hat: ti % 3 === 0 ? 1 : 0, baseHat: ti % 3 === 0 ? 1 : 0, hatStyle: ti % 3 === 0 ? 1 : 0,
            obi: tr(),
            pauseTimer: 0,
            nextPause: 8.0 + tr() * 12.0,
            lookYaw: 0,
            gesture: null,
            emote: null,
            emoteTimer: 0,
            chatPartner: null,
            chatCooldown: 0,
            activityLabel: '海橋を渡って三つの島を旅しています',
          };
          placeOnWalkingRoute(agent, route, dist, dir, agent.curLaneOff);
          crowdAgents.push(agent);
        }
      }
    }
    buildLifeWorld(evoState,worldState);
  }

  function buildWalkingRoute(points) {
    const segments = [];
    let length = 0;
    for (let i = 1; i < points.length; i++) {
      const a = points[i - 1], b = points[i];
      const dx = b[0] - a[0], dz = b[2] - a[2];
      const horizontal = Math.hypot(dx, dz);
      if (horizontal < 0.0001) continue;
      const distance = Math.hypot(horizontal, b[1] - a[1]);
      const deck = a[3];
      const bridgeProgress = deck ? (point) => {
        const bx = deck.x2 - deck.x1, bz = deck.z2 - deck.z1;
        return clamp(((point[0] - deck.x1) * bx + (point[2] - deck.z1) * bz) / (bx * bx + bz * bz), 0, 1);
      } : null;
      segments.push({ a, b, dx: dx / horizontal, dz: dz / horizontal, horizontal,
        start: length, end: length + distance, deck,
        u0: bridgeProgress?.(a), u1: bridgeProgress?.(b) });
      length += distance;
    }
    return { segments, length };
  }

  function placeOnWalkingRoute(agent, route, distance, dir, laneOff) {
    const segments = route.segments;
    let lo = 0, hi = segments.length - 1;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (distance <= segments[mid].end) hi = mid;
      else lo = mid + 1;
    }
    const s = agent.walkSegment = segments[lo];
    const u = clamp((distance - s.start) / (s.end - s.start), 0, 1);
    let dx = s.dx, dz = s.dz, offset = laneOff;
    if (s.deck) offset = clamp(offset, -s.deck.width * 0.5 + 0.32, s.deck.width * 0.5 - 0.32);
    else {
      // Blend the lateral lane direction at corners so a resident does not jump lanes.
      const blend = Math.min(0.45, 0.65 / s.horizontal);
      const neighbor = u < blend ? segments[lo - 1] : u > 1 - blend ? segments[lo + 1] : null;
      if (neighbor) {
        const w = 0.5 * (1 - Math.min(u, 1 - u) / blend);
        dx = lerp(dx, neighbor.dx, w);
        dz = lerp(dz, neighbor.dz, w);
      }
    }
    agent.x = lerp(s.a[0], s.b[0], u) - dz * offset;
    if (s.deck) {
      const t = lerp(s.u0, s.u1, u);
      const clearance = s.a[1] - A.bridgeDeckHeight(s.deck, s.u0);
      agent.y = A.bridgeDeckHeight(s.deck, t) + clearance;
      agent.grade = -Math.tan(A.bridgePitch(s.deck, t, s.horizontal / Math.abs(s.u1 - s.u0)))
        * Math.sign(s.u1 - s.u0) * dir;
    } else {
      agent.y = lerp(s.a[1], s.b[1], u);
      agent.grade = 0;
    }
    agent.z = lerp(s.a[2], s.b[2], u) + dx * offset;
    if(agent.isSnowResident && route.snowStair) {
      const stair=route.snowStair,px=stair.x2-stair.x1,pz=stair.z2-stair.z1;
      const t=clamp(((agent.x-stair.x1)*px+(agent.z-stair.z1)*pz)/(px*px+pz*pz),0,1);
      const row=clamp(Math.floor(t*stair.steps+.62),0,stair.steps);
      agent.y=lerp(stair.y1,stair.y2,row/stair.steps)+.14;
      agent.grade=(stair.y2-stair.y1)/Math.hypot(px,pz)*dir;
    } else if(agent.isSnowResident && route.snowBridge) {
      const b=route.snowBridge,t=clamp((agent.x-b.x1)/(b.x2-b.x1),0,1);
      agent.y=b.deckY+Math.sin(t*Math.PI)*b.archH;
      agent.grade=Math.cos(t*Math.PI)*Math.PI*b.archH/(b.x2-b.x1)*dir;
    }
    agent.yaw = Math.atan2(dx * dir, dz * dir);
  }

  const residents=[], districts=new Map(), profiles=new Map(), routeQueue=[], events=new Map();
  const nearby=new Map();
  const activityHistoryLimit=4;
  let lodTick=0, lodSlotCounter=0;
  let simulationClock=0, profileSeed=null, queueHead=0, nextSpatial=0, thinkingCount=0;
  const needRange=v=>clamp(v,0,100);
  const pointDistance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
  const JOBS={
    farmer:['farm','農家','作物を収穫している','sickle'],
    fisher:['fish','漁師','釣り竿を出して魚を釣っている','rod'],
    builder:['forge','職人','金槌で道具を仕上げている','hammer'],
    miko:['shrine','巫女','境内を掃き清めている','broom'],
    dyer:['craft','染物職人','布を染めている','brush'],
    merchant:['shop','商い人','棚に品物を並べている',null],
    chef:['kitchen','料理人','台所で食事の支度をしている','tray'],
    baker:['kitchen','茶屋の職人','団子を仕込んでいる','dango'],
  };

  function saveLifeProfiles(seed) {
    if(profileSeed!==seed){ profiles.clear();profileSeed=seed;return; }
    for(const a of residents) profiles.set(a.residentKey,{
      energy:a.energy,hunger:a.hunger,social:a.social,work:a.work,mood:a.mood,
      stage:a.lifeStage,memories:a.memories.slice(),area:a.area,x:a.x,y:a.y,z:a.z,
      itinerary:a.plan&&['walk','queued'].includes(a.lifeStage)&&!['talk','event','wake'].includes(a.plan.kind)?{
        kind:a.plan.kind,act:a.plan.act,reason:a.plan.reason,purpose:a.plan.purpose,
        label:a.plan.place.label, key:a.plan.place.key, area:a.plan.place.area,
        x:a.plan.place.x,y:a.plan.place.y,z:a.plan.place.z,
      }:null,
      crossing:a.inTransit?{from:a.area,to:a.inTransit.area,fraction:a.distance/a.inTransit.route.length}:null,
      friendKey:a.friend?.residentKey||a.previousFriend,relationship:a.relationship,
      homeKey:a.home?.key, jobKey:a.job?.key, desireToTravel:a.desireToTravel,
    });
    while(profiles.size>2200) profiles.delete(profiles.keys().next().value);
  }

  function remember(a,text) {
    if(a.memories[0]===text)return;
    a.memories.unshift(text);
    if(a.memories.length>activityHistoryLimit) a.memories.length=activityHistoryLimit;
  }

  function makePlace(g,node,label,pose=null,props={}) {
    const [x,y,z]=g.at(node);
    return {area:g.id,node,x,y:y+0.055,z,label,pose,visitors:new Set(),limit:1,...props};
  }

  function groundPlace(g,x,z,y,label,pose=null,props={},radius=5,maxDy=1.5) {
    const node=H.LifeNavigation.nearest(g,x,z,y,radius,g.primary,maxDy);
    return node>=0?makePlace(g,node,label,pose,props):null;
  }

  function addPlace(d,group,place) {
    if(place) d[group].push(place);
    return place;
  }

  function buildLifePlaces() {
    const N=H.LifeNavigation;
    districts.clear();
    for(const g of N.grids.values()) districts.set(g.id,{
      g,homes:[],meals:[],jobs:[],baths:[],seats:[],shelters:[],views:[],venues:[],
      workers:new Map(),festivalSpots:[],neighbors:N.links.get(g.id)||[],
    });
    const buildingRoles=/鍛冶|forge|大工|carpentry|藍染|工房|社殿|shrine|神社|寺|舟屋|funaya|水車|mill|屋|商店|茶室/i;
    for(const b of A.Scene.enterableBuildings) {
      if(!Number.isFinite(b.doorX)||!Number.isFinite(b.doorZ))continue;
      const g=N.gridFor(b.doorX,b.doorY,b.doorZ);
      const d=districts.get(g.id);
      const dx=b.doorX-b.cx,dz=b.doorZ-b.cz,len=Math.hypot(dx,dz)||1;
      const ux=dx/len,uz=dz/len;
      let door=groundPlace(g,b.doorX+ux*0.85,b.doorZ+uz*0.85,b.doorY-1.15,b.name,null,{},5.4,1.75);
      if(!door && g.id===-1) door=groundPlace(g,b.doorX,b.doorZ,b.doorY-1.15,b.name,null,{},7,2);
      if(!door)continue;
      // Characters line up outside the actual entrance, pass the noren, and only then leave the exterior draw list.
      const dy=door.y, atDoor=[b.doorX,dy,b.doorZ];
      const threshold=[b.doorX-ux*0.42,dy,b.doorZ-uz*0.42];
      const inside=[b.doorX-ux*Math.min(1.45,len*0.45),dy,b.doorZ-uz*Math.min(1.45,len*0.45)];
      if(Math.hypot(atDoor[0]-door.x,atDoor[2]-door.z)>5.6)continue;
      const tag=`${g.id}/${b.name}/${Math.round(b.cx)},${Math.round(b.cz)}`;
      const title=b.name || '町家';
      const kind=`${b.variant} ${b.interiorType} ${title}`;
      const porch=[b.doorX+ux*0.30,dy,b.doorZ+uz*0.30,Math.atan2(-ux,-uz)];
      addPlace(d,'shelters',makePlace(g,door.node,`${title}の軒下`,porch,{limit:3,key:tag+'/eaves'}));
      if(/house|kominka|machiya|gassho|ryokan|funaya|宿|町家|長屋|城下|舟屋|店|問屋/i.test(kind) || g.id===-1) {
        const home=makePlace(g,door.node,title,null,{key:tag,limit:12,assigned:0,door:[atDoor,threshold,inside]});
        d.homes.push(home);
      }
      if(/soba|蕎麦/.test(kind) || /dango|団子|茶屋|teahouse|甘味|菓子|居酒屋|izakaya|茶室/.test(kind)) {
        const food=/soba|蕎麦|居酒屋|izakaya/.test(kind)?'soba':/団子|dango|甘味|菓子/.test(kind)?'dango':'tea';
        const spot=makePlace(g,door.node,title,porch,{food,limit:2,key:tag+'/meal'});
        d.meals.push(spot);
        d.jobs.push(makePlace(g,door.node,`${title}の店先`,porch,{workKind:'kitchen',limit:2,key:tag+'/job'}));
      }
      if(buildingRoles.test(kind)) {
        const workKind=/鍛冶|forge|大工|carpentry/i.test(kind)?'forge':/社殿|shrine|神社|寺/i.test(kind)?'shrine':
          /港|fish|舟屋|funaya/i.test(kind)?'fish':/藍染|工房/i.test(kind)?'craft':/水車|mill/i.test(kind)?'farm':'shop';
        d.jobs.push(makePlace(g,door.node,title,null,{workKind,limit:2,key:tag+'/work'}));
      }
      if(/天守|灯台|五重塔|庭園|茶室|shrine/i.test(kind)) d.views.push(makePlace(g,door.node,`${title}前の広場`,null,{limit:4,look:[b.cx,b.cz]}));
    }
    for(const d of districts.values()) {
      const {g}=d;
      if(!d.homes.length) {
        const structures=d.shelters.filter(s=>!s.label.includes('鳥居'));
        for(const s of structures.slice(0,9)) {
          const b=A.Scene.enterableBuildings.find(b=>s.key===`${g.id}/${b.name}/${Math.round(b.cx)},${Math.round(b.cz)}/eaves`);
          if(!b)continue;
          const [x,y,z]=s.pose;
          d.homes.push(makePlace(g,s.node,b.name,null,{key:s.key+'/rooms',assigned:0,limit:10,
            door:[[x,y,z],[lerp(x,b.cx,0.18),y,lerp(z,b.cz,0.18)],[lerp(x,b.cx,0.42),y,lerp(z,b.cz,0.42)]]}));
        }
      }
      // Each township has several stopping points, including the quay and elevated paths.
      const cx=g.island?.wx ?? (g.id===-1?A.Scene.capitalSky.x:160);
      const cz=g.island?.wz ?? (g.id===-1?A.Scene.capitalSky.z:175);
      for(const [dx,dz] of [[-17,-18],[18,-16],[-14,1],[15,1],[-14,16],[15,16],[0,-18],[0,23]]) {
        const spot=groundPlace(g,cx+dx,cz+dz,null,dz<0?'高台の見晴らし':'通りの見晴らし',null,{limit:3,look:[cx,cz+18]},g.id===-1?16:13);
        if(spot&&!d.views.some(p=>p.node===spot.node))d.views.push(spot);
      }
      if(g.main) for(const [key,[x,z]] of Object.entries(H.World.NAV_NODES)) {
        if(/Bridge|Stair|Plaza|Garden|Pier|Walk|Canal|castle/i.test(key)) {
          const names={drumBridge:'朱の大太鼓橋',canalBridge:'運河の太鼓橋',gorgeBridge:'滝を望む石橋',nohPlaza:'能舞台前の広場',
            castleStep:'天守前の高台',marketPier:'港の桟橋広場',teaGarden:'藤棚の庭園',sakuraWalk:'桜並木'};
          addPlace(d,'views',groundPlace(g,x,z,null,names[key]||'水辺の広場',null,{limit:3,look:[160,z+4]},5));
        }
      }
      for(const bridge of d.neighbors) d.views.push(makePlace(g,bridge.entry,bridge.kind==='canal'?'運河の橋のたもと':'地区を結ぶ並木道',null,{limit:3}));
    }

    for(const station of A.Scene.workStations) {
      const g=N.gridFor(station.x,station.y,station.z),d=districts.get(g.id);
      const tx=station.x-Math.sin(station.yaw)*1.35,tz=station.z-Math.cos(station.yaw)*1.35;
      const workKind=/鍛冶|大工/.test(station.label)?'forge':/染/.test(station.label)?'craft':/茶屋|団子|蕎麦|甘味/.test(station.label)?'kitchen':'shop';
      const work=groundPlace(g,tx,tz,station.y,station.label,[station.x,station.y,station.z,station.yaw],
        {workKind,limit:1,station,key:`ws:${Math.round(station.x*10)}:${Math.round(station.z*10)}`},7,1.55);
      if(work){d.workers.set(station,work);d.jobs.push(work);}
      for(const customer of station.customers||[]) {
        const food=/蕎麦|soba/.test(station.label)?'soba':
          /団子|dango|甘味|焼き|朝市/.test(station.label)||['dango','sweets','produce','fish'].includes(station.stallKind)?'dango':
          station.kind==='teahouse'||station.stallKind==='tea'?'tea':null;
        if(!food)continue;
        const p=groundPlace(g,customer.x,customer.z,customer.y,station.label,[customer.x,customer.y,customer.z,customer.yaw],
          {station,food,limit:1},4.0,1.15);
        if(p){d.meals.push(p);d.shelters.push(p);}
      }
    }
    const recordSpot=(s,group,mode,workKind=null)=>{
      const g=N.gridFor(s.x,s.y,s.z),d=districts.get(g.id);
      const props={mode,workKind,limit:1,approach:s.entry};
      const [x,y,z]=s.entry?.[0]||[s.x,s.y,s.z];
      let p=groundPlace(g,x,z,y,s.label|| (group==='jobs'?'棚田':group==='baths'?'露天風呂':'縁台'),
        [s.x,s.y,s.z,s.yaw||0],props,group==='baths'?6:4.5,group==='baths'?1.6:1.4);
      if(!p&&workKind==='fish'&&g.pier) {
        p=makePlace(g,g.pier.node,s.label,[s.x,s.y,s.z,s.yaw||0],{...props,approach:g.pier.points.slice(1)});
      }
      if(p) {
        d[group].push(p);
        if(/能舞台/.test(p.label))d.venues.push(p);
      }
    };
    for(const s of A.Scene.seatSpots)recordSpot(s,s.mode===3||s.mode===4?'baths':'seats',s.mode||1);
    for(const g of N.grids.values())for(const s of g.island?.bathSpots||[])recordSpot(s,'baths',3);
    for(const s of A.Scene.harvestSpots)recordSpot(s,'jobs',5,'farm');
    for(const s of A.Scene.fishSpots)recordSpot(s,'jobs',5,'fish');

    for(const center of A.Scene.fireworkCenters) {
      const g=N.gridFor(center.x,6,center.z),d=districts.get(g.id);
      for(const [dx,dz] of [[-10,-8],[10,-8],[-11,5],[11,5],[0,-13],[0,14]]) {
        const p=groundPlace(g,center.x+dx,center.z+dz,null,'祭りの広場',null,{limit:3,look:[center.x,center.z]},5);
        if(p&&!d.festivalSpots.some(s=>s.node===p.node))d.festivalSpots.push(p);
      }
    }

    // Garden shrines and small islands supply residents from their own hearths.
    for(const d of districts.values()) {
      if(!d.meals.length) for(const home of d.homes.slice(0,5)) {
        d.meals.push(makePlace(d.g,home.node,`${home.label}の縁先`,null,{food:'tea',limit:3}));
      }
      for(const a of A.Scene.nohActors) {
        if(N.gridFor(a.x,a.y,a.z).id!==d.g.id)continue;
        for(const [dx,dz] of [[0,6],[2.5,5],[-2.5,5],[3.8,6.4],[-3.8,6.4]]) {
          const p=groundPlace(d.g,a.x+dx,a.z+dz,a.y-0.58,'能舞台前',null,{limit:3,look:[a.x,a.z]},2.8,1);
          if(p)d.venues.push(p);
        }
        for(const p of d.venues) p.look=[a.x,a.z];
      }
    }
  }

  function closestPlace(a,places,options={}) {
    let found=null,best=Infinity;
    for(const p of places) {
      if(p===a.failedPlace&&simulationClock<a.failedUntil)continue;
      if(!options.ignoreSlots&&p.visitors.size>=p.limit&&!p.visitors.has(a))continue;
      const dy=p.y-a.y, dist=pointDistance(p,a);
      const rank=dist+Math.abs(dy)*2.4+(options.quality?.(p)||0)+(p===a.previousPlace?4:0)+p.visitors.size*2.3;
      if(dist>(options.radius??Infinity)||rank>=best)continue;
      found=p;best=rank;
    }
    return found;
  }

  function homeFor(a,d,saved) {
    if(saved?.homeKey) {
      const match=d.homes.find(h=>h.key===saved.homeKey);
      if(match){match.assigned++;return match;}
    }
    const p=closestPlace(a,d.homes,{ignoreSlots:true,quality:s=>s.assigned*4.7});
    if(p)p.assigned++;
    return p;
  }

  function workFor(a,d,saved) {
    if(a.isKeeper&&d.workers.has(a.station))return d.workers.get(a.station);
    if(a.role==='child'||a.role==='elder')return null;
    const job=JOBS[a.role]?.[0];
    if(saved?.jobKey){
      const match=d.jobs.find(p=>p.key===saved.jobKey);
      if(match)return match;
    }
    const matching=job?d.jobs.filter(p=>p.workKind===job):[];
    const choices=matching.length?matching:d.jobs;
    const jobSite=closestPlace(a.home||a,choices,{ignoreSlots:true,quality:p=>(p.employees||0)*5+(p.station?8:0)});
    if(jobSite)jobSite.employees=(jobSite.employees||0)+1;
    return jobSite;
  }

  function buildLifeWorld(evo,world) {
    buildLifePlaces();
    residents.length=0;routeQueue.length=0;queueHead=0;events.clear();nextSpatial=0;
    const N=H.LifeNavigation;
    const seed=evo.seed||42026;
    for(const a of [...villagers,...crowdAgents]) {
      if(a.isSnowResident)continue;
      const g=N.gridFor(a.x,a.y,a.z), d=districts.get(g.id);
      let key=a.isKeeper?`shop/${a.role}/${a.x.toFixed(2)}/${a.z.toFixed(2)}`:
        typeof a.id==='number'?`person/${a.name}`:a.id;
      const hash=[...key].reduce((h,c)=>Math.imul(h^c.charCodeAt(0),16777619)>>>0,2166136261);
      const random=seededRng(seed+hash);
      const saved=profiles.get(key);
      a.residentKey=key; a.random=random; a.birthArea=g.id; a.area=g.id;
      a.visualKey=hash%100003;
      a.name ??= VILLAGER_NAMES[(hash>>>3)%VILLAGER_NAMES.length] + (String(a.id).startsWith('c_isl_')?`（${Number(String(a.id).split('_')[2])+1}地区）`:'');
      if(!a.role) {
        const rolePool=g.id===-1?['miko','miko','elder']:
          g.island?.themeId==='funaya_port'?['fisher','merchant','child','fisher','builder','elder']:
          g.island?.themeId==='tea_terrace'?['farmer','farmer','baker','miko','child','elder']:
          ['merchant','baker','farmer','builder','miko','chef','fisher','child','elder','dyer'];
        a.role=a.spotKind==='farm'?'farmer':a.scale<0.60?'child':rolePool[hash%rolePool.length];
        a.roleLabel=JOBS[a.role]?.[1]|| (a.role==='child'?'子ども':'ご隠居');
        a.charStyle=HERO_ROLES.find(r=>r.id===a.role)?.charStyle??hash%24;
      }

      a.householdSide=(hash%3-1)*0.30;
      a.energy=saved?.energy??(53+random()*43);a.hunger=saved?.hunger??(20+random()*64);
      a.social=saved?.social??(22+random()*67);a.work=saved?.work??(25+random()*60);
      a.mood=saved?.mood??(48+random()*44);
      a.personality={outgoing:0.65+random()*0.64, diligence:0.68+random()*0.55, curiosity:random(), sleepBias:(random()-0.5)*2.2};
      a.hasUmbrella=a.baseCarry==='wagasa'||random()<0.57;a.memories=saved?.memories||a.memories||[];
      a.desireToTravel=saved?.desireToTravel??(a.personality.curiosity>0.84?79+random()*14:random()*41);
      a.nextThought=simulationClock+0.16+random()*1.5;
      a.lastThought=simulationClock;a.socialAfter=simulationClock+random()*5;
      a.lifeStage='idle';a.asleepHome=false;a.mode=2;a.pauseTimer=0;a.talkTime=0;a.plan=null;
      a.motionRoute=null;a.route=null;a.inTransit=null;a._culled=false;a.grade=0;
      a.previousFriend=saved?.friendKey;a.relationship=saved?.relationship;
      a.home=homeFor(a,d,saved); a.job=workFor(a,d,saved);
      if(saved?.area!==undefined&&saved.stage!=='sleep'&&!saved.crossing) {
        const last=N.grids.get(saved.area);
        const n=last&&N.nearest(last,saved.x,saved.z,saved.y,2.4,last.primary,1.0);
        if(n>=0) {a.area=last.id;[a.x,a.y,a.z]=last.at(n);a.y+=0.055;}
      }
      const current=N.grids.get(a.area);
      const pos=N.nearest(current,a.x,a.z,a.y,7,current.primary,3.5);
      if(pos>=0&&!a.isKeeper) {[a.x,a.y,a.z]=current.at(pos);a.y+=0.05;}
      else if(pos<0&&a.home) {a.x=a.home.x;a.y=a.home.y;a.z=a.home.z;a.area=a.home.area;}
      if(saved?.stage==='sleep'&&a.home&&(world.timeOfDay>=21||world.timeOfDay<5)) {
        [a.x,a.y,a.z]=a.home.door.at(-1);a.area=a.home.area;a.lifeStage='sleep';a.asleepHome=true;
        a.plan={kind:'home',place:a.home,act:'自宅で眠っている',reason:'夜が明けたら表へ出たい'};
      }
      residents.push(a);
      if(saved?.itinerary&&a.lifeStage!=='sleep'&&resumeJourney(a,saved))continue;
      if(a.isKeeper && a.job && world.timeOfDay>=5 && world.timeOfDay<18 && !a.asleepHome) {
        const initial=a.job;
        if(pointDistance(a,initial)<5) {
          a.plan={kind:'job',place:initial,act:`${initial.label}で店番をしている`,reason:'店を開けてお客さんを迎えたい'};
          initial.visitors.add(a);a.lifeStage='act';a.actionUntil=simulationClock+5+random()*13;
          a.mode=5;a.state='work';
        }
      }
    }
    const byKey=new Map(residents.map(a=>[a.residentKey,a]));
    for(const a of residents) {
      const partner=byKey.get(a.previousFriend);
      if(!a.friend&&partner&&!partner.friend&&partner.birthArea===a.birthArea&&partner!==a) {
        a.friend=partner;partner.friend=a;
      }
    }
    for(const d of districts.values()) {
      const locals=residents.filter(a=>a.birthArea===d.g.id && !a.friend);
      // Give children a stable adult companion first; the remaining residents form neighbourhood friendships.
      locals.sort((a,b)=>Number(b.role==='child')-Number(a.role==='child'));
      for(const a of locals) {
        if(a.friend)continue;
        let friend=null,rank=Infinity;
        for(const b of locals) {
          if(a===b||b.friend||(a.role==='child'&&b.role==='child'))continue;
          const score=pointDistance(a.home||a,b.home||b)+Math.abs(a.y-b.y)*2 + (a.role==='child'&&b.role==='elder'?-0.7:0);
          if(score<rank){rank=score;friend=b;}
        }
        if(!friend)continue;
        a.friend=friend;friend.friend=a;
        const family=a.role==='child'||friend.role==='child';
        a.relationship=friend.relationship=family?'家族':'仲の良い友人';
        if(family&&friend.home) a.home=friend.home;
      }
    }
  }

  function resumeJourney(a,saved) {
    const old=saved.itinerary;
    const d=districts.get(old.area);
    const groups={job:'jobs',meal:'meals',bath:'baths',rest:'seats',shelter:'shelters',view:'views',travel:'views'};
    let p=old.kind==='home'||old.kind==='visitHomeward'?a.home:null;
    if(!p&&d) {
      const pool=old.kind==='travel'?[...d.meals,...d.baths,...d.views]:(d[groups[old.kind]]||[]);
      p=(old.key?pool.find(s=>s.key===old.key):null)||closestPlace(old,pool,{radius:15});
    }
    const cross=saved.crossing;
    if(!cross) return p?beginPlan(a,old.kind,p,old.act,old.reason,{purpose:old.purpose}):false;
    const N=H.LifeNavigation;
    const edge=N.links.get(cross.from)?.find(link=>link.to===cross.to);
    const destination=N.grids.get(cross.to);
    if(!edge||!destination)return false;
    const [x,y,z]=destination.at(edge.arrival);
    if(!p)p=makePlace(destination,edge.arrival,'地区の入口');
    const plan={kind:old.kind,place:p,act:old.act,reason:old.reason,purpose:old.purpose};
    let remaining=makeJourney({area:edge.to,x,y,z},plan);
    if(!remaining) {
      plan.place=makePlace(destination,edge.arrival,'地区の入口');
      plan.kind='view';remaining=[];
    }
    a.area=edge.from;a.plan=plan;plan.place.visitors.add(a);
    a.legs=[{route:buildWalkingRoute(edge.points),area:edge.to,boundary:true,canal:edge.kind==='canal'},...remaining];
    a.legIndex=0;startLeg(a);
    a.distance=clamp(cross.fraction,0,1)*a.route.length;
    placeOnWalkingRoute(a,a.route,a.distance,1,0);
    return true;
  }

  function nightHour(h,a) {
    const delay=a.personality.sleepBias;
    return h>=20.7+delay || h<5.3+delay*0.38;
  }

  function release(a) {
    if(a.plan) a.plan.place.visitors.delete(a);
  }

  function beginPlan(a,kind,place,act,reason,options={}) {
    if(!place || (place.visitors.size>=place.limit&&!place.visitors.has(a)))return false;
    release(a);
    a.plan={kind,place,act,reason,...options};
    place.visitors.add(a);
    a.lifeStage='queued';a.state='idle';a.mode=2;a.gesture=null;a.carry=null;a.talkTime=0;
    a.motionRoute=null;a.route=null;a.legs=null;a.inTransit=null;
    routeQueue.push({a,plan:a.plan});
    return true;
  }

  function queueExit(a) {
    const home=a.home, d=districts.get(home.area), door=home.door;
    const reverse=[...door].reverse();
    reverse.push([home.x,home.y,home.z]);
    a.lifeStage='walk';a.mode=0;a.state='move';a.asleepHome=false;
    a.plan={kind:'wake',place:home,act:'玄関から通りに出ている',reason:'朝の光を浴びて一日を始めたい'};
    a.legs=[{route:buildWalkingRoute(reverse),area:d.g.id}];a.legIndex=0;a.distance=0;a.route=a.legs[0].route;
    a.nextThought=simulationClock+1.1+a.random()*0.8;
    a.energy=Math.max(a.energy,63);
    remember(a,`${home.label}でぐっすり眠った`);
  }

  function makeJourney(a,plan) {
    const N=H.LifeNavigation,p=plan.place;
    const chain=N.crossings(a.area,p.area);
    if(!chain)return null;
    let g=N.grids.get(a.area);
    let start=N.nearest(g,a.x,a.z,a.y,4.5,g.primary,3.0);
    if(a.exitTrail?.area===a.area)start=a.exitTrail.node;
    if(start<0)return null;
    const legs=[];
    const add=(points,area,boundary=false,ground=false,canal=false)=> {
      const route=buildWalkingRoute(points);
      if(route.length>0.001)legs.push({route,area,boundary,ground,canal});
    };
    let first=true;
    const startLocal=target=>{
      const route=N.pointRoute(g,start,target);
      if(!route)return false;
      if(first) {
        const origin=[a.x,a.y,a.z];
        if(a.exitTrail?.area===g.id) add([origin,...a.exitTrail.points],g.id);
        else if(Math.hypot(origin[0]-route[0][0],origin[2]-route[0][2])>0.06) add([origin,route[0]],g.id);
        first=false;
      }
      add(route,g.id,false,g.main);
      return true;
    };
    for(const crossing of chain) {
      if(!startLocal(crossing.entry))return null;
      add(crossing.points,crossing.to,true,false,crossing.kind==='canal');
      g=N.grids.get(crossing.to);start=crossing.arrival;
    }
    if(!startLocal(p.node))return null;
    const ground=g.at(p.node);
    const from=[ground[0],ground[1]+0.05,ground[2]];
    if(plan.kind==='home') add([from,...p.door],p.area);
    else if(p.pose) {
      const target=p.pose.slice(0,3);
      const points=[from,...(p.approach||[]),target];
      add(points,p.area);
    }
    return legs;
  }

  function startLeg(a) {
    const leg=a.legs[a.legIndex];
    a.route=leg.route;a.distance=0;a.dir=1;a.lifeStage='walk';a.mode=0;a.state='move';
    a.inTransit=leg.boundary?leg:null;
    a.onDeck=!!leg.canal;
  }

  function startAction(a) {
    const p=a.plan,site=p.place;
    a.legs=null;a.route=null;a.inTransit=null;a.onDeck=false;a.grade=0;
    a.area=site.area;
    const intended=site.pose||[site.x,site.y,site.z,a.yaw];
    if(p.kind==='home') {
      a.lifeStage='sleep';a.state='sleep';a.mode=2;a.asleepHome=true;a.carry=null;
      a.exitTrail=null;release(a);
      p.act=`${site.label}の部屋で眠っている`;
      p.reason='夜が明けたら、また通りへ出たい';
      remember(a,`${site.label}の玄関から帰宅した`);
      return;
    }
    if(p.kind==='wake') {
      a.lifeStage='idle';a.state='idle';a.mode=2;a.plan=null;a.exitTrail=null;
      return;
    }
    if(p.kind==='travel') {
      const town=districts.get(a.area).g.label;
      a.desireToTravel=0;a.awaySince=simulationClock;
      a.travelAfter=simulationClock+68+a.random()*45;
      remember(a,`大通りを歩いて${town}へ出かけた`);
      if (p.purpose==='meal' || p.purpose==='bath') {
        p.kind=p.purpose;
        p.act=p.kind==='meal'?`${site.label}で町の名物を味わっている`:`${site.label}のお湯で疲れを癒している`;
        p.reason='ひと息ついたら町を歩いてみたい';
      } else {
        p.act=`${town}に着き、通りを見物している`;
        p.reason='この町で初めて見る景色を探したい';
      }
    }
    a.x=intended[0];a.y=intended[1];a.z=intended[2];a.yaw=intended[3]??a.yaw;
    a.lifeStage='act';a.state='idle';a.mode=2;a.previousPlace=site;
    a.exitTrail=site.pose?{area:site.area,node:site.node,points:[...(site.approach||[])].reverse().concat([[site.x,site.y,site.z]])}:null;
    a.actionUntil=simulationClock+(p.duration??(4+a.random()*4));a.running=false;
    if(p.kind==='job') {
      const equipment={farm:'sickle',fish:'rod',forge:'hammer',shrine:'broom',craft:'brush',kitchen:a.role==='baker'?'dango':'tray'};
      a.state='work';a.mode=5;a.carry=equipment[site.workKind]||a.baseCarry||null;a.gesture=site.workKind;
      a.actionUntil=simulationClock+7+a.random()*10;
    } else if(p.kind==='meal') {
      a.mode=site.mode===1?1:5;a.state=site.mode===1?'sit':'work';
      a.carry=site.food;a.gesture='eat';
      if(site.station)site.station.sales=(site.station.sales||0)+1;
    } else if(p.kind==='bath'||p.kind==='rest'||p.kind==='event') {
      a.mode=site.mode||2;a.state=a.mode===2?'idle':'sit';a.carry=null;
      if(p.kind==='event'){a.gesture='watch'; a.mode=site.mode||2;}
    } else if(p.kind==='talk') {
      a.lifeStage='meet';a.state='idle';a.actionUntil=simulationClock+12;
    } else if(p.kind==='shelter') {
      a.actionUntil=simulationClock+4;
      a.rainCover=true;
    }
  }

  function serviceRoutes() {
    const end=routeQueue.length;
    let searches=0;
    const deadline=performance.now()+2.6;
    while(queueHead<end && searches<4) {
      const {a,plan}=routeQueue[queueHead++];
      if(a.plan!==plan||a.lifeStage!=='queued')continue;
      const legs=makeJourney(a,plan);
      searches++;
      if(legs===null) {
        a.failedPlace=plan.place;a.failedUntil=simulationClock+9;
        release(a);a.plan=null;a.lifeStage='idle';
      } else {
        a.exitTrail=null;
        if(legs.length===0)startAction(a);
        else {a.legs=legs;a.legIndex=0;startLeg(a);}
      }
      if(performance.now()>=deadline)break;
    }
    if(queueHead===routeQueue.length){queueHead=0;routeQueue.length=0;}
    else if(queueHead>100){routeQueue.splice(0,queueHead);queueHead=0;}
  }

  function finishAction(a) {
    const p=a.plan;
    if(!p)return;
    if(p.kind==='meal') {
      a.hunger=needRange(a.hunger-38);a.energy=needRange(a.energy+9);a.mood=needRange(a.mood+12);
      a.mealAfter=simulationClock+7;
      remember(a,`${p.place.label}で${{dango:'団子',soba:'蕎麦',tea:'お茶とおやつ'}[p.place.food]||'食事'}を楽しんだ`);
    } else if(p.kind==='job') {
      a.work=needRange(a.work-34);a.energy=needRange(a.energy-6);
      a.mood=needRange(a.mood+5);a.jobAfter=simulationClock+(a.isKeeper?5:16);
      remember(a,`${p.place.label}でひと仕事を終えた`);
    } else if(p.kind==='bath'||p.kind==='rest') {
      a.energy=needRange(a.energy+ (p.kind==='bath'?37:21));a.mood=needRange(a.mood+10);
      a.restAfter=simulationClock+14;
      remember(a,`${p.place.label}でひと息ついた`);
    } else if(p.kind==='event') {
      a.mood=needRange(a.mood+13);a.social=needRange(a.social-15);
      a.eventAfter=simulationClock+10;a.lastEvent=p.event;
      remember(a,p.event==='noh'?'能の舞台を観て拍手を送った':p.event==='festival'?'祭りの広場で屋台を見て回った':'川辺で花火を見上げた');
    } else if(p.kind==='talk'&&a.lifeStage==='act') {
      a.social=needRange(a.social-49);a.mood=needRange(a.mood+12);
      remember(a,`${p.partner.name}と立ち話をして笑った`);
    }
    release(a);a.rainCover=false;
    a.plan=null;a.lifeStage='idle';a.state='idle';a.mode=2;a.gesture=null;
    a.talkTime=0;a.carry=null;
  }

  function updateNeeds(a,elapsed,raining) {
    const action=a.lifeStage==='act'?a.plan?.kind:null;
    const asleep=a.lifeStage==='sleep';
    const moving=a.lifeStage==='walk';
    a.energy=needRange(a.energy+elapsed*(asleep?7.2:action==='bath'?2.40:action==='rest'?1.55:moving?(a.running?-1.05:-0.62):-0.18));
    a.hunger=needRange(a.hunger+elapsed*(asleep?0.24:moving?0.91:0.65));
    a.social=needRange(a.social+elapsed*(action==='talk'?-4.2:asleep?0.15:0.70*a.personality.outgoing));
    a.work=needRange(a.work+elapsed*(action==='job'?-2.8:0.77*a.personality.diligence));
    const ambient=82-a.hunger*0.34-(100-a.energy)*0.25-a.social*0.14-(raining&&!a.hasUmbrella&&!a.rainCover?14:0);
    a.mood=lerp(a.mood,needRange(ambient),clamp(elapsed*0.11,0,0.55));
    a.desireToTravel=needRange(a.desireToTravel+elapsed*(0.31+0.55*a.personality.curiosity));
  }

  function notifyFirework(x,z,aimX=x,aimZ=z) {
    if(!districts.size)return;
    const d=[...districts.values()].find(d=>d.g.id!==-1&&d.g.index(x,z)>=0);
    if(!d)return;
    const key=d.g.id;
    let event=events.get(key);
    if(event&&event.until>simulationClock&&Math.hypot(x-event.x,z-event.z)<17) {
      event.until=simulationClock+12;
      event.aim[0]=aimX;event.aim[1]=aimZ;
      return;
    }
    const venues=[];
    for(let i=0;i<18;i++) {
      const theta=i*2.39996;
      const r=i<8?7.5:14.0;
      const p=groundPlace(d.g,x+Math.cos(theta)*r,z+Math.sin(theta)*r,null,'川辺の花火見物',null,{limit:2},4.8);
      if(p&&!venues.some(v=>v.node===p.node))venues.push(p);
    }
    event={x,z,venues,aim:[aimX,aimZ],until:simulationClock+12};
    events.set(key,event);
  }

  function performingNoh(hour) { return hour>=16.45&&hour<20.3; }

  function canTalk(a,b) {
    return b&&!b.asleepHome&&a.area===b.area&&!a.inTransit&&!b.inTransit&&!a.onDeck&&!b.onDeck&&
      Math.abs(a.y-b.y)<1.0&&pointDistance(a,b)<=5.1&&simulationClock>=a.socialAfter&&simulationClock>=b.socialAfter&&
      ['idle','walk'].includes(a.lifeStage)&&['idle','walk'].includes(b.lifeStage)&&
      !['home','wake','shelter','travel'].includes(a.plan?.kind)&&!['home','wake','shelter','travel'].includes(b.plan?.kind)&&
      Math.min(a.energy,b.energy)>24&&Math.max(a.hunger,b.hunger)<92;
  }

  function invite(a,b,d) {
    let dx=b.x-a.x,dz=b.z-a.z;
    const norm=Math.hypot(dx,dz)||1;
    if(norm===1 && dx===0 && dz===0)dx=1;
    const cx=(a.x+b.x)/2,cz=(a.z+b.z)/2;
    const p=groundPlace(d.g,cx-dx/norm*0.74,cz-dz/norm*0.74,a.y,'立ち話',null,{},2.0,0.65);
    const q=groundPlace(d.g,cx+dx/norm*0.74,cz+dz/norm*0.74,b.y,'立ち話',null,{},2.0,0.65);
    if(!p||!q||p.node===q.node||pointDistance(p,q)>3.4)return false;
    const toward=(me,other,s)=>beginPlan(me,'talk',s,`${other.name}と向き合って立ち話をしている`,
      `${a.relationship||'友人'}の${other.name}に声をかけたい`,{partner:other,duration:6.5});
    if(!toward(a,b,p)||!toward(b,a,q))return false;
    a.socialAfter=b.socialAfter=simulationClock+39;
    return true;
  }

  function decide(a,hour,weather) {
    const dt=simulationClock-a.lastThought;
    a.lastThought=simulationClock;
    const raining=weather==='rain';
    updateNeeds(a,dt,raining);
    const night=nightHour(hour,a);
    if(a.lifeStage==='sleep') {
      if(!night&&hour<17.5)queueExit(a);
      return;
    }
    if(a.onDeck||a.inTransit||a.plan?.kind==='wake'||a.lifeStage==='meet')return;
    const d=districts.get(a.area);
    if(!d)return;
    const current=a.plan?.kind;
    if(current==='home'||(current==='shelter'&&raining))return;
    const isActive=a.lifeStage!=='idle';
    const needHome=night&&a.home&&(a.energy<76||hour>=22.3||hour<4.6);
    const needShelter=raining&&!a.hasUmbrella&&!a.rainCover&&!(a.isKeeper&&a.lifeStage==='act'&&current==='job');
    if(needHome){
      beginPlan(a,'home',a.home,'自宅の玄関へ帰っている',a.energy<38?'歩き疲れたので家で眠りたい':'夜になったので家へ帰って休みたい');
      return;
    }
    if(needShelter) {
      const site=closestPlace(a,d.shelters,{radius:28})||(a.home?.area===a.area?a.home:null);
      if(site){
        beginPlan(a,'shelter',site,`${site.label}で雨宿りしている`,'傘がないので、近くの屋根へ駆け込みたい');
        return;
      }
    }
    if(!night&&!raining&&a.social>36&&canTalk(a,a.friend)&&
       (a.random()<0.50*a.personality.outgoing || a.social>72) && invite(a,a.friend,d))return;
    if(isActive) return;

    const morning=hour>=5.1&&hour<15.4;
    const dusk=hour>=15.0&&hour<20.9;
    const chooser=a.random;
    let best=null,bestScore=-Infinity;
    const offer=(score,kind,place,act,reason,opts={})=>{
      if(!place||place.visitors.size>=place.limit||place===a.failedPlace&&simulationClock<a.failedUntil)return;
      if(place.area===a.area) score-=Math.min(pointDistance(a,place)*0.43,31)+Math.min(Math.abs(a.y-place.y)*0.85,12);
      score+=chooser()*6;
      if(score>bestScore){bestScore=score;best={kind,place,act,reason,opts};}
    };
    const meal=closestPlace(a,d.meals,{quality:p=>p.station&&(hour<5.25||hour>20.2)?22:0});
    if(meal && simulationClock>=(a.mealAfter||0)) {
      const food={dango:'団子',soba:'蕎麦',tea:'お茶とおやつ'}[meal.food];
      offer(a.hunger+12,'meal',meal,`${meal.label}の店先で${food}を味わっている`,
        a.hunger>68?`お腹が空いたので${food}を食べたい`:`ひと仕事終えて、${food}でひと息つきたい`,{duration:6.2});
    }
    if(a.job&&morning&&simulationClock>=(a.jobAfter||0)) {
      const phrase=a.isKeeper?'店を開けて、お客さんを迎えている':Object.values(JOBS).find(j=>j[0]===a.job.workKind)?.[2]||'仕事をしている';
      offer(a.work*0.61+34+(a.isKeeper?25:0),'job',a.job,`${a.job.label}で${phrase}`,'朝のうちに自分の仕事を進めたい');
    }
    if(!raining&&simulationClock>=(a.restAfter||0)) {
      const bath=closestPlace(a,d.baths),seat=closestPlace(a,d.seats);
      offer((100-a.energy)*0.89+(dusk?22:3),'bath',bath,'湯につかって肩の力を抜いている','歩き疲れたので、お湯で体を休めたい',{duration:8.4});
      offer((100-a.energy)*0.72+11,'rest',seat,'縁台に腰掛けて、ひと息ついている','少し座って足を休めたい',{duration:6.6});
    }
    if(!raining&&hour<22.3&&simulationClock>=(a.eventAfter||0)){
      const fire=events.get(a.area);
      if(fire?.until>simulationClock&&Math.hypot(a.x-fire.x,a.z-fire.z)<30) {
        offer(62+21*a.personality.curiosity,'event',closestPlace(a,fire.venues,{radius:14}),
          '川辺で花火を見上げて拍手している','花火の音がしたので、水辺へ見に行きたい',{event:'firework',look:fire.aim,duration:7.4});
      }
      if(hour>=15.0&&hour<20.4&&d.festivalSpots.length) {
        offer(56+22*a.personality.curiosity,'event',closestPlace(a,d.festivalSpots,{radius:30}),
          '祭りの広場で屋台や提灯を眺めている','近くで祭りが始まったので、広場へ見に行きたい',{event:'festival',duration:7.6});
      }
      if(hour>=14.4&&hour<19.7&&d.venues.length) {
        offer(60+24*a.personality.curiosity,'event',closestPlace(a,d.venues,{radius:34}),
          performingNoh(hour)?'舞台を見つめ、演目の合間に拍手している':'桟敷で開演を待っている',
          '能の上演を見たいので、舞台の近くへ行きたい',{event:'noh',duration:8.2});
      }
    }
    if(a.area!==a.home?.area&&a.home&&!night&&simulationClock-(a.awaySince||0)>47) {
      offer(59+Math.min(31,simulationClock-(a.awaySince||0)-47),'visitHomeward',a.home,
        '自分の町へ戻っている','旅先をひと回りしたので、自分の町に戻りたい',{duration:1.2});
    }
    if(d.neighbors.length&&!raining&&!night&&hour<18.5&&a.energy>35&&a.hunger<84&&a.role!=='child'&&
       simulationClock>=(a.travelAfter||0)&&a.desireToTravel>35) {
      for (const edge of d.neighbors) {
        const next=districts.get(edge.to);
        if (!next) continue;
        const [x,y,z]=next.g.at(edge.arrival);
        const purpose=a.hunger>46&&next.meals.length?'meal':
          a.energy<68&&next.baths.length?'bath':'sight';
        const pool=purpose==='meal'?next.meals:purpose==='bath'?next.baths:next.views;
        const place=closestPlace({x,y,z},pool,{radius:84});
        if (!place) continue;
        const reason=purpose==='meal'?`${place.label}で名物を味わいたい`:
          purpose==='bath'?`${place.label}のお湯でひと休みしたい`:`${next.g.label}の町並みを見てみたい`;
        const score=a.desireToTravel*0.70+18+a.personality.curiosity*16+chooser()*9-(a.isKeeper?25:0);
        offer(score+(purpose==='sight'?0:9)-pointDistance({x,y,z},place)*0.12,
          'travel',place,`${edge.kind==='canal'?'運河の橋':'並木道'}を通って${next.g.label}へ向かっている`,reason,
          {purpose,duration:purpose==='sight'?4:8});
      }
    }
    const f=a.friend;
    let view=null;
    if(!night&&!raining&&f&&a.area===f.area&&pointDistance(a,f)<7.2&&f.plan?.kind==='view'&&a.social>25) {
      const partnerPlace=f.plan.place;
      const node=H.LifeNavigation.nearest(d.g,partnerPlace.x+a.householdSide+1.15,partnerPlace.z+0.75,partnerPlace.y,3.2,d.g.primary,0.7);
      if(node>=0&&node!==partnerPlace.node){
        view=makePlace(d.g,node,partnerPlace.label,null,{look:partnerPlace.look});
        offer(58+a.social*0.33,'view',view,`${f.name}と並んで景色を眺めている`,
          `${f.name}と一緒に${view.label}へ歩いて行きたい`,{partner:f,duration:6});
      }
    }
    if(d.views.length){
      const pool=d.views;
      const i=Math.floor(chooser()*pool.length);
      const candidates=[pool[i],pool[(i+1)%pool.length],pool[(i+3)%pool.length]].filter(p=>p!==a.previousPlace);
      view=closestPlace(a,candidates,{quality:p=>p===a.previousPlace?16:0})||closestPlace(a,pool);
      offer(32+(dusk?15:0),'view',view,dusk?'立ち止まって夕日を眺めている':'通りの景色を眺めている',
        dusk?'日が暮れる前に、橋や高台から夕日を見たい':'少し歩いて、仕事場とは違う景色を見たい',{duration:5.8});
    }
    if(best)beginPlan(a,best.kind,best.place,best.act,best.reason,best.opts);
  }

  function updateMovement(a,dt,weather) {
    const leg=a.legs[a.legIndex],p=a.plan;
    const rain=weather==='rain';
    const underRain=rain&&!a.hasUmbrella;
    a.running=underRain&&(p.kind==='shelter'||p.kind==='home'||!a.onDeck)&&!a.inTransit;
    let speed=a.speed*(rain?(a.hasUmbrella?0.78:a.running?1.43:1):1);
    if(p.kind==='talk')speed*=1.24;
    else if(p.kind==='home'&&a.energy<42)speed*=1.12;
    if(p.partner&&p.kind==='view'&&pointDistance(a,p.partner)<5) speed=Math.min(speed,p.partner.speed+0.18);
    const distance=Math.min(leg.route.length,a.distance+dt*speed);
    const yaw=a.yaw;
    // A consistent left-hand lane on decks; dry streets stay on the validated cell centres.
    const edgeFade=clamp(Math.min(distance,leg.route.length-distance),0,1);
    a.laneShift=lerp(a.laneShift||0,a.separationGoal||0,1-Math.exp(-dt*8));
    const lane=leg.canal ? -0.35*edgeFade : leg.ground ? a.laneShift*edgeFade : 0;
    placeOnWalkingRoute(a,leg.route,distance,1,lane);
    const seg=a.walkSegment;
    a.onDeck=!!(seg?.deck||leg.canal);
    a.yaw=lerpAngle(yaw,a.yaw,1-Math.exp(-dt*(a.running?14:9)));
    if(leg.ground) {
      a.y=sampleExactGroundY(a.x,a.z,a.y)+0.046;
      a.onDeck=!!E.bridgeGrid[Math.floor(a.z)*SX+Math.floor(a.x)];
      if(a.onDeck) {
        const dx=Math.sin(a.yaw)*0.25,dz=Math.cos(a.yaw)*0.25;
        const up=sampleExactGroundY(a.x+dx,a.z+dz,a.y),down=sampleExactGroundY(a.x-dx,a.z-dz,a.y);
        a.grade=clamp((up-down)*2,-0.65,0.65);
      }
    }
    a.distance=distance;
    if(distance>=leg.route.length-0.00001){
      a.area=leg.area;
      a.legIndex++;
      if(a.legIndex<a.legs.length)startLeg(a);
      else startAction(a);
    }
  }

  function updateActions(a,dt,hour,weather) {
    const p=a.plan;
    if(!p)return;
    if(a.lifeStage==='meet') {
      const b=p.partner;
      if(!b||b.plan?.partner!==a||b.asleepHome||simulationClock>a.actionUntil){finishAction(a);return;}
      if(b.lifeStage==='meet')for(const me of [a,b]) {
        me.lifeStage='act';me.state='talk';me.gesture='chat';me.mode=5;me.talkTime=6.5;
        me.actionUntil=simulationClock+6.5;
        me.emote='chat';me.emoteTimer=4;
      }
      return;
    }
    if(p.kind==='shelter'&&weather==='rain'){
      a.actionUntil=simulationClock+2.5;
      return;
    }
    const aim=p.look||p.place.look||(p.partner?[p.partner.x,p.partner.z]:null);
    if(aim) a.yaw=lerpAngle(a.yaw,Math.atan2(aim[0]-a.x,aim[1]-a.z),1-Math.exp(-dt*8));
    if(p.kind==='event') {
      const show=p.event!=='noh'||performingNoh(hour);
      a.gesture=show&&p.event!=='festival'?'clap':'watch';
      if(p.event==='noh')p.act=show?'舞台を見つめ、演目の合間に拍手している':'桟敷で開演を待っている';
      if(!show&&hour<16.45&&weather!=='rain')a.actionUntil=Math.max(a.actionUntil,simulationClock+1.4);
    }
    if(a.talkTime>0)a.talkTime=Math.max(0,a.talkTime-dt);
    if(simulationClock>=a.actionUntil)finishAction(a);
  }

  function updateDog(a,dt) {
    if(!a.hasDog)return;
    const dx=Math.sin(a.yaw),dz=Math.cos(a.yaw);
    let x=a.x-dx*0.82+dz*0.60,z=a.z-dz*0.82-dx*0.60;
    if(a.area!==0||!canWalkAt(x,z)){x=a.x-dx*0.65;z=a.z-dz*0.65;}
    const k=1-Math.exp(-dt*5);
    a.dogYaw=lerpAngle(a.dogYaw,a.yaw,k);
    a.dogX=lerp(a.dogX,x,k);a.dogZ=lerp(a.dogZ,z,k);
  }

  function separateWalkers() {
    nearby.clear();
    for(const a of residents){
      a.separationGoal=0;
      if(a.asleepHome||a.inTransit||a.onDeck)continue;
      const key=`${a.area}:${Math.floor(a.x/2)}:${Math.floor(a.z/2)}`;
      if(!nearby.has(key))nearby.set(key,[]);
      nearby.get(key).push(a);
    }
    for(const group of nearby.values()) for(let i=1;i<group.length;i++) {
      const a=group[i];
      if(a.lifeStage!=='walk')continue;
      const g=H.LifeNavigation.grids.get(a.area);
      for(let k=0;k<i;k++){
        const b=group[k],dx=a.x-b.x,dz=a.z-b.z,dist=Math.hypot(dx,dz);
        if(dist>=0.62||Math.abs(a.y-b.y)>0.65)continue;
        const s=(a.visualKey%2?1:-1)*Math.min(0.145,0.62-dist);
        const x=a.x+Math.cos(a.yaw)*s,z=a.z-Math.sin(a.yaw)*s;
        const cell=g.index(x,z),current=g.index(a.x,a.z);
        if(cell===current&&cell>=0&&g.mask[cell]) a.separationGoal=s;
      }
    }
  }

  function updateLife(dt,_time,hour,weather) {
    simulationClock+=dt;
    thinkingCount=0;
    lodTick=(lodTick+1)&0x3fffffff;
    for(let i=0;i<residents.length;i++){
      const a=residents[i];
      // Residents that are off-screen or only a few pixels tall (flag set by drawResidents) run
      // path-thinking / movement / collision once every 4th frame with the accumulated dt.
      let step=dt;
      if(a.lodFar && !a.asleepHome){
        a.lodAcc=(a.lodAcc||0)+dt;
        if(a.lodSlot===undefined)a.lodSlot=lodSlotCounter++;
        if(((lodTick+a.lodSlot)&3)!==0)continue;
        step=Math.min(a.lodAcc,0.2);a.lodAcc=0;
      } else a.lodAcc=0;
      const slow=a.lodFar&&!a.asleepHome;
      let pose=a.renderStep;
      if(slow) {
        if(!pose)pose=a.renderStep={};
        pose.x=a.x;pose.y=a.y;pose.z=a.z;
        pose.start=simulationClock;pose.span=step;
      } else if(pose) a.renderStep=null;
      if(a.emoteTimer>0){a.emoteTimer-=step;if(a.emoteTimer<=0)a.emote=null;}
      if(simulationClock>=a.nextThought) {
        a.nextThought=simulationClock+1.10+a.random()*0.76;
        decide(a,hour,weather);thinkingCount++;
      }
      if(a.lifeStage==='walk')updateMovement(a,step,weather);
      else if(a.lifeStage==='act'||a.lifeStage==='meet')updateActions(a,step,hour,weather);
      if(!a.asleepHome)updateDog(a,step);
    }
    serviceRoutes();
    if(simulationClock>=nextSpatial){
      nextSpatial=simulationClock+0.17;
      separateWalkers();
    }
    // Update unified 3-island residents & grand travelers with purposeful living AI (praying, chatting, sightseeing, snacking, crossing bridges!)
    const socialWalkers = [];
    for(let i=0;i<crowdAgents.length;i++){
      const a=crowdAgents[i];
      if((a.kind!=='snow_village'&&a.kind!=='kyoto_sakura'&&a.kind!=='grand_traveler')||!a.snowRoute)continue;
      const stepDt=clamp(dt,0,0.1);
      if(a.emoteTimer>0){ a.emoteTimer-=stepDt; if(a.emoteTimer<=0) a.emote=null; }
      if(a.chatCooldown>0) a.chatCooldown-=stepDt;

      if(a.pauseTimer>0){
        a.pauseTimer-=stepDt;
        a.mode=IDLE;
        if(a.chatPartner && a.chatPartner.pauseTimer>0){
          a.lookYaw=Math.atan2(a.chatPartner.x-a.x, a.chatPartner.z-a.z);
          a.gesture='chat';
        }
        a.yaw=lerpAngle(a.yaw,a.lookYaw,1-Math.exp(-stepDt*6.5));
        if(a.pauseTimer<=0){
          a.mode=WALK;
          a.gesture=null;
          a.chatPartner=null;
          a.nextPause=6.5+(a.random?a.random():Math.random())*11.5;
          a.activityLabel=null;
        }
        continue;
      }

      const rnd=a.random?a.random():Math.random();
      a.nextPause-=stepDt;
      if(a.nextPause<=0&&a.snowDist>2.5&&a.snowDist<a.snowRoute.length-2.5){
        // Choose a context-aware purposeful action based on where the resident is!
        const onKyoto = a.x < -30;
        const onSnow = a.x > 342;
        const onSeaBridge = a.snowRoute.isBridge || (a.x >= -108 && a.x <= 24) || (a.x >= 300 && a.x <= 342);
        const nearTemple = (onKyoto && a.z < 110) || (onSnow && a.z < 115);
        const nearMarket = (onKyoto && a.z >= 110 && a.z < 245) || (onSnow && a.z >= 145) || (!onKyoto && !onSnow);
        if(onSeaBridge && rnd < 0.55) {
          a.pauseTimer=2.4+rnd*2.8;
          a.mode=IDLE; a.gesture='watch';
          a.lookYaw=a.yaw+(rnd<0.5?-1:1)*Math.PI*0.5;
          a.activityLabel='海橋の上から海と空の生き物を眺めています';
          continue;
        } else if(nearTemple && rnd < 0.65) {
          a.pauseTimer=3.0+rnd*2.8;
          a.mode=IDLE; a.gesture='clap'; a.emote='pray'; a.emoteTimer=2.8;
          a.lookYaw=Math.PI; // Face north toward Kiyomizu / Kinkaku / Aburaya!
          a.activityLabel=onKyoto?'古都の寺社に向かって手を合わせてお参りしています':'雪見の巨大湯屋を見上げて旅の安全を祈っています';
          continue;
        } else if(nearMarket && rnd < 0.50) {
          a.pauseTimer=2.8+rnd*3.2;
          a.mode=IDLE; a.gesture='eat'; a.emote='heart'; a.emoteTimer=2.2;
          a.lookYaw=a.yaw+(rnd<0.5?-1:1)*Math.PI*0.5;
          a.activityLabel=onKyoto?'町家の軒先で和菓子とお茶を楽しんでいます':onSnow?'湯けむりの温泉街でひと休みしています':'本島の通りを眺めながら食べ歩きしています';
          continue;
        } else {
          a.pauseTimer=2.2+rnd*2.8;
          a.mode=IDLE; a.gesture='watch';
          a.lookYaw=a.yaw+((rnd<0.5?-1:1)*Math.PI*0.5);
          a.activityLabel='立ち止まって美しい街並みを眺めています';
          continue;
        }
      }

      a.mode=WALK;
      a.gesture=null;
      const oldSnow={route:a.snowRoute,idx:a.snowRouteIdx,dist:a.snowDist,dir:a.snowDir,lane:a.curLaneOff};
      let dist=a.snowDist+stepDt*a.speed*a.snowDir;
      if(dist>=a.snowRoute.length){
        const links=a.snowRoute.endLinks;
        // Prefer crossing onward through connected routes/bridges (88% continuation!)
        if(links&&links.length&&(a.snowRoute.isBridge||rnd<0.88)){
          const pick=links[Math.floor(rnd*links.length*0.999)];
          a.snowRoute=a.snowRoutes[pick.idx];
          a.snowRouteIdx=pick.idx;
          a.snowDir=pick.dir;
          dist=pick.dir>0?0.05:a.snowRoute.length-0.05;
        } else {
          a.snowDir=-1;
          dist=a.snowRoute.length-0.05;
        }
      } else if(dist<=0){
        const links=a.snowRoute.startLinks;
        if(links&&links.length&&(a.snowRoute.isBridge||rnd<0.88)){
          const pick=links[Math.floor(rnd*links.length*0.999)];
          a.snowRoute=a.snowRoutes[pick.idx];
          a.snowRouteIdx=pick.idx;
          a.snowDir=pick.dir;
          dist=pick.dir>0?0.05:a.snowRoute.length-0.05;
        } else {
          a.snowDir=1;
          dist=0.05;
        }
      }
      a.snowDist=clamp(dist,0,a.snowRoute.length);
      const isStairRoute = Boolean(a.snowRoute.snowStair) || Math.abs(a.snowRoute.endPt[1] - a.snowRoute.startPt[1]) > 0.8;
      const nearEnd = a.snowDist < 2.8 || a.snowDist > a.snowRoute.length - 2.8;
      const maxLane = isStairRoute ? 0.28 : (a.snowRoute.isBridge || a.snowRoute.snowBridge || nearEnd ? 0.36 : a.laneBase);
      const targetLane = a.snowDir * Math.min(a.laneBase, maxLane);
      a.curLaneOff=lerp(a.curLaneOff,targetLane,1-Math.exp(-stepDt*4));
      const prevYaw=a.yaw, prevX=a.x, prevY=a.y, prevZ=a.z;
      placeOnWalkingRoute(a,a.snowRoute,a.snowDist,a.snowDir,a.curLaneOff);
      const previous={x:prevX,y:prevY,z:prevZ};
      // Apply island-specific collision check based on current world X coordinate!
      let blockedStep = false;
      if (a.x < -112 && (a.kyotoNavRef || a.kind === 'kyoto_sakura')) {
        blockedStep = H.KyotoSakuraIsland.isKyotoWalkBlocked(a.kyotoNavRef || a.snowNav, a.x, a.z, a.y);
      } else if (a.x > 346 && (a.snowNavRef || a.kind === 'snow_village')) {
        blockedStep = H.SnowVillageMaster.isSnowWalkSweepBlocked(a.snowNavRef || a.snowNav, previous, a);
      }
      if(blockedStep) {
        a.x=prevX;a.y=prevY;a.z=prevZ;a.snowRoute=oldSnow.route;a.snowRouteIdx=oldSnow.idx;
        a.snowDist=oldSnow.dist;a.curLaneOff=oldSnow.lane;a.snowDir=-oldSnow.dir;
      }
      a.yaw=lerpAngle(prevYaw,a.yaw,1-Math.exp(-stepDt*8));
      if(a.chatCooldown<=0 && !a.snowRoute.isBridge) socialWalkers.push(a);
    }

    // Organic passing-by greetings & brief conversations between residents!
    if((lodTick & 7) === 0 && socialWalkers.length > 1) {
      for(let i=0;i<socialWalkers.length;i++){
        const a=socialWalkers[i];
        if(a.pauseTimer>0 || a.chatCooldown>0) continue;
        for(let j=i+1;j<socialWalkers.length;j++){
          const b=socialWalkers[j];
          if(b.pauseTimer>0 || b.chatCooldown>0) continue;
          const d2=(a.x-b.x)**2+(a.z-b.z)**2;
          if(d2>0.5 && d2<6.2 && Math.abs(a.y-b.y)<1.0){
            if((a.random?a.random():Math.random())<0.24){
              const dur=3.2+Math.random()*2.6;
              a.pauseTimer=b.pauseTimer=dur;
              a.mode=b.mode=IDLE;
              a.gesture=b.gesture='chat';
              a.chatPartner=b; b.chatPartner=a;
              a.chatCooldown=b.chatCooldown=26+Math.random()*20;
              a.emote='chat'; b.emote=Math.random()<0.35?'heart':'chat';
              a.emoteTimer=b.emoteTimer=dur*0.75;
              a.activityLabel=`${b.name}と立ち話を楽しんでいます`;
              b.activityLabel=`${a.name}と旅の思い出を語り合っています`;
              break;
            }
          }
        }
      }
    }
  }


  const PEOPLE_COLORS = Object.fromEntries(Object.entries({
    white:'#fff3dc', linen:'#e9ddcb', tabi:'#fbefdf', sockShadow:'#d8c5b4', sole:'#654332',
    straw:'#dab579', strawLight:'#f2d293', strawDark:'#9b7243', ink:'#2c2128', eye:'#251820',
    glint:'#fff5ec', nose:'#e4ae93', mouth:'#a75c61', cheek:'#e98c8d', cheekSoft:'#eab09f',
    red:'#ba454c', gold:'#edb960', wine:'#884752', slate:'#414b60', apron:'#32415a',
    leather:'#9a6542', seam:'#dcb485', plush:'#8a4763', grey:'#e4dad5', cream:'#fff8e9',
    orange:'#d2844d', cocoa:'#4d363a', shiba:'#ce8845', bark:'#75513c', rose:'#edaaa4',
    navy:'#323650', teal:'#447e7f', paper:'#ffcc81', hot:'#ffad53', emerald:'#3f8363',
    sky:'#80b7ca', silver:'#aebbbe', lavender:'#b198c5', leaf:'#81a36f', brick:'#a84036',
  }).map(([name, hex]) => [name, hexToRgb(hex)]));
  const UMBRELLA_PAPERS = ['#ae4c58','#386285','#557e69','#795688','#c99242','#4d8290'].map(hexToRgb);
  const SUMMER_LINEN = ['#6484b1','#b47594','#659c94','#9585b0','#c78370','#5f769b'].map(hexToRgb);
  const CROWD_OBI = ['#dbb16a','#a94d64','#efddbd','#48627d'].map(hexToRgb);
  const SKIN = ['#f4ceb0','#e4b695','#c58d6e','#f8d7bd'].map(hexToRgb);
  const HAIR_HIGHLIGHT = HAIR_COLS.map(c => c.map((v,i) => v * 0.83 + [0.16,0.10,0.10][i]));
  const KIMONO_MOTIFS = [[-0.25,0.12],[0.19,0.29],[0.26,-0.07],[-0.15,0.38]];
  const WALK = 0, SEAT = 1, IDLE = 2, SOAK = 3, FOOTBATH = 4, WORK = 5, BOW = 6;
  const KIMONO = 0, YUKATA = 1, JINBEI = 2, HAPPI = 3, ARTISAN = 4, MIKO = 5, MINO = 6, WINTER = 7, HAORI = 8, BATH = 9;
  const TOPKNOT = 0, SHIMADA = 1, BOB = 2, TWINS = 3, SILVER = 4, CROP = 5, PONY = 6;
  const BARE = 0, KASA = 1, WHEAT = 2, KNIT = 3, HEADBAND = 4, EBOSHI = 5, TOWEL = 6;
  const NOTHING = 0, UMBRELLA = 1, LANTERN = 2, BOTH = 3, FAN = 4;
  const STYLE_HAIR = [TOPKNOT,SHIMADA,CROP,CROP,SILVER,SHIMADA,BOB,TWINS,CROP,CROP,SHIMADA,CROP,PONY,CROP,
    CROP,PONY,SHIMADA,CROP,CROP,TOPKNOT,CROP,TOPKNOT,BOB,TOPKNOT];
  const MAX_DETAILED_RESIDENTS = 24;
  const visibleResidents = [];
  const residentBatchOrder = [NOTHING, UMBRELLA, BOTH, LANTERN, FAN];
  const residentBatches = Array.from({length:5},()=>[]);
  const residentBatchSizes = new Int32Array(5);

  function getResidentMode(a, named) {
    if (a.lifeStage) return a.lifeStage==='walk' ? WALK : a.mode;
    if (!named) {
      if (a.mode === 2 && a.spotKind === 'farm') return WORK;
      return a.mode === WALK && a.pauseTimer > 0 ? IDLE : a.mode;
    }
    if (a.state === 'sit') return a.plan?.spot?.mode === SOAK ? SOAK : a.plan?.spot?.mode === FOOTBATH ? FOOTBATH : SEAT;
    if ((a.state === 'move' || a.state === 'stepIn' || a.state === 'stepOut') && !(a.talkTime > 0)) return WALK;
    if (a.state === 'work' || a.state === 'tend') return a.plan?.kind === 'pray' || a.plan?.kind === 'shop' ? BOW : WORK;
    return IDLE;
  }

  // Stable outfits and paper colours are derived from the resident, never from the camera.
  function residentAppearance(a, named, season, mode, rain=false) {
    const key = a.visualKey ??= named ? (a.id * 31 + 53) : Math.floor(a.phase * 1469) + 91;
    const style = a.charStyle ?? 3;
    const role = a.role;
    const child = role === 'child' || (!named && a.scale < 0.62);
    const miko = role === 'miko' || (named && style === 12 && role !== 'elder');
    const artisan = role === 'builder' || role === 'dyer' || (named && (style === 20 || style === 21));
    const seller = a.isKeeper || role === 'merchant' || role === 'chef';
    const winter = season === 3 || Boolean(a.isSnowResident);
    const lightClothes = !a.isSnowResident && season === 1 && (child || key % 3 !== 0);
    const bathing = mode === SOAK || mode === FOOTBATH;
    let hair = named ? (STYLE_HAIR[style] ?? CROP) : key % 7;
    let hat = BARE;
    if (child) hair = key % 2 ? TWINS : BOB;
    else if (role === 'elder') hair = SILVER;
    else if (miko) hair = PONY;
    if (bathing) hat = mode === SOAK && key % 3 === 0 ? TOWEL : BARE;
    else if (miko) hat = BARE;
    else if (named && (style === 13 || a.hatStyle === 7)) hat = EBOSHI;
    else if (a.isSnowResident && a.hat === KNIT) hat = KNIT;
    else if (winter && (child || role === 'traveler' || key % 5 < 3)) hat = KNIT;
    else if (artisan || role === 'chef' || role === 'fisher' || a.hatStyle === 3 || a.hatStyle === 4) hat = HEADBAND;
    else if (role === 'farmer' || style === 18 || (!named && a.hat === 1 && key % 2 === 0)) hat = WHEAT;
    else if (role === 'traveler' || (named && a.hatStyle === 1) || (!named && a.hat === 1)) hat = KASA;
    else if (named && style === 9) hat = TOWEL;

    let outfit = KIMONO;
    if (mode === SOAK) outfit = BATH;
    else if (miko) outfit = MIKO;
    else if (a.forceYukata) outfit = YUKATA;
    else if (a.isSnowResident && a.snowOutfitMode !== undefined) outfit = a.snowOutfitMode;
    else if (winter) outfit = WINTER;
    else if (artisan) outfit = ARTISAN;
    else if (seller || role === 'fisher' || (named && style === 8)) outfit = HAPPI;
    else if (named && role === 'traveler' && (rain || style === 2 || key % 3 === 0)) outfit = MINO;
    else if (role === 'elder' || style === 13) outfit = HAORI;
    else if (role === 'farmer' || lightClothes) outfit = role === 'farmer' || child || key % 4 === 0 ? JINBEI : YUKATA;
    const shirt = miko ? PEOPLE_COLORS.white : lightClothes && (outfit === JINBEI || outfit === YUKATA)
      ? SUMMER_LINEN[key % SUMMER_LINEN.length] : a.shirt || a.col || PEOPLE_COLORS.navy;
    const obi = miko ? PEOPLE_COLORS.brick : named && a.obi ? a.obi : CROWD_OBI[Math.min(3, Math.floor((a.obi || 0) * 4))];
    const skinId = key % SKIN.length;
    return { key, hair, hat, outfit, shirt, obi, skinId, child, winter, artisan, seller };
  }

  function residentAccessory(a, look, mode, world, named) {
    const outdoors = mode !== SOAK && mode !== FOOTBATH && mode !== SEAT && !a.rainCover && !(a.isKeeper && a.lifeStage==='act' && a.plan?.kind==='job');
    const walking = mode === WALK || mode === IDLE;
    const night = world.timeOfDay >= 17.3 || world.timeOfDay < 5.8;
    const rain = world.weather === 'rain';
    const umbrella = outdoors && walking && (a.isSnowResident && a.snowUmbrella || rain && a.hasUmbrella!==false || (named && a.baseCarry === 'wagasa' && world.season !== 3 && !night));
    const lantern = outdoors && walking && night;
    if (umbrella) return lantern ? BOTH : UMBRELLA;
    if (lantern) return LANTERN;
    return outdoors && walking && !a.isSnowResident && world.season === 1 && look.key % 4 === 0 ? FAN : NOTHING;
  }

  // Local box coordinates pivot with the body, head, or sleeve. All boxes still go into
  // the same dynamic batch. Thin face paint submits only the visible +Z face.
  function figureFrame(push, x, y, z, yaw, pitch, roll, scale) {
    const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
    const cr = Math.cos(roll), sr = Math.sin(roll);
    const xx = cy*cr+sy*sp*sr, xy = -cy*sr+sy*sp*cr, xz = sy*cp;
    const yx = cp*sr, yy = cp*cr, yz = -sp;
    const zx = -sy*cr+cy*sp*sr, zy = sy*sr+cy*sp*cr, zz = cy*cp;
    const point = (lx,ly,lz) => [
      x + scale*(xx*lx+xy*ly+xz*lz), y + scale*(yx*lx+yy*ly+yz*lz), z + scale*(zx*lx+zy*ly+zz*lz),
    ];
    const box = (lx,ly,lz,sx,syBox,sz,col,offsetPitch=0,offsetRoll=0,emit=0,faces=63,offsetYaw=0) => {
      push(x+scale*(xx*lx+xy*ly+xz*lz), y+scale*(yx*lx+yy*ly+yz*lz), z+scale*(zx*lx+zy*ly+zz*lz),
        sx*scale,syBox*scale,sz*scale,yaw+offsetYaw,pitch+offsetPitch,roll+offsetRoll,col,emit,faces);
    };
    const decal = (lx,ly,lz,sx,h,col,rollAngle=0) => box(lx,ly,lz,sx,h,0.004,col,0,rollAngle,0,16);
    return { point, box, decal };
  }

  function drawResidentHead(F, a, look, t, fill, detail) {
    const {box, decal} = F, C = PEOPLE_COLORS;
    const { hair, hat, child, key } = look;
    const skin = a.skin || SKIN[look.skinId];
    const hc = hair === SILVER ? C.grey : a.hair || HAIR_COLS[key % HAIR_COLS.length];
    const sheen = hair === SILVER ? C.cream : HAIR_HIGHLIGHT[key % HAIR_HIGHLIGHT.length];
    const blinkPhase = (t + (key % 19) * 0.43) % (3.4 + (key % 7) * 0.29);
    const eyes = (blinkPhase < 0.20) ? 0.025 + 0.105 * Math.abs(Math.cos(blinkPhase / 0.20 * Math.PI)) : 0.123;
    const gaze = Math.sin(t * 0.92 + key) * 0.014;
    box(0,0.00,0,0.68,0.57,0.62,skin,0,0,fill);
    box(0,-0.264,0.016,0.57,0.12,0.56,skin,0,0,fill);
    box(0,0.263,-0.023,0.689,0.17,0.645,hc);
    box(0,0.039,-0.292,0.68,0.42,0.118,hc);
    for (const s of [-1,1]) {
      box(s*0.352,-0.055,-0.024,0.116,0.171,0.18,skin);
      if (detail) box(s*0.397,-0.055,0.009,0.029,0.079,0.096,C.cheekSoft);
      const ey = 0.044 + (child ? 0.012 : 0);
      box(s*0.151+gaze,ey,0.316,0.116,eyes,0.019,C.eye);
      if (detail && eyes > 0.077) decal(s*0.151+gaze-0.018,ey+0.026,0.329,0.033,0.033,C.glint);
      decal(s*0.157,0.163,0.314,0.124,0.031,hair === SILVER ? sheen : hc,s*(child ? 0.11 : 0.06));
      decal(s*0.220,-0.090,0.314,0.117,0.058,child ? C.cheek : C.cheekSoft);
    }
    box(0,-0.058,0.322,0.069,0.072,0.037,C.nose);
    if (hair === SILVER) {
      box(0,-0.197,0.308,0.288,0.16,0.105,C.grey);
      box(0,-0.283,0.286,0.179,0.132,0.091,C.cream);
      for (const s of [-1,1]) box(s*0.083,-0.121,0.328,0.165,0.056,0.066,C.cream,0,s*0.15);
      decal(0,-0.186,0.364,0.075,0.024,C.mouth);
    } else {
      const grin=child||a.state==='talk'||a.emote==='heart';
      decal(0,-0.164,0.316,grin?0.137:0.100,grin?0.049:0.031,C.mouth);
      for (const s of [-1,1]) decal(s*(child?0.069:0.047),-0.153,0.319,0.030,0.027,C.mouth,s*0.23);
    }

    // A sculpted back, asymmetric fringe and attachments give each style a separate silhouette.
    if (hair === TOPKNOT && hat === BARE) {
      box(0,0.318,-0.058,0.29,0.12,0.34,sheen);
      box(0,0.415,-0.111,0.167,0.16,0.23,hc);
      box(0,0.478,-0.173,0.22,0.082,0.20,hc);
    } else if (hair === SHIMADA && hat === BARE) {
      box(0,0.407,-0.198,0.405,0.23,0.34,hc);
      box(0,0.51,-0.20,0.297,0.084,0.24,sheen);
      box(0,0.418,-0.151,0.535,0.037,0.049,C.red,0,0.21);
      box(0.292,0.441,-0.146,0.10,0.092,0.077,C.red);
      box(0.345,0.362,-0.145,0.037,0.114,0.047,C.gold,0,0.12);
      for (const s of [-1,1]) box(s*0.301,0.159,-0.10,0.147,0.224,0.36,hc,0,s*0.16);
    } else if (hair === TWINS && (hat === BARE || hat === KNIT)) {
      for (const s of [-1,1]) {
        box(s*0.354,0.310,-0.118,0.244,0.264,0.250,hc,0,s*0.12);
        box(s*0.414,0.377,-0.107,0.164,0.154,0.172,sheen);
        box(s*0.354,0.267,0.009,0.129,0.058,0.065,C.red);
      }
      box(0,0.235,0.283,0.51,0.105,0.075,hc);
    } else if (hair === BOB || hair === PONY) {
      for (const s of [-1,1]) box(s*0.291,-0.063,-0.161,0.165,0.446,0.33,hc,0,s*0.08);
      for (let i = 0; i < 3; i++) box(-0.19+i*0.176,0.226-i*0.019,0.294,0.171,0.098+i*0.029,0.092,i === 1 ? sheen : hc);
      if (hair === PONY) {
        const sway = Math.sin(t*5.3+key)*0.08;
        box(0,-0.185,-0.382,0.27,0.49,0.133,hc,0.14,sway);
        box(0,-0.006,-0.397,0.278,0.089,0.182,C.red);
      }
    } else {
      box(-0.141,0.229,0.283,0.35,0.12,0.099,sheen,0,-0.095);
      box(0.22,0.219,0.26,0.207,0.121,0.118,hc,0,0.06);
      if (hair === SILVER) for (const s of [-1,1]) box(s*0.294,0.045,-0.128,0.123,0.234,0.278,sheen);
    }

    if (hat === KASA || hat === WHEAT) {
      const isKasa = hat === KASA;
      box(0,0.325,0,1.22,0.065,0.98,C.strawDark,0,0,0,63,0.12);
      box(0,0.374,0,1.14,0.061,0.87,C.strawLight);
      box(0,0.451,-0.017,isKasa?0.78:0.71,0.115,isKasa?0.68:0.58,C.straw);
      box(0,0.533,-0.016,isKasa?0.39:0.66,0.081,isKasa?0.36:0.55,isKasa?C.strawLight:C.wine);
      box(0,0.581,-0.017,isKasa?0.19:0.55,0.062,isKasa?0.18:0.46,C.strawLight);
      for (const s of [-1,1]) box(s*0.334,-0.01,0.065,0.028,0.46,0.033,C.strawDark,0,s*0.17);
    } else if (hat === KNIT) {
      box(0,0.286,0.004,0.762,0.163,0.698,look.obi);
      box(0,0.428,-0.018,0.644,0.158,0.592,C.plush);
      box(0,0.524,-0.018,0.470,0.064,0.446,look.obi);
      box(0.051,0.596,-0.018,0.203,0.16,0.191,C.cream);
      for (const s of [-1,1]) box(s*0.319,0.194,-0.006,0.112,0.14,0.273,look.obi);
    } else if (hat === HEADBAND) {
      box(0,0.239,0.013,0.717,0.082,0.655,C.linen);
      decal(0,0.241,0.349,0.077,0.036,C.brick);
      box(0.224,0.154,-0.367,0.15,0.111,0.071,C.linen,0,-0.43);
      box(0.119,0.158,-0.371,0.126,0.080,0.076,C.white,0,0.63);
    } else if (hat === EBOSHI) {
      box(0,0.344,-0.041,0.53,0.14,0.48,C.ink);
      box(0,0.516,-0.049,0.385,0.299,0.36,C.cocoa,-0.13);
      box(0,0.674,-0.089,0.204,0.08,0.223,C.ink,-0.13);
    } else if (hat === TOWEL) {
      box(0,0.354,-0.059,0.448,0.13,0.351,C.cream);
      box(0.014,0.425,-0.056,0.358,0.041,0.287,C.white);
    }
  }

  function drawResidentClothes(F, look, mode, detail) {
    const {box, decal} = F, C = PEOPLE_COLORS;
    const { outfit, obi, shirt } = look;
    if (mode === SOAK) {
      box(0,0.07,0,0.66,0.30,0.415,SKIN[look.skinId]);
      return;
    }
    box(0,0.517,0.008,0.245,0.212,0.244,SKIN[look.skinId]);
    box(0,0.19,-0.020,0.69,0.59,0.397,shirt);
    box(0,-0.164,-0.015,0.735,0.23,0.432,outfit===MIKO?C.brick:shirt);
    box(0,-0.009,0.002,0.756,0.137,0.452,obi);
    box(0,-0.020,-0.231,0.376,0.246,0.142,obi);
    box(0,-0.006,-0.312,0.259,0.16,0.057,outfit===ARTISAN?C.leather:C.gold);
    decal(-0.095,0.332,0.187,0.078,0.29,C.white,0.64);
    decal(0.094,0.332,0.191,0.091,0.30,C.white,-0.61);
    decal(0.102,0.261,0.195,0.089,0.49,outfit===MIKO?C.brick:obi,-0.62);
    if (outfit === HAPPI || outfit === ARTISAN || (outfit===WINTER && (look.artisan||look.seller))) {
      const leather = outfit === ARTISAN || look.artisan;
      box(0,-0.241,0.218,0.507,0.408,0.073,leather?C.leather:C.apron);
      decal(0,-0.325,0.261,0.391,0.075,leather?C.seam:C.linen);
      decal(0.105,-0.144,0.263,0.139,0.104,leather?C.bark:C.slate);
      if (leather) {
        for (const side of [-1,1]) {
          decal(side*0.13,0.240,0.204,0.044,0.41,C.linen,side*0.65);
          box(side*0.189,-0.133,0.267,0.036,0.036,0.017,C.gold);
        }
      } else decal(0,-0.185,0.266,0.12,0.12,C.linen,0.785);
    }
    if (outfit === WINTER || outfit === HAORI) {
      for (const s of [-1,1]) box(s*0.266,0.139,0.153,0.182,0.595,0.147,outfit===WINTER?C.slate:obi);
      box(0,0.073,-0.202,0.689,0.625,0.066,outfit===WINTER?C.slate:obi);
      if (outfit === WINTER) {
        box(0,0.449,0.026,0.593,0.142,0.493,obi);
        box(0.19,0.279,0.267,0.175,0.33,0.064,obi,0,-0.12);
        for (let i=0;i<3;i++) box(0.121+i*0.062,0.103,0.265,0.035,0.111,0.033,C.linen);
      } else decal(0,0.189,0.242,0.285,0.039,C.gold);
    } else if (outfit === MINO) {
      box(0,0.286,-0.18,0.779,0.323,0.269,C.straw);
      for (const s of [-1,1]) for (let i=0;i<3;i++) {
        box(s*(0.252+i*0.034),0.19-i*0.091,-0.245,0.286,0.118,0.127,i%2?C.straw:C.strawDark,0,s*0.18);
      }
      box(0,-0.035,-0.349,0.377,0.29,0.173,C.emerald);
    } else if (outfit === MIKO && look.winter) {
      box(0,0.454,0.025,0.55,0.105,0.442,C.linen);
      box(0.23,0.28,0.247,0.123,0.284,0.049,C.linen,0,-0.13);
    } else if (detail && (outfit === KIMONO || outfit === JINBEI || outfit === YUKATA)) {
      for (const [i,[x,y]] of KIMONO_MOTIFS.entries()) {
        if (i === 3 && look.key % 2) continue;
        decal(x,y,0.182,0.043,0.09,C.linen,0.785);
        decal(x,y,0.185,0.043,0.09,C.linen,-0.785);
      }
    }
  }

  function drawUmbrella(F, key, detail) {
    const {box} = F, C = PEOPLE_COLORS;
    const paper = UMBRELLA_PAPERS[key % UMBRELLA_PAPERS.length];
    const ring = key % 2 ? C.linen : paper;
    box(0,0.65,0,0.050,1.48,0.049,C.bark);
    box(0,0.035,0,0.075,0.22,0.068,C.strawDark);
    // Stepped, octagonal washi canopy with a separate edge and a raised crown.
    box(0,1.315,0,1.58,0.063,1.07,paper);
    for (const s of [-1,1]) {
      box(0,1.316,s*0.658,1.152,0.061,0.248,paper);
      box(s*0.743,1.32,0,0.085,0.075,0.97,ring);
      box(0,1.321,s*0.758,1.012,0.078,0.060,ring);
    }
    box(0,1.383,0,1.17,0.086,1.17,paper,0,0,0,63,0.09);
    box(0,1.456,0,0.711,0.068,0.711,paper,0,0,0,63,0.12);
    box(0,1.514,0,0.255,0.066,0.252,C.strawLight);
    box(0,1.560,0,0.081,0.091,0.081,C.bark);
    if (detail) for(let i=0;i<8;i++) {
      const a=i*Math.PI/4;
      box(Math.sin(a)*0.423,1.397,Math.cos(a)*0.423,0.024,0.023,0.63,ring,0.12,0,0,63,a);
    }
  }

  function drawHandLantern(F, t, key, detail) {
    const {box} = F, C = PEOPLE_COLORS;
    const light = 1.01+Math.sin(t*4+key)*0.075;
    box(0,-0.067,0,0.144,0.15,0.044,C.bark);
    box(0,-0.293,0,0.269,0.295,0.238,C.paper,0,0,light);
    box(0,-0.136,0,0.223,0.054,0.205,C.bark);
    box(0,-0.453,0,0.224,0.056,0.207,C.cocoa);
    if (detail) {
      for (let i=0;i<3;i++) for (const side of [-1,1]) {
        box(0,-0.220-i*0.069,side*0.122,0.256,0.017,0.017,C.strawDark);
        box(side*0.137,-0.220-i*0.069,0,0.017,0.017,0.226,C.strawDark);
      }
      box(0,-0.306,0.133,0.055,0.073,0.016,C.red,0,0.785);
    }
  }

  function drawHandProp(F, prop, t, key, working) {
    const {box}=F, C=PEOPLE_COLORS;
    switch (prop) {
      case 'uchiwa':
      case 'sensu': {
        const roll = Math.sin(t*6+key)*0.23;
        box(0,0.135,0,0.048,0.27,0.044,C.strawDark,0,roll);
        box(-0.044*roll,0.314,0.015,prop==='sensu'?0.46:0.35,0.264,0.061,prop==='sensu'?C.gold:C.cream,0,roll);
        box(-0.052*roll,0.426,0.015,0.241,0.059,0.057,C.teal,0,roll);
        box(-0.031*roll,0.327,0.050,0.064,0.064,0.018,C.red,0,roll+0.785);
        break;
      }
      case 'hammer': {
        const p = working?0.33:0;
        box(0,0.105,0.02,0.084,0.387,0.084,C.bark,p);
        box(0,0.28,0.09,0.279,0.16,0.16,C.leather,p);
        break;
      }
      case 'soba':
      case 'tea':
      case 'tray':
        box(0,0.075,0.074,0.25,0.11,0.24,C.leather);
        box(0,0.138,0.074,0.29,0.058,0.29,C.slate);
        box(0,0.172,0.074,0.21,0.032,0.21,prop==='tea'?C.leaf:C.strawLight);
        if(prop==='soba') for(const offset of [-0.04,0.04]) box(offset,0.195,0.074,0.019,0.021,0.31,C.strawDark,0,0,0,63,0.48);
        break;
      case 'sickle':
        box(0,0.126,0,0.043,0.287,0.049,C.bark);
        box(0.077,0.271,0.02,0.188,0.053,0.058,C.silver,0,0.37);
        break;
      case 'brush':
      case 'shaku':
        box(0,0.087,0.02,0.063,0.32,0.056,C.strawDark,0.20);
        box(0,0.225,0.051,0.126,0.104,0.087,prop==='brush'?C.navy:C.strawLight,0.20);
        break;
      case 'staff':
      case 'broom':
      case 'dyePole':
      case 'shakujo':
        box(0,-0.09,0.03,0.066,1.24,0.067,C.bark,0.18);
        if (prop==='broom') box(0,-0.654,-0.092,0.273,0.257,0.144,C.straw,0.18);
        if (prop==='shakujo') box(0,0.557,0.149,0.188,0.159,0.115,C.gold,0.18);
        break;
      case 'rod':
      case 'hand_rod':
        box(0,0.23,0.24,0.058,1.38,0.063,C.bark,-0.61);
        box(0,0.85,0.67,0.039,0.45,0.037,C.straw,-0.61);
        break;
      case 'pinwheel':
        box(0,0.19,0,0.038,0.40,0.037,C.straw);
        box(0,0.40,0,0.30,0.092,0.051,C.rose,0,t*7+key);
        box(0,0.40,0.042,0.091,0.301,0.051,C.red,0,t*7+key);
        break;
      case 'dango':
        box(0,0.143,0,0.037,0.382,0.037,C.strawDark);
        for(let i=0;i<3;i++) box(0,0.098+i*0.102,0,0.099,0.092,0.101,[C.leaf,C.cream,C.rose][i]);
        break;
      case 'basket':
      case 'oke':
        box(0,-0.174,0,0.31,0.242,0.29,C.leather);
        box(0,-0.054,0,0.326,0.056,0.307,C.straw);
        box(0,-0.035,0,0.24,0.062,0.22,prop==='oke'?C.teal:C.leaf);
        break;
      case 'kingyo':
        box(0,-0.157,0,0.185,0.248,0.165,C.sky);
        box(0,-0.150,0.095,0.089,0.057,0.045,C.brick);
        break;
      case 'fish':
      case 'cloth':
        box(0,-0.065,0.022,0.275,0.195,0.352,prop==='fish'?C.sky:C.navy,0,0.15);
        box(0,-0.044,-0.10,0.285,0.19,0.060,C.linen,0,0.15);
        break;
    }
  }

  function drawHeldCat(F, t, key) {
    const {box, decal} = F, C = PEOPLE_COLORS;
    box(-0.056,0.013,0,0.443,0.237,0.244,C.cream);
    box(-0.123,0.056,0.035,0.171,0.190,0.211,C.orange);
    box(-0.252,0.036,0.053,0.102,0.123,0.176,C.cocoa);
    box(0.162,0.107,0.055,0.253,0.220,0.249,C.cream);
    box(0.222,0.143,0.163,0.091,0.126,0.046,C.orange);
    for (const s of [-1,1]) {
      box(0.162+s*0.079,0.245,0.086,0.074,0.125,0.076,s<0?C.cocoa:C.orange,0,s*-0.22);
      decal(0.162+s*0.074,0.108,0.184,0.038,0.031,C.eye);
      box(0.123+s*0.073,-0.082,0.160,0.068,0.077,0.112,C.cream);
    }
    decal(0.162,0.068,0.186,0.044,0.028,C.rose);
    box(-0.304,0.052,0.002,0.092,0.085,0.255,C.cocoa,Math.sin(t*3.6+key)*0.36,0,0,63,-0.75);
  }

  function drawShiba(push, a, t, motion, detail) {
    const C=PEOPLE_COLORS, dy=a.area===0&&!a.inTransit ? sampleExactGroundY(a.dogX,a.dogZ,a.y) : a.y;
    const b=Math.sin(t*12+a.id), sway=Math.sin(t*5+a.id)*0.22;
    const F=figureFrame(push,a.dogX,dy,a.dogZ,a.dogYaw||a.yaw,0,0,1);
    const {box}=F, y=motion*Math.abs(b)*0.027;
    box(0,0.283+y,0,0.295,0.247,0.516,C.shiba);
    box(0,0.210+y,0.075,0.268,0.160,0.365,C.cream);
    box(0,0.430+y,0.266,0.290,0.253,0.258,C.shiba);
    box(0,0.385+y,0.394,0.198,0.126,0.132,C.cream);
    box(0,0.413+y,0.459,0.068,0.048,0.045,C.ink);
    box(0,0.314+y,0.212,0.301,0.058,0.167,C.red);
    box(0,0.431+y,-0.263,0.11,0.227,0.118,C.shiba,-0.32,sway);
    box(0,0.532+y,-0.185,0.115,0.102,0.183,C.cream,0,sway);
    for (const side of [-1,1]) {
      box(side*0.095,0.570+y,0.263,0.088,0.142,0.087,C.shiba,0,side*-0.19);
      if (detail) box(side*0.086,0.472+y,0.392,0.049,0.043,0.022,C.ink);
      for(const dz of [-1,1]) {
        const step=b*side*dz*motion;
        box(side*0.087,0.108+Math.max(0,step)*0.036,dz*0.175+step*0.065,0.089,0.201,0.093,C.cream,-step*0.29);
      }
    }
    return F.point(0,0.32+y,0.244);
  }

  function drawLeash(push, from, to, color) {
    let ax=from[0], ay=from[1], az=from[2];
    for (let i=1;i<=3;i++) {
      const u=i/3;
      const x=lerp(from[0],to[0],u),y=lerp(from[1],to[1],u)-0.13*Math.sin(u*Math.PI),z=lerp(from[2],to[2],u);
      const dx=x-ax,dy=y-ay,dz=z-az;
      push((x+ax)/2,(y+ay)/2,(z+az)/2,0.021,0.020,Math.hypot(dx,dy,dz)+0.014,
        Math.atan2(dx,dz),-Math.atan2(dy,Math.hypot(dx,dz)),0,color);
      ax=x;ay=y;az=z;
    }
  }

  function drawDetailedHuman(pushD, dynamicLights, x,y,z,yaw,a,t,scale=0.82, visual=null) {
    const C=PEOPLE_COLORS;
    const mode=visual?.mode ?? getResidentMode(a,true);
    const look=visual?.look ?? residentAppearance(a,true,0,mode);
    const acc=visual?.accessory ?? (a.carry==='lantern'?LANTERN:a.carry==='wagasa'?UMBRELLA:NOTHING);
    const motion=visual?.motion ?? (mode===WALK?1:0);
    const phase=visual?.phase ?? (t*9.5+a.id);
    const detail=visual?.detail ?? true;
    const stride=Math.sin(phase)*motion*(a.running?1.26:1);
    const seated=mode===SEAT || mode===FOOTBATH, soak=mode===SOAK;
    const crouch=visual?.sitBlend ?? (seated?1:0);
    const work=mode===WORK, bow=mode===BOW || a.plan?.kind==='serve';
    const harvesting=work && (a.plan?.kind==='farm'||a.spotKind==='farm');
    const greeting=(0.5-0.5*Math.cos(t*2.5+look.key))**2;
    const tilt=bow?0.26*greeting:harvesting?0.25+Math.sin(t*4.3+look.key)*0.112:work?0.09+Math.sin(t*4.3+look.key)*0.064:0.063*motion;
    const bob=(1-Math.cos(phase*2))*0.023*motion+(1-motion)*Math.sin(t*2.16+look.key)*0.014;
    const roll=stride*0.068+(1-motion)*Math.sin(t*1.8+look.key)*0.024;
    const cat=a.hasCat && acc===NOTHING && !work && !bow && !soak && mode!==FOOTBATH;
    const umbrella=acc===UMBRELLA||acc===BOTH, lantern=acc===LANTERN||acc===BOTH;
    // The warm basin hides the body below its rim; seats use their actual height as the pelvis anchor.
    const bodyY=(soak?0.30:0.84-0.41*crouch-(harvesting?0.075:0))+bob;
    const body=figureFrame(pushD,x,y+bodyY*scale,z,yaw,tilt,roll,scale);
    drawResidentClothes(body,look,mode,detail);
    const headPt=body.point(0,soak?0.463:0.916,-0.012);
    const watching=a.gesture==='watch'||a.gesture==='clap';
    const gaze=(1-motion)*(watching?0.07:work?0.12:0.27)*Math.sin(t*0.98+look.key*0.7);
    const head=figureFrame(pushD,...headPt,yaw+gaze,tilt*0.85+(watching?-0.27:0)+Math.sin(t*1.83+look.key)*0.035,roll*0.64,scale);
    const faceFill=visual?(umbrella?0.41:0.095)*(1-visual.lampStrength)**2:0;
    drawResidentHead(head,a,look,t,faceFill,detail);
    if (soak) return;

    const floorSeat=seated&&!visual;
    const grade=visual?.grade??0;
    const leg=figureFrame(pushD,x,y,z,yaw,0,0,scale);
    for (const s of [-1,1]) {
      const step=s*stride;
      const pz=step*0.235+crouch*0.285;
      const h=Math.max(0,-step)*0.112+(pz+0.08)*grade*(1-crouch);
      const footY=0.052+h-crouch*(floorSeat?0.027:mode===FOOTBATH?0.29:0.37);
      const trousers=look.outfit===MIKO?C.brick:look.outfit===JINBEI?look.shirt:C.slate;
      const kneeY=0.373-crouch*(floorSeat?0.236:0.387);
      leg.box(s*0.161,kneeY+h*0.5,pz*0.56,0.256,0.537-crouch*0.305,0.272+crouch*0.253,trousers,step*0.33);
      leg.box(s*0.16,0.247-crouch*(floorSeat?0.135:0.266)+h*0.65,pz*0.77,0.274,0.087,0.288,look.outfit===MIKO?C.red:look.shirt,step*0.22);
      const bare=mode===FOOTBATH;
      leg.box(s*0.161,footY+0.069,pz+0.072,0.197,0.125,0.271,bare?SKIN[look.skinId]:C.tabi,0);
      if (!bare) {
        leg.box(s*0.161,footY-0.011,pz+0.10,0.225,0.061,0.303,C.sole);
        leg.box(s*0.161,footY+0.10,pz+0.134,0.183,0.037,0.046,look.obi,0,s*0.21);
      }
    }

    let leashHand=null;
    for (const s of [-1,1]) {
      const held=s>0?(umbrella||acc===FAN||!!a.carry):lantern;
      const swing=s*stride;
      const effort=work?Math.sin(t*5.1+look.key+s*0.9):0;
      const eating=a.gesture==='eat'&&s>0;
      const clapping=a.gesture==='clap'&&Math.sin(t*2.15+look.key)>-0.38;
      const raising=eating?-1.00-0.54*(0.5+0.5*Math.sin(t*3.6+look.key)):clapping?-0.95-Math.sin(t*8)*0.19:a.gesture==='chat'?-0.58:0;
      const raise=raising|| (cat?-1.03:held?(s>0&&umbrella?-1.16:-0.52):bow?-0.13:-crouch*0.85);
      const armAngle=tilt+swing*0.65+raise+effort*0.45;
      const armPt=body.point(s*0.366,0.323,0);
      const arm=figureFrame(pushD,...armPt,yaw,armAngle,roll+s*(cat||clapping?-0.31:0.17),scale);
      const sleeve=look.outfit===WINTER?C.slate:look.shirt;
      const shortSleeve=look.outfit===JINBEI || look.outfit===ARTISAN;
      arm.box(s*0.083,-0.185,-0.013,0.255,shortSleeve?0.34:0.444,0.285,sleeve);
      arm.box(s*0.115,-0.269,-0.085,0.212,shortSleeve?0.24:0.381,0.146,sleeve,effort*0.072);
      arm.box(s*0.057,-0.346,0.054,0.205,0.084,0.171,look.obi);
      arm.box(s*0.038,-0.42,0.081,0.155,0.151,0.159,a.skin||SKIN[look.skinId]);
      const hand=arm.point(s*0.038,-0.439,0.096);
      const heldFrame=figureFrame(pushD,...hand,yaw,work?armAngle*0.42:0,swing*0.11,scale);
      if(s>0 && umbrella) drawUmbrella(heldFrame,look.key,detail);
      else if(s<0 && lantern) {
        drawHandLantern(heldFrame,t,look.key,detail);
        if (visual?.allowLanternLight) {
          const p=heldFrame.point(0,-0.29,0);
          dynamicLights.push({x:p[0],y:p[1],z:p[2],r:1,g:0.67,b:0.32,rad:5.1,int:visual.lampStrength*0.85});
        }
      } else if(s>0 && !cat) {
        const carry=acc===FAN?'uchiwa':['wagasa','lantern','tenbin'].includes(a.carry)?null:a.carry;
        if (carry || (work&&a.role==='builder')) drawHandProp(heldFrame,carry||'hammer',t,look.key,work);
      }
      if(s<0) leashHand=hand;
    }
    if (a.carry==='tenbin' && !umbrella && !cat && !seated) {
      body.box(0,0.395,-0.112,1.70,0.062,0.059,C.strawDark,0,0.04);
      for (const s of [-1,1]) {
        const d=Math.sin(t*3.4+look.key+s)*0.033;
        body.box(s*0.755,0.204,-0.112+d,0.025,0.392,0.025,C.leather,0,s*0.11);
        body.box(s*0.762,0.003,-0.112+d,0.289,0.23,0.286,C.straw);
        body.box(s*0.762,0.105,-0.112+d,0.302,0.042,0.30,C.bark);
      }
    }
    if (work && a.carry==='rod' && a.plan?.place) {
      const p=body.point(0.23,0.56,1.52);
      let fx=p[0], fz=p[2], waterY=E.SEA_Y;
      const gx=Math.floor(fx), gz=Math.floor(fz);
      if (E.getWater(gx,4,gz)>0) waterY=4.82;
      if(E.isWaterAt(fx,fz) && waterY+0.32<p[1]) {
        const end=[fx,waterY+0.09+Math.sin(t*3.4)*0.032,fz];
        drawLeash(pushD,p,end,C.linen);
        pushD(...end,0.11,0.14,0.11,yaw,0,0,C.red);
      }
    }
    if(cat) {
      const p=body.point(0,0.143,0.384);
      drawHeldCat(figureFrame(pushD,...p,yaw,tilt*0.55,roll,scale),t,look.key);
    }
    if(a.hasDog && Number.isFinite(a.dogX)) {
      const leashEnd=drawShiba(pushD,a,t,motion,detail);
      if(detail && leashHand) drawLeash(pushD,leashHand,leashEnd,C.bark);
    }
    if(a.emote && detail) {
      const h=look.hat===BARE?0.72:0.93;
      const s=clamp(a.emoteTimer,0.25,1)*0.15;
      const color=a.emote==='heart'?C.rose:a.emote==='pray'?C.gold:C.cream;
      head.box(0,h+0.062*Math.sin(t*3.1+look.key),0,s,s,s,color,0,t*0.5,0.65);
    }
  }

  function drawResidents(pushD, dynamicLights, time, world, eye, vp, projectionPixels, lampStrength, followed = null) {
    const data=E.crowdData;
    if (!data) return;
    visibleResidents.length=0;
    for (let group=0;group<2;group++) {
      const named=group===0;
      for (const a of named?villagers:crowdAgents) {
        if (a.asleepHome || a._culled || !Number.isFinite(a.yaw)) continue;
        const snapshot=a.renderStep;
        const alpha=snapshot?clamp((simulationClock-snapshot.start)/snapshot.span,0,1):1;
        const x=snapshot?lerp(snapshot.x,a.x,alpha):a.x;
        const y=snapshot?lerp(snapshot.y,a.y,alpha):a.y;
        const z=snapshot?lerp(snapshot.z,a.z,alpha):a.z;
        const d2=(x-eye[0])**2+(y-eye[1])**2+(z-eye[2])**2;
        const w=vp[3]*x+vp[7]*(y+0.92)+vp[11]*z+vp[15];
        const clipX=vp[0]*x+vp[4]*(y+0.92)+vp[8]*z+vp[12];
        const clipY=vp[1]*x+vp[5]*(y+0.92)+vp[9]*z+vp[13];
        // Keep room for umbrella edges and a dog beside its owner.
        const margin=3.2*Math.max(Math.abs(vp[0]),Math.abs(vp[5]),1);
        const offscreen = w < -3 || d2 > 1300**2 || Math.abs(clipX)>w+margin || Math.abs(clipY)>w+margin;
        a.lodFar = offscreen || projectionPixels*(named?0.80*(a.scale||1):(a.scale||1))*2.12/Math.max(1.0,w) < 14;
        if (offscreen) continue;
        const scale=named?0.80*(a.scale||1):a.scale;
        let v=a.residentVisual;
        if (!v) v=a.residentVisual={ x,y,z,t:time,phase:named?a.id*1.79:a.phase,motion:0,sitBlend:0,near:false,look:null };
        const dt=clamp(time-v.t,0,0.10);
        const distance=Math.min(Math.hypot(x-v.x,z-v.z),0.38);
        const mode=getResidentMode(a,named);
        const walking=mode===WALK;
        const speedBlend=walking && dt>0 ? clamp(distance/(Math.max(dt,0.016)*1.65),0,1) : 0;
        const smooth=1-Math.exp(-dt*10);
        v.motion=lerp(v.motion,speedBlend,smooth);
        v.sitBlend=lerp(v.sitBlend,(mode===SEAT||mode===FOOTBATH)?1:0,smooth);
        v.phase=(v.phase+distance*(named?4.05:4.50)+dt*v.motion*0.75)%(Math.PI*2);
        v.x=x;v.y=y;v.z=z;v.t=time;
        const rain=world.weather==='rain';
        const lookKey=world.season*6+(rain?3:0)+(mode===SOAK?1:mode===FOOTBATH?2:0);
        if (!v.look || v.lookKey!==lookKey) {
          v.look=residentAppearance(a,named,world.season,mode,rain);
          v.lookKey=lookKey;
        }
        v.actor=a;v.scale=scale;v.mode=mode;v.grade=a.grade||0;
        if (a.grade===undefined && x>=0 && x<SX && z>=0 && z<SZ && E.bridgeGrid[Math.floor(z)*SX+Math.floor(x)]) {
          const dx=Math.sin(a.yaw)*0.29,dz=Math.cos(a.yaw)*0.29;
          const high=sampleExactGroundY(x+dx,z+dz,y),low=sampleExactGroundY(x-dx,z-dz,y);
          v.grade=clamp((high-low)/0.58,-0.65,0.65);
        }
        v.accessory=residentAccessory(a,v.look,mode,world,named);
        v.px=projectionPixels*scale*2.12/Math.max(1.0,w);
        v.focus=a===followed;
        v.near=v.focus || v.px >= (named?45:62)*(v.near?0.86:1.02);
        v.priority=v.focus?Infinity:v.px+(named?4:0);
        visibleResidents.push(v);
      }
    }
    visibleResidents.sort((a,b)=>b.priority-a.priority);
    for (const batch of residentBatches) batch.length=0;
    residentBatchSizes.fill(0);
    let count=0, detailed=0, lamps=0;
    for (const v of visibleResidents) {
      const a=v.actor;
      if (v.near && detailed < MAX_DETAILED_RESIDENTS) {
        v.detail=v.focus||v.px>=62;
        v.lampStrength=lampStrength;
        v.allowLanternLight=lamps<4 && lampStrength>0.04 && (v.accessory===LANTERN || v.accessory===BOTH);
        if (v.allowLanternLight) lamps++;
        drawDetailedHuman(pushD,dynamicLights,v.x,v.y,v.z,a.yaw,a,time,v.scale,v);
        detailed++;
      } else if (count<E.MAX_CROWD) {
        residentBatches[v.accessory].push(v);
        residentBatchSizes[v.accessory]++;
        count++;
      }
    }
    let o=0;
    for (const group of residentBatchOrder) for (const v of residentBatches[group]) {
      const a=v.actor, l=v.look;
      data[o]=v.x; data[o+1]=v.y; data[o+2]=v.z; data[o+3]=a.yaw;
      data[o+4]=l.shirt[0]; data[o+5]=l.shirt[1]; data[o+6]=l.shirt[2]; data[o+7]=v.scale;
      data[o+8]=v.phase; data[o+9]=v.mode+v.sitBlend*0.25; data[o+10]=l.hat; data[o+11]=l.outfit;
      data[o+12]=l.obi[0]; data[o+13]=l.obi[1]; data[o+14]=l.obi[2]; data[o+15]=l.hair;
      const motionFlags=a.gesture==='clap'?4:a.gesture==='watch'?2:a.gesture==='chat'?6:a.gesture==='eat'?8:0;
      data[o+16]=v.grade; data[o+17]=v.motion+motionFlags; data[o+18]=v.accessory; data[o+19]=l.skinId+4*(l.key%6);
      o+=E.CROWD_STRIDE;
    }
    E.uploadCrowd(count,residentBatchSizes);
  }

  function residentIntent(a) {
    const plan=a.plan;
    if(!plan)return '次にどこへ行くか考えています';
    if(a.lifeStage!=='act')return plan.reason;
    const hunger=a.hunger-(plan.kind==='meal'?38:0);
    const fatigue=100-a.energy+(plan.kind==='job'?6:plan.kind==='bath'?-37:plan.kind==='rest'?-21:0);
    const want=hunger>62?'近くで何か食べたい':fatigue>60?'足を休めたい':
      a.social>60&&a.friend?`${a.friend.name}に会って話したい`:plan.kind==='job'?'ひと息ついて、通りを歩きたい':'少し先の景色を見に行きたい';
    if(plan.kind==='shelter')return '雨が上がったら、また通りへ出たい';
    if(plan.kind==='travel')return plan.reason;
    return `このあと、${want}`;
  }

  function getVillagerActionText(v) {
    if(!v)return '';
    if(v.activityLabel)return v.activityLabel;
    if(v.kind==='grand_traveler'||v.kind==='kyoto_sakura'||v.kind==='snow_village'){
      if(v.x>=-108&&v.x<=24)return '渡月橋の海橋を渡って京都島と本島を行き来しています';
      if(v.x>=300&&v.x<=344)return '朱色の海橋を渡って雪見の温泉島へ向かっています';
      if(v.x<-108)return '桜と竹林の古都をのんびり散策しています';
      if(v.x>344)return '雪見の温泉渓谷島を湯めぐりしています';
      return '本島の通りを歩いて次の島へ向かっています';
    }
    const p=v.plan;
    if(v.lifeStage==='walk'||v.lifeStage==='queued'){
      if(v.inTransit)return `連絡橋を歩いて${districts.get(p.place.area)?.g.label||'次の島'}へ向かっています`;
      if(p.kind==='wake')return '玄関から朝の通りへ出ています';
      if(p.kind==='home')return `${p.place.label}の玄関へ帰っています`;
      return `${p.place.label}へ${v.running?'小走りで':'歩いて'}向かっています`;
    }
    if(v.lifeStage==='meet')return `${p.partner.name}を待っています`;
    return p?.act || '通りで次の行き先を考えています';
  }

  function residentMood(a) {
    if(a.asleepHome)return '眠っています';
    if(a.running)return '雨に慌てています';
    if(a.hunger>76)return 'お腹が空いています';
    if(a.energy<32)return '少しお疲れです';
    if(a.mood>72)return 'ご機嫌です';
    if(a.social>75)return '誰かと話したそうです';
    if(a.mood<37)return '元気が出ません';
    return '穏やかな気分です';
  }

  function prepareNavigation() {
    if(A.Scene.mainDetailed)rebuildFootpaths();
    H.LifeNavigation.init(walkable,cellCost);
    return H.LifeNavigation.prepareGrids();
  }

  H.Life = {
    villagers, crowdAgents, residents, districts,
    populateTown, prepareNavigation, updateLife, drawDetailedHuman, drawResidents, getVillagerActionText,
    closestWalkableCell, residentMood, residentIntent, notifyFirework, performingNoh,
    get thinkingCount() { return thinkingCount; },
  };
})();
