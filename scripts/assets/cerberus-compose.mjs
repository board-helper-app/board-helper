// «Цербер» (Cerberus): our own diagrams in the colours of the Russian book (dark slate, lava red, gold, the pink of the
// final board) and the cover — the whole 3D box of Эврикус on white (sources/dl-cerberus/web/box.jpg).
// Run: node scripts/assets/cerberus-compose.mjs [name…]
import fs from "node:fs";
import path from "node:path";
import { root, src, createCanvas, loadImage, UI, UIB, DISP, roundRect } from "./compose-kit.mjs";

const OUT = path.join(root, "app", "games", "cerberus-art");
fs.mkdirSync(OUT, { recursive: true });
const W = 768, H = 512;
const C = {
  bg: "#2C3436", bg2: "#232A2C", panel: "#3A4447", ink: "#F4EEE2", muted: "#B9C0BC", gold: "#F2C230", goldDark: "#B8871C",
  lava: "#C8402A", lavaDark: "#8E2A1A", orange: "#E07A2A", green: "#9DBA3E", pink: "#B0397A", stone: "#9A9C9A", stoneEdge: "#6C706E",
  dog: "#4E8C9A", dogDark: "#2E5862", red: "#E2473A", ok: "#7CC36A", paper: "#E9D9B4", paperEdge: "#B79B62", night: "#1B1F21",
  boat: "#A8692E", boatDark: "#6E421B", white: "#FFFFFF",
};
const HERO = ["#E0607E", "#E8A33A", "#4E9A68", "#5B8FD6", "#9B6AD0", "#D8D6D2", "#C8402A"];

