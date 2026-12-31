/* TOOLS of the animals: shared short helpers. Front is +x. The skeleton, actions and faces are in rig.js */
import {T} from '../00_core/ricks_style_kit.js';
import {Clay,actor} from '../00_core/sculpt.js';
import {cl,ss,mix,noise,thing} from '../00_core/kitx.js';
import {kit} from '../00_core/mini.js';
import {spl,onskin,skinned,ray,seat} from './shape.js';
import * as RIG from './rig.js';
const{legs,mouth,Beast,rigged,lifeSettings,goTo,ACTIONS,MOODS}=RIG;
export{legs,mouth,Beast,rigged,lifeSettings,goTo,ACTIONS,MOODS};
export let Q=1;/* grid coarseness: 1 near, 2.6 far */
export const setQ=v=>{Q=v};
export const TAU=Math.PI*2,PI=Math.PI;
export const C=c=>new T.Color(c),bl=(q,c,k)=>q.lerp(c,cl(k)),h1=(a,b=0)=>{const v=Math.sin(a*127.1+b*311.7)*43758.5453;return v-Math.floor(v)};
export const sph=(r,x,y,z,sx=1,sy=1,sz=1,n=14)=>{const g=new T.SphereGeometry(r,n,Math.ceil(n*.75));g.scale(sx,sy,sz);g.translate(x,y,z);return g};
export const start=(h,J)=>RIG.start(h*Q,J);
/* legs(c,joints,z,r,k) and mouth(c,line,r) come from rig.js: they also make the bones */
export const eye=(c,x,y,z,r,iris,lid,dir=[.5,.05,1],o={})=>{const[X,Y,Z]=seat(c,x,y,z,r,dir);return c.LR((d,s)=>c.eye('head',s,X,Y,d*Z,r,[dir[0],dir[1],dir[2]*d],{iris,ir:1.15,pu:.55,lid,rim:'#140e0c',up:.62,low:.62,...o}))};
export const tail=(c,pts,rad,k,ex)=>spl(c,'tail',k,pts.map((p,i)=>[p[0],p[1],p[2]||0,rad[i]]),ex);
export const paws=(c,L,r)=>c.LR(d=>{for(const[x,z]of L){c.egg('body',r*.4,[x+r*.45,r*.72,d*z],[r*1.35,r*.72,r]);for(const e of[-.55,0,.55]){c.egg('body',r*.15,[x+r*1.45,r*.52,d*z+e*r],[r*.45,r*.45,r*.33]);const g=new T.ConeGeometry(r*.1,r*.42,6);g.rotateZ(-PI/2-.5);g.translate(x+r*2,r*.32,d*z+e*r);c.part('body',g,'#1c1614',1)}}});
export const hoofs=(c,L,r,col,split)=>c.LR(d=>{for(const[x,z]of L)for(const e of split?[-1,1]:[0]){const g=new T.CylinderGeometry(r*.78,r*1.05,r*1.25,18);if(split)g.scale(1.1,1,.52);g.translate(x+(split?r*.15:0),r*.62,d*z+e*r*.5);c.part('body',g,col,1)}});
export const nose=(c,x,y,r,col='#1a1416')=>{c.part('head',sph(r,x,y,0,.8,.75,1.2),col,1);c.LR(d=>c.part('head',sph(r*.25,x+r*.62,y-r*.1,d*r*.55),'#050404',1))};

/* skin, skeleton, actions and faces. o: coat,hair,rough + rig options (rest:'paw'|'hoof', teeth, gape, soft ...) */
export const done=(c,paint,o,detail)=>{const A=new Beast(rigged(c,paint,o,detail)),G=new T.Group();G.add(A.G);G.userData.animal=A;return{G,b:A.b,animal:A,update:t=>A.update(t)}};
export const reg=(name,make,info,plot,v={})=>thing(name,'Animals',{...(v.schema||{}),...(v.life===false?{}:lifeSettings(v.actions))},(B,s,X)=>{Q=X.far?2.6:1;const a=make(B,X,s);Q=1;X.add(a.G||a);const A=a.animal;if(A){A.set(s.pose,s.mood)}if(a.update){const f=t=>{if(A){A.G.position.set(0,0,0);A.G.rotation.set(0,0,0)}a.update(t);if(A&&!A.list)goTo(A.G,A.speed,t,s.path||'on the spot',s.dist||8)};f(0);X.update(f)}const{schema,actions,life,...w}=v;return{info:info+'. Front is +x',plot,view:{az:40,el:9,zoom:1.05,...w}}});
/* one four-legged body from a list of measures */
export function quad(o){const c=start(o.h,{body:[-o.L*.6,o.y],neck:o.n0,head:o.hd,tail:o.t[0],ear:o.ear.at}),L=o.L,y=o.y;
  c.cone('body',o.k,[L*.72,y+(o.wy||0),0],[0,y-.12*o.r[1],0],o.r[0],o.r[1],{sz:o.sz||.8}).cone('body',o.k,[0,y-.12*o.r[1],0],[-L*.78,y+(o.hy||0),0],o.r[1],o.r[2],{sz:o.sz||.82});
  legs(c,o.F,o.fz,o.fr,o.k*.35);legs(c,o.H,o.hz,o.hr,o.k*.4);
  spl(c,'neck',o.k*.7,o.neck.map((p,i)=>[p[0],p[1],0,o.nr[i]]),{sz:o.nz||.75});
  const hs=o.hs;c.egg('head',hs*.3,[o.hd[0]+hs*.15,o.hd[1]+hs*.1,0],[hs*1.05,hs*.92,hs*.9]);
  if(o.sn)c.cone('head',hs*.35,[o.hd[0]+hs*.3,o.hd[1],0],[o.sn[0],o.sn[1],0],hs*.72,o.sn[2],{sz:o.snz||.9});
  if(o.jaw)c.cone('head',hs*.12,[o.hd[0]+hs*.3,o.hd[1]-hs*.55,0],[o.sn[0]-o.sn[2]*.5,o.sn[1]-o.sn[2]*.75,0],hs*.32,o.sn[2]*.5);
  const e=o.ear;c.LR((d,s)=>{if(e.type==='round')c.egg('ear'+s,hs*.12,[e.at[0],e.at[1]+e.s*.6,e.at[2]*d*1.1],[e.s*.4,e.s,e.s],0,{c:'ear'});else c.cone('ear'+s,hs*.12,[e.at[0],e.at[1],e.at[2]*d],[e.at[0]+(e.dx||0),e.at[1]+e.s,(e.at[2]+(e.dz||0))*d],e.w,e.w*.12,{c:'ear',sz:.55})});
  tail(c,o.t,o.tr,o.k*.3,{c:'tail'});return c}
