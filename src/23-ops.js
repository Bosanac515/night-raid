// ===== Operations: the campaign, oldest first. Each raid is its own small map built from a few lines here.
// The places are famous; every person in them is invented. Ground is x east, z south, so "north" is minus z =====
const THEMES = {
  dawn: { bg: '#ffb98f', fog: 0.0085, hemi: ['#ffd9c8', '#8a6a5a', 1.75], sun: ['#ffc080', 2.4] },
  day: { bg: '#93d6ff', fog: 0.0052, hemi: ['#ffffff', '#c0a070', 1.9], sun: ['#fff2cc', 2.5] },
  dusk: { bg: '#8a5aa8', fog: 0.009, hemi: ['#d0aaff', '#7a5a4a', 1.65], sun: ['#ff9a6a', 2.1] },
  storm: { bg: '#7d8fb0', fog: 0.013, hemi: ['#d8e4ff', '#6a6a60', 1.7], sun: ['#e8eeff', 1.5] },
  night: null,
};
const LAND = {
  jungle: { a: ['#3fae33', TX.leaf], b: ['#35a02c', TX.leaf], far: '#2f8a2a', tree: ['palm', 'jungle'], path: ['#e0a552', TX.stone] },
  beach: { a: ['#f0d084', TX.stone], b: ['#e8c474', TX.stone], far: '#2f8fe0', tree: ['palm'], path: ['#c9a060', TX.stone] },
  desert: { a: ['#e8b866', TX.stone], b: ['#dcaa58', TX.stone], far: '#d9a050', tree: ['dead'], path: ['#c08a50', TX.stone] },
  farm: { a: ['#9ac23c', TX.leaf], b: ['#86b032', TX.leaf], far: '#7a9a32', tree: ['jungle', 'palm'], path: ['#c99a58', TX.stone] },
  city: { a: ['#9a92c0', TX.stone], b: ['#8a82b0', TX.stone], far: '#6a648f', tree: ['palm'], path: ['#4c4a6c', TX.stone] },
  forest: { a: ['#e4ecf8', TX.stone], b: ['#d4e0f0', TX.stone], far: '#c0d0e8', tree: ['pine'], path: ['#b0a090', TX.stone] },
  sea: { a: ['#c8704a', TX.metal], b: ['#b86444', TX.metal], far: '#2f8fe0', tree: [], path: ['#e8c040', TX.stripe] },
};
// the same kind of land is a different color in every country, and grows different trees
const SOIL = {
  makin: { a: ['#58b83a', TX.leaf], b: ['#4aa834', TX.leaf], path: ['#f4dc98', TX.stone] }, kohtang: { a: ['#2f9a52', TX.leaf], b: ['#278a48', TX.leaf], path: ['#f0e0b0', TX.stone] }, sontay: { a: ['#4f9a3a', TX.leaf], b: ['#438a30', TX.leaf], path: ['#a8603a', TX.dirt] }, cabanatuan: { a: ['#8fb83a', TX.leaf], b: ['#7ea832', TX.leaf], path: ['#c98a4a', TX.dirt] }, river: { a: ['#1f8a4a', TX.leaf], b: ['#1a7a42', TX.leaf], path: ['#8a5a34', TX.dirt] },
  hoc: { a: ['#86b85a', TX.leaf], b: ['#78a850', TX.leaf], path: ['#b8a890', TX.stone], tree: ['jungle'] }, marseille: { a: ['#f0c8a0', TX.stone], b: ['#e4b890', TX.stone], path: ['#d89a78', TX.stone], tree: ['palm', 'pine'] },
  iran: { a: ['#ecd8b0', TX.stone], b: ['#e0c89c', TX.stone], path: ['#c8a878', TX.stone] }, mogadishu: { a: ['#e89a5a', TX.dirt], b: ['#dc8a4c', TX.dirt], path: ['#b8643a', TX.dirt], tree: ['palm', 'dead'] }, nasiriyah: { a: ['#dcc088', TX.stone], b: ['#d0b078', TX.stone], path: ['#8a8490', TX.stone], tree: ['palm'] }, somalia: { a: ['#f4dca0', TX.stone], b: ['#ecd090', TX.stone], path: ['#d8a868', TX.stone], tree: ['palm', 'dead'] }, drawer: { a: ['#e0846a', TX.dirt], b: ['#d4745c', TX.dirt], path: ['#b85a48', TX.dirt] },
  losbanos: { a: ['#6ac84a', TX.leaf], b: ['#5ab840', TX.leaf], path: ['#c89a5a', TX.dirt], tree: ['palm'] }, entebbe: { a: ['#5ab84a', TX.leaf], b: ['#4aa83e', TX.leaf], path: ['#6a6480', TX.stone], tree: ['jungle'] }, tikrit: { a: ['#b8b04a', TX.leaf], b: ['#a8a040', TX.leaf], path: ['#d0a868', TX.dirt], tree: ['palm'] }, abbottabad: { a: ['#8ab84a', TX.leaf], b: ['#9aa84a', TX.dirt], path: ['#b89878', TX.dirt], tree: ['jungle', 'pine'] }, barisha: { a: ['#c8b46a', TX.dirt], b: ['#b0a858', TX.leaf], path: ['#d8b88a', TX.dirt], tree: ['jungle'] }, nigeria: { a: ['#d0703a', TX.dirt], b: ['#8aa83a', TX.leaf], path: ['#b8542c', TX.dirt], tree: ['jungle'] },
  interview: { a: ['#8a8698', TX.stone], b: ['#7c788c', TX.stone], path: ['#5a566c', TX.stone], tree: ['dead'] }, ashes: { a: ['#a09088', TX.stone], b: ['#90827c', TX.stone], path: ['#6c6064', TX.stone], tree: ['dead'] }, embassy: { a: ['#a8b0c4', TX.stone], b: ['#9aa4ba', TX.stone], path: ['#4c5468', TX.stone], tree: ['jungle'] }, grenada: { a: ['#7ac85a', TX.leaf], b: ['#e8d09a', TX.stone], path: ['#d8a878', TX.stone], tree: ['palm'] }, double: { a: ['#6a72a0', TX.stone], b: ['#5e6694', TX.stone], path: ['#3a3e60', TX.stone], tree: ['jungle'] }, modelo: { a: ['#c8b0a0', TX.stone], b: ['#bca292', TX.stone], path: ['#8a7a80', TX.stone] }, panama: { a: ['#8fb8b0', TX.stone], b: ['#82aaa4', TX.stone], path: ['#50586c', TX.stone] }, closing: { a: ['#8a7ab8', TX.stone], b: ['#7c6cac', TX.stone], path: ['#4a4270', TX.stone], tree: ['jungle'] }, caracas: { a: ['#c8907a', TX.stone], b: ['#bc846e', TX.stone], path: ['#5a5064', TX.stone], tree: ['palm', 'jungle'] },
  vemork: { a: ['#d8e6f8', TX.stone], b: ['#c8daf0', TX.stone], path: ['#8a94a8', TX.stone] }, sasso: { a: ['#f0f4fc', TX.stone], b: ['#c8c4cc', TX.stone], path: ['#a89a90', TX.stone] }, bosnia: { a: ['#e4ecf4', TX.stone], b: ['#c8c8b8', TX.stone], path: ['#8a6a50', TX.dirt] },
};
const WALLS = ['#e8a86a', '#d9603a', '#c9a0e8', '#7ac8b0', '#f0d8a0', '#8fa6d8'];
const ERA_KIT = { 1945: ['garand', 'colt', 'M1 rifle and the old pistol'], 1968: ['m16', 'colt', 'Early black rifle and the old pistol'], 1989: ['mp5', 'm9', 'Compact SMG and a modern pistol'], 2011: ['m4', 'm9', 'Carbine, pistol, modern sights'] };

