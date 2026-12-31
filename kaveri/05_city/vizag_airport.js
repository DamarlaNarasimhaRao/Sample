/* Visakhapatnam airport, old city terminal (civil enclave, used until August 2026).
   Shape follows the public photo "Vizag airport terminal full view" (Wikimedia Commons): arched middle roof with a blue edge,
   flat wings, long entrance canopy. Inside is a working layout, NOT a survey of the real floor plan.
   Metres, y up, front (road) = +z, aircraft side = -z. Ground floor 0.45, upper floor 5.6.
   Way out: road > canopy > doors > check-in > escalator or stair > security > lounge > gate > air bridge > aircraft.
   Way in: aircraft > air bridge > arrival corridor > escalator or stair > baggage belts > exit doors > road. */
import {T,mat} from '../00_core/ricks_style_kit.js';
import {set} from '../00_core/housekit.js';
import {thing,PI} from '../00_core/kitx.js';
import {Mk,TM} from '../06_metro/metrotrain.js';
import {escalator,acp,lit,board,fnt,glassM,granite,flat,facing,glassRail,stair,lift,bench,bins} from '../06_metro/metrostation.js';
import {room} from '../04_houses/rooms.js';
import {makeVehicle} from '../02_vehicles/vehicles.js';

const G0=.45,F1=5.6,RISE=F1-G0,WING=11,EAVE=11.5,CROWN=16.6,XC=40,XW=72,ZF=20,ZB=-28,ZM=-6;
const WHITE='#e9ebe8',GREY='#c3c8cc',BLUE='#1d3f8f';
const arch=x=>Math.abs(x)>=XC?EAVE:EAVE+(CROWN-EAVE)*(1-(x/XC)**2);
const P=(c)=>mat.paint(c);
/* blue airport board with white lettering */
export const sgn=(k,key,lines,x,y,z,w,h,ry=0,bg=BLUE,fg='#ffffff',em=.45)=>{const W=1024,H=Math.max(48,Math.round(W*h/w));facing(k,board('ap'+key,W,H,g=>{g.fillStyle=bg;g.fillRect(0,0,W,H);const n=lines.length;lines.forEach((t,i)=>fnt(g,t,H/n*.68,W/2,H*(i+.5)/n,fg,'center',W*.94))},em),x,y,z,w,h,ry);k.shift(x,y,z,ry,()=>k.box(TM.dk(),0,0,-.04,w+.08,h+.08,.06,.01))};
/* glass wall from x0 to x1 at depth z, its head following top(x); gaps = [x centre, width] left open up to 3 m */
export function curtain(k,x0,x1,z,y0,top,gaps=[],o={}){const fr=acp(o.frame??'#39414b'),gl=o.glass??glassM(),step=o.step??2,n=Math.round((x1-x0)/step),w=(x1-x0)/n;
  for(let i=0;i<=n;i++){const x=x0+i*w,h=top(x)-y0;if(h>0.2&&!gaps.some(([g,gw])=>Math.abs(x-g)<gw/2-.05))k.box(fr,x,y0+h/2,z,.09,h,.16,0);else if(h>3.2)k.box(fr,x,y0+3+(h-3)/2,z,.09,h-3,.16,0)}
  for(let i=0;i<n;i++){const a=x0+i*w,b=a+w,m=(a+b)/2,gap=gaps.some(([g,gw])=>Math.abs(m-g)<gw/2),lo=gap?y0+3:y0,ta=top(a),tb=top(b);if(Math.min(ta,tb)<=lo)continue;
    const s=new T.Shape();s.moveTo(a,lo);s.lineTo(b,lo);s.lineTo(b,tb);s.lineTo(a,ta);s.closePath();k.add(new T.ShapeGeometry(s),gl,[0,0,z]);
    for(let y=y0+3;y<Math.min(ta,tb)-.3;y+=2.6)k.box(fr,m,y,z,w,.08,.14,0)}}
/* sliding glass doors, both leaves slid half open: a clear way through */
export function doors(k,x,z,w=5,y=G0){const fr=acp('#aab4bd');k.box(fr,x,y+3.05,z,w+.3,.22,.3,.02);k.box(TM.dk(),x,y+.012,z,w,.02,.5,0);k.box(lit('#35e06a',1),x,y+3.05,z+.16,.12,.07,.02,0);
  for(const e of[-1,1]){k.box(fr,x+e*(w/2+.06),y+1.5,z,.12,3,.22,.01);const c=x+e*(w/2-w*.11);k.add(new T.PlaneGeometry(w*.22,2.9),glassM(),[c,y+1.47,z]);for(const q of[-1,1])k.box(fr,c+q*w*.11,y+1.47,z,.06,2.9,.07,0);k.box(fr,c,y+2.9,z,w*.22,.07,.07,0);k.box(fr,c,y+.06,z,w*.22,.1,.07,0);k.box(TM.st(),c-e*w*.08,y+1.1,z+.06,.04,.5,.04,.01)}}
/* check-in counter, passenger side +z, staff side -z */
export function counter(B,k,x,z,n,label='DOMESTIC  6E · AI · IX'){const w=1.35;k.box(acp('#d7dade'),x,G0+.52,z,w,1.04,.62,.04);k.box(acp('#2b3440'),x,G0+1.09,z+.05,w+.04,.07,.76,.02);k.box(P(BLUE),x,G0+.5,z+.325,w-.16,.6,.02,0);
  /* baggage scale beside it, belt going back */k.box(TM.st(),x+.93,G0+.17,z+.05,.46,.34,.74,.02);k.box(TM.rub(),x+.93,G0+.35,z+.05,.4,.03,.7,0);k.box(TM.rub(),x+.93,G0+.35,z-.9,.4,.04,1.1,0);k.box(TM.st(),x+.93,G0+.17,z-.9,.46,.32,1.12,.02);
  sgn(k,'cn'+n+label,['COUNTER '+n,label],x,G0+2.75,z,1.5,.55);k.box(TM.st(),x,G0+2.0,z-.28,.05,.95,.05,0);
  B.prop('Desktop computer',x-.2,G0+1.12,z-.12,PI,{scale:.75});B.prop('Office chair',x-.15,G0,z-.78,0)}
