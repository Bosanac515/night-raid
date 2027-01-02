// ===== Core helpers =====
// the loading screen: show how far along we are, then let the browser draw it
const loadStep = (p, s) => { window.__load?.(p, s); return new Promise((r) => { let d = 0; const f = () => d++ || setTimeout(r); requestAnimationFrame(f); setTimeout(f, 60); }); };
await loadStep(0.64, 'Mixing the paint');
const VERSION = 10;
const Q = new URLSearchParams(location.search);
const LOW = Q.has('low');
const IN_ARTIFACT = !!window.claude?.use || /claudeusercontent|claude\.ai/.test(location.hostname);
const TAU = Math.PI * 2;
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = (t) => { t = clamp(t); return t * t * (3 - 2 * t); };
const damp = (a, b, k, dt) => lerp(a, b, 1 - Math.exp(-k * dt));
const rand = (a = 1, b) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a));
const pick = (a) => a[(Math.random() * a.length) | 0];
const angDiff = (a, b) => { let d = (b - a) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return d; };
const dampAng = (a, b, k, dt) => a + angDiff(a, b) * (1 - Math.exp(-k * dt));
const d2 = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
const yawTo = (a, b) => Math.atan2(-(b.x - a.x), -(b.z - a.z));
const r2 = (n) => Math.round(n * 100) / 100;
const $ = (id) => document.getElementById(id);
const store = {
  get(k, d) { try { const v = localStorage.getItem('nightraid.' + k); return v === null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { localStorage.setItem('nightraid.' + k, JSON.stringify(v)); } catch { /* private window */ } },
};
// seeded random so every player sees the same trees and grass
const seeded = (s) => () => { s |= 0; s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

const COLORS = ['#18c3f2', '#ffc21a', '#ff4f3f', '#ab6dff', '#ff7ad8', '#7be03a', '#ff8f2e', '#dfe8ff'];
const RED = '#ff4a3d', ORANGE = '#ffb81c', LIME = '#7be03a', PAPER = '#fff3cf', INK = '#1a1440';
const SKINS = ['#e8b48a', '#c58a5c', '#8a5638', '#d9a078', '#f0c8a4', '#a86f48', '#6f432c', '#eebc94'];

// ===== Pixel textures. Every surface picks one of 16 tiles; mid grey leaves the colour alone =====
// every shape the builder makes, so the graphics memory of the ones no longer in the world can be handed back between missions. Anything still wanted uploads itself again
const allGeo = new Set();
function geoSweep() { const used = new Set(); scene.traverse((o) => o.geometry && used.add(o.geometry)); for (const r of allGeo) { const g = r.deref(); if (!g) allGeo.delete(r); else if (!used.has(g)) g.dispose(); } }
const TX = { flat: 0, wood: 1, thatch: 2, dirt: 3, leaf: 4, metal: 5, cloth: 6, stone: 7, crate: 8, camo: 9, leather: 10, bark: 11, burlap: 12, skin: 13, stripe: 14, dots: 15 };
const atlas = (() => {
  const S = 32, c = document.createElement('canvas'); c.width = c.height = S * 4; const g = c.getContext('2d'), rng = seeded(64);
  const tile = (i, f) => { const ox = (i % 4) * S, oy = ((i / 4) | 0) * S; for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { let v = f(x, y, rng()); if (!Array.isArray(v)) v = [v, v, v]; g.fillStyle = `rgb(${v.map((k) => clamp(Math.round(k * 128), 0, 255)).join()})`; g.fillRect(ox + x, oy + y, 1, 1); } };
  const n = (r, k) => 1 + (r - 0.5) * k, blobs = (seed, count, r0, r1) => { const q = seeded(seed), l = Array.from({ length: count }, () => [q() * S, q() * S, lerp(r0, r1, q())]); return (x, y) => l.some(([a, b, r]) => { let dx = Math.abs(x - a), dy = Math.abs(y - b); dx = Math.min(dx, S - dx); dy = Math.min(dy, S - dy); return dx * dx + dy * dy * 1.6 < r * r; }); };
  tile(0, (x, y, r) => n(r, 0.1));
  tile(1, (x, y, r) => { const b = x % 8; return b === 0 ? 0.55 : b === 1 ? 1.22 : n(r, 0.12) * (1 + Math.sin(y * 0.5 + ((x / 8) | 0) * 2.4) * 0.07) * ((x * 7 + ((y / 5) | 0) * 3) % 11 === 0 ? 0.8 : 1) * (y === ((x / 8) | 0) * 9 + 3 && b === 4 ? 0.45 : 1); });
  tile(2, (x, y, r) => (y % 8 === 0 ? 0.55 : y % 8 === 1 ? 1.25 : (x + ((y / 8) | 0) * 3) % 3 === 0 ? 0.74 : n(r, 0.28)));
  { const a = blobs(5, 9, 1, 2.6); tile(3, (x, y, r) => (a(x, y) ? 0.8 : a(x + 1, y + 1) ? 1.22 : n(r, 0.16))); }
  { const a = blobs(9, 14, 2, 4), b = blobs(10, 12, 1, 2.4); tile(4, (x, y, r) => (b(x, y) ? 1.3 : a(x, y) ? 0.74 : n(r, 0.14))); }
  tile(5, (x, y, r) => ((x % 16 === 2 || x % 16 === 13) && (y % 16 === 2 || y % 16 === 13) ? 1.55 : x % 16 === 0 || y % 16 === 0 ? 0.62 : r > 0.97 ? 1.4 : n(r, 0.1)));
  tile(6, (x, y, r) => ((x + y) % 4 === 0 ? 0.86 : (x - y + 64) % 4 === 0 ? 1.1 : n(r, 0.06)) * (x === 15 ? 0.7 : x === 16 ? 1.15 : 1));
  { const a = blobs(21, 7, 3, 5); tile(7, (x, y, r) => (a(x, y) !== a(x + 1, y) || a(x, y) !== a(x, y + 1) ? 0.58 : n(r, 0.16) * (a(x, y) ? 1.12 : 0.94))); }
  tile(8, (x, y, r) => { const e = x < 3 || x > 28 || y < 3 || y > 28; if (x === 3 || x === 28 || y === 3 || y === 28) return 0.5; if (e) return n(r, 0.1) * 1.15; if (Math.abs(x - y) < 3) return Math.abs(x - y) === 2 ? 0.55 : 1.15; return x % 6 === 0 ? 0.62 : n(r, 0.14) * 0.92; });
  { const a = blobs(31, 9, 2.5, 5), b = blobs(33, 8, 2, 4); tile(9, (x, y, r) => (b(x, y) ? 1.38 : a(x, y) ? 0.6 : n(r, 0.08))); }
  tile(10, (x, y, r) => (y % 16 === 0 ? 0.6 : y % 16 === 2 && x % 3 === 0 ? 1.5 : n(r, 0.18)));
  tile(11, (x, y, r) => ((y + ((x / 5) | 0)) % 6 === 0 ? 0.55 : (y + ((x / 5) | 0)) % 6 === 1 ? 1.25 : n(r, 0.16)));
  tile(12, (x, y, r) => ((x % 2) ^ (y % 2) ? 0.88 : 1.08) * n(r, 0.12));
  tile(13, (x, y, r) => n(r, 0.05)); tile(14, (x, y) => (y % 8 < 4 ? 0.72 : 1.2)); tile(15, (x, y) => (Math.hypot((x % 8) - 4, (y % 8) - 4) < 2 ? 1.9 : 1));
  const t = new THREE.CanvasTexture(c); t.magFilter = t.minFilter = THREE.NearestFilter; t.generateMipmaps = false; t.flipY = false; return t;
})();

// ===== Merged low-poly geometry builder =====
class Build {
  constructor(seed = 7) { this.p = []; this.n = []; this.c = []; this.x = []; this.b = []; this.bone = 0; this.tx = 0; this.rng = seeded(seed); }
  at(bone) { this.bone = bone; return this; }
  t(tx) { this.tx = tx; return this; }
  add(geo, color, m, { soft = false, jit = 0.05, t } = {}) {
    const g = geo.index ? geo.toNonIndexed() : geo.clone();
    if (m) g.applyMatrix4(m);
    if (!soft) g.computeVertexNormals();
    const P = g.attributes.position.array, N = g.attributes.normal.array, col = color.isColor ? color : new THREE.Color(color), tx = t ?? this.tx;
    for (let i = 0; i < P.length; i++) { this.p.push(P[i]); this.n.push(N[i]); }
    for (let q = 0; q < P.length / 9; q++) { const k = 1 + (this.rng() - 0.5) * 2 * jit; for (let j = 0; j < 3; j++) { this.c.push(col.r * k, col.g * k, col.b * k); this.x.push(tx); this.b.push(this.bone); } }
    return this;
  }
  box(x, y, z, w, h, d, color, o = {}) { return this.add(new THREE.BoxGeometry(w, h, d), color, mat4(x, y, z, o), o); }
  cyl(x, y, z, r1, r2, h, color, o = {}) { return this.add(new THREE.CylinderGeometry(r1, r2, h, o.seg || 7), color, mat4(x, y, z, o), o); }
  ball(x, y, z, r, color, o = {}) { return this.add(new THREE.IcosahedronGeometry(r, o.det ?? 1), color, mat4(x, y, z, o), o); }
  // tapered box: bottom w0,d0 to top w1,d1
  wedge(x, y, z, w0, d0, w1, d1, h, color, o = {}) { const g = new THREE.BoxGeometry(1, h, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const up = p.getY(i) > 0; p.setX(i, p.getX(i) * (up ? w1 : w0)); p.setZ(i, p.getZ(i) * (up ? d1 : d0)); } return this.add(g, color, mat4(x, y, z, o), o); }
  geo(skin) {
    const g = new THREE.BufferGeometry(); allGeo.add(new WeakRef(g));
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3)); g.setAttribute('tx', new THREE.Float32BufferAttribute(this.x, 1));
    if (skin) { const n = this.b.length, si = new Uint16Array(n * 4), sw = new Float32Array(n * 4); for (let i = 0; i < n; i++) { si[i * 4] = this.b[i]; sw[i * 4] = 1; } g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(si, 4)); g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(sw, 4)); }
    return g;
  }
  mesh(mat = MAT.world, shadow = true) { const m = new THREE.Mesh(this.geo(), mat); m.castShadow = shadow; m.receiveShadow = true; return m; }
}
const _e = new THREE.Euler(), _q = new THREE.Quaternion();
function mat4(x, y, z, { rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1 } = {}) { return new THREE.Matrix4().compose(V(x, y, z), _q.setFromEuler(_e.set(rx, ry, rz)), V(sx, sy, sz)); }

