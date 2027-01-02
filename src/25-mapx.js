// ===== Bigger maps, furnished buildings, landmarks, hiding places and extra ways round =====
// Story maps are still written small in the mission list; everything there is spread out by GROW here, then the new room is filled
const GROW = 1.3;
const gr = (v) => Math.round(v * GROW * 10) / 10;
// then a whole ring of new ground goes round the outside (see 26-districts.js)
const RINGW = { sea: [17, 7], default: [29, 30] };
for (const o of OPS) if (!o.camp && !o.plain) {
  o.halfS = o.half; o.half0 = [Math.round(o.half[0] * GROW), Math.round(o.half[1] * GROW)]; const R = RINGW[o.land] || RINGW.default; o.half = [o.half0[0] + R[0], o.half0[1] + R[1]];
  for (const [k, q] of [['in0', o.in], ['out0', o.out]]) { q.x = gr(q.x); q.z = gr(q.z); if (q.vx) q.vx = gr(q.vx); o[k] = { x: q.x, z: q.z }; if (o.land !== 'sea' && q.veh !== 'boat' && o.id !== 'kohtang' && Math.abs(q.z) > o.half0[1] * 0.58) q.z = Math.round(q.z + Math.sign(q.z) * (R[1] - 1)); }
}

// the builder a mission writes to: same words, spread-out places. Walls and trees are held back until everything is known
function opGrown(M, op) {
  const S0 = op.halfS, HN = op.half, sea = op.land === 'sea', ex = (v) => (!sea && Math.abs(v) >= S0[0] - 0.6 ? Math.sign(v) * HN[0] : gr(v)), ez = (v) => (Math.abs(v) >= S0[1] - 0.6 ? Math.sign(v) * HN[1] : gr(v));
  const walls = [], houses = [], later = [], pts = (l) => l.map(([x, z]) => [gr(x), gr(z)]), at = (name) => (x, z, ...rest) => M[name](gr(x), gr(z), ...rest);
  const P = { ...M, walls, houses, later };
  for (const n of ['tent', 'crates', 'barrels', 'bags', 'rock', 'tree', 'lamp', 'pad', 'tower', 'car', 'wreck', 'post', 'nap', 'boss', 'job', 'use', 'boom', 'free', 'ko', 'hold']) P[n] = at(n);
  Object.assign(P, {
    paint: (x0, z0, x1, z1, c) => M.paint(ex(x0), ez(z0), ex(x1), ez(z1), c),
    water: (x0, z0, x1, z1) => { const a = ex(x0), b = ez(z0), c = ex(x1), d = ez(z1); if (sea && d - b > 60) { let z = b; for (const g of [-31, 27]) { M.water(a, z, c, g - 1.7); M.paint(a - 1, g - 1.7, c + 1, g + 1.7, ['#c98a4a', TX.wood]); M.marks.push({ x: (a + c) / 2, z: g, hole: 1 }); z = g + 1.7; } M.water(a, z, c, d); } else M.water(a, b, c, d); },
    wall: (x0, z0, x1, z1, h, c, t) => sea && x0 === x1 && Math.abs(z1 - z0) > 60 ? [[z0, -25.4], [-22.3, 19.3], [22.3, z1]].forEach(([a, b]) => walls.push([gr(x0), gr(a), gr(x1), gr(b), h, c, t])) : walls.push([ex(x0), ez(z0), ex(x1), ez(z1), h ?? 2.6, c, t]),
    house: (x, z, w, d, o = {}) => houses.push({ x: gr(x), z: gr(z), w: gr(w), d: gr(d), o }),
    block: (x, z, w, d, ...rest) => M.block(gr(x), gr(z), gr(w), gr(d), ...rest),
    stack: (x, z, w, d, ...rest) => M.stack(gr(x), gr(z), gr(w), gr(d), ...rest),
    clear: (x, z, r) => M.clear(gr(x), gr(z), r * GROW),
    patrol: (l, o) => M.patrol(pts(l), o),
    reinforce: (...p) => M.reinforce(...pts(p)),
    scatter: (n, x0, z0, x1, z1, k) => later.push([Math.round(n * (sea ? 1.5 : 2.9)), ...[x0, z0, x1, z1].map((v) => (v === undefined ? undefined : gr(v))), k]),
  });
  return P;
}

