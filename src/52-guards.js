// ===== Guard brains (host only) =====
// routine -> notice -> investigate -> search -> routine, or combat. A guard who has seen you tells others by shouting,
// and one of them may run for a siren. Cut the siren, break line of sight and stay hidden, and they give up.
const _eye = V(), _tg = V();
const LINES = {
  radio: ['Is that a radio?', 'Who is on channel four?', 'That bush is crackling', 'Copy that? Copy WHAT?'],
  notice: ['Hm?', 'Is someone there?', 'Is that bush breathing?', 'Hello?', 'Did you see that?'], hear: ['Huh?', 'What was that?', 'Who said that?', 'That sounded expensive'], can: ['Who is littering?', 'A can? At this hour?', 'Free can!'], bird: ['Stupid chicken', 'What is it, girl?', 'Quiet, Henrietta!'], music: ['Ooh, my song', 'Who is having a party?', 'That tune...'],
  spot: ['HEY!', 'INTRUDER!', 'There they are!', 'Who are YOU?!', 'STOP RIGHT THERE'], gun: ['Gunfire!', 'SHOTS!', 'What was THAT?!'], body: ['MAN DOWN!', 'Greg?! GREG!', 'Is he napping again?!', 'Someone put Greg to sleep!'], wake: ['Wake up, sleepyhead', 'Greg, your break is over'], bark: ['What is it, boy?', 'The dog has something!'], motor: ['Is that our jeep?', 'Who is driving?'], whistle: ['Was that a whistle?', 'Is that for me?'], up: ['Who turned off the sky?', 'My head...', 'Where are my pants?!'],
  door: ['Why is that door open?', 'I locked that!', 'Uh oh. The hut!'], fence: ['We had a fence here', 'That hole is new'], power: ['Who turned out the lights?', 'Not the generator again'], lost: ['Where did they go?', 'Spread out!', 'Check the grass!', 'They can\'t be far'], calm: ['Must be the wind.', 'Probably a goat.', 'Not paid enough for this.', 'I need a nap'], siren: ['Hit the siren!', 'I\'ll get the siren!', 'SIREN! NOW!'], miss: ['Hey, where did he go?', 'He was right behind me'], flank: ['Go around!', 'Cover me!', 'Push up!', 'Keep their heads down!'], fake: ['You\'re new. Papers?', 'Do I know you?', 'Nice shoes, private'],
};
const line = (g, k) => say(g, pick(LINES[k]));
const BARRACKS2 = { x: 18, z: -10 };
const active = (g) => !g.ko && g.state !== 'held';
const busy = (g) => g.state === 'combat' || g.state === 'siren';

// how fast this guard is noticing this player, per second
function sight(g, p) {
  if (inAir(p)) p.airT = game.T; if (p.ghostT > game.T && !busy(g)) return 0; if (p.hid >= 0 || p.out || inAir(p) || game.T - (p.airT ?? -9) < 3.5) return 0;   // a moment to find your feet
  // a story raid starts calm: whoever has not yet left the spot they arrived on, or fired, goes unnoticed unless a guard is right on them
  if (p.start) { if (game.alert || p.lastShot < 5 || Math.hypot(p.pos.x - p.start.x, p.pos.z - p.start.z) > 3) p.start = null; else if (g.pos.distanceTo(p.pos) > 5) return 0; } if (game.flyT > 0 && !busy(g)) return g.pos.distanceTo(p.pos) < 1.6 ? 0.8 : 0; const tower = g.plan.k === 'tower', alert = busy(g), range = (alert ? 44 : tower ? 36 : g.mood > 0 ? 30 : 25) * (0.8 + D().see * 0.2) * (game.power || alert || game.op ? 1 : 0.72), d = g.pos.distanceTo(p.pos); if (d > range) return 0;
  const face = Math.cos(angDiff(g.yaw + (g.headYaw || 0), yawTo(g.pos, p.pos))); if (face < (alert ? -0.2 : 0.42) && d > 1.25 && !(tower && p.lit)) return 0;
  _eye.copy(g.pos); _eye.y += 1.3; _tg.copy(p.pos); _tg.y += p.rag ? 0.35 : p.crouch ? 0.8 : 1.3; if (!canSee(_eye, _tg)) { if (p.crouch || d > 14) return 0; _tg.y -= 0.7; if (!canSee(_eye, _tg)) return 0; }
  if (p.dis && !alert) { if (p.sus > 0 && d < 20) return 2.2; const sharp = g.type === 'officer' || (g.mood > 0 && d < 7) || (p.dis === 1 && p.speed > 5 && d < 9); if (!sharp || d > 9) return 0; return ((0.42 * (1 - d / 10)) / (hasSkill(p, 'actor') ? 2 : 1)) * (p.dis === 2 ? 0.45 : 1) * D().see; }
  let v = (!p.lit && hasSkill(p, 'dark') ? 0.8 : 1) * (!p.lit && !alert && shadeOf(p) ? (p.crouch ? 0.6 : 0.78) : 1) * 1.85 * Math.pow(1 - d / range, 1.5) + 0.07; if (face < 0.75 && !alert) v *= 0.55; if (p.crouch || p.rag) { v *= 0.5 * (hasSkill(p, 'low') ? 0.75 : 1); if (inGrass(p.pos.x, p.pos.z) && d > 2.3) return v * (p.lit ? 0.4 : alert ? 0.2 : g.state === 'search' && d < 5 ? 0.35 : 0.03); }
  if (p.lit) v = v * 2 + 0.9; if (p.sprint) v *= 1.35; if (p.bot) v *= alert ? 0.8 : 0.14; if (g.mood > 0) v *= 1.35; if (alert) v = v * 2.4 + 0.5; return v * D().see;
}

