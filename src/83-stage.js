// ===== The walk-up: the menu squad march down a road that rolls away under them =====
const STAGE = V(300, 0, 0), STAGE_LEN = 120, STAGE_WALK = 1.4;   // metres a second, matched to the walking stride
let stage = null;
function buildStage() {
  const g = new THREE.Group(), rows = new THREE.Group(), base = new Build(81), q = seeded(1945), rr = (a, b) => a + q() * (b - a);
  base.t(TX.dirt).box(0, -0.2, -40, 9, 0.4, 150, '#e8b060'); base.t(TX.leaf); for (const s of [-1, 1]) base.box(s * 24.5, -0.23, -40, 40, 0.4, 150, '#4cc24a');
  g.add(base.mesh(MAT.world));
  const tiles = [];   // two identical strips of roadside, leapfrogging so the road never ends
  const seedAt = q();
  for (let n = 0; n < 2; n++) {
    const b = new Build(82), r = seeded(1000 + ((seedAt * 100) | 0)), rn = (a, z) => a + r() * (z - a), half = STAGE_LEN / 2;
    b.t(TX.stone); for (let i = 0; i < 150; i++) b.box(rn(-4.2, 4.2), 0.02, rn(-half, half), rn(0.08, 0.3), 0.04, rn(0.08, 0.3), pick(['#c89048', '#f0cc80', '#a8743a']), { ry: rn(0, 3) });
    for (let z = -half; z < half; z += 4) for (const s of [-1, 1]) { b.t(TX.bark).box(s * 5, 0.55, z, 0.18, 1.1, 0.18, '#7a5030'); b.t(TX.wood).box(s * 5, 0.85, z + 2, 0.1, 0.12, 4, '#c89a5c'); }
    b.t(TX.leaf); for (let i = 0; i < 90; i++) { const s = r() < 0.5 ? -1 : 1; b.wedge(s * rn(5.6, 13), 0.18, rn(-half, half), 0.6, 0.6, 0.05, 0.05, 0.4, pick(['#7be03a', '#3fae3a', '#b8e04a'])); }
    for (let i = 0; i < 46; i++) { const s = i % 2 ? -1 : 1, x = s * rn(8.5, 24), z = -half + (i / 46) * STAGE_LEN + rn(-1.5, 1.5), h = rn(3, 5.5); b.t(TX.bark).cyl(x, h / 2, z, 0.18, 0.3, h, '#8a5a34', { seg: 6 }); b.t(TX.leaf).ball(x, h + 0.5, z, rn(1.2, 2), pick(['#2fae4a', '#45c24a', '#1f9a6a']), { det: 0 }).ball(x + rn(-0.8, 0.8), h + 1.6, z + rn(-0.8, 0.8), rn(0.7, 1.2), '#5fd04a', { det: 0 }); }
    for (const [x, z, c] of [[-9, -34, '#ff8a3a'], [10, -8, '#38b8e8'], [-10.5, 22, '#e85a8a'], [9.5, 44, '#ffc21a']]) { b.t(TX.wood).box(x, 1.3, z, 3.6, 2.6, 4.6, c, { jit: 0.1 }); b.t(TX.thatch).wedge(x, 3.2, z, 4.4, 5.4, 0.6, 3.4, 1.2, '#e8c060', { jit: 0.12 }); b.t(TX.wood).box(x - Math.sign(x) * 1.82, 0.9, z, 0.08, 1.8, 1, '#5a3a22'); }
    for (const [x, z] of [[-6.4, -18], [6.2, 12], [-6, 36], [6.6, -46]]) { b.t(TX.wood).box(x, 0.4, z, 0.8, 0.8, 0.8, '#c89a5c', { ry: rn(0, 1) }).box(x + 0.5, 0.3, z + 0.9, 0.6, 0.6, 0.6, '#a87a44', { ry: rn(0, 1) }); b.t(TX.metal).cyl(x - 0.2, 0.5, z - 1, 0.38, 0.38, 1, '#d8483a', { seg: 8 }); }
    const m = b.mesh(MAT.world, false); m.receiveShadow = true; rows.add(m); tiles.push(m);
  }
  g.add(rows); g.position.copy(STAGE); g.visible = false; scene.add(g);
  return { g, tiles, run: 0 };
}
function stageStep(dt, on) {
  if (!on) { if (stage) stage.g.visible = false; return; }
  stage ||= buildStage(); stage.g.visible = true; stage.run = (stage.run + dt * STAGE_WALK) % STAGE_LEN;
  // the squad walk towards the camera, so the world slides away behind them
  stage.tiles[0].position.z = -stage.run; stage.tiles[1].position.z = STAGE_LEN - stage.run;
}
