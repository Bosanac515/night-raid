await loadStep(0.74, 'Planting palm trees');
// ===== The camp =====
const CAMP = { x0: -32, x1: 32, z0: -26, z1: 26 };
const BOUNDS = { x0: -110, x1: 116, z0: -106, z1: 110 }, STEEL2 = '#aab4c6';
const solids = [];   // axis-aligned boxes: see = blocks sight, shot = blocks bullets
function solid(x0, y0, z0, x1, y1, z1, o = {}) { const s = { x0, y0, z0, x1, y1, z1, see: true, shot: true, nav: true, dead: false, ...o }; solids.push(s); return s; }
const HUTS = [{ x: -20, z: -15 }, { x: -20, z: -2 }, { x: -20, z: 11 }, { x: 74, z: -29 }];
const TOWERS = [{ x: -27, z: -21, lx: 1 }, { x: 27, z: 21, lx: -1 }, { x: 21, z: -75, lx: -1 }, { x: 47, z: -25.4, lx: 1 }];
const BARRACKS = { x0: 10, x1: 26, z0: -21, z1: -11, door: 18 };
const SIRENS = [{ x: 7.4, z: -9 }, { x: 9.6, z: 23.2 }];
const GEN = { x: 29.2, z: -21 };
const FIRE = V(21, 0, -5);
const BOXES = [{ k: 'out', x: -8, z: -23 }, { k: 'out', x: 29.9, z: 10 }, { k: 'box', x: -9.4, z: 9 }, { k: 'box', x: 5.4, z: -16.5 }, { k: 'box', x: 21.5, z: 14.6 }, { k: 'box', x: -29, z: -7 }, { k: 'box', x: 38, z: 5 }, { k: 'out', x: -17.6, z: -76 }, { k: 'box', x: 17, z: -52.4 }, { k: 'box', x: 58.4, z: -36 }, { k: 'box', x: 82.6, z: -38 }, { k: 'out', x: -64.6, z: 26 }, { k: 'box', x: -61, z: 37 }, { k: 'box', x: 60.8, z: 73 }, { k: 'box', x: -8, z: 62 }];
const AMMO = [{ x: 13, z: -19.4 }, { x: 53.4, z: -0.6 }, { x: -14.4, z: 88.4 }, { x: 8.4, z: 59.4 }, { x: -68, z: 37.4 }, { x: 69.4, z: -52.6 }, { x: 8.6, z: -63.4 }, { x: 75, z: 74.8 }];
const TRUCK = V(59, 0, 4);
const GRASS = [
  { x0: -26, x1: -4.5, z0: 31, z1: 58 }, { x0: 4.5, x1: 26, z0: 33, z1: 58 }, { x0: 36, x1: 46, z0: -12, z1: 0 }, { x0: 36, x1: 50, z0: 9, z1: 24 },
  { x0: -31, x1: -27, z0: -13, z1: 22 }, { x0: -11, x1: -5, z0: 14, z1: 24 }, { x0: 4, x1: 9, z0: -24, z1: -14 }, { x0: 14, x1: 22, z0: 11, z1: 18 }, { x0: -50, x1: -36, z0: -20, z1: 20 }, { x0: -10, x1: -4, z0: -44, z1: -31 }, { x0: 5, x1: 16, z0: -44, z1: -31 },
  { x0: -34, x1: -8, z0: 64, z1: 80 }, { x0: 8, x1: 30, z0: 66, z1: 78 }, { x0: -38, x1: -25, z0: -82, z1: -46 }, { x0: 29, x1: 40, z0: -84, z1: -46 }, { x0: 89, x1: 100, z0: -52, z1: -18 }, { x0: 40, x1: 53, z0: -17, z1: -5 }, { x0: 64, x1: 82, z0: -17, z1: -6 }, { x0: -60, x1: -52, z0: -30, z1: 22 }, { x0: -58, x1: -40, z0: 40, z1: 54 }, { x0: 40, x1: 60, z0: 62, z1: 73 }, { x0: 72, x1: 84, z0: 92, z1: 104 }, { x0: 98, x1: 108, z0: 60, z1: 76 }, { x0: -76, x1: -67, z0: -60, z1: -44 },
];
const inGrass = (x, z) => GRASS.some((g) => x > g.x0 && x < g.x1 && z > g.z0 && z < g.z1) || inRiver(x, z);

const fences = [], doors = [], lamps = [], searchlights = [], sirens = [], boxes = [];
const skyBox = new THREE.Group(); scene.add(skyBox);
const grassIM = [], sceneChunks = [], lampPool = [];
let truck, barracksRubble, moon, skyU, campLight, genMesh, grassU = { value: 0 }, bendU = { value: [V(), V(), V(), V()] };
const WOOD = '#b8713a', WOOD2 = '#d68f4a', THATCH = '#f0bd45', DARK = '#4a2f3a';

