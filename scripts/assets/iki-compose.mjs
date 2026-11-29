// Our own schematic pictures for «Ики» and «Акебоно», in the colours of the box: indigo roofs, vermilion, gold, wood.
// node scripts/assets/iki-compose.mjs  →  app/games/iki-art/*.webp (768 × 512)
// The drawings explain the rules (what goes where, in what order); they are not a copy of the board.
import path from "node:path";
import { createCanvas, root, UI, UIB, DISP, roundRect, saver } from "./compose-kit.mjs";

const W = 768, H = 512;
const C = {
  paper: "#F6F0E3", wave: "#EADFC9", ink: "#24304F", muted: "#6B6458", roof: "#33508F", roofD: "#243B6E", room: "#F0E2C4",
  street: "#E3C99A", wood: "#B9834F", woodD: "#8C5E33", red: "#D2502C", gold: "#E1AE35", green: "#5D8B4A", pink: "#E2849E",
  teal: "#2E8A8C", sky: "#7FB3D9", water: "#3E7DB3", waterL: "#77AEDB", fire: "#E9662C", fireL: "#F6B33F", white: "#FFFFFF",
};
// the five types of characters (the colours of the card columns on the player board)
const TYPE = [C.green, C.teal, "#7A5BA6", C.red, C.gold];
const PLAYER = [C.red, C.roof, C.green, "#E0A21C"];
const save = saver(path.join(root, "app", "games", "iki-art"));

