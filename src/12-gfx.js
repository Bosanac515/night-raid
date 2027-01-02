// ===== Looks and lighting extras. Each one can be switched off, and all of them switch themselves off on a struggling computer =====
const LOOKS = { toon: ['Cartoon', 'Ink outlines and bright colors'], real: ['Realistic', 'Soft light, shiny surfaces, no outlines'], body: ['Bodycam', 'Washed out and grainy'] }, LOOK_N = { toon: 0, real: 1, body: 4 };
const GFX = { low: { px: 'chunky', shadows: 1, shq: 0, soft: 0, ao: 0, bloom: 0, rays: 0, aa: 0, surf: 0 }, med: { px: 'normal', shadows: 1, shq: 1, soft: 0, ao: 0, bloom: 1, rays: 0, aa: 0, surf: 0 }, high: { px: 'sharp', shadows: 1, shq: 1, soft: 1, ao: 1, bloom: 1, rays: 1, aa: 1, surf: 1 }, ultra: { px: 'full', shadows: 1, shq: 2, soft: 1, ao: 2, bloom: 1, rays: 1, aa: 1, surf: 1 } };
const GFX_N = { low: 'Low', med: 'Medium', high: 'High', ultra: 'Ultra' };
const gfxNow = () => Object.keys(GFX).find((k) => Object.entries(GFX[k]).every(([a, v]) => cfg[a] === v)) || '';
const LT = { type: THREE.HalfFloatType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false };
const gfx = { a: new THREE.WebGLRenderTarget(4, 4, { ...LT, type: THREE.UnsignedByteType }), b: [0, 1].map(() => new THREE.WebGLRenderTarget(4, 4, LT)), r: new THREE.WebGLRenderTarget(4, 4, LT), sun: new THREE.Vector3(), cam: new THREE.Vector2(), key: '' };
const VS = 'varying vec2 v; void main(){ v = uv; gl_Position = vec4(position.xy, 0., 1.); }', quad = (u, f, d = {}) => new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: u, vertexShader: VS, fragmentShader: f, defines: d });
const LIN = 'float lin(vec2 p){ float z = texture2D(d, p).r; if (z < .0499) return z * 6.; z = (z - .05) / .95; float n = .08, f = 420.; return n * f / (f - z * (f - n)) + .4; }';
// dark corners: how much nearby geometry leans over this spot
gfx.ao = quad({ d: { value: rt.depthTexture }, tan: { value: gfx.cam }, px: { value: new THREE.Vector2() } }, `varying vec2 v; uniform sampler2D d; uniform vec2 tan, px; ${LIN}
  vec3 pos(vec2 p){ float z = lin(p); return vec3((p * 2. - 1.) * tan * z, -z); }
  void main(){ vec3 P = pos(v); float z = -P.z; if (texture2D(d, v).r < .0499 || z > 60.) { gl_FragColor = vec4(1.); return; }
    vec3 r = pos(v + vec2(px.x, 0.)) - P, l = P - pos(v - vec2(px.x, 0.)), u = pos(v + vec2(0., px.y)) - P, b = P - pos(v - vec2(0., px.y)); vec3 dx = abs(r.z) < abs(l.z) ? r : l, dy = abs(u.z) < abs(b.z) ? u : b; vec3 N = normalize(cross(dx, dy));
    vec2 q = mod(gl_FragCoord.xy - .5, 4.); float a0 = (q.x + q.y * 4.) * 2.399, o = 0., R = .85; vec2 k = R / (tan * z) * .5;
    for (int i = 0; i < TAPS; i++) { float f = (float(i) + .6) / float(TAPS), a = a0 + float(i) * 2.399; vec3 w = pos(v + vec2(cos(a), sin(a)) * k * sqrt(f)) - P; float dd = dot(w, w); o += max(0., dot(w, N) - .025 * (1. + z * .05)) / (dd + .03) * step(dd, R * R * 1.6); }
    o = clamp(1. - o * 1.15 / float(TAPS), 0., 1.); gl_FragColor = vec4(mix(o, 1., smoothstep(35., 60., z))); }`, { TAPS: 8 });
