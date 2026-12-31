/* WILD ANIMALS, second set, with their own skeletons, actions and faces. Front is +x. */
import {T} from '../00_core/ricks_style_kit.js';
import {cl,ss,mix,noise} from '../00_core/kitx.js';
import {spl,skinned,ray} from './shape.js';
import {Q,TAU,PI,C,bl,h1,sph,start,legs,mouth,ACTIONS,eye,reg} from './tools.js';
import {Wild,Ape,alive,brow} from './zoo.js';
const V3=(...a)=>new T.Vector3(...a),blend=bl;
/* toes or fingers with claws. n = bone, list of [x,y,z] starts, l length, r radius */
const toes=(c,n,x,y,z,sp,l,r,o={})=>c.LR((d,s)=>{const N=o.n||4;for(let i=0;i<N;i++){const u=N>1?i/(N-1)*2-1:0,e=u*sp,k=l*(1-.22*u*u),x1=x+k,y1=Math.max(r*.85,y-(o.dip??.4)*r);c.cone(n+s,r*.5,[x,y,d*z+e*.75],[x1,y1,d*z+e*(o.fan||1.15)],r*1.05,r*.86,{c:o.c});if(o.claw){const g=new T.ConeGeometry(o.claw*.28,o.claw,7);g.rotateZ(-PI/2-.5);g.translate(x1+r*.75+o.claw*.3,y1-r*.1,d*z+e*(o.fan||1.15));c.part(n+s,g,o.col||'#1c1614',1)}}});
/* tufts of fur: f(i) => [start,end]; they bend a little */
const tuft=(c,b,n,f,r,cols)=>{for(let i=0;i<n;i++){const[p,q,w]=f(i);c.tube(b,[p,[(p[0]*.45+q[0]*.55),(p[1]*.45+q[1]*.55)+(w||0),(p[2]*.45+q[2]*.55)],q],[r,r*.75,r*.12],cols[i%cols.length],0,{n:4,m:5})}};

