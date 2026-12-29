// Photographed library things as light background cards (made with tools/photo.mjs)
import * as T from 'three'; import list from './cards/list.js';
export async function cards(names = Object.keys(list)) {
  const L = new T.TextureLoader(), tex = {}; await Promise.all(names.map(async (n) => { const t = await L.loadAsync(new URL(`./cards/${encodeURIComponent(n)}.webp`, import.meta.url).href); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; tex[n] = new T.MeshBasicMaterial({map: t, alphaTest: .5, color: '#ffffff', side: T.DoubleSide}); }));
  const key = (n) => list[n] ? n : Object.keys(list).find((k) => k.startsWith(n + '@')) ?? (() => { throw Error(`no card ${n}. node film/tools/photo.mjs ${n.replace('@', ':')}`); })();
  return {list, tint(colour) { for (const k in tex) tex[k].color.set(colour); },      // night: tint('#6f78c0')
    // a house front with a plain body behind it: the camera can fly along the street. Photograph it straight on (CODE:0). turn -90 = front looks to -x
    front(world, n, x, z, {turn = 0, deep = 8, colour = '#b98a6a', size = 1, y = 0} = {}) { n = key(n); const q = list[n], w = q.w * size, h = q.h * size, g = new T.Group(), f = new T.Mesh(new T.PlaneGeometry(w, h), tex[n]), b = new T.Mesh(new T.BoxGeometry(w * .94, h * .8, deep), new T.MeshStandardMaterial({color: colour, roughness: .95})); f.position.set(0, h / 2 - .1, .02); b.position.set(0, h * .4 - .1, -deep / 2); b.receiveShadow = true; g.add(f, b); g.position.set(x, y, z); g.rotation.y = turn * Math.PI / 180; g.name = 'card ' + n; world.add(g); return g; },
    put(world, n, x, z, {size = 1, y = 0, flip = false, turn = 0} = {}) { n = key(n); const q = list[n], w = q.w * size, h = q.h * size, m = new T.Mesh(new T.PlaneGeometry(w, h), tex[n]); m.position.set(x, y + h / 2 - .05 * w * .5, z); m.rotation.y = turn * Math.PI / 180; if (flip) m.scale.x = -1; m.name = 'card ' + n; world.add(m); return m; }};
}
