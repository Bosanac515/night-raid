// ===== The story board: every raid in order, over a globe that turns to where it happened =====
const storyDone = (id) => !!prof.ops?.[id] || (id === 'cabanatuan' && Object.keys(prof.best).length > 0);
const storyOpen = (i) => prof.all || i === 0 || !!OPS[i].camp || storyDone(OPS[i].id) || storyDone(OPS[i - 1].id);
const opNow = () => OPS.find((o) => o.id === prof.op) || OPS[0];
const opIs = () => !opNow().camp;   // false: the camp at Cabanatuan, with its own planning board
const opEra = (o) => ERA_NAMES.reduce((a, e) => (o.year >= e[0] ? e : a), ERA_NAMES[0]);
const CAMP_JOBS = ['Steal the prison ledger', 'Open the prison huts', 'Free the Captain', 'Get everyone out'];
// the list of jobs, read off the map itself without building it
function opJobs(o) {
  if (o.camp) return CAMP_JOBS;
  if (!o.jobs) { const out = [], n = () => 0, K = { hw: o.half[0], hd: o.half[1] }, M = new Proxy({ K }, { get: (t, k) => (k === 'K' ? K : k === 'use' || k === 'boom' || k === 'ko' || k === 'free' ? (x, z, l) => out.push(l) - 1 : k === 'hold' ? (x, z, s, l) => out.push(l) - 1 : n) }); o.build(M); o.jobs = out; }
  return o.jobs;
}