function plate(draw) {
  const c = createCanvas(W, H), x = c.getContext("2d");
  x.fillStyle = C.paper; x.fillRect(0, 0, W, H);
  // seigaiha: soft waves in the background, as on the box
  x.strokeStyle = C.wave; x.lineWidth = 2;
  for (let row = 0; row < 15; row++) for (let col = -1; col < 18; col++) {
    const cx = col * 48 + (row % 2) * 24, cy = row * 38 + 20;
    for (const r of [22, 15, 8]) { x.beginPath(); x.arc(cx, cy, r, Math.PI, 2 * Math.PI); x.stroke(); }
  }
  x.textBaseline = "alphabetic";
  draw(x);
  return c;
}
const font = (s, bold) => (bold ? UIB(s) : UI(s));
function label(x, s, X, Y, o = {}) {
  x.font = font(o.size || 22, o.bold !== false); x.fillStyle = o.color || C.ink; x.textAlign = o.align || "center";
  const lines = String(s).split("\n"), lh = (o.size || 22) * 1.22;
  lines.forEach((l, i) => x.fillText(l, X, Y + i * lh));
}
function pill(x, s, X, Y, o = {}) {
  const size = o.size || 20; x.font = UIB(size);
  const w = x.measureText(s).width + 28, h = size + 16, L = o.align === "left" ? X : o.align === "right" ? X - w : X - w / 2;
  x.fillStyle = o.bg || C.ink; roundRect(x, L, Y - h / 2, w, h, h / 2); x.fill();
  x.fillStyle = o.color || C.white; x.textAlign = "center"; x.fillText(s, L + w / 2, Y + size * 0.36);
  return w;
}
function box(x, X, Y, w, h, fill, stroke, r = 10, lw = 3) {
  roundRect(x, X, Y, w, h, r); x.fillStyle = fill; x.fill(); if (stroke) { x.strokeStyle = stroke; x.lineWidth = lw; x.stroke(); }
}
function arrow(x, x1, y1, x2, y2, color = C.red, o = {}) {
  x.strokeStyle = color; x.fillStyle = color; x.lineWidth = o.w || 5; x.lineCap = "round"; x.setLineDash(o.dash || []);
  x.beginPath(); x.moveTo(x1, y1);
  if (o.bend) { const mx = (x1 + x2) / 2 + o.bend[0], my = (y1 + y2) / 2 + o.bend[1]; x.quadraticCurveTo(mx, my, x2, y2); } else x.lineTo(x2, y2);
  x.stroke(); x.setLineDash([]);
  const from = o.bend ? [(x1 + x2) / 2 + o.bend[0], (y1 + y2) / 2 + o.bend[1]] : [x1, y1];
  const a = Math.atan2(y2 - from[1], x2 - from[0]), s = o.head || 16;
  x.beginPath(); x.moveTo(x2, y2); x.lineTo(x2 - s * Math.cos(a - .45), y2 - s * Math.sin(a - .45)); x.lineTo(x2 - s * Math.cos(a + .45), y2 - s * Math.sin(a + .45)); x.closePath(); x.fill();
}
// a meeple: the Oyakata (big), the Ikizama (round head, cloak), the Kobun (small pawn), the Elder (black, hat)
function oyakata(x, X, Y, color, s = 1) {
  x.fillStyle = color; x.strokeStyle = C.ink; x.lineWidth = 2.5 * s;
  x.beginPath(); x.arc(X, Y - 34 * s, 11 * s, 0, 2 * Math.PI); x.fill(); x.stroke();
  x.beginPath(); x.moveTo(X - 20 * s, Y); x.lineTo(X - 14 * s, Y - 22 * s); x.quadraticCurveTo(X, Y - 30 * s, X + 14 * s, Y - 22 * s); x.lineTo(X + 20 * s, Y); x.closePath(); x.fill(); x.stroke();
}
function ikizama(x, X, Y, color, s = 1) {
  x.fillStyle = color; x.strokeStyle = C.ink; x.lineWidth = 2.5 * s;
  x.beginPath(); x.moveTo(X - 15 * s, Y); x.lineTo(X - 9 * s, Y - 26 * s); x.lineTo(X + 9 * s, Y - 26 * s); x.lineTo(X + 15 * s, Y); x.closePath(); x.fill(); x.stroke();
  x.beginPath(); x.arc(X, Y - 33 * s, 9 * s, 0, 2 * Math.PI); x.fill(); x.stroke();
}
function kobun(x, X, Y, color, s = 1) {
  x.fillStyle = color; x.strokeStyle = C.ink; x.lineWidth = 2 * s;
  x.beginPath(); x.moveTo(X - 9 * s, Y); x.lineTo(X - 5 * s, Y - 13 * s); x.lineTo(X + 5 * s, Y - 13 * s); x.lineTo(X + 9 * s, Y); x.closePath(); x.fill(); x.stroke();
  x.beginPath(); x.arc(X, Y - 18 * s, 6 * s, 0, 2 * Math.PI); x.fill(); x.stroke();
}
function elderMeeple(x, X, Y, s = 1) {
  oyakata(x, X, Y, "#1B1B1F", s);
  x.fillStyle = "#1B1B1F"; x.beginPath(); x.moveTo(X - 20 * s, Y - 40 * s); x.lineTo(X, Y - 56 * s); x.lineTo(X + 20 * s, Y - 40 * s); x.closePath(); x.fill();
}
function sailor(x, X, Y, color, s = 1) { kobun(x, X, Y, color, s * 1.2); x.fillStyle = C.white; x.fillRect(X - 6 * s, Y - 9 * s, 12 * s, 3 * s); }
// resources
function mon(x, X, Y, n = 1, r = 15) {
  x.fillStyle = n === 4 ? "#C9A35A" : "#B8B3A6"; x.strokeStyle = C.ink; x.lineWidth = 2;
  x.beginPath(); x.arc(X, Y, r, 0, 2 * Math.PI); x.fill(); x.stroke();
  x.fillStyle = C.paper; x.fillRect(X - r * .28, Y - r * .28, r * .56, r * .56); x.strokeRect(X - r * .28, Y - r * .28, r * .56, r * .56);
  if (n > 1) { x.font = UIB(r * .8); x.fillStyle = C.ink; x.textAlign = "center"; x.fillText(String(n), X + r * .95, Y - r * .6); }
}
function rice(x, X, Y, s = 1) {
  x.fillStyle = "#E4C98E"; x.strokeStyle = C.woodD; x.lineWidth = 2.5;
  roundRect(x, X - 16 * s, Y - 30 * s, 32 * s, 32 * s, 12 * s); x.fill(); x.stroke();
  x.beginPath(); x.moveTo(X - 16 * s, Y - 20 * s); x.lineTo(X + 16 * s, Y - 20 * s); x.moveTo(X - 16 * s, Y - 8 * s); x.lineTo(X + 16 * s, Y - 8 * s); x.stroke();
}
function sandal(x, X, Y, s = 1) {
  box(x, X - 18 * s, Y - 18 * s, 36 * s, 36 * s, C.roof, C.ink, 6 * s, 2);
  x.strokeStyle = C.white; x.lineWidth = 3 * s; x.beginPath(); x.ellipse(X, Y, 7 * s, 12 * s, 0, 0, 2 * Math.PI); x.stroke();
  x.beginPath(); x.moveTo(X - 7 * s, Y - 4 * s); x.lineTo(X, Y - 10 * s); x.lineTo(X + 7 * s, Y - 4 * s); x.stroke();
}
function woodLog(x, X, Y, s = 1) {
  box(x, X - 22 * s, Y - 10 * s, 44 * s, 20 * s, C.wood, C.woodD, 8 * s, 2);
  x.fillStyle = "#E2B884"; x.beginPath(); x.ellipse(X + 20 * s, Y, 5 * s, 9 * s, 0, 0, 2 * Math.PI); x.fill(); x.stroke();
}
function koban(x, X, Y, s = 1) {
  x.fillStyle = C.gold; x.strokeStyle = "#9C7418"; x.lineWidth = 2.5;
  x.beginPath(); x.ellipse(X, Y, 13 * s, 20 * s, 0, 0, 2 * Math.PI); x.fill(); x.stroke();
  x.beginPath(); for (const d of [-8, 0, 8]) { x.moveTo(X - 7 * s, Y + d * s); x.lineTo(X + 7 * s, Y + d * s); } x.stroke();
}
// round tokens: fish, pipe, tobacco; the season in the ring colour
const SEASON = [C.pink, C.green, C.red, C.teal];
function token(x, X, Y, kind, season, r = 22) {
  x.fillStyle = C.white; x.strokeStyle = SEASON[season]; x.lineWidth = 5;
  x.beginPath(); x.arc(X, Y, r, 0, 2 * Math.PI); x.fill(); x.stroke();
  x.strokeStyle = C.ink; x.fillStyle = C.ink; x.lineWidth = 2.5;
  if (kind === "fish") { x.beginPath(); x.ellipse(X - 2, Y, r * .5, r * .26, 0, 0, 2 * Math.PI); x.fill(); x.beginPath(); x.moveTo(X + r * .4, Y); x.lineTo(X + r * .68, Y - r * .26); x.lineTo(X + r * .68, Y + r * .26); x.closePath(); x.fill(); }
  else if (kind === "pipe") { x.beginPath(); x.moveTo(X - r * .6, Y - r * .2); x.lineTo(X + r * .35, Y + r * .1); x.stroke(); x.beginPath(); x.rect(X + r * .25, Y - r * .05, r * .3, r * .35); x.fill(); }
  else { x.beginPath(); x.moveTo(X - r * .4, Y + r * .45); x.quadraticCurveTo(X - r * .55, Y - r * .1, X, Y - r * .5); x.quadraticCurveTo(X + r * .55, Y - r * .1, X + r * .4, Y + r * .45); x.closePath(); x.fill(); }
}
function flame(x, X, Y, s = 1) {
  x.fillStyle = C.fire; x.beginPath(); x.moveTo(X, Y - 30 * s); x.quadraticCurveTo(X + 20 * s, Y - 8 * s, X + 12 * s, Y + 6 * s); x.quadraticCurveTo(X, Y + 14 * s, X - 12 * s, Y + 6 * s); x.quadraticCurveTo(X - 20 * s, Y - 8 * s, X, Y - 30 * s); x.fill();
  x.fillStyle = C.fireL; x.beginPath(); x.moveTo(X, Y - 14 * s); x.quadraticCurveTo(X + 9 * s, Y, X + 5 * s, Y + 7 * s); x.quadraticCurveTo(X, Y + 10 * s, X - 5 * s, Y + 7 * s); x.quadraticCurveTo(X - 9 * s, Y, X, Y - 14 * s); x.fill();
}
// a character card: the type colour on the left, a figure, the experience track on the right (Kobun at level k)
function card(x, X, Y, w, h, type, o = {}) {
  box(x, X, Y, w, h, C.white, C.ink, 8, 2.5);
  x.fillStyle = TYPE[type]; roundRect(x, X + 4, Y + 4, w * .22, h - 8, 5); x.fill();
  x.fillStyle = "#D8C7A6"; x.beginPath(); x.arc(X + w * .55, Y + h * .34, w * .13, 0, 2 * Math.PI); x.fill();
  x.beginPath(); x.moveTo(X + w * .35, Y + h * .78); x.quadraticCurveTo(X + w * .55, Y + h * .4, X + w * .75, Y + h * .78); x.closePath(); x.fill();
  if (o.levels) {
    const lx = X + w - 14; x.strokeStyle = C.muted; x.lineWidth = 2;
    for (let i = 0; i < o.levels; i++) { const ly = Y + h - 16 - i * ((h - 30) / (o.levels - 1 || 1)); x.beginPath(); x.arc(lx, ly, 5, 0, 2 * Math.PI); x.stroke(); }
    if (o.kobun !== undefined) kobun(x, lx, Y + h - 10 - o.kobun * ((h - 30) / (o.levels - 1 || 1)), o.color || C.red, .9);
  }
  if (o.cost !== undefined) { mon(x, X + w * .62, Y + h - 26, 1, 16); label(x, String(o.cost), X + w * .62 + 30, Y + h - 18, { size: 22, color: C.ink }); }
  if (o.neutral) { x.strokeStyle = C.muted; x.setLineDash([6, 5]); x.lineWidth = 3; roundRect(x, X - 4, Y - 4, w + 8, h + 8, 10); x.stroke(); x.setLineDash([]); }
}
function room(x, X, Y, w, h, o = {}) {
  box(x, X, Y, w, h, o.fill || C.room, o.corner ? C.gold : "#CDB58A", 6, o.corner ? 4 : 2);
  if (o.corner) { x.font = UIB(15); x.fillStyle = C.woodD; x.textAlign = "center"; x.fillText("+2", X + w / 2, Y + h - 8); }
}
// a Nagaya: a blue roof and 2 × 2 rooms
function nagaya(x, X, Y, w, h, o = {}) {
  box(x, X, Y, w, h, C.roof, C.roofD, 10, 3);
  const pad = 8, rw = (w - pad * 3) / 2, rh = (h - pad * 3) / 2;
  const rooms = [];
  for (let r = 0; r < 2; r++) for (let q = 0; q < 2; q++) rooms.push([X + pad + q * (rw + pad), Y + pad + r * (rh + pad), rw, rh]);
  rooms.forEach(([rx, ry, rw2, rh2], i) => room(x, rx, ry, rw2, rh2, { corner: o.corner === i }));
  return rooms;
}
function shop(x, X, Y, s, name) {
  x.fillStyle = C.woodD; x.beginPath(); x.arc(X, Y, 20 * s, 0, 2 * Math.PI); x.fill();
  x.fillStyle = C.paper; x.beginPath(); x.arc(X, Y, 15 * s, 0, 2 * Math.PI); x.fill();
  if (name) { x.font = UIB(15); x.fillStyle = C.ink; x.textAlign = "center"; x.fillText(name, X, Y + 20 * s + 18); }
}