function noise(at, r, kind, by) {
  if (!isHost() || game.phase !== 'play') return; r *= D().hear;
  for (const g of guards) {
    if (!active(g)) continue; const d = Math.hypot(g.pos.x - at.x, g.pos.z - at.z); if (d > r) continue; if (g.state === 'nap' && d > r * (kind === 'gun' ? 0.7 : 0.4)) continue; if (kind === 'step' && by?.dis && by.speed < 5) continue;
    if (busy(g)) { if (g.seenT > 1.5 && kind !== 'music' && kind !== 'can') g.lastSeen.set(at.x, 0, at.z); continue; }
    if (kind === 'gun') { g.lastSeen.set(at.x, 0, at.z); if (d < r * 0.5) goCombat(g, null, at, pick(LINES.gun)); else hear(g, at, 'gun'); game.loudT = 0; } else hear(g, at, kind);
  }
}
// a voice on the walkie-talkie comes out of every friend's radio, so guards near THEM can hear it. Crouching or hiding turns it down; a friend in uniform is just another guard with a radio
function radioNoise(p, dt) {
  if (!p.radio) { p.radOn = false; return; } p.radT = (p.radT || 0) - dt; const first = !p.radOn; p.radOn = true; if (!first && (p.radT > 0 || !(p.talk > 0.12))) return; p.radT = 0.6; const loud = first ? 5 : 4 + p.talk * 12;
  for (const q of humans()) if (q !== p && !q.out && !(q.dis && q.sus <= 0)) noise(q.pos, q.crouch || q.hid >= 0 ? loud * 0.5 : loud, 'radio', q);
}
function hear(g, at, kind) {
  const nap = g.state === 'nap'; g.lastSeen.set(at.x + rand(-1, 1), 0, at.z + rand(-1, 1)); g.aware = Math.max(g.aware, 0.3); if (g.state === 'search' && kind !== 'gun') return; const fresh = g.state === 'routine' || nap; g.lureKind = kind;
  if (kind === 'step' && fresh) { setState(g, 'notice'); if (Math.random() < 0.5) line(g, 'hear'); cast({ t: 'fx', n: 'notice', p: arr(g.pos) }); return; }
  const near = guards.filter((o) => o !== g && active(o) && o.state === 'investigate' && d2(o.lastSeen, g.lastSeen) < 6).length; if (near >= (kind === 'gun' ? 5 : 2) && fresh) { setState(g, 'notice'); return; }   // two go and look, the rest keep an eye out
  if (g.state !== 'investigate') { if (fresh) line(g, nap ? 'hear' : LINES[kind] ? kind : 'hear'); setState(g, 'investigate'); cast({ t: 'fx', n: 'notice', p: arr(g.pos) }); } else g.wait = 0;
}
function setState(g, s) { if (g.state === s) return; g.state = s; g.stateT = 0; g.path = null; g.wait = 0; g.act = ''; g.crouch = false; g.headYaw = 0; g.cov = null; if (s !== 'combat') { g.pitch = 0; g.target = s === 'siren' ? g.target : null; } }

