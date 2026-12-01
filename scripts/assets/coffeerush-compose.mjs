// Our own diagrams for «Время кофе» (scripts/assets/compose-kit.mjs): node scripts/assets/coffeerush-compose.mjs
// Every number drawn is computed from the data here, so a picture and its caption in app/games/coffeerush.js agree.
import path from "node:path";
import { root, sheet, text, tag, roundRect, arrow, saver, UI, UIB, DISP, INK, MUTED, ACCENT } from "./compose-kit.mjs";

const save = saver(path.join(root, "app", "games", "coffeerush-art"));
const W = 768, H = 512, BG = "#FBF5EC", GOOD = "#2E9E5B", BAD = "#D2453B", WOOD = "#B9805A", WOOD2 = "#8E5A3A";
// the 8 ingredients: colour, ring, name
const ING = {
  bean: ["#4A2C1A", "#2A180D", "зёрна"], milk: ["#FFFFFF", "#B8B2A8", "молоко"], ice: ["#CDEFFA", "#6FB7D3", "лёд"],
  steam: ["#EEF1F4", "#9AA6B2", "пар"], water: ["#7EC8E3", "#3D8FB0", "вода"], tea: ["#6DB36D", "#3D7F3D", "чай"],
  caramel: ["#E09A3A", "#A86717", "карамель"], choco: ["#7A4A2E", "#4E2C18", "шоколад"],
};
const PAWN = { red: "#D9443A", blue: "#2F72C8", green: "#3FA34D", yellow: "#E9B820" };
// the board as drawn (our own layout; the real board is in the box)
const BOARD = [["bean", "milk", "ice", "water"], ["choco", "bean", "steam", "tea"], ["caramel", "milk", "bean", "choco"], ["water", "tea", "caramel", "ice"]];

const title = (x, s) => text(x, s, W / 2, 46, { font: DISP(26), color: INK });
const ok = (x, X, Y, r = 16) => { x.fillStyle = GOOD; x.beginPath(); x.arc(X, Y, r, 0, Math.PI * 2); x.fill(); x.strokeStyle = "#fff"; x.lineWidth = 4; x.lineCap = "round"; x.beginPath(); x.moveTo(X - r * .45, Y); x.lineTo(X - r * .1, Y + r * .4); x.lineTo(X + r * .5, Y - r * .4); x.stroke(); };
const no = (x, X, Y, r = 16) => { x.fillStyle = BAD; x.beginPath(); x.arc(X, Y, r, 0, Math.PI * 2); x.fill(); x.strokeStyle = "#fff"; x.lineWidth = 4; x.lineCap = "round"; const k = r * .4; x.beginPath(); x.moveTo(X - k, Y - k); x.lineTo(X + k, Y + k); x.moveTo(X + k, Y - k); x.lineTo(X - k, Y + k); x.stroke(); };

