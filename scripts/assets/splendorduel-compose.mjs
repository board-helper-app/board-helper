// Our own schematic pictures for «Роскошь: Дуэль», in the colours of the box: night blue, gold, the five gem colours.
// node scripts/assets/splendorduel-compose.mjs  →  app/games/splendorduel-art/*.webp
import path from "node:path";
import { createCanvas, root, UI, UIB, roundRect, saver } from "./compose-kit.mjs";

const C = { paper: "#F3ECDF", line: "#E3D7C2", ink: "#1E2A55", muted: "#6A6372", gold: "#D8A93B", goldD: "#A87E1F", purple: "#5A3E8E",
  red: "#C8372F", green: "#2E8E50", white: "#FFFFFF", board: "#7A4E2D", cell: "#E9D6B4", navy: "#22305F" };
const GEM = { blue: "#2F6FC8", white: "#F4F4F8", green: "#2E9E57", black: "#2B2B33", red: "#D2393A", pearl: "#E6A6D6", gold: "#E8B634" };
const save = saver(path.join(root, "app", "games", "splendorduel-art"));

function plate(W, H, draw) {
  const c = createCanvas(W, H), x = c.getContext("2d");
  x.fillStyle = C.paper; x.fillRect(0, 0, W, H);
  // a soft lattice in the background, like the jewellery box
  x.strokeStyle = C.line; x.lineWidth = 1.5;
  for (let i = -H; i < W; i += 36) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i + H, H); x.stroke(); x.beginPath(); x.moveTo(i + H, 0); x.lineTo(i, H); x.stroke(); }
  x.textBaseline = "alphabetic";
  draw(x, W, H);
  return c;
}
function label(x, s, X, Y, o = {}) {
  x.font = (o.bold === false ? UI : UIB)(o.size || 22); x.fillStyle = o.color || C.ink; x.textAlign = o.align || "center";
  String(s).split("\n").forEach((l, i) => x.fillText(l, X, Y + i * (o.size || 22) * 1.22));
}
function box(x, X, Y, w, h, fill, stroke, r = 10, lw = 3) { roundRect(x, X, Y, w, h, r); x.fillStyle = fill; x.fill(); if (stroke) { x.strokeStyle = stroke; x.lineWidth = lw; x.stroke(); } }
function arrow(x, x1, y1, x2, y2, color = C.red, w = 5) {
  x.strokeStyle = color; x.fillStyle = color; x.lineWidth = w; x.lineCap = "round";
  x.beginPath(); x.moveTo(x1, y1); x.lineTo(x2, y2); x.stroke();
  const a = Math.atan2(y2 - y1, x2 - x1), s = 15;
  x.beginPath(); x.moveTo(x2, y2); x.lineTo(x2 - s * Math.cos(a - .45), y2 - s * Math.sin(a - .45)); x.lineTo(x2 - s * Math.cos(a + .45), y2 - s * Math.sin(a + .45)); x.closePath(); x.fill();
}
// a token: a gem (a faceted stone in a ring of its colour), a pearl or gold
function token(x, X, Y, kind, r = 26) {
  const col = GEM[kind];
  x.fillStyle = col; x.strokeStyle = kind === "white" ? "#9A9AA8" : C.ink; x.lineWidth = 3;
  x.beginPath(); x.arc(X, Y, r, 0, 2 * Math.PI); x.fill(); x.stroke();
  x.fillStyle = "#F7F0E2"; x.beginPath(); x.arc(X, Y, r * .68, 0, 2 * Math.PI); x.fill();
  if (kind === "pearl") { const g = x.createRadialGradient(X - r * .15, Y - r * .15, 2, X, Y, r * .5); g.addColorStop(0, "#FFFFFF"); g.addColorStop(1, GEM.pearl); x.fillStyle = g; x.beginPath(); x.arc(X, Y, r * .45, 0, 2 * Math.PI); x.fill(); return; }
  if (kind === "gold") { x.fillStyle = GEM.gold; x.strokeStyle = C.goldD; x.lineWidth = 2; roundRect(x, X - r * .45, Y - r * .3, r * .9, r * .6, 4); x.fill(); x.stroke(); return; }
  x.fillStyle = col; x.strokeStyle = kind === "white" ? "#9A9AA8" : "rgba(0,0,0,.35)"; x.lineWidth = 2;
  x.beginPath(); x.moveTo(X, Y - r * .48); x.lineTo(X + r * .42, Y - r * .12); x.lineTo(X + r * .26, Y + r * .42); x.lineTo(X - r * .26, Y + r * .42); x.lineTo(X - r * .42, Y - r * .12); x.closePath(); x.fill(); x.stroke();
}
// a Jewel card: the colour band, prestige in the corner, crowns, a bonus gem, the cost at the bottom
function card(x, X, Y, w, h, o = {}) {
  box(x, X, Y, w, h, C.white, C.ink, 9, 2.5);
  x.fillStyle = GEM[o.color] || "#BDB6C6"; roundRect(x, X + 4, Y + 4, w - 8, h * .26, 6); x.fill();
  if (o.points) label(x, String(o.points), X + 18, Y + h * .2, { size: Math.round(h * .16), color: o.color === "white" ? C.ink : C.white });
  if (o.bonus) token(x, X + w - 22, Y + 22, o.bonus, Math.round(w * .13));
  for (let i = 0; i < (o.crowns || 0); i++) crown(x, X + w * .42 + i * 22, Y + h * .17, .55);
  if (o.cost) o.cost.forEach(([k, n], i) => { token(x, X + 18, Y + h - 22 - i * 30, k, 13); label(x, String(n), X + 38, Y + h - 16 - i * 30, { size: 16, align: "left" }); });
  if (o.level) for (let i = 0; i < o.level; i++) { x.fillStyle = C.ink; x.beginPath(); x.arc(X + w / 2 - (o.level - 1) * 7 + i * 14, Y + h * .58, 4, 0, 2 * Math.PI); x.fill(); }
}
function back(x, X, Y, w, h, level) {
  box(x, X, Y, w, h, C.navy, C.goldD, 9, 3);
  for (let i = 0; i < level; i++) { x.fillStyle = C.gold; x.beginPath(); x.arc(X + w / 2 - (level - 1) * 9 + i * 18, Y + h / 2, 6, 0, 2 * Math.PI); x.fill(); }
}
function crown(x, X, Y, s = 1) {
  x.fillStyle = C.gold; x.strokeStyle = C.goldD; x.lineWidth = 2;
  x.beginPath(); x.moveTo(X - 16 * s, Y + 10 * s); x.lineTo(X - 16 * s, Y - 8 * s); x.lineTo(X - 8 * s, Y); x.lineTo(X, Y - 12 * s); x.lineTo(X + 8 * s, Y); x.lineTo(X + 16 * s, Y - 8 * s); x.lineTo(X + 16 * s, Y + 10 * s); x.closePath(); x.fill(); x.stroke();
}
function scroll(x, X, Y, s = 1) {
  x.fillStyle = "#EFE2C0"; x.strokeStyle = "#A08A5A"; x.lineWidth = 2.5;
  roundRect(x, X - 12 * s, Y - 32 * s, 24 * s, 64 * s, 8 * s); x.fill(); x.stroke();
  for (const d of [-16, 0, 16]) { x.beginPath(); x.moveTo(X - 8 * s, Y + d * s); x.lineTo(X + 8 * s, Y + d * s); x.stroke(); }
}
function bag(x, X, Y, s = 1) {
  x.fillStyle = "#33447A"; x.strokeStyle = C.ink; x.lineWidth = 3;
  x.beginPath(); x.moveTo(X - 34 * s, Y - 20 * s); x.quadraticCurveTo(X - 52 * s, Y + 40 * s, X, Y + 44 * s); x.quadraticCurveTo(X + 52 * s, Y + 40 * s, X + 34 * s, Y - 20 * s); x.quadraticCurveTo(X, Y - 34 * s, X - 34 * s, Y - 20 * s); x.fill(); x.stroke();
}
// the board: 5 × 5 cells; tokens by [row][col]
function board(x, X, Y, cell, tokens, o = {}) {
  box(x, X - 10, Y - 10, cell * 5 + 20, cell * 5 + 20, C.board, "#4E2F18", 12, 3);
  for (let r = 0; r < 5; r++) for (let c = 0; c < 5; c++) {
    box(x, X + c * cell + 3, Y + r * cell + 3, cell - 6, cell - 6, C.cell, "#C4A57A", 6, 2);
    const t = tokens && tokens[r] && tokens[r][c];
    if (t) token(x, X + c * cell + cell / 2, Y + r * cell + cell / 2, t, cell * .36);
  }
  if (o.spiral) {
    // the printed spiral: from the centre outwards
    const order = [[2, 2], [2, 3], [3, 3], [3, 2], [3, 1], [2, 1], [1, 1], [1, 2], [1, 3], [1, 4], [2, 4], [3, 4], [4, 4], [4, 3], [4, 2], [4, 1], [4, 0], [3, 0], [2, 0], [1, 0], [0, 0], [0, 1], [0, 2], [0, 3], [0, 4]];
    x.strokeStyle = C.red; x.lineWidth = 4; x.setLineDash([9, 7]); x.beginPath();
    order.forEach(([r, c], i) => { const px = X + c * cell + cell / 2, py = Y + r * cell + cell / 2; i ? x.lineTo(px, py) : x.moveTo(px, py); }); x.stroke(); x.setLineDash([]);
    x.fillStyle = C.red; x.beginPath(); x.arc(X + 2.5 * cell, Y + 2.5 * cell, 9, 0, 2 * Math.PI); x.fill();
  }
}
const W = 768, H = 512;
const T = [["red", "blue", "green", "white", "black"], ["pearl", "green", "gold", "red", "blue"], ["white", "black", "blue", "gold", "green"], ["blue", "red", "white", "pearl", "black"], ["green", "gold", "black", "red", "white"]];

