// «Дорога ярости: Вендетта»: our own top-down diagrams in the colours of the box, the inline icon of the movement die and
// the square cover cut from the publisher's photo of the Russian box (sources/dl-thunderroad/web/vendetta-01.jpg).
// Run: node scripts/assets/thunderroad-compose.mjs [name…]
import fs from "node:fs";
import path from "node:path";
import { root, src, createCanvas, loadImage, UI, UIB, DISP, roundRect } from "./compose-kit.mjs";

const OUT = path.join(root, "app", "games", "thunderroad-art");
fs.mkdirSync(OUT, { recursive: true });
const W = 768, H = 512;
const C = {
  paper: "#F3E8D6", paper2: "#E9D9BF", ink: "#2B1D1A", muted: "#6E5A4E", red: "#C8372D", redDark: "#8E2219", orange: "#E8822A",
  road: "#4B4543", roadEdge: "#6E6764", sand: "#E3B062", sandEdge: "#B98A43", mud: "#5C3B2B", mudEdge: "#3E2519",
  rock: "#8A7660", yellow: "#F2C230", hazard: "#D7402B", good: "#3E8E5E", purple: "#6E4AA8", navy: "#1F2547", green: "#86C440",
  grey: "#55585E", white: "#FFFFFF",
};
const CREW = { orange: "#E8822A", blue: "#7FA7D6", green: "#4E9A68", white: "#D8D6D2" };

function sheet(draw) {
  const c = createCanvas(W, H), x = c.getContext("2d");
  x.fillStyle = C.paper; x.fillRect(0, 0, W, H);
  // a band of red at the top, as on the box
  x.fillStyle = C.red; x.fillRect(0, 0, W, 8);
  x.textBaseline = "alphabetic"; x.lineJoin = "round"; x.lineCap = "round";
  draw(x);
  return c;
}
function title(x, s, X = 28, Y = 52) { x.font = DISP(26); x.fillStyle = C.redDark; x.textAlign = "left"; x.fillText(s, X, Y); }
function say(x, s, X, Y, o = {}) {
  x.font = o.bold ? UIB(o.size || 22) : UI(o.size || 22); x.fillStyle = o.color || C.ink; x.textAlign = o.align || "center";
  const lines = String(s).split("\n"), lh = (o.size || 22) * 1.22;
  lines.forEach((l, i) => x.fillText(l, X, Y + i * lh));
}
function poly(x, pts, fill, stroke, lw = 2) {
  x.beginPath(); pts.forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b))); x.closePath();
  if (fill) { x.fillStyle = fill; x.fill(); }
  if (stroke) { x.strokeStyle = stroke; x.lineWidth = lw; x.stroke(); }
}
function rrect(x, X, Y, w, h, r, fill, stroke, lw = 2) {
  roundRect(x, X, Y, w, h, r);
  if (fill) { x.fillStyle = fill; x.fill(); }
  if (stroke) { x.strokeStyle = stroke; x.lineWidth = lw; x.stroke(); }
}
function circle(x, X, Y, r, fill, stroke, lw = 2) {
  x.beginPath(); x.arc(X, Y, r, 0, Math.PI * 2);
  if (fill) { x.fillStyle = fill; x.fill(); }
  if (stroke) { x.strokeStyle = stroke; x.lineWidth = lw; x.stroke(); }
}
function arrow(x, x1, y1, x2, y2, color = C.red, lw = 5) {
  x.strokeStyle = color; x.fillStyle = color; x.lineWidth = lw;
  x.beginPath(); x.moveTo(x1, y1); x.lineTo(x2, y2); x.stroke();
  const a = Math.atan2(y2 - y1, x2 - x1), s = lw * 3.2;
  x.beginPath(); x.moveTo(x2 + Math.cos(a) * s * 0.4, y2 + Math.sin(a) * s * 0.4);
  x.lineTo(x2 - Math.cos(a - 0.5) * s, y2 - Math.sin(a - 0.5) * s); x.lineTo(x2 - Math.cos(a + 0.5) * s, y2 - Math.sin(a + 0.5) * s); x.closePath(); x.fill();
}
function cross(x, X, Y, r, color = C.red, lw = 7) {
  x.strokeStyle = color; x.lineWidth = lw;
  x.beginPath(); x.moveTo(X - r, Y - r); x.lineTo(X + r, Y + r); x.moveTo(X + r, Y - r); x.lineTo(X - r, Y + r); x.stroke();
}

/* a road cell: a chevron pointing forward (to the right); kinds: road, sand, mud, rock (impassable), hazard */
function chevron(x, X, Y, w, h, kind = "road", o = {}) {
  const n = Math.min(10, w * 0.2), pts = [[X, Y], [X + w - n, Y], [X + w, Y + h / 2], [X + w - n, Y + h], [X, Y + h], [X + n, Y + h / 2]];
  const fill = { road: C.road, sand: C.sand, mud: C.mud, rock: C.rock, hazard: C.road }[kind] || C.road;
  const edge = { road: C.roadEdge, sand: C.sandEdge, mud: C.mudEdge, rock: C.rock, hazard: C.roadEdge }[kind] || C.roadEdge;
  poly(x, pts, o.fill || fill, o.stroke || edge, o.lw || 2);
  if (kind === "rock") {
    // a double yellow border
    poly(x, pts, null, C.yellow, 4);
    const k = 6, inner = [[X + k, Y + k], [X + w - n - k * 0.6, Y + k], [X + w - k * 1.2, Y + h / 2], [X + w - n - k * 0.6, Y + h - k], [X + k, Y + h - k], [X + n + k * 0.6, Y + h / 2]];
    poly(x, inner, null, C.yellow, 2);
  }
  if (kind === "mud") { x.strokeStyle = "#7A5240"; x.lineWidth = 2; x.beginPath(); x.ellipse(X + w / 2, Y + h / 2, w * 0.22, h * 0.18, 0, 0, Math.PI * 2); x.stroke(); }
  if (kind === "hazard") hazardMark(x, X + w / 2, Y + h / 2, Math.min(w, h) * 0.32);
  if (o.mark) { poly(x, pts, null, o.mark, 4); }
}
function hazardMark(x, X, Y, s) {
  // the red double triangle
  for (const d of [-s * 0.35, s * 0.35]) poly(x, [[X + d - s * 0.45, Y - s * 0.6], [X + d + s * 0.55, Y], [X + d - s * 0.45, Y + s * 0.6]], null, C.hazard, 3);
}
// the cells of a tile: rows (lanes) are offset by half a cell; returns the centre of a cell
function tile(x, X, Y, cols, rows, w, h, kindAt = () => "road", o = {}) {
  const centers = {};
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const cx = X + c * w + (r % 2) * w / 2, cy = Y + r * h, kind = kindAt(r, c);
    if (kind === null) continue;
    chevron(x, cx, cy, w, h, kind, o.mark && o.mark(r, c) ? { mark: o.mark(r, c) } : {});
    centers[r + "," + c] = [cx + w / 2, cy + h / 2];
  }
  return centers;
}

