// "Lakshmi's Suitcase": 52 s, vertical. Every frame is computed from t alone, so splits can render any range.
import * as ST from './ref_station.js';
import * as TR from './ref_train.js';
import {person} from './chars.js';
const {T, M, add, box, cyl, tex, glow, sprite, rnd} = ST;
export const W = 1080, H = 1920, DUR = 52, FPS = 24;
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), ease = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
const ramp = (t, a, b) => ease((t - a) / (b - a)), lerp = (a, b, k) => a + (b - a) * k, mix = (a, b, k) => a.map((v, i) => lerp(v, b[i], k));
const step = (t, t0, list, every = 1.5) => list[clamp(Math.floor((t - t0) / every), 0, list.length - 1)];
const TX = (ST.RL + ST.RR) / 2, FLOOR = ST.RAILY + 1.11, PI = Math.PI, H2 = PI / 2;
// stopping places along the line
const ENGINE = -1, SLEEPER = -23.05, LUGGAGE = -41.25, DOOR = SLEEPER + 6.55, LDOOR = LUGGAGE + 6.55;

export function build(S) {
  ST.setWorld(S); ST.build(S);
  const train = new T.Group(); S.add(train);
  const put = (v, z) => { v.g.position.set(TX, ST.RAILY + .02, z); return v; };
  const eng = put(TR.engine(train), ENGINE);
  const coaches = [['sleeper', SLEEPER], ['luggage', LUGGAGE], ['general', -59.45], ['general', -77.65], ['sleeper', -95.85], ['sleeper', -114.05], ['guard', -132.25]].map(([k, z]) => put(TR.coach(train, k, {lights: false}), z));
  const spots = []; eng.g.traverse(o => { if (o.isSpotLight) spots.push(o); });
  const sleeper = coaches[0], lug = coaches[1];
  ST.setWorld(S);
  const lamp = (x, y, z, i, r = 8) => { const l = new T.PointLight('#ffc37e', i, r, 1.5); l.position.set(x, y, z); S.add(l); return l; };
  lamp(-6.4, 3.3, -9, 9); lamp(-6.4, 3.3, -15.5, 9); lamp(-6.6, 3.4, -33, 11, 9); lamp(-3.6, 2.2, DOOR, 4, 3);
  const inDoor = new T.PointLight('#ffc070', 4, 3.5, 1.5); inDoor.position.set(-3.3, 2.2, LDOOR); train.add(inDoor);

  const tha = person(S, 'thatha', 'owner', {skirt: 'dhoti', collar: '#c99a3a'});
  const lak = person(S, 'amma', 'festival_f', {skirt: 'saree', o: {bangles: '#2f9a52'}, short: true});
  const bab = person(S, 'babai', 'white_belt', {leg: '#3a4055', fat: 1.3, o: {hat: 'police', hatC: '#24366a'}});
  const man = person(S, 'mani', 'mani_check', {towel: '#f4efe4', armband: '#c0261f'});
  const dri = person(S, 'nanna', 'driver', {scarf: '#c22a22', o: {hat: 'cap', hatC: '#2b4a8c'}});

  // suitcase
  const cs = TR.suitcase(S, {open: 1, letters: true}); ST.setWorld(S); cs.g.scale.setScalar(.42);
  const carry = (pos, tilt = 0) => { cs.g.visible = true; cs.hinge.rotation.x = 0; cs.g.position.set(pos[0], pos[1], pos[2]); cs.g.rotation.set(-H2, 0, tilt, 'ZXY'); cs.tag.rotation.set(H2, 0, 0); cs.tag.position.set(.34, -.13, .78); };

  // caps that fly off, the bell, ticket, tea
  const cap = (col) => { const g = new T.Group(); S.add(g); const m = M({color: col, roughness: .5}); add(new T.CylinderGeometry(.24, .2, .13, 28), m, 0, .04, 0, g); add(new T.CylinderGeometry(.205, .205, .05, 28), ST.black, 0, -.04, 0, g); box(ST.black, 0, -.05, .2, .26, .025, .16, .01, g); add(new T.SphereGeometry(.03, 10, 8), ST.brass, 0, .03, .23, g); return g; };
  const capB = cap('#24366a'), capD = cap('#2b4a8c');
  const bell = new T.Group(); S.add(bell); bell.position.set(-12.72, 2.95, -15.55);
  ST.setWorld(S); ST.lathe(ST.brass, [[.02, .06], [.09, .03], [.12, -.08], [.17, -.2], [.19, -.22], [.14, -.21]], 0, 0, 0, bell); add(new T.SphereGeometry(.035, 10, 8), ST.black, 0, -.22, 0, bell);
  const paperT = (txt, w, h, bg) => M({map: tex(w, h, (c) => { c.fillStyle = bg; c.fillRect(0, 0, w, h); c.strokeStyle = '#6a5232'; c.lineWidth = 6; c.strokeRect(5, 5, w - 10, h - 10); c.fillStyle = '#3a2614'; c.textAlign = 'center'; c.font = `800 ${h * .34}px "Noto Sans"`; txt.forEach((s, i) => c.fillText(s, w / 2, h * (.42 + i * .38))); }), side: T.DoubleSide, roughness: .9, emissive: '#0c0a07'});
  const ticket = add(new T.PlaneGeometry(.26, .15), paperT(['TICKET', '1996'], 256, 148, '#e8c96a'), 0, 0, 0);
  const letterM = paperT(['~ Lakshmi ~', 'sorry'], 192, 140, '#efe4c4');
  const held = [0, 1].map(() => add(new T.PlaneGeometry(.3, .22), letterM, 0, 0, 0));
  const flyers = Array.from({length: 90}, () => { const m = add(new T.PlaneGeometry(.24, .17), letterM, 0, 0, 0); m.userData = {a: rnd(0, 6.28), r: rnd(.3, 2.0), up: rnd(.8, 3.0), d: rnd(0, .5), s: rnd(2, 8)}; m.castShadow = false; return m; });
  const newsM = paperT(['KAVERI NEWS', '------'], 192, 140, '#d8d4c8');
  const papers = Array.from({length: 40}, () => { const m = add(new T.PlaneGeometry(.26, .18), newsM, 0, 0, 0); m.userData = {x: rnd(-7.6, -4.6), z: rnd(-16, -2), y: rnd(.3, 2.2), d: rnd(0, 1.2), s: rnd(3, 9)}; m.castShadow = false; return m; });
  const cups = [0, 1].map(() => { const g = new T.Group(); S.add(g); ST.setWorld(S); ST.lathe(ST.brass, [[0, 0], [.045, 0], [.065, .13], [.07, .14], [.055, .14]], 0, 0, 0, g); const st = [0, 1, 2].map(i => { const sp = sprite('#d8dde8', .35, .1 + i * .02, 0, 0, 0, false); g.add(sp); sp.position.set(0, .2 + i * .09, 0); return sp; }); return {g, st}; });
  const bench = new T.Group(); S.add(bench); ST.setWorld(bench); ST.bench(-6.45, -10.75, 0); ST.setWorld(S);
  const arm = S.getObjectByName('arm0.35');
    const whistle = Array.from({length: 14}, (_, i) => sprite('#e8ecf5', 0, .6, 0, 0, 0, false));

  const dzAt = (t) => t < 3.2 ? -140 : t < 44.5 ? -75 * Math.pow(1 - clamp((t - 4.6) / 5.4), 2.2) : Math.pow(t - 44.5, 2) * 2.4;

  const cam = {p: [0, 2, 0], t: [0, 1, -10], f: 42};
  const look = (p, q, f) => { cam.p = p; cam.t = q; cam.f = f; };
  let caption = '';

  return function frame(t, camera) {
    const dz = dzAt(t); train.position.z = dz; spots.forEach(o => o.intensity = 9);
    for (const v of [eng, ...coaches]) v.wheels.forEach(w => w.g.rotation.x = dz / w.r);
    eng.rods.forEach(r => { r.m.position.y = r.y + Math.sin(dz / .82) * .13; r.m.position.z = r.z + Math.cos(dz / .82) * .13; });
    sleeper.setOpen(ramp(t, 10.6, 11.4) * (1 - ramp(t, 44.2, 44.7)), -1); lug.setOpen(1, -1);
    arm.rotation.z = lerp(-.55, .35, ramp(t, 3.5, 3.9)) + (t > 3.9 && t < 4.6 ? Math.sin((t - 3.9) * 26) * .12 * (4.6 - t) : 0);
    bell.rotation.z = t > 1.7 && t < 3.2 ? Math.sin((t - 1.7) * 30) * .5 * (1 - (t - 1.7) / 1.6) : 0;
    ticket.visible = false; held.forEach(m => m.visible = false); flyers.forEach(m => m.visible = false); papers.forEach(m => m.visible = false);
    cups.forEach(c => c.g.visible = false); bench.visible = false; cs.g.visible = false; capB.visible = capD.visible = false;
    whistle.forEach(s => s.material.opacity = 0);
    const q = {tha: null, lak: null, bab: null, man: null, dri: null};
    const blink = (k) => (t + k) % 3.1 < .12;
    const P = (pos, yaw, face, o = {}) => ({pos, yaw, face, ...o});
    const window_ = (face, o = {}) => P([-13.42, .33, -16.4], H2, face, {hands: [[.24, .96, .5], [-.24, .96, .5]], wind: .05, ...o});
    const holdCase = (who, x = -.4) => { const g = q[who]; const y = Math.abs(Math.sin(g.run || 0)) * .07 * (g.stride || 0); const c = Math.cos(g.yaw), s = Math.sin(g.yaw); return [g.pos[0] + x * c + .08 * s, g.pos[1] + .4 + y, g.pos[2] - x * s + .08 * c]; };

    if (t < 3.2) { // Babai asleep at the ticket window; the bell wakes him
      const awake = t >= 1.8;
      q.bab = window_(awake ? step(t, 1.8, ['shock', 'scared']) : step(t, 0, ['sleep', 'tired'], 1.2), {tilt: awake ? 0 : .32 + Math.sin(t * 2.2) * .04, hop: awake ? Math.sin(clamp((t - 1.8) / .35) * PI) * .28 : 0});
      look(mix([-8.9, 2.05, -16.4], [-9.6, 2.05, -16.4], ramp(t, 0, 3)), [-13.2, 1.95, -16.4], 40);
      caption = t < 1.8 ? '9 PM. Kaveri station.  Zzz...' : 'TING! TING!';
    } else if (t < 4.6) { // signal drops
      look(mix([-2.9, 3.4, -20.5], [-2.3, 4.0, -23], ramp(t, 3.2, 4.6)), [-.25, 5.0, -30], 34); caption = 'Signal down. She is coming!';
    } else if (t < 8.6) { // the train rushes in
      const k = ramp(t, 5.6, 6.6), fly = clamp((t - 6.4) / 1.4);
      q.man = P([-6.1, 0, -8.2], .75, step(t, 4.6, ['think', 'shock', 'scared']), {wind: .15 + k, windX: -.6, lost: t > 6.6 ? (t - 6.6) * 1.2 : 0, hands: [null, t > 6.6 ? [-.25, 1.55, .1] : null], lean: -.12 * k});
      q.bab = P([-5.45, 0, -11.2], .45, step(t, 4.6, ['grin', 'shock', 'scared']), {wind: k, hat: t < 6.4, hands: t > 6.6 ? [[.22, 1.75, 0], [-.22, 1.75, 0]] : null, hop: Math.sin(clamp((t - 6.4) / .5) * PI) * .2});
      if (t >= 6.4) { capB.visible = true; capB.position.set(-5.45 - fly * 1.2, 2.05 + fly * 1.6 - fly * fly * .8, -11.2 - fly * 2.6); capB.rotation.set(fly * 6, fly * 4, fly * 5); }
      papers.forEach(m => { const u = m.userData, a = t - 5.7 - u.d; if (a < 0) return; m.visible = true; m.position.set(u.x - a * .5 + Math.sin(a * u.s) * .2, u.y + Math.sin(a * 2.2) * .7, u.z - a * 2.4); m.rotation.set(a * u.s, a * u.s * .7, a * 3); });
      look(mix([-7.1, 2.3, 1.4], [-6.7, 2.0, -.4], ramp(t, 4.6, 8.6)), [-4.6, 1.55, -12], 52); caption = t > 6.4 ? 'WHOOOOSH!' : '';
    } else if (t < 11.6) { // the driver brakes
      const z = -4.8 + dz, br = clamp((t - 9.7) / .25), fly = clamp((t - 10.0) / .9);
      q.dri = P([-3.72, .9, z], -H2, step(t, 8.6, ['smug', 'scared', 'laugh']), {hands: [[.3, 1.0, .34], [-.1, 1.05, .4]], lean: br * .2 * (1 - clamp((t - 10.2) / .5)), hat: t < 10.0, wind: .4 * (1 - br), look: -.15});
      if (t >= 10.0) { capD.visible = true; capD.position.set(-4.1 - fly * 1.0, 3.0 + fly * .9 - fly * fly * 2.6, z + fly * 1.8); capD.rotation.set(fly * 7, 0, fly * 4); }
      look([-7.9, 2.55, z + .15], [-3.9, 2.3, z - .05], 36); caption = t > 9.7 ? 'SCREEECH!' : 'Driver Nanna';
    } else if (t < 15.6) { // Thatayya runs with the suitcase
      const z = lerp(-20.5, -13.2, (t - 11.6) / 4);
      q.tha = P([-5.8, 0, z], 0, step(t, 11.6, ['grin', 'scared', 'shy']), {run: t * 11, stride: 1, lean: .16, wind: .9, windX: -.5, hands: [[.14, .62, .24], [-.42, .76, .04]]});
      carry(holdCase('tha', -.44), Math.sin(t * 11) * .12);
      look([-5.75, 1.75, z + 4.6], [-5.8, 1.15, z], 40); caption = '30 years he waited for this train.';
    } else if (t < 19.6) { // Mani asks for the ticket
      q.tha = P([-6.3, 0, -13.2], .62, step(t, 15.6, ['smile', 'shock', 'shy']), {hands: t > 17 ? [[.34, 1.0, .34], null] : null, wind: .15});
      q.man = P([-5.05, 0, -13.2], -.62, step(t, 15.6, ['smug', 'think', 'shock']), {hands: [null, [-.26, .98, .36]], lean: .05});
      carry([-6.85, .3, -13.0]);
      if (t > 17) { ticket.visible = true; ticket.position.set(-5.86, .98, -12.82); ticket.rotation.set(0, 0, Math.sin(t * 5) * .08); }
      look(mix([-5.7, 1.65, -7.6], [-5.68, 1.6, -8.4], ramp(t, 15.6, 19.6)), [-5.68, 1.18, -13.2], 40); caption = t < 17 ? 'Mani: "Ticket?"' : 'A ticket from 1996!';
    } else if (t < 24) { // Lakshmi steps down
      const a = ramp(t, 20.3, 21.0), b = ramp(t, 21.4, 22.2);
      const pos = mix(mix([-3.72, FLOOR, DOOR], [-4.25, .13, DOOR], a), [-5.15, 0, DOOR], b);
      q.lak = P(pos, -H2 + .85, step(t, 19.6, ['neutral', 'shock', 'shy']), {wind: .75, windX: -.8, run: (a + b) * PI, stride: a > 0 && b < 1 ? .25 : 0});
      look(mix([-7.9, 1.85, -12.2], [-7.6, 1.7, -13.0], ramp(t, 19.6, 24)), [-4.5, 1.2, DOOR], 42); caption = 'Lakshmi.';
    } else if (t < 29) { // she points at the time
      q.tha = P([-6.3, 0, -16.6], .7, step(t, 24, ['grin', 'laugh', 'shock', 'sad']), {wind: .2});
      q.lak = P([-5.0, 0, -16.6], -.7, step(t, 24, ['smile', 'angry', 'shout', 'angry']), {wind: .3, hands: t > 25.5 ? [[.02, 1.05, .42], [-.08, 1.02, .34]] : null});
      if (t < 26.5) look([-5.65, 1.65, -11.0], [-5.65, 1.18, -16.6], 40);
      else if (t < 27.8) look([-5.9, 1.7, -13.4], [-5.05, 1.42, -16.6], 30);
      else look([-5.4, 1.7, -13.4], [-6.25, 1.42, -16.6], 30);
      caption = t < 26.5 ? 'He smiles...' : t < 27.8 ? '"You are 30 YEARS late!"' : '"...sorry."';
    } else if (t < 33) { // the tug of war
      const w = Math.sin((t - 29) * 7.5) * .2;
      q.man = P([-4.85 + w, 0, LDOOR], -H2 + .7, step(t, 29, ['smug', 'angry', 'shout']), {hands: [[.3, .85, .4], [-.06, .85, .48]], lean: -.22, wind: .2});
      q.tha = P([-6.2 + w, 0, LDOOR + .15], H2 - .65, step(t, 29, ['angry', 'shout', 'scared']), {hands: [[.06, .85, .46], [-.24, .85, .4]], lean: -.22, wind: .2});
      q.lak = P([-6.95 + w, 0, LDOOR - .25], H2 - .7, step(t, 29, ['smug', 'angry', 'shout']), {hands: [[.02, .9, .42], [-.2, .9, .38]], lean: -.25, wind: .25});
      carry([-5.52 + w, .86, LDOOR + .22], w * .6);
      look([-6.05, 1.8, -27.2], [-6.05, 1.05, LDOOR], 40); caption = '"It is MINE!"  "It is HERS!"';
    } else if (t < 37) { // it bursts open
      const o = ramp(t, 33.0, 33.35), hop = Math.sin(clamp((t - 33.1) / .6) * PI) * .35;
      q.man = P([-4.8, 0, LDOOR - .5], -.55, step(t, 33, ['shock', 'think', 'grin']), {hop, hands: [[.5, 1.4, .1], [-.5, 1.4, .1]]});
      q.tha = P([-6.45, 0, LDOOR - .65], .35, step(t, 33, ['shock', 'scared', 'shy']), {hop, hands: t < 35 ? [[.45, 1.55, .1], [-.45, 1.55, .1]] : [[.1, 1.3, .25], [-.1, 1.3, .25]]});
      q.lak = P([-5.55, 0, LDOOR - .85], 0, step(t, 33, ['shock', 'think', 'neutral']), {hop: hop * .6, hands: [[.4, 1.0, .25], [-.4, 1.0, .25]]});
      cs.g.visible = true; cs.g.position.set(-5.6, .03, LDOOR + .3); cs.g.rotation.set(0, 0, 0); cs.hinge.rotation.x = -o * 1.85; cs.tag.rotation.set(0, 0, .08); cs.tag.position.set(.46, .21, .8);
      flyers.forEach(m => { const u = m.userData, a = t - 33.15 - u.d * .6; if (a < 0) return; m.visible = true; const k = 1 - Math.exp(-a * 2.2);
        m.position.set(-5.6 + Math.cos(u.a + a * .6) * u.r * k, Math.max(.04, .3 + u.up * k - a * a * .22), LDOOR + .3 + Math.sin(u.a + a * .6) * u.r * k * .8); m.rotation.set(a * u.s * .5 - H2, a * u.s * .3, u.a); });
      look(mix([-5.65, 2.7, -28.2], [-5.65, 2.3, -28.9], ramp(t, 33, 37)), [-5.65, 1.0, LDOOR - .1], 42); caption = 'Hundreds of letters. All say "sorry".';
    } else if (t < 39.6) { // she reads one
      q.lak = P([-5.55, 0, LDOOR - .3], 0, step(t, 37, ['angry', 'sad', 'cry'], .9), {hands: [[.13, 1.02, .4], [-.13, 1.02, .4]], wind: .1});
      q.tha = P([-6.3, 0, LDOOR - .9], .4, step(t, 37, ['think', 'shy']), {});
      held[0].visible = true; held[0].position.set(-5.55, 1.05, LDOOR + .2); held[0].rotation.x = -.35;
      look(mix([-5.6, 1.75, -30.0], [-5.58, 1.7, -30.9], ramp(t, 37, 39.6)), [-5.62, 1.32, LDOOR - .3], 32); caption = 'She reads one.';
    } else if (t < 41.5) { // Babai reads another and cries
      q.bab = window_(step(t, 39.6, ['think', 'cry'], .8), {hands: [[.14, 1.08, .5], [-.14, 1.08, .5]]});
      held[1].visible = true; held[1].position.set(-12.76, 1.4, -16.4); held[1].rotation.set(0, H2, 0);
      look([-9.7, 2.0, -16.4], [-13.2, 1.85, -16.4], 36); caption = 'Babai reads one too.';
    } else if (t < 44.5) { // she climbs on, looks back, steps down
      const up = ramp(t, 41.8, 42.5), down = ramp(t, 43.4, 44.1);
      const pos = mix([-4.95, 0, DOOR], [-4.15, FLOOR, DOOR], up - down);
      const turned = ramp(t, 42.5, 42.9);
      q.lak = P(pos, lerp(H2 - .5, -H2 + .8, turned), step(t, 41.5, ['sad', 'shy', 'smile'], 1), {wind: .5, windX: -.7, stride: (up > 0 && up < 1) || (down > 0 && down < 1) ? .25 : 0, run: t * 9});
      q.tha = P([-4.75, 0, DOOR + 1.9], -2.6 + 2.3, step(t, 41.5, ['sad', 'shock', 'grin'], 1), {hands: t > 43.6 ? [[.3, 1.3, .2], [-.3, 1.3, .2]] : null});
      look([-7.9, 1.85, -11.2], [-4.65, 1.25, DOOR + .5], 44); caption = t < 43.4 ? 'The whistle blows. WHEEE!' : '...she stays.';
      const o = (t - 41.5);
      whistle.forEach((s, i) => { const k = (o * 1.6 + i / 14) % 1; s.position.set(TX + .4 + k * .8, 4.0 + k * 2.4, ENGINE - 4 - i * .1 - k * 1.5); s.scale.setScalar(.3 + k * 1.6); s.material.opacity = .45 * (1 - k); });
    } else if (t < 48) { // the train leaves with the suitcase
      carry([-3.62, FLOOR + .3, LDOOR + dz]);
      cs.g.rotation.set(-H2, 0, -H2, 'ZXY');
      const f = (a) => step(t, 44.9, a, 1.0), jump = t > 46 ? Math.abs(Math.sin((t - 45.6) * 9)) * .16 : 0;
      q.man = P([-4.95, 0, -37.4], .2, f(['grin', 'shock', 'scared']), {hop: jump, hands: t > 46 ? [[.3, 1.85, 0], [-.3, 1.85, 0]] : null, wind: .7, windX: -.3});
      q.lak = P([-5.75, 0, -38.0], .25, f(['laugh', 'shock', 'angry']), {hop: jump, hands: t > 46 ? [[.25, 1.8, .1], null] : null, wind: .8, windX: -.4});
      q.tha = P([-6.6, 0, -37.5], .3, f(['laugh', 'shock', 'cry']), {hop: jump, hands: t > 46 ? [[.22, 1.72, 0], [-.22, 1.72, 0]] : null, wind: .7});
      if (t < 46) { look([-6.3, 2.0, LDOOR + dz + 2.6], [-3.6, 1.45, LDOOR + dz], 38); caption = 'Wait... the suitcase is leaving!'; }
      else { look([-6.6, 1.9, -29.2], [-5.4, 1.2, -37.4], 48); caption = '"MY SUITCASE!"'; }
    } else { // the next train is in thirty years
      bench.visible = true;
      q.tha = P([-6.95, 0, -10.75], .25, step(t, 48, ['sad', 'think', 'laugh'], 1.3), {sit: 1, hands: [[.02, .9, .34], null], wind: .1});
      q.lak = P([-5.98, 0, -10.75], -.25, step(t, 48, ['neutral', 'smug', 'laugh'], 1.3), {sit: 1, hands: [null, [-.02, .9, .34]], wind: .15});
      q.bab = P([-4.97, 0, -11.1], -.3, step(t, 48, ['think', 'smug', 'grin'], 1.3), {hands: t > 49.2 ? [null, [-.6, 1.75, .2]] : null, wind: .05});
      cups.forEach((c, i) => { const g = i ? q.lak : q.tha; c.g.visible = true; const x = i ? -.02 : .02, cy = Math.cos(g.yaw), sy = Math.sin(g.yaw);
        c.g.position.set(g.pos[0] + x * cy + .36 * sy, .88, g.pos[2] - x * sy + .36 * cy); c.st.forEach((s, j) => s.material.opacity = .3 * (1 - ((t * .8 + j / 3) % 1))); });
      look(mix([-5.9, 1.8, -3.2], [-5.9, 1.7, -4.0], ramp(t, 48, 52)), [-5.95, 1.15, -10.8], 42);
      caption = t < 49.2 ? '"Next train?"' : t < 50.6 ? 'Babai: "In 30 years."' : 'Say sorry while they can still hear it.';
    }
    camera.position.set(...cam.p); camera.lookAt(...cam.t); camera.fov = cam.f; camera.updateProjectionMatrix();
    const all = {tha, lak, bab, man, dri}, ph = {tha: .4, lak: 1.3, bab: 2.1, man: .9, dri: 1.7};
    for (const [k, c] of Object.entries(all)) c.pose(q[k] ? {blink: blink(ph[k]), ...q[k]} : {visible: false}, t, camera);
    return caption;
  };
}