/* setup: the decks, the pyramid with the Victory tile on top, the board below it, the scrolls above the board, the Royal cards below */
function victoryTile(x, X, Y, w, h) {
  box(x, X, Y, w, h, "#8E2E3C", C.goldD, 8, 3);
  const s = h / 56;
  label(x, "20", X + w * .18, Y + h * .66, { size: Math.round(20 * s), color: C.white });
  label(x, "10", X + w * .47, Y + h * .66, { size: Math.round(20 * s), color: C.white }); crown(x, X + w * .62, Y + h * .5, .45 * s);
  label(x, "10", X + w * .84, Y + h * .66, { size: Math.round(20 * s), color: C.white });
}
save("setup", plate(W, H, x => {
  [3, 2, 1].forEach((lv, i) => back(x, 30, 30 + i * 112, 62, 92, lv));
  label(x, "колоды", 61, 380, { size: 17 }); label(x, "1-й уровень\nближе к вам", 61, 408, { size: 15, bold: false, color: C.muted });
  // the pyramid: 3, 4 and 5 cards, the Victory tile on top
  victoryTile(x, 236, 8, 108, 44);
  [[3, 58], [4, 116], [5, 174]].forEach(([n, y], row) => { for (let i = 0; i < n; i++) card(x, 290 - n * 26 + i * 52, y, 46, 54, { color: ["blue", "red", "green", "white", "black"][(i + row) % 5], level: 3 - row }); });
  // the scrolls above the board, the board, the Royal cards below it
  for (let i = 0; i < 3; i++) scroll(x, 252 + i * 38, 258, .55);
  board(x, 215, 292, 30, T);
  for (let i = 0; i < 4; i++) { box(x, 215 + i * 39, 460, 33, 46, "#6A4C9C", C.goldD, 6, 2); crown(x, 231 + i * 39, 486, .35); }
  label(x, "пирамида: 3 · 4 · 5", 520, 90, { size: 19, align: "left" });
  label(x, "3 свитка привилегий —\nнад полем", 520, 250, { size: 17, align: "left" });
  label(x, "игровое поле —\nниже пирамиды", 520, 330, { size: 17, align: "left" });
  label(x, "4 королевские особы —\nпод полем", 520, 470, { size: 17, align: "left" });
  label(x, "второй игрок берёт\n1 свиток из трёх", 30, 470, { size: 15, align: "left", color: C.red });
}));

