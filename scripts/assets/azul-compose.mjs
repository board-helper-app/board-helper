// Our own diagrams for «Азул» (scripts/assets/compose-kit.mjs): node scripts/assets/azul-compose.mjs
// Every number drawn is computed from the data here, so a picture and its caption in app/games/azul.js agree.
import path from "node:path";
import { root, sheet, text, tag, roundRect, arrow, saver, UI, UIB, DISP, INK, MUTED, ACCENT } from "./compose-kit.mjs";

const save = saver(path.join(root, "app", "games", "azul-art"));
const W = 768, H = 512, BG = "#F6F1E7", GOOD = "#2E9E5B", BAD = "#D2453B", PANEL = "#E7DCC7", SLOT = "#FBF7EE";
const C = { b: "#2D6FB5", y: "#E9B83B", r: "#D2453B", k: "#2B2B33", t: "#7CC8D2" };
// the wall: each row shifts the colours by one (as drawn here)
const ORDER = ["b", "y", "r", "k", "t"];
const wallColor = (r, c) => ORDER[(c - r + 5) % 5];
const title = (x, s) => text(x, s, W / 2, 46, { font: DISP(26), color: INK });
const ok = (x, X, Y, r = 16) => { x.fillStyle = GOOD; x.beginPath(); x.arc(X, Y, r, 0, Math.PI * 2); x.fill(); x.strokeStyle = "#fff"; x.lineWidth = 4; x.lineCap = "round"; x.beginPath(); x.moveTo(X - r * .45, Y); x.lineTo(X - r * .1, Y + r * .4); x.lineTo(X + r * .5, Y - r * .4); x.stroke(); };
const no = (x, X, Y, r = 16) => { x.fillStyle = BAD; x.beginPath(); x.arc(X, Y, r, 0, Math.PI * 2); x.fill(); x.strokeStyle = "#fff"; x.lineWidth = 4; x.lineCap = "round"; const k = r * .4; x.beginPath(); x.moveTo(X - k, Y - k); x.lineTo(X + k, Y + k); x.moveTo(X + k, Y - k); x.lineTo(X - k, Y + k); x.stroke(); };

function tile(x, X, Y, s, c, o = {}) {
  x.globalAlpha = o.ghost ? .28 : 1;
  x.fillStyle = C[c]; roundRect(x, X, Y, s, s, s * .14); x.fill();
  x.strokeStyle = "rgba(255,255,255,.55)"; x.lineWidth = Math.max(1.5, s * .05); x.beginPath(); x.moveTo(X + s * .5, Y + s * .2); x.lineTo(X + s * .8, Y + s * .5); x.lineTo(X + s * .5, Y + s * .8); x.lineTo(X + s * .2, Y + s * .5); x.closePath(); x.stroke();
  x.globalAlpha = 1;
  if (o.mark) { x.strokeStyle = o.mark; x.lineWidth = 4; roundRect(x, X - 3, Y - 3, s + 6, s + 6, s * .18); x.stroke(); }
}
function slot(x, X, Y, s) { x.fillStyle = SLOT; roundRect(x, X, Y, s, s, s * .14); x.fill(); x.strokeStyle = "#CDBFA6"; x.lineWidth = 1.5; x.stroke(); }
function factory(x, X, Y, r, tiles) {
  x.fillStyle = "#F0E3CC"; x.beginPath(); x.arc(X, Y, r, 0, Math.PI * 2); x.fill(); x.strokeStyle = "#B7832F"; x.lineWidth = 5; x.stroke();
  const s = r * .62, d = s * .55;
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([i, j], k) => tiles[k] && tile(x, X + i * d - s / 2, Y + j * d - s / 2, s, tiles[k]));
}
function firstToken(x, X, Y, s) { x.fillStyle = "#FFFFFF"; roundRect(x, X, Y, s, s, s * .14); x.fill(); x.strokeStyle = "#5C8FB8"; x.lineWidth = 2.5; x.stroke(); text(x, "1", X + s / 2, Y + s * .7, { font: UIB(Math.round(s * .6)), color: "#2D6FB5" }); }
// the pattern lines: rows[i] = [colour, count]; right edge at X, top Y, cell s
function patternLines(x, X, Y, s, rows = []) {
  for (let i = 0; i < 5; i++) for (let k = 0; k <= i; k++) {
    const cx = X - (k + 1) * (s + 3), cy = Y + i * (s + 3);
    const r = rows[i]; if (r && k < r[1]) tile(x, cx, cy, s, r[0]); else slot(x, cx, cy, s);
  }
}
// the wall: placed[r][c] true — a tile there
function wall(x, X, Y, s, placed = [], o = {}) {
  for (let r = 0; r < 5; r++) for (let c = 0; c < 5; c++) {
    const cx = X + c * (s + 3), cy = Y + r * (s + 3);
    if (placed[r] && placed[r][c]) tile(x, cx, cy, s, o.grey ? placed[r][c] : wallColor(r, c), { mark: o.mark && o.mark[0] === r && o.mark[1] === c ? ACCENT : null });
    else if (o.grey) { x.fillStyle = "#D9D6D0"; roundRect(x, cx, cy, s, s, s * .14); x.fill(); }
    else tile(x, cx, cy, s, wallColor(r, c), { ghost: true });
  }
}
const FLOOR = [1, 1, 2, 2, 2, 3, 3];
function floorLine(x, X, Y, s, items = []) {
  FLOOR.forEach((v, i) => {
    const cx = X + i * (s + 4);
    text(x, "−" + v, cx + s / 2, Y - 6, { font: UIB(13), color: BAD });
    slot(x, cx, Y, s);
    const it = items[i]; if (it === "1") firstToken(x, cx, Y, s); else if (it) tile(x, cx, Y, s, it);
  });
}

