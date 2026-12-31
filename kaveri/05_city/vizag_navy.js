/* Sea Harrier and Sea King museum displays, Visakhapatnam-class destroyer, cruise liner. Metres, y up, bow / nose to +x. Own modelling, not from drawings. */
import {thing,PI} from '../00_core/kitx.js';
import {kit,T,mat,paint,metal,farCut,nightLamps} from './vizag_kit.js';
import {harrier} from './vizag_harrier.js';
import {seaking} from './vizag_seaking.js';

/* display extras: chain barrier in a ring or box, two information boards, steps up to a viewing deck beside the cockpit */
function barrier(K,pts){for(let i=0;i<pts.length-1;i++){const[a,b]=[pts[i],pts[i+1]],L=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.round(L/1.8));for(let j=0;j<n;j++){const p=t=>[a[0]+(b[0]-a[0])*t,0,a[1]+(b[1]-a[1])*t],u=p(j/n),v=p((j+1)/n),m=p((j+.5)/n);K.cyl(.035,.035,1,metal('#c9a54a'),u[0],.5,u[2],8);K.cyl(.14,.16,.05,K.dark,u[0],.03,u[2],12);K.tube([[u[0],.95,u[2]],[m[0],.82,m[2]],[v[0],.95,v[2]]],.018,mat('#8a1f2a'),undefined,10)}}}
function info(K,x,z,ry,lines){const g=new T.Group();g.position.set(x,0,z);g.rotation.y=ry;K.G.add(g);for(const e of[-.9,.9])K.cyl(.05,.05,1.1,metal('#8a9098'),e,.55,0,10,g);K.box(2.2,1.05,.08,mat('#14304f'),0,1.45,0,g);lines.forEach((t,i)=>K.sign(t,2,i?.17:.24,0,1.8-i*.26,.05,0,i?'#ffffff':'#ffd54a',null,g))}
function viewDeck(K0,x,y,z,s){const g=new T.Group();g.scale.x=-1;g.position.x=2*x;K0.G.add(g);const K={box:(a,b,c,m,px,py,pz)=>K0.box(a,b,c,m,px,py,pz,g),rod:(a,b,r,m)=>K0.rod(a,b,r,m,g),cyl:(a,b,h,m,px,py,pz,n)=>K0.cyl(a,b,h,m,px,py,pz,n,g)};/* stair along x up to a landing next to the aircraft; s = side */const st=metal('#8d949b'),n=Math.round(y/.2);for(let i=0;i<n;i++)K.box(.3,.07,1,st,x-2.2-(n-1-i)*.28,(i+1)*y/n-.035,z);K.box(3,.1,1.2,st,x-.6,y-.05,z);
  for(const e of[-.5,.5]){K.rod([x-2.2-n*.28+.2,.02,z+e],[x-2.1,y-.05,z+e],.06,st);K.rod([x-2.2-n*.28+.2,1,z+e],[x-2.1,y+1,z+e],.03,st);for(let i=0;i<=n;i+=3){const u=x-2.2-(n-1-i)*.28,h=Math.min(y,(i+1)*y/n);K.cyl(.025,.025,1,st,u,h+.5,z+e,6)}K.rod([x-2.1,y+1,z+e],[x+.9,y+1,z+e],.03,st);for(const u of[-2,-.6,.9])K.cyl(.025,.025,1,st,x+u,y+.5,z+e,6)}for(const u of[-2,.8])for(const e of[-.5,.5])K.cyl(.06,.06,y,st,x+u,y/2,z+e,8)}

thing('Sea Harrier museum display','City places',{},(B,s,X)=>{
  const far=X.far,K=kit(far),H=harrier(far);K.G.add(H);
  viewDeck(K,3.6,3.55,2.3,1);
  if(!far){barrier(K,[[-10,-6.5],[13,-6.5],[13,6.5],[2,6.5]]);barrier(K,[[-2,6.5],[-10,6.5],[-10,-6.5]]);info(K,4.4,6.6,0,['SEA HARRIER FRS.51','Indian Naval Air Squadron 300','White Tigers · 1983 – 2016','సీ హ్యారియర్ మ్యూజియం']);info(K,-4.4,6.6,0,['VERTICAL TAKE-OFF','Four swivelling nozzles','Flown from INS Viraat','Span 7.7 m · Length 14.5 m'])}
  K.box(24,.08,15,mat('#9b968c'),1.5,.02,0);if(far)farCut(K.G,.25);X.add(K.G);
  return{info:'Sea Harrier on its museum stand, viewing stair to the cockpit, barrier and boards',plot:[24,15],view:{az:35,el:16,zoom:1.1}}});

