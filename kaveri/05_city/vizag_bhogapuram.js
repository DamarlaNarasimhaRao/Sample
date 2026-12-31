/* Alluri Sitarama Raju International Airport, Bhogapuram. The public descriptions give the flying-fish roof, rangoli ceiling,
   aerobridges and self check-in; the shape and floor plan here are our own design, NOT the real building, and smaller than it.
   Metres, y up, front (road) = +z, aircraft = -z. Ground floor 0.45 (arrivals), upper floor 5.6 (departures).
   Way out: ramp > upper road > doors > check-in > security > lounge > gate > air bridge.
   Way in: air bridge > arrival corridor > escalator or stair at either end > baggage belts > exit doors > road. */
import {T} from '../00_core/ricks_style_kit.js';
import {set} from '../00_core/housekit.js';
import {thing,PI} from '../00_core/kitx.js';
import {Mk,TM} from '../06_metro/metrotrain.js';
import {escalator,acp,lit,glassM,granite,flat,glassRail,stair,lift,bench,bins} from '../06_metro/metrostation.js';
import {room} from '../04_houses/rooms.js';
import {makeVehicle} from '../02_vehicles/vehicles.js';
import {sgn,curtain,doors,counter,queue,security,carousel,trolley,bridge} from './vizag_airport.js';
import {SIGN_FONT} from '../00_core/fonts.js';

const G0=.45,F1=5.6,RISE=F1-G0,XH=78,ZF=26,ZB=-32,XR=94,BLUE='#12537f';
/* the roof: a fish with its fins spread. u = 0 on the spine, 1 at the fin tips */
const U=x=>Math.min(1,Math.abs(x)/XR),zf=x=>40-17*U(x)**2,zb=x=>-36-12*U(x)**2;
const H=(x,z)=>15.5+7*Math.exp(-((x/26)**2))+1.1*Math.cos(x*.085)*(1-U(x))+7*U(x)**5-1.8*(z/40)**2+2.6*Math.exp(-((x/9)**2))*Math.max(0,z/40);
const skin=(far,dy,flip,uv)=>{const NX=far?24:96,NZ=far?6:20,P=[],Uv=[],I=[];for(let i=0;i<=NX;i++){const x=-XR+2*XR*i/NX;for(let j=0;j<=NZ;j++){const z=zb(x)+(zf(x)-zb(x))*j/NZ;P.push(x,H(x,z)+dy,z);Uv.push(x/uv,z/uv)}}
  for(let i=0;i<NX;i++)for(let j=0;j<NZ;j++){const a=i*(NZ+1)+j,b=a+NZ+1;if(flip)I.push(a,b,a+1,a+1,b,b+1);else I.push(a,a+1,b,a+1,b+1,b)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(Uv,2));g.setIndex(I);g.computeVertexNormals();return g.toNonIndexed()};
function canvasTex(w,h,f){const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;return t}
/* muggu (rangoli) on a timber ceiling */
const muggu=()=>canvasTex(512,512,(g,w)=>{g.fillStyle='#c9a574';g.fillRect(0,0,w,w);g.strokeStyle='rgba(120,80,40,.45)';g.lineWidth=3;for(let x=0;x<=w;x+=32){g.beginPath();g.moveTo(x,0);g.lineTo(x,w);g.stroke()}
  g.strokeStyle='#fff6e6';g.lineWidth=5;g.save();g.translate(256,256);for(let k=0;k<8;k++){g.rotate(PI/4);g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(60,60,0,150);g.quadraticCurveTo(-60,60,0,0);g.stroke();g.beginPath();g.arc(0,176,13,0,7);g.stroke()}for(const r of[30,200]){g.beginPath();g.arc(0,0,r,0,7);g.stroke()}g.restore();g.fillStyle='#fff6e6';for(let x=32;x<w;x+=64)for(const y of[24,w-24]){g.beginPath();g.arc(x,y,5,0,7);g.fill();g.beginPath();g.arc(y,x,5,0,7);g.fill()}});

