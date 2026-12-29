// stands in for the real drawing code: shows the finished pictures
import * as T from 'three'; export const ACTORS = [], pics = {}, store = {J: []};
export function makeActor(_, who, height = 1.72) {
  const id = ACTORS.length, W = 1280, Ht = 1600, FOOT = 1520, U = 2300, m = height / U / .55, geo = new T.PlaneGeometry(W * m, Ht * m); geo.translate(0, (FOOT - Ht / 2) * m, 0);
  const mat = new T.MeshStandardMaterial({map: new T.Texture(), normalMap: new T.Texture(), roughness: .72, alphaTest: .5, alphaToCoverage: true, side: T.DoubleSide, envMapIntensity: .75, emissive: '#ffffff', emissiveMap: new T.Texture(), emissiveIntensity: .1}), mesh = new T.Mesh(geo, mat); mesh.castShadow = mesh.receiveShadow = true; mesh.J = null;
  mesh.draw = (p, t) => { const f = store.f ?? Math.round(t * store.fps), q = pics[id + '_' + f]; if (q) { mat.map = mat.emissiveMap = q[0]; mat.normalMap = q[1]; } return mesh.J = store.J[id]?.[f] || {}; };
  mesh.at = (n) => { const j = mesh.J?.[n] || [0, 0]; mesh.updateMatrixWorld(true); return new T.Vector3(j[0] * height / U, -j[1] * height / U, .03).applyMatrix4(mesh.matrixWorld); }; ACTORS.push(mesh); return mesh;
}
