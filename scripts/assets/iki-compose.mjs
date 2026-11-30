// Export approved PNGs without redrawing. node scripts/assets/iki-compose.mjs [source-directory] [output-directory]
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {createCanvas,loadImage} from '@napi-rs/canvas';
const repo=fileURLToPath(new URL('../../',import.meta.url)),m=JSON.parse(fs.readFileSync(path.join(repo,'docs/iki-illustrations.json')));
const src=process.argv[2]||path.join(repo,m.sourceDirectory),out=process.argv[3]||path.join(repo,m.outputDirectory);
const hash=b=>crypto.createHash('sha256').update(b).digest('hex');
fs.mkdirSync(out,{recursive:true});
for(const item of [...m.scenes,...m.icons]){
 const bytes=fs.readFileSync(path.join(src,item.file));if(hash(bytes)!==item.sourceSha256)throw Error('Unapproved source: '+item.file);
 const img=await loadImage(bytes);if(img.width!==item.width||img.height!==item.height)throw Error('Dimensions: '+item.file);
 const canvas=createCanvas(img.width,img.height);canvas.getContext('2d').drawImage(img,0,0);
 const result=canvas.toBuffer('image/webp',item.key.startsWith('ic-')?100:m.quality);
 if(hash(result)!==item.sha256)throw Error('Output changed: '+item.key);
 fs.writeFileSync(path.join(out,item.key+'.webp'),result);
}
const b=fs.readFileSync(path.join(src,m.cover.file));if(hash(b)!==m.cover.sourceSha256)throw Error('Cover source changed');
const im=await loadImage(b),c=createCanvas(512,512);c.getContext('2d').drawImage(im,0,0,512,512);const result=c.toBuffer('image/webp',m.cover.quality);
if(hash(result)!==m.cover.sha256)throw Error('Cover changed');
fs.mkdirSync(path.join(out,'../covers'),{recursive:true});fs.writeFileSync(path.join(out,'../covers/iki.webp'),result);
console.log('IKI: 24 scenes, 11 icons and official cover verified and exported');
