/* Tent and stage, pool, toll booth, quarry, auction shed, fishing trawler and tug boat. Furniture, vehicles, rocks and crates
   are your library assets. y = 0 is the ground (boats: the water line). */
import {T,PALETTE,set} from '../00_core/housekit.js';
import * as P from '../04_houses/house_parts.js';
import {thing,PI} from '../00_core/kitx.js';
import {box,rectP} from './cityfill.js';
import {storeys} from './public.js';
import {board} from './vizag_civic.js';
const C='City places',PT='Port and industry';
const quad2=(B,k,col,a,b,c,d)=>{B.quad(k,col,a,b,c,d);B.quad(k,col,d,c,b,a)};

thing('Tent and stage',C,{},(B,s,X)=>{box(B,'cloth','#8a2a32',-9,9,-.3,.04,-10,11,{r:0});
  /* stage with steps, backdrop and podium */box(B,'wood','#7a4a28',-6,6,0,1,-9.5,-5,{r:.03});box(B,'cloth','#b8262c',-6.02,6.02,.98,1.02,-9.52,-4.98,{r:0});for(let x=-6;x<6;x+=.5)box(B,'cloth',Math.round(x*2)%2?'#f6c927':'#d8232e',x,x+.5,.05,.98,-5,-4.96,{r:0});for(const e of[-1,1])B.at(e*7,0,-6.5,e*PI/2,()=>P.steps(B,{x:0,y:1,z:1,n:6,w:1.6}));
  for(const x of[-6,6])B.cyl('metal','#c9ced4',x,1,-9.4,.08,3.6,.08,8);for(let i=0;i<24;i++)box(B,'cloth',i%2?'#f0a020':'#c81e46',-6+i*.5,-5.5+i*.5,1,4.4,-9.45-(i%2)*.06,-9.38,{r:0});board(B,0,3.8,-9.3,7,1,'శుభాకాంక్షలు  ·  స్వాగతం','WELCOME','#6a1438','#ffe6a0');
  B.prop('Wooden chair',-2,1.02,-8,0);B.prop('Wooden chair',0,1.02,-8,0);B.prop('Wooden chair',2,1.02,-8,0);B.prop('Dining table',0,1.02,-7,0,{scale:.75});for(const x of[-.5,.5])B.prop('Water bottle',x,1.62,-7,0);box(B,'wood','#5a3418',3.6,4.4,1,2.15,-6,-5.5,{r:.05});B.pipe('metal','#23262b',[[4,2.15,-5.7],[3.9,2.5,-5.6]],.015,5);B.lathe('metal','#23262b',3.9,2.48,-5.6,[[.02,0],[.05,.05],[.02,.1]],8);
  /* shamiana: poles, peaked striped cloth, scalloped edge */const X0=-8,X1=8,Z0=-4,Z1=10,H=3.4;for(let x=X0;x<=X1;x+=8)for(let z=Z0;z<=Z1;z+=7){B.cyl('metal','#e8e4da',x,0,z,.06,H,.06,8);B.lathe('metal','#e8c23a',x,H,z,[[.08,0],[.12,.1],[.01,.32]],8)}
  const n=16;for(let i=0;i<n;i++){const a=X0+i*(X1-X0)/n,b=a+(X1-X0)/n,col=i%2?'#f6efe0':'#d8432c',zm=(Z0+Z1)/2,h=x=>H+.15+1.3*(1-Math.abs(x)/8);quad2(B,'cloth',col,[a,H,Z1],[b,H,Z1],[b,h(b),zm],[a,h(a),zm]);quad2(B,'cloth',col,[a,h(a),zm],[b,h(b),zm],[b,H,Z0],[a,H,Z0]);
    for(const z of[Z0,Z1])quad2(B,'cloth',i%2?'#d8432c':'#f6c927',[a,H,z],[(a+b)/2,H-.45,z],[(a+b)/2,H-.45,z],[b,H,z])}
  for(let x=-7;x<=7;x+=2)B.pipe('leaf','#e88a10',[[x-1,H-.05,Z1],[x,H-.5,Z1],[x+1,H-.05,Z1]],.07,5);
  if(!B.far){for(let j=0;j<7;j++)for(let i=0;i<12;i++){const x=-6.6+i*1.2+(i>5?.9:0)-.45;B.prop('Plastic chair',x,.04,-2.6+j*1.4,PI)}for(const e of[-1,1]){for(const y of[.04,1.05]){box(B,'plastic','#1d1f24',e*7.6-.4,e*7.6+.4,y,y+1,-5.2,-4.6,{r:.06});B.lathe('metal','#6e757d',e*7.6,y+.45,-4.58,[[.001,0],[.22,.001]],16)}B.prop('Banana plant',e*3,.04,10.6,e,{scale:.7});B.prop('Banana plant',e*6.4,.04,-4.6,e,{scale:.7});B.prop('Water drum',e*8.4,.04,9,0)}}
  for(const x of[-4,4])for(const z of[0,6])B.bulb(x,H+.2,z,.14,{light:z===0});
  return{info:'Function shamiana with a stage, backdrop and rows of chairs',plot:[18,22],view:{az:28,el:18,zoom:1.05}}});

