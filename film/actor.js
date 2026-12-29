// the character's finished pictures, one for each frame
export const pics = {};
export function makeActor(T) {
  const W = 1280, Ht = 1600, FOOT = 1520, m = 1.72 / 2300 / .55, geo = new T.PlaneGeometry(W * m, Ht * m); geo.translate(0, (FOOT - Ht / 2) * m, 0);
  const mat = new T.MeshStandardMaterial({map: new T.Texture(), normalMap: new T.Texture(), roughness: .72, alphaTest: .5, alphaToCoverage: true, side: T.DoubleSide, envMapIntensity: .75, emissive: '#ffffff', emissiveMap: new T.Texture(), emissiveIntensity: .1}), mesh = new T.Mesh(geo, mat); mesh.castShadow = mesh.receiveShadow = true;
  mesh.draw = (p, t) => { const q = pics[Math.round(t * 24)]; if (q) { mat.map = mat.emissiveMap = q[0]; mat.normalMap = q[1]; } }; return mesh;
}