/* queue posts with blue tape */
export function queue(k,x0,x1,z0,rows){for(let r=0;r<=rows;r++){const z=z0+r*1.15,a=r%2?x0+1.4:x0,b=r%2?x1:x1-1.4,n=Math.round((b-a)/2);for(let i=0;i<=n;i++){const x=a+(b-a)*i/n;k.cyl(TM.st(),x,G0+.5,z,.03,1,'y',8);k.cyl(TM.dk(),x,G0+.02,z,.17,.04,'y',14);if(i)k.box(P('#1f4fb0'),x-(b-a)/n/2,G0+.93,z,(b-a)/n,.05,.012,0)}}}
/* X-ray baggage scanner along z, walk-through metal detector beside it */
export function security(B,k,x,z,y){k.box(acp('#cfd4d8'),x,y+.9,z,1.25,1.15,1.7,.12);k.box(TM.rub(),x,y+.75,z,.8,.55,1.72,0);k.box(TM.dk(),x,y+.45,z,.75,.08,4.2,.02);for(const e of[-1.7,1.7]){k.box(TM.st(),x,y+.22,z+e,.8,.44,.8,.02);for(let i=-3;i<=3;i++)k.cyl(TM.st(),x,y+.5,z+e+i*.1,.035,.72,'x',8)}
  B.prop('Desktop computer',x-1.05,y+.78,z,PI/2,{scale:.7});k.box(acp('#cfd4d8'),x-1.05,y+.38,z,.55,.76,.9,.03);
  for(const e of[-.45,.45])k.box(acp('#e2e6e8'),x+1.7+e,y+1.1,z,.14,2.2,.55,.03);k.box(acp('#e2e6e8'),x+1.7,y+2.26,z,1.04,.16,.55,.03);k.box(lit('#35e06a',1.1),x+1.7,y+2.28,z+.29,.3,.06,.01,0);
  /* frisking booth with curtain */for(const e of[-.8,.8])k.box(acp('#8fa0b2'),x+3.4+e,y+1.05,z,.07,2.1,1.5,.01);k.box(P('#27528f'),x+3.4,y+1.15,z-.74,1.55,1.8,.05,.01);k.box(TM.st(),x+3.4,y+.09,z,.55,.18,.55,.02)}
/* oval baggage belt with bags */
export function carousel(B,k,x,z,n){const R=1.7,L=4.4,path=(r,h)=>{const q=[];for(let i=0;i<=12;i++){const a=-PI/2+i*PI/12;q.push([x+L/2+Math.cos(a)*r,h,z+Math.sin(a)*r])}for(let i=0;i<=12;i++){const a=PI/2+i*PI/12;q.push([x-L/2+Math.cos(a)*r,h,z+Math.sin(a)*r])}q.push(q[0]);return q};
  const shape=r=>{const s=new T.Shape();s.moveTo(-L/2,-r);s.lineTo(L/2,-r);s.absarc(L/2,0,r,-PI/2,PI/2);s.lineTo(-L/2,r);s.absarc(-L/2,0,r,PI/2,PI*1.5);return s};
  const ring=(a,b,h,y,m)=>{const s=shape(a);s.holes.push(shape(b));k.ext(m,s,h,{at:[x,y,z],rot:[-PI/2,0,0]})};
  ring(R,R-.75,.4,G0,acp('#aeb6bd'));ring(R-.04,R-.71,.06,G0+.4,TM.rub());ring(R-.75,R-.9,.62,G0,TM.st());
  const s=shape(R-.9);k.ext(acp('#56606c'),s,.12,{at:[x,G0+.55,z],rot:[-PI/2,0,0]});
  k.tube(TM.st(),path(R+.03,G0+.45),.035,8,120);
  k.box(TM.st(),x,G0+1.6,z,.12,2,.12,.02);for(const e of[-1,1])sgn(k,'bl'+n,['BELT '+n,['HYDERABAD','DELHI','BENGALURU'][(n-1)%3]+'  సామాను'],x,G0+2.9,z+e*.08,2.4,.75,e>0?0:PI,'#10161f','#ffd22e');
  const pts=path(R-.38,G0+.46);for(let i=1;i<pts.length-1;i+=3){const p=pts[i],q=pts[i+1];B.prop('Suitcase',p[0],p[1],p[2],Math.atan2(-(q[2]-p[2]),q[0]-p[0])+B.rnd(-.25,.25),{scale:B.rnd(.85,1.05)})}}
