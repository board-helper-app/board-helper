// Encode the approved PNGs: node scripts/assets/slywolf-compose.mjs [scene-name…]
import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";
import { createCanvas, loadImage } from "@napi-rs/canvas";

const root = fileURLToPath(new URL("../../", import.meta.url));
const manifest = JSON.parse(fs.readFileSync(path.join(root, "docs/slywolf-illustrations.json"), "utf8"));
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
console.log("Sly Wolf: approved assets exported.");
