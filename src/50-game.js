// ===== Game state. One player's browser (the host) runs guards, prisoners, squadmates and rules. =====
const game = { on: false, phase: 'menu', T: 0, alert: 0, heat: 0, siren: false, tow: [0, 0, 0, 0], huts: [0, 0, 0, 0], saved: 0, diff: 1, power: 1, cut: 0, marks: new Map(), hot: false, fl: {}, plan: cleanPlan(prof.plan), esc: null, flyN: 1, flyT: 0 };
const D = () => DIFF[game.diff] || DIFF[1];
const players = new Map(), guards = [], pows = [], dyns = [], birds = [], drops = [], clues = [], plants = [];
let me = null;
let rangeOn = false;   // on the gun range you are your own host, whatever the lobby is doing
const isHost = () => rangeOn || net.role !== 'client';
const newStats = () => ({ ko: 0, bonk: 0, pan: 0, ff: 0, air: 0, rev: 0, downs: 0, huts: 0, saved: 0, drag: 0, noise: 0, shots: 0, boom: 0, xp: 0, hid: 0, hats: 0, sync: 0, multi: 0, disHut: 0, hurt: 0, bird: 0, tag: 0, boss: 0, block: 0, alt: 0, flare: 0 });
const mineToRun = (e) => e === me || (isHost() && (e.bot || e.k !== 'p'));   // who simulates this body
const GSTATE = ['nap', 'routine', 'notice', 'investigate', 'search', 'combat', 'siren', 'held', 'ko'], GTYPE = ['grunt', 'vet', 'officer', 'heavy', 'sniper'], NSTATE = ['locked', 'follow', 'stay', 'board', 'aboard'];
const GACT = ['', 'smoke', 'scratch', 'stretch', 'watch', 'chat', 'warm', 'lean', 'sit', 'sleep', 'poke', 'crank', 'held', 'wake', 'work', 'peek', 'lookup', 'salute', 'vent'], PACT = ['', 'slap', 'work', 'drag', 'climb', 'throw', 'plate', 'choke', 'crank', 'ride', 'fall', 'chute', 'lie', 'carry', 'cut', 'dance', 'salute', 'point', 'clap', 'vault', 'flex', 'watch', 'stretch', 'scratch', 'wave', 'pick', 'plant', 'brace', 'rope'], WPS = ['pri', 'sec', 'mel'];
const GUN = { grunt: { w: 'garand' }, vet: { w: 'thompson' }, officer: { w: 'colt' }, heavy: { w: 'bar' }, sniper: { w: 'springfield', p: { sight: 'scope' } } };
const gunOf = (p) => (p.wp === 'mel' ? { w: p.load.mel } : p.load[p.wp]);
const statOf = (p) => { const g = gunOf(p); if (p._sg !== g || p._sk !== p.sk) { p._sg = g; p._sk = p.sk; const W = gunStats(g); if (W.rec && hasSkill(p, 'steady')) W.rec = [W.rec[0] * 0.8, W.rec[1] * 0.8]; if (W.rel && hasSkill(p, 'fingers')) { W.rel *= 0.75; W.relE *= 0.75; } for (const k of ['rel', 'relE', 'mob']) if (W[k]) W[k] = armorOf(p, k === 'relE' ? 'rel' : k, W[k]); if (W.rec) { const q = armorOf(p, 'rec', 1); W.rec = [W.rec[0] * q, W.rec[1] * q]; } p._st = W; } return p._st; };
const plateMax = (p) => armorOf(p, 'pl', hasSkill(p, 'plate3') ? 150 : 100);
const humans = () => [...players.values()].filter((p) => !p.bot);

function baseEnt(k, id, char) { return { k, id, char, pos: V(), vel: V(), yaw: 0, pitch: 0, tpos: V(), tyaw: 0, rag: false, ragT: 0, speed: 0, last: V(), crouch: false, air: false, hp: 100, pl: 0, drag: null, act: '', headYaw: 0 }; }
function addPlayer(r) {
  const load = game.vs && !rangeOn ? plainLoad(cleanLoad(r.load)) : cleanLoad(r.load), look = cleanLook(r.look), c = new Char({ look, outfit: 'p' + r.slot, color: COLORS[r.slot], skin: SKINS[r.slot], face: r.slot, weapon: load.pri });
  const p = Object.assign(baseEnt('p', r.id, c), { name: r.name, slot: r.slot, color: COLORS[r.slot], look, load, wp: 'pri', sk: r.sk | 0, bot: !!r.bot, role: r.role, lean: r.lean, pid: r.pid, down: false, downT: 0, talk: 0, regen: 0, aboard: false, stats: newStats(), lit: false, stepD: 0, flowT: 0, flow: null, dis: 0, sus: 0, hid: -1, seen: 0, lastShot: 99 });
  p.pl = r.plates === 0 ? 0 : plateMax(p) >= 150 ? 150 : 100; c.thud = (q, v) => { if (v > 0.12) sfx('thud', q); }; const I = inOf(game.plan.in), sx = Math.cos(I.yaw), sz = -Math.sin(I.yaw);
  { const c = game.vs || I.kind === 'bunk' ? [I.x + (r.slot - 1.5) * 1.6 * sx, I.z + (r.slot - 1.5) * 1.6 * sz] : startSpot(r.slot); p.pos.set(c[0], 0, c[1]); } p.yaw = p.tyaw = I.yaw; p.tpos.copy(p.pos); p.last.copy(p.pos); players.set(r.id, p); if (r.id === net.id) me = p; if (!game.vs && I.dis) { p.dis = I.dis; c.setOutfit(I.dis === 2 ? 'officer' : 'grunt'); if (I.dis === 2) game.key = true; } p.sh = 0; p.start = curOp && I.kind === 'walk' ? p.pos.clone() : null; return p;
}
function removePlayer(id) { const p = players.get(id); if (!p) return; p.char.dispose(); players.delete(id); }
function addGuard(plan) {
  const i = guards.length, type = plan.type || 'grunt', c = new Char({ outfit: type, skin: SKINS[i % 5], face: type === 'officer' ? 8 : [4, 5, 6, 7, 9, 14][i % 6], weapon: GUN[type] });
  const g = Object.assign(baseEnt('g', i, c), { plan, type, state: plan.k === 'nap' ? 'nap' : plan.k === 'raid' ? 'combat' : 'routine', aware: 0, ko: false, target: null, seeing: null, lastSeen: V(), seenT: 99, stateT: 0, fireT: rand(0.6, 1.4), wp: 0, wait: 0, senseT: Math.random() * 0.12, home: V(), baseYaw: plan.yaw || 0, mood: 0, burst: 0, cov: null, covT: 0, peekT: 0, sideT: 0, note: 0 });
  g.hpM = g.hp = Math.round({ grunt: 150, vet: 165, officer: 150, heavy: 950, sniper: 120 }[type] * D().hp * (plan.cmd ? 1.5 : 1)); g.pl = ({ grunt: 0, vet: 100, officer: 50, heavy: 300, sniper: 0 })[type] + D().plates * 50; g.plM = g.pl; c.plate.visible = g.pl > 0 && type !== 'heavy'; if (type === 'heavy') { g.bn = game.bossN = (game.bossN || 0) + 1; g.name = BOSSES[(g.bn - 1) % BOSSES.length]; } if (plan.cmd) { g.name = 'THE COMMANDANT'; c.face = 8; }
  if (plan.k === 'tower') g.home.set(TOWERS[plan.t].x, 6, TOWERS[plan.t].z); else if (plan.pts) g.home.set(plan.pts[0][0], 0, plan.pts[0][1]); else if (plan.k === 'buddy') { g.of = guards.findIndex((q) => q.plan.id === plan.of); g.home.copy(guards[g.of].home).add(V(1.2, 0, 0.6)); } else g.home.set(plan.x, 0, plan.z);
  g.pos.copy(g.home); g.tpos.copy(g.pos); g.last.copy(g.pos); g.yaw = g.tyaw = g.baseYaw; c.thud = (q, v) => { if (v > 0.12) sfx('thud', q); }; guards.push(g); return g;
}
function addPow(i) {
  const hi = i > 11 ? CELL : (i / 4) | 0, h = HUTS[hi], c = new Char({ outfit: i > 11 ? 'vip' : 'pow', skin: SKINS[(i * 2) % 5], face: 10 + (i % 6), hat: i > 11 ? undefined : i % 3 === 0 ? 'rice' : 'none' });
  const n = Object.assign(baseEnt('n', i, c), { hut: hi, vip: i > 11, state: 'locked', leader: null, board: 0, from: V() }); n.pos.set(h.x - 1.6 + (i % 2) * 2.4, 0, h.z - 1.4 + ((i >> 1) % 2) * 2.6); n.tpos.copy(n.pos); n.last.copy(n.pos); n.yaw = rand(TAU); n.char.t += i; pows.push(n); return n;
}
const ent = (k, i) => (k === 'p' ? players.get(i) : k === 'g' ? guards[i] : k === 'b' ? birds[i] : pows[i]);
const BIRDS = [[-4, -13], [3, -4], [14, 4], [-9, 12], [24, 18], [8, 27.5]];
function addBird(i) { const m = new THREE.Mesh(birdGeo(), MAT.prop); m.castShadow = true; m.scale.setScalar(1.05); scene.add(m); birds.push({ k: 'b', id: i, m, pos: V(BIRDS[i][0], 0, BIRDS[i][1]), home: V(BIRDS[i][0], 0, BIRDS[i][1]), vel: V(), yaw: rand(TAU), t: rand(3), go: null, panic: 0, spin: 0, ph: 0, fly: null }); }

function clearMission(to = 'camp') {
  game.op = curOp = null; setWorld(to);
  for (const l of [guards, pows]) { for (const e of l) e.char.dispose(); l.length = 0; } for (const p of players.values()) p.char.dispose(); players.clear(); me = null; for (const d of dyns) scene.remove(d.m); dyns.length = 0; plantClear(); for (const b of birds) scene.remove(b.m); birds.length = 0; for (const d of drops) scene.remove(d.m); drops.length = 0; smokes.length = 0; fires.length = 0; gases.length = 0; clues.length = 0; game.marks.clear(); game.vs = null; game.slowT = 0; if (snackM) snackM.visible = false;
  for (const f of fences) { f.alive = true; f.solid.dead = false; f.mesh.visible = true; } for (const d of doors) { d.open = false; d.solid.dead = false; d.mesh.visible = true; d.mesh.position.copy(d.home); d.mesh.rotation.set(0, 0, 0); d.v = null; } for (const s of sirens) { s.cut = false; s.l.material.opacity = 0; } for (const b of boxes) { b.body = null; b.n = 0; b.open = 0; }
  resetBase(); game.run = (game.run || 0) + 1; barracksRubble.visible = false; barracksRubble.userData.solid.dead = true; truck.position.copy(TRUCK); truck.rotation.x = 0; truck.userData.solid.dead = false; setPower(true);
  Object.assign(game, { on: true, phase: 'brief', T: 0, alert: 0, heat: 0, siren: false, sirenT: 0, quiet: 0, tow: [0, 0, 0, 0], huts: [0, 0, 0, 0], saved: 0, fl: {}, leaveBy: null, flyN: game.plan.tool === 'radio' ? 2 : 1, flyT: 0, intro: null, loud: 0, sirDone: 0, failS: null, bossN: 0, slowT: 0, waveT: 0, wave: 0, bar: 0, leaveT: 0, zoneT: 0, failT: 0, power: 1, cut: 0, spotted: 0, found: 0, shots: 0, key: false, hot: false, search: null, briefT: 0, everSiren: false, contactT: 99, sirT: 0, clueT: 0, noiseT: 0 }); dangerT = -9; buildNav();
}
function startMission(m) {
  if (m.v?.mode !== 'range' && rangeOn) { rangeOn = false; if (rangeG) { scene.remove(rangeG); rangeG = null; } } $('rangeP').hidden = m.v?.mode !== 'range'; if (m.v?.mode !== 'range') document.body.classList.remove('rng'); if (m.v) return startVersus(m); game.vs = null; game.diff = clamp(m.d | 0, 0, 3); const op = OPS.find((o) => o.id === m.o && !o.camp); game.plan = cleanPlan(m.n); if (op) { game.plan.esc = null; game.plan.tool = 'none'; } game.prep = op ? m.x || null : null; game.esc = game.plan.esc; game.opId = op ? op.id : 'cabanatuan'; clearMission(op ? 'op:' + op.id : 'camp'); plane.userData.drop = 1;
  if (op) opBegin(op.id); for (const r of m.r) addPlayer(op ? { ...r, load: eraLoad(r.load, op.era) } : r); if (op) opPeople(); else { spawnGuards(); for (let i = 0; i < 13; i++) addPow(i); for (let i = 0; i < BIRDS.length; i++) addBird(i); } localReset(); hudReset();
}

