// ===== Versus modes. Same people, same guns, no teamwork =====
const MODES = {
  ffa: { n: 'Free-for-all', d: 'Everyone for themselves. First to 20 wins', lim: 20, time: 480 },
  gun: { n: 'Gun game', d: 'Every knockout hands you the next weapon. Finish with the salami', lim: 12, time: 600 },
  team: { n: 'Team scrap', d: 'Pans against Salamis. First team to 40', lim: 40, time: 480, teams: 1 },
  duel: { n: '1v1', d: 'Two fight, the rest heckle. Winner stays on. First to 5', lim: 5, time: 900, out: 1 },
  bullet: { n: 'Last bullet', d: 'One bullet each. A knockout earns another. Three lives', lim: 0, time: 420, out: 1, lives: 3 },
};
const TWISTS = { none: { n: 'None', d: 'Just the basics' }, big: { n: 'Big heads', d: 'Easier to hit, harder to respect' }, moon: { n: 'Low gravity', d: 'Jumps go on forever' }, boom: { n: 'Endless dynamite', d: 'It never runs out. Sorry' } };
const LADDER = ['colt', 'carbine', 'thompson', 'double', 'ak', 'wheel', 'thumper', 'p90', 'm60', 'scar', 'arctic', 'mini', 'bow', 'katana', 'salami'];
const TEAMS = [['Team Pan', '#ffb81c'], ['Team Salami', '#ff5a8a']], RIVALS = ['Doug', 'Big Steve', 'Peaches', 'Gravy', 'Aunt Carol', 'Pickle', 'Lil Dave'];
const VD = [{ react: 0.85, err: 0.2, turn: 4.4, head: 0.04, mv: 0.84, fire: 0.45, slide: 0.08 }, { react: 0.55, err: 0.125, turn: 6.4, head: 0.1, mv: 0.94, fire: 0.65, slide: 0.24 }, { react: 0.33, err: 0.068, turn: 9.5, head: 0.2, mv: 1, fire: 0.92, slide: 0.42 }, { react: 0.2, err: 0.038, turn: 14, head: 0.32, mv: 1.05, fire: 1.1, slide: 0.6 }];
// how long a match runs: the clock, the score to reach, the lives and the gun ladder all stretch together
const LENGTHS = { quick: { n: 'Quick', k: 0.5 }, std: { n: 'Normal', k: 1 }, long: { n: 'Long', k: 2 }, mara: { n: 'Marathon', k: 3 } };
const ladderFor = (len) => (len === 'quick' ? ['colt', 'carbine', 'thompson', 'trench', 'm60', 'pan', 'salami'] : LADDER.flatMap((w) => (w === 'salami' ? [w] : Array(LENGTHS[len]?.k || 1).fill(w))));
const RULES = {};
function vsRules(v) {
  const id = LENGTHS[v?.len] ? v.len : 'std', key = v.mode + id;
  if (!RULES[key]) { const M = MODES[v.mode], k = LENGTHS[id].k; RULES[key] = { ...M, time: M.time * k, lim: v.mode === 'gun' ? ladderFor(id).length : Math.round(M.lim * k), lives: M.lives ? { quick: 2, std: 3, long: 5, mara: 7 }[id] : 0 }; }
  return RULES[key];
}
const lengthText = (v) => { const R = vsRules(v); return `${R.time / 60 | 0} minutes at most, ` + (v.mode === 'bullet' ? `${R.lives} lives each` : v.mode === 'gun' ? `${R.lim} knockouts to finish` : `first to ${R.lim}`); };
const vsM = () => vsRules(game.vs), isFoe = (a, b) => a !== b && (!vsM().teams || a.team !== b.team), inPlay = (p) => !p.down && !p.out && !p.rag;
const cleanVs = (v) => ({ mode: MODES[v?.mode] ? v.mode : 'ffa', map: ARENAS[v?.map] ? v.map : 'market', twist: TWISTS[v?.twist] ? v.twist : 'none', len: LENGTHS[v?.len] ? v.len : 'std', bots: clamp(v?.bots ?? 5, 0, 7) | 0 });
function vsRoster(r) {   // humans first, then rivals until the room is as full as you asked for
  const out = r.filter((q) => !q.bot), v = cleanVs(prof.vs), want = v.mode === 'duel' ? Math.max(2, out.length) : Math.min(8, out.length + v.bots), used = new Set(out.map((q) => q.slot)), g = Object.keys(WEAPONS).filter((w) => WEAPONS[w].slot === 'pri' && !WEAPONS[w].lob && (WEAPONS[w].lvl || 1) <= Math.max(5, level() + 3));
  for (let s = 0; s < 8 && out.length < want; s++) if (!used.has(s)) { const w = pick(g); out.push({ id: 'b' + s, slot: s, name: RIVALS[(s + 6) % 7], bot: 1, role: 'assault', lean: 'stick', sk: 0, load: cleanLoad({ pri: { w, p: { sight: w === 'springfield' ? 'scope' : 'irons', paint: pick(['olive', 'sky', 'brick', 'sand']) } } }) }); }
  return out;
}
function startVersus(m) {
  const v = cleanVs(m.v); clearMission(v.map); game.vs = { mode: v.mode }; evReset(); carReset(); sideReset(); homeReset(); dogReset(); game.vs = { ...v, pre: 3.4, left: vsRules(v).time, ts: [0, 0], over: 0, round: 0, queue: [], snack: 0, snackT: 6 }; Object.assign(game, { phase: 'play', T: 0, alert: 1, diff: clamp(m.d | 0, 0, 3) }); skyU.red.value = 0;
  m.r.forEach((r, i) => { const p = addPlayer(r); p.team = MODES[v.mode].teams ? i % 2 : -1; if (MODES[v.mode].teams) { p.color = TEAMS[p.team][1]; p.char.dispose(); p.char = null; vsBody(p); } if (v.twist === 'big') p.char.headK = 1.65; Object.assign(p, { sc: 0, kn: 0, d: 0, lv: 0, lives: vsRules(v).lives || 0, out: false, prot: 0, streak: 0, br: null, spec: null }); });
  localReset(); hudReset(); if (isHost()) { if (v.mode === 'duel') { const l = [...players.values()]; game.vs.queue = l.slice(2).map((p) => p.id); l.forEach((p, i) => (p.out = i > 1)); vsDuelGun(); } for (const p of players.values()) vsSpawn(p, true); }
  if (v.mode === 'range') game.vs.pre = 0; vsArm(me); vsHudReset(); snackShow(false);
}
function vsBody(p) { const c = new Char({ look: p.look, outfit: 'p' + p.slot, color: p.color, skin: SKINS[p.slot], face: p.slot, weapon: p.load.pri }); c.thud = (q, v) => { if (v > 0.12) sfx('thud', q); }; if (game.vs?.twist === 'big') c.headK = 1.65; p.char = c; }
const vsDuelGun = () => { const l = ['garand', 'carbine', 'thompson', 'grease', 'trench', 'springfield', 'bar', 'colt']; game.vs.gun = pick(l.filter((w) => w !== game.vs.gun)); };
// what someone holds right now, decided by the mode
function vsKit(p) { const v = game.vs, w = v.mode === 'gun' ? ladderFor(v.len)[Math.min(p.lv, ladderFor(v.len).length - 1)] : v.mode === 'duel' ? v.gun : v.mode === 'bullet' ? 'colt' : null; return w; }
function vsSetGun(p, w) {
  if (w) { const s = WEAPONS[w].slot, l = cleanLoad(p.load); if (s === 'mel') l.mel = w; else l[s] = { w, p: { ...defParts(), sight: w === 'springfield' ? 'scope' : 'irons', paint: p.load.pri.p.paint } }; p.load = l; p.wp = s; p.only = s; } else { p.only = null; p.wp = 'pri'; } p._sg = null;
  if (p.bot) { const W = statOf(p); p.br && (p.br.am = W.mag || 0); }
}
function vsArm(p, refill = true) {   // your own hands
  if (p !== me) return; const v = game.vs, W = statOf(me); if (refill) for (const s of ['pri', 'sec']) { const G = gunStats(me.load[s]); L.am[s] = v.mode === 'bullet' ? [s === 'sec' ? 1 : 0, 0] : [G.mag, G.res]; } L.lk = LETHAL[me.load.leth] ? me.load.leth : 'dynamite'; L.tk = TACT[me.load.tact] ? me.load.tact : 'can'; L.bag = {}; L.pops = WEAPONS[me.load.mel].pop || 0; L.plates = 0; L.leth = v.twist === 'boom' ? 99 : ['gun', 'duel', 'bullet'].includes(v.mode) ? 0 : 1; L.tact = ['gun', 'bullet'].includes(v.mode) ? 0 : 1; L.reT = 0; L.cyc = 0; L.draw = 0.3; inp.fire = false; vmRefresh(); return W;
}
// ---- spawning: far from trouble, out of sight
// plus open ground all over the map, so you never come back in the same few places
function vsSpots() {
  if (arena.spotsV === navVersion) return arena.K.spawns2; arena.spotsV = navVersion; const K = arena.K, [hw, hd] = arena.half, out = K.spawns.map((s) => ({ ...s, own: 1 })), f = flow(K.spawns[0].x, K.spawns[0].z);
  const bad = (x, z) => K.belts.some((b) => x > b.x0 - 1 && x < b.x1 + 1 && z > b.z0 - 1 && z < b.z1 + 1) || inSlick(x, z) || (K.mill && Math.abs(z - K.mill.z) < 2.5 && Math.abs(x) < K.mill.R + 1);
  for (let z = -hd + 2; z < hd - 1; z += 1.5) for (let x = -hw + 2; x < hw - 1; x += 1.5) { if (!openAt(x, z, 0.7) || f[cell(x, z)] === 65535 || bad(x, z) || out.some((s) => Math.hypot(s.x - x, s.z - z) < 4)) continue; out.push({ x, z, yaw: Math.atan2(x, z), team: -1 }); }
  return (K.spawns2 = out.filter((s) => openAt(s.x, s.z, 0.4)));
}
function vsSpot(p) {
  const foes = [...players.values()].filter((q) => isFoe(q, p) && !q.down && !q.out && q.placed), v = vsM(), start = game.T < 1, all = vsSpots(), pool = start && v.teams ? all.filter((s) => s.own && s.team === p.team) : all; let best = null, bs = -1e9; p.spots ||= [];
  for (const s of pool.length ? pool : all) {
    let sc = Math.random() * 7, near = 60; for (const f of foes) { const d = Math.hypot(f.pos.x - s.x, f.pos.z - s.z); near = Math.min(near, d); if (d < 42 && canSee(_sa.set(s.x, 1.2, s.z), _sb.set(f.pos.x, f.pos.y + 1.2, f.pos.z))) { sc -= 22; if (Math.cos(Math.atan2(f.pos.x - s.x, f.pos.z - s.z) - f.yaw) > 0.5) sc -= 8; } }
    for (const q of players.values()) if (q !== p && q.placed && !q.down) { const d = Math.hypot(q.pos.x - s.x, q.pos.z - s.z); if (d < 1.6) sc -= 60; else if (v.teams && q.team === p.team && d < 14) sc += 3; }
    sc += Math.min(near, 26) * 1.3; if (near < 9) sc -= 40; const i = p.spots.findIndex((q) => Math.hypot(q.x - s.x, q.z - s.z) < 6); if (i >= 0) sc -= 16 - i * 3; if (s.usedT && game.T - s.usedT < 4) sc -= 14; if (sc > bs) { bs = sc; best = s; }
  }
  best ||= arena.K.spawns[0]; best.usedT = game.T; p.spots.unshift(best); p.spots.length = Math.min(4, p.spots.length); return best;
}
const _sa = V(), _sb = V(), VS_HP = 150, VS_BACK = 3;
// face the way that is open, leaning towards the middle, never a wall
function openYaw(s) { let b = s.yaw, bs = -1; for (let i = 0; i < 24; i++) { const a = (i / 24) * TAU, x = -Math.sin(a), z = -Math.cos(a); let r = 0; while (r < 16 && clearLine(s.x, s.z, s.x + x * (r + 1), s.z + z * (r + 1))) r++; const d = Math.cos(a - s.yaw), sc = Math.min(r, 14) + d * 3.4; if (sc > bs) { bs = sc; b = a; } } return b; }
function vsSpawn(p, first) { if (p.out) { p.placed = false; cast({ t: 'vout', i: p.id }); return; } const s = vsSpot(p); p.placed = true; if (p.next) { p.load = p.next; p.next = null; } p.down = false; p.hp = 100; p.hp = VS_HP; p.pl = game.vs.mode === 'duel' ? 100 : 50; p.prot = first ? 0 : 1.6; p.regen = 0; p.deadT = 0; p.streak = 0; vsSetGun(p, vsKit(p)); cast({ t: 'vspawn', i: p.id, p: [r2(s.x + rand(-0.3, 0.3)), 0, r2(s.z + rand(-0.3, 0.3))], y: r2(s.oy ??= openYaw(s)), l: p.load, w: p.only || 0, pl: p.pl, f: first ? 1 : 0 }); if (p.bot) p.br = null; }
function onSpawn(m) {
  const p = players.get(m.i); if (!p) return; p.load = cleanLoad(m.l); vsSetGun(p, 0); if (m.w) { p.only = m.w; p.wp = m.w; } p._sg = null; p.out = false; p.down = false; p.rag = false; p.hp = VS_HP; p.pl = m.pl; p.air = p.slide = p.dive = p.crouch = false; p.pos.set(m.p[0], m.p[1], m.p[2]); p.tpos.copy(p.pos); p.last.copy(p.pos); p.vel.set(0, 0, 0); p.yaw = p.tyaw = m.y; p.char.stopRag(); p.char.blend = 0; p.char.hatM.visible = true; p.buf = null; if (!m.f) { puff(V(p.pos.x, 0.8, p.pos.z), 1, p.color, 0.4, V(0, 1, 0), true); sfx('page', p.pos); }
  if (p === me) { L.dead = null; L.spec = null; const keep = [L.plates]; Object.assign(L, newL()); void keep; meUp(true); me.pos.set(m.p[0], m.p[1], m.p[2]); me.yaw = m.y; me.pitch = 0; vsArm(me); }
}
// ---- hits
function vsHit(p, m) { const o = players.get(m.i), W = statOf(p); if (!o || !W.dmg || o.down || o.out || !isFoe(p, o) || p.down || p.out || game.vs.over) return; const dd = o.pos.distanceTo(p.pos), fall = lerp(1, 0.5, clamp((dd - W.range) / W.range)), n = clamp(m.n | 0 || 1, 1, W.pellets || 1); vsHurt(o, game.vs.mode === 'bullet' ? 999 : W.dmg * n * fall * (m.h ? W.head : 1), p, m.h ? 'head' : 'shot', p.pos, vec(m.d)); }
function vsHurt(p, dmg, by, how, from, dir) {
  const v = game.vs; if (p.down || p.out || v.over || v.pre > 0 || (p.prot > 0 && by !== p)) return; if (by && by !== p) by.prot = 0; p.regen = 4.5; p.stats.hurt += dmg; if (by) p.lastBy = by.id; const b = Math.ceil(p.pl / 50), a = Math.min(p.pl, dmg); p.pl -= a; dmg -= a; const n = Math.ceil(p.pl / 50); p.hp -= dmg; if (p.bot && by && p.br) { p.br.alarm = { x: by.pos.x, z: by.pos.z, t: 1.4 }; }
  if (by && !by.bot && by !== p) tell(by.id, { t: 'hitm', k: p.hp <= 0 ? 'kill' : n < b ? 'break' : how === 'head' ? 'head' : a > 0 ? 'armor' : 'body' }); if (!p.bot) tell(p.id, { t: 'hurt', d: dmg, p: from && arr(from), q: 0, hp: Math.max(0, p.hp), pl: p.pl, b: n < b ? 1 : 0 });
  if (p.hp > 0) { const d = dir || (from ? V().subVectors(p.pos, from) : V(0, 0, 1)); cast({ t: 'flin', k: 'p', i: p.id, f: arr(d.setY(0).normalize().multiplyScalar(1.1)) }); return; } vsKill(p, by && by !== p ? by : null, how, from, dir, by === p);
}
function vsKill(p, by, how, from, dir, self) {
  const v = game.vs, M = vsM(); p.hp = 0; p.down = true; p.placed = false; p.deadT = 0; p.d++; p.streak = 0; const w = by ? gunOf(by).w : null, melee = how === 'bonk', boomK = how === 'boom', d = (dir || (from ? V().subVectors(p.pos, from) : V(rand(-1, 1), 0, rand(-1, 1)))).clone().setY(0).normalize();
  const f = boomK ? 13 : melee ? (w === 'pan' ? 11 : 7) : w === 'trench' ? 9 : 4.5; cast({ t: 'knock', k: 'p', i: p.id, v: arr(d.multiplyScalar(f).setY(boomK ? 9 : melee ? 6 : 3.4)), dn: 1, hat: how === 'head' || melee ? 1 : 0, n: melee ? (w === 'pan' ? 'clang' : w === 'salami' ? 'slap' : 'bonk') : how === 'head' ? 'bonk' : 0 }); cast({ t: 'drop', p: arr(p.pos), l: 3 }); { const near = [...players.values()].filter((q) => q.bot && inPlay(q) && q !== p && q.pl < 100 && d2(q.pos, p.pos) < 2.5)[0]; if (near) near.pl = Math.min(100, near.pl + 50); }
  if (by) {
    by.kn++; by.streak++; by.stats.ko++; if (melee) by.stats.bonk++; if (how === 'head') by.stats.hats++; by.hp = Math.min(VS_HP, by.hp + (v.mode === 'duel' ? 0 : 45)); if (!by.bot) tell(by.id, { t: 'vheal', hp: by.hp }); feed(who(by), ` ${melee ? (w === 'pan' ? 'panned' : w === 'salami' ? 'salamied' : 'bonked') : boomK ? 'launched' : how === 'head' ? 'dinged' : 'dropped'} `, who(p)); award(by, by.streak >= 5 ? 'ON FIRE x' + by.streak : by.streak >= 3 ? 'STREAK x' + by.streak : melee ? 'BONK' : how === 'head' ? 'DING' : boomK ? 'TO THE MOON' : 'KNOCKOUT', 50 + Math.min(100, (by.streak - 1) * 10));
    if (by.streak === 5) cast({ t: 'toast', s: `${by.name} is on fire` });
    if (v.mode === 'gun') { if (melee && WEAPONS[LADDER[by.lv]].cls !== 'melee') { if (p.lv > 0) { p.lv--; p.sc = p.lv; feed(who(p), ' lost a weapon'); } } by.lv++; by.sc = by.lv; const L2 = ladderFor(v.len); if (by.lv < L2.length) { vsSetGun(by, L2[by.lv]); cast({ t: 'vgun', i: by.id, w: L2[by.lv] }); } } else { by.sc++; if (M.teams) v.ts[by.team]++; } if (v.mode === 'bullet') { by.shots = Math.min(3, (by.shots || 0) + 1); cast({ t: 'vammo', i: by.id }); if (by.br) by.br.am++; }
  } else { feed(who(p), self ? ' launched themselves' : ' had an accident'); if (v.mode === 'ffa') p.sc = Math.max(0, p.sc - 1); }
  if (M.lives) { p.lives--; if (p.lives <= 0) { p.out = true; feed(who(p), ' is out'); } } cast({ t: 'vk', i: p.id, b: by?.id || 0, w: boomK ? 'dynamite' : w || 0 });
  if (v.mode === 'duel' && !v.next) v.next = { t: 2.6, lose: p.id }; vsCheck(by);
}
function vsCheck(by) {
  const v = game.vs, M = vsM(), all = [...players.values()]; let win = null; if (M.teams) { const t = v.ts.findIndex((n) => n >= M.lim); if (t >= 0) win = { team: t }; } else if (v.mode === 'bullet') { const l = all.filter((p) => !p.out); if (l.length <= 1 && all.length > 1) win = { id: (l[0] || by || all[0]).id }; } else if (by && by.sc >= M.lim) win = { id: by.id };
  if (win) vsFinal(win);
}
function vsFinal(win) { const v = game.vs; if (v.over) return; v.over = 2.6; v.win = win; cast({ t: 'vfinal' }); }
function vsEnd() {
  const v = game.vs, M = vsM(), all = [...players.values()].sort((a, b) => b.sc - a.sc || b.kn - a.kn || a.d - b.d); let win = v.win; if (!win) win = M.teams ? { team: v.ts[0] === v.ts[1] ? -1 : v.ts[0] > v.ts[1] ? 0 : 1 } : v.mode === 'bullet' ? { id: all.slice().sort((a, b) => b.lives - a.lives || b.kn - a.kn)[0].id } : { id: all[0].id };
  const T = [['k', 'KNOCKOUT ARTIST', (p) => `${p.kn} knockouts`], ['d', 'FLOOR INSPECTOR', (p) => `Went down ${p.d} times`], ['bonk', 'BONK ENTHUSIAST', (p) => `${p.stats.bonk} by hand`], ['shots', 'SPRAY AND PRAY', (p) => `${p.stats.shots} shots`], ['hats', 'DING DONG', (p) => `${p.stats.hats} to the head`], ['air', 'FREQUENT FLYER', (p) => `${Math.round(p.stats.air)} m in the air`], ['slide', 'KNEE PADS SOLD SEPARATELY', (p) => `${p.stats.slide || 0} slides`]], val = (p, k) => (k === 'k' ? p.kn : k === 'd' ? p.d : p.stats[k] || 0), a = {}; const spare = ['CARDIO DAY', 'MORAL SUPPORT', 'ALSO HERE', 'WAS IN THE BATHROOM', 'BLAMES THE LAG', 'DECORATIVE', 'WARMING UP', 'TOURIST'];
  for (const [k, n, f] of T) { const l = all.filter((p) => !a[p.id] && val(p, k) > (k === 'shots' ? 30 : 1)).sort((x, y) => val(y, k) - val(x, k)); if (l[0]) a[l[0].id] = [n, f(l[0])]; } for (const p of all) a[p.id] ||= [spare.splice((Math.random() * spare.length) | 0, 1)[0] || 'PRESENT', `${p.kn} up, ${p.d} down`];
  cast({ t: 'vend', mode: v.mode, map: v.map, win, ts: v.ts, d: game.diff, T: Math.round(game.T), l: all.map((p) => ({ i: p.id, n: p.name, s: p.slot, c: p.color, sc: v.mode === 'bullet' ? p.lives : p.sc, k: p.kn, d: p.d, tm: p.team, a: a[p.id][0], y: a[p.id][1], ld: p.load, xp: Math.round((p.stats.xp + ((win.id ? win.id === p.id : win.team === p.team) ? 400 : 120)) * D().xp) })) });
}
// ---- events every screen handles
function vsEvent(m) {
  const p = players.get(m.i);
  switch (m.t) {
    case 'vspawn': onSpawn(m); break;
    case 'vout': if (p) { p.out = true; p.placed = false; p.pos.set(0, -40, 0); p.tpos.copy(p.pos); p.rag = false; p.char.stopRag(); if (p === me) { me.down = false; me.rag = false; L.dead = null; } } break;
    case 'vk': { if (p === me) L.dead = { by: m.b, w: m.w, t: 0 }; if (p) p.down = true; const b = players.get(m.b); if (b === me) sfx('xp'); break; }
    case 'vheal': me.hp = m.hp; break;
    case 'vgun': if (p) { if (!isHost()) vsSetGun(p, m.w); if (p === me) { vsArm(me); toastSmall(WEAPONS[m.w].name); sfx('unlock'); } } break;
    case 'vammo': if (p === me) { L.am.sec[0] = Math.min(3, L.am.sec[0] + 1); toastSmall('+1 bullet'); sfx('clip'); } break;
    case 'drop': drop(vec(m.p), game.vs?.mode === 'bullet' || game.vs?.mode === 'gun' ? 0 : m.l); break;
    case 'vsnack': snackShow(!!m.on); if (!m.on && p) { sfx('unlock', p.pos); if (p === me) { me.hp = VS_HP; me.pl = Math.min(100, (me.pl || 0) + 50); toast('Snack break! Full health and a plate'); } } break;
    case 'vfinal': game.slowT = 1.5; sfx('sync'); banner('THAT IS THE GAME', 'One last look', GOLD); break;
    case 'vend': endVersus(m); break;
  }
}
// ---- the snack: a glowing sandwich in the middle that everyone wants
let snackM = null; const SNACK = { market: [0, 0, 4.1], noodle: [0, 0, -4.6], golf: [0, 0, 0] };
function snackShow(on) { if (!snackM) { const b = new Build(9); b.t(TX.cloth).box(0, 0, 0, 0.62, 0.1, 0.62, '#ffe0a0').box(0, 0.34, 0, 0.62, 0.12, 0.62, '#f5c46a').t(TX.leaf).box(0, 0.09, 0, 0.7, 0.06, 0.7, '#6fe04a').t(TX.flat).box(0, 0.16, 0, 0.6, 0.08, 0.6, '#ff5a4a').box(0, 0.23, 0, 0.68, 0.05, 0.68, '#ffd52e').cyl(0, 0.5, 0, 0.02, 0.02, 0.3, '#fff').ball(0, 0.64, 0, 0.07, '#7be03a'); snackM = b.mesh(MAT.prop); const g = glow('#ffe05a', 2.4, 0.7); g.position.y = 0.2; snackM.add(g); scene.add(snackM); } snackM.visible = on; if (game.vs) game.vs.snack = on ? 1 : 0; if (on && game.vs) { const s = SNACK[game.vs.map]; snackM.position.set(s[0], 0.8, s[2]); if (game.T > 1) toast('A sandwich has appeared'); } }

