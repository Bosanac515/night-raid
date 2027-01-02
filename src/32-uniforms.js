// ===== What the other side wears: made for each place and year. Armies carry their flag, gangs and armed groups wear their own clothes and no flag =====
Object.assign(HATS, {
  fedora: (b, c) => { b.t(TX.cloth).cyl(0, 0.34, 0.03, 0.3, 0.37, 0.3, c, { seg: 9 }).cyl(0, 0.2, 0.02, 0.6, 0.56, 0.045, c, { seg: 12 }).cyl(0, 0.24, 0.03, 0.385, 0.385, 0.08, '#20243f', { seg: 9 }).box(0, 0.49, 0.03, 0.1, 0.04, 0.4, '#20243f'); },
  capf: (b, c) => { b.t(TX.cloth).cyl(0, 0.27, 0.03, 0.36, 0.41, 0.22, c, { seg: 8 }).cyl(0, 0.385, 0.03, 0.3, 0.36, 0.05, c, { seg: 8 }).t(TX.leather).box(0, 0.14, -0.44, 0.44, 0.045, 0.2, '#3a2c20', { rx: 0.25 }); },
  capb: (b, c) => { b.t(TX.cloth).add(new THREE.SphereGeometry(0.41, 9, 5, 0, TAU, 0, Math.PI / 2), c, mat4(0, 0.1, 0.03, { sy: 0.85 })).box(0, 0.13, -0.5, 0.46, 0.045, 0.32, c, { rx: 0.14 }); },
  helm: (b, c) => { const d = '#' + new THREE.Color(c).multiplyScalar(0.72).getHexString(); b.t(TX.metal).add(new THREE.SphereGeometry(0.44, 9, 5, 0, TAU, 0, Math.PI / 2), c, mat4(0, 0.09, 0.03, { sy: 0.9 })).cyl(0, 0.1, 0.02, 0.45, 0.5, 0.07, d, { seg: 9 }).t(TX.leather).cyl(0, 0.19, 0.03, 0.442, 0.452, 0.05, '#4a3424', { seg: 9 }); },
  helmd: (b, c) => { const d = '#' + new THREE.Color(c).multiplyScalar(0.75).getHexString(); b.t(TX.metal).add(new THREE.SphereGeometry(0.45, 9, 5, 0, TAU, 0, Math.PI / 2), c, mat4(0, 0.1, 0.03, { sy: 0.88 })).wedge(0, 0.03, 0.14, 1, 0.95, 0.72, 0.7, 0.16, d); },
  pith: (b, c) => { const d = '#' + new THREE.Color(c).multiplyScalar(0.8).getHexString(); b.t(TX.cloth).add(new THREE.SphereGeometry(0.4, 9, 5, 0, TAU, 0, Math.PI / 2), c, mat4(0, 0.16, 0.02, { sy: 0.95 })).cyl(0, 0.15, 0.02, 0.42, 0.62, 0.1, c, { seg: 11 }).cyl(0, 0.22, 0.02, 0.405, 0.42, 0.07, d, { seg: 9 }).ball(0, 0.55, 0.02, 0.05, d, { det: 0 }); },
  beret: (b, c) => { b.t(TX.cloth).cyl(0.08, 0.28, 0.02, 0.5, 0.42, 0.13, c, { seg: 10, rz: -0.14 }).cyl(0, 0.18, 0.02, 0.4, 0.41, 0.07, '#241a22', { seg: 9 }).t(TX.metal).box(-0.14, 0.26, -0.43, 0.09, 0.1, 0.03, '#ffd35c'); },
  offc: (b, c) => { b.t(TX.cloth).cyl(0, 0.31, 0.02, 0.51, 0.4, 0.16, c, { seg: 9 }).t(TX.leather).cyl(0, 0.18, 0.02, 0.415, 0.42, 0.1, '#241a22', { seg: 9 }).box(0, 0.13, -0.45, 0.5, 0.04, 0.24, '#14101a', { rx: 0.4 }).t(TX.metal).box(0, 0.3, -0.46, 0.12, 0.12, 0.03, '#ffd35c'); },
  beanie: (b, c) => { b.t(TX.stripe).add(new THREE.SphereGeometry(0.41, 9, 5, 0, TAU, 0, Math.PI / 2), c, mat4(0, 0.08, 0.03, { sy: 0.95 })).cyl(0, 0.12, 0.03, 0.43, 0.435, 0.12, c, { seg: 9 }); },
  band: (b, c) => { b.t(TX.cloth).cyl(0, 0.12, 0.02, 0.415, 0.42, 0.1, c, { seg: 9 }).box(0.1, 0.05, 0.46, 0.07, 0.24, 0.03, c, { rz: 0.3 }).box(-0.03, 0.03, 0.46, 0.07, 0.28, 0.03, c, { rz: -0.2 }); },
});
// little cloth flags, drawn flat: [x, y, w, h, colour] on a 1 x 1 patch. F is the front, and every patch has a dark stitched edge
const FLAGS = {
  jp: [[0, 0, 1, 1, '#fdfaf0'], [0, 0, 0.42, 0.6, '#d8203a']],
  vn: [[0, 0, 1, 1, '#d8202a'], [0, 0.04, 0.14, 0.52, '#ffd92e'], [0, 0.08, 0.4, 0.16, '#ffd92e'], [0.09, -0.16, 0.12, 0.24, '#ffd92e'], [-0.09, -0.16, 0.12, 0.24, '#ffd92e']],
  ir: [[0, 0.33, 1, 0.34, '#239f40'], [0, 0, 1, 0.34, '#ffffff'], [0, -0.33, 1, 0.34, '#da0000']],
  gd: [[0, 0, 1, 1, '#ce1126'], [0, 0, 0.78, 0.66, '#fcd116'], [-0.27, 0, 0.24, 0.5, '#007a5e'], [0.27, 0, 0.24, 0.5, '#007a5e'], [0, 0, 0.24, 0.34, '#ce1126']],
  pa: [[-0.25, 0.25, 0.5, 0.5, '#ffffff'], [0.25, 0.25, 0.5, 0.5, '#d21034'], [-0.25, -0.25, 0.5, 0.5, '#005293'], [0.25, -0.25, 0.5, 0.5, '#ffffff'], [-0.25, 0.25, 0.16, 0.22, '#005293'], [0.25, -0.25, 0.16, 0.22, '#d21034']],
  iq: [[0, 0.33, 1, 0.34, '#ce1126'], [0, 0, 1, 0.34, '#ffffff'], [0, -0.33, 1, 0.34, '#16130f'], [-0.28, 0, 0.13, 0.2, '#007a3d'], [0, 0, 0.13, 0.2, '#007a3d'], [0.28, 0, 0.13, 0.2, '#007a3d']],
  ve: [[0, 0.33, 1, 0.34, '#ffcc00'], [0, 0, 1, 0.34, '#00247d'], [0, -0.33, 1, 0.34, '#cf142b'], [-0.24, -0.02, 0.07, 0.1, '#ffffff'], [-0.09, 0.06, 0.07, 0.1, '#ffffff'], [0.09, 0.06, 0.07, 0.1, '#ffffff'], [0.24, -0.02, 0.07, 0.1, '#ffffff']],
};
function patchAt(b, f, x, y, z, w, h, side) {   // side 0 faces forward, -1 and 1 face out from that arm
  const box = (px, py, pw, ph, d, c) => (side ? b.box(x + side * d, y + py * h, z + px * w, 0.008, ph * h, pw * w, c, { jit: 0 }) : b.box(x - px * w, y + py * h, z - d, pw * w, ph * h, 0.008, c, { jit: 0 })); b.t(TX.flat); box(0, 0, 1.18, 1.26, -0.003, '#1a1440'); FLAGS[f].forEach((q, i) => box(q[0], q[1], q[2], q[3], 0.002 + i * 0.0022, q[4]));
}
// one line each: [shirt, trousers, hat, hat colour, kit, cloth pattern]
const J = { flag: 'jp', grunt: ['#c9a55a', '#b08a44', 'capf', '#c9a55a', 'belt'], vet: ['#b98f45', '#96713a', 'helm', '#8a7a3c', 'vet'], officer: ['#a98a4a', '#5f4a2a', 'offc', '#a98a4a', 'coat'], sniper: ['#8f9a4a', '#6f7438', 'leafy', '#8f9a4a', 'net'] };
const P = { flag: 'pa', grunt: ['#5f8a4a', '#4f7440', 'capf', '#4f7440', 'belt'], vet: ['#4f7a42', '#3f6238', 'helm', '#4a6a3a', 'vet'], officer: ['#6a7a52', '#3a4a36', 'beret', '#b3321f', 'coat'], sniper: ['#6f8a42', '#4c6034', 'capb', '#4f6a38', 'net'] };
const UNIS = {
  camp: J, makin: J, losbanos: J,
  hoc: { grunt: ['#8a9a8a', '#76857a', 'helmd', '#6f7f74', 'belt'], vet: ['#76877c', '#5f6e66', 'helmd', '#57665e', 'vet'], officer: ['#7f8f88', '#4f5c58', 'offc', '#7f8f88', 'coat'], sniper: ['#86925a', '#5f6a44', 'leafy', '#86925a', 'net'] },
  sontay: { flag: 'vn', grunt: ['#6f9a4f', '#62894a', 'pith', '#7fa85a', 'belt'], vet: ['#5f8a48', '#4f7540', 'pith', '#6a9450', 'vet'], officer: ['#84a860', '#52743f', 'offc', '#6f9a4f', 'coat'], sniper: ['#7a9a46', '#566e38', 'leafy', '#7a9a46', 'net'] },
  kohtang: { grunt: ['#3c3b4c', '#33323f', 'capb', '#3c3b4c', 'belt'], vet: ['#35343f', '#2b2a35', 'band', '#d8384a', 'vet'], officer: ['#4a4656', '#33323f', 'capf', '#4a4656', 'coat'], sniper: ['#4a5340', '#33392e', 'straw', '#4a5340', 'net'] },
  iran: { flag: 'ir', grunt: ['#d2b070', '#b8955a', 'helm', '#c2a060', 'belt'], vet: ['#bf9a58', '#9c7c48', 'helm', '#a8884c', 'vet'], officer: ['#9aa070', '#66704c', 'beret', '#3f7a4a', 'coat'], sniper: ['#cdb37c', '#9a8556', 'capb', '#c2a870', 'net'] },
  grenada: { flag: 'gd', grunt: ['#7d9a55', '#6b8748', 'capf', '#6b8748', 'belt'], vet: ['#6a8a4a', '#55703c', 'helm', '#5f7a42', 'vet'], officer: ['#8fa468', '#5b6e44', 'beret', '#2c2a34', 'coat'], sniper: ['#86a04c', '#5f7438', 'leafy', '#86a04c', 'net'] },
  modelo: P, panama: P,
  vemork: { grunt: ['#8a9a8a', '#76857a', 'helmd', '#6f7f74', 'belt'], vet: ['#c8d4e0', '#a8b4c4', 'helmd', '#d8e4f0', 'vet'], officer: ['#7f8f88', '#4f5c58', 'offc', '#7f8f88', 'coat'], sniper: ['#d8e4f0', '#b8c4d4', 'beanie', '#e8f0f8', 'net'] },
  sasso: { grunt: ['#9aa078', '#7a8060', 'capf', '#8a9068', 'belt'], vet: ['#76877c', '#5f6e66', 'helmd', '#57665e', 'vet'], officer: ['#a8a888', '#6a6a52', 'offc', '#9a9a78', 'coat'], sniper: ['#8a9068', '#6a7050', 'beret', '#4a5a3a', 'net'] },
  skyjack: { grunt: ['#4a7ad8', '#3a3354', 'none', '', 'belt'], vet: ['#c8603a', '#4a4438', 'fedora', '#6a4a3a', 'belt'], officer: ['#3a3f5a', '#2b2f45', 'fedora', '#2b2f45', 'coat'], sniper: ['#3a3f5a', '#2b2f45', 'none', '', 'belt'] },
  entebbe: { grunt: ['#7d9a55', '#6b8748', 'helm', '#6b8748', 'belt'], vet: ['#8a5ab0', '#5a4a7a', 'beret', '#6a3a8a', 'vet'], officer: ['#8fa468', '#5b6e44', 'offc', '#7f9458', 'coat'], sniper: ['#86a04c', '#5f7438', 'capb', '#86a04c', 'net'] },
  embassy: { grunt: ['#5a8a7a', '#4a5468', 'band', '#3a5a50', 'belt'], vet: ['#7a5a8a', '#3f4250', 'beanie', '#5a3f6a', 'vet'], officer: ['#c8a05a', '#5f5a4c', 'beanie', '#8a6a3a', 'belt'], sniper: ['#6a7a8a', '#444854', 'beanie', '#444854', 'net'] },
  mogadishu: { grunt: ['#e2864a', '#8a8f9a', 'none', '', 'belt'], vet: ['#4fa0b0', '#a8865a', 'band', '#f1e2b8', 'vet'], officer: ['#c8b080', '#6a5a4a', 'capb', '#a85a3a', 'belt'], sniper: ['#b0a070', '#7a6c50', 'band', '#b0a070', 'net'] },
  bosnia: { grunt: ['#7c8a66', '#6a7758', 'capf', '#6a7758', 'belt'], vet: ['#6a7a58', '#56644a', 'helm', '#5c6a50', 'vet'], officer: ['#8a9478', '#525c48', 'beret', '#4a5a4a', 'coat'], sniper: ['#849068', '#58634a', 'leafy', '#849068', 'net'] },
  nasiriyah: { flag: 'iq', grunt: ['#9a9a5c', '#85854f', 'helm', '#85854f', 'belt'], vet: ['#86864e', '#6d6d42', 'helm', '#6a6a40', 'vet'], officer: ['#a3a06a', '#62603f', 'beret', '#2c2a34', 'coat'], sniper: ['#b8a468', '#877748', 'capb', '#a89458', 'net'] },
  tikrit: { grunt: ['#5f86c4', '#4c5468', 'none', '', 'belt'], vet: ['#8a5a4a', '#3f4250', 'capb', '#3f4250', 'vet'], officer: ['#474a5e', '#33364a', 'none', '', 'coat'], sniper: ['#a89878', '#5f5a4c', 'beanie', '#5f5a4c', 'net'] },
  indian: { grunt: ['#f0c03c', '#5a7ab0', 'none', '', 'belt'], vet: ['#e0564a', '#4a5a78', 'band', '#fff3cf', 'vet'], officer: ['#3fb0a0', '#6a5a48', 'capb', '#e0564a', 'belt'], sniper: ['#8a9ab0', '#4f5a6a', 'beanie', '#e08a2c', 'net'] },
  abbottabad: { grunt: ['#a8b0b8', '#8f979f', 'none', '', 'belt'], vet: ['#7f8a98', '#6a7480', 'beanie', '#4f5866', 'vet'], officer: ['#c8c0b0', '#8a8478', 'capb', '#6a6458', 'belt'], sniper: ['#8a8a74', '#66665a', 'beanie', '#66665a', 'net'] },
  somalia: { grunt: ['#4fa886', '#7a6a54', 'none', '', 'belt'], vet: ['#d07a3c', '#5f5a50', 'band', '#3f8ab0', 'vet'], officer: ['#d8c48a', '#6f6450', 'capb', '#4f7a5a', 'belt'], sniper: ['#b0a070', '#7a6c50', 'beanie', '#7a6c50', 'net'] },
  barisha: { grunt: ['#565a66', '#444854', 'beanie', '#383b46', 'belt'], vet: ['#4a4e5a', '#3a3d48', 'beanie', '#6a3a3a', 'vet'], officer: ['#6a6458', '#444238', 'capb', '#383b46', 'belt'], sniper: ['#7a7a66', '#55554a', 'beanie', '#55554a', 'net'] },
  nigeria: { grunt: ['#4f8ac4', '#8a7450', 'capb', '#e0a52a', 'belt'], vet: ['#8a4f8a', '#4f4a44', 'band', '#e0564a', 'vet'], officer: ['#e0d0a0', '#6a5f4a', 'none', '', 'belt'], sniper: ['#7f9a56', '#5a6a42', 'beanie', '#5a6a42', 'net'] },
  caracas: { flag: 've', grunt: ['#6f8f56', '#5f7c4a', 'helm', '#55703f', 'belt'], vet: ['#55744a', '#445c3c', 'helm', '#3f5636', 'vet'], officer: ['#7f9668', '#4c5c40', 'beret', '#c0262f', 'coat'], sniper: ['#7a945a', '#52663f', 'capb', '#52663f', 'net'] },
};
for (const [k, U] of Object.entries(UNIS)) for (const t of ['grunt', 'vet', 'officer', 'sniper']) { const [col, pants, hat, hc, kit] = U[t], O = OUTFITS[t]; OUTFITS[t + '@' + k] = { ...O, col, pants, hat, hc, kit: kit || O.kit, flag: U.flag }; }
// which set is in use here
const uniKey = () => (game.op ? game.op.def.id : game.vs ? null : 'camp');
const uniOf = (type) => { const k = type + '@' + uniKey(); return OUTFITS[k] ? k : type; };
