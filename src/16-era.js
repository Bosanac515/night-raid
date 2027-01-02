// ===== Tools of their time: what existed when. Guns, grenades, gadgets and attachments all have a year, and the ladder hands them out oldest first =====
const ERA_Y = [1945, 1968, 1989, 2011], ERA_N = { 1945: 'World War II', 1968: 'Jungle years', 1989: 'Cold War ends', 2011: 'Modern day' };
const GEAR_ERA = { gas: 1968, clay: 1968, c4: 1968, flash: 1989, stun: 1989, sensor: 2011 };
const PART_ERA = { 'muzzle|supp': 1968, 'muzzle|port': 1989, 'barrel|match': 1968, 'barrel|flute': 1989, 'sight|dot': 1989, 'sight|far': 1989, 'sight|holo': 2011, 'sight|prism': 2011, 'stock|light': 1989, 'stock|heavy': 1989, 'under|laser': 1989, 'under|angle': 2011, 'ammo|sub': 1968, 'ammo|hot': 1989 };
const gearEra = (id) => GEAR_ERA[id] || 1945, partEra = (s, id) => PART_ERA[s + '|' + id] || 1945;
WEAPONS.rpk.era = WEAPONS.rpg.era = 1968;   // both are older than they look
// newer tools are better tools: steadier, quicker to load, and a touch harder hitting
for (const W of Object.values(WEAPONS)) { const k = ERA_Y.indexOf(W.era); if (k < 1 || W.cls === 'melee') continue; W.rec = W.rec.map((v) => v * [1, 0.95, 0.9, 0.84][k]); W.rel *= [1, 0.97, 0.93, 0.88][k]; W.relE *= [1, 0.97, 0.93, 0.88][k]; W.dmg *= [1, 1.03, 1.06, 1.1][k]; }
// the ladder: every gun of one era before the first of the next
{
  const list = Object.entries(WEAPONS).filter(([, w]) => !w.op), span = { 1945: [2, 14], 1968: [15, 27], 1989: [28, 40], 2011: [41, 54] };
  for (const y of ERA_Y) { const l = list.filter(([, w]) => w.era === y && w.lvl > 1).sort((a, b) => a[1].lvl - b[1].lvl), [a, b] = span[y]; l.forEach(([, w], i) => (w.lvl = Math.round(a + ((b - a) * i) / Math.max(1, l.length - 1)))); }

}
const eraOk = (w, y) => (WEAPONS[w].era || 1945) <= y;
// your own pick for a year: what you carry if it existed, otherwise the best thing of the same kind you have opened
function eraPick(load, y) {
  if (y < 1945) return eraLoad(load, y);
  const l = cleanLoad(JSON.parse(JSON.stringify(load))), issue = ERA_KIT[y];
  for (const s of ['pri', 'sec']) { const W = WEAPONS[l[s].w]; if (eraOk(l[s].w, y)) continue; const c = Object.entries(WEAPONS).filter(([id, w]) => !w.op && w.slot === W.slot && eraOk(id, y) && open(w)).sort((a, b) => (b[1].type === W.type) - (a[1].type === W.type) || b[1].era - a[1].era || b[1].lvl - a[1].lvl)[0]; const id = c && (c[1].type === W.type || c[1].era === y) ? c[0] : issue[s === 'pri' || W.slot === 'pri' ? 0 : 1]; l[s] = usable({ w: id, p: prof.mem?.[id] || defParts() }, s); if (WEAPONS[l[s].w].slot !== W.slot || l[s].w !== id) l[s] = { w: id, p: defParts() }; }
  return eraLoad(l, y);
}
// the rule itself, applied on every screen: nothing newer than the year gets through
function eraLoad(load, y) {
  const l = cleanLoad(load), issue = ERA_KIT[y]; if (y < 1945) return { ...l, pri: { w: issue[0], p: defParts() }, sec: { w: issue[1], p: defParts() }, mel: issue[3], leth: 'dynamite', tact: 'can' }; for (const [s, i] of [['pri', 0], ['sec', 1]]) { if (!eraOk(l[s].w, y)) l[s] = { w: issue[WEAPONS[l[s].w].slot === 'pri' && s === 'sec' ? 1 : i], p: defParts() }; else for (const [k] of SLOTS) if (partEra(k, l[s].p[k]) > y) l[s].p[k] = defParts()[k]; }
  if (!eraOk(l.mel, y)) l.mel = 'pan'; if (gearEra(l.leth) > y) l.leth = 'dynamite'; if (gearEra(l.tact) > y) l.tact = 'can'; return l;
}
const eraOfOp = (o) => o?.era || 1945;
// how far along you are: the newest era you have a mission open in. Going back with your best gear is allowed up to that
const topEra = () => (prof.all ? 2011 : OPS.reduce((m, o, i) => (!o.chap && storyOpen(i) ? Math.max(m, eraOfOp(o)) : m), 1945));
const yearFor = (o, mx, best) => (best ? Math.max(eraOfOp(o), ERA_Y.includes(mx) ? mx : 1945) : eraOfOp(o));
// what the next mission allows, or null when it does not matter (versus)
const eraNow = () => { if (prof.play === 'vs') return null; const o = lobbyOp(), best = watching() ? !!net.dn?.[4] : !!prof.bestG; return { y: yearFor(o, topEra(), best), e: eraOfOp(o) }; };
const tooNew = (y) => { const E = eraNow(); return E && y > E.y ? `Too new for the ${E.e} missions` : ''; };
// one line for the player whose kit was swapped
function eraNote(was, now) { const d = []; for (const s of ['pri', 'sec']) if (was[s].w !== now[s].w) d.push(`${WEAPONS[was[s].w].name} → ${WEAPONS[now[s].w].name}`); if (was.mel !== now.mel) d.push(`${WEAPONS[was.mel].name} → ${WEAPONS[now.mel].name}`); if (was.leth !== now.leth) d.push(`${LETHAL[was.leth].n} → ${LETHAL[now.leth].n}`); if (was.tact !== now.tact) d.push(`${TACT[was.tact].n} → ${TACT[now.tact].n}`); return d.length ? `Era gear: ${d.join(', ')}` : ''; }

