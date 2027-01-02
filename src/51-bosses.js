// ===== People worth fighting: the last one in each crew story. The host decides, everybody sees the same warnings on the ground =====
for (const [k, o] of Object.entries({ chef: { w: 1.38, col: '#fff6ea', kit: 'cook', hat: 'chef', pants: '#3a3f5a' }, ricky: { w: 1.14, col: '#ff5a2a', kit: 'vet', hat: 'field', hc: '#ffc21a', pants: '#3a4a8a' }, vic: { w: 1.02, col: '#ff7ad8', kit: 'coat', hat: 'none', pants: '#f4f0e4', bare: 1 } })) OUTFITS['big_' + k] = o;
for (const id of CST) { const U = { recipe: ['#f4f0e4', '#2b2f45', 'none', '#2b2f45', 'coat'], fuse: ['#c85a3a', '#4a4a6a', 'beanie', '#ffc21a', 'belt'], duel: ['#3fc8b8', '#f4f0e4', 'none', '#f4f0e4', 'coat'] }[id]; for (const s of [id, ...SETUPS.filter((q) => q.heist === id).map((q) => q.id)]) for (const t of ['grunt', 'vet', 'officer', 'sniper']) { const [col, pants, hat, hc, kit] = U, O = OUTFITS[t]; OUTFITS[t + '@' + s] = { ...O, col: t === 'vet' ? pants : col, pants: t === 'vet' ? col : pants, hat, hc, kit, bare: hat === 'none' ? 1 : 0 }; } }
const isStory = (id) => CST.includes(opDef(id)?.heist), bigOn = () => guards.find((g) => g.plan.big && !g.ko && g.big);
const bigHp = (b) => Math.round(BIG[b].hp * D().hp * (1 + 0.3 * (Math.max(1, humans().length) - 1)) * (b === 'chef' ? 1 : 1)), bigSay = (g, s, big) => cast({ t: 'say', k: 'g', i: g.id, s, big: big ? 1 : 0, v: -1 });
const bigTake = (g) => { const B = g.big; if (!B) return 0; if (g.plan.big !== 'vic') return 1; return B.m === 'stun' ? 1.8 : B.m === 'go' ? 0.35 : 0.75; };
const inBox = (b, p, m = 0) => p.x > b[0] - m && p.x < b[2] + m && p.z > b[1] - m && p.z < b[3] + m;
function bigStart(g) {
  const B = BIG[g.plan.big], f = flag('need'); void f; g.big = { m: 'talk', T: 2.4, n: 0, q: [], t: 4, rage: 0, yaw: g.yaw }; g.aware = 1; g.state = 'combat'; g.stateT = 0; cast({ t: 'big', i: g.id, k: 'in' }); bigSay(g, B.hi, 1);
}
// true: he looked after himself this step. false: let him fight like any other guard
function bigStep(g, dt) {
  const d = BIG[g.plan.big], o = game.op?.obj[g.plan.opI]; if (!g.big) { g.aware = 0; g.state = 'routine'; stand(g, dt); g.act = g.plan.big === 'vic' ? 'sit' : 'work'; if (g.plan.big === 'vic') { g.pos.y = 0.34; } if (o && opOpen(o)) { const p = nearestPlayer(g.pos); if (p && (inBox(g.plan.box, p.pos, -0.5) || g.hp < g.hpM)) bigStart(g); } return true; }
  const B = g.big, box = g.plan.box, rage = g.rage || 0, hard = [0.8, 1, 1.15, 1.3][game.diff]; B.T -= dt; B.t -= dt; B.w = (B.w || 0) + dt; g.state = 'combat'; g.aware = 1;
  for (let i = B.q.length - 1; i >= 0; i--) if ((B.q[i][0] -= dt) <= 0) { hz(B.q[i][1]); B.q.splice(i, 1); }
  const L2 = [...players.values()].filter((p) => !p.down && !p.out && !p.in && inBox(box, p.pos, 1)), p = L2.reduce((a, q) => (!a || d2(q.pos, g.pos) < d2(a.pos, g.pos) ? q : a), null); if (p) { g.target = p.id; if (sight(g, p) > 0) { g.seenT = 0; g.lastSeen.copy(p.pos); } } g.seenT = Math.min(g.seenT, 3);
  if (rage > B.rage) { B.rage = rage; bigSay(g, d.rage[rage - 1], 1); B.t = 0.3; B.m = g.plan.big === 'vic' ? 'rest' : B.m; B.T = Math.min(B.T, 0.6); }
  if (!p) { stand(g, dt); g.act = ''; return true; } if ((B.say = (B.say || 7) - dt) < 0) { B.say = rand(9, 14); bigSay(g, pick(d.line)); }
  if (B.m === 'talk') { stand(g, dt); g.yaw = dampAng(g.yaw, yawTo(g.pos, p.pos), 6, dt); g.act = 'watch'; if (B.T <= 0) { B.m = 'on'; B.t = 1.2; } if (g.plan.big === 'vic' && B.T <= 0) { B.m = 'rest'; B.T = 0.4; } return true; }
  return g.plan.big === 'chef' ? chefStep(g, B, p, L2, rage, hard, dt) : g.plan.big === 'ricky' ? rickyStep(g, B, p, L2, rage, hard, dt) : vicStep(g, B, p, L2, rage, hard, dt);
}
function bigPunch(g, p, dmg, dt) { if ((g.sideT -= dt) > 0) return; g.sideT = 1.7; g.char.swing = 1; const v = V().subVectors(p.pos, g.pos).setY(0).normalize(); cast({ t: 'knock', k: 'p', i: p.id, v: arr(v.multiplyScalar(8).setY(5)), n: 'clang' }); hurtPlayer(p, dmg * D().dmg, g.pos); }
// Barry: walks you down with a pan, throws knives in a fan, tips pots of soup
function chefStep(g, B, p, L2, rage, hard, dt) {
  const d = BIG.chef, k = hs().d.knife ? 1 : 0, dist = d2(g.pos, p.pos); if (B.m === 'wind') { stand(g, dt); g.act = 'poke'; g.yaw = B.yaw; if (B.T <= 0) { B.m = 'on'; g.char.swing = 1; cast({ t: 'big', i: g.id, k: 'swing' }); } return true; }
  g.act = ''; g.yaw = dampAng(g.yaw, yawTo(g.pos, p.pos), 9, dt); if (dist < 2.2) { stand(g, dt); bigPunch(g, p, 34, dt); } else walkTo(g, p.pos.x, p.pos.z, d.sp[0] + rage * 0.7, dt); g.yaw = dampAng(g.yaw, yawTo(g.pos, p.pos), 9, dt);
  if (B.t <= 0) { B.n++; if (B.n % 2 === (k ? 9 : 1)) { const n = 3 + rage * 2; B.yaw = yawTo(g.pos, p.pos); B.m = 'wind'; B.T = 0.95 - rage * 0.12; for (let i = 0; i < n; i++) hz({ k: 'line', x: g.pos.x, z: g.pos.z, yaw: B.yaw + (i - (n - 1) / 2) * 0.24, w: 0.9, len: 17, T: B.T, d: 24 * hard, sp: 'knife', c: '#dfe8ff' }); B.t = 2.6 - rage * 0.4; } else { for (const q of L2) { const n = 1 + rage; for (let i = 0; i < n; i++) B.q.push([i * 0.35, { k: 'ring', x: r2(q.pos.x + q.vel.x * 0.4 + (i ? rand(-3, 3) : 0)), z: r2(q.pos.z + q.vel.z * 0.4 + (i ? rand(-3, 3) : 0)), r: 2.1 + rage * 0.2, T: 1.25, d: 28 * hard, sp: 'soup', c: '#ff9a3a' }]); } B.t = 3 - rage * 0.5; } }
  return true;
}
// Ricky: shoots like anybody, then lights something. The finale is a finale
function rickyStep(g, B, p, L2, rage, hard, dt) {
  const few = hs().d.crate ? 0.6 : 1, spot = (q, s) => ({ x: r2(clamp(q.pos.x + rand(-s, s), g.plan.box[0], g.plan.box[2])), z: r2(clamp(q.pos.z + rand(-s, s), g.plan.box[1], g.plan.box[3])) });
  if (B.m === 'wind') { stand(g, dt); g.act = 'poke'; g.yaw = dampAng(g.yaw, yawTo(g.pos, p.pos), 6, dt); if (B.T <= 0) B.m = 'on'; return true; }
  if (B.t <= 0) { B.n++; B.m = 'wind'; B.T = 0.8; cast({ t: 'fx', n: 'hiss', p: arr(g.pos) }); if (B.n % 3 === 0) { const yaw = yawTo(g.pos, p.pos), n = Math.round((6 + rage * 2) * few); for (let i = 0; i < n; i++) B.q.push([0.14 * i, { k: 'ring', x: r2(g.pos.x - Math.sin(yaw) * (2.4 + i * 1.9)), z: r2(g.pos.z - Math.cos(yaw) * (2.4 + i * 1.9)), r: 1.5, T: 1, d: 20 * hard, sp: 'work', c: '#ffd02e' }]); } else for (const q of L2) { const n = Math.max(1, Math.round((2 + rage) * few)); for (let i = 0; i < n; i++) B.q.push([0.3 * i, { k: 'ring', ...spot(q, i ? 3.6 : 0.4), r: 2.5, T: 1.45, d: 30 * hard, sp: 'work', c: ['#ff4a3a', '#3aa8ff', '#ff7ad8'][i % 3] }]); } B.t = 4.2 - rage * 0.7; if (rage > 1 && !B.fin) { B.fin = 1; const b = g.plan.box; for (let i = 0; i < 16 * few; i++) B.q.push([0.8 + i * 0.22, { k: 'ring', x: r2(rand(b[0] + 2, b[2] - 2)), z: r2(rand(b[1] + 2, b[3] - 2)), r: 2.8, T: 1.5, d: 32 * hard, sp: 'work', c: pick(['#ff4a3a', '#3aa8ff', '#ff7ad8', '#7be03a', '#ffd02e']) }]); } return true; }
  return false;
}
// Vic: he will not get out of the car. Stand in front of a pillar, then do not
function vicStep(g, B, p, L2, rage, hard, dt) {
  g.pos.y = 0.34; g.act = 'sit'; const b = g.plan.box, v = BIG.vic.sp[0] + rage * 1.6;
  if (B.m === 'rest') { g.vel.set(0, 0, 0); B.yaw += clamp(angDiff(B.yaw, yawTo(g.pos, p.pos)), -2.6 * dt, 2.6 * dt); g.yaw = B.yaw; if (B.T <= 0 && Math.abs(angDiff(B.yaw, yawTo(g.pos, p.pos))) < 0.14) { B.m = 'aim'; B.T = 0.95 - rage * 0.14; B.len = vicRoad(g.pos, B.yaw, b); if (B.len < 5) { let by = B.yaw, bl = 0; for (let i = 0; i < 16; i++) { const y = B.yaw + i * TAU / 16, l = vicRoad(g.pos, y, b) * (1 - 0.3 * Math.abs(angDiff(y, yawTo(g.pos, V(0, 0, (b[1] + b[3]) / 2)))) / Math.PI); if (l > bl) { bl = l; by = y; } } B.yaw = by; g.yaw = by; B.len = Math.min(15, vicRoad(g.pos, by, b) * 0.6); g.big.stop = 0; B.T = 0.55; } hz({ k: 'line', x: r2(g.pos.x), z: r2(g.pos.z), yaw: B.yaw, w: 2.3, len: Math.max(4, B.len), T: B.T, d: 0, q: 1, c: '#ff5ab8' }); cast({ t: 'big', i: g.id, k: 'rev' }); } else if (B.T <= -4) { B.T = 0; B.yaw = yawTo(g.pos, p.pos); } return true; }
  if (B.m === 'aim') { g.yaw = B.yaw; if (B.T <= 0) { B.m = 'go'; B.run = 0; B.hit = new Set(); } return true; }
  if (B.m === 'go') { const s = Math.min(v * dt, B.len - B.run); g.pos.x -= Math.sin(B.yaw) * s; g.pos.z -= Math.cos(B.yaw) * s; B.run += s; g.yaw = B.yaw; for (const q of L2) if (!B.hit.has(q.id) && Math.hypot(q.pos.x - g.pos.x, q.pos.z - g.pos.z) < 1.9 && q.pos.y < 1.2) { B.hit.add(q.id); huntHit(q, 40 * hard, V(g.pos.x, 0, g.pos.z), 6); } if (B.run >= B.len - 0.05) { const hit = B.stop; cast({ t: 'big', i: g.id, k: hit ? 'crash' : 'brake' }); if (hit) noise(g.pos, 30, 'bang', p); B.m = hit ? 'stun' : 'rest'; B.T = hit ? (hs().d.tires ? 4.2 : 3) - rage * 0.35 : 0.5; if (rage && hit) B.q.push([B.T - 0.2, { k: 'wave', x: r2(g.pos.x), z: r2(g.pos.z), v: 9, T: 1.9, d: 22 * hard }]); } return true; }
  if (B.T <= 0) { B.m = 'rest'; B.T = 0.3; const q = vicBack(g.pos, B.yaw); g.pos.x = q.x; g.pos.z = q.z; } return true;
}
// how far he gets before something solid. Remembers what stopped him
function vicRoad(p, yaw, b) {
  const g = bigOn(); let l = 0; for (; l < 46; l += 0.25) { const x = p.x - Math.sin(yaw) * l, z = p.z - Math.cos(yaw) * l; let hit = 0; for (const s of [-0.8, 0, 0.8]) { const a = x - Math.sin(yaw) * 1.9 + Math.cos(yaw) * s, c = z - Math.cos(yaw) * 1.9 - Math.sin(yaw) * s; if (!inBox(b, { x: a, z: c }, 1.4) || solids.some((q) => !q.dead && q.nav !== false && q.y0 < 1 && q.y1 > 0.5 && a > q.x0 && a < q.x1 && c > q.z0 && c < q.z1)) hit = 1; } if (hit) { if (g?.big) g.big.stop = l > 3; return Math.max(0, l - 0.25); } } if (g?.big) g.big.stop = 0; return l;
}
const vicBack = (p, yaw) => ({ x: p.x + Math.sin(yaw) * 1.2, z: p.z + Math.cos(yaw) * 1.2 });
// ---- on every screen: his car, sparks, and the words that come with him
let bigCar = null;
function bigClear() { if (bigCar) { scene.remove(bigCar); bigCar.traverse((o) => o.geometry?.dispose()); bigCar = null; } if (!hunt && !war) for (const h of hzs.splice(0)) { scene.remove(h.g); h.g.traverse((o) => o.material?.dispose()); } }
function vicCar() { const g = carMesh('jeep', '#ff7ad8', { col: '#ff7ad8', eng: 2 }), m = mkM((b) => { for (const s of [-1, 1]) b.t(TX.metal).box(s * 0.98, 0.92, 1.9, 0.08, 0.5, 0.9, '#ff7ad8').box(s * 0.98, 1.2, 2.2, 0.06, 0.16, 0.3, '#ff4a3a'); b.t(TX.metal).box(0, 0.5, -2.02, 2, 0.16, 0.1, '#e8ecf4').box(0, 0.98, 2.3, 1.7, 0.1, 0.12, '#e8ecf4'); }); g.add(m); scene.add(g); return g; }
function bigEvent(m) {
  const g = guards[m.i | 0]; if (!g) return; if (m.k === 'in') { g.big ||= {}; g.rageT = 2; banner(g.name, 'This one is personal', ORANGE); sfx('siren'); } if (m.k === 'swing') { g.char.swing = 1; sfx('swing', g.pos); } if (m.k === 'rev') sfx('motor', g.pos); if (m.k === 'brake') sfx('hiss', g.pos);
  if (m.k === 'crash') { const f = V(g.pos.x - Math.sin(g.yaw) * 2.2, 0.8, g.pos.z - Math.cos(g.yaw) * 2.2); sfx('clang', f); sfx('thud', f); burst(f, 18, 6, ['#ffe2a0', '#ffb04a', '#c4cede'], 0.1, 0.9); for (let i = 0; i < 5; i++) puff(f, rand(0.6, 1.2), '#c8c0e0', 1, V(rand(-1, 1), 1.4, rand(-1, 1))); word(f.clone().setY(2.2), 'CRUNCH', '#ff7ad8'); if (me && camera.position.distanceTo(f) < 20) L.shake = Math.max(L.shake || 0, 0.35); }
}
function bigDraw(dt) {
  if (!game.op || game.vs) { if (bigCar) bigClear(); return; } if (!hunt && !war && hzs.length) hzStep(dt); const g = guards.find((q) => q.plan.big); if (!g) { if (bigCar) bigClear(); return; } if (g.ko && !g.big?.over) { (g.big ||= {}).over = 1; g.rageT = 0; for (const h of hzs) h.t = Math.min(h.t, 0), (h.q = 1), (h.T = 0.01); }
  if (g.plan.big !== 'vic') return; bigCar ||= vicCar(); if (!g.ko) { const sp = g.pos.distanceTo(bigCar.position) / Math.max(dt, 0.001); bigCar.position.set(g.pos.x + Math.sin(g.yaw) * 0.05 + Math.cos(g.yaw) * 0.45, 0, g.pos.z + Math.cos(g.yaw) * 0.05 - Math.sin(g.yaw) * 0.45); bigCar.rotation.y = g.yaw; for (const [w] of bigCar.userData.wh) w.rotation.x -= Math.min(sp, 24) * dt * 2; bigCar.rotation.x = clamp(-sp * 0.003, -0.05, 0.05); if (sp > 4 && Math.random() < dt * 30) puff(V(bigCar.position.x + Math.sin(g.yaw) * 2, 0.3, bigCar.position.z + Math.cos(g.yaw) * 2), rand(0.4, 0.8), '#e8dcff', 0.7, V(0, 0.7, 0)); }
  if ((g.ko || g.hp < g.hpM * 0.34) && Math.random() < dt * 12) puff(V(bigCar.position.x - Math.sin(bigCar.rotation.y) * 1.5, 1.2, bigCar.position.z - Math.cos(bigCar.rotation.y) * 1.5), rand(0.5, 1), '#6a6088', 1.3, V(0, 1.6, 0));
  if (me && !me.rag && !me.out && !me.in && !me.car) { const dx = me.pos.x - bigCar.position.x, dz = me.pos.z - bigCar.position.z, c = Math.cos(bigCar.rotation.y), s = Math.sin(bigCar.rotation.y), x = dx * c - dz * s, z = dx * s + dz * c, X = 1.35, Z = 2.4; if (Math.abs(x) < X && Math.abs(z) < Z && me.pos.y < 1.1) { const a = X - Math.abs(x), b = Z - Math.abs(z), px = a < b ? Math.sign(x || 1) * a : 0, pz = a < b ? 0 : Math.sign(z || 1) * b; me.pos.x += px * c + pz * s; me.pos.z += -px * s + pz * c; } }
}
// knives, soup and fireworks land differently from shells
function hzLand(h) {
  const at = V(h.x, 0.4, h.z); if (h.sp === 'soup') { sfx('splash', at); for (let i = 0; i < 10; i++) { const a = rand(TAU), r = rand(h.r); puff(V(h.x + Math.sin(a) * r, 0.25, h.z + Math.cos(a) * r), rand(0.3, 0.7), pick(['#ff9a3a', '#ffc86a', '#d86a2a']), 0.7, V(0, 1.2, 0)); } return; }
  if (h.sp === 'knife') { const e = V(h.x - Math.sin(h.yaw) * h.len, 1.1, h.z - Math.cos(h.yaw) * h.len); tracer(at.clone().setY(1.1), e, '#dfe8ff'); if (Math.random() < 0.5) sfx('whiz', e); burst(e, 4, 3, ['#dfe8ff', '#c4cede'], 0.06, 0.5); return; }
  sfx('boom', at, 0.4); const c = ['#ff4a3a', '#3aa8ff', '#ff7ad8', '#7be03a', '#ffd02e']; burst(at.clone().setY(1), 22, 9, [h.c, pick(c), '#fff3cf'], 0.1, 1); flashAt(at.clone().setY(1.4), 50); puff(at, 1.4, '#e8dcff', 0.9, V(0, 1.4, 0));
}
