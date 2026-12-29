// 5 second test: Mani's foot sticks in the mud, he falls flat, wipes his face, and turns to the buffalo that saw it
import {makeActor} from './actor.js';
import {rest, solve, reach} from './mani/index.js';
export const size = [540, 960], fps = 24, seconds = 5, shadow = {at: [0, 0, -1], half: 9};
const cl = (v) => Math.max(0, Math.min(1, v)), ss = (a, b, x) => { const u = cl((x - a) / (b - a)); return u * u * (3 - 2 * u); }, mix = (a, b, k) => a + (b - a) * k, sin = Math.sin;
const rnd = (i, k = 0) => { const v = sin(i * 91.7 + k * 47.3) * 43758.5453; return v - Math.floor(v); };
const HIT = 1.4, CUT = 2.05, G = .055, Z = .85, FX = -.78;
const PATH = [[2.5, 300, -260, 1], [2.95, -290, -190], [3.05, -300, 40], [3.45, 290, 60], [3.55, 260, 230], [3.85, -200, 250]];        // the hand on the face: time, x, y
const at = (t) => { for (let i = 1; i < PATH.length; i++) if (t <= PATH[i][0]) { const a = PATH[i - 1], b = PATH[i], u = ss(a[0], b[0], t); return [mix(a[1], b[1], u), mix(a[2], b[2], u)]; } return PATH.at(-1).slice(1); };
export function build(LIB, world) {
  const T = LIB.T, put = (c, x, z, deg = 0, y = 0, s = {}) => { const a = LIB.make(c, s); LIB.place(a, world, x, y, z, deg); return a; };
  for (const x of [-12, 0, 12]) put('Mud road', x, 0);
  put('Hut', 1.2, -10.2); put('Haystack', -4.6, -5.6, 30); put('Coconut tree', -6.5, -11, 40); put('Coconut tree', 8.5, -13, 200); put('Bush - flowering', 3.6, -4.1, 20); put('Grass tufts', -2.4, -3.3, 10); put('Grass tufts', 1.6, -3.5, 90); put('Neem tree', -13, -17); put('Hut', -13, -13, 15); put('Coconut tree', 9.9, 8.9, 70);
  const cow = put('Buffalo', -1.15, -2.7, -38, .06, {pose: 'standing'});
  // the mud pool: wet and shiny, with an uneven edge and a small wave after the fall
  const g = new T.CircleGeometry(1, 72, 0, Math.PI * 2), N = 40, V = [], I = []; for (let r = 0; r <= N; r++) for (let a = 0; a < 72; a++) { const th = a / 72 * Math.PI * 2, e = 1 + .09 * sin(th * 3 + 1) + .06 * sin(th * 7) + .03 * sin(th * 13), q = r / N; V.push(Math.cos(th) * 1.5 * e * q, 0, sin(th) * .62 * e * q); if (r < N) { const i = r * 72 + a, j = r * 72 + (a + 1) % 72; I.push(i, j, i + 72, j, j + 72, i + 72); } }
  const pg = new T.BufferGeometry(); pg.setAttribute('position', new T.Float32BufferAttribute(V, 3)); pg.setIndex(I); const base = V.slice();
  const pool = new T.Mesh(pg, new T.MeshPhysicalMaterial({color: '#6b4022', roughness: .42, clearcoat: .45, clearcoatRoughness: .22, envMapIntensity: .55})); pool.position.set(.3, G + .035, Z); pool.receiveShadow = true; world.add(pool);
  world.add(new T.Mesh(new T.SphereGeometry(900, 24, 24), new T.ShaderMaterial({side: T.BackSide, fog: false, depthWrite: false, vertexShader: 'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `varying vec3 d;void main(){float h=clamp(normalize(d).y,0.,1.);vec3 c=mix(vec3(1.05,.88,.68),vec3(.42,.72,1.05),smoothstep(0.,.16,h));c=mix(c,vec3(.12,.38,.85),smoothstep(.12,.6,h));gl_FragColor=vec4(c,1.);}`})));
  const mani = makeActor(T); world.add(mani);
  // drops and dust: every place is worked out from the time, so any frame can be drawn alone
  const nd = 460, drops = new T.InstancedMesh(new T.IcosahedronGeometry(1, 2), new T.MeshPhysicalMaterial({color: '#54301a', roughness: .3, clearcoat: 1}), nd); drops.castShadow = true; drops.frustumCulled = false; world.add(drops);
  const dc = document.createElement('canvas'); dc.width = dc.height = 128; { const k = dc.getContext('2d'); for (let i = 0; i < 26; i++) { const X = 64 + (rnd(i) - .5) * 62, Y = 64 + (rnd(i, 1) - .5) * 62, r = 16 + 18 * rnd(i, 2), q = k.createRadialGradient(X, Y, 0, X, Y, r); q.addColorStop(0, 'rgba(255,255,255,.22)'); q.addColorStop(1, 'rgba(255,255,255,0)'); k.fillStyle = q; k.fillRect(0, 0, 128, 128); } }
  const dt = new T.CanvasTexture(dc), dust = Array.from({length: 34}, (_, i) => { const s = new T.Sprite(new T.SpriteMaterial({map: dt, color: i % 2 ? '#d9b48a' : '#c89d70', transparent: true, depthWrite: false, rotation: i})); world.add(s); return s; });
  const M = new T.Matrix4(), Q = new T.Quaternion(), P = new T.Vector3(), K = new T.Vector3(), UP = new T.Vector3(0, 1, 0), DIR = new T.Vector3();
  return (t) => {
    cow.update(t); let p, mud = null, x, y = G, rot = 0;
    if (t < CUT) {                                            // shot 1, from the side
      const stop = .92, w = Math.min(t, stop), a = w * 7.4 + .3, st = ss(stop, 1.1, t), wob = sin((t - stop) * 26) * st * (1 - ss(HIT - .05, HIT + .1, t));
      x = mix(-1.6, FX, w / stop); const u = cl((t - 1.1) / (HIT - 1.1)); rot = -1.555 * u * u * (t < HIT ? 1 : 1) + (t > HIT ? .05 * sin((t - HIT) * 22) * Math.exp(-(t - HIT) * 9) : 0) - .06 * st * (1 - u);
      y = G + mix(0, .13, u * u);
      p = rest({yaw: 1, lean: mix(.05, .12, st) + .05 * wob, dy: -Math.abs(Math.cos(a)) * 26 * (1 - st), fL: [-122 + sin(a) * 210 * (1 - st), -78 - Math.max(0, Math.cos(a)) * 110 * (1 - st)], fR: [122 - sin(a) * 210 * (1 - st), -78 - Math.max(0, -Math.cos(a)) * 110 * (1 - st)],
        wL: [mix(-400 + sin(a) * 190, 60, st), mix(-760, -1330 + 130 * wob, st)], wR: [mix(400 - sin(a) * 190, 700, st), mix(-760, -1400 - 130 * wob, st)], gL: st > .3 ? 'open' : 'rest', gR: st > .3 ? 'open' : 'rest', face: st > .3 ? {eyes: 'wide', up: 50, mouth: 'o'} : 'smile'});
      if (t > HIT) { p.face = {eyes: 'shut', mouth: 'flat'}; mud = {face: 1, body: 1, t: 0, dust: .8}; }
      mani.position.set(x, y, Z);
    } else {                                                  // shot 2, the face
      const u = t - CUT, up = ss(0, .4, u), wipe = ss(2.42, 2.55, t) * (1 - ss(3.85, 4.02, t)), flick = ss(3.85, 3.98, t) * (1 - ss(4.1, 4.3, t)), yaw = -.66 * ss(4.1, 4.42, t), blink = (t > 2.24 && t < 2.32) || (t > 2.4 && t < 2.48);
      p = rest({yaw, dy: mix(150, 0, up) + 5 * sin(t * 5), crouch: 1 - up, squash: .3 * (1 - up), tilt: .05 * sin(u * 5) * (1 - wipe) - .05 * wipe * sin((t - 2.5) * 5), wL: [-560 + 40 * sin(t * 3), -780], gL: 'open', wR: [mix(560, 650, flick), mix(-780, -900, flick)], gR: 'open',
        face: t > 4.2 ? {eyes: 'half', brow: .7, mouth: 'flat', px: -1.4, py: .2, blush: 1} : blink || (wipe > .5 && t > 2.6 && t < 3.6) ? {eyes: 'shut', mouth: 'flat', brow: -.4} : {eyes: 'wide', mouth: 'flat', brow: -.6}});
      const J = solve(p), h = at(Math.max(2.5, t)), r = reach(p, 'R', [J.head[0] + h[0] + 30, J.head[1] + h[1] + 40], 'open');
      p.wR = [mix(p.wR[0], r.wR[0], wipe), mix(p.wR[1], r.wR[1], wipe)];
      const wipes = []; for (let q = 2.5; q <= Math.min(t, 3.85) + 1e-6; q += 1 / 48) wipes.push(at(q));
      mud = {face: 1, body: 1, t: u + .3, wipes, dust: .8, hand: ss(2.6, 3, t)}; rot = .02 * sin(u * 4); mani.position.set(.3, G, Z);
    }
    mani.rotation.z = rot; mani.draw(p, t, mud);
    // pool wave
    const b = t - HIT, A = pg.attributes.position; if (b > 0 && t < CUT) { for (let i = 0; i < A.count; i++) { const X = base[i * 3], zz = base[i * 3 + 2], d = Math.hypot(X - .15, zz * 1.6); A.setY(i, .04 * sin(d * 16 - b * 22) * Math.exp(-b * 4) * Math.exp(-((d - b * 2.4) ** 2) * 3)); } } else for (let i = 0; i < A.count; i++) A.setY(i, .003 * sin(base[i * 3] * 9 + t * 3)); A.needsUpdate = true; pg.computeVertexNormals();
    for (let i = 0; i < nd; i++) {
      let s = 0; P.set(0, -9, 0); Q.identity();
      if (i < 400) { if (b > 0 && t < CUT) { const q = rnd(i), vx = (rnd(i, 1) - .5) * 2.6, vy = 1.1 + 2.7 * rnd(i, 2) ** 1.5, vz = (rnd(i, 3) - .45) * 2.4, b2 = b - .02 * rnd(i, 5); const Y = G + .05 + vy * b2 - 4.9 * b2 * b2; if (b2 > 0 && Y > G) { P.set(-.55 + 1.6 * q + vx * b2, Y, Z + .1 + vz * b2); s = .005 + .024 * rnd(i, 4) ** 4; Q.setFromUnitVectors(UP, DIR.set(vx, vy - 9.8 * b2, vz).normalize()); } K.set(s * (.6 + .5 * rnd(i, 12)), s * (1.1 + .45 * Math.abs(vy - 9.8 * b2)), s * .7); } }
      else if (i < 435) { const t0 = 2.1 + 1.7 * rnd(i, 1), d = t - t0; const Y = 1.02 + .1 * rnd(i, 3) - 4.9 * d * d; if (t > CUT && d > 0 && Y > G) { P.set(.3 + (rnd(i, 2) - .5) * .42, Y, Z + .05); s = .006 + .006 * rnd(i, 4); } K.set(s * .8, s * 1.5, s * .8); }
      else { const d = t - 3.96 - .05 * rnd(i, 1); if (d > 0) { const Y = .72 + (.6 + 1.4 * rnd(i, 2)) * d - 4.9 * d * d; if (Y > G) { P.set(.86 + (.6 + 1.6 * rnd(i, 3)) * d, Y, Z + .06 + (rnd(i, 4) - .3) * d); s = .007 + .012 * rnd(i, 5); } } K.set(s, s * 1.2, s); }
      M.compose(P, Q, K.lengthSq() ? K : K.set(1e-4, 1e-4, 1e-4)); drops.setMatrixAt(i, M);
    } drops.instanceMatrix.needsUpdate = true;
    dust.forEach((s, i) => { const d = b - .03 * rnd(i, 7), side = i % 2 ? 1 : -1; if (d <= 0) { s.visible = false; return; } s.visible = true; const e = 1 - Math.exp(-d * 2.6), sz = .25 + .75 * e * (.6 + .6 * rnd(i, 8)); s.position.set(.1 + (rnd(i, 9) - .5) * 2.6 + side * .5 * e, G + .1 + (.25 + .6 * rnd(i, 10)) * e, Z - .15 - .75 * rnd(i, 11)); s.scale.setScalar(sz); s.material.opacity = .62 * Math.exp(-d * 1.15) * cl(d * 14); });
  };
}
export function camera(t) {
  if (t < CUT) { const u = ss(0, 1.5, t), b = t - HIT, k = b > 0 ? .035 * Math.exp(-b * 8) * sin(b * 60) : 0; return [mix(-.75, .22, u), 1.25 + k, 5.1, mix(-.95, .16, u), .92 + k, 0, 45]; }
  const u = ss(CUT, 3.4, t), v = ss(4, 4.5, t); return [mix(mix(.55, .42, u), .5, v), mix(1.25, 1.3, u), mix(mix(4.1, 3.55, u), 3.95, v), mix(mix(.28, .28, u), .05, v), 1.02 + .08 * u, .6, 38];
}
export const focus = (t) => t < CUT ? [-.1, 1, Z] : [.3, 1.1, Z];
// background blur follows the shot size: wide 0, waist-up about .5, talking or close-up 1
export const blur = (t) => t < CUT ? 0 : 1;