const _pre = new Set(scene.children);
(function buildWorld() {
  const rng = seeded(1945);
  // ground: dirt road and worn yard, in flat painted facets
  const N = LOW ? 60 : 120, g = new THREE.PlaneGeometry(264, 264, N, N).toNonIndexed(); g.rotateX(-Math.PI / 2);
  const p = g.attributes.position, col = [], tx = [], cA = new THREE.Color('#4fc23c'), cB = new THREE.Color('#e0a552'), cC = new THREE.Color('#2fa84a'), c = new THREE.Color();
  for (let i = 0; i < p.count; i += 3) {
    const x = (p.getX(i) + p.getX(i + 1) + p.getX(i + 2)) / 3, z = (p.getZ(i) + p.getZ(i + 1) + p.getZ(i + 2)) / 3;
    const road = Math.min(Math.abs(x + Math.sin(z * 0.12) * 1.2) / 3.4 + (z < -56 ? 9 : 0), Math.hypot(x - 2, (z - 2) * 1.2) / 16, roadAt(x, z), z > 26 ? Math.abs(z - 34 - Math.sin(x * 0.1) * 1.5) / 3 + (x < 0 || x > 60 ? 9 : 0) : 9, Math.hypot(x - 57, z - 4) / 9, Math.abs(x - 57 - Math.sin(z * 0.2)) / 3 + (z < 4 || z > 35 ? 9 : 0), Math.hypot(x - 21, z + 5) / 6);
    const k = clamp(1.4 - road); c.copy(cA).lerp(cC, rng() > 0.5 ? 0.9 : 0.1).lerp(cB, k > 0.45 ? 0.95 : k > 0.15 ? 0.5 : 0).multiplyScalar(0.92 + rng() * 0.16);
    for (let j = 0; j < 3; j++) { col.push(c.r, c.g, c.b); tx.push(k > 0.3 ? TX.dirt : TX.leaf); }
  }
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setAttribute('tx', new THREE.Float32BufferAttribute(tx, 1)); g.computeVertexNormals();
  const ground = new THREE.Mesh(g, MAT.world); ground.receiveShadow = true; scene.add(ground); { const f = new THREE.Mesh(new THREE.PlaneGeometry(900, 900), new THREE.MeshLambertMaterial({ color: '#37b246' })); f.rotation.x = -Math.PI / 2; f.position.y = -0.4; scene.add(f); }

  const B = new Build(3);
  const planks = (b, x0, z0, x1, z1, H, color) => {
    const lx = x1 - x0, lz = z1 - z0, ax = lx > lz, L = ax ? lx : lz, n = Math.max(2, Math.round(L / 0.8)), w = L / n; b.t(TX.wood);
    for (let i = 0; i < n; i++) { const o = (ax ? x0 : z0) + (i + 0.5) * w, h = H - rng() * 0.16, t = (ax ? lz : lx) * (0.85 + rng() * 0.3); b.box(ax ? o : (x0 + x1) / 2, h / 2, ax ? (z0 + z1) / 2 : o, ax ? w * 0.98 : t, h, ax ? t : w * 0.98, color, { jit: 0.14 }); }
  };
  const roof = (b, x, z, w, d, y, layers = 3) => {   // stepped thatch you can land on
    b.t(TX.thatch); for (let i = 0; i < layers; i++) { const k = 1 - i * 0.28, h = 0.52; b.wedge(x, y + h * (i + 0.5), z, w * k + 0.2, d * k + 0.2, w * (k - 0.07), d * (k - 0.07), h, THATCH, { jit: 0.12 }); solid(x - (w * k) / 2, y + h * i, z - (d * k) / 2, x + (w * k) / 2, y + h * (i + 1), z + (d * k) / 2, { nav: false }); }
  };
  const sign = (b, x, y, z, w, h, ry = 0) => { b.t(TX.flat).box(x, y, z, w, h, 0.07, '#e8d6a4', { ry }); };

  for (const [i, h] of HUTS.entries()) {
    const x0 = h.x - 5, x1 = h.x + 5, z0 = h.z - 3, z1 = h.z + 3, H = 2.7, wall = (a, b, c2, d) => { solid(a, 0, b, c2, H, d); planks(B, a, b, c2, d, H, WOOD); };
    wall(x0 - 0.15, z0 - 0.15, x0 + 0.15, z1 + 0.15); wall(x0, z0 - 0.15, x1, z0 + 0.15); wall(x0, z1 - 0.15, x1, z1 + 0.15); wall(x1 - 0.15, z0, x1 + 0.15, h.z - 1.1); wall(x1 - 0.15, h.z + 1.1, x1 + 0.15, z1);
    solid(x1 - 0.15, 2.3, h.z - 1.1, x1 + 0.15, H, h.z + 1.1, { nav: false }); B.t(TX.wood).box(x1, 2.5, h.z, 0.4, 0.4, 2.5, DARK); roof(B, h.x, h.z, 11.8, 8, H);
    for (const [a, b] of [[x0, z0], [x1, z0], [x0, z1], [x1, z1]]) B.t(TX.bark).cyl(a, 1.4, b, 0.17, 0.2, 2.9, '#5f4329', { seg: 6 });
    const D = new Build(20 + i); planks(D, -0.09, -1.1, 0.09, 1.1, 2.3, WOOD2); D.t(TX.metal).box(0.13, 1.15, 0, 0.09, 0.18, 2.3, '#4b5058').box(0.2, 1.1, 0.6, 0.16, 0.4, 0.34, '#e0a52a'); const m = D.mesh(); m.position.set(x1, 0, h.z); scene.add(m);
    doors.push({ mesh: m, home: m.position.clone(), solid: solid(x1 - 0.12, 0, h.z - 1.1, x1 + 0.12, 2.3, h.z + 1.1), open: false, x: x1, z: h.z, v: null }); sign(B, x1 + 0.24, 1.9, h.z + 1.9, 0.9, 0.55, Math.PI / 2);
    B.t(TX.flat); for (let k = 0; k <= i; k++) B.box(x1 + 0.3, 1.9, h.z + 1.65 + k * 0.22, 0.03, 0.34, 0.1, '#b3321f');
    B.t(TX.crate).box(h.x - 3.6, 0.35, h.z + 1.8, 1.6, 0.7, 1, '#8f6c43').t(TX.burlap).box(h.x - 3.4, 0.2, h.z - 1.9, 2, 0.35, 1.1, '#a58c5a');
  }
  { // barracks
    const b = BARRACKS, H = 3, C = '#3f9fb0', w = (x0, z0, x1, z1) => { solid(x0, 0, z0, x1, H, z1); planks(B, x0, z0, x1, z1, H, C); };
    w(b.x0 - 0.15, b.z0, b.x0 + 0.15, b.z1); w(b.x1 - 0.15, b.z0, b.x1 + 0.15, b.z1); w(b.x0, b.z0 - 0.15, b.x1, b.z0 + 0.15); w(b.x0, b.z1 - 0.15, b.door - 1.2, b.z1 + 0.15); w(b.door + 1.2, b.z1 - 0.15, b.x1, b.z1 + 0.15);
    solid(b.door - 1.2, 2.3, b.z1 - 0.15, b.door + 1.2, H, b.z1 + 0.15, { nav: false }); B.t(TX.wood).box(b.door, 2.65, b.z1, 2.6, 0.7, 0.34, C); roof(B, (b.x0 + b.x1) / 2, (b.z0 + b.z1) / 2, 17.8, 11.8, H); sign(B, b.door, 2.75, b.z1 + 0.24, 2, 0.42);
    const Gw = new Build(5); for (const x of [12.5, 14.7, 21.5, 23.7]) { Gw.box(x, 1.8, b.z1 + 0.17, 1.1, 0.8, 0.04, '#ffcf6b', { jit: 0 }); B.t(TX.flat).box(x, 1.8, b.z1 + 0.2, 0.09, 0.9, 0.06, DARK).box(x, 1.8, b.z1 + 0.2, 1.2, 0.09, 0.06, DARK).box(x, 1.33, b.z1 + 0.25, 1.4, 0.1, 0.2, DARK); } campLight = Gw.mesh(MAT.glow, false); scene.add(campLight);
    for (let i = 0; i < 4; i++) { B.t(TX.wood).box(11.6 + i * 3.6 + (i > 1 ? 1.4 : 0), 0.35, -19.6, 1, 0.3, 2.2, WOOD2).t(TX.cloth).box(11.6 + i * 3.6 + (i > 1 ? 1.4 : 0), 0.58, -19.4, 0.95, 0.2, 1.7, '#9aa08a'); }
    const R = new Build(9); for (let i = 0; i < 26; i++) R.t(TX.wood).box(b.door + rng() * 3.2 - 1.6, 0.1 + rng() * 1.6, b.z1 + rng() * 1.5 - 0.6, 0.3 + rng() * 1.2, 0.18, 0.32, rng() > 0.5 ? C : WOOD2, { ry: rng() * 3, rz: rng() * 2 - 1 }); barracksRubble = R.mesh(); barracksRubble.visible = false; scene.add(barracksRubble); barracksRubble.userData.solid = solid(b.door - 1.3, 0, b.z1 - 0.5, b.door + 1.3, 1.8, b.z1 + 0.8, { dead: true });
  }
  for (const [i, t] of TOWERS.entries()) {
    const Y = 6; B.t(TX.bark); for (const [a, b] of [[-1.8, -1.8], [1.8, -1.8], [-1.8, 1.8], [1.8, 1.8]]) { B.cyl(t.x + a, 4.2, t.z + b, 0.16, 0.2, 8.4, '#6a4a2e', { seg: 6 }); solid(t.x + a - 0.16, 0, t.z + b - 0.16, t.x + a + 0.16, 8.4, t.z + b + 0.16, { see: false }); }
    for (const y of [2, 4]) for (const s of [-1, 1]) B.box(t.x, y, t.z + 1.8 * s, 4.6, 0.14, 0.14, WOOD, { rz: 0.45 * s }).box(t.x + 1.8 * s, y, t.z, 0.14, 0.14, 4.6, WOOD, { rx: 0.45 * s });
    B.t(TX.wood).box(t.x, Y - 0.12, t.z, 4.3, 0.24, 4.3, WOOD2); solid(t.x - 2.1, Y - 0.24, t.z - 2.1, t.x + 2.1, Y, t.z + 2.1, { nav: false });
    const rail = (x, z, w, d) => { B.t(TX.wood).box(x, Y + 0.45, z, w, 0.9, d, WOOD); solid(x - w / 2, Y, z - d / 2, x + w / 2, Y + 0.9, z + d / 2, { nav: false, see: false, shot: false }); };
    rail(t.x, t.z - 2, 4, 0.12); rail(t.x, t.z + 2, 4, 0.12); rail(t.x - t.lx * 2, t.z, 0.12, 4); rail(t.x + t.lx * 2, t.z - 1.35, 0.12, 1.3); rail(t.x + t.lx * 2, t.z + 1.35, 0.12, 1.3); roof(B, t.x, t.z, 5.2, 5.2, 8.4, 2);
    const lx = t.x + t.lx * 2.25; B.t(TX.wood).box(lx, 3.1, t.z - 0.4, 0.12, 6.4, 0.12, '#c89a5c').box(lx, 3.1, t.z + 0.4, 0.12, 6.4, 0.12, '#c89a5c'); for (let y = 0.4; y < 6.2; y += 0.45) B.box(lx, y, t.z, 0.1, 0.1, 0.8, '#c89a5c'); t.ladder = { x: lx + t.lx * 0.35, z: t.z };
    const head = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.22, 0.5, 8).rotateX(Math.PI / 2), new THREE.MeshLambertMaterial({ color: '#59606a' })); head.position.set(t.x + t.lx * 2.45, 7, t.z); scene.add(head);
    const real = i < 2, spot = !real ? { position: V(t.x, 7.2, t.z), target: new THREE.Object3D(), color: new THREE.Color(), intensity: 0 } : new THREE.SpotLight('#ffe9a8', 110, 80, 0.11, 0.25, 1); if (real) { spot.position.set(t.x + t.lx * 2.45, 7, t.z); scene.add(spot, spot.target); } else { const d = new THREE.Mesh(new THREE.CircleGeometry(3, 18), new THREE.MeshBasicMaterial({ color: '#ffe9a8', transparent: true, opacity: 0.28, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); d.rotation.x = -Math.PI / 2; d.position.y = 0.09; scene.add(d); fakeSpots[i] = d; }
    const cone = new THREE.ConeGeometry(1, 1, 10, 1, true); cone.translate(0, -0.5, 0); cone.rotateX(-Math.PI / 2); const a = cone.attributes.position, cc = []; for (let k = 0; k < a.count; k++) { const f = 1 - Math.abs(a.getZ(k)); cc.push(f, f * 0.9, f * 0.62); } cone.setAttribute('color', new THREE.Float32BufferAttribute(cc, 3));
    const beam = new THREE.Mesh(cone, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.17, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false })); beam.position.copy(spot.position); scene.add(beam); const gl = glow('#ffe9a8', 2.6, 1); gl.position.copy(spot.position); scene.add(gl); searchlights.push({ spot, beam, gl, head, aim: V(t.x + t.lx * 9, 0, t.z + 6), path: [[-8, 22, 2, 22, 1.13, 0.9], [14, 30, 31, 13, 1, 1.7], [4, 18, -60, 13, 1.1, 0.8], [62, 18, -32, 12, 0.9, 1.3]][i] });
  }
  const fgeo = {}, flist = { t: [], f: [] };   // fence, in breakable 4 m pieces, drawn all together
  const seg = (x, z, ax) => { const i = fences.length, k = ax ? 't' : 'f', n = flist[k].push([x, z]) - 1; fences.push({ x, z, ax, k, n, alive: true, mesh: { set visible(v) { const im = fgeo[k]; if (!im) return; im.setMatrixAt(n, v ? new THREE.Matrix4().makeTranslation(x, 0, z) : new THREE.Matrix4().makeScale(0, 0, 0)); im.instanceMatrix.needsUpdate = true; } }, solid: solid(x - (ax ? 2 : 0.1), 0, z - (ax ? 0.1 : 2), x + (ax ? 2 : 0.1), 2.2, z + (ax ? 0.1 : 2), { see: false, shot: false, noClimb: true }) }); void i; };
  const segMesh = () => { for (const k of ['t', 'f']) { const ax = k === 't', F = new Build(40), ry = ax ? 0 : Math.PI / 2; F.t(TX.bark); for (const o of [-2, 0]) F.cyl(ax ? o : 0, 1.2, ax ? 0 : o, 0.1, 0.13, 2.5, '#6a4a2e', { seg: 5, rz: 0.03 }); F.t(TX.flat); for (const y of [0.5, 1.05, 1.6]) F.box(0, y, 0, 4, 0.05, 0.05, '#9aa0a8', { ry }); for (let q = 0; q < 7; q++) F.box(ax ? -1.8 + q * 0.6 : 0, 0.5 + (q % 3) * 0.55, ax ? 0 : -1.8 + q * 0.6, 0.11, 0.11, 0.11, '#9aa0a8', { rx: 0.8, ry: 0.8 }); F.t(TX.wood).box(0, 2, 0, 4, 0.12, 0.1, WOOD2, { ry }); const im = new THREE.InstancedMesh(F.geo(), MAT.world, flist[k].length); flist[k].forEach(([x, z], i) => im.setMatrixAt(i, new THREE.Matrix4().makeTranslation(x, 0, z))); im.castShadow = im.receiveShadow = true; im.frustumCulled = false; scene.add(im); fgeo[k] = im; } };
  for (let x = -30; x < 32; x += 4) { if (Math.abs(x) > 3) seg(x, CAMP.z0, true); if (Math.abs(x) > 3) seg(x, CAMP.z1, true); } for (let z = -24; z < 26; z += 4) { seg(CAMP.x0, z, false); seg(CAMP.x1, z, false); }
  for (const x of [-4, 4]) { B.t(TX.bark).cyl(x, 2.2, 26, 0.24, 0.3, 4.4, '#6a4a2e', { seg: 6 }); solid(x - 0.2, 0, 25.8, x + 0.2, 4.2, 26.2); } B.t(TX.wood).box(0, 4.1, 26, 9.4, 0.4, 0.4, WOOD2); sign(B, 0, 3.5, 26.1, 5, 0.8);
  // skull and arrow painted on the gate sign, because someone was bored
  B.t(TX.flat).box(-1.6, 3.55, 26.16, 0.42, 0.36, 0.03, INK).box(-1.6, 3.32, 26.16, 0.26, 0.14, 0.03, INK).box(-1.7, 3.57, 26.18, 0.1, 0.12, 0.03, '#e8d6a4').box(-1.5, 3.57, 26.18, 0.1, 0.12, 0.03, '#e8d6a4').box(0.5, 3.5, 26.16, 2.2, 0.12, 0.03, '#b3321f').box(1.5, 3.6, 26.16, 0.5, 0.12, 0.03, '#b3321f', { rz: -0.7 }).box(1.5, 3.4, 26.16, 0.5, 0.12, 0.03, '#b3321f', { rz: 0.7 });

  const crate = (x, z, s = 1.2, y = 0, C = '#e59a45') => { B.t(TX.flat); const m = mat4(x, y + s / 2, z); const q = new THREE.BoxGeometry(s, s, s); crates.add(q, C, m.multiply(new THREE.Matrix4()), { t: TX.crate, jit: 0.08 }); solid(x - s / 2, y, z - s / 2, x + s / 2, y + s, z + s / 2); }, crates = new Build(6);
  crate(-6, 4); crate(-6, 5.3, 1); crate(-6.1, 4.1, 0.9, 1.2); crate(6, 14); crate(9.8, 13.6, 1.5); crate(26, -2, 1.4); crate(26, -3.5); crate(-11, -20, 1.4); crate(3, -7); crate(12, 2, 1.3); crate(13.4, 2.4, 1); crate(43, 4.6); crate(20, 25, 1.2); crate(-9, 29.9, 1.2); crate(9, 30, 1.3); crate(-2, 11, 1.1); crate(14, -24.4, 1.2);
  const barrel = (x, z, C = '#2fa3d8') => { B.t(TX.metal).cyl(x, 0.55, z, 0.42, 0.42, 1.1, C, { seg: 9 }).cyl(x, 0.78, z, 0.45, 0.45, 0.09, '#fff3cf', { seg: 9 }).cyl(x, 0.3, z, 0.45, 0.45, 0.09, '#fff3cf', { seg: 9 }); solid(x - 0.38, 0, z - 0.38, x + 0.38, 1.1, z + 0.38); };
  barrel(-7.4, 3.6); barrel(12, -9.8, '#b3452c'); barrel(27.5, -10); barrel(5, 24.6); barrel(-13.6, 7.2); barrel(8, -2, '#b3452c'); barrel(30.9, -18.8, '#b3452c'); barrel(28, -23.8, '#b3452c');
  const bags = (x, z, n, along) => { const w = along ? n * 0.8 : 0.6, d = along ? 0.6 : n * 0.8; B.t(TX.burlap); for (let y = 0; y < 3; y++) for (let i = 0; i < n - (y % 2 ? 1 : 0); i++) { const o = (i - (n - 1 - (y % 2)) / 2) * 0.8; B.wedge(x + (along ? o : 0), 0.16 + y * 0.29, z + (along ? 0 : o), along ? 0.84 : 0.62, along ? 0.62 : 0.84, along ? 0.7 : 0.46, along ? 0.46 : 0.7, 0.3, '#f0cf86', { jit: 0.1 }); } solid(x - w / 2, 0, z - d / 2, x + w / 2, 0.95, z + d / 2, { see: false }); };
  bags(5.5, 21, 4, true); bags(-1, -2, 5, true); bags(16, -7.6, 4, true); bags(-12, 1, 4, false); bags(22, 6, 4, false); bags(52, 8.5, 4, false); bags(-3, 17, 4, false);
  B.t(TX.bark).cyl(2, 4, 3, 0.07, 0.11, 8, '#c9cdd2', { seg: 6 }); solid(1.9, 0, 2.9, 2.1, 8, 3.1, { see: false });
  // laundry line: someone's long johns
  for (const x of [-7.6, -0.4]) B.t(TX.bark).cyl(x, 1.15, -11, 0.07, 0.09, 2.3, '#6a4a2e', { seg: 5 }); B.t(TX.flat).box(-4, 2.15, -11, 7.2, 0.03, 0.03, '#d8cfb4');
  for (const [x, C, w, h, t] of [[-6.4, '#f1e2b8', 1.1, 1.3, TX.cloth], [-4.9, '#e58c8c', 0.9, 0.7, TX.dots], [-3.5, '#c9d6cf', 1.3, 1.4, TX.stripe], [-1.8, '#d9b36a', 1, 1, TX.cloth]]) { B.t(t).box(x, 2.12 - h / 2, -11, w, h, 0.05, C, { rz: 0.03 }); solid(x - w / 2, 2.1 - h, -11.04, x + w / 2, 2.1, -10.96, { shot: false, nav: false, soft: true }); }

  for (const x of [-4, 4]) { B.t(TX.bark).cyl(x, 2, -26, 0.22, 0.28, 4, '#6a4a2e', { seg: 6 }); solid(x - 0.2, 0, -26.2, x + 0.2, 4, -25.8); } B.t(TX.wood).box(0, 3.8, -26, 9, 0.36, 0.36, WOOD2);
  // palms, banana plants and bushes
  const leaf = (b, x, y, z, a, len, w, droop, C) => { const s = [[0, 0], [0.55, -droop * 0.25], [1, -droop]]; for (let i = 0; i < 2; i++) { const [t0, d0] = s[i], [t1, d1] = s[i + 1], l = Math.hypot((t1 - t0) * len, d1 - d0), pitch = Math.atan2(d1 - d0, (t1 - t0) * len), mx = (t0 + t1) / 2 * len, my = (d0 + d1) / 2; b.add(new THREE.BoxGeometry(l * 1.05, 0.05, w * (i ? 0.62 : 1)), C, new THREE.Matrix4().makeTranslation(x, y, z).multiply(new THREE.Matrix4().makeRotationY(a)).multiply(mat4(mx, my, 0, { rz: pitch })), { t: TX.stripe, jit: 0.12 }); } };
  const palm = (x, z, s) => { let px = x, pz = z; const a = rng() * TAU, bend = 0.12 + rng() * 0.2, n = 5, h = 1.15 * s; B.t(TX.bark); for (let i = 0; i < n; i++) { const k = bend * i * 0.5; B.cyl(px, h * (i + 0.5), pz, 0.15 * s * (1.25 - i * 0.12), 0.21 * s * (1.25 - i * 0.12), h * 1.06, '#d08a4a', { seg: 6 }); px += Math.cos(a) * k; pz += Math.sin(a) * k; } const y = h * n; B.t(TX.bark); for (let i = 0; i < 3; i++) B.ball(px + Math.cos(i * 2.1) * 0.25, y - 0.15, pz + Math.sin(i * 2.1) * 0.25, 0.17 * s, '#5b3a22', { det: 0 }); const m = 8, C = rng() > 0.5 ? '#22b35a' : '#4fd04a', o = rng() * 3; for (let i = 0; i < m; i++) leaf(B, px, y, pz, o + (i / m) * TAU, (2.3 + rng() * 0.7) * s, 0.75 * s, (1 + rng() * 0.9) * s, C); solid(x - 0.2 * s, 0, z - 0.2 * s, x + 0.2 * s, 4 * s, z + 0.2 * s); };
  const banana = (x, z, s) => { const o = rng() * 3; B.t(TX.bark).cyl(x, 0.5 * s, z, 0.13 * s, 0.17 * s, 1 * s, '#7d9a4a', { seg: 6 }); for (let i = 0; i < 6; i++) leaf(B, x, 1 * s, z, o + i * 1.05, 1.7 * s, 0.62 * s, (0.2 + rng() * 0.8) * s, i % 2 ? '#8be04a' : '#3cc25a'); };
  const skip = (x, z) => keepOut(x, z) || (x > -37 && x < 37 && z > -31 && z < 31) || (Math.abs(x) < 5 && z > 20) || Math.hypot(x - 59, z - 4) < 14 || (x > 28 && x < 118 && Math.abs(z - 4) < 4.5) || (z > 29 && z < 39 && x > -2 && x < 64) || (Math.abs(x - 57) < 5 && z > -24 && z < 40);
  for (let i = 0; i < 1150; i++) { const x = rng() * 262 - 130, z = rng() * 258 - 128, far = x < BOUNDS.x0 || x > BOUNDS.x1 || z < BOUNDS.z0 || z > BOUNDS.z1, r = rng(); if (skip(x, z) || (far ? r < 0.35 : r < 0.72)) continue; if (r > 0.9) banana(x, z, 1 + rng() * 0.6); else palm(x, z, 0.85 + rng() * 0.5); }
  for (let i = 0; i < 190; i++) { const x = rng() * 214 - 104, z = rng() * 208 - 102; if (keepOut(x, z) || (x > -14 && x < 34 && z > -26 && z < 26) || Math.abs(x) < 4 || Math.hypot(x - 59, z - 4) < 8) continue; if (rng() > 0.5) B.t(TX.stone).ball(x, 0.1, z, 0.3 + rng() * 0.5, '#8fa3e0', { sy: 0.6, ry: rng() * 3, det: 0 }); else banana(x, z, 0.5 + rng() * 0.4); }
  const lamp = (x, z, h = 3.6) => { const L2 = new Build(2); L2.t(TX.bark).cyl(0, h / 2, 0, 0.07, 0.1, h, '#5a3f28', { seg: 5 }).box(0.3, h, 0, 0.8, 0.09, 0.09, '#5a3f28').t(TX.metal).cyl(0.6, h - 0.1, 0, 0.08, 0.26, 0.16, '#33383d', { seg: 6 }); const m = L2.mesh(); m.position.set(x, 0, z); scene.add(m); const g1 = glow('#ffab40', 2.4, 0.9); g1.position.set(x + 0.6, h - 0.3, z); scene.add(g1); lamps.push({ x: x + 0.6, y: h - 0.3, z, g1 }); };
  lamp(6.4, 25.2); lamp(14.5, -9.6); lamp(-13.2, -11); lamp(-13.2, 6); lamp(24, 4);
  buildBase({ B, planks, roof, seg, crate, barrel, bags, lamp, sign, rng }); segMesh();
  { const cm = crates.mesh(retro(new THREE.MeshLambertMaterial({ vertexColors: true }), { dens: 0.82 })); scene.add(cm); }
  { // cut the scenery into 44 m squares so whatever is behind you costs nothing
    const all = B.geo(), P2 = all.attributes, cells = new Map(); for (let i = 0; i < P2.position.count; i += 3) { const x = (P2.position.getX(i) + P2.position.getX(i + 1) + P2.position.getX(i + 2)) / 3, z = (P2.position.getZ(i) + P2.position.getZ(i + 1) + P2.position.getZ(i + 2)) / 3, k = Math.floor(x / 44) + ',' + Math.floor(z / 44); if (!cells.has(k)) cells.set(k, []); cells.get(k).push(i); }
    for (const list of cells.values()) { const g2 = new THREE.BufferGeometry(); for (const n of Object.keys(P2)) { const a = P2[n], s = a.itemSize, out = new Float32Array(list.length * 3 * s); list.forEach((i, j) => out.set(a.array.subarray(i * s, (i + 3) * s), j * 3 * s)); g2.setAttribute(n, new THREE.BufferAttribute(out, s)); } g2.computeBoundingSphere(); const m = new THREE.Mesh(g2, MAT.world); m.castShadow = m.receiveShadow = true; m.userData.far = 1; scene.add(m); sceneChunks.push(m); } }

  // things to use
  for (const s of SIRENS) { const S = new Build(4); S.t(TX.bark).cyl(0, 1.5, 0, 0.1, 0.13, 3, '#6a4a2e', { seg: 6 }).t(TX.metal).box(0, 1.25, 0.16, 0.5, 0.6, 0.2, '#b3321f').cyl(0, 3.05, 0.2, 0.3, 0.12, 0.5, '#d9402b', { seg: 8, rx: 1.4 }).cyl(0, 3.05, -0.1, 0.12, 0.12, 0.3, '#59606a', { rx: 1.4 }).box(0.33, 1.25, 0.2, 0.16, 0.06, 0.06, '#e0a52a').box(0.4, 1.36, 0.2, 0.06, 0.28, 0.06, '#e0a52a'); const m = S.mesh(MAT.prop); m.position.set(s.x, 0, s.z); scene.add(m); solid(s.x - 0.15, 0, s.z - 0.15, s.x + 0.15, 3, s.z + 0.25, { see: false }); const l = glow('#ff5a3c', 1.1, 0); l.position.set(s.x, 3.5, s.z); scene.add(l); sirens.push({ ...s, mesh: m, l, cut: false }); }
  { const S = new Build(4); S.t(TX.metal).box(0, 0.6, 0, 1.7, 0.9, 1, '#6f8a3e').box(0, 1.15, 0, 1.4, 0.25, 0.8, '#4d5f2f').cyl(0.6, 1.5, 0.2, 0.09, 0.09, 0.7, '#33383d').box(-0.87, 0.75, 0, 0.06, 0.5, 0.6, '#e0a52a').box(0, 0.12, 0, 1.9, 0.16, 1.2, DARK); genMesh = S.mesh(MAT.prop); genMesh.position.set(GEN.x, 0, GEN.z); scene.add(genMesh); solid(GEN.x - 0.9, 0, GEN.z - 0.55, GEN.x + 0.9, 1.2, GEN.z + 0.55); }
  for (const b of BOXES) {
    const S = new Build(4), L = new Build(5); if (b.k === 'out') { planks(S, -0.65, -0.65, 0.65, -0.55, 2.2, WOOD); planks(S, -0.65, -0.65, -0.55, 0.65, 2.2, WOOD); planks(S, 0.55, -0.65, 0.65, 0.65, 2.2, WOOD); S.t(TX.thatch).wedge(0, 2.35, 0, 1.7, 1.7, 1.2, 1.2, 0.35, THATCH); planks(L, 0, -0.04, 1.1, 0.06, 2, WOOD2); L.t(TX.flat).ball(0.55, 1.55, 0.05, 0.13, INK, { sz: 0.3, det: 0 }); }
    else { S.t(TX.crate).box(0, 0.45, 0, 1.7, 0.9, 1.05, '#ff8a3c'); L.t(TX.wood).box(0, 0.06, 0.52, 1.78, 0.13, 1.12, '#d9602a').t(TX.metal).box(0, 0, 1.08, 0.24, 0.24, 0.08, '#e0a52a'); }
    const m = S.mesh(MAT.prop), l = L.mesh(MAT.prop); m.position.set(b.x, 0, b.z); l.position.set(b.k === 'out' ? -0.55 : 0, b.k === 'out' ? 0 : 0.92, b.k === 'out' ? 0.62 : -0.52); m.add(l); scene.add(m); const w = b.k === 'out' ? 0.66 : 0.86, d = b.k === 'out' ? 0.68 : 0.54; solid(b.x - w, 0, b.z - d, b.x + w, b.k === 'out' ? 2.4 : 1, b.z + d); boxes.push({ ...b, mesh: m, lid: l, open: 0, body: null });
  }
  for (const a of AMMO) { const S = new Build(4); S.t(TX.crate).box(0, 0.35, 0, 1.2, 0.7, 0.75, '#6f8a3e').t(TX.flat).box(0, 0.35, 0.39, 0.5, 0.12, 0.02, PAPER).box(0, 0.35, 0.39, 0.12, 0.4, 0.02, PAPER); const m = S.mesh(MAT.prop); m.position.set(a.x, 0, a.z); scene.add(m); solid(a.x - 0.6, 0, a.z - 0.38, a.x + 0.6, 0.7, a.z + 0.38, { see: false }); const gg = glow('#a8d84a', 1.4, 0.5); gg.position.set(a.x, 1, a.z); scene.add(gg); }
  { const S = new Build(4); S.t(TX.bark); for (let i = 0; i < 4; i++) S.cyl(Math.cos(i * 1.57) * 0.25, 0.14, Math.sin(i * 1.57) * 0.25, 0.08, 0.09, 0.9, '#5b3a22', { rz: 1.2, ry: i * 1.57, seg: 5 }); S.t(TX.stone); for (let i = 0; i < 8; i++) S.ball(Math.cos(i * 0.785) * 0.7, 0.08, Math.sin(i * 0.785) * 0.7, 0.18, '#8b8f9c', { det: 0 }); for (const [x, z] of [[-1.7, 0.2], [1.3, -1.2]]) S.t(TX.bark).cyl(x, 0.2, z, 0.22, 0.22, 1.3, '#6a4a2e', { rz: Math.PI / 2, ry: 0.8, seg: 7 }); const m = S.mesh(); m.position.copy(FIRE); scene.add(m); }

  for (let i = 0; i < (LOW ? 2 : 4); i++) { const pl = new THREE.PointLight('#ffab40', 30, 17, 1.3); pl.position.set(0, 3, 0); scene.add(pl); lampPool.push(pl); }

  { // tall grass, swaying and bending away from players
    const tuft = new Build(11), blade = new THREE.BufferGeometry(), q = [[0.07, 0, 0], [-0.035, 0, 0.06], [-0.035, 0, -0.06]], v = []; for (let i = 0; i < 3; i++) v.push(...q[(i + 1) % 3].map((n, j) => (j === 1 ? -0.5 : n)), ...q[i].map((n, j) => (j === 1 ? -0.5 : n)), 0, 0.5, 0); blade.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); blade.computeVertexNormals();
    for (let i = 0; i < 5; i++) { const a = i * 1.3, r = 0.13; tuft.add(blade, i % 2 ? '#3fbf45' : '#8fe03f', mat4(Math.cos(a) * r, 0.5, Math.sin(a) * r, { rx: Math.sin(a) * 0.3, rz: -Math.cos(a) * 0.3 }), { jit: 0.15 }); }
    const m = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }); m.onBeforeCompile = (s) => { s.uniforms.uT = grassU; s.uniforms.uB = bendU; s.vertexShader = 'uniform float uT; uniform vec3 uB[4];\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nfloat gw = position.y * position.y; vec4 gp = instanceMatrix * vec4(0.,0.,0.,1.); vec3 mv = vec3(sin(uT * 1.7 + gp.x * .5 + gp.z * .3) * .16, 0., cos(uT * 1.3 + gp.z * .6) * .1); for (int i = 0; i < 4; i++) { vec2 dd = gp.xz - uB[i].xz; float l = length(dd); if (l < 1.3 && uB[i].y < 2.) { mv.xz += normalize(dd + .001) * (1.3 - l) * .9; mv.y -= (1.3 - l) * .45; } } transformed += (mv * mat3(instanceMatrix)) * gw / 1.6;'); };
    const list = [], dens = LOW ? 1.4 : 4.6; for (const [gi, z] of GRASS.entries()) for (let i = 0; i < (z.x1 - z.x0) * (z.z1 - z.z0) * dens * (gi > 11 ? 0.62 : 0.9); i++) list.push([z.x0 + rng() * (z.x1 - z.x0), z.z0 + rng() * (z.z1 - z.z0), 0.85 + rng() * 0.5]); for (let i = 0; i < (LOW ? 200 : 2600); i++) { const x = rng() * 220 - 106, z = rng() * 212 - 104; if (inRiver(x, z) || (Math.abs(z - 84) < 7 && x > 34) || roadAt(x, z) < 1 || x > -14 && x < 30 && z > -26 && z < 30) continue; list.push([x, z, 0.25 + rng() * 0.3]); }
    for (let i = list.length - 1; i > 0; i--) { const j = (rng() * (i + 1)) | 0; [list[i], list[j]] = [list[j], list[i]]; } const M = new THREE.Matrix4(), tg = tuft.geo(), patches = new Map(); for (const q of list) { const k = Math.floor(q[0] / 16) + ',' + Math.floor(q[1] / 16); if (!patches.has(k)) patches.set(k, []); patches.get(k).push(q); } for (const l of patches.values()) { const im = new THREE.InstancedMesh(tg, m, l.length); l.forEach(([x, z, s], i) => im.setMatrixAt(i, M.compose(V(x, 0, z), _q.setFromEuler(_e.set(0, rng() * 6, 0)), V(1.5, s, 1.5)))); im.receiveShadow = true; im.computeBoundingSphere(); im.boundingSphere.radius += 1.5; im.userData.full = l.length; grassIM.push(im); scene.add(im); }
  }

  // painted pixel sky: colour bands, blocky clouds, a big cratered moon
  skyU = { red: { value: 0 }, t: { value: 0 }, moon: { value: V(0.42, 0.42, -0.8).normalize() } };
  skyBox.add(new THREE.Mesh(new THREE.SphereGeometry(380, 24, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: skyU, vertexShader: 'varying vec3 d; void main(){ d = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
    fragmentShader: `varying vec3 d; uniform float red, t; uniform vec3 moon; float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.55); } float ns(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(h(i), h(i+vec2(1,0)), f.x), mix(h(i+vec2(0,1)), h(i+vec2(1,1)), f.x), f.y); }
    void main(){ vec3 n = normalize(d); vec2 g = vec2(atan(n.z, n.x), asin(clamp(n.y, -1., 1.))); vec2 q = floor(g * 95.) / 95.; float y = clamp(q.y / 1.5, 0., 1.);
      vec3 c = mix(vec3(.42, .1, .36), vec3(.085, .055, .36), smoothstep(0., .22, y)); c = mix(c, vec3(.012, .022, .17), smoothstep(.16, .7, y)); c += vec3(.4, .07, .02) * red * pow(1. - y, 7.);
      float s = h(q * 95. + 3.); if (s > .9935 && y > .05) c += vec3(.75, .8, .7) * (.5 + .5 * sin(t * 2. + s * 900.)) * smoothstep(.03, .2, y);
      vec3 m = moon; float md = acos(clamp(dot(normalize(vec3(cos(q.y) * cos(q.x), sin(q.y), cos(q.y) * sin(q.x))), m), -1., 1.)); c += vec3(.12, .13, .3) * smoothstep(.5, .06, md); if (md < .115) { vec2 r = (q - vec2(atan(m.z, m.x), asin(m.y))) * 1.; c = vec3(1.25, 1.12, .8); if (length(r - vec2(.03, .02)) < .024 || length(r + vec2(.045, .02)) < .017 || length(r - vec2(-.01, -.055)) < .02 || length(r - vec2(-.035, .05)) < .011) c *= .72; }
      float cl = ns(q * vec2(5., 15.) + vec2(t * .012, 0.)) * .65 + ns(q * vec2(13., 34.) + vec2(t * .02, 0.)) * .35; float k = smoothstep(.02, .12, y) * (1. - smoothstep(.3, .62, y)); k *= smoothstep(.1, .2, md); if (cl * k > .5) c = mix(c, vec3(.2, .11, .46), .85); if (cl * k > .585) c = mix(c, vec3(.4, .24, .66), .85);
      gl_FragColor = vec4(c, 1.); }` })));
  const mt = new Build(77); for (let i = 0; i < 40; i++) { const a = (i / 40) * TAU, r = 215 + rng() * 80; mt.add(new THREE.ConeGeometry(30 + rng() * 36, 30 + rng() * 52, 5), i % 3 ? '#322c94' : '#4a359e', mat4(Math.cos(a) * r, 6, Math.sin(a) * r, { ry: rng() * 3 }), { jit: 0.1 }); } { const far = new THREE.Mesh(mt.geo(), new THREE.MeshBasicMaterial({ vertexColors: true, fog: false })); far.userData.keep = 1; scene.add(far); }

  { const hm = new THREE.HemisphereLight('#93a4ff', '#8a6a4a', 1.75); hm.userData.keep = 1; scene.add(hm); } moon = new THREE.DirectionalLight('#dfe4ff', 2.3); moon.castShadow = true; moon.shadow.mapSize.set(1536, 1536); const sc = moon.shadow.camera; sc.left = sc.bottom = -34; sc.right = sc.top = 34; sc.near = 10; sc.far = 160; moon.shadow.bias = -0.001; moon.shadow.normalBias = 0.05; moon.userData.keep = moon.target.userData.keep = 1; scene.add(moon, moon.target);

  truck = new THREE.Group(); const T = new Build(8), OL = '#6fc23a', OD = '#3f8f3a'; T.t(TX.metal);
  T.box(-1.2, 1.05, 0, 4.2, 0.24, 2.3, OD).t(TX.wood).box(-1.2, 1.5, 1.1, 4.2, 0.7, 0.12, OL).box(-1.2, 1.5, -1.1, 4.2, 0.7, 0.12, OL).box(0.95, 1.6, 0, 0.12, 1, 2.3, OL).t(TX.metal);
  T.box(1.8, 1.5, 0, 1.5, 1.3, 2.1, OL).wedge(1.7, 2.32, 0, 1.4, 2, 1.1, 1.8, 0.55, OL).t(TX.flat).box(2.4, 2.28, 0, 0.06, 0.42, 1.5, '#a9d8de').t(TX.metal).wedge(3, 1.25, 0, 1.2, 1.75, 1.1, 1.4, 0.8, OL).t(TX.stripe).box(3.62, 1.2, 0, 0.1, 0.6, 1.2, DARK).t(TX.metal).box(3.75, 0.8, 0, 0.18, 0.24, 2.3, OD);
  for (const x of [-2.4, -1.2, 2.7]) for (const z of [-1, 1]) T.t(TX.leather).cyl(x, 0.5, z, 0.54, 0.54, 0.38, '#2a2624', { seg: 9, rx: Math.PI / 2 }).t(TX.metal).cyl(x, 0.5, z * 1.2, 0.22, 0.22, 0.05, '#9aa08a', { seg: 7, rx: Math.PI / 2 });
  T.t(TX.flat); { const sh = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = i * TAU / 10 + Math.PI / 2, r = i % 2 ? 0.16 : 0.4; sh[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } for (const s of [1, -1]) T.add(new THREE.ShapeGeometry(sh), PAPER, mat4(1.8, 1.5, 1.065 * s, { ry: s > 0 ? 0 : Math.PI }), { jit: 0 }); }
  truck.add(T.mesh()); const TG = new Build(1); for (const z of [-0.65, 0.65]) TG.ball(3.68, 1.3, z, 0.15, '#fff2c0', { jit: 0 }); truck.add(TG.mesh(MAT.glow, false)); for (const z of [-0.65, 0.65]) { const gg = glow('#ffeab0', 1.8, 0.8); gg.position.set(3.85, 1.3, z); truck.add(gg); }
  const tl = new THREE.PointLight('#ffd08a', 24, 16, 1.4); tl.position.set(-4, 3, 2); if (!LOW) truck.add(tl); truck.position.copy(TRUCK); scene.add(truck); truck.userData.solid = solid(TRUCK.x - 3.3, 0, TRUCK.z - 1.15, TRUCK.x + 3.7, 2.1, TRUCK.z + 1.15);
})();
// lamps, windows and searchlights go dark when the generator is off
function setPower(on) { for (const l of lamps) l.g1.visible = on; for (const p of lampPool) p.intensity = on ? 30 : 0; campLight.visible = on; for (const s of searchlights) { s.beam.visible = s.gl.visible = on; } }
// how far a beam gets before a wall, roof or trunk is in the way (three rays, so the cone does not poke round corners)
const _bd = V(), _ba = V();
function beamReach(from, to) {
  let best = 1;
  for (const off of [0, -1, 1]) { _ba.set(to.x - from.x, 0, to.z - from.z).normalize(); _bd.set(to.x - _ba.z * off, to.y, to.z + _ba.x * off).sub(from); const L = _bd.length(); _bd.divideScalar(L || 1); const hit = rayWorld(from, _bd, L, 'see'); if (hit < L - 0.4) best = Math.min(best, hit / L); }
  return best;
}

// four real lights follow you round and sit in whichever lamps are closest
let lampT = 0; function lampStep(dt, at) { if ((lampT -= dt) > 0) return; lampT = 0.35; const l = lamps.map((q) => [(q.x - at.x) ** 2 + (q.z - at.z) ** 2, q]).sort((a, b) => a[0] - b[0]); lampPool.forEach((p, i) => p.position.set(l[i][1].x, l[i][1].y, l[i][1].z)); const R = qual > 1 ? 105 : 150; for (const m of sceneChunks) { const s = m.geometry.boundingSphere; m.visible = Math.hypot(s.center.x - at.x, s.center.z - at.z) - s.radius < R || at.y > 25; } }