/* ================= KANGAROO ================= */
const ROOA=['standing','walking','running','hopping','eating','drinking','sitting','lying','sleeping','jumping','calling','attacking','boxing','waving','clapping','scared','shaking','fainting'];
class Roo extends Ape{
  sit(t,k=1){this.do_standing(t,{},'');this.A.FL=this.A.FR=undefined;for(const s of'LR')this.leg('F',s,this.L.F.foot)}
  rest_(s){return null}
  pose(act,mood,t=0){super.pose(act,mood,t);const j=this.b.joey;if(j){const hide=/fainting|jumping|running|attacking|boxing|scared/.test(act)?1:act==='sleeping'?.55:0,n=this.slow(t,.13,6);j.position.y-=.085*hide+.012*(1+Math.sin(t*1.1))*(1-hide);j.rotation.set(0,.5*n*(1-hide),.12*Math.sin(t*.8))}return this}
  do_standing(t,f){super.do_standing(t,{wag:f.wag??1});const b=this.b;this.tail(t,.1*(f.wag??1),0,.7);b.neck.rotation.z*=.4}
  /* slow walk on five "legs": hands and tail carry it while the long hind feet swing forward together */
  do_walking(t,f){const h=this.h,T1=1.5,u=(t/T1)%1,st=.3*h,b=this.b,H=this.L.H.foot,F=this.L.F,rz=-.62,du=.6,go=(v,l)=>{v=((v%1)+1)%1;if(v<du)return[mix(.5,-.5,v/du)*st,0];const k=(v-du)/(1-du);return[mix(-.5,.5,k*k*(3-2*k))*st,Math.sin(PI*k)*l]};const q=go(u,.05*h),p=go(u+.5,.07*h),up=Math.sin(PI*cl((u-du)/(1-du)));this.body(-.05*h,-.17*h+.03*h*up,rz+.06*up,-.12);for(const s of'LR'){this.leg('H',s,[H[0]+q[0],H[1]+q[1]],-.35*up,0);const P=this.top('F')[0];this.leg('F',s,[P[0]+.12*h+p[0],.05*h+p[1]],-.9,0)}b.neck.rotation.z=.42;b.head.rotation.z=.2;this.tail(t,.03,-.25+.2*up,1);this.speed=st/du/T1}
  hop(t,rate,st,A,rz0){const h=this.h,ph=t*rate,u=((ph%1)+1)%1,du=.38,b=this.b,H=this.L.H.foot;let x,y=0,by,ca,ha=0,k;if(u<du){k=u/du;x=mix(.42,-.58,k)*st;by=-.16*h*Math.sin(PI*k);ca=-1.05*ss(.45,1,k);ha=.9*ss(.45,1,k);y=0}else{k=(u-du)/(1-du);x=mix(-.58,.42,k*k*(3-2*k))*st;by=A*h*4*k*(1-k);ca=mix(-1.05,.12,ss(.05,.8,k))-.4*Math.sin(PI*k);ha=.9*(1-k);y=by*.72+.05*h*Math.sin(PI*k)}
    const w=Math.sin(u*TAU);this.body(0,by-.06*h,rz0+.09*w,.04*w);for(const s of'LR')this.leg('H',s,[H[0]+x*.5+(u<du?x*.5:x*.5),H[1]+y],ca,ha*.3);const F=this.L.F;for(const s of'LR'){const P=this.top('F')[0];this.leg('F',s,[P[0]+.2*h,P[1]-.27*h+.03*h*w],.5,-.5)}b.neck.rotation.z=-rz0*.5-.07*w;b.head.rotation.z=-rz0*.45;this.tail(t,.02,.35+.32*Math.sin(u*TAU+2.2),1);this.speed=st/du*rate;return{ear:-.4}}
  do_running(t,f){return this.hop(t,2.05,1.25*this.h*.9,.2,-.45)}
  do_hopping(t,f){return this.hop(t,1.55,.7*this.h,.12,-.25)}
  dip(y,face){const H=this.L.H.foot,h=this.h,set=d=>{this.body(-.12*h*d,-.2*h*d,-1.0*d,-.25*d);for(const s of'LR'){this.leg('H',s,H);const P=this.top('F')[0],F=this.L.F.foot,k=ss(.35,.8,d);this.leg('F',s,[mix(F[0],P[0]+.1*h,k),mix(F[1],.045*h,k)],-.9*k,0,.12*k)}this.neckTo(-.75*d,face)};this.half(set,0,1.15,y,10)}
  do_eating(t,f){this.dip(.004*this.h+.03*this.h*cl(Math.sin(t*3)),-.6);this.tail(t,.05,-.2,1);this.b.head.rotation.x=.08*Math.sin(t*2);return{jaw:.1+.12*Math.sin(t*TAU*1.6),free:0}}
  do_drinking(t,f){this.dip(-.002*this.h,-.55);this.tail(t,.03,-.2,1);const q=Math.sin(t*TAU*2.2);return{jaw:.12+.05*q,lick:-.18+.2*q,free:0}}
  do_sitting(t,f){const h=this.h,H=this.L.H.foot;(y=>{this.body(-.06*h,y,.1,0);for(const s of'LR'){this.leg('H',s,[H[0]+.1*h,H[1]],0,0,.18);const P=this.top('F')[0];this.leg('F',s,[P[0]+.17*h,P[1]-.33*h],0,0)}})(-.2*h);this.b.head.rotation.y=.4*this.slow(t,.1,2);this.breathe(t);this.tail(t,.1,.1,1);this.tailFloor()}
  do_lying(t,f){const h=this.h,H=this.L.H.foot;this.settle(y=>{this.body(0,y,-.72,-.1);for(const s of'LR'){const P=this.top('H')[0];this.leg('H',s,[P[0]+.34*h,H[1]],0,0,.22)}},-.5*h);this.flat(.12);this.b.neck.rotation.z=.5;this.b.head.rotation.z=.3+.03*Math.sin(t);this.b.head.rotation.y=.35*this.slow(t,.09,2);this.breathe(t,1.4);this.tail(t,.1,.2,.7);this.tailFloor()}
  do_sleeping(t){this.do_lying(t,{});this.b.head.rotation.y=.12;this.half(q=>this.neckTo(.5-q,-.05),0,1.7,.02*this.h);this.breathe(t,2.2);return{shut:1,free:0,ear:-.5}}
  do_jumping(t,f){const T1=2.1,u=t%T1,h=this.h,H=this.L.H.foot;const cr=ss(0,.4,u)*(u<.5?1:0),k=cl((u-.5)/.8),fl=u>.5&&u<1.3,y=fl?h*2.6*k*(1-k)*1.1:0,la=ss(1.25,1.35,u)*ss(1.75,1.4,u);this.body(0,y-.24*h*Math.max(cr,la)-(fl?.0:0),-.3*Math.max(cr,la)-(fl?.25:0),0);const e=fl?Math.sin(PI*k):0;for(const s of'LR'){const P=this.top('H')[0];this.leg('H',s,[mix(H[0],P[0]+.12*h,e),H[1]+y*.8],-1.0*(fl?ss(0,.12,k)*ss(1,.6,k):0),0);const F=this.top('F')[0];this.leg('F',s,[F[0]+.2*h,F[1]-.26*h],.3,0)}this.tail(t,.02,.5*e-.1,1);this.b.neck.rotation.z=.15;return{ear:-.6*e}}
  do_boxing(t,f){this.do_standing(t,{wag:.3});const h=this.h,ph=t*2.1,b=this.b,o=Math.sin(ph*PI);this.body(.03*h*Math.abs(o),-.05*h+.02*h*Math.sin(t*9),.1,.05);for(const s of'LR')this.leg('H',s,[this.L.H.foot[0],this.L.H.foot[1]],0,0,.06);this.b.body.rotation.y=.16*o;b.neck.rotation.z=.05;this.after.push(()=>{for(const s of'LR'){const d=s==='L'?1:-1,k=Math.pow(Math.max(0,d*o),1.6),p=this.chest(.2+.17*k,.05*k-.02,d*(.1-.05*k));this.hand(s,p,[-.3,-1,.7],[.9,.45,-.1])}});this.tail(t,.05,-.05,1);return{ear:-.5,jaw:.12*Math.abs(o),free:.4}}
  do_attacking(t,f){const h=this.h,u=(t%1.9)/1.9,w=ss(0,.25,u)*ss(.36,.28,u),k=ss(.28,.4,u)*ss(.75,.52,u),H=this.L.H.foot;this.body(-.1*h*k,-.08*h*w+.1*h*k,.1*w+.34*k,0);for(const s of'LR'){const P=this.top('H')[0];this.leg('H',s,[mix(H[0],P[0]+.52*h,k),mix(H[1],P[1]-.12*h,k)],.95*k,0);const F=this.top('F')[0];this.leg('F',s,[F[0]+.2*h,F[1]-.2*h],.4,0,.15)}this.b.neck.rotation.z=-.2*k;this.tail(t,.02,-.42*k-.05,1);return{ear:-1,jaw:.3*k}}
  do_scared(t,f){const h=this.h,q=Math.sin(t*61)*.005*h;this.body(-.06*h,-.17*h+q,-.12,.0);for(const s of'LR'){this.leg('H',s,this.L.H.foot);const F=this.top('F')[0];this.leg('F',s,[F[0]+.13*h,F[1]-.12*h],.8,0)}this.b.head.rotation.y=.4*this.slow(t,.6,2);this.tail(t,.03,-.05,1);return{ear:-1}}
}
function kangaroo(){const c=start(.0088,{body:[0,.72],neck:[.35,1.13],head:[.46,1.37],tail:[-.2,.6],ear:[.42,1.49,.055]});
  c.cone('body',.12,[.0,.67,0],[.17,.9,0],.235,.175,{sz:.86}).cone('body',.1,[.17,.9,0],[.33,1.09,0],.175,.125,{sz:.85}).egg('body',.08,[-.07,.63,0],[.22,.21,.19]);
  legs(c,[[.31,1.06],[.275,.845],[.42,.735],[.5,.7]],.115,[.062,.038,.027,.026],.035);legs(c,[[-.0,.7],[.25,.46],[-.17,.14],[.2,.042]],.16,[.17,.085,.045,.04],.06);
  c.LR((d,s)=>{c.egg('body',.05,[.06,.6,d*.15],[.19,.2,.1],[0,0,-.6]).cone('H2'+s,.02,[-.16,.075,d*.16],[.12,.045,d*.16],.05,.042).cone('H3'+s,.015,[.16,.045,d*.155],[.36,.03,d*.15],.036,.022).cone('H3'+s,.01,[.15,.04,d*.19],[.27,.024,d*.205],.022,.016);for(const[x,z,l]of[[.375,.15,.06],[.28,.207,.035]]){const g=new T.ConeGeometry(.013,l,8);g.rotateZ(-PI/2-.2);g.translate(x+l*.4,.022,d*z);c.part('H3'+s,g,'#2a201c',1)}});
  toes(c,'F3',.5,.698,.115,.02,.045,.0095,{n:5,claw:.022,c:'hand',dip:1.2});
  spl(c,'neck',.06,[[.32,1.08,0,.125],[.4,1.24,0,.082],[.46,1.36,0,.075]],{sz:.9});
  c.egg('head',.03,[.485,1.405,0],[.092,.08,.075]).cone('head',.03,[.53,1.395,0],[.665,1.345,0],.06,.04,{sz:.92}).egg('head',.015,[.672,1.345,0],[.036,.034,.035]).cone('head',.02,[.53,1.36,0],[.65,1.315,0],.034,.024,{sz:1});
  c.LR((d,s)=>c.egg('ear'+s,.012,[.405,1.565,d*.085],[.024,.105,.043],[d*.28,d*.5,.12],{c:'ear'}).egg('ear'+s,.008,[.43,1.572,d*.092],[.02,.085,.028],[d*.28,d*.5,.12],{neg:1}));
  spl(c,'tail',.09,[[-.12,.62,0,.17],[-.38,.33,0,.105],[-.68,.13,0,.066],[-1.0,.055,0,.044],[-1.3,.035,0,.026]],{c:'tail'});
  /* pouch with the joey */c.egg('body',.05,[.245,.66,0],[.1,.135,.125],[0,0,.55],{c:'belly'}).egg('body',.02,[.31,.79,0],[.075,.035,.075],[0,0,.7],{neg:1});c.bone('joey','body',.27,.76);c.egg('joey',.012,[.29,.815,0],[.05,.046,.044],0,{c:'joey'}).cone('joey',.012,[.31,.812,0],[.372,.79,0],.03,.018,{c:'joey'}).egg('joey',.015,[.265,.76,0],[.04,.05,.038],0,{c:'joey'});
  c.LR(d=>{c.egg('joey',.006,[.268,.895,d*.036],[.012,.045,.02],[d*.25,d*.5,.1],{c:'joey'});c.part('joey',sph(.0105,.322,.832,d*.032),'#160e0a',2);c.part('joey',sph(.003,.33,.837,d*.036),'#ffffff',2);c.part('joey',sph(.0035,.384,.796,d*.007),'#120c0a',1)});c.part('joey',sph(.011,.382,.795,0,.7,.7,1.1),'#2a1c1a',1);
  c.part('head',sph(.02,.7,1.357,0,.75,.7,1.15,18),'#241a18',1);
  mouth(c,[[.708,1.334,.002],[.69,1.327,.02],[.63,1.342,.038],[.575,1.362,.05]],.0026,'#2a1a16');c.part('head',sph(1,.555,1.365,0,.024,.018,.034),'#2a0c12',1);
  eye(c,.54,1.435,.056,.0245,'#5a3416','#a8663c',[.62,.05,1],{up:.8,low:.72});brow(c,'#5a321c',{up:1.6});
  const base=C('#a9603a'),dk=C('#6e3c24'),pale=C('#ecdcc4'),J=C('#b87a52');
  return alive(Roo,c,(q,x,y,z,n,pt)=>{if(pt.c==='joey'){q.copy(J);blend(q,pale,.8*ss(.35,.375,x)+.6*ss(.8,.785,y)*(x>.3));if(y>.87&&n[0]>.3)q.set('#e0a898');return}q.copy(base);const f=noise(x*14,y*14,z*14);blend(q,dk,.25*f+.3*ss(-.2,-.8,n[0])*(x<.2&&y>.5));blend(q,pale,.95*ss(.25,.7,n[0]-.3*n[1])*(y>.42&&y<1.3&&x>.05&&pt.b!=='tail'?1:0));if(pt.c==='belly')blend(q,pale,.6);
    if(x>.45&&y>1.25){blend(q,pale,ss(1.352,1.335,y));blend(q,pale,.75*ss(.016,.008,Math.abs(y-(1.375-(x-.6)*.25)))*ss(.72,.6,x)*(Math.abs(z)>.02));blend(q,dk,.55*ss(.62,.68,x)*(y>1.34))}if(pt.c==='ear')blend(q,n[0]>.3?pale:dk,.6);if(pt.c==='hand'||y<.05)blend(q,C('#3a2a24'),.8);if(pt.c==='tail')blend(q,pale,.35*ss(-.3,-.8,n[1]))},
    {coat:'roo',hair:170,rough:.75,rest:'paw',teeth:'flat',fang:.05,gape:.55,face:-.6,neckDown:1.2,headDown:1.1,tailN:5,browR:1.7,actions:ROOA,palm:.02,rearTurn:.1})}