/* a car from above, facing right (or left when inoperable); size 1–3 */
function car(x, X, Y, size, color, o = {}) {
  const L = [0, 34, 42, 52][size], Wd = [0, 20, 24, 30][size];
  x.save(); x.translate(X, Y); if (o.k) x.scale(o.k, o.k); if (o.back) x.rotate(Math.PI); if (o.angle) x.rotate(o.angle);
  x.fillStyle = "#1E1716";
  for (const [a, b] of [[-L * 0.32, -Wd / 2 - 3], [L * 0.2, -Wd / 2 - 3], [-L * 0.32, Wd / 2 - 3], [L * 0.2, Wd / 2 - 3]]) rrect(x, a, b, L * 0.18, 6, 2, "#1E1716");
  rrect(x, -L / 2, -Wd / 2, L, Wd, 6, color, "#2B1D1A", 2);
  rrect(x, L * 0.06, -Wd / 2 + 4, L * 0.2, Wd - 8, 3, "#2B2B33");
  rrect(x, -L * 0.38, -Wd / 2 + 5, L * 0.3, Wd - 10, 2, "rgba(0,0,0,.22)");
  x.restore();
}
function wreck(x, X, Y, k = 1) {
  x.save(); x.translate(X, Y); x.scale(k, k);
  rrect(x, -17, -10, 34, 20, 5, "#2E2A29", "#000", 2);
  x.strokeStyle = "#5A5250"; x.lineWidth = 2; x.beginPath(); x.moveTo(-10, -6); x.lineTo(4, 5); x.moveTo(6, -7); x.lineTo(-2, 6); x.stroke();
  x.restore();
}
function chopper(x, X, Y, s, color) {
  x.save(); x.translate(X, Y);
  x.strokeStyle = "#2B1D1A"; x.lineWidth = 3;
  x.beginPath(); x.moveTo(-s * 0.2, 0); x.lineTo(-s * 0.85, 0); x.stroke();
  rrect(x, -s * 0.95, -s * 0.12, s * 0.12, s * 0.24, 2, color, "#2B1D1A", 2);
  x.beginPath(); x.ellipse(s * 0.05, 0, s * 0.32, s * 0.2, 0, 0, Math.PI * 2); x.fillStyle = color; x.fill(); x.stroke();
  // the rotor as a spinning disc with two thin blades
  circle(x, s * 0.05, 0, s * 0.5, "rgba(43,29,26,.16)", "rgba(43,29,26,.45)", 1.5);
  x.strokeStyle = "rgba(43,29,26,.7)"; x.lineWidth = 2;
  x.beginPath(); x.moveTo(s * 0.05 - s * 0.46, -s * 0.12); x.lineTo(s * 0.05 + s * 0.46, s * 0.12); x.moveTo(s * 0.05 - s * 0.12, s * 0.46); x.lineTo(s * 0.05 + s * 0.12, -s * 0.46); x.stroke();
  circle(x, s * 0.05, 0, s * 0.07, "#2B1D1A");
  x.restore();
}
/* dice */
function pips(x, X, Y, s, n, color) {
  const p = { 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, -1], [-1, 1], [1, 1]], 5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], 6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]] }[n];
  for (const [a, b] of p) circle(x, X + a * s * 0.26, Y + b * s * 0.26, s * 0.09, color);
}
function die(x, X, Y, s, fill, face, ink = C.white) {
  rrect(x, X - s / 2, Y - s / 2, s, s, s * 0.18, fill, "#2B1D1A", 2.5);
  if (typeof face === "number") pips(x, X, Y, s, face, ink);
  else if (typeof face === "function") face(X, Y, s);
  else if (face) { x.font = UIB(s * 0.42); x.fillStyle = ink; x.textAlign = "center"; x.fillText(face, X, Y + s * 0.15); }
}
const roadDie = (x, X, Y, s, n = 3) => die(x, X, Y, s, "#4D4F55", String(n), C.yellow);
const stuntDie = (x, X, Y, s, n = 4) => die(x, X, Y, s, C.green, String(n), "#1E2A12");
function crosshair(x, X, Y, r, color) {
  x.strokeStyle = color; x.lineWidth = Math.max(2, r * 0.18);
  x.beginPath(); x.arc(X, Y, r, 0, Math.PI * 2); x.stroke();
  x.beginPath(); x.arc(X, Y, r * 0.45, 0, Math.PI * 2); x.stroke();
  x.beginPath(); x.moveTo(X - r * 1.35, Y); x.lineTo(X - r * 0.7, Y); x.moveTo(X + r * 0.7, Y); x.lineTo(X + r * 1.35, Y);
  x.moveTo(X, Y - r * 1.35); x.lineTo(X, Y - r * 0.7); x.moveTo(X, Y + r * 0.7); x.lineTo(X, Y + r * 1.35); x.stroke();
}
const shootDie = (x, X, Y, s, label = "M-S") => die(x, X, Y, s, C.navy, (a, b, z) => {
  crosshair(x, a, b - z * 0.1, z * 0.16, "#F3E8D6");
  x.font = UIB(z * 0.24); x.fillStyle = "#F3E8D6"; x.textAlign = "center"; x.fillText(label, a, b + z * 0.36);
});
function burst(x, X, Y, r, color = C.white) {
  const pts = []; for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2, k = i % 2 ? 0.55 : 1; pts.push([X + Math.cos(a) * r * k, Y + Math.sin(a) * r * k]); }
  poly(x, pts, color, null);
}
const slamDie = (x, X, Y, s, top = false) => die(x, X, Y, s, "#D9342B", (a, b, z) => {
  // two cars, the one that moves is drawn in white with a burst
  rrect(x, a - z * 0.28, b - z * 0.3, z * 0.56, z * 0.22, 4, top ? C.white : "#7A1A12");
  rrect(x, a - z * 0.28, b + z * 0.04, z * 0.56, z * 0.22, 4, top ? "#7A1A12" : C.white);
});
function chevArrow(x, X, Y, s, color) { poly(x, [[X - s * 0.5, Y - s * 0.45], [X + s * 0.1, Y - s * 0.45], [X + s * 0.5, Y], [X + s * 0.1, Y + s * 0.45], [X - s * 0.5, Y + s * 0.45], [X - s * 0.1, Y]], color, null); }
const dirDie = (x, X, Y, s) => die(x, X, Y, s, C.purple, (a, b, z) => { chevArrow(x, a - z * 0.12, b, z * 0.36, "#B79BE0"); chevArrow(x, a + z * 0.16, b, z * 0.36, "#F3E8D6"); });
const moveDie = (x, X, Y, s, n = 5, color = CREW.orange) => die(x, X, Y, s, color, n, "#1E1716");

