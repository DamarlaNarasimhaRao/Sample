/* NEW-001  Hussain Sagar Buddha statue. Metres, stands on y=0, faces +z. Statue 18 m, plus lotus and base. */
import {T} from '../00_core/ricks_style_kit.js';
function grain(base,dots,n,rep){const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');g.fillStyle=base;g.fillRect(0,0,256,256);let s=7;const r=()=>(s=s*16807%2147483647)/2147483647;
  for(let i=0;i<n;i++){g.fillStyle=dots[i%dots.length];g.beginPath();g.arc(r()*256,r()*256,.5+r()*1.6,0,7);g.fill()}const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(rep,rep);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t}
export function buddha(far=false){
  const G=new T.Group(),mat=(o)=>new T.MeshStandardMaterial({roughness:.78,side:T.DoubleSide,...o});
  const stone=mat({map:grain('#e9e4d8',['rgba(120,112,100,.22)','rgba(255,255,255,.55)','rgba(150,135,115,.16)'],2600,3)}),
    shade=mat({color:'#cfc8b9'}),line=mat({color:'#8d857a'}),petal=mat({color:'#b8473f',roughness:.6}),petal2=mat({color:'#cf6257',roughness:.6}),
    granite=mat({map:grain('#a89f92',['rgba(60,55,50,.35)','rgba(230,225,215,.35)'],2400,4)}),rock=mat({map:grain('#7d7062',['rgba(40,32,25,.35)','rgba(180,165,140,.3)'],2000,3),flatShading:true});
  const lo=far,N=(n,min=6)=>lo?Math.max(min,Math.round(n/4)):n;
  const add=(g,m,x=0,y=0,z=0,p=G)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;p.add(o);return o};
  const smooth=(keys,y)=>{let i=0;while(i<keys.length-2&&y>keys[i+1][0])i++;const a=keys[i],b=keys[i+1],p=keys[i-1]||a,n=keys[i+2]||b,t=Math.max(0,Math.min(1,(y-a[0])/(b[0]-a[0])));
    return a.map((_,k)=>.5*((2*a[k])+(-p[k]+b[k])*t+(2*p[k]-5*a[k]+4*b[k]-n[k])*t*t+(-p[k]+3*a[k]-3*b[k]+n[k])*t*t*t))};
  /* a skin of rings: [y, half width, half depth, pleat depth, z shift] */
  function rings(keys,m,folds=0,seg=lo?48:160,rows=lo?44:150){const P=[],U=[],I=[],y0=keys[0][0],y1=keys.at(-1)[0];
    for(let j=0;j<=rows;j++){const y=y0+(y1-y0)*j/rows,[,rx,rz,d,zc]=smooth(keys,y);for(let i=0;i<=seg;i++){const a=i/seg*Math.PI*2,c=Math.cos(a),s=Math.sin(a),
        f=1+d*(Math.abs(Math.sin(a*folds*.5+Math.sin(y*.55)*.9))-.6);P.push(s*rx*f,y,c*rz*1.1*f+zc);U.push(i/seg*3,y/6)}}
    for(let j=0;j<rows;j++)for(let i=0;i<seg;i++){const q=j*(seg+1)+i;I.push(q,q+1,q+seg+1,q+1,q+seg+2,q+seg+1)}
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();return add(g,m)}
  /* a limb or finger: a path with its own thickness at each point */
  function limb(pts,rad,m,seg=20,n=48,flat=1){seg=N(seg,7);n=N(n,8);const c=new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p))),F=c.computeFrenetFrames(n,false),P=[],I=[],v=new T.Vector3();
    for(let j=0;j<=n;j++){const t=j/n,o=c.getPointAt(t),k=t*(rad.length-1),a=Math.floor(k),r=rad[a]+((rad[a+1]??rad[a])-rad[a])*(k-a);
      for(let i=0;i<=seg;i++){const q=i/seg*Math.PI*2;v.copy(F.normals[j]).multiplyScalar(Math.cos(q)*r).addScaledVector(F.binormals[j],Math.sin(q)*r);v.z*=flat;v.add(o);P.push(v.x,v.y,v.z)}}
    for(let j=0;j<n;j++)for(let i=0;i<seg;i++){const q=j*(seg+1)+i;I.push(q,q+seg+1,q+1,q+1,q+seg+1,q+seg+2)}
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(new Array(P.length/3*2).fill(0).map((_,i)=>(i%7)/7),2));g.setIndex(I);g.computeVertexNormals();
    add(g,m);for(const[e,r]of[[0,rad[0]],[1,rad.at(-1)]]){const s=add(new T.SphereGeometry(r,seg,N(12,5)),m);s.position.copy(c.getPointAt(e));s.scale.z=flat}return c}
  const ball=(r,m,x,y,z,sx=1,sy=1,sz=1)=>{const o=add(new T.SphereGeometry(r,N(48,10),N(32,7)),m,x,y,z);o.scale.set(sx,sy,sz);return o};

  /* ---- base: rock islet, granite platform, two rows of lotus petals ---- */
  const rk=new T.DodecahedronGeometry(13,2),rp=rk.attributes.position;for(let i=0;i<rp.count;i++){const x=rp.getX(i),y=rp.getY(i),z=rp.getZ(i),k=1+.13*Math.sin(x*1.7+z)*Math.cos(y*2.3-z*.9);rp.setXYZ(i,x*k,y*k*.28,z*k)}rk.computeVertexNormals();add(rk,rock,0,-6.2,0);
  add(new T.CylinderGeometry(8.6,9.2,1.4,48),granite,0,-3.1,0);add(new T.CylinderGeometry(6.4,6.8,1.2,48),granite,0,-1.8,0);add(new T.CylinderGeometry(3.9,4.2,1.3,48),petal,0,-.65,0);
  const leaf=(()=>{const g=new T.SphereGeometry(1,N(20,8),N(14,6)),p=g.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i),w=Math.max(0,1-Math.max(0,y)**1.6);p.setXYZ(i,p.getX(i)*w,y,p.getZ(i)*.32*(.3+.7*w)+y*y*.18)}g.computeVertexNormals();return g})();
  for(const[n,r,y,h,tilt,m,off]of[[22,4.25,-.75,.95,.62,petal,0],[22,3.75,-.35,.8,.3,petal2,.5]])for(let i=0;i<n;i++){const a=(i+off)/n*Math.PI*2,p=new T.Group();p.position.set(Math.sin(a)*r,y,Math.cos(a)*r);p.rotation.y=a;G.add(p);const o=add(leaf,m,0,0,0,p);o.scale.set(.62,h,.7);o.rotation.x=tilt}
  add(new T.CylinderGeometry(3.55,3.55,.45,48),shade,0,.2,0);

  /* ---- feet and ankles ---- */
  for(const s of[-1,1]){limb([[s*.8,2.3,-.1],[s*.82,1.2,-.05],[s*.84,.75,.15]],[.52,.42,.4],stone);
    limb([[s*.84,.72,-.15],[s*.9,.65,.8],[s*.95,.57,1.75]],[.38,.42,.3],stone,20,30);
    [[-.34,.2],[-.14,.17],[.03,.155],[.19,.14],[.33,.12]].forEach(([dx,r],i)=>ball(r,stone,s*.95+s*dx,.55,1.98-i*.09,1,.85,1.35))}

  /* ---- under robe, body and the pleated outer robe ---- */
  rings([[1.45,1.72,1.02,.05,0],[2.6,1.6,.98,.05,0],[5,1.66,1.02,.04,0],[7.6,1.95,1.18,.03,0],[8.8,1.98,1.22,.02,0],[9.8,1.72,1.1,.012,0],[11,1.95,1.18,.01,.04],[12.2,2.3,1.28,.008,.05],[13.1,2.46,1.14,0,0],[13.75,1.9,.92,0,-.02],[14.15,.9,.74,0,0],[14.45,.66,.66,0,0]],stone,44);
  /* hem of the outer robe and the inner garment below it */
  const band=(pts,r,m=stone)=>add(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p))),N(90,20),r,N(8,3)),m);
  for(const[y,rx,rz]of[[1.5,1.74,1.05],[2.45,1.68,1.03]])band(Array.from({length:25},(_,i)=>{const a=i/24*Math.PI*2;return[Math.sin(a)*rx,y+.06*Math.sin(a*9),Math.cos(a)*rz]}),.07);
  /* the draped folds: soft U shaped ridges down the front */
  const front=[[1.6,1.62,.99],[5,1.66,1.02],[7.6,1.95,1.18],[8.8,1.98,1.22],[9.8,1.72,1.1],[11,1.95,1.22],[12.2,2.3,1.33],[13.1,2.46,1.14],[13.75,1.9,.92],[14.2,.85,.72]];
  const depth=(x,y)=>{const[,rx,rz]=smooth(front,y);return rz*1.1*Math.sqrt(Math.max(0,1-(x/rx)**2))};
  for(let i=0;i<13;i++){const top=13.6-i*.62,sag=.75+i*.07,w=i<3?1.55+i*.14:i<7?1.72:1.55;
    band(Array.from({length:41},(_,k)=>{const u=k/20-1,x=u*w+.18*(1-u*u),y=top-sag*(1-u*u);return[x,y,depth(x,y)+.01]}),.042+.01*(i%2),stone)}
  band([[.72,14.15,.55],[1.25,13.4,1.1],[1.6,12,1.18],[1.75,10.2,1.02]],.11);band([[-.72,14.15,.55],[-.95,13.7,.92],[-.2,13.25,1.22],[.72,14.15,.55]],.09);

  /* ---- arms ---- right hand raised, palm forward (abhaya); left arm down, holding the robe */
  limb([[-2.05,13.1,-.05],[-2.62,11.9,.05],[-2.66,10.5,.35]],[.66,.62,.56],stone);
  limb([[-2.66,10.55,.3],[-2.25,10.7,1.25],[-1.75,11.7,1.72],[-1.62,12.15,1.8]],[.58,.52,.36,.28],stone);
  const hand=(x,y,z,dir,mirror)=>{const h=new T.Group();h.position.set(x,y,z);G.add(h);const q=(g,px,py,pz,sx,sy,sz)=>{const o=add(g,stone,px,py,pz,h);o.scale.set(sx,sy,sz);return o},S=new T.SphereGeometry(1,N(28,8),N(20,6)),C=new T.CapsuleGeometry(1,5,N(6,2),N(14,6));
    q(S,0,.5*dir,0,.54,.68,.22);[[-.3,.8],[-.1,.94],[.1,.91],[.3,.72]].forEach(([dx,l])=>q(C,dx*mirror,(.95+l*.45)*dir,0,l>0?.135:.135,l/6.4,.135));const t=q(C,.6*mirror,.5*dir,.06,.125,.11,.125);t.rotation.z=-.55*mirror*dir;return h};
  hand(-1.6,12.2,1.82,1,-1);
  for(let i=0;i<9;i++){const a=i/9*Math.PI*2;ball(.022,shade,-1.6+Math.cos(a)*.2,12.65+Math.sin(a)*.2,2.0)}
  limb([[2.05,13.1,-.05],[2.62,11.8,.02],[2.7,10.2,.15],[2.62,8.9,.55],[2.45,7.9,.82]],[.66,.6,.52,.4,.27],stone);
  hand(2.43,7.85,.86,-1,1);
  /* the robe hanging from both arms */
  for(const s of[-1,1]){const top=s<0?[[-2.5,13,-.2],[-2.95,11.6,-.25],[-2.9,10.3,.2]]:[[2.5,13,-.2],[2.98,10.8,-.25],[2.75,8.2,.2]];
    const bot=[[s*1.6,12,-.7],[s*1.75,6.4,-.8],[s*1.55,2.2,-.5]],A=new T.CatmullRomCurve3(top.map(p=>new T.Vector3(...p))),B=new T.CatmullRomCurve3(bot.map(p=>new T.Vector3(...p))),P=[],U=[],I=[];
    for(let j=0;j<=40;j++){const a=A.getPoint(j/40),b=B.getPoint(j/40);for(let i=0;i<=24;i++){const u=i/24,v=a.clone().lerp(b,u);v.z+=Math.sin(u*Math.PI*7)*.11*Math.sin(j/40*Math.PI*.9);v.x+=s*Math.sin(u*Math.PI)*.12;P.push(v.x,v.y,v.z);U.push(u,j/10)}}
    for(let j=0;j<40;j++)for(let i=0;i<24;i++){const q=j*25+i;I.push(q,q+1,q+25,q+1,q+26,q+25)}
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();add(g,stone)}

  /* ---- neck and head ---- */
  limb([[0,14,0],[0,14.6,.02],[0,15.05,.05]],[.72,.62,.6],stone);
  for(const y of[14.42,14.68])band(Array.from({length:13},(_,i)=>{const a=i/12*Math.PI*2;return[Math.sin(a)*.645,y-.05*Math.cos(a),Math.cos(a)*.645]}),.022,shade);
  rings([[14.72,.3,.34,0,.3],[14.95,.64,.66,0,.14],[15.35,.91,.88,0,.07],[15.9,1.0,.96,0,.03],[16.4,.98,.96,0,0],[16.9,.8,.82,0,-.03],[17.22,.4,.44,0,-.05],[17.28,.02,.02,0,-.05]],stone,0,72,60);
  const F=(x,y,off=0)=>{const[,rx,rz,,zc]=smooth([[14.72,.3,.34,0,.3],[14.95,.64,.66,0,.14],[15.35,.91,.88,0,.07],[15.9,1,.96,0,.03],[16.4,.98,.96,0,0],[16.9,.8,.82,0,-.03],[17.22,.4,.44,0,-.05]],y);return[x,y,rz*1.1*Math.sqrt(Math.max(0,1-(x/rx)**2))+zc+off]};
  for(const s of[-1,1]){band([.1,.25,.42,.6,.74].map((x,i)=>F(s*x,16.08+[0,.13,.17,.11,-.02][i],.025)),.028,shade);
    const e=F(s*.39,15.83,-.015);ball(.2,stone,e[0],e[1],e[2],1.15,.55,.5);band([.19,.3,.4,.5,.59].map((x,i)=>F(s*x,15.8+[.02,-.02,-.028,-.015,.03][i],.095)),.017,line);
    ball(.2,stone,s*1.0,15.75,-.02,.5,1.55,.9);limb([[s*1.0,15.6,0],[s*1.04,15.15,.04],[s*.98,14.72,.08]],[.12,.1,.15],stone,14,20)}
  limb([F(0,16.04,-.06),F(0,15.72,.04),F(0,15.47,.12)],[.05,.085,.13],stone,16,24);
  for(const s of[-1,1])ball(.075,stone,...F(s*.115,15.46,.03));
  band([-.3,-.17,-.06,0,.06,.17,.3].map((x,i)=>F(x,15.22+[-.0,.035,.06,.035,.06,.035,0][i],.035)),.035,shade);
  band([-.3,-.15,0,.15,.3].map((x,i)=>F(x,15.2+[0,-.025,-.03,-.025,0][i],.045)),.016,line);
  band([-.24,-.12,0,.12,.24].map((x,i)=>F(x,15.17+[.01,-.08,-.105,-.08,.01][i],.02)),.05,shade);
  ball(.045,shade,...F(0,16.3,.02));
  /* snail-shell curls, the top knot and its flame */
  const curls=[];for(let j=0;j<22;j++){const y=15.35+j*.092,[,rx,rz,,zc]=smooth([[14.72,.3,.34,0,.3],[14.95,.64,.66,0,.14],[15.35,.91,.88,0,.07],[15.9,1,.96,0,.03],[16.4,.98,.96,0,0],[16.9,.8,.82,0,-.03],[17.22,.4,.44,0,-.05],[17.32,.02,.02,0,-.05]],y),n=Math.max(4,Math.round(rx*2*Math.PI/.17));
    for(let i=0;i<n;i++){const a=(i+(j%2)*.5)/n*Math.PI*2,x=Math.sin(a)*rx,z=Math.cos(a)*rz*1.1+zc,hair=16.45+.1*Math.cos(x*3);if(z>zc+.05&&y<hair+(Math.abs(x)>.7?-.45:0))continue;if(Math.abs(x)>.8&&y<16.05&&z>-.3)continue;curls.push([x,y,z])}}
  for(let j=0;j<6;j++){const t=j/6*1.45,r=.5*Math.cos(t),n=Math.max(3,Math.round(r*2*Math.PI/.15));for(let i=0;i<n;i++){const a=(i+(j%2)*.5)/n*Math.PI*2;curls.push([Math.sin(a)*r,17.25+Math.sin(t)*.4,Math.cos(a)*r-.05])}}
  ball(.48,stone,0,17.22,-.05,1,.85,1);
  const curl=new T.InstancedMesh(new T.SphereGeometry(.095,N(12,5),N(9,4)),stone,curls.length),D=new T.Object3D();curls.forEach((c,i)=>{D.position.set(...c);D.updateMatrix();curl.setMatrixAt(i,D.matrix)});curl.castShadow=true;G.add(curl);
  limb([[0,17.6,-.05],[0,17.85,-.03],[0,18.15,-.05]],[.13,.17,.02],stone,14,20);
  G.userData.height=18;return G}
