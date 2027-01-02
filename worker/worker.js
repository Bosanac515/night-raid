// Off the Books online. The game itself is plain static files: anyone can play it alone, and that never runs this code.
// This code only runs for online play. Two words, both set as secrets:
//   HOST_WORD   yours alone: lets you start a game, join one, and lift bans
//   SQUAD_WORD  your friends': lets them join a game you started
// Three wrong words from one address bans it for good. Only the owner can lift a ban.
// One room = one Durable Object that keeps nothing. One "gate" object remembers sign-ins, bans and how much of today's
// free allowance is gone. Online play switches itself off at 98% of it, until midnight UTC.
import { DurableObject } from 'cloudflare:workers';

// Cloudflare's free plan per day: 100,000 requests (100 game messages count as 5) and 13,000 GB-seconds of awake rooms
const STOP = 0.98, FREE = 100000, FREE_GBS = 13000, ROOM_GB = 0.128, PING_MS = 45000, TELL = 1000;
const today = () => new Date().toISOString().slice(0, 10);
const enc = new TextEncoder(), MAX_PLAYERS = 8, MAX_BYTES = 131072, KEEP = 60 * 60 * 24 * 60, STRIKES = 3, LONGEST = 200;
const hex = (b) => [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, '0')).join('');
async function mark(word, salt) { const k = await crypto.subtle.importKey('raw', enc.encode(word), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']); return hex(await crypto.subtle.sign('HMAC', k, enc.encode(salt))); }
const tidy = (s) => String(s || '').trim().toLowerCase().slice(0, LONGEST);
const cookie = (req) => /(?:^|;\s*)nr=([0-9a-f]{64})/.exec(req.headers.get('Cookie') || '')?.[1] || '';
const json = (body, status = 200, extra = {}) => Response.json(body, { status, headers: { 'Cache-Control': 'no-store', ...extra } });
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

export default {
  async fetch(req, env) {
    const url = new URL(req.url), path = url.pathname, room = /^\/room\/([A-Z]{4})$/.exec(path);
    if (!room && !['/hello', '/unlock', '/lock', '/bans', '/unban', '/usage'].includes(path)) return new Response('Not found', { status: 404 });
    const gate = env.GATE.getByName('gate'), w = await words(env), ip = address(req);
    // only our own page may send anything, so another site cannot spend someone's tries for them
    const origin = req.headers.get('Origin'); if (origin && origin !== url.origin) return new Response('Wrong place', { status: 403 });
    if (req.method === 'POST' && !origin) return new Response('Wrong place', { status: 403 });

    if (path === '/unlock' && req.method === 'POST') {
      if (!w.friend) return json({ error: 'Online play is not set up yet.' }, 503);
      if (Number(req.headers.get('Content-Length') || 0) > 2000) return json({ error: 'That is not a key.' }, 400);
      if (env.TRIES && !(await env.TRIES.limit({ key: ip })).success) return json({ error: 'Too fast. Wait a minute.' }, 429);
      let word = ''; try { word = tidy((await req.json()).word); } catch { /* counts as wrong */ }
      if (!word) return json({ error: 'Type the key first.' }, 400);
      const [asOwner, asFriend] = [await mark(word, 'night-raid-owner-v2'), await mark(word, 'night-raid-friend-v2')];
      const role = w.owner && asOwner === w.owner ? 'owner' : asFriend === w.friend ? 'friend' : null, token = hex(crypto.getRandomValues(new Uint8Array(32)));
      // the gate decides in one step, so a burst of guesses cannot slip past the count
      const r = await gate.attempt(ip, role, role === 'owner' ? w.owner : w.friend, token, w.unban);
      if (r.banned) return json({ banned: true }, 403);
      if (!role) return json({ error: 'Wrong key.', left: r.left }, 401);
      return json({ role }, 200, { 'Set-Cookie': setCookie(url, token, KEEP) });
    }

    // no sign-in cookie, nothing to look up
    const who = cookie(req) ? await gate.who(cookie(req), ip, w, env.DAY_CAP, room ? 1 : 0) : { role: null, banned: false };
    if (path === '/hello') return json({ night: 1, role: who.role, banned: who.banned });
    if (path === '/lock' && req.method === 'POST') { await gate.forget(cookie(req)); return json({ ok: true }, 200, { 'Set-Cookie': setCookie(url, '', 0) }); }
    if (path === '/usage') return who.role ? json(who.usage) : new Response('Friends only', { status: 401 });
    if (path === '/bans') return who.role === 'owner' ? json({ bans: await gate.bans() }) : new Response('Owner only', { status: 403 });
    if (path === '/unban' && req.method === 'POST') {
      if (who.role !== 'owner') return new Response('Owner only', { status: 403 });
      let target = ''; try { target = String((await req.json()).ip || '').slice(0, 60); } catch { /* nothing to lift */ }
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
  who(token, ip, w, cap, rooms) {
    this.add(1 + rooms, 0, 1, 0);
    const banned = this.count(ip) >= STRIKES, s = token ? this.sql.exec('SELECT role, mark, at FROM sessions WHERE token = ?', token).toArray()[0] : null;
    const good = s && s.at > Date.now() - KEEP * 1000 && s.mark === (s.role === 'owner' ? w.owner : w.friend);
    // the owner stays the owner even from a banned address: the sign-in cannot be guessed, and it is how bans get lifted
    return { role: good && (!banned || s.role === 'owner') ? s.role : null, banned: banned && !(good && s.role === 'owner'), usage: this.usage(cap) };
  }
  forget(token) { this.add(1, 0, 0, 0); this.sql.exec('DELETE FROM sessions WHERE token = ?', token); }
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
  live(tag) { return this.ctx.getWebSockets(tag).filter((w) => w.readyState === 1); }
  async fetch(req) {
    const host = new URL(req.url).searchParams.get('as') === 'host', [client, server] = Object.values(new WebSocketPair()), shut = (code, why) => { server.accept(); server.close(code, why); return new Response(null, { status: 101, webSocket: client }); };
    if (host && this.live('host').length) return shut(4009, 'taken'); if (!host && !this.live('host').length) return shut(4004, 'no squad'); if (this.live().length >= MAX_PLAYERS + 2) return shut(4029, 'full');
    const id = host ? 'host' : 'c' + crypto.randomUUID().slice(0, 8); this.ctx.acceptWebSocket(server, [id]); server.serializeAttachment({ id, at: Date.now() }); server.send(`!\t${JSON.stringify({ you: id })}`); if (!host) for (const h of this.live('host')) h.send(`+\t${JSON.stringify(id)}`); return new Response(null, { status: 101, webSocket: client });
  }
  webSocketMessage(ws, data) {
    if (typeof data !== 'string' || data.length > MAX_BYTES) return; const me = ws.deserializeAttachment()?.id; if (!me) return; this.tally(1); const out = new Map(), all = me === 'host' ? this.live() : null, put = (w, s) => { const l = out.get(w); if (l) l.push(s); else out.set(w, [s]); };
    for (const line of data.split('\n')) {
      const t = line.indexOf('\t'); if (t < 1) continue; const to = line.slice(0, t), s = me + line.slice(t);
      if (all && to[0] === '*') { const not = to.slice(1); for (const w of all) { const id = w.deserializeAttachment()?.id; if (id !== 'host' && id !== not) put(w, s); } } else if (to === 'kick' && all) { for (const w of this.live(line.slice(t + 1))) w.close(4001, 'kicked'); } else for (const w of this.live(to)) if (w !== ws) put(w, s);
    }
    for (const [w, l] of out) try { w.send(l.join('\n')); } catch { /* it is closing */ }
  }
  webSocketClose(ws) { this.gone(ws); } webSocketError(ws) { this.gone(ws); }
  gone(ws) { const { id, at } = ws.deserializeAttachment() || {}; if (!id) return; this.msgs += Math.floor((Date.now() - at) / PING_MS); this.ctx.waitUntil(this.report()); if (id === 'host') { if (!this.live('host').some((w) => w !== ws)) for (const w of this.live()) if (w !== ws) w.close(4000, 'host left'); } else for (const h of this.live('host')) h.send(`-\t${JSON.stringify(id)}`); }
}
