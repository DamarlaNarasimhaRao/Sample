// Train built to the user's engine and coach pictures. Local axes: x across, y up from rail top, z along (front = +z).
import {T, RB, rnd, tex, mottle, M, glow, add, box, cyl, bar, tube, lathe, inst, sprite, woodT, rustT, metalT, wood, woodDk, iron, black, brass} from './ref_station.js';

export const GAUGE = 2.16;
const grime = tex(512, 512, (g, w, h) => { mottle(g, w, h, '#d9d4cc', ['#8a7a66', '#f4f0e8', '#5e4c3c', '#b8ab98'], 900, 2, 22, .14); for (let i = 0; i < 90; i++) { const x = rnd(0, w), y = rnd(0, h), k = g.createLinearGradient(0, y, 0, y + 120); k.addColorStop(0, 'rgba(60,40,26,.17)'); k.addColorStop(1, 'rgba(60,40,26,0)'); g.fillStyle = k; g.fillRect(x, y, rnd(2, 7), 120); } });
const paint = (c, o = {}) => M({color: c, map: grime, roughness: .48, metalness: .25, ...o});
export const maroon = paint('#963038'), cream = paint('#e3d3a8', {metalness: .05}), boiler = paint('#6a6c72', {metalness: .55, roughness: .42}),
  frame = paint('#55545a', {metalness: .55, roughness: .5}), red = paint('#a8292a'), steel = M({color: '#b9b8b6', map: grime, roughness: .35, metalness: .85}),
  roofM = paint('#6b3438', {roughness: .7}), glass = M({color: '#1a2436', roughness: .1, metalness: .6}), lit = glow('#ffca7a', 1.05), coal = M({color: '#101012', roughness: .35, metalness: .3});

const grp = (p, x = 0, y = 0, z = 0) => { const g = new T.Group(); g.position.set(x, y, z); p.add(g); return g; };
const along = (m) => { m.rotation.x = Math.PI / 2; return m; };          // cylinder lying along the train
const across = (m) => { m.rotation.z = Math.PI / 2; return m; };         // cylinder lying across the train
const ringZ = (p, mat, x, y, z, r, t) => add(new T.TorusGeometry(r, t, 10, 56), mat, x, y, z, p);
const rivet = new T.SphereGeometry(1, 6, 5);
function rivets(p, pts, r = .025, mat = steel) { inst(rivet, mat, pts.map(q => ({p: q, s: [r, r, r]})), p); }
const line = (a, b, step) => { const n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / step)); return Array.from({length: n + 1}, (_, i) => a.map((v, k) => v + (b[k] - v) * i / n)); };

function wheel(p, x, y, z, r, spokes) {
  const g = grp(p, x, y, z), s = Math.sign(x);
  across(add(new T.CylinderGeometry(r, r, .13, 48, 1, true), steel, 0, 0, 0, g));
  across(add(new T.CylinderGeometry(r + .06, r + .06, .03, 48), frame, -s * .07, 0, 0, g)).scale.set(1, 1, 1);
  add(new T.TorusGeometry(r - .05, .05, 8, 56), iron, s * .05, 0, 0, g).rotation.y = Math.PI / 2;
  add(new T.TorusGeometry(r - .1, .022, 8, 48), steel, s * .08, 0, 0, g).rotation.y = Math.PI / 2;
  for (let i = 0; i < spokes; i++) { const a = i / spokes * Math.PI * 2; bar(frame, [s * .06, 0, 0], [s * .06, Math.sin(a) * (r - .07), Math.cos(a) * (r - .07)], r * .045, g); }
  across(add(new T.CylinderGeometry(r * .24, r * .24, .2, 20), frame, s * .06, 0, 0, g));
  across(add(new T.CylinderGeometry(r * .1, r * .1, .26, 16), steel, s * .08, 0, 0, g));
  return g;
}
function axle(p, wheels, z, r, spokes) {
  for (const s of [-1, 1]) wheels.push({g: wheel(p, s * GAUGE / 2, r, z, r, spokes), r});
  across(cyl(frame, 0, r, z, .07, .07, GAUGE, 12, p));
}
function bogie(p, wheels, z) {
  for (const dz of [-.95, .95]) axle(p, wheels, z + dz, .46, 8);
  for (const s of [-1, 1]) {
    box(frame, s * 1.24, .5, z, .09, .24, 2.7, .03, p); box(frame, s * 1.3, .72, z, .08, .1, 1.3, .02, p);
    for (const dz of [-.95, .95]) box(iron, s * 1.31, .48, z + dz, .12, .26, .3, .04, p);
    for (const dz of [-.22, .22]) for (let k = 0; k < 5; k++) add(new T.TorusGeometry(.11, .028, 6, 16), steel, s * 1.31, .42 + k * .06, z + dz, p).rotation.x = Math.PI / 2;
  }
  box(frame, 0, .78, z, 2.3, .16, .6, .03, p);
}
function buffers(p, y, z, dir) {
  box(red, 0, y, z, 2.8, .36, .18, .03, p);
  for (const s of [-1, 1]) { along(cyl(iron, s * .95, y, z + dir * .22, .1, .13, .34, 16, p)); along(cyl(frame, s * .95, y, z + dir * .42, .24, .24, .07, 28, p)); }
  bar(black, [0, y, z], [0, y - .1, z + dir * .34], .05, p); add(new T.TorusGeometry(.11, .03, 8, 18), black, 0, y - .24, z + dir * .34, p);
  rivets(p, line([-1.3, y + .11, z + dir * .1], [1.3, y + .11, z + dir * .1], .18).concat(line([-1.3, y - .11, z + dir * .1], [1.3, y - .11, z + dir * .1], .18)));
}
function lining(p, s, x, y, z, h, len) { // thin brass lining panel on a side
  for (const dy of [-h / 2, h / 2]) box(brass, s * x, y + dy, z, .012, .028, len, .004, p);
  for (const dz of [-len / 2, len / 2]) box(brass, s * x, y, z + dz, .012, h, .028, .004, p);
}
export function nameplate(p, text, x, y, z, ry, w, h) {
  const t = tex(512, Math.round(512 * h / w), (g, W, H) => { g.fillStyle = '#17110a'; g.fillRect(0, 0, W, H); g.strokeStyle = g.fillStyle = '#e6bd62'; g.lineWidth = 6; g.strokeRect(8, 8, W - 16, H - 16); g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `700 ${Math.min(H * .55, W / text.length * 1.5)}px "Noto Sans"`; g.fillText(text, W / 2, H / 2 + 3); });
  add(new T.PlaneGeometry(w, h), M({map: t, metalness: .4, roughness: .4}), x, y, z, p).rotation.y = ry;
}

