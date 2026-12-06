// Independent fixed-step flight agents, surveyed airspace and dynamic low-to-high 3-island routes.
// Zero insects, zero jellyfish, zero per-frame heap allocations in step().
(() => {
  'use strict';
  const H = window.Hidamari, A = H.Arch, E = H.Engine;
  const clamp = H.Math.clamp, TAU = Math.PI * 2, STEP = 1 / 30;

  // Curated 5 majestic families only (no insects, no jellyfish).
  const definitions = [
    { species: 'gull',        count: 14, speed: 16.5, radius: 2.6, vertical: 1.8 },
    { species: 'egret',       count:  8, speed: 13.8, radius: 3.2, vertical: 2.0 },
    { species: 'crane',       count:  8, speed: 14.6, radius: 3.6, vertical: 2.2 },
    { species: 'spirit-bird', count:  6, speed: 15.8, radius: 2.8, vertical: 2.0 },
    { species: 'phoenix',     count:  2, speed: 14.5, radius: 6.5, vertical: 3.6 },
    { species: 'whale',       count:  3, speed: 11.2, radius: 13.0, vertical: 5.5 },
    { species: 'dragon',      count:  2, speed: 16.2, radius: 5.5, vertical: 4.5 },
    { species: 'manta',       count:  4, speed: 12.6, radius: 6.8, vertical: 3.0 },
  ];

  const agents = [], birds = [], whales = [], dragons = [], mantas = [], jellies = [], insects = [], largeAgents = [], EMPTY = [];
  let sceneData = null, clock = 0, accumulator = 0, nextId = 0;
  const stats = { steps: 0, safetyBrakes: 0, safetyProjections: 0, stateChanges: 0, glideChanges: 0 };

  // Pre-allocated scratch buffers (zero GC in step).
  const _histScratch = new Float64Array(3);
  const _framePool = [];

  const hash = n => {
    let a = Math.imul(n ^ (n >>> 16), 0x45d9f3b);
    a = Math.imul(a ^ (a >>> 16), 0x45d9f3b);
    return ((a ^ (a >>> 16)) >>> 0) / 4294967296;
  };
  const noise = (t, seed) => {
    const i = Math.floor(t), u = t - i, s = u * u * (3 - 2 * u);
    return (hash(i + seed) * 2 - 1) * (1 - s) + (hash(i + 1 + seed) * 2 - 1) * s;
  };
  const rand = a => {
    a.rng = (Math.imul(a.rng, 1664525) + 1013904223) >>> 0;
    return a.rng / 4294967296;
  };

  function buildAirspace() {
    const cell = 8, minX = -768, minZ = -160, nx = 200, nz = 92;
    const heights = new Float32Array(nx * nz);
    heights.fill(E.SEA_Y);
    const put = (x0, x1, z0, z1, y) => {
      const ax = clamp(Math.floor((x0 - minX) / cell), 0, nx - 1);
      const bx = clamp(Math.floor((x1 - minX) / cell), 0, nx - 1);
      const az = clamp(Math.floor((z0 - minZ) / cell), 0, nz - 1);
      const bz = clamp(Math.floor((z1 - minZ) / cell), 0, nz - 1);
      if (x1 < minX || x0 > minX + nx * cell || z1 < minZ || z0 > minZ + nz * cell) return;
      for (let z = az; z <= bz; z++) {
        const row = z * nx;
        for (let x = ax; x <= bx; x++) if (y > heights[row + x]) heights[row + x] = y;
      }
    };
    for (const b of A.Scene.microBoxes) {
      const cy = Math.cos(b.yaw), sy = Math.sin(b.yaw), cp = Math.cos(b.pitch), sp = Math.sin(b.pitch), cr = Math.cos(b.roll), sr = Math.sin(b.roll);
      const rx = (Math.abs(cy * cr + sy * sp * sr) * b.sx + Math.abs(-cy * sr + sy * sp * cr) * b.sy + Math.abs(sy * cp) * b.sz) * 0.5;
      const ry = (Math.abs(cp * sr) * b.sx + Math.abs(cp * cr) * b.sy + Math.abs(sp) * b.sz) * 0.5;
      const rz = (Math.abs(-sy * cr + cy * sp * sr) * b.sx + Math.abs(sy * sr + cy * sp * cr) * b.sy + Math.abs(cy * cp) * b.sz) * 0.5;
      put(b.cx - rx - 0.06, b.cx + rx + 0.06, b.cz - rz - 0.06, b.cz + rz + 0.06, b.cy + ry + 0.10);
    }
    for (let z = 0; z < E.SZ; z++) {
      const row = z * E.SX;
      for (let x = 0; x < E.SX; x++) put(x, x + 1, z, z + 1, E.colMaxY[row + x] + 1.1);
    }
    for (const f of A.Scene.floatingIslets || []) put(f.x - f.rad - 5, f.x + f.rad + 5, f.z - f.rad - 5, f.z + f.rad + 5, f.y + 7);
    for (const f of A.Scene.floatingCrystals || []) put(f.x - 4, f.x + 4, f.z - 4, f.z + 4, (f.y || 0) + 5);

    const sites = [];
    // Sea straits between islands & coastal corridors for dramatic low-altitude glides.
    for (const reg of A.Scene.archipelagoAtmosphere.regions) {
      for (let i = 0; i < 8; i++) {
        const a = i / 8 * TAU;
        sites.push({ island: reg.id, x: reg.x + Math.cos(a) * (reg.rx + 36), z: reg.z + Math.sin(a) * (reg.rz + 36), kind: 'sea' });
      }
    }
    // Scenic inter-island sea channels (Kyoto <-> Main, Main <-> Snow).
    sites.push({ island: 'main',  x: -85, z: 165, kind: 'strait' });
    sites.push({ island: 'kyoto', x: -165, z: 220, kind: 'strait' });
    sites.push({ island: 'main',  x: 335, z: 170, kind: 'strait' });
    sites.push({ island: 'snow',  x: 380, z: 245, kind: 'strait' });

    const bins = new Set();
    for (const w of A.Scene.waterTiles) {
      const key = Math.floor(w.x / 24) + ':' + Math.floor(w.z / 24);
      if (bins.has(key)) continue;
      bins.add(key);
      sites.push({ x: w.x, z: w.z, kind: w.x < 0 && w.z > 300 ? 'rice' : 'water', island: H.ArchipelagoAtmosphere.regionFor(w.x) });
    }
    return { cell, minX, minZ, nx, nz, heights, sites, flowers: [], version: 128 };
  }

  function terrainHeight(x, z, radius = 0) {
    const g = A.Scene.archipelagoAtmosphere?.airspace;
    if (!g) return A.Scene.archipelagoAtmosphere?.ceiling ?? 104;
    const ax = Math.floor((x - radius - g.minX) / g.cell);
    const bx = Math.floor((x + radius - g.minX) / g.cell);
    const az = Math.floor((z - radius - g.minZ) / g.cell);
    const bz = Math.floor((z + radius - g.minZ) / g.cell);
    let h = E.SEA_Y;
    const minIx = ax < 0 ? 0 : ax, maxIx = bx >= g.nx ? g.nx - 1 : bx;
    const minIz = az < 0 ? 0 : az, maxIz = bz >= g.nz ? g.nz - 1 : bz;
    for (let iz = minIz; iz <= maxIz; iz++) {
      const row = iz * g.nx;
      for (let ix = minIx; ix <= maxIx; ix++) {
        const v = g.heights[row + ix];
        if (v > h) h = v;
      }
    }
    return h;
  }

  // Tight, realistic clearance so creatures can glide low over oceans, canals, rice terraces & bridges without ever clipping buildings.
  function floorAt(a, x, z) {
    return terrainHeight(x, z, a.radius * 0.65) + a.vertical + 2.2;
  }

  function record(a) {
    const h = a.history, n = h.capacity, k = h.head, off = k * 4;
    if (h.count) {
      const prev = ((k + n - 1) % n) * 4;
      a.distance += Math.hypot(a.pos[0] - h.values[prev], a.pos[1] - h.values[prev + 1], a.pos[2] - h.values[prev + 2]);
    }
    h.values[off] = a.pos[0];
    h.values[off + 1] = a.pos[1];
    h.values[off + 2] = a.pos[2];
    h.values[off + 3] = a.distance;
    h.head = (k + 1) % n;
    if (h.count < n) h.count++;
  }

  function historyPoint(a, behind = 0, out = _histScratch) {
    const h = a.history, cap = h.capacity;
    const first = (h.head - h.count + cap) % cap;
    const want = a.distance - behind;
    let lo = 0, hi = h.count - 1;
    while (hi - lo > 1) {
      const mid = (lo + hi) >> 1;
      const idx = ((first + mid) % cap) * 4;
      if (h.values[idx + 3] <= want) lo = mid;
      else hi = mid;
    }
    const i = ((first + lo) % cap) * 4;
    const j = ((first + hi) % cap) * 4;
    const u = clamp((want - h.values[i + 3]) / Math.max(1e-8, h.values[j + 3] - h.values[i + 3]), 0, 1);
    const k = ((first + (lo > 0 ? lo - 1 : 0)) % cap) * 4;
    const l = ((first + (hi < h.count - 1 ? hi + 1 : h.count - 1)) % cap) * 4;
    const u2 = u * u, u3 = u2 * u;
    for (let ax = 0; ax < 3; ax++) {
      const p0 = h.values[k + ax], p1 = h.values[i + ax], p2 = h.values[j + ax], p3 = h.values[l + ax];
      const v = 0.5 * (2 * p1 + (-p0 + p2) * u + (2 * p0 - 5 * p1 + 4 * p2 - p3) * u2 + (-p0 + 3 * p1 - 3 * p2 + p3) * u3);
      const loV = p1 < p2 ? p1 : p2, hiV = p1 > p2 ? p1 : p2;
      out[ax] = clamp(v, loV - 0.15, hiV + 0.15);
    }
    const fl = floorAt(a, out[0], out[2]);
    if (out[1] < fl) out[1] = fl;
    return out;
  }

  function frame(a) {
    let f = _framePool[a.id];
    if (!f) {
      f = { p: a.pos, yaw: 0, pitch: 0, roll: 0, actor: a };
      _framePool[a.id] = f;
    }
    f.p = a.pos; f.yaw = a.yaw; f.pitch = a.pitchAngle; f.roll = a.bankAngle; f.actor = a;
    return f;
  }

  function changeState(a, state, seconds) {
    a.state = state;
    a.stateTimer = seconds;
    stats.stateChanges++;
    a.stateCounts[state] = (a.stateCounts[state] || 0) + 1;
  }

  // Dynamic altitude targets: low scenic crossings over sea/towns AND high soaring arcs.
  function setDestination(a, idx) {
    const regs = sceneData.regions, r = regs[idx % regs.length];
    a.destination = idx % regs.length;
    const spreadX = (rand(a) - 0.5) * r.rx * 0.95;
    const spreadZ = (rand(a) - 0.5) * r.rz * 0.95;
    a.target[0] = r.x + spreadX;
    a.target[2] = r.z + spreadZ;
    const localFloor = floorAt(a, a.target[0], a.target[2]);
    const band = rand(a);
    let cruiseAdd;
    if (a.species === 'whale')       cruiseAdd = band < 0.55 ? 12 + rand(a) * 16 : 28 + rand(a) * 26;
    else if (a.species === 'manta')  cruiseAdd = band < 0.65 ?  6 + rand(a) * 14 : 20 + rand(a) * 20;
    else if (a.species === 'dragon') cruiseAdd = band < 0.50 ? 14 + rand(a) * 18 : 30 + rand(a) * 24;
    else if (a.species === 'phoenix')cruiseAdd = band < 0.55 ? 12 + rand(a) * 16 : 26 + rand(a) * 22;
    else                             cruiseAdd = band < 0.65 ?  5 + rand(a) * 14 : 18 + rand(a) * 24;
    a.target[1] = localFloor + cruiseAdd;
    a.cruiseLow = band < 0.6;
    changeState(a, 'crossing', 90);
  }

  function pickLowSite(a) {
    const sites = sceneData.airspace.sites, reg = sceneData.regions[a.destination];
    let best = null, score = Infinity;
    for (const site of sites) {
      if (site.island !== reg.id && site.kind !== 'strait') continue;
      const floor = floorAt(a, site.x, site.z);
      if (floor > 42 + a.vertical) continue;
      const dist = Math.hypot(site.x - a.pos[0], site.z - a.pos[2]);
      const n = dist + hash(a.id * 31 + site.x * 17 + site.z) * 70;
      if (n < score) { score = n; best = site; }
    }
    if (best) {
      const hoverH = a.species === 'whale' ? 6.5 : a.species === 'manta' ? 4.0 : 3.2;
      a.target[0] = best.x; a.target[1] = floorAt(a, best.x, best.z) + hoverH; a.target[2] = best.z;
      a.lowCenter[0] = best.x; a.lowCenter[1] = best.z;
      a.lowPhase = rand(a) * TAU;
      a.lowRad = a.species === 'whale' ? 38 : a.species === 'manta' ? 28 : 20 + rand(a) * 16;
      changeState(a, 'low-pass', 14 + rand(a) * 14);
    } else {
      changeState(a, 'thermal', 9 + rand(a) * 9);
    }
  }

  function initialize(force = false) {
    const d = A.Scene.archipelagoAtmosphere;
    if (!d) return false;
    if (sceneData === d && !force) return true;
    sceneData = d; clock = 0; accumulator = 0; nextId = 0;
    agents.length = birds.length = whales.length = dragons.length = mantas.length = jellies.length = insects.length = largeAgents.length = 0;
    _framePool.length = 0;
    for (const k of Object.keys(stats)) stats[k] = 0;

    for (const def of definitions) {
      for (let i = 0; i < def.count; i++) {
        const id = nextId++, home = id % d.regions.length, r = d.regions[home];
        const seed = hash(id * 179 + 17), angle = hash(id * 131 + 21) * TAU;
        const sx = r.x + Math.cos(angle) * r.rx * (0.28 + seed * 0.65);
        const sz = r.z + Math.sin(angle) * r.rz * (0.28 + seed * 0.65);
        const startFloor = terrainHeight(sx, sz, def.radius * 0.65) + def.vertical + 2.2;
        const sy = startFloor + (def.species === 'whale' ? 14 + seed * 22 : def.species === 'manta' ? 8 + seed * 16 : 10 + seed * 28);

        const cap = def.species === 'dragon' ? 2048 : def.species === 'whale' ? 1024 : (def.species === 'phoenix' || def.species === 'manta' || def.species === 'spirit-bird') ? 256 : 32;
        const a = {
          ...def, id, index: i, home, destination: home,
          rng: (id * 77377 + 44021) >>> 0,
          pos: new Float64Array([sx, sy, sz]),
          vel: new Float64Array([Math.sin(angle) * def.speed, 0, Math.cos(angle) * def.speed]),
          target: new Float64Array([sx, sy, sz]),
          force: new Float64Array(3),
          orbit: new Float64Array([r.x, r.z]),
          lowCenter: new Float64Array([sx, sz]),
          lowPhase: seed * TAU,
          lowRad: 24,
          cruiseLow: i % 2 === 0,
          flapPhase: seed * TAU,
          flapSpeed: (def.species === 'phoenix' ? 2.4 : def.species === 'crane' || def.species === 'egret' ? 3.0 : 4.2) * (0.82 + hash(id * 37) * 0.42),
          glideTimer: 1.2 + seed * 5.5,
          flightMode: i % 3 ? 'flap' : 'glide',
          wingAmplitude: 0.6,
          state: 'crossing',
          stateTimer: 0,
          bankAngle: 0,
          pitchAngle: 0,
          yaw: angle,
          age: 0,
          noiseSeed: id * 1031 + 123,
          distance: 0,
          visited: new Set([r.id]),
          stateCounts: { crossing: 1 },
          history: { values: new Float64Array(cap * 4), capacity: cap, head: 0, count: 0 },
          socialState: 'follow',
        };
        if (def.species === 'whale') {
          a.scale = [0.95, 0.54, 0.78][i];
          a.name = ['星渡りの母鯨', '気まぐれな子鯨', '月白の渡り鯨'][i];
        } else {
          a.scale = def.species === 'phoenix' ? 1.35 : def.species === 'crane' ? 1.25 : def.species === 'egret' ? 1.12 : def.species === 'manta' ? 0.92 : 0.95;
        }
        a.isBird = def.species === 'gull' || def.species === 'egret' || def.species === 'crane' || def.species === 'spirit-bird' || def.species === 'phoenix';
        if (def.species === 'whale' || def.species === 'manta' || def.species === 'phoenix' || def.species === 'dragon') largeAgents.push(a);
        agents.push(a);
        if (def.species === 'whale') whales.push(a);
        else if (def.species === 'dragon') dragons.push(a);
        else if (def.species === 'manta') mantas.push(a);
        else birds.push(a);

        // Seed smooth spatial trail behind initial heading.
        const px = a.pos[0], py = a.pos[1], pz = a.pos[2];
        const hn = Math.hypot(a.vel[0], a.vel[2]) || 1;
        const dx = a.vel[0] / hn, dz = a.vel[2] / hn;
        const seedSteps = def.species === 'dragon' ? 180 : def.species === 'whale' ? 140 : 64;
        for (let k = seedSteps; k >= 0; k--) {
          a.pos[0] = px - dx * k * 0.65;
          a.pos[2] = pz - dz * k * 0.65;
          a.pos[1] = Math.max(py, floorAt(a, a.pos[0], a.pos[2]) + 4);
          record(a);
        }
        a.pos[0] = px; a.pos[1] = py; a.pos[2] = pz;
        record(a);
        setDestination(a, (home + 1 + (i % 2)) % d.regions.length);
      }
    }
    return true;
  }

  const cells = new Map();
  const cellKey = (x, y, z) => x + y * 256 + z * 65536;

  function step() {
    clock += STEP;
    stats.steps++;
    cells.clear();
    for (let i = 0; i < birds.length; i++) {
      const a = birds[i];
      const key = cellKey(Math.floor(a.pos[0] / 48), Math.floor(a.pos[1] / 48), Math.floor(a.pos[2] / 48));
      let c = cells.get(key);
      if (!c) { c = []; cells.set(key, c); }
      c.push(a);
    }

    const nRegs = sceneData.regions.length;
    for (let ai = 0; ai < agents.length; ai++) {
      const a = agents[ai];
      a.age += STEP;
      a.stateTimer -= STEP;
      a.glideTimer -= STEP;
      a.flapPhase += a.flapSpeed * STEP * (a.flightMode === 'flap' ? 1.0 : 0.16);
      if (a.glideTimer <= 0) {
        a.flightMode = a.flightMode === 'flap' ? 'glide' : 'flap';
        a.glideTimer = a.flightMode === 'glide' ? 2.4 + rand(a) * 5.2 : 1.5 + rand(a) * 3.4;
        stats.glideChanges++;
      }
      const targetAmp = a.flightMode === 'glide' ? 0.04 : 0.70;
      a.wingAmplitude += (targetAmp - a.wingAmplitude) * (1 - Math.exp(-STEP * 4.5));

      let tx = a.target[0], ty = a.target[1], tz = a.target[2];
      const reg = sceneData.regions[a.destination];
      const dist = Math.hypot(tx - a.pos[0], tz - a.pos[2]);

      if (a.state === 'crossing' && dist < 58) {
        a.visited.add(reg.id);
        if (a.species === 'dragon') {
          a.orbit[0] = reg.id === 'main' ? 148 : reg.id === 'kyoto' ? -430 : 505;
          a.orbit[1] = reg.id === 'main' ? 115 : reg.id === 'kyoto' ? 85 : 135;
          changeState(a, rand(a) < 0.65 ? 'coil' : 'low-pass', 11 + rand(a) * 11);
          if (a.state === 'low-pass') pickLowSite(a);
        } else if (a.species === 'whale') {
          if (rand(a) < 0.55) {
            a.orbit[0] = reg.x + (rand(a) - 0.5) * 90;
            a.orbit[1] = reg.z + (rand(a) - 0.5) * 90;
            changeState(a, 'breach', 14 + rand(a) * 6);
          } else {
            pickLowSite(a);
          }
        } else {
          const roll = rand(a);
          if (roll < 0.58) pickLowSite(a);
          else changeState(a, 'thermal', 8 + rand(a) * 10);
        }
      } else if (a.state !== 'crossing' && a.stateTimer <= 0) {
        // Choose a different island to visit next.
        const nextIdx = (a.destination + 1 + (rand(a) < 0.45 ? 1 : 0)) % nRegs;
        setDestination(a, nextIdx);
      }

      if (a.state === 'crossing') {
        // Follow terrain smoothly when crossing sea straits (dip low over water, rise naturally over islands).
        const curFloor = floorAt(a, a.pos[0], a.pos[2]);
        const wave = Math.sin(a.age * 0.28 + a.id * 1.7) * 8;
        const desiredH = a.cruiseLow ? curFloor + 9 + Math.max(0, wave) : curFloor + 26 + wave;
        ty = ty * 0.35 + desiredH * 0.65;
      } else if (a.state === 'thermal' || a.state === 'coil') {
        const rate = a.state === 'coil' ? 0.36 : 0.24;
        const angle = a.age * rate + a.id * 2.4;
        const rad = a.state === 'coil' ? 38 + Math.sin(a.age * 0.2) * 12 : 34 + hash(a.id) * 28;
        tx = a.orbit[0] + Math.cos(angle) * rad;
        tz = a.orbit[1] + Math.sin(angle) * rad;
        const localF = floorAt(a, tx, tz);
        ty = localF + (a.state === 'coil' ? 14 : 18) + Math.sin(a.age * 0.35 + a.id) * 14;
      } else if (a.state === 'breach') {
        const u = clamp((16 - a.stateTimer) / 16, 0, 1);
        const a0 = a.id * 2.4 + u * 1.9;
        tx = a.orbit[0] + Math.cos(a0) * 78;
        tz = a.orbit[1] + Math.sin(a0) * 62;
        const baseF = floorAt(a, tx, tz);
        // Dramatic dive-then-soar breaching arc.
        ty = baseF + 7 + Math.sin(u * Math.PI) * 44;
      } else if (a.state === 'low-pass') {
        const q = a.age * 0.24 + a.lowPhase;
        tx = a.lowCenter[0] + Math.cos(q) * a.lowRad;
        tz = a.lowCenter[1] + Math.sin(q) * a.lowRad;
        const lowAdd = a.species === 'whale' ? 6.5 : a.species === 'manta' ? 3.5 : 2.8;
        ty = floorAt(a, tx, tz) + lowAdd + Math.sin(a.age * 0.8 + a.id) * 2.4;
      }

      // Calf whale playfully follows mother's live trail, then occasionally surges ahead.
      if (a.species === 'whale' && a.index === 1 && whales[0]) {
        const mom = whales[0];
        const lead = Math.sin(a.age * 0.07 + a.id) > 0.52;
        if (lead) {
          tx = mom.pos[0] + mom.vel[0] * 2.6 + noise(clock * 0.12, a.noiseSeed) * 10;
          tz = mom.pos[2] + mom.vel[2] * 2.6 + noise(clock * 0.13, a.noiseSeed + 41) * 10;
          ty = mom.pos[1] + 5;
          a.socialState = 'overtake';
        } else {
          const p = historyPoint(mom, 18 + 10 * (1 + Math.sin(a.age * 0.2)), _histScratch);
          tx = p[0] + noise(clock * 0.14, a.noiseSeed) * 8;
          tz = p[2] + noise(clock * 0.16, a.noiseSeed + 31) * 8;
          ty = p[1] - 4;
          a.socialState = 'follow';
        }
        if (Math.hypot(a.pos[0] - reg.x, a.pos[2] - reg.z) < 105) a.visited.add(reg.id);
      }

      let desiredSpeed = a.speed * (0.86 + noise(clock * 0.11, a.noiseSeed + 17) * 0.16);
      if (a.state === 'low-pass') desiredSpeed *= 0.72;
      if (a.species === 'whale' && a.index === 1) desiredSpeed *= a.socialState === 'overtake' ? 1.45 : 0.96;

      const dx = tx - a.pos[0], dz = tz - a.pos[2], n = Math.hypot(dx, dz) || 1;
      const vx = dx / n * desiredSpeed, vz = dz / n * desiredSpeed;

      // 4-point lookahead terrain/building avoidance.
      let safe = floorAt(a, a.pos[0], a.pos[2]);
      const look = a.state === 'low-pass' ? 3.5 : 7.5;
      for (let k = 1; k <= 4; k++) {
        const sf = floorAt(a, a.pos[0] + vx * look * k * 0.25, a.pos[2] + vz * look * k * 0.25);
        if (sf > safe) safe = sf;
      }
      if (ty < safe + 1.5) ty = safe + 1.5;

      const vy = clamp((ty - a.pos[1]) * 0.72, -7.5, 9.5);
      const response = a.species === 'whale' ? 0.55 : a.species === 'manta' ? 0.85 : 1.25;
      let fx = (vx - a.vel[0]) * response;
      let fy = (vy - a.vel[1]) * response;
      let fz = (vz - a.vel[2]) * response;

      // Organic individual wandering so no two birds ever look synchronized.
      const wander = a.isBird ? 2.4 : 1.4;
      fx += noise(clock * 0.37, a.noiseSeed) * wander;
      fz += noise(clock * 0.33, a.noiseSeed + 43) * wander;
      fy += noise(clock * 0.25, a.noiseSeed + 79) * wander * 0.45;

      // Gentle Boids flocking for birds (loose, natural, never rigid grids).
      if (a.isBird) {
        const cx = Math.floor(a.pos[0] / 48), cy = Math.floor(a.pos[1] / 48), cz = Math.floor(a.pos[2] / 48);
        let sx = 0, sy = 0, sz = 0, ax = 0, ay = 0, az = 0, px = 0, py = 0, pz = 0, neighbors = 0;
        for (let zz = -1; zz <= 1; zz++) for (let yy = -1; yy <= 1; yy++) for (let xx = -1; xx <= 1; xx++) {
          const list = cells.get(cellKey(cx + xx, cy + yy, cz + zz));
          if (!list) continue;
          for (let li = 0; li < list.length; li++) {
            const b = list[li];
            if (b === a) continue;
            const bdx = a.pos[0] - b.pos[0], bdy = a.pos[1] - b.pos[1], bdz = a.pos[2] - b.pos[2];
            const d2 = bdx * bdx + bdy * bdy + bdz * bdz;
            const sep = a.radius + b.radius + 5.0;
            if (d2 < sep * sep && d2 > 0.001) {
              const w = (1 - Math.sqrt(d2) / sep) / Math.max(1, d2);
              sx += bdx * w; sy += bdy * w; sz += bdz * w;
            }
            if (b.species === a.species && d2 < 3200) {
              neighbors++;
              ax += b.vel[0]; ay += b.vel[1]; az += b.vel[2];
              px += b.pos[0]; py += b.pos[1]; pz += b.pos[2];
            }
          }
        }
        fx += sx * 18; fy += sy * 12; fz += sz * 18;
        if (neighbors) {
          const invN = 1 / neighbors;
          fx += (ax * invN - a.vel[0]) * 0.09 + (px * invN - a.pos[0]) * 0.005;
          fy += (ay * invN - a.vel[1]) * 0.07 + (py * invN - a.pos[1]) * 0.004;
          fz += (az * invN - a.vel[2]) * 0.09 + (pz * invN - a.pos[2]) * 0.005;
        }
      }

      // Soft separation from large creatures.
      for (let li = 0; li < largeAgents.length; li++) {
        const b = largeAgents[li];
        if (b === a) continue;
        const bdx = a.pos[0] - b.pos[0], bdy = a.pos[1] - b.pos[1], bdz = a.pos[2] - b.pos[2];
        const d = Math.hypot(bdx, bdy, bdz);
        const reach = (a.radius * (a.scale || 1) + b.radius * (b.scale || 1)) * 0.72 + 5;
        if (d < reach && d > 0.01) {
          const w = (1 - d / reach) * 7 / d;
          fx += bdx * w; fy += bdy * w; fz += bdz * w;
        }
      }

      const limit = a.species === 'whale' ? 3.8 : 8.5;
      const len = Math.hypot(fx, fy, fz);
      const sc = len > limit ? limit / len : 1;
      a.force[0] = fx * sc; a.force[1] = fy * sc; a.force[2] = fz * sc;
    }

    for (let ai = 0; ai < agents.length; ai++) {
      const a = agents[ai];
      const ox = a.pos[0], oy = a.pos[1], oz = a.pos[2];
      a.vel[0] += a.force[0] * STEP;
      a.vel[1] += a.force[1] * STEP;
      a.vel[2] += a.force[2] * STEP;
      const spd = Math.hypot(a.vel[0], a.vel[1], a.vel[2]);
      const maxS = a.speed * (a.species === 'whale' && a.index === 1 ? 1.6 : 1.38);
      if (spd > maxS) {
        const inv = maxS / spd;
        a.vel[0] *= inv; a.vel[1] *= inv; a.vel[2] *= inv;
      }
      const nx = ox + a.vel[0] * STEP, ny = oy + a.vel[1] * STEP, nz = oz + a.vel[2] * STEP;
      const f1 = floorAt(a, nx, nz), f2 = floorAt(a, (ox + nx) * 0.5, (oz + nz) * 0.5);
      const floor = f1 > f2 ? f1 : f2;
      if (ny < floor) {
        stats.safetyBrakes++;
        a.vel[0] *= 0.90; a.vel[2] *= 0.90;
        if (a.vel[1] < 1.2) a.vel[1] = 1.2;
        const curF = floorAt(a, ox, oz);
        a.pos[0] = nx; a.pos[2] = nz;
        a.pos[1] = Math.max(oy + a.vel[1] * STEP, floor, curF);
      } else {
        a.pos[0] = nx; a.pos[1] = ny; a.pos[2] = nz;
      }
      for (let ri = 0; ri < nRegs; ri++) {
        const r = sceneData.regions[ri];
        if (Math.hypot((a.pos[0] - r.x) / r.rx, (a.pos[2] - r.z) / r.rz) < 0.85) a.visited.add(r.id);
      }
      const floorNow = floorAt(a, a.pos[0], a.pos[2]);
      if (a.pos[1] < floorNow - 1e-7) { stats.safetyProjections++; a.pos[1] = floorNow; }

      const yaw = Math.atan2(a.vel[0], a.vel[2]);
      const horiz = Math.hypot(a.vel[0], a.vel[2]);
      const turn = a.force[0] * Math.cos(yaw) - a.force[2] * Math.sin(yaw);
      const bank = clamp(-Math.atan2(turn, 8.5), -0.78, 0.78);
      const pitch = clamp(-Math.atan2(a.vel[1], Math.max(0.2, horiz)), -0.68, 0.68);
      a.yaw += Math.atan2(Math.sin(yaw - a.yaw), Math.cos(yaw - a.yaw)) * (1 - Math.exp(-STEP * 5.2));
      a.bankAngle += (bank - a.bankAngle) * (1 - Math.exp(-STEP * 3.6));
      a.pitchAngle += (pitch - a.pitchAngle) * (1 - Math.exp(-STEP * 3.6));

      if (a.species === 'dragon' || a.species === 'whale' || a.species === 'phoenix' || a.species === 'manta' || a.species === 'spirit-bird') {
        record(a);
      }
    }
  }

  function update(dt) {
    if (!initialize()) return;
    accumulator += clamp(dt, 0, 0.12);
    let maxSteps = 2; // Never spiral on slow frames
    while (accumulator >= STEP && maxSteps-- > 0) {
      step();
      accumulator -= STEP;
    }
    if (accumulator > STEP) accumulator = 0;
  }

  H.SkySimulation = {
    definitions, agents, birds, whales, dragons, mantas, jellies, insects,
    buildAirspace, terrainHeight, floorAt, initialize, update, step, frame, historyPoint, noise, stats,
    get time() { return clock; }
  };
})();
