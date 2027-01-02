// ===== Rides: solid aircraft you sit in, with real seats, open doors and a moment of your own to get out =====
const RIDE_Y = 13, RIDE_T = 13, SKY_Y = 112, GREEN_T = 3.6, LAST_T = 8.4;
// seats, in the vehicle's own space: x, y, z and which way you face (0 looks over the nose)
const SEATS = {
  heli: [[-0.86, 1.2, -0.25, Math.PI / 2], [0.86, 1.2, -0.25, -Math.PI / 2], [-0.86, 1.2, 0.95, Math.PI / 2], [0.86, 1.2, 0.95, -Math.PI / 2], [-0.6, 1.2, 2.55, 0], [0.6, 1.2, 2.55, 0]],
  boat: [[-0.8, 0.66, -0.9, -Math.PI / 2], [0.8, 0.66, -0.3, Math.PI / 2], [-0.8, 0.66, 0.9, -Math.PI / 2], [0.8, 0.66, 1.5, Math.PI / 2], [-0.1, 0.66, 2.1, 0], [0.1, 0.66, -1.5, 0]],
  truck: [[-0.72, 1.22, -0.6, -Math.PI / 2], [0.72, 1.22, -0.2, Math.PI / 2], [-0.72, 1.22, 0.9, -Math.PI / 2], [0.72, 1.22, 1.3, Math.PI / 2], [-0.72, 1.22, 2.2, -Math.PI / 2], [0.72, 1.22, 2.5, Math.PI / 2]],
  sky: [[1, 0.24, 0.6, Math.PI / 2], [-1, 0.24, -0.4, -Math.PI / 2], [1, 0.24, -1.2, Math.PI / 2], [-1, 0.24, -2.2, -Math.PI / 2], [1, 0.24, -2.9, Math.PI / 2], [-1, 0.24, 1.3, -Math.PI / 2]],
  skiff: [[-0.5, 1.02, 1.4, 0], [0.5, 1.02, 1.4, 0], [-0.5, 1.02, -0.2, 0], [0.5, 1.02, -0.2, 0], [-0.5, 1.02, 0.6, 0], [0.5, 1.02, 0.6, 0]],
lift: [[-1.3, 1.2, -0.55, -Math.PI / 2], [-1.7, 1.2, 0.55, Math.PI / 2], [-2.6, 1.2, -0.55, -Math.PI / 2], [-3, 1.2, 0.55, Math.PI / 2]],   // this one is modelled sideways
};
const SKY_STAND = [[-0.72, 0, 2.1, Math.PI / 2], [0.72, 0, 3.5, Math.PI / 2], [0.85, 0, 1.3, Math.PI / 2], [0.2, 0, 0, Math.PI / 2], [-0.6, 0, 0.5, Math.PI / 2], [0.8, 0, -1.2, Math.PI / 2]], SKY_DOOR = [-2.3, 0, 2.1];

