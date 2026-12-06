// Three-island atmospheric sky festival (v115):
// - Soft wide flat-bottomed voxel clouds across all 3 islands
// - Daytime & twilight fantasy: sunbeams (god rays), pastel rainbow arches, sunlit floating motes
// - Distinct 4-season magic: Spring sakura flurry, Summer fireflies & rainbows, Autumn crimson/gold leaves & amber rays, Winter diamond dust & aurora
(() => {
  'use strict';
  const H = window.Hidamari, A = H.Arch, E = H.Engine, clamp = H.Math.clamp;
  const colors = new Map(), C = hex => {
    if (!colors.has(hex)) colors.set(hex, H.Math.hexToRgb(hex));
    return colors.get(hex);
  };
  const palettes = {
    main:  ['#ffca74', '#ef9fba', '#c7b6ef'].map(C),
    kyoto: ['#f3a3c7', '#f0ca72', '#bfa4ea'].map(C),
    snow:  ['#a8d8f5', '#eef4fa', '#f0be7a'].map(C),
  };
  const seasonOrbPalettes = [
    ['#ffd1e6', '#fff2cc', '#ffe3f1'].map(C), // 0: Spring (Sakura & soft gold)
    ['#9ef5e8', '#fff5c8', '#b8e4ff'].map(C), // 1: Summer (Emerald aqua & sunlit pearl)
    ['#ffbd69', '#ff8e6e', '#ffe49e'].map(C), // 2: Autumn (Amber, crimson & gold)
    ['#c8ecff', '#ffffff', '#d8d4ff'].map(C), // 3: Winter (Diamond ice & silver)
  ];
  const rainbowCols = ['#ff8585', '#ffb870', '#ffe97d', '#8ef0a8', '#7cd8ff', '#a89eff', '#e5a4ff'].map(C);
  const rayDayCol = C('#fff4d6'), rayDuskCol = C('#ffc288'), rayWinterCol = C('#d8eeff');

  const random = n => H.SkySimulation.noise(n * 0.137, 10491) * 0.5 + 0.5;
  let data = null, clock = 0;
  const rockets = [], sparks = [], events = [];
  const MAX_SPARKS = 2200;

  function prepare() {
    const d = A.Scene.archipelagoAtmosphere;
    if (!d) return null;
    if (d.festival && d.festival.version === 120) return d.festival;

    const orbs = [], skyLanterns = [], fireworkSites = [], meteors = [], clouds = [], sunbeams = [], rainbows = [];
    for (const [ri, r] of d.regions.entries()) {
      // Rich mix of large & medium glowing orbs (visible softly in daytime/dusk AND radiant at night!).
      for (let i = 0; i < 20; i++) {
        const a = i * 2.39996, rad = Math.sqrt((i + 0.5) / 20);
        const x = r.x + Math.cos(a) * r.rx * rad * 0.88;
        const z = r.z + Math.sin(a) * r.rz * rad * 0.88;
        const h = H.SkySimulation.terrainHeight(x, z, 0.8);
        const isLarge = i % 3 === 0;
        orbs.push({
          island: r.id, x, y: h + 2.4 + random(i + ri * 17) * (isLarge ? 12 : 7), z,
          size: isLarge ? 0.88 + random(i + ri * 37) * 0.55 : 0.36 + random(i + ri * 37) * 0.30,
          phase: i * 1.77 + ri, color: i % 3
        });
      }
      // Rising sky lanterns across all 3 islands (dusk & night).
      for (let i = 0; i < 15; i++) {
        const a = i * 2.39996 + 0.4, rad = Math.sqrt((i + 0.5) / 15);
        const lx = r.x + Math.cos(a) * r.rx * rad * 0.65;
        const lz = r.z + Math.sin(a) * r.rz * rad * 0.65;
        skyLanterns.push({
          island: r.id, x: lx, z: lz,
          baseY: H.SkySimulation.terrainHeight(lx, lz, 2) + 3.5,
          phase: random(i * 3 + ri * 27),
          period: 64 + random(i + ri) * 40
        });
      }
      for (let i = 0; i < 4; i++) {
        const a = (0.22 + i * 0.44) * Math.PI;
        const x = r.x + Math.cos(a) * (r.rx + 26), z = r.z + Math.sin(a) * (r.rz + 26);
        fireworkSites.push({ island: r.id, x, y: H.SkySimulation.terrainHeight(x, z, 3) + 1, z, palette: palettes[r.id] });
      }
      for (let i = 0; i < 3; i++) {
        meteors.push({
          island: r.id,
          x: r.x - r.rx - 70 + i * r.rx * 0.55,
          z: r.z + (i % 2 ? 1 : -1) * r.rz * 1.02,
          vz: i % 2 ? -80 : 80,
          y: d.ceiling + 175 + i * 12,
          phase: ri * 5.3 + i * 8.1,
          period: 30 + i * 11
        });
      }
      // Slanted heavenly sunbeams (God Rays) descending softly over each island's scenic landmarks during day & magic hour.
      for (let i = 0; i < 4; i++) {
        const a = (i / 4) * Math.PI * 2 + ri * 0.8;
        const bx = r.x + Math.cos(a) * r.rx * 0.38;
        const bz = r.z + Math.sin(a) * r.rz * 0.35;
        const by = H.SkySimulation.terrainHeight(bx, bz, 4) + 6;
        sunbeams.push({ island: r.id, x: bx, y: by, z: bz, height: 85 + (i % 2) * 25, width: 7.5 + (i % 3) * 2.5, phase: ri * 2.1 + i * 1.6 });
      }
    }

    // Two ethereal pastel rainbow arches spanning the scenic straits between Kyoto <-> Main and Main <-> Snow (day & magic hour!).
    rainbows.push({ x: -115, y: 18, z: 120, radius: 92, yaw: 0.28, phase: 0.0 });
    rainbows.push({ x: 345,  y: 20, z: 135, radius: 88, yaw: -0.25, phase: 2.1 });

    // 24 wide, flat-bottomed, airy clouds placed safely above all islands.
    for (let i = 0; i < 24; i++) {
      const r = d.regions[i % d.regions.length], a = i * 2.39996;
      const distMul = 0.55 + (i % 4) * 0.28;
      clouds.push({
        island: r.id,
        x: r.x + Math.cos(a) * r.rx * distMul,
        z: r.z + Math.sin(a) * r.rz * distMul,
        y: d.ceiling + 64 + (i % 4) * 16 + random(i * 7) * 12,
        scale: 0.90 + random(i * 11) * 0.82,
        phase: i * 0.83,
        speed: 0.42 + random(i) * 0.45,
        shape: i % 3
      });
    }

    const aurora = { x: 512, z: -150, y: d.ceiling + 155, width: 340, height: 60, columns: 44, rows: 5 };
    d.festival = { orbs, skyLanterns, fireworkSites, meteors, clouds, sunbeams, rainbows, aurora, version: 128 };
    return d.festival;
  }

  function ensure() {
    const d = A.Scene.archipelagoAtmosphere;
    if (!d) return null;
    if (data !== d) {
      data = d; clock = 0;
      rockets.length = sparks.length = events.length = 0;
      if (!d.festival || d.festival.version !== 120) prepare();
      d.festival.fireworkSites.forEach((s, i) => { s.next = 4 + i * 2.4; });
    }
    return d.festival;
  }

  function launch(cx = 158, cz = 157) {
    const f = ensure();
    if (!f || rockets.length >= 14) return;
    let site = f.fireworkSites[0], distance = Infinity;
    for (const s of f.fireworkSites) {
      const d = (s.x - cx) ** 2 + (s.z - cz) ** 2;
      if (d < distance) { distance = d; site = s; }
    }
    const seed = events.length + site.x * 0.13 + clock;
    const region = data.regions.find(r => r.id === site.island);
    H.Life?.notifyFirework(region.x, region.z, site.x, site.z);
    rockets.push({
      x: site.x, y: site.y, z: site.z,
      vx: Math.sin(seed) * 0.6, vz: Math.cos(seed) * 0.6,
      vy: 30 + random(seed) * 8,
      targetY: Math.max(data.ceiling + 42, site.y + 82) + random(seed + 1) * 38,
      island: site.island, col: site.palette[events.length % 3],
      willow: events.length % 3 === 0, life: 0
    });
    events.push({ type: 'launch', island: site.island, x: site.x, z: site.z, time: clock });
    if (events.length > 300) events.shift();
  }

  function update(dt, t, night, world, sound) {
    const f = ensure();
    if (!f) return;
    dt = clamp(dt, 0, 0.12);
    clock += dt;
    if (night > 0.12) {
      for (let i = 0; i < f.fireworkSites.length; i++) {
        const s = f.fireworkSites[i];
        if (clock >= s.next) {
          launch(s.x, s.z);
          s.next = clock + 26 + (i % 3) * 7 + random(clock + i) * 10;
        }
      }
    }
    for (let i = rockets.length - 1; i >= 0; i--) {
      const r = rockets[i];
      r.life += dt; r.y += r.vy * dt; r.x += r.vx * dt; r.z += r.vz * dt; r.vy -= 1.3 * dt;
      if (r.y >= r.targetY || r.vy < 10) {
        const count = r.willow ? 96 : 84;
        for (let j = 0; j < count && sparks.length < MAX_SPARKS; j++) {
          const u = 1 - 2 * (j + 0.5) / count, a = j * 2.39996, n = Math.sqrt(1 - u * u);
          const speed = r.willow ? 8.5 + random(j + clock) * 9 : 11.5 + random(j + clock) * 12;
          sparks.push({
            x: r.x, y: r.y, z: r.z,
            vx: Math.cos(a) * n * speed, vy: u * speed, vz: Math.sin(a) * n * speed,
            age: 0, max: r.willow ? 5.0 : 3.2, willow: r.willow,
            col: j % 11 === 0 ? C('#fff2d4') : r.col,
            size: 0.21 + random(j) * 0.11
          });
        }
        events.push({ type: 'burst', island: r.island, x: r.x, y: r.y, z: r.z, time: clock });
        if (sound && world && Math.abs((world.timeOfDay || 20) - 20) < 5) sound.playFireworkBoom();
        rockets.splice(i, 1);
      }
    }
    for (let i = sparks.length - 1; i >= 0; i--) {
      const p = sparks[i];
      p.age += dt;
      if (p.age > p.max) { sparks[i] = sparks[sparks.length - 1]; sparks.pop(); continue; }
      p.vy -= dt * (p.willow ? 2.6 : 3.3);
      const drag = Math.exp(-dt * (p.willow ? 0.38 : 0.17));
      p.vx *= drag; p.vy *= drag; p.vz *= drag;
      p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt;
    }
  }

  // Soft, wide, flat-bottomed airy voxel clouds (Width:Height ≈ 9:1)
  const cloudShapes = [];
  const cloudTemplates = [
    [[-12, 0.2, 0, 8.5, 1.5, 5.2], [-4, 0.9, 1, 9.5, 2.3, 6.4], [5, 1.2, -0.5, 10.0, 2.6, 6.2], [13, 0.4, 0.8, 8.0, 1.7, 5.0], [1, 0.3, -4.5, 7.5, 1.5, 4.4]],
    [[-15, 0.2, 0.5, 9.0, 1.3, 4.5], [-5, 0.7, 0, 10.5, 2.0, 5.4], [6, 0.8, -0.8, 10.0, 2.1, 5.2], [16, 0.2, 0.4, 8.5, 1.3, 4.2]],
    [[-9, 0.5, -1, 8.8, 2.1, 5.8], [0, 1.3, 0.5, 9.6, 2.7, 6.5], [10, 0.6, -0.6, 8.2, 1.9, 5.4], [-3, 0.2, 4.8, 6.8, 1.3, 4.0]],
  ];
  for (let shape = 0; shape < 3; shape++) {
    const boxes = [], lobes = cloudTemplates[shape];
    const stepX = 3.5, stepZ = 3.3, stepY = 0.90;
    const inside = (x, y, z) => {
      if (y < -0.35) return false;
      for (let i = 0; i < lobes.length; i++) {
        const [cx, cy, cz, rx, ry, rz] = lobes[i];
        const dx = (x - cx) / rx, dy = (y - cy) / ry, dz = (z - cz) / rz;
        if (dx * dx + dy * dy + dz * dz < 1.0) return true;
      }
      return false;
    };
    for (let z = -10; z <= 10; z += stepZ) {
      for (let y = 0; y <= 3.8; y += stepY) {
        for (let x = -22; x <= 22; x += stepX) {
          if (!inside(x, y, z)) continue;
          if (inside(x - stepX, y, z) && inside(x + stepX, y, z) &&
              inside(x, y - stepY, z) && inside(x, y + stepY, z) &&
              inside(x, y, z - stepZ) && inside(x, y, z + stepZ)) continue;
          boxes.push({
            x, y, z,
            sx: stepX * 1.06, sy: stepY * 1.08, sz: stepZ * 1.06,
            band: clamp(Math.floor(y / 0.90), 0, 4)
          });
        }
      }
    }
    cloudShapes.push(boxes);
  }

  const cloudColors = Array.from({ length: 5 }, () => [1, 1, 1]);
  const dayTop = C('#ffffff'), dayBot = C('#e6f0fa');
  const sunsetTop = C('#ffecd0'), sunsetBot = C('#f7b8a4');
  const nightTop = C('#d6e5fa'), nightBot = C('#9fb6d6');
  const lanternBodyCols = { kyoto: C('#f2be91'), snow: C('#ecc896'), main: C('#f5ca92') };
  const lanternFrameCol = C('#865d41'), lanternCapCol = C('#9f6743');
  const meteorCoreCol = C('#eef5fc'), meteorGlowCol = C('#b8d4f2');
  const auroraCols = [C('#84c9b2'), C('#a89ee0')];

  function draw(push, t, night, world, cam, vp) {
    const f = ensure();
    if (!f) return;
    const visible = H.ArchipelagoAtmosphere.visible, glow = E.addLuminousBox;
    const hr = world?.timeOfDay ?? 14;
    const season = ((world?.season ?? 0) % 4 + 4) % 4;
    const dusk = clamp(1 - Math.abs(hr - 17.5) / 2.4, 0, 1);
    const dawn = clamp(1 - Math.abs(hr - 6.6) / 2.0, 0, 1);
    const magicHour = Math.max(dusk, dawn);
    const dayStrength = clamp(1 - night * 1.15, 0, 1);
    const cloudEmit = 0.24 * dayStrength + 0.14 * night + 0.10 * magicHour;

    // 1) Airy, luminous clouds tinted gracefully by time of day & season.
    for (let band = 0; band < 5; band++) {
      const hFrac = band / 4;
      for (let k = 0; k < 3; k++) {
        const dCol = dayBot[k] * (1 - hFrac) + dayTop[k] * hFrac;
        const nCol = nightBot[k] * (1 - hFrac) + nightTop[k] * hFrac;
        const sCol = sunsetBot[k] * (1 - hFrac) + sunsetTop[k] * hFrac;
        const base = dCol * (1 - night) + nCol * night;
        cloudColors[band][k] = base * (1 - magicHour * 0.72) + sCol * magicHour * 0.72;
      }
    }
    for (let ci = 0; ci < f.clouds.length; ci++) {
      const c = f.clouds[ci];
      const x = ((c.x + clock * c.speed + 850) % 1700 + 1700) % 1700 - 850;
      const z = c.z + Math.sin(clock * 0.02 + c.phase) * 10;
      const y = c.y + Math.sin(clock * 0.035 + c.phase) * 1.4;
      if (!visible(x, y, z, 36 * c.scale, cam, vp)) continue;
      const boxes = cloudShapes[c.shape], sc = c.scale;
      for (let bi = 0; bi < boxes.length; bi++) {
        const b = boxes[bi];
        push(x + b.x * sc, y + b.y * sc, z + b.z * sc, b.sx * sc, b.sy * sc, b.sz * sc, 0, 0, 0, cloudColors[b.band], cloudEmit);
      }
    }

    // 2) DAYTIME & MAGIC HOUR FANTASY: Heavenly slanted Sunbeams (God Rays)
    if (dayStrength > 0.12 || magicHour > 0.15) {
      const rayVis = Math.max(dayStrength * 0.65, magicHour * 1.0);
      const rayCol = magicHour > 0.35 ? rayDuskCol : (season === 3 ? rayWinterCol : rayDayCol);
      for (let si = 0; si < f.sunbeams.length; si++) {
        const sb = f.sunbeams[si];
        if (!visible(sb.x, sb.y + sb.height * 0.5, sb.z, sb.height * 0.6, cam, vp)) continue;
        const pulse = 0.55 + 0.45 * Math.sin(t * 0.38 + sb.phase);
        const alpha = (0.013 + 0.011 * magicHour) * rayVis * pulse;
        const tiltX = hr < 12 ? 0.24 : -0.24;
        for (let seg = 0; seg < 6; seg++) {
          const u = seg / 5;
          const ry = sb.y + u * sb.height;
          const rx = sb.x + u * sb.height * tiltX;
          const rz = sb.z + u * sb.height * 0.12;
          const w = sb.width * (0.75 + u * 0.55);
          const fade = Math.sin(u * Math.PI);
          if (fade < 0.08) continue;
          glow(rx, ry, rz, w, sb.height / 5.2, w * 0.55, 0.3, 0, -tiltX, rayCol, alpha * fade);
        }
      }

      // 3) DAYTIME & MAGIC HOUR FANTASY: Ethereal Pastel Rainbow Arches (strongest in Spring & Summer, gentle in Autumn)
      if (season !== 3 && dayStrength > 0.25) {
        const rbStrength = (season === 1 ? 0.032 : season === 0 ? 0.026 : 0.020) * dayStrength * (0.8 + 0.2 * Math.sin(t * 0.2));
        for (let ri = 0; ri < f.rainbows.length; ri++) {
          const rb = f.rainbows[ri];
          if (!visible(rb.x, rb.y + rb.radius * 0.5, rb.z, rb.radius * 1.1, cam, vp)) continue;
          const cy = Math.cos(rb.yaw), sy = Math.sin(rb.yaw);
          const segs = 16;
          for (let s = 1; s < segs; s++) {
            const u = s / segs, ang = u * Math.PI;
            const archFade = Math.sin(ang);
            const ca = Math.cos(ang), sa = Math.sin(ang);
            for (let b = 0; b < 7; b++) {
              const rad = rb.radius - b * 1.65;
              const lx = ca * rad, ly = sa * rad;
              const wx = rb.x + cy * lx, wy = rb.y + ly, wz = rb.z - sy * lx;
              glow(wx, wy, wz, rad * 0.22, 1.75, 1.6, rb.yaw, 0, ang - Math.PI * 0.5, rainbowCols[b], rbStrength * archFade);
            }
          }
        }
      }
    }

    // 4) ALL-DAY BREATHING LUMINOUS ORBS (Sunlit seasonal motes by day/dusk, radiant spirit orbs at night!)
    const sPal = seasonOrbPalettes[season];
    for (let oi = 0; oi < f.orbs.length; oi++) {
      const o = f.orbs[oi], p = o.phase;
      const x = o.x + Math.sin(t * 0.14 + p) * 3;
      const z = o.z + Math.cos(t * 0.12 + p) * 3;
      const y = o.y + Math.sin(t * 0.4 + p) * 0.7;
      if (!visible(x, y, z, 4, cam, vp)) continue;
      const breath = 0.45 + 0.55 * (0.5 + 0.5 * Math.sin(t * 0.72 + p));
      const col = night > 0.35 ? palettes[o.island][o.color] : sPal[o.color];
      const s = o.size * (0.82 + 0.18 * breath) * (night > 0.2 ? 1.0 : 0.78);
      const emitCore = (0.24 + 0.14 * night + 0.10 * magicHour) * breath;
      push(x, y, z, s * 0.32, s * 0.32, s * 0.32, t * 0.1, 0, 0, col, emitCore);
      const haloGain = (0.022 + 0.036 * night + 0.018 * magicHour) * breath;
      glow(x, y, z, s * 1.35, s * 1.35, s * 1.35, t * 0.1, 0, 0, col, haloGain);
      if (night > 0.15 || magicHour > 0.25) {
        glow(x, y, z, s * 2.25, s * 2.25, s * 2.25, t * 0.1, 0, 0, col, haloGain * 0.48);
      }
    }

    // 5) DUSK & NIGHT SKY LANTERNS (also glow warmly during golden sunset!)
    if (night > 0.06 || dusk > 0.20) {
      const lanternVis = Math.max(night, dusk * 0.85);
      for (let li = 0; li < f.skyLanterns.length; li++) {
        const l = f.skyLanterns[li];
        const u = (clock / l.period + l.phase) % 1;
        const fade = Math.sin(u * Math.PI);
        if (fade < 0.04) continue;
        const x = l.x + Math.sin(t * 0.12 + l.phase * 7) * 4 + u * 15;
        const z = l.z + Math.sin(t * 0.11 + l.phase * 11) * 5 + u * 8;
        const y = l.baseY + u * 125;
        if (!visible(x, y, z, 3, cam, vp)) continue;
        const yaw = Math.sin(t * 0.15 + l.phase) * 0.12;
        const col = lanternBodyCols[l.island] || lanternBodyCols.main;
        push(x, y, z, 0.92, 1.15, 0.92, yaw, 0, 0, col, 0.34 * lanternVis);
        push(x, y + 0.62, z, 1.08, 0.08, 1.08, yaw, 0, 0, lanternCapCol, 0);
        push(x, y - 0.62, z, 1.04, 0.08, 1.04, yaw, 0, 0, lanternFrameCol, 0);
        glow(x, y, z, 2.2, 2.4, 2.2, yaw, 0, 0, col, 0.028 * fade * lanternVis);
      }
    }

    if (night < 0.08) return;

    for (let ri = 0; ri < rockets.length; ri++) {
      const r = rockets[ri];
      if (!visible(r.x, r.y, r.z, 12, cam, vp)) continue;
      push(r.x, r.y, r.z, 0.24, 0.8, 0.24, 0, 0, 0, r.col, 0.42);
      for (let j = 1; j < 7; j++) {
        glow(r.x - r.vx * j * 0.04, r.y - j * 0.72, r.z - r.vz * j * 0.04, 0.16, 0.6, 0.16, 0, 0, 0, r.col, 0.16 * (1 - j / 7));
      }
    }

    for (let si = 0; si < sparks.length; si++) {
      const p = sparks[si];
      if (!visible(p.x, p.y, p.z, 3, cam, vp)) continue;
      const fade = Math.sin(Math.min(1, p.age / p.max) * Math.PI);
      const s = p.size * (0.35 + 0.65 * fade);
      push(p.x, p.y, p.z, s, s, s, 0, 0, 0, p.col, 0.36 * fade);
      if (p.willow) {
        glow(p.x - p.vx * 0.09, p.y - p.vy * 0.09, p.z - p.vz * 0.09, s * 0.85, s * 0.85, s * 0.85, 0, 0, 0, p.col, 0.065 * fade);
      }
    }

    for (let mi = 0; mi < f.meteors.length; mi++) {
      const m = f.meteors[mi];
      const u = ((clock + m.phase) % m.period) / m.period;
      if (u > 0.055) continue;
      const v = u / 0.055;
      for (let j = 0; j < 16; j++) {
        const q = v - j * 0.019;
        if (q < 0) continue;
        const x = m.x + q * 210, y = m.y - q * 65, z = m.z + q * m.vz;
        if (!visible(x, y, z, 3, cam, vp)) continue;
        const s = 0.24 * (1 - j / 17);
        push(x, y, z, s, s, s, 0, 0, 0, meteorCoreCol, 0.48 * (1 - j / 17));
        glow(x, y, z, s * 3.8, s * 3.8, s * 3.8, 0, 0, 0, meteorGlowCol, 0.075 * (1 - j / 17));
      }
    }

    // Aurora: subtle in all seasons over Snow Island, extra grand & sweeping in Winter!
    if (night > 0.42) {
      const a = f.aurora, fade = clamp((night - 0.42) / 0.45, 0, 1) * (season === 3 ? 1.55 : 0.95);
      const widthMul = season === 3 ? 1.65 : 1.0;
      for (let i = 0; i < a.columns; i++) {
        const u = i / (a.columns - 1);
        const x = (season === 3 ? 180 : a.x) + (u - 0.5) * a.width * widthMul;
        const z = a.z + Math.sin(u * 9 + t * 0.12) * 18;
        const col = auroraCols[i % 7 < 4 ? 0 : 1];
        const sinU = Math.sin(u * Math.PI);
        for (let j = 0; j < a.rows; j++) {
          const v = j / (a.rows - 1);
          const y = a.y + v * a.height + Math.sin(u * 12 + t * 0.16) * 8;
          if (!visible(x, y, z, 16, cam, vp)) continue;
          glow(x, y, z, a.width * widthMul / a.columns * 1.65, a.height / a.rows * 1.65, 1.5, Math.sin(u * 8) * 0.1, 0, 0, col, sinU * Math.sin(v * Math.PI) * 0.020 * fade);
        }
      }
    }
  }

  H.SkyFestival = { prepare, update, draw, launch, rockets, sparks, events, cloudShapes, get time() { return clock; } };
})();
