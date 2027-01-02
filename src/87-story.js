// ===== The story board: every raid in order, over a globe that turns to where it happened =====
const storyDone = (id) => !!prof.ops?.[id] || (id === 'cabanatuan' && Object.keys(prof.best).length > 0);
const storyOpen = (i) => OPS[i].run ? runOpen(OPS[i]) : OPS[i].qm && !OPS[i].act ? finOpen(OPS[i]) : OPS[i].chap === 'old' ? prof.all || (storyDone('makin') && (OPS[i - 1].chap !== 'old' || storyDone(OPS[i - 1].id))) : OPS[i].chap === 'crew' ? storyKnown(HEISTS[OPS[i].heist]) && (prof.all || topEra() >= OPS[i].era) : OPS[i].heist ? prof.all || (storyDone('makin') && topEra() >= OPS[i].era) : prof.all || i <= 1 || !!OPS[i].camp || storyDone(OPS[i].id) || (OPS[i - 1].chap !== OPS[i].chap ? storyDone('makin') : storyDone(OPS[i - 1].id));
const raidNow = () => OPS.find((o) => o.id === prof.op) || OPS[0];
const opNow = () => (prof.play === 'school' ? SCHOOL : prof.play === 'boss' ? HUNTS.find((h) => h.id === prof.hunt && huntOpen(h)) || HUNTS[0] : prof.play === 'war' ? WARS.find((h) => h.id === prof.war && huntOpen(h)) || WARS[0] : prof.play === 'wave' ? WAVES.find((h) => h.id === prof.wave && huntOpen(h)) || WAVES[1] : (prof.setup && setupOf(prof.setup)?.heist === prof.op && setupOf(prof.setup)) || raidNow());
const opIs = () => !opNow().camp;   // false: the camp at Cabanatuan, with its own planning board
const HDEC = {}, opEra = (o) => o.heist ? (HDEC[o.id] ||= [o.year, `${Math.floor(o.year / 10) * 10}s`, `${ERA_LAB[o.era] || 'Wartime'} guns`]) : ERA_NAMES.reduce((a, e) => (o.year >= e[0] ? e : a), ERA_NAMES[0]);
const CAMP_JOBS = ['Steal the prison ledger', 'Open the prison huts', 'Free the Captain', 'Get everyone out'];
// the list of jobs, read off the map itself without building it
const ANY = new Proxy(() => ANY, { get: (t, k) => (k === Symbol.toPrimitive ? () => 0 : ANY), apply: () => ANY });   // stands in for a whole map when only the job list is wanted
function opJobs(o) {
  if (o.camp) return CAMP_JOBS;
  if (o.heist) return o.setup ? [] : HEISTS[o.id].set.map((q) => q[1] + (q[3] === 'opt' ? ' (optional)' : q[3] ? ` (${q[3]} way)` : ''));
  if (!o.jobs) { const out = [], n = () => 0, K = { hw: o.half[0], hd: o.half[1] }, M = new Proxy({ K }, { get: (t, k) => (k === 'K' ? (o.raw ? ANY : K) : k === 'job' && o.raw ? (q, x, z, l) => out.push(l) - 1 : k === 'use' || k === 'boom' || k === 'ko' || k === 'free' ? (x, z, l) => out.push(l) - 1 : k === 'hold' ? (x, z, s, l) => out.push(l) - 1 : o.raw ? ANY : n) }); (o.raw || o.build).call(o, M); o.jobs = out; }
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
  for (let n = 1; n < OPS.length; n++) { if (chapOf(OPS[n]) !== chapOf(OPS[n - 1]) || chapOf(OPS[n]) !== story.chap) continue; const a = vec3(OPS[n - 1].ll), b = vec3(OPS[n].ll), done = storyDone(OPS[n - 1].id); g.strokeStyle = n === story.sel ? '#ffc21a' : done ? '#fff6dc' : 'rgba(255,246,220,.45)'; g.lineWidth = n === story.sel ? 2.4 : 1.4; g.setLineDash(done || n === story.sel ? [] : [2, 4]); g.beginPath(); let pen = false; for (let i = 0; i <= 24; i++) { const t = i / 24, v = [0, 1, 2].map((q) => a[q] + (b[q] - a[q]) * t), l = Math.hypot(...v) || 1, p = at(Math.asin(v[2] / l) / D2R, Math.atan2(v[1], v[0]) / D2R); if (p) g[pen ? 'lineTo' : 'moveTo'](...p); pen = !!p; } g.stroke(); }
  g.setLineDash([]);
  OPS.forEach((o, n) => { const p = at(...o.ll); if (!p || n === story.sel || chapOf(o) !== story.chap) return; g.fillStyle = '#1a1440'; g.beginPath(); g.arc(p[0], p[1], 4.5, 0, TAU); g.fill(); g.fillStyle = storyDone(o.id) ? '#7be03a' : storyOpen(n) ? '#fff6dc' : '#8a84b0'; g.beginPath(); g.arc(p[0], p[1], 2.8, 0, TAU); g.fill(); });
  const o = OPS[story.sel], p = o && at(...o.ll); if (p) { const r = 9 + Math.sin(story.t * 5) * 2.5; g.strokeStyle = '#ffc21a'; g.lineWidth = 2.5; g.beginPath(); g.arc(p[0], p[1], r, 0, TAU); g.stroke(); g.fillStyle = '#1a1440'; g.beginPath(); g.arc(p[0], p[1], 6, 0, TAU); g.fill(); g.fillStyle = '#ff4f3f'; g.beginPath(); g.arc(p[0], p[1], 4, 0, TAU); g.fill(); g.font = '900 12px Nunito, sans-serif'; g.textAlign = 'center'; g.lineWidth = 4; g.strokeStyle = '#1a1440'; g.strokeText(o.n, p[0], p[1] - 15); g.fillStyle = '#fff'; g.fillText(o.n, p[0], p[1] - 15); }
}
function storyStep(dt) {
  story.t += dt; const dl = ((story.toLon - story.lon + 540) % 360) - 180, k = 1 - Math.exp(-3.2 * dt); story.lon += dl * k; story.lat += (story.toLat - story.lat) * k;
  if ((story.acc = (story.acc || 0) + dt) > (Math.abs(dl) > 0.4 ? 0.028 : 0.09)) { story.acc = 0; drawGlobe(); }
}