/* ================= GORILLA ================= */
const GORA=[...ACTIONS,'chest beating','clapping','waving','dancing','scratching','standing up'];
class Gorilla extends Ape{
  'do_chest beating'(t,f){const h=this.h,k=ss(0,.5,t),w=t*TAU*2.3,q=Math.sin(w);this.rear(k,1.02,0,0);this.b.body.rotation.x=.05*q*k;this.b.neck.rotation.z+=.12*k;this.b.head.rotation.z+=.12*k;this.breathe(t);const g=this.L.F.foot;this.hands(s=>{const d=s==='L'?1:-1,e=Math.max(0,d*q),p=this.chest(.3+.2*e,-.12+.06*e,d*(.1+.12*e));return{p:p.map((v,i)=>mix([g[0],g[1],d*.34][i],v,k)),pole:[-.2,-.5,1.4],hd:[-.15,.55,-1]}});return{jaw:.35*k*(.6+.4*Math.sin(t*3)),ear:-.4,free:.6}}
  do_attacking(t,f){const h=this.h,u=(t%1.8)/1.8,w=ss(0,.3,u)*ss(.45,.36,u),k=ss(.36,.48,u)*ss(.9,.65,u);this.rear(.55*w+.5*k,.9,.1*h*k,-.08*h*k);const b=this.b;b.head.rotation.z-=.1;this.hands(s=>{const d=s==='L'?1:-1;return{p:this.chest(.25+.35*k,.55*w-.35*k,d*(.32-.1*k)),pole:[-.3,-.3,1.2],hd:[.8,.2*w-.7*k,0]}});return{jaw:.3*w+.55*k,ear:-1}}
  do_drinking(t,f){return Wild.prototype.do_drinking.call(this,t,f)}
}
function gorilla(){const c=start(.0125,{body:[-.35,.72],neck:[.4,1.13],head:[.53,1.27],ear:[.5,1.32,.17]});
  c.cone('body',.16,[.27,1.0,0],[-.08,.86,0],.35,.34,{sz:.98}).cone('body',.14,[-.08,.86,0],[-.42,.73,0],.33,.26,{sz:.98}).LR(d=>c.egg('body',.1,[.3,1.05,d*.25],[.2,.2,.17]).egg('body',.08,[-.42,.66,d*.14],[.18,.2,.15]));
  legs(c,[[.33,1.06,.31],[.27,.63,.385],[.42,.25,.36],[.45,.07,.35]],.36,[.155,.115,.1,.075],.09);legs(c,[[-.42,.68,.17],[-.17,.42,.25],[-.41,.15,.23],[-.31,.052,.23]],.23,[.19,.125,.08,.065],.08);
  /* fists: it walks on the knuckles */c.LR((d,s)=>{c.egg('F3'+s,.025,[.46,.085,d*.35],[.075,.075,.085],0,{c:'hand'});for(const e of[-.058,-.02,.02,.058]){c.cone('F3'+s,.01,[.5,.1,d*.35+e],[.525,.035,d*.35+e],.031,.03,{c:'hand'}).cone('F3'+s,.01,[.52,.036,d*.35+e],[.455,.036,d*.35+e*.95],.029,.025,{c:'hand'})}c.cone('F3'+s,.012,[.44,.09,d*.28],[.5,.06,d*.255],.03,.024,{c:'hand'});c.egg('H3'+s,.02,[-.3,.05,d*.235],[.13,.048,.062],0,{c:'hand'})});
  toes(c,'H3',-.2,.045,.235,.05,.06,.024,{n:4,c:'hand'});c.LR((d,s)=>c.cone('H3'+s,.012,[-.28,.045,d*.18],[-.2,.035,d*.13],.03,.024,{c:'hand'}));
  c.cone('neck',.12,[.36,1.12,0],[.5,1.28,0],.24,.19,{sz:.95});
  c.egg('head',.05,[.54,1.35,0],[.165,.165,.15]).egg('head',.07,[.45,1.47,0],[.13,.13,.085],[0,0,.35]).egg('head',.035,[.655,1.4,0],[.055,.036,.12],0,{c:'face'}).egg('head',.035,[.665,1.285,0],[.085,.072,.092],0,{c:'face'}).egg('head',.03,[.64,1.225,0],[.085,.05,.075],0,{c:'face'}).egg('head',.02,[.63,1.355,0],[.06,.05,.1],0,{c:'face'});
  c.LR(d=>c.egg('head',.014,[.728,1.335,d*.026],[.028,.024,.03],0,{c:'face'}));c.LR((d,s)=>c.egg('ear'+s,.01,[.52,1.355,d*.158],[.03,.036,.017],[0,d*.5,0],{c:'face'}));
  c.LR(d=>c.part('head',sph(.0135,.752,1.332,d*.022,.6,.8,1),'#050404',1));
  mouth(c,[[.75,1.268,.002],[.74,1.262,.03],[.7,1.258,.066],[.635,1.266,.09]],.0036,'#0c0808');c.part('head',sph(1,.61,1.262,0,.035,.028,.055),'#2a0c12',1);
  eye(c,.688,1.378,.056,.0255,'#6a3a14','#38322f',[1,-.02,.35],{up:.8,low:.72,pu:.48,rim:'#080606'});brow(c,'#161412',{up:1.5,w:1.5});
  const base=C('#2c2a29'),dk=C('#171615'),sil=C('#a5a39d'),skin=C('#3b3532');
  const R=alive(Gorilla,c,(q,x,y,z,n,pt)=>{q.copy(base);const f=noise(x*9,y*9,z*9);blend(q,dk,.6*f);blend(q,sil,.85*ss(.25,.05,x)*ss(.0,.45,n[1]+.25*Math.abs(n[2]))*ss(.6,.75,y)*(pt.b==='body'?1:0));if(pt.c==='face'){q.copy(skin);blend(q,dk,.4*noise(x*40,y*40,z*40))}if(pt.c==='hand')q.copy(skin);if(x>.2&&pt.b==='body'&&n[0]>.5&&y<1.1)blend(q,skin,.55);if(pt.b==='head'&&pt.c!=='face'&&y>1.45)blend(q,C('#5a3a28'),.45)},
    {coat:'gor',hair:110,rough:.72,rest:'paw',teeth:'fang',fang:.055,gape:.62,soft:.045,face:-.35,neckDown:.9,headDown:.9,eatPitch:.6,eatWide:.12,sitUp:.62,sitKnee:.15,sitNeck:.3,sitHead:.4,sitWide:.34,rearTurn:.95,rearNeck:.4,rearHead:.45,jump:.45,rate:.6,flex:.08,headR:.16,palm:.05,lift:.09,earBack:.2,earOut:.2,actions:GORA});
  /* a fruit in the hand */const fr=new T.Group(),m=new T.MeshStandardMaterial({color:'#d8482a',roughness:.4});fr.add(new T.Mesh(new T.SphereGeometry(.05,18,14),m));const st=new T.Mesh(new T.CylinderGeometry(.004,.005,.03,6),new T.MeshStandardMaterial({color:'#4a3018'}));st.position.y=.058;fr.add(st);R.animal.prop('F3R',fr,[.545,.01,-.35],['eating']);return R}

