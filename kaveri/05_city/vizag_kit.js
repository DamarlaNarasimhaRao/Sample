/* small shared builder: metres, y=0 ground */
import {T} from '../00_core/ricks_style_kit.js';
export {T};
import {SIGN_FONT} from '../00_core/fonts.js';
const MC=new Map();
export function mat(color,o={}){const k=color+JSON.stringify(o);if(!MC.has(k)){const m=new T.MeshStandardMaterial({color,roughness:.7,metalness:0,side:T.DoubleSide,...o});if(o.lit){m.userData.lit=o.lit;delete m.lit}m.userData.mine=1;MC.set(k,m)}return MC.get(k)}
export const metal=c=>mat(c,{metalness:.6,roughness:.4}),paint=c=>mat(c,{metalness:.2,roughness:.55});
export function canvas(w,h,f,rep){const c=document.createElement('canvas');c.width=w;c.height=h;let s=11;const r=()=>(s=s*16807%2147483647)/2147483647;f(c.getContext('2d'),r,w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;if(rep){t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(...rep)}return t}
export const speckle=(base,dots,rep,n=2500)=>canvas(256,256,(g,r)=>{g.fillStyle=base;g.fillRect(0,0,256,256);for(let i=0;i<n;i++){g.fillStyle=dots[i%dots.length];g.beginPath();g.arc(r()*256,r()*256,.5+r()*1.8,0,7);g.fill()}},rep);
export function kit(far=false,G=new T.Group()){
  const q=n=>far?Math.max(6,Math.round(n*.3)):n;
  const add=(g,m,x=0,y=0,z=0,p=G)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;p.add(o);return o};
  const V=a=>new T.Vector3(...a);
  const box=(w,h,d,m,x=0,y=0,z=0,p)=>add(new T.BoxGeometry(w,h,d),m,x,y,z,p);
  const cyl=(a,b,h,m,x=0,y=0,z=0,seg=32,p)=>add(new T.CylinderGeometry(a,b,h,q(seg)),m,x,y,z,p);
  const ball=(r,m,x,y,z,sx=1,sy=1,sz=1,p)=>{const o=add(new T.SphereGeometry(r,q(32),q(20)),m,x,y,z,p);o.scale.set(sx,sy,sz);return o};
  const rod=(a,b,r,m,p,r2=r)=>{const u=V(a),v=V(b),d=v.clone().sub(u),o=add(new T.CylinderGeometry(r2,r,d.length(),q(10)),m,0,0,0,p);o.position.copy(u).add(v).multiplyScalar(.5);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());return o};
  const tube=(pts,r,m,p,n=64)=>add(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(V)),q(n),r,q(10)),m,0,0,0,p);
  /* stations [x, centre y, half height, half width, squareness, centre z] */
  function loft(st,m,seg=48,p){seg=q(seg);const P=[],U=[],I=[];st.forEach(([x,cy,ry,rz,e=2,cz=0],j)=>{for(let i=0;i<=seg;i++){const a=i/seg*Math.PI*2,c=Math.cos(a),s=Math.sin(a),f=v=>Math.sign(v)*Math.abs(v)**(2/e);P.push(x,cy+f(c)*ry,cz+f(s)*rz);U.push(x/4,i/seg*3)}});
    for(let j=0;j<st.length-1;j++)for(let i=0;i<seg;i++){const q=j*(seg+1)+i;I.push(q,q+1,q+seg+1,q+1,q+seg+2,q+seg+1)}
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();return add(g,m,0,0,0,p)}
  /* limb with its own thickness along a path */
  function limb(pts,rad,m,p,seg=20,n=40){seg=q(seg);n=q(n);const c=new T.CatmullRomCurve3(pts.map(V)),F=c.computeFrenetFrames(n,false),P=[],U=[],I=[],v=new T.Vector3();
    for(let j=0;j<=n;j++){const t=j/n,o=c.getPointAt(t),k=t*(rad.length-1),a=Math.floor(k),r=rad[a]+((rad[a+1]??rad[a])-rad[a])*(k-a);for(let i=0;i<=seg;i++){const q=i/seg*Math.PI*2;v.copy(o).addScaledVector(F.normals[j],Math.cos(q)*r).addScaledVector(F.binormals[j],Math.sin(q)*r);P.push(v.x,v.y,v.z);U.push(i/seg,t*3)}}
    for(let j=0;j<n;j++)for(let i=0;i<seg;i++){const q=j*(seg+1)+i;I.push(q,q+seg+1,q+1,q+1,q+seg+1,q+seg+2)}
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();add(g,m,0,0,0,p);
    for(const[e,r]of[[0,rad[0]],[1,rad.at(-1)]])if(r>.01)add(new T.SphereGeometry(r,seg,12),m,...c.getPointAt(e).toArray(),p)}
  /* flat outline [x,y] pushed to thickness d, centred on z */
  const slab=(pts,d,m,x=0,y=0,z=0,p,bev=0)=>{const g=new T.ExtrudeGeometry(new T.Shape(pts.map(q=>new T.Vector2(...q))),{depth:d,bevelEnabled:bev>0,bevelThickness:bev,bevelSize:bev,bevelSegments:2});g.translate(0,0,-d/2);return add(g,m,x,y,z,p)};
  /* many copies */
  function many(g,m,list,p=G){const o=new T.InstancedMesh(g,m,list.length),D=new T.Object3D();list.forEach(([x,y,z,ry=0,sx=1,sy=1,sz=1,rx=0],i)=>{D.position.set(x,y,z);D.rotation.set(rx,ry,0,'YXZ');D.scale.set(sx,sy,sz);D.updateMatrix();o.setMatrixAt(i,D.matrix)});o.castShadow=o.receiveShadow=true;p.add(o);return o}
  const sign=(text,w,h,x,y,z,ry=0,fg='#141414',bg=null,p=G)=>{const t=canvas(1024,Math.max(32,Math.round(1024*h/w)),(g,r,W,H)=>{if(bg){g.fillStyle=bg;g.fillRect(0,0,W,H)}g.fillStyle=fg;let s=H*.75;g.font=`700 ${s}px ${SIGN_FONT}`;s*=Math.min(1,W*.94/g.measureText(text).width);g.font=`700 ${s}px ${SIGN_FONT}`;g.textAlign='center';g.textBaseline='middle';g.fillText(text,W/2,H/2)});
    const o=add(new T.PlaneGeometry(w,h),new T.MeshStandardMaterial({map:t,transparent:!bg,roughness:.7,polygonOffset:true,polygonOffsetFactor:-4,emissive:'#000'}),x,y,z,p);o.rotation.y=ry;o.castShadow=false;return o};
  const roundel=(r,x,y,z,ry=0,rx=0,p=G)=>{const o=new T.Group();o.position.set(x,y,z);o.rotation.set(rx,ry,0,'YXZ');p.add(o);[['#f39a2b',1],['#f6f4ee',.66],['#1f8a3d',.33]].forEach(([c,k],i)=>{add(new T.CircleGeometry(r*k,32),mat(c),0,0,i*.008,o).castShadow=false})};
  /* railing with posts along a list of points */
  function rail(pts,h,m,step=2,p=G){const posts=[];for(let i=0;i<pts.length-1;i++){const a=V(pts[i]),b=V(pts[i+1]),n=Math.max(1,Math.round(a.distanceTo(b)/step));for(let k=0;k<=n;k++){const q=a.clone().lerp(b,k/n);posts.push([q.x,q.y+h/2,q.z])}for(const f of[.55,1])rod([a.x,a.y+h*f,a.z],[b.x,b.y+h*f,b.z],.035,m,p)}if(!far)many(new T.CylinderGeometry(.035,.035,h,6),m,posts,p)}
  const glass=mat('#35566b',{metalness:.55,roughness:.12,lit:'#ffd89a'}),dark=mat('#171a1e');
  return{far,G,T,add,box,cyl,ball,rod,tube,loft,limb,slab,many,sign,roundel,rail,glass,dark}}
/* far version: drop every mesh smaller than r metres */
export function farCut(G,r){const out=[];G.updateMatrixWorld(true);G.traverse(o=>{if(!o.isMesh||o.isInstancedMesh)return;o.geometry.computeBoundingSphere();const s=o.getWorldScale(new T.Vector3());if(o.geometry.boundingSphere.radius*Math.max(s.x,s.y,s.z)<r)out.push(o)});out.forEach(o=>o.removeFromParent());return G}
/* lit windows and lamps come on at night */
export function nightLamps(X,G){const M=new Set();G.traverse(o=>{if(o.material?.userData?.lit)M.add(o.material)});X.night(n=>M.forEach(m=>{m.emissive.set(n?m.userData.lit:'#000000');m.emissiveIntensity=n?1.2:1}))}
