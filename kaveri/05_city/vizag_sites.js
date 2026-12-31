/* ACA-VDCA cricket stadium, refinery unit, shipyard dry dock, Kailasagiri toy train. Metres, y up, front = +z. Own layouts, not surveyed. */
import {T} from '../00_core/ricks_style_kit.js';
import {set,PALETTE} from '../00_core/housekit.js';
import * as P from '../04_houses/house_parts.js';
import {thing,PI} from '../00_core/kitx.js';
import {storeys,flag} from './public.js';
import {box} from './cityfill.js';
import {Mk,TM} from '../06_metro/metrotrain.js';
import {acp,lit,glassM,roofM,bench,bins,glassRail,stair} from '../06_metro/metrostation.js';
import {sgn} from './vizag_airport.js';

/* a railed flight between two points (any direction, going up from a to b) */
function flight(k,a,b,w,m,rail=true){const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],L=Math.hypot(dx,dz),ry=Math.atan2(-dz,dx),n=Math.max(1,Math.round(dy/.2));
  k.shift(a[0],a[1],a[2],ry,()=>{for(let i=0;i<n;i++)k.box(m,(i+.5)*L/n,(i+1)*dy/n-.04,0,L/n+.03,.08,w,.01);
    for(const e of[-w/2,w/2]){k.tube(TM.dk(),[[0,-.1,e],[L,dy-.1,e]],.07,6);if(rail){k.tube(TM.st(),[[0,1.05,e],[L,dy+1.05,e]],.035,6);for(let i=0;i<=Math.ceil(L/1.4);i++){const u=i/Math.ceil(L/1.4);k.cyl(TM.st(),u*L,u*dy+.52,e,.022,1.05,'y',6)}}}})}
const water=()=>new T.MeshStandardMaterial({color:'#2f6a72',roughness:.12,metalness:.3,transparent:true,opacity:.86});