thing('Swimming pool',C,{},(B,s,X)=>{const W=12.5,D=6,H=1.35;/* a raised pool: walls, tiled floor, water */
  const tile=(a,b,c,d,y0,y1,col)=>box(B,'floor',col,a,b,y0,y1,c,d,{r:0});tile(-W,W,-D,D,-.3,.12,'#5fc4dc');for(const[a,b,c,d]of[[-W-.4,W+.4,-D-.4,-D],[-W-.4,W+.4,D,D+.4],[-W-.4,-W,-D,D],[W,W+.4,-D,D]]){box(B,'plaster','#eef4f6',a,b,-.3,H,c,d,{r:.04});box(B,'stone','#d8ccb4',a-.05,b+.05,H,H+.1,c-.05,d+.05,{r:.02})}
  for(let z=-D+2;z<D;z+=2)box(B,'floor','#14506e',-W+1,W-1,.12,.125,z-.09,z+.09,{r:0,no:'-y'});box(B,'clear','#38b4d8',-W,W,H-.22,H-.2,-D,D,{r:0});
  for(let z=-D+2;z<D;z+=2)for(let x=-W+.3;x<W;x+=B.far?3:.6)B.lathe('plastic',Math.round(x/.6)%6<3?'#d8232e':'#f2f0ea',x,H-.22,z,[[.01,-.02],[.09,.03],[.01,.09]],6);
  /* deck, steps up, ladders, starting blocks */for(const[a,b,c,d]of[[-W-3,W+3,D+.4,D+3],[-W-3,W+3,-D-3,-D-.4],[-W-3,-W-.4,-D-.4,D+.4],[W+.4,W+3,-D-.4,D+.4]])box(B,'cement','#c9bda4',a,b,-.3,H-.15,c,d,{r:.03});P.steps(B,{x:-7,y:H-.15,z:D+3,n:7,w:3});P.steps(B,{x:7,y:H-.15,z:D+3,n:7,w:3});
  for(const x of[-W+1.2,W-1.2])for(const q of[-.3,.3])B.pipe('steel','#d9dde2',[[x+q,H-.6,D-.12],[x+q,H+.7,D-.12],[x+q,H+.85,D+.15],[x+q,H+.7,D+.45],[x+q,H-.15,D+.45]],.028,6);
  for(let z=-D+1;z<D;z+=2){box(B,'cement','#14508c',-W-.9,-W-.15,H+.1,H+.55,z-.35,z+.35,{r:.04});board(B,-W-.14,H+.3,z,.4,.28,String((z+D+1)/2),'','#f2f0ea','#14161a',PI/2)}
  /* changing rooms */const S={...s,c:{...PALETTE.cream,wall:'#e8f2f4',wall2:'#d6e6ea',trim:'#ffffff',accent:'#1f7a9a'},seed:43,width:12,depth:5,lit:.6};storeys(B,S,{x0:-6,x1:6,z0:-D-8,z1:-D-4,n:1,F:3,types:['bath'],group:2,band:'#1f7a9a',roofCol:'#1f7a9a',parapet:'plain',bay:3,front:(f,i)=>i===1||i===2?{...P.door(S,{type:'panel',w:1,lit:true}),y:0}:undefined});board(B,0,3.5,-D-3.9,5,.55,'దుస్తులు మార్చుకునే గదులు','CHANGING ROOMS','#14508c');
  if(!X.far){for(let x=-9;x<=9;x+=4.5){B.prop('Park bench',x,H-.15,-D-2.2,0);if(x%9===0)B.prop('Umbrella',x+1.2,H+.4,-D-2,0,{scale:1.6})}for(const x of[-W-2,W+2])for(const z of[-D-2,D+2]){B.prop('Pot - cement planter',x,H-.15,z,0);B.prop('Palm tree',x*1.12,0,z*1.2,x)}}
  return{info:'Lane pool with ladders, starting blocks, deck and changing rooms',plot:[34,28],view:{az:26,el:32,zoom:1}}});

