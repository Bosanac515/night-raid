// ===== What the host will believe. Friends are friends, but a broken or meddled-with computer should not be able to break the game for the rest =====
const FAIR = new Map(), nums = (a, n, mx = 2000) => Array.isArray(a) && a.length >= n && a.slice(0, n).every((v) => typeof v === 'number' && Number.isFinite(v) && Math.abs(v) <= mx);
function bucket(q, k, cap, rate, now) { const b = (q[k] ||= { n: cap, t: now }); b.n = Math.min(cap, b.n + (now - b.t) * rate); b.t = now; if (b.n < 1) return false; b.n--; return true; }
function sane(v, d = 0) { if (v === null || typeof v === 'boolean' || v === undefined) return true; if (typeof v === 'number') return Number.isFinite(v) && Math.abs(v) < 1e7; if (typeof v === 'string') return v.length < 600; if (d > 5) return false; if (Array.isArray(v)) return v.length <= 64 && v.every((q) => sane(q, d + 1)); if (typeof v === 'object') { const k = Object.keys(v); return k.length <= 40 && k.every((q) => q !== '__proto__' && q.length < 40 && sane(v[q], d + 1)); } return false; }
function fair(id, m) {
  const p = players.get(id), now = performance.now() / 1000; let q = FAIR.get(id); if (!q) { if (FAIR.size > 40) FAIR.clear(); FAIR.set(id, (q = {})); } if (!bucket(q, 'all', 360, 180, now) || typeof m.t !== 'string' || !sane(m)) return false; if (!p) return true; const at = p.tpos || p.pos, W = statOf(p), by = (v) => Math.hypot(v[0] - at.x, v[2] - at.z);
  switch (m.t) {
    case 'me': return nums(m.p, 5, 400) && Number.isFinite(m.f);
    case 'carp': return nums([m.x, m.y, m.z, m.a, m.v, m.s], 6, 4000) && Math.abs(m.x) < 400 && Math.abs(m.z) < 400 && Math.abs(m.v) < 40;
    case 'shot': return nums(m.a, 3) && nums(m.b, 3) && by(m.a) < 12 && bucket(q, 'shot', 14, 2 + 1.6 / Math.max(0.03, W.rate || 0.1), now);
    case 'hit': case 'hitp': { if (!nums(m.d, 3, 2)) return false; if (m.t === 'hit') { const g = guards[m.i | 0]; if (g && !g.part && Math.hypot(g.pos.x - at.x, g.pos.z - at.z) > 30 + (W.range || 20) * 4) return false; } return bucket(q, 'hit', 7, 3 + 2.6 / Math.max(0.03, W.rate || 0.1), now); }
    case 'dyn': case 'tact': return nums(m.p, 3) && nums(m.v, 3, 70) && by(m.p) < 9 && (['nade', 'rocket'].includes(m.k) ? !!W.lob && bucket(q, 'nade', 8, 1 + 1.5 / Math.max(0.1, W.rate || 0.5), now) : bucket(q, 'dyn', 12, 0.6, now));
    case 'flop': return nums(m.v, 3, 40) && bucket(q, 'flop', 4, 2, now);
    case 'bonk': case 'trip': case 'poke': return nums(m.d, 3, 20) && bucket(q, 'bonk', 8, 6, now);
    case 'shout': case 'ping': case 'whis': case 'honk': case 'shoutq': return bucket(q, 'talk', 10, 3, now);
    default: return true;
  }
}
