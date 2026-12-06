// Serene Procedural Japanese Koto & Coastal Ambience Web Audio Engine
(() => {
  'use strict';

  const H = (window.Hidamari = window.Hidamari || {});

  let ctx = null, master = null, enabled = false, noteTimer = 2.5;
  const KOTO_DAY = [293.66, 329.63, 392.00, 440.00, 523.25, 587.33, 659.25, 783.99];
  const KOTO_NIGHT = [261.63, 293.66, 311.13, 392.00, 415.30, 523.25, 587.33];

  function unlock() {
    if (ctx) { if (ctx.state === 'suspended') ctx.resume().catch(() => {}); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = enabled ? 0.35 : 0.0;
    master.connect(ctx.destination);
  }

  function toggle() {
    unlock();
    enabled = !enabled;
    if (master && ctx) master.gain.setTargetAtTime(enabled ? 0.35 : 0.0, ctx.currentTime, 0.25);
    return enabled;
  }

  function playPluck(freq, dur = 1.6, vol = 0.14) {
    if (!ctx || !enabled) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, now);
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(vol, now + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    osc.connect(g);
    g.connect(master);
    osc.start(now);
    osc.stop(now + dur + 0.05);
  }

  function playVillagerChime() { playPluck(587.33, 0.55, 0.12); setTimeout(() => playPluck(783.99, 0.7, 0.10), 75); }
  function playDoorChime() { playPluck(440.0, 0.65, 0.12); setTimeout(() => playPluck(659.25, 0.85, 0.11), 95); }
  function playFireworkBoom() { playPluck(110.0, 0.55, 0.14); }

  function update(dt, hour) {
    if (!ctx || !enabled) return;
    noteTimer -= dt;
    if (noteTimer <= 0) {
      const scale = (hour < 5.5 || hour > 19.0) ? KOTO_NIGHT : KOTO_DAY;
      playPluck(scale[Math.floor(Math.random() * scale.length)], 2.2, 0.09);
      noteTimer = 2.6 + Math.random() * 4.2;
    }
  }

  H.Audio = { unlock, toggle, playVillagerChime, playDoorChime, playFireworkBoom, update, get enabled() { return enabled; } };
})();