/* ================= POLAR BEAR ================= */
const BEARA=[...ACTIONS,'standing up','waving','clapping','dancing'];
class Bear extends Ape{
  do_eating(t,f){return Wild.prototype.do_eating.call(this,t,f)}do_drinking(t,f){return Wild.prototype.do_drinking.call(this,t,f)}do_sleeping(t){return Wild.prototype.do_sleeping.call(this,t)}
  do_attacking(t,f){const h=this.h,u=(t%1.9)/1.9,w=ss(0,.35,u)*ss(.55,.42,u),k=ss(.42,.55,u)*ss(.95,.7,u),e=Math.max(w,k*.8);this.rear(e,.95,0,0);const g=this.L.F.foot;this.hands(s=>{const d=s==='L'?1:-1,p=this.chest(.35+.2*k,.42*w-.2*k,d*(.24-.08*k));return{p:p.map((v,i)=>mix([g[0],g[1],d*this.L.F.z][i],v,ss(0,.35,e))),pole:[-.4,-.7,.9],hd:[.9,.5*w-.7*k,0]}});return{jaw:.35*w+.5*k,ear:-1}}
}
function polar(){const c=start(.0145,{body:[-.5,.95],neck:[.62,1.12],head:[1.1,1.3],tail:[-1.0,1.0],ear:[1.08,1.47,.12]});
  c.cone('body',.2,[.5,1.0,0],[-.1,.92,0],.4,.42,{sz:.86}).cone('body',.2,[-.1,.92,0],[-.7,.98,0],.42,.39,{sz:.88}).egg('body',.12,[.45,1.22,0],[.3,.18,.24]);
  legs(c,[[.52,.95],[.44,.55],[.52,.28],[.57,.1]],.27,[.22,.165,.135,.125],.1);legs(c,[[-.68,.98],[-.5,.56],[-.74,.28],[-.66,.1]],.28,[.3,.18,.13,.125],.1);
  c.LR((d,s)=>{c.egg('F3'+s,.04,[.62,.075,d*.27],[.17,.078,.135]).egg('H3'+s,.04,[-.58,.072,d*.28],[.19,.074,.13])});toes(c,'F3',.72,.06,.27,.095,.06,.04,{n:5,claw:.05,fan:1.05});toes(c,'H3',-.46,.057,.28,.088,.06,.037,{n:5,claw:.04,fan:1.05});
  spl(c,'neck',.16,[[.5,1.1,0,.36],[.8,1.2,0,.255],[1.08,1.32,0,.195]],{sz:.88});
  c.egg('head',.06,[1.16,1.35,0],[.19,.165,.165]).cone('head',.06,[1.22,1.33,0],[1.46,1.265,0],.125,.078,{sz:.95}).egg('head',.03,[1.475,1.27,0],[.062,.062,.066]).cone('head',.03,[1.24,1.24,0],[1.43,1.205,0],.075,.05,{sz:1.1});c.LR((d,s)=>c.egg('ear'+s,.025,[1.07,1.51,d*.135],[.03,.06,.055],[0,d*.35,0],{c:'ear'}).egg('ear'+s,.012,[1.105,1.517,d*.145],[.022,.04,.034],[0,d*.35,0],{neg:1}));
  spl(c,'tail',.06,[[-1.02,1.05,0,.1],[-1.11,.98,0,.075],[-1.15,.88,0,.035]],{c:'tail'});
  c.part('head',sph(.043,1.522,1.3,0,.72,.66,1.1,20),'#141012',1);c.LR(d=>c.part('head',sph(.011,1.548,1.293,d*.022,.6,.8,1.2),'#000',1));
  mouth(c,[[1.535,1.235,.003],[1.51,1.228,.035],[1.4,1.232,.075],[1.27,1.262,.115]],.0058,'#18100f');c.tube('head',skinned(c,[[1.55,1.28,0],[1.55,1.258,0],[1.54,1.237,0]],.002),[.006,.006,.006],'#18100f',1,{n:6,m:6});c.part('head',sph(1,1.23,1.262,0,.055,.05,.085),'#2a0c12',1);
  eye(c,1.31,1.405,.09,.0375,'#4a2a16','#d8ccb2',[.85,.05,.62],{up:.8,low:.72,pu:.55,rim:'#120c0c'});brow(c,'#a89a7c',{up:1.6});
  const base=C('#f0e8d2'),sh=C('#d5c294'),skin=C('#2a2422');
  return alive(Bear,c,(q,x,y,z,n,pt)=>{q.copy(base);const f=noise(x*7,y*7,z*7);blend(q,sh,.35*f+.45*ss(.45,.1,y)*.6+.3*ss(-.3,-.8,n[1])*(y>.4));if(x>1.44)blend(q,C('#a89a88'),.5*ss(1.46,1.53,x));if(pt.c==='ear'&&n[0]>.4)blend(q,C('#7a6a60'),.6);if(y<.03&&n[1]<-.6)q.copy(skin)},
    {coat:'pbear',hair:85,rough:.72,rest:'paw',teeth:'fang',fang:.07,gape:.62,face:-.6,faceDrink:-.5,neckDown:1.15,eatPitch:.6,eatWide:.14,chin:.05,sleepNeck:1.0,pawWide:.26,sitUp:.8,sitKnee:.35,sitNeck:.35,sitHead:.45,sitWide:.3,sitTail:0,lieTail:0,tailRun:.2,tailN:2,rearTurn:1.1,rearArm:[.22,-.42,.06],rearTail:0,rate:.62,step:.6,lift:.1,flex:.16,jump:.5,browR:1.7,palm:.06,actions:BEARA})}