// ===== Messages =====
const arr = (v) => [r2(v.x), r2(v.y), r2(v.z)], vec = (a) => V(+a[0] || 0, +a[1] || 0, +a[2] || 0);
function toHost(m) { if (isHost()) hostHandle(net.id, m); else netSend(m); }
function cast(m, except) { if (except !== net.id) onEvent(m); netCast(m, except); }   // host to everyone
function tell(id, m) { if (id === net.id) onEvent(m); else netTell(id, m); }
const feed = (...parts) => cast({ t: 'feed', p: parts }), who = (p) => [p.name, p.color], say = (e, s, big) => cast({ t: 'say', k: e.k, i: e.id, s, big: big ? 1 : 0 });
function award(p, text, xp) { if (!p) return; p.stats.xp += xp; if (!p.bot) tell(p.id, { t: 'pop', s: text, xp }); }
const heat = (n) => { game.heat = clamp(game.heat + n, 0, 5); };

function hostHandle(id, m) {
  const p = players.get(id); if (!p) return;
  switch (m.t) {
    case 'me': { const f = m.f; if (id !== net.id) { p.radio = !!(f & 2048); if (p.out || (game.vs && p.down)) break; pushSnap(p, m.p[0], m.p[1], m.p[2], m.p[3]); p.pitch = m.p[4]; p.crouch = !!(f & 1); p.sprint = !!(f & 2); p.air = !!(f & 4); p.ads = !!(f & 8); p.climb = !!(f & 64); p.slide = !!(f & 256); p.dive = !!(f & 512); p.shUp = !!(f & 1024) && p.sh > 0; p.talk = m.v; p.act = PACT[m.a] || ''; p.rel = m.r || 0; setWp(p, WPS[m.w] || 'pri'); if (!(f & 16) && p.rag && p.ragT > 0.5 && !p.down) { p.rag = false; p.char.stopRag(); } } break; }
    case 'shot': { const W = statOf(p); p.stats.shots++; game.shots++; p.lastShot = 0; p.sus = 3; if (W.noise >= 14) game.loud = 1; cast({ t: 'shot', k: 'p', i: id, a: m.a, b: m.b, w: gunOf(p).w, q: W.noise < 14 ? 1 : 0 }, id); noise(p.pos, W.noise, W.noise < 14 ? 'pop' : 'gun', p); break; }
    case 'hit': { const g = guards[m.i], W = statOf(p); if (!g || g.ko || !W.dmg) break; const dd = g.pos.distanceTo(p.pos), fall = lerp(1, 0.5, clamp((dd - W.range) / W.range)), n = clamp(m.n | 0 || 1, 1, W.pellets || 1); if (game.marks.has(g.id)) syncFire(p, g); hurtGuard(g, W.dmg * n * fall * (m.h ? W.head : 1), p, !!m.h, vec(m.d)); if (W.fx) fxHit(g, p, W); break; }
    case 'poke': { if (game.vs) break; const o = players.get(m.i); if (o && !o.down) { p.stats.ff++; cast({ t: 'knock', k: 'p', i: m.i, v: [m.d[0] * 4, 2.6, m.d[2] * 4] }); feed(who(p), ' shot ', who(o), ' in the butt'); } break; }
    case 'bonk': if (game.vs) { if (m.k === 'p') vsBonk(p, players.get(m.i), vec(m.d).setY(0).normalize(), m.b); break; } bonk(p, m.k, m.i, vec(m.d), m.b); break;
    case 'hitp': if (game.vs) vsHit(p, m); break;
    case 'load': if (game.vs) p.next = plainLoad(cleanLoad(m.l)); break;
    case 'take': takedown(p, guards[m.i]); break;
    case 'slide': noise(p.pos, 8, 'step', p); break;
    case 'trip': trip(p, m.k, m.i, vec(m.d)); break;
    case 'dyn': if (game.vs && (game.vs.pre > 0 || p.down || p.out)) break; p.sus = 3; cast({ t: 'dyn', i: id, p: m.p, v: m.v, k: LETHAL[m.k] || ['nade', 'rocket'].includes(m.k) ? m.k : 'dynamite', n: ++dynNo, y: +m.y || 0 }); if (!['tknife', 'clay', 'mine', 'c4'].includes(m.k)) noise(p.pos, 6, 'odd', p); break;
    case 'tact': cast({ t: 'tact', i: id, p: m.p, v: m.v, k: TACT[m.k] ? m.k : 'can', n: ++dynNo }); break;
    case 'flop': cast({ t: 'knock', k: 'p', i: id, v: m.v, self: 1 }, id); p.sus = 1; noise(p.pos, 5, 'odd', p); break;
    case 'shoutq': noise(p.pos, 11, 'music', p); break;
    case 'plup': if (game.vs) p.pl = Math.min(100, p.pl + 50); break;
    case 'shout': say(p, String(m.s).slice(0, 40), 1); noise(p.pos, 26, 'voice', p); p.stats.noise++; break;
    case 'mark': toggleMark(p, m.i); break; case 'sync': syncFire(p); break; case 'order': giveOrder(p, m); break; case 'act': act(p, m); break;
  }
}
function setWp(p, w) { if (p.wp === w) return; p.wp = w; }
function act(p, m) {
  const i = m.i | 0;
  missionAct(p, m); if (m.a === 'flare') { p.stats.flare++; award(p, 'STUCK THE LANDING', 100); } if (m.a === 'emote') cast({ t: 'emote', i: p.id, e: PACT.includes(m.e) ? m.e : '' }, p.id);
  if (m.a === 'door' && !game.huts[i]) openHut(i, p, false, game.key || hasSkill(p, 'lock') || game.plan.tool === 'keys' || !!m.q);
  if (m.a === 'pickfail' && !game.vs && game.phase === 'play') noise(p.pos, hasSkill(p, 'lock') ? 3 : 7, 'odd', p);
  if (m.a === 'revive') { const o = players.get(m.i); if (o?.down) revive(o, p); }
  if (m.a === 'drag') { p.drag = m.k ? { k: m.k, i: m.i } : null; if (m.k) p.sus = 2; }
  if (m.a === 'horn' && game.phase === 'play' && game.saved > 0 && exitOpen(mainOut())) leave(mainOut().id);
  if (m.a === 'plate') { if (p !== me) p.pl = Math.min(plateMax(p), p.pl + 50); }
  if (m.a === 'cut' && sirens[i] && !sirens[i].cut) { cast({ t: 'cut', i }); game.cut++; if (game.siren) cast({ t: 'siren', on: 0 }); award(p, 'SIREN CUT', 150); feed(who(p), ' cut a siren'); p.sus = 2; if (!hasSkill(p, 'lock')) noise(p.pos, 5, 'odd', p); }
  if (m.a === 'gen' && game.power) { cast({ t: 'power', on: 0 }); award(p, 'LIGHTS OUT', 200); feed(who(p), ' turned off the lights'); noise({ x: GEN.x, z: GEN.z }, 26, 'power', p); clues.push({ k: 'power', x: GEN.x, z: GEN.z + 1, seen: false }); }
  if (m.a === 'uniform') { const g = guards[i]; if (g?.ko && !g.bare) { g.bare = true; p.dis = g.type === 'officer' ? 2 : 1; if (g.type === 'officer') game.key = true; cast({ t: 'dress', i: p.id, g: i, d: p.dis }); award(p, g.type === 'officer' ? 'PROMOTED' : 'NEW THREADS', 50); } }
  if (m.a === 'stash') { const b = boxes[i], g = p.drag?.k === 'g' && guards[p.drag.i]; if (b && g && (b.n || 0) < 2) { b.n = (b.n || 0) + 1; p.drag = null; g.boxed = i; cast({ t: 'stash', g: g.id, i }); p.stats.hid++; award(p, 'TUCKED IN', 60); } }
  if (m.a === 'hide') { if (i >= 0 && boxes[i] && ![...players.values()].some((q) => q.hid === i)) { p.hid = i; p.drag = null; cast({ t: 'hide', i: p.id, b: i }); for (const g of guards) if (!g.ko && g.target === p.id && g.seenT < 0.8) g.checkBox = i; } else if (i < 0 && p.hid >= 0) { p.hid = -1; cast({ t: 'hide', i: p.id, b: -1 }); } }
}
function openHut(i, p, blast, quiet) {
  game.huts[i] = 1; cast({ t: 'door', i, x: blast ? 1 : 0 }); if (i === CELL && p) say(pows[12], pick(['Captain Biscuit, at your service. Late, but at your service', 'Is there a snack in this rescue?'])); if (p) { p.stats.huts++; if (p.dis) p.stats.disHut++; if (!blast) p.sus = 2; award(p, blast ? 'KNOCK KNOCK' : 'HUT OPENED', 200); feed(who(p), blast ? ' blew the door off a hut' : ' opened a hut'); if (!blast && !quiet) noise(doors[i], 7, 'odd', p); }
  clues.push({ k: 'door', x: doors[i].x + 1, z: doors[i].z, seen: false }); const lead = p && !p.bot ? p : [...players.values()].find((q) => !q.bot && !q.down) || p; for (const n of pows) if (n.hut === i && n.state === 'locked') { n.state = 'follow'; n.leader = lead?.id; }
  if (p && i !== CELL) say(pows[i * 4], pick(['Finally!', 'Is that a frying pan?', 'You guys are the rescue?', 'Took you long enough', 'I was winning at cards']));
}
function revive(o, by) { o.down = false; o.hp = by && hasSkill(by, 'medic') ? 100 : 60; o.downT = 0; if (by?.role === 'medic') o.pl = Math.max(o.pl, 50); cast({ t: 'up', i: o.id }); if (by) { by.stats.rev++; award(by, 'SLAPPED AWAKE', 100); feed(who(by), ' slapped ', who(o), ' awake'); } }

