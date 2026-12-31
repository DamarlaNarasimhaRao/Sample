// Shot 1 of "The Last Lamp at Kaveri Station". Kit originals are never edited: changes are made on copies here.
import * as LIB from '../library.js';
import {T,rnd,reseed,put as P3,mat} from '../00_core/ricks_style_kit.js';
import {thing} from '../00_core/kitx.js';
import * as HP from '../04_houses/house_parts.js';
import {Reflector} from 'three/addons/objects/Reflector.js';

thing('Kaveri station house','City places',{},(B,s,X)=>{
  const wall='#d9a441',trim='#efe2c4',wood='#3f6f63',W=6.6,H=3.3,D=3;
  const ops=[
    {s:1.55,y:0,w:1.15,h:2.3,rev:.22,draw:b=>{b.room(1.15,2.3,{lit:false});
      for(const x of[-.29,.29]){b.box('wood',wood,x,1.15,-.14,.55,2.26,.06);for(const y of[.55,1.55])b.box('wood','#35584f',x,y,-.1,.38,.72,.03,{r:.012});b.box('metal','#c79a3a',x*.2,1.1,-.07,.04,.12,.04)}}},
    {s:4.9,y:.95,w:1.25,h:1.15,rev:.2,draw:b=>{b.room(1.25,1.15,{lit:false});
      for(let i=0;i<6;i++)b.box('metal','#2a2f36',-.52+i*.208,.575,-.04,.028,1.15,.028,{r:0});
      for(const y of[.35,.8])b.box('metal','#2a2f36',0,y,-.04,1.25,.028,.028,{r:0})}}];
  B.wall('plaster',wall,-W/2,0,W/2,0,0,H,ops);
  B.wall('plaster',wall,W/2,0,W/2,-D,0,H,[]);B.wall('plaster',wall,-W/2,-D,-W/2,0,0,H,[]);
  // frames, sill, plinth, mouldings
  for(const[x,w,y0,h]of[[-1.75,1.15,0,2.3],[1.6,1.25,.95,1.15]]){for(const sx of[-1,1])B.box('wood',trim,x+sx*(w/2+.06),y0+h/2,.04,.11,h+.08,.1,{r:.02});B.box('wood',trim,x,y0+h+.07,.05,w+.3,.14,.13,{r:.025});if(y0)B.box('stone','#b9b0a2',x,y0-.06,.1,w+.3,.12,.26,{r:.03})}
  for(const[a,b]of[[-W/2,-2.45],[-1.05,W/2]]){const n=Math.max(1,Math.round((b-a)/.47)),w=(b-a)/n;for(let i=0;i<n;i++)B.box('stone',B.pick(['#8f877c','#a39a8d','#7f786f']),a+(i+.5)*w,.24,.05,w-.015,.46,.14,{r:.045})}
  B.box('stone','#b0a698',-1.75,.025,.2,1.5,.05,.42,{r:.02});
  B.box('cement',trim,0,H-.3,.05,W+.1,.12,.14,{r:.03});B.box('cement',trim,0,H-.08,.07,W+.2,.16,.2,{r:.04});
  for(const x of[-W/2+.12,W/2-.12])for(let y=.55;y<H-.45;y+=.28)B.box('cement',trim,x,y+.13,.05,(Math.round(y/.28)%2?.34:.24),.25,.12,{r:.025});
  // peeled plaster showing brick, and cracks
  const patch=(cx,cy,rx,ry)=>{const p=[],q=[];for(let i=0;i<22;i++){const a=i/22*Math.PI*2,k=B.rnd(.6,1.15);p.push([cx+Math.cos(a)*rx*k,cy+Math.sin(a)*ry*k]);q.push([cx+Math.cos(a)*rx*k*1.14,cy+Math.sin(a)*ry*k*1.14])}B.plate('cement','#e8d9b4',q,0,.008);B.plate('brick','#ffffff',p,0,.014)};
  patch(-2.82,1.05,.3,.45);patch(.05,.8,.38,.22);patch(2.95,2.45,.22,.33);patch(-.55,2.8,.3,.14);
  for(const[x,y]of[[-.4,2.3],[2.6,1.9],[-2.6,2.7],[.5,1.5]]){const p=[[x,y,.012]];let a=x,b=y;for(let i=0;i<6;i++){a+=B.rnd(-.07,.09);b-=B.rnd(.05,.13);p.push([a,b,.012])}B.pipe('cement','#7a5a2e',p,.005,4)}
  // tiled roof and boarded eave
  HP.roofTile(B,{x:0,y:H,z:-D/2,w:W+.1,d:D,type:'gable',rise:1.15,over:.6});
  for(let i=0;i<34;i++)B.box('wood',i%2?'#5a3b26':'#6b472d',-W/2-.2+i*.206,H+.02,.5,.19,.16,.04,{r:.008});
  // name board
  B.box('wood','#3a2a1c',-.05,2.52,.09,2.5,.6,.06);B.sign([['కావేరి',1,'#1b1712'],['KAVERI STATION',.82,'#1b1712']],-.05,2.52,.13,2.4,.52,'#e8b92c','#1b1712');
  B.sign([['TICKETS',1,'#f4ead2']],1.6,2.34,.13,.9,.2,'#26463f','#f4ead2');
  // bell on a wrought bracket
  const bx=-.62,by=1.7;B.pipe('metal','#23262c',[[bx,by+.34,0],[bx,by+.36,.22],[bx,by+.3,.36]],.022,8);B.pipe('metal','#23262c',[[bx,by+.02,0],[bx,by+.22,.12],[bx,by+.34,.22]],.014,6);
  B.lathe('steel','#c8933a',bx,by-.02,.36,[[.17,0],[.155,.03],[.125,.08],[.11,.18],[.075,.25],[.02,.28],[.001,.29]],24);B.pipe('metal','#8a6a2a',[[bx,by+.26,.36],[bx,by+.31,.36]],.02,8);
  B.pipe('cloth','#cdb98c',[[bx,by+.02,.36],[bx+.02,by-.3,.37],[bx-.01,by-.55,.36]],.011,6);
  // drain pipe
  B.pipe('metal','#7b4a35',[[2.98,H,.1],[2.98,.5,.1],[2.98,.2,.22]],.045,10);
  return{info:'Old station house',plot:[W,D],view:{az:20,el:10,zoom:1}}});

