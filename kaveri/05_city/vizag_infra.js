/* RAIL, ROAD, TOWERS AND TANKS. Rails use your sleeper gauge (broad gauge 1.676 m); stairs, barriers, gate lodge,
   signs, vehicles, trees and transformers are your library parts. y = 0 is the ground. */
import {T,PALETTE,set} from '../00_core/housekit.js';
import * as P from '../04_houses/house_parts.js';
import {thing,PI} from '../00_core/kitx.js';
import {box,rectP} from './cityfill.js';
import {storeys} from './public.js';
import {board} from './vizag_civic.js';

const G=1.676,RAIL='#7a7270',TOP='#c9ced4',SL='#8d877c';
/* a track along a path z(x): ballast, concrete sleepers, two rails */
function track(B,x0,x1,zf=()=>0,y=0,o={}){const step=.65,n=Math.ceil((x1-x0)/step),pts=e=>Array.from({length:Math.ceil((x1-x0)/(B.far?6:2))+1},(_,i,a)=>{const x=x0+(x1-x0)*i/Math.ceil((x1-x0)/(B.far?6:2));return[x,y+.42,zf(x)+e]});
  if(o.bed!==false){const m=Math.ceil((x1-x0)/4);for(let i=0;i<m;i++){const a=x0+(x1-x0)*i/m,b=x0+(x1-x0)*(i+1)/m,p=(x,w,h)=>[x,y+h,zf(x)+w];B.quad('stone','#8c8377',p(a,1.7,.24),p(b,1.7,.24),p(b,-1.7,.24),p(a,-1.7,.24));B.quad('stone','#7d756a',p(a,2.4,0),p(b,2.4,0),p(b,1.7,.24),p(a,1.7,.24));B.quad('stone','#7d756a',p(a,-1.7,.24),p(b,-1.7,.24),p(b,-2.4,0),p(a,-2.4,0))}}
  if(!B.far)for(let i=0;i<=n;i++){const x=x0+i*(x1-x0)/n;box(B,'cement',SL,x-.13,x+.13,y+.22,y+.34,zf(x)-1.3,zf(x)+1.3,{r:.02})}
  for(const e of[-G/2,G/2]){B.pipe('metal',RAIL,pts(e).map(p=>[p[0],p[1]-.05,p[2]]),.045,5);B.pipe('steel',TOP,pts(e),.036,5)}}
const lampPost=(B,x,z,col)=>{B.cyl('metal','#3a3f46',x,0,z,.07,2.6,.06,8);box(B,'metal','#23262b',x-.14,x+.14,2.55,2.95,z-.14,z+.14,{r:.04});B.bulb(x,2.75,z+.16,.08,{col,light:false})};
const C='City places',PT='Port and industry';

thing('Railway track points',C,{},(B,s,X)=>{const div=x=>x<-6?0:4.6*Math.min(1,Math.max(0,(x+6)/24))**1.6;
  track(B,-24,24);track(B,-6,24,div,0.004,{bed:true});
  /* switch blades, frog, motor and lever */for(const e of[-G/2,G/2])B.pipe('steel','#e0e4e8',[[-6,.43,e],[-.5,.43,e+(e<0?.14:.07)]],.028,5);box(B,'metal','#5a5450',7.6,9.6,.3,.45,G/2-.25,G/2+.25,{r:.03});
  box(B,'metal','#e8b820',-5.6,-4.4,0,.5,1.9,2.6,{r:.06});B.pipe('metal','#2a2d33',[[-5,.3,1.9],[-5,.3,-.9]],.035,6);
  B.at(-7,0,2.4,0,()=>{box(B,'metal','#3a3f46',-.3,.3,0,.25,-.25,.25);B.pipe('metal','#e8e4da',[[0,.2,0],[.55,1.15,0]],.04,8);B.lathe('metal','#c8201c',.55,1.1,0,[[.01,0],[.09,.08],[.01,.18]],10)});
  lampPost(B,-6,-2.6,'#ffd020');if(!X.far){for(let i=0;i<14;i++)B.prop('Grass tufts',-22+i*3.4,0,i%2?7.4:-3.4,i,{scale:1.2})}
  return{info:'Where one line divides into two, with point motor and hand lever',plot:[48,12],view:{az:30,el:28,zoom:1}}});

