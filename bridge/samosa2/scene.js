import {direct} from './director.js'; import {T, V, flow, num, ss} from './kit.js'; import {build, at} from './act.js'; import {DIM, wear} from './toon.js'; import {Act, MOVES} from './moves.js';
const {sin, cos, PI, min, max, abs, floor, hypot} = Math, get = u => fetch(globalThis.FILM_FILE ? FILM_FILE('film/' + u) : new URL(u, import.meta.url)).then(r => r.json()), lp = (a, b, u) => a + (b - a) * u, cl = (v, a = 0, b = 1) => max(a, min(b, v));
export async function scene(W) {
  const [caps, loud, B] = await Promise.all([get('caps.json'), get('loud.json'), get('timing.json')]), M = W.MOODS, D = W.own.street.userData.D;
  const C1 = (hz, ey, F, z, x = 0) => ({e: [x, ey, z], t: [x, ey - 10 * (.5 - hz) * 1920 / F, z - 10], F});
  const eyeOf = (KK, f) => { const k = flow(KK, f), e = V(...k.e), w = V(...k.t).sub(e).normalize(), r = w.clone().cross(V(0, 1, 0)).normalize(), u = r.clone().cross(w).normalize(); return {e, w, r, u, F: k.F}; }, sp = (KK, f, sx, sy, dv) => { const c = eyeOf(KK, f); return c.e.clone().addScaledVector(c.w, dv).addScaledVector(c.r, (sx - .5) * 1080 * dv / c.F).addScaledVector(c.u, (.5 - sy) * 1920 * dv / c.F); };
  const STAND_ = {c: [0, -290], a: 0, sq: 1, hd: [0, 0, 0], L: {p: [0, 0], g: [0, 0], w: 0, r: 0, ek: 0}, R: {p: [0, 0], g: [0, 0], w: 0, r: 0, ek: 0}, fl: [0, 0, 0], fr: [0, 0, 0], pan: 10}, NUM = ['h', 'hip', 'L', 'R', 'fl', 'fr', 'bow', 'hat', 'puff', 'shoe', 'Lr', 'Rr', 'eL', 'eR', 'thin', 'lx', 'turn', 'look', 'browA', 'browL', 'heat', 'd', 'll', 'sq'], WORD = ['eyes', 'mouth', 'hL', 'hR', 'kl', 'kr', 'nolegs', 'spark', 'brow', 'refl', 'wet'];
  const jo = (n, KK, K, o = {}) => { let st = {bow: 0, puff: 0, turn: 0, look: [0, 0], browA: 0, browL: 0, heat: 0, sq: 1, eyes: 'half', mouth: 'flat'}; const T_ = {}, W_ = []; for (const [f, q] of K) { st = {...st, ...q}; for (const k of NUM) if (st[k] !== undefined && (q[k] !== undefined || !T_[k])) (T_[k] ||= []).push([f, [].concat(st[k])]); W_.push([f, Object.fromEntries(WORD.map(w => [w, st[w]]))]); }
    // a value holds until the key before its next change
    const F = {}; for (const k in T_) { const L = T_[k], E = []; L.forEach(([f, v], i) => { if (i) { const pf = K.map(q => q[0]).filter(q => q < f).at(-1); if (pf > L[i - 1][0]) E.push([pf, L[i - 1][1]]); } E.push([f, v]); }); F[k] = E.length > 1 ? num(E) : () => E[0][1]; }
    const val = (k, f) => { const v = F[k]?.(f); return v && (v.length === 1 ? v[0] : v); };
    const solve = f => { const h = val('h', f), R = h[2], c = eyeOf(KK, f), g = o.rel || o.at; let pos, k; if (o.at) { const p = o.at(f), e = p.clone().sub(c.e), dv = e.dot(c.w); k = o.size ?? .0033; pos = p.clone().addScaledVector(c.r, h[0] * k).addScaledVector(c.u, -h[1] * k); } else { let dv = o.d ? (typeof o.d === 'function' ? o.d(f) : o.d) : 0; if (!dv) { const a = val('fl', f), b = val('fr', f), sy = g ? h[1] + max(a[1], b[1]) * R / 100 / 1920 : max(a[1], b[1]), q = c.w.clone().addScaledVector(c.u, (.5 - sy) * 1920 / c.F); dv = ((o.gy || 0) - c.e.y) / q.y; } k = R * dv / (100 * c.F); pos = sp(KK, f, h[0], h[1], dv); } const cv = p => p && (g ? p : [(p[0] - h[0]) * 108000 / R, (p[1] - h[1]) * 192000 / R, ...p.slice(2)]); const hz = pos.clone().sub(c.e), dH = hz.dot(c.w), px = k * c.F / dH, hx = hz.dot(c.r) / dH * c.F, hy = hz.dot(c.u) / dH * c.F, tie = {}, dep = {...(typeof o.dep === 'function' ? o.dep(f) : o.dep)}; const wd = W_.filter(q => q[0] <= f).at(-1)?.[1] || {}; for (const q of o.on || []) { const w = ss(q.f0 - 3, q.f0, f) * (1 - ss(q.f1, q.f1 + 3, f)); if (w <= 0) continue; const e = q.at(f).sub(c.e), dv = e.dot(c.w), rr = val(q.h + 'r', f), kn = wd['h' + q.h]?.k, off = kn === 'grab' ? 26 : 0, X = (e.dot(c.r) / dv * c.F - hx) / px + off * cos((rr || 0) * PI / 180), Y = -(e.dot(c.u) / dv * c.F - hy) / px + off * sin((rr || 0) * PI / 180); tie[q.h] = [X, Y, w]; const D_ = dH - dv + (q.lift ?? .05), key = wd['h' + q.h]?.z === 2 ? 'h' + q.h : q.h; dep[key] = lp(dep[key] ?? o.front ?? .16, D_, w); }
      const hand_ = (n) => { const a = cv(val(n, f)), t = tie[n]; return t && a ? [lp(a[0], t[0], t[2]), lp(a[1], t[1], t[2])] : a; };
      return {pos, J: {dep, thin: val('thin', f), k, gy: o.gy || 0, tilt: h[3] || 0, hip: cv(val('hip', f)), L: hand_('L'), R: hand_('R'), fl: cv(val('fl', f)), fr: cv(val('fr', f)), bow: val('bow', f), hat: val('hat', f), puff: val('puff', f), shoe: val('shoe', f), Lr: val('Lr', f), Rr: val('Rr', f), eL: val('eL', f), eR: val('eR', f), ll: val('ll', f)}}; };
    return {done: 1, still: 1, up: 0, front: o.front, ...o.x, root: (f, wp) => wp(solve(f).pos), pose: f => { const w = W_.filter(q => q[0] <= f).at(-1) || W_[0]; return {...structuredClone(STAND_), ...w[1], turn: val('turn', f), look: val('look', f), browA: val('browA', f), browL: val('browL', f), heat: val('heat', f), sq: val('sq', f), lx: val('lx', f), ...DIM[n], J: solve(f).J}; }}; };
  const KB = .0027, HS = {old: 540, eng: 610, cut: 540}, hk = (k, z = 1) => ({k, z}), rk = q => /^(old|cut)/.test(q) ? 'old' : q;
  const ST = {old: {hip: [0, 316], L: [-130, 290], R: [130, 290], eL: 16, eR: 16, fl: [-52, 540, 0], fr: [52, 540, 0]}, eng: {hip: [0, 404], L: [-104, 340], R: [104, 340], eL: 12, eR: 12, fl: [-42, 610, 0], fr: [42, 610, 0]}, baker: {hip: [0, 300], L: [-120, 180], R: [120, 180], nolegs: 1}};
  const man = (n, KK, pos, K, o = {}) => { const m = rk(n); K[0][1] = {h: [0, 0, 100, 0], ...ST[m], ...K[0][1]}; for (const q of K) if (q[1].t !== undefined) { const p = q[1].d || [0, 0]; q[1].h = [p[0], p[1], 100, q[1].t]; delete q[1].t; delete q[1].d; } const pf = typeof pos === 'function' ? pos : () => pos, hh = o.hh ?? (HS[m] || 540) * KB; return jo(n, KK, K, {rel: 1, at: f => { const p = pf(f); return V(p[0], (p[2] || 0) + hh, p[1]); }, size: o.k ?? KB, front: .16, ...o}); };
  // ---- one hour: late evening, warm gold against violet. The office at the same hour
  const gold = {...M.day, sun: 5.0, sunC: '#ffc070', sd: [.35, .42, .84], hemi: 1.7, hs: '#b0a0c8', hg: '#6a4c34', env: .38, wk: .2, fog: ['#eab070', 24, 150], sky: ['#ffd488', '#e0a080', '#6c74a8'], cloud: '#f0c0a8', co: .7, sat: .84};
  const dusk = {...gold, sun: 4.0, sunC: '#ff9458', hemi: 1.9, hs: '#8a7cc0', fog: ['#c47868', 18, 120], sky: ['#ffa870', '#a06090', '#343474'], cloud: '#9a78a8', sat: .86};
  const room = {...gold, sun: 3.4, sd: [.5, .6, .62], wk: .1};
  const MZ = -.72, MX = -1.15, BX = .62, BZ = .66;
  const S = n => B[n][0], E = n => B[n][1], N = n => E(n) - S(n);
  // ---- acting: action, effort, emotion, speed, body
  const boy = (a, x = BX, o = {}) => new Act(a, {kind: 'cut', x, z: BZ, start: {turn: -24, look: [-.7, 0], ...o}});
  const mas = (a, o = {}) => new Act(a, {kind: 'baker', x: MX, z: MZ, start: {turn: 18, look: [.7, 0], L: [-190, 172], R: [126, 172], hL: 'fist', hR: 'palm', ...o}});
  const ins = a => new Act(a, {kind: 'oldc', x: -.05, z: -.05, start: {L: [-140, 188], R: [86, 22], hR: 'fist', hL: 'palm', eyes: 'mad', turn: -10}});
  const MOUTH = ['D', 'd', 'o', 'D', 'flat', 'd', 'D', 'o'];
  const fill = (m, f) => Math.max(0, f - m.f);
  const talk = (m, n, pose = {}) => { if (n <= 0) return m; const t0 = m.s.t; return m.run(n, (i, s) => { s.mouth = i > n - 3 ? 'flat' : MOUTH[floor(i / 3) % 8]; s.t = t0 + 2.2 * sin(i / 8 * PI) * min(1, i / 6) * min(1, (n - i) / 5); }); };
  const stir = (m, n) => m.run(n, (i, s) => { s.L = [-190 + 22 * sin(i / 7 * PI), 172 + 14 * cos(i / 7 * PI)]; s.t = 1.4 * sin(i / 14 * PI); });
  // one beat: the two people's whole timeline, then the looks into it
  const ACTS = {};
  // hook: a flash of the end. He runs, the jeep behind
  const RUN0 = 46;
  { const a = S('hook'), m = boy(a, 2.3, {turn: -66, eyes: 'wide', mouth: 'open', look: [-.8, 0]}); MOVES.run(m, RUN0, {dir: -1});
    const b = boy(a + RUN0, BX + .5); b.to(10, {R: [-190, 140], eR: 10, look: [-1, .2], turn: -34}, 'punch', {hR: 'point', eyes: 'squint', mouth: 'smirk'}).hold(12).to(14, {R: [40, 250], L: [-30, 250], eL: 50, eR: 50, look: [-.3, .9], turn: -8}, 'glide', {hR: 'palm', hL: 'palm', mouth: 'smile', eyes: 'half'}).hold(fill(b, E('hook')));
    ACTS.hook = {m: [mas(a, {mouth: 'smile', eyes: 'open'})], b: [m, b]}; stir(ACTS.hook.m[0], N('hook')); }
  { const a = S('boast'), b = boy(a), m = mas(a); stir(m, 30); m.to(8, {look: [1, -.2], turn: 26, t: -4}, 'dab', {eyes: 'wide', mouth: 'o'}).hold(fill(m, E('boast')));
    b.to(12, {L: [-44, 190], eL: 62, t: -8, d: [6, -4], turn: -10, look: [-.6, -.3]}, 'punch', {eyes: 'mad', mouth: 'open', hL: 'palm'}); talk(b, 46); b.to(11, {L: [-198, 120], eL: 8, turn: -36, t: -3, look: [-1, .3]}, 'punch', {hL: 'point', eyes: 'wide'}); talk(b, fill(b, E('boast')) - 4); b.hold(fill(b, E('boast'))); ACTS.boast = {m: [m], b: [b]}; }
  { const a = S('tease'), b = boy(a, BX, {eyes: 'half', mouth: 'smirk'}), m = mas(a); stir(m, N('tease'));
    b.to(16, {L: [-60, 270], R: [110, 230], eR: 40, t: -10, turn: 6, look: [.2, -.3]}, 'glide', {eyes: 'closed', mouth: 'smirk'}).hold(20).to(9, {look: [-.2, 1], t: 8, d: [0, 8], R: [70, 270]}, 'dab', {eyes: 'open', mouth: 'o'}).hold(14).to(12, {look: [-1, .1], turn: -40, t: -12, d: [-10, -6], L: [-120, 40], R: [120, 40], eL: 40, eR: 40}, 'slash', {eyes: 'wide', mouth: 'D', hL: 'palm', hR: 'palm'}).hold(14);
    MOVES.tiptoe(b, 36, {dir: 1}); b.to(10, {L: [-128, 288], R: [128, 288], turn: -10}, 'glide', {eyes: 'open', mouth: 'worry'}).hold(fill(b, E('tease'))); ACTS.tease = {m: [m], b: [b]}; }
  { const a = S('pocket'), b = boy(a, 1.0, {turn: 0, look: [0, .9], mouth: 'flat', eyes: 'open'}), m = mas(a); stir(m, N('pocket'));
    b.to(8, {L: [-52, 302], R: [52, 302], eL: 44, eR: 44, t: 4, d: [0, 8]}, 'press').hold(6); for (let i = 0; i < 2; i++) b.to(6, {L: [-74, 316], R: [38, 290]}, 'flick').to(6, {L: [-40, 286], R: [76, 316]}, 'flick');
    b.to(8, {L: [-128, 260], R: [128, 260], eL: 30, eR: 30, look: [0, 0]}, 'slash', {hL: 'palm', hR: 'palm', mouth: 'worry'}).hold(10).to(10, {L: [-18, 238], R: [26, 262], t: 12, d: [6, 14], look: [0, .8]}, 'wring', {eyes: 'closed', mouth: 'grit'});
    b.run(fill(b, E('pocket')), (i, s) => { s.L = [-18 + 34 * sin(i / 7 * PI), 244 + 16 * cos(i / 7 * PI)]; }); ACTS.pocket = {m: [m], b: [b]}; }
  { const a = S('dress'), b = boy(a, BX, {turn: 0, look: [0, 0], eyes: 'half', mouth: 'flat', t: 12, d: [6, 12]}), m = mas(a); stir(m, N('dress'));
    b.to(12, {t: -2, d: [0, -4], L: [-36, 132], R: [36, 132], eL: 70, eR: 70}, 'glide', {hL: 'fist', hR: 'fist'}).to(5, {L: [-58, 128], R: [58, 128]}, 'flick').to(5, {L: [-30, 134], R: [30, 134]}, 'flick').hold(12);
    b.to(10, {R: [74, 18], eR: 60, L: [-128, 288]}, 'glide').to(8, {R: [52, 6], look: [0, .1]}, 'dab').hold(12).to(12, {R: [96, 276], L: [-96, 276], eL: 50, eR: 50, t: -8, d: [0, -10], turn: -12}, 'punch', {eyes: 'mad', mouth: 'smirk'}).hold(12).to(9, {look: [-1, 0], turn: -34}, 'press').hold(fill(b, E('dress'))); ACTS.dress = {m: [m], b: [b]}; }
  { const a = S('order'), b = boy(a, 1.5, {turn: -66, eyes: 'mad'}), m = mas(a); MOVES.walk(b, 24, {dir: -1, S: 40}); b.to(8, {L: [-196, 150], eL: 8, turn: -34, t: -4, look: [-1, .5]}, 'punch', {hL: 'point', mouth: 'open'}); talk(b, fill(b, E('order'))); stir(m, 26); m.to(8, {look: [1, .1], turn: 28, L: [-150, 200]}, 'dab', {eyes: 'open', mouth: 'o'}).hold(fill(m, E('order'))); ACTS.order = {m: [m], b: [b]}; }
  { const a = S('oil'), b = boy(a), m = mas(a, {eyes: 'half'}); b.to(14, {L: [-60, 40], eL: 58, turn: -30, t: -10, d: [-8, 0], look: [-.9, .7]}, 'glide', {eyes: 'squint', mouth: 'worry', hL: 'palm'}); talk(b, 36); b.to(10, {L: [-190, 170], eL: 10, t: 4}, 'punch', {hL: 'point'}).hold(fill(b, E('oil')));
    stir(m, 18); m.to(12, {look: [-1, .8], turn: -26, t: -5}, 'press', {eyes: 'open'}).hold(16).to(12, {look: [1, 0], turn: 24, t: 4}, 'press', {mouth: 'flat', eyes: 'half'}).hold(fill(m, E('oil'))); ACTS.oil = {m: [m], b: [b]}; }
  { const a = S('three'), b = boy(a), m = mas(a); b.to(10, {R: [132, 60], eR: 40, L: [-96, 276], turn: -10, look: [-.8, 0]}, 'flick', {eyes: 'mad', mouth: 'open', hR: 'palm'}); talk(b, 26); b.to(9, {R: [96, 20], t: -9}, 'punch', {eyes: 'wide'}); talk(b, 24); b.to(9, {L: [-190, 150], R: [110, 250], eL: 10, t: 2}, 'punch', {hL: 'point'}); talk(b, fill(b, E('three'))); stir(m, 40); m.to(10, {look: [1, -.3], turn: 28, t: -6}, 'dab', {eyes: 'wide', mouth: 'o'}).hold(fill(m, E('three'))); ACTS.three = {m: [m], b: [b]}; }
  // serve: the master pushes the plate along the counter to the boy's hand
  { const a = S('serve'), b = boy(a, BX, {eyes: 'half', mouth: 'smirk'}), m = mas(a, {mouth: 'smile', eyes: 'closed'}); m.to(8, {R: [96, 160], turn: 30, t: 4}, 'glide').to(26, {R: [208, 168], eR: 6, t: 12, d: [20, 6], look: [1, .6]}, 'glide', {eyes: 'half', hR: 'palm'}).hold(14).to(16, {R: [126, 172], t: 0, d: [0, 0], look: [.7, 0]}, 'glide', {mouth: 'laugh', eyes: 'closed'}).hold(fill(m, E('serve')));
    b.to(14, {L: [-70, 150], R: [70, 150], eL: 60, eR: 60, look: [-.6, .2]}, 'glide').hold(12).to(14, {L: [-168, 196], eL: 20, look: [-1, .9], t: -4}, 'glide', {hL: 'palm', mouth: 'smile', eyes: 'wide'}).hold(fill(b, E('serve'))); ACTS.serve = {m: [m], b: [b]}; }
  const PLATEHAND = {L: [-120, 196], eL: 40, hL: 'palm'};
  { const a = S('eat'), b = boy(a, BX, {...PLATEHAND, turn: -12, look: [-.3, .8], mouth: 'smile', eyes: 'wide'}), m = mas(a, {mouth: 'smile'}); stir(m, N('eat'));
    b.to(8, {R: [-88, 190], eR: 60}, 'dab').to(10, {R: [18, 66], eR: 74, look: [0, .3], t: -4}, 'dab', {mouth: 'open'}).hold(4); for (let i = 0; i < 3; i++) { b.to(7, {R: [44, 190], t: 5, look: [.1, .9]}, 'glide', {mouth: 'd', eyes: 'closed'}); b.run(8, (k, s) => { s.mouth = floor(k / 2) % 2 ? 'flat' : 'd'; }); if (i < 2) b.to(8, {R: [18, 68], t: -4}, 'dab', {mouth: 'open', eyes: 'squint'}); } b.to(8, {look: [-.8, 0], turn: -26}, 'glide', {eyes: 'half'}); talk(b, fill(b, E('eat'))); ACTS.eat = {m: [m], b: [b]}; }
  { const a = S('threat'), b = boy(a, BX, {...PLATEHAND, eyes: 'half'}), m = mas(a, {mouth: 'smile'}); stir(m, 30); m.to(12, {look: [1, .1], turn: 24}, 'press', {eyes: 'open', mouth: 'flat'}).hold(fill(m, E('threat')));
    b.to(10, {R: [-60, 40], t: -8, turn: -30, look: [-1, .2]}, 'punch', {hR: 'point', eyes: 'mad', mouth: 'open'}); talk(b, 34); b.to(10, {R: [110, 120], eR: 30, t: 6, d: [-10, 0]}, 'slash', {hR: 'palm'}); talk(b, fill(b, E('threat'))); ACTS.threat = {m: [m], b: [b]}; }
  // silent: ladle down, phone out. Nothing fast
  { const a = S('silent'), b = boy(a, BX, {...PLATEHAND, R: [40, 190], eyes: 'closed', mouth: 'smile'}), m = mas(a, {eyes: 'half', mouth: 'flat'});
    b.run(fill(b, E('silent') - 26), (i, s) => { s.mouth = floor(i / 6) % 2 ? 'flat' : 'd'; s.R = [40 + 6 * sin(i / 11 * PI), 190 - 16 * abs(sin(i / 22 * PI))]; }); b.to(8, {look: [-1, 0], turn: -30}, 'dab', {eyes: 'open', mouth: 'flat'}).hold(fill(b, E('silent')));
    m.hold(36).to(30, {L: [-150, 172], t: -2, look: [-.8, .9], turn: -8}, 'press').hold(10).to(18, {L: [-126, 172], R: [36, 230], look: [0, 1], turn: 6}, 'press', {hL: 'palm', hR: 'fist'}).hold(14).to(16, {R: [88, 24], eR: 62, look: [1, 0], turn: 22, t: -3}, 'press').hold(fill(m, E('silent'))); ACTS.silent = {m: [m], b: [b]}; }
  { const a = S('call'), b = boy(a, BX, {...PLATEHAND, R: [40, 190], look: [-1, 0], turn: -30, eyes: 'open'}), m = mas(a, {R: [88, 24], eR: 62, L: [-126, 172], hL: 'palm', turn: 22, look: [1, 0]});
    talk(m, 40); m.to(9, {L: [-170, 90], eL: 40, turn: 30, t: 5}, 'flick'); talk(m, 40); m.to(9, {L: [64, 150], eL: 70, turn: 40, t: 8, d: [8, 0], look: [1, .2]}, 'punch', {hL: 'point', eyes: 'mad'}); talk(m, 40); m.to(10, {L: [-126, 172], eL: 16, turn: 16, t: 0, d: [0, 0]}, 'glide', {hL: 'palm', eyes: 'half'}); talk(m, fill(m, E('call')));
    b.hold(60).to(8, {t: -6, d: [-4, -4]}, 'dab', {eyes: 'wide', mouth: 'o'}).hold(30).to(14, {R: [96, 240], look: [-1, .2], t: 4}, 'wring', {mouth: 'worry', wet: 1}).hold(fill(b, E('call'))); ACTS.call = {m: [m], b: [b]}; }
  const INS = {};
  { const q = ins(S('insp1')); talk(q, 34); q.to(8, {L: [-176, 10], eL: 30, t: -7}, 'press', {mouth: 'grit'}).to(5, {L: [-136, 190], eL: 10, t: 9, d: [0, 10]}, 'slash', {mouth: 'D', eyes: 'wide'}); talk(q, fill(q, E('insp1'))); INS.insp1 = [q];
    const r = ins(S('insp2')); r.to(10, {L: [-60, 150], eL: 70, turn: 6, t: -4}, 'flick', {hL: 'point', eyes: 'wide'}); talk(r, 40); r.to(9, {L: [-200, 80], eL: 10, turn: -30, t: 5, d: [-10, 0]}, 'punch', {eyes: 'mad'}); talk(r, fill(r, E('insp2'))); INS.insp2 = [r];
    const s = ins(S('insp3')); s.to(12, {low: -26, L: [-176, -40], eL: 30, t: -8, d: [0, -10]}, 'slash', {hL: 'fist', mouth: 'grit'}); talk(s, 30); s.to(7, {L: [-130, 190], t: 10, d: [0, 12]}, 'slash'); talk(s, 20); s.to(9, {L: [-204, 40], eL: 8, turn: -26, t: -3, d: [0, 0]}, 'punch', {hL: 'point'}); talk(s, fill(s, E('insp3'))); INS.insp3 = [s]; }
  // react: freezes, chokes, the cup falls
  { const a = S('react'), b = boy(a, BX, {L: [-128, 270], R: [70, 180], eR: 50, hR: 'fist', look: [-1, 0], turn: -30, eyes: 'open', mouth: 'd'}), m = mas(a, {R: [126, 172], mouth: 'smile', turn: 28, look: [1, 0]});
    b.hold(26).to(6, {t: -10, d: [-6, -10], R: [104, 150], L: [-110, 60], eL: 40}, 'dab', {eyes: 'wide', mouth: 'o', hL: 'palm'}).hold(22); b.to(7, {R: [150, 250], eR: 20}, 'slash', {hR: 'palm'}).to(8, {L: [-22, 130], R: [28, 140], eL: 70, eR: 70, t: 14, d: [4, 20], look: [0, .9]}, 'slash', {mouth: 'grit', eyes: 'closed'});
    for (let i = 0; i < 4; i++) b.to(5, {t: 22, d: [8, 32], low: 14}, 'slash', {mouth: 'D', eyes: 'closed', wet: 1}).to(8, {t: 8, d: [2, 14], low: 0}, 'glide', {mouth: 'grit', eyes: 'squint'}); b.to(8, {look: [1, 0], turn: 30, t: 0}, 'dab', {eyes: 'wide', mouth: 'open'}).hold(fill(b, E('react')));
    m.hold(70).to(14, {L: [-150, 130], eL: 50, t: -6}, 'press', {eyes: 'mad', mouth: 'smile', hL: 'fist'}).hold(fill(m, E('react'))); ACTS.react = {m: [m], b: [b]}; }
  { const a = S('flee'), b = boy(a, BX, {turn: 40, eyes: 'wide', mouth: 'open', look: [1, 0]}), m = mas(a, {mouth: 'grit', eyes: 'mad', L: [-150, 120]});
    b.to(9, {t: -14, d: [-10, 4], low: 26, L: [-170, 160], R: [80, 200]}, 'press'); b.to(4, {low: 0}, 'dab'); MOVES.run(b, 56); b.hold(fill(b, E('flee')));
    m.hold(14).to(9, {L: [-120, -40], eL: 40, turn: 44, t: 8, look: [1, 0]}, 'slash', {mouth: 'open'}); talk(m, fill(m, E('flee'))); ACTS.flee = {m: [m], b: [b]}; }
  { const a = S('end'), m = mas(a, {mouth: 'smile', eyes: 'closed', turn: 8, look: [0, 0]}); m.to(10, {t: -8, L: [-60, 220], R: [50, 225], eL: 66, eR: 66}, 'slash', {mouth: 'laugh'}); m.run(20, (i, s) => { s.t = -8 + 5 * sin(i / 4 * PI); }); m.to(11, {R: [150, 40], eR: 8, t: 4, turn: 0, look: [0, 0]}, 'punch', {hR: 'point', eyes: 'open', mouth: 'open'}); talk(m, fill(m, E('end'))); ACTS.end = {m: [m], b: []}; }
  // ---- things in hands, on the counter, on the ground
  const put = (q, p, r = [0, 0, 0], s = 1) => { q.visible = true; q.position.set(...p); q.rotation.set(...r); q.scale.setScalar(s); };
  const samosas = (p, n) => D.samosa.forEach((q, i) => { if (i < n) put(q, [p[0] + (i - 1) * .1, p[1] + .075, p[2] + (i % 2) * .02], [0, i, 0]); });
  const boyAt = (n, f) => ACTS[n].b.findLast(q => f >= q.f0), masAt = n => ACTS[n].m[0];
  const steam = [];
  for (let i = 0; i < 14; i++) { const q = new T.Mesh(new T.SphereGeometry(.05, 10, 8), new T.MeshBasicMaterial({color: '#fff6ea', transparent: true, opacity: .2, depthWrite: false})); W.own.street.add(q); steam.push(q); }
  const birds = []; for (let i = 0; i < 4; i++) { const g = new T.Group; for (const s of [-1, 1]) { const w = new T.Mesh(new T.BoxGeometry(.3, .025, .08), new T.MeshBasicMaterial({color: '#2a2030'})); w.position.x = s * .14; g.add(w); } W.own.street.add(g); birds.push(g); }
  const stepFor = n => (W, f) => {
    wear({pant: 1, boots: 1, shirt: 1, swoop: 1, specs: n === 'hook' && f < S('hook') + RUN0 || f >= S('dress') + 52 ? 1 : 0});
    for (const q of [...D.samosa, D.plate, D.cup, D.ladle, D.phone]) q.visible = false;
    D.puddle.visible = n === 'react' && f >= S('react') + 72 || n === 'flee' || n === 'end';
    steam.forEach((q, i) => { const u = ((f + i * 9) % 42) / 42, src = i % 2 ? [-2.25, 1.33, 0] : [-1.62, 1.3, -.08]; q.position.set(src[0] + sin(u * 5 + i) * .07, src[1] + u * .6, src[2]); q.scale.setScalar(.5 + u * 1.4); q.material.opacity = .24 * (1 - u); });
    birds.forEach((g, i) => { g.position.set(-8 + ((f * .035 + i * 4.3) % 18), 4.6 + i * .5 + .2 * sin(f / 9 + i), -9); g.children.forEach((w, k) => { w.rotation.z = (k ? 1 : -1) * .5 * sin(f / 3 + i); }); });
    // jeep: behind him in the flash, again at the end
    D.jeep.visible = false;
    if (n === 'hook' && f < S('hook') + RUN0) put(D.jeep, [lp(5.4, 2.7, (f - S('hook')) / RUN0), 0, 1.1]);
    if (n === 'flee' && f > S('flee') + 60) put(D.jeep, [lp(-9, -3.4, ss(S('flee') + 60, E('flee'), f)), 0, 3.4]);
    if (n === 'end') put(D.jeep, [lp(-3.4, -2.2, ss(S('end'), S('end') + 30, f)), 0, 3.4]);
    if (ACTS[n]) {
      const m = masAt(n), b = boyAt(n, f), st = m.at(f);
      // ladle: in his hand; laid on the counter in the pause
      const down = n === 'silent' ? f >= S('silent') + 66 : ['call', 'react', 'flee', 'end'].includes(n);
      if (down) put(D.ladle, [-1.5, 1.04, .22], [0, 0, -PI / 2]);
      else { const h = m.spot(f, 'L', 0, 0, .22), th = 2.35; put(D.ladle, [h[0] + sin(th) * .2, h[1] - cos(th) * .2, h[2]], [0, 0, th]); }
      if (n === 'call' || n === 'silent' && f >= S('silent') + 90) put(D.phone, m.spot(f, 'R', 34, -4, .24), [0, 0, -.22], .8);
      if (n === 'serve') { const u = f - S('serve'); const p = u < 8 ? [-.62, 1.035, .08] : u < 34 ? [m.spot(f, 'R', 40, 0, .2)[0], 1.035, .08] : [lp(-.45, -.02, ss(34, 46, u)), 1.035, lp(.08, .2, ss(34, 46, u))];
        if (u >= 52 && b) { const h = b.spot(f, 'L', 0, -18, .3), k = ss(52, 62, u); p[0] = lp(p[0], h[0], k); p[1] = lp(p[1], h[1], k); p[2] = lp(p[2], h[2], k); } put(D.plate, p); samosas(p, 3); put(D.cup, [-.3 + .0 * u, 1.075, -.12]); }
      if (b && ['eat', 'threat', 'silent', 'call'].includes(n)) { const p = b.spot(f, 'L', -4, -18, .3); put(D.plate, p); const s = b.at(f), k = f - S('eat'); samosas(p, n === 'eat' ? (k < 18 ? 3 : 2) : n === 'threat' ? 2 : 1);
        const holds = n === 'eat' && k >= 8 && k < 66 || n === 'silent'; if (holds) put(D.samosa[2], b.spot(f, 'R', 0, -16, .36), [.2, .6, .4], n === 'silent' || k > 30 ? .72 : 1); if (n !== 'eat') put(D.cup, [-.3, 1.075, -.12]); }
      if (n === 'react' && b) { const k = f - S('react'), h = b.spot(f, 'R', 0, -14, .28); if (k < 54) put(D.cup, h); else { const u = min(1, (k - 54) / 18), h0 = b.spot(S('react') + 54, 'R', 0, -14, .28); put(D.cup, [h0[0] + .25 * u, max(.07, h0[1] * (1 - u * u)), h0[2] + .1 * u], [0, 0, -1.5 * u]); }
        put(D.plate, [-.05, 1.035, .2]); samosas([-.05, 1.035, .2], 1); }
    }
    const pop = (q, a, len, x, y, z, s = 1) => { const u = f - a; if (u < 0 || u >= len) return; q.visible = true; const k = min(1, u / 5); q.position.set(x, y, z); q.scale.setScalar(s * (k < 1 ? .4 + .75 * k : 1 + .04 * sin(f * .8))); q.lookAt(W.camera ? W.camera.position : new T.Vector3(x, y, z + 9)); };
    for (const q of [...Object.values(D.w), D.zero, D.rats, D.sub]) q.visible = false;
    if (n === 'hook') pop(D.w.free, S('hook') + 92, 34, 1.15, 2.2, .5, .7);
    if (n === 'boast') pop(D.w.chem, S('boast') + 72, 45, -.55, 2.25, .1, .75);
    if (n === 'tease') pop(D.w.q, S('tease') + 68, 34, 1.3, 2.2, .7, .6);
    if (n === 'pocket') { pop(D.zero, S('pocket') + 42, 30, 1.55, 2.0, .8, .55); pop(D.rats, S('pocket') + 76, 40, .45, 1.15, 1.0, .55); }
    if (n === 'eat') pop(D.w.yum, S('eat') + 34, 36, 1.15, 2.15, .7, .75);
    if (n === 'call') pop(D.w.ring, S('call') + 1, 24, -.65, 2.2, .3, .7);
    if (n === 'react') pop(D.w.gulp, S('react') + 74, 60, 1.15, 2.15, .7, .7);
    if (n === 'flee') pop(D.w.zoom, S('flee') + 16, 34, 1.6, 2.15, .7, .7);
    if (n === 'end') pop(D.sub, S('end') + 34, 99, -.75, 2.45, .6, .8);
  };
  // ---- the looks. [share of the beat, what, from-F, to-F]
  const C = (e, t, F) => ({e, t, F});
  const V0 = {two: [[-.2, 1.62, 6.6], [-.2, 1.34, 0]], wide: [[.3, 2.1, 9.6], [.2, 1.35, -.6]], boy: [[.5, 1.5, 4.7], [.62, 1.38, .66]], boyL: [[1.5, 1.45, 4.4], [.58, 1.35, .66]], face: [[.55, 1.48, 3.6], [.62, 1.46, .66]], low: [[1.5, .42, 4.8], [.7, .72, .66]], full: [[.9, 1.25, 7.2], [.7, .98, .5]], mas: [[-.5, 1.6, 3.9], [-1.15, 1.42, -.72]], masF: [[-.9, 1.55, 2.9], [-1.14, 1.47, -.72]], masW: [[-2.4, 1.8, 4.8], [-1.35, 1.25, -.4]], top: [[-.1, 3.5, 1.7], [-.1, 1.0, .1]], topS: [[-.6, 3.4, 1.8], [-.7, 1.0, .0]], run: [[.9, 1.3, 6.3], [1.1, 1.05, .9]], gali: [[2.6, 1.7, 6.6], [3.5, 1.15, -.6]], end: [[.1, 2.3, 8.4], [-.9, 1.3, .1]], sign: [[-1.0, 1.7, 7.4], [-.9, 1.85, -.2]]};
  const LOOKS = {hook: [['run', 1500, 1650, 0], ['wide', 1600, 1750, 46], ['boy', 2050, 2200, 80], ['top', 2100, 2400, 106]],
    boast: [['boy', 2100, 2250, 0], ['two', 1750, 1850, .24], ['face', 2100, 2250, .46], ['mas', 1900, 2050, .66], ['boyL', 2000, 2150, .82]],
    tease: [['two', 1650, 1750, 0], ['face', 2200, 2350, .2], ['low', 1900, 2050, .38], ['boyL', 2100, 2300, .52], ['full', 1750, 1850, .72]],
    pocket: [['full', 1800, 1950, 0], ['boy', 1950, 2050, .2], ['face', 2000, 2100, .46], ['boy', 1850, 1980, .66]],
    dress: [['face', 1900, 2000, 0], ['boyL', 2000, 2100, .26], ['face', 2400, 2550, .46], ['low', 1900, 2000, .66], ['boy', 2150, 2300, .82]],
    order: [['full', 1700, 1800, 0], ['two', 1800, 1900, .5]],
    oil: [['topS', 2000, 2300, 0], ['boy', 2150, 2300, .3], ['masF', 1900, 2050, .62]],
    three: [['boy', 2100, 2200, 0], ['face', 2150, 2300, .34], ['mas', 1950, 2100, .58], ['two', 1800, 1900, .78]],
    serve: [['mas', 1700, 1780, 0], ['top', 2000, 2200, .36], ['two', 1800, 1950, .6]],
    eat: [['boy', 2000, 2100, 0], ['face', 2200, 2400, .26], ['boyL', 2100, 2250, .58], ['mas', 1900, 2000, .78]],
    threat: [['boyL', 2000, 2150, 0], ['two', 1800, 1900, .4], ['face', 2300, 2450, .66]],
    silent: [['masW', 1900, 2000, 0], ['two', 1700, 1800, .24], ['topS', 2100, 2400, .44], ['masF', 1900, 2100, .62], ['face', 2100, 2200, .84]],
    call: [['mas', 1850, 1950, 0], ['face', 2150, 2250, .22], ['masF', 2000, 2150, .34], ['two', 1800, 1900, .54], ['masF', 2200, 2300, .68], ['face', 2300, 2450, .86]],
    react: [['boy', 2050, 2200, 0], ['face', 2350, 2500, .14], ['full', 1800, 1900, .29], ['boyL', 2000, 2100, .46], ['mas', 1900, 2050, .66], ['boy', 1950, 2150, .8]],
    flee: [['two', 1700, 1750, 0], ['gali', 1650, 1850, 24], ['mas', 1900, 2050, 66], ['wide', 1650, 1800, 92]],
    end: [['mas', 1850, 2000, 0], ['end', 1750, 1900, 24]]};
  const NOPEOPLE = new Set();
  const shots = [], NEAR = {face: 1.32, masF: 1.25, boyL: 1.06, oF: 1.12};
  for (const n of Object.keys(B)) {
    if (/insp/.test(n)) { const m = INS[n][0], L = {insp1: [['o', 1900, 2050, 0], ['oF', 2300, 2450, .52]], insp2: [['oS', 2050, 2200, 0], ['o', 1850, 1950, .5]], insp3: [['oF', 2100, 2300, 0], ['o', 1800, 2000, .45], ['oF', 2400, 2600, .72]]}[n];
      const P = {o: [[.2, 1.75, 4.2], [0, 1.55, 0]], oF: [[.05, 1.65, 3.3], [-.05, 1.55, 0]], oS: [[1.5, 1.7, 3.8], [-.05, 1.5, 0]]};
      L.forEach(([v, F0, F1, at_], i) => { const a = S(n) + Math.round(at_ * N(n)), b = L[i + 1] ? S(n) + Math.round(L[i + 1][3] * N(n)) : E(n), K = [[a, C(P[v][0], P[v][1], F0 * (NEAR[v] || 1))], [b, C(P[v][0], P[v][1], F1 * (NEAR[v] || 1))]];
        shots.push({f0: a, f1: b, y: 1520, mood: n === 'insp3' ? dusk : room, blur: 1.6, r: 16, mid: [0, 0, 0], focus: 'oldc', step: (W, f) => { wear({}); D.fan.rotation.y = f * .07; const q = D.phone2; q.visible = true; q.position.set(...m.spot(f, 'R', 34, -4, .24)); q.rotation.set(0, 0, -.22); q.scale.setScalar(.8); }, cam: {on: 'office', K}, cast: {oldc: {on: 'office', ...man('oldc', K, m.pos, m.keys)}}}); });
      continue; }
    const L = LOOKS[n], when = v => v === 0 ? S(n) : v < 1 ? S(n) + Math.round(v * N(n)) : S(n) + v;
    L.forEach(([v, F0, F1, at_], i) => { const a = when(at_), z = L[i + 1] ? when(L[i + 1][3]) : E(n), [e, t] = V0[v], nk = NEAR[v] || 1, K = [[a, C(e, t, F0 * nk)], [z, C(e, t, F1 * nk)]], cast = {}, b = boyAt(n, a), m = masAt(n);
      if (!/^top/.test(v)) { cast.baker = {on: 'street', ...man('baker', K, m.pos, m.keys)};
        if (b) { let pos = b.pos; if (n === 'flee') pos = f => { const s = b.at(f), x = s.x, u = cl((x - 3.0) / 2.6); return [min(x, 5.6) , BZ - 7 * u * u - max(0, x - 5.6) * 1.6, -s.low * .0027]; }; cast.cut = {on: 'street', ...man('cut', K, pos, b.keys)}; } }
      shots.push({f0: a, f1: z, y: 1520, mood: ['silent', 'call', 'react', 'flee', 'end'].includes(n) ? dusk : gold, blur: 1.6, r: 18, mid: [0, 0, 0], focus: cast.cut && !/^mas/.test(v) ? 'cut' : cast.baker ? 'baker' : undefined, step: stepFor(n), cam: {on: 'street', K}, cast}); });
  }
  return direct(W, {caps, loud, shots});
}