function goCombat(g, p, at, txt) {
  if (g.ko || g.state === 'held') return; if (p && p.dis && p.sus <= 0 && !game.alert) p.sus = 1; if (p?.dis) blowCover(p);
  if (!busy(g)) { setState(g, 'combat'); g.fireT = rand(0.7, 1.2) * D().react; g.told = 0; g.side = Math.random() < 0.5 ? -1 : 1; g.job2 = pick(['hold', 'flank', 'push']); say(g, txt || pick(LINES.spot)); if (p) { if (!game.spotted) cast({ t: 'spot' }); else cast({ t: 'fx', n: 'spotted' }); heat(0.35); } }
  if (p) { g.target = p.id; g.seenT = 0; game.contactT = 0; } else g.seenT = Math.max(g.seenT, 1.2); g.lastSeen.set(at.x, 0, at.z); g.aware = 1;
}

// the whole camp's situation: shouting, sirens, search parties, reinforcements, calming down
function directorStep(dt) {
  rollStep(dt);
  game.contactT = (game.contactT ?? 99) + dt; const fight = guards.filter((g) => active(g) && busy(g)), look = guards.filter((g) => active(g) && g.state === 'search');
  game.alert = fight.length ? 2 : look.length || guards.some((g) => active(g) && g.state === 'investigate') ? 1 : 0; if (!game.alert) game.heat = Math.max(0, game.heat - dt * 0.018);
  if (fight.length && !game.siren && (game.sirT = (game.sirT || 0) + dt) > 4.6 * D().react + 1.4 && sirens.some((s) => !s.cut) && !guards.some((g) => active(g) && g.state === 'siren')) {
    let best = null, bd = 60; for (const g of fight) { if (g.plan.k === 'tower' || g.type === 'heavy') continue; sirens.forEach((s, i) => { if (s.cut) return; const d = d2(g.pos, s) + (g.type === 'officer' ? -8 : 0); if (d < bd) { bd = d; best = [g, i]; } }); } if (best) { game.sirT = -9; best[0].sir = best[1]; setState(best[0], 'siren'); line(best[0], 'siren'); }
  } if (!fight.length) game.sirT = 0;
  if (game.siren) {
    game.sirenT += dt; if ((game.noiseT = (game.noiseT || 0) - dt) < 0) { game.noiseT = 2; for (const s of sirens) if (!s.cut) cast({ t: 'fx', n: 'siren', p: [s.x, 3, s.z] }); }
    for (const g of guards) if (active(g) && !busy(g) && g.state !== 'search' && g.plan.k !== 'tower' && (g.type !== 'heavy' || d2(g.pos, game.search || g.pos) < 40) && d2(g.pos, game.search || BARRACKS2) < 75) { setState(g, 'search'); g.lastSeen.copy(game.search || g.pos); }
    if (!game.bar && (game.waveT -= dt) <= 0 && game.wave < 6) { game.waveT = 28; game.wave++; const h = Math.min(Math.floor(game.heat), game.fl.radio ? 2 : 5), kinds = h >= 4 ? ['heavy', 'vet', 'vet', 'officer'] : h >= 3 ? ['vet', 'vet', 'officer'] : h >= 2 ? ['vet', 'grunt', 'grunt'] : ['grunt', 'grunt']; if (game.diff > 1) kinds.push('vet'); const up = guards.filter(active).length; kinds.slice(0, Math.max(0, 34 - up)).forEach((type, i) => { const g = addGuard({ k: 'raid', x: BARRACKS.door + (i - 1) * 1.2, z: -14 - i, type }); g.state = 'search'; const t = nearestPlayer(g.pos); g.lastSeen.copy(game.search || t?.pos || g.pos); g.home.set(BARRACKS.door + rand(-6, 6), 0, -7); g.plan = { k: 'post', x: g.home.x, z: g.home.z, yaw: Math.PI, sweep: 1, acts: ['watch', 'peek'] }; }); feed([h >= 4 ? 'A boiler suit joins the party' : 'Reinforcements', RED], ' from the barracks'); }
    if (game.contactT > 40) cast({ t: 'siren', on: 0 });
  }
  // stealing a peek at evidence
  if ((game.clueT = (game.clueT || 0) - dt) < 0) { game.clueT = 0.4; for (const c of clues) { if (c.seen) continue; const at = c.g ? c.g.pos : c; if (c.g && (!c.g.ko || c.g.boxed >= 0)) { if (c.g.boxed >= 0) c.seen = true; continue; } if (c.g && (c.g.koT < 1 || inGrass(at.x, at.z))) continue; for (const g of guards) { if (!active(g) || g.state === 'nap' || busy(g) || d2(g.pos, at) > (c.g ? 14 : 11) || Math.cos(angDiff(g.yaw, yawTo(g.pos, at))) < 0.45) continue; _eye.copy(g.pos); _eye.y += 1.3; _tg.set(at.x, c.g ? 0.4 + at.y : 1.2, at.z); if (!canSee(_eye, _tg)) continue; c.seen = true; line(g, c.k); g.lastSeen.set(at.x, 0, at.z); g.mood = 60; if (c.g) { game.found++; heat(0.4); g.wakeWho = c.g; } setState(g, 'investigate'); g.evidence = c.k; cast({ t: 'fx', n: 'notice', p: arr(g.pos) }); break; } } }
  // a player hiding in a box still shares a camp with nosy people
}

