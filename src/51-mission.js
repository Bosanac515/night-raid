// ===== The raid: who guards what, what has to be done, how you arrive and how you leave =====
const GUARDS2 = [
  { k: 'tower', t: 0, type: 'sniper' }, { k: 'tower', t: 1, type: 'sniper' }, { k: 'tower', t: 2, type: 'sniper' }, { k: 'tower', t: 3, type: 'sniper' },
  // the camp
  { k: 'post', x: -2.6, z: 24.6, yaw: Math.PI, sweep: 0.9, acts: ['smoke', 'watch', 'stretch'] }, { k: 'nap', x: 2.6, z: 24, yaw: Math.PI, act: 'sleep' },
  { k: 'patrol', id: 'yard', pts: [[-12, -18, 'smoke', 6], [-12, 4, 'lean', 3], [-12, 19, 'watch', 3], [-2, 19, '', 1], [-2, 8, 'stretch', 3], [-2, -16, 'scratch', 3]] },
  { k: 'officer', type: 'officer', pts: [[18, -8.4, 'watch', 5], [-13, -14.6, 'work', 4], [-13, -2, 'work', 4], [-13, 10.6, 'work', 4], [1, 7, 'chat', 7], [8.2, -7.6, 'watch', 4]] },
  { k: 'patrol', pts: [[9, 8, 'lean', 4], [27.6, 8, 'smoke', 6], [29.5, -7, 'scratch', 2], [9, -7, 'watch', 3]] }, { k: 'patrol', pts: [[-29, 23, 'watch', 3], [21, 23.4, 'smoke', 5], [16, 19, '', 1], [-10, 16, 'stretch', 3]] },
  { k: 'patrol', id: 'ring', type: 'vet', pts: [[35, 28, 'peek', 3], [35, -28, 'watch', 3], [-35, -28, 'smoke', 5], [-35, 28, 'peek', 3]] },
  { k: 'sit', x: 19.35, z: -4.7, yaw: -Math.PI / 2 - 0.2, act: 'sit' }, { k: 'post', x: 21.2, z: -3.2, yaw: 0, act: 'warm', sweep: 0.2 }, { k: 'post', x: 28.7, z: -19.3, yaw: 0.2, act: 'work', acts: ['work', 'scratch', 'work'], sweep: 0.1 }, { k: 'nap', x: 13.6, z: -9.8, yaw: Math.PI, act: 'sleep' },
  // the officers' compound
  { k: 'patrol', type: 'officer', cmd: 1, pts: [[7.2, -68.6, 'work', 14], [1, -66, 'watch', 5], [2, -59, 'stretch', 6], [14.4, -59.6, 'salute', 9], [2, -59, '', 1]] }, { k: 'post', type: 'vet', x: 0.2, z: -60.4, yaw: Math.PI, sweep: 0.9, acts: ['lean', 'watch', 'smoke'] },
  { k: 'patrol', id: 'hq', pts: [[-16, -54, 'smoke', 5], [-16, -76, 'watch', 4], [16, -77.6, 'scratch', 3], [22, -56, 'peek', 4], [2, -52, '', 2]] }, { k: 'nap', x: -8, z: -61.4, yaw: Math.PI, act: 'sleep' },
  // the motor pool
  { k: 'patrol', type: 'heavy', boss: 1, pts: [[64, -34, 'watch', 5], [77, -42, 'lean', 6], [60, -43, 'watch', 5], [56, -27, 'smoke', 6]] }, { k: 'post', x: 51.6, z: -51.2, yaw: 0, act: 'work', acts: ['work', 'work', 'scratch'], sweep: 0.15 }, { k: 'patrol', pts: [[58, -23, 'watch', 5], [82, -24, 'smoke', 4], [83, -52, 'peek', 3], [70, -44, 'stretch', 4]] }, { k: 'post', type: 'vet', x: 80.8, z: -29, yaw: -Math.PI / 2, sweep: 0.8, acts: ['lean', 'watch', 'stretch'] },
  // south road checkpoint, dock and airstrip
  { k: 'post', x: 1.8, z: 59, yaw: Math.PI, sweep: 0.7, acts: ['smoke', 'watch', 'stretch'] }, { k: 'sit', x: 8, z: 59.8, yaw: Math.PI, act: 'sit' }, { k: 'patrol', pts: [[-3, 54, 'watch', 4], [-4, 40, 'smoke', 4], [5, 40, 'peek', 3], [4, 53, 'stretch', 3]] },
  { k: 'sit', x: -78.6, z: 30.6, yaw: Math.PI / 2, act: 'sit' }, { k: 'patrol', pts: [[-69, 31, 'smoke', 6], [-70, 21, 'watch', 4], [-60, 30, 'peek', 4]] },
  { k: 'post', x: 88.6, z: 66.4, yaw: Math.PI, act: 'work', acts: ['work', 'watch', 'lean'], sweep: 0.5 }, { k: 'patrol', id: 'strip', pts: [[86, 76, 'smoke', 5], [62, 77.6, 'watch', 4], [44, 78, 'stretch', 4], [66, 88, 'peek', 3]] }, { k: 'nap', x: 75, z: 74, yaw: Math.PI, act: 'sleep' },
  // more of them on harder nights
  { k: 'buddy', of: 'yard', type: 'grunt', extra: 1 }, { k: 'patrol', extra: 2, type: 'grunt', pts: [[4, -22, 'smoke', 4], [28, -23.6, 'watch', 2], [28.6, -12, '', 1], [6, -11.6, 'lean', 4]] }, { k: 'buddy', of: 'hq', type: 'vet', extra: 2 }, { k: 'buddy', of: 'ring', type: 'vet', extra: 3 }, { k: 'post', extra: 4, type: 'vet', x: 18, z: -9.4, yaw: Math.PI, sweep: 1.1, acts: ['lean', 'watch'] }, { k: 'buddy', of: 'strip', type: 'vet', extra: 4 },
  { k: 'patrol', extra: 5, type: 'vet', pts: [[-29.4, -8, 'peek', 3], [-29.4, 18, 'peek', 3], [-13, 15, '', 1], [-13, -6.6, 'watch', 3]] }, { k: 'patrol', extra: 6, type: 'heavy', boss: 1, pts: [[0, -34, 'watch', 5], [-12, -48, 'lean', 4], [12, -40, 'smoke', 4]] }, { k: 'patrol', extra: 6, type: 'officer', pts: [[2, 19, 'watch', 4], [30, 16, 'peek', 3], [14, 7, 'smoke', 4]] },
];
const BOSSES = ['BIG BOILER BERT', 'KETTLE KARL', 'RUSTY GUS', 'STEAMY DENNIS', 'IRON NORMAN'];
const escOf = () => (game.esc ? ESC.find((e) => e.id === game.esc[0]) : null), escSt = () => escOf()?.st[game.esc[1]], rule = () => game.mod?.rule || escSt()?.rule || {};
const mainOut = () => outOf(game.plan?.out), flag = (k) => !!game.fl[k];
function spawnGuards() {
  let bosses = 0; for (const g of GUARDS2) { if (g.extra && g.extra > D().extra) continue; if (g.boss) bosses++; addGuard(rule().vets && !g.type && g.k !== 'nap' ? { ...g, type: 'vet' } : g); }
  for (let i = bosses; i < (rule().boss || 0); i++) addGuard({ k: 'patrol', type: 'heavy', boss: 1, pts: [[[2, 0], [18, -4], [-4, 14]], [[2, -55], [14, -57], [-10, -57]], [[8, 34], [30, 34], [0, 44]], [[60, 78], [80, 80], [50, 80]]][i % 4].map((q) => [...q, 'watch', 4]) });
}
// ---- what is left to do. The screen, the map and the squad all read this list
function tasks() {
  if (game.op) return opTasks();
  const F = game.fl, h = game.huts[0] + game.huts[1] + game.huts[2], n = pows.length, o = mainOut(), L2 = [], add = (id, t, done, at, tag, opt) => L2.push({ id, t, done: !!done, at, tag, opt });
  const tow = game.tow.reduce((a, b) => a + b, 0), cut = sirens.filter((s) => s.cut).length, tw = () => TOWERS.map((q, i) => (game.tow[i] ? null : [q.x, 9.9, q.z])).filter(Boolean), sr = () => sirens.filter((s) => !s.cut).map((s) => [s.x, 3.9, s.z]);
  if (game.esc) for (const g of escSt().goals) {
    if (g.k === 'cmd') { const c = guards.find((q) => q.plan.cmd); add('cmd', `Bonk the commandant with the pan${g.dis ? ' while dressed as a guard' : ''}`, F.cmd, c && !c.ko ? [[c.pos.x, c.pos.y + 2.6, c.pos.z]] : [], 'COMMANDANT'); }
    if (g.k === 'ledger') add('ledger', g.n || 'Steal the ledger from the officers\' house', F.ledger, [[DESK.x, 2, DESK.z]], 'BOOK'); if (g.k === 'boss') add('boss', `Put boiler suits to sleep ${Math.min(F.bosses || 0, g.n)}/${g.n}`, (F.bosses || 0) >= g.n, guards.filter((q) => q.type === 'heavy' && !q.ko).map((q) => [q.pos.x, q.pos.y + 3, q.pos.z]), 'BOILER SUIT');
    if (g.k === 'gen') add('gen', 'Shut down the generator', !game.power, [[GEN.x, 2.3, GEN.z]], 'POWER'); if (g.k === 'sirens') add('sirens', `Cut the sirens ${cut}/2`, cut > 1, sr(), 'SIREN'); if (g.k === 'radio') add('radio', 'Smash the radio in the officers\' house', F.radio, [[RADIO.x, 2.4, RADIO.z]], 'RADIO'); if (g.k === 'dump') add('dump', 'Blow up the fuel dump', F.dump, [[DUMP.x, 4.4, DUMP.z]], 'FUEL DUMP'); if (g.k === 'vip') add('vip', 'Free the Captain from the motor pool', game.huts[CELL], [[doors[CELL].x, 3.3, doors[CELL].z]], 'CAPTAIN');
  } else {
    add('ledger', 'Steal the prison ledger from the officers\' house', F.ledger || game.huts[CELL], [[DESK.x, 2, DESK.z]], 'LEDGER'); add('huts', `Open the prison huts ${h}/3`, h > 2, doors.slice(0, 3).filter((d) => !d.open).map((d) => [d.x, 3.3, d.z]), 'HUT'); if (F.ledger || game.huts[CELL]) add('vip', 'Free the Captain from the motor pool', game.huts[CELL], [[doors[CELL].x, 3.3, doors[CELL].z]], 'CAPTAIN');
    add('need', o.need, F.need, needAt(), 'EXIT'); add('bring', `Get everyone to ${o.n.replace(/^The/, 'the')} ${game.saved}/${n}`, game.saved >= n, h || game.huts[CELL] ? [[o.x, 3.6, o.z]] : [], 'WAY OUT');
  }
  const done = L2.every((q) => q.done); if (game.esc) add('leave', 'Get out by any exit', false, done ? EXITS.filter((e) => exitOpen(e)).map((e) => [e.x, 3, e.z]) : [], 'EXIT');
  if (!game.esc) { add('tow', `Silence the towers ${tow}/4`, tow > 3 || !game.power, tw(), 'TOWER', 1); add('sirens', `Cut the sirens ${cut}/2`, cut > 1, sr(), 'SIREN', 1); add('gen', 'Shut down the generator', !game.power, [[GEN.x, 2.3, GEN.z]], 'POWER', 1); add('radio', 'Smash the radio, so no heavy backup comes', F.radio, [[RADIO.x, 2.4, RADIO.z]], 'RADIO', 1); add('dump', 'Blow up the fuel dump, because it is there', F.dump, [[DUMP.x, 4.4, DUMP.z]], 'FUEL DUMP', 1); }
  modTasks(add); if (!game.esc) sideTasks(add); return game.mod?.only ? L2.filter((q) => /^[gs]\d/.test(q.id) || (q.id === 'need' && !modDone())).filter((q) => q.id !== 'need').concat(modDone() ? [{ id: 'leave', t: 'Get out by any exit', done: false, at: EXITS.map((e) => [e.x, 3, e.z]), tag: 'EXIT' }] : []) : L2;
}
const goalsDone = () => tasks().filter((q) => !q.opt && q.id !== 'leave').every((q) => q.done);
function needAt() { const o = mainOut(); if (o.id === 'truck') { const c = fuelM.find((f) => f.by); return c ? [[TRUCK.x, 3.6, TRUCK.z]] : fuelM.filter((f) => !f.used).map((f) => [f.m.position.x, 1.6, f.m.position.z]); } return [{ boat: [CHAIN.x, 1.8, CHAIN.z - 2], plane: [FLAK.x, 4, FLAK.z], trail: [RAG.x, 2.8, RAG.z], gap: [CRACK.x, 4.4, CRACK.z] }[o.id]]; }
const exitOpen = (e) => (game.mod?.only && !game.op ? modDone() : e.id === 'trail' ? flag('trail') : e.id === 'gap' ? flag('gap') : e.id === mainOut().id && (flag('need') || !!game.esc));
const nearExit = (p) => EXITS.find((e) => exitOpen(e) && Math.hypot(e.x - p.pos.x, e.z - p.pos.z) < (e.foot ? 4.6 : e.id === 'plane' ? 9 : 6.4));
function setFlag(k, v = 1) { if (game.fl[k] === v) return; cast({ t: 'flag', k, v }); }
function onFlag(m) {
  huntFlag(m.k);
  game.fl[m.k] = m.v; lootFlag(m); waveFlag(m); finFlag(m); schoolFlag(m); heistFlag(m); if (/^s\d/.test(m.k)) sideFlag(m); if (game.op) opFlag(m); const at = { ledger: DESK, radio: RADIO, dump: DUMP, gap: CRACK, trail: RAG }[m.k]; if (m.k === 'ledger') { ledgerM.visible = false; toast(game.esc ? 'Got the book' : 'The ledger says the Captain is locked up in the motor pool'); sfx('unlock'); } if (m.k === 'radio') { radioM.rotation.z = 0.35; radioM.position.y = 0.1; if (at) { sfx('crack', V(at.x, 1, at.z)); burst(V(at.x, 1.2, at.z), 18, 5, ['#ffe05a', '#fff', '#5a6cb0'], 0.09, 0.8); } }
  if (m.k === 'dump') { dumpG.visible = false; for (const s of dumpSolid) s.dead = true; buildNav(); } if (m.k === 'gap') { wallPanel.visible = false; wallPanel.userData.solid.dead = true; for (let i = 0; i < 26; i++) bit(V(CRACK.x + rand(-2, 2), rand(0.3, 3), CRACK.z), V(rand(-5, 5), rand(2, 8), rand(-7, 7)), rand(0.2, 0.55), pick(['#a89ae0', '#8a7cc4']), 2.6); buildNav(); toast('There is a hole in the wall now'); } if (m.k === 'trail') toast('The jungle trail is open');
  if (m.k === 'need') { const o = mainOut(); if (o.id === 'plane') { flakG.userData.top.rotation.x = 0.35; flakG.userData.top.position.y = -0.3; plane.visible = true; plane.position.copy(plane.userData.home); } if (o.id === 'boat') chainM.visible = false; banner('WAY OUT READY', o.n, LIME); sfx('sync'); } mapV++;
}
function needDone(p) { if (flag('need')) return; setFlag('need'); award(p, 'WAY OUT READY', 200); if (p) feed(who(p), ' got the way out ready'); }
// what a blast does to the map
function blastMap(p, src, big) {
  evBlast(p, src); sideBlast(p, src); lootBlast(p, src);
  if (game.op) return opBlast(p);
  const near = (o, r) => Math.hypot(o.x - p.x, o.z - p.z) < r * Math.max(0.8, big); if (!flag('gap') && near(CRACK, 5)) { setFlag('gap'); award(src, 'NEW DOOR', 150); if (mainOut().id === 'gap') needDone(src); } if (!flag('need') && ((mainOut().id === 'plane' && near(FLAK, 5)) || (mainOut().id === 'boat' && near({ x: CHAIN.x, z: CHAIN.z - 2 }, 4)))) needDone(src); if (!flag('radio') && near(RADIO, 3.4)) { setFlag('radio'); award(src, 'RADIO SILENCE', 150); }
  if (!flag('dump') && near(DUMP, 7)) { setFlag('dump'); award(src, 'FIRE SALE', 300); feed(src ? who(src) : 'Someone', ' blew up the fuel dump'); heat(1.2); const run = game.run; for (let i = 0; i < 5; i++) setTimeout(() => { if (!game.on || game.run !== run || game.phase !== 'play') return; const q = V(DUMP.x + rand(-4, 4), 1, DUMP.z + rand(-4, 4)); hostBoom(q, src?.id, 'dynamite'); }, 140 + i * 230); }
}
function fenceGone(i) { const f = fences[i]; if (f && Math.abs(f.x - RAG.x) < 0.5 && Math.abs(f.z - RAG.z) < 7 && !flag('trail')) { setFlag('trail'); if (mainOut().id === 'trail') needDone(null); } }
function missionAct(p, m) {   // host side of everything you hold F for
  const i = m.i | 0, near = (o, r = 3.4) => Math.hypot(o.x - p.pos.x, o.z - p.pos.z) < r; if (!p.bot) p.sus = Math.max(p.sus, 1.4);
  if (m.a === 'ledger' && !flag('ledger') && near(DESK)) { setFlag('ledger'); award(p, 'LIGHT READING', 250); feed(who(p), ' took the ledger'); } if (m.a === 'radio' && !flag('radio') && near(RADIO)) { setFlag('radio'); award(p, 'RADIO SILENCE', 150); noise(p.pos, 9, 'odd', p); }
  if (m.a === 'snip' && fences[i]?.alive && near(fences[i], 4)) { cast({ t: 'fence', i, q: 1 }); fenceGone(i); clues.push({ k: 'fence', x: fences[i].x, z: fences[i].z, seen: false }); award(p, 'SNIP SNIP', 25); }
  if (m.a === 'spike' && mainOut().id === 'plane' && near(FLAK, 4.4)) { needDone(p); noise(p.pos, 12, 'odd', p); } if (m.a === 'chain' && mainOut().id === 'boat' && near(CHAIN, 4.4)) { needDone(p); noise(p.pos, 9, 'odd', p); }
  if (m.a === 'grab' && fuelM[i] && !fuelM[i].by && !fuelM[i].used && near(fuelM[i].m.position)) cast({ t: 'fuel', i, by: p.id }); if (m.a === 'putdown') { const k = fuelM.findIndex((f) => f.by === p.id); if (k >= 0) cast({ t: 'fuel', i: k, by: 0, p: [r2(p.pos.x), 0, r2(p.pos.z)] }); } if (m.a === 'pour') { const k = fuelM.findIndex((f) => f.by === p.id); if (k >= 0 && near(TRUCK, 7)) { cast({ t: 'fuel', i: k, by: 0, used: 1 }); needDone(p); } }
  if (m.a === 'slap') { const q = players.get(m.i); if (q?.down && q !== p && d2(q.pos, p.pos) < 3.2) cast({ t: 'slapped', i: q.id, v: arr(V(rand(-1, 1) * 1.6, 1.3, rand(-1, 1) * 1.6)) }); return; } if (m.a === 'cls' || m.a === 'cap') { classAct(p, m); return; } if (m.a === 'stim' && !p.down) { p.hp = Math.min(100, p.hp + 60); p.regen = 0; cast({ t: 'fx', n: 'puff', p: arr(p.pos) }); } if (m.a === 'c4') c4All(p);
  if (m.a === 'shield') { p.sh = clamp(+m.v || 0, 0, 320); cast({ t: 'shield', i: p.id, v: p.sh }); } if (m.a === 'op' && game.op) opAct(p, m); if (m.a === 'exit') { const e = game.op ? game.op.exit : EXITS[i]; if (e && exitOpen(e) && Math.hypot(e.x - p.pos.x, e.z - p.pos.z) < 11 && !p.out) goneBy(p, e); } if (m.a === 'self' && p.down && canSelf(p)) { p.selfN = (p.selfN || 0) + 1; revive(p, null); feed(who(p), ' slapped themselves awake'); }
  if (m.a === 'fly') callFly(p); if (m.a === 'undress') blowCover(p, true);
}
const canSelf = (p) => (p.selfN || 0) < (hasSkill(p, 'second') ? 2 : 1) && ![...players.values()].some((q) => q !== p && !q.down && !q.out);
function goneBy(p, e) {
  const hum = humans().filter((q) => q !== p && !q.out); p.stats.alt = e.id === mainOut().id ? 0 : 1; if (!hum.length) { leave(e.id); return; } cast({ t: 'gone', i: p.id, e: e.id }); feed(who(p), ` left by the ${e.n.toLowerCase().replace(/^the /, '')}`); for (const n of pows) if (n.leader === p.id) n.leader = hum[0].id;
}
function callFly(p) { if (game.flyN <= 0 || game.flyT > 0) { if (!p.bot) tell(p.id, { t: 'toast', s: game.flyT > 0 ? 'It is already overhead' : 'The pilot has gone home' }); return; } game.flyN--; cast({ t: 'fly' }); feed(who(p), ' called in a flyover'); }
// each host step: timers and rules
function missionStep(dt) {
  if (game.flyT > 0) { game.flyT -= dt; if (game.flyT <= 0) for (const g of guards) if (g.act === 'lookup') g.act = ''; } const R = rule(); if (game.T > 1 && R.siren && !game.sirDone) { game.sirDone = 1; game.everSiren = true; game.waveT = 16; game.contactT = 0; cast({ t: 'siren', on: 1 }); }
  if (R.time && game.T > R.time) return failWith('OUT OF TIME'); if (R.quiet && game.loud) return failWith('TOO LOUD'); if (R.ghost && game.spotted) return failWith('SOMEBODY SAW YOU');
  modHost(dt); if (game.op) opStep(dt);
  for (const f of fuelM) if (f.by) { const p = players.get(f.by); if (!p || p.down || p.rag || p.out) cast({ t: 'fuel', i: fuelM.indexOf(f), by: 0, p: p ? [r2(p.pos.x), 0, r2(p.pos.z)] : [f.m.position.x, 0, f.m.position.z] }); }
}
function failWith(s) { if (game.failS) return; game.failS = s; const run = game.run; cast({ t: 'banner', a: s, b: game.mod?.k === 'con' ? 'The contract is off' : 'The escalation is off', c: RED }); setTimeout(() => { if (game.on && game.run === run && game.phase === 'play') finish(false); }, 2200); }
function onMissionKo(g, by, how) { if (g.plan.side !== undefined) sideWin(g.plan.side, by); if (game.op && g.plan.opI !== undefined && !opDone(g.plan.opI)) { setFlag('o' + g.plan.opI); award(by, 'TARGET DOWN', 300); } if (g.type === 'heavy') { cast({ t: 'flag', k: 'bosses', v: (game.fl.bosses || 0) + 1 }); if (by) by.stats.boss = (by.stats.boss || 0) + 1; } if (g.plan.cmd) { const q = escSt()?.goals.find((o) => o.k === 'cmd'); if (!q) { award(by, 'THE COMMANDANT', 150); return; } const pan = how === 'bonk' && by?.wp === 'mel' && by.load.mel === 'pan', ok = pan && (!q.dis || by.dis || by.wasDis); if (ok) setFlag('cmd'); else failWith(!pan ? 'WRONG KITCHENWARE' : 'NOT DRESSED FOR IT'); } }

