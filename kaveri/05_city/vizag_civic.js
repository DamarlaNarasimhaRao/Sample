/* CIVIC BUILDINGS of Vizag. Walls, windows, rooms and stairs come from your storeys(); furniture, vehicles, dome, minaret,
   church and boom barrier are your own library assets. Front is +z, y = 0 is the ground. */
import {T,PALETTE,set,HOUSES} from '../00_core/housekit.js';
import * as P from '../04_houses/house_parts.js';
import {thing,PI} from '../00_core/kitx.js';
import {plot,box,rectP} from './cityfill.js';
import {storeys,flag,gopuram} from './public.js';

const SS=(s,c,seed,w,d)=>({...s,c:{...PALETTE.cream,wall:c[0],wall2:c[1],trim:c[2],accent:c[3]},seed,width:w,depth:d,lit:.6});
export const board=(B,x,y,z,w,h,te,en,bg='#17479e',fg='#ffffff',ry=0)=>B.at(x,y,z,ry,()=>{B.box('metal','#2a2c34',0,0,-.05,w+.12,h+.12,.1,{r:.02});B.sign(en?[[te,1.1],[en,1]]:[[te,1]],0,0,.006,w,h,bg,fg,{glow:true,dirt:false})});
const fit=(B,r,wall,floor='#cdbfa6',dado)=>{const R=B.fitRoom({...r,wall,floor,dado,dadoH:1});return{R,o:{lit:R.lit,inside:true}}};
/* a block with a door in the middle of the ground floor */
function block(B,S,o){const n=o.n,F=o.F??3.4,x0=o.x0,x1=o.x1,z0=o.z0,z1=o.z1,dw=o.dw??1.8;
  const top=storeys(B,S,{x0,x1,z0,z1,n,F,types:o.types??['office'],group:o.group??1,band:S.c.accent,roofCol:o.roofCol??'#8f8878',parapet:o.parapet??'plain',bay:o.bay??3.3,win:o.win??{type:'casement',grill:'bars',shade:'box',w:1.5,h:1.5},
    front:(f,i,k)=>f===0&&i===Math.floor(k/2)?{...P.door(S,{type:o.door??'double',w:dw,h:2.6,lit:true}),y:0}:o.front?.(f,i,k),custom:o.custom});
  P.steps(B,{x:x0+(Math.floor(Math.round((x1-x0)/(o.bay??3.3))/2)+.5)*(x1-x0)/Math.round((x1-x0)/(o.bay??3.3)),y:.45,z:z1,n:3,w:dw+1.4});return top}
/* a counter with glass and a clerk's chair behind */
function counter(B,x,y,z,w,o,col='#8a5a34'){box(B,'wood',col,x-w/2,x+w/2,y,y+1.05,z-.3,z+.3,{r:.03});box(B,'stone','#d8d0c0',x-w/2-.05,x+w/2+.05,y+1.05,y+1.11,z-.38,z+.38,{r:.01});
  for(let i=0;i<=Math.round(w/1.2);i++)box(B,'metal','#8d949c',x-w/2+i*w/Math.round(w/1.2)-.02,x-w/2+i*w/Math.round(w/1.2)+.02,y+1.11,y+1.85,z-.02,z+.02);box(B,'clear','#bfe0ee',x-w/2,x+w/2,y+1.35,y+1.8,z-.006,z+.006,{r:0});
  for(let a=x-w/2+.6;a<x+w/2-.3;a+=1.2){B.prop('Desktop computer',a,y+1.11,z-.12,PI,o);B.prop('Office chair',a,y,z-.85,0,o)}}
const desks=(B,r,o,n=4)=>{for(let i=0;i<n;i++){const x=r.x0+1.2+i*(r.x1-r.x0-2.4)/Math.max(1,n-1),z=r.z0+1.5;B.prop('Dining table',x,r.y,z,0,{...o,scale:.75});B.prop('File folders',x-.3,r.y+.58,z,i,o);B.prop('Office chair',x,r.y,z-.7,0,o);B.prop('Plastic chair',x,r.y,z+.85,PI,o)}};
const fan=(B,r,o)=>B.prop('Ceiling fan',(r.x0+r.x1)/2,r.y+r.h-.47,(r.z0+r.z1)/2,0,o);
const C='City places',PB='Public buildings';

/* ---- hotel and restaurant ---- */
thing('Hotel and restaurant',C,{},(B,s,X)=>{const S=SS(s,['#f2e2bd','#e8d4a6','#fff6dd','#b8402c'],21,24,20);plot(B,S,{wall:false,pave:'#c9b48f'});
  block(B,S,{x0:-10,x1:10,z0:-9,z1:2,n:3,group:2,types:['bedroom'],dw:2.4,door:'glass',front:(f,i)=>f===0?{...P.win(S,{type:'sliding',w:2.6,h:2.1,grill:'none',shade:'none'}),y:.6}:undefined,
    custom:r=>{const{o}=fit(B,r,r.f?'#f4ead2':'#f6dfa8',r.f?'#cbb89a':'#b4553c',r.f?undefined:'#8a4a2a');fan(B,r,o);const w=r.x1-r.x0;
      if(r.f===0){for(let x=r.x0+1.4;x<r.x1-1;x+=2.6)for(const z of[r.z0+1.8,r.z1-2.4]){B.prop('Dining table',x,r.y,z,0,{...o,scale:.7});for(const[dx,a]of[[-.85,PI/2],[.85,-PI/2]])B.prop('Plastic chair',x+dx,r.y,z,a,o);B.prop('Steel plate with meal',x,r.y+.54,z,x,o);B.prop('Water bottle',x+.25,r.y+.54,z+.15,0,o)}B.prop('Fridge',r.x0+.6,r.y,r.z0+.5,0,o)}
      else{B.prop('Wooden cot',r.x0+1.4,r.y,r.z0+1.4,0,o);B.prop('TV on stand',r.x1-1.2,r.y,r.z0+.45,0,o);B.prop('Plastic chair',r.x1-1,r.y,r.z1-1,PI,o)}}});
  board(B,0,3.85,2.12,14,.85,'విశాఖ రుచులు  భోజన హోటల్','VIZAG RUCHULU  HOTEL & RESTAURANT','#8a1f24','#ffe8a0');for(const y of[6.95,8.25])B.pipe('steel','#2a2c34',[[9.9,y,1.72],[11.75,y,1.72]],.035,6);for(const f of[0,PI])B.at(11,7.6,1.72,f,()=>board(B,0,0,.06,1.5,1.1,'లాడ్జ్','LODGE','#14406e'));
  /* striped awning */for(let x=-10;x<10;x+=.8){const c=Math.round((x+10)/.8)%2?'#c8342c':'#f6efe0';B.quad('cloth',c,[x,3.3,2.02],[x+.8,3.3,2.02],[x+.8,2.75,3.6],[x,2.75,3.6]);B.quad('cloth',c,[x,2.75,3.6],[x+.8,2.75,3.6],[x+.8,3.3,2.02],[x,3.3,2.02])}
  for(const x of[-9.8,-3.3,3.3,9.8])B.cyl('metal','#8a9098',x,0,3.55,.04,2.78,.04,8);
  if(!B.far){for(const x of[-7,-4.5,6.5]){B.prop('Dining table',x,.04,5.6,0,{scale:.65});for(const[dx,a]of[[-.8,PI/2],[.8,-PI/2]])B.prop('Plastic chair',x+dx,.04,5.6,a);B.prop('Tea glass with tea',x,.54,5.6,x)}B.prop('Tea cart',-10.6,.04,6,PI);for(let i=0;i<4;i++)B.prop(i%2?'Commuter bike':'Scooty',3+i*.9,.04,8.3,PI/2,{variant:i});B.prop('Water drum',10.8,.04,3,0);for(const x of[-2,2])B.prop('Pot - cement planter',x,.04,2.9,0);P.tank(B,{x:6,y:10.85,z:-5})}
  return{info:'Restaurant on the ground floor, two lodge floors above',plot:[24,20],view:{az:22,el:12,zoom:1.05}}});