// ===== Things that happen on every screen =====
function onEvent(m) {
  if (game.vs) vsEvent(m); else missionEvent(m);
  switch (m.t) {
    case 'shot': { const e = ent(m.k, m.i), a = vec(m.a), b = vec(m.b); if (!m.q) flashAt(a, 40); tracer(a, b, m.k === 'g' ? '#ff9a7a' : '#ffe2a0'); sfx('shot', a, { w: m.w, q: m.q }); burst(b, 5, 3, ['#e0a552', '#fff3cf'], 0.07, 0.5); if (e) { e.char.swing = 0; e.char.gp.z += 0.1; e.char.shotT = 0.6; if (!m.q) e.ping = 1.4; } if (m.k === 'g' && me && !me.down && camera.position.distanceTo(b) < 4 && m.to !== me.id) { sfx('whiz', b); L.supp = Math.min(1, L.supp + 0.25); } break; }
    case 'knock': {
      const e = ent(m.k, m.i); if (!e) break; const v = vec(m.v); if (m.k === 'b') { e.fly = { from: e.pos.clone() }; e.vel.copy(v); e.pos.y += 0.3; e.panic = 6; sfx('squawk', e.pos); word(e.pos, 'BAWK!', '#ffc21a'); break; }
      if (m.dn) { e.down = true; e.dis = 0; e.sh = 0; e.emote = ''; if (e === me && !game.vs) L.shUp = false; e.char.setOutfit('p' + e.slot); } if (m.ko) { e.ko = true; e.char.sleep = 2; e.char.plate.visible = false; if (m.k === 'g') { if (e.plan.k === 'tower') game.tow[e.plan.t] = 1; game.marks.delete(e.id); if (m.l) drop(e.pos, m.l); } }
      if (m.hat) e.char.popHat(v.clone().normalize()); e.hid = -1; if (e === me) myRag(v); else { e.rag = true; e.ragT = 0; e.char.startRag(v, m.soft ? 1 : clamp(v.length() * 1.2, 3, 14)); }
      if (m.n) { sfx(m.n, e.char.pts[H]); word(e.char.pts[H], m.n === 'clang' ? pick(['BONK!', 'CLANG!', 'DONK!']) : m.n === 'bonk' ? pick(['THWACK!', 'WHAP!']) : m.n === 'slap' ? 'SMACK!' : 'POW!', m.k === 'p' ? '#ff7ad8' : '#ffd02e'); burst(e.char.pts[H], 10, 5, ['#ffd02e', '#fff', '#18c3f2'], 0.08, 0.6); }
      if (!m.soft && (m.k !== 'g' || Math.random() < 0.6)) sfx('yelp', e.char.pts[H], m.k === 'p' ? 0.9 + e.slot * 0.17 : rand(0.6, 0.9)); break;
    }
    case 'held': { const g = guards[m.i]; if (!g) break; g.held = m.b; if (m.b) sfx('huh', g.pos); break; }
    case 'plate': { const e = ent(m.k, m.i); if (!e) break; sfx(m.b ? 'crack' : 'plate', e.char.pts[SL]); burst(e.char.pts[PV].clone().setY(e.pos.y + 0.8), m.b ? 12 : 4, 5, ['#cfe0ff', '#8fb0ff'], m.b ? 0.13 : 0.07, 0.8); e.hitT = 5; if (m.b && m.z) { e.char.plate.visible = false; word(e.char.pts[H], 'PLATE BROKE!', '#7fd4ff'); } if (m.f) e.char.flinch(vec(m.f)); break; }
    case 'emote': { const e = players.get(m.i); if (e && e !== me) { e.emote = m.e; } break; }
    case 'flin': { const e = ent(m.k, m.i); if (e) { e.hitT = 5; e.char.flinch(vec(m.f)); if (m.hat) { e.char.popHat(vec(m.f).normalize()); word(e.char.pts[H], 'TING!', '#7fd4ff'); } } break; }
    case 'up': { const p = players.get(m.i); if (!p) break; p.down = false; p.hp = 60; p.rag = false; p.char.sleep = 0; p.char.stopRag(); sfx('slap', p.pos); word(p.char.pts[H], 'SLAP!', LIME); if (p === me) meUp(); break; }
    case 'wake': { const g = guards[m.i]; if (!g) break; g.ko = false; g.rag = false; g.char.sleep = 0; g.char.stopRag(); g.char.act = 'wake'; g.char.actT = 0; break; }
    case 'respawn': { const p = players.get(m.i); if (!p) break; p.down = false; p.rag = false; p.hp = 100; p.pos.copy(vec(m.p)); p.tpos.copy(p.pos); p.char.stopRag(); p.char.blend = 0; if (p === me) { meUp(); me.pos.copy(vec(m.p)); toast('Fresh pair of boots. Get back in there.'); } break; }
    case 'dress': { const p = players.get(m.i), g = guards[m.g]; if (g) { g.bare = true; g.char.setOutfit('undies'); g.char.hatM.visible = false; } if (p) { p.dis = m.d; p.char.setOutfit(m.d === 2 ? 'officer' : m.d ? 'grunt' : 'p' + p.slot); puff(p.pos.clone().setY(p.pos.y + 0.7), 1, '#fff3cf', 0.5, V(0, 1, 0)); sfx('page', p.pos); if (p === me) toast(m.d === 2 ? 'Officer uniform on. You also found the hut keys.' : m.d ? 'Uniform on. Walk calmly. Officers may still see through it.' : m.v ? 'Back in your own clothes' : 'Your cover is blown!'); } if (m.d === 2) game.key = true; break; }
    case 'stash': { const g = guards[m.g]; if (g) { g.boxed = m.i; boxes[m.i].open = 1; sfx('wood', g.pos); word(V(boxes[m.i].x, 1.5, boxes[m.i].z), 'SHHH', '#c9b6ff'); } break; }
    case 'hide': { const p = players.get(m.i); if (!p) break; const b = boxes[m.b < 0 ? p.hid : m.b]; p.hid = m.b; if (b) { b.open = 1; sfx('wood', V(b.x, 1, b.z)); } break; }
    case 'cut': sirens[m.i].cut = true; sfx('cut', V(sirens[m.i].x, 1.2, sirens[m.i].z)); burst(V(sirens[m.i].x, 1.2, sirens[m.i].z), 14, 4, ['#ffd02e', '#fff'], 0.06, 0.5); if (!isHost()) game.cut++; break;
    case 'power': game.power = m.on; setPower(!!m.on); sfx(m.on ? 'mech' : 'down', V(GEN.x, 1, GEN.z), 'bolt'); if (!m.on) toast('Power is out. Searchlights and lamps are dead.'); break;
    case 'siren': game.siren = !!m.on; if (m.on) { game.sirenT = 0; banner('SIREN!', 'Reinforcements are coming. Cut it or get out.', RED); sfx('siren'); } else toast('The siren stopped.'); break;
    case 'spot': if (!game.spotted) { game.spotted = 1; } sfx('spotted'); L.spotT = 1; break;
    case 'mark': if (m.on) { game.marks.set(m.i, { t: m.x ? 1e9 : 30, n: m.n, by: m.by }); sfx('mark'); } else game.marks.delete(m.i); break;
    case 'syncd': sfx('sync'); break;
    case 'dyn': case 'tact': spawnThrow(vec(m.p), vec(m.v), m.i, m.k, m.n, m.y); break; case 'dynx': { const d = dyns.find((q) => q.n === m.n); if (d) dynGone(d); break; }
    case 'boom': boom(vec(m.p), m.s || 1); break; case 'planted': plantAdd(m); break;
    case 'fence': { const f = fences[m.i]; if (!f) break; f.alive = false; f.solid.dead = true; f.mesh.visible = false; mapV++; if (m.q) sfx('cut', V(f.x, 1, f.z)); for (let i = 0; i < (m.q ? 4 : 12); i++) bit(V(f.x + rand(-1.6, 1.6), rand(0.3, 2), f.z + rand(-1.6, 1.6)), V(rand(-7, 7), rand(3, 9), rand(-7, 7)), rand(0.14, 0.4), pick([WOOD, WOOD2]), 2.4); buildNav(); break; }
    case 'door': { const d = doors[m.i]; if (!d) break; game.huts[m.i] = 1; mapV++; d.open = true; d.solid.dead = true; d.v = m.x ? V(rand(6, 9), 7, rand(-3, 3)) : V(3.2, 2.4, 0); d.w = V(rand(-4, 4), rand(-3, 3), rand(3, 6)); sfx('wood', d.home); burst(V(d.x, 1.2, d.z), 14, 4, [WOOD, WOOD2], 0.12, 1); buildNav(); break; }
    case 'barracks': barracksRubble.visible = true; barracksRubble.userData.solid.dead = false; game.bar = 1; buildNav(); break;
    case 'say': { const e = ent(m.k, m.i); if (e) { e.bubble = m.s; e.bubT = clamp(m.s.length * 0.07, 1.6, 4); e.char.talk = 1.2; sfx(m.big ? 'shout' : m.k === 'g' ? 'huh' : 'chat', e.char.pts[H], m.k === 'p' ? 0.85 + e.slot * 0.2 : 0.8); } break; }
    case 'swing': { const e = players.get(m.i); if (e) { e.char.swing = 1; sfx('swing', e.pos); } break; }
    case 'vpre': if (game.vs) { game.vs.pre = m.s; game.vs.gun = m.w; if (m.w) banner(WEAPONS[m.w].name.toUpperCase(), 'Next round', GOLD); } break;
    case 'fx': if (m.n === 'hot') { for (let i = 0; i < 5; i++) puff(vec(m.p).add(V(rand(-0.3, 0.3), rand(0.4, 1.5), rand(-0.3, 0.3))), rand(0.2, 0.45), pick(['#ffd02e', '#ff8a1c', '#ff4a3d']), 0.5, V(0, 1.6, 0), true); break; } sfx(m.n, m.p && vec(m.p), m.a); break; case 'word': word(vec(m.p), m.s, m.c || '#ffd02e'); break;
    case 'feed': feedLine(m.p); break; case 'pop': xpPop(m.s, m.xp); break; case 'toast': toast(m.s); break; case 'hurt': myHurt(m); break; case 'hitm': hitmark(m.k); break;
    case 'go': game.phase = 'play'; game.T = 0; introStart(); hudGo(); break;
    case 'leave': game.phase = 'leave'; game.leaveT = 0; game.leaveBy = m.e || mainOut().id; truck.userData.solid.dead = boat.userData.solid.dead = true; plane.visible = plane.visible || game.leaveBy === 'plane'; document.body.classList.remove('vout'); { const o = curOut(); sfx(o.id === 'plane' || game.op?.def.out.veh === 'heli' ? 'plane' : o.foot ? 'whistle' : 'horn', o.foot ? null : V(o.x, 1, o.z)); banner(o.foot ? 'RUN FOR IT' : 'EVERYBODY HOLD ON', { truck: 'Driver has never driven before', boat: 'Captain Biscuit is steering. Sorry', plane: 'Please return your seats to the upright position', trail: 'Do not look back. Do not trip', gap: 'Mind the rubble' }[o.id] || 'Nobody look down', LIME); } if (me) { me.aboard = true; meUp(true); } for (const p of players.values()) { p.act = ''; p.emote = ''; if (p.goneBy && p.goneBy !== game.leaveBy) continue; p.out = false; p.aboard = true; p.rag = false; p.down = false; p.hid = -1; p.char.stopRag(); } break;
    case 'end': endMission(m); break;
    case 'start': net.phase = 'game'; startMission(m); showScreen('game'); if (!m.v) { document.body.classList.remove('vs', 'vout'); briefStart(); } else $('brief').hidden = true; break;
    case 'join': if (game.vs) vsJoin(m.r); else addPlayer(game.op ? { ...m.r, load: eraLoad(m.r.load, game.op.def.era) } : m.r); feedLine([[m.r.name, COLORS[m.r.slot]], ' dropped in']); break;
    case 'part': { const p = players.get(m.i); if (p) { feedLine([who(p), ' left']); removePlayer(m.i); if (game.vs && isHost()) vsLeft(m.i); } break; }
  }
}

