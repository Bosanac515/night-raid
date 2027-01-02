// ===== Online co-op: browsers connect straight to the host. PeerJS only introduces them. =====
const net = { role: 'solo', phase: 'menu', id: 'p0', code: '', peer: null, conns: new Map(), host: null, roster: [], calls: new Map() };
const PEER_OPTS = Q.get('peer') ? { host: Q.get('peer').split(':')[0], port: +Q.get('peer').split(':')[1], path: '/', config: { iceServers: [] } } : {};
const PEER_JS = 'https://cdn.jsdelivr.net/npm/peerjs@1.5.5/dist/peerjs.min.js';
const roomId = (c) => 'night-raid-v4-' + c;
// ===== Our own room server, used when the game is opened from it. It speaks the same few words as PeerJS, so the rest of the game cannot tell them apart =====
let ownServer = false, role = null;
// On our own site, online play stays put away until a key is entered in Settings. Playing alone never touches the server code:
// server.json is a plain file, and the server is only asked who you are if you turned online play on here before
const onHttp = /^http/.test(location.protocol) && !IN_ARTIFACT; if (onHttp) document.body.classList.add('locked');
function showOnline() {
  const b = document.body.classList; b.toggle('own', ownServer); b.toggle('locked', ownServer && !role); b.toggle('guest', ownServer && role === 'friend'); b.toggle('owner', role === 'owner');
  $('netBox').hidden = !ownServer; $('netState').textContent = role === 'owner' ? 'Online play is on. You can host and join.' : role ? 'Online play is on. You can join a friend’s game.' : 'Online play is off. Playing alone needs no key.';
  $('netOn').hidden = !!role; $('netOff').hidden = !role; $('bansBox').hidden = role !== 'owner'; if (!role) $('useBox').hidden = true; $('inviteNote').hidden = !(ownServer && !role && /^#[A-Za-z]{4}$/.test(location.hash));
}
const ask = async (path, body) => { const r = await fetch(path, body === undefined ? { cache: 'no-store' } : { method: 'POST', cache: 'no-store', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }); let j = {}; try { j = await r.json(); } catch { /* no words with it */ } return { ok: r.ok, status: r.status, ...j }; };
const resetAt = () => { const d = new Date(); d.setUTCHours(24, 0, 0, 0); return d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }); };
const spentText = () => `Online play is paused: today’s free allowance is nearly used up. It comes back at ${resetAt()}. Playing alone still works.`;
async function drawUse() {
  const box = $('useBox'); box.hidden = !role; if (!role) return; let u; try { u = await ask('usage'); } catch { u = null; }
  if (!u?.ok) { $('useText').textContent = 'Could not load today’s usage.'; return; }
  const left = Math.max(0, 100 - u.used * 100), shown = left > 99.9 && left < 100 ? '99.9' : left < 10 ? left.toFixed(1) : Math.floor(left); $('useFill').style.width = `${left}%`; $('useFill').classList.toggle('hot', left <= 20);
  $('useText').textContent = u.stopped ? spentText() : `${shown}% left today. Online play stops when ${Math.round((1 - u.stop) * 100)}% is left. Resets at ${resetAt()}.`;
}
async function drawBans(list) {
  if (role !== 'owner') return; try { list ||= (await ask('bans')).bans; } catch { list = null; } const box = $('bans'); if (!list) { box.textContent = 'Could not load the list.'; return; } if (!list.length) { box.textContent = 'Nobody is banned.'; return; }
  box.replaceChildren(...list.map((q) => { const d = document.createElement('div'); d.className = 'row'; const t = document.createElement('span'); t.textContent = `${q.ip} · ${new Date(q.at).toLocaleDateString()}`; const u = document.createElement('button'); u.type = 'button'; u.className = 'alt'; u.textContent = 'Unban'; u.onclick = async () => { try { drawBans((await ask('unban', { ip: q.ip })).bans); } catch { box.textContent = 'Could not reach the server.'; } }; d.append(t, u); return d; }));
}
async function netUnlock() {
  const i = $('netKey'), m = $('netMsg'), word = i.value.trim(); if (!word) { m.textContent = 'Type the key first.'; return; } m.textContent = 'Checking…';
  try { const r = await ask('unlock', { word }); if (r.ok) { role = r.role; store.set('online', 1); i.value = ''; m.textContent = ''; showOnline(); drawBans(); drawUse(); } else m.textContent = r.banned ? 'This connection is banned. Only the owner can lift it.' : `${r.error || 'That did not work.'}${r.left ? ` ${r.left} ${r.left === 1 ? 'try' : 'tries'} left before a ban.` : ''}`; } catch { m.textContent = 'Could not reach the server.'; }
}
async function netLock() { if (acct.email) { googleOut(); return; } try { await ask('lock', {}); } catch { /* forget it here anyway */ } role = null; store.set('online', 0); showOnline(); }
if (onHttp) fetch('server.json', { cache: 'no-store' }).then((r) => (r.ok ? r.json() : null)).catch(() => null).then(async (j) => {
  ownServer = j?.night === 1; if (ownServer && store.get('online', 0)) { try { const h = await ask('hello'); role = h.role || null; if (!role) store.set('online', 0); acctHello(h).catch(() => {}); } catch { /* offline: stays off until next time */ } } showOnline(); drawBans();
});
const ICE = { iceServers: Q.has('noice') ? [] : [{ urls: ['stun:stun.cloudflare.com:3478', 'stun:stun.l.google.com:19302'] }] };
class Ears { constructor() { this.h = {}; } on(k, f) { (this.h[k] ||= []).push(f); return this; } emit(k, ...a) { for (const f of this.h[k] || []) f(...a); } }
// The game itself goes straight from browser to browser. The room only makes the introduction, and carries the game if a
// direct link cannot be made. Each side says "from here on I am direct" through the room, so nothing arrives out of order.
class RoomWire {
  constructor(p, peer, cid, offer) {
    Object.assign(this, { p, peer, cid, tx: false, rx: false, done: false, hold: [], ice: [] }); const c = (this.pc = new RTCPeerConnection(ICE));
    c.onicecandidate = (e) => { if (e.candidate) this.sig({ ice: e.candidate.toJSON() }); };
    c.onconnectionstatechange = () => { clearTimeout(this.sick); const s = c.connectionState; if (s === 'failed' || s === 'closed') this.drop(); else if (s === 'disconnected') this.sick = setTimeout(() => this.drop(), 4000); };
    c.ondatachannel = (e) => this.use(e.channel); this.begin(offer).catch(() => this.drop());
  }
  async begin(offer) {
    const c = this.pc; if (!offer) { this.use(c.createDataChannel('game')); await c.setLocalDescription(await c.createOffer()); this.sig({ offer: c.localDescription.sdp }); return; }
    await c.setRemoteDescription({ type: 'offer', sdp: offer }); await c.setLocalDescription(await c.createAnswer()); this.sig({ answer: c.localDescription.sdp }); this.flush();
  }
  sig(o) { this.p.line(this.peer, { rtc: { c: this.cid, d: 1, ...o } }); }
  use(dc) {
    this.dc = dc; dc.onopen = () => { if (this.done || this.tx) return; this.sig({ sw: 1 }); this.tx = true; }; if (dc.readyState === 'open') dc.onopen(); dc.onclose = () => this.drop();
    dc.onmessage = (e) => { let m; try { m = JSON.parse(e.data); } catch { return; } if (this.rx) this.give(m); else this.hold.push(m); };
  }
  give(m) { this.p.links.get(this.peer)?.emit('data', m); }
  async hear(o) { try { if (o.answer) { await this.pc.setRemoteDescription({ type: 'answer', sdp: o.answer }); this.flush(); } if (o.ice) { this.ice.push(o.ice); if (this.pc.remoteDescription) this.flush(); } if (o.sw) { this.rx = true; for (const m of this.hold.splice(0)) this.give(m); } if (o.off) this.drop(true); } catch { this.drop(); } }
  flush() { for (const i of this.ice.splice(0)) this.pc.addIceCandidate(i).catch(() => {}); }
  send(s) { if (!this.tx || this.dc.readyState !== 'open' || s.length > 200000) return false; try { this.dc.send(s); return true; } catch { return false; } }
  drop(quiet) { if (this.done) return; this.done = true; this.tx = false; clearTimeout(this.sick); if (!quiet) this.sig({ off: 1 }); for (const m of this.hold.splice(0)) this.give(m); this.pc.close(); this.p.wires.delete(this.cid); }
}
class RoomLink extends Ears {   // one player as seen by another
  constructor(p, peer) { super(); this.p = p; this.peer = peer; this.open = true; }
  get direct() { return !!this.wire?.tx; }
  send(m) { this.text(JSON.stringify(m)); }
  text(s) { if (this.open && !this.wire?.send(s)) this.p.raw(`${this.peer}\t${s}`); }
  close() { if (!this.open) return; this.open = false; this.wire?.drop(true); if (this.p.host) this.p.raw(`kick\t${this.peer}`); else this.p.destroy(); this.emit('close'); }
}
class RoomCall extends Ears {   // voice goes straight from browser to browser; the room only passes the introductions
  constructor(p, peer, cid) { super(); this.p = p; this.peer = peer; this.cid = cid; this.wait = []; const c = (this.pc = new RTCPeerConnection(ICE)); c.onicecandidate = (e) => { if (e.candidate) this.sig({ ice: e.candidate.toJSON() }); }; c.ontrack = (e) => this.emit('stream', e.streams[0] || new MediaStream([e.track])); c.onconnectionstatechange = () => { if (['failed', 'closed'].includes(c.connectionState)) this.close(); }; }
  sig(o) { this.p.line(this.peer, { rtc: { c: this.cid, ...o } }); } feed(s) { for (const t of s.getTracks()) this.pc.addTrack(t, s); }
  async start(s) { this.feed(s); await this.pc.setLocalDescription(await this.pc.createOffer()); this.sig({ offer: this.pc.localDescription.sdp }); }
  async answer(s) { this.feed(s); await this.pc.setRemoteDescription({ type: 'offer', sdp: this.offer }); await this.pc.setLocalDescription(await this.pc.createAnswer()); this.sig({ answer: this.pc.localDescription.sdp }); this.flush(); }
  async hear(o) { try { if (o.answer) { await this.pc.setRemoteDescription({ type: 'answer', sdp: o.answer }); this.flush(); } if (o.ice) { this.wait.push(o.ice); if (this.pc.remoteDescription) this.flush(); } if (o.bye) this.close(true); } catch { /* voice is a bonus */ } }
  flush() { for (const i of this.wait.splice(0)) this.pc.addIceCandidate(i).catch(() => {}); }
  close(quiet) { if (this.done) return; this.done = true; if (!quiet) this.sig({ bye: 1 }); this.pc.close(); this.p.voices.delete(this.cid); this.emit('close'); }
}
class RoomPeer extends Ears {
  constructor(code, host) {
    super(); Object.assign(this, { host, links: new Map(), voices: new Map(), wires: new Map(), q: [], destroyed: false, disconnected: false, id: null }); const ws = (this.ws = new WebSocket(`${location.origin.replace(/^http/, 'ws')}/room/${code}${host ? '?as=host' : ''}`));
    ws.onmessage = (e) => { if (typeof e.data !== 'string' || e.data === 'pong') return; for (const l of e.data.split('\n')) { const t = l.indexOf('\t'); if (t > 0) { let m; try { m = JSON.parse(l.slice(t + 1)); } catch { continue; } this.take(l.slice(0, t), m); } } };
    ws.onclose = (e) => { clearInterval(this.tick); clearInterval(this.ping); if (this.destroyed) return; this.destroyed = true; for (const w of [...this.wires.values()]) w.drop(true); if (e.code === 4008 && !this.host) this.emit('spent'); const why = { 4004: 'peer-unavailable', 4008: 'limit', 4009: 'unavailable-id', 4029: 'full' }[e.code]; if (!this.id || why) { this.emit('error', { type: why || 'network' }); } for (const c of [...this.links.values()]) { c.open = false; c.emit('close'); } for (const v of [...this.voices.values()]) v.close(true); if (this.host && this.id) this.emit(e.code === 4008 ? 'spent' : 'lost'); };
    this.tick = setInterval(() => this.push(), 45); this.ping = setInterval(() => { if (ws.readyState === 1) ws.send('ping'); }, 45000);
  }
  raw(s) { this.q.push(s); } line(to, m) { this.raw(`${to}\t${JSON.stringify(m)}`); }
  push() { if (this.q.length && this.ws.readyState === 1) { let s = [], n = 0; for (const l of this.q) { if (n + l.length > 90000 && s.length) { this.ws.send(s.join('\n')); s = []; n = 0; } s.push(l); n += l.length + 1; } this.ws.send(s.join('\n')); this.q.length = 0; } }
  link(id) { let c = this.links.get(id); if (!c) this.links.set(id, (c = new RoomLink(this, id))); return c; }
  take(from, m) {
    if (from === '!') { this.id = m.you; this.emit('open', this.id); return; } if (from === '+') { const c = this.link(m); this.emit('connection', c); if (window.RTCPeerConnection && !Q.has('relay')) { const cid = 'g' + m + Math.random().toString(36).slice(2, 6); c.wire = new RoomWire(this, m, cid); this.wires.set(cid, c.wire); } return; } if (from === '-') { const c = this.links.get(m); this.links.delete(m); c?.wire?.drop(true); for (const v of [...this.voices.values()]) if (v.peer === m) v.close(true); if (c?.open) { c.open = false; c.emit('close'); } return; }
    if (m.rtc?.d) { const r = m.rtc; let w = this.wires.get(r.c); if (r.offer && !w) { if (!window.RTCPeerConnection || Q.has('relay')) return; w = new RoomWire(this, from, r.c, r.offer); this.wires.set(r.c, w); this.link(from).wire = w; } else w?.hear(r); return; }
    if (m.rtc) { const r = m.rtc; let v = this.voices.get(r.c); if (r.offer && !v) { v = new RoomCall(this, from, r.c); v.offer = r.offer; this.voices.set(r.c, v); this.emit('call', v); } else v?.hear(r); return; } this.links.get(from)?.emit('data', m);
  }
  connect() { const c = this.link('host'); setTimeout(() => c.emit('open'), 0); return c; }
  call(pid, s) { const v = new RoomCall(this, pid, this.id + Math.random().toString(36).slice(2, 7)); this.voices.set(v.cid, v); v.start(s).catch(() => v.close()); return v; }
  destroy() { if (this.destroyed) return; this.push(); this.destroyed = true; clearInterval(this.tick); clearInterval(this.ping); for (const w of [...this.wires.values()]) w.drop(true); for (const v of [...this.voices.values()]) v.close(true); this.ws.close(1000); } reconnect() {}
}
const loadPeer = () => (ownServer || window.Peer ? Promise.resolve() : new Promise((ok, no) => { const s = document.createElement('script'); s.src = PEER_JS; s.onload = ok; s.onerror = () => no(new Error('Could not load the co-op library. Check your connection.')); document.head.append(s); }));
const LOBBY_MSG = ['card', 'sug', 'hb', 'roster', 'start', 'lobby', 'hello', 'hq', 'st'];
function netSend(m) { if (rangeOn && !LOBBY_MSG.includes(m.t)) return; if (net.host?.open) net.host.send(m); }
function netCast(m, except) { if (rangeOn && !LOBBY_MSG.includes(m.t)) return; if (net.peer instanceof RoomPeer) { if (!net.conns.size) return; const all = [...net.conns.values()]; if (all.every((c) => c.ready && !c.direct)) { const x = except && net.conns.get(except); net.peer.line('*' + (x ? x.peer : ''), m); return; } } let s; for (const [id, c] of net.conns) if (id !== except && c.open && c.ready) { if (c.text) c.text((s ||= JSON.stringify(m))); else c.send(m); } }
function netTell(id, m) { const c = net.conns.get(id); if (c?.open) c.send(m); }
const roomSize = () => ((net.phase === 'game' ? game.vs : prof.play === 'vs') ? 8 : 6), freeSlot = () => Array.from({ length: roomSize() }, (_, i) => i).find((s) => !net.roster.some((r) => r.slot === s));
const cleanName = (s) => String(s || '').replace(/[^\p{L}\p{N} _.\-!?]/gu, '').trim().slice(0, 14) || 'Rookie';
const cleanCard = (m) => ({ name: cleanName(m?.name), load: cleanLoad(m?.load), le: Array.isArray(m?.le) && m.le.length === 4 ? m.le.map(cleanLoad) : undefined, mx: ERA_Y.includes(m?.mx) ? m.mx : 1945, look: cleanLook(m?.look), sk: cleanSk(m?.sk), cls: CLASSES[m?.cls] ? m.cls : 'assault' });
const myCard = () => cleanCard({ look: prof.look, name: store.get('name', ''), load: curLoad(), le: ERA_Y.map((y) => eraPick(curLoad(), y)), mx: topEra(), sk: prof.sk, cls: prof.cls });