function ing(x, id, X, Y, r = 14) {
  const [c, ring] = ING[id];
  x.fillStyle = c; x.beginPath(); x.arc(X, Y, r, 0, Math.PI * 2); x.fill(); x.strokeStyle = ring; x.lineWidth = Math.max(2, r * .16); x.stroke();
  if (id === "bean") { x.strokeStyle = "#8A5A3A"; x.lineWidth = 2; x.beginPath(); x.moveTo(X - r * .3, Y - r * .55); x.quadraticCurveTo(X + r * .25, Y, X - r * .3, Y + r * .55); x.stroke(); }
  if (id === "tea") { x.fillStyle = "#CFEBC4"; x.beginPath(); x.ellipse(X, Y, r * .5, r * .25, -.6, 0, Math.PI * 2); x.fill(); }
  if (id === "steam") { x.strokeStyle = "#9AA6B2"; x.lineWidth = 2; for (const d of [-.3, .3]) { x.beginPath(); x.moveTo(X + d * r, Y + r * .5); x.bezierCurveTo(X + d * r - r * .3, Y, X + d * r + r * .3, Y - r * .2, X + d * r, Y - r * .55); x.stroke(); } }
}
function cell(x, id, X, Y, s, o = {}) {
  x.fillStyle = o.hi || "#FFFDF8"; roundRect(x, X, Y, s, s, 8); x.fill(); x.strokeStyle = o.edge || "#C8B9A4"; x.lineWidth = o.edge ? 4 : 2; x.stroke();
  ing(x, id, X + s / 2, Y + s * .42, s * .2);
  text(x, ING[id][2], X + s / 2, Y + s * .86, { font: UI(Math.round(s * .15)), color: MUTED });
}
function pawn(x, color, X, Y, k = 1) {
  x.fillStyle = PAWN[color]; x.strokeStyle = "rgba(0,0,0,.35)"; x.lineWidth = 2;
  x.beginPath(); x.moveTo(X - 13 * k, Y + 16 * k); x.lineTo(X - 7 * k, Y - 4 * k); x.lineTo(X + 7 * k, Y - 4 * k); x.lineTo(X + 13 * k, Y + 16 * k); x.closePath(); x.fill(); x.stroke();
  x.beginPath(); x.arc(X, Y - 11 * k, 8 * k, 0, Math.PI * 2); x.fill(); x.stroke();
}
function board(x, X, Y, s, o = {}) {
  x.fillStyle = "#E8D9C3"; roundRect(x, X - 10, Y - 10, 4 * s + 30, 4 * s + 30, 14); x.fill();
  for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) {
    const corner = (r === 0 || r === 3) && (c === 0 || c === 3);
    cell(x, BOARD[r][c], X + c * (s + 3), Y + r * (s + 3), s, { edge: o.corners && corner ? "#E0A43A" : null, hi: o.hi && o.hi[r + "" + c] });
  }
  const at = (r, c) => [X + c * (s + 3) + s / 2, Y + r * (s + 3) + s / 2];
  return at;
}
function cup(x, X, Y, r, items = []) {
  x.fillStyle = "#FFFFFF"; x.strokeStyle = "#A9B4BE"; x.lineWidth = 3;
  x.beginPath(); x.arc(X, Y, r, 0, Math.PI * 2); x.fill(); x.stroke();
  x.beginPath(); x.arc(X + r * 1.05, Y, r * .32, -1.2, 1.2); x.stroke();
  items.forEach((id, i) => { const a = (i / Math.max(1, items.length)) * Math.PI * 2 - Math.PI / 2, d = items.length > 1 ? r * .48 : 0; ing(x, id, X + Math.cos(a) * d, Y + Math.sin(a) * d, r * .32); });
}
function order(x, X, Y, w, h, items, o = {}) {
  x.fillStyle = o.back ? "#7A4E33" : "#FFFDF8"; roundRect(x, X, Y, w, h, 10); x.fill(); x.strokeStyle = o.edge || "#B9AE9C"; x.lineWidth = 3; x.stroke();
  if (o.back) { text(x, "заказ", X + w / 2, Y + h / 2 + 6, { font: UIB(Math.round(w * .2)), color: "#F3E2C8" }); return; }
  x.fillStyle = o.seasonal ? "#F2C94C" : "#EFE6D6"; roundRect(x, X + 5, Y + 5, w - 10, 22, 6); x.fill();
  text(x, o.seasonal ? "сезонное меню" : "меню", X + w / 2, Y + 21, { font: UIB(12), color: INK });
  const r = Math.min(13, (h - 50) / (items.length * 2.4));
  items.forEach((id, i) => ing(x, id, X + w - r - 10, Y + 42 + i * r * 2.5, r));
  if (o.name) String(o.name).split("\n").forEach((l, i, a) => text(x, l, X + (w - 2 * r - 14) / 2 + 4, Y + h - 14 - (a.length - 1 - i) * 15, { font: UI(12), color: INK }));
}
function hurry(x, X, Y, r = 16) {
  x.fillStyle = "#F2C230"; x.beginPath(); x.arc(X, Y, r, 0, Math.PI * 2); x.fill(); x.strokeStyle = "#B88B10"; x.lineWidth = 3; x.stroke();
  x.strokeStyle = "#8A6400"; x.lineWidth = 2.5; x.beginPath(); x.arc(X, Y, r * .55, 0, Math.PI * 2); x.stroke(); x.beginPath(); x.moveTo(X, Y); x.lineTo(X, Y - r * .4); x.moveTo(X, Y); x.lineTo(X + r * .3, Y); x.stroke();
}
// a player board: the done zone top left, the penalties bottom left, the 4 tables on the right
function pboard(x, X, Y, w, h, o = {}) {
  x.fillStyle = WOOD; roundRect(x, X, Y, w, h, 12); x.fill(); x.strokeStyle = WOOD2; x.lineWidth = 3; x.stroke();
  const th = (h - 20) / 4;
  for (let i = 0; i < 4; i++) {
    x.fillStyle = "#F4E9DA"; roundRect(x, X + w - 74, Y + 10 + i * th, 64, th - 6, 6); x.fill();
    text(x, String(i + 1), X + w - 86, Y + 10 + i * th + th / 2 + 6, { font: UIB(16), color: "#FFF7EA" });
  }
  // upgrade tokens face down in the middle
  for (let i = 0; i < 4; i++) { x.fillStyle = o.up && o.up[i] ? "#2F7FD1" : "#5A3A26"; roundRect(x, X + w / 2 - 34, Y + 12 + i * th, 34, th - 10, 5); x.fill(); }
  x.fillStyle = "rgba(255,255,255,.25)"; roundRect(x, X + 8, Y + 8, w / 2 - 54, h / 2 - 14, 6); x.fill();
  text(x, w < 240 ? "готово" : "выполнено", X + 8 + (w / 2 - 54) / 2, Y + 26, { font: UI(11), color: "#FFF7EA" });
  x.fillStyle = "rgba(0,0,0,.18)"; roundRect(x, X + 8, Y + h / 2 + 4, w / 2 - 54, h / 2 - 12, 6); x.fill();
  text(x, "штрафы", X + 8 + (w / 2 - 54) / 2, Y + h / 2 + 22, { font: UI(11), color: "#FFF7EA" });
  return { table: i => [X + w - 74, Y + 10 + i * th, 64, th - 6], done: [X + 8, Y + 8, w / 2 - 54, h / 2 - 14], pen: [X + 8, Y + h / 2 + 4, w / 2 - 54, h / 2 - 12] };
}
function cafe(x, X, Y, r, open) {
  x.fillStyle = open ? "#E7F2DA" : "#F0E0DA"; x.beginPath(); x.arc(X, Y, r, 0, Math.PI * 2); x.fill(); x.strokeStyle = open ? "#6E9F4A" : "#A8553E"; x.lineWidth = 5; x.stroke();
  text(x, open ? "Открыто" : "Закрыто", X, Y + 7, { font: UIB(Math.round(r * .32)), color: open ? "#3E6A22" : "#8A3420" });
}

