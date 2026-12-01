// Our own diagrams for «Zoollywood. Полярное приключение» (scripts/assets/compose-kit.mjs):
// node scripts/assets/zoollywood-compose.mjs — a triangular grid like the board, eggs, penguins, obstacles and tiles.
import path from "node:path";
import { root, sheet, text, tag, roundRect, arrow, saver, UI, UIB, DISP, INK, MUTED, ACCENT } from "./compose-kit.mjs";

const save = saver(path.join(root, "app", "games", "zoollywood-art"));
const W = 768, H = 512, BG = "#F1F7FA", LINE = "#9DB4C3", GOOD = "#2E9E5B", BAD = "#D2453B", OBST = "#D2453B", TERR = "#2E9E5B";
const COL = { b: { body: "#3E8EDB", dark: "#2766A6", egg: "#4A9BE6" }, y: { body: "#F2B66B", dark: "#C98535", egg: "#E8C49A" } };

// the grid: rows of crossings, odd rows shifted by half a step
const G = (X, Y, s) => ({ X, Y, s, h: s * 0.866, at(r, c) { return [X + c * s + (r % 2 ? s / 2 : 0), Y + r * this.h]; } });
function grid(x, g, rows, cols) {
  x.strokeStyle = LINE; x.lineWidth = 2;
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const [px, py] = g.at(r, c), line = (rr, cc) => { if (rr < rows && cc >= 0 && cc < cols) { const [qx, qy] = g.at(rr, cc); x.beginPath(); x.moveTo(px, py); x.lineTo(qx, qy); x.stroke(); } };
    line(r, c + 1);
    if (r % 2) { line(r + 1, c); line(r + 1, c + 1); } else { line(r + 1, c - 1); line(r + 1, c); }
  }
}
function egg(x, X, Y, k = 1, col = "b") {
  x.fillStyle = COL[col].egg; x.beginPath(); x.ellipse(X, Y, 11 * k, 14 * k, 0, 0, Math.PI * 2); x.fill();
  x.strokeStyle = COL[col].dark; x.lineWidth = 2; x.stroke();
  x.fillStyle = "rgba(255,255,255,.55)"; x.beginPath(); x.ellipse(X - 4 * k, Y - 5 * k, 3 * k, 4 * k, -0.4, 0, Math.PI * 2); x.fill();
}
function penguin(x, X, Y, k = 1, col = "b", star = false) {
  const c = COL[col];
  x.fillStyle = c.body; x.beginPath(); x.ellipse(X, Y, 17 * k, 21 * k, 0, 0, Math.PI * 2); x.fill(); x.strokeStyle = c.dark; x.lineWidth = 2; x.stroke();
  x.fillStyle = "#FFFFFF"; x.beginPath(); x.ellipse(X, Y + 5 * k, 11 * k, 13 * k, 0, 0, Math.PI * 2); x.fill();
  x.fillStyle = "#222"; x.beginPath(); x.arc(X - 5 * k, Y - 8 * k, 2.2 * k, 0, Math.PI * 2); x.arc(X + 5 * k, Y - 8 * k, 2.2 * k, 0, Math.PI * 2); x.fill();
  x.fillStyle = "#F08A3C"; x.beginPath(); x.moveTo(X - 3 * k, Y - 4 * k); x.lineTo(X + 3 * k, Y - 4 * k); x.lineTo(X, Y); x.closePath(); x.fill();
  if (star) { x.fillStyle = "#2B2F3A"; roundRect(x, X - 9 * k, Y - 33 * k, 18 * k, 12 * k, 3); x.fill(); x.fillRect(X - 13 * k, Y - 23 * k, 26 * k, 4 * k); }
}
// an obstacle (red ring) or a tile (green ring) with a short label inside
function token(x, X, Y, kind, r = 20) {
  const ring = ["storm", "tent"].includes(kind) ? TERR : OBST;
  x.fillStyle = "#FFFFFF"; x.beginPath(); x.arc(X, Y, r, 0, Math.PI * 2); x.fill(); x.strokeStyle = ring; x.lineWidth = 4; x.stroke();
  if (kind === "iceberg") { x.fillStyle = "#9ED8E8"; x.beginPath(); x.moveTo(X - r * .6, Y + r * .4); x.lineTo(X - r * .1, Y - r * .55); x.lineTo(X + r * .6, Y + r * .4); x.closePath(); x.fill(); }
  if (kind === "seagull") { x.fillStyle = "#E9EDF1"; x.beginPath(); x.ellipse(X, Y + 2, r * .55, r * .38, 0, 0, Math.PI * 2); x.fill(); x.strokeStyle = "#7B8794"; x.lineWidth = 2; x.stroke(); x.fillStyle = "#F08A3C"; x.beginPath(); x.moveTo(X + r * .5, Y - 2); x.lineTo(X + r * .8, Y + 1); x.lineTo(X + r * .5, Y + 4); x.fill(); }
  if (kind === "emperor") { x.fillStyle = "#222"; x.beginPath(); x.ellipse(X, Y, r * .45, r * .65, 0, 0, Math.PI * 2); x.fill(); x.fillStyle = "#FFF"; x.beginPath(); x.ellipse(X, Y + 3, r * .28, r * .45, 0, 0, Math.PI * 2); x.fill(); x.fillStyle = "#F2C230"; x.fillRect(X - r * .3, Y - r * .35, r * .6, 3); }
  if (kind === "nest") { x.strokeStyle = "#8A8F96"; x.lineWidth = 5; x.beginPath(); x.arc(X, Y, r * .5, 0, Math.PI * 2); x.stroke(); }
  if (kind === "storm") { x.strokeStyle = "#5A7FC2"; x.lineWidth = 3; for (let i = 0; i < 3; i++) { x.beginPath(); x.arc(X, Y, r * (.2 + i * .2), i, i + 4.2); x.stroke(); } }
  if (kind === "tent") { x.fillStyle = "#F2B33D"; x.beginPath(); x.moveTo(X - r * .6, Y + r * .45); x.lineTo(X, Y - r * .55); x.lineTo(X + r * .6, Y + r * .45); x.closePath(); x.fill(); }
}
const ok = (x, X, Y, r = 15) => { x.fillStyle = GOOD; x.beginPath(); x.arc(X, Y, r, 0, Math.PI * 2); x.fill(); x.strokeStyle = "#fff"; x.lineWidth = 4; x.lineCap = "round"; x.beginPath(); x.moveTo(X - r * .45, Y); x.lineTo(X - r * .1, Y + r * .4); x.lineTo(X + r * .5, Y - r * .4); x.stroke(); };
const no = (x, X, Y, r = 15) => { x.fillStyle = BAD; x.beginPath(); x.arc(X, Y, r, 0, Math.PI * 2); x.fill(); x.strokeStyle = "#fff"; x.lineWidth = 4; x.lineCap = "round"; const k = r * .4; x.beginPath(); x.moveTo(X - k, Y - k); x.lineTo(X + k, Y + k); x.moveTo(X + k, Y - k); x.lineTo(X - k, Y + k); x.stroke(); };
const title = (x, s) => text(x, s, W / 2, 44, { font: DISP(24), color: INK });
const dashed = (x, pts, color = ACCENT) => { x.strokeStyle = color; x.lineWidth = 3; x.setLineDash([8, 7]); x.beginPath(); pts.forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b))); x.stroke(); x.setLineDash([]); };
// a strip of two rows: before on top, after below, the action on the middle line of each
const strip = (x, Y, cols = 8, s = 70, X = 140) => { const g = G(X, Y, s); grid(x, g, 3, cols); return g; };