/* ---- bank with ATM ---- */
thing('Bank with ATM',C,{},(B,s,X)=>{const S=SS(s,['#e9e7e0','#d6d8da','#ffffff','#14508c'],23,26,20);plot(B,S,{wall:false,pave:'#bfb8ac'});
  block(B,S,{x0:-11,x1:6,z0:-9,z1:2,n:2,group:5,types:['office'],dw:2,door:'glass',win:{type:'sliding',w:1.9,h:1.7,grill:'bars',shade:'box'},
    custom:r=>{const{o}=fit(B,r,'#eef1f4','#c9c2b4','#14508c');fan(B,r,o);if(r.f===0){counter(B,(r.x0+r.x1)/2,r.y,r.z0+2.2,r.x1-r.x0-3,o);B.prop('Steel almirah',r.x0+.6,r.y,r.z0+.5,0,o);B.prop('Steel almirah',r.x0+1.6,r.y,r.z0+.5,0,o);for(let i=0;i<4;i++)B.prop('Plastic chair',r.x0+1+i*.7,r.y,r.z1-.8,PI,o)}else desks(B,r,o,4)}});
  board(B,-2.5,3.85,2.14,11,.9,'విశాఖ గ్రామీణ బ్యాంక్','VIZAG GRAMEENA BANK','#0d3f73');
  /* ATM cabin with its own glass door */const x0=6,x1=10,z1=1.4;box(B,'cement','#cfc8bb',x0,x1,-.3,.3,-2.6,z1+.5,{no:'-y'});box(B,'plaster','#e9e7e0',x1-.2,x1,.3,3.3,-2.4,z1);box(B,'plaster','#e9e7e0',x0,x1,.3,3.3,-2.6,-2.4);box(B,'cement','#14508c',x0,x1+.2,3.3,3.55,-2.8,z1+.3,{r:.04});
  box(B,'floor','#d9d4c8',x0,x1-.2,.3,.34,-2.4,z1);for(const x of[x0+.05,x0+1.3,x0+2.6,x1-.25])box(B,'metal','#4a5560',x-.04,x+.04,.3,3.3,z1-.04,z1+.04);box(B,'clear','#a9d4ec',x0,x0+1.3,.34,3,z1-.01,z1,{r:0});box(B,'clear','#a9d4ec',x0+2.6,x1-.2,.34,3,z1-.01,z1,{r:0});
  B.at(x0+1.95,.34,z1,-1.9,()=>{box(B,'clear','#a9d4ec',0,1.2,0,2.4,-.01,0,{r:0});box(B,'metal','#4a5560',0,1.2,0,.08,-.03,.02);box(B,'metal','#c9ced4',1.0,1.06,.9,1.2,.02,.07)});
  B.at(x0+2,.34,-2.0,0,()=>{box(B,'metal','#d9dde2',-.4,.4,0,1.75,-.35,.25,{r:.05});box(B,'metal','#14508c',-.42,.42,1.75,2.05,-.37,.3,{r:.04});box(B,'bulb','#9fd8ff',-.26,.26,1.15,1.55,.251,.262,{r:0});box(B,'metal','#8d949c',-.25,.25,.95,1.05,.25,.42,{r:.01});for(let i=0;i<12;i++)box(B,'plastic','#3a3f46',-.1+(i%3)*.08,-.04+(i%3)*.08,1.05,1.065,.27+Math.floor(i/3)*.035,.295+Math.floor(i/3)*.035);box(B,'metal','#2a2d33',.1,.26,.9,.93,.25,.265)});
  board(B,8,2.95,z1+.1,3.4,.5,'ఏటీఎం   ATM','','#c8342c');P.steps(B,{x:x0+2,y:.3,z:z1+.5,n:2,w:2});B.bulb(8,3.2,-.6,.1,{light:true});
  if(!B.far){flag(B,-10,5,6.5);for(let i=0;i<5;i++)B.prop(i%2?'Commuter bike':'Scooty',-6+i*.9,.04,6.6,PI/2,{variant:i});B.prop('Sedan',6,.04,6.5,0);B.prop('Plastic chair',11.2,.04,1,-.4);B.prop('Fire extinguisher',5.6,.45,2.3,0);P.tank(B,{x:2,y:7.6,z:-5})}
  return{info:'Bank with counters, office above and an ATM cabin',plot:[26,20],view:{az:-20,el:12,zoom:1.05}}});

