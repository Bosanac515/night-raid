// ===== Guns =====
// rec: [kick up, kick sideways], range: metres before damage falls off, ads: seconds to aim
const WEAPONS = {
  garand: { name: 'M1 Garand', cls: 'rifle', slot: 'pri', lvl: 1, era: 1945, blurb: 'Eight hard hits, then a ping the whole camp can hear.', mag: 8, res: 48, rate: 0.17, dmg: 48, head: 2.1, range: 60, hip: 0.034, aim: 0.0016, rec: [0.03, 0.009], ads: 0.27, noise: 50, mob: 0.98, rel: 1.9, relE: 2.1, kind: 'clip', zoom: 50 },
  carbine: { name: 'M1 Carbine', cls: 'rifle', slot: 'pri', lvl: 2, era: 1945, blurb: 'Light, quick and polite. Good first rifle for sneaking.', mag: 15, res: 75, rate: 0.12, dmg: 34, head: 2, range: 45, hip: 0.028, aim: 0.002, rec: [0.017, 0.007], ads: 0.21, noise: 40, mob: 1.03, rel: 1.9, relE: 2.5, kind: 'mag', zoom: 52 },
  springfield: { name: 'Springfield', cls: 'sniper', slot: 'pri', lvl: 7, era: 1945, blurb: 'Bolt action. One shot, one nap.', mag: 5, res: 30, rate: 1.05, dmg: 118, head: 2.5, range: 120, hip: 0.06, aim: 0.0004, rec: [0.06, 0.012], ads: 0.36, noise: 58, mob: 0.94, rel: 2.8, relE: 2.8, kind: 'bolt', zoom: 42 },
  thompson: { name: 'Thompson', cls: 'smg', slot: 'pri', lvl: 4, era: 1945, blurb: 'Loud, fast and heavy. Tap it at range.', mag: 30, res: 150, rate: 0.082, dmg: 24, head: 1.7, range: 24, hip: 0.04, aim: 0.009, rec: [0.013, 0.008], ads: 0.24, noise: 44, mob: 1, rel: 2.1, relE: 2.8, kind: 'mag', auto: true, zoom: 58 },
  grease: { name: 'Grease Gun', cls: 'smg', slot: 'pri', lvl: 5, era: 1945, blurb: 'Slow thumping fire that is easy to hold on target.', mag: 30, res: 120, rate: 0.13, dmg: 29, head: 1.7, range: 22, hip: 0.034, aim: 0.007, rec: [0.011, 0.005], ads: 0.2, noise: 34, mob: 1.05, rel: 2, relE: 2.6, kind: 'mag', auto: true, zoom: 58 },
  bar: { name: 'B.A.R.', cls: 'lmg', slot: 'pri', lvl: 9, era: 1945, blurb: 'A small cannon with a carrying problem.', mag: 20, res: 120, rate: 0.115, dmg: 40, head: 1.8, range: 55, hip: 0.06, aim: 0.005, rec: [0.024, 0.012], ads: 0.42, noise: 56, mob: 0.88, rel: 2.6, relE: 3.3, kind: 'mag', auto: true, zoom: 52 },
  trench: { name: 'Trench Gun', cls: 'shotgun', slot: 'pri', lvl: 3, era: 1945, blurb: 'Pump action. Rearranges rooms and the people in them.', mag: 6, res: 30, rate: 0.72, dmg: 17, pellets: 9, head: 1.4, range: 9, hip: 0.062, aim: 0.045, rec: [0.055, 0.014], ads: 0.26, noise: 50, mob: 0.99, rel: 0.56, relE: 0.56, kind: 'shell', zoom: 62 },
  colt: { name: 'Colt .45', cls: 'pistol', slot: 'sec', lvl: 1, era: 1945, blurb: 'Always there for you.', mag: 7, res: 42, rate: 0.13, dmg: 33, head: 2, range: 18, hip: 0.024, aim: 0.005, rec: [0.022, 0.008], ads: 0.14, noise: 34, mob: 1.08, rel: 1.5, relE: 1.9, kind: 'mag', zoom: 60 },
  welrod: { name: 'Whisper Pistol', cls: 'pistol', slot: 'sec', lvl: 10, era: 1945, chal: 'ghost', blurb: 'Barely louder than a sneeze. Bolt action, so make it count.', mag: 6, res: 24, rate: 0.95, dmg: 74, head: 3, range: 16, hip: 0.02, aim: 0.003, rec: [0.014, 0.004], ads: 0.16, noise: 3.5, mob: 1.08, rel: 1.8, relE: 1.8, kind: 'mag', zoom: 58 },
  pan: { name: 'Frying Pan', cls: 'melee', slot: 'mel', lvl: 1, era: 1945, blurb: 'CLANG. Big launch, big noise, blocks bullets from the front.', kb: 8.5, up: 5.5, reach: 2.7, time: 0.5, noiseM: 9, mob: 1.14, mag: 0 },
  shovel: { name: 'Trench Shovel', cls: 'melee', slot: 'mel', lvl: 3, era: 1945, blurb: 'Quieter than the pan and quicker to swing.', kb: 5.5, up: 3.6, reach: 2.6, time: 0.4, noiseM: 4, mob: 1.14, mag: 0 },
  salami: { name: 'Hard Salami', cls: 'melee', slot: 'mel', lvl: 12, era: 1945, chal: 'buffet', blurb: 'Completely silent. Nobody will believe them.', kb: 4, up: 3, reach: 2.5, time: 0.46, noiseM: 0.5, mob: 1.16, mag: 0 },
  cleaver: { name: 'Grandmother\'s Cleaver', cls: 'melee', slot: 'mel', lvl: 0, era: 1945, chal: 'cleaver', blurb: 'Cast iron. Nobody has ever needed a second swing.', kb: 12, up: 4.6, reach: 2.8, time: 0.42, noiseM: 3, mob: 1.14, mag: 0 },
  // ---- 1968
  m14: { name: 'M14', cls: 'rifle', slot: 'pri', lvl: 11, era: 1968, blurb: 'The Garand went to college. Twenty rounds, same attitude.', mag: 20, res: 80, rate: 0.15, dmg: 50, head: 2.1, range: 65, hip: 0.036, aim: 0.0015, rec: [0.029, 0.01], ads: 0.27, noise: 52, mob: 0.97, rel: 2.1, relE: 2.7, kind: 'mag', zoom: 50 },
  m16: { name: 'M16', cls: 'rifle', slot: 'pri', lvl: 13, era: 1968, blurb: 'Light, fast and flat. Keep it clean or it sulks.', mag: 20, res: 140, rate: 0.082, dmg: 31, head: 2, range: 50, hip: 0.034, aim: 0.0028, rec: [0.0125, 0.006], ads: 0.23, noise: 46, mob: 1, rel: 1.9, relE: 2.4, kind: 'mag', auto: true, zoom: 52 },
  thumper: { name: 'Thumper', cls: 'launcher', slot: 'pri', lvl: 15, era: 1968, blurb: 'Goes thoonk. Then something else goes away.', mag: 1, res: 11, rate: 0.5, dmg: 0, head: 1, range: 60, hip: 0.012, aim: 0.004, rec: [0.05, 0.012], ads: 0.26, noise: 22, mob: 0.99, rel: 1.5, relE: 1.5, kind: 'shell', zoom: 60, lob: 1 },
  m60: { name: 'M60', cls: 'lmg', slot: 'pri', lvl: 17, era: 1968, blurb: 'Weighs as much as Doug. Louder than Doug.', mag: 75, res: 225, rate: 0.105, dmg: 41, head: 1.8, range: 55, hip: 0.062, aim: 0.005, rec: [0.019, 0.011], ads: 0.46, noise: 58, mob: 0.85, rel: 3.6, relE: 4.4, kind: 'mag', auto: true, zoom: 54 },
  // ---- 1989
  m9: { name: 'M9', cls: 'pistol', slot: 'sec', lvl: 18, era: 1989, blurb: 'Fifteen polite opinions in quick succession.', mag: 15, res: 75, rate: 0.105, dmg: 28, head: 2, range: 20, hip: 0.022, aim: 0.0045, rec: [0.016, 0.007], ads: 0.13, noise: 34, mob: 1.09, rel: 1.4, relE: 1.8, kind: 'mag', zoom: 60 },
  mp5: { name: 'MP5', cls: 'smg', slot: 'pri', lvl: 19, era: 1989, blurb: 'Smooth as butter that has been to finishing school.', mag: 30, res: 180, rate: 0.075, dmg: 26, head: 1.8, range: 26, hip: 0.03, aim: 0.0055, rec: [0.0095, 0.005], ads: 0.2, noise: 38, mob: 1.05, rel: 1.9, relE: 2.5, kind: 'mag', auto: true, zoom: 57 },
  saw: { name: 'SAW', cls: 'lmg', slot: 'pri', lvl: 21, era: 1989, blurb: 'One hundred bullets in a lunch bag.', mag: 100, res: 200, rate: 0.078, dmg: 32, head: 1.8, range: 52, hip: 0.058, aim: 0.0052, rec: [0.0145, 0.009], ads: 0.42, noise: 54, mob: 0.88, rel: 3.4, relE: 4.1, kind: 'mag', auto: true, zoom: 54 },
  // ---- 2011
  m4: { name: 'M4', cls: 'rifle', slot: 'pri', lvl: 23, era: 2011, blurb: 'Does everything well and never shuts up about it.', mag: 30, res: 180, rate: 0.077, dmg: 33, head: 2, range: 52, hip: 0.031, aim: 0.0023, rec: [0.0115, 0.0055], ads: 0.21, noise: 44, mob: 1.02, rel: 1.8, relE: 2.3, kind: 'mag', auto: true, zoom: 52 },
  pdw: { name: 'Pocket Rocket', cls: 'smg', slot: 'pri', lvl: 25, era: 2011, blurb: 'Tiny gun. Enormous personality.', mag: 40, res: 200, rate: 0.063, dmg: 23, head: 1.8, range: 24, hip: 0.029, aim: 0.0065, rec: [0.0095, 0.006], ads: 0.17, noise: 36, mob: 1.1, rel: 1.7, relE: 2.2, kind: 'mag', auto: true, zoom: 58 },
  scatter: { name: 'M1014', cls: 'shotgun', slot: 'pri', lvl: 27, era: 2011, blurb: 'No pumping required. Just regrets.', mag: 7, res: 35, rate: 0.27, dmg: 14, pellets: 9, head: 1.4, range: 9, hip: 0.064, aim: 0.047, rec: [0.046, 0.014], ads: 0.25, noise: 52, mob: 0.99, rel: 0.5, relE: 0.5, kind: 'shell', zoom: 62 },
  dmr: { name: 'M110', cls: 'sniper', slot: 'pri', lvl: 29, era: 2011, blurb: 'Quick follow-up naps at very long range.', mag: 10, res: 50, rate: 0.24, dmg: 82, head: 2.5, range: 110, hip: 0.055, aim: 0.0006, rec: [0.036, 0.01], ads: 0.31, noise: 56, mob: 0.95, rel: 2.1, relE: 2.7, kind: 'mag', zoom: 42 },
};
Object.assign(WEAPONS, MORE_GUNS, MORE_MELEE); for (const k in OLD_TYPES) WEAPONS[k].type = OLD_TYPES[k]; for (const k in OLD_PRICE) WEAPONS[k].$ = OLD_PRICE[k];
const ERAS = [[1945, 'The Pacific'], [1968, 'The jungle'], [1989, 'The canal'], [2011, 'The night shift']];
// Gunsmith parts. m multiplies stats. on: classes or guns it fits
const SLOTS = [['muzzle', 'Muzzle'], ['barrel', 'Barrel'], ['sight', 'Sight'], ['mag', 'Magazine'], ['stock', 'Stock'], ['under', 'Under barrel'], ['ammo', 'Ammunition'], ['paint', 'Paint']];
const PARTS = {
  muzzle: {
    none: { n: 'Bare muzzle' }, hider: { n: 'Flash hider', $: 300, d: 'Less flash, a little less kick', on: ['rifle', 'smg', 'lmg', 'sniper'], m: { rec: 0.92, flash: 0.25 } }, comp: { n: 'Slotted brake', $: 900, d: 'Much less climb, louder', on: ['rifle', 'smg', 'lmg'], m: { rec: 0.76, noise: 1.15 } },
    can: { n: 'Oil can silencer', $: 1200, d: 'Very quiet. Hits softer and falls off sooner', on: ['rifle', 'smg', 'sniper', 'colt'], m: { noise: 0.2, dmg: 0.88, range: 0.8, flash: 0, ads: 1.1 } }, bayonet: { n: 'Bayonet', $: 250, d: 'Your bonk becomes a lunge with more reach', on: ['rifle', 'sniper', 'trench'], m: { ads: 1.06 }, bay: 1 }, supp: { n: 'Steel suppressor', $: 2600, d: 'Quietest there is, with hardly any loss of punch', on: ['rifle', 'smg', 'sniper', 'pistol', 'lmg'], m: { noise: 0.16, dmg: 0.96, range: 0.95, flash: 0, ads: 1.06 }, not: ['welrod', 'colt'] }, port: { n: 'Ported brake', $: 1500, d: 'Flattest kick you can buy. Everyone hears it', on: ['rifle', 'lmg', 'sniper'], m: { rec: 0.66, noise: 1.25, ads: 1.05 } }, choke: { n: 'Choke', $: 700, d: 'Tighter pellets', on: ['shotgun'], m: { aim: 0.6, hip: 0.72, range: 1.35 } },
  },
  barrel: { std: { n: 'Standard barrel' }, short: { n: 'Sawn short', $: 400, d: 'Quicker to aim, shorter reach', m: { ads: 0.8, range: 0.72, mob: 1.03, hip: 0.9, noise: 1.08 }, not: ['pistol', 'pdw'] }, long: { n: 'Long heavy barrel', $: 1000, d: 'More reach and control, slower to aim', m: { range: 1.35, rec: 0.86, ads: 1.16, mob: 0.97 }, not: ['pistol', 'pdw'] }, match: { n: 'Match barrel', $: 1800, d: 'Dead straight. Better aim and a touch more reach', m: { aim: 0.6, rec: 0.92, range: 1.15 }, not: ['pistol'] }, flute: { n: 'Fluted barrel', $: 900, d: 'Shaved down for speed', m: { mob: 1.04, ads: 0.91, range: 0.94 }, not: ['pistol'] } },
  sight: { irons: { n: 'Iron sights' }, peep: { n: 'Big ring sight', $: 250, d: 'Clearer view, quicker to aim', m: { ads: 0.9 }, not: ['welrod'] }, plane: { n: 'Plane gunsight', $: 800, d: 'A glowing dot unscrewed from a crashed fighter', m: { aim: 0.8 }, not: ['welrod'] }, scope: { n: 'Rifle scope', $: 1400, d: '3x zoom. Slower to aim', on: ['rifle', 'sniper', 'lmg'], m: { ads: 1.25, aim: 0.55 }, z: 20 }, dot: { n: 'Red dot', $: 900, d: 'Both eyes open, one red dot', m: { ads: 0.94, aim: 0.75 }, not: ['welrod', 'wheel', 'colt'] }, holo: { n: 'Window sight', $: 1300, d: 'A big clear window with a ring in it', m: { aim: 0.66, ads: 0.97 }, not: ['pistol'] }, prism: { n: 'Prism sight', $: 1700, d: '2x zoom that stays quick', on: ['rifle', 'smg', 'lmg', 'sniper'], m: { ads: 1.08, aim: 0.6 }, z: 34 }, far: { n: 'Long scope', $: 3200, d: '8x zoom for very far naps', on: ['sniper'], m: { ads: 1.4, aim: 0.4 }, z: 11 } },
  mag: { std: { n: 'Standard' }, fast: { n: 'Taped mags', $: 600, d: 'Reloads a quarter faster', m: { rel: 0.75 }, not: ['garand', 'springfield', 'trench', 'welrod', 'scatter', 'thumper', 'm60', 'saw'] }, ext: { n: 'Extended', $: 1000, d: 'Half again as many rounds, slower to handle', m: { mag: 1.5, ads: 1.08, rel: 1.12 }, not: ['garand', 'springfield', 'welrod', 'thumper'] }, drum: { n: 'Drum', $: 2000, d: 'Bullets for days. Heavy', on: ['thompson'], m: { mag: 2, ads: 1.2, rel: 1.35, mob: 0.94 } }, speed: { n: 'Loader clips', $: 500, d: 'Reloads a third faster', on: ['garand', 'springfield'], m: { rel: 0.68 } }, slug: { n: 'Slugs', $: 900, d: 'One big bullet per shell', on: ['shotgun'], m: { slug: 1 } } },
  stock: { std: { n: 'Standard stock' }, pad: { n: 'Padded stock', $: 350, d: 'Less kick', m: { rec: 0.82, ads: 1.05 }, not: ['pistol', 'pdw'] }, none: { n: 'No stock', $: 200, d: 'Fast on your feet, kicks like a goat', m: { rec: 1.32, ads: 0.78, mob: 1.05 }, not: ['pistol'] }, wrap: { n: 'Cloth wrapped grip', $: 300, d: 'Quicker aim and steadier hip fire', m: { ads: 0.88, hip: 0.8 } }, light: { n: 'Skeleton stock', $: 900, d: 'Full of holes, full of speed', m: { mob: 1.04, ads: 0.9, rec: 1.1 }, not: ['pistol'] }, heavy: { n: 'Precision stock', $: 1400, d: 'Steady as a table', m: { rec: 0.72, ads: 1.12, mob: 0.97 }, not: ['pistol'] } },
  under: { none: { n: 'Nothing' }, vert: { n: 'Front grip', $: 700, d: 'Less kick', on: ['rifle', 'smg', 'lmg', 'shotgun'], m: { rec: 0.82, ads: 1.03 } }, angle: { n: 'Angled grip', $: 800, d: 'Quicker to aim', on: ['rifle', 'smg', 'lmg', 'shotgun'], m: { ads: 0.87 } }, laser: { n: 'Laser', $: 1100, d: 'Much steadier from the hip', on: ['rifle', 'smg', 'pistol', 'shotgun', 'lmg'], m: { hip: 0.62 } }, bipod: { n: 'Bipod', $: 1200, d: 'Hardly any kick, slower on your feet', on: ['lmg', 'sniper'], m: { rec: 0.62, mob: 0.95 } } },
  ammo: { std: { n: 'Standard rounds' }, ap: { n: 'Armor piercing', $: 1600, d: 'Plates and helmets matter much less', m: { ap: 1.8, dmg: 0.96 } }, hollow: { n: 'Hollow points', $: 1200, d: 'Hits harder, but plates laugh at it', m: { dmg: 1.14, ap: 0.6 } }, sub: { n: 'Subsonic rounds', $: 1000, d: 'Much quieter, shorter reach', m: { noise: 0.55, range: 0.82 } }, hot: { n: 'Hot loads', $: 1100, d: 'More reach, more kick', m: { range: 1.3, rec: 1.12 } } },
  paint: { olive: { n: 'Issued' }, jungle: { n: 'Jungle', $: 200 }, sand: { n: 'Desert', $: 200 }, brick: { n: 'Barn red', $: 300 }, sky: { n: 'Sky blue', $: 300 }, check: { n: 'Diner check', chal: 'chef' }, bubble: { n: 'Bubblegum', chal: 'airmail' }, bone: { n: 'Skeleton', chal: 'hard' }, gold: { n: 'Solid gold', chal: 'master' } },
};
const PAINTS = { olive: ['#c26a2f', '#4a5578', 1], jungle: ['#3faf45', '#2f6a4c', 9], sand: ['#f0c25a', '#a8743c', 9], brick: ['#f0402f', '#4a5578', 1], sky: ['#2fb4f5', '#fff3cf', 1], check: ['#e8e2cf', '#c23a2b', 14], bubble: ['#f08fc0', '#6fd0c5', 15], bone: ['#efe7cf', '#17130f', 14], gold: ['#f2b61f', '#c9850d', 5] };
growCatalog();
const fits = (w, slot, id) => { const p = PARTS[slot][id], W = WEAPONS[w]; if (!p || W.cls === 'melee') return false; if (W.np?.includes(slot) && id !== defParts()[slot]) return false; const has = (l) => l.includes(W.cls) || l.includes(w); return (!p.on || has(p.on)) && !(p.not && has(p.not)); };
const defParts = () => ({ muzzle: 'none', barrel: 'std', sight: 'irons', mag: 'std', stock: 'std', under: 'none', ammo: 'std', paint: 'olive' });
function gunStats(b) {   // b: {w, p:{slot:id}}
  const W = { ...WEAPONS[b.w] }; if (W.cls === 'melee') return W; W.flash = W.quiet ? 0 : 1; W.ap ||= 1; const mul = (m) => { for (const k in m) { if (k === 'rec') W.rec = [W.rec[0] * m.rec, W.rec[1] * m.rec]; else if (k === 'mag') W.mag = Math.round(W.mag * m.mag); else if (k === 'rel') { W.rel *= m.rel; W.relE *= m.rel; } else if (k === 'slug') { W.pellets = 1; W.dmg = 105; W.range = 26; W.hip = 0.03; W.aim = 0.004; } else W[k] *= m[k]; } };
  for (const [s] of SLOTS) { const q = PARTS[s][b.p?.[s]]; if (q?.m) mul(q.m); if (q?.bay) W.bay = 1; if (q?.z) W.zoom = q.z; } return W;
}
const isScope = (b) => b?.p?.sight === 'scope' || b?.p?.sight === 'far';
const bars = (W) => W.cls === 'melee' ? [['Launch', W.kb / 9], ['Reach', (W.reach - 2) / 0.8], ['Speed', 1.25 - W.time * 1.5], ['Quiet', 1 - W.noiseM / 11]] : [['Damage', W.lob ? 1 : (W.dmg * (W.pellets || 1)) / 155], ['Range', W.range / 125], ['Fire rate', 0.085 / W.rate], ['Control', 1 - W.rec[0] / 0.075], ['Aim speed', 1.1 - W.ads / 0.52], ['Mobility', (W.mob - 0.78) / 0.32], ['Quiet', 1 - W.noise / 68]];