/* luggage trolley */
export function trolley(k,x,y,z,ry){k.shift(x,y,z,ry,()=>{const S=TM.st();for(const e of[-.28,.28]){k.tube(S,[[-.45,.12,e],[.4,.12,e],[.45,.2,e],[.42,1.0,e]],.018,6);k.cyl(TM.rub(),-.38,.07,e,.07,.045,'z',12);k.cyl(TM.rub(),.36,.07,e,.07,.045,'z',12)}k.box(S,-.03,.14,0,.82,.02,.56,0);k.box(S,.38,.55,0,.03,.4,.56,0);k.tube(P('#1f4fb0'),[[.42,1.0,-.28],[.42,1.0,.28]],.03,8)})}
/* air bridge: from the building (gx,F1,ZB) to the aircraft door (dx,dy,dz). Closed tunnel you can walk through. */
export function bridge(k,far,gx,dx,dy,dz){const pts=[[gx,F1,ZB],[gx,F1,ZB-3.2],[dx+4.2,dy+.35,dz],[dx,dy,dz]],W=acp('#e3e6e4'),R=acp('#7d868e');
  const seg=(a,b,glass)=>{const u=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],L=Math.hypot(u[0],u[2]),ry=Math.atan2(-u[2],u[0]),sl=Math.atan2(u[1],L),len=Math.hypot(L,u[1]);
    k.shift(a[0],a[1],a[2],ry,()=>{const box=(m,x,y,z,w,h,d)=>k.box(m,Math.cos(sl)*x-Math.sin(sl)*y,Math.sin(sl)*x+Math.cos(sl)*y,z,w,h,d,.01,[0,0,sl]);
      box(TM.dk(),len/2,-.09,0,len,.18,2.0);box(W,len/2,2.55,0,len,.16,2.1);box(R,len/2,2.68,0,len,.1,2.2);
      for(const e of[-1,1]){box(W,len/2,.45,e*1.0,len,.9,.08);box(W,len/2,2.22,e*1.0,len,.5,.08);const g=new T.PlaneGeometry(len,1.1);g.translate(len/2,1.42,0);g.rotateZ(sl);k.add(g,glassM(),[0,0,e*1.0]);for(let x=0;x<=len+.01;x+=len/Math.max(1,Math.round(len/1.3)))box(W,x,1.42,e*1.0,.1,1.12,.1)}
      if(!far){box(lit('#fff6e4',1),len/2,2.46,0,len-.4,.02,.25);for(const e of[-.9,.9])box(TM.st(),len/2,1.0,e,len-.3,.05,.05)}})};
  /* each length stops short of a turning joint, so no wall crosses the way */
  const cut=(a,b,d)=>{const L=Math.hypot(b[0]-a[0],b[2]-a[2]),t=d/L;return a.map((v,i)=>v+(b[i]-v)*t)};
  for(let i=0;i<pts.length-1;i++){const a=pts[i],b=pts[i+1];seg(i?cut(a,b,1.15):a,i<pts.length-2?cut(b,a,1.15):b)}
  /* round turning joints: floor, roof, and a curved side wall only where no tunnel joins */for(const n of[1,2]){const p=pts[n],ends=[pts[n-1],pts[n+1]].map(q=>Math.atan2(q[0]-p[0],q[2]-p[2]));k.cyl(TM.dk(),p[0],p[1]-.09,p[2],1.5,.17,'y',24);k.cyl(W,p[0],p[1]+2.58,p[2],1.5,.2,'y',24);k.cyl(R,p[0],p[1]+2.72,p[2],1.6,.1,'y',24);
    for(let i=0;i<24;i++){const a=i*PI/12;if(ends.some(e=>Math.abs(Math.atan2(Math.sin(a-e),Math.cos(a-e)))<.85))continue;const x=p[0]+Math.sin(a)*1.42,z=p[2]+Math.cos(a)*1.42;k.box(W,x,p[1]+.45,z,.38,.9,.07,.01,[0,a,0]);k.box(W,x,p[1]+2.25,z,.38,.5,.07,.01,[0,a,0]);k.add(new T.PlaneGeometry(.38,1.1),glassM(),[x,p[1]+1.45,z],[0,a,0])}}
  /* bellows against the aircraft, drive legs and wheels */for(let i=0;i<4;i++)for(const[y,z,h,d]of[[1.25,-1.08,2.6,.14],[1.25,1.08,2.6,.14],[2.55,0,.14,2.3]])k.box(TM.rub(),dx+.12+i*.16,dy+y,dz+z,.11,h,d,.02);
  const[cx,cy]=[dx+4.2,dy+.35];for(const e of[-1,1]){k.box(acp('#c9b037'),cx,cy/2,dz+e*1.25,.3,cy,.3,.03);k.cyl(TM.rub(),cx,.5,dz+e*1.55,.5,.4,'z',20)}k.box(acp('#c9b037'),cx,.6,dz,.5,.35,3.1,.05);
  k.box(acp('#8a939b'),gx,(F1-.2)/2,ZB-3.2,.6,F1-.2,.6,.05)}

