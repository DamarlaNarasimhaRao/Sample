/* King George Hospital, Andhra University, Vizag cruise terminal, Kailasagiri skywalk.
   Metres, y up, front = +z. Floors, rooms, doors and stairs come from the library (storeys, rooms). Floor plans are our own, not surveyed. */
import {T} from '../00_core/ricks_style_kit.js';
import {set,PALETTE} from '../00_core/housekit.js';
import * as P from '../04_houses/house_parts.js';
import {thing,PI} from '../00_core/kitx.js';
import {storeys,flag} from './public.js';
import {plot,rectP,box} from './cityfill.js';
import {Mk,TM} from '../06_metro/metrotrain.js';
import {acp,lit,glassM,granite,flat,bench,bins,glassRail} from '../06_metro/metrostation.js';
import {sgn,curtain,doors,counter,security,queue,trolley} from './vizag_airport.js';

const board=(B,x,y,z,w,h,te,en,bg,fg='#fff',ry=0)=>B.at(x,y,z,ry,()=>{B.box('metal','#2a2c34',0,0,-.06,w+.14,h+.14,.1,{r:.02});B.sign([[te,1.1],[en,1]],0,0,.006,w,h,bg,fg,{glow:true,dirt:false})});
function clock(B,x,y,z,r,ry){B.at(x,y,z,ry,()=>{const ring=a=>Array.from({length:32},(_,i)=>[Math.cos(i*PI/16)*a,Math.sin(i*PI/16)*a]);B.plate('cement','#4a4038',ring(r*1.14),0,.08);B.plate('plaster','#f6f3e8',ring(r),.08,.11);for(let i=0;i<12;i++){const a=i*PI/6;B.pipe('metal','#222',[[Math.sin(a)*r*.78,Math.cos(a)*r*.78,.125],[Math.sin(a)*r*.94,Math.cos(a)*r*.94,.125]],r*.025,4)}B.pipe('metal','#111',[[0,0,.14],[-r*.45,r*.3,.14]],r*.045,4);B.pipe('metal','#111',[[0,0,.15],[r*.12,r*.78,.15]],r*.03,4)})}
const pyramid=(B,kind,col,x,y,z,w,d,h,over=.4)=>{const a=w/2+over,b=d/2+over,T0=[x,y+h,z],c=[[x-a,y,z+b],[x+a,y,z+b],[x+a,y,z-b],[x-a,y,z-b]];for(let i=0;i<4;i++)B.tri(kind,col,c[i],c[(i+1)%4],T0);B.quad(kind,col,c[3],c[2],c[1],c[0])};
/* hip roof over a long rectangle, ridge along x */
function hip(B,col,x0,x1,z0,z1,y,h,o=.6){const a=x0-o,b=x1+o,c=z0-o,d=z1+o,m=(c+d)/2,r=(d-c)/2,p=[a+r,y+h,m],q=[b-r,y+h,m];B.quad('tile',col,[a,y,d],[b,y,d],q,p);B.quad('tile',col,[b,y,c],[a,y,c],p,q);B.tri('tile',col,[b,y,d],[b,y,c],q);B.tri('tile',col,[a,y,c],[a,y,d],p);B.quad('cement','#cfc6b4',[a,y-.02,c],[b,y-.02,c],[b,y-.02,d],[a,y-.02,d]);B.pipe('cement','#8a3f2c',[p,q],.18,6)}
/* ward / classroom furnishing inside each room made by storeys */
const fit=(B,s,paint,dado,set_)=>r=>{const R=B.fitRoom({...r,wall:paint[(r.i+r.f)%paint.length],dado,dadoH:1.1,floor:'#c9c4b8'});set_(r,R,{lit:R.lit,inside:true})};

