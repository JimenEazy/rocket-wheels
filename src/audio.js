// Rocket Wheels: all sounds are made live with the Web Audio API (no sound files),
// so they work offline and stay original. Browsers only allow sound after the
// first tap, so initAudio() is called from a tap handler.

let ctx = null, master = null, noiseBuf = null, muted = false;
const VOL = 0.7;

export function initAudio() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume().catch(() => {}); return; }
  try {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    master = ctx.createGain();
    master.gain.value = muted ? 0 : VOL;
    master.connect(ctx.destination);
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  } catch (e) { ctx = null; }
}

export function setMuted(m) {
  muted = m;
  if (master) master.gain.setTargetAtTime(m ? 0 : VOL, ctx.currentTime, 0.05);
}

// Pause sound when the app is in the background.
document.addEventListener('visibilitychange', () => {
  if (!ctx) return;
  if (document.hidden) ctx.suspend().catch(() => {}); else ctx.resume().catch(() => {});
});

const ok = () => ctx && ctx.state === 'running';

function tone(freq, dur, { type = 'sine', vol = 0.3, slide = null, delay = 0 } = {}) {
  if (!ok()) return;
  const t = ctx.currentTime + delay, o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t);
  if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(master); o.start(t); o.stop(t + dur + 0.05);
}

function noise(dur, { vol = 0.4, freq = 1000, q = 1, type = 'lowpass', slideTo = null, delay = 0 } = {}) {
  if (!ok()) return;
  const t = ctx.currentTime + delay, s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
  s.buffer = noiseBuf; s.loop = true;
  f.type = type; f.frequency.setValueAtTime(freq, t); f.Q.value = q;
  if (slideTo) f.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  s.connect(f).connect(g).connect(master); s.start(t); s.stop(t + dur + 0.05);
}

const notes = (list, { type = 'square', vol = 0.12, step = 0.09, len = 0.14 } = {}) =>
  list.forEach((f, i) => tone(f, len, { type, vol, delay: i * step }));

let lastCoin = 0;
export const sfx = {
  tap: () => tone(700, 0.06, { type: 'triangle', vol: 0.12 }),
  coin: () => {
    if (!ok()) return;
    const now = ctx.currentTime; if (now - lastCoin < 0.05) return; lastCoin = now;
    tone(1320, 0.07, { type: 'square', vol: 0.06 }); tone(1760, 0.12, { type: 'square', vol: 0.06, delay: 0.06 });
  },
  smash: () => { noise(0.3, { vol: 0.6, freq: 900, type: 'bandpass', q: 0.7 }); tone(150, 0.15, { type: 'square', vol: 0.15, slide: 60 }); },
  crash: () => {
    noise(0.7, { vol: 0.8, freq: 1800, slideTo: 150 });
    tone(90, 0.45, { type: 'sawtooth', vol: 0.3, slide: 35 });
    tone(540, 0.25, { type: 'square', vol: 0.07, delay: 0.06 });
    tone(820, 0.2, { type: 'square', vol: 0.06, delay: 0.16 });
  },
  splash: () => { noise(0.8, { vol: 0.6, freq: 3000, type: 'bandpass', q: 0.5, slideTo: 400 }); tone(200, 0.3, { vol: 0.2, slide: 80 }); },
  land: (k) => { const v = Math.min(0.5, Math.max(0.05, k)); noise(0.12, { vol: v, freq: 350 }); tone(75, 0.14, { vol: v * 0.8, slide: 45 }); },
  boing: () => { tone(160, 0.45, { vol: 0.35, slide: 720 }); tone(320, 0.3, { type: 'triangle', vol: 0.1, slide: 900, delay: 0.05 }); },
  zoom: () => { tone(260, 0.4, { type: 'sawtooth', vol: 0.1, slide: 1300 }); noise(0.4, { vol: 0.25, freq: 1500, type: 'bandpass', slideTo: 5000 }); },
  trick: (n) => notes([523, 659, 784, 1047, 1319, 1568].slice(0, 2 + Math.min(4, n)), { vol: 0.1 }),
  checkpoint: () => notes([784, 1175], { type: 'triangle', vol: 0.22, step: 0.1, len: 0.25 }),
  finish: () => { notes([523, 659, 784, 1047, 784, 1047, 1319], { vol: 0.12, step: 0.12, len: 0.2 }); noise(1.2, { vol: 0.12, freq: 2500, type: 'bandpass', delay: 0.3 }); },
  unlock: () => notes([784, 988, 1175, 1568, 1976], { type: 'triangle', vol: 0.2, step: 0.07, len: 0.3 }),
  goal: () => notes([660, 990], { type: 'triangle', vol: 0.15, step: 0.08 }),
  nope: () => notes([260, 200], { vol: 0.08, step: 0.14, len: 0.16 }),
  bark: () => { [0, 0.18].forEach(d => { tone(520, 0.09, { type: 'sawtooth', vol: 0.18, slide: 260, delay: d }); noise(0.07, { vol: 0.15, freq: 1100, type: 'bandpass', q: 2, delay: d }); }); },
  whine: () => tone(950, 0.6, { vol: 0.1, slide: 550 }),
  keepGoing: () => notes([523, 784, 1047], { type: 'triangle', vol: 0.15, step: 0.1 })
};