// the setup: the factories in a circle and a board
save("setup", sheet(W, H, BG, x => {
  title(x, "Подготовка");
  const n = 7, cx = 210, cy = 270, R = 150;
  const fill = [["b", "y", "r", "r"], ["k", "t", "b", "y"], ["r", "r", "k", "b"], ["t", "t", "y", "k"], ["y", "b", "b", "r"], ["k", "k", "t", "y"], ["r", "t", "b", "k"]];
  for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + i * 2 * Math.PI / n; factory(x, cx + Math.cos(a) * R, cy + Math.sin(a) * R, 46, fill[i]); }
  text(x, "центр стола", cx, cy + 6, { font: UIB(16), color: MUTED });
  text(x, "склады: вдвоём 5, втроём 7, вчетвером 9", cx, 490, { font: UI(15), color: INK });
  x.fillStyle = PANEL; roundRect(x, 420, 90, 330, 330, 14); x.fill();
  text(x, "счётчик очков", 585, 118, { font: UI(13), color: MUTED });
  x.fillStyle = SLOT; roundRect(x, 436, 126, 298, 18, 4); x.fill();
  patternLines(x, 585, 160, 24);
  wall(x, 595, 160, 24);
  text(x, "линии узора", 510, 310, { font: UI(13), color: MUTED }); text(x, "стена", 655, 310, { font: UI(13), color: MUTED });
  floorLine(x, 440, 360, 30);
  text(x, "линия пола", 585, 412, { font: UI(13), color: MUTED });
}));

// taking tiles from a factory
save("take", sheet(W, H, BG, x => {
  title(x, "Взять плитки");
  factory(x, 170, 200, 80, ["r", "b", "r", "k"]);
  text(x, "склад", 170, 310, { font: UIB(16), color: INK });
  arrow(x, 260, 160, 380, 120, GOOD);
  tile(x, 400, 95, 44, "r"); tile(x, 452, 95, 44, "r");
  text(x, "берёте все красные", 450, 170, { font: UIB(16), color: GOOD });
  arrow(x, 260, 240, 380, 300, ACCENT);
  x.fillStyle = "#EDE3D2"; x.beginPath(); x.ellipse(520, 330, 150, 70, 0, 0, Math.PI * 2); x.fill();
  tile(x, 450, 305, 40, "b"); tile(x, 498, 305, 40, "k"); tile(x, 560, 300, 40, "y"); firstToken(x, 610, 312, 32);
  text(x, "остальные — в центр", 520, 425, { font: UIB(16), color: ACCENT });
  text(x, "Из центра тоже берут все плитки одного цвета; первый — с жетоном «1».", W / 2, 475, { font: UI(15), color: MUTED });
}));

// the pattern lines
save("pattern", sheet(W, H, BG, x => {
  title(x, "Линии узора");
  x.fillStyle = PANEL; roundRect(x, 60, 80, 330, 330, 14); x.fill();
  patternLines(x, 370, 100, 46, [[], ["r", 2], ["y", 1], ["b", 1], ["k", 3]]);
  [1, 2, 3, 4, 5].forEach((n, i) => text(x, String(n), 80, 130 + i * 49, { font: UIB(15), color: MUTED }));
  ok(x, 410, 152); text(x, "закончена", 470, 158, { font: UIB(15), color: GOOD });
  text(x, "Справа налево, один цвет в линии.", 580, 220, { font: UIB(17), color: INK, maxW: 300 });
  text(x, "Нельзя класть цвет, который уже есть в соответствующем ряду стены.", 580, 280, { font: UI(16), color: INK, maxW: 300, lh: 21 });
  text(x, "Что не поместилось — на линию пола.", 580, 360, { font: UI(16), color: BAD, maxW: 300 });
}));