thing('Toll plaza',C,{},(B,s,X)=>{const lanes=[-7.5,-2.5,2.5,7.5];box(B,'cement','#46474b',-12,12,-.3,.03,-20,20,{r:0});for(let z=-19;z<19;z+=3)for(const x of[-10.6,10.6])box(B,'cement','#f2f0ea',x-.08,x+.08,.03,.04,z,z+1.6,{r:0,no:'-y'});
  for(const x of[-5,0,5]){/* island with booth */box(B,'cement','#c9c4b8',x-.75,x+.75,0,.3,-5,5,{r:.08});for(let i=0;i<6;i++)box(B,'cement',i%2?'#14161a':'#f6c927',x-.75+i*.25,x-.5+i*.25,.02,.75,5,5.2,{r:0});
    box(B,'metal','#e8ecee',x-.65,x+.65,.3,1.3,-1.1,1.1,{r:.08});for(const a of[-.6,.6])for(const c of[-1.05,1.05])box(B,'metal','#14508c',x+a-.05,x+a+.05,1.3,2.7,c-.05,c+.05);for(const c of[-1.05,1.05])box(B,'clear','#a9d4ec',x-.6,x+.6,1.3,2.5,c-.008,c+.008,{r:0});for(const a of[-.63,.63])box(B,'clear','#a9d4ec',x+a-.008,x+a+.008,1.3,2.5,-1,1,{r:0});box(B,'metal','#14508c',x-.75,x+.75,2.7,2.95,-1.2,1.2,{r:.08});
    B.prop('Office chair',x,.3,0,PI/2,{scale:.85});B.prop('Desktop computer',x-.2,1.2,.5,-PI/2,{scale:.6});B.cyl('steel','#8d949c',x,.3,-4,.2,5.6,.2,10);B.cyl('steel','#8d949c',x,.3,4,.2,5.6,.2,10)}
  /* canopy */box(B,'metal','#e8ecee',-11.5,11.5,5.9,6.5,-5.5,5.5,{r:.12});box(B,'metal','#c8382c',-11.52,11.52,6.1,6.3,-5.54,5.54,{r:0,no:'+y -y'});
  for(const e of[-1,1]){board(B,0,6.95,e*5.45,13,.85,'టోల్ ప్లాజా','TOLL PLAZA  ·  STOP AND PAY','#14508c','#ffffff',e>0?0:PI);lanes.forEach((x,i)=>board(B,x,5.55,e*5.6,2.2,.5,i===0?'FASTag':i===3?'CASH':'FASTag / UPI','',i===3?'#7a4a10':'#14703a','#ffffff',e>0?0:PI))}
  lanes.forEach((x,i)=>{const up=i===1;const px=x+(x<0?-1.7:1.7),dir=x<0?1:-1;box(B,'metal','#e8b820',px-.2,px+.2,0,1.2,2.6,3,{r:.05});const a=up?1.3:0,L=3.2;for(let k=0;k<8;k++){const u=k*L/8,v=(k+1)*L/8;B.pipe('metal',k%2?'#f2f0ea':'#c8201c',[[px+dir*u*Math.cos(a),1.05+u*Math.sin(a),2.8],[px+dir*v*Math.cos(a),1.05+v*Math.sin(a),2.8]],.05,6)}B.bulb(x,5.3,5.6,.12,{col:up?'#30ff70':'#ff3020',light:false})});
  for(const z of[-3,3])for(const x of[-7.5,0,7.5])B.bulb(x,5.85,z,.16,{light:x===0&&z===3});
  if(!X.far){B.prop('Lorry',-7.5,.03,9,PI/2);B.prop('Sedan',-2.5,.03,4.6,PI/2);B.prop('City bus',2.5,.03,-9,-PI/2);B.prop('Compact SUV',7.5,.03,-5.5,-PI/2);for(const x of[-11.6,11.6])for(const z of[-12,12])B.prop('Street lamp - single arm LED',x,0,z,x<0?0:PI)}
  return{info:'Four lane toll plaza with booths, barriers and canopy',plot:[24,40],view:{az:30,el:20,zoom:1}}});