// ---- the builder handed to each map: scenery, people and jobs
function opMaker(K, op, L2) {
  const { B, G, sol } = K, rng = seeded(op.year + op.id.length * 17), paints = [], rr = (a, b) => a + rng() * (b - a), busy = [];
  const M = {
    K, rng, paints, guards: [], obj: [], captives: [], waveAt: [], props: [], waters: [],
    paint(x0, z0, x1, z1, c = L2.path) { paints.push([x0, z0, x1, z1, c]); },
    block(x, z, w, d, h, c, t = TX.crate, o = {}) { busy.push([x, z, Math.max(w, d) / 2 + 1]); return K.box(x, z, w, d, h, c, t, o); },
    wall(x0, z0, x1, z1, h = 2.6, c = '#d8a070', t = TX.stone) { const w = Math.abs(x1 - x0) || 0.5, d = Math.abs(z1 - z0) || 0.5, x = (x0 + x1) / 2, z = (z0 + z1) / 2; B.t(t).box(x, h / 2, z, w, h, d, c, { jit: 0.07 }).t(TX.flat).box(x, h + 0.07, z, w + 0.14, 0.14, d + 0.14, '#5a4a7a'); sol(x - w / 2, 0, z - d / 2, x + w / 2, h, z + d / 2, { noClimb: h > 1.6 }); for (let i = 0; i <= Math.max(w, d) / 3; i++) busy.push([w > d ? x0 + Math.sign(x1 - x0) * i * 3 : x, w > d ? z : z0 + Math.sign(z1 - z0) * i * 3, 1.4]); },
    // a house you can walk into. doors: any of n s e w
    house(x, z, w, d, { h = 3, c = WALLS[0], roof = '#8a4a5a', doors = 's', flat = false, lit = true } = {}) {
      const DW = 2, T = 0.3; busy.push([x, z, Math.max(w, d) / 2 + 1.5]); paints.push([x - w / 2, z - d / 2, x + w / 2, z + d / 2, ['#c08a58', TX.wood]]);
      const side = (ax, fx, fz, len, door) => { const parts = door ? [[-len / 2, -DW / 2], [DW / 2, len / 2]] : [[-len / 2, len / 2]]; for (const [a, b] of parts) { const m = (a + b) / 2, l = b - a; if (l < 0.1) continue; const px = fx + (ax ? m : 0), pz = fz + (ax ? 0 : m), W = ax ? l : T, D = ax ? T : l; { const n = Math.max(1, Math.round(l / 0.95)), pw = l / n; for (let i = 0; i < n; i++) for (const [y0, y1] of [[0, 1.25], [1.25, 2.25], [2.25, h]]) { const o = a + (i + 0.5) * pw; B.t(TX.wood).box(fx + (ax ? o : 0), (y0 + y1) / 2, fz + (ax ? 0 : o), ax ? pw : T, y1 - y0, ax ? T : pw, c, { jit: 0.07 }); } const q = sol(px - W / 2, 0, pz - D / 2, px + W / 2, h, pz + D / 2, { noClimb: true }); (K.brk ||= []).push({ s: q, ax, n, p: pw, c }); } } if (door) { B.t(TX.wood).box(fx, h - 0.25, fz, ax ? DW : T, 0.5, ax ? T : DW, c); for (const s of [-1, 1]) B.t(TX.flat).box(fx + (ax ? s * DW / 2 : 0), 1.25, fz + (ax ? 0 : s * DW / 2), ax ? 0.14 : T + 0.1, 2.5, ax ? T + 0.1 : 0.14, '#3a2a58'); } else if (len > 4) for (const s of [-1, 1]) G.box(fx + (ax ? s * len / 4 : 0), h * 0.55, fz + (ax ? 0 : s * len / 4), ax ? 0.9 : T + 0.04, 0.7, ax ? T + 0.04 : 0.9, lit ? '#ffd870' : '#5a7aa8', { jit: 0 }); };
      side(true, x, z - d / 2, w, doors.includes('n')); side(true, x, z + d / 2, w, doors.includes('s')); side(false, x - w / 2, z, d, doors.includes('w')); side(false, x + w / 2, z, d, doors.includes('e'));
      if (flat) { B.t(TX.stone).box(x, h + 0.14, z, w + 0.4, 0.28, d + 0.4, roof); for (const [a, b, W, D] of [[0, -d / 2, w + 0.4, 0.3], [0, d / 2, w + 0.4, 0.3], [-w / 2, 0, 0.3, d], [w / 2, 0, 0.3, d]]) B.t(TX.stone).box(x + a, h + 0.55, z + b, W, 0.6, D, c); } else for (let i = 0; i < 3; i++) B.t(TX.burlap).box(x, h + 0.16 + i * 0.34, z, w + 0.8 - i * (w / 3.4), 0.34, d + 0.8 - i * 0.3, roof, { jit: 0.1 });
      sol(x - w / 2, h, z - d / 2, x + w / 2, h + 0.3, z + d / 2, { nav: false });
    },
    tent(x, z, c = '#7a9a52') { busy.push([x, z, 3]); B.t(TX.cloth).wedge(x, 1.1, z, 3.4, 4, 0.2, 4, 2.2, c); sol(x - 1.4, 0, z - 1.9, x + 1.4, 1.8, z + 1.9, { noClimb: true }); },
    crates(x, z, n = 3) { busy.push([x, z, 2.2]); for (let i = 0; i < n; i++) (K.brk ||= []).push({ box: 1, n: 1, p: 1, s: K.box(x + (i % 2) * 1.25 - 0.3, z + ((i / 2) | 0) * 1.25, 1.15, 1.15, i % 3 === 2 ? 0.7 : 1.1, ['#e59a45', '#7a9a52', '#c9824a'][i % 3], TX.crate) }); },
    stack(x, z, w, d, h, c = '#d8483a') { busy.push([x, z, Math.max(w, d) / 2 + 1]); K.box(x, z, w, d, h, c, TX.metal, { noClimb: h > 1.4 }); for (let i = -Math.floor(w / 1.2); i <= w / 1.2; i++) B.t(TX.flat).box(x + i * 0.55, h / 2, z + d / 2 + 0.02, 0.14, h - 0.3, 0.04, '#2a2566'); },
    barrels(x, z, n = 3) { busy.push([x, z, 2]); for (let i = 0; i < n; i++) K.cyl(x + (i % 2) * 0.9, z + ((i / 2) | 0) * 0.9, 0.42, 1.1, ['#2fa3d8', '#d8483a', '#3aa86a'][i % 3], TX.metal); },
    bags(x, z, len = 4, along = true) { busy.push([x, z, len / 2 + 0.6]); const w = along ? len : 0.7, d = along ? 0.7 : len; for (let y = 0; y < 3; y++) for (let i = 0; i < len / 0.8 - (y % 2); i++) { const o = -len / 2 + 0.4 + i * 0.8 + (y % 2) * 0.4; B.t(TX.burlap).wedge(x + (along ? o : 0), 0.18 + y * 0.34, z + (along ? 0 : o), along ? 0.82 : 0.62, along ? 0.62 : 0.82, along ? 0.66 : 0.46, along ? 0.46 : 0.66, 0.36, y % 2 ? '#e8d0a0' : '#d8bc88'); } sol(x - w / 2, 0, z - d / 2, x + w / 2, 1.05, z + d / 2); },
    rock(x, z, s = 1.4, c = '#8a80b0') { busy.push([x, z, s + 0.4]); B.t(TX.stone).ball(x, s * 0.45, z, s, c, { sy: 0.75, det: 0, ry: rng() * 3, jit: 0.12 }); const q = s * 0.72; sol(x - q, 0, z - q, x + q, s * 1.05, z + q, { noClimb: s > 1.2 }); },
    tree(x, z, k = L2.tree[0]) {
      const h = rr(4.2, 6.4); B.t(TX.bark).cyl(x, h / 2, z, 0.14, 0.26, h, k === 'dead' ? '#a08070' : k === 'pine' || k === 'fir' || k === 'oak' ? '#7a543e' : '#d08a4a', { seg: 6 }); sol(x - 0.22, 0, z - 0.22, x + 0.22, h, z + 0.22, { noClimb: true, tree: 1 });
      if (k === 'palm') for (let i = 0; i < 6; i++) { const a = i * 1.05; B.t(TX.stripe).box(x + Math.cos(a) * 1.2, h - 0.1, z + Math.sin(a) * 1.2, 2.5, 0.07, 0.62, i % 2 ? '#4fd86a' : '#2fb45a', { ry: -a, rz: -0.36 }); }
      else if (k === 'pine') for (let i = 0; i < 3; i++) B.t(TX.leaf).cyl(x, h * 0.55 + i * 1.15, z, 0.05, 1.7 - i * 0.42, 1.5, i % 2 ? '#2f7a5a' : '#3a8a66', { seg: 7 }).t(TX.flat).cyl(x, h * 0.55 + i * 1.15 + 0.62, z, 0.05, 0.62 - i * 0.14, 0.35, '#f4faff', { seg: 7 });
      else if (k === 'oak') for (let i = 0; i < 5; i++) B.t(TX.leaf).ball(x + Math.cos(i * 1.3) * (i ? 0.9 : 0), h - 0.6 + (i ? rr(-0.5, 0.2) : 0.7), z + Math.sin(i * 1.3) * (i ? 0.9 : 0), i ? rr(0.95, 1.25) : 1.3, ['#5a9a3a', '#6fb04a', '#4a8a3a'][i % 3], { det: 0, sy: 0.85 });
      else if (k === 'fir') for (let i = 0; i < 3; i++) B.t(TX.leaf).cyl(x, h * 0.5 + i * 1.15, z, 0.05, 1.7 - i * 0.42, 1.6, i % 2 ? '#2f7a4a' : '#3a8a56', { seg: 7 });
      else if (k === 'jungle') for (let i = 0; i < 4; i++) B.t(TX.leaf).ball(x + rr(-1, 1), h + rr(-0.5, 0.6), z + rr(-1, 1), rr(1, 1.6), ['#2fb45a', '#4fd86a', '#238a48'][i % 3], { det: 0, sy: 0.7 });
      else for (let i = 0; i < 4; i++) B.t(TX.bark).cyl(x + Math.cos(i * 1.7) * 0.5, h - 0.4 - i * 0.5, z + Math.sin(i * 1.7) * 0.5, 0.04, 0.09, 1.3, '#a08070', { seg: 4, rz: Math.cos(i * 1.7) * -0.9, rx: Math.sin(i * 1.7) * 0.9 });
    },
    scatter(n, x0 = -K.hw + 1, z0 = -K.hd + 1, x1 = K.hw - 1, z1 = K.hd - 1, k) { for (let i = 0, got = 0; got < n && i < n * 14; i++) { const x = rr(x0, x1), z = rr(z0, z1); if (busy.some((q) => Math.hypot(q[0] - x, q[1] - z) < q[2] + 0.6) || paints.some((p) => p[4] === L2.path && x > p[0] - 1 && x < p[2] + 1 && z > p[1] - 1 && z < p[3] + 1)) continue; busy.push([x, z, 1.6]); got++; const kind = k || L2.tree[(rng() * L2.tree.length) | 0]; if (kind === 'rock') M.rock(x, z, rr(0.5, 1.4)); else if (kind) M.tree(x, z, kind); } },
    clear(x, z, r) { busy.push([x, z, r]); },
    tower(x, z) { busy.push([x, z, 2.6]); for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { B.t(TX.bark).cyl(x + a * 1.1, 2.4, z + b * 1.1, 0.11, 0.14, 4.8, '#8a5a3a', { seg: 5 }); sol(x + a * 1.1 - 0.14, 0, z + b * 1.1 - 0.14, x + a * 1.1 + 0.14, 4.8, z + b * 1.1 + 0.14, { noClimb: true }); } B.t(TX.wood).box(x, 4.8, z, 2.8, 0.2, 2.8, '#a8703a').box(x, 5.4, z + 1.3, 2.8, 0.9, 0.14, '#8a5a3a').box(x, 5.4, z - 1.3, 2.8, 0.9, 0.14, '#8a5a3a').t(TX.burlap).box(x, 7, z, 3.4, 0.22, 3.4, '#8a4a5a'); G.ball(x, 6.2, z, 0.24, '#ffe9a0', { jit: 0 }); },
    car(x, z, along = true, c = '#5a7a52') { const w = along ? 4 : 2, d = along ? 2 : 4; busy.push([x, z, 3]); B.t(TX.metal).box(x, 0.85, z, w, 0.8, d, c).box(x + (along ? -0.9 : 0), 1.6, z + (along ? 0 : -0.9), along ? 1.6 : 1.8, 0.75, along ? 1.8 : 1.6, c).t(TX.flat).box(x + (along ? -1.72 : 0), 1.68, z + (along ? 0 : -1.72), along ? 0.06 : 1.5, 0.45, along ? 1.5 : 0.06, '#8fe8ff'); for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) B.t(TX.leather).cyl(x + a * (along ? 1.4 : 1), 0.42, z + b * (along ? 1 : 1.4), 0.42, 0.42, 0.34, '#20243f', { rx: along ? Math.PI / 2 : 0, rz: along ? 0 : Math.PI / 2, seg: 10 }); sol(x - w / 2, 0, z - d / 2, x + w / 2, 2, z + d / 2, { noClimb: true }); },
    wreck(x, z) { busy.push([x, z, 5]); B.t(TX.metal).box(x, 0.9, z, 4.4, 1.5, 2, '#4a5a52', { rz: 0.16, ry: 0.4 }).box(x + 3.4, 1.3, z - 1.4, 3.4, 0.5, 0.5, '#3a4a44', { ry: 0.45, rz: 0.25 }).box(x - 0.6, 2.1, z + 0.4, 7.4, 0.09, 0.34, '#20243f', { ry: 1.2, rz: -0.14 }).box(x - 2.8, 0.2, z + 2.2, 2.4, 0.2, 0.8, '#30383c', { ry: -0.7 }); sol(x - 2.2, 0, z - 1.3, x + 2.2, 1.8, z + 1.3, { noClimb: true }); for (let i = 0; i < 3; i++) G.ball(x + rr(-1.4, 1.4), 1.7, z + rr(-0.8, 0.8), 0.22, '#ff8a1c', { jit: 0 }); },
    water(x0, z0, x1, z1) { M.waters.push([x0, z0, x1, z1]); G.box((x0 + x1) / 2, 0.02, (z0 + z1) / 2, x1 - x0, 0.04, z1 - z0, '#1f7fd0', { jit: 0 }); for (let i = 0; i < ((x1 - x0) * (z1 - z0)) / 26; i++) G.box(rr(x0 + 1, x1 - 1), 0.06, rr(z0 + 0.3, z1 - 0.3), rr(0.8, 2.2), 0.02, 0.12, '#9fe0ff', { jit: 0 }); sol(x0, 0, z0, x1, 0.9, z1, { see: false, shot: false, ghost: true }); paints.push([x0, z0, x1, z1, ['#1f6fc0', TX.stone]]); },
    lamp(x, z, c = '#ffd27a', i = 30) { B.t(TX.metal).cyl(x, 2, z, 0.07, 0.09, 4, '#3a3a68', { seg: 5 }); G.ball(x, 4.1, z, 0.22, c, { jit: 0 }); sol(x - 0.1, 0, z - 0.1, x + 0.1, 4, z + 0.1, { noClimb: true }); if (K.lights.length < 12) K.lamp(x, 4.2, z, c, i, 18); },
    pad(x, z) { paints.push([x - 4.5, z - 4.5, x + 4.5, z + 4.5, ['#5a5a80', TX.metal]]); for (const [a, b, w, d] of [[-1.4, 0, 0.6, 4], [1.4, 0, 0.6, 4], [0, 0, 2.8, 0.6]]) G.box(x + a, 0.03, z + b, w, 0.03, d, '#ffe05a', { jit: 0 }); busy.push([x, z, 6]); },
    // ---- people
    post(x, z, yaw = 0, o = {}) { busy.push([x, z, 1]); M.guards.push({ k: 'post', x, z, yaw, sweep: 0.9, acts: ['smoke', 'watch', 'stretch', 'lean'], ...o }); },
    patrol(pts, o = {}) { M.guards.push({ k: 'patrol', pts: pts.map(([x, z], i) => [x, z, ['watch', 'smoke', 'peek', 'stretch'][i % 4], 2 + (i % 3)]), ...o }); },
    nap(x, z, yaw = 0, o = {}) { busy.push([x, z, 1]); M.guards.push({ k: 'nap', x, z, yaw, act: 'sleep', ...o }); },
    boss(x, z, o = {}) { M.patrol([[x, z], [x + 4, z + 1], [x - 3, z + 3]], { type: 'heavy', boss: 1, ...o }); },
    reinforce(...pts) { M.waveAt.push(...pts); },
    // ---- jobs
    job(k, x, z, l, tag, o = {}) { busy.push([x, z, 1.4]); M.obj.push({ k, x, z, l, tag, ...o }); return M.obj.length - 1; },
    use(x, z, l, tag, o = {}) { return M.job('use', x, z, l, tag, { T: 1.8, prop: 'intel', ...o }); },
    boom(x, z, l, tag, o = {}) { return M.job('boom', x, z, l, tag, { T: 2.4, prop: 'gun', ...o }); },
    free(x, z, l, tag, o = {}) { const i = M.job('free', x, z, l, tag, { T: 1.4, ...o }); M.captives.push({ x, z, obj: i, look: o.look || 'pow' }); return i; },
    ko(x, z, l, tag, o = {}) { const i = M.job('ko', x, z, l, tag, o); M.patrol([[x, z], [x + 2, z + 2], [x - 2, z + 1]], { type: 'officer', opI: i }); return i; },
    hold(x, z, secs, l, tag, o = {}) { return M.job('hold', x, z, l, tag, { secs, r: 6, ...o }); },
  };
  return M;
}
// the thing a job is done to, so you can see it and see it go
function opProp(o) {
  if (o.prop === 'art') { const m = mkM(bagMesh.art); m.position.set(o.x, 1, o.z); if (Math.abs(o.x) > 20) m.rotation.y = Math.PI / 2; return m; }
  const g = new THREE.Group(), b = new Build(61), gl = new Build(62); g.position.set(o.x, 0, o.z);
  if (o.prop === 'intel') { b.t(TX.wood).box(0, 0.78, 0, 1.3, 0.1, 0.8, '#a8703a'); for (const [x, z] of [[-0.55, -0.3], [0.55, -0.3], [-0.55, 0.3], [0.55, 0.3]]) b.box(x, 0.38, z, 0.1, 0.76, 0.1, '#7a4a2a'); gl.box(0, 0.88, 0, 0.5, 0.1, 0.36, '#ffe05a', { ry: 0.3, jit: 0 }); }
  else if (o.prop === 'radio') { b.t(TX.metal).box(0, 0.55, 0, 1, 1.1, 0.7, '#4a6a4a').cyl(0.3, 1.9, 0, 0.02, 0.03, 1.7, '#20243f', { seg: 4 }); gl.box(-0.2, 0.8, 0.36, 0.2, 0.12, 0.04, '#ff5a4a', { jit: 0 }).ball(0.3, 2.75, 0, 0.09, '#ff5a4a', { jit: 0 }); }
  else if (o.prop === 'switch') { b.t(TX.metal).box(0, 1.05, 0, 0.9, 1.3, 0.4, '#8fa6d8').t(TX.flat).box(0, 0.25, 0, 0.18, 0.5, 0.18, '#3a3a68'); gl.box(0, 1.35, 0.22, 0.4, 0.14, 0.04, '#7be03a', { jit: 0 }); }
  else if (o.prop === 'gun') { b.t(TX.metal).cyl(0, 0.5, 0, 0.9, 1.2, 1, '#5a6a5a', { seg: 9 }).box(0, 1.25, 0.1, 1.1, 0.6, 1.2, '#6a7a68').cyl(0, 1.7, -1.3, 0.16, 0.22, 3, '#3a4a44', { seg: 8, rx: -Math.PI / 2 + 0.25 }); gl.box(0, 1.6, 0.72, 0.24, 0.1, 0.04, '#ffb84a', { jit: 0 }); }
  else if (o.prop === 'fuel') { b.t(TX.metal).cyl(0, 0.9, 0, 0.8, 0.8, 2.4, '#d8483a', { seg: 10, rz: Math.PI / 2 }).t(TX.flat).box(-0.8, 0.25, 0, 0.3, 0.5, 1.4, '#3a3a68').box(0.8, 0.25, 0, 0.3, 0.5, 1.4, '#3a3a68'); gl.box(0, 1.72, 0, 0.3, 0.06, 0.3, '#ffe05a', { jit: 0 }); }
  else if (o.prop === 'door') { b.t(TX.metal).box(0, 1.1, 0, 2, 2.2, 0.24, '#5a5a80').t(TX.stripe).box(0, 1.1, 0.13, 1.8, 0.3, 0.04, '#ffc21a'); gl.ball(0.7, 1.1, 0.18, 0.08, '#ff5a4a', { jit: 0 }); }
  else if (o.prop === 'jet') { b.t(TX.metal).cyl(0, 1.3, 0, 0.55, 0.55, 6, '#e8eeff', { seg: 10, rx: Math.PI / 2 }).cyl(0, 1.3, -3.7, 0.05, 0.55, 1.4, '#e8eeff', { seg: 10, rx: -Math.PI / 2 }).box(0, 1.2, 0.3, 7, 0.12, 1.5, '#8fa6d8').box(0, 2.2, 2.7, 0.12, 1.6, 1, '#d8483a'); for (const x of [-0.5, 0.5]) b.t(TX.leather).cyl(x, 0.35, 0.6, 0.32, 0.32, 0.22, '#20243f', { rz: Math.PI / 2, seg: 8 }); gl.box(0, 1.7, -2.6, 0.5, 0.24, 0.6, '#8fe8ff', { jit: 0 }); }
  else if (o.prop === 'boat') { b.t(TX.metal).box(0, 0.6, 0, 2.2, 0.8, 5, '#5a6a8a').box(0, 1.35, 0.6, 1.4, 0.8, 1.6, '#e8eeff'); gl.box(0, 1.55, -0.22, 1.1, 0.24, 0.04, '#8fe8ff', { jit: 0 }); }
  else if (o.prop === 'car') { b.t(TX.metal).box(0, 0.8, 0, 2, 0.8, 4, '#2a2566').box(0, 1.5, 0.3, 1.8, 0.7, 1.9, '#3a3a80'); for (const [x, z] of [[-1, -1.4], [1, -1.4], [-1, 1.4], [1, 1.4]]) b.t(TX.leather).cyl(x, 0.42, z, 0.42, 0.42, 0.3, '#14142a', { rz: Math.PI / 2, seg: 10 }); gl.box(0, 0.85, -2.02, 1.4, 0.16, 0.04, '#ffe9a0', { jit: 0 }); }
  else if (o.prop === 'hole') { b.t(TX.stone).cyl(0, 0.06, 0, 0.9, 1, 0.12, '#5a3a2a', { seg: 10 }).t(TX.wood).box(0.3, 0.16, 0.1, 1.1, 0.08, 1.1, '#a8703a', { ry: 0.5 }); gl.ball(-0.45, 0.2, -0.3, 0.07, '#ffe05a', { jit: 0 }); }
  if (b.p.length) g.add(b.mesh(MAT.prop)); if (gl.p.length) g.add(gl.mesh(MAT.glow, false)); return g;
}
// vehicles that bring you in and take you home. Nose points at minus z
function opVehicle(kind) {
  const g = new THREE.Group(), b = new Build(63), gl = new Build(64), rot = [];
  if (kind === 'heli') {
    heliBody(b, gl, g, rot);
  } else if (kind === 'boat') {
    b.t(TX.metal).box(0, 0.3, 0, 2.8, 0.4, 6, '#5a6a8a').box(-1.4, 0.8, 0, 0.18, 0.8, 6, '#6a7a9a').box(1.4, 0.8, 0, 0.18, 0.8, 6, '#6a7a9a').box(0, 0.8, 3, 2.9, 0.8, 0.18, '#6a7a9a').wedge(0, 0.65, -3.5, 2.6, 1.1, 1, 0.5, 1, '#6a7a9a').t(TX.leather).box(0, 1.1, 3.35, 0.6, 1, 0.5, '#20243f');
  } else if (kind === 'truck') {
    b.t(TX.metal).box(0, 0.95, 0.5, 2.4, 0.2, 4, '#5a7a52').box(-1.15, 1.45, 0.5, 0.12, 0.8, 4, '#4a6a44').box(1.15, 1.45, 0.5, 0.12, 0.8, 4, '#4a6a44').box(0, 1.6, -2.3, 2.3, 1.9, 1.5, '#5a7a52'); for (const x of [-1.15, 1.15]) for (const z of [-2.2, 0.2, 1.8]) b.t(TX.leather).cyl(x, 0.55, z, 0.55, 0.55, 0.4, '#20243f', { rz: Math.PI / 2, seg: 10 });
    gl.box(0, 2.05, -3.08, 1.8, 0.6, 0.05, '#8fe8ff', { jit: 0 }).box(-0.8, 1.2, -3.08, 0.3, 0.2, 0.05, '#ffe9a0', { jit: 0 }).box(0.8, 1.2, -3.08, 0.3, 0.2, 0.05, '#ffe9a0', { jit: 0 });
  } else {
    b.t(TX.metal).box(0, 0.95, 0, 3, 0.16, 7, '#8a96a8').box(0, 3.3, 0, 3, 0.3, 7, '#9aa6b8').wedge(0, 2.1, -4.3, 3, 1.6, 1.2, 0.8, 2.4, '#aab6c8').box(0, 3.55, 0, 15, 0.18, 2.1, '#8a96a8').box(0, 3, 5.2, 0.8, 0.9, 3.6, '#9aa6b8').box(0, 4.4, 6.6, 0.16, 2.6, 1.3, '#d8483a').box(0, 3.2, 6.6, 5.4, 0.14, 1.1, '#8a96a8'); for (const x of [-1.3, 1.3]) { b.t(TX.leather).cyl(x, 0.45, 0, 0.45, 0.45, 0.5, '#20243f', { rz: Math.PI / 2, seg: 8 }); b.t(TX.metal).box(x * 1.05, 2.1, -3, 0.14, 2.4, 0.14, '#8a96a8').box(x * 1.05, 2.1, 3, 0.14, 2.4, 0.14, '#8a96a8'); }
    for (const x of [-4.6, 4.6]) { b.t(TX.metal).cyl(x, 3.3, -0.6, 0.4, 0.4, 2, '#6a7688', { seg: 8, rx: Math.PI / 2 }); const r = new Build(67); r.t(TX.flat).box(0, 0, 0, 2.4, 0.2, 0.05, '#20243f').box(0, 0, 0, 0.2, 2.4, 0.05, '#20243f'); const m = r.mesh(MAT.prop); m.position.set(x, 3.3, -1.7); g.add(m); rot.push([m, 'z']); }
  }
  g.add(b.mesh(MAT.prop)); if (gl.p.length) g.add(gl.mesh(MAT.glow, false)); g.userData.rot = rot; return g;
}
const VEH_SEAT = { heli: 1.0, boat: 0.55, truck: 1.1, plane: 1.1 };

