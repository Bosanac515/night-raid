// ===== The squad while you wait: who is the host, what everyone is looking at, and who is ready =====
const WHERE = { play: 'In the lobby', story: 'Looking at missions', gear: 'In the gunsmith', skills: 'Picking skills', squad: 'Setting up the crew', career: 'Reading their record', chal: 'Reading challenges', locker: 'Trying on outfits', hide: 'Looking round the Hideout', set: 'In settings', range: 'In the Hideout', bench: 'Building a gun', board: 'At the planning board', plan: 'Studying the map', away: 'In another window' };
const myWhere = () => (document.hidden ? 'away' : rangeOn ? ($('hqP').hidden ? 'range' : 'bench') : !$('hboard').hidden ? 'board' : tab === 'play' && document.body.classList.contains('planning') ? 'plan' : WHERE[tab] ? tab : 'play');
const cleanWhere = (w) => (typeof w === 'string' && Object.hasOwn(WHERE, w) ? w : 'play'), humansIn = () => net.roster.filter((r) => !r.bot), isHostRow = (r) => r.id === 'p0';
let sqMine = '', sqReady = false, sqFor = '';
// tell the others, but only when something changed
function squadTell(force) {
  if (net.phase !== 'lobby' || net.role === 'solo') { sqMine = ''; sqReady = false; $('sqS').hidden = true; document.body.classList.remove('sqon'); return; } const w = myWhere(), k = w + (sqReady ? 1 : 0); if (!force && k === sqMine && $('sqS').hidden === (screenNow !== 'menu' || tab === 'play' || humansIn().length < 2)) return; sqMine = k; const r = net.roster.find((q) => q.id === net.id); if (r) { r.at = w; r.rdy = sqReady; } const m = { t: 'st', i: net.id, w, r: sqReady ? 1 : 0 }; if (net.role === 'host') netCast(m); else netSend(m); squadMarks();
}
// the host keeps the list, and passes on who said what. Nobody can speak for somebody else
function squadHear(id, m) { const r = net.roster.find((q) => q.id === id); if (!r || r.bot) return; r.at = cleanWhere(m.w); r.rdy = !!m.r; if (net.role === 'host') netCast({ t: 'st', i: id, w: r.at, r: r.rdy ? 1 : 0 }); squadMarks(); }
setInterval(squadTell, 400);
// a new mission means everybody has to look again
function squadNew() { const k = net.role === 'host' ? (prof.play === 'vs' ? 'vs' + prof.vs.mode + prof.vs.map : opNow().id) : JSON.stringify([net.dn?.[2], net.v?.mode, net.v?.map]); if (sqFor && sqFor !== k && sqReady) { sqReady = false; toastSmall('The mission changed. Ready up again'); } sqFor = k; }
function readyFlip() { sqReady = !sqReady; sfx(sqReady ? 'unlock' : 'tick'); squadTell(true); }
function squadMarks() {
  if (net.phase !== 'lobby') { $('sqS').hidden = true; return; } const all = humansIn(), wait = all.filter((r) => !isHostRow(r) && !r.rdy), h = net.role === 'host', solo = all.length < 2;
  for (const d of $('slots').children) { const r = net.roster.find((q) => q.slot === +d.dataset.s); d.querySelector('.hst')?.remove(); d.querySelector('.wh')?.remove(); d.classList.toggle('rdy', !!r && !r.bot && (r.rdy || isHostRow(r)) && !solo); if (!r || r.bot) continue; if (isHostRow(r)) d.append(el('em', 'hst', 'HOST')); const w = el('small', 'wh', `${isHostRow(r) ? '' : r.rdy ? '✓ Ready. ' : ''}${WHERE[cleanWhere(r.at)]}`); d.append(w); }
  const vs = h ? prof.play === 'vs' : !!net.v, b = $('start'); b.textContent = !solo && wait.length ? 'START ANYWAY' : vs ? 'START MATCH' : 'START MISSION'; b.classList.toggle('early', !solo && !!wait.length); $('rdyN').textContent = solo ? '' : wait.length ? `Waiting for ${wait.map((r) => r.name).join(', ')}` : 'Everyone is ready'; $('rdy').hidden = h; $('rdy').textContent = sqReady ? '✓ READY. CLICK TO UNDO' : 'READY UP'; $('rdy').classList.toggle('on', sqReady); $('waitHost').textContent = sqReady ? 'Waiting for the host to start...' : 'Press Ready up when you are set. The host can also start without you.';
  // the same thing in short, on every other screen
  const S = $('sqS'); S.hidden = screenNow !== 'menu' || tab === 'play' || solo; document.body.classList.toggle('sqon', !S.hidden); if (S.hidden) return; S.replaceChildren(...all.map((r) => { const d = el('div', (r.rdy || isHostRow(r) ? 'rdy' : '') + (r.id === net.id ? ' me' : '')); d.style.setProperty('--c', COLORS[r.slot]); const q = el('span'); q.append(el('b', '', r.name + (r.id === net.id ? ' (you)' : '')), el('small', '', WHERE[cleanWhere(r.at)])); d.append(el('i', '', isHostRow(r) ? 'HOST' : r.rdy ? '✓' : '…'), q); return d; }), ...(h ? [] : [btn('big' + (sqReady ? ' on' : ''), readyFlip, sqReady ? '✓ Ready' : 'Ready up')]));
}
$('rdy').onclick = readyFlip;
