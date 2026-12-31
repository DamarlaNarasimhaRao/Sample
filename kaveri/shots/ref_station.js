// Kaveri station built to match the user's reference picture. Positions are read from its pixels.
import * as T from 'three';
import {RoundedBoxGeometry as RB} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

export const W = 1344, H = 756, F = 900, VX = 1235, VY = 388, CY = 2.3;
let seed = 7;
const rnd = (a = 0, b = 1) => a + (b - a) * ((seed = (seed * 16807) % 2147483647) / 2147483647);

/* ---------- painted textures ---------- */
function tex(w, h, draw, rx = 1, ry = 1, srgb = true) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = 16;
  if (srgb) t.colorSpace = T.SRGBColorSpace; return t;
}
function mottle(g, w, h, base, spots, n, rmin, rmax, alpha) {
  g.fillStyle = base; g.fillRect(0, 0, w, h);
  for (let i = 0; i < n; i++) {
    g.globalAlpha = rnd(alpha * .3, alpha); g.fillStyle = spots[i % spots.length];
    g.beginPath(); g.ellipse(rnd(0, w), rnd(0, h), rnd(rmin, rmax), rnd(rmin, rmax), rnd(0, 3), 0, 7); g.fill();
  }
  g.globalAlpha = 1;
}
const stoneT = tex(512, 512, (g, w, h) => mottle(g, w, h, '#7d766b', ['#5e584f', '#958d7f', '#6d6559', '#a49a89', '#4c473f'], 2600, 1, 22, .5));
const stoneR = tex(512, 512, (g, w, h) => mottle(g, w, h, '#777', ['#222', '#bbb', '#333', '#999'], 500, 6, 50, .7), 1, 1, false);
const plasterT = tex(512, 512, (g, w, h) => {
  mottle(g, w, h, '#cdbd98', ['#a8946f', '#e0d3b2', '#8d7a5c'], 900, 2, 40, .22);
  for (let i = 0; i < 40; i++) { const x = rnd(0, w), y = rnd(0, h * .4), k = g.createLinearGradient(0, y, 0, y + rnd(60, 260)); k.addColorStop(0, 'rgba(70,55,38,.3)'); k.addColorStop(1, 'rgba(70,55,38,0)'); g.fillStyle = k; g.fillRect(x, y, rnd(3, 16), 270); }
});
const woodT = tex(512, 256, (g, w, h) => {
  g.fillStyle = '#6e4428'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 260; i++) { g.strokeStyle = ['#3f2414', '#8d5c36', '#55321c', '#a06c42'][i % 4]; g.globalAlpha = rnd(.15, .6); g.lineWidth = rnd(.5, 3); const y = rnd(0, h); g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(w * .3, y + rnd(-8, 8), w * .6, y + rnd(-8, 8), w, y + rnd(-4, 4)); g.stroke(); }
});
const rustT = tex(256, 512, (g, w, h) => mottle(g, w, h, '#4a2e28', ['#2b1a17', '#7a4230', '#5d362a', '#8e5638', '#33211e'], 1500, 1, 14, .55));
const metalT = tex(256, 256, (g, w, h) => {
  g.fillStyle = '#8b8a86'; g.fillRect(0, 0, w, h);
  for (let x = 0; x < w; x += 16) { const k = g.createLinearGradient(x, 0, x + 16, 0); k.addColorStop(0, '#5d5d5c'); k.addColorStop(.5, '#b3b0a8'); k.addColorStop(1, '#5d5d5c'); g.fillStyle = k; g.fillRect(x, 0, 16, h); }
  for (let i = 0; i < 260; i++) { g.globalAlpha = rnd(.1, .55); g.fillStyle = '#8a4a26'; g.fillRect(rnd(0, w), rnd(0, h), rnd(1, 7), rnd(4, 50)); }
});

const M = (o) => new T.MeshStandardMaterial({roughness: .75, ...o});
const stone = M({map: stoneT, roughness: .85, roughnessMap: stoneR, metalness: .08, bumpMap: stoneT, bumpScale: 1.2});
const stoneDk = M({map: stoneT, color: '#77726a', bumpMap: stoneT, bumpScale: 2});
const plaster = M({map: plasterT, bumpMap: plasterT, bumpScale: .6});
const plinth = M({map: plasterT, color: '#a4503e'});
const wood = M({map: woodT, color: '#c4b8ae', roughness: .55});
const woodDk = M({map: woodT, color: '#8d7262', roughness: .65});
const iron = M({map: rustT, color: '#8c928f', roughness: .55, metalness: .45});
const black = M({color: '#1b1a1c', roughness: .5, metalness: .6});
const brass = M({color: '#c2933f', roughness: .28, metalness: .9});
const copper = M({color: '#b5603a', roughness: .25, metalness: .9});
const tin = M({map: metalT, color: '#e8d6c4', roughness: .45, metalness: .55, side: T.DoubleSide});
const clay = M({color: '#6e3422', roughness: .85});
const glow = (c, k = 1) => { const m = new T.MeshBasicMaterial({color: new T.Color(c).multiplyScalar(k)}); m.userData.noShadow = true; return m; };

