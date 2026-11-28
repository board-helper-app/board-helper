// The square cover of «Ики»: the front of the Russian box from the publisher's photo (cosmodrome.games),
// sources/dl-iki/web/og.jpg (1000 × 1000) → app/games/covers/iki.webp (512 × 512).
import fs from "node:fs";
import path from "node:path";
import { createCanvas, loadImage, root } from "./compose-kit.mjs";
const img = await loadImage(fs.readFileSync(path.join(root, "sources/dl-iki/web/og.jpg")));
const [x, y, s] = [172, 112, 722];   // the front face, without the side and the top of the box
const c = createCanvas(512, 512);
c.getContext("2d").drawImage(img, x, y, s, s, 0, 0, 512, 512);
fs.writeFileSync(path.join(root, "app/games/covers/iki.webp"), c.toBuffer("image/webp", 82));
console.log("covers/iki.webp", Math.round(fs.statSync(path.join(root, "app/games/covers/iki.webp")).size / 1024) + "KB");