// ---- what is already taken, on a 1 m grid
function occupancy(hw, hd) {
  const W = hw * 2 + 1, H = hd * 2 + 1, a = new Uint8Array(W * H);
  const mark = (x0, z0, x1, z1) => { for (let z = Math.max(-hd, Math.floor(z0)); z <= Math.min(hd, Math.ceil(z1)); z++) for (let x = Math.max(-hw, Math.floor(x0)); x <= Math.min(hw, Math.ceil(x1)); x++) a[(z + hd) * W + x + hw] = 1; };
  const free = (x0, z0, x1, z1) => { if (x0 < -hw + 1 || x1 > hw - 1 || z0 < -hd + 1 || z1 > hd - 1) return false; for (let z = Math.floor(z0); z <= Math.ceil(z1); z++) for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) if (a[(z + hd) * W + x + hw]) return false; return true; };
  const dot = (x, z, r) => mark(x - r, z - r, x + r, z + r);
  // the open rectangle nearest to where we would like it (ax, az run -1..1 across the map)
  const find = (w, d, ax, az, ok, gap = 1.6) => { let best = null, bs = 1e9; const gx = ax * (hw - w / 2 - 2), gz = az * (hd - d / 2 - 2); for (let z = -hd + d / 2 + 2; z <= hd - d / 2 - 2; z += 2) for (let x = -hw + w / 2 + 2; x <= hw - w / 2 - 2; x += 2) { const s = (x - gx) ** 2 + (z - gz) ** 2; if (s < bs && (!ok || ok(x, z)) && free(x - w / 2 - gap, z - d / 2 - gap, x + w / 2 + gap, z + d / 2 + gap)) { bs = s; best = { x: Math.round(x), z: Math.round(z) }; } } return best; };
  return { mark, dot, free, find };
}
const segDist = (x, z, a, b) => { const dx = b[0] - a[0], dz = b[1] - a[1], k = clamp(((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz || 1), 0, 1); return Math.hypot(x - a[0] - dx * k, z - a[1] - dz * k); };
// how close a spot is to anything a person stands at or walks along
function peopleDist(M, x, z) {
  let m = 99; for (const g of M.guards) { if (!g.pts) { m = Math.min(m, Math.hypot(g.x - x, g.z - z)); continue; } for (let i = 0; i < g.pts.length; i++) m = Math.min(m, segDist(x, z, g.pts[i], g.pts[(i + 1) % g.pts.length])); }
  for (const o of M.obj) m = Math.min(m, Math.hypot(o.x - x, o.z - z)); for (const o of M.sides || []) m = Math.min(m, Math.hypot(o.x - x, o.z - z)); return m;
}
const solidIn = (S, x0, z0, x1, z1) => S.some((s) => s.y0 < 1.3 && s.y1 > 0.5 && s.x1 > x0 && s.x0 < x1 && s.z1 > z0 && s.z0 < z1);

// ---- walls, with one broken stretch in every long one so there is another way through
function buildWalls(M, walls) {
  let n = 0;
  for (const [x0, z0, x1, z1, h, c, t] of walls) {
    const ax = Math.abs(x1 - x0) >= Math.abs(z1 - z0), a0 = ax ? x0 : z0, a1 = ax ? x1 : z1, fix = ax ? z0 : x0, L = a1 - a0;
    let gap = null;
    if (Math.abs(L) >= 20 && h >= 2) for (const k of n++ % 2 ? [0.3, 0.72, 0.45, 0.6] : [0.7, 0.28, 0.55, 0.4]) { const a = a0 + L * k; if (!solidIn(M.K.S, ax ? a - 1.6 : fix - 2.4, ax ? fix - 2.4 : a - 1.6, ax ? a + 1.6 : fix + 2.4, ax ? fix + 2.4 : a + 1.6)) { gap = a; break; } }
    const run = (p, q) => M.wall(ax ? p : x0, ax ? z0 : p, ax ? q : x1, ax ? z1 : q, h, c, t);
    if (gap === null) { M.wall(x0, z0, x1, z1, h, c, t); continue; }
    const s = Math.sign(L); run(a0, gap - s * 1.3); run(gap + s * 1.3, a1);
    for (const e of [-1, 1]) for (let i = 0; i < 4; i++) M.K.B.t(TX.stone).box((ax ? gap + e * (1.2 - i * 0.12) : fix + (M.rng() - 0.5) * 1.6), 0.09 + (i % 2) * 0.06, (ax ? fix + (M.rng() - 0.5) * 1.6 : gap + e * (1.2 - i * 0.12)), 0.3 + M.rng() * 0.3, 0.18, 0.3 + M.rng() * 0.3, c || '#d8a070', { ry: M.rng() * 3 });
    M.marks.push({ x: ax ? gap : fix, z: ax ? fix : gap, hole: 1 });
  }
}

// ---- stairs up the side of a flat roof: high ground, and a way over
function roofStairs(M, H, occ) {
  const { x, z, w, d, o } = H, h = (o.h || 3) + 0.28, n = Math.ceil(h / 0.36), len = n * 0.5, doors = o.doors || 's';
  for (const side of ['w', 'e', 'n', 's']) {
    const ax = side === 'n' || side === 's', s = side === 'w' || side === 'n' ? -1 : 1, L = ax ? w : d;
    if (doors.includes(side) || L < len - 0.5) continue;
    const off = (ax ? d : w) / 2 + 0.85, cx = ax ? x : x + s * off, cz = ax ? z + s * off : z;
    const rx = ax ? len / 2 : 0.65, rz = ax ? 0.65 : len / 2;
    if (solidIn(M.K.S, cx - rx - (ax ? 1.4 : 0), cz - rz - (ax ? 0 : 1.4), cx + rx + (ax ? 0.2 : 0), cz + rz + (ax ? 0 : 0.2)) || peopleDist(M, cx, cz) < 2.2) continue;
    for (let i = 0; i < n; i++) { const hh = (h * (i + 1)) / n, k = -len / 2 + (i + 0.5) * 0.5, px = cx + (ax ? k : 0), pz = cz + (ax ? 0 : k), W = ax ? 0.52 : 1.2, D = ax ? 1.2 : 0.52; M.K.B.t(TX.wood).box(px, hh - 0.1, pz, W, 0.2, D, i % 2 ? '#b8713a' : '#d68f4a'); if (i % 2) M.K.B.t(TX.bark).box(px, (hh - 0.2) / 2, pz, 0.14, hh - 0.2, 0.14, '#6a4a2e'); M.K.sol(px - W / 2, 0, pz - D / 2, px + W / 2, hh, pz + D / 2); }
    (M.stairs ||= []).push({ x: cx, z: cz, ax, len, h }); occ.mark(cx - rx - 1.4, cz - rz - 1.4, cx + rx + 0.4, cz + rz + 0.4); M.clear(cx, cz, len / 2 + 0.8); return side;
  }
  return null;
}

// ---- things to put indoors, against the walls
const FURNITURE = {
  bed(B, sol, x, z, ax) { const W = ax ? 1.9 : 0.9, D = ax ? 0.9 : 1.9; B.t(TX.wood).box(x, 0.22, z, W, 0.34, D, '#a0602a').t(TX.cloth).box(x, 0.46, z, W - 0.1, 0.16, D - 0.1, '#8f7be0').box(x - (ax ? 0.65 : 0), 0.6, z - (ax ? 0 : 0.65), ax ? 0.4 : 0.7, 0.14, ax ? 0.7 : 0.4, '#fff3cf'); sol(x - W / 2, 0, z - D / 2, x + W / 2, 0.56, z + D / 2, { see: false }); },
  table(B, sol, x, z, ax, rng) { const W = ax ? 1.6 : 0.85, D = ax ? 0.85 : 1.6; B.t(TX.wood).box(x, 0.8, z, W, 0.1, D, '#c9824a'); for (const a of [-1, 1]) for (const b of [-1, 1]) B.box(x + a * (W / 2 - 0.1), 0.38, z + b * (D / 2 - 0.1), 0.09, 0.76, 0.09, '#7a4a2a'); for (let i = 0; i < 3; i++) B.t(TX.flat).box(x + (rng() - 0.5) * (W - 0.4), 0.91, z + (rng() - 0.5) * (D - 0.4), 0.22, 0.12, 0.16, ['#ffe05a', '#e8eeff', '#ff5a4a'][i]); sol(x - W / 2, 0, z - D / 2, x + W / 2, 0.86, z + D / 2, { see: false }); },
  shelf(B, sol, x, z, ax, rng) { const W = ax ? 1.7 : 0.55, D = ax ? 0.55 : 1.7; B.t(TX.wood); for (const y of [0.1, 0.75, 1.4, 2.05]) B.box(x, y, z, W, 0.1, D, '#8a5a3a'); for (const e of [-1, 1]) B.box(x + (ax ? e * 0.82 : 0), 1.05, z + (ax ? 0 : e * 0.82), ax ? 0.08 : 0.55, 2.1, ax ? 0.55 : 0.08, '#8a5a3a'); B.t(TX.crate); for (const y of [0.4, 1.05, 1.7]) for (let i = -1; i < 2; i++) B.box(x + (ax ? i * 0.52 : 0), y, z + (ax ? 0 : i * 0.52), 0.34 + rng() * 0.14, 0.36 + rng() * 0.16, 0.34 + rng() * 0.1, ['#e59a45', '#7a9a52', '#5a8ad8', '#d8483a'][(rng() * 4) | 0]); sol(x - W / 2, 0, z - D / 2, x + W / 2, 2.1, z + D / 2, { noClimb: true }); },
  locker(B, sol, x, z, ax) { const W = ax ? 1.3 : 0.6, D = ax ? 0.6 : 1.3; B.t(TX.metal).box(x, 0.95, z, W, 1.9, D, '#5ab0a0'); for (const e of [-0.33, 0.33]) B.t(TX.flat).box(x + (ax ? e : 0), 1.45, z + (ax ? 0 : e), ax ? 0.4 : 0.66, 0.06, ax ? 0.66 : 0.4, '#20243f'); sol(x - W / 2, 0, z - D / 2, x + W / 2, 1.9, z + D / 2, { noClimb: true }); },
  boxes(B, sol, x, z, ax, rng) { B.t(TX.crate).box(x, 0.45, z, 0.9, 0.9, 0.9, '#e59a45', { jit: 0.1 }).box(x + (ax ? 0.75 : 0.05), 0.3, z + (ax ? 0.05 : 0.75), 0.6, 0.6, 0.6, '#c9824a').box(x, 1.15, z, 0.5, 0.5, 0.5, '#7a9a52', { ry: rng() }); sol(x - 0.45, 0, z - 0.45, x + 0.45, 0.9, z + 0.45); },
  couch(B, sol, x, z, ax) { const W = ax ? 1.8 : 0.8, D = ax ? 0.8 : 1.8; B.t(TX.leather).box(x, 0.3, z, W, 0.45, D, '#d8483a').t(TX.cloth).box(x, 0.6, z, W - 0.3, 0.14, D - 0.3, '#ff7a6a'); sol(x - W / 2, 0, z - D / 2, x + W / 2, 0.66, z + D / 2, { see: false }); },
};
function furnish(M, H) {
  const { x, z, w, d, o } = H, B = M.K.B, sol = M.K.sol, rng = M.rng, doors = o.doors || 's', kinds = Object.keys(FURNITURE);
  for (const side of ['n', 's', 'w', 'e']) {
    const ax = side === 'n' || side === 's', s = side === 'w' || side === 'n' ? -1 : 1, L = ax ? w : d;
    for (let p = -L / 2 + 1.7; p <= L / 2 - 1.7; p += 2.6) {
      if ((doors.includes(side) && Math.abs(p) < 2.3) || rng() < 0.35) continue;
      const px = ax ? x + p : x + s * (w / 2 - 0.65), pz = ax ? z + s * (d / 2 - 0.65) : z + p;
      if (peopleDist(M, px, pz) < 2 || solidIn(M.K.S, px - 1.05, pz - 1.05, px + 1.05, pz + 1.05) && solidIn(M.K.S, px - (ax ? 0.95 : 0.3), pz - (ax ? 0.3 : 0.95), px + (ax ? 0.95 : 0.3), pz + (ax ? 0.3 : 0.95))) continue;
      FURNITURE[kinds[(rng() * kinds.length) | 0]](B, sol, px, pz, ax, rng);
    }
  }
  if (w * d > 70) { B.t(TX.dots).box(x, 0.03, z, Math.min(w - 4, 5), 0.02, Math.min(d - 4, 3.6), ['#ff5a7a', '#8a5fd8', '#2fa3d8'][(rng() * 3) | 0], { jit: 0 }); if (peopleDist(M, x, z) > 2.6 && !solidIn(M.K.S, x - 2, z - 2, x + 2, z + 2)) FURNITURE.table(B, sol, x, z, w > d, rng); }
}

// ---- landmarks. Each says how much room it needs, then builds itself in the middle of it
const stall = (M, x, z, c) => { const B = M.K.B; B.t(TX.wood).box(x, 0.5, z, 2.4, 1, 0.8, '#c9824a'); M.K.sol(x - 1.2, 0, z - 0.4, x + 1.2, 1, z + 0.4, { see: false }); for (const a of [-1.15, 1.15]) for (const b of [-0.9, 0.5]) { B.t(TX.bark).cyl(x + a, 1.2, z + b, 0.06, 0.07, 2.4, '#6a4a2e', { seg: 5 }); } for (let i = -2; i < 2; i++) B.t(TX.cloth).box(x + (i + 0.5) * 0.66, 2.45, z - 0.2, 0.66, 0.08, 2, i % 2 ? '#fff3cf' : c, { rx: 0.16 }); for (let i = 0; i < 5; i++) B.t(TX.dots).ball(x - 0.9 + i * 0.45, 1.13, z, 0.16, ['#ff8a1c', '#7be03a', '#ff5a4a', '#ffe05a'][(i + (x | 0)) & 3], { det: 0 }); };
const LANDMARKS = {
  watertower: { n: 'Water tower', w: 4, d: 4, make(M, x, z) { const B = M.K.B; for (const [a, b] of [[-1.3, -1.3], [1.3, -1.3], [-1.3, 1.3], [1.3, 1.3]]) { B.t(TX.bark).cyl(x + a, 3.2, z + b, 0.14, 0.18, 6.4, '#8a5a3a', { seg: 6 }); M.K.sol(x + a - 0.18, 0, z + b - 0.18, x + a + 0.18, 6.4, z + b + 0.18, { noClimb: true }); } for (const y of [2.2, 4.4]) B.t(TX.wood).box(x, y, z - 1.3, 2.7, 0.12, 0.12, '#a8703a').box(x, y, z + 1.3, 2.7, 0.12, 0.12, '#a8703a'); B.t(TX.wood).cyl(x, 7.6, z, 2.1, 2.1, 2.4, '#d9603a', { seg: 11 }).t(TX.flat).cyl(x, 7.1, z, 2.14, 2.14, 0.18, '#3a3a68', { seg: 11 }).cyl(x, 8.2, z, 2.14, 2.14, 0.18, '#3a3a68', { seg: 11 }).t(TX.metal).cyl(x, 9.3, z, 0.1, 2.35, 1.2, '#8fa6d8', { seg: 11 }); M.K.sol(x - 1.8, 6.4, z - 1.8, x + 1.8, 8.8, z + 1.8, { nav: false }); } },
  mast: { n: 'Radio mast', w: 5, d: 4, make(M, x, z) { const B = M.K.B; for (const [a, b] of [[-0.5, -0.5], [0.5, -0.5], [-0.5, 0.5], [0.5, 0.5]]) B.t(TX.metal).cyl(x - 1 + a * 0.6, 6, z + b * 0.6, 0.06, 0.09, 12, '#d8483a', { seg: 4 }); for (let y = 1; y < 12; y += 1.4) B.t(TX.flat).box(x - 1, y, z, 0.7, 0.07, 0.7, '#e8eeff'); M.K.sol(x - 1.45, 0, z - 0.45, x - 0.55, 12, z + 0.45, { noClimb: true }); M.K.G.ball(x - 1, 12.3, z, 0.24, '#ff4a3d', { jit: 0 }); B.t(TX.metal).box(x + 1.3, 1, z, 1.8, 2, 2, '#8fa6d8').t(TX.flat).box(x + 1.3, 2.1, z, 2, 0.16, 2.2, '#3a3a68'); M.K.sol(x + 0.4, 0, z - 1, x + 2.2, 2, z + 1, { noClimb: true }); M.K.G.box(x + 1.3, 1.3, z + 1.02, 0.7, 0.4, 0.04, '#7be03a', { jit: 0 }); } },
  chapel: { n: 'Chapel', w: 9, d: 11, make(M, x, z) { const o = { h: 3.4, c: '#f4ecff', roof: '#d8483a', doors: 's' }; M.house(x, z, 8, 10, o); const B = M.K.B; B.t(TX.stone).box(x, 5.2, z - 4.2, 2.2, 3.2, 2.2, '#f4ecff').t(TX.burlap).wedge(x, 8, z - 4.2, 2.8, 2.8, 0.2, 0.2, 2.6, '#d8483a').t(TX.flat).box(x, 9.9, z - 4.2, 0.12, 1.2, 0.12, '#ffc21a').box(x, 10.1, z - 4.2, 0.6, 0.12, 0.12, '#ffc21a'); M.K.G.box(x, 5.6, z - 3.08, 0.8, 1.2, 0.04, '#ffd870', { jit: 0 }); for (let i = 0; i < 3; i++) for (const a of [-1.8, 1.8]) { B.t(TX.wood).box(x + a, 0.3, z - 1.6 + i * 1.7, 2, 0.6, 0.5, '#a0602a'); M.K.sol(x + a - 1, 0, z - 1.85 + i * 1.7, x + a + 1, 0.6, z - 1.35 + i * 1.7, { see: false }); } } },
  pagoda: { n: 'Pagoda', w: 9, d: 9, make(M, x, z) { M.house(x, z, 8, 8, { h: 3, c: '#ff9a7a', roof: '#3a8a66', doors: 'se' }); const B = M.K.B; for (let i = 0; i < 2; i++) { const y = 4.2 + i * 2.1, k = 4.6 - i * 1.6; B.t(TX.wood).box(x, y, z, k, 1.3, k, '#ff9a7a').t(TX.burlap).wedge(x, y + 1.05, z, k + 2.2, k + 2.2, k - 0.6, k - 0.6, 0.8, '#3a8a66'); } M.K.G.ball(x, 8.2, z, 0.3, '#ffe05a', { jit: 0 }); } },
  barn: { n: 'Barn', w: 11, d: 9, make(M, x, z) { M.house(x, z, 10, 8, { h: 3.6, c: '#d9603a', roof: '#8a4a5a', doors: 'ns' }); const B = M.K.B; for (const a of [-3.6, 3.6]) { B.t(TX.thatch).box(x + a, 0.55, z - 2.4, 1.6, 1.1, 1.2, '#f0bd45'); M.K.sol(x + a - 0.8, 0, z - 3, x + a + 0.8, 1.1, z - 1.8); } } },
  bunker: { n: 'Bunker', w: 9, d: 8, make(M, x, z) { M.house(x, z, 8, 6, { h: 2.6, c: '#9a9ab0', roof: '#6a6a80', doors: 's', flat: true, lit: false }); M.bags(x, z + 4.4, 5); } },
  ruins: { n: 'Old ruins', w: 9, d: 9, make(M, x, z) { const B = M.K.B, seg = (x0, z0, x1, z1, h) => { const w = x1 - x0 || 0.6, d = z1 - z0 || 0.6, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2; B.t(TX.stone).box(cx, h / 2, cz, w, h, d, '#b9a8d8', { jit: 0.12 }); M.K.sol(cx - w / 2, 0, cz - d / 2, cx + w / 2, h, cz + d / 2, { noClimb: h > 1.4 }); }; seg(x - 4, z - 4, x - 1, z - 4, 2.6); seg(x + 0.8, z - 4, x + 4, z - 4, 1.1); seg(x - 4, z - 4, x - 4, z - 0.5, 1.8); seg(x - 4, z + 1.6, x - 4, z + 4, 1); seg(x + 4, z - 2, x + 4, z + 4, 2.2); seg(x - 1.5, z + 4, x + 2, z + 4, 1.1); for (const [a, h] of [[-1.6, 3.4], [1.6, 2]]) { B.t(TX.stone).cyl(x + a, h / 2, z, 0.42, 0.5, h, '#c4b8f2', { seg: 8 }); M.K.sol(x + a - 0.42, 0, z - 0.42, x + a + 0.42, h, z + 0.42, { noClimb: true }); } for (let i = 0; i < 14; i++) B.t(TX.stone).box(x + (M.rng() - 0.5) * 8, 0.12, z + (M.rng() - 0.5) * 8, 0.3 + M.rng() * 0.6, 0.24, 0.3 + M.rng() * 0.5, '#a89ac8', { ry: M.rng() * 3 }); M.clear(x, z, 6); } },
  market: { n: 'Market', w: 9, d: 8, make(M, x, z) { stall(M, x - 2.8, z - 2.4, '#ff5a4a'); stall(M, x + 2.6, z - 1.2, '#2fb4f5'); stall(M, x - 1.2, z + 2.8, '#ff7ad8'); M.crates(x + 2.4, z + 2.4, 2); M.clear(x, z, 6); } },
  hay: { n: 'Hay bales', w: 7, d: 7, make(M, x, z) { const B = M.K.B; for (const [a, b, two] of [[-2.2, -2, 1], [1.8, -1.6, 0], [-1.4, 1.8, 0], [2.2, 2, 1], [0.2, 0.2, 0]]) for (let i = 0; i <= two; i++) { B.t(TX.thatch).box(x + a, 0.55 + i * 1.1, z + b, 1.7, 1.1, 1.3, i ? '#ffd35c' : '#f0bd45', { jit: 0.1 }).t(TX.flat).box(x + a - 0.4, 0.55 + i * 1.1, z + b, 0.1, 1.14, 1.34, '#8a5a3a'); M.K.sol(x + a - 0.85, i * 1.1, z + b - 0.65, x + a + 0.85, (i + 1) * 1.1, z + b + 0.65); } M.clear(x, z, 5); } },
  well: { n: 'Well', w: 3, d: 3, make(M, x, z) { const B = M.K.B; B.t(TX.stone).cyl(x, 0.5, z, 1.1, 1.2, 1, '#a89ac8', { seg: 10 }).t(TX.flat).cyl(x, 1.02, z, 0.85, 0.85, 0.05, '#20243f', { seg: 10 }); for (const a of [-1, 1]) B.t(TX.bark).box(x + a, 1.5, z, 0.12, 2, 0.12, '#6a4a2e'); B.t(TX.thatch).wedge(x, 2.8, z, 2.8, 1.8, 0.4, 1.8, 0.7, '#d8483a'); M.K.sol(x - 1, 0, z - 1, x + 1, 1, z + 1, { see: false }); M.clear(x, z, 2.4); } },
  logs: { n: 'Log pile', w: 6, d: 5, make(M, x, z) { const B = M.K.B; for (const [b, n] of [[-1.4, 3], [1.4, 2]]) { for (let y = 0; y < n; y++) for (let i = 0; i < n - y; i++) B.t(TX.bark).cyl(x, 0.34 + y * 0.56, z + b + (i - (n - 1 - y) / 2) * 0.66, 0.33, 0.33, 5, y % 2 ? '#d08a4a' : '#b0723a', { seg: 7, rz: Math.PI / 2 }); M.K.sol(x - 2.5, 0, z + b - n * 0.33, x + 2.5, n * 0.56, z + b + n * 0.33); } M.clear(x, z, 4); } },
  containers: { n: 'Containers', w: 10, d: 9, make(M, x, z) { const C = ['#d8483a', '#2fa3d8', '#3aa86a', '#ffc21a', '#b05ad8']; M.stack(x - 2, z - 3, 5.6, 2.4, 2.6, C[(M.rng() * 5) | 0]); M.stack(x + 2.8, z + 0.4, 2.4, 5.6, 2.6, C[(M.rng() * 5) | 0]); M.stack(x - 2.6, z + 3, 4.4, 2.2, 1.3, C[(M.rng() * 5) | 0]); M.clear(x, z, 6); } },
  deckcargo: { n: 'Deck cargo', w: 4.6, d: 4.2, make(M, x, z) { const C = ['#d8483a', '#2fa3d8', '#3aa86a', '#ffc21a', '#b05ad8']; M.stack(x - 0.6, z - 1.1, 3, 1.4, 1.25, C[(M.rng() * 5) | 0]); M.crates(x - 1.4, z + 0.5, 3); M.stack(x + 1.5, z + 0.8, 1.2, 2, 2.4, C[(M.rng() * 5) | 0]); M.clear(x, z, 3); } },
  crane: { n: 'Crane', w: 5, d: 5, make(M, x, z) { const B = M.K.B; B.t(TX.stripe).box(x, 6, z, 1.1, 12, 1.1, '#ffc21a').box(x + 3.4, 11.6, z, 9, 0.8, 0.8, '#ffc21a').t(TX.metal).box(x - 1.8, 11.6, z, 1.6, 1.4, 1.4, '#3a3a68').box(x, 0.5, z, 3.4, 1, 3.4, '#5a5a80').t(TX.flat).box(x + 7, 8.6, z, 0.07, 5.4, 0.07, '#20243f').t(TX.crate).box(x + 7, 5.4, z, 1.6, 1.2, 1.6, '#e59a45'); M.K.sol(x - 0.55, 0, z - 0.55, x + 0.55, 12, z + 0.55, { noClimb: true }); M.K.sol(x - 1.7, 0, z - 1.7, x + 1.7, 1, z + 1.7); M.clear(x, z, 4); } },
  hedgehogs: { n: 'Beach defences', w: 9, d: 5, make(M, x, z) { const B = M.K.B; for (const [a, b] of [[-3.4, -1], [-0.6, 1.4], [2, -1.2], [3.8, 1.2]]) { B.t(TX.metal).box(x + a, 0.6, z + b, 1.8, 0.2, 0.2, '#6a6a80', { rz: 0.75 }).box(x + a, 0.6, z + b, 1.8, 0.2, 0.2, '#5a5a70', { rz: -0.75 }).box(x + a, 0.6, z + b, 0.2, 0.2, 1.8, '#4a4a60', { rx: 0.6 }); M.K.sol(x + a - 0.6, 0, z + b - 0.6, x + a + 0.6, 1.1, z + b + 0.6, { see: false }); } for (let i = 0; i < 11; i++) B.t(TX.flat).add(new THREE.TorusGeometry(0.34, 0.035, 4, 9), '#3a3a58', mat4(x - 4 + i * 0.8, 0.36, z + 0.1, { ry: 1.3 + (i % 3) * 0.2 })); M.clear(x, z, 5); } },
  lighthouse: { n: 'Lighthouse', w: 5, d: 5, make(M, x, z) { const B = M.K.B; for (let i = 0; i < 5; i++) B.t(TX.stone).cyl(x, 1.1 + i * 2.2, z, 1.75 - i * 0.17, 1.92 - i * 0.17, 2.2, i % 2 ? '#d8483a' : '#fff3cf', { seg: 12 }); B.t(TX.metal).cyl(x, 11.2, z, 1.5, 1.5, 0.25, '#3a3a68', { seg: 12 }).cyl(x, 12.9, z, 0.1, 1.3, 0.9, '#d8483a', { seg: 12 }); M.K.G.cyl(x, 11.9, z, 0.85, 0.85, 1.1, '#ffe9a0', { seg: 10, jit: 0 }); M.K.sol(x - 1.7, 0, z - 1.7, x + 1.7, 11, z + 1.7, { noClimb: true }); M.clear(x, z, 4); } },
  fountain: { n: 'Fountain', w: 7, d: 7, make(M, x, z) { const B = M.K.B; B.t(TX.stone).cyl(x, 0.35, z, 2.7, 2.9, 0.7, '#c4b8f2', { seg: 14 }).cyl(x, 1.2, z, 0.4, 0.55, 1.4, '#c4b8f2', { seg: 8 }).cyl(x, 1.95, z, 1.1, 0.5, 0.3, '#c4b8f2', { seg: 10 }); M.K.G.cyl(x, 0.72, z, 2.45, 2.45, 0.05, '#5fd0ff', { seg: 14, jit: 0 }).ball(x, 2.35, z, 0.3, '#bfe8ff', { jit: 0 }); M.K.sol(x - 2.4, 0, z - 2.4, x + 2.4, 0.7, z + 2.4, { see: false }); M.K.sol(x - 0.5, 0.7, z - 0.5, x + 0.5, 2.1, z + 0.5, { nav: false }); M.clear(x, z, 4.6); } },
  statue: { n: 'Statue', w: 4, d: 4, make(M, x, z) { const B = M.K.B; B.t(TX.stone).box(x, 0.8, z, 2.2, 1.6, 2.2, '#b9a8f0').t(TX.metal).wedge(x, 2.5, z, 1.1, 0.8, 0.9, 0.7, 1.8, '#ffc83a').ball(x, 3.9, z, 0.55, '#ffc83a').box(x + 0.75, 3.2, z, 1, 0.22, 0.22, '#ffc83a', { rz: 0.6 }); M.K.sol(x - 1.1, 0, z - 1.1, x + 1.1, 1.6, z + 1.1, { noClimb: true }); M.clear(x, z, 3); } },
  lot: { n: 'Car park', w: 11, d: 8, make(M, x, z) { M.paint(x - 5.5, z - 4, x + 5.5, z + 4, ['#4c4a6c', TX.stone]); for (const [a, c] of [[-3.6, '#d8483a'], [0, '#2fa3d8'], [3.6, '#ffc21a']]) M.car(x + a, z + (a ? -0.6 : 0.8), false, c); M.clear(x, z, 7); } },
  camp: { n: 'Guard camp', w: 9, d: 8, make(M, x, z) { M.tent(x - 2.6, z - 1); M.tent(x + 2.6, z - 1, '#8a7a4a'); const B = M.K.B; for (let i = 0; i < 3; i++) B.t(TX.bark).cyl(x, 0.14, z + 2.6, 0.08, 0.09, 1, '#5b3a22', { rz: 1.35, ry: i * 1.05, seg: 5 }); M.K.G.ball(x, 0.34, z + 2.6, 0.26, '#ff8a1c', { jit: 0 }).ball(x, 0.56, z + 2.6, 0.14, '#ffe05a', { jit: 0 }); M.crates(x + 2.2, z + 2.4, 2); M.clear(x, z, 5.5); } },
  boat: { n: 'Beached boat', w: 5, d: 8, make(M, x, z) { const B = M.K.B; B.t(TX.wood).box(x, 0.55, z, 2.6, 0.9, 5.4, '#c8563a', { rz: 0.1 }).wedge(x, 0.55, z - 3.4, 2.6, 1.5, 0.3, 0.3, 0.9, '#c8563a').box(x + 0.05, 1.06, z, 2.8, 0.14, 5.5, '#d68f4a', { rz: 0.1 }).t(TX.bark).cyl(x, 2.4, z + 0.4, 0.08, 0.1, 3, '#6a4a2e', { seg: 5, rz: 0.1 }); M.K.sol(x - 1.35, 0, z - 2.7, x + 1.35, 1.1, z + 2.7); M.clear(x, z, 4.6); } },
  orchard: { n: 'Orchard', w: 11, d: 11, make(M, x, z) { const B = M.K.B; for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) { const a = x + i * 4, b = z + j * 4; B.t(TX.bark).cyl(a, 1, b, 0.16, 0.24, 2, '#8a5a3a', { seg: 6 }).t(TX.leaf).ball(a, 2.7, b, 1.3, (i + j) & 1 ? '#3aae46' : '#5cc83e', { det: 0, sy: 0.8 }); for (let k = 0; k < 4; k++) B.t(TX.flat).ball(a + Math.cos(k * 1.7) * 1.1, 2.5 + (k % 2) * 0.4, b + Math.sin(k * 1.7) * 1.1, 0.12, '#ff8a1c', { det: 0 }); M.K.sol(a - 0.24, 0, b - 0.24, a + 0.24, 2.4, b + 0.24, { noClimb: true, tree: 1 }); } M.clear(x, z, 7); } },
  paddy: { n: 'Rice paddy', w: 11, d: 9, grass: 1, make(M, x, z) { M.paint(x - 5.5, z - 4.5, x + 5.5, z + 4.5, ['#3f8fb0', TX.stone]); const B = M.K.B; for (let i = -1; i < 2; i += 2) B.t(TX.dirt).box(x, 0.08, z + i * 4.6, 11.4, 0.16, 0.5, '#a0784a').box(x + i * 5.6, 0.08, z, 0.5, 0.16, 9.4, '#a0784a'); M.clear(x, z, 7); } },
};
// which landmarks each mission gets, and roughly where (-1..1 across, -1..1 north to south)
const MAP_MARKS = {
  vemork: [['mast', 0.85, -0.85], ['logs', -0.7, 0.6], ['logs', 0.6, 0.75], ['camp', -0.85, -0.7], ['bunker', 0.85, -0.2], ['barn', -0.85, 0.85]],
  sasso: [['chapel', -0.8, -0.1], ['logs', -0.4, 0.75], ['camp', -0.85, 0.75], ['ruins', 0.9, -0.85], ['well', -0.25, 0.4], ['statue', -0.35, 0.1]],
  entebbe: [['hay', -0.85, -0.1], ['watertower', -0.9, -0.9], ['mast', 0.9, -0.85], ['containers', 0.8, 0.85], ['lot', -0.75, 0.9], ['barn', 0.9, -0.1]],
  embassy: [['fountain', -0.35, 0.85], ['statue', 0.5, 0.75], ['lot', -0.8, 0.6], ['market', 0.85, 0.5], ['orchard', 0.1, -0.95], ['chapel', -0.85, -0.9]],
  makin: [['lighthouse', 0.85, 0.6], ['camp', -0.75, -0.75], ['boat', 0.5, 0.7], ['logs', -0.75, 0.45], ['ruins', 0.75, -0.65], ['well', -0.4, -0.3], ['hay', -0.75, 0.75]],
  hoc: [['hedgehogs', -0.6, 0.55], ['hedgehogs', 0.55, 0.55], ['ruins', -0.7, -0.8], ['bunker', 0.75, -0.75], ['mast', 0, -0.9], ['boat', 0.8, 0.7], ['camp', -0.85, -0.3]],
  losbanos: [['chapel', -0.8, 0.5], ['watertower', 0.85, 0.45], ['paddy', 0.6, 0.75], ['paddy', -0.6, 0.85], ['barn', 0.8, -0.85], ['hay', -0.8, -0.85], ['orchard', 0.9, -0.2]],
  sontay: [['paddy', 0.7, 0.65], ['paddy', -0.7, 0.7], ['pagoda', 0.75, -0.85], ['well', -0.75, -0.85], ['camp', 0.9, 0], ['hay', -0.9, 0], ['paddy', -0.2, -0.85]],
  kohtang: [['ruins', 0.8, -0.75], ['boat', -0.75, 0.65], ['lighthouse', 0.9, 0.55], ['camp', -0.85, 0.3], ['logs', 0.7, 0.3], ['well', -0.55, -0.8], ['pagoda', -0.8, -0.7]],
  iran: [['ruins', -0.7, 0.6], ['ruins', 0.75, -0.8], ['mast', 0.85, 0.2], ['camp', -0.8, 0.85], ['containers', 0.8, 0.85], ['well', -0.85, -0.1], ['bunker', -0.85, 0.35]],
  grenada: [['chapel', 0.75, 0.75], ['fountain', 0.4, 0.55], ['market', -0.65, 0.7], ['crane', -0.85, -0.3], ['market', 0.75, -0.2], ['statue', -0.45, 0.35], ['lot', 0.5, 0.9]],
  modelo: [['lot', -0.6, 0.85], ['containers', 0.75, 0.8], ['watertower', -0.9, -0.85], ['market', 0.9, -0.2], ['camp', -0.9, -0.3], ['mast', 0.9, -0.9]],
  panama: [['containers', -0.5, 0.65], ['mast', 0.8, 0.75], ['lot', 0.35, 0.9], ['containers', 0.8, -0.85], ['crane', -0.6, 0.15], ['bunker', -0.55, -0.85], ['containers', -0.55, -0.45]],
  mogadishu: [['market', -0.6, 0.7], ['market', 0.6, 0.75], ['watertower', -0.9, -0.75], ['ruins', 0.8, -0.85], ['fountain', 0.45, 0.4], ['containers', -0.85, 0.45], ['ruins', -0.85, -0.3]],
  bosnia: [['chapel', 0.75, 0.6], ['barn', -0.75, 0.6], ['logs', 0.3, 0.55], ['mast', 0.85, -0.75], ['well', -0.7, -0.35], ['hay', -0.5, 0.85], ['ruins', 0.15, -0.85], ['camp', 0.8, -0.3]],
  nasiriyah: [['lot', -0.65, 0.75], ['lot', 0.7, 0.85], ['watertower', 0.9, -0.9], ['market', -0.85, -0.15], ['containers', -0.85, -0.9], ['mast', 0.9, 0.2], ['fountain', 0.35, 0.35]],
  tikrit: [['orchard', -0.6, 0.7], ['orchard', 0.65, 0.6], ['watertower', 0.9, -0.35], ['hay', -0.85, -0.7], ['barn', 0.75, 0.85], ['boat', -0.2, -0.75], ['orchard', 0.45, -0.3], ['well', -0.5, 0.3]],
  indian: [['crane', 0.55, 0.55], ['mast', 0.45, 0.25], ['deckcargo', -0.45, 0.75], ['deckcargo', 0.5, -0.75], ['deckcargo', -0.5, -0.35], ['deckcargo', 0.5, 0], ['deckcargo', -0.55, 0.3], ['deckcargo', 0.3, -0.45], ['deckcargo', -0.2, 0.55]],
  abbottabad: [['orchard', -0.75, 0.8], ['paddy', 0.7, 0.8], ['barn', -0.85, -0.9], ['watertower', 0.9, -0.9], ['well', 0.9, 0.45], ['hay', -0.9, 0.45], ['orchard', -0.9, -0.35]],
  somalia: [['camp', 0.8, 0.7], ['ruins', -0.75, 0.65], ['mast', 0.85, -0.9], ['well', -0.25, 0.35], ['containers', -0.85, -0.9], ['market', -0.45, 0.85], ['ruins', 0.85, 0.1]],
  barisha: [['orchard', -0.7, 0.6], ['orchard', 0.7, 0.65], ['ruins', 0.85, -0.85], ['well', -0.85, -0.85], ['barn', 0.85, 0.25], ['hay', -0.85, -0.1], ['camp', 0.3, -0.9]],
  nigeria: [['camp', -0.75, -0.75], ['well', 0.35, 0.15], ['paddy', 0.7, 0.65], ['barn', -0.75, 0.55], ['logs', 0.75, -0.75], ['orchard', -0.45, 0.85], ['hay', 0.85, -0.35]],
  caracas: [['fountain', 0.3, 0.2], ['statue', -0.35, 0.5], ['chapel', -0.6, 0.9], ['lot', 0.45, 0.9], ['market', -0.85, -0.15], ['watertower', 0.9, -0.92], ['containers', 0.9, 0.15]],
};
const GRASS_TINT = { desert: '#ffd27a', beach: '#f0e08a', forest: '#cfe0d8', city: '#d0ffd0' };