/* tokens: a square tile with a word */
function token(x, X, Y, s, fill, word, o = {}) {
  rrect(x, X - s / 2, Y - s / 2, s, s, 6, fill, "#1E1716", 2.5);
  if (o.draw) o.draw(X, Y, s);
  if (word) say(x, word, X, Y + s / 2 + 26, { size: o.size || 20, bold: true, color: o.color || C.ink });
}
const faceDown = (x, X, Y, s) => token(x, X, Y, s, "#3A2F2C", "", { draw: (a, b, z) => hazardMark(x, a, b, z * 0.34) });
const damageBack = (x, X, Y, s) => token(x, X, Y, s, "#2E2A29", "", { draw: (a, b, z) => { circle(x, a, b, z * 0.26, null, "#B4423A", 4); say(x, "!", a, b + z * 0.13, { size: z * 0.36, bold: true, color: "#B4423A" }); } });

/* a dashboard: size word, the movement slot, the coast slot (two dots), «Конец хода», two damage slots below */
function dashboard(x, X, Y, w, size, color, o = {}) {
  const h = w * 0.42;
  rrect(x, X, Y, w, h, 10, "#2E2A29", "#1E1716", 2.5);
  rrect(x, X, Y, w, h * 0.2, 8, color);
  say(x, ["", "МАЛАЯ", "СРЕДНЯЯ", "БОЛЬШАЯ"][size], X + 12, Y + h * 0.15, { size: Math.max(13, w * 0.065), bold: true, align: "left", color: "#1E1716" });
  // the size mark (a crosshair, bigger for a bigger car)
  crosshair(x, X + w * 0.16, Y + h * 0.6, [0, 6, 9, 12][size] * w / 180, "#E8D9C2");
  // the movement slot
  rrect(x, X + w * 0.38, Y + h * 0.3, w * 0.24, h * 0.42, 6, "#4A4442", "#9A8F86", 2);
  if (o.die) moveDie(x, X + w * 0.5, Y + h * 0.51, w * 0.17, o.die, color);
  // «Конец хода»
  rrect(x, X + w * 0.38, Y + h * 0.76, w * 0.24, h * 0.18, 4, "#4A4442", "#9A8F86", 1.5);
  // the coast slot with two dots
  rrect(x, X + w * 0.72, Y + h * 0.32, w * 0.2, h * 0.38, 6, "#4A4442", "#9A8F86", 2);
  circle(x, X + w * 0.78, Y + h * 0.8, w * 0.018, "#E8D9C2"); circle(x, X + w * 0.86, Y + h * 0.8, w * 0.018, "#E8D9C2");
  // the damage slots under the board
  for (const k of [0.25, 0.55]) rrect(x, X + w * k, Y + h + 4, w * 0.22, h * 0.36, 4, "#3A3332", "#1E1716", 2);
  return h;
}

