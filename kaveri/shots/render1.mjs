/* node shots/render1.mjs outdir first step count   (24 fps) */
import {open} from '../tools/browser.mjs';import {root} from '../tools/check.mjs';import fs from 'fs';
const[dir,first,step,count]=process.argv.slice(2);fs.mkdirSync(dir,{recursive:true});
const{p,close}=await open(root,'shots/shot1.html');p.on('console',m=>{if(m.type()==='log')console.log(m.text())});
for(let i=+first,n=0;i<120&&n<+count;i+=+step,n++){const u=await p.evaluate(t=>window.frame(t),i/24);fs.writeFileSync(`${dir}/f${String(i).padStart(4,'0')}.jpg`,Buffer.from(u.split(',')[1],'base64'))}
await close();console.log('ok')