// ---- pictures of each place, taken in the game itself
const shotUrl = (o) => hush0(o) ? 'repeating-linear-gradient(45deg,#1a1440 0 26px,#120d30 26px 52px)' : `url("shots/${o.id}.jpg"), linear-gradient(135deg, hsl(${(OPS.indexOf(o) * 47) % 360} 55% 42%), hsl(${(OPS.indexOf(o) * 47 + 60) % 360} 50% 22%))`;
function heroTo(o) { if (story.hero === o.id) return; story.hero = o.id; const a = $('stA'), b = $('stB'), on = a.classList.contains('on') ? b : a, off = on === a ? b : a; on.style.backgroundImage = shotUrl(o); on.classList.remove('on'); void on.offsetWidth; on.classList.add('on'); off.classList.remove('on'); }
// ---- chapters: the raids, and whatever else there is to play through
const chapOf = (o) => o.chap || 'raids', CHAPS = [['raids', 'The raids'], ['heist', 'The heists'], ['run', 'The runs'], ['crew', 'Your crew'], ['old', 'Old Ledgers'], ['end', '?']], chapList = () => OPS.filter((o) => chapOf(o) === story.chap);
// ---- the cards
function storyPick(i, quiet) {
  story.sel = clamp(i, 0, OPS.length - 1); const o = OPS[story.sel], open2 = storyOpen(story.sel), best = prof.ops?.[o.id], list = chapList(), at = list.indexOf(o), guest = watching();
  story.toLon = o.ll[1]; story.toLat = clamp(o.ll[0] * 0.8, -40, 48); if (!quiet) sfx('page'); heroTo(o);
  $('stNum').textContent = hush0(o) ? `${at + 1} of ${list.length}` : `${o.chap === 'crew' ? 'Story' : o.heist ? 'Heist' : o.run ? 'Run' : 'Mission'} ${at + 1} of ${list.length} · ${opEra(o)[1]}`; $('stName').textContent = dispN(o); $('stWhere').textContent = hush0(o) ? 'Place unknown' : `${o.place} · ${o.year}`; $('stLet').textContent = `Letters ${lettersHad().length}/${LETTERS.length}`; $('stBrief').textContent = hush0(o) ? (open2 ? 'Nobody will tell you what this one is.' : o.act ? 'You will know when it is time.' : raidsDone() < RAIDS20.length ? `Finish all ${RAIDS20.length} raids. You have done ${raidsDone()}.` : 'Not yet.') : open2 ? o.brief : (o.chap === 'old' && at === 0 ? 'Pym found a box. Finish Makin Island and he will let you open it.' : o.chap === 'crew' ? `${MATES[HEISTS[o.id].own].n} has something on ${HEISTS[o.id].own === 2 ? 'her' : 'his'} mind. Opens at two hearts${topEra() < o.era ? ` and with ${o.era} guns` : ''}. Talk in the Hideout, and bring ${HEISTS[o.id].own === 2 ? 'her' : 'him'} along.` : o.heist || o.run ? `Opens when you reach the ${ERA_LAB[o.era] || 'first'} guns and have done Makin Island.` : `Finish ${list[at - 1]?.n || 'the one before'} to open this one.`);
  $('stJobs').replaceChildren(...(open2 && !hush0(o) ? opJobs(o) : []).map((j) => el('li', '', j)));
  const got = o.camp || o.heist || o.run || o.qm || isOld(o) ? 0 : mastery(o.id); $('stMast').replaceChildren(...(o.camp || o.heist || o.run || o.qm || isOld(o) || !open2 ? [] : [0, 1, 2, 3, 4].map((n) => el('i', n < got ? 'f' : '')))); $('stMast').title = `Mastery ${got} of 5`;
  $('stKit').textContent = !open2 ? '' : isOld(o) ? `${ERA_KIT[o.era][2]}. Everybody gets the same.` : o.qm ? (hush0(o) ? '' : 'Any weapon you own.') : o.camp ? `Guns and gear from the ${o.era || 1945} era. Choose your way in and out, or run it as an escalation.` : `Mastery ${got} of 5. Standard issue: ${ERA_KIT[o.era][2]}. You can bring anything of yours from that era or older.`;
  { const e = eraOfOp(o), up = topEra() > e, on = guest ? !!net.dn?.[4] : !!prof.bestG, g = $('stGear'); g.hidden = !open2 || !up; g.disabled = guest; g.textContent = on ? 'Best gear' : 'Era gear'; g.classList.toggle('on', on); g.onclick = () => { prof.bestG = on ? 0 : 1; sfx('mech', null, 'bolt'); changed(); storyPick(story.sel, true); if (net.role === 'host') pushRoster(); }; if (up && open2) $('stKit').textContent = on ? 'Best gear: your newest weapons. Time records and cases count, achievements do not.' : `Era gear: ${e} weapons or older. Everything counts.`; }
  if (o.run && open2) $('stKit').textContent = `A load is worth ${money(stashPrice(o.good, o.era))} today. Buyers on the way out pay ${o.fence.map((f) => Math.round(f[3] * 100) + '%').join(', ')}.`;
  { const n = dogsFor(o.id, prof.diff); if (open2 && n) $('stKit').textContent += ` Guard dogs: ${n}. Dog treats or scent spray help.`; }
  { const n = prof.side?.[o.id]; if (open2 && n) $('stKit').textContent += ` Side jobs done: ${n}.`; }
  $('stBest').textContent = best ? `${'★'.repeat(Math.round(best.stars))}${'☆'.repeat(5 - Math.round(best.stars))}  ${best.rank} · ${DIFF[best.diff]?.n || ''}${best.te ? ` · best ${clock(best.te)}` : ''}${best.tb ? ` · ${clock(best.tb)} with best gear` : ''}` : storyDone(o.id) ? 'Completed' : '';
  $('stGo').hidden = guest; $('stPick').hidden = guest || !!o.heist; $('stSug').hidden = !guest; $('stSug').textContent = net.mySug?.op === o.id ? 'Suggested ✓' : 'Suggest this one'; $('stGo').disabled = $('stPick').disabled = !open2; $('stGo').textContent = !open2 ? 'LOCKED' : o.heist ? 'OPEN THE BOARD' : net.role === 'host' ? 'CHOOSE' : 'DEPLOY';
  $('stPay').textContent = open2 && !hush0(o) ? `Pays ${payText(o, guest ? net.dn?.[0] ?? 1 : prof.diff, Math.max(1, net.roster?.filter((r) => !r.bot).length || 1))}${tired(o.id) < 1 ? '. Less because you just did it' : ''}` : '';
  const cards = [...$('stRail').querySelectorAll('button')]; cards.forEach((c, n) => c.classList.toggle('on', n === at)); const c = cards[at], rail = $('stRail'); if (c) requestAnimationFrame(() => rail.scrollTo({ left: c.offsetLeft - Math.min(rail.clientWidth * 0.3, 420), behavior: quiet ? 'auto' : 'smooth' }));
}
const storyMove = (d) => { const l = chapList(), n = l[clamp(l.indexOf(OPS[story.sel]) + d, 0, l.length - 1)]; storyPick(OPS.indexOf(n)); };
function drawStory(keep) {
  let now = watching() ? lobbyOp() : raidNow(); if (now.boss || now.war || now.wave || now.setup) now = raidNow(); if (keep !== true) story.chap = chapOf(now); const list = chapList(), n = list.filter((o) => storyDone(o.id)).length; $('stProg').textContent = `${n} of ${list.length} complete`; $('stBar').style.width = (n / list.length) * 100 + '%';
  $('stChap').replaceChildren(...CHAPS.map(([k, t]) => btn(k === story.chap ? 'on' : '', () => { story.chap = k; drawStory(true); storyPick(OPS.indexOf(chapList()[0])); }, t)));
  const rail = $('stRail'); rail.replaceChildren(); let era = null;
  list.forEach((o, k) => { const e = opEra(o), i = OPS.indexOf(o); if (e !== era) { era = e; const d = el('div', 'era'); d.append(el('b', '', e[1]), el('span', '', e[2])); rail.append(d); }
    const done = storyDone(o.id), open2 = storyOpen(i), b = btn((done ? 'done ' : '') + (open2 ? '' : 'lock'), () => storyPick(i), el('i', '', done ? '★' : open2 ? String(k + 1) : '🔒'), el('small', '', hush0(o) ? '' : String(o.year)), el('b', '', dispN(o)), el('span', '', dispP(o))); if (hush0(o)) b.classList.add('qm'); b.style.setProperty('background-image', shotUrl(o), 'important'); rail.append(b); });
  if (story.sel < 0) story.lon = now.ll[1] - 70;
  if (keep !== true) storyPick(Math.max(0, OPS.indexOf(now)), true);
}
// the picture of the chosen mission on the play card and in the lobby
function missionTile(box, can) {
  if (lobbyOp().boss || lobbyOp().war || lobbyOp().wave) { huntCards(box, can); $(box).classList.add('hcards'); return; } $(box).classList.remove('hcards'); if (lobbyOp().setup) { const o = lobbyOp(), d = el('div', 'mtile'); d.style.backgroundImage = `url("shots/${o.heist}.jpg")`; d.append(btn('go', () => can && boardOpen(o.heist), el('span', '', `Setup for ${HEISTS[o.heist].n}`), el('b', '', o.n), el('em', '', 'Board'))); $(box).replaceChildren(d); return; } const o = lobbyOp(), list = OPS.filter((q) => chapOf(q) === chapOf(o)), i = list.indexOf(o), d = el('div', 'mtile'); d.style.backgroundImage = shotUrl(o); const go = btn('go', () => { audioOn(); sfx('page'); setTab('story'); }, el('span', '', `${o.chap === 'crew' ? 'Story' : o.heist ? 'Heist' : o.run ? 'Run' : 'Mission'} ${i + 1} of ${list.length} · ${hush0(o) ? '?' : o.year}`), el('b', '', dispN(o)), el('em', '', can ? 'Story' : 'Browse')); d.append(go);
  if (can) for (const [s, k, t] of [[-1, 'l', '‹'], [1, 'r', '›']]) { const q = list[i + s], b = btn('ar ' + k, () => { if (!q || !storyOpen(OPS.indexOf(q))) return sfx('dry'); prof.op = q.id; prof.setup = null; if (!q.camp) prof.plan.esc = null; sfx('page'); changed(); if (net.phase === 'lobby') onLobby(); else drawPlay(); }, t); b.setAttribute('aria-label', s < 0 ? 'Previous mission' : 'Next mission'); d.append(b); }
  $(box).replaceChildren(d);
}

