// ===== Collision and rays =====
// solids sorted into 4 m squares, so every step and bullet only checks what is close
const GC = 4, GX = -124, GZ = -120, GW = 64, GH = 62; let buckets = [], bucketN = -1, nearMark = 0; const nearOut = [[], [], [], []]; let nearI = 0;
function bucketSolids() { buckets = Array.from({ length: GW * GH }, () => []); for (const s of solids) { s._m = 0; for (let z = clamp(Math.floor((s.z0 - GZ) / GC), 0, GH - 1); z <= clamp(Math.floor((s.z1 - GZ) / GC), 0, GH - 1); z++) for (let x = clamp(Math.floor((s.x0 - GX) / GC), 0, GW - 1); x <= clamp(Math.floor((s.x1 - GX) / GC), 0, GW - 1); x++) buckets[z * GW + x].push(s); } bucketN = solids.length; }
function solidsNear(x, z, r) {
  if (bucketN !== solids.length) bucketSolids(); const x0 = clamp(Math.floor((x - r - GX) / GC), 0, GW - 1), x1 = clamp(Math.floor((x + r - GX) / GC), 0, GW - 1), z0 = clamp(Math.floor((z - r - GZ) / GC), 0, GH - 1), z1 = clamp(Math.floor((z + r - GZ) / GC), 0, GH - 1);
  if (x0 === x1 && z0 === z1) return buckets[z0 * GW + x0]; const out = nearOut[nearI = (nearI + 1) & 3]; out.length = 0; nearMark++; for (let b = z0; b <= z1; b++) for (let a = x0; a <= x1; a++) for (const s of buckets[b * GW + a]) if (s._m !== nearMark) { s._m = nearMark; out.push(s); } return out;
}
// walk the squares a ray crosses, nearest first; f returns true to stop
function raySolids(o, d, max, f) {
  if (bucketN !== solids.length) bucketSolids(); nearMark++; const mk = nearMark; let x = Math.floor((o.x - GX) / GC), z = Math.floor((o.z - GZ) / GC), t = 0; const sx = d.x > 0 ? 1 : -1, sz = d.z > 0 ? 1 : -1, ix = Math.abs(d.x) < 1e-9 ? 1e12 : GC / Math.abs(d.x), iz = Math.abs(d.z) < 1e-9 ? 1e12 : GC / Math.abs(d.z); let tx = ix > 1e11 ? 1e12 : ((d.x > 0 ? (x + 1) * GC + GX - o.x : o.x - x * GC - GX) / GC) * ix, tz = iz > 1e11 ? 1e12 : ((d.z > 0 ? (z + 1) * GC + GZ - o.z : o.z - z * GC - GZ) / GC) * iz;
  for (let n = 0; n < 120; n++) { if (x >= 0 && x < GW && z >= 0 && z < GH) for (const s of buckets[z * GW + x]) if (s._m !== mk) { s._m = mk; if (f(s)) return; } if (tx < tz) { t = tx; tx += ix; x += sx; } else { t = tz; tz += iz; z += sz; } if (t > max || ((x < 0 || x >= GW || z < 0 || z >= GH) && n > 60)) return; if (f.best !== undefined && t > f.best) return; }
}
const hitsBox = (s, x, y, z, r, h) => !s.ghost && x + r > s.x0 && x - r < s.x1 && z + r > s.z0 && z - r < s.z1 && y + h > s.y0 && y < s.y1;
function moveBody(p, v, dt, r = 0.32, h = 1.55, step = 0.45) {
  let ground = false;
  const near = solidsNear(p.x, p.z, r + 0.7 + Math.max(Math.abs(v.x), Math.abs(v.z)) * dt); p.x += v.x * dt;
  for (const s of near) if (!s.dead && hitsBox(s, p.x, p.y + 0.02, p.z, r, h)) { if (s.y1 - p.y <= step) p.y = s.y1; else { p.x = p.x < (s.x0 + s.x1) / 2 ? s.x0 - r - 0.001 : s.x1 + r + 0.001; v.x = 0; } }
  p.z += v.z * dt;
  for (const s of near) if (!s.dead && hitsBox(s, p.x, p.y + 0.02, p.z, r, h)) { if (s.y1 - p.y <= step) p.y = s.y1; else { p.z = p.z < (s.z0 + s.z1) / 2 ? s.z0 - r - 0.001 : s.z1 + r + 0.001; v.z = 0; } }
  p.y += v.y * dt;
  for (const s of near) if (!s.dead && hitsBox(s, p.x, p.y, p.z, r, h)) { if (v.y <= 0 && p.y > s.y0) { p.y = s.y1; ground = true; v.y = 0; } else { p.y = s.y0 - h - 0.001; v.y = Math.min(0, v.y); } }
  if (p.y <= 0) { p.y = 0; ground = true; if (v.y < 0) v.y = 0; }
  p.x = clamp(p.x, BOUNDS.x0, BOUNDS.x1); p.z = clamp(p.z, BOUNDS.z0, BOUNDS.z1);
  return ground;
}
function unstick(p, r = 0.32, h = 1.5) {
  for (let k = 0; k < 8; k++) {
    const s = solidsNear(p.x, p.z, r + 0.1).find((q) => !q.dead && hitsBox(q, p.x, p.y + 0.02, p.z, r, h)); if (!s) return;
    const o = [[s.x1 + r - p.x, 'x', 1], [p.x - s.x0 + r, 'x', -1], [s.z1 + r - p.z, 'z', 1], [p.z - s.z0 + r, 'z', -1], [(s.y1 - p.y) * 0.8, 'y', 1]].sort((a, b) => a[0] - b[0])[0];
    p[o[1]] += o[2] * (o[1] === 'y' ? s.y1 - p.y + 0.01 : o[0] + 0.01);
  }
}
function rayBox(o, d, s, max) {
  let t0 = 0, t1 = max;
  for (const a of ['x', 'y', 'z']) {
    const lo = s[a + '0'], hi = s[a + '1'];
    if (Math.abs(d[a]) < 1e-9) { if (o[a] < lo || o[a] > hi) return Infinity; continue; }
    let a0 = (lo - o[a]) / d[a], a1 = (hi - o[a]) / d[a]; if (a0 > a1) [a0, a1] = [a1, a0];
    if (a0 > t0) t0 = a0; if (a1 < t1) t1 = a1; if (t0 > t1) return Infinity;
  }
  return t0;
}
const _rf = (s) => { if (!s.dead && s[_rf.key]) { const t = rayBox(_rf.o, _rf.d, s, _rf.best); if (t < _rf.best) _rf.best = t; } return false; };
function rayWorld(o, d, max, key = 'shot') {
  let best = max;
  if (d.y < 0) best = Math.min(best, -o.y / d.y);
  _rf.best = best; _rf.o = o; _rf.d = d; _rf.key = key; raySolids(o, d, max, _rf); return _rf.best;
}
const _ld = V(), smokes = [];   // smoke clouds block sight: {p, r}
const inSmoke = (p) => smokes.some((s) => s.r > 0.6 && s.p.distanceTo(p) < s.r);
const _sf = (s) => { if (!s.dead && s.see && rayBox(_sf.a, _ld, s, _sf.L) < _sf.L - 0.05) return (_sf.hit = true); return false; };
function canSee(a, b) { _ld.subVectors(b, a); const L = _ld.length(); if (L < 0.01) return true; _ld.divideScalar(L); for (const s of smokes) { if (s.r < 0.6) continue; const k = clamp((s.p.x - a.x) * _ld.x + (s.p.y - a.y) * _ld.y + (s.p.z - a.z) * _ld.z, 0, L), x = a.x + _ld.x * k - s.p.x, y = a.y + _ld.y * k - s.p.y, z = a.z + _ld.z * k - s.p.z; if (x * x + y * y + z * z < s.r * s.r * 0.8) return false; } _sf.hit = false; _sf.a = a; _sf.L = L; raySolids(a, _ld, L, _sf); return !_sf.hit; }