/* ---- post office ---- */
thing('Post office',PB,{},(B,s,X)=>{const S=SS(s,['#efe2c4','#e2d0ac','#fff8e6','#a8261e'],25,22,18);plot(B,S,{pave:'#c4ab84',joints:false,gate:{x:0,w:4},type:'capped',h:1.2});
  block(B,S,{x0:-8,x1:8,z0:-7,z1:0,n:1,F:4,types:['office'],group:5,dw:2.2,custom:r=>{const{o}=fit(B,r,'#f7ecd0','#b9a58a','#a8261e');fan(B,r,o);counter(B,(r.x0+r.x1)/2,r.y,r.z0+2.6,r.x1-r.x0-3.4,o);for(let i=0;i<6;i++)B.prop('Gunny sack stack',r.x0+.8+(i%3)*.01,r.y,r.z0+.7+i*.02,i,{...o,scale:.7});
    for(let i=0;i<5;i++)for(let j=0;j<3;j++){box(B,'wood','#7a4a28',r.x1-3+i*.5,r.x1-2.55+i*.5,r.y+1+j*.35,r.y+1.3+j*.35,r.z0+.02,r.z0+.3);box(B,'cloth','#e8e0c8',r.x1-2.95+i*.5,r.x1-2.6+i*.5,r.y+1.02+j*.35,r.y+1.12+j*.35,r.z0+.28,r.z0+.31)}}});
  board(B,0,3.7,.14,9,.85,'తపాలా కార్యాలయం  ·  డాక్','POST OFFICE   डाक घर','#a8261e','#ffe9a8');box(B,'plaster','#a8261e',-8.02,8.02,.45,1.3,0,.03,{r:0,no:'-z'});
  for(const x of[-3,3])B.prop('Red post box',x,.04,2.2,0);
  if(!B.far){flag(B,-8,5,6.5);for(let i=0;i<3;i++)B.prop('Bicycle',4+i*.8,.04,4.5,PI/2,{variant:i});B.prop('Park bench',-6,.04,.8,0);B.prop('Neem tree',8.6,0,4.5,1,{scale:.6});P.tank(B,{x:5,y:4.55,z:-4})}
  return{info:'Post office with counter, sorting shelves and post boxes',plot:[22,18],view:{az:24,el:14,zoom:1.1}}});

/* ---- fire station: open engine bays, crew block and hose tower ---- */
thing('Fire station',PB,{},(B,s,X)=>{const S=SS(s,['#e8e4da','#d8d2c4','#ffffff','#b8201c'],27,38,30);plot(B,S,{wall:false,pave:'#8f8c86'});
  /* three bays */const x0=-17,x1=1,z0=-13,z1=-1,H=5.4;box(B,'cement','#a29c90',x0,x1,-.3,.1,z0,z1,{no:'-y'});box(B,'plaster','#e8e4da',x0,x1,.1,H,z0,z0+.25);for(const x of[x0,x1-.25])box(B,'plaster','#e8e4da',x,x+.25,.1,H,z0,z1);
  for(let i=0;i<=3;i++){const x=x0+i*(x1-x0-.5)/3;box(B,'cement','#b8201c',x,x+.5,.1,4.3,z1-.5,z1,{r:.03})}box(B,'plaster','#b8201c',x0,x1,4.3,H,z1-.5,z1);box(B,'cement','#8f8878',x0-.3,x1+.3,H,H+.3,z0-.3,z1+.4,{r:.05});P.parapet(B,{pts:rectP(x0,x1,z0,z1),y:H+.3,h:.7,type:'plain',col:'#e8e4da'});
  for(let i=0;i<3;i++){const m=x0+(i+.5)*(x1-x0)/3;/* rolled shutter above the opening */B.cyl('metal','#9aa0a8',m,4.05,z1-.4,.02,.02,.02,4);box(B,'metal','#9aa0a8',m-2.5,m+2.5,3.85,4.3,z1-.55,z1-.15,{r:.15});B.prop('Fire engine',m,.1,(z0+z1)/2+.4,-PI/2,{far:true,scale:.95});board(B,m,4.8,z1+.02,1.2,.55,String(i+1),'','#ffffff','#b8201c');
    if(!B.far){for(let k=0;k<4;k++){B.at(m-2.4+k*.55,1.5,z0+.3,0,()=>{B.lathe('cloth','#c9a24a',0,0,0,[[.02,-.02],[.2,0],[.22,.06],[.05,.08]],12)})}B.prop('Fire extinguisher',m+2.4,.1,z0+.5,0);B.bulb(m,H-.15,-7,.12,{light:i===1})}}
  board(B,-8,5.0,z1+.05,7,.6,'అగ్నిమాపక కేంద్రం   FIRE STATION','','#ffffff','#b8201c');
  block(B,S,{x0:2,x1:15,z0:-11,z1:-1,n:2,types:['office','hostel'],group:2,custom:r=>{const{o}=fit(B,r,'#f1ece0','#b9a58a','#b8201c');fan(B,r,o);if(r.f===0)desks(B,r,o,2);else for(let x=r.x0+1;x<r.x1-.8;x+=2){B.prop('Wooden cot',x,r.y,r.z0+1.3,PI/2,{...o,scale:.9});B.prop('Shoes pair',x,r.y,r.z0+2.6,x,o)}}});
  /* hose drying tower */const tx=17,tz=-9;for(const dx of[-1,1])for(const dz of[-1,1])box(B,'steel','#b8201c',tx+dx-.08,tx+dx+.08,0,13,tz+dz-.08,tz+dz+.08);for(let y=3.2;y<13;y+=3.2){box(B,'steel','#8d949c',tx-1.2,tx+1.2,y,y+.08,tz-1.2,tz+1.2);for(const e of[-1.15,1.15]){B.pipe('steel','#e8b820',[[tx-1.15,y+1,tz+e],[tx+1.15,y+1,tz+e]],.03,5);B.pipe('steel','#e8b820',[[tx+e,y+1,tz-1.15],[tx+e,y+1,tz+1.15]],.03,5)}}
  for(const e of[-.25,.25])B.pipe('steel','#d9dde2',[[tx+e,0,tz+1.3],[tx+e,13,tz+1.3]],.03,5);for(let y=.3;y<13;y+=.35)B.pipe('steel','#d9dde2',[[tx-.25,y,tz+1.3],[tx+.25,y,tz+1.3]],.018,4);box(B,'sheet','#b8201c',tx-1.5,tx+1.5,13,13.25,tz-1.5,tz+1.5);B.pipe('cloth','#c9a24a',[[tx-.6,12.8,tz],[tx-.55,3,tz+.1]],.07,6);B.pipe('cloth','#c9a24a',[[tx+.5,12.8,tz-.3],[tx+.6,5,tz-.2]],.07,6);B.cyl('metal','#8d949c',tx,13.1,tz,.05,.3,.05,8);for(const a of[-1,1])for(const b of[-1,1])B.pipe('steel','#8d949c',[[tx+a*1.1,13.1,tz+b*1.1],[tx+a*1.1,13.82,tz+b*1.1]],.03,6);B.bulb(tx,13.5,tz,.18,{light:false});
  if(!B.far){flag(B,6,6,7);B.prop('Ambulance',9,.04,5,0);B.prop('Water drum',.5,.04,.2,0);B.prop('Park bench',8,.04,.2,0);B.prop('Water tank',12,7.6,-8,0);for(const x of[-18,18])B.prop('Street lamp - single arm LED',x,.04,12,-PI/2)}
  return{info:'Three engine bays with fire engines, crew rooms upstairs, hose tower',plot:[38,30],view:{az:24,el:14,zoom:1}}});