thing('Rail buffer stop',C,{},(B,s,X)=>{track(B,-8,3);
  for(const e of[-G/2,G/2]){B.pipe('steel','#7a3a28',[[-.2,.4,e],[2,1.5,e],[2,.4,e]],.07,8);B.pipe('steel','#7a3a28',[[.9,.4,e],[2,1.5,e]],.05,6);box(B,'metal','#2a2d33',1.7,2.1,1.05,1.45,e-.18,e+.18,{r:.03});for(const q of[0,1]){B.pipe('metal','#4a4e55',[[1.7,1.25,e],[1.45,1.25,e]],.07,10)}box(B,'metal','#8d949c',1.36,1.46,1.08,1.42,e-.19,e+.19,{r:.04})}
  for(let i=0;i<12;i++)box(B,'metal',i%2?'#f2f0ea':'#c8201c',1.98,2.24,1.45,1.85,-1.5+i*.25,-1.25+i*.25,{r:0});
  /* sand drag beyond the stop */B.lathe('stone','#c9b283',3.6,0,0,[[1.6,0],[1,.45],[.01,.62]],14);lampPost(B,2.6,1.7,'#ff2a20');for(const e of[-.32,.32])B.pipe('metal','#2a2c34',[[2.36,1.6,e],[2.36,2.1,e]],.03,6);board(B,2.3,2.25,0,1,.45,'STOP','','#c8201c','#ffffff',-PI/2);
  return{info:'End-of-line buffer with red lamp and sand heap',plot:[14,5],view:{az:-34,el:18,zoom:1.05}}});

thing('Rail colour light signal',C,{aspect:set.pick('Showing',['working','red','yellow','green'],'working')},(B,s,X)=>{box(B,'cement','#a8a298',-.6,.6,-.3,.25,-.6,.6,{r:.05});B.cyl('metal','#d9dde2',0,.2,0,.13,6.2,.1,12);
  for(let y=.3;y<6;y+=.45)if(!B.far)B.pipe('metal','#23262b',[[-.2,y,-.42],[.2,y,-.42]],.015,4);for(const x of[-.2,.2])B.pipe('metal','#23262b',[[x,.2,-.42],[x,6,-.42]],.025,5);for(const y of[1.5,3.5,5.6])B.pipe('metal','#23262b',[[0,y,-.1],[0,y,-.42]],.02,4);
  box(B,'metal','#14161a',-.32,.32,6.1,7.75,-.2,.2,{r:.12});const cols=[['#30ff70',6.45],['#ffd020',6.92],['#ff3020',7.4]];
  const lens=cols.map(([c,y])=>{const m=new T.MeshStandardMaterial({color:'#20242a',emissive:c,emissiveIntensity:0,roughness:.3}),g=new T.SphereGeometry(.15,18,12);g.scale(1,1,.5);const o=new T.Mesh(g,m);o.position.set(0,y,.2);X.add(o);const hood=new T.CylinderGeometry(.19,.19,.3,18,1,true,0,PI);hood.rotateX(PI/2);hood.rotateZ(PI/2);const h=new T.Mesh(hood,new T.MeshStandardMaterial({color:'#14161a',side:T.DoubleSide}));h.position.set(0,y,.33);X.add(h);return m});
  const show=i=>lens.forEach((m,j)=>m.emissiveIntensity=i===j?2.4:0),fix={green:0,yellow:1,red:2}[s.aspect];show(fix??2);if(fix===undefined)X.update(t=>show([2,2,0,0,1][Math.floor(t/2)%5]));
  box(B,'metal','#f2f0ea',-.3,.3,5.55,6,.1,.14,{r:.02});board(B,0,5.78,.15,.5,.36,'S 14','','#f2f0ea','#14161a');box(B,'metal','#8d949c',.6,1.2,0,1.0,-.35,.25,{r:.06});B.pipe('metal','#23262b',[[.1,.3,0],[.6,.15,0]],.03,5);
  return{info:'Three colour signal with ladder and number plate',plot:[3,2],view:{az:20,el:8,zoom:1.05}}});