// the setup
save("setup", sheet(W, H, BG, x => {
  title(x, "Подготовка");
  board(x, 60, 100, 58);
  text(x, "поле ингредиентов", 60 + 125, 385, { font: UIB(16), color: INK });
  ["bean", "milk", "ice", "steam", "water", "tea", "caramel", "choco"].forEach((id, i) => ing(x, id, 70 + (i % 4) * 34, 420 + Math.floor(i / 4) * 34, 13));
  hurry(x, 230, 425); hurry(x, 250, 440); text(x, "запас", 190, 498, { font: UI(14), color: MUTED });
  order(x, 300, 410, 60, 80, [], { back: true }); text(x, "стопка", 330, 504, { font: UI(13), color: MUTED });
  const p = pboard(x, 420, 130, 300, 300);
  [0, 1, 2].forEach(i => cup(x, 470 + i * 70, 102, 22));
  order(x, ...p.table(0).slice(0, 2), 64, p.table(0)[3], ["bean", "milk"]);
  order(x, ...p.table(1).slice(0, 2), 64, p.table(1)[3], ["water", "tea"]);
  text(x, "столы заказов 1–4", 670, 455, { font: UI(14), color: MUTED });
  text(x, "улучшения лицом вниз", 520, 478, { font: UI(14), color: MUTED });
  text(x, "3 чашки", 540, 72, { font: UIB(15), color: INK });
}));