/* ---- district court ---- */
thing('District court',PB,{},(B,s,X)=>{const S=SS(s,['#f0dcae','#e6cd98','#fbf3de','#9a3a28'],29,40,32);plot(B,S,{gate:{x:0,w:6,kind:'wrought'},type:'pillared',h:1.5,pave:'#cbbb9c'});
  const n=2,F=4.2,z1=0,z0=-12;const top=block(B,S,{x0:-16,x1:16,z0,z1,n,F,types:['office'],group:3,bay:3.5,dw:2.4,parapet:'baluster',win:{type:'arched',arch:'round',w:1.4,h:2.4,grill:'bars',shade:'none'},
    custom:r=>{const{o}=fit(B,r,'#f6ecd4','#b98a5c','#7a4a2a');fan(B,r,o);const m=(r.x0+r.x1)/2;if(r.f===0&&r.x1-r.x0>6){/* courtroom: bench, witness box, seats */box(B,'wood','#6e3f1e',m-2.6,m+2.6,r.y,r.y+.5,r.z0+.1,r.z0+1.6);box(B,'wood','#8a5228',m-2,m+2,r.y+.5,r.y+1.55,r.z0+1.1,r.z0+1.35,{r:.03});B.prop('Wooden chair',m,r.y+.5,r.z0+.6,0,o);B.prop('File folders',m-1,r.y+1.55,r.z0+1.22,0,o);
        for(const e of[-1,1]){for(const a of[0,.5,1])box(B,'wood','#7a4522',m+e*(3.1+a*.5)-.04,m+e*(3.1+a*.5)+.04,r.y,r.y+1,r.z0+2.4,r.z0+2.48);box(B,'wood','#7a4522',m+e*3.6-.6,m+e*3.6+.6,r.y+1,r.y+1.08,r.z0+2.38,r.z0+2.5)}for(let j=0;j<3;j++)for(let k=-2;k<=2;k++)if(k)B.prop('Wooden chair',m+k*.8,r.y,r.z0+4+j*1.3,PI,o)}else desks(B,r,o,3)}});
  /* portico: six columns, pediment and steps */const pz=3.6,ph=.45+2*F;box(B,'stone','#e6dac2',-7,7,-.35,.45,z1,pz+.4,{r:.04,no:'-y -z'});P.steps(B,{x:0,y:.45,z:pz+.4,n:3,w:12});for(let i=0;i<6;i++)P.pillar(B,{x:-6.4+i*2.56,z:pz-.3,y0:.45,y1:ph-.7,size:.62,type:'fluted',col:'#fbf3de'});
  box(B,'cement','#fbf3de',-7.2,7.2,ph-.7,ph+.2,z1,pz+.2,{r:.05,no:'-z'});const g=[[-7.2,ph+.2],[7.2,ph+.2],[0,ph+2.7]];for(const[z,flip]of[[pz+.1,false],[z1+.05,true]])B.raw('plaster','#f0dcae',g.map(p=>[p[0],p[1],z]),[0,0,flip?-1:1],flip?[0,2,1]:[0,1,2]);
  for(const e of[-1,1]){const q=[[e*7.4,ph+.15,z1],[0,ph+2.85,z1],[0,ph+2.85,pz+.45],[e*7.4,ph+.15,pz+.45]];B.quad('tile','#9a3a28',...(e<0?q:q.slice().reverse()));B.quad('tile','#9a3a28',...(e<0?q.slice().reverse():q))}
  board(B,0,ph-.25,pz+.27,11,.75,'జిల్లా న్యాయస్థానం  ·  విశాఖపట్నం','DISTRICT COURT  VISAKHAPATNAM','#5a1f16','#ffe6a8');B.lathe('metal','#e8c23a',0,ph+1.1,pz+.2,[[.01,-.02],[.5,0],[.56,.04],[.01,.1]],20);
  if(!B.far){flag(B,-10,8,8);for(const x of[-13,-9,9,13])B.prop('Park bench',x,.04,1.2,0);for(const e of[-1,1]){B.prop('Gulmohar tree',e*16.5,0,9,e,{scale:.7});B.prop('Ashoka tree',e*8,0,4.5,1)}for(let i=0;i<4;i++)B.prop(['Sedan','Hatchback car'][i%2],7+i*2.6,.04,11,PI/2,{variant:i});B.prop('Passenger auto',-13,.04,12,0);for(let i=0;i<5;i++)B.prop(i%2?'Commuter bike':'Scooty',-9+i*.9,.04,11,PI/2,{variant:i})}
  return{info:'Court house with columns, court rooms and offices',plot:[40,32],view:{az:22,el:13,zoom:1.05}}});

