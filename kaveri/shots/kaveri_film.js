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
  B3(new T.BoxGeometry(60,PY-.1,9),std('#4a433d'),0,(PY-.1)/2,-1.5);
  const cop=['#8d877d','#989186','#7f7a72','#a29a8c'].map(c=>std(c,.62));
  for(let x=-24;x<14;){const w=.55+rnd()*.45;B3(new RB(w-.035,.19,.52,4,.045),cop[(rnd(0,4))|0],x+w/2,PY-.085+rnd(-.008,.008),2.86);
    B3(new RB(w-.02,.36,.3,3,.05),cop[(rnd(0,4))|0],x+w/2+.17,.24,2.9);x+=w}
  const slab=['#77716a','#6d6862','#807970','#726a61'].map(c=>std(c,.45,{envMapIntensity:.8}));
  for(let j=0,z=2.6;z>-3.4;j++,z-=.62)for(let x=-24+(j%2)*.4;x<14;){const w=.62+rnd()*.45;B3(new RB(w-.022,.1,.595,3,.025),slab[(rnd(0,4))|0],x+w/2,PY-.05+rnd(-.006,.004),z-.3);x+=w}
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
  const std2=(c,r=.8,o={})=>std(c,r,o),grp=()=>{const g=new T.Group();world.add(g);return g},box=(p,m,x,y,z,w,h,d,rr=.02)=>P3(p,new RB(w,h,d,3,Math.min(rr,w/2-.002,h/2-.002,d/2-.002)),m,x,y,z);
  // more line in both directions, trees further down, a second lamp that never lights
  for(const x of[-48,-24,24]){const a=add('Railway track',x,-.33,6.0,0,1,{wires:false,grass:true,seed:5+((x+48)/24|0)});all.pop();a.group.traverse(o=>{if(o.isMesh&&!Array.isArray(o.material)&&(o.material.metalness>.3||o.material.roughness<.45)){o.material=o.material.clone();o.material.roughness=.62;o.material.metalness=.45;o.material.envMapIntensity=.45;o.material.color?.multiplyScalar(.6)}})}
  for(const[n,x,z,k]of[['Neem tree',-13,-8,1],['Banyan tree',-22,-11,.9],['Coconut tree',-10,-7,.85],['Peepal tree',13,-11,.9],['Neem tree',9,-7,.9]]){add(n,x,0,z,rnd(0,360),k);all.pop()}
  for(const x of[-9,-6.2,6.4])add('Weeds',x,PY-.05,-1.6,rnd(0,360),.45);
  for(let x=-14;x<12;x+=1.15){add('Grass tufts',x+rnd(-.3,.3),PY-.02,rnd(2.1,2.5),rnd(0,360),rnd(.1,.22));all.pop()}
  const dead=add('Street lamp - decorative',5.3,PY,.3,-6,.82);all.pop();dead.setNight(false);
  // broken bench and a faded suitcase nobody collected
  const bb=grp(),iron=std2('#2f4a3e',.6,{metalness:.4}),oldw=['#8a6c46','#79603f','#96774e'].map(c=>std2(c,.85));
  for(const x of[-.7,.7]){box(bb,iron,x,.23,.2,.07,.46,.07);box(bb,iron,x,.45,-.2,.07,.9,.07);box(bb,iron,x,.45,0,.07,.06,.5)}
  [[0,.5,.18,0],[0,.5,.02,.02],[-.05,.3,-.12,-.34],[0,.72,-.24,.05],[.12,.86,-.24,-.13]].forEach(([x,y,z,a],i)=>{box(bb,oldw[i%3],x,y,z,1.5,.05,.13).rotation.z=a});
  box(bb,oldw[1],.35,.05,.55,.9,.04,.11).rotation.y=.6;bb.position.set(2.75,PY,1.5);bb.rotation.y=-.25;
  const sc=grp(),can=std2('#8d8466',.75),band=std2('#4e4330',.7),br=std2('#a88a4a',.35,{metalness:.8});
  box(sc,can,0,.3,0,.62,.56,.24,.07);for(const y of[.13,.47])box(sc,band,0,y,0,.635,.06,.255);P3(sc,new T.TorusGeometry(.1,.018,10,24,Math.PI),band,0,.58,0);for(const x of[-.22,.22])box(sc,br,x,.55,.125,.07,.05,.02,.006);
  P3(sc,new T.TorusGeometry(.05,.004,6,16),br,.1,.56,.12);const tag=box(sc,std2('#efe3bd',.8),.16,.42,.135,.13,.17,.006,.002);tag.rotation.z=-.2;for(let i=0;i<3;i++)box(tag,band,0,.035-i*.035,.006,.08,.008,.002,.001);
  sc.position.set(.9,PY,2.25);sc.rotation.set(0,-.2,.03);
  // bell on its own pivot, with rope
  const bell=grp(),bronze=std2('#c8933a',.25,{metalness:.9,envMapIntensity:1.4});bell.position.set(-.37,PY+2.02,-1.84);
  P3(bell,new T.LatheGeometry([[.001,-.02],[.02,-.03],[.075,-.07],[.11,-.14],[.125,-.24],[.155,-.29],[.17,-.32],[.15,-.32],[.11,-.22],[.001,-.06]].map(a=>new T.Vector2(...a)),40),bronze,0,0,0).material.side=T.DoubleSide;
  P3(bell,new T.SphereGeometry(.035,16,12),bronze,0,-.3,0);P3(bell,new T.TubeGeometry(new T.CatmullRomCurve3([[0,-.3,0],[.02,-.6,.01],[-.01,-.85,0]].map(a=>new T.Vector3(...a))),20,.011,6),std2('#cdb98c',.9),0,0,0);
  // cobweb in the bracket corner
  const web=grp(),wm=new T.LineBasicMaterial({color:'#cfd6e0',transparent:true,opacity:.4}),spokes=[[0,0],[.34,.02],[.3,-.12],[.2,-.24],[.05,-.3]];
  {const pts=[],V=(a,b)=>new T.Vector3(a,b,0);for(let i=1;i<5;i++)pts.push(V(0,0),V(...spokes[i]));for(const k of[.3,.55,.8])for(let i=1;i<4;i++)pts.push(V(spokes[i][0]*k,spokes[i][1]*k),V(spokes[i+1][0]*k,spokes[i+1][1]*k));web.add(new T.LineSegments(new T.BufferGeometry().setFromPoints(pts),wm))}web.position.set(-.33,PY+2.04,-2.14);
  // ticket window: lamp-lit inside and a wooden shutter that slides up
  const inside=P3(world,new T.PlaneGeometry(1.22,1.12),new T.MeshBasicMaterial({color:'#b8741f'}),1.85,PY+1.52,-2.37);inside.castShadow=false;
  const dk=std2('#4a2c18',.7),pk=['#e9d7a6','#d8b46a','#c98b5a','#b9c9a0'].map(c=>std2(c,.9));for(const y of[1.3,1.62]){box(world,dk,1.85,PY+y,-2.34,1.2,.035,.06);for(let i=0;i<9;i++)box(world,pk[(i*3+(y>1.5?1:0))%4],1.37+i*.12+rnd(-.01,.01),PY+y+.1,-2.345,.085,rnd(.12,.19),.03,.005).visible=i!==4}
  box(world,dk,1.85,PY+1.02,-2.32,1.2,.1,.08);P3(world,new T.SphereGeometry(.05,16,12),new T.MeshBasicMaterial({color:'#ffe7ae'}),1.85,PY+1.98,-2.33);
  const shut=grp();for(let i=0;i<6;i++)box(shut,std2(i%2?'#35584f':'#3f6f63',.7),0,i*.19+.095,0,1.22,.18,.03);box(shut,br,0,.08,.025,.16,.035,.02,.006);shut.position.set(1.85,PY+.96,-2.31);
  const tl=warm(1.85,PY+1.6,-1.95,0,3.5);
  // dust from the bracket, feathers, blowing leaves
  const dustM=new T.MeshBasicMaterial({color:'#8f7a55',transparent:true,opacity:.55}),dust=Array.from({length:90},()=>{const m=P3(world,new T.SphereGeometry(rnd(.003,.007),6,4),dustM,0,0,0);m.castShadow=false;return{m,x:-.37+rnd(-.28,.28),z:-1.95+rnd(-.1,.25),t:rnd(0,3),v:rnd(.18,.45)}});
  const fm=std2('#cfd2da',.8,{side:T.DoubleSide,emissive:'#33353c'}),feathers=[0,1,2,3,4].map(i=>({m:P3(world,leafG,fm,0,0,0),x:-.75+i*.22+rnd(-.05,.05),y:PY+2.35+rnd(-.1,.3),t:i*.45,z:-1.75+rnd(-.1,.3)}));
  const blow=Array.from({length:110},(_,i)=>({m:P3(world,leafG,lm[i%4],0,0,0),x:rnd(-16,8),z:i%3?rnd(3.6,7.6):rnd(-.6,2.8),h:rnd(.04,.5),v:rnd(.7,1.8),p:rnd(0,6)}));
  // ripple rings on the front puddle
  const rm=new T.MeshBasicMaterial({color:'#ffd9a0',transparent:true,opacity:0,depthWrite:false}),rings=[[-.35,1.45],[.45,1.7],[.15,1.3]].map(([x,z])=>{const m=P3(world,new T.RingGeometry(.93,1,40),rm.clone(),x,PY+.014,z);m.rotation.x=-Math.PI/2;m.castShadow=false;return m});
  // the old ticket
  const tk=document.createElement('canvas');tk.width=512;tk.height=300;{const g=tk.getContext('2d');g.fillStyle='#e9d7a6';g.fillRect(0,0,512,300);g.strokeStyle='#6b4a22';g.lineWidth=6;g.strokeRect(14,14,484,272);g.fillStyle='#3a2712';g.textAlign='center';g.font='bold 46px Georgia';g.fillText('INDIAN RAILWAYS',256,70);g.font='bold 40px Georgia';g.fillText('KAVERI  STATION',256,135);g.font='34px Georgia';g.fillText('31 - 12 - 1996     9:00 PM',256,200);g.fillText('Rs 4     ONE WAY',256,252)}
  const tt=new T.CanvasTexture(tk);tt.colorSpace=T.SRGBColorSpace;const ticket=P3(world,new T.PlaneGeometry(.34,.2),std2('#ffffff',.8,{map:tt,side:T.DoubleSide,emissive:'#ffffff',emissiveMap:tt,emissiveIntensity:.18}),0,0,0);
  // the headlight: glare, beam, and light on the rails
  const dot=document.createElement('canvas');dot.width=dot.height=256;{const g=dot.getContext('2d'),k=g.createRadialGradient(128,128,0,128,128,128);k.addColorStop(0,'rgba(255,250,225,1)');k.addColorStop(.18,'rgba(255,225,150,.55)');k.addColorStop(1,'rgba(255,200,110,0)');g.fillStyle=k;g.fillRect(0,0,256,256)}
  const dt=new T.CanvasTexture(dot),spr=(o)=>{const m=new T.Sprite(new T.SpriteMaterial({map:dt,transparent:true,depthWrite:false,blending:T.AdditiveBlending,fog:false,opacity:o}));world.add(m);return m};
  const head=grp(),core=P3(head,new T.SphereGeometry(.2,24,16),new T.MeshBasicMaterial({color:'#fffbe8',fog:false}),0,0,0);core.castShadow=false;
  const glare=spr(.9),halo=spr(.35),beam=new T.SpotLight('#ffe6b0',0,60,.32,.6,1.1);world.add(beam,beam.target);
  const mist=Array.from({length:46},()=>{const m=spr(.07);m.material.color.set('#8796c8');const k={m,x:rnd(-30,9),y:rnd(.3,1.6),z:rnd(2.5,9),s:rnd(3,6),v:rnd(.1,.4)};return k});
  // dark, two false starts, then on
  const power=t=>{const k=[[0,0],[.7,.55],[.82,0],[1.15,.8],[1.3,.08],[1.55,1]];let v=0;for(const[a,b]of k)if(t>=a)v=b;return t>1.55?1+.025*Math.sin(t*37)*Math.sin(t*11):v};
  const cl=v=>Math.min(1,Math.max(0,v)),ease=v=>{v=cl(v);return v*v*(3-2*v)};
  world.userData={all,L1,L2,glow,sc,trunk,clock:ck,moths,shut,inside,tl,warm,at,add,std,leafG,lm,PY,RB};
  return t=>{const shot=Math.min(3,t/5|0),u=t-shot*5,P=shot?power(2+t):power(t);L1.intensity=26*P;L2.intensity=6*P;
    for(const g of glow){g.m.color.copy(g.c).multiplyScalar(g.m.isMeshBasicMaterial?.12+.88*P:.3+.7*P);if(g.e!==undefined)g.m.emissiveIntensity=g.e*P}
    for(const a of all)a.update(1.4+t);
    const seen=shot?1:cl((t-1.55)/.9);
    moths.forEach((q,i)=>{const a=q.a+t*q.v,r=q.r*(1+.2*Math.sin(t*q.f));q.m.visible=i<22*seen;q.m.position.set(-2.35+Math.cos(a)*r,PY+3.75+q.h+.08*Math.sin(t*q.f*1.3),.6+Math.sin(a)*r);q.m.rotation.z=Math.sin(t*q.f*3)*1.2});
    for(const d of drift){const w=Math.max(0,t-1.8-d.t*.6),m=1-Math.exp(-w*1.2);d.l.position.set(d.x+m*1.1,PY+.02+Math.max(0,Math.sin(w*5))*.07*Math.exp(-w),d.z+m*.25);d.l.rotation.set(-Math.PI/2+.3*Math.sin(w*7)*Math.exp(-w),0,d.t+m*3)}
    // shot 2: wind along the line; shot 4: the train's wind lifts the leaves
    const wind=shot===1?1:shot===3?ease(u/3):0;
    blow.forEach((q,i)=>{q.m.visible=wind>0&&i<110*(shot===1?1:wind);const x=-16+((q.x+16+t*q.v*(shot===3?2.2:1))%24),floor=q.z<3?PY+.03:.3,lift=q.h*wind*Math.abs(Math.sin(t*2.3+q.p))*(shot===3?1.8:1);q.m.position.set(x,floor+lift,q.z+.15*Math.sin(t*3+q.p));q.m.rotation.set(-1.57+Math.sin(t*5+q.p)*wind,Math.sin(t*4+q.p),t*2+q.p);q.m.scale.setScalar(1.3)});
    // shot 3: bell, dust, feathers, shutter
    const ring=shot===2?ease(u/.5):shot===3?.45:0;
    bell.rotation.z=.52*ring*Math.sin(t*6.2);web.rotation.z=.05*ring*Math.sin(t*14);
    for(const d of dust){const w=shot===2?u-d.t*.8:-1;d.m.visible=w>0&&w<2.4;if(d.m.visible)d.m.position.set(d.x+.04*Math.sin(w*5+d.t*9),PY+2.1-w*d.v-w*w*.04,d.z)}
    for(const f of feathers){const w=shot===2?u-f.t*.5:-1;f.m.visible=w>0;if(w>0){f.m.position.set(f.x+.12*Math.sin(w*2.4+f.t),f.y-w*.22,f.z);f.m.rotation.set(.4*Math.sin(w*3),.5,.6*Math.sin(w*2.4+f.t+1.5));f.m.scale.set(1,.45,1)}}
    const open=shot<2?0:shot===2?ease((u-3.1)/1.6):1;shut.position.y=PY+.96+open*.92;shut.scale.y=1-open*.78;inside.visible=open>0;tl.intensity=1.5*open;
    // shot 4: headlight, ripples, ticket
    const on=shot===3,near=on?cl(u/5):0,hx=u<2.3?-34+27*near*near:-6.2+2.9*cl((u-2.3)/2.7);head.visible=glare.visible=halo.visible=on;
    head.position.set(hx,1.55,6);glare.position.set(hx+.3,1.55,6);halo.position.set(hx+.4,1.55,6);const flick=1+.04*Math.sin(t*31);glare.scale.setScalar((u<2.3?1.2+4.5*near:2.6)*flick);halo.scale.setScalar(u<2.3?5+13*near:7.5);
    beam.position.set(hx,1.7,6);beam.target.position.set(hx+10,.4,4.4);beam.intensity=on?(u<2.3?60+420*near:14+26*near):0;
    for(const m of mist){m.m.visible=on;m.m.position.set(m.x+t*m.v,m.y,m.z);m.m.scale.set(m.s,m.s*.45,1)}
    rings.forEach((m,i)=>{const w=on?((u*1.3+i*.33)%1):0;m.visible=on&&u>.8;m.scale.setScalar(.06+w*.34);m.material.opacity=.4*(1-w)*cl((u-.8)/1.5)});
    const fall=on?cl((u-2.3)/2.2):0;ticket.visible=on&&u>2.3;const f=1-fall;
    ticket.position.set(1.55-.9*f+.28*Math.sin(f*9)*f,PY+.52+1.5*f,-.72+.5*f);ticket.rotation.set(-1.45+1.1*Math.sin(f*11)*f,.7*Math.sin(f*7)*f,.25+2.5*f);
  }
}
// five-second shots: push to the lamp, glide on the rails, bell to ticket window, headlight then pull back
export const camera=t=>{const shot=Math.min(3,t/5|0),u=t-shot*5,cl=v=>Math.min(1,Math.max(0,v)),ease=v=>{v=cl(v);return v*v*(3-2*v)},mix=(a,b,e)=>a.map((v,i)=>v+(b[i]-v)*e);
  if(!shot){const k=cl(u/5);return mix([.05,2.75,12.2,0,2.45,0,44],[-.2,2.9,11.15,-.2,2.55,0,44],ease(k)*.6+k*.4)}
  if(shot===1)return mix([-4.6,1.35,8.4,-2.2,1.05,2.6,46],[.4,1.5,7.6,2.4,1.1,1.6,46],u/5*.7+ease(u/5)*.3);
  if(shot===2){const j=u>.4?.006*Math.sin(u*6.2)*(1-ease((u-2.6)/.8)):0,c=mix([-.05,2.5,1.25,-.22,2.3,-1.85,44],[1.5,2.3,1.6,1.75,2.1,-2.2,44],ease((u-2.5)/1.6));c[1]+=j;c[4]+=j;return c}
  if(u<2.3)return mix([5.6,1.75,7.0,-12,1.35,5.2,46],[4.6,1.65,6.8,-12,1.4,5.3,44],u/2.3);
  return mix([1.9,2.3,4.2,1.1,1.4,-1.2,46],[1.6,3.1,13.6,-.5,2.4,-.6,46],ease((u-2.3)/2.7))};