// ---- events on every screen
function missionEvent(m) {
  const p = players.get(m.i);
  switch (m.t) {
    case 'flag': onFlag(m); break; case 'steam': { const g = guards[m.i]; if (g) g.rageT = 6; break; } case 'banner': banner(m.a, m.b || '', m.c || ORANGE); break;
    case 'fuel': { const f = fuelM[m.i]; if (!f) break; const was = players.get(f.by); if (was) was.carry = null; f.by = m.by || null; if (m.used) { f.used = true; f.m.visible = false; sfx('glug', V(TRUCK.x, 1, TRUCK.z)); } else if (m.by) { const q = players.get(m.by); if (q) { q.carry = m.i + 1; if (q === me) { L.reT = 0; me.rel = 0; toast('Heavy. Take it to the truck. E to put it down'); } } sfx('can', f.m.position); } else if (m.p) { f.m.position.set(m.p[0], 0, m.p[2]); f.m.rotation.set(0, rand(TAU), 0); sfx('can', f.m.position); } break; }
    case 'shield': if (p) { const old = p.sh || 0; p.sh = m.v; if (m.h) { sfx('clang', p.pos); if (p === me) camS.hit([-0.7, rand(-0.5, 0.5), rand(-0.8, 0.8)]); } if (old > 0 && m.v <= 0 && m.h) { sfx('crack', p.pos); word(p.char.pts[H], 'SHIELD BROKE!', '#ff9a5a'); burst(p.char.pts[PV], 18, 6, ['#93a8e0', '#59606a'], 0.16, 1); if (p === me) { L.shUp = false; toast('The boiler door gave up'); } } if (p === me) vmRefresh(); } break;
    case 'gone': if (p) { p.out = true; p.goneBy = m.e; p.rag = false; p.char.stopRag(); if (p === me) { banner('YOU MADE IT OUT', 'Watching the others now', LIME); document.body.classList.add('vout'); } } break;
    case 'fly': game.flyT = 12; flyA = 0; plane2(true); toast('Look up! Everybody else will'); sfx('plane'); break;
  }
}
let flyA = -1; const plane2 = (on) => { if (on) { plane.visible = true; } };
// ---- resetting the map for a new raid
let mapV = 0;
function resetBase() {
  ledgerM.visible = true; radioM.rotation.z = 0; radioM.position.y = 0; dumpG.visible = true; for (const s of dumpSolid) s.dead = false; wallPanel.visible = true; wallPanel.userData.solid.dead = false; chainM.visible = true; flakG.userData.top.rotation.x = 0; flakG.userData.top.position.y = 0; plane.visible = false; plane.rotation.set(0, 0, 0); plane.position.copy(plane.userData.home); flyA = -1; boat.position.copy(boat.userData.home); boat.rotation.set(0, 0, 0); truckIn.visible = false; truckIn.position.set(-3, 0, 12); truckIn.userData.solid.dead = true; bench.userData.cut.visible = true; barrier.rotation.z = 0; fuelM.forEach((f) => { f.by = null; f.used = false; f.m.visible = true; f.m.position.copy(f.home); f.m.rotation.set(0, 0, 0); }); for (const c of chutes.values()) scene.remove(c); chutes.clear(); mapV++;
}
// what someone who joins halfway needs to know
const baseState = () => ({ fl: game.fl, f: fuelM.map((f) => [f.by || 0, f.used ? 1 : 0, r2(f.m.position.x), r2(f.m.position.z)]), n: game.flyN });
function baseCatchUp(s) { if (!s) return; for (const k in s.fl) onFlag({ k, v: s.fl[k] }); s.f.forEach(([by, used, x, z], i) => { const f = fuelM[i]; f.used = !!used; f.m.visible = !used; f.m.position.set(x, 0, z); if (by) { f.by = by; const p = players.get(by); if (p) p.carry = i + 1; } }); game.flyN = s.n; }