/* ================= King George Hospital: two grey dressed-stone blocks (1923) round a four-storey clock tower (1950s) ================= */
thing('King George Hospital','Public buildings',{},(B,s,X)=>{
  const S={...s,c:{...PALETTE.cream,wall:'#cfc8b8',wall2:'#bdb4a2',trim:'#f2eee2',accent:'#8f8878'},seed:7,width:92,depth:56,lit:.6},F=3.8,Z1=2,Z0=-11;
  plot(B,S,{pave:'#b9b2a4',gate:{x:0,w:8},type:'capped',h:1.6});
  const ward=(r,R,o)=>{const w=r.x1-r.x0,n=Math.floor((w-1.2)/1.7);if(r.f>1)return;for(let i=0;i<n;i++){const x=r.x0+1.1+i*1.7;B.prop('Wooden cot',x,r.y,r.z0+1.2,0,{...o,scale:.9});B.prop('Small stool',x+.75,r.y,r.z0+.45,0,o);B.prop('Water bottle',x+.75,r.y+.46,r.z0+.45,0,o)}for(let i=0;i<n;i++){const x=r.x0+1.1+i*1.7;B.prop('Wooden cot',x,r.y,r.z0+5,0,{...o,scale:.9});B.prop('Small stool',x+.75,r.y,r.z0+4.25,0,o)}B.prop('Ceiling fan',(r.x0+r.x1)/2,r.y+r.h-.47,(r.z0+r.z1)/2,0,o);B.prop('Office chair',r.x1-.8,r.y,r.z1-1,PI,o)};
  for(const[a,b]of[[-38,-6],[6,38]]){const top=storeys(B,S,{x0:a,x1:b,z0:Z0,z1:Z1,n:2,F,types:['hostel','office','hostel'],parapet:'plain',band:'#f2eee2',roofCol:'#8f8878',bay:3.2,group:2,win:{type:'panelled',grill:'bars',shade:'box',w:1.4,h:1.7},front:(f,i,k)=>f===0&&i===Math.floor(k/2)?{...P.door(S,{type:'double',w:2,h:2.7,lit:true}),y:0}:undefined,custom:fit(B,S,['#dfeee6','#eef0e2','#e2eaf4'],'#5a8a7a',ward)});
    /* stone courses */if(!B.far)for(let y=.9;y<top-.6;y+=.55)box(B,'cement','#a8a192',a-.005,b+.005,y,y+.02,Z1+.004,Z1+.012,{r:0,no:'-z'});
    const m=(a+b)/2;P.steps(B,{x:m+(b-a)/Math.round((b-a)/3.2)/2*(Math.round((b-a)/3.2)%2?0:1),y:.45,z:Z1,n:3,w:3.2});
    if(!B.far){for(let x=a+3;x<b-2;x+=6.5){P.tank(B,{x,y:top,z:Z0+2.2});}P.pipes(B,{x:b-.4,y0:0,y1:top-.5,z:Z0-.02,n:2,ry:PI})}}
  /* central tower: entrance hall below, four storeys, clock on every face */
  const tw=12,z1=Z1+2.2,z0=Z1-8;
  const door=(w,h,y=0)=>({s:0,y,w,h,arch:'round'});
  storeys(B,S,{x0:-tw/2,x1:tw/2,z0,z1,n:4,F,types:['office','study'],parapet:'plain',band:'#f2eee2',roofCol:'#8f8878',bay:3,win:{type:'arched',grill:'bars',shade:'none',w:1.3,h:2},front:(f,i,k)=>f===0?(i===1||i===2?{...P.door(S,{type:'double',w:2.2,h:2.9,lit:true}),y:0}:undefined):undefined,custom:fit(B,S,['#f2ead6'],'#7a5a3a',(r,R,o)=>{if(r.f===0){B.prop('Park bench',(r.x0+r.x1)/2,r.y,r.z0+.7,0,o);B.prop('Wall clock',r.x0+.1,r.y+2.2,(r.z0+r.z1)/2,PI/2,o)}else{B.prop('Office chair',r.x0+1.4,r.y,r.z0+1.4,0,o);B.prop('Steel almirah',r.x1-.8,r.y,r.z0+.5,0,o)}})});
  const top=.45+4*F+.14;
  box(B,'plaster','#cfc8b8',-3.6,3.6,top,top+4,(z0+z1)/2-3.6,(z0+z1)/2+3.6,{r:.08,no:'-y'});box(B,'cement','#f2eee2',-4,4,top+4,top+4.35,(z0+z1)/2-4,(z0+z1)/2+4);
  const cz=(z0+z1)/2;for(const[dx,dz,ry]of[[0,3.62,0],[3.62,0,PI/2],[0,-3.62,PI],[-3.62,0,-PI/2]])clock(B,dx,top+2.1,cz+dz,1.45,ry);
  pyramid(B,'tile','#9a4a34',0,top+4.35,cz,7,7,3.2,.3);B.cyl('metal','#c9a227',0,top+7.5,cz,.1,1.6,.03,8);
  P.steps(B,{x:0,y:.45,z:z1,n:3,w:9});
  board(B,0,.45+F-.15,z1+.1,10,1,'కింగ్ జార్జ్ ఆసుపత్రి','KING GEORGE HOSPITAL','#1f3d6e');
  board(B,-22,.45+F-.3,Z1+.12,6,.8,'అత్యవసర విభాగం','EMERGENCY  CASUALTY','#c8202c');
  /* casualty porch */box(B,'cement','#f2eee2',-26,-18,3.25,3.55,Z1,Z1+5,{r:.05,no:'-z'});for(const x of[-25.6,-18.4])P.pillar(B,{x,z:Z1+4.6,y0:-.3,y1:3.25,size:.4,type:'round',col:'#f2eee2'});
  if(!B.far){flag(B,9,16,8);B.prop('Ambulance',-22,.04,Z1+9,0);B.prop('Ambulance',-33,.04,14,PI/2);for(const[n,x]of[['Passenger auto',12],['Passenger auto',15.5],['Commuter bike',22],['Commuter bike',23.2],['Scooty',24.4],['Sedan',32]])B.prop(n,x,.04,20,PI/2);
    for(const x of[-9,-5,5,9])B.prop('Pot - cement planter',x,.04,z1+1.4,x);for(const x of[-34,-14,14,34])B.prop('Park bench',x,.04,Z1+3.4,0);
    for(const x of[-42,42])for(let z=-22;z<=20;z+=14)B.prop(z%28?'Neem tree':'Gulmohar tree',x,.04,z,x+z,{scale:.85});for(let x=-30;x<=30;x+=20)B.prop('Banyan tree',x,.04,-21,x,{scale:.55});for(const x of[-28,28])B.prop('Street lamp - decorative',x,.04,23,-PI/2)}
  return{info:'King George Hospital: two ward blocks, clock tower, casualty porch',plot:[92,56],view:{az:20,el:12,zoom:1.1}}});