function guardStep(g, dt) {
  if (g.ko) { g.koT += dt; return; } if (g.state === 'held') { heldStep(g, dt); return; } if (dazeStep(g, dt)) { stand(g, dt); return; } g.seenT += dt; g.stateT += dt; g.mood = Math.max(0, g.mood - dt);
  if ((g.senseT -= dt) <= 0 && g.state !== 'nap') {
    const st = 0.12; g.senseT = st; let best = null, bv = 0; for (const p of players.values()) if (!p.down && !p.aboard) { const v = sight(g, p) * (busy(g) && p.id === g.target ? 1.25 : 1); if (v > bv) { bv = v; best = p; } }
    if (best) {
      g.seeing = best.id; const was = g.aware; g.aware = Math.min(1, g.aware + bv * st); if (best.bot && !busy(g) && !game.siren && g.pos.distanceTo(best.pos) > 1.9) g.aware = Math.min(g.aware, Math.max(was, game.diff > 2 ? 0.6 : 0.42));   // your squad will make a guard look twice, but only you can blow the raid
      if (busy(g)) { if (best.id !== g.target && g.seenT > 1) g.target = best.id; if (best.id === g.target) { g.seenT = 0; g.lastSeen.copy(best.pos); g.lastSeen.y = 0; game.contactT = 0; game.search = g.lastSeen.clone(); } }
      else if (g.aware >= 1) goCombat(g, best, best.pos); else if (g.aware > 0.66 && g.state !== 'investigate' && g.state !== 'search') { g.lastSeen.copy(best.pos); setState(g, 'investigate'); } else if (g.aware > 0.3 && was <= 0.3 && g.state === 'routine') { g.lastSeen.copy(best.pos); setState(g, 'notice'); line(g, best.dis ? 'fake' : 'notice'); cast({ t: 'fx', n: 'notice', p: arr(g.pos) }); } else if (g.state === 'notice') g.lastSeen.copy(best.pos);
    } else { g.seeing = null; if (!busy(g)) g.aware = Math.max(0, g.aware - (g.state === 'search' ? 0.05 : 0.14) * st); }
  }
  switch (g.state) {
    case 'nap': g.act = 'sleep'; return; case 'routine': return routine(g, dt);
    case 'notice': { stand(g, dt); g.yaw = dampAng(g.yaw, yawTo(g.pos, g.lastSeen), 4, dt); if (g.stateT > 2.6 && g.aware < 0.3) { setState(g, 'routine'); if (Math.random() < 0.3) line(g, 'calm'); } else if (g.stateT > 1.6 && g.aware > 0.45 && g.plan.k !== 'tower') setState(g, 'investigate'); return; }
    case 'investigate': return investigate(g, dt); case 'search': return searchFor(g, dt); case 'siren': return runSiren(g, dt); case 'combat': return fightStep(g, dt);
  }
}

