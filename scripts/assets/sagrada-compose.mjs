// Our own diagrams for «Саграда» (scripts/assets/compose-kit.mjs): node scripts/assets/sagrada-compose.mjs
// Every number drawn is computed from the data here, so a picture and its caption in app/games/sagrada.js agree.
import path from "node:path";
import { root, sheet, text, tag, roundRect, arrow, saver, UI, UIB, DISP, INK, MUTED, ACCENT } from "./compose-kit.mjs";

const save = saver(path.join(root, "app", "games", "sagrada-art"));
const W = 768, H = 512, BG = "#FBF7EF", GOOD = "#2E9E5B", BAD = "#D2453B", FRAME = "#7B8794";
const COL = { r: "#D93A3A", y: "#F2C230", g: "#3FA34D", b: "#2F7FD1", p: "#8B4FC1" };
const TINT = { r: "#F6C9C4", y: "#FBE7A6", g: "#C9E8C9", b: "#C4DCF5", p: "#DFCBF0" };
const PIPS = { 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, -1], [-1, 1], [1, 1]],
  5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], 6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]] };

function pips(x, cx, cy, s, v, color) {
  x.fillStyle = color; const d = s * 0.25, r = s * 0.085;
  for (const [i, j] of PIPS[v]) { x.beginPath(); x.arc(cx + i * d, cy + j * d, r, 0, Math.PI * 2); x.fill(); }
}
// a die: colour and value
function die(x, X, Y, s, c, v) {
  x.fillStyle = COL[c]; roundRect(x, X, Y, s, s, s * 0.18); x.fill();
  x.strokeStyle = "rgba(0,0,0,.25)"; x.lineWidth = 2; x.stroke();
  pips(x, X + s / 2, Y + s / 2, s, v, c === "y" ? "#5A4300" : "#fff");
}
// a cell of a window: null — white, { c } — a colour, { v } — a value
function cell(x, X, Y, s, req) {
  x.fillStyle = !req ? "#FFFFFF" : req.c ? TINT[req.c] : "#E4E2DE"; roundRect(x, X, Y, s, s, 6); x.fill();
  x.strokeStyle = "#C9C3B8"; x.lineWidth = 2; x.stroke();
  if (req && req.v) pips(x, X + s / 2, Y + s / 2, s * 0.9, req.v, "#6B6660");
}
// a window of 4 rows × 5 columns: reqs[r][c], dice[r][c] = "r3"
function windowGrid(x, X, Y, s, reqs, dice, gap = 4) {
  for (let r = 0; r < 4; r++) for (let c = 0; c < 5; c++) {
    const cx = X + c * (s + gap), cy = Y + r * (s + gap);
    cell(x, cx, cy, s, reqs ? reqs[r][c] : null);
    const d = dice && dice[r] && dice[r][c];
    if (d) die(x, cx + 3, cy + 3, s - 6, d[0], Number(d[1]));
  }
  return { w: 5 * s + 4 * gap, h: 4 * s + 3 * gap };
}
const ok = (x, X, Y, r = 16) => { x.fillStyle = GOOD; x.beginPath(); x.arc(X, Y, r, 0, Math.PI * 2); x.fill(); x.strokeStyle = "#fff"; x.lineWidth = 4; x.lineCap = "round"; x.beginPath(); x.moveTo(X - r * .45, Y); x.lineTo(X - r * .1, Y + r * .4); x.lineTo(X + r * .5, Y - r * .4); x.stroke(); };
const no = (x, X, Y, r = 16) => { x.fillStyle = BAD; x.beginPath(); x.arc(X, Y, r, 0, Math.PI * 2); x.fill(); x.strokeStyle = "#fff"; x.lineWidth = 4; x.lineCap = "round"; const k = r * .4; x.beginPath(); x.moveTo(X - k, Y - k); x.lineTo(X + k, Y + k); x.moveTo(X + k, Y - k); x.lineTo(X - k, Y + k); x.stroke(); };
const title = (x, s) => text(x, s, W / 2, 46, { font: DISP(26), color: INK });
const favor = (x, X, Y, r = 15) => { x.fillStyle = "#EEF2F8"; x.beginPath(); x.arc(X, Y, r, 0, Math.PI * 2); x.fill(); x.strokeStyle = "#9AA7BD"; x.lineWidth = 3; x.stroke(); x.fillStyle = "#C7D2E4"; x.beginPath(); x.arc(X, Y, r * 0.5, 0, Math.PI * 2); x.fill(); };
// a card: a frame, a title band, lines of text
function card(x, X, Y, w, h, o = {}) {
  x.fillStyle = o.bg || "#FFFDF8"; roundRect(x, X, Y, w, h, 12); x.fill(); x.strokeStyle = o.edge || "#B9AE9C"; x.lineWidth = 3; x.stroke();
  if (o.head) { x.fillStyle = o.headBg || "#EFE6D6"; roundRect(x, X + 6, Y + 6, w - 12, 30, 8); x.fill(); text(x, o.head, X + w / 2, Y + 27, { font: UIB(o.headSize || 15), color: INK, maxW: w - 20 }); }
  if (o.body) text(x, o.body, X + w / 2, Y + (o.bodyY || h - 44), { font: UI(o.size || 14), color: INK, maxW: w - 18, lh: (o.size || 14) * 1.25 });
}
// the round track: numbers 1–10 in a strip, dice per round [[die, …], …]
function track(x, X, Y, w, dice = [], marker = []) {
  const s = w / 10;
  x.fillStyle = "#E7EFD9"; roundRect(x, X - 10, Y - 10, w + 20, s + 20, 14); x.fill(); x.strokeStyle = "#9DB07A"; x.lineWidth = 3; x.stroke();
  for (let i = 0; i < 10; i++) {
    const cx = X + i * s + s / 2, cy = Y + s / 2;
    x.fillStyle = "#FFFFFF"; x.beginPath(); x.arc(cx, cy, s * 0.4, 0, Math.PI * 2); x.fill(); x.strokeStyle = "#B6A2D8"; x.lineWidth = 2.5; x.stroke();
    x.fillStyle = INK; x.font = UIB(s * 0.36); x.textAlign = "center"; x.fillText(String(i + 1), cx, cy + s * 0.13);
    const ds = dice[i] || [];
    ds.forEach((d, k) => die(x, X + i * s + s * 0.12, Y + s * 0.12 - k * (s * 0.8 + 4) + (k ? -6 : 0), s * 0.76, d[0], Number(d[1])));
    if (marker.includes(i + 1)) { x.fillStyle = "#5B6B8C"; roundRect(x, X + i * s + s * 0.15, Y + s * 0.15, s * 0.7, s * 0.7, 8); x.fill(); }
  }
  return s;
}
// a pattern for the frame (our own, like those of the book: colours, values, white cells)
const PAT = [
  [{ c: "r" }, null, { v: 5 }, null, { c: "b" }],
  [null, { v: 3 }, { c: "y" }, { v: 1 }, null],
  [{ v: 6 }, { c: "g" }, null, { c: "p" }, { v: 2 }],
  [null, { v: 4 }, { c: "b" }, null, { c: "r" }],
];