// the board
save("board", sheet(W, H, BG, x => {
  title(x, "Поле ингредиентов");
  const at = board(x, 220, 90, 76, { corners: true });
  pawn(x, "red", ...at(1, 1)); pawn(x, "blue", ...at(2, 3)); pawn(x, "green", ...at(3, 0));
  text(x, "одна фишка", 120, 220, { font: UI(16), color: INK }); text(x, "на клетке", 120, 242, { font: UI(16), color: INK });
  text(x, "угловые клетки", 660, 140, { font: UIB(16), color: "#B07A12", maxW: 150 });
  text(x, "Раскладка ингредиентов условная — настоящая на поле из коробки.", W / 2, 490, { font: UI(15), color: MUTED });
}));

// the first orders: the first player 2 + 1, the others 1 + 1; the option — a ristretto or an espresso on table 1
function tables(x, X, Y, who, cards, easy) {
  x.fillStyle = WOOD; roundRect(x, X, Y, 150, 300, 12); x.fill();
  text(x, who, X + 75, Y - 12, { font: UIB(17), color: INK });
  for (let i = 0; i < 4; i++) { x.fillStyle = "#F4E9DA"; roundRect(x, X + 40, Y + 10 + i * 72, 100, 64, 6); x.fill(); text(x, String(i + 1), X + 22, Y + 48 + i * 72, { font: UIB(18), color: "#FFF7EA" }); }
  cards.forEach((n, i) => { for (let k = 0; k < n; k++) order(x, X + 46 + k * 30, Y + 14 + i * 72, 58, 56, i === 0 && k === 0 && easy ? ["bean"] : ["milk", "tea"], { edge: i === 0 && k === 0 && easy ? ACCENT : null }); });
}
save("first", sheet(W, H, BG, x => {
  title(x, "Первые заказы");
  tables(x, 70, 110, "первый игрок", [2, 1]);
  tables(x, 300, 110, "остальные", [1, 1]);
  text(x, "Меньше удачи (с. 7):", 610, 140, { font: UIB(16), color: INK });
  text(x, "у каждого на столе 1 — ристретто или эспрессо (обведена), на столе 2 — заказ из стопки; первому ещё 1 заказ на стол 1", 610, 170, { font: UI(15), color: INK, maxW: 260, lh: 20 });
  order(x, 580, 330, 58, 70, ["bean"], { edge: ACCENT });
  text(x, "Лицом вверх, из стопки заказов.", W / 2, 485, { font: UI(15), color: MUTED });
}));

// the move: 3 steps, through an occupied cell
const STEPS = [[1, 1], [1, 2], [2, 2], [2, 1]];
save("move", sheet(W, H, BG, x => {
  title(x, "Перемещение: до 3 клеток");
  const at = board(x, 60, 90, 76);
  x.globalAlpha = .35; pawn(x, "red", ...at(...STEPS[0])); x.globalAlpha = 1; pawn(x, "blue", ...at(1, 2), 0.9);
  for (let i = 0; i + 1 < STEPS.length; i++) { const a = at(...STEPS[i]), b = at(...STEPS[i + 1]); const dx = b[1] !== a[1] ? 24 : 0, dy = b[0] !== a[0] ? -26 : 0; arrow(x, a[0] + (b[0] - a[0]) * .25 + dx, a[1] + (b[1] - a[1]) * .25 + dy, a[0] + (b[0] - a[0]) * .75 + dx, a[1] + (b[1] - a[1]) * .75 + dy, ACCENT); }
  pawn(x, "red", ...at(2, 1));
  const got = STEPS.slice(1).map(([r, c]) => BOARD[r][c]);
  text(x, `За ход — ${got.length} шага, ${got.length} ингредиента:`, 560, 150, { font: UIB(18), color: INK, maxW: 300 });
  got.forEach((id, i) => { ing(x, id, 470 + i * 70, 205, 20); text(x, ING[id][2], 470 + i * 70, 245, { font: UI(14), color: MUTED }); });
  ok(x, 440, 300); text(x, "через клетку с синей фишкой — можно, и ингредиент за неё тоже", 600, 296, { font: UI(15), color: INK, maxW: 280, lh: 19 });
  no(x, 440, 380); text(x, "закончить ход на занятой клетке — нельзя", 600, 376, { font: UI(15), color: INK, maxW: 280, lh: 19 });
  text(x, "Ходят по горизонтали и вертикали; клетки можно проходить повторно.", W / 2, 490, { font: UI(15), color: MUTED });
}));