/* the board and its spiral */
save("board", plate(W, H, x => {
  label(x, "Игровое поле: 25 жетонов по спирали", W / 2, 44, { size: 24 });
  board(x, 90, 80, 72, T, { spiral: true });
  bag(x, 620, 150, 1.1); arrow(x, 580, 170, 300, 252, C.red);
  label(x, "из мешочка —\nот центра\nпо спирали", 620, 300, { size: 20 });
  label(x, "4 жетона каждого цвета,\n2 жемчужины, 3 золота", 620, 410, { size: 16, bold: false, color: C.muted });
}));

/* take up to 3 tokens: whole lines, allowed in green and not in red; no shared cells */
save("take", plate(W, H, x => {
  label(x, "Взять 1–3 соседних жетона в линию", W / 2, 44, { size: 24 });
  const B = [["red", "blue", "green", "white", "black"], ["pearl", "green", "gold", "red", "blue"], ["white", "black", "blue", "white", "green"], ["blue", "red", null, "pearl", "black"], ["green", "gold", "black", "red", "white"]];
  const X = 60, Y = 80, cell = 76;
  board(x, X, Y, cell, B);
  // a capsule round a line of cells, as in the book
  const capsule = ([r1, c1], [r2, c2], col) => {
    const x1 = X + c1 * cell + cell / 2, y1 = Y + r1 * cell + cell / 2, x2 = X + c2 * cell + cell / 2, y2 = Y + r2 * cell + cell / 2;
    const a = Math.atan2(y2 - y1, x2 - x1), L = Math.hypot(x2 - x1, y2 - y1), R = cell * .44;
    x.save(); x.translate(x1, y1); x.rotate(a); x.strokeStyle = col; x.lineWidth = 6; roundRect(x, -R, -R, L + 2 * R, 2 * R, R); x.stroke(); x.restore();
  };
  capsule([2, 0], [4, 0], C.green);   // a column
  capsule([4, 2], [4, 4], C.green);   // a row
  capsule([0, 0], [1, 1], C.green);   // a diagonal of two
  capsule([0, 2], [2, 2], C.red);     // gold in the middle
  capsule([3, 1], [3, 3], C.red);     // an empty cell in the middle
  label(x, "можно:", 560, 130, { size: 22, color: C.green, align: "left" });
  label(x, "по горизонтали,\nвертикали\nили диагонали;\n1, 2 или 3 жетона", 560, 165, { size: 18, align: "left", bold: false });
  label(x, "нельзя:", 560, 300, { size: 22, color: C.red, align: "left" });
  label(x, "через золото\nили пустую клетку;\nзолото не берут", 560, 335, { size: 18, align: "left", bold: false });
  label(x, "3 одного цвета\nили 2 жемчужины —\nсоперник берёт свиток", 560, 435, { size: 16, align: "left", color: C.red });
}));