function routine(g, dt) {
  if (game.flyT > 0 && g.plan.k !== 'tower') { stand(g, dt); g.act = 'lookup'; return; }
  const P = g.plan, calm = g.mood <= 0, sp = calm ? 1.55 : 2.1; g.crouch = false;
  if (P.k === 'tower') { const s = searchlights[P.t].aim; g.act = ''; g.yaw = dampAng(g.yaw, Math.atan2(-(s.x - g.pos.x), -(s.z - g.pos.z)), 5, dt); return; }
  if (P.k === 'buddy') { const o = guards[g.of]; if (!o || o.ko) { g.missT = (g.missT || 0) + dt; stand(g, dt); g.act = 'peek'; if (g.missT > 5) { line(g, 'miss'); g.lastSeen.copy(o ? o.lastWalk || o.pos : g.pos); g.mood = 60; g.plan = { k: 'patrol', pts: o?.plan.pts || [[g.pos.x, g.pos.z]] }; setState(g, 'investigate'); } return; } const bx = o.pos.x + Math.sin(o.yaw) * 1.1 + Math.cos(o.yaw) * 0.8, bz = o.pos.z + Math.cos(o.yaw) * 1.1 - Math.sin(o.yaw) * 0.8; if (Math.hypot(bx - g.pos.x, bz - g.pos.z) > 0.8) { g.act = ''; if (d2(g.pos, { x: bx, z: bz }) < 4) walkDir(g, { x: bx, z: bz }, clamp(d2(g.pos, { x: bx, z: bz }) * 2, 1, 3), dt); else walkTo(g, bx, bz, 2.6, dt); } else { stand(g, dt); g.act = o.speed < 0.3 ? 'chat' : ''; g.yaw = dampAng(g.yaw, o.speed < 0.3 ? yawTo(g.pos, o.pos) : o.yaw, 4, dt); } return; }
  if (P.pts) {
    if (g.wait > 0) { g.wait -= dt; stand(g, dt); const q = P.pts[(g.wp + P.pts.length - 1) % P.pts.length]; g.act = calm ? q[2] || '' : 'peek'; g.headYaw = Math.sin(game.T * 0.9 + g.id) * 0.5; if (g.wait <= 0) { g.act = ''; g.headYaw = 0; } return; } const q = P.pts[g.wp % P.pts.length]; g.act = ''; g.headYaw = Math.sin(game.T * 0.7 + g.id * 2) * (calm ? 0.35 : 0.7); (g.lastWalk ||= V()).copy(g.pos); if (walkTo(g, q[0], q[1], sp, dt)) { g.wp++; g.wait = (q[3] || 1) * rand(0.8, 1.3); g.path = null; } return;
  }
  if (d2(g.pos, g.home) > 1.1) { g.act = ''; walkTo(g, g.home.x, g.home.z, sp, dt); return; } stand(g, dt); if ((g.actT = (g.actT || 0) - dt) < 0) { g.actT = rand(5, 11); g.act = calm ? (P.acts ? (Math.random() < 0.3 ? '' : pick(P.acts)) : P.act || '') : 'peek'; } if (P.k === 'sit' && calm) g.act = P.act; g.yaw = dampAng(g.yaw, g.baseYaw + Math.sin(game.T * 0.45 + g.id) * (P.sweep || 0.05), 3, dt); if (P.act === 'sleep' && calm && g.stateT > 40) { setState(g, 'nap'); }
}
function investigate(g, dt) {
  if (g.plan.k === 'tower') { g.yaw = dampAng(g.yaw, yawTo(g.pos, g.lastSeen), 4, dt); if (g.stateT > 6) setState(g, 'routine'); return; }
  const w = g.wakeWho; if (w && w.ko && w.boxed == null && d2(g.pos, w.pos) < 1.5) { stand(g, dt); g.act = 'work'; g.crouch = true; g.yaw = dampAng(g.yaw, yawTo(g.pos, w.pos), 8, dt); g.wait += dt; if (g.wait > 0.1 && !g.said) { g.said = true; line(g, 'wake'); } if (g.wait > 3.2) { g.wakeWho = null; g.said = false; if (w.how === 'held' || w.how === 'bonk') { w.ko = false; w.hp = 70; w.how = null; w.mood = 60; w.state = 'search'; w.stateT = 0; w.lastSeen.copy(g.pos); w.pos.copy(w.char.pts[PV]).setY(0); cast({ t: 'wake', i: w.id }); line(w, 'up'); } startSearch(g, g.pos); } return; }
  if (w && w.ko && w.boxed == null) g.lastSeen.set(w.pos.x, 0, w.pos.z);
  if (!g.wait && !walkTo(g, g.lastSeen.x, g.lastSeen.z, g.lureKind === 'gun' || g.evidence ? 3 : 2.1, dt)) { g.act = ''; if (g.stateT > 16) g.wait = 0.1; return; }
  g.wait += dt; stand(g, dt); g.act = 'peek'; g.headYaw = Math.sin(g.wait * 1.9) * 0.9; g.yaw += Math.sin(g.wait * 1.1) * dt * 0.8;
  if (g.wait > (g.lureKind === 'music' ? 6 : 3.4)) { const ev = g.evidence || g.lureKind === 'gun'; g.evidence = null; g.lureKind = null; g.wakeWho = null; if (ev) startSearch(g, g.lastSeen); else { setState(g, 'routine'); g.mood = Math.max(g.mood, 12); if (Math.random() < 0.55) line(g, 'calm'); } }
}
function startSearch(g, at) { game.search = V(at.x, 0, at.z); for (const o of guards) if (o === g || (active(o) && !busy(o) && o.state !== 'nap' && o.plan.k !== 'tower' && d2(o.pos, at) < 20)) { setState(o, 'search'); o.lastSeen.copy(game.search); o.spot = null; o.mood = 60; } line(g, 'lost'); }
function searchFor(g, dt) {
  if (g.plan.k === 'tower') { g.yaw = dampAng(g.yaw, yawTo(g.pos, g.lastSeen) + Math.sin(g.stateT) * 0.5, 3, dt); if (g.stateT > 20 * D().search) setState(g, 'routine'); return; }
  const c = g.lastSeen; if (g.checkBox != null) { const b = boxes[g.checkBox]; if (walkTo(g, b.x, b.z + 1.2, 3.2, dt) || d2(g.pos, b) < 1.9) { stand(g, dt); g.yaw = dampAng(g.yaw, yawTo(g.pos, b), 8, dt); g.act = 'work'; g.wait += dt; if (g.wait > 1.1) { const p = [...players.values()].find((q) => q.hid === g.checkBox); g.checkBox = null; g.wait = 0; if (p) { p.hid = -1; cast({ t: 'hide', i: p.id, b: -1 }); cast({ t: 'knock', k: 'p', i: p.id, v: [rand(-2, 2), 4, 4], n: 'bonk' }); goCombat(g, p, p.pos, 'PEEKABOO!'); } } } return; }
  if (!g.spot) { const r = 5 + g.stateT * 0.55, o = guards.filter((q) => q !== g && q.spot).map((q) => q.spot), L2 = coverPts.filter((p) => Math.hypot(p.x - c.x, p.z - c.z) < r + 3 && !o.some((q) => Math.hypot(q.x - p.x, q.z - p.z) < 4)); for (const z of GRASS) for (let i = 0; i < 2; i++) { const p = { x: rand(z.x0, z.x1), z: rand(z.z0, z.z1), grass: true }; if (Math.hypot(p.x - c.x, p.z - c.z) < r + 4) L2.push(p, p); } if (Math.random() < 0.14 * D().search) { const bi = boxes.findIndex((b) => Math.hypot(b.x - c.x, b.z - c.z) < r + 2 && !(b.n > 0 && false)); if (bi >= 0) { g.checkBox = bi; g.wait = 0; return; } } g.spot = L2.length ? pick(L2) : { x: c.x + rand(-r, r), z: c.z + rand(-r, r) }; g.wait = 0; }
  if (!g.wait && !walkTo(g, g.spot.x, g.spot.z, 2.9, dt)) { g.act = ''; g.headYaw = Math.sin(g.stateT * 2) * 0.6; if ((g.legT = (g.legT || 0) + dt) > 9) { g.legT = 0; g.spot = null; } return; }
  g.legT = 0; g.wait += dt; stand(g, dt); g.act = g.spot.grass ? 'poke' : 'peek'; g.headYaw = Math.sin(g.wait * 2.4) * 0.8; g.yaw += Math.sin(g.wait * 1.6) * dt * 1.4; if (g.spot.grass) for (const p of players.values()) if (!p.down && p.hid < 0 && d2(p.pos, g.pos) < 1.7) goCombat(g, p, p.pos, 'FOUND YOU!');
  if (g.wait > 2.2) { g.spot = null; g.wait = 0; } if (g.stateT > (game.siren ? 60 : 26) * D().search * (humans().some((q) => hasSkill(q, 'bored')) ? 0.65 : 1)) { setState(g, 'routine'); g.mood = 50; g.aware = 0; if (Math.random() < 0.5) line(g, 'calm'); }
}
function runSiren(g, dt) {
  const s = sirens[g.sir]; if (!s || s.cut || game.siren) { const t = g.target; setState(g, 'combat'); g.target = t; return; } if (d2(g.pos, s) > 1.15 && !(g.stateT > 25)) { walkTo(g, s.x, s.z + 0.8, 5, dt); g.act = ''; return; }
  stand(g, dt); g.yaw = dampAng(g.yaw, yawTo(g.pos, s), 10, dt); g.act = 'crank'; g.wait += dt; if (g.wait > 1.7) { game.everSiren = true; game.waveT = 7; heat(1.4); game.contactT = 0; cast({ t: 'siren', on: 1 }); const t = g.target; setState(g, 'combat'); g.target = t; }
}

