// Off the Books online. The game itself is plain static files: anyone can play it alone, and that never runs this code.
// This code only runs for online play. Two words, both set as secrets:
//   HOST_WORD   yours alone: lets you start a game, join one, and lift bans
//   SQUAD_WORD  your friends': lets them join a game you started
// Or sign in with Google, with three more secrets. People on the lists need no word at all:
//   GOOGLE_ID      the client ID from Google (ends in .apps.googleusercontent.com)
//   HOST_EMAILS    yours, FRIEND_EMAILS theirs. Commas between them
// Signed-in people also get their progress kept here, so it follows them to another computer.
// Three wrong words from one address bans it for good. Only the owner can lift a ban.
// One room = one Durable Object that keeps nothing. One "gate" object remembers sign-ins, bans and how much of today's
// free allowance is gone. Online play switches itself off at 98% of it, until midnight UTC.
import { DurableObject } from 'cloudflare:workers';

// Cloudflare's free plan per day: 100,000 requests (100 game messages count as 5) and 13,000 GB-seconds of awake rooms
const STOP = 0.98, FREE = 100000, FREE_GBS = 13000, ROOM_GB = 0.128, PING_MS = 45000, TELL = 1000;
const today = () => new Date().toISOString().slice(0, 10);
const enc = new TextEncoder(), MAX_PLAYERS = 8, MAX_BYTES = 131072, KEEP = 60 * 60 * 24 * 60, STRIKES = 3, LONGEST = 200, SAVE_MAX = 180000;
const hex = (b) => [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, '0')).join('');
const sha = async (s) => hex(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(String(s))));
async function mark(word, salt) { const k = await crypto.subtle.importKey('raw', enc.encode(word), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']); return hex(await crypto.subtle.sign('HMAC', k, enc.encode(salt))); }
const tidy = (s) => String(s || '').trim().toLowerCase().slice(0, LONGEST);
const cookie = (req) => /(?:^|;\s*)nr=([0-9a-f]{64})/.exec(req.headers.get('Cookie') || '')?.[1] || '';
const json = (body, status = 200, extra = {}) => Response.json(body, { status, headers: { 'Cache-Control': 'no-store', ...extra } });
// read what was sent, but never more than it should be, whatever it claims about itself
async function body(req, max) { if (!req.body) return ''; const r = req.body.getReader(), l = []; let n = 0; for (;;) { const { done, value } = await r.read(); if (done) break; n += value.length; if (n > max) { r.cancel().catch(() => {}); throw new Error('too big'); } l.push(value); } const o = new Uint8Array(n); let i = 0; for (const c of l) { o.set(c, i); i += c.length; } return new TextDecoder().decode(o); }
const setCookie = (url, value, age) => `nr=${value}; Path=/; Max-Age=${age}; HttpOnly; SameSite=Strict${url.protocol === 'https:' ? '; Secure' : ''}`;
// who is asking. An IPv6 caller owns a whole /64 block, so the block is what gets banned
function address(req) {
  const ip = req.headers.get('CF-Connecting-IP') || 'local'; if (!ip.includes(':')) return ip;
  const [head, tail = ''] = ip.split('::'), a = head ? head.split(':') : [], b = tail ? tail.split(':') : [], all = ip.includes('::') ? [...a, ...Array(Math.max(0, 8 - a.length - b.length)).fill('0'), ...b] : a;
  return all.slice(0, 4).map((x) => parseInt(x || '0', 16).toString(16)).join(':') + '::/64';
}

// the fingerprints a sign-in is checked against, so changing a word signs everybody out
async function words(env) {
  const host = tidy(env.HOST_WORD), squad = tidy(env.SQUAD_WORD);
  // a missing HOST_WORD, or one equal to the friends word, means nobody can host: it fails shut, never open
  return { owner: host && host !== squad ? await mark(host, 'night-raid-owner-v2') : null, friend: squad ? await mark(squad, 'night-raid-friend-v2') : null, unban: env.UNBAN ? await mark(tidy(env.UNBAN), 'night-raid-unban') : '' };
}

// ---- Google: check the signed note their sign-in button hands over. Nothing in it is believed until the signature is
const list = (s) => String(s || '').toLowerCase().split(/[\s,;]+/).filter((e) => e.includes('@')).slice(0, 60);
const roleFor = (env, email) => (list(env.HOST_EMAILS).includes(email) ? 'owner' : list(env.FRIEND_EMAILS).includes(email) ? 'friend' : null);
const b64 = (s) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0)), part = (s) => JSON.parse(new TextDecoder().decode(b64(s)));
let certs = { at: 0, keys: [] };
async function googleKeys(env, kid) {
  if (Date.now() < certs.at && certs.keys.some((k) => k.kid === kid)) return certs.keys;
  const r = await fetch(env.GOOGLE_CERTS || 'https://www.googleapis.com/oauth2/v3/certs'); if (!r.ok) throw new Error('certs'); const age = Number(/max-age=(\d+)/.exec(r.headers.get('Cache-Control') || '')?.[1] || 3600);
  certs = { at: Date.now() + Math.min(age, 86400) * 1000, keys: (await r.json()).keys || [] }; return certs.keys;
}
async function googleUser(env, token) {
  const p = String(token || '').split('.'); if (p.length !== 3 || token.length > 4000) return null; const head = part(p[0]), body = part(p[1]); if (head.alg !== 'RS256') return null;
  const jwk = (await googleKeys(env, head.kid)).find((k) => k.kid === head.kid); if (!jwk) return null; const key = await crypto.subtle.importKey('jwk', { kty: jwk.kty, n: jwk.n, e: jwk.e, alg: 'RS256', ext: true }, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['verify']);
  if (!(await crypto.subtle.verify('RSASSA-PKCS1-v1_5', key, b64(p[2]), enc.encode(p[0] + '.' + p[1])))) return null; const now = Date.now() / 1000;
  if (body.aud !== String(env.GOOGLE_ID).trim() || !['accounts.google.com', 'https://accounts.google.com'].includes(body.iss) || !(body.exp > now - 30) || body.iat > now + 300 || !body.sub) return null;
  const email = String(body.email || '').toLowerCase(); return { sub: String(body.sub), email, sure: body.email_verified === true && (email.endsWith('@gmail.com') || !!body.hd) };
}