/* ---- government office ---- */
thing('Government office',PB,{},(B,s,X)=>{const S=SS(s,['#dfe8d4','#cfdcc2','#f4f8ee','#2f6b4a'],31,34,26);plot(B,S,{gate:{x:0,w:5},type:'capped',h:1.4,pave:'#c2b49a'});
  const n=3,F=3.4,z1=-1,z0=-10;const top=block(B,S,{x0:-13,x1:13,z0,z1,n,F,types:['office'],group:3,dw:2.2,custom:r=>{const{o}=fit(B,r,'#eef3e6','#bdb09a','#2f6b4a');fan(B,r,o);desks(B,r,o,3);B.prop('Steel almirah',r.x1-.6,r.y,r.z0+.45,0,o);B.prop('Steel almirah',r.x1-1.6,r.y,r.z0+.45,0,o);B.prop('Wall clock',(r.x0+r.x1)/2,r.y+2.3,r.z0+.04,0,o)}});
  /* entrance porch */box(B,'cement','#f4f8ee',-4,4,3.35,3.75,z1,z1+3,{r:.05,no:'-z'});for(const x of[-3.6,3.6])P.pillar(B,{x,z:z1+2.6,y0:-.3,y1:3.35,size:.45,type:'square',col:'#f4f8ee'});board(B,0,4.35,z1+2.9,8,1.05,'మండల రెవెన్యూ కార్యాలయం','MANDAL REVENUE OFFICE','#1f5a3c','#fff6dc');
  if(!B.far){flag(B,-7,6,7.5);B.prop('Big SUV',7,.04,6,0);B.prop('Jeep',7,.04,9.5,0);for(let i=0;i<6;i++)B.prop(i%2?'Commuter bike':'Scooty',-12+i*.9,.04,8,PI/2,{variant:i});for(const x of[-10,-6,9])B.prop('Park bench',x,.04,.2,0);B.prop('Neem tree',-14,0,3,2,{scale:.7});B.prop('Peepal tree',14,0,8,3,{scale:.55});P.tank(B,{x:8,y:top,z:-7});P.tank(B,{x:5.5,y:top,z:-7})}
  return{info:'Three floors of offices with desks and files',plot:[34,26],view:{az:24,el:13,zoom:1.05}}});

/* ---- degree college ---- */
thing('Degree college',PB,{},(B,s,X)=>{const S=SS(s,['#f3d9c4','#e8c8b0','#fff4ea','#8a3448'],33,50,36);plot(B,S,{gate:{x:0,w:6,kind:'wrought'},type:'pillared',h:1.5,pave:'#c8a983',joints:false});
  const n=3,F=3.4,cd=2.4;const rooms=r=>{const{o}=fit(B,r,'#f7eadc','#cbbba4','#8a3448');fan(B,r,o);if(r.f>1)return;B.prop('Blackboard with chalk',r.x0+.55,r.y,(r.z0+r.z1)/2,PI/2,o);for(let a=0;a<Math.floor((r.x1-r.x0-2)/1.3);a++)for(let b=0;b<3;b++)B.prop('School desk bench',r.x0+2.1+a*1.3,r.y,r.z0+1.4+b*1.9,-PI/2,o)};
  const wing=(x0,x1,z0,z1)=>{const top=storeys(B,S,{x0,x1,z0,z1,n,F,types:['study'],group:2,band:'#8a3448',roofCol:'#8f8878',parapet:'plain',bay:3.4,win:{type:'louvre',grill:'bars',shade:'none',w:1.4,h:1.6},front:(f,i)=>i%2===0?{...P.door(S,{type:'panel',w:1.1,lit:f===0}),y:0}:undefined,custom:rooms});
    for(let f=0;f<n;f++){const y=.45+f*F;box(B,'cement','#d9cfbf',x0,x1,f?y-.16:-.35,y,z1,z1+cd,{r:.03,no:'-z'});box(B,'cement','#fff4ea',x0,x1,y+F-.45,y+F-.16,z1+cd-.26,z1+cd-.02);if(f)P.railing(B,{pts:[[x0+.1,z1+.1],[x0+.1,z1+cd-.12],[x1-.1,z1+cd-.12],[x1-.1,z1+.1]],y,type:'grille'});const k=Math.round((x1-x0)/3.4);for(let i=0;i<=k;i++)P.pillar(B,{x:x0+.17+(x1-x0-.34)*i/k,z:z1+cd-.17,y0:f?y:-.35,y1:y+F-.45,size:.32,type:'square',col:'#8a3448'})}return top};
  const t=wing(-21,-4,-12,-4);wing(4,21,-12,-4);
  block(B,S,{x0:-4,x1:4,z0:-12,z1:0,n:3,F,types:['office'],dw:2.6,bay:2.7,win:{type:'arched',w:1.2,h:2,grill:'bars',shade:'none'},custom:rooms});
  board(B,0,.45+2*F+.0,.14,7.4,1.1,'ప్రభుత్వ డిగ్రీ కళాశాల','GOVERNMENT DEGREE COLLEGE','#5a1f2c','#ffe2a0');for(const e of[-1,1])P.steps(B,{x:e*12.5,y:.45,z:-4+cd,n:3,w:3});
  if(!B.far){flag(B,0,8,9);for(const e of[-1,1]){for(const x of[9,17])B.prop('Gulmohar tree',e*x,0,9,x*e,{scale:.6});B.prop('Park bench',e*6,.04,6,0);for(let i=0;i<4;i++)B.prop('Bicycle',e*(5+i*.7),.04,12.5,PI/2,{variant:i})}B.prop('School bus',-16,.04,14,0);P.tank(B,{x:12,y:t,z:-9});P.tank(B,{x:-12,y:t,z:-9})}
  return{info:'Two wings with open corridors and a middle entrance block',plot:[50,36],view:{az:22,el:14,zoom:1.05}}});