save("board", sheet(W, H, BG, x => {
  title(x, "Игровое поле");
  const g = G(150, 100, 74); grid(x, g, 5, 7);
  const [cx, cy] = g.at(2, 3); x.strokeStyle = ACCENT; x.lineWidth = 4; x.beginPath(); x.arc(cx, cy, 16, 0, Math.PI * 2); x.stroke();
  tag(x, "пересечение", cx + 6, cy - 46, { size: 17, bg: ACCENT });
  const a = g.at(3, 1), b = g.at(3, 2), c2 = g.at(4, 2);
  x.fillStyle = "rgba(46,158,91,.3)"; x.beginPath(); x.moveTo(...a); x.lineTo(...b); x.lineTo(...c2); x.closePath(); x.fill();
  tag(x, "треугольная область", 160, 476, { size: 17, bg: GOOD, align: "left" });
  arrow(x, 250, 460, (a[0] + b[0] + c2[0]) / 3 - 6, (a[1] + b[1] + c2[1]) / 3 + 8, GOOD);
}));

save("sets", sheet(W, H, BG, x => {
  title(x, "Набор одного цвета — личный запас");
  penguin(x, 120, 200, 2, "b", true); text(x, "кинозвезда", 120, 290, { font: UIB(18) });
  [0, 1, 2].forEach(i => penguin(x, 260 + i * 80, 210, 1.6, "b")); text(x, "3 статиста", 340, 290, { font: UIB(18) });
  for (let i = 0; i < 16; i++) egg(x, 520 + (i % 4) * 52, 150 + Math.floor(i / 4) * 56, 1.3, "b");
  text(x, "16 яиц", 598, 400, { font: UIB(18) });
  text(x, "Кинозвезда выходит последней — после всех статистов.", W / 2, 460, { font: UI(19), color: MUTED });
}));

