/* SHAPE - small helpers for the sculpted animals: smooth curved tails and necks, and parts that sit exactly on the skin. */
import {T} from '../00_core/ricks_style_kit.js';
import {cl,mix,V} from '../00_core/kitx.js';
/* one round body along a curve. P = [[x,y,z,r],...]. No knots or kinks at the points, unlike a chain of cones */
export function spl(c,b,k,P,o={}){(c.sp??={})[b]??=P;const sz=o.sz||1,cv=new T.CatmullRomCurve3(P.map(p=>V(p[0],p[1],p[2]||0)),false,'centripetal'),m=P.length-1,N=o.n||Math.max(8,m*7),t0=o.from||0,t1=o.to??1,Q=[];
  for(let i=0;i<=N;i++){const t=mix(t0,t1,i/N),q=cv.getPoint(t),f=t*m,j=Math.min(m-1,f|0),u=f-j,e=u*u*(3-2*u);Q.push([q.x,q.y,q.z,mix(P[j][3],P[j+1][3],mix(u,e,.5))])}
  const R=Math.max(...Q.map(q=>q[3])),ax=i=>Q.map(q=>q[i]);
  return c._({b,k,c:o.c,lo:[0,1,2].map(i=>Math.min(...ax(i))-R),hi:[0,1,2].map(i=>Math.max(...ax(i))+R),f:(x,y,z)=>{let d=1e9;for(let i=0;i<N;i++){const a=Q[i],e=Q[i+1],D0=e[0]-a[0],D1=e[1]-a[1],D2=e[2]-a[2],X=x-a[0],Y=y-a[1],Z=z-a[2],t=cl((X*D0+Y*D1+Z*D2)/(D0*D0+D1*D1+D2*D2||1e-9)),u=X-D0*t,v=Y-D1*t,w=(Z-D2*t)/sz,l=Math.hypot(u,v,w)||1e-9,s=sz===1?1:1/Math.sqrt((u*u+v*v+w*w/(sz*sz))/(l*l));d=Math.min(d,(l-mix(a[3],e[3],t))*s)}return d}})}
/* moves points to the skin (off = how far outside it) */
export function skinned(c,pts,off=0,only){const f=c.field(only&&c.p.filter(only)),e=1e-4;return pts.map(p=>{const q=[p[0],p[1],p[2]||0];for(let i=0;i<8;i++){const d=f(...q)-off,g=[0,1,2].map(a=>{const A=q.slice(),B=q.slice();A[a]+=e;B[a]-=e;return(f(...A)-f(...B))/(2*e)}),l=g[0]**2+g[1]**2+g[2]**2||1;for(let a=0;a<3;a++)q[a]-=g[a]*d/l}return q})}
/* a line (mouth, crease) that lies on the skin all along */
export function onskin(c,pts,off,n=9){const cv=new T.CatmullRomCurve3(pts.map(p=>V(...p)));return skinned(c,Array.from({length:n},(_,i)=>cv.getPoint(i/(n-1)).toArray()),off)}
/* from a point inside, goes out along dir to the skin */
export function ray(c,p,dir,off=0,max=2){const f=c.field(),D=V(...dir).normalize();let a=0,b=max;const at=t=>f(p[0]+D.x*t,p[1]+D.y*t,p[2]+D.z*t);if(at(0)>0)return p.slice();for(let t=0;t<max;t+=max/60)if(at(t)>0){b=t;a=t-max/60;break}for(let i=0;i<18;i++){const m=(a+b)/2;at(m)>0?b=m:a=m}const t=(a+b)/2+off;return[p[0]+D.x*t,p[1]+D.y*t,p[2]+D.z*t]}
/* eye place: the ball must sit in the skin, not float on a stalk and not be buried */
export function seat(c,x,y,z,r,dir,lo=-.45,hi=.12){const f=c.field(),D=V(...dir).normalize(),at=t=>f(x+D.x*t,y+D.y*t,z+D.z*t)/r,d=at(0);if(d>=lo&&d<=hi)return[x,y,z];const w=d<lo?-.25:-.05,s=d<lo?1:-1;let a=0;for(let i=1;i<=80;i++){const t=s*i*r*.1,v=at(t);if(s>0?v>=w:v<=w){a=t;break}}return[x+D.x*a,y+D.y*a,z+D.z*a]}