export function engine(world) {
  const g = grp(world), wheels = [], Y = 2.62, R = .98;
  // main frame and running boards
  for (const s of [-1, 1]) {
    box(frame, s * .72, 1.12, .2, .14, .5, 10.6, .03, g); box(red, s * 1.34, 1.83, 1.0, .42, .09, 8.4, .02, g); box(red, s * 1.54, 1.76, 1.0, .05, .2, 8.4, .015, g);
    rivets(g, line([s * 1.57, 1.76, -3.1], [s * 1.57, 1.76, 5.1], .24));
  }
  // boiler, smokebox, firebox
  along(cyl(boiler, 0, Y, 1.0, R, R, 5.6, 48, g)); along(cyl(frame, 0, Y, 4.45, R + .05, R + .05, 1.35, 48, g));
  box(boiler, 0, 2.55, -2.35, 1.9, 1.5, 1.4, .34, g); box(frame, 0, 1.9, 4.45, 1.5, .5, 1.2, .08, g);
  for (const z of [-1.7, -.45, .85, 2.15, 3.45]) ringZ(g, brass, 0, Y, z, R + .012, .035);
  for (const z of [-1.55, 3.6, 3.85, 5.02]) rivets(g, Array.from({length: 44}, (_, i) => [Math.sin(i / 7) * (R + .03 + (z > 3.7 ? .05 : 0)), Y + Math.cos(i / 7) * (R + .03 + (z > 3.7 ? .05 : 0)), z]), .03);
  // smokebox door
  along(cyl(boiler, 0, Y, 5.19, .8, .84, .14, 48, g)); along(cyl(frame, 0, Y, 5.3, .56, .72, .12, 48, g));
  ringZ(g, iron, 0, Y, 5.27, .83, .04); rivets(g, Array.from({length: 26}, (_, i) => [Math.sin(i / 26 * 6.283) * .72, Y + Math.cos(i / 26 * 6.283) * .72, 5.31]), .035);
  for (const dy of [-.28, .28]) { box(iron, -.25, Y + dy, 5.38, .85, .08, .04, .02, g); across(cyl(steel, -.72, Y + dy, 5.33, .05, .05, .2, 10, g)); }
  along(cyl(brass, 0, Y - .02, 5.42, .2, .22, .16, 28, g)); add(new T.CircleGeometry(.16, 28), glow('#ffe9bd', 1.7), 0, Y - .02, 5.51, g);
  // chimney, domes, safety valves
  lathe(boiler, [[.44, 0], [.34, .14], [.28, .3], [.27, .9], [.33, .98]], 0, Y + R - .08, 4.45, g);
  lathe(brass, [[.33, 0], [.38, .06], [.38, .2], [.3, .22], [.24, .14]], 0, Y + R + .9, 4.45, g);
  for (const z of [2.5, .35]) { lathe(boiler, [[.52, 0], [.44, .1], [.41, .42], [.36, .6], [.22, .72], [0, .76]], 0, Y + R - .1, z, g); ringZ(g, iron, 0, Y + R + .02, z, .44, .03).rotation.x = Math.PI / 2; }
  for (const x of [-.14, .14]) lathe(brass, [[.08, 0], [.07, .28], [.1, .34], [.05, .42], [0, .43]], x, Y + R - .06, -1.35, g);
  // pipes and handrails
  for (const s of [-1, 1]) {
    tube(brass, [[s * .99, 2.95, -1.7], [s * 1.02, 2.98, 1.5], [s * 1.02, 2.98, 4.6]], .028, g);
    for (let z = -1.5; z < 4.7; z += 1.02) bar(brass, [s * .9, 2.95, z], [s * 1.03, 2.97, z], .02, g);
    tube(iron, [[s * .35, 3.55, .35], [s * .88, 3.15, .5], [s * 1.04, 2.5, .8], [s * 1.06, 2.1, 1.2], [s * 1.1, 2.04, 2.8], [s * 1.02, 1.6, 3.2]], .065, g);
    tube(frame, [[s * 1.04, 2.2, -1.7], [s * 1.1, 2.22, 1.0], [s * .98, 2.3, 3.9], [s * .7, 2.0, 4.5]], .045, g);
    for (const [y, z] of [[2.28, -1.0], [2.35, 1.7], [2.2, 3.0]]) across(cyl(brass, s * 1.02, y, z, .07, .07, .16, 14, g));
    // cylinder block and steam chest
    along(cyl(boiler, s * 1.3, 1.36, 4.25, .36, .36, 1.25, 32, g)); for (const z of [3.62, 4.88]) along(cyl(frame, s * 1.3, 1.36, z, .38, .38, .08, 32, g));
    rivets(g, Array.from({length: 14}, (_, i) => [s * 1.3 + Math.sin(i / 14 * 6.283) * .34, 1.36 + Math.cos(i / 14 * 6.283) * .3, 4.93]), .028);
    box(boiler, s * 1.22, 1.72, 4.2, .36, .36, 1.0, .08, g); tube(iron, [[s * .7, 2.15, 4.45], [s * 1.15, 1.95, 4.45], [s * 1.22, 1.7, 4.4]], .13, g);
  }
  // wheels: two small leading axles, three large drivers
  axle(g, wheels, 4.75, .5, 10); axle(g, wheels, 3.25, .5, 10);
  for (const z of [1.55, -.3, -2.15]) axle(g, wheels, z, .82, 16);
  const rods = [];
  for (const s of [-1, 1]) {
    const rod = box(steel, s * 1.27, .82, -.3, .07, .14, 4.0, .04, g); rods.push({m: rod, z: -.3, y: .82});
    const main = bar(steel, [s * 1.35, 1.36, 3.0], [s * 1.35, .82, -.05], .065, g);
    bar(steel, [s * 1.3, 1.36, 3.62], [s * 1.35, 1.36, 3.0], .05, g); box(iron, s * 1.33, 1.36, 3.0, .12, .2, .34, .04, g);
    for (const dy of [-.14, .14]) box(frame, s * 1.3, 1.36 + dy, 3.1, .1, .05, 1.0, .01, g);
    bar(steel, [s * 1.33, 1.55, 3.6], [s * 1.33, 1.55, 1.2], .035, g); bar(steel, [s * 1.33, 1.55, 1.2], [s * 1.33, .82, -.05], .035, g);
    for (const z of [1.55, -.3, -2.15]) across(cyl(brass, s * 1.33, .82, z, .09, .09, .1, 14, g));
  }
  // buffer beam and cow catcher
  buffers(g, 1.2, 5.45, 1);
  for (let x = -1.25; x <= 1.26; x += .25) bar(frame, [x * .82, 1.0, 5.5], [x * 1.08, .12, 6.2], .045, g);
  bar(frame, [-1.36, .12, 6.2], [1.36, .12, 6.2], .07, g); bar(frame, [-1.05, 1.0, 5.52], [1.05, 1.0, 5.52], .06, g);
  // cab: open windows, roof, lining
  const C = -4.3;
  for (const s of [-1, 1]) {
    const x = s * 1.42;
    box(maroon, x, 2.1, C, .09, 1.35, 2.2, .02, g);
    for (const [dz, w] of [[-1.02, .18], [0, .2], [1.02, .18]]) box(maroon, x, 3.22, C + dz, .09, .95, w, .02, g);
    box(maroon, x, 3.82, C, .09, .3, 2.2, .02, g);
    for (const dz of [-.51, .51]) { for (const e of [-.41, .41]) box(brass, x + s * .05, 3.2, C + dz + e, .04, .92, .05, .01, g); box(brass, x + s * .05, 2.74, C + dz, .04, .05, .86, .01, g); add(new T.TorusGeometry(.41, .028, 8, 24, Math.PI), brass, x + s * .05, 3.52, C + dz, g).rotation.y = Math.PI / 2; }
    lining(g, s, 1.475, 2.1, C, 1.0, 1.8);
    for (const z of [C - 1.15, C + 1.15]) bar(brass, [s * 1.54, 1.3, z], [s * 1.54, 3.3, z], .025, g);
    for (const y of [.92, 1.2]) box(frame, s * 1.42, y, C - .7, .28, .06, .55, .01, g);
    rivets(g, line([s * 1.475, 1.5, C - 1.05], [s * 1.475, 1.5, C + 1.05], .2).concat(line([s * 1.475, 3.9, C - 1.05], [s * 1.475, 3.9, C + 1.05], .2)));
  }
  box(maroon, 0, 2.3, C + 1.1, 2.84, 1.8, .09, .02, g); for (const s of [-1, 1]) { box(maroon, s * 1.28, 3.45, C + 1.1, .28, .9, .09, .02, g); ringZ(g, brass, s * .98, 3.55, C + 1.16, .17, .03); add(new T.CircleGeometry(.16, 24), lit, s * .98, 3.55, C + 1.15, g); }
  box(maroon, 0, 3.92, C + 1.1, 2.84, .14, .09, .02, g); box(frame, 0, 1.45, C, 2.9, .14, 2.3, .02, g);
  const roof = add(new T.CylinderGeometry(2.6, 2.6, 2.75, 40, 1, true, -.56, 1.12), paint('#55555b', {side: T.DoubleSide, metalness: .5}), 0, 1.92, C - .1, g); roof.rotation.x = -Math.PI / 2;
  box(iron, 0, 2.2, C + 1.0, 1.0, .8, .1, .2, g); add(new T.CircleGeometry(.24, 20), glow('#ff7a20', 1.4), 0, 2.1, C + .94, g).rotation.y = Math.PI;
  const l = new T.PointLight('#ff9a3c', 7, 5, 1.6); l.position.set(0, 3.0, C); g.add(l);
  for (const s of [-1, 1]) nameplate(g, 'KAVERI EXPRESS', s * 1.482, 2.15, C, s * Math.PI / 2, 1.5, .34);
  nameplate(g, '1996', 0, Y + .46, 5.42, 0, .5, .22);
  // tender
  const tz = -9.3;
  box(frame, 0, 1.2, tz, 2.6, .28, 6.4, .03, g); box(red, 0, 1.38, tz, 2.95, .12, 6.5, .02, g);
  for (const s of [-1, 1]) {
    box(maroon, s * 1.38, 2.35, tz, .1, 1.85, 6.2, .03, g); lining(g, s, 1.44, 2.35, tz, 1.45, 5.7);
    bar(maroon, [s * 1.4, 3.3, tz - 3.1], [s * 1.4, 3.3, tz + 3.1], .09, g);
    for (const z of [tz - 2.98, tz + 2.98]) rivets(g, line([s * 1.445, 1.55, z], [s * 1.445, 3.15, z], .16));
    for (const y of [1.52, 3.18]) rivets(g, line([s * 1.445, y, tz - 2.95], [s * 1.445, y, tz + 2.95], .24));
  }
  for (const z of [tz - 3.05, tz + 3.05]) box(maroon, 0, 2.35, z, 2.7, 1.85, .1, .03, g);
  box(frame, 0, 2.95, tz, 2.66, .2, 6.0, .02, g);
  const lumps = [];
  for (let i = 0; i < 900; i++) { const x = rnd(-1.2, 1.2), z = rnd(-2.7, 2.7), s = rnd(.08, .2); lumps.push({p: [x, 3.1 + rnd(0, .55) * (1 - Math.abs(x) / 1.4) * (1 - Math.abs(z) / 3.2), tz + z], r: [rnd(0, 6), rnd(0, 6), rnd(0, 6)], s: [s, s * .8, s]}); }
  inst(new T.DodecahedronGeometry(1, 0), coal, lumps, g);
  bogie(g, wheels, tz - 1.9); bogie(g, wheels, tz + 1.9);
  buffers(g, 1.2, tz - 3.35, -1); bar(iron, [0, 1.15, -6.0], [0, 1.15, -5.3], .09, g);
  const head = new T.SpotLight('#ffe2a8', 140, 60, .42, .6, 1.3); head.position.set(0, Y, 5.6); head.target.position.set(0, .5, 30); g.add(head, head.target);
  const flare = sprite('#ffe2a8', .45, 1.3, 0, 0, 0); g.add(flare); flare.position.set(0, Y, 5.65);
  return {g, wheels, rods, len: [-12.95, 6.2], move(d) { wheels.forEach(w => w.g.rotation.x += d / w.r); }};
}