thing('Level crossing',C,{barrier:set.pick('Barriers',['closed','open'],'closed')},(B,s,X)=>{track(B,-20,20);
  /* road across the line along z, level with the rail heads */const y=.4;box(B,'cement','#46474b',-4,4,0,y,-2.4,2.4,{r:0});for(const e of[-1,1]){B.quad('cement','#3f4145',...(e>0?[[-4,.02,13],[4,.02,13],[4,y,2.4],[-4,y,2.4]]:[[-4,y,-2.4],[4,y,-2.4],[4,.02,-13],[-4,.02,-13]]));for(const x of[-4,4])B.quad('cement','#6a655c',...((x>0)===(e>0)?[[x,0,e*13],[x,0,e*2.4],[x,y,e*2.4],[x,.02,e*13]]:[[x,0,e*2.4],[x,0,e*13],[x,.02,e*13],[x,y,e*2.4]]))}
  for(const e of[-G/2,G/2])for(const q of[-.11,.11])box(B,'cement','#1c1d20',-4,4,y,y+.012,e+q-.04,e+q+.04,{r:0});for(let z=4;z<12.5;z+=2)for(const e of[-1,1]){const h=.022+(y-.02)*(13-z)/10.6;box(B,'cement','#f2f0ea',-.07,.07,h,h+.015,e*z-.5,e*z+.5,{r:0})}
  for(const e of[-1,1]){const z=e*4.6,open=s.barrier==='open';B.at(-e*4.4,0,z,e>0?0:PI,()=>{box(B,'metal','#e8b820',-.3,.3,0,1.25,-.3,.3,{r:.06});B.at(0,1.05,0,0,()=>{const up=open?1.35:0;for(let i=0;i<16;i++){const a=i*.53,b=a+.53,c=Math.cos(up),sn=Math.sin(up);B.pipe('metal',i%2?'#f2f0ea':'#c8201c',[[a*c,a*sn,0],[b*c,b*sn,0]],.065,6)}box(B,'metal','#3a3f46',-.9,-.3,-.18,.18,-.14,.14,{r:.05})})});
    /* road side warning lamps and board */B.at(e*4.9,0,e*7.4,e>0?0:PI,()=>{B.cyl('metal','#d9dde2',0,0,0,.06,2.6,.05,8);for(const x of[-.22,.22]){box(B,'metal','#14161a',x-.16,x+.16,2.3,2.66,-.09,.09,{r:.08});B.bulb(x,2.48,.11,.09,{col:'#ff2a20',light:false})}board(B,0,3.1,0,1.5,.55,'ఆగు  చూడు  వెళ్ళు','STOP LOOK GO','#f6c927','#14161a')})}
  P.watchRoom(B,{x:8,z:4.4});board(B,8,3.25,4.4,2.2,.42,'గేట్ నం. 42   LC GATE','','#f6c927','#14161a');
  if(!X.far){B.prop('Passenger auto',-1.8,.12,9,PI/2);B.prop('Commuter bike',1.6,.3,6.4,-PI/2);B.prop('Lorry',-1.8,.02,-11.4,-PI/2,{scale:.9});for(const x of[-15,-10,11,15])B.prop('Bush',x,0,-4.6,x);for(const x of[-13,14])B.prop('Neem tree',x,0,8,x,{scale:.6});B.prop('Electric pole - cement',6,0,-8,0)}
  return{info:'Road crossing the line, lifting barriers, warning lamps and gate lodge',plot:[40,26],view:{az:30,el:24,zoom:1}}});

/* a straight stair flight from a to b with treads and handrails */
export function flight(B,a,b,w,col='#c9c4b8'){const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],L=Math.hypot(dx,dz),n=Math.max(2,Math.round(Math.abs(dy)/.165)),ry=Math.atan2(-dz,dx);
  B.at(a[0],a[1],a[2],ry,()=>{for(let i=0;i<n;i++)box(B,'cement',col,i*L/n,(i+1)*L/n+.02,(i+1)*dy/n-.14,(i+1)*dy/n,-w/2,w/2,{r:0});for(const e of[-w/2,w/2]){B.pipe('metal','#2f6b4a',[[0,-.1,e],[L,dy-.1,e]],.09,6);B.pipe('metal','#d9dde2',[[0,1,e],[L,dy+1,e]],.035,6);for(let i=0;i<=n;i+=4)B.pipe('metal','#8d949c',[[i*L/n,i*dy/n,e],[i*L/n,i*dy/n+1,e]],.022,5)}})}