let world;
function add(geo, mat, x = 0, y = 0, z = 0, p = world) {
  const m = new T.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = !mat.userData.noShadow; m.receiveShadow = true; p.add(m); return m;
}
const box = (mat, x, y, z, w, h, d, r = .02, p) => add(new RB(w, h, d, 2, Math.min(r, w / 2.1, h / 2.1, d / 2.1)), mat, x, y, z, p);
const cyl = (mat, x, y, z, rt, rb, h, n = 20, p) => add(new T.CylinderGeometry(rt, rb, h, n), mat, x, y, z, p);
function bar(mat, a, b, r = .05, p) {
  const A = new T.Vector3(...a), B = new T.Vector3(...b), d = B.clone().sub(A);
  const m = cyl(mat, (A.x + B.x) / 2, (A.y + B.y) / 2, (A.z + B.z) / 2, r, r, d.length(), 10, p);
  m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize()); return m;
}
const tube = (mat, pts, r, p) => add(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(v => new T.Vector3(...v))), 40, r, 8), mat, 0, 0, 0, p);
const lathe = (mat, prof, x, y, z, p, n = 28) => add(new T.LatheGeometry(prof.map(v => new T.Vector2(...v)), n), mat, x, y, z, p);
function inst(geo, mat, list, p = world) {
  const m = new T.InstancedMesh(geo, mat, list.length), o = new T.Object3D(), c = new T.Color();
  list.forEach((v, i) => { o.position.set(...v.p); o.rotation.set(...(v.r || [0, 0, 0])); o.scale.set(...(v.s || [1, 1, 1])); o.updateMatrix(); m.setMatrixAt(i, o.matrix); m.setColorAt(i, c.set(v.c || '#ffffff')); });
  m.castShadow = m.receiveShadow = true; p.add(m); return m;
}

/* ---------- ground, platform, track ---------- */
const EDGE = -4.22, RAILY = -.75, RL = -3.73, RR = -1.57;
function platform() {
  box(stoneDk, -14, -.62, -50, 19.4, 1.1, 130);
  const tiles = [];
  let z = 8;
  while (z > -75) { // paving slabs in uneven rows
    const d = rnd(.8, 1.15); let x = EDGE - .55;
    while (x > -22) { const w = rnd(.9, 1.7); tiles.push({p: [x - w / 2, -.05 + rnd(-.008, .008), z - d / 2], s: [w - .035, 1, d - .035], c: new T.Color().setHSL(.09, rnd(.02, .08), rnd(.38, .72))}); x -= w; }
    z -= d;
  }
  inst(new RB(1, .1, 1, 2, .018), stone, tiles);
  const cope = [], face = [];
  for (let k = 8; k > -75; k -= 1.45) cope.push({p: [EDGE - .24, -.06, k - .72], s: [.6, .17, 1.41], c: new T.Color().setHSL(.1, .06, rnd(.8, 1))});
  inst(new RB(1, 1, 1, 3, .12), stone, cope);
  for (let r = 0; r < 4; r++) for (let k = 8 - (r % 2) * .5; k > -75; k -= 1) face.push({p: [EDGE - .09, -.28 - r * .23, k], s: [.14, .215, .97], c: new T.Color().setHSL(.08, .08, rnd(.55, .85))});
  inst(new RB(1, 1, 1, 2, .05), stoneDk, face);
}
function track() {
  add(new T.PlaneGeometry(60, 200), M({map: tex(512, 512, (g, w, h) => mottle(g, w, h, '#3a342d', ['#211d19', '#57503f', '#2c3320', '#4a4238'], 3000, 1, 9, .7), 20, 70), roughness: 1}), 24, RAILY - .42, -70).rotation.x = -Math.PI / 2;
  const gravel = [];
  for (let i = 0; i < 34000; i++) {
    const z = 6 - Math.pow(rnd(), 1.7) * 80, x = rnd(-4.2, 0.35), edge = Math.max(0, x + .35) * .22;
    const s = rnd(.04, .08);
    gravel.push({p: [x, RAILY - (x > RL && x < RR ? .185 : .22) - edge + rnd(-.025, .025), z], r: [rnd(0, 6), rnd(0, 6), rnd(0, 6)], s: [s, s * .7, s], c: new T.Color().setHSL(rnd(.04, .1), rnd(.06, .18), rnd(.04, .22))});
  }
  inst(new T.DodecahedronGeometry(1, 0), M({roughness: .8}), gravel);
  const sl = [], plates = [], spikes = [];
  for (let z = 6; z > -95; z -= .62) {
    sl.push({p: [(RL + RR) / 2, RAILY - .17, z], s: [3.0, .13, .23], r: [0, rnd(-.012, .012), 0], c: new T.Color().setHSL(.07, .15, rnd(.6, .95))});
    for (const x of [RL, RR]) { plates.push({p: [x, RAILY - .115, z], s: [.34, .03, .2]}); for (const e of [-.11, .11]) spikes.push({p: [x + e, RAILY - .085, z], s: [.045, .05, .045]}); }
  }
  inst(new RB(1, 1, 1, 2, .06), M({map: woodT, color: '#a89a8c', roughness: .8}), sl);
  inst(new T.BoxGeometry(1, 1, 1), iron, plates); inst(new T.BoxGeometry(1, 1, 1), black, spikes);
  const steel = M({color: '#c3c7cc', roughness: .2, metalness: .95});
  for (const x of [RL, RR]) { box(steel, x, RAILY - .014, -60, .085, .035, 135, .012); box(iron, x, RAILY - .06, -60, .036, .075, 135, .005); box(iron, x, RAILY - .105, -60, .13, .022, 135, .004); }
}
function grass() {
  const blade = [], blades = new T.ConeGeometry(.012, 1, 3); blades.translate(0, .5, 0);
  const tuft = (x, y, z, n, h) => { for (let i = 0; i < n; i++) blade.push({p: [x + rnd(-.14, .14), y, z + rnd(-.14, .14)], r: [rnd(-.6, .6), rnd(0, 6), rnd(-.6, .6)], s: [1, rnd(h * .4, h), 1], c: new T.Color().setHSL(rnd(.2, .31), rnd(.35, .6), rnd(.12, .3))}); };
  for (let i = 0; i < 700; i++) { const z = 5 - rnd(0, 60); tuft(rnd(.35, 6), RAILY - .42, z, 16, rnd(.12, .42)); }
  for (let i = 0; i < 90; i++) tuft(EDGE + rnd(.05, .25), RAILY - .3, 4 - rnd(0, 45), 10, .22);
  inst(blades, M({roughness: .9}), blade);
}