/* 1. the board */
save("board", plate(x => {
  const B = { x: 30, y: 36, s: 440 };
  box(x, B.x, B.y, B.s, B.s, "#EAD9B5", C.woodD, 14, 4);
  // the streets: a cross dividing four Nagayas, a loop of 8 shops
  x.fillStyle = C.street; x.fillRect(B.x + 196, B.y + 10, 48, B.s - 20); x.fillRect(B.x + 10, B.y + 196, B.s - 20, 48);
  const n = [[B.x + 20, B.y + 20], [B.x + 256, B.y + 20], [B.x + 20, B.y + 256], [B.x + 256, B.y + 256]];
  n.forEach(([X, Y], i) => nagaya(x, X, Y, 164, 164, { corner: [3, 2, 1, 0][i] }));
  // the shops stand along the streets, two on each arm of the cross; the Oyakata walks from one to the next by the arrows
  const cx = B.x + 220, cy = B.y + 220;
  const stops = [[0, -150], [0, -70], [70, 0], [150, 0], [0, 150], [0, 70], [-70, 0], [-150, 0]];
  stops.forEach(([dx, dy]) => shop(x, cx + dx, cy + dy, .95));
  arrow(x, cx, cy - 128, cx, cy - 96, C.red, { w: 4, head: 11 });
  arrow(x, cx + 96, cy, cx + 128, cy, C.red, { w: 4, head: 11 });
  oyakata(x, cx, cy + 16, C.red, .8);
  // the right side: the calendar and the IKI track
  label(x, "Календарь", 615, 70, { size: 26 });
  const months = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "10", "11", "12", "НГ"];
  months.forEach((m, i) => {
    const col = i % 4, row = Math.floor(i / 4), X = 512 + col * 54, Y = 92 + row * 62;
    box(x, X, Y, 46, 46, i === 12 ? C.gold : SEASON[Math.floor(i / 3)], C.ink, 8, 2);
    label(x, m, X + 23, Y + 31, { size: i === 12 ? 17 : 20, color: C.white });
    if ([2, 5, 8, 11].includes(i)) mon(x, X + 42, Y + 6, 1, 9);
    if ([4, 7, 10].includes(i)) flame(x, X + 42, Y + 10, .45);
  });
  label(x, "монета — день платы,\nогонь — пожар", 615, 368, { size: 17, bold: false, color: C.muted });
  label(x, "лавки — на улицах, «+2» — угловые комнаты", 250, 500, { size: 16, bold: false, color: C.muted });
  box(x, 510, 412, 210, 64, C.white, C.ink, 12, 2.5);
  label(x, "Шкала Ики", 615, 438, { size: 20 });
  label(x, "после 30 — жетон «30/60»", 615, 464, { size: 15, bold: false, color: C.muted });
}));