/* ================= Andhra University: lime-washed colonial block, arcaded verandas, tiled roofs, clock tower, founder statue ================= */
thing('Andhra University college block','Public buildings',{},(B,s,X)=>{
  const C='#f0dfae',TR='#a84a32',S={...s,c:{...PALETTE.cream,wall:C,wall2:'#e6d09a',trim:'#fbf5e4',accent:TR},seed:11,width:96,depth:62,lit:.6},F=4.2,Z1=-4,Z0=-15,VZ=Z1+3.2;
  plot(B,S,{pave:'#b98f6a',gate:{x:0,w:9},type:'capped',h:1.5});box(B,'cement','#cdc5b7',-4,4,.04,.07,VZ,31,{r:0,no:'-y'});for(const e of[-1,1])box(B,'leaf','#5f8f45',e*6,e*40,.04,.09,5,26,{r:0,no:'-y'});
  const cls=(r,R,o)=>{if(r.f>1)return;const w=r.x1-r.x0;B.prop('Blackboard with chalk',r.x0+.55,r.y,(r.z0+r.z1)/2,PI/2,o);for(let a=0;a<Math.floor((w-2)/1.3);a++)for(let b=0;b<3;b++)B.prop('School desk bench',r.x0+2.1+a*1.3,r.y,r.z0+1.4+b*2.4,-PI/2,o);B.prop('Ceiling fan',(r.x0+r.x1)/2,r.y+r.h-.47,(r.z0+r.z1)/2,0,o)};
  const top=storeys(B,S,{x0:-38,x1:38,z0:Z0,z1:Z1,n:2,F,types:['study','study','office'],group:2,parapet:'plain',band:TR,roof:false,bay:3.45,win:{type:'louvre',grill:'bars',shade:'none',w:1.35,h:2},front:(f,i,k)=>i%3===1?{...P.door(S,{type:'double',w:1.6,h:2.7,lit:f===0}),y:0}:undefined,custom:fit(B,S,['#e4f0e0','#f8efd2','#dceaf2'],'#7a4a3a',cls)});
  /* arcaded verandas on both floors */
  const arc=(x0,x1,y0,y1,z)=>{const w=x1-x0,h=y1-y0,r=w/2-.28,m=(x0+x1)/2,sp=y0+h-r-.55,pts=[[x0,y1],[x0,y0],[m-r,y0],[m-r,sp],...Array.from({length:9},(_,i)=>{const a=PI-i*PI/8;return[m+Math.cos(a)*r,sp+Math.sin(a)*r]}),[m+r,y0],[x1,y0],[x1,y1]];B.plate('plaster',C,pts,z-.32,z,{back:true});if(!B.far)B.pipe('cement',TR,[[m-r,sp,z+.03],...Array.from({length:9},(_,i)=>{const a=PI-i*PI/8;return[m+Math.cos(a)*(r+.02),sp+Math.sin(a)*(r+.02),z+.03]}),[m+r,sp,z+.03]],.07,5)};
  for(let f=0;f<2;f++){const y=.45+f*F;box(B,'cement','#cbbfa8',-38,38,f?y-.18:-.3,y,Z1,VZ,{r:.02,no:'-z'});for(const[a,b]of[[-38,-6],[6,38]]){const n=10;for(let i=0;i<n;i++){const x0=a+(b-a)*i/n,x1=a+(b-a)*(i+1)/n;arc(x0,x1,y,y+F-.2,VZ);if(f&&!B.far)P.railing(B,{pts:[[x0+.3,VZ-.18],[x1-.3,VZ-.18]],y,type:'grille'})}}box(B,'cement',TR,-38.1,38.1,y+F-.2,y+F,Z1,VZ+.08,{r:.02,no:'-z'})}
  for(const x of[-30,-16,16,30])P.steps(B,{x,y:.45,z:VZ,n:3,w:2.6});
  for(const[a,b]of[[-38,-6.4],[6.4,38]])hip(B,TR,a,b,Z0,VZ,top,3.4);
  /* central tower over the main stair */
  storeys(B,S,{x0:-6,x1:6,z0:Z0+1,z1:VZ+1.4,n:3,F,types:['study','office'],parapet:'plain',band:TR,roof:false,bay:3,win:{type:'arched',grill:'bars',shade:'none',w:1.3,h:2.1},front:(f,i,k)=>f===0&&(i===1||i===2)?{...P.door(S,{type:'carved',w:2.2,h:3,lit:true}),y:0}:undefined,custom:fit(B,S,['#f6ecd0'],'#6a4a34',(r,R,o)=>{B.prop('Park bench',(r.x0+r.x1)/2,r.y,r.z0+.7,0,o);B.prop('Stack of books',r.x1-.6,r.y,r.z1-.8,0,o)})});
  const t=.45+3*F+.14,cz=(Z0+1+VZ+1.4)/2;box(B,'cement','#fbf5e4',-6.4,6.4,t-.2,t+.25,Z0+.6,VZ+1.8);
  box(B,'plaster',C,-3,3,t,t+5,cz-3,cz+3,{r:.08,no:'-y'});box(B,'cement',TR,-3.3,3.3,t+5,t+5.3,cz-3.3,cz+3.3);
  for(const[dx,dz,ry]of[[0,3.02,0],[3.02,0,PI/2],[0,-3.02,PI],[-3.02,0,-PI/2]])clock(B,dx,t+3.2,cz+dz,1.2,ry);
  for(const x of[-2.4,2.4])for(const z of[-2.4,2.4])B.cyl('cement','#fbf5e4',x,t+5.3,cz+z,.22,2,.18,10);box(B,'cement','#fbf5e4',-2.8,2.8,t+7.3,t+7.6,cz-2.8,cz+2.8);
  pyramid(B,'tile',TR,0,t+7.6,cz,5,5,2.8,.5);B.cyl('metal','#c9a227',0,t+10.3,cz,.09,1.5,.02,8);
  P.steps(B,{x:0,y:.45,z:VZ+1.4,n:3,w:7});
  board(B,0,.45+F-.1,VZ+1.55,9.6,1,'ఆంధ్ర విశ్వకళాపరిషత్','ANDHRA UNIVERSITY','#6e2a1c','#fff3d0');
  /* founder statue on a plinth in front of the tower */
  const sz=15;box(B,'stone','#8f887d',-2.2,2.2,0,.4,sz-2.2,sz+2.2,{r:.05});box(B,'stone','#b7ada0',-1,1,.4,2.4,sz-1,sz+1,{r:.08});
  const Br='#6a5238';B.lathe('metal',Br,0,2.4,sz,[[.45,0],[.34,.6],[.3,1.0],[.38,1.35],[.34,1.55],[.12,1.66],[.1,1.74]],B.far?6:16);B.lathe('metal',Br,0,4.14,sz,[[.01,0],[.17,.08],[.19,.24],[.13,.38],[.01,.42]],B.far?6:14);for(const e of[-1,1])B.pipe('metal',Br,[[e*.3,3.85,sz],[e*.46,3.35,sz+.06],[e*.34,3.0,sz+.2]],.09,6);
  if(!B.far){board(B,0,1.4,sz+1.02,1.5,.5,'విక్రమ దేవ వర్మ','VIKRAM DEO VERMA','#3a332a','#e8cf8a');flag(B,-12,14,8);
    for(const x of[-34,-22,-10,10,22,34])B.prop('Ashoka tree',x,.04,3,x,{scale:.9});for(const x of[-44,44])for(let z=-24;z<=24;z+=12)B.prop(z%24?'Gulmohar tree':'Neem tree',x,.04,z,x+z,{scale:.9});for(let x=-36;x<=36;x+=18)B.prop('Mango tree',x,.04,-24,x,{scale:.75});
    for(let x=-38;x<=38;x+=4)if(Math.abs(x)>6)B.prop('Hedge',x,.04,27,0);for(const x of[-5,5])for(const z of[8,22])B.prop('Street lamp - decorative',x,.04,z,x>0?PI:0);for(const x of[-18,18])B.prop('Park bench',x,.08,22,PI);for(let i=0;i<6;i++)B.prop(i%2?'Bicycle':'Commuter bike',30+i*1.1,.04,29,PI/2)}
  for(const y of[F-.3,2*F-.3])for(let x=-35;x<=35;x+=7)if(Math.abs(x)>7){B.pipe('metal','#2a2c34',[[x,y+.1,Z1+1.6],[x,y+.58,Z1+1.6]],.016,5);B.bulb(x,y,Z1+1.6,.14,{light:y<F&&Math.abs(x)===21})};
  return{info:'Andhra University: arcaded college block with clock tower and statue',plot:[96,62],view:{az:22,el:12,zoom:1.1}}});