/* thin hairs */
export const hair=(c,b,n,f,col,r=.004)=>{for(let i=0;i<n;i++){const[p,q]=f(i,i/(n-1));c.tube(b,[p,[(p[0]+q[0])/2,(p[1]+q[1])/2+.004,(p[2]+q[2])/2],q],[r,r*.8,r*.2],Array.isArray(col)?col[i%col.length]:col,0,{n:4,m:4})}};
export function bird(o){const c=start(o.h,{body:[0,o.y],neck:o.n[0],head:o.n[o.n.length-1],tail:o.t[0],ear:[o.n[o.n.length-1][0],o.n[o.n.length-1][1]+o.hr,.005]}),y=o.y,B=o.b;c.egg('body',o.k,[0,y,0],[B[0],B[1],B[2]],[0,0,o.tilt||.25]);spl(c,'neck',o.k,o.n.map((p,i)=>[p[0],p[1],0,o.nr[i]]));const H=o.n[o.n.length-1];c.egg('head',o.hr*.3,[H[0]+o.hr*.15,H[1]+o.hr*.1,0],[o.hr*1.15,o.hr,o.hr*.92]);
  if(o.t.length>1)tail(c,o.t,o.tr,o.k*.6,{c:'tail',sz:o.tz||2.2});const w=o.w;c.LR(d=>{c.egg('body',o.k*.18,[w[0],y+w[1],d*B[2]*.86],[w[2],w[3],B[2]*.24],[0,0,(o.tilt||.25)+.08],{c:'wing'}).cone('body',o.k*.15,[w[0]-w[2]*.5,y+w[1]-w[2]*.12,d*B[2]*.86],[w[0]-w[2]*1.45,y+w[1]-w[2]*.42,d*B[2]*.45],w[3]*.55,w[3]*.12,{sz:.42,c:'wing'})});
  const l=o.l;c.LR(d=>{c.cone('body',o.k*.4,[l[0],y-B[1]*.55,d*l[1]],[l[0]+l[2]*.2,o.th?y-B[1]-(y-B[1])*o.th:y-B[1]*1.15,d*l[1]],B[1]*(o.th?.42:.34),l[3]*1.5,{c:'thigh'});c.tube('body',[[l[0]+l[2]*.2,y-B[1]*1.1,d*l[1]],[l[0]-l[2]*.25,(y-B[1])*.55,d*l[1]],[l[0]+l[2]*.2,l[3]*1.2,d*l[1]]],[l[3]*1.1,l[3],l[3]*1.1],o.lc,1,{n:12,m:8});for(const a of[-.55,0,.55,PI])c.tube('body',[[l[0]+l[2]*.2,l[3]*1.2,d*l[1]],[l[0]+l[2]*.2+Math.cos(a)*l[4]*.6,l[3]*.95,d*l[1]+Math.sin(a)*l[4]*.6],[l[0]+l[2]*.2+Math.cos(a)*l[4]*(a===PI?.7:1),l[3]*.35,d*l[1]+Math.sin(a)*l[4]]],[l[3],l[3]*.8,l[3]*.25],o.lc,1,{n:8,m:6})});
  const b=o.beak;c.tube('head',[[H[0]+o.hr*.75,H[1]+b[3]*.3,0],[H[0]+o.hr+b[0]*.5,H[1]+b[3]*.35,0],[H[0]+o.hr+b[0],H[1]-b[1],0]],[b[2],b[2]*.7,b[2]*.08],b[4],1,{n:16,m:12});c.tube('head',[[H[0]+o.hr*.75,H[1]-b[2]*.55,0],[H[0]+o.hr+b[0]*.62,H[1]-b[2]*.6-b[1]*.2,0]],[b[2]*.62,b[2]*.08],b[5]||b[4],1,{n:8,m:10});eye(c,H[0]+o.hr*.52,H[1]+o.hr*.28,o.hr*.68,o.er||o.hr*.25,o.iris,o.lid,[.45,.05,1],{pu:.62,...(o.eo||{})});return c}
export const feath=(q,x,y,z,k,dk,a=.35)=>{const u=(x*.93+y*.37)*k*.32,v=(y*.93-x*.37)*k*.32,r=Math.floor(v),f=v-r,w=((u+(r%2)*.5)%1+1)%1-.5;bl(q,dk,a*ss(.0,.16,.32-f+w*w*2.2-.16)*ss(.5,.1,f)+a*.35*ss(.42,.5,Math.abs(w)))};
export const comb=(c,x,y,r,col='#d8182a')=>{for(let i=0;i<5;i++)c.egg('head',r*.25,[x-r*1.5+i*r*.75,y+r*(.35+.5*Math.sin((i+1)*.55)),0],[r*.45,r*.9,r*.24],[0,0,.35-i*.15],{c:'comb'})};