/* 2. tokens: spring on the board, the others on the calendar; the fire tiles */
save("tokens", plate(x => {
  label(x, "Рыба, трубки, табак — по сезонам", W / 2, 50, { size: 26 });
  const names = ["весна", "лето", "осень", "зима"];
  names.forEach((nm, s) => {
    const X = 100 + s * 150;
    box(x, X - 62, 78, 124, 220, s ? "#F2E8D3" : "#FFF7F2", SEASON[s], 14, 4);
    label(x, nm, X, 110, { size: 21, color: SEASON[s] });
    ["fish", "pipe", "tobacco"].forEach((k, j) => { token(x, X - 25, 150 + j * 50, k, s, 19); token(x, X + 25, 150 + j * 50, k, s, 19); });
  });
  pill(x, "на поле", 100, 330, { bg: C.pink });
  arrow(x, 255, 330, 560, 330, C.ink, { w: 3, head: 12 });
  pill(x, "на границы сезонов в календаре", 415, 330, { bg: C.ink, size: 18 });
  // fire tiles: 4 face down, shuffled
  for (let i = 0; i < 4; i++) box(x, 250 + i * 8, 380 - i * 6, 90, 90, "#5B2A1E", C.ink, 10, 2.5);
  flame(x, 324, 440, 1.1);
  label(x, "4 жетона пожара —\nстопкой лицом вниз", 520, 410, { size: 20, align: "center" });
}));

/* 3. the player's pieces */
save("player", plate(x => {
  box(x, 40, 60, 430, 260, "#EFE3CB", C.woodD, 16, 4);
  label(x, "Планшет игрока", 255, 96, { size: 24 });
  TYPE.forEach((t, i) => { box(x, 62 + i * 80, 120, 66, 120, C.white, t, 8, 4); });
  label(x, "колонки для персонажей на покое", 255, 270, { size: 16, bold: false, color: C.muted });
  ikizama(x, 90, 312, C.red, 1.1);
  [0, 1, 2, 3].forEach(i => kobun(x, 160 + i * 34, 310, C.red, 1.2));
  sandal(x, 330, 294, 1.1);
  label(x, "Икизама", 90, 350, { size: 17 }); label(x, "4 Кобун", 210, 350, { size: 17 }); label(x, "сандалии", 330, 350, { size: 17 });
  // next to the board
  box(x, 500, 60, 230, 380, C.white, C.ink, 16, 2.5);
  label(x, "рядом", 615, 96, { size: 22, color: C.muted });
  oyakata(x, 560, 180, C.red, 1.2); label(x, "Ояката", 560, 205, { size: 17 });
  x.fillStyle = C.red; x.strokeStyle = C.ink; x.lineWidth = 2;
  for (const [X, Y] of [[650, 150], [680, 150]]) { x.beginPath(); x.arc(X, Y, 13, 0, 2 * Math.PI); x.fill(); x.stroke(); }
  label(x, "2 маркера", 665, 205, { size: 17 });
  rice(x, 560, 290, 1.2); label(x, "1 рис", 560, 320, { size: 17 });
  mon(x, 655, 272, 4, 20); mon(x, 690, 272, 4, 20); label(x, "8 монов", 672, 320, { size: 17 });
  label(x, "стартовый запас", 615, 400, { size: 20 });
  label(x, "1 жетон сандалий, 1 рис, 8 монов", 255, 440, { size: 22, color: C.red });
}));

/* 4. the starting characters */
save("start", plate(x => {
  label(x, "Стартовые персонажи", W / 2, 50, { size: 26 });
  // the board's edge on top, a Nagaya below it
  x.fillStyle = C.woodD; x.fillRect(150, 80, 470, 10); label(x, "край поля", 385, 74, { size: 16, color: C.woodD });
  const rooms = nagaya(x, 230, 96, 310, 300);
  const [rx, ry, rw, rh] = rooms[0];
  card(x, rx + 6, ry + 6, rw - 12, rh - 12, 0, { levels: 3, kobun: 0, color: C.red });
  label(x, "дальняя комната\nу края поля", 120, 130, { size: 18, color: C.roofD });
  arrow(x, 120, 300, rx - 8, ry + rh / 2, C.red, { bend: [-20, -60] });
  [0, 1, 2, 3].forEach(i => card(x, 40 + (i % 2) * 70, 310 + Math.floor(i / 2) * 76, 60, 70, [0, 1, 3, 4][i]));
  label(x, "Кобун —\nна 1-й уровень", 650, 200, { size: 20, color: C.red });
  arrow(x, 640, 240, rx + rw - 18, ry + rh - 24, C.red, { w: 4 });
  label(x, "выбирают по очереди против часовой стрелки", 470, 470, { size: 20 });
}));

