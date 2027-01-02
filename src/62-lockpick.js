// ===== Picking locks: a needle sweeps a bar, press F while it is over the green, once for each pin =====
function lockBegin(act) {
  const skill = hasSkill(me, 'lock'), lv = Math.min(20, level() - 1);
  L.pick = { key: act.a + act.i, act, pins: skill ? 2 : 3, set: 0, miss: 0, skill, w: (skill ? 0.27 : 0.18) + lv * 0.004, speed: (skill ? 0.72 : 1.02) - lv * 0.008, x: 0, dir: 1, at: 0, rest: 0.3, flash: 0, hp: me.hp + me.pl, pos: me.pos.clone() };
  lockZone(); L.actT = 0; sfx('mech', me.pos, 'in');
}
// the next pin binds somewhere else
function lockZone() { const k = L.pick; k.at = rand(0.3, 0.96 - k.w); }
function lockEnd() { L.pick = null; L.actT = -0.4; if (me.act === 'pick') me.act = ''; }
function lockPress() {
  const k = L.pick; if (k.rest > 0) return;
  if (k.x >= k.at - 0.012 && k.x <= k.at + k.w + 0.012) {
    k.set++; k.flash = 1; k.rest = 0.24; sfx('clip', me.pos); camS.hit([-0.5, 0, 0.3]);
    if (k.set >= k.pins) { const a = { ...k.act, q: k.miss ? 0 : 1 }; lockEnd(); sfx('unlock', me.pos); word(_tg.copy(me.pos).setY(me.pos.y + 1.2).addScaledVector(fwd(), 0.8), a.q ? 'CLEAN!' : 'CLICK!', LIME); doAct(a); return; }
    lockZone();
  } else {
    k.miss++; k.set = Math.max(0, k.set - 1); k.flash = -1; k.rest = 0.45; sfx('crack', me.pos); camS.hit([-1, rand(-0.6, 0.6), rand(-1, 1)]); toHost({ t: 'act', a: 'pickfail' }); L.noise = Math.max(L.noise, k.skill ? 0.35 : 0.7); lockZone();
  }
}
// called every frame you can act. A press is a fresh tap of F, USE or the mouse
function lockStep(dt, p, K) {
  const held = K.has('KeyF') || inp.use, tap = L.tapF || (held && !L.fH); L.tapF = false; L.fH = held;
  const k = L.pick;
  if (!k) { if (tap && L.act?.lock && L.actT >= 0) lockBegin(L.act); return; }
  const walked = ['KeyW', 'KeyA', 'KeyS', 'KeyD', 'Space'].some((c) => K.has(c)) || Math.hypot(inp.jx, inp.jy) > 0.35;
  if (walked || !can() || me.hp + me.pl < k.hp || me.pos.distanceTo(k.pos) > 0.7 || !L.act?.lock || L.act.a + L.act.i !== k.key) { lockEnd(); return; }
  p.act = 'pick'; const click = inp.fire; inp.fire = false; inp.ads = false;
  k.rest = Math.max(0, k.rest - dt); k.flash = damp(k.flash, 0, 5, dt);
  if (k.rest <= 0) { k.x += k.dir * k.speed * dt; if (k.x >= 1) { k.x = 1; k.dir = -1; sfx('tick', p.pos); } else if (k.x <= 0) { k.x = 0; k.dir = 1; sfx('tick', p.pos); } }
  if (tap || click) lockPress();
}

// ===== The countdown ring and the lock panel =====
function timerStep() {
  if (me && game.on) jobHud();
  const k = me && !me.rag && !me.down ? L.pick : null, box = $('lock'); box.hidden = !k;
  if (k) {
    const pins = $('lockPins'); if (pins.children.length !== k.pins) pins.replaceChildren(...Array.from({ length: k.pins }, () => el('i')));
    [...pins.children].forEach((e, i) => e.classList.toggle('on', i < k.set));
    $('lockZone').style.left = k.at * 100 + '%'; $('lockZone').style.width = k.w * 100 + '%'; $('lockNeedle').style.left = k.x * 100 + '%'; box.dataset.hit = k.flash > 0.25 ? 'yes' : k.flash < -0.25 ? 'no' : '';
    $('lockTip').textContent = prof.runs > 2 ? '' : `${inp.touch ? 'USE' : keyLabel('KeyF')} in the green`;
  }
  // a ring that counts down whatever you are holding, or how long until your charge goes off
  const t = $('timer'); let left = 0, part = 0, hot = false, note = '';
  if (!k && !L.job && me && !me.rag && !me.out && game.phase === 'play' && L.act?.T >= 0.7 && L.actT > 0) { left = L.act.T - L.actT; part = L.actT / L.act.T; }
  else if (!k && me && game.phase === 'play') { let best = null; for (const q of plants) if (me.pos.distanceTo(q.m.position) < 14 && (!best || q.t < best.t)) best = q; if (best) { left = best.t; part = 1 - best.t / best.T; hot = true; note = 'GET CLEAR'; } }
  t.hidden = !(left > 0); if (t.hidden) return;
  t.classList.toggle('hot', hot); $('timerArc').style.strokeDashoffset = 126 * (1 - clamp(part)); $('timerN').textContent = left.toFixed(1); $('timerL').textContent = note;
}

// ===== A planted charge: it sits there blinking until it goes =====
function plantAdd(m) {
  const mesh = new THREE.Mesh(cached('thcharge', throwGeo.charge), MAT.prop); mesh.position.copy(vec(m.p)); mesh.scale.setScalar(1.7); mesh.rotation.set(Math.PI / 2, 0, 0); mesh.rotation.z = m.y || 0;
  const s = glow('#ff4a3d', 0.7, 1); s.position.set(0, 0.14, 0); mesh.add(s); scene.add(mesh); plants.push({ m: mesh, s, t: m.s, T: m.s, beep: 0 });
  sfx('clip', mesh.position); sfx('fuse', mesh.position); word(_tg.copy(mesh.position).setY(mesh.position.y + 0.6), 'ARMED', '#ffd35c');
}
function plantStep(dt) {
  for (let i = plants.length - 1; i >= 0; i--) {
    const q = plants[i]; q.t -= dt; if (q.t <= 0) { scene.remove(q.m); plants.splice(i, 1); continue; }
    const every = q.t < 1 ? 0.12 : q.t < 2 ? 0.25 : 0.5; if ((q.beep -= dt) <= 0) { q.beep = every; sfx('tick', q.m.position); q.s.scale.setScalar(1.1); if (Math.random() < 0.7) puff(q.m.position, 0.16, '#fff3cf', 0.5, V(0, 0.8, 0)); }
    q.s.scale.setScalar(damp(q.s.scale.x, 0.25, 9, dt));
  }
}
function plantClear() { for (const q of plants) scene.remove(q.m); plants.length = 0; }