// ---- world building
function buildOpWorld(id) {
  const op = opDef(id), L2 = { ...LAND[op.land], ...(SOIL[id] || {}) }, K = kit(900 + (op.sd ?? OPS.indexOf(op)) * 7); const [hw, hd] = op.half; K.hw = hw; K.hd = hd; const M = opMaker(K, op, L2), P = ((M.marks = []), op.boss || op.war || op.wave || op.plain ? M : opGrown(M, op)); if (op.boss || op.war || op.wave || op.plain) { M.grass = []; M.slabs = []; M.slab = (x, z, w, d) => { M.clear(x, z, w / 2 + 1); M.slabs.push({ x, z, w, d }); K.box(x, z, w, d, 0.85, '#b8b0c8', TX.stone); K.B.t(TX.flat).box(x, 0.87, z, w - 0.6, 0.05, d - 0.6, '#d0c8e0'); }; op.build(M); } else { op.build(P); opExtras(P, M, op); }
  // the edge of the map: invisible, with scenery beyond it
  for (const [x, z, a, b] of [[0, -hd - 0.5, hw * 2 + 2, 1], [0, hd + 0.5, hw * 2 + 2, 1], [-hw - 0.5, 0, 1, hd * 2], [hw + 0.5, 0, 1, hd * 2]]) K.sol(x - a / 2, 0, z - b / 2, x + a / 2, 9, z + b / 2, { noClimb: true, see: false, shot: false });
  // ground, painted where paths, floors and water go
  const cs = 1, gx = hw * 2, gz = hd * 2, geo = new THREE.PlaneGeometry(gx, gz, gx / cs, gz / cs).toNonIndexed(); geo.rotateX(-Math.PI / 2); const p = geo.attributes.position, col = [], tx = [], c = new THREE.Color(), rng = seeded(op.year); for (let i = 0; i < p.count; i += 6) { let x = 0, z = 0; for (let j = 0; j < 6; j++) { x += p.getX(i + j) / 6; z += p.getZ(i + j) / 6; } let q = (Math.floor(x / 5) + Math.floor(z / 5) + (rng() < 0.2 ? 1 : 0)) % 2 ? L2.a : L2.b; for (const r of M.paints) if (x >= r[0] && x <= r[2] && z >= r[1] && z <= r[3]) q = r[4]; c.set(q[0]).multiplyScalar(0.955 + rng() * 0.09); for (let j = 0; j < 6; j++) { col.push(c.r, c.g, c.b); tx.push(q[1]); } } geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); geo.setAttribute('tx', new THREE.Float32BufferAttribute(tx, 1)); geo.computeVertexNormals(); const ground = new THREE.Mesh(geo, MAT.world); ground.receiveShadow = true;
  const g = new THREE.Group(); g.add(ground); const far = new Build(5); far.t(op.land === 'sea' || op.land === 'beach' ? TX.stone : TX.leaf).box(0, -0.45, 0, 340, 0.6, 340, L2.far, { jit: 0 });
  if (op.land !== 'sea') for (let i = 0; i < 90; i++) { const a = rng() * TAU, r = 1.12 + rng() * 1.1, x = Math.cos(a) * (hw + 8) * r, z = Math.sin(a) * (hd + 8) * r; if (Math.abs(x) < hw + 3 && Math.abs(z) < hd + 3) continue; const h = 4 + rng() * 6; if (op.land === 'city') far.t(TX.stone).box(x, h / 2, z, 4 + rng() * 6, h, 4 + rng() * 6, WALLS[(rng() * 6) | 0], { jit: 0.1 }); else if (op.land === 'desert') far.t(TX.stone).ball(x, 0, z, 3 + rng() * 6, '#d0965a', { sy: 0.6, det: 0 }); else { far.t(TX.bark).cyl(x, h / 2, z, 0.16, 0.26, h, '#b0784a', { seg: 5 }); far.t(TX.leaf).ball(x, h + 0.4, z, 1.6 + rng(), op.land === 'forest' ? '#3a8a66' : '#2fb45a', { sy: 0.8, det: 0 }); } }
  if (op.high) ground.visible = false; else { skyline(far, op.land, hw, hd); g.add(far.mesh(MAT.world, false)); } g.add(chunked(K.B.geo(), MAT.world)); g.add(grassMesh(M.grass, GRASS_TINT[op.land], op.year)); const gl = K.G.mesh(MAT.glow, false); gl.receiveShadow = false; g.add(gl); for (const l of K.lights) g.add(l);
  const props = M.obj.map((o) => { if (!o.prop || o.k === 'free' || o.k === 'ko' || o.k === 'hold') return null; const m = opProp(o); g.add(m); const s = K.sol(o.x - 0.6, 0, o.z - 0.4, o.x + 0.6, 1, o.z + 0.4, { nav: false }); if (o.prop === 'jet' || o.prop === 'car' || o.prop === 'boat') Object.assign(s, { x0: o.x - 1.1, x1: o.x + 1.1, z0: o.z - 2.4, z1: o.z + 2.4, y1: 1.6 }); m.userData.solid = s; return m; });
  const ins = { id: 'op', n: op.in.n, d: '', kind: op.in.kind, x: op.in.x, z: op.in.z, yaw: op.in.yaw || 0 }, exit = { id: 'op', n: op.out.n, d: op.out.d || '', x: op.out.x, z: op.out.z, foot: 0 };
  const vIn = op.in.kind === 'ride' ? opVehicle(op.in.veh) : null, vOut = opVehicle(op.out.veh); if (vIn) g.add(vIn); g.add(vOut);
  g.visible = false; scene.add(g);
  return { id: 'op:' + id, n: op.n, g, K: { ...K, spin: [], spawns: [], roam: [] }, solids: K.S, half: op.half, grass: M.grass, stairs: M.stairs || [], M, props, ins, exit, vIn, vOut, op };
}