export const size=[1080,1920];
const PY=.62;   // platform top
export async function build(world,R,S){
  await LIB.load();reseed(11);
  const at=(a,x,y,z,deg=0,k=1)=>LIB.place(a,world,x,y,z,deg,k);
  const all=[];const add=(name,x,y,z,deg=0,k=1,set={},o={})=>{const a=at(LIB.make(name,set,o),x,y,z,deg,k);a.setNight(true);a.update(1.4);all.push(a);return a};
  const B3=(geo,m,x,y,z)=>P3(world,geo,m,x,y,z);
  const {RoundedBoxGeometry:RB}=await import('three/addons/geometries/RoundedBoxGeometry.js');
  const std=(c,r=.9,o={})=>new T.MeshStandardMaterial({color:c,roughness:r,...o});
  // platform body, coping stones at the edge, wet paving slabs
  B3(new T.BoxGeometry(30,PY-.1,9),std('#4a433d'),0,(PY-.1)/2,-1.5);
  const cop=['#8d877d','#989186','#7f7a72','#a29a8c'].map(c=>std(c,.62));
  for(let x=-9;x<9;){const w=.55+rnd()*.45;B3(new RB(w-.035,.19,.52,4,.045),cop[(rnd(0,4))|0],x+w/2,PY-.085+rnd(-.008,.008),2.86);
    B3(new RB(w-.02,.36,.3,3,.05),cop[(rnd(0,4))|0],x+w/2+.17,.24,2.9);x+=w}
  const slab=['#77716a','#6d6862','#807970','#726a61'].map(c=>std(c,.45,{envMapIntensity:.8}));
  for(let j=0,z=2.6;z>-3.4;j++,z-=.62)for(let x=-9+(j%2)*.4;x<9;){const w=.62+rnd()*.45;B3(new RB(w-.022,.1,.595,3,.025),slab[(rnd(0,4))|0],x+w/2,PY-.05+rnd(-.006,.004),z-.3);x+=w}
  // puddles that really mirror the lamp and the house
  const puddle=(cx,cz,rx,rz)=>{const sh=new T.Shape(),p=[];for(let i=0;i<14;i++){const a=i/14*Math.PI*2,k=.62+rnd()*.55;p.push(new T.Vector2(Math.cos(a)*rx*k,Math.sin(a)*rz*k))}sh.moveTo(p[0].x,p[0].y);sh.splineThru([...p.slice(1),p[0]]);
    const g=new T.ShapeGeometry(sh,24),m=new Reflector(g,{textureWidth:1080,textureHeight:1920,color:0x50586a,clipBias:.003,multisample:4});m.rotation.x=-Math.PI/2;m.position.set(cx,PY+.008,cz);world.add(m);
    const rim=new T.Mesh(g.clone(),std('#1b1a1c',.15,{transparent:true,opacity:.55,depthWrite:false}));rim.rotation.x=-Math.PI/2;rim.position.set(cx,PY+.005,cz);rim.scale.setScalar(1.14);world.add(rim)};
  puddle(.15,1.55,1.25,.75);puddle(-2.0,-.2,.7,.42);puddle(2.35,.35,.6,.5);
  // house
  add('Kaveri station house',.25,PY,-2.2);
  // station clock: a copy of the kit wall clock, hands turned to nine
  const ck=add('Wall clock',-.62+.25,PY+1.05,-2.12,0,1.5);
  ck.group.traverse(o=>{if(o.isGroup){const z=o.position.z;if(Math.abs(z-.036)<.001)o.rotation.z=Math.PI/2;else if(Math.abs(z-.042)<.001||Math.abs(z-.048)<.001)o.rotation.z=0}});
  ck.group.position.set(.5,PY+1.58,-2.12);all.splice(all.indexOf(ck),1)   // stopped at nine: no updates;
  const lamp=add('Street lamp - decorative',-2.35,PY,.55,8,.82);
  add('Park bench',1.75,PY,-.9,-12);
  // old leather trunk and bundle (new: the kit suitcase is a modern wheeled one)
  const trunk=new T.Group(),lea=std('#6b3a22',.55),strap=std('#2e1a10',.6),brass=std('#c99a44',.3,{metalness:.85});
  P3(trunk,new RB(.78,.4,.42,4,.06),lea,0,.2,0);P3(trunk,new RB(.8,.07,.44,3,.025),strap,0,.3,0);
  for(const x of[-.24,.24])P3(trunk,new RB(.07,.42,.445,3,.02),strap,x,.2,0),P3(trunk,new RB(.09,.07,.02,2,.008),brass,x,.3,.23);
  for(const x of[-.37,.37])for(const y of[.04,.36])P3(trunk,new RB(.09,.09,.45,3,.025),brass,x,y,0);
  P3(trunk,new T.TorusGeometry(.09,.018,10,24,Math.PI),strap,0,.41,0);P3(trunk,new RB(.1,.15,.008,2,.003),std('#e9dcb6'),.12,.15,.235).rotation.z=.25;
  trunk.position.set(.42,PY,-.35);trunk.rotation.y=.35;world.add(trunk);
  add('Flower plants - marigold',3.05,PY,-1.75,30,.42);add('Pot - terracotta with plant',-2.75,PY,-1.7,0,.9);
  // grass in the joints, weeds along the wall and under the platform
  for(const[x,z,k]of[[-2.6,2.45,.2],[-.9,2.5,.14],[1.9,2.35,.22],[2.8,1.5,.15],[-2.3,.9,.16],[-1.85,.55,.2],[.9,-1.5,.15],[-.2,-1.9,.18],[-3,-1.4,.3],[3.3,-.9,.24]])add('Grass tufts',x,PY-.02,z,rnd(0,360),k);
  for(const[x,z,k]of[[-2.9,3.35,.4],[-.6,3.3,.26],[1.5,3.4,.34],[3,3.3,.45]])add('Weeds',x,.0,z,rnd(0,360),k);
  // fallen leaves and pebbles
  const leafG=(()=>{const s=new T.Shape();s.moveTo(-.07,0);s.quadraticCurveTo(0,.045,.08,0);s.quadraticCurveTo(0,-.045,-.07,0);return new T.ShapeGeometry(s,8)})();
  const lm=['#b5651d','#c9902a','#8c4a1e','#7a7a2a'].map(c=>std(c,.7,{side:T.DoubleSide}));
  for(let i=0;i<80;i++){const l=B3(leafG,lm[i%4],rnd(-3.4,3.4),PY+.014+rnd(0,.006),rnd(-2,2.95));l.rotation.set(-Math.PI/2+rnd(-.18,.18),rnd(-.15,.15),rnd(0,6.3));l.scale.setScalar(rnd(.6,1.25))}
  const pg=new T.IcosahedronGeometry(.045,1),pm=std('#6f675c',.8);for(let i=0;i<140;i++){const p=B3(pg,pm,rnd(-3.5,3.5),.03,rnd(3.05,3.7));p.scale.set(rnd(.5,1.5),rnd(.4,.8),rnd(.5,1.3));p.rotation.y=rnd(0,6)}
  // track in front of the platform
  add('Railway track',0,-.33,6.0,0,1,{wires:false,grass:true,seed:4}).group.traverse(o=>{if(o.isMesh&&!Array.isArray(o.material)&&(o.material.metalness>.3||o.material.roughness<.45)){o.material=o.material.clone();o.material.roughness=.62;o.material.metalness=.45;o.material.envMapIntensity=.45;o.material.color?.multiplyScalar(.6)}});
  // moon and a few stars
  const moon=B3(new T.SphereGeometry(.42,32,24),new T.MeshBasicMaterial({color:'#e9eefc',fog:false}),.55,9.3,-14);moon.castShadow=false;
  const sm=new T.MeshBasicMaterial({color:'#cfd9ff',fog:false});for(let i=0;i<150;i++){const q=B3(new T.SphereGeometry(rnd(.012,.032),6,4),sm,rnd(-14,14),rnd(5,17),-24);q.castShadow=false}
  // trees behind
  add('Banyan tree',5.4,0,-10,20,.95);add('Neem tree',-6,0,-9,0,1.1);add('Coconut tree',-4.6,0,-6.5,40,.9);
  // lights: the one lamp, plus a faint glow at the ticket window
  const warm=(x,y,z,i,d,sh)=>{const l=new T.PointLight('#ffb457',i,d,1.8);l.position.set(x,y,z);if(sh){l.castShadow=true;l.shadow.mapSize.set(1024,1024);l.shadow.bias=-.002;l.shadow.radius=4}world.add(l);return l};
  const L1=warm(-2.35,PY+3.55,.95,26,13,true),L2=warm(-2.35,PY+2.7,.9,6,6);warm(1.85,PY+1.55,-1.75,1.6,3.5);
  // moths round the lamp
  const mg=new T.CircleGeometry(.022,6),mm=new T.MeshBasicMaterial({color:'#ffe9b8',side:T.DoubleSide}),moths=[];
  for(let i=0;i<22;i++){const m=B3(mg,mm,0,0,0);m.castShadow=false;m.scale.set(rnd(.6,1.5),rnd(.35,.8),1);moths.push({m,a:rnd(0,6.3),r:rnd(.15,.62),h:rnd(-.35,.35),v:rnd(1.2,3.2)*(i%2?1:-1),f:rnd(5,11)})}
  // three leaves that skate along the platform
  const drift=[0,1,2].map(i=>{const l=B3(leafG,lm[i],0,0,0);l.scale.setScalar(1.2);return{l,x:-3+i*1.7,z:.6+i*.55,t:i*.9}});
  // the lamp's own glowing glass, copied so only this lamp goes dark
  const glow=[];lamp.group.traverse(o=>{if(!o.isMesh)return;const m=o.material,e=m.emissive&&(m.emissive.r+m.emissive.g+m.emissive.b)*m.emissiveIntensity>0;if(e||m.isMeshBasicMaterial){o.material=m.clone();glow.push({m:o.material,c:o.material.color.clone(),e:o.material.emissiveIntensity})}});
  console.log('lamp glow parts',glow.length);
  // dark, two false starts, then on
  const power=t=>{const k=[[0,0],[.7,.55],[.82,0],[1.15,.8],[1.3,.08],[1.55,1]];let v=0;for(const[a,b]of k)if(t>=a)v=b;return t>1.55?1+.025*Math.sin(t*37)*Math.sin(t*11):v};
  return t=>{const P=power(t);L1.intensity=26*P;L2.intensity=6*P;
    for(const g of glow){g.m.color.copy(g.c).multiplyScalar(g.m.isMeshBasicMaterial?.12+.88*P:.3+.7*P);if(g.e!==undefined)g.m.emissiveIntensity=g.e*P}
    for(const a of all)a.update(1.4+t);
    const seen=Math.min(1,Math.max(0,(t-1.55)/.9));
    moths.forEach((q,i)=>{const a=q.a+t*q.v,r=q.r*(1+.2*Math.sin(t*q.f));q.m.visible=i<22*seen;q.m.position.set(-2.35+Math.cos(a)*r,PY+3.75+q.h+.08*Math.sin(t*q.f*1.3),.6+Math.sin(a)*r);q.m.rotation.z=Math.sin(t*q.f*3)*1.2});
    for(const d of drift){const u=Math.max(0,t-1.8-d.t*.6),m=1-Math.exp(-u*1.2);d.l.position.set(d.x+m*1.1,PY+.02+Math.max(0,Math.sin(u*5))*.07*Math.exp(-u),d.z+m*.25);d.l.rotation.set(-Math.PI/2+.3*Math.sin(u*7)*Math.exp(-u),0,d.t+m*3)}}
}
// slow push toward the lamp
export const camera=t=>{const k=Math.min(1,t/5),e=k*k*(3-2*k)*.6+k*.4,m=(a,b)=>a+(b-a)*e;return[m(.05,-.2),m(2.75,2.9),m(12.2,11.15),m(0,-.2),m(2.45,2.55),0,44]};
