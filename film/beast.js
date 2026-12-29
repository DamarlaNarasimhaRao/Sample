// New actions for the library's cow and buffalo (skeleton is moved from outside; the asset itself is not changed)
const J = {F: [[.5, 1], [.38, .76], [.45, .42], [.44, .135]], H: [[-.56, 1.06], [-.4, .76], [-.7, .47], [-.655, .135]], pelvis: [-.55, 1.16], chest: [.35, 1.08]}, PI = Math.PI, TAU = 2 * PI;
const dst = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]), dir = (a, b) => Math.atan2(b[1] - a[1], b[0] - a[0]), w = (x) => Math.atan2(Math.sin(x), Math.cos(x)), cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), mix = (a, b, k) => a + (b - a) * k;
export function beast(a) {
  const b = {}; a.group.traverse?.((o) => { if (o.isBone) b[o.name] = o; }); if (!b.body) return null;
  const L = Object.fromEntries(['F', 'H'].map((f) => [f, {l: [0, 1, 2].map((i) => dst(J[f][i], J[f][i + 1])), r: [0, 1, 2].map((i) => dir(J[f][i], J[f][i + 1]))}])); let st;
  const reset = () => { for (const k in b) if (b[k].userData.r) { b[k].rotation.set(0, 0, 0); b[k].position.copy(b[k].userData.r); } };
  const body = (dy, rz, crz) => { st = {dy, rz, crz}; b.body.position.y += dy; b.body.rotation.z = rz; b.chest.rotation.z = crz; };
  const rot = (p, c, a) => [c[0] + (p[0] - c[0]) * Math.cos(a) - (p[1] - c[1]) * Math.sin(a), c[1] + (p[0] - c[0]) * Math.sin(a) + (p[1] - c[1]) * Math.cos(a)];
  const leg = (f, s, foot, ca, ha) => { let p = J[f][0], A = st.rz; if (f === 'F') { p = rot(p, J.chest, st.crz); A += st.crz; } p = rot(p, J.pelvis, st.rz); const T = [p[0], p[1] + st.dy], q = L[f], th = q.r[2] + ca, k = [foot[0] - q.l[2] * Math.cos(th), foot[1] - q.l[2] * Math.sin(th)], [l0, l1] = q.l, D = cl(dst(T, k), Math.abs(l0 - l1) + .002, l0 + l1 - .002), al = Math.acos(cl((l0 * l0 + D * D - l1 * l1) / (2 * l0 * D), -1, 1)), t0 = dir(T, k) + (f === 'F' ? -al : al), K = [T[0] + l0 * Math.cos(t0), T[1] + l0 * Math.sin(t0)], t1 = dir(K, k), d0 = w(t0 - q.r[0]), d1 = w(t1 - q.r[1]); b[f + 0 + s].rotation.z = w(d0 - A); b[f + 1 + s].rotation.z = w(d1 - d0); b[f + 2 + s].rotation.z = w(ca - d1); b[f + 3 + s].rotation.z = w(ha - ca); };
  const still = (f, s, dx = 0, dy = 0, ca = 0, ha = 0) => leg(f, s, [J[f][3][0] + dx, J[f][3][1] + dy], ca, ha);
  const tail = (t, up) => { for (let i = 0; i < 5; i++) if (b['tail' + i]) { b['tail' + i].rotation.z = -up * (i ? .25 : .9); b['tail' + i].rotation.x = .25 * Math.sin(t * 13 - i * .7); } };
  return {b,
    gallop(ph, t, low = 1) {                                 // ph = strides done; two hind feet push, two front feet land, then a moment in the air
      reset(); const s = Math.sin(ph * TAU), c = Math.cos(ph * TAU), seq = {HL: 0, HR: .1, FL: .44, FR: .56}; body(.05 + .06 * Math.cos(ph * TAU * 1 + 2.2), .085 * Math.sin(ph * TAU + .6), -.05 * Math.sin(ph * TAU + .6));
      for (const S of 'LR') for (const f of 'FH') { const u = ((ph + seq[f + S]) % 1 + 1) % 1, d = .36, R = f === 'F' ? 1.02 : .98; if (u < d) { const k = u / d; still(f, S, mix(.52, -.5, k) * R, 0, mix(.4, -.42, k), k > .75 ? -(k - .75) * 2.2 : 0); } else { const k = (u - d) / (1 - d), e = k * k * (3 - 2 * k); still(f, S, mix(-.5, .52, e) * R, Math.sin(PI * Math.pow(k, .8)) * .34, mix(-.42, .4, e) - Math.sin(PI * k) * (f === 'F' ? 1.25 : .8), -Math.sin(PI * Math.pow(k, .6)) * (1 - k)); } }
      b.neck.rotation.z = -.32 * low - .1 * s; b.neck2.rotation.z = -.22 * low + .05 * c; b.head.rotation.z = .1 * low + .09 * s; b.jaw.rotation.z = -.16; tail(t, 1); for (const S of ['L', 'R']) if (b['ear' + S]) b['ear' + S].rotation.y = (S === 'L' ? 1 : -1) * .7;
    },
    angry(t, scrape = 0, down = 1) {                          // head low, breathing hard, one front hoof drags back
      reset(); body(-.02 + .012 * Math.sin(t * 9), -.03 * down, 0); const u = (t * 1.9) % 1, k = u < .55 ? u / .55 : (u - .55) / .45; for (const S of 'LR') { still('H', S, S === 'L' ? .06 : -.08); if (S === 'L' && scrape) u < .55 ? still('F', S, mix(.2, -.34, k), .01, mix(.1, -.35, k), -.5 * k) : still('F', S, mix(-.34, .2, k), .22 * Math.sin(PI * k), -.6 * Math.sin(PI * k), -.4); else still('F', S, S === 'L' ? .08 : 0); }
      b.neck.rotation.z = -.2 * down + .02 * Math.sin(t * 9); b.neck2.rotation.z = -.14 * down; b.head.rotation.z = .02 * down + .05 * Math.sin(t * 9); b.jaw.rotation.z = -.03; tail(t, .25);
    },
    lookUp(t, k = 1) { reset(); body(0, 0, 0); for (const S of 'LR') for (const f of 'FH') still(f, S); b.neck.rotation.z = .22 * k; b.neck2.rotation.z = .2 * k; b.head.rotation.z = .3 * k + .03 * Math.sin(t * 8); b.jaw.rotation.z = -.05 - .08 * Math.max(0, Math.sin(t * 8)); tail(t, .3); }};
}