// ===== Things you throw =====
const throwGeo = {
  dynamite: () => { const b = new Build(1); b.t(TX.flat); for (const [x, y] of [[-0.05, 0], [0.05, 0], [0, 0.085]]) b.cyl(x, y, 0, 0.05, 0.05, 0.3, '#ff4a3d', { rx: Math.PI / 2, seg: 7 }); b.box(0, 0.03, 0, 0.2, 0.17, 0.05, INK).cyl(0, 0.12, -0.2, 0.01, 0.01, 0.14, '#fff3cf', { rx: 1 }); return b.geo(); },
  pine: () => { const b = new Build(1); b.t(TX.crate).ball(0, 0, 0, 0.1, '#4fae3a', { sy: 1.25 }).t(TX.metal).cyl(0, 0.13, 0, 0.03, 0.04, 0.07, '#ffb81c').box(0.05, 0.1, 0, 0.02, 0.13, 0.04, '#ffb81c', { rz: 0.4 }); return b.geo(); },
  charge: () => { const b = new Build(1); b.t(TX.cloth).box(0, 0, 0, 0.26, 0.09, 0.2, '#c9b98a').t(TX.flat).box(0, 0.05, 0, 0.12, 0.05, 0.1, INK).box(0.02, 0.08, 0, 0.04, 0.03, 0.04, '#ff4a3d'); return b.geo(); },
  nade: () => { const b = new Build(1); b.t(TX.flat).cyl(0, 0, 0.03, 0.05, 0.05, 0.08, BRASS, { rx: Math.PI / 2, seg: 8 }).ball(0, 0, -0.02, 0.05, '#ffb81c', { sz: 1.3 }); return b.geo(); },
  can: () => { const b = new Build(1); b.t(TX.metal).cyl(0, 0, 0, 0.075, 0.075, 0.17, '#cfe0ff', { seg: 8 }).t(TX.flat).cyl(0, 0, 0, 0.078, 0.078, 0.09, '#ff4a3d', { seg: 8 }); return b.geo(); },
  smoke: () => { const b = new Build(1); b.t(TX.metal).cyl(0, 0, 0, 0.07, 0.07, 0.2, '#8f7be0', { seg: 7 }).cyl(0, 0.12, 0, 0.03, 0.05, 0.05, '#fff3cf', { seg: 6 }); return b.geo(); },
  music: () => { const b = new Build(1); b.t(TX.crate).box(0, 0, 0, 0.24, 0.16, 0.18, '#ff7ad8').t(TX.metal).cyl(0, 0.12, 0, 0.11, 0.02, 0.1, '#ffb81c', { seg: 8 }).box(0.15, 0, 0, 0.08, 0.02, 0.02, '#ffb81c'); return b.geo(); },
};
function spawnThrow(p, v, by, k, n, y) { const m = new THREE.Mesh(cached('th' + k, throwGeo[k] || throwGeo.can), MAT.prop); m.castShadow = true; m.position.copy(p); scene.add(m); let s = null; if (['charge', 'dynamite', 'pine', 'nade', 'fire'].includes(k)) { s = glow('#ffd02e', 0.6, 1); s.position.set(0, 0.16, k === 'pine' ? 0 : -0.26); m.add(s); sfx('fuse', p); } if (['dynamite', 'pine', 'charge', 'sticky', 'fire'].includes(k) === false && LETHAL[k]) sfx('swing', p); dyns.push({ m, v, by, k, n, y: y || 0, t: DYN_LIFE[k] || { dynamite: 2.1, pine: 1.5, charge: 2.2, nade: 4, can: 7, smoke: 1.1, music: 15 }[k] || 3, s, hits: 0, tick: 0 }); const q = players.get(by); if (q && q !== me) q.char.startAct('throw'); }
function dynStep(dt) {
  for (let i = dyns.length - 1; i >= 0; i--) {
    const d = dyns[i]; if (!d) continue; d.t -= dt; d.v.y -= 13 * dt; const p = d.m.position, v0 = d.v.clone(); p.y -= 0.12; const gr = moveBody(p, d.v, dt, 0.12, 0.24, 0); p.y += 0.12;
    const wall = (v0.x && !d.v.x) || (v0.z && !d.v.z); if (DYN_LIFE[d.k] && kindStep(d, dt, p, v0, gr, wall)) continue; if (d.k === 'nade') { d.m.lookAt(_a.copy(p).add(v0)); if (Math.random() < 0.7) puff(p, 0.2, '#fff3cf', 0.4); let hit = wall || gr; if (!hit) for (const e of [...guards, ...players.values()]) if (e.id !== d.by && !e.ko && !e.down && !e.out && Math.hypot(e.pos.x - p.x, e.pos.z - p.z) < 0.55 && Math.abs(e.pos.y + 0.8 - p.y) < 0.9) hit = true; if (hit || d.t <= 0) { scene.remove(d.m); dyns.splice(i, 1); if (isHost()) hostBoom(p.clone(), d.by, 'nade'); } continue; } if (d.k === 'charge' && (wall || gr) && !d.st) { d.st = 1; d.v.set(0, 0, 0); sfx('clip', p); word(p, 'STUCK', '#ffd35c'); } if (d.st) { d.v.set(0, 0, 0); p.y = Math.max(p.y, 0.12); if (d.t > 0) { if (((d.t * 6) | 0) !== d.bp) { d.bp = (d.t * 6) | 0; sfx('tick', p); } continue; } } if (v0.x && !d.v.x) d.v.x = -v0.x * 0.4; if (v0.z && !d.v.z) d.v.z = -v0.z * 0.4; if (gr) { d.v.y = Math.abs(v0.y) > 2 ? -v0.y * 0.35 : 0; d.v.x *= 0.72; d.v.z *= 0.72; } else d.m.rotation.x += dt * 9;
    if ((gr && v0.y < -2) || wall) { d.hits++; if (d.k === 'can' && d.hits < 4) { sfx('can', p); if (d.hits === 1) { word(p, 'CLINK', '#cfe0ff'); if (isHost()) noise(p, 15, 'can', players.get(d.by)); } } }
    if (d.s) { d.s.scale.setScalar(rand(0.3, 0.8)); if (Math.random() < 0.4) bit(p, V(rand(-1, 1), 2, rand(-1, 1)), 0.06, '#ffd02e', 0.4); }
    if (d.k === 'music' && (d.tick -= dt) < 0) { d.tick = 1.6; sfx('tune', p); word(p, pick(['♪', '♫']), '#ff7ad8'); if (isHost()) noise(p, 14, 'music', players.get(d.by)); }
    if (d.t <= 0) { scene.remove(d.m); dyns.splice(i, 1); if (d.k === 'smoke') { smokes.push({ p: p.clone().setY(1.2), r: 0.2, t: 0 }); sfx('hiss', p); hissAt(p); } else if (LETHAL[d.k] && isHost()) hostBoom(p.clone(), d.by, d.k); }
  }
  areaStep(dt); for (let i = smokes.length - 1; i >= 0; i--) { const s = smokes[i]; s.t += dt; s.r = s.t < 11 ? damp(s.r, 4.2, 2.4, dt) : damp(s.r, 0, 1.4, dt); if (Math.random() < dt * 16) { const a = rand(TAU), k = Math.sqrt(Math.random()) * s.r; puff(V(s.p.x + Math.cos(a) * k, rand(0.3, 2.4), s.p.z + Math.sin(a) * k), rand(1.2, 2.1), pick(['#c9b6ff', '#a890f5', '#e8dcff']), 2.1, V(rand(-0.3, 0.3), 0.25, rand(-0.3, 0.3))); } if (s.t > 14) smokes.splice(i, 1); }
}
const hissAt = (p) => { if (AC?.state === 'running') hiss(panner(p), 2.2, 0.4, 3000, 1600, 'bandpass'); };
function blastV(c, p, power) { const d = V().subVectors(p, c), l = Math.max(0.6, d.length()); d.y = 0; d.normalize(); const k = power * clamp(1.15 - l / 7.5, 0.25, 1); return d.multiplyScalar(k * 0.75).setY(k * 0.95); }
function hostBoom(p, by, k) {
  if (game.vs) { const s = players.get(by), b = ['pine', 'nade', 'sticky'].includes(k) ? 0.72 : k === 'clay' ? 0.85 : k === 'rocket' ? 1.1 : 1; cast({ t: 'boom', p: arr(p), s: b }); vsBoom(p, s, b); return; }
  const src = players.get(by), big = k === 'pine' || k === 'nade' ? 0.72 : k === 'sticky' || k === 'clay' ? 0.8 : k === 'rocket' ? 1.2 : k === 'c4' ? 1.25 : k === 'charge' ? 0.55 : hasSkill(src, 'bang') ? 1.25 : 1, R = 7 * big; cast({ t: 'boom', p: arr(p), s: big }); if (src) src.stats.boom++; game.shots++; game.loud = 1; heat(0.5); noise(p, k === 'charge' ? 30 : 75, 'gun', src); let n = 0; blastMap(p, src, big);
  if (k !== 'pine') { fences.forEach((f, i) => { if (f.alive && Math.hypot(f.x - p.x, f.z - p.z) < Math.max(2.6, 4.2 * big)) { cast({ t: 'fence', i }); fenceGone(i); if (src) award(src, 'LANDSCAPING', 25); } }); doors.forEach((d, i) => { if (!d.open && Math.hypot(d.x - p.x, d.z - p.z) < 3.6) openHut(i, src, true); }); if (!game.op && !game.bar && Math.hypot(BARRACKS.door - p.x, BARRACKS.z1 - p.z) < 4) { cast({ t: 'barracks' }); award(src, 'BARRACKS BLOCKED', 300); feed(src ? who(src) : 'Someone', ' buried the barracks door'); } sirens.forEach((s, i) => { if (!s.cut && Math.hypot(s.x - p.x, s.z - p.z) < 3) act(src || [...players.values()][0], { a: 'cut', i }); }); if (game.power && Math.hypot(GEN.x - p.x, GEN.z - p.z) < 3.5) act(src || [...players.values()][0], { a: 'gen' }); }
  const c = p.clone().setY(Math.max(0, p.y - 0.4)); for (const g of guards) if (!g.ko && g.pos.distanceTo(p) < R) { const dm = lerp(k === 'charge' ? 220 : 380, 100, g.pos.distanceTo(p) / R); if (g.hp + g.pl <= dm) { koGuard(g, src, blastV(c, g.pos, 15), 'boom'); n++; } else hurtGuard(g, dm, src, false, blastV(c, g.pos, 4)); }
  if (src) src.stats.multi = Math.max(src.stats.multi, n);
  for (const q of players.values()) if (!q.down && !q.aboard && !q.out && q.pos.distanceTo(p) < R) { cast({ t: 'knock', k: 'p', i: q.id, v: arr(blastV(c, q.pos, 15)) }); if (q !== src && src) src.stats.ff++; if (src === q) feed(who(q), ' launched themselves'); else feed(src ? who(src) : 'Dynamite', ' launched ', who(q)); hurtPlayer(q, clamp(34 - q.pos.distanceTo(p) * 6, 0, 28), p, true); }
  for (const w of pows) if (w.state !== 'locked' && w.state !== 'aboard' && w.pos.distanceTo(p) < R - 1) cast({ t: 'knock', k: 'n', i: w.id, v: arr(blastV(c, w.pos, 12)) }); for (const b of birds) if (b.pos.distanceTo(p) < R) { cast({ t: 'knock', k: 'b', i: b.id, v: arr(blastV(c, b.pos, 17)) }); b.by = by; }
}
function boom(p, s) { fxBoom(p); for (const e of [...guards, ...players.values(), ...pows]) if (e.rag && e.char.pts[PV].distanceTo(p) < 7 * s) e.char.kick(blastV(p, e.char.pts[PV], 13)); }
// supplies that pop out of guards. Everyone gets their own copy, so nobody fights over them
const dropGeo = { ammo: () => { const b = new Build(1); b.t(TX.crate).box(0, 0, 0, 0.34, 0.22, 0.2, '#7be03a').t(TX.flat).box(0, 0.02, 0.105, 0.2, 0.06, 0.01, '#fff3cf'); return b.geo(); }, plate: () => { const b = new Build(1); b.t(TX.metal).wedge(0, 0, 0, 0.26, 0.06, 0.34, 0.06, 0.34, '#8fc4ff'); return b.geo(); }, shield: () => shieldGeo() };
const shieldGeo = () => cached('bdoor', () => { const b = new Build(2); b.t(TX.metal).wedge(0, 0, 0, 0.62, 0.07, 0.74, 0.07, 1.06, '#93a8e0').box(0, 0.5, -0.045, 0.7, 0.07, 0.03, '#59658c').box(0, -0.48, -0.045, 0.6, 0.07, 0.03, '#59658c').box(0, 0.02, -0.05, 0.42, 0.26, 0.04, '#2b2f45').t(TX.flat).box(0, 0.02, -0.074, 0.34, 0.17, 0.01, '#ff8a2c'); for (let i = 0; i < 4; i++) b.box(-0.12 + i * 0.08, 0.02, -0.082, 0.02, 0.2, 0.01, '#2b2f45'); b.t(TX.metal); for (const [x, y] of [[-0.28, 0.4], [0.28, 0.4], [-0.25, -0.4], [0.25, -0.4]]) b.ball(x, y, -0.05, 0.035, STEEL, { det: 0 }); b.t(TX.leather).box(0, 0.05, 0.09, 0.3, 0.07, 0.05, '#7a3b26'); return b.geo(); });
function drop(p, l) { for (const [bit2, k] of [[1, 'ammo'], [2, 'plate'], [4, 'shield']]) if (l & bit2) { const m = new THREE.Mesh(cached('dr' + k, dropGeo[k]), MAT.prop); m.position.set(p.x + rand(-0.6, 0.6), p.y + 0.7, p.z + rand(-0.6, 0.6)); scene.add(m); const g = glow(k === 'ammo' ? '#7be03a' : k === 'shield' ? '#ffb86a' : '#7fc4ff', k === 'shield' ? 1.8 : 1, 0.6); m.add(g); drops.push({ m, k, v: V(rand(-2, 2), 4, rand(-2, 2)), t: 0, id: ++dropId }); } }
let dropId = 0;
function dropStep(dt) {
  for (let i = drops.length - 1; i >= 0; i--) { const d = drops[i], p = d.m.position; d.t += dt; if (p.y > 0.35 || d.v.y > 0) { d.v.y -= 12 * dt; p.addScaledVector(d.v, dt); if (p.y < 0.35 && p.y > -1) { p.y = 0.35; d.v.set(0, 0, 0); } } d.m.rotation.y += dt * 2; const flo = p.y < 0.36, near = me && !me.down && !me.out && !me.rag && d.t > 0.35 ? Math.hypot(p.x - me.pos.x, p.z - me.pos.z) : 99; if (near < 2.6 && Math.abs(p.y - me.pos.y) < 2.4 && flo && d.k !== 'shield' && d.k !== 'tkn' && canTake(d.k)) { p.x = damp(p.x, me.pos.x, 7, dt); p.z = damp(p.z, me.pos.z, 7, dt); } if (d.k !== 'shield' && near < 1.5 && Math.abs(p.y - me.pos.y) < 2.4 && (d.k === 'tkn' ? takeKnife() : takeDrop(d.k))) { scene.remove(d.m); drops.splice(i, 1); } else if (d.t > (d.k === 'plate' || d.k === 'shield' ? 150 : 90)) { scene.remove(d.m); drops.splice(i, 1); } }
}