// ---- host, every step
function vsStep(dt) { if (rangeOn) { rangeStep(dt); return; }
  const v = game.vs, M = vsM(), all = [...players.values()]; if (v.over > 0) { v.over -= dt; if (v.over <= 0) { v.over = 0.001; if (!v.done) { v.done = true; vsEnd(); } } return; }
  if (v.pre > 0) { v.pre -= dt; return; } v.left -= dt; if (v.left <= 0) { vsFinal(null); return; } const lead = M.teams ? Math.max(...v.ts) / M.lim : M.lim ? Math.max(...all.map((p) => p.sc)) / M.lim : 1 - all.filter((p) => !p.out).length / all.length; game.alert = lead > 0.74 || v.left < 45 ? 2 : 1;
  for (const p of all) {
    p.lastShot += dt; p.prot = Math.max(0, p.prot - dt); if (p.out) { if (p.down && (p.deadT += dt) > 2) { p.down = false; vsSpawn(p); } continue; } if (p.down) { p.deadT += dt; if (p.bot && p.char.pts[PV].y < -3) p.deadT = 9; if (v.mode !== 'duel' && p.deadT > VS_BACK) vsSpawn(p); continue; } p.regen -= dt; if (p.regen <= 0 && p.hp < VS_HP) { p.hp = Math.min(VS_HP, p.hp + 40 * dt); }
    if (p.rag) p.stats.air += p.char.pts[PV].y > 0.7 ? p.speed * dt : 0; else if (p.bot) { rival(p, dt); worldPush(p, dt); } if (p.slide && !p._sl) p.stats.slide = (p.stats.slide || 0) + 1; p._sl = p.slide;
    if (v.snack && !p.rag) { const s = SNACK[v.map]; if (Math.hypot(p.pos.x - s[0], p.pos.z - s[2]) < 1.3 && p.pos.y < 1) { p.hp = VS_HP; p.pl = Math.min(100, p.pl + 50); v.snackT = 26; cast({ t: 'vsnack', on: 0, i: p.id }); feed(who(p), ' ate the sandwich'); } }
  }
  if (!v.snack && !['duel', 'bullet'].includes(v.mode) && (v.snackT -= dt) <= 0) cast({ t: 'vsnack', on: 1 });
  if (v.next && (v.next.t -= dt) <= 0) { const l = players.get(v.next.lose); v.next = null; if (l && v.queue.length) { v.queue.push(l.id); let n; while (v.queue.length && !(n = players.get(v.queue.shift()))); if (n) { l.out = true; l.down = false; n.out = false; } } v.round++; vsDuelGun(); for (const p of all) p.placed = false; for (const p of all) if (players.has(p.id)) vsSpawn(p); v.pre = 1.6; cast({ t: 'vpre', s: 1.6, w: v.gun }); }
}
function vsTrip(p, e, d) { if (!isFoe(p, e) || e.out) return; p.stats.trip = (p.stats.trip || 0) + 1; vsHurt(e, game.vs.mode === 'bullet' ? 0 : 35, p, 'bonk', p.pos, d.clone()); if (!e.down) { cast({ t: 'knock', k: 'p', i: e.id, v: arr(d.clone().multiplyScalar(3.4).setY(2.6)), n: 'bonk' }); award(p, 'SHIN KICK', 25); } }
function vsBonk(p, e, d, bay) { if (!e || !isFoe(p, e) || e.down || e.out || game.vs.over) return; const mel = p.wp === 'mel', w = p.load.mel; vsHurt(e, game.vs.mode === 'bullet' ? 999 : mel ? (w === 'pan' ? 260 : 220) : bay ? 160 : 85, p, 'bonk', p.pos, d.clone()); if (!e.down) { cast({ t: 'fx', n: 'bonk', p: arr(e.pos) }); if (e.bot) e.vel.addScaledVector(d, 5); } }
function vsBoom(p, src, big) { const c = p.clone().setY(Math.max(0, p.y - 0.4)), R = 6.2 * big; if (rangeOn) rangeBoom(p, R); for (const q of players.values()) { if (q.down || q.out) continue; const l = q.pos.distanceTo(p); if (l > R || (src && q !== src && !isFoe(src, q))) continue; const at = _sb.set(q.pos.x, q.pos.y + 0.9, q.pos.z), clear = shotClear(p.clone().setY(p.y + 0.3), at.clone()), dm = lerp(260, 40, l / R) * (clear ? 1 : 0.35); vsHurt(q, dm, src || null, 'boom', p, V().subVectors(q.pos, p)); if (!q.down && dm > 62) cast({ t: 'knock', k: 'p', i: q.id, v: arr(blastV(c, q.pos, 11)) }); } }