// ===== Gear =====
const LETHAL = { charge: { n: 'Breach charge', c: 2, d: 'Sticks to what you throw it at. Small bang, big hole', hide: 1 }, dynamite: { n: 'Dynamite', c: 3, d: 'Opens fences, doors and conversations' }, pine: { n: 'Pineapple grenade', c: 4, d: 'Smaller bang, bounces, shorter fuse' } };
const TACT = { can: { n: 'Tin cans', c: 5, d: 'Throw one and guards go to look at it' }, smoke: { n: 'Smoke pots', c: 3, d: 'Nobody sees through it, you included' }, music: { n: 'Music box', c: 2, d: 'Plays a tune that guards cannot resist' } };

Object.assign(LETHAL, MORE_LETHAL); Object.assign(TACT, MORE_TACT); LETHAL.pine.$ = 400; TACT.smoke.$ = 400; TACT.music.$ = 500;

// ===== Skills: four paths of ten stars and a master move on top. Learn any star that touches one you have =====
const SKILLS = [
  ['Ghost', '#8f7be0', [['soft', 'Soft soles', 'Footsteps are 40% quieter'], ['low', 'Low profile', 'Guards notice you 25% slower while crouched'], ['haul', 'Body mover', 'Drag bodies at almost full speed'], ['dark', 'Night eyes', 'Guards notice you 20% slower outside of searchlights'], ['grip', 'Sleeper hold', 'Takedowns are 40% faster and silent'], ['cat', 'Cat landing', 'Slides and landings make no noise'], ['bored', 'Old news', 'Searches end 35% sooner'], ['hushb', 'Quiet hands', 'Melee hits are half as loud'], ['actor', 'Method actor', 'Disguises hold up twice as long near officers'], ['moreg', 'Deep sleeves', 'One more grenade and one more gadget'], ['ghostw', 'Ghost walk', 'Nobody sees you for seven seconds']]],
  ['Gunner', '#e5573a', [['steady', 'Steady arms', '20% less kick'], ['fingers', 'Fast fingers', 'Reload and add plates 25% faster'], ['pockets', 'Deep pockets', '50% more spare ammo'], ['quick', 'Quick draw', 'Swap weapons 40% faster'], ['plate3', 'Third plate', 'Carry and wear one extra armor plate'], ['breath', 'Deep breath', 'Aim down sights 18% faster'], ['hipf', 'Run and gun', 'Hip fire is 25% tighter'], ['pierce', 'Can opener', '35% more damage to plates'], ['rush', 'Second breakfast', 'Dropping a guard starts healing at once'], ['weak', 'Weak spots', 'Headshots do 20% more'], ['adren', 'Adrenaline', 'Eight seconds of free bullets and thicker skin']]],
  ['Tinkerer', '#f2b229', [['lock', 'Lock picker', 'Easier, quieter lockpicking. Cut wires twice as fast'], ['scav', 'Scavenger', 'Guards drop twice as many supplies'], ['trick', 'Bag of tricks', 'Three extra gadgets of the throwing kind'], ['hands', 'Handy', 'Jobs, fuses and repairs are 30% faster'], ['bang', 'More dynamite', 'Two extra explosives with a wider blast'], ['mask', 'Gas mask', 'Gas, flashes and stuns wear off in half the time'], ['blast', 'Ear plugs', 'Your own explosions hurt you 60% less'], ['pickp', 'Pickpocket', 'Takedowns hand you ammo and sometimes a plate'], ['medic', 'Good slapper', 'Revive twice as fast, and they get up healthier'], ['kit', 'Spare kit', 'Your class kit is ready 30% sooner'], ['turret', 'Toaster turret', 'A small angry toaster that shoots at trouble for 30 seconds']]],
  ['Leader', '#35c4b5', [['mark', 'Eagle eye', 'Marks last until the guard is down'], ['sync', 'Conductor', 'Mark three guards for a sync shot, not two'], ['drill', 'Drill sergeant', 'Squadmates shoot 35% straighter'], ['spot', 'Spotter', 'Guards you aim at get marked by themselves'], ['tough', 'Tough love', 'Squadmates take 30% less damage'], ['carry2', 'Packed lunch', 'Start every mission with two spare plates'], ['bonus', 'Paid by the hour', '12% more XP and money'], ['fast2', 'Pace setter', 'Everyone in the squad walks 4% faster'], ['swap', 'Team spirit', 'The whole squad heals when anyone gets a takedown'], ['second', 'Second wind', 'Slap yourself awake twice per mission'], ['rally', 'Rally', 'Everyone gets up, healed, with a fresh plate']]],
];
const SKILL_IDS = SKILLS.flatMap((b) => b[2].map((s) => s[0]));
const hasSkill = (p, id) => !!p?.sk?.[id];
const cleanSk = (s) => { const o = {}; if (s && typeof s === 'object') for (const id of SKILL_IDS) if (s[id]) o[id] = 1; return o; };
const skCost = (s) => SKILLS.reduce((n, b) => n + b[2].reduce((m, q, i) => m + (s[q[0]] ? (i === 10 ? 3 : 1) : 0), 0), 0);
const CLASSES = {
  assault: { n: 'Assault', d: 'First through the door. Heals sooner and straps on plates faster', k: 'Battle stim', kd: 'Heal up, run faster and shrug off hits for five seconds', cd: 40, ic: 'go', c: '#ff7a3a' },
  support: { n: 'Support', d: 'Revives faster and carries a third more ammo', k: 'Supply box', kd: 'Drops a box that refills anyone standing by it', cd: 50, ic: 'task', c: '#7be03a' },
  recon: { n: 'Recon', d: 'Quieter steps and steadier aim at range', k: 'Pulse scan', kd: 'Shows everyone hiding nearby to the whole squad', cd: 45, ic: 'watch', c: '#5fd0ff' },
};

