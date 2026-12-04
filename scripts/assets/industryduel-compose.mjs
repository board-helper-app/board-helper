// Encode the approved PNGs: node scripts/assets/industryduel-compose.mjs [scene-name…]
import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";
import { createCanvas, loadImage } from "@napi-rs/canvas";

import { roundRect, saver, UIB } from "./compose-kit.mjs";

const root = fileURLToPath(new URL("../../", import.meta.url));
const manifest = JSON.parse(fs.readFileSync(path.join(root, "docs/industryduel-illustrations.json"), "utf8"));
const source = path.join(root, manifest.sourceDirectory);
const sha256 = bytes => createHash("sha256").update(bytes).digest("hex");

async function encode(item, relativePath, quality, squareCover = false) {
  const bytes = fs.readFileSync(path.join(source, item.file));
  if (sha256(bytes) !== item.sourceSha256) throw new Error(`Unapproved source: ${item.file}`);
  const image = await loadImage(bytes);
  if (squareCover ? image.width !== image.height : image.width !== item.width || image.height !== item.height) {
    throw new Error(`Unexpected dimensions: ${item.file}`);
  }
  const canvas = createCanvas(item.width, item.height);
  canvas.getContext("2d").drawImage(image, 0, 0, item.width, item.height);
  const encoded = canvas.toBuffer("image/webp", quality);
  if (sha256(encoded) !== item.sha256) throw new Error(`Export differs from the manifest: ${relativePath}`);
  const output = path.join(root, relativePath);
  fs.mkdirSync(path.dirname(output), { recursive: true });
  fs.writeFileSync(output, encoded);
}

const selected = new Set(process.argv.slice(2));
for (const scene of manifest.scenes) {
  if (selected.size && !selected.has(scene.key)) continue;
  await encode(scene, path.join(manifest.outputDirectory, scene.key + ".webp"), manifest.quality);
}
if (!selected.size || selected.has("cover")) await encode(manifest.cover, manifest.cover.output, manifest.cover.quality, true);


const save = saver(path.join(root, manifest.outputDirectory));
// resources (p. 2): coal — a grey cube, metal — a blue ingot, oil — a yellow barrel, technology — a gear, money — a coin
function coal(x, cx, cy, r) { x.fillStyle = "#5B5F66"; roundRect(x, cx - r, cy - r, 2 * r, 2 * r, r * .25); x.fill(); x.fillStyle = "#80858D"; x.beginPath(); x.moveTo(cx - r * .7, cy - r * .2); x.lineTo(cx - r * .1, cy - r * .7); x.lineTo(cx + r * .4, cy - r * .3); x.lineTo(cx - r * .2, cy + r * .2); x.closePath(); x.fill(); }
function metal(x, cx, cy, r) { x.fillStyle = "#4F86C6"; x.beginPath(); x.moveTo(cx - r * .55, cy - r * .8); x.lineTo(cx + r * .55, cy - r * .8); x.lineTo(cx + r, cy + r * .8); x.lineTo(cx - r, cy + r * .8); x.closePath(); x.fill(); x.fillStyle = "#8DB6E3"; x.fillRect(cx - r * .45, cy - r * .7, r * .9, r * .3); }
function oil(x, cx, cy, r) { x.fillStyle = "#E3B52C"; roundRect(x, cx - r * .75, cy - r, r * 1.5, r * 2, r * .25); x.fill(); x.strokeStyle = "#9A7410"; x.lineWidth = Math.max(2, r * .15); for (const k of [-.45, .45]) { x.beginPath(); x.moveTo(cx - r * .75, cy + k * r); x.lineTo(cx + r * .75, cy + k * r); x.stroke(); } }
function tech(x, cx, cy, r) {
  x.fillStyle = "#C4492E"; x.beginPath();
  for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2, rr = i % 2 ? r * .78 : r; x.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); }
  x.closePath(); x.fill(); x.fillStyle = "#F7EBD3"; x.beginPath(); x.arc(cx, cy, r * .5, 0, Math.PI * 2); x.fill();
  x.fillStyle = "#E3B52C"; x.beginPath(); x.arc(cx, cy - r * .08, r * .22, 0, Math.PI * 2); x.fill(); x.fillRect(cx - r * .1, cy + r * .1, r * .2, r * .18);
}
function money(x, cx, cy, r, v) {
  x.fillStyle = "#B5793F"; x.beginPath(); x.arc(cx, cy, r, 0, Math.PI * 2); x.fill(); x.strokeStyle = "#7E4E22"; x.lineWidth = Math.max(2, r * .12); x.beginPath(); x.arc(cx, cy, r * .78, 0, Math.PI * 2); x.stroke();
  if (v !== undefined) { x.fillStyle = "#fff"; x.font = UIB(Math.round(r * .95)); x.textAlign = "center"; x.fillText(String(v), cx, cy + r * .34); }
}
function modern(x, cx, cy, r, color = "#5E9B4A") {
  x.fillStyle = color; roundRect(x, cx - r * .75, cy - r, r * 1.5, r * 2, r * .2); x.fill();
  x.strokeStyle = "#fff"; x.lineWidth = Math.max(2, r * .16); x.beginPath(); x.arc(cx, cy, r * .42, -0.3, Math.PI * 1.55); x.stroke();
  x.fillStyle = "#fff"; x.beginPath(); x.moveTo(cx + r * .42, cy - r * .32); x.lineTo(cx + r * .62, cy + r * .02); x.lineTo(cx + r * .2, cy + r * .02); x.closePath(); x.fill();
}
const jobs = {
  // inline icons, 96 × 96 on transparent
  "ic-coal": () => { const c = createCanvas(96, 96); coal(c.getContext("2d"), 48, 48, 36); save("ic-coal", c, 90); },
  "ic-metal": () => { const c = createCanvas(96, 96); metal(c.getContext("2d"), 48, 50, 40); save("ic-metal", c, 90); },
  "ic-oil": () => { const c = createCanvas(96, 96); oil(c.getContext("2d"), 48, 48, 42); save("ic-oil", c, 90); },
  "ic-tech": () => { const c = createCanvas(96, 96); tech(c.getContext("2d"), 48, 48, 44); save("ic-tech", c, 90); },
  "ic-money": () => { const c = createCanvas(96, 96); money(c.getContext("2d"), 48, 48, 44); save("ic-money", c, 90); },
  "ic-modern": () => { const c = createCanvas(96, 96); modern(c.getContext("2d"), 48, 48, 44); save("ic-modern", c, 90); },
};
const only = process.argv.slice(2);
for (const [name, job] of Object.entries(jobs)) if (!only.length || only.includes(name)) await job();