save("scene", sheet(W, H, BG, x => {
  title(x, "Описание сцены: оборотная сторона");
  x.fillStyle = "#DDEFF6"; roundRect(x, 214, 70, 340, 420, 18); x.fill(); x.strokeStyle = "#7FA9BE"; x.lineWidth = 3; x.stroke();
  const g = G(262, 110, 52); grid(x, g, 5, 5);
  token(x, ...g.at(1, 1), "seagull", 17); token(x, ...g.at(3, 3), "iceberg", 17); token(x, ...g.at(2, 2), "storm", 17);
  x.fillStyle = "#FFFFFF"; roundRect(x, 236, 380, 296, 92, 12); x.fill();
  text(x, "карты импровизации", 384, 402, { font: UIB(15), color: MUTED });
  ["01", "03", "04", "11"].forEach((n, i) => { x.fillStyle = "#3B3F4A"; roundRect(x, 262 + i * 64, 414, 50, 24, 5); x.fill(); text(x, n, 287 + i * 64, 432, { font: UIB(15), color: "#fff" }); });
  ["02", "06", "10", "12"].forEach((n, i) => { x.fillStyle = "#D9A441"; roundRect(x, 262 + i * 64, 442, 50, 24, 5); x.fill(); text(x, n, 287 + i * 64, 460, { font: UIB(15), color: "#fff" }); });
  tag(x, "препятствие", 120, 150, { size: 16, bg: OBST }); arrow(x, 170, 166, g.at(1, 1)[0] - 22, g.at(1, 1)[1] - 4, OBST);
  tag(x, "жетон территории", 660, 210, { size: 16, bg: TERR }); arrow(x, 610, 226, g.at(2, 2)[0] + 22, g.at(2, 2)[1] - 6, TERR);
}));