function heliBody(b, gl, g, rot) {
  const A = '#5f7d50', C = '#6c8c5c', D = '#42593a', I = '#93a583', S = '#30383c', Y = '#ffd35c';
  b.t(TX.metal).box(0, 0.9, 0.5, 2.74, 0.2, 5.2, D).box(0, 1.01, 0.5, 2.3, 0.02, 4.9, I).box(0, 3.1, 0.5, 2.74, 0.16, 5.2, A).wedge(0, 3.36, 0.6, 2.3, 4.4, 1.4, 3, 0.36, C).box(0, 2, 3.05, 2.74, 2.2, 0.14, I).cyl(0, 3.7, 0.3, 0.14, 0.2, 0.5, S, { seg: 6 });
  for (const x of [-1.32, 1.32]) {
    for (const [z, l] of [[2.34, 1.5], [-1.5, 1.2]]) b.box(x, 1.44, z, 0.1, 0.9, l, A).box(x, 2.86, z, 0.1, 0.34, l, A).box(x, 2.28, z - l / 2 + 0.08, 0.1, 0.84, 0.16, D).box(x, 2.28, z + l / 2 - 0.08, 0.1, 0.84, 0.16, D);
    b.t(TX.stripe).box(x, 0.99, 0.35, 0.16, 0.06, 2.5, Y).t(TX.metal).box(x * 0.97, 2.92, 0.35, 0.06, 0.06, 2.4, Y).cyl(x * 0.94, 0.14, 0.3, 0.08, 0.08, 5.2, S, { seg: 6, rx: Math.PI / 2 }); for (const z of [-1.2, 1.9]) b.cyl(x * 0.92, 0.48, z, 0.06, 0.06, 0.76, S, { seg: 5 });
    b.t(TX.cloth).box(x * 0.64, 1.1, 0.35, 0.62, 0.2, 2.3, '#d8603a'); b.t(TX.metal).box(x * 0.94, 2.3, -3.55, 0.1, 1.5, 0.12, D).box(x * 0.94, 1.5, -2.9, 0.1, 0.8, 1.6, A);
  }
  b.t(TX.cloth).box(0, 1.1, 2.62, 2.2, 0.2, 0.6, '#d8603a').box(0, 1.75, 2.92, 2.2, 0.8, 0.1, '#b84a2c');
  // the cockpit, with two people who know what they are doing
  b.t(TX.metal).box(0, 1, -2.9, 2.5, 0.3, 1.8, D).box(0, 3.06, -2.8, 2.5, 0.14, 1.7, A).wedge(0, 1.34, -4, 2.4, 0.9, 2.2, 0.3, 0.9, C).box(0, 1.72, -3.62, 2.2, 0.34, 0.3, S).box(0, 2.4, -3.6, 0.08, 1.3, 0.08, D).box(0, 2.62, -2.05, 2.5, 0.9, 0.08, I).box(0, 1.3, -2.05, 2.5, 0.6, 0.08, I);
  for (const x of [-0.56, 0.56]) { b.t(TX.metal).box(x, 1.75, -2.42, 0.62, 1.1, 0.12, S).box(x, 1.24, -2.72, 0.62, 0.14, 0.6, S).t(TX.cloth).box(x, 1.66, -2.72, 0.5, 0.66, 0.34, '#4a6a8a').t(TX.flat).ball(x, 2.18, -2.74, 0.28, x < 0 ? '#e8b088' : '#9a6a48').t(TX.metal).ball(x, 2.27, -2.7, 0.32, '#f0e6c8', { sy: 0.86 }).t(TX.flat).box(x, 2.2, -2.99, 0.4, 0.14, 0.08, '#20243f'); for (const s of [-0.24, 0.24]) b.t(TX.cloth).box(x + s, 1.62, -3.02, 0.13, 0.13, 0.5, '#4a6a8a', { rx: 0.2 }); gl.box(x, 1.84, -3.45, 0.7, 0.12, 0.03, '#7be03a', { jit: 0 }).box(x + 0.2, 1.72, -3.45, 0.16, 0.1, 0.03, '#ffb03a', { jit: 0 }); }
  b.t(TX.metal).wedge(0, 2.5, 3.9, 1.9, 1.7, 1.2, 1.7, 1, A).box(0, 2.56, 6.3, 0.56, 0.56, 4, A).box(0, 3.3, 8.1, 0.14, 1.9, 0.9, '#d8483a').box(0, 2.7, 7.6, 2.4, 0.1, 0.6, C);
  gl.box(0, 2.98, 2.4, 0.4, 0.05, 0.2, '#ff6a4a', { jit: 0 }); gl.box(-1.2, 1.2, -4.2, 0.1, 0.1, 0.1, '#ff3a3a', { jit: 0 }).box(1.2, 1.2, -4.2, 0.1, 0.1, 0.1, '#5aff4a', { jit: 0 });
  const r = new Build(65); r.t(TX.flat); for (let i = 0; i < 4; i++) r.box(Math.cos(i * 1.5708) * 3, 0, Math.sin(i * 1.5708) * 3, 6, 0.05, 0.34, '#20243f', { ry: -i * 1.5708 }); const m = r.mesh(MAT.prop); m.position.set(0, 3.95, 0.3); g.add(m); rot.push([m, 'y']);
  const disc = new THREE.Mesh(new THREE.CircleGeometry(6, 28), new THREE.MeshBasicMaterial({ color: '#20243f', transparent: true, opacity: 0.16, side: THREE.DoubleSide, depthWrite: false })); disc.rotation.x = -Math.PI / 2; disc.position.set(0, 3.96, 0.3); g.add(disc);
  const t = new Build(66); t.t(TX.flat).box(0, 0, 0, 0.05, 1.9, 0.2, '#20243f').box(0, 0, 0, 0.05, 0.2, 1.9, '#20243f'); const tm = t.mesh(MAT.prop); tm.position.set(0.24, 3.5, 8.1); g.add(tm); rot.push([tm, 'x']);
  // two ropes, kicked out when it is time
  const R = new Build(68); R.t(TX.burlap); for (const x of [-1.72, 1.72]) { R.cyl(x, -5.4, 0.35, 0.05, 0.05, 16.2, '#e8c88a', { seg: 5 }); R.t(TX.metal).box(x * 0.9, 2.7, 0.35, 0.5, 0.1, 0.12, S).t(TX.burlap); } const rope = R.mesh(MAT.prop); rope.visible = false; g.add(rope); g.userData.rope = rope;
}
// the jump plane: windows down both sides, benches, and a door that stays open
let skyPlane = null;
function skyModel() {
  if (skyPlane) return skyPlane; const g = (skyPlane = new THREE.Group()), T = new Build(71), gl = new Build(72), O = '#5fae4a', U = '#8fd06a', I = '#a8d890', S = '#30383c'; g.userData.props = [];
  T.t(TX.wood).box(0, -0.1, -0.2, 2.96, 0.2, 9.8, '#b0703a').t(TX.metal).box(0, -0.42, -0.2, 2.3, 0.5, 9.8, U);
  const wall = (s, z0, z1) => { const l = z1 - z0, c = (z0 + z1) / 2; T.t(TX.metal).box(s * 1.45, 0.5, c, 0.12, 1, l, O).box(s * 1.45, 2, c, 0.12, 0.56, l, O); const n = Math.max(1, Math.round(l / 1.25)); for (let i = 0; i <= n; i++) T.box(s * 1.45, 1.36, lerp(z0 + 0.14, z1 - 0.14, i / n), 0.12, 0.74, 0.28, O); T.box(s * 1.38, 1, c, 0.06, 0.05, l, '#ffd35c'); };
  wall(1, -5.1, 4.7); wall(-1, -5.1, 1.35); wall(-1, 2.85, 4.7);
  T.t(TX.metal).box(0, 2.72, -0.2, 1.7, 0.12, 9.8, O); for (const s of [-1, 1]) T.box(s * 1.13, 2.5, -0.2, 0.84, 0.12, 9.8, O, { rz: -s * 0.6 }).t(TX.cloth).box(s * 1.04, 0.12, -1.3, 0.62, 0.24, 5, '#ffd35c').t(TX.metal); T.box(0, 1.2, -5.06, 2.9, 2.9, 0.12, I).box(0, 1.2, 4.66, 2.9, 2.9, 0.12, I); for (let i = 0; i < 7; i++) T.box(0, 2.6, -4.6 + i * 1.45, 2.1, 0.07, 0.07, U); T.box(-0.5, 2.3, 0, 0.04, 0.04, 9, S);
  T.t(TX.stripe).box(-1.45, 0.02, 2.1, 0.2, 0.06, 1.5, '#ffd35c');
  T.t(TX.metal).wedge(0, 1, -5.9, 2.8, 1.7, 2.4, 1.5, 2.6, O).ball(0, 0.7, -7, 1.25, O).t(TX.flat).box(0, 1.9, -6.5, 2, 0.6, 0.9, '#8fe0ff').t(TX.metal).cyl(0, 1.5, 7, 1.4, 0.45, 4.8, O, { seg: 8, rx: -Math.PI / 2 }).box(0, 3.6, 8.7, 0.2, 3.2, 1.9, O).box(0, 2, 8.8, 7.4, 0.18, 1.6, O).box(0, 2.95, -1, 23, 0.32, 3.2, O).box(0, 2.78, -1, 22, 0.1, 2.8, U);
  for (const s of [-1, 1]) { for (let i = 0; i < 3; i++) T.t(TX.flat).box(s * (7 + i * 0.8), 2.96, -1, 0.5, 0.36, 3.24, i % 2 ? INK : '#fff'); T.t(TX.metal).cyl(s * 4, 2.6, -2.6, 0.62, 0.75, 3, '#4a9a3f', { rx: -Math.PI / 2, seg: 10 }); const pr = new THREE.Group(), P = new Build(73); P.t(TX.flat).box(0, 0, 0, 3.2, 0.24, 0.08, INK).box(0, 0, 0, 0.24, 3.2, 0.08, INK).ball(0, 0, -0.1, 0.22, '#ffd35c'); pr.add(P.mesh(MAT.prop, false)); pr.position.set(s * 4, 2.6, -4.2); g.add(pr); g.userData.props.push(pr); }
  g.add(T.mesh(MAT.prop)); gl.box(0, 2.56, -3, 0.4, 0.05, 0.3, '#ffe9b0', { jit: 0 }); g.add(gl.mesh(MAT.glow, false)); for (const [k, c] of [['rd', '#ff3a3a'], ['gr', '#5aff4a']]) { const q = new Build(74); q.box(-1.3, 2.12, 1.1, 0.12, 0.24, 0.24, c, { jit: 0 }); g.add((g.userData[k] = q.mesh(MAT.glow, false))); }
  g.traverse((o) => { o.frustumCulled = false; }); g.visible = false; scene.add(g); return g;
}
// ---- where everything is, worked out from the shared mission clock alone so every screen agrees
const bez = (a, b, c, d, k) => { const q = 1 - k; return q * q * q * a + 3 * q * q * k * b + 3 * q * k * k * c + k * k * k * d; };
function heliAt(O, T) {
  const [hw, hd] = arena.half, x = O.ins.x, z = O.ins.z, s = x > 0 ? -1 : 1, P = [[s * (hw + 66), 46, hd * 0.25], [s * 12, 33, -hd * 0.95], [x - s * 32, 21, z - 28], [x, RIDE_Y, z]], at = (k) => [0, 1, 2].map((i) => bez(P[0][i], P[1][i], P[2][i], P[3][i], k)), k = Math.min(0.998, 1 - (1 - clamp(T / RIDE_T)) ** 1.8), a = at(k), n = at(k + 0.002), m = at(Math.max(0, k - 0.03)), yaw = Math.atan2(a[0] - n[0], a[2] - n[2]), y0 = Math.atan2(m[0] - a[0], m[2] - a[2]), slow = clamp((RIDE_T - T) / 3);
  return { x: a[0], y: a[1] + Math.sin(T * 1.3) * 0.12, z: a[2], yaw, roll: clamp(Math.atan2(Math.sin(yaw - y0), Math.cos(yaw - y0)) * 1.6, -0.3, 0.3) * slow, pitch: -0.07 * slow };
}
const rideSky = () => ({ x0: inOf(game.plan.in).x, z: inOf(game.plan.in).z + 10 });
const rideWho = (q) => ['ride', 'brace', 'rope'].includes(q.act) && !q.rag;
function rideVeh() {   // the group everyone is sitting in, and its seat list
  if (game.phase !== 'play') return null; if (game.intro === 'drop') return [skyModel(), 'sky']; if (game.intro === 'boat') return [boat, 'skiff']; if (game.intro === 'lift') return [truckIn, 'lift']; if (game.intro === 'ride' && game.op?.vIn) return [game.op.vIn, game.op.def.in.veh]; return null;
}
const _rw = V();
function rideSeat(p, out) { const R = rideVeh(); if (!R) return null; const [g, k] = R; let c = SEATS[k][p.slot % SEATS[k].length]; if (k === 'sky') { const q = smooth(clamp((game.T - GREEN_T + 1.5) / 1.1)), d = SKY_STAND[p.slot % 6]; if (q > 0) c = [0, 1, 2, 3].map((i) => lerp(c[i], i === 3 ? d[3] + Math.round((c[3] - d[3]) / TAU) * TAU : d[i], q)); } g.updateMatrixWorld(); out.copy(g.localToWorld(_rw.set(c[0], c[1], c[2]))); return c[3] + (k === 'lift' ? 0 : g.rotation.y); }
// vehicles move first, people after: that order is what keeps a cabin solid around you
function vehicleStep(dt) {
  if (!game.on || !me || game.vs) return; introVehicles(dt); if (game.op) opVehicles(dt); if (game.phase === 'leave') leaveMove(dt);
}
function skyStep(dt) {
  const T = game.T, on = game.intro === 'drop' && T < 15 && game.phase === 'play'; if (!on) { if (skyPlane) skyPlane.visible = false; return; } const g = skyModel(), q = rideSky(), old = !curOp || curOp.def.era < 1950; g.visible = true; g.position.set(q.x0 - 134 + 24 * T, SKY_Y + Math.sin(T * 1.7) * 0.3, q.z); g.rotation.set(0, -Math.PI / 2, 0); g.rotateZ(Math.sin(T * 0.9) * 0.02); g.userData.props.forEach((p) => (p.rotation.z += dt * 40)); const gr = T > GREEN_T; g.userData.rd.visible = !gr; g.userData.gr.visible = gr;
  if (old && T > 0.8 && T < 8 && Math.random() < dt * 2.6) { const c = V(g.position.x + rand(0, 50), SKY_Y + rand(-16, 12), g.position.z + pick([-1, 1]) * rand(14, 32)); puff(c, rand(2, 4), '#3a3560', 1.8, V(0, 0.4, 0)); puff(c, 1.2, '#ffd35c', 0.2, V(), true); sfx('flak', c); if (Math.random() < 0.35) shake = Math.max(shake, 0.18); }
}
function rideInStep(dt) {   // the vehicle that brings you to a story raid
  const O = game.op, v = O.vIn, T = game.T; if (!v || game.intro !== 'ride' || game.phase !== 'play') { if (v && game.phase === 'play') v.visible = false; return; } const kind = O.def.in.veh; if (T < 0.5) O.goT = undefined;
  if (O.goT === undefined && T > (kind === 'heli' ? RIDE_T - 1 : 9) && (T > RIDE_T + 12 || ![...players.values()].some((p) => rideWho(p) || p.in))) O.goT = T; const k = O.goT === undefined ? 0 : T - O.goT; v.visible = k < 8; if (!v.visible) return;
  if (kind === 'heli') { const h = heliAt(O, T), f = k * k * 1.6; v.rotation.order = 'YXZ'; v.position.set(h.x - Math.sin(h.yaw) * f, h.y + k * k * 0.9, h.z - Math.cos(h.yaw) * f); v.rotation.set(h.pitch - clamp(k * 0.1, 0, 0.2), h.yaw, h.roll); v.userData.rope.visible = T > RIDE_T - 1.2 && k < 1.2; if (T > RIDE_T - 3 && k < 2 && Math.random() < dt * 26) puff(V(h.x + rand(-7, 7), 0.3, h.z + rand(-7, 7)), rand(0.6, 1.4), '#e8d0a0', 0.8, V(rand(-2, 2), 0.6, rand(-2, 2))); }
  else { const q = clamp(T / 7.6), e = 1 - (1 - q) ** 2; v.position.set(O.ins.x, kind === 'boat' ? -0.1 + Math.sin(T * 2) * 0.05 : Math.abs(Math.sin(T * 12)) * 0.03 * (1 - q), O.ins.z + (1 - e) * (kind === 'boat' ? 34 : 38) + k * k * 1.1); v.rotation.z = kind === 'boat' ? Math.sin(T * 1.6) * 0.03 : 0; if (kind === 'boat' && q < 1 && Math.random() < dt * 30) puff(V(v.position.x + rand(-1.4, 1.4), 0.2, v.position.z + 3.6), 0.5, '#e8fbff', 0.6, V(0, 0.8, 1)); }
}
// ---- good ground to start from: open, reachable, not in the water and not nose first into a wall
let reachF = null, spotKey = '', spotList = [];
const wetAt = (x, z) => !!curOp && arena.M.waters.some((w) => x > w[0] - 0.5 && x < w[2] + 0.5 && z > w[1] - 0.5 && z < w[3] + 0.5);
const openAt = (x, z, r = 0.55) => x > BOUNDS.x0 + 0.5 && x < BOUNDS.x1 - 0.5 && z > BOUNDS.z0 + 0.5 && z < BOUNDS.z1 - 0.5 && !blocked[cell(x, z)] && !solidsNear(x, z, r).some((s) => !s.dead && hitsBox(s, x, 0.05, z, r, 1.7));
function mainReach() {   // ground you can actually walk from to the jobs
  const key = world + navVersion; if (reachF && reachF.key === key) return reachF.f; const O = curOp ? curOp.exit : { x: 0, z: 78 }; let f = flow(O.x, O.z); const n = f.reduce((a, v) => a + (v < 65535 ? 1 : 0), 0); if (n < 400) f = flow(inOf(game.plan.in).x, inOf(game.plan.in).z); reachF = { key, f }; return f;
}
function startSpot(slot) {
  const I = inOf(game.plan.in), key = [world, navVersion, I.id, I.x, I.z] + ''; if (key !== spotKey) {
    spotKey = key; spotList = []; const f = mainReach(), ground = I.kind === 'ride' && curOp && curOp.def.in.veh !== 'heli', sx = Math.cos(I.yaw), sz = -Math.sin(I.yaw), c = [];
    for (let r = 0; r < 12; r++) for (let a = 0; a < (r ? 24 : 1); a++) { const x = I.x + Math.cos(a * TAU / 24) * r * 0.9, z = I.z + Math.sin(a * TAU / 24) * r * 0.9; if (ground && Math.abs(x - I.x) < 2 && Math.abs(z - I.z) < 4) continue; if (!openAt(x, z) || f[cell(x, z)] === 65535 || wetAt(x, z)) continue; const ahead = Math.abs((x - I.x) * -Math.sin(I.yaw) + (z - I.z) * -Math.cos(I.yaw)); c.push([x, z, r + ahead * 0.8]); }
    c.sort((a, b) => a[2] - b[2]); for (const q of c) if (spotList.length < 4 && spotList.every((s) => Math.hypot(s[0] - q[0], s[1] - q[1]) > 1.35)) spotList.push(q); while (spotList.length < 4) spotList.push([I.x, I.z]); spotList.sort((a, b) => a[0] * sx + a[1] * sz - b[0] * sx - b[1] * sz);
  }
  return spotList[slot % 4];
}
// whoever lands somewhere silly is moved to the nearest honest bit of ground
function safeLand(p) {
  unstick(p.pos); if (p.pos.y > 0.6) return; const f = mainReach(), ok = (x, z) => openAt(x, z, 0.4) && f[cell(x, z)] < 65535; if (ok(p.pos.x, p.pos.z)) return;
  for (let r = 1; r < 30; r++) for (let a = 0; a < 24; a++) { const x = p.pos.x + Math.cos(a * TAU / 24) * r * 0.7, z = p.pos.z + Math.sin(a * TAU / 24) * r * 0.7; if (ok(x, z)) { p.pos.set(x, 0, z); return; } }
}
const floorUnder = (p, dy) => { let y = 0; for (const q of solidsNear(p.pos.x, p.pos.z, 0.4)) if (!q.dead && p.pos.x > q.x0 - 0.3 && p.pos.x < q.x1 + 0.3 && p.pos.z > q.z0 - 0.3 && p.pos.z < q.z1 + 0.3 && q.y1 <= p.pos.y + 1 + dy && q.y1 < 8.9) y = Math.max(y, q.y1); return y; };
const canRope = () => { const v = game.op?.vIn, I = game.op?.ins; return !!v && game.T > RIDE_T - 3.2 && Math.hypot(v.position.x - I.x, v.position.z - I.z) < 14; };
// your go, sitting in something. Space gets you out when you like what you see
function rideStep(p, s, dt, mine) {
  const K = inp.k, go = mine && (K.has('Space') || L.jumpBuf > 0) && !L.spH2; if (mine && !K.has('Space')) L.spH2 = false;
  if (s.st === 7) {   // hopping down: a short arc from the seat to the ground
    s.h += dt / 0.6; const k = Math.min(1, s.h), a = s.a, b = s.b; p.act = ''; p.air = true; p.pos.set(lerp(a.x, b.x, k), lerp(a.y, b.y, k) + Math.sin(k * Math.PI) * 0.7, lerp(a.z, b.z, k)); if (k >= 1) { sfx('land', p.pos); introEnd(p, true); } return;
  }
  const R = rideVeh(); if (!R) { introEnd(p); return; } const [g, kind] = R;
  if (s.st === 6) {   // down the rope
    p.act = 'rope'; const side = p.slot % 2 ? 1 : -1; g.updateMatrixWorld(); _rw.set(side * 1.72, 0, 0.35 + (p.slot > 1 ? 0.28 : -0.1)); g.localToWorld(_rw); s.h += dt; const low = p.pos.y < 3.4; s.v.y = damp(s.v.y, low ? -3.6 : -9, 5, dt); const k = Math.min(1, s.h / 0.35); p.pos.x = lerp(s.a.x, _rw.x, k); p.pos.z = lerp(s.a.z, _rw.z, k); p.pos.y += s.v.y * dt; p.yaw = mine ? p.yaw : g.rotation.y + side * -Math.PI / 2;
    const fy = floorUnder(p, 0.2); if (p.pos.y <= fy) { p.pos.y = fy; safeLand(p); puff(p.pos.clone().setY(p.pos.y + 0.2), 0.9, '#f0cf86', 0.6, V(0, 0.7, 0)); introEnd(p, true, true); sfx('land', p.pos); } return;
  }
  const yaw = rideSeat(p, p.pos); if (s.y0 !== undefined && mine) me.yaw += Math.atan2(Math.sin(g.rotation.y - s.y0), Math.cos(g.rotation.y - s.y0)); s.y0 = g.rotation.y; if (!mine) p.yaw = yaw; else if (!s.aim) { s.aim = 1; me.yaw = yaw; me.pitch = kind === 'heli' ? -0.35 : kind === 'sky' ? -0.05 : 0; } p.act = kind === 'sky' && game.T > GREEN_T - 1.5 ? 'brace' : 'ride';
  const hop = () => { const c = startSpot(p.slot); s.st = 7; s.h = 0; s.a = p.pos.clone(); s.b = V(c[0], 0, c[1]); if (mine) { L.jumpBuf = 0; L.spH2 = true; } };
  if (kind === 'heli') { const T = game.T; if (mine ? canRope() && (go || T > RIDE_T + 9) : T > RIDE_T + 0.3 + p.slot * 0.55) { s.st = 6; s.h = 0; s.a = p.pos.clone(); s.v.set(0, 0, 0); if (mine) { L.jumpBuf = 0; L.spH2 = true; camS.hit([2, 0, 2]); } sfx('chute', p.pos, 0.5); } }
  else if (kind === 'sky') { const l = lz(p), T = game.T; if (mine ? T > GREEN_T && (go || T > LAST_T) : T > GREEN_T + 0.2 + p.slot * 0.35 && (g.position.x > l.x - 46 || T > LAST_T)) { const d = g.localToWorld(_rw.set(...SKY_DOOR)); s.st = 4; s.h = 0; s.a = p.pos.clone().sub(g.position); s.b = d.clone().sub(g.position); if (mine) { L.jumpBuf = 0; L.spH2 = true; } } }
  else if (kind === 'skiff') { if (game.T > 9.3 || (go && game.T > 7)) { s.st = 7; s.h = 0; s.a = p.pos.clone(); s.b = V(-77 + (p.slot % 6) * 1.2, 0.3, 29 + (p.slot % 2) * 1.8); } }
  else if (kind === 'lift') { if (game.T > 12 || (go && game.T > 11.4)) { s.st = 7; s.h = 0; s.a = p.pos.clone(); const I = campIn('lift'); s.b = V(I.x - 3 + (p.slot % 6) * 1.3, 0, I.z + (p.slot % 2) * 1.2); } }
  else if (game.T > (mine ? 10.5 : 8 + p.slot * 0.3) || (go && game.T > 7)) hop();
}
const rideHint = () => { const s = me.in, k = rideVeh()?.[1]; if (s.st === 6 || s.st === 7 || s.st === 4) return ['', 'Hold on']; if (k === 'heli') return canRope() ? ['Space', 'Rope down here', 1] : ['', 'Look out of the door. Ropes soon']; if (k === 'sky') return game.T > GREEN_T ? ['Space', 'Jump!', 1] : ['', 'Look out of the window. Wait for green']; return game.T > 7 && k !== 'lift' ? ['Space', 'Hop out', 1] : ['', 'Look around']; };
