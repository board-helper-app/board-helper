// The square cover of «Роскошь: Дуэль»: the front of the Russian box (Стиль Жизни) from the photo of hobbygames.ru,
// sources/dl-splendorduel/web/hg00.jpg (1000 × 1000) → app/games/covers/splendorduel.webp (512 × 512).
import fs from "node:fs";
import path from "node:path";
import { createCanvas, loadImage, root } from "./compose-kit.mjs";
const img = await loadImage(fs.readFileSync(path.join(root, "sources/dl-splendorduel/web/hg00.jpg")));
const [x, y, s] = [192, 140, 500];   // the title and the crown, without the sides of the box
const c = createCanvas(512, 512);
c.getContext("2d").drawImage(img, x, y, s, s, 0, 0, 512, 512);
const out = path.join(root, "app/games/covers/splendorduel.webp");
fs.writeFileSync(out, c.toBuffer("image/webp", 82));
console.log("covers/splendorduel.webp", Math.round(fs.statSync(out).size / 1024) + "KB");