// ===== Suggestions: friends in the lobby point at parts of the plan, the host decides =====
const SUG_KEYS = ['op', 'in', 'out', 'kit', 'tool', 'hs', 'hap', 'hcr'];
const cleanSug = (s) => { const o = {}; for (const k of SUG_KEYS) if (typeof s?.[k] === 'string' && s[k].length < 24) o[k] = s[k]; return o; };
function suggest(k, v) {   // a friend taps something they like; tapping it again takes it back
  const s = (net.mySug ||= {}); if (k === 'op') { const was = s.op; net.mySug = was === v ? {} : { op: v }; } else if (s[k] === v) delete s[k]; else s[k] = v; sfx('sync'); netSend({ t: 'sug', s: net.mySug });
}
const sugAll = () => net.roster.filter((r) => r.sug && Object.keys(r.sug).length && !r.bot);
function sugMark(b, k, v) { const who = sugAll().filter((r) => r.sug[k] === v); if (!who.length) return b; const d = el('span', 'sugs'); for (const r of who) { const f = faceIcon(r.slot, COLORS[r.slot], 0, SKINS[r.slot]); f.title = `${r.name} suggests this`; d.append(f); } b.append(d); return b; }
function sugText(r) {
  const s = r.sug, o = lobbyOp(); if (o.heist && !(s.op && s.op !== o.id)) { const t = [], q = SETUPS.find((e) => e.id === s.hs), c = s.hcr?.split(':'); if (q) t.push(`do ${q.n} next`); if (s.hap) t.push(`go ${s.hap === 'loud' ? 'loud' : 'quiet'}`); if (c && CREW[c[0]]) t.push(+c[1] ? `hire ${CREW[c[0]][2][c[1] - 1] || ''}` : `skip the ${CREW[c[0]][0].toLowerCase()}`); return t.join(', '); } const A = o.camp ? null : opSpots(opArena(o.id)), out = []; const nm = (l, v) => l.find((q) => q.id === v)?.n;
  if (s.op && s.op !== o.id) { const q = OPS.find((e) => e.id === s.op); if (q) out.push(q.n); } const a = nm(A ? A.ins : INSERT, s.in), b = nm(A ? A.outs : EXITS, s.out), c = A ? nm(OP_KITS, s.kit) : TOOLS[s.tool]?.n; if (a) out.push('in by ' + a); if (b) out.push('out by ' + b); if (c) out.push('bring ' + c.toLowerCase()); return out.join(', ');
}
function sugUse(r) {
  const s = r.sug; let n = 0; if (s.op) { const i = OPS.findIndex((o) => o.id === s.op); if (i >= 0 && storyOpen(i)) { prof.op = s.op; if (opIs()) prof.plan.esc = null; n++; } } const o = opNow(); if (o.heist) { const B = boardOf(o.heist), q = SETUPS.find((e) => e.id === s.hs && e.heist === o.heist), c = s.hcr?.split(':'); if (s.hap) { B.ap = s.hap === 'loud' ? 'loud' : 'quiet'; n++; } if (c && CREW[c[0]]) { B.crew[c[0]] = clamp(c[1] | 0, 0, 2); n++; } if (q && !B.d[q.sub]) { boardId = o.heist; r.sug = {}; boardGo(q); pushRoster(); return; } if (n) { r.sug = {}; sfx('unlock'); changed(); pushRoster(); return; } }
  if (o.camp) { const P = prof.plan; for (const [k, l] of [['in', INSERT], ['out', EXITS]]) { const q = l.find((e) => e.id === s[k]); if (q && open(q)) { P[k] = q.id; n++; } } if (TOOLS[s.tool] && open(TOOLS[s.tool])) { P.tool = s.tool; n++; } }
  else { const S = opSpots(opArena(o.id)); for (const [k, l] of [['in', S.ins], ['out', S.outs], ['kit', OP_KITS]]) { const q = l.find((e) => e.id === s[k]); if (q && prepOpen(o.id, q)) { prepChoose(o.id, k, q.id); n++; } } }
  if (!n) { sfx('dry'); toast('You have not unlocked that yet'); return; } r.sug = {}; sfx('unlock'); changed(); onLobby();
}
function drawSugs() { const h = net.role === 'host'; $('lSugs').replaceChildren(...sugAll().map((r) => { const t = sugText(r); if (!t) return ''; const d = el('div'); d.append(faceIcon(r.slot, COLORS[r.slot], 0, SKINS[r.slot]), el('span', '', `${r.id === net.id ? 'You suggest' : r.name + ' suggests'}: ${t}`)); if (h) d.append(btn('alt', () => sugUse(r), 'Use it')); return d; }).filter(Boolean)); }
function storyChoose() { const o = OPS[story.sel]; if (!storyOpen(story.sel)) return false; prof.op = o.id; prof.play = 'mission'; if (!o.camp) prof.plan.esc = null; changed(); return true; }
function setupStory() {
  $('stL').onclick = () => storyMove(-1); $('stR').onclick = () => storyMove(1); $('stSug').onclick = () => { suggest('op', OPS[story.sel].id); storyPick(story.sel, true); };
  $('stGo').onclick = () => { if (!storyChoose()) return; prof.setup = null; if (raidNow().heist) { setTab('play'); boardOpen(prof.op); return; } audioOn(); menuError(); if (net.role === 'client') return; if (net.role === 'solo') { netReset(); begin(playRoster()); } else setTab('play'); };
  $('stPick').onclick = () => { if (storyChoose()) { prof.setup = null; if (raidNow().heist) { setTab('play'); boardOpen(prof.op); return; } sfx('unlock'); document.body.classList.add('planning'); setTab('play'); } };
  $('storyBtn').onclick = () => { audioOn(); sfx('page'); setTab('story'); };
  $('stRail').addEventListener('wheel', (e) => { e.preventDefault(); $('stRail').scrollLeft += e.deltaY + e.deltaX; }, { passive: false });
  addEventListener('keydown', (e) => { if (screenNow !== 'menu' || tab !== 'story' || e.target.tagName === 'INPUT') return; if (e.code === 'ArrowRight' || e.code === 'KeyD') storyMove(1); if (e.code === 'ArrowLeft' || e.code === 'KeyA') storyMove(-1); });
}
// after a win: remember it, and say what comes next
const clock = (t) => `${(t / 60) | 0}:${String(Math.round(t) % 60).padStart(2, '0')}`;
// stars, and two stopwatches: one for era gear and one for best gear
function storyWin(id, stars, rank, diff, T, won) { prof.ops ||= {}; const b = prof.ops[id], n = !b || stars > b.stars ? { ...b, stars, rank, diff } : { ...b }, k = game.best ? 'tb' : 'te'; if (T > 0 && (!n[k] || T < n[k])) { if (n[k]) won?.push(['New best time', `${clock(T)}, was ${clock(n[k])}`, 0]); n[k] = T; } if (!prof.ops[id] && letterNew(id)) won?.push(['A letter for you', 'Read it on the Story page', 0]); prof.ops[id] = n; }
const storyNext = (id) => { const i = OPS.findIndex((o) => o.id === id); return i >= 0 && OPS[i + 1]?.chap === OPS[i].chap ? OPS[i + 1] : null; };