// ===== Damage and takedowns (host only) =====
const loot = (g, by) => { const k = hasSkill(by, 'scav') ? 1.7 : 1; if (g.type === 'heavy') return 7; return (Math.random() < 0.5 * k ? 1 : 0) | (Math.random() < (g.plM > 0 ? 0.8 : 0.35) * k ? 2 : 0); };
function hurtGuard(g, dmg, by, head, dir) {
  const f = arr(dir.clone().normalize().multiplyScalar(clamp(dmg / 40, 0.5, 2))), unaware = g.state !== 'combat' && g.state !== 'siren'; if (by?.bot && !by.synced) dmg *= 1;
  if (head && (g.type === 'vet' || g.type === 'heavy') && !g.noHat && dmg < 300) { g.noHat = true; dmg *= (g.type === 'heavy' ? 0.15 : 0.35) * (by && !by.bot ? statOf(by).ap || 1 : 1); cast({ t: 'flin', k: 'g', i: g.id, f, hat: 1 }); if (by) by.stats.hats++; }
  else if (head && unaware) dmg = Math.max(dmg, g.type === 'heavy' ? 190 : 999);   // surprise headshots put anyone but a heavy to sleep
  const ap = by && !by.bot && dmg < 300 ? statOf(by).ap || 1 : 1; if (g.pl > 0 && !head) { const b = Math.ceil(g.pl / 50); dmg *= ap; const a = Math.min(g.pl, dmg); g.pl -= a; dmg = (dmg - a) / ap; const n = Math.ceil(g.pl / 50); cast({ t: 'plate', k: 'g', i: g.id, b: n < b ? 1 : 0, z: g.pl <= 0 ? 1 : 0, f }); if (by && !by.bot) tell(by.id, { t: 'hitm', k: n < b ? 'break' : 'armor' }); } else { cast({ t: 'flin', k: 'g', i: g.id, f }); if (by && !by.bot) tell(by.id, { t: 'hitm', k: head ? 'head' : 'body' }); }
  bossHurt(g); g.hp -= dmg; if (g.hp <= 0) koGuard(g, by, dir.setY(0).normalize().multiplyScalar(head ? 5 : 6).setY(head ? 5 : 3), head ? 'head' : 'shot'); else { g.fireT = Math.max(g.fireT, 0.35); goCombat(g, by, by?.pos || g.pos, pick(['OW!', 'HEY!', 'I\'m hit!'])); }
}
function koGuard(g, by, v, how) {
  if (g.ko) return; const quiet = g.state !== 'combat' && g.state !== 'siren'; g.ko = true; g.state = 'ko'; g.koT = 0; g.how = how; g.held = null; onMissionKo(g, by, how); clues.push({ k: 'body', g, seen: false }); const hand = how === 'bonk' || how === 'held', l = loot(g, by);
  cast({ t: 'knock', k: 'g', i: g.id, v: arr(v), ko: 1, l, soft: how === 'held' ? 1 : 0, hat: how === 'head' || how === 'bonk' ? 1 : 0, n: how === 'bonk' ? (by?.load.mel === 'pan' && by.wp === 'mel' ? 'clang' : by?.load.mel === 'salami' && by.wp === 'mel' ? 'slap' : 'bonk') : how === 'head' ? 'bonk' : 0 }); if (g.plan.k === 'tower') cast({ t: 'toast', s: game.tow.every((q, i) => q || i === g.plan.t) ? 'All the towers are down' : 'Tower silenced' });
  if (!quiet) heat(0.12); if (!by) return; by.stats.ko++; if (how === 'head') by.stats.hats++; if (hand) { by.stats.bonk++; if (how === 'bonk' && by.load.mel === 'pan' && by.wp === 'mel') by.stats.pan++; if (hasSkill(by, 'swap')) for (const q of players.values()) if (!q.down) q.hp = Math.min(100, q.hp + 25); } if (hasSkill(by, 'rush')) by.regen = 0;
  award(by, how === 'held' ? 'SWEET DREAMS' : how === 'bonk' ? (quiet ? 'QUIET BONK' : 'BONK') : how === 'head' ? 'LIGHTS OUT' : how === 'boom' ? 'SENT TO ORBIT' : 'NIGHTY NIGHT', (hand && quiet ? 100 : 50) + (g.type === 'heavy' ? 350 : g.type === 'officer' ? 75 : g.type === 'vet' ? 40 : 0)); if (!by.bot) tell(by.id, { t: 'hitm', k: 'kill' });
  feed(who(by), how === 'held' ? ' tucked in ' : how === 'bonk' ? ' bonked ' : how === 'boom' ? ' launched ' : ' dropped ', [{ grunt: 'a guard', vet: 'a veteran', officer: 'an officer', heavy: 'a boiler suit', sniper: 'a sniper' }[g.type], RED]);
}
function takedown(p, g) { if (!g || g.ko || g.state === 'held' || p.down || p.rag || g.pos.distanceTo(p.pos) > 2.7) return; if (g.type === 'heavy') { if (!p.bot) tell(p.id, { t: 'toast', s: 'Too much boiler. Use the pan or something louder.' }); return; } g.state = 'held'; g.heldT = hasSkill(p, 'grip') ? 0.85 : 1.4; g.holder = p.id; p.holding = g.id; p.sus = 2; cast({ t: 'held', i: g.id, b: p.id }); }
function heldStep(g, dt) {
  const p = players.get(g.holder); if (!p || p.down || p.rag || (p.bot ? false : d2(p.pos, g.pos) > 2.8)) { g.held = null; cast({ t: 'held', i: g.id, b: 0 }); if (p) p.holding = null; g.crouch = false; g.state = 'routine'; goCombat(g, p, p?.pos || g.pos, 'GET OFF ME!'); return; }
  const fx = -Math.sin(p.yaw), fz = -Math.cos(p.yaw), hd = p.bot ? 0.6 : 0.84; g.crouch = true; g.pos.x = damp(g.pos.x, p.pos.x + fx * hd, 16, dt); g.pos.z = damp(g.pos.z, p.pos.z + fz * hd, 16, dt); g.pos.y = p.pos.y; g.yaw = dampAng(g.yaw, p.yaw, 14, dt); g.act = 'held'; g.heldT -= dt; if (g.heldT <= 0) { p.holding = null; koGuard(g, p, V(-fx * 0.8, 0.3, -fz * 0.8), 'held'); if (!hasSkill(p, 'grip')) noise(g.pos, 2.5, 'odd', p); }
}
// what one of a kind guns do on top of hurting
function fxHit(g, p, W) {
  if (W.fx === 'burn' && !g.ko) g.burn = { t: 2.5, by: p.id, n: 0 }; if (W.fx === 'daze') dazed(g, 1.3, 'stun'); if (W.fx === 'push' && !g.ko) { const d = V().subVectors(g.pos, p.pos).setY(0).normalize(); g.vel.addScaledVector(d, 9); dazed(g, 0.9, 'stun'); }
  if (W.fx === 'boom' && (p.fxN = (p.fxN || 0) + 1) % 4 === 0) { cast({ t: 'fx', n: 'boom', p: arr(g.pos), a: 0.4 }); cast({ t: 'word', p: arr(g.pos.clone().setY(1.5)), s: 'POP', c: '#8f7bff' }); for (const q of guards) if (!q.ko && q !== g && q.pos.distanceTo(g.pos) < 3.4) hurtGuard(q, 70, p, false, V().subVectors(q.pos, g.pos)); }
}
function burnStep(dt) { for (const g of guards) if (g.burn && !g.ko) { g.burn.t -= dt; if ((g.burn.n -= dt) < 0) { g.burn.n = 0.4; hurtGuard(g, 12, players.get(g.burn.by), false, V(rand(-1, 1), 0, rand(-1, 1))); cast({ t: 'fx', n: 'hot', p: arr(g.pos) }); } if (g.burn.t <= 0) g.burn = null; } }
function bonk(p, k, i, d, bay) {
  const mel = p.wp === 'mel', W = WEAPONS[p.load.mel], pan = mel && p.load.mel === 'pan', e = ent(k, i), kb = mel ? W.kb : bay ? 6 : 4.4, up = mel ? W.up : 3; if (!e) return; p.sus = 3; d.setY(0).normalize(); const nz = mel ? W.noiseM : 4.5, sn = pan ? 'clang' : mel && p.load.mel === 'salami' ? 'slap' : 'bonk';
  if (k === 'b') { cast({ t: 'knock', k, i, v: arr(d.multiplyScalar(kb * 1.5).setY(up * 1.5)), n: sn }); e.by = p.id; noise(e.pos, 14, 'bird', p); feed(who(p), ' launched a chicken'); return; }
  if (k === 'g') {
    if (e.ko) { cast({ t: 'knock', k, i, v: arr(d.multiplyScalar(kb * 0.6).setY(3)), n: sn }); return; } const quiet = e.state !== 'combat' && e.state !== 'siren', power = quiet ? 999 : mel ? (pan ? 210 : W.zap ? 190 : 120 + W.kb * 11) : bay ? 210 : 105;
    if (e.hp + e.pl <= power && !(e.type === 'heavy' && !pan && W.kb < 11)) koGuard(e, p, d.clone().multiplyScalar(kb).setY(up), 'bonk'); else { e.pl = Math.max(0, e.pl - power * 0.7); e.hp -= power * 0.45; if (e.hp <= 0) koGuard(e, p, d.clone().multiplyScalar(kb).setY(up), 'bonk'); else { cast({ t: 'plate', k: 'g', i: e.id, b: 1, z: e.pl <= 0 ? 1 : 0, f: arr(d.clone().multiplyScalar(2.4)) }); cast({ t: 'fx', n: sn, p: arr(e.pos) }); e.fireT = 1.3; e.vel.addScaledVector(d, 7); goCombat(e, p, p.pos, 'That tickles!'); } } noise(e.pos, nz, 'odd', p); return;
  }
  cast({ t: 'knock', k, i, v: arr(d.clone().multiplyScalar(kb).setY(up)), n: sn, hat: k === 'p' ? 1 : 0 }); if (k === 'p') { p.stats.ff++; feed(who(p), ' bonked ', who(e)); if (e.bot) setTimeout(() => players.get(e.id) === e && say(e, pick(['Dude.', 'WHY', 'Same team!', 'I felt that in my ancestors', 'I am telling Sarge'])), 1500); } else feed(who(p), ' bonked a prisoner. Not great.'); noise(e.pos, nz, 'odd', p);
}
// sliding into someone's shins
function trip(p, k, i, d) {
  const e = ent(k, i); if (!e || e.rag || e.down || e.ko || (p.tripT || 0) > game.T) return; p.tripT = game.T + 1.2; d.setY(0).normalize(); if (game.vs) { vsTrip(p, e, d); return; }
  if (k === 'g') { if (e.type === 'heavy') { e.fireT = 1; goCombat(e, p, p.pos, 'Did something hit me?'); return; } award(p, 'SHIN KICK', 60); koOrHurt(e, p, d); noise(e.pos, 7, 'odd', p); return; }
  cast({ t: 'knock', k, i, v: arr(d.clone().multiplyScalar(4.5).setY(3.2)), n: 'bonk' }); if (k === 'p') { p.stats.ff++; feed(who(p), ' slid into ', who(e)); }
}
function koOrHurt(g, p, d) { const quiet = g.state !== 'combat' && g.state !== 'siren'; if (quiet || g.hp + g.pl <= 100) koGuard(g, p, d.clone().multiplyScalar(5).setY(4), 'bonk'); else { cast({ t: 'plate', k: 'g', i: g.id, b: 1, z: 0, f: arr(d.clone().multiplyScalar(2.4)) }); g.hp -= 45; g.pl = Math.max(0, g.pl - 45); g.fireT = 1.5; g.vel.addScaledVector(d, 6); if (g.hp <= 0) koGuard(g, p, d.clone().multiplyScalar(5).setY(4), 'bonk'); } }
function hurtPlayer(p, dmg, from, silent) {
  if (game.vs) return vsHurt(p, dmg, null, 'world', from);
  if (p.down || p.aboard || game.phase !== 'play') return; dmg *= armorOf(p, 'hurt', 1); if (silent) dmg *= armorOf(p, 'boom', 1); if (p.bot && [...players.values()].some((q) => hasSkill(q, 'tough'))) dmg *= 0.7; if (p.bot) dmg *= 0.75 / D().squad; p.stats.hurt += dmg; p.regen = 6; const b = Math.ceil(p.pl / 50), a = Math.min(p.pl, dmg); p.pl -= a; dmg -= a; const n = Math.ceil(p.pl / 50); p.hp -= dmg; if (p.hid >= 0) { p.hid = -1; cast({ t: 'hide', i: p.id, b: -1 }); }
  if (!p.bot) tell(p.id, { t: 'hurt', d: dmg, p: from && arr(from), q: silent ? 1 : 0, hp: Math.max(0, p.hp), pl: p.pl, b: n < b ? 1 : 0 }); else if (n < b) cast({ t: 'plate', k: 'p', i: p.id, b: 1, z: 0 });
  if (p.hp <= 0) { p.hp = 0; p.down = true; p.downT = 0; p.drag = null; p.stats.downs++; const v = from ? V().subVectors(p.pos, from).setY(0).normalize().multiplyScalar(3.5).setY(3) : V(0, 3, 0); cast({ t: 'knock', k: 'p', i: p.id, v: arr(v), dn: 1, hat: 1 }); feed(who(p), ' is down'); if (p.bot) say(p, pick(['Man down! The man is me!', 'Tell my mom I was cool', 'Little help?'])); }
}
function blowCover(p, own) { if (!p.dis) return; p.dis = 0; if (!own) { p.wasDis = 1; setTimeout(() => (p.wasDis = 0), 6000); } cast({ t: 'dress', i: p.id, d: 0, v: own ? 1 : 0 }); }
// boiler suits get angry in stages: at two thirds and one third health they vent steam and charge
function bossHurt(g) { if (g.type !== 'heavy') return; const s = g.hp > g.hpM * 0.66 ? 0 : g.hp > g.hpM * 0.33 ? 1 : 2; if (s > (g.rage || 0)) { g.rage = s; g.rageT = 6; cast({ t: 'fx', n: 'steam', p: arr(g.pos) }); cast({ t: 'steam', i: g.id }); say(g, pick(['PRESSURE RISING!', 'NOW I AM WARM!', 'WHO TOUCHED MY VALVE?!']), 1); } }
function nearestPlayer(pos, f = () => true) { let b = null, bd = 1e9; for (const p of players.values()) if (!p.down && !p.aboard && !p.out && !p.in && f(p)) { const d = d2(p.pos, pos); if (d < bd) { bd = d; b = p; } } return b; }
function leave(e) { if (game.phase !== 'play') return; game.phase = 'leave'; cast({ t: 'leave', e: e || mainOut().id }); }

