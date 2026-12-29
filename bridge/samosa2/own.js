import * as LIB from './lib/library.js';
const {sin, cos, PI, max, min, abs} = Math;
export function people(addPerson) { const blank = {shape: [58, 104, 110, 40], cloth: 'twill', skin: {hem: ['#222', '#333', '#222'], cuff: '#f4efe6', glove: '#c98a5a', arm: '#f4efe6', hair: '#333', back: '#333', brow: '#333'}, wear() {}, hat() {}}; addPerson('baker', {size: 1.0, ...blank, skin: {...blank.skin, glove: '#c8607a'}}); addPerson('oldc', {size: 1.0, ...blank}); addPerson('cut', {size: 1.0, ...blank, skin: {...blank.skin, glove: '#efe4f2', arm: '#fdf6ee', cuff: '#fdf6ee'}}); }
export async function build({T, K, Dt, hash: H, V}) {
  const {G, R, at, mesh, std, box, cyl, sph, pic, inst, glow} = K, st = new T.Group, off = new T.Group, D = {}, put = (n, q) => { q.name = n; st.add(q); return q; }, soft = q => { q.castShadow = false; return q; };
  const big = (g, s, x, y, size, c, k = 300, edge) => { g.save(); g.translate(x, y); g.scale(1 / k, 1 / k); g.font = `800 ${size * k}px 'Baloo Tammudu 2', FreeSans`; g.textAlign = 'center'; g.textBaseline = 'middle'; if (edge) { g.lineWidth = size * k * .22; g.lineJoin = 'round'; g.strokeStyle = edge; g.strokeText(s, 0, 0); } g.fillStyle = c; g.fillText(s, 0, 0); g.restore(); };
  const paint = (c, s, o = {}) => Dt.mat(512, 512, (g, h) => { g.fillStyle = c; g.fillRect(0, 0, 512, 512); h.fillStyle = '#a0a0a0'; h.fillRect(0, 0, 512, 512); for (let i = 0; i < 60; i++) { const x = H(i, 1, s) * 512, y = H(i, 2, s) * 512, r = 20 + H(i, 3, s) * 80, q = g.createRadialGradient(x, y, 2, x, y, r); q.addColorStop(0, i % 2 ? 'rgba(255,240,215,.16)' : 'rgba(60,35,25,.18)'); q.addColorStop(1, 'rgba(60,40,30,0)'); g.fillStyle = q; g.fillRect(x - r, y - r, 2 * r, 2 * r); } }, {r: .85, ...o});
  const speck = (base, cols, s) => Dt.mat(1024, 1024, (g, h) => { g.fillStyle = base; g.fillRect(0, 0, 1024, 1024); h.fillStyle = '#808080'; h.fillRect(0, 0, 1024, 1024); for (let i = 0; i < 3000; i++) { g.fillStyle = cols[i % cols.length]; g.beginPath(); g.arc(H(i, 1, s) * 1024, H(i, 2, s) * 1024, 2 + H(i, 3, s) * 7, 0, 7); g.fill(); } }, {r: .95});
  const wood = paint('#8a5a32', 3), dwood = paint('#5a3a24', 4), steel = std('#c4c8d0', {m: .75, r: .3}), dark = std('#1c1820', {r: .7}), white = std('#f4ecd8', {r: .7}), red = paint('#c23a2c', 5), teal = paint('#1f8a7a', 6), yellow = paint('#f2b824', 7), blue = paint('#2c6ab0', 8), pink = paint('#d8708a', 9), cream = paint('#f0d490', 10), green = paint('#3c8a48', 11);
  put('Footpath', soft(box(30, .4, 9, Dt.again(speck('#c49a70', ['#a47c56', '#dcb48a', '#8c6848'], 2), 10, 3), 0, -.2, -2.5))); put('Road', soft(box(30, .4, 12, Dt.again(speck('#5a5258', ['#726a70', '#463e44', '#847a7c'], 3), 10, 4), 0, -.23, 8))); put('Kerb', soft(G(...R(30, i => box(.95, .12, .22, i % 2 ? white : dark, -14.5 + i, -.02, 2.05)))));
  await LIB.load('02_vehicles', '03_small_things', '05_city', '07_nature', '08_animals', '01_roads');
  const lib = (code, x, y, z, deg = 0, size = 1, parent = st, set = {}) => { const a = LIB.make(code, set); LIB.place(a, parent, x, y, z, deg, size); return a; };
  for (const [c, x] of [['CT-048', -9.2], ['CT-069', -4.7], ['CT-063', -.3], ['CT-059', 3.0], ['CT-057', 8.4], ['CT-056', 13.3]]) lib(c, x, 0, -5.6);
  for (const [c, x, z, sz] of [['TR-003', -7.5, -10, 1], ['TR-001', 3, -16, 1], ['TR-007', 11, -10, 1], ['TR-003', 16, -6, .8], ['TR-004', -15, -7, 1]]) lib(c, x, 0, z, x * 30, sz);
  lib('PL-007', -6.4, 0, -3.3);
  lib('ST-094', -4.4, 0, -1.9, 20); lib('ST-033', 2.55, 0, -1.5, 15); lib('AN-004', -3.9, 0, 1.0, 35); lib('VH-006', 7.6, 0, -1.6, 90); lib('ST-093', 3.1, 0, -2.6, 25);
  lib('VH-058', -4.2, 0, -.7, 0);
  put('Gali', G(box(.2, 4.2, 6, paint('#b8805a', 12), 4.3, 2.1, -8), box(.2, 4.2, 6, paint('#9a6a58', 13), 6.9, 2.1, -8), box(2.8, 3.6, .2, paint('#5a4650', 14), 5.6, 1.8, -11), box(2.5, .03, 9, dark, 5.6, .01, -6.5)));
  const gs = pic(1.3, .4, (q, W, h) => { q.fillStyle = '#2c6ab0'; q.fillRect(0, 0, W, h); big(q, 'గల్లీ →', W / 2, h * .55, .25, '#fff'); }, {k: 300}); gs.position.set(4.6, 2.5, -4.9); put('Gali sign', gs);
  // tea stall: counter from x -2.7 to .1, front face at z .25
  put('Counter', G(box(2.8, .92, .55, teal, -1.3, .46, -.02), box(3.0, .08, .7, wood, -1.3, .96, -.02), ...R(7, i => box(.05, .78, .03, yellow, -2.5 + i * .4, .46, .27))));
  put('Awning', G(...[-2.75, .15].map(x => cyl(.04, .04, 2.75, dwood, x, 1.38, -1.25)), ...R(12, i => box(.25, .06, 1.5, i % 2 ? red : white, -2.68 + i * .25, 2.78, -.75)), ...R(12, i => box(.25, .2, .04, i % 2 ? red : white, -2.68 + i * .25, 2.66, 0))));
  const sign = pic(2.5, .5, (q, W, h) => { q.fillStyle = '#f6c318'; q.fillRect(0, 0, W, h); q.strokeStyle = '#1c1820'; q.lineWidth = .04; q.strokeRect(.04, .04, W - .08, h - .08); big(q, 'శీను టీ & సమోసా', W / 2, h * .55, .27, '#7a2418'); }, {k: 300}); sign.position.set(-1.3, 2.98, .02); put('Stall sign', sign);
  const samosa = () => { const q = mesh(new T.ConeGeometry(.095, .13, 4), std('#d8922e', {r: .6})); return q; };
  put('Samosa pile', G(cyl(.34, .3, .035, steel, -.45, 1.02, .02, 0, 28), ...R(9, i => { const q = samosa(); q.position.set(-.45 + (i % 4 - 1.5) * .13 + (i > 6 ? .06 : 0), 1.1 + (i > 3) * .08 + (i > 6) * .08, .02 + (i % 2) * .06 - .03); q.rotation.y = i; return q; })));
  put('Kadai', G(cyl(.34, .2, .16, dark, -2.25, 1.2, -.02, 0, 28), cyl(.3, .3, .02, std('#c8861e', {r: .15, m: .3}), -2.25, 1.28, -.02, 0, 28)));
  lib('ST-138', -1.8, 1.0, -.08, 40, 1.25); for (let i = 0; i < 3; i++) lib('ST-016', -1.15 + i * .17, 1.0, .08, i * 50, .9); lib('ST-010', -2.25, 1.0, -.05, 0, .9);
  put('Jars', G(...R(3, i => G(cyl(.11, .11, .24, std(['#e8c060', '#c8602a', '#e8e0c8'][i], {r: .2}), -2.55 + i * .28, 1.12, -.22, 0, 16), cyl(.12, .12, .04, red, -2.55 + i * .28, 1.26, -.22, 0, 16)))));
  put('Bench', G(box(1.6, .08, .4, wood, -4.3, .46, .1), ...[-.7, .7].map(x => box(.08, .45, .35, dwood, -4.3 + x, .22, .1))));
  put('Litter', inst(new T.BoxGeometry(.09, .006, .06), white, R(70, i => [-6 + H(i, 1, 9) * 12, .008, -2 + H(i, 2, 9) * 3.8, H(i, 3, 9) * 6])));
  // hand things
  D.samosa = R(3, i => put('Samosa ' + i, samosa())); D.plate = put('Plate', cyl(.2, .17, .025, steel, 0, 0, 0, 0, 24));
  const hg = G(cyl(.052, .04, .13, std('#e8f4f4', {r: .08, o: .45}), 0, 0, 0, 0, 18), cyl(.046, .037, .095, std('#c8884a', {r: .3}), 0, -.012, 0, 0, 18)); D.cup = put('Tea cup', hg);
  D.ladle = put('Ladle', G(cyl(.016, .016, .55, steel, 0, .18, 0), sph(.085, steel, 0, .48, 0)));
  const phone = (name, parent) => { const g = G(); const a = lib('ST-052', 0, -.11, 0, 0, 1.25, g); g.name = name; parent.add(g); return g; }; D.phone = phone('Phone', st);
  D.puddle = put('Spill', soft(cyl(.3, .3, .006, std('#8a5428', {r: .15}), 1.25, .012, .95, 0, 24)));
  const card = (name, w, h, draw) => { const q = pic(w, h, draw, {k: 300, a: 1}); q.material.depthTest = false; q.renderOrder = 8; q.castShadow = false; q.visible = false; put(name, q); return q; };
  const burst = (q, W, h, fill, n = 14) => { q.beginPath(); for (let i = 0; i < n * 2; i++) { const a = i / n * PI, r = i % 2 ? .36 : .49; q[i ? 'lineTo' : 'moveTo'](W / 2 + cos(a) * W * r, h / 2 + sin(a) * h * r); } q.closePath(); q.fillStyle = fill; q.fill(); q.lineWidth = .025; q.strokeStyle = '#1c1820'; q.stroke(); };
  const word = (name, text, fill, col = '#fff', w = 1.1) => card(name, w, w * .62, (q, W, h) => { burst(q, W, h, fill); big(q, text, W / 2, h * .54, w * .19, col, 300, '#1c1820'); });
  D.w = {free: word('W free', 'ఫ్రీ!!', '#f6c318'), chem: word('W chem', 'కెమికల్!', '#3cb050'), gulp: word('W gulp', 'ఖక్! ఖక్!', '#e04838'), zoom: word('W zoom', 'జూమ్!', '#f08020'), q: word('W q', '!!??', '#8a4ad0'), yum: word('W yum', 'యమ్!', '#f06090', '#fff', .8), ring: word('W ring', 'ట్రింగ్!', '#2c8ad0', '#fff', .9)};
  // empty pocket, rats in the stomach
  const rat = (q, x, y, s) => { q.save(); q.translate(x, y); q.scale(s, s); q.fillStyle = '#8a8490'; q.strokeStyle = '#1c1820'; q.lineWidth = .03; q.beginPath(); q.ellipse(0, 0, .17, .1, 0, 0, 7); q.fill(); q.stroke(); q.beginPath(); q.arc(.15, -.07, .06, 0, 7); q.fill(); q.stroke(); q.beginPath(); q.moveTo(-.16, .02); q.quadraticCurveTo(-.3, -.1, -.34, .06); q.stroke(); q.fillStyle = '#1c1820'; q.beginPath(); q.arc(.19, -.01, .014, 0, 7); q.fill(); q.restore(); };
  D.rats = card('Rats', 1.1, .9, (q, W, h) => { q.fillStyle = '#fff8ee'; q.strokeStyle = '#1c1820'; q.lineWidth = .03; q.beginPath(); q.ellipse(W / 2, h / 2, W * .47, h * .45, 0, 0, 7); q.fill(); q.stroke(); rat(q, .38, .32, 1); rat(q, .72, .52, .9); rat(q, .42, .66, .75); });
  D.zero = card('Zero', 1.0, .62, (q, W, h) => { burst(q, W, h, '#fff8ee'); big(q, '₹ 0', W / 2, h * .54, .26, '#c22a1c'); });
  D.sub = card('Subscribe', 1.9, .62, (q, W, h) => { q.fillStyle = '#e02828'; q.beginPath(); q.roundRect(.04, .04, W - .08, h - .08, .18); q.fill(); q.lineWidth = .035; q.strokeStyle = '#fff'; q.stroke(); big(q, 'SUBSCRIBE 🔔', W / 2, h * .54, .24, '#fff'); });
  const jeep = G(); D.jeepA = lib('VH-025', 0, 0, 0, 0, .85, jeep); put('Jeep', jeep); D.jeep = jeep; lib('VH-002', -7.6, 0, 1.2, 8);
  // the inspector's office
  const po = (n, q) => { q.name = n; off.add(q); return q; };
  po('Office floor', soft(box(12, .2, 10, dwood, 0, -.1, 0))); po('Office wall', box(12, 5, .2, paint('#7aa894', 17), 0, 2.5, -2.2)); po('Desk', G(box(2.2, .09, .8, wood, 0, .9, .35), box(2.05, .86, .1, dwood, 0, .43, .68)));
  po('Files', G(...R(6, i => box(.42, .06, .3, [red, cream, blue][i % 3], -.75, .98 + i * .065, .3, (i % 2) * .15)), ...R(3, i => box(.42, .06, .3, [green, pink, cream][i], .75, .98 + i * .065, .3))));
  po('Shelf', G(box(1.4, .06, .3, wood, -1.7, 2.0, -1.95), ...R(8, i => box(.13, .45, .25, [red, blue, green, yellow][i % 4], -2.25 + i * .16, 2.26, -1.95))));
  const os = pic(2.0, .45, (q, W, h) => { q.fillStyle = '#14307a'; q.fillRect(0, 0, W, h); big(q, 'ఫుడ్ ఇన్‌స్పెక్టర్', W / 2, h * .56, .24, '#fff'); }, {k: 300}); os.position.set(.3, 2.75, -2.08); po('Office sign', os);
  po('Window', G(box(1.1, 1.0, .05, std('#ffc880', {r: .4}), 1.55, 1.95, -2.08), ...[-.55, 0, .55].map(x => box(.05, 1.06, .08, dwood, 1.55 + x, 1.95, -2.06)), ...[-.5, .5].map(y => box(1.16, .05, .08, dwood, 1.55, 1.95 + y, -2.06))));
  const cal = pic(.5, .65, (q, W, h) => { q.fillStyle = '#fff8ee'; q.fillRect(0, 0, W, h); q.fillStyle = '#c23a2c'; q.fillRect(0, 0, W, h * .25); big(q, 'DEC', W / 2, h * .13, .1, '#fff'); big(q, '29', W / 2, h * .6, .22, '#1c1820'); }, {k: 300}); cal.position.set(-.85, 1.55, -2.08); po('Calendar', cal);
  const ck = G(cyl(.22, .22, .04, dark, 0, 0, 0, 0, 24), cyl(.19, .19, .045, white, 0, 0, 0, 0, 24), box(.02, .05, .13, dark, 0, .025, -.06), box(.09, .05, .02, dark, .04, .025, 0)); ck.rotation.x = PI / 2; ck.position.set(.95, 2.3, -2.06); po('Clock', ck);
  D.fan = G(cyl(.09, .09, .08, dwood, 0, 0, 0, 0, 12), ...[0, 1, 2].map(i => { const w = G(box(.75, .015, .16, cream, .45, 0, 0)); w.rotation.y = i * PI * 2 / 3; return w; })); D.fan.position.set(-.55, 2.95, -.9); po('Fan', D.fan);
  D.phone2 = phone('Phone two', off); lib('ST-130', .55, .945, .42, 200, 1, off); lib('ST-016', -.35, .945, .55, 0, 1, off);
  st.userData.D = D; off.userData.D = D; return {street: st, office: off};
}
