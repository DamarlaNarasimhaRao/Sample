// 8 second action test: mud on the buffalo's nose, chase, jump over the hay, coconut
import {makeActor} from './actor.js';
import {rest, solve, reach} from './cast/mani/index.js';
import {beast} from './beast.js';
export const size = [540, 960], fps = 24, seconds = 8;
const cl = (v) => Math.max(0, Math.min(1, v)), ss = (a, b, x) => { const u = cl((x - a) / (b - a)); return u * u * (3 - 2 * u); }, mix = (a, b, k) => a + (b - a) * k, sin = Math.sin, cos = Math.cos, PI = Math.PI;
const rnd = (i, k = 0) => { const v = sin(i * 91.7 + k * 47.3) * 43758.5453; return v - Math.floor(v); };
export const CUTS = [1.2, 1.75, 2.2, 4.5, 6, 7.05]; const [A1, A2, RUN, SLOW, TREE, FACE] = CUTS;
const G = .055, Z = .85, BALE = 15.5, SPEED = 5.2, TX = 25, SPL = .62;
const world_t = (t) => t < SLOW ? t : t < TREE ? SLOW + (t - SLOW) * .4 : t;                       // slow motion in the jump
const mx = (w) => BALE - SPEED * (4.8 - w) - .5 * Math.exp(-(w - RUN) * 4) * 0, gap = (w) => mix(3.0, 2.15, ss(RUN, 4.4, w)), bx = (w) => mx(w) - gap(w);
const JUP = 4.36, JAIR = .88, HIT = 4.885, DROP = 7.02, BONK = 7.32;
const jump = (w) => { const d = w - JUP; return d > 0 && d < JAIR ? 4.31 * d - 4.9 * d * d : 0; };
export const shadow = (t) => t < RUN ? {at: [0, 0, -1], half: 8} : t < SLOW ? {at: [mx(t) - 1, 0, -1.5], half: 8} : t < TREE ? {at: [BALE, 0, -1], half: 8} : {at: [TX, 0, -1], half: 10};
export function build(LIB, world) {
  const T = LIB.T, put = (c, x, z, deg = 0, y = 0, s = {}, live = false) => { const a = LIB.make(c, s); a.live = live; LIB.place(a, world, x, y, z, deg); return a; };
  for (let x = -12; x <= 36; x += 12) put('Mud road', x, 0);
  put('Hut', 1.2, -10.2); put('Haystack', -4.6, -5.6, 30); put('Coconut tree', -6.5, -11, 40); put('Bush - flowering', 3.6, -4.4, 20); put('Grass tufts', -2.6, -3.5, 10); put('Neem tree', -13, -17); put('Hut', -13, -13, 15);
  put('Coconut tree', 9.5, -8, 200); put('Hut', 14.5, -12, -8); put('Haystack', 9, -5.4, 80); put('Bush', 12, -4.2, 50); put('Bush - flowering', 18.4, -4.6, 120); put('Neem tree', 22, -15); put('Grass tufts', 15.5, -3.4, 60); put('Grass tufts', 6.5, -3.5); put('Hut', 29, -12.5, 10); put('Haystack', 21.4, -6, 10); put('Bush', 28.5, -5, 10); put('Coconut tree', 33, -9, 90);
  put('Coconut tree', TX, -1.5, 90);
  const cow = put('Buffalo', -1.5, -1.9, -35, G, {pose: 'standing'}, true), B = beast(cow), bale = put('Hay bale', BALE, Z, 90, G, {}, true);
  if (bale.group.scale) bale.group.scale.setScalar(1.3);
  // things on the buffalo's face: angry brows and the lump of mud
  const wet = new T.MeshPhysicalMaterial({color: '#6b4022', roughness: .35, clearcoat: .6}); let lump, brows = []; const splat = new T.MeshPhysicalMaterial({color: '#5a3318', roughness: .5, clearcoat: .3, clearcoatRoughness: .4});
  if (B) { const head = B.b.head, o = [.99, 1.43]; lump = new T.Group(); lump.position.set(1.36 - o[0], 1.2 - o[1], 0); for (const [x, y, z, r, k] of [[-.02, .035, 0, .085, 1], [.03, -.03, .05, .055, 2], [-.09, .03, .06, .05, 3], [.02, -.06, -.04, .045, 4], [.035, -.115, .03, .024, 5], [.03, -.15, .034, .014, 6], [-.13, .075, -.02, .04, 7]]) { const g = new T.SphereGeometry(r, 28, 20), a = g.attributes.position; for (let i = 0; i < a.count; i++) { const q = 1 + .16 * sin(a.getX(i) / r * 5 + k) * sin(a.getZ(i) / r * 6 + k * 2) + .1 * sin(a.getY(i) / r * 9 + k); a.setXYZ(i, a.getX(i) * q, a.getY(i) * q, a.getZ(i) * q); } g.computeVertexNormals(); const m = new T.Mesh(g, splat); m.position.set(x, y, z); m.scale.set(.95, .6, 1.1); m.rotation.z = -.75; m.castShadow = m.receiveShadow = true; lump.add(m); }
    head.add(lump);
    for (const s of [-1, 1]) { const m = new T.Mesh(new T.CapsuleGeometry(.017, .085, 6, 12), new T.MeshStandardMaterial({color: '#0d0a10', roughness: .8})); m.position.set(1.165 - o[0], 1.402 - o[1], s * .118); m.rotation.set(s * .25, 0, -2.0); head.add(m); brows.push(m); } }
  const nut = {group: new T.Group()}; { const g = new T.SphereGeometry(.115, 32, 24), a = g.attributes.position, c = []; for (let i = 0; i < a.count; i++) { const v = .78 + .22 * sin(Math.atan2(a.getZ(i), a.getX(i)) * 46 + 3 * sin(a.getY(i) * 60)), q = 1 + .03 * v; a.setXYZ(i, a.getX(i) * q, a.getY(i) * 1.12 * q, a.getZ(i) * q); c.push(.33 * v, .17 * v, .07 * v); } g.setAttribute('color', new T.Float32BufferAttribute(c, 3)); g.computeVertexNormals(); const m = new T.Mesh(g, new T.MeshStandardMaterial({vertexColors: true, roughness: .8})); m.castShadow = true; nut.group.add(m); world.add(nut.group); }
  const mani = makeActor(T), arms = makeActor(T); world.add(mani, arms);
  const dc = document.createElement('canvas'); dc.width = dc.height = 128; { const k = dc.getContext('2d'); for (let i = 0; i < 26; i++) { const X = 64 + (rnd(i) - .5) * 62, Y = 64 + (rnd(i, 1) - .5) * 62, r = 16 + 18 * rnd(i, 2), q = k.createRadialGradient(X, Y, 0, X, Y, r); q.addColorStop(0, 'rgba(255,255,255,.22)'); q.addColorStop(1, 'rgba(255,255,255,0)'); k.fillStyle = q; k.fillRect(0, 0, 128, 128); } }
  const dt = new T.CanvasTexture(dc), puffs = Array.from({length: 90}, (_, i) => { const s = new T.Sprite(new T.SpriteMaterial({map: dt, color: i % 2 ? '#d9b48a' : '#c89d70', transparent: true, depthWrite: false, rotation: i * 1.7})); world.add(s); return s; });
  let np; const puff = (x, y, z, sz, op, col) => { const s = puffs[np++]; if (!s || op < .01) return; s.visible = true; s.position.set(x, y, z); s.scale.setScalar(sz); s.material.opacity = op; s.material.color.set(col || (np % 2 ? '#c08a58' : '#a8743f')); };
  // flying mud, hay and stars
  const inst = (geo, mat, n) => { const m = new T.InstancedMesh(geo, mat, n); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; world.add(m); return m; };
  const mudN = 40, mudM = inst(new T.IcosahedronGeometry(1, 2), wet, mudN), NS = 1700, NC = 1, straw = inst(new T.BoxGeometry(1, .02, .03), new T.MeshStandardMaterial({color: '#ffffff', roughness: .8, side: T.DoubleSide}), NS), chunk = inst(new T.IcosahedronGeometry(1, 1), new T.MeshStandardMaterial({color: '#c79a35', roughness: .95, flatShading: true}), NC);
  for (let i = 0; i < NS; i++) straw.setColorAt(i, new T.Color(['#e3bd55', '#cfa03a', '#f0d27c', '#b98a2c'][i % 4]));
  const star = new T.Shape(); for (let i = 0; i < 10; i++) { const a = i / 10 * 2 * PI + PI / 2, r = i % 2 ? .45 : 1; star[i ? 'lineTo' : 'moveTo'](cos(a) * r, sin(a) * r); } const stars = inst(new T.ExtrudeGeometry(star, {depth: .25, bevelEnabled: true, bevelSize: .08, bevelThickness: .08}), new T.MeshStandardMaterial({color: '#ffc91f', emissive: '#ff9d00', emissiveIntensity: .5, roughness: .35}), 6);
  // small physics run for the hay: gravity, air drag, the pushing buffalo and the ground. Kept for every 1/120 s of world time
  const H = 1 / 120, steps = 110, sim = []; { const P = [], n = NS + NC; for (let i = 0; i < n; i++) { const big = i >= NS; P.push({p: [BALE + (rnd(i, 1) - .5) * .7, G + .04 + .6 * rnd(i, 2), Z + (rnd(i, 3) - .5) * 1.35], v: [4.6 * rnd(i, 4) + 1.4, 1.2 + 4.2 * rnd(i, 5) ** 1.3, (rnd(i, 6) - .5) * 5.4], r: [rnd(i, 7) * 6, rnd(i, 8) * 6, rnd(i, 9) * 6], s: [(rnd(i, 10) - .5) * 26, (rnd(i, 11) - .5) * 26, (rnd(i, 12) - .5) * 26], drag: big ? .4 : 1.6 + 2.2 * rnd(i, 13), rad: big ? .07 : .012}); }
    for (let k = 0; k < steps; k++) { sim.push(new Float32Array(P.flatMap((q) => [...q.p, ...q.r]))); const cx = bx(HIT + k * H) + .9; for (const q of P) { q.v[1] -= 9.8 * H; const d = Math.exp(-q.drag * H); for (let a = 0; a < 3; a++) { q.v[a] *= d; q.p[a] += q.v[a] * H; q.r[a] += q.s[a] * H; } const dx = q.p[0] - cx, dy = q.p[1] - .95, dz = q.p[2] - Z + .05, L = Math.hypot(dx, dy, dz * 1.4); if (L < .55 && L > .01) { const f = (.55 - L) / L; q.p[0] += dx * f; q.p[1] += dy * f; q.p[2] += dz * f; q.v[0] = Math.max(q.v[0], SPEED * .9); q.v[2] += Math.sign(dz) * 1.2 * H * 60; } if (q.p[1] < G + q.rad) { q.p[1] = G + q.rad; q.v[1] = Math.abs(q.v[1]) * .28; q.v[0] *= .86; q.v[2] *= .86; q.s = q.s.map((s) => s * .7); } } } }
  const M = new T.Matrix4(), Q = new T.Quaternion(), P = new T.Vector3(), K = new T.Vector3(), E = new T.Euler(), hide = (m, i) => { M.makeScale(1e-5, 1e-5, 1e-5); m.setMatrixAt(i, M); }, set = (m, i, x, y, z, sx, sy, sz, rx = 0, ry = 0, rz = 0) => { M.compose(P.set(x, y, z), Q.setFromEuler(E.set(rx, ry, rz)), K.set(sx, sy, sz)); m.setMatrixAt(i, M); };
  return (t, tf = t) => {                                       // t = exact time, tf = time of the frame (his drawing is made once for a frame)
    const w = world_t(t), wf = world_t(tf), cam = camera(t); np = 0; for (const s of puffs) s.visible = false;
    // ---- buffalo
    let p, x = 0, y = G, z = Z, ry = 0, rz = 0, mud = {face: 0, body: 1, dust: .65, t: 1}; const g = cow.group, hands = false;
    const cp = (X, Zz, deg) => { if (g?.position) { g.position.set(X, G, Zz); g.rotation.y = deg * PI / 180; } };
    if (t < RUN) cp(-1.5, -1.9, -35); else if (t < TREE) cp(bx(w), Z - .12, 0); else cp(TX - 1.55, .1, 12);
    if (B) { if (t < .7) B.angry(t, 0, 0); else if (t < RUN) B.angry(t, t > A2 ? 1 : 0, ss(.75, 1.35, t)); else if (t < TREE) B.gallop(w * 2.35, w); else B.lookUp(t, 1.5); for (const k of ['eyeL', 'eyeR', 'lidL', 'lidR']) B.b[k]?.scale.setScalar(t > .7 ? 1.45 : 1.15); lump.scale.setScalar(t < SPL ? 1e-4 : .72 + .4 * Math.exp(-(t - SPL) * 14)); for (const m of brows) m.scale.setScalar(t < .75 ? 1e-4 : 1); }
    // ---- Mani
    if (t < RUN) {
      const wind = ss(0, .3, tf) * (1 - ss(.34, .46, tf)), thr = ss(.34, .46, tf), fear = ss(.8, .95, tf); x = .42;
      p = rest({yaw: -.6, lean: .05 * wind - .12 * thr * (1 - fear), wL: [mix(mix(-432, -250, wind), -760, thr * (1 - .5 * fear)), mix(mix(-740, -1500, wind), -1150, thr)], gL: thr > .3 ? 'open' : 'fist', bendL: wind > .2 ? -1 : 1, wR: [mix(470, 380, fear), mix(-780, -1100, fear)], gR: fear > .5 ? 'open' : 'fist', dy: 6 * sin(tf * 30) * fear, face: fear > .4 ? {eyes: 'wide', brow: -.9, up: 40, mouth: 'wail', sweat: 1, px: -1.2} : thr > .2 ? {brow: 1, mouth: 'laugh', px: -1.2} : {brow: 1, mouth: 'frown', px: -1.3}});
    } else if (t < TREE) {
      x = mx(w); y = G + jump(t < SLOW ? wf : w); const a = wf * 14.2, c = cos(a), s = sin(a), j = ss(JUP - .03, JUP + .1, wf) * (1 - ss(JUP + JAIR - .1, JUP + JAIR, wf)), m2 = (a, b) => [mix(a[0], b[0], j), mix(a[1], b[1], j)], back = ss(2.7, 2.85, wf) * (1 - ss(3.25, 3.4, wf));
      p = rest({yaw: .62, lean: mix(.2, .1, j), dy: -Math.abs(c) * 85 * (1 - j), tilt: -.1 * back + .03 * s, fL: m2([-100 + s * 300, -78 - Math.max(0, c) * 300], [330, -330]), fR: m2([100 - s * 300, -78 - Math.max(0, -c) * 300], [-330, -290]), wL: m2([-390 + s * 300, -960 - s * 130], [-620, -1500]), wR: m2([390 + s * 300, -960 + s * 130], [660, -1520]), bendL: j > .5 ? -1 : 1, bendR: j > .5 ? 1 : -1, gL: j > .5 ? 'open' : 'fist', gR: j > .5 ? 'open' : 'fist', face: {eyes: 'wide', brow: -.9, up: 45, mouth: 'wail', sweat: 1, px: back > .5 ? -1.5 : .6}});
      ry = Math.atan2(cam[0] - x, cam[2] - z) * .75; if (j) rz = -.12 * sin((wf - JUP) / JAIR * PI);
    } else {
      const b = tf - BONK, hit = b > 0 ? Math.exp(-b * 6) : 0, slide = ss(BONK + .12, 8.2, t) * .5, sh = tf < BONK ? 7 * sin(tf * 44) : 0; x = TX - .3; y = 1.95 - slide; z = -.88;
      p = rest({dx: sh * .5, yaw: .5, tilt: .02 + .1 * hit * sin(b * 30) + (b > 0 ? .1 * sin(b * 7) : 0), nod: 110 * hit, squash: .3 * hit, wL: [600, -960], wR: [640, -1290], bendL: 1, bendR: -1, gL: 'fist', gR: 'fist', fL: [430, -470], fR: [560, -300], crouch: 1, kL: -1, kR: -1, face: b > 0 ? {eyes: 'half', brow: -.5, mouth: 'o', px: .9 * sin(b * 9), py: .9 * cos(b * 9)} : tf > DROP + .02 ? {eyes: 'wide', up: 40, brow: -.6, mouth: 'flat', px: 0, py: -1.4} : {eyes: 'wide', brow: -.9, up: 40, mouth: 'wail', sweat: 1, px: -1.3, py: 1.2}});
    }
    mani.position.set(x, y, z); mani.rotation.set(0, ry, rz); mani.draw(p, tf, mud); arms.visible = hands; if (hands) { arms.position.set(x, y, -1.5 + .21); arms.draw({...p, wL: [70, -1200], wR: [-60, -1010], armsOnly: true}, tf, {body: .5, dust: .5}); }
    // ---- thrown mud, then the splash on the nose
    for (let i = 0; i < mudN; i++) { const a = cl((t - .42) / (SPL - .42)), NX = -.5, NY = 1.12, NZ = -1.05; if (i < 5) { if (t > .42 && t < SPL) { const q = i * .05, u = cl(a - q); set(mudM, i, mix(-.02, NX, u), mix(1.02, NY, u) + .22 * sin(PI * u), mix(Z, NZ, u), (.05 - i * .008) * 1.3, .05 - i * .008, .05 - i * .008); } else hide(mudM, i); } else { const d = t - SPL, Y = NY + (.4 + 2 * rnd(i)) * d - 4.9 * d * d; d > 0 && t < A1 && Y > G ? set(mudM, i, NX + (rnd(i, 1) - .3) * 2 * d, Y, NZ + (rnd(i, 2) - .2) * 2 * d, ...[1, 1.4, 1].map((v) => v * (.008 + .016 * rnd(i, 3)))) : hide(mudM, i); } }
    // ---- dust: snort, hoof, running feet, landing
    if (t > A1 && t < A2) for (let i = 0; i < 26; i++) { const e = 1.3 + .012 * i, d = t - e, s = i % 2 ? 1 : -1; if (d > 0) { const f = 1 - Math.exp(-d * 5); puff(-.42 + .5 * f + .1 * s * f, 1.0 - .18 * f, -1.08 + s * .06 + (.36 + .3 * s) * f, .08 + .42 * f, .26 * Math.exp(-d * 3.2), '#f4efe6'); } }
    if (t > A2 && t < RUN) for (let i = 0; i < 40; i++) { const e = A2 - .2 + .017 * i, d = t - e; if (d > 0) { const f = 1 - Math.exp(-d * 3.5), v = rnd(i, 1); puff(-1.15 - .9 * f * v, G + .06 + .35 * f * rnd(i, 2), -1.45 - .5 * f * rnd(i, 3), .1 + .5 * f, .6 * Math.exp(-d * 2.6)); } }
    if (t > RUN && t < TREE) { const k0 = Math.floor(w / .03); for (let i = 0; i < 88; i++) { const e = (k0 - i / 2 | 0) * .03, d = w - e, who = i % 2; if (d < 0 || e < RUN - .3) continue; if (!who && jump(e) > 0) continue; const f = 1 - Math.exp(-d * 3); const s = k0 - (i / 2 | 0); puff((who ? bx(e) - .3 + .9 * rnd(s, 1) : mx(e) - .1) - .3 * f, G + .08 + (who ? .55 : .3) * f * rnd(s, 2), Z + (rnd(s, 3) - .5) * (who ? .7 : .3), (who ? .3 : .14) + .8 * f, (who ? .5 : .36) * Math.exp(-d * 2.6)); } }
    if (t > TREE && t < FACE) for (let i = 0; i < 24; i++) { const e = TREE - .5 + i * .012, d = t - e, f = 1 - Math.exp(-d * 2); puff(TX - 1.2 - 1.6 * rnd(i, 1) + .3 * f, G + .1 + .6 * f * rnd(i, 2), .1 + (rnd(i, 3) - .5), .5 + .7 * f, .5 * Math.exp(-d * 1.8)); }
    // ---- hay
    const k = (w - HIT) / H, on = t < TREE && k > 0; if (bale.group?.position) bale.group.position.y = on || t >= TREE ? -5 : G;
    if (on) { const i0 = Math.min(steps - 2, Math.floor(k)), f = Math.min(1, k - i0), a = sim[i0], b = sim[i0 + 1], v = (q) => mix(a[q], b[q], f); for (let i = 0; i < NS + NC; i++) { const o = i * 6, big = i >= NS, l = .07 + .2 * rnd(i, 14), r = .05 + .1 * rnd(i, 15); set(big ? chunk : straw, big ? i - NS : i, v(o), v(o + 1), v(o + 2), big ? 1e-4 : l, big ? 1e-4 : .3, big ? 1e-4 : .3, v(o + 3), v(o + 4), v(o + 5)); } } else { for (let i = 0; i < NS; i++) hide(straw, i); for (let i = 0; i < NC; i++) hide(chunk, i); }
    // ---- coconut: falls, hits the head, bounces away
    if (nut.group?.position) { const hx = TX - .28, hy = 1.95 + 1.72 * 1.0; if (t < DROP - .3) nut.group.position.set(hx, -5, -.85); else if (t < BONK) nut.group.position.set(hx, hy + 4.9 * ((t - BONK + .9) ** 2 < .81 ? .81 - (t - BONK + .9) ** 2 : 0), -.85); else { const d = t - BONK; nut.group.position.set(hx - 1.15 * d, hy + 2.5 * d - 4.9 * d * d, -.85 + .5 * d); } nut.group.rotation.z = t * 5; }
    for (let i = 0; i < 6; i++) { const d = t - BONK - .06; if (d > 0) { const a = i / 6 * 2 * PI + d * 6, s = .055 * ss(0, .12, d); set(stars, i, TX - .28 + .42 * cos(a), y + 1.72 * 1.02 + .05 * sin(a * 2), -.88 + .3 * sin(a), s, s, s, 0, a * .7, .2); } else hide(stars, i); }
    for (const m of [mudM, straw, chunk, stars]) m.instanceMatrix.needsUpdate = true;
  };
}
const shake = (t, a, f = 47) => [a * sin(t * f), a * sin(t * f * 1.31 + 1)];
export function camera(t) {
  if (t < A1) { const u = ss(0, 1.2, t); return [mix(.2, .1, u), 1.38, mix(4.7, 4.45, u), -.06, 1.12, 0, 41]; }
  if (t < A2) { const u = ss(A1, A2, t), s = shake(t, .006 * u); return [mix(.05, -.02, u) + s[0], mix(1.2, 1.02, u) + s[1], mix(.62, .42, u), -.56, mix(1.24, 1.05, u), -1.2, 40]; }
  if (t < RUN) return [-.05, .24, -.35, -1.0, .27, -1.5, 40];
  if (t < SLOW) { const u = ss(RUN, SLOW, t), X = mx(t), s = shake(t, .022, 39); return [X + mix(3.4, 2.1, u) + s[0], mix(.9, 1.25, u) + s[1], mix(4.9, 6.0, u), X - mix(1.25, 1.15, u), 1.12, .3, 46]; }
  if (t < TREE) { const u = (t - SLOW) / (TREE - SLOW), b = t - (SLOW + (HIT - SLOW) / .4), s = b > 0 ? shake(t, .05 * Math.exp(-b * 5), 60) : [0, 0]; return [BALE + mix(2.5, 2.9, u) + s[0], .42 + s[1], mix(5.0, 4.8, u), BALE + mix(-.35, .55, u), 1.25, .5, 48]; }
  if (t < FACE) { const u = ss(TREE, FACE, t); return [TX - .6, mix(.9, 1.05, u), mix(6.3, 5.9, u), TX - .75, 2.0, -1, 46]; }
  const b = t - BONK, s = b > 0 ? shake(t, .03 * Math.exp(-b * 7), 70) : [0, 0]; return [TX - .3 + s[0], 2.95 + s[1], 2.3, TX - .12, 3.12 - ss(BONK + .12, 8.2, t) * .42, -.9, 40];
}
export const focus = (t) => t < SPL ? [.42, 1.1, Z] : t < A1 ? [-.5, 1.2, -1.1] : t < A2 ? [-.5, 1.1, -1.1] : t < RUN ? [-1, .3, -1.4] : t < SLOW ? [mx(t), 1, Z] : t < TREE ? [BALE, 1, Z] : [TX, 3, -.9];
export const blur = (t) => t < A1 ? .3 : t < RUN ? 1 : t < FACE ? 0 : 1;            // wide shots sharp
export const speedBlur = (t) => t > RUN && t < SLOW ? 8 : 1;
export const sounds = [[.35,'whoosh',.4,.2],[.62,'splash',.6,-.4],[.64,'pop',.4,-.4],[1.3,'wind',.9,-.2,.5],[1.8,'crunch',.5,0],[2.2,'tune_run',.28,0,2.3],...Array.from({length:10},(_,i)=>[2.25+i*.222,'thud',.28,.2]),...Array.from({length:5},(_,i)=>[2.3+i*.43,'thud',.5,-.4]),[4.4,'boing',.25],[4.55,'whoosh',.5,0,1.1],[5.46,'crash',.45],[5.46,'thud',.9],[5.5,'crunch',.6,0],[6.1,'cow',.4,-.4],[7.05,'fall',.35,0,.27],[7.32,'knock',1],[7.32,'thud',.6],[7.45,'bird',.3],[7.65,'bird',.25]];
