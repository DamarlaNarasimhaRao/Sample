/* Cat, pig, donkey, monkey and sheep, built like your own animals: one sculpted skin (Clay), living eyes, painted coat.
   Front is +x. The crow is already in your library (Birds on the ground, kind "crow"). */
import {T} from '../00_core/ricks_style_kit.js';
import {Clay,actor} from '../00_core/sculpt.js';
import {cl,ss,mix,noise,thing} from '../00_core/kitx.js';
import {kit} from '../00_core/mini.js';
import {spl,onskin,skinned,ray,seat} from './shape.js';
import * as RIG from './rig.js';
import {Wild,Ape,alive,brow,banana} from './zoo.js';
import {Q,setQ,TAU,PI,C,bl,h1,sph,start,legs,mouth,Beast,rigged,lifeSettings,goTo,ACTIONS,MOODS,eye,tail,paws,hoofs,nose,done,reg,quad,hair,bird,feath,comb} from './tools.js';
const blend=bl;
const hoof=(c,list,r,col,split)=>c.LR(d=>{for(const[x,q]of list){if(split){for(const e of[-1,1]){const g=new T.CylinderGeometry(r*.78,r*1.05,r*1.15,16);g.scale(1.12,1,.52);g.translate(x+r*.12,r*.575,d*q+e*r*.5);c.part('body',g,col,1)}continue}const g=new T.CylinderGeometry(r*.8,r,r*1.1,12);g.translate(x,r*.55,d*q);c.part('body',g,col,1)}});