const cardR = (x, X, Y, gold, n) => { x.fillStyle = gold ? "#E7C46A" : "#C9D2DB"; roundRect(x, X, Y, 38, 54, 6); x.fill(); x.strokeStyle = gold ? "#B8912F" : "#8E9BA8"; x.lineWidth = 2; x.stroke(); text(x, n, X + 19, Y + 20, { font: UIB(12), color: INK }); };
save("deck", sheet(W, H, BG, x => {
  title(x, "Колода сцены — 20 карт");
  text(x, "8 золотых: 4 вида по 2", 190, 92, { font: UIB(18) });
  ["02", "06", "10", "12"].forEach((n, i) => { cardR(x, 60 + i * 66, 108, true, n); cardR(x, 70 + i * 66, 118, true, n); });
  text(x, "12 серебряных: 4 вида по 3", 560, 92, { font: UIB(18) });
  ["01", "03", "04", "11"].forEach((n, i) => [0, 1, 2].forEach(k => cardR(x, 420 + i * 76 + k * 9, 108 + k * 9, false, n)));
  arrow(x, 384, 210, 384, 250, ACCENT);
  text(x, "Каждый берёт 4 разные серебряные:", W / 2, 280, { font: UIB(20) });
  ["01", "03", "04", "11"].forEach((n, i) => { cardR(x, 270 + i * 60, 300, false, n); (i < 2 ? ok : no)(x, 289 + i * 60, 372, 13); });
  text(x, "2 оставляет на руке, 2 возвращает", W / 2, 420, { font: UI(19), color: MUTED });
  text(x, "Остальные 16 карт перетасовывают — это колода импровизации.", W / 2, 466, { font: UI(19), color: INK });
}));

save("landing", sheet(W, H, BG, x => {
  title(x, "Размещение");
  const g = strip(x, 150, 8); const [px, py] = g.at(1, 3);
  egg(x, 640, 400, 1.6); text(x, "из запаса", 640, 450, { font: UI(17), color: MUTED });
  arrow(x, 610, 380, px + 20, py + 16, ACCENT); egg(x, px, py, 1.6);
  ok(x, px, py - 40);
  text(x, "Яйцо встаёт на любое свободное пересечение.", W / 2, 470, { font: UIB(19) });
}));

save("hatch", sheet(W, H, BG, x => {
  title(x, "Появление");
  egg(x, 150, 180, 2); arrow(x, 200, 180, 270, 180, ACCENT); penguin(x, 330, 180, 2);
  text(x, "своё яйцо на поле заменяют пингвином", 240, 270, { font: UI(18), color: MUTED });
  const cr = (X, Y) => { x.fillStyle = "#C9D2DB"; roundRect(x, X, Y, 70, 100, 8); x.fill(); x.strokeStyle = "#8E9BA8"; x.lineWidth = 2; x.stroke(); };
  cr(500, 120); cr(590, 120); text(x, "2 верхние карты:", 580, 254, { font: UIB(18) });
  ok(x, 535, 112); text(x, "одну — на руку,", 580, 284, { font: UI(17) }); text(x, "вторую — наверх или вниз колоды", 580, 310, { font: UI(17) });
  text(x, "Кинозвезду — только после всех статистов. Карт больше лимита руки — лишние в сброс.", W / 2, 440, { font: UI(18), color: INK, maxW: 640 });
}));

save("move", sheet(W, H, BG, x => {
  title(x, "Движение: скользим по льду");
  const g1 = G(100, 120, 76); grid(x, g1, 2, 8);
  penguin(x, ...g1.at(0, 1)); egg(x, ...g1.at(0, 6)); arrow(x, g1.at(0, 1)[0] + 24, g1.at(0, 1)[1], g1.at(0, 5)[0] - 10, g1.at(0, 1)[1], GOOD);
  text(x, "до", 40, 126, { font: UIB(18), color: MUTED });
  const g2 = G(100, 300, 76); grid(x, g2, 2, 8);
  [1, 2, 3, 4].forEach(c => egg(x, ...g2.at(0, c))); penguin(x, ...g2.at(0, 5)); egg(x, ...g2.at(0, 6));
  text(x, "после", 40, 306, { font: UIB(18), color: MUTED });
  text(x, "Пингвин встал перед своим яйцом; яйца — на всём пути, со старта.", W / 2, 470, { font: UIB(18), maxW: 700 });
}));