export default {
  async fetch(req, env) {
    const url = new URL(req.url), path = url.pathname, room = /^\/room\/([A-Z]{4})$/.exec(path);
    if (!room && !['/hello', '/unlock', '/lock', '/bans', '/unban', '/usage', '/google', '/save', '/guns'].includes(path)) return new Response('Not found', { status: 404 });
    const gate = env.GATE.getByName('gate'), w = await words(env), ip = address(req);
    // only our own page may send anything, so another site cannot spend someone's tries for them
    const origin = req.headers.get('Origin'); if (origin && origin !== url.origin) return new Response('Wrong place', { status: 403 });
    if (req.method === 'POST' && !origin) return new Response('Wrong place', { status: 403 });

    if (path === '/unlock' && req.method === 'POST') {
      if (!w.friend) return json({ error: 'Online play is not set up yet.' }, 503);
      if (Number(req.headers.get('Content-Length') || 0) > 2000) return json({ error: 'That is not a key.' }, 400);
      if (env.TRIES && !(await env.TRIES.limit({ key: ip })).success) return json({ error: 'Too fast. Wait a minute.' }, 429);
      let word = ''; try { word = tidy(JSON.parse(await body(req, 2000)).word); } catch { /* counts as wrong */ }
      if (!word) return json({ error: 'Type the key first.' }, 400);
      const [asOwner, asFriend] = [await mark(word, 'night-raid-owner-v2'), await mark(word, 'night-raid-friend-v2')];
      const role = w.owner && asOwner === w.owner ? 'owner' : asFriend === w.friend ? 'friend' : null, token = hex(crypto.getRandomValues(new Uint8Array(32)));
      // the gate decides in one step, so a burst of guesses cannot slip past the count
      const r = await gate.attempt(ip, role, role === 'owner' ? w.owner : w.friend, token, w.unban);
      if (r.banned) return json({ banned: true }, 403);
      if (!role) return json({ error: 'Wrong key.', left: r.left }, 401);
      return json({ role }, 200, { 'Set-Cookie': setCookie(url, token, KEEP) });
    }

    if (path === '/google' && req.method === 'POST') {
      if (!env.GOOGLE_ID) return json({ error: 'Google sign-in is not set up yet.' }, 503); if (Number(req.headers.get('Content-Length') || 0) > 6000) return json({ error: 'That did not look right.' }, 400);
      if (env.TRIES && !(await env.TRIES.limit({ key: ip })).success) return json({ error: 'Too fast. Wait a minute.' }, 429);
      let u = null; try { u = await googleUser(env, JSON.parse(await body(req, 6000)).credential); } catch { /* not a real one */ } if (!u) return json({ error: 'Google did not vouch for that sign-in. Try again.' }, 401);
      if (!u.sure) return json({ error: 'Use a Gmail address. Google cannot vouch for that one.' }, 403); const role = roleFor(env, u.email); if (!role) return json({ error: `${u.email} is not on the guest list yet. Ask the person who runs this game to add it.` }, 403);
      const token = hex(crypto.getRandomValues(new Uint8Array(32))), r = await gate.enter(ip, role, token, u.sub, u.email); if (r.banned) return json({ banned: true }, 403); return json({ role, email: u.email, save: r.save }, 200, { 'Set-Cookie': setCookie(url, token, KEEP) });
    }

    // a flood of made-up sign-ins stops here, before it can use up the day's allowance
    if (cookie(req) && env.CALLS && !(await env.CALLS.limit({ key: ip })).success) return json({ error: 'Too fast. Wait a minute.' }, 429);
    // no sign-in cookie, nothing to look up
    const who = cookie(req) ? await gate.who(cookie(req), ip, w, env.DAY_CAP, room ? 1 : 0, list(env.HOST_EMAILS), list(env.FRIEND_EMAILS)) : { role: null, banned: false };
    if (path === '/hello') return json({ night: 1, role: who.role, banned: who.banned, gid: env.GOOGLE_ID ? String(env.GOOGLE_ID).trim() : undefined, email: who.role ? who.email : undefined, saveAt: who.role ? who.saveAt : undefined });
    if (path === '/lock' && req.method === 'POST') { await gate.forget(cookie(req)); return json({ ok: true }, 200, { 'Set-Cookie': setCookie(url, '', 0) }); }
    if (path === '/save') {
      if (!who.role || !who.sub) return new Response('Sign in with Google first', { status: 401 }); if (req.method === 'GET') return json(await gate.load(who.sub)); if (req.method === 'DELETE') { if (!origin) return new Response('Wrong place', { status: 403 }); await gate.wipe(who.sub); return json({ ok: true }, 200, { 'Set-Cookie': setCookie(url, '', 0) }); }
      if (req.method !== 'POST') return new Response('No', { status: 405 }); if (Number(req.headers.get('Content-Length') || 0) > SAVE_MAX + 2000) return json({ error: 'That save is too big.' }, 413);
      let b = null; try { b = JSON.parse(await body(req, SAVE_MAX * 2)); } catch { /* not ours */ } if (!b || typeof b.data !== 'string' || b.data.length > SAVE_MAX) return json({ error: 'That is not a save.' }, 400); return json(await gate.keep(who.sub, b.data, Number(b.was) || 0, !!b.force));
    }
    // the community rack: guns your friends have built. Only people on the guest list can look or add
    if (path === '/guns') {
      if (!who.role) return new Response('Friends only', { status: 401 }); const me = who.sub || 'k' + (await sha(cookie(req))).slice(0, 20); let m = null;
      if (req.method === 'POST') { if (Number(req.headers.get('Content-Length') || 0) > 2500) return json({ error: 'Too big' }, 413); try { m = JSON.parse(await body(req, 2500)); } catch { return json({ error: 'That is not a gun.' }, 400); } } else if (req.method !== 'GET') return new Response('No', { status: 405 });
      const r = await gate.guns(me, who.role, m); return json(r, r.error ? 400 : 200);
    }
    if (path === '/usage') return who.role ? json(who.usage) : new Response('Friends only', { status: 401 });
    if (path === '/bans') return who.role === 'owner' ? json({ bans: await gate.bans() }) : new Response('Owner only', { status: 403 });
    if (path === '/unban' && req.method === 'POST') {
      if (who.role !== 'owner') return new Response('Owner only', { status: 403 });
      let target = ''; try { target = String(JSON.parse(await body(req, 500)).ip || '').slice(0, 60); } catch { /* nothing to lift */ }
      await gate.lift(target); return json({ bans: await gate.bans() });
    }
    if (room) {
      if (req.headers.get('Upgrade') !== 'websocket') return new Response('Expected a game', { status: 426 });
      if (who.banned || !who.role) return new Response('Friends only', { status: 401 });
      if (url.searchParams.get('as') === 'host' && who.role !== 'owner') return new Response('Only the owner can start a game', { status: 403 });
      // out of allowance: say so from here, without waking a room
      if (who.usage.stopped) { const [client, server] = Object.values(new WebSocketPair()); server.accept(); server.close(4008, 'daily limit'); return new Response(null, { status: 101, webSocket: client }); }
      return env.ROOMS.getByName(room[1]).fetch(req);
    }
    return new Response('No', { status: 405 });
  },
};