// the floor line
const FALLEN = ["1", "y", "y", "r", "k"];
const PENALTY = FLOOR.slice(0, FALLEN.length).reduce((a, b) => a + b, 0);
save("floor", sheet(W, H, BG, x => {
  title(x, "Линия пола");
  floorLine(x, 150, 200, 58, FALLEN);
  arrow(x, 150, 300, 560, 300, MUTED); text(x, "слева направо", 355, 330, { font: UI(15), color: MUTED });
  text(x, `Жетон «1» и 4 плитки — минус ${PENALTY} очков (пример книги).`, W / 2, 390, { font: UIB(18), color: INK });
  text(x, "Штрафы напечатаны над клетками пола вашего планшета; меньше 0 очков не бывает.", W / 2, 440, { font: UI(15), color: MUTED, maxW: 680 });
}));

// the wall tiling
save("wall", sheet(W, H, BG, x => {
  title(x, "Облицовка стены");
  x.fillStyle = PANEL; roundRect(x, 40, 80, 690, 330, 14); x.fill();
  patternLines(x, 330, 100, 46, [[], ["r", 2], ["y", 2], ["b", 4], ["k", 3]]);
  // the red line (row 2) and the blue line (row 4) are full: their right tiles go to the cell of their colour
  const colOf = (r, c) => ORDER.findIndex((_, k) => wallColor(r, k) === c);
  const rRed = colOf(1, "r"), rBlue = colOf(3, "b"), p1 = [], p3 = []; p1[rRed] = 1; p3[rBlue] = 1;
  wall(x, 420, 100, 46, [[], p1, [], p3]);
  arrow(x, 374, 172, 420 + rRed * 49 + 4, 172, GOOD); arrow(x, 374, 270, 420 + rBlue * 49 + 4, 270, GOOD);
  ok(x, 356, 160, 12); no(x, 356, 209, 12); ok(x, 356, 258, 12); no(x, 356, 307, 12);
  text(x, "Правая плитка полной линии — на стену, на клетку своего цвета; остальные плитки линии — в крышку.", W / 2, 450, { font: UI(15), color: INK, maxW: 700, lh: 20 });
  text(x, "Неполные линии остаются до следующего раунда.", W / 2, 490, { font: UI(15), color: MUTED });
}));

// points for a tile: alone 1; a row of 3 — 3; 4 in the row and 3 in the column — 7
const EX = [
  { t: "одна — 1 очко", placed: [[], [], [0, 0, 1]], mark: [2, 2] },
  { t: "3 в ряд — 3 очка", placed: [[], [], [0, 1, 1, 1]], mark: [2, 3] },
  { t: "4 в ряду + 3 в столбце — 7", placed: [[], [0, 0, 1], [1, 1, 1, 1], [0, 0, 1]], mark: [2, 2] },
];
const runs = (p, r, c) => { const at = (i, j) => !!(p[i] && p[i][j]); let h = 1, v = 1;
  for (let j = c - 1; at(r, j); j--) h++; for (let j = c + 1; at(r, j); j++) h++;
  for (let i = r - 1; at(i, c); i--) v++; for (let i = r + 1; at(i, c); i++) v++;
  return (h > 1 ? h : 0) + (v > 1 ? v : 0) || 1; };
save("points", sheet(W, H, BG, x => {
  title(x, "Очки за плитку");
  EX.forEach((e, i) => { const X = 40 + i * 245; wall(x, X, 110, 38, e.placed, { mark: e.mark }); tag(x, `${runs(e.placed, ...e.mark)} ${runs(e.placed, ...e.mark) === 1 ? "очко" : runs(e.placed, ...e.mark) < 5 ? "очка" : "очков"}`, X + 104, 345, { size: 18, bg: ACCENT }); text(x, e.t, X + 104, 395, { font: UI(15), color: INK, maxW: 220 }); });
  text(x, "Новая плитка обведена. Считают цепочки с соседями, включая её саму.", W / 2, 460, { font: UI(15), color: MUTED });
}));
console.log("points", EX.map(e => runs(e.placed, ...e.mark)).join(","), "floor", PENALTY);