// ===== Path finding on a 1 m grid =====
const NX = -113, NZ = -109, NW = 232, NH = 222, blocked = new Uint8Array(NW * NH);
const cell = (x, z) => clamp(Math.round(z) - NZ, 0, NH - 1) * NW + clamp(Math.round(x) - NX, 0, NW - 1);
const cx = (c) => (c % NW) + NX, cz = (c) => ((c / NW) | 0) + NZ;
let navVersion = 0;
function buildNav() {
  blocked.fill(0); navVersion++; bucketSolids();
  for (let i = 0; i < NW; i++) blocked[i] = blocked[(NH - 1) * NW + i] = 1;
  for (let i = 0; i < NH; i++) blocked[i * NW] = blocked[i * NW + NW - 1] = 1;
  for (const s of solids) if (!s.dead && s.nav && s.y0 < 1.3 && s.y1 > 0.5)
    for (let z = Math.ceil(s.z0 - 0.36); z <= s.z1 + 0.36; z++) for (let x = Math.ceil(s.x0 - 0.36); x <= s.x1 + 0.36; x++) blocked[cell(x, z)] = 1;
  buildCover();
}
const bfsQ = new Int32Array(NW * NH);
function freeCell(c) { if (!blocked[c]) return c; for (let r = 1; r < 5; r++) for (let dz = -r; dz <= r; dz++) for (let dx = -r; dx <= r; dx++) { const n = c + dz * NW + dx; if (n >= 0 && n < blocked.length && !blocked[n]) return n; } return c; }
// nearest walkable cell to a point, measured from the point itself so nobody gets sent through a wall they are leaning on
function nearCell(x, z, f) { const c = cell(x, z); if (!blocked[c] && (!f || f[c] < 65535)) return c; let b = c, bd = 1e9; for (let dz = -4; dz <= 4; dz++) for (let dx = -4; dx <= 4; dx++) { const n = c + dz * NW + dx; if (n < 0 || n >= blocked.length || blocked[n] || (f && f[n] === 65535)) continue; const d = Math.hypot(cx(n) - x, cz(n) - z); if (d < bd) { bd = d; b = n; } } return b; }
function flow(x, z, out = new Uint16Array(NW * NH)) {
  out.fill(65535); let h = 0, t = 0; const s = nearCell(x, z); out[s] = 0; bfsQ[t++] = s;
  while (h < t) { const c = bfsQ[h++], d = out[c] + 1; for (const n of [c + 1, c - 1, c + NW, c - NW]) if (!blocked[n] && out[n] > d) { out[n] = d; bfsQ[t++] = n; } }
  return out;
}
function downhill(f, c) {
  let best = c, bd = f[c];
  for (const [n, a, b] of [[c + 1], [c - 1], [c + NW], [c - NW], [c + NW + 1, c + 1, c + NW], [c + NW - 1, c - 1, c + NW], [c - NW + 1, c + 1, c - NW], [c - NW - 1, c - 1, c - NW]]) {
    if (blocked[n] || (a !== undefined && (blocked[a] || blocked[b]))) continue;
    if (f[n] < bd) { bd = f[n]; best = n; }
  }
  return best;
}
function clearLine(x0, z0, x1, z1) { const L = Math.hypot(x1 - x0, z1 - z0), n = Math.ceil(L / 0.4); for (let i = 1; i <= n; i++) if (blocked[cell(lerp(x0, x1, i / n), lerp(z0, z1, i / n))]) return false; return true; }
// next point to walk to when following a flow field
function steer(f, p) {
  let c = nearCell(p.x, p.z, f), good = c; if (f[c] === 65535) return null;
  for (let i = 0; i < 9; i++) { const n = downhill(f, c); if (n === c) break; c = n; if (i === 0 || clearLine(p.x, p.z, cx(c), cz(c))) good = c; else break; }
  return { x: cx(good), z: cz(good) };
}
// spots to crouch behind, worked out from the map itself
const coverPts = [];
function buildCover() {
  coverPts.length = 0; const seen = new Set();
  for (const s of solids) {
    if (s.dead || !s.nav || !s.shot || s.ghost || s.y1 < 0.85 || s.y0 > 0.1 || s.x1 < -78 || s.x0 > 104 || s.z1 < -84 || s.z0 > 100 || s.noCover) continue;
    const o = 0.62, nx = Math.max(1, Math.round((s.x1 - s.x0) / 1.4)), nz = Math.max(1, Math.round((s.z1 - s.z0) / 1.4)), add = (x, z) => { const k = Math.round(x * 1.2) + ',' + Math.round(z * 1.2); if (seen.has(k) || blocked[cell(x, z)]) return; seen.add(k); coverPts.push({ x, z, tall: s.y1 > 1.5 }); };
    for (let i = 0; i < nx; i++) { const x = s.x0 + ((i + 0.5) / nx) * (s.x1 - s.x0); add(x, s.z0 - o); add(x, s.z1 + o); } for (let i = 0; i < nz; i++) { const z = s.z0 + ((i + 0.5) / nz) * (s.z1 - s.z0); add(s.x0 - o, z); add(s.x1 + o, z); }
  }
}
const _cv = V(), _cw = V(), _cd = V();
const shotClear = (a, b) => { _cd.subVectors(b, a); const L = _cd.length(); _cd.divideScalar(L || 1); return rayWorld(a, _cd, L) > L - 0.15; };
// best nearby cover from a threat: hidden when crouched, able to shoot when standing
function findCover(from, threat, taken, { near = 13, min = 6, max = 30, push = 0 } = {}) {
  let best = null, bs = 1e9; const T = _cw.set(threat.x, (threat.y || 0) + 1.1, threat.z).clone();
  const c = coverPts.filter((p) => { const d = Math.hypot(p.x - from.x, p.z - from.z), t = Math.hypot(p.x - threat.x, p.z - threat.z); p._s = d + Math.abs(t - lerp(17, 9, push)) * 0.5 + Math.random() * 2.5; return d < near && t > min && t < max && !taken.some((q) => q && Math.hypot(q.x - p.x, q.z - p.z) < 1.5); }).sort((a, b) => a._s - b._s);
  for (const p of c.slice(0, 14)) { if (p._s > bs) break; if (shotClear(_cv.set(p.x, 0.55, p.z).clone(), T)) continue; const open = shotClear(_cv.set(p.x, 1.25, p.z).clone(), T); const s = p._s + (open ? 0 : 5); if (s < bs) { bs = s; best = p; } }
  return best;
}
