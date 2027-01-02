// ===== Mission prep for the story raids: where you start, how you leave, what you wear and what you smuggle in =====
// Extra starts and exits are found on each map itself: open ground, joined to the jobs, well clear of where guards stand and walk
const PREP_SIDES = { n: ['North', 0, -1], s: ['South', 0, 1], w: ['West', -1, 0], e: ['East', 1, 0] };
const PREP_PLACE = { jungle: 'treeline', beach: 'shore', desert: 'dunes', farm: 'fields', city: 'alley', forest: 'woods', sea: 'rail' };
const OP_KITS = [
  { id: 'none', n: 'Nothing extra', d: 'Travel light.', need: 0 }, { id: 'plates', n: 'Plate carrier', d: 'Start with full armor and spare plates.', need: 1 }, { id: 'bang', n: 'Demolition bag', d: 'Three more explosives.', need: 2 },
  { id: 'ammo', n: 'Ammo bag', d: 'Twice the spare ammo.', need: 3 }, { id: 'pockets', n: 'Gadget pouch', d: 'Four more of your gadget.', need: 4 },
];
// ---- mastery: five things to pull off on each map, each one opens more prep
const opFeats = (o) => [['done', 'Finish the mission'], ['ghost', 'Never get spotted'], ['extra', opHasExtra(o) ? 'Do every optional job' : 'Nobody goes down'], ['alt', 'Leave a different way'], ['quiet', 'Never fire a shot']];
const opHasExtra = (o) => { if (o.extra === undefined) { let yes = false; const M = new Proxy({ K: { hw: o.half[0], hd: o.half[1] } }, { get: (t, k) => (k === 'K' ? t.K : (...a) => { if (a.some((v) => v && typeof v === 'object' && v.opt)) yes = true; return 0; }) }); try { o.build(M); } catch { /* only counting */ } o.extra = yes; } return o.extra; };
const featsDone = (id) => ({ ...(prof.ops?.[id] ? { done: 1 } : {}), ...(prof.mast?.[id] || {}) });
const mastery = (id) => Object.keys(featsDone(id)).length;
const prepOpen = (id, q) => prof.all || mastery(id) >= q.need;