// tall grass to hide in: the same blades as the camp's, in their own patches
function grassMesh(list, tint, seed) {
  const g = new THREE.Group(), ref = grassIM[0]; if (!ref) return g;
  const rng = seeded(seed), dens = LOW ? 1.2 : 3.4, M4 = new THREE.Matrix4(), c = new THREE.Color(tint || '#ffffff');
  for (const q of list) { if (q.reed) continue; const n = Math.max(8, Math.round((q.x1 - q.x0) * (q.z1 - q.z0) * dens)), im = new THREE.InstancedMesh(ref.geometry, ref.material, n); for (let i = 0; i < n; i++) { const s = 0.85 + rng() * 0.5; M4.makeRotationY(rng() * TAU).scale(V(s, s, s)).setPosition(q.x0 + rng() * (q.x1 - q.x0), 0, q.z0 + rng() * (q.z1 - q.z0)); im.setMatrixAt(i, M4); im.setColorAt(i, c); } im.computeBoundingSphere(); im.userData.full = n; g.add(im); } g.userData.grass = g.children.slice();
  return g;
}
// flowers, pebbles and litter so no stretch of ground is bare
function clutter(M, land, hw, hd) {
  const B = M.K.B, rng = seeded(hw * 31 + hd), rr = (a, b) => a + rng() * (b - a), n = Math.round((hw * hd) / 4);
  const kind = { jungle: ['flower', 'fern', 'pebble'], farm: ['flower', 'flower', 'pebble'], forest: ['pebble', 'fern', 'twig'], desert: ['pebble', 'twig', 'pebble'], beach: ['shell', 'pebble', 'twig'], city: ['litter', 'grate', 'pebble'], sea: ['grate', 'litter', 'grate'] }[land];
  for (let i = 0; i < n; i++) {
    const x = rr(-hw + 0.5, hw - 0.5), z = rr(-hd + 0.5, hd - 0.5), k = kind[(rng() * 3) | 0]; if (M.waters.some((w) => x > w[0] && x < w[2] && z > w[1] && z < w[3])) continue;
    if (k === 'flower') { B.t(TX.flat).box(x, 0.14, z, 0.05, 0.28, 0.05, '#2f9f3f').box(x, 0.3, z, 0.18, 0.07, 0.18, ['#ff7ad8', '#ffe05a', '#ffffff', '#ff5a4a'][(rng() * 4) | 0], { ry: rng() }); }
    else if (k === 'fern') for (let j = 0; j < 3; j++) B.t(TX.leaf).box(x, 0.16, z, 0.62, 0.05, 0.14, land === 'forest' ? '#3a8a66' : '#4fd86a', { ry: j * 2.1, rz: 0.5 });
    else if (k === 'pebble') B.t(TX.stone).box(x, 0.06, z, rr(0.14, 0.4), 0.12, rr(0.14, 0.4), '#a89ac8', { ry: rng() * 3 });
    else if (k === 'twig') B.t(TX.bark).box(x, 0.04, z, rr(0.5, 1.1), 0.07, 0.07, '#8a5a3a', { ry: rng() * 3 });
    else if (k === 'shell') B.t(TX.flat).box(x, 0.04, z, 0.2, 0.08, 0.16, rng() > 0.5 ? '#ffd0e0' : '#fff3cf', { ry: rng() * 3 });
    else if (k === 'litter') B.t(TX.flat).box(x, 0.025, z, rr(0.16, 0.36), 0.04, rr(0.12, 0.26), ['#e8eeff', '#ffc21a', '#5fe0ff', '#ff7ad8'][(rng() * 4) | 0], { ry: rng() * 3 });
    else if (rng() < 0.4) B.t(TX.metal).box(x, 0.025, z, 0.9, 0.04, 0.9, '#5a5a80', { ry: (rng() * 2 | 0) * 0.785 });
  }
}
// something big on the skyline
function skyline(far, land, hw, hd) {
  const rng = seeded(hw * 7 + hd);
  if (land === 'forest' || land === 'farm' || land === 'desert' || land === 'jungle') for (let i = 0; i < 9; i++) { const a = (i / 9) * TAU + rng() * 0.4, r = Math.max(hw, hd) + 55 + rng() * 45, h = 22 + rng() * 26, x = Math.cos(a) * r, z = Math.sin(a) * r, c = land === 'desert' ? '#c8804a' : land === 'forest' ? '#8fa6d8' : '#3f8a5a'; far.t(TX.stone).wedge(x, h / 2, z, h * 1.7, h * 1.7, land === 'desert' ? h * 0.7 : h * 0.12, land === 'desert' ? h * 0.7 : h * 0.12, h, c, { jit: 0.1, ry: rng() * 3 }); if (land === 'forest') far.t(TX.flat).wedge(x, h * 0.86, z, h * 0.6, h * 0.6, 0.5, 0.5, h * 0.3, '#f4faff', { ry: 0 }); }
  if (land === 'city') for (let i = 0; i < 16; i++) { const a = (i / 16) * TAU + rng() * 0.3, r = Math.max(hw, hd) + 30 + rng() * 40, h = 14 + rng() * 26, x = Math.cos(a) * r, z = Math.sin(a) * r; if (Math.abs(x) < hw + 6 && Math.abs(z) < hd + 6) continue; far.t(TX.stone).box(x, h / 2, z, 8, h, 8, ['#8a82b0', '#a86a8a', '#6a7ab0'][i % 3]); for (let y = 3; y < h - 1; y += 3.2) far.t(TX.flat).box(x, y, z, 8.1, 0.9, 8.1, rng() > 0.45 ? '#ffd870' : '#3a4a78', { jit: 0 }); }
  if (land === 'beach' || land === 'sea') for (let i = 0; i < 7; i++) { const a = (i / 7) * TAU + rng() * 0.5, r = Math.max(hw, hd) + 45 + rng() * 40, x = Math.cos(a) * r, z = Math.sin(a) * r; far.t(TX.stone).ball(x, -2, z, 7 + rng() * 9, '#e8c474', { sy: 0.45, det: 0 }); for (let j = 0; j < 3; j++) { const px = x + rng() * 8 - 4, pz = z + rng() * 8 - 4; far.t(TX.bark).cyl(px, 5, pz, 0.3, 0.45, 8, '#b0784a', { seg: 5 }).t(TX.leaf).ball(px, 9.4, pz, 2.6, '#2fb45a', { sy: 0.5, det: 0 }); } }
}