save("frame", sheet(W, H, BG, x => {
  title(x, "Планшет оконной рамы");
  // the frame with an arch
  const X = 214, Y = 62, w = 340, h = 396;
  x.fillStyle = "#DDE3EA"; x.beginPath(); x.moveTo(X, Y + 120); x.quadraticCurveTo(X, Y, X + w / 2, Y); x.quadraticCurveTo(X + w, Y, X + w, Y + 120); x.lineTo(X + w, Y + h); x.lineTo(X, Y + h); x.closePath(); x.fill();
  x.strokeStyle = FRAME; x.lineWidth = 4; x.stroke();
  x.fillStyle = "#C6D3E8"; x.beginPath(); x.arc(X + w / 2, Y + 62, 36, 0, Math.PI * 2); x.fill(); x.strokeStyle = FRAME; x.lineWidth = 3; x.stroke();
  windowGrid(x, X + 32, Y + 116, 52, PAT, null, 4);
  // the card in the slot: its name and the difficulty
  x.fillStyle = "#2B2F3A"; roundRect(x, X + 14, Y + h - 46, w - 28, 36, 8); x.fill();
  text(x, "ЦВЕТОВАЯ КАПЕЛЬ", X + 120, Y + h - 22, { font: UIB(16), color: "#fff" });
  for (let i = 0; i < 4; i++) { x.fillStyle = "#fff"; x.beginPath(); x.arc(X + 250 + i * 18, Y + h - 28, 6, 0, Math.PI * 2); x.fill(); }
  tag(x, "4 ряда по 5 ячеек", 108, 270, { size: 18, bg: INK });
  arrow(x, 108, 292, 236, 300, MUTED);
  tag(x, "сложность 4", 660, 480, { size: 18, bg: ACCENT });
  arrow(x, 600, 470, 530, 440, ACCENT);
  // the score marker of the same colour
  x.fillStyle = "#9FC3F0"; roundRect(x, 620, 210, 44, 44, 10); x.fill(); x.strokeStyle = "#5B88C9"; x.lineWidth = 3; x.stroke();
  text(x, "маркер очков", 642, 284, { font: UI(17), color: MUTED });
}));