// ===== Renderer and scene =====
const canvas = $('view');
let renderer;
try { renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' }); }
catch (e) { window.__load?.(1, '3D graphics are turned off in this browser', 'Try Chrome or Edge on a computer.'); throw e; }
renderer.shadowMap.enabled = !LOW; renderer.shadowMap.type = THREE.BasicShadowMap;
renderer.autoClear = false;
const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2('#2b2f92', 0.0095);
const camera = new THREE.PerspectiveCamera(75, 1, 0.08, 420);
scene.add(camera);

function retro(m, { dens = 0.5, rim = 0 } = {}) {
  m.onBeforeCompile = (s) => {
    s.uniforms.uAtlas = { value: atlas };
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float tx; varying float vTx; varying vec3 vOp; varying vec3 vOn; varying vec3 vRn;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvTx = tx; vOp = position; vOn = normal;').replace('#include <project_vertex>', '#include <project_vertex>\nvRn = normalize(transformedNormal);');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D uAtlas; varying float vTx; varying vec3 vOp; varying vec3 vOn; varying vec3 vRn;')
      .replace('#include <color_fragment>', `#include <color_fragment>
      { vec3 an = abs(vOn); vec2 u = an.x > an.y && an.x > an.z ? vOp.zy : (an.y > an.z ? vOp.xz : vOp.xy); float ti = floor(vTx + .5);
        vec2 f = (floor(fract(u * vec2(${dens.toFixed(3)}, -${dens.toFixed(3)})) * 32.) + .5) / 32.; vec3 tc = texture2D(uAtlas, (vec2(mod(ti, 4.), floor(ti / 4.)) + f) * .25).rgb * 2.;
        diffuseColor.rgb *= mix(vec3(1.), tc, .72 - smoothstep(14., 55., length(vViewPosition)) * .55); }`);
    if (rim) s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', `float rm = pow(1. - clamp(dot(normalize(vRn), normalize(vViewPosition)), 0., 1.), 2.4); outgoingLight += vec3(.45, .55, 1.) * step(.42, rm) * ${rim.toFixed(2)};\n#include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => `retro${dens}${rim}`;
  return m;
}
const MAT = {
  world: retro(new THREE.MeshLambertMaterial({ vertexColors: true })),
  char: retro(new THREE.MeshLambertMaterial({ vertexColors: true }), { dens: 1.15, rim: 0.2 }),
  prop: retro(new THREE.MeshLambertMaterial({ vertexColors: true }), { dens: 1.5 }),
  vm: retro(new THREE.MeshLambertMaterial({ vertexColors: true }), { dens: 2.4 }),
  glow: new THREE.MeshBasicMaterial({ vertexColors: true }),
};
const glowTex = (() => {   // chunky pixel glow
  const c = document.createElement('canvas'); c.width = c.height = 16; const g = c.getContext('2d');
  for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) { const d = Math.hypot(x - 7.5, y - 7.5) / 8, a = d < 0.24 ? 1 : d < 0.45 ? 0.45 : d < 0.7 ? 0.18 : d < 0.95 ? 0.06 : 0; g.fillStyle = `rgba(255,255,255,${a})`; g.fillRect(x, y, 1, 1); }
  const t = new THREE.CanvasTexture(c); t.magFilter = THREE.NearestFilter; return t;
})();
function glow(color, size, opacity = 1) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity, fog: false })); s.scale.setScalar(size); return s; }