// ===== Difficulty =====
const DIFF = [
  { id: 0, hp: 0.75, n: 'Recruit', d: 'Guards are sleepy and forgiving. Learn the ropes.', see: 0.55, hear: 0.75, acc: 0.55, dmg: 0.55, react: 1.5, plates: 0, search: 0.7, extra: 0, xp: 0.8, squad: 1.25 },
  { id: 1, hp: 1.1, n: 'Regular', d: 'The intended raid. Guards talk to each other.', see: 1, hear: 1, acc: 0.9, dmg: 1, react: 0.95, plates: 0, search: 1, extra: 2, xp: 1, squad: 1 },
  { id: 2, hp: 1.45, n: 'Hardened', d: 'More armor, more patrols, and a loud fight goes badly. Stay quiet.', see: 1.35, hear: 1.2, acc: 1.15, dmg: 1.45, react: 0.62, plates: 1, search: 1.35, extra: 4, xp: 1.4, squad: 0.85 },
  { id: 3, hp: 1.7, n: 'Ghost', d: 'No arrows, no dots. Two bursts and you are down. Be a ghost.', see: 1.8, hear: 1.45, acc: 1.3, dmg: 2, react: 0.45, plates: 2, search: 1.8, extra: 6, xp: 2, squad: 0.75, blind: true },
];
// ===== The plan: how you get in, how you get out and what you smuggle in =====
const INSERT = [
  { id: 'drop', n: 'Parachute', d: 'Jump out of the C-47 and steer for the signal fire in the south fields.', kind: 'drop', x: 0, z: 95, yaw: 0 },
  { id: 'road', n: 'South road', d: 'Walk in past the checkpoint. The quick way to start.', kind: 'walk', x: 0, z: 78, yaw: 0 },
  { id: 'boat', n: 'River boat', d: 'Drift down the river and slip onto the west dock.', kind: 'boat', x: -73, z: 27, yaw: -Math.PI / 2, lvl: 3 },
  { id: 'wall', n: 'North wall', d: 'Over the old wall on a rope, right behind the officers.', kind: 'walk', x: -34, z: -84, yaw: Math.PI, lvl: 6 },
  { id: 'lift', n: 'Supply truck', d: 'Ride through the front gate dressed as guards.', kind: 'lift', x: 5.2, z: 14, yaw: 0, dis: 1, lvl: 8, chal: 'actor' },
  { id: 'bunk', n: 'Barracks bunk', d: 'Wake up in their beds, wearing their clothes.', kind: 'bunk', x: 18, z: -14.6, yaw: Math.PI, dis: 1, lvl: 12, chal: 'ghost' },
];
const EXITS = [
  { id: 'truck', n: 'The truck', d: 'East road. Bring it a fuel can from the motor pool.', x: 59, z: 4, need: 'Fill the truck with fuel' },
  { id: 'boat', n: 'River boat', d: 'West dock. Free the mooring chain before you leave.', x: -77, z: 30, lvl: 4, need: 'Free the boat from its chain' },
  { id: 'plane', n: 'C-47 pickup', d: 'The airstrip. Spike the flak gun so the plane can take off.', x: 62, z: 84, lvl: 9, need: 'Spike the flak gun' },
  { id: 'trail', n: 'Jungle trail', d: 'Cut or blow the west fence at the red rag and vanish on foot.', x: -71, z: -36, foot: 1, lvl: 2, need: 'Open the west fence at the red rag' },
  { id: 'gap', n: 'Hole in the wall', d: 'Blow the cracked stones in the north wall and run.', x: 34, z: -98, foot: 1, lvl: 5, need: 'Blow the cracked wall' },
];
const TOOLS = {
  none: { n: 'Nothing extra', d: 'Travel light' }, cutters: { n: 'Wire cutters', d: 'Snip through any wire fence without a sound', lvl: 2 }, charge: { n: 'Breach charges', d: 'Two sticky charges. Small bang, big hole', lvl: 5 }, plates: { n: 'Plate carrier', d: 'Start with full armor and three spare plates', lvl: 4 }, keys: { n: 'Copied keys', d: 'Hut doors open in a moment', lvl: 10 }, radio: { n: 'Extra flyover', d: 'Call the distraction plane twice', lvl: 7 },
};
let curOp = null;   // set while a raid away from the camp is running
const campIn = (id) => INSERT.find((q) => q.id === id) || INSERT[0], campOut = (id) => EXITS.find((q) => q.id === id) || EXITS[0];
const inOf = (id) => curOp?.ins || campIn(id), outOf = (id) => curOp?.exit || campOut(id);
const cleanPlan = (p) => ({ in: campIn(p?.in).id, out: campOut(p?.out).id, tool: Object.hasOwn(TOOLS, p?.tool) ? p.tool : 'none', esc: ESC.some((e) => e.id === p?.esc?.[0]) ? [p.esc[0], clamp(p.esc[1] | 0, 0, 2)] : null });
// ===== Escalations: the same target three times, each with one more thing wrong =====
const ESC = [
  { id: 'cakes', n: 'The Pancake Problem', d: 'The commandant stole our cook\'s recipe book. The cook wants revenge, with a pan.', st: [
    { t: 'Bonk the commandant', goals: [{ k: 'cmd', how: 'pan' }] }, { t: 'Now dressed as a guard', goals: [{ k: 'cmd', how: 'pan', dis: 1 }, { k: 'ledger', n: 'Take back the recipe book' }] }, { t: 'And he hired a boiler suit', goals: [{ k: 'cmd', how: 'pan', dis: 1 }, { k: 'ledger', n: 'Take back the recipe book' }, { k: 'boss', n: 1 }], rule: { boss: 1, time: 900 } }] },
  { id: 'lights', n: 'Lights Out, Everyone', d: 'Break everything with a plug. Then break the things without one.', lvl: 5, st: [
    { t: 'Generator and both sirens', goals: [{ k: 'gen' }, { k: 'sirens' }] }, { t: 'And the radio, in ten minutes', goals: [{ k: 'gen' }, { k: 'sirens' }, { k: 'radio' }], rule: { time: 600 } }, { t: 'And the fuel dump, quietly before that', goals: [{ k: 'gen' }, { k: 'sirens' }, { k: 'radio' }, { k: 'dump' }], rule: { time: 600, vets: 1 } }] },
  { id: 'boiler', n: 'Boiler Room', d: 'Somebody keeps building these men. Discourage them.', lvl: 8, st: [
    { t: 'One boiler suit', goals: [{ k: 'boss', n: 1 }], rule: { boss: 1 } }, { t: 'Two, and they talk to each other', goals: [{ k: 'boss', n: 2 }], rule: { boss: 2 } }, { t: 'Three, and the siren is already going', goals: [{ k: 'boss', n: 3 }], rule: { boss: 3, siren: 1 } }] },
  { id: 'hush', n: 'Library Voices', d: 'No guns. No bangs. No talking in the biography section.', lvl: 11, st: [
    { t: 'Steal the ledger without a shot', goals: [{ k: 'ledger' }], rule: { quiet: 1 } }, { t: 'And free the Captain', goals: [{ k: 'ledger' }, { k: 'vip' }], rule: { quiet: 1 } }, { t: 'And nobody may ever see you', goals: [{ k: 'ledger' }, { k: 'vip' }, { k: 'sirens' }], rule: { quiet: 1, ghost: 1 } }] },
];

