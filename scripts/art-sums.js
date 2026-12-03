// Content sums of the game pictures, for the offline cache of the phone version (app/sw.js):
// after an update the phone downloads only the pictures whose sum changed.
// The Pages workflow runs it before publishing; app/art-sums.json is not kept in the repository.
const fs = require("fs"), path = require("path"), crypto = require("crypto");
const app = path.join(__dirname, "../app"), sums = {};
(function walk(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p);
    else if (e.name.endsWith(".webp")) sums[path.relative(app, p).split(path.sep).join("/")] = crypto.createHash("sha1").update(fs.readFileSync(p)).digest("hex").slice(0, 12);
  }
})(path.join(app, "games"));
fs.writeFileSync(path.join(app, "art-sums.json"), JSON.stringify(sums));
console.log(`art-sums.json: ${Object.keys(sums).length} pictures`);