// a hurry token: one more step
save("hurry", sheet(W, H, BG, x => {
  title(x, "Жетон спешки");
  hurry(x, 170, 220, 46);
  arrow(x, 240, 220, 330, 220, ACCENT);
  for (let i = 0; i < 4; i++) cell(x, BOARD[0][i], 350 + i * 92, 175, 86, { hi: i === 3 ? "#FFF3C9" : null });
  text(x, "3 шага", 350 + (3 * 92 - 6) / 2, 290, { font: UIB(17), color: INK });
  text(x, "+1", 350 + 3 * 92 + 43, 290, { font: UIB(19), color: ACCENT });
  text(x, "Сбросьте жетон в запас — фишка шагнёт ещё на 1 клетку, и вы возьмёте её ингредиент.", W / 2, 370, { font: UI(18), color: INK, maxW: 640, lh: 24 });
  text(x, "За ход можно сбросить сколько угодно жетонов.", W / 2, 440, { font: UI(16), color: MUTED });
}));

// the cups
const GOT = ["bean", "milk", "ice", "tea"], CUPS = [["bean", "milk"], ["ice"], []];
save("cups", sheet(W, H, BG, x => {
  title(x, "Ингредиенты по чашкам");
  text(x, "получено за ход", 160, 110, { font: UI(16), color: MUTED });
  GOT.forEach((id, i) => ing(x, id, 85 + i * 50, 150, 18));
  arrow(x, 290, 160, 360, 200, ACCENT);
  CUPS.forEach((items, i) => cup(x, 430 + i * 120, 230, 44, items));
  const used = CUPS.flat(), left = GOT.filter(id => { const k = used.indexOf(id); if (k >= 0) { used.splice(k, 1); return false; } return true; });
  text(x, `лишнее (${left.map(id => ING[id][2]).join(", ")}) — в запас`, 160, 250, { font: UI(16), color: INK, maxW: 240 });
  left.forEach((id, i) => ing(x, id, 160 + i * 40, 290, 16));
  no(x, 560, 340); text(x, "из чашки в чашку перекладывать нельзя", 560, 385, { font: UI(16), color: INK });
  text(x, "Любую чашку в свой ход можно опустошить — всё в запас.", W / 2, 470, { font: UI(16), color: MUTED });
}));

// an order: match and mismatch
const RECIPE = ["bean", "milk", "steam"];
save("order", sheet(W, H, BG, x => {
  title(x, "Обработка заказа");
  order(x, 50, 100, 130, 190, RECIPE);
  cup(x, 250, 200, 46, RECIPE); ok(x, 250, 270);
  text(x, "совпало", 250, 305, { font: UIB(16), color: GOOD });
  cup(x, 400, 200, 46, [...RECIPE, "ice"]); no(x, 400, 270);
  text(x, "лишний лёд", 400, 305, { font: UIB(16), color: BAD });
  const p = pboard(x, 560, 110, 180, 200);
  order(x, p.done[0] + 4, p.done[1] + 30, 30, 40, [], { back: true });
  arrow(x, 270, 140, 548, 140, GOOD);
  text(x, "Ингредиенты — в запас, карточка лицом вниз — в левый верхний угол планшета.", W / 2, 400, { font: UI(17), color: INK, maxW: 660, lh: 22 });
  text(x, "Не совпало: карточка остаётся на своём столе, чашка — на прежнем месте.", W / 2, 460, { font: UI(16), color: MUTED, maxW: 660 });
}));