/* 5. the Ikizama track: 1–4 first, then from 4 to 1 */
function ikizamaTrack(x, Y, o = {}) {
  const lbl = ["1–4", "1", "2", "3", "4"], X0 = 84, w = 112, gap = 12;
  lbl.forEach((t, i) => {
    const X = X0 + i * (w + gap);
    box(x, X, Y, w, 110, i ? C.white : "#FBEBD2", C.ink, 12, 3);
    label(x, t, X + w / 2, Y + 44, { size: 30 });
    if (o.block === i) { box(x, X + 10, Y + 10, w - 20, 90, "#4A4A52", C.ink, 10, 2); label(x, "блок", X + w / 2, Y + 64, { size: 22, color: C.white }); }
    if (o.meeples && o.meeples[i]) ikizama(x, X + w / 2, Y + 100, o.meeples[i], 1.1);
  });
  return { X0, w, gap };
}
save("ikizama", plate(x => {
  label(x, "Шкала Икизамы", W / 2, 50, { size: 26 });
  const t = ikizamaTrack(x, 80, { meeples: [C.red, null, C.green, null, C.roof] });
  const order = { 0: 1, 4: 2, 3: 3, 2: 4, 1: 5 };
  Object.entries(order).forEach(([i, n]) => { const X = t.X0 + i * (t.w + t.gap) + t.w / 2; x.fillStyle = C.gold; x.beginPath(); x.arc(X, 232, 22, 0, 2 * Math.PI); x.fill(); x.strokeStyle = C.ink; x.lineWidth = 3; x.stroke(); label(x, String(n), X, 241, { size: 24 }); });
  arrow(x, t.X0 + 4 * (t.w + t.gap) + 30, 290, t.X0 + 1 * (t.w + t.gap) + 30, 290, C.red, { w: 5 });
  label(x, "Порядок фазы действий: сначала 1–4, потом от 4 к 1", W / 2, 345, { size: 22 });
  label(x, "Число — сколько шагов пройдёт Ояката.", W / 2, 395, { size: 20, bold: false });
  label(x, "1–4: без дохода и найма, +1 мон, шагов от 1 до 4.", W / 2, 432, { size: 20, bold: false });
}));

/* 6. hiring */
save("hire", plate(x => {
  label(x, "Найм персонажа", W / 2, 50, { size: 26 });
  card(x, 60, 100, 150, 220, 3, { cost: 4, levels: 3 });
  mon(x, 110, 380, 4, 22); label(x, "цена — в монах", 135, 430, { size: 18 });
  arrow(x, 230, 210, 340, 210, C.red);
  const rooms = nagaya(x, 360, 90, 320, 300, { corner: 3 });
  const [rx, ry, rw, rh] = rooms[1];
  card(x, rx + 6, ry + 6, rw - 12, rh - 12, 3, { levels: 3, kobun: 0, color: C.roof });
  label(x, "Кобун — на нижний уровень", 520, 430, { size: 20, color: C.roof });
  label(x, "доплата за некоторые комнаты: 1 или 2 мона", 520, 466, { size: 18, color: C.woodD, bold: false });
}));

/* 7. moving and doing business */
save("move", plate(x => {
  label(x, "Движение и сделка", W / 2, 46, { size: 26 });
  // two Nagaya rows above the street, shops along it
  x.fillStyle = C.street; x.fillRect(30, 300, 708, 80);
  const shops = ["Рис", "Башня", "Табак", "Ломб."];
  shops.forEach((nm, i) => {
    const X = 120 + i * 175;
    room(x, X - 75, 90, 70, 100); room(x, X + 5, 90, 70, 100);
    if (i === 2) { card(x, X - 72, 93, 64, 94, 1, { levels: 3, kobun: 1, color: C.green }); card(x, X + 8, 93, 64, 94, 4, { levels: 3, kobun: 0, color: C.roof }); }
    box(x, X - 75, 200, 150, 70, "#D9B98A", C.woodD, 8, 3);
    label(x, nm, X, 244, { size: 22 });
    shop(x, X, 340, 1);
  });
  oyakata(x, 120, 360, C.red, 1);
  [0, 1].forEach(k => arrow(x, 150 + k * 175, 330, 285 + k * 175, 330, C.red, { w: 4, dash: [8, 8], head: 13 }));
  oyakata(x, 470, 360, C.red, 1);
  box(x, 360, 84, 222, 196, "rgba(0,0,0,0)", C.red, 14, 4);
  label(x, "сделка: лавка и/или один персонаж над ней", W / 2, 430, { size: 20 });
  label(x, "чужой персонаж получает +1 опыт", W / 2, 466, { size: 19, bold: false, color: C.muted });
}));

/* 8. payday */
save("payday", plate(x => {
  label(x, "День платы", W / 2, 46, { size: 26 });
  const cols = [[130, "1. Заработок"], [384, "2. Гармония"], [638, "3. Рис"]];
  cols.forEach(([X, t]) => { box(x, X - 115, 70, 230, 380, C.white, C.ink, 16, 2.5); label(x, t, X, 104, { size: 21 }); });
  card(x, 80, 140, 100, 150, 0, { levels: 3, kobun: 1, color: C.red });
  mon(x, 150, 330, 1, 18); mon(x, 115, 330, 1, 18);
  label(x, "то, что над Кобун", 130, 400, { size: 16, bold: false });
  // harmony: three cards of one type in a group
  const hy = 150; [0, 1, 2].forEach(i => card(x, 300 + (i % 2) * 86, hy + Math.floor(i / 2) * 120, 78, 110, 1, { levels: 3, kobun: 0, color: i < 2 ? C.red : C.roof }));
  label(x, "Ики: твои × все такие", 384, 400, { size: 16, bold: false });
  label(x, "2 × 3 = 6", 470, 340, { size: 20, color: C.red });
  card(x, 590, 140, 100, 150, 4, { levels: 3, kobun: 0, color: C.red });
  rice(x, 638, 350, 1.2); arrow(x, 638, 318, 638, 296, C.red, { w: 4, head: 12 });
  label(x, "1 мешок на персонажа", 638, 400, { size: 16, bold: false });
}));