save("rival", sheet(W, H, BG, x => {
  title(x, "Соперник на пути");
  const g1 = G(90, 120, 64); grid(x, g1, 2, 9);
  penguin(x, ...g1.at(0, 1)); egg(x, ...g1.at(0, 4), 1, "y"); token(x, ...g1.at(0, 8), "iceberg", 18);
  dashed(x, [[g1.at(0, 1)[0] + 24, g1.at(0, 1)[1]], [g1.at(0, 7)[0], g1.at(0, 1)[1]]], GOOD);
  ok(x, g1.at(0, 4)[0], g1.at(0, 4)[1] - 38); text(x, "яйцо соперника вернётся ему, пингвин едет дальше", W / 2, 236, { font: UI(18), color: INK });
  const g2 = G(90, 320, 64); grid(x, g2, 2, 9);
  penguin(x, ...g2.at(0, 1)); penguin(x, ...g2.at(0, 5), 1, "y");
  dashed(x, [[g2.at(0, 1)[0] + 24, g2.at(0, 1)[1]], [g2.at(0, 4)[0], g2.at(0, 1)[1]]], BAD);
  no(x, g2.at(0, 4)[0], g2.at(0, 4)[1] - 38); text(x, "въехать в пингвина соперника нельзя — такой ход запрещён", W / 2, 440, { font: UI(18), color: INK });
}));

save("wrap", sheet(W, H, BG, x => {
  title(x, "Край поля");
  const g = G(130, 210, 72); grid(x, g, 2, 8);
  egg(x, ...g.at(0, 2)); penguin(x, ...g.at(0, 5));
  arrow(x, g.at(0, 5)[0] + 26, g.at(0, 5)[1], g.at(0, 7)[0] + 60, g.at(0, 5)[1], GOOD);
  dashed(x, [[g.at(0, 7)[0] + 60, g.at(0, 5)[1] + 100], [g.at(0, 0)[0] - 60, g.at(0, 5)[1] + 100]], "#5A8FB5");
  arrow(x, g.at(0, 0)[0] - 60, g.at(0, 5)[1], g.at(0, 1)[0] - 10, g.at(0, 5)[1], GOOD);
  text(x, "подо льдиной", W / 2, g.at(0, 5)[1] + 130, { font: UI(17), color: "#5A8FB5" });
  text(x, "Пингвин выплывает с другой стороны и встаёт перед своим яйцом.", W / 2, 400, { font: UIB(18), maxW: 680 });
  text(x, "Если его ничто не остановит, так ходить нельзя.", W / 2, 440, { font: UI(18), color: MUTED });
}));

save("obstacles", sheet(W, H, BG, x => {
  title(x, "Препятствия и жетоны территорий");
  [["seagull", "чайка"], ["emperor", "императорский пингвин"], ["iceberg", "айсберг"], ["nest", "гнездо"]].forEach(([k, nm], i) => { token(x, 120 + i * 176, 140, k, 36); text(x, nm, 120 + i * 176, 206, { font: UIB(16), maxW: 160, lh: 20 }); });
  text(x, "на подставках — пересечение занято", W / 2, 290, { font: UI(17), color: OBST });
  [["storm", "снежная буря"], ["tent", "палатка"]].forEach(([k, nm], i) => { token(x, 290 + i * 190, 360, k, 34); text(x, nm, 290 + i * 190, 424, { font: UIB(16) }); });
  text(x, "жетоны лежат на поле — пересечение свободно", W / 2, 466, { font: UI(17), color: TERR });
}));

save("seagull", sheet(W, H, BG, x => {
  title(x, "Чайка");
  const g = G(130, 150, 76); grid(x, g, 3, 7);
  token(x, ...g.at(0, 4), "seagull");
  penguin(x, ...g.at(1, 1)); egg(x, ...g.at(1, 6));
  arrow(x, g.at(1, 1)[0] + 24, g.at(1, 1)[1], g.at(1, 5)[0] - 10, g.at(1, 1)[1], GOOD);
  // after the move the seagull goes to another free crossing — here the far corner
  const to = g.at(2, 0); dashed(x, [[g.at(0, 4)[0] - 18, g.at(0, 4)[1] + 8], [to[0] + 18, to[1] - 8]], ACCENT);
  token(x, ...to, "seagull", 16);
  text(x, "Прошёл рядом с чайкой — после движения переставьте её на свободное пересечение.", W / 2, 440, { font: UIB(18), maxW: 660 });
}));

