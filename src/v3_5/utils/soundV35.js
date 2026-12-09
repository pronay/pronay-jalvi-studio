// One soft plucked voice in one key (C major pentatonic), so no two sounds ever clash.
// Off by default; it only plays after the visitor turns sound on (which also unlocks audio).
const SCALE = [0, 2, 4, 7, 9]; // pentatonic steps
const BASE = 261.63; // C4
const KEY = 'pj-v35-sound';

let ctx = null;
let master = null;
let enabled = false;
let lastTick = 0;
const listeners = new Set();

const noteHz = (step) => {
  const oct = Math.floor(step / SCALE.length);
  const deg = ((step % SCALE.length) + SCALE.length) % SCALE.length;
  return BASE * Math.pow(2, oct + SCALE[deg] / 12);
};

function ensure() {
  if (ctx) return ctx;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = 0.16;
  const lp = ctx.createBiquadFilter();
  lp.type = 'lowpass';
  lp.frequency.value = 3200;
  master.connect(lp).connect(ctx.destination);
  return ctx;
}

// A short pluck: sine body + a quiet triangle overtone, fast attack, soft decay.
function pluck(step, { at = 0, vol = 1, len = 0.35 } = {}) {
  if (!enabled || !ensure()) return;
  if (ctx.state === 'suspended') ctx.resume();
  const t = ctx.currentTime + at;
  const f = noteHz(step);
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(0.5 * vol, t + 0.008);
  g.gain.exponentialRampToValueAtTime(0.0001, t + len);
  g.connect(master);
  const a = ctx.createOscillator();
  a.type = 'sine';
  a.frequency.value = f;
  const b = ctx.createOscillator();
  b.type = 'triangle';
  b.frequency.value = f * 2;
  const bg = ctx.createGain();
  bg.gain.value = 0.12;
  a.connect(g);
  b.connect(bg).connect(g);
  a.start(t);
  b.start(t);
  a.stop(t + len + 0.05);
  b.stop(t + len + 0.05);
}

export const soundV35 = {
  init() {
    try {
      enabled = localStorage.getItem(KEY) === 'on';
    } catch {
      enabled = false;
    }
    return enabled;
  },
  isOn: () => enabled,
  subscribe(fn) {
    listeners.add(fn);
    return () => listeners.delete(fn);
  },
  set(on) {
    enabled = !!on;
    try {
      localStorage.setItem(KEY, enabled ? 'on' : 'off');
    } catch {
      /* private mode */
    }
    if (enabled) {
      ensure();
      ctx?.resume?.();
      this.on();
    }
    listeners.forEach((fn) => fn(enabled));
  },
  // Scroll: a tick per notch that climbs the scale through a section, quieter on fast flings.
  tick(progress, speed = 0) {
    const now = performance.now();
    if (now - lastTick < 90) return;
    lastTick = now;
    const step = 5 + Math.round(Math.min(1, Math.max(0, progress)) * 7);
    pluck(step, { vol: speed > 2.5 ? 0.18 : 0.32, len: 0.18 });
  },
  enter(idx = 0) {
    const r = 5 + (idx % 3);
    pluck(r, { vol: 0.5 });
    pluck(r + 2, { at: 0.09, vol: 0.45 });
    pluck(r + 4, { at: 0.18, vol: 0.4, len: 0.5 });
  },
  tap: () => pluck(10, { vol: 0.35, len: 0.12 }),
  select() {
    pluck(7, { vol: 0.5 });
    pluck(12, { at: 0.07, vol: 0.45, len: 0.45 });
  },
  coin() {
    pluck(12, { vol: 0.45, len: 0.15 });
    pluck(14, { at: 0.08, vol: 0.45, len: 0.5 });
  },
  error() {
    pluck(4, { vol: 0.4, len: 0.2 });
    pluck(2, { at: 0.1, vol: 0.35, len: 0.35 });
  },
  sent() {
    [5, 7, 9, 10, 12].forEach((s, i) => pluck(s, { at: i * 0.08, vol: 0.45, len: i === 4 ? 0.8 : 0.25 }));
  },
  on() {
    pluck(7, { vol: 0.4, len: 0.2 });
    pluck(10, { at: 0.08, vol: 0.4, len: 0.4 });
  }
};