/* ================= cricket stadium ================= */
thing('ACA-VDCA cricket stadium','Sports and parks',{},(B,s,X)=>{
  const far=X.far,k=new Mk(),G=new T.Group(),R0=68,ROWS=18,D=.8,H=.45,B0=1.4,R1=R0+ROWS*D,TOP=B0+ROWS*H;
  const disc=(r0,r1,y,m,n=96)=>{const g=r0?new T.RingGeometry(r0,r1,n):new T.CircleGeometry(r1,n);g.rotateX(-PI/2);k.add(g,m,[0,y,0])};
  disc(0,104,.03,acp('#8d897f'));for(let i=0;i<9;i++)disc(i*7.2,(i+1)*7.2,.06,acp(i%2?'#4e8f3c':'#5aa346'));
  k.box(acp('#c9a86f'),0,.09,0,3.1,.04,22.6,0);for(const e of[-1,1]){for(const z of[8.84,10.06])k.box(acp('#f2f1ec'),0,.115,e*z,3.6,.01,.06,0);for(const x of[-.11,0,.11])k.cyl(acp('#e8c060'),x,.47,e*10.06,.019,.72,'y',8);k.box(acp('#c0392b'),0,.84,e*10.06,.26,.03,.03,0)}
  k.tube(acp('#f4f4f0'),Array.from({length:97},(_,i)=>{const a=i/96*PI*2;return[Math.sin(a)*63,.16,Math.cos(a)*63]}),.16,8,192);
  /* boundary advertising boards */for(let i=0;i<40;i++){const a=(i+.5)/40*PI*2;if(Math.abs(Math.sin(a))<.16)continue;k.shift(Math.sin(a)*65.2,0,Math.cos(a)*65.2,a+PI,()=>k.box(acp(['#1f4fb0','#c8202c','#f0b429','#1f8f6f'][i%4]),0,.55,0,9,.8,.12,.02))}
  /* four stand blocks. phi 0 = +z (scoreboard), PI = pavilion, +-PI/2 = main gates */
  const G0=.13,BL=[[G0,PI/2-.09],[PI/2+.09,PI-.3],[PI+.3,3*PI/2-.09],[3*PI/2+.09,2*PI-G0]],COL=['#2f6fd0','#e07b1f','#2f9a5a','#c8303a'];
  const prof=[[R0,0],[R0,B0]];for(let i=0;i<ROWS;i++)prof.push([R0+(i+1)*D,B0+i*H],[R0+(i+1)*D,B0+(i+1)*H]);prof.push([R1+2.6,TOP],[R1+2.6,0]);
  const conc=new T.MeshStandardMaterial({color:'#bdb8ac',roughness:.9,side:T.DoubleSide,flatShading:true});
  BL.forEach(([a,b],bi)=>{const seg=Math.round((b-a)*(far?8:22));const g=new T.LatheGeometry(prof.map(([x,y])=>new T.Vector2(x,y)),seg,a,b-a).toNonIndexed();g.computeVertexNormals();k.add(g,conc,[0,0,0]);
    const sh=new T.Shape(prof.map(([x,y])=>new T.Vector2(x,y)));for(const e of[a,b]){const w=new T.ShapeGeometry(sh);w.rotateY(e-PI/2);k.add(w,conc,[0,0,0])}
    const aisle=(b-a)/Math.max(2,Math.round((b-a)/.26));
    for(let r=0;r<ROWS;r++){const rr=R0+r*D+.5,y=B0+r*H,step=(far?3:.62)/rr,sm=acp(COL[bi]);for(let t=a+step;t<b-step/2;t+=step){const u=((t-a)/aisle)%1;if(Math.min(u,1-u)*aisle*rr<.7)continue;k.shift(Math.sin(t)*rr,y,Math.cos(t)*rr,t+PI,()=>{if(far)k.box(sm,0,.3,0,2.7,.4,.45,0);else{k.box(sm,0,.34,0,.46,.07,.4,0);k.box(sm,0,.58,-.2,.46,.4,.06,0);k.box(TM.dk(),0,.16,0,.08,.32,.08,0)}})}}
    if(!far){const n=Math.round((b-a)/aisle);for(let j=1;j<n;j++){const t=a+j*aisle;for(let r=0;r<ROWS;r++){const rr=R0+r*D+.6;k.shift(Math.sin(t)*rr,B0+r*H,Math.cos(t)*rr,t,()=>k.box(acp('#d8d4c8'),0,H/4,.2,1.2,H/2,.4,0))}
          /* stair from the back, up to the top walkway */if(j%2){const r2=R1+4,da=(TOP*1.6)/r2,p=(tt,y)=>[Math.sin(tt)*r2,y,Math.cos(tt)*r2],m=acp('#a9a498');for(let i=0;i<4;i++)flight(k,p(t+da*(i/4-.5),TOP*i/4),p(t+da*((i+1)/4-.5),TOP*(i+1)/4),1.8,m);const e=t+da/2,q=(r,y)=>[Math.sin(e)*r,y,Math.cos(e)*r];k.shift(Math.sin(e)*(R1+3.3),TOP,Math.cos(e)*(R1+3.3),e,()=>k.box(m,0,-.1,0,2,.2,3.4,0))}}
      for(const[r,y]of[[R0+.15,B0],[R1+2.5,TOP]]){const pts=Array.from({length:seg+1},(_,i)=>{const t=a+(b-a)*i/seg;return[Math.sin(t)*r,y+1,Math.cos(t)*r]});if(r<R1)k.tube(TM.st(),pts,.04,6,seg*2);else k.tube(TM.st(),pts,.05,6,seg*2);for(let i=0;i<=seg;i+=2)k.cyl(TM.st(),pts[i][0],y+.5,pts[i][2],.03,1,'y',6)}}
    /* canopy over the two side blocks near the pavilion */if(bi===1||bi===2){const n=Math.round((b-a)*14),rm=roofM();for(let i=0;i<n;i++){const t0=a+(b-a)*i/n,t1=a+(b-a)*(i+1)/n,p=(t,r,y)=>[Math.sin(t)*r,y,Math.cos(t)*r],q=new T.BufferGeometry(),v=[p(t0,R0+4,TOP+5.4),p(t1,R0+4,TOP+5.4),p(t1,R1+3,TOP+7),p(t0,R1+3,TOP+7)];q.setAttribute('position',new T.Float32BufferAttribute([0,1,2,0,2,3,0,2,1,0,3,2].flatMap(j=>v[j]),3));q.setAttribute('uv',new T.Float32BufferAttribute(new Array(24).fill(0),2));q.computeVertexNormals();k.add(q,rm,[0,0,0]);if(i%2===0){k.cyl(TM.st(),...[Math.sin(t0)*(R1+2.2),(TOP+6.9)/2+TOP/2,Math.cos(t0)*(R1+2.2)],.18,6.9,'y',10);k.tube(TM.st(),[p(t0,R1+2.2,TOP+6.9),p(t0,R0+4.2,TOP+5.4)],.12,8)}}}});
  /* floodlight masts */const lamp=new T.MeshStandardMaterial({color:'#fdfbf0',emissive:'#fff6d8',emissiveIntensity:.15});const lamps=[];
  for(const a of[PI*.27,PI*.73,PI*1.27,PI*1.73]){const r=R1+11,x=Math.sin(a)*r,z=Math.cos(a)*r;for(const[u,v]of[[-1,-1],[1,-1],[1,1],[-1,1]])k.tube(TM.st(),[[x+u*2.2,0,z+v*2.2],[x+u*.7,46,z+v*.7]],.22,8);if(!far)for(let y=4;y<44;y+=4){const q=2.2-1.5*y/46,q2=2.2-1.5*(y+4)/46,c=[[-1,-1],[1,-1],[1,1],[-1,1]];for(let i=0;i<4;i++){const p=c[i],n=c[(i+1)%4];k.tube(TM.st(),[[x+p[0]*q,y,z+p[1]*q],[x+n[0]*q2,y+4,z+n[1]*q2]],.07,5);k.tube(TM.st(),[[x+p[0]*q,y,z+p[1]*q],[x+n[0]*q,y,z+n[1]*q]],.07,5)}}
    k.shift(x,49,z,a+PI,()=>{k.box(TM.dk(),0,0,0,12,6,.5,.05);for(let i=0;i<7;i++)for(let j=0;j<4;j++){const g=new T.PlaneGeometry(1.3,1.1);k.add(g,lamp,[-4.8+i*1.6,-2.1+j*1.4,.27])}})}
  /* scoreboard and sight screens */const Zs=R1-2;for(const x of[-9,9])k.cyl(TM.st(),x,9,Zs,.45,18,'y',12);k.box(TM.dk(),0,19,Zs,26,10,1,.1);
  sgn(k,'vdca',['ACA-VDCA STADIUM','విశాఖపట్నం'],0,21.2,Zs-.52,23,4,PI,'#0d1b2a','#ffd54a',1);sgn(k,'vdcab',['ACA-VDCA STADIUM'],0,19,Zs+.52,23,5,0,'#0d1b2a','#ffd54a',.6);sgn(k,'vdca2',['IND  246/4   ·   OVERS 42.3'],0,16.6,Zs-.52,23,3,PI,'#0d1b2a','#ffffff',1);
  for(const e of[-1,1]){const z=e*66.5;k.box(acp('#f6f6f2'),0,3.6,z,11,5.4,.25,.02);for(const x of[-4.5,0,4.5]){k.cyl(TM.st(),x,.55,z,.12,1.1,'y',8);k.cyl(TM.dk(),x,.2,z,.3,.25,'x',12)}}
  k.done(G);X.add(G);
  /* pavilion behind the bowler's arm: three floors with real rooms and stair */
  const S={...s,c:{...PALETTE.cream,wall:'#eee9dc',wall2:'#dcd5c4',trim:'#fbf8ef',accent:'#2f6fd0'},st:undefined,seed:21,width:40,depth:14,lit:.6},z0=-R1-6,z1=-R0-2;
  const top=storeys(B,S,{x0:-17,x1:17,z0,z1,n:3,F:3.8,types:['office','study','mess'],parapet:'plain',band:'#2f6fd0',roofCol:'#8f8878',bay:3.4,group:2,win:{type:'casement',grill:'none',shade:'box',w:2.2,h:2},front:(f,i,kk)=>f===0&&i%3===1?{...P.door(S,{type:'glass',w:2,h:2.7,lit:true}),y:0}:undefined,custom:r=>{const Rm=B.fitRoom({...r,wall:['#eef0f4','#f6ecd4'][r.i%2],floor:'#cfc9bb'}),o={lit:Rm.lit,inside:true};for(let i=0;i<3;i++){B.prop('Office chair',r.x0+1.4+i*1.6,r.y,r.z1-1.4,0,o)}B.prop('Park bench',(r.x0+r.x1)/2,r.y,r.z0+.8,0,o);B.prop('Ceiling fan',(r.x0+r.x1)/2,r.y+r.h-.47,(r.z0+r.z1)/2,0,o);B.prop('Steel almirah',r.x0+.8,r.y,r.z0+1,PI/2,o)}});
  for(const y of[4.25,8.05]){box(B,'cement','#dcd5c4',-17,17,y-.15,y+.05,z1,z1+2.4);if(!far){const k2=new Mk();glassRail(k2,[[-17,y+.05,z1+2.3],[17,y+.05,z1+2.3]],1.1);k2.done(G)}}
  box(B,'sheet','#e8ebee',-18,18,top+2.8,top+3.05,z0,z1+4);for(const x of[-17.5,-6,6,17.5])B.cyl('metal','#c9ced3',x,top,z1-.6,.18,2.8,.18,10);
  B.sign([['వై.యస్. రాజశేఖర రెడ్డి పెవిలియన్',1],['DR. Y.S. RAJASEKHARA REDDY ACA-VDCA PAVILION',.9]],0,top+3.9,z1+4,26,1.6,'#1f3d6e','#fff',{glow:true,dirt:false});
  P.steps(B,{x:0,y:.45,z:z1,n:3,w:30});
  for(const e of[-1,1]){const x=e*(R1+4);for(const z of[-6,6])box(B,'cement','#dcd5c4',x-1,x+1,0,9,z-.8,z+.8);box(B,'cement','#2f6fd0',x-1.1,x+1.1,9,11,-6.8,6.8);B.sign([['GATE '+(e>0?'1':'2'),1]],x+e*1.13,10,0,8,1.4,'#c8202c','#fff',{ry:e*PI/2,dirt:false})}
  if(!far){for(let i=0;i<28;i++){const a=i/28*PI*2+.11;if(Math.abs(Math.sin(a*2))<.25)continue;B.prop(i%2?'Ashoka tree':'Neem tree',Math.sin(a)*(R1+17),.04,Math.cos(a)*(R1+17),i,{scale:.9})}
    B.prop('Cricket pitch with practice nets',-R1-14,.05,30,0);for(const[x,z]of[[R1+14,-18],[R1+14,-6],[R1+14,6],[R1+14,18]])B.prop('City bus',x,.04,z,PI/2);
    const L=[];for(const a of[0,PI]){const l=new T.PointLight('#fff4d8',5000,190,1.6);l.position.set(Math.sin(a)*30,38,Math.cos(a)*30);l.visible=false;X.add(l);L.push(l)}X.night(n=>{L.forEach(l=>l.visible=!!n);lamp.emissiveIntensity=n?2.4:.15})}else X.night(n=>lamp.emissiveIntensity=n?2.4:.15);
  return{info:'Cricket stadium: ground, four stand blocks with aisles and back stairs, pavilion, floodlights, scoreboard',plot:[210,210],view:{az:30,el:32,zoom:1}}});