thing('Sea King helicopter display','City places',{},(B,s,X)=>{
  const far=X.far,K=kit(far),H=seaking(far);K.G.add(H.isObject3D?H:H.G);
  if(!far){barrier(K,[[-13,-8],[9,-8],[9,8],[-13,8],[-13,-8]]);info(K,3,8.2,0,['SEA KING UH-3H','Indian Navy anti-submarine helicopter','Rotor 18.9 m','సీ కింగ్ హెలికాప్టర్'])}
  if(far)farCut(K.G,.25);X.add(K.G);nightLamps(X,K.G);
  return{info:'Sea King helicopter on a display circle, cabin door open',plot:[24,20],view:{az:35,el:18,zoom:1.1}}});

/* ship hull from stations [x, half beam at deck, keel depth, deck height]; waterline at y=0 */
function hull(K,st,deck,sideM,botM,deckM){const P=[],I=[],Q=[],J=[],D=[],E=[];
  const ring=([x,b,k,d=deck])=>[[x,d,b],[x,1.2,b*.97],[x,0,b*.93],[x,-k*.6,b*.72],[x,-k,0]];
  const half=(s,arr,idx,from,to)=>{const o=arr.length/3;st.forEach(q=>ring(q).slice(from,to).forEach(([x,y,z])=>arr.push(x,y,z*s)));const w=to-from;for(let j=0;j<st.length-1;j++)for(let i=0;i<w-1;i++){const a=o+j*w+i;if(s>0)idx.push(a,a+w,a+1,a+1,a+w,a+w+1);else idx.push(a,a+1,a+w,a+1,a+w+1,a+w)}};
  for(const s of[-1,1]){half(s,P,I,0,3);half(s,Q,J,2,5)}
  st.forEach(([x,b,k,d=deck])=>D.push(x,d,-b,x,d,b));for(let j=0;j<st.length-1;j++){const a=j*2;E.push(a,a+1,a+2,a+1,a+3,a+2)}
  for(const[p,i,m]of[[P,I,sideM],[Q,J,botM],[D,E,deckM]]){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(i);g.computeVertexNormals();K.add(g,m)}
  const[x,b,k,d=deck]=st[0];K.slab([[-b,d],[-b*.93,0],[0,-k],[b*.93,0],[b,d]],.3,sideM,x,0,0).rotation.y=PI/2}
/* a watertight door with frame and wheel, on a wall facing +z (ry turns it) */
function hatch(K,x,y,z,ry,m){const g=new T.Group();g.position.set(x,y,z);g.rotation.y=ry;K.G.add(g);K.box(1,2,.06,metal('#5d666e'),0,1,0,g);K.box(.82,1.82,.07,m,0,1,.02,g);const w=K.add(new T.TorusGeometry(.15,.025,6,16),metal('#c9ced3'),0,1.05,.08,g);K.box(.3,.03,.03,metal('#c9ced3'),0,1.05,.08,g)}
/* steel stair from (x,y) going up along +x (or -x) at z */
function ladder(K,x,y0,y1,z,dir=1,w=1){const n=Math.ceil((y1-y0)/.22),m=metal('#7d858d');for(let i=0;i<n;i++)K.box(.3,.06,w,m,x+dir*i*.24,y0+(i+1)*(y1-y0)/n-.03,z);for(const e of[-w/2,w/2]){K.rod([x,y0,z+e],[x+dir*(n-1)*.24,y1,z+e],.05,m);K.rod([x,y0+1,z+e],[x+dir*(n-1)*.24,y1+1,z+e],.028,m);for(let i=0;i<n;i+=4)K.cyl(.022,.022,1,m,x+dir*i*.24,y0+(i+1)*(y1-y0)/n+.5,z+e,6)}}