// ===== Rivals: computer players that see, hear, miss and slide like people =====
const _ra = V(), _rb = V();
function rival(p, dt) { if (dazeStep(p, dt)) { stand(p, dt); return; }
  const d = VD[game.diff], b = p.br ||= { tg: null, see: 0, err: [0, 0], ew: [0, 0], goal: null, gT: 0, st: 1, stT: 0, fT: 0.4, am: statOf(p).mag || 0, re: 0, sT: Math.random() * 0.1, sl: 0, slD: [0, 0], slC: rand(1, 4), jT: rand(1, 4), last: null, bC: rand(5, 14), hold: 0, mC: 0 }, W = statOf(p), mel = p.wp === 'mel', eye = _ra.set(p.pos.x, p.pos.y + (p.slide ? 0.6 : 1.34), p.pos.z).clone(); b.fT -= dt; b.slC -= dt; b.jT -= dt; b.bC -= dt; b.mC -= dt; b.sT -= dt; if (b.alarm && (b.alarm.t -= dt) < 0) b.alarm = null;
  if (b.sT <= 0) {   // look around ten times a second
    b.sT = 0.1; let best = null, bs = 1e9; for (const q of players.values()) { if (!isFoe(p, q) || q.down || q.out || q.prot > 0.3) continue; const l = q.pos.distanceTo(p.pos), a = Math.abs(angDiff(p.yaw, yawTo(p.pos, q.pos))), loud = q.lastShot < 0.8 && l < 26 || q.speed > 5.5 && l < 9; if (a > 1.05 && !loud && l > 3 && b.tg !== q) continue; if (!canSee(eye, _rb.set(q.pos.x, q.pos.y + (q.slide || q.crouch ? 0.7 : 1.15), q.pos.z))) { if (loud) b.last = { x: q.pos.x, z: q.pos.z, t: 3 }; continue; } if (inGrassLeaf(p, q) && l > 7) continue; const s = l - (b.tg === q ? 5 : 0) + a * 3; if (s < bs) { bs = s; best = q; } }
    if (best !== b.tg) { if (best) { const a = rand(TAU), k = d.err * rand(1.2, 2.2); b.err = [Math.cos(a) * k, Math.sin(a) * k * 0.7]; b.see = 0; } b.tg = best; }
  }
  if (b.last && (b.last.t -= dt) < 0) b.last = null; const t = b.tg; p.ads = !!t && !mel && b.see > 0.12; p.aimAt = null; p.sprint = false;
  // reload
  if (b.re > 0) { b.re -= dt; p.rel = 1 - b.re / b.reL; if (b.re <= 0) { p.rel = 0; b.am = W.kind === 'shell' ? W.mag : W.mag; } } else if (!mel && b.am <= 0 && game.vs.mode !== 'bullet') { b.reL = b.re = (W.kind === 'shell' ? W.rel * W.mag * 0.8 : W.relE) * (game.diff > 1 ? 1 : 1.25); } else if (!mel && !t && b.am < W.mag * 0.4 && game.vs.mode !== 'bullet') { b.am = 0; }
  const rush = mel || (game.vs.mode === 'bullet' && b.am <= 0), far = t ? t.pos.distanceTo(p.pos) : 0; let mx = 0, mz = 0, sp = 0, face = null;
  if (t) {
    b.see += dt; b.last = { x: t.pos.x, z: t.pos.z, t: 4 }; const tv = t.sv || t.vel, head = b.see > 0.7 && Math.sin(p.slot * 9 + game.T) < d.head * 2 - 1, ty = t.pos.y + (t.slide || t.dive ? 0.45 : t.crouch ? 0.72 : head ? 1.28 : 0.95), dx = t.pos.x - eye.x, dz = t.pos.z - eye.z, l = Math.hypot(dx, dz) || 1, lag = (dz * tv.x - dx * tv.z) / (l * l);
    // aim settles onto the target but never quite stops wobbling; fast sideways movement throws it off
    for (let i = 0; i < 2; i++) { b.ew[i] += (rand(-1, 1) * 9 - b.ew[i] * 2) * dt; b.err[i] = damp(b.err[i], 0, 1 / (d.react * 2.2), dt); } const wob = d.err * 0.24, ey = b.err[0] + b.ew[0] * wob * 0.5 - lag * d.react * 0.55, ep = b.err[1] + b.ew[1] * wob * 0.35; face = Math.atan2(-dx, -dz) + ey; p.pitch = damp(p.pitch, Math.atan2(ty - eye.y, l) + ep, d.turn, dt);
    const off = Math.abs(angDiff(p.yaw, face)), low = p.hp < 50 && !mel; b.stT -= dt; if (b.stT <= 0) { b.stT = rand(0.35, 1.1); b.st = Math.random() < 0.14 ? 0 : -b.st || pick([1, -1]); }
    const nx = dx / l, nz = dz / l, ideal = rush ? 0 : W.pellets ? 5 : W.cls === 'smg' || W.cls === 'pistol' ? 8 : W.cls === 'sniper' ? 20 : 13, push = rush ? 1 : clamp((l - ideal) / 5, -0.75, 0.9) + (low || b.re > 0 ? -0.8 : 0); mx = nx * push - nz * b.st * (rush ? 0.35 : 0.85); mz = nz * push + nx * b.st * (rush ? 0.35 : 0.85); sp = (rush ? 6.4 : p.ads ? 3.2 : 4.4) * d.mv * W.mob; if (rush && l > 3) p.sprint = true;
    // shoot
    const fire = !mel && b.am > 0 && b.re <= 0 && b.see > d.react && off < 0.05 + 0.42 / Math.max(2, l) && b.fT <= 0 && b.hold <= 0;
    if (fire && W.lob) { const q = V(dx, 0, dz).normalize().multiplyScalar(clamp(l * 1.5, 9, 27)); cast({ t: 'dyn', i: p.id, p: arr(eye.clone().add(V(dx / l, 0, dz / l))), v: [r2(q.x), r2(2 + l * 0.12), r2(q.z)], k: 'nade' }); b.am--; b.fT = 1; } else if (fire) { rivalShot(p, W, b, eye, d); b.am--; b.fT = W.rate / Math.min(1, d.fire) + (W.auto ? 0 : rand(0.02, 0.16)); if (W.auto && Math.random() < 0.11) b.hold = rand(0.12, 0.34); } b.hold -= dt;
    if (l < (mel ? WEAPONS[p.load.mel].reach - 0.1 : 1.9) && b.mC <= 0 && Math.abs(t.pos.y - p.pos.y) < 1.4 && off < 0.7) { b.mC = (mel ? WEAPONS[p.load.mel].time + 0.12 : 1.1) + d.react; b.hitT = 0.16; b.hitE = t.id; p.char.swing = 1; cast({ t: 'swing', i: p.id }); }
    if (b.jT <= 0 && l < 16) { b.jT = rand(2.5, 7) / d.mv; if (Math.random() < 0.6 && p.vel.y <= 0 && !p.air) p.vel.y = 5.4; } if (b.bC <= 0 && l > 7 && l < 20 && !['gun', 'duel', 'bullet'].includes(game.vs.mode)) { b.bC = game.vs.twist === 'boom' ? rand(4, 8) : rand(16, 32); const q = V(dx, 0, dz).normalize().multiplyScalar(clamp(l * 0.95, 6, 13)); cast({ t: 'dyn', i: p.id, p: arr(eye), v: [r2(q.x), 4.4, r2(q.z)], k: 'pine' }); }
  } else {   // nobody in view: go where the noise was, or patrol
    b.see = 0; b.gT -= dt; const L2 = b.alarm || b.last, snack = game.vs.snack && (p.hp < 70 || p.slot % 3 === 0) ? SNACK[game.vs.map] : null; if (!b.goal || b.gT <= 0 || d2(p.pos, b.goal) < 1.2) { const r = pick(arena.K.roam), f = Math.random() < 0.45 && [...players.values()].filter((q) => isFoe(p, q) && inPlay(q)); const q = f && f.length ? pick(f).pos : null; b.goal = snack ? { x: snack[0], z: snack[2] } : q ? { x: q.x + rand(-4, 4), z: q.z + rand(-4, 4) } : { x: r[0], z: r[1] }; b.gT = rand(4, 9); } const g = L2 && d2(p.pos, L2) > 1.6 ? L2 : b.goal; if (b.last && d2(p.pos, b.last) < 1.7) b.last = null; const v = 6.3 * d.mv * W.mob; p.sprint = true; if (b.sl <= 0) { const y = p.yaw; walkTo(p, g.x, g.z, v, dt); if (b.alarm) { p.yaw = y; face = yawTo(p.pos, b.alarm); } } p.pitch = damp(p.pitch, 0, 5, dt);
  }
  // slide into fights, and through them
  if (b.sl > 0) { b.sl -= dt; const v = 9 * lerp(0.45, 1, Math.sqrt(clamp(b.sl / 0.7))); p.vel.x = b.slD[0] * v; p.vel.z = b.slD[1] * v; p.vel.y -= GRAV() * dt; const x = p.pos.x, z = p.pos.z; moveBody(p.pos, p.vel, dt, 0.3, 0.85, 0.3); p.slide = b.sl > 0 && Math.hypot(p.pos.x - x, p.pos.z - z) > dt * 2; if (!p.slide) b.sl = 0; if (!b.trip) for (const q of players.values()) if (isFoe(p, q) && inPlay(q) && d2(q.pos, p.pos) < 1 && Math.abs(q.pos.y - p.pos.y) < 0.8) { b.trip = true; trip(p, 'p', q.id, V(b.slD[0], 0, b.slD[1])); break; } }
  else {
    p.slide = false; if (t) { const l = Math.hypot(mx, mz) || 1; let ax = mx / l, az = mz / l; const k = Math.min(1, l); if (l > 0.05 && blocked[cell(p.pos.x + ax * 0.9, p.pos.z + az * 0.9)]) { b.st = -b.st; b.stT = rand(0.4, 0.8); const s = far > 3 && !clearLine(p.pos.x, p.pos.z, t.pos.x, t.pos.z); if (rush || s) { walkTo(p, t.pos.x, t.pos.z, sp, dt); ax = az = 0; sp = -1; } } if (sp >= 0) { for (const o of players.values()) if (o !== p && !o.down) { const qx = p.pos.x - o.pos.x, qz = p.pos.z - o.pos.z, q = Math.hypot(qx, qz); if (q < 0.8 && q > 0.01) { ax += qx / q; az += qz / q; } } p.vel.x = damp(p.vel.x, ax * sp * k, 9, dt); p.vel.z = damp(p.vel.z, az * sp * k, 9, dt); p.vel.y -= GRAV() * dt; const g = moveBody(p.pos, p.vel, dt, 0.3); p.air = !g; } } else p.air = p.pos.y > 0.1 && Math.abs(p.vel.y) > 1.5;
    if (b.slC <= 0 && p.speed > 5 && !p.air) { b.slC = rand(2.5, 6); if (Math.random() < d.slide + (t && far < 11 ? 0.25 : 0)) { const s = Math.hypot(p.vel.x, p.vel.z) || 1; b.slD = [p.vel.x / s, p.vel.z / s]; if (clearLine(p.pos.x, p.pos.z, p.pos.x + b.slD[0] * 3.4, p.pos.z + b.slD[1] * 3.4)) { b.sl = 0.7; b.trip = false; cast({ t: 'fx', n: 'slide', p: arr(p.pos) }); } } }
  }
  if (b.hitT > 0 && (b.hitT -= dt) <= 0) { const q = players.get(b.hitE); if (q && inPlay(q) && d2(q.pos, p.pos) < (mel ? WEAPONS[p.load.mel].reach + 0.2 : 2.2)) vsBonk(p, q, V(q.pos.x - p.pos.x, 0, q.pos.z - p.pos.z).normalize()); }
  if (face !== null) p.yaw = dampAng(p.yaw, face, d.turn, dt);
}
const inGrassLeaf = (a, b) => { _ld.subVectors(b.pos, a.pos); const l = _ld.length() || 1; _ld.divideScalar(l); let h = false; _sa.set(a.pos.x, a.pos.y + 1.2, a.pos.z); raySolids(_sa, _ld, l, (s) => { if (s.leaf && rayBox(_sa, _ld, s, l) < l) h = true; return h; }); return h; };
function rivalShot(p, W, b, eye, d) {
  const spread = lerp(W.hip * 0.6, W.aim, clamp(b.see / 0.5)) + d.err * 0.16, dir = V(-Math.sin(p.yaw) * Math.cos(p.pitch), Math.sin(p.pitch), -Math.cos(p.yaw) * Math.cos(p.pitch)), hits = new Map(); let end = null; p.lastShot = 0; p.stats.shots++;
  for (let i = 0; i < (W.pellets || 1); i++) { const a = rand(TAU), r = Math.sqrt(Math.random()) * spread, q = dir.clone().add(V(Math.cos(p.yaw) * Math.cos(a) * r, Math.sin(a) * r, -Math.sin(p.yaw) * Math.cos(a) * r)).normalize(); let max = rayWorld(eye, q, 90), hit = null; for (const e of players.values()) { if (e === p || e.down || e.out || !isFoe(p, e)) continue; const h = rayChar(eye, q, e.char, max); if (h) { max = h.t; hit = { e, h }; } } end ||= eye.clone().addScaledVector(q, max); if (hit) { const h = hits.get(hit.e) || { n: 0, h: 0, d: q }; h.n++; h.h += hit.h.head ? 1 : 0; hits.set(hit.e, h); } }
  cast({ t: 'shot', k: 'p', i: p.id, a: arr(muzzleOf(p)), b: arr(end), w: gunOf(p).w, q: W.noise < 14 ? 1 : 0 }); for (const [e, h] of hits) { const l = e.pos.distanceTo(p.pos), fall = lerp(1, 0.5, clamp((l - W.range) / W.range)); vsHurt(e, game.vs.mode === 'bullet' ? 999 : W.dmg * h.n * fall * (h.h > h.n / 2 ? W.head : 1), p, h.h > h.n / 2 ? 'head' : 'shot', p.pos, h.d.clone()); } p.pitch += W.rec[0] * 0.25;
}