/* ================= refinery unit ================= */
thing('Refinery process unit','Port and industry',{},(B,s,X)=>{
  const far=X.far,k=new Mk(),G=new T.Group(),Si=acp('#c6cbd0'),W=acp('#e8e6de'),St=TM.st(),Y=acp('#d9a520'),Rd=acp('#b8392c'),C=acp('#a5a096'),N=far?12:28;
  box(B,'cement','#77736a',-62,62,-.3,.04,-46,40,{r:0});box(B,'cement','#3f4145',-62,62,.04,.06,24,32,{r:0,no:'-y'});
  const ring=(x,y,z,r,rail=true)=>{const d=new T.RingGeometry(r-1.2,r,N);d.rotateX(-PI/2);k.add(d,TM.dk(),[x,y,z]);const d2=d.clone();d2.rotateX(PI);k.add(d2,TM.dk(),[x,y-.06,z]);k.tube(Y,Array.from({length:25},(_,i)=>[x+Math.cos(i/24*PI*2)*r,y+1.1,z+Math.sin(i/24*PI*2)*r]),.05,6,48);if(!far)for(let i=0;i<16;i++)k.cyl(Y,x+Math.cos(i/16*PI*2)*r,y+.55,z+Math.sin(i/16*PI*2)*r,.04,1.1,'y',6)};
  /* stair tower with landings at 8 16 24 32 m, walkways to the columns at each level */
  const tx=-16,tz=4;for(const x of[tx-3,tx+3])for(const z of[tz-1.6,tz+1.6])k.box(St,x,16.6,z,.25,33.2,.25,.02);
  for(let i=0;i<8;i++){const up=i%2===0,z=tz+(up?.8:-.8);flight(k,[tx+(up?-2:2),i*4,z],[tx+(up?2:-2),(i+1)*4,z],1.3,TM.dk());k.box(TM.dk(),tx+(up?2.6:-2.6),(i+1)*4-.05,tz,1.2,.1,3,0)}
  const bridge=(x0,z0,x1,z1,y)=>{const dx=x1-x0,dz=z1-z0,L=Math.hypot(dx,dz);k.shift((x0+x1)/2,y,(z0+z1)/2,Math.atan2(-dz,dx),()=>{k.box(TM.dk(),0,-.08,0,L,.1,1.4,0);for(const e of[-.7,.7]){k.box(St,0,-.25,e,L,.2,.1,0);k.box(Y,0,1.1,e,L,.06,.06,0);for(let i=0;i<=Math.ceil(L/1.5);i++)k.cyl(Y,-L/2+i*L/Math.ceil(L/1.5),.55,e,.03,1.1,'y',6)}})};
  const COL=[[-30,-8,2.6,40,Si],[-22,-14,1.8,34,Si],[-6,-8,3.2,28,W],[3,-14,1.6,44,Si]];
  for(const[x,z,r,h,m]of COL){k.cyl(C,x,.6,z,r+.6,1.2,'y',N);k.cyl(m,x,h/2+1,z,r,h,'y',N);k.add(new T.SphereGeometry(r,N,8,0,PI*2,0,PI/2),m,[x,h+1,z]);k.cyl(St,x,h+r+2,z,.3,2.4,'y',8);
    for(let y=8;y<=Math.min(32,h);y+=8){ring(x,y,z,r+1.3);const a=Math.atan2(tz-z,tx-x);bridge(x+Math.cos(a)*(r+1.1),z+Math.sin(a)*(r+1.1),tx+(x<tx?-2.6:2.6),tz-1.5,y)}
    /* caged ladder on the back face, from 1 m to the top */for(const e of[-.3,.3])k.cyl(Y,x+e,(h+1)/2,z-r-.3,.04,h+1,'y',6);if(!far){for(let y=1.4;y<h;y+=.4)k.box(Y,x,y,z-r-.3,.6,.04,.04,0);for(let y=3;y<h;y+=2)k.tube(Y,Array.from({length:9},(_,i)=>{const a=PI+i/8*PI;return[x+Math.cos(a)*.45,y,z-r-.3+Math.sin(a)*.75]}),.025,5)}
    k.tube(St,[[x,h+2.6,z],[x+r+1.8,h+2,z],[x+r+1.8,8,z+2],[x+r+1.8,6.6,3]],.35,far?6:12)}
  /* pipe rack */for(let x=-44;x<=36;x+=8){for(const z of[9,15])k.box(St,x,3.6,z,.3,7.2,.3,.02);for(const y of[4.6,7])k.box(St,x,y,12,.3,.3,6.4,.02)}
  for(const[c,r,y,z]of[['#c6cbd0',.45,7.6,10],['#d9a520',.35,7.5,11.4],['#c6cbd0',.3,7.45,12.6],['#b8392c',.25,7.4,13.6],['#5b7f9d',.5,5.3,10.6],['#c6cbd0',.4,5.2,13]]){k.cyl(acp(c),-4,y,z,r,82,'x',far?8:16);if(!far)for(let x=-38;x<34;x+=12)k.cyl(TM.dk(),x,y,z,r+.08,.25,'x',16)}
  /* two gas spheres with stairs */for(const x of[20,35]){const z=-12,r=5.6,cy=8;k.add(new T.SphereGeometry(r,N,N/2),W,[x,cy,z]);for(let i=0;i<8;i++){const a=i/8*PI*2+.2;k.cyl(St,x+Math.cos(a)*5,cy/2,z+Math.sin(a)*5,.3,cy,'y',10);k.cyl(C,x+Math.cos(a)*5,.25,z+Math.sin(a)*5,.6,.5,'y',10)}
    k.tube(Rd,Array.from({length:33},(_,i)=>[x+Math.cos(i/32*PI*2)*(r+.05),cy,z+Math.sin(i/32*PI*2)*(r+.05)]),.18,8,64);
    let p=null;for(let i=0;i<=8;i++){const a=PI/2+i/8*PI*.9,y=i/8*(cy+r+.3),rr=i<5?r+1.2:Math.max(1.6,Math.sqrt(Math.max(0,r*r-(y-cy)**2))+1),q=[x+Math.cos(a)*rr,y,z+Math.sin(a)*rr];if(p)flight(k,p,q,1,TM.dk());p=q}ring(x,cy+r+.3,z,1.8)}
  /* horizontal drums, exchangers, pumps */for(let x=-42;x<=-18;x+=12){for(const e of[-2,2])k.box(C,x+e,.8,19,.8,1.6,2.6,.05);k.cyl(W,x,2.8,19,1.4,7,'x',N);for(const e of[-3.5,3.5])k.add(new T.SphereGeometry(1.4,N,8),W,[x+e,2.8,19])}
  for(let x=2;x<=20;x+=6){k.box(C,x,.25,18,3.4,.5,1.8,.05);k.cyl(acp('#2463a8'),x-.7,1,18,.55,1.4,'x',16);k.cyl(Rd,x+.6,1,18,.65,.7,'x',16);k.tube(St,[[x+.6,1.6,18],[x+.6,3,18],[x+.6,3,13],[x+.6,5.2,13]],.18,8)}
  /* flare stack */const fx=48,fz=-30;for(let y=0;y<10;y++)k.cyl(y%2?Rd:W,fx,3+y*5.4,fz,.8,5.4,'y',16);for(let i=0;i<3;i++){const a=i/3*PI*2;k.tube(St,[[fx+Math.cos(a)*14,0,fz+Math.sin(a)*14],[fx,42,fz]],.06,5)}k.cyl(TM.dk(),fx,54.6,fz,1,1.2,'y',16);
  const flame=new T.Mesh(new T.SphereGeometry(1.1,12,10),new T.MeshStandardMaterial({color:'#ff9a2a',emissive:'#ff6a00',emissiveIntensity:1.6}));flame.position.set(fx,56.8,fz);flame.scale.set(1,2,1);G.add(flame);
  /* fence and gate */for(const[x0,z0,x1,z1]of[[-61,23,-5,23],[5,23,61,23],[61,23,61,-45],[61,-45,-61,-45],[-61,-45,-61,23]]){const L=Math.hypot(x1-x0,z1-z0),n=Math.round(L/(far?12:3));for(let i=0;i<=n;i++)k.cyl(St,x0+(x1-x0)*i/n,1.2,z0+(z1-z0)*i/n,.05,2.4,'y',6);for(const y of[.5,1.4,2.3])k.tube(St,[[x0,y,z0],[x1,y,z1]],.025,4)}
  for(const e of[-5,5])k.box(Rd,e,1.6,23,.6,3.2,.6,.05);sgn(k,'refy',['హెచ్‌పీసీఎల్ రిఫైనరీ','HPCL  VISAKH  REFINERY'],14,2.4,23.2,12,2,0,'#1d3b66');
  if(!far){for(const[x,z,r,h]of COL)for(let y=8;y<=Math.min(32,h);y+=8)for(const e of[-1,1])B.bulb(x+e*(r+1.2),y+1.4,z,.18,{light:e>0&&y===16});for(let x=-44;x<=36;x+=8)B.bulb(x,7,15.2,.16,{light:(x+44)%24===0})}
  k.done(G);X.add(G);
  if(!far){X.update(t=>{flame.scale.set(1+.15*Math.sin(t*11),2+.35*Math.sin(t*7.3),1+.12*Math.cos(t*9))});
    B.prop('Oil storage tanks',-18,.04,-32,0);B.prop('Factory chimney',-52,.04,-16,0,{scale:.8});
    for(const[n,x,z]of[['Water tanker',-30,28],['Water tanker',-8,28],['Mini truck',26,28]])B.prop(n,x,.06,z,0);for(let x=-54;x<=54;x+=12)B.prop('Street lamp - decorative',x,.04,34,-PI/2)}
  /* control room */const S={...s,c:{...PALETTE.cream,wall:'#d8dde0',wall2:'#c4c9cc',trim:'#eef0f2',accent:'#1d3b66'},st:undefined,seed:5,width:18,depth:10,lit:.8};
  storeys(B,S,{x0:36,x1:56,z0:6,z1:18,n:1,F:3.8,types:['office'],parapet:'plain',band:'#1d3b66',roofCol:'#8f8878',bay:3.2,win:{type:'casement',grill:'bars',shade:'box',w:1.6,h:1.3},front:(f,i,kk)=>i===1?{...P.door(S,{type:'glass',w:1.6,h:2.4,lit:true}),y:0}:undefined,custom:r=>{const Rm=B.fitRoom({...r,wall:'#e6eef2',floor:'#c9c4b8'}),o={lit:Rm.lit,inside:true};for(let x=r.x0+1.5;x<r.x1-1;x+=2.2){B.prop('Desktop computer',x,r.y+.76,r.z0+1,0,o);B.prop('Office chair',x,r.y,r.z0+1.9,PI,o)}B.box('wood','#8a6a48',(r.x0+r.x1)/2,r.y+.73,r.z0+1,r.x1-r.x0-1.6,.05,.8);for(const e of[r.x0+1,r.x1-1])B.box('wood','#6a4f36',e,r.y+.35,r.z0+1,.06,.7,.7)}});
  P.steps(B,{x:46,y:.45,z:18,n:3,w:14});
  return{info:'Refinery: columns with stair tower and walkways, pipe rack, gas spheres, tanks, flare, control room',plot:[124,86],view:{az:28,el:24,zoom:1}}});