// a seasonal order
save("seasonal", sheet(W, H, BG, x => {
  title(x, "Сезонное меню");
  order(x, 150, 110, 140, 200, ["tea", "ice", "water"], { seasonal: true, name: "зелёный чай\nсо льдом" });
  arrow(x, 320, 210, 450, 210, ACCENT);
  hurry(x, 520, 210, 40);
  text(x, "+1 жетон спешки", 520, 290, { font: UIB(20), color: INK });
  text(x, "Выполнив такой заказ, возьмите жетон из запаса и положите вверху планшета.", W / 2, 400, { font: UI(18), color: INK, maxW: 640, lh: 24 });
}));

// new orders: completed 2 — the two players to the left take 2 each
const DONE_NOW = 2;
save("neworders", sheet(W, H, BG, x => {
  title(x, "Новые заказы");
  const seat = [[384, 400, "blue", "вы"], [140, 250, "red", "сосед слева"], [384, 130, "green", "следующий"], [628, 250, "yellow", "сосед справа"]];
  seat.forEach(([X, Y, c, s]) => { pawn(x, c, X, Y - 10, 1.4); text(x, s, X, Y + 40, { font: UIB(16), color: INK }); });
  text(x, `выполнено ${DONE_NOW}`, 384, 470, { font: UIB(18), color: GOOD });
  badge2(x, 140 + 70, 230, DONE_NOW, 1); badge2(x, 384 + 70, 110, DONE_NOW, 2);
  text(x, "не берёт", 628, 310, { font: UI(15), color: MUTED });
  arrow(x, 320, 380, 190, 300, ACCENT); arrow(x, 180, 200, 320, 140, ACCENT);
  text(x, "каждый — на свой стол 1", 420, 300, { font: UI(15), color: MUTED });
}));
function badge2(x, X, Y, n, k) { tag(x, `${k}) +${n} заказа`, X + 40, Y, { size: 16, bg: ACCENT }); }

// the end of a turn: slide down, table 4 to the penalties
save("shift", sheet(W, H, BG, x => {
  title(x, "Конец хода: смена");
  const p = pboard(x, 220, 80, 300, 360);
  const cards = [["bean"], ["milk", "bean"], null, ["tea", "water"]];
  cards.forEach((it, i) => { if (!it) return; const [X, Y, w, h] = p.table(i); order(x, X + 4, Y + 2, w - 8, h - 4, it); });
  for (let i = 0; i < 3; i++) { const [X, Y, w, h] = p.table(i); arrow(x, X + w + 18, Y + h * .5, X + w + 18, Y + h * 1.3, ACCENT); }
  const [tx, ty, , th] = p.table(3);
  arrow(x, tx - 2, ty + th / 2, p.pen[0] + p.pen[2] - 10, p.pen[1] + p.pen[3] / 2, BAD);
  order(x, p.pen[0] + 16, p.pen[1] + 40, 50, 60, [], { back: true });
  hurry(x, 130, 380, 22); text(x, "+1 жетон спешки", 130, 425, { font: UI(15), color: INK }); text(x, "за каждый штраф", 130, 445, { font: UI(15), color: INK });
  text(x, "все заказы — на стол ниже", 640, 200, { font: UI(15), color: INK, maxW: 200 });
  text(x, "со стола 4 — в штрафы", 640, 360, { font: UIB(15), color: BAD, maxW: 200 });
  text(x, "5 штрафов и больше — кофейня закрывается", W / 2, 485, { font: UI(16), color: MUTED });
}));