// ===== Marks and sync shots =====
const syncMax = () => (humans().some((p) => hasSkill(p, 'sync')) ? 3 : 2);
function toggleMark(p, i) { const g = guards[i]; if (!g || g.ko) return; if (game.marks.has(i)) { cast({ t: 'mark', i, on: 0 }); return; } p.stats.tag++; const used = new Set([...game.marks.values()].map((m) => m.n)); let n = 0; for (let k = 1; k <= syncMax(); k++) if (!used.has(k)) { n = k; break; } cast({ t: 'mark', i, on: 1, n, by: p.id, x: hasSkill(p, 'mark') ? 1 : 0 }); }
function syncFire(p, skip) {
  const L2 = [...game.marks].filter(([i, m]) => m.n && guards[i] && !guards[i].ko && guards[i] !== skip); let n = 0; for (const [i] of L2) { const g = guards[i], b = [...players.values()].find((q) => q.bot && q.aimAt === i && q.ready); if (!b) continue; n++; b.ready = false; b.aimAt = null; const a = muzzleOf(b), h = g.char.pts[H].clone(); b.lastShot = 0; cast({ t: 'shot', k: 'p', i: b.id, a: arr(a), b: arr(h), w: gunOf(b).w, q: 1 }); noise(b.pos, 5, 'pop', b); if (p) p.stats.sync++; if (g.type === 'heavy' && !g.noHat) hurtGuard(g, 200, b, true, V().subVectors(h, a)); else koGuard(g, b, V().subVectors(h, a).setY(0).normalize().multiplyScalar(4).setY(3), 'head'); } if (n) { cast({ t: 'syncd' }); if (p && !p.bot) award(p, n > 1 ? 'SYNC SHOT x' + n : 'SYNC SHOT', 60 * n); } else if (!skip && p && !p.bot) tell(p.id, { t: 'toast', s: L2.length ? 'Nobody has a clear shot yet' : 'Mark guards with Z first' });
}
const muzzleOf = (p) => { const a = V(-Math.sin(p.yaw), 0, -Math.cos(p.yaw)).multiplyScalar(0.8).add(p.pos); a.y += p.crouch ? 0.7 : 0.98; return a; };

// ===== Walking =====
const scratch = new Uint16Array(NW * NH);
function walkTo(e, x, z, sp, dt) {
  const key = cell(x, z); e.pathT = (e.pathT || 0) - dt;
  if (!e.path || ((e.pk !== key || e.pv !== navVersion) && e.pathT <= 0)) {
    e.pk = key; e.pv = navVersion; e.pathT = 0.5; const f = flow(x, z, scratch); let c = nearCell(e.pos.x, e.pos.z, f); const pts = []; if (f[c] < 65535) for (let i = 0; i < 400; i++) { const n = downhill(f, c); if (n === c) break; c = n; pts.push({ x: cx(c), z: cz(c) }); }
    const out = []; let a = { x: e.pos.x, z: e.pos.z }, i = 0; while (i < pts.length) { let j = Math.min(pts.length - 1, i + 24); while (j > i && !clearLine(a.x, a.z, pts[j].x, pts[j].z)) j--; out.push(pts[j]); a = pts[j]; i = j + 1; } e.path = out;
  }
  const t = e.path[0]; if (!t) { stand(e, dt); return d2(e.pos, { x, z }) < 1.6; } if (d2(e.pos, t) < 0.35) { e.path.shift(); return !e.path.length; } walkDir(e, t, sp, dt); return false;
}
function walkDir(e, t, sp, dt, face = true) {
  let dx = t.x - e.pos.x, dz = t.z - e.pos.z; const l = Math.hypot(dx, dz) || 1; dx /= l; dz /= l; const group = e.k === 'n' ? pows : e.k === 'g' ? guards : [...players.values()];
  for (const o of group) if (o !== e && !o.ko && !o.rag && !o.down && o.state !== 'aboard') { const ax = e.pos.x - o.pos.x, az = e.pos.z - o.pos.z, q = Math.hypot(ax, az); if (q < 0.85 && q > 0.01) { dx += (ax / q) * (0.85 - q); dz += (az / q) * (0.85 - q); } }
  e.vel.x = damp(e.vel.x, dx * sp, 8, dt); e.vel.z = damp(e.vel.z, dz * sp, 8, dt); e.vel.y -= GRAV() * dt; if (face) e.yaw = dampAng(e.yaw, Math.atan2(-dx, -dz), 8, dt); const x = e.pos.x, z = e.pos.z; moveBody(e.pos, e.vel, dt, 0.3); e.stuck = Math.hypot(e.pos.x - x, e.pos.z - z) < sp * dt * 0.25 ? (e.stuck || 0) + dt : 0;
  if (e.stuck > 0.7) { e.path = null; e.pathT = 0; e.stuck = 0; const c = freeCell(cell(e.pos.x + rand(-1, 1), e.pos.z + rand(-1, 1))); e.pos.x = lerp(e.pos.x, cx(c), 0.4); e.pos.z = lerp(e.pos.z, cz(c), 0.4); }
}
function stand(e, dt) { e.vel.x = damp(e.vel.x, 0, 9, dt); e.vel.z = damp(e.vel.z, 0, 9, dt); e.vel.y -= GRAV() * dt; moveBody(e.pos, e.vel, dt, 0.3); }

function powStep(n, dt) {
  if (n.state === 'locked' || n.state === 'aboard') return;
  if (n.state === 'board') { n.board += dt * 1.6; n.pos.lerpVectors(n.from, seatPos(n.seat), clamp(n.board)); n.pos.y += Math.sin(clamp(n.board) * Math.PI) * 1.2; n.yaw = -Math.PI / 2; if (n.board >= 1) { n.state = 'aboard'; game.saved++; const q = players.get(n.leader); if (q) { q.stats.saved++; award(q, 'ONE SAVED', 75); } cast({ t: 'fx', n: 'xp' }); } return; }
  const O = mainOut(); if (d2(n.pos, O) < 13 && n.state === 'follow' && exitOpen(O) && !game.esc) { const back = boardAt(); if (d2(n.pos, back) < 2.2 || d2(n.pos, O) < 3.6) { n.state = 'board'; n.board = 0; n.from.copy(n.pos); n.seat = pows.filter((q) => q.state === 'board' || q.state === 'aboard').length - 1; return; } walkTo(n, back.x, back.z, 4.6, dt); return; }
  if (n.state === 'stay') { stand(n, dt); n.crouch = true; return; }
  let q = players.get(n.leader); if (!q || q.down) q = nearestPlayer(n.pos, (o) => !o.bot) || nearestPlayer(n.pos) || q; if (!q) return; n.crouch = q.crouch; const d = d2(n.pos, q.pos), want = 2 + (n.id % 4) * 0.55; if (d < want || q.hid >= 0) { stand(n, dt); if (q.hid >= 0) n.crouch = true; return; }
  q.wantFlow = true; const t = q.flow && steer(q.flow, n.pos); if (t) walkDir(n, d < 4 && clearLine(n.pos.x, n.pos.z, q.pos.x, q.pos.z) ? q.pos : t, clamp(1.6 + (d - want) * 1.1, 1.5, q.crouch && d < 7 ? 2.4 : 6), dt);
}
function birdStep(b, dt) {
  if (b.fly) { b.vel.y -= 13 * dt; b.pos.addScaledVector(b.vel, dt); b.spin += dt * 14; if (b.pos.y <= 0) { b.pos.y = 0; if (b.vel.y < -5) { b.vel.y *= -0.4; b.vel.x *= 0.6; b.vel.z *= 0.6; } else { const d = d2(b.pos, b.fly.from), p = players.get(b.by); if (p) { p.stats.bird = Math.max(p.stats.bird, d); if (d > 10) award(p, 'POULTRY IN MOTION', 40); } b.fly = null; b.vel.set(0, 0, 0); b.spin = 0; unstick(b.pos, 0.2, 0.5); b.home.copy(b.pos); } } b.pos.x = clamp(b.pos.x, BOUNDS.x0, BOUNDS.x1); b.pos.z = clamp(b.pos.z, BOUNDS.z0, BOUNDS.z1); return; }
  b.t -= dt; b.panic -= dt; const s = [...players.values()].find((p) => !p.crouch && p.speed > 3 && d2(p.pos, b.pos) < 2.6); if (s && b.panic <= 0) { b.panic = 3; b.go = V(b.pos.x + (b.pos.x - s.pos.x) * 3, 0, b.pos.z + (b.pos.z - s.pos.z) * 3); b.t = 2; cast({ t: 'fx', n: 'cluck', p: arr(b.pos) }); cast({ t: 'word', p: [b.pos.x, 0.8, b.pos.z], s: 'BAGAWK!', c: '#fff' }); noise(b.pos, 11, 'bird', s); }
  if (b.t <= 0) { b.t = rand(1.5, 5); b.go = Math.random() < 0.6 ? V(b.home.x + rand(-3, 3), 0, b.home.z + rand(-3, 3)) : null; } if (b.go && d2(b.pos, b.go) > 0.3) { const y = yawTo(b.pos, b.go), v = b.panic > 0 ? 5 : 1; b.yaw = dampAng(b.yaw, y, 9, dt); b.vel.set(-Math.sin(b.yaw) * v, 0, -Math.cos(b.yaw) * v); moveBody(b.pos, b.vel, dt, 0.18, 0.45, 0.1); } else b.vel.set(0, 0, 0);
}

function lightStep(dt) {
  if (game.vs) return;
  searchlights.forEach((s, i) => {
    const t = TOWERS[i], g = guards[i], on = !game.tow[i] && game.power; let ax, az; if (on) { const T = game.T * 0.2 + i * 2.4, q = s.path; ax = q[0] + Math.sin(T * q[4]) * q[1]; az = q[2] + Math.cos(T * q[5]) * q[3]; if (g && isHost() && ['combat', 'investigate', 'search', 'notice'].includes(g.state)) { ax = g.lastSeen.x; az = g.lastSeen.z; } if (!isHost() && s.net) { ax = s.net[0]; az = s.net[1]; } } else { ax = t.x + 4 * t.lx; az = t.z + 3; }
    s.aim.x = damp(s.aim.x, ax, 2.2, dt); s.aim.z = damp(s.aim.z, az, 2.2, dt); s.spot.target.position.copy(s.aim); const ux = s.aim.x - t.x, uz = s.aim.z - t.z, ul = Math.hypot(ux, uz) || 1; const lip = 2.45 / Math.max(Math.abs(ux), Math.abs(uz), 1e-3); s.beam.position.set(t.x + ux * lip, 7, t.z + uz * lip); s.spot.position.copy(s.beam.position); s.gl.position.copy(s.beam.position); if (s.head) { s.head.position.copy(s.beam.position); s.head.lookAt(s.aim); } const far = s.beam.position.distanceTo(s.aim), reach = beamReach(s.beam.position, s.aim), cut = s.cut = reach < (s.cut ?? 1) ? reach : damp(s.cut ?? 1, reach, 3, dt), l = far * cut; s.spot.distance = cut < 1 ? l * 1.5 : 80; s.beam.lookAt(s.aim); s.beam.scale.set(l * 0.105, l * 0.105, l); s.spot.intensity = game.power ? (on ? 110 : 16) : 0; s.beam.material.opacity = on ? 0.2 : 0.05; s.spot.color.set(on && g?.state === 'combat' ? '#ff8a6a' : '#ffe9a8'); const fk = fakeSpots[i]; if (fk) { fk.position.x = s.aim.x; fk.position.z = s.aim.z; fk.visible = !!game.power && on && cut > 0.97; fk.material.color.copy(s.spot.color); }
  });
  if (isHost()) for (const p of players.values()) p.lit = !!game.power && !inAir(p) && !p.out && searchlights.some((s, i) => { if (game.tow[i] || Math.hypot(p.pos.x - s.aim.x, p.pos.z - s.aim.z) > 3) return false; _tg.copy(p.pos); _tg.y += 1; return canSee(s.beam.position, _tg); });
}