// ===== Vehicles out: seats, boarding and the last ride =====
const FOOT = [[0, 0], [-1.2, 0.8], [1.2, 0.8], [0, 1.7]];
const curOut = () => outOf(game.leaveBy || game.plan?.out);
function rideG() { const o = curOut(); return o.id === 'truck' ? truck : o.id === 'boat' ? boat : o.id === 'plane' ? plane : null; }
function boardAt() { const o = mainOut(); return { truck: { x: TRUCK.x - 4, z: TRUCK.z + 2 }, boat: { x: -80, z: 30 }, plane: { x: 59.2, z: 87.6 } }[o.id] || { x: o.x, z: o.z }; }
function seatPos(i) {
  if (game.op && !game.op.exit.foot) return opSeat(game.op.vOut, i, game.op.exit.veh);
  const o = curOut(), v = i > 11; if (o.id === 'truck') return v ? V(truck.position.x + 1.6, 2.62, truck.position.z - 0.5) : V(truck.position.x - 2.85 + (i % 4) * 0.98, 1.17, truck.position.z - 0.72 + ((i / 4) | 0) * 0.72);
  if (o.id === 'boat') return v ? V(boat.position.x, boat.position.y + 1.2, boat.position.z - 3.3) : V(boat.position.x - 0.72 + (i % 3) * 0.72, boat.position.y + 0.86, boat.position.z - 2.2 + ((i / 3) | 0) * 1.3); if (o.id === 'plane') return V(plane.position.x - 1.6 + (i % 7) * 0.8, plane.position.y - 0.94, plane.position.z + (i < 7 ? -0.6 : 0.55)); return footPos(i + 4);
}
function footPos(i) { const o = curOut(), t = game.phase === 'leave' ? game.leaveT : 0, dir = o.vec || (o.id === 'gap' ? [0, -1] : [-1, 0]), a = -((i / 3) | 0) * 1.5 - (i % 3 === 1 ? 0.5 : 0) + t * 4.6, b = ((i % 3) - 1) * 1.3; return V(o.x + dir[0] * a + dir[1] * b, 0, o.z + dir[1] * a - dir[0] * b); }
function crewPos(p) { if (game.op && !game.op.exit.foot) return opSeat(game.op.vOut, 9 + (p.slot % 6), game.op.exit.veh); const o = curOut(), s = p.slot % 4; if (o.id === 'truck') { const q = [[1.7, 2.6, 0], [3, 1.65, 0.3], [-3.2, 1.9, 0.9], [-3.2, 1.9, -0.9]][s]; return V(truck.position.x + q[0], q[1], truck.position.z + q[2]); } if (o.id === 'boat') { const q = [[0, 0.86, 2.2], [0, 1.25, -3.8], [-0.6, 2.68, 1.2], [0.6, 2.68, 1.4]][s]; return V(boat.position.x + q[0], boat.position.y + q[1], boat.position.z + q[2]); } if (o.id === 'plane') { const q = [[-2.6, -0.94, 0.9], [1.4, -0.58, 7], [1.4, -0.58, -7], [-0.6, 1.5, 0]][s]; return V(plane.position.x + q[0], plane.position.y + q[1], plane.position.z + q[2]); } return footPos(s); }
const rideYaw = () => { if (game.op) { const v = game.op.exit.vec; return v ? Math.atan2(-v[0], -v[1]) : 0; } const o = curOut(); return o.id === 'boat' ? 0 : o.foot ? (o.id === 'gap' ? 0 : Math.PI / 2) : -Math.PI / 2; };
function leaveMove(dt) {
  if (game.op && !game.op.exit.foot) return opLeaveMove(dt);
  const o = curOut(), t = isHost() ? game.leaveT : (game.leaveT += dt), k = Math.max(0, t - 0.7), g = rideG();
  if (o.id === 'truck') { g.position.x = TRUCK.x + 1.7 * k * k; g.position.y = Math.abs(Math.sin(t * 13)) * 0.07; g.rotation.x = Math.sin(t * 9) * 0.02; if (Math.random() < 0.5) puff(V(g.position.x - 3.4, 0.4, g.position.z + rand(-0.8, 0.8)), rand(0.4, 0.9), '#f0cf86', 0.9, V(-1, 0.9, 0)); }
  if (o.id === 'boat') { g.position.z = 30 - 1.1 * k * k; g.position.y = -0.1 + Math.sin(t * 3) * 0.06; g.rotation.z = Math.sin(t * 2.2) * 0.05; g.rotation.x = 0.05 * Math.min(1, k); if (Math.random() < 0.6) puff(V(g.position.x + rand(-0.9, 0.9), 0.15, g.position.z + 4), rand(0.4, 0.8), '#d8f4ff', 0.7, V(0, 1.4, 1.2)); }
  if (o.id === 'plane') { const h = plane.userData.home; g.position.x = h.x + 2.4 * k * k; g.position.y = h.y + Math.max(0, k - 2.6) ** 2 * 2.6 + Math.abs(Math.sin(t * 15)) * 0.05 * (k < 2.6 ? 1 : 0); g.rotation.z = clamp((k - 2.4) * 0.16, 0, 0.26); planeProps.forEach((q) => (q.rotation.x += dt * 34)); if (k < 3 && Math.random() < 0.7) puff(V(g.position.x - 6, 0.4, g.position.z + rand(-3, 3)), rand(0.6, 1.2), '#f0cf86', 0.9, V(-3, 0.9, 0)); }
}
function leaveCam() { if (game.op && !game.op.exit.foot) return opLeaveCam(); if (game.op) { const e = game.op.exit, [a, b] = e.vec, run = game.leaveT * 3; camera.position.set(e.x - a * 9 + b * 6, 7, e.z - b * 9 - a * 6); camera.lookAt(e.x + a * run, 1.2, e.z + b * run); return 58; } const o = curOut(), k = clamp(game.leaveT / 5), g = rideG(); if (o.id === 'truck') { camera.position.set(lerp(66, 78, k), 2.1, 13.5); camera.lookAt(g.position.x + 1.5, 1.6, g.position.z); return 55; } if (o.id === 'boat') { camera.position.set(-73.4, lerp(2, 3.2, k), lerp(24, 8, k)); camera.lookAt(g.position.x, 1.1, g.position.z); return 58; } if (o.id === 'plane') { camera.position.set(lerp(66, 88, k), lerp(2.2, 3.4, k), 97); camera.lookAt(g.position.x, g.position.y + 0.4, g.position.z); return 60; } const d = o.id === 'gap' ? [0, -1] : [-1, 0]; camera.position.set(o.x + d[0] * 13 + d[1] * 5, 1.7, o.z + d[1] * 13 - d[0] * 5); const q = footPos(1); camera.lookAt(q.x, 1, q.z); return 52; }