// the café token
save("cafe", sheet(W, H, BG, x => {
  title(x, "Жетон кофейни");
  cafe(x, 230, 200, 80, true); arrow(x, 330, 200, 440, 200, ACCENT); cafe(x, 540, 200, 80, false);
  text(x, "стопка заказов кончилась или у кого-то 5 штрафов и больше", 384, 330, { font: UI(17), color: INK, maxW: 600 });
  text(x, "Закрыто — доигрывают до конца хода игрока справа от первого, затем подсчёт.", 384, 400, { font: UIB(17), color: INK, maxW: 620, lh: 22 });
}));

// the upgrades
const UPG = [["Двойные фишки", "2 ингредиента, проходя клетку с другой фишкой"], ["По диагонали", "фишка ходит и по диагоналям"], ["Двойные углы", "по 2 ингредиента на угловых клетках"], ["Двойные добавки", "по 2 с карамели, шоколада, воды и чая"]];
save("upgrades", sheet(W, H, BG, x => {
  title(x, "Улучшения");
  UPG.forEach(([n, d], i) => {
    const X = 40 + i * 176;
    x.fillStyle = "#2F7FD1"; roundRect(x, X, 100, 160, 120, 12); x.fill();
    text(x, n, X + 80, 150, { font: UIB(17), color: "#fff", maxW: 150, lh: 20 });
    text(x, d, X + 80, 260, { font: UI(14), color: INK, maxW: 160, lh: 18 });
  });
  order(x, 210, 360, 40, 55, [], { back: true }); order(x, 230, 365, 40, 55, [], { back: true }); order(x, 250, 370, 40, 55, [], { back: true });
  arrow(x, 310, 400, 400, 400, ACCENT);
  x.fillStyle = "#2F7FD1"; roundRect(x, 420, 370, 60, 60, 8); x.fill();
  text(x, "3 выполненных заказа в начале хода — 1 улучшение", W / 2, 470, { font: UI(16), color: MUTED });
}));

// the score
const SC = { orders: 7, upgrades: 2, penalties: 3 };
const TOTAL = SC.orders + 2 * SC.upgrades - SC.penalties;
save("score", sheet(W, H, BG, x => {
  title(x, "Подсчёт рейтинга");
  const lines = [["выполненные заказы", `${SC.orders} × 1`, SC.orders], ["открытые улучшения", `${SC.upgrades} × 2`, 2 * SC.upgrades], ["штрафные карточки", `${SC.penalties} × −1`, -SC.penalties]];
  let y = 140;
  for (const [a, b, v] of lines) {
    text(x, a, 150, y, { font: UI(22), color: INK, align: "left" });
    text(x, b, 480, y, { font: UI(22), color: MUTED });
    text(x, (v > 0 ? "+" : "−") + Math.abs(v), 620, y, { font: UIB(24), color: v < 0 ? BAD : INK });
    y += 70;
  }
  tag(x, `Итого ${TOTAL}`, 600, y + 10, { size: 26, bg: ACCENT });
  text(x, "Ничья: больше заказов, потом больше жетонов спешки.", W / 2, 470, { font: UI(16), color: MUTED });
}));

// two players
save("duo", sheet(W, H, BG, x => {
  title(x, "Вдвоём");
  const at = board(x, 60, 100, 70);
  pawn(x, "red", ...at(0, 1)); pawn(x, "red", ...at(2, 3)); pawn(x, "blue", ...at(1, 0)); pawn(x, "blue", ...at(3, 2));
  text(x, "у каждого 2 фишки", 560, 140, { font: UIB(18), color: INK });
  text(x, "за ход двигается одна", 560, 175, { font: UI(16), color: INK });
  order(x, 500, 230, 60, 80, [], { back: true }); arrow(x, 575, 270, 640, 270, ACCENT);
  text(x, "1", 670, 278, { font: UIB(22), color: INK });
  text(x, "в конце хода — 1 заказ из стопки на свой стол 1", 580, 350, { font: UI(16), color: INK, maxW: 280, lh: 20 });
  text(x, "«Двойные фишки» действуют и со своей фишкой.", W / 2, 480, { font: UI(16), color: MUTED });
}));
console.log("score total", TOTAL);