save("window", sheet(W, H, BG, x => {
  title(x, "Две карты — четыре витража");
  const mini = (X, Y, n, on, pat) => {
    x.fillStyle = on ? "#FFF3E0" : "#FFFFFF"; roundRect(x, X - 10, Y - 10, 160, 158, 12); x.fill();
    x.strokeStyle = on ? ACCENT : "#C9C3B8"; x.lineWidth = on ? 5 : 2; x.stroke();
    windowGrid(x, X, Y, 26, pat, null, 2);
    x.fillStyle = "#2B2F3A"; roundRect(x, X, Y + 114, 140, 26, 6); x.fill();
    for (let i = 0; i < n; i++) { x.fillStyle = "#fff"; x.beginPath(); x.arc(X + 128 - i * 12, Y + 127, 4, 0, Math.PI * 2); x.fill(); }
    text(x, String(n), X + 14, Y + 133, { font: UIB(16), color: "#fff" });
  };
  const flip = p => p.map(r => r.slice().reverse());
  const pats = [PAT, flip(PAT), PAT.slice().reverse(), flip(PAT.slice().reverse())];
  const lv = [3, 4, 5, 6];
  // card 1 — its two sides, card 2 — its two sides
  x.strokeStyle = "#C9C3B8"; x.lineWidth = 2; x.setLineDash([6, 6]); roundRect(x, 18, 80, 356, 202, 16); x.stroke(); roundRect(x, 394, 80, 356, 202, 16); x.stroke(); x.setLineDash([]);
  text(x, "карта 1: две стороны", 196, 106, { font: UIB(17), color: MUTED }); text(x, "карта 2: две стороны", 572, 106, { font: UIB(17), color: MUTED });
  [[36, 128], [206, 128], [412, 128], [582, 128]].forEach(([X, Y], i) => mini(X, Y, lv[i], i === 1, pats[i]));
  ok(x, 352, 122, 18);
  // the favor tokens by the difficulty
  arrow(x, 276, 300, 340, 372, ACCENT);
  for (let i = 0; i < 4; i++) favor(x, 380 + i * 42, 404, 17);
  text(x, "уровень 4 — 4 фишки привилегий", 450, 460, { font: UIB(20), color: INK });
}));

save("private", sheet(W, H, BG, x => {
  title(x, "Личная цель — тайная");
  // face down: an envelope with a seal
  x.fillStyle = "#F1E4C8"; roundRect(x, 120, 110, 200, 280, 14); x.fill(); x.strokeStyle = "#B9A27A"; x.lineWidth = 3; x.stroke();
  x.strokeStyle = "#C9B489"; x.lineWidth = 3; x.beginPath(); x.moveTo(120, 160); x.lineTo(220, 250); x.lineTo(320, 160); x.stroke();
  x.fillStyle = "#B8322F"; x.beginPath(); x.arc(220, 250, 30, 0, Math.PI * 2); x.fill();
  text(x, "лицом вниз", 220, 430, { font: UIB(20), color: MUTED });
  arrow(x, 345, 250, 420, 250, MUTED);
  card(x, 445, 110, 200, 280, { head: "ОТТЕНКИ СИНЕГО", headBg: "#C4DCF5", body: "По 3 ПО за каждый синий кубик", size: 18, bodyY: 210 });
  die(x, 513, 170, 74, "b", 4);
  text(x, "видит только владелец", 545, 434, { font: UIB(20), color: MUTED });
}));