// type: 'general' | 'sleeper' | 'luggage' | 'guard'
export function coach(world, type, {open = 0, lights = true} = {}) {
  const g = grp(world), wheels = [], L = 17, X = 1.45, y0 = 1.02, y1 = 3.9, doors = [];
  const DZ = [-6.55, 6.55], DW = 1.0;
  box(frame, 0, .98, 0, 2.7, .16, L - .2, .03, g); box(woodDk, 0, 1.09, 0, 2.8, .06, L - .1, .01, g);
  // windows: [z, width]
  const win = type === 'luggage' ? [[-4.4, .7], [4.4, .7]] : type === 'guard' ? [[-4.6, .85], [-3.2, .85], [3.2, .85], [4.6, .85]] : Array.from({length: 13}, (_, i) => [-5.1 + i * .85, .56]);
  const slide = type === 'luggage' ? [[-1.9, 2.0], [1.9, 2.0]] : [];
  for (const s of [-1, 1]) {
    const x = s * X, spans = [[-L / 2, L / 2]];
    const cut = (z, w) => { for (let i = spans.length - 1; i >= 0; i--) { const [a, b] = spans[i]; if (z > a && z < b) spans.splice(i, 1, [a, z - w / 2], [z + w / 2, b]); } };
    DZ.forEach(z => cut(z, DW));
    const solid = (a, b) => { // body panel between doors, with window holes
      box(maroon, x, (y0 + 2.2) / 2, (a + b) / 2, .09, 2.2 - y0, b - a, .012, g);
      box(maroon, x, (3.15 + y1) / 2, (a + b) / 2, .09, y1 - 3.15, b - a, .012, g);
      let z = a; for (const [wz, ww] of win.filter(([wz]) => wz > a && wz < b)) { box(cream, x, 2.675, (z + wz - ww / 2) / 2, .09, .95, wz - ww / 2 - z, .008, g); z = wz + ww / 2; }
      box(cream, x, 2.675, (z + b) / 2, .09, .95, b - z, .008, g);
      box(cream, x + s * .045, 2.2, (a + b) / 2, .016, .08, b - a, .004, g); box(cream, x + s * .045, 1.98, (a + b) / 2, .016, .09, b - a, .004, g);
      rivets(g, line([x + s * .05, 1.2, a + .1], [x + s * .05, 1.2, b - .1], .3).concat(line([x + s * .05, 3.75, a + .1], [x + s * .05, 3.75, b - .1], .3)), .018, roofM);
    };
    spans.forEach(([a, b]) => solid(a, b));
    for (const [z, w] of win) {
      for (const e of [-w / 2, w / 2]) box(steel, x + s * .05, 2.66, z + e, .04, .86, .045, .012, g);
      for (const y of [2.24, 3.09]) box(steel, x + s * .05, y, z, .04, .045, w, .012, g);
      add(new T.PlaneGeometry(w - .03, .84), lights ? lit : glass, x - s * .03, 2.66, z, g).rotation.y = s * Math.PI / 2;
      for (let k = 0; k < 4; k++) bar(frame, [x + s * .035, 2.4 + k * .17, z - w / 2], [x + s * .035, 2.4 + k * .17, z + w / 2], .016, g);
    }
    for (const [z, w] of slide) {
      box(maroon, x + s * .07, 2.35, z, .06, 2.55, w, .02, g);
      for (const e of [-w / 2 + .06, -w / 6, w / 6, w / 2 - .06]) box(iron, x + s * .11, 2.35, z + e, .03, 2.45, .07, .01, g);
      bar(steel, [x + s * .12, 3.68, z - w], [x + s * .12, 3.68, z + w], .04, g); across(cyl(brass, x + s * .14, 2.2, z + w * .3, .05, .05, .1, 10, g));
    }
    // doors: everything on the leaf (window, bolts, handle) is part of the hinged leaf
    for (const z of DZ) {
      const dir = z < 0 ? 1 : -1, hinge = grp(g, x, 0, z + dir * DW / 2), leaf = grp(hinge, 0, 0, -dir * DW / 2);
      for (const [y, h] of [[1.65, 1.1], [3.55, .6]]) box(maroon, 0, y, 0, .07, h, DW - .04, .02, leaf);
      for (const e of [-1, 1]) box(maroon, 0, 2.7, e * (DW / 2 - .12), .07, 1.0, .2, .015, leaf);
      add(new T.PlaneGeometry(.58, 1.0), lights ? lit : glass, -s * .01, 2.7, 0, leaf).rotation.y = s * Math.PI / 2;
      for (let k = 0; k < 4; k++) bar(frame, [s * .03, 2.4 + k * .2, -.3], [s * .03, 2.4 + k * .2, .3], .016, leaf);
      for (const y of [2.2, 3.22]) box(steel, s * .045, y, 0, .02, .05, .66, .01, leaf);
      bar(brass, [s * .09, 2.0, -dir * .32], [s * .09, 2.45, -dir * .32], .022, leaf);
      rivets(leaf, [[1.2, -.38], [1.2, .38], [2.05, -.38], [2.05, .38], [3.55, -.38], [3.55, .38]].map(([y, dz]) => [s * .045, y, dz]), .022);
      for (const e of [-DW / 2 - .08, DW / 2 + .08]) { bar(brass, [x + s * .12, 1.35, z + e], [x + s * .12, 3.2, z + e], .024, g); box(cream, x + s * .04, 2.35, z + e * .93, .02, 2.55, .05, .006, g); }
      box(maroon, x, 3.82, z, .09, .16, DW, .01, g); box(frame, x + s * .14, .84, z, .28, .05, .9, .01, g);
      for (const e of [-.45, .45]) bar(frame, [x, 1.0, z + e], [x + s * .26, .84, z + e], .025, g);
      doors.push({hinge, side: s, dir, z});
    }
  }
  // ends and roof
  for (const s of [-1, 1]) {
    box(maroon, 0, (y0 + y1) / 2, s * L / 2, 2.98, y1 - y0, .09, .02, g);
    box(frame, 0, 2.35, s * (L / 2 + .14), 1.35, 2.5, .2, .1, g); box(black, 0, 2.3, s * (L / 2 + .25), 1.0, 2.15, .05, .05, g);
    buffers(g, .92, s * (L / 2 + .02), s);
  }
  const roof = add(new T.CylinderGeometry(1.86, 1.86, L + .06, 48, 1, false, -.91, 1.82), roofM, 0, 2.77, 0, g); roof.rotation.x = -Math.PI / 2;
  for (const s of [-1, 1]) bar(roofM, [s * 1.47, 3.92, -L / 2], [s * 1.47, 3.92, L / 2], .05, g);
  for (let z = -6; z <= 6.1; z += 2.4) { box(iron, 0, 4.65, z, .5, .12, .7, .05, g); }
  for (const z of [-3.2, -1.6, 2.4]) box(frame, rnd(-.3, .3), .62, z, 1.7, .5, 1.1, .06, g);
  bogie(g, wheels, -5.7); bogie(g, wheels, 5.7);
  if (type === 'guard') for (const s of [-1, 1]) { box(maroon, s * 1.56, 2.7, 0, .2, 1.15, 1.3, .06, g); add(new T.PlaneGeometry(.9, .7), lit, s * 1.665, 2.75, 0, g).rotation.y = s * Math.PI / 2; }
  if (type === 'guard') { add(new T.SphereGeometry(.11, 16, 12), glow('#ff2a1a', 2.6), 1.2, 2.9, -L / 2 - .12, g); }
  if (lights) for (const z of [-4, 0, 4]) { const l = new T.PointLight('#ffc070', 5, 5, 1.5); l.position.set(0, 3.5, z); g.add(l); }
  const setOpen = (k, side = -1) => doors.filter(d => d.side === side).forEach(d => d.hinge.rotation.y = k * 1.5 * d.side * d.dir);
  setOpen(open);
  return {g, wheels, doors, setOpen, len: L};
}