thing('Foot overbridge',C,{},(B,s,X)=>{const H=6,W=2.6,z=9;box(B,'cement','#3f4145',-18,18,-.3,.02,-7,7,{r:0});for(let x=-16;x<17;x+=4)box(B,'cement','#f2f0ea',x,x+2,.02,.03,-.08,.08,{r:0,no:'-y'});
  for(const e of[-1,1]){box(B,'cement','#bfb8ab',-10,10,-.3,.16,e*7,e*12,{r:.03});for(const x of[-1.1,1.1])B.cyl('steel','#2f6b4a',x,0,e*(z-.9),.2,H,.2,12);for(const x of[-1.1,1.1])B.cyl('steel','#2f6b4a',x,0,e*(z+.9),.2,H,.2,12);
    box(B,'cement','#c9c4b8',-W/2,W/2,H-.2,H,e*z-1.3,e*z+1.3,{r:.02});/* two flights with a landing */flight(B,[e*9.2,.16,e*z],[e*5.4,3.1,e*z],2);box(B,'cement','#c9c4b8',e*5.4-.9,e*5.4+.9,2.9,3.1,e*z-1,e*z+1);for(const q of[-.7,.7])B.cyl('steel','#2f6b4a',e*5.4,0,e*z+q,.1,2.9,.1,8);flight(B,[e*4.6,3.1,e*z],[e*W/2,H,e*z],2)}
  box(B,'cement','#c9c4b8',-W/2,W/2,H-.2,H,-z+1.3,z-1.3,{r:.02});for(const x of[-W/2,W/2]){box(B,'steel','#2f6b4a',x-.09,x+.09,H-.55,H-.2,-z,z);B.pipe('metal','#d9dde2',[[x,H+1.1,-z+1.3],[x,H+1.1,z-1.3]],.04,6);for(let q=-z+1.3;q<=z-1.2;q+=B.far?4:.5)B.pipe('metal','#8d949c',[[x,H,q],[x,H+1.1,q]],.018,4)}
  /* outer rails across the landings */for(const e of[-1,1]){const zz=e*(z+1.3);B.pipe('metal','#d9dde2',[[-W/2,H+1.1,zz],[W/2,H+1.1,zz]],.04,6);for(let x=-W/2;x<=W/2+.01;x+=.52)B.pipe('metal','#8d949c',[[x,H,zz],[x,H+1.1,zz]],.018,4);const xx=-e*W/2;B.pipe('metal','#d9dde2',[[xx,H+1.1,e*(z-1.3)],[xx,H+1.1,zz]],.04,6);for(let q=0;q<=2.6;q+=.52)B.pipe('metal','#8d949c',[[xx,H,e*(z-1.3)+e*q],[xx,H+1.1,e*(z-1.3)+e*q]],.018,4)}
  for(let q=-z;q<=z;q+=3)for(const x of[-W/2,W/2])B.pipe('metal','#2f6b4a',[[x,H,q],[x,H+2.6,q]],.05,6);{const a=[[-W/2-.3,H+2.6,z+1.4],[0,H+3.1,z+1.4],[0,H+3.1,-z-1.4],[-W/2-.3,H+2.6,-z-1.4]],b=a.map(p=>[-p[0],p[1],p[2]]);for(const q of[a,b.slice().reverse()]){B.quad('sheet','#2f6f8f',...q);B.quad('sheet','#8fa6b8',...q.slice().reverse())}}
  for(const e of[-1,1])board(B,e*(W/2+.13),H+.45,0,4,.6,'పాదచారుల వంతెన','FOOT OVER BRIDGE','#14508c','#ffffff',e*PI/2);for(let q=-6;q<=6;q+=4)B.bulb(0,H+2.85,q,.1,{light:q===2});
  if(!X.far){B.prop('City bus',-9,.02,-3.4,0);B.prop('Passenger auto',8,.02,3.2,PI);B.prop('Yellow plate taxi',-6,.02,3.4,PI);B.prop('Hatchback car',11,.02,-3.4,0);for(const e of[-1,1]){B.prop('Street lamp - single arm LED',-13,.02,e*7.6,-e*PI/2);B.prop('Neem tree',13,0,e*10,e,{scale:.6})}}
  return{info:'Covered steel footbridge with two flights of stairs on each side',plot:[36,24],view:{az:58,el:18,zoom:1.05}}});

thing('Road underpass under railway',C,{},(B,s,X)=>{/* the railway runs on an embankment along x; the road passes through it along z, level with the ground */const W=4.6,H=4.6,D=4,L=20,Y=H+.9;
  box(B,'cement','#3f4145',-W,W,-.3,.02,-16,16,{r:0});for(let z=-15;z<15;z+=3)box(B,'cement','#f2f0ea',-.08,.08,.02,.03,z,z+1.5,{r:0,no:'-y'});for(const e of[-1,1])box(B,'cement','#bfb8ab',e*W-(e>0?1.1:0),e*W+(e<0?1.1:0),.02,.2,-16,16,{r:.02});
  for(const e of[-1,1]){box(B,'cement','#b4ac9c',e*(W+.45)-.45,e*(W+.45)+.45,-.3,Y,-D,D,{r:.04});
    /* earth slopes, stone faced */const x0=e*(W+.9),x1=e*L,q=(col,a,b,c,d)=>{B.quad('stone',col,a,b,c,d);B.quad('stone',col,d,c,b,a)};q('#8c7a5c',[x0,Y,D],[x1,Y,D],[x1,0,D+4],[x0,0,D+4]);q('#8c7a5c',[x0,Y,-D],[x1,Y,-D],[x1,0,-D-4],[x0,0,-D-4]);q('#9a866a',[x0,Y,-D],[x0,Y,D],[x1,Y,D],[x1,Y,-D]);q('#7d6c52',[x1,0,-D-4],[x1,Y,-D],[x1,Y,D],[x1,0,D+4]);
    /* wing walls with coping */for(const z of[-1,1]){const zz=z*(D+4.6);q('#a8a08e',[e*W,0,z*D],[e*W,Y,z*D],[e*W,1,zz],[e*W,0,zz]);B.pipe('cement','#e2ddd0',[[e*W,Y+.05,z*D],[e*W,1.05,zz]],.16,6);q('#9a927f',[e*(W+.9),0,z*D],[e*(W+.9),Y,z*D],[e*W,Y,z*D],[e*W,0,z*D])}}
  box(B,'cement','#c6bfae',-W-.9,W+.9,H,Y,-D,D,{r:.05});for(const z of[-D,D]){for(let i=0;i<20;i++)box(B,'cement',i%2?'#14161a':'#f6c927',-W+i*W/10,-W+(i+1)*W/10,H,H+.45,z+(z>0?0:-.04),z+(z>0?.04:0),{r:0});board(B,0,H+.7,z+(z>0?.08:-.08),4.4,.4,'ఎత్తు పరిమితి  HEIGHT LIMIT 4.5 m','','#f2f0ea','#14161a',z>0?0:PI)
    ;for(const x of[-W-.9,W+.9]){B.pipe('metal','#d9dde2',[[-L,Y+1,z*.95],[L,Y+1,z*.95]],.04,5);break}for(let x=-L;x<=L;x+=B.far?8:2)B.pipe('metal','#8d949c',[[x,Y,z*.95],[x,Y+1,z*.95]],.03,4)}
  track(B,-L,L,()=>0,Y);for(const z of[-2.5,2.5])B.bulb(0,H-.1,z,.14,{light:z>0});
  if(!X.far){B.prop('Passenger auto',-2,.02,6,PI/2);B.prop('Mini truck',2,.02,-3,-PI/2);B.prop('Scooty',-2.6,.02,-9,PI/2);for(let i=0;i<16;i++)B.prop(i%3?'Bush':'Single rock',(i%2?-1:1)*(8+i*.7),0,(i%4<2?1:-1)*(D+4+(i%3)),i,{scale:i%3?1:.45})}
  return{info:'Road passing under the railway line, with wing walls and height board',plot:[40,32],view:{az:30,el:22,zoom:1}}});