/* rolls on its back; kicks with both hind legs */
class Farm extends Wild{
  do_rolling(t,f){const h=this.h,k=ss(0,.7,t),w=Math.sin(t*2.3)*.42,rx=(PI+w)*k;const g=this.ground(0,0,rx);this.body(0,-g*k,0,0,rx);this.b.body.position.z=-Math.sin(rx)*this.B0[1]*.4;for(const n in this.L)for(const s of'LR'){const q=this.L[n],i=(n==='F'?0:1)+(s==='L'?0:.5),b=this.b;b[n+'0'+s].rotation.z=k*((n==='F'?.35:-.3)+.25*Math.sin(t*5+i*3));b[n+'1'+s].rotation.z=k*(q.bend*.7+.25*Math.sin(t*5+i*3+1));b[n+'0'+s].rotation.x=k*(s==='L'?-.22:.22)}this.b.neck.rotation.z=.25*k;this.b.head.rotation.y=.2*Math.sin(t*2.3);this.tail(t,.3,0,2);let i=0;while(this.lowest('body')<-.004*h&&i++<6)this.b.body.position.y-=this.lowest('body');return{jaw:.2*k,free:.4}}
  do_kicking(t,f){const h=this.h,u=(t%1.9)/1.9,w=ss(.0,.22,u)*ss(.36,.28,u),k=ss(.28,.42,u)*ss(.78,.5,u),b=this.b,F=this.L.F,H=this.L.H,rz=-.34*k+.06*w,p=[F.p[0][0]-this.B0[0],F.p[0][1]-this.B0[1]],dy=p[1]-(p[0]*Math.sin(rz)+p[1]*Math.cos(rz)),dx=p[0]-(p[0]*Math.cos(rz)-p[1]*Math.sin(rz));this.body(dx,dy-.05*h*(w+k),rz,0);this.stand({FL:[.05*h,0,.04],FR:[-.04*h,0,-.03],HL:[0,0,0],HR:[0,0,0]});for(const s of'LR')this.leg('H',s,[H.foot[0]-(.62*k-.08*w)*h,H.foot[1]+(.62*k)*h],-1.15*k,-.4*k);b.neck.rotation.z=-.35*k;b.head.rotation.z=.3*k;this.tail(t,.3,.9*k,2);return{ear:-1,jaw:.3*k,free:.5}}
}
const CATA=[...ACTIONS,'standing up','rolling'],PIGA=[...ACTIONS,'rolling'],DONA=[...ACTIONS,'kicking'],MKYA=[...ACTIONS,'clapping','waving','dancing','scratching','hiding eyes','standing up'];
function catHouse(){const c=start(.0036,{body:[-.1,.24],neck:[.14,.27],head:[.22,.34],tail:[-.2,.27],ear:[.23,.39,.04]});
  c.cone('body',.035,[.12,.245,0],[-.02,.23,0],.078,.07,{sz:.8}).cone('body',.035,[-.02,.23,0],[-.15,.245,0],.07,.082,{sz:.85});
  legs(c,[[.13,.23],[.12,.13],[.135,.055],[.15,.022]],.047,[.04,.022,.018,.02],.015);legs(c,[[-.15,.24],[-.1,.15],[-.2,.075],[-.175,.022]],.052,[.058,.027,.017,.019],.018);
  c.cone('neck',.025,[.13,.27,0],[.215,.33,0],.057,.05);c.egg('head',.014,[.242,.352,0],[.066,.06,.068]);c.LR(d=>c.egg('head',.008,[.288,.329,d*.018],[.028,.02,.026]));c.egg('head',.007,[.276,.31,0],[.032,.018,.031]);c.bone('whisk','head',.29,.325);
  c.LR((d,s)=>{c.cone('ear'+s,.008,[.228,.39,d*.04],[.218,.462,d*.06],.031,.005,{c:'ear',sz:.75}).egg('ear'+s,.006,[.252,.42,d*.049],[.017,.034,.017],[0,0,.12],{neg:1});for(const e of[-.013,-.0045,.0045,.013]){c.egg('F3'+s,.003,[.168-Math.abs(e)*.5,.011,d*.047+e],[.012,.011,.0062]).egg('H3'+s,.003,[-.157-Math.abs(e)*.5,.011,d*.052+e],[.012,.011,.0062])}});
  tail(c,[[-.19,.27],[-.27,.3],[-.32,.4],[-.3,.5],[-.26,.53]],[.028,.024,.022,.02,.017],.008,{c:'tail'});
  const no=new T.SphereGeometry(.0092,14,10);no.scale(.7,.62,1.15);no.translate(.3135,.3415,0);c.part('head',no,'#c9756e',1);
  mouth(c,[[.316,.3155,.001],[.311,.3145,.014],[.293,.315,.03],[.264,.321,.046]],.0016,'#4a2018');c.tube('head',skinned(c,[[.318,.335,0],[.318,.325,0],[.317,.3165,0]],.0006),[.0016,.0018,.0018],'#4a2018',1,{n:6,m:6});c.part('head',sph(1,.258,.318,0,.012,.013,.026),'#2a0c12',1);
  c.LR(d=>{for(let i=0;i<4;i++)c.tube('whisk',[[.3,.33-i*.003,d*.03],[.31,.333-i*.007,d*(.075+i*.005)],[.29,.32-i*.011,d*(.112+i*.004)]],[.0009,.0007,.0003],'#f6f2e8',1,{n:8,m:4})});
  eye(c,.291,.366,.0305,.0155,'#a8c422','#b87a3a',[1,.03,.48],{up:.8,low:.74,pu:.5});brow(c,'#6a3f1c',{up:1.6,w:.9});
  const base=C('#c98a45'),dk=C('#6a3f1c'),pale=C('#f4ead8');
  return alive(Farm,c,(q,x,y,z,n,pt)=>{q.copy(base);const s=Math.sin(x*130+Math.sin(y*40)*1.4+noise(x*40,y*40,z*40)*3);const hd=x>.2&&y>.3,sh=Math.sin((Math.abs(z)-.004)*210+(y-.38)*40);if(pt.c!=='ear')blend(q,dk,(hd?.75*ss(.3,.8,x<.262||y>.392?(y>.375?sh:Math.sin(y*170)):0):.85*ss(.5,.9,Math.sin(x*112+Math.sin(y*30)*.9+noise(x*30,y*30,z*30)*1.4)))*(n[1]>-.3?1:0));if(hd)blend(q,pale,.8*ss(.021,.015,Math.hypot(x-.291,y-.366,Math.abs(z)-.0305)));blend(q,pale,ss(-.2,-.7,n[1])*(y<.26&&y>.12)+ss(.06,.03,y)+ss(.345,.325,y)*ss(.25,.285,x));if(pt.c==='ear'&&n[0]>.3)q.set('#d99a90');if(pt.c==='tail')blend(q,dk,ss(.4,.8,Math.sin((x-y)*110)))},{rest:'paw',teeth:'fang',fang:.1,gape:.8,face:-.62,faceDrink:-.5,eatPitch:.6,eatWide:.12,neckDown:.95,chin:.05,sleepNeck:1.1,pawWide:.24,browR:1.9,tailRun:.0,lieTail:-1.9,sitTail:-1.7,rearTurn:1.15,rearTail:-1.2,actions:CATA,coat:'catc',hair:420,rough:.7})}