const plates = {
  board: () => sheet(x => {
    title(x, "ИГРОВОЕ ПОЛЕ");
    const w = 46, h = 34, Y = 160, kinds = [
      (r, c) => (r === 0 && c === 3 ? "sand" : r === 4 && c === 0 ? "sand" : r === 2 && c === 2 ? "hazard" : "road"),
      (r, c) => (r === 1 && c === 1 ? "mud" : r === 0 && c >= 2 ? "rock" : r === 3 && c === 3 ? "hazard" : r === 4 ? "sand" : "road"),
      (r, c) => (r === 2 && c === 1 ? "rock" : r === 4 && c === 3 ? "mud" : r === 1 && c === 2 ? "hazard" : r === 0 ? "sand" : "road")];
    const X0 = 96, tw = 4 * w + w / 2 + 6;
    // the starting area behind the rear tile
    rrect(x, 22, Y - 4, 62, 5 * h + 8, 8, "#E2CFAF", C.sandEdge, 2);
    car(x, 53, Y + 40, 1, CREW.orange); car(x, 53, Y + 86, 2, CREW.orange); car(x, 53, Y + 134, 3, CREW.orange);
    ["ЗАДНИЙ", "СРЕДНИЙ", "ПЕРЕДНИЙ"].forEach((nm, i) => {
      tile(x, X0 + i * tw, Y, 4, 5, w, h, kinds[i]);
      say(x, nm, X0 + i * tw + tw / 2 - 4, Y + 5 * h + 34, { size: 21, bold: true });
    });
    say(x, "Стартовая\nобласть", 53, Y + 5 * h + 34, { size: 16, color: C.muted });
    arrow(x, 300, 118, 560, 118, C.red, 5); say(x, "машины едут вперёд", 430, 104, { size: 18, color: C.muted });
    // the draw pile and the finish line token
    for (let i = 3; i >= 0; i--) rrect(x, 600 + i * 4, 60 - i * 4, 96, 62, 6, i ? "#5E5552" : C.road, "#1E1716", 2);
    say(x, "стопка", 652, 150, { size: 18, color: C.muted });
    for (let i = 0; i < 6; i++) { x.fillStyle = i % 2 ? C.white : "#1E1716"; x.fillRect(716, 30 + i * 18, 18, 18); }
    x.strokeStyle = "#1E1716"; x.lineWidth = 2; x.strokeRect(716, 30, 18, 108);
    say(x, "финиш", 725, 160, { size: 16, color: C.muted });
    say(x, "Съехала с левого, правого или заднего края — машина уничтожена", W / 2, 486, { size: 19, color: C.redDark });
  }),

  hazards: () => sheet(x => {
    title(x, "ЖЕТОНЫ ОПАСНОСТЕЙ");
    const w = 64, h = 46;
    // a tile: every hazard space gets a face-down token
    const hz = new Set(["0,1", "1,3", "2,0", "3,2", "4,1"]);
    const cs = tile(x, 40, 120, 4, 5, w, h, (r, c) => (hz.has(r + "," + c) ? "hazard" : "road"));
    for (const k of ["0,1", "2,0", "3,2"]) { const [a, b] = cs[k]; faceDown(x, a, b, 34); }
    say(x, "Другие фрагменты:\nжетон в каждую ячейку", 190, 386, { size: 20 });
    // the starting tile: only where the number of players is printed
    const nums = { "0,1": "2", "1,3": "3", "2,0": "4", "3,2": "3", "4,1": "4" };
    const cs2 = tile(x, 420, 120, 4, 5, w, h, (r, c) => (hz.has(r + "," + c) ? "hazard" : "road"));
    for (const [k, n] of Object.entries(nums)) {
      const [a, b] = cs2[k];
      if (n === "3") faceDown(x, a, b, 34);
      x.font = UIB(18); x.fillStyle = n === "3" ? C.yellow : "#CFC6BD"; x.textAlign = "center"; x.fillText(n, a + 22, b - 10);
    }
    say(x, "Стартовый фрагмент, втроём:\nтолько где указано «3»", 570, 386, { size: 20 });
    say(x, "Лицом вниз · остальные — стопкой рядом", W / 2, 478, { size: 20, color: C.muted });
  }),

  tokens: () => sheet(x => {
    title(x, "ПОВРЕЖДЕНИЯ И КУБИКИ");
    for (let i = 4; i >= 0; i--) damageBack(x, 120 + i * 5, 190 - i * 5, 92);
    say(x, "20 жетонов\nповреждений\nлицом вниз", 125, 300, { size: 20 });
    const D = [["дороги", (X, Y) => roadDie(x, X, Y, 70, 3)], ["трюков", (X, Y) => stuntDie(x, X, Y, 70, 4)], ["стрельбы", (X, Y) => shootDie(x, X, Y, 70)],
      ["столкно-\nвения", (X, Y) => slamDie(x, X, Y, 70)], ["направ-\nления", (X, Y) => dirDie(x, X, Y, 70)]];
    D.forEach(([nm, f], i) => { const X = 320 + i * 98; f(X, 200); say(x, nm, X, 270, { size: 18 }); });
    say(x, "5 кубиков спецэффектов — общие", 516, 360, { size: 21, bold: true });
    say(x, "Всё это кладут рядом с игровым полем", W / 2, 470, { size: 20, color: C.muted });
  }),

  crew: () => sheet(x => {
    title(x, "БАНДА ОДНОГО ЦВЕТА");
    const col = CREW.orange;
    // the command board
    rrect(x, 30, 82, 200, 170, 12, "#2E2A29", "#1E1716", 2.5);
    rrect(x, 30, 82, 200, 30, 10, col); say(x, "МАШИНЫ", 130, 104, { size: 18, bold: true, color: "#1E1716" });
    [["АВИАУДАР", 0, 0], ["НИТРО", 1, 0], ["ДРИФТ", 0, 1], ["РЕМОНТ", 1, 1]].forEach(([nm, a, b]) => {
      rrect(x, 40 + a * 96, 122 + b * 62, 86, 52, 6, "#4A4442"); say(x, nm, 83 + a * 96, 154 + b * 62, { size: 15, bold: true, color: "#E8D9C2" }); });
    say(x, "планшет команд", 130, 280, { size: 18, color: C.muted });
    // three dashboards
    [1, 2, 3].forEach((s, i) => dashboard(x, 262 + i * 166, 92, 156, s, col));
    say(x, "3 приборные панели", 510, 210, { size: 18, color: C.muted });
    // three cars, the chopper, four dice
    car(x, 300, 370, 1, col); car(x, 372, 370, 2, col); car(x, 456, 370, 3, col);
    say(x, "3 машины", 378, 420, { size: 18, color: C.muted });
    chopper(x, 560, 370, 62, col); say(x, "вертолёт", 560, 420, { size: 18, color: C.muted });
    [3, 5, 1, 6].forEach((n, i) => moveDie(x, 640 + (i % 2) * 54, 344 + Math.floor(i / 2) * 54, 44, n, col));
    say(x, "4 кубика", 667, 438, { size: 18, color: C.muted });
    say(x, "Панели — в ряд, машины — в стартовую область", W / 2, 486, { size: 20, color: C.muted });
  }),

  first: () => sheet(x => {
    title(x, "ПЕРВЫЙ ИГРОК");
    const rows = [["Аня", CREW.orange, [5, 3, 6, 2]], ["Боря", CREW.blue, [1, 2, 3, 2]], ["Вика", CREW.green, [4, 4, 2, 5]]];
    rows.forEach(([nm, col, d], i) => {
      const Y = 120 + i * 92, sum = d.reduce((a, b) => a + b, 0), best = i === 1;
      if (best) rrect(x, 24, Y - 40, 470, 80, 14, "#F7D98B", C.orange, 3);
      say(x, nm, 70, Y + 8, { size: 22, bold: true });
      d.forEach((n, k) => moveDie(x, 150 + k * 62, Y, 50, n, col));
      say(x, "= " + sum, 440, Y + 9, { size: 26, bold: true, color: best ? C.redDark : C.ink });
    });
    say(x, "Меньше всех —\nпервый игрок", 400, 420, { size: 20, bold: true, color: C.redDark });
    roadDie(x, 630, 200, 96, 3);
    say(x, "Первый игрок\nбросает\nкубик дороги", 630, 290, { size: 20 });
    say(x, "Бросок сохраняют для первого раунда", W / 2, 488, { size: 20, color: C.muted });
  }),

  dash: () => sheet(x => {
    title(x, "ПРИБОРНАЯ ПАНЕЛЬ");
    const X = 150, Y = 130, w = 470, h = dashboard(x, X, Y, w, 2, CREW.green, { die: 4 });
    damageBack(x, X + w * 0.36, Y + h + 4 + w * 0.42 * 0.18, 52);
    const lab = (s, ax, ay, tx, ty, al = "center") => { arrow(x, tx, ty + (ty < ay ? 8 : -26), ax, ay, C.red, 3); say(x, s, tx, ty, { size: 19, bold: true, align: al }); };
    lab("размер", X + w * 0.16, Y + h * 0.45, X - 10, Y - 30);
    lab("кубик перемещения", X + w * 0.5, Y + h * 0.28, X + w * 0.5, Y - 30);
    lab("накат · 2 точки", X + w * 0.82, Y + h * 0.3, X + w * 0.86 + 50, Y - 30);
    lab("«Конец хода»", X + w * 0.5, Y + h * 0.96, X + w + 40, Y + h + 60);
    lab("ячейки повреждений", X + w * 0.3, Y + h + 4 + w * 0.42 * 0.38, X + w * 0.12, Y + h + 120);
    say(x, "Второй жетон — машину разворачивают,\nпанель переворачивают", W / 2, 470, { size: 20, color: C.redDark });
  }),

  commands: () => sheet(x => {
    title(x, "КОМАНДЫ · РАЗ В РАУНД");
    const cards = [
      ["АВИАУДАР", "любой кубик", (X, Y) => chopper(x, X, Y, 70, CREW.blue), "вертолёт в пустую\nячейку и выстрел"],
      ["НИТРО", "1–3", (X, Y) => { arrow(x, X - 40, Y, X + 30, Y, C.orange, 7); arrow(x, X - 40, Y + 22, X + 10, Y + 22, C.orange, 5); }, "машина едет\nдальше на кубик"],
      ["ДРИФТ", "3–5", (X, Y) => { x.strokeStyle = C.purple; x.lineWidth = 6; x.beginPath(); x.moveTo(X - 40, Y + 20); x.quadraticCurveTo(X, Y - 40, X + 40, Y + 10); x.stroke(); car(x, X, Y + 18, 1, CREW.white); }, "сквозь первую\nмашину"],
      ["РЕМОНТ", "6", (X, Y) => { x.strokeStyle = C.good; x.lineWidth = 9; x.beginPath(); x.moveTo(X - 26, Y + 26); x.lineTo(X + 14, Y - 14); x.stroke(); circle(x, X + 22, Y - 22, 16, null, C.good, 8); }, "снять 1 жетон\nповреждения"],
    ];
    cards.forEach(([nm, num, draw, what], i) => {
      const X = 28 + i * 184, Y = 82;
      rrect(x, X, Y, 168, 330, 12, "#2E2A29", "#1E1716", 2.5);
      say(x, nm, X + 84, Y + 38, { size: 20, bold: true, color: "#F3E8D6" });
      draw(X + 84, Y + 130);
      rrect(x, X + 14, Y + 196, 140, 44, 22, C.orange); say(x, num, X + 84, Y + 225, { size: num.length > 5 ? 17 : 20, bold: true, color: "#1E1716" });
      say(x, what, X + 84, Y + 276, { size: 17, color: "#F3E8D6" });
    });
    say(x, "Кубик на команду — до движения машины, не в ход с накатом", W / 2, 470, { size: 19, color: C.muted });
  }),

  arc: () => sheet(x => {
    title(x, "ПЕРЕДНИЙ СЕКТОР");
    const w = 92, h = 66, cs = tile(x, 40, 110, 3, 5, w, h, (r, c) => (r === 0 || r === 4 ? null : "road"));
    // the car in row 2, column 1 — its centre; the front arc: front left (row 1), front (row 2, col 2), front right (row 3)
    const [cx, cy] = cs["2,1"];
    car(x, cx, cy, 2, CREW.green);
    const arcCells = [[cx + w / 2, cy - h], [cx + w, cy], [cx + w / 2, cy + h]];
    for (const [a, b] of arcCells) { poly(x, [[a - w / 2 + 8, b - h / 2 + 4], [a + w / 2 - 12, b - h / 2 + 4], [a + w / 2 - 4, b], [a + w / 2 - 12, b + h / 2 - 4], [a - w / 2 + 8, b + h / 2 - 4], [a - w / 2 + 16, b]], "rgba(242,194,48,.35)", C.yellow, 4); }
    say(x, "вперёд\nвлево", arcCells[0][0], arcCells[0][1] - 4, { size: 17, bold: true, color: C.white });
    say(x, "вперёд", arcCells[1][0], arcCells[1][1] + 6, { size: 17, bold: true, color: C.white });
    say(x, "вперёд\nвправо", arcCells[2][0], arcCells[2][1] - 4, { size: 17, bold: true, color: C.white });
    say(x, "Сюда едет машина\nи сюда стреляет", 210, 470, { size: 19 });
    // the direction die: six directions
    dirDie(x, 580, 150, 80);
    say(x, "Кубик направления", 580, 222, { size: 19, bold: true });
    const dirs = [["вперёд", 1, 0], ["вперёд влево", 0.5, -1], ["вперёд вправо", 0.5, 1], ["назад", -1, 0], ["назад влево", -0.5, -1], ["назад вправо", -0.5, 1]];
    for (const [nm, a, b] of dirs) { arrow(x, 580, 340, 580 + a * 62, 340 + b * 46, C.purple, 4); }
    car(x, 580, 340, 1, CREW.green);
    say(x, "стрелки кубика —\nпо стрелкам поля", 580, 430, { size: 20, color: C.muted });
  }),

  terrain: () => sheet(x => {
    title(x, "МЕСТНОСТЬ");
    const items = [["road", "Дорога", "1 очко\n+ кубик дороги"], ["sand", "Бездорожье", "1 очко"], ["mud", "Грязь", "2 очка"], ["rock", "Непро-\nходимая", "машина\nуничтожена"], ["hazard", "Ячейка\nопасности", "без жетона —\nобычная"]];
    items.forEach(([k, nm, cost], i) => {
      const X = 30 + i * 146;
      chevron(x, X, 150, 124, 90, k);
      say(x, nm, X + 62, 280, { size: 18, bold: true });
      say(x, cost, X + 62, 344, { size: 17, color: k === "rock" ? C.redDark : C.muted });
    });
    say(x, "Правила местности действуют всегда: в ход, при столкновении и от повреждения", W / 2, 460, { size: 18, color: C.muted });
  }),

  hazardtypes: () => sheet(x => {
    title(x, "ОПАСНОСТИ");
    say(x, "Сбрасываются", 170, 100, { size: 20, bold: true, color: C.redDark });
    say(x, "Остаются на поле", 540, 100, { size: 20, bold: true, color: C.good });
    token(x, 100, 190, 92, "#3A2F2C", "Разбитая\nмашина", { draw: (a, b) => wreck(x, a, b, 1.7) });
    token(x, 240, 190, 92, "#3A2F2C", "Мина", { draw: (a, b) => { burst(x, a, b, 32, "#E36A2C"); burst(x, a, b, 16, C.yellow); } });
    token(x, 420, 190, 92, C.road, "Дорога", { draw: (a, b) => { x.strokeStyle = C.yellow; x.lineWidth = 4; x.setLineDash([10, 8]); x.beginPath(); x.moveTo(a - 36, b); x.lineTo(a + 36, b); x.stroke(); x.setLineDash([]); } });
    token(x, 540, 190, 92, C.mud, "Грязь", { draw: (a, b) => { x.strokeStyle = "#7A5240"; x.lineWidth = 3; x.beginPath(); x.ellipse(a, b, 28, 18, 0, 0, Math.PI * 2); x.stroke(); } });
    token(x, 660, 190, 92, C.road, "Пятно\nмасла", { draw: (a, b) => { x.fillStyle = "#15110F"; x.beginPath(); x.ellipse(a - 6, b, 30, 20, 0.3, 0, Math.PI * 2); x.fill(); x.beginPath(); x.ellipse(a + 18, b + 10, 12, 9, 0, 0, Math.PI * 2); x.fill(); } });
    // the wreck figure with a car on top
    wreck(x, 150, 404, 2.4); car(x, 166, 392, 2, CREW.blue, { k: 1.5 });
    say(x, "Разбитая машина —\nнеисправная малая;\nвъехавшая встаёт сверху", 300, 380, { size: 20, align: "left" });
    say(x, "Пятно масла: сдвиг на 1, очко не тратится", W / 2, 488, { size: 20, color: C.muted });
  }),

  slam: () => sheet(x => {
    title(x, "СТОЛКНОВЕНИЕ");
    const w = 92, h = 66, cs = tile(x, 30, 110, 3, 3, w, h, () => "road");
    const [cx, cy] = cs["1,1"];
    const fx = cx + w / 2, fy = cy - h;
    x.globalAlpha = 0.45; wreck(x, fx, fy, 1.4); x.globalAlpha = 1;
    wreck(x, cx - 8, cy + 8, 1.4); car(x, cx + 8, cy - 6, 2, CREW.orange, { k: 1.2 });
    burst(x, cx + 36, cy - 24, 12, C.yellow);
    arrow(x, cx - 4, cy - 2, fx - 14, fy + 10, C.red, 5);
    say(x, "Нижняя + вперёд влево:\nразбитая машина сдвигается", 170, 360, { size: 19 });
    // the dice
    slamDie(x, 470, 150, 72, true); say(x, "верхняя · 2 грани", 470, 214, { size: 17 });
    slamDie(x, 640, 150, 72, false); say(x, "нижняя · 4 грани", 640, 214, { size: 17 });
    dirDie(x, 555, 290, 72); say(x, "куда — кубик направления", 555, 354, { size: 17 });
    say(x, "Чья машина больше — может\nодин раз перебросить оба кубика", 555, 410, { size: 18, bold: true, color: C.redDark });
    say(x, "Въехавшая машина теряет очки и встаёт сверху", W / 2, 488, { size: 18, color: C.muted });
  }),

  shoot: () => sheet(x => {
    title(x, "СТРЕЛЬБА");
    const faces = [["M-S", "1 грань", "малая\nили средняя"], ["M", "1 грань", "средняя"], ["L", "3 грани", "большая"], ["ANY", "1 грань", "любая"]];
    faces.forEach(([f, n, what], i) => { const X = 100 + i * 120; shootDie(x, X, 130, 74, f); say(x, n, X, 196, { size: 17, bold: true }); say(x, what, X, 222, { size: 16, color: C.muted }); });
    // chances: small 2, medium 3, large 4 of 6
    [[1, "малая", 2], [2, "средняя", 3], [3, "большая", 4]].forEach(([s, nm, k], i) => {
      const Y = 320 + i * 52;
      car(x, 80, Y, s, CREW.blue);
      say(x, nm, 130, Y + 7, { size: 18, align: "left" });
      for (let j = 0; j < 6; j++) rrect(x, 250 + j * 34, Y - 13, 28, 26, 5, j < k ? C.red : "#D8C9B2");
      say(x, `${k} из 6`, 470, Y + 7, { size: 19, bold: true, align: "left" });
    });
    say(x, "Совпал размер\nцели — попадание:\nвладелец цели\nберёт жетон\nповреждения", 660, 318, { size: 18 });
    say(x, "Цель — в переднем секторе · не в первом раунде", W / 2, 488, { size: 18, color: C.muted });
  }),

  damage: () => sheet(x => {
    title(x, "ЖЕТОНЫ ПОВРЕЖДЕНИЙ");
    const T = [["ВМЯТИНА", "без эффекта", (a, b) => { x.strokeStyle = "#9A8F86"; x.lineWidth = 4; x.beginPath(); x.moveTo(a - 34, b - 6); x.quadraticCurveTo(a, b + 22, a + 34, b - 6); x.stroke(); }], ["РИКОШЕТ", "повреждение\nпервой машине\nпо прямой", (a, b) => { arrow(x, a - 30, b, a + 30, b, C.yellow, 4); }],
      ["ЗАНОС", "сдвиг на 1\nпо стрелке", (a, b) => chevArrow(x, a, b, 40, C.yellow)], ["СТУПОР", "кубик трюков,\nкаждый шаг —\nкубик направления", (a, b) => stuntDie(x, a, b, 40, 2)],
      ["ПРЫЖОК", "направление\nи трюки:\nперелёт", (a, b) => { x.strokeStyle = C.yellow; x.lineWidth = 4; x.beginPath(); x.moveTo(a - 30, b + 14); x.quadraticCurveTo(a, b - 34, a + 30, b + 14); x.stroke(); }]];
    T.forEach(([nm, what, draw], i) => {
      const X = 84 + i * 150, Y = 170;
      rrect(x, X - 62, Y - 62, 124, 124, 8, "#2E2A29", "#1E1716", 2.5);
      say(x, nm, X, Y - 32, { size: 16, bold: true, color: "#E9B0A8" });
      draw(X, Y + 14);
      say(x, what, X, Y + 96, { size: 16 });
    });
    for (let k = 0; k < 2; k++) damageBack(x, 300 + k * 64, 392, 54);
    car(x, 470, 392, 2, CREW.orange, { back: true, k: 1.3 });
    say(x, "Два жетона — машина неисправна, её разворачивают задом наперёд", W / 2, 474, { size: 19, bold: true, color: C.redDark });
  }),

  newtile: () => sheet(x => {
    title(x, "НОВЫЙ ФРАГМЕНТ");
    const w = 30, h = 24, Y = 120, tw = 4 * w + w / 2 + 4;
    // before: the car leaves the lead tile
    for (let i = 0; i < 3; i++) tile(x, 30 + i * tw, Y, 4, 5, w, h, () => "road");
    car(x, 60, Y + 40, 1, CREW.blue); cross(x, 60, Y + 40, 16);
    car(x, 30 + 3 * tw - 8, Y + 66, 2, CREW.green); arrow(x, 30 + 3 * tw + 4, Y + 66, 30 + 3 * tw + 40, Y + 66, C.red, 4);
    say(x, "задний\nуходит", 30 + tw / 2, Y + 5 * h + 30, { size: 17, color: C.redDark });
    // after
    const Y2 = 330;
    for (let i = 0; i < 3; i++) tile(x, 30 + i * tw, Y2, 4, 5, w, h, () => "road");
    rrect(x, 30 + 2 * tw - 4, Y2 - 6, tw + 4, 5 * h + 12, 8, null, C.yellow, 4);
    car(x, 30 + 2 * tw + 50, Y2 + 66, 2, CREW.green);
    arrow(x, 250, 280, 250, 318, C.muted, 4);
    say(x, "Машины на заднем\nфрагменте уничтожены,\nсам он уходит\nпод низ стопки", 520, 118, { size: 19, align: "left" });
    say(x, "Из стопки — новый\nпередний фрагмент\nс жетонами опасностей", 520, 340, { size: 19, align: "left" });
    say(x, "Машина едет дальше", 520, 440, { size: 19, bold: true, align: "left" });
  }),

  finish: () => sheet(x => {
    title(x, "ФИНАЛЬНЫЙ ФРАГМЕНТ");
    const w = 60, h = 44;
    tile(x, 60, 110, 5, 6, w, h, (r, c) => (r === 2 && c === 1 ? "rock" : r === 4 && c === 3 ? "mud" : "road"));
    const FX = 60 + 5 * w + w / 2 + 8;
    for (let i = 0; i < 13; i++) for (let j = 0; j < 2; j++) { x.fillStyle = (i + j) % 2 ? C.white : "#1E1716"; x.fillRect(FX + j * 22, 110 + i * 20.3, 22, 20.3); }
    car(x, FX + 22, 210, 2, CREW.orange);
    car(x, 260, 300, 3, CREW.blue); car(x, 200, 180, 1, CREW.green);
    say(x, "жетон\nфиниша", FX + 22, 400, { size: 17, bold: true });
    rrect(x, 470, 110, 274, 300, 14, "#FFF6E6", C.orange, 3);
    say(x, "Финальным становится:", 607, 146, { size: 19, bold: true });
    say(x, "кто-то выбывает —\nпередний фрагмент", 607, 186, { size: 18 });
    say(x, "вдвоём, пока все\nв игре, — пятый", 607, 256, { size: 18 });
    say(x, "Победа: первая машина\nна жетоне финиша\nили последний игрок\nс исправными машинами", 607, 326, { size: 17, color: C.redDark });
    say(x, "После финального фрагмента новых не кладут", W / 2, 470, { size: 18, color: C.muted });
  }),

  chopper: () => sheet(x => {
    title(x, "ВЕРТОЛЁТ");
    const w = 92, h = 66, cs = tile(x, 30, 100, 4, 4, w, h, (r, c) => (r === 3 && c === 3 ? "sand" : "road"));
    const [hx, hy] = cs["1,1"];
    chopper(x, hx, hy, 70, CREW.blue);
    const [tx, ty] = cs["1,2"];
    car(x, tx, ty, 3, CREW.orange);
    x.strokeStyle = C.red; x.lineWidth = 3; x.setLineDash([8, 6]); x.beginPath(); x.moveTo(hx + 26, hy); x.lineTo(tx - 28, ty); x.stroke(); x.setLineDash([]);
    burst(x, tx - 6, ty - 18, 12, C.yellow);
    const [dx, dy] = cs["2,2"];
    chopper(x, dx, dy, 54, CREW.green); car(x, dx + 6, dy + 10, 1, CREW.white); cross(x, dx + 6, dy + 10, 20);
    say(x, "Авиаудар: в пустую ячейку,\nпотом выстрел из вертолёта", 600, 130, { size: 18 });
    say(x, "Через вертолёт можно\nпроехать", 600, 230, { size: 18 });
    say(x, "Закончила ход в его ячейке —\nмашина уничтожена,\nдаже своя", 600, 320, { size: 18, color: C.redDark });
    say(x, "В вертолёт не стреляют, он не сталкивается и не получает повреждений", W / 2, 488, { size: 17, color: C.muted });
  }),
};

