// "The 9 O'Clock Train", part 2. Same station; kit train assets are repainted on copies only.
import * as LIB from '../library.js';
import {T,rnd,reseed,put as P3} from '../00_core/ricks_style_kit.js';
import * as base from './kaveri_film.js';
import {SIGN_FONT} from '../00_core/fonts.js';
export const size=[1080,1920];
const RAIL=.56,MAROON='#6e1f1c';
export async function build(world,R,S){
  const tick=await base.build(world,R,S)||null,U=world.userData,{std,RB,PY,warm,sc,leafG,lm}=U;
  const grp=(p=world)=>{const g=new T.Group();p.add(g);return g},box=(p,m,x,y,z,w,h,d,r=.02)=>P3(p,new RB(w,h,d,3,Math.max(.001,Math.min(r,w/2-.002,h/2-.002,d/2-.002))),m,x,y,z);
  const card=(p,lines,w,h,bg,fg,x,y,z,ry=0,glow=.15)=>{const c=document.createElement('canvas');c.width=1024;c.height=Math.round(1024*h/w);const g=c.getContext('2d');g.fillStyle=bg;g.fillRect(0,0,c.width,c.height);g.strokeStyle=fg;g.lineWidth=14;g.strokeRect(20,20,c.width-40,c.height-40);g.fillStyle=fg;g.textAlign='center';g.textBaseline='middle';
    const tot=lines.reduce((a,l)=>a+l[1],0);let yy=c.height*.08;for(const[t,k]of lines){const lh=c.height*.84*k/tot;let f=lh*.7;g.font=`700 ${f}px ${SIGN_FONT}`;const m=g.measureText(t).width;if(m>c.width*.86){f*=c.width*.86/m;g.font=`700 ${f}px ${SIGN_FONT}`}g.fillText(t,512,yy+lh/2);yy+=lh}
    const tx=new T.CanvasTexture(c);tx.colorSpace=T.SRGBColorSpace;tx.anisotropy=8;const q=P3(p,new T.PlaneGeometry(w,h),std('#ffffff',.7,{map:tx,emissive:'#ffffff',emissiveMap:tx,emissiveIntensity:glow}),x,y,z);q.rotation.y=ry;return q};
  const dot=document.createElement('canvas');dot.width=dot.height=256;{const g=dot.getContext('2d'),k=g.createRadialGradient(128,128,0,128,128,128);k.addColorStop(0,'rgba(255,255,255,1)');k.addColorStop(.3,'rgba(255,255,255,.4)');k.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=k;g.fillRect(0,0,256,256)}
  const dt=new T.CanvasTexture(dot),spr=(p,c,o,s,x,y,z,add=true)=>{const m=new T.Sprite(new T.SpriteMaterial({map:dt,color:c,opacity:o,transparent:true,depthWrite:false,blending:add?T.AdditiveBlending:T.NormalBlending}));m.scale.set(s,s,1);m.position.set(x,y,z);p.add(m);return m};
  const age=(a,k)=>a.group.traverse(o=>{if(o.isMesh&&!Array.isArray(o.material)&&o.material.color&&!o.material.transparent){o.material=o.material.clone();o.material.color.multiplyScalar(k);o.material.roughness=Math.max(.55,o.material.roughness??.6);if(o.material.metalness>.3)o.material.metalness=.35;o.material.envMapIntensity=.6}});
  // the old train: steam engine and two coaches, aged and repainted maroon
  const train=grp(),eng=LIB.make('VH-085');eng.setNight(true);eng.update(3.2);LIB.place(eng,train,0,RAIL,6);age(eng,.55);
  const coaches=[-21.7,-53].map(x=>{const c=LIB.make('VH-062');c.group.traverse(o=>{if(o.isMesh&&!Array.isArray(o.material)&&o.material.color){const h={};o.material.color.getHSL(h);if(h.h>.53&&h.h<.75&&h.s>.35){o.material=o.material.clone();o.material.color.set('#9a3128');o.material.map=null}else if(o.material.map)o.visible=false}});c.setNight(true);LIB.place(c,train,x,RAIL+.1,6);return c});
  {let i=0;eng.group.traverse(o=>{if(o.isMesh&&o.material.map){o.visible=false}})}
  const plates=grp(eng.group);card(plates,[['KAVERI EXPRESS',1],['1996',.8]],1.72,.46,'#20140c','#e8c15a',-1.65,2.05,1.165,0,.35);
  card(plates,[['1996',1]],.8,.36,'#20140c','#e8c15a',5.35,2.3,0,Math.PI/2,.35);
  const head=spr(train,'#ffe9b0',1,2.4,5.6,RAIL+4.3,6.1),headL=new T.PointLight('#ffd890',40,16,1.6);headL.position.set(6.6,RAIL+4,6.4);train.add(headL);
  const steam=grp(train);for(let i=0;i<46;i++){const k=i%2;spr(steam,'#8e9ac0',.16+rnd(0,.12),rnd(.8,2.2),k?rnd(1,6):rnd(-4,4),k?RAIL+rnd(.1,.9):RAIL+rnd(5.2,6.6),k?rnd(7,8.2):6+rnd(-.8,.8),false)}
  const sparks=grp(train);for(let i=0;i<70;i++){const m=P3(sparks,new T.SphereGeometry(rnd(.008,.022),6,4),new T.MeshBasicMaterial({color:i%3?'#ffb04a':'#ffe39a'}),rnd(.5,4.5),RAIL+rnd(.02,.45)**1,rnd(6.9,7.6));m.scale.x=rnd(1,6);m.castShadow=false}
  // a coach doorway we can look into (shots 2 and 3)
  const door=grp(),Z=4.3,F=PY+.55,mar=std(MAROON,.55),mar2=std('#56170f',.6),cream=std('#d9c9a0',.6),wood=std('#8a5a32',.6),wood2=std('#6b4224',.65),brass=std('#c99a44',.3,{metalness:.85}),iron=std('#2a2b30',.5,{metalness:.5});
  const wallSeg=(x0,x1,y0,y1,m=mar)=>box(door,m,(x0+x1)/2,(y0+y1)/2,Z,x1-x0,y1-y0,.14,.015);
  wallSeg(-6,6,PY-.05,F,iron);wallSeg(-6,6,F+2.45,F+3.05);wallSeg(-6,-.68,F,F+1.05);wallSeg(.68,6,F,F+1.05);wallSeg(-6,-.68,F+1.95,F+2.45);wallSeg(.68,6,F+1.95,F+2.45);
  for(const[x0,x1]of[[-6,-5.2],[-4,-3.6],[-2.4,-2],[-.95,-.68],[.68,.95],[2,2.4],[3.6,4],[5.2,6]])wallSeg(x0,x1,F+1.05,F+1.95);
  for(const x of[-4.6,-3,-1.48,1.48,3,4.6]){const w=x*x<3?1.05:1.2;for(let k=-2;k<=2;k++)box(door,brass,x+k*w/6,F+1.5,Z-.04,.022,.9,.022,.004);box(door,cream,x,F+1.03,Z-.08,w+.06,.07,.1)}
  for(const x of[-3.4,3.4])box(door,cream,x,F+1.0,Z-.085,5.3,.05,.02,.004);box(door,cream,0,F+2.62,Z-.085,12,.06,.02,.004);for(const x of[-.72,.72])box(door,cream,x,F+1.2,Z-.09,.1,2.42,.08);box(door,cream,0,F+2.43,Z-.09,1.54,.1,.08);
  for(const x of[-.86,.86])P3(door,new T.TubeGeometry(new T.CatmullRomCurve3([[x,F+.35,Z-.09],[x,F+.45,Z-.2],[x,F+1.6,Z-.2],[x,F+1.7,Z-.09]].map(a=>new T.Vector3(...a))),30,.025,8),brass,0,0,0);
  box(door,iron,0,PY+.14,Z-.45,1.25,.08,.4);box(door,iron,0,PY+.4,Z-.22,1.25,.08,.3);
  for(let x=-5.8;x<6;x+=.55)for(const y of[F+.14,F+.86])P3(door,new T.SphereGeometry(.018,8,6),iron,x,y,Z-.075);
  const leaf=grp(door);box(leaf,mar2,.62,1.2,0,1.24,2.36,.06);box(leaf,cream,.62,1.65,-.035,.7,.6,.02);box(leaf,iron,.62,1.65,-.05,.62,.52,.01);box(leaf,brass,1.1,1.1,-.05,.05,.2,.04);leaf.position.set(-.68,F,Z+.05);leaf.rotation.y=-1.95;
  // inside: boards, benches, window, straps, one steaming glass of tea
  box(door,wood2,0,F-.04,5.7,12,.08,2.8);box(door,std('#c9a66a',.8),0,F+1.3,7.15,12,2.6,.1);box(door,wood,0,F+2.6,5.7,12,.08,2.9);
  for(const x of[-2.3,0,2.3]){box(door,std('#16223f',.3),x,F+1.55,7.08,1.1,.75,.02);for(let k=-1;k<=1;k++)box(door,brass,x+k*.28,F+1.55,7.05,.02,.75,.02,.004)}
  for(let x=-5.8;x<6;x+=.34)box(door,std('#b08c54',.8),x,F+1.3,7.09,.012,2.6,.01,.002);
  for(const x of[-.86,.86]){for(let k=0;k<5;k++)box(door,wood,x,F+.5,5.6+k*.3,.62,.06,.26);for(let k=0;k<4;k++)box(door,wood,x+Math.sign(x)*.33,F+.72+k*.2,6.2,.06,.15,1.5);for(const z of[5.6,6.8])box(door,iron,x,F+.24,z,.08,.48,.08)}
  box(door,iron,0,F+2.3,5.0,11,.035,.035);const straps=[-1.1,-.55,0,.55,1.1].map((x,i)=>{const g=grp(door);g.position.set(x,F+2.3,5.0);box(g,std('#4a2f1c',.8),0,-.19,0,.05,.38,.012);const r=P3(g,new T.TorusGeometry(.08,.016,8,24),brass,0,-.45,0);g.rotation.z=[.16,-.1,.2,-.17,.09][i];return g});
  box(door,wood,.3,F+.74,6.65,.55,.05,.45);box(door,iron,.3,F+.37,6.65,.06,.72,.06);const tea=LIB.make('ST-016');LIB.place(tea,door,.22,F+.765,6.55,0,1.9);
  for(let i=0;i<7;i++)spr(door,'#dfe4ee',.2-i*.022,.09+i*.025,.22+.035*Math.sin(i*1.4),F+1.03+i*.085,6.55,false);
  const inL=warm(0,F+2.2,5.6,9,7,true),inL2=warm(-2.4,F+2,5.6,4,5),spill=warm(0,F+1.3,3.7,5,5);
  P3(door,new T.SphereGeometry(.09,16,12),new T.MeshBasicMaterial({color:'#ffdc96'}),0,F+2.45,5.9);
  card(door,[['KAVERI EXPRESS · 1996',1]],2.3,.34,'#cdbd90','#2c0c0a',0,F+2.82,Z-.08,Math.PI,.04);
  // the suitcase that was never collected: same one as part 1, now with a tag you can read
  const trail=grp();const scuffs=[];for(const x of[-.22,.2])for(let k=0;k<20;k++){const m=box(trail,std('#2a2420',.35,{transparent:true,opacity:.55,depthWrite:false}),x+rnd(-.025,.025),PY+.006,-k*.11,rnd(.012,.026),.003,rnd(.06,.11),.001);m.castShadow=false;m.rotation.y=rnd(-.12,.12);scuffs.push(m)}
  for(let i=0;i<26;i++)spr(trail,'#a89c88',.16,rnd(.1,.34),rnd(-.55,.55),PY+rnd(.02,.2),rnd(-.75,-.1),false);
  const tag=grp();card(tag,[['LAKSHMI',1.25],['TO BE COLLECTED',.7],['AT 9:00',1]],.34,.25,'#d9cda8','#241408',0,0,0,Math.PI,.04);
  {card(tag,[['KAVERI STATION',1],['PARCEL  No. 9',.85]],.34,.25,'#cbb98a','#3a2a14',0,0,.003,0,.04)}
  P3(tag,new T.TubeGeometry(new T.CatmullRomCurve3([[-.02,.12,0],[-.09,.19,.02],[-.06,.3,.08]].map(a=>new T.Vector3(...a))),16,.005,6),std('#7a6238',.8),0,0,0);
  // train leaving: lamp housing with a small red lens, warm windows along the coach
  const tail=grp(),iron2=std('#17181c',.45,{metalness:.6});box(tail,iron2,0,0,0,.2,.3,.2,.03);box(tail,iron2,0,.19,0,.26,.05,.26,.01);
  P3(tail,new T.SphereGeometry(.065,16,12),new T.MeshBasicMaterial({color:'#ff2a1a'}),-.09,0,.08);spr(tail,'#ff3020',.55,.55,-.12,0,.14);
  const tailL=new T.PointLight('#ff3a20',0,3.5,1.6);tailL.position.set(-.35,0,.5);tail.add(tailL);
  // warm and cool fill so the coach side reads as it pulls away
  const win=grp(),w1=new T.PointLight('#ffc070',0,9,1.3),w2=new T.PointLight('#c8d4ff',0,9,1.3);w1.position.set(-9.5,RAIL+3.6,9.6);w2.position.set(-6,RAIL+2,10.4);win.add(w1,w2);
  const moon=new T.PointLight('#9fb4ff',0,7,1.4);moon.position.set(.2,PY+3,.2);world.add(moon);
  const ripple=[[-.35,1.45],[.45,1.7],[.15,1.3]].map(([x,z],i)=>{const m=P3(world,new T.RingGeometry(.93,1,40),new T.MeshBasicMaterial({color:'#ffd9a0',transparent:true,opacity:.4-i*.1,depthWrite:false}),x,PY+.014,z);m.rotation.x=-Math.PI/2;m.scale.setScalar(.12+i*.13);return m});
  const loose=grp();for(let i=0;i<90;i++){const l=P3(loose,leafG,lm[i%4],rnd(-4,5),PY+rnd(.05,1.5),rnd(1.6,4.6));l.rotation.set(rnd(0,6),rnd(0,6),rnd(0,6));l.scale.setScalar(1.3)}
  const cl=v=>Math.min(1,Math.max(0,v)),ease=v=>{v=cl(v);return v*v*(3-2*v)};
  const home=loose.children.map(l=>l.position.clone());
  let reflect=[];world.traverse(o=>{if(o.isReflector)reflect.push(o)});
  return t=>{tick(4.9);const shot=Math.min(3,t/5|0)+1,u=t-(shot-1)*5,s2=shot===2||shot===3;
    for(const a of U.all)a.update(1.4+t);
    U.moths.forEach(q=>{const a=q.a+t*q.v,r=q.r*(1+.2*Math.sin(t*q.f));q.m.visible=true;q.m.position.set(-2.35+Math.cos(a)*r,PY+3.75+q.h+.08*Math.sin(t*q.f*1.3),.6+Math.sin(a)*r)});
    for(const g of U.glow){g.m.color.copy(g.c);if(g.e!==undefined)g.m.emissiveIntensity=g.e}
    reflect.forEach(o=>o.visible=shot!==3);
    train.visible=shot===1||shot===4;eng.group.visible=head.visible=steam.visible=sparks.visible=shot===1;headL.intensity=shot===1?40:0;w1.intensity=w2.intensity=0;
    door.visible=s2;inL.intensity=s2?3.6:0;inL2.intensity=s2?2:0;
    ripple.forEach(m=>m.visible=false);loose.visible=shot===1;trail.visible=tag.visible=shot===3;tail.visible=shot===4;tailL.intensity=0;moon.intensity=0;
    U.clock.group.traverse(o=>{if(o.isGroup&&Math.abs(o.position.z-.042)<.001)o.rotation.z=0});
    sc.visible=shot!==4;U.trunk.visible=shot!==4;for(const c of sc.children)if(c.position.z>.1&&c.position.x>0)c.visible=shot!==3;
    if(shot<3){sc.position.set(.9,PY,2.25);sc.rotation.set(0,-.2,.03)}
    if(shot===1){const k=cl(u/4.4),e=1-Math.pow(1-k,2.4),x=-21+17.6*e;train.position.x=x;coaches[0].group.position.x=-21.7;coaches[1].group.position.x=-53;
      eng.roll(x);eng.update(1+u*1.6);
      steam.children.forEach((m,i)=>{m.position.x+=0;m.material.opacity=(.16+.1*((i*7)%5)/5)*(.75+.25*Math.sin(t*2+i))});steam.position.set(.35*Math.sin(t*.9),.12*Math.sin(t*1.7),0);
      sparks.visible=u<4.5;sparks.children.forEach((m,i)=>{m.visible=Math.sin(t*31+i*2.7)>.1-.8*(1-k);m.position.y=RAIL+.02+Math.abs(Math.sin(t*9+i))*.4*(1-k*.6)});
      const gust=ease((u-1.4)/1.4);loose.children.forEach((l,i)=>{l.visible=gust>0;const h=home[i];l.position.set(h.x+gust*1.3*Math.sin(t*1.3+i),PY+.03+(h.y-PY)*gust*Math.abs(Math.sin(t*2.1+i*.7)),h.z-gust*.4);l.rotation.set(t*3+i,t*2+i*2,i)});
      ripple.forEach((m,i)=>{const w=(u*1.6+i*.33)%1;m.visible=u>1.6;m.scale.setScalar(.06+w*.34);m.material.opacity=.45*(1-w)})}
    if(shot===2){const o=ease((u-.5)/1.8);leaf.rotation.y=-1.95*o;spill.intensity=1.4*o;
      straps.forEach((g,i)=>g.rotation.z=(.1+.12*Math.exp(-Math.max(0,u-1)*.3))*Math.sin(t*2.6+i*.8))}
    if(shot>2){leaf.rotation.y=-1.95;spill.intensity=shot===3?1.4:0}
    if(shot===3){
      // four tugs toward the door, then a hop onto the step
      let z=1.15;for(let i=0;i<4;i++)z+=.52*ease((u-.5-i*.85)/.5);
      const tug=Math.max(0,Math.sin(Math.PI*cl(((u-.5)%.85)/.5)))*(u>.5&&u<3.9?1:0),hop=ease((u-3.9)/.9);
      z+=hop*.75;const y=PY+.02+Math.sin(Math.PI*hop)*.45+hop*.56;
      sc.position.set(0,y,z);sc.rotation.set(.13*tug-.1*Math.sin(Math.PI*hop),0,.05*tug*Math.sin(u*9));
      trail.position.set(0,0,z-.15);scuffs.forEach((m,i)=>m.visible=(i%20)*.11<z-1.25&&hop<.4);
      trail.children.filter(o=>o.isSprite).forEach((m,i)=>{m.material.opacity=.2*tug*(1-hop)});
      const flip=ease((u-1.1)/.7);tag.position.set(.11+.02*Math.sin(t*7)*tug,y+.32,z-.19);tag.rotation.set(.1*tug,.12+Math.PI*(1-flip),-.14+.18*tug*Math.sin(u*11))}
    if(shot===4){const go=ease(u/2.9),x=8+go*go*13;train.position.x=0;coaches[0].group.position.x=x;coaches[1].group.position.x=x+31.5;
      win.position.x=x;w1.intensity=u<3?7:0;w2.intensity=u<3?3.5:0;train.visible=u<3;tail.visible=false;tail.position.set(x-12.2,RAIL+1.9,7.7);tailL.intensity=3;
      const off=u>2.7?(u<2.85?.5:u<2.95?.8:0):1;U.L1.intensity=26*off;U.L2.intensity=6*off;
      for(const g of U.glow){g.m.color.copy(g.c).multiplyScalar(g.m.isMeshBasicMaterial?.12+.88*off:.3+.7*off);if(g.e!==undefined)g.m.emissiveIntensity=g.e*off}
      U.moths.forEach(q=>q.m.visible=off>0);moon.intensity=5*ease((u-3)/.8);
      const tock=ease((u-4)/.12),bounce=u>4.12?.035*Math.exp(-(u-4.12)*7)*Math.sin((u-4.12)*40):0;
      U.clock.group.traverse(o=>{if(o.isGroup&&Math.abs(o.position.z-.042)<.001)o.rotation.z=-Math.PI/30*tock+bounce})}
    else{U.L1.intensity=26;U.L2.intensity=6}
  }
}
export const camera=t=>{const shot=Math.min(3,t/5|0),u=t-shot*5,cl=v=>Math.min(1,Math.max(0,v)),ease=v=>{v=cl(v);return v*v*(3-2*v)},mix=(a,b,e)=>a.map((v,i)=>v+(b[i]-v)*e);
  if(shot===0){const c=mix([10.4,1.6,15.4,-2.1,2.8,5.2,52],[9.9,1.5,14.6,-2,2.75,5.2,52],ease(u/5)),j=.018*Math.sin(u*47)*cl((u-1.2)/1.2)*(1-cl((u-3.8)/1));c[1]+=j;c[4]+=j;return c}
  if(shot===1)return mix([-.15,2.6,-2,0,2.35,4.6,48],[-.05,2.45,-.3,0,2.25,4.6,48],ease(u/5));
  if(shot===2){let z=1.15;for(let i=0;i<4;i++)z+=.52*ease((u-.5-i*.85)/.5);const h=ease((u-3.9)/.9);z+=h*.75;
    return[-.62+.3*h,1.9+.3*h,z-1.95,.08,1.12+.62*h,z+.4,46]}
  return mix([-.35,2.8,12.6,-.35,2.45,0,44],[.45,2.3,2.6,.5,2.2,-2.1,40],ease((u-3)/1.6))};