thing('Road culvert',C,{},(B,s,X)=>{/* the stream runs along z in a shallow channel; the road crosses along x */
  for(const e of[-1,1]){box(B,'mud','#8a6a44',e*3,e*11,-.3,1.2,-9,9,{r:.1});box(B,'stone','#8c8377',e*3-.25,e*3+.25,-.3,1.0,-9,9,{r:.08})}
  box(B,'mud','#6a5236',-3,3,-.3,-.05,-9,9,{r:0});box(B,'steel','#2f5a62',-2.8,2.8,.08,.12,-9,9,{r:0});
  box(B,'cement','#c6bfae',-3.6,3.6,1.0,1.45,-3,3,{r:.04});for(const x of[-1,1])box(B,'cement','#b4ac9c',x-.2,x+.2,-.3,1.0,-3,3,{r:.03});box(B,'cement','#3f4145',-11,11,1.45,1.52,-2.6,2.6,{r:0});for(let x=-10;x<10;x+=2.6)box(B,'cement','#f2f0ea',x,x+1.3,1.52,1.53,-.06,.06,{r:0,no:'-y'});
  for(const e of[-1,1]){box(B,'cement','#b4ac9c',e*7.3-3.7,e*7.3+3.7,1.2,1.45,-2.9,2.9,{r:.02});for(const z of[-2.85,2.85]){/* parapet blocks painted black and yellow */for(let i=0;i<6;i++)box(B,'cement',i%2?'#14161a':'#f6c927',e*3.6-.6+i*.2,e*3.6-.4+i*.2,1.45,2.1,z-.18,z+.18,{r:0})}}
  for(const z of[-2.85,2.85]){box(B,'cement','#e2ddd0',-3,3,1.75,1.95,z-.12,z+.12,{r:.03});for(let x=-2.5;x<=2.5;x+=1.25)box(B,'cement','#e2ddd0',x-.12,x+.12,1.45,1.75,z-.1,z+.1)}
  if(!X.far){for(let i=0;i<22;i++)B.prop(i%3?'Grass tufts':'Single rock',(i%2?-1:1)*(3.3+(i%5)*.4),i%3?1.2:.9,(i%4<2?1:-1)*(3.6+(i%6)*.9),i,{scale:i%3?1.5:.3});for(const[x,z]of[[-8,6],[8,-6]])B.prop('Toddy palm',x,1.2,z,x,{scale:.7});B.prop('Cycle rickshaw',-6,1.52,.9,0)}
  return{info:'Small slab culvert over a stream',plot:[22,18],view:{az:38,el:22,zoom:1}}});