thing('Navy destroyer Visakhapatnam class (D66)','City places',{},(B,s,X)=>{
  const far=X.far,K=kit(far),{box,cyl,ball,rod,sign,rail,many,dark,glass}=K;
  const g1=paint('#8b949c'),g2=paint('#767f88'),deck=mat('#565c62'),red=mat('#7a2e28'),white=mat('#e8e8e2'),steel=metal('#aab0b6'),D=7;
  hull(K,[[-80,7.6,3],[-60,8.6,4.5],[-20,8.7,5],[20,8.4,5],[45,6.9,5],[62,4.6,4.8,7.8],[74,2.2,4.2,8.6],[83,.05,1,9.4]],D,g1,red,deck);
  const house=(x0,x1,b,y0,h,m=g1,t=.86)=>{const g=new T.BoxGeometry(x1-x0,h,b*2),p=g.attributes.position;for(let i=0;i<p.count;i++)if(p.getY(i)>0){p.setZ(i,p.getZ(i)*t);p.setX(i,p.getX(i)*.97)}g.computeVertexNormals();return K.add(g,m,(x0+x1)/2,y0+h/2,0)};
  house(-52,-24,7,D,6);house(-20,-4,6.4,D,5);house(8,34,7.2,D,6.5);
  /* bridge: hollow, glazed all round the front, with consoles and seats inside */
  const by=D+6.5,bx0=16,bx1=30,bw=5.6;box(bx1-bx0,.15,bw*2,deck,(bx0+bx1)/2,by+.08,0);for(const s of[-1,1]){box(bx1-bx0,1.2,.2,g1,23,by+.75,s*bw);box(bx1-bx0,.9,.2,g1,23,by+3,s*bw);for(let x=bx0;x<=bx1;x+=2)box(.14,1.2,.2,g1,x,by+1.95,s*bw)}
  box(.2,3.4,bw*2,g1,bx0,by+1.85,0);box(.2,1.2,bw*2,g1,bx1,by+.75,0);box(.2,.9,bw*2,g1,bx1,by+3,0);for(let z=-bw;z<=bw+.01;z+=1.4)box(.22,1.2,.14,g1,bx1,by+1.95,z);
  const win=new T.MeshPhysicalMaterial({color:'#7fb0c8',transparent:true,opacity:.35,roughness:.05,metalness:.3,side:T.DoubleSide});box(.04,1.2,bw*2,win,bx1-.05,by+1.95,0);for(const s of[-1,1])box(bx1-bx0,1.2,.04,win,23,by+1.95,s*(bw-.05));box(bx1-bx0+.6,.3,bw*2+.6,g2,23,by+3.55,0);
  if(!far){for(let z=-4;z<=4;z+=2){box(.7,.9,1.4,dark,bx1-1,by+.6,z);box(.05,.35,1.1,mat('#1f6f5a',{lit:'#4affc0'}),bx1-1.36,by+1.15,z)}for(const z of[-2,2]){cyl(.08,.1,.6,steel,bx1-2.6,by+.45,z,10);box(.5,.1,.5,mat('#20242a'),bx1-2.6,by+.8,z);box(.1,.6,.5,mat('#20242a'),bx1-2.85,by+1.15,z)}cyl(.35,.45,1,steel,23,by+.65,0,16)}
  /* bridge wings with ladders down to the deck below */for(const s of[-1,1]){box(3,.15,2,deck,28,by+.05,s*(bw+.9));rail([[26.5,by,s*(bw+1.9)],[29.5,by,s*(bw+1.9)],[29.5,by,s*bw]],1.1,steel,1.2);hatch(K,26.5,by+.1,s*(bw+.12),s>0?0:PI,g2)}
  house(17,27,3.6,by+3.7,2.6,g2);
  /* enclosed main mast with the four radar faces */
  const mm=by+6.3;house(17,23,2.8,mm,6,g1,.55);for(const[dx,dz,ry]of[[1,1,PI/4],[1,-1,3*PI/4],[-1,-1,-3*PI/4],[-1,1,-PI/4]]){const p=box(2,2,.15,mat('#c9ccc6'),20+dx*1.75,mm+2.6,dz*1.6);p.rotation.order='YXZ';p.rotation.y=ry;p.rotation.x=-.2}
  cyl(.14,.2,5,steel,20,mm+8.5,0,10);for(const h of[7,9])box(.15,.15,3.6,steel,20,mm+h,0);ball(.8,white,20,mm+11.3,0);
  /* after mast with the long-range radar */for(const s of[-1,1])rod([-41,D+6,s*2.2],[-44,D+17,0],.35,g2);rod([-47,D+6,0],[-44,D+17,0],.35,g2);cyl(.45,.45,.9,g2,-44,D+17.2,0);box(.6,3,5,mat('#b9bdb6'),-44,D+19,0);
  /* funnels */for(const x of[-16,-32]){house(x-4,x+2,3,D+5,6,g1,.7);box(4,1.2,3,dark,x-1,D+11.4,0);for(let k=0;k<4;k++)box(3,.1,3.6,dark,x-1,D+7+k*.7,0)}
  /* 76 mm gun, missile cells fore and aft, four close-in guns, torpedo tubes, decoys */
  cyl(2,2.4,.6,g2,56,D+.55,0);const tur=K.add(new T.SphereGeometry(1.8,far?10:24,far?8:12,0,PI*2,0,PI/2),g1,56,D+.8,0);tur.scale.set(1.2,.95,1);rod([57,D+1.8,0],[62,D+2.4,0],.16,dark);
  const cells=(x0,nx,nz,y)=>{box(nx*1.3+.5,.25,nz*1.3+.5,g2,x0+nx*.65,y+.12,0);for(let i=0;i<nx;i++)for(let j=0;j<nz;j++)box(1.1,.12,1.1,deck,x0+.65+i*1.3,y+.3,(j-(nz-1)/2)*1.3)};cells(38,4,4,D);cells(47,4,4,D);cells(-22+22.4,4,4,D);
  for(const[x,y,z]of[[5,D,7],[5,D,-7],[-49,D+6,5],[-49,D+6,-5]]){cyl(.9,1,.8,g2,x,y+.4,z,20);ball(.8,g1,x,y+1.3,z,1,.85,1);for(let i=0;i<4;i++)rod([x+.6,y+1.3+(i%2)*.12,z+(i<2?-.08:.08)],[x+2,y+1.45+(i%2)*.12,z+(i<2?-.08:.08)],.035,dark)}
  for(const s of[-1,1]){for(let i=0;i<5;i++){const t=cyl(.14,.14,5,g2,-1+0,D+.7+Math.floor(i/3)*.32,s*(6.6+(i%3-1)*.34),12);t.rotation.z=PI/2}
    for(let x=10;x<=32;x+=3.4)hatch(K,x,D,s*7.24,s>0?0:PI,g2);for(const x of[-48,-38,-28])hatch(K,x,D,s*7.04,s>0?0:PI,g2);hatch(K,-12,D,s*6.44,s>0?0:PI,g2);
    sign('D66',9,3.4,58,D-2.7,s*5.25,s<0?PI+.2:-.2,'#f4f4f0');rail([[-79.5,D,s*7.3],[-55,D,s*8.3],[-20,D,s*8.45],[20,D,s*8.15],[45,D,s*6.7],[62,7.8,s*4.4],[74,8.6,s*2.1]],1.1,steel,2.2);
    /* boats on davits, life rafts in canisters */for(const x of[-10,-6.5]){}{const x=-10;box(.3,2.6,.3,steel,x-3,D+1.3,s*7.6);box(.3,2.6,.3,steel,x+3,D+1.3,s*7.6);K.loft([[x-3.4,D+1.8,.5,.9,2.6,s*7.5],[x+1.5,D+1.8,.55,1,2.6,s*7.5],[x+3.6,D+2,.15,.2,2,s*7.5]],mat('#4a4f55'),24);box(4,.3,.9,dark,x-.6,D+2.45,s*7.5)}
    for(let x=-50;x<=-38;x+=1.8){const c=cyl(.42,.42,1.2,white,x,D+6.55,s*5.8,14);c.rotation.z=PI/2}
    /* stairs: main deck to the deckhouse roofs */ladder(K,-58,D,D+6,s*4.8,1,.9);ladder(K,34+.3+6,D,D+6.5,s*4.6,-1,.9);
    rail([[8,D+6.5,s*6.3],[15,D+6.5,s*6.3]],1.1,steel,1.7);rail([[-52,D+6,s*6],[-24,D+6,s*6]],1.1,steel,2.4);
    box(1.6,1.8,.3,dark,71,D-2,s*3.1);rod([71,D-1.5,s*3.2],[73,D+1.4,s*2.2],.09,dark);for(let x=64;x<=72;x+=4)cyl(.3,.3,.5,dark,x,8.3,s*1.4,10)}
  /* twin hangar doors, helideck with markings and a Sea King parked on it */
  for(const s of[-1,1]){box(.15,4.6,5.2,g2,-52.1,D+2.35,s*3.2);for(let y=.6;y<4.6;y+=.7)box(.2,.05,5.2,dark,-52.12,D+y,s*3.2)}
  const ring=K.add(new T.RingGeometry(5,5.45,48),white,-67,D+.05,0);ring.rotation.x=-PI/2;box(1,.05,6,white,-67,D+.06,0);box(6,.05,1,white,-67,D+.06,0);
  if(!far){const h=seaking(false,false),g=h.isObject3D?h:h.G;g.scale.setScalar(.8);g.position.set(-66,D-.05,0);K.G.add(g);
    for(const s of[-1,1])for(let x=-78;x<=-55;x+=4.6){box(.3,.12,1.4,white,x,D+.05,s*6.4)}}
  rod([-80,D,0],[-80,D+6,0],.1,steel);['#f39a2b','#f6f4ee','#1f8a3d'].forEach((c,i)=>box(2.4,.55,.05,mat(c),-81.4,D+5.6-i*.55,0));
  if(far)farCut(K.G,.9);X.add(K.G);nightLamps(X,K.G);
  return{info:'Destroyer 163 m: gun, missile cells, radar masts, glazed bridge, hangars and helideck',plot:[170,20],view:{az:40,el:18,zoom:1}}});