// ---- the camp's own things are put away while you are somewhere else
const CAMP_LISTS = () => [sirens, doors, fences, boxes, fuelM, searchlights, TOWERS, AMMO, GRASS];
let campStash = null;
function campAway(away) {
  if (away && !campStash) campStash = CAMP_LISTS().map((l) => l.splice(0, l.length));
  else if (!away && campStash) { GRASS.length = 0; CAMP_LISTS().forEach((l, i) => l.push(...campStash[i])); campStash = null; }
}
let skyKeep = null;
function setSky(theme) {
  skyKeep ||= { bg: scene.background, hm: scene.children.find((o) => o.isHemisphereLight), mt: scene.children.filter((o) => o.isMesh && o.userData.keep), fog: scene.fog.color.getHexString(), fd: scene.fog.density };
  const t = theme && THEMES[theme], { hm, mt } = skyKeep;
  daySet(theme); skyBox.visible = !t; for (const m of mt) m.visible = !t; scene.background = t ? new THREE.Color(t.bg) : skyKeep.bg;
  scene.fog.color.set(t ? t.bg : '#' + skyKeep.fog); scene.fog.density = t ? t.fog : skyKeep.fd;
  hm.color.set(t ? t.hemi[0] : '#93a4ff'); hm.groundColor.set(t ? t.hemi[1] : '#8a6a4a'); hm.intensity = t ? t.hemi[2] : 1.75; moon.color.set(t ? t.sun[0] : '#dfe4ff'); moon.intensity = t ? t.sun[1] : 2.3;
}

