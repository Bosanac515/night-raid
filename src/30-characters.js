await loadStep(0.86, 'Waking up Doug');
// ===== Chunky floppy people =====
// Everyone is drawn from 8 points. Animation places the points, or a ragdoll does. Elbows and knees are solved from them.
const H = 0, SL = 1, SR = 2, PV = 3, LH = 4, RH = 5, LF = 6, RF = 7;
const PRAD = [0.36, 0.2, 0.2, 0.24, 0.1, 0.1, 0.1, 0.1];
const LINKS = [[SL, SR, 0.48, 0.48], [SL, PV, 0.49, 0.49], [SR, PV, 0.49, 0.49], [H, SL, 0.42, 0.42], [H, SR, 0.42, 0.42], [H, PV, 0.6, 0.8], [SL, LH, 0.2, 0.49], [SR, RH, 0.2, 0.49], [PV, LF, 0.24, 0.45], [PV, RF, 0.24, 0.45], [LF, RF, 0.16, 9], [H, LH, 0.34, 9], [H, RH, 0.34, 9]];
const geoCache = {}, cached = (k, f) => geoCache[k] || (geoCache[k] = f());

// ----- hand-pixelled faces: 16 people x 8 moods -----
const MOOD = { idle: 0, blink: 1, talk: 2, yell: 3, hurt: 4, ko: 5, sleep: 6, angry: 7 };
const FACES = [
  { brow: 2, bc: '#4a2d1a', stub: 1, cig: 1 }, { brow: 1, bc: '#8a4a1e', glass: 1, freck: 1, teeth: 1 }, { brow: 3, bc: '#1d1410', stash: 'walrus', blush: 1 }, { brow: 1, bc: '#5a2d1a', lash: 1, freck: 1, scar: 1 },
  { brow: 3, bc: '#2a1c14', stub: 1 }, { brow: 2, bc: '#1d1410', stash: 'pencil' }, { brow: 1, bc: '#6b4326', bags: 1, teeth: 1 }, { brow: 2, bc: '#2a1c14', scar: 1, stub: 1 }, { brow: 3, bc: '#8f8a80', stash: 'handle', mono: 1 }, { brow: 2, bc: '#1d1410', patch: 1, stub: 1 },
  { brow: 1, bc: '#3a2a1c', bags: 1, beard: 1 }, { brow: 2, bc: '#8f8a80', bags: 1, beard: 1 }, { brow: 1, bc: '#5a3a22', bags: 1, freck: 1 }, { brow: 2, bc: '#1d1410', bags: 1, stash: 'walrus' }, { brow: 1, bc: '#1d1410', stub: 1, glass: 1 }, { brow: 3, bc: '#4a2d1a', beard: 1 },
];
const faceTex = (() => {
  const c = document.createElement('canvas'); c.width = 256; c.height = FACES.length * 32; const g = c.getContext('2d');
  FACES.forEach((f, v) => { for (let m = 0; m < 8; m++) {
    const ox = m * 32, oy = v * 32, r = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(ox + x, oy + y, w, h); }, ink = '#1d1410', shut = m === 1 || m === 6, ko = m === 5;
    if (f.stub) for (let y = 21; y < 31; y++) for (let x = 5; x < 27; x++) if ((x + y) % 2 && !(y < 23 && x > 9 && x < 22)) r(x, y, 1, 1, 'rgba(50,35,30,.5)');
    if (f.beard) { r(5, 21, 22, 10, f.bc); r(3, 17, 3, 9, f.bc); r(26, 17, 3, 9, f.bc); for (let x = 5; x < 27; x += 3) r(x, 24 + (x % 2) * 3, 1, 2, 'rgba(255,255,255,.18)'); }
    if (f.blush) { r(3, 19, 4, 2, 'rgba(214,72,60,.55)'); r(25, 19, 4, 2, 'rgba(214,72,60,.55)'); } if (f.freck) for (const [x, y] of [[4, 19], [6, 20], [8, 19], [24, 19], [26, 20], [23, 21]]) r(x, y, 1, 1, 'rgba(110,55,25,.8)');
    for (const [i, x] of [5, 18].entries()) {
      if (f.patch && i === 1) { r(x - 1, 8, 11, 10, ink); r(0, 6, 32, 2, ink); continue; }
      if (ko) { for (let k = 0; k < 8; k++) { r(x + k, 10 + k, 2, 2, ink); r(x + 7 - k, 10 + k, 2, 2, ink); } continue; }
      if (shut) { r(x, 14, 9, 2, ink); r(x + 1, 16, 7, 1, 'rgba(60,30,20,.5)'); if (f.lash) r(i ? x + 9 : x - 1, 13, 1, 2, ink); continue; }
      const top = m === 7 ? 11 : m === 3 || m === 4 ? 7 : 9, hh = 19 - top; r(x - 1, top - 1, 11, hh + 2, ink); r(x, top, 9, hh, '#fffdf2'); r(x, top, 9, 1, '#cfc7b4'); if (f.lash) { r(i ? x + 9 : x - 2, top - 2, 2, 2, ink); r(i ? x + 10 : x - 2, top, 1, 2, ink); }
      if (f.bags) r(x + 1, 21, 7, 1, 'rgba(80,45,60,.6)'); if (f.glass || (f.mono && i === 1)) { r(x - 2, top - 2, 13, 1, '#e0a52a'); r(x - 2, 20, 13, 1, '#e0a52a'); r(x - 2, top - 2, 1, 23 - top, '#e0a52a'); r(x + 10, top - 2, 1, 23 - top, '#e0a52a'); }
    }
    if (f.glass) r(15, 13, 2, 1, '#e0a52a');
    if (!ko) for (let k = 0; k < 9; k++) { const up = m === 7 ? [3, k * 0.45] : m === 3 || m === 4 ? [1, 3 - k * 0.3] : [m === 6 ? 7 : 4, 0]; r(5 + k, Math.round(up[0] + up[1]) + (f.brow === 1 ? 1 : 0), 1, f.brow, f.bc); r(26 - k, Math.round(up[0] + up[1]) + (f.brow === 1 ? 1 : 0), 1, f.brow, f.bc); }
    if (f.scar) { r(23, 4, 1, 4, '#b3563f'); r(24, 19, 1, 4, '#b3563f'); r(22, 20, 4, 1, '#b3563f'); }
    const mc = '#54161a', my = f.stash === 'walrus' ? 26 : 24;
    if (m === 3 || m === 4) { r(10, my - 2, 12, 9, ink); r(11, my - 1, 10, 7, mc); r(12, my - 1, 8, 2, '#fffdf2'); r(13, my + 4, 6, 2, '#e0605a'); } else if (m === 2) { r(12, my, 8, 5, ink); r(13, my + 1, 6, 3, mc); r(13, my + 1, 6, 1, '#fffdf2'); } else if (ko) { r(11, my + 1, 10, 2, ink); r(17, my + 2, 4, 5, '#e0605a'); r(18, my + 3, 1, 3, '#b3403c'); } else if (m === 6) { r(14, my, 5, 4, ink); r(15, my + 1, 3, 2, mc); } else if (m === 7) { r(10, my, 12, 4, ink); r(11, my + 1, 10, 2, '#fffdf2'); for (let x = 13; x < 21; x += 2) r(x, my + 1, 1, 2, '#8a8070'); } else { r(11, my + 1, 10, 1, ink); r(10, my, 1, 1, ink); r(21, my, 1, 1, ink); if (f.teeth) r(15, my + 2, 3, 2, '#fffdf2'); }
    if (f.stash === 'walrus') { r(8, 21, 16, 5, f.bc); r(7, 23, 3, 5, f.bc); r(22, 23, 3, 5, f.bc); r(10, 22, 3, 1, 'rgba(255,255,255,.25)'); } if (f.stash === 'pencil') r(11, 22, 10, 1, f.bc); if (f.stash === 'handle') { r(9, 22, 14, 2, f.bc); r(7, 20, 2, 3, f.bc); r(23, 20, 2, 3, f.bc); }
    if (f.cig && !ko && m !== 3) { r(20, my + 1, 6, 2, '#efe6cf'); r(26, my + 1, 1, 2, '#ff7a2c'); }
  } });
  const t = new THREE.CanvasTexture(c); t.magFilter = t.minFilter = THREE.NearestFilter; t.generateMipmaps = false; t.flipY = false; t.colorSpace = THREE.SRGBColorSpace; return t;
})();
const faceMat = new THREE.MeshLambertMaterial({ map: faceTex, alphaTest: 0.35, transparent: false });
const faceGeo = (v, m) => cached(`f${v}_${m}`, () => { const g = new THREE.SphereGeometry(0.376, 10, 8, Math.PI * 1.5 - 0.95, 1.9, 0.75, 1.55), uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, (m + clamp(uv.getX(i), 0.002, 0.998)) / 8, (v + clamp(1 - uv.getY(i), 0.002, 0.998)) / FACES.length); return g; });

