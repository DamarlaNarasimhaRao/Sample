// The camera and the look for ANY film. You say who is important and which move; the numbers behind it are taken from films that work.
//   const F = plan([{at: 0, on: heroPos, move: 'push'}, {at: 2.4, on: heroPos, move: 'orbit'}, {at: 5, on: () => [x, 0, z], move: 'reveal'}], {seconds: 8});
//   export const {camera, speedBlur, blur, focus, shadow, CUTS, dissolves} = F;      export const {light, look, haze} = LOOKS.golden;
import * as T from 'three'; import {cl, mix, ss, streaks} from './kit.js';
// size = part of the picture height that the subject fills · az = side of the camera in degrees (0 from the front +z, 90 from the right +x) · up = camera height over the subject's floor · side = where he stands in the picture (-1 left .. 1 right)
export const MOVES = {
  push:   {size: [.30, .56], az: [28, 12], up: [.65, .95], side: [.35, .1]},      // someone starts to matter
  orbit:  {size: [.44, .50], az: [-42, 38], up: [1.0, .75], side: [-.2, .2]},     // a thought turns, two people and the place
  low:    {size: [.50, .66], az: [30, 18], up: [.28, .4], side: [.25, .1]},       // power, anger, a big thing
  reveal: {size: [.52, .10], az: [14, -28], up: [.9, 9], side: [0, 0]},           // he is small, the world is large
  dive:   {size: [.10, .50], az: [-34, 16], up: [7.5, .85], side: [0, .15]},       // from the place into the story
  follow: {size: [.36, .44], az: [58, 34], up: [.6, .85], side: [-.3, -.15]},     // he walks, runs, drives
  chase:  {size: [.34, .46], az: [16, -14], up: [.5, .7], side: [0, 0]},          // he comes to us, the danger behind him
  bird:   {size: [.10, .17], az: [-20, 30], up: [13, 10], side: [0, 0]},          // plan, crowd, way
  face:   {size: [1.25, 1.5], az: [16, 8], up: [1.25, 1.3], side: [.1, 0], lift: .8},      // the big reaction, two to four times in a film
  thing:  {size: [.42, .62], az: [36, 10], up: [.35, .25], side: [.1, 0], lift: .5},       // an object: give tall = its height
  hold:   {size: [.46, .49], az: [10, 5], up: [.8, .8], side: [0, 0]}};                    // the joke: nearly still
const two = (v) => Array.isArray(v) ? v : [v, v], R = Math.PI / 180;
export function plan(beats, {seconds, angle = 48} = {}) {
  const B = beats.map((b, i) => { const q = {fly: i ? .7 : 0, tall: 1.72, lift: .58, angle, ...(MOVES[b.move || 'push']), ...b}; for (const k of ['size', 'az', 'up', 'side']) q[k] = two(q[k]); q.end = beats[i + 1]?.at ?? seconds ?? b.at + 3; return q; }), at = (b, t) => typeof b.on === 'function' ? b.on(t) : b.on;
  const pose = (b, t) => { const u = cl((t - b.at) / (b.end - b.at)), k = mix(u, ss(0, 1, u), .6), g = (q) => mix(q[0], q[1], k), O = at(b, t), tan = Math.tan(b.angle / 2 * R), D = b.tall / (g(b.size) * 2 * tan), D0 = 1 / b.size[0], D1 = 1 / b.size[1], up = mix(b.up[0], b.up[1], Math.abs(D0 - D1) < .3 ? k : cl((D0 - 1 / g(b.size)) / (D0 - D1))), dy = up - b.tall * b.lift, d = Math.sqrt(Math.max(D * D - dy * dy, (D * .35) ** 2)), a = g(b.az) * R, w = D * tan * .5625, s = g(b.side) * .55 * w, X = O[0] + Math.sin(a) * d, Z = O[2] + Math.cos(a) * d; return [X, O[1] + up, Z, O[0] - Math.cos(a) * s, O[1] + b.tall * b.lift, O[2] + Math.sin(a) * s, b.angle, 0]; };
  const raw = (t) => { let i = 0; while (i < B.length - 1 && t >= B[i + 1].at - (B[i + 1].cut || B[i + 1].soft ? 0 : B[i + 1].fly / 2)) i++; const b = B[i], q = pose(b, t); if (!i || b.cut || b.soft) return q; const u = (t - (b.at - b.fly / 2)) / b.fly; if (u >= 1) return q; const e = u < .5 ? 4 * u ** 3 : 1 - (2 - 2 * u) ** 3 / 2, p = pose(B[i - 1], t), way = Math.hypot(p[0] - q[0], p[2] - q[2]), o = p.map((v, j) => mix(v, q[j], e)); o[1] += way * .1 * Math.sin(Math.PI * e) * (way > 6 ? 1 : 0); return o; };
  const camera = (t) => { const c = raw(t); c[0] += .02 * Math.sin(t * 1.1); c[1] += .015 * Math.sin(t * 1.7 + 1); return c; }, now = (t) => { let i = 0; while (i < B.length - 1 && t >= B[i + 1].at) i++; return B[i]; };
  return {camera, speedBlur: (t) => streaks(camera, t, 5), focus: (t) => { const b = now(t), o = at(b, t); return [o[0], o[1] + b.tall * .6, o[2]]; }, blur: (t) => now(t).blur ?? (['face', 'thing'].includes(now(t).move) ? .8 : ['push', 'low', 'hold'].includes(now(t).move || 'push') ? .22 : 0), shadow: (t) => { const c = camera(t), o = at(now(t), t), d = Math.hypot(c[0] - o[0], c[1] - o[1], c[2] - o[2]); return {at: [o[0], 0, o[2]], half: Math.max(8, Math.min(55, d * 1.5))}; },
    CUTS: B.filter((b) => b.cut || b.soft).map((b) => b.at), dissolves: B.filter((b) => b.soft).map((b) => [b.at, b.soft === true ? .35 : b.soft]), turns: B.map((b) => b.at)}; }