/* ---------- canopy ---------- */
const EX = -8.5, EY = 4.5, RX = -11.5, RY = 6.35, BX = -15.2, BY = 4.45, Z0 = -3, Z1 = -31;
const PILLARS = [-7.2, -10.9, -14.4, -17.9, -21.4, -25.0, -28.6], PX = -8.95;
function pillar(x, z) {
  lathe(stoneDk, [[0, 0], [.34, 0], [.34, .1], [.27, .14], [0, .14]], x, 0, z);
  lathe(iron, [[.24, .12], [.25, .2], [.2, .26], [.17, .5], [.2, .56], [.13, .62], [.115, 1.0], [.15, 1.05], [.11, 1.1], [.092, 3.0], [.13, 3.06], [.1, 3.12], [.1, 3.55], [.17, 3.66], [.2, 3.74], [.12, 3.78], [.11, 4.4]], x, 0, z);
  for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { // curved cast iron brackets
    const P = (a, y) => [x + dx * a, y, z + dz * a];
    tube(iron, [P(.1, 3.05), P(.22, 3.65), P(.55, 4.02), P(1.05, 4.2)], .04);
    bar(iron, P(.1, 4.23), P(1.15, 4.23), .045);
    add(new T.TorusGeometry(.16, .025, 8, 24), iron, ...P(.33, 3.98)).rotation.y = dz ? Math.PI / 2 : 0;
    tube(iron, [P(.5, 4.2), P(.66, 3.98), P(.56, 3.9), P(.52, 3.99)], .02);
  }
}
function roofTiles(x0, y0, x1, y1) { // rows of half round clay tiles from (x0,y0) low to (x1,y1) high
  const len = Math.hypot(x1 - x0, y1 - y0), ang = Math.atan2(y1 - y0, x1 - x0), rows = Math.ceil(len / .34), list = [];
  const g = new T.CylinderGeometry(.085, .1, .42, 10, 1, false, 0, Math.PI);
  g.rotateZ(Math.PI / 2); g.rotateX(-Math.PI / 2);
  for (let r = 0; r < rows; r++) {
    const t = (r + .5) / rows, x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t;
    for (let z = Z0; z > Z1; z -= .2) list.push({p: [x, y + .05 + rnd(-.006, .006), z], r: [0, x1 > x0 ? 0 : Math.PI, (x1 > x0 ? ang : Math.PI - ang) - .07 * (x1 > x0 ? 1 : 1)], c: new T.Color().setHSL(rnd(.012, .045), rnd(.3, .46), rnd(.04, .11))});
  }
  inst(g, M({roughness: .7, side: T.DoubleSide}), list);
  const s = add(new T.BoxGeometry(len, .06, Z0 - Z1), woodDk, (x0 + x1) / 2, (y0 + y1) / 2 - .02, (Z0 + Z1) / 2);
  s.rotation.z = ang;
}
function canopy() {
  roofTiles(EX, EY, RX, RY); roofTiles(BX, BY, RX, RY);
  for (let z = Z0; z > Z1; z -= .2) add(new T.SphereGeometry(.1, 10, 8), clay, RX, RY + .07, z).scale.set(1, .9, 1.25);
  for (let z = Z0 - .2; z > Z1; z -= .85) { bar(woodDk, [EX - .05, EY - .12, z], [RX, RY - .14, z], .06); bar(woodDk, [RX, RY - .14, z], [BX + .05, BY - .12, z], .06); }
  for (const [x, y] of [[EX - .15, EY - .2], [RX, RY - .22], [BX + .15, BY - .2], [-10, 5.25], [-13, 5.25]]) box(woodDk, x, y, (Z0 + Z1) / 2, .14, .16, Z0 - Z1);
  const gut = add(new T.CylinderGeometry(.1, .1, Z0 - Z1, 16, 1, true, -Math.PI / 2, Math.PI), M({color: '#3a2a26', metalness: .6, roughness: .4, side: T.DoubleSide}), EX + .06, EY - .03, (Z0 + Z1) / 2);
  gut.rotation.x = Math.PI / 2;
  for (const z of PILLARS) {
    pillar(PX, z); pillar(-14.7, z);
    box(woodDk, -11.8, 4.36, z, 6, .18, .16); bar(woodDk, [RX, 4.4, z], [RX, RY - .2, z], .07);
    bar(woodDk, [RX, 4.5, z], [-9.6, 5.3, z], .05); bar(woodDk, [RX, 4.5, z], [-13.4, 5.3, z], .05);
  }
}
function lamp(x, y, z, top, power, shadow) {
  bar(black, [x, y + .15, z], [x, top, z], .018);
  lathe(M({color: '#242a28', metalness: .6, roughness: .4, side: T.DoubleSide}), [[.04, .22], [.1, .2], [.3, .06], [.36, 0]], x, y, z);
  add(new T.SphereGeometry(.11, 20, 14), glow('#ffd489', 1.8), x, y + .02, z);
  if (!power) return;
  const l = new T.PointLight('#ffb45e', power * .55, 16, 1.7); l.position.set(x, y - .12, z); world.add(l);
  if (shadow) { l.castShadow = true; l.shadow.mapSize.set(1024, 1024); l.shadow.bias = -.004; l.shadow.radius = 4; }
}

