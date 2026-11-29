// The square cover of «Мой магазин игрушек»: the front of the Russian box (Стиль Жизни) from the photo of Hobby Games,
// sources/dl-toyshop/web/Moy_Magazin_Igrushek_01.jpg (866 × 1000, the box over a ruler) → app/games/covers/toyshop.webp (512 × 512).
import fs from "node:fs";
import path from "node:path";
import { createCanvas, loadImage, root } from "./compose-kit.mjs";
const img = await loadImage(fs.readFileSync(path.join(root, "sources/dl-toyshop/web/Moy_Magazin_Igrushek_01.jpg")));
const [x, y, w, h] = [10, 6, 846, 862];   // the front of the box, without the ruler below
const c = createCanvas(512, 512), cx = c.getContext("2d");
cx.imageSmoothingQuality = "high";
cx.drawImage(img, x, y, w, h, 0, 0, 512, 512);
const dest = path.join(root, "app/games/covers/toyshop.webp");
fs.writeFileSync(dest, c.toBuffer("image/webp", 85));
console.log("covers/toyshop.webp", Math.round(fs.statSync(dest).size / 1024) + "KB");