function fightStep(g, dt) {
  let p = players.get(g.target); if (!p || p.down || p.aboard) { p = nearestPlayer(g.pos, (q) => q.pos.distanceTo(g.pos) < 30 && sight(g, q) > 0); g.target = p?.id ?? null; if (p) g.seenT = 0; }
  if (g.told != null && (g.told += dt) > 0.8 * D().react) { g.told = null; for (const o of guards) if (o !== g && active(o) && !busy(o) && o.state !== 'nap' && d2(o.pos, g.pos) < 17 + D().hear * 5) { goCombat(o, null, g.lastSeen, pick(['Where?!', 'On my way!', 'I see them!', 'Backup!'])); o.target = g.target; o.mood = 60; } }
  const tower = g.plan.k === 'tower', vis = p && g.seenT < 0.45, d = p ? g.pos.distanceTo(p.pos) : 99, heavy = g.type === 'heavy'; g.act = '';
  if (g.seenT > (tower ? 9 : 7 + D().search * 4)) { if (tower) { setState(g, 'routine'); g.mood = 40; return; } startSearch(g, g.lastSeen); return; }
  if (vis) { g.yaw = dampAng(g.yaw, yawTo(g.pos, p.pos), 11, dt); g.pitch = Math.atan2(p.pos.y - g.pos.y, d2(g.pos, p.pos)); } else g.pitch = damp(g.pitch, 0, 5, dt);
  if (tower) { if (!vis) g.yaw = dampAng(g.yaw, yawTo(g.pos, g.lastSeen), 5, dt); g.crouch = false; shoot(g, p, d, vis, dt); return; }
  if (vis && d < 1.8 && !heavy) { stand(g, dt); if ((g.sideT -= dt) < 0) { g.sideT = 1.5; g.char.swing = 1; const v = V().subVectors(p.pos, g.pos).setY(0).normalize(); cast({ t: 'plate', k: 'p', i: p.id, b: 0, z: 0, f: arr(v.clone().multiplyScalar(2)) }); hurtPlayer(p, 22 * D().dmg, g.pos); } return; }
  if (heavy) { if (vis && d < 2.3 && (g.sideT -= dt) < 0) { g.sideT = 2.2; g.char.swing = 1; const v = V().subVectors(p.pos, g.pos).setY(0).normalize(); cast({ t: 'knock', k: 'p', i: p.id, v: arr(v.multiplyScalar(8).setY(5)), n: 'clang' }); hurtPlayer(p, 38 * D().dmg, g.pos); return; } if (d > (g.rageT > 0 ? 1.6 : 7) || !vis) walkTo(g, vis ? p.pos.x : g.lastSeen.x, vis ? p.pos.z : g.lastSeen.z, g.rageT > 0 ? 4.4 : 1.9, dt); else stand(g, dt); if (vis) g.yaw = dampAng(g.yaw, yawTo(g.pos, p.pos), 11, dt); shoot(g, p, d, vis, dt); return; }
  // cover shooting: run to cover, pop up, fire, duck, move
  g.covT -= dt; if (!g.cov || g.covT <= 0) { const from = g.job2 === 'flank' ? { x: g.pos.x + Math.cos(g.yaw) * 7 * g.side, z: g.pos.z - Math.sin(g.yaw) * 7 * g.side } : g.pos, t = findCover(from, vis ? p.pos : g.lastSeen, guards.filter((o) => o !== g && busy(o)).map((o) => o.cov), { near: 14, push: g.job2 === 'push' ? 1 : g.job2 === 'flank' ? 0.6 : 0.2 }); g.covT = t ? rand(6, 11) : 3; g.cov = t; g.atCov = false; if (t && Math.random() < 0.25) line(g, 'flank'); }
  if (g.cov && !g.atCov) { g.crouch = false; const arrived = walkTo(g, g.cov.x, g.cov.z, 4.6, dt) || d2(g.pos, g.cov) < 0.5; if (arrived) { g.atCov = true; g.peekT = 0; } if (vis && d < 16) { g.yaw = dampAng(g.yaw, yawTo(g.pos, p.pos), 16, dt); shoot(g, p, d, vis, dt, 0.5); } return; }
  if (g.atCov) { stand(g, dt); g.peekT -= dt; if (g.peekT <= 0) { g.up = !g.up; g.peekT = g.up ? rand(1.4, 2.6) : rand(0.7, 1.7) * D().react; } if (!vis) g.yaw = dampAng(g.yaw, yawTo(g.pos, g.lastSeen), 7, dt); g.crouch = !g.up; if (g.up) shoot(g, p, d, vis, dt); if (!vis && g.seenT > 3.5) { g.covT = Math.min(g.covT, 0.5); g.job2 = 'push'; } return; }
  if (!vis) { walkTo(g, g.lastSeen.x, g.lastSeen.z, 3.4, dt); return; } if (d > 15) walkTo(g, p.pos.x, p.pos.z, 3.2, dt); else { const sx = Math.cos(g.yaw) * g.side, sz = -Math.sin(g.yaw) * g.side; if ((g.sideT -= dt) < 0) { g.sideT = rand(1, 2.2); g.side *= -1; } walkDir(g, { x: g.pos.x + sx * 3, z: g.pos.z + sz * 3 }, 1.7, dt, false); } g.yaw = dampAng(g.yaw, yawTo(g.pos, p.pos), 14, dt); shoot(g, p, d, vis, dt);
}
const BURST = { grunt: [1, 0.95, 15], vet: [4, 0.1, 9], officer: [2, 0.32, 13], heavy: [9, 0.12, 11], sniper: [1, 1.9, 30] };   // burst, gap, damage
function shoot(g, p, d, vis, dt, k = 1) {
  g.fireT -= dt; if (!vis || !p || g.fireT > 0) return; const [n, gap, dmg] = foeBurst(g); if (g.burst <= 0) g.burst = n; g.burst--; g.fireT = g.burst > 0 ? gap : rand(0.9, 1.9) * D().react + (n === 1 ? gap * 0.5 : 0.4);
  const a = V(-Math.sin(g.yaw), 0, -Math.cos(g.yaw)).multiplyScalar(0.9).add(g.pos); a.y += g.crouch ? 0.75 : 1; const b = V(p.pos.x, p.pos.y + (p.crouch ? 0.55 : 0.85), p.pos.z); let c = clamp(0.6 - d * 0.0125 - p.speed * 0.036 - (p.crouch ? 0.1 : 0), 0.05, 0.6) * D().acc * k; if (g.type === 'sniper') c = clamp(0.75 - p.speed * 0.06, 0.15, 0.8) * D().acc; if (g.type === 'heavy') c *= 0.7; if (g.seenT > 0.2) c *= 0.5; if (g.stateT < 2) c *= 0.55; if (!canSee(a, b)) c = 0; if (p.rag) c *= 0.3;
  const hit = Math.random() < c; if (!hit) b.add(V(rand(-1.2, 1.2), rand(-0.6, 1), rand(-1.2, 1.2))); cast({ t: 'shot', k: 'g', i: g.id, a: arr(a), b: arr(b), to: hit ? p.id : 0, w: foeGun(g.type).w }); if (!hit) return;
  if (p.sh > 0 && !p.rag && (p.shUp ? 1 : -1) * Math.cos(angDiff(p.yaw, yawTo(p.pos, g.pos))) > 0.3) { const n = dmg * D().dmg; p.sh = Math.max(0, p.sh - n); p.stats.block += n; cast({ t: 'shield', i: p.id, v: Math.round(p.sh), h: 1 }); return; }
  if (p.wp === 'mel' && p.load.mel === 'pan' && Math.cos(angDiff(p.yaw, yawTo(p.pos, g.pos))) > 0.55 && Math.random() < 0.65 && !p.rag) { cast({ t: 'fx', n: 'clang', p: arr(b) }); cast({ t: 'word', p: arr(b), s: 'CLANG!' }); award(p, 'PAN BLOCK', 15); } else hurtPlayer(p, dmg * rand(0.85, 1.2) * D().dmg, g.pos);
}