/* ---------- things ---------- */
function bench(x, z, ry) {
  const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = ry; world.add(g);
  for (let i = 0; i < 4; i++) box(wood, 0, .5, -.21 + i * .14, 2.1, .05, .12, .018, g);
  for (let i = 0; i < 4; i++) box(wood, 0, .68 + i * .14, -.3 - i * .035, 2.1, .11, .045, .018, g).rotation.x = -.2;
  for (const e of [-1.02, 0, 1.02]) {
    tube(black, [[e, 0, .3], [e, .12, .22], [e, .34, .24], [e, .49, .28]], .033, g);
    tube(black, [[e, 0, -.42], [e, .22, -.27], [e, .5, -.26], [e, .8, -.34], [e, 1.16, -.45]], .033, g);
    bar(black, [e, .46, -.27], [e, .46, .28], .025, g);
    if (e) tube(black, [[e, .5, .26], [e, .72, .3], [e, .77, .16], [e, .72, -.05], [e, .76, -.31]], .032, g);
  }
}
function stool(x, z) {
  box(wood, x, .62, z, .46, .07, .46, .02);
  for (const a of [-1, 1]) for (const b of [-1, 1]) bar(woodDk, [x + a * .2, 0, z + b * .2], [x + a * .15, .6, z + b * .15], .028);
  for (const a of [-1, 1]) { bar(woodDk, [x - .18, .22, z + a * .18], [x + .18, .22, z + a * .18], .018); bar(woodDk, [x + a * .18, .26, z - .18], [x + a * .18, .26, z + .18], .018); }
}
function kettle(mat, x, y, z, s) {
  const g = new T.Group(); g.position.set(x, y, z); g.scale.setScalar(s); world.add(g);
  lathe(mat, [[0, 0], [.19, 0], [.25, .09], [.23, .2], [.13, .29], [.06, .31], [.05, .35], [0, .37]], 0, 0, 0, g);
  tube(mat, [[.2, .12, 0], [.33, .19, 0], [.38, .32, 0]], .028, g); tube(black, [[-.14, .27, 0], [-.1, .48, 0], [.1, .48, 0], [.14, .27, 0]], .018, g);
}
const sprite = (() => { let t; return (color, o, s, x, y, z, addv = true) => {
  t ||= tex(128, 128, (g) => { const k = g.createRadialGradient(64, 64, 0, 64, 64, 64); k.addColorStop(0, 'rgba(255,255,255,1)'); k.addColorStop(.35, 'rgba(255,255,255,.35)'); k.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = k; g.fillRect(0, 0, 128, 128); });
  const m = new T.Sprite(new T.SpriteMaterial({map: t, color, opacity: o, transparent: true, depthWrite: false, blending: addv ? T.AdditiveBlending : T.NormalBlending})); m.scale.set(s, s, 1); m.position.set(x, y, z); world.add(m); return m; }; })();
