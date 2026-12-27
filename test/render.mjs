// Test only: one toy auto-rickshaw made from simple shapes, turned a full circle. Job PART renders its own frames.
import {chromium} from 'playwright'; import fs from 'fs'; import path from 'path';
const PART=+(process.env.PART||0), PARTS=+(process.env.PARTS||40), PER=2, TOTAL=PARTS*PER;
const page=`<body style="margin:0"><script type="importmap">{"imports":{"three":"/three/three.module.js"}}</script><script type="module">
import * as T from 'three';
const R=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});R.setSize(540,960);document.body.append(R.domElement);
const S=new T.Scene();S.background=new T.Color('#bfe3f5');const C=new T.PerspectiveCamera(35,540/960,.1,100);C.position.set(0,3,9);C.lookAt(0,.8,0);
S.add(new T.HemisphereLight('#ffffff','#8a6a4a',1.6));const sun=new T.DirectionalLight('#ffffff',2);sun.position.set(4,8,5);S.add(sun);
const car=new T.Group();S.add(car);const add=(g,c,x,y,z,p=car)=>{const m=new T.Mesh(g,new T.MeshStandardMaterial({color:c}));m.position.set(x,y,z);p.add(m);return m};
add(new T.BoxGeometry(2.2,.7,1.3),'#f5c518',0,.75,0);add(new T.BoxGeometry(1.5,.9,1.25),'#1f7a3a',-.3,1.55,0);add(new T.BoxGeometry(1.7,.14,1.4),'#f5c518',-.25,2.05,0);
add(new T.BoxGeometry(.05,.6,1),'#2b3a4a',.48,1.55,0);add(new T.SphereGeometry(.14,20,12),'#fff6c0',1.12,.85,0);
for(const[x,z]of[[1,0],[-.75,.68],[-.75,-.68]])add(new T.CylinderGeometry(.36,.36,.24,28),'#17171b',x,.36,z).rotation.x=Math.PI/2;
add(new T.CylinderGeometry(3,3,.1,48),'#b98a5e',0,-.05,0,S);
window.frame=a=>{car.rotation.y=a;R.render(S,C);return R.domElement.toDataURL('image/png')};window.ready=1;
</script>`;
const b=await chromium.launch({args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']}),p=await b.newPage({viewport:{width:540,height:960}});
p.on('pageerror',e=>{console.log(e.message);process.exit(1)});
await p.route('http://test.local/**',r=>{const u=new URL(r.request().url()).pathname;u==='/'?r.fulfill({contentType:'text/html',body:page}):r.fulfill({contentType:'text/javascript',body:fs.readFileSync(path.join('node_modules/three/build',path.basename(u)))})});
await p.goto('http://test.local/');await p.waitForFunction('window.ready');fs.mkdirSync('out',{recursive:true});
for(let i=PART*PER;i<(PART+1)*PER;i++){const d=await p.evaluate(a=>window.frame(a),i/TOTAL*Math.PI*2);fs.writeFileSync(`out/f${String(i).padStart(3,'0')}.png`,Buffer.from(d.split(',')[1],'base64'))}
await b.close();