// ===== Squad =====
const MATES = [{ n: 'Doug', slot: 1 }, { n: 'Big Steve', slot: 2 }, { n: 'Peaches', slot: 3 }];
const ROLES = {
  assault: { n: 'Assault', d: 'Thompson. Pushes and flanks', gun: 'thompson', part: { muzzle: 'hider' }, acc: 1, range: 24 },
  marksman: { n: 'Marksman', d: 'Quiet scoped rifle. Best sync shots', gun: 'springfield', part: { muzzle: 'can', sight: 'scope' }, acc: 1.5, range: 60 },
  medic: { n: 'Medic', d: 'Revives fast and hands out plates', gun: 'carbine', part: {}, acc: 0.9, range: 34 },
  breacher: { n: 'Breacher', d: 'Trench gun and dynamite. Opens things', gun: 'trench', part: {}, acc: 1, range: 11 },
  ghost: { n: 'Ghost', d: 'Silenced grease gun. Loves takedowns', gun: 'grease', part: { muzzle: 'can' }, acc: 1, range: 20 },
};
const LEANS = { stick: { n: 'Stick with me', d: 'Copies your pace and covers you' }, task: { n: 'Do the tasks', d: 'Goes for towers, sirens and huts alone' }, hunt: { n: 'Hunt guards', d: 'Stalks loners and starts fights' }, watch: { n: 'Overwatch', d: 'Finds a spot, calls out guards, saves you' } };