/* ================= towers and tanks ================= */
thing('Overhead water tank',PT,{},(B,s,X)=>{const N=X.far?12:32,R=6,H=18,n=8,r=4.6;const leg=i=>{const a=i/n*PI*2+PI/8;return[Math.cos(a),Math.sin(a)]};
  B.cyl('cement','#a8a298',0,-.3,0,r+1.2,.6,r+1.2,N,{});for(let i=0;i<n;i++){const[c,sn]=leg(i);B.cyl('cement','#d9d3c4',c*r,0,sn*r,.32,H,.32,X.far?6:12);for(const y of[4.5,9,13.5,H]){const[c2,s2]=leg(i+1);B.pipe('cement','#c9c3b4',[[c*r,y,sn*r],[c2*r,y,s2*r]],.2,4)}}
  B.lathe('cement','#e8e2d2',0,H-.2,0,[[.3,0],[r+.4,0],[R,1.2],[R,5.2],[R+.2,5.4],[R-.4,5.8],[1,7],[.02,7.1]],N);for(const[y,c]of[[H+1.6,'#2f6fb0'],[H+4.4,'#2f6fb0']])B.lathe('cement',c,0,y,0,[[R+.02,0],[R+.02,.45]],N);
  B.cyl('metal','#3a6ea5',0,0,0,.28,H,.28,10);for(const e of[-.3,.3])B.pipe('metal','#8d949c',[[r+.75+0,0,e],[r+.75,H,e],[R+.25,H+1.2,e],[R+.25,H+5.4,e]],.04,6);if(!X.far){for(let y=.35;y<H;y+=.35)B.pipe('metal','#8d949c',[[r+.75,y,-.3],[r+.75,y,.3]],.02,4);for(let y=3;y<H;y+=1.6)B.pipe('metal','#e8b820',Array.from({length:9},(_,i)=>{const a=-PI/2+i/8*PI;return[r+.75+Math.cos(a)*.55,y,Math.sin(a)*.55]}),.025,4)}
  for(let i=0;i<24;i++){const a=i/24*PI*2;B.pipe('metal','#8d949c',[[Math.cos(a)*(R-.3),H+5.6,Math.sin(a)*(R-.3)],[Math.cos(a)*(R-.3),H+6.6,Math.sin(a)*(R-.3)]],.03,4)}B.pipe('metal','#8d949c',Array.from({length:25},(_,i)=>{const a=i/24*PI*2;return[Math.cos(a)*(R-.3),H+6.6,Math.sin(a)*(R-.3)]}),.035,4);
  board(B,0,H+3,R+.1,6.4,1.5,'త్రాగు నీరు · GVMC','DRINKING WATER TANK','#e8e2d2','#14508c');B.cyl('metal','#8d949c',0,H+6.8,0,.05,.5,.05,8);B.bulb(0,H+7.4,0,.2,{col:'#ff3020',light:false});
  return{info:'Raised concrete water tank on eight columns with ladder',plot:[15,15],view:{az:28,el:10,zoom:1}}});

/* four legged lattice mast, width w0 at the ground to w1 at the top */
function lattice(B,H,w0,w1,n,col,col2){const at=(y,sx,sz)=>{const w=(w0+(w1-w0)*y/H)/2;return[sx*w,y,sz*w]},C4=[[-1,-1],[1,-1],[1,1],[-1,1]];for(let i=0;i<n;i++){const y0=H*(1-(1-i/n)**1.35),y1=H*(1-(1-(i+1)/n)**1.35),c=i%2&&col2?col2:col;for(let k=0;k<4;k++){const a=C4[k],b=C4[(k+1)%4];B.pipe('metal',c,[at(y0,...a),at(y1,...a)],.09,4);B.pipe('metal',c,[at(y1,...a),at(y1,...b)],.05,3);if(!B.far){B.pipe('metal',c,[at(y0,...a),at(y1,...b)],.035,3);B.pipe('metal',c,[at(y0,...b),at(y1,...a)],.035,3)}}}}