/* ================= CHEETAH ================= */
class Cheetah extends Wild{
  do_running(t,f){const r=super.do_running(t,f),ph=t*(this.o.runRate||1.75)*Math.pow(this.h,-.45),w=Math.sin(ph*TAU);this.b.neck.rotation.z+=.05;this.b.head.rotation.z+=.1;this.tail(t,.35,.75+.35*w,1.6);return r}
  /* stalks low through the grass */
  do_stalking(t,f){const h=this.h,ph=t*.62,b=this.b,st=.42*h,du=.7;this.body(0,-.24*h+.008*h*Math.sin(ph*TAU*2),-.02,.02*Math.sin(ph*TAU));this.gait(ph,st,.1*h,du,{HL:0,FL:.42,HR:.5,FR:.92});b.neck.rotation.z=-.5;b.neck2.rotation.z=-.12;b.head.rotation.z=.6;this.tail(t,.12,.1,1.4);this.speed=st/du*.62;return{ear:-.4,free:.5}}
}
const CHEA=[...ACTIONS,'stalking','standing up'];
function cheetah(){const c=start(.0088,{body:[-.32,.72],neck:[.4,.8],head:[.63,1.01],tail:[-.58,.76],ear:[.64,1.12,.085]});
  c.cone('body',.09,[.34,.7,0],[-.02,.665,0],.195,.15,{sz:.72}).cone('body',.08,[-.02,.665,0],[-.44,.73,0],.145,.165,{sz:.78}).egg('body',.06,[.33,.83,0],[.15,.085,.09]);
  legs(c,[[.36,.72],[.31,.43],[.385,.21],[.41,.06]],.115,[.105,.055,.041,.043],.04);legs(c,[[-.44,.74],[-.27,.47],[-.55,.26],[-.46,.055]],.12,[.135,.066,.036,.041],.045);
  c.LR((d,s)=>{c.egg('body',.04,[.34,.66,d*.1],[.095,.17,.055],[0,0,.2]).egg('body',.05,[-.38,.64,d*.11],[.12,.18,.065],[0,0,-.4]).egg('F3'+s,.015,[.435,.04,d*.115],[.07,.04,.052]).egg('H3'+s,.015,[-.435,.038,d*.12],[.075,.038,.05])});toes(c,'F3',.475,.034,.115,.036,.03,.0165,{claw:.016});toes(c,'H3',-.392,.032,.12,.034,.032,.016,{claw:.014});
  spl(c,'neck',.05,[[.34,.79,0,.155],[.48,.89,0,.105],[.62,1.0,0,.092]],{sz:.85});
  c.bone('whisk','head',.8,.98);c.egg('head',.03,[.665,1.035,0],[.108,.098,.098]).egg('head',.022,[.752,.998,0],[.068,.052,.06]).egg('head',.02,[.75,1.045,0],[.06,.03,.034],[0,0,-.3]);c.LR(d=>c.egg('head',.012,[.79,.99,d*.026],[.04,.03,.035]).egg('head',.02,[.68,.99,d*.06],[.055,.048,.04]));c.egg('head',.01,[.76,.955,0],[.06,.031,.05]);
  c.LR((d,s)=>c.egg('ear'+s,.015,[.63,1.135,d*.085],[.024,.045,.042],[0,d*.4,0],{c:'ear'}).egg('ear'+s,.007,[.655,1.14,d*.092],[.018,.031,.027],[0,d*.4,0],{neg:1}));
  spl(c,'tail',.035,[[-.56,.79,0,.058],[-.76,.62,0,.04],[-.95,.42,0,.034],[-1.14,.33,0,.033],[-1.33,.38,0,.028]],{c:'tail'});
  c.part('head',sph(.0215,.832,1.012,0,.7,.62,1.15,18),'#1c1414',1);mouth(c,[[.836,.972,.002],[.825,.969,.024],[.78,.967,.05],[.705,.98,.078]],.003,'#1a1010');c.tube('head',skinned(c,[[.84,1.0,0],[.84,.987,0],[.838,.973,0]],.001),[.003,.0035,.0035],'#1a1010',1,{n:6,m:6});c.part('head',sph(1,.69,.973,0,.03,.03,.05),'#2a0c12',1);
  c.LR(d=>{for(let i=0;i<4;i++)c.tube('whisk',[[.805,.995-i*.006,d*.052],[.82,1.0-i*.011,d*(.12+i*.005)],[.785,.976-i*.017,d*(.17+i*.004)]],[.0018,.0013,.0005],'#f4f0e4',1,{n:8,m:5});
    /* tear line from the eye to the mouth */c.tube('head',skinned(c,[[.782,1.03,d*.04],[.8,1.01,d*.046],[.795,.99,d*.062],[.765,.972,d*.07]],-.0012),[.0042,.0055,.005,.0025],'#17100c',0,{n:14,m:7})});
  eye(c,.748,1.055,.05,.0265,'#d08a22','#c99448',[1,.05,.5],{up:.8,low:.72,pu:.48});brow(c,'#3a2412',{up:1.6,w:.85});
  const base=C('#dca85c'),pale=C('#f7ecd6'),dk=C('#1c120c'),h3=(a,b,d)=>{const v=Math.sin(a*127.1+b*311.7+d*74.7)*43758.5453;return v-Math.floor(v)};
  const spot=(x,y,z,S,r)=>{const X=Math.floor(x/S),Y=Math.floor(y/S),Z=Math.floor(z/S);let d=9;for(let i=-1;i<2;i++)for(let j=-1;j<2;j++)for(let k=-1;k<2;k++){const u=X+i,v=Y+j,w=Z+k;d=Math.min(d,Math.hypot(x-(u+.2+.6*h3(u,v,w))*S,y-(v+.2+.6*h3(v,w,u))*S,z-(w+.2+.6*h3(w,u,v))*S)/(.75+.5*h3(u,w,v)))}return ss(r*1.12,r*.88,d)};
  return alive(Cheetah,c,(q,x,y,z,n,pt)=>{q.copy(base);const f=noise(x*12,y*12,z*12),hd=pt.b==='head'||pt.b.startsWith('ear')||pt.b==='whisk',az=Math.abs(z),be=ss(-.2,-.65,n[1])*ss(.42,.5,y)*(hd?0:1)+ss(.05,.02,y);blend(q,C('#c48a44'),.3*f+.25*ss(.8,.88,y)*(hd?0:1));blend(q,pale,be+(hd?ss(.995,.97,y)*ss(.66,.72,x)+.9*ss(.036,.022,Math.hypot(x-.75,y-1.05,az-.05)-.012)+.8*ss(.045,.02,Math.hypot(x-.795,y-.985,az-.03)):.7*ss(.55,.85,n[0])*(x>.42&&y>.55?1:0)));
    if(pt.c==='tail'){if(x<-1.0)blend(q,dk,ss(.2,.5,Math.sin(x*52)));else blend(q,dk,spot(x,y,z,.05,.0125));if(x<-1.31)q.copy(pale)}else if(pt.c==='ear'){if(n[0]>.3)blend(q,pale,.8);else blend(q,dk,.8*ss(1.12,1.14,y))}else if(!(hd&&x>.735)&&be<.6)blend(q,dk,hd?spot(x,y,z,.032,.0065):y<.4?spot(x,y,z,.044,.0095)*ss(.08,.14,y):spot(x,y,z,.058,.0162))},
    {coat:'cheet',hair:230,rough:.7,rest:'paw',teeth:'fang',fang:.09,gape:.65,face:-.62,faceDrink:-.5,neckDown:1.25,eatPitch:.6,eatWide:.1,chin:.05,sleepNeck:1.2,pawWide:.22,flex:.36,runRate:1.9,runStep:1.45,browR:1.8,tailRun:.7,tailN:6,lieTail:.3,rearTurn:1.15,actions:CHEA})}

/* ================= MONGOOSE ================= */
class Mongoose extends Wild{
  /* sniffs along the ground */
  do_sniffing(t,f){const h=this.h,ph=t*1.0;this.bow(.05*h,-.35);const b=this.b;b.neck.rotation.y=.35*Math.sin(t*1.7);b.head.rotation.y=.2*Math.sin(t*1.7+.6);b.head.rotation.z+=.05*Math.sin(t*19);this.tail(t,.2,this.o.tailUp||0,1.2);return{free:0}}
}
const MONA=[...ACTIONS,'standing up','sniffing'];
function mongoose(){const c=start(.0027,{body:[-.09,.105],neck:[.12,.12],head:[.185,.15],tail:[-.16,.11],ear:[.183,.176,.021]});
  spl(c,'body',.02,[[.13,.115,0,.04],[.05,.112,0,.046],[-.05,.11,0,.047],[-.14,.112,0,.043]],{sz:.92});c.egg('body',.015,[-.15,.105,0],[.034,.038,.034]);
  legs(c,[[.115,.105],[.1,.062],[.112,.03],[.12,.011]],.028,[.026,.0135,.0098,.0092],.01);legs(c,[[-.135,.105],[-.098,.064],[-.15,.034],[-.132,.011]],.03,[.034,.016,.0092,.009],.012);
  c.LR((d,s)=>c.egg('F3'+s,.004,[.126,.0085,d*.028],[.0165,.0078,.0105],0,{c:'hand'}).egg('H3'+s,.004,[-.126,.0085,d*.03],[.0205,.0076,.0105],0,{c:'hand'}));toes(c,'F3',.135,.0075,.028,.0078,.009,.0036,{n:4,claw:.0068,c:'hand'});toes(c,'H3',-.112,.0072,.03,.0075,.009,.0035,{n:4,claw:.0055,c:'hand'});
  spl(c,'neck',.014,[[.115,.118,0,.037],[.155,.135,0,.03],[.19,.15,0,.027]],{sz:.95});
  c.egg('head',.008,[.2,.155,0],[.034,.0265,.027]).cone('head',.009,[.215,.151,0],[.253,.143,0],.018,.0095,{sz:1}).egg('head',.005,[.256,.1435,0],[.0092,.0088,.0095]).cone('head',.006,[.21,.14,0],[.247,.1345,0],.0115,.0066);c.bone('whisk','head',.25,.142);
  c.LR((d,s)=>c.egg('ear'+s,.004,[.18,.172,d*.0245],[.0075,.0115,.0105],[0,d*.5,0],{c:'ear'}).egg('ear'+s,.002,[.1865,.1725,d*.0275],[.006,.008,.007],[0,d*.5,0],{neg:1}));
  spl(c,'tail',.012,[[-.165,.112,0,.0285],[-.235,.082,0,.024],[-.32,.052,0,.0195],[-.41,.04,0,.0125],[-.48,.044,0,.0045]],{c:'tail'});
  c.part('head',sph(.0054,.2655,.1468,0,.75,.72,1.15),'#4a2a26',1);mouth(c,[[.266,.1395,.0004],[.262,.1383,.0055],[.243,.1398,.0125],[.219,.1445,.0205]],.0008,'#2a1614');c.part('head',sph(1,.213,.1445,0,.008,.0065,.013),'#2a0c12',1);
  c.LR(d=>{for(let i=0;i<4;i++)c.tube('whisk',[[.253,.1435-i*.001,d*.008],[.257,.1445-i*.0025,d*(.026+i*.002)],[.246,.139-i*.004,d*(.04+i*.002)]],[.0004,.0003,.0001],'#e8e0d0',1,{n:7,m:4})});
  eye(c,.2265,.162,.0178,.0078,'#b8622c','#8a6a4c',[.72,.08,1],{up:.82,low:.74,pu:.55});brow(c,'#4a3626',{up:1.6});
  const base=C('#9a8a70'),dk=C('#4a3d2e'),pale=C('#d9ccb0'),red=C('#a8623a');
  return alive(Mongoose,c,(q,x,y,z,n,pt)=>{q.copy(base);const f=noise(x*620,y*260,z*620),g=noise(x*40,y*40,z*40);blend(q,dk,.62*ss(.42,.62,f));blend(q,pale,.5*ss(.42,.3,f));blend(q,red,.45*ss(.19,.22,x)*(y>.12)+.35*ss(.05,.03,y)+.25*g*(y>.12&&x<0));blend(q,pale,.55*ss(-.3,-.8,n[1])*(y>.045));if(pt.c==='hand')blend(q,dk,.75);if(pt.c==='ear')blend(q,n[0]>.3?C('#c08a78'):dk,.45);if(pt.c==='tail'){blend(q,dk,.3+.2*Math.sin(x*150));blend(q,red,.6*ss(-.42,-.47,x))}},
    {coat:'mong',hair:460,rough:.8,rest:'paw',teeth:'fang',fang:.05,gape:.6,face:-.6,neckDown:1.2,eatPitch:.5,eatWide:.12,chin:.05,sleepNeck:1.0,pawWide:.2,flex:.3,rate:.95,runRate:2.1,tailN:7,tailRun:.45,lieTail:.1,rearTurn:1.32,rearArm:[.18,-.42,.0],rearTail:-.75,sitTail:.6,browR:1.8,actions:MONA})}

