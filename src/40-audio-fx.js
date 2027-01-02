// ===== Sound, all synthesised =====
let AC = null, wet = null, crunch = null, master, musicBus, fxBus, noiseBuf, volume = cfg.vMaster;
// Looking somewhere else (another tab or window) silences everything you hear, friends included. Your own mic carries on
let hush = null;
const quiet = (q) => { if (hush) hush.gain.value = q && cfg.muteBlur ? 0 : 1; };
addEventListener('blur', () => quiet(true)); addEventListener('focus', () => quiet(document.hidden)); addEventListener('pointerdown', () => quiet(false), true); document.addEventListener('visibilitychange', () => quiet(document.hidden || !document.hasFocus()));
function audioOn() {
  if (AC) { if (AC.state === 'suspended') AC.resume(); return; }
  try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch { return; }
  master = AC.createGain(); master.gain.value = volume; const cmp = AC.createDynamicsCompressor(); cmp.threshold.value = -16; cmp.ratio.value = 5; cmp.attack.value = 0.002; cmp.release.value = 0.16; master.connect(cmp); hush = AC.createGain(); hush.gain.value = document.hidden ? 0 : 1; cmp.connect(hush); hush.connect(AC.destination);
  // one shared room for everything: a short slap off nearby walls, then a long soft valley echo
  { const n = (AC.sampleRate * 2.6) | 0, ir = AC.createBuffer(2, n, AC.sampleRate); for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); let lp = 0; for (let i = 0; i < n; i++) { const t = i / AC.sampleRate, k = Math.exp(-t * 3.4) * 0.5 + (t > 0.09 && t < 0.13 ? 0.5 : 0) + (t > 0.24 + c * 0.02 && t < 0.3 ? 0.3 : 0) + (t > 0.52 && t < 0.6 ? 0.14 : 0), r = Math.random() * 2 - 1; lp += (r - lp) * clamp(0.75 - t * 0.4, 0.12, 1); d[i] = lp * k * (t < 0.012 ? 0 : 1); } } const cv = AC.createConvolver(); cv.buffer = ir; wet = AC.createGain(); wet.gain.value = 0.55; wet.connect(cv); cv.connect(master); }
  { const n = 512, c = new Float32Array(n); for (let i = 0; i < n; i++) { const x = (i / (n - 1)) * 2 - 1; c[i] = Math.tanh(x * 2.6); } crunch = c; }
  musicBus = AC.createGain(); musicBus.gain.value = 0.43 * cfg.vMusic; musicBus.connect(master); fxBus = AC.createGain(); fxBus.gain.value = cfg.vFx; fxBus.connect(master);
  noiseBuf = AC.createBuffer(1, AC.sampleRate * 2, AC.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  // crickets and wind
  const w = AC.createBufferSource(); w.buffer = noiseBuf; w.loop = true; const f = AC.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 320; const g = AC.createGain(); g.gain.value = 0.05; w.connect(f); f.connect(g); g.connect(master); w.start();
  setTimeout(bandWarm, 50); setTimeout(() => warmGuns([...Object.values(curLoad()).map((q) => q?.w).filter(Boolean)]), 2500);
  setInterval(() => { if (AC.state === 'running' && !game.alert) { const t = AC.currentTime, f0 = rand(3900, 4600), v = rand(0.004, 0.014); for (let i = 0; i < 4; i++) tone(master, f0, f0, 0.03, v, 'sine', t + i * 0.055); } }, 620);
}
function panner(p) {
  if (p && !isFinite(p.x + p.y + p.z)) p = null;
  if (!p) return fxBus;
  const n = AC.createPanner(); n.panningModel = 'equalpower'; n.distanceModel = 'inverse'; n.refDistance = 4; n.rolloffFactor = 1.1; n.positionX.value = p.x; n.positionY.value = p.y; n.positionZ.value = p.z; n.connect(fxBus); setTimeout(() => n.disconnect(), 4000); return n;
}
function env(g, t, v, d, a = 0.003) { g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(Math.max(v, 0.0002), t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + d); }
function tone(out, f0, f1, d, v, type = 'sine', t = AC.currentTime, a) { const o = AC.createOscillator(), g = AC.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + d); env(g, t, v, d, a); o.connect(g); g.connect(out); o.start(t); o.stop(t + d + 0.05); }
function hiss(out, d, v, f0, f1, type = 'lowpass', t = AC.currentTime, q = 0.7) { const s = AC.createBufferSource(); s.buffer = noiseBuf; const f = AC.createBiquadFilter(), g = AC.createGain(); f.type = type; f.Q.value = q; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t + d); env(g, t, v, d); s.connect(f); f.connect(g); g.connect(out); s.start(t, Math.random()); s.stop(t + d + 0.05); }
// cartoon mouth noise
function blab(out, f, len, v, t = AC.currentTime, up = 1) {
  const o = AC.createOscillator(), g = AC.createGain(), b1 = AC.createBiquadFilter(), b2 = AC.createBiquadFilter(), m = AC.createGain(); o.type = 'sawtooth';
  o.frequency.setValueAtTime(f, t); o.frequency.linearRampToValueAtTime(f * up, t + len); b1.type = b2.type = 'bandpass'; b1.Q.value = 5; b2.Q.value = 7; b1.frequency.setValueAtTime(rand(400, 800), t); b1.frequency.linearRampToValueAtTime(rand(400, 900), t + len); b2.frequency.value = rand(1100, 2200);
  env(g, t, v, len, 0.02); o.connect(b1); o.connect(b2); b1.connect(m); b2.connect(m); m.connect(g); g.connect(out); o.start(t); o.stop(t + len + 0.1);
}
const SFX = {
  // guns are built in layers: the snap, the body, the thump you feel, the metal, and the echo rolling away
  shot: (o, a) => { const W = WEAPONS[a.w] || WEAPONS.garand, t = AC.currentTime, big = clamp((W.dmg * (W.pellets ? 5 : 1)) / 100, 0.22, 1.15), far = a.d > 26, v = rand(0.93, 1.07); if (a.q) { hiss(o, 0.055, 0.55, 2600 * v, 600, 'bandpass', t, 1.2); tone(o, 210 * v, 80, 0.07, 0.42, 'triangle'); hiss(o, 0.03, 0.3, 6400, 3200, 'highpass', t + 0.045); tone(o, 1300, 900, 0.02, 0.08, 'square', t + 0.05); return; }
    const bus = AC.createWaveShaper(); bus.curve = crunch; const g = AC.createGain(); g.gain.value = far ? 0.5 : 0.62; bus.connect(g); g.connect(o); if (wet) { const s = AC.createGain(); s.gain.value = (0.24 + big * 0.36) * (far ? 1.5 : 1); g.connect(s); s.connect(wet); setTimeout(() => s.disconnect(), 700); } setTimeout(() => { bus.disconnect(); g.disconnect(); }, 900);
    if (!far) { hiss(bus, 0.018, 1.5, 9000, 5200, 'highpass', t); hiss(bus, 0.05 + big * 0.05, 1.25 + big * 0.5, 5200 * v, 700, 'lowpass', t); } hiss(bus, 0.13 + big * 0.2, 0.75 + big * 0.45, (far ? 1300 : 2300 + big * 900) * v, 170, 'lowpass', t + 0.004, 1); tone(bus, (150 + (1 - big) * 90) * v, 40, 0.1 + big * 0.12, 0.95 + big * 0.5, 'triangle', t); tone(o, 74 * v, 30, 0.14 + big * 0.2, 0.55 + big * 0.7, 'sine', t); if (W.era === 2011 || W.era === 1989) hiss(bus, 0.03, 0.6, 3600 * v, 2600, 'bandpass', t, 4); if (!far) { tone(o, rand(2100, 2700), 1700, 0.03, 0.07, 'square', t + 0.05); hiss(o, 0.03, 0.12, 4200, 2600, 'bandpass', t + 0.07); } },
  shot0: (o, a) => { const W = WEAPONS[a.w] || WEAPONS.garand, big = clamp((W.dmg * (W.pellets ? 5 : 1)) / 100, 0.25, 1.1); if (a.q) { hiss(o, 0.07, 0.5, 2600, 500, 'bandpass'); tone(o, 190, 70, 0.06, 0.35, 'triangle'); hiss(o, 0.03, 0.25, 6000, 3000, 'highpass', AC.currentTime + 0.05); return; } hiss(o, 0.12 + big * 0.24, 0.75 + big * 0.5, 3400 + big * 2200, 240); tone(o, 130 + 70 * big, 42, 0.09 + big * 0.1, 0.6 + big * 0.5, 'triangle'); hiss(o, 0.5 + big * 0.5, 0.12, 900, 140, 'lowpass', AC.currentTime + 0.05); },
  mech: (o, k) => { const t = AC.currentTime; if (k === 'out') { hiss(o, 0.05, 0.4, 2400, 1200, 'bandpass'); tone(o, 420, 260, 0.04, 0.12, 'square'); } else if (k === 'in') { hiss(o, 0.04, 0.5, 1700, 900, 'bandpass'); tone(o, 240, 150, 0.06, 0.3, 'triangle', t + 0.02); } else if (k === 'bolt') { hiss(o, 0.05, 0.5, 3200, 1500, 'bandpass'); hiss(o, 0.05, 0.6, 2100, 900, 'bandpass', t + 0.11); tone(o, 700, 300, 0.05, 0.16, 'square', t + 0.11); } else { hiss(o, 0.05, 0.25, 900, 500, 'bandpass'); } },
  plate: (o) => { tone(o, 720, 380, 0.09, 0.4, 'triangle'); hiss(o, 0.06, 0.4, 3000, 1200, 'bandpass'); }, crack: (o) => { for (const f of [980, 1460, 2210]) tone(o, f, f * 0.7, 0.22, 0.3, 'triangle'); hiss(o, 0.2, 0.7, 5200, 900); },
  can: (o) => { for (let i = 0; i < 3; i++) tone(o, 1500 - i * 180, 1200 - i * 150, 0.07, 0.4 / (i + 1), 'square', AC.currentTime + i * 0.11); },
  tune: (o) => { [784, 988, 1175, 988, 880, 1047, 1319, 1047].forEach((f, i) => tone(o, f, f, 0.2, 0.22, 'triangle', AC.currentTime + i * 0.19)); }, cluck: (o) => { for (let i = 0; i < 4; i++) blab(o, 620 + rand(200), 0.07, 0.6, AC.currentTime + i * 0.1, 1.3); }, squawk: (o) => { blab(o, 700, 0.5, 1.1, AC.currentTime, 1.7); blab(o, 900, 0.25, 0.8, AC.currentTime + 0.3, 0.7); },
  notice: (o) => { tone(o, 420, 640, 0.16, 0.3, 'square'); }, spotted: (o) => { tone(o, 880, 880, 0.1, 0.3, 'square'); tone(o, 1244, 1244, 0.34, 0.32, 'square', AC.currentTime + 0.1); }, cut: (o) => { hiss(o, 0.1, 0.5, 6000, 2000); tone(o, 160, 60, 0.5, 0.3, 'sawtooth'); }, down: (o) => tone(o, 380, 40, 1.6, 0.4, 'sawtooth'),
  squelch: (o, on) => { hiss(o, on ? 0.09 : 0.17, 0.2, 2600, 1700, 'bandpass'); tone(o, on ? 880 : 640, on ? 1280 : 430, 0.05, 0.1, 'square'); }, mark: (o) => { tone(o, 1046, 1046, 0.05, 0.2, 'square'); tone(o, 1568, 1568, 0.07, 0.2, 'square', AC.currentTime + 0.06); }, tick: (o) => tone(o, 1300, 900, 0.03, 0.14, 'square'), page: (o) => hiss(o, 0.2, 0.2, 1400, 3600, 'bandpass'), sync: (o) => { tone(o, 523, 523, 0.06, 0.25, 'square'); tone(o, 784, 784, 0.06, 0.25, 'square', AC.currentTime + 0.07); tone(o, 1046, 1046, 0.12, 0.25, 'square', AC.currentTime + 0.14); }, unlock: (o) => [523, 659, 784, 1047, 1319].forEach((f, i) => tone(o, f, f, 0.18, 0.18, 'square', AC.currentTime + i * 0.08)),
  garand: (o) => { hiss(o, 0.32, 1.1, 5200, 220); tone(o, 190, 45, 0.18, 1, 'triangle'); hiss(o, 0.9, 0.16, 900, 140, 'lowpass', AC.currentTime + 0.05); },
  thompson: (o) => { hiss(o, 0.16, 0.8, 3600, 300); tone(o, 150, 50, 0.1, 0.7, 'triangle'); },
  rifle: (o) => { hiss(o, 0.28, 0.8, 4200, 260); tone(o, 220, 60, 0.12, 0.6, 'triangle'); },
  ping: (o) => { for (const [f, v] of [[2900, 0.35], [4350, 0.2], [6100, 0.1]]) tone(o, f, f * 0.995, 0.9, v); },
  clang: (o) => { for (const [f, v] of [[520, 0.5], [1130, 0.35], [1870, 0.25], [2740, 0.14]]) tone(o, f * rand(0.97, 1.03), f * 0.99, 0.7, v, 'triangle'); hiss(o, 0.05, 0.7, 5000, 900); },
  bonk: (o) => { tone(o, 330, 110, 0.14, 0.9, 'triangle'); hiss(o, 0.06, 0.6, 1600, 300); },
  swing: (o) => hiss(o, 0.18, 0.22, 500, 1900, 'bandpass'),
  thud: (o) => { tone(o, 118 * rand(0.9, 1.1), 36, 0.15, 0.85); hiss(o, 0.07, 0.36, 700, 120); hiss(o, 0.1, 0.08, 2600, 900, 'bandpass', AC.currentTime + 0.03); },
  step: (o, k) => { const t = AC.currentTime, v = rand(0.85, 1.15); if (k === 'wood') { tone(o, 150 * v, 82, 0.06, 0.2, 'triangle'); hiss(o, 0.035, 0.12, 1500 * v, 500, 'bandpass'); tone(o, 420 * v, 300, 0.02, 0.04, 'square', t + 0.01); } else if (k === 'grass') { hiss(o, 0.12, 0.11, 3400 * v, 1700, 'bandpass', t, 0.6); hiss(o, 0.07, 0.07, 5200, 3000, 'highpass', t + 0.05); } else if (k === 'stone') { hiss(o, 0.03, 0.2, 2200 * v, 900, 'bandpass'); tone(o, 105 * v, 60, 0.05, 0.13); } else { hiss(o, 0.055, 0.15, 780 * v, 200); tone(o, 92 * v, 52, 0.05, 0.12); hiss(o, 0.06, 0.05, 3600, 1800, 'bandpass', t + 0.03); } },
  splash: (o) => { hiss(o, 0.2, 0.3, 1500, 500, 'bandpass', AC.currentTime, 0.9); hiss(o, 0.12, 0.16, 4200, 1600, 'bandpass', AC.currentTime + 0.06); tone(o, 300, 520, 0.07, 0.07, 'sine', AC.currentTime + 0.08); },
  glug: (o) => { for (let i = 0; i < 6; i++) tone(o, 150 + (i % 2) * 40, 320 + i * 22, 0.09, 0.34, 'sine', AC.currentTime + i * 0.15); },
  plane: (o) => { const t = AC.currentTime; for (const f of [62, 65.5, 93, 124]) { const q = AC.createOscillator(), g = AC.createGain(), l = AC.createBiquadFilter(); q.type = 'sawtooth'; q.frequency.setValueAtTime(f * 1.05, t); q.frequency.linearRampToValueAtTime(f * 0.94, t + 8); l.type = 'lowpass'; l.frequency.value = 460; g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.16, t + 1.6); g.gain.linearRampToValueAtTime(0.13, t + 5.4); g.gain.linearRampToValueAtTime(0.0001, t + 9); q.connect(l); l.connect(g); g.connect(o); q.start(t); q.stop(t + 9.1); } hiss(o, 6, 0.07, 700, 300, 'bandpass', t + 0.8); },
  flak: (o) => { hiss(o, 0.4, 0.7, 1500, 90); tone(o, 88, 32, 0.3, 0.8); }, wind: (o) => hiss(o, 4.4, 0.34, 900, 2300, 'bandpass', AC.currentTime, 0.5), chute: (o) => { hiss(o, 0.09, 0.9, 1100, 300); hiss(o, 0.5, 0.5, 2200, 500, 'bandpass', AC.currentTime + 0.06); tone(o, 130, 62, 0.22, 0.7, 'triangle', AC.currentTime + 0.05); },
  steam: (o) => { hiss(o, 1.5, 0.8, 5200, 2600, 'highpass'); tone(o, 1400, 2300, 1.2, 0.2, 'square', AC.currentTime + 0.1, 0.2); tone(o, 60, 90, 0.9, 0.5, 'sawtooth'); }, thoonk: (o) => { tone(o, 270, 74, 0.13, 1.1, 'sine'); hiss(o, 0.06, 0.5, 900, 240); tone(o, 640, 320, 0.05, 0.2, 'triangle', AC.currentTime + 0.02); }, cash: (o) => { [1568, 2093, 2637].forEach((f, i) => tone(o, f, f, 0.12, 0.17, 'triangle', AC.currentTime + i * 0.05)); hiss(o, 0.08, 0.2, 7000, 4000, 'highpass', AC.currentTime + 0.14); }, clap: (o) => { hiss(o, 0.05, 0.8, 2100, 900, 'bandpass'); hiss(o, 0.03, 0.5, 1500, 800, 'bandpass', AC.currentTime + 0.02); },
  slide: (o) => { hiss(o, 0.55, 0.34, 1700, 260, 'bandpass'); tone(o, 120, 60, 0.12, 0.25); }, hup: (o) => { hiss(o, 0.09, 0.2, 900, 200); tone(o, 140, 210, 0.07, 0.16, 'triangle'); },
  land: (o) => { hiss(o, 0.11, 0.3, 600, 120); tone(o, 90, 45, 0.08, 0.3); },
  dry: (o) => tone(o, 1500, 1200, 0.03, 0.12, 'square'),
  clip: (o) => { hiss(o, 0.05, 0.35, 3000, 1500, 'bandpass'); hiss(o, 0.05, 0.4, 1800, 900, 'bandpass', AC.currentTime + 0.12); },
  boom: (o) => { const t = AC.currentTime; hiss(o, 0.06, 1.6, 8200, 2400); hiss(o, 0.5, 1.7, 3000, 120); tone(o, 130, 26, 0.7, 1.9); tone(o, 58, 22, 1.3, 1.3, 'sine', t + 0.03); hiss(o, 2.1, 0.6, 520, 60, 'lowpass', t + 0.1); if (wet) { const s = AC.createGain(); s.gain.value = 1; s.connect(wet); hiss(s, 0.3, 1.1, 2200, 200, 'lowpass', t); setTimeout(() => s.disconnect(), 900); } for (let i = 0; i < 6; i++) hiss(o, 0.04, 0.14, rand(1200, 3200), 500, 'bandpass', t + 0.4 + i * rand(0.07, 0.14)); },
  fuse: (o) => hiss(o, 1.9, 0.12, 5200, 6500, 'highpass'),
  wood: (o) => { hiss(o, 0.2, 0.7, 1500, 200); tone(o, 240, 80, 0.12, 0.6, 'square'); },
  yelp: (o, p = 1) => blab(o, 420 * p, 0.45, 0.8, AC.currentTime, rand(0.35, 1.9)),
  huh: (o) => blab(o, 170, 0.28, 0.7, AC.currentTime, 1.6),
  hey: (o) => { blab(o, 210, 0.16, 0.9, AC.currentTime, 1.2); blab(o, 260, 0.3, 1, AC.currentTime + 0.17, 0.8); },
  shout: (o, p = 1) => { blab(o, 230 * p, 0.14, 1.3, AC.currentTime, 1.3); blab(o, 330 * p, 0.42, 1.5, AC.currentTime + 0.15, 0.7); },
  chat: (o, p = 1) => { const n = 3 + ((Math.random() * 4) | 0); for (let i = 0; i < n; i++) blab(o, 190 * p * rand(0.8, 1.3), 0.1, 0.5, AC.currentTime + i * 0.12, rand(0.8, 1.2)); },
  slap: (o) => { hiss(o, 0.06, 1, 3200, 700); tone(o, 500, 200, 0.05, 0.4, 'triangle'); },
  snore: (o) => { hiss(o, 0.9, 0.1, 180, 420, 'bandpass', AC.currentTime, 4); },
  squeak: (o) => { for (const k of [0, 0.16]) { tone(o, 620, 380, 0.11, 0.22, 'sawtooth', AC.currentTime + k, 0.01); tone(o, 900, 520, 0.1, 0.1, 'square', AC.currentTime + k, 0.01); } },
  whistle: (o) => { tone(o, 1500, 2300, 0.16, 0.3, 'sine', AC.currentTime, 0.02); tone(o, 2300, 1500, 0.22, 0.3, 'sine', AC.currentTime + 0.2, 0.02); },
  bark: (o) => { const t = AC.currentTime; for (const q of [0, 0.16]) { tone(o, 420, 190, 0.09, 0.7, 'sawtooth', t + q, 0.005); hiss(o, 0.07, 0.5, 1400, 500, 'bandpass'); } }, growl: (o) => { const t = AC.currentTime; for (let i = 0; i < 9; i++) tone(o, 88 + (i % 2) * 14, 76, 0.07, 0.4, 'sawtooth', t + i * 0.065); }, whine: (o) => { const t = AC.currentTime; tone(o, 900, 620, 0.35, 0.2, 'sine', t, 0.05); tone(o, 980, 560, 0.45, 0.2, 'sine', t + 0.45, 0.05); }, pant: (o) => { for (let i = 0; i < 5; i++) hiss(o, 0.06 + i * 0.001, 0.25, 1900, 900, 'bandpass'); }, bite: (o) => { hiss(o, 0.06, 0.9, 2200, 500); tone(o, 300, 120, 0.1, 0.6, 'sawtooth', AC.currentTime); },
  motor: (o, k = 0) => { const t = AC.currentTime, f = 52 + k * 96; tone(o, f, f * 1.08, 0.2, 0.34, 'sawtooth', t); tone(o, f * 0.5, f * 0.52, 0.2, 0.3, 'square', t); }, door: (o) => { hiss(o, 0.05, 0.7, 900, 300); tone(o, 140, 70, 0.1, 0.5, 'square', AC.currentTime); },
  horn: (o) => { for (const f of [233, 294]) tone(o, f, f, 0.8, 0.5, 'sawtooth', AC.currentTime, 0.03); },
  hit: (o) => { tone(o, 1980, 1320, 0.045, 0.24, 'square'); hiss(o, 0.03, 0.22, 5200, 2600, 'bandpass'); tone(o, 240, 130, 0.05, 0.2, 'triangle'); },
  xp: (o) => { tone(o, 880, 880, 0.08, 0.14, 'triangle'); tone(o, 1320, 1320, 0.14, 0.14, 'triangle', AC.currentTime + 0.07); },
  hurt: (o) => { hiss(o, 0.12, 0.6, 900, 200); },
  whiz: (o) => hiss(o, 0.12, 0.35, 5200, 1800, 'bandpass', AC.currentTime, 3),
  win: (o) => [523, 659, 784, 1047, 784, 1047].forEach((f, i) => tone(o, f, f, 0.26, 0.22, 'square', AC.currentTime + i * 0.13)),
  lose: (o) => [392, 370, 349, 262].forEach((f, i) => tone(o, f, f * 0.98, i === 3 ? 0.9 : 0.3, 0.25, 'sawtooth', AC.currentTime + i * 0.33)),
  siren: (o) => { const t = AC.currentTime; tone(o, 380, 760, 0.9, 0.4, 'sawtooth', t, 0.1); tone(o, 760, 380, 0.9, 0.4, 'sawtooth', t + 0.9, 0.05); },
};
function sfx(name, p, arg) { if (!AC || AC.state !== 'running' || (p && camera.position.distanceTo(p) > 130)) return; if (name === 'shot') { const d = p ? camera.position.distanceTo(p) : 0, n = AC.currentTime; if (d > 14 && n - (sfx.last || 0) < 0.028) return; sfx.last = n; arg = { ...arg, d }; } try { SFX[name](panner(p), arg); } catch { /* sound is optional */ } }
function listenerAt() {
  if (!AC) return; const l = AC.listener, p = camera.position, f = camera.getWorldDirection(_a);
  if (l.positionX) { l.positionX.value = p.x; l.positionY.value = p.y; l.positionZ.value = p.z; l.forwardX.value = f.x; l.forwardY.value = f.y; l.forwardZ.value = f.z; l.upX.value = 0; l.upY.value = 1; l.upZ.value = 0; } else { l.setPosition(p.x, p.y, p.z); l.setOrientation(f.x, f.y, f.z, 0, 1, 0); }
}
// ===== Music, written for this game: a sneaky walking bass that turns into a brass and drums chase when it all goes wrong =====
const music = { next: 0, i: 0, lv: 0 };
const ROOT = [55, 55, 65.41, 49, 55, 55, 73.42, 61.74], WALK = [1, 1.189, 1.335, 1.498, 1.782, 1.498, 1.335, 1.189], RIFF = [0, 3, 6, 8, 11, 14], HORN = [4, 4.757, 5.993, 5.339];
const hzMidi = (f) => Math.round(69 + 12 * Math.log2(f / 440)), pluck = (o, f, d, v, t) => playBuf(o, noteBuf(f < 130 ? 'bass' : HOME.era?.tune || 'vibes', hzMidi(f)), v * (f < 130 ? 1.25 : 1.5), 1, t), hornN = (o, f, d, v, t) => { const q = AC.createOscillator(), q2 = AC.createOscillator(), l = AC.createBiquadFilter(), g = AC.createGain(); q.type = q2.type = 'sawtooth'; q.frequency.setValueAtTime(f * 0.97, t); q.frequency.linearRampToValueAtTime(f, t + 0.04); q2.frequency.value = f * 1.006; l.type = 'lowpass'; l.Q.value = 2; l.frequency.setValueAtTime(500, t); l.frequency.linearRampToValueAtTime(2600, t + 0.05); l.frequency.linearRampToValueAtTime(900, t + d); env(g, t, v, d, 0.02); q.connect(l); q2.connect(l); l.connect(g); g.connect(o); for (const x of [q, q2]) { x.start(t); x.stop(t + d + 0.1); } };
const kick = (o, t, v = 1.2) => playBuf(o, noteBuf('kick', 60), v * 0.85, 1, t), snare = (o, t, v = 0.6) => playBuf(o, noteBuf('snare', 60), v * 0.9, 1, t), hat = (o, t, v) => playBuf(o, noteBuf('hat', 60), v * 1.4, 1, t), shaker = (o, t, v) => playBuf(o, noteBuf('shak', 60), v * 1.2, 1, t);
function musicStep() {
  if (!AC || AC.state !== 'running') return; if (!game.on || rangeOn) { lobbyStep(); music.next = 0; return; } if (band) band.o.gain.setTargetAtTime(0.0001, AC.currentTime, 0.25); if (!cfg.vMusic) return; const loud = game.alert > 1 && game.on, mid = game.on && game.alert === 1, sky = game.on && !!me?.in && me.in.k === 'drop'; const bpm = loud ? 146 : sky ? 132 : mid ? 112 : game.on ? 92 : 104, st = 60 / bpm / 4; if (music.next < AC.currentTime) music.next = AC.currentTime + 0.05;
  while (music.next < AC.currentTime + 0.25) {
    const n = music.i++, i = n % 16, bar = (n >> 4) % 8, sw = i % 2 && !loud ? st * 0.22 : 0, t = music.next + sw, o = musicBus, r = ROOT[bar], fill = bar === 7 && i > 11;
    if (loud || sky) {
      if ([0, 6, 8, 10].includes(i) || (bar % 2 && i === 14)) kick(o, t); if (i === 4 || i === 12 || fill) snare(o, t, fill ? 0.3 + (i - 11) * 0.09 : 0.62); hat(o, t, i % 2 ? 0.09 : 0.19); if (i % 4 === 2) shaker(o, t, 0.12);
      if (i % 2 === 0 || i === 7 || i === 15) { const f = r * [1, 1, 2, 1, 1.498, 1, 1.782, 2][(i >> 1) % 8]; tone(o, f, f, 0.1, 0.42, 'sawtooth', t); tone(o, f / 2, f / 2, 0.13, 0.4, 'sine', t); } if (RIFF.includes(i) && bar % 4 !== 3) hornN(o, r * HORN[(i + bar) % 4], 0.12, 0.15, t); if (bar % 4 === 3 && i % 4 === 0) for (const k of [4, 4.757, 5.993]) hornN(o, r * k, 0.3, 0.1, t);
    } else {
      if (i % 4 === 0) { const f = r * WALK[((n >> 2) + bar) % 8]; pluck(o, f, 0.34, game.on ? 0.42 : 0.36, t); } if (i % 8 === 4) { snare(o, t, mid ? 0.2 : 0.07); hat(o, t, 0.12); } if (i % 4 === 2) hat(o, t, mid ? 0.16 : 0.07); if (mid && i % 2 === 0) shaker(o, t, 0.13); if (i === 0 && (mid || bar % 2 === 0)) kick(o, t, 0.5);
      if ((bar % 2 === 1 ? [3, 6, 10] : [7, 14]).includes(i)) pluck(o, r * [4, 4.757, 5.339, 5.993][(n >> 1) % 4], 0.16, 0.11, t); if (!game.on && i % 8 === 0) hornN(o, r * [4, 5.993, 4.757, 3.564][(bar + (i >> 3)) % 4], 0.42, 0.05, t); if (mid && i === 8 && bar % 2) hornN(o, r * 2.245, 0.5, 0.08, t);
    }
    music.next += st;
  }
}