// ===== Challenges. test(s) reads the player's mission stats and the mission result =====
const CHALS = [
  ['ghost', 'Never here', 'Finish without anyone ever spotting you', 'Whisper Pistol', (s, m) => m.win && !m.esc && !m.spotted, 1200], ['tidy', 'Tidy bedroom', 'Hide four bodies in one mission', '400 XP', (s) => s.hid >= 4, 400],
  ['actor', 'Borrowed clothes', 'Open a hut while wearing a guard uniform', '400 XP', (s) => s.disHut >= 1, 400], ['chef', 'Breakfast is served', 'Bonk five guards with the frying pan', 'Diner check paint', (s) => s.pan >= 5, 500],
  ['airmail', 'Air mail', 'Launch three guards with one explosion', 'Bubblegum paint', (s) => s.multi >= 3, 500], ['hats', 'Hat trick', 'Knock three helmets off with headshots', '300 XP', (s) => s.hats >= 3, 300],
  ['mute', 'Mute button', 'Cut both sirens before they go off', '500 XP', (s, m) => m.cut >= 2 && !m.siren, 500], ['duet', 'In harmony', 'Drop six guards with sync shots', '500 XP', (s) => s.sync >= 6, 500],
  ['lights', 'Lights out', 'Shut down the generator', '250 XP', (s, m) => m.power === 0, 250], ['fast', 'Late for dinner', 'Finish the rescue in under fourteen minutes', '600 XP', (s, m) => m.win && !m.esc && (m.op || 'cabanatuan') === 'cabanatuan' && m.T < 840, 600],
  ['clean', 'Not a scratch', 'Finish without taking damage', '600 XP', (s, m) => m.win && !s.hurt, 600], ['buffet', 'Deli counter', 'Take down eight guards by hand in one mission', 'Hard Salami', (s) => s.bonk >= 8, 700],
  ['bird', 'Poultry in motion', 'Launch a chicken over ten metres', '200 XP', (s) => s.bird >= 10, 200], ['nofun', 'No guns allowed', 'Finish without firing a shot', '800 XP', (s, m) => m.win && !m.shots, 800],
  ['boiler', 'Pressure drop', 'Put a boiler suit to sleep', '500 XP', (s) => s.boss >= 1, 500], ['door', 'Door to door salesman', 'Block 300 damage with a boiler door', '400 XP', (s) => s.block >= 300, 400],
  ['split', 'Every man for himself', 'Leave by a different exit than the prisoners', '500 XP', (s, m) => m.win && s.alt >= 1, 500], ['vip', 'Captain on deck', 'Bring the Captain home', '500 XP', (s, m) => m.win && m.vip, 500],
  ['bang', 'Fire sale', 'Blow up the fuel dump', '400 XP', (s, m) => m.dump, 400], ['soft', 'Stuck the landing', 'Flare your parachute and land on your feet', '200 XP', (s) => s.flare >= 1, 200],
  ['alone', 'Party of one', 'Finish the rescue with no squadmates', '1000 XP', (s, m) => m.win && !m.esc && (m.op || 'cabanatuan') === 'cabanatuan' && m.n === 1, 1000], ['esc3', 'It got worse', 'Finish the last stage of any escalation', '1000 XP', (s, m) => m.win && m.esc?.[1] === 2, 1000],
  ['hard', 'Hard boiled', 'Finish on Hardened or Ghost', 'Skeleton paint', (s, m) => m.win && m.diff >= 2, 1000], ['master', 'The perfect raid', 'Get the GHOST rating on Hardened or Ghost', 'Solid gold paint', (s, m) => m.win && !m.esc && m.diff >= 2 && !m.spotted && !m.siren && !m.found, 2500],
];

