// Export only the approved originals. node scripts/assets/korova-compose.mjs [source-directory] [output-directory]
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {createCanvas,loadImage} from '@napi-rs/canvas';
const repo=fileURLToPath(new URL('../../',import.meta.url));
const m=JSON.parse(fs.readFileSync(path.join(repo,'docs/korova-illustrations.json')));
const src=process.argv[2]||path.join(repo,m.sourceDirectory),out=process.argv[3]||path.join(repo,m.outputDirectory);
const hash=b=>crypto.createHash('sha256').update(b).digest('hex');
fs.mkdirSync(out,{recursive:true});
for(const item of [...m.scenes,{...m.cover,key:'cover'}]){
 const bytes=fs.readFileSync(path.join(src,item.file));
 if(hash(bytes)!==item.sourceSha256)throw Error('Unapproved source: '+item.file);
 const im=await loadImage(bytes),cover=item.key==='cover';
 if(!cover&&(im.width!==item.width||im.height!==item.height))throw Error('Dimensions changed: '+item.file);
 const c=createCanvas(item.width,item.height);c.getContext('2d').drawImage(im,0,0,item.width,item.height);
 const result=c.toBuffer('image/webp',cover?item.quality:m.quality);
 if(hash(result)!==item.sha256)throw Error('Output changed: '+item.key);
 const dest=cover?path.join(out,'../covers/korova.webp'):path.join(out,item.key+'.webp');
 fs.mkdirSync(path.dirname(dest),{recursive:true});fs.writeFileSync(dest,result);
}
console.log('Korova: 11 approved illustrations and official cover verified and exported');