// the end bonuses
save("bonus", sheet(W, H, BG, x => {
  title(x, "Бонусы в конце игры");
  const full = r => [1, 1, 1, 1, 1];
  wall(x, 40, 110, 38, [[], [], full()], {}); tag(x, "+2", 144, 345, { size: 22, bg: ACCENT }); text(x, "горизонтальный ряд", 144, 395, { font: UI(15), color: INK });
  wall(x, 285, 110, 38, [[0, 1], [0, 1], [0, 1], [0, 1], [0, 1]]); tag(x, "+7", 389, 345, { size: 22, bg: ACCENT }); text(x, "вертикальный столбец", 389, 395, { font: UI(15), color: INK });
  const blue = [0, 1, 2, 3, 4].map(r => { const row = []; row[(r + 0) % 5] = 1; return row; });
  wall(x, 530, 110, 38, blue); tag(x, "+10", 634, 345, { size: 22, bg: ACCENT }); text(x, "все 5 плиток цвета", 634, 395, { font: UI(15), color: INK });
  text(x, "Игра кончается после облицовки, в которой у кого-то собран горизонтальный ряд.", W / 2, 460, { font: UI(15), color: MUTED, maxW: 700 });
}));

// the grey wall
save("grey", sheet(W, H, BG, x => {
  title(x, "Вариант: серая стена");
  wall(x, 90, 100, 52, [["y", "b"], ["k"], [], [], []], { grey: true });
  tile(x, 90 + 2 * 55, 100 + 55, 52, "r", { mark: GOOD }); ok(x, 90 + 2 * 55 + 26, 100 + 55 + 70, 13);
  tile(x, 90 + 55, 100 + 55, 52, "b", { ghost: true }); no(x, 90 + 55 + 26, 100 + 55 + 26, 14);
  text(x, "Плитку кладут на любую клетку своего ряда.", 560, 160, { font: UIB(17), color: INK, maxW: 320, lh: 21 });
  text(x, "Но в каждом ряду и в каждом столбце цвет встречается только раз: синий во второй ряд под синим (крест) — нельзя, красный — можно.", 560, 230, { font: UI(16), color: INK, maxW: 320, lh: 21 });
  text(x, "Некуда положить — все плитки этой линии узора уходят на пол.", 560, 340, { font: UI(16), color: BAD, maxW: 320, lh: 21 });
}));

// the inline icons of the texts (schematic, 96 px; the user may replace them with generated art at the same paths, 02.12.2026)
import fs from "node:fs";
import { createCanvas } from "./compose-kit.mjs";
const ICONS = {
  board: x => { x.fillStyle = PANEL; roundRect(x, 8, 8, 80, 80, 10); x.fill(); x.strokeStyle = "#B9A57E"; x.lineWidth = 3; x.stroke();
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) tile(x, 46 + c * 13, 30 + r * 13, 11, wallColor(r, c), { ghost: r + c > 2 }); for (let i = 0; i < 3; i++) slot(x, 16 + i * 9, 30 + i * 13, 9); },
  factory: x => factory(x, 48, 48, 42, ["r", "b", "y", "k"]),
  tile: x => tile(x, 14, 14, 68, "b"),
  firsttoken: x => firstToken(x, 14, 14, 68),
  bag: x => { x.fillStyle = "#C9DCEB"; x.beginPath(); x.moveTo(30, 30); x.quadraticCurveTo(8, 84, 48, 88); x.quadraticCurveTo(88, 84, 66, 30); x.closePath(); x.fill(); x.strokeStyle = "#2D6FB5"; x.lineWidth = 3; x.stroke();
    x.beginPath(); x.moveTo(30, 30); x.lineTo(66, 30); x.stroke(); x.fillStyle = "#2D6FB5"; x.fillRect(34, 22, 28, 8); text(x, "AZUL", 48, 66, { font: UIB(16), color: "#2D6FB5" }); },
  lid: x => { x.fillStyle = "#E9DFCB"; roundRect(x, 10, 30, 76, 46, 8); x.fill(); x.strokeStyle = "#9C8A66"; x.lineWidth = 3; x.stroke(); tile(x, 22, 38, 18, "r"); tile(x, 44, 46, 18, "k"); tile(x, 62, 36, 16, "y"); },
};
for (const [k, draw] of Object.entries(ICONS)) {
  const c = createCanvas(96, 96), x = c.getContext("2d"); draw(x);
  fs.writeFileSync(path.join(root, "app", "games", "azul-art", "ic-" + k + ".webp"), c.toBuffer("image/webp", 90)); console.log("ic-" + k);
}
