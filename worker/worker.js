// Night Raid online: serves the game to people who know the word, and passes messages between players in a room.
// Two words: SQUAD_WORD lets friends in to play and join. HOST_WORD is the owner's alone and is the only one that can open a room.
// One room = one Durable Object. It keeps nothing: when everybody leaves, the room is gone.
import { DurableObject } from 'cloudflare:workers';

const enc = new TextEncoder(), CODE = /^[A-Z]{4}$/, MAX_PLAYERS = 8, MAX_BYTES = 131072, KEEP = 60 * 60 * 24 * 60;
const hex = (b) => [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, '0')).join('');
async function passFor(word, salt = 'night-raid-friends-v1') { const k = await crypto.subtle.importKey('raw', enc.encode(word), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']); return hex(await crypto.subtle.sign('HMAC', k, enc.encode(salt))); }
const same = async (a, b) => { const [x, y] = await Promise.all([a, b].map((s) => crypto.subtle.digest('SHA-256', enc.encode(s)))); return crypto.subtle.timingSafeEqual(x, y); };
const tidy = (s) => String(s || '').trim().toLowerCase().slice(0, 60);
const cookie = (req) => /(?:^|;\s*)nr=([0-9a-f]{64})/.exec(req.headers.get('Cookie') || '')?.[1] || '';

const door = (note = '', status = 200) => new Response(`<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>Night Raid</title><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><style>*{box-sizing:border-box}body{margin:0;min-height:100vh;display:grid;place-items:center;background:#3a3f9e;color:#1a1440;font:700 17px/1.4 system-ui,sans-serif;padding:20px}form{background:#fff6dc;border:3px solid #1a1440;border-radius:18px;box-shadow:0 6px 0 #1a1440;padding:24px;width:min(380px,100%);display:grid;gap:12px}h1{margin:0;font-size:32px}p{margin:0}input,button{font:inherit;height:52px;border:3px solid #1a1440;border-radius:13px;padding:0 14px;width:100%}button{background:#ffc21a;box-shadow:0 4px 0 #1a1440;cursor:pointer}.e{color:#d3261a}</style></head><body><form method="post" action="/in"><h1>Night Raid</h1><p>Friends only. What is the word?</p><input name="word" type="password" autocomplete="current-password" autofocus required aria-label="The word">${note ? `<p class="e" role="alert">${note}</p>` : ''}<button>Let me in</button></form></body></html>`, { status, headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' } });

export default {
  async fetch(req, env) {
    const url = new URL(req.url); if (!env.SQUAD_WORD) return new Response('Night Raid is not set up yet: the friends word is missing.', { status: 503 }); const pass = await passFor(tidy(env.SQUAD_WORD));
    // no HOST_WORD, or one that is the same as the friends word, means nobody can host: it fails shut, never open
    const bossWord = tidy(env.HOST_WORD), boss = bossWord && bossWord !== tidy(env.SQUAD_WORD) ? await passFor(bossWord, 'night-raid-host-v1') : null;
    if (url.pathname === '/in' && req.method === 'POST') {
      if (Number(req.headers.get('Content-Length') || 0) > 2000) return door('That is not a word.', 400); if (env.TRIES) { const { success } = await env.TRIES.limit({ key: req.headers.get('CF-Connecting-IP') || 'x' }); if (!success) return door('Too many tries. Wait a minute.', 429); }
      const w = tidy((await req.formData()).get('word')); const mine = !!boss && (await same(await passFor(w || ' ', 'night-raid-host-v1'), boss));
      if (!mine && !(await same(await passFor(w || ' '), pass))) return door('Nope. Ask whoever invited you.', 401);
      const code = /[?&]c=([A-Z]{4})/.exec(req.headers.get('Referer') || '')?.[1]; return new Response(null, { status: 303, headers: { Location: code ? `/#${code}` : '/', 'Set-Cookie': `nr=${mine ? boss : pass}; Path=/; Max-Age=${KEEP}; HttpOnly; SameSite=Lax${url.protocol === 'https:' ? '; Secure' : ''}` } });
    }
    if (url.pathname === '/out') return new Response(null, { status: 303, headers: { Location: '/', 'Set-Cookie': 'nr=; Path=/; Max-Age=0; HttpOnly; SameSite=Lax' } });
    const owner = !!boss && (await same(cookie(req), boss));
    if (!owner && !(await same(cookie(req), pass))) return url.pathname.startsWith('/room') || url.pathname === '/hello' ? new Response('Friends only', { status: 401 }) : door();
    if (url.pathname === '/hello') return Response.json({ night: 1, host: owner }, { headers: { 'Cache-Control': 'no-store' } });
    const m = /^\/room\/([A-Z]{4})$/.exec(url.pathname);
    if (m) {
      if (req.headers.get('Upgrade') !== 'websocket') return new Response('Expected a game', { status: 426 }); const o = req.headers.get('Origin'); if (o && new URL(o).host !== url.host) return new Response('Wrong place', { status: 403 });
      if (url.searchParams.get('as') === 'host' && !owner) return new Response('Only the owner can start a game', { status: 403 });
      return env.ROOMS.getByName(m[1]).fetch(req);
    }
    if (req.method !== 'GET' && req.method !== 'HEAD') return new Response('No', { status: 405 }); const r = await env.ASSETS.fetch(req), h = new Headers(r.headers); h.set('Cache-Control', 'private, no-cache'); h.set('X-Robots-Tag', 'noindex'); return new Response(r.body, { status: r.status, headers: h });
  },
};

// Lines look like "who<TAB>json". Players send lines addressed to someone; the room swaps in who they came from.
export class Room extends DurableObject {
  constructor(ctx, env) { super(ctx, env); ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('ping', 'pong')); }
  live(tag) { return this.ctx.getWebSockets(tag).filter((w) => w.readyState === 1); }
  async fetch(req) {
    const host = new URL(req.url).searchParams.get('as') === 'host', [client, server] = Object.values(new WebSocketPair()), shut = (code, why) => { server.accept(); server.close(code, why); return new Response(null, { status: 101, webSocket: client }); };
    if (host && this.live('host').length) return shut(4009, 'taken'); if (!host && !this.live('host').length) return shut(4004, 'no squad'); if (this.live().length >= MAX_PLAYERS + 2) return shut(4029, 'full');
    const id = host ? 'host' : 'c' + crypto.randomUUID().slice(0, 8); this.ctx.acceptWebSocket(server, [id]); server.serializeAttachment({ id }); server.send(`!\t${JSON.stringify({ you: id })}`); if (!host) for (const h of this.live('host')) h.send(`+\t${JSON.stringify(id)}`); return new Response(null, { status: 101, webSocket: client });
  }
  webSocketMessage(ws, data) {
    if (typeof data !== 'string' || data.length > MAX_BYTES) return; const me = ws.deserializeAttachment()?.id; if (!me) return; const out = new Map(), all = me === 'host' ? this.live() : null, put = (w, s) => { const l = out.get(w); if (l) l.push(s); else out.set(w, [s]); };
    for (const line of data.split('\n')) {
      const t = line.indexOf('\t'); if (t < 1) continue; const to = line.slice(0, t), s = me + line.slice(t);
      if (all && to[0] === '*') { const not = to.slice(1); for (const w of all) { const id = w.deserializeAttachment()?.id; if (id !== 'host' && id !== not) put(w, s); } } else if (to === 'kick' && all) { for (const w of this.live(line.slice(t + 1))) w.close(4001, 'kicked'); } else for (const w of this.live(to)) if (w !== ws) put(w, s);
    }
    for (const [w, l] of out) try { w.send(l.join('\n')); } catch { /* it is closing */ }
  }
  webSocketClose(ws) { this.gone(ws); } webSocketError(ws) { this.gone(ws); }
  gone(ws) { const id = ws.deserializeAttachment()?.id; if (!id) return; if (id === 'host') { if (!this.live('host').some((w) => w !== ws)) for (const w of this.live()) if (w !== ws) w.close(4000, 'host left'); } else for (const h of this.live('host')) h.send(`-\t${JSON.stringify(id)}`); }
}