/* ---- small roadside temple (your gopuram on top) ---- */
thing('Roadside temple',PB,{},(B,s,X)=>{const S=SS(s,['#f6c84a','#e8b030','#fff6dd','#b8301c'],35,7,8);box(B,'stone','#b8ac94',-3,3,-.3,.5,-3.2,2.4,{r:.05,no:'-y'});P.steps(B,{x:0,y:.5,z:2.4,n:3,w:2.4});
  const wx=1.35,za=-2.7,zb=-.3;box(B,'plaster','#f6c84a',-wx,-wx+.22,.5,3,za,zb);box(B,'plaster','#f6c84a',wx-.22,wx,.5,3,za,zb);box(B,'plaster','#f6c84a',-wx,wx,.5,3,za,za+.22);
  for(const e of[-1,1]){box(B,'plaster','#f6c84a',e*wx-.22*(e>0?1:0),e*wx+.22*(e<0?1:0),.5,3,zb-.22,zb);box(B,'stone','#e8dcc0',e*.72-.14,e*.72+.14,.5,2.5,zb-.14,zb+.14,{r:.03})}box(B,'stone','#e8dcc0',-.9,.9,2.5,2.75,zb-.16,zb+.18,{r:.03});box(B,'plaster','#f6c84a',-wx,wx,2.75,3,zb-.22,zb);box(B,'cement','#b8301c',-wx-.2,wx+.2,3,3.25,za-.2,zb+.2,{r:.05});
  for(let y=.7;y<3;y+=.5)for(const x of[-wx-.005,wx+.005])box(B,'plaster','#b8301c',x-.004,x+.004,y,y+.25,za,zb,{r:0});
  gopuram(B,0,(za+zb)/2,0,{w:2.6,d:2.2,tiers:3,base:1.2,set:1,stone:'#e8d8b0'});
  /* lamp stone inside and offerings */box(B,'stone','#57504a',-.45,.45,.5,.85,za+.4,za+1.2,{r:.06});B.lathe('stone','#2a2624',0,.85,za+.8,[[.22,0],[.2,.35],[.14,.48],[.02,.54]],16);for(const e of[-.6,.6]){B.lathe('metal','#d8a43a',e,.5,zb-.5,[[.14,0],[.03,.08],[.03,.55],[.1,.62],[.01,.66]],12);B.bulb(e,1.22,zb-.5,.04,{col:'#ffb030',light:e>0})}
  /* porch with bell */for(const x of[-1.6,1.6])P.pillar(B,{x,z:1.6,y0:.5,y1:2.9,size:.26,type:'round',col:'#e8dcc0'});box(B,'cement','#b8301c',-1.9,1.9,2.9,3.1,zb,1.9,{r:.04});B.pipe('metal','#6e5a2a',[[0,2.9,.9],[0,2.55,.9]],.012,5);B.lathe('metal','#c8982e',0,2.3,.9,[[.17,0],[.15,.05],[.1,.14],[.07,.22],[.02,.26]],16);
  B.cyl('metal','#c8a040',-2.4,.5,1.7,.06,4,.04,10);B.quad('cloth','#f06a18',[-2.4,4.45,1.7],[-1.7,4.25,1.7],[-1.7,4.25,1.71],[-2.4,4.0,1.7]);B.quad('cloth','#f06a18',[-2.4,4.0,1.7],[-1.7,4.25,1.71],[-1.7,4.25,1.7],[-2.4,4.45,1.7]);
  board(B,0,3.3,zb+.24,2.3,.36,'శ్రీ ఆంజనేయ స్వామి ఆలయం','','#b8301c','#fff1b8');
  if(!B.far){B.prop('Neem tree',-4,0,-2.6,1,{scale:.7});B.prop('Chappals pair',1.6,.04,3.6,.5);B.prop('Chappals pair',-1.4,.04,3.8,-.3);B.prop('Flower plants - marigold',2.6,.5,1.8,0,{scale:.7});B.prop('Flower plants - tulsi and jasmine',2.5,.5,-2.6,0,{scale:.8});B.prop('Rangoli',0,.52,.9,0,{scale:.9})}
  return{info:'Small shrine with tower, lamp, bell and porch',plot:[10,10],view:{az:28,el:14,zoom:1.05}}});

/* ---- dargah (your dome and minarets) ---- */
thing('Dargah',PB,{},(B,s,X)=>{const S=SS(s,['#f4f8f0','#e2eedc','#ffffff','#1f7a4a'],37,22,24);plot(B,S,{gate:{x:0,w:3.6,kind:'wrought'},type:'capped',h:1.3,pave:'#e2dccc'});const h=.7,a=4.5,zc=-3;box(B,'stone','#d8d0bc',-a-1,a+1,-.3,h,zc-a-1,zc+a+1,{r:.05,no:'-y'});P.steps(B,{x:0,y:h,z:zc+a+1,n:4,w:4});
  const arches=[-2.8,0,2.8].map((u,i)=>({s:a+u,y:0,w:i===1?2.2:1.6,h:i===1?3.6:3,arch:'cusped',rev:.3}));const win=[-2,2].map(u=>({...P.win(S,{type:'arched',arch:'pointed',w:1.2,h:2.2,grill:'jali',shade:'none'}),y:1,s:a+u}));
  B.wall('plaster','#f4f8f0',-a,zc+a,a,zc+a,h,h+4.8,arches,{back:true,t:.45,top:true});B.wall('plaster','#f4f8f0',a,zc+a,a,zc-a,h,h+4.8,win,{back:true,t:.35,top:true});B.wall('plaster','#f4f8f0',a,zc-a,-a,zc-a,h,h+4.8,[],{back:true,t:.35,top:true});B.wall('plaster','#f4f8f0',-a,zc-a,-a,zc+a,h,h+4.8,win,{back:true,t:.35,top:true});
  box(B,'cement','#1f7a4a',-a-.35,a+.35,h+4.8,h+5.15,zc-a-.35,zc+a+.35,{r:.05});for(let i=0;i<=12;i++)for(const[x,z]of[[-a+i*a/6,zc+a+.2],[-a+i*a/6,zc-a-.2],[-a-.2,zc-a+i*a/6],[a+.2,zc-a+i*a/6]])B.lathe('cement','#f4f8f0',x,h+5.15,z,[[.16,0],[.13,.3],[.2,.4],[.01,.7]],6);
  B.prop('Dome',0,h+5.15,zc,0,{far:true,scale:.85});for(const x of[-a,a])for(const z of[zc-a,zc+a])B.prop('Minaret',x,h,z,0,{far:true,scale:.45});
  if(!B.far){B.fitRoom({x0:-a+.36,x1:a-.36,z0:zc-a+.36,z1:zc+a-.46,y:h+.01,h:4.6,wall:'#eef6ea',dado:'#1f7a4a',dadoH:1.2,floor:'#e8e4da',lit:true,skirt:false});
    /* the tomb under its green cloth, inside a low rail */box(B,'stone','#e8e2d2',-1.2,1.2,h,h+.35,zc-2,zc+1.2,{r:.05});box(B,'cloth','#127a46',-.8,.8,h+.35,h+.95,zc-1.7,zc+.9,{r:.25});box(B,'cloth','#e8b830',-.82,.82,h+.7,h+.78,zc-1.72,zc+.92,{r:.03});for(let i=0;i<30;i++)B.lathe('cloth',i%2?'#d8203a':'#ffffff',-.5+(i%5)*.25,h+.96,zc-1.4+Math.floor(i/5)*.4,[[.01,-.03],[.06,0],[.01,.04]],7);
    for(let i=0;i<=10;i++)for(const e of[-1,1])B.cyl('metal','#d8c060',e*1.9,h,zc-2.6+i*.42,.025,.8,.025,8);for(const e of[-1,1])box(B,'metal','#d8c060',e*1.9-.03,e*1.9+.03,h+.8,h+.85,zc-2.6,zc+1.6);B.bulb(0,h+3.6,zc,.14,{col:'#9affc0',light:true});
    B.prop('Chappals pair',2.4,.04,6.4,.4);B.prop('Chappals pair',-2.2,.04,6.7,-.5);for(const e of[-1,1]){B.prop('Pot - cement planter',e*3,h,zc+a+.6,0);B.prop('Neem tree',e*8.6,0,-7,e,{scale:.7})}B.prop('Small stool',5,.04,7,0);B.prop('Fruit basket',5,.45,7,0)}
  board(B,0,h+4.4,zc+a+.28,5,.55,'దర్గా  ·  درگاہ  ·  DARGAH','','#14603a','#fff6c8');
  return{info:'Domed tomb with four minarets and arched front',plot:[22,24],view:{az:26,el:13,zoom:1.05}}});