// ---- everything added once the mission has said where its own things go
function opExtras(P, M, op) {
  const K = M.K, [hw, hd] = op.half, occ = occupancy(hw, hd), grass = [];
  for (const h of P.houses) { M.house(h.x, h.z, h.w, h.d, h.o); }
  buildWalls(M, P.walls);
  const own = M.house; M.house = (x, z, w, d, o) => { P.houses.push({ x, z, w, d, o }); own(x, z, w, d, o); };
  // keep clear: what is built, the water, the roads, where people go, and the ways in and out
  for (const s of K.S) if (s.y0 < 1.3 && s.y1 > 0.3) occ.mark(s.x0, s.z0, s.x1, s.z1);
  for (const w of M.waters) occ.mark(...w);
  for (const r of M.paints) if ((r[4][1] !== TX.stone && Math.min(r[2] - r[0], r[3] - r[1]) < 34) || op.land === 'sea') occ.mark(r[0], r[1], r[2], r[3]); else if (Math.min(r[2] - r[0], r[3] - r[1]) < 9) occ.mark(r[0], r[1], r[2], r[3]);
  for (const g of M.guards) if (g.pts) g.pts.forEach((p, i) => { const q = g.pts[(i + 1) % g.pts.length], n = Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1])); for (let k = 0; k <= n; k++) occ.dot(lerp(p[0], q[0], k / (n || 1)), lerp(p[1], q[1], k / (n || 1)), 1.2); }); else occ.dot(g.x, g.z, 1.8);
  for (const o of M.obj) occ.dot(o.x, o.z, o.k === 'hold' ? o.r : 3);
  for (const [q, dir] of [[op.in, 1], [op.out, op.out.dir || 0]]) { occ.dot(q.x, q.z, 8); M.clear(q.x, q.z, 8); if (q.veh === 'truck' || q.veh === 'boat') occ.mark(q.x - 3, dir > 0 ? q.z : q.z - 24, q.x + 3, dir > 0 ? q.z + 30 : q.z); }
  const sea2 = op.land === 'sea'; addDistricts(M, op, occ); addPonds(M, op, occ, M.rng);
  // stairs to a few flat roofs
  let stairs = 0; for (const h of P.houses) if (stairs < 3 && h.o.flat && roofStairs(M, h, occ)) stairs++;
  // landmarks
  for (const [k, ax, az] of MAP_MARKS[op.id] || []) {
    const L = LANDMARKS[k], at = occ.find(L.w, L.d, ax, az, null, 1.6) || occ.find(L.w, L.d, ax, az, null, 0.6); if (!at) continue;
    L.make(M, at.x, at.z); occ.mark(at.x - L.w / 2 - 1, at.z - L.d / 2 - 1, at.x + L.w / 2 + 1, at.z + L.d / 2 + 1); M.marks.push({ x: at.x, z: at.z, n: L.n });
    if (L.grass) grass.push({ x0: at.x - 5, x1: at.x + 5, z0: at.z - 4, z1: at.z + 4 });
  }
  M.house = own;
  for (const h of P.houses) furnish(M, h);
  // more company for the bigger ground, well away from where you arrive
  const extra = op.quiet ? 2 : 3, ride = (x, z) => Math.hypot(x - op.in.x, z - op.in.z) > 26 && Math.hypot(x - op.out.x, z - op.out.z) > 14;
  for (const [ax, az] of [[-0.6, -0.45], [0.6, 0.35], [0.55, -0.6], [-0.55, 0.3]].slice(0, extra + 1)) {
    if (M.guards.filter((g) => g.added).length >= extra) break;
    const at = occ.find(7, 7, ax, az, ride, 0.5); if (!at) continue; const { x, z } = at;
    M.patrol([[x - 3, z - 3], [x + 3, z - 3], [x + 3, z + 3], [x - 3, z + 3]], { added: 1 }); occ.mark(x - 5, z - 5, x + 5, z + 5); M.clear(x, z, 5);
  }
  // hiding places
  const want = { sea: 0, city: 12, desert: 18, beach: 16 }[op.land] ?? 26;
  for (let i = 0; i < want * 3 && grass.length < want + 3; i++) {
    const w = 4 + M.rng() * 5, d = 4 + M.rng() * 5, at = occ.find(w, d, M.rng() * 2 - 1, M.rng() * 2 - 1, null, 0.4); if (!at) continue;
    grass.push({ x0: at.x - w / 2, x1: at.x + w / 2, z0: at.z - d / 2, z1: at.z + d / 2 }); occ.mark(at.x - w / 2 - 2, at.z - d / 2 - 2, at.x + w / 2 + 2, at.z + d / 2 + 2); M.clear(at.x, at.z, Math.max(w, d) / 2 + 0.3);
  }
  for (const [n, x0, z0, x1, z1, k] of P.later) M.scatter(n, x0, z0, x1, z1, k);
  if (!sea2) { const [ow, od] = op.half0, t = { city: 0.5, desert: 0.6, beach: 0.8 }[op.land] || 1.25, per = (x0, z0, x1, z1) => M.scatter(Math.round(((x1 - x0) * (z1 - z0) * t) / 34), x0, z0, x1, z1); per(-hw + 1, -hd + 1, hw - 1, -od - 5); per(-hw + 1, od + 5, hw - 1, hd - 1); per(-hw + 1, -od - 4, -ow - 5, od + 4); per(ow + 5, -od - 4, hw - 1, od + 4); for (const [a, b] of [[-hw + 1, -ow - 5], [ow + 5, hw - 1]]) M.scatter(7, a, -hd + 2, b, hd - 2, 'rock'); }
  if (op.id !== 'indian') { M.reeds = []; const keep = [op.in, op.out]; plantReeds(K.B, M.waters, op.land, M.rng, hw, hd, M.reeds, (x0, z0, x1, z1) => !keep.some((q) => q.x > x0 - 7 && q.x < x1 + 7 && q.z > z0 - 7 && q.z < z1 + 7)); for (const r of M.reeds) grass.push({ x0: r[0], z0: r[1], x1: r[2], z1: r[3], reed: 1 }); }
  clutter(M, op.land, hw, hd);
  M.grass = grass; M.houses = P.houses;
}