// ---- a raid in progress
function opBegin(id) {   // every screen: the world is already switched
  const A = arena, op = A.op, S = opSpots(A), P = (game.prep = cleanPrep(A, game.prep)), ins = S.ins.find((q) => q.id === P.in), exit = S.outs.find((q) => q.id === P.out);
  let vOut = A.vOut; if (exit.id === 'alt') { vOut = A.vAlt ||= opVehicle(exit.veh); A.g.add(vOut); } for (const v of [A.vOut, A.vAlt, A.vIn]) if (v) { v.visible = false; v.rotation.set(0, 0, 0); }
  game.op = curOp = { id, def: op, ins, exit, obj: A.M.obj, props: A.props, vIn: ins.id === 'main' ? A.vIn : null, vOut, hold: {}, waveT: 8, waves: 0, loud: 0, fuse: [] };
  Object.assign(game, { power: 0 }); game.fl = { radio: 1, ledger: 1 };
  for (const m of A.props) if (m) { m.visible = true; m.userData.solid.dead = false; }
  vOut.position.set(exit.x + (exit.vx || 0), exit.veh === 'heli' ? 60 : 0, exit.z); vOut.visible = !exit.foot && exit.veh !== 'heli';
  buildNav();
}
function opPeople() {   // guards and whoever needs getting out
  if (game.op.def.school) schoolBegin(game.op.def); if (game.op.def.boss) { huntBegin(game.op.def); return; } if (game.op.def.war) { warBegin(game.op.def); return; } if (game.op.def.wave) { waveBegin(game.op.def); return; }
  for (const g of arena.M.guards) { if ((g.x2 && g.x2 > D().extra) || (g.skip && game.hs?.d[g.skip])) continue; addGuard({ ...g }); }
  // harder nights bring company
  const posts = arena.M.guards.filter((g) => g.k === 'patrol' && !g.boss && g.opI === undefined); for (let i = 0; i < Math.min(D().extra, posts.length * 2); i++) { const q = posts[i % posts.length]; addGuard({ ...q, type: i > 2 ? 'vet' : 'grunt', pts: [...q.pts].reverse() }); }
  arena.M.captives.forEach((q, i) => {
    const c = new Char({ outfit: q.look, skin: SKINS[(i * 2) % 5], face: 10 + (i % 6), hat: q.look === 'pow' ? 'none' : undefined });
    const n = Object.assign(baseEnt('n', i, c), { hut: 0, vip: q.look !== 'pow', obj: q.obj, state: 'locked', leader: null, board: 0, from: V() }); n.pos.set(q.x, 0, q.z); n.tpos.copy(n.pos); n.last.copy(n.pos); n.yaw = 0; n.char.t += i; pows.push(n);
  });
}
const opReady = () => !game.op || game.op.exit.veh !== 'heli' || game.op.landT > 5.4;
const opStand = (o) => (o.prop === 'jet' || o.prop === 'car' || o.prop === 'boat' ? 3.1 : 1.1);   // how far back to stand from the thing
const opDone = (i) => !!game.fl['o' + i];
const opOpen = (o) => (o.after === undefined || [o.after].flat().every(opDone)) && !(o.not !== undefined && opDone(o.not));
function opTasks() {
  const O = game.op, out = [], add = (id, t, done, at, tag, opt) => out.push({ id, t, done: !!done, at, tag, opt });
  if (wave) return waveTasks(); if (war) return warTasks(); if (hunt) return huntTasks(); modTasks(add); if (!game.mod?.only) O.obj.forEach((o, i) => { if (!opOpen(o)) return; if (o.prop === 'art' && opDone(i)) return; const held = o.k === 'haul' ? ` ${Math.min(o.n, game.fl['p' + i] || 0)}/${o.n}` : o.k === 'hold' ? ` ${Math.min(o.secs, game.fl['p' + i] || 0)}/${o.secs}s` : ''; let at = [[o.x, 2.4, o.z]]; if (o.k === 'ko') { const g = guards.find((q) => q.plan.opI === i); if (g) at = [[g.pos.x, g.pos.y + 2.5, g.pos.z]]; } add('o' + i, o.l + held, opDone(i), at, o.tag, o.opt); });
  if (game.fl.fld !== undefined) add('fld', `The tunnel floods in ${clock(game.fl.fld)}`, false, []); if (flag('need')) { if (pows.length && !game.mod?.only) add('bring', `Get everyone aboard ${game.saved}/${pows.length}`, game.saved >= pows.length, [[O.exit.x, 3.6, O.exit.z]], 'WAY OUT'); add('leave', `Get to ${O.exit.n.replace(/^The /, 'the ')}`, false, [[O.exit.x, 3.6, O.exit.z]], 'WAY OUT'); }
  sideTasks(add); return out;
}
function opAct(p, m) {   // host: something you held F for
  const i = m.i | 0, o = game.op.obj[i]; if (!o || opDone(i) || !opOpen(o) || Math.hypot(o.x - p.pos.x, o.z - p.pos.z) > 4) return;
  if (o.k === 'use') { setFlag('o' + i); award(p, o.xpn || 'JOB DONE', 200); feed(who(p), ` · ${o.l}`); if (o.say) cast({ t: 'toast', s: o.say }); }
  if (o.k === 'boom' && !game.op.fuse.some((f) => f.i === i)) { game.op.fuse.push({ i, t: 4, by: p.id }); const so = game.op.props[i]?.userData.solid, x = so ? clamp(p.pos.x, so.x0, so.x1) : o.x, z = so ? clamp(p.pos.z, so.z0, so.z1) : o.z, a = Math.atan2(p.pos.x - x, p.pos.z - z); cast({ t: 'planted', p: [r2(x + Math.sin(a) * 0.1), so ? 0.72 : 0.2, r2(z + Math.cos(a) * 0.1)], y: r2(a), s: 4 }); cast({ t: 'toast', s: 'Charge set. Get clear!' }); say(p, 'FIRE IN THE HOLE!'); }
  if (o.k === 'free') { const n = pows.find((q) => q.obj === i); if (n) { n.state = 'follow'; n.leader = p.id; } setFlag('o' + i); award(p, o.look === 'officer' ? 'GOT THEM' : 'FREED', 200); feed(who(p), ` · ${o.l}`); }
}
function opStep(dt) {
  if (hunt || war || wave) return;
  const O = game.op, hum = humans().filter((p) => !p.out && !p.down && !p.in);
  for (const f of O.fuse) if ((f.t -= dt) <= 0 && !f.done) { f.done = true; const o = O.obj[f.i]; hostBoom(V(o.x, 1, o.z), f.by, 'dynamite'); if (!opDone(f.i)) { setFlag('o' + f.i); award(players.get(f.by), 'DEMOLISHED', 200); } }
  O.fuse = O.fuse.filter((f) => !f.done);
  let holding = false;
  O.obj.forEach((o, i) => { if (o.k !== 'hold' || opDone(i) || !opOpen(o)) return; const here = hum.filter((p) => Math.hypot(p.pos.x - o.x, p.pos.z - o.z) < o.r).length; if (!here && !(O.hold[i] > 0)) return; holding = true; if (here) O.hold[i] = (O.hold[i] || 0) + dt; const s = Math.floor(O.hold[i]); if (s !== (game.fl['p' + i] || 0)) setFlag('p' + i, s); if (s >= o.secs) { setFlag('o' + i); for (const p of hum) award(p, 'HELD THE LINE', 250); } });
  // company: while there is shooting, or while you dig in
  const W = arena.M.waveAt; if (!hst && W.length && (game.alert > 1 || holding) && (O.waveT -= dt) <= 0 && O.waves < (holding ? 8 : 4)) { O.waveT = holding ? 14 : 26; O.waves++; const up = guards.filter(active).length, at = W[O.waves % W.length]; for (let k = 0; k < Math.min(2 + (game.diff > 1 ? 1 : 0), 30 - up); k++) { const g = addGuard({ k: 'raid', x: at[0] + (k - 1) * 1.1, z: at[1] + (k % 2), type: k === 2 || O.waves > 3 ? 'vet' : 'grunt' }); const t = nearestPlayer(g.pos); g.state = 'search'; g.lastSeen.copy(t?.pos || g.pos); g.plan = { k: 'post', x: g.pos.x, z: g.pos.z, yaw: 0, sweep: 1, acts: ['watch', 'peek'] }; } feed(['Reinforcements', RED], ' are on the way in'); }
  if (O.def.quiet) { if (game.alert > 1) O.loud += dt; else O.loud = Math.max(0, O.loud - dt * 0.5); if (O.loud > 12) failWith('THE ALARM IS UP'); }
  if (!flag('need') && !game.mod?.only && modDone() && O.obj.every((o, i) => o.opt || opDone(i) || (o.not !== undefined && opDone(o.not)))) setFlag('need');
}
function opFlag(m) {   // every screen: a job was done
  if (!game.op) return; if (m.k === 'need' && !m.v) { if (wave) game.op.vOut.visible = false; return; } if (m.k === 'need') { if (wave) game.op.vOut.visible = true; sfx('sync'); if (!hunt && !war && !wave && m.v) setTimeout(() => pymSay('need'), 900); if (game.op.exit.veh === 'heli') { game.op.vOut.visible = true; game.op.landT = 0; sfx('plane'); } }
  const n = /^o(\d+)$/.exec(m.k); if (!n) return; const i = +n[1], o = game.op.obj[i], prop = game.op.props[i]; if (!o) return; setTimeout(() => !flag('need') && pymSay('obj', 0.55), 1200);
  if (o.k === 'boom' && prop) { prop.visible = false; prop.userData.solid.dead = true; buildNav(); } else if (o.k === 'use') { sfx('unlock'); if (o.prop === 'art' && prop) { prop.visible = false; prop.userData.solid.dead = true; } } mapV++;
}
function opBlast(p) { if (!game.op) return; game.op.obj.forEach((o, i) => { if (o.k === 'boom' && !opDone(i) && opOpen(o) && Math.hypot(o.x - p.x, o.z - p.z) < 4) setFlag('o' + i); }); }
function opFind(at, fast) {   // what F does where you stand
  if (hunt || war) return null; if (wave) return waveFind(at); const O = game.op; for (let i = 0; i < O.obj.length; i++) { const o = O.obj[i]; if (opDone(i) || !opOpen(o) || ['ko', 'hold', 'haul', 'deliver'].includes(o.k)) continue; if (!at(o, o.k === 'free' ? 2.6 : 3, 0.2)) continue; const caged = o.k === 'free' && o.look !== 'officer'; if (o.job === 'pick') return { a: 'op', i, T: 0, lock: true, s: `Press F to pick the lock: ${o.l.toLowerCase()}` }; if (caged && !(game.key || game.plan.tool === 'keys')) return { a: 'op', i, T: 0, lock: true, s: `Press F to pick the lock: ${o.l.toLowerCase()}` }; return { a: 'op', i, T: caged ? 0.8 : o.T * fast, s: caged ? `Hold F to unlock (you have the keys): ${o.l.toLowerCase()}` : `Hold F: ${o.l.toLowerCase()}`, pose: o.k === 'boom' ? 'plant' : 'work' }; }
  if (isHeist()) return heistExit();
  if (flag('need') && Math.hypot(O.exit.x - me.pos.x, O.exit.z - me.pos.z) < 6) { const rest = pows.some((n) => n.state !== 'aboard'), others = humans().filter((p) => !p.out).length > 1; if (rest || others) return { a: 'exit', i: 0, T: 2, s: rest ? 'Hold F to leave without everyone' : 'Hold F to leave without the others' }; }
  return null;
}