// ----- bodies. Bones: 0 torso 1 head 2-3 left arm 4-5 right arm 6-7 left leg 8-9 right leg 10-11 boots -----
const OUTFITS = {   // shirt colour comes from the player for the squad
  p0: { w: 1, kit: 'scarf', hat: 'steel', pants: '#3a5fc2' }, p1: { w: 0.86, kit: 'radio', hat: 'leafy', pants: '#3f8f4a' }, p2: { w: 1.26, kit: 'cook', hat: 'chef', pants: '#4a5fa8' }, p3: { w: 0.92, kit: 'medic', hat: 'flyer', pants: '#e8e2f8' }, p4: { w: 0.98, kit: 'scarf', hat: 'prop', pants: '#5a3f9a' }, p5: { w: 0.88, kit: 'radio', hat: 'duck', pants: '#2f7f8f' }, p6: { w: 1.2, kit: 'medic', hat: 'cone', pants: '#7a4a2a' }, p7: { w: 1.06, kit: 'cook', hat: 'lid', pants: '#33406b' },
  grunt: { w: 1, col: '#f08a2c', kit: 'belt', hat: 'field', pants: '#a8542a' }, vet: { w: 1.1, col: '#c94f35', kit: 'vet', hat: 'pot', pants: '#6b3340' }, officer: { w: 0.98, col: '#8a2fa8', kit: 'coat', hat: 'peak', pants: '#4a1f66' }, heavy: { w: 1.36, col: '#7d8fc0', kit: 'iron', hat: 'bucket', pants: '#4a4f57' }, sniper: { w: 0.94, col: '#8fb52c', kit: 'net', hat: 'straw', pants: '#5b6334' },
  vip: { w: 1.02, kit: 'coat', hat: 'peak', pants: '#33406b', col: '#2fb4f5' },
  civ0: { w: 0.94, kit: 'cook', hat: 'none', pants: '#4a5f8a', col: '#8fc4d8', bare: 1 }, civ1: { w: 0.9, kit: 'coat', hat: 'none', pants: '#5a4a6a', col: '#d8a0b8', bare: 1 }, civ2: { w: 1.1, kit: '', hat: 'none', pants: '#6a5a48', col: '#e8d8a8', bare: 1 }, civ3: { w: 0.96, kit: '', hat: 'capb', hc: '#3aa86a', pants: '#3f5a4a', col: '#6ab88a', bare: 1 },
  pym: { w: 0.98, kit: 'coat', hat: 'capb', hc: '#6a5a48', pants: '#4a4438', col: '#8a7458' },
  zed: { w: 0.92, kit: 'rags', hat: 'none', pants: '#5a5a6a', col: '#8a9a6a', bare: 1 }, zrun: { w: 0.84, kit: 'undies', hat: 'none', pants: '#6a4a5a', bare: 1 }, zbig: { w: 1.42, kit: 'cook', hat: 'none', pants: '#3f4a4a', col: '#7a5a6a', bare: 1 },
  pow: { w: 0.8, kit: 'rags', hat: 'none', pants: '#a08f6a', bare: 1 }, undies: { w: 1, kit: 'undies', hat: 'none', bare: 1 },
};
function bodyGeo(o, col, skin) {
  return cached(`b${o.kit}${o.w}${col}${skin}${o.pants}${o.glove || ''}${o.boot || ''}${o.tx || ''}${o.flag || ''}`, () => {
    const b = new Build(3), w = o.w, sk = new THREE.Color(skin), dark = sk.clone().multiplyScalar(0.84), L = '#4a3424', shirt = o.kit === 'undies' ? '#f1ead6' : col, pants = o.kit === 'undies' ? skin : o.pants, T = o.tx ? TX[o.tx] : o.kit === 'iron' ? TX.metal : TX.cloth;
    // torso
    b.at(0).t(T).wedge(0, 0.02, 0, 0.42 * w, 0.31, 0.54 * w, 0.35, 0.4, shirt); if (w > 1.15) b.wedge(0, -0.05, -0.05, 0.4 * w, 0.36, 0.46 * w, 0.3, 0.27, shirt);
    b.t(TX.cloth).wedge(0, -0.22, 0, 0.36 * w, 0.27, 0.42 * w, 0.31, 0.12, o.kit === 'undies' ? '#e8505a' : pants, { t: o.kit === 'undies' ? TX.dots : TX.cloth }); b.t(TX.skin).cyl(0, 0.26, 0, 0.12, 0.15, 0.12, dark, { seg: 6 });
    if (o.kit !== 'undies') b.t(TX.leather).box(0, -0.16, 0, 0.45 * w, 0.075, 0.35, L).t(TX.metal).box(0, -0.16, -0.18, 0.1, 0.09, 0.03, '#e0a52a');
    // head
    b.at(1).t(TX.skin).add(new THREE.SphereGeometry(0.36, 9, 7), sk, mat4(0, 0, 0, { sx: 1.02, sy: 0.98 }), { jit: 0.02 }); b.wedge(0, -0.25, -0.08, 0.3, 0.32, 0.46, 0.44, 0.2, sk, { jit: 0.02 }); for (const s of [-1, 1]) b.box(s * 0.38, -0.02, 0.03, 0.08, 0.16, 0.12, dark); b.wedge(0, -0.05, -0.4, 0.14, 0.13, 0.08, 0.06, 0.13, dark, { jit: 0 });
    const hair = { scarf: '#4a2d1a', radio: '#c06a2c', cook: '#33222e', medic: '#7a3a20' }[o.kit] || (o.kit === 'rags' || o.kit === 'undies' ? '#5a3a28' : '#3d2a3f'); b.t(TX.thatch).wedge(0, 0.01, 0.215, 0.62, 0.36, 0.54, 0.3, 0.32, hair).wedge(0, 0.29, 0.03, 0.5, 0.5, 0.3, 0.34, 0.1, hair); if (o.kit === 'medic') b.wedge(0, -0.2, 0.33, 0.16, 0.14, 0.24, 0.18, 0.34, hair);
    // arms, legs, boots
    const sleeve = o.kit === 'undies' || o.kit === 'rags' ? skin : shirt, glove = o.glove || { iron: '#33383d', vet: L, coat: '#f1ead6', cook: skin, medic: '#5a3a26' }[o.kit] || (o.bare ? skin : '#8a6238');
    for (const [u, f] of [[2, 3], [4, 5]]) { const k = 0.9 + w * 0.12; b.at(u).t(T).ball(0, -0.02, 0, 0.125 * k, shirt === skin ? sk : shirt, { det: 0 }).wedge(0, -0.13, 0, 0.145 * k, 0.15 * k, 0.17 * k, 0.17 * k, 0.24, o.kit === 'rags' ? shirt : sleeve); b.at(f); if (['cook', 'rags', 'scarf', 'undies'].includes(o.kit)) { b.t(TX.skin).wedge(0, -0.09, 0, 0.115 * k, 0.12 * k, 0.125 * k, 0.13 * k, 0.2, sk); if (o.kit !== 'undies') b.t(TX.cloth).box(0, 0, 0, 0.175 * k, 0.07, 0.175 * k, shirt); } else b.t(T).wedge(0, -0.09, 0, 0.13 * k, 0.135 * k, 0.15 * k, 0.15 * k, 0.21, sleeve); b.t(TX.leather).wedge(0, -0.25, 0, 0.15, 0.17, 0.16, 0.15, 0.17, glove).box((u === 2 ? 1 : -1) * 0.075, -0.23, -0.06, 0.06, 0.11, 0.07, glove); }
    for (const [u, f, s] of [[6, 7, -1], [8, 9, 1]]) { b.at(u).t(TX.cloth).wedge(0, -0.1, 0, 0.165 * w, 0.18, 0.2 * w, 0.21, 0.25, o.kit === 'undies' ? '#e8505a' : pants, { t: o.kit === 'undies' ? TX.dots : TX.cloth }); if (o.kit === 'coat') b.wedge(s * 0.02, -0.13, 0.02, 0.27, 0.33, 0.21, 0.27, 0.32, shirt); b.at(f); if (o.bare) b.t(TX.skin).wedge(0, -0.1, 0, 0.115, 0.12, 0.135, 0.14, 0.24, sk); else b.t(TX.cloth).wedge(0, -0.1, 0, 0.15, 0.16, 0.16 * w, 0.17, 0.24, o.kit === 'coat' ? '#241a22' : '#a3936a', { t: o.kit === 'coat' ? TX.leather : TX.burlap }); }
    for (const f of [10, 11]) { b.at(f).t(TX.leather); if (o.kit === 'rags') b.t(TX.skin).wedge(0, -0.02, -0.06, 0.15, 0.27, 0.12, 0.16, 0.11, sk); else if (o.kit === 'undies') b.t(TX.stripe).wedge(0, 0, -0.04, 0.15, 0.27, 0.14, 0.18, 0.15, '#f1ead6'); else { b.wedge(0, 0.01, -0.05, 0.19, 0.3, 0.17, 0.2, 0.13, o.boot || (o.kit === 'coat' ? '#241a22' : L)); b.t(TX.flat).box(0, -0.065, -0.05, 0.21, 0.035, 0.33, '#201712'); } }
    if (o.flag) { b.at(0); patchAt(b, o.flag, 0.12 * w, 0.1, o.kit === 'vet' || o.kit === 'net' ? -0.262 : -0.198, 0.13, 0.085, 0); for (const [u, s] of [[2, -1], [4, 1]]) { b.at(u); patchAt(b, o.flag, s * 0.098 * (0.9 + w * 0.12), -0.1, 0, 0.13, 0.09, s); } }
    // kit that gives each person their own outline
    b.at(0);
    if (o.kit === 'scarf') { b.t(TX.leather).box(0.02, 0.02, -0.18, 0.07, 0.5, 0.03, L, { rz: 0.75 }); for (let i = -2; i < 3; i++) b.t(TX.metal).box(i * 0.07, 0.03 + i * 0.072, -0.2, 0.055, 0.05, 0.04, '#e0a52a', { rz: 0.75 }); b.t(TX.stripe).wedge(0, 0.23, 0, 0.46, 0.42, 0.34, 0.32, 0.12, '#f1e2b8').box(0.12, 0.08, 0.2, 0.12, 0.34, 0.04, '#f1e2b8', { rx: 0.15 }); b.t(TX.cloth).cyl(0, 0.12, 0.26, 0.11, 0.11, 0.5, '#7d8a4a', { rz: Math.PI / 2, seg: 7 }).box(0, -0.08, 0.24, 0.34, 0.24, 0.16, '#8a7a4a').t(TX.metal).cyl(-0.24, -0.2, 0.08, 0.07, 0.07, 0.16, '#6f8a3e', { seg: 7 }); }
    if (o.kit === 'radio') { b.t(TX.metal).box(0, 0.06, 0.29, 0.4, 0.46, 0.22, '#6f8a3e').t(TX.flat).box(-0.08, 0.16, 0.41, 0.14, 0.12, 0.02, '#ffd35c').box(0.1, 0.18, 0.41, 0.07, 0.07, 0.03, INK).box(0.1, 0.06, 0.41, 0.07, 0.07, 0.03, INK).cyl(0.16, 0.72, 0.3, 0.008, 0.014, 0.9, INK, { seg: 4, rz: -0.12 }).ball(0.21, 1.17, 0.3, 0.035, '#e5573a', { det: 0 }).t(TX.leather).box(-0.15, 0.03, -0.18, 0.06, 0.38, 0.03, L).box(0.15, 0.03, -0.18, 0.06, 0.38, 0.03, L).t(TX.metal).box(-0.2, 0.1, -0.2, 0.07, 0.2, 0.08, '#33383d'); }
    if (o.kit === 'cook') { b.t(TX.cloth).wedge(0, -0.06, -0.2, 0.44, 0.09, 0.36, 0.05, 0.42, '#f6efda').t(TX.flat).box(-0.08, -0.08, -0.252, 0.12, 0.06, 0.01, '#b3321f').box(0.1, 0.04, -0.24, 0.05, 0.05, 0.01, '#7a4a20').t(TX.metal).cyl(0, 0.06, 0.32, 0.23, 0.2, 0.26, '#59606a', { rx: Math.PI / 2, seg: 9 }).cyl(0, 0.06, 0.46, 0.25, 0.25, 0.03, '#7d8590', { rx: Math.PI / 2, seg: 9 }).box(0.3, -0.12, 0.05, 0.03, 0.4, 0.03, '#a7adb5').ball(0.3, -0.34, 0.05, 0.06, '#a7adb5', { det: 0, sy: 0.6 }); }
    if (o.kit === 'medic') { b.t(TX.burlap).wedge(0, 0.2, 0, 0.54, 0.46, 0.38, 0.36, 0.13, '#f1e2b8').t(TX.leather).box(0, 0.02, -0.18, 0.05, 0.52, 0.03, L, { rz: -0.8 }).t(TX.cloth).box(-0.26, -0.14, 0.02, 0.13, 0.24, 0.27, '#f1ead6').t(TX.flat).box(-0.335, -0.11, -0.03, 0.02, 0.08, 0.07, '#e5573a').box(-0.335, -0.11, 0.05, 0.02, 0.08, 0.07, '#e5573a').box(-0.335, -0.17, 0.01, 0.02, 0.08, 0.08, '#e5573a').t(TX.cloth).cyl(0, 0.05, 0.25, 0.09, 0.09, 0.44, '#e8d6a4', { rz: Math.PI / 2, seg: 7 }); }
    if (o.kit === 'belt' || o.kit === 'net') { b.t(TX.cloth).wedge(0, 0.21, 0, 0.42, 0.4, 0.32, 0.3, 0.11, '#c9392b').box(0, 0.12, -0.18, 0.14, 0.16, 0.05, '#c9392b', { rz: 0.8 }); for (const x of [-0.14, 0.14]) b.t(TX.leather).box(x * w, -0.14, -0.2, 0.13, 0.13, 0.08, L); b.box(0, 0.02, 0.22, 0.3, 0.26, 0.14, '#7a5a34'); }
    if (o.kit === 'net') for (let i = 0; i < 9; i++) b.t(TX.leaf).box(Math.sin(i * 2.4) * 0.22, 0.2 - i * 0.045, Math.cos(i * 1.7) * 0.2, 0.16, 0.1, 0.04, i % 2 ? '#5c8a3e' : '#86a84a', { ry: i, rz: i * 0.7 });
    if (o.kit === 'vet') { b.t(TX.cloth).wedge(0, 0.21, 0, 0.44, 0.42, 0.34, 0.32, 0.11, '#c9392b'); for (const x of [-0.18, 0, 0.18]) b.t(TX.leather).box(x, -0.15, -0.21, 0.13, 0.15, 0.08, '#33261a'); b.t(TX.cloth).box(0, 0.05, 0.24, 0.36, 0.34, 0.18, '#5f4a33').cyl(0, 0.27, 0.24, 0.08, 0.08, 0.42, '#7d8a4a', { rz: Math.PI / 2, seg: 7 }); for (const u of [2, 4]) b.at(u).t(TX.metal).ball(0, 0.02, 0, 0.17, '#59606a', { det: 0, sy: 0.7 }); b.at(0); }
    if (o.kit === 'coat') { b.t(TX.metal); for (let i = 0; i < 4; i++) for (const s of [-1, 1]) b.box(s * 0.08, 0.14 - i * 0.085, -0.19, 0.04, 0.04, 0.02, '#f2b229'); b.t(TX.leather).box(0, 0.02, -0.18, 0.06, 0.52, 0.025, '#c9392b', { rz: 0.72 }); for (const s of [-1, 1]) b.t(TX.stripe).box(s * 0.25, 0.23, 0, 0.18, 0.05, 0.22, '#f2b229'); b.t(TX.cloth).wedge(0, 0.22, 0.01, 0.4, 0.38, 0.34, 0.3, 0.12, '#53304a').t(TX.metal).box(0.26, -0.24, 0, 0.05, 0.1, 0.03, '#f2b229', { rz: 0.3 }).cyl(0.26, -0.18, 0, 0.05, 0.05, 0.02, '#f2b229', { rx: Math.PI / 2 }); }
    if (o.kit === 'iron') { b.t(TX.metal).cyl(0, 0.02, 0, 0.36, 0.34, 0.46, '#93a8e0', { seg: 9 }).cyl(0, 0.24, 0, 0.3, 0.37, 0.07, '#59606a', { seg: 9 }).cyl(0, -0.2, 0, 0.36, 0.36, 0.05, '#59606a', { seg: 9 }).box(0, 0.04, -0.35, 0.24, 0.17, 0.03, '#33383d').t(TX.flat).box(0, 0.04, -0.367, 0.18, 0.1, 0.01, '#ff8a2c').t(TX.metal).cyl(0.18, 0.42, 0.24, 0.07, 0.07, 0.5, '#59606a', { seg: 7 }).cyl(0.18, 0.68, 0.24, 0.11, 0.07, 0.07, '#33383d', { seg: 7 }); for (const u of [2, 4]) b.at(u).ball(0, 0.02, 0, 0.21, '#8a9099', { det: 1 }); b.at(0); }
    KITS[o.kit]?.(b, w, shirt);
    if (o.kit === 'rags') b.t(TX.cloth).box(0.09, 0.02, -0.18, 0.14, 0.13, 0.02, '#a08f6a', { rz: 0.2 }).box(-0.12, -0.08, -0.17, 0.1, 0.12, 0.02, '#c9b98a', { rz: -0.3 }).t(TX.flat).box(0.1, 0.13, 0.18, 0.2, 0.12, 0.02, '#5b5146');
    return b.geo(true);
  });
}
const HATS = {
  prop: (b, c) => { b.t(TX.cloth).add(new THREE.SphereGeometry(0.42, 9, 5, 0, TAU, 0, Math.PI / 2), c, mat4(0, 0.1, 0.03, { sy: 0.8 })); for (let i = 0; i < 4; i++) b.wedge(Math.cos(i * 1.57 + 0.78) * 0.3, 0.27, 0.03 + Math.sin(i * 1.57 + 0.78) * 0.3, 0.2, 0.2, 0.1, 0.1, 0.18, i % 2 ? '#ffe05a' : '#2fb4f5'); b.t(TX.flat).cyl(0, 0.5, 0.03, 0.025, 0.025, 0.16, '#fff3cf').box(0, 0.58, 0.03, 0.66, 0.03, 0.1, '#ff4a3d', { ry: 0.4, rx: 0.1 }).ball(0, 0.6, 0.03, 0.05, '#ffe05a').t(TX.cloth).box(0, 0.12, -0.42, 0.46, 0.05, 0.24, '#ff4a3d', { rx: 0.2 }); },
  duck: (b) => { const Y = '#ffd52e'; b.t(TX.cloth).cyl(0, 0.17, 0.02, 0.42, 0.43, 0.12, '#2fb4f5', { seg: 9 }).t(TX.flat).ball(0, 0.36, 0.08, 0.3, Y, { sy: 0.7, sz: 1.2 }).ball(0, 0.62, -0.1, 0.2, Y).wedge(0, 0.6, -0.32, 0.2, 0.18, 0.13, 0.1, 0.07, '#ff8a1c').wedge(0, 0.44, 0.46, 0.2, 0.1, 0.06, 0.06, 0.2, Y, { rx: 0.7 }); for (const s of [-1, 1]) b.box(s * 0.12, 0.67, -0.24, 0.05, 0.06, 0.06, '#120d10', { jit: 0 }).ball(s * 0.27, 0.36, 0.12, 0.15, '#ffc21a', { sx: 0.5 }); },
  cone: (b) => { b.t(TX.flat).box(0, 0.16, 0.02, 0.9, 0.07, 0.9, '#ff6a1c').cyl(0, 0.5, 0.02, 0.07, 0.36, 0.66, '#ff7a24', { seg: 9 }).cyl(0, 0.44, 0.02, 0.215, 0.28, 0.14, '#fff6e0', { seg: 9 }).cyl(0, 0.68, 0.02, 0.105, 0.17, 0.12, '#fff6e0', { seg: 9 }); },
  lid: (b) => { b.t(TX.metal).cyl(0, 0.24, 0.02, 0.4, 0.44, 0.36, '#c7d4ea', { seg: 10 }).cyl(0, 0.44, 0.02, 0.36, 0.4, 0.05, '#e6eefc', { seg: 10 }).box(-0.56, 0.3, 0.02, 0.3, 0.05, 0.09, '#33303f').box(0.56, 0.3, 0.02, 0.3, 0.05, 0.09, '#33303f').cyl(0, 0.1, 0.02, 0.46, 0.46, 0.05, '#9fb0cc', { seg: 10 }); },
  steel: (b, c) => { b.t(TX.metal).add(new THREE.SphereGeometry(0.44, 9, 5, 0, TAU, 0, Math.PI / 2), '#4fae3a', mat4(0, 0.11, 0.03, { sy: 0.86 })); b.cyl(0, 0.13, 0.02, 0.45, 0.51, 0.07, '#3a8a35', { seg: 9 }).t(TX.leather).cyl(0, 0.2, 0.03, 0.445, 0.455, 0.07, c, { seg: 9 }).t(TX.flat).box(0.4, 0.24, 0.1, 0.03, 0.18, 0.12, '#fffdf2', { rz: -0.15 }).box(0.42, 0.24, 0.1, 0.01, 0.09, 0.06, '#c9392b', { rz: -0.15 }).box(-0.12, 0.23, -0.41, 0.17, 0.05, 0.02, '#efe6cf', { rz: 0.3 }); },
  leafy: (b, c) => { HATS.steel(b, c); for (let i = 0; i < 8; i++) { const a = i * 0.9; b.t(TX.stripe).box(Math.cos(a) * 0.3, 0.47 + (i % 3) * 0.05, Math.sin(a) * 0.3, 0.11, 0.3, 0.03, i % 2 ? '#4f9a45' : '#86b84a', { rz: Math.cos(a) * -0.8, rx: Math.sin(a) * 0.8, ry: a }); } b.t(TX.flat).box(0, 0.56, 0.02, 0.15, 0.1, 0.2, '#f2b229').box(0, 0.67, -0.07, 0.11, 0.11, 0.11, '#f2b229').box(0, 0.65, -0.15, 0.07, 0.03, 0.07, '#e5573a'); },   // yes, that is a rubber duck
  chef: (b) => { b.t(TX.cloth).cyl(0, 0.24, 0.03, 0.4, 0.41, 0.2, '#fffaf0', { seg: 9 }).cyl(0, 0.47, 0.04, 0.5, 0.41, 0.28, '#fffaf0', { seg: 9 }).ball(0.12, 0.62, 0, 0.27, '#fffaf0', { sy: 0.5, det: 0 }).ball(-0.17, 0.6, 0.08, 0.25, '#f1ead6', { sy: 0.5, det: 0 }).t(TX.flat).box(0.1, 0.24, -0.405, 0.1, 0.07, 0.01, '#b3321f'); },
  flyer: (b, c) => { b.t(TX.leather).add(new THREE.SphereGeometry(0.42, 9, 5, 0, TAU, 0, Math.PI / 2), '#8a5a34', mat4(0, 0.06, 0.03)); for (const s of [-1, 1]) b.wedge(s * 0.39, -0.07, 0.04, 0.05, 0.17, 0.08, 0.28, 0.36, '#8a5a34').box(s * 0.42, -0.02, 0.04, 0.03, 0.15, 0.15, c); b.box(0, 0.26, 0, 0.84, 0.07, 0.86, '#5a3a26').t(TX.metal); for (const s of [-1, 1]) b.cyl(s * 0.15, 0.27, -0.4, 0.12, 0.13, 0.08, '#e0a52a', { rx: Math.PI / 2, seg: 8 }).t(TX.flat).cyl(s * 0.15, 0.27, -0.44, 0.09, 0.09, 0.03, '#8fe0e0', { rx: Math.PI / 2, seg: 8 }).t(TX.metal); },
  field: (b, c) => { b.t(TX.cloth).cyl(0, 0.27, 0.02, 0.34, 0.41, 0.24, '#e0762a', { seg: 8 }).cyl(0, 0.17, 0.02, 0.42, 0.42, 0.07, c, { seg: 8 }).box(0, 0.15, -0.44, 0.46, 0.05, 0.22, '#5b3f22', { rx: 0.25 }); },
  pot: (b, c) => { b.t(TX.metal).add(new THREE.SphereGeometry(0.44, 8, 4, 0, TAU, 0, Math.PI / 2), '#5a6cb0', mat4(0, 0.1, 0.03, { sy: 0.95 })); b.wedge(0, 0.04, 0.1, 0.98, 0.94, 0.86, 0.82, 0.1, '#44509a').t(TX.flat).box(0, 0.32, -0.38, 0.16, 0.16, 0.03, c, { rz: 0.78, rx: -0.5 }); },
  peak: (b) => { b.t(TX.cloth).cyl(0, 0.3, 0.02, 0.5, 0.4, 0.17, '#8a2fa8', { seg: 9 }).t(TX.leather).cyl(0, 0.18, 0.02, 0.415, 0.42, 0.1, '#c9392b', { seg: 9 }).box(0, 0.13, -0.45, 0.5, 0.04, 0.24, '#241a22', { rx: 0.4 }).t(TX.metal).box(0, 0.3, -0.45, 0.13, 0.14, 0.04, '#f2b229', { rz: 0.78 }); },
  bucket: (b) => { b.t(TX.metal).cyl(0, 0.06, 0, 0.43, 0.46, 0.84, '#93a8e0', { seg: 9 }).cyl(0, 0.49, 0, 0.36, 0.44, 0.08, '#59606a', { seg: 9 }).t(TX.flat).box(0, 0.07, -0.43, 0.56, 0.1, 0.06, '#120d10').t(TX.metal).box(0, -0.12, -0.45, 0.06, 0.26, 0.04, '#59606a').cyl(0, 0.56, 0, 0.05, 0.05, 0.12, '#33383d', { seg: 6 }); },
  straw: (b) => { b.t(TX.thatch).cyl(0, 0.3, 0.02, 0.05, 0.66, 0.34, '#d9b45a', { seg: 10 }); for (let i = 0; i < 5; i++) b.t(TX.leaf).box(Math.cos(i * 1.3) * 0.35, 0.33, Math.sin(i * 1.3) * 0.35, 0.18, 0.05, 0.1, '#5c8a3e', { ry: i }); },
  rice: (b) => { b.t(TX.thatch).cyl(0, 0.27, 0.02, 0.26, 0.3, 0.2, '#cfae62', { seg: 8 }).cyl(0, 0.18, 0.02, 0.56, 0.58, 0.035, '#cfae62', { seg: 10 }); },
};
const hatGeo = (h, c) => cached('hat' + h + c, () => { const b = new Build(2); HATS[h](b, c); return b.geo(); });
const plateGeo = () => cached('plate', () => { const b = new Build(2); b.t(TX.metal).wedge(0, 0.02, -0.215, 0.36, 0.05, 0.44, 0.07, 0.36, '#aeb6c0').box(0, 0.02, -0.255, 0.07, 0.32, 0.02, '#7d8590').t(TX.leather).box(-0.15, 0.19, -0.02, 0.07, 0.09, 0.42, '#4a3424').box(0.15, 0.19, -0.02, 0.07, 0.09, 0.42, '#4a3424'); return b.geo(); });
const pupilGeo = () => cached('pup', () => { const b = new Build(1); for (const s of [-1, 1]) b.box(s * 0.145, 0.055, -0.36, 0.075, 0.09, 0.05, '#120d10', { jit: 0 }).box(s * 0.145 - 0.016, 0.08, -0.387, 0.024, 0.026, 0.01, '#fffdf2', { jit: 0 }); return b.geo(); });