// ---- finding the spots
function opSpots(A) {
  if (A.spots) return A.spots;
  const op = A.op, M = A.M, [hw, hd] = A.half, W = hw * 2 + 1, H = hd * 2 + 1, bad = new Uint8Array(W * H), seen = new Uint8Array(W * H);
  const inside = (x, z) => x >= -hw && x <= hw && z >= -hd && z <= hd, id = (x, z) => (Math.round(z) + hd) * W + Math.round(x) + hw;
  const fill = (x0, z0, x1, z1) => { for (let z = Math.max(-hd, Math.ceil(z0)); z <= Math.min(hd, Math.floor(z1)); z++) for (let x = Math.max(-hw, Math.ceil(x0)); x <= Math.min(hw, Math.floor(x1)); x++) bad[id(x, z)] = 1; };
  for (const s of A.solids) if (!s.dead && s.nav && s.y0 < 1.3 && s.y1 > 0.5) fill(s.x0 - 0.36, s.z0 - 0.36, s.x1 + 0.36, s.z1 + 0.36);
  for (const e of M.evs || []) fill(e.x - 1.6, e.z - 1.6, e.x + 1.6, e.z + 1.6);
  for (const [x0, z0, x1, z1] of M.waters) fill(x0 - 0.6, z0 - 0.6, x1 + 0.6, z1 + 0.6);
  // flood out from beside the way out, so nothing walled off is ever offered
  const queue = [];
  const from = (x, z) => { for (let r = 0; r < 9 && !queue.length; r++) for (let dz = -r; dz <= r; dz++) for (let dx = -r; dx <= r; dx++) { const a = Math.round(x) + dx, b = Math.round(z) + dz; if (!queue.length && inside(a, b) && !bad[id(a, b)]) { queue.push([a, b]); seen[id(a, b)] = 1; } } };
  from(op.out.x, op.out.z);
  for (let h = 0; h < queue.length; h++) { const [x, z] = queue[h]; for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const a = x + dx, b = z + dz; if (inside(a, b) && !bad[id(a, b)] && !seen[id(a, b)]) { seen[id(a, b)] = 1; queue.push([a, b]); } } }
  const free = (x, z) => inside(x, z) && seen[id(x, z)] === 1;
  const posts = M.guards.flatMap((g) => (g.pts ? g.pts.map((p) => [p[0], p[1]]) : [[g.x, g.z]]));
  const guardD = (x, z) => posts.reduce((m, [a, b]) => Math.min(m, Math.hypot(a - x, b - z)), 99);
  const far = (x, z, q) => Math.hypot(q.x - x, q.z - z);
  // room for four abreast, facing yaw
  const room = (x, z, yaw) => { const sx = Math.round(Math.cos(yaw)), sz = Math.round(-Math.sin(yaw)); for (let k = -2; k <= 2; k++) if (!free(x + sx * k, z + sz * k)) return false; return free(x - sz, z + sx); };
  // ---- the edges of the map
  const edge = (need, inset) => { const list = []; for (const [side, [, dx, dz]] of Object.entries(PREP_SIDES)) { const yaw = Math.atan2(dx, dz), len = dx ? hd : hw; let best = null; for (const k of inset) for (let t = -len + 4; t <= len - 4; t++) { const x = dx ? dx * (hw - k) : t, z = dz ? dz * (hd - k) : t; if (!room(x, z, yaw)) continue; const g = guardD(x, z); if (g < need) continue; const score = Math.min(g, 26) - Math.abs(t) * 0.04; if (!best || score > best.score) best = { side, x, z, yaw, g, score, vec: [dx, dz] }; } if (best) list.push(best); } return list; };
  let edges = edge(12, [3, 5, 7]); if (edges.length < 3) edges = edge(8, [2, 4, 6, 8]); if (edges.length < 2) edges = edge(4, [2, 4, 6, 8, 10]);
  const byFoot = edges.filter((q) => far(q.x, q.z, op.in) > 14 && far(q.x, q.z, op.out) > 10).sort((a, b) => b.score - a.score), pool = byFoot.length >= 2 ? byFoot : edges.slice().sort((a, b) => far(b.x, b.z, op.in) - far(a.x, a.z, op.in));
  const footA = pool[0], footB = pool[1];
  const exitPool = edge(9, [2, 3, 5]).concat(edges).sort((a, b) => Math.min(far(b.x, b.z, op.out), 50) + Math.min(b.g, 20) - (b.side === footA?.side ? 25 : 0) - (Math.min(far(a.x, a.z, op.out), 50) + Math.min(a.g, 20) - (a.side === footA?.side ? 25 : 0))), footOut = exitPool[0];
  // ---- somewhere inside, for walking in wearing their clothes
  const jobs = M.obj.filter((o) => !o.opt), mid = { x: jobs.reduce((a, o) => a + o.x, 0) / (jobs.length || 1), z: jobs.reduce((a, o) => a + o.z, 0) / (jobs.length || 1) };
  const inner = (skip) => { let best = null; for (const need of [9, 7, 5, 3]) { for (let z = -hd + 4; z <= hd - 4; z++) for (let x = -hw + 4; x <= hw - 4; x++) { const g = guardD(x, z); if (g < need || (skip && far(x, z, skip) < 10) || M.obj.some((o) => far(x, z, o) < 9)) continue; const dx = mid.x - x, dz = mid.z - z, yaw = Math.abs(dx) > Math.abs(dz) ? (dx > 0 ? -Math.PI / 2 : Math.PI / 2) : dz > 0 ? Math.PI : 0; const score = -Math.hypot(dx, dz); if (best && score <= best.score) continue; if (room(x, z, yaw)) best = { x, z, yaw, score }; } if (best) return best; } return null; };
  const hide = inner() || footA, hide2 = inner(hide) || hide;
  // ---- room to park something else
  let ride = null; { const clear = (x, z) => { for (let dz = -3; dz <= 3; dz++) for (let dx = -2; dx <= 2; dx++) if (!free(x + dx, z + dz)) return false; return true; }; for (const need of [10, 6, 3, 0]) { for (let z = -hd + 5; z <= hd - 5; z += 1) for (let x = -hw + 4; x <= hw - 4; x += 1) { if (!clear(x, z)) continue; const g = guardD(x, z), d = far(x, z, op.out); if (g < need || d < 18 || (footOut && far(x, z, footOut) < 10)) continue; const score = Math.min(d, 60) + Math.min(g, 20); if (!ride || score > ride.score) ride = { x, z, score }; } if (ride) break; } }
  // ---- what you are offered
  const Cap = (s) => s[0].toUpperCase() + s.slice(1), place = PREP_PLACE[op.land] || 'edge', edgeName = (q) => `${PREP_SIDES[q.side][0]} ${place}`;
  const ins = [{ id: 'main', n: op.in.n, d: 'The planned arrival. You ride in with the squad.', kind: op.in.kind, x: op.in.x, z: op.in.z, yaw: op.in.yaw || 0, need: 0 }];
  const walk = (key, q, need) => q && ins.push({ id: key, n: edgeName(q), d: 'Walk in quietly on foot. No engine, no welcome party.', kind: 'walk', x: q.x, z: q.z, yaw: q.yaw, need });
  walk('footA', footA, 0); walk('footB', footB, 1);
  if (hide) ins.push({ id: 'guard', n: 'Guard uniform', d: 'Start inside, dressed as one of them. Running near them or shooting gives you away.', kind: 'walk', x: hide.x, z: hide.z, yaw: hide.yaw, dis: 1, need: 2 });
  if (hide2) ins.push({ id: 'officer', n: 'Officer uniform', d: 'Start inside as an officer. Nobody questions the hat.', kind: 'walk', x: hide2.x, z: hide2.z, yaw: hide2.yaw, dis: 2, need: 4 });
  const outs = [{ id: 'main', n: Cap(op.out.n.replace(/^the /, 'the ')), d: op.out.d || 'The planned way home.', x: op.out.x, z: op.out.z, veh: op.out.veh, vx: op.out.vx || 0, dir: op.out.dir || -1, foot: 0, need: 0 }];
  if (footOut) outs.push({ id: 'foot', n: edgeName(footOut), d: 'Everyone walks out. Nothing to wait for.', x: footOut.x, z: footOut.z, foot: 1, vec: footOut.vec, need: 0 });
  if (ride) { const veh = op.out.veh === 'truck' || op.land === 'sea' ? 'heli' : 'truck'; outs.push({ id: 'alt', n: veh === 'truck' ? 'Borrowed truck' : op.out.veh === 'heli' ? 'Second helicopter' : 'Helicopter pickup', d: veh === 'truck' ? 'Their truck, keys in it.' : 'A pickup on the far side of the map.', x: ride.x, z: ride.z, veh, vx: 0, dir: -1, foot: 0, need: 3 }); }
  if (op.solo) { if (op.out.foot) Object.assign(outs[0], { foot: 1, vec: op.out.vec }); return (A.spots = { ins: [ins[0]], outs: [outs[0]] }); }
  return (A.spots = { ins, outs });
}
// building a map is only done once, so looking at the plan costs nothing when you then play it
const opArena = (id) => { const A = (arenaCache['op:' + id] ||= buildOpWorld(id)); arenaTidy('op:' + id); return A; };
const prepSaved = (id) => { const od = opDef(id); if (od?.war) return { wn: prof.warN || 35 }; if (od?.boss || od?.wave) return 0; if (od?.heist) return { hs: heistCard(od.heist) }; const s = opSpots(opArena(id)), p = prof.prep?.[id] || {}, ok = (list, v) => { const q = list.find((e) => e.id === v); return q && prepOpen(id, q) ? v : list[0].id; }; return { in: ok(s.ins, p.in), out: ok(s.outs, p.out), kit: ok(OP_KITS, p.kit) }; };
const prepChoose = (id, k, v) => { (prof.prep ||= {})[id] = { ...prepSaved(id), [k]: v }; };
const cleanPrep = (A, p) => { const s = opSpots(A), pick2 = (list, v) => list.find((e) => e.id === v) || list[0]; return { in: pick2(s.ins, p?.in).id, out: pick2(s.outs, p?.out).id, kit: pick2(OP_KITS, p?.kit).id }; };
// after a win: note what was pulled off, and say what that opened
function opEarn(id, M) {
  if (isOld(opDef(id))) return null;
  const o = OPS.find((q) => q.id === id), before = mastery(id), got = featsDone(id), O = game.op; got.done = 1; if (!M.spotted) got.ghost = 1; if (opHasExtra(o) ? O && O.obj.every((q, i) => !q.opt || opDone(i)) : !M.downs) got.extra = 1; if (game.prep && game.prep.out !== 'main') got.alt = 1; if (!M.shots) got.quiet = 1;
  (prof.mast ||= {})[id] = got; const after = mastery(id); if (after <= before) return null;
  const s = O ? opSpots(opArena(id)) : null, opened = s ? [...s.ins, ...s.outs, ...OP_KITS].filter((q) => q.need > before && q.need <= after).map((q) => q.n) : [];
  return [`Mastery ${after} of 5`, opened.length ? `Unlocked: ${opened.join(', ')}` : 'Everything here is yours now'];
}