// ===== Saved profile =====
const LOAD0 = [
  { n: 'Quiet', pri: { w: 'garand', p: defParts() }, sec: { w: 'colt', p: defParts() }, mel: 'pan', leth: 'dynamite', tact: 'can' },
  { n: 'Loud', pri: { w: 'garand', p: defParts() }, sec: { w: 'colt', p: defParts() }, mel: 'pan', leth: 'dynamite', tact: 'smoke' },
  { n: 'Close up', pri: { w: 'garand', p: defParts() }, sec: { w: 'colt', p: defParts() }, mel: 'pan', leth: 'pine', tact: 'can' },
];
// one clean slate for everybody: progress saved before this number starts again from level 1. How you like to play is kept, and the old save stays in its own drawer
const SAVE_V = 2;
function freshStart() {
  const p = store.get('profile', null); if (p?.sv === SAVE_V) return p; if (p) { if (p.xp > 0 || p.runs > 0) { store.set('profile_before', p); store.set('resetNote', 1); } } const keep = { sv: SAVE_V };
  for (const k of ['hints', 'diff', 'mateN', 'vs', 'mates']) if (p?.[k] !== undefined) keep[k] = p[k]; store.set('xp', 0); store.set('profile', keep); return keep;
}
const prof = Object.assign({ inv: {}, cases: { std: 1, gold: 0 }, look: {}, pres: 0, xp: 0, cash: 600, own: {}, mateN: 3, plan: { in: 'drop', out: 'truck', tool: 'none', esc: null }, escP: {}, hints: true, sk: 0, loads: LOAD0, cur: 0, diff: 1, ins: 0, play: 'mission', op: 'makin', ops: {}, vs: { mode: 'ffa', map: 'market', twist: 'none', bots: 5 }, mates: [{ role: 'assault', lean: 'stick' }, { role: 'breacher', lean: 'task' }, { role: 'medic', lean: 'watch' }], chal: {}, all: false, best: {}, runs: 0 }, freshStart());
prof.loads = LOAD0.map((d, i) => cleanLoad({ ...d, ...(prof.loads?.[i] || {}) })); prof.mates = MATES.map((_, i) => ({ role: ROLES[prof.mates?.[i]?.role] ? prof.mates[i].role : 'assault', lean: LEANS[prof.mates?.[i]?.lean] ? prof.mates[i].lean : 'stick' }));
const saveProf = () => { store.set('profile', prof); if (window.__acct) saveSoon(); };
const MAXLV = 55, needXp = (l) => Math.min(1400 + l * 260, 6000), xpAt = (l) => { let s = 0; for (let i = 1; i < l; i++) s += needXp(i); return s; }, levelOf = (xp) => { let l = 1; while (l < MAXLV && xp >= xpAt(l + 1)) l++; return l; }, level = () => levelOf(prof.xp), lvFill = () => { const l = level(); return l >= MAXLV ? 1 : clamp((prof.xp - xpAt(l)) / needXp(l)); };
const popCount = (n) => { let c = 0; for (; n; n &= n - 1) c++; return c; };
const points = () => (prof.all ? 99 : level() + 1) + (prof.pres | 0) * 3 - skCost(prof.sk);
const has = (id) => (prof.inv?.[id] || 0) > 0;
const open = (o) => o.op ? has('u:' + Object.keys(WEAPONS).find((k) => WEAPONS[k] === o).slice(2)) : prof.all || (prof.keep || []).some((k) => WEAPONS[k] === o) || (o.chal ? !!prof.chal[o.chal] || (o.lvl && level() >= o.lvl) : !o.lvl || level() >= o.lvl);
// blades, bombs and gadgets are bought once. k: mel, leth or tact
const gearOf = (k, id) => (k === 'mel' ? WEAPONS[id] : k === 'leth' ? LETHAL[id] : TACT[id]), paid = (k, id) => prof.all || !gearOf(k, id)?.$ || !!prof.own[`${k}|${id}`];
const TWO_LV = 20, twoOpen = () => prof.all || level() >= TWO_LV || !!prof.pres;   // a second big gun instead of a sidearm
// a part is yours for one gun once you have paid for it
const owns = (w, s, id) => { const q = PARTS[s][id]; if (q.wrap) return has('w:' + id); return prof.all || (!q.$ && !q.chal) || !!prof.own[`${w}|${s}|${id}`] || (!!q.chal && !!prof.chal[q.chal]); };
const usable = (g, slot) => { const o = cleanGun(g, slot); if (!open(WEAPONS[o.w]) || !bought(o.w) || (slot === 'sec' && WEAPONS[o.w].slot === 'pri' && !twoOpen())) return cleanGun(null, slot); for (const [s] of SLOTS) if (!owns(o.w, s, o.p[s])) o.p[s] = defParts()[s]; return o; };
const fixLoads = () => { for (const l of prof.loads) { l.pri = usable(l.pri, 'pri'); l.sec = usable(l.sec, 'sec'); if (!open(WEAPONS[l.mel]) || !paid('mel', l.mel)) l.mel = 'pan'; if (!paid('leth', l.leth)) l.leth = 'dynamite'; if (!paid('tact', l.tact)) l.tact = 'can'; } };
// everything a level hands you, for the career track and the level up screen
const rewards = (l) => [...Object.entries(WEAPONS).filter(([, w]) => w.lvl === l && l > 1 && !w.op).map(([id, w]) => ({ k: 'gun', id, n: w.name })), ...INSERT.filter((q) => q.lvl === l).map((q) => ({ k: 'in', n: q.n + ' entrance' })), ...EXITS.filter((q) => q.lvl === l).map((q) => ({ k: 'out', n: q.n + ' exit' })), ...Object.values(TOOLS).filter((q) => q.lvl === l).map((q) => ({ k: 'tool', n: q.n })), ...ESC.filter((q) => q.lvl === l).map((q) => ({ k: 'esc', n: `Escalation: ${q.n}` })), ...(l === TWO_LV ? [{ k: 'two', n: 'Second main weapon slot' }] : [])];
const lockText = (o) => (o.chal === 'cleaver' ? 'Finish Big Steve\'s story' : o.chal ? `Challenge: ${CHALS.find((c) => c[0] === o.chal)[1]}${o.lvl ? ` or level ${o.lvl}` : ''}` : `Level ${o.lvl}`);
// anything that arrives from the network or old saves goes through these
function cleanGun(g, slot) { const q = WEAPONS[g?.w]?.slot, w = q === slot || (slot === 'sec' && q === 'pri') ? g.w : slot === 'pri' ? 'garand' : 'colt', p = defParts(); for (const [s] of SLOTS) if (typeof g?.p?.[s] === 'string' && Object.hasOwn(PARTS[s], g.p[s]) && fits(w, s, g.p[s])) p[s] = g.p[s]; return { w, p }; }
function cleanLoad(l) { return { n: String(l?.n || 'Loadout').slice(0, 14), pri: cleanGun(l?.pri, 'pri'), sec: cleanGun(l?.sec, 'sec'), mel: WEAPONS[l?.mel]?.slot === 'mel' ? l.mel : 'pan', leth: Object.hasOwn(LETHAL, l?.leth) ? l.leth : 'dynamite', tact: Object.hasOwn(TACT, l?.tact) ? l.tact : 'can' }; }
const curLoad = () => prof.loads[prof.cur] || prof.loads[0];
if (prof.ver !== 2) { prof.ver = 2; for (const l of prof.loads) for (const k of ['mel', 'leth', 'tact']) prof.own[`${k}|${l[k]}`] = 1; }   // whatever you already carried stays yours
if (typeof prof.sk !== 'object' || !prof.sk) prof.sk = {}; prof.sk = cleanSk(prof.sk); if (!CLASSES[prof.cls]) prof.cls = 'assault'; prof.look = cleanLook(prof.look); prof.look.pres = prof.pres | 0;
// one of a kind guns stay out of versus: you get the ordinary version there
const plainLoad = (l) => { for (const s of ['pri', 'sec']) { const W = WEAPONS[l[s].w]; if (W.op) l[s] = { w: W.base, p: defParts() }; } return l; };
prof.plan = cleanPlan(prof.plan);