function sheet(draw) {
  const c = createCanvas(W, H), x = c.getContext("2d");
  x.fillStyle = C.bg; x.fillRect(0, 0, W, H);
  x.fillStyle = C.gold; x.fillRect(0, 0, W, 6);
  x.textBaseline = "alphabetic"; x.lineJoin = "round"; x.lineCap = "round";
  draw(x);
  return c;
}
function title(x, s, X = 28, Y = 50) { x.font = DISP(25); x.fillStyle = C.gold; x.textAlign = "left"; x.fillText(s, X, Y); }
function say(x, s, X, Y, o = {}) {
  x.font = o.bold ? UIB(o.size || 21) : UI(o.size || 21); x.fillStyle = o.color || C.ink; x.textAlign = o.align || "center";
  const lh = (o.size || 21) * 1.24;
  String(s).split("\n").forEach((l, i) => x.fillText(l, X, Y + i * lh));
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
function arrow(x, x1, y1, x2, y2, color = C.gold, lw = 5) {
  x.strokeStyle = color; x.fillStyle = color; x.lineWidth = lw;
  x.beginPath(); x.moveTo(x1, y1); x.lineTo(x2, y2); x.stroke();
  const a = Math.atan2(y2 - y1, x2 - x1), s = lw * 3.2;
  x.beginPath(); x.moveTo(x2 + Math.cos(a) * s * 0.4, y2 + Math.sin(a) * s * 0.4);
  x.lineTo(x2 - Math.cos(a - 0.5) * s, y2 - Math.sin(a - 0.5) * s); x.lineTo(x2 - Math.cos(a + 0.5) * s, y2 - Math.sin(a + 0.5) * s); x.closePath(); x.fill();
}
function curve(x, x1, y1, cx, cy, x2, y2, color = C.gold, lw = 4) {
  x.strokeStyle = color; x.lineWidth = lw; x.beginPath(); x.moveTo(x1, y1); x.quadraticCurveTo(cx, cy, x2, y2); x.stroke();
  const a = Math.atan2(y2 - cy, x2 - cx), s = lw * 3.4; x.fillStyle = color;
  x.beginPath(); x.moveTo(x2 + Math.cos(a) * s * 0.4, y2 + Math.sin(a) * s * 0.4);
  x.lineTo(x2 - Math.cos(a - 0.5) * s, y2 - Math.sin(a - 0.5) * s); x.lineTo(x2 - Math.cos(a + 0.5) * s, y2 - Math.sin(a + 0.5) * s); x.closePath(); x.fill();
}
function cross(x, X, Y, r, color = C.red, lw = 7) {
  x.strokeStyle = color; x.lineWidth = lw;
  x.beginPath(); x.moveTo(X - r, Y - r); x.lineTo(X + r, Y + r); x.moveTo(X + r, Y - r); x.lineTo(X - r, Y + r); x.stroke();
}
// a stone slab of the path
function slab(x, X, Y, w = 50, h = 40, o = {}) {
  rrect(x, X - w / 2, Y - h / 2, w, h, 9, o.fill || C.stone, o.edge || C.stoneEdge, 3);
  if (o.mark) dogMark(x, X, Y, Math.min(w, h) * 0.36);
  if (o.ring) circle(x, X, Y, Math.max(w, h) * 0.62, null, o.ring, 4);
}
// Cerberus' mark on a slab: a small three-headed silhouette in gold
function dogMark(x, X, Y, s) {
  x.fillStyle = C.goldDark;
  for (const d of [-0.55, 0, 0.55]) circle(x, X + d * s, Y - s * 0.25 - (d ? 0 : s * 0.18), s * 0.32, C.goldDark);
  rrect(x, X - s * 0.6, Y - s * 0.1, s * 1.2, s * 0.62, s * 0.25, C.goldDark);
}
// a hero pawn: a meeple-like figure
function pawn(x, X, Y, s, color, o = {}) {
  x.fillStyle = color; x.strokeStyle = o.edge || "#1A1A1A"; x.lineWidth = 2;
  x.beginPath();
  x.arc(X, Y - s * 0.62, s * 0.24, 0, Math.PI * 2);
  x.moveTo(X - s * 0.42, Y + s * 0.5); x.lineTo(X - s * 0.3, Y - s * 0.28); x.lineTo(X + s * 0.3, Y - s * 0.28); x.lineTo(X + s * 0.42, Y + s * 0.5); x.closePath();
  x.fill(); x.stroke();
}
// the Cerberus pawn: three heads on a body, teal
function dog(x, X, Y, s, body = C.dogDark, head = C.dog) {
  rrect(x, X - s * 0.55, Y - s * 0.1, s * 1.1, s * 0.62, s * 0.22, body, "#10282D", 2);
  for (const [d, dy] of [[-0.5, 0], [0, -0.18], [0.5, 0]]) {
    circle(x, X + d * s, Y - s * 0.28 + dy * s, s * 0.27, head, "#10282D", 2);
    circle(x, X + d * s + s * 0.08, Y - s * 0.32 + dy * s, s * 0.05, C.red);
  }
}
// the speed die: a black square with its number in orange
function die(x, X, Y, s, n) {
  rrect(x, X - s / 2, Y - s / 2, s, s, s * 0.18, "#16191A", C.orange, 3);
  x.font = DISP(Math.round(s * 0.55)); x.fillStyle = C.orange; x.textAlign = "center"; x.fillText(String(n), X, Y + s * 0.2);
}
// the cost «move the speed die one space forward»: a black die and a green arrow
function costIcon(x, X, Y, s) {
  rrect(x, X - s * 0.9, Y - s * 0.4, s * 0.8, s * 0.8, s * 0.15, "#16191A");
  x.fillStyle = "#3E9A4A"; x.beginPath(); x.moveTo(X + 0.05 * s, Y - s * 0.25); x.lineTo(X + 0.5 * s, Y - s * 0.25); x.lineTo(X + 0.5 * s, Y - s * 0.45);
  x.lineTo(X + 0.95 * s, Y); x.lineTo(X + 0.5 * s, Y + s * 0.45); x.lineTo(X + 0.5 * s, Y + s * 0.25); x.lineTo(X + 0.05 * s, Y + s * 0.25); x.closePath(); x.fill();
}
// a boat seen from above, face up with its seats, or face down (dark)
function boat(x, X, Y, w, seats, o = {}) {
  const h = w * 0.42;
  x.beginPath(); x.moveTo(X - w / 2, Y - h / 2); x.lineTo(X + w * 0.32, Y - h / 2); x.quadraticCurveTo(X + w / 2, Y, X + w * 0.32, Y + h / 2);
  x.lineTo(X - w / 2, Y + h / 2); x.closePath();
  x.fillStyle = o.down ? "#121516" : C.boat; x.fill(); x.strokeStyle = o.down ? "#5A6063" : C.boatDark; x.lineWidth = 3; x.stroke();
  if (o.down) { x.font = UIB(Math.round(h * 0.42)); x.fillStyle = "#7C8487"; x.textAlign = "center"; x.fillText("?", X - w * 0.05, Y + h * 0.16); return; }
  for (let i = 0; i < seats; i++) {
    const sx = X - w * 0.32 + (i + 0.5) * (w * 0.6 / seats);
    rrect(x, sx - w * 0.07, Y - h * 0.3, w * 0.14, h * 0.6, 4, C.boatDark);
    if (o.who && o.who[i]) pawn(x, sx, Y + 2, h * 0.62, o.who[i]);
  }
}
// a card: a light support card or a dark betrayal card, two effect rows (simple, advanced)
function card(x, X, Y, w, h, kind, rows) {
  const dark = kind === "betrayal";
  rrect(x, X, Y, w, h, 12, dark ? "#2A2418" : C.paper, dark ? C.gold : C.paperEdge, 3);
  rrect(x, X + 10, Y + 10, w - 20, h * 0.44, 8, dark ? "#5B3A2A" : "#D9744A");
  (rows || []).forEach((r, i) => {
    const ry = Y + h * 0.58 + i * h * 0.2;
    rrect(x, X + 10, ry, w - 20, h * 0.16, 6, dark ? "#3E3524" : "#F4E8CC", dark ? "#6B5A34" : C.paperEdge, 1.5);
    circle(x, X + 26, ry + h * 0.08, h * 0.055, i ? C.lava : (dark ? "#3E3524" : "#F4E8CC"), dark ? "#8B7A4E" : C.paperEdge, 1.5);
    say(x, r, X + 50, ry + h * 0.105, { size: Math.round(h * 0.075), color: dark ? C.ink : "#3B2A18", align: "left" });
  });
}
// an action card: a coloured frame with a portrait, two effects with their costs
function actionCard(x, X, Y, w, h, color, side = "hero") {
  rrect(x, X, Y, w, h, 12, side === "hero" ? color : "#4A2A3A", C.ink, 3);
  if (side === "hero") pawn(x, X + w / 2, Y + h * 0.52, h * 0.3, "#2B2B2B", { edge: C.ink });
  else dog(x, X + w / 2, Y + h * 0.54, h * 0.3);
}

const plates = {
  board: () => sheet(x => {
    title(x, "ИГРОВОЕ ПОЛЕ");
    // the rage track on the left
    for (let i = 0; i < 10; i++) rrect(x, 26, 84 + i * 38, 46, 34, 6, i < 5 ? "#4A3A36" : i < 9 ? "#8A8A86" : "#16191A", C.stoneEdge, 2);
    dog(x, 49, 84 + 9 * 38 + 19, 26);
    say(x, "шкала\nярости", 49, 486, { size: 15, color: C.muted });
    // the four boards
    const bx = [92, 252, 412, 572], cols = [C.lava, C.lava, C.green, C.pink], names = ["стартовый", "промежуточный", "промежуточный", "финальный"];
    bx.forEach((X, i) => {
      rrect(x, X, 90, 152, 330, 10, cols[i], "#1A1A1A", 3);
      for (let k = 0; k < (i === 3 ? 2 : i + 1); k++) circle(x, X + 14 + k * 18, 104, 7, C.gold, C.goldDark, 2);
      say(x, names[i], X + 76, 448, { size: 17, bold: true });
    });
    // the path: slabs from the den to the boats
    const path = [[120, 380], [150, 330], [200, 300], [236, 250], [290, 230], [340, 200], [390, 240], [440, 210], [490, 180], [540, 210], [600, 190], [640, 150]];
    path.forEach(([a, b], i) => slab(x, a, b, 44, 34, { mark: i === 0 || i === 6 }));
    dog(x, 120, 380, 30);
    pawn(x, 150, 330, 30, HERO[0]); pawn(x, 166, 336, 30, HERO[3]);
    for (let k = 0; k < 3; k++) boat(x, 668, 190 + k * 66, 84, 0, { down: true });
    say(x, "Логово\nЦербера", 120, 160, { size: 16, color: C.ink });
    arrow(x, 120, 192, 120, 350, C.gold, 3);
    say(x, "Врата ада", 210, 150, { size: 16 });
    arrow(x, 196, 160, 158, 306, C.gold, 3);
    say(x, "лодки", 664, 400, { size: 16, bold: true });
  }),

  difficulty: () => sheet(x => {
    title(x, "СЛОЖНОСТЬ ИГРЫ");
    const sk = [1, 3, 4, 2];
    sk.forEach((n, i) => {
      const X = 40 + i * 120;
      rrect(x, X, 90, 104, 150, 10, [C.lava, C.lava, C.green, C.pink][i], "#1A1A1A", 3);
      for (let k = 0; k < n; k++) circle(x, X + 14 + k * 18, 106, 7, C.gold, C.goldDark, 2);
      say(x, String(n), X + 52, 200, { size: 34, bold: true });
    });
    say(x, "1 + 3 + 4 + 2 = 10 черепов", 270, 290, { size: 24, bold: true, color: C.gold });
    die(x, 580, 160, 84, 3);
    say(x, "кубик на 3 —\nсложность не растёт", 580, 250, { size: 18 });
    say(x, "Каждое значение кубика выше 3 — ещё один череп:\nкубик на 5 — сложность +2", W / 2, 370, { size: 20 });
    say(x, "Для первой игры — 10 черепов и кубик скорости на 3.\nВтроём кубик начинает с 5, и это ещё не надбавка.", W / 2, 440, { size: 18, color: C.muted });
  }),

  heroes: () => sheet(x => {
    title(x, "ГЕРОИ");
    slab(x, 150, 260, 120, 92, { fill: "#8E5A3A" });
    say(x, "Врата ада", 150, 340, { size: 19, bold: true });
    HERO.slice(0, 4).forEach((c, i) => pawn(x, 112 + i * 26, 262, 44, c));
    for (let i = 0; i < 4; i++) {
      x.save(); x.translate(470 + i * 62, 300); x.rotate((i - 1.5) * 0.12);
      actionCard(x, -50, -150, 100, 150, HERO[0]); x.restore();
    }
    say(x, "4 карты действий\nсвоего цвета", 560, 420, { size: 20 });
    say(x, "стороной героя вверх", 560, 470, { size: 17, color: C.muted });
  }),

  rage: () => sheet(x => {
    title(x, "ШКАЛА ЯРОСТИ");
    const X0 = 40, cw = 66, Y = 150;
    for (let i = 0; i < 10; i++) rrect(x, X0 + i * cw, Y, cw - 6, 72, 8, i < 5 ? "#4A3A36" : i < 9 ? "#8A8A86" : "#16191A", C.stoneEdge, 2);
    dog(x, X0 + 9 * cw + 30, Y + 40, 34);
    [HERO[4], HERO[5], HERO[6]].forEach((c, i) => pawn(x, X0 + i * cw + 30, Y + 40, 46, c));
    die(x, X0 + 3 * cw + 30, Y + 36, 48, 3);
    x.strokeStyle = C.gold; x.lineWidth = 3; x.setLineDash([8, 6]); x.strokeRect(X0 - 6, Y - 8, 5 * cw + 6, 88); x.setLineDash([]);
    say(x, "тёмные клетки: пойманный, чья фишка\nвстала сюда, переходит к Церберу", X0 + 2.5 * cw, Y + 130, { size: 18 });
    say(x, "клетка\nохоты", X0 + 9 * cw + 30, Y + 130, { size: 18, bold: true, color: C.gold });
    say(x, "Вчетвером: 3 лишние фишки слева,\nкубик скорости — на 4-й клетке, цифрой 3 вверх", W / 2, 390, { size: 19 });
    say(x, "Карты сдвигают кубик вправо. Он на последней клетке — в конце хода охота", W / 2, 470, { size: 17, color: C.muted });
  }),

  hunt: () => sheet(x => {
    title(x, "ОХОТА");
    const xs = [70, 150, 230, 310, 390, 470, 550, 630], Y = 230;
    xs.forEach((a, i) => slab(x, a, Y, 64, 50, { mark: i === 0 }));
    dog(x, 70, Y, 40);
    pawn(x, 310, Y - 2, 40, HERO[1]); pawn(x, 330, Y + 4, 40, HERO[3]); pawn(x, 550, Y, 40, HERO[0]);
    die(x, 70, 120, 56, 5);
    say(x, "скорость 5", 150, 128, { size: 18, align: "left" });
    for (let i = 0; i < 3; i++) curve(x, xs[i] + 10, Y - 30, (xs[i] + xs[i + 1]) / 2, Y - 80, xs[i + 1] - 10, Y - 32, C.gold, 4);
    cross(x, xs[4], Y - 60, 14, C.red, 5);
    say(x, "Цербер идёт на 5 клеток, но на 3-й — герои:\nон останавливается и ловит обоих", W / 2, 340, { size: 20 });
    say(x, "Не догнал никого — кубик +1 (не больше 8)\nи возвращается на первую свободную клетку шкалы", W / 2, 420, { size: 18, color: C.muted });
  }),

  captured: () => sheet(x => {
    title(x, "ГЕРОЙ ПОЙМАН");
    const X0 = 40, cw = 60, Y = 90;
    for (let i = 0; i < 10; i++) rrect(x, X0 + i * cw, Y, cw - 6, 64, 8, i < 5 ? "#4A3A36" : i < 9 ? "#8A8A86" : "#16191A", C.stoneEdge, 2);
    [HERO[4], HERO[5], HERO[6], HERO[1]].forEach((c, i) => pawn(x, X0 + i * cw + 27, Y + 36, 42, c));
    dog(x, X0 + 9 * cw + 27, Y + 36, 30);
    die(x, X0 + 4 * cw + 27, Y + 32, 44, 3);
    say(x, "фишка — на первую пустую клетку,\nкубик — на следующую, значение — минимальное", X0 + 300, Y + 104, { size: 17, color: C.ink });
    const xs = [200, 290, 380, 470, 560], Yb = 340;
    xs.forEach((a, i) => slab(x, a, Yb, 64, 50, { mark: i === 1 }));
    dog(x, 560, Yb, 38);
    curve(x, 550, Yb - 34, 420, Yb - 110, 300, Yb - 34, C.gold, 4);
    say(x, "Цербер возвращается на ближайшую пройденную клетку со своим значком;", W / 2, 440, { size: 17 });
    say(x, "уже стоит на такой — на предыдущую", W / 2, 470, { size: 17, color: C.muted });
  }),

  side: () => sheet(x => {
    title(x, "НА СТОРОНЕ ЦЕРБЕРА");
    actionCard(x, 50, 90, 110, 160, HERO[0], "hero");
    arrow(x, 172, 170, 222, 170, C.gold, 5);
    actionCard(x, 234, 90, 110, 160, HERO[0], "cerberus");
    say(x, "все карты действий —\nв руку стороной Цербера", 197, 296, { size: 17 });
    card(x, 420, 90, 110, 160, "support", ["", ""]); cross(x, 475, 170, 40, C.red, 8);
    say(x, "карты поддержки\nсбросьте", 475, 296, { size: 17 });
    card(x, 590, 90, 110, 160, "betrayal", ["", ""]);
    say(x, "карты коварства:\n2 или 1 за раннюю\nпоимку", 645, 296, { size: 17 });
    say(x, "Цель теперь — поймать всех оставшихся героев.", W / 2, 420, { size: 20, bold: true, color: C.gold });
    say(x, "Пойманный на финальном участке перед лодками сразу проигрывает.", W / 2, 466, { size: 17, color: C.muted });
  }),

  actioncard: () => sheet(x => {
    title(x, "КАРТА ДЕЙСТВИЯ");
    rrect(x, 250, 70, 210, 320, 16, "#D9759A", C.ink, 3);
    pawn(x, 355, 230, 90, "#2B2B2B", { edge: C.ink });
    rrect(x, 262, 84, 62, 36, 8, C.white, "#333", 2); costIcon(x, 293, 102, 26);
    rrect(x, 340, 84, 106, 36, 8, "#F2D46A", "#333", 2); say(x, "+2 карты", 393, 109, { size: 17, color: "#3B2A18", bold: true });
    rrect(x, 262, 340, 120, 36, 8, "#F2D46A", "#333", 2); say(x, "вы + 2 героя", 322, 365, { size: 16, color: "#3B2A18", bold: true });
    rrect(x, 394, 340, 54, 36, 8, C.white, "#333", 2); costIcon(x, 421, 358, 24);
    say(x, "цена\n1-го эффекта", 140, 98, { size: 17 }); arrow(x, 196, 104, 256, 102, C.gold, 3);
    say(x, "1-й эффект", 620, 110, { size: 17 }); arrow(x, 560, 104, 452, 102, C.gold, 3);
    say(x, "2-й эффект", 140, 362, { size: 17 }); arrow(x, 200, 358, 256, 358, C.gold, 3);
    say(x, "цена\n2-го эффекта", 620, 352, { size: 17 }); arrow(x, 560, 358, 454, 358, C.gold, 3);
    say(x, "Выберите один эффект и заплатите его цену. Цвет — ваш герой.", W / 2, 460, { size: 18, color: C.muted });
  }),

  cards: () => sheet(x => {
    title(x, "КАРТЫ ПОДДЕРЖКИ И КОВАРСТВА");
    card(x, 60, 80, 200, 300, "support", ["простой", "усиленный"]);
    card(x, 300, 80, 200, 300, "betrayal", ["простой", "усиленный"]);
    say(x, "поддержки", 160, 410, { size: 19, bold: true }); say(x, "свободным героям", 160, 438, { size: 16, color: C.muted });
    say(x, "коварства", 400, 410, { size: 19, bold: true }); say(x, "стороне Цербера", 400, 438, { size: 16, color: C.muted });
    say(x, "Простой эффект —\nбесплатно", 640, 160, { size: 18 });
    say(x, "Усиленный —\nза цену: обычно\nсбросить карты,\nсвои или чужие", 640, 250, { size: 18 });
    say(x, "Не больше одной\nза ход", 640, 400, { size: 18, bold: true, color: C.gold });
  }),

  targets: () => sheet(x => {
    title(x, "ЦЕЛЬ ЭФФЕКТА");
    const cell = (X, Y, draw, l) => { rrect(x, X - 44, Y - 44, 88, 88, 12, C.panel, C.stoneEdge, 2); draw(); say(x, l, X, Y + 76, { size: 16 }); };
    cell(110, 150, () => pawn(x, 110, 156, 52, "#1E1E1E", { edge: C.ink }), "вы,\nв команде героев");
    cell(290, 150, () => pawn(x, 290, 156, 52, C.paper), "другой герой");
    cell(470, 150, () => { pawn(x, 448, 156, 40, C.paper); pawn(x, 470, 150, 40, C.paper); pawn(x, 492, 156, 40, C.paper); }, "все герои");
    cell(650, 150, () => dog(x, 650, 158, 46), "Цербер");
    cell(200, 350, () => { dog(x, 200, 358, 40, "#1E1E1E", "#1E1E1E"); }, "вы,\nв команде Цербера");
    cell(390, 350, () => { dog(x, 390, 358, 40, C.paper, C.paper); }, "другой игрок\nв команде Цербера");
    say(x, "«Другой герой» —\nвсегда не вы.\nНесколько таких —\nразные герои.", 620, 320, { size: 18, color: C.gold });
  }),

  boats: () => sheet(x => {
    title(x, "ЛОДКИ");
    [1, 2, 3].forEach((n, i) => { boat(x, 130 + i * 170, 140, 140, n); say(x, n + " " + (n === 1 ? "место" : "места"), 130 + i * 170, 210, { size: 18 }); });
    rrect(x, 40, 270, 360, 120, 12, C.pink, "#1A1A1A", 3);
    boat(x, 110, 330, 110, 0, { down: true }); boat(x, 220, 330, 110, 0, { down: true }); boat(x, 330, 330, 110, 0, { down: true });
    x.strokeStyle = C.gold; x.lineWidth = 4; x.strokeRect(52, 296, 116, 68);
    say(x, "лодка для побега —\nна первой клетке", 110, 430, { size: 16, color: C.gold });
    say(x, "Первый герой\nна финальном участке:\nближайшую лодку\nоткрыть, остальные —\nсбросить", 590, 300, { size: 19 });
    say(x, "Потом лодки не меняют", 590, 470, { size: 17, color: C.muted });
  }),

  peek: () => sheet(x => {
    title(x, "ПОСМОТРЕТЬ ИЛИ ПОМЕНЯТЬ ЛОДКИ");
    boat(x, 170, 190, 150, 0, { down: true });
    x.strokeStyle = C.ink; x.lineWidth = 4; x.beginPath(); x.ellipse(170, 110, 34, 18, 0, 0, Math.PI * 2); x.stroke(); circle(x, 170, 110, 9, C.ink);
    say(x, "тайно посмотреть 1 лодку\nи вернуть на место", 170, 290, { size: 19 });
    say(x, "или", W / 2, 200, { size: 24, bold: true, color: C.gold });
    boat(x, 530, 190, 120, 0, { down: true }); boat(x, 670, 190, 120, 0, { down: true });
    curve(x, 520, 140, 600, 80, 670, 140, C.gold, 4); curve(x, 680, 240, 600, 300, 530, 240, C.gold, 4);
    say(x, "не глядя поменять\nместами 2 лодки", 600, 330, { size: 19 });
    say(x, "Увиденное можно рассказать — или соврать.\nКогда лодка для побега открыта, эффект не работает.", W / 2, 420, { size: 18, color: C.muted });
  }),

  finalboard: () => sheet(x => {
    title(x, "СПАСЕНИЕ");
    rrect(x, 30, 80, 708, 300, 12, C.pink, "#1A1A1A", 3);
    const path = [[90, 300], [190, 260], [290, 230], [390, 200]];
    path.forEach(([a, b]) => slab(x, a, b, 70, 54));
    boat(x, 560, 190, 210, 2, { who: [HERO[1], HERO[3]] });
    pawn(x, 390, 196, 44, HERO[0]);
    say(x, "лодка полна —\nостановитесь перед ней", 390, 120, { size: 17 });
    say(x, "Дошли до лодки, место есть — садитесь. В лодке продолжаете играть,\nдальше не двигаетесь; отступили — выходите из неё.", W / 2, 420, { size: 18 });
    say(x, "Все места заняты в конце чьего-то хода — герои в лодке победили.", W / 2, 478, { size: 18, color: C.gold, bold: true });
  }),

  circles: () => sheet(x => {
    title(x, "КРУГИ АДА");
    rrect(x, 40, 80, 470, 330, 12, C.lava, "#1A1A1A", 3);
    const xs = [80, 150, 220, 290, 360, 430];
    xs.forEach((a, i) => slab(x, a, 200, 56, 46, { fill: i === 1 ? "#8E5A3A" : undefined, mark: i === 0 }));
    dog(x, 80, 200, 34);
    say(x, "Врата ада", 150, 150, { size: 15, bold: true });
    const br = (x1, x2, l) => { x.strokeStyle = C.gold; x.lineWidth = 4; x.beginPath(); x.moveTo(x1, 250); x.lineTo(x1, 266); x.lineTo(x2, 266); x.lineTo(x2, 250); x.stroke(); say(x, l, (x1 + x2) / 2, 300, { size: 18, bold: true, color: C.gold }); };
    br(56, 176, "2 карты"); br(194, 456, "1 карта");
    say(x, "до конца стартового участка", 325, 380, { size: 15 });
    say(x, "Пойманный на\nВратах ада\nили раньше —\n2 карты коварства", 640, 150, { size: 19 });
    say(x, "после Врат, но\nна стартовом\nучастке — 1 карта", 640, 310, { size: 19 });
    say(x, "Карты берут, переходя на сторону Цербера", W / 2, 470, { size: 17, color: C.muted });
  }),

  places1: () => sheet(x => {
    title(x, "СТУПЕНЬКИ, ВЫСТУП, КАНАТНАЯ ДОРОГА");
    // steps
    slab(x, 80, 220, 54, 44); slab(x, 140, 220, 34, 44, { fill: "#B5A27A" }); slab(x, 190, 220, 34, 44, { fill: "#B5A27A" }); slab(x, 250, 220, 54, 44);
    pawn(x, 140, 218, 36, HERO[3]); pawn(x, 80, 218, 36, HERO[1]); cross(x, 140, 170, 10, C.red, 4);
    say(x, "Ступеньки:\nодин герой на клетке;\nчерез занятую не пройти", 165, 320, { size: 17 });
    // ledge
    slab(x, 400, 220, 90, 60, { ring: C.gold }); boat(x, 400, 140, 80, 0, { down: true });
    say(x, "Выступ: остановились —\nпосмотрите 1 лодку\nили поменяйте 2", 400, 320, { size: 17 });
    // ropeway
    slab(x, 580, 250, 54, 44); slab(x, 690, 170, 54, 44);
    x.strokeStyle = C.ink; x.lineWidth = 2; x.beginPath(); x.moveTo(580, 250); x.lineTo(690, 170); x.stroke();
    pawn(x, 580, 248, 36, HERO[0]); pawn(x, 690, 168, 36, HERO[2]);
    curve(x, 600, 220, 640, 160, 672, 160, C.gold, 3); curve(x, 670, 200, 630, 260, 600, 262, C.gold, 3);
    say(x, "Канатная дорога:\nгерои на обоих концах\nменяются местами", 640, 320, { size: 17 });
  }),

  places2: () => sheet(x => {
    title(x, "ПОДЪЁМНИК, ВИСЯЧИЙ МОСТ, ПОРТАЛ");
    // lift
    slab(x, 70, 300, 54, 44, { ring: C.gold }); slab(x, 150, 160, 54, 44);
    slab(x, 140, 300, 44, 36); slab(x, 200, 270, 44, 36); slab(x, 220, 210, 44, 36);
    x.strokeStyle = C.ink; x.lineWidth = 3; x.setLineDash([6, 6]); x.beginPath(); x.moveTo(70, 280); x.lineTo(150, 180); x.stroke(); x.setLineDash([]);
    say(x, "Подъёмник: у основания\nгерой выбирает путь —\nподъёмником или пешком", 140, 380, { size: 16 });
    // bridge
    slab(x, 330, 240, 54, 44); slab(x, 470, 240, 54, 44);
    x.fillStyle = "#111"; x.fillRect(362, 210, 76, 60);
    x.strokeStyle = C.boat; x.lineWidth = 3; for (let k = 0; k < 6; k++) { x.beginPath(); x.moveTo(366 + k * 13, 236); x.lineTo(366 + k * 13, 246); x.stroke(); }
    x.beginPath(); x.moveTo(358, 240); x.lineTo(442, 240); x.stroke();
    say(x, "Висячий мост: края —\nсоседние клетки;\nпосле первого раза рвётся", 400, 380, { size: 16 });
    // portal
    slab(x, 580, 180, 54, 44, { fill: "#4FA9C8" }); slab(x, 700, 300, 54, 44, { fill: "#4FA9C8" }); slab(x, 600, 300, 54, 44, { ring: C.gold });
    pawn(x, 600, 298, 36, HERO[4]);
    x.strokeStyle = "#4FA9C8"; x.lineWidth = 3; x.setLineDash([6, 6]); x.beginPath(); x.moveTo(580, 180); x.lineTo(700, 300); x.stroke(); x.setLineDash([]);
    say(x, "Портал: герой на клетке-\nактиваторе открывает его\nдля других (не для Цербера)", 640, 380, { size: 16 });
  }),

  effects: () => sheet(x => {
    title(x, "КЛЕТКИ С ЭФФЕКТАМИ");
    const row = (Y, to, who, l, col) => {
      [90, 190, 290, 390].forEach(a => slab(x, a, Y, 70, 54));
      rrect(x, 262, Y - 16, 34, 32, 6, "#F2D46A", "#333", 2); say(x, "+1", 279, Y + 7, { size: 16, color: "#3B2A18", bold: true });
      curve(x, 100, Y - 34, (90 + to) / 2, Y - 100, to + 4, Y - 36, C.gold, 4);
      pawn(x, to + 14, Y - 2, 36, who);
      say(x, l, 600, Y - 6, { size: 19, color: col });
    };
    row(170, 290, HERO[1], "остановилась —\nэффект срабатывает", C.gold);
    row(330, 390, HERO[3], "прошла мимо —\nничего", C.ink);
    say(x, "Значки на клетках — как на картах. Цербер эффекты клеток не выполняет.", W / 2, 440, { size: 18, color: C.muted });
  }),
};

// the square cover: the whole 3D box of the Russian edition on its white background
async function cover() {
  const img = await loadImage(fs.readFileSync(src("dl-cerberus/web/box.jpg")));
  const c = createCanvas(512, 512), x = c.getContext("2d");
  x.fillStyle = "#FFFFFF"; x.fillRect(0, 0, 512, 512);
  x.imageSmoothingQuality = "high";
  // the whole photo with a margin: the corners of the box must not touch the edge
  x.drawImage(img, 0, 0, img.width, img.height, 14, 14, 484, 484);
  return c;
}

const only = process.argv.slice(2);
for (const [k, f] of Object.entries(plates)) {
  if (only.length && !only.includes(k)) continue;
  fs.writeFileSync(path.join(OUT, k + ".webp"), f().toBuffer("image/webp", 86));
  console.log(k);
}
if (!only.length || only.includes("cover")) fs.writeFileSync(path.join(root, "app", "games", "covers", "cerberus.webp"), (await cover()).toBuffer("image/webp", 82));
console.log("done");
