// Export the approved illustrations without redrawing or stretching them.
// node scripts/assets/splendorduel-compose.mjs [sheet-directory] [output-directory]
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {createCanvas,loadImage} from '@napi-rs/canvas';

const repo=fileURLToPath(new URL('../../',import.meta.url));
const manifest=JSON.parse(fs.readFileSync(path.join(repo,'docs/splendorduel-illustrations.json'),'utf8'));
const source=process.argv[2]||path.join(repo,manifest.sourceDirectory);
const output=process.argv[3]||path.join(repo,manifest.outputDirectory);
const images=new Map();
for(const sheet of manifest.sheets){
  const bytes=fs.readFileSync(path.join(source,sheet.file));
  const hash=crypto.createHash('sha256').update(bytes).digest('hex');
  if(hash!==sheet.sha256)throw Error('Unapproved source sheet: '+sheet.file);
  const img=await loadImage(bytes);
  if(img.width!==sheet.width||img.height!==sheet.height)throw Error('Source dimensions: '+sheet.file);
  images.set(sheet.file,img);
}
fs.mkdirSync(output,{recursive:true});
for(const scene of manifest.scenes){
  const [x,y,w,h]=scene.box,canvas=createCanvas(w,h);
  canvas.getContext('2d').drawImage(images.get(scene.sheet),x,y,w,h,0,0,w,h);
  const bytes=canvas.toBuffer('image/webp',manifest.quality);
  fs.writeFileSync(path.join(output,scene.key+'.webp'),bytes);
  console.log(`${scene.key}: ${w} × ${h}`);
}

// The square cover is also an approved, immutable source.
const coverBytes=fs.readFileSync(path.join(source,manifest.cover.file));
if(crypto.createHash("sha256").update(coverBytes).digest("hex")!==manifest.cover.sourceSha256)throw Error("Unapproved cover");
const coverImage=await loadImage(coverBytes),coverCanvas=createCanvas(512,512);
coverCanvas.getContext("2d").drawImage(coverImage,0,0,512,512);
const coverOutput=path.join(output,"../covers/splendorduel.webp");
fs.mkdirSync(path.dirname(coverOutput),{recursive:true});
fs.writeFileSync(coverOutput,coverCanvas.toBuffer("image/webp",manifest.cover.quality));