function teaStall() {
  const x = -11.5, z = -11.1, paint = M({map: plasterT, color: '#4f7f80', roughness: .6});
  box(paint, x, .55, z, 1.1, 1.1, 2.5, .03);
  for (let k = -1.2; k <= 1.21; k += .4) box(woodDk, x + .57, .55, z + k, .04, 1.04, .05, .008);
  for (const y of [.06, 1.04]) box(woodDk, x + .57, y, z, .06, .09, 2.55);
  box(wood, x + .1, 1.16, z, 1.42, .1, 2.8);
  for (const a of [-.55, .55]) for (const b of [-1.3, 1.3]) bar(woodDk, [x + a, 1.15, z + b], [x + a, 2.95, z + b], .045);
  const roof = add(new T.PlaneGeometry(2.1, 3.3, 1, 1), tin, x + .2, 3.05, z); roof.rotation.set(-Math.PI / 2, .2, 0, 'ZXY'); roof.rotation.set(0, 0, 0); roof.geometry.rotateX(-Math.PI / 2); roof.rotation.z = -.22;
  for (let k = -1.6; k <= 1.61; k += .16) bar(Math.abs(Math.round(k * 7)) % 3 ? tin : iron, [x - .82, 3.29, z + k], [x + 1.22, 2.84, z + k], .035);
  box(woodDk, x + 1.18, 2.8, z, .06, .14, 3.3);
  lathe(brass, [[0, 0], [.22, 0], [.2, .08], [.12, .12], [.26, .2], [.3, .5], [.27, .74], [.12, .82], [.1, .92], [.16, .95], [.04, 1.04], [0, 1.08]], x + .1, 1.21, z + .05);
  for (const a of [-.29, .29]) add(new T.TorusGeometry(.08, .02, 8, 18), brass, x + .1, 1.75, z + .05 + a).rotation.y = Math.PI / 2;
  kettle(copper, x + .35, 1.21, z + .85, 1.15); kettle(copper, x + .3, 1.21, z - .5, .95);
  for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) for (let h = 0; h < 4 - (r % 2); h++) lathe(clay, [[0, 0], [.055, 0], [.08, .14], [.09, .15], [.07, .15]], x + .15 + c * .13, 1.21 + h * .125, z - .85 - r * .19, world, 12);
  for (const [k, col] of [[-1.1, '#c23f2a'], [-.82, '#e0a32e'], [.45, '#d66a24'], [.72, '#2c6fa8'], [1.05, '#c9a12c']]) {
    bar(black, [x + 1.05, 2.82, z + k], [x + 1.05, 1.98, z + k], .006);
    for (let i = 0; i < 4; i++) box(M({color: col, roughness: .3, metalness: .45}), x + 1.05 + rnd(-.03, .03), 2.62 - i * .19, z + k, .05, .17, .17, .025).rotation.x = rnd(-.25, .25);
  }
  lamp(x + .45, 2.35, z + .2, 3.0, 5);
  for (let i = 0; i < 9; i++) sprite('#cfd6e4', .42 - i * .03, .28 + i * .08, x + .25 + .06 * Math.sin(i * 1.7), 2.35 + i * .13, z + .05, false);
  stool(-9.9, -10.3); stool(-9.55, -11.75);
  lathe(M({map: metalT, metalness: .7, roughness: .4}), [[0, 0], [.2, 0], [.26, .4], [.28, .41], [.24, .41]], -10.6, 0, -9.3);
}
function words(text, w, h, bg, fg, size) {
  return tex(w, h, (g) => { mottle(g, w, h, bg, ['#8a6d14', '#fff2a8'], 160, 2, 16, .25); g.strokeStyle = fg; g.lineWidth = 8; g.strokeRect(12, 12, w - 24, h - 24); g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `800 ${size}px "Noto Sans", sans-serif`; g.fillText(text, w / 2, h / 2 + 4); });
}
function board() {
  const x = -9.15, z = -15;
  box(black, x, 2.0, z, .11, 4.0, .11); box(black, x + 1.25, 1.7, z, .08, 3.4, .08); // posts
  add(new T.SphereGeometry(.09, 12, 10), black, x, 4.02, z);
  box(black, x + .62, 3.0, z, 1.42, .86, .09);
  const m = M({map: words('KAVERI', 512, 288, '#e3bd2e', '#171309', 122), roughness: .5, emissive: '#120d01'});
  add(new T.PlaneGeometry(1.32, .76), m, x + .62, 3.0, z + .052);
}
function clock() {
  const g = new T.Group(); g.position.set(-9.0, 3.45, -12.6); g.rotation.y = .28; world.add(g);
  const face = tex(512, 512, (c) => { c.fillStyle = '#efe6cd'; c.fillRect(0, 0, 512, 512); c.translate(256, 256); c.fillStyle = '#1d1a16'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '700 44px serif';
    ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'].forEach((n, i) => c.fillText(n, 185 * Math.sin(i * Math.PI / 6), -185 * Math.cos(i * Math.PI / 6)));
    for (let i = 0; i < 60; i++) { c.save(); c.rotate(i * Math.PI / 30); c.fillRect(-1.5, -236, 3, i % 5 ? 9 : 18); c.restore(); } });
  add(new T.CylinderGeometry(.53, .53, .24, 48), black, 0, 0, 0, g).rotation.x = Math.PI / 2;
  add(new T.CircleGeometry(.46, 48), M({map: face, emissive: '#ffffff', emissiveMap: face, emissiveIntensity: .06}), 0, 0, .125, g);
  add(new T.TorusGeometry(.49, .045, 12, 60), brass, 0, 0, .13, g);
  box(black, -.11, 0, .15, .25, .045, .012, .005, g); box(black, 0, .16, .16, .028, .36, .012, .005, g); // nine o'clock
  add(new T.SphereGeometry(.03, 10, 8), brass, 0, 0, .17, g);
  add(new T.TorusGeometry(.09, .018, 8, 20), black, 0, .62, 0, g);
  for (const e of [-.3, .3]) bar(black, [e, .43, 0], [e * .5, 1.15, 0], .014, g);
}
function barred(x, y, z, w, h, lit) { // window on a wall that faces +x
  box(woodDk, x + .02, y, z, .08, h + .18, w + .18);
  add(new T.PlaneGeometry(w, h), lit ? glow('#b87528', .7) : M({color: '#10151f', roughness: .15, metalness: .4}), x + .07, y, z).rotation.y = Math.PI / 2;
  for (let k = -w / 2 + .1; k < w / 2; k += .17) bar(black, [x + .11, y - h / 2, z + k], [x + .11, y + h / 2, z + k], .018);
  for (const e of [-h / 6, h / 6]) bar(black, [x + .12, y + e, z - w / 2], [x + .12, y + e, z + w / 2], .016);
  box(stone, x + .14, y - h / 2 - .12, z, .3, .09, w + .35);
}
function office() {
  const x = -12.9;
  box(plaster, x - 2.75, 2.0, -19.8, 3.3, 4.0, 10.4, .02);
  box(plaster, x - .06, 2.0, -21.01, .12, 4.0, 7.98, .01); box(plaster, x - .06, 2.0, -15.19, .12, 4.0, 1.18, .01);
  box(plaster, x - .06, .64, -16.4, .12, 1.28, 1.26, .01); box(plaster, x - .06, 3.36, -16.4, .12, 1.28, 1.26, .01);
  for (const z of [-14.66, -24.94]) box(plaster, x - .6, 2.0, z, 1.1, 4.0, .12, .01);
  add(new T.PlaneGeometry(2.6, 2.4), M({map: plasterT, color: '#9a7a50'}), x - 1.09, 2.0, -16.4).rotation.y = Math.PI / 2;
  for (const dz of [-.66, .66]) box(woodDk, x + .02, 2.0, -16.4 + dz, .12, 1.56, .1); for (const dy of [-.75, .75]) box(woodDk, x + .02, 2.0 + dy, -16.4, .12, .1, 1.42);
  for (const dz of [-.47, -.235, .235, .47]) bar(black, [x + .06, 1.3, -16.4 + dz], [x + .06, 2.7, -16.4 + dz], .014);
  box(stone, x + .2, 1.24, -16.4, .42, .09, 1.6);
  { const l = new T.PointLight('#ffc27a', 5, 4, 1.4); l.position.set(x - .25, 2.55, -16.0); world.add(l); }
  box(plinth, x - 2.2, .45, -19.8, 4.46, .9, 10.46, .02);
  box(woodDk, x - 2.2, 3.98, -19.8, 4.5, .12, 10.5);
  gable([x - 2.2, 4.55, -14.3], [x - 2.2, 4.55, -25.3], 5.4);
  for (const z of [-14.62, -25]) { const e = z > -20 ? 1 : -1; for (const dx of [-.1, -4.3]) box(woodDk, x + dx, 2, z + e * .02, .22, 4, .22); }
  barred(x, 2.05, -19.5, .9, 1.45, true);
  box(woodDk, x + .06, 1.3, -22.6, .08, 2.6, 1.2);
  box(M({color: '#2f5146', roughness: .6}), x + .1, 1.27, -22.6, .05, 2.45, 1.0);
  for (const [z, y, w, h, c] of [[-14.95, 2.25, .5, .8, '#d9d2bd'], [-18.05, 2.55, .45, .6, '#cbc2a6'], [-21.2, 2.2, .7, .95, '#cfc6ac'], [-16.4, 3.0, 1.2, .3, '#1f3550'], [-19.5, 3.0, .9, .26, '#1f3550']]) {
    box(M({color: c}), x + .03, y, z, .02, h, w);
    for (let i = 1; i < 5; i++) box(M({color: c === '#1f3550' ? '#e8e0c8' : '#57503f'}), x + .046, y + h / 2 - i * h / 5, z, .006, .025, w * rnd(.5, .85), .002);
  }
  for (const [wx, lit] of [[-13.9, true], [-16.2, false]]) {
    box(woodDk, wx, 2.1, -14.56, 1.1, 1.3, .08);
    add(new T.PlaneGeometry(.92, 1.12), lit ? glow('#b87528', .75) : M({color: '#10151f', roughness: .2, metalness: .4}), wx, 2.1, -14.51);
    for (let k = -.34; k <= .35; k += .17) bar(black, [wx + k, 1.54, -14.47], [wx + k, 2.66, -14.47], .018);
    box(stone, wx, 1.4, -14.45, 1.3, .09, .25);
  }
  box(M({color: '#d6cdb2'}), -15.05, 2.3, -14.57, .55, .75, .02); box(M({color: '#1f3550'}), -13.9, 3.05, -14.57, 1.0, .26, .02);
  for (const e of [-.2, .2]) add(new T.SphereGeometry(.07, 12, 8, 0, 7, 0, 1.6), brass, x + .28, 1.22, -16.4 + e);
  const l = new T.PointLight('#ffbd6c', 1.4, 6, 1.8); l.position.set(x + .9, 1.9, -17.8); world.add(l);
  // a small house with a lit window behind the stall
  box(plaster, -19.6, 1.5, -12.4, 3.4, 3.0, 4.0); gable([-19.6, 3.55, -10.1], [-19.6, 3.55, -14.7], 4.4); barred(-17.9, 1.7, -12.2, .8, 1.0, true);
}
function fence(x, z0, z1) {
  const list = [];
  for (let z = z0; z > z1; z -= .3) list.push({p: [x + rnd(-.02, .02), .68 + rnd(-.03, .03), z], s: [.07, 1.36, .17], c: new T.Color().setHSL(.08, .2, rnd(.6, .95))});
  inst(new RB(1, 1, 1, 2, .1), wood, list);
  for (const y of [.4, 1.05]) box(woodDk, x - .07, y, (z0 + z1) / 2, .07, .12, z0 - z1);
}
function waterTank() {
  const x = -19.3, z = -44, m = M({map: metalT, color: '#8d96a0', roughness: .5, metalness: .55});
  cyl(m, x, 15.4, z, 2.5, 2.5, 3.4, 48);
  for (const y of [13.75, 14.9, 16.0, 17.05]) add(new T.TorusGeometry(2.52, .07, 8, 64), iron, x, y, z).rotation.x = Math.PI / 2;
  cyl(iron, x, 17.45, z, .2, 2.62, .7, 48); box(iron, x, 13.55, z, 5.4, .25, 5.4);
  for (const a of [-1.9, 1.9]) for (const b of [-1.9, 1.9]) bar(iron, [x + a * 1.2, 0, z + b * 1.2], [x + a, 13.5, z + b], .14);
  for (let y = 0; y < 13; y += 3.3) for (const s of [-1.9, 1.9]) { const k = 1.2 - y / 70; bar(iron, [x - 1.9 * k, y, z + s * k], [x + 1.9 * k, y + 3.3, z + s * k], .06); bar(iron, [x + 1.9 * k, y, z + s * k], [x - 1.9 * k, y + 3.3, z + s * k], .06); bar(iron, [x + s * k, y, z - 1.9 * k], [x + s * k, y + 3.3, z + 1.9 * k], .06); bar(iron, [x - 2.3, y + 3.3, z + s], [x + 2.3, y + 3.3, z + s], .07); }
}
function truss(a, b, h, p) { // lattice side girder between two points
  const A = new T.Vector3(...a), B = new T.Vector3(...b), n = Math.max(3, Math.round(A.distanceTo(B) / 1.1));
  const at = (t, up) => A.clone().lerp(B, t).add(new T.Vector3(0, up, 0)).toArray();
  bar(iron, at(0, 0), at(1, 0), .1); bar(iron, at(0, h), at(1, h), .08);
  for (let i = 0; i <= n; i++) bar(iron, at(i / n, 0), at(i / n, h), .05);
  for (let i = 0; i < n; i++) { bar(iron, at(i / n, 0), at((i + 1) / n, h), .032); bar(iron, at((i + 1) / n, 0), at(i / n, h), .032); }
}
function gable(a, b, w, ends = true) {
  const A = new T.Vector3(...a), B = new T.Vector3(...b);
  const n = new T.Vector3().crossVectors(B.clone().sub(A), new T.Vector3(0, 1, 0)).normalize(), drop = w * .22;
  const sheet = M({color: '#4a2018', roughness: .7, side: T.DoubleSide});
  const quad = (p, mat) => { const g = new T.BufferGeometry(), v = [p[0], p[1], p[2], p[0], p[2], p[3] || p[0]].flatMap(q => q.toArray()); g.setAttribute('position', new T.Float32BufferAttribute(v, 3)); g.computeVertexNormals(); add(g, mat); };
  const eave = (P, s) => P.clone().addScaledVector(n, s * w / 2).add(new T.Vector3(0, -drop, 0));
  const len = A.distanceTo(B), k = Math.max(2, Math.round(len / .26));
  for (const s of [-1, 1]) {
    quad([A, B, eave(B, s), eave(A, s)], sheet);
    for (let i = 0; i <= k; i++) { const P = A.clone().lerp(B, i / k); bar(clay, [P.x, P.y + .07, P.z], eave(P, s).add(new T.Vector3(0, .07, 0)).toArray(), .06); }
    for (let t = .25; t <= 1; t += .25) bar(woodDk, A.clone().lerp(eave(A, s), t).add(new T.Vector3(0, .13, 0)).toArray(), B.clone().lerp(eave(B, s), t).add(new T.Vector3(0, .13, 0)).toArray(), .02);
    bar(iron, eave(A, s).toArray(), eave(B, s).toArray(), .07);
  }
  bar(clay, [A.x, A.y + .13, A.z], [B.x, B.y + .13, B.z], .12);
  if (ends) for (const P of [A, B]) quad([P, eave(P, -1), eave(P, 1)], woodDk);
}
function footbridge() {
  const z = -42, y = 7.0, L = -12.2, R = 3.1;
  const pts = [[L, y], [L + 3.4, y + 1.35], [R - 3.4, y + 1.35], [R, y]];
  for (let i = 0; i < 3; i++) {
    const [x0, y0] = pts[i], [x1, y1] = pts[i + 1], len = Math.hypot(x1 - x0, y1 - y0);
    box(iron, (x0 + x1) / 2, (y0 + y1) / 2 - .1, z, len, .25, 2.4).rotation.z = Math.atan2(y1 - y0, x1 - x0);
    for (const s of [-1.15, 1.15]) truss([x0, y0, z + s], [x1, y1, z + s], 1.55);
    for (let k = 0; k <= 2; k++) { const px = x0 + (x1 - x0) * k / 2, py = y0 + (y1 - y0) * k / 2; for (const s of [-1.15, 1.15]) bar(iron, [px, py + 1.5, z + s], [px, py + 3.2, z + s], .07); }
    gable([x0 - (i === 0 ? 1.5 : 0), y0 + 3.6, z], [x1 + (i === 2 ? 1.5 : 0), y1 + 3.6, z], 3.3, i !== 1);
  }
  for (const x of [L + 4, R - 4]) { add(new T.SphereGeometry(.18, 14, 10), glow('#ffd489', 2.2), x, y + 3.95, z + 1.25); sprite('#ffb45e', .55, 1.8, x, y + 3.9, z + 1.35); const l = new T.PointLight('#ffb45e', 12, 9, 1.6); l.position.set(x, y + 3.6, z + .6); world.add(l); }
  for (const [x, far] of [[L, -1], [R, 1]]) {
    const top = [x + far * 1.3, y, z], foot = [x + far * 1.5, 0 + (far > 0 ? RAILY - .4 : 0), z + 8];
    box(iron, x + far * .65, y - .1, z, 1.6, .25, 2.4);
    for (const s of [-.85, .85]) truss([foot[0] + s, foot[1], foot[2]], [top[0] + s, top[1], top[2]], 1.15);
    for (let i = 1; i < 26; i++) { const t = i / 26; box(stone, foot[0] + (top[0] - foot[0]) * t, foot[1] + (top[1] - foot[1]) * t, foot[2] + (top[2] - foot[2]) * t, 1.7, .1, .36); }
    const rs = (t) => [foot[0] + (top[0] - foot[0]) * t, foot[1] + (top[1] - foot[1]) * t + 3.3, foot[2] + (top[2] - foot[2]) * t];
    gable(rs(1), rs(.3), 2.3);
    for (const t of [0, .4, .75]) for (const s of [-.85, .85]) { const px = foot[0] + (top[0] - foot[0]) * t + s, py = foot[1] + (top[1] - foot[1]) * t, pz = foot[2] + (top[2] - foot[2]) * t; if (t > .1) bar(iron, [px, far > 0 ? RAILY - .4 : 0, pz], [px, py, pz], .09); bar(iron, [px, py, pz], [px, py + 3.0, pz], .05); }
    for (const s of [-1.1, 1.1]) bar(iron, [x, far > 0 ? RAILY - .4 : 0, z + s], [x, y, z + s], .16);
  }
  for (const x of [-7, -2]) { add(new T.SphereGeometry(.16, 14, 10), glow('#ffd489', 2.4), x, y + 2.7, z + 1.2); sprite('#ffb45e', .5, 1.6, x, y + 2.7, z + 1.3); }
}
function signal(x, z, h, color) {
  const y0 = x < EDGE ? 0 : RAILY - .42;
  for (let i = 0; i < 8; i++) cyl(M({color: i % 2 ? '#d8d5cc' : '#1b1a1c'}), x, y0 + (i + .5) * (h - y0) / 8, z, .11, .11, (h - y0) / 8, 14);
  box(black, x, h + .35, z, .42, .9, .34, .1);
  const on = color === 'red' ? '#ff2a1a' : '#2aff7a';
  for (const [dy, lit] of [[.56, color === 'red'], [.16, color !== 'red']]) {
    add(new T.CircleGeometry(.13, 20), lit ? glow(on, 3) : M({color: '#1c2420'}), x, h + dy, z + .175);
    add(new T.CylinderGeometry(.17, .17, .18, 20, 1, true, -Math.PI / 2, Math.PI), black, x, h + dy, z + .24).rotation.x = Math.PI / 2;
    if (lit) sprite(on, .8, 1.3, x, h + dy, z + .3);
  }
  const piv = new T.Group(); piv.position.set(x, h + 1.0, z); piv.name = 'arm' + x; world.add(piv); piv.rotation.z = -.55; box(M({color: '#b3271c'}), -.72, 0, .04, 1.3, .25, .06, .02, piv); box(M({color: '#e8e2d0'}), -1.07, 0, .075, .2, .26, .01, .002, piv);
  bar(black, [x, h + .8, z], [x, h + 1.3, z], .05);
}
function trees() {
  const leaf = new T.PlaneGeometry(1, .6), list = [];
  const crown = (x, y, z, r, n) => { for (let i = 0; i < n; i++) { const a = rnd(0, 6.28), b = Math.acos(rnd(-1, 1)), k = Math.cbrt(rnd()) * r; const s = rnd(.16, .34); list.push({p: [x + k * Math.sin(b) * Math.cos(a), y + k * Math.cos(b) * .75, z + k * Math.sin(b) * Math.sin(a)], r: [rnd(0, 6), rnd(0, 6), rnd(0, 6)], s: [s, s, s], c: new T.Color().setHSL(rnd(.25, .36), rnd(.25, .45), rnd(.08, .2))}); } if (y > 1.2) cyl(woodDk, x, y / 2, z, .12, .22, y, 8); };
  for (const [x, y, z, r] of [[-25, 6, -22, 3.4], [-21, 5, -30, 2.6], [-27, 5.5, -10, 3], [-24, 7, -46, 4], [-30, 8, -60, 5], [-17, 5, -62, 4], [-22, 4, -16, 3], [-20, 3.5, -4, 2.6], [-28, 6, -30, 4], [-19, 6, -36, 3], [8, 3.4, -50, 2.6], [11, 4.5, -70, 4], [6, 3, -90, 3.5], [-12, 4, -100, 4.5], [14, 5, -40, 3], [4.5, 2, -34, 1.5], [-9, 3, -130, 6], [6, 4, -125, 6]]) crown(x, y, z, r, Math.round(r * r * 260));
  for (let i = 0; i < 26; i++) crown(rnd(2.6, 9), RAILY - .15, rnd(-8, -55), rnd(.35, .8), 130);
  for (let i = 0; i < 70; i++) { const x = rnd(-90, 45), z = rnd(-150, -115); if (Math.abs(x + 2.6) < 5) continue; crown(x, rnd(1.5, 4.5), z, rnd(3, 6), 260); }
  crown(-2.6, 2.5, -175, 6, 500);
  for (let z = -4; z > -15; z -= 1.3) crown(rnd(-24, -22), rnd(.8, 2.2), z, rnd(.9, 1.6), 380);
  inst(leaf, M({side: T.DoubleSide, roughness: .8}), list);
  for (let i = 0; i < 46; i++) sprite('#6f86b0', .1, rnd(12, 26), rnd(-45, 30), rnd(0, 3), rnd(-130, -55), false);
}
function far() {
  // second small station house, poles and wires far down the line
  box(plaster, -13, 1.9, -52, 4, 3.8, 9); gable([-11, 4.5, -46.5], [-11, 4.5, -57.5], 6);
  for (const z of [-48.5, -52, -55.5]) barred(-11, 1.8, z, .9, 1.2, true);
  lamp(-9.8, 3.1, -50, 4, 6);
  for (let z = -40, i = 0; z > -150; z -= 13, i++) {
    for (const x of [1.9, -7.8]) { if (x < 0 && i < 3) continue; bar(woodDk, [x, -1, z], [x, 6.2, z], .09); box(woodDk, x, 5.9, z, 1.1, .09, .09); }
    bar(black, [1.45, 5.95, z], [1.45, 5.95, z - 13], .012); bar(black, [2.35, 5.95, z], [2.35, 5.95, z - 13], .012);
  }
  fence(-17.4, 6, -46);
  // right side: spare timber and a hut corner
  for (let i = 0; i < 9; i++) box(woodDk, 2.3 + rnd(-.1, .1), RAILY - .3 + Math.floor(i / 3) * .17, -13 + (i % 3) * .34, 1.9, .15, .28, .03).rotation.y = .12;
}
function sky() {
  const s = add(new T.SphereGeometry(260, 48, 32), new T.ShaderMaterial({side: T.BackSide, depthWrite: false, fog: false,
    vertexShader: 'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec3 p;
    float h(vec2 q){return fract(sin(dot(q,vec2(127.1,311.7)))*43758.5453);}
    float n(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
    void main(){vec3 d=normalize(p);float y=max(d.y,0.);
    vec3 c=mix(vec3(.085,.135,.205),vec3(.006,.014,.042),smoothstep(0.,.42,y));
    vec2 q=d.xz/(d.y+.25)*2.2;float cl=n(q)*.55+n(q*2.3)*.3+n(q*5.1)*.15;c=mix(c,vec3(.07,.11,.19),smoothstep(.5,.85,cl)*.55);
    float m=max(dot(d,normalize(vec3(.12,.55,-.83))),0.);c+=vec3(.25,.34,.5)*pow(m,60.)*.6+vec3(.6,.7,.9)*pow(m,900.)*.5;
    gl_FragColor=vec4(c,1.);}`}), 0, 0, 0);
  s.castShadow = s.receiveShadow = false;
  const stars = [];
  for (let i = 0; i < 140; i++) { const x = rnd(-160, 120), y = rnd(28, 110), k = rnd(.05, .15); stars.push(x, y, -200); if (i % 17 === 0) sprite('#cfe0ff', .6, k * 9, x, y, -199); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(stars, 3));
  world.add(new T.Points(g, new T.PointsMaterial({color: '#dfe8ff', size: 1.4, sizeAttenuation: false, fog: false})));
}

export function build(scene) {
  world = scene;
  sky(); platform(); track(); grass(); canopy(); teaStall(); office(); board(); clock();
  bench(-9.9, -7.6, 1.2); bench(-10.8, -14.2, 1.35); bench(-12.2, -20.8, Math.PI / 2);
  fence(-17.4, -3, -14); waterTank(); footbridge(); signal(-7.6, -38, 4.6, 'red'); signal(.35, -30, 4.1, 'green'); signal(-6.8, -75, 4.6, 'red');
  trees(); far();
  // hanging lamps under the roof
  lamp(-9.3, 3.55, -9.1, 4.7, 16, true); lamp(-9.6, 3.55, -13.6, 5, 9); lamp(-9.3, 3.55, -16.2, 4.7, 11, true); lamp(-9.3, 3.55, -23.2, 4.7, 12); lamp(-11.6, 3.7, -27, 5, 8);
  lamp(-11.8, 3.9, -6, 5.4, 9);
  scene.add(new T.HemisphereLight('#41598f', '#1c1712', .8));
  const moon = new T.DirectionalLight('#8fb0ee', 1.35); moon.intensity = 1.2; moon.position.set(14, 30, 8); moon.target.position.set(-6, 0, -24); scene.add(moon, moon.target);
  moon.castShadow = true; moon.shadow.mapSize.set(4096, 4096); moon.shadow.bias = -.0004; moon.shadow.normalBias = .03;
  Object.assign(moon.shadow.camera, {left: -34, right: 34, top: 34, bottom: -34, near: 1, far: 120});
}

export const setWorld = (w) => { world = w; };
export {bench, T, RB, rnd, tex, mottle, M, glow, add, box, cyl, bar, tube, lathe, inst, sprite, woodT, rustT, metalT, wood, woodDk, iron, black, brass, stone, RL, RR, RAILY, EDGE};