const _a = V(), _b = V(), _c = V(), _d = V(), _f = V(), _m = new THREE.Matrix4(), _q2 = new THREE.Quaternion(), _q3 = new THREE.Quaternion(), UP = V(0, 1, 0), ONE = V(1, 1, 1);
const _hk = V();
const eul = (x, y, z) => _q.setFromEuler(_e.set(x, y, z, 'YXZ'));
class Char {
  constructor({ outfit = 'p0', color = '#c08243', skin = SKINS[0], face = 0, weapon = null, hat, scale = 1, look = null }) {
    this.look = look;
    this.g = new THREE.Group(); scene.add(this.g); this.color = color; this.skin0 = skin; this.scale = scale;
    this.bones = Array.from({ length: 12 }, () => new THREE.Bone()); for (const b of this.bones) b.matrixAutoUpdate = b.matrixWorldAutoUpdate = false;
    this.body = new THREE.SkinnedMesh(new THREE.BufferGeometry(), MAT.char); this.body.bindMode = 'detached'; this.body.bind(new THREE.Skeleton(this.bones, this.bones.map(() => new THREE.Matrix4())), new THREE.Matrix4()); this.body.frustumCulled = false; this.g.add(this.body);
    const mk = (geo, parent, mat = MAT.char) => { const m = new THREE.Mesh(geo, mat); m.frustumCulled = false; parent.add(m); return m; };
    this.head = new THREE.Group(); this.g.add(this.head); this.face = face; this.faceM = mk(faceGeo(face, 0), this.head, faceMat); this.pupils = mk(pupilGeo(), this.head); this.hatM = mk(new THREE.BufferGeometry(), this.head);
    this.chest = new THREE.Group(); this.g.add(this.chest); this.plate = mk(plateGeo(), this.chest); this.plate.visible = false; this.gun = mk(new THREE.BufferGeometry(), this.g, MAT.prop); this.setOutfit(outfit, hat); this.setWeapon(weapon);
    const arr8 = () => Array.from({ length: 8 }, () => V()); this.pts = arr8(); this.prev = arr8(); this.from = arr8(); this.blend = 0;
    this.gp = V(0.1, 0.8, -0.25); this.gq = new THREE.Quaternion(); this.hl = V(-0.35, 0.55, 0); this.hr = V(0.35, 0.55, 0); this.fp = [0, 0]; this.gmode = 0;
    this.rag = false; this.still = 0; this.ph = Math.random() * 6; this.mv = 0; this.cr = 0; this.wob = V(); this.wobV = V(); this.lv = V(); this.pup = V(); this.pupV = V(); this.lookO = [0, 0]; this.lookT = 0; this.flin = V(); this.flinV = V(); this.lean = V();
    this.talk = 0; this.sleep = 0; this.t = Math.random() * 9; this.swing = 0; this.air = 0; this.mood = 0; this.headYaw = 0; this.act = null; this.actT = 0; this.drop = 0; this.kneel = 0;
  }
  setOutfit(o, hat) { if (this.outfit === o) return; this.outfit = o; const mine = this.look && /^p\d/.test(o), O = mine ? lookOutfit(o, this.look) : OUTFITS[o], col = O.col || (o === 'pow' ? '#d9cba6' : this.color); this.body.geometry = bodyGeo(O, col, this.skin0); const h = hat ?? O.hat; this.hatM.visible = h !== 'none'; if (h !== 'none') this.hatM.geometry = hatGeo(h, O.hc || (O.col && !mine ? '#c9392b' : this.color)); this.hasHat = h !== 'none'; if (this.vest) { this.chest.remove(this.vest); this.vest = null; } if (mine && this.look.vest && !this.look.hide.vest) { this.vest = new THREE.Mesh(vestGeo(this.look.vest, this.look.wrap), MAT.char); this.vest.frustumCulled = false; this.chest.add(this.vest); } }
  setWeapon(b) { b = wrapped(b, this.look); const k = b ? gunModel(b).key : null; if (this.wk === k) return; this.wk = k; this.wpn = b ? b.w : null; this.gun.visible = !!b; if (b) { this.gm = gunModel(b); this.gun.geometry = this.gm.full; } this.mel = b && WEAPONS[b.w].cls === 'melee'; this.pis = b && WEAPONS[b.w].cls === 'pistol'; }
  dispose() { scene.remove(this.g); this.body.skeleton.dispose(); }
  lod(d) { const near = d < 30; if (near === this.near) return; this.near = near; this.g.traverse((m) => { if (m.isMesh && m !== this.pupils && m !== this.faceM) m.castShadow = near; }); }
  popHat(dir) { if (!this.hatM.visible) return false; this.hatM.visible = false; fxHat(this.hatM.geometry, this.pts[H], dir); return true; }
  flinch(d, k = 1) { this.flinV.addScaledVector(d, 2.6 * k); }
  startAct(a) { this.act = a; this.actT = 0; }
  startRag(v, spin = 6) {
    this.rag = true; this.still = 0; this.blend = 0; this.act = null; const w = V(rand(-1, 1), rand(-0.4, 0.4), rand(-1, 1)).normalize().multiplyScalar(spin), c = this.pts[PV];
    for (let i = 0; i < 8; i++) { _a.subVectors(this.pts[i], c); _b.crossVectors(w, _a).add(v).multiplyScalar(1 / 60); this.prev[i].copy(this.pts[i]).sub(_b); }
  }
  kick(v) { this.still = 0; for (let i = 0; i < 8; i++) this.prev[i].addScaledVector(_a.set(v.x + rand(-1, 1), v.y, v.z + rand(-1, 1)), -1 / 60); }
  stopRag() { if (!this.rag) return; this.rag = false; for (let i = 0; i < 8; i++) this.from[i].copy(this.pts[i]); this.blend = 1; }
  // one 1/60 s physics step; pull = {i, x, y, z} drags one point; anchor softly pulls the hips
  stepRag(pull, anchor) {
    if (this.still > 50 && !pull && !anchor) return; const P = this.pts, O = this.prev; let moved = 0;
    for (let i = 0; i < 8; i++) { const p = P[i], o = O[i]; let vx = (p.x - o.x) * 0.992, vy = (p.y - o.y) * 0.992 - 0.0045, vz = (p.z - o.z) * 0.992; const s = Math.hypot(vx, vy, vz); moved = Math.max(moved, s); if (s > 0.55) { vx *= 0.55 / s; vy *= 0.55 / s; vz *= 0.55 / s; } o.copy(p); p.x += vx; p.y += vy; p.z += vz; }
    if (anchor) for (let i = 0; i < 8; i++) { P[i].add(anchor); O[i].add(anchor); }
    for (let k = 0; k < 6; k++) {
      for (const [i, j, a, b] of LINKS) { _a.subVectors(P[j], P[i]); const d = _a.length() || 0.001, want = d < a ? a : d > b ? b : 0; if (!want) continue; _a.multiplyScalar(((d - want) / d) * 0.5); P[i].add(_a); P[j].sub(_a); }
      if (pull) { const p = P[pull.i]; p.x = lerp(p.x, pull.x, 0.5); p.y = lerp(p.y, pull.y, 0.5); p.z = lerp(p.z, pull.z, 0.5); }
      if (k % 2) for (let i = 0; i < 8; i++) this.collide(i);
    }
    this.still = moved < 0.0075 ? this.still + 1 : 0;
  }
  collide(i) {
    const p = this.pts[i], o = this.prev[i], r = PRAD[i]; let hit = false, ny = 0;
    if (p.y < r) { const vy = p.y - o.y; p.y = r; if (vy < -0.05) { o.y = p.y + vy * 0.35; if (vy < -0.1) this.thud?.(p, -vy); } else o.y = p.y; hit = true; ny = 1; }
    for (const s of solidsNear(p.x, p.z, r)) {
      if (s.dead || s.soft || s.ghost || p.x + r < s.x0 || p.x - r > s.x1 || p.z + r < s.z0 || p.z - r > s.z1 || p.y + r < s.y0 || p.y - r > s.y1) continue;
      const qx = clamp(p.x, s.x0, s.x1), qy = clamp(p.y, s.y0, s.y1), qz = clamp(p.z, s.z0, s.z1); _c.set(p.x - qx, p.y - qy, p.z - qz); const d = _c.length(); if (d >= r) continue;
      if (d > 1e-5) { p.addScaledVector(_c, (r - d) / d); if (_c.y / d > 0.6) ny = 1; }
      else { const e = [[p.x - s.x0, 'x', -1], [s.x1 - p.x, 'x', 1], [p.z - s.z0, 'z', -1], [s.z1 - p.z, 'z', 1], [(s.y1 - p.y) * 0.7, 'y', 1]].sort((a, b) => a[0] - b[0])[0]; p[e[1]] = e[1] === 'y' ? s.y1 + r : e[2] < 0 ? s[e[1] + '0'] - r : s[e[1] + '1'] + r; } hit = true;
    }
    if (hit) { const f = ny ? 0.16 : 0.05; o.x = lerp(o.x, p.x, f); o.z = lerp(o.z, p.z, f); }
    p.x = clamp(p.x, BOUNDS.x0 - 2, BOUNDS.x1 + 2); p.z = clamp(p.z, BOUNDS.z0 - 2, BOUNDS.z1 + 2);
  }
  // s: pos, yaw, pitch, vel (world), speed, crouch, air, climb, gun ('relax' 'shoulder' 'ready' 'aim' 'sprint' 'away'), act (looping idle), rel (0..1 reload), headYaw
  pose(dt, s) {
    this.t += dt; const P = this.pts, t = this.t, sp = s.speed || 0, act = this.act ? this.act : s.act; if (this.act) { this.actT += dt; if (this.actT > (ACTLEN[this.act] || 1)) this.act = null; }
    if (s.act !== this.saA) { this.saA = s.act; this.saT = 0; } else this.saT += dt;
    this.mv = damp(this.mv, sp > 0.25 ? 1 : 0, 11, dt); this.cr = damp(this.cr, s.crouch ? 1 : 0, 11, dt); this.air = damp(this.air, s.air ? 1 : 0, 14, dt); this.headYaw = damp(this.headYaw, s.headYaw || 0, 7, dt);
    this.sl = damp(this.sl || 0, s.slide ? 1 : 0, s.slide ? 17 : 10, dt); this.dv = damp(this.dv || 0, s.dive ? 1 : 0, s.dive ? 13 : 8, dt);
    const mv = this.mv * (1 - this.air) * (1 - this.sl) * (1 - this.dv), cr = this.cr, run = clamp((sp - 2.5) / 4), cy = Math.cos(s.yaw), sy = Math.sin(s.yaw), v = s.vel || _c.set(0, 0, 0);
    // which way the legs are going compared with where the body faces
    let lx = v.x * cy - v.z * sy, lz = v.x * sy + v.z * cy; const ll = Math.hypot(lx, lz) || 1; lx /= ll; lz /= ll; const step = lerp(0.42, 1.12, clamp(sp / 6.4)) * (1 - cr * 0.18); this.ph += dt * Math.PI * (sp > 0.25 ? sp / step : 0);
    const st = lerp(0.62, 0.4, run), half = Math.min(0.31, step * st) * mv, lift = (0.1 + run * 0.2) * mv, kd = dt < 0.0001 ? 0 : 1 / dt;
    const ax = v.x - this.lv.x, az = v.z - this.lv.z; this.lv.set(v.x, 0, v.z); this.lean.x = damp(this.lean.x, clamp(ax * kd * 0.012, -0.16, 0.16), 6, dt); this.lean.z = damp(this.lean.z, clamp(az * kd * 0.012, -0.16, 0.16), 6, dt);
    const lnx = this.lean.x * cy - this.lean.z * sy, lnz = this.lean.x * sy + this.lean.z * cy;
    const bob = (-Math.cos(this.ph * 2) * 0.028 * (0.6 + run) + 0.012) * mv, sway = Math.sin(this.ph) * 0.035 * mv * (1 - run * 0.5), tw = Math.sin(this.ph) * (0.06 + run * 0.09) * mv, br = Math.sin(t * 1.9) * 0.009 * (1 - mv);
    let drop = cr * 0.17, fl = -(0.05 + run * 0.17) * mv * (lz < 0.3 ? 1 : -0.4) - cr * 0.13, turn = 0, hx = 0, hy = 0, hz = 0, pit = s.pitch || 0; let L = null, R = null, gm = s.gun || 'ready', kn = 0, sit = false;
    // looping and one-off actions
    const A = this.act ? clamp(this.actT / (ACTLEN[act] || 1)) : t;
    switch (act) {
      case 'smoke': { const q = (Math.sin(t * 0.8) + 1) / 2, up = smooth((q - 0.62) * 5); gm = 'shoulder'; L = [lerp(-0.34, -0.1, up), lerp(0.62, 1.12, up), lerp(-0.1, -0.42, up)]; hy = up * 0.02; break; }
      case 'scratch': gm = 'shoulder'; L = [-0.3 + Math.sin(t * 13) * 0.05, 1.36, 0.12]; hx = 0.05; break;
      case 'stretch': { const q = smooth(Math.sin(t * 0.9) * 1.4); gm = 'shoulder'; L = [-0.36 - q * 0.1, 0.7 + q * 0.9, 0.06]; hz = q * 0.08; drop -= q * 0.03; break; }
      case 'watch': gm = 'shoulder'; L = [-0.05, 0.95, -0.38]; hy = -0.03; pit = -0.5; break;
      case 'chat': gm = 'shoulder'; L = [-0.36 + Math.sin(t * 3.1) * 0.1, 0.78 + Math.sin(t * 4.3) * 0.13, -0.28]; hx = Math.sin(t * 2) * 0.02; break;
      case 'warm': gm = 'away'; L = [-0.14, 0.72 + Math.sin(t * 5) * 0.03, -0.44]; R = [0.14, 0.72 - Math.sin(t * 5) * 0.03, -0.44]; break;
      case 'lean': gm = 'relax'; turn = 0.3; fl += 0.07; break;
      case 'peek': gm = 'aim'; turn = Math.sin(t * 1.4) * 0.5; break;
      case 'poke': gm = 'poke'; break;
      case 'sit': sit = true; gm = 'away'; L = [-0.2, 0.5, -0.36]; R = [0.2 + Math.sin(t * 0.7) * 0.03, 0.52, -0.36]; break;
      case 'sleep': sit = true; gm = 'away'; L = [-0.3, 0.3, -0.18]; R = [0.3, 0.3, -0.18]; hx = 0.1; hy = -0.06 + Math.sin(t * 1.1) * 0.05; hz = -0.1; break;
      case 'flail': { const f = t * 13; gm = 'away'; L = [-0.42 + Math.sin(f) * 0.1, 1.42 + Math.cos(f) * 0.12, 0]; R = [0.42 + Math.cos(f) * 0.1, 1.42 + Math.sin(f) * 0.12, 0]; break; }
      case 'wave': gm = 'away'; L = [-0.36, 0.56, 0]; R = [0.4 + Math.sin(t * 8) * 0.14, 1.46, -0.05]; break;
      case 'crank': { const f = t * 11; gm = 'away'; L = [-0.1, 0.95, -0.36]; R = [0.24, 1.1 + Math.sin(f) * 0.16, -0.4 + Math.cos(f) * 0.1]; break; }
      case 'work': gm = 'away'; L = [-0.1 + Math.sin(t * 9) * 0.05, 0.92, -0.42]; R = [0.12, 0.98 + Math.sin(t * 11) * 0.06, -0.42]; fl -= 0.06; break;
      case 'slap': kn = 1; gm = 'away'; L = [-0.12, 0.42, -0.4]; R = [0.1 + Math.sin(t * 15) * 0.22, 0.5, -0.4]; break;
      case 'drag': gm = 'away'; drop += 0.1; fl += 0.12; L = [-0.12, 0.42, 0.3]; R = [0.12, 0.42, 0.3]; break;
      case 'climb': { const q = Math.sin(s.pos.y * 6.5) * 0.17; gm = 'away'; L = [-0.17, 1.22 + q, -0.36]; R = [0.17, 1.22 - q, -0.36]; break; }
      case 'held': gm = 'away'; L = [-0.1, 1.08, -0.3 + Math.sin(t * 18) * 0.04]; R = [0.1, 1.08, -0.3 + Math.cos(t * 17) * 0.04]; hz = 0.12; fl += 0.12; hx = Math.sin(t * 21) * 0.03; break;
      case 'td1': case 'td2': case 'td3': case 'td4': case 'td5': case 'h1': case 'h2': case 'h4': { const o = tdPose(act, this.saT, { drop, fl, turn, hx, L, R, gm }); ({ drop, fl, turn, hx, L, R, gm } = o); break; }
      case 'choke': gm = 'away'; L = [0.08, 1.02, -0.42]; R = [-0.02, 1.12, -0.36]; fl -= 0.03; break;
      case 'throw': { const q = A < 0.4 ? smooth(A / 0.4) : 1 - smooth((A - 0.4) / 0.25); gm = 'away'; R = A < 0.45 ? [0.36, lerp(0.9, 1.4, q), lerp(-0.1, 0.32, q)] : [lerp(0.36, 0.05, smooth((A - 0.45) * 4)), lerp(1.45, 0.75, smooth((A - 0.45) * 3)), -0.45]; L = [-0.24, 1.05, -0.36]; turn = A < 0.45 ? -0.45 * q : 0.35 * (1 - A); break; }
      case 'plate': { const q = Math.sin(A * Math.PI); L = [-0.08, lerp(0.5, 0.92, q), -0.3]; gm = 'relax'; pit = -0.3 * q; break; }
      case 'wake': turn = Math.sin(A * 9) * 0.3 * (1 - A); R = [0.2, 1.3, -0.12]; gm = 'away'; break;
      case 'ride': sit = true; gm = 'away'; hx = Math.sin(t * 5) * 0.015; hy = Math.sin(t * 9) * 0.006; L = [-0.2, 0.5, -0.34]; R = [0.2, 0.5, -0.34]; break;
      case 'rope': { const q = Math.sin(t * 8) * 0.04; gm = 'away'; drop -= 0.03; L = [-0.05, 1.5 + q, -0.2]; R = [0.05, 1.28 - q, -0.22]; fl -= 0.05; break; }
      case 'brace': gm = 'relax'; drop += 0.05 + Math.sin(t * 7) * 0.012; R = [0.3, 1.34, -0.05]; hx = Math.sin(t * 5) * 0.02; break;
      case 'lookup': gm = 'relax'; pit = 0.75; L = [-0.12, 1.42, -0.26]; hz = 0.06; break;
      case 'vent': gm = 'away'; { const q = Math.sin(t * 26) * 0.03; L = [-0.55, 1.2 + q, -0.1]; R = [0.55, 1.2 - q, -0.1]; hy = -0.04; } break;
      case 'hands': { const q = Math.sin(t * 13) * 0.014; gm = 'away'; L = [-0.3, 1.5 + q, -0.06]; R = [0.3, 1.5 - q, -0.06]; hx = Math.sin(t * 17) * 0.008; break; }
      case 'cower': kn = 1; gm = 'away'; drop += 0.16; fl -= 0.16; L = [-0.1, 0.98, -0.2]; R = [0.1, 0.98, -0.2]; hx = Math.sin(t * 19) * 0.012; break;
      case 'zarm': { const q = Math.sin(t * 2.3) * 0.07; gm = 'away'; fl -= 0.14; hz = Math.sin(t * 1.3) * 0.14; hx = Math.sin(t * 2.1) * 0.05; L = [-0.17, 1.1 + q, -0.52]; R = [0.2, 1 - q, -0.5]; break; }
      case 'insp': gm = 'insp'; pit = -0.32; hx = Math.sin(t * 1.15) * 0.04; turn = Math.sin(t * 1.15) * 0.08; break;
      case 'salute': gm = 'relax'; R = [0.2, lerp(0.7, 1.4, smooth(Math.min(1, t % 60))), -0.24]; hy = 0.02; break;
      case 'radio': gm = 'relax'; L = [-0.08, 1.24, -0.22]; hy -= 0.02; break;
      case 'point': gm = 'away'; R = [0.16, 1.02 + Math.sin(t * 6) * 0.02, -0.52]; turn = -0.2; break;
      case 'clap': { const q = Math.abs(Math.sin(t * 9)) * 0.2; gm = 'away'; L = [-0.03 - q, 0.98, -0.4]; R = [0.03 + q, 0.98, -0.4]; drop += 0.02 * q; break; }
      case 'flex': { const q = Math.sin(t * 5) * 0.06; gm = 'away'; L = [-0.4, 1.24 + q, -0.02]; R = [0.4, 1.24 + q, -0.02]; hx = Math.sin(t * 1.6) * 0.06; fl -= 0.03; break; }
      case 'dance': { const b = t * 8.1, k = Math.sin(b), j = Math.sin(b * 0.5); gm = 'away'; drop += 0.07 + Math.abs(k) * 0.08; turn = j * 0.6; hx = j * 0.1; hy = Math.abs(k) * 0.03; const m = Math.floor(t / 3.1) % 3; if (m === 0) { L = [-0.42, 1.1 + k * 0.32, -0.14]; R = [0.42, 1.1 - k * 0.32, -0.14]; } else if (m === 1) { L = [-0.2 + j * 0.3, 0.72, -0.4]; R = [0.2 + j * 0.3, 0.72, -0.4]; } else { L = [-0.36, 0.5, 0.05]; R = [0.3 - j * 0.3, 1.45, -0.1]; } break; }
      case 'robot': { const q = Math.floor(t * 3) % 4, e = smooth((t * 3) % 1 * 2); gm = 'away'; const A0 = [[-0.4, 1.3, -0.1], [-0.4, 0.7, -0.35], [-0.15, 1, -0.4], [-0.45, 1, 0]], B0 = [[0.4, 0.7, -0.35], [0.4, 1.3, -0.1], [0.45, 1, 0], [0.15, 1, -0.4]], p1 = (q + 3) % 4; L = [0, 1, 2].map((i) => lerp(A0[p1][i], A0[q][i], e)); R = [0, 1, 2].map((i) => lerp(B0[p1][i], B0[q][i], e)); turn = (q % 2 ? 0.4 : -0.4) * e; break; }
      case 'guitar': { const q = Math.sin(t * 15) * 0.12; gm = 'away'; drop += 0.08 + Math.abs(Math.sin(t * 4)) * 0.05; L = [-0.42, 0.98 + Math.sin(t * 3) * 0.05, -0.24]; R = [0.12, 0.62 + q, -0.34]; hz = Math.sin(t * 8) * 0.06; fl -= 0.06; break; }
      case 'bowl': { const q = smooth(Math.sin(t * 1.5) * 1.5); gm = 'away'; fl += 0.3 * q; drop += 0.05 * q; L = [-0.3 - 0.1 * q, 0.7, 0.1]; R = [0.05, 0.75, -0.3]; pit = -0.5 * q; break; }
      case 'spin': turn = (t * 9) % TAU; gm = 'away'; L = [-0.5, 1.15, 0]; R = [0.5, 1.15, 0]; hy = Math.abs(Math.sin(t * 9)) * 0.04; break;
      case 'chicken': { const q = Math.sin(t * 10) * 0.1; gm = 'away'; drop += 0.14 + Math.sin(t * 5) * 0.03; L = [-0.3, 0.9 + q, 0.02]; R = [0.3, 0.9 + q, 0.02]; hz = Math.sin(t * 5) * -0.12; fl -= 0.08; break; }
      case 'kick': { const q = Math.max(0, Math.sin(t * 6)); gm = 'away'; L = [-0.4, 1.0, 0]; R = [0.4, 1.0, 0]; drop -= 0.02 * q; fl += 0.05 * q; break; }
      case 'sitd': sit = true; gm = 'away'; L = [-0.3, 0.2, 0.15]; R = [0.3, 0.2, 0.15]; hx = Math.sin(t) * 0.03; break;
      case 'swim': { const f = t * 6; gm = 'away'; fl -= 0.2; drop += 0.06; L = [-0.25, 1.1 + Math.sin(f) * 0.4, -0.3 - Math.cos(f) * 0.25]; R = [0.25, 1.1 - Math.sin(f) * 0.4, -0.3 + Math.cos(f) * 0.25]; break; }
      case 'moon': { gm = 'away'; const q = Math.sin(t * 4); L = [-0.3, 0.6, q * 0.15]; R = [0.3, 0.6, -q * 0.15]; drop += 0.03 + Math.abs(q) * 0.03; fl += 0.08; break; }
      case 'pushup': case 'worm': gm = 'away'; break;
      case 'carry': gm = 'away'; fl += 0.09; drop += 0.05; L = [-0.13, 0.66, -0.36]; R = [0.17, 0.66, -0.36]; hz = 0.02; break;
      case 'cut': gm = 'away'; { const q = Math.abs(Math.sin(t * 5)) * 0.07; L = [-0.05 - q, 0.84, -0.44]; R = [0.05 + q, 0.84, -0.44]; } kn = 1; break;
      case 'pick': kn = 1; drop += 0.15; gm = 'away'; { const j = Math.sin(t * 21); L = [-0.07, 0.66, -0.42]; R = [0.09 + j * 0.022, 0.68 + Math.sin(t * 7) * 0.035, -0.43]; hx = 0.07 + Math.sin(t * 1.7) * 0.03; hz = -0.05; pit = -0.25; } break;
      case 'plant': kn = 1; drop += 0.15; gm = 'away'; { const press = Math.max(0, Math.sin(t * 6)); L = [-0.13, 0.66, -0.4 - press * 0.08]; R = [0.13 - Math.max(0, Math.sin(t * 2.2)) * 0.08, 0.66 + Math.sin(t * 17) * 0.02, -0.4 - press * 0.1]; hz = -0.04; pit = -0.3; fl -= 0.04 * press; } break;
      case 'cheer': gm = 'away'; L = [-0.38, 1.5 + Math.sin(t * 9) * 0.08, -0.05]; R = [0.38, 1.5 + Math.cos(t * 9) * 0.08, -0.05]; break;
    }
    this.kneel = damp(this.kneel, kn, 9, dt); this.drop = damp(this.drop, drop + this.kneel * 0.16, 12, dt); drop = this.drop; const sq = this.air * 0.05;
    this.flinV.addScaledVector(this.flin, -150 * dt); this.flinV.multiplyScalar(Math.exp(-11 * dt)); this.flin.addScaledVector(this.flinV, dt); this.flin.clampLength(0, 0.2);
    if (sit) { P[PV].set(0, 0.25, 0.06); P[SL].set(-0.24, 0.67, 0.12); P[SR].set(0.24, 0.67, 0.12); P[H].set(hx, 1.02 + hy, -0.02 + hz); P[LF].set(-0.2, 0.09, -0.36); P[RF].set(0.2, 0.09, -0.34); this.fp[0] = this.fp[1] = 0.5; }
    else {
      const ct = Math.cos(turn), sn = Math.sin(turn);
      P[PV].set(sway + lnx * 0.25, 0.5 - drop + bob - sq, fl * 0.22 + lnz * 0.25);
      const top = 0.93 - drop * 1.32 + bob + br, sx = lnx * 1.1 + lx * fl * -0.5 * mv, sz = fl + lnz * 1.1;
      P[SL].set(-0.24 * ct + sx, top + sway * 0.25, sz + tw + 0.24 * sn); P[SR].set(0.24 * ct + sx, top - sway * 0.25, sz - tw - 0.24 * sn); P[H].set(sx * 1.3 - sway * 0.4 + hx, 1.29 - drop * 1.45 + bob * 0.7 + br * 1.3 + hy, sz * 1.28 + hz);
      for (let i = 0; i < 2; i++) {   // planted foot slides back with the ground, swinging foot arcs forward
        let q = (this.ph / TAU + i * 0.5) % 1, al, up, pt; if (q < st) { al = lerp(half, -half, q / st); up = 0; pt = lerp(0.3, -0.35, q / st) * mv; } else { q = (q - st) / (1 - st); al = lerp(-half, half, smooth(q)); up = Math.sin(q * Math.PI) * lift; pt = lerp(-0.8, 0.35, q) * mv; }
        const side = i ? 1 : -1, w = 0.135 + cr * 0.04; let fx = side * w + lx * al, fz = lz * al, fy = 0.09 + up; if (this.air > 0.02) { fy += this.air * (i ? 0.2 : 0.08); fz += this.air * (i ? 0.12 : -0.14); pt -= this.air * 0.5; } if (cr > 0.1 && mv < 0.5) fz += (i ? 0.13 : -0.13) * cr * (1 - mv); if (this.kneel > 0.05) { fz += (i ? 0.2 : -0.16) * this.kneel; if (i) pt -= 0.9 * this.kneel; } if (act === 'climb') { fy = 0.22 + (i ? 1 : -1) * Math.sin(s.pos.y * 6.5) * 0.14; fz = -0.2; pt = 0; }
        P[LF + i].set(fx, fy, fz); this.fp[i] = pt;
      }
    }
    // sliding: hips on the deck, boots first. Diving: flat out like a keeper. Both point where you are going, not where you look
    if (this.sl > 0.01 || this.dv > 0.01) {
      if (Math.hypot(v.x, v.z) > 0.8) { this.mdx = lx; this.mdz = lz; } const dx = this.mdx ?? 0, dz = this.mdz ?? -1, sx2 = -dz, sz2 = dx, put = (i, k, f, y, q) => { P[i].x = lerp(P[i].x, dx * f + sx2 * q, k); P[i].y = lerp(P[i].y, y, k); P[i].z = lerp(P[i].z, dz * f + sz2 * q, k); };
      const f2 = dz < 0.2 ? 1 : -1, sh = (i, k, f, y, q) => { P[i].x = lerp(P[i].x, dx * f + q, k); P[i].y = lerp(P[i].y, y, k); P[i].z = lerp(P[i].z, dz * f, k); }; let k = this.sl; const j = Math.sin(t * 38) * 0.012 * k;
      if (k > 0.01) { put(PV, k, 0.02, 0.24 + j, 0); sh(SL, k, -0.27 * f2 * f2, 0.6, -0.24); sh(SR, k, -0.27, 0.56, 0.24); sh(H, k, -0.2, 0.96 + j, 0); put(LF, k, 0.72, 0.13 + j, -0.12); put(RF, k, 0.34, 0.24, 0.17); this.fp[0] = lerp(this.fp[0], 1.1, k); this.fp[1] = lerp(this.fp[1], 0.5, k); } k = this.dv;
      if (k > 0.01) { put(PV, k, -0.02, 0.33, 0); sh(SL, k, 0.4, 0.42, -0.24); sh(SR, k, 0.4, 0.4, 0.24); sh(H, k, 0.72, 0.56, 0); put(LF, k, -0.5, 0.3 + Math.sin(t * 16) * 0.07 * this.air, -0.14); put(RF, k, -0.48, 0.24 - Math.sin(t * 16) * 0.07 * this.air, 0.15); this.fp[0] = this.fp[1] = lerp(this.fp[0], -1.3, k); }
    }
    // falling out of a plane: belly down like a starfish. Under a parachute: hanging from two straps, legs swinging
    if (act === 'fall') { const w = Math.sin(t * 17) * 0.025, q = Math.sin(t * 13) * 0.03; P[PV].set(0, 0.62, 0.1); P[SL].set(-0.24, 0.66, -0.34); P[SR].set(0.24, 0.66, -0.34); P[H].set(0, 0.84, -0.66); L = [-0.62, 0.86 + w, -0.5]; R = [0.62, 0.86 - w, -0.5]; P[LF].set(-0.3, 0.82 + q, 0.5); P[RF].set(0.3, 0.82 - q, 0.5); this.fp[0] = this.fp[1] = -1.4; gm = 'away'; }
    if (act === 'chute') { const w = Math.sin(t * 2.1) * 0.07; P[PV].set(w * 0.4, 0.52, 0.02); P[LF].set(-0.13 + w, 0.13, -0.16 + Math.sin(t * 2.6) * 0.09); P[RF].set(0.13 + w, 0.13, -0.05 - Math.sin(t * 2.6) * 0.09); this.fp[0] = this.fp[1] = -0.5; L = [-0.27, 1.62, 0]; R = [0.27, 1.62, 0]; gm = 'away'; }
    if (act === 'lie') { P[PV].set(0, 0.24, 0.1); P[SL].set(-0.24, 0.26, -0.36); P[SR].set(0.24, 0.26, -0.36); P[H].set(0, 0.4, -0.72); P[LF].set(-0.12, 0.2, 0.52); P[RF].set(0.12, 0.2, 0.5); this.fp[0] = this.fp[1] = 1.2; L = [-0.14, 0.44, -0.05]; R = [0.14, 0.44, -0.05]; gm = 'away'; }
    if (act === 'pushup' || act === 'worm') { const q = act === 'pushup' ? (Math.sin(t * 5) + 1) / 2 : 0, wv = (i) => (act === 'worm' ? Math.max(0, Math.sin(t * 7 - i * 1.3)) * 0.34 : 0); P[PV].set(0, 0.26 + q * 0.14 + wv(1), 0.1); P[SL].set(-0.24, 0.24 + q * 0.26 + wv(0), -0.36); P[SR].set(0.24, 0.24 + q * 0.26 + wv(0), -0.36); P[H].set(0, 0.34 + q * 0.3 + wv(-0.5), -0.68); P[LF].set(-0.12, 0.12 + wv(2), 0.52); P[RF].set(0.12, 0.12 + wv(2), 0.52); this.fp[0] = this.fp[1] = -1.2; L = [-0.34, 0.06, -0.42]; R = [0.34, 0.06, -0.42]; }
    if (act === 'kick') { const q = Math.sin(t * 6), i = q > 0 ? LF : RF, k2 = Math.abs(q); P[i].y += k2 * 0.62; P[i].z -= k2 * 0.5; } if (act === 'moon') { const q = Math.sin(t * 4); P[LF].z += q * 0.16; P[RF].z -= q * 0.16; this.fp[0] = q > 0 ? -0.7 : 0; this.fp[1] = q > 0 ? 0 : -0.7; }
    if (s.sh === 2 && !act) { L = [-0.12, 0.86 - drop, -0.44]; }
    for (const i of [SL, SR]) { P[i].x += this.flin.x * cy - this.flin.z * sy; P[i].z += this.flin.x * sy + this.flin.z * cy; }
    const ln = act && act !== 'smoke' ? 0 : s.ln || 0; if (Math.abs(ln) > 0.01 && !sit) { P[PV].x += ln * 0.07; for (const i of [SL, SR, H]) { const y = P[i].y - 0.45, x = P[i].x, a = -ln * 0.32, ca = Math.cos(a), sa = Math.sin(a); P[i].x = x * ca - y * sa + ln * 0.08; P[i].y = 0.45 + x * sa + y * ca; } }
    // weapon and hands
    const mid = _d.addVectors(P[SL], P[SR]).multiplyScalar(0.5), W = this.gm; let gx = 0.12, gy = -0.12, gz = -0.24, gr = [pit - 0.2, 0.12, 0];
    if (W && !this.mel) {
      if (this.pis) { [gx, gy, gz] = gm === 'aim' ? [0.05, 0.09, -0.42] : gm === 'sprint' ? [0.26, -0.2, -0.14] : gm === 'relax' ? [0.18, -0.34, -0.16] : [0.08, -0.06, -0.36]; gr = gm === 'aim' ? [pit, 0, 0] : gm === 'relax' ? [-1.1, 0.2, 0] : [pit - (gm === 'sprint' ? -0.7 : 0.35), 0.1, 0]; }
      else if (gm === 'aim') { [gx, gy, gz] = [0.13, 0.08, -0.2]; gr = [pit, 0, 0]; } else if (gm === 'relax') { [gx, gy, gz] = [0.1, -0.24, -0.22]; gr = [-0.5, 0.85, 0.15]; } else if (gm === 'shoulder') { [gx, gy, gz] = [0.2, -0.22, -0.16]; gr = [1.28, 0, -0.12]; }
      else if (gm === 'sprint') { [gx, gy, gz] = [0.06 + Math.sin(this.ph) * 0.04, -0.1 + Math.abs(Math.cos(this.ph)) * 0.03, -0.26]; gr = [0.35, 0.95 + Math.sin(this.ph) * 0.1, -0.25]; } else if (gm === 'poke') { const q = Math.max(0, Math.sin(t * 6)); [gx, gy, gz] = [0.12, -0.1, -0.2 - q * 0.24]; gr = [-0.5, 0.05, 0]; } else if (gm === 'insp') { const q = Math.sin(t * 1.15), v2 = Math.sin(t * 0.58); [gx, gy, gz] = [0.0 + q * 0.03, 0.02 + v2 * 0.03, -0.34]; gr = [0.25 + v2 * 0.35, 0.95 + q * 0.5, -0.35 + q * 0.5]; }
      gr[2] -= ln * 0.32; const away = gm === 'away'; if (away !== this.gaway) { this.gaway = away; } if (s.rel > 0) { gr[0] += Math.sin(s.rel * Math.PI) * 0.35; gr[2] += Math.sin(s.rel * Math.PI) * 0.4; gz += 0.06; }
      if (away) { gx = 0.05; gy = -0.08; gz = 0.24; gr = [1.1, Math.PI / 2 + 0.2, 0]; } if (this.swing > 0) { const q = Math.sin((1 - this.swing) * Math.PI); gz -= q * 0.3; gr[2] += q * 0.8; gr[1] += q * 0.5; }
      this.gp.lerp(_a.set(mid.x + gx, mid.y + gy, mid.z + gz), 1 - Math.exp(-(away ? 9 : 16) * dt)); this.gq.slerp(eul(gr[0], gr[1], gr[2]), 1 - Math.exp(-14 * dt));
      const gs = this.pis ? 1.35 : 1.12; if (!R) { _a.set(...W.rh).multiplyScalar(gs).applyQuaternion(this.gq).add(this.gp); R = [_a.x, _a.y, _a.z]; this.hr.set(...R); } if (!L && gm !== 'shoulder') { _a.set(...W.lh).multiplyScalar(gs).applyQuaternion(this.gq).add(this.gp); if (s.rel > 0) { const q = s.rel; _a.lerp(_b.set(mid.x - 0.2, mid.y - 0.5, mid.z - 0.1), smooth(Math.sin(clamp((q - 0.12) / 0.45) * Math.PI) * 1.4)); } L = [_a.x, _a.y, _a.z]; if (s.rel <= 0 || !s.rel) this.hl.lerp(_a, 1 - Math.exp(-30 * dt)); }
    } else if (this.mel) { const k = this.swing > 0 ? 1 - this.swing : 0, q = k < 0.35 ? smooth(k / 0.35) : 1 - smooth((k - 0.35) / 0.65), wind = this.swing > 0 && k < 0.18 ? k / 0.18 : 0; if (!R && gm !== 'away') { R = this.swing > 0 ? [lerp(0.4, -0.22, q), mid.y + lerp(0.05, -0.12, q) + wind * 0.25, lerp(-0.12, -0.44, Math.sin(q * Math.PI * 0.6))] : gm === 'sprint' ? [0.36, mid.y - 0.12 + Math.cos(this.ph) * 0.06, -0.1 + Math.sin(this.ph) * 0.24 * mv] : [0.36, mid.y - 0.1, -0.24]; } this.sw = q; }
    if (!L) L = [-0.36, mid.y - 0.36 + Math.abs(Math.sin(this.ph)) * 0.05 * mv, mid.z - 0.04 - Math.sin(this.ph) * (0.16 + run * 0.12) * mv]; if (!R) R = [0.36, mid.y - 0.36 + Math.abs(Math.sin(this.ph)) * 0.05 * mv, mid.z - 0.04 + Math.sin(this.ph) * (0.16 + run * 0.12) * mv];
    const hk = 1 - Math.exp(-(act === 'throw' || this.swing > 0 ? 34 : 17) * dt); this.hl.lerp(_a.set(...L), hk); this.hr.lerp(_a.set(...R), hk); P[LH].copy(this.hl); P[RH].copy(this.hr);
    // springy head
    this.wobV.x += -ax * 0.32 - this.wob.x * 130 * dt; this.wobV.z += -az * 0.32 - this.wob.z * 130 * dt; this.wobV.multiplyScalar(Math.exp(-7 * dt)); this.wob.addScaledVector(this.wobV, dt); this.wob.clampLength(0, 0.17);
    for (const p of P) { const x = p.x, z = p.z; p.set(x * cy + z * sy + s.pos.x, p.y + s.pos.y, -x * sy + z * cy + s.pos.z); } P[H].add(this.wob).addScaledVector(this.flin, 1.5); this.yaw = s.yaw; (this.base ||= V()).copy(s.pos);
    if (this.blend > 0) { this.blend = Math.max(0, this.blend - dt * 1.9); const k = smooth(this.blend); for (let i = 0; i < 8; i++) P[i].lerp(this.from[i], k); }
    this.pitch = pit; this.shOn = s.sh || 0;
  }
  limb(bu, bf, A, B, l1, l2, pole, ref) {
    _a.subVectors(B, A); let d = _a.length() || 0.001; _a.divideScalar(d); d = Math.min(d, (l1 + l2) * 0.998); const k = clamp((l1 * l1 - l2 * l2 + d * d) / (2 * d), 0, l1), h = Math.sqrt(Math.max(0, l1 * l1 - k * k)); _b.copy(pole).addScaledVector(_a, -pole.dot(_a)); if (_b.lengthSq() < 1e-6) _b.copy(ref); _b.normalize();
    const M = _f.copy(A).addScaledVector(_a, k).addScaledVector(_b, h).clone(), E = _a.multiplyScalar(d).add(A).clone(); this.bone(bu, A, M, ref); this.bone(bf, M, E, ref); return E;
  }
  bone(i, a, b, ref) { const y = V().subVectors(a, b).normalize(), x = V().crossVectors(y, ref).normalize(), z = V().crossVectors(x, y); this.bones[i].matrixWorld.makeBasis(x, y, z).setPosition(a); }
  skin(dt) {
    const P = this.pts, R = V().subVectors(P[SR], P[SL]).normalize(), mid = V().addVectors(P[SL], P[SR]).multiplyScalar(0.5), U = V().subVectors(mid, P[PV]).normalize(), K = V().crossVectors(R, U).normalize(); U.crossVectors(K, R); _m.makeBasis(R, U, K); _q2.setFromRotationMatrix(_m);
    const c = V().lerpVectors(P[PV], mid, 0.54); this.bones[0].matrixWorld.compose(c, _q2, ONE); this.chest.position.copy(c); this.chest.quaternion.copy(_q2);
    const up = V().subVectors(P[H], mid).normalize(), b2 = V().crossVectors(R, up).normalize(), rx = V().crossVectors(up, b2); _m.makeBasis(rx, up, b2); this.head.quaternion.setFromRotationMatrix(_m); if (!this.rag) { this.head.rotateY(this.headYaw); this.head.rotateX(clamp(this.pitch || 0, -0.8, 0.8) * 0.75); } this.head.position.copy(P[H]); { const hk = this.headK || 1; this.head.scale.setScalar(hk); this.bones[1].matrixWorld.compose(P[H], this.head.quaternion, hk === 1 ? ONE : _hk.setScalar(hk)); }
    const pole = V(); for (const [s, h, u, f, q] of [[SL, LH, 2, 3, -1], [SR, RH, 4, 5, 1]]) { pole.copy(U).multiplyScalar(-0.9).addScaledVector(K, 0.3).addScaledVector(R, q * 0.6); this.limb(u, f, P[s], P[h], 0.24, 0.25, pole, K); }
    for (const [ft, u, f, b, q] of [[LF, 6, 7, 10, -1], [RF, 8, 9, 11, 1]]) { const hip = V().copy(P[PV]).addScaledVector(R, q * 0.115).addScaledVector(U, -0.05); pole.copy(K).multiplyScalar(-1).addScaledVector(R, q * 0.25); const E = this.limb(u, f, hip, P[ft], 0.21, 0.22, pole, K); if (this.rag) { this.bones[b].matrixWorld.copy(this.bones[f].matrixWorld).setPosition(E); } else { eul(this.fp[q > 0 ? 1 : 0], this.yaw + (q > 0 ? -0.12 : 0.12), 0); this.bones[b].matrixWorld.compose(E, _q, ONE); } }
    if (this.scale !== 1) { /* bodies share one size so ragdolls stay stable */ }
    if (this.wpn) {
      const gs = this.pis ? 1.35 : this.mel ? 1.1 : 1.12; this.gun.scale.setScalar(gs);
      if (this.rag) { this.gun.position.copy(P[RH]); this.gun.quaternion.copy(_q2); } else if (this.mel) { this.gun.position.copy(P[RH]); this.gun.quaternion.copy(_q2).multiply(this.gaway || this.act === 'climb' ? eul(1.4, 0, 0) : eul(lerp(0.95, -0.15, this.sw || 0), lerp(0, 1.1, this.sw || 0), lerp(0, 1.35, this.sw || 0))); }
      else { eul(0, this.yaw, 0); this.gun.quaternion.copy(_q).multiply(this.gq); this.gun.position.copy(this.gp).applyQuaternion(_q).add(this.base); }
    }
    // a borrowed boiler door, held up in front or slung on the back
    if (this.shOn || this.shM) { if (!this.shM) { this.shM = new THREE.Mesh(shieldGeo(), MAT.prop); this.shM.castShadow = true; this.g.add(this.shM); } this.shM.visible = !!this.shOn && !this.rag; if (this.shOn === 2) { eul(-0.04, this.yaw, 0); this.shM.quaternion.copy(_q); this.shM.position.copy(P[LH]).add(_a.set(0.1, 0, -0.1).applyQuaternion(_q)); } else if (this.shOn) { this.shM.quaternion.copy(_q2); this.shM.rotateY(Math.PI); this.shM.position.copy(c).add(_a.set(0, 0, 0.32).applyQuaternion(_q2)); } }
    // googly pupils slosh about
    const w = V().subVectors(P[H], this.lastH || P[H]); (this.lastH ||= V()).copy(P[H]); const inv = _q3.copy(this.head.quaternion).invert(); w.applyQuaternion(inv); if ((this.lookT -= dt) < 0) { this.lookT = rand(0.5, 2.4); this.lookO = [rand(-0.03, 0.03), rand(-0.02, 0.025)]; this.blink = Math.random() < 0.5 ? 0.12 : 0; } this.blink = (this.blink || 0) - dt;
    const g = _c.set(0, this.rag ? -0.035 : 0, 0).applyQuaternion(inv), tx = (this.rag ? 0 : this.lookO[0]) + g.x, ty = (this.rag ? 0 : this.lookO[1]) + g.y; this.pupV.x += (tx - this.pup.x) * 160 * dt - w.x * 1.3; this.pupV.y += (ty - this.pup.y) * 160 * dt - w.y * 1.3; this.pupV.multiplyScalar(Math.exp(-6 * dt)); this.pup.addScaledVector(this.pupV, dt); this.pup.x = clamp(this.pup.x, -0.034, 0.034); this.pup.y = clamp(this.pup.y, -0.03, 0.03); this.pupils.position.set(this.pup.x, this.pup.y, 0);
    const mo = this.sleep === 2 ? 5 : this.sleep === 1 ? 6 : this.rag ? 4 : this.talk > 0.55 ? 3 : this.talk > 0.14 && Math.sin(this.t * 19) > -0.2 ? 2 : this.blink > 0 ? 1 : this.mood ? 7 : 0; if (mo !== this.moodNow) { this.moodNow = mo; this.faceM.geometry = faceGeo(this.face, mo); } this.pupils.visible = mo !== 5 && mo !== 6 && mo !== 1 && this.near !== false; if (this.outfit === 'heavy' && this.hatM.visible) { this.pupils.visible = false; this.faceM.visible = false; } else this.faceM.visible = true;
    this.swing = Math.max(0, this.swing - dt * 2.7);
  }
}
const ACTLEN = { throw: 0.75, plate: 1.2, wake: 1.4 };
// where a bullet hits a character, if it does
function rayChar(o, d, c, max) {
  if (c.ball) { let q = null; for (const [p, r] of c.ball) { _a.subVectors(p, o); const b = _a.dot(d); if (b < 0) continue; const s = _a.lengthSq() - b * b; if (s > r * r) continue; const t = b - Math.sqrt(r * r - s); if (t > 0 && t < max && (!q || t < q.t)) q = { t, head: false }; } return q; }
  let best = null; const sph = (p, r, head) => { _a.subVectors(p, o); const b = _a.dot(d); if (b < 0) return; const q = _a.lengthSq() - b * b; if (q > r * r) return; const t = b - Math.sqrt(r * r - q); if (t < max && (!best || t < best.t)) best = { t, head }; };
  sph(c.pts[H], 0.43 * (c.headK || 1), true); sph(_b.addVectors(c.pts[SL], c.pts[SR]).multiplyScalar(0.5).clone(), 0.32, false); sph(c.pts[PV], 0.32, false); sph(_b.lerpVectors(c.pts[PV], c.pts[LF], 0.6).clone(), 0.17, false); sph(_b.lerpVectors(c.pts[PV], c.pts[RF], 0.6).clone(), 0.17, false); return best;
}