/* ================= Vizag International Cruise Terminal ================= */
thing('Vizag cruise terminal','City places',{open:set.yes('Roof lifted off (see inside)',false)},(B,s,X)=>{
  const far=X.far,k=new Mk(),G=new T.Group(),W=66,H=7,G0=.45,Zf=12,Zb=-12,BL='#1f4f7c',top=x=>8.2+2.6*Math.sin((x/W+.5)*PI*3)**2;
  const bx=(kind,col,x0,x1,y0,y1,z0,z1,o)=>box(B,kind,col,x0,x1,y0,y1,z0,z1,o);
  bx('cement','#c6bfb1',-46,46,-.3,.04,-24,30,{r:0});bx('cement','#3f4145',-46,46,.04,.05,19,27,{r:0});bx('cement','#a8a398',-46,46,-2.6,.05,-28,-24,{r:.1});
  bx('cement','#d6d0c4',-W/2-.4,W/2+.4,0,G0-.02,Zb-.4,Zf+.4,{r:.04});
  const win=(at,y,w,h)=>({s:at,y,w,h,draw:B=>{for(const[x,yy,ww,hh]of[[0,.04,w,.08],[0,h-.04,w,.08],[-w/2+.04,h/2,.08,h],[w/2-.04,h/2,.08,h],[0,h/2,.06,h]])B.box('metal','#4a535e',x,yy,-.14,ww,hh,.08,{r:0});B.quad('clear','#9fc4d6',[-w/2,0,-.14],[w/2,0,-.14],[w/2,h,-.14],[-w/2,h,-.14])}});
  const gap=(at,w,h)=>({s:at,y:0,w,h});
  const run=(a,b,c,d,ops)=>B.wall('plaster','#f0efe9',a,b,c,d,G0,H,ops,{back:true,top:true,inside:'#eeebe2',t:.3});
  run(W/2,Zf,W/2,Zb,[win(5,1.2,4,3),gap(12,2,2.8),win(19,1.2,4,3)]);run(-W/2,Zb,-W/2,Zf,[win(5,1.2,4,3),gap(12,2,2.8),win(19,1.2,4,3)]);
  run(W/2,Zb,-W/2,Zb,Array.from({length:11},(_,i)=>i===2||i===8?gap(3+i*6,3.2,3.2):win(3+i*6,1.2,4,3.4)));
  const pane=new T.MeshPhysicalMaterial({color:'#4a6c8c',roughness:.08,metalness:.2,transparent:true,opacity:.35,side:T.DoubleSide,depthWrite:false});X.night(n=>{pane.emissive.set(n?'#ffcf87':'#000000');pane.emissiveIntensity=.55});
  curtain(k,-W/2,W/2,Zf,G0,()=>H,[[-18,5],[18,5]],{glass:pane});for(const x of[-18,18])doors(k,x,Zf);
  for(const x of[-18,18])P.steps(B,{x,y:G0,z:Zf+.4,n:3,w:5});for(const e of[-1,1])B.at(e*(W/2+.4),0,0,e*PI/2,()=>P.steps(B,{x:0,y:G0,z:0,n:3,w:2.4}));
  /* high glass band under the waves, both faces */curtain(k,-W/2,W/2,Zf-.05,H,x=>top(x)-.3,[],{glass:pane});curtain(k,-W/2,W/2,Zb+.05,H,x=>top(x)-.3,[],{glass:pane});
  if(!s.open){const N=far?18:60,under=new T.MeshStandardMaterial({color:'#e8e8e2',roughness:.8,emissive:'#8f8d86',emissiveIntensity:.5});for(let i=0;i<N;i++){const a=-W/2-1.5+i*(W+3)/N,b=a+(W+3)/N,ya=top(a),yb=top(b),z0=Zb-1.5,z1=Zf+2;
      B.quad('sheet','#f2f3f1',[a,ya+.35,z1],[b,yb+.35,z1],[b,yb+.35,z0],[a,ya+.35,z0]);B.quad('plaster','#e6e6e0',[a,ya,z0],[b,yb,z0],[b,yb,z1],[a,ya,z1]);
      for(const[z,f]of[[z1,1],[z0,-1]]){const v=[[a,ya,z],[b,yb,z],[b,yb+.45,z],[a,ya+.45,z]];B.quad('metal',BL,...(f>0?v:[v[1],v[0],v[3],v[2]]))}}
    for(const e of[-1,1])bx('plaster','#f0efe9',e*W/2-.15,e*W/2+.15,H,8.4,Zb,Zf,{r:0})}
  for(let x=-30;x<=30;x+=12){B.cyl('metal','#f4f5f2',x,0,Zf+4.5,.22,6,.22,far?6:14)}bx('metal','#f4f5f2',-33,33,5.8,6.2,Zf+.1,Zf+5.4,{r:.06});bx('metal',BL,-33.05,33.05,5.72,5.8,Zf+5.3,Zf+5.45);
  sgn(k,'cruise',['విశాఖ అంతర్జాతీయ క్రూయిజ్ టెర్మినల్','VISAKHAPATNAM INTERNATIONAL CRUISE TERMINAL'],0,7.0,Zf+5.46,40,1.8,0,BL);
  /* covered gangway to the ship side */for(const x of[-18,18]){for(let i=0;i<=5;i++){const z=Zb-i*2.6;for(const e of[-1.5,1.5])k.cyl(TM.st(),x+e,1.7,z,.07,3.4,'y',8)}bx('metal',BL,x-1.8,x+1.8,3.4,3.55,-25.6,Zb,{r:.02});glassRail(k,[[x-1.5,G0,Zb-1],[x-1.5,G0,-25]]);glassRail(k,[[x+1.5,G0,Zb-1],[x+1.5,G0,-25]]);bx('metal','#8f959c',x-1.4,x+1.4,.1,G0,-27.4,Zb,{r:.02})}
  if(!far){flat(k,granite(),-W/2+.2,W/2-.2,Zb+.2,Zf-.1,G0+.004);
    for(let x=-30;x<=30;x+=12)for(const z of[-4,4])k.cyl(acp('#e4e6e4'),x,(G0+H+1.4)/2,z,.24,H+1.4-G0,'y',20);
    for(let x=-30;x<=30;x+=6)for(const z of[-7,0,7]){k.box(TM.dk(),x,6.6,z,1.6,.1,.45,.02);k.box(lit('#fff6e4',1),x,6.54,z,1.5,.02,.38,0);k.box(TM.st(),x,7.4,z,.03,1.5,.03,0)}
    /* departure side: check-in, security, immigration */for(let i=0;i<5;i++)counter(B,k,-29+i*2.3,3,i+1,'CRUISE CHECK-IN');queue(k,-30,-18,5,2);
    security(B,k,-13,-1,G0);security(B,k,-25,-5,G0);
    for(let i=0;i<4;i++){const x=-6+i*3.2;k.box(acp('#d7dade'),x,G0+.6,-4,1.5,1.2,.7,.05);k.box(glassM(),x,G0+1.6,-3.66,1.5,.8,.02,0);B.prop('Desktop computer',x,G0+1.22,-4.1,PI,{scale:.7});B.prop('Office chair',x,G0,-4.9,0);sgn(k,'imm'+i,['IMMIGRATION '+(i+1)],x,G0+2.5,-4,1.5,.35);k.box(TM.st(),x+.75,G0+1.3,-4,.05,2.6,.05,0)}
    for(let x=9;x<=29;x+=4)for(const z of[-7,-3.5,3.5])bench(k,x,G0,z,z>0?PI:0);
    k.box(acp('#c8502e'),12,G0+.55,8.6,5,1.1,.8,.05);sgn(k,'duty',['ARAKU SHOP · అరకు'],12,G0+2.6,8.6,4,.6,0,'#4a2a17','#ffe9c2');for(let i=0;i<8;i++)B.prop(i%2?'Water bottle':'Tea glass with tea',10+i*.55,G0+1.14,8.6,i);
    for(const x of[-31,31])for(const z of[-10,10])B.prop('Pot - cement planter',x,G0,z,x);for(const x of[2,5])trolley(k,x,G0,8,PI/2);bins(k,0,G0,-10.6,0);for(let i=0;i<10;i++)B.prop('Suitcase',-9+B.rnd(0,3),G0,-8+B.rnd(-1,1),B.rnd(0,6))}
  if(!far){for(const[n,x,z,r]of[['City bus',-30,23,0],['Yellow plate taxi',-14,23,0],['Yellow plate taxi',-6,23,0],['Sedan',6,23,0],['Mini bus',20,23,0],['Passenger auto',31,23,0]])B.prop(n,x,.05,z,r);
    for(let x=-42;x<=42;x+=12){B.prop('Palm tree',x,.04,29,x);B.prop('Street lamp - decorative',x+6,.04,17.8,-PI/2)}for(let x=-40;x<=40;x+=8){k.cyl(TM.dk(),x,.4,-27,.28,.7,'y',14,.36);k.tube(TM.rub(),[[x+3,-.3,-28.05],[x+4,-1.3,-28.3],[x+5,-.3,-28.05]],.28,8)}glassRail(k,[[-46,.04,-27.6],[-20,.04,-27.6]]);glassRail(k,[[-16,.04,-27.6],[16,.04,-27.6]]);glassRail(k,[[20,.04,-27.6],[46,.04,-27.6]]);
    for(const x of[-36,36])for(const z of[-6,6])B.prop('Coconut tree',x*1.1,.04,z,x+z)}
  k.done(G);X.add(G);
  if(!far){const L=[];for(const x of[-20,0,20]){const l=new T.PointLight('#fff0d8',80,24,2);l.position.set(x,6,0);l.visible=false;X.add(l);L.push(l)}X.night(n=>L.forEach(l=>l.visible=!!n))}
  return{info:'Cruise terminal: check-in, security, immigration, lounge, two covered gangways',plot:[92,58],view:{az:22,el:16,zoom:1.05}}});

