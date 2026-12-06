// WebGL2 Voxel Diorama Engine: Clean Matte Shader, Greedy Mesher, Focused 1024px Shadows, Reflective Water & Instanced Citizens
(() => {
  'use strict';

  const H = (window.Hidamari = window.Hidamari || {});
  const { clamp, lerp, mix3, hash3, hexToRgb, m4 } = H.Math;

  const SX = 320, SY = 64, SZ = 320;
  const SEA_Y = 3.65;
  const MAX_CROWD = 900;
  const CROWD_STRIDE = 20;
  const MAX_LIGHTS = 12;
  const SHADOW_SIZE = 1024;

  // Voxel, water & walkability grids
  const voxMat = new Uint8Array(SX * SY * SZ);
  const waterGrid = new Uint8Array(SX * SY * SZ);
  const waterColMap = new Uint8Array(SX * SZ);
  const bridgeGrid = new Uint8Array(SX * SZ);
  const bridgeDirGrid = new Uint8Array(SX * SZ);
  const heightMap = new Int16Array(SX * SZ);
  const colMaxY = new Uint8Array(SX * SZ);
  const walkYMap = new Float32Array(SX * SZ);
  const blockedGrid = new Uint8Array(SX * SZ);
  const buildingColliders = [];
  const colliderBins=new Map();
  function insertCollider(b) {
    buildingColliders.push(b);
    for(let z=Math.floor((b.minZ-1)/12);z<=Math.floor((b.maxZ+1)/12);z++)
      for(let x=Math.floor((b.minX-1)/12);x<=Math.floor((b.maxX+1)/12);x++){
        const key=x+z*65536;
        let bin=colliderBins.get(key);
        if(!bin)colliderBins.set(key,bin=[]);
        bin.push(b);
      }
  }
  function restoreColliders(boxes) {
    buildingColliders.length=0;
    colliderBins.clear();
    for(const b of boxes)insertCollider(b);
  }

  const idx = (x, y, z) => (y * SZ + z) * SX + x;
  const inBounds = (x, y, z) => x >= 0 && x < SX && y >= 0 && y < SY && z >= 0 && z < SZ;

  function setVox(x, y, z, m) {
    x = Math.round(x); y = Math.round(y); z = Math.round(z);
    if (!inBounds(x, y, z)) return;
    voxMat[idx(x, y, z)] = m;
    const ci = z * SX + x;
    if (m !== 0 && y > colMaxY[ci]) colMaxY[ci] = y;
  }
  function getVox(x, y, z) {
    return inBounds(x, y, z) ? voxMat[idx(x, y, z)] : 0;
  }
  function setWater(x, y, z, w) {
    x = Math.round(x); y = Math.round(y); z = Math.round(z);
    if (!inBounds(x, y, z)) return;
    waterGrid[idx(x, y, z)] = w;
    if (w !== 0) waterColMap[z * SX + x] = 1;
  }
  function getWater(x, y, z) {
    return inBounds(x, y, z) ? waterGrid[idx(x, y, z)] : 0;
  }
  function setWalkY(x, z, y, isBridge = false) {
    x = Math.floor(x); z = Math.floor(z);
    if (x >= 0 && x < SX && z >= 0 && z < SZ) {
      const ci = z * SX + x;
      walkYMap[ci] = y;
      blockedGrid[ci] = y > 0 ? 0 : 1;
      if (isBridge && y > 0) bridgeGrid[ci] = 1;
      else if (y <= 0) bridgeGrid[ci] = 0;
    }
  }
  function setBridgeDir(x, z, dir) {
    x = Math.floor(x); z = Math.floor(z);
    if (x >= 0 && x < SX && z >= 0 && z < SZ) bridgeDirGrid[z * SX + x] = dir;
  }
  function addBridgeCollider(minX, maxX, minZ, maxZ, pad = 0.14) {
    insertCollider({ minX: minX - pad, maxX: maxX + pad, minZ: minZ - pad, maxZ: maxZ + pad });
  }
  function getSurfaceY(x, z) {
    x = Math.floor(x); z = Math.floor(z);
    if (x < 0 || x >= SX || z < 0 || z >= SZ) return 0;
    for (let y = colMaxY[z * SX + x]; y >= 0; y--) {
      if (voxMat[idx(x, y, z)] !== 0) return y;
    }
    return 0;
  }

  function clearCollisionMaps() {
    blockedGrid.fill(0);
    restoreColliders([]);
  }

  function addSolidBox(minX, maxX, minZ, maxZ, pad = 0.45) {
    const x0 = minX - pad, x1 = maxX + pad, z0 = minZ - pad, z1 = maxZ + pad;
    insertCollider({ minX: x0, maxX: x1, minZ: z0, maxZ: z1 });
    const ix0 = Math.max(0, Math.floor(x0)), ix1 = Math.min(SX - 1, Math.floor(x1));
    const iz0 = Math.max(0, Math.floor(z0)), iz1 = Math.min(SZ - 1, Math.floor(z1));
    for (let z = iz0; z <= iz1; z++) {
      for (let x = ix0; x <= ix1; x++) {
        blockedGrid[z * SX + x] = 1;
        walkYMap[z * SX + x] = -1;
      }
    }
  }

  function isInsideBuildingCollider(x, z, margin = 0.0) {
    const bins=margin<=1?colliderBins.get(Math.floor(x/12)+Math.floor(z/12)*65536):buildingColliders;
    if(!bins)return false;
    for (const b of bins) {
      if (x >= b.minX - margin && x <= b.maxX + margin && z >= b.minZ - margin && z <= b.maxZ + margin) return true;
    }
    return false;
  }

  // True if (x, z) is open water (sea, bay, river, canal, pond, rill) and NOT a solid bridge/pier deck!
  function isWaterAt(x, z) {
    const ix = Math.floor(x), iz = Math.floor(z);
    if (ix < 0 || ix >= SX || iz < 0 || iz >= SZ) return true;
    const ci = iz * SX + ix;
    if (bridgeGrid[ci]) return false;
    if (waterColMap[ci]) return true;
    if (heightMap[ci] <= 4) return true;
    return false;
  }

  // Strict dry-land verification for trees & ground props (guarantees ZERO trees standing on or overhanging water!)
  function isSolidDryGround(x, z, radius = 1.8) {
    const cx = Math.floor(x), cz = Math.floor(z);
    if (cx < 4 || cx >= SX - 4 || cz < 4 || cz >= SZ - 4) return false;
    const baseH = heightMap[cz * SX + cx];
    if (baseH < 5 || waterColMap[cz * SX + cx] || bridgeGrid[cz * SX + cx]) return false;
    if (isInsideBuildingCollider(x, z, 0.9)) return false;
    const offsets = [
      [radius, 0], [-radius, 0], [0, radius], [0, -radius],
      [radius * 0.72, radius * 0.72], [-radius * 0.72, radius * 0.72],
      [radius * 0.72, -radius * 0.72], [-radius * 0.72, -radius * 0.72],
    ];
    for (let i = 0; i < offsets.length; i++) {
      const sx = Math.floor(x + offsets[i][0]), sz = Math.floor(z + offsets[i][1]);
      if (sx < 2 || sx >= SX - 2 || sz < 2 || sz >= SZ - 2) return false;
      const ci = sz * SX + sx;
      if (heightMap[ci] < 5 || waterColMap[ci] || bridgeGrid[ci]) return false;
      if (Math.abs(heightMap[ci] - baseH) > 2) return false;
    }
    return true;
  }

  // Strict stair-only step guard: ZERO vertical wall/cliff climbing on non-stair ground!
  function canStepBetween(ax, az, bx, bz) {
    const x0 = Math.floor(ax), z0 = Math.floor(az);
    const x1 = Math.floor(bx), z1 = Math.floor(bz);
    if (x0 < 2 || x0 >= SX - 2 || z0 < 2 || z0 >= SZ - 2) return false;
    if (x1 < 2 || x1 >= SX - 2 || z1 < 2 || z1 >= SZ - 2) return false;
    const ia = z0 * SX + x0, ib = z1 * SX + x1;
    const da = bridgeDirGrid[ia], db = bridgeDirGrid[ib];
    if (da !== db) {
      const bdir = da || db;
      if (bdir === 1 && z0 !== z1) return false;
      if (bdir === 2 && x0 !== x1) return false;
    }
    const ya = walkYMap[ia], yb = walkYMap[ib];
    if (ya <= 0 || yb <= 0) return false;
    const dy = Math.abs(yb - ya);
    if (bridgeGrid[ia] || bridgeGrid[ib]) return dy <= 1.38;
    return dy <= 0.35;
  }

  function canWalkAt(x, z) {
    if (x < 4 || x >= SX - 4 || z < 4 || z >= SZ - 4) return false;
    if (isInsideBuildingCollider(x, z, 0.05)) return false;
    const fx = Math.floor(x), fz = Math.floor(z);
    const ci = fz * SX + fx;
    const cy = walkYMap[ci];
    if (blockedGrid[ci] || cy <= 0 || isWaterAt(x, z)) return false;
    const isStair = bridgeGrid[ci] === 1;
    const m = 0.34;
    const pts = [[x - m, z - m], [x + m, z - m], [x - m, z + m], [x + m, z + m]];
    for (let i = 0; i < 4; i++) {
      const px = pts[i][0], pz = pts[i][1];
      const gx = Math.floor(px), gz = Math.floor(pz);
      if (gx < 2 || gx >= SX - 2 || gz < 2 || gz >= SZ - 2) return false;
      const pci = gz * SX + gx;
      const py = walkYMap[pci];
      if (py <= 0 || blockedGrid[pci] || isWaterAt(px, pz)) return false;
      // Keep walkers back from vertical stone retaining walls & cliffs unless stepping onto/off a stair!
      if (!isStair && !bridgeGrid[pci] && Math.abs(py - cy) > 0.45) return false;
    }
    return true;
  }

  function sampleExactGroundY(x, z, fallbackY = 6.0) {
    const rx = clamp(Math.floor(x), 0, SX - 1), rz = clamp(Math.floor(z), 0, SZ - 1);
    const rci = rz * SX + rx;
    const baseY = walkYMap[rci];
    const onStair = bridgeGrid[rci] === 1;
    if (onStair) {
      for (const deck of H.Arch.Scene.capitalBridges) {
        if (x >= deck.x1 && x <= deck.x2 && Math.abs(z - deck.z1) <= deck.width * 0.5 - 0.20) {
          const u = (x - deck.x1) / (deck.x2 - deck.x1);
          return H.Arch.bridgeDeckHeight(deck, u) + 0.048;
        }
      }
      for (const stair of H.Arch.Scene.capitalStairs) {
        if (z >= stair.to && z <= stair.from && Math.abs(x - stair.x) <= 2.55) {
          const u = (stair.from - z) / (stair.from - stair.to);
          return lerp(stair.low, stair.high, u) + 0.13;
        }
      }
    }
    const maxDiff = onStair ? 1.45 : 0.42;

    const cx = x - 0.5, cz = z - 0.5;
    const x0 = Math.floor(cx), z0 = Math.floor(cz);
    const fx = cx - x0, fz = cz - z0;
    const g = (ix, iz) => {
      if (ix < 0 || ix >= SX || iz < 0 || iz >= SZ) return -1;
      const ci = iz * SX + ix;
      if (!bridgeGrid[ci] && (waterColMap[ci] || heightMap[ci] <= 4)) return -1;
      const y = walkYMap[ci];
      if (y <= 0) return -1;
      if (baseY > 0 && Math.abs(y - baseY) > (bridgeGrid[ci] ? 1.45 : maxDiff)) return -1;
      return y;
    };
    const ys = [g(x0, z0), g(x0 + 1, z0), g(x0, z0 + 1), g(x0 + 1, z0 + 1)];
    const ws = [(1 - fx) * (1 - fz), fx * (1 - fz), (1 - fx) * fz, fx * fz];
    let sumY = 0, sumW = 0;
    for (let i = 0; i < 4; i++) {
      if (ys[i] > 0) { sumY += ys[i] * ws[i]; sumW += ws[i]; }
    }
    if (sumW > 0.001) return sumY / sumW;
    if (baseY > 0) return baseY;
    const hy = heightMap[rci];
    return hy >= 5 ? (hy + 1.0) : fallbackY;
  }

  // Curated Matte Japanese Voxel Diorama Palette (balanced albedo so sunlit stone stays warm creamy, never blown out!)
  const MATS = [{ col: [0, 0, 0], emit: 0 }];
  function regMat(hex, emit = 0) {
    const id = MATS.length;
    MATS.push({ col: hexToRgb(hex), emit });
    return id;
  }

  const M = {
    SAND_L:    regMat('#e8d9bc'),
    SAND_M:    regMat('#d8c49e'),
    SAND_D:    regMat('#bfa87e'),
    GRASS_B:   regMat('#7ec44c'),
    GRASS_M:   regMat('#62ac3f'),
    GRASS_D:   regMat('#4c9235'),
    MOSS_L:    regMat('#6db84b'),
    MOSS_D:    regMat('#4d8e3b'),
    DIRT:      regMat('#7c5a40'),
    SOIL_D:    regMat('#5b3d28'),
    SOIL_L:    regMat('#735036'),
    PADDY_W:   regMat('#786b52'),
    PATH_L:    regMat('#e3d4b8'),
    PATH_M:    regMat('#d4c3a3'),
    STONE_L:   regMat('#d4c6ac'),
    STONE_M:   regMat('#b8aa90'),
    STONE_D:   regMat('#8c816f'),
    CLIFF_L:   regMat('#d8cbb2'),
    CLIFF_D:   regMat('#bdb097'),
    ISHIGAKI:  regMat('#bcb29f'),
    ISHIGAKI_D:regMat('#a59b89'),
    PADDY_G:   regMat('#ebbc34'),
    PADDY_L:   regMat('#82c844'),
    SNOW:      regMat('#eaf2fa'),
    SNOW_SH:   regMat('#d2e0f0'),
    GRAVEL:    regMat('#ebe1cc'),
  };

  function applySeasonPalette(season) {
    const setC = (id, hex) => { MATS[id].col = hexToRgb(hex); };
    if (season === 0) { // Spring (春)
      setC(M.GRASS_B, '#7ec44c'); setC(M.GRASS_M, '#62ac3f'); setC(M.GRASS_D, '#4c9235');
      setC(M.MOSS_L,  '#6db84b'); setC(M.MOSS_D,  '#4d8e3b');
      setC(M.PADDY_G, '#ebbc34'); setC(M.PADDY_L, '#82c844');
      setC(M.PATH_L,  '#e3d4b8'); setC(M.PATH_M,  '#d4c3a3');
    } else if (season === 1) { // Summer (夏)
      setC(M.GRASS_B, '#64b84a'); setC(M.GRASS_M, '#48983b'); setC(M.GRASS_D, '#347a2f');
      setC(M.MOSS_L,  '#52a644'); setC(M.MOSS_D,  '#3a7c34');
      setC(M.PADDY_G, '#78c43c'); setC(M.PADDY_L, '#55a832');
      setC(M.PATH_L,  '#e0d2b6'); setC(M.PATH_M,  '#cfbf9f');
    } else if (season === 2) { // Autumn (秋)
      setC(M.GRASS_B, '#a9aa46'); setC(M.GRASS_M, '#8c8f38'); setC(M.GRASS_D, '#6e722c');
      setC(M.MOSS_L,  '#848e3b'); setC(M.MOSS_D,  '#5e6a2d');
      setC(M.PADDY_G, '#f0bc2e'); setC(M.PADDY_L, '#d19d26');
      setC(M.PATH_L,  '#dfd0b4'); setC(M.PATH_M,  '#cdbc9d');
    } else { // Winter (冬 - Shirakawa-go twilight snow!)
      setC(M.GRASS_B, '#e6eff8'); setC(M.GRASS_M, '#d6e3f2'); setC(M.GRASS_D, '#bfd1e6');
      setC(M.MOSS_L,  '#d5e3f2'); setC(M.MOSS_D,  '#b8cbe0');
      setC(M.PADDY_G, '#dde8f5'); setC(M.PADDY_L, '#cddcec');
      setC(M.PATH_L,  '#e4edf7'); setC(M.PATH_M,  '#d1deee');
    }
  }

  function applyThemePalette(pal) {
    if (!pal) return;
    const setC = (id, hex) => { if (hex) MATS[id].col = hexToRgb(hex); };
    setC(M.GRASS_B, pal.grass);
    setC(M.GRASS_M, pal.grassM || pal.grass);
    setC(M.GRASS_D, pal.grassD || pal.grassM || pal.grass);
    setC(M.PATH_L,  pal.pathL);
    setC(M.PATH_M,  pal.pathM || pal.pathL);
    setC(M.STONE_L, pal.stoneL);
    setC(M.STONE_D, pal.stoneD);
    setC(M.PADDY_G, pal.paddy);
    setC(M.PADDY_L, pal.paddy);
  }

  // Geometry faces
  const FACES = [
    { n:[1,0,0],  c:[[1,0,1],[1,0,0],[1,1,0],[1,1,1]], t1:[0,0,-1], t2:[0,1,0] },
    { n:[-1,0,0], c:[[0,0,0],[0,0,1],[0,1,1],[0,1,0]], t1:[0,0,1],  t2:[0,1,0] },
    { n:[0,1,0],  c:[[0,1,1],[1,1,1],[1,1,0],[0,1,0]], t1:[1,0,0],  t2:[0,0,-1] },
    { n:[0,-1,0], c:[[0,0,0],[1,0,0],[1,0,1],[0,0,1]], t1:[1,0,0],  t2:[0,0,1] },
    { n:[0,0,1],  c:[[0,0,1],[1,0,1],[1,1,1],[0,1,1]], t1:[1,0,0],  t2:[0,1,0] },
    { n:[0,0,-1], c:[[1,0,0],[0,0,0],[0,1,0],[1,1,0]], t1:[-1,0,0], t2:[0,1,0] },
  ];
  const FACE_UV = [[0,0],[1,0],[1,1],[0,1]];
  const CORNER_SIGN = [[-1,-1],[1,-1],[1,1],[-1,1]];
  function vertexAO(s1, s2, c) {
    if (s1 && s2) return 0.44;
    const o = s1 + s2 + c;
    return o === 0 ? 1.0 : o === 1 ? 0.80 : o === 2 ? 0.62 : 0.44;
  }

  // GL context & programs initialized via init(canvas)
  let gl = null;
  let shadowProg, voxelProg, waterProg, skyProg, crowdProg;
  let bloomExtractProg, bloomBlurProg, postCompositeProg;
  let shadowTex, shadowFBO;
  let sceneFBO = null, sceneTex = null, sceneDepthRB = null, sceneMsaaFBO = null, sceneMsaaColorRB = null, sceneMsaaDepthRB = null;
  let bloomFBO0 = null, bloomTex0 = null, bloomFBO1 = null, bloomTex1 = null;
  let postW = 0, postH = 0, postReady = false, postColorFmt = null;
  let U_BEXT, U_BBLUR, U_POST;
  // Per-district static mesh cache (see rebuildExteriorMeshes).
  const DISTRICT_TILE = 108;
  const districtCache = new Map();
  const exteriorMeshes = [];
  const streamedMeshes = new Map();
  let visibleChunks=null;
  let preparingChunk = false;
  const districtStats = { rebuilt: 0, reused: 0 };
  let shadowFocus = null, shadowTime = -1;
  let shadowDirty = true, shadowLightVP = null, shadowBiasUsed = 0, shadowSoftUsed = 1, shadowInterior = null;
  function hashBoxes(list) {
    let h1 = list.length | 0, h2 = 0x9e3779b9 | 0;
    const mix = (v) => { const q = Math.round(v * 4096) | 0; h1 = (Math.imul(h1 ^ q, 0x01000193) + 0x7f4a7c15) | 0; h2 = (Math.imul(h2 + q, 0x85ebca6b) ^ (h2 >>> 13)) | 0; };
    for (let i = 0; i < list.length; i++) {
      const b = list[i], c = b.col;
      mix(b.cx); mix(b.cy); mix(b.cz); mix(b.sx); mix(b.sy); mix(b.sz); mix(b.yaw); mix(b.pitch || 0); mix(b.roll || 0);
      mix(c[0]); mix(c[1]); mix(c[2]); mix(b.emit || 0); mix(b.ao || 0); mix(b.faces === undefined ? -1 : b.faces);
      if(b.faceRects)for(const [f,rects]of Object.entries(b.faceRects)){mix(+f);mix(rects.length);for(const r of rects)for(const v of r)mix(v);}
    }
    return h1 + ':' + h2;
  }
  let movingBoxes,luminousBoxes;
  const movingBoxData=new Float32Array(262144*20);
  let movingBoxCount=0;
  const luminousBoxData=new Float32Array(32768*20);
  let luminousBoxCount=0;
  let staticMesh, interiorMesh, indoorWalls, indoorWater, indoorSteam, dynamicMesh, waterMesh, crowdMesh;
  let U_SH, U_VOX, U_WAT, U_SKY, U_CROWD;
  const seaIslandData = new Float32Array(16);
  let seaIslandCount = 0;

  let scratchCapacity = 65536;
  const MAX_DYN_QUADS = 36000;
  let scratchVerts = new Float32Array(scratchCapacity * 4 * 13);
  let scratchIdx = new Uint32Array(scratchCapacity * 6);
  function reserveQuads(count) {
    if (count <= scratchCapacity) return;
    while (scratchCapacity < count) scratchCapacity *= 2;
    const vertices = new Float32Array(scratchCapacity * 52);
    const indices = new Uint32Array(scratchCapacity * 6);
    vertices.set(scratchVerts);
    indices.set(scratchIdx);
    scratchVerts = vertices;
    scratchIdx = indices;
  }
  const dynVerts = new Float32Array(MAX_DYN_QUADS * 4 * 13);
  const dynIdx = new Uint32Array(MAX_DYN_QUADS * 6);
  const lightPosArr = new Float32Array(MAX_LIGHTS * 4);
  const lightColArr = new Float32Array(MAX_LIGHTS * 4);

  function compileShader(type, src) {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
    return s;
  }

  function createProgram(vs, fs) {
    const p = gl.createProgram();
    gl.attachShader(p, compileShader(gl.VERTEX_SHADER, vs));
    gl.attachShader(p, compileShader(gl.FRAGMENT_SHADER, fs));
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    return p;
  }

  const EXTERIOR_VERTEX_BYTES = 28;

  function createMeshBuffers(packedExterior = false) {
    if (preparingChunk) return { indexCount:0 };
    const vao = gl.createVertexArray(), vbo = gl.createBuffer(), ibo = gl.createBuffer();
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ibo);
    const stride = packedExterior ? EXTERIOR_VERTEX_BYTES : 13 * 4;
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, stride, 0);
    gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 3, packedExterior ? gl.BYTE : gl.FLOAT, packedExterior, stride, 12);
    gl.enableVertexAttribArray(2); gl.vertexAttribPointer(2, 3, packedExterior ? gl.UNSIGNED_BYTE : gl.FLOAT, packedExterior, stride, packedExterior ? 16 : 24);
    gl.enableVertexAttribArray(3); gl.vertexAttribPointer(3, 4, packedExterior ? gl.HALF_FLOAT : gl.FLOAT, false, stride, packedExterior ? 20 : 36);
    gl.bindVertexArray(null);
    return { vao, vbo, ibo, indexCount: 0 };
  }

  // Pack the static upload in place after region sorting. Keep full precision
  // for positions and smaller fields for normals, palette, UV, AO and emission.
  function packExteriorVertices(vertices) {
    const count = vertices.length / 13;
    const bytes = new Uint8Array(vertices.buffer, 0, count * EXTERIOR_VERTEX_BYTES);
    const floats = new Float32Array(vertices.buffer);
    const halves = new Uint16Array(vertices.buffer);
    const bits = new Uint32Array(vertices.buffer);
    for (let i = 0; i < count; i++) {
      const src = i * 13;
      const dst = i * EXTERIOR_VERTEX_BYTES;
      const pos = dst / 4;
      floats[pos] = vertices[src];
      floats[pos + 1] = vertices[src + 1];
      floats[pos + 2] = vertices[src + 2];
      for (let axis = 0; axis < 3; axis++) {
        bytes[dst + 12 + axis] = ((vertices[src + 3 + axis] * 127 + 127.5) | 0) - 127;
        bytes[dst + 16 + axis] = vertices[src + 6 + axis] * 255 + 0.5;
      }
      for (let field = 0; field < 4; field++) {
        const raw = bits[src + 9 + field];
        const magnitude = raw & 0x7fffffff;
        const sign = (raw >>> 16) & 0x8000;
        const half = magnitude >= 0x38800000
          ? (magnitude - 0x38000000 + 0x1000) >>> 13
          : ((sign ? -1 : 1) * vertices[src + 9 + field] * 16777216 + 0.5) | 0;
        halves[dst / 2 + 10 + field] = sign | half;
      }
    }
    return bytes;
  }

  function uploadMesh(mesh, vertices, indices, isDynamic = false) {
    mesh.indexCount = indices.length;
    if (preparingChunk) {
      mesh.vertices=vertices.slice();
      mesh.indices=indices.slice();
      return;
    }
    gl.bindVertexArray(mesh.vao);
    const usage = isDynamic ? gl.DYNAMIC_DRAW : gl.STATIC_DRAW;
    gl.bindBuffer(gl.ARRAY_BUFFER, mesh.vbo);
    gl.bufferData(gl.ARRAY_BUFFER, vertices, usage);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, mesh.ibo);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, indices, usage);
    gl.bindVertexArray(null);
  }

  function createInstancedCrowdMesh() {
    const verts = [], idxs = [];
    const addPartBox = (cx, cy, cz, sx, sy, sz, partId, shadeMode = 0, skipBottom = true) => {
      const hx = sx * 0.5, hy = sy * 0.5, hz = sz * 0.5;
      const F = [
        { n:[1,0,0],  c:[[hx,-hy,hz],[hx,-hy,-hz],[hx,hy,-hz],[hx,hy,hz]] },
        { n:[-1,0,0], c:[[-hx,-hy,-hz],[-hx,-hy,hz],[-hx,hy,hz],[-hx,hy,-hz]] },
        { n:[0,1,0],  c:[[-hx,hy,hz],[hx,hy,hz],[hx,hy,-hz],[-hx,hy,-hz]] },
        { n:[0,0,1],  c:[[-hx,-hy,hz],[hx,-hy,hz],[hx,hy,hz],[-hx,hy,hz]] },
        { n:[0,0,-1], c:[[hx,-hy,-hz],[-hx,-hy,-hz],[-hx,hy,-hz],[hx,hy,-hz]] },
      ];
      if (!skipBottom) F.push({ n:[0,-1,0], c:[[-hx,-hy,-hz],[hx,-hy,-hz],[hx,-hy,hz],[-hx,-hy,hz]] });
      for (const f of F) {
        const base = verts.length / 8;
        for (const [px, py, pz] of f.c) {
          verts.push(cx + px, cy + py, cz + pz, f.n[0], f.n[1], f.n[2], partId, shadeMode);
        }
        idxs.push(base, base + 1, base + 2, base, base + 2, base + 3);
      }
    };

    // Parts share body, leg, sleeve and head pivots. Surface accents use a
    // single polygon; the same mesh supplies all silhouettes in one batch.
    const torso=0, leftLeg=1, rightLeg=2, leftArm=3, rightArm=4, head=5, umbrella=6, lantern=7, fan=8;
    const patch=(x,y,z,w,h,part,mat,roll=0)=>{
      const base=verts.length/8, c=Math.cos(roll), s=Math.sin(roll);
      for(const [u,v] of [[-w/2,-h/2],[w/2,-h/2],[w/2,h/2],[-w/2,h/2]]) {
        verts.push(x+u*c-v*s,y+u*s+v*c,z,0,0,1,part,mat);
      }
      idxs.push(base,base+1,base+2,base,base+2,base+3);
    };
    // High-dot sculpted traditional Japanese attire (hardware-instanced at zero extra draw calls!)
    addPartBox(0,1.03,-0.02,0.69,0.59,0.397,torso,0);
    addPartBox(0,1.355,0.006,0.236,0.202,0.225,torso,3);
    addPartBox(0,0.67,-0.015,0.745,0.24,0.442,torso,2);
    addPartBox(0,0.51,-0.015,0.775,0.11,0.468,torso,2); // Flared kimono lower hem
    addPartBox(0,0.83,0.002,0.768,0.145,0.462,torso,1); // Sculpted obi sash
    addPartBox(0,0.83,0.238,0.778,0.042,0.045,torso,7); // Obi-jime decorative cord
    addPartBox(0,0.82,-0.256,0.36,0.22,0.155,torso,1); // Back taiko obi knot
    addPartBox(0,0.82,-0.335,0.22,0.12,0.06,torso,7);  // Obi knot fold detail
    patch(-0.09,1.17,0.186,0.095,0.30,torso,7,0.6);
    patch(0.09,1.16,0.191,0.092,0.325,torso,7,-0.62);
    addPartBox(0,1.30,0.04,0.34,0.09,0.32,torso,7);   // Crisp white han-eri collar
    addPartBox(0,0.60,0.212,0.48,0.38,0.072,torso,18);
    addPartBox(0,1.25,0.027,0.618,0.154,0.468,torso,19);
    addPartBox(0,1.087,-0.152,0.785,0.385,0.282,torso,20);
    for(const s of [-1,1]) {
      const leg=s<0?leftLeg:rightLeg, arm=s<0?leftArm:rightArm;
      addPartBox(s*0.161,0.37,0,0.256,0.535,0.271,leg,2,false);
      addPartBox(s*0.161,0.119,0.073,0.196,0.13,0.275,leg,23,false);
      addPartBox(s*0.161,0.044,0.10,0.232,0.048,0.312,leg,15,false); // Geta sandal platform
      addPartBox(s*0.161,0.014,0.02,0.210,0.032,0.055,leg,15,false); // Geta rear tooth
      addPartBox(s*0.161,0.014,0.18,0.210,0.032,0.055,leg,15,false); // Geta front tooth
      addPartBox(s*0.161,0.076,0.155,0.09,0.028,0.09,leg,1,false);   // Geta hanao strap
      addPartBox(s*0.455,0.975,-0.023,0.268,0.40,0.305,arm,0,false); // Upper kimono sleeve
      addPartBox(s*0.470,0.78,-0.065,0.21,0.24,0.24,arm,0,false);    // Flowing hanging tamoto sleeve
      addPartBox(s*0.409,0.745,0.068,0.154,0.162,0.146,arm,3,false); // Hand
    }
    addPartBox(0,1.756,-0.012,0.68,0.57,0.62,head,3,false);
    addPartBox(0,2.020,-0.034,0.705,0.18,0.660,head,4);
    addPartBox(0,1.98,0.295,0.62,0.11,0.065,head,4);   // Sculpted bangs
    addPartBox(0,1.79,-0.310,0.685,0.440,0.135,head,4);
    addPartBox(0,2.148,-0.146,0.36,0.228,0.295,head,12);
    addPartBox(0.20,2.17,-0.12,0.11,0.09,0.11,head,1); // Kanzashi hair ornament
    addPartBox(0,1.603,0.299,0.244,0.141,0.077,head,24);
    for(const s of [-1,1]) {
      addPartBox(s*0.338,1.94,-0.08,0.16,0.28,0.28,head,4); // Side hair locks
      addPartBox(s*0.33,1.972,-0.116,0.195,0.236,0.251,head,25);
      patch(s*0.151,1.796,0.304,0.108,0.118,head,5);
      patch(s*0.219,1.664,0.306,0.118,0.058,head,6);
    }
    patch(0,1.602,0.309,0.094,0.034,head,22);
    addPartBox(0,2.114,0,1.18,0.082,0.96,head,10,false);
    addPartBox(0,2.237,-0.021,0.74,0.158,0.68,head,11);
    addPartBox(0,2.33,-0.021,0.38,0.07,0.36,head,11);
    const shadow=9, sBase=verts.length/8;
    for(const [px,pz] of [[-0.43,0.43],[0.43,0.43],[0.43,-0.43],[-0.43,-0.43]]) {
      verts.push(px,0.032,pz,0,1,0,shadow,0);
    }
    idxs.push(sBase,sBase+1,sBase+2,sBase,sBase+2,sBase+3);

    // Far accessories keep the same colour, hand and overall profile as the close model.
    const bodyIndexCount=idxs.length;
    const umbrellaStart=idxs.length;
    addPartBox(0.39,1.91,0.33,0.042,1.34,0.044,umbrella,9);
    addPartBox(0.39,2.565,0.33,1.54,0.063,1.02,umbrella,16,false);
    for (const s of [-1,1]) addPartBox(0.39,2.566,0.33+s*0.643,1.14,0.061,0.264,umbrella,16,false);
    addPartBox(0.39,2.635,0.33,1.118,0.083,1.114,umbrella,16);
    addPartBox(0.39,2.710,0.33,0.673,0.069,0.674,umbrella,16);
    const lanternStart=idxs.length;
    addPartBox(-0.40,0.82,0.24,0.11,0.18,0.045,lantern,9);         // Handle stick
    addPartBox(-0.40,0.71,0.24,0.22,0.05,0.22,lantern,9,false);    // Top cap
    addPartBox(-0.40,0.56,0.24,0.29,0.24,0.27,lantern,17);         // Glowing rounded washi core
    addPartBox(-0.40,0.56,0.24,0.24,0.31,0.22,lantern,17);         // Vertical taper
    addPartBox(-0.40,0.40,0.24,0.21,0.055,0.21,lantern,9,false);   // Bottom cap
    addPartBox(-0.40,0.32,0.24,0.06,0.11,0.06,lantern,1,false);    // Red tassel
    const fanStart=idxs.length;
    addPartBox(0.404,1.201,0.294,0.34,0.27,0.057,fan,7);
    addPartBox(0.404,1.027,0.287,0.051,0.272,0.049,fan,9);
    const accessoryMeshes = [
      {start:umbrellaStart, size:lanternStart-umbrellaStart, first:0, count:0},
      {start:lanternStart, size:fanStart-lanternStart, first:0, count:0},
      {start:fanStart, size:idxs.length-fanStart, first:0, count:0},
    ];

    const vao = gl.createVertexArray();
    gl.bindVertexArray(vao);
    const vbo = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(verts), gl.STATIC_DRAW);
    const stride = 8 * 4;
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, stride, 0);
    gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 3, gl.FLOAT, false, stride, 12);
    gl.enableVertexAttribArray(2); gl.vertexAttribPointer(2, 2, gl.FLOAT, false, stride, 24);

    const ibo = gl.createBuffer();
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ibo);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(idxs), gl.STATIC_DRAW);

    const instData = new Float32Array(MAX_CROWD * CROWD_STRIDE);
    const instVbo = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, instVbo);
    gl.bufferData(gl.ARRAY_BUFFER, instData.byteLength, gl.DYNAMIC_DRAW);
    bindCrowdInstanceRange(instVbo,0,true);
    gl.bindVertexArray(null);
    return {vao,instVbo,instData,indexCount:bodyIndexCount,accessoryMeshes,instanceCount:0};
  }

  function bindCrowdInstanceRange(buffer,first,setup=false) {
    const stride=CROWD_STRIDE*4;
    gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
    for (let i=0;i<5;i++) {
      const loc=i+3;
      if (setup) {
        gl.enableVertexAttribArray(loc);
        gl.vertexAttribDivisor(loc,1);
      }
      gl.vertexAttribPointer(loc,4,gl.FLOAT,false,stride,first*stride+i*16);
    }
  }

  // Static lamps are baked into world-space bricks. Shared border samples and
  // linear filtering keep the field continuous across brick and island edges.
  const LIGHT_BRICK = 24;
  const LIGHT_SAMPLES = 9;
  const LIGHT_DATA_WIDTH = 256;
  const LIGHT_ATLAS_COLUMNS = 128;
  const brickHash = (x, y, z) => {
    const h = Math.imul(x, 73856093) ^ Math.imul(y, 19349663) ^ Math.imul(z, 83492791);
    return (h ^ (h >>> 16)) >>> 0;
  };
  let fixtureField = null;
  let cachedFixtures = null;

  function buildFixtureField(fixtures) {
    const bricks = new Map();
    const lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity];
    for (const lamp of fixtures) {
      const { x, y, z, rad } = lamp;
      if (!(rad > 0) || ![x, y, z].every(Number.isFinite)) continue;
      const bounds = [x, y, z].map(v => [Math.floor((v - rad) / LIGHT_BRICK), Math.floor((v + rad) / LIGHT_BRICK)]);
      for (let az = bounds[2][0]; az <= bounds[2][1]; az++) {
        for (let ay = bounds[1][0]; ay <= bounds[1][1]; ay++) {
          for (let ax = bounds[0][0]; ax <= bounds[0][1]; ax++) {
            const near = (value, brick) => value - clamp(value, brick * LIGHT_BRICK, (brick + 1) * LIGHT_BRICK);
            if (near(x, ax)**2 + near(y, ay)**2 + near(z, az)**2 >= rad**2) continue;
            const key = ax + ',' + ay + ',' + az;
            let brick = bricks.get(key);
            if (!brick) {
              const coords = [ax, ay, az];
              brick = { coords, lamps: [] };
              bricks.set(key, brick);
              for (let i = 0; i < 3; i++) {
                lo[i] = Math.min(lo[i], coords[i]);
                hi[i] = Math.max(hi[i], coords[i]);
              }
            }
            brick.lamps.push(lamp);
          }
        }
      }
    }
    if (bricks.size === 0) {
      return { origin: [0,0,0], size: [0,0,0], slots: LIGHT_DATA_WIDTH, probeLimit: 1, indexHeight: 1, atlasHeight: 1,
        index: new Int32Array(LIGHT_DATA_WIDTH * 4),
        atlas: new Uint8Array(LIGHT_ATLAS_COLUMNS * LIGHT_SAMPLES * 4) };
    }
    const size = hi.map((v, i) => v - lo[i] + 1);
    // Use a sparse directory so sailing to a very remote island does not
    // allocate empty texture space between it and the main island.
    const slots = Math.max(LIGHT_DATA_WIDTH, 2 ** Math.ceil(Math.log2(bricks.size * 3)));
    const indexHeight = slots / LIGHT_DATA_WIDTH;
    const plane = LIGHT_SAMPLES * LIGHT_SAMPLES;
    const atlasWidth = LIGHT_ATLAS_COLUMNS * LIGHT_SAMPLES;
    const atlasHeight = Math.ceil(bricks.size / LIGHT_ATLAS_COLUMNS) * plane;
    const index = new Int32Array(slots * 4);
    const atlas = new Uint8Array(atlasWidth * atlasHeight * 4);
    const step = LIGHT_BRICK / (LIGHT_SAMPLES - 1);
    const pack = (value) => Math.round(255 * value / (1 + value));
    let n = 0, probeLimit = 1;
    for (const { coords, lamps } of bricks.values()) {
      const hash = brickHash(...coords);
      let slot = hash & (slots - 1), probes = 1;
      while (index[slot * 4 + 3] !== 0) {
        slot = (slot + 1) & (slots - 1);
        probes++;
      }
      probeLimit = Math.max(probeLimit, probes);
      index.set([coords[0], coords[1], coords[2], n + 1], slot * 4);
      const [x, y, z] = coords.map(v => v * LIGHT_BRICK);
      const sx = (n % LIGHT_ATLAS_COLUMNS) * LIGHT_SAMPLES;
      const sy = Math.floor(n / LIGHT_ATLAS_COLUMNS) * plane;
      for (let j = 0; j < LIGHT_SAMPLES; j++) {
        for (let k = 0; k < LIGHT_SAMPLES; k++) {
          for (let i = 0; i < LIGHT_SAMPLES; i++) {
            let r = 0, g = 0, b = 0;
            const px = x + i * step, py = y + j * step, pz = z + k * step;
            for (const lamp of lamps) {
              const d2 = (px - lamp.x)**2 + (py - lamp.y)**2 + (pz - lamp.z)**2;
              if (d2 >= lamp.rad**2) continue;
              const t = 1 - Math.sqrt(d2) / lamp.rad;
              const reach = t * t * (lamp.gain ?? 0.95);
              r += lamp.r * reach;
              g += lamp.g * reach;
              b += lamp.b * reach;
            }
            const offset = (sx + i + (sy + j * LIGHT_SAMPLES + k) * atlasWidth) * 4;
            atlas[offset] = pack(r);
            atlas[offset + 1] = pack(g);
            atlas[offset + 2] = pack(b);
          }
        }
      }
      n++;
    }
    return { origin: lo, size, slots, probeLimit, indexHeight, atlasHeight, index, atlas };
  }

  function isWarmFixture(box) {
    const [red, green, blue] = box.col;
    return box.warmFixture === true || (box.emit >= 0.58 && red > 0.83 && green > 0.46 && blue < green - 0.09);
  }

  function sceneFixtures(fixtures, boxes) {
    const sources = [...fixtures], warmBins=new Set();
    for (const box of boxes) {
      if (!isWarmFixture(box)) continue;
      if(box.warmFixture){
        const key=[Math.round(box.cx/3),Math.round(box.cy/2),Math.round(box.cz/3)].join(':');
        if(warmBins.has(key))continue;warmBins.add(key);
      }
      const rad = clamp(3.6 + Math.max(box.sx, box.sy, box.sz) * 0.42, 4.0, 6.8);
      sources.push({ x: box.cx, y: box.cy, z: box.cz, r: 1, g: 0.68, b: 0.34, rad,
        gain: box.emit >= 1.5 ? 0.24 : 0.14 });
    }
    return sources;
  }

  function uploadExteriorLights(fixtures, boxes = []) {
    uploadFixtureField(buildFixtureField(boxes.length ? sceneFixtures(fixtures,boxes) : fixtures),fixtures);
  }

  function uploadFixtureField(field,fixtures) {
    if (!fixtureField) fixtureField = { index: gl.createTexture(), atlas: gl.createTexture() };
    const set = (texture, width, height, pixels, filter, integer = false) => {
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.texImage2D(gl.TEXTURE_2D, 0, integer ? gl.RGBA32I : gl.RGBA8, width, height, 0,
        integer ? gl.RGBA_INTEGER : gl.RGBA, integer ? gl.INT : gl.UNSIGNED_BYTE, pixels);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    };
    gl.activeTexture(gl.TEXTURE1);
    set(fixtureField.index, LIGHT_DATA_WIDTH, field.indexHeight, field.index, gl.NEAREST, true);
    gl.activeTexture(gl.TEXTURE2);
    const width = LIGHT_ATLAS_COLUMNS * LIGHT_SAMPLES;
    set(fixtureField.atlas, width, field.atlasHeight, field.atlas, gl.LINEAR);
    gl.activeTexture(gl.TEXTURE0);
    fixtureField.origin = field.origin;
    fixtureField.size = field.size;
    fixtureField.mask = field.slots - 1;
    fixtureField.probeLimit = field.probeLimit;
    fixtureField.invWidth = 1 / width;
    fixtureField.invHeight = 1 / field.atlasHeight;
    cachedFixtures = fixtures;
  }

  function bindFixtureField(uniforms, strength, exterior = true) {
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, fixtureField.index);
    gl.activeTexture(gl.TEXTURE2);
    gl.bindTexture(gl.TEXTURE_2D, fixtureField.atlas);
    gl.activeTexture(gl.TEXTURE0);
    gl.uniform1i(uniforms.uLampDirectory, 1);
    gl.uniform1i(uniforms.uLampAtlas, 2);
    gl.uniform1i(uniforms.uLampMask, fixtureField.mask);
    gl.uniform1i(uniforms.uLampProbeLimit, fixtureField.probeLimit);
    gl.uniform3fv(uniforms.uLampOrigin, fixtureField.origin);
    gl.uniform3fv(uniforms.uLampSize, exterior ? fixtureField.size : [0, 0, 0]);
    gl.uniform2f(uniforms.uLampInvAtlas, fixtureField.invWidth, fixtureField.invHeight);
    gl.uniform1f(uniforms.uLampClock, strength);
  }

  const fixtureUniforms = ['uLampDirectory', 'uLampAtlas', 'uLampOrigin', 'uLampSize', 'uLampInvAtlas', 'uLampClock', 'uLampMask', 'uLampProbeLimit'];
  const fixtureShader = `
    precision highp int;
    uniform highp isampler2D uLampDirectory;
    uniform highp int uLampMask;
    uniform highp int uLampProbeLimit;
    uniform mediump sampler2D uLampAtlas;
    uniform vec3 uLampOrigin;
    uniform vec3 uLampSize;
    uniform vec2 uLampInvAtlas;
    uniform float uLampClock;

    vec3 clockLight(vec3 pos) {
      if (uLampClock <= 0.0) return vec3(0.0);
      ivec3 brick = ivec3(floor(pos / ${LIGHT_BRICK}.0));
      vec3 cell = vec3(brick) - uLampOrigin;
      if (any(lessThan(cell, vec3(0.0))) || any(greaterThanEqual(cell, uLampSize))) return vec3(0.0);
      uint hash = (uint(brick.x) * 73856093u) ^ (uint(brick.y) * 19349663u) ^ (uint(brick.z) * 83492791u);
      int slot = int((hash ^ (hash >> 16)) & uint(uLampMask));
      int page = -1;
      for (int probe = 0; probe < uLampProbeLimit; probe++) {
        ivec4 entry = texelFetch(uLampDirectory, ivec2(slot % ${LIGHT_DATA_WIDTH}, slot / ${LIGHT_DATA_WIDTH}), 0);
        if (entry.w == 0) return vec3(0.0);
        if (all(equal(entry.xyz, brick))) {
          page = entry.w - 1;
          break;
        }
        slot = (slot + 1) & uLampMask;
      }
      if (page < 0) return vec3(0.0);
      vec3 fine = clamp((pos / ${LIGHT_BRICK}.0 - vec3(brick)) * ${LIGHT_SAMPLES - 1}.0, 0.0, ${LIGHT_SAMPLES - 1}.0);
      float lower = min(floor(fine.y), ${LIGHT_SAMPLES - 2}.0);
      vec2 origin = vec2(float(page % ${LIGHT_ATLAS_COLUMNS}) * ${LIGHT_SAMPLES}.0,
        float(page / ${LIGHT_ATLAS_COLUMNS}) * ${LIGHT_SAMPLES * LIGHT_SAMPLES}.0);
      vec2 sampleUV = origin + vec2(fine.x, lower * ${LIGHT_SAMPLES}.0 + fine.z) + 0.5;
      vec3 a = texture(uLampAtlas, sampleUV * uLampInvAtlas).rgb;
      vec3 b = texture(uLampAtlas, (sampleUV + vec2(0.0, ${LIGHT_SAMPLES}.0)) * uLampInvAtlas).rgb;
      // Decode each sample before interpolating between elevation slices.
      a = a / max(vec3(0.01), 1.0 - a);
      b = b / max(vec3(0.01), 1.0 - b);
      return mix(a, b, fine.y - lower) * uLampClock;
    }`;

  // One film curve for terrain, water and people. Map luminance first so a
  // bright saturated paint keeps its hue through the highlight shoulder.
  const filmShader = `
    vec3 filmColor(vec3 linearColor, float exposure) {
      vec3 x = max(vec3(0.0), linearColor * exposure);
      float luminance = max(dot(x, vec3(0.2126, 0.7152, 0.0722)), 0.0001);
      float mapped = clamp((luminance * (2.51 * luminance + 0.03)) /
        (luminance * (2.43 * luminance + 0.59) + 0.14), 0.0, 1.0);
      vec3 chroma = x * (mapped / luminance);
      float peak = max(chroma.r, max(chroma.g, chroma.b));
      if (peak > 0.94) {
        float knee = peak - 0.94;
        float softPeak = 0.94 + 0.06 * knee / (0.06 + knee);
        chroma = mix(vec3(mapped), chroma, clamp((softPeak - mapped) / max(0.001, peak - mapped), 0.0, 1.0));
      }
      return pow(clamp(chroma, 0.0, 1.0), vec3(1.0 / 2.2));
    }`;

  const shadowShader = `
    uniform highp sampler2DShadow uShadowMap;
    uniform vec2 uShadowParams; // World-space bias converted to depth, radius in texels.
    float sceneShadow(vec4 sp, float facing) {
      vec3 p = sp.xyz / sp.w * 0.5 + 0.5;
      vec2 edge = min(p.xy, 1.0 - p.xy);
      float distToEdge = min(edge.x, edge.y);
      if (distToEdge <= 0.0 || p.z <= 0.0 || p.z >= 1.0) return 1.0;
      float z = p.z - uShadowParams.x * (1.0 + (1.0 - facing) * 2.0);
      float r = uShadowParams.y / ${SHADOW_SIZE}.0;
      float pc =
        texture(uShadowMap, vec3(p.xy + vec2(-0.94, -0.32) * r, z)) +
        texture(uShadowMap, vec3(p.xy + vec2(0.34, -0.92) * r, z)) +
        texture(uShadowMap, vec3(p.xy + vec2(0.92, 0.35) * r, z)) +
        texture(uShadowMap, vec3(p.xy + vec2(-0.32, 0.91) * r, z));
      return mix(1.0, pc * 0.25, smoothstep(0.006, 0.075, distToEdge));
    }`;

  function init(canvas) {
    gl = canvas.getContext('webgl2', { antialias: true, alpha: false, depth: true, powerPreference: 'high-performance' });
    if (!gl) return false;

    shadowProg = createProgram(
      `#version 300 es
      layout(location=0) in vec3 aPos;
      uniform mat4 uLightVP;
      void main() { gl_Position = uLightVP * vec4(aPos, 1.0); }`,
      `#version 300 es
      precision mediump float;
      void main() {}`
    );

    // Clean Matte Handcrafted Voxel Diorama Shader — crisp voxel seams, warm sun vs cool sky shadows, ZERO gritty noise!
    voxelProg = createProgram(
      `#version 300 es
      layout(location=0) in vec3 aPos;
      layout(location=1) in vec3 aNorm;
      layout(location=2) in vec3 aColor;
      layout(location=3) in vec4 aMeta; // u, v, ao, emissive
      layout(location=4) in vec4 aCenter;
      layout(location=5) in vec4 aSize;
      layout(location=6) in vec4 aRotation0;
      layout(location=7) in vec4 aRotation1;
      layout(location=8) in vec4 aRotation2;
      uniform bool uMovingBoxes;

      uniform mat4 uVP;
      uniform mat4 uLightVP;

      out vec3 vWorldPos;
      out vec3 vNorm;
      out vec3 vColor;
      out vec4 vMeta;
      out vec4 vShadowPos;

      void main() {
        vec3 pos=aPos, normal=aNorm, color=aColor;
        vec4 meta=aMeta;
        if(uMovingBoxes) {
          mat3 rotation=mat3(aRotation0.xyz,aRotation1.xyz,aRotation2.xyz);
          pos=aCenter.xyz+rotation*(aPos*aSize.xyz);
          normal=rotation*aNorm;
          color=vec3(aRotation0.w,aRotation1.w,aRotation2.w);
          meta.w=aCenter.w;
          if((int(aSize.w)&(1<<(gl_VertexID/4)))==0)pos=aCenter.xyz;
        }
        vWorldPos=pos;
        vNorm=normal;
        vColor=color;
        vMeta=meta;
        vShadowPos=uLightVP*vec4(pos+normal*0.026,1.0);
        gl_Position=uVP*vec4(pos,1.0);
      }`,
      `#version 300 es
      precision highp float;

      in vec3 vWorldPos;
      in vec3 vNorm;
      in vec3 vColor;
      in vec4 vMeta;
      in vec4 vShadowPos;

      uniform vec3 uCamPos;
      uniform vec3 uSunDir;
      uniform vec3 uSunColor;
      uniform vec3 uSkyColor;
      uniform vec3 uGroundColor;
      uniform vec3 uFogColor;
      uniform float uNightFactor;
      uniform float uFogStart;
      uniform float uFogDensity;
      uniform float uUnderwaterY;
      uniform float uVoxelOpacity;
      uniform bool uDiorama;
      uniform vec4 uSeasonWeights;
      uniform int uNumLights;
      uniform vec4 uLightPosRad[${MAX_LIGHTS}];
      uniform vec4 uLightColInt[${MAX_LIGHTS}];

      out vec4 fragColor;

      float hash31(vec3 p) {
        p = fract(p * vec3(443.897, 441.423, 437.195));
        p += dot(p, p.yzx + 19.19);
        return fract((p.x + p.y) * p.z);
      }

      ${shadowShader}
      ${filmShader}
      ${fixtureShader}

      void main() {
        if(uVoxelOpacity < 0.0){
          fragColor=vec4(vColor,clamp(vMeta.w,0.0,1.0));
          return;
        }
        vec3 N = normalize(vNorm);
        vec3 L = normalize(uSunDir);
        vec3 V = normalize(uCamPos - vWorldPos);

        float ao = vMeta.z;
        float emissive = abs(vMeta.w);
        bool isFixture = vMeta.w < 0.0;

        // Clean handcrafted diorama micro-bevel, corner crevice AO & subtle per-block tonal charm
        vec2 uv = vMeta.xy;
        float boxEdge = min(min(uv.x, 1.0 - uv.x), min(uv.y, 1.0 - uv.y));
        float bevel = mix(0.81, 1.018, smoothstep(0.0, max(0.045, fwidth(boxEdge)), boxEdge));
        vec2 cornerD = max(vec2(0.0), abs(uv - 0.5) - 0.34);
        float cornerCrevice = 1.0 - smoothstep(0.0, 0.22, length(cornerD)) * 0.14;
        float wallFoot = (abs(N.y) < 0.5) ? mix(0.84, 1.0, smoothstep(0.0, 0.24, uv.y)) : 1.0;

        // Subtle world-space voxel block seam for merged terrain & stone masonry slabs
        vec3 wpIn = vWorldPos - N * 0.02;
        vec3 f1 = fract(wpIn);
        float tileEdge = (abs(N.y) > 0.5)
          ? min(min(f1.x, 1.0 - f1.x), min(f1.z, 1.0 - f1.z))
          : min(min(f1.y, 1.0 - f1.y), (abs(N.x) > 0.5 ? min(f1.z, 1.0 - f1.z) : min(f1.x, 1.0 - f1.x)));
        float seam = mix(0.915, 1.006, smoothstep(0.0, max(0.05, fwidth(tileEdge)), tileEdge));
        float blockTone = mix(0.974, 1.024, hash31(floor(wpIn)));
        float detailWeight = (emissive > 0.65) ? 0.10 : 1.0;

        vec3 baseCol = pow(vColor, vec3(2.2)) * mix(1.0, bevel * cornerCrevice * wallFoot * seam * blockTone, detailWeight);
        if (emissive < 0.15) {
          float isLeafGreen = smoothstep(0.04, 0.18, vColor.g - max(vColor.r * 0.92, vColor.b * 1.05));
          vec3 autTint = mix(vec3(1.0), vec3(1.18, 0.68, 0.34), isLeafGreen * 0.72);
          vec3 sumTint = mix(vec3(1.0), vec3(0.86, 0.98, 0.82), isLeafGreen * 0.55);
          vec3 sprTint = mix(vec3(1.0), vec3(1.04, 1.04, 0.94), isLeafGreen * 0.35);
          vec3 seasonMul = sprTint * uSeasonWeights.x + sumTint * uSeasonWeights.y + autTint * uSeasonWeights.z + vec3(1.0) * uSeasonWeights.w;
          baseCol *= seasonMul;
          // Let the winter palette supply most snow. A light dusting preserves
          // the dark timber, slate and cut faces visible between snow patches.
          float snowTop = smoothstep(0.15, 0.85, N.y) * uSeasonWeights.w * isLeafGreen * 0.24;
          baseCol = mix(baseCol, vec3(0.76, 0.84, 0.94), snowTop);
        }

        float ndotl = max(dot(N, L), 0.0);
        float lit = ndotl > 0.0 ? sceneShadow(vShadowPos, ndotl) : 0.0;
        float visibility = mix(lit, 1.0, uNightFactor * 0.20);
        float contact = pow(clamp(ao, 0.30, 1.0), 1.75);
        vec3 direct = uSunColor * ndotl * visibility * mix(0.68, 1.0, contact);

        float hemi = clamp(N.y * 0.5 + 0.5, 0.0, 1.0);
        float faceFill = mix(0.72, 1.0, hemi) * mix(0.87, 1.08, abs(N.x));
        vec3 ambient = mix(uGroundColor, uSkyColor, pow(hemi, 0.68));
        ambient *= faceFill * contact * mix(0.62, 1.0, visibility);

        float fres = pow(1.0 - max(dot(N, V), 0.0), 3.8);
        vec3 rim = baseCol * uSkyColor * (fres * 0.075 * contact);

        // Warm localized lantern & shoji point lights
        vec3 ptLight = clockLight(vWorldPos + N * 0.48);
        for (int i = 0; i < ${MAX_LIGHTS}; i++) {
          if (i >= uNumLights) break;
          vec3 toL = uLightPosRad[i].xyz - vWorldPos;
          float dist = length(toL);
          float rad = uLightPosRad[i].w;
          if (dist < rad) {
            float att = 1.0 - (dist / rad);
            att = att * att;
            float facing = max(dot(N, toL / max(dist, 0.001)), 0.30);
            ptLight += uLightColInt[i].rgb * uLightColInt[i].w * att * facing;
          }
        }

        // Soft highlight compression keeps warm lantern pools rich gold without blowing out snow or shallow sand!
        ptLight = ptLight / (1.0 + ptLight * 0.68);
        ptLight *= vec3(1.06, 0.96, 0.80);

        // Deep warm amber-gold glow for shoji windows, gas lamps & paper lanterns at dusk/night!
        float isLantern = step(1.5, emissive);
        float nightRamp = smoothstep(0.14, 0.74, uNightFactor);
        float emitBoost = mix(
          emissive * mix(0.14, 2.45, nightRamp),
          emissive * mix(0.42, 2.28, smoothstep(0.08, 0.64, uNightFactor)),
          isLantern
        );
        if (isFixture) emitBoost = emissive * uLampClock * mix(1.48, 1.78, isLantern);
        vec3 shojiTint = vec3(1.22, 0.78, 0.30);
        vec3 lanternTint = vec3(1.18, 0.82, 0.38);
        vec3 emitTint = mix(vec3(1.0), mix(shojiTint, lanternTint, isLantern), smoothstep(0.4, 1.6, emissive) * (0.28 + nightRamp * 0.72));
        vec3 col = baseCol * (ambient + direct + ptLight) + rim + baseCol * emitTint * emitBoost;

        // Clear turquoise underwater tint for submerged limestone steps & pilings
        if (uUnderwaterY > 0.0 && vWorldPos.y < uUnderwaterY) {
          float depth = clamp((uUnderwaterY - vWorldPos.y) / 3.4, 0.0, 1.0);
          vec3 shallowTint = mix(vec3(0.14, 0.72, 0.80), vec3(0.05, 0.24, 0.44), uNightFactor * 0.75);
          vec3 deepTint = vec3(0.03, 0.16, 0.36);
          vec3 seaTint = mix(shallowTint, deepTint, depth);
          col = mix(col, seaTint * (0.44 + 0.56 * (1.0 - uNightFactor * 0.62)), depth * 0.66);
        }

        // Gentle atmospheric perspective fog
        if (uFogDensity > 0.0) {
          float distCam = length(uCamPos - vWorldPos);
          float fog = 1.0 - exp(-pow(max(0.0, distCam - uFogStart) * uFogDensity, 1.7));
          col = mix(col, pow(uFogColor, vec3(2.2)), clamp(fog, 0.0, 0.92));
        }

        if (uDiorama && vWorldPos.y < -0.57) {
          vec3 paper=vec3(0.91,0.84,0.72);
          float contactShadow=(1.0-lit)*0.36*(1.0-smoothstep(13.0,17.5,length(vWorldPos.xz)));
          fragColor=vec4(paper*(1.0-contactShadow),1.0);
          return;
        }
        vec3 finish = filmColor(col, mix(0.94, 1.17, uNightFactor));
        if (uVoxelOpacity < 1.0) finish = mix(finish, vec3(0.96,0.93,0.88), 0.76);
        float opacity=uVoxelOpacity < 1.0 ? uVoxelOpacity * clamp(emissive*1.6,0.06,1.0) : 1.0;
        fragColor = vec4(finish, opacity);
      }`
    );

    // Crystal Turquoise Water Shader with Voxel Shimmer Tiles, Shoreline Foam & Golden Lantern Reflections!
    waterProg = createProgram(
      `#version 300 es
      layout(location=0) in vec3 aPos;
      layout(location=1) in vec3 aNorm;
      layout(location=2) in vec3 aColor;
      layout(location=3) in vec4 aMeta; // x: water type, y: foam, z: sea depth
      uniform mat4 uVP;
      uniform mat4 uLightVP;
      uniform float uTime;
      out vec3 vWorldPos;
      out vec3 vNorm;
      out vec3 vColor;
      out vec4 vMeta;
      out vec4 vShadowPos;
      void main() {
        vec3 p = aPos;
        if (aMeta.x < 0.5) {
          p.y += sin(p.x * 0.16 + uTime * 1.2) * 0.055 + cos(p.z * 0.14 - uTime * 0.95) * 0.045;
        } else if (aMeta.x < 1.5) {
          p.y += sin(p.x * 0.55 + p.z * 0.55 - uTime * 2.2) * 0.020;
        }
        vWorldPos = p;
        vNorm = aNorm;
        vColor = aColor;
        vMeta = aMeta;
        vShadowPos = uLightVP * vec4(p + vec3(0.0, 0.035, 0.0), 1.0);
        gl_Position = uVP * vec4(p, 1.0);
      }`,
      `#version 300 es
      precision highp float;
      in vec3 vWorldPos;
      in vec3 vNorm;
      in vec3 vColor;
      in vec4 vMeta;
      in vec4 vShadowPos;
      uniform vec3 uCamPos;
      uniform vec3 uSunDir;
      uniform vec3 uSunColor;
      uniform vec3 uSkyColor;
      uniform vec3 uFogColor;
      uniform float uFogStart;
      uniform float uFogDensity;
      uniform float uNightFactor;
      uniform float uTime;
      uniform vec4 uShoreIslands[4];
      uniform int uShoreIslandCount;
      uniform float uWinterFactor;
      uniform int uNumLights;
      uniform vec4 uLightPosRad[${MAX_LIGHTS}];
      uniform vec4 uLightColInt[${MAX_LIGHTS}];
      out vec4 fragColor;

      ${shadowShader}
      ${filmShader}
      ${fixtureShader}

      float waterThread(float a, float b) {
        float v=max(0.0,sin(a+sin(b)*1.13));
        v*=v;v*=v;return v*v;
      }

      void main() {
        float wType = vMeta.x;
        float foamEdge = vMeta.y;
        if(wType<0.5 && vMeta.z>0.99) {
          float d=length(uCamPos-vWorldPos);
          if(d>430.0){
            float farFade=1.0-smoothstep(430.0,920.0,d);
            float ripple=mix(0.5,0.5+0.5*sin(vWorldPos.x*0.096+vWorldPos.z*0.13-uTime*0.49),farFade);
            vec3 deep=mix(vec3(0.075,0.22,0.35),uSkyColor,0.50+0.10*ripple);
            deep*=1.0-uNightFactor*0.42;
            float fog=1.0-exp(-max(0.0,d-uFogStart)*uFogDensity);
            fragColor=vec4(mix(deep,uFogColor,fog),0.96);
            return;
          }
        }
        if (wType > 1.5 && wType < 2.5) {
          // Quantized white ribbons move downward on the static waterfall surface.
          float lane=floor((vWorldPos.x+vWorldPos.z*0.33)*8.0)*0.125;
          float streak=waterThread(floor(vWorldPos.y*5.0)*0.55+uTime*6.2+lane*11.0,lane*13.7);
          float light=0.81+0.19*max(0.0,dot(vNorm,normalize(uSunDir)));
          vec3 blue=mix(vec3(0.16,0.60,0.74),vec3(0.39,0.83,0.88),0.5+0.5*sin(lane*27.0));
          vec3 fall=mix(blue,vec3(0.92,0.99,1.0),streak*0.91);
          fall *= light * (1.0-uNightFactor*0.27);
          float fog=1.0-exp(-max(0.0,length(uCamPos-vWorldPos)-uFogStart)*uFogDensity);
          fragColor=vec4(mix(fall,uFogColor,fog),0.96);
          return;
        }
        vec3 V = normalize(uCamPos - vWorldPos);
        vec3 L = normalize(uSunDir);
        vec2 wp = vWorldPos.xz;
        float camDist = length(uCamPos - vWorldPos);
        float hiFreqFade = 1.0 - smoothstep(95.0, 260.0, camDist);
        float midFreqFade = 1.0 - smoothstep(220.0, 425.0, camDist);

        float wave1 = sin(wp.y * 0.30 + sin(wp.x * 0.15 + uTime * 0.55) * 1.4 - uTime * 1.15);
        float wave2 = sin(wp.x * 0.24 - wp.y * 0.20 + uTime * 0.85);
        float ripple = (wave1 * 0.60 + wave2 * 0.40) * midFreqFade;
        vec3 N = normalize(vNorm + vec3(wave2 * 0.036, 0.0, wave1 * 0.044) * midFreqFade);

        float smallWave = sin(wp.x * 1.67 + wp.y * 0.54 + wave1 * 1.4 - uTime * 1.7) * hiFreqFade;
        N = normalize(N + vec3(0.014 * smallWave, 0.0, 0.021 * smallWave));
        float thread = waterThread(wp.x * 1.20 - wp.y * 1.84 - uTime * 1.48, wp.x * 0.67 + wp.y * 0.36)
          * (0.42 + 0.58 * max(0.0, ripple)) * hiFreqFade;
        float caustic = waterThread(wp.x * 0.76 + wp.y * 1.38 + uTime * 0.62, wp.x * 0.93 - wp.y * 0.49)
          * waterThread(wp.x * 1.48 - wp.y * 0.82 - uTime * 0.7, wp.y * 0.70) * hiFreqFade;
        float depth = 0.0;
        float foam = 0.0;
        float night = smoothstep(0.11, 0.77, uNightFactor);
        vec3 baseCol = pow(vColor, vec3(2.2));
        float alpha = 0.76;

        if (wType > 5.5) {
          baseCol = mix(vec3(0.035,0.44,0.41),vec3(0.045,0.66,0.63),0.46+ripple*0.23);
          baseCol += vec3(0.04,0.13,0.12)*(caustic+thread*0.53);
          foam = smoothstep(0.60,0.91,foamEdge+thread*0.29);
          alpha = 0.69 + smoothstep(0.50,0.91,foam)*0.18;
        } else if (wType > 4.5) {
          baseCol = mix(vec3(0.04,0.39,0.34),vec3(0.18,0.69,0.61),0.52+ripple*0.15);
          baseCol += vec3(0.07,0.12,0.09)*(caustic*0.9+thread*0.3);
          alpha = 0.65 + pow(1.0-max(dot(N,V),0.0),3.0)*0.12;
        } else if (wType > 2.5 && wType < 3.5) {
          baseCol = mix(vec3(0.17, 0.55, 0.53), vec3(0.51, 0.74, 0.71), ripple * 0.15 + 0.4);
          alpha = 0.84;
        } else {
          if (wType < 0.5) {
            depth = vMeta.z;
            for (int i = 0; i < 4; i++) {
              if (i >= uShoreIslandCount) break;
              vec4 isle = uShoreIslands[i];
              vec2 delta = abs(wp - isle.xy);
              if (delta.x < isle.z + 30.0 && delta.y < isle.w + 30.0) {
                float radial = length(delta / isle.zw);
                depth = min(depth, smoothstep(0.96, 1.62, radial));
              }
            }
            vec3 shore = mix(vec3(0.025, 0.58, 0.39), vec3(0.065, 0.49, 0.58), uWinterFactor);
            vec3 lagoon = vec3(0.016, 0.29, 0.46);
            vec3 openSea = vec3(0.009, 0.064, 0.23);
            baseCol = mix(shore, lagoon, smoothstep(0.0, 0.58, depth));
            baseCol = mix(baseCol, openSea, smoothstep(0.26, 1.0, depth));
            alpha = mix(0.62, 0.96, smoothstep(0.0, 1.0, depth));
          } else if (wType > 3.5) {
            baseCol = vec3(0.064, 0.33, 0.23) * (1.0 + ripple * 0.07);
            alpha = mix(0.38, 0.64, night);
          } else {
            baseCol = mix(vec3(0.034, 0.55, 0.47), vec3(0.022, 0.32, 0.40), 0.34 + ripple * 0.12);
            alpha = mix(0.61, 0.85, night);
          }
          float lap = sin(uTime * 2.1 - wp.x * 1.4 - wp.y * 1.7) * 0.10 * hiFreqFade;
          float crest = waterThread(wp.x * 2.2 + wp.y * 2.8 - uTime * 2.55, wp.x * 1.19 - wp.y * 0.72) * hiFreqFade;
          foam = smoothstep(0.57, 0.93, foamEdge + lap + 0.30 * crest) * smoothstep(0.31, 0.52, foamEdge);
          baseCol += vec3(0.015, 0.084, 0.064) * (thread * 0.50 + caustic) * (1.0 - depth) * (1.0 - night);
          alpha = mix(alpha, 0.96, foam);
        }

        float fres = pow(1.0 - max(dot(N, V), 0.0), 4.5);
        float facing = max(dot(N, L), 0.0);
        float visibility = sceneShadow(vShadowPos, facing);
        float gloss = pow(max(dot(N, normalize(L + V)), 0.0), 54.0);
        float sparkle = gloss * (0.075 + 0.48 * thread + 0.30 * max(0.0, smallWave)) * visibility;
        vec3 light = mix(vec3(0.30, 0.42, 0.51), vec3(0.085, 0.16, 0.29), night)
          + uSunColor * (0.15 + facing * 0.58 * visibility);
        vec3 reflectedSky = pow(uSkyColor, vec3(2.2)) * mix(0.36, 0.44, night);
        float duskGlow = smoothstep(0.10, 0.55, uNightFactor) * (1.0 - smoothstep(0.65, 0.98, uNightFactor));
        vec3 skyReflCol = reflectedSky * (1.0 + vec3(0.45, 0.22, 0.08) * duskGlow * midFreqFade);
        float reflMix = clamp(fres * mix(0.68, 0.82, midFreqFade) + ((wType > 0.5) ? 0.09 * midFreqFade : 0.0), 0.0, 0.88);
        vec3 col = mix(baseCol * light, skyReflCol, reflMix) + uSunColor * sparkle;
        vec3 crestColor = mix(vec3(0.86, 0.94, 0.96), vec3(0.24, 0.40, 0.58), night);
        col = mix(col, crestColor * mix(0.62, 1.0, visibility), foam * 0.91);

        if (wType < 1.5 || wType > 2.5) {
          vec3 lampA = clockLight(vWorldPos + vec3(0.0, 0.55, 0.0));
          vec3 lampB = clockLight(vWorldPos + vec3(N.x * 4.5, 1.35, N.z * 4.5));
          vec3 reflectedLamps = (lampA * 0.62 + lampB * 0.38) * vec3(1.26, 0.90, 0.46);
          float lampBand = 0.30 + 0.56 * thread + 0.24 * max(0.0, ripple);
          float thermalBoost = (wType > 2.5) ? 1.68 : 1.05;
          col += (reflectedLamps / (1.0 + reflectedLamps * 0.60)) * lampBand * thermalBoost * midFreqFade;
        }
        if ((wType < 1.5 || wType > 2.5) && uNumLights > 0 && night > 0.03) {
          vec3 reflAcc = vec3(0.0);
          float wBand = pow(0.5 + 0.5 * sin(wp.y * 2.1 - uTime * 2.5 + wave1 * 1.6), 2.6);
          float shimmer = mix(0.20, 0.20 + 0.80 * wBand * (0.45 + 0.55 * thread), hiFreqFade);
          for (int i = 0; i < ${MAX_LIGHTS}; i++) {
            if (i >= uNumLights) break;
            vec3 lp = uLightPosRad[i].xyz;
            float rad = uLightPosRad[i].w * 1.05;
            float distXZ = length(wp - lp.xz);
            if (distXZ < rad) {
              vec3 reflDir = normalize(vec3(lp.x - vWorldPos.x, max(lp.y - vWorldPos.y, 2.0), lp.z - vWorldPos.z));
              vec3 Hr = normalize(reflDir + V);
              float spec = pow(max(dot(N, Hr), 0.0), 20.0);
              float att = clamp(1.0 - distXZ / rad, 0.0, 1.0);
              att = att * att;
              vec3 goldCol = mix(uLightColInt[i].rgb, vec3(1.0, 0.66, 0.20), 0.62);
              reflAcc += goldCol * min(uLightColInt[i].w, 1.9) * (att * 0.32 * shimmer + spec * att * 0.95 * wBand);
            }
          }
          reflAcc = reflAcc / (1.0 + reflAcc * 0.95);
          col += reflAcc * mix(0.14, 1.05, smoothstep(0.14, 0.68, uNightFactor)) * midFreqFade;
        }

        if (wType > 2.5 && wType < 3.5) col += vec3(0.14, 0.48, 0.54) * (uNightFactor * 0.72 + uWinterFactor * 0.25);

        float distCam = length(uCamPos - vWorldPos);
        float fog = (uFogDensity > 0.0) ? (1.0 - exp(-pow(max(0.0, distCam - uFogStart) * uFogDensity, 1.65))) : 0.0;
        float edgeFade = smoothstep(780.0, 1450.0, length(wp - uCamPos.xz));
        fog = clamp(max(fog, edgeFade), 0.0, 0.98);
        col = mix(col, pow(uFogColor, vec3(2.2)), fog);
        alpha = mix(alpha, 1.0, smoothstep(0.45, 0.95, fog));
        fragColor = vec4(filmColor(col, 0.92), alpha);
      }`
    );

    // Serene Japanese Archipelago Sky Dome with Layered Misty Horizon Mountains, Sunset Glow & Starlight
    skyProg = createProgram(
      `#version 300 es
      const vec2 verts[3] = vec2[](vec2(-1.0,-1.0), vec2(3.0,-1.0), vec2(-1.0,3.0));
      out vec2 vNDC;
      void main() { vNDC = verts[gl_VertexID]; gl_Position = vec4(vNDC, 0.9999, 1.0); }`,
      `#version 300 es
      precision highp float;
      in vec2 vNDC;
      uniform mat4 uInvVP;
      uniform vec3 uCamPos;
      uniform vec3 uSunDir;
      uniform vec3 uSkyTop;
      uniform vec3 uSkyHorizon;
      uniform vec3 uSunDiscCol;
      uniform float uNightFactor;
      uniform float uTime;
      uniform float uWinterFactor;
      uniform bool uInterior;
      out vec4 fragColor;

      float hash21(vec2 p) {
        p = fract(p * vec2(123.34, 456.21));
        p += dot(p, p + 45.32);
        return fract(p.x * p.y);
      }

      void main() {
        if (uInterior) {
          fragColor=vec4(0.91,0.84,0.72,1.0);
          return;
        }
        vec4 wp = uInvVP * vec4(vNDC, 1.0, 1.0);
        vec3 dir = normalize(wp.xyz / wp.w - uCamPos);
        vec3 col = mix(uSkyHorizon, uSkyTop, pow(clamp(dir.y * 1.48 + 0.05, 0.0, 1.0), 0.60));

        float sunAmt = max(dot(dir, normalize(uSunDir)), 0.0);
        col += uSunDiscCol * pow(sunAmt, 9.0) * 0.38;
        col += uSunDiscCol * smoothstep(0.995, 0.998, sunAmt) * 1.05;

        float az = atan(dir.z, dir.x), el = asin(clamp(dir.y, -1.0, 1.0));

        // 1) Surreal Giant Ethereal Day-and-Night Moon & Twin Pale Celestial Orb (幻想の昼月と双子星)
        vec3 moonDir = normalize(vec3(-0.34, 0.29, -0.89));
        float mAmt = max(dot(dir, moonDir), 0.0);
        float moonHalo = pow(mAmt, 14.0) * (0.16 + 0.34 * uNightFactor);
        float moonDisc = smoothstep(0.9920, 0.9945, mAmt);
        // Subtle crescent shadow offset for poetic fantasy sky!
        vec3 cresDir = normalize(moonDir + vec3(0.055, 0.025, 0.0));
        float cresMask = 1.0 - smoothstep(0.9922, 0.9950, max(dot(dir, cresDir), 0.0)) * (0.55 - uNightFactor * 0.25);
        col += mix(vec3(0.84, 0.94, 1.0), vec3(0.76, 0.92, 1.0), uNightFactor) * moonHalo;
        col += vec3(1.0, 0.98, 0.90) * moonDisc * cresMask * (0.06 + 0.95 * uNightFactor);

        // 4) Rich Twinkling Starfield & Milky Way Glow at Twilight / Night
        if (uNightFactor > 0.10 && dir.y > -0.02) {
          vec2 stUV = floor(vec2(az, el) * 155.0);
          float st = hash21(stUV);
          if (st > 0.974) {
            float tw = 0.52 + 0.48 * sin(uTime * 3.4 + st * 140.0);
            col += mix(vec3(0.84, 0.96, 1.0), vec3(1.0, 0.92, 0.76), fract(st * 37.0)) * tw * 1.25 * uNightFactor * smoothstep(-0.01, 0.08, dir.y);
          }
        }

        // Layered Distant Japanese Archipelago Mountain Silhouettes (遠山の霞)
        if (dir.y > -0.025 && dir.y < 0.19) {
          float mFar = 0.036 + 0.042 * max(0.0, sin(az * 2.2 + 0.7)) + 0.022 * max(0.0, cos(az * 5.8 - 1.0)) + 0.010 * sin(az * 12.0);
          float volcano = 0.17*exp(-5.8*abs(atan(sin(az-1.62),cos(az-1.62))));
          mFar = max(mFar,min(0.154,volcano));
          float mNear = 0.016 + 0.026 * max(0.0, sin(az * 3.9 - 0.7)) + 0.012 * max(0.0, cos(az * 8.6 + 0.5));
          vec3 farCol = mix(mix(vec3(0.50, 0.62, 0.84), uSkyHorizon, 0.52), vec3(0.09, 0.13, 0.30), uNightFactor);
          vec3 nearCol = mix(mix(vec3(0.38, 0.54, 0.76), uSkyHorizon, 0.34), vec3(0.06, 0.10, 0.24), uNightFactor);
          float snowMask = smoothstep(mFar - 0.018, mFar - 0.002, dir.y) * (0.26 + uWinterFactor * 0.70);
          farCol = mix(farCol, mix(vec3(0.96, 0.97, 1.0), vec3(0.46, 0.54, 0.78), uNightFactor), snowMask);
          float farA = smoothstep(mFar + 0.004, mFar - 0.004, dir.y) * smoothstep(-0.020, 0.002, dir.y);
          float nearA = smoothstep(mNear + 0.003, mNear - 0.003, dir.y) * smoothstep(-0.020, 0.002, dir.y);
          col = mix(col, farCol, farA * 0.76);
          col = mix(col, nearCol, nearA * 0.82);
        }
        fragColor = vec4(col, 1.0);
      }`
    );

    // Hardware-Instanced Living Citizens Shader (Walk, Sit, Work/Stall-Tend, Onsen Soak, Ashiyu Footbath)
    crowdProg = createProgram(
      `#version 300 es
      layout(location=0) in vec3 aPos;
      layout(location=1) in vec3 aNorm;
      layout(location=2) in vec2 aPartCol;
      layout(location=3) in vec4 iPosYaw;
      layout(location=4) in vec4 iColScale;
      layout(location=5) in vec4 iAnimMeta; // Gait phase, mode + seat blend/4, hat, outfit
      layout(location=6) in vec4 iAccent;   // Obi RGB, hairstyle
      layout(location=7) in vec4 iLook;     // Deck slope, gait/gesture, handheld item, skin + paper indexes
      uniform mat4 uVP;
      uniform float uTime;
      out vec3 vWorldPos;
      out vec3 vNorm;
      flat out vec3 vColor;
      flat out float vShadow;
      flat out float vEmit;

      const vec3 paper[6]=vec3[6](vec3(.682,.298,.345),vec3(.22,.384,.52),vec3(.33,.49,.41),
        vec3(.475,.337,.533),vec3(.79,.57,.26),vec3(.302,.510,.565));
      const vec3 skinPalette[4]=vec3[4](vec3(.957,.81,.69),vec3(.894,.714,.584),vec3(.77,.557,.431),vec3(.973,.843,.741));
      const vec3 cloth=vec3(.97,.917,.843);
      const vec3 rose=vec3(.87,.58,.58);

      void rot(inout vec2 v,float a) {
        float c=cos(a),s=sin(a);
        v=mat2(c,s,-s,c)*v;
      }

      void main() {
        int part=int(aPartCol.x), mat=int(aPartCol.y);
        int mode=int(iAnimMeta.y), hat=int(iAnimMeta.z), style=int(iAnimMeta.w), hair=int(iAccent.w);
        int accessory=int(iLook.z), palette=int(iLook.w);
        bool soaking=mode==3, legs=part==1||part==2, arms=part==3||part==4;
        bool carryingUmbrella=accessory==1 || accessory==3, carryingLantern=accessory==2 || accessory==3;
        bool hidingHeadwear=(hat==0 && (mat==10||mat==11)) || (hat==4&&mat==11);
        if (hidingHeadwear || (soaking && part!=0 && part!=5) || (soaking && part==0 && mat!=0) ||
          (part==6 && !carryingUmbrella) || (part==7 && !carryingLantern) || (part==8 && accessory!=4) ||
          (mat==18 && style!=3 && style!=4) || (mat==19 && style!=7) || (mat==20 && style!=6) ||
          (mat==24 && hair!=4) || (mat==22 && hair==4) || (mat==15 && mode==4) ||
          (mat==12 && (hat!=0 || hair==2 || hair==3 || hair==4 || hair==5)) ||
          (mat==25 && hair!=1 && hair!=2 && hair!=3 && hair!=6)) {
          vColor=vec3(0); vShadow=0.; vEmit=0.; vWorldPos=vec3(0); vNorm=vec3(0,1,0);
          gl_Position=vec4(2.,2.,2.,1.); return;
        }
        vec3 p=aPos, n=aNorm;
        float key=float(palette)*1.31+iPosYaw.x*0.12;
        int gesture=int(iLook.y*0.5);
        float motion=mod(iLook.y,2.);
        float stride=sin(iAnimMeta.x)*motion;
        bool watching=gesture==1||gesture==2;
        bool clapping=gesture==2&&sin(uTime*2.15+key)>-.38;

        float sit=fract(iAnimMeta.y)*4.;
        float effort=sin(uTime*5.1+key);
        float tilt=mode==5?.09+effort*.064:mode==6?.24*pow(.5-.5*cos(uTime*2.5+key),2.):.063*motion;
        float bob=(1.-cos(iAnimMeta.x*2.))*.023*motion + (1.-motion)*sin(uTime*2.16+key)*.014;
        float roll=stride*.068;
        if (mat==25) {
          float side=sign(p.x);
          if (hair==3) p.y+=.095; 
          else if(hair==2 || hair==6) {p.y=1.78+(p.y-1.972)*1.65;p.z-=.083;p.x=side*.293+(p.x-side*.33)*.75;}
          else {p.y-=.023;p.z-=.102;p.x*=.87;}
        }
        if (mat==12) {
          if (hair==0) {p.x*=.57;p.y+=.010;}
          if (hair==6) {p.x*=.77;p.y=1.52+(p.y-2.144)*1.85;p.z-=.29;}
        }
        if (mat==10 || mat==11) {
          if(hat==2 && mat==11) {p.x*=.9;p.z*=.86;}
          if(hat==3) {p.xz*=mat==10?.675:.86;p.y=2.16+(p.y-2.16)*1.38;}
          if(hat==4) {p.xz*=.665;p.y-=.118;}
          if(hat==5) {p.xz*=mat==10?.46:.55;p.y=2.11+(p.y-2.11)*2.25;}
          if(hat==6) {p.xz*=.52;p.y-=.11;}
        }
        if (legs) {
          float step=(part==1?-1.:1.)*stride, h=max(0.,-step)*.112;
          p.z+=step*.21+sit*.285;
          p.y+=h;
          if (mat==23 || mat==15) p.y-=sit*(mode==4?.29:.37);
          else {p.y=.373-sit*.387+(p.y-.37)*(1.-sit*.54)+h*.49;}
          p.y += p.z*iLook.x*(1.-smoothstep(.1,.63,p.y))*(1.-sit);
        }
        if (arms) {
          float side=part==3?-1.:1.;
          float held=part==4 && carryingUmbrella ? -1.16 : ((part==3 && carryingLantern) || (part==4&&accessory==4))?-.52:-sit*.85;
          float action=clapping?-.94-sin(uTime*8.)*.16:gesture==3?-.52+effort*.37:gesture==4&&part==4? -1.2+effort*.25:0.;
          float angle=side*stride*.65+held+action+(mode==5?effort*.32:0.);
          p.y-=1.163;
          rot(p.yz,angle);
          rot(n.yz,angle);
          p.y+=1.163;
        }
        if (part==5) {
          float gaze=(1.-motion)*sin(uTime*.98+key)*.24;
          if(watching) {
            p.y-=1.756; rot(p.yz,-.27); rot(n.yz,-.27); p.y+=1.756;
          }
          p.z+=.012;
          rot(p.xz,-gaze); rot(n.xz,-gaze);
          p.z-=.012;
        }
        if (part<=5 && !legs) {
          p.y-=.84;
          rot(p.yz,tilt);
          rot(n.yz,tilt);
          rot(p.xy,roll);
          rot(n.xy,roll);
          p.y+=.84-.41*sit+bob;
        } else if (part>=6 && part<=8) {
          p.y+=bob;
          p.z+=stride*.027;
        } else if(part==9) p.y+=p.z*iLook.x;
        if (soaking) {
          if(part==0) p.y=.37+(p.y-1.03)*.52;
          else p.y-=.99;
        }

        vec3 sc=skinPalette[palette%4], col=iColScale.rgb;
        if (mat==1) col=iAccent.rgb;
        else if (mat==2) col=style==5?vec3(.66,.25,.21):(part==0||style==2)?iColScale.rgb:vec3(.24,.27,.34);
        else if (mat==3 || (mat==23 && mode==4) || soaking && part==0) col=sc;
        else if (mat==4 || mat==12 || mat==25) col=hair==4?vec3(.79,.77,.73):vec3(.24,.174,.187);
        else if (mat==5) col=vec3(.15,.09,.13);
        else if (mat==6) col=mix(sc,rose,.57);
        else if (mat==7 || mat==23 || mat==24) col=cloth;
        else if (mat==9 || mat==15) col=vec3(.37,.23,.17);
        else if (mat==10 || mat==11) {
          col=hat==3?iAccent.rgb:hat==5?vec3(.18,.15,.19):hat==4||hat==6?cloth:
            hat==2&&mat==10?vec3(.62,.36,.25):vec3(.83,.68,.43);
        }
        else if (mat==16) col=paper[palette/4]*(aPos.y>2.69?1.14:1.);
        else if (mat==17) col=vec3(1.,.72,.38);
        else if (mat==18) col=style==4?vec3(.57,.35,.24):vec3(.21,.26,.36);
        else if (mat==19) col=iAccent.rgb;
        else if (mat==20) col=vec3(.67,.48,.29);
        else if (mat==22) col=vec3(.60,.32,.37);
        if (style==7 && arms && mat==0) col=vec3(.255,.294,.376);
        p*=iColScale.w;
        float c=cos(iPosYaw.w),s=sin(iPosYaw.w);
        vWorldPos=iPosYaw.xyz+vec3(p.x*c+p.z*s,p.y,-p.x*s+p.z*c);
        vNorm=vec3(n.x*c+n.z*s,n.y,-n.x*s+n.z*c);
        vColor=col;
        vShadow=part==9?1.:0.;
        vEmit=mat==17?1.:0.;
        gl_Position=uVP*vec4(vWorldPos,1.);
      }`,
      `#version 300 es
      precision highp float;
      in vec3 vWorldPos;
      in vec3 vNorm;
      flat in vec3 vColor;
      flat in float vShadow;
      flat in float vEmit;
      uniform vec3 uCamPos;
      uniform vec3 uSunDir;
      uniform vec3 uSunColor;
      uniform vec3 uSkyColor;
      uniform vec3 uGroundColor;
      uniform vec3 uFogColor;
      uniform float uFogStart;
      uniform float uFogDensity;
      uniform float uNightFactor;
      out vec4 fragColor;
      ${filmShader}
      void main() {
        if (vShadow > 0.5) {
          fragColor = vec4(0.10, 0.12, 0.16, 0.28);
          return;
        }
        vec3 N = normalize(vNorm);
        vec3 L = normalize(uSunDir);
        vec3 base = pow(vColor, vec3(2.2));
        float ndotl = max(dot(N, L), 0.0);
        vec3 amb = mix(uGroundColor, uSkyColor, N.y * 0.5 + 0.5) * 0.95;
        vec3 col = base * (amb + uSunColor * (ndotl * 0.84 + 0.14)) + base * (uNightFactor * 0.24);
        col += vEmit * vec3(1.08,0.49,0.16) * smoothstep(0.16,0.74,uNightFactor);
        float distCam = length(uCamPos - vWorldPos);
        if (uFogDensity > 0.0) {
          float fog = 1.0 - exp(-pow(max(0.0, distCam - uFogStart) * uFogDensity, 1.7));
          col = mix(col, pow(uFogColor, vec3(2.2)), clamp(fog, 0.0, 0.92));
        }
        fragColor = vec4(filmColor(col, 0.96), 1.0);
      }`
    );

    // Shadow Map FBO
    shadowTex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, shadowTex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.DEPTH_COMPONENT24, SHADOW_SIZE, SHADOW_SIZE, 0, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, null);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    shadowFBO = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, shadowFBO);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, shadowTex, 0);
    gl.drawBuffers([gl.NONE]);
    gl.readBuffer(gl.NONE);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);

    staticMesh = createMeshBuffers(true);
    interiorMesh = createMeshBuffers();
    indoorWalls = {north:createMeshBuffers(),west:createMeshBuffers()};
    indoorWater = createMeshBuffers();
    indoorSteam = createMeshBuffers();
    dynamicMesh = createMeshBuffers();
    waterMesh = createMeshBuffers();
    crowdMesh = createInstancedCrowdMesh();
    movingBoxes = initMovingBoxes();
    luminousBoxes=initMovingBoxes(luminousBoxData.byteLength);

    const uLoc = (prog, names) => {
      const o = {};
      for (const n of names) o[n] = gl.getUniformLocation(prog, n);
      return o;
    };
    U_SH = uLoc(shadowProg, ['uLightVP']);
    U_VOX = uLoc(voxelProg, [
      'uVP', 'uLightVP', 'uShadowMap', 'uShadowParams', 'uCamPos', 'uSunDir', 'uSunColor',
      'uSkyColor', 'uGroundColor', 'uFogColor', 'uNightFactor', 'uFogStart',
      'uFogDensity', 'uUnderwaterY', 'uVoxelOpacity', 'uMovingBoxes', 'uDiorama', 'uSeasonWeights', 'uNumLights', 'uLightPosRad', 'uLightColInt', ...fixtureUniforms,
    ]);
    U_WAT = uLoc(waterProg, [
      'uVP', 'uLightVP', 'uShadowMap', 'uShadowParams', 'uCamPos', 'uSunDir', 'uSunColor', 'uSkyColor', 'uFogColor',
      'uFogStart', 'uFogDensity', 'uNightFactor', 'uTime', 'uShoreIslands[0]', 'uShoreIslandCount',
      'uWinterFactor', 'uNumLights', 'uLightPosRad', 'uLightColInt', ...fixtureUniforms,
    ]);
    U_SKY = uLoc(skyProg, [
      'uInvVP', 'uCamPos', 'uSunDir', 'uSkyTop', 'uSkyHorizon',
      'uSunDiscCol', 'uNightFactor', 'uTime', 'uWinterFactor', 'uInterior',
    ]);
    U_CROWD = uLoc(crowdProg, [
      'uVP', 'uTime', 'uCamPos', 'uSunDir', 'uSunColor',
      'uSkyColor', 'uGroundColor', 'uFogColor', 'uFogStart', 'uFogDensity', 'uNightFactor',
    ]);

    // Lightweight 1/4-Res Bloom & Miniature Film Post-Process Shaders (Fullscreen Triangle, zero VBO)
    const postVS = `#version 300 es
      const vec2 verts[3] = vec2[](vec2(-1.0,-1.0), vec2(3.0,-1.0), vec2(-1.0,3.0));
      out vec2 vUV;
      void main() {
        vec2 p = verts[gl_VertexID];
        vUV = p * 0.5 + 0.5;
        gl_Position = vec4(p, 0.0, 1.0);
      }`;

    bloomExtractProg = createProgram(postVS, `#version 300 es
      precision highp float;
      in vec2 vUV;
      uniform sampler2D uSceneTex;
      uniform vec2 uInvSize;
      uniform float uThreshold;
      uniform float uNightFactor;
      out vec4 fragColor;
      vec3 sampleLin(vec2 uv) {
        vec3 s = texture(uSceneTex, clamp(uv, vec2(0.001), vec2(0.999))).rgb;
        return pow(max(s, vec3(0.0)), vec3(2.2));
      }
      void main() {
        vec2 o = uInvSize * 1.25;
        vec3 c = (sampleLin(vUV + vec2(-o.x, -o.y)) + sampleLin(vUV + vec2(o.x, -o.y))
                + sampleLin(vUV + vec2(-o.x,  o.y)) + sampleLin(vUV + vec2(o.x,  o.y))) * 0.25;
        float lum = dot(c, vec3(0.2126, 0.7152, 0.0722));
        float warmGlow = max(0.0, c.r - c.b * 0.82) * (0.28 + 0.22 * uNightFactor);
        float energy = lum + warmGlow;
        float knee = 0.28;
        float soft = clamp(energy - uThreshold + knee, 0.0, 2.0 * knee);
        float contrib = max(energy - uThreshold, (soft * soft) / (4.0 * knee + 0.0001));
        vec3 tint = mix(vec3(1.0), vec3(1.22, 0.88, 0.46), smoothstep(0.14, 0.72, uNightFactor) * 0.72);
        vec3 bloom = c * (contrib / max(energy, 0.001)) * tint;
        fragColor = vec4(min(bloom, vec3(3.0)), 1.0);
      }`);

    bloomBlurProg = createProgram(postVS, `#version 300 es
      precision highp float;
      in vec2 vUV;
      uniform sampler2D uTex;
      uniform vec2 uTexelStep;
      out vec4 fragColor;
      void main() {
        vec3 sum = texture(uTex, vUV).rgb * 0.22702703;
        vec2 d1 = uTexelStep * 1.38461538;
        vec2 d2 = uTexelStep * 3.23076923;
        sum += (texture(uTex, clamp(vUV + d1, vec2(0.001), vec2(0.999))).rgb
              + texture(uTex, clamp(vUV - d1, vec2(0.001), vec2(0.999))).rgb) * 0.31621622;
        sum += (texture(uTex, clamp(vUV + d2, vec2(0.001), vec2(0.999))).rgb
              + texture(uTex, clamp(vUV - d2, vec2(0.001), vec2(0.999))).rgb) * 0.07027027;
        fragColor = vec4(sum, 1.0);
      }`);

    postCompositeProg = createProgram(postVS, `#version 300 es
      precision highp float;
      in vec2 vUV;
      uniform sampler2D uSceneTex;
      uniform sampler2D uBloomTex;
      uniform vec2 uInvSize;
      uniform float uBloomIntensity;
      uniform float uVignette;
      out vec4 fragColor;
      void main() {
        vec3 c = texture(uSceneTex, vUV).rgb;
        // Subtle Contrast-Adaptive Sharpening (CAS) after 4x MSAA for razor-sharp distant roofs & lattices
        vec3 n = texture(uSceneTex, vUV + vec2(0.0, uInvSize.y)).rgb;
        vec3 s = texture(uSceneTex, vUV - vec2(0.0, uInvSize.y)).rgb;
        vec3 e = texture(uSceneTex, vUV + vec2(uInvSize.x, 0.0)).rgb;
        vec3 w = texture(uSceneTex, vUV - vec2(uInvSize.x, 0.0)).rgb;
        vec3 mn = min(c, min(min(n, s), min(e, w)));
        vec3 mx = max(c, max(max(n, s), max(e, w)));
        vec3 blur = (n + s + e + w) * 0.25;
        vec3 baseSrgb = clamp(c + (c - blur) * 0.22, mn, mx);
        vec3 lin = pow(max(baseSrgb, vec3(0.0)), vec3(2.2));
        vec3 bloom = texture(uBloomTex, vUV).rgb * uBloomIntensity;
        vec3 x = lin + bloom;
        // Soft highlight-preserving ACES shoulder only where bloom adds energy, preserving crisp daytime calibration
        float lum = max(dot(x, vec3(0.2126, 0.7152, 0.0722)), 0.0001);
        vec3 aces = clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0);
        float blendAces = smoothstep(0.75, 1.35, lum) * 0.65;
        vec3 col = mix(min(x, vec3(1.0)), aces, blendAces);
        vec2 p = vUV * 2.0 - 1.0;
        float vig = 1.0 - smoothstep(0.48, 1.42, dot(p, p)) * uVignette;
        col = pow(clamp(col * vig, 0.0, 1.0), vec3(1.0 / 2.2));
        fragColor = vec4(col, 1.0);
      }`);

    U_BEXT = uLoc(bloomExtractProg, ['uSceneTex', 'uInvSize', 'uThreshold', 'uNightFactor']);
    U_BBLUR = uLoc(bloomBlurProg, ['uTex', 'uTexelStep']);
    U_POST = uLoc(postCompositeProg, ['uSceneTex', 'uBloomTex', 'uInvSize', 'uBloomIntensity', 'uVignette']);

    // Use RGBA8 for 2x lower GPU memory bandwidth on iPhone while enabling free hardware 4x MSAA!
    postColorFmt = 'rgba8';
    return true;
  }

  function destroyPostBuffers() {
    if (!gl) return;
    if (sceneMsaaFBO) gl.deleteFramebuffer(sceneMsaaFBO);
    if (sceneMsaaColorRB) gl.deleteRenderbuffer(sceneMsaaColorRB);
    if (sceneMsaaDepthRB) gl.deleteRenderbuffer(sceneMsaaDepthRB);
    if (sceneFBO) gl.deleteFramebuffer(sceneFBO);
    if (sceneTex) gl.deleteTexture(sceneTex);
    if (sceneDepthRB) gl.deleteRenderbuffer(sceneDepthRB);
    if (bloomFBO0) gl.deleteFramebuffer(bloomFBO0);
    if (bloomTex0) gl.deleteTexture(bloomTex0);
    if (bloomFBO1) gl.deleteFramebuffer(bloomFBO1);
    if (bloomTex1) gl.deleteTexture(bloomTex1);
    sceneMsaaFBO = sceneMsaaColorRB = sceneMsaaDepthRB = null;
    sceneFBO = sceneTex = sceneDepthRB = bloomFBO0 = bloomTex0 = bloomFBO1 = bloomTex1 = null;
    postW = postH = 0; postReady = false;
  }

  function ensurePostBuffers(w, h) {
    if (!gl || w < 2 || h < 2) { postReady = false; return false; }
    if (postReady && postW === w && postH === h) return true;
    destroyPostBuffers();

    const makeTex = (tw, th, useHalf) => {
      const t = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texImage2D(
        gl.TEXTURE_2D, 0,
        useHalf ? gl.RGBA16F : gl.RGBA8,
        tw, th, 0, gl.RGBA,
        useHalf ? gl.HALF_FLOAT : gl.UNSIGNED_BYTE,
        null
      );
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      return t;
    };

    const trySetup = (useHalf) => {
      const bw = Math.max(1, w >> 2), bh = Math.max(1, h >> 2);
      sceneTex = makeTex(w, h, useHalf);
      sceneFBO = gl.createFramebuffer();
      gl.bindFramebuffer(gl.FRAMEBUFFER, sceneFBO);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, sceneTex, 0);

      // Hardware 4x MSAA offscreen renderbuffer (virtually free on Apple Silicon tile GPUs, eliminates distant aliasing!)
      let msaaOk = false;
      const maxS = gl.getParameter(gl.MAX_SAMPLES) || 0;
      // 2x MSAA on Retina 2x + CAS sharpening gives razor-sharp edges at 2x lower GPU bandwidth on 5.5M-tri scenes
      const samples = !useHalf && maxS >= 2 ? 2 : 0;
      if (samples >= 2) {
        sceneMsaaColorRB = gl.createRenderbuffer();
        gl.bindRenderbuffer(gl.RENDERBUFFER, sceneMsaaColorRB);
        gl.renderbufferStorageMultisample(gl.RENDERBUFFER, samples, gl.RGBA8, w, h);
        sceneMsaaDepthRB = gl.createRenderbuffer();
        gl.bindRenderbuffer(gl.RENDERBUFFER, sceneMsaaDepthRB);
        gl.renderbufferStorageMultisample(gl.RENDERBUFFER, samples, gl.DEPTH_COMPONENT24, w, h);
        sceneMsaaFBO = gl.createFramebuffer();
        gl.bindFramebuffer(gl.FRAMEBUFFER, sceneMsaaFBO);
        gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, sceneMsaaColorRB);
        gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, sceneMsaaDepthRB);
        if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE) {
          msaaOk = true;
        } else {
          if (sceneMsaaFBO) gl.deleteFramebuffer(sceneMsaaFBO);
          if (sceneMsaaColorRB) gl.deleteRenderbuffer(sceneMsaaColorRB);
          if (sceneMsaaDepthRB) gl.deleteRenderbuffer(sceneMsaaDepthRB);
          sceneMsaaFBO = sceneMsaaColorRB = sceneMsaaDepthRB = null;
        }
      }
      if (!msaaOk) {
        gl.bindFramebuffer(gl.FRAMEBUFFER, sceneFBO);
        sceneDepthRB = gl.createRenderbuffer();
        gl.bindRenderbuffer(gl.RENDERBUFFER, sceneDepthRB);
        gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, w, h);
        gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, sceneDepthRB);
      }
      gl.bindFramebuffer(gl.FRAMEBUFFER, sceneFBO);
      if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) return false;

      bloomTex0 = makeTex(bw, bh, useHalf);
      bloomFBO0 = gl.createFramebuffer();
      gl.bindFramebuffer(gl.FRAMEBUFFER, bloomFBO0);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, bloomTex0, 0);
      if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) return false;

      bloomTex1 = makeTex(bw, bh, useHalf);
      bloomFBO1 = gl.createFramebuffer();
      gl.bindFramebuffer(gl.FRAMEBUFFER, bloomFBO1);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, bloomTex1, 0);
      if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) return false;

      return true;
    };

    let ok = false;
    if (postColorFmt === 'half') {
      ok = trySetup(true);
      if (!ok) {
        destroyPostBuffers();
        postColorFmt = 'rgba8';
      }
    }
    if (!ok) {
      ok = trySetup(false);
      if (!ok) destroyPostBuffers();
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.bindTexture(gl.TEXTURE_2D, null);
    gl.bindRenderbuffer(gl.RENDERBUFFER, null);
    if (ok) { postW = w; postH = h; postReady = true; }
    return ok;
  }

  // Append an oriented architectural/dynamic box with subtle vertical contact-AO gradient for sculptural depth!
  function appendBox(verts, indices, st, cx, cy, cz, sx, sy, sz, yaw, pitch, roll, col, emit = 0, aoBase = 0.96, faces = 63, faceRects = null) {
    if (!col || col.length < 3 ||
        !Number.isFinite(cx) || !Number.isFinite(cy) || !Number.isFinite(cz) ||
        !Number.isFinite(sx) || !Number.isFinite(sy) || !Number.isFinite(sz) ||
        !Number.isFinite(yaw) || !Number.isFinite(pitch) || !Number.isFinite(roll) ||
        !Number.isFinite(col[0]) || !Number.isFinite(col[1]) || !Number.isFinite(col[2])) {
      return;
    }
    const quads=faceRects?Array.from({length:6},(_,f)=>(faces&(1<<f))?(faceRects[f]?.length??1):0).reduce((a,b)=>a+b,0):6;
    if (st.vc + quads * 4 * 13 > verts.length || st.ic + quads * 6 > indices.length) return;
    const cyw = Math.cos(yaw), syw = Math.sin(yaw);
    const cp = Math.cos(pitch), sp = Math.sin(pitch);
    const cr = Math.cos(roll), sr = Math.sin(roll);
    const r00 = cyw * cr + syw * sp * sr, r01 = -cyw * sr + syw * sp * cr, r02 = syw * cp;
    const r10 = cp * sr,                  r11 = cp * cr,                   r12 = -sp;
    const r20 = -syw * cr + cyw * sp * sr,r21 = syw * sr + cyw * sp * cr,  r22 = cyw * cp;

    let vc = st.vc, ic = st.ic, qv = st.qv;
    for (let f = 0; f < 6; f++) {
      if (!(faces & (1 << f))) continue;
      const fd = FACES[f];
      const rectangles=faceRects?.[f]??[null];
      for(const rect of rectangles) {
      const nx = r00 * fd.n[0] + r01 * fd.n[1] + r02 * fd.n[2];
      const ny = r10 * fd.n[0] + r11 * fd.n[1] + r12 * fd.n[2];
      const nz = r20 * fd.n[0] + r21 * fd.n[1] + r22 * fd.n[2];
      for (let k = 0; k < 4; k++) {
        const c = rect ? [...fd.c[k]] : fd.c[k];
        if(rect){let uv=0;for(let ax=0;ax<3;ax++)if(ax!==(f>>1)){
          c[ax]=rect[uv]+c[ax]*(rect[uv+1]-rect[uv]);uv+=2;
        }}
        const lx = (c[0] - 0.5) * sx, ly = (c[1] - 0.5) * sy, lz = (c[2] - 0.5) * sz;
        verts[vc++] = cx + r00 * lx + r01 * ly + r02 * lz;
        verts[vc++] = cy + r10 * lx + r11 * ly + r12 * lz;
        verts[vc++] = cz + r20 * lx + r21 * ly + r22 * lz;
        verts[vc++] = nx; verts[vc++] = ny; verts[vc++] = nz;
        verts[vc++] = col[0]; verts[vc++] = col[1]; verts[vc++] = col[2];
        verts[vc++] = FACE_UV[k][0]; verts[vc++] = FACE_UV[k][1];
        // Stronger vertical ambient-occlusion & under-eave shadow gradient (grounds every building!)
        const vAo = (f === 2) ? aoBase : (f === 3 ? aoBase * 0.56 : aoBase * (c[1] > 0.5 ? 0.98 : 0.68));
        verts[vc++] = vAo;
        verts[vc++] = emit;
      }
      indices[ic++] = qv; indices[ic++] = qv + 1; indices[ic++] = qv + 2;
      indices[ic++] = qv; indices[ic++] = qv + 2; indices[ic++] = qv + 3;
      qv += 4;
      }
    }
    st.vc = vc; st.ic = ic; st.qv = qv;
  }

  // Greedy-assisted Voxel Terrain + Micro-Box Static Mesher + Water Mesher
  const greedyMask = new Uint16Array(SX * SZ);

  // Reorder opaque quads into 32-cell regions once per build. Bounds include
  // all four vertices so that long roofs and merged terrain remain visible.
  function groupExterior(indices, vertices, mesh) {
    const groups = new Map();
    const members = new Uint16Array(indices.length/6);
    for(let i=0;i<indices.length;i+=6) {
      const first=(indices[i] & ~3)*13;
      const x=vertices[first],z=vertices[first+2];
      const key=Math.floor(x/32)+Math.floor(z/32)*131072;
      let region=groups.get(key);
      if(!region) {
        region={id:groups.size,key, count:0, min:[Infinity,Infinity,Infinity],max:[-Infinity,-Infinity,-Infinity]};
        groups.set(key,region);
      }
      members[i/6]=region.id;
      region.count+=6;
      for(let corner=0;corner<4;corner++) {
        const offset=first+corner*13;
        for(let axis=0;axis<3;axis++) {
          const n=vertices[offset+axis];
          if(n<region.min[axis]) region.min[axis]=n;
          if(n>region.max[axis]) region.max[axis]=n;
        }
      }
    }
    const regions=Array.from(groups.values());
    const ranges=[...regions].sort((a,b)=>a.key-b.key);
    let offset=0;
    for(const r of ranges) {r.start=r.cursor=offset;offset+=r.count;}
    const ordered=new Uint32Array(indices.length);
    for(let i=0;i<indices.length;i+=6) {
      const r=regions[members[i/6]];
      for(let j=0;j<6;j++) ordered[r.cursor++]=indices[i+j];
    }
    mesh.regions=ranges;
    return ordered;
  }

  let culledMatrix=null, frustumPlanes=null;
  function drawScenery(mesh, matrix) {
    if(!mesh.indexCount)return;
    const disableCull = Boolean(mesh.doubleSided) && gl.isEnabled(gl.CULL_FACE);
    if(disableCull) gl.disable(gl.CULL_FACE);
    try {
    if(!mesh.regions) {
      gl.bindVertexArray(mesh.vao);
      gl.drawElements(gl.TRIANGLES,mesh.indexCount,gl.UNSIGNED_INT,0);
      return;
    }
    if(culledMatrix!==matrix){
      culledMatrix=matrix;
      if(!frustumPlanes) frustumPlanes=new Float32Array(24);
      let pi=0;
      for(let axis=0;axis<3;axis++) for(let s=-1;s<=1;s+=2){
        frustumPlanes[pi++]=matrix[3]+s*matrix[axis];
        frustumPlanes[pi++]=matrix[7]+s*matrix[axis+4];
        frustumPlanes[pi++]=matrix[11]+s*matrix[axis+8];
        frustumPlanes[pi++]=matrix[15]+s*matrix[axis+12];
      }
    }
    const pl=frustumPlanes;
    let start=0,total=0,bound=false;
    const regs=mesh.regions;
    for(let ri=0;ri<regs.length;ri++) {
      const r=regs[ri], rmin=r.min, rmax=r.max;
      let visible=true;
      for(let p=0;p<24;p+=4){
        const px=pl[p],py=pl[p+1],pz=pl[p+2],pd=pl[p+3];
        if(px*(px>0?rmax[0]:rmin[0])+py*(py>0?rmax[1]:rmin[1])+pz*(pz>0?rmax[2]:rmin[2])+pd<0){visible=false;break;}
      }
      if(visible) {
        if(!bound){gl.bindVertexArray(mesh.vao);bound=true;}
        if(!total) start=r.start;
        total+=r.count;
      } else if(total) {
        gl.drawElements(gl.TRIANGLES,total,gl.UNSIGNED_INT,start*4);
        total=0;
      }
    }
    if(total) gl.drawElements(gl.TRIANGLES,total,gl.UNSIGNED_INT,start*4);
    } finally {
      if(disableCull) gl.enable(gl.CULL_FACE);
    }
  }

  function rebuildExteriorMeshes(microBoxes, extraWater = [], shoreIslands = [], seaBounds = null, base = true, falls = []) {
    seaIslandCount = Math.min(4, shoreIslands.length);
    for (let i = 0; i < seaIslandCount; i++) {
      const { x, z, rx, rz } = shoreIslands[i];
      seaIslandData.set([x, z, rx, rz], i * 4);
    }
    let vc = 0, ic = 0, qv = 0;


    if (base) {
    // 1) Greedy-merge flat top (+Y) faces where all 4 corners have full AO=1.0 (huge triangle savings!)
    let tallest = 0;
    for (const y of colMaxY) if (y > tallest) tallest = y;
    for (let y = 0; y <= tallest; y++) {
      greedyMask.fill(0);
      let anyFlat = false;
      for (let z = 0; z < SZ; z++) {
        const rowOff = z * SX;
        for (let x = 0; x < SX; x++) {
          if (y > colMaxY[rowOff + x]) continue;
          const mId = voxMat[idx(x, y, z)];
          if (mId === 0 || getVox(x, y + 1, z) !== 0) continue;
          // Check 8 horizontal neighbors at y+1 for AO
          const n0 = getVox(x - 1, y + 1, z) | getVox(x + 1, y + 1, z) | getVox(x, y + 1, z - 1) | getVox(x, y + 1, z + 1) |
                     getVox(x - 1, y + 1, z - 1) | getVox(x + 1, y + 1, z - 1) | getVox(x - 1, y + 1, z + 1) | getVox(x + 1, y + 1, z + 1);
          if (n0 === 0) {
            greedyMask[rowOff + x] = mId;
            anyFlat = true;
          } else {
            // Emit exact AO quad for steps/corners
            reserveQuads(qv / 4 + 1);
            const mat = MATS[mId];
            const fd = FACES[2];
            const aos = [1, 1, 1, 1];
            for (let k = 0; k < 4; k++) {
              const sx = CORNER_SIGN[k][0], sy = CORNER_SIGN[k][1];
              const s1 = getVox(x + fd.t1[0] * sx, y + 1, z + fd.t1[2] * sx) !== 0 ? 1 : 0;
              const s2 = getVox(x + fd.t2[0] * sy, y + 1, z + fd.t2[2] * sy) !== 0 ? 1 : 0;
              const co = getVox(x + fd.t1[0] * sx + fd.t2[0] * sy, y + 1, z + fd.t1[2] * sx + fd.t2[2] * sy) !== 0 ? 1 : 0;
              aos[k] = vertexAO(s1, s2, co);
              const p = fd.c[k];
              scratchVerts[vc++] = x + p[0]; scratchVerts[vc++] = y + p[1]; scratchVerts[vc++] = z + p[2];
              scratchVerts[vc++] = 0; scratchVerts[vc++] = 1; scratchVerts[vc++] = 0;
              scratchVerts[vc++] = mat.col[0]; scratchVerts[vc++] = mat.col[1]; scratchVerts[vc++] = mat.col[2];
              scratchVerts[vc++] = FACE_UV[k][0]; scratchVerts[vc++] = FACE_UV[k][1]; scratchVerts[vc++] = aos[k]; scratchVerts[vc++] = mat.emit;
            }
            if (aos[0] + aos[2] > aos[1] + aos[3]) {
              scratchIdx[ic++] = qv; scratchIdx[ic++] = qv + 1; scratchIdx[ic++] = qv + 2;
              scratchIdx[ic++] = qv; scratchIdx[ic++] = qv + 2; scratchIdx[ic++] = qv + 3;
            } else {
              scratchIdx[ic++] = qv + 1; scratchIdx[ic++] = qv + 2; scratchIdx[ic++] = qv + 3;
              scratchIdx[ic++] = qv + 1; scratchIdx[ic++] = qv + 3; scratchIdx[ic++] = qv;
            }
            qv += 4;
          }
        }
      }
      if (anyFlat) {
        for (let z = 0; z < SZ; z++) {
          for (let x = 0; x < SX; x++) {
            const mId = greedyMask[z * SX + x];
            if (mId === 0) continue;
            reserveQuads(qv / 4 + 1);
            let w = 1;
            while (x + w < SX && greedyMask[z * SX + x + w] === mId) w++;
            let h = 1;
            outer: while (z + h < SZ) {
              for (let dx = 0; dx < w; dx++) {
                if (greedyMask[(z + h) * SX + x + dx] !== mId) break outer;
              }
              h++;
            }
            for (let dz = 0; dz < h; dz++) {
              for (let dx = 0; dx < w; dx++) greedyMask[(z + dz) * SX + x + dx] = 0;
            }
            const mat = MATS[mId];
            const pts = [[x, y + 1, z + h], [x + w, y + 1, z + h], [x + w, y + 1, z], [x, y + 1, z]];
            for (let k = 0; k < 4; k++) {
              scratchVerts[vc++] = pts[k][0]; scratchVerts[vc++] = pts[k][1]; scratchVerts[vc++] = pts[k][2];
              scratchVerts[vc++] = 0; scratchVerts[vc++] = 1; scratchVerts[vc++] = 0;
              scratchVerts[vc++] = mat.col[0]; scratchVerts[vc++] = mat.col[1]; scratchVerts[vc++] = mat.col[2];
              scratchVerts[vc++] = 0.5; scratchVerts[vc++] = 0.5; scratchVerts[vc++] = 1.0; scratchVerts[vc++] = mat.emit;
            }
            scratchIdx[ic++] = qv; scratchIdx[ic++] = qv + 1; scratchIdx[ic++] = qv + 2;
            scratchIdx[ic++] = qv; scratchIdx[ic++] = qv + 2; scratchIdx[ic++] = qv + 3;
            qv += 4;
          }
        }
      }
    }

    // 2) Side faces (+X, -X, +Z, -Z, -Y) with crisp per-vertex AO
    const sideFaces = [0, 1, 4, 5, 3];
    for (let z = 0; z < SZ; z++) {
      for (let x = 0; x < SX; x++) {
        const topY = colMaxY[z * SX + x];
        for (let y = 0; y <= topY; y++) {
          const mId = voxMat[idx(x, y, z)];
          if (mId === 0) continue;
          const mat = MATS[mId];
          for (let fi = 0; fi < 5; fi++) {
            const f = sideFaces[fi];
            if (y === 0 && f === 3) continue;
            const fd = FACES[f];
            const nx = x + fd.n[0], ny = y + fd.n[1], nz = z + fd.n[2];
            if (getVox(nx, ny, nz) !== 0) continue;
            reserveQuads(qv / 4 + 1);
            const aos = [1, 1, 1, 1];
            for (let k = 0; k < 4; k++) {
              const sx = CORNER_SIGN[k][0], sy = CORNER_SIGN[k][1];
              const s1 = getVox(nx + fd.t1[0] * sx, ny + fd.t1[1] * sx, nz + fd.t1[2] * sx) !== 0 ? 1 : 0;
              const s2 = getVox(nx + fd.t2[0] * sy, ny + fd.t2[1] * sy, nz + fd.t2[2] * sy) !== 0 ? 1 : 0;
              const co = getVox(nx + fd.t1[0] * sx + fd.t2[0] * sy, ny + fd.t1[1] * sx + fd.t2[1] * sy, nz + fd.t1[2] * sx + fd.t2[2] * sy) !== 0 ? 1 : 0;
              aos[k] = vertexAO(s1, s2, co);
              const p = fd.c[k];
              scratchVerts[vc++] = x + p[0]; scratchVerts[vc++] = y + p[1]; scratchVerts[vc++] = z + p[2];
              scratchVerts[vc++] = fd.n[0]; scratchVerts[vc++] = fd.n[1]; scratchVerts[vc++] = fd.n[2];
              scratchVerts[vc++] = mat.col[0]; scratchVerts[vc++] = mat.col[1]; scratchVerts[vc++] = mat.col[2];
              scratchVerts[vc++] = FACE_UV[k][0]; scratchVerts[vc++] = FACE_UV[k][1]; scratchVerts[vc++] = aos[k]; scratchVerts[vc++] = mat.emit;
            }
            if (aos[0] + aos[2] > aos[1] + aos[3]) {
              scratchIdx[ic++] = qv; scratchIdx[ic++] = qv + 1; scratchIdx[ic++] = qv + 2;
              scratchIdx[ic++] = qv; scratchIdx[ic++] = qv + 2; scratchIdx[ic++] = qv + 3;
            } else {
              scratchIdx[ic++] = qv + 1; scratchIdx[ic++] = qv + 2; scratchIdx[ic++] = qv + 3;
              scratchIdx[ic++] = qv + 1; scratchIdx[ic++] = qv + 3; scratchIdx[ic++] = qv;
            }
            qv += 4;
          }
        }
      }
    }

    // 3) Append all architectural & landscape micro-boxes
    // Terrain voxel quads (global grid) go to the base static mesh.
    {
      const tv = scratchVerts.subarray(0, vc);
      const ti = groupExterior(scratchIdx.subarray(0, ic), tv, staticMesh);
      uploadMesh(staticMesh, packExteriorVertices(tv), ti, false);
    }
    }

    // 3b) Per-district static VBO cache. Micro boxes are bucketed into 108-cell district
    // tiles; each bucket owns its own STATIC_DRAW buffers keyed by a content hash. Only
    // districts whose boxes actually changed are re-meshed/re-uploaded; the rest reuse GPU buffers.
    const separateBoxes = (list) => {
      const zGrid = new Map();
      const eps = 0.038;
      for (let i = 0; i < list.length; i++) {
        const mb = list[i];
        if (mb.faces !== undefined) continue; // Authored detail already has explicit surface offsets.
        if (Math.abs(mb.yaw) > 0.01 || Math.abs(mb.pitch || 0) > 0.01 || Math.abs(mb.roll || 0) > 0.01) continue;
        const k = Math.floor(mb.cx / 12) + ',' + Math.floor(mb.cz / 12);
        let cell = zGrid.get(k);
        if (!cell) { cell = []; zGrid.set(k, cell); }
        cell.push(mb);
      }
      for (const cl of zGrid.values()) {
        for (let i = 0; i < cl.length; i++) {
          const a = cl[i];
          const aVol = a.sx * a.sy * a.sz;
          for (let j = i + 1; j < cl.length; j++) {
            const b = cl[j];
            const ox = Math.min(a.cx + a.sx * 0.5, b.cx + b.sx * 0.5) - Math.max(a.cx - a.sx * 0.5, b.cx - b.sx * 0.5);
            const oy = Math.min(a.cy + a.sy * 0.5, b.cy + b.sy * 0.5) - Math.max(a.cy - a.sy * 0.5, b.cy - b.sy * 0.5);
            const oz = Math.min(a.cz + a.sz * 0.5, b.cz + b.sz * 0.5) - Math.max(a.cz - a.sz * 0.5, b.cz - b.sz * 0.5);
            if (ox <= 0.04 || oy <= 0.04 || oz <= 0.04) continue;
            const bVol = b.sx * b.sy * b.sz;
            const t = bVol <= aVol ? b : a;
            const o = bVol <= aVol ? a : b;
            const step = 0.042;
            if (Math.abs((t.cx + t.sx * 0.5) - (o.cx + o.sx * 0.5)) < eps && oy > 0.08 && oz > 0.08) { t.cx += step; }
            else if (Math.abs((t.cx - t.sx * 0.5) - (o.cx - o.sx * 0.5)) < eps && oy > 0.08 && oz > 0.08) { t.cx -= step; }
            else if (Math.abs((t.cz + t.sz * 0.5) - (o.cz + o.sz * 0.5)) < eps && ox > 0.08 && oy > 0.08) { t.cz += step; }
            else if (Math.abs((t.cz - t.sz * 0.5) - (o.cz - o.sz * 0.5)) < eps && ox > 0.08 && oy > 0.08) { t.cz -= step; }
            else if (Math.abs((t.cy + t.sy * 0.5) - (o.cy + o.sy * 0.5)) < eps && ox > 0.08 && oz > 0.08) { t.cy += step; }
            else if (Math.abs((t.cy - t.sy * 0.5) - (o.cy - o.sy * 0.5)) < eps && ox > 0.08 && oz > 0.08) { t.cy -= step; }
          }
        }
      }
    };
    const buckets = new Map();
    for (const mb of microBoxes) {
      const k = Math.floor(mb.cx / DISTRICT_TILE) + Math.floor(mb.cz / DISTRICT_TILE) * 4096;
      let b = buckets.get(k);
      if (!b) { b = []; buckets.set(k, b); }
      b.push(mb);
    }
    exteriorMeshes.length = 0;
    exteriorMeshes.push(staticMesh);
    for (const entry of districtCache.values()) entry.used = false;
    for (const [key, list] of buckets) {
      const hash = hashBoxes(list);
      let entry = districtCache.get(key);
      if (!entry || entry.hash !== hash) {
        separateBoxes(list);
        let boxFaces2 = 0;
        for (const box of list) {
          const mask = box.faces;
          if (mask === undefined) boxFaces2 += 6;
          else for(let f=0;f<6;f++)if(mask&(1<<f))boxFaces2+=box.faceRects?.[f]?.length??1;
        }
        reserveQuads(boxFaces2 + 6);
        const ds = { vc: 0, ic: 0, qv: 0 };
        for (let i = 0; i < list.length; i++) {
          const mb = list[i];
          const emission = isWarmFixture(mb) ? -mb.emit : mb.emit;
          appendBox(scratchVerts, scratchIdx, ds, mb.cx, mb.cy, mb.cz, mb.sx, mb.sy, mb.sz, mb.yaw, mb.pitch || 0, mb.roll || 0, mb.col, emission, mb.ao || 0.96, mb.faces, mb.faceRects);
        }
        if (!entry) { entry = { mesh: createMeshBuffers(true), hash: 0, used: true }; districtCache.set(key, entry); }
        const dv = scratchVerts.subarray(0, ds.vc);
        const di = groupExterior(scratchIdx.subarray(0, ds.ic), dv, entry.mesh);
        uploadMesh(entry.mesh, packExteriorVertices(dv), di, false);
        entry.hash = hash;
        districtStats.rebuilt++;
      } else districtStats.reused++;
      entry.used = true;
      exteriorMeshes.push(entry.mesh);
    }
    for (const [key, entry] of districtCache) {
      if (entry.used) continue;
      if (!preparingChunk) deleteMesh(entry.mesh);
      districtCache.delete(key);
    }
    shadowDirty = true;

    // 4) Build Ocean + Canal + Waterfall + Onsen Water Mesh
    let wvc = 0, wic = 0, wqv = 0;
    const pushW = (p0, p1, p2, p3, n, col, wType, foam, depth = 1) => {
      reserveQuads(wqv / 4 + 1);
      const pts = [p0, p1, p2, p3];
      for (let k = 0; k < 4; k++) {
        scratchVerts[wvc++] = pts[k][0]; scratchVerts[wvc++] = pts[k][1]; scratchVerts[wvc++] = pts[k][2];
        scratchVerts[wvc++] = n[0]; scratchVerts[wvc++] = n[1]; scratchVerts[wvc++] = n[2];
        scratchVerts[wvc++] = col[0]; scratchVerts[wvc++] = col[1]; scratchVerts[wvc++] = col[2];
        scratchVerts[wvc++] = wType; scratchVerts[wvc++] = foam; scratchVerts[wvc++] = typeof depth === "number" ? depth : depth[k]; scratchVerts[wvc++] = 0.0;
      }
      scratchIdx[wic++] = wqv; scratchIdx[wic++] = wqv + 1; scratchIdx[wic++] = wqv + 2;
      scratchIdx[wic++] = wqv; scratchIdx[wic++] = wqv + 2; scratchIdx[wic++] = wqv + 3;
      wqv += 4;
    };

    const seaCol = [0.18, 0.72, 0.86];
    if (base) {
    // Expand the seabed's actual coastline outward in two passes for the wide
    // turquoise shoal, while the shader handles nearby archipelago islands.
    const shoreDistance = new Uint8Array(SX * SZ);
    for (let z = 0; z < SZ; z++) {
      for (let x = 0; x < SX; x++) {
        const i = z * SX + x;
        shoreDistance[i] = heightMap[i] >= 3 ? 0
          : Math.min(120, x > 0 ? shoreDistance[i - 1] + 1 : 120, z > 0 ? shoreDistance[i - SX] + 1 : 120);
      }
    }
    for (let z = SZ - 1; z >= 0; z--) {
      for (let x = SX - 1; x >= 0; x--) {
        const i = z * SX + x;
        shoreDistance[i] = Math.min(shoreDistance[i], x < SX - 1 ? shoreDistance[i + 1] + 1 : 120,
          z < SZ - 1 ? shoreDistance[i + SX] + 1 : 120);
      }
    }
    const sampleSeaDepth = (x, z) => {
      const gx = clamp(Math.floor(x), 0, SX - 1), gz = clamp(Math.floor(z), 0, SZ - 1);
      const i = gz * SX + gx;
      const distance = shoreDistance[i] + Math.hypot(x - gx, z - gz);
      return clamp((distance - 1 + (heightMap[i] < 2 ? 3 : 0)) / 38, 0, 1);
    };

    const coords = [];
    for (let v = -2200; v < -720; v += 370) coords.push(v);
    for (let v = -720; v < -280; v += 110) coords.push(v);
    for (let v = -280; v < -16; v += 32) coords.push(v);
    for (let v = -16; v <= SX + 16; v += 3) coords.push(v);
    for (let v = SX + 48; v <= SX + 280; v += 32) coords.push(v);
    for (let v = SX + 390; v <= SX + 720; v += 110) coords.push(v);
    for (let v = SX + 1090; v <= SX + 2200; v += 370) coords.push(v);

    const seaCoords = (min, max) => {
      const first=Math.min(coords[0],(min??0)-600), last=Math.max(coords.at(-1),(max??SX)+600);
      return [...(first<coords[0]?[first]:[]),...coords,...(last>coords.at(-1)?[last]:[])];
    };
    const xs=seaCoords(seaBounds?.minX,seaBounds?.maxX);
    const zs=seaCoords(seaBounds?.minZ,seaBounds?.maxZ);
    for (let zi = 0; zi < zs.length - 1; zi++) {
      const z0 = zs[zi], z1 = zs[zi + 1];
      for (let xi = 0; xi < xs.length - 1; xi++) {
        const x0 = xs[xi], x1 = xs[xi + 1];
        const mx = Math.floor((x0 + x1) * 0.5), mz = Math.floor((z0 + z1) * 0.5);
        if (mx >= 0 && mx < SX && mz >= 0 && mz < SZ && heightMap[mz * SX + mx] >= 5 && getWater(mx, 4, mz) === 0) continue;
        let foam = 0.0;
        if (mx >= 0 && mx < SX && mz >= 0 && mz < SZ) {
          const h = heightMap[mz * SX + mx];
          if (h === 3 || h === 4) foam = 0.88;
          else if (h === 2) foam = 0.38;
          else {
            // Stone-wall coastal edges (adjacent to raised land >= 5) get crisp white blocky shoreline foam!
            for (const [dx, dz] of [[-2, 0], [2, 0], [0, -2], [0, 2], [-1, 0], [1, 0], [0, -1], [0, 1]]) {
              const nx = mx + dx, nz = mz + dz;
              if (nx >= 0 && nx < SX && nz >= 0 && nz < SZ && heightMap[nz * SX + nx] >= 5) {
                foam = Math.max(foam, (Math.abs(dx) <= 1 && Math.abs(dz) <= 1) ? 0.84 : 0.56);
              }
            }
          }
        }
        pushW([x0, SEA_Y, z1], [x1, SEA_Y, z1], [x1, SEA_Y, z0], [x0, SEA_Y, z0], [0, 1, 0], seaCol, 0, foam,
          [sampleSeaDepth(x0, z1), sampleSeaDepth(x1, z1), sampleSeaDepth(x1, z0), sampleSeaDepth(x0, z0)]);
      }
    }

    for (let y = 0; y < SY; y++) {
      for (let z = 0; z < SZ; z++) {
        for (let x = 0; x < SX; x++) {
          const w = waterGrid[idx(x, y, z)];
          if (w === 0) continue;
          const col = w === 3 ? [0.42, 0.88, 0.88] : w === 2 ? [0.58, 0.94, 1.0] : [0.22, 0.78, 0.88];
          const topY = w === 2 ? (y + 1.0) : (y + 0.82);
          if (getWater(x, y + 1, z) === 0 && getVox(x, y + 1, z) === 0) {
            const nearFall = w === 1 && (
              getWater(x, y + 1, z - 1) === 2 || getWater(x, y + 1, z + 1) === 2 ||
              getWater(x - 1, y + 1, z) === 2 || getWater(x + 1, y + 1, z) === 2 ||
              getWater(x, y + 1, z - 2) === 2 || getWater(x, y + 1, z + 2) === 2
            );
            const nearBank = w === 1 && (
              getVox(x - 1, y, z) !== 0 || getVox(x + 1, y, z) !== 0 ||
              getVox(x, y, z - 1) !== 0 || getVox(x, y, z + 1) !== 0
            );
            const wfFoam = nearFall ? 0.98 : (nearBank ? 0.64 : 0.0);
            pushW([x, topY, z + 1], [x + 1, topY, z + 1], [x + 1, topY, z], [x, topY, z], [0, 1, 0], col, w, wfFoam);
          }
          if (w === 2) {
            if (getWater(x, y, z + 1) === 0 && getVox(x, y, z + 1) === 0) pushW([x, y, z + 1], [x + 1, y, z + 1], [x + 1, y + 1, z + 1], [x, y + 1, z + 1], [0, 0, 1], col, 2.0, 0.9);
            if (getWater(x - 1, y, z) === 0 && getVox(x - 1, y, z) === 0) pushW([x, y, z], [x, y, z + 1], [x, y + 1, z + 1], [x, y + 1, z], [-1, 0, 0], col, 2.0, 0.8);
            if (getWater(x + 1, y, z) === 0 && getVox(x + 1, y, z) === 0) pushW([x + 1, y, z + 1], [x + 1, y, z], [x + 1, y + 1, z], [x + 1, y + 1, z + 1], [1, 0, 0], col, 2.0, 0.8);
          }
        }
      }
    }
    }
    for (const {x, y, z, size, width, depth, foam, pond, thermal, scenic} of extraWater) {
      const sx = (width ?? size) * 0.5, sz = (depth ?? size) * 0.5;
      pushW([x - sx, y, z + sz], [x + sx, y, z + sz], [x + sx, y, z - sz], [x - sx, y, z - sz],
        [0, 1, 0], seaCol, scenic ? 6 : thermal ? 3 : pond ? 4 : 1, (pond || thermal) ? 0 : foam);
    }
    for(const {x,z,topY,bottomY,width,split} of falls) {
      const lanes=split?[[-width/2,-0.46],[0.46,width/2]]:[[-width/2,width/2]];
      for(const [left,right] of lanes) {
        const a=x+left,b=x+right,low=bottomY-0.026,high=topY+0.018;
        const front=z+0.042,back=z-0.15,col=[0.24,0.74,0.83];
        pushW([b,low,front],[a,low,front],[a,high,front],[b,high,front],[0,0,1],col,2,0.65);
        pushW([a,low,back],[b,low,back],[b,high,back],[a,high,back],[0,0,-1],col,2,0.60);
        pushW([a,low,front],[a,low,back],[a,high,back],[a,high,front],[-1,0,0],col,2,0.55);
        pushW([b,low,back],[b,low,front],[b,high,front],[b,high,back],[1,0,0],col,2,0.55);
      }
    }
    const vertices=scratchVerts.subarray(0,wvc), indices=scratchIdx.subarray(0,wic);
    uploadMesh(waterMesh,vertices,base?indices:groupExterior(indices,vertices,waterMesh),false);
  }

  function buildCustomMeshPart(item) {
    const M = H.MeshAssets && H.MeshAssets.get(item.key);
    if (!M || !M.vertCount || !M.indices || !M.indices.length) return null;
    const n = M.vertCount;
    const verts = new Float32Array(n * 13);
    const { cx, baseY, cz, sx = 1, sy = 1, sz = 1, yaw = 0, ao = 0.96 } = item;
    const cy = Math.cos(yaw), syw = Math.sin(yaw);
    const pos = M.positions, nrm = M.normals, col = M.colors, emt = M.emits;
    const invSx = Math.abs(sx) > 1e-6 ? 1 / sx : 1;
    const invSy = Math.abs(sy) > 1e-6 ? 1 / sy : 1;
    const invSz = Math.abs(sz) > 1e-6 ? 1 / sz : 1;
    let minX = Infinity, minY = Infinity, minZ = Infinity;
    let maxX = -Infinity, maxY = -Infinity, maxZ = -Infinity;
    for (let i = 0; i < n; i++) {
      const i3 = i * 3, o = i * 13;
      const lx = pos[i3] * sx, ly = pos[i3 + 1] * sy, lz = pos[i3 + 2] * sz;
      const wx = cx + lx * cy + lz * syw;
      const wy = baseY + ly;
      const wz = cz - lx * syw + lz * cy;
      if (wx < minX) minX = wx; if (wx > maxX) maxX = wx;
      if (wy < minY) minY = wy; if (wy > maxY) maxY = wy;
      if (wz < minZ) minZ = wz; if (wz > maxZ) maxZ = wz;
      const nnx = nrm[i3] * invSx, nny = nrm[i3 + 1] * invSy, nnz = nrm[i3 + 2] * invSz;
      let wnx = nnx * cy + nnz * syw, wny = nny, wnz = -nnx * syw + nnz * cy;
      const nl = Math.hypot(wnx, wny, wnz);
      if (nl > 1e-6) { wnx /= nl; wny /= nl; wnz /= nl; } else { wnx = 0; wny = 1; wnz = 0; }
      verts[o] = wx; verts[o + 1] = wy; verts[o + 2] = wz;
      verts[o + 3] = wnx; verts[o + 4] = wny; verts[o + 5] = wnz;
      verts[o + 6] = col[i3]; verts[o + 7] = col[i3 + 1]; verts[o + 8] = col[i3 + 2];
      verts[o + 9] = 0.5; verts[o + 10] = 0.5;
      verts[o + 11] = ao * (0.78 + 0.22 * clamp(wny * 0.5 + 0.5, 0, 1));
      verts[o + 12] = emt[i];
    }
    const packed = packExteriorVertices(verts).slice();
    const indices = new Uint32Array(M.indices);
    return {
      vertices: packed,
      indices,
      indexCount: indices.length,
      regions: [{ start: 0, count: indices.length, min: [minX, minY, minZ], max: [maxX, maxY, maxZ] }],
      packed: true,
      doubleSided: true,
    };
  }

  function prepareChunk(boxes, water, seaBounds, base, falls, customMeshes = []) {
    preparingChunk=true;
    try {
      const safeBoxes = Array.isArray(boxes)
        ? boxes.filter(b => b && b.col && b.col.length >= 3 && Number.isFinite(b.cx) && Number.isFinite(b.cy) && Number.isFinite(b.cz) && Number.isFinite(b.sx) && Number.isFinite(b.sy) && Number.isFinite(b.sz))
        : [];
      districtCache.clear();
      staticMesh=createMeshBuffers(true);
      waterMesh=createMeshBuffers();
      rebuildExteriorMeshes(safeBoxes,water,[],seaBounds,base,falls);
      const result=exteriorMeshes.filter(mesh=>mesh.indexCount).map(mesh=>({ ...mesh, packed:true }));
      if (Array.isArray(customMeshes) && customMeshes.length) {
        for (const item of customMeshes) {
          const part = buildCustomMeshPart(item);
          if (part) result.push(part);
        }
      }
      if(waterMesh.indexCount)result.push({ ...waterMesh, packed:false });
      return result;
    } finally {
      preparingChunk=false;
      districtCache.clear();
      exteriorMeshes.length=0;
    }
  }

  function deleteMesh(mesh) {
    gl.deleteBuffer(mesh.vbo);
    gl.deleteBuffer(mesh.ibo);
    gl.deleteVertexArray(mesh.vao);
  }

  function stageChunk(parts) {
    const meshes=[];
    let index=0, part=null, at=0, current=null;
    return {
      step() {
        if(!part) {
          if(index>=parts.length)return true;
          part=parts[index++];
          const mesh=createMeshBuffers(part.packed);
          mesh.regions=part.regions;
          mesh.indexCount=part.indices.length;
          mesh.doubleSided=Boolean(part.doubleSided);
          current=mesh;
          meshes.push({mesh,packed:part.packed});
          gl.bindVertexArray(mesh.vao);
          gl.bindBuffer(gl.ARRAY_BUFFER,mesh.vbo);
          gl.bufferData(gl.ARRAY_BUFFER,part.vertices.byteLength,gl.STATIC_DRAW);
          gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,mesh.ibo);
          gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,part.indices.byteLength,gl.STATIC_DRAW);
          at=0;
        }
        gl.bindVertexArray(current.vao);
        const vertexBytes=part.vertices.byteLength;
        const array=at<vertexBytes?part.vertices:part.indices;
        const target=at<vertexBytes?gl.ARRAY_BUFFER:gl.ELEMENT_ARRAY_BUFFER;
        const offset=at<vertexBytes?at:at-vertexBytes;
        const span=Math.min(1024*1024,array.byteLength-offset);
        gl.bindBuffer(target,at<vertexBytes?current.vbo:current.ibo);
        gl.bufferSubData(target,offset,array,offset/array.BYTES_PER_ELEMENT,span/array.BYTES_PER_ELEMENT);
        gl.bindVertexArray(null);
        at+=span;
        if(at===vertexBytes+part.indices.byteLength)part=null;
        return !part&&index===parts.length;
      },
      commit(key) {
        removeChunk(key);
        streamedMeshes.set(key,meshes);
        shadowDirty=true;
      },
      cancel() { for(const {mesh} of meshes)deleteMesh(mesh); },
    };
  }

  function setVisibleChunks(keys) { visibleChunks=keys; }

  function drawStreamed(matrix,opaque) {
    for(const [key,parts] of streamedMeshes) {
      if(visibleChunks&&!visibleChunks.has(key))continue;
      for(const {mesh,packed} of parts)if(packed===opaque)drawScenery(mesh,matrix);
    }
  }

  function removeChunk(key) {
    const old=streamedMeshes.get(key);
    if(!old)return;
    for(const {mesh} of old)deleteMesh(mesh);
    streamedMeshes.delete(key);
    shadowDirty=true;
  }

  function setShoreFocus(islands) {
    seaIslandCount=Math.min(4,islands.length);
    for(let i=0;i<seaIslandCount;i++){
      const {x,z,rx,rz}=islands[i];
      seaIslandData.set([x,z,rx,rz],i*4);
    }
  }

  const worldGridNames={voxMat,waterGrid,waterColMap,bridgeGrid,bridgeDirGrid,heightMap,colMaxY,walkYMap,blockedGrid};
  function copyWorldGrid() {
    return Object.fromEntries(Object.entries(worldGridNames).map(([name,grid])=>[name,grid.slice()]));
  }
  function restoreWorldGrid(data) {
    for(const [name,grid] of Object.entries(worldGridNames))grid.set(data[name]);
  }

  function uploadInteriorBoxes(room) {
    for (const [boxes,mesh] of [[room.boxes,interiorMesh],[room.north,indoorWalls.north],[room.west,indoorWalls.west]]) {
      reserveQuads(boxes.length * 6);
      const st={vc:0,ic:0,qv:0};
      for (const b of boxes) {
        appendBox(scratchVerts,scratchIdx,st,b.cx,b.cy,b.cz,b.sx,b.sy,b.sz,b.yaw,b.pitch,b.roll,b.col,b.emit,b.ao);
      }
      uploadMesh(mesh,scratchVerts.subarray(0,st.vc),scratchIdx.subarray(0,st.ic),false);
    }
    const vertices=[],indices=[];
    for (const {x,y,z,w,d} of room.water) {
      const i=vertices.length/13;
      for (const [a,b] of [[-1,1],[1,1],[1,-1],[-1,-1]]) {
        vertices.push(x+a*w/2,y,z+b*d/2,0,1,0,0.36,0.73,0.68,5,0,0,0);
      }
      indices.push(i,i+1,i+2,i,i+2,i+3);
    }
    uploadMesh(indoorWater,new Float32Array(vertices),new Uint32Array(indices),false);
  }

  function uploadInteriorSteam(st) {
    uploadMesh(indoorSteam,dynVerts.subarray(0,st.vc),dynIdx.subarray(0,st.ic),true);
  }

  function uploadDynamic(st) {
    uploadMesh(dynamicMesh, dynVerts.subarray(0, st.vc), dynIdx.subarray(0, st.ic), true);
  }

  function initMovingBoxes(bytes=movingBoxData.byteLength) {
    const mesh=createMeshBuffers();
    const vertices=new Float32Array(24*13),indices=new Uint32Array(36);
    appendBox(vertices,indices,{vc:0,ic:0,qv:0},0,0,0,1,1,1,0,0,0,[1,1,1]);
    uploadMesh(mesh,vertices,indices);
    mesh.instances=gl.createBuffer();
    gl.bindVertexArray(mesh.vao);
    gl.bindBuffer(gl.ARRAY_BUFFER,mesh.instances);
    mesh.instanceCapacity=Math.min(bytes/80,16384);
    gl.bufferData(gl.ARRAY_BUFFER,mesh.instanceCapacity*80,gl.DYNAMIC_DRAW);
    for(let i=0;i<5;i++){
      const location=4+i;
      gl.enableVertexAttribArray(location);
      gl.vertexAttribPointer(location,4,gl.FLOAT,false,80,i*16);
      gl.vertexAttribDivisor(location,1);
    }
    gl.bindVertexArray(null);
    return mesh;
  }

  // Reuse the existing translucent steam mesh after water. One bounded upload/draw,
  // independent of the opaque moving-box instance batch and all static district caches.
  const outdoorSteam={vc:0,ic:0,qv:0};
  let outdoorSteamCount=0;
  function resetMovingBoxes() { movingBoxCount=0;luminousBoxCount=0;outdoorSteamCount=0;outdoorSteam.vc=outdoorSteam.ic=outdoorSteam.qv=0; }
  function addSteamBox(x,y,z,sx,sy,sz,yaw,col,alpha=0.5) {
    if(outdoorSteamCount>=192||alpha<0.01)return;
    outdoorSteamCount++;
    appendBox(dynVerts,dynIdx,outdoorSteam,x,y,z,sx,sy,sz,yaw,0,0,col,clamp(alpha,0,1)*0.625);
  }
  function addMovingBox(x,y,z,sx,sy,sz,yaw,pitch,roll,color,emit=0,faces=63) {
    if(movingBoxCount>=movingBoxData.length/20)return;
    const o=movingBoxCount++*20;
    movingBoxData[o]=x;movingBoxData[o+1]=y;movingBoxData[o+2]=z;movingBoxData[o+3]=emit;
    movingBoxData[o+4]=sx;movingBoxData[o+5]=sy;movingBoxData[o+6]=sz;movingBoxData[o+7]=faces;
    movingBoxData[o+11]=color[0];movingBoxData[o+15]=color[1];movingBoxData[o+19]=color[2];
    if(pitch===0&&roll===0){
      if(yaw===0){
        movingBoxData[o+8]=1;movingBoxData[o+9]=0;movingBoxData[o+10]=0;
        movingBoxData[o+12]=0;movingBoxData[o+13]=1;movingBoxData[o+14]=0;
        movingBoxData[o+16]=0;movingBoxData[o+17]=0;movingBoxData[o+18]=1;
      } else {
        const cy=Math.cos(yaw),syw=Math.sin(yaw);
        movingBoxData[o+8]=cy;movingBoxData[o+9]=0;movingBoxData[o+10]=-syw;
        movingBoxData[o+12]=0;movingBoxData[o+13]=1;movingBoxData[o+14]=0;
        movingBoxData[o+16]=syw;movingBoxData[o+17]=0;movingBoxData[o+18]=cy;
      }
      return;
    }
    const cy=Math.cos(yaw),syw=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch),cr=Math.cos(roll),sr=Math.sin(roll);
    movingBoxData[o+8]=cy*cr+syw*sp*sr;movingBoxData[o+9]=cp*sr;movingBoxData[o+10]=-syw*cr+cy*sp*sr;
    movingBoxData[o+12]=-cy*sr+syw*sp*cr;movingBoxData[o+13]=cp*cr;movingBoxData[o+14]=syw*sr+cy*sp*cr;
    movingBoxData[o+16]=syw*cp;movingBoxData[o+17]=-sp;movingBoxData[o+18]=cy*cp;
  }
  function addLuminousBox(x,y,z,sx,sy,sz,yaw,pitch,roll,color,emit=0,faces=63) {
    if(luminousBoxCount>=luminousBoxData.length/20)return;
    const o=luminousBoxCount++*20;
    luminousBoxData[o]=x;luminousBoxData[o+1]=y;luminousBoxData[o+2]=z;luminousBoxData[o+3]=emit;
    luminousBoxData[o+4]=sx;luminousBoxData[o+5]=sy;luminousBoxData[o+6]=sz;luminousBoxData[o+7]=faces;
    luminousBoxData[o+11]=color[0];luminousBoxData[o+15]=color[1];luminousBoxData[o+19]=color[2];
    if(pitch===0&&roll===0){
      if(yaw===0){
        luminousBoxData[o+8]=1;luminousBoxData[o+9]=0;luminousBoxData[o+10]=0;
        luminousBoxData[o+12]=0;luminousBoxData[o+13]=1;luminousBoxData[o+14]=0;
        luminousBoxData[o+16]=0;luminousBoxData[o+17]=0;luminousBoxData[o+18]=1;
      } else {
        const cy=Math.cos(yaw),syw=Math.sin(yaw);
        luminousBoxData[o+8]=cy;luminousBoxData[o+9]=0;luminousBoxData[o+10]=-syw;
        luminousBoxData[o+12]=0;luminousBoxData[o+13]=1;luminousBoxData[o+14]=0;
        luminousBoxData[o+16]=syw;luminousBoxData[o+17]=0;luminousBoxData[o+18]=cy;
      }
      return;
    }
    const cy=Math.cos(yaw),syw=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch),cr=Math.cos(roll),sr=Math.sin(roll);
    luminousBoxData[o+8]=cy*cr+syw*sp*sr;luminousBoxData[o+9]=cp*sr;luminousBoxData[o+10]=-syw*cr+cy*sp*sr;
    luminousBoxData[o+12]=-cy*sr+syw*sp*cr;luminousBoxData[o+13]=cp*cr;luminousBoxData[o+14]=syw*sr+cy*sp*cr;
    luminousBoxData[o+16]=syw*cp;luminousBoxData[o+17]=-sp;luminousBoxData[o+18]=cy*cp;
  }

  function uploadMovingBoxes() {
    if(outdoorSteamCount>0) uploadMesh(indoorSteam,dynVerts.subarray(0,outdoorSteam.vc),dynIdx.subarray(0,outdoorSteam.ic),true);
    if(luminousBoxCount){
      gl.bindBuffer(gl.ARRAY_BUFFER,luminousBoxes.instances);
      if(luminousBoxCount>luminousBoxes.instanceCapacity){
        luminousBoxes.instanceCapacity=Math.min(luminousBoxData.length/20,2**Math.ceil(Math.log2(luminousBoxCount)));
        gl.bufferData(gl.ARRAY_BUFFER,luminousBoxes.instanceCapacity*80,gl.DYNAMIC_DRAW);
      }
      gl.bufferSubData(gl.ARRAY_BUFFER,0,luminousBoxData,0,luminousBoxCount*20);
    }
    if(!movingBoxCount)return;
    gl.bindBuffer(gl.ARRAY_BUFFER,movingBoxes.instances);
    if(movingBoxCount>movingBoxes.instanceCapacity){
      movingBoxes.instanceCapacity=Math.min(movingBoxData.length/20,2**Math.ceil(Math.log2(movingBoxCount)));
      gl.bufferData(gl.ARRAY_BUFFER,movingBoxes.instanceCapacity*80,gl.DYNAMIC_DRAW);
    }
    gl.bufferSubData(gl.ARRAY_BUFFER,0,movingBoxData,0,movingBoxCount*20);
  }

  function uploadCrowd(count,items) {
    crowdMesh.instanceCount=count;
    const [umbrella,lantern,fan]=crowdMesh.accessoryMeshes;
    umbrella.first=items[0];
    umbrella.count=items[1]+items[3];
    lantern.first=items[0]+items[1];
    lantern.count=items[3]+items[2];
    fan.first=count-items[4];
    fan.count=items[4];
    if(count>0) {
      gl.bindBuffer(gl.ARRAY_BUFFER,crowdMesh.instVbo);
      gl.bufferSubData(gl.ARRAY_BUFFER,0,crowdMesh.instData.subarray(0,count*CROWD_STRIDE));
    }
  }

  function smooth01(u) {
    const t = clamp(u, 0, 1);
    return t * t * (3 - 2 * t);
  }

  function getSeasonWeights(season, seasonProgress = 0) {
    const s = ((Math.floor(season || 0) % 4) + 4) % 4;
    const nextS = (s + 1) % 4;
    const blend = smooth01((clamp(seasonProgress || 0, 0, 1) - 0.55) / 0.45);
    const w = [0, 0, 0, 0];
    w[s] = 1 - blend;
    w[nextS] += blend;
    return w;
  }

  // Continuous 24h Keyframe Lighting (Velvety Luminous Night & Warm Magic Hour so snow glows softly against golden lights)
  const TIME_KEYFRAMES = [
    { h: 0.0,  skyTop:[0.05,0.08,0.24], skyHor:[0.13,0.18,0.40], fog:[0.10,0.14,0.34], sun:[0.30,0.38,0.64], skyAmb:[0.14,0.20,0.40], grdAmb:[0.09,0.10,0.21], disc:[0.96,0.98,1.0], night:0.96 },
    { h: 4.8,  skyTop:[0.07,0.11,0.28], skyHor:[0.26,0.26,0.46], fog:[0.20,0.22,0.40], sun:[0.38,0.40,0.58], skyAmb:[0.18,0.23,0.42], grdAmb:[0.10,0.11,0.22], disc:[0.98,0.82,0.74], night:0.84 },
    { h: 6.4,  skyTop:[0.26,0.50,0.86], skyHor:[0.99,0.72,0.60], fog:[0.94,0.76,0.68], sun:[1.08,0.74,0.52], skyAmb:[0.38,0.44,0.64], grdAmb:[0.24,0.20,0.20], disc:[1.00,0.82,0.60], night:0.32 },
    { h: 9.2,  skyTop:[0.28,0.62,0.96], skyHor:[0.86,0.90,0.94], fog:[0.86,0.90,0.95], sun:[1.22,1.06,0.88], skyAmb:[0.44,0.58,0.78], grdAmb:[0.30,0.29,0.25], disc:[1.00,0.94,0.82], night:0.04 },
    { h: 12.5, skyTop:[0.24,0.60,0.96], skyHor:[0.76,0.92,1.00], fog:[0.76,0.91,0.99], sun:[1.24,1.16,1.02], skyAmb:[0.44,0.60,0.80], grdAmb:[0.30,0.31,0.26], disc:[1.00,0.97,0.90], night:0.0  },
    { h: 15.8, skyTop:[0.26,0.54,0.90], skyHor:[0.86,0.84,0.88], fog:[0.82,0.84,0.89], sun:[1.18,0.98,0.78], skyAmb:[0.40,0.50,0.74], grdAmb:[0.26,0.25,0.26], disc:[1.00,0.90,0.74], night:0.06 },
    { h: 16.8, skyTop:[0.18,0.26,0.62], skyHor:[0.98,0.62,0.42], fog:[0.78,0.54,0.56], sun:[1.14,0.72,0.40], skyAmb:[0.30,0.32,0.62], grdAmb:[0.18,0.16,0.28], disc:[1.00,0.76,0.46], night:0.28 },
    { h: 17.8, skyTop:[0.11,0.16,0.48], skyHor:[0.98,0.48,0.34], fog:[0.58,0.38,0.54], sun:[0.94,0.50,0.26], skyAmb:[0.24,0.26,0.58], grdAmb:[0.14,0.13,0.26], disc:[1.00,0.64,0.34], night:0.60 },
    { h: 19.2, skyTop:[0.07,0.11,0.32], skyHor:[0.24,0.22,0.50], fog:[0.16,0.19,0.44], sun:[0.36,0.42,0.68], skyAmb:[0.17,0.21,0.46], grdAmb:[0.11,0.11,0.23], disc:[0.96,0.90,0.88], night:0.86 },
    { h: 21.2, skyTop:[0.05,0.08,0.24], skyHor:[0.13,0.18,0.40], fog:[0.10,0.14,0.34], sun:[0.30,0.38,0.64], skyAmb:[0.14,0.20,0.40], grdAmb:[0.09,0.10,0.21], disc:[0.96,0.98,1.00], night:0.96 },
    { h: 24.0, skyTop:[0.05,0.08,0.24], skyHor:[0.13,0.18,0.40], fog:[0.10,0.14,0.34], sun:[0.30,0.38,0.64], skyAmb:[0.14,0.20,0.40], grdAmb:[0.09,0.10,0.21], disc:[0.96,0.98,1.00], night:0.96 },
  ];

  function getLampStrength(hour) {
    const h = ((hour % 24) + 24) % 24;
    return smooth01((h - 16.4) / 2.6) + 1 - smooth01((h - 4.55) / 2.35);
  }

  function getLighting(hour) {
    const h = ((hour % 24) + 24) % 24;
    const sunAngle = ((h - 6.0) / 12.0) * Math.PI;
    const dayDir = [Math.cos(sunAngle) * 0.55 + 0.57, clamp(Math.sin(sunAngle), 0.10, 1.0) * 0.68 + 0.18, 0.67];
    const moonAngle = ((h >= 18 ? h - 18 : h + 6) / 12.0) * Math.PI;
    const moonDir = [-Math.cos(moonAngle) * 0.45 - 0.15, clamp(Math.sin(moonAngle), 0.35, 1.0) * 0.76 + 0.18, -0.46];
    const dayWeight = smooth01((h - 4.8) / 1.4) * (1.0 - smooth01((h - 18.0) / 1.6));
    let sunDir = mix3(moonDir, dayDir, dayWeight);
    const sl = Math.hypot(sunDir[0], sunDir[1], sunDir[2]);
    sunDir = [sunDir[0] / sl, sunDir[1] / sl, sunDir[2] / sl];

    let k0 = TIME_KEYFRAMES[0], k1 = TIME_KEYFRAMES[TIME_KEYFRAMES.length - 1], u = 0;
    for (let i = 0; i < TIME_KEYFRAMES.length - 1; i++) {
      if (h >= TIME_KEYFRAMES[i].h && h <= TIME_KEYFRAMES[i + 1].h) {
        k0 = TIME_KEYFRAMES[i]; k1 = TIME_KEYFRAMES[i + 1];
        u = smooth01((h - k0.h) / Math.max(0.001, k1.h - k0.h));
        break;
      }
    }
    const night = lerp(k0.night, k1.night, u);
    const sun = mix3(k0.sun, k1.sun, u);
    const skyAmbient = mix3(k0.skyAmb, k1.skyAmb, u);
    const groundAmbient = mix3(k0.grdAmb, k1.grdAmb, u);
    return {
      skyTop: mix3(k0.skyTop, k1.skyTop, u), skyHor: mix3(k0.skyHor, k1.skyHor, u),
      fog: mix3(k0.fog, k1.fog, u),
      sun: [sun[0] * 0.94, sun[1] * 0.86, sun[2] * lerp(0.74, 0.94, night)],
      skyAmb: [skyAmbient[0] * 0.58, skyAmbient[1] * 0.64, skyAmbient[2] * 0.61],
      grdAmb: [groundAmbient[0] * 0.48, groundAmbient[1] * 0.54, groundAmbient[2] * 0.59],
      disc: mix3(k0.disc, k1.disc, u), night, lamps: getLampStrength(h), sunDir,
    };
  }

  function renderFrame({ canvas, vp, invVP, eye, target, camDist, L, elapsed, season, seasonProgress = 0, interiorActive, interiorLights, staticLights, dynamicLights, fogEnabled = false, isDragging = false }) {
    const mainMesh = interiorActive ? interiorMesh : staticMesh;
    if (!fixtureField || cachedFixtures !== staticLights) uploadExteriorLights(staticLights);
    const lampStrength = L.lamps;

    // Track the viewed island in world space and align the map to its texels.
    // A tight depth range keeps the bias in physical units even when zooming.
    const mainFocus = !interiorActive && Boolean(H.World?.FOCUS_MAIN_ISLAND_ONLY);
    const inSnowZone = mainFocus && target[0] > 295;
    const inKyotoZone = mainFocus && target[0] < -40;
    const focus = interiorActive ? [0, 4, 0] : (mainFocus ? (inKyotoZone ? [-350, 26, 176] : inSnowZone ? [490, 24, 180] : [160, 14, 160]) : target);
    const orthoR = interiorActive ? 18 : (mainFocus ? (inKyotoZone ? 275 : inSnowZone ? 162 : 138) : clamp(camDist * 0.72, 27, 184));
    const sunDist = orthoR * 1.55 + 36;
    const depthHalf = orthoR * 1.22 + 29;
    const depthNear = Math.max(1.0, sunDist - depthHalf);
    const depthFar = sunDist + depthHalf;
    const sunDir=interiorActive?[-0.38,0.82,0.44]:L.sunDir;
    const sunPos = focus.map((coord, axis) => coord + sunDir[axis] * sunDist);
    const lightView = m4.lookAt(sunPos, focus, [0, 1, 0]);
    const texel = 2 * orthoR / SHADOW_SIZE;
    for (const axis of [12, 13]) lightView[axis] = Math.round(lightView[axis] / texel) * texel;
    let lightVP = m4.multiply(m4.ortho(-orthoR, orthoR, -orthoR, orthoR, depthNear, depthFar), lightView);
    let shadowBias = ((interiorActive?0.036:0.013) + texel * 0.17) / (depthFar - depthNear);
    let shadowSoftness = clamp(1.14 - texel * 1.3, 0.85, 1.12);
    const refreshShadow = shadowDirty || shadowInterior !== interiorActive || !shadowLightVP ||
      (mainFocus
        ? (!shadowFocus || (!isDragging && (Math.abs(focus[0] - shadowFocus[0]) > 20 || elapsed - shadowTime >= 2.6)))
        : (!isDragging && elapsed-shadowTime >= (interiorActive?0.14:0.24) &&
          (elapsed-shadowTime>1.2 || Math.hypot(focus[0]-shadowFocus[0],focus[2]-shadowFocus[1])>Math.max(1.4,orthoR*0.11) ||
            Math.abs(orthoR-shadowFocus[2])>orthoR*0.16 || (interiorActive&&Math.hypot(eye[0]-shadowFocus[3],eye[2]-shadowFocus[4])>0.6))));

    // PASS 1: depth atlas for the viewed part of the archipelago.
    if (refreshShadow) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, shadowFBO);
      gl.viewport(0, 0, SHADOW_SIZE, SHADOW_SIZE);
      gl.clear(gl.DEPTH_BUFFER_BIT);
      gl.enable(gl.DEPTH_TEST); gl.depthMask(true);
      gl.enable(gl.CULL_FACE); gl.cullFace(gl.BACK);
      gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(0.85, 1.4);
      gl.useProgram(shadowProg);
      gl.uniformMatrix4fv(U_SH.uLightVP, false, lightVP);
      if (interiorActive) drawScenery(mainMesh,lightVP);
      else {
        for (const m of exteriorMeshes) drawScenery(m,lightVP);
        drawStreamed(lightVP,true);
      }
      if (interiorActive) {
        for (const layer of ['north','west']) {
          if (H.Interiors.wallVisible(layer,eye)) drawScenery(indoorWalls[layer],lightVP);
        }
      }
      if(interiorActive) { gl.bindVertexArray(dynamicMesh.vao); gl.drawElements(gl.TRIANGLES, dynamicMesh.indexCount, gl.UNSIGNED_INT, 0); }
      gl.disable(gl.POLYGON_OFFSET_FILL);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      shadowLightVP = lightVP; shadowBiasUsed = shadowBias; shadowSoftUsed = shadowSoftness; shadowInterior = interiorActive; shadowDirty = false;
      shadowTime=elapsed;shadowFocus=[focus[0],focus[2],orthoR,eye[0],eye[2]];
    } else { lightVP = shadowLightVP; shadowBias = shadowBiasUsed; shadowSoftness = shadowSoftUsed; }

    const seasonWeights = interiorActive ? [1, 0, 0, 0] : getSeasonWeights(season, seasonProgress);
    const usePost = ensurePostBuffers(canvas.width, canvas.height);

    // PASS 2: Sky Dome & Layered Mountain Horizon (into 4x MSAA sceneMsaaFBO when available)
    gl.bindFramebuffer(gl.FRAMEBUFFER, usePost ? (sceneMsaaFBO || sceneFBO) : null);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.disable(gl.DEPTH_TEST); gl.depthMask(false); gl.disable(gl.CULL_FACE);
    gl.useProgram(skyProg);
    gl.uniformMatrix4fv(U_SKY.uInvVP, false, invVP);
    gl.uniform3fv(U_SKY.uCamPos, eye);
    gl.uniform3fv(U_SKY.uSunDir, L.sunDir);
    gl.uniform3fv(U_SKY.uSkyTop, L.skyTop);
    gl.uniform3fv(U_SKY.uSkyHorizon, L.skyHor);
    gl.uniform3fv(U_SKY.uSunDiscCol, L.disc);
    gl.uniform1f(U_SKY.uNightFactor, L.night);
    gl.uniform1f(U_SKY.uTime, elapsed);
    gl.uniform1f(U_SKY.uWinterFactor, seasonWeights[3]);
    gl.uniform1i(U_SKY.uInterior,interiorActive?1:0);
    gl.drawArrays(gl.TRIANGLES, 0, 3);

    // Only mobile effects and the current room use the per-frame light list.
    // Prioritize mobile lights near this camera, independent of island/list order.
    const localLights = interiorActive ? interiorLights : (dynamicLights.length <= MAX_LIGHTS ? dynamicLights : dynamicLights.slice().sort((a,b)=>
      ((b.int||0)*b.rad*b.rad/Math.max(1,(b.x-eye[0])**2+(b.y-eye[1])**2+(b.z-eye[2])**2))-
      ((a.int||0)*a.rad*a.rad/Math.max(1,(a.x-eye[0])**2+(a.y-eye[1])**2+(a.z-eye[2])**2))));
    const nLights = Math.min(localLights.length, MAX_LIGHTS);
    for (let i = 0; i < nLights; i++) {
      const { x, y, z, rad, r, g, b, int, scheduled } = localLights[i];
      const offset = i * 4;
      lightPosArr[offset] = x; lightPosArr[offset + 1] = y;
      lightPosArr[offset + 2] = z; lightPosArr[offset + 3] = rad;
      lightColArr[offset] = r; lightColArr[offset + 1] = g;
      lightColArr[offset + 2] = b; lightColArr[offset + 3] = scheduled ? int * lampStrength : int;
    }

    // PASS 3: Main Voxel & Architecture Geometry
    gl.enable(gl.DEPTH_TEST); gl.depthMask(true);
    gl.enable(gl.CULL_FACE); gl.cullFace(gl.BACK);
    gl.disable(gl.BLEND);

    gl.useProgram(voxelProg);
    gl.uniformMatrix4fv(U_VOX.uVP, false, vp);
    gl.uniformMatrix4fv(U_VOX.uLightVP, false, lightVP);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, shadowTex); gl.uniform1i(U_VOX.uShadowMap, 0);
    gl.uniform2f(U_VOX.uShadowParams, shadowBias, shadowSoftness);
    gl.uniform3fv(U_VOX.uCamPos, eye);
    gl.uniform3fv(U_VOX.uSunDir, sunDir);
    gl.uniform3fv(U_VOX.uSunColor, interiorActive ? [0.70-0.22*lampStrength,0.58-0.26*lampStrength,0.43-0.23*lampStrength] : L.sun);
    gl.uniform3fv(U_VOX.uSkyColor, interiorActive ? [0.51, 0.48, 0.43] : L.skyAmb);
    gl.uniform3fv(U_VOX.uGroundColor, interiorActive ? [0.40, 0.35, 0.30] : L.grdAmb);
    const fogStart = (interiorActive || !fogEnabled) ? 9999.0 : (inKyotoZone ? Math.max(820.0, camDist * 3.4 + 620.0) : mainFocus ? Math.max(540.0, camDist * 3.4 + 540.0) : Math.max(480.0, camDist * 3.2 + 520.0));
    const fogDensity = (interiorActive || !fogEnabled) ? 0.0 : 0.0016 * clamp(480.0 / Math.max(480.0, camDist * 1.6), 0.15, 1.0);
    gl.uniform3fv(U_VOX.uFogColor, L.fog);
    gl.uniform1f(U_VOX.uNightFactor, interiorActive ? 0.32+0.17*lampStrength : L.night);
    gl.uniform1f(U_VOX.uVoxelOpacity,1);
    gl.uniform1i(U_VOX.uDiorama,interiorActive?1:0);
    gl.uniform1f(U_VOX.uFogStart, fogStart);
    gl.uniform1f(U_VOX.uFogDensity, fogDensity);
    gl.uniform1f(U_VOX.uUnderwaterY, interiorActive ? -10.0 : SEA_Y + 0.02);
    gl.uniform4fv(U_VOX.uSeasonWeights, seasonWeights);
    bindFixtureField(U_VOX, lampStrength, !interiorActive);
    gl.uniform1i(U_VOX.uNumLights, nLights);
    gl.uniform4fv(U_VOX.uLightPosRad, lightPosArr);
    gl.uniform4fv(U_VOX.uLightColInt, lightColArr);

    gl.uniform1i(U_VOX.uMovingBoxes,0);
    if (interiorActive) drawScenery(mainMesh,vp);
    else for (const m of exteriorMeshes) drawScenery(m,vp);
    if(!interiorActive)drawStreamed(vp,true);
    if (interiorActive) {
      for (const layer of ['north','west']) {
        if (H.Interiors.wallVisible(layer,eye)) drawScenery(indoorWalls[layer],vp);
      }
    }
    if(interiorActive){
      gl.bindVertexArray(dynamicMesh.vao);gl.drawElements(gl.TRIANGLES,dynamicMesh.indexCount,gl.UNSIGNED_INT,0);
    } else if(movingBoxCount) {
      gl.uniform1i(U_VOX.uMovingBoxes,1);
      gl.bindVertexArray(movingBoxes.vao);
      gl.drawElementsInstanced(gl.TRIANGLES,36,gl.UNSIGNED_INT,0,movingBoxCount);
      gl.uniform1i(U_VOX.uMovingBoxes,0);
    }

    // PASS 4: Hardware-Instanced Living Citizens
    if (!interiorActive && crowdMesh.instanceCount > 0) {
      gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      gl.depthMask(true); gl.enable(gl.CULL_FACE); gl.cullFace(gl.BACK);
      gl.useProgram(crowdProg);
      gl.uniformMatrix4fv(U_CROWD.uVP, false, vp);
      gl.uniform1f(U_CROWD.uTime, elapsed);
      gl.uniform3fv(U_CROWD.uCamPos, eye);
      gl.uniform3fv(U_CROWD.uSunDir, L.sunDir);
      gl.uniform3fv(U_CROWD.uSunColor, L.sun);
      gl.uniform3fv(U_CROWD.uSkyColor, L.skyAmb);
      gl.uniform3fv(U_CROWD.uGroundColor, L.grdAmb);
      gl.uniform3fv(U_CROWD.uFogColor, L.fog);
      gl.uniform1f(U_CROWD.uFogStart, fogStart);
      gl.uniform1f(U_CROWD.uFogDensity, fogDensity);
      gl.uniform1f(U_CROWD.uNightFactor, L.night);
      gl.bindVertexArray(crowdMesh.vao);
      bindCrowdInstanceRange(crowdMesh.instVbo,0);
      gl.drawElementsInstanced(gl.TRIANGLES,crowdMesh.indexCount,gl.UNSIGNED_SHORT,0,crowdMesh.instanceCount);
      for (const mesh of crowdMesh.accessoryMeshes) {
        if (mesh.count===0) continue;
        bindCrowdInstanceRange(crowdMesh.instVbo,mesh.first);
        gl.drawElementsInstanced(gl.TRIANGLES,mesh.size,gl.UNSIGNED_SHORT,mesh.start*2,mesh.count);
      }
    }

    // PASS 5: Crystal Turquoise Water & Shimmering Reflections
    if (!interiorActive || indoorWater.indexCount > 0) {
      gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      gl.depthMask(false); gl.disable(gl.CULL_FACE);
      gl.useProgram(waterProg);
      gl.uniformMatrix4fv(U_WAT.uVP, false, vp);
      gl.uniformMatrix4fv(U_WAT.uLightVP, false, lightVP);
      gl.uniform1i(U_WAT.uShadowMap, 0);
      gl.uniform2f(U_WAT.uShadowParams, shadowBias, shadowSoftness);
      gl.uniform3fv(U_WAT.uCamPos, eye);
      gl.uniform3fv(U_WAT.uSunDir, sunDir);
      gl.uniform3fv(U_WAT.uSunColor, interiorActive?[0.81,0.78,0.66]:L.sun);
      gl.uniform3fv(U_WAT.uSkyColor, interiorActive?[0.81,0.90,0.87]:L.skyHor);
      gl.uniform3fv(U_WAT.uFogColor, L.fog);
      gl.uniform1f(U_WAT.uFogStart, fogStart);
      gl.uniform1f(U_WAT.uFogDensity, fogDensity);
      gl.uniform1f(U_WAT.uNightFactor, interiorActive?0.10+0.16*lampStrength:L.night);
      gl.uniform1f(U_WAT.uTime, elapsed);
      gl.uniform4fv(U_WAT['uShoreIslands[0]'], seaIslandData);
      gl.uniform1i(U_WAT.uShoreIslandCount, seaIslandCount);
      gl.uniform1f(U_WAT.uWinterFactor, seasonWeights[3]);
      bindFixtureField(U_WAT, lampStrength, !interiorActive);
      gl.uniform1i(U_WAT.uNumLights, nLights);
      gl.uniform4fv(U_WAT.uLightPosRad, lightPosArr);
      gl.uniform4fv(U_WAT.uLightColInt, lightColArr);
      gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(-1.0, -1.0);
      const surface=interiorActive?indoorWater:waterMesh;
      gl.bindVertexArray(surface.vao);
      gl.drawElements(gl.TRIANGLES,surface.indexCount,gl.UNSIGNED_INT,0);
      if(!interiorActive)drawStreamed(vp,false);
      gl.disable(gl.POLYGON_OFFSET_FILL);
    }

    if (indoorSteam.indexCount>0 && (interiorActive || outdoorSteamCount>0)) {
      gl.depthMask(false);
      gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
      gl.enable(gl.CULL_FACE); gl.cullFace(gl.BACK);
      gl.useProgram(voxelProg);
      gl.uniform1f(U_VOX.uVoxelOpacity,interiorActive?0.22:0.30);
      gl.uniform1i(U_VOX.uMovingBoxes,0);
      gl.bindVertexArray(indoorSteam.vao);
      gl.drawElements(gl.TRIANGLES,indoorSteam.indexCount,gl.UNSIGNED_INT,0);
    }

    // Additive translucent voxels are order-independent. Opaque depth still occludes them.
    if(!interiorActive&&luminousBoxCount){
      gl.depthMask(false);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE);
      gl.enable(gl.CULL_FACE);gl.cullFace(gl.BACK);gl.useProgram(voxelProg);
      gl.uniform1f(U_VOX.uVoxelOpacity,-1);gl.uniform1i(U_VOX.uMovingBoxes,1);
      gl.bindVertexArray(luminousBoxes.vao);gl.drawElementsInstanced(gl.TRIANGLES,36,gl.UNSIGNED_INT,0,luminousBoxCount);
      gl.uniform1f(U_VOX.uVoxelOpacity,1);gl.uniform1i(U_VOX.uMovingBoxes,0);
    }
    gl.depthMask(true);
    gl.disable(gl.BLEND);
    gl.bindVertexArray(null);

    // PASS 6: Resolve 4x MSAA -> 1/4-Res Bloom Extract -> 2-Pass Blur -> CAS Sharpen + ACES Composite
    if (usePost) {
      if (sceneMsaaFBO) {
        gl.bindFramebuffer(gl.READ_FRAMEBUFFER, sceneMsaaFBO);
        gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, sceneFBO);
        gl.blitFramebuffer(0, 0, canvas.width, canvas.height, 0, 0, canvas.width, canvas.height, gl.COLOR_BUFFER_BIT, gl.NEAREST);
        gl.bindFramebuffer(gl.READ_FRAMEBUFFER, null);
        gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, null);
      }
      const bw = Math.max(1, canvas.width >> 2), bh = Math.max(1, canvas.height >> 2);
      const nightVal = interiorActive ? (0.35 + 0.25 * lampStrength) : L.night;
      gl.disable(gl.DEPTH_TEST);
      gl.depthMask(false);
      gl.disable(gl.CULL_FACE);
      gl.disable(gl.BLEND);

      // 6a. Extract highlights to 1/4-res bloomFBO0
      gl.bindFramebuffer(gl.FRAMEBUFFER, bloomFBO0);
      gl.viewport(0, 0, bw, bh);
      gl.useProgram(bloomExtractProg);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, sceneTex);
      gl.uniform1i(U_BEXT.uSceneTex, 0);
      gl.uniform2f(U_BEXT.uInvSize, 1.0 / canvas.width, 1.0 / canvas.height);
      gl.uniform1f(U_BEXT.uThreshold, lerp(0.76, 0.44, smooth01((nightVal - 0.10) / 0.60)));
      gl.uniform1f(U_BEXT.uNightFactor, nightVal);
      gl.drawArrays(gl.TRIANGLES, 0, 3);

      // 6b. Horizontal Gaussian blur: bloomTex0 -> bloomFBO1
      gl.bindFramebuffer(gl.FRAMEBUFFER, bloomFBO1);
      gl.useProgram(bloomBlurProg);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, bloomTex0);
      gl.uniform1i(U_BBLUR.uTex, 0);
      gl.uniform2f(U_BBLUR.uTexelStep, 1.0 / bw, 0.0);
      gl.drawArrays(gl.TRIANGLES, 0, 3);

      // 6c. Vertical Gaussian blur: bloomTex1 -> bloomFBO0
      gl.bindFramebuffer(gl.FRAMEBUFFER, bloomFBO0);
      gl.bindTexture(gl.TEXTURE_2D, bloomTex1);
      gl.uniform2f(U_BBLUR.uTexelStep, 0.0, 1.0 / bh);
      gl.drawArrays(gl.TRIANGLES, 0, 3);

      // 6d. Final composite to default framebuffer
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.useProgram(postCompositeProg);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, sceneTex);
      gl.uniform1i(U_POST.uSceneTex, 0);
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, bloomTex0);
      gl.uniform1i(U_POST.uBloomTex, 1);
      gl.uniform2f(U_POST.uInvSize, 1.0 / canvas.width, 1.0 / canvas.height);
      gl.uniform1f(U_POST.uBloomIntensity, lerp(0.32, 0.86, smooth01((nightVal - 0.08) / 0.62)));
      gl.uniform1f(U_POST.uVignette, interiorActive ? 0.08 : 0.14);
      gl.drawArrays(gl.TRIANGLES, 0, 3);

      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, null);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, null);
      gl.depthMask(true);
    }
  }

  function resetGrids() {
    voxMat.fill(0);
    waterGrid.fill(0);
    waterColMap.fill(0);
    bridgeGrid.fill(0);
    bridgeDirGrid.fill(0);
    heightMap.fill(0);
    colMaxY.fill(0);
    walkYMap.fill(-1);
    clearCollisionMaps();
  }

  H.Engine = {
    SX, SY, SZ, SEA_Y, MAX_CROWD, CROWD_STRIDE,
    voxMat, waterGrid, waterColMap, bridgeGrid, bridgeDirGrid, heightMap, colMaxY, walkYMap, blockedGrid, buildingColliders,
    M, MATS, applySeasonPalette, applyThemePalette,
    idx, inBounds, setVox, getVox, setWater, getWater, setWalkY, setBridgeDir, getSurfaceY,
    clearCollisionMaps, restoreColliders, addSolidBox, addBridgeCollider, isInsideBuildingCollider, isWaterAt, isSolidDryGround, canStepBetween, canWalkAt, sampleExactGroundY,
    resetGrids, init, appendBox, rebuildExteriorMeshes, prepareChunk, stageChunk, removeChunk, setVisibleChunks, setShoreFocus, copyWorldGrid, restoreWorldGrid, uploadInteriorBoxes, uploadInteriorSteam, uploadDynamic, resetMovingBoxes, addMovingBox, addLuminousBox, addSteamBox, uploadMovingBoxes, uploadCrowd,
    uploadExteriorLights, uploadFixtureField, buildFixtureField, sceneFixtures, getLighting, getSeasonWeights, renderFrame,
    get dynVerts() { return dynVerts; },
    get dynamicBatchStats(){return {opaque:movingBoxCount,luminous:luminousBoxCount,steam:outdoorSteamCount,opaqueCapacity:movingBoxData.length/20,luminousCapacity:luminousBoxData.length/20};},
    get dynIdx() { return dynIdx; },
    get crowdData() { return crowdMesh ? crowdMesh.instData : null; },
  };
})();