const tools = [["КУСАЧКИ", "±1 к значению"], ["КИСТЬ", "двигать кубик"], ["ПРИЖИМ", "двигать 2 кубика"]];
const goals = [["5", "Колонки без повторяющихся цветов"], ["2", "Наборы из «1» и «2»"], ["4", "Наборы из 1 кубика каждого цвета"]];
const goalCard = (x, X, Y, vp, t) => {
  card(x, X, Y, 108, 150, { body: t, size: 13, bodyY: 92 });
  x.fillStyle = "#EDE3FA"; x.beginPath(); x.arc(X + 54, Y + 34, 22, 0, Math.PI * 2); x.fill(); x.strokeStyle = "#8B4FC1"; x.lineWidth = 3; x.stroke();
  text(x, vp, X + 54, Y + 43, { font: DISP(22), color: INK });
};
save("table", sheet(W, H, BG, x => {
  title(x, "Центр стола");
  track(x, 134, 90, 500);
  text(x, "счётчик раундов", 384, 182, { font: UIB(18), color: MUTED });
  text(x, "3 карты инструментов", 196, 222, { font: UIB(18), color: INK });
  tools.forEach(([t, b], i) => card(x, 30 + i * 112, 240, 104, 150, { head: t, headSize: 13, body: b, size: 13, bodyY: 110, headBg: "#FCE9B8" }));
  text(x, "3 карты общих целей", 572, 222, { font: UIB(18), color: INK });
  goals.forEach(([vp, t], i) => goalCard(x, 404 + i * 118, 240, vp, t));
  text(x, "лицом вверх", 384, 440, { font: UI(18), color: MUTED });
}));

const bagShape = (x, X, Y, w, h, label) => {
  x.fillStyle = "#D7CDEB"; x.beginPath(); x.moveTo(X + w * .25, Y); x.lineTo(X + w * .75, Y); x.quadraticCurveTo(X + w, Y + h * .35, X + w * .95, Y + h); x.lineTo(X + w * .05, Y + h); x.quadraticCurveTo(X, Y + h * .35, X + w * .25, Y); x.closePath(); x.fill();
  x.strokeStyle = "#8D7BB5"; x.lineWidth = 3; x.stroke();
  x.strokeStyle = "#8D7BB5"; x.beginPath(); x.moveTo(X + w * .2, Y + 14); x.lineTo(X + w * .8, Y + 14); x.stroke();
  if (label) text(x, label, X + w / 2, Y + h * .62, { font: DISP(30), color: INK });
};
save("bag", sheet(W, H, BG, x => {
  title(x, "Сколько кубиков в мешочке");
  [["2 игрока", 50, 10], ["3 игрока", 70, 14], ["4 игрока", 90, 18]].forEach(([who, n, each], i) => {
    const X = 50 + i * 240;
    bagShape(x, X + 30, 110, 160, 170, String(n));
    text(x, who, X + 110, 320, { font: UIB(22), color: INK });
    Object.keys(COL).forEach((c, k) => die(x, X + 14 + k * 40, 346, 32, c, 1 + ((k + i) % 6)));
    text(x, n === 90 ? "все кубики" : `по ${each} каждого цвета`, X + 110, 412, { font: UI(18), color: MUTED });
  });
  text(x, "Одиночная игра — как вдвоём: 50 кубиков.", W / 2, 470, { font: UI(19), color: INK });
}));

const RES = [["r", 5], ["b", 2], ["g", 6], ["y", 3], ["p", 1], ["b", 4], ["r", 3]];
save("reserve", sheet(W, H, BG, x => {
  title(x, "Резерв раунда");
  bagShape(x, 60, 150, 170, 180, "");
  arrow(x, 250, 240, 340, 240, ACCENT);
  RES.forEach(([c, v], i) => die(x, 370 + (i % 4) * 92, 150 + Math.floor(i / 4) * 92, 70, c, v));
  text(x, "По 2 кубика на игрока и ещё 1", W / 2, 400, { font: UIB(24), color: INK });
  text(x, "Вдвоём 5, втроём 7, вчетвером 9, в одиночной игре 4.", W / 2, 444, { font: UI(19), color: MUTED });
}));