let gTick = 0;
function hostStep(dt) {
  if (game.vs) { if (game.phase === 'play') vsStep(dt); return; }
  if (game.phase === 'brief') { game.briefT += dt; for (const g of guards) if (g.state === 'routine') routine(g, dt); for (const b of birds) birdStep(b, dt); if (game.briefT > 24) cast({ t: 'go' }); return; }
  if (game.phase === 'leave') { game.leaveT += dt; if (game.leaveT > 5) finish(true); return; } if (game.phase !== 'play') return; missionStep(dt); if (game.phase !== 'play') return;
  for (const p of players.values()) {
    radioNoise(p, dt); if (p.out) continue; if (p.in && p !== me) { introStep(p, dt, false); continue; }
    if (p.wantFlow && (p.flowT -= dt) <= 0) { p.flowT = 0.4; p.flow = flow(p.pos.x, p.pos.z, p.flow || undefined); p.wantFlow = false; } p.sus -= dt; p.lastShot += dt; if (p.dis && (p.drag || p.wp !== 'sec' && p.lastShot < 2)) p.sus = Math.max(p.sus, 0.5);
    if (p.down) { p.downT += dt; const max = 40 + (humans().some((q) => hasSkill(q, 'tough')) ? 15 : 0); if (p.downT > max) { p.down = false; p.hp = 100; p.pl = 50; const R = (game.op ? [[game.op.ins.x, game.op.ins.z], [game.op.exit.x, game.op.exit.z]] : RESPAWN).map((q) => [Math.hypot(q[0] - p.pos.x, q[1] - p.pos.z) + (guards.some((g) => active(g) && Math.hypot(g.pos.x - q[0], g.pos.z - q[1]) < 20) ? 60 : 0), q]).sort((a, b) => a[0] - b[0])[0][1], at = V(R[0] + rand(-2, 2), 0, R[1]); if (p.bot) { p.rag = false; p.pos.copy(at); } cast({ t: 'respawn', i: p.id, p: arr(at) }); } continue; }
    p.regen -= dt; if (p.regen <= 0 && p.hp < 100) p.hp = Math.min(100, p.hp + 16 * dt); if (p.bot && p.regen < -6 && p.pl < 100) p.pl = Math.min(100, p.pl + 8 * dt);
    if (p.rag) p.stats.air += p.char.pts[PV].y > 0.7 ? p.speed * dt : 0; else if (p.bot) botStep(p, dt);
    p.stepD += p.speed * dt; if (p.stepD > 2.2) { p.stepD = 0; const r = (p.crouch ? 1.1 : p.sprint || p.speed > 5.4 ? 9 : 4) * (armorOf(p, 'step', hasSkill(p, 'soft') ? 0.6 : 1)); if (!p.bot && !p.rag && p.hid < 0) noise(p.pos, r, 'step', p); }
    if (p.talk > 0.16) { p.talkT = (p.talkT || 0) + dt; if (p.talkT > 0.35) { p.talkT = 0; noise(p.pos, 3 + p.talk * 24, 'voice', p); p.stats.noise += p.talk * 0.4; } }
    if (p.drag) { const e = ent(p.drag.k, p.drag.i); if (!e || !e.rag || e.boxed >= 0 || (p.drag.k === 'p' && !e.down) || p.rag) p.drag = null; else p.stats.drag += p.speed * dt; }
  }
  directorStep(dt); gTick++; for (const g of guards) { const far = !busy(g) && g.state !== 'held' && !(g.near = (gTick + g.id) % 12 && g.near !== undefined ? g.near : [...players.values()].some((p) => !p.out && d2(p.pos, g.pos) < 62)); if (!far) guardStep(g, dt); else if ((gTick + g.id) % 3 === 0) guardStep(g, dt * 3); } for (const n of pows) if (!n.rag) powStep(n, dt); for (const b of birds) birdStep(b, dt);
  for (const [i, m] of game.marks) { m.t -= dt; if (m.t < 0) cast({ t: 'mark', i, on: 0 }); }
  const hum = humans().filter((p) => !p.out), all = [...players.values()].filter((p) => !p.out), left = game.esc ? (goalsDone() ? 0 : 1) : game.op && !flag('need') ? 1 : pows.filter((n) => n.state !== 'aboard').length, O = mainOut();
  if (!left && hum.length && exitOpen(O) && opReady() && hum.every((p) => d2(p.pos, O) < (O.foot ? 6 : 10) && !p.down)) { game.zoneT += dt; if (game.zoneT > 1.2) leave(O.id); } else game.zoneT = 0; if (all.length && all.every((p) => p.down)) { game.failT += dt; if (game.failT > (all.some((p) => !p.bot && canSelf(p)) ? 25 : 3)) finish(false); } else game.failT = 0;
}

const AWARDS = [
  ['air', 14, 'FREQUENT FLYER', (v) => `${v} m of total airtime`], ['ff', 3, 'FRIENDLY FIRE', (v) => `Hit teammates ${v} time${v === 1 ? '' : 's'}`], ['rev', 2, 'SLAP DOCTOR', (v) => `Slapped ${v} friend${v === 1 ? '' : 's'} awake`], ['huts', 1.6, 'ACTUALLY HELPFUL', (v) => `Opened ${v} hut${v === 1 ? '' : 's'}`], ['bonk', 4, 'BONK ENTHUSIAST', (v) => `${v} takedown${v === 1 ? '' : 's'} by hand`], ['noise', 7, 'LOUDEST HUMAN', () => 'Heard in the next province'], ['drag', 20, 'BODY MOVER', (v) => `Dragged people ${v} m`], ['hid', 2, 'NEAT FREAK', (v) => `Put ${v} guard${v === 1 ? '' : 's'} in boxes`],
  ['downs', 2, 'FLOOR INSPECTOR', (v) => `Checked the floor ${v} time${v === 1 ? '' : 's'}`], ['boom', 2.4, 'LANDSCAPER', (v) => `${v} explosion${v === 1 ? '' : 's'}`], ['saved', 6, 'TOUR GUIDE', (v) => `Led ${v} people out`], ['shots', 90, 'SPRAY AND PRAY', (v) => `${v} shots fired`], ['ko', 8, 'LULLABY SINGER', (v) => `Put ${v} guard${v === 1 ? '' : 's'} to sleep`], ['bird', 14, 'BIRD WATCHER', (v) => `Watched one fly ${v} m`], ['sync', 4, 'CONDUCTOR', (v) => `${v} sync shot${v === 1 ? '' : 's'}`],
];
function rating(m) { let s = 5; if (m.spotted) s -= 1; if (m.siren) s -= 1; if (m.found) s -= 0.5; if (m.shots > 40) s -= 0.5; if (m.ko > 22) s -= 0.5; if (m.downs) s -= Math.min(1.5, m.downs * 0.5); if (!m.esc && m.saved < Math.min(12, m.tot)) s -= 1; s = m.win ? clamp(Math.round(s * 2) / 2, 0.5, 5) : 0; return [s, !m.win ? (m.by ? 'HOME EARLY, HANDS EMPTY' : 'EVERYBODY FELL DOWN') : !m.spotted && !m.siren && !m.found ? 'GHOST' : s >= 4 ? 'PROFESSIONAL' : s >= 2.5 ? 'LOUD BUT EFFECTIVE' : 'ABSOLUTE CIRCUS']; }
function finish(win) {
  if (game.phase === 'end') return; const ok = game.esc ? goalsDone() : game.op ? flag('need') && (!pows.length || game.saved > 0) : game.saved > 0; win = win && ok; const all = [...players.values()], M = { win, op: game.opId, esc: game.esc, vip: pows[12]?.state === 'aboard' ? 1 : 0, dump: game.fl.dump ? 1 : 0, n: all.length, by: game.leaveBy, tot: pows.length, fail: game.failS, T: Math.round(game.T), spotted: game.spotted, siren: game.everSiren ? 1 : 0, found: game.found, shots: game.shots, cut: game.cut, power: game.op ? 1 : game.power, diff: game.diff, saved: game.saved, ko: guards.filter((g) => g.ko).length, downs: all.reduce((a, p) => a + p.stats.downs, 0) }, [stars, rank] = rating(M), used = new Set();
  const spare = [['TECHNICALLY PRESENT', 'Was there. We think.'], ['EMOTIONAL SUPPORT', 'Believed in everyone'], ['TOURIST', 'Loved the palm trees'], ['STRONG SILENT TYPE', 'Mostly silent'], ['SNACK MANAGER', 'The snacks are gone']]; const list = all.map((p) => ({ i: p.id, n: p.name, s: p.slot, st: p.stats, xp: Math.round((p.stats.xp + (win ? (game.esc ? 500 + game.esc[1] * 350 : 900) + stars * 120 : 100) + (game.esc ? 0 : game.saved * 40) + (M.vip ? 200 : 0)) * D().xp) })), c = []; for (const l of list) for (const a of AWARDS) if (l.st[a[0]] / a[1] > 0.12) c.push([Math.min(3, l.st[a[0]] / a[1]), l, a]); c.sort((x, y) => y[0] - x[0]);
  for (const [, l, a] of c) if (!l.a && !used.has(a[0])) { l.a = a[2]; l.y = a[3](Math.round(l.st[a[0]])); used.add(a[0]); } for (const l of list) { if (!l.a) [l.a, l.y] = spare.splice((Math.random() * spare.length) | 0, 1)[0]; for (const k in l.st) l.st[k] = r2(l.st[k]); } cast({ t: 'end', m: M, l: list, stars, rank });
}

// ===== Snapshots =====
function snapshot() {
  if (game.vs) return vsSnap();
  const b = (e) => [r2(e.pos.x), r2(e.pos.y), r2(e.pos.z), r2(e.yaw)];
  return { t: 's', T: r2(game.T), al: game.alert, he: r2(game.heat), si: game.siren ? 1 : 0, w: game.tow, h: game.huts, fT: r2(Math.max(0, game.flyT)), sv: game.saved, sp: game.spotted, L: searchlights.map((s) => [r2(s.aim.x), r2(s.aim.z)]),
    p: [...players.values()].map((p) => [p.id, ...b(p), r2(p.pitch), (p.crouch ? 1 : 0) | (p.sprint ? 2 : 0) | (p.air ? 4 : 0) | (p.ads ? 8 : 0) | (p.rag ? 16 : 0) | (p.down ? 32 : 0) | (p.climb ? 64 : 0) | (p.lit ? 128 : 0) | (p.slide ? 256 : 0) | (p.dive ? 512 : 0) | (p.shUp ? 1024 : 0) | (p.radio ? 2048 : 0), Math.round(p.hp), Math.round(p.pl), r2(p.downT), r2(p.talk), p.drag ? [p.drag.k, p.drag.i] : 0, WPS.indexOf(p.wp), PACT.indexOf(p.act || ''), r2(p.rel || 0), p.hid, p.ready ? 1 : 0]),
    g: guards.map((g) => [...b(g), GSTATE.indexOf(g.state), Math.round(g.aware * 100), r2(g.pitch), GACT.indexOf(g.act || ''), g.crouch ? 1 : 0, Math.round(g.pl), GTYPE.indexOf(g.type), g.mood > 0 ? 1 : 0, Math.round(g.hp)]), n: pows.map((n) => [...b(n), NSTATE.indexOf(n.state), n.rag ? 1 : 0, n.crouch ? 1 : 0]), b: birds.map((q) => [...b(q), q.fly ? 1 : 0]) };
}
function applySnap(m) {
  if (!game.on || (m.vs ? 1 : 0) !== (game.vs ? 1 : 0)) return; if (m.vs) return vsApply(m); game.T = Math.abs(game.T - m.T) > 0.4 ? m.T : game.T; game.tow = m.w; game.huts = m.h; game.saved = m.sv; game.alert = m.al; game.heat = m.he; game.siren = !!m.si; game.flyT = m.fT; game.spotted = m.sp; m.L.forEach((a, i) => (searchlights[i].net = a));
  for (const [id, x, y, z, yaw, pitch, f, hp, pl, dt, talk, drag, w, ac, rel, hid, rdy] of m.p) { const p = players.get(id); if (!p) continue; p.hp = hp; p.pl = pl; p.downT = dt; p.drag = drag ? { k: drag[0], i: drag[1] } : null; p.lit = !!(f & 128); p.hid = hid; p.ready = !!rdy; if (p === me) continue; p.radio = !!(f & 2048); pushSnap(p, x, y, z, yaw); p.pitch = pitch; p.crouch = !!(f & 1); p.sprint = !!(f & 2); p.air = !!(f & 4); p.ads = !!(f & 8); p.climb = !!(f & 64); p.slide = !!(f & 256); p.dive = !!(f & 512); p.shUp = !!(f & 1024); p.talk = talk; p.wp = WPS[w] || 'pri'; p.act = PACT[ac] || ''; p.rel = rel; if (!(f & 16) && p.rag && p.ragT > 0.6 && !p.down) { p.rag = false; p.char.stopRag(); } if ((f & 16) && !p.rag && p.ragT > 1.5) { p.rag = true; p.ragT = 0; p.char.startRag(V()); } }
  m.g.forEach((a, i) => { const g = guards[i] || addGuard({ k: 'raid', x: a[0], z: a[2], type: GTYPE[a[10]] }); pushSnap(g, a[0], a[1], a[2], a[3]); g.state = GSTATE[a[4]]; g.aware = a[5] / 100; g.pitch = a[6]; g.act = GACT[a[7]]; g.crouch = !!a[8]; if (a[9] < g.pl && a[9] <= 0) g.char.plate.visible = false; g.pl = a[9]; g.mood = a[11]; g.hp = a[12]; if (g.state === 'ko' && !g.ko) { g.ko = true; g.char.sleep = 2; g.rag = true; g.pos.copy(g.tpos); g.char.pose(0.016, { pos: g.pos, yaw: g.tyaw }); g.char.startRag(V()); } });
  m.n.forEach((a, i) => { const n = pows[i]; if (!n) return; pushSnap(n, a[0], a[1], a[2], a[3]); n.state = NSTATE[a[4]]; n.crouch = !!a[6]; if (!a[5] && n.rag && n.ragT > 0.6) { n.rag = false; n.char.stopRag(); } }); m.b?.forEach((a, i) => { const q = birds[i]; if (!q) return; const s = Math.hypot(a[0] - q.pos.x, a[2] - q.pos.z); q.pos.lerp(V(a[0], a[1], a[2]), s > 4 ? 1 : 0.5); q.vel.set(s * 6, 0, 0); q.yaw = a[3]; q.fly = a[4] ? q.fly || {} : null; if (q.fly) q.spin += 1; else q.spin = 0; });
}