gfx.bright = quad({ t: { value: rt.texture }, px: { value: new THREE.Vector2() } }, 'varying vec2 v; uniform sampler2D t; uniform vec2 px; vec3 g(vec2 o){ return min(texture2D(t, v + o * px).rgb, vec3(6.)); } void main(){ vec3 c = (g(vec2(-1.)) + g(vec2(1., -1.)) + g(vec2(-1., 1.)) + g(vec2(1.))) * .25; float l = max(c.r, max(c.g, c.b)); gl_FragColor = vec4(c * smoothstep(.85, 1.7, l), 1.); }');
gfx.blur = quad({ t: { value: null }, o: { value: new THREE.Vector2() } }, 'varying vec2 v; uniform sampler2D t; uniform vec2 o; void main(){ vec3 c = texture2D(t, v).rgb * .2; c += (texture2D(t, v + o * 1.4).rgb + texture2D(t, v - o * 1.4).rgb) * .21; c += (texture2D(t, v + o * 3.3).rgb + texture2D(t, v - o * 3.3).rgb) * .125; c += (texture2D(t, v + o * 5.3).rgb + texture2D(t, v - o * 5.3).rgb) * .065; gl_FragColor = vec4(c, 1.); }');
// light shafts: smear the bright sky outwards from the sun or moon
gfx.ray = quad({ d: { value: rt.depthTexture }, t: { value: rt.texture }, s: { value: gfx.sun } }, `varying vec2 v; uniform sampler2D d, t; uniform vec3 s; void main(){ vec2 st = (s.xy - v) / 26.; vec2 q = mod(gl_FragCoord.xy - .5, 4.); vec2 p = v + st * fract((q.x + q.y * 4.) * .3819); float w = 1., a = 0.; for (int i = 0; i < 24; i++) { float sky = step(.9999, texture2D(d, p).r); a += sky * w * smoothstep(.34, .0, distance(p * vec2(1.7, 1.), s.xy * vec2(1.7, 1.))); w *= .955; p += st; } gl_FragColor = vec4(vec3(a / 20. * s.z * smoothstep(.85, .1, distance(v * vec2(1.7, 1.), s.xy * vec2(1.7, 1.)))), 1.); }`);
gfx.scene = new THREE.Scene(); gfx.mesh = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), gfx.ao); gfx.mesh.frustumCulled = false; gfx.scene.add(gfx.mesh);
const gfxPass = (m, to) => { gfx.mesh.material = m; renderer.setRenderTarget(to); renderer.render(gfx.scene, post.cam); };
const realU = { value: 0 };   // how much surfaces bump and shine
const gfxOn = (k) => !!cfg[k] && !LOW && (k === 'bloom' ? qual < 2 : qual < 1);
function gfxSize(W, H) { const h = (n) => Math.max(2, Math.ceil(n)); gfx.a.setSize(h(W / 2), h(H / 2)); const s = Math.max(2, Math.round(H / 200)); for (const t of gfx.b) t.setSize(h(W / s), h(H / s)); gfx.r.setSize(h(W / 3), h(H / 3)); gfx.ao.uniforms.px.value.set(2 / W, 2 / H); gfx.bright.uniforms.px.value.set(s / 4 / W, s / 4 / H); }
// pick the shader for the chosen look. Only rebuilt when something changed
function gfxDefs() {
  const ao = gfxOn('ao') ? cfg.ao : 0, D = { LOOK: LOOK_N[cfg.look] || 0, AO: ao ? 1 : 0, BLOOM: gfxOn('bloom') ? 1 : 0, RAYS: gfxOn('rays') ? 1 : 0, AA: cfg.aa && qual < 2 ? 1 : 0 }, k = JSON.stringify(D) + ao; realU.value = damp(realU.value, gfxOn('surf') ? 1 : 0, 1e3, 1); if (k === gfx.key) return; gfx.key = k; post.mat.defines = D; post.mat.needsUpdate = true; if (ao) { gfx.ao.defines.TAPS = ao > 1 ? 16 : 8; gfx.ao.needsUpdate = true; } gfx.D = D;
}
const _sn = new THREE.Vector3();
function gfxPasses() {
  const D = gfx.D, u = post.mat.uniforms; if (D.AO) { const t = Math.tan(camera.fov * Math.PI / 360); gfx.cam.set(t * camera.aspect, t); gfxPass(gfx.ao, gfx.a); u.ao.value = gfx.a.texture; }
  if (D.BLOOM) { const [a, b] = gfx.b; gfxPass(gfx.bright, a); for (let i = 0; i < 2; i++) { gfx.blur.uniforms.t.value = a.texture; gfx.blur.uniforms.o.value.set((1 + i) / a.width, 0); gfxPass(gfx.blur, b); gfx.blur.uniforms.t.value = b.texture; gfx.blur.uniforms.o.value.set(0, (1 + i) / a.height); gfxPass(gfx.blur, a); } u.bl.value = a.texture; }
  if (D.RAYS) { _sn.copy(skyU.moon.value).multiplyScalar(300).add(camera.position).project(camera); const f = camera.getWorldDirection(_a).dot(skyU.moon.value); gfx.sun.set(_sn.x * 0.5 + 0.5, _sn.y * 0.5 + 0.5, smooth((f - 0.25) / 0.5)); gfxPass(gfx.ray, gfx.r); u.ry.value = gfx.r.texture; u.rc.value.copy(moon.color).multiplyScalar(skyBox.visible ? 0.5 : 0.62); }
}
// soft or hard shadow edges need the materials rebuilt once
function gfxShadows() {
  if (LOW || !moon) return; const t = cfg.soft ? THREE.PCFShadowMap : THREE.BasicShadowMap; if (renderer.shadowMap.type !== t) { renderer.shadowMap.type = t; moon.shadow.map?.dispose(); moon.shadow.map = null; for (const s of [scene, vmScene]) s.traverse((o) => { for (const m of [o.material].flat()) if (m) m.needsUpdate = true; }); } moon.shadow.radius = cfg.soft ? 2.2 : 1; renderer.shadowMap.needsUpdate = true;
}
const shadowSize = (q) => (q > 1 ? 768 : [1024, 1536, 3072][cfg.shq] || 1536);
// ---- a daytime sky: deeper blue overhead, a sun, and blocky clouds that drift
const dayU = { lo: { value: new THREE.Color() }, hi: { value: new THREE.Color() }, sc: { value: new THREE.Color() }, sun: { value: null }, t: { value: 0 }, cl: { value: 0.5 } }, DAY_HI = { dawn: ['#6d7fd8', 0.5], day: ['#2f86e8', 0.52], dusk: ['#3a2a78', 0.47], storm: ['#4d5c7c', 0.3] };
let daySky = null;
function daySet(th) {
  if (!daySky) { dayU.sun.value = skyU.moon.value; dayU.t = skyU.t; daySky = new THREE.Mesh(new THREE.SphereGeometry(379, 24, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: dayU, vertexShader: 'varying vec3 d; void main(){ d = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: `varying vec3 d; uniform vec3 lo, hi, sc, sun; uniform float t, cl; float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.55); } float ns(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(h(i), h(i+vec2(1,0)), f.x), mix(h(i+vec2(0,1)), h(i+vec2(1,1)), f.x), f.y); }
    void main(){ vec3 n = normalize(d); vec2 g = vec2(atan(n.z, n.x), asin(clamp(n.y, -1., 1.))), q = floor(g * 95.) / 95.; float y = clamp(q.y / 1.5, 0., 1.); vec3 c = mix(lo, hi, smoothstep(.05, .75, y)); float md = acos(clamp(dot(normalize(vec3(cos(q.y) * cos(q.x), sin(q.y), cos(q.y) * sin(q.x))), sun), -1., 1.)); c += sc * smoothstep(.75, .0, md) * .28; if (md < .075) c = sc * 1.9;
      float k = ns(q * vec2(4., 13.) + vec2(t * .01, 0.)) * .65 + ns(q * vec2(11., 30.) + vec2(t * .017, 0.)) * .35; k *= smoothstep(.03, .16, y) * (1. - smoothstep(.45, .8, y)) * smoothstep(.05, .16, md); if (k > cl) c = mix(c, mix(sc, vec3(1.), .55), .6); if (k > cl + .09) c = mix(c, vec3(1.02, .99, .97), .75); gl_FragColor = vec4(c, 1.); }` })); daySky.renderOrder = -5; daySky.frustumCulled = false; scene.add(daySky); }
  const on = !!th && !!DAY_HI[th]; daySky.visible = on; if (on) { const T = THEMES[th]; dayU.lo.value.set(T.bg); dayU.hi.value.set(DAY_HI[th][0]); dayU.cl.value = DAY_HI[th][1]; dayU.sc.value.set(T.sun[0]); }
}
// ===== How well is this computer doing? =====
const pf = { l: new Float32Array(240), n: 0, hz: 60, hzL: [], calls: 0, tris: 0, res: '', gpu: '', w: 0 };
const pfAdd = (ms) => { pf.l[pf.n++ % 240] = ms; if (pf.hzL.length < 400) { if (ms > 3 && ms < 40) pf.hzL.push(ms); if (pf.hzL.length === 90 || pf.hzL.length === 400) { const s = [...pf.hzL].sort((a, b) => a - b), q = 1000 / s[(s.length * 0.3) | 0]; pf.hz = [60, 75, 90, 120, 144, 165, 180, 240, 360].reduce((a, b) => (Math.abs(b - q) < Math.abs(a - q) ? b : a)); } } };
function pfStats() { const n = Math.min(pf.n, 240), l = [...pf.l.slice(0, n)].sort((a, b) => a - b); if (!n) return { fps: 0, low: 0, ms: 0 }; const avg = l.reduce((a, b) => a + b, 0) / n, w = l.slice(Math.floor(n * 0.97)), lo = w.reduce((a, b) => a + b, 0) / w.length; return { fps: Math.round(1000 / avg), low: Math.round(1000 / lo), ms: avg }; }
function gpuName() { if (pf.gpu) return pf.gpu; try { const gl = renderer.getContext(), x = gl.getExtension('WEBGL_debug_renderer_info'); pf.gpu = String(gl.getParameter(x ? x.UNMASKED_RENDERER_WEBGL : gl.RENDERER)).replace(/^ANGLE \((.*)\)$/, '$1').replace(/\s*\(0x[0-9a-f]+\)/gi, '').replace(/ Direct3D.*$| OpenGL.*$| vs_.*$/i, '').replace(/^(NVIDIA|AMD|Intel|Apple|Google)[^,]*, (ANGLE Metal Renderer: )?/i, ''); } catch { pf.gpu = 'Unknown'; } return pf.gpu; }
const goalFps = () => Math.min(cfg.goal, Math.max(60, pf.hz));
function pfWord(s) { const g = goalFps(); return s.low >= g * 0.9 && s.fps >= g * 0.95 ? ['Smooth', LIME] : s.fps >= g * 0.9 ? ['Good, with small dips', LIME] : s.fps >= g * 0.66 ? ['Okay. Try a lower preset', ORANGE] : ['Struggling. Use Low or Automatic', RED]; }
// draw the camp a few times at each preset and time it properly, by making the graphics card finish before the clock stops
async function pcTest(say) {
  const keep = { ...cfg }, out = [], gl = renderer.getContext(), px = new Uint8Array(4), cam = [camera.position.clone(), camera.quaternion.clone(), camera.fov, camera.view]; if (game.on) return null; pf.busy = 1; if (world !== 'camp') setWorld('camp'); const auto = perfMode, q0 = qual;
  try { perfMode = 'pretty'; const hid = []; for (const k of Object.keys(GFX)) { say(`Testing ${GFX_N[k]}`); Object.assign(cfg, GFX[k]); gfxApply(); await new Promise((r) => setTimeout(r, 60)); camera.clearViewOffset(); camera.position.set(6, 5.5, 40); camera.lookAt(0, 1, -6); camera.fov = 76; camera.updateProjectionMatrix(); camera.updateMatrixWorld(); skyBox.position.copy(camera.position); const shot2 = () => { renderer.shadowMap.needsUpdate = true; present(false); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); }; for (let i = 0; i < 4; i++) shot2(); const t = []; const T0 = performance.now(); while (t.length < 24 && performance.now() - T0 < 1200) { const a = performance.now(); shot2(); t.push(performance.now() - a); } t.sort((a, b) => a - b); const ms = t[(t.length * 0.6) | 0] * 1.25 + 2.2; out.push([k, Math.round(1000 / ms), ms]); await new Promise((r) => setTimeout(r)); } }
  finally { Object.assign(cfg, keep); perfMode = auto; qual = q0; camera.position.copy(cam[0]); camera.quaternion.copy(cam[1]); camera.fov = cam[2]; camera.updateProjectionMatrix(); gfxApply(); pf.busy = 0; }
  const g = goalFps(), ok = out.filter((o) => o[1] >= g * 1.1); pf.test = { out, best: (ok[ok.length - 1] || out[0])[0], g }; store.set('pctest', pf.test); return pf.test;
}
let hemiL = null; const litK = () => (cfg.look === 'real' ? [0.66, 1.42] : null);
function gfxApply() { pixelMode = cfg.px; gfxShadows(); setQual(perfMode === 'fast' ? 2 : qual); moon.castShadow = !!cfg.shadows; renderer.shadowMap.needsUpdate = true; }
function gfxPreset(k) { Object.assign(cfg, GFX[k]); saveCfg(); gfxApply(); }