// ===== Chickens. They live here. They tell on you. =====
const birdGeo = () => cached('bird', () => { const b = new Build(5); b.t(TX.leaf).wedge(0, 0.22, 0.02, 0.2, 0.3, 0.24, 0.36, 0.2, '#fff4dc').wedge(0, 0.33, 0.22, 0.05, 0.05, 0.14, 0.12, 0.2, '#e8d6a4', { rx: -0.6 }).t(TX.flat).box(0, 0.42, -0.16, 0.13, 0.17, 0.13, '#fff4dc').box(0, 0.41, -0.25, 0.05, 0.05, 0.08, '#f2a52a').box(0, 0.53, -0.16, 0.035, 0.08, 0.12, '#d9402b').box(0, 0.35, -0.24, 0.03, 0.06, 0.03, '#d9402b'); for (const s of [-1, 1]) b.box(s * 0.068, 0.45, -0.18, 0.012, 0.035, 0.035, INK).box(s * 0.13, 0.24, 0.03, 0.03, 0.13, 0.24, '#e8d6a4').box(s * 0.05, 0.06, 0, 0.022, 0.12, 0.022, '#f2a52a').box(s * 0.05, 0.01, -0.03, 0.07, 0.02, 0.1, '#f2a52a'); return b.geo(); });