function netReset() {
  for (const c of net.calls.values()) c.close?.(); net.calls.clear(); voice.dropAll(); leaveLobbyLook(); const p = net.peer; net.peer = null; net.host = null; net.conns.clear(); if (p && !p.destroyed) p.destroy();
  Object.assign(net, { role: 'solo', phase: 'menu', id: 'p0', code: '', roster: [] });
}
async function hostGame() {
  await loadPeer(); netReset(); net.role = 'host'; net.phase = 'lobby'; net.id = 'p0'; const abc = 'BCDFGHJKLMNPQRSTVWXZ'; let code; for (let i = 0; ; i++) { code = Array.from({ length: 4 }, () => abc[(Math.random() * abc.length) | 0]).join(''); try { await openPeer(roomId(code)); break; } catch (e) { if (i > 3 || !/taken/.test(e.message)) throw e; } }
  net.code = code; net.roster = [{ id: 'p0', slot: 0, pid: net.peer.id, ...myCard() }];
  net.peer.on('connection', (c) => {
    let id = null; c.seen = performance.now();
    c.on('data', (m) => {
      if (!m || typeof m !== 'object' || Array.isArray(m)) return; c.seen = performance.now(); if (m.t === 'hb') { if (id && m.e) { const p = Math.max(1, Math.round(performance.now() - m.e)); c.ms = c.ms ? Math.round(c.ms * 0.5 + p * 0.5) : p; (net.st ||= {})[id] = [clamp(m.f | 0, 0, 999), Math.min(c.ms, 9999)]; } return; }
      if (m.t === 'hello' && !id) {
        if (m.v !== VERSION) { c.send({ t: 'no', s: 'You and the host have different versions. Both refresh the page.' }); return; }
        if (net.phase === 'game') { const b = net.roster.find((r) => r.bot); if (freeSlot() === undefined && b) { net.roster = net.roster.filter((r) => r !== b); cast({ t: 'part', i: b.id }); } }
        const slot = freeSlot(); if (slot === undefined || game.phase === 'leave') { c.send({ t: 'no', s: 'That squad is full.' }); return; }
        id = 'p' + Math.random().toString(36).slice(2, 7); const r = { id, slot, pid: c.peer, ...cleanCard(m) }; net.conns.set(id, c);
        if (net.phase === 'game') { if (game.vs && MODES[game.vs.mode].teams) { const n = [0, 0]; for (const q of players.values()) n[q.team]++; r.team = n[0] <= n[1] ? 0 : 1; } cast({ t: 'join', r }); net.roster.push(r); c.ready = true; c.send({ t: 'welcome', id, roster: net.roster, dn: [game.diff, game.plan, game.opId, game.prep, game.best ? 1 : 0, game.mod ? { k: game.mod.k, id: game.mod.id, st: game.mod.st, seed: game.mod.seed } : 0], vs: game.vs ? vsState() : 0, game: { cr: cars.map((c) => [r2(c.x), r2(c.y), r2(c.z), r2(c.yaw), c.seats.map((q) => q || 0)]), f: fences.map((f, i) => (f.alive ? -1 : i)).filter((i) => i >= 0), d: game.huts, b: game.bar, tow: game.tow, T: game.T, c: sirens.map((s) => (s.cut ? 1 : 0)), pw: game.power, ph: game.phase, base: baseState(), sh: [...players.values()].filter((p) => p.sh > 0).map((p) => [p.id, Math.round(p.sh)]), out: [...players.values()].filter((p) => p.out).map((p) => [p.id, p.goneBy]), bx: guards.map((g) => g.boxed ?? -1), u: guards.map((g) => (g.bare ? 1 : 0)), dr: [...players.values()].filter((p) => p.dis).map((p) => [p.id, p.dis]) } }); }
        else { net.roster.push(r); c.ready = true; c.send({ t: 'welcome', id, roster: net.roster }); pushRoster(); sfx('chat'); }
      } else if (id) { if (m.t === 'card') { const r = net.roster.find((q) => q.id === id); if (r && net.phase === 'lobby') { Object.assign(r, cleanCard(m)); pushRoster(); } } else if (m.t === 'hq') { if (net.phase === 'lobby' && fair(id, m)) { m.i = id; hqHear(m); netCast(m, id); } } else if (m.t === 'st') { if (net.phase === 'lobby' && fair(id, m)) squadHear(id, m); } else if (m.t === 'sug') { const r = net.roster.find((q) => q.id === id); if (r && net.phase === 'lobby') { r.sug = cleanSug(m.s); pushRoster(); } } else if (game.on && !rangeOn && fair(id, m)) { try { hostHandle(id, m); } catch { /* ignore a malformed message */ } } }
    });
    const gone = () => { if (!id || net.conns.get(id) !== c) return; net.conns.delete(id); net.roster = net.roster.filter((r) => r.id !== id); voice.drop(id); if (game.on) cast({ t: 'part', i: id }); if (net.phase !== 'game') pushRoster(); id = null; }; c.gone = gone; c.on('close', gone); c.on('error', gone);
  });
  onLobby();
}
function pushRoster() { netCast({ t: 'roster', r: net.roster, dn: [prof.diff, cleanPlan(prof.plan), opNow().id, opNow().camp ? 0 : prepSaved(opNow().id), prof.bestG ? 1 : 0, modPick() || 0, opNow().heist ? heistCard(opNow().heist) : 0], v: prof.play === 'vs' ? cleanVs(prof.vs) : 0 }); onLobby(); }
function openPeer(id) {
  return new Promise((ok, no) => {
    const p = ownServer ? new RoomPeer(net.code || id.slice(-4), !!id) : id ? new window.Peer(id, PEER_OPTS) : new window.Peer(PEER_OPTS); net.peer = p; p.on('lost', () => { if (net.peer === p) quitToMenu('Lost the connection to the game server.'); }); p.on('spent', () => { if (net.peer === p) quitToMenu(spentText()); }); const to = setTimeout(() => no(new Error('The matchmaking server is not answering. Try again in a minute.')), 12000);
    p.on('open', () => { clearTimeout(to); ok(p); }); p.on('call', (call) => { call.answer(voice.out()); voice.attach(call); });
    p.on('error', (e) => { clearTimeout(to); const s = e.type === 'peer-unavailable' ? 'No squad with that code. Check it with the host.' : e.type === 'unavailable-id' ? 'That code is taken.' : e.type === 'full' ? 'That squad is full.' : e.type === 'limit' ? spentText() : e.type === 'browser-incompatible' ? 'This browser cannot do online co-op. Try Chrome or Edge.' : 'Connection problem: ' + (e.type || e.message); no(new Error(s)); net.fail?.(s); });
    p.on('disconnected', () => { if (net.peer === p && !p.destroyed) setTimeout(() => { if (net.peer === p && p.disconnected && !p.destroyed) p.reconnect(); }, 1500); });
  });
}
async function joinGame(code) {
  code = String(code).toUpperCase().replace(/[^A-Z]/g, ''); if (code.length !== 4) throw new Error('Codes are four letters.');
  await loadPeer(); netReset(); net.role = 'client'; net.code = code; await openPeer();
  await new Promise((ok, no) => {
    net.fail = (s) => no(new Error(s)); const to = setTimeout(() => no(new Error('Could not reach the host. Their network may be blocking it.')), 15000), c = net.peer.connect(roomId(code), { reliable: true, serialization: 'json' }); net.host = c;
    c.on('open', () => c.send({ t: 'hello', v: VERSION, ...myCard() }));
    c.on('data', (m) => {
      net.seen = performance.now(); if (m.t === 'hb') { if (m.st && typeof m.st === 'object') { net.st = m.st; net.ping = m.st[net.id]?.[1] || 0; } netSend({ t: 'hb', e: m.e, f: myFps() }); return; }
      if (m.t === 'welcome') { clearTimeout(to); net.fail = null; net.id = m.id; net.roster = m.roster; ok(); if (m.game) { onEvent({ t: 'start', r: m.roster, d: m.dn[0], n: m.dn[1], o: m.dn[2], x: m.dn[3], g: m.dn[4], mo: m.dn[5], v: m.vs ? m.vs.v : undefined }); if (m.vs) { vsCatchUp(m.vs); voice.callAll(); return; } m.game.cr?.forEach(([x, y, z, a, st], i) => { const c = cars[i]; if (!c) return; Object.assign(c, { x, y, z, yaw: a, tx: x, ty: y, tz: z, tyaw: a }); carPark(c); st.forEach((q, s) => { const p = q && players.get(q); if (p) { c.seats[s] = q; p.car = [i, s]; if (!s) c.sol.dead = true; } }); }); for (const i of m.game.f) { fences[i].alive = false; fences[i].solid.dead = true; fences[i].mesh.visible = false; } m.game.d.forEach((o, i) => { if (o) { doors[i].open = true; doors[i].solid.dead = true; doors[i].mesh.visible = false; } }); if (m.game.b) onEvent({ t: 'barracks' }); game.T = m.game.T; m.game.c.forEach((c, i) => (sirens[i].cut = !!c)); if (!m.game.pw) { game.power = 0; setPower(false); } if (m.game.ph !== 'brief') { game.phase = m.game.ph; hudGo(); } baseCatchUp(m.game.base); for (const [i, v] of m.game.sh || []) { const p = players.get(i); if (p) p.sh = v; } for (const [i, e] of m.game.out || []) { const p = players.get(i); if (p) { p.out = true; p.goneBy = e; } } mapV++; m.game.bx.forEach((b, i) => { if (b >= 0 && guards[i]) guards[i].boxed = b; }); m.game.u.forEach((b, i) => { if (b && guards[i]) { guards[i].bare = true; guards[i].char.setOutfit('undies'); guards[i].char.hatM.visible = false; } }); for (const [i, d] of m.game.dr) { const p = players.get(i); if (p) { p.dis = d; p.char.setOutfit(d === 2 ? 'officer' : 'grunt'); } } buildNav(); } else { net.phase = 'lobby'; onLobby(); } voice.callAll(); }
      else if (m.t === 'no') { clearTimeout(to); no(new Error(m.s)); }
      else if (m.t === 'hq') hqHear(m); else if (m.t === 'st') { if (m.i !== net.id) squadHear(m.i, m); }
      else if (m.t === 'roster') { net.roster = m.r; net.dn = m.dn; net.v = m.v; net.mySug = { ...m.r.find((r) => r.id === net.id)?.sug }; if (net.phase !== 'game') onLobby(); }
      else if (m.t === 'lobby') { net.roster = m.r; endToLobby(); netSend({ t: 'card', ...myCard() }); }
      else if (m.t === 's') applySnap(m); else if (game.on || m.t === 'start') onEvent(m);
    });
    c.on('close', () => { if (net.host === c) { quitToMenu('The host left, so the squad is closed.'); } });
  });
}
// heartbeat, so a closed laptop or crashed tab is noticed. Patient enough for a slow computer that is still loading the map
setInterval(() => {
  const now = performance.now(); if (now - (net.beat || now) > 6000) { for (const c of net.conns.values()) c.seen = now; net.seen = now; } net.beat = now;
  if (net.role === 'host') { const st = (net.st ||= {}); st[net.id] = [myFps(), 0]; for (const k in st) if (k !== net.id && !net.conns.has(k)) delete st[k]; netCast({ t: 'hb', e: now, st }); for (const c of [...net.conns.values()]) if (now - c.seen > 22000) { c.gone(); c.close(); } }
  else if (net.role === 'client' && net.phase !== 'menu') { netSend({ t: 'hb' }); if (now - net.seen > 24000) quitToMenu('Lost the connection to the host.'); }
}, 2000);
let netT = 0;
function netStep(dt) { if (rangeOn) return;
  if (net.role === 'solo' || !game.on || !me) return; netT -= dt; if (netT > 0) return; const slow = ownServer && !(isHost() ? [...net.conns.values()].every((c) => c.direct) : net.host?.direct); snapLag = slow ? 0.15 : 0.115; netT = game.phase === 'end' ? 0.5 : slow ? 0.1 : isHost() || ownServer ? 0.075 : 0.06;
  if (isHost()) netCast(snapshot()); else netSend({ t: 'me', p: [r2(me.pos.x), r2(me.pos.y), r2(me.pos.z), r2(me.yaw), r2(me.pitch)], f: (me.crouch ? 1 : 0) | (me.sprint ? 2 : 0) | (me.air ? 4 : 0) | (me.ads ? 8 : 0) | (me.rag ? 16 : 0) | (me.climb ? 64 : 0) | (me.slide ? 256 : 0) | (me.dive ? 512 : 0) | (me.shUp ? 1024 : 0) | (me.radio ? 2048 : 0) | (me.lnT < 0 ? 4096 : me.lnT > 0 ? 8192 : 0) | (me.sw === 1 ? 16384 : me.sw === 2 ? 32768 : 0) | (me.torch ? 65536 : 0), v: r2(voice.level), w: WPS.indexOf(me.wp), a: Math.max(0, PACT.indexOf(me.act || (L.mant ? 'vault' : ''))), r: r2(me.rel || 0) });
}

