// The square cover of «Коварный Лис»: the front of the Russian box (Стиль Жизни) from the photo of Hobby Games,
// sources/dl-outfoxed/web/fox-01.jpg (1000 × 1000, the front alone) → app/games/covers/outfoxed.webp (512 × 512).
import fs from "node:fs";
import path from "node:path";
import { createCanvas, loadImage, root } from "./compose-kit.mjs";
const img = await loadImage(fs.readFileSync(path.join(root, "sources/dl-outfoxed/web/fox-01.jpg")));
const [x, y, w, h] = [10, 10, 980, 980];   // the front, without the thin white corners
const c = createCanvas(512, 512), cx = c.getContext("2d");
cx.imageSmoothingQuality = "high";
cx.drawImage(img, x, y, w, h, 0, 0, 512, 512);
const dest = path.join(root, "app/games/covers/outfoxed.webp");
fs.writeFileSync(dest, c.toBuffer("image/webp", 85));
console.log("covers/outfoxed.webp", Math.round(fs.statSync(dest).size / 1024) + "KB");