/* ================= shipyard dry dock ================= */
thing('Shipyard dry dock with ship','Port and industry',{},(B,s,X)=>{
  const far=X.far,k=new Mk(),G=new T.Group(),Q=7,L0=-68,L1=68,W=15,St=TM.st(),C=acp('#aaa59a'),Cd=acp('#8f8a80'),Y=acp('#e0a81a');
  box(B,'cement','#77736a',L0-20,L1+22,-.5,0,-W-2,W+2,{r:0});
  for(const e of[-1,1]){box(B,'cement','#b4afa3',L0-20,L1+24,-.5,Q,e>0?W+3:-W-30,e>0?W+30:-W-3,{r:.05});
    /* stepped altar courses */for(let i=0;i<3;i++)box(B,'cement','#a29d92',L0,L1,-.3,Q-1.75*(i+1),e>0?W+i:-W-i-1,e>0?W+i+1:-W-i,{r:.03,no:'-y'});
    glassRail(k,[[L0,Q,e*(W+3.2)],[-24.6,Q,e*(W+3.2)]],1.1,{step:2.4});glassRail(k,[[-22,Q,e*(W+3.2)],[35.4,Q,e*(W+3.2)]],1.1,{step:2.4});glassRail(k,[[38,Q,e*(W+3.2)],[L1,Q,e*(W+3.2)]],1.1,{step:2.4});
    /* stairs down the wall to the dock floor */for(const x of[-34,26]){flight(k,[x,0,e*(W-.8)],[x+10,Q,e*(W-.8)],1.3,Cd);k.box(Cd,x+11,Q-.1,e*(W+1),2.6,.2,5,0)}
    for(let x=L0+6;x<L1;x+=12){k.cyl(TM.dk(),x,Q+.35,e*(W+4.5),.3,.7,'y',12);k.cyl(TM.dk(),x,Q+.72,e*(W+4.5),.42,.14,'y',12)}
    /* crane rails */for(const z of[W+8,W+14])k.box(TM.dk(),-1,Q+.06,e*z,L1-L0+40,.12,.18,0)}
  box(B,'cement','#b4afa3',L0-20,L0,-.5,Q,-W-3,W+3,{r:.05});for(let i=0;i<7;i++)box(B,'cement','#a29d92',L0,L0+1+i*.7,-.3,Q-i,-W,W,{r:.02,no:'-y'});
  /* caisson gate and the sea outside */box(B,'metal','#6a3a32',L1,L1+4,-.3,Q+.2,-W-3,W+3,{r:.25});for(let y=1;y<Q;y+=1.6)box(B,'metal','#57302a',L1-.12,L1+4.12,y,y+.18,-W-3,W+3,{r:0,no:'-y'});
  glassRail(k,[[L1+.4,Q+.2,-W-3],[L1+.4,Q+.2,W+3]],1.1,{step:2});glassRail(k,[[L1+3.6,Q+.2,-W-3],[L1+3.6,Q+.2,W+3]],1.1,{step:2});
  const sea=new T.PlaneGeometry(20,2*W+6);sea.rotateX(-PI/2);k.add(sea,water(),[L1+14,Q-2,0]);
  /* keel blocks and side shores holding the ship upright */for(let x=-46;x<=46;x+=4){k.box(Cd,x,.55,0,1.5,1.1,2.6,.05);k.box(acp('#7a5a34'),x,1.3,0,1.3,.4,2.2,.04)}
  for(let x=-36;x<=36;x+=9)for(const e of[-1,1]){k.tube(Y,[[x,5.25,e*(W)],[x,5.25,e*8.6]],.24,8);k.box(acp('#7a5a34'),x,5.25,e*8.7,.8,.8,.3,.03);k.box(acp('#7a5a34'),x,.9,e*6.4,1.6,1.8,1.4,.05)}
  /* gangway from the quay to the deck, and scaffolding at the stern */k.shift(4,0,0,0,()=>{k.box(TM.dk(),0,Q+.0,(W+3+8.2)/2,1.6,.14,W+3-8.2,0);for(const e of[-.8,.8]){k.box(Y,e,Q+1.1,(W+3+8.2)/2,.06,.06,W+3-8.2,0);for(let z=8.4;z<W+3;z+=1.6)k.cyl(Y,e,Q+.55,z,.03,1.1,'y',6)}});
  if(!far)for(let x=-52;x<=-42;x+=2.5){for(const z of[10,12])k.cyl(St,x,5,z,.05,10,'y',6);for(let y=2;y<=10;y+=2){k.box(acp('#8a6a40'),x+1.25,y,11,2.5,.06,2,0);k.tube(St,[[x,y-2,12],[x+2.5,y,12]],.03,4)}}
  /* pump house */box(B,'brick','#a5553a',L1-16,L1-6,Q,Q+4,W+18,W+26);box(B,'sheet','#7d8894',L1-16.5,L1-5.5,Q+4,Q+4.3,W+17.5,W+26.5);box(B,'wood','#3a2a1e',L1-12,L1-10.6,Q,Q+2.3,W+17.9,W+18,{r:0});
  sgn(k,'hsl',['హిందుస్థాన్ షిప్‌యార్డ్','HINDUSTAN SHIPYARD · DRY DOCK'],L0-.0+.1,Q-1.4,0,18,2.2,PI/2,'#12335c');
  k.done(G);X.add(G);
  B.prop('Cargo ship',-1,3.1,0,0,{far:true,scale:.98});
  if(!far){B.prop('Quay gantry crane',-30,Q,-W-24,0,{far:true,scale:.9});B.prop('Factory shed',-34,Q,W+22,PI,{scale:.55});B.prop('Warehouse with loading dock',8,Q,W+24,PI,{scale:.5});
    for(const x of[30,44])B.prop('Shipping container stack',x,Q,-W-24,0,{scale:.7});B.prop('Mini truck',24,Q,W+10,0);B.prop('Water tanker',-60,Q,-W-12,0);for(let x=-60;x<=60;x+=24)for(const e of[-1,1])B.prop('Street lamp - decorative',x,Q,e*(W+17),e>0?PI/2:-PI/2)}
  return{info:'Dry dock: ship on keel blocks with side shores, stairs, gangway, gate and sea, cranes and sheds',plot:[182,92],view:{az:58,el:28,zoom:1}}});

