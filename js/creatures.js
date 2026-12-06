// Redesigned Voxel Sky Dragon, Articulated Golden Phoenix, Tancho Crane Flock, Ground/Sea Wildlife, Boats, Koinobori & Weather
(() => {
  'use strict';

  const H = (window.Hidamari = window.Hidamari || {});
  const { clamp, lerp, mix3, hexToRgb } = H.Math;
  const E = H.Engine;
  // Pre-allocated colour tables: nothing here is re-created per frame (avoids GC hitches).
  const _hexCache = new Map();
  const hexC = (h) => { let c = _hexCache.get(h); if (!c) { c = hexToRgb(h); _hexCache.set(h, c); } return c; };
  const FUKI_COLS = ['#2b5da8', '#d9382e', '#f2bc2e', '#faf6ec', '#6e4296'].map(hexToRgb);
  const SAK_COLS = ['#ffc2db', '#fff0f6', '#ffd8e8'].map(hexToRgb);
  const AUT_COLS = ['#e85d38', '#f5a638', '#cf382b'].map(hexToRgb);
  const PETAL_COLS = [[0, 0, 0], [0, 0, 0], [0, 0, 0]];
  const A = H.Arch;
  const { SX, SZ, SEA_Y, canStepBetween, canWalkAt, isInsideBuildingCollider, sampleExactGroundY } = E;

  // Mythical Sky Creatures (calibrated for spacious 320x320 Fantastical Archipelago!)
  const SKY_DRAGON = { angle: 0.4, speed: 0.052, cx: 158, cz: 157, radX: 88, radZ: 72, baseY: 94 };
  const SKY_PHOENIX = { angle: 3.55, speed: 0.14, cx: 160, cz: 162, radX: 74, radZ: 60, baseY: 53 };
  const SKY_WHALE = { angle: 2.05, speed: 0.055, cx: 160, cz: 156, radX: 98, radZ: 80, baseY: 60 };

  // Dancing Luminous Spirit Fireflies & Circling Paper Origami Cranes!
  const SPIRIT_FIREFLIES = Array.from({ length: 38 }, (_, i) => ({
    bx: 64 + ((i * 53) % 192),
    bz: 84 + ((i * 47) % 140),
    by: 7.4 + (i % 6) * 1.4,
    phase: i * 1.37,
    rad: 3.2 + (i % 4) * 1.4,
    col: hexToRgb(['#98ffde', '#ffe888', '#c8a6ff', '#92f2ff', '#ffb8e0'][i % 5]),
  }));
  // Ground & Sea Wildlife (positioned cleanly on verified dry landmarks across 320x320!)
  const WHITE_FOXES = [
    { name: '岬の白狐・コハク',     hx: 222, hz: 204, x: 222, z: 204, tx: 222, tz: 204, y: 7.0, yaw: -0.4, wait: 1.4 },
    { name: '禅寺の白狐・シラユキ', hx: 92,  hz: 160, x: 92,  z: 160, tx: 92,  tz: 160, y: 6.0, yaw: 0.8,  wait: 2.0 },
  ];
  const DEER_HERD = [
    { name: '桜堤の牡鹿',   hx: 112, hz: 182, x: 112, z: 182, tx: 112, tz: 182, y: 6.0,  yaw: 0.6,  wait: 1.5, antler: true },
    { name: '東運河の鹿',   hx: 194, hz: 156, x: 194, z: 156, tx: 194, tz: 156, y: 6.0,  yaw: -1.0, wait: 2.2, antler: true },
    { name: '山里の小鹿',   hx: 214, hz: 100, x: 214, z: 100, tx: 214, tz: 100, y: 10.0, yaw: 1.8,  wait: 1.0, antler: false },
    { name: '千本鳥居の牡鹿', hx: 182, hz: 120, x: 182, z: 120, tx: 182, tz: 120, y: 18.0, yaw: -0.4, wait: 1.8, antler: true },
    { name: '参道の手水鹿', hx: 190, hz: 124, x: 190, z: 124, tx: 190, tz: 124, y: 18.0, yaw: 1.1,  wait: 2.5, antler: false },
    { name: '五重塔の鹿',   hx: 186, hz: 76,  x: 186, z: 76,  tx: 186, tz: 76,  y: 32.0, yaw: 0.3,  wait: 1.2, antler: true },
    { name: '総本山の小鹿', hx: 198, hz: 74,  x: 198, z: 74,  tx: 198, tz: 74,  y: 32.0, yaw: -1.5, wait: 2.0, antler: false },
  ];
  const STREET_CATS = [
    { name: '茶寮の三毛猫・タマ',   hx: 112, hz: 152, x: 112, z: 152, tx: 112, tz: 152, y: 6.0, yaw: 0.5,  wait: 2.4, kind: 'calico' },
    { name: '朝市の茶トラ・ミカン', hx: 134, hz: 156, x: 134, z: 156, tx: 134, tz: 156, y: 5.3, yaw: -0.8, wait: 1.6, kind: 'tabby' },
    { name: '藍染横丁の黒猫・クロ', hx: 182, hz: 142, x: 182, z: 142, tx: 182, tz: 142, y: 6.0, yaw: 1.3,  wait: 2.9, kind: 'black' },
    { name: '能舞台の白猫・モチ',   hx: 218, hz: 184, x: 218, z: 184, tx: 218, tz: 184, y: 6.0, yaw: -1.4, wait: 2.1, kind: 'white' },
    { name: '温泉の三毛猫・ユズ',   hx: 116, hz: 122, x: 116, z: 122, tx: 116, tz: 122, y: 6.0, yaw: 0.2,  wait: 3.0, kind: 'calico' },
    { name: '運河の白黒猫・ハチ',   hx: 146, hz: 198, x: 146, z: 198, tx: 146, tz: 198, y: 6.0, yaw: -0.5, wait: 1.8, kind: 'black' },
  ];
  const SHIBA_DOGS = [
    { name: '運河の赤柴・マメ',   hx: 146, hz: 170, x: 146, z: 170, tx: 146, tz: 170, y: 6.0, yaw: 0.4,  wait: 1.6, coat: 'red' },
    { name: '東通りの黒柴・クロスケ', hx: 174, hz: 185, x: 174, z: 185, tx: 174, tz: 185, y: 6.0, yaw: -1.1, wait: 2.2, coat: 'black' },
    { name: '西町の白柴・ユキ',   hx: 126, hz: 200, x: 126, z: 200, tx: 126, tz: 200, y: 6.0, yaw: 1.4,  wait: 1.2, coat: 'cream' },
    { name: '商店街の赤柴・コタロウ', hx: 194, hz: 210, x: 194, z: 210, tx: 194, tz: 210, y: 6.0, yaw: -0.6, wait: 2.5, coat: 'red' },
  ];
  const ONSEN_MONKEYS = [
    { x: 106.4, y: 12.15, z: 94.2, yaw: 0.7 },
    { x: 113.6, y: 12.15, z: 95.6, yaw: -1.1 },
  ];

  const KOI_FISH = Array.from({ length: 32 }, (_, i) => {
    const isRiver = i < 10;
    const isCanal = i >= 22;
    const cz = isRiver ? (104 + i * 5.2) : (isCanal ? (142 + (i - 22) * 8.4) : (171 + (i - 10) * 3.0));
    const cx = isRiver ? (160 + Math.sin((cz - 91) * 0.055) * 4.5) : (isCanal ? (156 + ((i % 3) * 4.0)) : (168 + ((i % 3) - 1) * 4.2));
    return {
      isRiver, isCanal,
      cx, cz,
      rad: isRiver ? (1.5 + (i % 3) * 0.45) : (isCanal ? (1.8 + (i % 3) * 0.55) : (2.4 + (i % 3) * 0.75)),
      angle: i * 1.15,
      speed: 0.42 + (i % 3) * 0.14,
      yBase: isRiver ? 4.30 : (isCanal ? 4.68 : (SEA_Y - 0.55)),
      col1: hexToRgb(['#f05434', '#faf7f0', '#f5c842', '#e86846', '#f7f4ec', '#2c2e34'][i % 6]),
      col2: hexToRgb(['#ffffff', '#de382c', '#f59832', '#ffffff', '#f26a42', '#e84834'][i % 6]),
    };
  });
  const SUMMER_FIREFLIES = Array.from({ length: 32 }, (_, i) => {
    const zone = i % 3;
    const bx = zone === 0 ? (150 + (i % 2) * 20) : (zone === 1 ? 202 : 160);
    const bz = zone === 0 ? (146 + ((i * 7) % 76)) : (zone === 1 ? 110 : (i % 2 ? 134 : 92));
    const by = zone === 0 ? (6.8 + (i % 3) * 0.7) : (zone === 1 ? 18.2 : (zone === 2 && (i % 2) ? 6.5 : 18.5));
    return {
      bx, by, bz,
      rad: 2.2 + (i % 4) * 0.9,
      phase: i * 1.13,
      col: hexToRgb(i % 2 === 0 ? '#c8ff68' : '#e4ff88'),
    };
  });

  const SEA_TURTLE = { cx: 168, cz: 247, radX: 10.5, radZ: 5.8, angle: 0.4, speed: 0.22, samples: null };
  // All gliding boats use terrain-verified open-water closed routes recomputed on every world build/level-up!
  const GLIDING_BOATS = [
    { id: 'bay',    kind: 'ferry',   angle: 0.6,  cx: 160, cz: 259, radX: 7.0,   radZ: 10.5,  speed:  0.072, hasSail: false, samples: null },
    { id: 'lagoon', kind: 'ferry',   angle: 2.8,  cx: 160, cz: 289, radX: 17.0,  radZ: 6.8,   speed: -0.068, hasSail: false, samples: null },
    { id: 'outer1', kind: 'schooner',angle: 3.4,  cx: 160.0, cz: 160, radX: 182.0, radZ: 178.0, speed: -0.028, hasSail: true,  samples: null },
    { id: 'outer2', kind: 'schooner',angle: 0.25, cx: 160.0, cz: 160, radX: 194.0, radZ: 190.0, speed:  0.024, hasSail: true,  samples: null },
  ];
  const WATER_LANTERNS = Array.from({ length: 16 }, (_, i) => ({
    phase: i / 16, offset: ((i % 3) - 1) * 1.8, speed: 0.017 + (i % 3) * 0.004,
    col: hexToRgb(['#ffefa8', '#ffd29e', '#ffe0eb'][i % 3]),
  }));
  const WEATHER_PARTS = Array.from({ length: 210 }, (_, i) => ({
    x: 24 + (i * 37) % (SX - 48), y: 6 + (i * 23) % 48, z: 24 + (i * 53) % (SZ - 48),
    speed: 3.8 + (i % 5) * 1.0,
  }));

  const particles=new Array(360);
  let particleCount=0, particleCursor=0, particleFrame=0;

  function spawnParticle(p) {
    p.wait=0;
    if(particleCount<particles.length)particles[particleCount++]=p;
    else {particles[particleCursor]=p;particleCursor=(particleCursor+1)%particles.length;}
  }
  function spawnCelebrationBurst(cx, cy, cz, count = 24) {
    const cols = [hexToRgb('#ffe066'), hexToRgb('#ffb4cf'), hexToRgb('#8ceeff'), hexToRgb('#d6ff8a')];
    for (let i = 0; i < count; i++) {
      const th = Math.random() * Math.PI * 2, ph = Math.random() * Math.PI * 0.7, spd = 4.2 + Math.random() * 4.8;
      spawnParticle({
        kind: 'spark', x: cx, y: cy, z: cz,
        vx: Math.cos(th) * Math.sin(ph) * spd, vy: Math.cos(ph) * spd + 2.4, vz: Math.sin(th) * Math.sin(ph) * spd,
        life: 0, max: 1.2 + Math.random() * 0.6, s: 0.36, col: cols[i % cols.length],
      });
    }
  }
  function launchFirework(cx=158,cz=157){H.SkyFestival.launch(cx,cz);}

  // =========================================================================
  // OPEN-WATER NAVIGABLE MARINE GUARD (ZERO BOAT / TURTLE / KOI LAND CLIPPING!)
  // =========================================================================
  function isOpenWaterPoint(x, z, margin = 1.2, checkCargo = true) {
    const mCeil = Math.ceil(margin);
    const ix0 = Math.floor(x) - mCeil, ix1 = Math.floor(x) + mCeil;
    const iz0 = Math.floor(z) - mCeil, iz1 = Math.floor(z) + mCeil;
    for (let iz = iz0; iz <= iz1; iz++) {
      if (iz < 0 || iz >= SZ) continue;
      for (let ix = ix0; ix <= ix1; ix++) {
        if (ix < 0 || ix >= SX) continue;
        if (Math.hypot(ix + 0.5 - x, iz + 0.5 - z) > margin + 0.65) continue;
        const ci = iz * SX + ix;
        if (E.heightMap[ci] > 2) return false;
        if (E.bridgeGrid[ci]) return false;
        if (isInsideBuildingCollider(ix + 0.5, iz + 0.5, 0.3)) return false;
      }
    }
    const obs = A.Scene.marineObstacles;
    if (obs) {
      for (let i = 0; i < obs.length; i++) {
        const o = obs[i];
        if (Math.hypot(x - o.x, z - o.z) < o.r + margin) return false;
      }
    }
    if (checkCargo && A.Scene.cargoBoats) {
      for (let i = 0; i < A.Scene.cargoBoats.length; i++) {
        const cb = A.Scene.cargoBoats[i];
        if (Math.hypot(x - cb.x, z - cb.z) < 3.4 + margin) return false;
      }
    }
    const city=A.Scene.city;
    if (city?.count>1) {
      for (const dx of [-margin,0,margin]) for (const dz of [-margin,0,margin]) {
        const id=H.World.districtAt(city.level,x+dx,z+dz);
        if (id>0 || (id===0&&!A.Scene.mainDetailed)) return false;
      }
    }
    return true;
  }

  function isBoatHullClear(x, z, yaw, halfW = 1.35, halfL = 3.4, pad = 1.0) {
    const cy = Math.cos(yaw), sy = Math.sin(yaw);
    // Check center, bow, stern, port, and starboard points of the oriented hull!
    const pts = [
      [x, z],
      [x + sy * halfL, z + cy * halfL],
      [x - sy * halfL, z - cy * halfL],
      [x + cy * halfW, z - sy * halfW],
      [x - cy * halfW, z + sy * halfW],
    ];
    for (let i = 0; i < pts.length; i++) {
      if (!isOpenWaterPoint(pts[i][0], pts[i][1], pad, true)) return false;
    }
    return true;
  }

  function buildOuterBoatLoop(boat,bounds) {
    const {minX,maxX,minZ,maxZ}=bounds;
    const clearance=boat.id==='outer1'?26:38;
    const radius=clearance+8;
    const width=maxX-minX,depth=maxZ-minZ;
    const arc=radius*Math.PI/2;
    const length=2*(width+depth)+4*arc;
    const pieces=[
      [width,t=>[minX+t*width,minZ-radius]],
      [arc,t=>[maxX+radius*Math.sin(t*Math.PI/2),minZ-radius*Math.cos(t*Math.PI/2)]],
      [depth,t=>[maxX+radius,minZ+t*depth]],
      [arc,t=>[maxX+radius*Math.cos(t*Math.PI/2),maxZ+radius*Math.sin(t*Math.PI/2)]],
      [width,t=>[maxX-t*width,maxZ+radius]],
      [arc,t=>[minX-radius*Math.sin(t*Math.PI/2),maxZ+radius*Math.cos(t*Math.PI/2)]],
      [depth,t=>[minX-radius,maxZ-t*depth]],
      [arc,t=>[minX-radius*Math.cos(t*Math.PI/2),minZ-radius*Math.sin(t*Math.PI/2)]],
    ];
    const count=Math.ceil(length/9);
    if (boat.routeBounds===bounds) return;
    const previous=boat.samples?sampleClosedRoute(boat.samples,boat.angle,boat.speed):null;
    boat.samples=Array.from({length:count},(_,i)=>{
      let distance=length*i/count;
      for (const [span,at] of pieces) {
        if (distance<=span) return at(distance/span);
        distance-=span;
      }
      return [minX,minZ-radius];
    });
    if (previous) {
      let closest=Infinity, index=0;
      for (let i=0;i<count;i++) {
        const p=boat.samples[i], d=(p[0]-previous.x)**2+(p[1]-previous.z)**2;
        if (d<closest) {closest=d;index=i;}
      }
      boat.angle=index/count*Math.PI*2;
    }
    boat.routeBounds=bounds;
    boat.speed=Math.sign(boat.speed)*Math.PI*2*(boat.id==='outer1'?3.2:2.7)/length;
  }

  function buildValidatedBoatLoop(boat) {
    const count=80;
    boat.samples=null;
    if (!A.Scene.mainDetailed) return;
    for (let radius=1;radius>=0.32;radius-=0.12) {
      const points=Array.from({length:count},(_,i)=>{
        const a=i/count*Math.PI*2;
        return [boat.cx+Math.cos(a)*boat.radX*radius,boat.cz+Math.sin(a)*boat.radZ*radius];
      });
      const clear=points.every(([x,z],i)=>{
        const [nx,nz]=points[(i+1)%count], direction=Math.sign(boat.speed);
        const yaw=Math.atan2((nx-x)*direction,(nz-z)*direction);
        return isBoatHullClear(x,z,yaw,1.35,3.7,1.1) &&
          isBoatHullClear((x+nx)/2,(z+nz)/2,yaw,1.35,3.7,1.1);
      });
      if (clear) {boat.samples=points;return;}
    }
  }

  function sampleClosedRoute(samples, angle, speed) {
    const N = samples.length;
    const norm = (((angle / (Math.PI * 2)) % 1) + 1) % 1;
    const f = norm * N;
    const i0 = Math.floor(f) % N;
    const i1 = (i0 + 1) % N;
    const u = f - Math.floor(f);
    const x = lerp(samples[i0][0], samples[i1][0], u);
    const z = lerp(samples[i0][1], samples[i1][1], u);
    const iPrev = (i0 - 1 + N) % N;
    const iNext = (i1 + 1) % N;
    const sign = speed >= 0 ? 1 : -1;
    const dx = (samples[iNext][0] - samples[iPrev][0]) * sign;
    const dz = (samples[iNext][1] - samples[iPrev][1]) * sign;
    return { x, z, yaw: Math.atan2(dx, dz) };
  }

  function rebuildMarineRoutes() {
    for (const boat of GLIDING_BOATS) {
      if (boat.hasSail) buildOuterBoatLoop(boat,A.Scene.city.bounds);
      else buildValidatedBoatLoop(boat);
    }
    // Validate Sea Turtle loop inside open lagoon water
    const tn = 48, tPts = [];
    for (let i = 0; i < tn; i++) {
      const a = (i / tn) * Math.PI * 2;
      let tx = SEA_TURTLE.cx + Math.cos(a) * SEA_TURTLE.radX;
      let tz = SEA_TURTLE.cz + Math.sin(a) * SEA_TURTLE.radZ;
      if (!isOpenWaterPoint(tx, tz, 1.8, false)) {
        for (let sh = 0.85; sh >= 0.1; sh -= 0.15) {
          const cx2 = SEA_TURTLE.cx + Math.cos(a) * SEA_TURTLE.radX * sh;
          const cz2 = SEA_TURTLE.cz + Math.sin(a) * SEA_TURTLE.radZ * sh;
          if (isOpenWaterPoint(cx2, cz2, 1.8, false)) { tx = cx2; tz = cz2; break; }
        }
      }
      tPts.push([tx, tz]);
    }
    SEA_TURTLE.samples = tPts;

    // The upper pools have their own koi. The original school swims in the wide port canal and the outer lagoon.
    for (const [i,k] of KOI_FISH.entries()) {
      const bank = i % 2 ? 1 : -1;
      k.cx = k.isRiver ? 160 + bank * 3.5 : 160 + bank * 5.0;
      k.cz = k.isRiver ? 142 + i * 8.65 : 249 + Math.floor((i - 10) / 2) * 2.2;
      k.rad = k.isRiver ? 1.3 + (i % 3) * 0.44 : 1.65;
    }
  }

  function snapshotMarineRoutes() {
    rebuildMarineRoutes();
    return {boats:GLIDING_BOATS.map(b=>b.hasSail?null:b.samples), turtle:SEA_TURTLE.samples,
      koi:KOI_FISH.map(({cx,cz,rad})=>({cx,cz,rad}))};
  }

  function restoreMarineRoutes(routes) {
    GLIDING_BOATS.forEach((b,i)=>{
      if(b.hasSail)buildOuterBoatLoop(b,A.Scene.city.bounds);
      else b.samples=routes.boats[i];
    });
    SEA_TURTLE.samples=routes.turtle;
    KOI_FISH.forEach((k,i)=>Object.assign(k,routes.koi[i]));
  }

  function snapCreaturesToGround(rebuild=true) {
    const snap = (arr, fb) => {
      for (const a of arr) {
        const cell = H.Life.closestWalkableCell(a.hx, a.hz, 8);
        if (cell >= 0) {
          a.x = a.tx = (cell % SX) + 0.5;
          a.z = a.tz = Math.floor(cell / SX) + 0.5;
        }
        a.y = sampleExactGroundY(a.x, a.z, fb);
      }
    };
    snap(WHITE_FOXES, 6.0);
    snap(DEER_HERD, 6.0);
    snap(STREET_CATS, 6.0);
    snap(SHIBA_DOGS, 6.0);
    if(rebuild)rebuildMarineRoutes();
  }

  // =========================================================================
  // 1) Two eastern guardians share the measured three-island sky corridor.
  const DRAGON_FLIGHT_BOUNDS=Object.freeze({minX:-720,maxX:730,minZ:-110,maxZ:450});
  const DRAGONS=H.SkySimulation.dragons;
  const DRAGON_PALETTES=[['#4c8a7e','#bed8d0','#e4eeea','#d9b15a','#2f625c','#ffe27a','#233036','#dceee8','#bd923c'],
    ['#93b9ce','#c9dce8','#f1eae0','#c5c4a0','#58798f','#b7e5ee','#263e54','#ddeaf1','#999e9d'],
    ['#9c5d48','#d6b5a1','#f0dfc4','#d7b25a','#864c45','#f2d28a','#423743','#e6cdb3','#b78e50']].map(p=>p.map(hexC));
  const DRAGON_POSES=Array.from({length:81},()=>new Float64Array(3));
  const DRAGON_PROBE=new Float64Array(3);
  function sampleDragonSpine(t,segment=0,out=DRAGON_PROBE,variant=0,stepLen=0.92){
    if(!H.SkySimulation.initialize()||!DRAGONS[variant])return out;
    return H.SkySimulation.historyPoint(DRAGONS[variant],segment*stepLen,out);
  }
  function drawSkyDragon(pushD,dynamicLights,dt,t,nightFactor,variant=0,camPos=null) {
    const [jade,celadon,pearl,gold,mane,eye,ink,mist,goldDark]=DRAGON_PALETTES[variant];
    const headP=sampleDragonSpine(t,0,DRAGON_PROBE,variant,0.92);
    const camDist=camPos?Math.hypot(headP[0]-camPos[0],headP[1]-camPos[1],headP[2]-camPos[2]):120;
    const farLod=camDist>290;
    const segCount=farLod?46:76;
    const stepLen=farLod?1.48:0.94;
    for(let k=0;k<=segCount;k++)sampleDragonSpine(t,k,DRAGON_POSES[k],variant,stepLen);
    for(let k=0;k<segCount;k++) {
      const p=DRAGON_POSES[k],q=DRAGON_POSES[k+1],dx=p[0]-q[0],dy=p[1]-q[1],dz=p[2]-q[2];
      const len=Math.hypot(dx,dy,dz),yaw=Math.atan2(dx,dz),pitch=-Math.atan2(dy,Math.hypot(dx,dz)),roll=Math.sin(t*.74-k*.20)*.12;
      const cy=Math.cos(yaw),sy=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch),cr=Math.cos(roll),sr=Math.sin(roll);
      const xx=cy*cr+sy*sp*sr,xy=-cy*sr+sy*sp*cr,xz=sy*cp,yx=cp*sr,yy=cp*cr,yz=-sp,zx=-sy*cr+cy*sp*sr,zy=sy*sr+cy*sp*cr,zz=cy*cp;
      const box=(x,y,z,w,h,d,col,emit=.035,ay=0,ap=0,ar=0)=>{
        const head=k===0?1.38:1;x*=head;y*=head;z*=head;
        pushD(p[0]+xx*x+xy*y+xz*z,p[1]+yx*x+yy*y+yz*z,p[2]+zx*x+zy*y+zz*z,w*head,h*head,d*head,yaw+ay,pitch+ap,roll+ar,col,emit);
      };
      if(k===0) {
        // Sculpted pearl-white Eastern dragon head matching dragon.jpg
        box(0,.14,.14,1.68,1.36,2.08,pearl);box(0,.02,1.52,1.22,.76,1.56,pearl);
        box(0,.22,2.16,0.96,.42,.64,celadon);box(0,-.48,1.32,1.08,.28,1.66,celadon);
        box(0,-.30,2.10,.96,.12,.58,ink);box(0,.62,.62,1.42,.22,.82,celadon);
        box(0,.70,.12,1.28,.22,.78,jade);
        for(const side of [-1,1]) {
          // Pronounced sculpted brow ridge & luminous golden eye
          box(side*.76,.32,.78,.16,.32,.46,eye,1.35);box(side*.86,.32,.84,.05,.22,.12,ink);
          box(side*.64,.58,1.02,.46,.18,.78,pearl,0,side*.20,0,side*.18);
          box(side*.34,.36,2.38,.16,.11,.08,ink);
          for(let j=0;j<3;j++)box(side*(.22+j*.22),-.34,2.24,.09,.16,.09,pearl);
          // Twin curved branching burnished-gold deer antlers (dragon.jpg!)
          for(let j=0;j<9;j++)box(side*(.52+j*.055),.84+j*.18,-.28-j*.12,.18,.25,.18,j%2?gold:goldDark,0,0,-.14,side*.14);
          for(let j=0;j<5;j++)box(side*(.74+j*.15),1.58+j*.13,-.64-j*.07,.19,.18,.16,gold);
          for(let j=0;j<4;j++)box(side*(.88-j*.05),2.12+j*.14,-.98-j*.10,.14,.19,.15,gold);
          // 6 layered flowing sea-teal mane locks fanning backwards around the neck
          for(let lock=0;lock<8;lock++)for(let j=0;j<6;j++) {
            box(side*(.74+lock*.08+j*.07),.50-lock*.21+Math.sin(t*1.0+j*.6+lock)*.07,-.38-j*.36,.27-j*.04,.22,.48,j===0?jade:mane,0,side*.18,-.10);
          }
          // Long sinuous sea-teal whiskers sweeping gracefully back
          for(let j=0;j<24;j++) {
            const u=j/23;
            box(side*(.64+u*2.15),-.16+Math.sin(u*4.2+t*.85+side)*.16,1.68-u*2.65,.11,.10,.34,mane,0,side*-.52);
          }
        }
        // Sculpted goatee beard
        for(let j=0;j<7;j++)box(Math.sin(j*.55+t*.7)*.14,-.64-j*.11,.94-j*.18,.15,.16,.26,mane);
      } else {
        const u=k/(segCount-1),r=1.38*(k<4?.95+k*.036:Math.max(.12,1.12*(1-(u-.14)*1.04)));
        // Pearl-white belly flanks + jade-teal dorsal upper body + ribbed antique-gold ventral belly plates
        box(0,-.08*r,-len*.4,1.42*r,1.02*r,len+.64,pearl);
        box(0,.34*r,-len*.4,1.26*r,.56*r,len+.66,jade);
        box(0,-.52*r,-len*.4,1.06*r,.30*r,len+.24,k%2===0?gold:goldDark);
        // Sculpted celadon-jade side scale plates
        for(const side of [-1,1]) {
          box(side*.68*r,.16*r,-len*.32,.18*r,.46*r,len*.78,k%2===0?celadon:jade,0,side*.14);
        }
        // Individually staggered jade/pearl scales around the cylindrical skin (LOD-scaled for 60fps).
        if(!farLod && k%2===0) {
          for(let ring=0;ring<8;ring++) {
            const a=ring*Math.PI/4+(k%4)*.18;
            box(Math.cos(a)*.71*r,.03*r+Math.sin(a)*.56*r,-len*.42,
              .26*r,.16*r,len*.58,(ring+k)%5===0?gold:(ring%2?celadon:jade),0,0,0,a);
          }
        }
        // Continuous serrated golden dorsal spine ridge along the entire back (dragon.jpg!)
        box(0,.82*r,-len*.42,.18*r,.58*r,.52,k%3===0?goldDark:gold,0,0,-.36);
        // 4 Muscular jade-teal limbs with elbow mane tufts & 3 curved claws
        const limbA=Math.round(segCount*0.23), limbB=Math.round(segCount*0.62);
        if(k===limbA||k===limbB)for(const side of [-1,1]) {
          const sway=Math.sin(t*.95+k)*.20;
          box(side*.96*r,-.42*r,-.18,.46*r,.42*r,1.06*r,jade,0,side*.28,.34+sway);
          box(side*1.12*r,-.56*r,-.62,.24*r,.26*r,.52*r,mane,0,side*.22,-.22);
          box(side*1.18*r,-.96*r,.12,.34*r,.92*r,.36*r,jade,0,0,-.24,side*.18);
          box(side*1.22*r,-1.36*r,.42,.64*r,.26*r,.64*r,mane);
          for(let toe=0;toe<3;toe++) {
            box(side*(1.00+toe*.21)*r,-1.44*r,.78,.13*r,.14*r,.56*r,jade,0,(toe-1)*.15);
            box(side*(1.00+toe*.21)*r,-1.51*r,1.06,.10*r,.12*r,.20*r,pearl);
          }
        }
        // Flowing sculpted sea-teal & jade cloud tail plume
        if(k>segCount-12)for(const side of [-1,1]) {
          box(side*(segCount-k)*.095,.20+Math.sin(t*.85-k*.32)*.16,-.82,.18,.24,1.65,k%2?mane:jade,0,side*.18,-.12);
        }
      }
    }
    // Delicate golden stardust & translucent cloud-mist wake (shimmers softly with Bloom!)
    const temp=DRAGON_POSES[segCount];
    for(let k=0;k<18;k++) {
      sampleDragonSpine(t,segCount+2+k*0.9,temp,variant,stepLen);const a=k*2.4+t*.18,fade=(1-k/19),size=.07+fade*.10;
      pushD(temp[0]+Math.sin(a)*1.45,temp[1]+Math.cos(a)*.85,temp[2]+Math.cos(a)*1.1,size,size,size,a,0,0,k%2?gold:pearl,.65*fade);
      if(k%3===0)pushD(temp[0],temp[1]-.55,temp[2],.62*fade,.24*fade,1.05*fade,a,0,0,mist,.08);
    }
    const p=DRAGON_POSES[0],q=DRAGON_POSES[1],len=Math.hypot(p[0]-q[0],p[2]-q[2]);
    const px=p[0]+(p[0]-q[0])/len*4.4,pz=p[2]+(p[2]-q[2])/len*4.4;
    pushD(px,p[1]+.72,pz,.56,.56,.56,t*.35,.2,0,gold,.38);
    if(nightFactor>.25)dynamicLights.push({x:px,y:p[1]+.72,z:pz,r:1.0,g:.84,b:.46,rad:11,int:.38*nightFactor});
  }

  // =========================================================================
  // 2) REDESIGNED ARTICULATED GOLDEN PHOENIX (鳳凰 — Layered Swept Wings & Silky Ribbon Tails!)
  // =========================================================================
  function drawGoldenPhoenix(pushD,lights,dt,t,night,variant=0){
    H.SkySimulation.initialize();const phoenix=H.SkySimulation.birds.filter(a=>a.species==='phoenix')[variant];
    if(phoenix)H.SkyLife.drawOne(pushD,phoenix,H.SkySimulation.time);
  }

  function drawCat(pushD, x, y, z, yaw, kind, t, curled = false, scale = 0.88) {
    const cy = Math.cos(yaw), sy = Math.sin(yaw);
    const baseHex = kind === 'black' ? '#26252b' : (kind === 'tabby' ? '#d98a42' : '#fffdf7');
    const spotHex = kind === 'tabby' ? '#a65c24' : (kind === 'calico' ? '#d97832' : (kind === 'black' ? '#36343d' : '#f2ede0'));
    const baseC = hexToRgb(baseHex), spotC = hexToRgb(spotHex), earP = hexToRgb('#f5a6b8');
    const wag = Math.sin(t * 3.4 + x) * 0.35;
    if (curled) {
      const br = 1.0 + Math.sin(t * 2.4 + x) * 0.05;
      pushD(x, y + 0.16 * scale, z, 0.56 * scale, 0.28 * scale * br, 0.54 * scale, yaw, 0, 0, baseC);
      pushD(x + cy * 0.14 * scale, y + 0.22 * scale, z - sy * 0.14 * scale, 0.24 * scale, 0.22 * scale, 0.24 * scale, yaw, 0, 0, spotC);
      pushD(x + sy * 0.24 * scale, y + 0.26 * scale, z + cy * 0.24 * scale, 0.30 * scale, 0.26 * scale, 0.30 * scale, yaw, 0, 0, baseC);
      pushD(x + sy * 0.20 * scale - cy * 0.10 * scale, y + 0.42 * scale, z + cy * 0.20 * scale + sy * 0.10 * scale, 0.08 * scale, 0.12 * scale, 0.08 * scale, yaw, 0, 0, kind === 'black' ? baseC : earP);
      pushD(x + sy * 0.20 * scale + cy * 0.10 * scale, y + 0.42 * scale, z + cy * 0.20 * scale - sy * 0.10 * scale, 0.08 * scale, 0.12 * scale, 0.08 * scale, yaw, 0, 0, kind === 'black' ? baseC : earP);
      pushD(x - sy * 0.30 * scale, y + 0.18 * scale, z - cy * 0.30 * scale, 0.12 * scale, 0.12 * scale, 0.42 * scale, yaw + 0.9 + wag * 0.4, 0, 0, spotC);
      if (kind === 'calico') {
        const charcoal=hexToRgb('#474143');
        pushD(x-cy*0.17*scale, y+(0.16+0.14*br)*scale, z+sy*0.17*scale,
          0.18*scale, 0.027*scale, 0.22*scale, yaw, 0, 0, charcoal);
        pushD(x+(sy*0.24+cy*0.085)*scale, y+0.394*scale, z+(cy*0.24-sy*0.085)*scale,
          0.12*scale, 0.047*scale, 0.16*scale, yaw, 0, 0, charcoal);
        for (const side of [-1,1]) pushD(x+(sy*0.397+side*cy*0.064)*scale, y+0.238*scale,
          z+(cy*0.397-side*sy*0.064)*scale, 0.059*scale, 0.02*scale, 0.016*scale, yaw, 0, 0, charcoal);
      }
    } else {
      const legSw = Math.sin(t * 8.0 + x) * 0.35;
      pushD(x, y + 0.32 * scale, z, 0.34 * scale, 0.30 * scale, 0.68 * scale, yaw, 0, 0, baseC);
      if (kind === 'calico' || kind === 'tabby') pushD(x, y + 0.36 * scale, z, 0.36 * scale, 0.16 * scale, 0.28 * scale, yaw, 0, 0, spotC);
      pushD(x + sy * 0.38 * scale, y + 0.50 * scale, z + cy * 0.38 * scale, 0.32 * scale, 0.30 * scale, 0.32 * scale, yaw, 0, 0, baseC);
      pushD(x + sy * 0.34 * scale - cy * 0.10 * scale, y + 0.70 * scale, z + cy * 0.34 * scale + sy * 0.10 * scale, 0.08 * scale, 0.14 * scale, 0.08 * scale, yaw, 0, 0, earP);
      pushD(x + sy * 0.34 * scale + cy * 0.10 * scale, y + 0.70 * scale, z + cy * 0.34 * scale - sy * 0.10 * scale, 0.08 * scale, 0.14 * scale, 0.08 * scale, yaw, 0, 0, earP);
      pushD(x - sy * 0.44 * scale, y + 0.52 * scale, z - cy * 0.44 * scale, 0.10 * scale, 0.42 * scale, 0.10 * scale, yaw + wag, -0.35, 0, spotC);
      for (const lx of [-0.11, 0.11]) for (const lz of [-0.22, 0.22]) {
        const s = (lx * lz > 0) ? legSw : -legSw;
        pushD(x + cy * lx * scale + sy * lz * scale, y + 0.14 * scale, z - sy * lx * scale + cy * lz * scale, 0.10 * scale, 0.28 * scale, 0.10 * scale, yaw, s, 0, baseC);
      }
    }
  }


  const FOAM_COLORS = [hexToRgb('#f2faf8'), hexToRgb('#d0f2ee'), hexToRgb('#ffffff')];
  const KOI_PATTERNS = [
    ['#f0e7d4', '#c64b32'], ['#e3a851', '#f5d7a0'], ['#e6dfd2', '#303e43'], ['#f05f37', '#f4dcc1'],
  ].map(pair => pair.map(hexToRgb));

  function drawFoam(pushD, x, y, z, dx, dz, size, phase, mode, t) {
    const seaWave = mode === 0 ? Math.sin(x * 0.16 + t * 1.2) * 0.055 + Math.cos(z * 0.14 - t * 0.95) * 0.045
      : mode === 1 ? Math.sin((x + z) * 0.55 - t * 2.2) * 0.020 : 0;
    const u = (t * (mode === 0 ? 0.58 : 0.83) + phase - Math.floor(phase)) % 1;
    const swell = Math.sin(u * Math.PI);
    if (swell < 0.22) return;
    const yaw = Math.atan2(dx, dz);
    for (let i = 0; i < 3; i++) {
      const w = size * (0.19 + 0.095 * ((i + 1) % 3)) * (0.5 + swell * 0.5);
      const advance = (0.30 - u * 0.56 - i * 0.071) * size;
      const spread = (i - 1) * 0.28 * size;
      const px = x + dx * advance + dz * spread;
      const pz = z + dz * advance - dx * spread;
      const py = y + seaWave + 0.045 + i * 0.036 + (size > 1.3 ? Math.sin(u * Math.PI) * i * 0.097 : 0);
      pushD(px, py, pz, w, 0.05 + swell * 0.055 * size, w * 0.57, yaw, 0, 0, FOAM_COLORS[i], 0.22);
    }
  }

  const attractionColors={
    cedar:hexToRgb('#a3774c'),hull:hexToRgb('#654936'),roof:hexToRgb('#4b6265'),
    gold:hexToRgb('#eed18b'),cream:hexToRgb('#e9dfc0'),creamLight:hexToRgb('#ffe7ac'),
    nightGold:hexToRgb('#eced8b'),jade:hexToRgb('#a8e7c6'),foam:hexToRgb('#c5e8e6'),
    mist:hexToRgb('#c5d4d6'),ash:hexToRgb('#a6a29a'),flame:hexToRgb('#f18645'),
    blue:hexToRgb('#34464b'),red:hexToRgb('#954e3f'),green:hexToRgb('#3d6d56'),
  };

  const scenicColors={
    wood:hexToRgb('#b78a57'),hull:hexToRgb('#815a3e'),inside:hexToRgb('#624733'),
    edge:hexToRgb('#d0aa72'),wake:hexToRgb('#bce6e6'),torch:hexToRgb('#f3a04f'),
    core:hexToRgb('#ffca67'),smoke:hexToRgb('#f1eee4'),clay:hexToRgb('#a46a51'),
    skin:hexToRgb('#ebc0a1'),hair:hexToRgb('#412d2d'),
    clothes:['#ad73ab','#4e769c','#8c5181','#628c85','#ac637c'].map(hexToRgb),
  };
  const actorWardrobe=new Map();

  function scenicActor(pushD,lights,item,x,y,z,yaw,t,detail) {
    const C=scenicColors,{role,index=0,seed}=item;
    const key=(seed+index*691)>>>0;
    let a=actorWardrobe.get(key);
    if(!a||a.scenicRole!==role) {
      a={id:key,scenicRole:role,role:role==='potter'?'builder':'resident',shirt:C.clothes[index%C.clothes.length],
        obi:C.edge,skin:C.skin,hair:C.hair,charStyle:role==='potter'?20:index%2?6:1,
        hatStyle:role==='boatman'?1:0,state:role==='potter'||role==='boatman'?'work':'sit',
        forceYukata:role==='diner',gesture:role==='diner'?'eat':null,carry:role==='diner'?'dango':null};
      if(actorWardrobe.size>128)actorWardrobe.clear();
      actorWardrobe.set(key,a);
    }
    if(detail) {
      H.Life.drawDetailedHuman(pushD,lights,x,y,z,yaw+Math.sin(t*1.53+index)*0.08,a,t+index*0.81,
        role==='boatman'?0.74:0.84);
    } else {
      const seated=role==='diner';
      pushD(x,y+(seated?0.37:0.65),z,0.43,0.61,0.29,yaw,0,0,a.shirt);
      pushD(x,y+(seated?0.86:1.13),z,0.34,0.36,0.35,yaw,0,0,C.skin);
      pushD(x,y+(seated?1.05:1.32),z,0.36,0.118,0.37,yaw,0,0,C.hair);
    }
  }

  function drawScenicAttraction(pushD,lights,a,t,eye) {
    const {x,y,z,kind,seed}=a,C=scenicColors,clock=t+(seed%17)*1.07;
    const far=eye&&Math.hypot(x-eye[0],z-eye[2])>67;
    const push=(px,py,pz,sx,sy,sz,col,yaw=0,emit=0,pitch=0,roll=0)=>
      pushD(px,py,pz,sx,sy,sz,yaw,pitch,roll,col,emit);
    if(kind==='scenicActor') scenicActor(pushD,lights,a,x,y,z,a.yaw,t,!far);
    if(kind==='scenicBoat') {
      const phase=clock*0.067+(a.offset??0), bz=z+Math.sin(phase)*a.length/2;
      const yaw=0.5*Math.PI*(1-Math.tanh(Math.cos(phase)*17));
      const sy=Math.sin(yaw),cy=Math.cos(yaw),by=y+0.145+Math.sin(clock*1.9)*0.033;
      const part=(u,h,v,dx,dy,dz,col,rel=0,emit=0,pitch=0)=>
        push(x+u*cy+v*sy,by+h,bz-u*sy+v*cy,dx,dy,dz,col,yaw+rel,emit,pitch);
      part(0,-0.03,0,1.63,0.30,3.66,C.hull);
      part(0,0.16,0,1.49,0.11,3.32,C.inside);
      for(const s of [-1,1]){
        part(s*0.783,0.25,0,0.145,0.41,3.53,C.hull);
        part(s*0.817,0.458,0,0.098,0.073,3.52,C.edge);
        part(0,0.04,s*1.91,1.14,0.23,0.62,C.hull);
        part(0,0.16,s*2.19,0.74,0.24,0.36,C.wood);
        part(s*0.81,0.192,s*1.51,0.37,0.26,0.61,C.wood,s*s*0.28);
      }
      for(const v of [-1.17,-0.47,0.32,1.04,1.52])part(0,0.25,v,1.45,0.14,0.265,C.wood);
      const rower={role:'boatman',index:1,seed};
      scenicActor(pushD,lights,rower,x-0.09*sy,by+0.32,bz-0.09*cy,yaw,t,!far);
      const sweep=0.71*Math.sin(t*2.46);
      const oarYaw=yaw+Math.PI/2+sweep;
      const reachX=Math.sin(oarYaw),reachZ=Math.cos(oarYaw);
      const ox=x+reachX*0.82,oz=bz+reachZ*0.82,oy=by+0.75+Math.cos(t*2.46)*0.13;
      push(ox,oy,oz,0.056,0.065,2.26,C.edge,oarYaw,0,0.38);
      push(ox+reachX*1.05,oy-0.41,oz+reachZ*1.05,0.21,0.067,0.42,C.wood,oarYaw,0,0.38);
      for(const s of [-1,1])for(let i=0;i<3;i++)
        part(s*(0.51+i*0.22),y-by+0.042,-2.23-i*0.43,0.095,0.02,0.36,C.wake,-s*0.22);
    } else if(kind==='scenicWheel') {
      const spin=clock*3.0;
      push(x,y,z,1.10,0.14,1.10,C.edge,spin);
      push(x,y+0.102,z,0.47,0.13,0.46,C.clay,spin);
      push(x,y+0.21,z,0.58,0.15,0.57,C.clay,spin+0.20);
      push(x,y+0.31,z,0.41,0.068,0.40,C.clay,spin);
      push(x,y+0.353,z,0.26,0.022,0.26,C.inside,spin);
    } else if(kind==='scenicKiln') {
      for(let i=0;i<5;i++) {
        const ht=0.38+(0.5+0.5*Math.sin(clock*11.3+i*1.77))*0.61;
        push(x+(i-2)*0.228,y+ht/2,z+Math.sin(i*4)*0.10,0.30,ht,0.42,i%2?C.torch:C.core,0,1.40);
      }
      const billows=8+Math.min(4,a.tier);
      for(let i=0;i<billows;i++) {
        const u=(clock*0.41+i/billows)%1;
        const size=0.17+u*0.32;
        push(a.smokeX+u*u*2.4,a.smokeY+u*(2.7+0.25*Math.sin(clock)),
          a.smokeZ+Math.sin(clock*0.84+i)*u*0.37,size,size*0.82,size,C.smoke,0.34*i,0.08);
      }
    }
  }

  function drawDistrictAttractions(pushD,dynamicLights,t,night,eye) {
    const C=attractionColors;
    for(const a of A.Scene.districtAttractions) {
      const {kind,x,y,z,seed,tier,length=10,width=2.6}=a;
      if(eye && Math.hypot(x-eye[0],z-eye[2])>(kind==='tram'?170:125))continue;
      if(kind.startsWith('scenic')) {
        drawScenicAttraction(pushD,dynamicLights,a,t,eye);
        continue;
      }
      const clock=t+(seed%17)*1.24;
      const size=1+Math.min(5,Math.max(0,tier-3))*0.06;
      const box=(px,py,pz,sx,sy,sz,color,emit=0,yaw=0,pitch=0,roll=0)=>
        pushD(px,py,pz,sx,sy,sz,yaw,pitch,roll,color,emit);
      if(kind==='boat'||kind==='fishing'||kind==='moatBoat') {
        const phase=clock*(kind==='moatBoat'?0.11:0.083);
        const yaw=Math.cos(phase)>=0?0:Math.PI;
        const bz=z+Math.sin(phase)*length/2;
        const by=y+0.12+Math.sin(clock*2.2)*0.055;
        const roll=Math.sin(clock*1.8)*0.039;
        const w=kind==='fishing'?1.58:1.33;
        box(x,by,bz,w,0.29,3.4,C.hull,0,yaw,0,roll);
        box(x,by+0.18,bz,w-0.17,0.14,3.14,C.cedar);
        for(const side of [-1,1]) {
          box(x+side*(w/2-0.04),by+0.21,bz,0.105,0.24,3.11,C.hull);
          box(x,by+0.19,bz+side*1.68,w*0.69,0.28,0.53,C.cedar,0,0,0.02);
          box(x+side*0.25,y+0.025,bz-(yaw===0?1:-1)*(1.96+side*0.20),0.11,0.024,0.53,C.foam,0,side*0.16);
        }
        const stern=bz-(yaw===0?0.57:-0.57);
        box(x,by+0.34,stern,0.81,0.17,0.30,C.hull);
        if(kind==='fishing') {
          box(x,by+0.47,bz-0.13,0.87,0.37,0.68,C.cedar);
          box(x+0.22,by+0.61,bz+0.44,0.28,0.30,0.37,C.gold);
          box(x-0.37,by+0.79,bz+0.46,0.084,1.25,0.08,C.hull);
        } else if(kind==='moatBoat') {
          box(x,by+0.51,stern,0.69,0.16,0.69,C.roof);
          box(x,by+0.62,stern,0.50,0.11,0.50,C.red);
          box(x-0.40,by+0.48,bz+0.52,0.19,0.31,0.19,C.creamLight,night*1.7);
        } else {
          box(x,by+0.57,stern,0.34,0.46,0.29,C.blue);
          box(x,by+0.91,stern,0.31,0.28,0.28,C.gold);
          box(x+0.29,by+0.54,bz+0.16,0.048,0.055,1.16,C.cedar,0,clock*0.57,0.12);
        }
      } else if(kind==='tram') {
        const step=clock*0.23,direction=Math.cos(step)>=0?1:-1;
        const tx=x+Math.sin(step)*length/2;
        box(tx,y+0.25,z,5.9,0.39,2.06,C.blue);
        box(tx,y+1.01,z,5.75,1.15,1.98,C.green);
        box(tx,y+1.96,z,5.68,0.84,1.94,C.cream);
        box(tx,y+2.51,z,5.99,0.24,2.09,C.hull);
        for(let j=-2;j<=2;j++) {
          box(tx+j*0.89,y+1.96,z,0.73,0.53,1.963,C.creamLight,night*1.08);
          if(j%2===0)box(tx+j*0.96,y+0.18,z,0.39,0.37,2.14,C.blue);
        }
        box(tx+direction*2.94,y+1.10,z,0.14,0.27,0.33,C.creamLight,night*1.6);
        if(night>0.2)dynamicLights.push({x:tx+direction*3.05,y:y+1.1,z,rad:9,r:1,g:0.81,b:0.50,int:night});
      } else if(kind==='fireflies'||kind==='willowisp') {
        if(night<0.13)continue;
        const soft=(night-0.13)/0.87, ghost=kind==='willowisp';
        for(let i=0;i<(ghost?4:(a.count??12));i++) {
          const p=clock*0.72+i*2.4;
          const s=(ghost?0.19:0.105)*(0.85+Math.sin(p*1.8)*0.21);
          box(x+Math.sin(p*0.70)*width,y+0.71+Math.sin(p*0.44)*0.55,
            z+Math.cos(p*0.45)*length/2,s,s,s,ghost?C.jade:C.nightGold,soft*1.8,p);
        }
      } else {
        const flame=kind==='kiln', splash=kind==='spray';
        if(flame) for(let i=0;i<5;i++) {
          const h=0.30+(0.5+Math.sin(clock*13+i*1.7)*0.5)*0.44;
          box(x+(i-2)*0.13,y+h/2,z,0.14,h,0.24,i%2?C.flame:C.gold,1.62);
        }
        for(let i=0;i<(flame?4:splash?10:7);i++) {
          const p=(clock*(splash?0.89:0.51)+i*0.149)%1;
          const h=splash?Math.sin(p*Math.PI)*0.92:p*(flame?3.2:2.5);
          const s=(0.22+0.22*p)*(1-p*0.63)*size;
          const px=x+(flame?p*p*1.55:Math.sin(i*2.74)*(splash?1.30:width/2)*p);
          const pz=z+(flame?-1.48:Math.cos(i*2.18)*(splash?0.62:width/2)*p);
          box(px,y+h+(flame?1.27:0.07),pz,s,s,s,flame?C.ash:splash?C.foam:C.mist,0,i*0.39);
        }
      }
    }
  }

  function drawDistrictWorks(pushD,t,eye) {
    const level=A.Scene.city?.level;
    const C=attractionColors;
    for(const work of A.Scene.districtWorks) {
      const {id,x,y,z,phase}=work;
      if(eye&&Math.hypot(x-eye[0],z-eye[2])>91)continue;
      const {age,since,next,tier}=H.World.districtProsperity(level,id);
      const step=(age-since)/(next-since);
      const put=(px,py,pz,sx,sy,sz,col,yaw=0)=>
        pushD(x+px,y+py,z+pz,sx,sy,sz,yaw,0,0,col);
      for(const side of [-1,1]) {
        put(side*1.55,0.48,-1.1,0.11,0.96,0.12,C.hull);
        put(side*1.55,0.64,0.73,0.11,1.28,0.12,C.hull);
        put(side*1.56,0.70,-0.21,0.088,0.095,1.88,C.cedar);
      }
      for(let i=0;i<Math.floor(3+step*9);i++) {
        put(-0.83+i%4*0.34,0.15+Math.floor(i/4)*0.19,-0.06,0.32,0.16,0.35,i%3===1?C.hull:C.cedar);
      }
      for(let i=0;i<Math.floor(step*8)+1;i++) {
        put((i%4-1.5)*0.37,0.15+Math.floor(i/4)*0.24,-0.76,0.35,0.224,0.47,i%2?C.ash:C.mist);
      }
      for(let i=0;i<3;i++) {
        const swing=Math.sin(t*2.0+phase+i*0.30);
        put((i-1)*0.45,1.35+swing*0.026,0.76+swing*0.088,0.36,0.31,0.052,
          [C.red,C.gold,C.green][(tier+i)%3]);
      }
      put(0,1.53,0.76,3.12,0.083,0.09,C.hull);
      if(step>0.54) put(0,0.88,-0.99,2.36,0.095,0.11,C.cedar);
    }
  }

  function updateAndDrawDynamic(pushD, dynamicLights, dt, t, nightFactor, worldState, SoundEngine, camPos = null, skyVP = null) {
    H.SkySimulation.update(dt);
    H.SkyFestival.update(dt,t,nightFactor,worldState,SoundEngine);
    // Advance animations
    SKY_DRAGON.angle += SKY_DRAGON.speed * dt;
    SKY_PHOENIX.angle += SKY_PHOENIX.speed * dt;
    SKY_WHALE.angle += SKY_WHALE.speed * dt;
    SEA_TURTLE.angle += SEA_TURTLE.speed * dt;
    for (const k of KOI_FISH) k.angle += k.speed * dt;
    for (const b of GLIDING_BOATS) b.angle += b.speed * dt;
    for (const wl of WATER_LANTERNS) wl.phase = (wl.phase + wl.speed * dt) % 1.0;

    // Update wandering ground wildlife safely (strictly stair-only & dry land!)
    const updateLand = (arr, spd, roam) => {
      for (const a of arr) {
        if (a.wait > 0) {
          a.wait -= dt;
          if (a.wait <= 0) {
            const nx = a.hx + (Math.random() - 0.5) * roam * 2;
            const nz = a.hz + (Math.random() - 0.5) * roam * 2;
            if (canWalkAt(nx, nz) && !isInsideBuildingCollider(nx, nz, 0.3)) { a.tx = nx; a.tz = nz; }
            else a.wait = 1.4;
          }
        } else {
          const dx = a.tx - a.x, dz = a.tz - a.z, d = Math.hypot(dx, dz);
          if (d < 0.4) a.wait = 2.4 + Math.random() * 3.0;
          else {
            const nx = a.x + (dx / d) * spd * dt, nz = a.z + (dz / d) * spd * dt;
            if (canWalkAt(nx, nz) && canStepBetween(a.x, a.z, nx, nz) && !isInsideBuildingCollider(nx, nz, 0.22)) {
              a.x = nx; a.z = nz; a.yaw = Math.atan2(dx, dz);
            } else a.wait = 1.6;
          }
        }
        a.y = lerp(a.y, sampleExactGroundY(a.x, a.z, a.y), 1 - Math.exp(-dt * 12));
      }
    };
    updateLand(WHITE_FOXES, 2.0, 5.5);
    updateLand(DEER_HERD, 1.5, 6.5);
    updateLand(STREET_CATS, 1.3, 4.2);
    updateLand(SHIBA_DOGS, 1.6, 5.0);

    // Rising Luminous Spirit Petals & Star Motes from Giant Ancient Spirit Sakura Trees!
    if (A.Scene.spiritTrees) {
      const spCols = [hexToRgb('#ffc4e6'), hexToRgb('#9ef8ff'), hexToRgb('#fff2a6')];
      for (const st of A.Scene.spiritTrees) {
        if (Math.random() < dt * 7.5) {
          const ang = Math.random() * Math.PI * 2, r = Math.random() * st.rad;
          spawnParticle({
            kind: 'spirit',
            x: st.x + Math.cos(ang) * r, y: st.y + (Math.random() - 0.5) * 3.5, z: st.z + Math.sin(ang) * r,
            vx: (Math.random() - 0.5) * 0.7, vy: 1.4 + Math.random() * 1.1, vz: (Math.random() - 0.5) * 0.7,
            life: 0, max: 2.8 + Math.random() * 1.2, s: 0.34,
            col: spCols[Math.floor(Math.random() * spCols.length)],
          });
        }
      }
    }

    // Particles: chimney smoke, onsen steam, waterfall splash, waterwheel splash, fireworks
    const hr = worldState.timeOfDay;
    if ((hr >= 6 && hr <= 9.5) || (hr >= 11.5 && hr <= 14.0) || (hr >= 16.5 && hr <= 21.0)) {
      for (const ch of A.Scene.chimneys) {
        if ((!ch.snow||!camPos||Math.hypot(ch.x-camPos[0],ch.z-camPos[2])<400) && Math.random() < dt * (ch.snow?.7:1.4)) {
          spawnParticle({ kind: 'smoke', x: ch.x, y: ch.y, z: ch.z, vx: 0.35, vy: 1.5, vz: 0.1, life: 0, max: 3.0, s: 0.52 });
        }
      }
    }
    let snowSteamBudget=12;
    for (const st of A.Scene.steamSpots) {
      if(st.profile==='soft-plume')continue;
      if(st.snow && (snowSteamBudget<=0 || (camPos&&Math.hypot(st.x-camPos[0],st.z-camPos[2])>460)))continue;
      if (Math.random() < dt * (st.snow ? (st.rate??4.5) : (worldState.season === 3 ? 13 : 8))) {
        if(st.snow)snowSteamBudget--;
        spawnParticle({ kind: 'steam', x: st.x + (Math.random() - 0.5) * (st.rad ?? 0.8) * 1.6, y: st.y, z: st.z + (Math.random() - 0.5) * (st.rad ?? 0.8) * 1.6, vx: (Math.random() - 0.5) * 0.28, vy: 1.7 + Math.random() * 0.7, vz: (Math.random() - 0.5) * 0.28, life: 0, max: 3.0, s: st.snow ? 0.78 : 0.62 });
      }
    }
    for (const ww of A.Scene.waterwheels) {
      if (Math.random() < dt * 12) {
        spawnParticle({ kind: 'splash', x: ww.x, y: ww.y - 2.0, z: ww.z + (Math.random() - 0.5) * 1.5, vx: (Math.random() - 0.5) * 1.4, vy: 1.8 + Math.random() * 1.1, vz: (Math.random() - 0.5) * 1.4, life: 0, max: 0.55, s: 0.28 });
      }
    }
    const tfx = A.Scene.themeFx;
    particleFrame++;
    for(let i=particleCount-1;i>=0;i--) {
      const p=particles[i];
      p.life+=dt;p.wait+=dt;
      if(p.life>=p.max){
        particles[i]=particles[--particleCount];
        particles[particleCount]=undefined;
        continue;
      }
      const distant=camPos&&((p.x-camPos[0])**2+(p.z-camPos[2])**2)>53**2;
      if(distant&&((i+particleFrame)&1))continue;
      const step=p.wait;p.wait=0;
      p.x+=p.vx*step;p.y+=p.vy*step;p.z+=p.vz*step;
      if(p.kind==='splash'||p.kind==='spark')p.vy-=7.2*step;
      else if(p.kind==='fw'){p.vx*=1-step*1.3;p.vz*=1-step*1.3;p.vy-=5*step;}
    }
    const effWeather = (tfx && tfx.snow) ? 'snow' : (tfx && (tfx.petals || tfx.leaves)) ? 'petals' : worldState.weather;
    const targetWeatherAlpha = effWeather === 'clear' ? 0.0 : 1.0;
    if (typeof updateAndDrawDynamic._wAlpha !== 'number') updateAndDrawDynamic._wAlpha = targetWeatherAlpha;
    updateAndDrawDynamic._wAlpha = lerp(updateAndDrawDynamic._wAlpha, targetWeatherAlpha, 1 - Math.exp(-dt * 1.2));
    const wAlpha = updateAndDrawDynamic._wAlpha;
    if (wAlpha > 0.02) {
      for (const w of WEATHER_PARTS) {
        if (effWeather === 'rain') { w.y -= w.speed * 4.4 * dt; w.x -= 2.2 * dt; }
        else if (effWeather === 'snow') { w.y -= w.speed * 0.38 * dt; w.x += Math.sin(t * 1.3 + w.z) * 0.9 * dt; }
        else { w.y -= w.speed * 0.32 * dt; w.x += (1.5 + Math.sin(t * 1.6 + w.z) * 0.8) * dt; w.z += Math.cos(t * 1.4 + w.x) * 0.45 * dt; }
        if (w.y < 4) { w.y = 48 + Math.random() * 8; w.x = 24 + Math.random() * (SX - 48); w.z = 24 + Math.random() * (SZ - 48); }
      }
    }

    // === DRAW ALL DYNAMIC WORLD ELEMENTS ===
    // A) Precision Circular Wooden Waterwheels (Center Hub + 8 Radial Spokes + Double Concentric Rim Rings + 16 Paddles!)
    const wwLight = hexToRgb('#c88e4a'), wwWood = hexToRgb('#9c642e'), wwDark = hexToRgb('#5d381c');
    for (const ww of A.Scene.waterwheels) {
      const sc = ww.scale || 1.0;
      const ang = t * (sc > 1.2 ? 0.58 : 0.85);
      const R = 2.48 * sc, Rin = R * 0.78;
      // Heavy cedar horizontal axle & iron-bound center hub (cleanly scaled!)
      pushD(ww.x, ww.y, ww.z, 1.48 * sc, 0.56 * sc, 0.56 * sc, 0, 0, 0, wwDark);
      for (const side of [-1, 1]) {
        pushD(ww.x + side * 0.44 * sc, ww.y, ww.z, 0.16 * sc, 0.82 * sc, 0.82 * sc, 0, 0, 0, wwWood);
      }
      // 8 radial timber spokes spanning cleanly across the hub to the outer rim
      for (let b = 0; b < 4; b++) {
        const a = ang + b * (Math.PI * 0.25);
        for (const side of [-1, 1]) {
          pushD(ww.x + side * 0.36 * sc, ww.y, ww.z, 0.14 * sc, 0.20 * sc, R * 1.96, 0, -a, 0, wwWood);
        }
      }
      // Double concentric circular rim rings (20 smooth segments) + 16 evenly spaced wooden water-scoop paddles!
      const segs = 20;
      const segOut = (2 * Math.PI * R) / segs + 0.08 * sc;
      const segIn = (2 * Math.PI * Rin) / segs + 0.08 * sc;
      for (let s = 0; s < segs; s++) {
        const a = ang + s * ((Math.PI * 2) / segs);
        const ca = Math.cos(a), sa = Math.sin(a);
        for (const side of [-1, 1]) {
          pushD(ww.x + side * 0.40 * sc, ww.y + sa * R, ww.z + ca * R, 0.16 * sc, segOut, 0.24 * sc, 0, -a, 0, wwLight);
          pushD(ww.x + side * 0.40 * sc, ww.y + sa * Rin, ww.z + ca * Rin, 0.14 * sc, segIn, 0.18 * sc, 0, -a, 0, wwWood);
        }
      }
      for (let p = 0; p < 16; p++) {
        const a = ang + p * ((Math.PI * 2) / 16);
        const Rmid = (R + Rin) * 0.5;
        pushD(ww.x, ww.y + Math.sin(a) * Rmid, ww.z + Math.cos(a) * Rmid, 0.86 * sc, 0.12 * sc, (R - Rin) * 1.08, 0, -a, 0, wwDark);
      }
    }

    // A2) Gently Spinning 4-Blade Hilltop Windmill Sails (Lv.7+ Starview Hilltop Windmill!)
    if (A.Scene.windmills && A.Scene.windmills.length > 0) {
      const sailCloth = hexToRgb('#faf2df'), sailWood = hexToRgb('#6b4024');
      for (const wm of A.Scene.windmills) {
        const sc = wm.scale || 1.0;
        const spin = t * 0.52;
        const wy = wm.yaw || 0;
        const cy = Math.cos(wy), sy = Math.sin(wy);
        pushD(wm.x, wm.y, wm.z, 0.72 * sc, 0.72 * sc, 0.85 * sc, wy, 0, 0, sailWood);
        for (let b = 0; b < 4; b++) {
          const a = spin + b * (Math.PI * 0.5);
          const ca = Math.cos(a), sa = Math.sin(a);
          const rMid = 2.45 * sc;
          const fSpar = 0.42 * sc;
          const sx = wm.x + cy * (ca * rMid) + sy * fSpar;
          const syPos = wm.y + sa * rMid;
          const sz = wm.z - sy * (ca * rMid) + cy * fSpar;
          pushD(sx, syPos, sz, 4.9 * sc, 0.22 * sc, 0.16 * sc, wy, 0, a, sailWood);
          const ox = -sa * 0.62 * sc, oy = ca * 0.62 * sc;
          const sailR = 2.75 * sc;
          const fSail = 0.48 * sc;
          pushD(
            wm.x + cy * (ca * sailR + ox) + sy * fSail,
            wm.y + sa * sailR + oy,
            wm.z - sy * (ca * sailR + ox) + cy * fSail,
            3.65 * sc, 1.15 * sc, 0.08, wy, 0, a, sailCloth, 0.10
          );
        }
      }
    }

    // B) Swaying Geometric-Crested Indigo Dye Banners (dye.webp!)
    for (const db of A.Scene.dyeBanners) {
      const sway = Math.sin(t * 2.2 + db.phase) * 0.12;
      const col = hexToRgb(db.col), ink = hexToRgb(db.ink);
      pushD(db.x, db.y, db.z + sway * 0.5, 1.56, 3.05, 0.08, 0, sway, 0, col);
      for (const side of [-1, 1]) {
        const oz = db.z + sway * 0.5 + side * 0.055;
        pushD(db.x, db.y + 0.15, oz, 0.84, 0.84, 0.03, 0, sway, db.pattern === 0 ? Math.PI / 4 : 0, ink);
        pushD(db.x, db.y + 0.15, oz + side * 0.02, 0.44, 0.44, 0.025, 0, sway, db.pattern === 0 ? Math.PI / 4 : 0, col);
        pushD(db.x, db.y - 1.15, oz, 1.50, 0.12, 0.03, 0, sway, 0, ink);
      }
    }

    // B2) Shimmering Animated Glass Furin Wind Chimes & Breeze-Fluttering Tanzaku Slips (Summer / non-winter!)
    if (A.Scene.furinChimes && A.Scene.furinChimes.length > 0 && worldState.season !== 3) {
      const cordC = hexToRgb('#e8e0cf'), glintC = hexToRgb('#ffffff');
      const bellEmit = 0.72 + nightFactor * 0.85;
      for (let fi = 0; fi < A.Scene.furinChimes.length; fi++) {
        const fc = A.Scene.furinChimes[fi];
        // Travelling coastal summer-breeze wave rippling smoothly along the canal!
        const gust = Math.sin(t * 2.4 + fc.phase + fc.z * 0.16) * 0.22 + Math.sin(t * 4.1 + fc.phase * 1.7) * 0.07;
        // Suspension cord
        pushD(fc.x, fc.y - 0.14, fc.z, 0.04, 0.28, 0.04, 0, 0, 0, cordC);
        // Translucent-look pastel glass furin dome + specular sunlit rim highlight
        pushD(fc.x + gust * 0.12, fc.y - 0.40, fc.z, 0.34, 0.30, 0.34, 0, 0, gust * 0.55, fc.col, bellEmit);
        pushD(fc.x + gust * 0.12 + 0.06, fc.y - 0.34, fc.z + 0.08, 0.12, 0.10, 0.12, 0, 0, gust * 0.55, glintC, 1.1);
        // Fluttering colorful pastel tanzaku paper strip dangling below the glass bell!
        pushD(fc.x + gust * 0.48, fc.y - 0.94, fc.z + gust * 0.18, 0.06, 0.68, 0.18, gust * 0.6, 0, gust * 1.35, fc.strip, 0.24 + nightFactor * 0.28);
      }
    }

    // C) Seasonal Koinobori (Late Spring to Early Summer / 端午の節句 only!)
    const sProg = worldState.seasonProgress || 0;
    const showKoinobori = (worldState.season === 0 && sProg >= 0.45) || (worldState.season === 1 && sProg <= 0.45);
    const goldCol = hexC('#f5ca48'), goldRim = hexC('#d99c26'), ropeCol = hexC('#f5efe0');
    const koiW = hexC('#ffffff'), koiB = hexC('#18161e'), koiBelly = hexC('#fcf4df'), mouthIn = hexC('#7a1e24');
    const fukiCols = FUKI_COLS;

    if (showKoinobori && A.Scene.koinoboriPoles && A.Scene.koinoboriPoles.length > 0) {
      const poleRed = hexToRgb('#b03024'), plinthCol = hexToRgb('#9a9488');
      for (const kp of A.Scene.koinoboriPoles) {
        const len = Math.max(2.0, kp.topY - kp.baseY);
        pushD(kp.x, kp.baseY + 0.15, kp.z, 1.25, 0.90, 1.25, 0, 0, 0, plinthCol);
        pushD(kp.x, (kp.baseY + kp.topY) * 0.5, kp.z, 0.46, len, 0.46, 0, 0, 0, poleRed);
        pushD(kp.x, kp.topY + 0.55, kp.z, 0.72, 0.72, 0.72, 0, 0, 0, goldCol, 0.65);
      }
      if (A.Scene.koinoboriPoles.length >= 2) {
        const pA = A.Scene.koinoboriPoles[0], pB = A.Scene.koinoboriPoles[1];
        const rx = (pA.x + pB.x) * 0.5, rLen = Math.abs(pB.x - pA.x), rTop = Math.min(pA.topY, pB.topY);
        pushD(rx, rTop - 1.1, pA.z, rLen, 0.09, 0.09, 0, 0, 0, ropeCol);
        pushD(rx, rTop - 4.4, pA.z, rLen, 0.09, 0.09, 0, 0, 0, ropeCol);
      }
    }

    // C1) Spinning Golden Yaguruma atop the Vermilion Gorge Poles
    for (const yg of (showKoinobori ? A.Scene.yaguruma : [])) {
      const spin = t * 2.8;
      pushD(yg.x, yg.y, yg.z, 0.36, 0.36, 0.36, 0, 0, 0, goldRim, 0.45);
      for (let b = 0; b < 6; b++) {
        const a = spin + b * (Math.PI / 3);
        pushD(yg.x + Math.cos(a) * 0.72, yg.y + Math.sin(a) * 0.72, yg.z + 0.16, 0.92, 0.16, 0.10, 0, 0, a, goldCol, 0.55);
      }
    }

    // C2) 5-Color Fukinagashi Windsock & 10-Segment Sculpted Koinobori Carp Streamers
    for (const kb of (showKoinobori ? A.Scene.koinobori : [])) {
      const headX = kb.x;
      const headW = Math.sin(t * 3.8 + kb.phase) * 0.12;
      // Tether line attaching mouth cleanly up to the exact overhead ropeY (zero protrusion!)
      const rY = kb.ropeY !== undefined ? kb.ropeY : (kb.y + 0.72);
      const tLen = Math.max(0.22, rY - kb.y);
      pushD(headX - 0.12, kb.y + tLen * 0.5, kb.z + 0.12, 0.05, tLen, 0.05, 0, 0, 0.12, ropeCol);
      // Golden Mouth Ring (口輪)
      pushD(headX - 0.08, kb.y, kb.z + 0.28 + headW, 0.16, kb.r * 0.74, kb.r * 0.58, 0, 0, 0, goldCol, 0.35);

      if (kb.kind === 'fukinagashi') {
        // Traditional 5-color rippling silk streamers (五色吹き流し)
        for (let band = 0; band < 5; band++) {
          const yOff = (band - 2) * (kb.r * 0.22);
          for (let s = 0; s < 9; s++) {
            const u = s / 8;
            const wz = Math.sin(t * 5.2 + kb.phase - s * 0.55 + band * 0.4) * (0.10 + u * 0.48);
            const wy = Math.cos(t * 3.6 + kb.phase - s * 0.42 + band * 0.3) * (0.04 + u * 0.16);
            const segX = headX + 0.12 + s * (kb.len / 8.5);
            pushD(segX, kb.y + yOff + wy, kb.z + 0.28 + wz, (kb.len / 8.0) * 1.15, kb.r * 0.21, 0.14, wz * 0.35, 0, 0, fukiCols[band], 0.16);
          }
        }
      } else {
        // Sculpted 10-Segment Traditional Japanese Koinobori (Open Mouth, Eyes, Gill Arc, Layered Scales, Fins & Forked Tail!)
        pushD(headX - 0.14, kb.y, kb.z + 0.28 + headW, 0.08, kb.r * 0.52, kb.r * 0.38, 0, 0, 0, mouthIn);
        const SEGS = 10;
        const stepX = kb.len / SEGS;
        for (let s = 0; s < SEGS; s++) {
          const u = s / (SEGS - 1);
          const wz = Math.sin(t * 4.4 + kb.phase - s * 0.48) * (0.10 + u * 0.52);
          const wy = Math.cos(t * 3.2 + kb.phase - s * 0.38) * (0.04 + u * 0.16);
          // Graceful plumper-middle carp silhouette tapering smoothly to tail peduncle!
          const profile = s === 0 ? 0.88 : s === 1 ? 1.06 : s === 2 ? 1.12 : s === 3 ? 1.08 : lerp(1.04, 0.36, (u - 0.33) / 0.67);
          const sx = stepX * 1.24;
          const sy = kb.r * profile;
          const sz = kb.r * 0.64 * profile;
          const cx = headX + (s + 0.5) * stepX;
          const cy = kb.y + wy;
          const cz = kb.z + 0.28 + wz;
          const segYaw = Math.cos(t * 4.4 + kb.phase - s * 0.48) * (0.14 + u * 0.28);

          // Main upper/mid fish body with alternating scale-band shading
          const bodyCol = (s >= 2 && s <= 7 && s % 2 === 1) ? kb.accent : kb.col;
          pushD(cx, cy + sy * 0.06, cz, sx, sy * 0.88, sz, segYaw, 0, 0, bodyCol, 0.14);
          // Plump cream-ivory belly along lower curve
          pushD(cx, cy - sy * 0.32, cz, sx * 0.94, sy * 0.32, sz * 0.90, segYaw, 0, 0, koiBelly, 0.10);

          if (s === 0) {
            // Expressive layered eyes on both sides (white sclera + dark pupil + bright glint!)
            for (const side of [-1, 1]) {
              const ez = cz + side * (sz * 0.52);
              pushD(cx + sx * 0.05, cy + sy * 0.16, ez, 0.34 * kb.r, 0.34 * kb.r, 0.08, segYaw, 0, 0, koiW, 0.18);
              pushD(cx + sx * 0.02, cy + sy * 0.16, ez + side * 0.05, 0.18 * kb.r, 0.18 * kb.r, 0.06, segYaw, 0, 0, koiB);
              pushD(cx - sx * 0.04, cy + sy * 0.22, ez + side * 0.08, 0.07 * kb.r, 0.07 * kb.r, 0.04, segYaw, 0, 0, koiW, 0.65);
            }
          } else if (s === 1) {
            // Crisp white gill arc (鰓) & golden cheek stripe + swept pectoral fins (胸びれ)!
            pushD(cx, cy, cz, sx * 0.26, sy * 0.92, sz * 1.08, segYaw, 0, 0, koiW, 0.15);
            for (const side of [-1, 1]) {
              pushD(cx + sx * 0.2, cy - sy * 0.36, cz + side * sz * 0.54, sx * 1.1, sy * 0.34, 0.08, segYaw + side * 0.35, 0, -0.35, kb.accent, 0.16);
            }
          } else if (s >= 2 && s <= 7) {
            // Crisp Japanese Uroko (鱗) crescent white scale highlights along both flanks!
            for (const side of [-1, 1]) {
              const scY = (s % 2 === 0) ? (cy + sy * 0.14) : (cy - sy * 0.04);
              pushD(cx, scY, cz + side * sz * 0.52, sx * 0.46, sy * 0.30, 0.06, segYaw, 0, 0, koiW, 0.12);
            }
            // Flowing Dorsal Fin (背びれ) across segments 3..6
            if (s >= 3 && s <= 6) {
              const finH = (s === 4 || s === 5) ? sy * 0.42 : sy * 0.28;
              pushD(cx, cy + sy * 0.56 + finH * 0.3, cz, sx * 1.05, finH, 0.10, segYaw, 0, -0.18, kb.accent, 0.18);
            }
            // Ventral Fin (腹びれ) on segment 5
            if (s === 5) {
              pushD(cx, cy - sy * 0.56, cz, sx * 0.9, sy * 0.28, 0.09, segYaw, 0, 0.25, kb.accent, 0.15);
            }
          } else if (s === SEGS - 1) {
            // Graceful Wide Forked Flowing Tail Fin (二股の尾びれ — 2 layered ribbons per lobe!)
            const tFlick = Math.sin(t * 5.2 + kb.phase - 4.0) * 0.28;
            pushD(cx + stepX * 0.72, cy + kb.r * 0.34, cz + tFlick * 0.35, stepX * 1.65, kb.r * 0.42, 0.11, segYaw + tFlick, 0,  0.42, kb.col, 0.16);
            pushD(cx + stepX * 0.72, cy - kb.r * 0.34, cz + tFlick * 0.35, stepX * 1.65, kb.r * 0.42, 0.11, segYaw + tFlick, 0, -0.42, kb.col, 0.16);
            pushD(cx + stepX * 1.38, cy + kb.r * 0.54, cz + tFlick * 0.65, stepX * 1.15, kb.r * 0.28, 0.09, segYaw + tFlick * 1.3, 0,  0.52, koiW, 0.18);
            pushD(cx + stepX * 1.38, cy - kb.r * 0.54, cz + tFlick * 0.65, stepX * 1.15, kb.r * 0.28, 0.09, segYaw + tFlick * 1.3, 0, -0.52, koiW, 0.18);
          }
        }
      }
    }

    // Shore details are sparse and stop updating beyond walking-view distance.
    let foamBudget = 90;
    for (const f of A.Scene.shoreFoam) {
      if (camPos && (f.x - camPos[0]) ** 2 + (f.y - camPos[1]) ** 2 + (f.z - camPos[2]) ** 2 > 124 ** 2) continue;
      if (foamBudget-- <= 0) break;
      drawFoam(pushD, f.x, f.y, f.z, f.dx, f.dz, f.size, f.phase, f.mode, t);
    }

    // The water shader animates the fall. Only splash blocks need moving instances.
    const wfWhite=hexToRgb('#f2ffff');
    for(const wf of A.Scene.skyWaterfalls) {
      const d=camPos?Math.hypot(wf.x-camPos[0],wf.z-camPos[2]):0;
      if(d>190)continue;
      const count=d>96?3:7;
      for(let i=0;i<count;i++){
        const side=i%2?1:-1;
        const u=(t*(1.68+i%3*0.19)+i*0.283)%1;
        const x=wf.x+side*(wf.width*(0.08+(i%4)*0.105)+u*0.13);
        const z=wf.z+(wf.direction||1)*(0.09+u*(0.65+(i%3)*0.23)), y=wf.bottomY+0.085+Math.sin(u*Math.PI)*(0.34+(i%3)*0.14);
        const size=(1-u*0.51)*(0.30+(i%3)*0.08);
        pushD(x,y,z,size,size*0.68,size,0,0,0,wfWhite,0.56);
      }
    }

    // D) Graceful Noh Stage Performer with Open Golden Fan (noh.webp!)
    const nohW = hexToRgb('#fcf8ee'), nohP = hexToRgb('#503b7a'), nohG = hexToRgb('#f5ce48'), nohM = hexToRgb('#fffdf6'), nohC = hexToRgb('#242026');
    for (const na of (H.Life?.performingNoh(hr) ? A.Scene.nohActors : [])) {
      const swayYaw = na.yaw + Math.sin(t * 0.85) * 0.42;
      const ax = na.x + Math.sin(t * 0.55) * 0.65, ay = na.y, az = na.z + Math.cos(t * 0.55) * 0.75;
      const cy = Math.cos(swayYaw), sy = Math.sin(swayYaw);
      const fanLift = -0.78 + Math.sin(t * 1.7) * 0.40;
      pushD(ax, ay + 0.44, az, 0.74, 0.88, 0.58, swayYaw, 0, 0, nohP);
      pushD(ax, ay + 1.15, az, 0.80, 0.78, 0.50, swayYaw, 0, 0, nohW, 0.18);
      pushD(ax, ay + 0.96, az, 0.84, 0.22, 0.54, swayYaw, 0, 0, nohG, 0.45);
      pushD(ax - cy * 0.54, ay + 1.24, az + sy * 0.54, 0.26, 0.62, 0.32, swayYaw, -0.52, 0, nohW, 0.18);
      pushD(ax + cy * 0.54, ay + 1.28, az - sy * 0.54, 0.26, 0.62, 0.32, swayYaw, fanLift, 0, nohW, 0.18);
      pushD(ax + cy * 0.72 + sy * 0.42, ay + 1.56 - fanLift * 0.24, az - sy * 0.72 + cy * 0.42, 0.72, 0.44, 0.08, swayYaw + 0.3, 0, 0.35, nohG, 1.5);
      pushD(ax, ay + 1.82, az, 0.58, 0.58, 0.54, swayYaw, 0, 0, nohM, 0.28);
      pushD(ax, ay + 2.28, az, 0.42, 0.40, 0.44, swayYaw, 0, 0, nohC);
    }

    // E) Sunny Daytime Airing Balcony Futons
    if (hr >= 7.5 && hr <= 16.5 && worldState.weather !== 'rain') {
      const whiteTrim = hexToRgb('#fffdf5');
      for (const bf of A.Scene.balconyFutons) {
        pushD(bf.x, bf.y, bf.z, 1.55, 0.84, 0.26, bf.yaw || 0, 0, 0, hexToRgb(bf.col));
        pushD(bf.x, bf.y + 0.36, bf.z, 1.58, 0.14, 0.28, bf.yaw || 0, 0, 0, whiteTrim);
      }
    }

    // F) Moored Cargo Boats (market.webp!) & Gliding Bay Lantern Boats (和船)
    const hullW = hexToRgb('#9e683b'), hullD = hexToRgb('#593722'), crateW = hexToRgb('#d4a36a');
    for (let ci = 0; ci < A.Scene.cargoBoats.length; ci++) {
      const cb = A.Scene.cargoBoats[ci];
      if (camPos && Math.hypot(cb.x - camPos[0], cb.z - camPos[2]) > 230) continue;
      const by = (cb.y ?? SEA_Y) + 0.10 + Math.sin(t * 1.8 + ci * 2.1) * 0.08;
      const roll = Math.sin(t * 1.5 + ci * 1.7) * 0.04;
      const cy = Math.cos(cb.yaw), sy = Math.sin(cb.yaw);
      pushD(cb.x, by, cb.z, 2.25, 0.62, 5.2, cb.yaw, 0.02, roll, hullW);
      pushD(cb.x - cy * 1.04, by + 0.38, cb.z + sy * 1.04, 0.18, 0.44, 5.0, cb.yaw, 0.02, roll, hullD);
      pushD(cb.x + cy * 1.04, by + 0.38, cb.z - sy * 1.04, 0.18, 0.44, 5.0, cb.yaw, 0.02, roll, hullD);
      pushD(cb.x + sy * 2.65, by + 0.24, cb.z + cy * 2.65, 1.15, 0.46, 0.95, cb.yaw, -0.18, roll, hullW);
      for (let k = 0; k < 3; k++) {
        const oz = -1.1 + k * 1.15;
        const bx = cb.x + sy * oz, bz = cb.z + cy * oz;
        pushD(bx, by + 0.56, bz, 1.38, 0.56, 0.96, cb.yaw, 0, roll, crateW);
        pushD(bx, by + 0.90, bz, 1.18, 0.28, 0.78, cb.yaw, 0, roll, hexToRgb(cb.cargo[k % cb.cargo.length]), 0.12);
      }
    }
    const deckWood = hexToRgb('#ba8654'), lanternGlow = hexToRgb('#ffefa8'), sailCloth = hexToRgb('#faf5e8'), sailBand = hexToRgb('#2d4d7c');
    for (const gb of GLIDING_BOATS) {
      if (!gb.samples) continue;
      const st=sampleClosedRoute(gb.samples,gb.angle,gb.speed);
      if (camPos && Math.hypot(st.x-camPos[0],st.z-camPos[2])>450) continue;
      const bx = st.x, bz = st.z, yaw = st.yaw;
      const fx = Math.sin(yaw), fz = Math.cos(yaw);
      const rx = Math.cos(yaw), rz = -Math.sin(yaw);
      const by = SEA_Y + 0.12 + Math.sin(t * 1.9 + gb.angle) * 0.10;
      const roll = Math.sin(t * 1.5 + gb.angle) * 0.05;
      pushD(bx, by, bz, 2.4, 0.66, 6.4, yaw, 0.02, roll, hullW);
      pushD(bx, by + 0.42, bz, 2.0, 0.26, 5.2, yaw, 0.02, roll, deckWood);
      // Tapered curved bow & side gunwales aligned properly to boat yaw
      pushD(bx + fx * 3.15, by + 0.26, bz + fz * 3.15, 1.18, 0.46, 1.05, yaw, -0.20, roll, hullW);
      pushD(bx - rx * 1.10, by + 0.44, bz - rz * 1.10, 0.18, 0.38, 5.4, yaw, 0.02, roll, hullD);
      pushD(bx + rx * 1.10, by + 0.44, bz + rz * 1.10, 0.18, 0.38, 5.4, yaw, 0.02, roll, hullD);
      if (gb.hasSail) {
        // Traditional billowing Wasen square sail on outer-sea vessels!
        const sx = bx + fx * 0.25, sz = bz + fz * 0.25;
        pushD(sx, by + 3.2, sz, 0.22, 5.8, 0.22, yaw, 0, roll, hullD);
        pushD(sx, by + 5.4, sz, 4.2, 0.18, 0.18, yaw, 0, roll, hullD);
        pushD(sx + fx * 0.35, by + 3.45, sz + fz * 0.35, 3.8, 3.6, 0.18, yaw, 0.08 + Math.sin(t * 1.7 + gb.angle) * 0.04, roll, sailCloth, 0.08);
        pushD(sx + fx * 0.46, by + 3.85, sz + fz * 0.46, 3.82, 0.65, 0.08, yaw, 0.08, roll, sailBand, 0.05);
      } else {
        // Cozy roofed Yakatabune / river-bay lantern ferry canopy aligned properly along stern!
        const cx = bx - fx * 0.45, cz = bz - fz * 0.45;
        for (const side of [-0.95, 0.95]) for (const fore of [-1.1, 1.1]) {
          pushD(cx + rx * side + fx * fore, by + 1.0, cz + rz * side + fz * fore, 0.14, 1.15, 0.14, yaw, 0, roll, hullD);
        }
        pushD(cx, by + 1.62, cz, 2.25, 0.26, 2.85, yaw, 0, roll, hullD);
      }
      const lx = bx + fx * 2.95, lz = bz + fz * 2.95;
      pushD(lx, by + 1.15, lz, 0.12, 1.32, 0.12, yaw, 0, 0, hullD);
      pushD(lx, by + 1.65, lz, 0.54, 0.70, 0.54, yaw, 0, 0, lanternGlow, 2.2);
      if (nightFactor > 0.25) dynamicLights.push({ x: lx, y: by + 1.8, z: lz, r: 1.0, g: 0.76, b: 0.34, rad: 18, int: nightFactor * 2.0 });
    }

    // G) Floating Water Lanterns (灯籠流し — gently curving into open central-east bay water, clear of Canal Town quays!)
    if (nightFactor > 0.12 || hr >= 16.5 || hr < 6.8) {
      const lGlow = clamp(0.8 + nightFactor * 1.7, 0.8, 2.4);
      for (const wl of WATER_LANTERNS) {
        const gz = 138 + wl.phase * 121;
        const gx = 160 + Math.sin(wl.phase * Math.PI * 2.5) * 3.8 + wl.offset;
        const gy = (gz < 240 ? 4.86 : SEA_Y + 0.12) + Math.sin(t * 2.4 + wl.phase * 10) * 0.04;
        pushD(gx, gy, gz, 0.70, 0.14, 0.70, t * 0.25 + wl.phase * 6, 0, 0, hexToRgb('#7d4f2e'));
        pushD(gx, gy + 0.36, gz, 0.48, 0.54, 0.48, t * 0.25 + wl.phase * 6, 0, 0, wl.col, lGlow);
      }
    }
    // H) Schooling Koi Fish & Emerald Sea Turtle
    for (const k of KOI_FISH) {
      const fx = k.cx + Math.cos(k.angle) * k.rad, fz = k.cz + Math.sin(k.angle) * k.rad;
      const fy = k.yBase + Math.sin(t * 2.6 + k.angle) * 0.07;
      const yaw = -k.angle;
      const wag = Math.sin(t * 10.5 + k.angle) * 0.42;
      pushD(fx, fy, fz, 0.34, 0.28, 0.76, yaw, 0, 0, k.col1);
      pushD(fx + Math.sin(yaw) * 0.22, fy + 0.04, fz + Math.cos(yaw) * 0.22, 0.36, 0.24, 0.38, yaw, 0, 0, k.col2);
      pushD(fx - Math.sin(yaw) * 0.54, fy, fz - Math.cos(yaw) * 0.54, 0.14, 0.30, 0.44, yaw + wag, 0, 0, k.col1);
      if ((k.isCanal || k.isRiver) && Math.sin(t * 1.8 + k.angle) > 0.90) {
        drawFoam(pushD, fx, k.yBase + 0.16, fz, Math.sin(yaw), Math.cos(yaw), 0.34, k.angle, 1, t);
      }
    }
    {
      const ts = SEA_TURTLE.samples
        ? sampleClosedRoute(SEA_TURTLE.samples, SEA_TURTLE.angle, SEA_TURTLE.speed)
        : {
            x: SEA_TURTLE.cx + Math.cos(SEA_TURTLE.angle) * SEA_TURTLE.radX,
            z: SEA_TURTLE.cz + Math.sin(SEA_TURTLE.angle) * SEA_TURTLE.radZ,
            yaw: Math.atan2(-Math.sin(SEA_TURTLE.angle) * SEA_TURTLE.radX, Math.cos(SEA_TURTLE.angle) * SEA_TURTLE.radZ),
          };
      const tx = ts.x, tz = ts.z, tyaw = ts.yaw;
      const ty = SEA_Y - 0.45 + Math.sin(t * 1.8) * 0.12;
      const flap = Math.sin(t * 3.4) * 0.38;
      const shC = hexToRgb('#2d7c64'), skC = hexToRgb('#65b38c');
      pushD(tx, ty, tz, 1.62, 0.56, 2.15, tyaw, 0, 0, shC);
      pushD(tx, ty + 0.26, tz, 1.18, 0.28, 1.50, tyaw, 0, 0, hexToRgb('#4da885'));
      pushD(tx + Math.sin(tyaw) * 1.40, ty + 0.08, tz + Math.cos(tyaw) * 1.40, 0.56, 0.44, 0.72, tyaw, 0, 0, skC);
      pushD(tx - Math.cos(tyaw) * 1.22, ty, tz + Math.sin(tyaw) * 1.22, 1.25, 0.15, 0.48, tyaw, 0,  flap, skC);
      pushD(tx + Math.cos(tyaw) * 1.22, ty, tz - Math.sin(tyaw) * 1.22, 1.25, 0.15, 0.48, tyaw, 0, -flap, skC);
    }

    // Continuous soft luminous white onsen steam billowing over canal, waterfall plunge pools & rotenburo
    const snowClouds=A.Scene.snowVillageNav?.steamClouds;
    if(snowClouds)for(const cloud of snowClouds) {
      if(camPos&&Math.hypot(cloud.x-camPos[0],cloud.z-camPos[2])>520)continue;
      for(let k=0;k<cloud.count;k++) {
        const u=((t*.042+k/cloud.count+cloud.phase)%1+1)%1,fade=Math.sin(u*Math.PI),spread=cloud.width*.5;
        const x=cloud.x+Math.sin(k*2.4+t*.11)*spread+u*1.8,z=cloud.z+Math.cos(k*1.7+t*.10)*spread;
        const size=(cloud.height>10?1.35+u*2.1:1.05+u*1.05)*(.32+.68*fade);
        pushD(x,cloud.y+u*cloud.height,z,size,size*.66,size*.92,k*.7,0,.06,hexC('#f2f7fc'),.14);
      }
    }
    // Continuous buoyant puffs from registered bathhouse sources, including at night.
    // Fixed phase slots avoid allocation, random pauses and particle-pool starvation.
    // Each puff grows, curls and fades to zero opacity; it never enters microBoxes.
    const steamTint=hexC('#edf2ef');
    for(const st of A.Scene.steamSpots) {
      if(st.profile!=='soft-plume'||(camPos&&Math.hypot(st.x-camPos[0],st.z-camPos[2])>350))continue;
      for(let k=0;k<st.count;k++) {
        const u=((t/st.period+k/st.count+st.phase)%1+1)%1;
        const fade=Math.pow(Math.sin(Math.PI*u),1.35);
        const a=k*2.39996+t*0.30,spread=st.width*(0.25+u*0.9);
        const x=st.x+Math.sin(a)*spread+u*(st.driftX??0.55),
          y=st.y+st.height*u,z=st.z+Math.cos(a*0.8)*spread+u*(st.driftZ??0.18);
        const size=st.size*(0.46+u*1.75);
        if(fade<0.012)continue;
        E.addSteamBox(x,y,z,size,size*0.74,size*0.92,a,steamTint,fade*0.66);
        // Offset lobes give soft volume without the rigid single-cube silhouette.
        E.addSteamBox(x+size*0.30,y+size*0.20,z-size*0.18,size*0.68,size*0.57,size*0.65,-a,steamTint,fade*0.30);
        E.addSteamBox(x-size*0.26,y-size*0.12,z+size*0.23,size*0.64,size*0.48,size*0.66,a+0.8,steamTint,fade*0.25);
      }
    }
    const snowLanterns=A.Scene.snowVillageNav?.floatingLanterns;
    if(snowLanterns)for(const l of snowLanterns) {
      if(camPos&&Math.hypot(l.x-camPos[0],l.z-camPos[2])>420)continue;
      const x=l.x+Math.sin(t*.16+l.phase)*.35,z=l.z+Math.sin(t*.12+l.phase)*.45,y=l.y+Math.sin(t*.9+l.phase)*.05;
      pushD(x,y,z,.67,.12,.67,0,0,0,hexC('#583d2f'));
      pushD(x,y+.29,z,.42,.49,.42,0,0,0,hexC('#ffd272'),.34);
      pushD(x,y+.58,z,.59,.10,.59,0,0,0,hexC('#ac4b32'));
      for(const side of [-1,1])pushD(x+side*.23,y+.29,z+.23,.055,.51,.055,0,0,0,hexC('#76503a'));
    }
    H.ArchipelagoAtmosphere.draw(pushD,t,nightFactor,camPos,skyVP,worldState?.season??0);
    // All species remain present throughout the day; twilight changes their glow.
    for(let i=0;i<DRAGONS.length;i++) {
      const p=sampleDragonSpine(t,24,DRAGON_PROBE,i,0.94);
      if(H.ArchipelagoAtmosphere.visible(p[0],p[1],p[2],72,camPos,skyVP))drawSkyDragon(pushD,dynamicLights,dt,H.SkySimulation.time,nightFactor,i,camPos);
    }
    H.SkyLife.draw(pushD,dynamicLights,H.SkySimulation.time,nightFactor,camPos,skyVP);
    H.SkyFestival.draw(pushD,t,nightFactor,worldState,camPos,skyVP);

    // I2) SURREAL FLOATING CRYSTAL ISLETS, LEVITATING SPIRIT CRYSTALS, GOLDEN ASTROLABE, FIREFLIES & ORIGAMI CRANES!
    if (A.Scene.floatingIslets) {
      const topG = worldState.season === 3 ? hexToRgb('#eaf2fa') : hexToRgb('#74c24c');
      const rock1 = hexToRgb('#bfb39d'), rock2 = hexToRgb('#8a8072'), trunkC = hexToRgb('#593722');
      const sakC = worldState.season === 3 ? hexToRgb('#e6f2fc') : hexToRgb('#ffb4d6');
      const pineC = hexToRgb('#3d8546');
      for (const isl of A.Scene.floatingIslets) {
        const bob = Math.sin(t * 0.95 + isl.phase) * 0.95;
        const iy = isl.y + bob;
        const cCol = hexToRgb(isl.crystal);
        pushD(isl.x, iy, isl.z, isl.rad * 2.0, 0.95, isl.rad * 2.0, t * 0.08 + isl.phase, 0, 0, topG);
        pushD(isl.x, iy - 1.1, isl.z, isl.rad * 1.45, 1.4, isl.rad * 1.45, t * 0.08 + isl.phase, 0, 0, rock1);
        pushD(isl.x, iy - 2.3, isl.z, isl.rad * 0.85, 1.3, isl.rad * 0.85, t * 0.08 + isl.phase, 0, 0, rock2);
        // Radiant levitation crystal hanging underneath!
        pushD(isl.x, iy - 3.6, isl.z, 0.72, 1.55, 0.72, t * 0.8 + isl.phase, 0, 0, cCol, 2.2);
        // Tiny hovering sakura / pine sapling & warm lantern atop the floating islet!
        pushD(isl.x, iy + 1.25, isl.z, 0.42, 1.7, 0.42, 0, 0, 0, trunkC);
        pushD(isl.x, iy + 2.45, isl.z, 2.2, 1.45, 2.2, isl.phase, 0, 0, isl.tree === 'sakura' ? sakC : pineC, isl.tree === 'sakura' ? 0.35 : 0.05);
      }
    }
    if (A.Scene.floatingCrystals) {
      const coreW = hexToRgb('#f4ffff');
      for (const fc of A.Scene.floatingCrystals) {
        const bob = Math.sin(t * 1.8 + fc.phase) * 0.42;
        const cy = fc.y + bob;
        const spin = t * 1.15 + fc.phase;
        pushD(fc.x, cy, fc.z, 1.05 * fc.scale, 2.15 * fc.scale, 1.05 * fc.scale, spin, 0.18, 0.12, fc.col, 2.0);
        pushD(fc.x, cy, fc.z, 1.35 * fc.scale, 0.85 * fc.scale, 1.35 * fc.scale, -spin * 0.7, 0.3, 0.3, coreW, 2.4);
        // 3 tiny orbiting crystal rune shards!
        for (let k = 0; k < 3; k++) {
          const a = spin * 1.4 + k * ((Math.PI * 2) / 3);
          pushD(fc.x + Math.cos(a) * 1.85, cy + Math.sin(a * 2.0) * 0.45, fc.z + Math.sin(a) * 1.85, 0.28, 0.56, 0.28, -a, 0.35, 0, fc.col, 2.3);
        }
      }
    }
    if (A.Scene.skyOrbs) {
      const goldA = hexToRgb('#ffe68a'), aquaA = hexToRgb('#96f8ff');
      for (const orb of A.Scene.skyOrbs) {
        const bob = Math.sin(t * 0.8) * 0.55;
        const oy = orb.y + bob;
        // Radiant heart star-core
        pushD(orb.x, oy, orb.z, 1.65, 1.65, 1.65, t * 0.8, t * 0.6, 0, aquaA, 2.5);
        // Outer & Inner counter-rotating Golden Celestial Astrolabe Rings!
        const SEGS = 16;
        for (let i = 0; i < SEGS; i++) {
          const a1 = t * 0.32 + (i / SEGS) * Math.PI * 2;
          pushD(orb.x + Math.cos(a1) * orb.rad, oy + Math.sin(a1) * 1.6, orb.z + Math.sin(a1) * orb.rad, 0.42, 0.28, 1.85, -a1, 0, 0.26, goldA, 1.85);
          const a2 = -t * 0.48 + (i / SEGS) * Math.PI * 2;
          const r2 = orb.rad * 0.68;
          pushD(orb.x + Math.cos(a2) * r2, oy + Math.sin(a2) * r2 * 0.75, orb.z + Math.sin(a2) * r2 * 0.65, 0.32, 0.26, 1.35, -a2, 0.6, 0, aquaA, 1.75);
        }
      }
    }
    // Dancing Luminous Spirit Fireflies (gentle daytime spirit motes, radiant twilight/night fireflies!)
    const ffEmit = 1.45 + nightFactor * 1.25;
    for (const ff of SPIRIT_FIREFLIES) {
      const pulse = 0.55 + 0.45 * Math.sin(t * 3.6 + ff.phase * 2.0);
      const fx = ff.bx + Math.sin(t * 0.55 + ff.phase) * ff.rad;
      const fz = ff.bz + Math.cos(t * 0.48 + ff.phase * 1.3) * ff.rad;
      const fy = ff.by + Math.sin(t * 1.4 + ff.phase) * 0.95;
      const sz = (0.20 + nightFactor * 0.14) * pulse;
      pushD(fx, fy, fz, sz, sz, sz, t + ff.phase, 0, 0, ff.col, ffEmit);
    }
    // Circling Luminous Origami Paper Spirit Cranes (宙を舞う折り鶴)!
    // J) Articulated Sacred White Foxes (with soft golden spirit aura!), Spotted Deer, Onsen Monkeys & Town Cats
    const foxW = hexToRgb('#fffdf9'), foxR = hexToRgb('#df3a2c');
    for (const fx of WHITE_FOXES) {
      const sy = Math.sin(fx.yaw), cy = Math.cos(fx.yaw);
      const sw = fx.wait <= 0 ? Math.sin(t * 8.5 + fx.hx) * 0.40 : 0;
      pushD(fx.x, fx.y + 0.58, fx.z, 0.56, 0.50, 1.15, fx.yaw, 0, 0, foxW, 0.18);
      pushD(fx.x + sy * 0.56, fx.y + 0.56, fx.z + cy * 0.56, 0.46, 0.30, 0.24, fx.yaw, 0.3, 0, foxR);
      pushD(fx.x + sy * 0.68, fx.y + 0.94, fx.z + cy * 0.68, 0.50, 0.46, 0.64, fx.yaw, 0, 0, foxW, 0.18);
      pushD(fx.x + sy * 0.55 - cy * 0.18, fx.y + 1.30, fx.z + cy * 0.55 + sy * 0.18, 0.14, 0.32, 0.14, fx.yaw, 0, 0, foxR);
      pushD(fx.x + sy * 0.55 + cy * 0.18, fx.y + 1.30, fx.z + cy * 0.55 - sy * 0.18, 0.14, 0.32, 0.14, fx.yaw, 0, 0, foxR);
      pushD(fx.x - sy * 0.76, fx.y + 0.86, fx.z - cy * 0.76, 0.36, 0.40, 0.88, fx.yaw + Math.sin(t * 4.2 + fx.hx) * 0.24, 0.48, 0, foxW, 0.24);
      // Floating twin spirit-fox flame orbs (狐火)!
      const orbA = t * 2.2 + fx.hx;
      pushD(fx.x + Math.cos(orbA) * 0.85, fx.y + 1.55 + Math.sin(orbA * 2) * 0.18, fx.z + Math.sin(orbA) * 0.85, 0.22, 0.22, 0.22, orbA, 0, 0, hexToRgb('#94f6ff'), 2.2);
      for (const lx of [-0.18, 0.18]) for (const lz of [-0.36, 0.36]) {
        pushD(fx.x + cy * lx + sy * lz, fx.y + 0.24, fx.z - sy * lx + cy * lz, 0.14, 0.48, 0.14, fx.yaw, (lx * lz > 0) ? sw : -sw, 0, foxW);
      }
    }
    const deerF = hexToRgb('#bd844f'), deerS = hexToRgb('#fff5e0'), deerA = hexToRgb('#593b25');
    for (const dr of DEER_HERD) {
      const sy = Math.sin(dr.yaw), cy = Math.cos(dr.yaw);
      const sw = dr.wait <= 0 ? Math.sin(t * 7.2 + dr.hx) * 0.36 : 0;
      const graze = dr.wait > 0 ? Math.sin(t * 2.0 + dr.hx) * 0.26 : 0;
      pushD(dr.x, dr.y + 0.92, dr.z, 0.70, 0.66, 1.46, dr.yaw, 0, 0, deerF);
      pushD(dr.x - cy * 0.35, dr.y + 1.05, dr.z + sy * 0.35, 0.08, 0.16, 0.18, dr.yaw, 0, 0, deerS);
      pushD(dr.x + cy * 0.35, dr.y + 1.02, dr.z - sy * 0.35, 0.08, 0.16, 0.18, dr.yaw, 0, 0, deerS);
      pushD(dr.x + sy * 0.68, dr.y + 1.42 - graze * 0.35, dr.z + cy * 0.68, 0.36, 0.78, 0.38, dr.yaw, graze, 0, deerF);
      pushD(dr.x + sy * 0.88, dr.y + 1.72 - graze * 0.55, dr.z + cy * 0.88, 0.44, 0.42, 0.66, dr.yaw, graze, 0, deerF);
      if (dr.antler) {
        pushD(dr.x + sy * 0.78 - cy * 0.18, dr.y + 2.15 - graze * 0.55, dr.z + cy * 0.78 + sy * 0.18, 0.10, 0.56, 0.10, dr.yaw, 0, -0.25, deerA);
        pushD(dr.x + sy * 0.78 + cy * 0.18, dr.y + 2.15 - graze * 0.55, dr.z + cy * 0.78 - sy * 0.18, 0.10, 0.56, 0.10, dr.yaw, 0,  0.25, deerA);
      }
      for (const lx of [-0.24, 0.24]) for (const lz of [-0.48, 0.48]) {
        pushD(dr.x + cy * lx + sy * lz, dr.y + 0.38, dr.z - sy * lx + cy * lz, 0.16, 0.76, 0.16, dr.yaw, (lx * lz > 0) ? sw : -sw, 0, deerF);
      }
    }
    const mFur = hexToRgb('#b3957a'), mFace = hexToRgb('#f0958b');
    for (const mk of ONSEN_MONKEYS) {
      const bob = Math.sin(t * 2.0 + mk.x) * 0.05;
      pushD(mk.x, mk.y + 0.52 + bob, mk.z, 0.62, 0.56, 0.56, mk.yaw, 0, 0, mFur);
      pushD(mk.x + Math.sin(mk.yaw) * 0.22, mk.y + 0.62 + bob, mk.z + Math.cos(mk.yaw) * 0.22, 0.36, 0.32, 0.24, mk.yaw, 0, 0, mFace);
    }
    for (const ct of STREET_CATS) drawCat(pushD, ct.x, ct.y, ct.z, ct.yaw, ct.kind, t, ct.wait > 1.2, 0.88);
    // Shiba Inu dogs walking & sitting along canal & shopping streets
    const shibaW = hexToRgb('#faf5eb'), shibaN = hexToRgb('#1e1c22');
    for (const dg of SHIBA_DOGS) {
      const sy = Math.sin(dg.yaw), cy = Math.cos(dg.yaw);
      const sitting = dg.wait > 1.4;
      const bodyCol = hexToRgb(dg.coat === 'black' ? '#2c2c34' : (dg.coat === 'cream' ? '#efe3cc' : '#d6823a'));
      const sw = !sitting && dg.wait <= 0 ? Math.sin(t * 9.0 + dg.hx) * 0.38 : 0;
      const wag = Math.sin(t * 7.5 + dg.hx) * 0.42;
      if (sitting) {
        pushD(dg.x, dg.y + 0.42, dg.z, 0.44, 0.54, 0.58, dg.yaw, -0.32, 0, bodyCol);
        pushD(dg.x + sy * 0.18, dg.y + 0.40, dg.z + cy * 0.18, 0.34, 0.44, 0.20, dg.yaw, -0.32, 0, shibaW);
        pushD(dg.x + sy * 0.28, dg.y + 0.78, dg.z + cy * 0.28, 0.40, 0.38, 0.42, dg.yaw, 0, 0, bodyCol);
        pushD(dg.x + sy * 0.46, dg.y + 0.72, dg.z + cy * 0.46, 0.24, 0.20, 0.20, dg.yaw, 0, 0, shibaW);
        pushD(dg.x + sy * 0.56, dg.y + 0.75, dg.z + cy * 0.56, 0.08, 0.08, 0.08, dg.yaw, 0, 0, shibaN);
        pushD(dg.x + sy * 0.22 - cy * 0.15, dg.y + 1.02, dg.z + cy * 0.22 + sy * 0.15, 0.12, 0.18, 0.10, dg.yaw, 0, -0.15, bodyCol);
        pushD(dg.x + sy * 0.22 + cy * 0.15, dg.y + 1.02, dg.z + cy * 0.22 - sy * 0.15, 0.12, 0.18, 0.10, dg.yaw, 0,  0.15, bodyCol);
        pushD(dg.x - sy * 0.34, dg.y + 0.42, dg.z - cy * 0.34, 0.16, 0.28, 0.26, dg.yaw + wag, 0.4, 0, bodyCol);
      } else {
        pushD(dg.x, dg.y + 0.44, dg.z, 0.42, 0.40, 0.84, dg.yaw, 0, 0, bodyCol);
        pushD(dg.x, dg.y + 0.28, dg.z, 0.32, 0.12, 0.68, dg.yaw, 0, 0, shibaW);
        pushD(dg.x + sy * 0.44, dg.y + 0.68, dg.z + cy * 0.44, 0.40, 0.38, 0.42, dg.yaw, 0, 0, bodyCol);
        pushD(dg.x + sy * 0.62, dg.y + 0.62, dg.z + cy * 0.62, 0.24, 0.20, 0.20, dg.yaw, 0, 0, shibaW);
        pushD(dg.x + sy * 0.72, dg.y + 0.65, dg.z + cy * 0.72, 0.08, 0.08, 0.08, dg.yaw, 0, 0, shibaN);
        pushD(dg.x + sy * 0.38 - cy * 0.15, dg.y + 0.92, dg.z + cy * 0.38 + sy * 0.15, 0.12, 0.18, 0.10, dg.yaw, 0, -0.15, bodyCol);
        pushD(dg.x + sy * 0.38 + cy * 0.15, dg.y + 0.92, dg.z + cy * 0.38 - sy * 0.15, 0.12, 0.18, 0.10, dg.yaw, 0,  0.15, bodyCol);
        pushD(dg.x - sy * 0.44, dg.y + 0.68, dg.z - cy * 0.44, 0.16, 0.28, 0.26, dg.yaw + wag, 0.5, 0, bodyCol);
        for (const lx of [-0.14, 0.14]) for (const lz of [-0.28, 0.28]) {
          pushD(dg.x + cy * lx + sy * lz, dg.y + 0.18, dg.z - sy * lx + cy * lz, 0.12, 0.36, 0.12, dg.yaw, (lx * lz > 0) ? sw : -sw, 0, bodyCol);
        }
      }
    }
    // Summer Night Fireflies (ホタル) under canal willows, pond & waterfall basins
    if (worldState.season === 1 && nightFactor > 0.15) {
      const fGlow = Math.min(1.0, (nightFactor - 0.15) * 1.6);
      for (const ff of SUMMER_FIREFLIES) {
        const blink = Math.max(0.15, 0.5 + 0.5 * Math.sin(t * 4.2 + ff.phase * 2.3));
        const fx = ff.bx + Math.sin(t * 0.62 + ff.phase) * ff.rad;
        const fz = ff.bz + Math.cos(t * 0.54 + ff.phase * 1.2) * ff.rad;
        const fy = ff.by + Math.sin(t * 1.5 + ff.phase) * 0.75;
        const sz = 0.22 * blink;
        pushD(fx, fy, fz, sz, sz, sz, t + ff.phase, 0, 0, ff.col, 2.4 * fGlow * blink);
      }
    }

    // K) Sculpted Voxel Clouds, Pagoda Beacon, Fireworks, Particles & Seasonal Weather!
    const nearCam = (px, py, pz, r) => camPos && ((px - camPos[0]) ** 2 + (py - camPos[1]) ** 2 + (pz - camPos[2]) ** 2) < r * r;
    if (A.Scene.pagodaBeacon && nightFactor > 0.25) {
      const ba = t * 0.9;
      pushD(A.Scene.pagodaBeacon.x + Math.cos(ba) * 1.2, A.Scene.pagodaBeacon.y + 0.4, A.Scene.pagodaBeacon.z + Math.sin(ba) * 1.2, 0.55, 0.55, 0.55, ba, 0, 0, hexToRgb('#fff5b8'), 2.4);
    }

    const smokeCol = hexToRgb('#ede9e6'), steamCol = hexToRgb('#eefaff');
    for(let i=0;i<particleCount;i++){
      const p=particles[i];
      const x=p.x+p.vx*p.wait,y=p.y+p.vy*p.wait,z=p.z+p.vz*p.wait;
      if(nearCam(x,y,z,10))continue;
      const u = p.life / p.max;
      const sz = p.s * (p.kind === 'smoke' || p.kind === 'steam' ? (0.7 + u * 0.9) * (1 - u * 0.62) : (1 - u * 0.92));
      if (sz <= 0.05) continue;
      if (p.kind === 'fw' || p.kind === 'spark' || p.kind === 'spirit') pushD(x, y, z, sz, sz, sz, t * 3, t * 2, 0, p.col, 2.4 * (1 - u * 0.65));
      else pushD(x, y, z, sz, sz, sz, t + p.x, 0, 0, (p.kind === 'steam' || p.kind === 'splash') ? steamCol : smokeCol, 0);
    }

    drawDistrictAttractions(pushD,dynamicLights,t,nightFactor,camPos);
    drawDistrictWorks(pushD,t,camPos);

    for (const pond of A.Scene.koiPonds) {
      if (camPos && (pond.x - camPos[0]) ** 2 + (pond.y - camPos[1]) ** 2 + (pond.z - camPos[2]) ** 2 > 112 ** 2) continue;
      for (let i = 0; i < 4; i++) {
        const phase = i * 1.57 + (pond.seed % 19) * 0.37;
        const a = t * (0.32 + i * 0.049) + phase;
        const rx = pond.rx * (i % 2 === 0 ? 0.49 : 0.65);
        const rz = pond.rz * (i % 2 === 0 ? 0.53 : 0.64);
        const x = pond.x + Math.cos(a) * rx, z = pond.z + Math.sin(a) * rz;
        const y = pond.y - 0.23 + Math.sin(t * 1.7 + phase) * 0.07;
        const yaw = Math.atan2(-Math.sin(a) * rx, Math.cos(a) * rz);
        const dx = Math.sin(yaw), dz = Math.cos(yaw);
        const [body, patch] = KOI_PATTERNS[i];
        pushD(x, y, z, 0.29, 0.19, 0.74, yaw, 0, 0, body);
        pushD(x + dx * 0.17, y + 0.071, z + dz * 0.17, 0.25, 0.10, 0.23, yaw, 0, 0, patch);
        pushD(x - dx * 0.14, y + 0.059, z - dz * 0.14, 0.22, 0.11, 0.16, yaw, 0, 0, patch);
        pushD(x + dx * 0.35, y + 0.005, z + dz * 0.35, 0.21, 0.14, 0.18, yaw, 0, 0, body);
        const tailYaw = yaw + Math.sin(t * 7.8 + phase) * 0.38;
        pushD(x - dx * 0.48, y, z - dz * 0.48, 0.19, 0.11, 0.30, tailYaw, 0, 0, body);
        if (Math.sin(t * 1.6 + phase) > 0.91) {
          drawFoam(pushD, x, pond.y, z, dx, dz, 0.36, phase, 2, t);
        }
      }
    }

    // Nighttime floating canal lanterns (灯籠流し) drifting gently southward along the main canal
    if (nightFactor > 0.12) {
      const floatCol = hexC('#4a2f1d');
      const lanternCols = [hexC('#ffd87a'), hexC('#ffb868'), hexC('#fff0b8')];
      const glow = Math.min(1.0, (nightFactor - 0.12) * 1.5);
      for (let i = 0; i < 16; i++) {
        const phase = i * 1.37;
        const z = 138 + ((t * 1.35 + i * 5.9) % 94);
        const x = 160 + Math.sin(t * 0.45 + phase) * 4.8;
        if (nearCam(x, 4.86, z, 2)) continue;
        pushD(x, 4.86, z, 0.38, 0.08, 0.38, phase, 0, 0, floatCol, 0);
        pushD(x, 5.05, z, 0.26, 0.30, 0.26, phase, 0, 0, lanternCols[i % 3], 2.3 * glow);
      }
    }

    const wCount = Math.floor(WEATHER_PARTS.length * clamp(wAlpha, 0, 1));
    if (wCount > 0) {
      if (effWeather === 'snow') {
        const snC = hexToRgb('#ffffff');
        const snS = 0.24 + 0.10 * wAlpha;
        for (let i = 0; i < wCount; i++) {
          const w = WEATHER_PARTS[i];
          if (!nearCam(w.x, w.y, w.z, 10)) pushD(w.x, w.y, w.z, snS, snS, snS, t + w.x, t + w.z, 0, snC, 0.32 * wAlpha);
        }
      } else if (effWeather === 'petals') {
        const sw = E.getSeasonWeights ? E.getSeasonWeights(worldState.season, worldState.seasonProgress || 0) : [1, 0, 0, 0];
        const autMix = (tfx && tfx.leaves) ? 1.0 : sw[2];
        const sakCols = SAK_COLS;
        const autCols = AUT_COLS;
        const pCols = PETAL_COLS;
        for (let k = 0; k < 3; k++) { const c = pCols[k], a0 = sakCols[k], b0 = autCols[k]; c[0] = a0[0] + (b0[0] - a0[0]) * autMix; c[1] = a0[1] + (b0[1] - a0[1]) * autMix; c[2] = a0[2] + (b0[2] - a0[2]) * autMix; }
        for (let i = 0; i < wCount; i++) {
          const w = WEATHER_PARTS[i];
          if (!nearCam(w.x, w.y, w.z, 10)) pushD(w.x, w.y, w.z, 0.24, 0.07, 0.24, t * 2 + w.x, t + w.z, 0, pCols[i % 3], 0.20 * wAlpha);
        }
      } else if (effWeather === 'rain') {
        const rC = hexToRgb('#b8dfff');
        for (let i = 0; i < wCount; i++) {
          const w = WEATHER_PARTS[i];
          pushD(w.x, w.y, w.z, 0.08, 1.35, 0.08, 0, 0, 0.12, rC, 0.16 * wAlpha);
        }
      }
    }
  }

  H.Creatures = {
    WHITE_FOXES, DEER_HERD, STREET_CATS, SHIBA_DOGS, SKY_DRAGON, SKY_PHOENIX,
    sampleDragonSpine, drawSkyDragon, drawGoldenPhoenix, DRAGON_FLIGHT_BOUNDS, DRAGONS,
    GLIDING_BOATS, SEA_TURTLE, KOI_FISH,
    isOpenWaterPoint, isBoatHullClear, sampleClosedRoute, rebuildMarineRoutes,
    snapCreaturesToGround, snapshotMarineRoutes, restoreMarineRoutes, updateAndDrawDynamic, drawCat, spawnCelebrationBurst, launchFirework,
  };
})();