// ---- vehicles and arrivals
const opSeat = (v, i, veh) => V(v.position.x + ((i % 3) - 1) * 0.66, v.position.y + VEH_SEAT[veh], v.position.z - 1.1 + ((i / 3) | 0) * 0.82);
function opVehicles(dt) {
  const O = game.op, T = game.T; for (const v of [O.vIn, O.vOut]) if (v?.visible) for (const [m, a] of v.userData.rot || []) m.rotation[a] += dt * 26;
  if (O.vIn) rideInStep(dt);
  if (O.landT !== undefined && game.phase !== 'leave') { O.landT += dt; const k = clamp(O.landT / 6); O.vOut.position.set(O.exit.x, lerp(46, 0, smooth(k)), O.exit.z + (1 - k) ** 2 * 40); if (k < 1 && k > 0.6 && Math.random() < dt * 24) puff(V(O.exit.x + rand(-6, 6), 0.3, O.exit.z + rand(-6, 6)), rand(0.6, 1.3), '#e8d0a0', 0.8, V(0, 0.8, 0)); }
}
function opLeaveMove(dt) {
  const O = game.op, veh = O.exit.veh, t = isHost() ? game.leaveT : (game.leaveT += dt), k = Math.max(0, t - 0.8), v = O.vOut; v.visible = true;
  if (veh === 'heli') { v.position.set(O.exit.x, k * k * 1.3, O.exit.z - Math.max(0, k - 1.6) ** 2 * 3); v.rotation.x = -clamp((k - 1.4) * 0.08, 0, 0.18); if (k < 2 && Math.random() < 0.8) puff(V(O.exit.x + rand(-6, 6), 0.3, O.exit.z + rand(-6, 6)), rand(0.6, 1.3), '#e8d0a0', 0.8, V(0, 0.8, 0)); }
  else if (veh === 'plane') { v.position.set(O.exit.x, Math.max(0, k - 2.4) ** 2 * 2.4, O.exit.z - k * k * 2.2); v.rotation.x = clamp((k - 2.2) * 0.12, 0, 0.22); }
  else { v.position.set(O.exit.x + (O.exit.vx || 0), veh === 'boat' ? -0.1 + Math.sin(t * 3) * 0.06 : Math.abs(Math.sin(t * 13)) * 0.06, O.exit.z + (O.exit.dir || -1) * k * k * 1.4); v.rotation.y = (O.exit.dir || -1) > 0 ? Math.PI : 0; }
}
function opLeaveCam() { const O = game.op, v = O.vOut; camera.position.set(O.exit.x + 8, 10.5, O.exit.z + 11); camera.lookAt(v.position.x, v.position.y + 1.6, v.position.z); return 58; }