// ===== Final pass: big pixels, ink outlines, a limited dithered palette, optional bodycam lens =====
const rt = new THREE.WebGLRenderTarget(8, 8, { type: THREE.HalfFloatType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, depthTexture: new THREE.DepthTexture(8, 8) });
const post = {
  cam: new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), scene: new THREE.Scene(),
  mat: new THREE.ShaderMaterial({
    depthTest: false, depthWrite: false, uniforms: { t: { value: rt.texture }, d: { value: rt.depthTexture }, res: { value: new THREE.Vector2() }, lens: { value: 0 }, hurt: { value: 0 }, time: { value: 0 }, focus: { value: 0 }, fade: { value: 0 }, nv: { value: 0 } },
    vertexShader: 'varying vec2 v; void main(){ v = uv; gl_Position = vec4(position.xy, 0., 1.); }',
    fragmentShader: `varying vec2 v; uniform sampler2D t, d; uniform vec2 res; uniform float lens, hurt, time, focus, fade;
    float lin(vec2 p){ float z = texture2D(d, p).r; if (z < .0499) return z * 6.; z = (z - .05) / .95; float n = .08, f = 420.; return n * f / (f - z * (f - n)) + .4; }
    float bayer(vec2 p){ vec2 q = mod(floor(p), 4.); float a = mod(q.x + q.y * 2. , 4.); mat4 m = mat4(0.,12.,3.,15., 8.,4.,11.,7., 2.,14.,1.,13., 10.,6.,9.,5.); int i = int(q.x), j = int(q.y); return (m[i][j] + .5) / 16. - .5; }
    float h(vec2 p){ return fract(sin(dot(p, vec2(12.98, 78.23)) + time) * 43758.5); }
    vec3 aces(vec3 x){ return clamp((x * (2.51 * x + .03)) / (x * (2.43 * x + .59) + .14), 0., 1.); }
    void main(){
      vec2 c = v - .5, p = v; float r = dot(c, c); if (lens > 0.) { p = .5 + c * (1. + lens * (r * .55 - .02)) / (1. + lens * .12); }
      vec2 px = 1. / res; vec3 col = texture2D(t, p).rgb;
      if (lens > 0.) { col.r = texture2D(t, p + c * r * .012 * lens).r; col.b = texture2D(t, p - c * r * .012 * lens).b; }
      float z = lin(p), e = 0.; vec2 o[4]; o[0] = vec2(px.x, 0.); o[1] = vec2(-px.x, 0.); o[2] = vec2(0., px.y); o[3] = vec2(0., -px.y);
      for (int i = 0; i < 4; i++) { float q = lin(p + o[i]); e = max(e, (z - q) / max(q, .3)); }
      float ink = smoothstep(.16, .3, e) * (1. - smoothstep(16., 50., z)) * .72;
      col = aces(col * 1.12); float l = dot(col, vec3(.3, .59, .11)); col = mix(vec3(l), col, 1.3 - focus * .7); col = pow(col, vec3(1. / 2.2)); col = mix(col, vec3(.11, .07, .26), ink);
      col = mix(col, vec3(.72, .1, .06) * (.4 + l), hurt * smoothstep(.12, .5, r)); col *= 1. - smoothstep(.2, .75, r) * (.2 + lens * .4);
      if (lens > 0.) col += (h(floor(v * res)) - .5) * .05 * lens;
      col += bayer(v * res) / 44.; col = floor(col * 44. + .5) / 44.; col = mix(col, vec3(.09, .06, .24), fade); gl_FragColor = vec4(col, 1.);
    }`,
  }),
};
post.scene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), post.mat));
let pixelMode = 'normal', lensOn = false, perfMode = 'auto', pixScale = 2, slowK = 0, qual = 0, shTick = 0;
// 0 everything on, 1 shadows redraw every third frame, 2 smaller shadows and bigger pixels, 3 no shadows, bigger pixels still
function setQual(q) { q = clamp(q, 0, 3); if (perfMode === 'pretty') q = 0; if (perfMode === 'fast') q = Math.max(2, q); qual = q; slowK = q > 2 ? 2 : q > 1 ? 1 : 0; if (typeof moon !== 'undefined' && moon && !LOW) { const s = q > 1 ? 768 : 1536; if (moon.shadow.mapSize.x !== s) { moon.shadow.mapSize.set(s, s); moon.shadow.map?.dispose(); moon.shadow.map = null; } moon.shadow.intensity = q > 2 ? 0 : 1; } renderer.shadowMap.autoUpdate = q < 1; resize(); }
function resize() {
  const w = innerWidth, h = innerHeight, dpr = devicePixelRatio || 1, want = LOW ? 200 : { chunky: 340, normal: 640, sharp: 1200 }[pixelMode] || 640; pixScale = Math.max(1, Math.round((h * dpr) / want)) + slowK;
  const W = Math.max(2, Math.floor((w * dpr) / pixScale)), Hh = Math.max(2, Math.floor((h * dpr) / pixScale)); renderer.setPixelRatio(1); renderer.setSize(W, Hh, false); rt.setSize(W, Hh); post.mat.uniforms.res.value.set(W, Hh);
  camera.aspect = w / h; camera.updateProjectionMatrix(); vmCam.aspect = w / h; vmCam.updateProjectionMatrix();
}
function present(drawVm) {
  const gl = renderer.getContext(); if (qual > 0 && qual < 3 && (shTick = (shTick + 1) % (qual > 1 ? 4 : 3)) === 0) renderer.shadowMap.needsUpdate = true; renderer.setRenderTarget(rt); renderer.clear(); gl.depthRange(0.05, 1); renderer.render(scene, camera); if (drawVm) { gl.depthRange(0, 0.0495); renderer.render(vmScene, vmCam); } gl.depthRange(0, 1);
  renderer.setRenderTarget(null); renderer.render(post.scene, post.cam);
}