// the inline icon of a movement die: crisp, drawn at 96 px
function icon() {
  const c = createCanvas(96, 96), x = c.getContext("2d");
  moveDie(x, 48, 48, 80, 5, CREW.orange);
  return c;
}
// the square cover from the flat front of the Russian box: the title and the car
async function cover() {
  const img = await loadImage(fs.readFileSync(src("dl-thunderroad/web/vendetta-01.jpg")));
  const side = 740, sx = Math.round((img.width - side) / 2) + 6, sy = 22;
  const c = createCanvas(512, 512), x = c.getContext("2d");
  x.imageSmoothingQuality = "high";
  x.drawImage(img, sx, sy, side, side, 0, 0, 512, 512);
  return c;
}

const only = process.argv.slice(2);
for (const [k, f] of Object.entries(plates)) {
  if (only.length && !only.includes(k)) continue;
  fs.writeFileSync(path.join(OUT, k + ".webp"), f().toBuffer("image/webp", 86));
  console.log(k);
}
if (!only.length || only.includes("ic-move")) fs.writeFileSync(path.join(OUT, "ic-move.webp"), icon().toBuffer("image/webp", 90));
// the other inline icons of the texts (schematic; the user may replace them with generated art at the same paths, 02.12.2026)
const ICONS = {
  car: x => { x.save(); x.translate(48, 48); x.rotate(-Math.PI / 2); x.restore(); car(x, 48, 50, 3, CREW.orange, { k: 1.45 }); },
  chopper: x => chopper(x, 54, 48, 70, CREW.green),
  roaddie: x => roadDie(x, 48, 48, 80, 3),
  shootdie: x => shootDie(x, 48, 48, 80, "M"),
  fx: x => { dirDie(x, 36, 60, 54); stuntDie(x, 62, 34, 54, 4); },
  damage: x => damageBack(x, 48, 48, 80),
  hazard: x => faceDown(x, 48, 48, 80),
  dash: x => { rrect(x, 8, 22, 80, 52, 8, "#2E2A29", "#1E1716", 2.5); rrect(x, 8, 22, 80, 12, 6, CREW.orange); moveDie(x, 42, 56, 28, 5); circle(x, 70, 52, 4, C.white); circle(x, 70, 64, 4, C.white); },
  command: x => { rrect(x, 8, 14, 80, 68, 8, "#2E2A29", "#1E1716", 2.5); [[30, 36], [66, 36], [30, 62], [66, 62]].forEach(([a, b], i) => rrect(x, a - 13, b - 10, 26, 20, 4, [C.red, C.yellow, C.purple, C.good][i])); },
  finish: x => { for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) { x.fillStyle = (r + c) % 2 ? "#1E1716" : C.white; x.fillRect(16 + c * 16, 16 + r * 16, 16, 16); } x.strokeStyle = "#1E1716"; x.lineWidth = 3; x.strokeRect(16, 16, 64, 64); },
  wreck: x => wreck(x, 48, 48, 2),
};
for (const [k, draw] of Object.entries(ICONS)) {
  if (only.length && !only.includes("ic-" + k)) continue;
  const c = createCanvas(96, 96), x = c.getContext("2d"); x.lineJoin = "round"; x.lineCap = "round"; draw(x);
  fs.writeFileSync(path.join(OUT, "ic-" + k + ".webp"), c.toBuffer("image/webp", 90)); console.log("ic-" + k);
}
if (!only.length || only.includes("cover")) fs.writeFileSync(path.join(root, "app", "games", "covers", "thunderroad.webp"), (await cover()).toBuffer("image/webp", 82));
console.log("done");
