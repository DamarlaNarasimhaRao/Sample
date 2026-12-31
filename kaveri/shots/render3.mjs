/* node shots/render3.mjs outdir first step count   (24 fps, frame numbers) */
import {open} from '../tools/browser.mjs';import {root} from '../tools/check.mjs';import fs from 'fs';
const[dir,first,step,count]=process.argv.slice(2);fs.mkdirSync(dir,{recursive:true});
const{p,close}=await open(root,'shots/film3.html');
for(let i=+first,n=0;i<52*24&&n<+count;i+=+step,n++){const u=await p.evaluate(t=>window.frame(t),i/24);fs.writeFileSync(`${dir}/f${String(i).padStart(4,'0')}.jpg`,Buffer.from(u.split(',')[1],'base64'))}
await close();console.log('ok')