save("emperor", sheet(W, H, BG, x => {
  title(x, "Императорский пингвин");
  const g1 = G(120, 120, 72); grid(x, g1, 2, 5);
  token(x, ...g1.at(0, 2), "emperor"); arrow(x, g1.at(0, 2)[0] + 24, g1.at(0, 2)[1], g1.at(0, 3)[0] - 22, g1.at(0, 2)[1], GOOD);
  const g2 = G(120, 300, 72); grid(x, g2, 2, 5);
  egg(x, ...g2.at(0, 2)); token(x, ...g2.at(0, 3), "emperor");
  text(x, "Раз за ход, до или", 600, 200, { font: UIB(18) }); text(x, "после действия:", 600, 226, { font: UIB(18) });
  text(x, "сдвиньте на соседнее", 600, 270, { font: UI(18) }); text(x, "свободное пересечение,", 600, 296, { font: UI(18) });
  text(x, "на старое место —", 600, 322, { font: UI(18) }); text(x, "своё яйцо", 600, 348, { font: UI(18) });
}));

save("nest", sheet(W, H, BG, x => {
  title(x, "Гнездо");
  const g = G(170, 130, 80); grid(x, g, 4, 6);
  const n = g.at(1, 2); token(x, ...n, "nest");
  penguin(x, ...g.at(1, 1));
  // around the nest it stops before its own egg, like on a straight line
  const ring = [g.at(1, 1), g.at(0, 2), g.at(0, 3), g.at(1, 3), g.at(2, 3)];
  dashed(x, ring.slice(0, 4), GOOD);
  arrow(x, ring[3][0], ring[3][1], ring[4][0] + 6, ring[4][1] - 16, GOOD);
  egg(x, ...g.at(2, 2));
  text(x, "Пингвин стоял у гнезда в начале хода: он может объехать его по кругу.", W / 2, 440, { font: UIB(18), maxW: 680 });
  text(x, "Остановит его, как обычно, своё яйцо, свой пингвин или препятствие.", W / 2, 472, { font: UI(17), color: MUTED, maxW: 680 });
}));

save("storm", sheet(W, H, BG, x => {
  title(x, "Снежная буря");
  const g = G(130, 140, 80); grid(x, g, 3, 7);
  penguin(x, ...g.at(1, 1)); token(x, ...g.at(1, 4), "storm");
  arrow(x, g.at(1, 1)[0] + 24, g.at(1, 1)[1], g.at(1, 4)[0] - 26, g.at(1, 1)[1], GOOD);
  const to = g.at(0, 4); arrow(x, g.at(1, 4)[0] + 8, g.at(1, 4)[1] - 22, to[0] - 4, to[1] + 22, ACCENT);
  no(x, g.at(1, 3)[0], g.at(1, 3)[1], 13);
  text(x, "Буря останавливает пингвина, потом он переходит на соседнее пересечение —", W / 2, 400, { font: UIB(17), maxW: 700 });
  text(x, "не туда, откуда пришёл. Яйцо ставят и на бурю.", W / 2, 432, { font: UIB(17), maxW: 700 });
}));

