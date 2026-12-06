// Spacious 320x64x320 Growing Horseshoe-Bay Island, True Mainland Expansion Districts, Redesigned Farms & Zero-Water-Error Placement
(() => {
  'use strict';

  const H = (window.Hidamari = window.Hidamari || {});
  const { clamp, lerp, smoothstep, hash3, seededRng, noise2D, fbm2D, hexToRgb, shadeHex } = H.Math;
  const E = H.Engine;
  const A = H.Arch;
  const { SX, SY, SZ, M, setVox, getVox, setWater, getWater, setWalkY, heightMap, walkYMap } = E;

  const CX = 160, CZ = 160;
  const FOCUS_MAIN_ISLAND_ONLY = true;
  const NAV_NODES = {};

  // Spacious Orthogonal Town Lots with wide green lawns & clear setbacks from every road!
  const TOWN_LOTS = [
    // Market backing quarter (facing south cleanly onto z=144 Drum Bridge Avenue)
    { x: 132, z: 132, yaw: 0.0,           zone: 'market', arch: 'kura',    roofId: 'slate',      minLv: 1 },
    { x: 145, z: 132, yaw: 0.0,           zone: 'market', arch: 'machiya', roofId: 'azure',     minLv: 1 },
    // West avenue & green lawn quarter (generous breathing room around Zen Temple & Sakura Promenade)
    { x: 96,  z: 134, yaw: 0.0,           zone: 'west',   arch: 'machiya', roofId: 'celadon',   minLv: 1 },
    { x: 98,  z: 184, yaw: Math.PI * 0.5, zone: 'west',   arch: 'machiya', roofId: 'indigo',    minLv: 1 },
    { x: 82,  z: 184, yaw: 0.0,           zone: 'west',   arch: 'kura',    roofId: 'slate',     minLv: 2 },
    // East canal & dye-alley south quarter (clear of z=144, x=190, and Watermill pond)
    { x: 178, z: 154, yaw: Math.PI,       zone: 'dye',    arch: 'machiya', roofId: 'indigo',    minLv: 1 },
    { x: 180, z: 168, yaw: Math.PI * 0.5, zone: 'east',   arch: 'ryokan',  roofId: 'cedar',     minLv: 1 },
    // East lakeside & Noh amphitheater backdrop
    { x: 232, z: 182, yaw: -Math.PI * 0.5,zone: 'east',   arch: 'ryokan',  roofId: 'indigo',    minLv: 1 },
    { x: 232, z: 194, yaw: -Math.PI * 0.5,zone: 'east',   arch: 'machiya', roofId: 'celadon',   minLv: 2 },
    // Mainland expansion lots that organically populate the enlarged island as Lv grows!
    { x: 130, z: 114, yaw: 0.0,           zone: 'north',  arch: 'atelier', minLv: 4 },
    { x: 64,  z: 194, yaw: Math.PI * 0.5, zone: 'west',   arch: 'ryokan',  roofId: 'indigo',    minLv: 5 },
    { x: 64,  z: 208, yaw: Math.PI * 0.5, zone: 'west',   arch: 'kura',    roofId: 'slate',     minLv: 5 },
    { x: 244, z: 182, yaw: -Math.PI * 0.5,zone: 'east',   arch: 'kura',    minLv: 6 },
    { x: 251, z: 113, yaw: 0.0,           zone: 'east',   arch: 'machiya', minLv: 7 },
    { x: 74,  z: 142, yaw: 0.0,           zone: 'west',   arch: 'atelier', minLv: 8 },
    { x: 236, z: 122, yaw: -Math.PI * 0.5,zone: 'east',   arch: 'tower',   minLv: 8 },
    { x: 132, z: 92,  yaw: 0.0,           zone: 'north',  arch: 'machiya', minLv: 9 },
    { x: 182, z: 84,  yaw: 0.0,           zone: 'north',  arch: 'ryokan',  minLv: 9 },
  ];

  const SHORE_SIDES = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  const TILE_FACES = 0b110111; // The lower face is set into the paving bed.
  const isRoadStone = (m) => m === M.PATH_L || m === M.PATH_M;

  const isMeadow = (m) => m === M.GRASS_B || m === M.GRASS_M || m === M.GRASS_D ||
    m === M.MOSS_L || m === M.MOSS_D || m === M.SNOW || m === M.SNOW_SH;

  function softenGroundPalette(season) {
    const center = hexToRgb(['#73b84c','#59a448','#959d50','#e4edf2'][season]);
    const ids = [M.GRASS_D,M.MOSS_D,M.GRASS_M,M.MOSS_L,M.GRASS_B];
    for (let i = 0; i < ids.length; i++) {
      const strength = season === 3 ? 0.010 : 0.016;
      E.MATS[ids[i]].col = center.map(channel => Math.min(1, channel * (1 + (i - 2) * strength)));
    }
    E.MATS[M.SNOW].col = hexToRgb('#e8f0f3');
    E.MATS[M.SNOW_SH].col = hexToRgb('#e1eaf0');
  }

  function streetSpec(seed, theme = 'sakura_canal') {
    const colors = theme === 'snow_gassho' ? [0,5,6] : theme === 'maple_onsen' ? [6,1,0]
      : theme === 'tea_terrace' ? [0,11,6] : theme === 'wisteria_zen' ? [2,5,6] : [0,6,5,1];
    const n = seed >>> 0;
    const names = ['藍染の小町家','朝露の茶舗','風待ちの陶器店','ひだまり古書店','石畳の小さな宿'];
    return { pal:A.ROOF_PALETTES[colors[n % colors.length]], name:names[n % names.length], seed:n,
      tall:n % 5 !== 1, hipped:n % 4 === 1, plaster:n % 6 === 0 ? '#e9dbc6' : '#f4ead8',
      noren:['#365477','#466750','#984a43','#73516f'][n % 4],
      interiorType:n % 5 === 2 ? 'pottery' : n % 5 === 4 ? 'ryokan' : 'teahouse' };
  }

  function dressMainBlocks(season, seed, lv) {
    const terrainObjects = new Uint8Array(SX * SZ);
    function reserve(x, z, rx, rz) {
      for (let gz = Math.max(0, Math.floor(z - rz)); gz <= Math.min(SZ - 1, Math.floor(z + rz)); gz++) {
        for (let gx = Math.max(0, Math.floor(x - rx)); gx <= Math.min(SX - 1, Math.floor(x + rx)); gx++) {
          terrainObjects[gz * SX + gx] = 1;
        }
      }
    }
    // Include roofs and garden structures as well as the walking colliders.
    for (const b of A.Scene.microBoxes) {
      const gx = Math.floor(b.cx), gz = Math.floor(b.cz);
      if (gx < 1 || gx >= SX - 1 || gz < 1 || gz >= SZ - 1 || b.sy < 0.62) continue;
      const h = heightMap[gz * SX + gx] + 1;
      if (b.cy + b.sy / 2 < h + 0.48 || b.cy - b.sy / 2 > h + 14) continue;
      const c = Math.abs(Math.cos(b.yaw)), s = Math.abs(Math.sin(b.yaw));
      const tilt = Math.abs(Math.sin(b.pitch)) + Math.abs(Math.sin(b.roll));
      reserve(b.cx, b.cz, (c * b.sx + s * b.sz + b.sy * tilt) * 0.5,
        (s * b.sx + c * b.sz + b.sy * tilt) * 0.5);
    }
    const free = (x,z,rx,rz,h,planting) => {
      for (let gz = Math.floor(z - rz); gz <= Math.floor(z + rz); gz++) {
        for (let gx = Math.floor(x - rx); gx <= Math.floor(x + rx); gx++) {
          if (gx < 4 || gx >= SX-4 || gz < 4 || gz >= SZ-4) return false;
          if (planting && Math.hypot(gx + 0.5 - x, gz + 0.5 - z) > rx + 0.34) continue;
          const index = gz * SX + gx;
          if (terrainObjects[index] || E.bridgeGrid[index]) return false;
          const y = heightMap[index];
          if (planting && Math.hypot(gx + 0.5 - x, gz + 0.5 - z) > rx * 0.51) {
            if (y > h + 2 || isRoadStone(getVox(gx,y,gz))) return false;
            continue;
          }
          if (E.waterColMap[index] || E.blockedGrid[index] || y !== h || !isMeadow(getVox(gx,y,gz))) return false;
        }
      }
      return true;
    };

    let infill = 0;
    for (const [x,z,dx,dz,count] of [[41,144,1,0,12],[180,144,1,0,10],
      [116,88,0,1,20],[220,92,0,1,18],[215,233,1,0,6],[69,109,0,1,5]]) {
      for (let i = 0; i < count && infill < 18 + lv; i++) {
        for (const side of [-1,1]) {
          const px = x + i * 8.25 * dx - dz * side * 7.05;
          const pz = z + i * 8.25 * dz + dx * side * 7.05;
          const h = heightMap[Math.floor(pz) * SX + Math.floor(px)];
          if (h < 5 || !free(px,pz,3.32,3.32,h,false)) continue;
          const roadH = heightMap[Math.floor(z + i * 8.25 * dz) * SX + Math.floor(x + i * 8.25 * dx)];
          const road = getVox(Math.floor(x + i * 8.25 * dx),roadH,Math.floor(z + i * 8.25 * dz));
          if (roadH !== h || !isRoadStone(road)) continue;
          A.buildStreetMachiya(px,h+1,pz,Math.atan2(dz*side,-dx*side),season,streetSpec(seed + infill * 7));
          reserve(px,pz,3.35,3.35);
          infill++;
        }
      }
    }

    // Look for continuous buildable blocks and introduce short, paved lanes.
    const lanePlans = [];
    for (let z=53;z<278;z+=7.6) for(let x=45;x<275;x+=7.6) {
      const h=heightMap[Math.floor(z)*SX+Math.floor(x)];
      if(h<5) continue;
      for(const orientation of [0,1]) {
        const dx=1-orientation,dz=orientation, plots=[];
        for(const side of [-1,1]) for(let k=-1;k<=1;k++) {
          const px=x+dx*k*7.8-dz*side*4.9, pz=z+dz*k*7.8+dx*side*4.9;
          if(free(px,pz,3.28,3.28,h,false)) plots.push({px,pz,side});
        }
        if(plots.length<2) continue;
        const laneClear=Array.from({length:15},(_,k)=>k-7).every(k=>free(x+dx*k*1.5,z+dz*k*1.5,0.85,0.85,h,false));
        if(laneClear) lanePlans.push({x,z,h,dx,dz,plots});
      }
    }
    lanePlans.sort((a,b)=>b.plots.length-a.plots.length);
    let lanes=0;
    for(const {x,z,h,dx,dz,plots} of lanePlans) {
      if(lanes>=4) break;
      if(!free(x,z,1.15,1.15,h,false)) continue;
      const valid=plots.filter(({px,pz})=>free(px,pz,3.28,3.28,h,false));
      if(valid.length<2) continue;
      paintPath(x-dx*12,z-dz*12,x+dx*12,z+dz*12,1.45);
      reserve(x,z,dx?12.5:1.35,dz?12.5:1.35);
      for(const {px,pz,side} of valid) {
        A.buildStreetMachiya(px,h+1,pz,Math.atan2(dz*side,-dx*side),season,streetSpec(seed+infill*7));
        reserve(px,pz,3.39,3.39);
        infill++;
      }
      for(const side of [-1,1]) {
        A.buildPlantingPocket(x+dx*10.25-dz*side*2.65,h+1,z+dz*10.25+dx*side*2.65,side,lanes,season);
      }
      lanes++;
    }

    const before = A.Scene.treePlots.length;
    const candidates = [];
    for (let z = 15; z < SZ - 13; z += 2.65) for (let x = 15; x < SX - 13; x += 2.65) {
      const px=x+(hash3(x,seed,z)-0.5)*1.9, pz=z+(hash3(z,seed+3,x)-0.5)*1.9;
      const gx=Math.floor(px), gz=Math.floor(pz), h=heightMap[gz*SX+gx];
      if (h<5 || !isMeadow(getVox(gx,h,gz))) continue;
      const coast = Math.hypot((px-160)/138,(pz-156)/122);
      const grove = noise2D(px*0.049,pz*0.049,seed+97);
      const weight = (coast > 0.77 ? 0.38 : 0) + (h >= 8 ? 0.26 : 0) + grove;
      candidates.push({ px,pz,h,weight,grove });
    }
    candidates.sort((a,b)=>b.weight-a.weight);
    const target = before * 3;
    const groves = [];
    for (const {px,pz,h,grove} of candidates) {
      if (A.Scene.treePlots.length >= target) break;
      const n=hash3(px,seed+19,pz);
      const kind=season===3?'pine':n>0.75?'pine':grove>0.62?'maple':n>0.34?'sakura':'green';
      const scale=1.02+n*0.23;
      const radius=(n<=0.10?2.90:kind==='pine'?2.15:2.23)*scale;
      if (!free(px,pz,radius,radius,h,true)) continue;
      if (A.Scene.treePlots.some(t=>Math.hypot(t.x-px,t.z-pz)<t.r+radius+0.18)) continue;
      if (season !== 3 && n < 0.075) A.buildBambooClusterModule(px,h+1,pz,n*71,scale*0.82);
      else A.buildDetailedTree(px,h+1,pz,n*6.28,kind,season,scale,Math.round(seed+px*17+pz*41),'terrain',n>0.10);
      const index=Math.floor(pz)*SX+Math.floor(px);
      E.blockedGrid[index]=1;
      setWalkY(Math.floor(px),Math.floor(pz),-1);
      groves.push({px,pz,h,n});
    }
    for (let i=0;i<groves.length;i+=2) {
      const {px,pz,h,n}=groves[i], x=px+Math.cos(n*48)*1.5, z=pz+Math.sin(n*48)*1.5;
      if (heightMap[Math.floor(z)*SX+Math.floor(x)]===h) A.buildPlantingPocket(x,h+1,z,n*6.28,i,season);
    }
    A.Scene.landscapeStats = { mainTrees: A.Scene.treePlots.length, legacyMainTrees: before, mainInfill: infill, mainLanes: lanes };
  }

  function dressMainPromenades(season, seed) {
    const colors = season === 3 ? ['#cddbe6', '#dfe9ef', '#e8eff5', '#c5d3de'] : ['#c7bba2', '#d9cbaf', '#e1d4bc', '#bfb39c'];
    const existingPaving=new Uint8Array(SX*SZ);
    for(const b of A.Scene.microBoxes) {
      const gx=Math.floor(b.cx),gz=Math.floor(b.cz);
      if(gx<1||gx>=SX-1||gz<1||gz>=SZ-1||b.sy>0.35||b.sx*b.sz<0.36||
        Math.abs(b.pitch)>0.025||Math.abs(b.roll)>0.025) continue;
      const y=heightMap[gz*SX+gx]+1;
      const top=b.cy+b.sy*0.5;
      if(top<y+0.027||top>y+0.19) continue;
      const c=Math.abs(Math.cos(b.yaw)),si=Math.abs(Math.sin(b.yaw));
      const rx=(b.sx*c+b.sz*si)*0.5,rz=(b.sz*c+b.sx*si)*0.5;
      for(let z=Math.max(0,Math.floor(b.cz-rz));z<=Math.min(SZ-1,Math.floor(b.cz+rz));z++) {
        for(let x=Math.max(0,Math.floor(b.cx-rx));x<=Math.min(SX-1,Math.floor(b.cx+rx));x++) existingPaving[z*SX+x]=1;
      }
    }
    for (let z = 12; z < SZ - 12; z++) {
      for (let x = 12; x < SX - 12; x++) {
        const index = z * SX + x, h = heightMap[index];
        if (existingPaving[index] || walkYMap[index] <= 0 || !isRoadStone(getVox(x, h, z)) || E.bridgeGrid[index]) continue;
        if (E.isInsideBuildingCollider(x + 0.5, z + 0.5, 0.38)) continue;
        const variation = hash3(x, seed, z);
        const px = x + 0.5, pz = z + 0.5;
        const split = (x + z) % 3 === 0;
        const y = h + 1.024 + (variation > 0.78 ? 0.008 : 0);
        const tone = Math.min(colors.length - 1, Math.floor(variation * colors.length));
        if (split) {
          const along = x % 2 === 0;
          for (const side of [-1, 1]) {
            A.addBox(px + (along ? side * 0.25 : 0), y + side * 0.004, pz + (along ? 0 : side * 0.25),
              along ? 0.46 : 0.95, 0.061, along ? 0.95 : 0.46, colors[(tone + (side > 0 ? 1 : 0)) % colors.length], 0, 0, 0, 0, 0.96, TILE_FACES);
          }
        } else {
          A.addBox(px, y, pz, 0.954, 0.061, 0.947, colors[tone], 0, 0, 0, 0, 0.96, TILE_FACES);
        }
      }
    }

    for (const [x0, z0, dx, dz, count, width] of [
      [52,144,1,0,8,2.7], [185,144,1,0,6,2.7], [116,125,0,1,10,2.6], [220,103,0,1,10,2.6],
    ]) {
      for (let i = 0; i < count; i++) {
        const along = 4 + i * 9.2, side = i % 2 === 0 ? 1 : -1;
        const x = x0 + dx * along - dz * side * (width + 1.35);
        const z = z0 + dz * along + dx * side * (width + 1.35);
        if (!E.isSolidDryGround(x, z, 1.12) || E.isInsideBuildingCollider(x, z, 1.65)) continue;
        const gx = Math.floor(x), gz = Math.floor(z), h = heightMap[gz * SX + gx];
        const top = getVox(gx, h, gz);
        if (top !== M.GRASS_M && top !== M.GRASS_B && top !== M.GRASS_D && top !== M.MOSS_L) continue;
        const kind = (i + (dx ? 2 : 0)) % 5;
        A.buildStreetProp(x, h + 1, z, Math.atan2(-dz, dx) + (side < 0 ? Math.PI : 0), kind, season);
        if (kind !== 2 && kind !== 4) E.addSolidBox(x - 0.39, x + 0.39, z - 0.39, z + 0.39, 0.08);
      }
    }
  }

  function buildMainGardenPonds(season) {
    let placed = 0;
    for (const [x, z] of [[125.5,151.5],[202.5,158.5],[234.5,164.5],[200.5,224.5],[122.5,173.5],[101.5,151.5],[103.5,169.5],[226.5,159.5],[208.5,181.5],[128.5,123.5],[206.5,165.5]]) {
      const rx = 3.6, rz = 3.2;
      const bank = [];
      const surface = heightMap[Math.floor(z) * SX + Math.floor(x)];
      if (surface < 5) continue;
      let clear = true;
      for (let gz = Math.floor(z - rz - 0.7); gz <= Math.floor(z + rz + 0.7) && clear; gz++) {
        for (let gx = Math.floor(x - rx - 0.7); gx <= Math.floor(x + rx + 0.7); gx++) {
          const d = Math.hypot((gx + 0.5 - x) / rx, (gz + 0.5 - z) / rz);
          if (d > 1.15) continue;
          const id = gz * SX + gx, m = getVox(gx, surface, gz);
          if (heightMap[id] !== surface || E.waterColMap[id] || E.bridgeGrid[id] ||
            E.isInsideBuildingCollider(gx + 0.5, gz + 0.5, 1.2) ||
            ![M.GRASS_B, M.GRASS_M, M.GRASS_D, M.MOSS_L, M.MOSS_D].includes(m)) { clear = false; break; }
          bank.push([gx, gz, d]);
        }
      }
      if (!clear) continue;
      const wy = surface - 1;
      const wet = new Set();
      for (const [gx, gz, d] of bank) {
        if (d >= 1) continue;
        setVox(gx, surface, gz, 0);
        setVox(gx, wy, gz, 0);
        setVox(gx, wy - 1, gz, d > 0.75 ? M.SAND_M : M.STONE_D);
        setWater(gx, wy, gz, 4);
        heightMap[gz * SX + gx] = wy - 1;
        setWalkY(gx, gz, -1);
        wet.add(gz * SX + gx);
      }
      A.buildPondGarden(x, wy + 0.82, z, rx, rz, season, (px, pz) => wet.has(Math.floor(pz) * SX + Math.floor(px)));
      placed++;
      if (placed === 2) break;
    }
  }

  function registerMainShoreFoam(seed) {
    for (let z = 3; z < SZ - 3; z++) {
      for (let x = 3; x < SX - 3; x++) {
        const h = heightMap[z * SX + x];
        let channel = -1;
        if (E.waterColMap[z * SX + x]) {
          for (let y = Math.min(SY - 2, Math.max(h + 3, 5)); y >= 3; y--) {
            if (getWater(x, y, z) === 1 && !getWater(x, y + 1, z) && !getVox(x, y + 1, z)) {
              channel = y;
              break;
            }
          }
        }
        const canal = channel >= 0;
        if (!canal && (h > 2 || E.waterColMap[z * SX + x])) continue;
        const east = x + 0.5, south = z + 0.5;
        const isFall = canal && ((z >= 90 && z < 93) || (z >= 133 && z < 136)) && x >= 155 && x <= 165;
        const choice = hash3(x + seed, 121, z);
        if (!isFall && choice > (canal ? 0.23 : 0.19)) continue;
        const edge = SHORE_SIDES.find(([dx, dz]) => {
          const nh = heightMap[(z + dz) * SX + x + dx];
          return canal ? nh > channel : nh >= 3;
        });
        if (!edge && !isFall) continue;
        const [dx, dz] = edge || [0, -1];
        A.Scene.shoreFoam.push({ x: east + dx * 0.22, y: canal ? channel + 0.82 : E.SEA_Y, z: south + dz * 0.22,
          dx, dz, size: isFall ? 2 : 1, mode: canal ? 1 : 0, phase: choice * 17 + (x + z) % 11 });
      }
    }
  }

  // Helper: Paint crisp stone promenade road along polyline (NEVER paints inside buildings or on water!)
  function paintPath(x1, z1, x2, z2, halfW = 2.2) {
    const dist = Math.hypot(x2 - x1, z2 - z1);
    const steps = Math.max(2, Math.ceil(dist * 2.0));
    const hw = Math.ceil(halfW);
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const px = Math.round(lerp(x1, x2, u)), pz = Math.round(lerp(z1, z2, u));
      for (let dz = -hw; dz <= hw; dz++) {
        for (let dx = -hw; dx <= hw; dx++) {
          if (Math.hypot(dx, dz) > halfW) continue;
          const gx = px + dx, gz = pz + dz;
          if (gx < 3 || gx >= SX - 3 || gz < 3 || gz >= SZ - 3) continue;
          if (E.isWaterAt(gx + 0.5, gz + 0.5)) continue;
          if (E.isInsideBuildingCollider(gx + 0.5, gz + 0.5, 0.95)) continue;
          const sy = heightMap[gz * SX + gx];
          if (sy >= 5 && walkYMap[gz * SX + gx] > 0) {
            setVox(gx, sy, gz, ((gx + gz) % 3 === 0) ? M.PATH_M : M.PATH_L);
          }
        }
      }
    }
  }

  // Helper: Sculpted Ishigaki stone terrace platform with natural horizontal travertine strata
  function carveTerrace(x0, x1, z0, z1, topY, floorMat = M.PATH_L, wallMat = M.ISHIGAKI) {
    for (let z = z0; z <= z1; z++) {
      for (let x = x0; x <= x1; x++) {
        if (x < 3 || x >= SX - 3 || z < 3 || z >= SZ - 3) continue;
        const isEdge = (x === x0 || x === x1 || z === z0 || z === z1);
        for (let y = 0; y <= topY; y++) {
          let m = wallMat;
          if (y === topY) {
            m = isEdge ? M.STONE_L : floorMat;
          } else {
            const h = hash3(x, y * 3, z);
            if (wallMat === M.CLIFF_L) {
              m = h > 0.78 ? M.STONE_M : (y % 3 === 0 || h > 0.53) ? M.CLIFF_D : M.CLIFF_L;
            } else {
              m = (y % 2 === 0 && h > 0.55) ? M.ISHIGAKI_D : (h > 0.84 ? M.STONE_L : M.ISHIGAKI);
            }
          }
          setVox(x, y, z, m);
          setWater(x, y, z, 0);
        }
        for (let y = topY + 1; y <= topY + 12; y++) { setVox(x, y, z, 0); setWater(x, y, z, 0); }
        E.waterColMap[z * SX + x] = 0;
        heightMap[z * SX + x] = topY;
        setWalkY(x, z, topY + 1.0);
      }
    }
  }

  // =========================================================================
  // DISTRICT 1: INDIGO DYEING WORKSHOP ALLEY (dye.webp!)
  // =========================================================================
  function buildDyeingAlley(season) {
    const cz = 138;
    for (let x = 168; x <= 193; x++) {
      for (let dz = -1; dz <= 0; dz++) {
        const gz = cz + dz;
        setVox(x, 5, gz, 0);
        setVox(x, 4, gz, M.STONE_L);
        setWater(x, 5, gz, 1);
        heightMap[gz * SX + x] = 4;
        setWalkY(x, gz, -1);
      }
      setVox(x, 5, cz - 2, M.STONE_L);
      setVox(x, 5, cz + 1, M.STONE_L);
    }
    for (const bx of [174, 188]) {
      A.addBox(bx, 6.12, cz - 0.5, 2.8, 0.22, 3.2, '#ba8752');
      E.addBridgeCollider(bx - 1.4, bx - 1.2, cz - 2.1, cz + 1.1, 0.14);
      E.addBridgeCollider(bx + 1.2, bx + 1.4, cz - 2.1, cz + 1.1, 0.14);
      for (let dz = -1; dz <= 0; dz++) {
        setWalkY(bx, cz + dz, 6.24, true);
        E.setBridgeDir(bx, cz + dz, 2);
      }
    }

    const dyeCols = ['#243f70', '#6999c2', '#f2ecd8', '#1e3a66', '#467ab0', '#2b4f85'];
    for (let i = 0; i < 6; i++) {
      const fx = 171.2 + i * 3.8;
      if (Math.abs(fx - 174) < 1.2 || Math.abs(fx - 188) < 1.2) continue;
      A.addBox(fx - 1.05, 7.6, cz - 1.5, 0.17, 3.7, 0.17, '#b58d4e');
      A.addBox(fx + 1.05, 7.6, cz - 1.5, 0.17, 3.7, 0.17, '#b58d4e');
      A.addBox(fx, 9.42, cz - 1.5, 2.42, 0.18, 0.18, '#cca460');
      A.Scene.dyeBanners.push({
        x: fx, y: 7.75, z: cz - 1.5, col: dyeCols[i % dyeCols.length],
        ink: (i === 2) ? '#264475' : '#f4eedd', pattern: i % 3, phase: i * 1.1,
      });
    }

    // Open-Air Indigo Dye Workshop Pavilion at (182, 131)
    const F = A.makeFrame(182, 6.0, 131, 0);
    F.box(0, 0.16, 0, 11.4, 0.32, 6.8, '#d4c6ac');
    F.box(0, 2.1, -3.1, 11.0, 3.8, 0.28, '#f2ead9');
    F.box(0, 2.1, -3.0, 10.6, 0.18, 0.14, '#593722');
    for (const px of [-5.2, -1.8, 1.8, 5.2]) {
      F.box(px, 2.1, 3.0, 0.30, 3.8, 0.30, '#b5392c');
      F.box(px, 2.1, -3.0, 0.30, 3.8, 0.30, '#593722');
    }
    const vatCols = ['#1b3668', '#2a558c', '#4cc2d8'];
    for (let vi = 0; vi < 3; vi++) {
      const vx = -2.6 + vi * 2.6;
      F.box(vx, 0.72, 0.45, 2.05, 1.12, 2.05, '#9e978b');
      F.box(vx, 1.24, 0.45, 1.65, 0.14, 1.65, vatCols[vi], vi === 2 ? 0.35 : 0.08);
    }
    // Bamboo spout pouring directly into the center of the 3rd rinse vat water surface (x=2.6)!
    F.box(3.55, 1.85, 0.45, 1.9, 0.24, 0.24, '#b58d4e', 0, 0, 0, 0.10);
    F.box(2.70, 1.54, 0.45, 0.26, 0.64, 0.26, '#96ebff', 0.85);
    F.box(-4.2, 0.56, 1.6, 0.72, 0.64, 0.72, '#b07b46');
    F.box(0, 1.85, -1.8, 3.2, 0.12, 0.12, '#8c6238');
    for (let ci = -1; ci <= 1; ci++) F.box(ci * 0.85, 1.28, -1.8, 0.62, 1.15, 0.10, dyeCols[(ci + 3) % dyeCols.length]);
    A.buildRoof(F, 4.05, 5.6, 3.5, 4, A.ROOF_PALETTES[0], season, { form: 'kirizuma' });
    F.light(0, 3.2, 1.6, 1.0, 0.78, 0.40, 18, false);
    F.collider(5.5, 3.3, 0.3);

    const dyerP = F.pt(-0.9, 0.32, -1.0);
    const custP = F.pt(-1.0, 0.0, 4.4);
    A.Scene.workStations.push({
      kind: 'dye', label: '藍染め工房',
      x: dyerP[0], y: dyerP[1], z: dyerP[2], yaw: 0.0,
      role: '藍染め職人', shirt: '#2b4d82', obi: '#f2ead4', hat: 3,
      customers: [{ x: custP[0], y: custP[1], z: custP[2], yaw: Math.PI, occupiedBy: null }],
    });
    A.Scene.enterableBuildings.push({
      name: 'ひだまり藍染め工房', interiorType: 'kimono', variant: 'dye', twoStory: false,
      norenHex: '#243f70', seed: 301, cx: 182, cy: 8.5, cz: 131, doorX: 182, doorY: 7.2, doorZ: 135.5, radius: 7.2,
    });
  }

  // =========================================================================
  // DISTRICT 2: WALLED KYOTO ZEN TEMPLE & KARESANSUI GARDEN (zen.webp!)
  // =========================================================================
  function buildZenTemple(cx, baseY, cz, season) {
    const y0 = baseY + 1.0;
    const hw = 11.2, hd = 9.2;
    const F = A.makeFrame(cx, y0, cz, 0);

    F.box(0, 0.08, 0, hw * 2 - 0.8, 0.16, hd * 2 - 0.8, season === 3 ? '#eaf2fa' : '#efe6d2');
    for (let rz = -hd + 4.8; rz <= hd - 1.6; rz += 0.85) {
      F.box(0, 0.17, rz, hw * 2 - 2.4, 0.03, 0.14, season === 3 ? '#dde8f5' : '#e0d5bc');
    }
    const rocks = [[-4.8, 1.4, 1.35], [0.6, -0.8, 1.15], [4.8, 2.4, 1.45]];
    for (const [rx, rz, rs] of rocks) {
      for (let ring = 1; ring <= 4; ring++) {
        const rr = rs * 0.92 + ring * 0.56;
        const segs = 12 + ring * 4;
        const arcLen = (2 * Math.PI * rr) / segs + 0.08;
        for (let seg = 0; seg < segs; seg++) {
          const a = (seg / segs) * Math.PI * 2;
          F.box(rx + Math.cos(a) * rr, 0.19, rz + Math.sin(a) * rr, 0.16, 0.07, arcLen, season === 3 ? '#d4e2f2' : '#d5c7ab', 0, -a);
        }
      }
      F.box(rx, 0.26, rz, rs * 1.55, 0.20, rs * 1.45, season === 3 ? '#d5e3f2' : '#6cb044');
      F.box(rx, 0.84, rz, rs * 1.05, rs * 1.02, rs * 0.98, '#4e4d4a');
      F.box(rx + rs * 0.54, 0.54, rz + rs * 0.28, rs * 0.56, rs * 0.50, rs * 0.52, '#5c5b57');
      F.box(rx - rs * 0.45, 0.46, rz - rs * 0.30, rs * 0.46, rs * 0.42, rs * 0.44, '#444340');
    }

    for (const [px, pz] of [[-2.4, 7.2], [-2.2, 5.8], [6.4, 1.8], [7.0, 0.4], [7.4, -1.0], [7.8, -2.4]]) {
      F.box(px, 0.20, pz, 1.15, 0.14, 0.86, '#bdb6a6');
    }

    const tz = -hd + 2.8;
    F.box(1.4, 0.48, tz + 0.5, 16.4, 0.96, 4.4, '#b8824c');
    F.box(1.4, 2.30, tz - 1.4, 16.0, 3.2, 0.30, '#f5eddc');
    for (let px = -6.2; px <= 9.0; px += 3.0) {
      F.box(px, 2.35, tz + 2.3, 0.28, 3.4, 0.28, '#593722');
      F.box(px, 2.35, tz - 1.3, 0.28, 3.4, 0.28, '#593722');
    }
    F.box(4.8, 1.02, tz + 1.5, 0.92, 0.18, 0.92, '#c9382b');
    const monkP = F.pt(3.4, 1.02, tz + 1.4);
    A.Scene.seatSpots.push({ x: monkP[0], y: monkP[1], z: monkP[2], yaw: 0.0, mode: 1, col: '#4a7054', hat: 0, label: '禅寺の縁側', occupiedBy: null });
    const hallF = A.makeFrame(cx + 1.4, y0, cz + tz + 0.3, 0);
    A.buildRoof(hallF, 4.10, 8.6, 2.8, 5, A.ROOF_PALETTES[6], season, { form: 'irimoya' });

    for (let bi = 0; bi < 12; bi++) {
      const bx = -hw + 1.5 + (bi % 3) * 1.15;
      const bz = -4.2 + Math.floor(bi / 3) * 2.05;
      const bh = 5.8 + ((bi * 7) % 5) * 0.72;
      F.box(bx, bh * 0.5 + 0.2, bz, 0.36, bh, 0.36, bi % 2 === 0 ? '#8ac94c' : '#6cb03e');
      for (let ny = 1.4; ny < bh - 0.5; ny += 1.4) F.box(bx, ny, bz, 0.40, 0.08, 0.40, '#538a32');
      F.box(bx, bh + 0.45, bz, 1.55, 0.72, 1.55, '#9ed95e');
      F.box(bx + 0.42, bh - 0.35, bz + 0.35, 1.25, 0.55, 1.25, '#7cc246');
    }

    const wallSeg = (wx, wz, sx2, sz2) => {
      F.box(wx, 1.15, wz, sx2, 2.1, sz2, '#f3ebda');
      F.box(wx, 0.28, wz, sx2 + 0.14, 0.56, sz2 + 0.14, '#7d776c');
      F.box(wx, 2.28, wz, sx2 + 0.38, 0.26, sz2 + 0.38, '#2b5e57');
    };
    wallSeg(-hw, 0, 0.46, hd * 2);
    wallSeg( hw, 0, 0.46, hd * 2);
    wallSeg(0, -hd, hw * 2, 0.46);
    wallSeg(-hw + 3.2, hd, 6.4, 0.46);
    wallSeg(hw - 5.2, hd, 10.4, 0.46);

    const gx = -2.4, gz = hd;
    F.box(gx - 2.3, 1.85, gz, 0.38, 3.6, 0.38, '#593722');
    F.box(gx + 2.3, 1.85, gz, 0.38, 3.6, 0.38, '#593722');
    F.box(gx, 3.1, gz, 4.9, 0.32, 0.36, '#593722');
    const gateF = A.makeFrame(cx + gx, y0, cz + gz, 0);
    A.buildRoof(gateF, 3.45, 3.6, 1.9, 4, A.ROOF_PALETTES[6], season, { form: 'kirizuma' });

    F.light(0, 3.5, 0, 1.0, 0.80, 0.44, 22, true);
    F.collider(hw - 0.3, hd - 0.3, 0.2);
    A.Scene.enterableBuildings.push({
      name: '白砂の枯山水・静心禅寺', interiorType: 'shrine', variant: 'zen', twoStory: false,
      seed: 412, cx, cy: y0 + 2.8, cz: cz + tz, doorX: cx + gx, doorY: y0 + 1.4, doorZ: cz + hd + 2.4, radius: 11.5,
    });
  }

  // =========================================================================
  // DISTRICT 3: 3-TIER HOT SPRING RESORT (bath.webp!) — Cascade lands in Stone Bath Pool!
  // =========================================================================
  function buildOnsenVillage(season) {
    carveTerrace(86, 120, 88, 106, 12, M.GRASS_M, M.ISHIGAKI);
    carveTerrace(88, 122, 106, 120, 9, M.PATH_L, M.ISHIGAKI);
    carveTerrace(92, 122, 120, 130, 5, M.PATH_L, M.ISHIGAKI);

    A.buildStoneStairs(114, 13.0, 106, 114, 10.0, 112, 2.2, false, season);
    A.buildStoneStairs(116, 10.0, 118, 116, 6.0, 125, 2.2, false, season);

    // Hot spring cascade descending beside stairs AND landing cleanly into a Stone Catch Basin Pool at bottom!
    for (let z = 104; z <= 124; z++) {
      const y = z < 107 ? 12 : (z < 112 ? Math.round(lerp(12, 9, (z - 106) / 6)) : (z < 118 ? 9 : Math.round(lerp(9, 5, (z - 117) / 7))));
      const cx = z < 114 ? 111 : 113;
      setVox(cx, y, z, M.STONE_M);
      setWater(cx, y + 1, z, 3);
      setWalkY(cx, z, -1);
      if (z % 4 === 0) A.Scene.steamSpots.push({ x: cx + 0.5, y: y + 1.8, z: z + 0.5, rad: 0.7 });
    }
    E.addSolidBox(110.5, 111.9, 104.0, 113.8, 0.12);
    E.addSolidBox(112.4, 113.9, 113.8, 124.8, 0.12);
    // Stone Catch Pool at the foot of the hot spring cascade (so water ALWAYS lands in a water basin!)
    for (let z = 125; z <= 127; z++) {
      for (let x = 112; x <= 114; x++) {
        setVox(x, 4, z, M.STONE_D);
        setVox(x, 5, z, 0);
        setWater(x, 5, z, 3);
        heightMap[z * SX + x] = 4;
        setWalkY(x, z, -1);
      }
    }
    E.addSolidBox(111.6, 114.9, 124.6, 128.0, 0.15);
    A.addBox(113.5, 6.08, 127.8, 3.6, 0.36, 0.45, '#b8ae9c');
    A.addBox(111.7, 6.08, 126.2, 0.45, 0.36, 3.2, '#b8ae9c');
    A.Scene.steamSpots.push({ x: 113.5, y: 6.4, z: 126.3, rad: 1.4 });

    // Top Tier: 5-Story Pagoda & Bamboo Rotenburo Pool
    A.buildPagoda(95, 12, 95, season);
    const poolX0 = 104, poolX1 = 116, poolZ0 = 92, poolZ1 = 100;
    for (let z = poolZ0; z <= poolZ1; z++) {
      for (let x = poolX0; x <= poolX1; x++) {
        const edge = (x === poolX0 || x === poolX1 || z === poolZ0 || z === poolZ1);
        if (edge) {
          setVox(x, 12, z, M.STONE_L);
          setWalkY(x, z, -1);
        } else {
          setVox(x, 12, z, 0);
          setVox(x, 11, z, M.STONE_M);
          setWater(x, 12, z, 3);
          heightMap[z * SX + x] = 11;
          setWalkY(x, z, -1);
        }
      }
    }
    A.addBox(110, 14.3, 91.2, 13.8, 2.5, 0.32, '#c8b878');
    A.addBox(103.2, 14.3, 96, 0.32, 2.5, 9.8, '#c8b878');
    A.addBox(110, 13.6, 92.6, 2.2, 1.7, 1.5, '#8c867a');
    A.addBox(110, 13.4, 93.4, 0.72, 1.25, 0.45, '#7de6f0', 0.85);
    A.Scene.steamSpots.push({ x: 110, y: 13.2, z: 96, rad: 3.8 });
    A.buildToriiGate(115, 12, 102, 0.82, 0, season);
    A.buildTree(101, 12, 95, 'maple_red', season, 1.05, 61);
    A.buildBambooGrove(106, 12, 90, 8, 1.8, 62);
    A.buildBambooGrove(117, 12, 92, 7, 1.8, 63);
    A.buildStoneLantern(104, 12, 101, season);
    A.buildStoneLantern(112, 12, 101, season);
    for (const [bx, bz, byaw] of [[107.2, 96.2, 0.4], [112.4, 95.8, -0.5], [109.8, 98.0, 0.1]]) {
      A.Scene.seatSpots.push({ x: bx, y: 12.6, z: bz, yaw: byaw, mode: 3, hat: 0, label: '露天風呂', occupiedBy: null });
    }

    // Middle Tier: Grand Onsen Ryokan
    A.buildParametricBuilding(102, 9, 111, 0, season, A.createBuildingSpec(701, {
      archetype: 'ryokan', roofId: 'indigo', wallId: 'vermilion_hall', stories: 1,
      widthScale: 1.15, depthScale: 0.92, hasWing: true, norenHex: '#f5efe2', name: '秘湯の宿・月影楼',
    }));
    A.buildBambooGrove(91, 9, 111, 7, 1.8, 65);
    A.buildTree(112, 9, 109, 'maple_gold', season, 1.0, 66);
    A.buildStoneLantern(111, 9, 116, season);

    // Lower Tier: Covered Ashiyu Footbath Pavilion + Dark-Walled Kura Tea House
    const AF = A.makeFrame(98, 6.0, 124, 0);
    AF.box(0, 0.34, 0, 5.8, 0.68, 4.0, '#d4c6ac');
    AF.box(0, 0.64, 0.35, 3.8, 0.30, 1.65, '#5adce8', 0.65);
    AF.box(0, 0.82, -0.88, 4.4, 0.52, 0.88, '#ba8650');
    for (const px of [-2.55, 2.55]) for (const pz of [-1.7, 1.7]) AF.box(px, 2.25, pz, 0.28, 3.3, 0.28, '#cf3a2c');
    AF.box(-2.55, 3.0, 1.75, 0.42, 0.54, 0.42, '#ffeba4', 2.2);
    AF.box( 2.55, 3.0, 1.75, 0.42, 0.54, 0.42, '#ffeba4', 2.2);
    A.buildRoof(AF, 3.95, 3.3, 2.5, 4, A.ROOF_PALETTES[0], season, { form: 'irimoya' });
    A.Scene.steamSpots.push({ x: 98, y: 7.05, z: 124.35, rad: 1.6 });
    AF.light(0, 3.0, 1.8, 1.0, 0.78, 0.38, 15, false);
    for (const sx of [-1.15, 0.0, 1.15]) {
      const sp = AF.pt(sx, 1.05, -0.68);
      A.Scene.seatSpots.push({ x: sp[0], y: sp[1], z: sp[2], yaw: 0.0, mode: 4, hat: 0, label: '温泉の足湯', occupiedBy: null });
    }
    AF.collider(3.0, 2.1, 0.35);

    A.buildParametricBuilding(108, 5, 125, 0, season, A.createBuildingSpec(702, {
      archetype: 'kura', roofId: 'celadon', wallId: 'kura_charcoal', stories: 2,
      widthScale: 0.88, depthScale: 0.85, norenHex: '#b85c38', name: '湯上がりの黒蔵茶房',
    }));
    A.buildTree(91, 5, 124, 'maple', season, 1.05, 67);
    A.buildTree(120, 9, 114, 'maple_gold', season, 1.0, 68);
  }

  // =========================================================================
  // DISTRICT 4: NORTH COASTAL GORGE, WATERFALL & CRAFTED KOINOBORI (carp.webp!)
  // =========================================================================
  function buildKoinoboriGorge(season) {
    carveTerrace(138, 151, 94, 118, 12, M.GRASS_B, M.CLIFF_L);
    carveTerrace(169, 182, 94, 118, 12, M.GRASS_B, M.CLIFF_L);
    carveTerrace(145, 152, 109, 115, 7, M.PATH_L, M.CLIFF_L);
    carveTerrace(168, 175, 109, 115, 7, M.PATH_L, M.CLIFF_L);

    A.buildStoneStairs(143, 13.0, 112, 149, 8.0, 112, 1.8, false, season);
    A.buildStoneStairs(177, 13.0, 112, 171, 8.0, 112, 1.8, false, season);
    A.buildStoneStairs(148, 8.0, 115, 148, 6.0, 122, 1.8, false, season);
    A.buildStoneStairs(172, 8.0, 115, 172, 6.0, 122, 1.8, false, season);

    const x1 = 152, x2 = 168, cz = 112, deckY = 8.05, mx = CX, len = x2 - x1;
    A.addBox(mx, deckY - 0.18, cz, len + 1.2, 0.34, 2.8, '#c28c54');
    A.addBox(mx, deckY - 0.56, cz, len + 0.4, 0.24, 2.2, '#7a4b2a');
    A.addBox(x1 + 1.8, deckY - 1.25, cz, 2.8, 0.28, 2.0, '#693c22', 0, 0, 0,  0.52);
    A.addBox(x2 - 1.8, deckY - 1.25, cz, 2.8, 0.28, 2.0, '#693c22', 0, 0, 0, -0.52);
    for (const rz of [-1.28, 1.28]) {
      A.addBox(mx, deckY + 0.80, cz + rz, len + 0.8, 0.16, 0.16, '#8c532c');
      E.addBridgeCollider(x1 - 0.35, x2 + 0.35, cz + rz - 0.12, cz + rz + 0.12, 0.16);
      for (let px = x1; px <= x2; px += 2.0) A.addBox(px, deckY + 0.42, cz + rz, 0.20, 0.92, 0.20, '#6b3e24');
      E.addBridgeCollider(x1 - 0.16, x1 + 0.16, cz + rz - 0.16, cz + rz + 0.16, 0.22);
      E.addBridgeCollider(x2 - 0.16, x2 + 0.16, cz + rz - 0.16, cz + rz + 0.16, 0.22);
    }
    for (let gx = x1 - 1; gx <= x2 + 1; gx++) {
      setWalkY(gx, cz, deckY + 0.04, true);
      E.setBridgeDir(gx, cz, 1);
    }

    const p1x = 149.5, p2x = 170.5, poleTop = 26.2;
    for (const px of [p1x, p2x]) {
      const poleBase = E.getSurfaceY(px, cz - 1.0);
      A.Scene.koinoboriPoles.push({ x: px, z: cz - 1.0, baseY: poleBase, topY: poleTop });
      A.Scene.yaguruma.push({ x: px, y: poleTop - 0.12, z: cz - 1.0 });
      E.addSolidBox(px - 0.55, px + 0.55, cz - 1.55, cz - 0.45, 0.2);
    }

    const carps = [
      { u: 0.14, yOff: -1.65, kind: 'fukinagashi', col: '#2d5fa8', accent: '#e04238', len: 3.4, r: 0.64 },
      { u: 0.45, yOff: -2.05, kind: 'carp',        col: '#1f365c', accent: '#3d6399', len: 3.8, r: 0.88 },
      { u: 0.78, yOff: -1.85, kind: 'carp',        col: '#d9362b', accent: '#f56a4c', len: 3.3, r: 0.78 },
      { u: 0.16, yOff: -5.05, kind: 'carp',        col: '#e8a825', accent: '#ffd55e', len: 2.8, r: 0.66 },
      { u: 0.44, yOff: -5.30, kind: 'carp',        col: '#268c82', accent: '#4ec2b0', len: 2.6, r: 0.62 },
      { u: 0.72, yOff: -5.10, kind: 'carp',        col: '#3560a8', accent: '#6295db', len: 2.5, r: 0.60 },
    ];
    for (let ci = 0; ci < carps.length; ci++) {
      const c = carps[ci];
      A.Scene.koinobori.push({
        x: lerp(p1x + 0.8, p2x - 3.6, c.u),
        y: poleTop + c.yOff,
        ropeY: poleTop + (ci < 3 ? -1.1 : -4.4),
        z: cz - 1.0,
        kind: c.kind, len: c.len, r: c.r,
        col: hexToRgb(c.col), accent: hexToRgb(c.accent),
        phase: ci * 1.25,
      });
    }

    A.buildParametricBuilding(143, 12, 103, Math.PI * 0.5, season, A.createBuildingSpec(801, {
      archetype: 'machiya', roofId: 'indigo', wallId: 'plaster_warm', stories: 1,
      widthScale: 0.85, depthScale: 0.82, norenHex: '#c9382b', name: '渓谷の見晴らし茶屋',
    }));
    A.buildPavilion(176, 12, 103, -Math.PI * 0.5, season, { pal: A.ROOF_PALETTES[0] });
    A.buildStoneLantern(174, 12, 108, season);
    A.buildStoneLantern(146, 12, 108, season);
    A.buildHydrangea(141, 12, 109, '#f094c4');
    A.buildHydrangea(177, 12, 114, '#62b2f5');
    A.buildBambooGrove(179, 12, 98, 7, 1.8, 804);
  }

  // =========================================================================
  // DISTRICT 5: NORTHERN HIGHLAND GASSHO-ZUKURI VILLAGE (snow.webp!)
  // =========================================================================
  function buildGasshoVillage(season) {
    carveTerrace(192, 240, 80, 118, 9, M.GRASS_M, M.CLIFF_L);
    A.buildStoneStairs(202, 10.0, 118, 202, 6.0, 125, 2.2, false, season);
    for (let x = 196; x <= 236; x++) {
      const sz = Math.round(112 + Math.sin((x - 196) * 0.16) * 2.0);
      for (let dz = -1; dz <= 1; dz++) {
        setVox(x, 9, sz + dz, 0);
        setVox(x, 8, sz + dz, M.STONE_D);
        setWater(x, 9, sz + dz, 1);
        heightMap[(sz + dz) * SX + x] = 8;
        setWalkY(x, sz + dz, -1);
      }
    }
    A.buildStoneBridge(214, 108, 214, 116, 10.1, 1.5, 3.2, season);

    const houses = [
      { x: 202, z: 90,  yaw: 0.0,            name: '合掌造り・囲炉裏宿', seed: 901 },
      { x: 220, z: 90,  yaw: 0.0,            name: '白川郷の古民家',     seed: 902 },
      { x: 232, z: 102, yaw: -Math.PI * 0.5, name: '雪見の茅葺き庵',     seed: 903 },
      { x: 200, z: 102, yaw: Math.PI * 0.5,  name: '山里の手仕事処',     seed: 904 },
    ];
    for (const h of houses) {
      A.buildGasshoHouse(h.x, 9, h.z, h.yaw, season, A.createBuildingSpec(h.seed, {
        archetype: 'gassho', roofId: 'thatch', name: h.name,
      }));
    }
    paintPath(202, 117, 214, 117, 1.8);
    paintPath(214, 108, 214, 98, 2.0);
    paintPath(208, 101, 224, 101, 1.8);
    for (const [lx, lz] of [[209, 103], [219, 103], [210, 96], [220, 96], [209, 116]]) {
      A.buildStoneLantern(lx, 9, lz, season);
    }
    for (const [px, pz] of [[196, 85], [212, 84], [230, 85], [236, 90], [236, 115], [195, 115]]) {
      A.buildTree(px, 9, pz, 'pine', season, 1.15, px + pz);
    }
  }

  // =========================================================================
  // DISTRICT 6: REDESIGNED JAPANESE TERRACED RICE PADDIES + WATERMILL POND + TEA & VEGETABLE FARMS!
  // =========================================================================
  function buildTerracedFarmsAndWatermill(season, lv) {
    const isWin = season === 3;
    const baseX = 206, baseZ = 132;
    // 4 Organic Stepped Rice Terraces with varied farming stages (Flooded Sky-Mirror / Young Emerald / Golden Ripening Ears!)
    const tiers = [
      { z0: baseZ + 24, z1: baseZ + 32, y: 5, stage: 'mirror' }, // Sparkling flooded water-mirror paddy with tender green shoots!
      { z0: baseZ + 16, z1: baseZ + 23, y: 6, stage: 'gold'   }, // Ripening golden drooping rice stalks!
      { z0: baseZ + 8,  z1: baseZ + 15, y: 7, stage: 'green'  }, // Lush young emerald rice rows!
      { z0: baseZ,      z1: baseZ + 7,  y: 8, stage: 'gold'   }, // Sun-drenched upper golden harvest paddy!
    ];

    for (let ti = 0; ti < tiers.length; ti++) {
      const tr = tiers[ti];
      const x0 = baseX;
      const x1 = baseX + 34 - (ti === 0 ? 2 : 0);
      for (let gz = tr.z0; gz <= tr.z1; gz++) {
        for (let gx = x0; gx <= x1; gx++) {
          if (gx < 4 || gx >= SX - 4 || gz < 4 || gz >= SZ - 4) continue;
          const isRim = (gz === tr.z1 || gz === tr.z0 || gx === x0 || gx === x1);
          const isWaterPaddy = (!isWin && !isRim && (tr.stage === 'mirror' || tr.stage === 'green'));
          for (let yy = 0; yy <= tr.y; yy++) {
            let m = M.STONE_M;
            if (yy === tr.y) {
              if (isRim) m = M.GRASS_M; // Natural grassy mud-bund (畦道) instead of rigid concrete!
              else if (isWin) m = M.SNOW;
              else if (isWaterPaddy) m = M.PADDY_W;
              else m = M.SOIL_L;
            }
            setVox(gx, yy, gz, m);
          }
          for (let yy = tr.y + 1; yy <= tr.y + 6; yy++) setVox(gx, yy, gz, 0);
          if (isWaterPaddy) {
            // Shallow shimmering irrigation water inside flooded paddies!
            setVox(gx, tr.y, gz, 0);
            setVox(gx, tr.y - 1, gz, M.PADDY_W);
            setWater(gx, tr.y, gz, 1);
          }
          heightMap[gz * SX + gx] = tr.y;
          // Grass bunds along perimeter are walkable; paddy interiors are crop beds!
          setWalkY(gx, gz, isRim ? (tr.y + 1.0) : -1);
        }
      }

      // HANDCRAFTED DELICATE RICE STALKS (Thin stems + drooping golden ears / tender shoots — ZERO chunky waffle cubes!)
      if (!isWin) {
        const rowStep = tr.stage === 'mirror' ? 1.55 : 1.25;
        const colStep = tr.stage === 'mirror' ? 1.55 : 1.20;
        for (let gz = tr.z0 + 1.2; gz <= tr.z1 - 1.2; gz += rowStep) {
          for (let gx = x0 + 1.2; gx <= x1 - 1.2; gx += colStep) {
            const jx = (hash3(Math.round(gx * 7), ti, Math.round(gz * 7)) - 0.5) * 0.32;
            const jz = (hash3(Math.round(gx * 11), ti + 3, Math.round(gz * 11)) - 0.5) * 0.32;
            const sx = gx + jx, sz = gz + jz;
            if (tr.stage === 'mirror') {
              // Delicate young rice seedling tuft peeking out of shimmering mirror water!
              A.addBox(sx, tr.y + 1.04, sz, 0.22, 0.42, 0.22, '#62bd44');
              A.addBox(sx + 0.14, tr.y + 1.12, sz - 0.10, 0.14, 0.34, 0.14, '#88d95b', 0, 0, 0.25);
            } else if (tr.stage === 'green') {
              // Slender waving emerald stalks
              const h = 0.62 + hash3(Math.round(gx * 5), ti, Math.round(gz * 5)) * 0.24;
              A.addBox(sx, tr.y + 0.95 + h * 0.5, sz, 0.32, h, 0.28, '#5eb338');
              A.addBox(sx + 0.12, tr.y + 0.95 + h, sz + 0.10, 0.34, 0.18, 0.22, '#8cd652', 0, 0.3, 0.28);
            } else {
              // Lush golden stalks with heavy drooping wheat-gold rice ears!
              const h = 0.72 + hash3(Math.round(gx * 5), ti, Math.round(gz * 5)) * 0.26;
              A.addBox(sx, tr.y + 1.0 + h * 0.45, sz, 0.30, h * 0.85, 0.28, '#b5a238'); // Straw stem
              A.addBox(sx + 0.18, tr.y + 1.0 + h * 0.92, sz + 0.12, 0.44, 0.24, 0.26, '#f4c538', 0.06, 0.4, 0.42); // Drooping golden ear!
            }
          }
        }
        // Clusters of crimson autumn spider lilies (彼岸花) dotting the grassy paddy bunds!
        for (let hx = x0 + 2; hx <= x1 - 2; hx += 7) {
          if (hash3(hx, ti, 19) > 0.42) {
            A.addBox(hx, tr.y + 1.18, tr.z1 + 0.1, 0.26, 0.22, 0.26, '#e8382c', 0.15);
          }
        }
      }

      // Stone-Lined Irrigation Sluice feeding west down toward the Watermill Pool — strictly marked non-walkable water channel!
      const slx = x0 - 1.2;
      A.addBox(slx, tr.y + 0.92, (tr.z0 + tr.z1) * 0.5, 1.4, 0.34, (tr.z1 - tr.z0) + 1.2, '#4cc6e2', 0.42);
      A.addBox(slx, tr.y + 1.28, tr.z1, 1.68, 0.92, 0.24, '#6b4024');
      A.addBox(slx, tr.y + 0.56, tr.z1 + 0.36, 0.92, 1.18, 0.44, '#9ceeff', 0.85);
      for (let gz = tr.z0; gz <= tr.z1 + 1; gz++) {
        for (let gx = Math.floor(slx - 1); gx <= Math.floor(slx + 1); gx++) {
          if (gx < x0) {
            E.waterColMap[gz * SX + gx] = 1;
            setWalkY(gx, gz, -1);
          }
        }
      }
      E.addSolidBox(slx - 0.85, slx + 0.85, tr.z0 - 0.3, tr.z1 + 0.8, 0.18);

      // Register 2 Farmer spots cleanly ON THE DRY CENTER OF THE GRASSY BUND (NEVER standing in water!)
      for (let fi = 0; fi < 2; fi++) {
        A.Scene.harvestSpots.push({
          x: x0 + 6 + fi * 14,
          y: tr.y + 1.0,
          z: tr.z1 + 0.52,
          yaw: Math.PI, // Facing north into the rice terrace tending crops from the dry bund!
          occupiedBy: null,
        });
      }
    }

    // Proper Terraced Stone Staircase up the East Rice Bund (x=baseX+35) so farmers strictly take stairs, NEVER climb terrace walls!
    A.buildStoneStairs(baseX + 35.5, 6.0, baseZ + 25, baseX + 35.5, 7.0, baseZ + 22, 1.2, false, season);
    A.buildStoneStairs(baseX + 35.5, 7.0, baseZ + 17, baseX + 35.5, 8.0, baseZ + 14, 1.2, false, season);
    A.buildStoneStairs(baseX + 35.5, 8.0, baseZ + 9,  baseX + 35.5, 9.0, baseZ + 6,  1.2, false, season);
    // Flat connecting stone walkways along east stair landings
    for (const [zA, zB, wy] of [[baseZ + 25, baseZ + 33, 6.0], [baseZ + 17, baseZ + 22, 7.0], [baseZ + 9, baseZ + 14, 8.0], [baseZ + 4, baseZ + 6, 9.0]]) {
      for (let z = zA; z <= zB; z++) {
        for (let x = baseX + 34; x <= baseX + 36; x++) {
          for (let yy = 5; yy < wy; yy++) setVox(x, yy, z, M.STONE_M);
          setVox(x, wy - 1, z, M.PATH_L);
          heightMap[z * SX + x] = wy - 1;
          setWalkY(x, z, wy, true);
        }
      }
    }

    // Scarecrows (案山子), Roadside Jizo (お地蔵さま), Hazakake Drying Racks & Persimmon Trees!
    A.buildScarecrow(baseX + 12, 6, baseZ + 23, 0.2);
    A.buildScarecrow(baseX + 24, 8, baseZ + 7, -0.3);
    A.buildJizoStatue(baseX - 1.5, 5, baseZ + 33.5, Math.PI * 0.5);
    for (const [hx, hy, hz] of [[baseX + 29, 7.0, baseZ + 15], [baseX + 27, 6.0, baseZ + 23]]) {
      A.addBox(hx - 1.5, hy + 0.90, hz, 0.16, 1.8, 0.16, '#593722');
      A.addBox(hx + 1.5, hy + 0.90, hz, 0.16, 1.8, 0.16, '#593722');
      A.addBox(hx, hy + 1.72, hz, 3.4, 0.14, 0.14, '#593722');
      for (let si = -1.0; si <= 1.0; si += 0.65) A.addBox(hx + si, hy + 1.08, hz, 0.48, 1.15, 0.48, '#f0c446');
    }
    for (const [px, pz] of [[baseX + 31, baseZ + 36], [baseX + 24, baseZ + 36]]) {
      if (E.isSolidDryGround(px, pz, 1.4)) {
        A.addBox(px, 7.2, pz, 0.64, 2.6, 0.64, '#543520');
        A.addBox(px, 9.0, pz, 3.0, 2.0, 2.8, isWin ? '#e6eff8' : '#e87624');
        if (!isWin) {
          for (const [ox, oy, oz] of [[-0.95, 8.6, 0.95], [0.88, 9.2, 0.85], [0.0, 8.5, 1.25], [-0.65, 9.5, -0.65]]) {
            A.addBox(px + ox, oy, pz + oz, 0.36, 0.36, 0.36, '#ff681a', 0.25);
          }
        }
        E.addSolidBox(px - 0.6, px + 0.6, pz - 0.6, pz + 0.6, 0.2);
      }
    }

    // Dark-Timber Rice Millhouse with Circular Wooden Waterwheel + REAL WATERMILL CATCH POOL & GUARDED FLUME!
    const mx = baseX - 6.6, mz = baseZ + 28.0, my = 6.0;
    // Excavate crystal watermill catch basin directly under the waterwheel & drain channel to bay!
    for (let z = Math.floor(mz - 3); z <= Math.floor(mz + 4); z++) {
      for (let x = Math.floor(mx + 3); x <= Math.floor(mx + 6); x++) {
        setVox(x, 5, z, 0);
        setVox(x, 4, z, M.STONE_D);
        setWater(x, 5, z, 1);
        heightMap[z * SX + x] = 4;
        setWalkY(x, z, -1);
      }
    }
    E.addSolidBox(mx + 2.8, mx + 6.4, mz - 5.0, mz + 4.4, 0.20);
    const MF = A.makeFrame(mx, my, mz, 0);
    MF.box(0, 0.36, 0, 6.8, 0.72, 5.2, '#b0a794');
    MF.box(0, 2.15, 0, 6.2, 2.95, 4.6, '#f5eddc');
    for (const dx of [-3.0, -1.0, 1.0, 3.0]) MF.box(dx, 2.15, 2.34, 0.22, 2.95, 0.14, '#3d2516');
    MF.box(0, 1.55, 2.34, 1.75, 1.95, 0.14, '#ffce68', 1.45);
    A.buildRoof(MF, 3.70, 3.4, 2.8, 5, A.ROOF_PALETTES[5], season, { form: 'irimoya' });
    A.addBox(mx + 3.65, my + 2.05, mz, 1.35, 0.42, 0.42, '#5d381c');
    A.addBox(mx + 5.10, my + 0.95, mz, 0.85, 2.10, 0.85, '#9e978b');
    A.Scene.waterwheels.push({ x: mx + 4.42, y: my + 2.05, z: mz, big: true });
    A.addBox(mx + 4.42, my + 3.65, mz - 2.4, 1.24, 0.34, 4.2, '#4cc6e2', 0.52);
    MF.collider(4.8, 3.2, 0.45);
    A.Scene.enterableBuildings.push({
      name: '棚田の大水車小屋', interiorType: 'kominka', variant: 'ricemill', twoStory: false,
      seed: 950, cx: mx, cy: my + 2.8, cz: mz, doorX: mx, doorY: my + 1.8, doorZ: mz + 3.5, radius: 5.8,
    });

    // NEW! SATOYAMA ROLLING GREEN TEA PLANTATION & COLORFUL VEGETABLE GARDENS (East Hill x=244..268, z=134..168!)
    if (lv >= 2) {
      // Contoured beds follow the hill. A continuous lane wraps around the
      // three levels and a stone stair links their headlands.
      for (let band=0;band<3;band++) {
        const top=7-band;
        for(let x=244;x<=276;x++) {
          const bend=Math.round(2.8*Math.sin((x-244)*0.09));
          const start=126+band*7+bend;
          for(let z=start;z<start+7;z++) {
            const i=z*SX+x;
            for(let y=0;y<=top;y++) setVox(x,y,z,y===top ? M.PATH_M : M.STONE_M);
            heightMap[i]=top; setWalkY(x,z,top+1);
          }
          if (x<248 || x>273) continue;
          for (const offset of [1.4,4.4]) {
            const z=start+offset;
            A.addBox(x+0.5,top+1.48,z,1.05,0.96,1.90,isWin?'#adb9a2':'#4d833e');
            A.addBox(x+0.5,top+1.98,z,1.04,0.30,1.65,isWin?'#edf1e8':'#8db651');
          }
        }
        const z=128+band*7;
        A.buildStoneStairs(246,top+1,z,246,top,z+7,1.3,false,season);
        A.Scene.harvestSpots.push({x:248.2,y:top+1,z:z+1.4,yaw:Math.PI/2,label:'茶畑の摘み取り',occupiedBy:null});
      }
      A.buildOpenTeahouse(277,5,151,Math.PI,season,A.createBuildingSpec(2357,{
        archetype:'teahouse',roofId:'moss',name:'茶摘みの休み処'
      }));
      // B) Rich Dark-Soil Vegetable Garden Beds with Daikon, Pumpkins, Eggplants, Tomato Trellises & Wood Fence (x=244..264, z=152..166)
      const vx0 = 244, vx1 = 262, vz0 = 152, vz1 = 165;
      for (let z = vz0; z <= vz1; z++) {
        for (let x = vx0; x <= vx1; x++) {
          if (heightMap[z * SX + x] < 5 || E.isWaterAt(x + 0.5, z + 0.5)) continue;
          const isPath = (x === vx0 || x === vx1 || z === vz0 || z === vz1 || x === 253);
          const sy = heightMap[z * SX + x];
          setVox(x, sy, z, isPath ? M.PATH_M : ((z % 2 === 0) ? M.SOIL_D : M.SOIL_L));
          setWalkY(x, z, isPath ? (sy + 1.0) : -1);
        }
      }
      // Wooden picket posts bordering the vegetable plot
      for (let x = vx0; x <= vx1; x += 3) {
        if (x === 253) continue;
        A.addBox(x, 6.45, vz0 - 0.3, 0.16, 0.92, 0.16, '#8c5a34');
        A.addBox(x, 6.45, vz1 + 0.3, 0.16, 0.92, 0.16, '#8c5a34');
      }
      A.addBox((vx0 + vx1) * 0.5, 6.65, vz0 - 0.3, vx1 - vx0, 0.10, 0.10, '#a67444');
      if (!isWin) {
        // West bed: Pumpkins (かぼちゃ) & Leafy Daikon Radishes (大根)
        for (let z = vz0 + 2; z <= vz1 - 2; z += 2.2) {
          for (let x = vx0 + 2; x <= 251; x += 2.2) {
            if (z < vz0 + 7) {
              A.addBox(x, 6.22, z, 0.72, 0.44, 0.72, '#eb8624'); // Plump orange pumpkin
              A.addBox(x, 6.48, z, 0.16, 0.22, 0.16, '#438032');
              A.addBox(x + 0.45, 6.08, z + 0.3, 0.55, 0.12, 0.55, '#4b963a');
            } else {
              A.addBox(x, 6.18, z, 0.28, 0.36, 0.28, '#f5f2e6'); // White daikon crown
              A.addBox(x, 6.52, z, 0.62, 0.46, 0.62, '#5cb844'); // Leafy greens
            }
          }
        }
        // East bed: Bamboo Tomato Trellises (トマト支柱) & Glossy Purple Eggplants (茄子)
        for (let z = vz0 + 2; z <= vz1 - 2; z += 2.4) {
          for (let x = 255; x <= vx1 - 2; x += 2.2) {
            if (z < vz0 + 7) {
              A.addBox(x, 6.72, z, 0.10, 1.45, 0.10, '#a68648'); // Bamboo stake
              A.addBox(x, 6.62, z, 0.54, 0.85, 0.54, '#44913c');
              A.addBox(x + 0.24, 6.72, z + 0.22, 0.22, 0.22, 0.22, '#e8382e', 0.12); // Red tomato!
              A.addBox(x - 0.20, 6.46, z - 0.18, 0.20, 0.20, 0.20, '#e8382e', 0.12);
            } else {
              A.addBox(x, 6.42, z, 0.58, 0.62, 0.58, '#41853e');
              A.addBox(x + 0.22, 6.32, z + 0.18, 0.22, 0.36, 0.22, '#5a2d7c'); // Glossy eggplant!
            }
          }
        }
      }
      A.buildScarecrow(253, 5, vz0 + 1.2, 0.0);
      A.Scene.harvestSpots.push(
        { x: 253, y: 6.0, z: vz0 + 5.5, yaw: -Math.PI * 0.5, occupiedBy: null },
        { x: 253, y: 6.0, z: vz0 + 10.5, yaw: Math.PI * 0.5, occupiedBy: null }
      );
    }
  }

  // =========================================================================
  // DISTRICT 7: WATER NOH THEATER, AMPHITHEATER & 4 STAFFED FESTIVAL STALLS (noh.webp!)
  // =========================================================================
  function buildNohTheaterDistrict(season) {
    const sx = 194, sz = 188, sy = 5.45;
    for (let z = sz - 12; z <= sz + 12; z++) {
      for (let x = sx - 14; x <= sx + 10; x++) {
        for (let y = 2; y <= 10; y++) setVox(x, y, z, 0);
        setVox(x, 1, z, M.SAND_D);
        heightMap[z * SX + x] = 1;
        setWalkY(x, z, -1);
      }
    }

    for (const px of [-4.4, -1.5, 1.5, 4.4]) {
      for (const pz of [-3.6, 3.6]) {
        A.addBox(sx + px, 2.7, sz + pz, 0.96, 2.4, 0.96, '#d4c9b4');
        A.addBox(sx + px, 4.4, sz + pz, 0.56, 2.0, 0.56, '#b02c22');
      }
    }
    A.addBox(sx, sy, sz, 10.2, 0.48, 8.2, '#8c5a34');
    A.addBox(sx, sy + 0.28, sz, 9.8, 0.14, 7.8, '#e3b574');
    for (const px of [-4.5, 4.5]) for (const pz of [-3.6, 3.6]) A.addBox(sx + px, sy + 2.8, sz + pz, 0.44, 5.0, 0.44, '#cf3a2c');
    A.addBox(sx, sy + 0.96, sz - 3.6, 8.8, 0.92, 0.18, '#cf3a2c');
    A.addBox(sx, sy + 0.96, sz + 3.6, 8.8, 0.92, 0.18, '#cf3a2c');
    for (const [lx, lz] of [[-4.3, -3.5], [4.3, -3.5], [-4.3, 3.5], [4.3, 3.5]]) {
      A.addBox(sx + lx, sy + 4.1, sz + lz, 0.52, 0.64, 0.52, '#ffe896', 2.6);
    }
    A.addBox(sx - 4.35, sy + 2.75, sz, 0.30, 4.6, 7.2, '#e6bd7a', 0.38);
    for (const faceOff of [-0.18, 0.18]) {
      A.addBox(sx - 4.35 + faceOff, sy + 2.1, sz, 0.08, 2.3, 0.74, '#7a522a');
      A.addBox(sx - 4.35 + faceOff, sy + 2.75, sz - 0.9, 0.08, 0.42, 1.9, '#7a522a', 0, 0, 0.35);
      A.addBox(sx - 4.35 + faceOff, sy + 3.05, sz + 1.1, 0.08, 0.38, 1.6, '#7a522a', 0, 0, -0.30);
      for (const [bz, by, bw, bh] of [[-1.7, 3.4, 1.9, 0.88], [-0.2, 3.9, 2.3, 0.96], [1.6, 3.6, 1.9, 0.88], [-2.4, 2.8, 1.3, 0.72], [2.2, 2.9, 1.3, 0.72]]) {
        A.addBox(sx - 4.35 + faceOff, sy + by, sz + bz, 0.10, bh, bw, '#4e963d', 0.24);
      }
    }
    const stageF = A.makeFrame(sx, sy + 5.30, sz, 0);
    A.buildRoof(stageF, 0, 5.6, 4.6, 5, A.ROOF_PALETTES[0], season, { form: 'irimoya' });

    for (let hi = 0; hi < 7; hi++) {
      const hz = sz - 4.4 - hi * 1.35;
      A.addBox(sx - 0.8, sy, hz, 2.7, 0.42, 1.4, '#c48f56');
      A.addBox(sx - 2.1, sy + 0.9, hz, 0.16, 0.9, 1.35, '#cf3a2c');
      A.addBox(sx + 0.5, sy + 0.9, hz, 0.16, 0.9, 1.35, '#cf3a2c');
      if (hi % 2 === 0) {
        A.addBox(sx - 2.1, sy + 1.8, hz, 0.24, 2.8, 0.24, '#cf3a2c');
        A.addBox(sx + 0.5, sy + 1.8, hz, 0.24, 2.8, 0.24, '#cf3a2c');
        A.addBox(sx + 0.5, sy + 2.4, hz, 0.46, 0.56, 0.46, '#ffe896', 2.4);
      }
    }
    A.addBox(sx - 0.8, sy + 3.25, sz - 8.4, 3.4, 0.38, 8.8, season === 3 ? '#edf4fc' : '#354b75');

    A.Scene.staticLights.push({ x: sx + 2.5, y: sy + 3.2, z: sz, r: 1.0, g: 0.76, b: 0.26, rad: 38, nightOnly: false });
    A.Scene.staticLights.push({ x: sx - 0.8, y: sy + 2.8, z: sz - 6.5, r: 1.0, g: 0.74, b: 0.28, rad: 24, nightOnly: false });
    A.Scene.nohActors.push({ x: sx + 0.6, y: sy + 0.36, z: sz, yaw: Math.PI * 0.5 });
    // Guard Water Noh Stage & Hashigakari corridor from boats and marine wildlife!
    A.Scene.marineObstacles.push(
      { x: sx, z: sz, r: 7.4 },
      { x: sx - 0.8, z: sz - 8.2, r: 4.8 }
    );

    // 3-Tier Limestone Amphitheater on verified solid east bank (x = 211..216)
    const ax = 211, az = sz;
    for (let tier = 0; tier < 3; tier++) {
      const ty = 5.4 + tier * 0.88;
      const tx = ax + tier * 1.65;
      A.addBox(tx, ty - 0.35, az, 1.75, 0.92, 13.4, tier % 2 === 0 ? '#e3d6bc' : '#d5c7ab');
      for (const side of [-6.8, 6.8]) {
        A.addBox(tx, ty + 0.62, az + side, 0.32, 1.25, 0.32, '#593722');
        A.addBox(tx, ty + 1.38, az + side, 0.52, 0.64, 0.52, '#ffe89c', 2.5);
        A.addBox(tx, ty + 1.78, az + side, 0.72, 0.14, 0.72, '#354b75');
      }
      for (let si = 0; si < 8; si++) {
        A.Scene.seatSpots.push({
          x: tx - 0.15, y: ty + 0.16, z: az - 5.25 + si * 1.50,
          yaw: -Math.PI * 0.5, mode: 1, hat: 0, label: '能舞台の桟敷席', occupiedBy: null,
        });
      }
    }
    A.Scene.staticLights.push({ x: ax + 2.0, y: 8.2, z: az, r: 1.0, g: 0.78, b: 0.34, rad: 28, nightOnly: false });
    E.addSolidBox(ax - 1.2, ax + 4.4, az - 7.2, az + 7.2, 0.35);

    const nohStalls = ['matsuri', 'dango', 'produce', 'lantern'];
    for (let i = 0; i < 4; i++) {
      A.buildMarketStall(220.5, 5, az - 6.6 + i * 4.4, nohStalls[i], -Math.PI * 0.5, season);
    }
    A.Scene.enterableBuildings.push({
      name: '水上能舞台・月影殿', interiorType: 'ukimido', variant: 'noh', twoStory: false,
      seed: 888, cx: sx, cy: sy + 3.2, cz: sz, doorX: sx + 5.2, doorY: sy + 1.4, doorZ: sz, radius: 7.5,
    });
  }

  // =========================================================================
  // DISTRICT 8: FANTASTICAL FLOATING SKY SANCTUARY (Expands with 4th Golden Sky Palace at Lv.15!)
  // =========================================================================
  function buildFloatingSkyIslands(season, lv = 1) {
    const isWin = season === 3;
    const gTop = isWin ? '#eaf2fa' : '#74c24c';
    const buildFloatBase = (fx, fy, fz, radX, radZ, crystalCol = '#58f2ff') => {
      A.addBox(fx, fy, fz, radX * 2, 1.35, radZ * 2, gTop);
      A.addBox(fx, fy - 1.5, fz, radX * 1.65, 1.8, radZ * 1.65, '#c4b8a2');
      A.addBox(fx, fy - 3.3, fz, radX * 1.15, 2.0, radZ * 1.15, '#a29682');
      A.addBox(fx, fy - 5.1, fz, radX * 0.58, 1.9, radZ * 0.58, '#807668');
      // Radiant Levitation Spirit Crystal embedded beneath each floating island!
      A.addBox(fx, fy - 6.7, fz, 1.45, 2.6, 1.45, crystalCol, 2.2, Math.PI * 0.25);
      A.addBox(fx, fy - 8.2, fz, 0.72, 1.4, 0.72, '#e8ffff', 2.6, Math.PI * 0.25);
    };
    const buildSkyBridge = (ax, ay, az, bx, by, bz) => {
      const steps = 18, pts = [];
      const yaw = Math.atan2(bx - ax, bz - az);
      const totalD = Math.hypot(bx - ax, bz - az);
      const nx = Math.cos(yaw) * 1.0, nz = -Math.sin(yaw) * 1.0;
      for (let i = 0; i <= steps; i++) {
        const u = i / steps;
        const x = lerp(ax, bx, u), z = lerp(az, bz, u);
        const y = lerp(ay, by, u) + Math.sin(u * Math.PI) * 1.65;
        const pitch = -Math.atan(((by - ay) + Math.cos(u * Math.PI) * Math.PI * 1.65) / Math.max(1, totalD));
        pts.push([x, y + 0.25, z]);
        A.addBox(x, y, z, 2.1, 0.32, 1.15, '#c99058', 0, yaw, pitch);
        A.addBox(x + nx, y + 0.65, z + nz, 0.16, 0.96, 1.10, '#d93a2b', 0, yaw, pitch);
        A.addBox(x - nx, y + 0.65, z - nz, 0.16, 0.96, 1.10, '#d93a2b', 0, yaw, pitch);
        if (i === 0 || i === steps || i === 9) {
          A.addBox(x + nx, y + 1.38, z + nz, 0.36, 0.44, 0.36, '#ffeba4', 2.2);
          A.addBox(x - nx, y + 1.38, z - nz, 0.36, 0.44, 0.36, '#ffeba4', 2.2);
        }
      }
      A.Scene.skyPaths.push(pts);
    };

    // Tier 1 (West Sky Torii Entry Island)
    const x1 = 138, y1 = 32.5, z1 = 79;
    buildFloatBase(x1, y1, z1, 5.4, 4.8, '#66f2ff');
    A.addBox(x1, y1 + 0.72, z1, 4.6, 0.14, 4.4, '#e6d8be');
    A.buildToriiGate(x1, y1 - 0.3, z1 + 2.2, 0.85, 0, season);
    const s1F = A.makeFrame(x1 - 2.0, y1 + 0.7, z1 - 1.6, 0);
    s1F.box(0, 1.0, 0, 2.8, 2.0, 2.2, '#f5eddc');
    s1F.box(0, 0.9, 1.14, 1.3, 1.3, 0.10, '#ffeba4', 1.4);
    A.buildRoof(s1F, 2.05, 1.8, 1.5, 3, A.ROOF_PALETTES[0], season, { form: 'irimoya' });
    A.buildTree(x1 - 4.1, y1 - 0.3, z1 + 0.5, 'sakura', season, 0.78, 1101, true);
    A.buildTree(x1 + 3.6, y1 - 0.3, z1 + 1.4, 'green', season, 0.62, 1102, true);

    // Tier 2 (Central Sky Shrine Island — Waterfall pours straight into CENTER of North Highland Lake (160, 78, y=14.82)!)
    const x2 = 156.6, y2 = 37.5, z2 = 74.0;
    buildFloatBase(x2, y2, z2, 6.2, 5.2, '#8cf6ff');
    A.addBox(x2, y2 + 0.72, z2, 5.6, 0.14, 4.6, '#e6d8be');
    const s2F = A.makeFrame(x2 - 0.3, y2 + 0.7, z2 - 1.1, 0);
    s2F.box(0, 1.3, 0, 4.0, 2.6, 3.1, '#f5eddc');
    s2F.box(0, 1.2, 1.58, 1.9, 1.9, 0.12, '#ffeba4', 1.6);
    for (const px of [-1.9, 1.9]) s2F.box(px, 1.3, 1.56, 0.26, 2.6, 0.26, '#d93a2b');
    A.buildRoof(s2F, 2.65, 2.5, 2.1, 3, A.ROOF_PALETTES[0], season, { form: 'irimoya' });
    A.buildTree(x2 - 4.0, y2 - 0.3, z2 - 1.8, 'sakura', season, 0.96, 1103, true);
    A.Scene.skyOrbs.push({ x: x2, y: y2 + 12.2, z: z2 - 1.0, rad: 6.4 });

    // Natural Stone Spring Pond feeding the Continuous Animated Sky Waterfall straight into the Lake Surface (160, 78, y=14.82)!
    A.addBox(x2 + 2.8, y2 + 0.72, z2 + 2.4, 2.8, 0.24, 2.4, '#b8ae9c');
    A.addBox(x2 + 2.9, y2 + 0.80, z2 + 2.6, 2.1, 0.16, 1.9, '#62d9f2', 0.65);
    A.addBox(x2 + 3.4, y2 + 0.74, z2 + 3.65, 1.85, 0.30, 0.75, '#7de6ff', 0.95);
    addSkySpring({x:CX,z:78,topY:y2+0.91,bottomY:14.82,width:1.75},z2+2.5);

    // Tier 3 (Summit Observatory Pavilion + Golden Brass Telescope + Moving Stargazer!)
    const x3 = 176, y3 = 42.5, z3 = 68;
    buildFloatBase(x3, y3, z3, 5.8, 4.8, '#c89eff');
    A.addBox(x3, y3 + 0.72, z3, 5.4, 0.14, 4.6, '#e6d8be');
    const s3F = A.makeFrame(x3, y3 + 0.7, z3, 0);
    for (const gx of [-2.4, 2.4]) for (const gz of [-1.8, 1.8]) s3F.box(gx, 1.8, gz, 0.32, 3.6, 0.32, '#d93a2b');
    s3F.box(0, 0.55, -1.8, 4.8, 0.72, 0.14, '#d93a2b');
    for (const lx of [-2.6, 0, 2.6]) s3F.box(lx, 3.2, 2.0, 0.36, 0.48, 0.36, '#ffeba4', 2.2);
    A.buildRoof(s3F, 3.65, 3.3, 2.7, 4, A.ROOF_PALETTES[1], season, { form: 'irimoya' });
    const tx = x3 + 3.3, tz = z3 + 1.2;
    A.addBox(tx, y3 + 1.38, tz, 0.12, 1.45, 0.12, '#6b3e24', 0, 0, 0.28);
    A.addBox(tx - 0.22, y3 + 1.38, tz + 0.18, 0.12, 1.45, 0.12, '#6b3e24', 0, 0, -0.22, 0.25);
    A.addBox(tx + 0.22, y3 + 1.38, tz + 0.18, 0.12, 1.45, 0.12, '#6b3e24', 0, 0, -0.22, -0.25);
    A.addBox(tx + 0.35, y3 + 2.28, tz, 1.85, 0.34, 0.34, '#f4ca4c', 0.45, 0.18, 0, 0.35);
    A.addBox(tx + 1.15, y3 + 2.56, tz - 0.12, 0.42, 0.42, 0.42, '#9ce8ff', 0.85, 0.18, 0, 0.35);
    A.Scene.skyPaths.push([
      [tx - 1.15, y3 + 0.78, tz],
      [x3 + 0.8,  y3 + 0.78, z3 + 1.6],
      [x3 - 1.4,  y3 + 0.78, z3 + 1.6],
      [x3 - 1.4,  y3 + 0.78, z3 - 0.4],
    ]);

    // 7 Orbiting Bobbing Mini Floating Crystal Islets hovering around the Sky Sanctuary & Bay!
    A.Scene.floatingIslets.push(
      { x: 118, y: 27.5, z: 88,  rad: 2.6, tree: 'sakura', crystal: '#68f2ff', phase: 0.4 },
      { x: 196, y: 31.0, z: 80,  rad: 2.8, tree: 'sakura', crystal: '#c89eff', phase: 1.7 },
      { x: 126, y: 36.0, z: 64,  rad: 2.2, tree: 'pine',   crystal: '#7ef7c8', phase: 2.9 },
      { x: 194, y: 40.5, z: 60,  rad: 2.4, tree: 'sakura', crystal: '#ffaad8', phase: 4.1 },
      { x: 96,  y: 25.0, z: 162, rad: 2.2, tree: 'sakura', crystal: '#68f2ff', phase: 5.0 },
      { x: 226, y: 26.5, z: 164, rad: 2.4, tree: 'sakura', crystal: '#ffe484', phase: 3.5 },
      { x: 160, y: 28.0, z: 222, rad: 2.5, tree: 'sakura', crystal: '#9cf4ff', phase: 2.1 }
    );

    buildSkyBridge(x1 + 3.2, y1 + 0.8, z1 - 1.8, x2 - 4.4, y2 + 0.8, z2 + 2.0);
    buildSkyBridge(x2 + 4.0, y2 + 0.8, z2 - 1.6, x3 - 4.4, y3 + 0.8, z3 + 1.8);
    A.Scene.staticLights.push({ x: x2, y: y2 + 3.8, z: z2 + 1.5, r: 1.0, g: 0.84, b: 0.54, rad: 28, nightOnly: false });
    A.Scene.staticLights.push({ x: x3, y: y3 + 4.4, z: z3 + 1.5, r: 0.82, g: 0.88, b: 1.0, rad: 28, nightOnly: false });

    // Lv.15 GRAND FINALE: Tier 4 Floating Golden Sky Grand Shrine & Radiant Sky Garden!
    if (lv >= 15) {
      const x4 = 158, y4 = 48.0, z4 = 48;
      buildFloatBase(x4, y4, z4, 8.8, 7.2, '#ffe066');
      A.addBox(x4, y4 + 0.72, z4, 15.6, 0.18, 12.4, '#efe4c8');
      const gF = A.makeFrame(x4, y4 + 0.8, z4 - 1.2, 0);
      gF.box(0, 0.36, 0, 9.6, 0.72, 6.8, '#d4c6a8');
      gF.box(0, 2.5, -0.4, 7.4, 3.8, 4.8, '#faf4e6');
      for (const gx of [-3.6, -1.2, 1.2, 3.6]) {
        gF.box(gx, 2.5, 2.15, 0.32, 3.8, 0.32, '#d93a2b');
        gF.box(gx, 2.5, 3.15, 0.28, 3.8, 0.28, '#f4ca4c', 0.45);
      }
      gF.box(0, 2.2, 2.05, 3.8, 2.4, 0.14, '#fff0a4', 2.0);
      A.buildRoof(gF, 4.5, 5.6, 4.2, 5, A.ROOF_PALETTES[1], season, { form: 'irimoya' });
      A.buildToriiGate(x4, y4 - 0.2, z4 + 5.2, 1.05, 0, season);
      A.buildTree(x4 - 6.8, y4 - 0.2, z4 + 1.5, 'sakura', season, 1.05, 1501, true);
      A.buildTree(x4 + 6.8, y4 - 0.2, z4 + 1.5, 'sakura', season, 1.05, 1502, true);
      A.Scene.skyOrbs.push({ x: x4, y: y4 + 13.5, z: z4 - 1.0, rad: 7.4 });
      A.Scene.floatingIslets.push(
        { x: x4 - 15, y: y4 + 1.5, z: z4 + 4, rad: 2.6, tree: 'sakura', crystal: '#ffe478', phase: 0.9 },
        { x: x4 + 16, y: y4 + 2.0, z: z4 - 2, rad: 2.6, tree: 'sakura', crystal: '#9ef6ff', phase: 3.1 }
      );
      buildSkyBridge(x3 - 2.6, y3 + 0.8, z3 - 3.6, x4 + 5.8, y4 + 0.8, z4 + 4.4);
      A.Scene.staticLights.push({ x: x4, y: y4 + 6.0, z: z4 + 2.0, r: 1.0, g: 0.86, b: 0.45, rad: 38, nightOnly: false });
      A.Scene.enterableBuildings.push({
        name: '天空の黄金大社・光の神殿', interiorType: 'shrine', variant: 'sky_palace', twoStory: true,
        seed: 1515, cx: x4, cy: y4 + 3.5, cz: z4 - 1.2, doorX: x4, doorY: y4 + 2.0, doorZ: z4 + 3.8, radius: 9.0,
      });
    }
  }

  // =========================================================================
  // MAINLAND EXPANSION DISTRICTS — EVERY SINGLE LEVEL UNLOCKS NEW AREAS, BUILDINGS & BRAND-NEW TOWNS!
  // =========================================================================
  function buildMainlandExpansions(lv, season, seed) {
    // Lv.2+: West Moonlit Bamboo Stroll Garden, Luminous Moon Ring Arch & Floating Spirit Orbs (竹林の月見庭園 x=44..66, z=148..174)
    if (lv >= 2) {
      const gx = 54, gz = 160;
      if (heightMap[gz * SX + gx] >= 5) {
        for (let z = gz - 5; z <= gz + 5; z++) {
          for (let x = gx - 5; x <= gx + 5; x++) {
            if (Math.hypot((x - gx) / 5.2, (z - gz) / 4.4) < 1.0) {
              setVox(x, 5, z, 0);
              setVox(x, 4, z, M.STONE_D);
              setWater(x, 5, z, 1);
              heightMap[z * SX + x] = 4;
              setWalkY(x, z, -1);
            }
          }
        }
        A.buildVermilionBridge(gx - 6, gz, gx + 6, gz, 6.0, 1.5, 2.2);
        A.buildMoonRingArch(gx, 5, gz - 3.6, 0.0);
        A.buildGiantLotus(gx - 2.6, 5.82, gz + 2.2, 0.72, '#86f2ff');
        A.buildPavilion(gx, 5, gz - 8, 0.0, season, { pal: A.ROOF_PALETTES[6] });
        A.buildBambooGrove(gx - 9, 5, gz - 5, 9, 2.5, seed + 201);
        A.buildBambooGrove(gx - 9, 5, gz + 6, 9, 2.5, seed + 202);
        A.buildStoneLantern(gx + 6, 5, gz - 4, season);
        A.buildStoneLantern(gx - 6, 5, gz + 4, season);
        paintPath(gx + 6, gz, 66, gz, 2.0);
        NAV_NODES.bambooGarden = [gx + 6, gz - 3];
      }
    }

    // Lv.3+: SE Coastal Cape White Lighthouse & Starlight Crystal Shrine (潮見の白亜灯台 x=248, z=206)
    if (lv >= 3) {
      const lx = 248, lz = 206;
      if (heightMap[lz * SX + lx] >= 5) {
        carveTerrace(lx - 7, lx + 7, lz - 7, lz + 7, 7, M.GRASS_B, M.STONE_L);
        A.buildStoneStairs(lx - 7, 8.0, lz, lx - 11, 6.0, lz, 2.0, false, season);
        A.buildLighthouse(lx, 7, lz, season);
        A.buildCrystalShrine(lx + 4, 7, lz + 4, '#68f2ff');
        A.buildStoneLantern(lx - 5, 7, lz + 4, season);
        A.buildRedBench(lx - 4, 7, lz - 5, 0.0);
        A.buildTree(lx + 4, 7, lz - 4, 'pine', season, 1.0, seed + 301);
        paintPath(236, 206, lx - 11, lz, 2.0);
        NAV_NODES.lighthouse = [lx - 4, lz + 2];
      }
    }

    // Lv.4+: West Pottery Kiln Lane, Ceramics Gallery, Crimson Plum Grove & Levitating Amethyst Crystal (陶芸の窯元通り＆紅梅林)
    if (lv >= 4) {
      const kx = 64, kz = 128;
      if (heightMap[kz * SX + kx] >= 5) {
        A.buildPotteryKiln(kx, 5, kz, Math.PI * 0.5, season);
        A.buildParametricBuilding(kx - 10, 5, kz, Math.PI * 0.5, season, A.createBuildingSpec(seed + 404, {
          archetype: 'atelier', roofId: 'slate', wallId: 'kura_charcoal', name: 'ひだまり陶芸窯元',
        }));
        A.buildParametricBuilding(kx + 14, 5, kz - 4, 0.0, season, A.createBuildingSpec(seed + 408, {
          archetype: 'machiya', roofId: 'celadon', name: '青磁とうつわの画廊',
        }));
        A.buildMarketStall(kx + 8, 5, kz - 6, 'pottery', 0.0, season);
        A.buildCrystalShrine(kx - 2, 5, kz + 9, '#d69eff');
        for (const [px, pz] of [[kx - 6, kz - 10], [kx + 2, kz - 11], [kx + 10, kz - 10], [kx + 6, kz + 9]]) {
          A.buildTree(px, 5, pz, 'plum', season, 1.05, px * 3 + pz);
        }
        paintPath(kx, kz + 6, 86, kz + 6, 2.0);
        NAV_NODES.potteryKiln = [kx + 4, kz + 6];
      }
    }

    // Lv.5+: SW Castle Samurai Boulevard Town (城下町の武家屋敷街) + East Ancient Spirit Sakura Sanctuary!
    if (lv >= 5) {
      A.buildParametricBuilding(52, 5, 180, Math.PI * 0.5, season, A.createBuildingSpec(seed + 505, {
        archetype: 'kura', roofId: 'slate', wallId: 'namako', name: '城下町の長屋門屋敷',
      }));
      A.buildParametricBuilding(52, 5, 210, Math.PI * 0.5, season, A.createBuildingSpec(seed + 509, {
        archetype: 'machiya', roofId: 'indigo', name: '城下西通りの茶屋屋敷',
      }));
      A.buildMarketStall(75, 5, 200, 'dango', -Math.PI * 0.5, season);
      for (const [px, pz] of [[74, 192], [74, 214], [54, 196], [54, 222]]) {
        A.buildTree(px, 5, pz, 'pine', season, 1.15, seed + px + pz);
      }
      A.buildSpiritSakuraTree(248, 5, 178, season);
      A.buildStoneLantern(74, 5, 206, season);
      A.buildStoneLantern(74, 5, 186, season);
      paintPath(74, 178, 74, 224, 2.2);
      paintPath(74, 224, 96, 224, 2.0);
      NAV_NODES.castleTown = [74, 206];
    }

    // Lv.6+: NW Autumn Maple Mountain, Bell Tower & Crimson Mountain Temple Hall (紅葉山の鐘楼＆紅葉観音堂!)
    if (lv >= 6) {
      const bx = 66, bz = 98;
      if (heightMap[bz * SX + bx] >= 5) {
        carveTerrace(bx - 10, bx + 10, bz - 10, bz + 10, 10, M.MOSS_L, M.CLIFF_L);
        A.buildStoneStairs(bx + 10, 11.0, bz, bx + 15, 6.0, bz, 2.0, false, season);
        A.buildBellTower(bx, 10, bz, Math.PI * 0.5, season);
        A.buildCrystalShrine(bx - 6, 10, bz, '#ffb266');
        for (const [mx, mz] of [[bx - 6, bz - 6], [bx + 5, bz - 7], [bx - 7, bz + 5], [bx + 6, bz + 6]]) {
          A.buildTree(mx, 10, mz, 'maple_red', season, 1.12, seed + mx);
        }
        // Adjacent Autumn Mountain Sanctuary Hall on carved stone bluff (80, 78)
        carveTerrace(74, 86, 72, 84, 10, M.PATH_L, M.ISHIGAKI);
        A.buildStoneStairs(74, 11.0, 84, 71, 11.0, 88, 1.8, false, season);
        A.buildShrine(80, 10, 78, 0.0, season, A.createBuildingSpec(seed + 606, {
          archetype: 'shrine', roofId: 'cedar', name: '紅葉山の観音堂',
        }));
        A.buildTree(84, 10, 74, 'maple_red', season, 1.05, seed + 609);
        NAV_NODES.bellMountain = [bx + 5, bz];
      }
    }

    // Lv.7+: NE Starview Hilltop Windmill Village & Bioluminescent Flower Terraces (星見ヶ丘の大風車村)
    if (lv >= 7) {
      const wx = 258, wz = 104;
      if (heightMap[wz * SX + wx] >= 5) {
        carveTerrace(wx - 12, wx + 12, wz - 12, wz + 12, 9, M.GRASS_B, M.CLIFF_L);
        A.buildStoneStairs(wx - 12, 10.0, wz + 2, 239, 10.0, wz + 2, 2.0, false, season);
        A.buildWindmillTower(wx, 9, wz, 0.0, season);
        A.buildOpenTeahouse(wx - 16, 9, wz - 8, 0.0, season, A.createBuildingSpec(seed + 707, {
          archetype: 'teahouse', roofId: 'cedar', norenHex: '#2f6e5c', name: '風車丘の焼き立て茶房',
        }));
        A.buildMarketStall(wx + 6, 9, wz + 3, 'produce', Math.PI, season);
        A.buildCrystalShrine(wx + 7, 9, wz - 6, '#7af5c8');
        const bands = [
          [wz + 5, '#f5d238'], [wz + 7, '#b58cff'], [wz + 9, '#ff9ec8'],
        ];
        if (season !== 3) {
          for (const [fz, fcol] of bands) {
            for (let fx = wx - 9; fx <= wx + 9; fx += 1.4) {
              if (Math.abs(fx - wx) < 2.2) continue;
              A.addBox(fx, 10.22, fz, 0.65, 0.34, 0.65, fcol, 0.28);
            }
          }
        }
        A.buildRedBench(wx - 6, 9, wz - 5, 0.0);
        NAV_NODES.windmillHill = [wx, wz + 6];
      }
    }

    // Lv.8+: BRAND-NEW TOWN — East Lantern Festival Town & Taiko Yagura Plaza (東岸・提灯と太鼓の祭り横丁 x=254..284, z=168..198)
    if (lv >= 8) {
      const fx = 266, fz = 183;
      carveTerrace(254, 284, 170, 198, 5, M.PATH_L, M.ISHIGAKI);
      A.buildFestivalYagura(fx, 5, fz, season);
      A.buildParametricBuilding(279, 5, 176, -Math.PI * 0.5, season, A.createBuildingSpec(seed + 811, {
        archetype: 'ryokan', roofId: 'indigo', wallId: 'plaster_warm', name: '祭り横丁の提灯宿',
      }));
      A.buildParametricBuilding(279, 5, 190, -Math.PI * 0.5, season, A.createBuildingSpec(seed + 812, {
        archetype: 'machiya', roofId: 'plum', name: '太鼓通りの甘味処',
      }));
      A.buildParametricBuilding(264, 5, 195, Math.PI, season, A.createBuildingSpec(seed + 813, {
        archetype: 'tower', roofId: 'cedar', name: '祭典の火の見櫓蔵',
      }));
      A.buildMarketStall(258, 5, 175, 'matsuri', Math.PI * 0.5, season);
      A.buildMarketStall(258, 5, 183, 'dango',   Math.PI * 0.5, season);
      A.buildMarketStall(258, 5, 191, 'lantern', Math.PI * 0.5, season);
      for (const [lx, lz] of [[256, 171], [272, 171], [256, 195], [272, 195]]) {
        A.buildStoneLantern(lx, 5, lz, season);
      }
      for (const [tx, tz, tk] of [[256, 169, 'sakura'], [282, 170, 'maple'], [282, 196, 'sakura']]) {
        A.buildTree(tx, 5, tz, tk, season, 1.0, seed + tx + tz);
      }
      paintPath(244, 183, 256, 183, 2.2);
      paintPath(253, 172, 266, 172, 2.0);
      NAV_NODES.festivalTown = [261, 183];
    }

    // Lv.9+: BRAND-NEW TOWN — Northern Highland Cloudview Monzen-machi (北高台・雲海の門前町 x=104..140, z=54..78)
    if (lv >= 9) {
      carveTerrace(104, 140, 54, 78, 9, M.PATH_L, M.ISHIGAKI);
      A.buildStoneStairs(114, 13.0, 88, 114, 10.0, 78, 2.2, true, season);
      A.buildToriiGate(114, 9, 77, 0.92, 0.0, season);
      A.buildParametricBuilding(112, 9, 60, 0.0, season, A.createBuildingSpec(seed + 911, {
        archetype: 'ryokan', roofId: 'indigo', name: '雲海見晴らしの本陣',
      }));
      A.buildParametricBuilding(128, 9, 60, 0.0, season, A.createBuildingSpec(seed + 912, {
        archetype: 'machiya', roofId: 'celadon', name: '北山の名物茶屋',
      }));
      A.buildParametricBuilding(135, 9, 71, -Math.PI * 0.5, season, A.createBuildingSpec(seed + 913, {
        archetype: 'kura', roofId: 'slate', wallId: 'namako', name: '雲海酒造の蔵',
      }));
      A.buildPavilion(109, 9, 72, 0.0, season, { pal: A.ROOF_PALETTES[1] });
      A.buildMarketStall(120, 9, 72, 'dango',   Math.PI, season);
      A.buildMarketStall(126, 9, 72, 'produce', Math.PI, season);
      for (const [lx, lz] of [[107, 65], [122, 65], [131, 65], [118, 76]]) {
        A.buildStoneLantern(lx, 9, lz, season);
      }
      for (const [tx, tz, tk] of [[106, 56, 'sakura'], [138, 56, 'pine'], [120, 55, 'maple']]) {
        A.buildTree(tx, 9, tz, tk, season, 1.0, seed + tx * 2 + tz);
      }
      NAV_NODES.northTown = [120, 68];
    }

    // Lv.10+: BRAND-NEW TOWN — SW Cape Seaside Palace Villa & Lotus Garden Quarter (南西岬・海見の離宮と大庭園街 x=75..115, z=227..253)
    if (lv >= 10) {
      carveTerrace(75, 115, 227, 253, 5, M.GRASS_B, M.ISHIGAKI);
      // Serene Seaside Lotus Reflection Pond in front of the Palace Villa
      const px = 94, pz = 247;
      for (let z = pz - 3; z <= pz + 3; z++) {
        for (let x = px - 6; x <= px + 6; x++) {
          if (Math.hypot((x - px) / 6.0, (z - pz) / 3.2) < 1.0) {
            setVox(x, 5, z, 0);
            setVox(x, 4, z, M.STONE_D);
            setWater(x, 5, z, 1);
            heightMap[z * SX + x] = 4;
            setWalkY(x, z, -1);
          }
        }
      }
      A.buildVermilionBridge(px - 7, pz, px + 7, pz, 6.0, 1.35, 2.2);
      A.buildGiantLotus(px - 3.2, 5.82, pz + 1.4, 0.72, '#ffaad8');
      A.buildGiantLotus(px + 3.2, 5.82, pz - 1.2, 0.68, '#8ef4ff');
      A.buildPalaceVilla(95, 5, 236, 0.0, season);
      A.buildParametricBuilding(81, 5, 236, Math.PI * 0.5, season, A.createBuildingSpec(seed + 1011, {
        archetype: 'kura', roofId: 'slate', wallId: 'namako', name: '潮風御殿の宝蔵',
      }));
      A.buildParametricBuilding(110, 5, 235, -Math.PI * 0.5, season, A.createBuildingSpec(seed + 1012, {
        archetype: 'machiya', roofId: 'celadon', name: '岬の老舗菓子司',
      }));
      A.buildParametricBuilding(109, 5, 247, -Math.PI * 0.5, season, A.createBuildingSpec(seed + 1013, {
        archetype: 'atelier', roofId: 'indigo', name: '海辺の絹織物館',
      }));
      A.buildMarketStall(82, 5, 246, 'dango', Math.PI * 0.5, season);
      for (const [lx, lz] of [[85, 231], [103, 231], [85, 250], [103, 250]]) {
        A.buildStoneLantern(lx, 5, lz, season);
      }
      for (const [tx, tz, tk] of [[76, 229, 'pine'], [113, 229, 'sakura'], [76, 251, 'sakura'], [113, 251, 'pine']]) {
        A.buildTree(tx, 5, tz, tk, season, 1.05, seed + tx + tz);
      }
      paintPath(74, 224, 114, 230, 2.2);
      paintPath(114, 210, 114, 234, 2.2);
      NAV_NODES.palaceTown = [94, 242];
    }

    // Lv.11+: BRAND-NEW PORT TOWN — East Lantern Harbor & Full Funaya Wharf (東海岸・千本灯籠の港町 x=256..280, z=202..232)
    if (lv >= 11) {
      carveTerrace(256, 280, 202, 232, 5, M.PATH_L, M.ISHIGAKI);
      A.buildParametricBuilding(273, 5, 208, -Math.PI * 0.5, season, A.createBuildingSpec(seed + 1111, {
        archetype: 'kura', roofId: 'slate', wallId: 'namako', name: '東港の船大工蔵',
      }));
      A.buildParametricBuilding(273, 5, 222, -Math.PI * 0.5, season, A.createBuildingSpec(seed + 1112, {
        archetype: 'ryokan', roofId: 'indigo', name: '潮騒の港旅籠',
      }));
      A.buildParametricBuilding(261, 5, 226, 0.0, season, A.createBuildingSpec(seed + 1113, {
        archetype: 'machiya', roofId: 'verdigris', name: '東港の海鮮問屋',
      }));
      A.buildMarketStall(261, 5, 211, 'fish',    Math.PI * 0.5, season);
      A.buildMarketStall(261, 5, 218, 'lantern', Math.PI * 0.5, season);
      // Gleaming Harbor Stone Lantern Avenue linking Festival Town to Funaya Cove!
      for (let lz = 204; lz <= 230; lz += 4.2) {
        A.buildStoneLantern(266.5, 5, lz, season);
      }
      A.buildRedBench(268, 5, 215, -Math.PI * 0.5);
      paintPath(264, 198, 266, 232, 2.2);
      paintPath(246, 232, 266, 232, 2.2);
      NAV_NODES.harborTown = [265, 216];
    }

    // Lv.12+: BRAND-NEW FANTASY QUARTER — NE Celestial Observatory & Crystal Scholars' Town (北東高台・天空の天文台街 x=196..236, z=50..76)
    if (lv >= 12) {
      carveTerrace(196, 236, 50, 76, 11, M.PATH_L, M.ISHIGAKI);
      A.buildStoneStairs(214, 12.0, 76, 214, 10.0, 80, 2.2, false, season);
      A.buildObservatoryDome(216, 11, 60, 0.0, season);
      A.buildParametricBuilding(202, 11, 66, Math.PI * 0.5, season, A.createBuildingSpec(seed + 1211, {
        archetype: 'kura', roofId: 'indigo', wallId: 'namako', name: '星図と古書の書庫蔵',
      }));
      A.buildParametricBuilding(230, 11, 66, -Math.PI * 0.5, season, A.createBuildingSpec(seed + 1212, {
        archetype: 'atelier', roofId: 'plum', name: '星詠みの結晶工房',
      }));
      A.buildCrystalShrine(204, 11, 55, '#68f2ff');
      A.buildCrystalShrine(228, 11, 55, '#d69eff');
      A.buildMoonRingArch(216, 11, 71, 0.0);
      A.buildRedBench(210, 11, 71, 0.0);
      A.buildRedBench(222, 11, 71, 0.0);
      for (const [tx, tz, tk] of [[198, 53, 'sakura'], [234, 53, 'sakura'], [198, 74, 'pine'], [234, 74, 'pine']]) {
        A.buildTree(tx, 11, tz, tk, season, 1.0, seed + tx + tz);
      }
      NAV_NODES.observatoryTown = [216, 68];
    }

    // Lv.13+: BRAND-NEW TOWN — SE Cape Blossom Resort Villas & Kankairo Tower (南東岬・花見の海辺別荘街 x=207..229, z=222..246)
    if (lv >= 13) {
      carveTerrace(207, 229, 222, 246, 5, M.GRASS_B, M.STONE_L);
      A.buildParametricBuilding(218, 5, 227, Math.PI, season, A.createBuildingSpec(seed + 1311, {
        archetype: 'tower', roofId: 'celadon', name: '潮見の観海楼',
      }));
      A.buildParametricBuilding(224, 5, 238, -Math.PI * 0.5, season, A.createBuildingSpec(seed + 1312, {
        archetype: 'ryokan', roofId: 'cedar', name: '花見岬の離れ宿',
      }));
      A.buildParametricBuilding(212, 5, 238, Math.PI * 0.5, season, A.createBuildingSpec(seed + 1313, {
        archetype: 'machiya', roofId: 'indigo', name: '海辺の珈琲茶房',
      }));
      A.buildOpenTeahouse(218, 5, 244, Math.PI, season, A.createBuildingSpec(seed + 1314, {
        archetype: 'teahouse', roofId: 'plum', norenHex: '#6e3d8f', name: '桜岬の海見茶屋',
      }));
      A.buildMarketStall(218, 5, 234, 'produce', 0.0, season);
      for (const [tx, tz, tk] of [[209, 224, 'sakura'], [227, 224, 'sakura'], [209, 244, 'sakura'], [227, 244, 'pine']]) {
        A.buildTree(tx, 5, tz, tk, season, 1.05, seed + tx + tz);
      }
      for (const [hx, hz, col] of [[214, 232, '#72b8f5'], [222, 232, '#c094f5'], [214, 243, '#f598c4']]) {
        A.buildHydrangea(hx, 5, hz, col);
      }
      paintPath(220, 218, 220, 236, 2.2);
      paintPath(220, 236, 232, 238, 2.0);
      NAV_NODES.seasideResort = [218, 236];
    }

    // Lv.14+: BRAND-NEW TOWN — Far West Sunset Wind-Chime Promenade & Glasscraft Quarter (西海岸・夕陽の風鈴通り x=26..46, z=160..198)
    if (lv >= 14) {
      carveTerrace(26, 46, 160, 198, 5, M.PATH_L, M.ISHIGAKI);
      for (const az of [166, 174, 182, 190]) {
        A.buildWindChimeArch(38, 5, az, 0.0, season);
      }
      A.buildParametricBuilding(30, 5, 168, Math.PI * 0.5, season, A.createBuildingSpec(seed + 1411, {
        archetype: 'atelier', roofId: 'azure', name: '夕陽の硝子風鈴工房',
      }));
      A.buildParametricBuilding(30, 5, 182, Math.PI * 0.5, season, A.createBuildingSpec(seed + 1412, {
        archetype: 'machiya', roofId: 'celadon', name: '西海岸の夕凪茶房',
      }));
      A.buildParametricBuilding(36, 5, 195, Math.PI, season, A.createBuildingSpec(seed + 1413, {
        archetype: 'ryokan', roofId: 'plum', name: '茜空の海辺宿',
      }));
      A.buildMarketStall(43, 5, 174, 'lantern', -Math.PI * 0.5, season);
      A.buildMarketStall(43, 5, 184, 'dango',   -Math.PI * 0.5, season);
      A.buildCrystalShrine(30, 5, 162, '#96f2ff');
      for (const [tx, tz, tk] of [[28, 175, 'plum'], [28, 190, 'sakura'], [44, 165, 'sakura']]) {
        A.buildTree(tx, 5, tz, tk, season, 1.0, seed + tx + tz);
      }
      paintPath(38, 160, 48, 160, 2.2);
      paintPath(38, 192, 54, 192, 2.2);
      NAV_NODES.windchimeTown = [38, 178];
    }

    // Lv.15+: GRAND FINALE — Third Sacred Spirit Sakura overlooking North Highland Lake & Island Festival Lanterns!
    if (lv >= 15) {
      if (heightMap[62 * SX + 160] >= 5) {
        A.buildSpiritSakuraTree(160, heightMap[62 * SX + 160], 62, season);
      }
      A.buildCrystalShrine(148, 5, 138, '#ffe678');
      A.buildCrystalShrine(172, 5, 138, '#7cf4ff');
      NAV_NODES.skySanctuary = [160, 66];
    }
  }

  // =========================================================================
  // NEW DEDICATED BRIDGED ISLAND: WIND-CHIME CANAL POST TOWN (風鈴が並ぶ水路の宿場町 — IMG_0936.jpeg!)
  // =========================================================================
  function buildFurinCanalIsland(season, seed) {
    const rng = seededRng(seed + 93601);
    const box = A.addBox;
    const xMin = 18, xMax = 58, zMin = 238, zMax = 296;
    const cWest = 34, cEast = 42; // Canal water spans x = 35..41 (7 units wide!), opening straight to the south sea!

    // 1) Excavate guaranteed turquoise ocean separation strait around the new island (always a crisp standalone island at Lv.1..15!)
    for (let z = 223; z <= 306; z++) {
      for (let x = 6; x <= 70; x++) {
        const insideIsland = (x >= xMin - 3 && x <= xMax + 3 && z >= zMin - 3 && z <= zMax + 2);
        if (insideIsland) continue;
        if (z <= 236 || x >= 59) {
          for (let y = 2; y <= 14; y++) { setVox(x, y, z, 0); setWater(x, y, z, 0); }
          setVox(x, 0, z, M.SAND_D);
          setVox(x, 1, z, M.SAND_D);
          E.waterColMap[z * SX + x] = 0;
          heightMap[z * SX + x] = 1;
          setWalkY(x, z, -1);
        }
      }
    }

    // 2) Sculpt Mainland SW Stone Coastal Promenade & Bridgehead Pier (connects seamlessly to Castle/Sakura at Lv.1..15!)
    carveTerrace(71, 116, 223, 226, 5, M.PATH_L, M.ISHIGAKI);
    carveTerrace(70, 74, 224, 243, 5, M.PATH_L, M.ISHIGAKI);

    // 3) Sculpt the Brand-New Standalone Island Topography (Organic Curved Coastline + Green Garden Flanks + Stone Canal Quays!)
    for (let z = zMin - 4; z <= zMax + 2; z++) {
      for (let x = xMin - 4; x <= xMax + 4; x++) {
        const outX = x < xMin ? (xMin - x) : (x > xMax ? (x - xMax) : 0);
        const outZ = z < zMin ? (zMin - z) : (z > zMax ? (z - zMax) : 0);
        const wave = Math.sin(z * 0.22 + seed) * 0.7 + Math.cos(x * 0.25) * 0.5;
        const rim = Math.hypot(outX, outZ) + (outX > 0 || outZ > 0 ? wave * 0.45 : 0);
        if (rim > 3.5) continue;
        // Keep the southern seaward canal mouth wide open to the sparkling ocean!
        if (z > zMax - 1 && x >= cWest && x <= cEast) continue;
        const h = rim <= 0.35 ? 5 : (rim <= 1.9 ? 4 : 3);
        const isOuterGarden = (h === 5) && (x <= 20 || x >= 56 || z <= 240);
        for (let y = 0; y <= h; y++) {
          const m = y === h
            ? (h === 5 ? (isOuterGarden ? M.GRASS_B : M.PATH_L) : (h === 4 ? M.SAND_L : M.SAND_M))
            : (y % 2 === 0 ? M.ISHIGAKI : M.ISHIGAKI_D);
          setVox(x, y, z, m);
          setWater(x, y, z, 0);
        }
        for (let y = h + 1; y <= h + 12; y++) { setVox(x, y, z, 0); setWater(x, y, z, 0); }
        E.waterColMap[z * SX + x] = 0;
        heightMap[z * SX + x] = h;
        setWalkY(x, z, h >= 5 ? 6.0 : -1);
      }
    }

    // 4) Carve Shallow Crystal-Turquoise Central Canal (x = 35..41, z = 242..297 — sunlit dappled sandy floor!)
    for (let z = 242; z <= zMax + 2; z++) {
      for (let x = cWest + 1; x < cEast; x++) {
        for (let y = 4; y <= 14; y++) { setVox(x, y, z, 0); setWater(x, y, z, 0); }
        setVox(x, 0, z, M.SAND_D);
        setVox(x, 1, z, M.SAND_D);
        setVox(x, 2, z, M.SAND_M);
        const bedMat = z <= zMax ? (((x + z) % 2 === 0) ? M.SAND_L : M.STONE_L) : M.SAND_D;
        setVox(x, 3, z, bedMat);
        if (z <= zMax) {
          setWater(x, 4, z, 1);
          heightMap[z * SX + x] = 3;
        } else {
          setVox(x, 3, z, 0);
          setVox(x, 2, z, 0);
          heightMap[z * SX + x] = 1;
        }
        setWalkY(x, z, -1);
      }
    }
    // Crisp warm cream stone coping blocks & mossy waterline along both canal banks (IMG_0936.jpeg!)
    for (const edgeX of [cWest + 0.5, cEast - 0.5]) {
      for (let z = 242; z <= zMax; z += 2) {
        box(edgeX, 6.03, z, 0.96, 0.14, 1.94, '#efe4ce');
        const wallX = edgeX + (edgeX < cEast ? 0.46 : -0.46);
        box(wallX, 5.56, z, 0.14, 0.80, 1.96, '#c8bea8');
        box(wallX, 4.92, z, 0.14, 0.48, 1.96, '#94a298');
      }
    }
    for (let x = cWest + 1; x < cEast; x++) {
      box(x + 0.5, 6.03, 241.5, 0.96, 0.14, 0.96, '#efe4ce');
    }

    // 5) Hand-Laid Staggered Warm Sandstone Paving Stones Along Both Canal Promenades!
    const tileCols = ['#efe5d0', '#e5d9c2', '#dcd0b8', '#f4ecdc'];
    for (const startX of [27.4, 42.6]) {
      for (let col = 0; col < 5; col++) {
        for (let z = 240.5 + (col % 2) * 0.85; z <= zMax - 1; z += 1.95) {
          const tc = tileCols[Math.floor(rng() * tileCols.length)];
          box(startX + col * 1.24, 6.025, z, 1.16, 0.06, 1.84, tc);
        }
      }
    }

    // 6) Arched East-West Vermilion Crossing Bridge Connecting Mainland (71, 240) to New Island Entry (58, 240)!
    A.buildVermilionBridge(71, 240, 58, 240, 6.0, 2.2, 3.2);

    // 7) THREE SIGNATURE FLAT TIMBER PLANK BRIDGES ACROSS THE TURQUOISE CANAL (z = 256, 272, 288 — IMG_0936.jpeg!)
    for (const bz of [256, 272, 288]) {
      box(38.0, 5.94, bz - 1.05, 8.2, 0.24, 0.26, '#694022');
      box(38.0, 5.94, bz + 1.05, 8.2, 0.24, 0.26, '#694022');
      for (let pi = 0; pi < 9; pi++) {
        const px = 34.4 + pi * 0.90;
        const pCol = (pi % 2 === 0) ? '#d69752' : '#c98845';
        box(px, 6.14, bz, 0.78, 0.16, 2.75, pCol);
      }
      E.addBridgeCollider(cWest - 0.2, cEast + 0.2, bz - 1.38, bz - 1.18, 0.14);
      E.addBridgeCollider(cWest - 0.2, cEast + 0.2, bz + 1.18, bz + 1.38, 0.14);
      for (let x = cWest; x <= cEast; x++) {
        setWalkY(x, bz, 6.22, true);
        E.setBridgeDir(x, bz, 1);
      }
    }

    // 8) TEN DISTINCT CANAL-FACING 2-STORY MACHIYA TOWNHOUSES (5 West Bank + 5 East Bank — IMG_0936.jpeg!)
    const westRow = [
      { z: 247, shopType: 'inn',       roofId: 'slate',     heightOff: 0.35, norenHex: '#355588', name: '風鈴水路の宿・朝凪亭' },
      { z: 257, shopType: 'shavedIce', roofId: 'indigo',    heightOff: 0.00, norenHex: '#355588', name: 'ひだまり氷菓店（かき氷屋）' },
      { z: 267, shopType: 'furinShop', roofId: 'verdigris', heightOff: 0.35, norenHex: '#f4f0e4', name: '硝子風鈴工房・風音堂' },
      { z: 277, shopType: 'shavedIce', roofId: 'indigo',    heightOff: 0.00, norenHex: '#2e7b8a', name: '夏風かき氷処・涼亭' },
      { z: 287, shopType: 'teahouse',  roofId: 'slate',     heightOff: 0.30, norenHex: '#355588', name: '柳橋の甘味茶屋・涼庵' },
    ];
    const eastRow = [
      { z: 247, shopType: 'inn',       roofId: 'indigo',    heightOff: 0.00, norenHex: '#f4f0e4', name: '水辺の旅籠・涼風荘' },
      { z: 257, shopType: 'teahouse',  roofId: 'slate',     heightOff: 0.35, norenHex: '#355588', name: '冷やし団子と抹茶・茶寮涼月' },
      { z: 267, shopType: 'craftShop', roofId: 'indigo',    heightOff: 0.00, norenHex: '#6c5694', name: '朝顔と和雑貨・藍小町' },
      { z: 277, shopType: 'teahouse',  roofId: 'verdigris', heightOff: 0.35, norenHex: '#2e7b8a', name: '風鈴茶房・波音亭' },
      { z: 287, shopType: 'inn',       roofId: 'indigo',    heightOff: 0.00, norenHex: '#355588', name: '海見の宿・潮風館' },
    ];
    for (let i = 0; i < westRow.length; i++) {
      const w = westRow[i];
      A.buildFurinMachiya(23.6, 5, w.z, Math.PI * 0.5, season, { ...w, seed: seed + 9361 + i * 17 });
    }
    for (let i = 0; i < eastRow.length; i++) {
      const e = eastRow[i];
      A.buildFurinMachiya(52.4, 5, e.z, -Math.PI * 0.5, season, { ...e, seed: seed + 9461 + i * 19 });
    }

    // 9) THREE DELICATE CATENARY OVERHEAD WIND-CHIME FESTOONS HIGH ABOVE THE CANAL (keeping street & eaves crystal-clear!)
    const glassCols = A.FURIN_GLASS_COLS;
    const stripCols = A.FURIN_STRIP_COLS;
    for (let si = 0; si < 3; si++) {
      const sz = 252 + si * 16;
      for (let ci = 0; ci < 9; ci++) {
        const u = ci / 8;
        const cx2 = 29.2 + u * 17.6;
        const dip = Math.sin(u * Math.PI) * 1.15;
        const yRope = 13.35 - dip;
        if (ci < 8) {
          const uNext = (ci + 1) / 8;
          const nx = 29.2 + uNext * 17.6;
          const ny = 13.35 - Math.sin(uNext * Math.PI) * 1.15;
          const roll = Math.atan2(ny - yRope, nx - cx2);
          box((cx2 + nx) * 0.5, (yRope + ny) * 0.5, sz, Math.hypot(nx - cx2, ny - yRope) + 0.08, 0.06, 0.06, '#e0d6be', 0, 0, 0, roll);
        }
        A.Scene.furinChimes.push({
          x: cx2, y: yRope - 0.04, z: sz,
          col: hexToRgb(glassCols[(si * 3 + ci) % glassCols.length]),
          strip: hexToRgb(stripCols[(si * 2 + ci + 1) % stripCols.length]),
          phase: sz * 0.25 + ci * 0.62,
        });
      }
    }

    // 10) SIGNATURE STREET PROPS: Potted Morning Glories, Warm Wooden Andon Lanterns, Wooden Benches & Bamboo!
    const mgSpots = [
      [27.5, 252.5], [27.5, 261.2], [27.5, 263.0], [27.5, 272.4], [27.5, 281.5], [27.5, 290.8],
      [48.5, 252.5], [48.5, 261.2], [48.5, 263.0], [48.5, 272.4], [48.5, 281.5], [48.5, 290.8],
    ];
    for (let i = 0; i < mgSpots.length; i++) {
      A.buildMorningGloryPot(mgSpots[i][0], 5, mgSpots[i][1], i);
    }

    for (let li = 0; li < 6; li++) {
      const lz = 244 + li * 9.5;
      A.buildAndonLantern(28.0, 5, lz, li % 2 === 0);
      A.buildAndonLantern(48.0, 5, lz, li % 2 === 1);
    }

    A.buildWoodenBench(32.6, 5, 249.5,  Math.PI * 0.5, true);
    A.buildWoodenBench(32.6, 5, 264.5,  Math.PI * 0.5, false);
    A.buildWoodenBench(32.6, 5, 280.5,  Math.PI * 0.5, true);
    A.buildWoodenBench(43.4, 5, 249.5, -Math.PI * 0.5, false);
    A.buildWoodenBench(43.4, 5, 264.5, -Math.PI * 0.5, true);
    A.buildWoodenBench(43.4, 5, 280.5, -Math.PI * 0.5, false);

    for (const [bx, bz] of [[27.4, 243.5], [27.4, 262.0], [48.6, 243.5], [48.6, 271.5]]) {
      box(bx, 7.2, bz, 0.24, 2.4, 0.24, '#66b544');
      box(bx + 0.16, 6.8, bz + 0.14, 0.18, 1.6, 0.18, '#7ec852');
    }

    // 11) LUSH WEEPING WILLOWS FRAMING THE SEAWARD CANAL MOUTH + ORGANIC BACK-GARDEN TREES & HYDRANGEAS!
    A.buildWeepingWillow(33.2, 5, 294.2, seed + 1, season);
    A.buildWeepingWillow(42.8, 5, 293.0, seed + 2, season);
    A.buildTree(26.5, 5, 293.5, 'green', season, 0.95, seed + 9368);
    A.buildTree(50.5, 5, 293.5, 'sakura', season, 0.88, seed + 9369);
    A.buildTree(20.5, 5, 240.0, 'sakura', season, 0.88, seed + 9370);
    A.buildTree(56.0, 5, 240.5, 'sakura', season, 0.88, seed + 9371);
    for (const [tx, tz, tk] of [[19.2, 253, 'green'], [19.2, 271, 'pine'], [19.2, 288, 'sakura'], [56.8, 255, 'green'], [56.8, 275, 'pine'], [56.8, 290, 'maple']]) {
      A.buildTree(tx, 5, tz, tk, season, 0.82, seed + Math.round(tx * 7 + tz), true);
    }
    for (const [hx, hz, col] of [[28.5, 239.5, '#72b8f5'], [47.5, 239.5, '#c094f5'], [20.0, 262, '#72b8f5'], [56.2, 265, '#f598c4']]) {
      A.buildHydrangea(hx, 5, hz, col);
    }

    // 12) PICTURESQUE DISTANT PINE ISLET WITH MINIATURE COASTAL TEA HUT BEYOND THE CANAL MOUTH (IMG_0936 horizon!)
    const hx = 34, hz = 311, hrx = 7, hrz = 4;
    for (let z = hz - hrz; z <= hz + hrz; z++) {
      for (let x = hx - hrx; x <= hx + hrx; x++) {
        if (x < 3 || x >= SX - 3 || z < 3 || z >= SZ - 3) continue;
        const d = Math.hypot((x - hx) / hrx, (z - hz) / hrz);
        if (d >= 1.0) continue;
        const hh = 3 + Math.floor((1 - d) * 4.5);
        for (let y = 0; y <= hh; y++) {
          setVox(x, y, z, y === hh ? (hh >= 5 ? M.GRASS_B : M.SAND_L) : M.CLIFF_L);
        }
        heightMap[z * SX + x] = hh;
        setWalkY(x, z, -1);
      }
    }
    A.buildTree(hx - 2.2, 6, hz, 'pine', season, 0.68, seed + 9380, true);
    A.buildTree(hx + 2.8, 5, hz + 0.5, 'green', season, 0.56, seed + 9381, true);
    // Tiny picturesque coastal pavilion silhouette atop the distant islet!
    box(hx + 0.8, 7.6, hz - 0.4, 2.2, 1.4, 1.8, '#f4ecdb');
    box(hx + 0.8, 8.6, hz - 0.4, 2.9, 0.45, 2.5, '#354b75');

    // 13) Register Island Navigation Landmarks (100% reachable across the bridge from Lv.1!)
    NAV_NODES.furinEntry     = [54, 240];
    NAV_NODES.furinCanalWest = [31, 260];
    NAV_NODES.furinCanalEast = [45, 268];
    NAV_NODES.furinShavedIce = [30, 257];
    NAV_NODES.furinSeaMouth  = [32, 286];
  }

  // =========================================================================
  // MAIN WORLD GENERATOR — EXPANSIVE, BREATHABLE & GROWING MAINLAND!
  // =========================================================================
  function buildFishingCove(level,season,seed) {
    if(level<3) return;
    const rng=seededRng(seed+7411);
    const stone=M.ISHIGAKI;
    // The haul-out road links the lighthouse bluff with the low quay.
    carveTerrace(239,246,211,235,5,M.PATH_M,stone);
    carveTerrace(230,265,232,245,5,M.PATH_L,stone);
    for(let z=246;z<269;z++) for(let x=230;x<=266;x++) {
      const bed=2;
      for(let y=bed+1;y<12;y++) setVox(x,y,z,0);
      setVox(x,bed,z,M.SAND_M);
      heightMap[z*SX+x]=bed;
      setWalkY(x,z,-1);
    }
    const berths=[234,248,261];
    if(rng()<0.5) berths.reverse();
    const open=level>=11 ? 3 : level>=6 ? 2 : 1;
    for(let i=0;i<open;i++) {
      const x=berths[i],z=244.8;
      const F=A.makeFrame(x,5.0,z,0);
      // An open ground floor lets the family boat slip beneath the loft.
      for(const side of [-1,1]) {
        F.box(side*3.0,0.4,0,1.05,1.0,9.5,'#a18c75');
        for(const zz of [2.6,4.35]) F.box(side*3,-0.64,zz,0.42,2.6,0.48,'#6f5944');
        F.box(side*3.0,0.99,0,1.4,0.22,9.5,'#b58b63');
        for(const zz of [-4,0,4]) F.box(side*2.8,1.7,zz,0.33,4.3,0.38,'#75533c');
      }
      F.box(0,3.57,0,6.6,0.36,8.6,'#77563e');
      F.box(0,4.92,0,6.0,2.44,8.14,'#bf9b73');
      for(const side of [-1,1]) {
        F.box(side*2.89,4.95,4.12,0.26,2.58,0.30,'#6b4b37');
        F.box(side*1.37,5.0,4.12,1.80,1.10,0.18,'#394b4b');
        for(let j=-2;j<=2;j++) F.box(side*1.37+j*0.33,5.0,4.26,0.10,1.18,0.11,'#825c3d');
      }
      const roof=A.ROOF_PALETTES.find(p=>p.id===(i%2?'slate':'verdigris'));
      A.buildRoof(F,6.24,3.1,4.2,5,roof,season,{form:'kirizuma',goldCaps:false});
      for (const side of [-1,1]) {
        const bx=side*3.7;
        F.box(bx,1.32,-3.2,1.05,0.52,0.82,'#946d49');
        F.box(bx,1.59,-3.2,0.92,0.05,0.70,'#655d4f');
        for(let n=0;n<4;n++) F.box(bx-0.34+n*0.23,1.65,-3.2,0.15,0.10,0.57,'#829caa');
        F.box(side*2.7,2.82,3.95,0.44,0.65,0.45,'#e6c98f',0.44);
      }
      // Keep the working passage above high water; reserve posts and loft.
      E.addSolidBox(x-3.3,x+3.3,z-4,z+1.2,0.1);
      A.Scene.cargoBoats.push({x,z:z+5.2,yaw:0,cargo:['#587a87','#a7babe','#607885']});
      A.Scene.enterableBuildings.push({
        name:['潮待ちの舟屋','網干しの舟屋','岬の舟大工'][i],interiorType:'kominka',
        variant:'funaya-'+roof.id,twoStory:true,seed:seed+i,norenHex:'#345764',
        cx:x,cy:9,cz:z,doorX:x,doorY:6,doorZ:z-5,radius:3.9
      });
    }
    for(const x of [236,256]) {
      for(const dx of [-2.4,2.4]) A.addBox(x+dx,7.15,235,0.19,2.3,0.22,'#866044');
      A.addBox(x,8.24,235,5.20,0.18,0.18,'#936b48');
      for(let j=0;j<8;j++) {
        const xx=x-2+j*0.55;
        A.addBox(xx,7.98,235,0.04,0.53,0.04,'#aaa28b');
        A.addBox(xx,7.56,235,0.17,0.56,0.12,j%2?'#7895a0':'#a3afa7',0,0,0,0.12);
      }
    }
    A.buildMarketStall(246,5,234,'fish',0,season);
    NAV_NODES.fishingCove=[246,238];
  }

  function buildPilgrimRidge(season, seed) {
    const cx = 44, cz = 105;
    const rng = seededRng(seed + 5569);
    const terrain = (x,z) => {
      const radius = Math.hypot((x-cx)/23,(z-cz)/32);
      return 5 + Math.max(0, 6-Math.floor(radius*7))*2;
    };
    for (let z=cz-32;z<=cz+35;z++) {
      for (let x=cx-23;x<=cx+23;x++) {
        const h=terrain(x,z);
        if (h===5) continue;
        const i=z*SX+x;
        for (let y=0;y<=h;y++) {
          const stone = hash3(x>>1,y>>1,z>>1)>0.62 ? M.CLIFF_D : M.CLIFF_L;
          setVox(x,y,z,y===h ? M.MOSS_L : stone);
        }
        heightMap[i]=h;
        setWalkY(x,z,h+1);
      }
    }
    carveTerrace(cx-7,cx+7,cz-6,cz+5,17,M.PATH_L);
    A.buildShrine(cx,17,cz,0,season,A.createBuildingSpec(seed+5569,{
      archetype:'shrine',roofId:'indigo',name:'潮見稲荷の奥宮'
    }));
    // Cut an even flight through the stepped hillside. The visible treads
    // and the navigation surface use the same heights.
    for (let i=0;i<32;i++) {
      const z=cz+6+i, y=18-12*i/31;
      for (let x=cx-2;x<=cx+2;x++) {
        const h=Math.floor(y-1);
        for (let j=0;j<=18;j++) setVox(x,j,z,j<=h ? M.STONE_M : 0);
        heightMap[z*SX+x]=h;
        setWalkY(x,z,y,true);
      }
      A.addBox(cx+0.5,y-0.21,z+0.5,5.02,0.42,1.0,i%3?'#c6bfab':'#dfd4bb');
      if (i%6===2) A.buildToriiGate(cx+0.5,y-1,z+0.5,0.82,0,season);
      if (i%10===1) A.buildStoneLantern(cx+3,terrain(cx+3,z),z,season);
    }
    for (let i=0;i<50;i++) {
      const x=cx+(rng()-0.5)*40,z=cz+(rng()-0.5)*51;
      if (Math.abs(x-cx)<8 || terrain(x,z)<7) continue;
      const h=heightMap[Math.floor(z)*SX+Math.floor(x)];
      A.buildBambooGrove(x,h,z,5,1.6,seed+i);
    }
    carveTerrace(cx-2,cx+4,cz+38,cz+44,5,M.PATH_M);
    carveTerrace(cx+4,76,cz+41,cz+44,5,M.PATH_M);
    NAV_NODES.inari=[cx+0.5,cz+40];
  }

  function buildCanalTown(level, season, seed) {
    const box = A.addBox;
    const west = 134, east = 142;
    const rng = seededRng(seed + 12133);
    const extension = Math.min(4, Math.floor(level / 2));
    const end = 184 + extension * 7;
    // The two quays meet at the head of the inlet. Each new reach is surveyed
    // one level before its houses open, keeping earlier streets intact.
    carveTerrace(118, west, 149, end, 5, M.PATH_L);
    carveTerrace(east, 154, 149, end, 5, M.PATH_L);
    carveTerrace(west, east, 148, 152, 5, M.PATH_L);
    for (let z = 153; z <= end; z++) {
      for (let x = west + 1; x < east; x++) {
        for (let y = 2; y <= 7; y++) setVox(x,y,z,0);
        setVox(x,2,z,M.SAND_L);
        setWater(x,3,z,1);
        heightMap[z*SX+x] = 2;
        setWalkY(x,z,-1);
      }
    }
    for (const x of [west + 0.5, east + 0.5]) {
      const stop = end;
      for (let z = 153; z <= stop; z += 2) {
        box(x,6.02,z,1.02,0.10,1.95,'#ded1b7');
        // Darker courses below the high-water mark, staggered joints.
        for (let row = 0; row < 3; row++) {
          const wallX = x + (x < east ? 0.50 : -0.50);
          box(wallX,5.55-row*0.72,z+(row%2)*0.46,0.14,0.67,1.96,
            ['#b9af99','#9fa49a','#818e86'][row]);
        }
      }
    }
    A.buildVermilionBridge(west,164,east+1,164,6.05,0.92,2.8);
    for (const z of [178, ...(extension >= 3 ? [195] : [])]) {
      E.addBridgeCollider(west - 0.2, east + 1.2, z - 1.35, z - 1.15, 0.14);
      E.addBridgeCollider(west - 0.2, east + 1.2, z + 1.15, z + 1.35, 0.14);
      for (let x = west; x <= east; x++) {
        box(x+0.5,5.98,z,0.97,0.23,2.7,'#ad8058');
        setWalkY(x,z,6.1,true);
        E.setBridgeDir(x, z, 1);
      }
    }

    const angle = Math.PI / 2;
    const houses = [
      [124, 157, angle, A.buildFurinMachiya],
      [124, 173, angle, A.buildPotteryAtelier],
      [150, 158, -angle, A.buildWhiteKuraStorehouse],
      [150, 175, -angle, A.buildTwoStoryLatticeMachiya],
    ];
    for (const [x, z, yaw, builderFn] of houses) {
      builderFn(x, 5, z, yaw, season);
      if (yaw > 0) {
        const standX = x + 4.7;
        A.buildMarketStall(standX, 5, z, z === 173 ? 'pottery' : 'dango', yaw, season);
      }
    }
    // Fishmongers sort their catch along the open south-facing landing.
    A.buildMarketStall(144.5,5,181,'fish',0,season);
    A.buildMarketStall(124,5,181,'produce',0,season);
    A.Scene.cargoBoats.push({x:157.5,z:184,yaw:0.06,cargo:['#748e9a','#9fbab6','#607b86']});
    A.Scene.fishSpots.push({x:152,y:6,z:183.5,yaw:0,label:'舟宿の釣り場',occupiedBy:null});
    for (const [x,z] of [[132,155],[144,170],[131,180]]) {
      box(x,6.17,z,1.35,0.34,1.35,'#969783');
      box(x,7.75,z,0.42,3.1,0.43,'#735a42',0,0,0,0.10);
      for (let j=0;j<6;j++) {
        const a=j*2.4,r=0.8+rng()*0.75,dx=Math.cos(a)*r,dz=Math.sin(a)*r;
        const y=9.45+rng()*0.75;
        box(x+dx*0.48,y-0.47,z+dz*0.48,0.22,1.6,0.23,'#7d6946',0,-a,0,0.6);
        box(x+dx,y,z+dz,1.28,0.67,1.38,season===2?'#c3a54e':'#759e51');
        for(let k=0;k<5;k++) {
          const lx=dx+(rng()-0.5)*1.1,lz=dz+(rng()-0.5)*1.1;
          const h=0.8+rng()*1.2;
          box(x+lx,y-h*0.30,z+lz,0.19,h*0.74,0.26,'#8bac5a');
          box(x+lx+0.07,y-h*0.86,z+lz,0.12,h*0.40,0.16,'#9bbf68',0,0,0,0.12);
        }
      }
    }
    for (const z of [158,172,181]) A.buildStoneLantern(143,5,z,season);
    // Stagger the paving joints along the towpaths and leave the quay coping clear.
    const stones = ['#d8cbb5','#dbcfb9','#cec4b1','#e4d8c2'];
    for (const firstX of [130,143]) {
      for (let row=0;row<3;row++) {
        for(let z=152+(row%2)*0.9;z<end-1;z+=2.0) {
          box(firstX+row*1.25,6.022,z,1.20,0.065,1.94,stones[Math.floor(rng()*4)]);
        }
      }
    }
    // Paired indigo bells and long paper slips hang below the eaves.
    for (const z of [157,173]) {
      for (let j=-3;j<=3;j++) {
        const pz=z+j*0.88;
        box(127.5,9.48,pz,0.032,0.50,0.032,'#635846');
        box(127.5,9.18,pz,0.22,0.19,0.22,j%2?'#9dbcb6':'#c3a6b4');
        box(127.5,8.91,pz,0.032,0.36,0.12,j%2?'#b3c4c4':'#ebceab',0,0,0.14);
      }
      for (const dz of [-2.6,2.7]) {
        const fx=128.5, fz=z+dz;
        box(fx,6.21,fz,0.65,0.42,0.70,'#9e664e');
        for (let k=0;k<6;k++) {
          const dx=(rng()-0.5)*0.63, zz=(rng()-0.5)*0.59;
          box(fx+dx,6.55,fz+zz,0.21,0.40,0.22,'#57744b');
          box(fx+dx,6.78+rng()*0.12,fz+zz,0.25,0.19,0.23,k%2?'#a396d6':'#808cc2');
        }
      }
    }
    // A wisteria walk shades the east quay. Vines cling to the crossbeams
    // and taper to individual petals at the ends of the flower clusters.
    const trellisX=144.5, trellisZ=173;
    for (const dx of [-1.15,1.15]) for(const dz of [-2.9,2.9])
      box(trellisX+dx,7.55,trellisZ+dz,0.18,3.1,0.18,'#82664d');
    for (const dx of [-1.15,1.15])
      box(trellisX+dx,9.12,trellisZ,0.16,0.18,6.4,'#6a5341');
    for(let j=0;j<=8;j++) {
      const z=trellisZ-3+j*0.75;
      box(trellisX,9.24,z,3.05,0.15,0.15,'#997d56');
      for(let k=0;k<4;k++) {
        const x=trellisX-1.3+rng()*2.6, dz=(rng()-0.5)*0.5;
        box(x,9.38,z+dz,0.72,0.24,0.54,season===2?'#aa934b':'#6d8845');
        if(season===0) {
          const h=0.38+rng()*0.63;
          box(x,9.17-h*0.5,z+dz,0.27,h,0.25,k%2?'#aa8bc0':'#b6a4d1');
          box(x,9.12-h,z+dz,0.15,0.24,0.14,'#d5bada');
        }
      }
    }
    for (const [x,z] of [[131,156],[145.5,165],[132,178.8]]) {
      box(x,6.23,z,1.8,0.42,0.82,'#a17d60');
      for(let j=0;j<10;j++) {
        const dx=(rng()-0.5)*1.55,dz=(rng()-0.5)*0.6,h=0.22+rng()*0.33;
        box(x+dx,6.49+h*0.5,z+dz,0.17,h,0.18,'#537c49');
        box(x+dx,6.55+h,z+dz,0.25,0.15,0.22,j%3?'#a398cd':'#f0d5c9');
      }
    }
    // Development order varies between islands but is stable across reloads.
    const sides = seededRng(seed+429)() < 0.5 ? [124,150] : [150,124];
    for (let k=0;k<extension;k++) {
      const x=sides[k%2], z=186+7*k, yaw=x<west?angle:-angle;
      if (level===2*(k+1)) {
        const workX=x+(x<west?3:-3);
        A.Scene.workStations.push({kind:'builder',label:'運河の普請場',role:'棟梁',
          x:workX,y:6,z,yaw:x<west?-angle:angle,shirt:'#43566b',obi:'#c3a984',hat:3,customers:[]});
        for (const dz of [-3,3]) for (const dx of [-2,2])
          box(x+dx,6.7,z+dz,0.14,1.4,0.14,'#b28b55');
        for (let j=0;j<6;j++) box(x-1+(j%3)*0.39,6.18+Math.floor(j/3)*0.34,z,0.36,0.32,4.3,'#ac8156');
      } else {
        const spec=A.createBuildingSpec(seed+801+k,{archetype:k%2?'atelier':'machiya',roofId:k%2?'slate':'verdigris',hasWing:false,widthScale:0.9});
        A.buildParametricBuilding(x,5,z,yaw,season,spec);
      }
    }
    NAV_NODES.canalBank=[132,172];
    NAV_NODES.canalBridge=[139,164];
  }

  const CAPITAL_LEVELS = { quay: 6, terrace: 18, keep: 32 };
  const CAPITAL_STAIRS = [
    { x: 132.5, from: 158, to: 131, low: 6, high: 18 },
    { x: 187.5, from: 158, to: 131, low: 6, high: 18 },
    { x: 137.5, from: 121, to: 90, low: 18, high: 32 },
    { x: 182.5, from: 121, to: 90, low: 18, high: 32 },
  ];

  function prosperityCourt(meta,x,y,z,yaw,season,index) {
    const F=A.makeFrame(x,y,z,yaw);
    const style=Math.floor(hash3(meta.tier,Math.round(x+z),index+19)*4);
    const colors=['#a45742','#437773','#b78d46','#756984'];
    if (index===0) {
      F.box(0,0.205,0,2.10,0.405,1.48,'#99958a');
      F.box(0,0.49,0,1.37,0.15,1.12,'#b8aa91');
      F.box(0,0.99,-0.10,0.96,0.96,0.72,colors[style]);
      F.box(0,0.99,0.28,0.47,0.62,0.046,'#683e30');
      for (let k=0;k<4;k++) F.box(0,1.54+k*0.132,-0.10,1.74-k*0.25,0.12,1.26-k*0.16,'#344961');
      F.light(0,1.14,0.38,1,0.59,0.25,6,true);
      for(let j=0;j<10;j++) {
        const gilt=(meta.tier&(1<<j))!==0;
        F.box((j%5-2)*0.135,1.18-Math.floor(j/5)*0.15,0.298,0.086,0.085,0.041,
          gilt?'#e1b35c':'#876147');
      }
    } else if(style===0) {
      A.buildMarketStall(x,y-1,z,['tea','sweets','pottery','produce'][index%4],yaw,season);
    } else if(style===1) {
      A.buildLanternFurinGateModule(x,y-0.1,z,yaw,season);
    } else {
      for (let i=0;i<7;i++) for(const side of [-1,1]) {
        const u=-1.83+i*0.61,v=side*(0.63+(i%2)*0.20);
        F.box(u,0.14,v,0.49,0.29,0.48,'#737e49');
        F.box(u+0.02,0.33+(i%3)*0.052,v,0.29,0.25,0.31,colors[(style+i)%4]);
        F.box(u+0.04,0.50+(i%3)*0.052,v,0.12,0.12,0.13,'#edc76f');
      }
      A.buildRedBench(x,y-1,z,yaw);
    }
    for(const side of [-1,1]) {
      F.box(side*2.05,1.13,-0.97,0.12,2.20,0.12,'#674a35');
      F.box(side*2.05,2.21,-0.97,0.36,0.38,0.34,'#ef945a',-0.95);
      F.box(side*2.05,2.45,-0.97,0.46,0.10,0.45,'#544538');
    }
  }

  function roadNetwork(width,depth,road,pass,grade,delta) {
    const parent=new Int32Array(width*depth).fill(-1);
    const queue=new Int32Array(parent.length);
    let end=0;
    for(let i=0;i<parent.length;i++)if(road(i)&&pass(i)){
      parent[i]=i;queue[end++]=i;
    }
    for (let head=0;head<end;head++){
      const i=queue[head],x=i%width,z=Math.floor(i/width);
      for(const [dx,dz] of DISTRICT_DIRECTIONS){
        if(x+dx<1||x+dx>=width-1||z+dz<1||z+dz>=depth-1)continue;
        const j=i+dx+dz*width;
        if(parent[j]>=0||!pass(j)||Math.abs(grade(i)-grade(j))>delta)continue;
        parent[j]=i;queue[end++]=j;
      }
    }
    return (start,coat)=>{
      if(start<0||parent[start]<0)return false;
      for(let i=start,n=0;i!==parent[i]&&n<98;i=parent[i],n++)coat(i);
      return true;
    };
  }

  function doorApproach(b,cellAt,canUse,link,coat) {
    const {doorX:x,doorY:y,doorZ:z}=b;
    if(!Number.isFinite(x)||!Number.isFinite(z))return false;
    const angle=Math.atan2(x-b.cx,z-b.cz);
    const dx=Math.sin(angle),dz=Math.cos(angle);
    for(let d=0.32;d<=6.5;d+=0.40){
      const cell=cellAt(x+dx*d,z+dz*d);
      if(cell>=0&&canUse(cell,y)&&link(cell,coat))return true;
    }
    return false;
  }

  function generateMainIsland(evoState, worldState, lv, fronts, prosperity) {
    E.resetGrids();
    A.clearScene();
    for (const key of Object.keys(NAV_NODES)) delete NAV_NODES[key];
    const season = worldState.season;
    const seed = evoState.seed || 42026;
    const rng = seededRng(seed * 4999 + 17);
    E.applySeasonPalette(season);
    softenGroundPalette(season);

    const { quay, terrace, keep } = CAPITAL_LEVELS;
    const axis = 160;
    const surface = (x, z) => heightMap[Math.floor(z) * SX + Math.floor(x)] + 1;
    const roadCells = new Uint8Array(SX * SZ);
    const exclusions = [];
    const reserve = (x, z, rx, rz = rx) => exclusions.push({ x, z, rx, rz });
    const isWinter = season === 3;
    const navy = A.ROOF_PALETTES[0], jade = A.ROOF_PALETTES[1];
    const tree = (x, z, kind, scale = 1.0, compact = false) => {
      const yaw = rng() * 6.28;
      if (kind === 'bamboo') A.buildBambooClusterModule(x, surface(x, z), z, yaw, scale);
      else A.buildDetailedTree(x, surface(x, z), z, yaw, kind, season, scale, Math.floor(rng() * 100000), 'terrain', compact);
      E.addSolidBox(x - 0.37 * scale, x + 0.37 * scale, z - 0.37 * scale, z + 0.37 * scale, 0.05);
      reserve(x, z, 2.65 * scale);
    };
    const lantern = (x, z, y = surface(x, z)) => {
      A.buildStoneLantern(x, y - 1, z, season, true, true);
      reserve(x, z, 0.8);
    };
    const radial = 145 + 5 * (lv - 1) / 14;
    const cove = (x, z) => z >= 239 && (Math.hypot((x - 120) / 15, (z - 261) / 24) < 1
      || Math.hypot((x - 200) / 15, (z - 261) / 24) < 1);
    const canalEdge = z => 9 + Math.max(0, z - 228) * 0.49;
    const stairGrade = (stair, z) => lerp(stair.low, stair.high, clamp((stair.from - z) / (stair.from - stair.to), 0, 1));
    const terraceEdge = x => 133 - Math.max(0, Math.abs(x - axis) - 49) * 0.66;
    const keepEdge = x => 91 - Math.max(0, Math.abs(x - axis) - 38) * 0.78;
    const riceBeds = [];
    for (let row = 0; row < 4; row++) {
      riceBeds.push({ x: 225 - row * 1.5, z: 123 - row * 7.6, y: terrace + row, rx: 9.1 - row * 0.47 });
    }
    const sky={x:108.5,y:69.5,z:43.5};
    const skyFalls=[sky.x-8,sky.x+8].map(x=>({x,z:sky.z+9.72,width:1.65,topY:sky.y+0.18,bottomY:5.82}));
    const skyDrain=(x,z)=>{
      for(const f of skyFalls){
        if(Math.hypot((x-f.x)/3.8,(z-(f.z-0.40))/4.6)<1)return 5;
        if(z<f.z-1 && Math.abs(x-(f.x+(f.z-z)*0.19))<(z<34?2.05:1.48))return z>=33?5:4;
      }
      return -1;
    };
    const wet = (x, z) => {
      if (z >= 133 && Math.abs(x - axis) < canalEdge(z)) return z < 240 ? 4 : 0;
      if (z >= 90 && z < 133 && Math.abs(x - axis) < 7 + (z > 120 ? (z - 120) * 0.16 : 0)) return 16;
      if (Math.hypot((x - 160) / 10, (z - 79) / 10.5) < 1
        || (z >= 79 && z < 90 && Math.abs(x - axis) < 5)) return 30;
      if (Math.hypot((x - 202) / 8.6, (z - 110) / 7.1) < 1) return 16;
      return -1;
    };

    for (let z = 0; z < SZ; z++) {
      for (let x = 0; x < SX; x++) {
        const px = x + 0.5, pz = z + 0.5, dx = Math.abs(px - axis);
        const expansion=capitalExpansion(fronts,px,pz);
        const coast = Math.hypot((px - axis) / radial, (pz - 157) / (radial - 3))
          + (fbm2D(px * 0.033, pz * 0.033, seed, 3) - 0.5) * 0.078;
        const drain=skyDrain(px,pz);
        if (coast > 1.035 && !expansion && drain<0) continue;
        const retainHarbor=pz<281 && pz>236 && expansion!==2;
        const channel = drain>=0?drain:expansion&&!retainHarbor ? -1 : wet(px, pz);
        const cut = (!expansion||retainHarbor) && cove(px, pz);
        let h = expansion ? quay-1 : coast > 1.005 ? 2 : coast > 0.986 ? 3 : coast > 0.961 ? 4 : quay - 1;
        const midLand = dx < 76 && pz >= 60 + Math.max(0, dx - 48) * 0.63 && pz < terraceEdge(px);
        const highLand = dx < 58 && pz >= 42 + Math.max(0, dx - 35) * 0.50 && pz < keepEdge(px);
        if (midLand) h = terrace - 1;
        if (highLand) h = keep - 1;
        for (const bed of riceBeds) {
          if (midLand && Math.hypot((px - bed.x) / (bed.rx + 0.8), (pz - bed.z) / 4.15) < 1) h = bed.y - 1;
        }
        for (const stair of CAPITAL_STAIRS) {
          if (Math.abs(px - stair.x) <= 3.5 && pz >= stair.to && pz <= stair.from) {
            h = Math.floor(stairGrade(stair, pz) - 1.15);
          }
        }
        if (channel >= 0) h = channel < 5 ? 1 : channel - 2;
        if (cut) h = 1;
        // Furthest headlands rise in loose, wooded ridges at the back of the city.
        if (h === quay - 1 && channel < 0 && !cut && pz < 139 && dx > 75 && coast < 0.83) {
          const hill = (fbm2D(px * 0.042, pz * 0.042, seed + 71, 2) - 0.38) * 11;
          h += Math.floor(Math.max(0, hill) * smoothstep(75, 89, dx) * smoothstep(139, 113, pz));
        }
        if (expansion===2 && drain<0) h=quay-1;
        const n = fbm2D(px * 0.057, pz * 0.057, seed + 26, 3);
        const soil = expansion===2 ? M.PATH_L : h < 5 ? (h < 3 ? M.SAND_D : M.SAND_L)
          : isWinter ? (n > 0.57 ? M.SNOW_SH : M.SNOW)
            : n > 0.56 ? M.GRASS_B : n < 0.41 ? M.GRASS_D : M.GRASS_M;
        for (let y = 0; y <= h; y++) {
          const nStone = hash3(Math.floor((x + (y & 1)) / 3), y, Math.floor((z + (y & 1)) / 3));
          setVox(x, y, z, y === h ? soil : nStone > 0.82 ? M.STONE_M : nStone < 0.30 ? M.CLIFF_D : M.CLIFF_L);
        }
        heightMap[z * SX + x] = h;
        if (h >= 5 && channel < 0) setWalkY(x, z, h + 1);
        if (channel > 0 && !cut) setWater(x, channel, z, 1);
      }
    }

    function pave(x1, z1, x2, z2, half, y) {
      const dx = x2 - x1, dz = z2 - z1, len2 = dx * dx + dz * dz;
      for (let z = Math.max(3, Math.floor(Math.min(z1, z2) - half)); z <= Math.min(SZ - 4, Math.ceil(Math.max(z1, z2) + half)); z++) {
        for (let x = Math.max(3, Math.floor(Math.min(x1, x2) - half)); x <= Math.min(SX - 4, Math.ceil(Math.max(x1, x2) + half)); x++) {
          const i = z * SX + x;
          if (heightMap[i] !== y - 1 || E.waterColMap[i] || roadCells[i]) continue;
          const u = len2 ? clamp(((x + 0.5 - x1) * dx + (z + 0.5 - z1) * dz) / len2, 0, 1) : 0;
          if (Math.hypot(x + 0.5 - x1 - dx * u, z + 0.5 - z1 - dz * u) > half) continue;
          roadCells[i] = 1;
          const r = hash3(Math.floor((x + (z & 1)) / 2), seed + 9, z);
          setVox(x, y - 1, z, r > 0.74 ? M.PATH_M : M.PATH_L);
        }
      }
    }

    addCapitalAprons(fronts,season);
    for(const front of fronts) {
      const p=frontCoordinates(front,6), q=frontCoordinates(front,92);
      pave(p[0],p[1],q[0],q[1],4.05,quay);
      for(let d=13;d<64;d+=8) {
        const [x,z]=frontCoordinates(front,d,d%16===5?7.1:-7.1);
        if(x<=4||z<=4||x>=SX-4||z>=SZ-4||!E.isSolidDryGround(x,z,2.2))continue;
        tree(x,z,d%3?'sakura':'maple',1.12,true);
      }
    }

    for (const side of [-1, 1]) {
      const bank = axis + side * 12.5;
      const backStreet = axis + side * 34;
      pave(bank, 135, bank, 228, 3.65, quay);
      pave(bank, 228, axis + side * 22, 244, 3.9, quay);
      pave(backStreet, 148, backStreet, 237, 3.1, quay);
      pave(axis + side * 63, 149, axis + side * 63, 236, 3.5, quay);
      pave(axis + side * 63, 204, axis + side * 95, 206, 3.6, quay);
      pave(axis + side * 83, 176, axis + side * 95, 206, 2.6, quay);
      for (const z of [155, 176, 204, 225, 236]) pave(bank, z, axis + side * 74, z, z === 236 ? 4.1 : 3.25, quay);
      pave(axis + side * 15, 128.5, axis + side * 66, 128.5, 3.0, terrace);
      pave(axis + side * 17, 93.5, axis + side * 19, 129, 2.6, terrace);
      pave(axis + side * 26, 121, axis + side * 56, 121, 2.5, terrace);
      pave(axis + side * 25, 90, axis + side * 26, 54, 2.8, keep);
      pave(axis + side * 7, 86, axis + side * 46, 86, 2.55, keep);
      pave(119, 58, 201, 58, 2.6, keep);
    }
    pave(137.5, 58, 137.5, 86, 3.3, keep);
    pave(182.5, 58, 182.5, 86, 3.1, keep);
    pave(117, 99, 132, 99, 2.55, terrace);
    pave(111, 103, 111, 128, 2.4, terrace);
    pave(187.5, 98, 219, 98, 2.8, terrace);
    pave(220, 98, 220, 128, 2.4, terrace);

    // Raised, offset stone courses along the two canal promenades and the port square.
    for (const side of [-1, 1]) {
      for (const [edge, start, end] of [[12.5,138,226],[34,158,224],[61.9,165,224]]) {
        for (let z = start; z < end; z += 1.6) for (let lane = -2; lane <= 2; lane++) {
          const x = axis + side * edge + lane * 1.23;
          const pz = z + (lane % 2) * 0.54;
          if (!roadCells[Math.floor(pz) * SX + Math.floor(x)]) continue;
          if ([176.5,204.5].some(b => Math.abs(pz - b) < 3.1 && edge === 12.5 && lane * side < 0)) continue;
          const c = hash3(Math.floor(x), lane + seed, Math.floor(pz));
          A.addBox(x, quay + 0.009, pz, 1.197, 0.033, 1.558,
            isWinter ? (c > 0.38 ? '#e5eced' : '#d7e1e3') : c > 0.66 ? '#ccbfa6' : c < 0.30 ? '#d8cdb6' : '#dfd2ba',
            0,0,0,0,0.96,0b110111);
        }
      }
    }

    // Stone retaining walls are built in runs between the stair mouths and water channel.
    const walls = [[111,129,133,quay,terrace],[136,151,133,quay,terrace],[169,184,133,quay,terrace],[191,209,133,quay,terrace],
      [122,134,91,terrace,keep],[141,153,91,terrace,keep],[167,179,91,terrace,keep],[186,198,91,terrace,keep]];
    for (const [a,b,z,low,high] of walls) {
      const mid = (a + b) / 2;
      const F = A.makeFrame(mid, 0, z + 0.28);
      A.buildIshigakiWall(F, 0, low, 0, b - a, high - low - 0.16, season, 1.0 + (high - low) * 0.09);
      // The cap follows the ground lip and stays distinct from the grass top.
      for (let x = a + 1; x < b; x += 1.95) {
        A.addBox(x, high + 0.05, z - 0.38, 1.91, 0.16, 1.04, '#cec4ad');
      }
    }
    for (const stair of CAPITAL_STAIRS) {
      const { x, from, to, low, high } = stair;
      const length = from - to;
      const count = length * 2;
      for (let i = 0; i < count; i++) {
        const z = from - (i + 0.5) * 0.5;
        const y = stairGrade(stair, z);
        for (let j = -2; j <= 2; j++) {
          const color = ['#c2b69f', '#d1c5ac', '#dcd0b7'][Math.floor(hash3(i, j, x) * 3)];
          A.addBox(x + j * 1.18, y - 0.19, z, 1.165, 0.38, 0.502, color);
        }
      }
      for (let z = to; z < from; z++) {
        for (let gx = Math.floor(x - 2); gx <= Math.floor(x + 2); gx++) {
          setWalkY(gx, z, stairGrade(stair, z + 0.5) + 0.03, true);
          E.setBridgeDir(gx, z, 2);
        }
      }
      const railPitch = Math.atan2(high - low, length);
      for (const side of [-1,1]) {
        const railX = x + side * 2.92;
        for (let z = to + 1; z < from; z += 2.6) {
          const y = stairGrade(stair, z);
          A.addBox(railX, y - 0.36, z, 0.45, 1.09, 0.75, '#9f9584');
          A.addBox(railX, y + 0.46, z, 0.20, 0.66, 0.22, '#764d34');
        }
        for (const y of [0.35, 0.77]) A.addBox(railX, (high + low) / 2 + y, (from + to) / 2,
          0.16, 0.14, Math.hypot(length, high - low), '#915f3d', 0, 0, railPitch);
        lantern(railX + side * 0.81, from + 0.8, low);
        lantern(railX + side * 0.77, to - 0.95, high);
      }
      reserve(x, (from + to) / 2, 5.2, length / 2 + 2);
    }
    A.Scene.capitalStairs.push(...CAPITAL_STAIRS);

    const bridges = A.Scene.capitalBridges;
    for (const [z, arch, width, covered] of [[176.5,3.55,6.1,true],[204.5,2.80,4.85,false]]) {
      const deck = covered
        ? A.buildCoveredCorridorBridge(150.5, z, 169.5, z, quay + 0.055, arch, width, season)
        : A.buildVermilionBridge(150.5, z, 169.5, z, quay + 0.055, arch, width);
      bridges.push(deck);
      for (let gz = Math.ceil(z - width / 2 + 0.65); gz < z + width / 2 - 0.75; gz++) {
        for (let x = 150; x <= 169; x++) {
          const u = clamp((x + 0.5 - deck.x1) / (deck.x2 - deck.x1), 0, 1);
          setWalkY(x, gz, A.bridgeDeckHeight(deck, u) + BRIDGE_FOOT_CLEARANCE, true);
          E.setBridgeDir(x, gz, 1);
        }
      }
      for (const x of [148.5,171.5]) {
        for (const side of [-1,1]) lantern(x, z + side * (width / 2 + 0.4), quay);
      }
    }
    bridges.push(A.buildStoneBridge(151, 116.5, 169, 116.5, terrace + 0.035, 1.18, 3.6, season));
    pave(143,116.5,151,116.5,2.5,terrace);
    pave(169,116.5,177,116.5,2.5,terrace);

    // Continuous highland stream, middle plunge basin and lower canal.
    for (const [z, top, bottom, width] of [[90.04,30.82,16.82,9.5],[133.08,16.82,4.82,11.5]]) {
      for (let splash = 0; splash < 10; splash++) {
        const x = axis + (rng() - 0.5) * width * 1.13;
        A.Scene.shoreFoam.push({ x,y:bottom,z:z + 1.05 + rng() * 0.8,dx:x > axis ? 1 : -1,dz:1,
          size:1.25 + rng() * 0.45,phase:rng() * 12,mode:2 });
      }
      A.Scene.skyWaterfalls.push({ x: axis, z, topY: top, bottomY: bottom, width });
      for (const side of [-1,1]) for (let i = 0; i < 6; i++) {
        const x = axis + side * (width / 2 + 1.28 + i * 0.48);
        const h = (top - bottom) * (0.60 + rng() * 0.26);
        A.addBox(x, bottom + h / 2 - 0.15, z + 0.26 + rng() * 1.3, 1.3 + rng() * 1.0, h,
          1.3 + rng() * 1.5, ['#7b857f','#9a9b8e','#aca897'][i % 3]);
      }
    }

    for(const f of skyFalls)A.Scene.skyWaterfalls.push({x:f.x+(f.z-33)*0.19,z:32.97,
      topY:5.82,bottomY:4.82,width:2.34,direction:-1});

    // Lower city: coordinate-graded neighborhoods, varied 1F-3F silhouettes, kawadoko & overhead lantern garlands.
    function capitalLotSpec(x, z, side, offset, idx, tier) {
      const n = (seed + idx * 13) >>> 0;
      const spec = streetSpec(n);
      let style = 'machiya';
      let roofIdx = 0;
      let stories = 2;
      let label = '町家';
      if (z >= 216) {
        // South Harbor / Fisherman's Quarter: yakisugi wood, funaya shops, sake & snacks
        const pool = ['funaya_shop', 'sake_kura', 'wagashi', 'funaya_shop'];
        style = pool[idx % pool.length];
        roofIdx = [5, 6, 0, 5][idx % 4];
        stories = (idx % 3 === 0) ? 1 : 2;
        label = style === 'funaya_shop' ? '漁師町の舟具店' : (style === 'sake_kura' ? '港の酒蔵' : '港の団子茶屋');
      } else if (z < 168 && side < 0) {
        // Northwest Castle Foothills: samurai nagaya & namako-kabe kura
        style = (idx % 2 === 0) ? 'buke_nagaya' : 'sake_kura';
        roofIdx = [5, 0, 11][idx % 3];
        stories = 2;
        label = style === 'buke_nagaya' ? '城下の武家屋敷' : 'なまこ壁の御蔵';
      } else if (z < 168 && side > 0) {
        // Northeast Shrine Foothills: verdigris & cedar-bark monzen chaya
        const pool = ['monzen_chaya', 'wagashi', 'ryotei'];
        style = pool[idx % pool.length];
        roofIdx = [6, 10, 1][idx % 3];
        stories = style === 'ryotei' ? 2 : (idx % 2 === 0 ? 1 : 2);
        label = style === 'monzen_chaya' ? '門前の数寄屋茶屋' : (style === 'ryotei' ? '社領の精進料理処' : '参道の和菓子舗');
      } else {
        // Central Grand Canal: vibrant ryotei, lantern shops, kimono, sweets & sake
        const pool = ['ryotei', 'lantern_shop', 'gofuku', 'wagashi', 'sake_kura', 'ryotei'];
        style = pool[idx % pool.length];
        roofIdx = [0, 8, 2, 10, 5, 4][idx % 6];
        if (style === 'ryotei') stories = (tier >= 3 && offset < 44) ? 3 : 2;
        else if (style === 'wagashi' && idx % 3 === 1) stories = 1;
        else stories = 2;
        const names = { ryotei: '料亭旅館', lantern_shop: '提灯屋', gofuku: '呉服屋', wagashi: '団子茶屋', sake_kura: '老舗酒蔵' };
        label = names[style] || '商家';
      }
      spec.pal = A.ROOF_PALETTES[roofIdx];
      spec.archStyle = style;
      spec.stories = stories;
      spec.tall = stories >= 2;
      spec.hipped = style === 'ryotei' || (idx % 4 === 1);
      spec.lWing = (stories >= 2 && idx % 5 === 2);
      spec.noren = ['#2b4c80', '#b83a32', '#6d3e7a', '#266e6b', '#b56c2a'][idx % 5];
      spec.interiorType = style === 'ryotei' ? 'ryokan' : (style === 'sake_kura' ? 'kura' : (style === 'gofuku' ? 'pottery' : 'teahouse'));
      spec.name = '王都・' + label + ' ' + (side < 0 ? '西' : '東') + '通り';
      return spec;
    }

    let shop = 0;
    // 1) Grand Canal Centerpieces: Castle-Grade Mega-Compounds (Ryotei Theater Complex vs Courtyard Ryokan Compound)
    A.buildGrandRyoteiComplex(axis - 23.3, quay, 190.5, Math.PI / 2, season, {
      pal: A.ROOF_PALETTES[0], name: 'ひだまり大劇場・花街料亭', seed: seed + 101,
    });
    reserve(axis - 23.3, 190.5, 4.8, 9.2);

    A.buildGrandRyokanCompound(axis + 23.3, quay, 190.5, -Math.PI / 2, season, {
      pal: A.ROOF_PALETTES[4], name: 'ひだまり本陣・大旅館', seed: seed + 102,
    });
    reserve(axis + 23.3, 190.5, 5.0, 9.2);

    // 2) West Middle Quarter (Castle Foothills): Grand Namako-Kabe Brewery, Samurai Nagayamon, Forge & Sentou Bathhouse
    A.buildGrandBreweryComplex(axis - 48.0, quay, 165.5, 0, season, {
      pal: A.ROOF_PALETTES[5], name: '城下・老舗大酒蔵', seed: seed + 103,
    });
    reserve(axis - 48.0, 165.5, 8.2, 4.4);
    if (lv >= 2) {
      try {
        A.buildSamuraiNagayamon(axis - 48.5, quay, 147.0, 0, season, { name: '城下・武家屋敷と長屋門', seed: seed + 307 });
        reserve(axis - 48.5, 147.0, 5.8, 5.2);
      } catch (err) { console.error(err); }
    }
    A.buildBlacksmithForge(axis - 48.5, quay - 1, 190.5, Math.PI / 2, season, { name: '城下の鍛冶工房' });
    reserve(axis - 48.5, 190.5, 5.6, 5.6);
    try {
      A.buildSentouBathhouse(axis - 48.5, quay, 214.5, Math.PI / 2, season, { name: 'ひだまり湯・老舗銭湯', seed: seed + 306 });
      reserve(axis - 48.5, 214.5, 5.2, 5.2);
    } catch (err) { console.error(err); }

    // 3) East Middle Quarter (Shrine Foothills): Festive Drum Yagura Plaza, Lantern & Wagasa Workshop, Tofu & Luxury Kimono Shop
    A.buildFestivalYagura(axis + 48.5, quay - 1, 190.5, season);
    reserve(axis + 48.5, 190.5, 4.6, 4.6);
    if (lv >= 2) {
      try {
        A.buildLanternUmbrellaShop(axis + 48.5, quay - 1, 147.5, 0, season, { name: '彩り提灯・和傘工房' });
        reserve(axis + 48.5, 147.5, 5.2, 5.0);
      } catch (err) { console.error(err); }
    }
    A.buildTofuWaterWorkshop(axis + 48.5, quay - 1, 165.5, -Math.PI / 2, season, { name: '清流豆腐工房' });
    reserve(axis + 48.5, 165.5, 5.6, 5.6);
    try {
      A.buildKimonoShop(axis + 48.5, quay, 214.5, -Math.PI / 2, season, { name: '京錦・豪華呉服店', seed: seed + 308 });
      reserve(axis + 48.5, 214.5, 5.2, 5.0);
    } catch (err) { console.error(err); }

    // 4) Canal North & South Corner Landmarks (Grand Kabuki Playhouse, Sake Brewery, Teahouse, Moon-Viewing Ryotei)
    A.buildGrandSakeBrewery(axis - 23.3, quay, 165.5, Math.PI / 2, season, { pal: A.ROOF_PALETTES[5], name: '西河岸・杉玉酒蔵', seed: seed + 111 });
    reserve(axis - 23.3, 165.5, 4.4, 4.0);
    try {
      A.buildKabukiPlayhouse(axis - 23.3, quay, 214.5, Math.PI / 2, season, { name: 'ひだまり大芝居小屋', seed: seed + 305 });
      reserve(axis - 23.3, 214.5, 4.8, 5.6);
    } catch (err) { console.error(err); }
    A.buildGrandTeahouse(axis + 23.3, quay, 165.5, -Math.PI / 2, season, { pal: A.ROOF_PALETTES[6], noren: '#b83a32', name: '東河岸・老舗甘味茶屋', seed: seed + 113 });
    reserve(axis + 23.3, 165.5, 4.4, 4.0);
    A.buildGrandRyotei(axis + 23.3, quay, 214.5, -Math.PI / 2, season, { pal: A.ROOF_PALETTES[0], noren: '#2b4c80', withKawadoko: true, name: '南河岸・月見料亭', seed: seed + 114 });
    reserve(axis + 23.3, 214.5, 4.6, 4.2);

    for (const side of [-1,1]) {
      const yaw = -side * Math.PI / 2;
      // Overhead festival lantern garlands & south harbor kawadoko
      A.buildKawadokoTerrace(axis + side * 14.2, quay, 211.5, yaw, season);
      for (const gz of [167, 187, 207]) {
        A.buildLanternGarland(axis + side * 26.5, quay + 5.9, gz, axis + side * 40.5, gz, 6);
      }

      // Keep canal palace facades 100% unobstructed: only corner accent trees at north (141.5) & south (226.5) ends!
      for (const [z, offset, sc] of [[141.5,16.9,1.15],[226.5,16.4,1.15]]) {
        const tKind = z >= 220 ? 'pine' : (side < 0 ? 'pine' : 'maple');
        tree(axis + side * offset, z, tKind, sc);
      }
      for (const z of [151,161,169,183,193,211,221]) lantern(axis + side * 10.15, z, quay);
      for (const z of [166.1,189.2,198.5,220.2]) {
        A.buildRedBench(axis + side * 16, quay - 1, z, yaw);
        reserve(axis + side * 16, z, 1);
      }

      for (const [i, xoff] of [23,34,45,56].entries()) {
        const x = axis + side * xoff;
        const stallKinds = side < 0 ? ['dango', 'takoyaki', 'produce', 'fish'] : ['goldfish', 'mask', 'furin', 'dango'];
        A.buildMarketStall(x, quay - 1, 232.2, stallKinds[i % 4], Math.PI, season);
        reserve(x, 232.2, 3.2, 3.0);
        lantern(x + 3.0, 239.2, quay);
      }

      // Outer greenbelt landmarks unlock organically as Lv grows (Gassho, Furin, Izakaya, Soba, Lantern, Book)
      const outerSpecials = side < 0
        ? ['gassho', 'furin', 'book', 'soba', 'izakaya', 'dango']
        : ['furin', 'lantern', 'dango', 'gassho', 'soba', 'teahouse'];
      for (let i = 0; i < 6; i++) {
        if (lv < 2 + i * 2 + (side > 0 ? 1 : 0)) continue;
        const x = axis + side * 78.0, z = 162.0 + i * 12.2;
        const kind = outerSpecials[i];
        const bYaw = yaw;
        if (kind === 'gassho') A.buildGasshoHouse(x, quay - 1, z, bYaw, season, { name: '合掌造りの民家', pal: A.ROOF_PALETTES[7], seed: seed + 210 + i });
        else if (kind === 'furin') A.buildFurinMachiya(x, quay - 1, z, bYaw, season, { name: '風鈴通りの町家', shopType: 'furinShop' });
        else if (kind === 'book') A.buildBookWashiShop(x, quay - 1, z, bYaw, season, { name: 'ひだまり古書・和紙店' });
        else if (kind === 'soba') A.buildSobaNoodleShop(x, quay - 1, z, bYaw, season, { name: 'ひだまり蕎麦処' });
        else if (kind === 'izakaya') A.buildIzakayaTavern(x, quay - 1, z, bYaw, season, { name: 'ひだまり大衆居酒屋' });
        else if (kind === 'lantern') A.buildLanternUmbrellaShop(x, quay - 1, z, bYaw, season, { name: '提灯と和傘の店' });
        else if (kind === 'dango') A.buildDangoWagashiShop(x, quay - 1, z, bYaw, season, { name: '和菓子・だんご屋' });
        else A.buildGrandTeahouse(x, quay, z, bYaw, season, { pal: A.ROOF_PALETTES[6], name: '外町の茶屋', seed: seed + 200 + i });
        reserve(x, z, 5.2, 5.2);
      }
      for (let i = 0; i < 3; i++) {
        const x = axis + side * (32 + i * 7.5);
        const z = 244.3 + (i === 2 ? 0.8 : 0);
        A.buildHarborFunaya(x, quay - 0.36, z, 0, season, (side < 0 ? 0 : 3) + i, E.SEA_Y);
        reserve(x, z, 3.8, 4.0);
      }
      const pierX = axis + side * 53.5;
      for (let i = 0; i < 20; i++) {
        const z = 239.3 + i * 0.58;
        A.addBox(pierX, quay - 0.19, z, 3.35, 0.37, 0.565, i % 3 ? '#b4885c' : '#c09869');
        for (let x = Math.floor(pierX - 1.1); x <= Math.floor(pierX + 1.1); x++) setWalkY(x, z, quay + 0.02, true);
        if (i % 4 === 1) for (const s of [-1,1]) A.addBox(pierX + s * 1.46, 4.61, z, 0.33, 3.28, 0.34, '#6d4b32');
      }
      A.Scene.fishSpots.push({ x: pierX, y: quay, z: 247, yaw: 0, label: '王都港の桟橋', occupiedBy: null });
      A.Scene.cargoBoats.push({ x: pierX - side * 3.5, z: 251.5, yaw: 0.06 * side, cargo: ['#b07b4f','#d0a066','#a57850'] });
      reserve(pierX, 244, 2.5, 8.0);
    }
    if (lv >= 2) {
      try {
        A.buildStoneLighthouseAndMarket(224.0, quay, 240.0, 0, season, { name: '王都港・石造り灯台と魚市場', seed: seed + 309 });
        reserve(224.0, 240.0, 6.2, 4.6);
      } catch (err) { console.error(err); }
    }
    if (lv >= 6) {
      A.buildFishermanDryingHut(96.0, quay - 1, 240.0, 0, season, { name: '西港の漁師干物小屋' });
      reserve(96.0, 240.0, 5.2, 4.8);
    }
    A.buildRoofedWell(127.0, quay - 1, 178.25, season);
    reserve(127,178.25,2.1);
    A.buildRoofedWell(194, quay - 1, 178.25, season);
    reserve(194,178.25,2.1);
    A.Scene.cargoBoats.push({ x: 154.1, z: 218.5, yaw: -0.18, y: 4.83, cargo: ['#a8805b','#9d633f','#c3a373'] });

    const seaTorii = A.makeFrame(160, E.SEA_Y - 0.66, 269, 0);
    const gateScale = 2.45;
    A.buildToriiGate(160, E.SEA_Y - 1.66, 269, gateScale, 0, season);
    for (const x of [-5.15,5.15]) for (const z of [-2.75,2.75]) {
      seaTorii.box(x, 0.35, z, 1.05, 1.7, 1.05, '#384153');
      seaTorii.box(x, 2.14, z, 0.81, 2.65, 0.81, '#bd3628');
      seaTorii.box(x, 3.55, z, 1.02, 0.32, 1.02, '#223657');
      seaTorii.box(x, 1.42, z * 0.54, 0.49, 0.46, 2.4, '#a82f25');
      seaTorii.box(x, 2.59, z * 0.52, 0.51, 0.37, 2.38, '#c13c2c');
      A.Scene.marineObstacles.push({ x: 160 + x, z: 269 + z, r: 0.83 });
    }

    // Middle terrace: covered bath street, garden, Noh stage and stepped rice fields.
    // Zero-overlap layout: Grand Onsen Ryokan centered east (x=117.0), Fantastical Rotenburo Gardens west (x=99.2), Footbath Pavilion east (x=129.0)
    A.buildThreeTierOnsenRyokan(117.0, terrace - 1, 109.5, 0, season, { scale: 1.38, name: 'ひだまり大温泉旅館' });
    reserve(117.0, 109.5, 9.0, 7.6);
    const bathSpots = [
      ...A.buildRockBath(99.2, terrace, 106.5, 3.7, 2.6, season, 1),
      ...A.buildRockBath(99.2, terrace, 116.8, 3.9, 2.8, season, 2),
    ];
    for (const sp of bathSpots) A.Scene.seatSpots.push({ ...sp, mode: 3, label: '王都の幻想露天風呂', occupiedBy: null });
    reserve(99.2, 111.5, 4.8, 9.5);
    // Low wooden safety fence & stone lantern along the cliff margin
    for (let fx = 94.5; fx <= 104.5; fx += 1.5) {
      A.addBox(fx, terrace + 0.42, 124.5, 0.14, 0.84, 0.14, '#6e482b');
    }
    A.addBox(99.5, terrace + 0.72, 124.5, 10.4, 0.10, 0.12, '#6e482b');
    lantern(94.5, 124.2, terrace);
    A.buildFootbathPavilion(129.0, terrace - 1, 107.5, 0, season, { name: '旅館前の足湯', civic:true });
    reserve(129.0, 107.5, 5.6);

    const pondX = 202, pondZ = 110, pondY = 16.82;
    A.buildPondGarden(pondX, pondY, pondZ, 8.6, 7.1, season, (x,z) => wet(x,z) === 16);
    reserve(pondX, pondZ, 9.5, 8.1);
    for (let i = 0; i < 7; i++) {
      const x = 197 + i * 1.68, z = 108.2 + Math.sin(i * 0.62) * 1.28;
      A.addBox(x, pondY - 0.056, z, 1.02, 0.38, 0.88, ['#888b75','#a6a38a','#969885'][i % 3], 0, i * 0.41);
      A.addBox(x + 0.22, pondY + 0.15, z - 0.12, 0.34, 0.059, 0.33, '#708848');
    }
    for (const x of [195.5, 200.4, 205.3, 210.2]) {
      A.buildWisteriaArborModule(x, terrace, 120.3, Math.PI / 2, season);
      reserve(x, 120.3, 2.3);
    }
    try {
      A.buildSukiyaTeahouse(226.0, quay - 1, 146.0, -Math.PI / 2, season, { name: '東山麓の数寄屋茶室', civic: true });
      reserve(226.0, 146.0, 5.5, 5.5);
    } catch (err) { console.error(err); }
    if (lv >= 4) {
      try {
        A.buildSukiyaTeahouse(238.0, quay - 1, 232.0, -Math.PI / 2, season, { name: '南東庭の数寄屋茶室', civic: true });
        reserve(238.0, 232.0, 5.5, 5.5);
      } catch (err) { console.error(err); }
    }
    if (lv >= 5) {
      try {
        A.buildChozuya(190.0, terrace, 124.0, 0, season, { name: '千本鳥居の手水舎', seed: seed + 304 });
        reserve(190.0, 124.0, 2.8, 2.4);
      } catch (err) { console.error(err); }
    }

    const stage = A.makeFrame(144.5, terrace, 101.3);
    stage.box(0, 0.22, 0, 6.2, 0.44, 5.1, '#876044');
    for (let i = 0; i < 13; i++) stage.box((i - 6) * 0.46, 0.48, 0, 0.446, 0.14, 4.9, i % 3 ? '#c9915b' : '#b17c4d');
    for (const x of [-2.68,2.68]) for (const z of [-2.19,2.19]) stage.box(x, 2.14, z, 0.27, 3.45, 0.30, '#983b2d');
    stage.box(0, 2.0, -2.18, 5.35, 3.0, 0.19, '#bd945d');
    stage.box(-0.55, 1.59, -2.05, 0.32, 1.97, 0.13, '#755034', 0, 0, 0, 0.21);
    for (const [x,y,w] of [[-1.1,2.33,2.0],[0.72,2.65,1.8],[-0.28,3.01,2.75]]) stage.box(x,y,-2.01,w,0.37,0.14,'#56774b');
    A.buildRoof(stage, 4.0, 3.12, 2.55, 4, navy, season, { form: 'irimoya' });
    stage.collider(3.15, 2.52, 0.1);
    stage.light(0, 2.8, 1.0, 1.0, 0.74, 0.34, 13);
    A.Scene.nohActors.push({ x:144.5,y:terrace + 0.56,z:101.3,yaw:0 });
    for (const x of [142.5,144.5,146.5]) {
      A.addBox(x, terrace + 0.20, 106.5, 1.55, 0.40, 0.70, '#b83c2f');
      A.Scene.seatSpots.push({ x, y:terrace + 0.42, z:106.5, yaw:Math.PI, mode:1, label:'能舞台の桟敷席', occupiedBy:null });
    }
    reserve(144.5, 103, 4.65, 4.8);

    for (let i = 0; i < 10; i++) {
      const x = 182.5 + Math.sin(i * 0.25) * 0.35, z = 121 - i * 3.35;
      const y = stairGrade(CAPITAL_STAIRS[3], z);
      A.buildToriiGate(x, y - 1.02, z, 0.98 + (i === 0 || i === 9 ? 0.20 : 0), 0, season);
    }
    for (const [i, bed] of riceBeds.entries()) {
      const { x, z, y, rx } = bed;
      reserve(x, z, rx + 1, 4.2);
      for (let dz = -3; dz <= 3; dz++) for (let dx = -Math.floor(rx); dx <= rx; dx++) {
        if (Math.hypot(dx / rx, dz / 3.65) > 1 || Math.abs(surface(x + dx,z + dz) - y) > 0.02) continue;
        A.addBox(x + dx, y + 0.018, z + dz, 0.97, 0.052, 0.96,
          ['#a78e47','#ad984b','#b19a50'][Math.floor(hash3(dx, dz, seed) * 3)]);
        if ((dx + dz) % 2 !== 0) continue;
        const color = hash3(dx, i, dz) > 0.43 ? '#e1b73f' : '#c69632';
        A.addBox(x + dx - 0.17, y + 0.28, z + dz - 0.12, 0.11, 0.55, 0.13, color, 0, 0, 0, -0.12);
        A.addBox(x + dx + 0.12, y + 0.32, z + dz + 0.10, 0.12, 0.62, 0.15, '#efc655', 0, 0, 0, 0.17);
        A.addBox(x + dx + 0.18, y + 0.57, z + dz + 0.14, 0.24, 0.14, 0.19, '#d3a440');
      }
      if (i === 0) for (const xOff of [-3,1,4]) A.Scene.harvestSpots.push({ x:x + xOff, y, z:z + 1.35, yaw:Math.PI, occupiedBy:null });
    }
    A.buildWatermillMillhouse(223, terrace - 1, 91.3, Math.PI, season, { name: '黄金棚田の大水車小屋', royal: true });
    reserve(223, 91.3, 7.1, 6.3);
    pave(219, 98, 229, 98, 1.5, terrace);

    // Summit buildings stand above the wall and the waterfall source.
    A.buildCastleKeep(133.5, keep - 1, 70.5, 0, season, { name:'ひだまり城・五層大天守', pal:navy, scale:1.42, royal:true, seed });
    reserve(133.5, 70.5, 12.3, 12.1);
    A.buildPagoda(188.8, keep - 1, 69.7, 0, season, 5, { name:'ひだまり総本山・五重塔', pal:navy, scale:1.42, seed:seed + 17 });
    reserve(188.8, 69.7, 7.0, 7.5);
    A.buildShrine(205.5, keep - 1, 75, 0, season, { name:'ひだまり総本山・大社殿', pal:jade, scale:1.40, seed:seed + 27 });
    reserve(205.5, 75, 8.5, 7.8);
    try {
      A.buildTempleRomon(182.5, keep, 81.0, 0, season, { name: '総本山・朱塗り楼門', seed: seed + 301 });
      reserve(182.5, 81.0, 4.6, 2.4);
    } catch (err) { console.error(err); }
    if (lv >= 3) {
      try {
        A.buildTempleBellTower(175.0, keep, 72.0, 0, season, { name: '総本山・大鐘楼', seed: seed + 302 });
        reserve(175.0, 72.0, 3.2, 3.2);
      } catch (err) { console.error(err); }
    }
    try {
      A.buildChozuya(196.0, keep, 79.0, 0, season, { name: '総本山・手水舎', seed: seed + 303 });
      reserve(196.0, 79.0, 2.8, 2.4);
    } catch (err) { console.error(err); }
    A.buildCornerYaguraTurret(110, keep - 1, 76, 0, season, { name: '城郭の西隅櫓', civic:true });
    reserve(110, 76, 5.6);
    A.buildCornerYaguraTurret(171.2, keep - 1, 58, 0, season, { name: '城郭の東隅櫓', civic:true });
    reserve(171.2, 58, 5.6);
    A.buildToriiGate(205.5, keep - 1, 83.8, 1.12, 0, season);
    reserve(205.5, 83.8, 4.8, 1.1);
    for (const [x1,x2,z] of [[110.5,126.5,81.5],[141.5,149.8,83.6],[175.0,181.5,85.6],[193.9,199.8,85.0]]) {
      for (let x = x1; x < x2 - 0.4; x += 0.92) {
        A.addBox(x, keep + 0.21, z, 0.901, 0.47, 0.80, '#aba38f');
        A.addBox(x + 0.008, keep + 0.87, z, 0.915, 0.88, 0.68, '#e9e0cb');
        A.addBox(x + 0.016, keep + 1.39, z, 0.902, 0.15, 1.04, navy.r2);
        A.addBox(x + 0.016, keep + 1.51, z, 0.891, 0.11, 0.41, navy.ridge);
      }
      E.addSolidBox(x1 - 0.48, x2 - 0.48, z - 0.42, z + 0.42, 0.12);
      reserve((x1 + x2) / 2, z, (x2 - x1) / 2, 0.8);
    }
    reserve(160, 78, 11, 13.5);
    pave(113, 84.5, 149, 84.5, 1.9, keep);
    pave(171, 84.9, 207, 84.9, 1.8, keep);

    for (let iz = -5; iz <= 5; iz++) for (let ix = -7; ix <= 7; ix++) {
      const d = Math.hypot(ix / 7.1, iz / 5.35);
      if (d > 1.0 + 0.065 * (hash3(ix, 19, iz) - 0.5)) continue;
      const depth = 1.3 + 8 * Math.pow(1 - Math.min(1,d), 0.69);
      const x = sky.x + ix * 1.98, z = sky.z + iz * 1.98;
      const h = d > 0.81 ? 0.76 : 1.0;
      const rug = ix > -2 && ix < 3 && iz > -2 && iz < 5;
      A.addBox(x, sky.y - h - depth / 2, z, 1.975, depth, 1.975,
        ['#666d77','#878986','#a2a19a','#82857b'][Math.floor(hash3(ix, 43, iz) * 4)]);
      A.addBox(x, sky.y - h / 2, z, 1.975, h, 1.975, rug ? '#c9bea4' : isWinter ? '#dde7eb' : '#7a9f51');
    }
    A.buildShrine(sky.x, sky.y - 1, sky.z - 2.0, 0, season, { name:'天空浮島・日輪大社', pal:jade, scale:1.46, seed:seed + 7 });
    A.buildToriiGate(sky.x, sky.y - 1, sky.z + 7.6, 1.25, 0, season);
    for (const s of [-1, 1]) {
      const x = sky.x + s * 8.3;
      A.buildDetailedTree(x, sky.y, sky.z + 1.5, 0, s < 0 ? 'maple' : 'pine', season, 1.2, seed + s, 'none', true);
      A.buildStoneLantern(sky.x + s * 3, sky.y - 1, sky.z + 7.3, season, true, true);
      const fall=skyFalls[s<0?0:1];
      addSkySpring(fall,fall.z-2.66);
    }

    A.Scene.capitalSky = sky;
    A.Scene.skyPaths.push([[-4.7,6.6],[0,6.6],[4.7,6.6],[5.6,4.7],[5.6,2.2]]
      .map(([x,z]) => [sky.x + x, sky.y + 0.04, sky.z + z]));
    // Build outer specialty buildings FIRST so E.buildingColliders includes every building before placing trees/bamboo/props!
    const capitalWorks=[];
    if (lv >= 6) {
      const outerSpecialtyPool = [
        'pottery', 'kimono', 'openTea', 'samurai', 'sentou', 'lantern', 'lattice',
        'furin', 'book', 'soba', 'dango', 'gofuku', 'kabuki', 'sukiya',
      ];
      const maxOuter = Math.min(14, Math.floor((lv - 4) * 0.72) + 2);
      for (const side of [-1, 1]) {
        for (let i = 0; i < 7; i++) {
          if (capitalWorks.length >= maxOuter) break;
          const x = 160 + side * 95.0, z = 162.0 + i * 12.2;
          const y = surface(x, z);
          if (!E.isSolidDryGround(x, z, 4.0) || capitalExpansion(fronts, x, z) === 2 ||
            exclusions.some(p => Math.abs(x - p.x) < p.rx + 4.8 && Math.abs(z - p.z) < p.rz + 4.8)) continue;
          if (Math.abs(surface(x - 3, z) - y) > 0.1 || Math.abs(surface(x + 3, z) - y) > 0.1 ||
             Math.abs(surface(x, z - 3) - y) > 0.1 || Math.abs(surface(x, z + 3) - y) > 0.1) continue;
          const idx = capitalWorks.length;
          const kind = outerSpecialtyPool[(idx + (side > 0 ? 3 : 0)) % outerSpecialtyPool.length];
          const bYaw = -side * Math.PI / 2;
          try {
            if (kind === 'pottery') A.buildPotteryAtelier(x, y - 1, z, bYaw, season, { name: '外町の窯元工房' });
            else if (kind === 'kimono') A.buildKimonoShop(x, y, z, bYaw, season, { name: '外町の呉服屋', seed: seed + 920 + idx });
            else if (kind === 'openTea') A.buildOpenTeahouse(x, y - 1, z, bYaw, season, { pal: A.ROOF_PALETTES[10], noren: '#b83a32', name: '外町の休み処', seed: seed + 930 + idx });
            else if (kind === 'samurai') A.buildSamuraiNagayamon(x, y, z, bYaw, season, { name: '外町の武家屋敷', seed: seed + 940 + idx });
            else if (kind === 'sentou') A.buildSentouBathhouse(x, y, z, bYaw, season, { name: '外町の町湯', seed: seed + 950 + idx });
            else if (kind === 'lantern') A.buildLanternUmbrellaShop(x, y - 1, z, bYaw, season, { name: '外町の提灯和傘屋', seed: seed + 960 + idx });
            else if (kind === 'lattice') A.buildTwoStoryLatticeMachiya(x, y - 1, z, bYaw, season, { name: '外町の格子町家' });
            else if (kind === 'furin') A.buildFurinMachiya(x, y - 1, z, bYaw, season, { name: '外町の風鈴町家', shopType: 'furinShop' });
            else if (kind === 'book') A.buildBookWashiShop(x, y - 1, z, bYaw, season, { name: '外町の和紙書店' });
            else if (kind === 'soba') A.buildSobaNoodleShop(x, y - 1, z, bYaw, season, { name: '外町の蕎麦処' });
            else if (kind === 'dango') A.buildDangoWagashiShop(x, y - 1, z, bYaw, season, { name: '外町の甘味処' });
            else if (kind === 'gofuku') A.buildGofukuKimonoShop(x, y - 1, z, bYaw, season, { name: '外町の反物店' });
            else if (kind === 'kabuki') A.buildKabukiPlayhouse(x, y, z, bYaw, season, { name: '外町の寄席芝居小屋', seed: seed + 970 + idx });
            else A.buildSukiyaTeahouse(x, y - 1, z, bYaw, season, { name: '外町の数寄屋庵', seed: seed + 980 + idx });
            reserve(x, z, 5.2, 5.2);
            capitalWorks.push([x, z]);
          } catch (err) { console.error(err); }
        }
      }
    }

    const canPlaceNature = (x, z, margin = 2.4) => {
      if (E.isInsideBuildingCollider(x, z, margin)) return false;
      if (roadCells[Math.floor(z) * SX + Math.floor(x)]) return false;
      if (exclusions.some(p => Math.abs(x - p.x) < p.rx + 1.8 && Math.abs(z - p.z) < p.rz + 1.8)) return false;
      if (Math.abs(x - 160) < 16 && (Math.abs(z - 176.5) < 5.0 || Math.abs(z - 204.5) < 5.0)) return false;
      for (const st of CAPITAL_STAIRS) {
        if (Math.abs(x - st.x) < 4.5 && z >= st.to - 2.0 && z <= st.from + 2.0) return false;
      }
      return true;
    };

    // Boulder shelves and planted pockets break up the full-height terrace walls.
    for (const [x,z,y,kind] of [[106,130,6,'maple'],[117,138,6,'bamboo'],[141,138,6,'sakura'],
      [179,140,6,'maple'],[201,138,6,'bamboo'],[214,134,6,'maple_gold'],[234,134,6,'pine'],
      [104,95,18,'bamboo'],[119,91,18,'maple'],[130,94,18,'maple_gold'],[147,94,18,'bamboo'],
      [173,96,18,'maple'],[195,96,18,'pine'],[209,94,18,'maple_gold'],[238,111,6,'pine']]) {
      if (surface(x,z) !== y || !E.isSolidDryGround(x,z,1.25) || !canPlaceNature(x, z, 2.4)) continue;
      tree(x,z,kind,1.30);
      A.buildPlantingPocket(x - 1.0, y, z + 1.7, 0, Math.round(x + z), season);
    }
    // Raised landing and shore-side ramps remain outside the compact city blocks.
    for (const [x,z] of [[118,126],[147,128],[173,127],[214,127],[122,95],[176,95],[114,85],[147,85],[174,85],[206,87]]) lantern(x,z);
    for (const [x,z,kind,scale] of [[91,110,'maple',1.36],[95,100,'pine',1.12],[108,119,'maple',1.08],
      [117,99,'maple',1.22],[124,125,'bamboo',1.12],[147,126,'maple',1.17],[174,126,'maple',1.12],
      [212,112,'maple',0.98],[229,115,'bamboo',1.0],[196,124.8,'maple',1.08],[208,127,'maple',1.2],
      [119,68,'maple',1.33],[119,81,'pine',1.01],[148,69,'maple',1.1],[174,74,'bamboo',1.12],
      [178,79,'maple',1.19],[197,57,'pine',1.17],[209,64,'maple',1.15],[151,59,'pine',1.2],
      [125,55,'bamboo',1.25],[144,51,'maple_gold',1.31],[150,64,'maple',1.21],[172,68,'pine',1.35]]) {
      if (surface(x,z) >= terrace && E.isSolidDryGround(x,z,1.2) && canPlaceNature(x, z, 2.4)) tree(x,z,kind,scale);
    }

    // Coastal greenbelts preserve the silhouette of the island behind the dense urban frontage.
    for (const side of [-1, 1]) {
      for (const [dx,z,scale,kind] of [[42,140,1.18,'maple'],[50,145,1.42,'bamboo'],[60,137,1.35,'maple'],
        [68,148,1.25,'sakura'],[67,175,1.27,'maple_gold'],[69,197,1.3,'sakura'],[67,222,1.2,'maple']]) {
        const x = axis + side * dx;
        if (surface(x,z) === quay && E.isSolidDryGround(x,z,1.75) && canPlaceNature(x, z, 2.6)) tree(x,z,kind,scale);
      }
    }

    // Phase 2: Sculpted Black Pines, Giant Ginkgo Landmarks, Karesansui Gardens, L-Shaped Fences & Garden Clusters
    try {
      // Sculpted Black Pines along Castle Keep stone walls, West Samurai Quarter & South Harbor coast
      for (const [px, py, pz, yaw, sc] of [
        [121.0, keep, 79.0, 0.2, 1.05], [148.5, keep, 79.5, -0.3, 1.0], [107.0, keep, 64.0, 0.6, 1.1],
        [axis - 56.0, quay, 146.5, 0.4, 1.1], [axis - 56.0, quay, 178.5, -0.2, 1.05],
        [axis - 64.0, quay, 238.0, 0.5, 1.15], [axis + 64.0, quay, 238.0, -0.4, 1.15],
        [106.0, quay, 244.0, 0.1, 1.05], [214.0, quay, 244.0, -0.2, 1.05],
      ]) {
        if (Math.abs(surface(px, pz) - py) < 0.3 && E.isSolidDryGround(px, pz, 1.1) && canPlaceNature(px, pz, 2.2)) {
          A.buildSculptedPine(px, py, pz, yaw, sc, season, seed + Math.round(px + pz));
        }
      }
      // Giant Ginkgo Landmarks (Summit Temple & East Shrine Foothills)
      for (const [gx, gy, gz, sc] of [[197.0, keep, 61.5, 1.18], [225.0, quay, 158.0, 1.22]]) {
        if (Math.abs(surface(gx, gz) - gy) < 0.3 && E.isSolidDryGround(gx, gz, 1.8) && canPlaceNature(gx, gz, 2.6)) {
          A.buildGiantGinkgo(gx, gy, gz, sc, season, seed + Math.round(gx));
          reserve(gx, gz, 2.2, 2.2);
        }
      }
      // Karesansui Dry Gardens in Summit Temple Courtyard & Middle Terrace Shrine Quarter
      for (const [kx, ky, kz, hw, hd] of [[180.0, keep - 1, 61.5, 4.2, 3.2], [188.5, terrace - 1, 108.5, 4.5, 3.4]]) {
        if (Math.abs(surface(kx, kz) - (ky + 1)) < 0.3 && E.isSolidDryGround(kx, kz, 2.5) && canPlaceNature(kx, kz, 1.8)) {
          A.buildKaresansuiGarden(kx, ky, kz, hw, hd, season);
          reserve(kx, kz, hw + 0.5, hd + 0.5);
        }
      }
      // L-Shaped Namako-kabe Boundary Wall hugging SamuraiNagayamon (never isolated in grass!)
      if (lv >= 2) {
        const bx1 = axis - 54.0, bx2 = axis - 43.0, bz1 = 141.6, bz2 = 151.6;
        if (Math.abs(surface(bx1, bz1) - quay) < 0.2 && E.isSolidDryGround(bx1, bz1, 0.8) && !roadCells[Math.floor(bz1) * SX + Math.floor(bx1)]) {
          A.buildNamakoFence(bx1, bz1, bx2, bz1, quay, season);
          A.buildNamakoFence(bx1, bz1, bx1, bz2, quay, season);
        }
      }
      // L-Shaped Kenninji-gaki Bamboo Fence framing East Sukiya Garden (226, 146)
      const ex1 = 220.8, ex2 = 231.2, ez1 = 140.8, ez2 = 151.2;
      if (Math.abs(surface(ex2, ez1) - quay) < 0.2 && E.isSolidDryGround(ex2, ez1, 0.8) && !roadCells[Math.floor(ez1) * SX + Math.floor(ex2)]) {
        A.buildBambooFence(ex1, ez1, ex2, ez1, quay, season);
        A.buildBambooFence(ex2, ez1, ex2, ez2, quay, season);
      }
      // Walkable Garden Clusters (Hydrangeas, Mossy Rocks, Bamboo & Stepping Stones) on open grassy fringes
      for (const side of [-1, 1]) {
        for (const [dx, gz] of [[68, 159], [88, 170], [70, 183], [88, 195], [70, 207], [88, 219], [68, 229]]) {
          const cx = axis + side * dx;
          if (Math.abs(surface(cx, gz) - quay) < 0.2 && E.isSolidDryGround(cx, gz, 2.2) && canPlaceNature(cx, gz, 2.6)) {
            A.buildGardenCluster(cx, quay, gz, (cx + gz) * 0.4, season, seed + Math.round(cx + gz));
          }
        }
      }
      for (const [cx, cy, cz] of [[131.0, terrace, 120.0], [174.5, terrace, 117.5], [165.0, keep, 64.0]]) {
        if (Math.abs(surface(cx, cz) - cy) < 0.2 && E.isSolidDryGround(cx, cz, 1.8) && canPlaceNature(cx, cz, 2.4)) {
          A.buildGardenCluster(cx, cy, cz, cx * 0.3, season, seed + Math.round(cx));
        }
      }
    } catch (err) { console.error(err); }

    // Phase 3: Living Street Props, 6-Variety Festival Stalls & Perimeter Open-Lawn Gardens / Tea Fields
    try {
      // 1) Red Parasol + Red Felt Rest Spots (赤い番傘＋赤い毛氈)
      for (const [rx, ry, rz, ryaw] of [
        [axis - 15.6, quay, 155.0, Math.PI / 2], [axis + 15.6, quay, 155.0, -Math.PI / 2],
        [axis - 15.6, quay, 224.0, Math.PI / 2], [axis + 15.6, quay, 224.0, -Math.PI / 2],
        [134.0, terrace, 122.0, 0], [186.5, terrace, 125.0, 0],
      ]) {
        if (Math.abs(surface(rx, rz) - ry) < 0.25 && E.isSolidDryGround(rx, rz, 1.2) && canPlaceNature(rx, rz, 1.6)) {
          A.buildRedParasolRest(rx, ry, rz, ryaw, season);
        }
      }
      // 2) Wind-Chime Arches (風鈴棚アーチ) spanning canal promenades
      for (const side of [-1, 1]) {
        for (const az of [152.0, 195.0]) {
          A.buildWindChimeArch(axis + side * 12.5, quay - 1, az, 0, season);
        }
      }
      // 3) Colorful Nobori Banner Rows (幟旗の列) flanking Kabuki Playhouse, Festival Yagura & Market
      A.buildNoboriRow(axis - 17.5, 209.5, axis - 17.5, 219.5, quay, 4);
      A.buildNoboriRow(axis + 42.5, 185.5, axis + 42.5, 195.5, quay, 4);
      A.buildNoboriRow(axis - 28.0, 238.5, axis - 18.0, 238.5, quay, 4);
      // 4) Festival Stalls (6 varieties) around the Festival Drum Yagura Plaza!
      for (const [sx, sz, skind, syaw] of [
        [axis + 40.5, 184.5, 'takoyaki', Math.PI / 2],
        [axis + 40.5, 196.5, 'goldfish', Math.PI / 2],
        [axis + 56.5, 184.5, 'mask', -Math.PI / 2],
        [axis + 56.5, 196.5, 'furin', -Math.PI / 2],
      ]) {
        if (Math.abs(surface(sx, sz) - quay) < 0.2 && E.isSolidDryGround(sx, sz, 2.0) && canPlaceNature(sx, sz, 2.0)) {
          A.buildMarketStall(sx, quay - 1, sz, skind, syaw, season);
          reserve(sx, sz, 2.2, 2.2);
        }
      }
      // 5) Kousatsuba Noticeboards, Jizo Statues, Handcarts, Barrel/Jar Stacks & Harbor Props
      for (const [kx, ky, kz, kyaw] of [[axis - 15.8, quay, 173.5, Math.PI / 2], [axis + 15.8, quay, 201.5, -Math.PI / 2]]) {
        if (E.isSolidDryGround(kx, kz, 1.0) && canPlaceNature(kx, kz, 1.6)) {
          A.buildKousatsubaBoard(kx, ky, kz, kyaw, season);
        }
      }
      for (const [jx, jy, jz, jyaw] of [[178.0, terrace, 126.5, 0], [186.5, keep, 83.5, 0], [193.0, keep, 83.5, 0]]) {
        if (Math.abs(surface(jx, jz) - jy) < 0.25 && E.isSolidDryGround(jx, jz, 0.8) && canPlaceNature(jx, jz, 1.5)) {
          A.buildJizoStatue(jx, jy - 1, jz, jyaw);
        }
      }
      for (const [hx, hz, hyaw, cargo] of [
        [axis - 41.5, 173.5, 0, 'produce'], [axis - 41.5, 202.0, Math.PI / 2, 'pottery'],
        [axis + 41.5, 173.5, 0, 'sake'], [axis + 41.5, 202.0, -Math.PI / 2, 'produce'],
      ]) {
        if (E.isSolidDryGround(hx, hz, 1.0) && canPlaceNature(hx, hz, 1.6)) {
          A.buildHandcart(hx, quay - 1, hz, hyaw, cargo);
        }
      }
      for (const [bx, bz, byaw] of [
        [axis - 29.0, 165.5, 0], [axis - 40.5, 165.5, Math.PI / 2],
        [axis + 29.0, 165.5, 0], [axis + 40.5, 214.5, -Math.PI / 2],
      ]) {
        if (E.isSolidDryGround(bx, bz, 1.0) && canPlaceNature(bx, bz, 1.6)) {
          A.buildBarrelJarStack(bx, quay, bz, byaw);
        }
      }
      for (const [px, pz, pyaw] of [
        [axis - 46.5, 241.0, 0], [axis - 60.0, 241.0, 0],
        [axis + 46.5, 241.0, 0], [axis + 60.0, 241.0, 0],
      ]) {
        if (Math.abs(surface(px, pz) - quay) < 0.2 && E.isSolidDryGround(px, pz, 1.2) && canPlaceNature(px, pz, 1.6)) {
          A.buildHarborProps(px, quay, pz, pyaw, season);
        }
      }
      // 6) Perimeter Open-Lawn & Hillside Landscaping (strictly guarded against slopes & building colliders!)
      const perimSpots = [
        [72, 228], [84, 232], [74, 240], [88, 244], [64, 216],
        [248, 228], [236, 232], [246, 240], [232, 244], [254, 216],
        [70, 60], [84, 60], [70, 84], [84, 120], [70, 132], [84, 132],
        [238, 60], [252, 60],
        [126, 48], [140, 48], [168, 48], [196, 48], [154, 60],
      ];
      for (let i = 0; i < perimSpots.length; i++) {
        const [px, pz] = perimSpots[i];
        const py = surface(px, pz);
        if (py < 5.5 || !E.isSolidDryGround(px, pz, 2.2) || !canPlaceNature(px, pz, 2.8)) continue;
        if (Math.abs(surface(px - 2.5, pz) - py) > 0.15 || Math.abs(surface(px + 2.5, pz) - py) > 0.15 ||
            Math.abs(surface(px, pz - 2.5) - py) > 0.15 || Math.abs(surface(px, pz + 2.5) - py) > 0.15) continue;
        const kind = i % 5;
        if (kind === 0) A.buildSculptedPine(px, py, pz, (i * 0.7) % 6.28, 1.05, season, seed + i);
        else if (kind === 1 || kind === 2) A.buildGardenCluster(px, py, pz, (i * 0.5) % 6.28, season, seed + i);
        else if (kind === 3) A.buildWeepingSakura(px, py, pz, seed + i * 7, season);
        else A.buildBambooGrove(px, py - 1, pz, 6, 2.2, seed + i);
      }
    } catch (err) { console.error(err); }
    if(prosperity.tier>=3) A.Scene.districtAttractions.push({
      kind:'boat',x:160,z:195,y:4.82,length:44,seed,tier:prosperity.tier,
    });
    for(const [x,z] of [[255,176],[65,176],[253,209],[70,211],[81,250]]) {
      if(!E.isSolidDryGround(x,z,2.3)||exclusions.some(p=>Math.abs(x-p.x)<p.rx+2.2&&Math.abs(z-p.z)<p.rz+2.2))continue;
      A.Scene.districtWorks.push({id:0,x,y:surface(x,z),z,phase:seed%11});
      reserve(x,z,2.7);
      break;
    }
    // MASTER SNOW VILLAGE & ONSEN ISLAND (Lv.26–30: 雪見の秘湯島)
    const realLv = Math.max(lv, evoState.level || 1);
    if (realLv >= 26) {
      try {
        // Main Island east approach road -> east shore abutment -> Grand Covered Vermilion Bridge
        pave(223, 165, 301, 165, 3.2, quay);
        for (let bx = 299; bx <= 301; bx++) for (let bz = 163; bz <= 167; bz++) {
          if (bx < SX && bz < SZ) {
            for (let y = 1; y <= quay; y++) E.setVox(bx, y, bz, y === quay ? M.STONE_L : M.STONE_M);
            E.heightMap[bz * SX + bx] = quay;
            E.setWalkY(bx, bz, quay + 0.02, false);
            if (E.waterColMap) E.waterColMap[bz * SX + bx] = 0;
          }
        }
        const grandSnowBridge = A.buildCoveredCorridorBridge(300.5, 165.0, 337.5, 165.0, quay + 0.055, 3.6, 5.8, 3);
        bridges.push(grandSnowBridge);
        for (let x = 300; x < SX; x++) {
          const u = clamp((x + 0.5 - grandSnowBridge.x1) / (grandSnowBridge.x2 - grandSnowBridge.x1), 0, 1);
          const by = A.bridgeDeckHeight(grandSnowBridge, u) + BRIDGE_FOOT_CLEARANCE;
          for (let gz = 163; gz <= 167; gz++) { E.setWalkY(x, gz, by, true); E.setBridgeDir(x, gz, 1); }
        }
        // 4-step snow-dusted stone landing ramp from bridge east end (y=quay) down to village snow level (y=5.12)
        A.addBox(340.2, 2.8, 165.0, 5.8, 4.4, 5.4, '#7e8694');
        for (let s = 0; s < 4; s++) {
          const t = (s + 0.5) / 4;
          const sy = lerp(quay, 5.12, t);
          const sx = 337.9 + s * 1.1;
          A.addBox(sx, sy - 0.16, 165.0, 1.16, 0.34, 4.8, s % 2 === 0 ? '#9499a2' : '#878d98');
          A.addBox(sx, sy + 0.05, 165.0, 1.08, 0.12, 4.4, '#e8eef8');
        }
        if (H.SnowVillageMaster) {
          const snowRes = H.SnowVillageMaster.buildMasterSnowVillageIsland(512, 180, 5.0, realLv);
          const snowMeta = {
            grand_yuya_palace: ['白銀の四層大湯殿', 'bathhouse', true],
            snow_five_story_pagoda: ['雪見の五重塔', 'pagoda', true],
            snow_copper_shrine: ['銅緑青屋根の雪見大社', 'shrine', false],
            snow_romon_gate: ['大提灯の朱塗り楼門', 'shrine', true],
            snow_bell_tower: ['石垣基壇の雪見鐘楼', 'shrine', false],
            ginzan_four_story_ryokan: ['銀山風・四層木造旅館', 'ryokan', true],
            taisho_retro_hotel: ['大正ロマン時計台ホテル', 'ryokan', true],
            snow_flat_onsen_inn: ['格子妻飾りの平屋温泉宿', 'ryokan', false],
            master_gassho: ['白川郷・大合掌造り', 'kominka', true],
            kawadoko_snow_ryotei: ['川床テラスの雪見料亭', 'teahouse', true],
            onsen_manju_shop: ['湯けむり温泉饅頭蒸かし処', 'shop', false],
            shateki_arcade: ['雪見の射的・縁日遊技場', 'shop', false],
            snow_sake_brewery: ['杉玉のなまこ壁造り酒屋', 'shop', false],
            wagasa_lantern_shop: ['和傘と提灯の老舗工房', 'shop', false],
            kokeshi_craft_shop: ['こけしと木彫り民芸館', 'shop', true],
            snow_amazake_teahouse: ['赤い番傘の甘味茶屋', 'teahouse', false],
            snow_blacksmith: ['囲炉裏と煙突の雪鍛冶屋', 'shop', false],
            snow_footbath_pavilion: ['屋根付き雪見の足湯処', 'bathhouse', false],
            snow_boathouse: ['和船が泊まる雪見舟屋', 'kominka', true],
            two_tier_onsen_kamakura: ['二段岩露天風呂とかまくら聖域', 'bathhouse', false],
            grand_yubatake: ['秘湯の大湯畑広場', 'bathhouse', false],
            taisho_stained_glass_cafe: ['ステンドグラス洋館カフェ', 'teahouse', true],
            yuya_annex_corridor: ['渡り廊下付き湯屋別棟', 'bathhouse', true],
            grand_kura_storehouse: ['白漆喰・なまこ壁の大蔵', 'shop', true],
            grand_rotenburo_palace: ['回廊と竹垣の大露天風呂御殿', 'bathhouse', false],
            temple_shukubo_saryo: ['宿坊・大茶寮', 'ryokan', true],
            shrine_emado_kyozo: ['朱塗りの絵馬堂・経蔵', 'shrine', false],
          };
          for (const b of snowRes?.buildings || []) {
            const [name, interiorType, twoStory] = snowMeta[b.kind] || ['雪見の秘湯施設', 'kominka', false];
            A.Scene.enterableBuildings.push({
              name, variant: b.kind, interiorType, twoStory,
              cx: b.x, cy: b.y + 3.0, cz: b.z,
              doorX: b.x + Math.sin(b.yaw || 0) * (b.hd + 0.5), doorY: b.y + 0.1,
              doorZ: b.z + Math.cos(b.yaw || 0) * (b.hd + 0.5), radius: 5.5,
            });
          }
        }
        if (H.KyotoSakuraIsland) {
          const kyotoRes = H.KyotoSakuraIsland.buildKyotoSakuraIsland(-350, 176, 5.0, realLv);
          const kyotoMeta = {
            kiyomizu_stage: ['清水の舞台・大本堂', 'shrine', true],
            kinkaku_pavilion: ['大鏡池の金閣', 'shrine', true],
            kyoto_five_story_pagoda: ['古都の木造五重塔', 'pagoda', true],
            kyoto_grand_romon: ['桜並木の朱塗り大楼門', 'shrine', true],
            kyoto_tahoto_pagoda: ['白漆喰の多宝塔', 'pagoda', true],
            kyoto_bell_tower: ['朱塗りの古都鐘楼', 'shrine', false],
            waterside_grand_ryotei: ['水鏡棚田・水辺の大料亭', 'teahouse', true],
            gion_three_story_ochaya: ['祇園の三層お茶屋', 'ryokan', true],
            kyoto_wagashi_shop: ['京和菓子・抹茶処', 'shop', false],
            kyoto_sake_brewery: ['白壁なまこ壁の京酒蔵', 'shop', false],
            kyoto_kimono_fan_shop: ['唐破風の京呉服・扇子屋', 'shop', true],
            sukiya_tea_house: ['丸窓の数寄屋茶室', 'teahouse', false],
            kawadoko_kyoto_ryokan: ['川床付き二層京旅館', 'ryokan', true],
          };
          for (const b of kyotoRes?.buildings || []) {
            const [name, interiorType, twoStory] = kyotoMeta[b.kind] || ['古都の京町家', 'kominka', true];
            A.Scene.enterableBuildings.push({
              name, variant: b.kind, interiorType, twoStory,
              cx: b.x, cy: b.y + 4.0, cz: b.z,
              doorX: b.x + Math.sin(b.yaw || 0) * (b.hd + 0.8), doorY: b.y + 0.1,
              doorZ: b.z + Math.cos(b.yaw || 0) * (b.hd + 0.8), radius: 7.0,
            });
          }
        }
      } catch (err) { console.error(err); }
    }

    A.Scene.capitalWorks=capitalWorks;
    const mainDry=i=>i>=0&&i<roadCells.length&&E.walkYMap[i]>0&&!E.blockedGrid[i]&&!E.waterColMap[i]&&!E.bridgeGrid[i];
    const approach=roadNetwork(SX,SZ,i=>roadCells[i],mainDry,i=>E.walkYMap[i],0.33);
    const mainCellAt=(x,z)=>x>2&&x<SX-2&&z>2&&z<SZ-2?Math.floor(z)*SX+Math.floor(x):-1;
    const coatMain=i=>{
      if(roadCells[i])return;
      const x=i%SX,z=Math.floor(i/SX),g=E.walkYMap[i];
      pave(x+0.5,z+0.5,x+0.5,z+0.5,1.48,g);
    };
    for(const b of A.Scene.enterableBuildings)
      doorApproach(b,mainCellAt,(i,y)=>mainDry(i)&&Math.abs(E.walkYMap[i]-y)<2.4,approach,coatMain);
    for(const deck of bridges)for(const [x,z] of [[deck.x1,deck.z1],[deck.x2,deck.z2]]) {
      for(const [u,v] of DISTRICT_DIRECTIONS) {
        const cell=mainCellAt(x+u*1.2,z+v*1.2);
        if(mainDry(cell))approach(cell,coatMain);
      }
    }
    for(const stair of CAPITAL_STAIRS)for(const z of [stair.to-1.8,stair.from+1.8]){
      const cell=mainCellAt(stair.x,z);
      if(mainDry(cell))approach(cell,coatMain);
    }
    for(let z=47;z<276;z+=6) for(let x=40;x<280;x+=7) {
      const i=z*SX+x,g=surface(x,z);
      if(!mainDry(i)||roadCells[i]||capitalExpansion(fronts,x,z)===2 ||
        exclusions.some(p=>Math.abs(x-p.x)<p.rx+2&&Math.abs(z-p.z)<p.rz+2))continue;
      const alongX=roadCells[i-2]||roadCells[i+2],alongZ=roadCells[i-SX*2]||roadCells[i+SX*2];
      if(!alongX&&!alongZ)continue;
      if(!E.isSolidDryGround(x,z,1.10))continue;
      if(hash3(x,seed+19,z)>0.84)lantern(x+0.5,z+0.5,g);
      else {
        A.buildPlantingPocket(x+0.5,g,z+0.5,alongX?0:Math.PI/2,(x+z)%11,season);
        reserve(x+0.5,z+0.5,1.35);
      }
    }
    let planted = 0;
    for (let z0 = 35; z0 <= 287; z0 += 9) for (let x0 = 28; x0 <= 291; x0 += 8) {
      const x = x0 + (rng() - 0.5) * 3, z = z0 + (rng() - 0.5) * 3;
      const n = fbm2D(x * 0.031, z * 0.031, seed + 77, 2);
      if (n < 0.43 || rng() > 0.61 || planted >= 146) continue;
      if ((x > 82 && x < 240 && z > 39 && z < 135)
        || (x > 78 && x < 242 && z >= 135 && z < 241)) continue;
      if (capitalExpansion(fronts,x,z)===2 || !E.isSolidDryGround(x,z,3.4) || Math.hypot((x - axis) / radial, (z - 157) / (radial - 3)) > 0.87) continue;
      if (exclusions.some(p => Math.abs(x - p.x) < p.rx + 2.3 && Math.abs(z - p.z) < p.rz + 2.3)) continue;
      const type = isWinter ? 'pine' : ['pine','sakura','maple','bamboo','green'][Math.floor(rng() * 5)];
      tree(x,z,type,0.88 + rng() * 0.30,true);
      if (planted % 2 === 0) A.buildPlantingPocket(x + 1.8, surface(x,z), z + 0.6, 0, planted, season);
      planted++;
    }
    for (let z = 139; z < 225; z += 5) for (const side of [-1,1]) {
      const x = axis + side * (66 + rng() * 3.5);
      if ((z % 12) > 6) A.buildPlantingPocket(x, quay, z, 0, z, season);
      else A.buildStreetProp(x, quay, z, Math.PI / 2, z % 3 ? 1 : 0, season);
    }
    for (let z = 139; z < 230; z += 3) for (const side of [-1,1]) {
      const x = axis + side * (8.5 + rng() * 0.35);
      A.Scene.shoreFoam.push({ x, y:4.82,z,dx:side,dz:0,size:0.74,mode:1,phase:rng() * 7 });
      if ((z + side) % 4 !== 0) A.addBox(x - side * rng() * 1.53, 4.84, z + rng() * 1.83,
        0.22 + rng() * 0.13, 0.047, 0.17, isWinter ? '#e6f0f6' : '#ebafc9', 0, rng() * 3);
    }
    registerMainShoreFoam(seed);

    Object.assign(NAV_NODES, {
      sakuraWalk:[147,188], teaNorth:[145,158], teaSouth:[145,219], marketPier:[111,238],
      marketWest:[137,236], drumBridge:[160,176.5], dyeAlley:[173,184], zenGate:[198,124],
      onsenFoot:[132.5,159], onsenMid:[121,128.5], onsenTop:[112,118],
      gorgeBridge:[160,116.5], gasshoSq:[196,95], riceMill:[224,128], teaGarden:[206,124],
      nohPlaza:[144.5,107.5], castleStep:[133.5,84.5], shrineStep:[205.5,85.5],
      westWell:[128,175], eastWell:[194,176], artisanStreet:[194,191], yukemuriStreet:[111,128.5],
      heritageStreet:[180,85], seasideCraftStreet:[201,237], plazaMarketStreet:[191,237],
      shotengaiStreet:[125,203], fishingCove:[106.5,248], inari:[182.5,129], canalBank:[172.5,195],
      canalBridge:[160,204.5], castleTown:[140,86], skySanctuary:[119,58], harborTown:[193,238],
    });
    evoState.buildingCount = A.Scene.enterableBuildings.length;
    return { buildingCount: evoState.buildingCount };
  }

  // =========================================================================
  // Connected districts: twelve landscapes with independent prosperity.
  // =========================================================================
  const ARCHIPELAGO_THEMES = [
    {
      id: 'sakura_canal', name: '桜と運河の城下町', skeleton: 'canal', season: 0, roof: '#2d3f66', tree: 'sakura', landmark: 'pagoda',
      palette: { grass: '#7ec44c', grassM: '#64aa40', pathL: '#e5d6ba', pathM: '#d6c5a5', stoneL: '#a4a29a', stoneD: '#7a7870', paddy: '#82c844' },
      villagerBias: [6, 16, 22, 10, 7], fx: { petals: true, lanterns: true },
      desc: '石垣運河と赤い太鼓橋・紺瓦の町家と満開の桜並木',
    },
    {
      id: 'maple_onsen', name: '紅葉の渓谷と五重塔の島', skeleton: 'terrace', season: 2, roof: '#2c416e', tree: 'maple', landmark: 'pagoda',
      palette: { grass: '#a99a44', grassM: '#8e7e36', pathL: '#dfd0b4', pathM: '#cdbc9d', stoneL: '#9c968e', stoneD: '#726c64', paddy: '#c89e32' },
      villagerBias: [9, 11, 16, 22, 10], fx: { leaves: true, steam: true },
      desc: '左右の岩崖と段々石垣テラス・中央渓谷の滝と朱色の太鼓橋・崖上の五重塔とお堂',
    },
    {
      id: 'tea_terrace', name: '段々茶畑と茶屋の丘島', skeleton: 'terrace', season: 1, roof: '#2c416e', tree: 'green', landmark: 'watermill',
      palette: { grass: '#64b84a', grassM: '#469638', pathL: '#dfd1b4', pathM: '#cbbba0', stoneL: '#9a968c', stoneD: '#726e66', paddy: '#4ca43c' },
      villagerBias: [18, 22, 23, 20], fx: { petals: false },
      desc: 'カーブを描く段々茶畑・段差滝の小川・紺瓦の茶屋と木橋',
    },
    {
      id: 'funaya_port', name: '舟屋と灯台の漁港島', skeleton: 'cove', season: 1, roof: '#2c3e50', tree: 'pine', landmark: 'lighthouse',
      palette: { grass: '#68b654', grassM: '#4c983e', pathL: '#e6d8be', pathM: '#d4c4a6', stoneL: '#9ca2a6', stoneD: '#72787e', paddy: '#78c448' },
      villagerBias: [19, 23, 20, 7], fx: { boats: true },
      desc: 'U字型入り江に並ぶ二階建て舟屋・桟橋と干物棚・岩崖の上の白紺灯台',
    },
    {
      id: 'snow_gassho', name: '合掌造りと雪見温泉の里', skeleton: 'terrace', season: 3, roof: '#5c4d3c', tree: 'pine', landmark: 'gassho',
      palette: { grass: '#e8f1fa', grassM: '#d6e3f2', pathL: '#e4edf7', pathM: '#d1deee', stoneL: '#aeb8c4', stoneD: '#848e9c', paddy: '#dde8f5' },
      villagerBias: [11, 9, 10, 14], fx: { snow: true, steam: true },
      desc: '雪化粧の合掌造り・明かりの灯るかまくらと雪見露天風呂',
    },
    {
      id: 'festival_night', name: '夏祭りと花火・灯籠流しの島', skeleton: 'canal', season: 1, roof: '#2c416e', tree: 'willow', landmark: 'yagura',
      palette: { grass: '#5ca848', grassM: '#448a38', pathL: '#d8cab0', pathM: '#c4b498', stoneL: '#8e8a84', stoneD: '#68645e', paddy: '#6cb848' },
      villagerBias: [6, 7, 10, 22, 16], fx: { fireworks: true, lanterns: true },
      desc: '川面に浮かぶ灯籠流し・縞テントの屋台群・石段上の神社と夜空の花火',
    },
    {
      id: 'inari_bamboo', name: '千本鳥居と竹林の霊峰島', skeleton: 'terrace', season: 0, roof: '#2c416e', tree: 'bamboo', landmark: 'shrine',
      palette: { grass: '#68a244', grassM: '#4e8432', pathL: '#dad0ba', pathM: '#c8bc9e', stoneL: '#8a9486', stoneD: '#646e60', paddy: '#74a848' },
      villagerBias: [12, 13, 14, 22], fx: { leaves: true, lanterns: true },
      desc: '竹林と苔岩の石段・連なる朱色の千本鳥居と紺瓦の山頂社殿',
    },
    {
      id: 'moon_castle', name: '満月のお堀と天守閣の島', skeleton: 'moat', season: 2, roof: '#233044', tree: 'pine', landmark: 'castle',
      palette: { grass: '#8ca046', grassM: '#708434', pathL: '#e2d8c2', pathM: '#d0c4ac', stoneL: '#a8a8a2', stoneD: '#7c7e78', paddy: '#d6ac38' },
      villagerBias: [15, 16, 17, 23], fx: { lanterns: true },
      desc: '広いお堀と白壁の天守閣・櫓・お月見の桟敷とススキの城郭',
    },
    {
      id: 'wisteria_zen', name: '藤棚と枯山水の雅な庭園島', skeleton: 'garden', season: 0, roof: '#44365c', tree: 'sakura', landmark: 'teahouse',
      palette: { grass: '#78be56', grassM: '#5ea442', pathL: '#ebe3cf', pathM: '#dcd2ba', stoneL: '#a6a49c', stoneD: '#7c7a72', paddy: '#80c25a' },
      villagerBias: [16, 6, 13, 22], fx: { petals: true, koi: true },
      desc: '紫の藤棚・錦鯉が泳ぐ池・枯山水の石庭と数寄屋造りの茶室',
    },
    {
      id: 'furin_indigo', name: '風鈴と藍染工房の宿場町', skeleton: 'canal', season: 1, roof: '#274c6e', tree: 'willow', landmark: 'watchtower',
      palette: { grass: '#6ab44c', grassM: '#50963a', pathL: '#e0d4bc', pathM: '#cec0a4', stoneL: '#989a9c', stoneD: '#6e7276', paddy: '#74bc4c' },
      villagerBias: [21, 20, 17, 23], fx: { lanterns: true },
      desc: '水路沿いの商店街・ガラス風鈴・藍染暖簾と鍛冶陶芸酒蔵',
    },
    {
      id: 'sky_waterfall', name: '天空の浮島神社と滝', skeleton: 'sky', season: 0, roof: '#2c416e', tree: 'sakura', landmark: 'shrine',
      palette: { grass: '#7cc858', grassM: '#5eaa42', pathL: '#ece4d0', pathM: '#dcd2ba', stoneL: '#b4b8be', stoneD: '#868c94', paddy: '#88d060' },
      villagerBias: [12, 13, 14, 16], fx: { petals: true, spirit: true },
      desc: '地上の桜庭園の上に浮かぶ神社と滝、石橋と朱鳥居のある参道',
    },
    {
      id: 'retro_station', name: '海辺の古民家駅とハイカラ商店街', skeleton: 'station', season: 1, roof: '#2e584e', tree: 'green', landmark: 'clocktower',
      palette: { grass: '#72ba50', grassM: '#569c3c', pathL: '#dfd3bc', pathM: '#ccc0a6', stoneL: '#9c9890', stoneD: '#747068', paddy: '#7ec450' },
      villagerBias: [17, 23, 10, 6, 22], fx: { tram: true, lanterns: true },
      desc: '海岸沿いを走る和風路面電車・木造駅舎とレトロ時計台商店街',
    },
  ];

  const DISTRICT_IDENTITIES = {
    hidamari_main:['三層の王都','大運河の乗合舟','boat'],
    sakura_canal:['桜堤の水路','桜運河の川舟','boat'],
    maple_onsen:['段差のある渓谷川床','紅葉渓谷の蛍','fireflies'],
    tea_terrace:['弧を描く段々畑','茶畑へ水を送る水車','wheel'],
    funaya_port:['船溜まりと岬','舟屋の漁船','fishing'],
    snow_gassho:['雪解け谷と合掌集落','雪見湯の湯けむり','steam'],
    festival_night:['扇形の祭り広場','祭り広場の花火','festival'],
    inari_bamboo:['つづら折りの急な石段','鳥居と竹林を巡る燐光','willowisp'],
    moon_castle:['二重の石垣とお堀','お堀の月見舟','moatBoat'],
    wisteria_zen:['ひょうたん池と回遊庭園','藤の池の錦鯉','koi'],
    furin_indigo:['登り窯の斜面と藍染の作業場','登り窯の炎と煙','kiln'],
    sky_waterfall:['桜の庭と浮島の滝','浮島の滝つぼのしぶき','spray'],
    retro_station:['切り通しの線路と駅前広場','駅と商店街を結ぶ路面電車','tram'],
  };
  const PROSPERITY_LABELS=['開拓期','町並み充実','名物の開花','繁栄と増築','名所化'];

  function prosperityThreshold(tier) {
    if (tier<=5) return [0,0,4,10,22,40][tier];
    const n=tier-5;
    return 40+n*(n+9);
  }

  function districtProsperity(level,id) {
    const age=Math.max(0,level-1-id*15);
    const tier=age<4?1:age<10?2:age<22?3:age<40?4:
      5+Math.floor((Math.sqrt(81+4*(age-40))-9)/2);
    const since=prosperityThreshold(tier), next=prosperityThreshold(tier+1);
    return {age,tier,since,next,stage:PROSPERITY_LABELS[Math.min(4,tier-1)]};
  }

  function prosperityEvents(level) {
    const events=[];
    if (level>1 && (level-1)%15===0) events.push({id:(level-1)/15,tier:1});
    for (let tier=2;prosperityThreshold(tier)<=level-1;tier++) {
      const remaining=level-1-prosperityThreshold(tier);
      if (remaining%15===0) events.push({id:remaining/15,tier});
    }
    return events;
  }

  // The capital owns a 3×3 block. Each later ring adds a whole row of
  // neighbouring districts before moving on, so every unlock touches land.
  const DISTRICT_SIZE = 108;
  const DISTRICT_HALF = DISTRICT_SIZE / 2;
  const CAPITAL_EDGE = DISTRICT_HALF * 3;
  const DISTRICT_DIRECTIONS = [[1,0],[-1,0],[0,1],[0,-1]];
  const ROAD_NEIGHBORS = [[0,0],...DISTRICT_DIRECTIONS];
  const SHARED_GRADE = 6;
  const CANAL_HALF = 4.5;

  function districtCell(id) {
    if (!id) return [0,0];
    const ring = Math.floor((Math.sqrt(id+8)+1)/2);
    const first = (2*ring-1)**2-8;
    const n = id-first, width = ring*2;
    if(n<width) return [ring,n-ring+1];
    if(n<width*2) return [ring-1-(n-width),ring];
    if(n<width*3) return [-ring,ring-1-(n-width*2)];
    return [-ring+1+(n-width*3),-ring];
  }

  function cellDistrict(x,z) {
    const ring=Math.max(Math.abs(x),Math.abs(z));
    if(ring<=1)return 0;
    const first=(2*ring-1)**2-8, width=ring*2;
    if(x===ring&&z>-ring)return first+z+ring-1;
    if(z===ring)return first+width+ring-1-x;
    if(x===-ring)return first+width*2+ring-1-z;
    return first+width*3+x+ring-1;
  }

  function districtEdges(x,z,count) {
    const id=cellDistrict(x,z);
    return DISTRICT_DIRECTIONS.map(([dx,dz])=>{
      const peer=cellDistrict(x+dx,z+dz);
      const shared=peer<count;
      const canal=shared && id!==0 && peer!==0 &&
        hash3(Math.min(id,peer),391,Math.max(id,peer))<0.30;
      const tangent=peer===0 && z===2 ? 38 : (dx!==0?27:30);
      return {dx,dz,peer,shared,canal,tangent};
    });
  }

  function districtGround(meta, edges, x,z) {
    const dx=x-meta.wx,dz=z-meta.wz;
    let opening=100, emptySides=0;
    const distances=[DISTRICT_HALF-dx,DISTRICT_HALF+dx,DISTRICT_HALF-dz,DISTRICT_HALF+dz];
    for(let i=0;i<4;i++){
      const edge=edges[i], d=distances[i];
      if(edge.canal&&d<CANAL_HALF)return 4;
      if(!edge.shared){opening=Math.min(opening,d);emptySides++;}
    }
    if(!emptySides)return 2;
    const rough=(noise2D(x*0.062,z*0.062,meta.seed+303)-0.5)*4.2;
    const corner=[0,1].some(i=>!edges[i].shared&&distances[i]<9)
      && [2,3].some(i=>!edges[i].shared&&distances[i]<9);
    const shore=opening+rough-(corner?2.2:0);
    if(shore<0.7)return 0;
    if(shore<3.8)return 1;
    return 2;
  }

  function capitalFronts(count) {
    const fronts=[];
    for(const [dx,dz] of DISTRICT_DIRECTIONS){
      for(let offset=-1;offset<=1;offset++) {
        const gx=dx*2+(dz?offset:0),gz=dz*2+(dx?offset:0);
        const id=cellDistrict(gx,gz);
        if(id>=count)continue;
        fronts.push({id,dx,dz,center:(dx?CZ+gz*DISTRICT_SIZE:CX+gx*DISTRICT_SIZE),
          tangent:dz===1?38:dx?27:30});
      }
    }
    return fronts;
  }

  function frontCoordinates(front, distance=0, lateral=0) {
    const coordinate=(front.dx?CX:CZ)+(front.dx||front.dz)*(CAPITAL_EDGE-distance);
    return front.dx?[coordinate,front.center+front.tangent+lateral]:[front.center+front.tangent+lateral,coordinate];
  }

  function frontierDepth(front,x,z) {
    return CAPITAL_EDGE-(front.dx*(x-CX)+front.dz*(z-CZ));
  }

  function districtAt(level,x,z) {
    const gx=Math.floor((x-CX+DISTRICT_HALF)/DISTRICT_SIZE);
    const gz=Math.floor((z-CZ+DISTRICT_HALF)/DISTRICT_SIZE);
    const id=cellDistrict(gx,gz);
    return id<getUnlockedIslandsCount(level)?id:null;
  }

  function districtJourney(level,x,z,target) {
    const count=getUnlockedIslandsCount(level);
    const start=districtAt(level,x,z);
    if(target===start||target>=count)return [];
    const gx=Math.floor((x-CX+DISTRICT_HALF)/DISTRICT_SIZE),gz=Math.floor((z-CZ+DISTRICT_HALF)/DISTRICT_SIZE);
    let initial=[gx,gz];
    if (start===null) {
      let nearest=Infinity;
      for (let dz=-3;dz<=3;dz++) for (let dx=-3;dx<=3;dx++) {
        const i=gx+dx,j=gz+dz;
        if (cellDistrict(i,j)>=count) continue;
        const distance=(CX+i*DISTRICT_SIZE-x)**2+(CZ+j*DISTRICT_SIZE-z)**2;
        if (distance<nearest) {nearest=distance;initial=[i,j];}
      }
      if (!Number.isFinite(nearest)) return [];
    }
    const queue=[initial], parents=new Map([[initial.join(),null]]);
    for(let j=0;j<queue.length;j++) {
      const p=queue[j];
      if(cellDistrict(...p)===target) {
        const path=[];
        for(let at=p;at;at=parents.get(at.join()))path.push(at);
        path.reverse();
        const points=start===null?[[CX+initial[0]*DISTRICT_SIZE,CZ+initial[1]*DISTRICT_SIZE]]:[];
        for (let i=1;i<path.length;i++) {
          const [ax,az]=path[i-1],[bx,bz]=path[i];
          const dx=bx-ax,dz=bz-az;
          const a=cellDistrict(ax,az),b=cellDistrict(bx,bz);
          if (a!==b) {
            const fx=a===0?bx:ax,fz=a===0?bz:az;
            const f=districtEdges(fx,fz,count).find(edge=>edge.dx===(a===0?-dx:dx)&&edge.dz===(a===0?-dz:dz));
            if (f) points.push([CX+(ax+bx)*DISTRICT_HALF+(dz?f.tangent:0),
              CZ+(az+bz)*DISTRICT_HALF+(dx?f.tangent:0)]);
          }
          points.push([CX+bx*DISTRICT_SIZE,CZ+bz*DISTRICT_SIZE]);
        }
        return points;
      }
      for(const [dx,dz] of DISTRICT_DIRECTIONS) {
        const n=[p[0]+dx,p[1]+dz],key=n.join();
        if(parents.has(key)||cellDistrict(...n)>=count)continue;
        parents.set(key,p);queue.push(n);
      }
    }
    return [];
  }

  function getUnlockedIslandsCount(globalLevel) {
    if (FOCUS_MAIN_ISLAND_ONLY) return 1;
    return Math.max(1, Math.floor((Math.max(1, globalLevel || 1) - 1) / 15) + 1);
  }

  function getIslandMeta(globalSeed, globalLevel, islandId) {
    const id = Math.max(0, Math.floor(islandId || 0));
    const lv = Math.max(1, Math.floor(globalLevel || 1));
    const growth=districtProsperity(lv,id);
    const islandLevel=growth.age+1;
    const seed = ((globalSeed || 42026) * 2654435761 + id * 1013904223) >>> 0;

    if (id === 0) {
      return {
        id: 0, seed: globalSeed || 42026, themeId: 'hidamari_main',
        name: 'ひだまり本島', skeleton: 'main', tier:growth.tier, growth, gx:0, gz:0,
        desc: '大運河と港から三段の城郭へ続く、ひだまりの王都',
        identity:DISTRICT_IDENTITIES.hidamari_main, islandLevel, wx: CX, wz: CZ,
      };
    }

    const dedicated=H.ScenicDistricts.themes[id-13];
    const baseTheme=dedicated||ARCHIPELAGO_THEMES[(id-1)%ARCHIPELAGO_THEMES.length];
    const cycle=Math.floor((id-1)/ARCHIPELAGO_THEMES.length);
    const skeleton=baseTheme.skeleton,effectiveSeason=baseTheme.season;
    const fullName=baseTheme.name.replace(/島$/u,'地区')+(cycle&&!dedicated?`（第${id+1}地区）`:'');
    const roofCol=baseTheme.roof;
    const grade=Math.min(4,growth.tier);
    const [gx,gz] = districtCell(id);
    return {
      id, seed, themeId: baseTheme.id, theme: baseTheme,
      name: fullName, identity:baseTheme.identity||DISTRICT_IDENTITIES[baseTheme.id], growth,
      scenicView:baseTheme.view, preview:baseTheme.preview,
      skeleton,
      effectiveSeason,
      roofCol,
      grade,
      tier:growth.tier, gx, gz,
      villagerBias: baseTheme.villagerBias,
      fx: baseTheme.fx,
      desc: baseTheme.desc,
      islandLevel,
      wx: CX + gx * DISTRICT_SIZE,
      wz: CZ + gz * DISTRICT_SIZE,
    };
  }

  let boundsLevel=0, boundsCache=null;
  function getWorldBounds(evoState) {
    if (FOCUS_MAIN_ISLAND_ONLY) {
      const hasSpecial = evoState && evoState.level >= 26;
      return {
        minX: hasSpecial ? -625 : (CX - CAPITAL_EDGE),
        maxX: hasSpecial ? 655 : (CX + CAPITAL_EDGE),
        minZ: hasSpecial ? -90 : (CZ - CAPITAL_EDGE),
        maxZ: hasSpecial ? 450 : (CZ + CAPITAL_EDGE),
      };
    }
    const count=getUnlockedIslandsCount(evoState?.level);
    if(count===boundsLevel)return boundsCache;
    let minX=CX-CAPITAL_EDGE,maxX=CX+CAPITAL_EDGE,minZ=CZ-CAPITAL_EDGE,maxZ=CZ+CAPITAL_EDGE;
    // Completed rings are represented by their square; scan only the unfinished edge.
    const [gx,gz]=districtCell(count-1);
    const ring=Math.max(1,Math.abs(gx),Math.abs(gz));
    const complete=Math.max(1,ring-1)*DISTRICT_SIZE+DISTRICT_HALF;
    minX=CX-complete;maxX=CX+complete;minZ=CZ-complete;maxZ=CZ+complete;
    for(let id=Math.max(1,(2*ring-1)**2-8);id<count;id++) {
      const [x,z]=districtCell(id);
      minX=Math.min(minX,CX+x*DISTRICT_SIZE-DISTRICT_HALF);
      maxX=Math.max(maxX,CX+x*DISTRICT_SIZE+DISTRICT_HALF);
      minZ=Math.min(minZ,CZ+z*DISTRICT_SIZE-DISTRICT_HALF);
      maxZ=Math.max(maxZ,CZ+z*DISTRICT_SIZE+DISTRICT_HALF);
    }
    boundsLevel=count;
    return boundsCache={minX,maxX,minZ,maxZ};
  }

  const BRIDGE_FOOT_CLEARANCE = 0.048;

  // A waypoint's fourth slot applies the deck profile to its outgoing segment.
  // The final point ends the profile, so adjoining lanes keep the road grade.
  function bridgeWaypoints(deck, reverse = false) {
    const span = Math.hypot(deck.x2 - deck.x1, deck.z2 - deck.z1);
    const steps = Math.max(10, Math.ceil(span / 0.85));
    const points = [];
    for (let i = 0; i <= steps; i++) {
      const u = reverse ? 1 - i / steps : i / steps;
      points.push([lerp(deck.x1, deck.x2, u), A.bridgeDeckHeight(deck, u) + BRIDGE_FOOT_CLEARANCE,
        lerp(deck.z1, deck.z2, u), i < steps ? deck : undefined]);
    }
    return points;
  }

  function capitalExpansion(fronts,x,z) {
    for(const f of fronts) {
      const d=frontierDepth(f,x,z);
      if(d < -1 || d>92)continue;
      const across=(f.dx?z:x)-f.center;
      const road=Math.abs(across-f.tangent)<=4.4;
      if(road)return 2;
      const edge=Math.abs(across);
      if(d<=62 && edge<=DISTRICT_HALF + Math.min(d*0.19,9))return 1;
    }
    return 0;
  }

  function addCapitalAprons(fronts,season) {
    for(const f of fronts) {
      const [x,z]=frontCoordinates(f,1);
      const floor=season===3?'#e5edf1':'#769f56';
      const width=f.dx?2:DISTRICT_SIZE, depth=f.dx?DISTRICT_SIZE:2;
      const tx=f.dx?x:f.center,tz=f.dx?f.center:z;
      A.addBox(tx,4.28,tz,width,3.44,depth,'#a59a85');
      A.addBox(tx,5.975,tz,width,0.05,depth,floor,0,0,0,0,0.96,4);
      for(let u=-3.6;u<=3.61;u+=0.9) {
        const [px,pz]=frontCoordinates(f,1,u);
        A.addBox(px,6.012,pz,f.dx?1.99:0.872,0.036,f.dx?0.872:1.99,
          pavementTone(px,pz),0,0,0,0,0.96,TILE_FACES);
      }
    }
  }

  function pavementTone(x,z) {
    return ['#cfc2ab','#dfd2ba','#d8cbb5'][Math.floor(hash3(Math.floor(x*7),31,Math.floor(z*7))*3)];
  }

  function addSkySpring(fall,sourceZ) {
    const {x,z,topY,width}=fall;
    const rim=width*0.68;
    A.addBox(x,topY-0.085,(sourceZ+z)/2,width+0.52,0.18,z-sourceZ+0.26,'#657f79');
    A.Scene.waterTiles.push({x,z:(sourceZ+z)/2,y:topY,width,depth:z-sourceZ+0.30,foam:0.57,scenic:true});
    for(const side of [-1,1])for(let i=0;i<4;i++){
      A.addBox(x+side*rim,topY+0.12,lerp(sourceZ,z,i/4),0.42,0.34,0.41,
        ['#798986','#aaa592','#929482','#7c9062'][i]);
    }
    A.Scene.skyWaterfalls.push(fall);
  }

  function floatingDistrictShrine(meta,season,rough=false) {
    const x=meta.wx-3,z=meta.wz-16,y=32;
    if(rough) {
      A.addBox(x,y-2.9,z,19,5.8,13,'#8f9182');
      A.addBox(x,y-5.7,z,12,3.2,9,'#6d7870');
      A.addBox(x,y,z,18.9,0.3,12.9,'#75a554');
      A.addBox(x,y+2,z,7.0,3.7,5.1,'#efe4cf');
      A.addBox(x,y+4.2,z,9.0,1.15,6.9,meta.roofCol);
      A.addBox(x,y+5.05,z,5.5,0.64,4.0,meta.roofCol);
      return;
    }
    for(let iz=-5;iz<=5;iz++)for(let ix=-7;ix<=7;ix++) {
      const r=Math.hypot(ix/7.25,iz/5.35);
      if(r>1.04)continue;
      const block=1.7,px=x+ix*block,pz=z+iz*block,d=1.1+5.3*Math.pow(1-Math.min(1,r),0.65);
      A.addBox(px,y-0.48-d*0.5,pz,block-0.005,d,block-0.005,
        ['#969580','#818676','#aaa68e'][Math.floor(hash3(ix,meta.seed,iz)*3)]);
      A.addBox(px,y-0.24,pz,block-0.006,0.48,block-0.006,Math.abs(ix)<=2&&iz>=0?'#d1c4aa':'#83aa58');
    }
    A.buildShrine(x,y-1,z-2,0,season,{name:'天空の浮島神社',scale:1.22,pal:A.ROOF_PALETTES[0],seed:meta.seed});
    A.buildToriiGate(x,y-1,z+6.1,1.12,0,season);
    for(let iz=2;iz<7;iz++)for(let ix=-1;ix<=1;ix++){
      const px=x+ix*1.06,pz=z+iz*1.06;
      A.addBox(px,y+0.035,pz,1.032,0.070,1.032,pavementTone(px,pz),0,0,0,0,0.96,TILE_FACES);
    }
    for(const side of [-1,1]) {
      A.buildDetailedTree(x+side*8.1,y,z-0.50,0,side>0?'pine':'maple',season,1.02,meta.seed+side,'platform',true);
      A.buildStoneLantern(x+side*3.3,y-1,z+5.4,season,true,true);
      if(meta.tier>=3) {
        addSkySpring({x:x+side*6.7,z:z+8.85,topY:y+0.20,bottomY:4.81,width:1.35},z+5.65);
      }
    }
  }

  function renderDistrictOutline(meta, count, distance) {
    const edges=districtEdges(meta.gx,meta.gz,count);
    const {wx:x,wz:z,seed}=meta;
    const season=meta.effectiveSeason;
    const pal=meta.theme.palette;
    const tundra=season===3, near=distance<540;
    // Exact outer edges and canal banks are shared with the detailed grid.
    // Repeated land is emitted as horizontal rows to keep remote geometry small.
    const cuts=[-54,-49.5,-42,-30,-18,-6,6,18,30,42,49.5,54];
    const xs=near?cuts:[-54,-49.5,-42,42,49.5,54];
    const zs=xs;
    for(let j=0;j<zs.length-1;j++) {
      const z0=zs[j],z1=zs[j+1],midZ=z+(z0+z1)/2;
      let i=0;
      while(i<xs.length-1) {
        const surface=districtGround(meta,edges,x+(xs[i]+xs[i+1])/2,midZ);
        let end=i+1;
        while(end<xs.length-1 && districtGround(meta,edges,x+(xs[end]+xs[end+1])/2,midZ)===surface)end++;
        if(surface===4) {
          A.Scene.waterTiles.push({x:x+(xs[i]+xs[end])/2,z:midZ,y:4.82,width:xs[end]-xs[i],depth:z1-z0,foam:0.37});
        } else if(surface===1||surface===2) {
          const top=surface===1?4.35:SHARED_GRADE;
          const col=surface===1?'#d9c8a6':tundra?'#e4edf2':pal.grass;
          A.addBox(x+(xs[i]+xs[end])/2,(top+2.2)*0.5,midZ,xs[end]-xs[i],top-2.2,z1-z0,col);
        }
        i=end;
      }
    }
    const profile={
      sakura_canal:{rows:[[-14,-23,0,1],[14,-23,0,1]],landmark:[0,-34,4,5]},
      maple_onsen:{rows:[[-23,-13,0,1],[22,-16,0,1]],landmark:[-12,-28,7,5]},
      tea_terrace:{rows:[[-22,30,1,0],[14,20,1,0]],landmark:[-10,12,0,1]},
      funaya_port:{rows:[[-17,4,0,1],[17,4,0,1]],landmark:[23,-26,4,4]},
      snow_gassho:{rows:[[-32,-12,0,1],[18,25,1,0]],landmark:[21,4,0,2]},
      festival_night:{rows:[[-26,-13,0,1],[27,-13,0,1]],landmark:[0,-29,2.5,2]},
      inari_bamboo:{rows:[[-25,24,1,0],[19,-10,0,1]],landmark:[-6,-36,10,2]},
      moon_castle:{rows:[[-29,-17,0,1],[29,-17,0,1]],landmark:[0,-1,4,4]},
      wisteria_zen:{rows:[[-29,-27,1,0],[23,24,1,0]],landmark:[27,-31,0,1]},
      furin_indigo:{rows:[[-24,-23,0,1],[-6,18,1,0]],landmark:[-2,-15,0,2]},
      sky_waterfall:{rows:[[-20,-12,0,1],[19,-12,0,1]],landmark:[0,-28,0,1]},
      retro_station:{rows:[[-31,-27,1,0],[-30,15,1,0]],landmark:[15,9,0,2]},
      sake_canal:{rows:[[-21,-31,0,1],[21,-31,0,1]],landmark:[-21,13,0,2]},
      firefly_kawadoko:{rows:[[-23,-28,0,1],[23,-28,0,1]],landmark:[23,-22,7,2]},
      kiln_hillside:{rows:[[-21,-31,0,1],[21,-31,0,1]],landmark:[-8,-22,8,2]},
    }[meta.themeId];
    const blocks=near?Math.min(6,2+meta.tier):2;
    for(const [rx,rz,dx,dz] of profile.rows) for(let i=0;i<blocks;i++) {
      const px=x+rx+dx*i*9,pz=z+rz+dz*i*9;
      const h=2.6+(i%3)*0.7+(meta.tier>=4&&i%2?1.5:0);
      A.addBox(px,SHARED_GRADE+h/2,pz,4.7,h,4.5,'#ece1cd');
      A.addBox(px,SHARED_GRADE+h+0.35,pz,5.8,0.86,5.6,meta.roofCol);
      if(near) A.addBox(px,SHARED_GRADE+h+0.89,pz,4.05,0.46,3.7,meta.roofCol);
    }
    const [lx,lz,raised,floors]=profile.landmark;
    const tx=x+lx,tz=z+lz;
    if(raised) A.addBox(tx,SHARED_GRADE+raised/2,tz,13,raised,12,'#9c9684');
    for(let i=0;i<floors;i++) {
      const y=SHARED_GRADE+raised+i*2.23,w=8-i*0.85;
      A.addBox(tx,y+0.99,tz,w-0.85,1.98,w-1.15,pal.stoneL);
      A.addBox(tx,y+2.05,tz,w+0.23,0.60,w+0.05,meta.roofCol);
    }
    if(meta.skeleton==='sky') floatingDistrictShrine(meta,season,true);
    else if(near) {
      for(let i=0;i<7;i++) {
        const dx=(hash3(i,seed,6)-0.5)*71,dz=(hash3(i,seed,8)-0.5)*68;
        const tree=season===3?'#719482':meta.theme.tree==='maple'?'#bf6440':meta.theme.tree==='sakura'?'#db9cbe':'#63894c';
        A.addBox(x+dx,7,z+dz,0.55,2,0.55,'#76523b');
        A.addBox(x+dx,8.8,z+dz,2.8,2.1,2.45,tree);
        A.addBox(x+dx+0.43,9.95,z+dz,1.7,0.85,1.93,tree);
      }
    }
  }

  function renderCapitalOutline(fronts,season) {
    const step=12, edge=CAPITAL_EDGE, grass=season===3?'#e4edf1':'#86ae60';
    for(let dz=-edge;dz<edge;dz+=step) {
      const z=CZ+dz+step/2;
      let start=null;
      for(let dx=-edge;dx<=edge;dx+=step) {
        const x=CX+dx+step/2;
        const bay=z>205&&Math.abs(x-CX)<11+(z-205)*0.24;
        const land=dx<edge&&(!bay&&Math.hypot((x-CX)/146,(z-CZ)/143)<1 || capitalExpansion(fronts,x,z));
        if(land&&start===null)start=dx;
        if(!land&&start!==null) {
          A.addBox(CX+(start+dx)/2,4.1,z,dx-start,3.8,step,grass);
          start=null;
        }
      }
    }
    A.addBox(160,13,104,108,14,57,'#a49e88');
    A.addBox(160,23,74,90,8,38,'#bbb2a0');
    A.addBox(142,31,71,18,12,18,'#f2e9d6');
    for(let i=0;i<5;i++) A.addBox(142,32+3*i,71,23-i*3.0,0.96,21-i*2.4,'#354763');
    A.addBox(186,34,70,7,18,7,'#c97056');
    for(let i=0;i<5;i++)A.addBox(186,32+i*4,70,10-i*0.85,0.81,9-i*0.7,'#344563');
    for(const s of [-1,1])for(let j=0;j<8;j++) {
      const x=160+s*(22+(j%2)*14),z=149+j*11;
      A.addBox(x,8.2,z,7,4.4,7,'#e9dfc9');
      A.addBox(x,10.9,z,8.7,1.0,8.1,s===1?'#355d58':'#40516b');
    }
    A.addBox(105,53,44,17,4.4,11,'#767d6b');
    A.addBox(105,55.8,44,8,2.4,6,'#ece0c5');
    A.addBox(105,57.5,44,9,1.1,7.4,'#40516b');
  }

  // Detailed 72×72 terrain, with a separate profile and landmarks for each theme.
  function generateArchipelagoIslandAt(meta, count) {
    const theme = meta.theme || ARCHIPELAGO_THEMES[0];
    const season=meta.effectiveSeason;
    const seed = meta.seed;
    const rng = seededRng(seed + 101);
    const lv = meta.islandLevel; // 1..15
    const grade = meta.grade || 1; // 1..4
    const sk = meta.skeleton;
    const grow = Math.min(meta.growth.age,14);
    const gradeBoost = (grade - 1) * 2.0;
    const radX = Math.min(48, 41.0 + grow * 0.45 + gradeBoost);
    const radZ = Math.min(48, 40.0 + grow * 0.45 + gradeBoost);
    const firstDoor=A.Scene.enterableBuildings.length;
    const hasSkyShrine = sk === 'sky';
    const baseH = 5.0;
    const surfY = baseH + 0.72;
    const roadY = baseH + 0.78;
    const wx = meta.wx, wz = meta.wz;

    // Map all 12 themes (+ cycle extra skeletons) to the 5 Blueprints: A, B, C, D, E
    const pattern = hasSkyShrine ? 'E' : sk === 'canal' ? 'A' : sk === 'terrace' ? 'B' : (sk === 'cove' || sk === 'station') ? 'C' : 'D';

    const pal = theme.palette || { grass: '#67b454', grassM: '#4e963a', pathL: '#e3d4b8', pathM: '#d4c3a3', stoneL: '#a4a29a', stoneD: '#7a7870' };
    const grassHex  = season === 3 ? '#eaf2fa' : (season === 2 && theme.season !== 2 ? '#a9aa46' : pal.grass);
    const grassTones = [0.968,0.982,0.997,1.012,1.027].map(v=>shadeHex(grassHex,v));
    const sandTones = [0.975,0.992,1.008,1.020].map(v=>shadeHex(season===3?'#e6edf2':'#e6d8b8',v));
    const roadTones=[0.962,0.981,0.998,1.016].map(v=>shadeHex(season===3?'#dde7ed':(pal.pathL||'#ded0b6'),v));
    const roadBed=shadeHex(roadTones[1],0.95);
    const roadEdge=roadTones[3];
    const stoneHex  = pal.stoneL || '#a4a29a';
    const cliffHex  = pal.stoneD || '#7a7870';
    const sandHex   = season === 3 ? '#dce6f0' : '#e6d8b8';
    const pathHex   = season === 3 ? '#e4edf7' : (pal.pathL || '#e3d4b8');

    // 72x72 Fine Voxel Grid (1.5m x 1.5m cells covering [-54 .. +54] around wx, wz)
    const CELL = 1.5;
    const GW = 72, GD = 72;
    const frontages=districtEdges(meta.gx,meta.gz,count);
    const ORIGIN_X = wx - (GW * CELL) * 0.5;
    const ORIGIN_Z = wz - (GD * CELL) * 0.5;
    const localH = new Float32Array(GW * GD);
    const localSurf = new Uint8Array(GW * GD); // 0:sea, 1:sand, 2:grass, 3:path, 4:water, 5:tea, 6:rock
    const localWaterY = new Float32Array(GW * GD);
    const publicRoad = new Uint8Array(GW * GD);
    const occupied = new Uint8Array(GW * GD);  // 0:free, 1:road/water/stairs, 2:building, 3:tree/prop

    const idxOf = (gx, gz) => gz * GW + gx;
    const toGx = (x) => Math.floor((x - ORIGIN_X) / CELL);
    const toGz = (z) => Math.floor((z - ORIGIN_Z) / CELL);
    const inGrid = (gx, gz) => gx >= 0 && gx < GW && gz >= 0 && gz < GD;

    const setRect = (x0, z0, x1, z1, h, surf, waterY = 0, occ = -1) => {
      const gx0 = Math.max(0, toGx(Math.min(x0, x1))), gx1 = Math.min(GW - 1, toGx(Math.max(x0, x1)));
      const gz0 = Math.max(0, toGz(Math.min(z0, z1))), gz1 = Math.min(GD - 1, toGz(Math.max(z0, z1)));
      for (let gz = gz0; gz <= gz1; gz++) {
        for (let gx = gx0; gx <= gx1; gx++) {
          const i = idxOf(gx, gz);
          if (h !== null) localH[i] = h;
          if (surf !== null) localSurf[i] = surf;
          if (waterY > 0) localWaterY[i] = waterY;
          if (occ >= 0) occupied[i] = occ;
        }
      }
    };

    const sampleH = (x, z) => {
      const gx = clamp(toGx(x), 0, GW - 1), gz = clamp(toGz(z), 0, GD - 1);
      return localH[idxOf(gx, gz)];
    };

    const isAreaFree = (cx, cz, halfW, halfD, pad = 1.0, allowPath = false) => {
      const gx0 = toGx(cx - halfW - pad), gx1 = toGx(cx + halfW + pad);
      const gz0 = toGz(cz - halfD - pad), gz1 = toGz(cz + halfD + pad);
      if (gx0 < 1 || gx1 >= GW - 1 || gz0 < 1 || gz1 >= GD - 1) return false;
      for (let gz = gz0; gz <= gz1; gz++) {
        for (let gx = gx0; gx <= gx1; gx++) {
          const i = idxOf(gx, gz);
          const s = localSurf[i];
          if (s === 0 || s === 4 || s === 1) return false;
          if (!allowPath && s === 3 && occupied[i] === 1) return false;
          if (publicRoad[i] || occupied[i] >= 2) return false;
          if (occupied[i] === 1 && !allowPath) return false;
        }
      }
      return true;
    };

    const placedBuildings = [];
    const themeFeatures = { baths:0, boathouses:0, teaRows:0, kamakura:0, wisteriaBays:0,
      decks:0,cascades:0,kilns:0 };
    const walkDecks=[],walkDeckBlocks=[],scenicStairs=[];
    const islandTrees = [];
    const bathSpots = [];
    const streetLots = [];
    const tryPlaceBuilding = (cx, cz, halfW, halfD, yaw, builderFn, bSeason, spec, targetH = null, allowNudge = false, allowPath = false) => {
      let px = cx, pz = cz;
      let ok = isAreaFree(px, pz, halfW, halfD, 0.07, allowPath);
      if (!ok && allowNudge) {
        const nudges = [[0, 1.5], [0, -1.5], [1.5, 0], [-1.5, 0], [0, 3], [0, -3], [3, 0], [-3, 0]];
        for (const [nx, nz] of nudges) {
          if (isAreaFree(cx + nx, cz + nz, halfW, halfD, 0.07, allowPath)) {
            px = cx + nx; pz = cz + nz; ok = true; break;
          }
        }
      }
      if (!ok || !builderFn) return false;
      const gx0 = toGx(px - halfW), gx1 = toGx(px + halfW);
      const gz0 = toGz(pz - halfD), gz1 = toGz(pz + halfD);
      const flatH = targetH !== null ? targetH : sampleH(px, pz);
      if (flatH < 4.5) return false;
      for (let gz = gz0; gz <= gz1; gz++) {
        for (let gx = gx0; gx <= gx1; gx++) {
          const i = idxOf(gx, gz);
          localH[i] = flatH;
          localSurf[i] = 3;
          occupied[i] = 2;
        }
      }
      builderFn(px, flatH - 0.72, pz, yaw, bSeason, spec);
      placedBuildings.push({ cx:px, cz:pz, halfW, halfD, flatH, kind:builderFn.name || 'landmark' });
      return true;
    };

    const tryPlaceTree = (tx, tz, kind, treeSeason, scale, tSeed, compact) => {
      const gx=toGx(tx), gz=toGz(tz);
      if (!inGrid(gx,gz)) return false;
      const index=idxOf(gx,gz);
      const h=localH[index];
      if (localSurf[index]!==2 || occupied[index]!==0 || h<4.5) return false;
      const radius=(kind==='bamboo'?1.8:compact?(kind==='pine'?2.12:2.22):2.85)*scale;
      if (placedBuildings.some(b=>Math.hypot(Math.max(0,Math.abs(tx-b.cx)-b.halfW),
        Math.max(0,Math.abs(tz-b.cz)-b.halfD)) < radius+0.13)) return false;
      if (islandTrees.some(t=>Math.hypot(t.x-tx,t.z-tz)<t.r+radius+0.13)) return false;
      // Reserve access, farmland and water at trunk level. Crowns may shade the path edge.
      for (let dz=-1;dz<=1;dz++) for (let dx=-1;dx<=1;dx++) {
        if (!inGrid(gx+dx,gz+dz)) return false;
        const n=idxOf(gx+dx,gz+dz), surface=localSurf[n];
        if (occupied[n]>=2 || surface===5) return false;
        if (dx===0 && dz===0 && (surface===4 || Math.abs(localH[n]-h)>1.0)) return false;
      }
      occupied[index]=3;
      const yaw=((tSeed>>>0)%118)*0.053;
      if (kind==='bamboo') A.buildBambooClusterModule(tx,h,tz,yaw,scale);
      else A.buildDetailedTree(tx,h,tz,yaw,kind,treeSeason,scale,tSeed,'platform',compact);
      islandTrees.push({x:tx,z:tz,r:radius});
      return true;
    };

    const addHedgeVoxel = (hx, hz, yaw = 0) => {
      const gx = toGx(hx), gz = toGz(hz);
      if (!inGrid(gx, gz)) return;
      const i = idxOf(gx, gz);
      if (localSurf[i] === 0 || localSurf[i] === 4 || occupied[i] === 2) return;
      const hy = localH[i];
      if (hy < 4.5) return;
      occupied[i] = 3;
      const leafC = season === 3 ? '#3b6a42' : (season === 2 ? '#6e8c32' : '#4a8e3c');
      A.addBox(hx, hy + 0.35, hz, 1.35, 0.72, 1.35, leafC, 0, yaw);
      if (season === 3) A.addBox(hx, hy + 0.76, hz, 1.15, 0.18, 1.15, '#f2f7fc', 0, yaw);
    };

    const addWoodFence = (fx, fz, len, yaw = 0) => {
      const fy = sampleH(fx, fz);
      if (fy < 4.5) return;
      const segs = Math.max(1, Math.round(len / 2.2));
      const sl = len / segs;
      const cx = Math.cos(yaw), sz = -Math.sin(yaw);
      for (let s = 0; s < segs; s++) {
        const off = -len * 0.5 + (s + 0.5) * sl;
        const px = fx + cx * off, pz = fz + sz * off;
        A.addBox(px, fy + 0.48, pz, 0.16, 0.96, 0.16, '#6e4928', 0, yaw);
        A.addBox(px, fy + 0.34, pz, sl, 0.14, 0.12, '#8b5d34', 0, yaw);
        A.addBox(px, fy + 0.72, pz, sl, 0.14, 0.12, '#8b5d34', 0, yaw);
      }
    };

    const addRedBench = (bx, bz, yaw = 0) => {
      const by = sampleH(bx, bz);
      if (by < 4.5) return;
      const c = Math.cos(yaw), s = Math.sin(yaw);
      A.addBox(bx, by + 0.36, bz, 2.0, 0.18, 0.95, '#c9382b', 0, yaw);
      A.addBox(bx - 0.75 * c, by + 0.18, bz + 0.75 * s, 0.2, 0.36, 0.75, '#4b311e', 0, yaw);
      A.addBox(bx + 0.75 * c, by + 0.18, bz - 0.75 * s, 0.2, 0.36, 0.75, '#4b311e', 0, yaw);
    };

    const placeNatureModule = (mx, mz, yaw, fn, mSeason = season) => {
      if (!isAreaFree(mx, mz, 2.2, 2.2, 0.4)) return false;
      const my = sampleH(mx, mz);
      setRect(mx - 2.2, mz - 2.2, mx + 2.2, mz + 2.2, null, null, 0, 3);
      fn(mx, my - 0.1, mz, yaw, mSeason);
      return true;
    };

    const reserveFeature = (x,z,rx,rz) => setRect(x-rx,z-rz,x+rx,z+rz,null,null,0,3);

    function pavedRow(x,z,dx,dz,count,yaw,h) {
      for (let i=0;i<count;i++) {
        streetLots.push([x+i*7.8*dx,z+i*7.8*dz,yaw,h]);
      }
    }

    const makeTeaContour = (side, mid, uphill=false) => {
      const centerX=wx+side*(uphill?19.0:16.5), centerZ=wz-(uphill?28.5:12);
      const radiusX=uphill?10.3:12.7, radiusZ=uphill?8.2:14.3;
      const shelves=[{r:1,h:mid+0.53},{r:0.75,h:mid+1.20},{r:0.51,h:mid+1.87},{r:0.28,h:mid+2.54}];
      for (let gz=0;gz<GD;gz++) for (let gx=0;gx<GW;gx++) {
        const i=idxOf(gx,gz);
        if (occupied[i] || localSurf[i]!==2) continue;
        const x=ORIGIN_X+(gx+0.5)*CELL,z=ORIGIN_Z+(gz+0.5)*CELL;
        if (Math.abs(x-wx)<7 || (Math.abs(Math.abs(x-wx)-10)<2.7 && z>wz-19 && z<wz-7)) continue;
        const r=Math.hypot((x-centerX)/radiusX,(z-centerZ)/radiusZ);
        const j=shelves.findLastIndex(s=>r<s.r);
        if (j<0) continue;
        const shelf=shelves[j];
        if (localH[i]>shelf.h+0.23) continue;
        localH[i]=shelf.h;
        localSurf[i]=5;
        occupied[i]=1;
        const phase=j*0.6;
        const band=shelf.r-r;
        if (band>0.18 || (Math.abs(z-centerZ)<0.82 && side===1)) continue;
        const y=shelf.h;
        const yaw=Math.atan2((x-centerX)/radiusX**2,(z-centerZ)/radiusZ**2)+phase*0.04;
        A.addBox(x,y+0.31,z,1.52,0.63,0.70,['#537a39','#638d3e','#6d9748','#5b863c'][Math.floor(hash3(gx,seed,gz)*4)%4],0,yaw,0,0,0.96,TILE_FACES);
        A.addBox(x+0.02,y+0.60,z+0.054,1.39,0.23,0.61,'#81a958',0,yaw,0,0,0.96,TILE_FACES);
        themeFeatures.teaRows++;
      }
    };

    // The same coastline rule drives both terrain resolutions.
    for (let gz=0;gz<GD;gz++) for(let gx=0;gx<GW;gx++) {
      const x=ORIGIN_X+(gx+0.5)*CELL,z=ORIGIN_Z+(gz+0.5)*CELL;
      const i=idxOf(gx,gz), surface=districtGround(meta,frontages,x,z);
      localSurf[i]=surface;
      localH[i]=surface===0?0:surface===1?4.35:surface===4?2.8:surfY;
      if(surface===4){localWaterY[i]=4.82;occupied[i]=1;}
    }

    // 2) APPLY ONE OF THE 5 BLUEPRINTS (TOPOGRAPHY, WATERWAYS, ROADS, BRIDGES, PROPS)
    const islPaths = [];
    const firstStair = A.Scene.walkStairs.length;
    const waterEdgeZ=z=>Math.round((z+DISTRICT_HALF)/CELL)*CELL-DISTRICT_HALF;
    const wy = roadY + 0.08;
    const lots = [];
    let mainLandmark = null;

    const lotBuilders = {
      sakura_canal:  [A.buildDangoWagashiShop, A.buildGofukuKimonoShop, A.buildTwoStoryLatticeMachiya, A.buildLanternUmbrellaShop, A.buildSobaNoodleShop, A.buildBookWashiShop, A.buildSukiyaTeahouse, A.buildWhiteKuraStorehouse, A.buildIzakayaTavern, A.buildPotteryAtelier],
      maple_onsen:   [A.buildThreeTierOnsenRyokan, A.buildSentoBathhouse, A.buildFootbathPavilion, A.buildSukiyaTeahouse, A.buildIzakayaTavern, A.buildTwoStoryLatticeMachiya, A.buildDangoWagashiShop, A.buildLanternUmbrellaShop],
      tea_terrace:   [A.buildWatermillMillhouse, A.buildThatchFarmhouse, A.buildTofuWaterWorkshop, A.buildSukiyaTeahouse, A.buildDangoWagashiShop, A.buildWoodenWindmill, A.buildWhiteKuraStorehouse, A.buildCarpentryWorkshop],
      funaya_port:   [A.buildFunayaBoathouse, A.buildFishermanDryingHut, A.buildThatchedPierHut, A.buildSobaNoodleShop, A.buildSakeBrewery, A.buildWhiteKuraStorehouse, A.buildIzakayaTavern, A.buildTwoStoryLatticeMachiya],
      snow_gassho:   [A.buildGasshoHouse, A.buildThatchFarmhouse, A.buildFootbathPavilion, A.buildSentoBathhouse, A.buildIzakayaTavern, A.buildWhiteKuraStorehouse, A.buildSobaNoodleShop, A.buildSukiyaTeahouse],
      festival_night:[A.buildDangoWagashiShop, A.buildIzakayaTavern, A.buildLanternUmbrellaShop, A.buildSobaNoodleShop, A.buildTwoStoryLatticeMachiya, A.buildGofukuKimonoShop, A.buildSukiyaTeahouse, A.buildBookWashiShop, A.buildPotteryAtelier, A.buildWhiteKuraStorehouse],
      inari_bamboo:  [A.buildChozuyaPavilion, A.buildSukiyaTeahouse, A.buildDangoWagashiShop, A.buildBookWashiShop, A.buildLanternUmbrellaShop, A.buildShourouBellTower, A.buildTwoStoryLatticeMachiya, A.buildWhiteKuraStorehouse],
      moon_castle:   [A.buildTwoStoryLatticeMachiya, A.buildGofukuKimonoShop, A.buildBookWashiShop, A.buildSakeBrewery, A.buildSukiyaTeahouse, A.buildWhiteKuraStorehouse, A.buildKabukiTheater, A.buildIzakayaTavern, A.buildDangoWagashiShop, A.buildLanternUmbrellaShop, A.buildPotteryAtelier, A.buildCarpentryWorkshop],
      wisteria_zen:  [A.buildSukiyaTeahouse, A.buildOpenTeahouse, A.buildBookWashiShop, A.buildGofukuKimonoShop, A.buildDangoWagashiShop, A.buildTwoStoryLatticeMachiya, A.buildPotteryAtelier, A.buildWhiteKuraStorehouse, A.buildSobaNoodleShop, A.buildLanternUmbrellaShop, A.buildSakeBrewery, A.buildCarpentryWorkshop],
      furin_indigo:  [A.buildFurinMachiya, A.buildBlacksmithForge, A.buildPotteryAtelier, A.buildSakeBrewery, A.buildLanternUmbrellaShop, A.buildCarpentryWorkshop, A.buildGofukuKimonoShop, A.buildTwoStoryLatticeMachiya, A.buildBookWashiShop, A.buildDangoWagashiShop],
      sky_waterfall: [A.buildChozuyaPavilion, A.buildSukiyaTeahouse, A.buildDangoWagashiShop, A.buildOpenTeahouse, A.buildLanternUmbrellaShop, A.buildShourouBellTower],
      retro_station: [A.buildBookWashiShop, A.buildBookWashiShop, A.buildDangoWagashiShop, A.buildSobaNoodleShop, A.buildTwoStoryLatticeMachiya, A.buildGofukuKimonoShop, A.buildIzakayaTavern, A.buildLanternUmbrellaShop],
    }[meta.themeId] || [A.buildTwoStoryLatticeMachiya, A.buildDangoWagashiShop, A.buildSobaNoodleShop, A.buildGofukuKimonoShop, A.buildBookWashiShop, A.buildLanternUmbrellaShop, A.buildSukiyaTeahouse, A.buildWhiteKuraStorehouse];

    const attractions=A.Scene.districtAttractions;
    const attraction=(kind,x,z,y,params={})=>{
      if(meta.tier>=3) attractions.push({kind,x:wx+x,z:wz+z,y,seed,tier:meta.tier,...params});
    };
    const terrain=(predicate,height,surface=2,water=0)=>{
      for(let gz=3;gz<GD-3;gz++) for(let gx=3;gx<GW-3;gx++){
        const x=ORIGIN_X+(gx+0.5)*CELL-wx,z=ORIGIN_Z+(gz+0.5)*CELL-wz;
        if(!predicate(x,z))continue;
        const i=idxOf(gx,gz);
        if (localSurf[i]===0||localSurf[i]===1) continue;
        localH[i]=typeof height==='function'?height(x,z):height;
        localSurf[i]=surface;occupied[i]=surface===2?0:1;localWaterY[i]=typeof water==='function'?water(x,z):water;
      }
    };
    const street=(x,z,h,dx,dz,count,yaw)=>pavedRow(wx+x,wz+z,dx,dz,count,yaw,h);
    const road=(x1,z1,x2,z2,h)=>setRect(wx+x1,wz+z1,wx+x2,wz+z2,h,3,0,1);
    const lot=(x,z,yaw,h=surfY)=>lots.push([wx+x,wz+z,yaw,h]);
    const landmark=(x,z,width,fn,h=surfY,yaw=0)=>[wx+x,wz+z,width,width,yaw,fn,h];
    const stair=(x,z,to,height)=>A.buildStoneStairs(wx+x,height,wz+z,wx+x,surfY,wz+to,3,false,season);
    const lake=(x,z,rx,rz,y=4.85)=>terrain((a,b)=>Math.hypot((a-x)/rx,(b-z)/rz)<1,y-1.24,4,y);
    const phaseShift=(seed%5-2)*1.25;

    const dedicatedBuilder=H.ScenicDistricts.builders[meta.themeId];
    if (dedicatedBuilder) {
      const range=(x,z,rx,rz)=>({x:wx+x,z:wz+z,rx,rz});
      const reserve=(x,z,rx,rz,block=3)=>{
        for(let j=toGz(wz+z-rz);j<=toGz(wz+z+rz);j++) for(let i=toGx(wx+x-rx);i<=toGx(wx+x+rx);i++) {
          if(!inGrid(i,j))continue;
          const k=idxOf(i,j);
          if(localSurf[k]!==4 && occupied[k]<2)occupied[k]=Math.max(block,occupied[k]);
        }
      };
      dedicatedBuilder({
        wx,wz,y:surfY,meta,season,features:themeFeatures,buildings:placedBuildings,
        waterEdge:waterEdgeZ,
        paint:terrain, effects:attractions, reserve,
        bridge:deck=>islPaths.push(bridgeWaypoints(deck)),
        deck:(x,z,rx,rz,y)=>walkDecks.push({...range(x,z,rx,rz),y}),
        deckBlock:(x,z,rx,rz)=>walkDeckBlocks.push(range(x,z,rx,rz)),
        stairs:(x,z1,z2,w)=>scenicStairs.push(range(x,(z1+z2)/2,w,(z2-z1)/2)),
        frame:(x,y,z,yaw)=>A.makeFrame(wx+x,y,wz+z,yaw),
        height:(x,z)=>sampleH(wx+x,wz+z),
        build:(x,z,rx,rz,yaw,fn,y,spec)=>tryPlaceBuilding(wx+x,wz+z,rx,rz,yaw,fn,season,
          {...spec,seed:(seed+Math.round(x*131+z*37))>>>0,tier:meta.tier},y,false,true),
        attraction:(kind,x,z,y,options)=>attractions.push({kind,x:wx+x,z:wz+z,y,seed,tier:meta.tier,...options}),
        actor:(x,y,z,yaw,role,index)=>attractions.push({kind:'scenicActor',x,y,z,yaw,role,index,
          seed:(seed+Math.round(z*13+x*91))>>>0,tier:meta.tier}),
        tree:(x,z,kind,scale,y)=>{
          if(y<4.9||!isAreaFree(wx+x,wz+z,0.57,0.60,0,true))return;
          const tx=wx+x,tz=wz+z,key=(seed+Math.round(x*17+z*41))>>>0;
          if(kind==='willow')H.ScenicDistricts.buildWillow(tx,y,tz,scale,key);
          else if(kind==='bamboo')A.buildBambooClusterModule(tx,y,tz,0.14,scale);
          else A.buildDetailedTree(tx,y,tz,(key%31)*0.2,kind==='aomomiji'?'green':kind,season,
            scale,key,'platform',kind!=='aomomiji');
          islandTrees.push({x:tx,z:tz,r:2.9*scale});
          reserve(x,z,0.64,0.64);
        },
      });
    } else if (meta.themeId==='festival_night') {
      // An open fan-shaped festival ground, with a stage at its focus.
      terrain((x,z)=>z>-30&&z<29&&Math.abs(x)<10+(z+30)*0.52,surfY,3);
      terrain((x,z)=>z<-18&&z>-40&&Math.abs(x)<15,surfY+2.5);
      road(-4,-18,4,-13,surfY);
      road(-2.65,-22.5,2.65,-19.15,surfY+2.5);
      stair(0,-19,-13,surfY+2.5);
      mainLandmark=landmark(0,-29,5.6,A.buildKabukiTheater,surfY+2.5);
      for(const side of [-1,1]) {
        street(side*28,-7,surfY,0,1,5,-side*Math.PI/2);
        for(let j=0;j<9;j++) {
          const z=-15+j*5,x=side*(9+(z+30)*0.30);
          if(meta.tier===1&&j%3!==0)continue;
          A.buildMarketStall(wx+x,surfY-1,wz+z,['dango','lantern','sweets'][j%3],-side*Math.PI/2,season);
          reserveFeature(wx+x,wz+z,1.5,1.65);
        }
      }
      if(meta.tier>=3) A.Scene.fireworkCenters.push({x:wx,z:wz+4});
    } else if(meta.themeId==='furin_indigo') {
      // A climbing kiln and its firing yards; the workshops follow the slope.
      for(let i=0;i<4;i++) {
        const scale=surfY+2.0+i*2.05;
        terrain((x,z)=>z<-15-i*5&&z>-37&&x>3+i*4&&x<39,scale);
        const x=15+i*5,z=-20-i*4.5,y=sampleH(wx+x,wz+z);
        for(let row=0;row<3;row++) for(let brick=-2;brick<=2;brick++) {
          A.addBox(wx+x+brick*0.46,y+0.25+row*0.46,wz+z,0.44,0.44,2.33-row*0.32,['#b46c4e','#996049','#cb8b5c'][(brick+row+6)%3]);
        }
        A.addBox(wx+x,y+0.45,wz+z+1.19,0.76,0.64,0.12,'#493339');
        A.addBox(wx+x+0.52,y+1.49,wz+z-0.48,0.48,1.10,0.49,'#865349');
        reserveFeature(wx+x,wz+z,1.45,1.65);
        if(i<1+Math.min(3,meta.tier-3)) attraction('kiln',x,z+1.29,y+0.29);
      }
      road(-31,3,22,10,surfY);
      road(-18,-22,-12,28,surfY);
      street(-24,-23,surfY,0,1,8,Math.PI/2);
      street(-6,17,surfY,1,0,5,Math.PI);
      mainLandmark=landmark(-2,-15,5.5,A.buildPotteryAtelier);
      for(const [x,z] of [[-4,23],[28,14],[-34,11],[-6,-31],[33,-29],[34,27]]) lot(x,z,0);
    } else if(meta.themeId==='retro_station') {
      // A sunken rail corridor runs from the clock tower to the station forecourt.
      const trackZ=-9+phaseShift,y=surfY-0.65;
      terrain((x,z)=>x>-41&&x<35&&Math.abs(z-trackZ)<3.7,y,2);
      for(let x=-34.5;x<35;x+=1.35) A.addBox(wx+x,y+0.085,wz+trackZ,0.53,0.15,2.66,'#684936');
      for(const side of [-1,1]) for(let x=-31;x<=31;x+=6.2)
        A.addBox(wx+x,y+0.20,wz+trackZ+side*0.78,6.17,0.12,0.12,'#5c6570');
      road(-33,trackZ+4,33,trackZ+10,surfY);
      road(-33,trackZ-10,33,trackZ-4,surfY);
      road(11,trackZ+10,18,33,surfY);
      const deck=A.buildStoneBridge(wx-38,wz+trackZ-5,wx-38,wz+trackZ+5,surfY+0.06,1.02,3.5,season);
      islPaths.push(bridgeWaypoints(deck));
      const stationZ=wz+trackZ+20;
      tryPlaceBuilding(wx+25,stationZ,5.3,5.3,Math.PI,A.buildRetroStation,season,
        A.createBuildingSpec(seed+334,{name:'切り通し通りの木造駅舎'}),surfY,true);
      road(20,trackZ+11,30,trackZ+13,surfY);
      street(-31,trackZ+16,surfY,1,0,5,Math.PI);
      street(-31,trackZ-15,surfY,1,0,9,0);
      for(const [x,z] of [[31,17],[-26,25],[-7,30],[14,36],[25,21],[35,-32]])lot(x,z,0);
      attraction('tram',0,trackZ,y+0.25,{length:59});
    } else if(meta.themeId==='wisteria_zen') {
      // Two joined oval pools and a winding path, with no central castle mound.
      lake(-8,-10,15,12);lake(10,5,13.5,11);lake(0,-2,8.7,6.3);
      terrain((x,z)=>Math.abs(Math.hypot(x/36,z/28)-1)<0.09,surfY,3);
      road(-34,12,-20,18,surfY);road(19,-20,35,-14,surfY);
      const deck=A.buildStoneBridge(wx-5,wz+7,wx+25,wz+7,surfY+0.065,1.33,2.65,season);
      islPaths.push(bridgeWaypoints(deck));
      mainLandmark=landmark(28,-32,5.2,A.buildSukiyaTeahouse);
      for(const z of [-14,-6,2,10,18]) {
        A.buildWisteriaArborModule(wx-25.5,surfY,wz+z,0,season);
        reserveFeature(wx-25.5,wz+z,2.25,2.2);themeFeatures.wisteriaBays++;
      }
      street(-34,-25,surfY,1,0,6,0);
      for(const [x,z] of [[-33,25],[24,24],[31,10],[-14,27],[28,-29]])lot(x,z,0);
      if(meta.tier>=3) {
        A.Scene.koiPonds.push({x:wx-8,z:wz-10,y:4.85,rx:13,rz:10,seed});
        A.Scene.koiPonds.push({x:wx+10,z:wz+5,y:4.85,rx:11,rz:9,seed:seed+3});
      }
    } else if(meta.themeId==='inari_bamboo') {
      // The terraces climb to the shrine along a changing alignment of gates.
      for(let i=0;i<4;i++) {
        const h=surfY+2.6*(i+1),north=i===3?-46:-38+i*2,south=13-i*13;
        terrain((x,z)=>z>=north&&z<=south&&Math.abs(x-(i%2?7:-4))<32-i*3,h);
        road(-20,south-4,22,south-1,h);
        const x=i%2===0?-12:14,z=south+0.3;
        A.buildStoneStairs(wx+x,h,wz+z-0.6,wx+x,h-2.6,wz+z+5.0,3.1,false,season);
        for(const dz of [-3,-0.7])A.buildToriiGate(wx+x,h-0.72,wz+south+dz,0.89,0,season);
        for(const sign of [-1,1]) attraction('willowisp',x+sign*4,south-3,h+1.1);
      }
      mainLandmark=landmark(-6,-37,5.7,A.buildShrine,surfY+10.4);
      street(-17,23,surfY,1,0,5,Math.PI);
      for(const [x,z] of [[-29,25],[-22,34],[7,29],[34,21],[35,32],[-36,31]])lot(x,z,0);
    } else if(meta.themeId==='tea_terrace') {
      // Cultivated contours occupy the slopes; the narrow irrigation cut has one crossing.
      terrain((x,z)=>Math.hypot((x+16)/24,(z+13)/25)<1,surfY+2.0);
      terrain((x,z)=>Math.hypot((x-16)/22,(z+14)/26)<1,surfY+2.3);
      for(const side of [-1,1]) {
        makeTeaContour(side,surfY+2.0);
        makeTeaContour(side,surfY+2.7,true);
      }
      const lip=waterEdgeZ(-18), center=z=>-1.2+Math.sin(z*0.059)*0.87;
      const waterAt=z=>z<lip?6.29:4.86;
      road(-34,22,32,27,surfY);
      terrain((x,z)=>z>-43&&z<48&&Math.abs(x-center(z))<(z>lip&&z<lip+6?3.0:z<-33?3.1:1.96),
        (_,z)=>waterAt(z)-1.24,4,(_,z)=>waterAt(z));
      terrain((x,z)=>Math.hypot((x+0.55)/4.2,(z-14)/7.67)<1,3.40,4,4.86);
      A.Scene.skyWaterfalls.push({x:wx+center(lip),z:wz+lip+0.04,topY:6.29,bottomY:4.86,width:3.05});
      const out=A.buildStoneBridge(wx-4.4,wz+24,wx+2.9,wz+24,surfY+0.055,0.48,2.95,season);
      islPaths.push(bridgeWaypoints(out));
      const deck=A.buildStoneBridge(wx-6,wz+19,wx+6,wz+19,surfY+0.055,0.79,2.85,season);
      islPaths.push(bridgeWaypoints(deck));
      mainLandmark=landmark(-10,12,5.4,A.buildWatermillMillhouse);
      street(-31,31,surfY,1,0,8,Math.PI);
      for(const [x,z] of [[14,14],[26,17],[-27,15],[-37,1],[34,30],[19,38]])lot(x,z,0);

    } else if(meta.themeId==='snow_gassho') {
      // Snow-drifts rise along the outside of the village around an open meltwater pool.
      terrain((x,z)=>z<-9&&z>-38&&Math.hypot((x+2)/41,(z+26)/15)<1,surfY+2.3);
      terrain((x,z)=>z<-20&&Math.hypot((x+18)/19,(z+30)/12)<1,surfY+4.5);
      lake(-11,9,11,7.5,4.78);
      road(5,-14,12,32,surfY);road(-27,22,29,28,surfY);
      mainLandmark=landmark(21,3,5.7,A.buildThreeTierOnsenRyokan);
            for(const [x,z] of [[-32,-12],[-26,28],[26,-15]].slice(0,meta.tier===1?1:3)) {
        if(!isAreaFree(wx+x,wz+z,5.45,5.45,0))continue;
        const h=sampleH(wx+x,wz+z);
        if(tryPlaceBuilding(wx+x,wz+z,5.45,5.45,0,A.buildGasshoHouse,season,
          A.createBuildingSpec(seed+Math.round(x*113+z),{archetype:'gassho'}),h,false)) {
          themeFeatures.gassho=(themeFeatures.gassho||0)+1;
        }
      }
      for(const [x,z] of [[-34,18],[-13,34],[18,24],[33,16],[18,-15]])lot(x,z,0);
      street(15,29,surfY,1,0,4,Math.PI);
      for(const [x,z] of [[-25,5],[-29,10],[-21,15],[-11,19],[24,14],[30,12],[27,-1]].slice(0,meta.tier+2)){
        if(!isAreaFree(wx+x,wz+z,2.35,2.35,0))continue;
        A.buildSnowKamakuraModule(wx+x,sampleH(wx+x,wz+z),wz+z,0);
        reserveFeature(wx+x,wz+z,2.35,2.35);themeFeatures.kamakura++;
      }
      if (isAreaFree(wx+27,wz-11,6,5,0)) {
        bathSpots.push(...A.buildRockBath(wx+27,surfY,wz-11,4.9,3.3,season,0));
        reserveFeature(wx+27,wz-11,5.4,3.8);themeFeatures.baths++;
      }
      attraction('steam',27,-11,surfY+0.1,{width:3.5});
    } else if (pattern === 'A') {
      // === パターンA：運河と両岸の商店街レイアウト ===
      const northH = baseH + 3.0;
      setRect(wx - 28, wz - 42, wx + 28, wz - 25, northH, 2, 0, 0);
      setRect(wx - 24, wz - 28, wx + 24, wz - 25, northH, 3, 0, 1);
      // 中央運河（幅8マス: wx-5.5 .. wx+5.5, wz-22 .. wz+44）
      setRect(wx - 5.5, wz - 22, wx + 5.5, wz + (frontages[2].shared?44:53), 3.6, 4, 4.85, 1);
      // 運河両岸の石畳メイン通り（幅4マス: wx-11.5..wx-6, wx+6..wx+11.5）
      setRect(wx - 11.5, wz - 24, wx - 6, wz + 32, surfY, 3, 0, 1);
      setRect(wx + 6, wz - 24, wx + 11.5, wz + 32, surfY, 3, 0, 1);
      setRect(wx - 28, wz - 24, wx + 28, wz - 20, surfY, 3, 0, 1);
      // 高台へ登る左右の石段
      A.buildStoneStairs(wx - 9, northH, wz - 25, wx - 9, surfY, wz - 20, 2.4, false, season);
      A.buildStoneStairs(wx + 9, northH, wz - 25, wx + 9, surfY, wz - 20, 2.4, false, season);
      for (let z = wz - 20; z <= wz + 28; z += 3) {
        A.addBox(wx - 5.8, 5.45, z, 0.5, 0.4, 2.8, '#e6e2d8');
        A.addBox(wx + 5.8, 5.45, z, 0.5, 0.4, 2.8, '#e6e2d8');
      }
      for (const bz of [wz - 10, wz + 12]) {
        const deck = A.buildVermilionBridge(wx - 6.2, bz, wx + 6.2, bz, surfY + 0.08, 1.45, 3.2);
        islPaths.push([[wx - 9, wy, bz], ...bridgeWaypoints(deck), [wx + 9, wy, bz]]);
      }
      for (const lz of [wz - 16, wz - 4, wz + 6, wz + 18]) {
        A.buildStoneLantern(wx - 7.0, surfY - 1, lz, season, true, true);
        A.buildStoneLantern(wx + 7.0, surfY - 1, lz, season, true, true);
      }
      for (const bz of [wz - 14, wz + 2, wz + 16]) {
        addRedBench(wx - 8.2, bz, Math.PI * 0.5);
        addRedBench(wx + 8.2, bz, -Math.PI * 0.5);
      }
      pavedRow(wx-16,wz-16,0,1,7,Math.PI/2,surfY);
      pavedRow(wx+16,wz-16,0,1,7,-Math.PI/2,surfY);
      pavedRow(wx-25,wz-15,0,1,5,-Math.PI/2,surfY);
      pavedRow(wx+25,wz-15,0,1,5,Math.PI/2,surfY);
      const lm = theme.landmark || 'pagoda';
      const lmFn = lm === 'yagura' ? A.buildKabukiTheater
        : (lm === 'watchtower' ? A.buildFireWatchtower
          : (x, y, z, yw, sn, sp) => A.buildPagoda(x, y, z, yw, sn, 5, sp));
      mainLandmark = [wx, wz - 36.2, 5.0, 5.0, 0, lmFn, northH];

      islPaths.push(
        [[wx - 9, wy, wz - 21], [wx - 9, wy, wz], [wx - 9, wy, wz + 28]],
        [[wx + 9, wy, wz + 28], [wx + 9, wy, wz], [wx + 9, wy, wz - 21]],
        [[wx - 18, wy, wz - 22], [wx, wy, wz - 22], [wx + 18, wy, wz - 22]]
      );
      attraction('boat',0,9,4.85,{length:47});
    } else if (pattern === 'B') {
      // === パターンB：段々テラスと渓谷の滝レイアウト（y=5.72 → 8.72 → 11.72） ===
      const h1 = surfY, h2 = baseH + 3.72, h3 = baseH + 6.72;
      setRect(wx - 36, wz - 36, wx + 36, wz + 12, h2, 2, 0, 0);
      setRect(wx - 30, wz - 38, wx + 30, wz - 12, h3, 2, 0, 0);
      const fall1=waterEdgeZ(-12),fall2=waterEdgeZ(12);
      setRect(wx - 28, wz + 16, wx + 28, wz + 20, h1, 3, 0, 1);
      setRect(wx - 26, wz + 1, wx + 26, wz + 5, h2, 3, 0, 1);
      setRect(wx - 14, wz - 20, wx + 14, wz - 16, h3, 3, 0, 1);
      const waterAt=z=>z<fall1?h3-0.4:z<fall2?h2-0.4:h1-0.4;
      terrain((x,z)=>z>-39&&z<48&&Math.abs(x-(z>fall2?-0.5:0.45))<
        (Math.abs(z-fall1)<5||Math.abs(z-fall2)<5||z<-28?4.12:3.0),(_,z)=>waterAt(z)-1.28,4,(_,z)=>waterAt(z));
      A.Scene.skyWaterfalls.push(
        {x:wx+0.45,z:wz+fall1+0.04,topY:h3-0.4,bottomY:h2-0.4,width:6.54},
        {x:wx-0.04,z:wz+fall2+0.04,topY:h2-0.4,bottomY:h1-0.4,width:6.63});
      const lowBridge = A.buildVermilionBridge(wx - 6.2, wz + 18, wx + 4.5, wz + 18, h1 + 0.055, 1.25, 3.0);
      const midBridge = A.buildStoneBridge(wx - 3.5, wz + 3, wx + 6, wz + 3, h2 + 0.055, 1.15, 3.0, season);
      A.buildStoneStairs(wx - 12, h2, wz + 11, wx - 12, h1, wz + 16, 2.4, false, season);
      A.buildStoneStairs(wx + 12, h2, wz + 11, wx + 12, h1, wz + 16, 2.4, false, season);
      A.buildStoneStairs(wx - 10, h3, wz - 16, wx - 10, h2, wz - 9, 2.4, false, season);
      A.buildStoneStairs(wx + 10, h3, wz - 16, wx + 10, h2, wz - 9, 2.4, false, season);

      lots.push([wx - 14, wz + 26.0, Math.PI, h1], [wx + 14, wz + 26.0, Math.PI, h1]);
      lots.push([wx - 24, wz + 24.0, Math.PI, h1], [wx + 24, wz + 24.0, Math.PI, h1]);
      lots.push([wx - 15, wz - 6.0, 0, h2], [wx + 15, wz - 6.0, 0, h2]);
      lots.push([wx - 25, wz - 6.0, 0, h2], [wx + 25, wz - 6.0, 0, h2]);

      mainLandmark=landmark(-14,-28,5,(x,y,z,yw,sn,sp)=>A.buildPagoda(x,y,z,yw,sn,5,sp),h3);
      for(const side of [-1,1]) street(side*9,25,h1,side,0,3,Math.PI);
      for (const [x,z,rx,rz,y] of [[wx-20,wz-6.0,4.7,3.35,h2],[wx+19,wz-27,4.15,3.1,h3]]) {
        if (!isAreaFree(x,z,rx+0.7,rz+0.9,0,true)) continue;
        reserveFeature(x,z,rx+0.7,rz+0.9);
        bathSpots.push(...A.buildRockBath(x,y,z,rx,rz,season,themeFeatures.baths++));
        A.buildIshigakiWall(A.makeFrame(x,0,z+rz+1.2,0),0,y-1.95,0,rx*2+2,1.73,season,0.62);
      }
      attraction('fireflies',0,24,h1-0.30,{width:3.7,length:18});
      attraction('fireflies',1,-3,h2-0.28,{width:3.4,length:13});
      for (const [lx, lz] of [[wx - 14, wz + 18], [wx + 14, wz + 18], [wx - 14, wz + 3], [wx + 14, wz + 3], [wx - 8, wz - 18], [wx + 8, wz - 18]]) {
        A.buildStoneLantern(lx, sampleH(lx, lz) - 1, lz, season, true, true);
      }
      islPaths.push(
        [[wx - 22, h1 + 0.10, wz + 18], ...bridgeWaypoints(lowBridge), [wx + 22, h1 + 0.10, wz + 18]],
        [[wx - 20, h2 + 0.10, wz + 3], ...bridgeWaypoints(midBridge), [wx + 20, h2 + 0.10, wz + 3]],
        [[wx - 12, h1 + 0.1, wz + 16], [wx - 12, h2 + 0.1, wz + 11], [wx - 12, h2 + 0.1, wz + 3]]
      );
    } else if (pattern === 'C') {
      // === パターンC：U字入り江と舟屋の漁港レイアウト ===
      setRect(wx - 13, wz - 2, wx + 13, wz + (frontages[2].shared?48:53), 2.8, 4, 4.25, 1);
      for (const [px,first,last] of [[wx-7,wz+0.5,wz+15],[wx,wz-2.3,wz+18.6],[wx+7,wz+0.5,wz+15]]) {
        const count=Math.ceil((last-first)/0.62);
        for(let n=0;n<count;n++) {
          const z=lerp(first,last,(n+0.5)/count);
          A.addBox(px,5.23,z,2.74,0.24,(last-first)/count-0.019,n%5===2?'#b78d5e':'#b28456',0,0,0,0,0.96,TILE_FACES);
        }
        for(const x of [px-1.05,px+1.05]) {
          A.addBox(x,5.025,(first+last)/2,0.21,0.19,last-first,'#85623f');
          for(let z=first+0.48;z<last;z+=3.15) {
            A.addBox(x,4.37,z,0.22,1.40,0.21,'#6e5140');
          }
        }
      }
      islPaths.push([[wx, surfY + 0.08, wz - 4.1], [wx,5.405,wz - 2.1], [wx,5.405,wz + 17.7]]);
      A.Scene.fishSpots.push({ x: wx, y: 5.4, z: wz + 18, yaw: 0, label: '入り江の桟橋', occupiedBy: null });
      setRect(wx - 19, wz - 8, wx - 13.5, wz + 30, surfY, 3, 0, 1);
      setRect(wx + 13.5, wz - 8, wx + 19, wz + 30, surfY, 3, 0, 1);
      setRect(wx - 19, wz - 8, wx + 19, wz - 2.5, surfY, 3, 0, 1);
      const capeH = baseH + 5.2;
      setRect(wx + 14, wz - 36, wx + 34, wz - 16, capeH, 2, 0, 0);
      A.buildStoneStairs(wx + 14, capeH, wz - 18, wx + 8, surfY, wz - 12, 2.2, false, season);
      road(15,-19.4,26.8,-17.1,capeH);
      road(6,-12.5,10,-7.0,surfY);
      const capeFn=A.buildLighthouse;
      mainLandmark = [wx + 24, wz - 26, 4.4, 4.4, 0, capeFn, capeH];

      lots.push([wx - 25.0, wz + 4, Math.PI * 0.5, surfY], [wx - 25.0, wz + 15, Math.PI * 0.5, surfY], [wx - 25.0, wz + 25, Math.PI * 0.5, surfY]);
      lots.push([wx + 25.0, wz + 4, -Math.PI * 0.5, surfY], [wx + 25.0, wz + 15, -Math.PI * 0.5, surfY], [wx + 25.0, wz + 25, -Math.PI * 0.5, surfY]);
      lots.push([wx - 9, wz - 15, 0, surfY], [wx + 3, wz - 15, 0, surfY]);

      for (const side of [-1,1]) for (const dz of [3.5,12,20.5,29].slice(0,meta.tier+1)) {
        const x=wx+side*11.2,z=wz+dz;
        A.buildHarborFunaya(x,surfY-0.44,z,-side*Math.PI/2,season,themeFeatures.boathouses++,4.25);
        placedBuildings.push({cx:x,cz:z,halfW:3.06,halfD:3.29,flatH:surfY,kind:'harborFunaya'});
      }
      street(-23,1,surfY,0,1,4,Math.PI/2);
      street(23,1,surfY,0,1,4,-Math.PI/2);
      attraction('fishing',3.6,32,4.25,{length:20});
      if(meta.tier>=4) attraction('fishing',-3.6,34,4.25,{length:18});
      for (const [lx, lz] of [[wx - 15, wz + 2], [wx + 15, wz + 2], [wx - 15, wz + 24], [wx + 15, wz + 24], [wx - 8, wz - 7], [wx + 8, wz - 7]]) {
        A.buildStoneLantern(lx, surfY - 1, lz, season, true, true);
      }
      islPaths.push(
        [[wx - 16, wy, wz + 28], [wx - 16, wy, wz - 5], [wx + 16, wy, wz - 5], [wx + 16, wy, wz + 28]],
        [[wx, wy, wz - 5], [wx, 5.4, wz + 16]]
      );
    } else if (pattern === 'D') {
      // === パターンD：お堀と天守閣の城下町レイアウト ===
      const keepH = baseH + 3.6;
      setRect(wx - 19, wz - 19, wx + 19, wz + 19, 3.6, 4, 4.85, 1);
      setRect(wx - 12, wz - 12, wx + 12, wz + 12, keepH, 2, 0, 0);
      setRect(wx - 24, wz - 24, wx - 19.5, wz + 24, surfY, 3, 0, 1);
      setRect(wx + 19.5, wz - 24, wx + 24, wz + 24, surfY, 3, 0, 1);
      setRect(wx - 24, wz - 24, wx + 24, wz - 19.5, surfY, 3, 0, 1);
      setRect(wx - 24, wz + 19.5, wx + 24, wz + 24, surfY, 3, 0, 1);
      road(-2,6,2,11.8,keepH);
      road(-9.8,0,-6.1,2.3,keepH);
      road(6.4,-1.55,11.7,1.55,keepH);
      const southBridge = A.buildVermilionBridge(wx, wz + 12, wx, wz + 20, keepH + 0.035, 1.6, 3.2, surfY + 0.055);
      const eastBridge = A.buildStoneBridge(wx + 12, wz, wx + 20, wz, keepH + 0.035, 1.3, 3.2, season, surfY + 0.055);

      mainLandmark=landmark(0,-1,5.2,A.buildCastleKeep,keepH);
      if(meta.tier>=2) tryPlaceBuilding(wx-8,wz+8,3.2,3.2,Math.PI,A.buildCornerYaguraTurret,season,
        A.createBuildingSpec(seed+44,{roofCol:meta.roofCol}),keepH,false);
      A.buildMoonViewingDeck(wx-14.7,keepH-1.05,wz+7.8,Math.PI/2,{large:true});
      for (const yaw of [0,Math.PI/2,Math.PI,-Math.PI/2]) {
        const F=A.makeFrame(wx,0,wz,yaw);
        for (const side of [-1,1]) A.buildIshigakiWall(F,side*7.4,4.02,12.24,8.65,4.34,season,0.63);
      }
      attraction('moatBoat',-16,0,4.85,{length:22});
      for (const side of [-1,1]) {
        setRect(wx+side*25,wz-18,wx+side*32,wz+18,surfY,2,0,0);
        pavedRow(wx+side*28.65,wz-15.6,0,1,5,-side*Math.PI/2,surfY);
      }
      pavedRow(wx-19.5,wz+28,1,0,6,Math.PI,surfY);
      for (const lz of [wz - 15, wz - 5, wz + 5, wz + 15]) {
        lots.push([wx - 29.5, lz, Math.PI * 0.5, surfY]);
        lots.push([wx + 29.5, lz, -Math.PI * 0.5, surfY]);
      }
      for (const lx of [wx - 12, wx, wx + 12]) {
        lots.push([lx, wz - 29.5, 0, surfY]);
      }
      lots.push([wx - 12, wz + 29.5, Math.PI, surfY], [wx + 12, wz + 29.5, Math.PI, surfY]);

      for (const [lx, lz] of [[wx - 21, wz - 21], [wx + 21, wz - 21], [wx - 21, wz + 21], [wx + 21, wz + 21], [wx - 4, wz + 21], [wx + 4, wz + 21], [wx + 21, wz - 4], [wx + 21, wz + 4]]) {
        A.buildStoneLantern(lx, surfY - 1, lz, season, true, true);
      }
      islPaths.push(
        [[wx - 22, wy, wz - 22], [wx + 22, wy, wz - 22], [wx + 22, wy, wz + 22], [wx - 22, wy, wz + 22], [wx - 22, wy, wz - 22]],
        [[wx, wy, wz + 22], ...bridgeWaypoints(southBridge, true), [wx, keepH + 0.10, wz + 11]],
        [[wx + 22, wy, wz], ...bridgeWaypoints(eastBridge, true), [wx + 11, keepH + 0.10, wz]]
      );
    } else {
      // The shrine floats above a regular, walkable garden district.
      terrain((x,z)=>Math.hypot((x+2)/10.7,(z+11)/7.2)<1 || (x>1.55&&x<8.25&&z>-12&&z<-3.2),3.40,4,4.81);
      if(meta.tier>=3)terrain((x,z)=>Math.hypot((x+9.7)/2.85,(z+7.15)/3.2)<1 ||
        (z>-7 && z<43 && Math.abs(x-(5.4+Math.sin(z*0.085)*0.95))<1.58),3.0,4,4.81);
      setRect(wx-22,wz+4,wx+23,wz+10,surfY,3,0,1);
      setRect(wx-17,wz-26,wx-12,wz+12,surfY,3,0,1);
      setRect(wx+12,wz-22,wx+17,wz+12,surfY,3,0,1);
      if(meta.tier>=3) {
        terrain((x,z)=>z>=3.2&&z<=10.7&&Math.abs(x-(5.4+Math.sin(z*.085)*.95))<1.58,3,4,4.81);
        const crossing=A.buildStoneBridge(wx+3.2,wz+7.15,wx+9.4,wz+7.15,surfY+0.055,0.54,2.85,season);
        islPaths.push(bridgeWaypoints(crossing));
      }
      const deck=A.buildStoneBridge(wx-11,wz-11,wx+9,wz-11,surfY+0.055,1.17,3.3,season);
      islPaths.push(bridgeWaypoints(deck));
      A.buildToriiGate(wx,surfY-1,wz+8,1.25,0,season);
      mainLandmark=[wx,wz-28,5.0,5.0,0,A.buildShrine,surfY];
      lots.push([wx-20,wz+20,Math.PI,surfY],[wx+19,wz+20,Math.PI,surfY],
        [wx-24,wz-5,Math.PI*0.5,surfY],[wx+24,wz-5,-Math.PI*0.5,surfY]);
      floatingDistrictShrine(meta,season);
    }

    // Connect each shared avenue to an existing local street at a walkable grade.
    const originalStreets=Uint8Array.from(localSurf,s=>Number(s===3));
    for (const f of frontages) {
      if (!f.shared) continue;
      for (let j=0;j<GD;j++) for (let i=0;i<GW;i++) {
        const dx=(i+0.5)*CELL-DISTRICT_HALF,dz=(j+0.5)*CELL-DISTRICT_HALF;
        const d=DISTRICT_HALF-(dx*f.dx+dz*f.dz), t=(f.dx?dz:dx)-f.tangent;
        const n=idxOf(i,j);
        if (d<CANAL_HALF && f.canal) {
          localSurf[n]=4;localH[n]=2.65;localWaterY[n]=4.82;occupied[n]=1;
        } else if (d<2.96 && localSurf[n]!==4) {
          localSurf[n]=2;localH[n]=SHARED_GRADE;occupied[n]=1;
        }
        if (d<(f.canal?CANAL_HALF:0) || d>=20 || Math.abs(t)>4.49) continue;
        localSurf[n]=3;localH[n]=SHARED_GRADE;localWaterY[n]=0;occupied[n]=1;publicRoad[n]=1;
      }
    }
    const passesRoad=n=>n>=0 && n<localSurf.length && occupied[n]<2 && (localSurf[n]===2 || localSurf[n]===3);
    for (const f of frontages) {
      if (!f.shared) continue;
      const [sx,sz]=[wx+f.dx*(DISTRICT_HALF-18)+(f.dz?f.tangent:0),
        wz+f.dz*(DISTRICT_HALF-18)+(f.dx?f.tangent:0)];
      const start=idxOf(toGx(sx),toGz(sz)), parents=new Int16Array(GW*GD).fill(-1);
      const queue=[start];parents[start]=start;
      for (let q=0;q<queue.length;q++) {
        const n=queue[q], i=n%GW,j=Math.floor(n/GW);
        if (originalStreets[n] && !publicRoad[n]) {
          for (let p=n;p!==start;p=parents[p]) {
            const col=p%GW,row=Math.floor(p/GW);
            for (const [di,dj] of ROAD_NEIGHBORS) {
              if (!inGrid(col+di,row+dj)) continue;
              const side=idxOf(col+di,row+dj);
              if (!passesRoad(side) || Math.abs(localH[side]-localH[p])>0.48) continue;
              if (originalStreets[side]) continue;
              localSurf[side]=3;occupied[side]=1;publicRoad[side]=1;
            }
          }
          break;
        }
        for (const [di,dj] of DISTRICT_DIRECTIONS) {
          if (i+di<3 || i+di>=GW-3 || j+dj<3 || j+dj>=GD-3) continue;
          const next=idxOf(i+di,j+dj);
          if (parents[next]>=0 || !passesRoad(next) || Math.abs(localH[next]-localH[n])>0.48) continue;
          parents[next]=n;queue.push(next);
        }
      }
    }

    // 3) PLACE MAIN LANDMARK & ALIGNED BLUEPRINT BUILDINGS (ZERO OVERLAP, ZERO BURIED)
    if (mainLandmark) {
      const [lx, lz, lw, ld, lyaw, lfn, lH] = mainLandmark;
      const lmSpec = A.createBuildingSpec(seed + 777, { stories: meta.tier>=4?3:2, roofCol: meta.roofCol || theme.roof, goldCaps: true });
      const firstWheel=A.Scene.waterwheels.length;
      tryPlaceBuilding(lx, lz, lw, ld, lyaw, lfn, season, lmSpec, lH, false);
      if(meta.themeId==='tea_terrace'&&meta.tier<3) A.Scene.waterwheels.length=firstWheel;
    }
    const facadeLimit = meta.tier===1?3:meta.tier===2?11:meta.tier===3?17:22;
    let streetCount = 0;
    for (const [x,z,yaw,h] of streetLots) {
      if (streetCount>=facadeLimit) break;
      const spec=streetSpec(seed+Math.round(x*11+z*73),meta.themeId);
      spec.stories=meta.tier>=4 && (streetCount%3!==1)?3:2;
      const builder=(bx,by,bz,heading,localSeason,design)=>A.buildStreetMachiya(bx,by+0.72,bz,heading,localSeason,design);
      if (!tryPlaceBuilding(x,z,3.32,3.32,yaw,builder,season,spec,h,false,true)) continue;
      streetCount++;
      const pz=z+0.18, px=x+Math.sin(yaw)*3.58;
      if (streetCount%3===1 && isAreaFree(px,pz,0.5,0.5,0,true)) {
        A.buildPlantingPocket(px,sampleH(px,pz),pz,yaw,streetCount,season);
      }
    }

    const maxBuilds = lots.length;
    const buildCount = Math.min(maxBuilds,meta.tier===1?2:meta.tier===2?5:meta.tier===3?8:lots.length);
    for (let b = 0; b < buildCount; b++) {
      const [bx, bz, byaw, bh] = lots[b];
      const fn = lotBuilders[b % lotBuilders.length];
      const bSpec = A.createBuildingSpec(seed + b * 31, { roofCol: meta.roofCol, stories: meta.tier>=4 && b%3!==1 ? 3 : 2 });
      tryPlaceBuilding(bx, bz, 5.45, 5.45, byaw, fn, season, bSpec, bh, false);
    }

    const development=[];
    if(meta.tier>=2) {
      // Lanes and landmarks are stable. Build outwards from them using a fixed,
      // district-specific sequence of reserved pockets.
      const desired=meta.tier<5?meta.tier*2-2:Math.min(13,meta.tier+3);
      const angle=hash3(meta.gx,seed,meta.gz)*Math.PI*2;
      for(let i=0;i<48&&development.length<desired;i++) {
        const a=angle+(i%16)*Math.PI/8;
        const radius=[34,39,29][Math.floor(i/16)];
        const x=wx+Math.cos(a)*radius,z=wz+Math.sin(a)*radius;
        const h=sampleH(x,z);
        if(!isAreaFree(x,z,3.12,3.12,0.32) || [[-2,-2],[2,-2],[-2,2],[2,2]].some(
          ([u,v])=>Math.abs(sampleH(x+u,z+v)-h)>0.21)) continue;
        const index=development.length, yaw=-Math.atan2(x-wx,z-wz);
        if(index>1 && meta.tier>=5) prosperityCourt(meta,x,h,z,yaw,season,index-2);
        else if(index>1 && meta.tier>=4) {
          A.buildLanternFurinGateModule(x,h-0.13,z,yaw,season);
          A.buildStoneLantern(x+2.1,h-1,z,season,true,true);
        } else if(index===0) {
          A.buildMarketStall(x,h-1,z,['tea','fish','pottery','produce'][(seed>>>4)%4],yaw,season);
        } else {
          for(let v=-1;v<=1;v++){
            A.buildStreetProp(x+v*1.44,h,z,yaw,v===0?4:1,season);
            A.buildPlantingPocket(x+v*1.44,h,z+1.18,yaw,i+v,season);
          }
        }
        reserveFeature(x,z,3.12,3.12);
        development.push([x,z]);
      }
    }
    if(meta.tier>=4) for(const face of frontages) {
      if(!face.shared) continue;
      for(let n=0;n<3;n++) for(const side of [-1,1]) {
        const lateral=face.tangent+side*5.70;
        const x=wx+face.dx*(DISTRICT_HALF-10.2-n*3.2)+face.dz*lateral;
        const z=wz+face.dz*(DISTRICT_HALF-10.2-n*3.2)+face.dx*lateral;
        if(!isAreaFree(x,z,0.78,0.78,0.1))continue;
        const h=sampleH(x,z);
        A.buildStoneLantern(x,h-1,z,season,true,true);
        A.buildPlantingPocket(x+side*0.34,h,z+0.62,0,n,season);
        reserveFeature(x,z,0.73,0.88);
      }
    }

    for(let i=0;i<28;i++) {
      const a=(i+(seed%29)*0.37)*Math.PI/14,r=i%2?32:39;
      const x=wx+Math.sin(a)*r,z=wz+Math.cos(a)*r,h=sampleH(x,z);
      if(!isAreaFree(x,z,1.9,1.9,0.45)||Math.abs(sampleH(x+1.1,z)-h)>0.18||
        Math.abs(sampleH(x,z-1.1)-h)>0.18)continue;
      reserveFeature(x,z,2.1,2.1);
      A.Scene.districtWorks.push({id:meta.id,x,y:h,z,phase:seed%19});
      break;
    }

    // Join entrances, stair feet and bridge landings to the nearest accessible street.
    const walkable=i=>i>=0&&i<localSurf.length&&occupied[i]<2&&(localSurf[i]===2||localSurf[i]===3);
    const authoredRoad=Uint8Array.from(localSurf,s=>s===3);
    const trace=roadNetwork(GW,GD,i=>authoredRoad[i],walkable,i=>localH[i],0.60);
    const cellAt=(x,z)=>inGrid(toGx(x),toGz(z))?idxOf(toGx(x),toGz(z)):-1;
    const coatRoad=i=>{
      const x=i%GW,z=Math.floor(i/GW);
      for(const [dx,dz] of ROAD_NEIGHBORS){
        if(!inGrid(x+dx,z+dz))continue;
        const j=idxOf(x+dx,z+dz);
        if(walkable(j)&&Math.abs(localH[i]-localH[j])<0.32){
          localSurf[j]=3;occupied[j]=1;publicRoad[j]=1;
        }
      }
    };
    let linkedDoors=0;
    for(const b of A.Scene.enterableBuildings.slice(firstDoor)){
      if(doorApproach(b,cellAt,(i,y)=>walkable(i)&&Math.abs(localH[i]-y)<2.4,trace,coatRoad))linkedDoors++;
    }
    themeFeatures.linkedDoors=linkedDoors;
    for(const path of [...islPaths,...A.Scene.walkStairs.slice(firstStair)])for(const t of [path[0],path.at(-1)]){
      if(!t)continue;
      for(const [dx,dz] of ROAD_NEIGHBORS) {
        const i=cellAt(t[0]+dx*CELL,t[2]+dz*CELL);
        if(walkable(i)&&Math.abs(localH[i]-t[1])<1.0){trace(i,coatRoad);coatRoad(i);}
      }
    }

    // 4) FILL EMPTY SPACES WITH HEDGES, WOOD FENCES, LANTERNS & SEASONAL TREES
    for (let gz = 6; gz < GD - 6; gz += 2) {
      for (let gx = 6; gx < GW - 6; gx += 2) {
        const i = idxOf(gx, gz);
        if (localSurf[i] !== 2 || occupied[i] !== 0) continue;
        const cx = ORIGIN_X + (gx + 0.5) * CELL;
        const cz = ORIGIN_Z + (gz + 0.5) * CELL;
        const hasRoadNeighbor = localSurf[idxOf(gx + 1, gz)] === 3 || localSurf[idxOf(gx - 1, gz)] === 3 || localSurf[idxOf(gx, gz + 1)] === 3 || localSurf[idxOf(gx, gz - 1)] === 3;
        if (hasRoadNeighbor && ((gx + gz) % 4 === 0)) {
          addHedgeVoxel(cx, cz);
        }
      }
    }

    if (!dedicatedBuilder && pattern === 'A') {
      placeNatureModule(wx - 24, wz + 28, 0, (x, y, z, yw) => A.buildLanternFurinGateModule(x, y, z, yw));
      placeNatureModule(wx + 24, wz + 28, 0, (x, y, z, yw) => A.buildKoinoboriModule(x, y, z, yw));
      addWoodFence(wx - 16, wz - 30, 8, Math.PI * 0.5);
      addWoodFence(wx + 16, wz - 30, 8, Math.PI * 0.5);
    }

    const tKind = meta.themeId==='moon_castle' ? 'maple' : (theme.tree || 'sakura');
    const tSeason = meta.themeId==='moon_castle' ? 2 : season;
    const target = meta.tier===1?31:meta.tier===2?49:meta.tier===3?65:Math.min(95,81+meta.tier);
    const candidates=[];
    for (let gz=7;gz<GD-7;gz++) for (let gx=7;gx<GW-7;gx++) {
      if (localSurf[idxOf(gx,gz)]!==2 || occupied[idxOf(gx,gz)]) continue;
      const x=ORIGIN_X+(gx+0.5)*CELL, z=ORIGIN_Z+(gz+0.5)*CELL;
      const rim=Math.hypot((x-wx)/radX,(z-wz)/radZ);
      const grove=noise2D(gx*0.105,gz*0.105,seed+512);
      const score=grove+(rim>0.65?0.24:0)+(localH[idxOf(gx,gz)]>surfY+2?0.16:0);
      candidates.push({x,z,gx,gz,score,grove});
    }
    candidates.sort((a,b)=>b.score-a.score);
    for (const {x,z,gx,gz,grove} of candidates) {
      if (islandTrees.length>=target) break;
      const n=hash3(gx,seed,gz);
      const tx=x+(n-0.5)*0.92,tz=z+(hash3(gz,seed+19,gx)-0.5)*0.92;
      const kind=season===3?'pine':n<0.11?'bamboo':meta.themeId==='tea_terrace'&&n>0.65?'pine':tKind;
      const scale=1.02+(grove*0.23)+(n>0.85?0.15:0);
      const planted=tryPlaceTree(tx,tz,kind,tSeason,scale,seed+gx*13+gz*59,islandTrees.length%5!==0);
      if (planted && n>0.40) A.buildPlantingPocket(tx+1.13,sampleH(tx,tz),tz-0.83,n*6.28,Math.floor(n*9),season);
    }
    for (const {x,z,gx,gz} of candidates) {
      if(islandTrees.length>=target) break;
      const n=hash3(gx+13,seed,gz-9);
      const tx=x+0.52,tz=z-0.52;
      const kind=season===3?'pine':n<0.12?'bamboo':tKind;
      if (tryPlaceTree(tx,tz,kind,tSeason,0.92+n*0.11,seed+gx*29+gz*71,true) && n>0.53) {
        A.buildPlantingPocket(tx+0.62,sampleH(tx,tz),tz-0.83,n*6.28,Math.floor(n*9),season);
      }
    }
    let vergeCount=0;
    for (const {x,z,gx,gz} of candidates) {
      if (vergeCount>=Math.min(62,8+meta.tier*9) || occupied[idxOf(gx,gz)] || ((gx+gz)%3!==0)) continue;
      const nearRoad=SHORE_SIDES.some(([dx,dz])=>localSurf[idxOf(gx+dx,gz+dz)]===3);
      if (!nearRoad || placedBuildings.some(b=>Math.abs(x-b.cx)<b.halfW+1.35&&Math.abs(z-b.cz)<b.halfD+1.35)) continue;
      const n=vergeCount++;
      const h=sampleH(x,z);
      if (n%5===2) A.buildStreetProp(x,h,z,n%2===0?0:Math.PI/2,1,season);
      else if (n%7===1) A.buildStreetProp(x,h,z,0,0,season);
      else if (n%8===4) A.buildStreetProp(x,h,z,0,4,season);
      else A.buildPlantingPocket(x,h,z,n*1.81,n,season);
      occupied[idxOf(gx,gz)]=3;
    }
    if (!dedicatedBuilder && pattern==='A' && meta.tier>=2) {
      for (const side of [-1,1]) for (const [xOffset,dz] of [[8.9,30.8],[19.0,-20.1]]) {
        const x=wx+side*xOffset,z=wz+dz;
        if (!isAreaFree(x,z,1.26,1.82,0,true)) continue;
        A.buildMarketStall(x,surfY-1,z,dz>0?'dango':'produce',side>0?-Math.PI/2:Math.PI/2,season);
        reserveFeature(x,z,1.5,1.9);
      }
    }

    let courtCount=0;
    for(let gz=7;gz<GD-7;gz+=3)for(let gx=7;gx<GW-7;gx+=3) {
      if(courtCount>=32)break;
      const i=idxOf(gx,gz),h=localH[i];
      if(localSurf[i]!==2||occupied[i]||publicRoad[i])continue;
      const x=ORIGIN_X+(gx+0.5)*CELL,z=ORIGIN_Z+(gz+0.5)*CELL;
      const n=hash3(gx+77,seed,gz+7);
      if(n<0.39||!isAreaFree(x,z,1.22,1.22,0.28)||
        ROAD_NEIGHBORS.some(([u,v])=>Math.abs(localH[idxOf(gx+u,gz+v)]-h)>0.35))continue;
      if(islandTrees.some(t=>Math.hypot(x-t.x,z-t.z)<t.r+0.85))continue;
      const verge=SHORE_SIDES.some(([u,v])=>localSurf[idxOf(gx+u*2,gz+v*2)]===3);
      if(verge){
        // Small paved garden recesses and benches outside the walking corridor.
        localSurf[i]=3;
        if(courtCount%4===0)A.buildStoneLantern(x,h-1,z,season,true,true);
        else if(courtCount%4===1)A.buildStreetProp(x,h,z,Math.PI/2,1,season);
        else if(courtCount%4===2&&isAreaFree(x,z,1.9,1.4,0.10,true))addWoodFence(x,z,2.3,Math.PI/2);
        else A.buildPlantingPocket(x,h,z,n*6.28,courtCount,season);
      } else if(n>0.76) {
        const type=season===3?'pine':tKind==='willow'?'green':tKind;
        if(!tryPlaceTree(x,z,type,tSeason,0.73+n*0.18,seed+gx*89+gz,true))continue;
      } else {
        addHedgeVoxel(x,z);
        if(n>0.60)A.buildPlantingPocket(x+0.76,h,z-0.32,n*6.28,courtCount,season);
      }
      occupied[i]=3;courtCount++;
    }
    themeFeatures.courts=courtCount;

    // 5) EMIT 72x72 FINE VOXEL TERRAIN COLUMNS (ZERO GIANT PLATES!)
    for (let gz = 0; gz < GD; gz++) {
      for (let gx = 0; gx < GW; gx++) {
        const i = idxOf(gx, gz);
        const s = localSurf[i];
        const h = localH[i];
        if (s === 0) continue;
        const cx = ORIGIN_X + (gx + 0.5) * CELL;
        const cz = ORIGIN_Z + (gz + 0.5) * CELL;

        const edges = SHORE_SIDES.map(([dx, dz]) => inGrid(gx + dx, gz + dz) ? idxOf(gx + dx, gz + dz) : -1);
        const touchesWater = edges.some(n => n >= 0 && localSurf[n] === 4);
        const exposedSides = (top) => {
          let faces = 0;
          for (let k = 0; k < edges.length; k++) {
            const n = edges[k];
            if(n<0 && frontages[k].shared && !frontages[k].canal)continue;
            if (n < 0 || localSurf[n] === 0 || localSurf[n] === 4 || localH[n] + 0.001 < top) {
              faces |= 1 << (k < 2 ? k : k + 2);
            }
          }
          return faces;
        };
        const column = (y0, y1, col, top = false, bottom = false, size = CELL) => {
          const faces = exposedSides(y1) | (top ? 4 : 0) | (bottom ? 8 : 0);
          if (faces) A.addBox(cx, (y0 + y1) / 2, cz, size, y1 - y0, size, col, 0, 0, 0, 0, 0.96, faces);
        };

        if (s === 4) {
          const wy2 = localWaterY[i] || 4.85;
          const bedWave = noise2D(gx * 0.16, gz * 0.16, seed + 137);
          const bed = bedWave < 0.36 ? '#b7b09a' : bedWave < 0.60 ? '#bdb69e' : '#c4bda6';
          column(1.5, Math.max(1.8, h) + 0.5, bed, true);
          const bankSide = edges.findIndex(n => n >= 0 && localSurf[n] > 0 && localSurf[n] !== 4);
          A.Scene.waterTiles.push({ x: cx, z: cz, y: wy2, size: CELL, foam: bankSide >= 0 ? 0.57 : 0,
            pond: meta.themeId === 'wisteria_zen', scenic:!!dedicatedBuilder && Math.abs(cx-wx)<39 && Math.abs(cz-wz)<43 });
          if (bankSide >= 0 && hash3(gx, gz, seed) > 0.70) {
            const [dx, dz] = SHORE_SIDES[bankSide];
            A.Scene.shoreFoam.push({ x: cx + dx * 0.45, y: wy2, z: cz + dz * 0.45,
              dx, dz, size: 0.9, mode: 1, phase: gx * 0.7 + gz * 1.5 });
          }
          continue;
        }

        let minNH = 0;
        if (gx > 0 && gx < GW - 1 && gz > 0 && gz < GD - 1) {
          minNH = Math.min(localH[idxOf(gx - 1, gz)], localH[idxOf(gx + 1, gz)], localH[idxOf(gx, gz - 1)], localH[idxOf(gx, gz + 1)]);
        }
        const baseBottom = 2.2;
        const wallTop = h - 0.65;
        if (wallTop > baseBottom + 0.15) {
          const isIshigaki = (s === 3 || h > surfY + 0.6 || pattern === 'A' || pattern === 'D');
          if (isIshigaki) {
            const courses = Math.max(1, Math.min(5, Math.ceil((wallTop - baseBottom) / 1.8)));
            const ch = (wallTop - baseBottom) / courses;
            for (let c = 0; c < courses; c++) {
              const stoneC = ((gx + gz + c) % 3 === 0) ? cliffHex : (((gx + gz + c) % 3 === 1) ? stoneHex : '#94928a');
              column(baseBottom + c * ch, baseBottom + (c + 1) * ch, stoneC);
            }
          } else {
            column(baseBottom, wallTop, cliffHex);
          }
        }

        const cliff = edges.findIndex(n => n >= 0 && localSurf[n] > 0 && localSurf[n] !== 4 && h - localH[n] >= 1.8);
        if (cliff >= 0 && (gx + gz * 2) % 3 === 0) {
          const [dx, dz] = SHORE_SIDES[cliff];
          const neighborH = localH[edges[cliff]];
          const bottom = Math.max(neighborH + 0.04, h - 2.4);
          const F = A.makeFrame(cx + dx * 0.77, 0, cz + dz * 0.77, Math.atan2(dx, dz));
          A.buildIshigakiWall(F, 0, bottom, 0, CELL - 0.075, h - bottom - 0.15, season, 0.24);
        }
        if(s===3&&occupied[i]<2)for(let j=0;j<4;j++){
          const n=edges[j],[dx,dz]=SHORE_SIDES[j];
          if(n<0||localSurf[n]!==2||occupied[n]>=2||Math.abs(h-localH[n])>0.18)continue;
          A.addBox(cx+dx*(CELL/2-0.086),h+0.061,cz+dz*(CELL/2-0.086),dx?0.164:CELL-0.19,
            0.104,dz?0.164:CELL-0.19,pavementTone(cx+dx*0.81,cz+dz*0.81),0,0,0,0,0.94,55);
        }
        if (s === 1) {
          const tint=noise2D(gx*0.14,gz*0.14,seed+271);
          const sCol=sandTones[Math.min(3,Math.floor(tint*4))];
          column(h - 0.70, h, sCol, true);
          const coast = edges.findIndex(n => n < 0 || localSurf[n] === 0);
          if (coast >= 0 && hash3(gx, gz, seed) > 0.54) {
            const [dx, dz] = SHORE_SIDES[coast];
            A.Scene.shoreFoam.push({ x: cx + dx * 1.01, y: E.SEA_Y, z: cz + dz * 1.01,
              dx: -dx, dz: -dz, size: 1, mode: 0, phase: gx * 1.1 + gz * 1.7 });
          }
        } else if (s === 3) {
          const tint=noise2D(gx*0.17,gz*0.17,seed+473);
          const pCol=roadTones[Math.min(3,Math.floor(tint*4))];
          column(h-0.65,h,roadBed,true);
          const tileCol=touchesWater?roadEdge:pCol;
          const split = (gx * 3 + gz) % 4 === 0;
          if (split) {
            for (const side of [-1, 1]) A.addBox(cx + side * CELL * 0.25, h + 0.025, cz,
              CELL * 0.478, 0.064, CELL * 0.96, side < 0 ? tileCol : roadTones[2], 0, 0, 0, 0, 0.96, TILE_FACES);
          } else {
            A.addBox(cx, h + 0.025, cz, CELL * 0.96, 0.064, CELL * 0.953, tileCol, 0, 0, 0, 0, 0.96, TILE_FACES);
          }
          if (touchesWater && hash3(gx, seed, gz) > 0.81) {
            const k = edges.findIndex(n => n >= 0 && localSurf[n] === 4);
            const [dx, dz] = SHORE_SIDES[k];
            A.addBox(cx + dx * 0.67, h - 0.28, cz + dz * 0.67, 0.32 + Math.abs(dz) * 0.36, 0.14,
              0.32 + Math.abs(dx) * 0.36, '#708957');
          }
        } else if (s === 5) {
          column(h - 0.70, h, grassHex, true);

        } else {
          const cover = 0.77*noise2D(gx*0.115,gz*0.115,seed+57)+0.23*noise2D(gx*0.24,gz*0.24,seed+31);
          const gCol=grassTones[Math.min(4,Math.floor(cover*5))];
          column(h - 0.70, h, gCol, true);
        }
      }
    }

    if (meta.themeId === 'tea_terrace') {
      const seen = [];
      for (let gz = 8; gz < GD - 8; gz++) for (let gx = 8; gx < GW - 8; gx++) {
        if (seen.length >= 10) break;
        const i = idxOf(gx,gz);
        if (localSurf[i] !== 5) continue;
        for (const [dx,dz] of SHORE_SIDES) {
          const n = idxOf(gx+dx,gz+dz);
          if (localSurf[n] !== 2 && localSurf[n] !== 3 || occupied[n] >= 2 ||
            Math.abs(localH[n] - localH[i]) > 1.05) continue;
          const x=ORIGIN_X+(gx+dx+0.5)*CELL,z=ORIGIN_Z+(gz+dz+0.5)*CELL;
          if (seen.some(p=>Math.hypot(p.x-x,p.z-z)<4.7)) continue;
          const spot = {x,y:localH[n]+0.052,z,yaw:Math.atan2(-dx,-dz),label:'段々茶畑',occupiedBy:null};
          A.Scene.harvestSpots.push(spot);
          seen.push(spot);
          break;
        }
      }
    }

    A.Scene.shoreIslands.push({x:wx,z:wz,rx:DISTRICT_HALF,rz:DISTRICT_HALF});

    A.Scene.archipelagoIslands.push({
      id: meta.id,
      wx, wz,
      rad: radX,
      themeId: meta.themeId,
      islandLevel: lv, tier:meta.tier, identity:meta.identity,
      paths: islPaths, walkDecks, walkDeckBlocks, scenicStairs,
      stairs: A.Scene.walkStairs.slice(firstStair),
      name: meta.name, season,
      navTerrain: {x:ORIGIN_X,z:ORIGIN_Z,width:GW,depth:GD,cell:CELL,heights:localH,surface:localSurf,occupied},
      bathSpots, development,
      placedBuildings, treeCount:islandTrees.length, streetCount, themeFeatures,
    });
  }

  function connectDistrictFrontage(meta,f,detailed) {
    const from=meta.id,to=f.peer;
    const x=meta.wx+f.dx*DISTRICT_HALF+(f.dz?f.tangent:0);
    const z=meta.wz+f.dz*DISTRICT_HALF+(f.dx?f.tangent:0);
    const end=(d,y=SHARED_GRADE+0.05)=>[x+f.dx*d,y,z+f.dz*d];
    let points=[end(-10),end(-0.1),end(0.1),end(10)];
    if(f.canal) {
      const p=end(-5.35),q=end(5.35);
      const red=hash3(Math.min(from,to),492,Math.max(from,to))<0.66;
      const deckY=SHARED_GRADE+0.072,archH=red?1.42:1.05,width=red?4.6:4.4;
      const deck=detailed.has(from)&&detailed.has(to)
        ?(red?A.buildVermilionBridge(p[0],p[2],q[0],q[2],deckY,archH,width)
             :A.buildStoneBridge(p[0],p[2],q[0],q[2],deckY,archH,width,meta.effectiveSeason))
        :{x1:p[0],z1:p[2],x2:q[0],z2:q[2],deckY,endDeckY:deckY,archH,width};
      if (!detailed.has(from) || !detailed.has(to)) {
        const yaw=Math.atan2(f.dx,f.dz);
        for (let step=0;step<10;step++) {
          const u=(step+0.5)/10,d=-5.35+u*10.7;
          const [bx,by,bz]=end(d,A.bridgeDeckHeight(deck,u));
          const pitch=A.bridgePitch(deck,u,10.7);
          A.addBridgeDeck(bx,by,bz,width,0.28,1.078/Math.cos(pitch),red?'#bf8b5c':'#c7bcaa',yaw,pitch);
          for (const side of [-1,1]) A.addBox(bx+side*f.dz*(width/2),by+0.43,bz-side*f.dx*(width/2),
            0.23,0.38,1.078/Math.cos(pitch),red?'#b7352b':'#a29786',0,yaw,pitch);
        }
      }
      points=[end(-10),...bridgeWaypoints(deck),end(10)];
    }
    // Do not redraw the terrain. The paving rests just above the two prepared roadbeds.
    for(const outward of [-1,1]) {
      const id=outward===1?to:from;
      if (detailed.has(id)) continue;
      const border=f.canal?5.9:0.48;
      for(let d=border+0.72;d<11.5;d+=1.5)for(let t=-1;t<=1;t++) {
        const [px, ,pz]=end(d*outward);
        const bx=px+f.dz*t*2.32,bz=pz+f.dx*t*2.32;
        A.addBox(bx,SHARED_GRADE+0.065,bz,f.dx?1.475:2.29,0.027,f.dx?2.29:1.475,
          pavementTone(bx,bz),0,0,0,0,0.96,4);
      }
    }
    A.Scene.districtLinks.push({fromId:from,toId:to,kind:f.canal?'canal':'avenue',pts:points});
  }

  function districtDetailDistance(meta,x,z) {
    const dx=Math.abs(x-meta.wx),dz=Math.abs(z-meta.wz);
    if(meta.id===0) return Math.hypot(Math.max(0,dx-119),Math.max(0,dz-119));
    return Math.hypot(dx,dz);
  }

  function nearbyDistricts(level,x,z,radius) {
    const count=getUnlockedIslandsCount(level);
    const cx=Math.round((x-CX)/DISTRICT_SIZE),cz=Math.round((z-CZ)/DISTRICT_SIZE);
    const found=[];
    for(let gz=cz-radius;gz<=cz+radius;gz++)for(let gx=cx-radius;gx<=cx+radius;gx++){
      const id=cellDistrict(gx,gz);
      if(!id||id>=count)continue;
      found.push({id, distance:Math.hypot(CX+gx*DISTRICT_SIZE-x,CZ+gz*DISTRICT_SIZE-z)});
    }
    return found.sort((a,b)=>a.distance-b.distance||a.id-b.id);
  }

  function getDistrictDetailIds(level,x,z,retained=[]) {
    const near=nearbyDistricts(level,x,z,2);
    near.sort((a,b)=>(a.distance-(retained.includes(a.id)?25:0))-
      (b.distance-(retained.includes(b.id)?25:0))||a.id-b.id);
    return [0,...near.slice(0,4).map(d=>d.id)];
  }

  function chunkPlan(evo,world,x,z,retained) {
    const {level,seed}=evo, count=getUnlockedIslandsCount(level),season=world.season;
    const detailIds=getDistrictDetailIds(level,x,z,retained);
    const visibleIds=nearbyDistricts(level,x,z,2).slice(0,16).map(d=>d.id);
    for(const id of detailIds)if(id&&!visibleIds.includes(id))visibleIds.push(id);
    const visible=new Set([0,...visibleIds]);
    const fronts=capitalFronts(count);
    const capitalTier=Math.min(12,districtProsperity(level,0).tier);
    const jobs=[{key:'0', stamp:[seed,season,Math.min(level,30),capitalTier,fronts.map(f=>f.id)].join('/'),kind:'capital'}];
    const add=(job)=>jobs.push(job);
    const seamKeys=new Set();
    for(const id of [...visibleIds].sort((a,b)=>Number(detailIds.includes(b))-Number(detailIds.includes(a)))) {
      const [gx,gz]=districtCell(id), detailed=detailIds.includes(id);
      const edges=districtEdges(gx,gz,count);
      const stage=districtProsperity(level,id).tier;
      const edgeKey=edges.map(f=>Number(f.shared)).join('');
      // Age-based dimensions only influence full-detail wooded verges.
      const stamp=detailed?[seed,Math.min(61,stage),edgeKey].join('/'):[seed,Math.min(stage,5),edgeKey].join('/');
      add({key:String(id),stamp:(detailed?'D':'O')+stamp,kind:detailed?'district':'outline',id});
      for(let edge=0;edge<edges.length;edge++){
        const f=edges[edge];
        if(!f.shared||!visible.has(f.peer))continue;
        const key='s'+Math.min(id,f.peer)+':'+Math.max(id,f.peer);
        if (seamKeys.has(key))continue;
        const a=detailIds.includes(id),b=detailIds.includes(f.peer);
        seamKeys.add(key);
        add({key,stamp:seed+'/'+(a&&b?'detail':a?id:b?f.peer:'outline'),kind:'seam',id,edge,
          detailed:[...(a?[id]:[]),...(b?[f.peer]:[])]});
      }
    }
    return {jobs,detailIds,visibleIds,count,bounds:getWorldBounds(evo)};
  }

  function buildChunk(job,evo,world) {
    const count=getUnlockedIslandsCount(evo.level);
    const meta=(id)=>getIslandMeta(evo.seed,evo.level,id);
    const capital=job.kind==='capital';
    if(capital)generateMainIsland(evo,world,Math.min(evo.level,30),capitalFronts(count),meta(0));
    else {
      A.clearScene();
      E.resetGrids();
      const m=meta(job.id);
      if (job.kind==='district')generateArchipelagoIslandAt(m,count);
      else if (job.kind==='outline') renderDistrictOutline(m,count,300);
      else connectDistrictFrontage(m,districtEdges(m.gx,m.gz,count)[job.edge],new Set(job.detailed));
    }
    if(capital)H.ArchipelagoAtmosphere.prepare();
    return {base:capital,nav:capital?{...NAV_NODES}:null,grid:capital?E.copyWorldGrid():null};
  }

  function generateWorld(evoState,worldState,focusPos=null) {
    const count=getUnlockedIslandsCount(evoState.level);
    const active=clamp(Math.floor(evoState.activeIslandId||0),0,count-1);
    evoState.activeIslandId=active;
    const meta=(id)=>getIslandMeta(evoState.seed,evoState.level,id);
    const activeMeta=meta(active);
    const [x,,z]=focusPos||[activeMeta.wx,0,activeMeta.wz];
    const capital=meta(0);
    const fronts=capitalFronts(count);
    const minGX=Math.floor((x-CX-385)/DISTRICT_SIZE);
    const maxGX=Math.ceil((x-CX+385)/DISTRICT_SIZE);
    const minGZ=Math.floor((z-CZ-385)/DISTRICT_SIZE);
    const maxGZ=Math.ceil((z-CZ+385)/DISTRICT_SIZE);
    const capitalDistance=districtDetailDistance(capital,x,z);
    const districts=[];
    for(let gz=minGZ;gz<=maxGZ;gz++)for(let gx=minGX;gx<=maxGX;gx++) {
      const id=cellDistrict(gx,gz);
      if(!id||id>=count)continue;
      const w=meta(id),distance=districtDetailDistance(w,x,z);
      districts.push({meta:w,distance});
    }
    districts.sort((a,b)=>a.distance-b.distance||a.meta.id-b.meta.id);
    const detailed=new Set(getDistrictDetailIds(evoState.level,x,z));
    const capitalDetailed=FOCUS_MAIN_ISLAND_ONLY ? true : detailed.has(0);
    let result={buildingCount:0};
    if(capitalDetailed)result=generateMainIsland(evoState,worldState,Math.min(evoState.level||1,30),fronts,capital);
    else {
      E.resetGrids();
      A.clearScene();
      for(const key of Object.keys(NAV_NODES))delete NAV_NODES[key];
      renderCapitalOutline(fronts,worldState.season);
    }
    A.Scene.mainDetailed=capitalDetailed;
    A.Scene.city={count,level:evoState.level,bounds:getWorldBounds(evoState),detailIds:[...detailed],
      visibleIds:districts.map(d=>d.meta.id)};
    worldState.activeTheme=active>0?activeMeta:null;

    const visible=new Map(districts.map(d=>[d.meta.id,d]));
    for(const {meta:w,distance} of districts) {
      if(detailed.has(w.id))generateArchipelagoIslandAt(w,count);
      else renderDistrictOutline(w,count,distance);
    }
    for(const {meta:w,distance} of districts) {
      for(const f of districtEdges(w.gx,w.gz,count)) {
        if(!f.shared)continue;
        if(f.peer===0) {
          connectDistrictFrontage(w,f,detailed);
          continue;
        }
        const other=visible.get(f.peer);
        if(w.id>f.peer||!other)continue;
        connectDistrictFrontage(w,f,detailed);
      }
    }
    if(capitalDetailed)H.ArchipelagoAtmosphere.prepare();
    evoState.buildingCount=A.Scene.enterableBuildings.length;
    return result;
  }

  // Curated Scenic Camera Views — new towns & landmarks unlock in 「島めぐり」 as the island grows!
  const SCENIC_VIEWS = [
    { id: 'bay', minLevel: 1, img: 'bay', name: '王都の全景', area: '大運河と三層の城郭', target: [158, 31, 152], yaw: 0.42, pitch: 0.47, dist: 245 },
    { id: 'archipelagoLivingSky', minLevel: 26, img: 'sky', name: '三島の大空をめぐるいきもの', area: '星鯨と龍・自由に舞う鳥と光マンタ', target: [75, 105, 155], yaw: 0, pitch: 0.13, dist: 1050 },
    { id: 'snowFestivalSky', minLevel: 26, img: 'snow', name: '雪島の夜空と光のカーテン', area: '夜はオーロラ・冬花火と天燈', target: [512, 150, 85], yaw: 0, pitch: 0.06, dist: 430 },
    { id: 'kyotoFestivalSky', minLevel: 26, img: 'festival', name: '古都の祝祭と空のいきもの', area: '桜と金の和花火・鳳凰が渡る空', target: [-350, 120, 176], yaw: 0.05, pitch: 0.12, dist: 420 },
    { id: 'market', minLevel: 1, img: 'market', name: '大運河と朱の大太鼓橋', area: '桜並木と両岸の商店街', target: [160, 17, 151], yaw: 0.2, pitch: 0.34, dist: 148 },
    { id: 'castleTown', minLevel: 1, img: 'castleTown', name: '金の鯱が輝く五層大天守', area: '山頂のひだまり城', target: [139, 45, 73], yaw: 0.79, pitch: 0.31, dist: 78 },
    { id: 'bath', minLevel: 1, img: 'bath', name: '大温泉旅館と露天風呂', area: '西の石垣テラス', target: [113, 23, 115], yaw: -0.42, pitch: 0.52, dist: 49 },
    { id: 'funaya', minLevel: 1, img: 'funaya', name: '舟屋が並ぶ王都港', area: '朝市と海上の大鳥居', target: [146, 12, 232], yaw: -0.22, pitch: 0.43, dist: 106 },
    { id: 'rice', minLevel: 1, img: 'rice', name: '黄金の棚田と大水車', area: '東の石垣テラス', target: [223, 20, 116], yaw: 0.75, pitch: 0.5, dist: 47 },
    { id: 'tea', minLevel: 1, img: 'tea', name: '藤棚と錦鯉の庭園', area: '東の数寄屋茶室', target: [202, 20, 115], yaw: 0.08, pitch: 0.59, dist: 42 },
    { id: 'sky', minLevel: 1, img: 'sky', name: '天空浮島の日輪大社', area: '城郭の上に浮かぶ社殿', target: [109, 67, 48], yaw: -0.47, pitch: 0.39, dist: 58 },
    { id: 'sakura', minLevel: 1, img: 'sakura', name: '桜の水辺と町家通り', area: '大運河の西岸', target: [151, 10, 191], yaw: -0.3, pitch: 0.33, dist: 46 },
    { id: 'inari', minLevel: 1, img: 'inari', name: '千本鳥居の大石段', area: '中腹から総本山への参道', target: [184, 28, 104], yaw: 0.12, pitch: 0.39, dist: 54 },
    { id: 'noh', minLevel: 1, img: 'noh', name: '城下の能舞台', area: '滝の中腹の桟敷席', target: [146, 21, 105], yaw: 0.17, pitch: 0.49, dist: 38 },
    { id: 'carp', minLevel: 1, img: 'carp', name: '城郭から流れ落ちる二段の大滝', area: '高地の水源と大運河', target: [160, 20, 120], yaw: 0.07, pitch: 0.4, dist: 80 },
    { id: 'dye', minLevel: 1, img: 'dye', name: '藍染と呉服の商店街', area: '大運河の東岸', target: [181, 10, 173], yaw: -0.7, pitch: 0.42, dist: 34 },
    { id: 'snow', minLevel: 1, img: 'snow', name: '冬の城郭と総本山', area: '山頂の五重塔と大社殿', target: [194, 42, 70], yaw: 0.5, pitch: 0.36, dist: 63 },
    { id: 'zen', minLevel: 1, img: 'zen', name: '庭石と藤棚の小径', area: '錦鯉の池のほとり', target: [204, 21, 114], yaw: -0.32, pitch: 0.58, dist: 38 },
    { id: 'snowCanyon', minLevel: 26, img: 'snow', name: '雪見の温泉渓谷', area: '灯籠流しと黄金の湯屋を見上げる川沿い', target: [490, 20, 213], yaw: 0, pitch: 0.42, dist: 210 },
    { id: 'snowOnsen', minLevel: 26, img: 'snow', name: '雪見の秘湯島', area: '四段石垣と三つの太鼓橋・夕映えの湯屋御殿', target: [512, 18, 194], yaw: 0.10, pitch: 0.58, dist: 420 },
    { id: 'kyotoSakura', minLevel: 26, img: 'sakura', name: '桜と竹林の古都（全体）', area: '水鏡の棚田・桜運河・竹林・清水の舞台と金閣', target: [-352, 24, 168], yaw: 0.06, pitch: 0.49, dist: 515 },
    { id: 'kyotoKiyomizu', minLevel: 26, img: 'sakura', name: '清水の舞台と大鏡池の金閣', area: '満開の桜の海を見下ろす最上段の古都', target: [-350, 44, 62], yaw: 0.08, pitch: 0.44, dist: 245 },
  ];

  H.World = { FOCUS_MAIN_ISLAND_ONLY, generateWorld, chunkPlan, buildChunk, getIslandMeta, getUnlockedIslandsCount, prosperityEvents, districtProsperity, getWorldBounds, districtAt, districtJourney, getDistrictDetailIds, districtCell, cellDistrict, NAV_NODES, SCENIC_VIEWS, TOWN_LOTS };
})();