thing('Stone quarry with crusher',PT,{},(B,s,X)=>{box(B,'mud','#a8946e',-24,24,-.3,.04,-20,18,{r:0});
  /* stepped rock face: three benches, each a broken wall with a flat ledge on top */let q=11;const r=()=>(q=q*16807%2147483647)/2147483647;
  for(let lv=0;lv<3;lv++){const z=-11-lv*3,y0=lv*3.3,y1=y0+3.3,NX=B.far?16:64,NY=B.far?2:7,P=[],I=[];for(let j=0;j<=NY;j++)for(let i=0;i<=NX;i++){const x=-23+46*i/NX,t=j/NY,end=i===0||i===NX;P.push(x+(end||B.far?0:(r()-.5)*.5),y0+(y1-y0)*t+(j&&j<NY?(r()-.5)*.35:0),z-t*.7+Math.sin(x*.55+lv*2)*.6+(j<NY&&!B.far?(r()-.5)*1.3:0))}
    for(let j=0;j<NY;j++)for(let i=0;i<NX;i++){const a=j*(NX+1)+i,b=a+NX+1;I.push(a,a+1,b,a+1,b+1,b)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(I);const m=new T.Mesh(g.toNonIndexed(),rockMat(lv));m.geometry.computeVertexNormals();m.castShadow=m.receiveShadow=true;X.add(m);
    for(let i=0;i<NX;i++){const a=NY*(NX+1)+i,v=k=>[P[k*3],P[k*3+1],P[k*3+2]],back=z-(lv<2?3.9:5);B.quad('mud','#b09a74',v(a),v(a+1),[v(a+1)[0],y1,back],[v(a)[0],y1,back])}
    for(const x of[-23,23])quad2(B,'stone','#8a7f70',[x,0,z+.3],[x,y1,z-.6],[x,y1,z-(lv<2?3.9:5)],[x,0,z-(lv<2?3.9:5)])}
  quad2(B,'stone','#8a7f70',[-23,0,-22],[23,0,-22],[23,9.9,-22],[-23,9.9,-22]);
  /* crusher: hopper, jaw, two conveyors and stock piles */const st='#e8a018';for(const x of[2,6])for(const z of[-3,1])box(B,'steel','#5b6570',x-.15,x+.15,0,3,z-.15,z+.15);
  quad2(B,'metal',st,[1,5,-3.6],[7,5,-3.6],[6,3,-3],[2,3,-3]);quad2(B,'metal',st,[1,5,1.6],[7,5,1.6],[6,3,1],[2,3,1]);quad2(B,'metal',st,[1,5,-3.6],[1,5,1.6],[2,3,1],[2,3,-3]);quad2(B,'metal',st,[7,5,-3.6],[7,5,1.6],[6,3,1],[6,3,-3]);box(B,'metal','#c8782a',2.6,5.4,1.2,3,-2.4,.4,{r:.2});B.lathe('metal','#3a3f46',5.6,2.1,-1,[[.1,0],[.9,0],[.9,.3],[.1,.3]],18);
  const belt=(a,b)=>{const dx=b[0]-a[0],dz=b[2]-a[2],L=Math.hypot(dx,dz),px=-dz/L*.5,pz=dx/L*.5;quad2(B,'plastic','#23252a',[a[0]+px,a[1],a[2]+pz],[b[0]+px,b[1],b[2]+pz],[b[0]-px,b[1],b[2]-pz],[a[0]-px,a[1],a[2]-pz]);for(const e of[1,-1])B.pipe('steel',st,[[a[0]+px*e,a[1]+.1,a[2]+pz*e],[b[0]+px*e,b[1]+.1,b[2]+pz*e]],.07,5);for(const t of[.3,.6,.9]){const x=a[0]+dx*t,y=a[1]+(b[1]-a[1])*t,z=a[2]+dz*t;for(const e of[1,-1])B.pipe('steel','#5b6570',[[x+px*e,y,z+pz*e],[x+px*e*1.4,0,z+pz*e*1.4]],.06,5)}};
  belt([5,1.3,0],[13,5,5]);belt([3,1.3,0],[-3,4.4,7]);for(const[x,z,h,c]of[[13.6,5.4,4.4,'#a9a296'],[-3.6,7.8,3.8,'#8f887c']])B.lathe('stone',c,x,0,z,[[h*1.15,0],[h*.6,h*.55],[.05,h]],B.far?8:24);
  P.watchRoom(B,{x:19,z:13});for(const x of[18.1,19.9])B.pipe('metal','#5a5f66',[[x,2.4,12.95],[x,3.6,12.95]],.035,6);board(B,19,3.3,13,2.4,.6,'రాతి క్వారీ','STONE QUARRY','#f6c927','#14161a');
  if(!X.far){B.prop('Excavator digger',-9,.04,-5,.5);B.prop('Tipper',4,.04,9,PI);B.prop('Tipper',-15,.04,8,.3);B.prop('Road roller',17,.04,-4,PI/2);for(let i=0;i<30;i++)B.prop('Single rock',-20+r()*24,0,-9+r()*5,r()*6,{scale:.2+r()*.4});B.prop('Water drum',21,.04,11,0)}
  return{info:'Cut rock face, excavator, stone crusher with conveyors and piles',plot:[48,40],view:{az:26,el:24,zoom:1}}});
let RM;function rockMat(i){RM||=['#8a7f70','#998d7c','#a59986'].map(c=>new T.MeshStandardMaterial({color:c,roughness:.95,flatShading:true}));return RM[i]}

thing('Fish auction shed',PT,{},(B,s,X)=>{box(B,'cement','#a8a298',-13,13,-.3,.5,-7,7,{r:.05});for(let x=-12;x<13;x+=2)box(B,'cement','#8f897e',x-.02,x+.02,.5,.505,-7,7,{r:0,no:'-y'});P.steps(B,{x:-6,y:.5,z:7,n:3,w:3});P.steps(B,{x:6,y:.5,z:7,n:3,w:3});
  for(let x=-12;x<=12;x+=6)for(const z of[-6,0,6]){B.cyl('steel','#2f6f8f',x,.5,z,.11,z===0?4.6:3.4,.11,8)}for(const e of[-1,1]){const q=[[-13.2,3.8,e*7.4],[13.2,3.8,e*7.4],[13.2,5.3,0],[-13.2,5.3,0]];quad2(B,'sheet','#8fa6b8',...q)}for(let x=-12;x<=12;x+=6)for(const e of[-1,1])B.pipe('steel','#2f6f8f',[[x,3.9,e*6],[x,5.1,0]],.06,5);
  board(B,0,4.2,6.9,9,.8,'చేపల వేలం కేంద్రం','FISH AUCTION HALL  ·  FISHING HARBOUR','#14508c');
  /* wet crates with fish, baskets, scale, ice */let q=5;const r=()=>(q=q*16807%2147483647)/2147483647;const fish=(x,y,z,a,c)=>B.at(x,y,z,a,()=>{B.pipe('plastic',c,[[-.16,0,0],[-.08,.02,0],[.06,.02,0],[.14,0,0]],.035,5);B.quad('plastic',c,[-.16,0,0],[-.24,.06,0],[-.2,0,0],[-.24,-.04,0]);B.quad('plastic',c,[-.24,-.04,0],[-.2,0,0],[-.24,.06,0],[-.16,0,0])});
  if(!B.far){for(let i=0;i<5;i++)for(let j=0;j<3;j++){const x=-9+i*4.5,z=-3.8+j*3.2;box(B,'plastic',['#2463a8','#c8382c','#1f8a5a'][(i+j)%3],x-.7,x+.7,.5,.78,z-.5,z+.5,{r:.05});box(B,'plastic','#e8f4f8',x-.62,x+.62,.78,.79,z-.42,z+.42,{r:0});for(let k=0;k<22;k++)fish(x-.45+r()*.9,.83+(k%3)*.035,z-.32+r()*.64,r()*6.3,['#b8c4cc','#9aa8b4','#d89a8a','#8a9a8a'][(i+j+k%2)%4])}
    for(const x of[-11,11])for(let i=0;i<4;i++){B.prop('Vegetable basket',x+(i%2)*.7,.5,-5+i*.9,i,{scale:.9})}for(let i=0;i<6;i++)B.prop('Wooden crate',-4.4+(i%3)*.85,.5+(i>2?.325:0),-5.8-(i%2)*.06,(i%3)*.12-.1+(i>2?.08:0),{scale:.8});for(let i=0;i<5;i++)box(B,'plastic','#e8eef2',6+i*.9,6.75+i*.9,.5,1.1,-6.2,-5.4,{r:.06});
    box(B,'metal','#c9ced4',1.4,2.4,.5,.68,3.6,4.4,{r:.04});B.pipe('metal','#8d949c',[[2.4,.6,4],[2.4,1.6,4]],.03,6);box(B,'metal','#e8b820',2.25,2.55,1.55,1.85,3.9,4.1,{r:.04});B.prop('Gunny sack stack',-12,.5,5,0,{scale:.7});B.prop('Mini truck',17,.03,2,PI/2);B.prop('Cycle rickshaw',-16,.03,4,.2);for(const x of[-15,15])B.prop('Coconut tree',x,0,-7,x)}
  for(const x of[-6,6])B.bulb(x,3.9,0,.16,{light:true});
  return{info:'Open harbour shed with crates of fish, baskets, ice boxes and scale',plot:[36,18],view:{az:26,el:18,zoom:1}}});

/* ---- hull shared by the two boats: half width along x, deck height with sheer ---- */
function hull(B,L,W,D,col,o={}){const N=B.far?12:40,hw=t=>t<.12?W/2*(.75+.25*Math.sin(t/.12*PI/2)):t<.62?W/2:W/2*Math.max(.02,Math.cos((t-.62)/.38*PI/2)**.8),x=t=>-L/2+t*L,dk=t=>D+(o.sheer??.9)*Math.max(0,(t-.6)/.4)**2;
  const ring=t=>{const a=hw(t),h=dk(t),tip=t>.85?(t-.85)*L*.12:0;return[[x(t)+tip,h,a],[x(t)+tip*.5,.35,a*.93],[x(t),.05,a*.86],[x(t)-tip*.4,-.9,a*.45]]};
  for(let i=0;i<N;i++){const A=ring(i/N),Bb=ring((i+1)/N);for(const e of[1,-1]){const p=v=>[v[0],v[1],v[2]*e];[[0,1,col],[1,2,o.band??'#f2efe4'],[2,3,'#8a3428']].forEach(([u,v,c])=>{const q=[p(A[u]),p(A[v]),p(Bb[v]),p(Bb[u])];B.quad('metal',c,...(e>0?q:q.slice().reverse()))});
      B.pipe('metal',o.rail??'#e8e2d4',[[A[0][0],A[0][1],A[0][2]*e],[Bb[0][0],Bb[0][1],Bb[0][2]*e]],.09,5);const m=[[A[0][0],A[0][1]+.6,A[0][2]*e*.98],[Bb[0][0],Bb[0][1]+.6,Bb[0][2]*e*.98]];quad2(B,'metal',col,[A[0][0],A[0][1],A[0][2]*e*.99],[Bb[0][0],Bb[0][1],Bb[0][2]*e*.99],m[1],m[0])}
    B.quad('wood',o.deck??'#8a6a48',[A[0][0],A[0][1],A[0][2]],[Bb[0][0],Bb[0][1],Bb[0][2]],[Bb[0][0],Bb[0][1],-Bb[0][2]],[A[0][0],A[0][1],-A[0][2]])}
  {const A=ring(0),p=(v,e)=>[v[0],v[1],v[2]*e];[[0,1,col],[1,2,o.band??'#f2efe4'],[2,3,'#8a3428']].forEach(([u,v,c])=>quad2(B,'metal',c,p(A[u],-1),p(A[v],-1),p(A[v],1),p(A[u],1)));quad2(B,'metal',col,[-L/2,D,W*.375],[-L/2,D,-W*.375],[-L/2,D+.6,-W*.37],[-L/2,D+.6,W*.37])}
  return{x,hw,dk}}
function house_(B,a,b,w,y,h,col,roof){box(B,'metal',col,a,b,y,y+h,-w/2,w/2,{r:.12});box(B,'metal',roof,a-.25,b+.25,y+h,y+h+.14,-w/2-.25,w/2+.25,{r:.04});if(B.far)return;for(let z=-w/2+.2;z<w/2-.5;z+=.8)box(B,'pane','#6fa8d8',b+.005,b+.025,y+h*.45,y+h*.82,z,z+.62,{r:0});for(const e of[-1,1]){for(let x=a+.3;x<b-.8;x+=1)box(B,'pane','#6fa8d8',x,x+.7,y+h*.45,y+h*.82,e*w/2+(e>0?.005:-.025),e*w/2+(e>0?.025:-.005),{r:0});box(B,'wood','#6e3f1e',a+.4,a+1.2,y,y+Math.min(1.9,h*.9),e*w/2+(e>0?.03:-.05),e*w/2+(e>0?.05:-.03),{r:0})}}
const rail=(B,x0,x1,z,y)=>{B.pipe('metal','#d9dde2',[[x0,y+1,z],[x1,y+1,z]],.03,5);if(!B.far)for(let x=x0;x<=x1;x+=1)B.pipe('metal','#d9dde2',[[x,y,z],[x,y+1,z]],.02,4)};

thing('Fishing trawler',PT,{hull:set.pick('Hull',['blue','red','green'],'blue')},(B,s,X)=>{const L=16,W=5,D=1.5,c={blue:'#1f5aa8',red:'#b8342a',green:'#1f7a52'}[s.hull];const h=hull(B,L,W,D,c,{band:'#f6c927'});
  house_(B,-6.2,-2.6,3,D,2.3,'#f2efe4',c);house_(B,-5.6,-3.4,2.2,D+2.44,1,'#f2efe4',c);
  /* mast, derrick booms, stays, net winch and nets */B.cyl('metal','#e8e2d4',0,D,0,.12,6.5,.08,8);for(const e of[-1,1]){B.pipe('metal','#e8b820',[[0,D+1,0],[1.5,D+4.6,e*3.6]],.08,6);B.pipe('metal','#3a3f46',[[0,D+6.4,0],[1.5,D+4.6,e*3.6]],.015,3);B.pipe('cloth','#2a6a58',[[1.5,D+4.6,e*3.6],[1.3,D+1.2,e*2.7]],.14,5)}B.pipe('metal','#3a3f46',[[0,D+6.4,0],[h.x(.97),h.dk(.97)+.2,0]],.018,3);B.pipe('metal','#3a3f46',[[0,D+6.4,0],[-4.5,D+3.5,0]],.018,3);
  B.lathe('metal','#8d949c',0,D+6.45,0,[[.001,0],[.14,.05],[.14,.25],[.001,.3]],10);B.quad('cloth','#ff7a18',[0,D+6.3,0],[-1,D+6.05,0],[-1,D+6.05,.01],[0,D+5.8,0]);B.quad('cloth','#ff7a18',[0,D+5.8,0],[-1,D+6.05,.01],[-1,D+6.05,0],[0,D+6.3,0]);
  box(B,'metal','#3a3f46',1.6,2.6,D,D+.8,-1,1,{r:.2});B.pipe('cloth','#c9a24a',[[2.1,D+.6,-1.2],[2.1,D+.6,1.2]],.22,8);
  for(const e of[-1,1])for(let x=-5;x<4;x+=2.2){if(Math.abs(x+.6)<.1)continue;const t=new T.TorusGeometry(.32,.12,8,16),m=new T.Mesh(t,tyre());m.position.set(x,D-.35,e*(W/2+.1));if(!B.far)X.add(m)}
  for(const e of[-1,1])B.at(-.6,D*.6,e*(h.hw(.46)+.08),e>0?0:PI,()=>(box(B,'metal',c,-1.52,1.52,-.23,.23,-.3,.01,{r:.02}),B).sign([['IND-AP-V3  విశాఖ',1]],0,0,.02,3,.42,c,'#ffffff',{border:false}));
  if(!X.far){for(let i=0;i<4;i++)B.prop('Barrel',3.4+(i%2)*.8,D,-1.1+Math.floor(i/2)*2.2,i,{scale:.8});for(let i=0;i<5;i++)B.prop('Wooden crate',-1.6+(i%3)*.05,D+(i%2)*.5,-1.4+i*.6,i*.4,{scale:.7});B.prop('Gunny sack stack',5,D,0,0,{scale:.45})}
  B.bulb(-4.4,D+3.7,0,.12,{light:true});
  return{info:'16 m harbour trawler with wheelhouse, booms and nets. y = 0 is the water line',plot:[L+2,8],view:{az:34,el:14,zoom:1.05}}});
let TY;const tyre=()=>TY||=new T.MeshStandardMaterial({color:'#17181b',roughness:.95});

thing('Tug boat',PT,{},(B,s,X)=>{const L=26,W=8.6,D=2.4;const h=hull(B,L,W,D,'#1b1d22',{band:'#1b1d22',deck:'#4a5a52',rail:'#c8382c',sheer:1.4});
  house_(B,-4,5,5.4,D,2.6,'#f2efe4','#c8382c');house_(B,-1,4,4,D+2.74,2.4,'#f2efe4','#c8382c');rail(B,-4,5,2.95,D+2.74);rail(B,-4,5,-2.95,D+2.74);for(const e of[-1,1]){const zz=e*3.4;for(let i=0;i<8;i++)box(B,'cement','#8d949c',-6+i*.45,-5.5+i*.45,D+Math.max(0,i-1)*.34,D+(i+1)*.3425,e>0?2.75:-3.55,e>0?3.55:-2.75,{r:0})}
  for(const e of[-1,1]){B.cyl('metal','#c8382c',-3,D+2.74,e*1.3,.55,3.6,.5,14);B.cyl('metal','#1b1d22',-3,D+6.3,e*1.3,.56,.5,.56,14)}B.cyl('metal','#e8e2d4',1.5,D+5.28,0,.1,4.6,.07,8);B.pipe('metal','#e8e2d4',[[1.5,D+8.4,-1.4],[1.5,D+8.4,1.4]],.05,5);box(B,'metal','#d9dde2',1.1,1.9,D+9.1,D+9.3,-.9,.9,{r:.04});B.bulb(1.5,D+10,0,.16,{light:false});
  /* towing bitts, winch and hawser */box(B,'metal','#e8b820',-8.4,-7,D,D+1,-1.3,1.3,{r:.2});for(const z of[-1,1]){B.cyl('metal','#3a3f46',-10,D,z,.22,.9,.22,10);B.cyl('metal','#3a3f46',h.x(.9),h.dk(.9),z*.7,.18,.7,.18,10)}B.pipe('cloth','#c9a24a',[[-8.4,D+.8,0],[-10,D+.75,1],[-11.6,D+.4,.4],[-12.8,D+.7,0]],.12,8);
  /* tyre fenders all round, thick bow fender */if(!B.far)for(const e of[-1,1])for(let t=.04;t<.92;t+=.075){const m=new T.Mesh(new T.TorusGeometry(.48,.2,8,18),tyre());m.position.set(h.x(t),h.dk(t)-.55,e*(h.hw(t)+.18));m.rotation.y=t>.62?-e*(t-.62)*2.2:0;X.add(m)}
  B.pipe('plastic','#101114',[.82,.9,.96,1].map(t=>[h.x(t)+(t-.85)*L*.12,h.dk(t)-.1,h.hw(t)+.15]).concat([1,.96,.9,.82].map(t=>[h.x(t)+(t-.85)*L*.12,h.dk(t)-.1,-h.hw(t)-.15])),.45,8);
  for(const e of[-1,1])B.at(-.6,D+.31,e*(h.hw(.48)+.06),e>0?0:PI,()=>B.sign([['విశాఖ పోర్ట్  ·  V.P.A. TUG',1]],0,0,.02,5,.46,'#1b1d22','#ffffff',{border:false}));
  for(const x of[-6,6]){B.cyl('metal','#e8e2d4',x,D,0,.05,2.3,.04,8);B.bulb(x,D+2.4,0,.14,{light:x>0})}
  return{info:'26 m harbour tug with two funnels, fenders and towing gear. y = 0 is the water line',plot:[L+4,12],view:{az:34,el:14,zoom:1.05}}});
