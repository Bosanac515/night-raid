// ===== Side jobs: something to find in every quarter of every map. Never needed to win, always worth the walk =====
const SIDE = {
  safe: { n: 'Crack the safe', tag: 'SAFE', $: 600, xp: 250, done: 'SAFE CRACKER', s: 'Crack the safe' },
  intel: { n: 'Hidden intel', tag: 'INTEL', $: 200, xp: 150, done: 'READING MATERIAL', s: 'Take the envelope' },
  sab: { n: 'Sabotage', tag: 'SABOTAGE', $: 350, xp: 200, done: 'OOPS', s: 'Sabotage it' },
  ammo: { n: 'Supply crates', tag: 'SUPPLIES', $: 400, xp: 200, done: 'FIREWORKS', s: 'Rig the crates' },
  mark: { n: 'Knock out the quartermaster', tag: 'QUARTERMASTER', $: 450, xp: 220, done: 'OUT OF OFFICE' },
  car: { n: 'Drive a vehicle to the way out', tag: 'DELIVERY', $: 800, xp: 300, done: 'GRAND THEFT RAID' },
};
const addSide = (M, k, x, z, o) => (M.sides ||= []).push({ k, x, z, y: 0, ...o });
// one or two for each kind of quarter, measured from its middle. The third number lifts it onto a roof or ledge
const SIDE_AT = { village: [['intel', 5.2, 5.2], ['mark', 0.4, 1.6]], depot: [['ammo', 5.6, 3.6], ['safe', -7.6, -5.2]], fort: [['safe', -4.6, 2.6], ['intel', 7.9, 4.6, 2.9]], hill: [['intel', -2.6, -3.1, 3.45]], trench: [['ammo', 6, -0.9]], rail: [['safe', 9.4, 5.6], ['sab', -10.6, 2.4]], hangar: [['sab', 2.2, -3], ['intel', 6.6, -5.9, 2.9]], block: [['safe', -6.4, -4.2, 3.3], ['intel', 7.4, -0.6]], warehouse: [['ammo', 5.6, -2], ['intel', -6, -5.4, 2.7]], check: [['mark', -1.6, -1.2]], farm: [['intel', -6.8, -5.2, 2.1], ['safe', 6.8, -4.9]], radio: [['sab', -4.4, -2.2]], pier: [['ammo', 4.2, -2.9], ['safe', -5.4, -5.6]], deckship: [['safe', 4.2, 1.6], ['intel', -4.8, -0.4]] };
function districtSides(M, k, x, z) { for (const [s, a, b, y] of SIDE_AT[k] || []) { if (s === 'mark') { const i = (M.sides ||= []).length; M.sides.push({ k: 'mark', x: x + a, z: z + b, y: 0 }); M.guards.push({ k: 'patrol', type: 'officer', side: i, added: 1, pts: [[x + a, z + b, 'watch', 5], [x + a + 1.4, z + b + 1.2, 'smoke', 4]] }); } else addSide(M, s, x + a, z + b, { y: y || 0 }); } }
let sides = [], sideG = null;
const sideSrc = () => (game.vs ? [] : arena ? arena.M.sides || [] : campSides);
function sideMesh(d, i) {
  const g = new THREE.Group(), b = new Build(40 + i), gl = new Build(41 + i); g.position.set(d.x, d.y, d.z);
  if (d.k === 'safe') { b.t(TX.metal).box(0, 0.5, 0, 0.9, 1, 0.8, '#4a5578').box(0, 0.5, 0.42, 0.76, 0.84, 0.05, '#6a78a0').cyl(0.05, 0.55, 0.47, 0.13, 0.13, 0.06, '#ffd35c', { rx: Math.PI / 2, seg: 12 }).box(-0.24, 0.55, 0.47, 0.05, 0.26, 0.06, '#c4cede'); gl.box(0.05, 0.64, 0.51, 0.025, 0.07, 0.02, '#ff4a3d', { jit: 0 }); }
  else if (d.k === 'intel') { b.t(TX.wood).box(0, 0.16, 0, 0.5, 0.32, 0.38, '#a8703a').t(TX.flat).box(0.02, 0.35, 0, 0.36, 0.03, 0.26, '#e8d0a0', { ry: 0.3 }).box(0.02, 0.37, 0, 0.1, 0.02, 0.1, '#d8203a', { ry: 0.3 }); }
  else if (d.k === 'sab') { b.t(TX.metal).box(0, 0.6, 0, 1.1, 1.2, 0.7, '#5ab0a0').box(0, 1.28, 0, 1.2, 0.14, 0.8, '#3a3a58').t(TX.flat).box(-0.2, 0.8, 0.36, 0.5, 0.36, 0.03, '#20243f').cyl(0.34, 0.85, 0.37, 0.1, 0.1, 0.05, '#ffe05a', { rx: Math.PI / 2, seg: 9 }); gl.box(-0.2, 0.86, 0.38, 0.4, 0.05, 0.02, '#7be03a', { jit: 0 }); }
  else if (d.k === 'ammo') { b.t(TX.crate).box(-0.4, 0.35, 0, 0.9, 0.7, 0.8, '#6f8a3e').box(0.45, 0.3, 0.1, 0.7, 0.6, 0.7, '#7d9a4a').box(-0.2, 0.95, 0, 0.8, 0.5, 0.6, '#5f7a36').t(TX.stripe).box(-0.4, 0.35, 0.41, 0.7, 0.16, 0.02, '#ffc21a'); }
  if (b.p.length) { const m = b.mesh(MAT.prop); g.add(m); } if (gl.p.length) g.add(gl.mesh(MAT.glow, false)); if (d.k !== 'mark' && d.k !== 'car') { const s = glow('#ffd35c', 1.3, 0.45); s.position.y = 0.7; g.add(s); g.userData.glow = s; } return g;
}
function sideReset() {
  if (sideG) { scene.remove(sideG); sideG = null; } for (const s of sides) if (s.sol) { const i = solids.indexOf(s.sol); if (i >= 0) solids.splice(i, 1); } sides = []; if (game.vs || game.esc) return; sideG = new THREE.Group(); scene.add(sideG);
  sideSrc().forEach((d, i) => { const s = { ...d, i, K: SIDE[d.k] }; s.g = sideMesh(d, i); sideG.add(s.g); if (['safe', 'sab', 'ammo'].includes(d.k)) { s.sol = { x0: d.x - 0.5, x1: d.x + 0.5, y0: d.y, y1: d.y + 1, z0: d.z - 0.42, z1: d.z + 0.42, nav: false, see: false, shot: true }; solids.push(s.sol); } sides.push(s); });
  if (cars.length > 2) { const c = cars.findIndex((q, n) => n > 0 && q.k === 'truck'), n = c > 0 ? c : cars.length - 1; sides.push({ k: 'car', i: sides.length, K: SIDE.car, c: n, x: cars[n].x, y: 0, z: cars[n].z }); }
}
const sideDone = (i) => !!game.fl['s' + i], sidesDone = () => sides.filter((s) => sideDone(s.i)).length;
function sidePos(s) { if (s.k === 'mark') { const g = guards.find((q) => q.plan.side === s.i); return g && !g.ko ? g.pos : null; } if (s.k === 'car') return cars[s.c]; return s; }
// only the ones you have come near show up, so there is something to look for
function sideTasks(add) { lootTasks(add); cashTasks(add); for (const s of sides) { const p = sidePos(s), q = sideDone(s.i); if (!p) continue; const d = me ? Math.hypot(p.x - me.pos.x, p.z - me.pos.z) : 99; if (d < (s.k === 'car' ? 24 : 32)) s.seen = 1; if (!s.seen && !q) continue; const go = s.k === 'car' && me?.car && me.car[0] === s.c, e = game.op ? game.op.exit : curOut(); add('s' + s.i, s.K.n, q, !q && d < 46 ? [[go ? e.x : p.x, (p.y || 0) + (s.k === 'mark' ? 2.5 : 2), go ? e.z : p.z]] : [], s.K.tag, 1); } }
function sideFind(at) { for (const s of sides) { if (sideDone(s.i) || s.k === 'mark' || s.k === 'car' || Math.abs(s.y - me.pos.y) > 1.2) continue; if (at({ x: s.x, z: s.z, y: s.y }, 2, 0.1)) return { a: 'side', i: s.i, T: 1.2, s: `F · ${s.K.s}`, pose: s.k === 'ammo' ? 'plant' : 'work' }; } return null; }
function sideWin(i, p) { const s = sides[i]; if (!s || sideDone(i)) return; setFlag('s' + i); if (p) { award(p, s.K.done, s.K.xp); feed(who(p), ` · ${s.K.n}`); } cast({ t: 'pay', n: Math.round(s.K.$ * 7 * payEra() / 100) * 100, k: sidesDone() === sides.length ? 1 : 0 }); }
function sideUse(p, i) { const s = sides[i]; if (!s || sideDone(i) || Math.hypot(s.x - p.pos.x, s.z - p.pos.z) > 3.4) return; if (s.k === 'ammo') { if (s.fuse > 0) return; s.fuse = 4; s.by = p.id; cast({ t: 'planted', p: [r2(s.x), 0.9 + s.y, r2(s.z)], y: 0, s: 4 }); return; } sideWin(i, p); if (s.k === 'sab') noise(V(s.x, 0, s.z), 9, 'odd', p); }
function sideHost(dt) { for (const s of sides) { if (s.fuse > 0 && (s.fuse -= dt) <= 0) { hostBoom(V(s.x, s.y + 0.7, s.z), s.by, 'dynamite'); sideWin(s.i, players.get(s.by)); } if (s.k === 'car' && !sideDone(s.i)) { const c = cars[s.c], p = c && players.get(c.seats[0]), e = game.op ? game.op.exit : curOut(); if (p && Math.hypot(c.x - e.x, c.z - e.z) < 11) sideWin(s.i, p); } } }
const sideBlast = (p, src) => { for (const s of sides) if (s.k === 'ammo' && !sideDone(s.i) && !(s.fuse > 0) && Math.hypot(s.x - p.x, s.z - p.z) < 4) { s.by = src?.id; sideWin(s.i, src); } };
function sideFlag(m) { const i = +m.k.slice(1), s = sides[i]; if (!s?.g) return; if (s.g.userData.glow) s.g.userData.glow.visible = false; if (s.k === 'intel' || s.k === 'ammo') { s.g.visible = false; if (s.sol) s.sol.dead = true; } else if (s.k === 'safe' || s.k === 'sab') { burst(V(s.x, s.y + 1, s.z), 16, 4, s.k === 'safe' ? ['#ffe05a', '#7be03a', '#fff'] : ['#ffd02e', '#8fe8ff', '#fff'], 0.1, 1); sfx(s.k === 'safe' ? 'cash' : 'zap', V(s.x, 1, s.z)); } }
// money goes to everyone on the squad. All of them in one run: a golden case each
function sidePay(m) { gain(m.n); (prof.side ||= {})[game.opId] = Math.max(prof.side[game.opId] || 0, sidesDone()); if (m.k) { prof.cases.gold++; banner('EVERY SIDE JOB DONE', 'A golden case for everyone', LIME); } saveProf(); toastSmall(`+${money(m.n)}`); sfx('cash'); }