/* ================= HEDGEHOG: rolls into a ball of spines ================= */
const HOGA=['standing','walking','running','eating','drinking','sniffing','curling up','rolling','sitting','lying','sleeping','jumping','calling','attacking','scared','shaking','waving','fainting'];
class Hog extends Wild{
  curl(k,roll=0,x=0){const b=this.b,B=this.ball;if(!B)return;const h=this.h,R=B.userData.R;const e=ss(0,.75,k),n=ss(.45,1,k);for(const s of'LR')for(const l of'FH'){b[l+'0'+s].scale.setScalar(Math.max(.02,1-.98*n));b[l+'0'+s].position.y+=.018*n}b.neck.rotation.z-=.9*e;b.head.rotation.z-=1.0*e;const w=Math.max(.02,1-.98*n);b.neck.position.x-=.03*n;b.neck.scale.setScalar(w);if(b.tail)b.tail.scale.setScalar(w);const q=mix(1,.84,n);b.body.scale.set(mix(1,.72,n),mix(1,.94,n),mix(1,.92,n));
    B.visible=k>.42;B.scale.setScalar(mix(.55,1,ss(.42,.9,k)));B.position.set(x+.0,Math.max(R*1.0*mix(.8,1,n),.01),0);B.rotation.z=roll;if(n>.97){b.body.scale.setScalar(.02);b.body.position.set(0,R,0)}else b.body.position.y-=.012*n;this.balled=k>.42}
  pose(act,mood,t=0){this.balled=false;if(this.ball)this.ball.visible=false;super.pose(act,mood,t);return this}
  contact(act){if(this.balled)return;super.contact(act)}
  'do_curling up'(t,f){const u=t%6,k=ss(.3,1.3,u)*ss(5.2,4.3,u);this.do_standing(t,f);this.after.push(()=>this.curl(k,k>.97?.05*Math.sin(t*5):0));return{shut:k>.3?1:undefined,free:.3}}
  do_rolling(t,f){this.do_standing(t,f);const v=.34,R=this.ball?this.ball.userData.R:.09,k=ss(0,.7,t);this.speed=v*ss(.55,.8,t);this.after.push(()=>this.curl(k,-v*Math.max(0,t-.6)/R));return{shut:1,free:.2}}
  do_sleeping(t){this.do_standing(t,{});this.after.push(()=>this.curl(1,.03*Math.sin(t*1.4)));this.after.push(()=>{const q=1+.018*Math.sin(t*TAU*.3);this.ball&&this.ball.scale.set(q,1/q,q)});return{shut:1}}
  do_scared(t,f){const r=super.do_scared(t,f);const k=.36*ss(0,.5,t);this.after.push(()=>this.curl(k));return r}
  do_sniffing(t,f){return Mongoose.prototype.do_sniffing.call(this,t,f)}
  do_waving(t,f){const q=Math.sin(t*TAU*1.4);this.do_sitting(t,f);this.after.push(()=>{const j=this.K.bones[this.K.bi.F0R],S=this.at('F0R',[j.x,j.y,j.z]);this.hand('R',[S.x+.028,S.y+.022,S.z-.012-.008*q],[-.3,-.6,1],[.4,1,.3*q])});return{free:.6}}
}
/* one spine: pale, dark band, pale tip */
const spines=(c,b,P,len,rad,lean)=>{const g0=new T.CylinderGeometry(rad*.12,rad,len,5,4);g0.translate(0,len*.42,0);const U=V3(0,1,0),col=['#efe2c4','#5a3f2a','#3a281a','#e8d8b8'].map(C);P.forEach(([p,n],i)=>{const g=g0.clone(),d=V3(...n).add(V3(...lean)).add(V3(h1(i,1)-.5,h1(i,2)-.5,h1(i,3)-.5).multiplyScalar(.45)).normalize();const m=new T.Matrix4().compose(V3(...p),new T.Quaternion().setFromUnitVectors(U,d),V3(1,.85+.3*h1(i,4),1));g.applyMatrix4(m);const a=V3(...p),L=len;c.part(b,g,'#ffffff',0,(q,x,y,z)=>{const u=V3(x,y,z).sub(a).dot(d)/L;q.copy(u<.35?col[0]:u<.55?col[1]:u<.72?col[2]:col[3])})})};
function hedgehog(){const c=start(.0024,{body:[-.03,.062],neck:[.055,.055],head:[.085,.058],tail:[-.105,.04],ear:[.075,.082,.03]});
  c.egg('body',.02,[-.02,.066,0],[.098,.056,.062]).egg('body',.018,[-.055,.066,0],[.066,.054,.06]);
  legs(c,[[.045,.045],[.042,.027],[.05,.014],[.055,.007]],.034,[.018,.0105,.008,.0068],.008);legs(c,[[-.068,.045],[-.05,.028],[-.075,.015],[-.064,.007]],.036,[.022,.012,.008,.0068],.009);
  c.LR((d,s)=>c.egg('F3'+s,.003,[.059,.0058,d*.034],[.0115,.0056,.0082],0,{c:'hand'}).egg('H3'+s,.003,[-.06,.0058,d*.036],[.0145,.0056,.0082],0,{c:'hand'}));toes(c,'F3',.065,.005,.034,.0062,.0055,.0025,{n:4,claw:.0045,c:'hand'});toes(c,'H3',-.05,.005,.036,.006,.0055,.0025,{n:4,claw:.004,c:'hand'});
  c.cone('neck',.014,[.04,.06,0],[.085,.06,0],.044,.036);c.egg('head',.008,[.092,.062,0],[.034,.031,.034]).cone('head',.01,[.108,.057,0],[.143,.05,0],.018,.0082).egg('head',.004,[.146,.0502,0],[.008,.0075,.008]).cone('head',.006,[.1,.045,0],[.135,.042,0],.0125,.0062);
  c.LR((d,s)=>c.egg('ear'+s,.004,[.078,.088,d*.032],[.006,.0125,.0115],[d*.3,d*.5,0],{c:'ear'}).egg('ear'+s,.002,[.083,.089,d*.0345],[.005,.009,.008],[d*.3,d*.5,0],{neg:1}));
  spl(c,'tail',.006,[[-.108,.045,0,.012],[-.12,.036,0,.008],[-.128,.031,0,.0035]],{c:'hand'});
  c.part('head',sph(.0068,.1555,.0535,0,.85,.8,1.1),'#17110f',1);mouth(c,[[.154,.0465,.0004],[.15,.0452,.0052],[.132,.0465,.0115],[.112,.0505,.0195]],.0008,'#2a1614');c.part('head',sph(1,.107,.0505,0,.0065,.006,.012),'#2a0c12',1);
  eye(c,.12,.0705,.0195,.0088,'#2a170c','#8a6a4c',[.75,.12,1],{up:.84,low:.76,pu:.62});brow(c,'#4a3424',{up:1.55});
  /* spines over the back */const f=c.field(c.p.filter(q=>q.b==='body')),P=[],N=Q>1?260:900,B=[-.028,.062];for(let i=0;i<N*1.6&&P.length<N;i++){const a=(i+.5)/(N*1.6),y=1-a*1.32,r=Math.sqrt(Math.max(0,1-y*y)),g=i*2.39996,D=[Math.cos(g)*r,y,Math.sin(g)*r];if(D[1]<-.12||D[0]>.9||D[0]>.72&&D[1]<.3)continue;const p=ray(c,[B[0],B[1],0],D,-.002,.2);if(p[1]<.05||p[0]>.074||p[0]>.05&&p[1]<.066)continue;const e=1e-3,n=V3(f(p[0]+e,p[1],p[2])-f(p[0]-e,p[1],p[2]),f(p[0],p[1]+e,p[2])-f(p[0],p[1]-e,p[2]),f(p[0],p[1],p[2]+e)-f(p[0],p[1],p[2]-e)).normalize();P.push([p,n.toArray()])}
  spines(c,'body',P.filter(p=>p[0][0]<=.045),.029,.0015,[-.55,.12,0]);spines(c,'neck',P.filter(p=>p[0][0]>.045),.024,.0014,[-.35,.35,0]);
  const base=C('#c9a985'),dk=C('#5e4330'),pale=C('#ecdcc0');
  const R=alive(Hog,c,(q,x,y,z,n,pt)=>{q.copy(base);const g=noise(x*90,y*90,z*90);blend(q,dk,.35*g);blend(q,pale,.6*ss(.05,.03,y)*(x<.09));if(pt.b==='body'&&y>.055)blend(q,dk,.8);if(pt.b==='head')blend(q,dk,.65*ss(.022,.012,Math.hypot(x-.122,y-.068,Math.abs(z)-.018))+.4*ss(.13,.15,x));if(pt.c==='hand')blend(q,C('#7a5a48'),.7);if(pt.c==='ear')blend(q,C('#a07a68'),.6)},
    {coat:'hog',hair:520,rough:.8,rest:'paw',teeth:'fang',fang:.045,gape:.6,face:-.3,neckDown:.55,headDown:.6,eatPitch:.4,eatWide:.1,chin:.05,sleepNeck:.5,rate:.62,step:.62,runRate:1.25,flex:.05,jump:.7,sitTurn:.5,tailN:1,browR:1.6,earOut:.3,earBack:.3,actions:HOGA});
  /* the ball */const A=R.animal,rb=.066,bc=new (c.constructor)(1);bc.bi={x:0};bc.bones=[{n:'x'}];const S=[],M=Q>1?330:1050;for(let i=0;i<M;i++){const y=1-2*(i+.5)/M,r=Math.sqrt(1-y*y),g=i*2.39996,n=[Math.cos(g)*r,y,Math.sin(g)*r];S.push([n.map(v=>v*rb),n])}spines(bc,'x',S,.029,.0016,[0,0,0]);bc.part('x',sph(rb*1.0,0,0,0,1,1,1,28),'#5e4330',0);
  const gm=bc.hard[0],pos=[],nor=[],col=[];for(const g of gm){pos.push(...g.attributes.position.array);nor.push(...g.attributes.normal.array);col.push(...g.attributes.color.array)}const bg=new T.BufferGeometry();bg.setAttribute('position',new T.Float32BufferAttribute(pos,3));bg.setAttribute('normal',new T.Float32BufferAttribute(nor,3));bg.setAttribute('color',new T.Float32BufferAttribute(col,3));const ball=new T.Mesh(bg,new T.MeshStandardMaterial({vertexColors:true,roughness:.7}));ball.castShadow=ball.receiveShadow=true;ball.userData.R=rb+.0245;ball.visible=false;A.G.add(ball);A.ball=ball;return R}