// ---- the planning board's picture of a raid: ground, water, grass, trees, walls, cover and roofs
function opPaint(c, A, list, roofs) {
  const [hw, hd] = A.half, L = LAND[A.op.land], box = (s, col) => { c.fillStyle = col; c.fillRect(s.x0, s.z0, s.x1 - s.x0, s.z1 - s.z0); };
  c.fillStyle = '#26205a'; c.fillRect(-hw - 14, -hd - 14, hw * 2 + 28, hd * 2 + 28); c.fillStyle = L.a[0]; c.fillRect(-hw, -hd, hw * 2, hd * 2);
  c.fillStyle = L.b[0]; for (let x = -hw, i = 0; x < hw; x += 8, i++) for (let z = -hd, j = 0; z < hd; z += 8, j++) if ((i + j) % 2) c.fillRect(x, z, Math.min(8, hw - x), Math.min(8, hd - z));
  for (const r of A.M.paints) { c.fillStyle = r[4][0]; c.fillRect(r[0], r[1], r[2] - r[0], r[3] - r[1]); }
  const rng = seeded(hw + hd); for (const q of A.grass) { box(q, 'rgba(20,110,50,.55)'); c.fillStyle = '#c8ff8a'; for (let i = 0; i < (q.x1 - q.x0) * (q.z1 - q.z0) * 0.22; i++) c.fillRect(q.x0 + rng() * (q.x1 - q.x0 - 0.4), q.z0 + rng() * (q.z1 - q.z0 - 1), 0.35, 0.9); }
  for (const s of list) { if (s.ghost || s.dead || s.y1 < 0.5 || s.y0 > 1.4 || s.x1 - s.x0 > hw * 1.9 || s.z1 - s.z0 > hd * 1.9 || s.x0 >= hw || s.x1 <= -hw || s.z0 >= hd || s.z1 <= -hd) continue; if (s.tree) { const x = (s.x0 + s.x1) / 2, z = (s.z0 + s.z1) / 2; c.fillStyle = A.op.land === 'forest' ? '#2f7a5a' : A.op.land === 'desert' ? '#8a6a4a' : '#2f9a48'; c.beginPath(); c.arc(x, z, 1.15, 0, TAU); c.fill(); } else box(s, s.y1 > 1.6 ? '#fff3cf' : '#ffc98a'); }
  if (roofs) for (const h of A.M.houses) { const { x, z, w, d, o } = h; c.fillStyle = '#1a1440'; c.fillRect(x - w / 2 - 0.7, z - d / 2 - 0.7, w + 1.4, d + 1.4); c.fillStyle = o.roof || '#8a4a5a'; c.fillRect(x - w / 2, z - d / 2, w, d); c.fillStyle = 'rgba(255,255,255,.18)'; c.fillRect(x - w / 2, z - d / 2, w, d / 2); c.fillStyle = '#fff6dc'; for (const k of o.doors || 's') { const ax = k === 'n' || k === 's', e = k === 'n' || k === 'w' ? -1 : 1; c.fillRect(ax ? x - 1.3 : x + e * w / 2 - 0.7, ax ? z + e * d / 2 - 0.7 : z - 1.3, ax ? 2.6 : 1.4, ax ? 1.4 : 2.6); } }
  for (const e of A.M.evs || []) { c.fillStyle = '#1a1440'; c.beginPath(); c.moveTo(e.x, e.z - 2.7); c.lineTo(e.x + 2.6, e.z + 1.9); c.lineTo(e.x - 2.6, e.z + 1.9); c.fill(); c.fillStyle = '#ff8a1c'; c.beginPath(); c.moveTo(e.x, e.z - 1.6); c.lineTo(e.x + 1.6, e.z + 1.3); c.lineTo(e.x - 1.6, e.z + 1.3); c.fill(); }
  c.fillStyle = '#ff7ad8'; for (const m of A.M.marks) if (m.hole) { c.beginPath(); c.arc(m.x, m.z, 1.3, 0, TAU); c.fill(); }
}
// words on top of the board, skipping any that would sit on another
function mapWord(g, used, text, x, y, size, col) {
  g.font = `900 ${size}px Nunito, sans-serif`; const w = g.measureText(text).width / 2 + 3, h = size / 2 + 2, cw = g.canvas.width, ch = g.canvas.height; x = clamp(x, w, cw - w);
  for (const dy of [0, size + 9, -size - 9]) { const yy = clamp(y + dy, h, ch - h); if (used.some((u) => Math.abs(u[0] - x) < u[2] + w && Math.abs(u[1] - yy) < u[3] + h)) continue; used.push([x, yy, w, h]); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = 4; g.strokeStyle = '#1a1440'; g.strokeText(text, x, yy); g.fillStyle = col; g.fillText(text, x, yy); return true; }
  return false;
}