/* 9. the fire */
save("fire", plate(x => {
  label(x, "Пожар", W / 2, 46, { size: 26 });
  x.fillStyle = C.woodD; x.fillRect(60, 120, 10, 270); label(x, "край\nполя", 66, 420, { size: 16, color: C.woodD });
  const rooms = [[90, "5", 0, true], [270, "4", null, false], [450, "3", 2, false]];
  rooms.forEach(([X, s, type, burn]) => {
    room(x, X, 140, 160, 230);
    if (type !== null) card(x, X + 18, 160, 124, 190, type, { levels: 3, kobun: 1, color: burn ? C.green : C.roof });
    if (burn) { flame(x, X + 80, 300, 1.6); x.strokeStyle = C.red; x.lineWidth = 6; x.beginPath(); x.moveTo(X + 20, 162); x.lineTo(X + 140, 350); x.stroke(); }
    pill(x, "сила " + s, X + 80, 110, { bg: C.fire });
  });
  arrow(x, 252, 400, 290, 400, C.fire, { w: 5 }); arrow(x, 432, 400, 470, 400, C.fire, { w: 5 });
  x.fillStyle = C.street; x.fillRect(630, 120, 60, 270); label(x, "пере-\nкрёс-\nток", 660, 220, { size: 15, color: C.woodD });
  label(x, "огнеупорность не меньше силы — пожар потушен", W / 2, 452, { size: 19 });
  label(x, "меньше — карта сгорает, огонь идёт дальше слабее на 1", W / 2, 484, { size: 17, bold: false, color: C.muted });
}));

/* 10. New Year's Day */
save("newyear", plate(x => {
  label(x, "Праздник Нового года", W / 2, 50, { size: 26 });
  x.fillStyle = C.street; x.fillRect(30, 270, 708, 90);
  ["Санд.", "Рис", "Башня", "Табак", "Ломб.", "Строй", "Рыба", "Биржа"].forEach((nm, i) => shop(x, 70 + i * 89, 315, 1.05, nm));
  oyakata(x, 484, 300, C.red, 1.2);
  arrow(x, 484, 120, 484, 240, C.red, { dash: [10, 8] });
  label(x, "Ояката — на любое свободное место", 484, 105, { size: 20 });
  // lanterns
  [120, 230, 620, 700].forEach((X, i) => { x.strokeStyle = C.ink; x.lineWidth = 2; x.beginPath(); x.moveTo(X, 70); x.lineTo(X, 110); x.stroke(); x.fillStyle = i % 2 ? C.red : C.gold; x.beginPath(); x.ellipse(X, 140, 22, 30, 0, 0, 2 * Math.PI); x.fill(); x.stroke(); });
  label(x, "очередь — по убыванию огнеупорности", W / 2, 420, { size: 20 });
  label(x, "сделка с лавкой и/или одним персонажем, как обычно", W / 2, 456, { size: 18, bold: false, color: C.muted });
}));

/* 11. scoring: the book's example, 100 IKI */
save("scoring", plate(x => {
  box(x, 150, 34, 468, 444, C.white, C.ink, 16, 3);
  label(x, "Блокнот: пример книги", W / 2, 76, { size: 24 });
  const rows = [["Шкала Ики", "28"], ["Типы персонажей: 4", "16"], ["Рыба: 3 (+1, +7)", "18"], ["Табак 8, есть трубка", "16"], ["Ресторан = рыба", "18"], ["5 монов, 1 Кобан", "4"]];
  rows.forEach(([a, b], i) => {
    const Y = 120 + i * 50;
    x.strokeStyle = "#E4D9C3"; x.lineWidth = 2; x.beginPath(); x.moveTo(176, Y + 16); x.lineTo(592, Y + 16); x.stroke();
    label(x, a, 182, Y, { size: 20, align: "left", bold: false }); label(x, b, 586, Y, { size: 22, align: "right" });
  });
  x.fillStyle = C.gold; roundRect(x, 176, 420, 416, 44, 10); x.fill();
  label(x, "Итого", 190, 450, { size: 22, align: "left" }); label(x, "100", 580, 452, { size: 26, align: "right" });
}));

/* 12. the duel */
save("duel", plate(x => {
  label(x, "Дуэль: вдвоём", W / 2, 46, { size: 26 });
  ikizamaTrack(x, 70, { block: 4, meeples: [null, C.red, null, C.roof, null] });
  // sun and moon
  x.fillStyle = C.gold; x.beginPath(); x.arc(120, 300, 40, 0, 2 * Math.PI); x.fill(); x.strokeStyle = C.ink; x.lineWidth = 3; x.stroke();
  label(x, "Солнце", 120, 370, { size: 19 }); label(x, "нечётные", 120, 396, { size: 16, bold: false, color: C.muted });
  x.fillStyle = "#3D4A7A"; x.beginPath(); x.arc(240, 300, 40, 0, 2 * Math.PI); x.fill(); x.stroke();
  x.fillStyle = C.paper; x.beginPath(); x.arc(255, 290, 30, 0, 2 * Math.PI); x.fill();
  label(x, "Луна", 240, 370, { size: 19 }); label(x, "чётные", 240, 396, { size: 16, bold: false, color: C.muted });
  room(x, 430, 230, 120, 170); card(x, 444, 244, 92, 142, 2, { neutral: true, levels: 3 });
  arrow(x, 320, 300, 420, 300, C.red, { w: 4 });
  label(x, "нейтральный\nперсонаж\nбез Кобун", 665, 270, { size: 18 });
  label(x, "блок закрывает деление на месяц", W / 2, 470, { size: 20 });
}));