// ===== Ways in =====
const lz = (p) => ({ x: (curOp ? curOp.ins.x : 0) + [0, -4.4, 4.6, -1.4, 2.4, -6.4][p.slot % 6], z: (curOp ? curOp.ins.z - 95 : 0) + [96, 92.6, 95, 101.6][p.slot % 4] });
function introStart() { const I = inOf(game.plan.in); game.intro = I.kind; for (const p of players.values()) { p.in = null; if (I.kind === 'walk' || (p !== me && !(p.bot && isHost()))) continue; p.in = { k: I.kind, t: 0, st: 0, f: 0, v: V(), o: 0 }; p.vel.set(0, 0, 0); p.crouch = false; if (p === me) { me.yaw = I.kind === 'drop' ? Math.PI + 0.5 : I.kind === 'lift' ? 0 : I.kind === 'boat' ? -0.5 : Math.PI; me.pitch = 0; } } truckIn.visible = I.kind === 'lift' || game.intro === 'lift'; if (I.kind === 'drop' || (I.kind === 'ride' && curOp?.def.in.veh === 'heli')) sfx('plane'); }
const inAir = (p) => !!p.in || ['ride', 'brace', 'rope', 'fall', 'chute', 'lie'].includes(p.act);
function introVehicles(dt) {   // the vehicles themselves run on the shared mission clock
  const T = game.T; skyStep(dt);
  if (game.intro === 'boat') { const q = clamp(T / 9); boat.position.set(boat.userData.home.x, -0.1 + Math.sin(T * 2) * 0.05, lerp(96, 30, 1 - (1 - q) ** 2)); boat.rotation.z = Math.sin(T * 1.6) * 0.03 * (1 - q); }
  if (game.intro === 'lift') { const z = T < 4 ? lerp(84, 63.5, smooth(T / 4)) : T < 6 ? 63.5 : lerp(63.5, 12, smooth(clamp((T - 6) / 5.5))); truckIn.visible = true; truckIn.position.set(T < 6 ? 0.6 : lerp(0.6, -3, clamp((T - 9.5) / 2)), Math.abs(Math.sin(T * 12)) * (T > 4 && T < 6 ? 0.02 : T < 11.5 ? 0.05 : 0), z); barrier.rotation.z = -1.2 * smooth(clamp((T - 4.6) / 1)) * (1 - smooth(clamp((T - 9) / 1.4))); if (T > 11.6) truckIn.userData.solid.dead = false; }
  if (flyA >= 0) { flyA += dt; const q = flyA / 7; plane.visible = true; plane.position.set(lerp(-190, 190, q), 24 + Math.sin(q * Math.PI) * -7, lerp(-20, 12, q)); plane.rotation.set(Math.sin(flyA * 1.4) * 0.35, -0.08, 0); planeProps.forEach((p) => (p.rotation.x += dt * 40)); if (q >= 1) { flyA = -1; plane.rotation.set(0, 0, 0); plane.position.copy(plane.userData.home); plane.visible = flag('need') && mainOut().id === 'plane'; } }
  if (flag('need') && mainOut().id === 'plane' && flyA < 0 && game.phase === 'play') planeProps.forEach((q) => (q.rotation.x += dt * 14)); if (waterTex) waterTex.offset.y += dt * 0.09;
}
function introEnd(p, soft, here) { const I = inOf(game.plan.in), k = p.in?.k, hop = p.in?.st === 7; p.in = null; p.act = ''; p.air = false; if (hop) safeLand(p); else if (k !== 'drop' && !here) { const s = p.slot % 6; if (k === 'ride') { const c = startSpot(p.slot); p.pos.set(c[0], 0, c[1]); } else if (k === 'lift') p.pos.set(I.x - 3 + s * 1.3, 0, I.z + (s % 2) * 1.2); else if (k === 'boat') p.pos.set(-77 + s * 1.2, 0.3, 29 + (s % 2) * 1.8); else p.pos.set([18, 15, 21, 12.4, 13.7, 19.5][s], 0, -16.6 + (s % 2) * 0.6); safeLand(p); } p.vel.set(0, 0, 0); if (p === me) { L.ground = true; L.draw = 0.5; L.eye = soft ? 0.9 : 1.3; if (!here) { me.yaw = openYaw({ x: p.pos.x, z: p.pos.z, yaw: inOf(game.plan.in).yaw }); me.pitch = 0; } toastPlan(); } if (game.op) p.start = p.pos.clone(); }
function toastPlan() { banner(game.op ? game.op.def.n.toUpperCase() : game.esc ? escOf().n.toUpperCase() : 'OFF THE BOOKS', game.op ? game.op.def.brief : game.esc ? escSt().t : 'Get everyone home', ORANGE); }
// one player's arrival. mine: you, with keys. Otherwise a squadmate who knows what to do
function introStep(p, dt, mine) {
  const s = p.in, K = inp.k; s.t += dt; p.air = false; p.sprint = p.crouch = p.slide = p.dive = false; p.vel.set(0, 0, 0); if (mine) { if (K.has('KeyF') || inp.use) { s.f += dt; if (s.f > 0.7) { if (s.k === 'drop') { const l = lz(p); p.pos.set(l.x, 0, l.z); } introEnd(p); return; } } else s.f = 0; }
  if (s.st !== 4 && (['ride', 'boat', 'lift'].includes(s.k) || s.st === 0 && s.k === 'drop')) { rideStep(p, s, dt, mine); return; }
  if (s.k === 'bunk') { p.act = 'lie'; p.pos.set([18, 15, 21, 12, 13.5, 19.5][p.slot % 6], 0.62, -19.4); if (mine) { me.pitch = damp(me.pitch, 0, 1, dt); } if (s.t > 4.2) introEnd(p, true); return; }
  if (s.st === 4) {   // three quick steps and out of the door
    s.h += dt / 0.42; const k = Math.min(1, s.h), g = skyModel().position; p.act = 'brace'; p.pos.set(g.x + lerp(s.a.x, s.b.x, k), g.y + lerp(s.a.y, s.b.y, k), g.z + lerp(s.a.z, s.b.z, k)); if (k >= 1) { s.st = 1; s.v.set(22, 1, -7); if (mine) { sfx('yelp', p.pos, 1 + me.slot * 0.15); sfx('wind'); camS.hit([-3, 0, 3]); s.o = game.T; } } return;
  }
  let ix = 0, iz = 0; if (mine) { const mx = (K.has('KeyD') ? 1 : 0) - (K.has('KeyA') ? 1 : 0) + inp.jx, mz = (K.has('KeyS') ? 1 : 0) - (K.has('KeyW') ? 1 : 0) + inp.jy, c = Math.cos(p.yaw), n = Math.sin(p.yaw); ix = mx * c + mz * n; iz = -mx * n + mz * c; } else { const l = lz(p); ix = clamp((l.x - p.pos.x) / 8, -1, 1); iz = clamp((l.z - p.pos.z) / 8, -1, 1); p.yaw = dampAng(p.yaw, Math.atan2(-ix, -iz), 2, dt); }
  if (s.st === 1) { p.act = 'fall'; const dive = mine && me.pitch < -0.9 ? 1.25 : 1; s.v.y = damp(s.v.y, -31 * dive, 0.9, dt); s.v.x = damp(s.v.x, ix * 15, 1.1, dt); s.v.z = damp(s.v.z, iz * 15, 1.1, dt); if (p.pos.y < 40 || (mine && p.pos.y < 88 && K.has('Space') && !L.spH2)) { s.st = 2; if (mine) { sfx('chute'); camS.hit([4, 0, rand(-3, 3)]); shake = Math.max(shake, 0.5); } else sfx('chute', p.pos); s.v.y = -14; } if (mine) L.noise = 0; }
  else { p.act = 'chute'; const flare = mine ? K.has('Space') && !L.spH2 : p.pos.y < 4; if (flare && p.pos.y < 9) s.fl = true; s.v.y = damp(s.v.y, s.fl ? -2.2 : -6.8, s.fl ? 5 : 1.8, dt); s.v.x = damp(s.v.x, ix * 7.6, 1.5, dt); s.v.z = damp(s.v.z, iz * 7.6, 1.5, dt); }
  if (mine) L.spH2 = K.has('Space'); p.pos.addScaledVector(s.v, dt); { const m = Math.max(0, p.pos.y - 6) * 0.9; for (const [q, lo, hi] of [['x', BOUNDS.x0, BOUNDS.x1], ['z', BOUNDS.z0, BOUNDS.z1]]) { if (p.pos[q] < lo - m) { p.pos[q] = damp(p.pos[q], lo - m, 6, dt); s.v[q] = Math.max(s.v[q], 3); } else if (p.pos[q] > hi + m) { p.pos[q] = damp(p.pos[q], hi + m, 6, dt); s.v[q] = Math.min(s.v[q], -3); } } }
  let fy = 0; for (const q of solidsNear(p.pos.x, p.pos.z, 0.4)) if (!q.dead && p.pos.x > q.x0 - 0.3 && p.pos.x < q.x1 + 0.3 && p.pos.z > q.z0 - 0.3 && p.pos.z < q.z1 + 0.3 && q.y1 <= p.pos.y + 1 - s.v.y * dt && !(q.noClimb && q.see === false && q.y1 === 9)) fy = Math.max(fy, q.y1);
  if (p.pos.y <= fy) { p.pos.y = fy; const v = s.v.clone(), soft = s.fl; p.in = null; p.act = ''; p.vel.set(0, 0, 0); p.pos.x = clamp(p.pos.x, BOUNDS.x0, BOUNDS.x1); p.pos.z = clamp(p.pos.z, BOUNDS.z0, BOUNDS.z1); safeLand(p); sfx(soft ? 'land' : 'thud', p.pos, 1); puff(p.pos.clone().setY(fy + 0.2), 1, '#f0cf86', 0.7, V(0, 0.8, 0)); chuteDrop(p); if (mine) { L.ground = true; if (soft) { toHost({ t: 'act', a: 'flare' }); L.eye = 0.7; } else { myRag(V(v.x * 0.7, 2.2, v.z * 0.7)); toHost({ t: 'flop', v: [r2(v.x * 0.7), 2.2, r2(v.z * 0.7)] }); } setTimeout(() => game.on && game.phase === 'play' && toastPlan(), 700); } else if (Math.random() < 0.5) { cast({ t: 'knock', k: 'p', i: p.id, v: arr(V(v.x * 0.6, 2.4, v.z * 0.6)) }); setTimeout(() => players.get(p.id) === p && game.on && say(p, pick(['Nailed it', 'Is everyone else also upside down?', 'I meant to do that'])), 1400); } }
}
// parachutes, in your colour
const chutes = new Map(), chuteGeo = (c) => cached('chute' + c, () => { const b = new Build(3); b.t(TX.cloth); for (let i = 0; i < 10; i++) { const a = (i / 10) * TAU, g = new THREE.SphereGeometry(2.9, 2, 5, a, TAU / 10 + 0.01, 0, 1.35); b.add(g, i % 2 ? c : '#fff6dc', mat4(0, 0, 0, { sy: 0.72 }), { jit: 0.02 }); b.t(TX.flat).cyl(Math.cos(a) * 1.35, -1, Math.sin(a) * 1.35, 0.012, 0.012, 3.4, '#fff6dc', { seg: 3, rx: Math.sin(a) * 0.8, rz: -Math.cos(a) * 0.8 }).t(TX.cloth); } return b.geo(); });
const chuteMat = retro(new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }));
function chuteStep(dt) { for (const p of players.values()) { const on = p.act === 'chute' && !p.rag; let c = chutes.get(p.id); if (on && !c) { c = new THREE.Mesh(chuteGeo(p.look?.wrap ? PAINTS[p.look.wrap][0] : p.color), chuteMat); c.castShadow = true; c.frustumCulled = false; c.scale.setScalar(0.1); scene.add(c); chutes.set(p.id, c); } if (!c || c.userData.t) continue; if (on) { c.scale.setScalar(damp(c.scale.x, 1, 6, dt)); c.position.set(p.pos.x, p.pos.y + 3.9, p.pos.z); c.rotation.set((p.in?.v.z || 0) * 0.03, 0, -(p.in?.v.x || 0) * 0.03); } else chuteDrop(p); } for (const [k, c] of chutes) if (c.userData.t) { c.userData.t -= dt; c.position.y = Math.max(0.2, c.position.y - dt * 2.4); c.scale.y = damp(c.scale.y, 0.08, 1.4, dt); c.scale.x = c.scale.z = damp(c.scale.x, 1.25, 1, dt); if (c.userData.t <= 0) { scene.remove(c); chutes.delete(k); } } }
function chuteDrop(p) { const c = chutes.get(p.id); if (c && !c.userData.t) c.userData.t = 5; }