thing('Bhogapuram airport terminal (flying fish)','City places',{open:set.yes('Roof lifted off (see inside)',false),planes:set.yes('Aircraft at the gates',true)},(B,s,X)=>{
  const far=X.far,k=new Mk(),G=new T.Group(),roofOn=!s.open,St=TM.st();
  const box=(kind,col,x0,x1,y0,y1,z0,z1,o)=>B.box(kind,col,(x0+x1)/2,(y0+y1)/2,(z0+z1)/2,x1-x0,y1-y0,z1-z0,o);
  const W=acp('#eef0ee'),GR=acp('#c3c8cc'),DK=acp('#39414b');
  /* ====== ground ====== */
  box('cement','#8d9093',-150,150,-.3,0,-100,ZB,{r:0});box('cement','#c9c2b4',-150,150,-.3,.02,ZB,30,{r:0});box('cement','#3f4145',-150,150,-.3,.03,30,44,{r:0});box('cement','#c9c2b4',-150,150,-.3,.02,44,72,{r:0});
  box('cement','#d6d0c4',-XH-.4,XH+.4,0,G0-.02,ZB-.4,ZF+.4,{r:.05});
  /* ====== elevated departure road with ramps ====== */
  const RZ0=ZF+.3,RZ1=39;
  box('cement','#b9b4a8',-100,100,F1-1,F1-.02,RZ0,RZ1,{r:.08});box('cement','#3f4145',-100,100,F1-.02,F1+.02,RZ0+3,RZ1-.6,{r:0,no:'-y'});
  for(let x=-96;x<=96;x+=16)for(const z of[30.5,37.5])B.cyl('cement','#cfc9bc',x,0,z,.6,F1-1,.6,far?8:16);
  for(const e of[-1,1]){const x0=e*100,x1=e*142,v=(x,y,z)=>[x,y,z];const q=(kind,col,a,b,c,d)=>{B.quad(kind,col,a,b,c,d);B.quad(kind,col,d,c,b,a)};
    q('cement','#3f4145',v(x0,F1,RZ0),v(x1,.05,RZ0),v(x1,.05,RZ1),v(x0,F1,RZ1));for(const z of[RZ0,RZ1]){q('cement','#b9b4a8',v(x0,0,z),v(x1,0,z),v(x1,.05,z),v(x0,F1,z));B.pipe('cement','#d9d5cb',[[x0,F1+.45,z],[x1,.5,z]],.22,6)}}
  for(const z of[RZ0+.15,RZ1-.15])box('cement','#d9d5cb',-100,100,F1,F1+.55,z-.15,z+.15,{r:.05});
  /* pavement by the doors, zebra crossings */for(const x of[-48,-20,20,48])for(let i=0;i<6;i++)box('cement','#eceae2',x-2,x+2,F1+.02,F1+.03,RZ0+3+i*1.5,RZ0+3.7+i*1.5,{r:0,no:'-y'});
  /* ====== walls: two storeys of glass all round ====== */
  const topAt=(x,z)=>H(x,z)-.35,pane=new T.MeshPhysicalMaterial({color:'#4a6c8c',roughness:.08,metalness:.2,transparent:true,opacity:.3,envMapIntensity:1.2,side:T.DoubleSide,depthWrite:false});if(!far)X.night(n=>{pane.emissive.set(n?'#ffcf87':'#000000');pane.emissiveIntensity=.55});
  curtain(k,-XH,XH,ZF,G0,()=>F1-.36,[[-50,6],[-20,6],[20,6],[50,6]],{step:2.6,glass:pane});curtain(k,-XH,XH,ZF,F1,x=>topAt(x,ZF),[[-48,5],[-20,5],[20,5],[48,5]],{step:2.6,glass:pane});
  for(const x of[-50,-20,20,50])doors(k,x,ZF,6);for(const x of[-48,-20,20,48])doors(k,x,ZF,5,F1);
  curtain(k,-XH,XH,ZB,G0,()=>F1-.36,[],{step:2.6,glass:pane});curtain(k,-XH,XH,ZB,F1,x=>topAt(x,ZB),[[-40,2.6],[0,2.6],[40,2.6]],{step:2.6,glass:pane});
  for(const e of[-1,1])k.shift(e*XH,0,0,PI/2,()=>{curtain(k,-ZF,-ZB,0,G0,()=>F1-.36,[],{step:2.6,glass:pane});curtain(k,-ZF,-ZB,0,F1,t=>topAt(e*XH,-t),[],{step:2.6,glass:pane})});
  /* floor edge band outside */for(const z of[ZF,ZB])k.box(GR,0,F1-.2,z,2*XH+.4,.5,.4,.02);for(const e of[-1,1])k.box(GR,e*XH,F1-.2,(ZF+ZB)/2,.4,.5,ZF-ZB,.02);
  /* ====== flying fish roof ====== */
  if(roofOn){const top=new T.MeshStandardMaterial({color:'#e9edf0',roughness:.35,metalness:.55}),tx=muggu(),under=new T.MeshStandardMaterial({map:tx,roughness:.7,emissive:'#ffffff',emissiveMap:tx,emissiveIntensity:.3});
    k.add(skin(far,.55,false,12),top,[0,0,0]);k.add(skin(far,0,true,12),under,[0,0,0]);
    const N=far?16:64,line=(f,r,m,dy=.3)=>k.tube(m,Array.from({length:N+1},(_,i)=>f(i/N)).map(([x,z])=>[x,H(x,z)+dy,z]),r,6,N*2);
    const edge=acp(BLUE);line(t=>{const x=-XR+2*XR*t;return[x,zf(x)]},.42,edge);line(t=>{const x=-XR+2*XR*t;return[x,zb(x)]},.42,edge);for(const e of[-1,1])line(t=>[e*XR,zb(XR)+(zf(XR)-zb(XR))*t],.42,edge);
    /* spine and fin rays */line(t=>[0,zb(0)+(zf(0)-zb(0))*t],.3,edge,.65);
    if(!far)for(const e of[-1,1])for(let i=1;i<=9;i++){const x1=e*XR*i/9.3;line(t=>{const x=x1*t**.8,z=zf(0)-3-t*(zf(0)-zb(x1)-4);return[x,Math.max(zb(x)+.5,Math.min(zf(x)-.5,z))]},.11,acp(i%2?'#7fa9c4':'#12537f'),.62)}
    /* the eyes of the fish: two round skylights at the head */for(const e of[-1,1]){const x=e*9,z=29;k.cyl(acp(BLUE),x,H(x,z)+.8,z,2.6,.5,'y',32);k.cyl(lit('#bfe8ff',.6),x,H(x,z)+1.08,z,1.9,.12,'y',32)}
    /* gap between wall tops and roof closed by fascia */}
  /* tree columns holding the roof */
  if(roofOn)for(const x of[-64,-32,0,32,64])for(const z of[-18,18]){const fork=F1+4.2;k.cyl(W,x,(F1+fork)/2,z,.42,fork-F1,'y',far?8:20);k.cyl(W,x,(G0+F1-.36)/2,z,.5,F1-.36-G0,'y',far?8:20);
    for(const[dx,dz]of[[-5,-4],[5,-4],[-5,4],[5,4]])k.tube(W,[[x,fork-.2,z],[x+dx*.35,fork+1.6,z+dz*.35],[x+dx,H(x+dx,z+dz)-.15,z+dz]],.2,far?5:10)}
  else for(const x of[-64,-32,0,32,64])for(const z of[-18,18])k.cyl(W,x,(G0+F1-.36)/2,z,.5,F1-.36-G0,'y',20);
  sgn(k,'bgname',['అల్లూరి సీతారామరాజు అంతర్జాతీయ విమానాశ్రయం','ALLURI SITARAMA RAJU INTERNATIONAL AIRPORT'],0,10.6,ZF+.35,38,3.4,0,'#0d3a5c');
  sgn(k,'bgdep',['DEPARTURES · ప్రస్థానం'],-34,F1+3.9,ZF+.3,12,1);sgn(k,'bgdep2',['DEPARTURES · ప్రస్థానం'],34,F1+3.9,ZF+.3,12,1);
  for(const x of[-35,35])sgn(k,'bgarr'+x,['ARRIVALS · ఆగమనం'],x,3.9,ZF+.3,10,.8);
  /* totem at the road entrance */box('cement','#d6d0c4',-52,-28,0,.5,62,65,{r:.05});for(const x of[-48,-32])B.cyl('metal','#c3c8cc',x,0,63.5,.3,3,.3,12);
  sgn(k,'bgtot',['BHOGAPURAM AIRPORT · భోగాపురం విమానాశ్రయం'],-40,3.6,63.7,22,2,0,'#0d3a5c');
  /* ====== road side and landscape ====== */
  if(!far){[['Sedan',-62,F1,33.4],['Yellow plate taxi',-40,F1,33.4],['City bus',-6,F1,33.6],['Compact SUV',34,F1,33.4],['Yellow plate taxi',62,F1,33.4],['Family van',8,F1,36.6]].forEach(([n,x,y,z])=>B.prop(n,x,y+.02,z,0));
    for(const[n,x]of[['City bus',-58],['Passenger auto',-30],['Passenger auto',-26],['Yellow plate taxi',8],['Yellow plate taxi',16],['Mini bus',36],['Police car',64]])B.prop(n,x,.04,34,0);
    for(let x=-70;x<=-4;x+=5.4)B.prop(['Sedan','Hatchback car','Big SUV','Compact SUV'][Math.abs(Math.round(x))%4],x+74,.03,54,PI/2);
    for(let x=-132;x<=132;x+=12){B.prop('Palm tree',x,.02,68,x);if(Math.abs(x)>96)B.prop('Coconut tree',x,.02,20,x)}
    for(let x=-96;x<=96;x+=24)B.prop('Street lamp - decorative',x,.03,45,-PI/2);for(let x=-90;x<=90;x+=4)B.prop('Hedge',x,.02,45.8,0);for(let x=-90;x<=90;x+=9)B.prop('Flower plants - hibiscus',x,.02,71,x);
    for(const e of[-1,1])for(let z=-24;z<=14;z+=9.5)B.prop(z%2?'Neem tree':'Coconut tree',e*(XH+9),.02,z,z+e,{scale:.8});
    for(let x=-60;x<=60;x+=24)B.prop('Street lamp - decorative',x,F1,RZ1-.8,PI/2);for(const x of[-44,-24,16,44])trolley(k,x,F1+.02,28,x)}
  /* ====== apron, control tower, aircraft ====== */
  const gates=[-40,0,40];
  for(let x=-140;x<140;x+=2.4)box('cement','#d93a2f',x,x+1.2,0,.015,ZB-6.2,ZB-6,{r:0,no:'-y'});for(const g of gates){box('cement','#e8b923',g-7.15,g-6.85,0,.02,-92,-46,{r:0,no:'-y'})}
  {const x=-112,z=-44,N=far?8:28;B.cyl('plaster','#eef0ee',x,0,z,3.6,30,2.6,N);for(const y of[8,16,24])B.cyl('metal',BLUE,x,y,z,3.4-y*.03,.35,3.4-y*.03,N);B.cyl('cement','#eef0ee',x,30,z,5,.5,5,N);B.cyl('clear','#7fb0d0',x,30.5,z,3.8,3.2,4.7,far?8:12);B.cyl('cement','#eef0ee',x,33.7,z,5.4,.5,5.4,N);B.cyl('metal','#c63b2e',x,34.2,z,.18,4.5,.08,8);B.bulb(x,38.9,z,.3,{col:'#ff3020'});box('metal','#5b6570',x-.7,x+.7,0,2.6,z+3.5,z+3.65)}
  gates.forEach((g,i)=>{const ax=g-7,az=-62.8;k.shift(0,0,ZB+28,0,()=>bridge(k,far,g,g-4.95,3.42,-45.4));const dz=-45.4+ZB+28;
    if(!s.planes){k.box(acp('#cfd4d8'),g-4.91,4.67,dz,.1,2.5,2,.02);k.box(TM.dk(),g-4.85,4.55,dz,.03,2.1,1,0);return}
    if(far){B.box('plaster','#f4f6f8',ax,3.9,az,4,4,37,{r:0});B.box('plaster','#aab3bf',ax,3,az,34,.4,4,{r:0});B.box('plaster',BLUE,ax,8,az-16,.4,5,4,{r:0})}
    else if(i===1){const v=makeVehicle('Aeroplane');v.setOpen(1,'Doors ▲');v.group.position.set(ax,0,az);v.group.rotation.y=-PI/2;X.add(v.group);X.night(n=>v.setNight(n))}else B.prop('Aeroplane',ax,0,az,-PI/2)});
  if(!far){B.prop('Mini truck',-26,0,-58,PI/2);B.prop('Water tanker',16,0,-62,PI/2,{scale:.85});B.prop('City bus',58,0,-60,PI/2);for(const x of[-52,-12,28])for(let i=0;i<4;i++){k.box(acp('#e9b923'),x+i*.1,.5,ZB-3-i*2,1.4,.1,1.7,.02);k.box(acp('#3a6ea5'),x+i*.1,1.5,ZB-3-i*2,1.4,.06,1.7,.02);for(const e of[-.66,.66])for(const q of[-.82,.82])k.box(St,x+i*.1+e,1,ZB-3-i*2+q,.05,1,.05,0);B.prop('Suitcase',x+i*.1,.56,ZB-3-i*2,i)}}
  /* ================= INSIDE ================= */
  if(!far){
    const gr=granite(),ceil=acp('#e6e8e4'),slab=(x0,x1,z0,z1)=>{if(x1-x0<.05||z1-z0<.05)return;flat(k,gr,x0,x1,z0,z1,F1+.004);flat(k,ceil,x0,x1,z0,z1,F1-.36,1,-1);box('cement','#d3d0c8',x0,x1,F1-.355,F1-.004,z0,z1,{r:0,no:'+y -y'})};
    flat(k,gr,-XH+.2,XH-.2,ZB+.2,ZF-.1,G0+.004);
    /* upper floor with openings for the escalators, lifts and arrival stairs */
    const holes=[[-37.3,-31.6,9.9,19.2],[32.6,38.3,9.9,19.2],[-49.1,-46.9,2.9,5.1],[46.9,49.1,2.9,5.1],[-72.6,-63.3,ZB+.1,-27],[63.3,72.6,ZB+.1,-27]];
    const xs=[...new Set([-XH,XH,...holes.flatMap(h=>[h[0],h[1]])])].sort((a,b)=>a-b);
    for(let i=0;i<xs.length-1;i++){const a=xs[i],b=xs[i+1],m=(a+b)/2,cut=holes.filter(h=>m>h[0]&&m<h[1]).sort((p,q)=>p[2]-q[2]);let z=ZB+.1;for(const h of cut){slab(a,b,z,h[2]);z=h[3]}slab(a,b,z,ZF-.1)}
    const rail=pts=>glassRail(k,pts.map(([x,z])=>[x,F1,z]),1.15,{step:1.6});
    /* departures <-> arrivals hall */for(const[ex,sx,a,b]of[[-35.9,-32.9,-37.3,-31.6],[34.1,37.1,32.6,38.3]]){k.shift(ex,G0,19,PI/2,()=>escalator(k,RISE));k.shift(sx,G0,19,PI/2,()=>stair(k,RISE,2.0,{rails:[-.95,.95]}));rail([[a,9.9],[a,19.2],[b,19.2],[b,9.9]])}
    for(const x of[-48,48]){k.shift(x,0,4,0,()=>lift(k,G0,F1+3,[G0,F1],[BLUE]))}
    /* arrival stairs at each end: top faces the gates, bottom toward the end wall */
    for(const e of[-1,1]){k.shift(e*72,G0,-28.3,e>0?PI:0,()=>escalator(k,RISE));k.shift(e*72,G0,-30.6,e>0?PI:0,()=>stair(k,RISE,2.0,{rails:[-.95,.95]}));
      rail([[e*63.3,-27],[e*72.6,-27],[e*72.6,ZB+.3]]);sgn(k,'bgdown'+e,['BAGGAGE CLAIM ↓  సామాను'],e*60,F1+2.9,-29.5,5,.6,e>0?PI/2:-PI/2,'#10161f','#ffd22e')}
    /* ceiling lights under the slab */for(let x=-72;x<=72;x+=8)for(const z of[-22,-14,-6,2,22]){if(Math.abs(Math.abs(x)-48)<3&&z===2)continue;k.box(lit('#fff6e4',.9),x,F1-.375,z,2.6,.02,.55,0)}
    /* hanging lamps in the departures hall */if(roofOn)for(let x=-72;x<=72;x+=9)for(const z of[-24,-8,8]){const y=F1+6.4;k.cyl(St,x,(y+H(x,z))/2,z,.02,H(x,z)-y,'y',6);k.cyl(TM.dk(),x,y+.08,z,.55,.14,'y',16);k.cyl(lit('#fff6e4',1),x,y,z,.48,.04,'y',16)}
    /* ---- departures ---- */
    for(const[ci,cx]of[-21,0,21].entries()){B.at(0,F1-G0,0,0,()=>k.shift(0,F1-G0,0,0,()=>{for(let i=0;i<7;i++)counter(B,k,cx-7.3+i*2.3,4,ci*7+i+1,ci===2?'INTERNATIONAL':undefined);queue(k,cx-7.6,cx+7.6,6.2,3)}));
      k.box(W,cx,F1+1.6,1.6,16.4,3.2,.2,.02);sgn(k,'bghall'+ci,['CHECK-IN '+'ABC'[ci]+' · చెక్ ఇన్'],cx,F1+3.7,1.75,7,.7);k.box(St,cx,F1+.25,2.3,16,.34,.6,.02);k.box(TM.rub(),cx,F1+.43,2.3,16,.03,.5,0);for(let x=-7;x<7;x+=3.3)B.prop('Suitcase',cx+x,F1+.45,2.3,x)}
    for(const x of[-10.5,10.5]){k.box(St,x,F1+1.3,18,.14,2.6,.14,.02);sgn(k,'bgfids',['DEPARTURES  ప్రస్థానం','6E 217   HYDERABAD    06:40   ON TIME','AI 452   DELHI        08:15   BOARDING','6E 884   BENGALURU    09:05   ON TIME','IX 683   SINGAPORE    11:45   ON TIME','6E 531   CHENNAI      12:10   ON TIME'],x,F1+3.7,18.08,5,2.4,0,'#0b111c','#ffd867',.8)}
    for(const x of[-61,-59,-57,57,59,61]){k.box(acp('#e9edf0'),x,F1+.75,14,.62,1.5,.45,.08);k.box(lit('#2b8cff',.7),x,F1+1.2,14.235,.42,.34,.01,0);k.box(acp(BLUE),x,F1+1.58,14,.66,.18,.5,.04)}
    for(const x of[-59,59])sgn(k,'bgself'+x,['SELF CHECK-IN · BAG DROP'],x,F1+2.4,14,4.4,.5);
    for(const x of[-70,-52,-44,44,52,70])for(const z of[18,21])bench(k,x,F1,z,z>19?PI:0);for(const x of[-66,-27,27,66])bins(k,x,F1,23,0);
    for(const x of[-44,-26,-14,14,26,44])B.prop('Pot - cement planter',x,F1,24,x);for(const x of[-42,-8,8,42])trolley(k,x,F1,22,PI/2+x);
    /* security across the hall: four lanes, glass screens to both walls */
    for(const x of[-13,-6,1,8])security(B,k,x,-9,F1);
    for(const[a,b]of[[-XH+.3,-14.8],[14.8,XH-.3]]){k.add(new T.PlaneGeometry(b-a,2.6),glassM(),[(a+b)/2,F1+1.35,-9]);for(let i=0,n=Math.round((b-a)/2.6);i<=n;i++)k.box(St,a+(b-a)*i/n,F1+1.35,-9,.07,2.7,.07,0);k.box(St,(a+b)/2,F1+2.68,-9,b-a,.07,.09,0)}
    sgn(k,'bgsec',['SECURITY CHECK · భద్రతా తనిఖీ'],0,F1+3.6,-8.9,11,.9);for(const x of[-4.5,4.5])k.box(St,x,F1+5.2,-8.9,.04,2.4,.04,0);
    /* lounge facing the apron */for(const x of[-54,-48,-36,-30,-24,-12,-6,6,12,24,30,36,48,54])for(const z of[-23,-20])bench(k,x,F1,z,z<-21?PI:0);
    for(const x of[-60,-18,18,60])B.prop('Pot - cement planter',x,F1,-21,x);for(const x of[-42,42])bins(k,x,F1,-21,0);
    for(const x of[-42,42])for(const d of[0,PI])sgn(k,'bgtv',['← GATE 1 · GATE 2 · GATE 3 →','BOARDING  బోర్డింగ్'],x,F1+3.4,-18+(d?-.06:.06),4.6,1.1,d,'#0b111c','#ffd867',.8);for(const x of[-42,42])k.box(St,x,F1+4.8,-18,.05,1.7,.05,0);
    /* shops and food court */for(const[x,n,c,t]of[[-30,'ARAKU COFFEE · అరకు కాఫీ','#4a2a17','Tea glass with tea'],[30,'ETIKOPPAKA TOYS · ఏటికొప్పాక','#8a2f1a','Water bottle']]){k.box(acp(c),x,F1+.55,-13,7,1.1,.9,.05);k.box(St,x,F1+1.13,-13,7.2,.06,1.1,.02);k.box(acp('#d8cbb4'),x,F1+1.4,-10.6,7,2.8,.3,.03);sgn(k,'bgshop'+x,[n],x,F1+3.2,-13,6,.7,PI,c,'#ffe9c2');for(const e of[-3.4,3.4])k.box(St,x+e,F1+1.6,-13,.08,3.2,.08,0);
      for(let i=0;i<10;i++)B.prop(t,x-3+i*.65,F1+1.16,-13,i);for(let i=0;i<8;i++)B.prop('Water bottle',x-3+i*.8,F1+1.6,-10.85,i);B.prop('Office chair',x,F1,-12,0)}
    for(const x of[18,21.5,-18,-21.5]){B.prop('Dining table',x,F1,-14,PI/2,{scale:.8});for(const[dx,dz,r]of[[-.85,0,PI/2],[.85,0,-PI/2],[0,.85,PI],[0,-.85,0]])B.prop('Plastic chair',x+dx,F1,-14+dz,r)}
    /* toilets at both ends of the lounge */for(const e of[-1,1])for(const[i,t]of[[0,'GENTS · పురుషులు'],[1,'LADIES · స్త్రీలు']]){const a=e>0?XH-9+i*4.4:-XH+.3+i*4.4,b=a+4.2,m=(a+b)/2;room(B,{type:'bath',x0:a,x1:b,z0:-20,z1:-14,y:F1+.01,h:2.9,lit:true,plain:true,doors:[{side:'f',at:m,w:.95,h:2.15}]});
      for(const[p,q]of[[a-.1,m-.48],[m+.48,b+.1]])box('plaster','#dfe3e6',p,q,F1,F1+3,-14,-13.85,{r:0});box('plaster','#dfe3e6',m-.48,m+.48,F1+2.16,F1+3,-14,-13.85,{r:0});sgn(k,'bgwc'+i,[t],m,F1+2.55,-13.82,1.7,.4)}
    /* solid sides and back around each toilet block */for(const e of[-1,1]){const x0=e>0?XH-9.15:-XH+.15,x1=e>0?XH-.15:-XH+9.15;for(const x of[x0,x1])box('plaster','#dfe3e6',x-.07,x+.07,F1,F1+3,-20.1,-13.9,{r:0});box('plaster','#dfe3e6',x0,x1,F1,F1+3,-20.2,-20.05,{r:0});box('cement','#c9cdd0',x0-.1,x1+.1,F1+3,F1+3.12,-20.25,-13.8,{r:.02})}
    /* arrival corridor along the apron glass, a door at every gate */
    {let a=-63.3;for(const g of[...gates,63.3]){const gw=g===63.3?0:1.4,b=g-gw;const n=Math.max(1,Math.round((b-a)/2.2));k.add(new T.PlaneGeometry(b-a,2.6),glassM(),[(a+b)/2,F1+1.35,-27]);for(let i=0;i<=n;i++)k.box(St,a+(b-a)*i/n,F1+1.35,-27,.06,2.7,.08,0);k.box(St,(a+b)/2,F1+2.68,-27,b-a,.08,.1,0);a=g+gw}
      for(const e of[-1,1]){k.add(new T.PlaneGeometry(XH-72.9,2.6),glassM(),[e*(72.6+(XH-72.9)/2),F1+1.35,-27]);}
      gates.forEach((g,i)=>{k.box(St,g,F1+2.68,-27,2.8,.14,.14,0);sgn(k,'bggate'+i,['GATE '+(i+1)+' · గేట్'],g,F1+3.3,-26.94,3.4,.75);k.box(acp('#2b3440'),g+2.6,F1+.55,-25.6,1.2,1.1,.6,.05);B.prop('Desktop computer',g+2.6,F1+1.12,-25.6,PI,{scale:.7});queue&&k.cyl(St,g-1.6,F1+.5,-25.6,.03,1,'y',8)})}
    /* ---- arrivals hall ---- */
    for(const[i,x]of[-44,-22,0,22,44].entries())carousel(B,k,x,-14,i+1);
    for(const x of[-33,-11,11,33])for(let i=0;i<3;i++)trolley(k,x+i*.55,G0,-6,PI/2);
    k.box(W,0,(G0+F1-.36)/2,-22,100,F1-.36-G0,.3,0);for(const x of[-30,0,30])sgn(k,'bgtoi'+x,['BAGGAGE CLAIM · సామాను'],x,3.6,-21.8,9,.8,0,'#10161f','#ffd22e');
    for(const x of[-35,35]){k.box(acp('#d7dade'),x*1.75,G0+.55,12,1,1.1,5,.05);sgn(k,'bgtaxi',['PREPAID TAXI · ప్రీపెయిడ్ టాక్సీ'],x*1.75,G0+2.8,12,4.6,.7,x<0?PI/2:-PI/2,'#e8b923','#111111',.3)}
    for(const x of[-60,-12,12,60])for(const z of[16,19])bench(k,x,G0,z,z>17?PI:0);for(const x of[-42,-28,28,42])B.prop('Pot - cement planter',x,G0,23,x);for(const x of[-56,56])bins(k,x,G0,23,0);
    for(const x of[-6,6]){B.prop('Flower plants - marigold',x,G0,10,x);B.prop('Ashoka tree',x*1.6,G0,10,x,{scale:.45})}}
  k.done(G);X.add(G);
  if(!far){const L=[];for(const[x,y,z]of[[-48,F1+5,6],[0,F1+5,6],[48,F1+5,6],[-30,F1+5,-18],[30,F1+5,-18],[0,3.8,8]]){const l=new T.PointLight('#ffe6bd',420,60,1.7);l.position.set(x,y,z);l.visible=false;X.add(l);L.push(l)}X.night(n=>L.forEach(l=>l.visible=!!n))}
  return{info:'New airport: flying-fish roof, two-level terminal, upper departure road, 3 gates with air bridges, control tower',plot:[300,170],view:{az:28,el:20,zoom:1}}});