function pig(){const c=start(.0075,{body:[-.3,.55],neck:[.34,.58],head:[.55,.6],tail:[-.5,.68],ear:[.55,.74,.1]});
  c.cone('body',.1,[.28,.55,0],[-.05,.52,0],.24,.27,{sz:.82}).cone('body',.1,[-.05,.52,0],[-.36,.57,0],.27,.24,{sz:.86});
  legs(c,[[.28,.48],[.29,.27],[.28,.14],[.3,.055]],.13,[.12,.062,.045,.048],.04);legs(c,[[-.34,.52],[-.28,.3],[-.38,.17],[-.34,.055]],.13,[.15,.075,.046,.048],.045);
  c.cone('neck',.08,[.3,.58,0],[.52,.6,0],.22,.17,{sz:.85});c.egg('head',.05,[.57,.6,0],[.14,.13,.13]).cone('head',.035,[.62,.58,0],[.82,.52,0],.095,.062,{sz:.95});
  c.LR((d,s)=>c.cone('ear'+s,.02,[.545,.7,d*.085],[.6,.81,d*.15],.062,.035,{c:'ear',sz:.42}).cone('ear'+s,.02,[.6,.81,d*.15],[.69,.785,d*.17],.036,.008,{c:'ear',sz:.42}));
  const sn=new T.LatheGeometry([[.058,-.026],[.066,-.006],[.066,.01],[.058,.022],[.045,.026],[0,.024]].map(p=>new T.Vector2(p[0],p[1])),28);sn.rotateZ(-Math.PI/2);sn.translate(.872,.514,0);c.part('head',sn,'#cf8d86',0);c.LR(d=>{const g=new T.SphereGeometry(.014,8,6);g.scale(.45,1.15,.8);g.translate(.896,.516,d*.024);c.part('head',g,'#4a2a2a',1)});
  mouth(c,[[.85,.484,.004],[.835,.482,.04],[.76,.492,.066],[.655,.53,.105]],.0042,'#5a3432');c.part('head',sph(1,.65,.53,0,.04,.035,.07),'#2a0c12',1);
  c.tube('tail',Array.from({length:14},(_,i)=>{const a=i*.65;return[-.59-i*.008,.67-i*.006+Math.sin(a)*.035,Math.cos(a)*.035]}),Array.from({length:14},(_,i)=>.014-i*.0008),'#8a6a68',1,{n:50,m:6});
  eye(c,.665,.652,.09,.025,'#4a2e1c','#8f726c',[.8,.05,1],{up:.8,low:.7});brow(c,'#3a2e2c',{up:1.6});hoof(c,[[.31,.13],[-.33,.13]],.048,'#3a2c28',1);
  const base=C('#6f5f5c'),dk=C('#342c2c'),pink=C('#c59088');
  return alive(Farm,c,(q,x,y,z,n,pt)=>{q.copy(base);const f=noise(x*7,y*7,z*7);blend(q,dk,ss(.35,.65,f)*.8+ss(.02,0,Math.abs(z))*ss(.7,.78,y));blend(q,pink,ss(-.4,-.8,n[1])*(y<.45&&y>.2)+ss(.72,.8,x)+(pt.c==='ear'&&n[0]>.3?.6:0));blend(q,C('#7a6248'),ss(.16,.05,y)*.6)},{rest:'hoof',teeth:'flat',fang:.05,gape:.55,face:-.5,neckDown:.8,eatPitch:.8,eatWide:.08,chin:.03,sleepNeck:.8,sleepFace:-.1,sitTurn:.6,jump:.6,actions:PIGA,coat:'pig',hair:80,rough:.75})}