/* interiors (walk-through rooms used for inside views), 3 units wide, looking down +z..-z */
export function interior(world, type) {
  const g = grp(world), L = 16, wall = paint('#d2bd8e', {roughness: .7, metalness: .05}), trim = paint('#6f6a58', {metalness: .5});
  box(M({map: tex(256, 256, (c, w, h) => mottle(c, w, h, '#5d564a', ['#3a342b', '#7a7263', '#4a4234'], 900, 1, 9, .6), 2, 8), roughness: .55}), 0, -.05, -L / 2, 3.3, .1, L, .01, g);
  for (const s of [-1, 1]) {
    box(wall, s * 1.62, .5, -L / 2, .08, 1.0, L, .01, g); box(wall, s * 1.62, 2.45, -L / 2, .08, 1.1, L, .01, g);
    for (let z = -.6; z > -L; z -= 1.75) {
      box(wall, s * 1.62, 1.45, z, .08, .95, .55, .01, g); box(trim, s * 1.57, 1.45, z, .04, 3.0, .07, .01, g);
      add(new T.PlaneGeometry(1.2, .92), M({color: '#1a2c50', roughness: .15, metalness: .4, emissive: '#0a1530'}), s * 1.64, 1.45, z - .875, g).rotation.y = -s * Math.PI / 2;
      for (let k = 0; k < 4; k++) bar(steel, [s * 1.58, 1.12 + k * .22, z - .28], [s * 1.58, 1.12 + k * .22, z - 1.47], .018, g);
      for (const y of [.98, 1.93]) box(trim, s * 1.56, y, z - .875, .07, .07, 1.3, .01, g);
    }
  }
  const ceil = add(new T.CylinderGeometry(1.9, 1.9, L, 40, 1, true, -1.02, 2.04), M({color: '#cbb68a', map: grime, roughness: .8, side: T.BackSide}), 0, 1.42, -L / 2, g); ceil.rotation.x = -Math.PI / 2;
  for (let z = -.6; z > -L; z -= 1.75) tube(trim, [[-1.62, 2.95, z], [-.9, 3.22, z], [0, 3.33, z], [.9, 3.22, z], [1.62, 2.95, z]], .03, g);
  box(wall, 0, 1.6, -L, 3.3, 3.4, .1, .01, g); box(trim, 0, 1.1, -L + .08, .95, 2.2, .06, .02, g); add(new T.PlaneGeometry(.45, .55), glass, 0, 1.55, -L + .12, g);
  for (let z = -1.8; z > -L + 1; z -= 3.5) { // ceiling fans and lamps
    ringZ(g, iron, 0, 2.95, z, .26, .02).rotation.x = Math.PI / 2; ringZ(g, iron, 0, 2.95, z, .14, .012).rotation.x = Math.PI / 2;
    for (let a = 0; a < 10; a++) bar(iron, [0, 2.95, z], [Math.cos(a * .628) * .26, 2.95, z + Math.sin(a * .628) * .26], .008, g);
    bar(iron, [0, 2.95, z], [0, 3.32, z], .03, g);
    for (const s of [-1, 1]) { add(new T.SphereGeometry(.07, 14, 10), glow('#ffe0a6', 2.2), s * .62, 3.0, z - 1.4, g); const l = new T.PointLight('#ffc47a', 3.2, 6, 1.5); l.position.set(s * .62, 2.8, z - 1.4); g.add(l); }
  }
  if (type === 'general') {
    for (let z = -2.2, i = 0; z > -L + 1; z -= 1.75, i++) for (const s of [-1, 1]) {
      const x = s * 1.02;
      for (let k = 0; k < 4; k++) box(wood, x, .5, z - .27 + k * .14, 1.1, .045, .12, .012, g);
      for (let k = 0; k < 4; k++) box(wood, x, .68 + k * .13, z + .3 + k * .02, 1.1, .11, .04, .012, g);
      for (const e of [-.52, .52]) { bar(iron, [x + e, 0, z - .28], [x + e, .5, z - .28], .028, g); bar(iron, [x + e, 0, z + .3], [x + e, 1.2, z + .36], .028, g); }
      tube(steel, [[x - .3, 1.14, z + .34], [x - .3, 1.24, z + .35], [x + .3, 1.24, z + .35], [x + .3, 1.14, z + .34]], .018, g);
    }
    for (const s of [-1, 1]) {
      for (let k = 0; k < 4; k++) bar(wood, [s * (1.15 + k * .13), 2.12, -.5], [s * (1.15 + k * .13), 2.12, -L + .4], .03, g);
      for (let z = -.8; z > -L; z -= 1.75) tube(trim, [[s * 1.6, 2.5, z], [s * 1.05, 2.1, z], [s * 1.6, 1.95, z]], .025, g);
      for (let z = -2; z > -L + 1; z -= rnd(.9, 1.6)) { const m = box(M({color: ['#b39a6c', '#8a4a34', '#5d6b52', '#c2a87c'][Math.floor(rnd(0, 4))], roughness: .9}), s * 1.35, 2.34, z, .42, rnd(.28, .42), rnd(.45, .8), .14, g); m.rotation.y = rnd(-.2, .2); }
      bar(steel, [s * .48, 2.72, -.5], [s * .48, 2.72, -L + .4], .02, g);
      for (let z = -1.6; z > -L + 1; z -= 1.2) { bar(woodDk, [s * .48, 2.72, z], [s * .48, 2.38, z], .015, g); ringZ(g, steel, s * .48, 2.3, z, .08, .016); }
    }
  } else {
    const blue = M({color: '#24405c', roughness: .5}), brown = M({color: '#5b3426', roughness: .5});
    for (let z = -2.4, i = 0; z > -L + 1; z -= 2.6, i++) for (const s of [-1, 1]) {
      const x = s * 1.05, m = s < 0 ? blue : brown;
      box(m, x, .5, z, 1.05, .16, .9, .06, g); box(m, x, .92, z - .42, 1.05, .6, .12, .06, g); box(trim, x, .4, z, 1.08, .06, .92, .01, g);
      for (const y of [1.55, 2.3]) { box(m, x, y, z, 1.05, .1, .82, .04, g); box(trim, x, y - .07, z, 1.09, .05, .86, .01, g); for (let c = y; c < 3.05; c += .07) for (const dz of [-.36, .36]) ringZ(g, steel, s * .55, c, z + dz, .028, .008).rotation.y = (Math.round(c / .07) % 2) * 1.57; }
      for (const dz of [-.46, .46]) bar(trim, [s * .52, 0, z + dz], [s * .52, 2.35, z + dz], .022, g);
      for (const [dx, col] of [[-.24, '#1f1f24'], [.25, '#7a3a22']]) box(M({color: col, roughness: .45}), x + dx, .17, z + .05, .42, .3, .62, .05, g);
      box(cream, s * 1.4, .72, z + .85, .4, .04, .42, .01, g); bar(iron, [s * 1.6, .45, z + .85], [s * 1.3, .7, z + .85], .02, g);
      box(M({color: '#cbbd98', roughness: .9}), x + s * .1, 1.67, z, .45, .14, .5, .07, g);
    }
  }
  return g;
}

