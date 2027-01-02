// ===== Guns that sound like guns. Each one is built sample by sample: the pressure wave, the blast, the body, the action working, the walls answering, and the long roll away =====
const sndCache = new Map(), rng32 = (a) => () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
//            pressure ms, brightness, blast s, body hz, low end, tail s, tail level, action [back, forward], action level
const GSND = { pist: [0.5, 8200, 0.013, 205, 0.55, 0.26, 0.3, [0.026, 0.062], 0.3], smg: [0.48, 7400, 0.012, 185, 0.55, 0.24, 0.27, [0.02, 0.048], 0.36], ar: [0.42, 11500, 0.013, 150, 0.75, 0.46, 0.36, [0.024, 0.058], 0.28], lmg: [0.62, 9600, 0.018, 118, 0.95, 0.5, 0.4, [0.022, 0.055], 0.34], mark: [0.8, 10400, 0.021, 108, 1.05, 0.72, 0.46, [0.03, 0.085], 0.24], snipe: [1.25, 9800, 0.028, 78, 1.3, 1.05, 0.55, null, 0], shot: [1.5, 5600, 0.032, 88, 1.35, 0.6, 0.48, null, 0], spec: [0.5, 7800, 0.011, 140, 0.8, 0.3, 0.3, [0.015, 0.03], 0.3] };
// a knock of metal: a handful of ringing tones that do not line up, and a puff of noise
function knock(d, sr, at, R, { f = 1900, n = 6, dec = 0.016, v = 0.5, dirt = 0.6, low = 0 } = {}) {
  const s0 = Math.round(at * sr), ms = []; for (let i = 0; i < n; i++) ms.push([f * (1 + i * (0.38 + R() * 0.3)) * (0.96 + R() * 0.08), (0.9 / (1 + i * 0.55)) * (0.6 + R() * 0.6), dec * (1.25 - i * 0.1) * (0.7 + R() * 0.6), R() * 6.28]); const N = Math.min(d.length - s0, Math.round(sr * dec * 9)); let hp = 0, pv = 0;
  for (let i = 0; i < N; i++) { const t = i / sr; let x = 0; for (const [q, a, k, p] of ms) if (t < k * 7) x += Math.sin(6.2832 * q * t + p) * a * Math.exp(-t / k); const w = R() * 2 - 1; hp = 0.72 * (hp + w - pv); pv = w; x += hp * dirt * 2.2 * Math.exp(-t / (dec * 0.28)); if (low) x += Math.sin(6.2832 * low * t) * 1.5 * Math.exp(-t / 0.02); d[s0 + i] += x * v * Math.min(1, t * 9000) * 0.42; }
}
// something sliding along something else
function scrape(d, sr, at, len, f, v, R, up = 1.3) { const s0 = Math.round(at * sr), N = Math.min(d.length - s0, Math.round(len * sr)); let a = 0, b = 0, g = 0; for (let i = 0; i < N; i++) { const u = i / N, k = 2 * Math.sin((Math.PI * f * (1 + (up - 1) * u)) / sr), w = R() * 2 - 1; if (!(i % 90)) g = 0.5 + R() * 0.8; a += k * b; b += k * (w - a - b * 0.9); d[s0 + i] += b * v * g * Math.sin(Math.PI * u) * 0.9; } }
function renderShot(P, sr, seed, quiet) {
  const [td0, cut, tau, body, low, tail, tv, act, av] = P, R = rng32(seed), td = (td0 * (quiet ? 0.7 : 1)) / 1000, len = quiet ? 0.34 : Math.min(2, 0.3 + tail * 2.3), N = Math.round(len * sr), dry = new Float32Array(N), wob = 0.94 + R() * 0.12, pk = quiet ? 0.35 : 2.4; let l1 = 0, l2 = 0, m = 0;
  for (let i = 0; i < N && i < sr * 0.45; i++) {   // the bang itself
    const t = i / sr, w = R() * 2 - 1, fc = Math.min(sr * 0.42, (quiet ? 2400 : cut) * wob * Math.exp(-t / (tau * 2.4)) + 420), k = 1 - Math.exp((-6.2832 * fc) / sr); l1 += (w - l1) * k; l2 += (l1 - l2) * k; let x = t < td * 7 ? pk * (1 - t / td) * Math.exp(-t / td) : 0; x += l2 * (quiet ? 1.1 : 3.1) * (Math.exp(-t / tau) + 0.24 * Math.exp(-t / (tau * 4.5))) * Math.min(1, t * 6000);
    const f = body * wob * (1 + 0.9 * Math.exp(-t / 0.011)); m += (6.2832 * f) / sr; x += Math.sin(m) * low * (quiet ? 0.35 : 1.15) * Math.exp(-t / (0.03 + low * 0.016)) + Math.sin(m * 0.43) * low * (quiet ? 0.1 : 0.75) * Math.exp(-t / (0.055 + low * 0.03)) * Math.min(1, t * 260); dry[i] = x;
  }
  for (let i = 0; i < N; i++) dry[i] = Math.tanh(dry[i] * (quiet ? 1.1 : 1.55));   // microphones cannot keep up either
  const out = new Float32Array(N); out.set(dry);
  if (!quiet) { for (const [s, g, c] of [[0.0115, 0.3, 0.5], [0.019, 0.24, 0.4], [0.037, 0.2, 0.28], [0.071 + R() * 0.01, 0.15, 0.18], [0.128 + R() * 0.02, 0.1, 0.12]]) { const o = Math.round(s * (0.92 + R() * 0.16) * sr); let q = 0; for (let i = o; i < N; i++) { q += (dry[i - o] - q) * c; out[i] += q * g; } }
    let a = 0, b = 0, sl = 1, st = 1; for (let i = 0; i < N; i++) { const t = i / sr, c = 1 - Math.exp((-6.2832 * (1500 * Math.exp(-t / 0.16) + 210)) / sr); a += (R() * 2 - 1 - a) * c; b += (a - b) * c; if (!(i % 1100)) st = 0.55 + R() * 0.9; sl += (st - sl) * 0.0016; out[i] += b * tv * 4.2 * sl * (1 - Math.exp(-t / 0.014)) * Math.exp(-t / tail); } }
  if (act) { const v = av * (quiet ? 1.5 : 1); knock(out, sr, act[0], R, { f: 1500 * wob, n: 5, dec: 0.011, v }); knock(out, sr, act[1] + R() * 0.004, R, { f: 2100 * wob, n: 6, dec: 0.014, v: v * 1.15, low: 260 }); }
  let mx = 0; for (let i = 0; i < N; i++) mx = Math.max(mx, Math.abs(out[i])); const F = Math.round(sr * 0.05); for (let i = 0; i < N; i++) out[i] = (out[i] / mx) * 0.96 * (i > N - F ? (N - i) / F : 1); return out;
}
const MECHS = {
  out: [0.2, (d, s, R) => { knock(d, s, 0, R, { f: 2700, n: 5, dec: 0.007, v: 0.55 }); scrape(d, s, 0.02, 0.09, 1700, 0.5, R, 0.7); knock(d, s, 0.085, R, { f: 900, n: 4, dec: 0.011, v: 0.35 }); }],
  in: [0.24, (d, s, R) => { scrape(d, s, 0, 0.055, 1500, 0.45, R, 1.5); knock(d, s, 0.05, R, { f: 640, n: 5, dec: 0.014, v: 0.85, low: 150 }); knock(d, s, 0.062, R, { f: 2500, n: 5, dec: 0.008, v: 0.5 }); }],
  tap: [0.14, (d, s, R) => knock(d, s, 0, R, { f: 520, n: 4, dec: 0.01, v: 0.8, low: 130, dirt: 0.9 })],
  bolt: [0.42, (d, s, R) => { scrape(d, s, 0, 0.07, 2100, 0.5, R, 0.8); knock(d, s, 0.062, R, { f: 1350, n: 6, dec: 0.017, v: 0.7 }); scrape(d, s, 0.12, 0.05, 2600, 0.45, R, 1.3); knock(d, s, 0.165, R, { f: 980, n: 7, dec: 0.022, v: 1, low: 190 }); knock(d, s, 0.181, R, { f: 3100, n: 4, dec: 0.01, v: 0.35 }); }],
  latch: [0.12, (d, s, R) => { knock(d, s, 0, R, { f: 2300, n: 5, dec: 0.009, v: 0.7 }); knock(d, s, 0.022, R, { f: 1500, n: 4, dec: 0.008, v: 0.4 }); }],
  hinge: [0.3, (d, s, R) => { scrape(d, s, 0, 0.1, 900, 0.35, R, 1.6); knock(d, s, 0.1, R, { f: 700, n: 6, dec: 0.024, v: 0.9, low: 120 }); }],
  snap: [0.34, (d, s, R) => { knock(d, s, 0, R, { f: 760, n: 7, dec: 0.026, v: 1.1, low: 110 }); knock(d, s, 0.014, R, { f: 2400, n: 5, dec: 0.012, v: 0.55 }); }],
  belt: [0.5, (d, s, R) => { for (let i = 0; i < 10; i++) knock(d, s, i * 0.034 + R() * 0.018, R, { f: 3000 + R() * 1900, n: 4, dec: 0.009, v: 0.22 + R() * 0.2, dirt: 0.3 }); }],
  ratchet: [0.5, (d, s, R) => { let t = 0; for (let i = 0; i < 11; i++) { knock(d, s, t, R, { f: 2600, n: 4, dec: 0.005, v: 0.45 - i * 0.03 }); t += 0.02 + i * 0.004; } }],
  cloth: [0.16, (d, s, R) => { scrape(d, s, 0, 0.13, 700, 0.55, R, 0.7); knock(d, s, 0.05, R, { f: 1700, n: 3, dec: 0.006, v: 0.16 }); }],
  brass: [0.6, (d, s, R) => { let t = 0, v = 0.6; for (let i = 0; i < 4; i++) { knock(d, s, t, R, { f: 3900 + R() * 900, n: 4, dec: 0.045, v, dirt: 0.15 }); t += 0.15 * Math.pow(0.62, i) + R() * 0.02; v *= 0.55; } }],
  hull: [0.4, (d, s, R) => { let t = 0, v = 0.6; for (let i = 0; i < 3; i++) { knock(d, s, t, R, { f: 1100 + R() * 300, n: 3, dec: 0.014, v, dirt: 0.4 }); t += 0.12 * Math.pow(0.6, i); v *= 0.5; } }],
  dry: [0.1, (d, s, R) => { knock(d, s, 0, R, { f: 2900, n: 5, dec: 0.006, v: 0.7 }); knock(d, s, 0.008, R, { f: 1300, n: 3, dec: 0.007, v: 0.35 }); }],
};
const mkBuf = (d, sr) => { const b = AC.createBuffer(1, d.length, sr); b.copyToChannel(d, 0); return b; }, hashOf = (s) => { let h = 7; for (const c of s) h = (h * 31 + c.charCodeAt(0)) | 0; return h; };
function gunBuf(w, q, i) { const k = w + (q ? 'q' : '') + i; let b = sndCache.get(k); if (!b) { const W = WEAPONS[w] || WEAPONS.garand, h = Math.abs(hashOf(w)), P = [...(GSND[W.type || OLD_TYPES[w]] || GSND.ar)], j = (n, r) => 1 + ((((h >> n) % 17) / 16) * 2 - 1) * r; P[1] *= j(1, 0.14); P[3] *= j(5, 0.12); P[2] *= j(9, 0.18); P[5] *= j(13, 0.12); b = mkBuf(renderShot(P, AC.sampleRate, h + i * 977, q), AC.sampleRate); sndCache.set(k, b); } return b; }
function mechBuf(k, i) { const id = 'm' + k + i; let b = sndCache.get(id); if (!b) { const [len, fn] = MECHS[k] || MECHS.cloth, d = new Float32Array(Math.round(len * AC.sampleRate) + 64); fn(d, AC.sampleRate, rng32(hashOf(k) + i * 51)); for (let n = 0; n < d.length; n++) d[n] = Math.tanh(d[n] * 1.2); b = mkBuf(d, AC.sampleRate); sndCache.set(id, b); } return b; }
function playBuf(o, b, v = 1, rate = 1, t = AC.currentTime, lp = 0) { const s = AC.createBufferSource(), g = AC.createGain(); s.buffer = b; s.playbackRate.value = rate; g.gain.value = v; if (lp) { const f = AC.createBiquadFilter(); f.type = 'lowpass'; f.Q.value = 0.3; f.frequency.value = lp; s.connect(f); f.connect(g); } else s.connect(g); g.connect(o); s.start(t); s.onended = () => g.disconnect(); return { s, g }; }
let ownShot = null, liveShots = 0, brassAt = 0;
// bake the sounds of what people are carrying before the first shot, a little at a time
function warmGuns(list) { if (!AC) return; let i = 0; const todo = []; for (const w of new Set(list)) if (WEAPONS[w] && WEAPONS[w].cls !== 'melee') for (let k = 0; k < 3; k++) todo.push(() => gunBuf(w, false, k)); for (const k of Object.keys(MECHS)) todo.push(() => mechBuf(k, 0)); const go = () => { if (i < todo.length) { todo[i++](); setTimeout(go, 30); } }; go(); }
Object.assign(SFX, {
  meow: (o, cross) => { const t = AC.currentTime, f = rand(520, 640); if (cross) { hiss(o, 0.35, 0.35, 5200, 3000, 'highpass', t); blab(o, f * 1.3, 0.3, 0.7, t, 0.6); } else { blab(o, f, 0.14, 0.45, t, 1.5); blab(o, f * 1.45, 0.36, 0.5, t + 0.13, 0.62); } },
  flap: (o) => { const t = AC.currentTime; for (let i = 0; i < 16; i++) hiss(o, 0.03, 0.3 * (1 - i / 20), 1500, 500, 'bandpass', t + i * 0.055 + rand(0, 0.02)); },
  shot: (o, a) => {
    const W = WEAPONS[a.w] || WEAPONS.garand, d = a.d || 0, t = AC.currentTime + Math.min(0.32, d / 340); if (W.flame) return hiss(o, 0.16, 0.5, 1500, 420, 'lowpass', t); if (a.w === 'bow') { knock2(o); return; } if (liveShots > 16 && d > 12) return; liveShots++; setTimeout(() => liveShots--, 420);
    const b = gunBuf(a.w || 'garand', !!a.q, (Math.random() * 3) | 0), lp = d > 9 ? clamp(15000 * Math.exp(-d / 42), 700, 15000) : 0, v = (a.q ? 0.42 : 0.8) * (1 + Math.min(3.2, d * 0.055)); if (d < 1.5 && ownShot) { const n = AC.currentTime; try { ownShot.g.gain.cancelScheduledValues(n); ownShot.g.gain.setTargetAtTime(0, n, 0.045); ownShot.s.stop(n + 0.3); } catch { /* it had finished */ } }
    const q = playBuf(o, b, v, rand(0.965, 1.035), t, lp); if (d < 1.5) ownShot = q; if (wet && !a.q && d > 1.5) { const s = AC.createGain(); s.gain.value = clamp(d / 60, 0.1, 0.55); q.g.connect(s); s.connect(wet); setTimeout(() => s.disconnect(), 1500); }
    if (d < 7 && t > brassAt && !W.pellets && !W.lob) { brassAt = t + 0.16; playBuf(o, mechBuf('brass', (Math.random() * 3) | 0), 0.1, rand(0.9, 1.15), t + rand(0.42, 0.56)); }
  },
  mech: (o, k) => playBuf(o, mechBuf(MECHS[k] ? k : 'cloth', (Math.random() * 3) | 0), k === 'bolt' || k === 'snap' ? 0.62 : 0.52, rand(0.95, 1.05)),
  clip: (o) => { playBuf(o, mechBuf('in', (Math.random() * 3) | 0), 0.4, rand(0.95, 1.05)); }, dry: (o) => { playBuf(o, mechBuf('dry', 0), 0.5); }, brass: (o) => { playBuf(o, mechBuf('brass', (Math.random() * 3) | 0), 0.3, rand(0.9, 1.1)); }, hull: (o) => { playBuf(o, mechBuf('hull', (Math.random() * 3) | 0), 0.35, rand(0.9, 1.1)); },
  // a round going past your ear: a crack, then the air closing behind it
  whiz: (o) => { const t = AC.currentTime; hiss(o, 0.006, 1.1, 9000, 6000, 'highpass', t); hiss(o, 0.15, 0.3, 4600, 1300, 'bandpass', t + 0.004, 2.4); },
  boom: (o) => { const t = AC.currentTime; let b = sndCache.get('boom'); if (!b) { const P = [5.5, 6200, 0.075, 46, 2.2, 1.15, 0.9, null, 0], d = renderShot(P, AC.sampleRate, 4242, false); b = mkBuf(d, AC.sampleRate); sndCache.set('boom', b); } const q = playBuf(o, b, 1.7, rand(0.9, 1.08), t); tone(o, 52, 21, 1.1, 1.1, 'sine', t + 0.01); if (wet) { const s = AC.createGain(); s.gain.value = 0.7; q.g.connect(s); s.connect(wet); setTimeout(() => s.disconnect(), 2500); } for (let i = 0; i < 9; i++) hiss(o, 0.035, 0.13, rand(900, 3600), 500, 'bandpass', t + 0.45 + i * rand(0.06, 0.13)); },
});
const knock2 = (o) => { tone(o, 190, 90, 0.07, 0.6, 'triangle'); hiss(o, 0.05, 0.4, 1800, 600, 'bandpass'); playBuf(o, mechBuf('tap', 1), 0.35); };