// flat people always look towards the camera:  toCamera(mani, F.camera(t))
export const toCamera = (a, c, k = 1) => { a.rotation.y = Math.atan2(c[0] - a.position.x, c[2] - a.position.z) * k; };
// light, colour and haze that fit together. export const {light, look, haze} = LOOKS.golden
export const LOOKS = {
  golden: {light: {sun: 4.1, colour: '#ffd49a', dir: [-.62, .55, .42], hemi: ['#b4c2ee', '#a08078', 1.3], sky: ['#1553c8', '#4c9bf5', '#cfe2ff'], exposure: .98, env: .55}, look: {contrast: .3, colour: 1.16, edge: .45}, haze: {colour: '#8fb2ee', near: 24, far: 210}},
  noon:   {light: {sun: 4.4, colour: '#fff0d0', dir: [.35, .85, .4], hemi: ['#bcd2f8', '#a88a68', 1.3], sky: ['#0f56d0', '#46a0ff', '#d8ecff'], exposure: 1.0, env: .6}, look: {contrast: .32, colour: 1.18, edge: .4}, haze: {colour: '#a8ccf4', near: 30, far: 240}},
  heat:   {light: {sun: 4.6, colour: '#ffbe6a', dir: [-.3, .7, .5], hemi: ['#ffc898', '#8a5a50', 1.15], sky: ['#c8481c', '#ff9a3a', '#ffe0a0'], exposure: 1.0, env: .5}, look: {contrast: .34, colour: 1.14, edge: .5}, haze: {colour: '#ffb46a', near: 20, far: 170}},
  dusk:   {light: {sun: 3.6, colour: '#ff9a5a', dir: [.8, .28, .3], hemi: ['#a49ae0', '#7a5870', 1.15], sky: ['#1f2a78', '#a04a9a', '#ffae6a'], exposure: 1.1, env: .5}, look: {contrast: .28, colour: 1.18, edge: .5}, haze: {colour: '#c9789a', near: 20, far: 170}},
  night:  {light: {sun: 1.5, colour: '#9ab4ff', dir: [-.5, .6, .5], hemi: ['#4a62d8', '#2a2048', .85], sky: ['#050a28', '#0e1c52', '#2a3f8a'], exposure: 1.25, env: .4, stars: true}, look: {contrast: .18, colour: 1.2, edge: .5}, haze: {colour: '#1c2c66', near: 14, far: 120}},
  storm:  {light: {sun: 1.2, colour: '#cfe0ff', dir: [.3, .8, .5], hemi: ['#7f92b8', '#3a3a48', 1.2], sky: ['#1e2a40', '#4a5f80', '#9ab0c8'], exposure: 1.1, env: .5}, look: {contrast: .3, colour: 1.1, edge: .55}, haze: {colour: '#7c90ac', near: 12, far: 110}},
  room:   {light: {sun: 0, colour: '#fff', dir: [.3, .8, .5], hemi: ['#ffdcb0', '#4a3040', .42], sky: ['#2a4a80', '#5a7ab0', '#b0a0a0'], exposure: 1.1, env: .3}, look: {contrast: .26, colour: 1.16, edge: .55}, haze: null},
  roomNight: {light: {sun: 0, colour: '#fff', dir: [.3, .8, .5], hemi: ['#5a6ed8', '#2a2040', .55], sky: ['#050a28', '#0e1c52', '#2a3f8a'], exposure: 1.2, env: .22, stars: true}, look: {contrast: .2, colour: 1.18, edge: .55}, haze: null}};
