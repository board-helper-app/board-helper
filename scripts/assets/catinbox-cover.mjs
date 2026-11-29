// The square cover of «Кот в коробке»: the Russian box (Choo Choo Games) from the publisher's 3D render,
// sources/dl-catinbox/web/cc-uIM41WdTrEuZaaxmE3OgeSDDpSsYu7NoFmZd5Rpj.png (1500 × 1463, transparent background),
// the whole box on a light background, as the cover of «Вперёд, маскот!» from the same publisher.
// The box is wide: a square of its front face would cut the title. → app/games/covers/catinbox.webp (512 × 512).
import fs from "node:fs";
import path from "node:path";
import { createCanvas, loadImage, root } from "./compose-kit.mjs";

const img = await loadImage(fs.readFileSync(path.join(root, "sources/dl-catinbox/web/cc-uIM41WdTrEuZaaxmE3OgeSDDpSsYu7NoFmZd5Rpj.png")));
// the box lies within x 188–1359, y 330–1227 of the render: a square around it with a small margin
const [x, y, s] = [158, 164, 1232];
if (x + s > img.width || y + s > img.height) throw new Error("Unexpected source image size");
const c = createCanvas(512, 512), cx = c.getContext("2d");
cx.fillStyle = "#F3EEE6"; cx.fillRect(0, 0, 512, 512);
cx.imageSmoothingQuality = "high";
cx.drawImage(img, x, y, s, s, 0, 0, 512, 512);
const dest = path.join(root, "app/games/covers/catinbox.webp");
fs.writeFileSync(dest, c.toBuffer("image/webp", 88));
console.log("covers/catinbox.webp", Math.round(fs.statSync(dest).size / 1024) + "KB");
