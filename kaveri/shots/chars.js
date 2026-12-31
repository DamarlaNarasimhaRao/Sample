// The five people: the owner's own head art on 3D bodies. Heads are redrawn for every expression and turn.
import {T, M, add, box, tex, rnd} from './ref_station.js';
import {head, eye, mouth, blush} from './mani/draw.js';
import {drawProfile} from './mani/profile.js';
import {wear} from './mani/cast.js';

const S = .00086, BX = 1160, BY0 = -760, BH = 1260, K = .46;
const V3 = (x, y, z) => new T.Vector3(x, y, z), UP = V3(0, 1, 0);
const ink = new T.MeshBasicMaterial({color: '#1c1218', side: T.BackSide});
ink.onBeforeCompile = (s) => { s.vertexShader = s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed += normalize(normal) * .011;'); };

export function person(world, who, outfitName, extra = {}) {
  const sp = wear(who, outfitName); const o = {...sp.outfit, ...extra.o}; sp.outfit = o;
  const g = new T.Group(); world.add(g);
  const cloth = (c, r = .8) => { const col = new T.Color(c); if (col.r + col.g + col.b > 1.9) col.multiplyScalar(.74); return M({color: col, roughness: r}); };
  const shirt = o.pattern === 'check' ? M({map: tex(128, 128, (x) => { x.fillStyle = o.c1; x.fillRect(0, 0, 128, 128); x.fillStyle = 'rgba(255,255,255,.5)'; for (let i = 0; i < 128; i += 32) { x.fillRect(i, 0, 6, 128); x.fillRect(0, i, 128, 6); } x.fillStyle = 'rgba(120,30,10,.45)'; for (let i = 16; i < 128; i += 32) { x.fillRect(i, 0, 9, 128); x.fillRect(0, i, 128, 9); } }, 3, 2), roughness: .85}) : cloth(extra.top ?? o.c1);
  const skin = cloth(sp.skin, .7), leg = cloth(extra.leg ?? o.leg), shoe = cloth(o.shoe ?? '#38251d', .5), fat = (extra.fat ?? sp.fat ?? 1);
  const ol = (geo, mat, p = g) => { const m = add(geo, mat, 0, 0, 0, p); const e = new T.Mesh(geo, ink); m.add(e); return m; };
  const skirt = extra.skirt;  // 'dhoti' | 'saree'
  // torso: a soft lathe shape, wider for a belly
  const torso = new T.Group(); g.add(torso);
  const chest = ol(new T.LatheGeometry([[0, 0], [.2, 0], [.225, .12], [.21, .3], [.235, .44], [.2, .54], [.09, .6], [0, .6]].map(([r, y]) => new T.Vector2(r * (y < .35 ? fat : 1 + (fat - 1) * .4), y)), 32), shirt, torso);
  chest.scale.z = .76;
  const waist = ol(new T.CylinderGeometry(.2 * fat, .205 * fat, .09, 32), cloth(o.belt ?? (skirt === 'saree' ? '#8a2540' : extra.leg ?? o.leg), .6), torso); waist.scale.z = .78;
  if (skirt !== 'saree') for (let i = 0; i < 4; i++) add(new T.SphereGeometry(.016, 8, 6), cloth('#efe8d8', .4), 0, .14 + i * .1, .172 * (i < 2 ? fat : 1), torso);
  const neck = ol(new T.CylinderGeometry(.075, .085, .14, 16), skin, torso); neck.position.y = .62;
  if (extra.collar) { const c = ol(new T.TorusGeometry(.095, .028, 8, 24), cloth(extra.collar), torso); c.position.y = .575; c.rotation.x = Math.PI / 2; }
  // limbs: two bones each, placed by where the hand or foot should be
  const bone = (mat, r0, r1) => { const geo = new T.CylinderGeometry(r1, r0, 1, 14); geo.translate(0, .5, 0); return ol(geo, mat); };
  const ball = (mat, r) => ol(new T.SphereGeometry(r, 16, 12), mat);
  const limb = (m0, m1, r, upper, lower) => ({a: bone(m0, r[0], r[1]), b: bone(m1, r[1], r[2]), j: ball(m0, r[1] * 1.05), s: ball(m0, r[0]), upper, lower});
  const shortSleeve = extra.short;
  const arms = [1, -1].map(() => limb(shirt, shortSleeve ? skin : shirt, [.078, .063, .048], .31, .3));
  const hands = [1, -1].map((s) => { const h = new T.Group(); g.add(h); const palm = ol(new T.SphereGeometry(.062, 16, 12), skin, h); palm.scale.set(.85, 1, .7); for (let i = 0; i < 4; i++) { const f = ol(new T.CapsuleGeometry(.015, .05, 3, 8), skin, h); f.position.set((i - 1.5) * .026, -.07, .004); } const th = ol(new T.CapsuleGeometry(.017, .035, 3, 8), skin, h); th.position.set(-s * .055, -.025, .012); th.rotation.z = -s * .8; if (o.bangles) for (let i = 0; i < 2; i++) { const b = ol(new T.TorusGeometry(.056, .009, 6, 20), M({color: '#2f9a52', roughness: .3, metalness: .4}), h); b.position.y = .065 + i * .024; b.rotation.x = Math.PI / 2; } return h; });
  const legs = [1, -1].map(() => limb(leg, leg, [.11, .085, .06], .34, .34));
  const feet = [1, -1].map(() => { const f = new T.Group(); g.add(f); const m = ol(new T.CapsuleGeometry(.072, .14, 4, 14), shoe, f); m.rotation.x = Math.PI / 2; m.position.set(0, -.005, .05); m.scale.z = .7; return f; });
  // dhoti or saree: a bell of cloth that sways and flutters
  let sk, skBase, hem;
  if (skirt) {
    const geo = new T.CylinderGeometry(.205 * fat, skirt === 'saree' ? .29 : .27, .62, 48, 10, true); geo.translate(0, -.31, 0);
    const col = skirt === 'saree' ? '#2f7a46' : '#d9d0b6';
    sk = add(geo, M({color: col, roughness: .8, side: T.DoubleSide}), 0, 0, 0, g); skBase = geo.attributes.position.array.slice();
    hem = add(new T.CylinderGeometry(1, 1, .055, 48, 1, true), M({color: skirt === 'saree' ? '#8a2540' : '#c99a3a', roughness: .4, metalness: .35, side: T.DoubleSide}), 0, 0, 0, g);
  }
  // ribbons: saree end, towel, neck scarf
  const ribbons = [];
  const ribbon = (color, w, len, at, dir) => { const geo = new T.PlaneGeometry(w, len, 4, 14); const m = add(geo, M({color, roughness: .75, side: T.DoubleSide}), 0, 0, 0, g); m.frustumCulled = false; const r = {m, base: geo.attributes.position.array.slice(), len, at, dir}; ribbons.push(r); return r; };
  if (skirt === 'saree') { ribbon('#2f7a46', .24, .72, [.17, 1.2, -.12], [.05, -1, -.12]); const d = ribbon('#8a2540', .045, .72, [.29, 1.2, -.12], [.05, -1, -.12]); const sash = ol(new T.TorusGeometry(.225, .045, 10, 32), cloth('#2f7a46'), torso); sash.position.y = .3; sash.rotation.set(Math.PI / 2 - .2, -.75, 0); sash.scale.set(1, .8, 1.6); }
  const towel = extra.towel ? ribbon(extra.towel, .17, .55, [-.19, 1.23, .12], [0, -1, .12]) : null;
  if (extra.scarf) { const k = ol(new T.TorusGeometry(.09, .032, 8, 24), cloth(extra.scarf), torso); k.position.y = .56; k.rotation.x = Math.PI / 2; ribbon(extra.scarf, .1, .36, [.04, 1.17, .19], [.2, -1, .25]); }
  if (extra.armband) add(new T.CylinderGeometry(.072, .072, .09, 16), cloth(extra.armband), 0, -.1, 0, g).name = 'band';
  const band = g.getObjectByName('band');
  if (skirt) for (const l of legs) { l.a.visible = l.j.visible = l.s.visible = false; l.b.scale.x = l.b.scale.z = .7; }
  // head card
  const cache = new Map();
  function card(face, view, blink, talk, hat) {
    const key = [face, view.kind, view.s, Math.round(view.yaw * 20), blink, talk > .3 ? 2 : talk > .08 ? 1 : 0, hat].join();
    let t = cache.get(key); if (t) return t;
    const c = document.createElement('canvas'); c.width = BX * K; c.height = BH * K; const x = c.getContext('2d');
    x.scale(K, K); x.translate(BX / 2, -BY0);
    const spn = {...sp, outfit: {...o, hat: hat ? o.hat : undefined}}, p = {face, blink, talk: talk > .3 ? .6 : talk > .08 ? .2 : 0, px: 0, py: 0, time: 0, yaw: view.yaw, back: view.kind === 'back'};
    if (view.kind === 'side') { x.translate(0, 378); x.scale(view.s, 1); drawProfile(x, {sp: spn, skin: spn.skin, p, e: {...(typeof face === 'string' ? {} : face), ...EX(face), side: view.s > 0 ? 'R' : 'L'}, flip: view.s < 0, eye, mouth, blush}); }
    else head(x, spn, spn.outfit, p);
    t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; cache.set(key, t); return t;
  }
  const hm = new T.MeshBasicMaterial({transparent: true, alphaTest: .35, color: new T.Color(.82, .8, .8)});
  const hd = new T.Mesh(new T.PlaneGeometry(BX * S, BH * S), hm); g.add(hd); hd.renderOrder = 2;

  function ik(l, root, end, pole) {
    const d = end.clone().sub(root), len = Math.min(d.length(), l.upper + l.lower - .002); d.normalize();
    const a = (l.upper * l.upper - l.lower * l.lower + len * len) / (2 * len), h = Math.sqrt(Math.max(0, l.upper * l.upper - a * a));
    const side = pole.clone().addScaledVector(d, -pole.dot(d)).normalize();
    const mid = root.clone().addScaledVector(d, a).addScaledVector(side, h), tip = root.clone().addScaledVector(d, len);
    const put = (m, p, q) => { m.position.copy(p); const v = q.clone().sub(p); m.scale.y = v.length(); m.quaternion.setFromUnitVectors(UP, v.normalize()); };
    put(l.a, root, mid); put(l.b, mid, tip); l.j.position.copy(mid); l.s.position.copy(root); return tip;
  }

  // q: pos, yaw, face, blink, talk, hands [[x,y,z],[x,y,z]], run (phase), stride, sit, lean, hop, wind, tilt, hat, visible
  function pose(q, t, camera) {
    g.visible = q.visible !== false; if (!g.visible) return;
    const sit = q.sit || 0, run = q.run ?? 0, stride = q.stride ?? 0, wind = q.wind ?? .12, hop = q.hop || 0, lean = q.lean || 0;
    const bobY = Math.abs(Math.sin(run)) * .07 * stride + Math.sin(t * 2.4 + sp.skin.length) * .006;
    g.position.set(q.pos[0], q.pos[1] + hop + bobY, q.pos[2]); g.rotation.y = q.yaw ?? 0; g.scale.setScalar(q.scale ?? 1);
    const hipY = .68 - sit * .04, hip = V3(0, hipY, 0);
    torso.position.copy(hip); torso.rotation.set(lean, 0, q.twist || 0);
    const up = (y, x = 0, z = 0) => V3(x, y, z).applyEuler(torso.rotation).add(hip);
    const targets = q.hands || [null, null];
    [1, -1].forEach((s, i) => {
      const sh = up(.47, s * .23 * (1 + (fat - 1) * .5));
      let end = targets[i] ? V3(...targets[i]) : V3(s * .34 * fat, .66 + sit * .06, .04 + Math.sin(run + (i ? 0 : Math.PI)) * .28 * stride);
      const tip = ik(arms[i], sh, end, V3(s * 1, -.35, -.55)); hands[i].position.copy(tip);
      const dir = tip.clone().sub(arms[i].j.position).normalize(); hands[i].quaternion.setFromUnitVectors(V3(0, -1, 0), dir);
      const ph = run + (i ? Math.PI : 0);
      const foot = sit ? V3(s * .12, .3, .46) : V3(s * .11, .06 + Math.max(0, Math.cos(ph)) * .2 * stride, Math.sin(ph) * .34 * stride);
      const ft = ik(legs[i], V3(s * .1, hipY, 0), foot, sit ? V3(0, 1, .6) : V3(0, .1, 1)); feet[i].position.copy(ft);
      if (sk && !sit) { legs[i].b.position.lerp(ft, .5); legs[i].b.scale.y *= .5; } // only the shin below the cloth
    });
    if (band) { band.position.copy(arms[0].a.position).lerp(arms[0].j.position, .5); band.quaternion.copy(arms[0].a.quaternion); }
    if (sk) {
      sk.position.copy(hip); const P = sk.geometry.attributes.position;
      for (let i = 0; i < P.count; i++) {
        const x = skBase[i * 3], y = skBase[i * 3 + 1], z = skBase[i * 3 + 2], k = -y / .62, a = Math.atan2(z, x);
        const fl = Math.sin(t * 11 + a * 3 + k * 4) * .035 * k * wind * 2, swing = Math.sin(run + (x > 0 ? 0 : Math.PI)) * .2 * stride * k * Math.abs(x) / .27;
        if (sit) { // over the seat first, then down in front of it
          const d = k * .62; if (d < .42) P.setXYZ(i, x, Math.max(-.1, z * .5), d); else P.setXYZ(i, x, -(d - .42), .42 + z * .45);
        } else P.setXYZ(i, x * (1 + fl), y, z * (1 + fl) + swing - wind * .22 * k * k * (z < 0 ? 1 : .35));
      }
      P.needsUpdate = true; sk.geometry.computeVertexNormals();
      hem.position.set(0, hipY - (sit ? .18 : .6), sit ? .42 : -wind * .12); const r = skirt === 'saree' ? .292 : .272; hem.scale.set(r, 1, sit ? r * .45 : r * (1 + wind * .15));
    }
    for (const r of ribbons) {
      const P = r.m.geometry.attributes.position, flying = r === towel && q.lost;
      const root = V3(...r.at); root.y += hipY - .68;
      const flow = V3(...r.dir).normalize().lerp(V3(q.windX ?? .25, -.15, -1).normalize(), Math.min(1, wind)).normalize();
      for (let i = 0; i < P.count; i++) {
        const x = r.base[i * 3], v = .5 - r.base[i * 3 + 1] / r.len;
        const wave = Math.sin(t * 13 - v * 7) * .09 * v * wind + Math.sin(t * 7 - v * 4 + 1) * .02 * v;
        const p = root.clone().addScaledVector(flow, v * r.len); p.x += x + wave * .6; p.y += wave; p.z += wave * .4;
        if (flying) p.add(V3(q.lost * 1.3, q.lost * 1.4 - q.lost * q.lost * .7, -q.lost * 2.6));
        P.setXYZ(i, p.x, p.y, p.z);
      }
      P.needsUpdate = true; r.m.geometry.computeVertexNormals();
    }
    // head: a card that faces the camera, drawn from the view the camera has of this person
    const camAz = Math.atan2(camera.position.x - g.position.x, camera.position.z - g.position.z);
    let rel = (q.yaw ?? 0) + (q.look || 0) - camAz; rel = Math.atan2(Math.sin(rel), Math.cos(rel)) * 180 / Math.PI;
    const a = Math.abs(rel), s = Math.sign(rel) || 1, kind = a > 135 ? 'back' : a > 80 ? 'side' : a > 36 ? 'quarter' : 'front';
    const view = {kind, s, yaw: kind === 'side' ? s : kind === 'quarter' ? s * .55 : kind === 'front' ? Math.max(-.27, Math.min(.27, rel / 36 * .27)) : 0};
    const tx = card(q.face ?? 'smile', view, q.blink ? 1 : 0, q.talk ?? 0, q.hat !== false);
    if (hm.map !== tx) { hm.map = tx; hm.needsUpdate = true; }
    const neckTop = up(.64);
    const local = camAz - (q.yaw ?? 0);
    hd.rotation.set(0, local, q.tilt || 0, 'YXZ');
    const off = V3(0, (-BY0 - BH / 2 + 385) * S, 0).applyAxisAngle(V3(0, 0, 1), q.tilt || 0).applyAxisAngle(UP, local);
    hd.position.copy(neckTop).add(off).add(V3(Math.sin(local) * .09, 0, Math.cos(local) * .09));
  }
  return {g, pose, hands};
}
import {EXPR} from './mani/draw.js';
function EX(f) { return typeof f === 'string' ? EXPR[f] ?? EXPR.smile : f; }