/* reserve: gold and a card, at most three */
save("reserve", plate(W, H, x => {
  label(x, "Золото и забронированная карта", W / 2, 44, { size: 24 });
  token(x, 120, 200, "gold", 46); label(x, "1 золото с поля", 120, 290, { size: 18 });
  label(x, "+", 230, 215, { size: 50 });
  card(x, 290, 120, 110, 160, { color: "green", points: 2, bonus: "green", cost: [["red", 3], ["white", 2]] });
  label(x, "из пирамиды", 345, 310, { size: 17 });
  label(x, "или", 452, 215, { size: 22, color: C.muted });
  back(x, 500, 120, 110, 160, 2); label(x, "верхняя карта колоды", 555, 310, { size: 17 });
  for (let i = 0; i < 3; i++) back(x, 250 + i * 40, 370, 70, 100, 1);
  label(x, "не больше 3 забронированных\nкарт, держите втайне", 410, 410, { size: 18, align: "left" });
}));

/* buying: the cost minus the bonuses (the book's example, p. 7 and 9) */
save("buy", plate(W, H, x => {
  label(x, "Покупка: цена минус бонусы", W / 2, 44, { size: 24 });
  card(x, 40, 80, 150, 220, { color: "white", points: 3, bonus: "white", crowns: 2, cost: [["pearl", 1], ["black", 3], ["red", 5], ["blue", 3]] });
  label(x, "цена", 115, 330, { size: 18 });
  label(x, "бонусы Юли:", 250, 100, { size: 19, align: "left" });
  for (let j = 0; j < 3; j++) card(x, 250 + j * 12, 120 + j * 12, 70, 96, { color: "red", bonus: "red" });
  // one blue card with two bonuses
  card(x, 370, 120, 70, 96, { color: "blue", bonus: "blue" }); token(x, 370 + 70 - 44, 142, "blue", 9);
  card(x, 470, 120, 70, 96, { color: "green", bonus: "green" });
  label(x, "3 красных · 2 синих на одной карте · 1 зелёный", 250, 260, { size: 15, align: "left", bold: false, color: C.muted });
  label(x, "Платит:", 250, 330, { size: 20, align: "left" });
  [["blue", 1], ["red", 2], ["black", 3], ["pearl", 1]].forEach(([k, n], i) => { token(x, 280 + i * 110, 380, k, 24); label(x, "× " + n, 312 + i * 110, 388, { size: 20, align: "left" }); });
  label(x, "золото заменяет любой жетон; жетоны — в мешочек", W / 2, 470, { size: 18, bold: false });
}));