/* ---- church on a hill (your Church on a new hill) ---- */
thing('Hilltop church',PB,{},(B,s,X)=>{const N=X.far?14:56,H=8;const prof=[[25,-.3],[23,1.2],[20,3.6],[17.5,5.8],[15.2,7.4],[13.8,H]];
  B.lathe('leaf','#5f7a34',0,0,-4,prof,N);B.cyl('cement','#c9bda4',0,H-.05,-4,13.8,.12,13.8,N,{});
  /* straight flight up the front with side walls and two landings */const z0=21.6,n=50,run=(z0-9.6)/n,rise=(H+.07)/n;for(let i=0;i<n;i++){const z=z0-i*run;box(B,'stone','#cdc3ae',-1.6,1.6,Math.max(-.3,(i-7)*rise),(i+1)*rise,z-run,z,{r:0});}
  for(const e of[-1.75,1.75]){B.pipe('cement','#efe8da',[[e,.9,z0],[e,H+1,9.6]],.12,6);for(let i=0;i<=n;i+=6){const z=z0-i*run;box(B,'cement','#efe8da',e-.12,e+.12,Math.max(-.3,(i-7)*rise),i*rise+1,z-.14,z+.14)}}
  /* your Church house, whole, on the flat top */{const a=HOUSES.find(h=>h.name==='Church').build({},{far:X.far});a.group.scale.setScalar(.6);a.group.position.set(0,H+.07,-6);X.add(a.group);if(a.setNight)X.night(n=>a.setNight(n))}
  if(!X.far){for(let i=0;i<26;i++){const a=i*2.4,r=15.8+(i%4)*1.9;const x=Math.sin(a)*r,z=Math.cos(a)*r-4;if(Math.abs(x)<3.5&&z>6)continue;let y=0;for(let k=1;k<prof.length;k++)if(r<=prof[k-1][0]&&r>=prof[k][0])y=prof[k-1][1]+(prof[k-1][0]-r)/(prof[k-1][0]-prof[k][0])*(prof[k][1]-prof[k-1][1]);
      B.prop(i%7===0?'Bush':i%3?'Grass tufts':'Single rock',x,y-.2,z,a,{scale:i%7===0?1.1:i%3?2.2:.6})}for(const x of[-2.4,2.4])B.prop('Coconut tree',x*2,0,22,x)}
  return{info:'White church on a green hill with a long flight of steps',plot:[52,52],view:{az:22,el:16,zoom:1.05}}});

/* ---- public toilet ---- */
thing('Public toilet',PB,{},(B,s,X)=>{const H=3,z0=-2.2,z1=1.2;box(B,'cement','#bfb8ab',-6,6,-.3,.45,z0-.4,z1+1.6,{r:.03,no:'-y'});P.steps(B,{x:-2.4,y:.45,z:z1+1.6,n:3,w:4});
  /* ramp */B.quad('cement','#a8a196',[3,.02,z1+4],[5,.02,z1+4],[5,.46,z1+1.6],[3,.46,z1+1.6]);for(const x of[3.05,4.95]){B.pipe('metal','#c9ced4',[[x,.9,z1+4],[x,1.35,z1+1.6]],.03,6);for(const t of[0,.5,1])B.pipe('metal','#c9ced4',[[x,.0+t*.44,z1+4-t*2.4],[x,.9+t*.45,z1+4-t*2.4]],.03,6)}
  const u=[[-5.8,-3,'పురుషులు  GENTS','#14508c'],[-2.9,-.1,'స్త్రీలు  LADIES','#b03060'],[.1,2.9,'దివ్యాంగులు  ACCESSIBLE','#1f7a4a']];
  for(const[a,b,t,c]of u){const m=(a+b)/2;B.wall('plaster','#e8ece8',a,z1,b,z1,.45,.45+H,[{s:(b-a)/2,y:0,w:1,h:2.2}],{back:true,t:.16,top:true});for(const x of[a,b])box(B,'plaster','#e8ece8',x-.09,x+.09,.45,.45+H,z0,z1);box(B,'plaster','#e8ece8',a,b,.45,.45+H,z0-.16,z0);
    box(B,'plaster',c,a+.1,b-.1,.45,1.5,z1+.08,z1+.1,{r:0,no:'-z'});board(B,m,3.0,z1+.14,1.9,.42,t,'',c);B.at(m-.5,.45,z1,-1.4,()=>box(B,'wood',c,0,.94,0,2.15,-.02,.02,{r:.005}));
    if(!B.far){B.fitRoom({x0:a+.1,x1:b-.1,z0,z1:z1-.09,y:.46,h:H-.1,wall:'#dbeef4',dado:'#7fb8cc',dadoH:1.6,floor:'#9aa4a8',lit:true,doors:[{side:'f',at:m,w:1,h:2.2}]});B.prop('Bucket and mug',a+.5,.46,z0+.5,0,{inside:true});
      /* pan and tap */box(B,'plastic','#f6f8fa',m+.3,m+.85,.46,.56,z0+.25,z0+1,{r:.05});box(B,'plastic','#2a3036',m+.45,m+.7,.561,.565,z0+.45,z0+.8,{r:0});box(B,'metal','#c9ced4',a+.14,a+.24,1.2,1.3,z0+.3,z0+.4);box(B,'plastic','#f6f8fa',b-.55,b-.12,1.25,1.4,z0+1.6,z0+2.1,{r:.06});box(B,'clear','#cfe6f2',b-.14,b-.12,1.55,2.15,z0+1.65,z0+2.05)}}
  box(B,'plaster','#e8ece8',3.1,5.8,.45,.45+H,z0,z1);B.quad('pane','#9fd0ea',[3.9,1.6,z1+.005],[5,1.6,z1+.005],[5,2.5,z1+.005],[3.9,2.5,z1+.005]);board(B,4.45,3.0,z1+.06,1.7,.4,'₹5  ·  అటెండెంట్','','#3a3f46');
  box(B,'cement','#14806a',-6.2,6.2,.45+H,.45+H+.22,z0-.5,z1+.6,{r:.04});for(const x of[-2.6,0,2.6])box(B,'metal','#3a3f46',x-.05,x+.05,.45+H+.15,4.2,z1+.42,z1+.5);board(B,0,4.1,z1+.55,6,.6,'ప్రజా మరుగుదొడ్లు   PUBLIC TOILET','','#0d6a56');for(const x of[-4,0,4])B.bulb(x,.45+H-.1,z1+.3,.08,{light:x===0});
  if(!B.far){P.tank(B,{x:-4,y:.45+H+.22,z:-1});P.tank(B,{x:4,y:.45+H+.22,z:-1});B.prop('Green dustbin',-5.6,.45,z1+.6,0);B.prop('Plastic chair',3.6,.45,z1+.7,-.3)}
  return{info:'Gents, ladies and accessible cubicles with a ramp',plot:[13,10],view:{az:22,el:14,zoom:1.05}}});

