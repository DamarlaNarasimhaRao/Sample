// Lays the movement followed on the film (move*.json) over a keyed pose: head tilt, the body's own place and angle,
// and the shoulders and hips that hang on that body. Head units, y down.
const D = Math.PI / 180, near = (L, f) => { const i = f - L[0][0]; if (i < 0 || i > L.length - 1) return null; const a = Math.floor(i), b = Math.min(L.length - 1, a + 1), u = i - a, p = L[a], q = L[b]; return p[0] !== L[0][0] + a || q[0] !== L[0][0] + b ? L.find(r => r[0] === Math.round(f))?.slice(1) || null : p.slice(1).map((v, k) => v + (q[k + 1] - v) * u); };
const cut = L => { const S = []; for (const r of L) { const l = S.at(-1); l && r[0] === l.at(-1)[0] + 1 ? l.push(r) : S.push([r]); } return S; };
const at = (L, f) => { for (const s of L.cut ??= cut(L)) if (f >= s[0][0] && f <= s.at(-1)[0]) return near(s, f); return null; };
export const headAt = (m, f) => at(m.head, f), bodyAt = (m, f) => at(m.body, f);
export function ride(p, h, b, k = 1) { // h: x, y, r, tilt   b: x, y, angle of the body's middle
  if (h) { p.fr = (p.fr ?? 0) + (h[3] - (p.tilt ?? 0)) * 0; p.tilt = h[3]; } if (!b || !p.box) return p; const [xl, xr, yb, ct] = p.box, m = (xl + xr) / 2, c = [(m + ct) / 2, (62 + yb) / 2], t0 = -Math.atan2(m - ct, yb - 62), t = (b[2] * D - t0) * k, co = Math.cos(t), si = Math.sin(t), go = (x, y, w = 1) => { const u = x - c[0], v = y - c[1]; return [x + (b[0] + u * co - v * si - x) * w, y + (b[1] + u * si + v * co - y) * w]; };
  p.mv = b; if (p.arms) p.arms = p.arms.map(q => { const a = q.a.map(v => v.slice()); a[0] = go(...a[0]); a[1] = go(a[1][0], a[1][1], .5); return {...q, a}; }); if (p.legs) p.legs = p.legs.map(l => { l = l.slice(); const [x, y] = go(l[0], l[1]); l[0] = x; l[1] = y; const [kx, ky] = go(l[2], l[3], .5); l[2] = kx; l[3] = ky; return l; }); return p; }