// ===== Which microphone. Left alone it follows the computer's default; picking one in Settings or the pause menu sticks =====
const micAudio = (id) => ({ echoCancellation: true, noiseSuppression: true, autoGainControl: true, ...(id ? { deviceId: { exact: id } } : {}) });
async function openMic() { const id = store.get('mic', ''); try { return await navigator.mediaDevices.getUserMedia({ audio: micAudio(id) }); } catch (e) { if (!id) throw e; return navigator.mediaDevices.getUserMedia({ audio: micAudio('') }); } }
async function drawMics() {
  let all = []; try { all = (await navigator.mediaDevices.enumerateDevices()).filter((d) => d.kind === 'audioinput' && d.deviceId && d.deviceId !== 'default' && d.deviceId !== 'communications'); } catch { /* no list to show */ }
  const want = store.get('mic', ''), list = [['', 'Computer’s default microphone'], ...all.map((d, i) => [d.deviceId, d.label || `Microphone ${i + 1}`])];
  if (want && !list.some(([id]) => id === want)) list.push([want, all.length ? 'Your chosen mic is unplugged: using the default' : 'Your chosen mic']);
  for (const el of document.querySelectorAll('.micpick')) { el.replaceChildren(...list.map(([id, n]) => new Option(n, id))); el.value = want; }
}
// talk for four seconds, watch the bar, then hear it back. Nothing of this goes to friends
let micTrial = null;
async function micTest() {
  if (micTrial) return micTrial.end?.(true);
  const say = (t) => { for (const e of document.querySelectorAll('.micsay')) e.textContent = t; }, fill = (v) => { for (const e of document.querySelectorAll('.micbar i')) e.style.width = `${v * 100}%`; }, label = (t) => { for (const e of document.querySelectorAll('.mictest')) e.textContent = t; };
  if (!navigator.mediaDevices?.getUserMedia) return say('No microphone available here.');
  const trial = (micTrial = {}); audioOn(); say('Allow the microphone if your browser asks.');
  let st; try { st = await openMic(); } catch { micTrial = null; return say('Could not open a microphone. Check it is plugged in and allowed for this site.'); }
  drawMics(); const src = AC.createMediaStreamSource(st), an = AC.createAnalyser(), buf = new Float32Array((an.fftSize = 512)), parts = []; src.connect(an); let loud = 0;
  const rec = window.MediaRecorder ? new MediaRecorder(st) : null; if (rec) { rec.ondataavailable = (e) => parts.push(e.data); rec.start(); }
  const tick = setInterval(() => { an.getFloatTimeDomainData(buf); let s = 0; for (const v of buf) s += v * v; const v = clamp(Math.sqrt(s / buf.length) * 5.5 - 0.04, 0, 1); loud = Math.max(loud, v); fill(v); }, 50), stop = setTimeout(() => trial.end(), 4000);
  label('Stop'); say(`Talk now: ${st.getAudioTracks()[0].label || 'your microphone'}`);
  trial.end = (quit) => {
    clearInterval(tick); clearTimeout(stop); fill(0); label('Test mic'); micTrial = null;
    const done = () => { st.getTracks().forEach((t) => t.stop()); src.disconnect(); if (quit) return say(''); if (loud < 0.06) return say('Heard nothing. Pick another microphone, or check this one is not muted.'); if (!parts.length) return say('Your mic is working.'); const a = new Audio(URL.createObjectURL(new Blob(parts, { type: parts[0].type }))); a.onended = () => { URL.revokeObjectURL(a.src); say('Your mic is working.'); }; say('Playing it back. That is your mic.'); a.play().catch(() => say('Your mic is working.')); };
    if (rec) { rec.onstop = done; rec.stop(); } else done();
  };
}