// ---- versus maps: a new lane all the way round, with its own things in it
const RING = {
  market(K) {
    const rot = (x, z, q) => [[x, z], [-z, x], [-x, -z], [z, -x]][q], C = ['#ff5a4a', '#2fb4f5', '#ff7ad8', '#7be03a'];
    for (let q = 0; q < 4; q++) {
      const at = (x, z, w, d, h, c, t, o) => { const [a, b] = rot(x, z, q), f = q % 2; return K.box(a, b, f ? d : w, f ? w : d, h, c, t, o); };
      at(-8.5, -17, 4.5, 0.9, 1.05, '#c9824a', TX.wood); at(6, -16.4, 1.6, 1.6, 1.35, '#ff9a4a'); at(7.5, -16.7, 1.1, 1.1, 0.8, '#ffb35a'); at(0, -17.6, 3.4, 0.6, 2.4, '#8a4f7a', TX.wood, { noClimb: true });
      { const [px, pz] = rot(-8.5, -17.6, q), f = q % 2; for (let i = -2; i < 3; i++) K.B.t(TX.cloth).box(px + (f ? 0 : i * 1), 2.7, pz + (f ? i * 1 : 0), f ? 2.4 : 1, 0.1, f ? 1 : 2.4, i % 2 ? '#fff3cf' : C[q]); for (const e of [-2.4, 2.4]) K.B.t(TX.bark).cyl(px + (f ? 0 : e), 1.35, pz + (f ? e : 0), 0.08, 0.09, 2.7, '#6a4a2e', { seg: 6 }); }
      { const [px, pz] = rot(12.8, -17, q); K.cyl(px, pz, 0.55, 1.2, ['#3f6ad8', '#d8483a', '#3aa86a', '#b05ad8'][q], TX.wood); }
      { const [px, pz] = rot(17.3, -17.3, q); K.spawn(px, pz, yawTo({ x: px, z: pz }, { x: 0, z: 0 })); }
      { const [px, pz] = rot(3, -17.6, q); K.roam.push([px, pz]); } { const [px, pz] = rot(-13, -16.5, q); K.roam.push([px, pz]); }
    }
  },
  noodle(K) {
    for (const s of [-1, 1]) {
      // loading bay along the long sides
      K.box(s * -10, s * 18.4, 6, 2.4, 2.6, '#2fa3d8', TX.metal, { noClimb: true }); K.box(s * 2, s * 18.8, 5, 2.2, 1.3, '#d8483a', TX.metal); K.box(s * 13, s * 18.4, 6, 2.4, 2.6, '#3aa86a', TX.metal, { noClimb: true });
      for (const x of [-18, -3.5, 7.5, 20]) { K.box(s * x, s * 16.6, 1.5, 1.5, 1.05, '#e59a45'); K.box(s * (x + 1.3), s * 16.9, 0.9, 0.9, 0.65, '#c9824a'); }
      // the ends: pallet towers and a forklift
      K.box(s * 27.4, s * -8, 2, 5, 2.2, '#8a5a3a', TX.wood, { noClimb: true }); K.box(s * 26.8, s * 8, 3.2, 1.8, 1.3, '#ffc21a', TX.metal); K.box(s * 27.6, s * 8, 1, 1.5, 2.3, '#3a3a68', TX.metal); for (const e of [-0.5, 0.5]) K.B.t(TX.metal).box(s * 24.6, 0.12, s * (8 + e), 1.6, 0.1, 0.22, '#c7d4ea');
      for (const z of [-15, 0, 15]) K.cyl(s * 26.5, z, 0.7, 1.3, '#d8483a');
      K.B.t(TX.metal).cyl(0, 4.4, s * 19.4, 0.3, 0.3, 56, '#8fa6d8', { rz: Math.PI / 2, seg: 8 });
      const t = s > 0 ? 0 : 1; for (const [x, z] of [[27.5, 17], [22, 19], [27.6, -16]]) K.spawn(s * x, s * z, yawTo({ x: s * x, z: s * z }, { x: s * 10, z: s * 8 }), t);
      K.roam.push([s * -14, s * 17], [s * 9, s * 17], [s * 27, 0]);
    }
  },
  golf(K) {
    const B = K.B;
    for (const s of [-1, 1]) {
      // giant toadstools, tyre walls, go-karts and a little castle
      for (const [x, z, r] of [[31, 12, 2], [-20, 23, 1.6], [6, 23.2, 1.3]]) { K.cyl(s * x, s * z, r * 0.35, 1.8, '#fff3cf', TX.stone); B.t(TX.dots).ball(s * x, 1.9, s * z, r, '#ff5a4a', { sy: 0.6, det: 1 }); K.sol(s * x - r * 0.7, 1.7, s * z - r * 0.7, s * x + r * 0.7, 2.6, s * z + r * 0.7, { nav: false }); }
      for (const [x, z, ax] of [[-7, 23, true], [31.5, -4, false], [19, 23.4, true]]) for (let i = -2; i <= 2; i++) for (let y = 0; y < 3; y++) B.t(TX.leather).cyl(s * (x + (ax ? i * 0.85 : 0)), 0.2 + y * 0.38, s * (z + (ax ? 0 : i * 0.85)), 0.42, 0.42, 0.36, y % 2 ? '#e8382e' : '#2a2a40', { seg: 9 }); 
      for (const [x, z, ax] of [[-7, 23, true], [31.5, -4, false], [19, 23.4, true]]) K.sol(s * x - (ax ? 2.1 : 0.42), 0, s * z - (ax ? 0.42 : 2.1), s * x + (ax ? 2.1 : 0.42), 1.15, s * z + (ax ? 0.42 : 2.1));
      for (const [x, z, c] of [[31, 4.5, '#2fb4f5'], [-14, 22.6, '#ffc21a']]) { K.box(s * x, s * z, 2.2, 1.3, 0.75, c, TX.metal); B.t(TX.leather); for (const a of [-0.8, 0.8]) for (const b of [-0.75, 0.75]) B.cyl(s * x + a, 0.3, s * z + b, 0.3, 0.3, 0.22, '#20243f', { rx: Math.PI / 2, seg: 8 }); }
      const cx2 = s * 30, cz2 = s * -19; for (const [a, b] of [[-3, -3], [3, -3], [-3, 3], [3, 3]]) { K.cyl(cx2 + a, cz2 + b, 0.9, 3.4, '#c9a0e8', TX.stone, { noClimb: true }); B.t(TX.burlap).cyl(cx2 + a, 4, cz2 + b, 0.05, 1.15, 1.3, '#ff7ad8', { seg: 9 }); } K.box(cx2, cz2 - 3, 4.4, 0.6, 1.5, '#d8b8f0', TX.stone); K.box(cx2, cz2 + 3, 4.4, 0.6, 1.5, '#d8b8f0', TX.stone);
      const t = s > 0 ? 0 : 1; for (const [x, z] of [[32.5, -12], [32.5, 22], [26, 23.5]]) K.spawn(s * x, s * z, yawTo({ x: s * x, z: s * z }, { x: s * 10, z: 0 }), t);
      K.roam.push([s * 31.5, s * 16], [s * 0, s * 23], [s * 30, s * -19], [s * -24, s * 22]);
    }
  },
};
for (const [id, size] of [['market', [19, 19]], ['noodle', [30, 21]], ['golf', [35, 26]]]) {
  const A = ARENAS[id], build = A.build; A.half = size;
  A.build = (K) => { const floor = K.floor, fence = K.fence; K.floor = (w, d, ...r) => floor(size[0], size[1], ...r); K.fence = (w, d, ...r) => fence(size[0], size[1], ...r); build(K); RING[id](K); };
}