thing('Vizag airport terminal - old city','City places',{open:set.yes('Roof lifted off (see inside)',false),planes:set.yes('Aircraft and air bridges',true)},(B,s,X)=>{
  const far=X.far,k=new Mk(),G=new T.Group(),roofOn=!s.open;
  const box=(kind,col,x0,x1,y0,y1,z0,z1,o)=>B.box(kind,col,(x0+x1)/2,(y0+y1)/2,(z0+z1)/2,x1-x0,y1-y0,z1-z0,o);
  /* ====== ground: apron, forecourt, road, plinth ====== */
  box('cement','#8d9093',-92,92,-.3,0,-86,ZB,{r:0});box('cement','#c9c2b4',-92,92,-.3,.04,ZB,32,{r:0});box('cement','#3f4145',-92,92,-.3,.02,32,44,{r:0});box('cement','#55575a',-92,92,-.3,.01,44,62,{r:0});
  box('cement','#d6d0c4',-XW-.6,XW+.6,0,G0-.02,ZB-.4,ZF+.4,{r:.05});
  for(const x of[-44,-28,-10,14,28,44]){B.box('cement','#cfc8ba',x,.14,23.3,6,.28,1.0,{r:.03});B.box('cement','#d6d0c4',x,.21,21.9,6,.42,1.8,{r:.03})}
  /* ====== walls ====== */
  const win=(at,y,w,h)=>({s:at,y,w,h,draw:B=>{const t=-.14;for(const[x,yy,ww,hh]of[[0,.04,w,.08],[0,h-.04,w,.08],[-w/2+.04,h/2,.08,h],[w/2-.04,h/2,.08,h],[0,h/2,.06,h]])B.box('metal','#4a535e',x,yy,t,ww,hh,.08,{r:0});B.quad('clear','#9fc4d6',[-w/2,0,t],[w/2,0,t],[w/2,h,t],[-w/2,h,t]);B.box('cement','#f4f2ec',0,-.05,0,w+.2,.1,.24,{r:.02})}});
  const door=(at,w=1.6,h=2.6,y=0)=>({s:at,y,w,h,draw:B=>{for(const e of[-1,1]){B.box('metal','#5b6570',e*(w/2-.04),h/2,-.12,.08,h,.1,{r:0});B.box('metal','#8a97a4',e*(w/2-.08),h/2,-.12-w/4,.06,h-.1,w/2-.1,{r:0})}B.box('metal','#5b6570',0,h-.04,-.12,w,.08,.1,{r:0})}});
  const run=(x0,z0,x1,z1,y1,ops,col=WHITE)=>B.wall('plaster',col,x0,z0,x1,z1,G0,y1,ops,{back:true,top:true,inside:'#eeebe2',t:.3});
  const two=(L,n)=>Array.from({length:n},(_,i)=>[win((i+.5)*L/n,1.1,2.4,2.0),win((i+.5)*L/n,F1-G0+1.1,2.4,2.0)]).flat();
  /* wing fronts */run(-XW,ZF,-XC,ZF,WING,two(32,6));run(XC,ZF,XW,ZF,WING,two(32,6));
  /* right end: baggage hall side */run(XW,ZF,XW,ZB,WING,[...two(48,8).filter(o=>!(o.y<2&&o.s>20&&o.s<26)),door(23)]);
  /* left end */run(-XW,ZB,-XW,ZF,WING,[...two(48,8).filter(o=>!(o.y<2&&o.s>20&&o.s<26)),door(23)]);
  /* back wall (aircraft side), walked right to left so s = 72 - x. Gate doors upstairs, service doors below */
  const gates=[-37,3,43],back=[];for(let i=0;i<24;i++){const x=XW-3-i*6,sv=Math.abs(x+57)<3||Math.abs(x-57)<3||Math.abs(x+15)<3,gt=gates.some(g=>Math.abs(x-g)<4);if(sv)back.push(door(XW-x,2.6,2.8));else back.push(win(XW-x,1.3,3,1.7));if(!gt)back.push(win(XW-x,F1-G0+.9,3.6,2.3))}
  for(const g of gates)back.push(door(XW-g,2.2,2.55,F1-G0));
  run(XW,ZB,-XW,ZB,WING,back);
  for(const g of gates)box('cement','#c9cdd0',g-1.1,g+1.1,F1-.36,F1,ZB-.05,ZB+.35,{r:0});
  for(const x of[-57,-15,57])B.box('cement','#cfc8ba',x,.14,ZB-.75,3.2,.28,.8,{r:.03});for(const e of[-1,1])B.box('cement','#cfc8ba',e*(XW+.75),.14,-3,.8,.28,2.4,{r:.03});
  /* ====== front glass, middle ====== */
  curtain(k,-XC,XC,ZF,G0,x=>arch(x)-.15,[[-28,5],[-10,5],[14,5],[28,5]],{glass:new T.MeshPhysicalMaterial({color:'#2f4a66',roughness:.08,metalness:.2,transparent:true,opacity:.5,envMapIntensity:1.3,side:T.DoubleSide,depthWrite:false})});
  for(const x of[-28,-10,14,28])doors(k,x,ZF);
  /* the arch end above the back wall is glazed too */curtain(k,-XC,XC,ZB,WING,x=>arch(x)-.1);
  /* ====== roof ====== */
  const under=new T.MeshStandardMaterial({color:'#e8e9e4',roughness:.8,emissive:'#8f8d86',emissiveIntensity:.55});
  if(roofOn){const N=far?12:48,q=(kind,col,x0,x1,dy,z0,z1,up)=>{const a=[x0,arch(x0)+dy,z1],b=[x1,arch(x1)+dy,z1],c=[x1,arch(x1)+dy,z0],d=[x0,arch(x0)+dy,z0];up?B.quad(kind,col,a,b,c,d):B.quad(kind,col,d,c,b,a)};
    for(let i=0;i<N;i++){const a=-XC+i*2*XC/N,b=a+2*XC/N;q('sheet','#cfd5da',a,b,.45,ZB-.6,ZF+1.6,true);{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([a,arch(a),ZB-.6,b,arch(b),ZB-.6,b,arch(b),ZF+1.6,a,arch(a),ZB-.6,b,arch(b),ZF+1.6,a,arch(a),ZF+1.6],3));g.computeVertexNormals();k.add(g,under)}
      for(const[z,f]of[[ZF+1.6,1],[ZB-.6,-1]]){const v=[[a,arch(a)-.25,z],[b,arch(b)-.25,z],[b,arch(b)+.75,z],[a,arch(a)+.75,z]];B.quad('metal',BLUE,...(f>0?v:[v[1],v[0],v[3],v[2]]));B.pipe('metal','#eef1f3',[[a,arch(a)+.78,z],[b,arch(b)+.78,z]],.06,5)}
      if(!far)B.pipe('metal','#aab3bc',[[a,arch(a)+.5,ZB-.5],[a,arch(a)+.5,ZF+1.5]],.035,4)}
    if(!far)for(let x=-36;x<=36;x+=12){k.tube(TM.st(),[[x-5.9,arch(x-5.9)-.35,ZF-.6],[x,arch(x)-.35,ZF-.6],[x+5.9,arch(x+5.9)-.35,ZF-.6]],.09,8)}
    for(const e of[-1,1]){const x0=e>0?XC:-XW-1.4,x1=e>0?XW+1.4:-XC;box('sheet','#cfd5da',x0,x1,WING,WING+.25,ZB-.6,ZF+1.4,{r:.02});box('metal',BLUE,x0,x1,WING-.1,WING+.6,ZF+1.4,ZF+1.6);box('metal',BLUE,x0,x1,WING-.1,WING+.6,ZB-.8,ZB-.6);box('metal',BLUE,e>0?x1:x0-.2,e>0?x1+.2:x0,WING-.1,WING+.6,ZB-.8,ZF+1.6);
      /* gable strip between wing roof and arch */box('plaster',WHITE,e*XC-.15,e*XC+.15,WING,EAVE+.45,ZB,ZF,{r:0});
      for(let x=XC+6;x<XW-3;x+=7){box('metal','#d9dcd8',e*x-1.4,e*x+1.4,WING+.25,WING+1.35,-18,-15.6,{r:.08});if(!far)k.cyl(TM.dk(),e*x,WING+1.37,-16.8,.7,.05,'y',18)}}}
  else for(const e of[-1,1])box('plaster',WHITE,e*XC-.15,e*XC+.15,WING-.4,WING,ZB,ZM,{r:0});
  /* ====== entrance canopy ====== */
  box('metal','#f3f4f1',-56,56,5.65,6.35,ZF+.1,30,{r:.08});box('metal',BLUE,-56.1,56.1,6.35,6.55,29.7,30.1,{r:.03});
  for(let x=-54;x<=54;x+=9){B.cyl('metal','#e8eaec',x,0,29,.18,5.65,.18,far?6:16);if(!far){B.cyl('metal','#8a939b',x,0,29,.3,.35,.24,12);if(x<54)for(const z of[23,27]){B.pipe('metal','#8a939b',[[x+4.5,5.68,z],[x+4.5,6.25,z]],.015,5);B.bulb(x+4.5,5.6,z,.12,{light:false})}}}
  sgn(k,'canopy',['విశాఖపట్నం విమానాశ్రయం  ·  VISAKHAPATNAM AIRPORT'],0,6.0,30.03,44,.66,0,'#f3f4f1','#14306e',.1);
  for(const[x,t]of[[-28,'DEPARTURES · ప్రస్థానం'],[28,'ARRIVALS · ఆగమనం']])sgn(k,'way'+x,[t],x,5.15,29.2,10,.75);
  for(const e of[-1,1])sgn(k,'main'+e,['విశాఖపట్నం విమానాశ్రయం','VISAKHAPATNAM AIRPORT'],e*49,8.9,ZF+.2,13,2.1);
  sgn(k,'crest',['भारतीय विमानपत्तन प्राधिकरण','AIRPORTS AUTHORITY OF INDIA'],0,8.6,ZF+.28,14,1.7);
  /* ====== road side ====== */
  for(let x=-90;x<90;x+=6)box('cement','#e9e6da',x,x+3,.02,.035,37.9,38.1,{r:0,no:'-y'});
  for(let x=-90;x<90;x+=1.5)box('cement',(Math.round(x/1.5)%2)?'#e8b923':'#242426',x,x+1.5,0,.32,44,44.45,{r:0,no:'-y'});
  for(let x=-84;x<=84;x+=3)box('cement','#e4e1d6',x,x+.14,.01,.025,46,52,{r:0,no:'-y'});
  [['Sedan',-49,35,0],['Yellow plate taxi',-33,35,0],['Passenger auto',-18,35.4,0],['Hatchback car',20,35,0],['Yellow plate taxi',35,35,0],['City bus',56,36,0],['Yellow plate taxi',-6,41,PI],['Police car',62,41,PI],['Big SUV',-58,49,PI/2],['Compact SUV',-52,49,PI/2],['Sedan',-40,49,PI/2],['Hatchback car',-25,49,-PI/2],['Family van',-13,49,PI/2],['Luxury sedan',8,49,PI/2],['Hatchback car',23,49,-PI/2],['Passenger auto',38,49,PI/2],['Compact SUV',47,49,PI/2]].forEach(([n,x,z,r])=>B.prop(n,x,.02,z,r));
  for(let x=-80;x<=80;x+=20){B.prop('Street lamp - decorative',x,0,45.6,-PI/2);if(Math.abs(x)>19)B.prop('Palm tree',x+8,0,58,x)}
  for(let x=-86;x<=86;x+=5.7){B.prop('Hedge',x,0,60.5,0);if(Math.abs(x)>57)B.prop('Flower plants - hibiscus',x,0,29,0)}
  for(const x of[-64,-57,57,64])B.prop('Palm tree',x,0,26,x);for(const x of[-78,78])for(const z of[-6,8,22])B.prop('Neem tree',x,0,z,z+x,{scale:.8});
  if(!far)for(const x of[-38,-19,7,21,38]){trolley(k,x,.04,24.6,x);trolley(k,x+.5,.04,24.6,x)}
  /* ====== apron, control tower, aircraft ====== */
  for(let x=-84;x<=84;x+=2.4)box('cement','#d93a2f',x,x+1.2,0,.012,ZB-6.2,ZB-6,{r:0,no:'-y'});
  for(const g of gates){box('cement','#e8b923',g-7.15,g-6.85,0,.015,-80,-40,{r:0,no:'-y'});box('cement','#e8b923',g-11,g-3,0,.015,-59.2,-58.9,{r:0,no:'-y'})}
  {const tx=84,tz=-14,N=far?8:28;B.cyl('plaster',WHITE,tx,0,tz,3.1,24,2.5,N);for(const y of[6,12,18]){B.cyl('metal',BLUE,tx,y,tz,3.05-y*.025,.3,3.05-y*.025,N);if(!far)for(let i=0;i<3;i++)B.at(tx,y+2,tz,i*2*PI/3,()=>B.box('pane','#2f4a5c',0,0,3.02-y*.025,.7,1.3,.1,{r:0}))}
    B.cyl('cement',WHITE,tx,24,tz,4.6,.5,4.6,N);B.cyl('clear','#7fb0d0',tx,24.5,tz,3.6,3,4.3,far?8:12);B.cyl('cement',WHITE,tx,27.5,tz,4.9,.5,4.9,N);B.cyl('metal','#c63b2e',tx,28,tz,.18,4,.08,8);B.bulb(tx,32.1,tz,.25,{col:'#ff3020'});
    if(!far){for(let i=0;i<12;i++){const a=i*PI/6;B.pipe('metal','#39414b',[[tx+Math.sin(a)*3.6,24.5,tz+Math.cos(a)*3.6],[tx+Math.sin(a)*4.3,27.5,tz+Math.cos(a)*4.3]],.07,4)}for(let i=0;i<4;i++)B.at(tx,24.5,tz,i*PI/2,()=>{B.box('metal','#39414b',0,.45,2.4,2,.9,.8);B.prop('Desktop computer',0,.9,2.4,PI,{scale:.8});B.prop('Office chair',0,0,1.3,0)});
      B.at(tx,0,tz,0,()=>{B.box('metal','#5b6570',0,1.3,3.08,1.4,2.6,.14,{r:.02});B.box('cement',BLUE,0,2.8,3.5,2.2,.16,1,{r:.03})})}}
  if(s.planes){[[-44,true],[-4,false]].forEach(([ax,openDoor])=>{const az=-58.8,dx=ax+2.05,dz=az+13.4;
      if(far){B.cyl('plaster','#f4f6f8',ax,2.6,az,.01,.1,.01,4);B.box('plaster','#f4f6f8',ax,3.9,az,4,4,37,{r:0});B.box('plaster','#aab3bf',ax,3,az,34,.4,4,{r:0});B.box('plaster',BLUE,ax,8,az-16,.4,5,4,{r:0})}
      else if(openDoor){const v=makeVehicle('Aeroplane');v.setOpen(1,'Doors ▲');v.group.position.set(ax,0,az);v.group.rotation.y=-PI/2;X.add(v.group);X.night(n=>v.setNight(n))}
      else B.prop('Aeroplane',ax,0,az,-PI/2);
      });
    if(!far){B.prop('Mini truck',-27,0,-56,PI/2);B.prop('Water tanker',14,0,-60,PI/2,{scale:.85});B.prop('City bus',32,0,-68,0);
      for(const x of[-58,-15,57])for(let i=0;i<3;i++){const z=ZB-2.2-i*1.9;k.box(TM.st(),x,.55,z,1.3,.08,1.7,.02);k.box(acp('#3a6ea5'),x,1.55,z,1.3,.06,1.7,.02);for(const e of[-.62,.62])for(const q of[-.82,.82])k.box(TM.st(),x+e,1.05,z+q,.05,1,.05,0);for(const e of[-.6,.6])for(const q of[-.7,.7])k.cyl(TM.rub(),x+e,.25,z+q,.22,.12,'x',12);for(const q of[-.4,.3])B.prop('Suitcase',x+B.rnd(-.3,.3),.6,z+q,B.rnd(0,3))}
      for(const x of[-30,-25,10,48])k.cyl(P('#f26a1b'),x,.35,-36,.22,.7,'y',10,.03)}}
  /* every gate has its bridge; with no aircraft at it, the far end is shut with a door */
  gates.forEach((g,i)=>{const dx=g-7+2.05,dz=-45.4;bridge(k,far,g,dx,3.42,dz);if(s.planes&&i<2)return;k.box(acp('#cfd4d8'),dx+.04,4.67,dz,.1,2.5,2.0,.02);k.box(TM.dk(),dx+.1,4.55,dz,.03,2.1,1.0,0);k.box(TM.st(),dx+.13,4.5,dz-.3,.03,.05,.24,0)});
  /* ================= INSIDE ================= */
  if(!far){
    const gr=granite(),ceil=mat.paint('#eef0ec'),slab=(x0,x1,z0,z1)=>{flat(k,gr,x0,x1,z0,z1,F1+.004);flat(k,ceil,x0,x1,z0,z1,F1-.36,1,-1);box('cement','#d3d0c8',x0,x1,F1-.355,F1-.004,z0,z1,{r:0,no:'+y -y'})};
    flat(k,gr,-XW+.2,XW-.2,ZB+.2,ZF-.1,G0+.004);
    /* upper floor, with the two lift shafts left open */
    const LX=[10.5,49],xs=[-XW+.3,LX[0]-1.1,LX[0]+1.1,LX[1]-1.1,LX[1]+1.1,XW-.3];
    slab(xs[0],xs[1],ZB+.3,ZM);slab(xs[2],xs[3],ZB+.3,ZM);slab(xs[4],xs[5],ZB+.3,ZM);for(const x of LX){slab(x-1.1,x+1.1,ZB+.3,-9.2);slab(x-1.1,x+1.1,-7,ZM)}
    /* open edge: glass rail, broken where escalator, stair and lift landings are */
    const rail=(a,b,z=ZM-.06)=>glassRail(k,[[a,F1,z],[b,F1,z]]);
    const ways=[[-7.2,-1.2],[55.2,61.2]];rail(-XW+.3,ways[0][0]);rail(ways[0][1],ways[1][0]);rail(ways[1][1],XW-.3);
    for(const x of LX)k.shift(x,0,-8,0,()=>lift(k,G0,F1+3,[G0,F1],[BLUE]));
    /* escalator and stair, departures going up and arrivals coming down */
    for(const[ex,sx]of[[-5.9,-2.9],[56.5,59.5]]){k.shift(ex,G0,3,PI/2,()=>escalator(k,RISE));k.shift(sx,G0,3,PI/2,()=>stair(k,RISE,2.0,{rails:[-.95,.95]}))}
    /* columns under the upper floor and up to the roof */
    for(let x=-66;x<=66;x+=12){for(const z of[-24,-7.4]){k.cyl(acp('#e4e6e4'),x,(G0+F1-.36)/2,z,.32,F1-.36-G0,'y',24);k.cyl(TM.st(),x,G0+.08,z,.38,.16,'y',24)}
      if(roofOn){const top=Math.abs(x)<XC?arch(x):WING;k.cyl(acp('#e4e6e4'),x,(F1+top)/2,-24,.24,top-F1,'y',20);if(x<-50||x>50||Math.abs(x)<3)k.cyl(acp('#e4e6e4'),x,(G0+top)/2,12,.3,top-G0,'y',20)}}
    /* lights: under the floor, and hanging rows in the tall halls */
    for(let x=-66;x<=66;x+=6){for(const z of[-23,-18,-13,-9]){if(LX.some(l=>Math.abs(x-l)<1.6))continue;k.box(lit('#fff6e4',.9),x,F1-.375,z,2.2,.02,.5,0)}
      if(roofOn)for(const z of[-16,0,12]){const y=Math.min(Math.abs(x)<XC?arch(x)-.6:WING-.1,11);k.box(TM.dk(),x,y,z,1.8,.12,.5,.03);k.box(lit('#fff6e4',1),x,y-.07,z,1.7,.02,.42,0);const t=Math.abs(x)<XC?arch(x):WING;if(t-y>.1)k.box(TM.st(),x,(t+y)/2,z,.03,t-y,.03,0)}}
    /* ---- departures hall ---- */
    for(let i=0;i<8;i++){counter(B,k,-49+i*2.3,-1,i+1);counter(B,k,-28+i*2.3,-1,i+9)}
    for(const[a,b]of[[-49.6,-31.7],[-28.6,-10.7]]){queue(k,a,b,1.2,3);box('plaster','#dfe3e6',a,b,G0,G0+3.2,-3.2,-3.0,{r:.02});sgn(k,'hall'+a,['CHECK-IN · చెక్ ఇన్'],(a+b)/2,G0+3.6,-3.1,7,.6);
      /* collector belt behind the counters, running into the baggage room */k.box(TM.st(),(a+b)/2,G0+.25,-2.55,b-a,.34,.6,.02);k.box(TM.rub(),(a+b)/2,G0+.43,-2.55,b-a,.03,.5,0);for(let x=a+1;x<b-1;x+=3.4)B.prop('Suitcase',x,G0+.45,-2.55,B.rnd(-.3,.3))}
    /* flight information */
    for(const[x,z]of[[-19,8],[-55,8]]){k.box(TM.st(),x,G0+1.3,z,.14,2.6,.14,.02);sgn(k,'fids',['DEPARTURES  ప్రస్థానం','6E 217   HYDERABAD    06:40   ON TIME','AI 452   DELHI        08:15   BOARDING','6E 884   BENGALURU    09:05   ON TIME','IX 221   VIJAYAWADA   11:30   DELAYED','6E 531   CHENNAI      12:10   ON TIME'],x,G0+3.6,z+.05,4.6,2.2,0,'#0b111c','#ffd867',.8)}
    for(let i=0;i<4;i++){const x=-38+i*1.6;k.box(acp('#e9edf0'),x,G0+.75,9,.62,1.5,.45,.08);k.box(lit('#2b8cff',.7),x,G0+1.2,9.235,.42,.34,.01,0);k.box(P(BLUE),x,G0+1.58,9,.66,.18,.5,.04)}
    sgn(k,'selfci',['SELF CHECK-IN'],-35.6,G0+2.2,9,3.4,.45);k.box(TM.st(),-35.6,G0+1.9,9,.05,.5,.05,0);
    for(let x=-52;x<=-40;x+=4)for(const z of[13,16])bench(k,x,G0,z,z>14?PI:0);
    for(const x of[-22,-16])for(const z of[13,16])bench(k,x,G0,z,z>14?PI:0);
    for(const[x,z]of[[-33,17],[-6,17],[-60,6]]){trolley(k,x,G0,z,x);trolley(k,x+.55,G0,z,x)}
    bins(k,-44,G0,18.6,0);bins(k,-14,G0,18.6,0);for(const x of[-58,-2,4])B.prop('Fire extinguisher',x,G0,-5.6,0);
    for(const x of[-34,-24,-15,-5,7])B.prop('Pot - cement planter',x,G0,18.4,x);
    /* cafe in the left wing, toilets at the far ends */
    k.box(acp('#7a4a2a'),-63,G0+.55,6,.9,1.1,6,.05);k.box(TM.st(),-63,G0+1.13,6,1.1,.06,6.2,.02);sgn(k,'cafe',['ARAKU COFFEE · అరకు కాఫీ'],-70.2,G0+2.9,6,5.5,.8,PI/2,'#4a2a17','#ffe9c2');k.box(acp('#d8cbb4'),-70.9,G0+1,6,.7,2,6.4,.04);
    for(let z=3.6;z<9;z+=.9){B.prop('Tea glass with tea',-63,G0+1.16,z,z,{scale:1.1});if(z%1.8<.9)B.prop('Samosa plate',-62.8,G0+1.16,z+.35,z)}B.prop('Fridge',-69.6,G0,11,PI/2);B.prop('Office chair',-65,G0,7,-PI/2);
    for(const z of[4,9]){B.prop('Dining table',-57.5,G0,z,PI/2,{scale:.85});for(const[dx,dz,r]of[[-.9,0,PI/2],[.9,0,-PI/2],[0,.9,PI]])B.prop('Plastic chair',-57.5+dx,G0,z+dz,r)}
    for(const e of[-1,1]){const x0=e>0?XW-8:-XW+.24,x1=e>0?XW-.24:-XW+8;
      for(const[i,t]of[[0,'GENTS · పురుషులు'],[1,'LADIES · స్త్రీలు']]){const a=x0+i*(x1-x0)/2+.06,b=a+(x1-x0)/2-.12,m=(a+b)/2;room(B,{type:'bath',x0:a,x1:b,z0:-27.7,z1:-22.6,y:G0+.01,h:2.9,lit:true,plain:true,doors:[{side:'f',at:m,w:.95,h:2.15}]});
        for(const[p,q]of[[a-.06,m-.48],[m+.48,b+.06]])box('plaster','#dfe3e6',p,q,G0,G0+3,-22.6,-22.45,{r:0});box('plaster','#dfe3e6',m-.48,m+.48,G0+2.16,G0+3,-22.6,-22.45,{r:0});sgn(k,'wc'+i,[t],m,G0+2.55,-22.42,1.7,.4)}}
    /* wall between departures and arrivals, with a staff door */
    for(const[a,b]of[[ZM,3.5],[5.7,ZF-.2]]){const n=Math.round((b-a)/2);for(let i=0;i<=n;i++)k.box(acp('#39414b'),8,G0+1.7,a+(b-a)*i/n,.1,3.4,.07,0);k.add(new T.PlaneGeometry(b-a,3.3),glassM(),[8,G0+1.7,(a+b)/2],[0,PI/2,0]);k.box(acp('#39414b'),8,G0+3.4,(a+b)/2,.14,.14,b-a,0)}
    box('plaster','#e4e6e2',7.85,8.15,G0,F1-.36,ZB+.3,ZM,{r:0});
    /* wayfinding */
    sgn(k,'w1',['↑ SECURITY CHECK · GATES 1-3'],-4.4,F1-.8,ZM+.12,5.6,.6,0,'#10161f','#ffd22e');sgn(k,'w2',['BAGGAGE CLAIM ↓  సామాను'],58,F1-.8,ZM+.12,5.6,.6,0,'#10161f','#ffd22e');
    /* ---- arrivals hall ---- */
    carousel(B,k,20,-1,1);carousel(B,k,33,-1,2);carousel(B,k,45,-1,3);
    for(const[x,z]of[[25,9],[26,9],[27,9],[40,9],[41,9]])trolley(k,x,G0,z,PI/2);
    k.box(acp('#d7dade'),66,G0+.55,8,1,1.1,5,.05);k.box(TM.st(),66,G0+1.13,8,1.15,.06,5.2,.02);sgn(k,'taxi',['PREPAID TAXI · ప్రీపెయిడ్ టాక్సీ'],66.55,G0+2.8,8,4.6,.7,-PI/2,'#e8b923','#111111',.3);for(const z of[6.8,9.2]){B.prop('Office chair',67.2,G0,z,PI/2);B.prop('Desktop computer',66,G0+1.16,z,PI/2,{scale:.8})}
    for(const x of[18,38])for(const z of[13,16])bench(k,x,G0,z,z>14?PI:0);bins(k,21,G0,18.6,0);for(const x of[10,23,33,48])B.prop('Pot - cement planter',x,G0,18.4,x);
    /* baggage make-up room behind the departures partition */
    for(let x=-50;x<=-12;x+=1.9){k.box(TM.st(),x,G0+.3,-10,1.9,.3,.9,.02);k.box(TM.rub(),x,G0+.47,-10,1.9,.03,.8,0)}for(let x=-48;x<-13;x+=3.1)B.prop('Suitcase',x,G0+.49,-10,B.rnd(-.4,.4));for(const x of[-44,-32,-20])B.prop('Wooden crate',x,G0,-19,x);
    /* ================ upper floor ================ */
    /* security check across the head of the escalator, screens to each side */
    for(const x of[-13,-6.5])security(B,k,x,-12,F1);
    for(const[a,b]of[[-XW+.3,-15],[1,53.8],[62.8,XW-.3]]){k.add(new T.PlaneGeometry(b-a,2.4),glassM(),[(a+b)/2,F1+1.25,-12]);for(let i=0,n=Math.round((b-a)/2.5);i<=n;i++)k.box(TM.st(),a+(b-a)*i/n,F1+1.25,-12,.07,2.5,.07,0);k.box(TM.st(),(a+b)/2,F1+2.48,-12,b-a,.07,.09,0)}
    sgn(k,'sec',['SECURITY CHECK · భద్రతా తనిఖీ'],-7,F1+3.1,-11.95,9,.75);for(const x of[-11.4,-2.6])k.box(TM.st(),x,F1+4.4,-11.95,.04,1.9,.04,0);
    /* lounge: seat rows facing the windows */
    for(const x of[-54,-48,-30,-24,-18,11.5,17,23,29])for(const z of[-19.5,-16.5]){if(x>8&&x<12&&z>-18)continue;bench(k,x,F1,z,z<-18?PI:0)}
    for(const x of[-58,-34,-10,14,34])B.prop('Pot - cement planter',x,F1,-14,x);bins(k,-41,F1,-13,0);bins(k,7,F1,-21,0);
    for(const x of[-44,8,26])for(const d of[0,PI]){sgn(k,'tv',['GATE 1 ← · GATE 2 · GATE 3 →','BOARDING  బోర్డింగ్'],x,F1+3.3,-18+(d?-.06:.06),4.2,1,d,'#0b111c','#ffd867',.8);k.box(TM.st(),x,F1+4.6,-18,.05,1.6,.05,0)}
    /* arrival corridor along the windows, glass wall with a door pair at every gate */
    let a=-XW+.3;for(const[g,gw]of[...gates.map(g=>[g,1.3]),[58.3,3.6],[XW-.3,0]]){const b=g-gw;const n=Math.max(1,Math.round((b-a)/2));k.add(new T.PlaneGeometry(b-a,2.6),glassM(),[(a+b)/2,F1+1.35,-23]);for(let i=0;i<=n;i++)k.box(TM.st(),a+(b-a)*i/n,F1+1.35,-23,.06,2.7,.08,0);k.box(TM.st(),(a+b)/2,F1+2.68,-23,b-a,.08,.1,0);a=g+gw}
    gates.forEach((g,i)=>{k.box(TM.st(),g,F1+2.68,-23,2.6,.14,.14,0);sgn(k,'gate'+i,['GATE '+(i+1)+' · గేట్'],g,F1+3.2,-22.95,3,.7);
      /* boarding desk and queue rail */k.box(acp('#d7dade'),g+2.4,F1+.55,-21.4,1.3,1.1,.6,.05);k.box(P(BLUE),g+2.4,F1+.6,-21.085,1.1,.6,.02,0);B.prop('Desktop computer',g+2.2,F1+1.1,-21.45,PI,{scale:.7});
      for(const e of[-1.5,1.5])for(const z of[-22,-20.6,-19.2]){k.cyl(TM.st(),g+e,F1+.5,z,.03,1,'y',8);k.cyl(TM.dk(),g+e,F1+.02,z,.17,.04,'y',14)}for(const e of[-1.5,1.5])k.box(P('#1f4fb0'),g+e,F1+.93,-20.6,.012,.05,2.8,0)});
    sgn(k,'arr',['ARRIVALS → BAGGAGE CLAIM'],26,F1+2.3,-27.8,6,.6,0,'#10161f','#ffd22e');
    /* way from the corridor to the arrivals stair: glass walls both sides */
    for(const x of[53.8,62.8]){k.add(new T.PlaneGeometry(15,2.4),glassM(),[x,F1+1.25,-15.5],[0,PI/2,0]);for(let z=-23;z<=-8;z+=2.5)k.box(TM.st(),x,F1+1.25,z,.07,2.5,.07,0);k.box(TM.st(),x,F1+2.48,-15.5,.09,.07,15,0)}
    k.add(new T.PlaneGeometry(9,2.6),glassM(),[58.3,F1+1.35,-28+.45]);sgn(k,'arr2',['BAGGAGE CLAIM ↓'],58.3,F1+3,-9,4,.6,0,'#10161f','#ffd22e');
    /* snack kiosk in the lounge */k.box(acp('#c8502e'),-64,F1+.55,-17,4,1.1,1,.06);k.box(TM.st(),-64,F1+1.13,-17,4.2,.06,1.15,.02);sgn(k,'snack',['SNACKS · టిఫిన్'],-64,F1+2.9,-17.5,4,.7,0,'#7a2410','#ffe9c2');for(const e of[-2,2])k.box(TM.st(),-64+e,F1+1.6,-17.5,.07,3.2,.07,0);for(let i=0;i<6;i++)B.prop(i%2?'Water bottle':'Samosa plate',-65.6+i*.62,F1+1.16,-17,i);B.prop('Fridge',-68,F1,-18,PI/2);
  }
  k.done(G);X.add(G);
  /* night */
  if(!far){const L=[];for(const[x,y,z]of[[-44,9,6],[-20,10,6],[4,11,6],[28,9,6],[56,9,6],[-30,9,-17],[10,9,-17],[40,9,-17],[-20,4,-15],[30,4,-15],[-30,4.8,26],[30,4.8,26]]){const l=new T.PointLight('#fff0d8',90,26,2);l.position.set(x,y,z);l.visible=false;X.add(l);L.push(l)}X.night(n=>L.forEach(l=>l.visible=!!n))}
  return{info:'Old city terminal, 144 x 48 m: check-in, security, 3 gates with air bridges, baggage belts, escalators, stairs, lifts, control tower',plot:[186,150],view:{az:24,el:14,zoom:1}}});