thing('Cruise liner','City places',{},(B,s,X)=>{
  const far=X.far,K=kit(far),{box,cyl,ball,rod,sign,rail,many,slab,glass,dark}=K;
  const white=paint('#f1f1ec'),navy=paint('#1d3b66'),red=mat('#8a2f28'),wood=mat('#b08a62'),steel=metal('#b8bec4'),D=12,cab=mat('#2c4a60',{metalness:.5,roughness:.15,lit:'#ffd38a'});
  hull(K,[[-92,11,4],[-70,13.5,6],[-20,14,7],[40,13.6,7],[65,10,7,12.5],[82,5,6,13.5],[96,.1,2,15]],D,white,red,wood);
  for(const s of[-1,1]){const st=[[-92,11],[-70,13.5],[-20,14],[40,13.6],[65,10],[82,5]];for(let i=0;i<st.length-1;i++){const[a,ba]=st[i],[b,bb]=st[i+1],l=Math.hypot(b-a,bb-ba),o=box(l,2.2,.12,navy,(a+b)/2,2.4,s*((ba+bb)/2*.985+.06));o.rotation.y=-s*Math.atan2(bb-ba,b-a)}
    const port=[];for(let x=-68;x<=38;x+=3)for(const y of[6,9])port.push([x,y,s*14.02]);if(!far)many(new T.BoxGeometry(1.1,1,.12),cab,port)}
  const tiers=[[-78,56,12.4],[-74,50,12],[-70,46,11.6],[-66,40,11],[-55,30,10],[-40,16,8]];let y=D;
  tiers.forEach(([a,b,w],i)=>{const wi=w-1.5;box(b-a,2.9,wi*2,white,(a+b)/2,y+1.45,0);box(b-a+3,.22,w*2+.4,white,(a+b)/2,y+3.01,0);
    /* cabins: glass doors, balcony dividers, glass balustrade */const wins=[],div=[];for(let x=a+2;x<b-1;x+=2.6)for(const s of[-1,1]){wins.push([x,y+1.3,s*(wi+.02)]);div.push([x+1.3,y+1.45,s*(wi+.75)])}
    if(!far){many(new T.BoxGeometry(1.7,2.2,.1),cab,wins);many(new T.BoxGeometry(.08,2.7,1.5),white,div);for(const s of[-1,1]){const gl=box(b-a,1,.05,new T.MeshPhysicalMaterial({color:'#9fd0e0',transparent:true,opacity:.3,roughness:.05,side:T.DoubleSide}),(a+b)/2,y+.6,s*(wi+1.5));box(b-a,.08,.12,steel,(a+b)/2,y+1.12,s*(wi+1.5))}}
    /* stern stair to the next deck, end doors */if(i<tiers.length-1){const na=tiers[i+1][0];ladder(K,na-3.4,y+(i?.12:0),y+3.12,(i%2?1:-1)*3,1,1.6);hatch(K,na-.06,y+3.12,(i%2?-1:1)*2,-PI/2,navy)}
    hatch(K,a-.06,y+(i?.12:0),(i%2?-1:1)*5,-PI/2,navy);rail([[a-1.4,y+3.12,-w],[a-1.4,y+3.12,w]],1.05,steel,2);y+=3.1});
  /* bridge with glass front and wings */box(.3,1.7,19,glass,30.2,D+4*3.1+1.6,0);for(const s of[-1,1]){box(4,2.4,2.6,white,27.5,D+4*3.1+1.5,s*10.8);box(3.6,1.2,.15,glass,27.5,D+4*3.1+1.8,s*12.15)}
  for(const x of[-34,-18]){slab([[-4,0],[-7,9],[1,9],[4,0]],6,navy,x,y,0,undefined,.3);box(6,.8,5,mat('#e0902c'),x-2.5,y+9.6,0);box(4,.7,3.4,dark,x-3,y+10.3,0)}
  rod([2,y,0],[2,y+11,0],.4,white);box(.4,.3,9,white,2,y+7,0);ball(1.8,white,12,y+1.6,0);ball(1.3,white,-6,y+1.2,3);rail([[-40,y,-7.8],[16,y,-7.8],[16,y,7.8],[-40,y,7.8]],1.05,steel,3);
  /* lifeboats on davits */for(let x=-55;x<=20;x+=12)for(const s of[-1,1]){K.loft([[x-4,D+4.6,.3,.4,2,s*13.3],[x-2.5,D+4.4,1.1,1.1,2.6,s*13.3],[x+2.5,D+4.4,1.1,1.1,2.6,s*13.3],[x+4.2,D+4.7,.3,.3,2,s*13.3]],mat('#e0772c'),24);box(5,.5,.1,cab,x,D+4.9,s*14.3);for(const e of[-3,3])box(.3,2.8,.3,steel,x+e,D+5.6,s*12.2),box(.3,.25,1.8,steel,x+e,D+6.9,s*13)}
  /* pool deck at the stern */const py=D+.02;box(9,.3,7,white,-85,py+.15,0);box(8,.1,6,mat('#3fb4cc',{roughness:.08}),-85,py+.34,0);if(!far)for(let x=-89;x<=-81;x+=2)for(const e of[-5.4,5.4]){box(.7,.12,1.8,navy,x,py+.45,e);box(.7,.08,.7,navy,x,py+.75,e+(e>0?.95:-.95)).rotation.x=e>0?-.9:.9;for(const q of[-.6,.6])box(.6,.4,.08,steel,x,py+.2,e+q)}
  for(const s of[-1,1]){rail([[-91.5,D,s*10.9],[-70,D,s*13.3],[-20,D,s*13.8],[40,D,s*13.4],[65,12.5,s*9.8],[82,13.5,s*4.8],[95,15,s*.2]],1.1,steel,2.5);
    sign('BAY OF BENGAL STAR',22,2.4,52,7.6,s*12.12,s<0?PI-.143:.143,'#1d3b66');
    /* shell door for the gangway */box(3,2.9,.14,navy,-18,4.4,s*14.03);box(2.4,2.5,.16,dark,-18,4.3,s*14.05)}
  if(far)farCut(K.G,.9);X.add(K.G);nightLamps(X,K.G);
  return{info:'Cruise liner 192 m: balcony cabins, decks linked by stairs, lifeboats, pool, bridge',plot:[200,32],view:{az:40,el:20,zoom:1}}});