function donkey(){const c=start(.01,{body:[-.35,.95],neck:[.4,1.05],head:[.72,1.44],tail:[-.66,1.05],ear:[.74,1.55,.07]});
  c.cone('body',.11,[.36,.93,0],[-.05,.88,0],.255,.26,{sz:.75}).cone('body',.11,[-.05,.88,0],[-.48,.96,0],.255,.25,{sz:.8});
  legs(c,[[.36,.9],[.34,.5],[.35,.26],[.37,.09]],.13,[.13,.058,.042,.046],.035);legs(c,[[-.46,.95],[-.34,.6],[-.55,.34],[-.48,.09]],.14,[.17,.08,.044,.046],.04);
  c.cone('neck',.08,[.4,1.0,0],[.7,1.38,0],.19,.11,{sz:.65});c.egg('head',.045,[.76,1.45,0],[.13,.12,.11]).cone('head',.035,[.8,1.43,0],[1.08,1.2,0],.1,.068,{sz:.82}).egg('head',.025,[1.09,1.19,0],[.075,.07,.068]);
  c.LR((d,s)=>{c.egg('ear'+s,.012,[.71,1.7,d*.11],[.035,.19,.05],[d*.3,d*.2,.12],{c:'ear'}).egg('ear'+s,.008,[.73,1.7,d*.113],[.02,.15,.03],[d*.3,d*.2,.12],{neg:1});const g=new T.SphereGeometry(.018,10,8);g.scale(.6,1,.7);g.translate(1.15,1.2,d*.036);c.part('head',g,'#2a1c18',1)});
  c.cone('neck',.015,[.3,1.14,0],[.66,1.55,0],.05,.04,{sz:.4,c:'mane'});for(let i=0;i<(Q>1?30:90);i++){const t=i/(Q>1?29:89),x=.3+t*.42,y=1.15+t*.43;c.tube('neck',[[x+.02,y-.03,((i%3)-1)*.012],[x-.04,y+.04,((i%3)-1)*.02],[x-.07,y+.055,((i%3)-1)*.026]],[.01,.006,.001],'#33241c',0,{n:5,m:4})}
  tail(c,[[-.68,1.03],[-.78,.8],[-.8,.52]],[.045,.03,.022],.015);c.egg('tail',.02,[-.8,.4,0],[.05,.14,.045],0,{c:'tuft'});
  mouth(c,[[1.158,1.166,.003],[1.125,1.152,.045],[1.04,1.192,.072],[.945,1.25,.086]],.0045);c.part('head',sph(1,.93,1.255,0,.045,.035,.06),'#2a0c12',1);eye(c,.85,1.47,.09,.036,'#4a2c14','#8a7a70',[.7,.05,1],{up:.8,low:.72});brow(c,'#3c302a',{up:1.65});hoof(c,[[.38,.13],[-.47,.14]],.055,'#2a211c');
  const base=C('#8a7d72'),dk=C('#3c302a'),pale=C('#e8dfd0');
  return alive(Farm,c,(q,x,y,z,n,pt)=>{q.copy(base);blend(q,dk,.18*noise(x*10,y*10,z*10)+ss(.03,0,Math.abs(z))*ss(1.08,1.14,y)*(x<.35)+ss(.04,.01,Math.abs(x-.3))*ss(.85,1.1,y)*.8);blend(q,pale,ss(-.3,-.7,n[1])*(y<.92&&y>.5)+ss(1.0,1.08,x)+ss(.034,.02,Math.hypot(x-.86,y-1.47,Math.abs(z)-.095)-.028));if(y<.3)blend(q,dk,.4*ss(.3,.12,y));if(pt.c==='tuft'||pt.c==='mane')q.copy(dk);if(pt.c==='ear'){if(n[0]>.35)blend(q,pale,.7);if(y>1.83)q.copy(dk)}},{rest:'hoof',teeth:'flat',fang:.05,gape:.6,face:-.95,neckDown:1.7,headDown:1.1,eatPitch:.9,eatWide:.12,chin:.012,sleepNeck:1.6,sleepFace:-.2,sleepTurn:.3,sitTurn:.85,actions:DONA,coat:'donk',hair:170,rough:.8})}