save("draft", sheet(W, H, BG, x => {
  title(x, "Порядок ходов: туда и обратно");
  const P = [["Аня", "первый игрок"], ["Боря", ""], ["Вика", ""], ["Гоша", ""]];
  const n = P.length, cx = 384, cy = 280, R = 150;
  x.fillStyle = "#EFE6D6"; x.beginPath(); x.arc(cx, cy, 100, 0, Math.PI * 2); x.fill();
  P.forEach(([nm, sub], i) => {
    const a = -Math.PI / 2 + i * 2 * Math.PI / n, px = cx + R * Math.cos(a) * 1.55, py = cy + R * Math.sin(a) * 0.95;
    x.fillStyle = i === 0 ? "#FFE3D6" : "#FFFFFF"; roundRect(x, px - 70, py - 32, 140, 64, 14); x.fill(); x.strokeStyle = i === 0 ? ACCENT : "#C9C3B8"; x.lineWidth = 3; x.stroke();
    text(x, nm, px, py + (sub ? -2 : 7), { font: UIB(20), color: INK });
    if (sub) text(x, sub, px, py + 20, { font: UI(13), color: MUTED });
    // first turn i + 1, second turn 2n − i
    const bx = px + (i === 1 ? -100 : i === 3 ? 100 : 0), by = py + (i === 0 ? 58 : i === 2 ? -58 : 0);
    tag(x, `${i + 1} и ${2 * n - i}`, bx, by, { size: 18, bg: i === 0 ? ACCENT : INK });
  });
  text(x, "1–4 по часовой,", cx, cy - 4, { font: UIB(17), color: INK });
  text(x, "5–8 обратно", cx, cy + 20, { font: UIB(17), color: INK });
}));

save("place", sheet(W, H, BG, x => {
  title(x, "Первый кубик и следующие");
  const X = 70, Y = 90, s = 70, g = 6;
  windowGrid(x, X, Y, s, null, null, g);
  // the first die on the edge (row 2, column 1), where the second may go: its neighbours, the diagonals too
  const at = (r, c) => [X + c * (s + g), Y + r * (s + g)];
  for (const [r, c] of [[0, 0], [0, 1], [1, 1], [2, 0], [2, 1]]) { const [cx, cy] = at(r, c); x.fillStyle = "rgba(46,158,91,.25)"; roundRect(x, cx, cy, s, s, 6); x.fill(); x.strokeStyle = GOOD; x.lineWidth = 3; x.stroke(); }
  const [fx, fy] = at(1, 0); die(x, fx + 4, fy + 4, s - 8, "g", 3);
  tag(x, "1", fx - 18, fy + s / 2, { size: 18, bg: ACCENT });
  text(x, "Первый — в любую", 600, 200, { font: UIB(20), color: INK }); text(x, "крайнюю ячейку", 600, 226, { font: UIB(20), color: INK });
  text(x, "Второй — рядом:", 600, 290, { font: UIB(20), color: GOOD }); text(x, "по стороне или", 600, 316, { font: UI(19), color: INK }); text(x, "по диагонали", 600, 342, { font: UI(19), color: INK });
}));

save("cells", sheet(W, H, BG, x => {
  title(x, "Что требует ячейка");
  const cols = [["белая", null, [["r", 2, 1], ["b", 5, 1]]], ["красная", { c: "r" }, [["r", 4, 1], ["b", 4, 0]]], ["с числом 3", { v: 3 }, [["g", 3, 1], ["g", 5, 0]]]];
  cols.forEach(([nm, req, ex], i) => {
    const X = 70 + i * 230;
    cell(x, X + 40, 90, 110, req);
    text(x, nm, X + 95, 236, { font: UIB(20), color: INK });
    ex.forEach(([c, v, good], k) => { die(x, X + 20 + k * 90, 270, 70, c, v); (good ? ok : no)(x, X + 55 + k * 90, 372, 15); });
    text(x, i === 0 ? "любой кубик" : i === 1 ? "только красный" : "только значение 3", X + 95, 420, { font: UI(18), color: MUTED });
  });
}));

save("golden", sheet(W, H, BG, x => {
  title(x, "Золотое правило");
  const pair = (X, Y, a, b, diag, good, label) => {
    cell(x, X, Y, 80, null); cell(x, X + 84, Y + (diag ? 84 : 0), 80, null);
    if (diag) { cell(x, X + 84, Y, 80, null); cell(x, X, Y + 84, 80, null); }
    die(x, X + 5, Y + 5, 70, a[0], a[1]); die(x, X + 89, Y + (diag ? 89 : 5), 70, b[0], b[1]);
    (good ? ok : no)(x, X + 84, Y - 22, 18);
    text(x, label, X + 84, Y + (diag ? 210 : 126), { font: UI(18), color: INK, maxW: 210 });
  };
  pair(40, 110, ["r", 2], ["r", 5], false, false, "одинаковый цвет рядом по стороне");
  pair(300, 110, ["b", 3], ["y", 3], false, false, "одинаковое значение рядом по стороне");
  pair(560, 110, ["r", 2], ["r", 5], true, true, "по диагонали — можно");
  text(x, "Нарушить его не позволяет ни один инструмент.", W / 2, 440, { font: UIB(19), color: INK });
}));

