// ===== The rest of the bag: sticky bombs, knives, mines, fire, flashes, gas and noise =====
let dynNo = 0;
const PLACED = ['clay', 'mine'], DYN_LIFE = { sticky: 2.4, tknife: 5, clay: 240, c4: 900, mine: 240, fire: 4, flash: 1.3, stun: 1.3, gas: 1.1, decoy: 7, rocket: 3 }, fires = [], gases = [];
Object.assign(throwGeo, {
  sticky: () => { const b = new Build(1); b.t(TX.metal).ball(0, 0, 0, 0.1, '#4a5578').t(TX.flat); for (let i = 0; i < 6; i++) b.ball(Math.cos(i) * 0.09, Math.sin(i * 2) * 0.05, Math.sin(i) * 0.09, 0.03, '#ff8ad8', { det: 0 }); b.box(0, 0.11, 0, 0.04, 0.03, 0.04, '#ff4a3d'); return b.geo(); },
  tknife: () => { const b = new Build(1); b.t(TX.metal).wedge(0, 0, -0.14, 0.02, 0.24, 0.02, 0.2, 0.05, '#eef3ff').t(TX.leather).box(0, 0, 0.06, 0.024, 0.04, 0.16, '#2b2f45').t(TX.flat).ball(0, 0, 0.15, 0.022, '#ff4a3d'); return b.geo(); },
  clay: () => { const b = new Build(1); b.t(TX.metal).box(0, 0.1, 0, 0.36, 0.2, 0.08, '#6f8a3e').box(0, 0.1, -0.045, 0.3, 0.12, 0.012, '#5a7032'); for (const x of [-0.12, 0.12]) b.box(x, -0.06, 0, 0.02, 0.16, 0.02, '#3a4060', { rz: x }); b.t(TX.flat).box(0, 0.22, 0, 0.05, 0.03, 0.03, '#ff4a3d'); return b.geo(); },
  mine: () => { const b = new Build(1); b.t(TX.metal).cyl(0, -0.08, 0, 0.17, 0.2, 0.08, '#6f8a3e', { seg: 11 }).cyl(0, -0.03, 0, 0.07, 0.08, 0.04, '#3a4060', { seg: 9 }); return b.geo(); },
  c4: () => { const b = new Build(1); b.t(TX.cloth).box(0, 0, 0, 0.28, 0.09, 0.18, '#f0e6c8').t(TX.stripe).box(0, 0, 0, 0.05, 0.1, 0.19, '#ffd35c').t(TX.flat).box(0.07, 0.06, 0, 0.08, 0.04, 0.09, '#2b2f45').box(0.07, 0.085, 0.02, 0.02, 0.014, 0.02, '#ff4a3d'); return b.geo(); },
  fire: () => { const b = new Build(1); b.t(TX.flat).cyl(0, 0, 0, 0.07, 0.08, 0.2, '#6fb04a', { seg: 8 }).cyl(0, 0.14, 0, 0.025, 0.05, 0.1, '#6fb04a', { seg: 7 }).t(TX.cloth).box(0, 0.22, 0, 0.05, 0.08, 0.03, '#fff3cf'); return b.geo(); },
  flash: () => { const b = new Build(1); b.t(TX.metal).cyl(0, 0, 0, 0.055, 0.055, 0.2, '#59658c', { seg: 8 }).cyl(0, 0.11, 0, 0.06, 0.06, 0.03, '#2b2f45', { seg: 8 }).t(TX.flat); for (let i = 0; i < 4; i++) b.cyl(0, -0.06 + i * 0.035, 0, 0.057, 0.057, 0.014, '#fff', { seg: 8 }); return b.geo(); },
  stun: () => { const b = new Build(1); b.t(TX.metal).cyl(0, 0, 0, 0.06, 0.06, 0.17, '#2fa3d8', { seg: 6 }).cyl(0, 0.1, 0, 0.04, 0.06, 0.04, '#2b2f45', { seg: 6 }); return b.geo(); },
  gas: () => { const b = new Build(1); b.t(TX.metal).cyl(0, 0, 0, 0.065, 0.065, 0.22, '#c8d83a', { seg: 9 }).cyl(0, 0.13, 0, 0.03, 0.05, 0.05, '#2b2f45', { seg: 7 }); return b.geo(); },
  decoy: () => { const b = new Build(1); b.t(TX.flat); for (let i = 0; i < 6; i++) b.cyl((i % 3) * 0.05 - 0.05, 0, ((i / 3) | 0) * 0.06 - 0.03, 0.022, 0.022, 0.15, i % 2 ? '#ff4a3d' : '#ffb03a', { seg: 6 }); return b.geo(); },
  stim: () => { const b = new Build(1); b.t(TX.flat).cyl(0, 0, 0, 0.035, 0.035, 0.2, '#7be03a', { seg: 8 }).cyl(0, -0.14, 0, 0.006, 0.006, 0.08, '#eef3ff', { seg: 5 }).cyl(0, 0.13, 0, 0.045, 0.045, 0.03, '#fff', { seg: 8 }); return b.geo(); },
  sensor: () => { const b = new Build(1); b.t(TX.metal).box(0, 0, 0, 0.2, 0.26, 0.05, '#4a5578').t(TX.flat).box(0, 0.03, 0.028, 0.16, 0.15, 0.006, '#7be03a').cyl(0.07, 0.18, 0, 0.008, 0.008, 0.1, '#2b2f45', { seg: 5 }); return b.geo(); },
  rocket: () => { const b = new Build(1); b.t(TX.metal).cyl(0, 0, 0, 0.05, 0.05, 0.3, '#6f9a4a', { rx: Math.PI / 2, seg: 8 }).cyl(0, 0, -0.24, 0.005, 0.08, 0.2, '#6f9a4a', { rx: -Math.PI / 2, seg: 8 }); for (let i = 0; i < 4; i++) b.box(Math.cos(i * 1.57) * 0.07, Math.sin(i * 1.57) * 0.07, 0.14, 0.08, 0.014, 0.1, '#3a4060', { rz: i * 1.57 }); return b.geo(); },
});
const dynGone = (d) => { scene.remove(d.m); const i = dyns.indexOf(d); if (i >= 0) dyns.splice(i, 1); };
const foeOf = (by, e) => (e.k === 'g' ? !e.ko && e.state !== 'held' : e.k === 'p' && !!game.vs && e.id !== by && !e.down && !e.out && (() => { const s = players.get(by); return !s || isFoe(s, e); })());
const nearBody = (e, p, r) => Math.hypot(e.pos.x - p.x, e.pos.z - p.z) < r && p.y > e.pos.y - 0.1 && p.y < e.pos.y + 1.8;
// one step of a new kind of throwable. true: it was dealt with here
function kindStep(d, dt, p, v0, gr, wall) {
  const k = d.k, H0 = isHost();
  if (k === 'rocket') { d.v.copy(v0); d.v.y -= 1.2 * dt; d.m.lookAt(_a.copy(p).sub(v0)); if (Math.random() < 0.9) puff(p.clone().addScaledVector(v0, -0.02), 0.34, '#e8dcff', 0.8, V(0, 0.3, 0)); let hit = wall || gr; if (!hit) for (const e of [...guards, ...players.values()]) if (e.id !== d.by && !e.ko && !e.down && !e.out && nearBody(e, p, 0.6)) hit = true; if (hit || d.t <= 0) { dynGone(d); if (H0) hostBoom(p.clone(), d.by, 'rocket'); } return true; }
  if (k === 'tknife') {
    if (d.st) return d.t > 0; d.v.y += 7 * dt; d.m.lookAt(_a.copy(p).sub(d.v)); d.m.rotateX(-performance.now() / 30);
    for (const e of [...guards, ...players.values()]) { if (e.id === d.by && e.k === 'p') continue; if (e.ko || e.down || e.out || e.hid >= 0 || !nearBody(e, p, 0.5)) continue; if (e.k === 'p' && !game.vs) continue; if (e.k === 'p' && !foeOf(d.by, e)) continue; if (H0) knifeHit(d, e, v0); knifeDrop(d, p); dynGone(d); return true; }
    if (wall || gr || d.t <= 0) { sfx('clip', p); knifeDrop(d, p); dynGone(d); } return true;
  }
  if (k === 'sticky' && !d.st) { let on = null; for (const e of [...guards, ...players.values()]) if (!(e.k === 'p' && e.id === d.by) && !e.ko && !e.out && nearBody(e, p, 0.5)) on = e; if (on || wall || gr) { d.st = 1; d.v.set(0, 0, 0); d.on = on; if (on) d.off = p.clone().sub(on.pos); sfx('clip', p); word(p, 'STUCK', '#ff8ad8'); if (on?.k === 'g' && H0) say(on, pick(['Get it off!', 'What is THAT?', 'Oh no no no'])); } }
  if (d.on) { p.copy(d.on.pos).add(d.off); d.v.set(0, 0, 0); }
  if (k === 'fire' && (wall || gr)) { dynGone(d); fireAt(p.clone().setY(Math.max(0.05, p.y - 0.1)), d.by); return true; }
  if (k === 'c4' && (wall || gr) && !d.st) { d.st = 1; d.v.set(0, 0, 0); sfx('clip', p); }
  if (PLACED.includes(k)) {
    d.st = 1; d.v.set(0, 0, 0); d.age = (d.age || 0) + dt; if (k === 'clay') d.m.rotation.set(0, d.y || 0, 0); else d.m.rotation.set(0, 0, 0); if (H0 && d.age > 1.3) for (const e of [...guards, ...players.values()]) { if (!foeOf(d.by, e) || Math.abs(e.pos.y - p.y) > 1.6) continue; const x = e.pos.x - p.x, z = e.pos.z - p.z, l = Math.hypot(x, z); if (k === 'mine' ? l < 1.5 : l < 3.4 && (l < 0.8 || (-Math.sin(d.y) * x - Math.cos(d.y) * z) / l > 0.45)) { dynFire(d); return true; } }
    if (k === 'clay' && Math.random() < dt * 2) bit(p.clone().setY(p.y + 0.2), V(0, 0.3, 0), 0.04, '#ff4a3d', 0.3); return d.t > 0;
  }
  if (k === 'decoy' && gr) { d.v.x *= 0.5; d.v.z *= 0.5; if ((d.tick -= dt) < 0) { d.tick = rand(0.09, 0.34); sfx('flak', p, 0.5); puff(p, 0.3, '#ffd02e', 0.2, V(0, 1, 0), true); if (H0 && (d.nz = (d.nz || 0) - 1) < 0) { d.nz = 4; noise(p, 30, 'gun', players.get(d.by)); } } }
  if (d.st) { d.v.set(0, 0, 0); if (k === 'c4') { if (((d.t * 1.2) | 0) !== d.bp) { d.bp = (d.t * 1.2) | 0; bit(p.clone().setY(p.y + 0.15), V(0, 0.4, 0), 0.05, '#ff4a3d', 0.3); } } else if (((d.t * 6) | 0) !== d.bp) { d.bp = (d.t * 6) | 0; sfx('tick', p); } if (d.t > 0) return true; }
  if (d.t <= 0) {
    if (k === 'flash') { dynGone(d); flashBang(p.clone(), d.by); return true; } if (k === 'stun') { dynGone(d); stunBang(p.clone(), d.by); return true; } if (k === 'gas') { dynGone(d); gases.push({ p: p.clone().setY(1), r: 0.3, t: 0, by: d.by }); sfx('hiss', p); hissAt(p); return true; }
  }
  return false;
}
function dynFire(d) { const p = d.m.position.clone(); cast({ t: 'dynx', n: d.n }); hostBoom(p, d.by, d.k); }
const c4All = (p) => { for (const d of dyns.filter((q) => q.k === 'c4' && q.by === p.id)) dynFire(d); };
function knifeHit(d, e, v) { const by = players.get(d.by), dir = v.clone().setY(0).normalize(); if (e.k === 'g') { const quiet = e.state !== 'combat' && e.state !== 'siren'; if (by) by.stats.knife = (by.stats.knife || 0) + 1; if (quiet && e.type !== 'heavy') koGuard(e, by, dir.multiplyScalar(4).setY(3), 'bonk'); else hurtGuard(e, 150, by, false, dir); noise(e.pos, 2, 'odd', by); } else vsHurt(e, 160, by, 'shot', by?.pos, dir); cast({ t: 'fx', n: 'bonk', p: arr(e.pos) }); }
// your own knives can be picked up again
function knifeDrop(d, p) { if (d.by !== me?.id || me.load.leth !== 'tknife') return; const m = new THREE.Mesh(cached('thtknife', throwGeo.tknife), MAT.prop); m.position.copy(p); scene.add(m); const g = glow('#9fe0ff', 1.1, 0.5); m.add(g); drops.push({ m, k: 'tkn', v: V(0, 1.5, 0), t: 0, id: ++dropId }); }
function takeKnife() { if (L.lk === 'tknife') { if (L.leth >= LETHAL.tknife.c) return false; L.leth++; } else { if ((L.bag.tknife || 0) >= LETHAL.tknife.c) return false; L.bag.tknife = (L.bag.tknife || 0) + 1; } sfx('clip'); toastSmall('+1 knife'); return true; }
// ---- fire on the ground
function fireAt(p, by) { fires.push({ p, by, t: 7.5, r: 2.7, n: 0 }); sfx('boom', p, 0.35); sfx('hiss', p); burst(p, 14, 5, ['#ffd02e', '#ff8a1c', '#ff4a3d'], 0.16, 0.9); if (isHost()) noise(p, 16, 'odd', players.get(by)); }
function areaStep(dt) {
  classStep(dt);
  if (isHost() && !game.vs) burnStep(dt);
  for (let i = fires.length - 1; i >= 0; i--) {
    const f = fires[i]; f.t -= dt; const r = f.r * clamp(f.t / 1.5); for (let n = 0; n < 2; n++) if (Math.random() < dt * 26) { const a = rand(TAU), q = Math.sqrt(Math.random()) * r; puff(V(f.p.x + Math.cos(a) * q, f.p.y + 0.2, f.p.z + Math.sin(a) * q), rand(0.3, 0.8), pick(['#ffd02e', '#ff8a1c', '#ff4a3d']), 0.5, V(0, rand(1, 2.4), 0), true); }
    if (isHost() && (f.n -= dt) < 0) { f.n = 0.25; const src = players.get(f.by); for (const e of [...guards, ...players.values()]) { if (e.ko || e.down || e.out || e.hid >= 0 || Math.hypot(e.pos.x - f.p.x, e.pos.z - f.p.z) > r || Math.abs(e.pos.y - f.p.y) > 1.5) continue; if (e.k === 'g') { if (!busy(e)) goCombat(e, null, f.p, 'FIRE! I AM ON FIRE!'); hurtGuard(e, 16, src, false, V(rand(-1, 1), 0, rand(-1, 1))); } else if (game.vs) { if (e === src || isFoe(src || e, e)) vsHurt(e, 11, src, 'boom', f.p); } else hurtPlayer(e, 5, f.p, true); } } if (f.t <= 0) fires.splice(i, 1);
  }
  for (let i = gases.length - 1; i >= 0; i--) {
    const s = gases[i]; s.t += dt; s.r = s.t < 10 ? damp(s.r, 4.4, 2, dt) : damp(s.r, 0, 1.5, dt); if (Math.random() < dt * 15) { const a = rand(TAU), k = Math.sqrt(Math.random()) * s.r; puff(V(s.p.x + Math.cos(a) * k, rand(0.3, 2), s.p.z + Math.sin(a) * k), rand(1, 1.9), pick(['#d8e85a', '#b8c83a', '#eef5a0']), 1.9, V(rand(-0.3, 0.3), 0.2, rand(-0.3, 0.3))); }
    if (me && !me.down && !me.out && Math.hypot(me.pos.x - s.p.x, me.pos.z - s.p.z) < s.r) L.stunT = Math.max(L.stunT || 0, 0.9 * maskK()); if (isHost()) for (const e of [...guards, ...players.values()]) if (foeOf(s.by, e) && Math.hypot(e.pos.x - s.p.x, e.pos.z - s.p.z) < s.r) dazed(e, 1.4, 'gas'); if (s.t > 13) gases.splice(i, 1);
  }
}
// ---- dazed: cannot see, aim or shout for a while
function dazed(e, t, why) {
  if (e.k === 'g') { if (e.ko || e.state === 'held') return; if (!(e.dazeT > 0)) { say(e, pick(why === 'gas' ? ['*cough*', 'My eyes!', '*hack* who *cough*'] : ['I CAN\'T SEE!', 'AAH! Bright!', 'Who turned on the sun?'])); } e.dazeT = Math.max(e.dazeT || 0, t * (e.type === 'heavy' ? 0.5 : 1)); } else if (e.bot) e.dazeT = Math.max(e.dazeT || 0, t);
}
const maskK = () => (hasSkill(me, 'mask') ? 0.5 : 1);
function flashBang(p, by) {
  sfx('boom', p, 0.6); flashAt(p, 220); puff(p, 2.4, '#ffffff', 0.25, V(), true); if (isHost()) { noise(p, 26, 'gun', players.get(by)); for (const e of [...guards, ...players.values()]) if (foeOf(by, e) && e.pos.distanceTo(p) < 13 && canSee(p, e.char.pts[H])) dazed(e, 5, 'flash'); }
  if (me && !me.down && !me.out) { const d = camera.position.distanceTo(p); if (d < 15 && canSee(p, camera.position.clone())) { const look = _b.subVectors(p, camera.position).normalize().dot(fwd()), k = clamp(1.25 - d / 16) * (look > 0.2 ? 1 : 0.35); L.flT = Math.max(L.flT || 0, 3.2 * k * armorOf(me, 'flash', 1) * maskK()); L.flM = L.flT; } }
}
function stunBang(p, by) {
  sfx('boom', p, 0.5); puff(p, 2, '#9fe0ff', 0.3, V(), true); burst(p, 16, 7, ['#9fe0ff', '#fff'], 0.1, 0.7); if (isHost()) { noise(p, 18, 'gun', players.get(by)); for (const e of [...guards, ...players.values()]) if (foeOf(by, e) && e.pos.distanceTo(p) < 7.5) dazed(e, 6.5, 'stun'); } if (me && !me.down && !me.out && me.pos.distanceTo(p) < 7) L.stunT = Math.max(L.stunT || 0, 3.4 * maskK());
}
// stagger on the spot. true while it lasts
function dazeStep(e, dt) { if (!(e.dazeT > 0)) return false; e.dazeT -= dt; e.pitch = Math.sin(game.T * 5 + e.id.length) * 0.3; e.yaw += Math.sin(game.T * 3.1 + (e.slot || e.id || 0)) * dt * 2.2; e.act = 'flail'; e.fireT = Math.max(e.fireT || 0, 0.7); if (Math.random() < dt * 5) { const a = game.T * 6; bit(V(e.pos.x + Math.cos(a) * 0.3, e.pos.y + 1.8, e.pos.z + Math.sin(a) * 0.3), V(0, 0.4, 0), 0.07, '#ffe05a', 0.5); } if (e.dazeT <= 0) e.act = ''; return true; }
