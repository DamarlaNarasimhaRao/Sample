/* Hussain Sagar Buddha, Kailasagiri trishul with damaru, street memorial statue */
import {thing} from '../00_core/kitx.js';
import {Clay,actor} from '../00_core/sculpt.js';
import {cl,noise} from '../00_core/kitx.js';
import {kit,T,mat,paint,metal,speckle,farCut} from './vizag_kit.js';
import {buddha} from './vizag_buddha.js';
const C=c=>new T.Color(c);
function trishul(far){const K=kit(far),{box,cyl,ball,rod,limb,add,slab,tube}=K;const gold=metal('#d9a53a'),stone=mat('#cfc6b4'),red=paint('#a5342a');
  cyl(6,6.5,1,stone,0,.5,0,8);cyl(4.6,5,1,stone,0,1.5,0,8);cyl(2.4,3.2,1.6,red,0,2.8,0,8);const l=[];for(let i=0;i<16;i++){const a=i/16*6.283;ball(.6,gold,Math.cos(a)*2.3,3.7,Math.sin(a)*2.3,.6,1.2,.6)}
  cyl(.32,.5,13,gold,0,10,0);for(const y of[6,11,15.8])ball(.62,gold,0,y,0,1,.7,1);
  box(4.6,.5,.6,gold,0,16.6,0);const prong=s=>limb([[0,16.6,0],[s*2.2,16.8,0],[s*2.6,18.2,0],[s*1.7,19.4,0],[s*1.9,20.2,0]],[.34,.34,.3,.2,.02],gold);prong(1);prong(-1);
  limb([[0,16.6,0],[0,18,0],[0,19,0],[0,20.4,0]],[.34,.55,.42,.02],gold);
  for(const s of[-1,1]){const c=add(new T.ConeGeometry(1,1.5,24),red,s*.95,13.4,0);c.rotation.z=s*Math.PI/2;const t=add(new T.TorusGeometry(1,.09,8,32),gold,s*1.7,13.4,0);t.rotation.y=Math.PI/2}
  
  for(const s of[-1,1])tube([[0,13.8,.45],[s*.9,12.6,.7],[s*1.1,11,.6]],.05,gold);for(const s of[-1,1])ball(.2,red,s*1.1,10.9,.6);
  return K.G}