thing('Mobile phone tower',PT,{},(B,s,X)=>{const H=36;box(B,'stone','#8c8377',-5,5,-.3,.06,-5,5,{r:0});lattice(B,H,4,1.1,12,'#c8382c','#f2f0ea');
  for(const y of[H-1,H-4.4])for(let i=0;i<3;i++)B.at(0,y,0,i*PI*2/3,()=>{B.pipe('metal','#8d949c',[[0,0,.4],[0,0,1.5]],.05,5);box(B,'plastic','#e8eaec',-.18,.18,-1,1,1.5,1.68,{r:.08});B.pipe('metal','#23262b',[[0,-1,1.55],[0,-1.6,.7]],.015,4)});
  for(const[y,a]of[[H-7,.6],[H-9.5,3.6],[H-12,2]])B.at(0,y,0,a,()=>{B.pipe('metal','#8d949c',[[0,0,.5],[0,0,1.1]],.05,5);const g=new T.CylinderGeometry(.6,.6,.3,24);g.rotateX(PI/2);const m=new T.Mesh(g,new T.MeshStandardMaterial({color:'#e8eaec',roughness:.5}));m.position.set(Math.sin(a)*1.25,y,Math.cos(a)*1.25);m.rotation.y=a;X.add(m)});
  for(const e of[-1,1])B.pipe('metal','#8d949c',[[-.55,H,-.55*e],[.55,H,.55*e]],.045,5);B.pipe('metal','#d9dde2',[[0,H,0],[0,H+3,0]],.04,5);B.bulb(0,H+3.1,0,.2,{col:'#ff3020',light:false});B.bulb(.7,H/2,.7,.16,{col:'#ff3020',light:false});
  /* equipment cabin, generator, cable tray, fence */box(B,'metal','#dfe3e6',2.2,4.4,.06,2.4,-1.2,1.4,{r:.1});box(B,'metal','#6e757d',2.18,2.2,.1,2,-.5,.4,{r:0});box(B,'metal','#e8b820',-4.3,-2.4,.06,1.3,1.8,3,{r:.1});B.pipe('metal','#23262b',[[2.2,2.2,0],[.6,2.6,0],[.6,H-2,0]],.07,5);
  for(const[a,b,c,d]of rectP(-4.9,4.9,-4.9,4.9).map((p,i,a)=>[p[0],p[1],a[(i+1)%4][0],a[(i+1)%4][1]])){const L=Math.hypot(c-a,d-b),n=Math.round(L/(X.far?4.9:1.2));for(let i=0;i<=n;i++)B.cyl('metal','#8d949c',a+(c-a)*i/n,0,b+(d-b)*i/n,.035,2,.035,5);for(const y of[.6,1.3,1.95])B.pipe('metal','#8d949c',[[a,y,b],[c,y,d]],.02,3)}
  board(B,0,1.4,4.95,1.6,.6,'ప్రమాదం  DANGER','MOBILE TOWER  NO ENTRY','#f6c927','#14161a');
  return{info:'36 m lattice mast with sector antennas, dishes and cabin',plot:[11,11],view:{az:30,el:8,zoom:1}}});

thing('High voltage power tower',PT,{},(B,s,X)=>{const H=34;for(const x of[-1,1])for(const z of[-1,1])box(B,'cement','#a8a298',x*3.5-.5,x*3.5+.5,-.3,.4,z*3.5-.5,z*3.5+.5,{r:.06});lattice(B,H,7,1.6,9,'#aab3bc');
  for(const[y,L]of[[23,7],[27.5,6],[32,5]])for(const e of[-1,1]){const tip=[e*L,y,0];for(const z of[-.8,.8]){B.pipe('metal','#aab3bc',[[e*.9,y,z],tip],.07,4);B.pipe('metal','#aab3bc',[[e*.9,y+1.6,z*.7],tip],.05,3)}if(!X.far)for(let t=.25;t<1;t+=.25){const x=e*(.9+(L-.9)*t);B.pipe('metal','#aab3bc',[[x,y,-.8*(1-t)],[x,y+1.6*(1-t),-.56*(1-t)]],.03,3);B.pipe('metal','#aab3bc',[[x,y,.8*(1-t)],[x,y+1.6*(1-t),.56*(1-t)]],.03,3)}
    for(let i=0;i<(X.far?1:9);i++)B.lathe('metal','#3f6a5a',e*L,y-.25-i*.2,0,[[.05,0],[.19,.03],[.05,.09]],8);const b=y-2.1;B.pipe('metal','#8d949c',[[e*L,y,0],[e*L,b,0]],.02,3);
    /* conductors sagging away both ways */for(const q of[-1,1])B.pipe('metal','#4a4e55',Array.from({length:9},(_,i)=>{const t=i/8;return[e*L,b-6*t*(1-t*.6),q*22*t]}),.025,3)}
  for(const e of[-1,1])B.pipe('metal','#aab3bc',[[-.8,H,-.8*e],[.8,H,.8*e]],.06,4);B.pipe('metal','#aab3bc',[[0,H,0],[0,H+2.5,0]],.06,4);board(B,0,2.6,3.45,1.3,.55,'ప్రమాదం  132 kV','DANGER','#c8201c','#ffffff');
  return{info:'132 kV lattice pylon with insulators and lines',plot:[15,44],view:{az:36,el:8,zoom:1}}});