function monkey(){const c=start(.0045,{body:[-.1,.36],neck:[.14,.43],head:[.2,.53],tail:[-.2,.35],ear:[.2,.56,.07]});
  /* walking on all fours */c.cone('body',.04,[.1,.4,0],[-.02,.36,0],.1,.082,{sz:.82}).cone('body',.04,[-.02,.36,0],[-.17,.34,0],.082,.085,{sz:.85});
  legs(c,[[.11,.39],[.09,.22],[.16,.07],[.19,.018]],.085,[.048,.026,.019,.018],.02);legs(c,[[-.17,.35],[-.05,.2],[-.18,.085],[-.11,.018]],.085,[.065,.033,.02,.018],.022);
  c.LR((d,s)=>{c.egg('F3'+s,.01,[.212,.02,d*.085],[.03,.016,.024],0,{c:'hand'}).egg('H3'+s,.01,[-.085,.02,d*.085],[.045,.016,.024],0,{c:'hand'});for(const[e,l]of[[-.017,.03],[-.006,.036],[.006,.036],[.017,.03]]){c.cone('F3'+s,.004,[.228,.017,d*.085+e*.9],[.236+l,.0085,d*.085+e*1.35],.0095,.0068,{c:'hand'}).cone('H3'+s,.004,[-.06,.016,d*.085+e*.9],[-.052+l*.9,.0085,d*.085+e*1.3],.009,.0065,{c:'hand'})}c.cone('F3'+s,.004,[.205,.017,d*.068],[.228,.01,d*.05],.009,.007,{c:'hand'}).cone('H3'+s,.004,[-.1,.016,d*.068],[-.076,.009,d*.05],.009,.007,{c:'hand'})});
  c.cone('neck',.03,[.13,.43,0],[.2,.52,0],.062,.048);c.egg('head',.015,[.215,.55,0],[.068,.068,.066]);c.egg('head',.012,[.266,.529,0],[.042,.029,.042],0,{c:'face'}).egg('head',.006,[.26,.503,0],[.043,.021,.037],0,{c:'face'});c.egg('head',.008,[.267,.558,0],[.024,.03,.048],0,{c:'face'});
  c.LR((d,s)=>c.egg('ear'+s,.006,[.2,.56,d*.072],[.012,.028,.022],[0,d*.4,0],{c:'face'}));
  tail(c,[[-.2,.36],[-.34,.36],[-.45,.44],[-.46,.57],[-.4,.64],[-.34,.62]],[.03,.024,.021,.019,.017,.014],.008);
  mouth(c,[[.306,.5135,.001],[.302,.512,.014],[.286,.5125,.03],[.262,.517,.042]],.0017,'#4a2420');c.part('head',sph(1,.256,.514,0,.012,.012,.025),'#2a0c12',1);c.LR(d=>{const g=new T.SphereGeometry(.004,6,5);g.translate(.308,.532,d*.008);c.part('head',g,'#2a1410',1)});
  eye(c,.277,.563,.024,.0145,'#7a4414','#b87a62',[1,.02,.3],{up:.82,low:.74,pu:.5});brow(c,'#5a4632',{up:1.55});
  const base=C('#8a7458'),dk=C('#554332'),pale=C('#d8c8a8'),skin=C('#c98a70');
  const R=alive(Ape,c,(q,x,y,z,n,pt)=>{q.copy(base);blend(q,dk,.35*noise(x*22,y*22,z*22)+.3*ss(.4,.46,y)*(x<.12));blend(q,C('#a8703c'),ss(.0,-.18,x)*.6);blend(q,pale,ss(-.25,-.7,n[1])*(y>.2));if(pt.c==='face'){q.copy(skin);blend(q,dk,.2*noise(x*60,y*60,z*60))}if(pt.c==='hand'||y<.03)blend(q,C('#6a4a3e'),.9);if(x<-.2&&y<.35&&y>.26&&Math.abs(z)<.06&&n[0]<-.35)blend(q,skin,.75)},{rest:'paw',teeth:'flat',fang:.07,gape:.6,soft:.012,face:-.45,neckDown:1.0,headDown:1.0,eatPitch:.5,eatWide:.15,sitUp:.95,sitNeck:.35,sitHead:.45,sitKnee:.1,sitTail:-.6,lieTail:-.4,rearTurn:1.12,rearTail:-.5,jump:.9,tailRun:.3,actions:MKYA,coat:'mky',hair:300,rough:.75});const A=R.animal,B=banana(.05);B.rotation.set(0,PI/2,0);A.prop('F3R',B,[.24,.0,-.085],['eating']);return R}