// ===== What the other side carries, by place and year =====
const fk = (grunt, vet, officer, heavy, sniper) => ({ grunt: { w: grunt }, vet: { w: vet }, officer: { w: officer }, heavy: { w: heavy }, sniper: { w: sniper, p: { sight: 'scope' } } });
const F_JP = fk('springfield', 'grease', 'colt', 'bar', 'springfield'), F_IQ = fk('ak', 'rpk', 'm9', 'rpk', 'm40'), F_PA = fk('m16', 'mp5', 'm9', 'm60', 'm40');
const FOE_KIT = {
  camp: F_JP, makin: F_JP, losbanos: F_JP, hoc: fk('springfield', 'stg', 'colt', 'buzz', 'springfield'), sontay: fk('sks', 'ak', 'colt', 'rpk', 'sks'), kohtang: fk('ak', 'ak', 'colt', 'rpk', 'sks'), iran: fk('fal', 'uzi', 'colt', 'm60', 'm14'), grenada: fk('ak', 'ak', 'colt', 'rpk', 'sks'), modelo: F_PA, panama: F_PA,
  mogadishu: fk('ak', 'fal', 'colt', 'rpk', 'sks'), bosnia: fk('ak', 'mp5', 'm9', 'rpk', 'm40'), nasiriyah: F_IQ, tikrit: fk('ak', 'mp5', 'm9', 'rpk', 'm40'), indian: fk('ak', 'ak', 'm9', 'rpk', 'sks'), abbottabad: fk('ak', 'mp5', 'm9', 'saw', 'dmr'), somalia: fk('ak', 'fal', 'm9', 'rpk', 'dmr'), barisha: fk('ak', 'm4', 'g17', 'saw', 'dmr'), nigeria: fk('ak', 'fal', 'g17', 'rpk', 'dmr'), caracas: fk('ak', 'p90', 'g17', 'saw', 'arctic'),
};
const foeGun = (type) => (FOE_KIT[uniKey()] || F_JP)[type];
// how each of them fires: [rounds in a burst, seconds between, damage]
const FOE_FIRE = { springfield: [1, 1.5, 21], sks: [2, 0.42, 14], fal: [2, 0.34, 15], ak: [3, 0.12, 10], stg: [3, 0.13, 10], m16: [3, 0.1, 10], m4: [3, 0.09, 11], grease: [5, 0.14, 7], uzi: [5, 0.1, 7], mp5: [5, 0.085, 7.5], p90: [7, 0.07, 7], rpk: [6, 0.11, 10], colt: [2, 0.32, 13], m9: [3, 0.22, 11], g17: [3, 0.18, 11] };
const foeBurst = (g) => { const k = 1 + Math.max(0, ERA_Y.indexOf(eraOfOp(game.op?.def))) * 0.05, b = (g.type === 'heavy' || g.type === 'sniper' ? null : FOE_FIRE[foeGun(g.type).w]) || BURST[g.type]; return [b[0], b[1], b[2] * k]; };