// Sign-ins and bans. Every method runs start to finish without waiting, so no two requests can interleave
export class Gate extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env); this.sql = ctx.storage.sql;
    this.sql.exec('CREATE TABLE IF NOT EXISTS fails (ip TEXT PRIMARY KEY, n INTEGER, at INTEGER)');
    this.sql.exec('CREATE TABLE IF NOT EXISTS sessions (token TEXT PRIMARY KEY, role TEXT, mark TEXT, at INTEGER)');
    this.sql.exec('CREATE TABLE IF NOT EXISTS people (token TEXT PRIMARY KEY, sub TEXT, email TEXT, at INTEGER)');
    this.sql.exec('CREATE TABLE IF NOT EXISTS saves (sub TEXT PRIMARY KEY, data TEXT, at INTEGER)');
    this.sql.exec('CREATE TABLE IF NOT EXISTS notes (k TEXT PRIMARY KEY, v TEXT)');
    this.sql.exec('CREATE TABLE IF NOT EXISTS spent (day TEXT PRIMARY KEY, calls INTEGER, msgs INTEGER, hits INTEGER, ms INTEGER)');
  }
  // today's tally: calls to these objects, game messages passed on, visits to the server code, and time rooms were awake
  add(calls, msgs, hits, ms) { this.sql.exec('INSERT INTO spent VALUES (?, ?, ?, ?, ?) ON CONFLICT(day) DO UPDATE SET calls = calls + excluded.calls, msgs = msgs + excluded.msgs, hits = hits + excluded.hits, ms = ms + excluded.ms', today(), calls, msgs, hits, ms); }
  usage(cap) {
    const r = this.sql.exec('SELECT * FROM spent WHERE day = ?', today()).toArray()[0] || { calls: 0, msgs: 0, hits: 0, ms: 0 }, free = Number(cap) || FREE;
    const used = Math.max((r.calls + r.msgs / 20) / free, r.hits / free, ((r.ms / 1000) * ROOM_GB) / FREE_GBS);
    return { used, stop: STOP, stopped: used >= STOP };
  }
  // a room reporting what it passed on
  spend(msgs, ms, cap) { this.add(1, msgs, 0, ms); this.sql.exec('DELETE FROM spent WHERE day < ?', today()); return this.usage(cap); }
  count(ip) { return this.sql.exec('SELECT n FROM fails WHERE ip = ?', ip).toArray()[0]?.n || 0; }
  attempt(ip, role, fp, token, unban) {
    this.add(1, 0, 1, 0);
    // the way back in if you ban yourself: give the UNBAN secret a new value and every ban is lifted once
    if (unban && this.sql.exec("SELECT v FROM notes WHERE k = 'unban'").toArray()[0]?.v !== unban) { this.sql.exec('DELETE FROM fails'); this.sql.exec("INSERT OR REPLACE INTO notes VALUES ('unban', ?)", unban); }
    const n = this.count(ip); if (n >= STRIKES) return { banned: true };
    if (!role) { this.sql.exec('INSERT OR REPLACE INTO fails VALUES (?, ?, ?)', ip, n + 1, Date.now()); return n + 1 >= STRIKES ? { banned: true } : { left: STRIKES - n - 1 }; }
    this.sql.exec('DELETE FROM fails WHERE ip = ?', ip); this.sql.exec('DELETE FROM sessions WHERE at < ?', Date.now() - KEEP * 1000);
    this.sql.exec('INSERT INTO sessions VALUES (?, ?, ?, ?)', token, role, fp, Date.now()); return {};
  }
  // somebody Google vouched for, who is on a list
  enter(ip, role, token, sub, email) {
    this.add(1, 0, 1, 0); if (role !== 'owner' && this.count(ip) >= STRIKES) return { banned: true }; if (role === 'owner') this.sql.exec('DELETE FROM fails WHERE ip = ?', ip);
    this.sql.exec('DELETE FROM people WHERE at < ?', Date.now() - KEEP * 1000); this.sql.exec('INSERT INTO people VALUES (?, ?, ?, ?)', token, sub, email, Date.now()); return { save: this.load(sub, 1) };
  }
  load(sub, quiet) { if (!quiet) this.add(1, 0, 0, 0); const s = this.sql.exec('SELECT data, at FROM saves WHERE sub = ?', sub).toArray()[0]; return s ? { data: s.data, at: s.at } : { at: 0 }; }
  // keep a save, unless a newer one from another computer is already here
  keep(sub, data, was, force) { this.add(1, 0, 1, 0); const at = this.sql.exec('SELECT at FROM saves WHERE sub = ?', sub).toArray()[0]?.at || 0; if (at !== was && !force) return { clash: true, at }; const now = Date.now(); this.sql.exec('INSERT OR REPLACE INTO saves VALUES (?, ?, ?)', sub, data, now); return { at: now }; }
  who(token, ip, w, cap, rooms, hosts = [], friends = []) {
    this.add(1 + rooms, 0, 1, 0);
    const banned = this.count(ip) >= STRIKES, s = token ? this.sql.exec('SELECT role, mark, at FROM sessions WHERE token = ?', token).toArray()[0] : null;
    const g = !s && token ? this.sql.exec('SELECT sub, email, at FROM people WHERE token = ?', token).toArray()[0] : null;
    // the lists are read fresh every time, so taking somebody off one signs them out
    if (g) { const role = g.at > Date.now() - KEEP * 1000 ? (hosts.includes(g.email) ? 'owner' : friends.includes(g.email) ? 'friend' : null) : null; return { role: banned && role !== 'owner' ? null : role, banned: banned && role !== 'owner', usage: this.usage(cap), sub: g.sub, email: g.email, saveAt: this.sql.exec('SELECT at FROM saves WHERE sub = ?', g.sub).toArray()[0]?.at || 0 }; }
    const good = s && s.at > Date.now() - KEEP * 1000 && s.mark === (s.role === 'owner' ? w.owner : w.friend);
    // the owner stays the owner even from a banned address: the sign-in cannot be guessed, and it is how bans get lifted
    return { role: good && (!banned || s.role === 'owner') ? s.role : null, banned: banned && !(good && s.role === 'owner'), usage: this.usage(cap) };
  }
  forget(token) { this.add(1, 0, 0, 0); this.sql.exec('DELETE FROM sessions WHERE token = ?', token); this.sql.exec('DELETE FROM people WHERE token = ?', token); }
  wipe(sub) { this.add(1, 0, 1, 0); for (const q of ['DELETE FROM saves WHERE sub = ?', 'DELETE FROM people WHERE sub = ?']) this.sql.exec(q, sub); try { this.sql.exec('DELETE FROM likes WHERE who = ? OR gun IN (SELECT id FROM guns WHERE who = ?)', sub, sub); this.sql.exec('DELETE FROM guns WHERE who = ?', sub); } catch { /* no rack yet */ } }
  guns(me, role, m) {
    this.add(1, 0, m ? 1 : 0, 0); this.sql.exec('CREATE TABLE IF NOT EXISTS guns (id INTEGER PRIMARY KEY AUTOINCREMENT, who TEXT, byn TEXT, n TEXT, w TEXT, p TEXT, at INTEGER)'); this.sql.exec('CREATE TABLE IF NOT EXISTS likes (gun INTEGER, who TEXT, PRIMARY KEY (gun, who))');
    const txt = (v, n) => String(v ?? '').replace(/[\u0000-\u001f<>]/g, '').trim().slice(0, n);
    if (m?.add) {
      const a = m.add, p = {}; for (const [k, v] of Object.entries(a.p && typeof a.p === 'object' ? a.p : {}).slice(0, 10)) if (/^[a-z]{2,8}$/.test(k) && /^[\w-]{1,16}$/.test(String(v))) p[k] = String(v); const n = txt(a.n, 22), w = txt(a.w, 16); if (!n || !/^[\w-]{2,16}$/.test(w)) return { error: 'That is not a gun.' };
      const same = this.sql.exec('SELECT id FROM guns WHERE who = ? AND n = ?', me, n).toArray()[0]; if (same) this.sql.exec('UPDATE guns SET w = ?, p = ?, byn = ?, at = ? WHERE id = ?', w, JSON.stringify(p), txt(a.by, 14), Date.now(), same.id);
      else { if (this.sql.exec('SELECT COUNT(*) AS c FROM guns WHERE who = ?', me).toArray()[0].c >= 12) return { error: 'You have twelve up already. Take one down first.' }; if (this.sql.exec('SELECT COUNT(*) AS c FROM guns').toArray()[0].c >= 200) return { error: 'The rack is full.' }; this.sql.exec('INSERT INTO guns (who, byn, n, w, p, at) VALUES (?, ?, ?, ?, ?, ?)', me, txt(a.by, 14), n, w, JSON.stringify(p), Date.now()); }
    }
    if (m?.like) { const g = Number(m.like) | 0; if (this.sql.exec('SELECT 1 FROM likes WHERE gun = ? AND who = ?', g, me).toArray().length) this.sql.exec('DELETE FROM likes WHERE gun = ? AND who = ?', g, me); else if (this.sql.exec('SELECT 1 FROM guns WHERE id = ?', g).toArray().length) this.sql.exec('INSERT INTO likes VALUES (?, ?)', g, me); }
    if (m?.del) { const g = Number(m.del) | 0, own = this.sql.exec('SELECT who FROM guns WHERE id = ?', g).toArray()[0]; if (own && (own.who === me || role === 'owner')) { this.sql.exec('DELETE FROM guns WHERE id = ?', g); this.sql.exec('DELETE FROM likes WHERE gun = ?', g); } }
    return { guns: this.sql.exec('SELECT g.id, g.who, g.byn, g.n, g.w, g.p, (SELECT COUNT(*) FROM likes l WHERE l.gun = g.id) AS likes, (SELECT COUNT(*) FROM likes l WHERE l.gun = g.id AND l.who = ?) AS liked FROM guns g ORDER BY likes DESC, g.at DESC LIMIT 200', me).toArray().map((g) => ({ id: g.id, by: g.byn, n: g.n, w: g.w, p: JSON.parse(g.p), likes: g.likes, liked: !!g.liked, mine: g.who === me })) };
  }
  bans() { this.add(1, 0, 0, 0); return this.sql.exec('SELECT ip, at FROM fails WHERE n >= ? ORDER BY at DESC LIMIT 100', STRIKES).toArray(); }
  lift(ip) { this.add(1, 0, 0, 0); this.sql.exec('DELETE FROM fails WHERE ip = ?', ip); }
}