/* ================= KOALA, on its branch or on the ground ================= */
const KOAA=[...ACTIONS,'clapping','waving','dancing','scratching','hiding eyes'];
class Koala extends Ape{
  do_drinking(t,f){return Wild.prototype.do_drinking.call(this,t,f)}
  do_lying(t,f,m){const r=super.do_lying(t,f,m);this.neckTo(-.2,-.05);this.b.head.rotation.y=.25;return r}
  do_attacking(t,f){this.sit(t,.2);const u=(t%1.6)/1.6,k=ss(.2,.4,u)*ss(.9,.6,u);this.hands(s=>{const d=s==='L'?1:-1;return{p:this.chest(.3+.3*k,.35-.35*k,d*.2),pole:[-.4,-.6,1],hd:[.8,.6-1.1*k,0]}});return{jaw:.5*k,ear:-.8,free:.5}}
}
const BR=.62;/* height of the top of the branch */
function koalaA(B,X,s){const c=start(.0052,{body:[-.13,.21],neck:[.12,.29],head:[.19,.36],ear:[.17,.45,.1]});
  c.cone('body',.05,[.08,.255,0],[-.04,.22,0],.112,.125,{sz:.95}).cone('body',.05,[-.04,.22,0],[-.15,.205,0],.125,.122,{sz:.98});
  legs(c,[[.095,.27],[.075,.15],[.115,.062],[.13,.026]],.075,[.062,.046,.038,.03],.028);legs(c,[[-.14,.2],[-.055,.125],[-.145,.06],[-.115,.026]],.082,[.082,.056,.037,.03],.03);
  c.LR((d,s)=>c.egg('F3'+s,.01,[.142,.022,d*.075],[.038,.02,.03],0,{c:'hand'}).egg('H3'+s,.01,[-.1,.022,d*.082],[.045,.02,.03],0,{c:'hand'}));toes(c,'F3',.163,.02,.075,.022,.026,.0105,{n:4,claw:.02,c:'hand'});toes(c,'H3',-.072,.02,.082,.021,.024,.0105,{n:4,claw:.017,c:'hand'});
  c.cone('neck',.04,[.11,.29,0],[.18,.35,0],.095,.085);c.egg('head',.025,[.205,.385,0],[.098,.092,.105]).egg('head',.022,[.27,.352,0],[.046,.042,.058],0,{c:'muz'}).egg('head',.014,[.262,.325,0],[.042,.026,.043],0,{c:'muz'});c.LR(d=>c.egg('head',.025,[.2,.35,d*.06],[.06,.05,.05]));
  c.LR((d,s)=>c.egg('ear'+s,.015,[.175,.455,d*.123],[.026,.06,.058],[0,d*.35,0],{c:'ear'}).egg('ear'+s,.009,[.202,.455,d*.13],[.02,.042,.04],[0,d*.35,0],{neg:1}));
  c.LR((d,s)=>{tuft(c,'ear'+s,Q>1?14:46,i=>{const a=i*2.4,r=.034*Math.sqrt((i%23)/23),p=[.196,.45+Math.cos(a)*r,d*(.13+Math.sin(a)*r*.9)];return[p,[p[0]+.026,p[1]-.012+Math.cos(a)*.03,p[2]+d*(.014+Math.max(0,Math.sin(a))*.03)]]},.0042,['#f4f0ea','#e2dcd4','#ffffff']);tuft(c,'ear'+s,Q>1?12:40,i=>{const a=-.9+i/39*3.6,p=[.176+.012*((i%3)-1),.455+Math.cos(a)*.054,d*(.123+Math.sin(a)*.052)];return[p,[p[0]-.004,p[1]+Math.cos(a)*.026,p[2]+d*Math.sin(a)*.028]]},.005,['#9a958f','#b3aea7','#837e79'])});
  /* big black nose */const no=new T.SphereGeometry(1,26,20);no.scale(.017,.034,.0205);no.rotateZ(.25);no.translate(.312,.376,0);c.part('head',no,'#1c1819',1);c.LR(d=>c.part('head',sph(.0055,.3275,.355,d*.0085,.6,1,.8),'#050404',1));
  mouth(c,[[.312,.333,.0006],[.308,.3315,.015],[.288,.331,.035],[.255,.336,.054]],.0019,'#1c1012');c.part('head',sph(1,.244,.334,0,.014,.013,.03),'#2a0c12',1);
  eye(c,.283,.409,.052,.0165,'#8a4a1c','#8f8a85',[1,.02,.42],{up:.82,low:.74,pu:.52});brow(c,'#4e4a47',{up:1.55});
  const base=C('#8f8a85'),dk=C('#5f5a57'),pale=C('#f0ebe2');
  const R=alive(Koala,c,(q,x,y,z,n,pt)=>{q.copy(base);const f=noise(x*28,y*28,z*28);blend(q,dk,.45*f+.2*ss(.1,-.15,x));blend(q,C('#a08c7c'),.3*ss(.25,.35,y)*(x<.08));if(pt.b!=='head'&&!pt.b.startsWith('ear'))blend(q,pale,.9*ss(.3,.75,n[0]-.35*n[1])*(x>.05&&y>.13&&pt.b!=='F1L'&&pt.b!=='F1R'?1:0)+.7*ss(-.4,-.8,n[1])*(y>.09?1:0));if(pt.b==='head')blend(q,pale,.8*ss(.345,.325,y)*ss(.2,.25,x));if(pt.c==='muz')blend(q,pale,.25);if(pt.c==='hand')blend(q,dk,.75);if(pt.c==='ear')blend(q,n[0]>.3?pale:base,.8);if(x<-.2)blend(q,pale,.7*ss(.35,.6,f)*(n[0]<-.3?1:0))},
    {coat:'koala',hair:240,rough:.85,rest:'paw',teeth:'flat',fang:.05,gape:.55,soft:.016,face:-.5,neckDown:.8,headDown:.9,eatPitch:.6,eatWide:.1,sitUp:.95,sitKnee:.3,sitNeck:.4,sitHead:.5,sitWide:.3,rearTurn:1.05,rearNeck:.4,rearHead:.55,jump:.6,rate:.5,step:.5,flex:.08,headR:.24,palm:.045,earBack:.25,earOut:.25,browR:1.7,actions:KOAA});
  const A=R.animal,green=new T.MeshStandardMaterial({color:'#6f9a55',roughness:.55,side:T.DoubleSide}),leaf=(l,w)=>{const S=new T.Shape();S.moveTo(0,0);S.quadraticCurveTo(l*.4,w,l,0);S.quadraticCurveTo(l*.4,-w,0,0);const g=new T.ShapeGeometry(S,8),p=g.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,.12*l*Math.sin(p.getX(i)/l*2.6)-Math.abs(p.getY(i))*.25);g.computeVertexNormals();return g},brown=new T.MeshStandardMaterial({color:'#7a5a3c',roughness:.9});
  {const g=new T.Group(),st=new T.Mesh(new T.CylinderGeometry(.003,.004,.13,6),brown);g.add(st);for(let i=0;i<5;i++){const m=new T.Mesh(leaf(.085,.016),green);m.position.y=.02+i*.012;m.rotation.set(0,i*1.4,.5);g.add(m)}g.rotation.x=PI/2;A.prop('F3R',g,[.175,.004,-.075],['eating'])}
  if(s.branch===false)return R;
  if(s.path)s.path='on the spot';A.G.parent.remove(A.G);const up=new T.Group();up.position.y=BR;up.add(A.G);R.G.add(up);
  /* gum tree: a stem and one thick flat-topped branch that never moves */
  const wood=(pts,rad,n,m,flat)=>{const cv=new T.CatmullRomCurve3(pts.map(p=>V3(...p))),fr=cv.computeFrenetFrames(n),P=[],K=[],I=[],q=new T.Color();for(let i=0;i<=n;i++){const t=i/n,o=cv.getPointAt(t),f=t*(rad.length-1),j=Math.min(rad.length-2,f|0),r0=mix(rad[j],rad[j+1],f-j);for(let k=0;k<=m;k++){const a=k/m*TAU,d=fr.normals[i].clone().multiplyScalar(Math.cos(a)).addScaledVector(fr.binormals[i],Math.sin(a));const b=noise(o.x*9+d.x*2,o.y*9+d.y*2,d.z*2+o.z*9),r=r0*(1+.1*(b-.5));let y=o.y+d.y*r;if(flat!=null&&o.x>-.4)y=Math.min(y,flat+.0025*(b-.5));P.push(o.x+d.x*r,y,o.z+d.z*r);q.set('#9c8f7e').lerp(new T.Color('#5f5145'),cl(1.6*(noise(o.x*6+d.x,o.y*3.2,d.z*2.2+o.z)-.35))).lerp(new T.Color('#7e6450'),.35*b);K.push(q.r,q.g,q.b);if(i&&k){const e=i*(m+1)+k;I.push(e-m-2,e-1,e-m-1,e-m-1,e-1,e)}}}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(K,3));g.setIndex(I);g.computeVertexNormals();const M=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,roughness:.9,side:T.DoubleSide}));M.castShadow=M.receiveShadow=true;return M};
  const W=new T.Group();W.add(wood([[-.62,0,0],[-.6,.35,.01],[-.57,.75,0],[-.6,1.12,-.02],[-.55,1.42,0]],[.19,.125,.1,.075,.05],40,22),wood([[-.58,.42,0],[-.42,.5,0],[-.15,BR-.075,0],[.15,BR-.078,0],[.5,BR-.07,0],[.78,BR-.02,.02]],[.1,.12,.125,.12,.1,.06],60,24,BR),wood([[-.58,1.15,0],[-.38,1.32,.05],[-.2,1.42,.1]],[.045,.03,.012],16,10),wood([[.7,BR-.04,.01],[.92,BR+.07,.06],[1.05,BR+.22,.1]],[.05,.026,.008],16,10),wood([[-.56,1.35,0],[-.66,1.55,-.05],[-.62,1.7,-.1]],[.048,.026,.008],16,10));
  const L=leaf(.14,.022),nn=Q>1?40:150,im=new T.InstancedMesh(L,green,nn),ends=[[-.2,1.42,.1],[-.32,1.35,.06],[1.05,BR+.22,.1],[.94,BR+.09,.06],[-.62,1.7,-.1],[-.65,1.54,-.05]],mm=new T.Matrix4();for(let i=0;i<nn;i++){const e=ends[i%6];mm.compose(V3(e[0]+(h1(i,1)-.5)*.15,e[1]+(h1(i,2)-.4)*.13,e[2]+(h1(i,3)-.5)*.16),new T.Quaternion().setFromEuler(new T.Euler(h1(i,4)*6,h1(i,5)*6,-1.1+.9*(h1(i,6)-.5))),V3(1,1,1).multiplyScalar(.75+.5*h1(i,7)));im.setMatrixAt(i,mm);im.setColorAt(i,new T.Color().setHSL(.27+.05*h1(i,8),.28,.42+.18*h1(i,9)))}im.castShadow=true;W.add(im);R.G.add(W);return R}

reg('Kangaroo',kangaroo,'Red kangaroo mother with a joey in the pouch; hops, boxes and kicks',[2.2,.6],{actions:ROOA});
reg('Gorilla',gorilla,'Silverback gorilla; walks on its knuckles, beats its chest, eats fruit with its hand',[1.6,1],{actions:GORA.filter(a=>a!=='drinking')});
reg('Polar bear',polar,'Polar bear; stands up, sits and waves',[2.8,1],{actions:BEARA});
reg('Cheetah',cheetah,'Cheetah with tear lines and ringed tail; stalks and sprints',[2.4,.5],{actions:CHEA});
reg('Mongoose',mongoose,'Indian grey mongoose; stands up to look around',[.9,.2],{actions:MONA});
reg('Hedgehog',hedgehog,'Hedgehog with real spines; rolls into a ball',[.35,.2],{actions:HOGA});
reg('Koala',koalaA,'Koala on a gum tree branch, eating leaves; the branch can be switched off',[1.9,.6],{actions:KOAA,schema:{branch:{type:'bool',label:'On its branch',def:true}}});