// ---- the globe: a little software sphere, chunky on purpose
const GS = 300, GR = 142, story = { sel: -1, lon: 0, lat: 20, toLon: 0, toLat: 20, t: 0, map: null, img: null, last: '' };
function storyMap() {
  if (story.map) return story.map;
  const c = document.createElement('canvas'); c.width = 720; c.height = 360; const g = c.getContext('2d'); g.fillStyle = '#2b6fd0'; g.fillRect(0, 0, 720, 360); g.strokeStyle = 'rgba(255,255,255,.13)'; g.lineWidth = 1; for (let x = 0; x <= 720; x += 40) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 360); g.stroke(); } for (let y = 0; y <= 360; y += 40) { g.beginPath(); g.moveTo(0, y); g.lineTo(720, y); g.stroke(); }
  for (const r of COASTS) { const south = Math.max(...r.filter((_, i) => i % 2)) < -55; g.fillStyle = south ? '#e8f4ff' : '#63c23f'; g.strokeStyle = south ? '#b8d0f0' : '#2f8a2a'; g.lineWidth = 2;
    // a coast that crosses the date line is carried on past the edge, then drawn again from the other side
    for (const shift of [-360, 0, 360]) { let wrap = 0; g.beginPath(); for (let i = 0; i < r.length; i += 2) { if (i && !south) { const d = r[i] - r[i - 2]; if (d > 180) wrap -= 360; else if (d < -180) wrap += 360; } g[i ? 'lineTo' : 'moveTo']((r[i] + wrap + shift + 180) * 2, (90 - r[i + 1]) * 2); } g.closePath(); g.fill(); g.stroke(); } }
  return (story.map = new Uint32Array(g.getImageData(0, 0, 720, 360).data.buffer));
}
function drawGlobe() {
  const cv = $('globe'), g = cv.getContext('2d'), map = storyMap(); story.img ||= g.createImageData(GS, GS); const out = new Uint32Array(story.img.data.buffer), D2R = Math.PI / 180, p0 = story.lat * D2R, l0 = story.lon * D2R, sp = Math.sin(p0), cp = Math.cos(p0), mid = GS / 2;
  for (let j = 0, k = 0; j < GS; j++) { const y = (mid - j - 0.5) / GR; for (let i = 0; i < GS; i++, k++) { const x = (i + 0.5 - mid) / GR, q = x * x + y * y; if (q > 1) { out[k] = q < 1.07 ? 0x50fff0a0 : 0; continue; } const z = Math.sqrt(1 - q), lat = Math.asin(z * sp + y * cp), lon = l0 + Math.atan2(x, z * cp - y * sp); let u = ((lon / D2R + 180) * 2) % 720; if (u < 0) u += 720; const v = map[Math.min(359, ((90 - lat / D2R) * 2) | 0) * 720 + (u | 0)], s = 0.42 + 0.58 * Math.max(0, z * 0.82 - x * 0.3 + y * 0.34); out[k] = 0xff000000 | (Math.min(255, ((v >> 16) & 255) * s) << 16) | (Math.min(255, ((v >> 8) & 255) * s) << 8) | Math.min(255, (v & 255) * s); } }
  g.putImageData(story.img, 0, 0);
  // where a place lands on the disc, or nothing when it is round the back
  const at = (lat, lon) => { const p = lat * D2R, dl = lon * D2R - l0, z = sp * Math.sin(p) + cp * Math.cos(p) * Math.cos(dl); return z < 0.04 ? null : [mid + GR * Math.cos(p) * Math.sin(dl), mid - GR * (cp * Math.sin(p) - sp * Math.cos(p) * Math.cos(dl))]; };
  const vec3 = ([la, lo]) => [Math.cos(la * D2R) * Math.cos(lo * D2R), Math.cos(la * D2R) * Math.sin(lo * D2R), Math.sin(la * D2R)];
  // the road through the story: finished legs solid, the rest dotted
  for (let n = 1; n < OPS.length; n++) { const a = vec3(OPS[n - 1].ll), b = vec3(OPS[n].ll), done = storyDone(OPS[n - 1].id); g.strokeStyle = n === story.sel ? '#ffc21a' : done ? '#fff6dc' : 'rgba(255,246,220,.45)'; g.lineWidth = n === story.sel ? 2.4 : 1.4; g.setLineDash(done || n === story.sel ? [] : [2, 4]); g.beginPath(); let pen = false; for (let i = 0; i <= 24; i++) { const t = i / 24, v = [0, 1, 2].map((q) => a[q] + (b[q] - a[q]) * t), l = Math.hypot(...v) || 1, p = at(Math.asin(v[2] / l) / D2R, Math.atan2(v[1], v[0]) / D2R); if (p) g[pen ? 'lineTo' : 'moveTo'](...p); pen = !!p; } g.stroke(); }
  g.setLineDash([]);
  OPS.forEach((o, n) => { const p = at(...o.ll); if (!p || n === story.sel) return; g.fillStyle = '#1a1440'; g.beginPath(); g.arc(p[0], p[1], 4.5, 0, TAU); g.fill(); g.fillStyle = storyDone(o.id) ? '#7be03a' : storyOpen(n) ? '#fff6dc' : '#8a84b0'; g.beginPath(); g.arc(p[0], p[1], 2.8, 0, TAU); g.fill(); });
  const o = OPS[story.sel], p = o && at(...o.ll); if (p) { const r = 9 + Math.sin(story.t * 5) * 2.5; g.strokeStyle = '#ffc21a'; g.lineWidth = 2.5; g.beginPath(); g.arc(p[0], p[1], r, 0, TAU); g.stroke(); g.fillStyle = '#1a1440'; g.beginPath(); g.arc(p[0], p[1], 6, 0, TAU); g.fill(); g.fillStyle = '#ff4f3f'; g.beginPath(); g.arc(p[0], p[1], 4, 0, TAU); g.fill(); g.font = '900 12px Nunito, sans-serif'; g.textAlign = 'center'; g.lineWidth = 4; g.strokeStyle = '#1a1440'; g.strokeText(o.n, p[0], p[1] - 15); g.fillStyle = '#fff'; g.fillText(o.n, p[0], p[1] - 15); }
}
function storyStep(dt) {
  story.t += dt; const dl = ((story.toLon - story.lon + 540) % 360) - 180, k = 1 - Math.exp(-3.2 * dt); story.lon += dl * k; story.lat += (story.toLat - story.lat) * k;
  if ((story.acc = (story.acc || 0) + dt) > (Math.abs(dl) > 0.4 ? 0.028 : 0.09)) { story.acc = 0; drawGlobe(); }
}