// Engine: two detuned oscillators through a filter. Pitch follows speed;
// each engine part has its own voice. Turbo adds a whine.
const VOICE = {
  stock: { base: 48, cut: 500, type: 'sawtooth' },
  v6: { base: 52, cut: 650, type: 'sawtooth' },
  v8: { base: 38, cut: 600, type: 'square' },
  turbo: { base: 56, cut: 900, type: 'sawtooth', whine: true }
};
let eng = null;
function buildEngine() {
  const o1 = ctx.createOscillator(), o2 = ctx.createOscillator(), w = ctx.createOscillator();
  const f = ctx.createBiquadFilter(), g = ctx.createGain(), wg = ctx.createGain();
  f.type = 'lowpass'; f.Q.value = 4; g.gain.value = 0; wg.gain.value = 0; w.type = 'sine';
  o1.connect(f); o2.connect(f); f.connect(g).connect(master); w.connect(wg).connect(master);
  [o1, o2, w].forEach(o => o.start());
  eng = { o1, o2, w, f, g, wg, kind: null };
}
export const engine = {
  set(on, speed = 0, gas = false, kind = 'stock') {
    if (!ok()) return;
    if (!eng) buildEngine();
    const v = VOICE[kind] || VOICE.stock, t = ctx.currentTime, sp = Math.max(0, Math.min(1.5, speed));
    if (eng.kind !== kind) { eng.o1.type = v.type; eng.o2.type = v.type === 'square' ? 'sawtooth' : 'square'; eng.kind = kind; }
    const f = v.base * (1 + sp * 2.4) + (gas ? 8 : 0);
    eng.o1.frequency.setTargetAtTime(f, t, 0.06);
    eng.o2.frequency.setTargetAtTime(f * 0.502, t, 0.06);
    eng.f.frequency.setTargetAtTime(v.cut + sp * 1400 + (gas ? 500 : 0), t, 0.08);
    eng.g.gain.setTargetAtTime(on ? (gas ? 0.13 : 0.07) : 0, t, on ? 0.05 : 0.15);
    eng.w.frequency.setTargetAtTime(f * 9, t, 0.08);
    eng.wg.gain.setTargetAtTime(on && v.whine ? 0.015 + sp * 0.02 : 0, t, 0.1);
  }
};

let boostNode = null;
export function setBoost(on, color = 'orange') {
  if (!ok()) return;
  if (!boostNode) {
    const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = noiseBuf; s.loop = true; f.type = 'bandpass'; f.Q.value = 0.8; g.gain.value = 0;
    s.connect(f).connect(g).connect(master); s.start();
    boostNode = { f, g };
  }
  const t = ctx.currentTime, freq = { orange: 900, blue: 1400, purple: 2000 }[color] || 900;
  boostNode.f.frequency.setTargetAtTime(freq, t, 0.05);
  boostNode.g.gain.setTargetAtTime(on ? 0.35 : 0, t, on ? 0.03 : 0.12);
}
