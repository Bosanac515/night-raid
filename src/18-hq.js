// ===== The Hideout: what it has, what it costs, what it does. Crew training only ever helps your AI teammates =====
const HQ_ROOMS = {
  crew: { n: 'Crew room', d: 'Beds, a punching bag and a cook who used to be a medic', up: ['Your crew can be trained to level 1', 'Your crew can be trained to level 2', 'Your crew can be trained to level 4', 'Your crew can be trained to level 5'] },
  range: { n: 'Gun range', d: 'Shoot things that do not shoot back', up: ['One regular tests guns here', 'Two regulars, and 4% more XP from every job', '8% more XP from every job', '12% more XP from every job'] },
  shop: { n: 'Workshop', d: 'Somebody with good hands and a bad temper', up: ['Full price for everything', 'Guns and parts cost 5% less', 'Guns and parts cost 10% less', 'Guns and parts cost 15% less'] },
  radio: { n: 'Radio room', d: 'Three telephones and one chair', up: ['Just the one telephone', 'Loose cash shows on your corner map', 'Every guard shows for the first 20 seconds of a job', 'Every guard shows for the first 60 seconds of a job'] },
  garage: { n: 'Garage', d: 'A mechanic called Rita. She is always right', up: ['Paint and horns', 'First level parts for every ride', 'Second level parts, and extra seats', 'Top level parts, and a gun on the roll bar'] },
  vault: { n: 'Vault', d: 'The pile. It gets bigger', up: ['A shoe box', 'Jobs pay 2% more', 'Jobs pay 4% more', 'Jobs pay 6% more'] },
};
const HQ_COST = [60000, 400000, 2500000], HQ_CAP = [1, 2, 4, 5], CREW_COST = [12000, 45000, 140000, 380000, 900000];
const TRAIN = { aim: ['Shooting', 'Hits more often and harder'], hp: ['Toughness', 'Takes less damage'], load: ['Carrying', 'Holds more loot'], med: ['First aid', 'Gets friends up faster'], snk: ['Sneaking', 'Guards notice them later'] };
const CAR_MOD = { eng: ['Engine', 'Faster'], arm: ['Armor', 'Everyone inside takes less damage'], tir: ['Tires', 'Turns better, and water slows it less'] }, CAR_COST = [25000, 120000, 450000];
const CAR_COLS = ['', '#ff4f3f', '#18c3f2', '#ffc21a', '#7be03a', '#ab6dff', '#ff7ad8', '#f4f0e4', '#2b2f45'], CAR_HORN = { horn: 'Honk', whistle: 'Whistle', duck: 'Duck', tune: 'Music' };
const hq0 = () => ({ room: { crew: 0, range: 0, shop: 0, radio: 0, garage: 0, vault: 0 }, crew: [0, 1, 2].map(() => ({ aim: 0, hp: 0, load: 0, med: 0, snk: 0 })), car: { jeep: {}, bike: {}, truck: {} } });
const num = (v, m) => clamp(v | 0, 0, m);
const cleanCar = (c) => ({ eng: num(c?.eng, 3), arm: num(c?.arm, 3), tir: num(c?.tir, 3), col: CAR_COLS.includes(c?.col) ? c.col : '', horn: Object.hasOwn(CAR_HORN, c?.horn || '') ? c.horn : 'horn', seat: c?.seat ? 1 : 0, gun: c?.gun ? 1 : 0 });
const cleanCars = (c) => ({ jeep: cleanCar(c?.jeep), bike: cleanCar(c?.bike), truck: cleanCar(c?.truck) });
{ const H = hq0(), q = prof.hq || {}; for (const k in H.room) H.room[k] = num(q.room?.[k], 3); H.crew.forEach((c, i) => { for (const k in c) c[k] = num(q.crew?.[i]?.[k], 5); }); H.car = cleanCars(q.car); prof.hq = H; }
const roomLv = (k) => prof.hq.room[k] | 0;
const hqOff = () => 1 - 0.05 * roomLv('shop'), hqPay = () => 1 + 0.02 * roomLv('vault') + 0.01 * (prof.pal?.rec?.length || 0), hqXp = () => 1 + 0.04 * roomLv('range');
// a teammate's training. They belong to whoever runs the mission
const crewLv = (p, k) => { if (!p?.bot || game.vs) return 0; const i = MATES.findIndex((m) => m.n === p.name); return i < 0 ? 0 : (prof.hq.crew[i][k] | 0) + palLv(i); }; const crewSum = (i) => Object.values(prof.hq.crew[i]).reduce((a, b) => a + b, 0);
const CREW_RANK = [[0, 'Useless'], [4, 'Willing'], [9, 'Handy'], [15, 'Professional'], [21, 'Terrifying'], [25, 'Legend']], crewRank = (i) => CREW_RANK.reduce((a, r) => (crewSum(i) >= r[0] ? r : a))[1];
// the vehicles of whoever runs the mission, for everybody in it
let carMods = prof.hq.car; const carK = (k) => { const m = carMods[k] || cleanCar(), K = CARS[k]; return { ...K, v: K.v * (1 + m.eng * 0.09), a: K.a * (1 + m.eng * 0.16), turn: K.turn * (1 + m.tir * 0.07), wet: 0.45 + m.tir * 0.15, arm: 1 - m.arm * 0.14, mg: m.gun && k !== 'bike' ? 1 : 0, seats: m.seat && k === 'jeep' ? [...K.seats, [-0.5, 1.02, 2.05], [0.5, 1.02, 2.05]] : m.seat && k === 'truck' ? [...K.seats, [-0.6, 1.2, 2.1], [0.6, 1.2, 2.1]] : K.seats, mod: m }; };
const ERRAND_IDS = ['boom3', 'hats', 'bird', 'pan3', 'rev1', 'hid2', 'ghost', 'sync2', 'hand5'];