function sheep(){const c=start(.0075,{body:[-.25,.55],neck:[.3,.6],head:[.47,.8],tail:[-.45,.62],ear:[.47,.83,.07]});
  c.cone('body',.07,[.24,.56,0],[-.03,.54,0],.19,.205,{sz:.85}).cone('body',.07,[-.03,.54,0],[-.3,.56,0],.205,.19,{sz:.88});
  /* the fleece: many soft curls over the barrel */{let q=13;const r=()=>(q=q*16807%2147483647)/2147483647;for(let i=0;i<(Q>1?40:170);i++){const t=r(),a=r()*6.283,x=-.34+t*.62,R=.19*(t<.08||t>.92?.7:1);c.egg('body',.022,[x,.555+Math.sin(a)*R,Math.cos(a)*R*.86],[.045+r()*.02,.042,.045])}}
  legs(c,[[.23,.47],[.23,.27],[.23,.13],[.245,.05]],.11,[.062,.032,.025,.028],.02);legs(c,[[-.28,.5],[-.23,.29],[-.33,.16],[-.29,.05]],.11,[.09,.04,.026,.028],.025);
  c.cone('neck',.05,[.28,.6,0],[.46,.78,0],.13,.075,{sz:.8});c.egg('head',.025,[.49,.82,0],[.075,.072,.068],0,{c:'face'}).cone('head',.02,[.52,.81,0],[.66,.71,0],.056,.036,{sz:.9,c:'face'});c.egg('head',.02,[.46,.875,0],[.055,.035,.055]);
  c.LR((d,s)=>c.egg('ear'+s,.008,[.46,.81,d*.11],[.026,.02,.065],[d*.45,0,0],{c:'face'}));tail(c,[[-.47,.62],[-.51,.48],[-.51,.38]],[.05,.036,.022],.02);
  c.LR(d=>{const g=new T.SphereGeometry(.008,8,6);g.translate(.688,.722,d*.016);c.part('head',g,'#2a1a16',1)});
  eye(c,.548,.832,.054,.0225,'#b8801e','#4a3a34',[.75,.03,1],{up:.8,low:.72,rim:'#0c0908'});brow(c,'#d8ceb8',{up:1.6});mouth(c,[[.694,.702,.002],[.668,.694,.028],[.605,.726,.046],[.555,.758,.056]],.003,'#14100e');c.part('head',sph(1,.545,.762,0,.026,.02,.036),'#2a0c12',1);hoof(c,[[.25,.11],[-.29,.11]],.032,'#241c18',1);
  const wool=C('#e8e0ce'),sh=C('#bfb29a'),face=C('#3c322e');
  return alive(Wild,c,(q,x,y,z,n,pt)=>{q.copy(wool);blend(q,sh,.7*noise(x*28,y*28,z*28));if(y<.33||pt.c==='face'){q.copy(face);blend(q,C('#6a5a50'),noise(x*30,y*30,z*30))}},{rest:'hoof',teeth:'flat',fang:.05,gape:.55,face:-.8,neckDown:1.5,headDown:1.1,eatPitch:.9,eatWide:.1,chin:.015,sleepNeck:1.4,sleepFace:-.15,sleepTurn:.3,sitTurn:.7,jump:.9,actions:ACTIONS,coat:'shp',hair:220,rough:.9},(x,y,z)=>y>.36&&x<.36?.006*noise(x*55,y*55,z*55):0)}

const Z=(name,make,info,plot,v)=>reg(name,make,info.replace(/\. Front is \+x$/,''),plot,v);
Z('Cat',catHouse,'Ginger house cat. Front is +x',[.8,.3],{actions:CATA});
Z('Pig',pig,'Country pig. Front is +x',[1.5,.6],{actions:PIGA});
Z('Donkey',donkey,'Donkey with long ears. Front is +x',[2,.7],{actions:DONA});
Z('Monkey',monkey,'Rhesus monkey on all fours. Front is +x',[.9,.3],{actions:MKYA});
Z('Sheep',sheep,'Deccan sheep with fleece and dark face. Front is +x',[1.3,.5]);
