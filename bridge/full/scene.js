import {direct} from './director.js'; import {T, ss, keys, h} from './kit.js';
const {sin, cos, PI, max, min, abs} = Math, get = u => fetch(globalThis.FILM_FILE ? FILM_FILE('film/' + u) : new URL(u, import.meta.url)).then(r => r.json());
export async function scene(W) {
  const [caps, loud] = await Promise.all([get('caps.json'), get('loud.json')]), M = W.MOODS, st = W.own.gorge, D = st.userData.D;
  const mood = o => ({...M.day, ...o});
  const morning = mood({sun: 5.2, sunC: '#ffc484', sd: [.75, .38, -.25], fog: ['#e8a98c', 40, 330], sky: ['#ffc6a0', '#a8b4e8', '#2a4ea0'], wk: .28, sat: 1.2});
  const noon = mood({sun: 7, sunC: '#fff0c0', sd: [.25, .9, -.3], fog: ['#ffe2b0', 60, 380], sky: ['#fff0c8', '#bfe0f4', '#3f8fd8'], wk: .12, sat: 1.22});
  const danger = mood({sun: 5.5, sunC: '#ff8a50', sd: [.8, .3, -.2], fog: ['#b8483c', 25, 240], sky: ['#e8603c', '#8a2c4c', '#2c1038'], wk: .35, sat: 1.25});
  const night = mood({sun: 2.2, sunC: '#90acff', sd: [-.5, .6, -.4], fog: ['#1c2a58', 40, 300], sky: ['#35508c', '#182858', '#060a20'], wk: .15, sat: 1.1});
  const dusk = mood({sun: 5, sunC: '#ff9a5c', sd: [.85, .28, .1], fog: ['#c06a78', 50, 330], sky: ['#ffa068', '#b05c90', '#28245c'], wk: .3, sat: 1.22});
  const k = (f, a, b) => ss(a, b, f), lerpZ = (f, a, b, z0, z1) => z0 + (z1 - z0) * min(1, max(0, (f - a) / (b - a)));
  const cabZ = f => lerpZ(f, 0, 150, 26, -30), trainZ = f => f < 150 ? cabZ(f) : f < 1230 ? 46 : lerpZ(f, 1230, 1350, 4, -46);
  const rollZ = f => f < 1110 || f >= 1230 ? 0 : sin((f - 1110) / 17) * .14;
  const o = new T.Object3D;
  const step = (W, f) => {
    D.train.position.z = trainZ(f); D.train.visible = f >= 150; D.cab.visible = f < 150; D.loco.roll(26 - trainZ(f));
    if (f < 150) { const z = cabZ(f), eye = new T.Vector3(0, 4.6, z), at = new T.Vector3(0, -2.5, z - 42); D.cab.position.copy(eye); D.cab.lookAt(eye.clone().multiplyScalar(2).sub(at)); D.cab.position.y += (f % 16 < 2 ? .025 : 0) + sin(f * 1.7) * .005; }
    const close = f < 660 ? 0 : f < 1026 ? .137 * k(f, 675, 815) : .137 * (1 - k(f, 1030, 1095)), bend = f >= 840 && f < 1020 ? .75 * k(f, 885, 960) : 0; D.rails(close, bend);
    D.thermo.visible = f >= 480 && f < 840; D.level(f < 660 ? k(f, 500, 650) * .7 : .7 + .3 * k(f, 660, 800));
    D.shoe.position.z = rollZ(f); D.rollers.forEach(r => r.rotation.x = rollZ(f) / .22);
    for (let i = 0; i < 14; i++) { o.position.set(-30 + i * 2.6 + (f % 700) * .045, 2 + (i % 4) * 1.3, -80 - (i % 5) * 4); o.scale.set(1, .25 + .75 * abs(sin(f * .3 + i)), 1); o.rotation.set(0, PI / 2, 0); o.updateMatrix(); D.birds.setMatrixAt(i, o.matrix); } D.birds.instanceMatrix.needsUpdate = true; D.birds.visible = f < 840 || f >= 1110;
  };
  const rest = {L: h(-108, 262), R: h(108, 262)}, hop = (f, a, n = 14, up = .35) => f >= a && f < a + n ? sin((f - a) / n * PI) * up : 0;
  const at = (x, z, extra) => (f, wp) => { const e = extra ? extra(f) : [0, 0, 0]; return wp(new T.Vector3(x + e[0], -.1 + e[1], z + e[2])); };
  const eng = (root, K) => ({eng: {on: 'gorge', root, fig: keys(K)}});
  const shot = (f0, f1, m, K, cast, o2 = {}) => ({f0, f1, y: 1660, mood: m, blur: 1.2, r: 18, mid: [-.7, 0, -10], step, cam: {on: 'gorge', K}, cast, focus: 'eng', ...o2});
  const cam = (f, e, t, F) => [f, {e, t, F}];
  return direct(W, {caps, loud, shots: [
    shot(0, 150, morning, Array.from({length: 51}, (_, i) => cam(i * 3, [0, 4.6, cabZ(i * 3)], [0, -2.5, cabZ(i * 3) - 42], 940)), {}, {blur: .4, r: 70, mid: [0, 0, -30]}),
    shot(150, 330, morning, [cam(150, [.15, 1.3, -12.1], [-.84, .05, -10], 1450), cam(236, [-.2, 1.0, -11.4], [-.84, .08, -10], 1700), cam(272, [.1, 1.6, -14.2], [-1.15, 1.1, -9.4], 1750), cam(330, [.1, 1.55, -13.8], [-1.2, 1.15, -9.4], 1800)],
      eng(at(-1.65, -9.2), [[150, {...rest, eyes: 'half', mouth: 'flat', look: [.6, .8]}], [255, {a: 14, hd: [6, 14, 8], R: h(190, 250, 'point'), look: [.8, .9]}], [286, {eyes: 'wide', mouth: 'o', a: 3, hd: [0, 0, -8], look: [0, 0], R: h(120, 40, 'palm')}], [320, {eyes: 'squint', mouth: 'flat'}]])),
    shot(330, 480, morning, [cam(330, [-.9, 1.6, -13], [-1.55, 1.25, -9.2], 2000), cam(480, [-.5, 1.75, -13.8], [-1.4, 1.2, -9.2], 1850)],
      eng(at(-1.65, -9.2, f => [0, hop(f, 340), 0]), [[330, {...rest, eyes: 'squint', mouth: 'flat'}], [342, {eyes: 'wide', mouth: 'D', R: h(150, -40, 'palm'), L: h(-150, -40, 'palm'), a: -4}], [368, {mouth: 'smile', hd: [-10, 0, 7]}], [380, {hd: [10, 0, -7]}], [400, {hd: [0, 0, 0], eyes: 'half'}], [420, {R: h(170, -10, 'point'), L: h(-108, 262), eyes: 'open', mouth: 'open', a: 5}], [450, {mouth: 'smile', eyes: 'half', hd: [0, 8, 6]}]]), {blur: 2}),
    shot(480, 660, noon, [cam(480, [.3, 1.9, -15.2], [-.75, 1.2, -9], 1650), cam(660, [.1, 1.7, -13.8], [-.7, 1.25, -9], 1750)],
      eng(at(-1.65, -9.2), [[480, {...rest, eyes: 'squint', mouth: 'flat', look: [0, -.8], hd: [0, -12, 0]}], [515, {R: h(70, -90, 'palm'), a: -3}], [540, {R: h(-30, -90, 'palm')}], [565, {R: h(70, -90, 'palm'), mouth: 'o'}], [590, {R: h(170, 90, 'point'), look: [-.9, 0], hd: [-10, 4, 0], eyes: 'wide', mouth: 'open'}], [630, {L: h(-60, 120, 'palm'), eyes: 'squint', mouth: 'flat'}]])),
    shot(660, 840, noon, [cam(660, [.2, 1.45, -12.4], [-.84, .05, -10], 1500), cam(760, [-.25, .95, -11.3], [-.84, .08, -10], 1900), cam(840, [-.3, .9, -11.2], [-.84, .08, -10], 2000)], {}, {blur: 1.6, r: 14, focus: undefined}),
    shot(840, 1020, danger, [cam(840, [1.8, 3.4, -19], [-.3, .2, -9], 1500), cam(930, [.6, 3.0, -18], [-.4, .3, -9], 1550), cam(1020, [-.2, 2.6, -17], [-.6, .4, -9.5], 1600)],
      eng(at(-1.9, -8.6, f => [-.35 * k(f, 930, 945), hop(f, 930, 18, .6), 0]), [[840, {...rest, eyes: 'half', mouth: 'flat'}], [870, {R: h(120, 40, 'palm'), hd: [0, 0, -9], mouth: 'o'}], [928, {eyes: 'open', mouth: 'flat', look: [.7, .9]}], [938, {eyes: 'wide', mouth: 'D', L: h(-190, -80, 'palm'), R: h(190, -80, 'palm'), a: -9}], [975, {a: -5, mouth: 'o'}], [1005, {L: h(-60, -40, 'palm'), R: h(60, -40, 'palm'), eyes: 'squint'}]])),
    shot(1020, 1110, night, [cam(1020, [-.25, 1.1, -11.6], [-.84, .08, -10], 1650), cam(1110, [.2, 1.6, -12.8], [-.84, .05, -10], 1500)], {}, {blur: 1.6, r: 14, focus: undefined}),
    shot(1110, 1230, morning, [cam(1110, [8.5, .2, -7], [1.6, -1.1, 0], 1700), cam(1170, [6.4, -.5, -4.6], [1.9, -1.2, -.1], 1900), cam(1230, [5.6, -.6, -3.8], [1.9, -1.2, -.1], 2000)], {}, {blur: .8, r: 10, mid: [1.9, -1.2, 0], focus: undefined}),
    shot(1230, 1350, dusk, [cam(1230, [17, 5, -44], [0, -4, -20], 1000), cam(1350, [30, 12, -66], [-1, -11, -30], 950)],
      eng(at(-1.6, -38), [[1230, {...rest, eyes: 'half', mouth: 'smile'}], [1260, {R: h(190, -90, 'palm'), eyes: 'open'}], [1275, {R: h(120, -110, 'palm')}], [1290, {R: h(190, -90, 'palm')}], [1305, {R: h(120, -110, 'palm')}]]), {blur: .5, r: 50, mid: [0, -8, -36]})
  ]});
}