/* ---- bus depot ---- */
thing('Bus depot',C,{},(B,s,X)=>{const S=SS(s,['#e8e0cc','#d8cfb8','#fff6e0','#b8301c'],39,64,52);plot(B,S,{gate:{x:-12,w:11},type:'plain',h:2,pave:'#77736c',joints:false});
  /* parking shed: steel columns and a sloped sheet roof */const x0=-28,x1=6,z0=-23,z1=-7;for(let x=x0;x<=x1+.1;x+=(x1-x0)/6){for(const z of[z0+.3,z1-.3])B.cyl('steel','#8d949c',x,0,z,.14,z<(z0+z1)/2?4.8:5.6,.14,8);B.pipe('steel','#6e757d',[[x,4.8,z0+.3],[x,5.6,z1-.3]],.09,6)}
  {const q=[[x0-.6,5.75,z1+.4],[x1+.6,5.75,z1+.4],[x1+.6,4.85,z0-.4],[x0-.6,4.85,z0-.4]];B.quad('sheet','#8fa6b8',...q);B.quad('sheet','#6e8494',...q.slice().reverse())}
  for(let i=0;i<6;i++){const x=x0+(i+.5)*(x1-x0)/6;B.prop('City bus',x,.04,(z0+z1)/2,-PI/2,{far:true,variant:i})}
  block(B,S,{x0:12,x1:28,z0:-23,z1:-13,n:2,types:['office','hostel'],group:2,custom:r=>{const{o}=fit(B,r,'#f4eedc','#b9a58a','#b8301c');fan(B,r,o);if(r.f===0)desks(B,r,o,2);else for(let x=r.x0+1;x<r.x1-.8;x+=2)B.prop('Wooden cot',x,r.y,r.z0+1.3,PI/2,{...o,scale:.9})}});
  board(B,20,3.85,-12.85,10,.8,'విశాఖ ఆర్టీసీ బస్ డిపో','APSRTC BUS DEPOT','#b8301c');
  /* service pit with ramps, and wash bay */for(const z of[4,7]){box(B,'metal','#e8b820',12,24,0,.35,z-.35,z+.35,{r:.04});for(const[a,b]of[[10,12],[26,24]])B.quad('metal','#c89a18',...(a<b?[[a,.04,z+.35],[b,.35,z+.35],[b,.35,z-.35],[a,.04,z-.35]]:[[a,.04,z-.35],[b,.35,z-.35],[b,.35,z+.35],[a,.04,z+.35]]))}B.prop('City bus',18,.35,5.5,0,{far:true,variant:2});
  for(const z of[12,18]){for(const x of[13,23])B.cyl('steel','#2f6fb0',x,0,z,.12,4.2,.12,8);B.pipe('steel','#2f6fb0',[[13,4.2,z],[23,4.2,z]],.09,6);for(let x=14;x<23;x+=1.4)B.cyl('steel','#c9ced4',x,3.95,z,.04,.25,.07,6)}
  for(const y of[3.72,4.66])B.pipe('steel','#8d949c',[[-17.8,y,25.6],[-6.2,y,25.6]],.06,8);board(B,-12,4.2,25.7,9,.9,'ఆర్టీసీ డిపో   DEPOT IN','','#14508c');for(const x of[-17.8,-6.2])B.cyl('steel','#8d949c',x,0,25.6,.12,4.7,.12,8);
  if(!B.far){P.boom(B,{x:-12,z:24.4,w:10});P.watchRoom(B,{x:-4,z:23.6});B.prop('Mini bus',-22,.04,3,.1);B.prop('City bus',-8,.04,8,.0,{variant:3});for(let i=0;i<5;i++)B.prop(i%2?'Commuter bike':'Scooty',14+i*.9,.04,-10.5,PI/2,{variant:i});for(let i=0;i<5;i++)B.prop('Barrel',27+(i%2)*.8,.04,2+i*.8,0);B.prop('Tool box',25.5,.04,7,0);B.prop('Water tank',29,.04,16,0,{scale:1.6});for(const x of[-30,-10,10,30])B.prop('High mast lamp',x,0,x===-10||x===10?-3:20,0,{scale:.5});flag(B,9,-8,7)}
  return{info:'Depot with bus shed, office and rest rooms, service ramps and wash bay',plot:[64,52],view:{az:28,el:26,zoom:1}}});