// ---- the cards
function storyPick(i, quiet) {
  story.sel = clamp(i, 0, OPS.length - 1); const o = OPS[story.sel], open2 = storyOpen(story.sel), best = prof.ops?.[o.id];
  story.toLon = o.ll[1]; story.toLat = clamp(o.ll[0] * 0.8, -40, 48); if (!quiet) sfx('page');
  $('stNum').textContent = `Mission ${story.sel + 1} of ${OPS.length} · ${opEra(o)[1]}`; $('stName').textContent = `${o.n}, ${o.year}`; $('stWhere').textContent = o.place; $('stBrief').textContent = open2 ? o.brief : `Finish ${OPS[story.sel - 1].n} to open this one.`;
  $('stJobs').replaceChildren(...(open2 ? opJobs(o) : []).map((j) => el('li', '', j)));
  $('stKit').textContent = !open2 ? '' : o.camp ? 'Your own loadout. Choose your way in and out, or run it as an escalation.' : `Mastery ${mastery(o.id)}/5. Plan your way in, way out, disguise and gear. Standard issue: ${ERA_KIT[o.era][2]}. Or bring a gun you bought, if it existed by then.`;
  $('stBest').textContent = best ? `${'★'.repeat(Math.round(best.stars))}${'☆'.repeat(5 - Math.round(best.stars))}  ${best.rank} · ${DIFF[best.diff]?.n || ''}` : storyDone(o.id) ? 'Completed' : '';
  $('stGo').disabled = $('stPick').disabled = !open2; $('stGo').textContent = open2 ? 'DEPLOY' : 'LOCKED';
  const cards = [...$('stRail').querySelectorAll('button')]; cards.forEach((c, n) => c.classList.toggle('on', n === story.sel)); const c = cards[story.sel], rail = $('stRail'); if (c) rail.scrollTo({ left: c.offsetLeft - rail.clientWidth / 2 + c.clientWidth / 2, behavior: quiet ? 'auto' : 'smooth' });
}
function drawStory() {
  const n = OPS.filter((o) => storyDone(o.id)).length; $('stProg').textContent = `${n} of ${OPS.length} complete · 1942 to 2026`; $('stBar').style.width = (n / OPS.length) * 100 + '%';
  const rail = $('stRail'); rail.replaceChildren(); let era = null;
  OPS.forEach((o, i) => { const e = opEra(o); if (e !== era) { era = e; const d = el('div', 'era'); d.append(el('b', '', e[1]), el('span', '', e[2])); rail.append(d); }
    const done = storyDone(o.id), open2 = storyOpen(i), b = btn((done ? 'done ' : '') + (open2 ? '' : 'lock'), () => storyPick(i), el('i', '', done ? '★' : open2 ? String(i + 1) : '🔒'), el('small', '', String(o.year)), el('b', '', o.n), el('span', '', o.place)); rail.append(b); });
  if (story.sel < 0) story.lon = opNow().ll[1] - 70;
  storyPick(Math.max(0, OPS.indexOf(opNow())), true);
}
function storyChoose() { const o = OPS[story.sel]; if (!storyOpen(story.sel)) return false; prof.op = o.id; prof.play = 'mission'; if (!o.camp) prof.plan.esc = null; changed(); return true; }
function setupStory() {
  $('stL').onclick = () => storyPick(story.sel - 1); $('stR').onclick = () => storyPick(story.sel + 1);
  $('stGo').onclick = () => { if (!storyChoose()) return; audioOn(); menuError(); if (net.role === 'client') return; if (net.role === 'solo') { netReset(); begin(playRoster()); } else setTab('play'); };
  $('stPick').onclick = () => { if (storyChoose()) { sfx('unlock'); document.body.classList.add('planning'); setTab('play'); } };
  $('storyBtn').onclick = () => { audioOn(); sfx('page'); setTab('story'); };
  $('stRail').addEventListener('wheel', (e) => { e.preventDefault(); $('stRail').scrollLeft += e.deltaY + e.deltaX; }, { passive: false });
  addEventListener('keydown', (e) => { if (screenNow !== 'menu' || tab !== 'story' || e.target.tagName === 'INPUT') return; if (e.code === 'ArrowRight' || e.code === 'KeyD') storyPick(story.sel + 1); if (e.code === 'ArrowLeft' || e.code === 'KeyA') storyPick(story.sel - 1); });
}
// after a win: remember it, and say what comes next
function storyWin(id, stars, rank, diff) { prof.ops ||= {}; const b = prof.ops[id]; if (!b || stars > b.stars) prof.ops[id] = { stars, rank, diff }; }
const storyNext = (id) => { const i = OPS.findIndex((o) => o.id === id); return i >= 0 ? OPS[i + 1] || null : null; };