// ---- maps for the corner of the screen and the briefing
let opPic = null, opPicKey = '';
function opImage() {
  const key = world + mapV; if (opPic && opPicKey === key) return opPic; opPicKey = key; const [hw, hd] = arena.half, op = arena.op;
  return (opPic = mapImage(solids, { x0: -hw, x1: hw, z0: -hd, z1: hd }, (c, list) => opPaint(c, arena, list)));
}
function opPlanMap(c, w, h) {
  const m = opImage(), k = Math.min(w / m.w, h / m.h), ox = (w - m.w * k) / 2, oy = (h - m.h * k) / 2, at = (x, z) => [ox + (x - m.x) * k, oy + (z - m.z) * k];
  c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = '#26205a'; c.fillRect(0, 0, w, h); c.imageSmoothingEnabled = false; c.drawImage(m.c, ox, oy, m.w * k, m.h * k);
  for (const [q, col, s] of [[at(game.op.ins.x, game.op.ins.z), '#18c3f2', 'IN'], [at(game.op.exit.x, game.op.exit.z), '#7be03a', 'OUT']]) { c.fillStyle = '#1a1440'; c.beginPath(); c.arc(q[0], q[1], 12, 0, TAU); c.fill(); c.fillStyle = col; c.beginPath(); c.arc(q[0], q[1], 9.5, 0, TAU); c.fill(); c.fillStyle = '#1a1440'; c.font = '900 8px Nunito, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(s, q[0], q[1]); }
  return at;
}
function opShots() {
  if (wave) { const op = game.op.def, h = op.half[0], X = op.out.x, Z = op.out.z; return [{ T: 6, at: [[0, 1, 0], [0, 1, 0]], from: () => [h * 0.7, 20, h * 0.95], to: () => [-h * 0.45, 15, h * 0.8], h: `${op.n}, ${op.year}`, s: () => op.brief, tag: [] }, { T: 6, at: [[0, 1, 0], [0, 1, 0]], from: () => [-h * 0.6, 12, -h * 0.6], to: () => [h * 0.1, 9, -h * 0.75], h: wave.zed ? 'Board the windows' : 'Dig in', s: () => `Points for every knockout. Spend them on ${wave.zed ? 'doors, ammo and a surprise gun' : 'ammo, armor and a surprise gun'}.`, tag: wave.shop.slice(0, 3).map((q) => [SHOP[q.k][0], q.x, 2, q.z]) }, { T: 5, at: [[X, 1, Z], [X, 1, Z]], from: () => [X + 9, 7, Z - 14], to: () => [X - 6, 5, Z - 12], h: 'The way out', s: () => 'A truck comes every fifth wave. Take it, or stay for more money.', tag: [['TRUCK', X, 4, Z]] }]; }
  const O = game.op, op = O.def; if (war) return [{ T: 5.5, at: [[0, 1, 20], [0, 1, -10]], from: () => [-34, 30, 62], to: () => [-16, 17, 40], h: `${op.n}, ${op.year}`, s: () => op.brief, tag: war.flags.map((f) => [WFL[f.i], f.x, 7, f.z]) }, { T: 5.5, at: [[0, 2, op.half[1] - 14], [0, 2, op.half[1] - 20]], from: () => [9, 5, op.half[1] - 2], to: () => [5, 3.5, op.half[1] - 4], h: 'How it works', s: () => 'You are with the blue army. Stand near a flag to take it. Every soldier lost costs a ticket, and holding more flags drains theirs. First army out of tickets loses. Green crates refill ammo.', tag: [] }]; if (hunt) { const B = hunt, y = B.y + (B.k === 'walker' ? 5.6 : B.k === 'hornet' ? 0 : 2.6); return [{ T: 5, at: [[0, 1.5, 0], [0, 1.5, 0]], from: () => [-26, 24, 34], to: () => [-15, 15, 24], h: `${op.n}, ${op.year}`, s: () => op.brief, tag: [] }, { T: 6.5, at: [[B.x, y, B.z], [B.x, y, B.z]], from: () => [B.x + 9, B.y + 2.2, B.z + 12], to: () => [B.x - 7, B.y + 5.5, B.z + 9], h: 'How to beat it', s: () => `${op.tip.join('. ')}. Green crates refill your ammo.`, tag: [] }]; } const first = O.obj[0], look = (x, z, back, up) => ({ at: [[x, 1.5, z], [x, 1.5, z]], from: () => [x - back, up, z + back], to: () => [x - back * 0.55, up * 0.7, z + back * 0.62] });
  return [{ T: 5.5, ...look(0, 0, op.half[0] * 0.8, 34), h: `${op.n}, ${op.year}`, s: () => op.brief, tag: [] },
    { T: 4.6, ...look(first.x, first.z, 11, 11), h: 'The job', s: () => O.obj.filter((o) => !o.opt).map((o) => o.l).slice(0, 4).join('. ') + '.', tag: O.obj.slice(0, 4).map((o) => [o.tag, o.x, 3, o.z]) },
    { T: 4.6, ...look(O.exit.x, O.exit.z, 11, 9), h: 'The way out', s: () => `${O.exit.d} You go in with: ${ERA_KIT[op.era][2].toLowerCase()}.`, tag: [['WAY OUT', O.exit.x, 4, O.exit.z]] }];
}