// ---- the camp was already big: give its empty stretches something to find and somewhere to hide
let campMarks = [], campGrass = [], campEvs = [], campSides = [], campPeople = [], campDist = [];
function campExtras() {
  const n0 = solids.length, B = new Build(91), G = new Build(92);
  const K = { B, G, S: solids, sol: solid, lights: [], hw: 104, hd: 100, lamp() { /* the glow is enough here, the camp has its own lights */ },
    box(x, z, w, d, h, c, t = TX.crate, o = {}) { const y = o.y || 0; B.t(t).box(x, y + h / 2, z, w, h, d, c, { jit: 0.08 }); return solid(x - w / 2, y, z - d / 2, x + w / 2, y + h, z + d / 2, o); },
    cyl(x, z, r, h, c, t = TX.metal, o = {}) { const y = o.y || 0; B.t(t).cyl(x, y + h / 2, z, o.r2 ?? r, r, h, c, { seg: o.seg || 10 }); const q = r * 0.86; return solid(x - q, y, z - q, x + q, y + h, z + q, o); } };
  const M = opMaker(K, { year: 1945, id: 'camp' }, LAND.jungle), occ = occupancy(K.hw, K.hd), houses = []; M.marks = [];
  const own = M.house; M.house = (x, z, w, d, o) => { houses.push({ x, z, w, d, o }); own(x, z, w, d, o); };
  for (const s of solids) if (s.y0 < 1.3 && s.y1 > 0.3) occ.mark(s.x0, s.z0, s.x1, s.z1);
  for (const q of KEEP) occ.mark(...q);
  for (const g of GUARDS2) for (const p of g.pts || (g.x !== undefined ? [[g.x, g.z]] : [])) occ.dot(p[0], p[1], 4);
  for (const q of [...INSERT, ...EXITS]) occ.dot(q.x, q.z, 8);
  const open = (x, z) => !inRiver(x, z) && z > WALLZ + 8;
  // the flagship gets the most of everything
  M.land = 'jungle'; M.evs = campEvs; M.sides = campSides; for (const [k, ax, az] of [['fort', 0.8, -0.75], ['village', -0.75, 0.75], ['rail', 0.5, 0.92], ['farm', 0.85, 0.3], ['hill', -0.9, -0.3], ['depot', 0.85, -0.2], ['radio', -0.3, 0.95], ['trench', 0.05, 0.72], ['hangar', 0.9, 0.8], ['village', 0.6, 0.55], ['hill', 0.35, 0.75], ['warehouse', -0.9, 0.35], ['check', 0.25, 0.9], ['farm', -0.55, 0.45], ['trench', -0.85, 0.05]]) {
    const D = DISTRICTS[k], at = occ.find(D.w, D.d, ax, az, (x, z) => open(x, z) && open(x + D.w / 2, z) && open(x - D.w / 2, z) && open(x, z - D.d / 2) && open(x, z + D.d / 2), 1) ; if (!at) continue;
    D.make(M, at.x, at.z); districtSides(M, k, at.x, at.z); occ.mark(at.x - D.w / 2 - 1, at.z - D.d / 2 - 1, at.x + D.w / 2 + 1, at.z + D.d / 2 + 1); campMarks.push({ x: at.x, z: at.z, n: D.n, big: 1 }); campDist.push(k);
  }
  for (const [k, ax, az] of [['watertower', -0.4, 0.4], ['chapel', -0.45, -0.25], ['barn', 0.6, 0.35], ['ruins', -0.6, -0.7], ['ruins', 0.8, -0.7], ['paddy', -0.4, 0.85], ['paddy', 0.35, 0.55], ['paddy', -0.55, 0.65], ['pagoda', 0.85, 0.45], ['hay', 0.4, 0.2], ['well', -0.35, -0.5], ['market', -0.45, 0.15], ['logs', 0.45, -0.75], ['orchard', 0.7, 0.55], ['orchard', -0.5, -0.45], ['camp', 0.45, -0.1]]) {
    const L = LANDMARKS[k], at = occ.find(L.w, L.d, ax, az, open, 1.4); if (!at) continue;
    L.make(M, at.x, at.z); occ.mark(at.x - L.w / 2 - 2, at.z - L.d / 2 - 2, at.x + L.w / 2 + 2, at.z + L.d / 2 + 2); campMarks.push({ x: at.x, z: at.z, n: L.n });
    if (L.grass) campGrass.push({ x0: at.x - 5, x1: at.x + 5, z0: at.z - 4, z1: at.z + 4 });
  }
  M.house = own; for (const h of houses) furnish(M, h);
  for (const r of M.paints) B.t(r[4][1]).box((r[0] + r[2]) / 2, 0.02, (r[1] + r[3]) / 2, r[2] - r[0], 0.03, r[3] - r[1], r[4][0], { jit: 0.05 });
  for (let i = 0; i < 80 && campGrass.length < 18; i++) { const w = 5 + M.rng() * 6, d = 5 + M.rng() * 6, at = occ.find(w, d, M.rng() * 2 - 1, M.rng() * 1.8 - 0.85, open, 0.5); if (!at) continue; campGrass.push({ x0: at.x - w / 2, x1: at.x + w / 2, z0: at.z - d / 2, z1: at.z + d / 2 }); occ.mark(at.x - w / 2 - 6, at.z - d / 2 - 6, at.x + w / 2 + 6, at.z + d / 2 + 6); }
  GRASS.push(...campGrass);
  const g = new THREE.Group(); g.add(chunked(B.geo(), MAT.world)); if (G.p.length) g.add(G.mesh(MAT.glow, false)); for (const l of K.lights) g.add(l); g.add(grassMesh(campGrass, null, 1945)); campG.add(g);
  campSolids.push(...solids.slice(n0)); mapV++;
  GUARDS2.push(...M.guards.map((g, i) => (i % 3 && g.side === undefined ? { ...g, extra: i % 3 === 1 ? 1 : 3 } : g)));
}