/* crowns and Royal cards */
save("crowns", plate(W, H, x => {
  label(x, "Короны и королевские особы", W / 2, 44, { size: 24 });
  card(x, 40, 90, 120, 170, { color: "red", points: 2, bonus: "red", crowns: 1 });
  card(x, 175, 90, 120, 170, { color: "white", points: 3, bonus: "white", crowns: 2 });
  label(x, "3-я корона", 168, 300, { size: 22, color: C.goldD });
  arrow(x, 310, 175, 370, 175, C.red);
  // a Royal card: a portrait, 2 prestige points, a scroll; the crowns at the bottom are only the condition to take it
  box(x, 385, 80, 130, 190, "#6A4C9C", C.goldD, 10, 3); label(x, "2", 402, 112, { size: 26, color: C.white, align: "left" });
  x.fillStyle = "#E8D2C0"; x.beginPath(); x.arc(450, 150, 26, 0, 2 * Math.PI); x.fill(); x.beginPath(); x.moveTo(414, 220); x.quadraticCurveTo(450, 170, 486, 220); x.closePath(); x.fill();
  scroll(x, 492, 120, .45);
  label(x, "3-я и 6-я корона:", 540, 120, { size: 17, align: "left" });
  label(x, "карта королевской\nособы и её эффект", 540, 148, { size: 16, align: "left", bold: false });
  label(x, "это не отдельное действие", W / 2, 360, { size: 20 });
  label(x, "У особ нет корон: короны есть только на картах украшений.", W / 2, 400, { size: 16, bold: false, color: C.muted });
  label(x, "Пример книги: белая карта дала Юле 3-ю корону, особа — свиток и 2 очка престижа", W / 2, 440, { size: 15, bold: false, color: C.muted });
}));

/* the three victory conditions */
save("victory", plate(W, H, x => {
  label(x, "Победа — сразу, в конце своего хода", W / 2, 44, { size: 24 });
  const cols = [[130, "20", "очков престижа", "все карты, включая особ"], [384, "10", "корон", "на картах украшений"], [638, "10", "очков в одном цвете", "карты одного цвета"]];
  cols.forEach(([X, n, t, s], i) => {
    box(x, X - 118, 80, 236, 330, C.white, C.ink, 16, 2.5);
    box(x, X - 70, 100, 140, 90, "#8E2E3C", C.goldD, 10, 3); label(x, n, X, 168, { size: 54, color: C.white });
    if (i === 1) crown(x, X, 250, 2);
    if (i === 0) { card(x, X - 70, 215, 60, 86, { color: "green", points: 4 }); card(x, X + 10, 215, 60, 86, { color: "blue", points: 3 }); }
    if (i === 2) for (let j = 0; j < 3; j++) card(x, X - 40 + j * 8, 210 + j * 18, 80, 60, { color: "red", points: [4, 2, 4][j], bonus: "red" });
    label(x, t, X, 345, { size: 19 }); label(x, s, X, 378, { size: 15, bold: false, color: C.muted });
  });
  label(x, "хватит одного условия", W / 2, 460, { size: 20, color: C.red });
}));

