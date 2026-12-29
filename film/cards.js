// Photographed library things as light background cards (made with tools/photo.mjs)
import * as T from 'three'; import list from './cards/list.js';
export async function cards(names = Object.keys(list)) {
  const L = new T.TextureLoader(), tex = {}; await Promise.all(names.map(async (n) => { const t = await L.loadAsync(new URL(`./cards/${n}.webp`, import.meta.url).href); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; tex[n] = new T.MeshBasicMaterial({map: t, alphaTest: .5, color: '#ffffff', side: T.DoubleSide}); }));
  return {list, put(world, n, x, z, {size = 1, y = 0, flip = false, turn = 0} = {}) { const q = list[n], w = q.w * size, h = q.h * size, m = new T.Mesh(new T.PlaneGeometry(w, h), tex[n]); m.position.set(x, y + h / 2 - .05 * w * .5, z); m.rotation.y = turn * Math.PI / 180; if (flip) m.scale.x = -1; m.name = 'card ' + n; world.add(m); return m; }};
}