function streetstatue(far){const K=kit(far),{box,cyl,sign,add}=K;const granite=mat('#8f8478',{map:speckle('#ffffff',['rgba(0,0,0,.35)','rgba(255,255,255,.6)'],[2,2])}),black=mat('#26262a',{roughness:.3});
  cyl(3,3.2,.35,mat('#9b968c'),0,.18,0,8);box(2.4,.4,2.4,granite,0,.55,0);box(1.7,2.2,1.7,granite,0,1.85,0);box(2.1,.3,2.1,granite,0,3.1,0);box(1.2,.8,.06,black,0,1.9,.87);sign('IN MEMORY',1,.25,0,2,.91,0,'#e6c56a');
  const c=new Clay(far?.025:.0085);c.bone('body',null,0,1);c.bone('head','body',0,1.6);
  c.LR(d=>{c.cone('body',.03,[d*.0,.98,d*.11],[.02,.55,d*.12],.105,.072).cone('body',.025,[.02,.55,d*.12],[0,.1,d*.13],.072,.05).egg('body',.02,[.06,.045,d*.14],[.13,.048,.066]);
    c.cone('body',.05,[0,1.46,d*.18],[-.02,1.13,d*.26],.072,.05);});
  c.cone('body',.05,[-.02,1.13,.26],[.02,.86,.27],.05,.035).egg('body',.02,[.03,.8,.27],[.035,.065,.03]);
  c.cone('body',.04,[-.02,1.13,-.26],[.16,1.2,-.24],.05,.038).cone('body',.02,[.16,1.2,-.24],[.2,1.42,-.2],.038,.03).egg('body',.015,[.215,1.49,-.2],[.022,.06,.042]);
  c.cone('body',.08,[0,1.0,0],[0,1.2,0],.165,.14,{sz:1.15}).cone('body',.08,[0,1.2,0],[0,1.43,0],.14,.17,{sz:1.3}).egg('body',.07,[0,1.45,0],[.11,.09,.22]);
  c.cone('body',.05,[0,1.03,0],[0,.62,0],.17,.19,{sz:1.05});c.cone('head',.025,[0,1.5,0],[.01,1.62,0],.055,.05);
  c.egg('head',.035,[.012,1.73,0],[.11,.128,.098]).egg('head',.012,[.115,1.715,0],[.026,.038,.02],[0,0,.25]).egg('head',.01,[.1,1.66,0],[.03,.013,.036]).egg('head',.02,[-.005,1.775,0],[.117,.095,.106]);
  c.LR(d=>{c.egg('head',.008,[0,1.72,d*.102],[.022,.036,.012]);c.egg('head',.008,[.115,1.748,d*.038],[.018,.011,.018],0,{neg:1});const e=new T.SphereGeometry(.0105,10,8);e.translate(.1,1.746,d*.037);c.part('head',e,'#5a3f22',1);c.tube('head',[[.112,1.772,d*.018],[.108,1.778,d*.04],[.092,1.772,d*.058]],[.006,.008,.003],'#4a321a',1,{n:8})});
  c.tube('body',[[.06,1.5,.17],[.2,1.3,.12],[.23,1.05,.04]],[.012,.012,.012],'#7a5a30',1);
  c.tube('body',[[-.06,1.52,.12],[.14,1.42,.13],[.2,1.2,.07],[.215,1.08,0],[.2,1.2,-.07],[.14,1.42,-.13],[-.06,1.52,-.12]],[.035,.04,.042,.045,.042,.04,.035],'#e07b1f',0,{n:60,ring:.2,rings:26});
  const a=C('#7a5a34'),dk=C('#4c361e'),hi=C('#a8834c'),B=c.build((q,x,y,z,n)=>{q.copy(a).lerp(dk,cl(.6*noise(x*9,y*9,z*9)+(n[1]<0?.3:0)));if(n[1]>.55)q.lerp(hi,.35)},{detail:(x,y,z)=>y<1.05&&y>.6?.006*Math.sin(Math.atan2(z,x)*22):0});
  const who=actor(B,{coat:'bronze',hair:40,rough:.45}),g=new T.Group();g.add(who.G);g.scale.setScalar(1.7);g.position.y=3.25;g.rotation.y=-Math.PI/2;K.G.add(g);
  return K.G}

/* floodlights on the statue at night */
const flood=(X,pts,pow,dist)=>{if(X.far)return;const L=pts.map(([x,y,z])=>{const l=new T.PointLight('#fff1d0',pow,dist,1.6);l.position.set(x,y,z);l.visible=false;X.add(l);return l});X.night(n=>L.forEach(l=>l.visible=!!n))};
thing('Buddha statue on lotus (Hussain Sagar)','City places',{},(B,s,X)=>{const G=buddha(X.far);const W=new T.Group();W.add(G);G.position.y=9;if(X.far)farCut(W,.12);X.add(W);flood(X,[[-9,12,11],[9,12,11]],300,45);return{info:'18 m standing Buddha on a lotus and granite base',plot:[27,27],view:{az:24,el:12,zoom:1.05}}});
thing('Kailasagiri trishul with damaru','City places',{},(B,s,X)=>{const G=trishul(X.far);if(X.far)farCut(G,.3);X.add(G);flood(X,[[-5,6,6],[5,6,6]],110,30);if(!X.far){for(let i=0;i<12;i++){const a=i*Math.PI/6;B.prop(i%2?'Flower plants - marigold':'Pot - cement planter',Math.cos(a)*8,.04,Math.sin(a)*8,a)}for(const a of[0,Math.PI/2,Math.PI,-Math.PI/2])B.prop('Park bench',Math.sin(a)*10,.04,Math.cos(a)*10,a+Math.PI)}return{info:'20 m gilded trishul with damaru on a stepped plinth',plot:[22,22],view:{az:20,el:10,zoom:1.05}}});
thing('Street memorial statue','City places',{},(B,s,X)=>{const G=streetstatue(X.far);X.add(G);flood(X,[[2.5,3.5,3]],40,14);if(!X.far)for(const x of[-2.2,2.2])for(const z of[-2.2,2.2])B.prop('Pot - cement planter',x,.35,z,x+z,{scale:.7});return{info:'Bronze figure with marigold garland on a granite plinth',plot:[7,7],view:{az:24,el:10,zoom:1.05}}});