/* ================= Kailasagiri toy train ================= */
thing('Kailasagiri toy train','City places',{},(B,s,X)=>{
  const far=X.far,k=new Mk(),G=new T.Group(),Rd=acp('#c0392b'),Yl=acp('#f0b429'),Bl=acp('#2463a8'),Gn=acp('#2d8a54'),Cr=acp('#f3ead2'),St=TM.st(),Wd=acp('#8a6038'),a=20,R=13;
  box(B,'mud','#8aa05a',-40,40,-.3,.03,-22,26,{r:0});
  /* oval track */const at=u=>{const P0=2*a*2+2*PI*R;let d=((u%1)+1)%1*P0;if(d<2*a)return[-a+d,R,0];d-=2*a;if(d<PI*R){const t=d/R;return[a+Math.sin(t)*R,Math.cos(t)*R,t]}d-=PI*R;if(d<2*a)return[a-d,-R,PI];d-=2*a;const t=d/R;return[-a-Math.sin(t)*R,-Math.cos(t)*R,PI+t]};
  const Len=4*a+2*PI*R;for(const off of[-.45,.45])k.tube(St,Array.from({length:161},(_,i)=>{const[x,z,t]=at(i/160);return[x+Math.sin(t)*off,.3,z+Math.cos(t)*off]}),.06,6,320);
  for(let d=0;d<Len;d+=far?3:.65){const[x,z,t]=at(d/Len);k.shift(x,0,z,t,()=>k.box(Wd,0,.17,0,.24,.14,1.6,0))}
  for(let d=0;d<Len;d+=1.6){const[x,z,t]=at(d/Len);k.shift(x,0,z,t,()=>k.box(acp('#8c806c'),0,.06,0,1.65,.08,2.2,0))}
  /* train on the front straight, wheels on the rails (rail top .36) */
  const wheels=(x,r)=>{for(const e of[-.45,.45]){k.cyl(TM.dk(),x,.36+r,R+e,r,.1,'z',20);k.cyl(Yl,x,.36+r,R+e*1.12,r*.3,.06,'z',10)}k.cyl(St,x,.36+r,R,.05,.9,'z',8)};
  k.box(TM.dk(),8,.86,R,4.6,.22,1.5,.03);k.cyl(Gn,9,1.6,R,.6,2.4,'x',24);for(const x of[7.9,9,10.1])k.cyl(Yl,x,1.6,R,.63,.08,'x',24);k.cyl(TM.dk(),9.8,2.5,R,.2,.8,'y',14);k.cyl(Yl,9.8,2.95,R,.28,.12,'y',14);k.add(new T.SphereGeometry(.22,14,10),Yl,[8.6,2.2,R]);
  k.cyl(lit('#fff3c0',1),10.22,1.75,R,.18,.06,'x',14);k.box(Rd,6.6,1.35,R,1.6,.8,1.5,.08);for(const x of[5.85,7.35])for(const e of[-.7,.7])k.box(Rd,x,2.25,R+e,.1,1.1,.1,.01);k.box(Yl,6.6,2.86,R,1.9,.12,1.8,.05);
  k.tube(Rd,[[10.4,.9,R-.7],[11.2,.45,R],[10.4,.9,R+.7]],.07,6);for(const x of[6.6,8.3,9.7])wheels(x,x<7?.38:.3);
  [[2.6,Bl],[-2.6,Yl],[-7.8,Rd]].forEach(([x,m],ci)=>{k.box(TM.dk(),x,.86,R,4.6,.16,1.5,.02);k.box(m,x,1.0,R,4.5,.12,1.6,.02);
    for(const e of[-.78,.78]){k.box(m,x-1.45,1.35,R+e,1.5,.6,.07,.02);k.box(m,x+1.45,1.35,R+e,1.5,.6,.07,.02)}for(const d of[-2.22,2.22])k.box(m,x+d,1.45,R,.07,.8,1.6,.02);
    for(const d of[-2.15,-.72,.72,2.15])for(const e of[-.74,.74])k.cyl(Cr,x+d,1.95,R+e,.035,1.85,'y',8);k.box(m,x,2.93,R,4.8,.12,1.85,.05);k.box(Cr,x,3.04,R,4.2,.1,1.4,.05);
    for(const d of[-1.5,0,1.5]){k.box(Wd,x+d,1.42,R,.42,.07,1.35,.02);k.box(Wd,x+d-.2,1.72,R,.06,.5,1.35,.02);k.box(TM.dk(),x+d,1.22,R,.08,.36,1.2,0)}
    for(const d of[-1.5,1.5])wheels(x+d,.26);k.tube(TM.dk(),[[x+2.3,.86,R],[x+2.9,.86,R]],.07,6);sgn(k,'tt'+ci,['కైలాసగిరి · KAILASAGIRI'],x-1.45,1.36,R+.83,1.4,.34,0,'#3a2a1a','#ffe9a8')});
  /* station: platform level with the coach floor, steps, canopy, ticket booth */
  const Z0=R+1.05,Z1=R+5.6,PH=.95;box(B,'cement','#cfc6b4',-13,13,0,PH,Z0,Z1,{r:.03});box(B,'cement','#e0a81a',-13,13,PH,PH+.012,Z0+.1,Z0+.35,{r:0,no:'-y'});
  P.steps(B,{x:0,y:PH,z:Z1,n:5,w:5});
  for(const x of[-10,-3.4,3.4,10])for(const z of[Z0+1.2,Z1-.5])k.cyl(Gn,x,PH+1.6,z,.08,3.2,'y',10);box(B,'sheet','#b8432c',-11.5,11.5,PH+3.2,PH+3.4,Z0+.3,Z1+.4,{r:.02});
  sgn(k,'ttst',['కైలాసగిరి రైల్వే స్టేషన్','KAILASAGIRI  TOY TRAIN'],0,PH+4.1,Z1+.45,11,1.3,0,'#1f4f7c');k.box(TM.dk(),0,PH+4.1,Z1+.38,11.3,1.5,.08,.02);
  for(const x of[-7,7])bench(k,x,PH,Z1-1.2,PI);bins(k,4.8,PH,Z1-.9,0);
  glassRail(k,[[-13,PH,Z0+.4],[-13,PH,Z1-.1]],1);glassRail(k,[[-13,PH,Z1-.1],[-2.6,PH,Z1-.1]],1);glassRail(k,[[2.6,PH,Z1-.1],[13,PH,Z1-.1]],1);glassRail(k,[[13,PH,Z1-.1],[13,PH,Z0+.4]],1);
  box(B,'plaster','#f0efe9',14,17,0,2.7,Z1-2,Z1+1.4,{r:.08});box(B,'tile','#b8432c',13.7,17.3,2.7,2.95,Z1-2.3,Z1+1.7,{r:.04});B.quad('pane','#9fd0ea',[14.5,1,Z1+1.41],[16.5,1,Z1+1.41],[16.5,2,Z1+1.41],[14.5,2,Z1+1.41]);sgn(k,'ttk',['TICKETS ₹'],15.5,2.35,Z1+1.45,2,.45,0,'#c8202c');
  /* rock tunnel on the back straight, gap inside for the train */
  {/* arch cross-section swept along the track: smooth inside (1.6 m each side, 3.9 m high), broken rock outside */
    const NA=26,NX=16,L=13,P0=[],idx=[],col=[],cr=new T.Color(),out=(i,j)=>{const a=j/NA*PI,edge=j===0||j===NA,r=(edge?5.4:4.8)+(i===0||i===NX?-.5:0)+B.rnd(-.3,.45);return[-6+L*i/NX+(i&&i<NX?B.rnd(-.15,.15):0),edge?0:Math.sin(a)*(r+.6),-R+Math.cos(a)*r]},inn=(i,j)=>{const a=j/NA*PI;return[-6+L*i/NX,Math.sin(a)*1.7+(j===0||j===NA?0:2.2),-R+Math.cos(a)*1.7]};
    const O=[],I=[];for(let i=0;i<=NX;i++){O.push(Array.from({length:NA+1},(_,j)=>out(i,j)));I.push(Array.from({length:NA+1},(_,j)=>inn(i,j)))}
    const tri=(a,b,c)=>{cr.set(B.pick(['#8a5a40','#93624a','#85563f']));for(const v of[a,b,c]){P0.push(...v);col.push(cr.r,cr.g,cr.b)}},q=(a,b,c,d)=>{tri(a,b,c);tri(a,c,d)};
    for(let i=0;i<NX;i++)for(let j=0;j<NA;j++){q(O[i][j],O[i+1][j],O[i+1][j+1],O[i][j+1]);q(I[i][j],I[i][j+1],I[i+1][j+1],I[i+1][j])}
    for(const i of[0,NX]){for(let j=0;j<NA;j++)q(O[i][j],O[i][j+1],I[i][j+1],I[i][j]);for(const j of[0,NA])q(O[i][j],I[i][j],[I[i][j][0],0,I[i][j][2]],[O[i][j][0],0,O[i][j][2]])}
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P0,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.computeVertexNormals();
    const m=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,roughness:1,flatShading:true,side:T.DoubleSide}));m.castShadow=m.receiveShadow=true;G.add(m)}
  k.done(G);X.add(G);
  if(!far){for(let i=0;i<14;i++)B.prop('Bush',-6+i*.95,0,-R+(i%2?5.3:-5.3),i,{scale:.8});for(let i=0;i<4;i++)B.prop('Bush',-4+i*3,5.1,-R+(i%2?.8:-.8),i,{scale:.7});
    for(const x of[-37,-30,30,37])for(const z of[-19,0,19])B.prop((x+z)%2?'Neem tree':'Gulmohar tree',x,.03,z,x+z,{scale:.7});for(let x=-18;x<=18;x+=6){B.prop('Flower plants - marigold',x,.03,0,x);B.prop('Flower plants - hibiscus',x+3,.03,-4,x)}for(const x of[-22,-12,12,22])B.prop('Park bench',x,.03,4,0);B.prop('Park fountain',0,.03,0,0,{scale:.6});for(let x=-24;x<=24;x+=3)B.prop('Hedge',x,.03,-20,0)}
  return{info:'Toy train: engine and three coaches on an oval track, station with platform, tunnel',plot:[80,48],view:{az:18,el:22,zoom:1.1}}});