/* ================= Kailasagiri glass skywalk: 55 m cantilever out from the hill ================= */
thing('Kailasagiri glass skywalk','Landmark parts',{},(B,s,X)=>{
  const far=X.far,k=new Mk(),G=new T.Group(),H=16,L=55,W=2.4,ST=()=>acp('#c9ced3');
  /* the hill edge it starts from, made of the library cliff pieces */for(const[x,z,ry]of[[-11,-8,0],[11,-8,0]])B.prop('Cliff',x,0,z,ry,{scale:1.35,far:true});
  for(const[x,z,ry,c]of[[-11,-22,PI,1.3],[11,-22,PI,1.34],[0,-22.6,PI,1.15],[-17,-16,-PI/2,1.25],[17,-14,PI/2,1.1]])B.prop('Cliff',x,0,z,ry,{scale:c,far:true});
  box(B,'cement','#b9b2a4',-20,20,H-1.2,H,-26,-7,{r:.3});box(B,'brick','#9a6a4a',-15,15,0,H-1.2,-19,-12,{r:.4});
  /* anchor block, two main girders, cross beams, struts back to the rock */
  box(B,'cement','#d9d4c8',-3,3,H-3,H,-9,-5,{r:.2});
  for(const e of[-1,1]){const x=e*W/2;box(B,'metal','#d0d5da',x-.14,x+.14,H-.75,H-.1,-7,L-7,{r:.03});B.pipe('metal','#aeb6bd',[[x,H-9,-7.4],[x,H-.7,16]],.3,far?5:12);B.pipe('metal','#aeb6bd',[[x,H-5,-7.2],[x,H-.7,6]],.2,far?5:10)}
  for(let z=-6;z<=L-7;z+=3){box(B,'metal','#c2c8ce',-W/2,W/2,H-.5,H-.3,z-.08,z+.08,{r:.02,no:''})}
  /* glass deck, rails, round viewing end */
  const g=glassM(),end=L-7;const deck=new T.PlaneGeometry(W,end+7);deck.rotateX(-PI/2);k.add(deck,g,[0,H,(end-7)/2]);for(let z=-7;z<=end;z+=2)k.box(TM.st(),0,H+.005,z,W,.02,.06,0);
  const disc=new T.CircleGeometry(4,40);disc.rotateX(-PI/2);k.add(disc,g,[0,H,end+3.6]);k.tube(ST(),Array.from({length:41},(_,i)=>{const a=i/40*PI*2;return[Math.sin(a)*4,H-.2,end+3.6+Math.cos(a)*4]}),.18,8,80);
  for(const a of[0,PI/3,-PI/3])k.tube(ST(),[[Math.sin(a)*4,H-.25,end+3.6+Math.cos(a)*4],[0,H-.45,end+.4]],.1,6);
  for(const e of[-1,1])glassRail(k,[[e*W/2,H,-7],[e*W/2,H,end+.4]],1.25);
  const ring=Array.from({length:21},(_,i)=>{const a=.32+i/20*(PI*2-.64),q=a+PI;return[Math.sin(q)*4,H,end+3.6+Math.cos(q)*4]});glassRail(k,ring,1.25,{step:1.2});
  /* entrance: ticket booth, gate, queue rail, plaza rails open only at the bridge */
  box(B,'plaster','#f0efe9',5,9,H,H+2.8,-16,-12,{r:.08});box(B,'metal','#1f6f8f',4.6,9.4,H+2.8,H+3.05,-16.4,-11.6,{r:.04});B.quad('pane','#9fd0ea',[5.6,H+1,-11.99],[8.4,H+1,-11.99],[8.4,H+2.2,-11.99],[5.6,H+2.2,-11.99]);box(B,'metal','#8a939b',5.4,8.6,H+.9,H+1,-12,-11.7,{r:0});
  sgn(k,'sky',['కైలాసగిరి గాజు వంతెన','KAILASAGIRI SKYWALK'],0,H+3.4,-7.4,6,1.3,0,'#0f5f74');for(const e of[-3.1,3.1])k.cyl(ST(),e,H+1.9,-7.4,.1,3.8,'y',12);
  for(const[a,b]of[[[-20,H,-7.3],[-1.3,H,-7.3]],[[1.3,H,-7.3],[20,H,-7.3]],[[-20,H,-26],[-20,H,-7.3]],[[20,H,-7.3],[20,H,-24.4]]])glassRail(k,[a,b],1.15);
  /* stair from the ground up the side of the rock to the plaza */
  const n=96,rise=H/n;for(let i=0;i<n;i++){const flight=Math.floor(i/24),j=i%24,z=flight%2?-26+23*.3-j*.3:-26+j*.3,x=21+flight*1.9;box(B,'cement','#cfc8ba',x,x+1.8,i*rise-.05,(i+1)*rise,z,z+.3,{r:0})}
  for(let f=0;f<4;f++){const x=21+f*1.9,y=(f+1)*H/4,z=f%2?-27.6:-19;box(B,'cement','#c6bfb1',x,x+(f<3?3.7:1.8),y-.2,y,z,z+1.6,{r:.02});glassRail(k,[[x+1.8,f*H/4,f%2?-19.1:-26],[x+1.8,y,f%2?-26:-19.1]],1,{step:1.2});for(const dz of[.2,1.4])k.box(ST(),x+.9,(y-.2)/2,z+dz,.18,y-.2,.18,.02)}
  box(B,'cement','#c6bfb1',20,28.5,H-.2,H,-27.6,-26,{r:.02});box(B,'cement','#c6bfb1',20,26.6,H-.2,H,-26,-24.4,{r:.02});
  glassRail(k,[[28.5,H,-27.6],[20,H,-27.6]],1.15);glassRail(k,[[26.6,H,-26],[26.6,H,-24.4],[20,H,-24.4]],1.15);
  if(!far){for(const[x,z]of[[-15,-12],[-10,-22],[14,-22]])B.prop('Neem tree',x,H,z,x,{scale:.6});for(const x of[-12,-6,12,16])B.prop('Park bench',x,H,-9,0);for(const x of[-18,18])B.prop('Street lamp - decorative',x,H,-9,0);for(let x=-18;x<=2;x+=4)B.prop('Flower plants - marigold',x,H,-25,0);for(let i=0;i<14;i++)B.prop(i%3?'Bush':'Coconut tree',-24+i*3.6,0,3+(i%4)*4,i)}
  k.done(G);X.add(G);
  return{info:'55 m glass skywalk from the Kailasagiri hill edge',plot:[50,82],view:{az:55,el:14,zoom:1.1}}});
