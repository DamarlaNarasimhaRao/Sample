/* NEW-002  Indian Navy Sea Harrier FRS.51, museum display. Metres, y=0 floor, nose to +x. Length 14.2, span 7.7. */
import {T} from '../00_core/ricks_style_kit.js';
function cv(w,h,f){const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t}
export function harrier(far=false){
  const G=new T.Group(),A=new T.Group();A.position.y=4.2;G.add(A);
  const M=o=>new T.MeshStandardMaterial({roughness:.55,metalness:.25,side:T.DoubleSide,...o});
  const skin=M({map:cv(512,512,(g,w,h)=>{g.fillStyle='#6f7c88';g.fillRect(0,0,w,h);let s=3;const r=()=>(s=s*16807%2147483647)/2147483647;
      for(let i=0;i<260;i++){g.fillStyle=`rgba(${r()<.5?'255,255,255':'0,0,0'},.035)`;g.fillRect(r()*w,r()*h,20+r()*70,10+r()*40)}
      g.strokeStyle='rgba(30,38,46,.38)';g.lineWidth=1.2;for(let x=0;x<=w;x+=42){g.beginPath();g.moveTo(x,0);g.lineTo(x,h);g.stroke()}for(let y=0;y<=h;y+=64){g.beginPath();g.moveTo(0,y);g.lineTo(w,y);g.stroke()}
      g.fillStyle='rgba(20,26,32,.45)';for(let x=0;x<=w;x+=42)for(let y=4;y<h;y+=9){g.beginPath();g.arc(x+4,y,.9,0,7);g.fill()}})}),
    dark=M({color:'#15181c',roughness:.8}),metal=M({color:'#8d8a85',metalness:.85,roughness:.35}),steel=M({color:'#b9bdc2',metalness:.7,roughness:.4}),white=M({color:'#e9e9e4'}),red=M({color:'#b3362c'}),
    radome=M({color:'#4c5661'}),glass=new T.MeshPhysicalMaterial({color:'#9fc3d6',roughness:.05,metalness:.2,transparent:true,opacity:.42,side:T.DoubleSide}),
    floor=M({color:'#8f8a80',roughness:.9,metalness:0}),post=M({color:'#3b4046',metalness:.6});
  const add=(g,m,x=0,y=0,z=0,p=A)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;p.add(o);return o};
  /* loft: stations [x, centre y, half height, half width, squareness] */
  function loft(st,m,seg=64,p=A,z0=0){if(far)seg=12;const P=[],U=[],I=[];st.forEach(([x,cy,ry,rz,e=2],j)=>{for(let i=0;i<=seg;i++){const a=i/seg*Math.PI*2,c=Math.cos(a),s=Math.sin(a),f=v=>Math.sign(v)*Math.abs(v)**(2/e);P.push(x,cy+f(c)*ry,z0+f(s)*rz);U.push(x/3,i/seg*2)}});
    for(let j=0;j<st.length-1;j++)for(let i=0;i<seg;i++){const q=j*(seg+1)+i;I.push(q,q+1,q+seg+1,q+1,q+seg+2,q+seg+1)}
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();return add(g,m,0,0,0,p)}
  /* fuselage, radome, pitot */
  loft([[-6.9,.28,.09,.07],[-5.8,.24,.2,.16],[-4.4,.14,.36,.3],[-3,.05,.55,.55,2.4],[-1.4,0,.72,.82,2.8],[0,0,.82,.88,3],[1.4,0,.85,.72,2.8],[2.6,.02,.82,.55,2.4],[3.8,.06,.7,.48],[5,.02,.56,.42]],skin);
  loft([[5,.02,.56,.42],[5.8,-.04,.44,.34],[6.5,-.1,.26,.21],[6.95,-.13,.07,.06],[7.02,-.13,.001,.001]],radome);
  const rod=(a,b,r,m,p=A)=>{const u=new T.Vector3(...a),v=new T.Vector3(...b),d=v.clone().sub(u),o=add(new T.CylinderGeometry(r,r,d.length(),12),m,0,0,0,p);o.position.copy(u).add(v).multiplyScalar(.5);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());return o};
  rod([6.9,-.13,0],[7.5,-.15,0],.025,metal);rod([-6.85,.28,0],[-7.05,.3,0],.04,dark);
  /* canopy, frame, seat and pilot area */
  loft([[2.5,.78,.01,.01],[3,.82,.34,.3],[3.6,.8,.46,.34],[4.2,.68,.45,.32],[4.85,.48,.14,.22],[5.05,.4,.01,.01]],glass,40);
  add(new T.BoxGeometry(.3,.55,.36),dark,3.35,.8,0);add(new T.BoxGeometry(.5,.14,.34),dark,4.2,.66,0);add(new T.SphereGeometry(.15,20,14),white,3.55,.98,0);
  for(const[x,ry,rz,cy]of[[3,.34,.3,.82],[4.25,.45,.32,.67]]){const c=new T.CatmullRomCurve3(Array.from({length:13},(_,i)=>{const a=-Math.PI/2+i/12*Math.PI;return new T.Vector3(x,cy+Math.cos(a)*ry,Math.sin(a)*rz)}));add(new T.TubeGeometry(c,32,.028,8),radome)}
  /* the two big air intakes */
  for(const s of[-1,1]){const z=s*.82;loft([[2.75,.02,.6,.36],[2.2,.02,.66,.45],[1,.02,.66,.4],[-.3,0,.55,.2]],skin,40,A,z);
    add(new T.CircleGeometry(1,40),dark,2.55,.02,z).scale.set(.3,.53,1);A.children.at(-1).rotation.y=Math.PI/2;
    const lip=add(new T.TorusGeometry(1,.075,10,48),steel,2.75,.02,z);lip.rotation.y=Math.PI/2;lip.scale.set(.36,.6,.8);
    add(new T.ConeGeometry(.16,.35,24),metal,2.62,.02,z).rotation.z=-Math.PI/2;
    for(let i=0;i<12;i++){const a=i/12*Math.PI*2,b=add(new T.BoxGeometry(.02,.34,.07),metal,2.57,.02+Math.cos(a)*.26,z+Math.sin(a)*.16);b.rotation.x=a}
    for(let i=0;i<4;i++)add(new T.BoxGeometry(.2,.09,.02),dark,1.75-i*.02,.28-i*.14,z+s*.44);
    /* four vectoring nozzles: cold at the front, hot at the back */
    for(const[x,y,m,r]of[[.55,-.2,radome,.34],[-1.75,-.12,metal,.3]]){const zz=s*(x>0?1.05:.9),el=new T.CatmullRomCurve3([[x+.35,y,zz-s*.2],[x+.15,y,zz+s*.1],[x-.45,y-.08,zz+s*.14]].map(p=>new T.Vector3(...p)));
      add(new T.TubeGeometry(el,24,r,24),m);for(const[t,rr]of[[.55,r*1.02],[1,r]]){const p=el.getPointAt(t),d=el.getTangentAt(t),o=add(new T.TorusGeometry(rr,.035,8,32),steel);o.position.copy(p);o.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),d)}
      const p=el.getPointAt(1),d=el.getTangentAt(1),h=add(new T.CircleGeometry(r*.92,32),dark);h.position.copy(p);h.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),d);
      for(let i=-2;i<=2;i++){const v=add(new T.BoxGeometry(.05,.035,r*1.75),metal,p.x+.02,p.y+i*r*.34,p.z)}}}
  /* a flying surface from its outline [x, span], with thickness and droop */
  function plane(pts,th,m,droop,root,y,z=0,p=A){const s=new T.Shape(pts.map(([x,w])=>new T.Vector2(x,w)));const g=new T.ExtrudeGeometry(s,{depth:th,bevelEnabled:true,bevelThickness:th*.5,bevelSize:.035,bevelSegments:3});
    g.rotateX(Math.PI/2);const q=g.attributes.position;for(let i=0;i<q.count;i++)q.setY(i,q.getY(i)+th/2-Math.max(0,Math.abs(q.getZ(i))-root)*droop);g.computeVertexNormals();return add(g,m,0,y,z,p)}
  const wing=[[1.75,0],[1.2,.8],[-.75,3.55],[-.95,3.85],[-1.75,3.85],[-1.85,3.5],[-2,2.3],[-2.6,.8],[-2.7,0]];
  const W=[...wing,...wing.slice(1,-1).reverse().map(([x,z])=>[x,-z])];plane(W,.1,skin,.21,.7,.72);
  const yw=z=>.72-Math.max(0,Math.abs(z)-.7)*.21;
  for(const s of[-1,1]){/* flap and aileron lines, wing fence, outrigger pod, navigation lamp */
    rod([-2.28,yw(1.2)+.07,s*1.2],[-1.7,yw(2.3)+.07,s*2.3],.012,dark);rod([-1.62,yw(2.4)+.07,s*2.4],[-1.58,yw(3.5)+.07,s*3.5],.012,dark);
    add(new T.BoxGeometry(.9,.14,.025),skin,.0,yw(2.4)+.1,s*2.4).rotation.y=0;
    loft([[-.7,yw(2.5)-.14,.02,.02],[-1.2,yw(2.5)-.14,.11,.1],[-1.9,yw(2.5)-.14,.11,.1],[-2.4,yw(2.5)-.14,.02,.02]],radome,20,A,s*2.5);
    add(new T.SphereGeometry(.05,12,8),s<0?red:M({color:'#2f8f4e',emissive:'#0d3a1c'}),-1.1,yw(3.85)+.03,s*3.86);
    /* pylons, drop tank and missile */
    for(const z of[1.75,3]){add(new T.BoxGeometry(.9,.28,.07),skin,-.55,yw(z)-.2,s*z)}
    loft([[1.25,yw(1.75)-.6,.005,.005],[.75,yw(1.75)-.6,.22,.22],[-.3,yw(1.75)-.6,.29,.29],[-1.4,yw(1.75)-.6,.24,.24],[-2.1,yw(1.75)-.6,.01,.01]],skin,32,A,s*1.75);
    const my=yw(3)-.42;rod([.55,my,s*3],[-1.55,my,s*3],.075,white);add(new T.SphereGeometry(.075,16,10),dark,.55,my,s*3);
    for(const x of[.2,-1.4])for(const r of[0,Math.PI/2]){const f=add(new T.BoxGeometry(.22,x<0?.42:.3,.015),white,x,my,s*3);f.rotation.x=r+Math.PI/4}
    /* 30 mm gun pod under the belly */
    loft([[2.3,-.86,.1,.1],[1.7,-.88,.19,.17],[-.6,-.86,.19,.17],[-1.2,-.8,.03,.03]],radome,24,A,s*.32);rod([2.3,-.86,s*.32],[2.6,-.86,s*.32],.04,dark);
    /* tailplanes, drooping */
    plane([[-4.45,0],[-5.6,2.05],[-6.15,2.1],[-5.85,0]].map(([x,w])=>[x,w*s]),.06,skin,.27,.2,.2);}
  /* fin, ventral fin, blade aerials */
  const fin=new T.Shape([[-3.5,0],[-5.55,2.15],[-6.35,2.2],[-6.05,0]].map(p=>new T.Vector2(...p)));add(new T.ExtrudeGeometry(fin,{depth:.07,bevelEnabled:true,bevelThickness:.035,bevelSize:.035}),skin,0,.35,-.035);
  rod([-6.05,.55,0],[-6.32,2.45,0],.014,dark);add(new T.BoxGeometry(.5,.14,.12),radome,-6,2.6,0);
  const vent=new T.Shape([[-3.6,0],[-4.2,-.55],[-4.75,-.55],[-4.7,0]].map(p=>new T.Vector2(...p)));add(new T.ExtrudeGeometry(vent,{depth:.04,bevelEnabled:false}),skin,0,-.15,-.02);
  for(const[x,y]of[[1.6,.86],[-2.2,.58]])add(new T.BoxGeometry(.3,.22,.02),white,x,y,0);
  /* markings */
  const roundel=cv(256,256,g=>{for(const[r,c]of[[126,'#f39a2b'],[84,'#f6f4ee'],[42,'#1f8a3d']]){g.fillStyle=c;g.beginPath();g.arc(128,128,r,0,7);g.fill()}}),
    words=(t,w)=>cv(w,128,g=>{g.fillStyle='#111';g.font='700 92px Arial';g.textAlign='center';g.textBaseline='middle';g.fillText(t,w/2,68)});
  const decal=(tex,w,h,x,y,z,ry=0,rx=0)=>{const o=add(new T.PlaneGeometry(w,h),new T.MeshStandardMaterial({map:tex,transparent:true,roughness:.6,polygonOffset:true,polygonOffsetFactor:-4}),x,y,z);o.rotation.set(rx,ry,0,'YXZ');o.castShadow=false;return o};
  for(const s of[-1,1]){const ry=s>0?0:Math.PI;
    decal(roundel,.62,.62,-2.55,.1,s*.72,ry);decal(words('IN 606',512),1.25,.31,-3.75,.1,s*.56,ry+s*-.14);decal(words('NAVY',384),.9,.3,-5.35,1.05,s*.076,ry);
    const f=cv(96,96,g=>{g.fillStyle='#f39a2b';g.fillRect(0,0,32,96);g.fillStyle='#f6f4ee';g.fillRect(32,0,32,96);g.fillStyle='#1f8a3d';g.fillRect(64,0,32,96)});decal(f,.45,.4,-5.65,1.6,s*.078,ry);
    const rd=decal(roundel,.75,.75,-.55,yw(2.55)+.085,s*2.55,0,-Math.PI/2);rd.rotation.set(-Math.PI/2+s*.207,0,0)}
  /* museum stand */
  add(new T.CylinderGeometry(6,6.2,.4,64),floor,0,.2,0,G);add(new T.TorusGeometry(5.7,.05,8,96),steel,0,.42,0,G).rotation.x=Math.PI/2;
  for(const x of[1.2,-2.2]){rod([x,.4,0],[x,3.6,0],.14,post,G);add(new T.CylinderGeometry(.5,.62,.25,24),post,x,.52,0,G);add(new T.BoxGeometry(.7,.14,.5),post,x,3.58,0,G)}
  return G}