/* the suitcase from the picture */
export function suitcase(world, {open = 0, letters = false} = {}) {
  const g = grp(world), leather = M({map: tex(512, 512, (c, w, h) => { mottle(c, w, h, '#6e361c', ['#4a2412', '#8a4a28', '#5e2e18', '#9a5a32'], 1200, 2, 30, .22); c.strokeStyle = 'rgba(230,180,130,.35)'; for (let i = 0; i < 130; i++) { c.lineWidth = rnd(.4, 1.4); const x = rnd(0, w), y = rnd(0, h); c.beginPath(); c.moveTo(x, y); c.lineTo(x + rnd(-40, 40), y + rnd(-14, 14)); c.stroke(); } }), roughness: .42, metalness: .08}),
    strap = M({color: '#5a2c17', roughness: .5}), aged = M({color: '#a98545', roughness: .34, metalness: .85}), twine = M({color: '#b59c6e', roughness: .95}),
    lin = M({map: tex(128, 128, (c) => { c.fillStyle = '#b9a98a'; c.fillRect(0, 0, 128, 128); for (let x = 0; x < 128; x += 32) for (let y = 0; y < 128; y += 32) { c.fillStyle = '#8f6f54'; c.beginPath(); c.arc(x + 16, y + 16, 8, 0, 7); c.fill(); c.fillStyle = '#6f7a58'; c.fillRect(x + 14, y + 2, 4, 8); c.fillRect(x + 2, y + 14, 8, 4); } }, 6, 4), roughness: .95});
  const W = 2.2, H = 1.4, D = .7;
  const shell = (p, cz) => { // one half of the case: an open tray facing +y
    box(leather, 0, .02, cz, W, .08, H, .035, p);
    for (const s of [-1, 1]) { box(leather, s * (W / 2 - .03), D / 4, cz, .07, D / 2, H, .03, p); box(leather, 0, D / 4, cz + s * (H / 2 - .03), W, D / 2, .07, .03, p); }
    add(new T.PlaneGeometry(W - .12, H - .12), lin, 0, .067, cz, p).rotation.x = -Math.PI / 2;
    for (const s of [-1, 1]) { const a = add(new T.PlaneGeometry(H - .12, D / 2 - .05), lin, s * (W / 2 - .068), D / 4, cz, p); a.rotation.y = -s * Math.PI / 2; const b = add(new T.PlaneGeometry(W - .12, D / 2 - .05), lin, 0, D / 4, cz + s * (H / 2 - .068), p); b.rotation.y = s > 0 ? Math.PI : 0; }
    for (const a of [-1, 1]) for (const b of [-1, 1]) for (const y of [.05, D / 2 - .05]) { const c = box(aged, a * (W / 2 - .09), y, cz + b * (H / 2 - .09), .2, .11, .2, .045, p); rivets(p, [[a * (W / 2 + .012), y, cz + b * (H / 2 - .13)], [a * (W / 2 - .13), y, cz + b * (H / 2 + .012)]], .018, brass); }
  };
  const base = grp(g); shell(base, 0);
  // lid hinged on the back edge; open = 0 closed, 1 fully open
  const hinge = grp(g, 0, D / 2, -H / 2), lid = grp(hinge, 0, D / 2, H / 2); lid.rotation.z = Math.PI;
  shell(lid, 0); hinge.rotation.x = -open * 1.85;
  const front = H / 2 + .012;
  for (const x of [-.62, .62]) {
    box(strap, x, D / 4, front, .13, D / 2, .03, .012, base); box(strap, x, -.03, 0, .13, .03, H + .04, .01, base);
    for (const s of [-1, 1]) box(strap, x, D / 4, s * front, .13, D / 2, .03, .012, lid); box(strap, x, -.03, 0, .13, .03, H + .04, .01, lid);
    for (const dz of [1]) { add(new T.TorusGeometry(.085, .02, 8, 4), aged, x, D / 2 - .1, front + .03, base).rotation.z = Math.PI / 4; bar(aged, [x, D / 2 - .1, front + .03], [x, D / 2 - .01, front + .045], .012, base); }
    box(strap, x, .09, front + .02, .3, .09, .025, .03, base); rivets(base, [[x - .11, .09, front + .04], [x + .11, .09, front + .04]], .022, brass);
  }
  for (const x of [-.86, .86]) { box(aged, x, D / 2 - .09, front + .01, .2, .15, .03, .015, base); add(new T.CircleGeometry(.025, 14), black, x, D / 2 - .08, front + .028, base); box(black, x, D / 2 - .11, front + .028, .016, .04, .002, .001, base); }
  // handle on the front edge with twine repair
  tube(strap, [[-.26, D / 2 - .02, front + .02], [-.2, D / 2 - .03, front + .17], [0, D / 2 - .03, front + .2], [.2, D / 2 - .03, front + .17], [.26, D / 2 - .02, front + .02]], .055, base);
  for (const s of [-1, 1]) add(new T.TorusGeometry(.065, .018, 8, 16), aged, s * .27, D / 2 - .02, front + .03, base);
  for (let i = 0; i < 11; i++) add(new T.TorusGeometry(.062, .014, 7, 18), twine, -.11 + i * .022, D / 2 - .03, front + .198, base).rotation.y = Math.PI / 2;
  const tag = grp(base, .46, D / 2 - .14, front + .1); tag.rotation.z = .08;
  tube(twine, [[-.2, .1, .08], [-.08, .12, .06], [0, .05, 0]], .008, tag);
  const tt = tex(256, 420, (c, w, h) => { mottle(c, w, h, '#dcc596', ['#b89a66', '#efe0bb'], 220, 2, 20, .35); c.fillStyle = '#2b1d10'; c.textAlign = 'center'; c.font = '800 50px "Noto Sans"'; c.fillText('LAKSHMI', w / 2, 170); c.font = '600 34px "Noto Sans"'; c.fillText('collect at', w / 2, 260); c.font = '800 64px "Noto Sans"'; c.fillText('9:00', w / 2, 335); c.beginPath(); c.arc(w / 2, 45, 16, 0, 7); c.fillStyle = '#6b4a24'; c.fill(); });
  add(new T.PlaneGeometry(.3, .49), M({map: tt, side: T.DoubleSide, roughness: .9}), 0, -.2, .005, tag);
  // stitched pocket and two cloth straps inside the lid
  const cloth = lin.clone(); cloth.color.set('#cdb996');
  box(cloth, 0, .11, -.2, W - .35, .04, .6, .015, lid); box(twine, 0, .135, .1, W - .35, .012, .03, .004, lid);
  for (const x of [-.55, .55]) box(cloth, x, .15, .05, .12, .025, H - .25, .008, lid);
  if (open > .2) { // contents
    const fold = (col, edge, x, z) => { for (let k = 0; k < 3; k++) box(M({color: col, roughness: .9}), x, .12 + k * .055, z, .62, .05, .82, .022, base); box(M({color: edge, roughness: .6, metalness: .3}), x, .23, z + .3, .63, .012, .07, .004, base); };
    fold('#e9dfc4', '#c99a3a', -.68, -.05); fold('#2f6a3c', '#8a2540', -.02, .02);
    for (let k = 0; k < 2; k++) cyl(steel, .66, .17 + k * .17, -.18, .28, .28, .16, 36, base); tube(steel, [[.4, .4, -.18], [.46, .52, -.18], [.86, .52, -.18], [.92, .4, -.18]], .02, base);
    if (letters) { const lt = tex(128, 96, (c, w, h) => { c.fillStyle = '#e8dcb8'; c.fillRect(0, 0, w, h); c.strokeStyle = '#8a7650'; c.lineWidth = 3; c.beginPath(); c.moveTo(0, 0); c.lineTo(w / 2, h / 2); c.lineTo(w, 0); c.stroke(); c.fillStyle = '#9a3a2a'; c.fillRect(w - 24, h - 28, 16, 20); });
      const lm = M({map: lt, roughness: .9, side: T.DoubleSide});
      for (let i = 0; i < 16; i++) { const m = add(new T.PlaneGeometry(.34, .24), lm, rnd(-.1, .85), .29 + i * .006, rnd(.0, .5), base); m.rotation.set(-Math.PI / 2 + rnd(-.1, .1), rnd(-.1, .1), rnd(-.8, .8)); } }
  }
  return {g, hinge, tag};
}