save("tools", sheet(W, H, BG, x => {
  title(x, "Цена инструмента");
  const tool = (X, tokens, price) => {
    card(x, X, 90, 240, 270, { head: "КУСАЧКИ ДЛЯ ОБРЕЗКИ КРОМОК", headSize: 12, headBg: "#FCE9B8", body: "Взяв кубик из резерва, уменьшите или увеличьте его значение на 1", size: 14, bodyY: 196 });
    die(x, X + 50, 132, 56, "r", 3); arrow(x, X + 116, 160, X + 140, 160, MUTED); die(x, X + 146, 132, 56, "r", 4);
    for (let i = 0; i < tokens; i++) favor(x, X + 120, 232, 16);
    text(x, price, X + 120, 410, { font: UIB(22), color: INK });
  };
  tool(90, 0, "фишек нет — 1 фишка");
  tool(438, 1, "фишка есть — 2 фишки");
  text(x, "Больше 2 фишек инструмент не стоит.", W / 2, 466, { font: UI(19), color: MUTED });
}));

save("roundend", sheet(W, H, BG, x => {
  title(x, "Конец раунда 3");
  track(x, 134, 210, 500, [[["b", 4]], [["g", 2]], [["r", 6], ["y", 1]]]);
  text(x, "остаток раунда 3 — на номер 3", 384, 320, { font: UIB(20), color: INK });
  bagShape(x, 540, 360, 90, 100, "");
  arrow(x, 520, 410, 420, 410, ACCENT);
  text(x, "мешочек — игроку слева", 250, 418, { font: UIB(20), color: ACCENT });
}));

// the book's example of p. 6, counted: 2 columns × 5, 2 sets × 2, 3 sets × 4, 3 purple × 3, 0 tokens, 3 empty cells
const SC = [["Колонки без повторяющихся цветов", 2, 5], ["Наборы из «1» и «2»", 2, 2], ["Наборы из 1 кубика каждого цвета", 3, 4]];
save("score", sheet(W, H, BG, x => {
  title(x, "Пример подсчёта");
  const lines = [...SC.map(([t, n, vp]) => [t, `${n} × ${vp}`, n * vp]), ["Личная цель: фиолетовые кубики", "3 × 3", 9], ["Фишки привилегий", "0", 0], ["Пустые ячейки", "3 × −1", -3]];
  let y = 92;
  for (const [t, how, v] of lines) {
    x.fillStyle = "#FFFFFF"; roundRect(x, 60, y - 26, 648, 44, 10); x.fill();
    text(x, t, 80, y + 4, { font: UI(19), color: INK, align: "left" });
    text(x, how, 560, y + 4, { font: UI(19), color: MUTED });
    text(x, (v > 0 ? "+" : v < 0 ? "−" : "") + Math.abs(v), 676, y + 4, { font: UIB(22), color: v < 0 ? BAD : INK });
    y += 52;
  }
  const total = lines.reduce((a, l) => a + l[2], 0);
  tag(x, `Итого ${total} ПО`, 600, y + 10, { size: 24, bg: ACCENT });
}));

// alone: 2 dice left a round (4 rolled, 2 taken) — the Old Master's points are their values
const SOLO = [[["b", 2], ["y", 5]], [["r", 3], ["g", 4]], [["p", 6], ["b", 1]], [["g", 2], ["y", 3]], [["r", 4], ["p", 2]],
  [["y", 6], ["g", 3]], [["b", 5], ["r", 1]], [["p", 4], ["y", 2]], [["g", 6], ["b", 3]], [["r", 2], ["p", 5]]];
const MASTER = SOLO.flat().reduce((a, d) => a + d[1], 0), ME = MASTER + 3;
save("solo", sheet(W, H, BG, x => {
  title(x, "Одиночная игра: Старый мастер");
  track(x, 134, 210, 500, SOLO);
  text(x, "сумма значений кубиков на счётчике", 384, 324, { font: UI(19), color: MUTED });
  tag(x, `Старый мастер: ${MASTER}`, 230, 390, { size: 24, bg: INK });
  tag(x, `Вы: ${ME} — победа`, 540, 390, { size: 24, bg: GOOD });
  text(x, "Пустая ячейка у вас — −3 ПО.", W / 2, 460, { font: UI(19), color: INK });
}));
console.log("Old Master", MASTER, "player", ME);
