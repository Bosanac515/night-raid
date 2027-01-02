// ===== Money. Later eras pay more and cost much more, prices creep up as you get richer, and the same job over and over pays less =====
const ERA_PAY = { 1945: 1, 1968: 2.4, 1989: 5.5, 2011: 13 }, ERA_COST = { 1945: 1, 1968: 3.6, 1989: 11, 2011: 32 };
const ISSUED = new Set(['garand', 'colt', 'm16', 'mp5', 'm9', 'm4', 'pan']);   // handed out for free once you are allowed to carry them
const nice = (n) => { const p = 10 ** Math.max(1, Math.floor(Math.log10(Math.max(10, n))) - 1); return Math.round(n / p) * p; };
const eraKey = (e) => (ERA_PAY[e] ? e : e >= 2000 ? 2011 : e >= 1985 ? 1989 : e >= 1960 ? 1968 : 1945);
// inflation: the market notices when money is easy to come by. Up to half again, and a little mood from day to day
const marketDay = () => (Date.now() / 864e5) | 0;
const inflation = () => 1 + Math.min(0.5, 0.055 * Math.log2(1 + (prof.made || 0) / 150000)) + Math.sin(marketDay() * 2.4) * 0.05;
const hash = (s) => { let h = 7; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return Math.abs(h); };
const onDeal = (key) => hash(key + marketDay()) % 11 === 0;   // a few things are a quarter off every day
const market = (key, base) => nice(base * inflation() * (onDeal(key) ? 0.75 : 1));
let gunRank = null; function rankOf(id) { if (!gunRank) { gunRank = {}; const by = {}; for (const [k, w] of Object.entries(WEAPONS)) if (!w.op && w.slot !== 'mel') (by[w.slot + eraKey(w.era)] ||= []).push([w.lvl || 1, k]); for (const l of Object.values(by)) l.sort((a, b) => a[0] - b[0]).forEach(([, k], i) => (gunRank[k] = l.length > 1 ? i / (l.length - 1) : 0)); } return gunRank[id] || 0; }
const gunFree = (id) => ISSUED.has(id) || WEAPONS[id]?.op;
const gunPrice = (id) => { const w = WEAPONS[id]; return gunFree(id) ? 0 : market('gun' + id, (w.slot === 'pri' ? 14000 : 7000) * ERA_COST[eraKey(w.era)] * (0.7 + rankOf(id) * 1.6) * hqOff()); };
const bought = (id) => prof.all || gunFree(id) || WEAPONS[id]?.slot === 'mel' || !!prof.own['gun|' + id];
const partPrice = (w, s, id) => { const q = PARTS[s][id]; return q?.$ ? market(w + s + id, q.$ * (s === 'paint' ? 9 : 7) * ERA_COST[eraKey(WEAPONS[w].era)] ** 0.72 * hqOff()) : 0; };
const gearPrice = (k, id) => { const q = gearOf(k, id); return q?.$ ? market(k + id, q.$ * 14 * ERA_COST[eraKey(k === 'mel' ? WEAPONS[id].era : gearEra(id))] ** 0.6) : 0; };
const itemPrice = (id) => (ITEMS[id]?.$ ? market(id, ITEMS[id].$ * [22, 30, 45, 70, 100, 150][ITEMS[id].r]) : 0), armorPrice = (s, id) => (ARMOR[s][id].$ ? market(s + id, ARMOR[s][id].$ * 24) : 0);
// ---- what a job pays
const payEra = () => ERA_PAY[eraKey(eraOfOp(opDef(game.opId) || opNow()))] || 1, gain = (n) => { n = Math.round(n / 10) * 10; prof.cash += n; prof.made = (prof.made || 0) + n; return n; };
const TIRED = [1, 0.85, 0.7, 0.55, 0.45, 0.4], tired = (id) => TIRED[Math.min(5, Math.floor(prof.farm?.[id] || 0))];
function worked(id) { const F = (prof.farm ||= {}); for (const k in F) if (k !== id) { F[k] -= 0.5; if (F[k] <= 0) delete F[k]; } F[id] = Math.min(6, (F[id] || 0) + 1); }
const BASE_PAY = { raid: 16000, con: 20000, esc: 15000, boss: 30000, war: 24000, wave: 18000, heist: 90000 }, DIFF_PAY = [0.6, 1, 1.5, 2.2];
// money for the whole job: what it is, when it is set, how hard, how clean, and how often you have just done it
function jobPay(kind, id, win, stars, won) {
  const e = ERA_PAY[eraKey(eraOfOp(opDef(id)))] || 1, t = tired(id), full = BASE_PAY[kind] * e * DIFF_PAY[game.diff] * (0.65 + stars * 0.09) * (1 + (prof.pres | 0) * 0.05) * hqPay(), n = gain(win ? full * t : full * (kind === 'war' ? 0.3 : 0.1)); if (win) { worked(id); if (won) won.push([kind === 'con' ? 'Contract pay' : kind === 'boss' ? 'Scrap value' : 'Job pay', money(n) + (t < 1 ? `. Same job again pays ${Math.round(t * 100)}%` : ''), 0]); } return n;
}
// what a job can pay, from scraping through to doing it perfectly with every bag
function payRange(o, diff = prof.diff, mates = 1) {
  if (!o || o.vs) return null; if (o.run) return runRange(o, diff, mates); if (isOld(o)) { const n = oldPay(o, diff) * tired(o.id); return [n, n * 1.2]; } if (o.qm) { const n = qmPay(o) * DIFF_PAY[diff] * (prof.fin?.[o.id] ? 0.15 : 1); return [n, n * 1.4]; } const e = ERA_PAY[eraKey(eraOfOp(o))] || 1, t = tired(o.id) * crewShare(mates), D2 = DIFF_PAY[diff]; if (o.setup) { const n = 2500 * e * D2; return [n, n + 1400 * e * D2]; }
  if (o.heist && HEISTS[o.heist].own !== undefined) { const B = boardOf(o.heist), n = storyPay(o, diff, B.n) * tired(o.id); return [n, n + 3000 * e * D2]; }
  if (o.heist) { const B = boardOf(o.heist), cut = 1 - crewCut(B.crew) / 100, b = bagWorth(o.heist, diff), base = 40000 * e * D2; return [(base + b * 2) * t * cut, (base + b * HEISTS[o.heist].bags * (B.ap === 'quiet' ? 1.15 : 1)) * t * cut + 9000 * e * D2 * 2.2 * t]; }
  const k = o.boss ? 'boss' : o.war ? 'war' : o.wave ? 'wave' : 'raid', full = BASE_PAY[k] * e * D2 * tired(o.id) * (1 + (prof.pres | 0) * 0.05) * hqPay(); if (k !== 'raid') return [full * 0.74, full * 1.1]; const S = SCORES[o.id], bags = S ? SCK[S[0]].n * lootWorth(o.id, diff) * t : 0; return [full * 0.74, full * 1.1 + bags + 5200 * e * D2 * t];
}
const payText = (o, diff, mates) => { const r = payRange(o, diff, mates); return r ? `${money(nice(r[0]))} to ${money(nice(r[1]))}` : ''; };
const earn = (xp) => gain(xp * 1.6 * (game.vs ? 1.5 : payEra()) * (1 + (prof.pres | 0) * 0.1));
// the move to new prices, once. What you carry stays yours
function econStart() { if (prof.econ) return; prof.econ = 1; prof.cash = Math.round((prof.cash || 0) * 12) + 8000; for (const l of prof.loads) for (const s of ['pri', 'sec']) if (!gunFree(l[s].w) && open(WEAPONS[l[s].w])) prof.own['gun|' + l[s].w] = 1; saveProf(); }
const marketText = () => { const d = Math.round((inflation() - 1) * 100); return d > 0 ? `Prices are up ${d}%` : d < 0 ? `Prices are down ${-d}%` : 'Prices are normal'; };
econStart(); fixLoads();