/* 13. Akebono: the city board and the bridge */
save("city", plate(x => {
  label(x, "«Акебоно»: городское поле", W / 2, 44, { size: 26 });
  box(x, 30, 70, 470, 330, "#DCE4F1", C.roofD, 14, 3);
  for (let i = 0; i < 6; i++) { box(x, 46 + i * 75, 86, 66, 90, C.roof, C.roofD, 6, 2); label(x, "здание", 79 + i * 75, 140, { size: 12, color: C.white }); }
  for (let i = 0; i < 6; i++) {
    const X = 46 + i * 64 + (i > 3 ? 22 : 0);
    room(x, X, 210, 56, 82);
    if (i < 4) card(x, X + 4, 214, 48, 74, [0, 2, 3, 1][i]);
  }
  arrow(x, 304, 252, 324, 252, C.ink, { w: 3, head: 10 });
  // the crosses: under the two cells right of the arrow and under the new character (p. 4 «Акебоно»)
  x.strokeStyle = C.red; x.lineWidth = 4; for (const X of [352, 416, 474]) { x.beginPath(); x.moveTo(X - 8, 300); x.lineTo(X + 8, 316); x.moveTo(X + 8, 300); x.lineTo(X - 8, 316); x.stroke(); }
  box(x, 452, 210, 44, 82, "#F3C4D0", C.ink, 6, 2); label(x, "1", 474, 258, { size: 22 });
  label(x, "4 персонажа месяца", 180, 340, { size: 16, color: C.ink });
  label(x, "новый", 474, 338, { size: 15, color: C.ink });
  label(x, "колода 48", 120, 380, { size: 15, bold: false, color: C.muted });
  // the bridge board
  box(x, 530, 70, 210, 330, C.water, C.roofD, 14, 3);
  x.fillStyle = C.wood; x.fillRect(605, 80, 60, 310);
  card(x, 610, 120, 50, 72, 4); card(x, 610, 210, 50, 72, 1);
  label(x, "мост", 635, 320, { size: 18, color: C.white });
  label(x, "у магазина риса", 265, 440, { size: 19 }); label(x, "у рыбного рынка", 635, 440, { size: 19 });
}));

/* 14. Akebono: boats */
function boat(x, X, Y, s = 1, color = C.wood) {
  x.fillStyle = color; x.strokeStyle = C.woodD; x.lineWidth = 3;
  x.beginPath(); x.moveTo(X - 70 * s, Y - 12 * s); x.lineTo(X + 70 * s, Y - 12 * s); x.lineTo(X + 52 * s, Y + 14 * s); x.lineTo(X - 52 * s, Y + 14 * s); x.closePath(); x.fill(); x.stroke();
}
function waves(x, X, Y, w) { x.strokeStyle = C.waterL; x.lineWidth = 3; for (let i = 0; i < w / 40; i++) { x.beginPath(); x.arc(X + i * 40, Y, 14, Math.PI, 2 * Math.PI); x.stroke(); } }
save("boats", plate(x => {
  label(x, "«Акебоно»: лодки", W / 2, 44, { size: 26 });
  box(x, 30, 70, 708, 260, C.water, C.roofD, 16, 3);
  waves(x, 60, 150, 640); waves(x, 80, 250, 620);
  x.fillStyle = "#D9C49A"; x.fillRect(30, 330, 708, 70);
  [0, 1, 2].forEach(i => boat(x, 140 + i * 230, 370, .8, "#C9A26E"));
  label(x, "берег: ещё не построены", 384, 430, { size: 18, color: C.woodD });
  boat(x, 300, 210, 1); sailor(x, 300, 196, C.red, 1.1);
  boat(x, 560, 150, 1); sailor(x, 560, 136, C.roof, 1.1);
  arrow(x, 140, 340, 260, 230, C.gold, { bend: [-40, -10] });
  label(x, "построили — на волну, на неё моряк", 384, 470, { size: 20 });
  label(x, "не больше 2 лодок у игрока", 384, 500, { size: 17, bold: false, color: C.muted });
}));

/* 14b. Akebono: the river at the setup (pp. 2–3 «Акебоно»): the Tea boat on a wave, the wave kept for the Shop boat (1),
   the boats 1–6 on the bank on their numbers, a random side each, and 3 boat tokens by the Carrying ship (4) on side A */