/* at most 10 tokens at the end of a turn */
save("limit", plate(W, H, x => {
  label(x, "В конце хода — не больше 10 жетонов", W / 2, 44, { size: 24 });
  const ks = ["red", "red", "blue", "green", "white", "black", "black", "pearl", "gold", "blue", "green", "red"];
  ks.forEach((k, i) => token(x, 80 + (i % 6) * 70, 140 + Math.floor(i / 6) * 80, k, 28));
  // the two last tokens of the second row are the extra ones
  x.strokeStyle = C.red; x.lineWidth = 5; roundRect(x, 320, 184, 150, 72, 16); x.stroke();
  arrow(x, 480, 220, 600, 220, C.red); bag(x, 670, 210, 1);
  label(x, "12 жетонов: 2 лишних — на свой выбор в мешочек", W / 2, 360, { size: 20 });
  label(x, "камни, жемчужины и золото считаются вместе", W / 2, 400, { size: 17, bold: false, color: C.muted });
}));

/* the tiles of the five abilities */
function tile(name, draw, title) {
  // 768 × 512 like the card slots of the tab; the name is under the picture, so none inside
  save(name, plate(768, 512, x => {
    x.translate(128, 46);
    x.fillStyle = C.purple; x.beginPath(); x.arc(256, 210, 170, 0, 2 * Math.PI); x.fill();
    x.strokeStyle = C.gold; x.lineWidth = 9; x.stroke();
    draw(x);
  }));
}
tile("tile-again", x => {
  x.strokeStyle = C.white; x.lineWidth = 18; x.lineCap = "round";
  x.beginPath(); x.arc(256, 210, 80, Math.PI * 1.1, Math.PI * 1.9); x.stroke(); x.beginPath(); x.arc(256, 210, 80, Math.PI * .1, Math.PI * .9); x.stroke();
  // the heads of the two arrows, going round clockwise
  x.fillStyle = C.white;
  x.beginPath(); x.moveTo(318, 140); x.lineTo(358, 176); x.lineTo(306, 190); x.closePath(); x.fill();
  x.beginPath(); x.moveTo(194, 280); x.lineTo(154, 244); x.lineTo(206, 230); x.closePath(); x.fill();
}, "Ещё ход");
tile("tile-copy", x => { ["red", "blue", "green", "white", "black"].forEach((k, i) => { const a = -Math.PI / 2 + i * 2 * Math.PI / 5; token(x, 256 + 75 * Math.cos(a), 210 + 75 * Math.sin(a), k, 32); }); }, "Копия бонуса");
tile("tile-token", x => { token(x, 256, 210, "green", 80); }, "Жетон цвета карты");
tile("tile-scroll", x => { scroll(x, 256, 210, 2.6); }, "Свиток привилегии");
tile("tile-steal", x => {
  // the opponent on the right gives up a gem token
  x.fillStyle = C.white; x.beginPath(); x.arc(330, 165, 30, 0, 2 * Math.PI); x.fill();
  x.beginPath(); x.moveTo(280, 270); x.quadraticCurveTo(330, 190, 380, 270); x.closePath(); x.fill();
  token(x, 190, 215, "blue", 52);
  x.strokeStyle = C.gold; x.lineWidth = 10; x.beginPath(); x.moveTo(320, 305); x.lineTo(225, 305); x.stroke();
  x.fillStyle = C.gold; x.beginPath(); x.moveTo(195, 305); x.lineTo(232, 285); x.lineTo(232, 325); x.closePath(); x.fill();
}, "Жетон соперника");