thing('Electrical substation',PT,{},(B,s,X)=>{box(B,'stone','#9a948a',-18,18,-.3,.06,-13,13,{r:0});
  const insul=(x,y,z,n=6)=>{B.cyl('metal','#8d949c',x,y,z,.05,n*.14+.26,.05,6);for(let i=0;i<(X.far?1:n);i++)B.lathe('metal','#7a3a24',x,y+.1+i*.14,z,[[.05,0],[.16,.02],[.05,.07]],8);return y+n*.14+.25};
  for(const x of[-9,-1]){box(B,'cement','#a8a298',x-2,x+2,0,.5,-4,0,{r:.05});box(B,'metal','#7d8c98',x-1.4,x+1.4,.5,3,-3.2,-.8,{r:.15});for(const e of[-1,1])for(let i=0;i<9;i++)box(B,'metal','#6e7d8a',x+e*1.4+(e>0?0:-.55),x+e*1.4+(e>0?.55:0),.8,2.7,-3.1+i*.26,-3+i*.26,{r:.02});B.at(x,3.45,-2.8,0,()=>{const g=new T.CylinderGeometry(.35,.35,2.2,16);g.rotateZ(PI/2);const m=new T.Mesh(g,new T.MeshStandardMaterial({color:'#8d9aa6',roughness:.5,metalness:.3}));m.position.set(x,3.55,-2.8);X.add(m)});
    for(const e of[-.7,.7])box(B,'metal','#6e7d8a',x+e-.06,x+e+.06,2.9,3.35,-3,-2.6,{r:.01});for(const q of[-.8,0,.8]){const top=insul(x+q,3,-1.4);B.pipe('metal','#b87333',[[x+q,top,-1.4],[x+q,6.4,2]],.025,4)}}
  /* two gantries carrying the busbars */for(const z of[2,8]){for(const x of[-14,-5,4]){for(const e of[-.35,.35])B.pipe('metal','#aab3bc',[[x+e,0,z],[x+e*.4,7,z]],.08,5);if(!X.far)for(let y=.5;y<6.5;y+=1)B.pipe('metal','#aab3bc',[[x-.34+y*.03,y,z],[x+.34-y*.03,y+.9,z]],.03,3)}B.pipe('metal','#aab3bc',[[-14,7,z],[4,7,z]],.11,6);for(let x=-12;x<3;x+=2.4)insul(x,6.05,z,5)}for(const x of[-14,4])B.pipe('metal','#aab3bc',[[x,6.4,2],[x,6.4,8]],.07,5);
  for(const q of[-.8,0,.8])B.pipe('metal','#b87333',[[-14,6.4,5+q*2],[4,6.4,5+q*2]],.03,4);for(const x of[-11,-7,-3,1]){box(B,'metal','#5b6570',x-.5,x+.5,0,2.2,4.6,5.4,{r:.05});const t=insul(x,2.2,5,7);B.pipe('metal','#b87333',[[x,t,5],[x,6.4,5]],.02,3)}
  const S={...s,c:{...PALETTE.cream,wall:'#e2ddd0',wall2:'#d2ccbc',trim:'#f4f0e6',accent:'#2f6b8a'},seed:41,width:10,depth:8,lit:.8};storeys(B,S,{x0:8,x1:16,z0:-9,z1:-3,n:1,F:3.6,types:['office'],band:'#2f6b8a',roofCol:'#8f8878',parapet:'plain',bay:2.6,win:{type:'casement',grill:'bars',shade:'box',w:1.3,h:1.3},front:(f,i)=>i===1?{...P.door(S,{type:'double',w:1.4,h:2.4,lit:true}),y:0}:undefined,custom:r=>{const R=B.fitRoom({...r,wall:'#eef0e8',floor:'#8a847a'}),o={lit:R.lit,inside:true};for(let i=0;i<5;i++)box(B,'metal','#8d9aa6',r.x0+.3+i*.9,r.x0+1.1+i*.9,r.y,r.y+2.1,r.z0+.02,r.z0+.6,{r:.04});B.prop('Dining table',(r.x0+r.x1)/2,r.y,r.z0+2.6,0,{...o,scale:.7});B.prop('Office chair',(r.x0+r.x1)/2,r.y,r.z0+1.9,0,o)}});P.steps(B,{x:11.95,y:.45,z:-3,n:3,w:2.4});
  for(const[a,b,c,d]of[[-17.8,12.8,-2,12.8],[2,12.8,17.8,12.8],[17.8,12.8,17.8,-12.8],[17.8,-12.8,-17.8,-12.8],[-17.8,-12.8,-17.8,12.8]]){const L=Math.hypot(c-a,d-b),n=Math.round(L/(X.far?9:2));for(let i=0;i<=n;i++)B.cyl('metal','#8d949c',a+(c-a)*i/n,0,b+(d-b)*i/n,.05,2.4,.05,5);for(const y of[.5,1.1,1.7,2.3])B.pipe('metal','#8d949c',[[a,y,b],[c,y,d]],.022,3)}
  for(const x of[-2,2])box(B,'metal','#f6c927',x-.12,x+.12,0,2.6,12.68,12.92);board(B,9,1.7,12.9,5,.9,'విద్యుత్ ఉప కేంద్రం  33/11 kV','APEPDCL SUBSTATION  ·  DANGER','#c8201c','#ffffff');
  if(!X.far){B.prop('Transformer on poles',-15,0,-8,0);B.prop('Electric pole - iron',15,0,10,0);B.prop('Jeep',8,.06,6,PI/2);for(const x of[-14,14])B.prop('High mast lamp',x,0,-11,0,{scale:.4});B.prop('Fire extinguisher',9,.45,-2.8,0)}
  return{info:'Two power transformers, busbar gantries, breakers and control room',plot:[36,26],view:{az:28,el:24,zoom:1}}});
