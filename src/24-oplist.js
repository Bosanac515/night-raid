// ===== The first twenty raids, in order. Five more are slotted in by 24-oplist2.js =====
const ERA_NAMES = [[1700, '1700s', 'Black powder'], [1870, '1800s', 'Lever guns and horses'], [1942, '1942–45', 'Rifles and grenades'], [1970, '1970–83', 'Early black rifles, heavy guns'], [1989, '1989–95', 'Carbines and breaching'], [2003, '2003–11', 'Modern carbines'], [2012, '2012–26', 'The newest kit']];
const OPS = [
  { id: 'makin', year: 1942, n: 'Makin Island', place: 'Gilbert Islands, Pacific', ll: [3.07, 172.9], era: 1945, land: 'jungle', sky: 'dawn', half: [34, 52], brief: 'Hit the island garrison and get back to the boats.',
    in: { n: 'Rubber boat', kind: 'ride', veh: 'boat', x: -6, z: 40 }, out: { n: 'the boats', veh: 'boat', x: 8, z: 42, d: 'The boats wait where the surf is.', dir: 1 },
    build(M) {
      M.water(-34, 44, 34, 52); M.paint(-34, 33, 34, 44, ['#f0d084', TX.stone]); M.paint(-3, -40, 3, 36);
      M.house(-14, 6, 8, 6, { c: WALLS[4], roof: '#a8783a', doors: 'es' }); M.house(14, 0, 8, 7, { c: WALLS[3], roof: '#a8783a', doors: 'ws' }); M.house(-12, -18, 7, 6, { c: WALLS[4], roof: '#a8783a', doors: 'se' }); M.house(8, -34, 12, 8, { c: WALLS[1], roof: '#5a4a7a', doors: 'sw' });
      M.tower(19, -18); M.bags(-6, 20, 5); M.bags(7, 22, 4); M.bags(-4, -26, 4); M.crates(18, 8); M.barrels(-20, -4, 4); M.rock(-24, 24, 1.8); M.rock(22, 28, 1.3); M.lamp(-6, -6); M.lamp(6, -20);
      M.boom(8, -34, 'Wreck the radio station', 'RADIO', { prop: 'radio' }); M.boom(-22, -30, 'Blow the fuel store', 'FUEL', { prop: 'fuel' }); M.use(14, -1, 'Take the codebook', 'CODEBOOK');
      M.post(-8, 18, 0); M.post(9, 19, 0.2); M.patrol([[-20, 12], [-6, 10], [-6, -2], [-20, -2]]); M.patrol([[4, 6], [16, 12], [22, -8], [6, -10]]); M.patrol([[-16, -26], [-4, -22], [2, -30]]); M.post(12, -28, 0, { type: 'vet' }); M.patrol([[-2, -40], [18, -42], [20, -30]], { type: 'officer' }); M.nap(-13, -19, 1); M.post(-22, -26, 0.5);
      M.reinforce([0, -46], [-28, -10], [28, -10]); M.scatter(90); M.scatter(14, -32, -50, 32, 30, 'rock');
    } },
  { id: 'hoc', year: 1944, n: 'Pointe du Hoc', place: 'Normandy, France', ll: [49.4, -0.99], era: 1945, land: 'beach', sky: 'storm', half: [34, 54], brief: 'Climb the cliffs and knock out the guns.',
    in: { n: 'Landing craft', kind: 'ride', veh: 'boat', x: 0, z: 42 }, out: { n: 'the landing craft', veh: 'boat', x: -14, z: 44, d: 'The landing craft comes back for you.', dir: 1 },
    build(M) {
      M.water(-34, 47, 34, 54); M.paint(-34, -54, 34, 12, ['#8fb03a', TX.leaf]);
      // the cliff: two gullies lead up
      for (const [a, b] of [[-34, -20], [-15, 12], [17, 34]]) { M.wall(a, 14, b, 14, 5, '#a89878'); for (let x = a + 2; x < b; x += 4.5) M.rock(x, 15.4, 1.3, '#b0a080'); }
      for (const [x, z] of [[-22, -20], [2, -34], [22, -16]]) { M.house(x, z, 9, 7, { h: 2.8, c: '#9a9ab0', roof: '#6a6a80', doors: 's', flat: true, lit: false }); M.bags(x, z + 6.4, 6); }
      M.bags(-17.5, 6, 3); M.bags(14.5, 4, 3); M.bags(-6, -8, 5); M.bags(9, -22, 4); M.rock(-9, 28, 1.6); M.rock(6, 34, 1.4); M.rock(20, 26, 1.8); M.rock(-24, 32, 1.2); M.crates(12, -38); M.barrels(-10, -40);
      for (let i = 0; i < 9; i++) M.paint(-30 + i * 7, -44 + (i % 3) * 14, -27 + i * 7, -41 + (i % 3) * 14, ['#9a7a4a', TX.stone]);
      M.boom(-22, -20, 'Knock out the west gun', 'GUN'); M.boom(2, -34, 'Knock out the middle gun', 'GUN'); M.boom(22, -16, 'Knock out the east gun', 'GUN');
      M.post(-17.5, 3, 0); M.post(14.5, 1, 0); M.patrol([[-24, -6], [-8, -10], [-10, -24], [-26, -30]]); M.patrol([[6, -12], [20, -4], [28, -22]]); M.patrol([[-4, -40], [12, -44], [14, -28]], { type: 'vet' }); M.post(-20, -12, 0.3); M.post(4, -26, 0, { type: 'vet' }); M.post(22, -9, -0.3); M.nap(-2, -44, 0); M.patrol([[-10, 0], [8, -2]], { type: 'officer' });
      M.reinforce([0, -50], [-30, -40], [30, -40]); M.scatter(20, -32, -50, 32, 8, 'rock'); M.scatter(14, -32, -52, 32, -46, 'jungle');
    } },
  { id: 'cabanatuan', year: 1945, n: 'Cabanatuan', place: 'Luzon, Philippines', ll: [15.49, 120.97], era: 1945, camp: true, brief: 'Break into the camp and walk the prisoners out.' },
  { id: 'losbanos', year: 1945, n: 'Los Baños', place: 'Laguna, Philippines', ll: [14.17, 121.24], era: 1945, land: 'farm', sky: 'dawn', half: [36, 54], brief: 'Free the internees before reinforcements arrive.',
    in: { n: 'Parachute', kind: 'drop', x: 0, z: 34 }, out: { n: 'the trucks', veh: 'truck', x: -24, z: 40, d: 'Trucks are waiting on the lake road.', dir: 1 },
    build(M) {
      M.paint(-3, -20, 3, 54); M.paint(-28, 38, 0, 43);
      M.wall(-28, 12, -4, 12); M.wall(4, 12, 28, 12); M.wall(-28, -40, -28, 12); M.wall(28, -40, 28, 12); M.wall(-28, -40, 28, -40);
      for (const [x, z, d] of [[-17, -2, 'e'], [17, -2, 'w'], [-17, -22, 'e'], [17, -22, 'w']]) M.house(x, z, 11, 8, { c: WALLS[4], roof: '#b8904a', doors: d + 's' });
      M.house(0, -33, 10, 7, { c: WALLS[1], doors: 's' }); M.tower(-24, 8); M.tower(24, 8); M.tower(-24, -36); M.bags(-6, 8, 4); M.bags(6, 8, 4); M.crates(10, -14); M.barrels(-10, -30); M.lamp(-8, -6); M.lamp(8, -18);
      let k = 1; for (const [x, z] of [[-19, -3], [-15, -1], [15, -3], [19, -1], [-17, -22], [17, -22]]) M.free(x, z, `Free internee ${k++}`, 'INTERNEE');
      M.use(0, -34, 'Take the camp records', 'RECORDS', { opt: true });
      M.post(-3, 16, Math.PI); M.post(3, 16, Math.PI); M.patrol([[-10, 6], [10, 6], [10, -10], [-10, -10]]); M.patrol([[-24, 4], [-24, -34], [-10, -36]]); M.patrol([[24, -34], [24, 4], [10, 2]]); M.post(-9, -2, 1.5); M.post(9, -22, -1.5); M.patrol([[-4, -26], [6, -28]], { type: 'officer' }); M.nap(-3, -34, 0); M.patrol([[-8, -16], [8, -14]], { type: 'vet' });
      M.reinforce([-32, -48], [32, -48], [32, 30]); M.scatter(46, -35, 14, 35, 52); M.scatter(30, -35, -52, 35, -42);
    } },
  { id: 'sontay', year: 1970, n: 'Son Tay', place: 'West of Hanoi, Vietnam', ll: [21.14, 105.5], era: 1968, land: 'jungle', sky: 'night', half: [32, 48], brief: 'Raid the prison camp at night.',
    in: { n: 'Helicopter', kind: 'ride', veh: 'heli', x: 0, z: 4 }, out: { n: 'the pickup helicopter', veh: 'heli', x: -2, z: 36, d: 'A helicopter lands in the paddy.' },
    build(M) {
      M.paint(-22, -28, 22, 18, ['#c8a060', TX.stone]); M.wall(-23, 19, -6, 19, 3); M.wall(6, 19, 23, 19, 3); M.wall(-23, -29, -23, 19, 3); M.wall(23, -29, 23, 19, 3); M.wall(-23, -29, 23, -29, 3); M.clear(0, 4, 8);
      M.house(-15, -18, 9, 7, { c: WALLS[5], doors: 's' }); M.house(0, -20, 9, 7, { c: WALLS[5], doors: 's' }); M.house(15, -18, 9, 7, { c: WALLS[5], doors: 's' }); M.house(-15, 8, 8, 8, { c: WALLS[0], doors: 'e' }); M.house(15, 8, 8, 8, { c: WALLS[3], doors: 'w' });
      M.tower(-20, 15); M.tower(20, 15); M.tower(20, -25); M.tree(9, -6, 'jungle'); M.bags(-6, -10, 4); M.crates(8, -10); M.barrels(19, -4); M.lamp(-10, -8); M.lamp(10, 2);
      M.use(-15, -19, 'Search cell block A', 'CELL'); M.use(0, -21, 'Search cell block B', 'CELL'); M.use(15, -19, 'Search cell block C', 'CELL', { say: 'All empty. They were moved.' }); M.use(15, 8, 'Take the guard roster', 'ROSTER', { after: [0, 1, 2] });
      M.nap(-16, 8, 1); M.nap(-13, 7, -1); M.patrol([[-8, -8], [8, -12], [6, 2]]); M.patrol([[-20, 12], [-20, -12], [-8, -14]]); M.patrol([[20, -12], [20, 12], [10, 14]]); M.post(-4, 22, Math.PI); M.post(4, -26, 0); M.patrol([[-10, -26], [14, -26]], { type: 'vet' }); M.post(12, 3, -1.5, { type: 'officer' });
      M.reinforce([0, -40], [-28, 24], [28, 24]); M.scatter(55, -31, 22, 31, 46); M.scatter(36, -31, -46, 31, -32);
    } },
  { id: 'kohtang', year: 1975, n: 'Koh Tang', place: 'Gulf of Thailand', ll: [10.3, 103.13], era: 1968, land: 'jungle', sky: 'dusk', half: [36, 52], brief: 'Recover the crew and leave the island.',
    in: { n: 'Helicopter', kind: 'ride', veh: 'heli', x: -14, z: 34 }, out: { n: 'the beach helicopter', veh: 'heli', x: 16, z: 34, d: 'Hold the beach and a helicopter comes in.' },
    build(M) {
      M.water(-36, 46, 36, 52); M.paint(-36, 24, 36, 46, ['#f0d084', TX.stone]); M.paint(-2, -30, 2, 26);
      M.house(-20, -16, 8, 7, { c: WALLS[4], roof: '#a8783a', doors: 'es' }); M.house(2, -34, 10, 8, { c: WALLS[0], roof: '#a8783a', doors: 's' }); M.house(22, -12, 8, 7, { c: WALLS[3], roof: '#a8783a', doors: 'ws' });
      M.bags(-12, 18, 6); M.bags(8, 20, 6); M.bags(24, 16, 4); M.rock(-28, 26, 2); M.rock(0, 30, 1.4); M.rock(28, 30, 1.6); M.crates(-6, -22); M.barrels(14, -26); M.wreck(30, 40);
      M.free(-20, -17, 'Free the ship\'s cook', 'CREW'); M.free(0, -35, 'Free the ship\'s officer', 'CREW', { look: 'vip' }); M.free(4, -35, 'Free the deckhand', 'CREW'); M.free(22, -13, 'Free the engineer', 'CREW');
      M.hold(16, 34, 45, 'Hold the beach for the pickup', 'BEACH', { after: [0, 1, 2, 3], r: 9 });
      M.post(-12, 14, 0); M.post(8, 16, 0); M.patrol([[-24, 6], [-6, 4], [-8, -12], [-26, -6]]); M.patrol([[6, 6], [26, 2], [18, -20]]); M.patrol([[-10, -26], [8, -24], [6, -42], [-12, -42]]); M.post(-15, -14, 1.5); M.post(16, -10, -1.5); M.patrol([[-4, -8], [4, -14]], { type: 'officer' }); M.post(2, -27, 0, { type: 'vet' }); M.boss(10, -38, { x2: 2 });
      M.reinforce([0, -48], [-32, -30], [32, -30], [-30, 10]); M.scatter(105, -34, -50, 34, 22);
    } },
  { id: 'iran', year: 1980, n: 'Iran Desert', place: 'Great Salt Desert, Iran', ll: [33.08, 55.89], era: 1968, land: 'desert', sky: 'night', half: [36, 56], brief: 'Reach the hostages and get to the airstrip.',
    in: { n: 'Truck drop-off', kind: 'ride', veh: 'truck', x: -2, z: 42 }, out: { n: 'the transport plane', veh: 'plane', x: 18, z: 34, d: 'A transport waits on the hard sand.' },
    build(M) {
      M.paint(8, -10, 28, 56, ['#c89a60', TX.stone]); M.paint(-3, -20, 3, 50);
      M.wall(-30, -16, -10, -16); M.wall(-2, -16, 8, -16); M.wall(-30, -46, -30, -16); M.wall(8, -46, 8, -16); M.wall(-30, -46, 8, -46);
      M.house(-18, -34, 14, 9, { h: 3.2, c: WALLS[4], roof: '#a8783a', doors: 's', flat: true }); M.house(0, -38, 7, 6, { c: WALLS[0], doors: 'w', flat: true }); M.house(-22, 8, 8, 6, { c: WALLS[4], doors: 'e', flat: true });
      M.tower(-26, -20); M.tower(4, -20); M.car(-10, 0, true); M.car(6, 12, false, '#c89a50'); M.barrels(22, -4, 5); M.crates(12, 4, 4); M.bags(-6, -12, 4); M.lamp(-14, -24); M.lamp(22, 8);
      M.free(-22, -36, 'Free hostage one', 'HOSTAGE', { look: 'vip' }); M.free(-18, -36, 'Free hostage two', 'HOSTAGE', { look: 'vip' }); M.free(-14, -36, 'Free hostage three', 'HOSTAGE', { look: 'vip' }); M.use(22, -2, 'Fuel the transport', 'FUEL', { prop: 'fuel', T: 4 });
      M.post(-8, -13, Math.PI); M.post(0, -13, Math.PI); M.patrol([[-26, -24], [-8, -22], [2, -26]]); M.patrol([[-26, -42], [4, -44]]); M.post(-18, -27, Math.PI, { type: 'vet' }); M.nap(1, -38, 1); M.patrol([[-16, 4], [-4, 22], [4, 6]]); M.patrol([[14, -8], [28, 6], [26, 22]]); M.post(14, 24, Math.PI); M.patrol([[-24, 18], [-10, 14]], { type: 'officer' }); M.boss(16, -20, { x2: 2 });
      M.reinforce([-32, 0], [32, -30], [0, -52]); M.scatter(30, -34, -54, 34, 54, 'rock'); M.scatter(16);
    } },
  { id: 'grenada', year: 1983, n: 'Grenada', place: 'St. George\'s, Caribbean', ll: [12.05, -61.75], era: 1968, land: 'city', sky: 'day', half: [34, 52], brief: 'Pull the trapped officials out of the city.',
    in: { n: 'Helicopter', kind: 'ride', veh: 'heli', x: 0, z: 38 }, out: { n: 'the harbour boat', veh: 'boat', x: -20, z: -36, vx: -5.5, d: 'A boat waits at the harbour steps.', dir: -1 },
    build(M) {
      M.water(-34, -52, -22, -26); M.paint(-4, -52, 4, 52); M.paint(-34, 2, 34, 8); M.paint(-34, -24, 34, -18);
      for (const [x, z, c, d] of [[-18, 24, 0, 'es'], [-20, -8, 2, 'en'], [18, 22, 3, 'ws'], [19, -6, 4, 'ws'], [-11, -38, 1, 'es']]) M.house(x, z, 10, 9, { c: WALLS[c], roof: '#d8483a', doors: d });
      M.wall(8, -28, 14, -28); M.wall(22, -28, 30, -28); M.wall(8, -46, 8, -28); M.house(19, -40, 14, 9, { h: 3.6, c: '#fff0d8', roof: '#d8483a', doors: 's' });
      M.car(-2, 14, false, '#d8483a'); M.car(12, 5, true, '#2fa3d8'); M.car(-12, -21, true, '#ffc21a'); M.bags(0, -10, 5); M.bags(14, -24, 4); M.crates(-10, 12); M.barrels(28, 10);
      M.free(15, -41, 'Get the governor out', 'OFFICIAL', { look: 'vip' }); M.free(20, -41, 'Get the secretary out', 'OFFICIAL', { look: 'vip' }); M.free(24, -41, 'Get the aide out', 'OFFICIAL', { look: 'vip' });
      M.boom(0, -30, 'Blow up the armoured car', 'CAR', { prop: 'car', opt: true });
      M.post(14, -31, Math.PI); M.post(23, -31, Math.PI, { type: 'vet' }); M.patrol([[-2, 20], [-2, -4], [10, 6]]); M.patrol([[-30, 5], [-6, 5]]); M.patrol([[30, 5], [8, 8]]); M.patrol([[-26, -21], [6, -21]], { type: 'vet' }); M.patrol([[2, -34], [2, -48], [-6, -26]]); M.patrol([[14, -34], [26, -34]], { type: 'officer' }); M.post(-12, -14, 1.5); M.post(12, -12, -1.5);
      M.reinforce([30, -50], [32, 40], [-30, 46]); M.scatter(34);
    } },
  { id: 'modelo', year: 1989, n: 'Modelo Prison', place: 'Panama City, Panama', ll: [8.95, -79.54], era: 1989, land: 'city', sky: 'night', half: [30, 46], brief: 'Get one captive out from the roof.',
    in: { n: 'Helicopter', kind: 'ride', veh: 'heli', x: -16, z: 34 }, out: { n: 'the little helicopter', veh: 'heli', x: 14, z: 6, d: 'It comes back to the upper pad.' },
    build(M) {
      M.paint(-3, -30, 3, 46);
      M.wall(-24, 22, -4, 22, 3.4, '#b8a8d0'); M.wall(4, 22, 24, 22, 3.4, '#b8a8d0'); M.wall(-24, -34, -24, 22, 3.4, '#b8a8d0'); M.wall(24, -34, 24, 22, 3.4, '#b8a8d0'); M.wall(-24, -34, 24, -34, 3.4, '#b8a8d0');
      // cell block with a corridor
      M.house(0, -20, 30, 14, { h: 3.4, c: '#c8c0e0', roof: '#5a5a80', doors: 's', flat: true }); for (const x of [-9, -3, 3, 9]) { M.wall(x, -27, x, -22, 3); }
      M.house(-15, 6, 9, 8, { c: WALLS[5], doors: 'e', flat: true }); M.pad(14, 6); M.tower(-20, 18); M.tower(20, 18); M.tower(20, -30); M.crates(4, 12); M.barrels(-6, -8); M.bags(-4, 0, 4); M.lamp(-10, -6); M.lamp(10, -6); M.lamp(0, 16);
      M.use(-15, 5, 'Cut the prison power', 'POWER', { prop: 'switch' }); M.free(-12, -25, 'Free the captive', 'CAPTIVE', { look: 'vip', after: 0 });
      M.hold(14, 6, 30, 'Signal from the pad', 'PAD', { after: 1, r: 6 });
      M.post(-3, 26, Math.PI); M.post(3, 26, Math.PI); M.patrol([[-20, -6], [-4, -6], [-4, 14], [-20, 16]]); M.patrol([[8, -8], [20, -8], [18, 16]]); M.patrol([[-12, -18], [12, -18]], { type: 'vet' }); M.post(0, -15, Math.PI); M.nap(-17, 7, 1); M.patrol([[-20, -32], [20, -32]]); M.patrol([[0, 4], [6, -4]], { type: 'officer' }); M.boss(6, -18, { x2: 2 });
      M.reinforce([-28, -40], [28, -40], [0, 40]); M.scatter(22, -28, 26, 28, 44);
    } },
  { id: 'panama', year: 1989, n: 'Panama City', place: 'Paitilla Airfield, Panama', ll: [8.97, -79.56], era: 1989, land: 'city', sky: 'night', half: [36, 58], brief: 'Cut off the target\'s escape routes.',
    in: { n: 'Rubber boat', kind: 'ride', veh: 'boat', x: -21, z: 42 }, out: { n: 'the extraction truck', veh: 'truck', x: 22, z: 44, d: 'A truck idles by the south gate.', dir: 1 },
    build(M) {
      M.water(-36, 48, -10, 58); M.water(-36, -58, -26, 48); M.paint(-8, -52, 8, 44, ['#38365a', TX.stone]); for (let z = -48; z < 42; z += 7) M.paint(-0.5, z, 0.5, z + 3, ['#ffe05a', TX.stone]);
      for (const z of [-34, -8, 18]) { M.house(22, z, 14, 12, { h: 4, c: '#8fa6d8', roof: '#5a5a80', doors: 'w', flat: true }); M.lamp(12, z); }
      M.crates(-16, 4, 4); M.crates(10, 32, 3); M.barrels(-14, -30, 5); M.bags(-6, -20, 4); M.bags(6, 6, 4); M.car(14, -20, true); M.stack(-18, -14, 5, 2.4, 2.4); M.stack(-16, 24, 5, 2.4, 2.4, '#2fa3d8'); M.tower(-20, 32);
      M.boom(0, -36, 'Disable the private jet', 'JET', { prop: 'jet' }); M.boom(-23, -4, 'Sink the getaway boat', 'BOAT', { prop: 'boat' }); M.boom(14, 4, 'Disable the armoured car', 'CAR', { prop: 'car' }); M.use(22, 18, 'Take the flight plan', 'PLAN');
      M.patrol([[-8, 30], [8, 24], [6, 40]]); M.patrol([[-12, 10], [-20, -6], [-12, -22]]); M.patrol([[-6, -44], [8, -40], [6, -28]]); M.post(-3, -30, 0, { type: 'vet' }); M.patrol([[10, -12], [10, 14]]); M.post(22, -34, 1.5); M.nap(24, -8, -1.5); M.post(18, 18, 1.5, { type: 'vet' }); M.patrol([[0, -10], [-6, 4]], { type: 'officer' }); M.boss(4, -18, { x2: 2 });
      M.reinforce([32, -50], [0, -54], [32, 34]); M.scatter(10, -24, -54, 34, 54);
    } },
  { id: 'mogadishu', year: 1993, n: 'Mogadishu', place: 'Somalia', ll: [2.05, 45.32], era: 1989, land: 'desert', sky: 'day', half: [36, 54], brief: 'Grab the targets and hold the crash site.',
    in: { n: 'Helicopter', kind: 'ride', veh: 'heli', x: 0, z: 36 }, out: { n: 'the convoy', veh: 'truck', x: 0, z: -44, d: 'The convoy is at the north end of the avenue.', dir: -1 },
    build(M) {
      M.paint(-5, -54, 5, 54); M.paint(-36, 14, 36, 20); M.paint(-36, -18, 36, -12);
      for (const [x, z, c, d] of [[-16, 30, 0, 'e'], [18, 30, 4, 'w'], [-22, 2, 4, 'es'], [20, 2, 1, 'wn'], [-16, -30, 3, 'es'], [18, -32, 0, 'ws']]) M.house(x, z, 11, 10, { h: 3.4, c: WALLS[c], roof: '#a8783a', doors: d, flat: true });
      M.wreck(14, -4); M.car(-3, 24, false, '#c89a50'); M.car(2, -6, false, '#5a7aa8'); M.car(-20, 17, true, '#d8483a'); M.bags(0, 8, 6); M.bags(8, -12, 4); M.crates(-9, -20); M.barrels(9, 12, 4); M.stack(-30, -15, 4, 2, 2, '#8a5a3a');
      M.free(20, 0, 'Arrest the money man', 'TARGET', { look: 'officer' }); M.free(-17, -31, 'Arrest the lieutenant', 'TARGET', { look: 'officer' }); M.hold(10, -5, 60, 'Hold the crash site', 'CRASH SITE', { after: [0, 1], r: 9 });
      M.patrol([[-4, 14], [-30, 17], [-14, 8]]); M.patrol([[4, 6], [30, 17], [8, 24]]); M.patrol([[-30, -15], [-6, -15], [-10, 4]]); M.patrol([[30, -15], [8, -20], [26, -22]]); M.post(12, 2, -1.5, { type: 'vet' }); M.post(-10, -30, 1.5); M.patrol([[-4, -26], [4, -38]]); M.post(-24, 2, 1); M.post(22, -32, -1); M.boss(-6, -4, { x2: 2 });
      M.reinforce([-34, 17], [34, 17], [-34, -15], [34, -15], [0, 50]); M.scatter(20);
    } },
  { id: 'bosnia', year: 1995, n: 'Bosnia', place: 'Hills of northwest Bosnia', ll: [44.6, 16.5], era: 1989, land: 'forest', sky: 'storm', half: [40, 58], brief: 'Find the downed pilot first.',
    in: { n: 'Helicopter', kind: 'ride', veh: 'heli', x: 4, z: 42 }, out: { n: 'the rescue helicopter', veh: 'heli', x: -16, z: -44, d: 'The rescue helicopter meets you in the north clearing.' },
    build(M) {
      M.paint(-3, -20, 3, 46); M.paint(-30, -18, 26, -14); M.clear(4, 42, 9); M.clear(-16, -44, 9);
      M.wreck(22, 12); M.house(-20, 2, 8, 7, { c: WALLS[5], roof: '#e8f0ff', doors: 'es' }); M.house(18, -30, 8, 7, { c: WALLS[2], roof: '#e8f0ff', doors: 'ws' });
      M.tent(-4, -24); M.tent(6, -28); M.car(10, -16, true); M.bags(-10, -18, 4); M.crates(2, -34); M.rock(-28, -26, 2.4); M.rock(-32, -22, 1.8);
      M.use(22, 15, 'Check the crashed jet', 'WRECK', { say: 'His beacon points north-west.' }); M.free(-30, -30, 'Find the pilot', 'PILOT', { look: 'vip', after: 0 }); M.use(-4, -22, 'Take their search map', 'MAP', { opt: true });
      M.patrol([[-6, 24], [10, 16], [2, 4]]); M.patrol([[16, 6], [30, 8], [24, 24]]); M.patrol([[-16, 8], [-30, -4], [-18, -10]]); M.patrol([[-12, -16], [14, -16]]); M.post(-2, -28, 0); M.nap(-4, -26, 0); M.patrol([[14, -24], [28, -38], [10, -40]], { type: 'vet' }); M.patrol([[-32, -14], [-22, -34]]); M.post(4, -20, 0, { type: 'officer' }); M.boss(-14, -30, { x2: 2 });
      M.reinforce([0, -52], [34, -20], [-36, 20]); M.scatter(190, -39, -57, 39, 57);
    } },
  { id: 'nasiriyah', year: 2003, n: 'Nasiriyah', place: 'Southern Iraq', ll: [31.05, 46.26], era: 2011, land: 'desert', sky: 'night', half: [34, 52], brief: 'Extract a prisoner from the hospital.',
    in: { n: 'Helicopter', kind: 'ride', veh: 'heli', x: -18, z: 36 }, out: { n: 'the medevac helicopter', veh: 'heli', x: 18, z: 34, d: 'The helicopter lands in the car park.' },
    build(M) {
      M.paint(-34, 24, 34, 46, ['#5a5878', TX.stone]); M.paint(-3, -6, 3, 26);
      M.house(0, -24, 36, 22, { h: 3.6, c: '#eef2ff', roof: '#8fa6d8', doors: 'sew', flat: true }); M.wall(-6, -35, -6, -27, 3.4, '#cfd8f0'); M.wall(-6, -23, -6, -13, 3.4, '#cfd8f0'); M.wall(8, -35, 8, -22, 3.4, '#cfd8f0'); M.wall(8, -18, 8, -13, 3.4, '#cfd8f0');
      for (const [x, z] of [[-14, -31], [-10, -31], [13, -31]]) M.crates(x, z, 1);
      M.house(-24, 6, 8, 7, { c: WALLS[5], doors: 'es', flat: true }); M.car(8, 16, true, '#eef2ff'); M.car(-6, 30, false, '#d8483a'); M.car(6, 36, true); M.bags(-6, -8, 4); M.bags(6, -8, 4); M.lamp(-12, 0); M.lamp(12, 0); M.lamp(0, 28); M.lamp(-20, -10);
      M.use(-24, 5, 'Cut the hospital lights', 'POWER', { prop: 'switch', opt: true }); M.free(13, -28, 'Free the prisoner', 'PRISONER', { look: 'vip' }); M.use(-14, -28, 'Grab the medical chart', 'CHART');
      M.post(-3, -9, Math.PI); M.post(3, -9, Math.PI, { type: 'vet' }); M.patrol([[-22, -10], [-22, -38], [0, -40]]); M.patrol([[22, -10], [22, -38], [6, -40]]); M.patrol([[-12, -20], [4, -20]]); M.nap(1, -31, 0); M.post(10, -28, -1.5); M.patrol([[-16, 12], [12, 10], [10, 24]]); M.patrol([[24, 6], [28, 22]]); M.patrol([[-10, -16], [-14, -28]], { type: 'officer' }); M.boss(0, -28, { x2: 2 });
      M.reinforce([-30, -46], [30, -46], [-32, 16]); M.scatter(16);
    } },
  { id: 'tikrit', year: 2003, n: 'Tikrit', place: 'Banks of the Tigris, Iraq', ll: [34.6, 43.68], era: 2011, land: 'farm', sky: 'dusk', half: [40, 56], brief: 'Search the farms and find the hideout.',
    in: { n: 'Helicopter', kind: 'ride', veh: 'heli', x: 0, z: 42 }, out: { n: 'the helicopter', veh: 'heli', x: 2, z: 26, d: 'The helicopter comes back to the track.' },
    build(M) {
      M.water(-40, -56, 40, -49); M.paint(-3, -44, 3, 50); M.paint(-28, -2, 28, 3);
      for (const [x, z, d] of [[-26, 14, 'es'], [26, 0, 'ws'], [-20, -26, 'es']]) { M.house(x, z, 10, 8, { c: WALLS[4], roof: '#b8904a', doors: d, flat: true }); M.barrels(x + 7, z + 4); M.paint(x - 9, z - 9, x + 9, z + 9, ['#c99a58', TX.stone]); }
      M.car(-12, 4, true, '#eef2ff'); M.bags(10, -8, 4); M.crates(18, -28); M.rock(24, -34, 1.5); M.lamp(-20, 8); M.lamp(20, -4); M.lamp(14, -36);
      M.use(-27, 13, 'Search the first farm', 'FARM'); M.use(27, -1, 'Search the second farm', 'FARM'); M.use(-21, -27, 'Search the third farm', 'FARM', { say: 'Somebody has been digging out back, to the east.' });
      M.use(16, -38, 'Open the hidden hatch', 'HATCH', { prop: 'hole', after: [0, 1, 2] }); M.free(18, -38, 'Arrest the man in the hole', 'TARGET', { look: 'officer', after: 3 });
      M.patrol([[-16, 20], [-32, 6], [-18, 6]]); M.patrol([[18, 8], [32, -10], [18, -8]]); M.patrol([[-28, -18], [-10, -20], [-14, -34]]); M.patrol([[-4, 4], [4, -20], [-4, -36]]); M.post(12, -34, 0.6, { type: 'vet' }); M.patrol([[10, -42], [26, -42], [22, -30]]); M.nap(-24, 14, 1); M.patrol([[6, 12], [18, 20]], { type: 'officer' }); M.boss(22, -40, { x2: 2 });
      M.reinforce([-36, -40], [36, -40], [-36, 30]); M.scatter(90);
    } },
  { id: 'indian', year: 2009, n: 'Indian Ocean', place: 'Off the Somali coast', ll: [4.9, 50.4], era: 2011, land: 'sea', sky: 'dawn', half: [20, 50], brief: 'Rescue the captain from the lifeboat.',
    in: { n: 'Rubber boat', kind: 'ride', veh: 'boat', x: 0, z: 38 }, out: { n: 'the navy boat', veh: 'boat', x: -13, z: 42, d: 'Your boat waits at the stern.', dir: 1 },
    build(M) {
      M.water(-20, -50, -16, 50); M.water(16, -50, 20, 50); M.water(-16, -50, 16, -46); M.water(-9, 47, 20, 50);
      for (const x of [-15.6, 15.6]) M.wall(x, -44, x, 34, 1.1, '#e8eeff', TX.metal);
      const cols = ['#d8483a', '#2fa3d8', '#3aa86a', '#ffc21a', '#b05ad8']; let n = 0; for (const z of [18, 4, -10]) for (const x of [-10, 0, 10]) { if (z === 4 && x === 0) continue; M.stack(x, z, 5.4, 2.6, n % 3 === 1 ? 4.6 : 2.4, cols[n++ % 5]); }
      M.house(0, -26, 18, 10, { h: 3.6, c: '#eef2ff', roof: '#8fa6d8', doors: 'sew', flat: true }); M.lamp(-13, 26); M.lamp(13, 26); M.lamp(-13, -18); M.lamp(13, -18); M.crates(-12, -36); M.barrels(8, -38, 4);
      // the lifeboat, hoisted at the bow
      M.stack(-4.4, -40, 0.8, 7, 2.2, '#ff8a1c'); M.stack(4.4, -40, 0.8, 7, 2.2, '#ff8a1c'); M.stack(0, -44, 9.6, 0.8, 2.2, '#ff8a1c');
      M.use(0, -28, 'Take over the bridge', 'BRIDGE', { prop: 'switch' }); M.ko(-3, -35, 'Knock out the pirate leader', 'PIRATE'); M.free(0, -41, 'Get the captain out of the lifeboat', 'CAPTAIN', { look: 'vip', after: [1] });
      M.post(-6, 30, Math.PI); M.post(6, 26, Math.PI); M.patrol([[-13, 22], [-13, -16]]); M.patrol([[13, -16], [13, 22]]); M.patrol([[-5, 11], [5, 11], [5, -3], [-5, -3]]); M.post(0, -18, Math.PI, { type: 'vet' }); M.patrol([[-8, -34], [8, -34]]); M.post(10, -40, -1.5); M.nap(5, -27, 0); M.boss(0, 4, { x2: 2 });
      M.reinforce([-12, -44], [12, -44], [-12, -18]);
    } },
  { id: 'abbottabad', year: 2011, n: 'Abbottabad', place: 'Northern Pakistan', ll: [34.17, 73.24], era: 2011, land: 'farm', sky: 'night', half: [34, 52], brief: 'Clear the compound and leave before dawn.',
    in: { n: 'Stealth helicopter', kind: 'ride', veh: 'heli', x: -12, z: 8 }, out: { n: 'the second helicopter', veh: 'heli', x: 4, z: 34, d: 'The big helicopter lands in the field.' },
    build(M) {
      M.paint(-24, -34, 24, 18, ['#b89a70', TX.stone]); M.wall(-25, 19, -4, 19, 4, '#d8cfe8'); M.wall(4, 19, 25, 19, 4, '#d8cfe8'); M.wall(-25, -35, -25, 19, 4, '#d8cfe8'); M.wall(25, -35, 25, 19, 4, '#d8cfe8'); M.wall(-25, -35, 25, -35, 4, '#d8cfe8'); M.wall(-2, -8, 25, -8, 3, '#d8cfe8'); M.clear(-12, 8, 8);
      M.house(8, -23, 17, 13, { h: 3.6, c: '#f4ecff', roof: '#8a7aa8', doors: 'sw', flat: true }); M.wall(8, -29, 8, -24, 3.2, '#e0d8f0'); M.house(-18, -24, 8, 9, { c: WALLS[4], doors: 'e', flat: true }); M.house(17, 9, 8, 7, { c: WALLS[5], doors: 'w', flat: true });
      M.wreck(-20, 11); M.car(8, 4, true, '#eef2ff'); M.barrels(-8, -30); M.crates(20, -2); M.lamp(-6, -16); M.lamp(16, -4);
      M.boom(-3, -20, 'Blow the steel door', 'DOOR', { prop: 'door' }); M.ko(17, 8, 'Stop the courier', 'COURIER'); M.ko(12, -26, 'Knock out the man upstairs', 'TARGET', { after: 0 }); M.use(3, -27, 'Take the hard drives', 'DRIVES', { after: 2 }); M.boom(-20, 14, 'Destroy the crashed helicopter', 'WRECK', { prop: 'switch', after: 3 });
      M.nap(-19, -24, 1); M.patrol([[-12, -4], [4, -2], [-4, 12]]); M.patrol([[-20, -14], [-4, -12], [-12, -32]]); M.patrol([[2, -12], [20, -12]], { type: 'vet' }); M.post(1, -23, 1.5); M.patrol([[20, -30], [20, -16]]); M.post(14, -2, Math.PI); M.post(0, 23, Math.PI); M.nap(20, 10, -1); M.boss(14, -20, { x2: 2 });
      M.reinforce([0, -46], [-30, 30], [30, 30]); M.scatter(46, -33, 24, 33, 50); M.scatter(24, -33, -50, 33, -38);
    } },
  { id: 'somalia', year: 2012, n: 'Somalia', place: 'Central Somalia', ll: [6.3, 47.1], era: 2011, land: 'desert', sky: 'night', half: [36, 58], brief: 'Jump in and recover two hostages.',
    in: { n: 'High jump', kind: 'drop', x: 0, z: 40 }, out: { n: 'the helicopter', veh: 'heli', x: 24, z: 30, d: 'A helicopter comes once they are safe.' },
    build(M) {
      M.paint(-3, -20, 3, 30);
      for (const [x, z] of [[-14, -6], [12, -10], [-6, -30], [16, -34], [-22, -28]]) M.tent(x, z, ['#8a7a4a', '#6a7a52', '#8a6a5a'][Math.abs(x) % 3]);
      M.house(2, -44, 9, 7, { c: WALLS[0], roof: '#a8783a', doors: 's', flat: true }); M.car(-20, -10, false, '#c89a50'); M.car(20, -20, true); M.car(6, 4, true, '#eef2ff'); M.bags(-8, -16, 4); M.crates(8, -22); M.barrels(-14, -38, 5);
      for (const z of [-48, 0]) for (let x = -28; x <= 28; x += 14) if (z || Math.abs(x) > 7) M.bags(x, z, 6);
      M.lamp(-6, -20); M.lamp(10, -38);
      M.free(0, -45, 'Free the aid worker', 'HOSTAGE', { look: 'vip' }); M.free(4, -45, 'Free her colleague', 'HOSTAGE', { look: 'vip' });
      M.patrol([[-20, 4], [-4, 8], [-8, -6]]); M.patrol([[8, -2], [26, -6], [18, -18]]); M.patrol([[-26, -18], [-12, -22], [-18, -36]]); M.patrol([[0, -24], [2, -38]]); M.nap(-13, -4, 0); M.nap(12, -8, 0); M.nap(-6, -28, 0); M.nap(16, -32, 0); M.post(-3, -38, Math.PI, { type: 'vet' }); M.post(7, -38, Math.PI); M.patrol([[-14, -50], [18, -50]], { type: 'vet' }); M.boss(12, -26, { x2: 2 });
      M.reinforce([-32, -52], [32, -52], [-32, -8]); M.scatter(36); M.scatter(20, -34, -55, 34, 24, 'rock');
    } },
  { id: 'barisha', year: 2019, n: 'Barisha', place: 'Northwest Syria', ll: [36.17, 36.63], era: 2011, land: 'farm', sky: 'night', half: [34, 52], brief: 'Breach the hideout in enemy territory.',
    in: { n: 'Helicopter', kind: 'ride', veh: 'heli', x: -2, z: 38 }, out: { n: 'the helicopter', veh: 'heli', x: -18, z: 28, d: 'The helicopter sets down among the olive trees.' },
    build(M) {
      M.paint(-3, -10, 3, 44); M.paint(-20, -36, 20, 0, ['#b89a70', TX.stone]); M.wall(-21, 1, -4, 1, 3.4); M.wall(4, 1, 21, 1, 3.4); M.wall(-21, -37, -21, 1, 3.4); M.wall(21, -37, 21, 1, 3.4); M.wall(-21, -37, 21, -37, 3.4);
      M.house(-7, -24, 14, 11, { h: 3.4, c: WALLS[4], roof: '#8a7aa8', doors: 'se', flat: true }); M.house(13, -14, 8, 8, { c: WALLS[0], doors: 'w', flat: true }); M.house(-13, -8, 7, 6, { c: WALLS[5], doors: 'e', flat: true });
      M.car(8, -4, true, '#eef2ff'); M.crates(14, -30); M.barrels(-16, -33, 4); M.bags(0, -8, 5); M.rock(30, -20, 2); M.lamp(-2, -12); M.lamp(12, -26);
      M.boom(0, 1, 'Breach the wall', 'WALL', { prop: 'door' }); M.use(-11, -27, 'Take the files', 'FILES'); M.boom(12, -33, 'Blow the tunnel entrance', 'TUNNEL', { prop: 'hole' }); M.ko(8, -30, 'Take down the man in the tunnel', 'TARGET'); M.boom(-4, -20, 'Bring the house down on the way out', 'CHARGE', { prop: 'fuel', after: [1, 2, 3] });
      M.post(-8, 5, 0); M.post(8, 5, 0); M.patrol([[-16, -2], [4, -4], [-6, -14]]); M.patrol([[8, -20], [18, -22], [16, -4]]); M.patrol([[-18, -16], [-18, -34], [-6, -34]]); M.patrol([[-4, -32], [6, -18]], { type: 'vet' }); M.nap(-12, -7, 1); M.nap(13, -15, -1); M.post(-2, -24, 1.5, { type: 'vet' }); M.patrol([[-28, 14], [-10, 16]]); M.boss(2, -28, { x2: 2 });
      M.reinforce([0, -48], [-30, -30], [30, 10]); M.scatter(80, -33, 6, 33, 50, 'jungle'); M.scatter(30, -33, -50, 33, -40, 'jungle');
    } },
  { id: 'nigeria', year: 2020, n: 'Nigeria', place: 'Northern Nigeria', ll: [11.0, 7.5], era: 2011, land: 'farm', sky: 'night', half: [36, 58], quiet: true, brief: 'Reach the hostage without raising alarms.',
    in: { n: 'Parachute', kind: 'drop', x: 0, z: 42 }, out: { n: 'the helicopter', veh: 'heli', x: -20, z: 34, d: 'The helicopter only comes if it stays quiet.' },
    build(M) {
      M.paint(-2, -20, 2, 34); M.paint(-16, -44, 16, -16, ['#c99a58', TX.stone]);
      for (const [x, z, d] of [[-10, -24, 'e'], [10, -28, 'w'], [-8, -40, 's'], [10, -42, 's']]) M.house(x, z, 7, 6, { c: WALLS[1], roof: '#c8a050', doors: d });
      M.tent(20, -6); M.tent(-22, -10); M.crates(0, -34); M.barrels(14, -18); M.car(-4, -12, true, '#c89a50'); M.lamp(0, -28);
      M.free(10, -43, 'Free the hostage', 'HOSTAGE', { look: 'vip' });
      M.patrol([[-18, 4], [-2, 6], [-10, -6]]); M.patrol([[8, 8], [24, 2], [16, -10]]); M.patrol([[-18, -18], [-18, -44]]); M.post(0, -20, Math.PI); M.nap(-10, -23, 1); M.nap(-8, -39, 0); M.nap(19, -4, 0); M.post(6, -40, Math.PI, { type: 'vet' }); M.patrol([[18, -26], [18, -46], [2, -48]]);
      M.reinforce([-32, -50], [32, -50]); M.scatter(150, -35, -56, 35, 56); M.scatter(20, -35, -56, 35, 56, 'rock');
    } },
  { id: 'caracas', year: 2026, n: 'Caracas', place: 'Venezuela', ll: [10.48, -66.9], era: 2011, land: 'city', sky: 'night', half: [36, 56], brief: 'Seize the target and fly out.',
    in: { n: 'Helicopter', kind: 'ride', veh: 'heli', x: -20, z: 40 }, out: { n: 'the helicopter', veh: 'heli', x: 18, z: 26, d: 'The helicopter lifts you off the courtyard pad.' },
    build(M) {
      M.paint(-4, -20, 4, 56); M.paint(-28, -14, 28, 36, ['#b0a8d0', TX.stone]);
      M.wall(-30, 37, -5, 37, 3.6, '#e8e0f8'); M.wall(5, 37, 30, 37, 3.6, '#e8e0f8'); M.wall(-30, -50, -30, 37, 3.6, '#e8e0f8'); M.wall(30, -50, 30, 37, 3.6, '#e8e0f8'); M.wall(-30, -50, 30, -50, 3.6, '#e8e0f8');
      M.house(0, -31, 36, 18, { h: 4.2, c: '#fff0d8', roof: '#d8483a', doors: 'sew', flat: true }); M.wall(-7, -39, -7, -32, 4, '#f0e0c8'); M.wall(-7, -28, -7, -23, 4, '#f0e0c8'); M.wall(7, -39, 7, -28, 4, '#f0e0c8');
      M.house(-21, 8, 10, 9, { c: WALLS[5], doors: 'es', flat: true }); M.pad(18, 26); M.bags(-8, -18, 5); M.bags(8, -18, 5); M.car(-6, 14, false, '#2a2566'); M.car(10, 4, true, '#2a2566'); M.stack(14, -6, 5, 2.4, 2.4, '#3aa86a'); M.barrels(-20, -12, 4); M.lamp(-12, -14); M.lamp(12, -14); M.lamp(0, 20); M.lamp(-18, -42); M.lamp(18, -42);
      M.boom(22, -10, 'Knock out the air defence gun', 'GUN'); M.use(-21, 7, 'Cut the palace power', 'POWER', { prop: 'switch' }); M.free(13, -36, 'Seize the target', 'TARGET', { look: 'officer', after: [0, 1] }); M.hold(18, 26, 40, 'Hold the pad', 'PAD', { after: 2, r: 9 });
      M.post(-6, 40, Math.PI, { type: 'vet' }); M.post(6, 40, Math.PI, { type: 'vet' }); M.patrol([[-24, 28], [-4, 24], [-10, 0]]); M.patrol([[24, 8], [8, 14], [22, -2]]); M.patrol([[-26, -18], [-26, -46]]); M.patrol([[26, -18], [26, -46]]); M.patrol([[-12, -26], [-3, -36]], { type: 'vet' }); M.post(3, -24, 0, { type: 'vet' }); M.post(-3, -24, 0); M.patrol([[11, -30], [15, -37]], { type: 'officer' }); M.boss(0, -32); M.boss(0, -10, { x2: 2 });
      M.reinforce([-26, -48], [26, -48], [0, 50]); M.scatter(20, -34, 40, 34, 54);
    } },
];
