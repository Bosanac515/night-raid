// ===== Takedowns: five cartoon moves seen from the side, and finishers on worn-out guards =====
const TDS = [
  { a: 'choke', g: 'held', T: 1.4, end: 0.5, v: [-0.8, 0.3], n: 'SWEET DREAMS' },          // the sleeper hold
  { a: 'td1', g: 'h1', T: 1.15, end: 0.7, v: [5.4, 2.6], n: 'KNOCK KNOCK', turn: 1 },      // tap on the shoulder, then a haymaker
  { a: 'td2', g: 'h2', T: 0.8, end: 0.75, v: [-1.6, 5.2], n: 'SWEPT' },                    // both legs out from under them
  { a: 'td3', g: 'h1', T: 1.25, end: 0.6, v: [0.6, 0.8], n: 'DOUBLE BONK' },               // two fists on top of the helmet
  { a: 'td4', g: 'h4', T: 1.05, end: 0.8, v: [-5.2, 4.4], n: 'AIR MAIL' },                 // over the shoulder
  { a: 'td5', g: 'h1', T: 0.75, end: 0.75, v: [6.6, 4.2], n: 'FINISHER' },                 // uppercut on someone already wobbling
];
// worn out: no armor left and barely standing, or still dizzy. Even a boss can be finished like this
const isWeak = (g) => !g.ko && g.state !== 'held' && (g.state === 'combat' || g.state === 'siren' || g.state === 'search') && g.pl <= 0 && g.hp > 0 && (g.hp < g.hpM * (g.type === 'heavy' ? 0.16 : 0.36) || (g.type !== 'heavy' && (g.dz || g.dazeT > 0)));
// limbs for the one giving and the one getting. q runs 0 to 1, z is seconds since it started
function tdPose(act, z, o) {
  const d = TDS.find((k) => k.a === act), q = d ? clamp(z / d.T) : z; o.gm = 'away';
  if (act === 'td1') { const tap = q < 0.42 ? Math.abs(Math.sin(q * 22)) * 0.08 : 0, w = smooth((q - 0.45) / 0.28), h = smooth((q - 0.8) / 0.14); o.L = [-0.2, 1.02, -0.3]; o.R = q < 0.42 ? [0.12, 1.16 + tap, -0.5] : [lerp(lerp(0.2, 0.55, w), -0.18, h), lerp(lerp(1.1, 1.18, w), 1.3, h), lerp(lerp(-0.4, 0.34, w), -0.62, h)]; o.turn = q < 0.42 ? 0 : lerp(-0.7 * w, 0.6, h); o.fl = -0.14 * h; }
  else if (act === 'td2') { const c = smooth(q / 0.3), s = smooth((q - 0.45) / 0.4); o.drop = 0.3 * c; o.turn = lerp(-0.5 * c, 1.9, s); o.L = [-0.5, 0.5, 0.1]; o.R = [0.36, lerp(0.9, 0.3, s), -0.45]; o.fl = -0.12; }
  else if (act === 'td3') { const k = q < 0.55 ? q / 0.55 : (q - 0.55) / 0.45, up = k < 0.6 ? smooth(k / 0.6) : 1 - smooth((k - 0.6) / 0.24), y = lerp(1.14, 1.72, up), zz = lerp(-0.58, -0.02, up); o.L = [-0.06, y, zz]; o.R = [0.06, y, zz]; o.fl = lerp(-0.16, 0.1, up); o.drop = -0.07 * up; }
  else if (act === 'td4') { const g = smooth(q / 0.3), t = smooth((q - 0.5) / 0.4); o.L = [lerp(-0.25, -0.12, g), lerp(0.9, 1.35, t), lerp(-0.55, 0.28, t)]; o.R = [0.16, lerp(1, 1.5, t), lerp(-0.6, 0.2, t)]; o.drop = 0.16 * g * (1 - t); o.fl = lerp(-0.1 * g, 0.12, t); }
  else if (act === 'td5') { const w = smooth(q / 0.5), h = smooth((q - 0.62) / 0.2); o.L = [-0.24, 1.08, -0.32]; o.R = [lerp(0.34, 0.04, h), lerp(lerp(0.9, 0.42, w), 1.74, h), lerp(lerp(-0.2, 0.12, w), -0.44, h)]; o.drop = lerp(0.2 * w, -0.1, h); o.turn = lerp(-0.5 * w, 0.5, h); }
  else if (act === 'h1') { const r = clamp(z / 0.5); o.L = [-0.34 - Math.sin(z * 15) * 0.03, lerp(0.8, 1.32, r), -0.2]; o.R = [0.34 + Math.cos(z * 14) * 0.03, lerp(0.8, 1.32, r), -0.2]; o.fl = 0.05; o.hx = Math.sin(z * 17) * 0.02; }
  else if (act === 'h2') { o.L = [-0.4, 0.9, 0]; o.R = [0.4, 0.9, 0]; o.fl = 0.04 + smooth((z - 0.4) / 0.3) * 0.2; }
  else if (act === 'h4') { const t = smooth((z - 0.5) / 0.4); o.L = [-0.3, lerp(1, 1.5, t), -0.3]; o.R = [0.3, lerp(1, 1.5, t), -0.3]; o.fl = -0.22 * t; o.drop = -0.5 * t; }
  return o;
}
// where the guard stands during each move, in front of the one doing it
const TD_GAP = [0.84, 1.02, 1.0, 0.98, 0.72, 1.02];
function tdStart(g) { const weak = isWeak(g), k = weak ? 5 : g.state === 'nap' ? pick([0, 3]) : pick([0, 1, 2, 3, 4].filter((n) => n !== L.lastTd)); L.lastTd = k; L.take = { i: g.id, t: 0, k, side: 0 }; me.act = TDS[k].a; inp.ads = false; inp.fire = false; toHost({ t: 'take', i: g.id, k }); }
// the cutaway camera: low, from whichever side has room, drifting in and holding on the landing
function tdCam(dt) {
  const T = L.take, g = guards[T.i], d = TDS[T.k], a = V(me.pos.x, me.pos.y + 0.95, me.pos.z); if (g) a.lerp(_a.set(g.ko ? g.char.pts[PV].x : g.pos.x, (g.ko ? g.char.pts[PV].y : g.pos.y) + (g.ko ? 0.3 : 0.9), g.ko ? g.char.pts[PV].z : g.pos.z), 0.5);
  if (!T.side) { let bs = 0; for (const s of [1, -1, 1.5, -1.5, 0.45, -0.45]) { const y = me.yaw + s * 1.25, r = rayWorld(a, _b.set(-Math.sin(y), 0.12, -Math.cos(y)).normalize(), 3.4, 'see'); if (r > bs + 0.4) { bs = r; T.side = s; } } T.at = a.clone(); }
  T.at.lerp(a, 1 - Math.exp(-9 * dt)); const y = me.yaw + T.side * (1.25 + Math.min(T.t, 2.2) * 0.13), v = _b.set(-Math.sin(y), 0.2, -Math.cos(y)).normalize(), far = Math.max(0.9, Math.min(3.5 - Math.min(0.6, T.t * 0.35), rayWorld(T.at, v, 4.2, 'see') - 0.25)); camera.position.copy(T.at).addScaledVector(v, far); const sh = T.out > d.end - 0.14 ? 0.035 : 0; camera.position.x += rand(-sh, sh); camera.position.y = Math.max(me.pos.y + 0.3, camera.position.y + rand(-sh, sh)); camera.lookAt(T.at); return 50;
}