save("tent", sheet(W, H, BG, x => {
  title(x, "Палатка");
  const g = G(230, 130, 110); grid(x, g, 3, 4);
  const a = g.at(1, 1), b = g.at(1, 2), c = g.at(2, 2);
  token(x, (a[0] + b[0] + c[0]) / 3, (a[1] + b[1] + c[1]) / 3, "tent", 22);
  penguin(x, ...a); egg(x, ...b, 1.2, "y"); token(x, ...c, "iceberg", 18);
  // the turn by one place: a → b → c → a
  const bend = (p, q) => { x.strokeStyle = ACCENT; x.lineWidth = 3; x.beginPath(); x.moveTo(p[0], p[1]); x.quadraticCurveTo((p[0] + q[0]) / 2 + (q[1] - p[1]) * .25, (p[1] + q[1]) / 2 - (q[0] - p[0]) * .25, q[0], q[1]); x.stroke(); };
  // each piece moves one place round the tent, clockwise as the arrow on this tile shows
  const step = (p, q) => { const dx = q[0] - p[0], dy = q[1] - p[1], L = Math.hypot(dx, dy), k = 26 / L; arrow(x, p[0] + dx * k, p[1] + dy * k, q[0] - dx * k, q[1] - dy * k, ACCENT); };
  step(a, b); step(b, c); step(c, a);
  const t0 = [(a[0] + b[0] + c[0]) / 3, (a[1] + b[1] + c[1]) / 3 - 40];
  x.strokeStyle = ACCENT; x.lineWidth = 3; x.beginPath(); x.arc(t0[0], t0[1], 11, Math.PI, Math.PI * 2.6); x.stroke();
  arrow(x, t0[0] + 11 * Math.cos(Math.PI * 2.4), t0[1] + 11 * Math.sin(Math.PI * 2.4), t0[0] + 11 * Math.cos(Math.PI * 2.6), t0[1] + 11 * Math.sin(Math.PI * 2.6), ACCENT);
  text(x, "Пингвин остановился у палатки — всё на трёх пересечениях вокруг", W / 2, 440, { font: UIB(17), maxW: 700 });
  text(x, "сдвигается по кругу на одно место по стрелке на жетоне.", W / 2, 470, { font: UIB(17), maxW: 700 });
}));

save("team", sheet(W, H, BG, x => {
  title(x, "Командный режим");
  const cx = 384, cy = 280, seats = [["Аня", "b", 0, -150], ["Боря", "y", 220, 0], ["Вика", "b", 0, 150], ["Гоша", "y", -220, 0]];
  x.fillStyle = "#DDEFF6"; roundRect(x, cx - 110, cy - 90, 220, 180, 16); x.fill();
  const g = G(cx - 80, cy - 60, 40); grid(x, g, 4, 5);
  seats.forEach(([nm, col, dx, dy], i) => { penguin(x, cx + dx - 46, cy + dy, 1.1, col); text(x, `${i + 1}. ${nm}`, cx + dx + 20, cy + dy + 7, { font: UIB(18), align: "left" }); });
  x.strokeStyle = ACCENT; x.lineWidth = 4; x.beginPath(); x.arc(cx, cy, 200, -1.2, -0.3); x.stroke(); arrow(x, cx + 200 * Math.cos(-0.45), cy + 200 * Math.sin(-0.45), cx + 200 * Math.cos(-0.25), cy + 200 * Math.sin(-0.25));
  text(x, "Партнёры — напротив, ход по часовой стрелке", W / 2, 486, { font: UI(18), color: MUTED });
}));

save("win", sheet(W, H, BG, x => {
  title(x, "Победа");
  const g = G(170, 100, 66); grid(x, g, 5, 7);
  // 16 eggs and the 3 extras on other crossings (the star comes only after all the extras)
  const pens = ["1,1", "2,4", "3,2"];
  let n = 0; for (let r = 0; r < 5 && n < 16; r++) for (let c = 0; c < 7 && n < 16; c++) if ((r * 7 + c) % 2 === 0 && !pens.includes(r + "," + c)) { egg(x, ...g.at(r, c)); n++; }
  pens.forEach(p => { const [r, c] = p.split(",").map(Number); penguin(x, ...g.at(r, c), 0.9); });
  tag(x, `${n} яиц на поле — победа`, W / 2, 470, { size: 22, bg: GOOD });
}));