// ===== Proximity voice: you hear friends from where they stand, and so do the guards =====
const voice = {
  level: 0, on: false, held: false, dest: null, an: null, buf: null, peers: new Map(),
  out() { audioOn(); if (!this.dest) { this.dest = AC.createMediaStreamDestination(); const g = AC.createGain(); g.gain.value = 0; const o = AC.createOscillator(); o.connect(g); g.connect(this.dest); o.start(); } return this.dest.stream; },
  async toggle() {
    if (this.stream) { this.on = !this.on; this.apply(); micUI(); return; }
    this.out(); if (!navigator.mediaDevices?.getUserMedia) { toast('No microphone available here. Press B to shout instead.'); return; }
    let st; try { st = await openMic(); } catch { toast('Microphone is off. Press B to shout instead.'); return; }
    this.gate = AC.createGain(); this.an = AC.createAnalyser(); this.an.fftSize = 512; this.buf = new Float32Array(512); this.gate.connect(this.dest); this.gate.connect(this.an); this.on = true; this.plug(st); micUI(); drawMics(); toast('Mic on. Guards can hear you too.');
  },
  // friends keep hearing the same outgoing track, so a different mic can be slipped in underneath at any time
  plug(st) { this.src?.disconnect(); this.stream?.getTracks().forEach((t) => t.stop()); this.stream = st; this.src = AC.createMediaStreamSource(st); this.src.connect(this.gate); this.apply(); const t = st.getAudioTracks()[0]; if (t) t.onended = () => this.swap(); },
  async swap() {
    if (!this.stream) return; const n = (this.swaps = (this.swaps || 0) + 1);
    try { const st = await openMic(); if (n !== this.swaps) return st.getTracks().forEach((t) => t.stop()); this.plug(st); } catch { if (n !== this.swaps) return; this.src?.disconnect(); this.stream = null; this.on = false; micUI(); toast('Microphone is gone. Press B to shout instead.'); }
  },
  apply() { if (!this.stream) return; const open = this.on || this.held; this.gate.gain.value = open ? 1 : 0; this.stream.getAudioTracks().forEach((t) => (t.enabled = open)); },
  // the walkie-talkie: hold N and every friend hears you, however far off, out of the radio on their belt
  talkie() { const v = !!(game.on && !game.vs && !paused && game.phase === 'play' && me && inp.k.has('KeyN')); if (v !== this.held) { this.held = v; if (v && !this.stream && !this.asking) { this.asking = true; this.toggle().finally(() => (this.asking = false)); } this.apply(); sfx('squelch', null, v); } if (me) me.radio = v && !!this.stream; },
  step(dt) { this.talkie(); if (!this.an || !(this.on || this.held)) { this.level = 0; return; } this.an.getFloatTimeDomainData(this.buf); let s = 0; for (const v of this.buf) s += v * v; const r = clamp(Math.sqrt(s / this.buf.length) * 5.5 - 0.04, 0, 1); this.level = r > this.level ? r : damp(this.level, r, 7, dt); },
  callAll() { for (const r of net.roster) if (r.id !== net.id && !r.bot && r.pid && !net.calls.has(r.pid)) { const c = net.peer.call(r.pid, this.out()); if (c) this.attach(c); } },
  attach(call) {
    net.calls.set(call.peer, call);
    call.on('stream', (st) => { if (this.peers.has(call.peer)) return; const el = new Audio(); el.muted = true; el.srcObject = st; el.play().catch(() => {}); const src = AC.createMediaStreamSource(st), pan = AC.createPanner(); pan.panningModel = 'equalpower'; pan.distanceModel = 'linear'; pan.refDistance = 3; pan.maxDistance = 30; pan.rolloffFactor = 1; const g = AC.createGain(); g.gain.value = 1.5; src.connect(g); g.connect(pan); pan.connect(master);
      // the same voice again as radio: thin, crunchy, with a bed of static, and silent until they hold the button
      const hp = AC.createBiquadFilter(), lp = AC.createBiquadFilter(), sh = AC.createWaveShaper(), rg = AC.createGain(), hs = AC.createBufferSource(), hg = AC.createGain(); hp.type = 'highpass'; hp.frequency.value = 550; lp.type = 'lowpass'; lp.frequency.value = 2600; sh.curve = crunch; rg.gain.value = 0; hs.buffer = noiseBuf; hs.loop = true; hg.gain.value = 0.02; src.connect(hp); hs.connect(hg); hg.connect(hp); hp.connect(lp); lp.connect(sh); sh.connect(rg); rg.connect(master); hs.start(); this.peers.set(call.peer, { el, src, pan, g, rg, hs, on: false }); });
    call.on('close', () => this.dropPid(call.peer));
  },
  place() { for (const [pid, v] of this.peers) { const p = [...players.values()].find((q) => q.pid === pid); const at = p && game.on && game.phase === 'play' ? p.char.pts[H] : camera.position; v.pan.positionX.value = at.x; v.pan.positionY.value = at.y; v.pan.positionZ.value = at.z; const on = !!(p && p !== me && p.radio && game.on && !game.vs); if (on !== v.on) { v.on = on; sfx('squelch', null, on); } v.rg.gain.setTargetAtTime(on ? clamp((camera.position.distanceTo(at) - 3) / 9, 0.12, 1) * 0.7 : 0, AC.currentTime, 0.02); } },
  dropPid(pid) { const v = this.peers.get(pid); if (v) { v.src.disconnect(); v.pan.disconnect(); v.rg.disconnect(); v.hs.stop(); v.el.srcObject = null; this.peers.delete(pid); } net.calls.delete(pid); },
  drop(id) { const p = players.get(id); if (p?.pid) this.dropPid(p.pid); }, dropAll() { for (const k of [...this.peers.keys()]) this.dropPid(k); },
};