// ===== Particles, debris, flashes =====
const FXN = LOW ? 160 : 420, fxGeo = new THREE.BoxGeometry(1, 1, 1);
const bits = new THREE.InstancedMesh(fxGeo, new THREE.MeshLambertMaterial(), FXN), bitList = []; bits.frustumCulled = false; bits.instanceMatrix.setUsage(THREE.DynamicDrawUsage); scene.add(bits);
for (let i = 0; i < FXN; i++) { bits.setColorAt(i, new THREE.Color('#fff')); bits.setMatrixAt(i, _m.makeScale(0, 0, 0)); }
let bitI = 0; const _col = new THREE.Color();
function bit(p, v, size, color, life = 1.2, g = 9) { const i = bitI++ % FXN; bitList[i] = { p: p.clone(), v, s: size, life, max: life, g, r: V(rand(6), rand(6), rand(6)), w: rand(-9, 9) }; bits.setColorAt(i, _col.set(color)); bits.instanceColor.needsUpdate = true; }
function burst(p, n, speed, colors, size = 0.08, life = 1, up = 0.5) { for (let i = 0; i < (LOW ? n / 3 : n); i++) bit(p, V(rand(-1, 1), rand(-0.3, 1) + up, rand(-1, 1)).normalize().multiplyScalar(speed * rand(0.4, 1)), size * rand(0.5, 1.4), pick(colors), life * rand(0.6, 1.2)); }
const puffs = [], puffGeo = new THREE.IcosahedronGeometry(1, 1);
const puffPool = [[], []]; for (let b = 0; b < 2; b++) for (let i = 0; i < (b ? 24 : 56); i++) { const m = new THREE.Mesh(puffGeo, b ? new THREE.MeshBasicMaterial({ transparent: true, fog: false }) : new THREE.MeshLambertMaterial({ transparent: true, flatShading: true, emissiveIntensity: 0.25 })); m.visible = false; m.userData.b = b; scene.add(m); puffPool[b].push(m); }
function puff(p, size, color, life = 0.8, v = V(), basic = false) { const m = puffPool[basic ? 1 : 0].pop(); if (!m) return; m.material.color.set(color); if (!basic) m.material.emissive.set(color); m.material.opacity = 0.85; m.scale.setScalar(size * 0.35); m.position.copy(p); m.visible = true; puffs.push({ m, size, life, max: life, v }); }
const tracers = [], trGeo = new THREE.BoxGeometry(0.03, 0.03, 1); trGeo.translate(0, 0, 0.5);
const trPool = Array.from({ length: 48 }, () => { const m = new THREE.Mesh(trGeo, new THREE.MeshBasicMaterial({ transparent: true, blending: THREE.AdditiveBlending, fog: false, depthWrite: false })); m.visible = false; scene.add(m); return m; });
function tracer(a, b, color = '#ffd98a') { const m = trPool.pop(); if (!m) return; m.material.color.set(color); m.material.opacity = 1; m.visible = true; m.position.copy(a); m.lookAt(b); m.scale.z = a.distanceTo(b); tracers.push({ m, life: 0.09 }); }
const flash = new THREE.PointLight('#ffcf7a', 0, 22, 1.6); scene.add(flash);
function flashAt(p, i = 60, c = '#ffcf7a') { flash.position.copy(p); flash.color.set(c); flash.intensity = i; }
const hats = [];
function fxHat(geo, p, dir) { const m = new THREE.Mesh(geo, MAT.char); m.castShadow = true; m.position.copy(p); scene.add(m); hats.push({ m, v: V((dir?.x || 0) * 3 + rand(-1, 1), rand(5, 7), (dir?.z || 0) * 3 + rand(-1, 1)), w: V(rand(-9, 9), rand(-9, 9), rand(-9, 9)), life: 14 }); sfx('clang', p); }
let shake = 0;
function fxBoom(p) {
  flashAt(_a.copy(p).setY(p.y + 1.4), 420, '#ffb050'); puff(p, 4.2, '#fff3c0', 0.22, V(), true); puff(p, 3.2, '#ff9f1c', 0.4, V(0, 2, 0), true);
  for (let i = 0; i < 9; i++) puff(V(p.x + rand(-1.4, 1.4), p.y + rand(0.3, 1.6), p.z + rand(-1.4, 1.4)), rand(1, 2), pick(['#8f86d8', '#b9a8f0', '#6a5fc0']), rand(1, 1.9), V(rand(-1.4, 1.4), rand(1.2, 3.4), rand(-1.4, 1.4)));
  burst(p, 70, 13, ['#ff9f1c', '#ffd35c', '#5c4d35', '#6b4c33'], 0.16, 1.5, 0.8); sfx('boom', p); shake = Math.max(shake, clamp(1.7 - camera.position.distanceTo(p) / 26, 0, 1.4));
}
function fxStep(dt) {
  for (let i = 0; i < FXN; i++) { const b = bitList[i]; if (!b) continue; b.life -= dt; if (b.life <= 0) { bitList[i] = null; bits.setMatrixAt(i, _m.makeScale(0, 0, 0)); continue; } b.v.y -= b.g * dt; b.p.addScaledVector(b.v, dt); if (b.p.y < b.s / 2) { b.p.y = b.s / 2; b.v.y *= -0.35; b.v.x *= 0.6; b.v.z *= 0.6; b.w *= 0.5; } b.r.x += b.w * dt; b.r.z += b.w * dt; const s = b.s * Math.min(1, (b.life / b.max) * 3); bits.setMatrixAt(i, _m.compose(b.p, _q.setFromEuler(_e.set(b.r.x, b.r.y, b.r.z)), _a.setScalar(s))); }
  bits.instanceMatrix.needsUpdate = true;
  for (let i = puffs.length - 1; i >= 0; i--) { const f = puffs[i]; f.life -= dt; const k = 1 - f.life / f.max; if (f.life <= 0) { f.m.visible = false; puffPool[f.m.userData.b].push(f.m); puffs[i] = puffs[puffs.length - 1]; puffs.pop(); continue; } f.m.position.addScaledVector(f.v, dt); f.m.scale.setScalar(f.size * (0.35 + 0.65 * Math.sqrt(k))); f.m.material.opacity = (1 - k) * 0.85; }
  for (let i = tracers.length - 1; i >= 0; i--) { const t = tracers[i]; t.life -= dt; t.m.material.opacity = t.life / 0.09; if (t.life <= 0) { t.m.visible = false; trPool.push(t.m); tracers[i] = tracers[tracers.length - 1]; tracers.pop(); } }
  for (let i = hats.length - 1; i >= 0; i--) { const h = hats[i]; h.life -= dt; if (h.life <= 0) { scene.remove(h.m); hats.splice(i, 1); continue; } if (h.rest) continue; h.v.y -= 14 * dt; h.m.position.addScaledVector(h.v, dt); h.m.rotation.x += h.w.x * dt; h.m.rotation.z += h.w.z * dt; if (h.m.position.y < 0.12) { h.m.position.y = 0.12; if (Math.abs(h.v.y) < 1.4) { h.rest = true; h.m.rotation.set(0, h.m.rotation.y, 0); h.m.position.y = 0; } h.v.y *= -0.45; h.v.x *= 0.6; h.v.z *= 0.6; h.w.multiplyScalar(0.5); } }
  flash.intensity = Math.max(0, flash.intensity * Math.exp(-16 * dt) - 0.02); shake = Math.max(0, shake - dt * 1.9);
}