// Lines look like "who<TAB>json". Players send lines addressed to someone; the room swaps in who they came from.
export class Room extends DurableObject {
  constructor(ctx, env) { super(ctx, env); this.msgs = 0; this.ms = 0; this.last = 0; this.told = 0; ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('ping', 'pong')); }
  // count what was passed on, and tell the gate now and then. Over the line, everyone is sent home
  tally(n) { const now = Date.now(); if (now - this.last < 10000) this.ms += now - this.last; else this.told = now; this.last = now; this.msgs += n; if (this.msgs >= TELL || now - this.told > 60000) this.ctx.waitUntil(this.report()); }
  async report() {
    const msgs = this.msgs, ms = this.ms; if (!msgs) return; this.msgs = 0; this.ms = 0; this.told = Date.now();
    if ((await this.env.GATE.getByName('gate').spend(msgs, ms, this.env.DAY_CAP)).stopped) for (const w of this.live()) w.close(4008, 'daily limit');
  }
  // nobody needs more than a hundred lines of game a second. The host talks to everybody, so it gets more
  calm(ws) { const now = Date.now(), m = (this.pace ||= new WeakMap()); let q = m.get(ws); if (!q || now - q.t > 5000) m.set(ws, (q = { t: now, n: 0 })); return ++q.n <= 500; }
  live(tag) { return this.ctx.getWebSockets(tag).filter((w) => w.readyState === 1); }
  async fetch(req) {
    const host = new URL(req.url).searchParams.get('as') === 'host', [client, server] = Object.values(new WebSocketPair()), shut = (code, why) => { server.accept(); server.close(code, why); return new Response(null, { status: 101, webSocket: client }); };
    if (host && this.live('host').length) return shut(4009, 'taken'); if (!host && !this.live('host').length) return shut(4004, 'no squad'); if (this.live().length >= MAX_PLAYERS + 2) return shut(4029, 'full');
    const id = host ? 'host' : 'c' + crypto.randomUUID().slice(0, 8); this.ctx.acceptWebSocket(server, [id]); server.serializeAttachment({ id, at: Date.now() }); server.send(`!\t${JSON.stringify({ you: id })}`); if (!host) for (const h of this.live('host')) h.send(`+\t${JSON.stringify(id)}`); return new Response(null, { status: 101, webSocket: client });
  }
  webSocketMessage(ws, data) {
    if (typeof data !== 'string' || data.length > MAX_BYTES) return; const me = ws.deserializeAttachment()?.id; if (!me) return; if (!this.calm(ws)) { ws.close(4030, 'too fast'); return; } this.tally(1); const out = new Map(), all = me === 'host' ? this.live() : null, put = (w, s) => { const l = out.get(w); if (l) l.push(s); else out.set(w, [s]); };
    for (const line of data.split('\n')) {
      const t = line.indexOf('\t'); if (t < 1) continue; const to = line.slice(0, t), s = me + line.slice(t);
      if (all && to[0] === '*') { const not = to.slice(1); for (const w of all) { const id = w.deserializeAttachment()?.id; if (id !== 'host' && id !== not) put(w, s); } } else if (to === 'kick' && all) { for (const w of this.live(line.slice(t + 1))) w.close(4001, 'kicked'); } else for (const w of this.live(to)) if (w !== ws) put(w, s);
    }
    for (const [w, l] of out) try { w.send(l.join('\n')); } catch { /* it is closing */ }
  }
  webSocketClose(ws) { this.gone(ws); } webSocketError(ws) { this.gone(ws); }
  gone(ws) { const { id, at } = ws.deserializeAttachment() || {}; if (!id) return; this.msgs += Math.floor((Date.now() - at) / PING_MS); this.ctx.waitUntil(this.report()); if (id === 'host') { if (!this.live('host').some((w) => w !== ws)) for (const w of this.live()) if (w !== ws) w.close(4000, 'host left'); } else for (const h of this.live('host')) h.send(`-\t${JSON.stringify(id)}`); }
}