// ===== Drawing everyone =====
let ragAcc = 0;
function gunMode(e) {
  if (e.k === 'n' || e.state === 'nap') return 'away'; if (e.k === 'g') { if (e.state === 'combat') return e.speed > 3.4 ? 'sprint' : 'aim'; if (e.state === 'siren') return 'sprint'; if (e.state === 'search' || e.state === 'investigate' || e.state === 'notice' || e.mood > 0) return 'ready'; return e.id % 3 === 0 ? 'relax' : 'shoulder'; }
  if (e.carry || ['ride', 'brace', 'rope', 'fall', 'chute', 'lie', 'dance', 'clap', 'salute', 'point', 'flex', 'wave', ...Object.keys(NEW_EMOTES)].includes(e.act || e.emote)) return 'away'; if (e.ads || e.char.shotT > 0 || e.aimAt != null) return 'aim'; if (e.sprint || e.speed > 5.4) return 'sprint'; if (e.dis && e.sus <= 0) return 'shoulder'; return e.crouch || game.alert ? 'ready' : 'relax';
}
const _fr = new THREE.Frustum(), _pm = new THREE.Matrix4(), _bs = new THREE.Sphere(V(), 3.4);
function bodiesStep(dt) {
  ragAcc = Math.min(ragAcc + dt, 0.06); const steps = Math.floor(ragAcc * 60); ragAcc -= steps / 60; const pulls = new Map();
  for (const p of players.values()) if (p.drag) { const e = ent(p.drag.k, p.drag.i); if (e?.rag) { const y = p.yaw; pulls.set(e, { i: LF, x: p.pos.x + Math.sin(y) * 0.6, y: p.pos.y + 0.45, z: p.pos.z + Math.cos(y) * 0.6 }); } }
  _pm.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse); _fr.setFromProjectionMatrix(_pm);
  for (const e of [...players.values(), ...guards, ...pows]) {
    const mine = mineToRun(e), c = e.char; e.ragT += dt; c.shotT = (c.shotT || 0) - dt; if (e.boxed >= 0) { c.g.visible = false; const b = boxes[e.boxed]; e.pos.set(b.x, 0, b.z); continue; }
    if (e.rag) {
      const pel = c.pts[PV]; let an = null; if (!mine) { const d = _tg.set(e.tpos.x - pel.x, 0, e.tpos.z - pel.z), l = d.length(); if (l > 6) an = d.clone(); else if (l > 0.5) an = d.clone().multiplyScalar(0.07); } for (let i = 0; i < steps; i++) c.stepRag(pulls.get(e), an);
      const x = e.pos.x, z = e.pos.z; e.pos.set(pel.x, Math.max(0, pel.y - 0.24), pel.z); if (dt) e.speed = damp(e.speed, Math.hypot(e.pos.x - x, e.pos.z - z) / dt, 10, dt); if (mine && !e.down && !e.ko && ((e.ragT > (game.vs ? 0.75 : 9) && (c.still > 1 || pel.y < 0.62)) || (e.ragT > 1.15 && c.still > 1) || (e.ragT > 1.3 && e.speed < 1.4 && pel.y < 0.6) || e.ragT > 4.5)) { e.rag = false; c.stopRag(); unstick(e.pos); e.vel.set(0, 0, 0); e.path = null; if (e === me) meUp(); }
    } else {
      if (!mine && !e.aboard) playSnap(e, dt); if (e.k === 'p' && e !== me && (e.act === 'ride' || e.act === 'brace')) { const y = rideSeat(e, e.pos); if (y !== null) { e.yaw = y; e.last.copy(e.pos); } }
      if (e.k === 'p' && e.aboard) { e.pos.copy(crewPos(e)); e.yaw = rideYaw(); e.pitch = 0; } if (e.k === 'n' && e.state === 'aboard') { if (mine || game.phase === 'leave') e.pos.copy(seatPos(e.seat ?? e.id)); e.yaw = rideYaw(); }
      const dx = e.pos.x - e.last.x, dz = e.pos.z - e.last.z; if (dt) { e.dv ||= V(); e.dv.set(dx / dt, 0, dz / dt); if (e.dv.length() > 15) e.dv.set(0, 0, 0); e.sv ||= V(); e.sv.lerp(e.dv, 1 - Math.exp(-16 * dt)); e.speed = damp(e.speed, e.dv.length(), 14, dt); }
      const riding = e.aboard || e.state === 'aboard', onFoot = riding && !!curOut().foot; let a = e.act || (e.k === 'p' && e.emote) || ''; if (e.k === 'p' && !a && !riding) { if (e.carry) a = 'carry'; else if (e.radio) a = 'radio'; else if (e.speed < 0.2 && !e.crouch && !e.ads && e !== me && !game.vs && game.alert < 1) { e.idT = (e.idT ?? rand(4, 9)) - dt; if (e.idT < 0) { if (e.idT < -3) e.idT = rand(6, 14); a = ['watch', 'stretch', 'scratch', 'flex'][(e.slot + ((game.T / 11) | 0)) % 4]; } } else e.idT = rand(4, 9); } if (e.k === 'n') a = riding ? (onFoot ? 'flail' : 'cheer') : e.state !== 'locked' && game.alert > 1 ? 'flail' : e.state === 'locked' ? (e.id % 2 ? 'sit' : '') : ''; else if (e.state === 'nap') a = 'sleep'; else if (riding) a = onFoot ? '' : 'cheer'; else if (e.climb) a = 'climb'; else if (e.drag) a = 'drag'; else if (e.held) a = 'held'; if (e.k === 'g' && !a && e.speed > 0.4) a = '';
      c.sleep = e.state === 'nap' ? 1 : e.k === 'g' && e.ko ? 2 : 0; c.mood = e.k === 'g' ? (e.state === 'combat' || e.state === 'siren' ? 1 : 0) : e.ads || c.shotT > 0 ? 1 : 0; if (e.k === 'n') c.gaway = true;
      c.pose(dt, { pos: e.pos, yaw: e.yaw, pitch: e.pitch, speed: riding && !onFoot ? 0 : e.speed, vel: riding && !onFoot ? null : e.sv, crouch: e.crouch, air: e.air, act: a, gun: gunMode(e), rel: e.rel || 0, headYaw: e.headYaw || 0, slide: e.slide, dive: e.dive, sh: e.sh > 0 ? (e.shUp ? 2 : 1) : 0 }); c.baseY = 0; if (e.hitT > 0) e.hitT -= dt; if (e.rageT > 0 && e.k === 'g') { e.rageT -= dt; if (Math.random() < dt * 14) puff(V(e.pos.x + rand(-0.4, 0.4), e.pos.y + 1.7, e.pos.z + rand(-0.4, 0.4)), rand(0.4, 0.9), '#fff', 0.8, V(rand(-0.6, 0.6), 2.2, rand(-0.6, 0.6))); }
      if (a === 'smoke' && Math.random() < dt * 1.6) puff(c.pts[H].clone().add(V(-Math.sin(e.yaw) * 0.4, 0, -Math.cos(e.yaw) * 0.4)), 0.22, '#e8dcff', 1.2, V(0.1, 0.5, 0)); e.fsD = (e.fsD || 0) + (riding ? 0 : e.speed * dt); if (e.slide || e.dive) { e.fsD = 0; if (e !== me && e.slide && Math.random() < dt * 20) puff(V(e.pos.x, e.pos.y + 0.08, e.pos.z), 0.24, '#f0cf86', 0.4, V(0, 0.5, 0)); } if (e.fsD > (e.crouch ? 2.6 : 1.9)) { e.fsD = 0; if (!e.crouch && !e.air && e !== me && camera.position.distanceTo(e.pos) < 22) sfx('step', e.pos); if (e.speed > 4.5 && !e.air) puff(V(e.pos.x, e.pos.y + 0.1, e.pos.z), 0.24, '#f0cf86', 0.4, V(0, 0.5, 0)); }
    }
    e.last.copy(e.pos); c.talk = Math.max(damp(c.talk, 0, 5, dt), e.talk || 0); if (e.bubT > 0) { e.bubT -= dt; if (Math.random() < 0.2) c.talk = rand(0.3, 1.2); } let vis = true;
    if (e.k === 'p') { c.setWeapon(e.aboard || e.down ? null : gunOf(e)); vis = (e !== me || e.rag || e.aboard || !!e.emote || !!game.free || game.phase === 'brief') && !(e.hid >= 0) && !e.out; if (e.down) c.sleep = 0; if (e.ping > 0) e.ping -= dt; if (e.prot > 0 && e !== me) vis = vis && Math.sin(performance.now() / 45) > -0.4; } if (e.k === 'n' && e.state === 'aboard' && curOut().foot && game.phase !== 'leave') vis = false; if (vis && e !== me && !window.dbg?.cam && game.phase !== 'brief') { _bs.center.copy(c.pts[PV]); const d = camera.position.distanceTo(_bs.center); vis = d < 6 || (d < 95 && _fr.intersectsSphere(_bs)); } c.g.visible = vis; if (e.state === 'nap' && Math.random() < dt * 0.4) sfx('snore', e.pos); if (vis) { c.lod(camera.position.distanceTo(e.pos)); c.skin(dt); }
  }
  for (const b of birds) { const w = b.vel.length() > 0.2 && !b.fly; b.ph += dt * (b.panic > 0 ? 24 : 10); b.m.position.set(b.pos.x, b.pos.y + (w ? Math.abs(Math.sin(b.ph)) * 0.07 : 0), b.pos.z); b.m.rotation.set(b.spin || (w ? 0 : Math.max(0, Math.sin(b.ph * 0.13 + b.id * 2)) > 0.8 ? 0.7 : 0), b.yaw, b.fly ? b.spin * 0.7 : w ? Math.sin(b.ph) * 0.12 : 0, 'YXZ'); if (b.fly && Math.random() < 0.5) bit(b.pos, V(rand(-1, 1), rand(0, 2), rand(-1, 1)), 0.09, '#fff', 1.2, 2); }
  arenaStep(dt); { let i = 0; for (const p of players.values()) if (i < 4) bendU.value[i++].copy(p.pos); } if (game.vs) { if (snackM?.visible) { snackM.rotation.y += dt * 1.6; snackM.position.y = 0.85 + Math.sin(performance.now() / 380) * 0.1; } return; }
  for (const d of doors) if (d.v) { d.v.y -= 13 * dt; d.mesh.position.addScaledVector(d.v, dt); d.mesh.rotation.z -= d.w.z * dt * 0.6; if (d.mesh.position.y < 0.1 && d.v.y < 0) { d.mesh.position.y = 0.08; d.mesh.rotation.set(0, d.mesh.rotation.y, -Math.PI / 2); d.v = null; sfx('wood', d.mesh.position); } }
  for (const b of boxes) { b.open = Math.max(0, b.open - dt * 1.4); const k = Math.sin(b.open * Math.PI); if (b.k === 'out') b.lid.rotation.y = -k * 1.4; else b.lid.rotation.x = -k * 1.1; }
  for (const s of sirens) s.l.material.opacity = game.siren && !s.cut ? (Math.sin(game.T * 9) > 0 ? 1 : 0.2) : 0;
  if (game.power && Math.random() < dt * 5) genMesh.position.x = GEN.x + rand(-0.012, 0.012); if (!game.op && Math.random() < dt * 14) puff(V(FIRE.x + rand(-0.2, 0.2), 0.35, FIRE.z + rand(-0.2, 0.2)), rand(0.25, 0.5), pick(['#ffd02e', '#ff8a1c', '#ff4a3d']), 0.5, V(rand(-0.2, 0.2), rand(1.2, 2.2), rand(-0.2, 0.2)), true);
  for (const f of fuelM) if (f.by) { const p = players.get(f.by); if (p) { const y = p.yaw; f.m.position.set(p.pos.x - Math.sin(y) * 0.42 + Math.cos(y) * 0.1, p.pos.y + 0.5, p.pos.z - Math.cos(y) * 0.42 - Math.sin(y) * 0.1); f.m.rotation.set(0, y, 0); f.m.visible = p !== me; } } for (const g of game.op ? [] : [SPAWNFIRE]) if (Math.random() < dt * 14) puff(V(g.x + rand(-0.2, 0.2), 0.35, g.z + rand(-0.2, 0.2)), rand(0.3, 0.6), pick(['#ffd02e', '#ff8a1c', '#ff4a3d']), 0.6, V(rand(-0.2, 0.2), rand(1.4, 2.6), rand(-0.2, 0.2)), true);
  chuteStep(dt);
}