function boatToken(x, X, Y) {
  x.fillStyle = "#2F8FD0"; x.strokeStyle = C.ink; x.lineWidth = 2;
  x.beginPath(); x.arc(X, Y, 13, 0, 2 * Math.PI); x.fill(); x.stroke();
  label(x, "?", X, Y + 6, { size: 16, color: C.white });
}
save("river", plate(x => {
  // big letters: the picture is also shown in the window of a word, about 340 px wide on a phone
  label(x, "«Акебоно»: река перед игрой", W / 2, 40, { size: 28 });
  box(x, 30, 58, 708, 206, C.water, C.roofD, 16, 3);
  waves(x, 60, 112, 640); waves(x, 80, 244, 620);
  // the wave of the Shop boat: blue, with its number
  box(x, 470, 78, 230, 70, "#2F6FB0", C.white, 12, 4); label(x, "1", 585, 126, { size: 38, color: C.white });
  label(x, "место торговой", 585, 190, { size: 26, color: C.white }); label(x, "лодки", 585, 222, { size: 26, color: C.white });
  // the Tea boat: on any other wave, built from the start, nobody's sailor on it
  boat(x, 210, 160, 1.45, "#7FA65A"); label(x, "чайная", 210, 168, { size: 26, color: C.white });
  label(x, "любая другая волна", 210, 222, { size: 24, color: C.white });
  // the bank: 6 places with their numbers, the boats on a random side
  x.fillStyle = "#D9C49A"; x.fillRect(30, 264, 708, 142);
  for (let i = 0; i < 6; i++) {
    const X = 92 + i * 117;
    boat(x, X, 300, .66, "#C9A26E");
    pill(x, String(i + 1), X, 340, { size: 22, bg: C.woodD });
    label(x, "ABBABA"[i], X, 390, { size: 24, color: C.woodD });
  }
  // the Carrying ship (4) on side A: 3 boat tokens next to it
  [0, 1, 2].forEach(k => boatToken(x, 413 + k * 30, 278));
  label(x, "берег: лодки 1–6 по номерам, A или B — случайно", W / 2, 446, { size: 25 });
  label(x, "грузовая (4) стороной A — 3 жетона лодки", W / 2, 484, { size: 24, color: C.muted });
}));

/* 15. Akebono: the Nihonbashi bridge */
save("bridge", plate(x => {
  label(x, "«Акебоно»: мост Нихонбаси", W / 2, 44, { size: 26 });
  box(x, 30, 70, 708, 330, C.water, C.roofD, 16, 3);
  waves(x, 60, 120, 640); waves(x, 80, 370, 620);
  x.fillStyle = C.wood; x.fillRect(300, 70, 168, 330);
  x.strokeStyle = C.woodD; x.lineWidth = 2; for (let y = 80; y < 400; y += 18) { x.beginPath(); x.moveTo(300, y); x.lineTo(468, y); x.stroke(); }
  card(x, 318, 120, 62, 90, 4); card(x, 388, 120, 62, 90, 0);
  label(x, "2 личности", 384, 236, { size: 17, color: C.white });
  oyakata(x, 384, 330, C.red, 1.2);
  boat(x, 600, 230, .9); sailor(x, 600, 216, C.roof);
  arrow(x, 420, 300, 540, 240, C.gold, { w: 4 });
  label(x, "встреча и/или лодка", 384, 440, { size: 21 });
  label(x, "чужая лодка: её хозяин +1 по шкале торговли", 384, 474, { size: 17, bold: false, color: C.muted });
}));

/* 16. Akebono: the trade track */
save("trade", plate(x => {
  label(x, "«Акебоно»: шкала торговли", W / 2, 50, { size: 26 });
  for (let i = 0; i <= 10; i++) {
    const X = 40 + i * 63;
    box(x, X, 100, 56, 56, i % 2 === 0 && i ? "#D8ECF4" : C.white, C.teal, 10, 3);
    label(x, String(i), X + 28, 138, { size: 22, color: C.teal });
  }
  const bonus = [[2, "mon"], [4, "sandal"], [6, "rice"], [8, "koban"], [10, "iki"]];
  bonus.forEach(([i, k]) => {
    const X = 68 + i * 63, Y = 220;
    if (k === "mon") mon(x, X, Y, 1, 18); else if (k === "sandal") sandal(x, X, Y); else if (k === "rice") rice(x, X, Y + 14); else if (k === "koban") koban(x, X, Y);
    else { x.fillStyle = C.pink; x.beginPath(); x.arc(X, Y, 20, 0, 2 * Math.PI); x.fill(); label(x, "5", X, Y + 8, { size: 20, color: C.white }); }
  });
  x.fillStyle = C.red; x.beginPath(); x.arc(68 + 6 * 63, 86, 12, 0, 2 * Math.PI); x.fill();
  box(x, 40, 290, 688, 150, C.white, C.ink, 14, 2.5);
  label(x, "После пожара: все бонусы до своего деления", W / 2, 330, { size: 22 });
  label(x, "маркер на 6: мон, сандалии и рис", W / 2, 372, { size: 20, color: C.red });
  label(x, "шаг вперёд: значок торговли или вашу лодку активировал соперник", W / 2, 412, { size: 17, bold: false, color: C.muted });
}));

/* 17. Akebono for two: the Elder */
save("elder", plate(x => {
  label(x, "«Акебоно» вдвоём: Старейшина", W / 2, 46, { size: 26 });
  x.fillStyle = C.street; x.fillRect(30, 300, 708, 80);
  ["Рис", "Башня", "Табак", "Ломб."].forEach((nm, i) => {
    const X = 120 + i * 175; room(x, X - 75, 110, 70, 100); room(x, X + 5, 110, 70, 100); shop(x, X, 340, 1, nm);
    if (i === 1) { card(x, X - 72, 113, 64, 94, 0, { levels: 3, kobun: 1, color: C.red }); }
  });
  elderMeeple(x, 645, 362, 1); elderMeeple(x, 295, 362, 1);
  x.globalAlpha = .35; elderMeeple(x, 645, 362, 1); x.globalAlpha = 1;
  arrow(x, 610, 330, 340, 330, C.ink, { w: 4, dash: [10, 8] });
  box(x, 640, 70, 90, 60, "#4A4A52", C.ink, 8, 2); label(x, "блок 2", 685, 108, { size: 18, color: C.white });
  label(x, "+1 опыт", 248, 238, { size: 20, color: C.red });
  label(x, "в конце месяца — против хода Ояката, на число с блока", W / 2, 440, { size: 19 });
  label(x, "на мосту: у кого есть лодка, +1 по шкале торговли", W / 2, 474, { size: 17, bold: false, color: C.muted });
}));
